import { AuditLogEvent, Events, GuildBan } from "discord.js";
import { Event } from "../event";

export default class BanEvent extends Event {

    private banExecutor: { id: string, amount: number, date: number }[] = [];

    private maxBanPerHour = 5;

    name = Events.GuildBanAdd;

    async execute(ban: GuildBan): Promise<void> {
        const logs = await ban.guild.fetchAuditLogs({
            limit: 1,
            type: AuditLogEvent.MemberBanAdd
        });

        const banLog = logs.entries.first();
        if (!banLog) return;

        const { executor, target } = banLog;

        if (target?.id === ban.user.id) {
            const executorId = executor?.id;
            if (typeof executorId !== "string") return;

            const executorIndex = this.banExecutor.findIndex((exec) => exec.id === executorId);
            const executorModel = this.banExecutor[executorIndex];
            if (executorModel) {
                if (Date.now() - executorModel.date < 3_600_000) {
                    const amount = executorModel.amount + 1;

                    if (amount < this.maxBanPerHour) {
                        this.banExecutor[executorIndex] = {
                            id: executorId,
                            amount,
                            date: Date.now()
                        };
                    } else {
                        try {
                            await ban.guild.members.cache.get(executorId)?.kick(`[RAID] Execute more than ${this.maxBanPerHour} bans in one hour.`);
                        } catch { }
                    }
                }
            } else {
                this.banExecutor.push({
                    id: executorId,
                    amount: 1,
                    date: Date.now()
                });
            }
        }
    }
}