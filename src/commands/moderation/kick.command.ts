import { authorEmbed, simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";
import { isRoleHigher } from "@core/utils/role";
import { ChatInputCommandInteraction, GuildMember, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Command } from "../command";

export default class KickCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName(msg("cmd-kick-builder-name"))
        .setDescription(msg("cmd-kick-builder-description"))
        .addUserOption((option) => option
            .setName(msg("cmd-kick-builder-params-user-name"))
            .setDescription(msg("cmd-kick-builder-params-user-description"))
            .setRequired(true)
        )
        .addStringOption((option) => option
            .setName(msg("cmd-kick-builder-params-reason-name"))
            .setDescription(msg("cmd-kick-builder-params-reason-description"))
            .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)

    async execute(command: ChatInputCommandInteraction): Promise<void> {
        const member = command.options.getMember(msg("cmd-kick-builder-params-user-name")) ?? command.member;

        if (!(member instanceof GuildMember)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"), "error")],
                ephemeral: true
            });
            return;
        }

        if (!isRoleHigher(command.member, member)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-kick-error-user-no-permission"), "error")],
                ephemeral: true
            });
            return;
        }

        if (!member.kickable) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-kick-error-user-bot-no-permission"), "error")],
                ephemeral: true
            });
            return;
        }

        const reason = command.options.getString(msg("cmd-kick-builder-params-reason-name")) ?? "Aucune raison fournie."

        try {
            await member.kick(reason);
        } catch {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"))],
                ephemeral: true
            });
        }

        command.reply({
            embeds: [authorEmbed(
                msg("cmd-kick-success-reason", { reason }),
                msg("cmd-kick-success-title", { username: member.user.tag }),
                member.user.displayAvatarURL()
            )]
        });
    }
}