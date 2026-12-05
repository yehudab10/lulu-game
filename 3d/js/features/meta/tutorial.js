// features/meta — the FIRST-DRIVE TUTORIAL (port of src/10g-tutorial.js).
// Quick steps taught DURING a real run: each advances when the player actually
// does the thing (or after a generous timeout), so it never feels like homework.
// Only for a genuinely new 3D player (no 3D best score yet); "Skip" (the pill, or
// ⏭ in the pause menu) ends it forever. Non-modal: it's a HUD card, the game
// never stops. 3D-only flag: store("meta").tutorialDone.
import { icon } from "../../core/icons.js";
import { coachPic } from "../../core/coach.js";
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
// a/b: the two text lines (strings or functions of G). done(T, G): learnt it?
// The ROAD TRIP and STAY ALIVE beats are info only (min === timeout).
// point: on touch screens, which on-screen control to pulse during the step (2D: the 👇 arrow)
const STEPS = [
    { icon: "🏡", title: "ROAD TRIP!", short: "Go anywhere", pic: { icon: "map" },
      // (a cruise starts at home, on a town street: "the open road" read wrong there — ci/sweep-phone)
      a: G => G.mode === "story" ? "You're driving to Bubbe's for Shabbos —" : ctx.town && ctx.town.active ? "Drive anywhere you like —" : "The open road — go anywhere you like:",
      b: G => G.mode === "story" ? "watch the bar up top. Hot cholent awaits!" : ctx.town && ctx.town.active ? "around town, out to the highway, other towns…" : "take an exit into town, pull into a rest area…", min: 3.4, timeout: 3.4 },
    { icon: "🕹️", title: "STEER", short: "", pic: { coach: "steer", key: "steer" },
      a: () => touch() ? "Drag the STEER stick" : `${g("steer")} to steer`, b: "to weave through traffic.",
      min: 1.2, timeout: 99, done: T => T.steerAcc > 6, point: ["stickBase"] },
    { icon: "⏫", title: "GAS", short: "", pic: { coach: "gas", key: "gas" },
      a: () => touch() ? "Hold GAS to go, BRAKE to slow —" : `Hold ${g("gas")} to go, ${g("brake")} to brake —`, b: "hold the brake when stopped to reverse.",
      min: 1.2, timeout: 12, done: T => T.speedHeld > 0.7, point: ["tGas", "tBrake"] },
    { icon: "🔥", title: "NITRO", short: "", pic: { coach: "tap", key: "boost", color: "#FF8A1F", icon: "nitro" },
      a: () => `Tap ${g("boost")} for a blast of NITRO —`, b: "coins & close calls refill the flame bar.",
      min: 1.2, timeout: 10, done: T => T.boosted, point: ["tBoost"] },
    { icon: "🪙", title: "COINS", short: "Grab them", pic: { icon: "coins" }, a: "Grab coins — quick pickups", b: "chain into a COMBO.",
      min: 1.2, timeout: 10, done: (T, G) => G.coins > T.coins0 },
    { icon: "😤", title: "CLOSE CALLS", short: "Shave past cars", pic: { icon: "car" }, a: "Shave past cars for bonus points —", b: "chain them to multiply your score!",
      min: 1.2, timeout: 10, done: (T, G) => G.closeCalls > T.cc0 },
    { icon: "📣", title: "HONK", short: "", pic: { coach: "tap", key: "honk", color: "#9B6BFF", icon: "horn" },
      a: () => `${g("honk")} honks — slowpokes in your lane`, b: "scoot over (or speed up). Rude? A little.",
      min: 1.2, timeout: 8, done: T => T.honked, point: ["tHonk"] },
    { icon: "❤️", title: "STAY ALIVE", short: "3 hearts", pic: { icon: "heart" }, a: "Hearts are lives — crashes cost one.", b: "Good luck out there, Lulu! 🍀", min: 3.5, timeout: 3.5 },
];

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

let T = null;      // the running tutorial (null = off)
let el = null;

export const tutorialActive = () => !!T;
/** The live tutorial state (tests poke .t to fast-forward a beat). */
export const tutState = () => T;

function wants() {
    return ctx.enabled("meta") && !M.tutorialDone && !(save3d.best > 0) && !/dina|foot|party/i.test(ctx.G.mode || "");   // (a party: friends are waiting — no lesson)
}
function start() {
    const G = ctx.G;
    T = { step: 0, t: 0, steerAcc: 0, lastD: ctx.car.d, speedHeld: 0, boosted: false, honked: false, coins0: G.coins, cc0: G.closeCalls, okT: 0, shown: -1, key: "" };
    G.tutorial = true;
}
export function finishTutorial(skipped) {
    if (!T) return;
    T = null;
    ctx.G.tutorial = false;
    M.tutorialDone = true;
    saveSoon();
    if (el) { el.remove(); el = null; }
    point(null);
    if (!skipped) { note("🎉 You're ready!", "gold"); ui("reward"); }
    emit("tutorial:done", { skipped: !!skipped });
}

const txt = (v, G) => (typeof v === "function" ? v(G) : v);
let pointed = [];
function point(ids) {
    for (const e of pointed) e.classList.remove("meta-point");
    pointed = [];
    for (const id of ids || []) { const e = document.getElementById(id); if (e) { e.classList.add("meta-point"); pointed.push(e); } }
}
function render(force) {
    if (!T) return;
    const st = STEPS[T.step], G = ctx.G;
    // re-render on step change or when the device (→ glyphs) changes
    const key = T.step + "|" + input.device + "|" + input.padKind;
    if (!force && key === T.key && el && el.isConnected) { el.classList.toggle("ok", T.okT > 0); return; }
    const newStep = T.shown !== T.step;
    T.key = key; T.shown = T.step;
    if (!el || !el.isConnected) {
        const box = metaHudBox();
        el = document.createElement("div");
        el.className = "meta-tut ic-dark";
        box.appendChild(el);
    }
    // (ci/artpass: SHOW the move, don't write it — the control drawn + animated (a thumb on the touch stick / pedal / button,
    //  the key chip on a pad or keys), ONE word; the old sentences stay as hidden text for screen readers + tests)
    const P = st.pic || {};
    const pic = P.coach ? coachPic(P.coach, { key: touch() ? "" : g(P.key), color: P.color, icon: P.icon })
        : `<span class="pic-ic">${icon(P.icon || "star", { size: 52 })}</span>`;
    el.innerHTML = `<div class="ic">${pic}</div><div class="tx"><div class="tt">${st.title}</div>${st.short ? `<div class="sh">${st.short}</div>` : ""}
        <span class="ic-vh">${txt(st.a, G)} ${txt(st.b, G)}</span>
        <div class="pips">${STEPS.map((_, i) => `<i class="${i < T.step ? "d" : i === T.step ? "c" : ""}"></i>`).join("")}</div></div>
        <button class="skip" type="button" aria-label="Skip tutorial">${icon("close", { size: 18 })}<span class="ic-vh"> Skip tutorial</span></button>`;
    el.querySelector(".skip").addEventListener("click", e => { e.stopPropagation(); ui("back"); finishTutorial(true); });
    if (newStep) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
    point(st.point);
    el.classList.toggle("ok", T.okT > 0);
}

on("run:start", () => {
    if (T) { T = null; if (el) { el.remove(); el = null; } }
    if (wants()) start();
});
on("boost", () => { if (T) T.boosted = true; });
on("honk", () => { if (T) T.honked = true; });
on("state", ({ to }) => {
    // the card only shows while actually driving (not during the 3-2-1, wrecks, scenes…)
    if (T && to !== "playing") { if (el) { el.remove(); el = null; } T.key = ""; point(null); }
    if (T && (to === "title" || to === "gameover")) { T = null; ctx.G.tutorial = false; }
});

hook("update", (dt, P, controlsOn) => {
    if (!T || ctx.state !== "playing" || !controlsOn) return;
    const G = ctx.G, car = ctx.car;
    T.t += dt;
    if (T.okT > 0) T.okT -= dt;
    if (T.step === 1) T.steerAcc += Math.min(1, Math.abs(car.d - T.lastD));
    T.lastD = car.d;   // always track, so entering the STEER step sees no stale jump
    if (T.step === 2 && (input.throttle > 0.5 || input.brake > 0.5)) T.speedHeld += dt;
    const st = STEPS[T.step];
    const done = st.done ? st.done(T, G) : false;
    if (T.t >= st.min && (done || T.t >= st.timeout)) {
        T.step++; T.t = 0; T.okT = 0.5;
        if (T.step === 4) T.coins0 = G.coins;        // only coins grabbed DURING the coins step
        if (T.step === 5) T.cc0 = G.closeCalls;
        if (T.step === 3) T.boosted = false;
        if (T.step === 6) T.honked = false;
        if (T.step >= STEPS.length) { finishTutorial(false); return; }
        ui("pick");                                  // (a coach step done — the shared set)
    }
    render(false);
});

// ⏭ in the pause menu (controller-friendly skip)
addMenuItem("pause", { id: "metaSkipTut", order: 5, cls: "alt", label: "⏭ Skip tutorial", visible: () => !!T,
    action: () => { finishTutorial(true); resume(); } });

/** For other features: true while a new player is learning (2D: ambient cop heat stays calm). */
export const tutorialCalm = () => !!T;
