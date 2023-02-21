export abstract class Task {

    protected time: number;

    protected timer: NodeJS.Timer;

    constructor(time: number) {
        this.time = time;
        this.timer = setInterval(() => this.run(), time);
    }

    abstract run(): void;

    stop(): void {
        clearInterval(this.timer);
    }
}