// features/drlulu/bench.js — 👀 A FRIEND WHO'S IN THE CLINIC SEES WHO ELSE IS: the doctor's bench, and whoever is in the chair with their face changing under her hands. (A stranger isn't in there: the door is locked
// for whoever has no key and wasn't asked.) A customer is a number (people.js), so three numbers and twenty letters are the whole waiting room:
//   d.x.dlb = [the bench: up to three numbers, who's in the chair (−1 nobody), the face's 20 letters, eyebrow rows]     only while a friend is inside
import { ctx, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { CUR, ROOM } from "../evil/room.js";
import { blank, pack, unpack, N } from "./clay.js";
import { customer } from "./people.js";
import { CH } from "./chair.js";

const P = () => ctx.party, RE = /^[0-9a-zA-Z]{20}$/, id = v => Number.isInteger(v) && v >= 0 && v < 1e6;
export const B = { t: 0, sent: "" };
const x = u => { try { const p = P().peer(u); return p && P().fresh(p, 8000) && P().members().includes(u) ? p.x || null : null; } catch (e) { return null; } };
/** Is this what a doctor could have sent? (Nothing from outside is trusted.) → { wait, who, f, rows } | null */
export const read = a => (Array.isArray(a) && a.length === 4 && Array.isArray(a[0]) && a[0].length <= 3 && a[0].every(id) && (a[1] === -1 || id(a[1])) && typeof a[2] === "string" && RE.test(a[2]) && a[3] >= 1 && a[3] <= 4 ? { wait: a[0], who: a[1], f: a[2], rows: a[3] | 0 } : null);
const guestIn = () => P().members().some(u => { const q = u !== P().uid && x(u), a = q && q.in; return Array.isArray(a) && a[0] === ROOM && a[1] === "clinic:" + P().uid; });
function put(v) { const s = JSON.stringify(v); if (s === B.sent) return; B.sent = s; try { P().setX("dlb", v); } catch (e) { /* left */ } }
hook("hud", dt => {
    if ((B.t -= dt || 0.016) > 0) return; B.t = 0.15; if (!P() || !P().active || !ctx.group || !ctx.group.roaming) { B.sent = ""; return; }
    const rt = ctx.state === "interior" && CUR.id === "faces" && !CUR.visit ? current() : null, d = rt && rt.def.id === ROOM ? rt.data : null; if (!d || !d.bench || !guestIn()) { if (B.sent && B.sent !== "null") put(null); return; }
    const w = d.now; put([d.bench.map(b => b.w).filter(v => id(v) && v !== w).slice(0, 3), id(w) ? w : -1, d.clay && id(w) ? pack(d.clay.f) : d.last && id(w) ? d.last : pack(blank()), d.clay ? Math.max(1, Math.min(4, d.nowRows | 0 || 1)) : 1]);
});
/** The visitor's room, every frame. T: the bench's own functions (index.js: sitBench, put, take, goTo). */
export function watch(rt, uid, T) {
    const d = rt.data, y = x(uid), q = y && read(y.dlb), W = d.seen || (d.seen = { q: null, who: -1, f: blank() }); if (!q) return;
    if (d.key !== q.wait.join()) { d.r.wait = q.wait.slice(); T.sitBench(rt); }
    if (W.who !== q.who) { if (W.q) { const w = W.q; W.q = null; w.p.obj.position.set(CH.x + 0.1, 0, CH.z - 0.75); T.goTo(rt, w, [[-0.6, -1.7], [0, -3.4]], 1.7).then(() => T.take(rt, w)); } W.who = q.who; if (q.who >= 0) { const c = customer(q.who); W.f = c.base.slice(); W.q = T.put(rt, "seen" + q.who, c, { x: CH.x, y: CH.y, z: CH.z, ry: Math.PI }, true); } }
    if (W.q) { const f = unpack(q.f); let m = 0; if (q.f !== pack(blank())) for (let j = 0; j < N; j++) { const e = (f[j] - W.f[j]) * 0.15; W.f[j] += e; m += Math.abs(e); } if (m > 0.001) W.q.clay.set(W.f, q.rows); }
}
export const taken = rt => !!(rt.data.seen && rt.data.seen.q);
