import { ActionRow, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChatInputCommandInteraction, createComponentBuilder, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";
import config from "@resources/config/config.json";
import Client from "@core/client";
import { Command } from "../command";
import { simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";

export default class TicketPanelCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName("ticketpanel")
        .setDescription("Envoyer le panneau des tickets")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

    async execute(command: ChatInputCommandInteraction): Promise<void> {
        const channel = await Client.instance.channels.fetch(config.channels.tickets);
        if (!(channel instanceof TextChannel)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"), "error")],
                ephemeral: true
            });
            return;
        }

        const embed = simpleEmbed("En cliquant sur le bouton ci-dessous, vous ouvrirez un ticket.")
            .setTitle("Ouvrir un ticket");

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId("ticket_panel")
                    .setEmoji("📩")
                    .setLabel("Ouvrir un ticket")
                    .setStyle(ButtonStyle.Secondary)
            );

        channel.send({
            embeds: [embed],
            components: [row]
        });

        command.reply({
            embeds: [simpleEmbed(msg("cmd-ticketpanel-success-send"))],
            ephemeral: true
        });
    }
}