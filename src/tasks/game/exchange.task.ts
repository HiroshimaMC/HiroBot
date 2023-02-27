import { AttachmentBuilder, TextChannel } from "discord.js";
import { Canvas, CanvasRenderingContext2D, createCanvas, loadImage } from "canvas";
import { join } from "path";
import config from "@resources/config/config.json";
import { Task } from "@core/tasks/task";
import Client from "@core/client";
import DayJS from "@core/utils/day-js";

export default class ExchangeTask extends Task {

    constructor() {
        super(60_000);
    }

    async run(): Promise<void> {
        const currentDate = DayJS().tz();
        if (currentDate.hour() !== 0 || currentDate.minute() !== 0) return;

        const channel = await Client.instance.channels.fetch(config.channels.exchange);
        if (!channel || !(channel instanceof TextChannel)) return;

        // channel.send({
        //     files: [await this.generateExchange()]
        // })
    }

    private async generateExchange() {
        const currentDate = DayJS().tz();
        const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

        const canvas = createCanvas(1920, 1080);
        const ctx = canvas.getContext("2d");

        const bgImage = await loadImage(join(__dirname, "../../../", "resources", "images", "bg_exchange.jpg"));
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height)

        ctx.font = "bold 90px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("STATISTIQUES DE LA BOURSE", canvas.width / 2, 130);

        ctx.font = "48px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(`${currentDate.day()} ${months[currentDate.month() - 1].toLowerCase()} ${currentDate.year()}`, canvas.width / 2, 200);

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(600, 260);
        ctx.lineTo(canvas.width - 600, 260);
        ctx.stroke();

        const items = ["wheat", "melon", "beet", "bonemeal", "wood", "diamond", "uranium", "radium"];
        await Promise.all(items.map(async (item, i) => (
            this.generateItemSection(
                canvas,
                ctx,
                120 + (650 * (i % 3)),
                350 + (220 * Math.floor(i % items.length / 3)),
                item
            )
        )));

        return new AttachmentBuilder(canvas.toBuffer(), {
            name: `${currentDate.year()}-${currentDate.month()}-${currentDate.day()}_exchange.png`
        });
    }

    private async generateItemSection(canvas: Canvas, ctx: CanvasRenderingContext2D, x: number, y: number, item: string) {
        const itemSize = 90;
        const diff = 40;
        const slotSize = itemSize + diff;

        const slot = await loadImage(join(__dirname, "../../../", "resources", "images", "items", "item_frame.png"));
        ctx.drawImage(slot, x, y, slotSize, slotSize);

        const image = await loadImage(join(__dirname, "../../../", "resources", "images", "items", `${item}.png`));
        ctx.drawImage(image, x + (diff / 2), y + (diff / 2), itemSize, itemSize);

        ctx.font = "bold 60px Arial";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("1'000 $", x + slotSize + 30, y + (slotSize / 2));
    }
}