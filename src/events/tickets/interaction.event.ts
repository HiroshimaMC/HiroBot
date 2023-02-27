import { ActionRowBuilder, ButtonBuilder, ButtonInteraction, ButtonStyle, ChannelType, Events, Interaction, TextChannel } from "discord.js";
import config from "@resources/config/config.json";
import { Event } from "../event";
import Client from "@core/client";
import { simpleEmbed } from "@core/utils/embed";
import { request } from "@core/utils/request";
import { CreateTicketResponse } from "@core/utils/types";

export default class InteractionCreateEvent extends Event {

    name = Events.InteractionCreate;

    async execute(interaction: Interaction): Promise<void> {
        if (!interaction.isButton()) return;
        if (interaction.customId === "ticket_panel") this.handleTicketCreation(interaction);

    }

    private async handleTicketCreation(interaction: ButtonInteraction) {
        const response = await request<CreateTicketResponse>("post", "/v1/discord/tickets/create", {
            body: JSON.stringify({
                authorId: interaction.user.id,
                authorUsername: interaction.user.username
            })
        });
        if (!response.success) {
            interaction.reply({
                content: "Tu as déjà un ticket ouvert. Ferme le si tu souhaites en ouvrir un nouveau.",
                ephemeral: true
            });
            return;
        }

        const guild = await Client.instance.getGuild();
        const channel = await guild.channels.create({
            name: `ticket-${response.data.id.toString().padStart(4, "0")}`,
            type: ChannelType.GuildText,
            parent: config.categories.tickets,
            permissionOverwrites: [
                {
                    id: guild.roles.everyone,
                    deny: "ViewChannel"
                },
                {
                    id: interaction.user.id,
                    allow: ["ViewChannel", "SendMessages", "AttachFiles", "EmbedLinks"]
                }
            ]
        });

        const embed = simpleEmbed(
            "Nous te répondrons le plus rapidement possible. \n" +
            "Pour fermer le ticket, clique sur le bouton ci-dessous."
        );

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`ticket_close ${response.data.id}`)
                    .setEmoji("🔒")
                    .setStyle(ButtonStyle.Secondary)
            );

        channel.send({
            content: `<@${interaction.user.id}>`,
            embeds: [embed],
            components: [row]
        });

        interaction.reply({
            content: `Tu as ouvert le ticket <#${channel.id}>`,
            ephemeral: true
        });
    }

    private async handleTicketClose(interaction: ButtonInteraction): Promise<void> {
        const ticketId = interaction.customId.replace("ticket_close ", "");
        const channel = await Client.instance.channels.fetch(interaction.channelId);
        if (!(channel instanceof TextChannel)) return;


    }
}