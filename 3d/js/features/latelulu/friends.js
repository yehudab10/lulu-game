// features/latelulu/friends.js — 👯 what a friend sees (DARK.md › one world, each her own story): Lou, in the raincoat, the cap and the mustache, on foot, exactly as crooked. OUT: `d.x.lt` = one small number on the
// snapshot she already sends (0 messages): how the mustache hangs, −9 … 9; nothing while she isn't gone. IN: the friend's own walker gets the same costume, taken off the moment the number stops.
import { ctx, on, hook } from "../../core/ctx.js";
import { wear } from "../broadway/onstage.js";
import { S, gone, live, COAT, cap, tash } from "./index.js";
import { SPEECH, EVENING } from "./data.js";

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

// ══ 🎤 A FRIEND AT THE EVENING: invited (👯 › Missions, or the hall's own door while it's on). They sit side by side over two plates of kugel, hear the same speeches at the same moment, and both have to keep a straight
// face. Whoever does covers for the other: Lou shouts something, the friend coughs, LOUDLY, and nobody noticed. A friend can only help, never spoil it; nothing is paid, and her own turn at being late is still hers.
// OUT (Lou): `d.x.le` = [which speech (−1 not yet), the six as small numbers] while she's in the hall · a friend who kept her face: one broadcast "ltk" [Lou, which].
export const EV = { guest: null, inst: null, sent: "", kept: new Set() };          // guest: { uid, name } whose evening she's visiting
const others = () => (party() ? (ctx.party.members() || []).map(m => m && (m.uid || m.id || m)).filter(u => u && u !== ctx.party.uid) : []), nameOf = u => { try { return ctx.party.displayName(u) || "your friend"; } catch (e) { return "your friend"; } };
/** [i, […]] or null: whatever else comes over the wire is no evening */
export const readEv = v => (Array.isArray(v) && Number.isInteger(v[0]) && v[0] >= -1 && v[0] <= 9 && Array.isArray(v[1]) && v[1].length > 0 && v[1].length <= 8 && v[1].every(k => Number.isInteger(k) && k >= 0 && k < SPEECH.length) && new Set(v[1]).size === v[1].length ? { i: v[0], list: v[1] } : null);
export function publish(i, list) { const v = list && party() ? [i, list] : null, key = JSON.stringify(v); if (key === EV.sent) return; EV.sent = key; EV.inst = v ? ctx.party.uid : EV.guest ? EV.guest.uid : null; if (i <= 0) EV.kept.clear(); try { ctx.party.setX("le", v); } catch (e) { /* not in a group */ } }
export const rowOf = uid => { try { const p = ctx.party.peer(uid); return p && p.x && (!ctx.party.fresh || ctx.party.fresh(p, 8000)) ? readEv(p.x.le) : null; } catch (e) { return null; } };
/** Friends whose evening is on right now */
/** Her line is gone, a moment ago: she isn't. */
export const blinks = uid => { try { const p = ctx.party.peer(uid); return !!p && !!p.left && performance.now() - p.leftAt < 8000; } catch (e) { return false; } };
export const evenings = () => (live() ? others().map(uid => (rowOf(uid) ? { uid, name: nameOf(uid) } : null)).filter(Boolean) : []);
export const come = o => { EV.guest = o; EV.inst = o.uid; }, leave = () => { EV.guest = null; EV.inst = null; };
/** She kept a straight face at speech i: Lou hears about it. */
export const keptFace = i => { if (EV.guest) try { ctx.party.broadcast("ltk", EV.guest.uid, i); } catch (e) { /* not connected */ } };
on("party:bc", ({ p, k, a }) => { if (k === "ltk" && p && Array.isArray(a) && party() && a[0] === ctx.party.uid && Number.isInteger(a[1]) && others().includes(p.uid)) EV.kept.add(a[1]); });
on("party:status", e => { if (e && e.want === false) { EV.sent = ""; ctx.party.setX("le", null); if (!EV.guest) EV.inst = null; } });
on("boot", () => {
    try { if (ctx.together && ctx.together.addShared) ctx.together.addShared(EVENING, () => (EV.inst == null ? null : String(EV.inst))); } catch (e) { console.warn("[late] shared", e); }
    try { if (ctx.group && ctx.group.invitable) ctx.group.invitable({ id: "late.evening", icon: "🎤", title: "An evening for Lulu", blurb: "Sit in the back with Lou. Don't laugh. There's kugel.", max: 4, canStart: () => (ctx.late.debug.street.tonight() ? (ctx.town && ctx.town.active && ctx.town.id === "midwood" ? "" : "The evening's at the Avenue M Ballroom in Midwood. Go there first.") : "Nobody's having an evening for you tonight."),
        start({ me, by }) { const st = ctx.late.debug.street; if (me === by) { if (ctx.state === "footRun") st.enter(EVENING, st.hall()); return; } const t0 = performance.now(), look = () => { if (rowOf(by) && ctx.state === "footRun") { come({ uid: by, name: nameOf(by) }); st.enter(EVENING, st.hall()); } else if (performance.now() - t0 < 25000) setTimeout(look, 300); }; look(); } }); } catch (e) { console.warn("[late] invite", e); }
});
ctx.late.debug.friends = { F, read, tick, EV, readEv, evenings, come, leave, rowOf };
