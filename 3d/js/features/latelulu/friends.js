// features/latelulu/friends.js — 👯 what a friend sees (DARK.md › one world, each her own story): Lou, in the raincoat, the cap and the mustache, on foot, exactly as crooked. OUT: `d.x.lt` = one small number on the
// snapshot she already sends (0 messages): how the mustache hangs, −9 … 9; nothing while she isn't gone. IN: the friend's own walker gets the same costume, taken off the moment the number stops.
import { ctx, on, hook } from "../../core/ctx.js";
import { wear } from "../broadway/onstage.js";
import { S, gone, live, COAT, cap, tash } from "./index.js";

export const F = { on: new Map(), last: null, t: 0 };
const party = () => !!(ctx.party && ctx.party.active);
/** −9 … 9 or null: anything else is nobody in a mustache */
export const read = v => (Number.isInteger(v) && v >= -9 && v <= 9 ? v : null);
const off = p => { const f = F.on.get(p); F.on.delete(p); if (f) try { f.f(); } catch (e) { /* they left */ } }, clear = () => { for (const p of [...F.on.keys()]) off(p); };
export function tick() {
    if (!party() || !live()) { if (F.on.size) clear(); F.last = null; return; }
    const mine = gone() ? Math.round(S.tash * 9) : null; if (mine !== F.last) { F.last = mine; try { ctx.party.setX("lt", mine); } catch (e) { /* not in a group any more */ } }
    const seen = new Set(); let L = []; try { L = ctx.party.members() || []; } catch (e) { L = []; }
    for (const m of L) { const uid = m && (m.uid || m.id || m); if (!uid || uid === ctx.party.uid) continue; const pr = ctx.party.peer(uid), v = pr && pr.x ? read(pr.x.lt) : null, rc = v == null ? null : ctx.party.remoteCar(uid), p = rc && rc.shown && rc.foot && rc.walker; if (!p || !p.limbs || !p.limbs.Body) continue; seen.add(p); const w = F.on.get(p); if (w && w.v === v) continue; if (w) off(p); try { const l = [wear(p, COAT), cap(p), tash(p, v / 9)]; F.on.set(p, { v, f: () => l.forEach(f => f()) }); } catch (e) { F.on.set(p, { v, f: () => { } }); } }
    for (const p of [...F.on.keys()]) if (!seen.has(p)) off(p);
}
hook("tick", dt => { if ((F.t += dt || 0) < 0.4) return; F.t = 0; if (party() || F.on.size) tick(); });
for (const e of ["title", "run:start"]) on(e, clear);
ctx.late.debug.friends = { F, read, tick };
