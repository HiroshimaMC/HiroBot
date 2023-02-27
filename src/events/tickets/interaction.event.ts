import { ActionRowBuilder, ButtonBuilder, ButtonInteraction, ButtonStyle, ChannelType, Events, Interaction } from "discord.js";
import config from "@resources/config/config.json";
import { Event } from "../event";
import Client from "@core/client";
import { simpleEmbed } from "@core/utils/embed";

export default class InteractionCreateEvent extends Event {

    name = Events.InteractionCreate;

    async execute(interaction: Interaction): Promise<void> {
        if (!interaction.isButton()) return;
        if (interaction.customId === "ticket_panel") this.handleTicketCreation(interaction);

    }

    private async handleTicketCreation(interaction: ButtonInteraction) {
        const guild = await Client.instance.getGuild();
        const channel = await guild.channels.create({
            name: "ticket-0001",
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
                    .setCustomId(`ticket_close ${1}`)
                    .setEmoji("🔒")
                    .setStyle(ButtonStyle.Secondary)
            );

        channel.send({
            content: `<@${interaction.user.id}>`,
            embeds: [embed],
            components: [row]
        });
    }
}