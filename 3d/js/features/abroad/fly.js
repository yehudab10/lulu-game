// features/abroad/fly.js — 👯✈️ FLYING TOGETHER (the owner, 2026-12-27: "2 min boarding and seating … which would also allow friends to go together").
//
// Friends of one 🎉 group with a ticket for the same flight are on ONE plane: seats side by side, it pushes back when they all sit (or when the
// doors are shut on whoever isn't there), it's as far on every screen, it lands for all of them at once, and the group goes on over there
// (party/index.js › cross: a group's room is per side of the ocean). Each says where she is on the way in d.x.fl:
//   [flight k, 0 out | 1 back, step (0 on her way · 1 stamped, at the gate · 2 in the tube · 3 in her seat · 4 landed), seat (row·10 + place, −1 none yet), took off
//    (tenths of a second on the shared clock, 0 = not yet), asleep, business]
// Nothing here pays or costs anything; on her own none of it runs.
import { ctx } from "../../core/ctx.js";
import * as TK from "./tickets.js";
import { FLY } from "./data.js";

const G = { seat: -1, k: null, down: null, t0: 0, sleep: 0, inCabin: false, sent: "", mates: new Set(), matesK: null };
export { G as FLYING };
/** The group while it's out in the world (never a race, a lobby game). */
const P = () => { const p = ctx.party; return p && p.active && p.connected && p.activity && /^(roam|lobby)$/.test(p.activity.k) ? p : null; };
const row = p => { const a = p && !p.left && p.x && Array.isArray(p.x.fl) ? p.x.fl : null; return a && a.length >= 7 && a.every(Number.isFinite) ? a : null; };
/** My friends with a ticket for flight k: [{ uid, name, step, seat, t0 (s), sleep, biz }] */
export function pals(k, dir) {
    const p = P(), out = [];
    if (!p || k == null) return out;
    for (const uid of p.members()) {
        if (uid === p.uid) continue;
        const q = p.peer(uid), a = row(q);
        if (!a || a[0] !== k || a[1] !== (dir === "back" ? 1 : 0) || !p.fresh(q, FLY.quiet * 1000)) continue;
        out.push({ uid, name: p.displayName(uid), step: a[2], seat: a[3], t0: a[4] / 10, sleep: !!a[5], biz: !!a[6] });
    }
    return out;
}
const palsNow = () => { const st = TK.status(); return st.f ? pals(st.f.k, st.dir) : []; };
/** "Heshy", "Heshy and Dudu", "3 friends" */
export const names = l => (l.length > 2 ? `${l.length} friends` : l.map(x => x.name).join(" and "));
/** Her place on the plane (row·10 + place): the first one no friend in her class has, in the row of whoever was scanned first. Taken when her
 *  pass is scanned; two at once in the same one → the later uid moves. */
export function claim(st = TK.status()) {
    if (!st.f) return -1;
    if (G.k !== st.f.k) { G.k = st.f.k; G.seat = -1; }
    const biz = st.cls === "business", me = ctx.party && ctx.party.uid, mine = pals(st.f.k, st.dir).filter(q => q.biz === biz && q.seat >= 0);
    if (G.seat >= 0 && !(!G.inCabin && mine.some(q => q.seat === G.seat && (q.step > 2 || String(q.uid) < String(me))))) { TK.sitAt(G.seat); return G.seat; }
    const row = mine.length ? Math.floor(mine[0].seat / 10) : biz ? 1 : TK.rowOf(st.seat);
    let i = 0; while (mine.some(q => q.seat % 10 === i)) i++;
    G.seat = row * 10 + Math.min(9, i); TK.sitAt(G.seat); return G.seat;
}
/** Say where I am on the way (twice a second, and at once when something happens). */
export function publish() {
    const p = ctx.party; if (!p || !p.setX) return;
    const st = p.active ? TK.status() : null, on = st && st.f && !/^(none|open|missed)$/.test(st.phase);
    if (!on) { if (G.sent) { G.sent = ""; p.setX("fl", null); } if (!st || !st.f || G.k !== st.f.k) G.seat = -1; return; }
    if (G.k !== st.f.k) { G.k = st.f.k; G.seat = -1; G.t0 = 0; G.sleep = 0; }
    if (st.phase === "boarded" && !G.inCabin) claim(st);
    const step = G.inCabin ? 3 : st.phase === "boarded" ? (G.down === st.f.k ? 4 : 2) : st.phase === "passport" ? 1 : 0;
    const a = [st.f.k, st.dir === "back" ? 1 : 0, step, G.seat, Math.round(G.t0 * 10), G.sleep, st.cls === "business" ? 1 : 0], key = a.join();
    if (key !== G.sent) { G.sent = key; p.setX("fl", a); }
}
setInterval(() => { try { publish(); } catch (e) { /* the next one */ } }, 500);

// ── in the cabin ──
export function sit(k) { G.k = k; G.down = null; G.inCabin = true; G.t0 = 0; G.sleep = 0; G.mates.clear(); G.matesK = k; publish(); }
export function stand() { G.inCabin = false; G.down = G.matesK; G.t0 = 0; G.sleep = 0; }
/** Who the plane still waits for, `waited` s after she sat down: everybody on the way through the airport for FLY.wait, and whoever is
 *  stamped (or on standby at the gate) till the doors shut, in the tube till she's in her seat. */
export function missing(waited) {
    const st = TK.status(); if (!st.f) return [];
    return pals(st.f.k, st.dir).filter(q => q.step < 3 && (q.step === 2 ? st.left > -FLY.tube : q.step === 1 ? st.left > 0 : waited < FLY.wait && st.left > 0));
}
/** When did this plane take off (shared seconds)? The first of us who said so; null = it hasn't. `flight` = how long it's in the air. */
export function tookOff(flight) {
    const now = TK.nowS(); let t = G.t0 || 0;
    for (const q of palsNow()) if (q.step === 3) { G.mates.add(q.uid); if (q.t0 && now - q.t0 < flight - 6 && (!t || q.t0 < t)) t = q.t0; }
    if (t && t !== G.t0) { G.t0 = t; publish(); }
    return t || null;
}
export function takeOff() { if (!G.t0) { G.t0 = Math.round(TK.nowS() * 10) / 10; publish(); } }
export function nap(on = true) { G.sleep = on ? 1 : 0; publish(); }
/** The friends in their seats who are still awake. */
export const awake = () => palsNow().filter(q => q.step === 3 && !q.sleep);
/** She has landed: did somebody of the group fly with her? (then the group goes on on this side) */
export function landedTogether() {
    const p = ctx.party; if (!p || !p.active) return false;
    return G.mates.size > 0;
}
