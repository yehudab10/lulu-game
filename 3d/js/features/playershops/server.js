// features/playershops/server.js — 🏪 STAGE 2: the relay's /shops/* (server/shops.mjs; the owner approved it 2026-11-27).
// Only REAL players buy: a player's shop lives on the relay (who runs it, its shelf, the till, 👍), and another player
// who walks in buys with her own coins. Asleep until the relay answers GET /shops/config (an old relay / offline / the
// kill switch off → shops stay OPENING SOON, stage 1's behaviour). A ?test page only talks to a relay it names (&mpurl=).
//
// Requests (the free plan): /shops/config once a session (+ every 10 min while off); in a town, /shops/list on the way
// in and every 2 minutes; an owner: /shops/hello every 5 minutes out in the world (+ /shops/view of her own shops to see
// what sold, ≤ 4) and /shops/stock a few seconds after she changes a shelf; a buyer: /shops/view walking in, /shops/buy
// per purchase. Coins: the buyer pays on her phone AFTER the server said yes; the owner's till (85 %) comes to her
// phone through /shops/collect.
import { ctx, emit } from "../../core/ctx.js";
import { MP_URL } from "../multiplayer/net.js";

const QS = new URLSearchParams(location.search);
export const SV = { on: false, base: "", cfg: null, town: null, list: new Map(), probeAt: -1e9, listAt: -1e9, helloAt: -1e9, dirty: new Set(), pushAt: 0, log: [] };
const now = () => performance.now() / 1000;
function base() {
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.mp && ctx.mp.online === false) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const me = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
function log(ev, d = {}) { SV.log.push(Object.assign({ at: Date.now(), ev }, d)); if (SV.log.length > 40) SV.log.shift(); }
async function req(path, body) {
    const r = await req1(path, body);
    if (r.st === 429 && body) { await new Promise(res => setTimeout(res, 900)); return req1(path, body); }   // (a write a moment too soon: once more)
    return r;
}
async function req1(path, body) {
    const b = SV.base || base();
    if (!b) throw new Error("off");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, me(), body)), signal: ctl && ctl.signal } : { cache: "no-store", signal: ctl && ctl.signal });     // (a shelf / list read is never served from the browser cache)
        return { st: r.status, j: await r.json().catch(() => null) };
    } finally { clearTimeout(tm); }
}
// A buy / a collect whose answer got lost: did it go through? With a request number (relay: "rid: 1" in its config) the same question gets the
// same answer and moves nothing twice, so it's asked again: at once, and by the next press / the next round. An older relay would sell a second
// time: it's asked once, as ever. Kept by the page only (a tab opened twice must not be paid twice).
const OPEN = new Map(), OPEN_S = 540; let ridN = 0;
async function sure(path, body) {
    if (!(SV.cfg && SV.cfg.rid)) return req(path, body);
    const key = path + JSON.stringify(body), o = OPEN.get(key), rid = o && now() - o.at < OPEN_S ? o.rid : "s" + Date.now().toString(36) + (++ridN).toString(36) + Math.random().toString(36).slice(2, 8);
    if (!o || o.rid !== rid) OPEN.set(key, { rid, at: now() });
    for (let k = 0; ; k++) {
        try { const r = await req(path, Object.assign({ rid }, body)); if (r.j && r.st < 500) { if (r.st !== 429) OPEN.delete(key); return r; } if (k) return r; } catch (e) { if (k) throw e; }
        await new Promise(res => setTimeout(res, 1200));
    }
}
/** Is the shops relay up (and switched on)? */
export async function probe() {
    SV.probeAt = now();
    if (!base() || !me()) { SV.on = false; return false; }
    try {
        const r = await req("/shops/config");
        SV.on = r.st === 200 && !!(r.j && r.j.cfg) && !r.j.off;
        if (SV.on) { SV.base = base(); SV.cfg = r.j.cfg; emit("playershops:server", { on: true }); }
    } catch (e) { SV.on = false; }
    log("probe", { on: SV.on });
    return SV.on;
}
/** Other players' shops in `town` (sv: the relay's list) → Map id → { k, n, o, z, t } */
export async function list(town) {
    SV.listAt = now(); SV.town = town;
    try {
        const r = await req(`/shops/list?town=${encodeURIComponent(town)}`);
        if (r.st === 200 && r.j && Array.isArray(r.j.list)) {
            const next = new Map();
            for (const x of r.j.list.slice(0, 400)) if (x && typeof x.id === "string" && x.id.startsWith(town + ":")) next.set("shop:" + x.id, { k: x.k, n: String(x.n || "").slice(0, 24), o: String(x.o || "").slice(0, 24), z: !!x.z, t: x.t | 0, op: x.op == null ? true : !!x.op, at: !!x.at, c: !!x.c });
            SV.list = next;
            emit("playershops:list", { town, n: next.size });
        } else if (r.st === 503) SV.on = false;
    } catch (e) { /* offline: keep the last list */ }
    return SV.list;
}
const wire = id => String(id).replace(/^shop:/, "");
/** What the relay takes on a shelf: its spots + units a spot (a v1 relay: 24 × 4; v2: 36 × 6 — from /shops/config). Her
 *  shelf may hold more (shops2): what's past this isn't listed, and isn't counted as sold either. */
export const lim = () => ({ slots: (SV.cfg && SV.cfg.slots) | 0 || 24, per: (SV.cfg && SV.cfg.perSlot) | 0 || 4 });
const listed = (x, s) => { const L = lim(); return x && s < L.slots ? Math.min(L.per, x.n) : 0; };
/** Claim before the coins move. → { ok, why, o } (relay off: { ok: true, local: true }) */
export async function claim(id, kind, edictStruck) {
    if (!SV.on) return { ok: true, local: true };
    try {
        const r = await req("/shops/claim", { id: wire(id), kind, edictStruck: !!edictStruck });
        if (r.st === 200 && r.j) return r.j.ok || r.j.why === "mine" ? { ok: true } : { ok: false, why: r.j.why, o: r.j.o };
        return r.st === 429 ? { ok: false, why: "rate" } : { ok: true, local: true };
    } catch (e) { return { ok: true, local: true }; }
}
export async function release(id) { if (!SV.on) return; try { await req("/shops/release", { id: wire(id) }); } catch (e) { /* */ } }
/** What the relay was last told is on her shelves (id → [{ s, g, n }]): what's missing there now was SOLD, whatever she has moved about since.
 *  (Her whole shelf goes out after every change: sold units she hadn't heard about yet were back on it, and their coins in the till as well.) */
const told = new Map();
const tell = (id, list) => told.set(id, list.map(x => ({ s: x.s, g: x.g, n: x.n })));
function settle(id, sh, v) {
    let sold = 0;
    const was = told.get(id) || (SV.dirty.has(id) ? [] : sh.shelf.map((x, s) => ({ s, g: x && x.g, n: listed(x, s) })).filter(x => x.g && x.n > 0));
    for (const w of was) {
        const l = v.shelf.find(x => x.s === w.s && x.g === w.g); let d = w.n - (l ? l.n : 0);
        if (d <= 0) continue;
        sold += d;
        // (off that spot — or, if she has put it somewhere else by now, off wherever it is)
        for (const s of [w.s, ...sh.shelf.keys()]) { const x = sh.shelf[s]; if (!d || !x || x.g !== w.g) continue; const t = Math.min(d, x.n); x.n -= t; d -= t; if (x.n <= 0) sh.shelf[s] = null; }
        for (let k = sh.stock.length - 1; d > 0 && k >= 0; k--) { const x = sh.stock[k]; if (x.g !== w.g || x.ing) continue; const t = Math.min(d, x.n); x.n -= t; d -= t; if (x.n <= 0) sh.stock.splice(k, 1); }
    }
    tell(id, v.shelf);
    // 📦 a wholesale box that's gone from the relay was bought (the coins are in the till)
    if (Array.isArray(sh.ws) && Array.isArray(v.ws)) { const on = new Set(v.ws.map(b => b.s)); sh.ws = sh.ws.filter(b => on.has(b.s)); }
    SV.soldN = (SV.soldN || 0) + sold;
    return sold;
}
/** Before her shelf or her boxes go out: what has sold in the meantime comes off first. */
export async function settleNow(id, sh) { const v = SV.on ? await view(id) : null; if (v && v.ok) settle(id, sh, v); return !!(v && v.ok); }
/** Her shelf changed: send it a few seconds later (one request per change burst). */
export function dirty(id) { SV.dirty.add(id); SV.pushAt = now() + 4; }
export async function pushTick(S) {
    if (!SV.on || !SV.dirty.size || now() < SV.pushAt) return;
    const ids = [...SV.dirty]; SV.dirty.clear();
    for (const id of ids) {
        const sh = S.shops[id];
        if (!sh) continue;
        if (told.has(id)) await settleNow(id, sh);
        const shelf = sh.shelf.map((x, s) => (x && x.n > 0 && listed(x, s) > 0 ? { s, g: x.g, n: listed(x, s), p: x.price, st: x.stars || 0 } : null)).filter(Boolean);
        try { const r = await req("/shops/stock", { id: wire(id), shelf }); if (r.j && r.j.ok) tell(id, shelf); log("stock", { id, ok: !!(r.j && r.j.ok), why: r.j && r.j.why }); } catch (e) { SV.dirty.add(id); told.delete(id); }      // (did it get there or not? then nothing is taken for sold until the relay has said yes again)
    }
}
/** Now and then out in the world: say hello (her shops stay hers), see what sold, bring the till home. → { coins, sold } */
export async function hello(S) {
    SV.helloAt = now();
    if (!SV.on || !Object.keys(S.shops).length) { log("hello", { skip: !SV.on ? "off" : "no shops" }); return { coins: 0, sold: 0 }; }
    let coins = 0, sold = 0;
    try {
        const r = await req("/shops/hello", {});
        if (!(r.st === 200 && r.j)) { log("hello", { st: r.st, why: r.j && (r.j.why || r.j.error) }); return { coins: 0, sold: 0 }; }
        for (const id of Object.keys(S.shops)) {
            const v = await view(id);
            if (!v || !v.ok) continue;
            const sh = S.shops[id]; if (!sh) continue;
            settle(id, sh, v);
            sh.thumbs = v.shop.t | 0;
        }
        sold = SV.soldN || 0; SV.soldN = 0;
        if ((r.j.till > 0 || OPEN.has("/shops/collect{}")) && !SV.collecting) { SV.collecting = true; let c; try { c = await sure("/shops/collect", {}); } finally { SV.collecting = false; } coins = c.j && c.j.ok ? c.j.coins | 0 : 0; }
    } catch (e) { /* offline */ }
    log("hello", { coins, sold });
    return { coins, sold };
}
/** A shop's shelf on the relay. → { ok, shop, shelf: [{ s, g, n, p, st, so }], soldOut } | null */
export async function view(id) { try { const r = await req(`/shops/view?id=${encodeURIComponent(wire(id))}`); SV.lastView = { id, st: r.st, j: r.j }; return r.st === 200 ? r.j : null; } catch (e) { return null; } }
/** Buy one from spot `slot` at the price she saw. → { ok, why, g, st, p } */
export async function buy(id, slot, p, tip = 0, stranger = false) {
    if (!SV.on) return { ok: false, why: "off" };
    try {
        // (ci/freedom: stranger = she said yes to a new face's surcharge — the relay answered "new" with a `fee` before)
        const r = await sure("/shops/buy", stranger ? { id: wire(id), slot, p, tip, stranger: true } : { id: wire(id), slot, p, tip });
        SV.lastBuy = { st: r.st, j: r.j };
        return r.j || { ok: false, why: r.st === 429 ? "rate" : "error" };
    } catch (e) { return { ok: false, why: "offline" }; }
}
/** Stage 3: hire / let go of the clerk (she sells while the owner's away, for 10 % of each sale). */
export async function clerk(id, on) { if (!SV.on) return { ok: false, why: "off" }; try { const r = await req("/shops/clerk", { id: wire(id), on: !!on }); return r.j || { ok: false }; } catch (e) { return { ok: false, why: "offline" }; } }
/** Stage 3: she's at her own counter (a visitor can tip her) — pinged while she's inside her shop; off when she leaves. */
export async function counter(id, off = false) { if (!SV.on) return false; try { const r = await req("/shops/counter", { id: wire(id), off: !!off }); return !!(r.j && r.j.ok); } catch (e) { return false; } }
/** 📦 shops2 stage 4: her wholesale boxes (≤ 4: [{ s, g, n, p, st }]) → { ok, why } */
export async function wsell(id, list) { if (!SV.on || !(SV.cfg && SV.cfg.ws)) return { ok: false, why: "off" }; try { const r = await req("/shops/wsell", { id: wire(id), list }); return r.j || { ok: false }; } catch (e) {
    // (the answer got lost: did the list get there? A box on offer AND still in her back room was sold twice over, one taken back was gone)
    const v = await view(id), key = l => l.map(b => `${b.s}:${b.g}:${b.n}`).sort().join(); return v && v.ok && Array.isArray(v.ws) && key(v.ws) === key(list) ? { ok: true } : { ok: false, why: "offline" };
} }
/** 📦 buy a whole wholesale box from another's shop → { ok, why, g, n, st, p, total } */
export async function wbuy(id, slot, p) { if (!SV.on) return { ok: false, why: "off" }; try { const r = await sure("/shops/wbuy", { id: wire(id), slot, p }); return r.j || { ok: false, why: r.st === 429 ? "rate" : "error" }; } catch (e) { return { ok: false, why: "offline" }; } }
export async function thumb(id) { try { const r = await req("/shops/thumb", { id: wire(id) }); return !!(r.j && r.j.ok); } catch (e) { return false; } }
export async function report(id) { try { const r = await req("/shops/report", { id: wire(id) }); return !!(r.j && r.j.ok); } catch (e) { return false; } }
export async function rename(id, name) { try { const r = await req("/shops/name", { id: wire(id), name }); return r.j || { ok: false }; } catch (e) { return { ok: false, why: "offline" }; } }
export { now as svNow };
