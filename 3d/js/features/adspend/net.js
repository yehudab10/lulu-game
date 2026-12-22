// features/adspend/net.js — the relay's /ads/* (server/ads.mjs): what players have on the screens, the same for everybody. Asleep until GET
// /ads/config answers (an old relay / offline / WORLD.ads off → her ad is up on her own phone only, and goes up for everybody once it answers).
// Requests (the Free plan): config once a session (+ every 10 min while off), the list only while she's near the square (≤ 1 in 5 min), a write
// only when she buys. A ?test page only talks to a relay it names (&mpurl=).
import { ctx } from "../../core/ctx.js";
import { MP_URL } from "../multiplayer/net.js";
import { decode } from "./rules.js";
import { TIERS } from "./data.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
export const NV = { on: false, probeAt: -1e9, list: [], listAt: -1e9, rev: 0, busy: false, log: [] };
const now = () => performance.now() / 1000;
const EVERY = 300, AGAIN = 600;
function base() {
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if ((ctx.G && ctx.G.mode === "dina") || (ctx.mp && ctx.mp.online === false)) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const me = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function req(path, body) {
    const b = base(); if (!b) throw new Error("off");
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try { const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, me(), body)), signal: ctl.signal } : { cache: "no-store", signal: ctl.signal }); return { st: r.status, j: await r.json().catch(() => null) }; }
    finally { clearTimeout(tm); }
}
async function probe() {
    if (NV.on || now() - NV.probeAt < AGAIN) return NV.on;
    NV.probeAt = now();
    try { const r = await req("/ads/config"); NV.on = r.st === 200 && !!r.j && !r.j.off && r.j.v >= 1; } catch (e) { NV.on = false; }
    return NV.on;
}
/** What the players have up (the relay's own check, and ours again: a code that isn't an ad never reaches a screen). Kept when the relay is gone: an ad runs out by itself. */
export async function pull(force = false) {
    if (NV.busy || (!force && now() - NV.listAt < EVERY)) return NV.list;
    NV.busy = true;
    try {
        if (!await probe()) return NV.list;
        NV.listAt = now();
        const r = await req("/ads/now");
        if (r.st === 200 && r.j && Array.isArray(r.j.list)) { NV.list = r.j.list.filter(b => b && typeof b.id === "string" && TIERS[b.tier] && decode(b.code) && b.until > b.at).map(b => ({ id: b.id, tier: b.tier, code: b.code, at: +b.at, until: +b.until })); NV.rev++; }
        else if (r.st === 503) { NV.on = false; NV.list = []; NV.rev++; }
    } catch (e) { NV.on = false; NV.probeAt = now(); } finally { NV.busy = false; }
    return NV.list;
}
/** Hers goes up for everybody. → { ok, id } | { ok: false, why } */
export async function put(ad) {
    if (!me() || !await probe()) return { ok: false, why: "off" };
    try { const r = await req("/ads/put", { tier: ad.tier, code: ad.code, until: ad.until, k: ad.id }); NV.log.push({ st: r.st, why: r.j && r.j.why }); if (NV.log.length > 20) NV.log.shift(); return r.j || { ok: false, why: r.st === 429 ? "rate" : "error" }; } catch (e) { NV.on = false; return { ok: false, why: "off" }; }
}
export async function down(ad) { if (!ad.srv || !NV.on) return; try { await req("/ads/down", { id: ad.srv }); } catch (e) { /* it runs out by itself */ } }
