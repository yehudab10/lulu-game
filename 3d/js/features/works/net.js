// features/works/net.js — 📐 the relay's /ideas/* (server/ideas.mjs): one list of what stands, for everybody. Asleep until
// /ideas/config says it's on (an old relay, WORLD.ideas 0, offline, Dina: her own town's rides, as before). A ?test page only
// talks to a relay it names (&mpurl=). Requests: config once a visit (every 10 min while off), hello once a visit, list walking
// into the town and every 60 s there (20 s while somebody else is near), a write when she does something. No text is sent.
import { ctx } from "../../core/ctx.js";
import { RULES } from "../bigidea/ideas.js";
import { MP_URL } from "../multiplayer/net.js";
import { LOTS } from "./lots.js";

const QS = new URLSearchParams(location.search), now = () => performance.now() / 1000;
export const N = { on: false, cfg: null, skew: 0, town: "", rows: new Map(), listAt: -1e9, probeAt: -1e9, helloAt: -1e9, named: true, loaded: false, n: 0 };
const base = () => { if ((ctx.TEST && !QS.get("mpurl")) || (ctx.G && ctx.G.mode === "dina") || (ctx.mp && ctx.mp.online === false)) return ""; return String(MP_URL || "").replace(/^ws/, "http"); };
const me = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function once(path, body) {
    const b = base(); if (!b) throw new Error("off"); N.n++;
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null, tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, me(), body)), signal: ctl && ctl.signal } : { cache: "no-store", signal: ctl && ctl.signal }), j = await r.json().catch(() => null);
        if (j && j.now) N.skew = j.now - Date.now(); if (r.status === 503) sleep(); return { st: r.status, j };
    } finally { clearTimeout(tm); }
}
function sleep() { N.on = false; N.loaded = false; N.rows = new Map(); }
/** A write → the relay's answer { ok, why?, … }; { ok: false, why: "off" } when it can't be reached (what she asked for may or may not have happened). */
export async function post(what, body = {}) {
    if (!N.on || !me()) return { ok: false, why: "off" }; if (what === "beat") body = Object.assign({ rules: RULES }, body);      // (which rules this phone plays by: a relay with others ends nothing by itself)
    try { let r = await once("/ideas/" + what, body); if (r.st === 429) { await new Promise(f => setTimeout(f, what === "start" ? 8200 : 900)); r = await once("/ideas/" + what, body); } if (r.st === 403) { N.named = false; return { ok: false, why: "name" }; } return r.st === 200 && r.j ? r.j : { ok: false, why: r.st === 429 ? "rate" : "off" }; } catch (e) { return { ok: false, why: "off" }; }
}
/** A write that costs her coins: when the line drops it's asked once more, and a call whose answer never came is remembered by the page. → the answer, with lost: true when an
 *  earlier one may have gone through (then "already", "early", "once" can mean: yes, that was you). */
const LOST = new Set();
export async function sure(what, body = {}) {
    const key = what + JSON.stringify(body); let a = await post(what, body);
    if (!a.ok && a.why === "off" && N.on) { LOST.add(key); await new Promise(f => setTimeout(f, 1200)); a = await post(what, body); }
    if (!a.ok && (a.why === "off" || a.why === "rate")) return a; const lost = LOST.delete(key); return lost ? Object.assign({}, a, { lost: true }) : a;
}
export async function probe() {
    N.probeAt = now(); if (!base() || !me()) { sleep(); return false; }
    try { const r = await once("/ideas/config"); N.on = r.st === 200 && !!(r.j && r.j.cfg) && !r.j.off; if (N.on) N.cfg = r.j.cfg; else sleep(); } catch (e) { sleep(); } return N.on;
}
/** The rows of a town → true when there's a fresh list. */
export async function list(town) {
    N.listAt = now(); if (!N.on) return false;
    try { const w = me(), r = await once(`/ideas/list?town=${encodeURIComponent(town)}${w ? "&pid=" + w.pid : ""}`); if (r.st !== 200 || !r.j || !Array.isArray(r.j.list)) return false; N.rows = new Map(r.j.list.slice(0, 200).filter(x => x && typeof x.id === "string").map(x => [x.id, x])); N.town = town; N.loaded = true; return true; } catch (e) { return false; }
}
/** The rows of another town, only read (features/bigidea's laws: this file's own list stays Coney Island's) → [rows] | null */
export async function rowsOf(town) {
    if (!N.on) return null;
    try { const w = me(), r = await once(`/ideas/list?town=${encodeURIComponent(town)}${w ? "&pid=" + w.pid : ""}`); return r.st === 200 && r.j && Array.isArray(r.j.list) ? r.j.list.slice(0, 200).filter(x => x && typeof x.id === "string") : null; } catch (e) { return null; }
}
/** → { mine: [rows], gone: [{ id, why }] } | null */
export async function hello() { N.helloAt = now(); const r = await post("hello"); if (r.ok) N.named = true; return r.ok ? { mine: r.mine || [], gone: r.gone || [] } : null; }
/** Does the relay we talk to have this lot? (No relay: every lot is there.) */
export const knows = lot => !N.on || !N.cfg || (Array.isArray(N.cfg.lots) ? N.cfg.lots.includes(lot) : !LOTS[lot].late);
export const due = near => now() - N.listAt > (near ? 20 : 60), wake = () => !N.on && now() - N.probeAt > 600, greet = () => now() - N.helloAt > 3000;
/** One row came back from a write: everybody's list has it at once here. */
export const put = row => { if (row && row.id) N.rows.set(row.id, row); };
