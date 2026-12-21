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
import { SWITCH, GOODS, BAGS, CUSTOMS, BUYERS, SEASONS, STALL, L } from "./data.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("trade");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\btrade\b/.test(Q);

export const S = R.heal(store("trade", R.fresh()));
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
export const FORCE = { day: null, rolls: null, ids: null };
const roll = () => (FORCE.rolls && FORCE.rolls.length ? FORCE.rolls.shift() : Math.random());
export function today() {
    const d = FORCE.day != null ? FORCE.day : realDay();
    if (S.day !== d) { S.day = d; S.played++; saveSoon(); }
    return S.played;
}
const seasonIds = () => { if (FORCE.ids) return FORCE.ids; try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return (d && d.ids) || []; } catch (e) { return []; } };

// ── what she holds ──
export const kgCarry = () => R.kg(GOODS, S.carry);
export const room = () => S.bags * BAGS.kg - kgCarry();
/** The duty + storage owed on bags held at customs. */
export const heldOwe = () => (S.where === "held" ? R.duty(CUSTOMS, R.paid(S.carry)) + CUSTOMS.storage * Math.max(0, today() - S.heldAt) : 0);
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
export const stallPrice = id => R.buyPrice(GOODS[id], R.glut(S.stall, id, today(), STALL.half));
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
    if (room() < g.kg) return "full";
    const p = stallPrice(id);
    if (!wallet.spend(p)) return "poor";
    R.bump(S.stall, id, 1, today(), STALL.half);
    S.carry.push({ g: id, paid: p, day: today() });
    S.where = "il"; S.spent += p;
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
    if (!io && !shukOpen()) { await sy(L.closed); return; }
    if (S.where === "desk" || S.where === "hold" || S.where === "arrive" || S.where === "held") { await sy("Your Shleppers are somewhere between here and New York, motek. Sell what you have first — then come back."); return; }
    for (let k = 0; k < 40; k++) {
        const ids = Object.keys(GOODS);
        // (the goods first once she has a bag — the bag row last, so a stray tap never buys another one)
        const keys = S.bags ? ids.concat(["bag"]) : ["bag"];
        const opts = keys.map(id => (id === "bag" ? L.bag(S.bags) : L.row(GOODS[id], stallPrice(id)))).concat([L.done]);
        const i = await ch(L.stallQ(kgCarry(), S.bags * BAGS.kg), opts);
        if (i < 0 || i >= keys.length) { if (S.carry.length) await sy(pick(STALL.buy)); return; }
        const id = keys[i], why = buy(id);
        if (why === "poor") await sy(pick(STALL.poor));
        else if (why === "full") await sy(L.full);
        else if (!why && id !== "bag") { try { H.toast(L.bought(GOODS[id], S.carry[S.carry.length - 1].paid), "gold", { prio: 3, key: "tradeBuy" }); } catch (e) { /* */ } }
    }
}

// ── ✈️ BEN GURION: the check-in weighs the trade bags ──
export async function checkin(rt, info) {
    if (!live() || !info || info.dir !== "back" || S.where !== "il" || !S.carry.length) return;
    const sp = info.sp || {}, who = sp.who || "TKA";
    const n = R.bagsFor(BAGS, kgCarry()), fee = R.fees(BAGS, n);
    const k = await rt.choose(who, L.weigh(n, kgCarry(), fee), [L.pay(fee), L.leave], sp);
    if (rt.disposed) return;
    if (k === 0 && wallet.spend(fee)) {
        S.where = "hold"; S.spent += fee; saveSoon(); note("checked", { n, fee });
        await rt.say(who, L.paid, sp);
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
export function land() {
    if (S.where !== "hold") return [];
    const out = [];
    for (let i = S.carry.length - 1; i >= 0; i--) { const g = GOODS[S.carry[i].g]; if (g && g.brk && roll() < g.brk) { out.push(S.carry[i].g); S.carry.splice(i, 1); } }
    S.where = S.carry.length ? "arrive" : "";
    saveSoon(); note("landed", { broke: out.length });
    return out;
}
/** 🟥 Declare: pay the duty (+ storage when held) → the goods are home. → "" | "poor" | "none". */
export function declare() {
    if (S.where !== "arrive" && S.where !== "held") return "none";
    const owe = S.where === "held" ? heldOwe() : R.duty(CUSTOMS, R.paid(S.carry));
    if (owe > 0 && !wallet.spend(owe)) return "poor";
    S.spent += owe;
    for (const u of S.carry) S.home.push(u);
    S.carry = []; S.where = ""; saveSoon();
    note("declared", { owe });
    emit("trade:cleared", { owe });
    return "";
}
async function customsDesk(rt, officer) {
    const o = { emoji: "🛃", color: "#455A64" };
    if (officer) { officer.talkT = 6; officer.faceTo = rt.lulu.obj.position; }
    if (S.where !== "arrive" && S.where !== "held") return rt.say(CUSTOMS.officer, "Nothing to declare? Then nothing to do. Welcome home.", o);
    const owe = S.where === "held" ? heldOwe() : R.duty(CUSTOMS, R.paid(S.carry));
    const n = Math.max(1, R.bagsFor(BAGS, kgCarry()));
    const q = S.where === "held" ? L.held(n, owe) : L.custQ(n, R.paid(S.carry));
    const k = await rt.choose(CUSTOMS.officer, q, [L.red(owe), L.later], o);
    if (rt.disposed || k !== 0) return;
    const why = declare();
    await rt.say(CUSTOMS.officer, why === "poor" ? L.dutyBroke : L.dutyPaid(owe), o);
    if (why === "poor" && S.where === "arrive") { S.where = "held"; S.heldAt = today(); saveSoon(); }
}
function terminalBuilder(rt) {
    if (!live()) return;
    if (S.where !== "hold" && S.where !== "arrive" && S.where !== "held") return;
    const broke = land();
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
    rt.hot({ id: "tradeCustoms", x, z: z - 0.9, r: 1.4, label: () => (S.where === "arrive" ? "🛃 Customs — your trade bags" : S.where === "held" ? `🛃 Customs — collect your bags (${heldOwe()} 💰)` : "🛃 Customs"),
        action: r => customsDesk(r, officer) });
    if (broke.length) rt.wait(1.2).then(() => { if (!rt.disposed) rt.say("Lulu", L.broken(GOODS[broke[0]]), { emoji: "🏺" }); });
    note("desk", { x, z });
}
on("boot", () => {
    try { const T = ctx.airport && ctx.airport.terminal; if (T && T.addBuilder) T.addBuilder(terminalBuilder); } catch (e) { console.warn("[trade] terminal", e); }
});
on("interior:exit", e => {
    if (!live() || !e || e.id !== "terminal" || S.where !== "arrive") return;
    S.where = "held"; S.heldAt = today(); saveSoon(); note("held", {});
    text("JFK Customs", L.walkedPast + " " + L.held(Math.max(1, R.bagsFor(BAGS, kgCarry())), heldOwe()), "🛃");
});

// ── 🤝 THE BUYERS (their own people, wrapped: rule 13) ──
/** What a buyer pays for the next one of a good now (0 = doesn't want it). */
export function offer(bid, id) {
    const b = BUYERS[bid];
    if (!b || !b.wants[id]) return 0;
    return R.unitPrice(b.wants[id], R.glut(S.buyers[bid] || {}, id, today(), b.half), b.depth, R.seasonMul(SEASONS, id, seasonIds()));
}
export const haveOf = id => S.home.filter(u => u.g === id).length;
/** Sell n of a good to a buyer → coins taken (one by one: each pays less). */
export function sell(bid, id, n = 1) {
    const b = BUYERS[bid];
    if (!live() || !b || !b.wants[id]) return 0;
    let got = 0;
    for (let k = 0; k < n; k++) {
        const i = S.home.findIndex(u => u.g === id);
        if (i < 0) break;
        const p = offer(bid, id);
        S.home.splice(i, 1);
        S.buyers[bid] = S.buyers[bid] || {};
        R.bump(S.buyers[bid], id, 1, today(), b.half);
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
export async function buyerMenu(rt, bids, orig) {
    const b0 = BUYERS[bids[0]];
    const o = { emoji: b0.emoji, color: b0.color };
    for (let k = 0; k < 30; k++) {
        const rows = rowsAt(bids);
        if (!rows.length) { if (k === 0 && orig) return orig(rt); return; }
        const opts = [];
        for (const r of rows) { const p = offer(r.bid, r.id); opts.push(L.sellRow(GOODS[r.id], r.n, p) + (bids.length > 1 ? ` · ${BUYERS[r.bid].name}` : "")); }
        if (rows.length === 1 && rows[0].n > 1) opts.push(L.sellAll(GOODS[rows[0].id], rows[0].n, R.sellRun(BUYERS[rows[0].bid].wants[rows[0].id], R.glut(S.buyers[rows[0].bid] || {}, rows[0].id, today(), BUYERS[rows[0].bid].half), BUYERS[rows[0].bid].depth, R.seasonMul(SEASONS, rows[0].id, seasonIds()), rows[0].n).reduce((a, c) => a + c, 0)));
        opts.push(L.talk, "‹ Not now");
        const s = SEASONS.find(x => x.when.some(w => seasonIds().includes(w)));
        const i = await rt.choose(b0.name, (k === 0 && s ? s.line + " " : "") + L.sellQ(b0, true).replace(/^[^:]*: /, ""), opts, o);
        if (rt.disposed || i < 0 || i === opts.length - 1) return;
        if (i === opts.length - 2) { if (orig) return orig(rt); return; }
        const all = i === rows.length, r = all ? rows[0] : rows[i];
        const before = R.glut(S.buyers[r.bid] || {}, r.id, today(), BUYERS[r.bid].half);
        const got = sell(r.bid, r.id, all ? r.n : 1);
        if (got) await rt.say(BUYERS[r.bid].name, (before > 2 ? L.flooded(BUYERS[r.bid]) + " " : "") + L.sold(BUYERS[r.bid], GOODS[r.id], all ? r.n : 1, got), { emoji: BUYERS[r.bid].emoji, color: BUYERS[r.bid].color });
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
        h.action = r => (live() && rowsAt(bids).length ? buyerMenu(r, bids, act) : act(r));
        h.label = () => { const base = typeof lab === "function" ? lab() : lab; return live() && rowsAt(bids).length ? `${base} · 🧳 sell` : base; };
    }
});

// ── 📱 one row ──
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "trade", order: 58, visible: () => live() && (S.home.length || S.carry.length || S.where === "held"),
            row: () => ({ icon: "🧳", color: "#5D4037", title: L.pin, sub: S.where === "held" ? L.pinSub(0, 0, heldOwe()) : L.pinSub(R.kg(GOODS, S.home.concat(S.carry)), R.paid(S.home.concat(S.carry)), 0) }),
            render(el) {
                const cnt = a => Object.entries(a.reduce((m, u) => (m[u.g] = (m[u.g] | 0) + 1, m), {})).map(([id, n]) => `${GOODS[id] ? GOODS[id].icon : "📦"} ${GOODS[id] ? GOODS[id].short : id} ×${n}`).join("<br>");
                const where = { "": "", il: "with her in Israel", desk: "behind TKA's counter at Ben Gurion", hold: "in the plane's hold", arrive: "at JFK — customs", held: `in customs' cage at JFK · ${heldOwe()} 💰 owed` }[S.where] || "";
                el.innerHTML = `<div class="lp-card"><h4>🧳 Trade</h4>${S.carry.length ? `<p><b>Shleppers</b> (${where}):<br>${cnt(S.carry)}</p>` : ""}${S.home.length ? `<p><b>At home, to sell:</b><br>${cnt(S.home)}</p>` : ""}<p class="lp-fine">Buyers: ${Object.values(BUYERS).map(b => `${b.name} (${b.at})`).join(" · ")}</p></div>`;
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

export const api = {
    get on() { return live(); }, S, GOODS, BUYERS, today, buy, stall, checkin, land, declare, offer, sell, haveOf, heldOwe, kgCarry, room, stallPrice, buyerMenu,
};
ctx.trade = Object.assign(api, {
    debug: { S, LOG, FORCE, R, on: v => { SWITCH.on = v !== false; return SWITCH.on; }, reset() { Object.assign(S, R.fresh()); saveSoon(); return true; }, give(id, n = 1, paid = 50) { for (let i = 0; i < n; i++) S.home.push({ g: id, paid, day: today() }); saveSoon(); return S.home.length; } },
});
