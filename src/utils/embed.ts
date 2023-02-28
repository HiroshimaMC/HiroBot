import Client from "@core/client";
import { EmbedBuilder } from "discord.js";
import { isHexColor } from "./validators";

type EmbedType = "normal" | "error";

export const simpleEmbed = (message: string, type: EmbedType = "normal", title?: string): EmbedBuilder => {
    const color = type === "normal" ? "#D82D08" : "#D82D08";

    if (!isHexColor(color)) throw new Error("Invalid config: \"colors\" field in information.json need to be a valid hex color code");

    const embed = new EmbedBuilder()
        .setColor(color)
        .setDescription(message)
        .setFooter({ text: "HiroBot", iconURL: Client.instance.user?.displayAvatarURL() })
        .setTimestamp();

    if (title) embed.setTitle(title);

    return embed;
}

export const authorEmbed = (content: string, author: string, avatar: string): EmbedBuilder => {
    return simpleEmbed(content, "normal")
        .setAuthor({ name: author, iconURL: avatar });
}