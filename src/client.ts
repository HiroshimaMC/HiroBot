import { Client as DiscordClient } from "discord.js";
import { version } from "../package.json"
import Logger, { logHiroshima } from "@core/utils/logger";
import { getStringEnv } from "@core/utils/env-variables";
import { CommandManager } from "./commands/command.manager";

export default class Client extends DiscordClient {

    static instance: Client;

    commandManager: CommandManager;

    constructor() {
        super({
            intents: [],
            partials: []
        });

        logHiroshima();
        Logger.info(`Starting HiroBot V${version}`);

        Client.instance = this;
        this.login(getStringEnv("TOKEN"));

        this.commandManager = new CommandManager();
    }
}