import config from "@resources/config/config.json";
import Client from "@core/client";
import { request } from "@core/utils/request";
import { Events, GuildMember, TextChannel } from "discord.js";
import { Event } from "../event";
import { simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";

export default class CreateMemberEvent extends Event {

    name = Events.GuildMemberAdd;

    async execute(member: GuildMember) {
        if (member.user.bot) return;

        await request("post", "/v1/discord/members/create", {
            body: JSON.stringify({
                id: member.id,
                username: member.user.username
            })
        });

        const role = await (await Client.instance.getGuild()).roles.fetch(config.roles.jumin);
        if (role) member.roles.add(role);

        const channel = await Client.instance.channels.fetch(config.channels.welcome);
        if (!channel || !(channel instanceof TextChannel)) return;

        channel.send(msg("welcome-message", {
            username: `<@${member.id}>`
        }));
    }
}