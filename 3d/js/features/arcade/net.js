// features/arcade/net.js — 🕹️ FRIENDS IN THE ARCADE (stage 2). Client only, no relay change: it rides on the state every
// screen in a group already sends (features/party's snapshot extras — d.x.ar), and on features/together, which already draws
// the friends in the same room (d.x.in). Nobody is pulled into anything: a friend's game is just there on its machine — watch
// it, or ✋ CHALLENGE her at a two-player machine (she says yes by walking up to it and ✋).
//
//   d.x.ar = [cab, gid, score, detail, invite, accept, live, bests]
//     cab     the machine she's at ("" = none)            gid     her game's id (a new one each game)
//     score   her score so far                            detail  what happened, small: her throws (roller / hoops: 2–4
//                                                                 characters each — every screen replays them through the same
//                                                                 rules → the same balls, the same score), the claw's spot
//     invite  [uid, cab, seed, song] — she challenges uid at cab (one at a time)
//     accept  [uid, cab] — she said yes to uid's challenge
//     live    a head-to-head's live state: hockey [padX, padZ, puckX, puckZ, puckVX, puckVZ, seq, s0, s1] (× 1000) ·
//             race [prog, x, y, h, done, time] (× 10 / × 100) · dance [score, t, lit]
//     bests   [day, roller, hoops, bop, hockeyWins, raceBest (s × 10), dance] — the cabinets' daily boards
// Rates: nothing new is SENT — the group's update already goes out ≈ 7 a second in a shared room; this is a field on it.
import { ctx, emit } from "../../core/ctx.js";
import { friends, zoneOf, myZone } from "../together/where.js";
import { V } from "./room.js";

import { B36, u36, unpackThrow, unpackShot } from "./wire.js";
export const N = { sent: "", raw: new Map(), mine: null, inv: null, acc: null, live: null, bests: null, invites: new Map(), said: new Set(), go: new Map() };
const myUid = () => (ctx.party && ctx.party.active ? ctx.party.uid : "");
export const nameOf = uid => { try { return (ctx.party && ctx.party.displayName && ctx.party.displayName(uid)) || "a friend"; } catch (e) { return "a friend"; } };

/** My state for the group (index.js keeps N.mine current: { cab, gid, score, detail }). */
export function publish() {
    const P = ctx.party;
    if (!P || !P.active || !P.setX) { N.sent = ""; return; }
    const inRoom = ctx.state === "interior" && V.rt && !V.rt.disposed;
    const m = inRoom ? N.mine : null;
    const w = inRoom ? [m ? m.cab : "", m ? m.gid : "", m ? m.score | 0 : 0, m ? String(m.detail || "").slice(0, 240) : "", N.inv || 0, N.acc || 0, N.live || 0, N.bests || 0] : null;
    const key = w ? JSON.stringify(w) : "";
    if (key === N.sent) return;
    N.sent = key;
    try { P.setX("ar", w); } catch (e) { /* not connected */ }
}

/** The friends in the arcade with me: [{ uid, w: { cab, gid, score, detail, inv, acc, live, bests } }] */
export function peersHere() {
    const P = ctx.party, out = [];
    if (!P || !P.active || !P.peer) return out;
    for (const uid of friends()) {
        const p = P.peer(uid);
        if (!p || !P.fresh(p, 8000) || !p.x) continue;
        const a = p.x.in;
        if (!Array.isArray(a) || a[0] !== "arcade" || zoneOf(p) !== myZone()) continue;
        const raw = Array.isArray(p.x.ar) ? JSON.stringify(p.x.ar) : "";
        let c = N.raw.get(uid);
        if (!c || c.raw !== raw) { c = { raw, w: raw ? readWire(p.x.ar) : null }; N.raw.set(uid, c); }
        out.push({ uid, w: c.w });
    }
    return out;
}
function readWire(a) {
    if (!Array.isArray(a) || a.length < 8) return null;
    const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
    const arr = v => (Array.isArray(v) ? v.slice(0, 12) : null);
    return { cab: str(a[0], 16), gid: str(a[1], 12), score: Number.isFinite(a[2]) ? a[2] | 0 : 0, detail: str(a[3], 240), inv: arr(a[4]), acc: arr(a[5]), live: arr(a[6]), bests: arr(a[7]) };
}
/** The friend at machine `cab`, if any: { uid, w } */
export const friendAt = (cab, peers = peersHere()) => peers.find(q => q.w && q.w.cab === cab) || null;
/** A friend's challenge to ME, if one is waiting: { uid, cab, seed, song } */
export function challengeForMe(peers = peersHere()) {
    const me = myUid();
    for (const q of peers) if (q.w && q.w.inv && q.w.inv[0] === me) return { uid: q.uid, cab: q.w.inv[1], seed: q.w.inv[2] | 0, song: q.w.inv[3] | 0 };
    return null;
}
/** Has `uid` accepted MY challenge? */
export function acceptedBy(uid, peers = peersHere()) { const me = myUid(), q = peers.find(x => x.uid === uid); return !!(q && q.w && q.w.acc && q.w.acc[0] === me); }
/** Their live state (a head-to-head), or null. */
export function liveOf(uid, peers = peersHere()) { const q = peers.find(x => x.uid === uid); return q && q.w ? q.w.live : null; }

/** Every frame in the room: friends' games on their machines (replayed), their challenges (said once), their bests. */
export function sync(rt, hooks = {}) {
    if (!V.rt || V.rt.disposed) return;
    const peers = peersHere(), me = myUid();
    const busy = new Map();
    for (const q of peers) {
        const w = q.w;
        if (!w) continue;
        if (w.cab) busy.set(w.cab, q.uid);
        // a challenge for me: said once (Dovid calls it out — a line, no pop-up)
        if (w.inv && w.inv[0] === me) { const k = q.uid + ":" + w.inv[1]; if (!N.said.has(k)) { N.said.add(k); if (hooks.challenged) hooks.challenged(q.uid, w.inv[1]); } }
        if (w.bests && hooks.bests) hooks.bests(q.uid, w.bests);
        // replay what they do on their machine
        const m = w.cab && V.cabs[w.cab];
        if (!m || (N.mine && N.mine.cab === w.cab)) continue;
        try { replay(m, q.uid, w); } catch (e) { console.error("[arcade net] replay", e); }
    }
    // a machine a friend left: back to its own screen
    for (const id of Object.keys(V.cabs)) { const m = V.cabs[id]; if (m.peerUid && busy.get(id) !== m.peerUid) { endPeer(m); } }
    V.busy = busy;
}
function endPeer(m) {
    if (m.game && m.game.who === m.peerUid) { try { m.end(); } catch (e) { /* */ } }
    m.peerUid = null; m.peerGid = null; m.peerN = 0; m.peerScore = null;
}
function replay(m, uid, w) {
    const game = m.cab.game;
    if (m.peerUid !== uid || m.peerGid !== w.gid) { if (m.peerUid) endPeer(m); m.peerUid = uid; m.peerGid = w.gid; m.peerN = 0; if (w.gid && m.start && (game === "roller" || game === "hoops")) m.start(uid); }
    m.peerScore = w.score;
    if (!w.gid) return;
    if (game === "roller" && m.game && m.game.who === uid) {
        const n = Math.floor(w.detail.length / 2);
        while (m.peerN < n && m.tray.length) { const t = unpackThrow(w.detail.slice(m.peerN * 2, m.peerN * 2 + 2)); m.roll({ x0: 0, aim: t.aim, p: t.p }, uid); m.game.rolled++; m.peerN++; }
    } else if (game === "hoops" && m.game && m.game.who === uid) {
        const n = Math.floor(w.detail.length / 4);
        while (m.peerN < n && m.rack.length) { const s = unpackShot(w.detail.slice(m.peerN * 4, m.peerN * 4 + 4)); m.game.t = Math.max(m.game.t, s.at); m.shoot({ aim: s.aim, p: s.p }, uid, s.at); m.game.shots++; m.peerN++; }
    } else if (game === "claw" && w.detail.length >= 2 && m.state !== "drop") {
        const x = u36(B36.indexOf(w.detail[0]), -0.36, 0.36), z = u36(B36.indexOf(w.detail[1]), -0.36, 0.36);
        m.x += (x - m.x) * 0.3; m.z += (z - m.z) * 0.3; m.placeClaw();
        if (w.detail[2] === "d" && m.peerN === 0) { m.peerN = 1; m.x = x; m.z = z; m.drop(); }
    }
}
export const netDebug = { N, peersHere, readWire, challengeForMe, acceptedBy };
export { emit };
