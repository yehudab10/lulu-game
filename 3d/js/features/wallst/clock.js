// features/wallst/clock.js — 💹 the market's day + THE BELL on the world's hour (online every friend shares the sky's clock,
// so everyone on the floor hears the same bell at the same moment: 0 messages), Shabbos / Yom Tov shut, and THE BOARD: what
// the floor shows — ctx.stocks's REAL tickers + prices (ci/stocks, C) when it's on; until then a seeded PRACTICE board
// (marked so — never invented numbers once C is on).
import { ctx } from "../../core/ctx.js";
import { worldNow, holyNow } from "../storefronts/hours.js";
import { MKT } from "./data.js";

/** The world's hour (0 … 24). */
export function hourNow() {
    if (MKT.force.hour != null) return MKT.force.hour;
    const d = worldNow();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
/** Shabbos / Yom Tov: the street rests (the doors say so). */
export function isShut() { return MKT.force.shut != null ? !!MKT.force.shut : holyNow(); }
/** ci/stocks may own the hours: its `open()` wins when it has one. */
function stocksOpen(h) { try { const S = ctx.stocks; if (S && S.on && typeof S.open === "function") { const v = S.open(); if (typeof v === "boolean") return v; if (v && typeof v.open === "boolean") return v.open; } } catch (e) { /* ours */ } return h >= MKT.open && h < MKT.close; }
/** THE BELL at hour T (default now): { open, ring: "open" | "close" | null, phase, inH (hours to the next bell) }. Pure on T. */
export function bell(T) {
    const h = T == null ? hourNow() : T, shut = isShut();
    const open = !shut && (T == null ? stocksOpen(h) : h >= MKT.open && h < MKT.close);
    let ring = null;
    if (!shut && h >= MKT.open && h < MKT.open + MKT.ring) ring = "open";
    else if (!shut && h >= MKT.close && h < MKT.close + MKT.ring) ring = "close";
    const phase = shut ? "shut" : h < MKT.lights[0] || h >= MKT.lights[1] ? "night" : h < MKT.open ? "pre" : h < MKT.close ? (h >= MKT.lunch[0] && h < MKT.lunch[1] ? "lunch" : "open") : "after";
    const nextAt = h < MKT.open ? MKT.open : h < MKT.close ? MKT.close : MKT.open + 24;
    return { open, ring, phase, h, inH: nextAt - h, next: nextAt === MKT.close ? "close" : "open" };
}
/** How busy the floor / the street is now (0 … 1), by the phase. */
export function busy(b = bell()) {
    return { shut: 0, night: 0, pre: 0.35, open: 1, lunch: 0.55, after: 0.25 }[b.phase] || 0;
}
export const inWords = hrs => { const m = Math.max(1, Math.round(hrs * 60)); return m < 60 ? `in ${m} min` : `in about ${Math.round(m / 60)} h`; };

// ── THE BOARD ──
const h01 = (s, i) => { let h = 2166136261; const str = s + ":" + i; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** The game's own companies (a PRACTICE board's names: ctx.corp's, else these). */
const PRACTICE = [["GOLDST", "Gold Star"], ["NEBECH", "Nebech Mutual"], ["SHTARK", "Shtark"], ["FELDST", "Feldstein"], ["KUMQAT", "Kumquat"], ["GLATTM", "Glatt Mahal"], ["KUGELA", "Kugel Air"]];
const num = v => (typeof v === "number" && isFinite(v) ? v : null);
/** ci/stocks's board (its contract, 3d/docs/next/ci-stocks.md: `board()` → { rows: [{ t, short, price, change (a fraction) }] }),
 *  else a list in another shape (tickers() + quote(t)) → [{ sym, name, price, chg (%) }] — only while ctx.stocks.on. */
function fromStocks() {
    const S = ctx.stocks;
    if (!S || !S.on) return null;
    const rows = [];
    try {
        const b = typeof S.board === "function" ? S.board() : null, list = b && Array.isArray(b.rows) ? b.rows : null;
        if (list) for (const r of list) { if (!r || num(r.price) == null) continue; rows.push({ sym: String(r.t || r.sym || "").toUpperCase().slice(0, 6), name: String(r.short || r.name || r.t || ""), price: r.price, chg: (num(r.change) || 0) * 100 }); }
        else if (typeof S.tickers === "function" && typeof S.quote === "function") for (const k of S.tickers()) { const q = S.quote(k.t); if (q && num(q.price) != null) rows.push({ sym: String(k.t).toUpperCase().slice(0, 6), name: String(k.short || k.name || k.t), price: q.price, chg: (num(q.change) || 0) * 100 }); }
    } catch (e) { return null; }
    return rows.length ? rows : null;
}
/** THE BOARD now: { live (C's real prices), rows: [{ sym, name, price, chg (%) }], key (changes when anything shown does) }. */
export function board(T) {
    const real = fromStocks();
    if (real) return { live: true, rows: real.slice(0, 12), key: "L" + real.map(r => r.sym + r.price.toFixed(2) + r.chg.toFixed(1)).join() };
    // the PRACTICE board: seeded on the day + the half-hour, so it changes a little and is the same on every screen
    const h = T == null ? hourNow() : T, d = worldNow(), day = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), slot = Math.floor(h * 2);
    const rows = PRACTICE.map(([sym, name], i) => {
        const base = 10 + Math.round(h01(sym, 0) * 90), drift = (h01(sym, day) - 0.5) * 0.12, wob = (h01(sym, day * 48 + slot) - 0.5) * 0.04;
        const price = Math.max(1, base * (1 + drift + wob)), chg = (drift + wob) * 100;
        return { sym, name, price, chg };
    });
    return { live: false, rows, key: "P" + day + ":" + slot };
}
