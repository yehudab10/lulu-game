// features/drlulu/mine.js — 🪞 HER OWN NEW FACE: Lulu wears one too (a friend made it: pal.js; or another story gives her one: ctx.drlulu.mine(face, { mins, rows })). It wears off by itself, the last part of it
// little by little, and everybody sees it: on her update  d.dm = [the twenty letters as they are now, eyebrow rows]  (in a 🎉 group d.x.dm), nobody else's face is ever sent or kept.
// Every Lulu on this screen is looked at twice a second: hers, her friends' and strangers' on foot, whoever is in the same room. Behind the wheel nobody has it on (a little figure in a car).
import { mateFigure } from "../together/rooms.js";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { eachGhost } from "../multiplayer/ghosts.js";
import { pack, unpack } from "./clay.js";
import { wear } from "./face.js";
import { S } from "./index.js";

export const MINS = 20, FADE = 0.25, RE = /^[0-9a-zA-Z]{20}$/;
export const M = { on: new Map(), t: 0, sent: "" };
const now = () => Date.now();
/** What's left of it: { f, rows } or null. */
export function mineNow() { const q = S.mine; if (!q || !RE.test(q.f || "")) return null; const left = (q.till - now()) / Math.max(1, q.ms); if (!(left > 0) || left > 1.01) { S.mine = null; saveSoon(); emit("drlulu:mine", { on: false }); return null; } const k = Math.min(1, left / FADE); return { f: unpack(q.f).map(v => Math.round(v * k * 20) / 20), rows: k < 0.5 ? 1 : q.rows }; }
/** Give Lulu a face (twenty numbers, letters, or null = her own again). → true */
export function mine(face, { mins = MINS, rows = 1 } = {}) { S.mine = face ? { f: typeof face === "string" ? face : pack(face), rows: Math.max(1, Math.min(4, rows | 0 || 1)), ms: mins * 60000, till: now() + mins * 60000 } : null; saveSoon(); M.t = 0; emit("drlulu:mine", { on: !!face }); return true; }
export const mineOk = d => Array.isArray(d) && d.length === 2 && typeof d[0] === "string" && RE.test(d[0]) && Number.isInteger(d[1]) && d[1] >= 1 && d[1] <= 4;
const wire = () => { const q = mineNow(); return q ? [pack(q.f), q.rows] : null; };
/** One Lulu wears it / has her own face again. */
function put(p, d) {
    if (!p || !p.obj) return; const have = M.on.get(p), k = d ? d.join("|") : ""; if (have ? have.k === k : !k) return; if (!k) { have.F.drop(); M.on.delete(p); return; }
    const f = unpack(d[0]); if (have) { have.F.set(f, d[1]); have.k = k; return; } if (p.doll && !p.doll.g) return; const F = wear(p, f, { rows: d[1] }); if (F) M.on.set(p, { F, k });
}
const personOf = o => (o && o.userData && o.userData.person) || null;
/** The Person anywhere under this object (a ghost, a friend's walker). */
const under = o => { let p = personOf(o); if (!p && o) o.traverse(q => { if (!p) p = personOf(q); }); return p; };
hook("hud", dt => {
    if ((M.t -= dt || 0.016) > 0) return; M.t = 0.5; const w = wire(), seen = new Set(), give = (p, d) => { if (p && !seen.has(p)) { seen.add(p); put(p, d); } };
    try {
        const rt = ctx.state === "interior" ? current() : null; if (rt && rt.lulu && !rt.data.clay) give(rt.lulu, w); if (ctx.foot && ctx.foot.obj) give(personOf(ctx.foot.obj), w);
        const P = ctx.party, of = u => { const q = P.peer(u); return q && q.x && P.fresh(q, 8000) && mineOk(q.x.dm) ? q.x.dm : null; };
        if (P && P.active) for (const u of P.members()) if (u !== P.uid) { const rc = P.remoteCar ? P.remoteCar(u) : null; if (rc && rc.walker) give(rc.walker.limbs ? rc.walker : under(rc.walker.obj), of(u)); }
        eachGhost((id, p, g) => { if (p.dm || M.on.size) { const q = g.obj && under(g.obj); if (q) give(q, p.dm || null); } });
        const T = ctx.together && ctx.together.mates ? ctx.together.mates() : null; if (T) for (const m of T) give(mateFigure(m.uid), m.dm || (P && P.active && !/^mp:/.test(m.uid) ? of(m.uid) : null));
    } catch (e) { if (M.fail !== String(e)) { M.fail = String(e); console.error("[drlulu] mine", e); } }
    for (const [p, q] of [...M.on]) { if (seen.has(p)) q.gone = 0; else if ((q.gone = (q.gone | 0) + 1) > 4) { q.F.drop(); M.on.delete(p); } }          // (a room she left, a friend who drove off)
    const P = ctx.party; if (!P || !P.active) { M.sent = ""; return; } const s = w ? w.join() : ""; if (s !== M.sent) { M.sent = s; try { P.setX("dm", w); } catch (e) { /* left */ } }
});
on("boot", () => mineNow());
Object.assign(ctx.drlulu, { mine, mineWire: wire, mineOk }); Object.defineProperty(ctx.drlulu, "myFace", { get: mineNow }); ctx.drlulu.debug.mine = M;
