import { APIInteractionGuildMember, GuildMember, GuildMemberRoleManager } from "discord.js";

export const isRoleHigher = (
    member1: GuildMember | APIInteractionGuildMember | null,
    member2: GuildMember | APIInteractionGuildMember | null
): boolean => {
    if (!member1 || !member2) return false;
    if (!(member1.roles instanceof GuildMemberRoleManager) || !(member2.roles instanceof GuildMemberRoleManager)) return false;
    return member1.roles.highest.position > member2.roles.highest.position;
}