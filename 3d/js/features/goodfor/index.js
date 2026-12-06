// ─────────────────────────────────────────────────────────────────────────
//  features/goodfor — 📍 WHAT EACH PLACE IS GOOD FOR (ci/places2; the owner, 2026-12-04: "Some places also lack reason
//  for a player to do things … Places should have more usefulness. My friend wants to know why he'd ever buy a house").
//
//  1. The 📱 🗺️ Map says it: every place with a real use carries one plain line under its row (`ctx.pins.good`, the lines
//     in data.js › LINES, each read from the code that does it; the shops' lines add TODAY's special — shops/kit.js).
//  2. New uses for places that had none — all through hooks the places already have (nothing in their folders changes):
//       🏥 urgent care (interiors' "hospital", in both towns + the roadside ones): 🩺 a check-up at the desk → every heart
//          back (USE.checkup coins, once a real day, never charged when she's already fine)
//       🚓 the precinct (interiors' "police"): 📋 the Neighbourhood Watch sheet → 🕶️ Low profile (free, once a real day,
//          not while she's wanted)
//       🏛️ city hall's PERMITS window (cityhall/lobby.js addWindowHook, asked last): 🅿️ a residents' parking permit → her
//          cars parked in that town are never towed for a real day (cars' safeSpot)
//       🏦 the bank (heist's "bank"): 🔐 a safe-deposit box — rented once, a second stash of 6 (houseitems' bag ↔ box)
//       🎳 the lanes: a finished game → 😎 Charm (once a real day; lanes:over)
//       🎓 the yeshiva's coffee room: ☕ a free cup → Coffee (once a real day; not on Shabbos / a fast — its own plan())
//       🅿️ the rest areas: the car stopped a moment in the lot → 💤 a power nap → 😴 Rested (once a real day)
//  3. More than one home: the LOCALS' PRICE lives in perks (discount(): 5 % off, ≤ 20, in a town where she owns a home);
//     this feature only says it (the realtor's line through perks' homeLine, the home pins' line).
//  Nothing here pays coins (golden rule 5). Dina's mode: nothing. New hotspots stand on free floor next to the room's
//  own (placeNear: never inside a counter, never on top of another ✋).
//  ctx.goodfor = { lineOf(pinId), permitted(town), box, debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { buyExtra } from "../garage/buy.js";
import { addWindowHook, WIN_LABELS } from "../cityhall/lobby.js";
import { special, stockToday, goodOf } from "../shops/kit.js";
import { STOCK } from "../shops/data.js";
import { townName } from "../together/where.js";
import { USE, L, LINES } from "./data.js";

const S = store("goodfor", { permit: {}, box: null, n: {} });
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const P = () => ctx.perks;
/** Once a real day (perks' day keys — one table for every daily thing). peek: don't mark. */
const once = (k, peek = false) => !!(P() && P().once("gf:" + k, peek));
const give = (id, o) => !!(P() && P().give(id, o));
export const log = [];
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); S.n[ev] = (S.n[ev] | 0) + 1; saveSoon(); };

// ── 1. the Map's lines ──────────────────────────────────────────────────
/** Today's special at a shop pin (`town:makolet` → the makolet's) — shops/kit.js, the same for everyone today. */
const KIND = { makolet: "makolet", van: "black", pizza: "pizza", bakery: "bakery" };
function specialLine(id) {
    const k = KIND[String(id).split(":")[1]];
    if (!k || !STOCK[k]) return "";
    const sp = special(k, STOCK[k].special), g = sp && stockToday(k).includes(sp.id) ? goodOf(sp.id) : null;
    return g ? ` · today: ${g.icon} ${g.name} −${sp.pct}%` : "";
}
/** The line for pin p (or id) → "" when it has none. */
export function lineOf(p) {
    const id = typeof p === "string" ? p : p && p.id;
    if (!id) return "";
    const pin = typeof p === "string" ? (ctx.pins && ctx.pins.get(id)) || { id } : p;
    for (const [k, l] of LINES) {
        if (typeof k === "string" ? k !== id : !k.test(id)) continue;
        let s = typeof l === "function" ? l(pin) : l;
        if (s) s += specialLine(id);
        return s || "";
    }
    return "";
}
on("boot", () => { try { if (ctx.pins && ctx.pins.good) ctx.pins.good(p => lineOf(p)); } catch (e) { console.warn("[goodfor] pins", e); } });

// ── where to put a new ✋: free floor beside one of the room's own, clear of the others ──
const OFFS = [[1.3, 0], [-1.3, 0], [0, 1.2], [1.3, 0.9], [-1.3, 0.9], [1.9, 0], [-1.9, 0], [0, 1.8], [2.4, 0.6], [-2.4, 0.6]];
export function placeNear(rt, base) {
    const p = { x: 0, z: 0 };
    for (const [dx, dz] of OFFS) {
        p.x = base.x + dx; p.z = base.z + dz;
        const x0 = p.x, z0 = p.z;
        rt.collide(p, 0.32);
        if (Math.hypot(p.x - x0, p.z - z0) > 0.05) continue;                         // (in a counter / a wall / a person)
        if (rt.hots.some(h => Math.hypot(h.x - p.x, h.z - p.z) < 1.05)) continue;   // (on top of another ✋)
        return { x: p.x, z: p.z };
    }
    return null;
}
const hotOf = (rt, id) => rt.hots.find(h => h.id === id);

// ── 🏥 a check-up ──
async function checkup(rt) {
    const G = ctx.G, who = { emoji: "🩺", color: "#00838F", person: rt.byId && rt.byId.receptionist };
    if (!once("checkup", true)) return rt.say("Doctor", L.checkupAgain, who);
    if (!G || G.hearts >= G.maxHearts) return rt.say("Doctor", L.checkupFull, who);
    const k = await rt.choose("Urgent care", L.checkupAsk, [`🩺 Yes · ${USE.checkup.price} 💰`, "‹ I feel fine"], who);
    if (k !== 0 || rt.disposed) return;
    if (!buyExtra("checkup", "checkup", USE.checkup.price).ok) return rt.say("Receptionist", fill(L.poor, { n: USE.checkup.price }), who);
    once("checkup");
    heal(Math.max(0, G.maxHearts - G.hearts));
    note("checkup", { hearts: G.hearts });
    return rt.say("Doctor", pick(L.checkupOk), who);
}
// ── 🚓 the Neighbourhood Watch ──
async function watch(rt) {
    const who = { emoji: "👮", color: "#1A237E", person: rt.byId && rt.byId.deskcop };
    if (!once("watch", true)) return rt.say("Lulu", "I already signed it today. Twice looks desperate.", { emoji: "📋" });
    if (ctx.law && (ctx.law.wanted | 0) > 0) return rt.say("Officer Pomerantz", L.watchWanted, who);
    await rt.say("Lulu", L.watchOk, { emoji: "📋" });
    if (rt.disposed) return;
    once("watch");
    give("lowkey", { mins: USE.watch.mins, from: "the precinct" });
    note("watch");
}
// ── 🏦 the safe-deposit box ──
const bagCap = () => { const c = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.CAP; return typeof c === "number" ? c : 3; };
const itemName = id => { const I = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.ITEMS; const d = I && I[id]; return d ? `${d.emoji} ${d.name}` : id; };
export function boxPut(i) {
    const Hi = ctx.houseitems, it = Hi && Hi.bag[i];
    if (!S.box || !it || S.box.length >= USE.box.slots || !Hi.take(it.id)) return false;
    S.box.push({ id: it.id, from: it.from || null, stolen: !!it.stolen }); saveSoon(); note("box", { id: it.id, put: true });
    return true;
}
export function boxTake(j) {
    const Hi = ctx.houseitems, it = S.box && S.box[j];
    if (!Hi || !it || Hi.bag.length >= bagCap() || !Hi.add(it.id, it.from, it.stolen)) return false;
    S.box.splice(j, 1); saveSoon(); note("box", { id: it.id, put: false });
    return true;
}
export function rentBox() {
    if (S.box) return true;
    if (!buyExtra("box", "box", USE.box.price).ok) return false;
    S.box = []; saveSoon(); note("rent");
    return true;
}
async function box(rt) {
    const who = { emoji: "🏦", color: "#1B5E20", person: rt.byId && rt.byId.teller };
    if (!S.box) {
        const k = await rt.choose("The teller", L.boxAsk, [`🔐 Rent it · ${USE.box.price} 💰`, "‹ Not now"], who);
        if (k !== 0 || rt.disposed) return;
        if (!rentBox()) return rt.say("The teller", fill(L.poor, { n: USE.box.price }), who);
        await rt.say("The teller", L.boxOk, who);
    }
    for (let guard = 0; guard < 20 && !rt.disposed; guard++) {
        const bag = ctx.houseitems ? ctx.houseitems.bag : [];
        const opts = [], acts = [];
        bag.forEach((it, i) => { opts.push(`⬇️ Put away ${it.emoji} ${it.name}`); acts.push(() => (S.box.length >= USE.box.slots ? rt.say("Lulu", L.boxFull, { emoji: "🔐" }) : boxPut(i))); });
        S.box.forEach((it, j) => { opts.push(`⬆️ Take ${itemName(it.id)}`); acts.push(() => (bag.length >= bagCap() ? rt.say("Lulu", L.bagFull, { emoji: "🔐" }) : boxTake(j))); });
        opts.push("‹ Done");
        const k = await rt.choose("Lulu", `${L.box} — ${S.box.length ? `${S.box.length}/${USE.box.slots}` : L.boxEmpty}`, opts, { emoji: "🔐" });
        if (k < 0 || k >= acts.length) return;
        const r = acts[k]();
        if (r && r.then) await r;
    }
}

// ── the rooms ──
function addHot(rt, baseId, def) {
    const b = hotOf(rt, baseId);
    const at = b && placeNear(rt, b);
    if (!at) { note("noRoom", { base: baseId }); return null; }
    return rt.hot(Object.assign({ r: 1.0 }, def, at));
}
const ROOMS = {
    hospital(rt) { addHot(rt, "reception", { id: "gf:checkup", label: () => (once("checkup", true) ? L.checkupHot() : L.checkupDone), action: checkup }); },
    police(rt) { addHot(rt, "board", { id: "gf:watch", label: () => (once("watch", true) ? L.watchHot : L.watchDone), action: watch }); },
    bank(rt) { addHot(rt, "lolly", { id: "gf:box", label: () => (S.box ? L.boxHot(S.box.length) : L.boxRent), action: box }); },
    yeshiva(rt) {
        const h = hotOf(rt, "coffee"), Pl = rt.data && rt.data.P;
        if (!h || (Pl && Pl.quiet)) return;
        const old = h.action, oldLabel = h.label;
        h.label = () => (once("coffee", true) ? L.coffeeHot : (typeof oldLabel === "function" ? oldLabel() : oldLabel));
        h.action = async r => {
            await old(r);
            if (r.disposed || !once("coffee", true)) return;
            once("coffee");
            give("coffee", { mins: USE.coffee.mins, from: "the yeshiva's coffee room", quiet: true });
            H.toast(L.coffee, "gold", { key: "perks:coffee" });
            note("coffee");
        };
    },
};
on("interior:enter", e => {
    const f = e && ROOMS[e.id], rt = current();
    if (!f || !rt || !rt.hots || dina()) return;
    try { f(rt); } catch (err) { console.error("[goodfor] room", e.id, err); }
});

// ── 🏛️ the parking permit (PERMITS window — asked after the errands' own hooks) ──
export const permitted = (town, t = Date.now()) => !!(town && S.permit[town] > t);
const hhmm = t => { const d = new Date(t); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")} tomorrow`; };
addWindowHook("permits", async (rt, who, name) => {
    if (dina()) return false;
    const town = (rt.data && rt.data.V && rt.data.V.town) || (ctx.town && ctx.town.id) || "";
    if (!town) return false;
    const o = { emoji: "📝", person: who, color: "#6D4C41" }, tn = townName(town);
    if (permitted(town)) { await rt.say(name, fill(L.permitHave, { town: tn, when: hhmm(S.permit[town]) }), o); return true; }
    const k = await rt.choose(name, fill(L.permitAsk, { town: tn }), [`🅿️ Yes · ${USE.permit.price} 💰`, "💬 Just chatting"], o);
    if (k !== 0 || rt.disposed) return false;
    if (!buyExtra("permit", "parking", USE.permit.price).ok) { await rt.say(name, fill(L.poor, { n: USE.permit.price }), o); return true; }
    S.permit[town] = Date.now() + USE.permit.hours * 3600000; saveSoon();
    note("permit", { town });
    await rt.say(name, fill(L.permitOk, { town: tn }), o);
    return true;
}, -50, rt => {
    if (dina()) return null;
    const town = (rt && rt.data && rt.data.V && rt.data.V.town) || (ctx.town && ctx.town.id) || "";
    return !town ? null : permitted(town) ? "🅿️ My parking permit" : `🅿️ A residents' parking permit · ${USE.permit.price} 💰`;
});
// (the window's ✋ says it — after the errands' own labels, which win)
on("boot", () => {
    const prev = WIN_LABELS.permits;
    WIN_LABELS.permits = () => { const p = prev && prev(); if (p) return p; const t = ctx.town && ctx.town.id; return t && !permitted(t) && !dina() ? L.permitLabel : null; };
});
on("boot", () => { try { if (ctx.cars && ctx.cars.safeSpot) ctx.cars.safeSpot(r => !!(r && r.town && !r.hw && permitted(r.town))); } catch (e) { console.warn("[goodfor] permit", e); } });

// ── 🎳 a finished game → Charm ──
on("lanes:over", () => {
    if (dina() || !once("lanes", true)) return;
    once("lanes");
    give("charm", { mins: USE.lanes.mins, from: "the lanes", quiet: true });
    H.toast(L.lanes, "gold", { key: "perks:charm" });
    note("lanes");
});

// ── 🅿️ a power nap at a rest area ──
const NAP = { t: 0 };
export function napTick(dt) {
    const E = ctx.exits, car = ctx.car;
    if (!E || !E.inside || ctx.state !== "playing" || ctx.paused || (ctx.foot && ctx.foot.active) || !car || Math.abs(car.speed || 0) > 0.6 || dina()) { NAP.t = 0; return false; }
    if ((NAP.t += dt) < USE.nap.still || !once("nap", true)) return false;
    NAP.t = 0;
    once("nap");
    give("rested", { mins: USE.nap.mins, from: `the ${E.inside}`, quiet: true });
    H.toast(L.nap, "gold", { key: "perks:rested" });
    note("nap", { at: E.inside });
    return true;
}
let napAcc = 0;
hook("hud", dt => { if ((napAcc += dt || 0) < 0.5) return; try { napTick(napAcc); } catch (e) { console.error("[goodfor] nap", e); } napAcc = 0; });

ctx.goodfor = {
    lineOf, permitted,
    get box() { return S.box ? S.box.map(x => Object.assign({}, x)) : null; },
    debug: { S, log, USE, placeNear, napTick, boxPut, boxTake, rentBox, specialLine, ROOMS, reset() { S.permit = {}; S.box = null; S.n = {}; saveSoon(); } },
};
