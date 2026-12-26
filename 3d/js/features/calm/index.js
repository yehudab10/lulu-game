// features/calm — 🧘 A CALM SCREEN (the owner, 2026-11-20: "lesser pop ups, especially in party mode").
//
// The pop-up budget itself lives in ONE place, hud.js (every feature's H.toast goes through it: priorities, one toast
// at a time on a phone, flavour toasts dropped rather than queued, coalescing — see THE BUDGET there). This module
// tells it two things every frame-ish:
//   quiet — with friends (a 🎉 party) or with strangers' ghosts around (the EVERYONE layer): flavour toasts much rarer
//   busy  — a chase, a dialogue, a scene that isn't the open road: flavour toasts are dropped
// and makes Lulu's chatter default to QUIET with friends (⚙️ Settings › 💬 Lulu's chatter stays the player's: we only
// switch a "normal" to "quiet" for the party and switch it back after — chatterAuto marks that it was us).
import { ctx, on, hook } from "../../core/ctx.js";
import { input } from "../../input.js";
import { save3d, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";

const party = () => !!(ctx.party && ctx.party.active);
const quiet = () => party() || !!(ctx.mp && ctx.mp.connected && ctx.mp.near > 0);
function busy() {
    const st = ctx.state, def = ctx.states[st] || {};
    if (ctx.dialogOpen) return true;
    if (!(def.driving || st === "footRun")) return true;                       // a scene, a menu, an interior…
    if (ctx.law && ctx.law.chasing) return true;                               // a chase: eyes on the road
    return false;
}
// she pressed a button: a toast in the next second answers it (the budget treats it as normal, not flavour)
let pressT = -9;
// (not the left stick's menu-navigation repeats: walking with the stick held forward fires `up` every 0.16 s — that
//  counted as "she pressed a button" the whole walk and switched the bubble budget off on a controller; ci/calmfoot)
const NAV = new Set(["up", "down"]);
const pressedNow = () => { const P = input.pressed; if (P) for (const k in P) if (P[k] && !NAV.has(k)) return true; return false; };
hook("update", () => { if (pressedNow()) pressT = ctx.time; }, 1000);
// Lulu just said a line (banter): that IS the moment's pop-up — a flavour toast right after it is dropped (one pop-up per moment)
let lineT = -9;
on("banter:line", () => { lineT = ctx.time; });
const gate = { quiet: false, busy: false, chase: false, acted: false, call: false, line: false, foot: false, drive: false, town: false, moving: false };
H.setCalmGate(() => {
    gate.quiet = quiet(); gate.busy = busy(); gate.chase = !!(ctx.law && ctx.law.chasing);
    gate.call = !!(ctx.phone && ctx.phone.active);              // a phone call's card is up
    gate.acted = pressedNow() || ctx.time - pressT < 1;
    gate.foot = ctx.state === "footRun";                        // on foot: the street's one shared speech budget (hud.js › bubbleOk)
    gate.drive = !gate.foot && ctx.state === "playing";                                     // driving (town or highway): the same, longer while moving
    gate.town = gate.drive && !!(ctx.town && ctx.town.active);
    gate.moving = gate.drive && !!ctx.car && Math.abs(ctx.car.speed || 0) > 5;
    gate.line = ctx.time - lineT < 1.2;
    return gate;
});

// ── 💬 chatter: QUIET by default with friends ─────────────────────────────
const S = () => save3d.settings || (save3d.settings = {});
function partyChatter(inParty) {
    const s = S();
    if (inParty && (s.chatter || "normal") === "normal") { s.chatter = "quiet"; s.chatterAuto = true; saveSoon(); }
    else if (!inParty && s.chatterAuto) { if (s.chatter === "quiet") s.chatter = "normal"; delete s.chatterAuto; saveSoon(); }
}
on("party:status", e => { if (e && e.want !== undefined) partyChatter(e.want); });      // (a line that comes or goes says { connected } only: she was "quiet" with friends for the half second before it stood)
on("boot", () => partyChatter(party()));                    // (a save from inside a party: put it back)
on("settings", e => { if (e && e.id === "chatter") { delete S().chatterAuto; saveSoon(); } });   // the player chose: theirs now

ctx.calm = {
    /** Is it "quiet" now (friends / strangers around)? */ get quiet() { return quiet(); },
    /** Is she busy (chase, scene, dialogue)? */ get busy() { return busy(); },
    /** THE AMBIENT BUDGET (ci/calmfoot) — ask before any ambient line / callout that isn't already a speech bubble:
     *  `ctx.calm.ambient({ text, who, d, dur })` → true = say it now, false = stay silent (don't queue it). The bubble
     *  helpers (ctx.foot.say / foot `bubble`, banter `npcBubble`, roadevents `bubble`) already ask it themselves — on foot
     *  that's one talker at a time, ≥ 8.5 s apart, the nearest voice wins, no line twice inside 30 s, no speaker twice
     *  inside 6 s, and a flavour toast spends the same turn (hud.js › bubbleOk). */
    ambient: ({ text = "", who = null, d = 0, dur = 2.4 } = {}) => H.bubbleOk(dur, { text, who, d }),
    /** The budget's counters (tests): toasts + bubbles shown / dropped. */ stats: () => { const n = H.notifyState(); return { shown: n.shown, dropped: n.dropped, bubbles: H.bubbleStats() }; },
};
