import Client from "@core/client";
import { Events } from "discord.js";
import { Event } from "../event";

export default class ReadyEvent extends Event {

    name = Events.ClientReady;

    async execute() {
       await Client.instance.commandManager.register();
    }
}