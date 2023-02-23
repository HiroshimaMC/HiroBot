import { Events } from "discord.js";

export abstract class Event {

    abstract name: Events;

    once: boolean = false;

    abstract execute(...args: unknown[]): void;
}