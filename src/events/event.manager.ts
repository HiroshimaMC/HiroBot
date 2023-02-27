import { lstatSync, readdirSync } from "fs";
import Client from "@core/client";
import Logger from "@core/utils/logger";
import { Event } from "@core/events/event";
import { isDev } from "@core/utils/environment";

export class EventManager {

    private listeners: number = 0;

    constructor() {
        this.load();
    }

    private async load(): Promise<void> {
        const directories = readdirSync(__dirname);

        for (const dir of directories) {
            if (!lstatSync(`${__dirname}/${dir}`).isDirectory()) continue;

            const files = readdirSync(`${__dirname}/${dir}`).filter((file) => file.endsWith(".ts") || file.endsWith("js"));

            for (const file of files) {
                const dynamicImport = await import(`${__dirname}/${dir}/${file}`);
                const event: Event = new dynamicImport.default();

                if (!event.enabledInDev && isDev) continue;
                Client.instance[event.once ? "once" : "on"](String(event.name), (...args) => event.execute(...args));
                this.listeners++;
            }
        }

        Logger.info(`${this.listeners} events has been loaded`);
    }
}