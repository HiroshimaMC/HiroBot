import { Events, Message } from "discord.js";
import { request } from "@core/utils/request";
import { IncreaseMessagesResponse } from "@core/utils/types";
import { Event } from "../event";

export default class CreateMemberEvent extends Event {

    name = Events.MessageCreate;

    async execute(message: Message) {
        if (message.author.bot || message.system) return;

        const response = await request<IncreaseMessagesResponse>("patch", "/v1/discord/members/messages/increase", {
            body: JSON.stringify({
                id: message.author.id,
                username: message.author.username
            })
        });

        if (!response.success) return;

        const messagesCount = response.data.messagesCount;
    }
}