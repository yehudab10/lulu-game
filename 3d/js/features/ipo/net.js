// features/ipo/net.js — 🔔 the relay's /stocks/* (server/stocks.mjs v2) for going public. Asleep until GET /stocks/config
// answers (an old relay / offline / WORLD.stocks off → nothing to do). A ?test page only talks to a relay it names (&mpurl=).
// Requests (the Free plan): config once a session (+ every 10 min while off); the board only while a board / 📱 is on screen
// (≤ 1 a minute, cached here too); `mine` on boot, every 10 minutes and after an action; writes only on her act.
import { ctx } from "../../core/ctx.js";
import { MP_URL } from "../multiplayer/net.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
export const NV = { on: false, cfg: null, probeAt: -1e9, board: [], boardAt: -1e9, mine: null, mineAt: -1e9, log: [] };
const now = () => performance.now() / 1000;
function base() {
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.mp && ctx.mp.online === false) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const me = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
const log = (ev, d = {}) => { NV.log.push(Object.assign({ at: Date.now(), ev }, d)); if (NV.log.length > 40) NV.log.shift(); };
async function req1(path, body) {
    const b = base();
    if (!b) throw new Error("off");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, me(), body)), signal: ctl && ctl.signal } : { cache: "no-store", signal: ctl && ctl.signal });
        return { st: r.status, j: await r.json().catch(() => null) };
    } finally { clearTimeout(tm); }
}
async function req(path, body) {
    const r = await req1(path, body);
    if (r.st === 429 && body) { await new Promise(res => setTimeout(res, 1600)); return req1(path, body); }   // (a moment too soon: once more)
    return r;
}
/** Is the market's relay up (and switched on)? */
export async function probe(force = false) {
    if (!force && (NV.on || now() - NV.probeAt < 600)) return NV.on;
    NV.probeAt = now();
    try { const r = await req("/stocks/config"); NV.on = r.st === 200 && r.j && !r.j.off && r.j.v >= 2; NV.cfg = NV.on ? r.j.cfg : null; }
    catch (e) { NV.on = false; }
    log("probe", { on: NV.on });
    return NV.on;
}
/** (A write whose answer got lost on the way is asked for again with the SAME number: the relay answers what it answered the first time and moves
 *  nothing twice. It was there, nobody asked: she had the shares and hadn't paid, or had sold them, or collected her money, and got nothing.) */
let rid = 0;
const write = async (path, body0) => {
    const body = Object.assign({ rid: "o" + Date.now().toString(36) + (++rid) }, body0), t0 = now(); let r = await write1(path, body);
    for (let k = 0; k < 3 && r.why === "offline" && now() - t0 < 20; k++) { await new Promise(res => setTimeout(res, 1500 * (k + 1))); r = await write1(path, body); }
    return r;
};
const write1 = async (path, body) => {
    if (!NV.on || !me()) return { ok: false, why: "off" };
    try { const r = await req(path, body); log(path, { st: r.st, why: r.j && r.j.why }); return r.j || { ok: false, why: r.st === 429 ? "rate" : "error" }; }
    catch (e) { return { ok: false, why: "offline" }; }
};
export async function board(force = false) {
    if (!NV.on) return NV.board;
    if (!force && now() - NV.boardAt < 60) return NV.board;
    NV.boardAt = now();
    try { const r = await req("/stocks/board"); if (r.st === 200 && r.j) NV.board = r.j.list || []; } catch (e) { /* keep the last */ }
    return NV.board;
}
export async function mine(force = false) {
    const m = me();
    if (!NV.on || !m) return NV.mine;
    if (!force && now() - NV.mineAt < 30) return NV.mine;
    NV.mineAt = now();
    try { const r = await req("/stocks/mine", {}); if (r.st === 200 && r.j) NV.mine = r.j; } catch (e) { /* keep */ }   // (her own: needs her secret)
    return NV.mine;
}
/** Her shops on the relay (playershops' /shops/hello — the relay's ids, not the save's). */
export async function shops() {
    if (!me()) return [];
    try { const r = await req("/shops/hello", {}); return (r.j && r.j.mine) || []; } catch (e) { return []; }
}
export const audit = ref => write("/stocks/audit", { ref });
export const list = body => write("/stocks/list", body);
export const move = (t, m, extra = {}) => write("/stocks/move", Object.assign({ t, m }, extra));
export const collect = () => write("/stocks/collect", {});
export const report = t => write("/stocks/report", { t });
export const order = (t, side, n) => write("/stocks/order", { t, side, n });
