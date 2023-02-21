import { ActivityType } from "discord.js";
import messages from "@resources/config/messages.json";
import Client from "@core/client";
import { Task } from "@core/tasks/task";
import { msg } from "@core/utils/message";

export default class StatusTask extends Task {

    private i = 0;

    private status: (keyof typeof messages)[] = [
        "presence-count-members",
    ];

    constructor() {
        super(60_000);
    }

    async run(): Promise<void> {
        const message = msg(this.status[this.i++ % this.status.length], {
            membersCount: await (await Client.instance.getMembers()).size
        });

        Client.instance.user?.setActivity({ name: message, type: ActivityType.Playing })
    }
}