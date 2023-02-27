
import { AttachmentBuilder, GuildMember, ChatInputCommandInteraction, SlashCommandBuilder, TextChannel } from "discord.js";
import { Rank } from 'canvacord';
import { msg } from "@core/utils/message";
import { Command } from "../command";
import { request } from "@core/utils/request";
import { GetRankResponse } from "@core/utils/types";
import { simpleEmbed } from "@core/utils/embed";

export default class RankCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName(msg("cmd-rank-builder-name"))
        .setDescription(msg("cmd-rank-builder-description"))
        .addUserOption((option) => option
            .setName(msg("cmd-rank-builder-params-member-name"))
            .setDescription(msg("cmd-rank-builder-params-member-description"))
        )
        .setDMPermission(false);

    async execute(command: ChatInputCommandInteraction): Promise<void> {
        const member = command.options.getMember(msg("cmd-rank-builder-params-member-name")) ?? command.member;

        if (!(member instanceof GuildMember)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"))]
            });
            return;
        }

        if (member.user.bot) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-rank-no-bot"))]
            });
            return;
        }

        const card = await this.getRankCard(member);
        if (!card) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error-server"))]
            });
            return;
        }

        command.reply({
            files: [card]
        });
    }

    private async getRankCard(member: GuildMember): Promise<AttachmentBuilder | null> {
        const reponse = await request<GetRankResponse>("get", `/v1/discord/members/rank/${member.id}`);

        if (!reponse.success) return null;

        const card = new Rank()
            .setAvatar(member.user.displayAvatarURL())
            .setCurrentXP(reponse.data.xp)
            .setLevel(reponse.data.level)
            .setRequiredXP(reponse.data.requiredXp)
            .setStatus("online", false, 6)
            .setRank(reponse.data.rank)
            .setProgressBar(member.displayHexColor, "COLOR")
            .setUsername(member.user.username)
            .setCustomStatusColor(member.displayHexColor)
            .setDiscriminator(member.user.discriminator);

        const cardName = member.user.username.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');

        return new AttachmentBuilder(await card.build(), {
            name: `rank-${cardName}.png`
        });
    }
}