import { Client as DiscordClient } from "discord.js";
import { version } from "../package.json"
import Logger from "@core/utils/logger";
import { getStringEnv } from "./utils/env-variables";

export default class Client extends DiscordClient {

    static instance: Client;

    constructor() {
        super({
            intents: [],
            partials: []
        });

        Logger.info(`Starting HiroBot V${version}`);
        Client.instance = this;
        this.login(getStringEnv("TOKEN"));
    }
}