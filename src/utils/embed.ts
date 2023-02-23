import { EmbedBuilder } from "discord.js";
import { isHexColor } from "./validators";

type EmbedType = "normal" | "error";

export const simpleEmbed = (message: string, type: EmbedType = "normal", title?: string): EmbedBuilder => {
    const color = type === "normal" ? "#D82D08" : "#D82D08";

    if (!isHexColor(color)) throw new Error("Invalid config: \"colors\" field in information.json need to be a valid hex color code");

    const embed = new EmbedBuilder()
        .setColor(color)
        .setDescription(message);

    if (title) embed.setTitle(title);

    return embed;
}