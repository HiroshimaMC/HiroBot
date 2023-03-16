import { Chart, ChartConfiguration } from "chart.js";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { simpleEmbed } from "@core/utils/embed";
import { msg } from "@core/utils/message";
import { request } from "@core/utils/request";
import { Invite } from "@core/utils/types";
import { AttachmentBuilder, ChatInputCommandInteraction, Collection, EmbedBuilder, GuildMember, SlashCommandBuilder, TextChannel } from "discord.js";
import { Command } from "../command";
import { dateFormat } from "@core/utils/date";
import DayJS from "@core/utils/day-js";

export default class InviteCommand extends Command {

    slashCommand = new SlashCommandBuilder()
        .setName("invites")
        .setDescription("Obtenir les invitations d'un membre.")
        .addUserOption((option) => option
            .setName("membre")
            .setDescription("Membre")
        )
        .setDMPermission(false);

    async execute(command: ChatInputCommandInteraction) {
        const member = command.options.getMember("membre") ?? command.member;

        if (!(member instanceof GuildMember)) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"))]
            });
            return;
        }

        if (!member.user) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error"))]
            });
            return;
        }

        const invitesRes = await request<Invite[]>("get", `/v1/discord/members/invites/${member.user.id}`);
        if (!invitesRes.success) {
            command.reply({
                embeds: [simpleEmbed(msg("cmd-error-server"))]
            });
            return;
        }

        if (!(command.channel instanceof TextChannel)) return;

        const invitations = invitesRes.data.reverse();
        const invitationsByDate = new Collection<string, number>();

        if (invitationsByDate.size < 10) {

        }

        for (const invite of invitations) {
            const currDate = dateFormat(DayJS(invite.createdAt).tz());
            if (invitationsByDate.has(currDate)) continue;

            const inviteList = invitations.map((i) => dateFormat(DayJS(i.createdAt).tz()) === currDate);
            invitationsByDate.set(currDate, inviteList.length);
        }

        Chart.defaults.color = "#FFFFFF";

        const config: ChartConfiguration = {
            type: "bar",
            data: {
                labels: invitations.map((inv) => {
                    return dateFormat(DayJS(inv.createdAt).tz());
                }),
                datasets: [{
                    label: "Vos invitations",
                    backgroundColor: "#B21919",
                    borderColor: "#B21919",
                    tension: 1,
                    data: invitationsByDate.map((inv) => inv),
                    pointRadius: 3
                }]
            },
            options: {
                plugins: {
                    legend: {
                        labels: { font: { family: "Arial", size: 12 } }
                    },
                    title: {
                        font: { family: "Arial", size: 18 }
                    },
                    tooltip: {
                        bodyFont: { family: "Arial", size: 12 }
                    },
                },
                scales: {
                    x: {
                        ticks: { font: { family: "Arial" } }
                    },
                    y: {
                        ticks: {
                            font: { family: "Arial" },
                            stepSize: 1
                        }
                    }
                },
            }
        };

        const chart = new ChartJSNodeCanvas({ height: 500, width: 1100 });

        // chart.registerFont(`${__dirname}/../../../resources/font/poppins-regular.ttf`, { family: "Poppins" });

        const embed = new EmbedBuilder()
            .setColor("#D82D08")
            .setTitle(`Les invitations de ${member.user.username}`)
            .setDescription(`✉️ **Invitations** : ${invitationsByDate.size}`)
            .setImage(`attachment://${member.user.id}-invites-chart.png`);

        const file = new AttachmentBuilder(
            chart.renderToBufferSync(config),
            { name: `${member.user.id}-invites-chart.png` }
        );

        command.reply({ embeds: [embed], files: [file] });
    }
}