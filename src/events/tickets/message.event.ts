import { Events, Message, TextChannel } from "discord.js";
import config from "@resources/config/config.json";
import { request } from "@core/utils/request";
import { Event } from "../event";

export default class CreateMemberEvent extends Event {

    name = Events.MessageCreate;

    enabledInDev = false;

    async execute(message: Message) {
        if (message.author.bot || message.system) return;

        const channel = message.channel;
        if (!(channel instanceof TextChannel)) return;
        if (channel.parentId !== config.categories.tickets) return;

        request("post", "/v1/discord/tickets/transcript", {
            body: JSON.stringify({
                authorId: message.author.id,
                content: message.content,
                attachments: message.attachments.map((attachment) => attachment.url),
                channelId: channel.id,
                messageId: message.id
            })
        });
    }
}