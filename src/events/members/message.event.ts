import { Events, Message, TextChannel } from "discord.js";
import messages from "@resources/config/messages.json";
import { request } from "@core/utils/request";
import { IncreaseMessagesResponse } from "@core/utils/types";
import { Event } from "../event";
import { msg } from "@core/utils/message";

export default class CreateMemberEvent extends Event {

    name = Events.MessageCreate;

    enabledInDev = false;

    async execute(message: Message) {
        if (message.author.bot || message.system) return;

        const response = await request<IncreaseMessagesResponse>("patch", "/v1/discord/members/messages/increase", {
            body: JSON.stringify({
                id: message.author.id,
                username: message.author.username
            })
        });

        if (!response.success) return;

        const level = response.data.level;
        const upLevel = response.data.upLevel;

        if (upLevel) {
            const congratulateMessages: (keyof typeof messages)[] = [
                "rank-congraculate-1",
                "rank-congraculate-2",
                "rank-congraculate-3"
            ];


            if (!(message.channel instanceof TextChannel)) return;

            message.channel.send(msg(congratulateMessages[Math.floor(Math.random() * congratulateMessages.length)], {
                username: `<@${message.author.id}>`,
                level
            }));
        }
    }
}