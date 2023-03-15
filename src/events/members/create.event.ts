import { Events, GuildMember, TextChannel } from "discord.js";
import config from "@resources/config/config.json";
import Client from "@core/client";
import { request } from "@core/utils/request";
import { msg } from "@core/utils/message";
import { Event } from "../event";
import messages from "@resources/config/messages.json";

export default class CreateMemberEvent extends Event {

    name = Events.GuildMemberAdd;

    enabledInDev = false;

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

        const messagesList: (keyof typeof messages)[] = [
            "welcome-message-1",
            "welcome-message-2",
            "welcome-message-3",
            "welcome-message-4",
            "welcome-message-5"
        ];

        channel.send(msg(messagesList[Math.floor(Math.random() * messagesList.length)], {
            username: `<@${member.id}>`
        }));
    }
}