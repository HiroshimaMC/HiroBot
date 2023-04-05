import { ActionRowBuilder, ButtonBuilder, ButtonInteraction, ButtonStyle, ChannelType, EmbedBuilder, Events, Interaction, TextChannel } from "discord.js";
import config from "@resources/config/config.json";
import { Event } from "../event";
import Client from "@core/client";
import { simpleEmbed } from "@core/utils/embed";
import { request } from "@core/utils/request";
import { CloseTicketResponse, CreateTicketResponse } from "@core/utils/types";
import { msg } from "@core/utils/message";

export default class InteractionCreateEvent extends Event {

    name = Events.InteractionCreate;

    enabledInDev = false;

    async execute(interaction: Interaction): Promise<void> {
        if (!interaction.isButton()) return;
        if (interaction.customId === "ticket_panel") this.handleTicketCreation(interaction);
        if (interaction.customId.startsWith("ticket_close ")) this.handleTicketClose(interaction);
        if (interaction.customId.startsWith("ticket_delete ")) this.handleDeleteTicket(interaction);
        if (interaction.customId.startsWith("ticket_reopen ")) this.handleReopenTicket(interaction);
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
                },
                {
                    id: config.roles.support,
                    allow: ["ViewChannel", "SendMessages", "AttachFiles", "EmbedLinks"]
                }
            ]
        });

        request("patch", "/v1/discord/tickets/channel-id", {
            body: JSON.stringify({
                ticketId: response.data.id,
                channelId: channel.id
            })
        });

        interaction.reply({
            content: `Tu as ouvert le ticket <#${channel.id}>`,
            ephemeral: true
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
                    .setLabel("Fermer")
                    .setStyle(ButtonStyle.Secondary)
            );

        channel.send({
            content: `<@${interaction.user.id}>`,
            embeds: [embed],
            components: [row]
        });
    }

    private async handleTicketClose(interaction: ButtonInteraction): Promise<void> {
        const ticketId = interaction.customId.replace("ticket_close ", "");
        const channel = await Client.instance.channels.fetch(interaction.channelId);
        if (!(channel instanceof TextChannel)) return;

        const response = await request<CloseTicketResponse>("patch", "/v1/discord/tickets/close", {
            body: JSON.stringify({
                id: Number(ticketId)
            })
        });

        if (!response.success) {
            interaction.reply({
                embeds: [simpleEmbed(msg("ticket-messages-close-error"))],
                ephemeral: true
            });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor("#DCE81B")
            .setDescription(`Le ticket a été fermé par <@${interaction.user.id}>`);

        await channel.send({
            embeds: [embed]
        });

        interaction.deferUpdate();

        for (const userId of response.data.usersId) {
            const member = await interaction.guild?.members.fetch(userId);
            if (member) {
                try {
                    await channel.permissionOverwrites.delete(member.user);
                } catch { }
            }
        }

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`ticket_reopen ${ticketId}`)
                    .setEmoji("🔓")
                    .setLabel("Ouvrir")
                    .setStyle(ButtonStyle.Secondary)
            )
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`ticket_delete ${ticketId}`)
                    .setEmoji("⛔")
                    .setLabel("Supprimer")
                    .setStyle(ButtonStyle.Secondary)
            );

        channel.send({
            embeds: [
                new EmbedBuilder().setDescription("```Action pour l'équipe de support```")
            ],
            components: [row]
        });
    }

    private async handleDeleteTicket(interaction: ButtonInteraction) {
        const ticketId = interaction.customId.replace("ticket_delete ", "");
        const channel = await Client.instance.channels.fetch(interaction.channelId);
        if (!(channel instanceof TextChannel)) return;

        const response = await request("delete", "/v1/discord/tickets/delete", {
            body: JSON.stringify({
                id: Number(ticketId)
            })
        });

        if (!response.success) {
            interaction.reply({
                embeds: [simpleEmbed(msg("ticket-messages-delete-error"))],
                ephemeral: true
            });
            return;
        }
        const embed = new EmbedBuilder()
            .setColor("#D82D08")
            .setDescription("Le ticket va être supprimé dans 5 secondes");

        await channel.send({
            embeds: [embed]
        });

        try {
            interaction.message.delete();
        } catch { }

        interaction.deferUpdate();

        setTimeout(() => {
            try {
                channel.delete()
            } catch { }
        }, 5_000);
    }

    private async handleReopenTicket(interaction: ButtonInteraction) {
        const ticketId = interaction.customId.replace("ticket_reopen ", "");
        const channel = await Client.instance.channels.fetch(interaction.channelId);
        if (!(channel instanceof TextChannel)) return;

        const response = await request<CloseTicketResponse>("patch", "/v1/discord/tickets/reopen", {
            body: JSON.stringify({
                id: Number(ticketId)
            })
        });
        if (!response.success) {
            interaction.reply({
                embeds: [simpleEmbed(msg("ticket-messages-reopen-error"))],
                ephemeral: true
            });
            return;
        }

        for (const userId of response.data.usersId) {
            const member = await interaction.guild?.members.fetch(userId);
            if (member) {
                await channel.permissionOverwrites.set([
                    {
                        id: channel.guild.roles.everyone,
                        deny: ["ViewChannel"]
                    },
                    {
                        id: member.id,
                        allow: ["ViewChannel", "SendMessages", "AttachFiles", "EmbedLinks"]
                    },
                    {
                        id: config.roles.support,
                        allow: ["ViewChannel", "SendMessages", "AttachFiles", "EmbedLinks"]
                    }
                ]);
            }
        }

        const embed = new EmbedBuilder()
            .setColor("#53E81B")
            .setDescription(`Le ticket a été réouvert par <@${interaction.user.id}>`);

        await channel.send({
            embeds: [embed]
        });

        try {
            interaction.message.delete();
        } catch { }

        interaction.deferUpdate();
    }
}