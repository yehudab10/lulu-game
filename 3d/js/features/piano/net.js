// features/piano/net.js — 👯 FRIENDS AT THE PIANO. Client only: a field on the group's own update (d.x.pn), nothing more is sent.
//   d.x.pn = [piano, side, seq, t0, notes, tune, start, hit, due]
//     piano  which one in the room      side   0 the melody's end of the bench · 1 the low end
//     seq    how many notes she has played before the ones in `notes`   t0   when the first of them sounded (the group's clock, ms)
//     tune   the tune on the stand ("" = free playing)   start   the group's clock when it begins / began (two at one piano) or 0
//     hit / due   her notes so far in it: a miss is heard as a hole in her part
// A friend's keys sound here LAG after they were pressed, in the same rhythm. In a tune for two each screen plays the friend's part on time by itself
// (nobody waits for the network) and leaves out what she missed.
import { ctx } from "../../core/ctx.js";
import { friends } from "../together/where.js";
import { myRoom } from "../together/rooms.js";
import { pack, unpack, LOW } from "./rules.js";
import * as Y from "./synth.js";

export const LAG = 380, KEEP = 3500;
export const N = { me: null, L: [], seq: 0, sent: "", heard: new Map(), press: new Map() };
export const clock = () => { try { return ctx.party && ctx.party.active ? ctx.party.clock() : performance.now(); } catch (e) { return performance.now(); } };
export const alone = () => !(ctx.party && ctx.party.active);
/** I sit at piano `id`, on `side` (null: I got up). */
export function sit(id, side) { N.me = id == null ? null : { id, side, tune: "", start: 0, hit: 0, due: 0 }; N.L.length = 0; if (id == null) publish(); }
export function played(m) { if (alone() || !N.me) return; N.L.push([m, clock()]); if (N.L.length > 28) { N.L.shift(); N.seq++; } }
export function publish() {
    const P = ctx.party; if (!P || !P.active || !P.setX) { N.sent = ""; return; }
    const me = N.me; let w = null;
    if (me) { const t = clock(); while (N.L.length && t - N.L[0][1] > KEEP) { N.L.shift(); N.seq++; } w = [me.id, me.side, N.seq, N.L.length ? Math.round(N.L[0][1]) : 0, pack(N.L), me.tune, Math.round(me.start), me.hit, me.due]; }
    const k = w ? JSON.stringify(w) : ""; if (k === N.sent) return; N.sent = k; try { P.setX("pn", w); } catch (e) { /* not connected */ }
}
/** The friends at a piano in this room: [{ uid, id, side, seq, t0, notes, tune, start, hit, due }] */
export function others() {
    const R = myRoom(), P = ctx.party, out = []; if (!R || !P || !P.peer) return out;
    for (const uid of friends()) {
        const p = P.peer(uid), x = p && p.x; if (!x || !P.fresh(p, 8000) || !Array.isArray(x.in) || x.in[0] !== R.id || String(x.in[1] || "") !== R.inst) continue;
        const w = x.pn; if (!Array.isArray(w) || w.length < 9 || typeof w[0] !== "string" || typeof w[4] !== "string" || ![1, 2, 3, 6, 7, 8].every(i => Number.isFinite(w[i]))) continue;
        out.push({ uid, id: w[0].slice(0, 24), side: w[1] ? 1 : 0, seq: w[2] | 0, t0: w[3], notes: w[4].slice(0, 90), tune: String(w[5] || "").slice(0, 16), start: w[6], hit: w[7] | 0, due: w[8] | 0 });
    }
    return out;
}
/** What friends play is heard here (every frame in a room with a piano). vol(q): how loud (how far) · mute: a uid whose part this screen plays by itself */
export function hear(vol, kindOf, mute = null) {
    const O = others(), t = clock(), seen = new Set();
    for (const q of O) {
        seen.add(q.uid); let h = N.heard.get(q.uid); const L = unpack(q.notes, q.t0), end = q.seq + L.length;
        if (!h) { h = { n: L.length ? end - L.filter(x => t - x[1] < 1200).length : end }; N.heard.set(q.uid, h); }
        for (let i = Math.max(h.n, q.seq); i < end; i++) { const [m, at] = L[i - q.seq], wait = (at + LAG - t) / 1000; h.n = i + 1; if (wait < -1.5 || wait > 4) continue; h.last = performance.now(); N.press.set(m, performance.now() + Math.max(0, wait) * 1000); if (mute === q.uid) continue; const kind = kindOf(q); if (kind === "guitar") Y.strum(m - LOW, { vol: vol(q), wait, len: 1.2 }); else Y.on(m, { vol: vol(q), kind, wait, len: 0.35 }); }
    }
    for (const u of N.heard.keys()) if (!seen.has(u)) N.heard.delete(u);
    return O;
}
