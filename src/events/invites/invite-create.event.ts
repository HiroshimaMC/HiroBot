import Client from "@core/client";
import { Events, Invite } from "discord.js";
import { Event } from "../event";

export default class InviteCreate extends Event {

    name = Events.InviteCreate;

    enabledInDev = false;

    async execute(invite: Invite) {
        Client.instance.invites.set(invite.code, invite.uses ?? 0);
    }
}