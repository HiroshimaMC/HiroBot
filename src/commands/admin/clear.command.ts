import { simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";
import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";
import { Command } from "../command";

export default class ClearCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName(msg("cmd-clear-builder-name"))
        .setDescription(msg("cmd-clear-builder-description"))
        .addNumberOption((option) => option
            .setName(msg("cmd-clear-builder-params-amount-name"))
            .setDescription(msg("cmd-clear-builder-params-amount-description"))
            .setRequired(false)
            .setMinValue(1)
            .setMaxValue(100)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

    async execute(command: ChatInputCommandInteraction): Promise<void> {
        const number = command.options.getNumber(msg("cmd-clear-builder-params-amount-name")) ?? 10;

        if (!(command.channel instanceof TextChannel)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error-use-in-text-channel"))],
                ephemeral: true
            });
            return;
        }

        const deletedMessages = await command.channel.bulkDelete(number);

        command.reply({
            embeds: [simpleEmbed(msg("cmd-clear-success", {
                amount: deletedMessages.size
            }))],
            ephemeral: true
        })
    }
}