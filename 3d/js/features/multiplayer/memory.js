// features/multiplayer — 🌍 THE RELAY'S CLAIMS + ROOM NOTES, the game's side (ONE SHARED WORLD steps 4 + 5; wire:
// MULTIPLAYER.md › Steps 4 + 5; server: server/world.mjs RoomWorld). Only while the relay's flags say so
// (ctx.worldClock.flags.claims / .memory = 1) and she's connected; otherwise every call answers null and the game keeps
// its own rules (golden rule 11 (d)).
//
//   ctx.mp.claim(k, op = "take" | "hold" | "drop", { d, ttl }) → Promise<{ ok, by, until } | null>   who's first
//   ctx.mp.note(k, d, ttl) / ctx.mp.unnote(k)                  → Promise<{ ok } | null>               what the room keeps
//   ctx.mp.claims() / ctx.mp.notes()                             the room's live ones: Map k → { by, d, until }
//   events: "mp:claim" { k, by, d, until, mine }  ·  "mp:note" { k, d, by, until, mine }  (also for each one in a hello)
//   ctx.mp.memKey(prefix, raw)                                   a key the relay takes (a-z0-9:_ ≤ 32): lowercased,
//                                                                anything else → "_", too long → a short hash
// Every c / m carries the page's secret `s` (one per page load, never shown) so she keeps her claims / notes across a
// reload or a room change.
import { ctx, emit } from "../../core/ctx.js";
import { MP, send } from "./net.js";

const ABC = "abcdefghijklmnopqrstuvwxyz0123456789";
const SECRET = Array.from({ length: 20 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join("");
export const MEM = { claims: new Map(), notes: new Map(), wait: new Map(), sent: 0 };
const KEY_RE = /^[a-z0-9:_]{1,32}$/;

const flagOn = k => !!(ctx.worldClock && ctx.worldClock.flags && ctx.worldClock.flags[k] === 1);
export const claimsOn = () => flagOn("claims") && MP.connected;
export const memoryOn = () => flagOn("memory") && MP.connected;

function hash36(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
/** A key the relay accepts: `prefix:raw` lowercased, other characters → "_", ≤ 32 (a long one keeps its start + a hash). */
export function memKey(prefix, raw) {
    let k = (String(prefix) + ":" + String(raw)).toLowerCase().replace(/[^a-z0-9:_]/g, "_");
    if (k.length > 32) k = k.slice(0, 24) + "_" + hash36(k).slice(0, 7);
    return KEY_RE.test(k) ? k : null;
}
export const validKey = k => typeof k === "string" && KEY_RE.test(k);

function ask(kind, k, msg) {
    if (!validKey(k)) return Promise.resolve(null);
    return new Promise(res => {
        const id = kind + k;
        const prev = MEM.wait.get(id);
        if (prev) prev(null);
        const timer = setTimeout(() => { if (MEM.wait.get(id) === done) MEM.wait.delete(id); res(null); }, 5000);
        const done = v => { clearTimeout(timer); res(v); };
        MEM.wait.set(id, done);
        send(Object.assign(msg, { s: SECRET }));
        MEM.sent++;
    });
}
/** Who's first: take / hold (renew) / drop a claim. ttl ≤ 60 s. Null when claims are off. */
export function claim(k, op = "take", o = {}) {
    if (!claimsOn() || !["take", "hold", "drop"].includes(op)) return Promise.resolve(null);
    const m = { t: "c", k, op };
    if (o.d && typeof o.d === "object") m.d = o.d;
    if (o.ttl) m.ttl = Math.max(1000, Math.min(60000, o.ttl | 0));
    return ask("c", k, m);
}
/** A note the room keeps (d ≤ 256 B, ttl ≤ 30 min). Null when memory is off. */
export function note(k, d, ttl = 600000) {
    if (!memoryOn() || !d || typeof d !== "object") return Promise.resolve(null);
    if (JSON.stringify(d).length > 256) return Promise.resolve(null);
    return ask("m", k, { t: "m", k, d, ttl: Math.max(5000, Math.min(1800000, ttl | 0)) });
}
export function unnote(k) { if (!memoryOn()) return Promise.resolve(null); return ask("m", k, { t: "m", k, x: 1 }); }

const mine = by => by != null && (by === MP.myId || String(by) === String(MP.myId));
function setClaim(k, by, d, until) {
    if (!validKey(k)) return;
    if (by == null) MEM.claims.delete(k); else MEM.claims.set(k, { by, d: d || null, until: until || 0 });
    emit("mp:claim", { k, by: by == null ? null : by, d: d || null, until: until || 0, mine: mine(by) });
}
function setNote(k, d, by, until) {
    if (!validKey(k)) return;
    if (d == null) MEM.notes.delete(k); else MEM.notes.set(k, { d, by, until: until || 0 });
    emit("mp:note", { k, d: d == null ? null : d, by, until: until || 0, mine: mine(by) });
}
/** net.js: a hello (a new room — its live claims + notes replace what we knew). */
export function memHello(msg) {
    const had = [...MEM.claims.keys()], hadN = [...MEM.notes.keys()];
    MEM.claims.clear(); MEM.notes.clear();
    for (const k of had) emit("mp:claim", { k, by: null, d: null, until: 0, mine: false, left: true });
    for (const k of hadN) emit("mp:note", { k, d: null, by: null, until: 0, mine: false, left: true });
    if (Array.isArray(msg.c)) for (const c of msg.c.slice(0, 128)) if (c) setClaim(c.k, c.by, c.d, c.until);
    if (Array.isArray(msg.m)) for (const n of msg.m.slice(0, 128)) if (n) setNote(n.k, n.d, n.by, n.until);
}
/** net.js: c / ca / m / ma from the relay. */
export function memIn(msg) {
    if (msg.t === "c") setClaim(msg.k, msg.by, msg.d, msg.until);
    else if (msg.t === "m") setNote(msg.k, msg.d, msg.by, msg.until);
    else if (msg.t === "ca" || msg.t === "ma") {
        const id = (msg.t === "ca" ? "c" : "m") + msg.k, w = MEM.wait.get(id);
        if (msg.t === "ca" && msg.ok) setClaim(msg.k, msg.op === "drop" ? null : msg.by, msg.d, msg.until);
        if (w) { MEM.wait.delete(id); w({ ok: !!msg.ok, by: msg.by == null ? null : msg.by, until: msg.until || 0 }); }
    }
}
export const memDebug = { MEM, SECRET_LEN: SECRET.length };
