// features/trade/index.js — 🧳 THE SUITCASE TRADE (roadmap 79 A, ci/trade; plan 3d/docs/next/ci-trade.md). Slice 1: Israel → home.
//   THE SHUK     📦 Kilo & Sons — Wholesale, a stall at the far end of Machane Yehuda's lane (jerusalem/shuk.js' own vendor
//                row: its stall, board + keeper; its ✋ opens THIS dialog): a Shlepper bag (23 kg, kept), then goods by the
//                carton — his price climbs as she clears his stock (rules.buyPrice); full → he says so
//   BEN GURION   TKA's check-in (abroad's TRIP_HOOKS.checkin, dir "back"): the trade bags are weighed — each one costs double
//                the one before; can't / won't pay → they wait behind TKA's counter for her next trip
//   JFK          a customs desk by the arrivals doors (the terminal's addBuilder): 🟥 declare → duty on what she paid past
//                the allowance → the goods are home. Walks past → the bags wait in customs' cage (duty + storage a played day)
//   HOME         buyers' own people get a menu (rule 13: "Nu, what did you bring me?" / 💬 just talk): Mr. Pinter at Glatt
//                Mahal, Chef Baruch + Faivel at the Gevaldik Grill — every next unit pays less and they remember a flood
//                (rules.unitPrice / glut, data.js › BUYERS); the calendar moves prices (SEASONS); dates spoil, glass breaks
// Coins only ever come from those NPC buyers. No caps, no cooldowns (golden rule 14): prices, fees, duty, play time.
// Nothing in Dina's mode. Overseas: the stall is in Jerusalem (ctx.region's place) — nothing else to gate.
import { walkPast } from "./walk.js";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { current } from "../interiors/engine.js";
import { TRIP_HOOKS } from "../abroad/data.js";
import { kit } from "../abroad/kit.js";
import * as H from "../../hud.js";
import { SHUK, shukDebug } from "../jerusalem/shuk.js";
import { marketDef } from "../market/room.js";
import * as R from "./rules.js";
import { install as installFarm, farm } from "./farm.js";
import { FARM_GOODS, STANDING } from "./farmdata.js";
import { SWITCH, GOODS, BAGS, CUSTOMS, BUYERS, SEASONS, STALL, HOMESELLER, MEKHES, ORDERS, JOBBER, CLOCK, GREEN, JETHOLD, L } from "./data.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("trade");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\btrade\b/.test(Q);

export const S = R.heal(store("trade", R.fresh()));
// 🧺 slice 4: the farm's crates are goods too (sold by Yankel, not Kilo — `farm: true`)
Object.assign(GOODS, FARM_GOODS);
export const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 80) LOG.shift(); };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
const ROOM_OF = { market: () => marketDef.id };
const roomId = b => (ROOM_OF[b.room] ? ROOM_OF[b.room]() : b.room);
const pick = a => a[Math.floor(Math.random() * a.length)];
const text = (from, msg, emoji = "🧳") => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from, emoji, msg, dur: 5 }); } catch (e) { /* no phone */ } };

// ── the played day (a real day she played — the same clock as highlife / realestate) ──
const realDay = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export const FORCE = { day: null, rolls: null, ids: null, holy: null };
const roll = () => (FORCE.rolls && FORCE.rolls.length ? FORCE.rolls.shift() : Math.random());
export function today() {
    const d = FORCE.day != null ? FORCE.day : realDay();
    if (S.day !== d) { S.day = d; S.played++; saveSoon(); try { dayTick(); } catch (e) { console.warn("[trade] day", e); } }
    return S.played;
}
// ── 📝 orders with a name on them: a new ask each played day she owns a Shlepper; an old one lapses (a line) ──
function dayTick() {
    try { farm.farmDay(); } catch (e) { console.warn("[trade] farm day", e); }
    if (!live()) return;
    if (!Array.isArray(S.orders)) S.orders = [];
    for (const o of S.orders.slice()) if (S.played > o.due) { S.orders.splice(S.orders.indexOf(o), 1); const d = ORDERS[o.k]; if (d && o.left > 0) text(d.who, L.orderGone(d), "📝"); }
    if (S.bags > 0) {
        const k = (S.nextOrder | 0) % ORDERS.length, d = ORDERS[k];
        S.nextOrder = (S.nextOrder | 0) + 1;
        if (!S.orders.some(o => o.k === k)) { S.orders.push({ k, left: d.n, due: S.played + d.days }); text(d.who, L.order(d), "📝"); note("order", { k }); }
    }
    saveSoon();
}
/** The market's clock: played days + her flight legs (CLOCK.leg each) — buyers sell while she's in the air. */
export const tnow = () => today() + (S.legs | 0) * CLOCK.leg;
const orderFor = (bid, id) => (S.orders || []).find(o => o.left > 0 && ORDERS[o.k] && ORDERS[o.k].buyer === bid && ORDERS[o.k].good === id) || null;
const seasonIds = () => { if (FORCE.ids) return FORCE.ids; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return (d && d.ids) || []; } catch (e) { return []; } };

// ── what she holds ──
export const kgCarry = () => R.kg(GOODS, S.carry);
/** A jet owner's cartons can go straight into N-LULU's hold (if she flies TKA instead, the extra cartons ride as checked bags). */
const jetOwned = () => { try { return !!(ctx.power && ctx.power.jet && ctx.power.jet.jet.owned); } catch (e) { return false; } };
export const capKg = () => Math.max(S.bags * BAGS.kg, S.bags && jetOwned() ? JETHOLD.kg : 0);
export const room = () => capKg() - kgCarry();
/** The duty + storage owed on bags held at customs (caught in the green lane: the duty she skipped + the fine, S.owe). */
export const heldOwe = () => (S.where === "held" ? (S.owe > 0 ? S.owe : R.dutyOn(CUSTOMS, GOODS, S.carry)) + CUSTOMS.storage * Math.max(0, today() - S.heldAt) : 0);
/** Shabbos / Yom Tov: the stalls, the buyers and the trade desks are shut (seasons' day). */
export const holy = () => { if (FORCE.holy != null) return FORCE.holy; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
/** Dates that went off (home or carried) — gone, with a line. */
function rot() {
    const d = today(), out = [];
    for (const a of [S.home, S.carry]) for (let i = a.length - 1; i >= 0; i--) { const g = GOODS[a[i].g]; if (g && R.spoiled(g, a[i].day, d)) { out.push(a[i].g); a.splice(i, 1); } }
    if (out.length) { saveSoon(); note("spoiled", { n: out.length }); }
    return out;
}

// ── 🛒 THE SHUK: Kilo & Sons ──
const vendor = Object.assign({ good: "halva", buy: STALL.buy, poor: STALL.poor }, STALL);
if (!SHUK.vendors.some(v => v.id === vendor.id)) {
    // its own board over the stall (סיטונאות · WHOLESALE) + crates instead of a produce heap
    vendor.board = SHUK.boards.length; SHUK.boards.push(STALL.boardText); SHUK.produce.push(STALL.crates);
    SHUK.vendors.push(vendor);
}
const shukOpen = () => { const s = shukDebug.SH.state; return s === "open" || s === "crush"; };
/** Kilo & Sons' price for the next one of a good today. */
export const stallPrice = id => R.buyPrice(GOODS[id], R.glut(S.stall, id, today(), GOODS[id] && GOODS[id].us ? HOMESELLER.half : STALL.half), STALL.cap);
/** Buy one carton (or a Shlepper: id "bag") → "" | why ("poor" | "full" | "bag" — no bag yet | "closed"). */
export function buy(id) {
    if (!live()) return "off";
    if (id === "bag") {
        if (!wallet.spend(BAGS.price)) return "poor";
        S.bags++; S.spent += BAGS.price; saveSoon(); note("bag", { n: S.bags });
        return "";
    }
    const g = GOODS[id];
    if (!g) return "what";
    if (!S.bags) return "bag";
    if (S.where !== "il" && S.where !== "") return "away";
    if (!g.us && S.where === "" && S.carry.some(u => GOODS[u.g] && GOODS[u.g].us)) return "packed";     // (her Shleppers are packed at home)
    if (room() < g.kg) return "full";
    const p = stallPrice(id);
    if (!wallet.spend(p)) return "poor";
    R.bump(S.stall, id, 1, today(), g.us ? HOMESELLER.half : STALL.half);
    S.carry.push({ g: id, paid: p, day: today() });
    if (!g.us) S.where = "il";
    S.spent += p;
    saveSoon(); note("buy", { id, p });
    emit("trade:buy", { id, p });
    return "";
}
/** ✋ at Kilo & Sons: a menu until she's done (rule 13). io (tests) = { choose, say }. */
export async function stall(io = null) {
    if (!live()) return;
    const o = { emoji: "📦", color: "#5D4037" };
    const ch = io ? io.choose : (t, opts) => choose(STALL.who, t, opts, o);
    const sy = io ? io.say : t => say(STALL.who, t, o);
    if ((!io && !shukOpen()) || holy()) { await sy(L.closed); return; }
    if (S.where === "desk" || S.where === "hold" || S.where === "arrive" || S.where === "held") { await sy("Your Shleppers are somewhere between here and New York, motek. Sell what you have first — then come back."); return; }
    for (let k = 0; k < 40; k++) {
        const ids = Object.keys(GOODS);
        // (the goods first once she has a bag — the bag row last, so a stray tap never buys another one)
        const ilIds = ids.filter(id => !GOODS[id].us && !GOODS[id].farm && !GOODS[id].sea);
        const sells = Object.keys(BUYERS.shmulik.wants).filter(id => carryOf(id));
        const keys = sells.map(id => "sell:" + id).concat(S.bags ? ilIds.concat(S.box ? [] : ["box"], ["bag"]) : ["bag"]);
        const opts = keys.map(id => (id === "bag" ? L.bag(S.bags) : id === "box" ? L.boxBuy : id.startsWith("sell:") ? sellLabel("shmulik", id.slice(5)) : L.row(GOODS[id], stallPrice(id)))).concat([L.done]);
        const i = await ch(L.stallQ(kgCarry(), S.bags * BAGS.kg), opts);
        if (i < 0 || i >= keys.length) { if (S.carry.length) await sy(pick(STALL.buy)); return; }
        if (keys[i].startsWith("sell:")) { const gid = keys[i].slice(5), o = orderFor("shmulik", gid), got = sell("shmulik", gid, 1); if (got) await sy(L.sold(BUYERS.shmulik, GOODS[gid], 1, got) + (o && !o.left ? " " + L.orderDone(ORDERS[o.k]) : "")); continue; }
        if (keys[i] === "box") { if (wallet.spend(GREEN.ways.box.price)) { S.box = true; S.spent += GREEN.ways.box.price; saveSoon(); note("box", {}); await sy(L.boxGot); } else await sy(pick(STALL.poor)); continue; }
        const id = keys[i], why = buy(id);
        if (why === "poor") await sy(pick(STALL.poor));
        else if (why === "full") await sy(L.full);
        else if (why === "packed") await sy("Your Shleppers are packed in Brooklyn, motek. Bring them next time — or buy another one here.");
        else if (!why && id !== "bag") {
            try { H.toast(L.bought(GOODS[id], S.carry[S.carry.length - 1].paid), "gold", { prio: 3, key: "tradeBuy" }); } catch (e) { /* */ }
            // the world says it before the airport does: this carton starts another checked bag — and what that bag costs
            const nb = R.bagsFor(BAGS, kgCarry()), was = R.bagsFor(BAGS, kgCarry() - GOODS[id].kg);
            if (nb > was && nb > 1) await sy(L.newBag(nb, R.bagFee(BAGS, nb - 1)));
        }
    }
}

// ── ✈️ BEN GURION: the check-in weighs the trade bags ──
export async function checkin(rt, info) {
    if (!live() || !info || !S.carry.length) return;
    if (!(info.dir === "back" && S.where === "il") && !(info.dir === "out" && S.where === "")) return;
    const sp = info.sp || {}, who = sp.who || "TKA";
    const n = R.bagsFor(BAGS, kgCarry()), fee = R.fees(BAGS, n);
    const k = await rt.choose(who, L.weigh(n, kgCarry(), fee), [L.pay(fee), L.leave], sp);
    if (rt.disposed) return;
    if (k === 0 && wallet.spend(fee)) {
        S.where = "hold"; S.dir = info.dir; S.jet = false; S.spent += fee; saveSoon(); note("checked", { n, fee, dir: info.dir });
        await rt.say(who, L.paid, sp);
    } else if (info.dir === "out") {
        note("home", { why: k === 0 ? "broke" : "left" });           // (at JFK they just stay packed at home)
        await rt.say(who, k === 0 ? "Your card says no. Take them home — they'll keep." : "Leave them home? Okay. Less to carry. Less to sell.", sp);
    } else {
        S.where = "desk"; saveSoon(); note("desk", { why: k === 0 ? "broke" : "left" });
        await rt.say(who, k === 0 ? L.broke : L.left, sp);
    }
}
TRIP_HOOKS.checkin.push(checkin);
// home without checking them in → they wait behind TKA's counter in Ben Gurion; back in Israel → handed back
on("abroad:home", () => { if (live() && S.where === "il" && S.carry.length) { S.where = "desk"; saveSoon(); note("desk", { why: "forgot" }); text("TKA · Ben Gurion", "Your trade bags are behind our counter in Ben Gurion. Collect them next time you're here.", "✈️"); } });
on("abroad:benGurion", e => { if (live() && e && e.in !== false && S.where === "desk") { S.where = "il"; saveSoon(); note("undesk", {}); text("TKA · Ben Gurion", "Your Shleppers! They waited. We fed them. (We did not feed them.)", "✈️"); } });

// ── 🛃 JFK: customs by the arrivals doors ──
/** Landed: the hold breaks some glass (once). → the broken good ids. */
export function land(at = "jfk") {
    if (S.where !== "hold") return [];
    const out = [];
    for (let i = S.carry.length - 1; i >= 0; i--) { const g = GOODS[S.carry[i].g]; if (g && g.brk && roll() < g.brk) { out.push(S.carry[i].g); S.carry.splice(i, 1); } }
    S.where = at === "tlv" ? "il" : S.carry.length ? "arrive" : "";
    S.dir = "";
    // a leg flown: the buyers sold some while she was in the air (the market's clock), and the wholesalers' trucks came in
    S.legs = (S.legs | 0) + 1; S.stall = {};
    saveSoon(); note("landed", { at, broke: out.length });
    return out;
}
/** 🟥 Declare: pay the duty (+ storage when held) → the goods are home. → "" | "poor" | "none". */
export function declare() {
    if (S.where !== "arrive" && S.where !== "held") return "none";
    const owe = S.where === "held" ? heldOwe() : R.dutyOn(CUSTOMS, GOODS, S.carry);
    if (owe > 0 && !wallet.spend(owe)) return "poor";
    S.spent += owe;
    for (const u of S.carry) S.home.push(u);
    S.carry = []; S.where = ""; S.owe = 0; S.box = false; S.jet = false; saveSoon();
    note("declared", { owe });
    emit("trade:cleared", { owe });
    return "";
}
// ── 🟩 THE GREEN LANE (slice 3) — a gamble, never a sure loss: Officer Plotz's interest (heat) is the trick again, cooling ──
export const plotzHeat = () => R.heatNow(GREEN, S.heat, S.heatAt, today());
export const ilHeat = () => R.heatNow(GREEN, S.heatIl, S.heatIlAt, today());
/** The box marked BOOKS: the dearest cartons a kilo, up to its kilos (the rest is declared). */
function boxSplit() {
    const by = S.carry.slice().sort((a, b) => b.paid / ((GOODS[b.g] && GOODS[b.g].kg) || 1) - a.paid / ((GOODS[a.g] && GOODS[a.g].kg) || 1));
    const inBox = []; let kg = 0;
    for (const u of by) { const k = (GOODS[u.g] && GOODS[u.g].kg) || 1; if (kg + k <= GREEN.ways.box.kg) { inBox.push(u); kg += k; } }
    return inBox;
}
const wayFor = way => (way === "lane" && S.jet ? "jet" : way);
const eqBags = way => (way === "box" ? 1 : Math.max(1, Math.ceil(kgCarry() / BAGS.kg)));
/** The chance an officer stops her now, this way ("lane" · "box" · "broker"; her jet's stand counts as "jet"). */
export const stopChance = (way = "lane", il = false) => R.greenStop(GREEN, { bags: eqBags(way), heat: il ? ilHeat() : plotzHeat(), way: wayFor(way) });
/** What the box would leave to declare: the duty on the rest. */
export const boxDuty = () => { const b = boxSplit(); return R.dutyOn(CUSTOMS, GOODS, S.carry.filter(u => !b.includes(u))); };
/** Walk past at JFK without declaring (way "lane" · "box" · "broker") → { caught, saved | duty + fine + charge } | { why }. */
export function green(way = "lane", walked = 1) {
    if (!live() || S.where !== "arrive") return { why: "none" };
    const hidden = way === "box" ? (S.box ? boxSplit() : []) : S.carry.slice();
    if (!hidden.length || (way === "manifest" && !S.manifest)) return { why: "none" };
    const declared = S.carry.filter(u => !hidden.includes(u));
    const dutyAll = R.dutyOn(CUSTOMS, GOODS, S.carry), dutyDecl = R.dutyOn(CUSTOMS, GOODS, declared), hv = R.paid(hidden);
    const cut = way === "broker" ? Math.round(hv * GREEN.ways.broker.cut) : 0;
    if (cut + dutyDecl > 0 && !wallet.spend(cut + dutyDecl)) return { why: "poor" };
    S.spent += cut + dutyDecl;
    const p = Math.min(0.9, stopChance(way) * walked), h = plotzHeat();      // (walked: how she walked it — walk.js)
    S.heat = h + (way === "broker" ? GREEN.ways.broker.heat : 1); S.heatAt = today();
    S.box = false; if (way === "manifest") S.manifest = false;
    if (roll() < p) {
        const c = R.caught(GREEN, hv, way);
        S.where = "held"; S.heldAt = today(); S.owe = c.fine + (dutyAll - dutyDecl); saveSoon();
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([c.charge]); } catch (e) { console.warn("[trade] law", e); }
        note("caught", { way, p, fine: c.fine, charge: c.charge });
        emit("trade:caught", { way, fine: c.fine, charge: c.charge, federal: c.federal });
        return { caught: true, duty: dutyAll - dutyDecl, fine: c.fine, charge: c.charge, federal: c.federal, p };
    }
    for (const u of S.carry) S.home.push(u);
    S.carry = []; S.where = ""; S.owe = 0; S.jet = false; saveSoon();
    note("green", { way, p, saved: dutyAll - dutyDecl });
    emit("trade:cleared", { owe: dutyDecl, green: way });
    return { caught: false, saved: dutyAll - dutyDecl, p };
}
const plotzLine = () => { const h = plotzHeat(); return L.plotz[h < 0.5 ? 0 : h < 1.5 ? 1 : h < 3 ? 2 : 3]; };
async function greenSay(rt, r, o) {
    if (r.why === "poor") return rt.say(CUSTOMS.officer, "You'd need coins for the rest of it first.", o);
    if (r.why) return;
    if (!r.caught) return rt.say(CUSTOMS.officer, L.waved(r.saved), o);
    await rt.say(CUSTOMS.officer, L.stopped(r.duty, r.fine), o);
    if (!rt.disposed) await rt.say(CUSTOMS.officer, L.charged(r.federal), o);
}
async function customsDesk(rt, officer) {
    const o = { emoji: "🛃", color: "#455A64" };
    if (officer) { officer.talkT = 6; officer.faceTo = rt.lulu.obj.position; }
    if (S.where !== "arrive" && S.where !== "held") return rt.say(CUSTOMS.officer, "Nothing to declare? Then nothing to do. Welcome home.", o);
    if (holy()) return rt.say(CUSTOMS.officer, L.holyShut, o);
    const owe = S.where === "held" ? heldOwe() : R.dutyOn(CUSTOMS, GOODS, S.carry);
    const n = Math.max(1, R.bagsFor(BAGS, kgCarry()));
    const q = S.where === "held" ? L.held(n, owe) : (plotzLine() ? plotzLine() + " " : "") + L.custQ(n, R.paid(S.carry));
    // 🟥 declare · 🟩 the green lane · 📦 the box marked BOOKS (if she packed one) · not now — the world says no, never a greyed row
    const ways = S.where === "arrive" ? ["red", "lane"].concat(S.box ? ["box"] : [], S.manifest ? ["manifest"] : []) : ["red"];
    const opts = ways.map(w => (w === "red" ? L.red(owe) : w === "lane" ? L.green : w === "manifest" ? L.manifestRow : L.boxRow(boxDuty()))).concat([L.later]);
    const k = await rt.choose(CUSTOMS.officer, q, opts, o);
    if (rt.disposed || k < 0 || k >= ways.length) return;
    if (ways[k] !== "red") {
        // 🟩 she walks it (walk.js): turning back = she'll declare after all, and he asks again
        const D = rt.spot("arrivalsTalk") || { x: -2, z: -3.6 }, x = D.x + CUSTOMS.desk.dx, z = D.z + CUSTOMS.desk.dz;
        const w = await walkPast(rt, { from: { x: x - 2.7, z: z - 1.05 }, to: { x: x + 1.9, z: z - 1.05 }, officer, desk: { x, z: z - 0.1 }, bags: eqBags(ways[k]), who: CUSTOMS.officer, sp: o,
            cam: (look, between) => { const at = [x + 4.6, 3.0, z - 0.7], up = [x + 5.4, 3.4, z - 0.8]; return { pos: at, look: between(at, 1.6), fov: 34, up: { pos: up, look: between(up, 1.2), fov: 50 } }; } });      // (from where she's going, over the travellers' heads: her face, the bags, his whole face)
        if (rt.disposed) return;
        if (w.how === "back") { await rt.say("Lulu", L.walk.changed, { emoji: "💁‍♀️" }); return rt.disposed ? undefined : customsDesk(rt, officer); }
        const r = green(ways[k], w.factor); if (r.caught && ways[k] === "manifest") await rt.say(CUSTOMS.officer, L.manifestRead, o); await greenSay(rt, r, o); return; }
    const why = declare();
    await rt.say(CUSTOMS.officer, why === "poor" ? L.dutyBroke : L.dutyPaid(owe), o);
    if (why === "poor" && S.where === "arrive") { S.where = "held"; S.heldAt = today(); saveSoon(); }
}
function terminalBuilder(rt) {
    if (!live()) return;
    if ((S.where !== "hold" || S.dir === "out") && S.where !== "arrive" && S.where !== "held") return;
    const broke = land("jfk");
    const a = rt.spot("arrivalsTalk") || { x: -2, z: -3.6 }, x = a.x + CUSTOMS.desk.dx, z = a.z + CUSTOMS.desk.dz;
    const B = rt.data && rt.data.crowd;
    // the desk: a steel counter, a red front, the sign on a pole
    const K = kit(rt);
    K.box(1.8, 1.0, 0.6, "#CFD8DC", x, 0.5, z);
    K.box(1.9, 0.06, 0.7, "#263238", x, 1.03, z);
    K.box(1.8, 0.5, 0.04, "#C62828", x, 0.55, z - 0.31);            // (the hall's camera looks +z: the front faces her)
    K.cyl(0.04, 2.2, "#90A4AE", x - 0.8, 1.1, z + 0.25);
    K.sign(["CUSTOMS", "GOODS TO DECLARE"], x, 2.15, z + 0.26, 2.0, 0.62, { bg: "#B71C1C", fg: ["#FFFFFF", "#FFEBEE"], font: 80, sizes: [1, 0.5], emissive: 0.3, ry: Math.PI });
    K.col("tradeCustoms", x - 1.0, x + 1.0, z - 0.4, z + 0.4);
    K.bake();
    const officer = B && B.add ? B.add({ id: "tradeCustoms", look: "man", x, z: z + 0.6, ry: Math.PI, top: "#263238", hair: "#212121", named: true }) : null;
    // 🤝 Shimmy, who knows a guy — by the arrivals doors (his own ✋: rule 13)
    const BR = L.broker, bx = x + BR.dx, bz = z + BR.dz;
    if (B && B.add) B.add({ id: "tradeShimmy", look: "man", x: bx, z: bz + 0.4, ry: Math.PI, top: "#6A1B9A", hair: "#4E342E", named: true });
    rt.hot({ id: "tradeShimmy", x: bx, z: bz - 0.5, r: 1.1, label: () => (S.where === "arrive" ? `${BR.emoji} ${BR.name} — ${BR.tag}` : `${BR.emoji} ${BR.name}`),
        action: r => shimmy(r) });
    rt.hot({ id: "tradeCustoms", x, z: z - 0.9, r: 1.4, label: () => (S.where === "arrive" ? "🛃 Customs — your trade bags" : S.where === "held" ? `🛃 Customs — collect your bags (${heldOwe()} 💰)` : "🛃 Customs"),
        action: r => customsDesk(r, officer) });
    if (broke.length) rt.wait(1.2).then(() => { if (!rt.disposed) rt.say("Lulu", L.broken(GOODS[broke[0]]), { emoji: "🏺" }); });
    note("desk", { x, z });
}
async function shimmy(rt) {
    const BR = L.broker, o = { emoji: BR.emoji, color: BR.color };
    if (S.where !== "arrive" || holy()) return rt.say(BR.name, BR.idle, o);
    const cut = Math.round(R.paid(S.carry) * GREEN.ways.broker.cut);
    const k = await rt.choose(BR.name, BR.ask(cut), [BR.deal(cut), BR.no], o);
    if (rt.disposed || k !== 0) return;
    const r = green("broker");
    if (r.why === "poor") return rt.say(BR.name, "Shimmy: \"Coins first. My guy doesn't take IOUs. Neither do I.\"", o);
    if (!r.caught) return rt.say(BR.name, BR.ok, o);
    await rt.say(BR.name, BR.bust, o);
    if (!rt.disposed) await greenSay(rt, r, { emoji: "🛃", color: "#455A64" });
}
// ── ✈️ HER JET'S HOLD: flying N-LULU, the Shleppers ride in the hold — no check-in, no bag fees (only the fuel: highlife's bills) ──
on("power:jet", e => {
    if (!live() || !e || e.phase !== "fly" || !S.carry.length) return;
    if (!(e.dir === "back" && S.where === "il") && !(e.dir === "out" && S.where === "")) return;
    S.where = "hold"; S.dir = e.dir; S.jet = true; saveSoon(); note("jetHold", { dir: e.dir });
    text("Captain Bracha", L.jetHold, "✈️");
});
// ── 🛃 BEN GURION: Israel's customs, after the stamp (abroad's TRIP_HOOKS.customs) ──
export async function mekhes(rt, info, again = false) {
    if (!live() || S.where !== "hold" || S.dir !== "out") return;
    const sp = (info && info.sp) || {}, broke = again ? [] : land("tlv");
    if (broke.length) await rt.say("Lulu", L.broken(GOODS[broke[0]]), { emoji: "🏺" });
    if (!S.carry.length || rt.disposed) return;
    const v = R.paid(S.carry), d = R.dutyOn(MEKHES, GOODS, S.carry);
    if (holy()) { S.where = "il"; saveSoon(); await rt.say(MEKHES.officer, L.holyShut, sp); return; }
    const k = await rt.choose(MEKHES.officer, L.mekhesQ(v, d), [L.mekhesRed(d), L.ilGreen], sp);
    if (rt.disposed) return;
    if (k === 1) {
        // 🟩 Israel's green lane: the same gamble — stopped, the duty + the fine on the spot (or they keep goods to the value)
        const who = info && info.officer, B = info && info.booth, w = B && who ? await walkPast(rt, { from: B.from, to: B.to, officer: who, desk: B.desk, bags: eqBags("lane"), who: MEKHES.officer, sp, cam: B.cam }) : { how: "past", factor: 1 };
        if (rt.disposed) return;
        if (w.how === "back") { await rt.say("Lulu", L.walk.changed, { emoji: "💁‍♀️" }); return rt.disposed ? undefined : mekhes(rt, info, true); }
        const p = Math.min(0.9, stopChance("lane", true) * w.factor), h = ilHeat();
        S.heatIl = h + 1; S.heatIlAt = today(); S.jet = false;
        if (roll() >= p) { saveSoon(); note("ilGreen", { p, saved: d }); await rt.say(MEKHES.officer, L.ilWaved, sp); return; }
        const owe = d + R.caught(GREEN, v).fine;
        note("ilCaught", { p, owe });
        await rt.say(MEKHES.officer, L.ilStopped(owe), sp);
        if (rt.disposed) return;
        if (wallet.spend(owe)) { S.spent += owe; saveSoon(); await rt.say(MEKHES.officer, L.ilPaid, sp); return; }
        const by = S.carry.slice().sort((a, b) => b.paid - a.paid);
        let got = 0, n = 0;
        for (const u of by) { if (got >= owe) break; S.carry.splice(S.carry.indexOf(u), 1); got += u.paid; n++; }
        saveSoon(); note("mekhesKept", { n });
        await rt.say(MEKHES.officer, L.mekhesKept(n), sp);
        return;
    }
    if (d > 0 && !wallet.spend(d)) {
        // they keep goods to the value of the duty (the dearest first) — the world's answer, not a wall
        const by = S.carry.slice().sort((a, b) => b.paid - a.paid);
        let got = 0, n = 0;
        for (const u of by) { if (got >= d) break; S.carry.splice(S.carry.indexOf(u), 1); got += u.paid; n++; }
        saveSoon(); note("mekhesKept", { n });
        await rt.say(MEKHES.officer, L.mekhesKept(n), sp);
        return;
    }
    S.spent += d; S.jet = false; saveSoon(); note("mekhes", { d });
    await rt.say(MEKHES.officer, L.mekhesPaid, sp);
}
TRIP_HOOKS.customs.push(mekhes);
on("boot", () => {
    try { const T = ctx.airport && ctx.airport.terminal; if (T && T.addBuilder) T.addBuilder(terminalBuilder); } catch (e) { console.warn("[trade] terminal", e); }
});
on("interior:exit", e => {
    if (!live() || !e || e.id !== "terminal" || S.where !== "arrive") return;
    S.where = "held"; S.heldAt = today() + (holy() ? 1 : 0); S.owe = 0; saveSoon(); note("held", {});
    text("JFK Customs", L.walkedPast + " " + L.held(Math.max(1, R.bagsFor(BAGS, kgCarry())), heldOwe()), "🛃");
});

// ── 🤝 THE BUYERS (their own people, wrapped: rule 13) ──
/** The jobber's floor for a good: what a flooded buyer still pays. */
const floorFor = id => R.floorOf(JOBBER, GOODS[id], GOODS[id] && GOODS[id].farm ? 0 : GOODS[id] && GOODS[id].us ? MEKHES.rate : CUSTOMS.rate, STALL.cap);
/** What a buyer pays for the next one of a good now (0 = doesn't want it). */
export function offer(bid, id) {
    const b = BUYERS[bid];
    if (!b || !b.wants[id]) return 0;
    const o = orderFor(bid, id);
    return R.unitPrice(b.wants[id], R.glut(S.buyers[bid] || {}, id, tnow(), b.half, b.depth), b.depth, R.seasonMul(SEASONS, id, seasonIds()) * (o ? ORDERS[o.k].mul : 1) * farm.orderMul(bid, id), floorFor(id));
}
export const haveOf = id => (GOODS[id] && GOODS[id].farm ? farm.F().crates : S.home).filter(u => u.g === id).length;
export const carryOf = id => (S.where === "il" ? S.carry.filter(u => u.g === id).length : 0);
const stockOf = bid => (BUYERS[bid] && BUYERS[bid].il ? (S.where === "il" ? S.carry : []) : S.home);
function sellLabel(bid, id) { const o = orderFor(bid, id), so = farm.orderMul(bid, id) > 1 ? farm.order() : null; return L.sellRow(GOODS[id], BUYERS[bid].il ? carryOf(id) : haveOf(id), offer(bid, id)) + (o ? L.orderRow(ORDERS[o.k], o.left) : "") + (so ? ` · 📝 standing order (${so.left} of ${so.n} today)` : ""); }
/** What n of a good would bring from a buyer now: the same sum sell() pays, his order's better price for as many as it still asks for. */
export function quote(bid, id, n) {
    const b = BUYERS[bid], g = R.glut(S.buyers[bid] || {}, id, tnow(), b.half, b.depth), m = R.seasonMul(SEASONS, id, seasonIds()), o = orderFor(bid, id);
    // (Chef Baruch: the first crate ever starts his standing order, so the second one already counts on it)
    const so = bid === STANDING.who && id === STANDING.good, was = so ? farm.order() : null, from = was ? 0 : 1, left = so ? (was ? was.left : STANDING.n0) : 0;
    let sum = 0; for (let k = 0; k < n; k++) sum += R.unitPrice(b.wants[id], g + k, b.depth, m * (o && k < o.left ? ORDERS[o.k].mul : 1) * (k >= from && k < left ? STANDING.mul : 1), floorFor(id));
    return sum;
}
/** Sell n of a good to a buyer → coins taken (one by one: each pays less). */
export function sell(bid, id, n = 1) {
    const b = BUYERS[bid];
    if (!live() || !b || !b.wants[id]) return 0;
    let got = 0;
    for (let k = 0; k < n; k++) {
        const src = GOODS[id] && GOODS[id].farm ? farm.F().crates : stockOf(bid), i = src.findIndex(u => u.g === id);
        if (i < 0) break;
        const p = offer(bid, id), o = orderFor(bid, id);
        src.splice(i, 1);
        if (o) { o.left--; if (!o.left) note("orderDone", { k: o.k }); }
        if (GOODS[id] && GOODS[id].farm) farm.soldCrate(bid, id);
        S.buyers[bid] = S.buyers[bid] || {};
        R.bump(S.buyers[bid], id, 1, tnow(), b.half, b.depth);
        got += p;
    }
    if (got > 0) { wallet.add(got); S.made += got; saveSoon(); note("sell", { bid, id, n, got }); emit("trade:sell", { bid, id, n, got }); }
    return got;
}
/** The rows a hotspot's person(s) can buy now. */
function rowsAt(bids) {
    rot();
    const rows = [];
    for (const bid of bids) for (const id of Object.keys(BUYERS[bid].wants)) { const n = haveOf(id); if (n) rows.push({ bid, id, n }); }
    return rows;
}
/** Mr. Pinter also SELLS the home → Israel goods (to a trader with a Shlepper, packed at home). */
const sellsHere = bids => (S.bags > 0 && (S.where === "" || S.where === "il") && !(ctx.region && ctx.region.abroad) && bids.includes(HOMESELLER.who)) ? HOMESELLER.goods : [];
const busy = bids => !holy() && (rowsAt(bids).length || sellsHere(bids).length);
export async function buyerMenu(rt, bids, orig) {
    const b0 = BUYERS[bids[0]];
    const o = { emoji: b0.emoji, color: b0.color };
    for (let k = 0; k < 30; k++) {
        const rows = rowsAt(bids), hs = sellsHere(bids);
        if (!rows.length && !hs.length) { if (k === 0 && orig) return orig(rt); return; }
        const opts = [];
        for (const r of rows) opts.push(sellLabel(r.bid, r.id) + (bids.length > 1 ? ` · ${BUYERS[r.bid].name}` : ""));
        const allRow = rows.length === 1 && rows[0].n > 1;
        if (allRow) { const r0 = rows[0]; opts.push(L.sellAll(GOODS[r0.id], r0.n, quote(r0.bid, r0.id, r0.n))); }
        for (const id of hs) opts.push(L.buyHome(GOODS[id], stallPrice(id)));
        opts.push(L.talk, "‹ Not now");
        const s = SEASONS.find(x => x.when.some(w => seasonIds().includes(w)));
        const i = await rt.choose(b0.name, (k === 0 && s ? s.line + " " : "") + L.sellQ(b0, true).replace(/^[^:]*: /, ""), opts, o);
        if (rt.disposed || i < 0 || i === opts.length - 1) return;
        if (i === opts.length - 2) { if (orig) return orig(rt); return; }
        const hi = i - rows.length - (allRow ? 1 : 0);
        if (hi >= 0 && hi < hs.length) {
            const why = buy(hs[hi]);
            await rt.say(b0.name, why === "poor" ? "Coins first, mamele. Then the cereal." : why === "full" ? L.full.replace("motek", "mamele") : why ? "Not now." : L.packed(GOODS[hs[hi]]), o);
            continue;
        }
        const all = allRow && i === rows.length, r = all ? rows[0] : rows[i];
        const before = R.glut(S.buyers[r.bid] || {}, r.id, tnow(), BUYERS[r.bid].half, BUYERS[r.bid].depth);
        const od = orderFor(r.bid, r.id), had = od ? od.left : 0;
        const got = sell(r.bid, r.id, all ? r.n : 1);
        if (got) await rt.say(BUYERS[r.bid].name, (before > 2 * BUYERS[r.bid].depth ? L.jobber(BUYERS[r.bid]) + " " : before > BUYERS[r.bid].depth ? L.flooded(BUYERS[r.bid]) + " " : "") + L.sold(BUYERS[r.bid], GOODS[r.id], all ? r.n : 1, got) + (od && !od.left && had ? " " + L.orderDone(ORDERS[od.k]) : ""), { emoji: BUYERS[r.bid].emoji, color: BUYERS[r.bid].color });
    }
}
on("interior:enter", e => {
    if (!live() || !e) return;
    const rt = current();
    if (!rt || !rt.hots) return;
    const byHot = {};
    for (const [bid, b] of Object.entries(BUYERS)) if (roomId(b) === e.id) (byHot[b.hot] = byHot[b.hot] || []).push(bid);
    for (const [hid, bids] of Object.entries(byHot)) {
        const h = rt.hots.find(x => x.id === hid);
        if (!h || h.tradeWrapped) continue;
        const act = h.action, lab = h.label;
        h.tradeWrapped = true;
        h.action = r => (live() && busy(bids) ? buyerMenu(r, bids, act) : act(r));
        h.label = () => { const base = typeof lab === "function" ? lab() : lab; return live() && !holy() && rowsAt(bids).length ? `${base} · 🧳 sell` : live() && busy(bids) ? `${base} · 🧳` : base; };
    }
});

// ── 📱 one row ──
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "trade", order: 58, visible: () => live() && (S.home.length || S.carry.length || S.where === "held" || S.box || plotzHeat() >= 0.5 || (S.farm && ((S.farm.crates && S.farm.crates.length) || S.farm.so))),
            row: () => ({ icon: "🧳", color: "#5D4037", title: L.pin, sub: S.where === "held" ? L.pinSub(0, 0, heldOwe()) : L.pinSub(R.kg(GOODS, S.home.concat(S.carry)), R.paid(S.home.concat(S.carry)), 0) }),
            render(el) {
                const cnt = a => Object.entries(a.reduce((m, u) => (m[u.g] = (m[u.g] | 0) + 1, m), {})).map(([id, n]) => `${GOODS[id] ? GOODS[id].icon : "📦"} ${GOODS[id] ? GOODS[id].short : id} ×${n}`).join("<br>");
                const where = { "": "packed at home", il: "with her in Israel", desk: "behind TKA's counter at Ben Gurion", hold: "in the plane's hold", arrive: "at JFK — customs", held: `in customs' cage at JFK · ${heldOwe()} 💰 owed` }[S.where] || "";
                const hp = plotzHeat() >= 0.5 ? `<p class="lp-fine">${L.heatSub} (he forgets after a few days of playing)${S.box ? " · " + L.boxHave : ""}</p>` : S.box ? `<p class="lp-fine">${L.boxHave}</p>` : "";
                const fc = farm.F().crates, so = farm.order();
                const fp = (fc.length ? `<p><b>In the trunk</b> (Kugel Acres):<br>${cnt(fc)}</p>` : "") + (so ? `<p class="lp-fine">${STANDING.pin(so.n, so.left)}</p>` : "");
                el.innerHTML = `<div class="lp-card" style="display:block"><h4 style="margin:0 0 4px">🧳 Trade</h4>${hp}${fp}${S.carry.length ? `<p><b>Shleppers</b> (${where}):<br>${cnt(S.carry)}</p>` : ""}${S.home.length ? `<p><b>At home, to sell:</b><br>${cnt(S.home)}</p>` : ""}<p class="lp-fine">Buyers: ${Object.values(BUYERS).map(b => `${b.name} (${b.at})`).join(" · ")}</p></div>`;
            } });
    } catch (e) { console.warn("[trade] pin", e); }
});
// the shuk's stall ✋ opens the trade dialog (its row's stall, board + keeper are the shuk's own)
on("boot", () => {
    const sp = shukDebug.SPOTS[vendor.id];
    if (!sp) return;
    sp.short = "TRADE";
    const lab = sp.label;
    sp.label = () => (live() ? lab() : lab());
    sp.act = () => { if (live()) stall(); };
});

installFarm({ S, live, today: () => today(), holy: () => holy(), STALL, BUYERS, text, note });
export const api = {
    /** 🧂 ci/il-sea: another seller over there (the Dead Sea's kiosk): his price for the next one, the same buy(id), the bags she has, what still fits (kg). */
    seller: { price: id => stallPrice(id), buy: id => buy(id), get bags() { return S.bags | 0; }, get room() { return room(); } },
    /** 📦 fedprison's Hershy: one manifest for one load (JFK's desk asks for it). → bool */
    manifest(v) { if (!live()) return false; S.manifest = !!v; saveSoon(); return S.manifest; },
    get on() { return live(); },
    /** Goods of hers that are packed right now, wherever they are between here and there. */
    get carrying() { return live() && S.carry.length > 0; },
    /** Where the good `id` is on its way home: "" (she has none) | "il" (with her) | "way" (in the hold, at a counter) | "customs" (JFK: say so at the desk) | "home" (to sell). */
    stageOf(id) { if (!live()) return ""; if (haveOf(id)) return "home"; if (!S.carry.some(u => u.g === id)) return ""; return S.where === "il" ? "il" : S.where === "arrive" || S.where === "held" ? "customs" : "way"; }, S, GOODS, BUYERS, today, tnow, farm, green, stopChance, plotzHeat, ilHeat, boxDuty, holy, capKg, buy, stall, checkin, mekhes, land, carryOf, get orders() { return (S.orders || []).map(o => Object.assign({ who: ORDERS[o.k].who, good: ORDERS[o.k].good }, o)); }, dayTick, declare, offer, quote, sell, haveOf, heldOwe, kgCarry, room, stallPrice, buyerMenu,
};
ctx.trade = Object.assign(api, {
    debug: { S, LOG, FORCE, R, on: v => { SWITCH.on = v !== false; return SWITCH.on; }, reset() { Object.assign(S, R.fresh()); saveSoon(); return true; }, give(id, n = 1, paid = 50) { for (let i = 0; i < n; i++) S.home.push({ g: id, paid, day: today() }); saveSoon(); return S.home.length; } },
});
