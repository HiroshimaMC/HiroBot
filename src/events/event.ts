import { ClientEvents } from "discord.js";

export abstract class Event {

    abstract name: keyof ClientEvents;

    once: boolean = false;

    abstract execute(...args: unknown[]): void;
}