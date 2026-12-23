// 🎨 ONE BLOCK OF AVENUE J, DONE PROPERLY (roadmap 91, ci/artblock → ci/newlook) — the art + motion trial. ON for players since
// 2026-12-23 (the owner's word: AGENTS.md row 91), on MEDIUM and HIGH, on a device that shows it can (check.js). What it is, how it's made, what it costs: 3d/docs/next/ci-artblock.md.
//   ?artblock=1          the look forced on, for looking at it: ▶ PLAY starts on the block (a TODAY | NEW button + the frames a second)
//   ?artblock=check      exactly what a player gets, should the switch be off: no panel, and the device times itself first (check.js, device.js)
//   ?artblock=0          today's look: this file is all that loads (no model, picture, hook or listener)
//   &artblockview=0      no panel (pictures, tests) · &time=noon|dusk|night · &tier=low|medium|high (this visit only)
/** on: for players · tiers: the graphics levels that get the block · people: …that get the new townspeople, in every town (town.js). (LOW keeps today's street: on an empty one the new storefronts are 18 % more triangles + 6 MB
 *  more on the card, and an old phone has neither to spare: docs/next/ci-artblock.md › Speed) */
// (people: off for an afternoon on 2026-12-23 - close up you could see up a seated woman's skirt; on again with a skirt that is closed underneath: test artblockcloth, sheets 3d/docs/qa/artblock-sheet-*.jpg)
export const SWITCH = { on: true, tiers: { medium: true, high: true, low: false }, people: { medium: true, high: true, low: false } };
const Q = typeof location === "undefined" ? new URLSearchParams("") : new URLSearchParams(location.search), q = Q.get("artblock");
/** Forced by the link (never timed, never remembered)? */
export const FORCED = q === "1";
export const ON = FORCED || q === "check" || (SWITCH.on && q !== "0");
if (ON) import("./main.js").catch(e => console.error("[artblock]", e));
