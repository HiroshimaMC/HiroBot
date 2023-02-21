import { lstatSync, readdirSync } from "fs";
import Logger from "@core/utils/logger";
import { Task } from "@core/tasks/task";

export class TaskManager {

    private tasks: number = 0;

    constructor() {
        this.load();
    }

    private async load(): Promise<void> {
        const directories = readdirSync(__dirname);

        for (const dir of directories) {
            if (!lstatSync(`${__dirname}/${dir}`).isDirectory()) continue;

            const files = readdirSync(`${__dirname}/${dir}`).filter((file) => file.endsWith(".ts") || file.endsWith("js"));

            for (const file of files) {
                const dynamicImport = await import(`${__dirname}/${dir}/${file}`);
                const task: Task = new dynamicImport.default();

                this.tasks++;
            }
        }

        Logger.info(`${this.tasks} tasks has been loaded`);
    }
}