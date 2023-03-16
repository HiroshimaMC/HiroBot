import { simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";
import { request } from "@core/utils/request";
import { TopInvite } from "@core/utils/types";
import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { Command } from "../command";

export default class TopInvitesCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName("top-invites")
        .setDescription("Classement des invitations")
        .setDMPermission(false);

    async execute(command: ChatInputCommandInteraction) {
        const response = await request<TopInvite[]>("get", "/v1/discord/members/invites/top");
        if (!response.success) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error-server"))]
            });
            return;
        }

        const ranking: string[] = [];
        await Promise.all(response.data.map(async (invite, i) => {
            console.log(invite);
            const member = await command.guild?.members.fetch(invite.inviterId);
            ranking.push(`**${i + 1}#** ${member?.user.username ?? "-"} : ${invite.uses} invitation(s)`);
        }));

        const embed = new EmbedBuilder()
            .setColor("#D82D08")
            .setTitle("Classement des invitations")
            .setDescription(ranking.join("\n"));

        command.reply({ embeds: [embed] });
    }
}