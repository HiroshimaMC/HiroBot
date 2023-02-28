import { AuditLogEvent, Events, GuildBan, GuildMember } from "discord.js";
import { Event } from "../event";

export default class BanEvent extends Event {

    private kickExecutor: { id: string, amount: number, date: number }[] = [];

    private maxKickPerHour = 8;

    name = Events.GuildMemberRemove;

    async execute(member: GuildMember): Promise<void> {
        const logs = await member.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.MemberKick
        });

        const kickLog = logs.entries.first();
        if (!kickLog) return;

        const { executor, target } = kickLog;

        if (target?.id === member.user.id) {
            const executorId = executor?.id;
            if (typeof executorId !== "string") return;

            const executorIndex = this.kickExecutor.findIndex((exec) => exec.id === executorId);
            const executorModel = this.kickExecutor[executorIndex];
            if (executorModel) {
                if (Date.now() - executorModel.date < 3_600_000) {
                    const amount = executorModel.amount + 1;

                    if (amount < this.maxKickPerHour) {
                        this.kickExecutor[executorIndex] = {
                            id: executorId,
                            amount,
                            date: Date.now()
                        };
                    } else {
                        try {
                            await member.guild.members.cache.get(executorId)?.kick(`[RAID] Execute more than ${this.maxKickPerHour} kicks in one hour.`);
                        } catch { }
                    }
                }
            } else {
                this.kickExecutor.push({
                    id: executorId,
                    amount: 1,
                    date: Date.now()
                });
            }
        }
    }
}