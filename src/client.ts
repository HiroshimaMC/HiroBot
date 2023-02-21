import { Client as DiscordClient, Collection, GatewayIntentBits, Guild, GuildMember } from "discord.js";
import { version } from "../package.json"
import Logger, { logHiroshima } from "@core/utils/logger";
import { getStringEnv } from "@core/utils/env-variables";
import { CommandManager } from "@core/commands/command.manager";
import { EventManager } from "@core/events/event.manager";
import { TaskManager } from "./tasks/task.manager";

export default class Client extends DiscordClient {

    static instance: Client;

    commandManager: CommandManager;
    eventManager: EventManager;
    taskManager: TaskManager;

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers
            ],
            partials: []
        });

        logHiroshima();
        Logger.info(`Starting HiroBot V${version}`);

        Client.instance = this;
        this.login(getStringEnv("TOKEN"));

        this.commandManager = new CommandManager();
        this.eventManager = new EventManager();
        this.taskManager = new TaskManager();
    }

    getGuilds(): Collection<string, Guild> {
        return this.guilds.cache;
    }

    async getGuild(guildId: string): Promise<Guild> {
        let guild = this.getGuilds().get(guildId);
        if (!guild) {
            try {
                guild = await this.guilds.fetch(guildId);
            } catch {
                throw new Error(`Unable to fetch guild with id "${guildId}"`);
            }
        }

        return guild;
    }

    async getMembers(guild?: Guild): Promise<Collection<string, GuildMember>> {
        if (guild) return await guild.members.fetch();

        let members: Collection<string, GuildMember> = new Collection();
        for (const guild of this.getGuilds().values()) {
            const guildMembers = await guild.members.fetch();
            members = members.concat(guildMembers)
        }

        return members;
    }
}