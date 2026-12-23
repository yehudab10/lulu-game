// features/purpose/kitchen.js — 🍲 HER OWN KITCHEN (stage 1c). Groceries (Glatt Mahal) → ✋ Cook at the stove of a home
// she owns (not Ima's: Ima cooks there; not a tenant's) → 🍲 Home cooked, the boost only a home of hers makes and the
// strongest food in the game: hearts come back (≤ COOK.heals) AND the next knock is forgiven — in the car or on foot.
// Groceries are a coin sink (bought, never sold back); how many bags she takes home in one visit = her hands, or the trunk
// of a car of hers parked near the store. The boost lives on the perks engine (perks/data.js › BOOSTS.homecooked).
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import { SKINS } from "../../car.js";
import * as H from "../../hud.js";
import { GROCERIES, TRUNK, TRUNK_DEFAULT, SEATS, SEATS_DEFAULT, COOK, L } from "./data.js";

/** Save: bags of groceries at home (shared by her homes — one pantry), bags bought this visit (by the room's visit id). */
export const K = store("purposeKitchen", { bags: 0, servings: 0, cooked: 0, bought: 0, visit: "", visitN: 0 });
const pick = a => a[Math.floor(Math.random() * a.length)];
export const log = [];
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); };

// ── a car's seats + trunk (said on its card; the trunk decides the groceries) ──
/** A car (a skin key) → the words its rows match: the key, its marque / kit / name (the same tag playershops reads). */
const carKey = k => { const sk = SKINS[k]; return [k, sk && sk.marque, sk && sk.kit, sk && sk.name].filter(Boolean).join(" "); };
const rowFor = (rows, dflt, key) => { for (const [re, n] of rows) if (re.test(key)) return n; return dflt; };
export const trunkOf = k => rowFor(TRUNK, TRUNK_DEFAULT, carKey(k));
export const seatsOf = k => rowFor(SEATS, SEATS_DEFAULT, carKey(k));

// ── the pantry ──
/** Meals she can cook right now (servings at home). */
export const meals = () => K.servings | 0;
/** Bags she can still take home on this visit to the store (`visitId` = the room visit), and why ("hands" | "trunk"). */
export function canCarry(visitId, carNear) {
    const by = carNear ? "trunk" : "hands";
    const cap = carNear ? trunkOf(carNear) : GROCERIES.hands;
    const used = K.visit === visitId ? K.visitN | 0 : 0;
    const room = Math.max(0, GROCERIES.keep - Math.ceil(meals() / GROCERIES.servings));
    return { n: Math.max(0, Math.min(cap - used, room)), cap, by, full: room <= 0 };
}
/** A bag bought (paid by the caller, through the shop kit) → into the pantry. */
export function addBag(visitId) {
    if (K.visit !== visitId) { K.visit = visitId; K.visitN = 0; }
    K.visitN = (K.visitN | 0) + 1;
    K.bags = (K.bags | 0) + 1; K.bought = (K.bought | 0) + 1;
    K.servings = (K.servings | 0) + GROCERIES.servings;
    saveSoon(); note("bag", { visitId, servings: K.servings });
    emit("purpose:groceries", { servings: K.servings });
    return true;
}

// ── cooking ──
const P = () => ctx.perks;
const hc = () => { const S = P() && P().debug && P().debug.S; return S && S.on && S.on.homecooked; };
export const full = () => !!(P() && P().has && P().has("homecooked"));
/** Cook one meal (the stove's ✋ action does the talking) → "ok" | "none" | "full" */
export function cook({ from = "kitchen" } = {}) {
    if (!P() || !P().give) return "none";
    if (meals() <= 0) return "none";
    if (full()) return "full";
    K.servings = (K.servings | 0) - 1; K.bags = Math.ceil(K.servings / GROCERIES.servings); K.cooked = (K.cooked | 0) + 1;
    saveSoon();
    P().give("homecooked", { mins: COOK.mins, from });
    const b = hc(); if (b) { b.n = 0; b.k = 0; }
    note("cook", { left: K.servings });
    emit("purpose:cooked", { from, left: K.servings });
    emit("stat", { id: "homeCooked", n: 1 });
    return "ok";
}
/** A friend shared her meal (her client said so): the same boost, from her. */
export function served(from = "a friend") {
    if (!P() || !P().give || full()) return false;
    P().give("homecooked", { mins: COOK.mins, from, quiet: true });
    const b = hc(); if (b) { b.n = 0; b.k = 0; }
    try { H.toast(L.friendFed, "gold", { key: "purpose:served" }); } catch (e) { /* */ }
    note("served", { from });
    return true;
}
/** Somebody eats at her table: one of her meals. → true when there was one */
export function host() {
    if (meals() < 1) return false;
    K.servings--; K.bags = Math.ceil(K.servings / GROCERIES.servings); K.hosted = (K.hosted | 0) + 1;
    saveSoon(); note("host", { left: K.servings });
    return true;
}
/** The stove's ✋ in her own home (the room `rt`, its kitchen spot). */
export function stoveHot(rt, x, z) {
    rt.hot({ id: "purpose:stove", x, z, r: 0.9,
        label: () => (meals() <= 0 ? L.cookNone : full() ? L.cookFull : `${L.cook} · ${meals()}`),
        action: async r => {
            const res = cook();
            if (res === "none") return r.say("Lulu", L.noGroceries, { emoji: "🛒" });
            if (res === "full") return r.say("Lulu", L.stillFull, { emoji: "🍲" });
            try { if (r.lulu && r.lulu.act) r.lulu.act("place", 1.0); } catch (e) { /* */ }
            await r.say("Lulu", pick(L.cooking), { emoji: "🍳" });
            if (!r.disposed) H.toast(L.cooked(meals()), "gold", { key: "purpose:cook" });
            emit("purpose:serve", {});
        } });
}

// ── 🍲 the boost's effects (perks keeps the timer + the strip + the 📱 row) ──
// one knock forgiven, in the car (driving's `damage` — after Rested, which is cheaper to lose) or on foot (foot's `footHit`)
function forgive(kind) {
    const b = hc();
    if (!full() || !b || b.k) return undefined;
    b.k = 1; saveSoon();
    const G = ctx.G;
    if (kind === "car" && G) { G.invT = Math.max(G.invT || 0, 1.4); G.invSoft = true; }
    try { H.toast("🍲 Home cooked — shrugged that one off!", "gold", { key: "purpose:shrug" }); } catch (e) { /* */ }
    note("forgive", { kind });
    return false;
}
hook("damage", info => (info && info.source === "train" ? undefined : forgive("car")), -21);
hook("footHit", () => forgive("foot"), -21);
// hearts come back, one a COOK.every s, ≤ COOK.heals a meal (out in the world, not paused)
let tH = 0;
hook("hud", dt => {
    const b = hc();
    if (!b || !full()) { tH = 0; return; }
    const G = ctx.G;
    if (!G || !(ctx.state === "playing" || ctx.state === "footRun") || ctx.paused || G.hearts >= G.maxHearts || G.hearts <= 0 || (b.n | 0) >= COOK.heals) { tH = 0; return; }
    if ((tH += dt || 0) < COOK.every) return;
    tH = 0; b.n = (b.n | 0) + 1; saveSoon();
    heal(1);
    try { H.toast("🍲 Home cooked — +1 ❤️", "pink", { key: "purpose:heal" }); } catch (e) { /* */ }
    note("heal", { n: b.n });
});

export const KITCHEN = { K, log, meals, canCarry, addBag, cook, served, host, full, trunkOf, seatsOf, stoveHot };
