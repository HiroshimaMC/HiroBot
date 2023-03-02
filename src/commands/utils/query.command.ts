import { simpleEmbed } from "@core/utils/embed";
import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { statusBedrock } from "minecraft-server-util";
import { Command } from "../command";

export default class QueryCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName("query")
        .setDescription("Récupérer les informations d'un serveur.")
        .addStringOption((option) => option
            .setName("adresse")
            .setDescription("Adresse du serveur")
            .setRequired(true)
        )
        .addNumberOption((option) => option
            .setName("port")
            .setDescription("Le port du serveur")
            .setRequired(false)
        );

    async execute(command: ChatInputCommandInteraction): Promise<void> {
        const host = command.options.getString("adresse") ?? "mcpe.fr";
        const port = command.options.getNumber("port") ?? 19132;

        try {
            const response = await statusBedrock(host, port, { enableSRV: true, timeout: 2000 });

            const embed = simpleEmbed(
                `**Version** : ${response.version.name}` + "\n\n" +
                `**Capacité** : ${response.players.online} / ${response.players.max}` + "\n" +
                `**Mode de jeu** : ${response.gameMode}` + "\n\n" +
                "**Status** : En ligne"
            ).setTitle(`Status : ${response.motd.clean.split("\n")[0]}`);

            command.reply({
                embeds: [embed]
            });
        } catch {
            command.reply({
                embeds: [simpleEmbed("Ce serveur est hors ligne.")]
            });
        }
    }
}