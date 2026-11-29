// features/heist — 💰 the bank job with friends as a 👯 › Missions entry (ci/friends stage 2, step 3: ctx.group.invitable).
// ci/crimefix (owner, 2026-11-29: "it also feels difficult to understand how to do something like commit a bank robbery
// together"): saying yes IS joining. Everyone who said yes is in the crew at once with their part (crew.js › fromMission):
// the one who offered it leads; the bank to meet at is lit on the 📱 Map; the objective line says what to do next, what
// each friend is doing, and who we're waiting for. No second invitation at the vault, no banner to read in 5 seconds.
// Joining still needs each friend's OWN heist rules (one a run, the cooldown) — checked on the offerer's screen here and
// by every screen's own heist when it goes in.
import { ctx, on } from "../../core/ctx.js";
import { blocked } from "./job.js";
import { fromMission } from "./crew.js";

const why = () => {
    if (!ctx.enabled("heist")) return "This is off right now.";
    const p = ctx.party;
    if (!(p && p.active && p.activity && p.activity.k === "roam")) return "You can only do this with friends.";
    return blocked() || "";
};
let reg = false;
function register() {
    if (reg || !ctx.group || !ctx.group.invitable) return reg;
    ctx.group.invitable({ id: "heist.bank", icon: "💰", title: "The bank job", blurb: "Rob a bank together. Each of you gets a part, and you split the money.", max: 4, canStart: why, start: fromMission });
    return (reg = true);
}
if (!register()) on("boot", register);
