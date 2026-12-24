// features/wrecks/engine.js — ⏱️ when a house falls apart and which one, buying, selling, keeping, who comes back, and the service ctx.wrecks (header: index.js).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { TUNE, COST, CHARGE, COURT, JOBS } from "./data.js";
import * as R from "./rules.js";
import { BUYERS, GETZEL, BACK, REALTOR } from "./people.js";
import { S, WR, live, town, today, recOf, save, log, text, fill, fmt, roll, onFoot } from "./state.js";
import { REALTOR_ROWS } from "../realestate/office.js";

const RE = () => ctx.realestate;
const taken = id => !!(S.mine[id] || (S.offer && S.offer.id === id) || S.sold.some(x => x.id === id));
/** Doors that may fall apart in the town she's in: small houses nobody has, that somebody lives in, away from the ones her stories need. */
export function candidates() {
    const H0 = ctx.homes; if (!town() || !H0) return [];
    return RE().homes().filter(r => r.ap && r.door && !r.family && !taken(r.id) && !RE().ownerOf(r.id) && !RE().claims(r.id) && H0.livedIn(r.id) && !H0.family(r.id));
}
/** The next one goes: here, now. eager: she had somebody ask around. → the offer | null */
export function fall(eager = 0, id = null) {
    if (S.offer || !town()) return null;
    const L = candidates(); if (!L.length) return null;
    const n = ++S.n, me = ctx.foot && ctx.foot.pos, far = r => (me ? Math.hypot(r.ap.x - me.x, r.ap.z - me.z) : 99);
    // (never right before her eyes: a house doesn't change its face while she's looking at it)
    const r = id ? L.find(x => x.id === id) : L.filter(x => far(x) > 45).map(x => [R.h01(`${x.id}|${n}|${today()}`), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])[0]; if (!r) return null;
    const w = R.blank(r.id, `${r.id}|${n}|${today()}`, S.hot + eager), hh = ctx.homes.household(r.id);
    S.offer = Object.assign(w, { town: r.town, address: r.address, street: r.street, name: hh ? hh.name : "Pinter", day: S.played }); S.knows = 0; S.next = -1;
    save(); log("fall", { id: r.id }); moved(); emit("wrecks:fall", { id: r.id, address: r.address, street: r.street, town: r.town });
    return S.offer;
}
/** The doors changed hands: homes takes the household in / out, real estate its signs. */
export function moved() { try { RE().registry.changed({ id: null, why: "wreck" }); } catch (e) { /* no market */ } try { ctx.homes.refresh(); } catch (e) { /* no crowd */ } }
/** → "" | "coins" | "gone" */
export function buy() {
    const o = S.offer; if (!o) return "gone";
    if (!wallet.spend(o.ask)) return "coins";
    S.offer = null; S.mine[o.id] = o; o.since = S.played; o.spent = 0; S.next = R.waitFor(S.hot);
    save(); log("buy", { id: o.id, n: o.ask }); emit("stat", { id: "wrecksBought", n: 1 }); emit("wrecks:bought", { id: o.id, n: o.ask, address: o.address });
    return "";
}
/** Something she needs for the work. → bool */
export function spend(id, n) { const r = S.mine[id]; if (!r || !wallet.spend(n)) return false; r.spent += n; if (n) H.toast(`−${fmt(n)} 💰`, "red"); save(); return true; }
/** A job is done this way (how), this well (0…1). */
export function did(id, job, how, mark = 1) {
    const r = S.mine[id]; if (!r) return; if (how) r.ways[job] = how; r.marks[job] = Math.max(0, Math.min(1, mark)); if (r.found) delete r.found[job];
    save(); log("did", { job, how, mark }); emit("wrecks:work", { id, job, how });
}
/** What is still to be done, by name (as the list on the fridge has it). */
export const left = r => R.jobsOf(r).concat(["paint", "things"]).filter(j => (j === "junk" || j === "paint" || j === "things" ? R.jobQ(r, j) < 0.9 : j === "wall" ? !r.marks.wall : !(r.marks[j] != null)));

/** Sold to b for n. */
export function sell(id, b, n, o = {}) {
    const r = S.mine[id]; if (!r) return null; const hid = R.covers(r).filter(j => !(r.found && r.found[j]));
    delete S.mine[id]; wallet.add(n); S.done++; S.made += n - r.ask - r.spent; const q = R.quality(r, null, true), rec = { id, b, town: r.town, address: r.address, day: S.played, r: pack(r), good: q };
    S.sold.unshift(rec); while (S.sold.length > TUNE.sold) S.sold.pop();
    if (b && b !== "getzel" && hid.length && roll() < R.pBack(hid.length)) S.back.push({ id, b, town: r.town, address: r.address, job: hid[0], price: n, due: S.played + TUNE.cover.back[0] + Math.floor(R.h01(r.seed + "|back") * (TUNE.cover.back[1] - TUNE.cover.back[0] + 1)), told: 0 });
    S.hot += 1; if (S.next < 0 && !S.offer) S.next = R.waitFor(S.hot);
    save(); log("sell", { id, b, n }); moved(); H.toast(`+${fmt(n)} 💰`, "gold");
    const net = n - r.ask - r.spent; emit("stat", { id: "wrecksSold", n: 1 }); emit("wrecks:sold", { id, to: b, name: b === "getzel" ? GETZEL.name : BUYERS[b].name, n, net, q, address: r.address, street: r.street, lie: hid.length > 0 });
    try { if (q > 0.75) ctx.react.did("wreck:fixed", { kind: 1, trusted: 1 }, ["gold"], "street"); } catch (e) { /* no react */ }
    if (o.after) o.after(net); return { net, rec };
}
/** Hers from now on: an ordinary home in real estate's book, worth what she made of it, in the colors she painted. → "" | "taken" */
export async function keep(id) {
    const r = S.mine[id], rec = recOf(id); if (!r || !rec) return "taken"; const K = R.kept(r), hid = R.covers(r).length;
    delete S.mine[id]; const look = [r.paint.living && r.paint.living[0], r.paint.bed && r.paint.bed[0], r.ways.carpet || ""], ok = await RE().adopt(id, { paid: r.ask + r.spent, worth: K.worth, good: hid ? 1 : K.good, look });
    if (!ok) { S.mine[id] = r; return "taken"; }
    S.done++; if (S.next < 0 && !S.offer) S.next = R.waitFor(S.hot); save(); log("keep", { id, worth: K.worth }); moved(); emit("stat", { id: "wrecksKept", n: 1 }); emit("wrecks:kept", { id, worth: K.worth, address: r.address, street: r.street });
    return "";
}
/** She answers whoever stands there about the ceiling. how: fixed | paid | denied */
export function answer(id, how) {
    const i = S.back.findIndex(b => b.id === id), b = S.back[i]; if (!b) return ""; const n = R.backPay(b.price);
    if (how === "paid" && !wallet.spend(n)) return "coins";
    if (how === "paid") H.toast(`−${fmt(n)} 💰`, "red");
    if (how === "denied") { try { ctx.law.addWarrant(CHARGE); } catch (e) { /* no law */ } }
    S.back.splice(i, 1); const s = S.sold.find(x => x.id === id); if (s) s.ok = how === "denied" ? 0 : 1;
    save(); log("back", { id, how }); emit("wrecks:back", { id, how, name: BUYERS[b.b].name });
    try { ctx.react.did("wreck:" + how, how === "denied" ? { crooked: 1 } : { trusted: 1 }, ["gold"], how === "denied" ? "street" : undefined); } catch (e) { /* */ }
    return "";
}

// ── a house in one short text (what friends get to see, and what stands there after a sale) ──
const J = Object.keys(JOBS);
export const pack = r => [r.kind, J.map(j => { const L = JOBS[j].ways ? Object.keys(JOBS[j].ways) : [], i = L.indexOf(r.ways[j]); return i < 0 ? "-" : i; }).join(""), r.good, R.jobsOf(r).includes("junk") ? r.junk.map(k => (r.out.includes(k) ? 1 : r.kept.includes(k) ? 2 : 0)).join("") : "", Object.keys(r.paint).length, Math.round(R.quality(r) * 9)].join(".");

// ── time ──
/** A played day: the market forgets a little, a house that stood too long is gone, whoever waited long enough goes to a lawyer. */
export function newDay() {
    S.played++; S.hot = Math.max(0, S.hot - TUNE.hot.fadeDay); if (S.next > 0) S.next = Math.max(60, S.next - TUNE.newDay);
    if (S.offer && S.played - S.offer.day >= TUNE.stays) { log("lapsed", { id: S.offer.id }); S.offer = null; S.next = R.waitFor(S.hot) * 0.5; moved(); }
    for (const b of S.back.slice()) if (b.told && S.played - b.told > TUNE.cover.wait) { const B = BUYERS[b.b]; answer(b.id, "denied"); text(B, BACK.late); }
    save();
}
export function tick(dt) {
    if (!live()) return; const d = today();
    if (S.day !== d) { if (S.day != null) newDay(); S.day = d; save(); }
    if (!/^(footRun|playing|interior)$/.test(ctx.state || "") || ctx.dialogOpen) return;
    S.hot = Math.max(0, S.hot - dt / TUNE.hot.fade);
    if (S.next < 0 && !S.offer && !S.n) S.next = TUNE.first;
    if (S.next > 0) S.next = Math.max(0, S.next - dt);
    if (S.next === 0 && !S.offer && town() && ctx.state !== "interior") fall();
    for (const b of S.back) if (!b.told && S.played >= b.due) { b.told = S.played; save(); text(BUYERS[b.b], fill(BACK.sms, { name: BUYERS[b.b].one || BUYERS[b.b].name, address: b.address })); }
}
let acc = 0; hook("hud", dt => { if ((acc += dt) < 0.5) return; const d = acc; acc = 0; try { tick(d); } catch (e) { console.error("[wrecks] tick", e); } });

// ── the realtor sighs (golden rule 13: a row in his menu, never in front of what she came for) ──
REALTOR_ROWS.push(({ town: tn }) => (live() ? { label: REALTOR.row, run: async (rt, R0, who) => {
    const say = l => rt.say(R0.name, l, { emoji: R0.emoji, person: who }), o = S.offer;
    if (o && o.town === tn) { for (const l of REALTOR.yes) await say(fill(l, { address: o.address })); hear(true); return; }
    const hers = Object.keys(S.mine).length > 0, i = await rt.choose(R0.name, hers ? REALTOR.hers : REALTOR.no, [REALTOR.askAround, REALTOR.wait], { emoji: R0.emoji, person: who });
    if (i !== 0) return; if (o) { S.offer = null; }
    const f = fall(1); if (!f) { await say(REALTOR.no.split(". ")[0] + "."); return; }
    await say(fill(REALTOR.found, { address: f.address })); hear(true);
} } : null));
/** She knows where it is now: on her Map. */
export function hear(ping) { if (!S.offer) return; S.knows = 1; save(); emit("wrecks:heard", { id: S.offer.id }); if (ping) try { ctx.wrecks.debug.street.pins(); ctx.pins.ping(`${S.offer.town}:wreck`, { from: "phone" }); } catch (e) { /* no map */ } }

on("boot", () => {
    // nobody lists, rents or bids on a door that is falling down; its household isn't home (homes asks real estate who has it)
    try { RE().registry.addSource({ ownerOf: id => (live() && taken(id) ? { name: "a wreck", wreck: true } : null) }); } catch (e) { console.warn("[wrecks] no market", e); }
    // 🧾 THE BILLS: the City about the lawn, from the third played day on
    try { ctx.highlife.addKeep({ id: "wrecks", owns: () => Object.keys(S.mine).length > 0,
        lines: () => Object.values(S.mine).map(r => [`${r.address}: the City, about the lawn`, Math.max(0, S.played - Math.max(r.billed || 0, r.since + TUNE.bills.free)) * TUNE.bills.day]).filter(l => l[1] > 0),
        rows: () => Object.values(S.mine).map(r => [r.address, S.played - r.since > TUNE.bills.free ? `falling down, ${TUNE.bills.day} a day` : "falling down"]),
        billed() { for (const r of Object.values(S.mine)) r.billed = S.played; save(); },
        behind(weeks) { if (weeks < TUNE.bills.lapse) return; for (const id of Object.keys(S.mine)) { const r = S.mine[id], n = Math.round((r.ask + r.spent) * TUNE.bills.back / 10) * 10; delete S.mine[id]; wallet.add(n); log("lapse", { id }); text({ name: "The City", emoji: "🏛️", color: "#455A64" }, `The house at ${r.address} has been sold for what it owed. Here is what was left: ${fmt(n)} coins. The lawn thanks you.`); } save(); moved(); } }); } catch (e) { /* no bills */ }
    import("../law/data.js").then(L => {
        const add = (list, rec) => { if (Array.isArray(list) && !list.some(d => d.key === rec.key)) list.splice(list.findIndex(d => d.key === "BANK HEIST") + 1, 0, rec); };
        for (const c of COURT) { add(L.CHARGE_DIALOGUE, { key: c.key, cop: c.cop, lulu: c.lulu }); add(L.CHARGE_DEFENSE, { key: c.key, arg: c.arg }); add(L.CHARGE_COURT, { key: c.key, prosecutor: c.prosecutor, judge: c.judge }); if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[c.key] == null) L.CHARGE_WEIGHT[c.key] = c.weight; }
    }).catch(() => { /* no law */ });
});

ctx.wrecks = {
    get on() { return live(); },
    /** The one falling down that nobody has bought yet { id, address, street, town, ask } | null · hers, by door id. */
    get offer() { return S.offer; }, get mine() { return S.mine; }, hear,
    debug: { S, WR, R, TUNE, COST, BUYERS, fall, buy, spend, did, left, sell, keep, answer, pack, newDay, tick, candidates, moved, onFoot, street: null, room: null },
};
