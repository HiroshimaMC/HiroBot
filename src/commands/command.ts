import { ChatInputCommandInteraction, SlashCommandBuilder, SlashCommandSubcommandsOnlyBuilder } from "discord.js";

export abstract class Command {

    abstract readonly slashCommand: Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup"> | SlashCommandSubcommandsOnlyBuilder;

    get name(): string {
        return this.slashCommand.name;
    }

    get description(): string {
        return this.slashCommand.description;
    }

    abstract execute(command: ChatInputCommandInteraction): void;
}