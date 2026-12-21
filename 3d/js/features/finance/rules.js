// features/finance/rules.js — the PURE rules of 💹 finance (Node: scripts/tests3d/financerules.js). No ctx, no three.
import { CLIENTS, WHAT, SIZE } from "./data.js";

/** A seeded 0–1 hash of a string (the same on every screen). */
export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** A seeded RNG (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const dayKeyOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const dayIndex = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

const Q = { well: 2, okay: 1, bad: 0 }, QN = ["bad", "okay", "well"];
/** THE ORDER TICKET: how well WHAT × HOW MUCH suits this client → "well" | "okay" | "bad" (the worse of the two; asking the
 *  question that tells her what they NEED lifts an "okay" ticket to well only if both halves are at least okay — no: it
 *  never changes the fit, it just tells her). */
export function ticketQ(client, what, size) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    if (!c || !WHAT[what] || !SIZE[size]) return "bad";
    const a = Q[c.fit.what[what]] | 0, b = Q[c.fit.size[size]] | 0;
    return QN[Math.min(a, b)];
}
/** The best ticket for a client (tests + the examiner's own line). */
export function bestTicket(client) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    for (const w of Object.keys(WHAT)) for (const s of Object.keys(SIZE)) if (ticketQ(c, w, s) === "well") return { what: w, size: s };
    return null;
}
/** A ticket for a forced pick ("well" | "okay" | "bad") — tests. */
export function ticketFor(client, q) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    for (const w of Object.keys(WHAT)) for (const s of Object.keys(SIZE)) if (ticketQ(c, w, s) === q) return { what: w, size: s };
    return null;
}
/** Which client sits down for a call (the broker's calls are the clients: `call.id` = the client's id). */
export const clientOf = id => CLIENTS.find(c => c.id === id) || null;

/** The save (lulu3dSave.finance), cleaned: a broken key = blank. */
export function blank() { return { v: 1, tries: {}, n: {}, tickets: [] }; }
export function clean(s) {
    const b = blank();
    if (!s || typeof s !== "object") return b;
    const out = b;
    if (s.tries && typeof s.tries === "object") for (const [k, v] of Object.entries(s.tries)) if (typeof v === "string" && v.length < 20) out.tries[k] = v;
    if (s.n && typeof s.n === "object") for (const [k, v] of Object.entries(s.n)) if (Number.isFinite(v)) out.n[k] = Math.max(0, Math.min(1e9, Math.floor(v)));
    if (Array.isArray(s.tickets)) out.tickets = s.tickets.filter(t => t && typeof t === "object" && typeof t.c === "string").slice(-20)
        .map(t => ({ c: t.c.slice(0, 20), w: String(t.w || "").slice(0, 10), s: String(t.s || "").slice(0, 10), q: QN.includes(t.q) ? t.q : "bad", at: Number(t.at) || 0 }));
    return out;
}
