// features/insure/index.js — ☂️ NEBECH MUTUAL, A REAL INSURANCE COMPANY (roadmap 112, ci/latelulu; `data.js › SWITCH`, `?insure=0` off; US only; nothing in Dina's mode, nothing on Shabbos / Yom Tov).
//   window2.js  the counter in Nebech's own room (corporate's Kugelman Building, floor 2): Mrs. Feinprint, the paper, the glass on a chain, Berel in the waiting chair
//   stop.js     CAR INSURANCE IS THE LAW, not a wall: what an officer at her window makes of the card (law/bust.js asks ctx.insure.stop)
//   rules.js    the sums (pure): a small base + what they lately paid her; no payout is ever more than what she lost
// This file: what she has, the day that went by (a day she PLAYED: a week is never charged while she's away), what went wrong, the letters.
// ctx.insure = { on, card(), covers(kind), policy(kind), claim(kind, what, cost), dent(price) / dentPaid(n), stop(api), drawCard, sell(kind), debug }
// Events: insure:policy { kind, on } · insure:claim { kind, cost, n } · insure:paid { kind, n, how } · insure:ticket { n } · insure:card { what, how }
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { priceOf } from "../garage/buy.js";
import { SWITCH, L, KIND, CHARGE, SPOT } from "./data.js";
import * as R from "./rules.js";
import { drawCard } from "./art.js";
import { stop } from "./stop.js";
import * as SPT from "./spot.js";

const Q = typeof location !== "undefined" ? location.search : "", QP = new URLSearchParams(Q).get("insure");
if (QP === "1" || QP === "on") SWITCH.on = true; if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\binsure\b/.test(Q);

/** days: played days so far (the weeks count these) · ima: the last day of Ima's policy · dealer: …of a dealer's paper · pol: { car | home | ship: { since, next, week, price, late } }
 *  file: what Nebech remembers · claims: [{ id, kind, what, cost, n, day }] · fake: { used } | null (Berel's) · spot: { a, id, day, price, u } a ceiling */
export const S = store("insure", { v: 1, day: null, days: 0, ima: null, told: 0, dealer: -1, pol: {}, file: {}, claims: [], fake: null, tickets: 0, others: 0, asked: 0, spot: null, leakAt: -99, seq: 0, n: { paid: 0, in: 0, claims: 0 } });
for (const k of ["pol", "file", "n"]) if (!S[k] || typeof S[k] !== "object") S[k] = {}; if (!Array.isArray(S.claims)) S.claims = [];
export const FORCE = {}, LOG = [];          // (tests: roll, holy, ask, leak, hour)
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 60) LOG.shift(); };
export const roll = k => (FORCE[k] != null ? FORCE[k] : FORCE.roll != null ? FORCE.roll : Math.random());
export const holy = () => (FORCE.holy != null ? FORCE.holy : holyNow());
export const live = () => SWITCH.on && !!ctx.G && ctx.G.mode !== "dina" && !(ctx.region && ctx.region.abroad);
export const pick = a => a[Math.floor(Math.random() * a.length)];

// ── what she has that can break ──
const carPrices = () => { try { return ctx.cars.list().map(c => priceOf("car", c.key || c) || 0); } catch (e) { return [0]; } };
export const homes = () => { try { return ctx.realestate.registry.listFor().map(h => ({ id: h.id, a: h.address || "her house", price: +h.price || +h.paid || 0 })); } catch (e) { return []; } };
const ship = () => { try { return ctx.yacht && ctx.yacht.on && ctx.yacht.owned ? ctx.yacht.price(ctx.yacht.tier) : 0; } catch (e) { return 0; } };
const box = () => { try { return (ctx.jewels.insurable && ctx.jewels.on && ctx.jewels.insurable()) || []; } catch (e) { return []; } }, art = () => { try { return (ctx.art.insurable && ctx.art.on && ctx.art.insurable()) || []; } catch (e) { return []; } };
export const base = k => (k === "car" ? R.base.car(carPrices()) : k === "home" ? R.base.home(homes().map(h => h.price)) : k === "ship" ? R.base.ship(ship()) : 0);
/** What a week of it costs her now (jewels, pictures: the week, at their own house's price). */
export const price = k => (k === "jewels" ? box() : k === "art" ? art() : null)?.reduce((n, x) => n + x.premium, 0) ?? R.weekly(base(k), S.file[k]);
/** What window 2 can sell her today. */
export const offers = () => ["car", homes().length && "home", ship() && "ship", box().length && "jewels", art().length && "art"].filter(k => k && !S.pol[k]);
export const covers = k => live() && !!S.pol[k];
/** What she'd show an officer: "hers" | "ima" | "dealer" | "fake" | "none" */
export const card = () => (S.pol.car ? "hers" : S.ima == null || S.days <= S.ima ? "ima" : S.days <= S.dealer ? "dealer" : S.fake ? "fake" : "none");

// ── buying, stopping ──
export function sell(k) {
    const n = price(k); if (!wallet.spend(n)) return { ok: false, why: "poor", price: n };
    S.n.in = (S.n.in | 0) + n; if (k === "jewels") ctx.jewels.insureAll(); else if (k === "art") ctx.art.insureAll(); else S.pol[k] = { since: S.days, next: S.days + R.WEEK, week: 0, price: n, late: 0 };
    saveSoon(); note("sell", { k, n }); emit("insure:policy", { kind: k, on: true, price: n }); return { ok: true, price: n };
}
export function stopPolicy(k) { const p = S.pol[k]; if (!p) return false; S.file[k] = Math.max(+S.file[k] || 0, R.learn(S.file[k] || 0, p.week)); delete S.pol[k]; saveSoon(); emit("insure:policy", { kind: k, on: false }); return true; }

// ── something went wrong ──
const paid = (k, n, how) => { if (n <= 0) return; const p = S.pol[k]; if (p) p.week += n; S.n.paid = (S.n.paid | 0) + n; saveSoon(); emit("insure:paid", { kind: k, n, how }); };
/** kind: "home" | "ship" | "er" (the hospital: the car's policy) → the claim | null */
export function claim(kind, what, cost) {
    const k = kind === "er" ? "car" : kind, n = R.covered(kind, cost); if (!covers(k) || n < 8) return null;
    const c = { id: ++S.seq, kind, what: String(what), cost: Math.round(cost), n, day: S.days, q: Math.floor(Math.random() * 97) }; S.claims.push(c); if (S.claims.length > 6) settle(S.claims[0], "auto"); S.n.claims = (S.n.claims | 0) + 1; saveSoon(); emit("insure:claim", { kind, cost, n });
    if (n >= 60 || !S.told2) { S.told2 = 1; letter(L.claim(c.what, n)); } return c;
}
/** It's over: how = "argued" (tries 0 … 2) | "offer" | "auto" → the coins */
export function settle(c, how, tries = 0) {
    const i = S.claims.indexOf(c); if (i < 0) return 0; S.claims.splice(i, 1); const n = how === "argued" ? R.argued(c.n, tries) : R.offer(c.n); wallet.add(n); paid(c.kind === "er" ? "car" : c.kind, n, how); if (how === "auto") letter(L.auto(c.what, n)); return n;
}
on("er:paid", e => { if (e && e.paid >= 15) claim("er", L.erWhat, e.paid); });
on("yacht:trip", e => { if (e && e.own && e.cost > 0) claim("ship", L.shipWhat, e.cost); });
on("yacht:thief", e => { if (e && e.end === "sank" && e.cost > 0) claim("ship", L.anchorWhat, e.cost); });
// the tow after a knock-out, and the driver she drove into
let hit = -99; on("crash", e => { if (e && e.car && e.impact > 6.5 && e.fault !== "them") hit = ctx.time; });
on("knockout", e => {
    if (!live() || !e || e.where === "foot" || (ctx.foot && ctx.foot.vehicle) || (ctx.G && ctx.G.borrowed) || holy()) return; const c = card();
    if (c === "hers" && e.fee > 0) { wallet.add(e.fee); paid("car", e.fee, "tow"); setTimeout(() => H.toast(L.tow(e.fee), "gold"), 1500); }
    if ((c === "none" || c === "fake") && ctx.time - hit < 6) { const n = R.wants(S.others | 0, wallet.coins); if (n > 0 && wallet.spend(n)) { S.others = (S.others | 0) + 1; saveSoon(); emit("insure:other", { n }); setTimeout(() => { H.toast(L.otherToast(n), "red"); try { if (ctx.foot && ctx.foot.obj && ctx.foot.say) ctx.foot.say(ctx.foot.obj, `"${pick(L.other)}"`, 3.4); } catch (x) { /* she's off already */ } }, 1500); } }
});
/** Bumper to Bumper: what a dent costs HER (Nebech pays the rest at the counter). */
export const dent = p => (covers("car") ? p - R.covered("dent", p) : p);
export const dentPaid = n => { if (covers("car")) paid("car", n, "dent"); };

// ── letters ──
export const letter = (msg, from = L.nebech, emoji = "☂️", color = "#00897B") => { try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ thread: from === "IMA" ? undefined : from, from, msg, emoji, color, need: true }); } catch (e) { console.warn("[insure] letter", e); } note("letter", { from, msg }); };
const ima = msg => letter(msg, "IMA", "👩‍🍳", "#AD1457"), superSays = msg => letter(msg, "The super", "🔧", "#5D4037");

// ── a day she played ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) {
    if (S.day === d || holy()) return false; const first = S.day == null; S.day = d; if (first) { S.ima = S.days + R.N.ima.days; saveSoon(); return true; } S.days++;
    // Ima's policy
    if (!S.pol.car) {
        const left = S.ima - S.days; if (S.days === 1) ima(L.ima1); else if (left === R.N.ima.tell && S.told < 1) { S.told = 1; ima(L.imaSoon(left)); }
        else if (left < 0 && S.told < 2 && S.dealer < S.days) { if (wallet.coins < R.N.ima.poor) { S.ima = S.days + R.N.ima.more; S.told = 1; ima(L.imaPoor); } else { S.told = 2; ima(L.imaEnd); } }
    }
    // the weeks
    for (const [k, p] of Object.entries(S.pol)) {
        if (S.days < p.next) continue; const file = R.learn(S.file[k] || 0, p.week), n = R.weekly(base(k), file); if (k !== "car" && base(k) <= 0) { delete S.pol[k]; continue; }          // (sold: nothing left to insure)
        if (wallet.spend(n)) { if (n > p.price * 1.3 && n - p.price >= 10) letter(L.up(n, p.price)); S.file[k] = file; Object.assign(p, { next: S.days + R.WEEK, week: 0, price: n, late: 0 }); S.n.in = (S.n.in | 0) + n; note("week", { k, n }); }
        else if (++p.late >= 3) { stopPolicy(k); if (k === "car" && wallet.coins < R.N.ima.poor) { S.ima = S.days + R.N.ima.more; S.told = 1; ima(L.imaPoor); } else letter(L.lapse(k)); } else if (p.late === 1) letter(L.late(k, n));
    }
    for (const c of S.claims.filter(c => S.days - c.day >= R.N.claimDays)) settle(c, "auto");
    pipe(); saveSoon(); return true;
}
/** A home has a ceiling: a spot first (somebody says so), a pipe two played days later. At most one in a dozen days, never for somebody who couldn't carry it. */
function pipe() {
    const q = S.spot; if (q) { if (S.days - q.day < 2) return; S.spot = null; S.leakAt = S.days; const h = homes().find(x => x.id === q.id); if (!h) return; const n = R.leakCost(h.price, q.u); let bill = n;      /* (Nebech pays a share of what it cost HER, not of what she hadn't got) */ superSays(L.leak(h.a, n)); if (ctx.highlife && ctx.highlife.on && ctx.highlife.tab) ctx.highlife.tab(`A pipe at ${h.a}`, n); else { bill = Math.min(n, wallet.coins | 0); if (bill > 0) wallet.spend(bill); } emit("insure:leak", { id: h.id, n }); claim("home", L.leakWhat(h.a), bill); return; }
    const l = homes().filter(h => h.price > 0); if (!l.length || S.days - S.leakAt < R.N.leak.days || wallet.coins < R.N.leak.rich || !(roll("leak") < R.N.leak.p)) return; const h = pick(l); S.spot = { id: h.id, day: S.days, u: Math.random() }; superSays(L.spot(h.a));
}
let dayT = 0; hook("hud", dt => { if ((dayT += dt || 0) < 2) return; dayT = 0; if (live() && (ctx.state === "footRun" || ctx.state === "playing") && !ctx.paused) newDay(); });
// whoever sells her a car says it (and lends her a paper for a week)
on("shops:buy", e => { if (!e || e.kind !== "car" || !live()) return; S.dealer = S.days + R.N.dealer.days; saveSoon(); if (!S.pol.car && !S.toldDealer) { S.toldDealer = 1; letter(L.dealer(R.N.dealer.days), "The man who sold you the car", "🚗", "#EF6C00"); } });

// ── 📱 My stuff › Nebech Mutual ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGE); } catch (e) { console.warn("[insure] charge", e); }
    try { if (ctx.phone && ctx.phone.add) { let arm = ""; const T = L.row; ctx.phone.add({ kind: "owned", id: "nebech", order: 72, visible: () => live() && (!!S.spot || Object.keys(S.pol).length > 0 || S.claims.length > 0 || (card() === "none" && S.told >= 2) || (card() === "ima" && S.told >= 1)),
        row: () => { const k = Object.keys(S.pol), w = k.reduce((n, q) => n + S.pol[q].price, 0); return { icon: "☂️", color: "#00897B", title: T.title, sub: S.claims.length ? T.claims(S.claims.length) : k.length ? `${k.map(q => KIND[q].name.replace("My ", "")).join(", ")} · ${w} 💰 a week` : card() === "ima" ? T.ima(Math.max(0, S.ima - S.days)) : T.none, badge: S.claims.length || undefined }; },
        render: function page(el, api) {
            const again = () => page(el, api); let h = `<p class="lp-note">☂️ ${esc(L.row.where)}</p>`; if (!S.pol.car) h += `<p class="lp-fine">${esc(card() === "ima" ? T.ima(Math.max(0, S.ima - S.days)) : T.none)}</p>`;
            if (S.spot) { const q = homes().find(x => x.id === S.spot.id); if (q) h += `<button class="btn lp-row" data-super="1"><span class="lp-av">💧</span><span class="lp-tx"><b>${esc(SPOT.phone(q.a))}</b><small>${esc(SPOT.phoneSub(SPT.superPrice()))}</small></span></button>`; }
            for (const c of S.claims) h += `<button class="btn lp-row" data-half="${c.id}"><span class="lp-av">🧾</span><span class="lp-tx"><b>${esc(T.half(R.offer(c.n)))}</b><small>${esc(c.what)}. ${esc(T.argue)}</small></span></button>`;
            for (const [k, p] of Object.entries(S.pol)) h += `<button class="btn lp-row" data-stop="${k}"><span class="lp-av">${KIND[k].icon}</span><span class="lp-tx"><b>${esc(KIND[k].name)}: ${p.price} 💰 a week</b><small>${esc(arm === k ? T.sure : T.drop)}</small></span></button>`;
            el.innerHTML = h; el.querySelectorAll("[data-super]").forEach(b => b.addEventListener("click", () => { H.toast(SPT.sendSuper() ? SPOT.sent : SPOT.poor); again(); })); el.querySelectorAll("[data-half]").forEach(b => b.addEventListener("click", () => { const c = S.claims.find(q => q.id === +b.dataset.half); if (c) { H.toast(`+${settle(c, "offer")} 💰`, "gold"); again(); } })); el.querySelectorAll("[data-stop]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.stop; if (arm !== k) arm = k; else { arm = ""; stopPolicy(k); } again(); }));
        } }); } } catch (e) { console.warn("[insure] phone", e); }
});

ctx.insure = {
    get on() { return live(); }, spotIn: (rt, at) => SPT.spotIn(rt, at), card, covers, policy: k => S.pol[k] || null, claim, dent, dentPaid, sell, price, drawCard, stop,
    debug: { S, SWITCH, FORCE, LOG, R, newDay, settle, stopPolicy, offers, homes, base, letter, L },
};
