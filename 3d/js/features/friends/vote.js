// features/friends — 👯 the old LOBBY games (🏁 race, 🏡 road trip, 🪙 gelt dash, 🚓 cop tag) from a group.
// STAGE 2 (ci/friends-stage2, roadmap 25 — the owner: "with friends = the SAME game, not a mode"): they are no longer a
// vote that throws the whole group into a separate party run on a highway grid (hearts reset, the run's coins gone, home
// afterwards). They are WORLD GAMES now (features/openworld/games.js › race · trip · dash · tag): asked for from 📱 👯 ›
// Games like the other four, an INVITATION (friends opt in; nobody is pulled out of what they're doing), played on each
// player's OWN run from where the starter is, and over = everyone carries on from right there.
// This file only keeps the old API (`ctx.group.vote`) pointing at that. The old vote's network keys (gvp / gvy / gvx, the
// host's x.gv tally) are no longer sent or answered: an older copy's vote just never starts (it needed every yes).
import { ctx } from "../../core/ctx.js";

export const LOBBY = {
    race: { emoji: "🏁", name: "Race", blurb: "line up, first to the finish" },
    trip: { emoji: "🏡", name: "Road trip", blurb: "drive there together" },
    dash: { emoji: "🪙", name: "Gelt dash", blurb: "grab the most golden gelt" },
    tag: { emoji: "🚓", name: "Cop tag", blurb: "one cop, everyone else runs" },
};
const roaming = () => !!(ctx.group && ctx.group.roaming);

/** No votes any more (the games are invitations: features/openworld). */
export function current() { return null; }
/** Ask for one of the old lobby games: an openworld invitation from where I am (→ "" or why not). */
export function propose(k) {
    if (!LOBBY[k]) return "No such game";
    if (!roaming()) return "Games start when you're playing with friends";
    if (!ctx.openworld || !ctx.openworld.start) return "Games aren't on";
    return ctx.openworld.start(k) || "";
}
/** Hop into the open invitation (the old "yes"). */
export function voteYes() { return !!(ctx.openworld && ctx.openworld.join && ctx.openworld.join()); }
export function callOff() { return false; }
export function chipLine() { return ""; }
