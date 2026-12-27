// features/space/moon/shared-net.js: 📡 who is up there now. Everybody on the moon stands in one place room of the relay (moon-data.js › ZONE → "WTMOON"); what comes from there is read HERE and nowhere else, checked, and made into
// people who walk smoothly, 0.3 s behind the truth. Light on purpose (no part of the flight, no picture): Times Square imports this file alone.
//   here(dt)    she is up there herself: the players multiplayer/net.js hears already (one connection, nothing asked twice)
//   listen()    a screen down in the city: a join that only listens → { walkers() → [{ uid, name, x, y, z, yaw, act, colors }], n, close() }
import { ctx } from "../../../core/ctx.js";
import { MP_URL, allowed, strangerLabel } from "../../multiplayer/net.js";
import { Sub, baseOf, roomFor } from "../../multiplayer/place.js";
import { SKINS } from "../../../car.js";
import { GROUND, RING, SPOT, ZONE } from "./moon-data.js";
import { foot, wireIn } from "./shared-rules.js";

/** Seconds. (netDebug.clock: a picture that is stepped by hand) */
export const now = () => (netDebug.clock ? netDebug.clock() : performance.now() / 1000);
const LATE = 0.3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), HOME = new Set(["ladder", "down", "up"]), HEX = /^#[0-9a-fA-F]{6}$/;
export const ROOM = roomFor([ZONE, 0, 0, 0]);
const SHY = SPOT.pod.r + 1;

/** One of the others. What she says goes in (feed), where she is drawn comes out (step): from her own ship on the ring over to where she really is, and back to it at the end. */
export class Walker {
    constructor(uid) { this.uid = uid; this.B = []; this.off = null; this.x = this.z = this.y = this.yaw = 0; this.v = 0; this.slot = 15; this.act = "walk"; this.cloth = false; this.paint = 0; this.ox = this.oz = 0; this.px = this.pz = 0; this.new = true; this.out = false; this.name = "Rider"; this.nameAt = -9;
        this.colors = { hair: null, style: null, accent: "#F06292" }; this.em = { n: 0, g: 0, at: -9 }; this.heard = now(); this.since = now(); this.gone = false; this.inside = false; this.hide = false; this.up = 0; }
    /** w and f of an update (raw: nothing in it is trusted), st = when the relay had it (ms) or null */
    feed(w, f, st = null) {
        if (!Array.isArray(w) || w[0] !== ZONE || ![w[1], w[2], w[3]].every(Number.isFinite)) { this.gone = true; return; }
        const t = now(), i = wireIn(f), l = Math.hypot(w[1], w[2]), k = l > GROUND.edge ? GROUND.edge / l : 1; this.gone = false; this.heard = t;
        // (when it was said, on this clock: the relay's stamp, moved by the quickest way it ever took. So a late packet is a late packet and not a stumble)
        let at = t; if (Number.isFinite(st)) { const d = t - st / 1000; this.off = this.off == null || Math.abs(d - this.off) > 5 ? d : Math.min(this.off + 0.002, d); at = st / 1000 + this.off; }
        const B = this.B, last = B[B.length - 1]; if (last && at <= last.t) at = last.t + 0.001; const s = { t: at, x: w[1] * k, z: w[2] * k, y: i.air, yaw: wrap(w[3]), act: i.act }; if (last && at - last.t > 1.2 && Math.hypot(s.x - last.x, s.z - last.z) > 0.01) B.push(Object.assign({}, last, { t: at - 0.25 }));
        B.push(s); if (B.length > 14) B.shift(); this.slot = i.slot; this.cloth = i.cloth; this.paint = i.paint;
    }
    look(hair, style, sk) { const c = this.colors; c.hair = typeof hair === "string" && HEX.test(hair) ? hair : null; c.style = typeof style === "string" && /^[a-z]{1,12}$/.test(style) ? style : null; const S = typeof sk === "string" && Object.prototype.hasOwnProperty.call(SKINS, sk) ? SKINS[sk] : null; if (S && HEX.test(S.body)) c.accent = S.body; }
    say(g, n) { if (Number.isInteger(g) && g >= 0 && g < 8) this.em = { n, g, at: now() }; }
    /** Every frame. → true while there is somebody to draw */
    step(dt) {
        const B = this.B; if (!B.length) return false; const T = now() - LATE; let i = B.length - 1; while (i > 0 && B[i].t > T) i--; const a = B[i], b = B[Math.min(B.length - 1, i + 1)], u = a === b ? 0 : clamp((T - a.t) / Math.max(0.001, b.t - a.t), 0, 1);
        let x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, y = a.y + (b.y - a.y) * u, yaw = a.yaw + wrap(b.yaw - a.yaw) * u; const act = a.act, home = HOME.has(act) && this.slot < RING.n;
        if (home) { const F = foot(this.slot); x = F.x; z = F.z; yaw = F.yaw + Math.PI; y = 0; }
        if (this.new) { this.new = false; this.x = x; this.z = z; this.yaw = yaw; this.out = act === "down" || act === "ladder"; this.home = home; }
        // another place all at once (off the ladder, back to it, a refresh): she goes there on her feet
        if (this.home !== home || Math.hypot(x - this.px, z - this.pz) > 6) { this.home = home; this.ox = this.x - x; this.oz = this.z - z; } this.px = x; this.pz = z;
        const far = Math.hypot(this.ox, this.oz); if (far > 0) { const k = Math.max(0, 1 - Math.max(0.9, 3.3 - (this.v0 || 0)) * dt / far); this.ox *= k; this.oz *= k; if (far < 0.02) this.ox = this.oz = 0; }
        let X = x + this.ox, Z = z + this.oz; const l = Math.hypot(X, Z); if (l < SHY) { const q = SHY / Math.max(0.01, l); X = l < 0.01 ? SHY : X * q; Z *= q; } else if (l > GROUND.edge) { X *= GROUND.edge / l; Z *= GROUND.edge / l; }          // (round the ship in the middle, not through it)
        const w = (a, b) => (dt > 0 ? (a - b) / dt : 0), vx = w(X, this.x), vz = w(Z, this.z), v = Math.min(12, Math.hypot(vx, vz)); this.v += (v - this.v) * Math.min(1, dt * 8); this.v0 = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(0.05, b.t - a.t);
        if (far > 0.6 && v > 0.8) yaw = Math.atan2(vx, vz); this.yaw = wrap(this.yaw + wrap(yaw - this.yaw) * Math.min(1, dt * 9)); this.x = X; this.z = Z;
        // the ladder: down it when she has landed, up it when she goes; in her ship before and after
        this.out = act === "down" ? true : act === "ladder" ? this.out : false; const there = home && far < 0.3, climb = act === "ladder" && there ? 1 : 0;
        if (act === "down") this.up = 1.7; else if (climb && !this.out) this.up = Math.min(1.7, this.up + dt * 0.55); else this.up = Math.max(0, this.up - dt * 0.55);
        this.y = this.up > 0 ? this.up : y; this.inside = act === "down" || act === "up"; this.act = far > 0.6 && !this.inside ? "walk" : act; this.far = far; return true;
    }
    get row() { return { uid: this.uid, name: this.name, x: this.x, y: this.y, z: this.z, yaw: this.yaw, act: this.act, colors: this.colors, v: this.v, em: this.em }; }
}

const plain = s => String(s || "").replace(/^👯 /, "").slice(0, 24);
/** Somebody she blocked isn't there for her: not on the ground, not in a list. A block has the username as the server knows it (u), or only what her card said (n: made here, not confirmed yet) */
const blocks = () => (ctx.friends && ctx.friends.blocked) || [], same = (a, b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();
export const blocked = name => blocks().some(b => b && (same(b.n, name) || same(b.u, name)));
/** What is known of each of them, by her tag in the room: her username (the server's word), her friend's id. Kept when she reconnects or leaves: her flag is still there */
const WHO = new Map(); function who(uid) { let w = WHO.get(uid); if (!w) { if (WHO.size > 300) WHO.delete(WHO.keys().next().value); WHO.set(uid, w = { real: null, fid: null }); } return w; }
const isHers = w => blocked(w.real) || (!!w.fid && blocks().some(b => b && b.f === w.fid));
/** Is the one with this tag to be left out? Not heard from (her note is still in the room): out as well, for somebody who has blocked anybody */
export function hides(uid) { if (!blocks().length) return false; const W = ALL.get(uid), w = WHO.get(uid); return W ? W.hide : !w || !(w.real || w.fid) || isHers(w); }
/** Changes when she blocks somebody, or takes it back. fresh: a block made a moment ago whose username the server hasn't said yet */
const BK = { key: null, at: -99, t: -9, open: false };
export function blockKey() { const t = now(); if (t - BK.t < 0.15 && t >= BK.t) return BK.key; BK.t = t; const L = blocks(), k = L.map(b => b.f + ":" + (b.u || "") + ":" + (b.n || "")).join(); if (k !== BK.key) { if (BK.key != null) BK.at = t; BK.key = k; } BK.open = L.some(b => b && !b.u); return BK.key; }
const fresh = () => BK.open && now() - BK.at < 6;
const NOBODY = 4;
/** What others are called: a friend by the name she is a friend by, else the username the SERVER says her ticket is for, else a color and a number. Nothing anybody typed.
 *  Whoever has blocked anybody sees the others only once it is clear who they are (and with other players' names off too: the name is asked for, not shown). One without an account has no name to know her by: she is there after a moment */
function called(W, room, id, sid, un, sk) {
    const t = now(), bk = blockKey(); if (t - W.nameAt < 0.4 && W.bk === bk) return; W.nameAt = t; W.bk = bk; const AC = ctx.accounts, ask = un && AC && AC.ghostName, w = who(W.uid), any = blocks().length > 0, fr = ctx.friends && ctx.friends.byMp ? ctx.friends.byMp(id, sid) : null; if (fr) { const f = (ctx.friends.list || []).find(q => q.label === fr); if (f) w.fid = f.f; }
    const real = ask && any ? AC.ghostName(room, id, un, { always: true }) : null, u = !fr && ask ? AC.ghostName(room, id, un) : null; if (real || u) w.real = real || u;
    W.name = plain(fr || u || strangerLabel(sid || id, sk)); W.known = !!(fr || u); W.friend = !!fr;
    W.hide = any && (isHers(w) || (W.known && blocked(W.name)) || (!fr && fresh()) || (un ? !real : !fr && t - W.since < NOBODY));
}

// ── she is up there herself ──
const ALL = new Map();
/** Everybody else on the moon, moved on by dt. → [Walker] */
export function here(dt) {
    const MP = ctx.mpNet && ctx.mpNet.MP, out = []; if (netDebug.fake) return netDebug.fake(dt, ALL);
    if (!MP || !MP.connected && !MP.want) { ALL.clear(); return out; }
    const seen = new Set(); for (const k in MP.peers) {
        const p = MP.peers[k], w = p.w; if (!w || w.z !== ZONE || p.dropping || (p.sid && p.sid === MP.sid)) continue; const uid = String(p.sid || p.id); seen.add(uid); let W = ALL.get(uid); if (!W) ALL.set(uid, W = new Walker(uid));
        if (W.at !== w.at) { W.at = w.at; W.feed([ZONE, w.a, w.b, w.h], p.f, typeof p.st === "number" ? p.st : null); W.look(p.hc, p.hs, p.sk); }
        if ((p.emSeq || 0) !== W.seq) { if (W.seq != null) W.say(p.emG, p.emSeq); W.seq = p.emSeq || 0; } called(W, p.room || MP.room, p.id, p.sid, p.un, p.sk); if (W.step(dt) && !W.hide) out.push(W);
    }
    for (const k of ALL.keys()) if (!seen.has(k)) ALL.delete(k); return out;
}
export const forget = () => ALL.clear();
/** Who is left out just now, as one word */
export const gone = () => { let k = ""; for (const W of ALL.values()) if (W.hide) k += W.uid + " "; return k; };
/** Landing places taken, by whoever she can't see too: hers must not be one of them */
export const places = () => [...ALL.values()].map(W => [W.slot, W.uid]);
/** What she is called among them (who keeps a landing place, whose flag it is). */
export const myUid = () => { const MP = ctx.mpNet && ctx.mpNet.MP; return MP ? String((MP.roomKind === "place" && MP.sid) || MP.myId || "") : ""; };

/** Online by her own choice, and the relay is there (a test: only when it says so). */
export const on = () => allowed();
/** She is in the moon's own room (its notes are the moon's) */
export const inRoom = () => { const MP = ctx.mpNet && ctx.mpNet.MP; return !!(MP && MP.connected && MP.roomKind === "place" && baseOf(MP.room) === ROOM); };
/** An account with a username: only she has something that stays */
export const named = () => !!(ctx.accounts && ctx.accounts.on && ctx.accounts.name && !ctx.accounts.off);
/** The relay's /moon/…: with her account when she has one (mine: only then) → its answer, or null */
export async function ask(path, body, mine = false) {
    if (ctx.accounts && ctx.accounts.on && !ctx.accounts.off && ctx.accounts.call) { const r = await ctx.accounts.call(path, body); if (r && r.st === 200) return r.j; if (mine || (r && r.st)) return null; } if (mine) return null;
    const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(String(MP_URL).replace(/^ws/, "http") + path + "?n=" + (body.n || 16), { signal: c.signal }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(t); }
}

// ── a screen in the city ──
/** One listen-only join; nobody up there hears or sees it. Without the net, or offline by choice: an empty list. */
export function listen() {
    const M = new Map(), WC = ctx.worldClock, ok = allowed() && !!(ctx.mp && ctx.mp.online) && !!(WC && WC.flags && WC.flags.place); let last = now(), sub = null, seen = 0;
    const say = (id, d, st, name) => {
        if (typeof id !== "string" || id.length > 24 || !d || typeof d !== "object") return; const sid = typeof d.sid === "string" && /^[a-z0-9]{6,12}$/.test(d.sid) ? d.sid : null; if (!Array.isArray(d.w) || d.w[0] !== ZONE) { M.delete(id); return; }
        let W = M.get(id); if (!W) { if (M.size >= 40) return; M.set(id, W = new Walker(sid || id)); } W.feed(d.w, d.f, st); W.look(d.hc, d.hs, d.sk); W.t = [ROOM, id, sid, typeof d.un === "string" && d.un.length <= 60 ? d.un : null, typeof d.sk === "string" ? d.sk : null];
        if (Array.isArray(d.em) && Number.isInteger(d.em[0]) && d.em[0] !== W.seq) { if (W.seq != null || !name) W.say(d.eg, d.em[0]); W.seq = d.em[0]; }
    };
    if (ok) sub = new Sub(MP_URL, ROOM, { listen: true, name: "Rider", sk: "pink", onMsg: m => { if (m.t === "h") { M.clear(); for (const p of m.peers || []) if (p && p.d) say(p.id, p.d, null, 1); } else if (m.t === "s") say(m.id, m.d, typeof m.st === "number" ? m.st : null); else if (m.t === "-") M.delete(m.id); }, onDown: () => M.clear() });
    return {
        get n() { let n = 0; for (const W of M.values()) { called(W, ...W.t); if (!W.hide) n++; } return n; }, get on() { return !!(sub && sub.connected); },
        walkers() { const t = now(), dt = clamp(t - last, 0, 0.25), out = []; if (dt > 0) last = t; seen++; for (const [id, W] of M) { if (t - W.heard > 6) { M.delete(id); continue; } called(W, ...W.t); if (W.step(dt) && !W.hide && !W.inside) out.push(W.row); } return out.sort((a, b) => (a.uid < b.uid ? -1 : 1)); },
        close() { if (sub) sub.close(); sub = null; M.clear(); },
    };
}
/** fake: tests and pictures (dt, map) → [Walker] */
export const netDebug = { ALL, WHO, Walker, ROOM, fake: null, clock: null };
