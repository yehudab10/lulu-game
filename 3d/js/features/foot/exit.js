// features/foot/exit.js — 🚪 THERE IS ALWAYS A WAY OUT OF THE CAR (the owner, 2026-12-18: "the bail button or exit
// button when in a car can sometimes not be there — there should always be a way to exit a car"; ci/exit-car).
//
// While she has the wheel (state "playing", the controls hers) there is ONE way out, on every device:
//   • touch: ONE button in ONE fixed place (#tx_foot_exit — the bottom of the extra-button column, whatever else shows)
//     whose label says what it does right now: 🚪 GET OUT (slow / stopped) or 🤸 BAIL (fast);
//   • a pad: HOLD △ / Y (a tap stays the camera) · keys: HOLD E (a tap stays ✋ for whatever prompt is up) — neither
//     fights the gas (✕ / RT / W). The button guide's "bail" row says it; stopped, the bottom prompt says it too.
// What it does (the same everywhere):
//   • stopped → she gets out right there (foot's "droveOff": the real door — cardoors — no 1.3 s wait, no kerb needed;
//     in a live lane the walking-in-the-lanes rules on foot apply as always);
//   • crawling (or fast with no dive to be had — streets off, Dina's mode, a call on) → the car brakes to a stop by
//     itself (her gas is ignored meanwhile), then she gets out;
//   • fast (> 3 m/s), or anything while the cops chase her → the streets dive (ctx.streets.bail: her own car too —
//     its warrant / crime / coasting-car rules unchanged).
// Getting out costs / triggers exactly what those two paths always did: nothing new is charged or recorded here.
// Not here: a ride she isn't driving (a friend's car — openworld's 🚪 HOP OUT; a taxi / bus / coach — their own way
// out), scripted moments that end by themselves (ARCHITECTURE › Foot ›
// Always a way out lists every one). Test: scripts/tests3d/carexit.js.
import { ctx, hook, css } from "../../core/ctx.js";
import { save3d, saveSoon } from "../../core/save.js";
import { CAMS } from "../../core/camera.js";
import { setControlRow } from "../../core/screens.js";
import { input, glyph, glyphSet, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";

/** Below this she simply gets out; between it and BAIL_AT the car brakes first; above BAIL_AT she dives. (m/s) */
export const CRAWL = 0.8, BAIL_AT = 3;
const HOLD = 0.42;            // a held △ / E (s): the same as the old hold-△ bail
const BRAKE_MAX = 6;          // the braking stop never takes longer than this (s): then she's out regardless

export const EX = {
    mode: null,               // what the way out does right now: "out" | "bail" | null (she isn't at the wheel)
    braking: null,            // { t } while the car brakes to a stop for her to get out
    pad: { armed: false, t: 0, cam: 0 }, key: { t: 0, done: false },
    label: "", el: null, ctl: false, exits: 0,
};

/** Somebody else's way out covers this moment (or nothing should be offered): null = she is at the wheel. */
function blocked() {
    const G = ctx.G;
    if (!(ctx.state === "playing" || lot()) || !EX.ctl || !ctx.car || !G || !ctx.foot) return "state";
    if (ctx.foot.active) return "onfoot";
    if (G.arrived) return "arrived";                                  // the Story Trip's arrival scene takes it from here
    if (!(G.hearts > 0)) return "knockout";                           // core's knock-out puts her on her feet itself
    if (ctx.streets && ctx.streets.jacking) return "jacking";
    if (ctx.openworld && ctx.openworld.riding) return "passenger";      // (a getter: the driver's uid) — 🚪 HOP OUT   // 🚪 HOP OUT
    if (ctx.paused) return "paused";
    if (ctx.foot.stay) return "stay";                                 // (Story Mode: a drive nobody gets out of)
    if (ctx.car.aloft) return "aloft";                                // (features/roadster: not from up there)
    return null;
}
/** In the middle of a Parking Challenge level (state "parking", her controls): the way out quits the run — the pause
 *  menu's own "Leave the Parking Challenge" (endRun("quit")) — and then she gets out of the car on the lot. */
const lot = () => ctx.state === "parking" && !!(ctx.parking && ctx.parking.active);
// (chased, the dive at any speed: stopping to stroll away was never a way out of a chase — the dive and its warrant are)
const chased = () => !!(ctx.law && ctx.law.chasing);
const canDive = () => !!(ctx.streets && ctx.streets.canBail && ctx.streets.canBail(chased() ? -1 : BAIL_AT));
/** What the one way out does right now: "out" | "bail" | null. */
export function exitMode() {
    if (blocked()) return null;
    if (lot()) return "out";
    // (chased: always the dive — even on a call, when streets' own check says no: a chase is never walked away from)
    if (canDive() || (chased() && ctx.streets && ctx.streets.bail)) return "bail";
    return "out";
}
/** Use the way out now. → true when she's on her way out. */
export function exitCar(why = "button") {
    const m = exitMode();
    if (!m) return false;
    EX.exits++;
    if (lot()) { if (!ctx.parking.quit()) return false; EX.braking = { t: 0, why: "parking" }; return true; }   // (back in "playing" at once: the brake + out below)
    if (m === "bail") { EX.braking = null; return !!ctx.streets.bail(); }
    if (ctx.car.speed < CRAWL) return out();
    EX.braking = { t: 0, why };
    return true;
}
function out() {
    EX.braking = null;
    H.prompt("");
    return !!ctx.foot.start("droveOff");
}

// the car brakes to a stop for her (the gas ignored; ctl.hold never lets the brake turn into reverse)
hook("controls", ctl => {
    if (!EX.braking) return;
    ctl.throttle = 0; ctl.brake = 1; ctl.hold = true;
});

function padTriangle() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = pads && (pads[input.padIndex] || pads[0]);
    return !!(p && p.buttons && p.buttons[3] && (p.buttons[3].pressed || p.buttons[3].value > 0.5));
}

hook("update", (dt, P, controlsOn) => {
    EX.ctl = !!controlsOn;
    const m = exitMode();
    EX.mode = m;
    relabel(m);
    if (!m) { EX.braking = null; EX.pad.armed = false; EX.pad.t = 0; EX.key.t = 0; return; }
    if (EX.braking) {
        EX.braking.t += dt;
        if (m === "bail") { exitCar("bail"); return; }                  // (a chase began / it sped up: the dive instead)
        if (ctx.car.speed < CRAWL || EX.braking.t > BRAKE_MAX) { out(); return; }
        return;
    }
    // touch: the one button
    if (P.exitcar) { exitCar("touch"); return; }
    // a pad: HOLD △ / Y — a tap is the camera (core already cycled it this frame): held, the camera goes back
    if (P.camera && input.device === "gamepad" && padTriangle()) {
        EX.pad.armed = true; EX.pad.t = 0;
        EX.pad.cam = ctx.cam ? (ctx.cam.mode + CAMS.length - 1) % CAMS.length : 0;
    }
    if (EX.pad.armed && padTriangle()) {
        EX.pad.t += dt;
        if (EX.pad.t >= HOLD) {
            EX.pad.armed = false;
            if (ctx.cam) { ctx.cam.state.mode = EX.pad.cam; save3d.cam = EX.pad.cam; saveSoon(); }
            exitCar("pad");
            return;
        }
    } else { EX.pad.armed = false; EX.pad.t = 0; }
    // keys: HOLD E (a tap is ✋ for the prompt that's up — the stopped-at-the-kerb "Get out" acts on the tap, foot's
    // updateDriveOff); E at highway speed still dives on the tap, as it always did
    if (input.device === "keyboard" && input.interactHeld) {
        if (m === "out" && ctx.parking && ctx.parking.asking) EX.key.done = true;      // (the 🅿️ START box's "hold E to unlock" is the same hold: his, till she lets go)
        if (P.interact && m === "bail" && ctx.car.speed > 13) { exitCar("key"); return; }
        if (!EX.key.done) {
            EX.key.t += dt;
            if (EX.key.t >= HOLD) { EX.key.done = true; exitCar("key"); return; }
        }
    } else { EX.key.t = 0; EX.key.done = false; }
});

// ── the one touch button: one place, its label says what it does ──
function relabel(m) {
    const el = EX.el;
    if (!el || !m) return;
    const want = m === "bail" ? "bail" : "out";
    if (EX.label === want) return;
    EX.label = want;
    el.innerHTML = want === "bail" ? `🤸<small>JUMP OUT</small>` : `🚪<small>GET OUT</small>`;
    el.classList.toggle("bail", want === "bail");
    el.setAttribute("aria-label", want === "bail" ? "Jump out" : "Get out");
}
/** Called from foot's boot: the button (foot owns it — the old 🚶‍♀️ WALK and streets' ✋ BAIL are this one now). */
export function addExitButton() {
    EX.el = addTouchButton({ id: "foot_exit", emoji: "🚪", label: "GET OUT", action: "exitcar",
        visible: () => (ctx.state === "playing" || ctx.state === "parking") && !!EX.mode });
    EX.label = "";
    relabel("out");
    // the button guide (every device): hold △ / Y / X · hold E · the button
    setControlRow("bail", "Get out · jump out when it's moving", "radio");
    return EX.el;
}
// glyphs for the guide + prompts
glyphSet("ps").bail = "hold △"; glyphSet("xbox").bail = "hold Y"; glyphSet("nintendo").bail = "hold X";
glyphSet("keyboard").bail = "hold E"; glyphSet("touch").bail = "🚪 GET OUT";

/** The stopped-in-the-street prompt for keys / a pad (the kerb's own "✕ Get out & walk" is foot's updateDriveOff):
 *  only when no other prompt is up — it never pushes another feature's ✋ off the bottom line. */
let midShown = false;
const MID = () => `${glyph("bail")} 🚪 Get out`;
export function midPrompt(show) {
    const slot = H.hudSlot("bottom");
    const ours = () => midShown && /Get out/.test(slot.textContent || "");
    if (show && input.device !== "touch") {
        if (midShown && !ours()) { midShown = false; return; }         // someone else's prompt took the line: theirs
        if (!midShown && slot.childElementCount) return;
        H.prompt(MID()); midShown = true;
    } else if (midShown) { if (ours()) H.prompt(""); midShown = false; }
}

// one fixed place: the end of the extra-button column nearest the bottom edge — portrait's column grows UP from its
// bottom (the last child sits lowest), landscape's is column-reverse (the first sits lowest)
css("foot-exit", `
#tx_foot_exit { order: 99; }
@media (min-aspect-ratio: 1/1) { #tx_foot_exit { order: -99; } }
#tx_foot_exit.bail { background: rgba(230, 81, 0, 0.85); }
/* at the wheel it is 70 px wide, not on-foot's 84: beside the stick (sideways) and at the left edge (upright) 84 px reached
   7–8 px into the clear window around her car (test hudworst, every phone size) */
body:not(.onfoot) #tx_foot_exit { width: 70px; }
`);
