// ─────────────────────────────────────────────────────────────────────────
//  features/buzz — 🍺 SUBSTANCES WITH A PURPOSE (roadmap 60, ci/buzz; the owner 2026-12-06: "alcohol and maybe some parody
//  drugs should be a thing … These substances should have a reason to be used").
//
//  Behind THE 18+ SWITCH `ctx.adult` AND its own SWITCH (data.js; lands OFF; ?buzz=1); never in Dina's mode.
//  THE RULE: one upside for one kind of activity + one cost while it's on + an aftermath — you take it because of where
//  you're going next. Every effect is a perks BOOST (registered into ctx.perks.BOOSTS: the 📱 ✨ Boosts row + the coins
//  pill's strip show what's in her system and when it wears off — no new chip, no pop-up; gives are quiet).
//
//    🍺 a drink (1–2)   😎 Charm (perks: 10 % off at every till — Sal's haggle included; people open up at a door)
//                        + 🥴 Tipsy (a sway on foot; the car wanders)
//    🍻 too many (3+)   💪 Nerve (on foot: the next knock costs no heart — foot's footHit veto; Big Schlomo steps aside)
//                        + 🍻 Too many (signs + small HUD words blur, sloppy steering, Ima's line at dinner) → 🤕 Hangover
//                        (slower on foot) until ☕ coffee or 🍽️ a meal
//    ⚡ Shvitz           runs 20 % faster + nitro refills 3× · jittery hands (timing mini-games harder) → 🐌 a crash
//    🍫 the brownies     slow-motion timing (hotwire + darts easier) · 🤤 hungry until she eats · her list reads funny
//                        → 😪 sleepy (Rested wears off early)
//    💊 Zoom             no sleep / no jet lag (may be a dud) · carried = a possession charge at a stop / an arrest at JFK
//
//  DRIVING IS ALWAYS THE WRONG PLACE: tipsy / too many / mellow / a real Zoom = IMPAIRED → the car wanders (a controls
//  hook, scaled) and now and then a DUI stop (law.js). A Tushla on ⚡ AUTO drives straight and is never a DUI.
//  Where she gets it: places.js (the bars, the makolet, Shmerel's van, the Fixer). The law: law.js. The habit +
//  overdoing it: habit.js (landing 4). Pure rules: rules.js. Every number: data.js.
//  Save: store("buzz") { doses: { id: [t…] }, rec: { id: habit record }, after: { boost: true }, pills, fake, played: { day: 1 }, … }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { SWITCH, ID, BOOSTS, SUBS, IMPAIRED, WANDER, SWAY, FOOT, NITRO, TIMING, SLEEPY, LINES, HABIT, WITHOUT } from "./data.js";
import * as R from "./rules.js";
import { isNative } from "../native/cap.js";
// (the parts: their top level only defines + registers listeners — what they use from here is read later)
import { bar, barLabel, buyZoom } from "./places.js";
import "./law.js";
import "./habit.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QB = new URLSearchParams(Q).get(ID);
if (QB === "1" || QB === "on") { SWITCH.on = true; SWITCH.forced = true; }
if (QB === "0" || QB === "off") SWITCH.on = false;
if (ctx.TEST && QB == null) SWITCH.on = /[?&]enable=[^&]*\bbuzz\b/.test(Q);

export const S = store("buzz", { doses: {}, rec: {}, after: {}, pills: 0, fake: false, played: {}, dui: [], licence: null, marks: {}, poss: false, stats: {} });
/** The clock (tests move it). */
export const BZ = { clock: () => Date.now(), force: {} };
export const now = () => BZ.clock();
export const today = () => R.dayNum(now());
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
/** Is any of this on for this player right now? (18+ · the switch · the app's own gate · not Dina) */
export const live = () => !!ctx.adult && SWITCH.on && (SWITCH.app || SWITCH.forced || !isNative()) && !dina();
export const log = [];
export const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: now() }, d)); if (log.length > 80) log.shift(); };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

// ── the boosts, on the perks engine ─────────────────────────────────────
const P = () => ctx.perks;
export const has = id => !!(P() && P().has && P().has(id));
/** Give boost `id` for `mins` (quiet — a line someone says is the news, never a toast). */
export function give(id, mins, from = "") {
    if (!P() || !P().give) return false;
    return P().give(id, { mins: mins != null ? mins : (P().BOOSTS[id] || {}).mins, from, quiet: true });
}
export function clear(id) { if (has(id) && P().clear) P().clear(id); }
/** The boost's time left (s), 0 if off. */
export function left(id) { const b = P() && P().list ? P().list().find(x => x.id === id) : null; return b ? b.left : 0; }
const MINE = Object.keys(BOOSTS);
on("boot", () => {
    const B = P() && P().BOOSTS;
    if (B) for (const k of MINE) if (!B[k]) B[k] = BOOSTS[k];
    try {
        const FB = ctx.foot && ctx.foot.bounds;
        if (FB && FB.slow) FB.slow.push(() => { if (!live()) return 1; let k = 1; if (has("hangover")) k *= FOOT.hangover; if (has("crash")) k *= FOOT.crash; if (has("hungry")) k *= FOOT.hungry; if (has("coma")) k *= FOOT.coma; if (WO.shvitz || WO.zoom) k *= HABIT.without; return k; });
        if (FB && FB.fast) FB.fast.push(() => (has("shvitz") ? FOOT.shvitz : 1));
    } catch (e) { console.warn("[buzz] foot bounds", e); }
});

// ── taking something (the places pay first; this never touches coins) ──
/** A fresh habit record for `id` (rules.js). */
export function rec(id) { if (!S.rec[id]) S.rec[id] = R.fresh(today()); return S.rec[id]; }
/** The habit stage for `id` now (0–3), after the days off are wound down. */
export function stageOf(id) { const r = S.rec[id]; if (!r) return 0; R.settle(r, today()); return R.stage(r.H); }
/** Today's price for substance `id` (the regulars' price at a habit). */
export const priceOf = (id, base = null) => R.priceAt(base != null ? base : SUBS[id].price, stageOf(id));
/** Hooks landing 4 adds (habit.js): before(id, ctxObj) → "stop" to take over (a ceiling), after(id, res). */
export const TAKE = { before: [], after: [] };

/**
 * She takes one of `id` (drink | shvitz | brownie | zoom). → { ok, id, n?, mul, too?, dud?, why? }
 * Tolerance (a 3rd of the same in TOL.window: a fifth of the time) × the habit (stage 2: 0.6, stage 3: 0.3).
 */
export function take(id, { from = "" } = {}) {
    if (!live()) return { ok: false, why: "off" };
    const def = SUBS[id];
    if (!def) return { ok: false, why: "unknown" };
    if (id === "zoom" && S.pills <= 0) return { ok: false, why: "none" };
    const t = now(), times = (S.doses[id] = (S.doses[id] || []).filter(x => t - x < 86400000));
    const tol = R.tolerance(times, t), st0 = stageOf(id);
    const res = { ok: true, id, tol, stage: st0, mul: R.giveMul(st0, tol), from };
    if (id === "drink") { res.n = R.drinkNo(times, t); res.too = R.tooMany(res.n); }
    for (const f of TAKE.before) { try { if (f(id, res) === "stop") { times.push(t); R.dose(rec(id), today()); saveSoon(); emit("buzz:take", res); return res; } } catch (e) { console.error("[buzz] before", e); } }
    times.push(t);
    R.dose(rec(id), today());
    // (tolerance: the UPSIDE shrinks; a drink's costs — tipsy, too many — never do: more drinks are just more trouble)
    const m = k => Math.max(0.2, (P().BOOSTS[k] || BOOSTS[k]).mins * res.mul);
    const full = k => (P().BOOSTS[k] || BOOSTS[k]).mins;
    if (id === "drink") {
        give("charm", m("charm"), from || "a drink");
        give("tipsy", full("tipsy"), from || "a drink");
        if (res.too) { give("nerve", m("nerve") / res.tol, from || "a drink"); give("drunk", full("drunk"), from || "a drink"); S.after.hangover = true; }
    } else if (id === "shvitz") {
        give("shvitz", m("shvitz"), from || "Shvitz");
        S.after.crash = true;
    } else if (id === "brownie") {
        give("mellow", m("mellow"), from || "a brownie");
        give("hungry", BOOSTS.hungry.mins, from || "a brownie");
        S.after.sleepy = true;
    } else if (id === "zoom") {
        S.pills--;
        if (S.pills <= 0) { S.pills = 0; }
        res.dud = !!S.fake;
        if (res.dud) give("dud", BOOSTS.dud.mins, "the Fixer");
        else { give("zoom", m("zoom"), "the Fixer"); clear("jetlag"); clear("sleepy"); clear("crash"); }
        if (S.pills <= 0) S.fake = false;
    }
    S.stats[id] = (S.stats[id] | 0) + 1;
    saveSoon();
    note("take", { id, n: res.n, mul: res.mul, too: res.too, dud: res.dud });
    for (const f of TAKE.after) { try { f(id, res); } catch (e) { console.error("[buzz] after", e); } }
    emit("buzz:take", res);
    return res;
}
/** Drinks in a row right now (0 = none in DRINK.window). */
export const drinks = () => R.drinkNo(S.doses.drink || [], now()) - 1;

// ── aftermaths (each starts the moment its cause ends) ─────────────────
const AFTER = { hangover: "drunk", crash: "shvitz", sleepy: "mellow" };
function afterTick() {
    for (const k of Object.keys(AFTER)) {
        if (!S.after[k] || has(AFTER[k])) continue;
        S.after[k] = false; saveSoon();
        if (k === "sleepy" && has("zoom")) continue;      // (a real Zoom: no crash into sleep)
        give(k, BOOSTS[k].mins, "the morning after");
        note("after", { id: k });
        sayLulu(k === "hangover" ? pick(LINES.hangover) : k === "crash" ? LINES.crash : LINES.sleepy);
    }
    // 😪 sleepy: Rested can't outlast SLEEPY.restedLeft minutes
    if (has("sleepy") && has("rested")) cutRested();
}
function cutRested() {
    // (perks' own clock is the real one)
    const b = P().debug && P().debug.S && P().debug.S.on.rested, cap = Date.now() + SLEEPY.restedLeft * 60000;
    if (b && b.until > cap) { b.until = cap; saveSoon(); note("sleepyCut", {}); }
}
on("perks:give", e => {
    if (!e) return;
    const id = e.id;
    if ((id === "coffee" || id === "fed") && has("hangover")) { clear("hangover"); note("cured", { by: id }); }
    if (id === "fed" && has("hungry")) { clear("hungry"); note("ate", {}); sayLulu(LINES.ate); }
    if (id === "rested") {
        // a night's sleep (or a nap) with too many in her: she wakes up to the morning after
        if (has("drunk")) { clear("drunk"); clear("tipsy"); clear("nerve"); }
        if (has("sleepy")) cutRested();
    }
    if (id === "jetlag" && has("zoom")) { clear("jetlag"); note("noJetlag", {}); }
});
// a snack that heals (a slice, a rugelach — features/shops) ends the hunger too
on("shops:good", e => { if (e && has("hungry") && /^(slice|rugelach)$/.test(e.id)) { clear("hungry"); note("ate", { what: e.id }); sayLulu(LINES.ate); } });

// ── effects ──────────────────────────────────────────────────────────────
/** How impaired she is at the wheel right now (0 = sober; the wander's strength). */
export function impaired() {
    if (!live()) return 0;
    let k = 0;
    for (const id of Object.keys(IMPAIRED)) if (has(id)) k = Math.max(k, IMPAIRED[id]);
    if (has("drunk") && has("tipsy")) k = Math.max(k, IMPAIRED.drunk);
    return k;
}
/** ⚡ AUTO (features/dealers' Full Schlep Driving) is driving: straight, legal, no DUI. */
export const auto = () => !!((ctx.dealers && ctx.dealers.schlep && ctx.dealers.schlep.on) || (ctx.G && ctx.G.selfDriving));
const W = { lag: 0, t: 0 };
// the wander: a slow drift + a faster wobble, scaled; drunk = late hands too (after ⚡ AUTO's own controls hook: −20)
hook("controls", (ctl, dt) => {
    const k = impaired();
    if (!k || auto() || !ctl) return;
    W.t += dt;
    const drift = Math.sin(W.t * WANDER.slow) * 0.7 + Math.sin(W.t * WANDER.fast + 1.3) * 0.3;
    let steer = ctl.steer, pull = drift * WANDER.steer * k;
    if (has("drunk")) { const e = Math.min(1, dt / WANDER.lag); W.lag += (steer - W.lag) * e; steer = W.lag; W.pull = (W.pull || 0) + (pull - (W.pull || 0)) * e; pull = W.pull; }
    ctl.pull = (ctl.pull || 0) + pull;      // (the car's own wander, on top of her hands: car.js › pull)
    ctl.steer = Math.max(-1, Math.min(1, steer));
}, -20);
// ⚡ Shvitz at the wheel: the nitro refills 3× (on top of core's own refill)
hook("update", dt => {
    const G = ctx.G;
    if (!G || !live() || !has("shvitz") || G.boosting || G.evCar) return;
    G.boost = Math.min(1, (G.boost || 0) + NITRO.base * (NITRO.mul - 1) * dt);
});
// 💪 Nerve (also the bar's old liquid courage, which works without this switch): a knock on foot that'd cost a heart → a shove
hook("footHit", () => {
    if (!has("nerve")) return undefined;
    clear("nerve");
    note("nerve", {});
    sayLulu(pick(["Ha! Is that all you got?!", "*shrugs it off* NERVE.", "I'm made of KUGEL. Dense kugel."]));
    return false;
});
/** Timing mini-games right now: { speed (× the needle), zone (× the target) } — foot's hotwire, the bar's darts. */
const TM = { speed: 1, zone: 1 };
export function timing() {
    TM.speed = 1; TM.zone = 1;
    if (!live()) return TM;
    for (const id of Object.keys(TIMING)) if (has(id)) { TM.speed *= TIMING[id].speed; TM.zone *= TIMING[id].zone; }
    if (WO.brownie) TM.speed /= HABIT.without;
    return TM;
}
/** People open up at a door (homes' safes talk): + odds while a drink's Charm is on (a habit without one: a touch less). */
export const talk = () => (!live() ? 0 : has("tipsy") && has("charm") ? 0.12 : WO.drink ? WITHOUT.talk : 0);
/** A habit (stage 2+) and none in her right now, per substance (habit.js keeps it): { drink, shvitz, brownie, zoom } */
export const WO = {};

// the sway on foot (after foot drew her: prerender) — a lean she can see
hook("prerender", () => {
    if (!live()) return;
    const F = ctx.foot && ctx.foot.active && ctx.foot.debug ? ctx.foot.debug.F : null;
    if (!F || !F.lulu || F.phase !== "walk") return;
    const a = (has("drunk") ? SWAY.drunk : has("tipsy") ? SWAY.tipsy : 0) + (has("mellow") ? SWAY.mellow : 0);
    if (a) F.lulu.obj.rotation.z = Math.sin((ctx.time || 0) * SWAY.rate) * a;
});

// blur + the scrambled list (only the DOM bits that are signs / small words; nothing else moves)
css("buzz", `
body.buzz-blur #tripLabel, body.buzz-blur .hud-top small, body.buzz-blur .day-chip small, body.buzz-blur .lp-prompt small { filter: blur(1.1px); transition: filter .6s; }
`);
const SC = { el: null, orig: "", mine: "" };
const scram = w => (w.length < 4 ? w : w[0] + w.slice(1, -1).split("").reverse().join("") + w.slice(-1));
function scrambleTick() {
    const on_ = live() && has("mellow");
    const el = document.querySelector(".day-chip small");
    if (on_ && el) {
        if (el.innerHTML !== SC.mine) { SC.el = el; SC.orig = el.innerHTML; SC.mine = SC.orig.replace(/>([^<]+)</g, (m, t) => ">" + t.replace(/[A-Za-z]{4,}/g, scram) + "<").replace(/^([^<]+)/, (m, t) => t.replace(/[A-Za-z]{4,}/g, scram)); el.innerHTML = SC.mine; }
    } else if (SC.el && SC.el.innerHTML === SC.mine) { SC.el.innerHTML = SC.orig; SC.el = null; SC.mine = ""; }
}
let tickT = 0;
hook("hud", dt => {
    if ((tickT += dt) < 0.5) return;
    tickT = 0;
    tick();
});
// (rooms and the title don't run the HUD hook: a slow timer keeps the aftermaths honest there)
on("boot", () => { setInterval(() => { if (ctx.state !== "playing" && ctx.state !== "footRun") tick(); }, 2000); });
function tick() {
    if (!live()) {
        // the switch went off / Dina's mode: nothing of this stays in her (the bar's Nerve is the old courage — it may stay)
        for (const k of MINE) if (k !== "nerve" && has(k)) clear(k);
        document.body.classList.remove("buzz-blur");
        scrambleTick();
        return;
    }
    S.played[today()] = 1;
    afterTick();
    document.body.classList.toggle("buzz-blur", has("drunk"));
    scrambleTick();
    for (const f of TICK) { try { f(); } catch (e) { console.error("[buzz] tick", e); } }
}
/** Other parts' slow ticks (law.js, habit.js). */
export const TICK = [];

// ── a line she says (on foot: a bubble over her; elsewhere nothing — the boost row says it) ──
export function sayLulu(text) {
    try {
        const F = ctx.foot && ctx.foot.active && ctx.foot.debug ? ctx.foot.debug.F : null;
        if (F && F.lulu && ctx.foot.bubble) { ctx.foot.bubble(F.lulu.obj, text, 2.4); return true; }
    } catch (e) { /* */ }
    note("said", { text });
    return false;
}

ctx.buzz = {
    get on() { return SWITCH.on; }, live, take, has, drinks, impaired, auto, timing, talk, priceOf, stageOf,
    /** Pills she carries (Zoom). */
    get pills() { return S.pills; },
    turn(v = true) { SWITCH.on = !!v; },
    // (places.js) the Thirsty Scholar's old courage spot is the bar's drink
    bar: rt => bar(rt), barLabel: () => barLabel(), buyZoom: () => buyZoom(),
    debug: { S, BZ, log, R, SWITCH, TAKE, TICK, WO, tick, afterTick, give, clear,
        reset() { for (const k of MINE) clear(k); for (const k of ["charm", "hangover"]) clear(k); S.doses = {}; S.rec = {}; S.after = {}; S.pills = 0; S.fake = false; S.played = {}; S.dui = []; S.licence = null; S.marks = {}; S.poss = false; S.stats = {}; S.ordered = false; S.meetWeek = null; for (const k of Object.keys(WO)) WO[k] = false;
            const HB = this.HB; if (HB) { HB.pend = null; HB.msg.length = 0; HB.coffees = []; HB.fedUntil = 0; } saveSoon(); } },
};

