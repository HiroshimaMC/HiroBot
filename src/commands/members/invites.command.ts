import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { Command } from "../command";

export default class InviteCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName("invites")
        .setDescription("Obtenir votre nombre d'invitations.");

    async execute(command: ChatInputCommandInteraction) {
        if (!command.guild) return;

        const invites = (await command.guild.invites.fetch())
            .filter((invite) => invite.inviterId === command.user.id)
            .map((invite) => invite.uses ?? 0)
            .reduce((acc, curr) => acc + curr);

        command.reply(`Vous avez ${invites} invitations.`)
    }
}