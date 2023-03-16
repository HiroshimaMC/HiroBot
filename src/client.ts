import { Client as DiscordClient, Collection, GatewayIntentBits, Guild, GuildMember, Partials } from "discord.js";
import { version } from "../package.json"
import config from "@resources/config/config.json";
import Logger, { logHiroshima } from "@core/utils/logger";
import { getStringEnv } from "@core/utils/env-variables";
import { CommandManager } from "@core/commands/command.manager";
import { EventManager } from "@core/events/event.manager";
import { TaskManager } from "@core/tasks/task.manager";

export default class Client extends DiscordClient {

    static instance: Client;

    commandManager: CommandManager;
    eventManager: EventManager;
    taskManager: TaskManager;

    invites: Collection<string, number> = new Collection();

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildModeration
            ],
            partials: [Partials.Message, Partials.Reaction]
        });

        logHiroshima();
        Logger.info(`Starting HiroBot V${version}`);

        Client.instance = this;
        this.login(getStringEnv("TOKEN"));

        this.commandManager = new CommandManager();
        this.eventManager = new EventManager();
        this.taskManager = new TaskManager();

        this.once("ready", () => this.initInvites());
    }

    async initInvites() {
        this.invites = new Collection();
        const invitesList = await (await this.getGuild()).invites.fetch();
        for (const invite of invitesList.values()) {
            this.invites.set(invite.code, invite.uses ?? 0);
        }
    }

    getGuilds(): Collection<string, Guild> {
        return this.guilds.cache;
    }

    async getGuild(): Promise<Guild> {
        const guild = this.guilds.cache.get(config.guildId);
        if (!guild) {
            throw new Error(`Unable to fetch guild with id "${config.guildId}"`);
        }

        return guild;
    }

    async getMembers(): Promise<Collection<string, GuildMember>> {
        return (await this.getGuild()).members.fetch();
    }
}