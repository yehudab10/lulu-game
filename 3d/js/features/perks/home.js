// features/perks/home.js — 🏠 WHY OWN A HOME: what her own house gives (and Ima's weaker version), added to the rooms from
// outside — realestate's and decor's rooms are theirs; this only adds ✋ spots / wraps two of theirs after they're built
// (the interiors engine's `interior:enter` + `current()`), and listens to realestate:enter / day:home.
//
//   her own home (realestateHouse, mode "owner", no tenant):
//     🛏️ the bed        → 😴 Rested (once a real day; the decorate spot becomes a two-way choice)
//     🧊 the fridge     → 🍽️ Fed, a real meal (once a real day)
//     📦 the boxes      → THE STASH: 12 slots shared by every home she owns (+ a hotel room), the houseitems bag ↔ the stash
//     🚓 the hide-out   → walked in with the cops after her and none right behind (HIDE_CLOSE): they give up (ctx.law.clearHeat)
//   Ima's house (luluHome): 😴 a nap in her old bed (a short Rested) · Ima's dinner (day:home) → a short Fed. No stash.
//   ctx.perks.room(rt, { bed, stash }) puts the bed + stash ✋ in any room (ci/hotel) · ctx.perks.hideout() cools the cops.
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CUR as RE_CUR } from "../realestate/house.js";
import { HOUSE_SPOTS } from "../decor/house.js";
import { S, give, once, log } from "./index.js";
import { L, WEAK, STASH_MAX, HIDE_CLOSE } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const say = (rt, text, emoji = "🏠") => rt.say("Lulu", text, { emoji });
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); };

// ── the bed ──
async function sleep(rt, { weak = false, from = "home" } = {}) {
    const key = weak ? "imaBed" : "bed";
    if (!once(key, true)) { await say(rt, L.bedAgain, "😴"); return false; }
    await say(rt, pick(weak ? L.imaBed : L.bed), "😴");
    if (rt.disposed) return false;
    once(key);
    give("rested", { mins: weak ? WEAK.rested : undefined, from });
    note("sleep", { weak, from });
    return true;
}
// ── the kitchen ──
async function eat(rt, from = "home") {
    if (!once("meal", true)) { await say(rt, L.mealDone, "🍽️"); return false; }
    await say(rt, pick(L.meal), "🍽️");
    if (rt.disposed) return false;
    once("meal");
    give("fed", { from });
    note("meal", { from });
    return true;
}
// ── the stash (one, shared by her homes + a hotel room she's checked into) ──
const bagCap = () => { const c = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.CAP; return typeof c === "number" ? c : 3; };
const itemName = id => { const I = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.ITEMS; const d = I && I[id]; return d ? `${d.emoji} ${d.name}` : id; };
/** Put the bag's i-th thing away → true. */
export function stashPut(i) {
    const H = ctx.houseitems; if (!H) return false;
    const it = H.bag[i];
    if (!it || S.stash.length >= STASH_MAX) return false;
    if (!H.take(it.id)) return false;
    S.stash.push({ id: it.id, from: it.from || null, stolen: !!it.stolen });
    saveSoon(); note("stash", { id: it.id, put: true });
    return true;
}
/** Take the stash's j-th thing out into the bag → true. */
export function stashTake(j) {
    const H = ctx.houseitems; if (!H) return false;
    const it = S.stash[j];
    if (!it || H.bag.length >= bagCap()) return false;
    if (!H.add(it.id, it.from, it.stolen)) return false;
    S.stash.splice(j, 1);
    saveSoon(); note("stash", { id: it.id, put: false });
    return true;
}
async function stash(rt) {
    for (let guard = 0; guard < 20 && !rt.disposed; guard++) {
        const H = ctx.houseitems, bag = H ? H.bag : [];
        const opts = [], acts = [];
        bag.forEach((it, i) => { opts.push(`⬇️ Put away ${it.emoji} ${it.name}`); acts.push(() => (S.stash.length >= STASH_MAX ? say(rt, L.stashFull, "📦") : stashPut(i))); });
        // (the stash grouped: one row per kind, ×n)
        const seen = new Map();
        S.stash.forEach((it, j) => { if (!seen.has(it.id)) seen.set(it.id, { j, n: 0 }); seen.get(it.id).n++; });
        for (const [id, g] of seen) { opts.push(`⬆️ Take ${itemName(id)}${g.n > 1 ? ` ×${g.n}` : ""}`); acts.push(() => (bag.length >= bagCap() ? say(rt, L.bagFull, "📦") : stashTake(g.j))); }
        opts.push("‹ Done");
        const head = S.stash.length ? `${L.stash} — ${S.stash.length}/${STASH_MAX}` : `${L.stash} — ${L.stashEmpty}`;
        const k = await rt.choose("Lulu", head, opts, { emoji: "📦" });
        if (k < 0 || k >= acts.length) return;
        const r = acts[k]();
        if (r && r.then) await r;
    }
}
// ── the hide-out ──
const HIDE = { pend: null };
/** Cool the cops: the chase ends, the fugitive stretch ends, a new face to the cops this run (law's own clearHeat). */
export function hideout(line = true, rt = null) {
    if (!ctx.law || !ctx.law.clearHeat) return false;
    const was = (ctx.law.wanted | 0) > 0 || !!ctx.law.chasing;
    try { ctx.law.clearHeat(""); } catch (e) { console.error("[perks] hideout", e); return false; }
    note("hideout", { was });
    if (line && rt && !rt.disposed && rt.lulu) rt.bubble(pick(L.hid), rt.lulu.obj, 2.8);
    return was;
}
// (she went in her own front door: was she wanted, was a cop right behind her? — foot is still running at this moment)
on("realestate:enter", e => {
    HIDE.pend = null;
    if (!e || e.mode !== "owner") return;
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, ch = F && F.chase && !F.chase.giveUp ? F.chase : null;
    const wanted = (ctx.law && (ctx.law.wanted | 0) > 0) || !!ch;
    if (wanted) HIDE.pend = { close: !!(ch && ch.dist < HIDE_CLOSE), t: Date.now() };
});

/** The bed + stash ✋ in ANY room (ci/hotel's room): spots { bed: {x, z}, stash: {x, z} } (either may be left out). */
export function room(rt, spots = {}, { from = "hotel" } = {}) {
    if (!rt || !rt.hot) return false;
    if (spots.bed) rt.hot({ id: "perks:bed", x: spots.bed.x, z: spots.bed.z, r: spots.bed.r || 1.2, label: () => (once("bed", true) ? "😴 Sleep (rested)" : "🛏️ The bed"), action: r => sleep(r, { from }) });
    if (spots.stash) rt.hot({ id: "perks:stash", x: spots.stash.x, z: spots.stash.z, r: spots.stash.r || 1.1, label: () => `📦 Your stash (${S.stash.length}/${STASH_MAX})`, action: r => stash(r) });
    if (spots.meal) rt.hot({ id: "perks:meal", x: spots.meal.x, z: spots.meal.z, r: spots.meal.r || 1.1, label: () => (once("meal", true) ? "🍽️ Eat (fed)" : "🍽️ The minibar"), action: r => eat(r, from) });
    return true;
}

/** Wrap one of the room's own ✋ spots: `label` / `action` replaced, the old action kept as `old` (→ the original). */
function wrap(rt, id, label, action) {
    const h = rt.hots.find(x => x.id === id);
    if (!h) return null;
    const old = h.action;
    h.label = label; h.action = r => action(r, old);
    return h;
}
function ownHome(rt) {
    const V = rt.data && rt.data.V;
    if (!V || !V.owner || V.tenant || RE_CUR.mode !== "owner") return;
    // 🛏️ the bed — sleep, or (where she decorates) change it
    const bedLabel = () => (once("bed", true) ? "🛏️ The bed — sleep (😴 rested)" : "🛏️ The bed");
    if (!wrap(rt, "slot:bed", bedLabel, async (r, old) => {
        const k = await r.choose("Lulu", "The bed.", [once("bed", true) ? "😴 Sleep (rested)" : "😴 Sleep", "🛏️ Change the bed", "‹ Never mind"], { emoji: "🛏️" });
        if (k === 0) return sleep(r);
        if (k === 1) return old(r);
    })) rt.hot({ id: "perks:bed", x: V.bx - 1.7, z: -0.2, r: 1.3, label: bedLabel, action: r => sleep(r) });
    // 🧊 the fridge → a real meal
    wrap(rt, "fridge", () => (once("meal", true) ? "🧊 The fridge — eat (🍽️ fed)" : "🧊 The fridge"), (r, old) => (once("meal", true) ? eat(r) : old(r)));
    // 📦 the boxes → the stash
    if (!wrap(rt, "boxes", () => `📦 Your stash (${S.stash.length}/${STASH_MAX})`, r => stash(r)))
        rt.hot({ id: "perks:stash", x: V.lx - 0.6, z: 1.8, r: 1.1, label: () => `📦 Your stash (${S.stash.length}/${STASH_MAX})`, action: r => stash(r) });
    // 🚓 the hide-out
    const P = HIDE.pend; HIDE.pend = null;
    if (P && Date.now() - P.t < 15000) {
        if (P.close) { rt.wait(0.9).then(() => { if (!rt.disposed) rt.bubble(L.hidNo, rt.lulu.obj, 2.8); }); note("hideout", { refused: true }); }
        else rt.wait(1.4).then(() => { if (!rt.disposed) hideout(true, rt); });
    }
}
function imaHouse(rt) {
    const b = HOUSE_SPOTS && HOUSE_SPOTS.bed;
    if (!b) return;
    rt.hot({ id: "perks:imaBed", x: b.x, z: b.z - 0.4, r: 1.2, label: () => (once("imaBed", true) ? "😴 Nap in your old bed" : "🛏️ Your old bed"), action: r => sleep(r, { weak: true, from: "Ima's" }) });
}
on("interior:enter", e => {
    const id = e && e.id, rt = current();
    if (!rt || !rt.hots) return;
    try {
        if (id === "realestateHouse") ownHome(rt);
        else if (id === "luluHome") imaHouse(rt);
    } catch (err) { console.error("[perks] home", err); }
});
// Ima's dinner: a short Fed
on("day:home", () => { if (once("imaDinner")) give("fed", { mins: WEAK.fed, from: "Ima's dinner" }); });

export const HOME = { HIDE, sleep, eat, stash, stashPut, stashTake };
