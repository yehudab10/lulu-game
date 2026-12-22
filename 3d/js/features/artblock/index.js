// 🎨 ONE BLOCK OF AVENUE J, DONE PROPERLY (roadmap 91, ci/artblock) — the art + motion trial. ASLEEP for players: this file is
// all that loads (no model, picture, hook or listener) unless the page is opened with ?artblock=1. Turning it on for
// everyone is the owner's word. What it is, how it's made, what it costs: 3d/docs/next/ci-artblock.md.
//   ?artblock=1          the trial, starting NEW (a TODAY | NEW button + the frames a second)
//   &artblockview=0      no panel (pictures, tests) · &time=noon|dusk|night · &tier=low|medium|high (this visit only)
export const SWITCH = { on: false };
const Q = typeof location === "undefined" ? new URLSearchParams("") : new URLSearchParams(location.search);
export const ON = Q.get("artblock") === "1" || (SWITCH.on && Q.get("artblock") !== "0");
if (ON) import("./main.js").catch(e => console.error("[artblock]", e));
