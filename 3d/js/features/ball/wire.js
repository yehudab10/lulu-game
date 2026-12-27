// features/ball/wire.js — the same ball on a friend's screen, 0 messages of its own: `d.x.bk` on the update she sends anyway =
//   [hoop, touches, mode (0 lies · 1 in my hands · 2 in the air · 3 the local has it), where / the six numbers, whose shot, game's count, the game, the local]
// The higher count wins (two at once: the smaller uid), so there is always one last word about the ball and one about the score. Whoever is
// at the hoop keeps saying the last word she knows, so a friend who walks up later has it too.
import { ctx } from "../../core/ctx.js";
import { G, ME, local, setGame, dribble, pose } from "./game.js";
import * as R from "./rules.js";
import * as K from "./look.js";

const SEEN = new Map(); let changed = true, sent = false, at = 0;
export const dirty = () => { changed = true; };
const party = () => { const P = ctx.party; return P && P.active && P.setX ? P : null; };
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = (v, m) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= m;
function pack() {
    const m = G.mode === "rest" ? 0 : G.mode === "air" ? 2 : G.by === "npc" ? 3 : 1, b = G.T.ball.position;
    // (in somebody else's hands: only she says so)
    const mode = m === 1 && G.by !== ME() ? 0 : m, q = mode === m ? G.q : G.q - 1;
    const d = mode === 2 ? G.l : [Math.round(b.x * 100) / 100, Math.round(b.z * 100) / 100], t = mode === 2 && G.fl && G.fl.tag ? [G.fl.tag.u || "", G.fl.tag.far ? 1 : 0] : 0;
    const N = G.npc, npc = N && G.g && G.g.k === 1 && G.g.h === ME() ? (o => { const l = local(o.position.x, o.position.z, {}), a = N.p.acting; return [Math.round(l.x * 20), Math.round(l.z * 20), Math.round((((o.rotation.y - G.site.rot) % 6.2832) + 6.2832) % 6.2832 * 100), Math.round(N.hopY * 100), a === "ballDribble" ? 1 : a === "ballLift" ? 2 : a === "ballGuard" ? 3 : 0]; })(N.p.obj) : 0;
    return [G.site.id, q, mode, d, t, G.gq, G.g || 0, npc];
}
export function clear() { SEEN.clear(); changed = true; const P = ctx.party; if (sent && P && P.setX) P.setX("bk", null); sent = false; }
function okGame(g) {
    if (!g || typeof g !== "object") return null; const uid = u => typeof u === "string" && u.length < 40;
    if (g.k === 21) { const n = Array.isArray(g.p) ? g.p.length : 0; if (n < 1 || n > 4 || !g.p.every(uid) || !["n", "s", "a"].every(k => Array.isArray(g[k]) && g[k].length === n) || !g.s.every(v => int(v, 0, 21)) || !g.a.every(v => int(v, 0, 9999)) || !int(g.i, 0, n - 1) || !int(g.w, -1, n - 1)) return null; return { k: 21, p: g.p.slice(), n: g.n.map(v => String(v).slice(0, 12)), s: g.s.slice(), a: g.a.slice(), i: g.i, ph: g.ph ? 1 : 0, w: g.w }; }
    if (g.k === 1) { if (!["perel", "gittel", "tzipi"].includes(g.who) || !uid(g.h) || !Array.isArray(g.s) || !int(g.s[0], 0, 9) || !int(g.s[1], 0, 9) || !int(g.w, -1, 1)) return null; return { k: 1, who: g.who, h: g.h, s: [g.s[0], g.s[1]], b: g.b ? 1 : 0, c: g.c ? 1 : 0, only: g.only === 0 || g.only === 1 ? g.only : null, told: 1, w: g.w }; }
    return null;
}
const of = uid => { const P = party(), p = P && P.peer(uid), a = p && p.x && p.x.bk; return Array.isArray(a) && G.site && a[0] === G.site.id && P.fresh(p, 6000) && int(a[1], 0, 1e7) && int(a[2], 0, 3) && int(a[5], 0, 1e7) ? a : null; };
/** The local as the friend who plays her says: [x·20, z·20, turn·100, hop·100, pose] | null */
export const npcOf = uid => { const a = of(uid), n = a && a[7]; return Array.isArray(n) && n.length === 5 && n.every(Number.isInteger) && Math.abs(n[0]) < 400 && Math.abs(n[1]) < 400 ? n : null; };
/** Where a friend stands on this screen (world) | null */
const _w = { x: 0, z: 0 };
export function walker(uid) { const P = party(), rc = P && P.remoteCar(uid); if (!rc || !rc.shown || !rc.foot) return null; _w.x = rc.x; _w.z = rc.z; return _w; }
function hear(uid, a) {
    const me = ME(), s = SEEN.get(uid) || {}; SEEN.set(uid, s);
    // the ball
    if (a[1] > G.q || (a[1] === G.q && uid < G.author && s.q !== a[1])) {
        const d = a[3], six = a[2] === 2; if (!Array.isArray(d) || (six ? d.length !== 6 || !d.every(v => num(v, 40)) : d.length !== 2 || !d.every(v => num(v, 40)))) return;
        if (G.sh && !G.sh.done && G.by === me && G.mode === "held") G.sh = null;
        G.q = a[1]; G.author = uid;
        if (six) { G.mode = "air"; G.by = ""; G.l = d.slice(); G.fl = R.flight(d); const t = Array.isArray(a[4]) ? a[4] : ["", 0]; G.fl.tag = { u: String(t[0]), far: t[1] ? 1 : 0, p: 0 }; }
        else if (a[2] === 0) { G.mode = "rest"; G.fl = null; G.by = ""; K.setBall(G.T, d[0], R.BALL.r, d[1], 0.016); }
        else { G.mode = "held"; G.fl = null; G.by = a[2] === 3 ? "npc" : uid; }
        changed = true;
    }
    s.q = a[1];
    // the game
    if (a[5] > G.gq || (a[5] === G.gq && uid < G.gAuthor && s.g !== a[5])) { const g = a[6] ? okGame(a[6]) : null; if (!a[6] || g) { G.gq = a[5]; G.gAuthor = uid; setGame(g); changed = true; } }
    s.g = a[5];
}
export function tick(dt) {
    const P = party(); if (!P) { if (sent) clear(); return; }
    at -= dt; if (at > 0 && !changed) { return; } at = 0.1;
    for (const uid of P.members()) if (uid !== P.uid) { const a = of(uid); if (a) hear(uid, a); }
    // whose hands: she's gone → the ball lies where she was; so does a game whose people all left
    if (G.mode === "held" && G.by !== ME() && G.by !== "npc") { const a = of(G.by); if (!a || (a[1] >= G.q && a[2] !== 1)) { G.lost = (G.lost || 0) + 0.1; if (G.lost > 2.5) { G.mode = "rest"; G.by = ""; G.q++; G.author = ME(); } } else G.lost = 0; }
    if (G.g && G.g.w < 0) { const g = G.g, who = g.k === 1 ? [g.h] : g.p.slice(); let gone = 0; for (const u of who) if (u !== ME() && !of(u)) { G.goneT = (G.goneT || 0) + 0.1; gone = 1; if (G.goneT > 6) { G.goneT = 0; if (g.k === 1) { G.g = null; if (G.by === "npc") { G.mode = "rest"; G.by = ""; G.q++; } } else { R.leave21(g, u); if (!g.p.length) G.g = null; } G.gq++; G.gAuthor = ME(); setGame(G.g); break; } } if (!gone) G.goneT = 0; }
    P.setX("bk", pack()); sent = true; changed = false;
}
/** A friend's dribble on this screen. */
export function drawHeld(dt) { const P = party(), rc = P && P.remoteCar(G.by), w = rc && rc.shown && rc.foot && rc.walker; if (!w) return; const p = PX.get(w) || {}; PX.set(w, p); const o = p.o || (p.o = { position: { x: 0, y: 0, z: 0 }, rotation: { y: 0 } }); o.position.x = rc.x; o.position.z = rc.z; o.position.y = rc.footY > 0.2 ? rc.footY : 0; o.rotation.y = rc.h; const f = p.f || (p.f = { obj: o, _bd: { u: 0 }, action: null, act: (n, d, l) => w.act(n, d, l) }); f.action = w.action; dribble(f, dt, Math.abs(rc.speed || 0), Math.hypot(rc.x - ctx.camera.position.x, rc.z - ctx.camera.position.z) > 25); p.w = w; }
const PX = new WeakMap();
export function tidy(w) { if (w) pose(w, null); }
