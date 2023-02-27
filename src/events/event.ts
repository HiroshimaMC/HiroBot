import { Events } from "discord.js";

export abstract class Event {

    abstract name: Events;

    once: boolean = false;

    enabledInDev: boolean = true;

    abstract execute(...args: unknown[]): void;
}