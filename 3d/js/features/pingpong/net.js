// features/pingpong/net.js — 👯 WITH FRIENDS, AND IN PUBLIC. Client only: a field on updates that go out anyway.
//   d.x.tt (her group) / d.tt (everybody in a public room) = [table, side, n, first, ball, s0, s1, by, vs, match]     (strangers get the first eight)
//     n  the last ball's number · ball  the nine whole numbers it flies by (rules.js › fromWire: the same flight on every screen) | 0 · by  whose it was · s0 / s1 the score
//     vs  the friend she plays ("" = whoever hangs around the table) · match  which game of theirs
// Each screen hits its own balls and says itself when it missed; a ball in the net or off the table is the same on both. The one at the near end keeps the match.
import { ctx } from "../../core/ctx.js";
import { friends } from "../together/where.js";
import { myRoom } from "../together/rooms.js";
import { fromWire } from "./rules.js";
import { PLAY } from "./play.js";

const O = { sent: "", t: 0, L: [], at: -1, gone: 0 };
const uidOf = () => (ctx.party && ctx.party.active ? ctx.party.uid : "");
export const nameOf = uid => { try { return (ctx.party && ctx.party.displayName && ctx.party.displayName(uid)) || "a friend"; } catch (e) { return "a friend"; } };
export function wireOf(G, open = false) { const M = G.M; if (!M || G.side < 0) return null; const S = M.shot || G.lastBall; if (M.shot) G.lastBall = M.shot; const w = [G.B.D.id, G.side, M.n, M.first, S && S.w ? S.w : 0, M.score[0], M.score[1], S ? S.by : 0]; if (!open) w.push(G.vs, G.mid); return w; }
export function publish(G) { const P = ctx.party; if (!P || !P.active || !P.setX) { O.sent = ""; return; } const w = G ? wireOf(G) : null, k = w ? JSON.stringify(w) : ""; if (k === O.sent) return; O.sent = k; try { P.setX("tt", w); } catch (e) { /* not connected */ } }
const int = v => Number.isInteger(v) && Math.abs(v) < 1e6;
function read(w, uid) { return Array.isArray(w) && w.length >= 8 && typeof w[0] === "string" && [1, 2, 3, 5, 6, 7].every(i => int(w[i])) && (w[4] === 0 || (Array.isArray(w[4]) && w[4].length === 9 && w[4].every(int))) ? { uid, id: w[0], side: w[1] ? 1 : 0, n: w[2], first: w[3] ? 1 : 0, w: w[4] || null, score: [w[5], w[6]], by: w[7] ? 1 : 0, vs: typeof w[8] === "string" ? w[8] : "", mid: int(w[9]) ? w[9] : 0 } : null; }
/** Everybody in this room who is at table `id`: friends first (she can play them), then strangers (to watch). */
function all() {
    const now = performance.now(); if (now - O.at < 40) return O.L; O.at = now; const L = [], P = ctx.party, R = myRoom();
    if (R && P && P.peer) for (const uid of friends()) { const p = P.peer(uid), x = p && p.x; if (!x || !P.fresh(p, 6000) || !Array.isArray(x.in) || x.in[0] !== R.id || String(x.in[1] || "") !== R.inst) continue; const q = read(x.tt, uid); if (q) L.push(q); }
    else if (ctx.mp && ctx.mp.roomPeers) for (const p of ctx.mp.roomPeers()) { const q = p.tt && read(p.tt, "mp:" + p.id); if (q) { q.far = true; L.push(q); } }
    return O.L = L;
}
export const at = id => all().filter(q => q.id === id && !q.far);
/** The game on table `id` as this screen should show it → { key, n, by, w, score, first, pair } | null */
export function feed(id) {
    const L = all().filter(q => q.id === id); if (!L.length) return null; const a = L.find(q => q.side === 0) || L[0], b = L.find(q => q !== a && q.vs === a.uid && a.vs === q.uid), q = b && b.n > a.n ? b : a, s = b && b.score[0] + b.score[1] > a.score[0] + a.score[1] ? b : a;
    return { key: a.uid + a.mid, n: q.n, by: q.by, w: q.w, score: s.score, first: a.first, pair: !!b };
}
/** Two at one table: G (her game) and the friend's, kept as one. */
export function pair(G) {
    O.t += 1; const me = uidOf(); if (!me) { if (G.vs) solo(G); return; } const L = at(G.B.D.id), M = G.M;
    if (!G.vs) { const q = L.find(q => q.side === 1 && q.vs === me); if (q && G.side === 0 && M.phase !== "rally") { G.vs = q.uid; G.mid++; G.guest = false; G.start(0); O.gone = 0; G.rt.bubble("You're on!", G.rt.lulu.obj, 1.8); } publish(G); return; }
    const q = L.find(q => q.uid === G.vs); if (!q) { if ((O.gone += 1) > 75) solo(G); return; } O.gone = 0;
    if (G.guest && q.vs === me && q.mid !== G.mid) { G.mid = q.mid; G.lastBall = null; G.start(q.first); publish(G); return; }
    if (q.vs !== me || q.mid !== G.mid || G.mid < 0) { publish(G); return; }
    // her ball
    if (q.n > M.n && q.by === 1 - G.side && q.w && !M.over) { M.n = q.n - 1; if (M.phase === "serve") M.rally = 0; M.rally++; M.best = Math.max(M.best, M.rally); M.fire(fromWire(q.by, G.t, q.w)); G.fired(); }
    // …or she says she missed
    const mine = M.score[0] + M.score[1], hers = q.score[0] + q.score[1]; if (hers > mine) { const side = q.score[0] > M.score[0] ? 0 : 1; if (hers === mine + 1) G.point(M.point(side, "miss")); else { M.score = q.score.slice(); M.phase = "serve"; M.shot = null; } }
    publish(G);
}
/** The friend has gone: whoever hangs around the table picks up the paddle again. */
function solo(G) { G.vs = ""; G.side = 0; G.guest = false; G.mid++; G.lastBall = null; O.gone = 0; G.start(0); publish(G); }
export const debug = { O, all, read };
export { PLAY };
