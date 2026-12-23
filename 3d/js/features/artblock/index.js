// 🎨 ONE BLOCK OF AVENUE J, DONE PROPERLY (roadmap 91, ci/artblock → ci/newlook) — the art + motion trial. ASLEEP for players until SWITCH: this
// file is all that loads (no model, picture, hook or listener). What it is, how it's made, what it costs: 3d/docs/next/ci-artblock.md.
//   ?artblock=1          the look forced on, for looking at it: ▶ PLAY starts on the block (a TODAY | NEW button + the frames a second)
//   ?artblock=check      exactly what a player gets with the switch on: no panel, and the device times itself first (check.js, device.js)
//   ?artblock=0          today's look, whatever the switch or the device says
//   &artblockview=0      no panel (pictures, tests) · &time=noon|dusk|night · &tier=low|medium|high (this visit only)
export const SWITCH = { on: false };
const Q = typeof location === "undefined" ? new URLSearchParams("") : new URLSearchParams(location.search), q = Q.get("artblock");
/** Forced by the link (never timed, never remembered)? */
export const FORCED = q === "1";
export const ON = FORCED || q === "check" || (SWITCH.on && q !== "0");
if (ON) import("./main.js").catch(e => console.error("[artblock]", e));
