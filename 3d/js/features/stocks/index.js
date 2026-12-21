// ─────────────────────────────────────────────────────────────────────────
//  features/stocks — 📈 THE MARKET ITSELF (roadmap 74 (C) + 68, ci/stocks). Plan + THE API CONTRACT:
//  3d/docs/next/ci-stocks.md (ci/wallst builds the exchange + the brokerage room on it, ci/finance the careers + the
//  crooked side). Play money of the game's own made-up companies — no real company, exchange, ticker or price.
//
//   data.js   every name, line + number (the listings, the tape, fees, limits, caps, the broker)
//   rules.js  the maths, PURE (the shared tape, her world's events, fees, caps, hours) — Node test `stocksrules`
//
//   broker.js Mendy Gelbart's conversation (any room's rt, or core/dialog from 📱) · phone.js the 📱 row · hooks.js the
//             world's events → move() + the bell (stocks:open / stocks:close)
//
//  ctx.stocks = { on, account, accounts, tickers, quote, history, open, buy, sell, holdings, move, know, knows, trades, broker, board, debug }
//  Events: stocks:move · stocks:trade · stocks:open · stocks:close · stocks:account
//  THE SWITCH: data.js › SWITCH (OFF until the sim + the played test are green; `?stocks=1`). While OFF the readers still
//  answer with the right shapes and every writer says { ok: false, why: "off" }.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, emit } from "../../core/ctx.js";
import { store, saveNow, wallet, flushShared } from "../../core/save.js";
import { worldNow } from "../storefronts/hours.js";
import { SWITCH, LIST, INDEX, KEEP, FRESH, BROKER, TAPE, PRACTICE } from "./data.js";
import * as R from "./rules.js";
import * as D from "./data.js";
import * as B from "./broker.js";      // (these three read ctx.stocks only when called — after it exists)
import "./phone.js";
import "./hooks.js";

/** The save (lulu3dSave.stocks): ev { t: [{ at, pct, fade, why, src }] } (her world's jumps), marks [{ t, key, at, src }],
 *  tr (her tape), acct { real, practice }, pr { cash, h }, h (real holdings { t: { n, cost } }), px / pxp (her pressure a ticker, real / practice: { b: { x, at } (the offers she ate), s: { x, at } (the bids she hit) }), day { key, mv }. */
export const S = store("stocks", { ev: {}, marks: [], tr: [], acct: { real: false, practice: false }, pr: { cash: 0, h: {} }, h: {}, day: { key: "", mv: {} }, px: {}, pxp: {} });
const DBG = { T: null, FORCE: { open: null } };
const now = () => (DBG.T != null ? DBG.T : Date.now());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const live = () => SWITCH.on && !dina();
const evs = t => S.ev[t] || [];
const r2 = x => Math.round(x * 100) / 100;
const OFF = { ok: false, why: "off" };

function tickers() { return LIST.map(r => ({ t: r.t, co: r.co, name: r.name, short: r.short, what: r.what, mark: r.mark, color: r.color, sector: r.sector })); }
function sessionStart(T) { const d = new Date(T); d.setHours(0, 0, 0, 0); return d.getTime() + 9 * 3600e3; }
function mood(T) { const a = R.indexAt(T, INDEX.base), o = R.indexAt(Math.min(T, sessionStart(T)), INDEX.base), c = a / o - 1; return c > 0.002 ? "up" : c < -0.002 ? "down" : "flat"; }
function quote(t, T = now()) {
    const row = R.rowOf(t);
    if (!row) return null;
    const price = R.priceAt(row, T, evs(t)), open = R.priceAt(row, Math.min(T, sessionStart(T)), evs(t));
    const change = open ? r2((price / open - 1) * 1e4) / 1e4 : 0, sp = R.spreadOf(change), D = R.depthOf(t);
    return { t, price, open, change, mood: mood(T), bid: r2(price * (1 - sp) / R.impact(xOf(t, false, "sell", T), D)), ask: r2(price * (1 + sp) * R.impact(xOf(t, false, "buy", T), D)), at: T };
}
function history(t, n = 48, step = TAPE.TICK) {
    const row = R.rowOf(t), T = now();
    if (!row) return [];
    const out = [];
    for (let k = n - 1; k >= 0; k--) { const at = T - k * step; out.push({ at, price: R.priceAt(row, at, evs(t)) }); }
    return out;
}
function open(T) {
    if (!live()) return { open: false, why: "off", who: BROKER.name, line: BROKER.closed.off };
    if (DBG.FORCE.open != null) return { open: !!DBG.FORCE.open, why: DBG.FORCE.open ? "open" : "night", who: BROKER.name, line: DBG.FORCE.open ? "" : BROKER.closed.night };
    const d = T != null ? new Date(T) : worldNow(), day = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null;
    const r = R.hoursAt(d, day && day.shabbos ? "shabbos" : day && day.yomtov ? "yomtov" : null);
    return Object.assign(r, { who: BROKER.name, line: r.open ? "" : BROKER.closed[r.why] || BROKER.closed.night });
}
function dayKey(T = now()) { const d = new Date(T); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
/** Today's record of how much the WORLD's nudges moved each ticker (move()'s cap on other features — not on her). */
function today() { const k = dayKey(); if (S.day.key !== k) S.day = { key: k, mv: {} }; if (!S.day.mv) S.day.mv = {}; return S.day; }

/** THE ONE CHANNEL for another feature to change a price: a capped, logged jump. */
function move(t, pct, why = "", opts = {}) {
    if (!live()) return Object.assign({ pct: 0 }, OFF);
    if (!R.rowOf(t)) return { ok: false, pct: 0, why: "ticker" };
    const d = today(), used = d.mv[t] || 0, p = R.clampMove(pct, used, !!opts.self);
    if (!p) return { ok: false, pct: 0, why: "cap" };
    const at = now(), fade = p > 0 && opts.fade > 0 ? Math.min(+opts.fade, 30) : 0;
    const list = S.ev[t] || (S.ev[t] = []);
    list.push({ at, pct: r2(p * 1e4) / 1e4, fade, why: String(why).slice(0, 40), src: String(opts.src || "").slice(0, 16) });
    if (list.length > KEEP.events) list.splice(0, list.length - KEEP.events);
    d.mv[t] = used + Math.abs(p);
    saveNow();
    if (opts.self) know(t, "deed:" + why, at, opts.src);
    emit("stocks:move", { t, pct: p, why, src: opts.src || "", at, self: !!opts.self });
    return { ok: true, pct: p, why };
}
function know(t, key, at = now(), src = "") {
    const m = { t, key: String(key).slice(0, 40), at, src: String(src || "").slice(0, 16) };
    S.marks.push(m);
    if (S.marks.length > KEEP.marks) S.marks.splice(0, S.marks.length - KEEP.marks);
    return m;
}
const knows = (t, since = now() - FRESH) => S.marks.filter(m => (!t || m.t === t) && m.at >= since);
const trades = (since = 0) => S.tr.filter(x => x.at >= since);

// ── 🪙 trading (golden rule 5's market exception: real coins only with ctx.adult; practice shares otherwise) ──
const NO = (why, x = {}) => Object.assign({ ok: false, n: 0, price: 0, paid: 0, fee: 0, why }, x);
/** Open an account: practice (paper, PRACTICE.cash once) or real (coins — only with the 18+ switch). */
function account(practice = true) {
    if (!live()) return NO("off");
    if (!practice && !ctx.adult) return NO("adult");
    if (practice) { if (!S.acct.practice) { S.acct.practice = true; S.pr.cash = PRACTICE.cash; } }
    else S.acct.real = true;
    saveNow(); emit("stocks:account", { practice: !!practice });
    return { ok: true, why: "" };
}
function check(t, n, practice) {
    if (!live()) return "off";
    if (dina()) return "dina";
    if (!R.rowOf(t)) return "ticker";
    if (practice ? !S.acct.practice : !S.acct.real) return "account";
    if (!practice && !ctx.adult) return "adult";
    if (!open().open) return "closed";
    if (!(n >= 1 && n === Math.floor(n) && Number.isFinite(n))) return "size";
    return "";
}
/** Her pressure on a ticker (practice and real apart: paper never moves the price her coins get). */
const PX = practice => (practice ? (S.pxp || (S.pxp = {})) : (S.px || (S.px = {})));
const sideOf = (t, practice, side) => { const P = PX(practice)[t]; return P && P[side === "buy" ? "b" : "s"]; };
const xOf = (t, practice, side, T = now()) => R.pressure(sideOf(t, practice, side), T);
function record(t, side, n, price, fee, paid, practice, x) {
    const P = PX(practice)[t] || (PX(practice)[t] = {});
    const at = now(), knew = knows(t, at - FRESH).map(m => m.key);
    const tr = { id: (S.seq = (S.seq || 0) + 1), at, t, side, n, price, fee, paid, practice: !!practice, knew };
    S.tr.push(tr);
    if (S.tr.length > KEEP.trades) S.tr.splice(0, S.tr.length - KEEP.trades);
    P[side === "buy" ? "b" : "s"] = { x, at };
    saveNow();
    emit("stocks:trade", { t, side, n, price, fee, paid, practice: !!practice, size: r2(paid / R.depthOf(t)) });     // (size: the order against the ticker's depth — size draws eyes: ci/finance)
    return tr;
}
/** Fill n shares now: the price walks against her (depth), worse past the float. */
function filled(t, side, n, practice) { const q = quote(t); return R.fill(t, q.price, side, n, xOf(t, practice, side), q.change); }
function buy(t, n = 1, opts = {}) {
    const practice = !!opts.practice, why = check(t, n, practice);
    if (why) return NO(why);
    const f = filled(t, "buy", n, practice), H = practice ? S.pr.h : S.h, h = H[t] || { n: 0, cost: 0 };
    const out = { n, price: f.avg, paid: f.paid, fee: f.fee, deep: f.deep };
    if (practice ? S.pr.cash < f.paid : wallet.coins < f.paid) return NO("coins", out);
    if (opts.dry) return Object.assign({ ok: true, why: "dry" }, out);
    if (practice) S.pr.cash = r2(S.pr.cash - f.paid);
    else if (!wallet.spend(f.paid)) return NO("coins", out);
    H[t] = { n: h.n + n, cost: h.cost + f.paid };
    record(t, "buy", n, f.avg, f.fee, f.paid, practice, f.x);
    return Object.assign({ ok: true, why: "" }, out);
}
function sell(t, n = 1, opts = {}) {
    const practice = !!opts.practice, why = check(t, n, practice);
    if (why) return NO(why);
    const H = practice ? S.pr.h : S.h, h = H[t];
    if (!h || h.n < n) return NO("shares");
    const f = filled(t, "sell", n, practice), out = { n, price: f.avg, paid: f.paid, fee: f.fee, deep: f.deep };
    if (opts.dry) return Object.assign({ ok: true, why: "dry" }, out);
    const cost = Math.round(h.cost * n / h.n);
    if (h.n === n) delete H[t]; else H[t] = { n: h.n - n, cost: h.cost - cost };
    if (practice) S.pr.cash = r2(S.pr.cash + f.paid); else if (f.paid) { wallet.add(f.paid); flushShared(); }
    record(t, "sell", n, f.avg, f.fee, f.paid, practice, f.x);
    return Object.assign({ ok: true, why: "" }, out);
}
function holdings(practice = false) {
    const H = practice ? S.pr.h : S.h, rows = [];
    let value = 0, cost = 0;
    for (const [t, h] of Object.entries(H || {})) {
        if (!h || !h.n) continue;
        const q = quote(t);
        if (!q) continue;
        const v = r2(h.n * q.price * (1 - R.spreadOf(q.change)) / R.impact(xOf(t, practice, "sell"), R.depthOf(t)));
        rows.push({ t, n: h.n, cost: h.cost, value: v, change: q.change });
        value += v; cost += h.cost;
    }
    return Object.assign(practice ? { cash: S.pr.cash } : {}, { rows, value: r2(value), cost: r2(cost) });
}
function board(T = now()) {
    const o = open(T);
    const rows = LIST.map(r => { const q = quote(r.t, T); return { t: r.t, short: r.short, price: q.price, change: q.change, up: q.change >= 0, mark: r.mark, color: r.color }; });
    return { open: o.open, why: o.why, rows, index: R.indexAt(T, INDEX.base), line: o.line };
}

ctx.stocks = {
    get on() { return live(); },
    tickers, quote, history, open, buy, sell, holdings, move, know, knows, trades, board,
    account, accounts: () => ({ real: !!S.acct.real, practice: !!S.acct.practice }),
    broker: { desk: (rt, who) => B.desk(rt, who), phone: () => B.phone() },
    debug: { S, DBG, FORCE: DBG.FORCE, R, SWITCH, D, today },
};

