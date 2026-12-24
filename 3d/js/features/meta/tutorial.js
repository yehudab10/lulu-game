// features/meta — the FIRST-DRIVE TUTORIAL (port of src/10g-tutorial.js).
// Quick steps taught DURING a real run: each advances when the player actually
// does the thing (or after a generous timeout), so it never feels like homework.
// Only for a genuinely new 3D player (no 3D best score yet); ⏭ in the pause menu ends it
// forever. Non-modal: a hint ON the control (no card), the game never stops.
// 3D-only flags: store("meta").tutorialDone (the town part) + store("metaHw").tipsDone (the highway tips).
import { icon } from "../../core/icons.js";
import { coachOn, coachOff } from "../../core/coach.js";
import { ctx, on, hook, emit, addMenuItem, css } from "../../core/ctx.js";
import { save3d, saveSoon, store } from "../../core/save.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { resume } from "../../core/screens.js";
import { note } from "./util.js";
import { ui } from "../../core/uisfx.js";
import { metaHudBox } from "./progress.js";

export const M = store("meta", { tutorialDone: false });

const g = a => glyph(a);
const touch = () => input.device === "touch";
// LOOKPASS 6 (ci/lookpass6-drive; the coordinator, 2026-12-16: "no lesson cards in the middle of the road. Teach with short
// in-world coach hints … only for what applies where she is: town steps on the street, highway steps once on the
// highway. Never wait on a step she's already doing (holding GAS counts). No long text."):
//   • no card: on touch a ghost thumb on the control itself (core/coach.js › coachOn); on a pad / keys ONE chip at the
//     bottom (the button + one word, G.hint — the controls-hint place). The words a/b stay for tests / screen readers.
//   • what she's done counts from the moment she's behind the wheel (T.did), not per step: a step she's already doing
//     is passed without ever showing; a step shows only after `wait` s of not doing it, and gives up after `timeout`.
//   • WHERE: the driving steps (GAS, STEER, BRAKE) where her first drive is — the street outside home; the highway steps
//     (NITRO, HONK) only once she's on the highway. Only the first part is "the lesson" (G.tutorial: exits / jobs / cops
//     wait for it — ≤ ~45 s, as before); the highway tips never block anything.
const flies = () => !!(ctx.car && ctx.car.stats && ctx.car.stats.luft && ctx.G && ctx.G.evCar);      // (features/roadster: that control is LIFT)
const STEPS = [
    { id: "gas", where: "town", word: "Gas", coach: "gas", target: "tGas", key: "gas", wait: 1.0, timeout: 14,
      a: () => touch() ? "Hold GAS to go" : `Hold ${g("gas")} to go`, b: "" },
    { id: "steer", where: "town", word: "Steer", coach: "steer", target: "stickBase", key: "steer", wait: 2.0, timeout: 14,
      a: () => touch() ? "Drag the STEER stick" : `${g("steer")} to steer`, b: "" },
    { id: "brake", where: "town", word: "Brake", coach: "gas", target: "tBrake", key: "brake", wait: 4.0, timeout: 12,
      a: () => touch() ? "BRAKE to slow down" : `${g("brake")} to brake`, b: "hold it when stopped to reverse." },
    { id: "boost", where: "highway", get word() { return flies() ? "Lift" : ctx.G && ctx.G.evCar ? "Auto" : "Nitro"; }, coach: "tap", target: "tBoost", key: "boost", wait: 3.0, timeout: 12,
      a: () => flies() ? `Hold ${g("boost")} to go up` : `Tap ${g("boost")} for a blast of NITRO`, b: "" },
    { id: "honk", where: "highway", word: "Honk", coach: "tap", target: "tHonk", key: "honk", wait: 6.0, timeout: 10,
      a: () => `${g("honk")} honks`, b: "" },
];
/** The steps' timing (tests read / tune it). */
export const TUT = { gasHold: 0.4, steerHold: 0.35, brakeHold: 0.25, okT: 0.6 };

css("meta-tut", `
#metaTutBox { position: absolute; left: 50%; transform: translateX(-50%); bottom: calc(max(14px, env(safe-area-inset-bottom)) + 46px);
  pointer-events: none; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 8px; }
body.touch #metaTutBox { bottom: auto; top: calc(max(12px, env(safe-area-inset-top)) + 104px); }
@media (max-aspect-ratio: 1/1) { body.touch #metaTutBox { top: calc(max(12px, env(safe-area-inset-top)) + 196px); } }
body.tv #metaTutBox { bottom: calc(3vh + 64px); }
/* a phone on its side: the card sat over the NITRO button it was pointing at — narrower, between the stick and the
   right-hand buttons (ci/sweep-phone) */
@media (min-aspect-ratio: 1/1) {
  body.touch:not(.tv) .meta-tut { width: min(460px, calc(100vw - 380px)); padding: 8px 10px 16px 8px; gap: 8px; }
  body.touch:not(.tv) .meta-tut .ic { width: 42px; height: 42px; font-size: 24px; }
  body.touch:not(.tv) .meta-tut .pips { left: 58px; }
  body.touch:not(.tv) .meta-tut .tt { font-size: 13px; } body.touch:not(.tv) .meta-tut .ln { font-size: 12.5px; }
}
#metaTutBox .skip { pointer-events: auto; }
body.dialog-open #metaTutBox { visibility: hidden; }
.meta-tut { position: relative; display: flex; gap: 12px; align-items: center; width: min(460px, 92vw); padding: 10px 14px 18px 10px;
  background: rgba(20,28,36,.88); border: 2.5px solid rgba(255,193,7,.85); border-radius: 18px; color: #ECEFF1;
  box-shadow: 0 6px 22px rgba(0,0,0,.3); animation: metaTutIn .3s cubic-bezier(.2,1.6,.4,1); }
.meta-tut.ok { border-color: #66BB6A; }
.meta-tut .ic { flex: none; width: 58px; height: 58px; border-radius: 14px; background: rgba(255,255,255,.08); display: flex;
  align-items: center; justify-content: center; font-size: 32px; }
.meta-tut .tx { flex: 1; min-width: 0; text-align: left; }
.meta-tut .tt { font-weight: 700; font-size: 15px; color: #FFD54F; letter-spacing: .06em; }
.meta-tut .ln { font-weight: 600; font-size: 14px; line-height: 1.3; }
.meta-tut .ln .glyph { background: #fff; color: #2b1b2e; height: 20px; min-width: 20px; font-size: 12px; }
.meta-tut .pips { position: absolute; left: 82px; bottom: 7px; display: flex; gap: 6px; }
.meta-tut .pips i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,.25); }
.meta-tut .pips i.d { background: #66BB6A; } .meta-tut .pips i.c { background: #FFD54F; }
.meta-tut .skip { position: absolute; right: 8px; bottom: 4px; border: none; background: rgba(255,255,255,.12); color: #ECEFF1;
  font: 700 11px var(--font); border-radius: 999px; padding: 3px 10px; cursor: pointer; }
.meta-point { animation: metaPoint .8s ease-in-out infinite alternate !important; }
@keyframes metaPoint { from { box-shadow: 0 0 0 0 rgba(255,213,79,.0); } to { box-shadow: 0 0 0 7px rgba(255,213,79,.95), 0 0 22px 8px rgba(255,213,79,.6); } }
@keyframes metaTutIn { from { transform: scale(.7); opacity: 0; } to { transform: none; opacity: 1; } }
/* ci/cardui2: the step's picture drawn (white-rimmed on the dark card), Skip a real ≥ 44 × 40 target beside the words, and
   the card grows with the HUD on big screens (--hud-vp; TV mode scales itself) */
body:not(.tv) #metaTutBox { zoom: var(--hud-vp, 1); }
.meta-tut .ic .ic, .meta-tut .ic svg { width: 70%; height: 70%; }
.meta-tut .skip { position: static; flex: none; align-self: center; min-width: 44px; min-height: 40px; padding: 0 12px; font-size: 13px; display: inline-flex; align-items: center; gap: 4px; }
@media (min-aspect-ratio: 1/1) { body.touch:not(.tv) .meta-tut { padding-bottom: 14px; } }
@media (prefers-reduced-motion: reduce) { .meta-tut { animation: none; } }
body.tv .meta-tut { width: min(760px, 60vw); padding: 16px 22px 26px 16px; }
body.tv .meta-tut .ic { width: 86px; height: 86px; font-size: 48px; }
body.tv .meta-tut .tt { font-size: 24px; } body.tv .meta-tut .ln { font-size: 22px; } body.tv .meta-tut .pips { left: 118px; }
/* ci/artpass: the coach card — the drawn move + ONE word, compact, above the controls (not mid-road) */
.meta-tut { width: auto; min-width: 230px; max-width: min(360px, 92vw); padding: 8px 10px 8px 8px; gap: 10px; border-width: 2px; border-radius: 20px; }
.meta-tut .ic { width: 84px; height: 64px; border-radius: 14px; background: rgba(255,255,255,.07); }
.meta-tut .ic .coach-pic { width: 84px; height: 63px; }
.meta-tut .ic .pic-ic svg, .meta-tut .ic .pic-ic .ic { width: 46px; height: 46px; }
.meta-tut .tt { font-size: 22px; letter-spacing: .04em; line-height: 1.05; }
.meta-tut .sh { font-weight: 600; font-size: 14px; color: #ECEFF1; opacity: .85; margin-top: 2px; }
.meta-tut .pips { position: static; margin-top: 7px; gap: 5px; }
.meta-tut .pips i { width: 6px; height: 6px; }
.meta-tut .skip { min-width: 44px; min-height: 44px; padding: 0; justify-content: center; border-radius: 50%; background: rgba(255,255,255,.1); }
.meta-tut .skip svg { width: 18px; height: 18px; }
.meta-tut.ok { box-shadow: 0 0 0 3px rgba(102,187,106,.45), 0 6px 22px rgba(0,0,0,.3); }
@media (min-aspect-ratio: 1/1) {
  body.touch:not(.tv) .meta-tut { width: auto; max-width: min(340px, calc(100vw - 380px)); padding: 6px 8px 6px 6px; }
  body.touch:not(.tv) .meta-tut .ic { width: 64px; height: 48px; font-size: 0; }
  body.touch:not(.tv) .meta-tut .ic .coach-pic { width: 64px; height: 48px; }
  body.touch:not(.tv) .meta-tut .tt { font-size: 18px; } body.touch:not(.tv) .meta-tut .sh { font-size: 12.5px; }
  body.touch:not(.tv) .meta-tut .pips { left: auto; }
}
body.tv .meta-tut .tt { font-size: 32px; } body.tv .meta-tut .sh { font-size: 20px; }
body.tv .meta-tut .ic { width: 120px; height: 90px; } body.tv .meta-tut .ic .coach-pic { width: 120px; height: 90px; }
`);

let T = null;      // the running lesson (null = off)
let el = null;     // (a pad / keys: nothing on screen but the bottom chip — el stays null; kept for the old Skip path)

export const tutorialActive = () => !!T;
/** The live tutorial state (tests poke .t to fast-forward a beat). */
export const tutState = () => T;
export const HW = store("metaHw", { tipsDone: false });

function wants() {
    return ctx.enabled("meta") && !M.tutorialDone && !(save3d.best > 0) && !/dina|foot|party/i.test(ctx.G.mode || "");   // (a party: friends are waiting — no lesson)
}
function start(part) {
    const G = ctx.G;
    T = { part, step: -1, t: 0, show: false, okT: 0, did: { gas: 0, steer: 0, brake: 0, boost: 0, honk: 0 }, done: {}, key: "", shown: 0 };
    G.tutorial = part === "town";
}
const where = () => (ctx.town && ctx.town.active) || (ctx.world && ctx.world.district) ? "town" : "highway";
const hintOf = st => `${g(st.key)} ${st.word}`;
function clearShow() {
    if (!T) return;
    if (T.show && T.step >= 0) coachOff();
    if (ctx.G.hint && T.hint && ctx.G.hint === T.hint) ctx.G.hint = null;
    T.hint = null; T.show = false;
}
export function finishTutorial(skipped) {
    if (!T) return;
    const part = T.part;
    clearShow();
    T = null;
    ctx.G.tutorial = false;
    if (part === "town") M.tutorialDone = true;
    if (part === "highway" || skipped) HW.tipsDone = true;
    if (skipped) M.tutorialDone = true;
    saveSoon();
    if (el) { el.remove(); el = null; }
    point(null);
    if (!skipped && part === "town") { ui("reward"); }
    emit("tutorial:done", { skipped: !!skipped, part });
}

let pointed = [];
function point(ids) {
    for (const e of pointed) e.classList.remove("meta-point");
    pointed = [];
    for (const id of ids || []) { const e = document.getElementById(id); if (e) { e.classList.add("meta-point"); pointed.push(e); } }
}
/** The hint for the step she's on — a ghost thumb on the control (touch) or one chip at the bottom (a pad / keys). */
function render() {
    if (!T || T.step < 0) return;
    const st = STEPS[T.step];
    if (!T.show) return;
    if (touch()) {
        if (T.hint && ctx.G.hint === T.hint) ctx.G.hint = null;
        T.hint = null;
        coachOn(st.target, st.coach);
    } else {
        const h = hintOf(st);
        if (!ctx.G.hint || ctx.G.hint === T.hint) { ctx.G.hint = h; T.hint = h; }
    }
}

on("run:start", () => {
    if (T) { clearShow(); T = null; if (el) { el.remove(); el = null; } }
    if (wants()) start("town");
});
on("boost", () => { if (T) T.did.boost = 1; });
on("honk", () => { if (T) T.did.honk = 1; });
on("state", ({ to }) => {
    // the hint only shows while actually driving (not during a scene, a wreck, the pull-out…)
    if (T && to !== "playing") { clearShow(); T.t = 0; point(null); }
    if (T && (to === "title" || to === "gameover")) { T = null; ctx.G.tutorial = false; }
});

/** The next step for HERE she hasn't done (or given up on), or -1. */
function nextStep(part) {
    for (let i = 0; i < STEPS.length; i++) if (STEPS[i].where === part && !T.done[STEPS[i].id]) return i;
    return -1;
}
hook("update", (dt, P, controlsOn) => {
    if (!T && ctx.state === "playing" && controlsOn && M.tutorialDone && !HW.tipsDone && where() === "highway"
        && ctx.enabled("meta") && !/dina|party/i.test(ctx.G.mode || "") && !(ctx.party && ctx.party.active)) start("highway");
    if (!T || ctx.state !== "playing" || !controlsOn) return;
    // what she's doing counts from the first frame behind the wheel, whatever step is up (holding GAS counts)
    const D = T.did;
    if (input.throttle > 0.5) D.gas += dt;
    if (Math.abs(input.steer) > 0.35) D.steer += dt;
    if (input.brake > 0.5) D.brake += dt;
    const learnt = id => id === "gas" ? D.gas >= TUT.gasHold : id === "steer" ? D.steer >= TUT.steerHold : id === "brake" ? D.brake >= TUT.brakeHold : !!D[id];
    for (const st of STEPS) if (!T.done[st.id] && learnt(st.id)) T.done[st.id] = "did";
    if (T.okT > 0) T.okT -= dt;
    const i = nextStep(T.part);
    if (i < 0) { finishTutorial(false); return; }
    if (i !== T.step) { clearShow(); T.step = i; T.t = 0; T.okT = TUT.okT; if (T.shown) ui("pick"); }
    T.t += dt;
    const st = STEPS[i];
    if (!T.show && T.t >= st.wait) { T.show = true; T.shown++; }
    if (T.t >= st.wait + st.timeout) { T.done[st.id] = "gave up"; clearShow(); return; }
    render();
});

// ⏭ in the pause menu (controller-friendly skip)
addMenuItem("pause", { id: "metaSkipTut", order: 5, cls: "alt", label: "⏭ Skip tutorial", visible: () => !!T,
    action: () => { finishTutorial(true); resume(); } });

/** For other features: true while a new player is learning (2D: ambient cop heat stays calm). Only the town part. */
export const tutorialCalm = () => !!T && T.part === "town";
