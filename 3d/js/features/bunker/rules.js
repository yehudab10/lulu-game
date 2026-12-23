// features/bunker/rules.js — what a bunker is, as numbers and flags. Pure: node runs it (scripts/tests3d/bunkerrules.js).
import { PARTS, PART, PRICE } from "./data.js";

export const blank = () => ({ v: 1, own: "", plot: 0, at: 0, parts: [], seen: [], pf: "", drip: false, bulb: true, met: 0, visits: 0, films: 0, scope: 0, cans: 0, best: 0, ima: false, spent: 0 });
/** A save from anywhere → one this version can use. */
export function clean(s) {
    const b = blank(); if (!s || typeof s !== "object") return b;
    for (const k in b) if (typeof s[k] !== typeof b[k] || Array.isArray(s[k]) !== Array.isArray(b[k])) s[k] = b[k];
    s.parts = [...new Set(s.parts)].filter(id => PART[id]); s.seen = s.seen.filter(id => s.parts.includes(id));
    if (!["", "new", "used"].includes(s.own)) s.own = ""; if (!["", "in", "stays", "paid", "out", "home"].includes(s.pf)) s.pf = "";
    for (const k of ["plot", "at", "met", "visits", "films", "scope", "cans", "best", "spent"]) if (!Number.isFinite(s[k]) || s[k] < 0) s[k] = 0;
    return s;
}
/** Buy the hole. how: "new" (Mendy, plot 4) | "used" (Zalmen, plot 3: it drips, and somebody is in it). → coins, or -1: she has one / can't pay */
export function dig(s, how, purse) {
    const n = how === "used" ? PRICE.used : PRICE.hatch; if (s.own || purse < n) return -1;
    s.own = how; s.plot = how === "used" ? 3 : 4; s.drip = how === "used"; s.pf = how === "used" ? "in" : ""; s.spent += n; return n;
}
export const owns = (s, id) => s.parts.includes(id);
/** What there still is to dig on. */
export const left = s => PARTS.filter(p => !owns(s, p.id));
export function addPart(s, id, purse) {
    const p = PART[id]; if (!p || !s.own || owns(s, id) || purse < p.price) return -1;
    s.parts.push(id); s.spent += p.price; return p.price;
}
/** The man in the used one. how: "stays" · "paid" (she buys him out) · "out" (he leaves, with the bulb) · "real" (Mendy hears: she pays the difference, gets plot four). → coins or -1 */
export function pfeffer(s, how, purse) {
    if (s.pf !== "in") return -1;
    if (how === "stays") { s.pf = "stays"; return 0; }
    if (how === "out") { s.pf = "out"; s.bulb = false; return 0; }
    const n = how === "paid" ? PRICE.pfeffer : how === "real" ? PRICE.real : -1; if (n < 0 || purse < n) return -1;
    if (how === "paid") s.pf = "paid"; else { s.pf = "home"; s.own = "new"; s.plot = 4; s.drip = false; }
    s.spent += n; return n;
}
export function fixDrip(s, purse) { if (!s.drip || purse < PRICE.drip) return -1; s.drip = false; s.spent += PRICE.drip; return PRICE.drip; }
/** The most a bunker can cost her, everything in it. */
export const total = how => (how === "used" ? PRICE.used + PRICE.drip : PRICE.hatch) + PARTS.reduce((n, p) => n + p.price, 0);
