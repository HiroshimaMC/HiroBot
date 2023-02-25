import { Collection } from "discord.js";
import { lstatSync, readdirSync } from "fs";
import { Command } from "@core/commands/command";
import Logger from "@core/utils/logger";
import Client from "@core/client";

export class CommandManager {

    commands: Collection<string, Command> = new Collection();

    constructor() {
        this.load().then(() => this.listener());
    }

    private async load(): Promise<void> {
        const directories = readdirSync(__dirname);

        for (const dir of directories) {
            if (!lstatSync(`${__dirname}/${dir}`).isDirectory()) continue;

            const files = readdirSync(`${__dirname}/${dir}`).filter((file) => file.endsWith(".ts") || file.endsWith("js"));

            for (const file of files) {
                const dynamicImport = await import(`${__dirname}/${dir}/${file}`);
                const command: Command = new dynamicImport.default();

                this.commands.set(command.name, command);
            }
        }

        Logger.info(`${this.commands.size} commands has been loaded`);
    }

    private async listener(): Promise<void> {
        Client.instance.on("interactionCreate", async (interaction) => {
            if (!interaction.isChatInputCommand()) return;

            const command = this.commands.get(interaction.commandName);

            if (command) command.execute(interaction);
        })
    }

    async register(): Promise<void> {
        // await (await Client.instance.application?.commands.set(
        //     this.commands.map((command) => command.slashCommand.toJSON())
        // ));

        await (await Client.instance.getGuild()).commands.set(
            this.commands.map((command) => command.slashCommand.toJSON())
        );

        Logger.info("Successfully registered application (/) commands");
    }
}