import Client from "@core/client";
import { request } from "@core/utils/request";
import { Events, GuildMember } from "discord.js";
import { Event } from "../event";

export default class GuildMemberAdd extends Event {

    name = Events.GuildMemberAdd;

    enabledInDev = false;

    async execute(member: GuildMember) {
        if (member.user.bot) return;

        const newInvites = await (await Client.instance.getGuild()).invites.fetch();

        const oldInvites = Client.instance.invites;

        const invite = newInvites.find((i) => (i.uses!) > (oldInvites.get(i.code)!));
        if (!invite) return;
        if (!invite.inviter?.id) return;

        await request("post", "/v1/discord/members/invites/create", {
            body: JSON.stringify({
                inviterId: invite.inviter.id,
                joinerId: member.id
            })
        });

        await Client.instance.initInvites();
    }

}