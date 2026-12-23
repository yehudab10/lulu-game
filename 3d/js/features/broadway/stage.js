// features/broadway/stage.js — 🎬 THE STAGE MANAGER: a show is a SCORE (shows/<id>.js: who is where, who says what, which wall slides in when), and
// this plays it. Everything on stage is a function of ONE number, t = the seconds since the curtain: no show is ever "run", it is looked
// up — so late comers, friends and a phone that dropped ten frames all see the same moment, and a test can jump to any of them.
//
// THE SCORE'S WORDS (S.…; times in seconds, x −5.4 … 5.4 left to right as the HOUSE sees it is +x … −x: use L / R helpers; z 5.6 front … 13):
//   actor(id, { model, colors, scale, wear(K, p), voice, name, ink })          piece(id, build(K) → Object3D, { x, y, z, ry })
//   go(t, who, x, z, { d (s), y, h }) — walks there; h = where to look then: "out" (the house) | a person's id | an angle        put(t, who, x, z, o) — is there
//   say(t, who, text, { d, act })     act(t, who, gesture, d)     dance(t0, t1, who[], move, { rate, off, flip, amp })
//   move(t, piece, { x, y, z, ry }, d)     show(t, piece, true | false)     light(t, { house, wash, washC, tint, tintC }, d)     spot(t, who | null)
//   cam(t, x, w, { y, d, on (a person's id) }) — the picture's middle + how many metres wide     curtain(t, k, d)     snd(t, name, arg)     fx(t, name, at)
//   aud(t, "clap" | "laugh" | "gasp" | "stand", d, k)     song(t, file, data)     band(t0, t1, style)     gap(t) — between two scenes: late comers go in
import * as THREE from "three";
import { spawnPerson } from "../../core/people.js";
import { ctx } from "../../core/ctx.js";
import { Bag, painted, glowTex, words, brush, own as owner } from "./kit.js";
import { pose, apply } from "./dance.js";
import { dress } from "./wardrobe.js";
import { H } from "./data.js";
import * as MIS from "./mishaps.js";

const cl = v => Math.max(0, Math.min(1, v)), ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
/** Numbers that change at cues: keys { t, d, v: {…} }. at(t) is looked up, never stepped. */
export class Track {
    constructor(v) { this.K = [{ t: -1e9, d: 0, p: v, v: Object.assign({}, v), a: v }]; }
    /** (cues may be written in any order: what comes after a new one starts from where it left things) */
    key(t, d, p) { const K = this.K, k = { t, d, p }; let i = K.length; while (i > 1 && K[i - 1].t > t) i--; K.splice(i, 0, k); for (; i < K.length; i++) { const q = K[i], a = q.a = {}, b = K[i - 1]; this.look(b, q.t, a); delete a.moving; q.v = Object.assign({}, a, q.p); } return this; }
    idx(t) { const K = this.K; let i = K.length - 1; while (i > 0 && K[i].t > t) i--; return i; }
    at(t, o) { return this.look(this.K[this.idx(t)], t, o); }
    look(k, t, o) { const u = k.d > 0 ? (k.lin ? cl((t - k.t) / k.d) : ease((t - k.t) / k.d)) : 1; for (const n in k.v) { const b = k.v[n]; o[n] = typeof b === "number" && typeof k.a[n] === "number" ? k.a[n] + (b - k.a[n]) * u : b; } o.moving = u < 1; return o; }
}
const LIGHT0 = { house: 1, wash: 0, washC: "#FFE2B8", tint: 0, tintC: "#FF8A50" };
export const SY = H.stage;

export class Score {
    constructor() { this.cast = {}; this.pieces = {}; this.says = []; this.acts = []; this.dances = []; this.snds = []; this.fxs = []; this.auds = []; this.spots = []; this.bands = []; this.gaps = []; this.songs = []; this.shows = []; this.lightT = new Track(LIGHT0); this.camT = new Track({ x: 0, y: 1.9, w: 11, on: null }); this.curT = new Track({ k: 0 }); this.len = 0; }
    actor(id, o) { this.cast[id] = Object.assign({ id, track: new Track({ x: o.x != null ? o.x : 9, z: o.z != null ? o.z : 9, y: 0, h: "out" }) }, o); return this; }
    piece(id, build, at = {}) { this.pieces[id] = { id, build, track: new Track(Object.assign({ x: 0, y: 0, z: 9, ry: 0 }, at)) }; return this; }
    go(t, who, x, z, { d = null, y = null, h = "out" } = {}) { for (const w of [].concat(who)) { const T = this.cast[w].track, a = T.at(t, {}), n = d != null ? d : Math.max(0.3, Math.hypot(x - a.x, z - a.z) / 2.0); T.key(t, n, Object.assign({ x, z, h }, y != null ? { y } : { y: 0 })); } return this; }
    /** Several at once: rows [who, x, z, h?]. */
    all(t, d, rows) { for (const [w, x, z, h] of rows) this.go(t, w, x, z, { d, h: h || "out" }); return this; }
    put(t, who, x, z, o = {}) { return this.go(t, who, x, z, Object.assign({ d: 0 }, o)); }
    say(t, who, text, { d = null, act = null, sung = false, to = null } = {}) { const n = d != null ? d : 1.0 + text.length * 0.052; this.says.push({ t, d: n, who, text, act, sung, to }); if (act) this.act(t + 0.1, who, act); return this; }
    /** A conversation: rows [who, text, act?, extra pause?] one after the other from t → when it's over. */
    talk(t, rows, gap = 0.25) { for (const [who, text, act, more] of rows) { this.say(t, who, text, { act }); t += this.says[this.says.length - 1].d + gap + (more || 0); } return t; }
    act(t, who, name, d = 0) { for (const w of [].concat(who)) this.acts.push({ t, who: w, name, d }); return this; }
    dance(t0, t1, who, move, { rate = 1, off = 0, flip = null } = {}) { const L = [].concat(who); L.forEach((w, i) => this.dances.push({ t0, t1, who: w, move, rate, off, i, n: L.length, flip: flip === "alt" ? i % 2 === 1 : !!flip })); return this; }
    move(t, id, v, d = 1.2) { this.pieces[id].track.key(t, d, v); return this; }
    show(t, id, on) { this.shows.push({ t, id, on }); return this; }
    light(t, v, d = 0.8) { this.lightT.key(t, d, v); return this; }
    spot(t, who) { this.spots.push({ t, who }); return this; }
    cam(t, x, w, { y = 1.7, d = 1.6, on = null } = {}) { this.camT.key(t, d, { x, w, y, on }); return this; }
    curtain(t, k, d = 2.6) { this.curT.key(t, d, { k }); return this; }
    snd(t, name, arg) { this.snds.push({ t, name, arg }); return this; }
    fx(t, name, o = {}) { this.fxs.push(Object.assign({ t, name, d: 2 }, o)); return this; }
    aud(t, kind, d = 1.5, k = 1) { this.auds.push({ t, kind, d, k }); return this; }
    band(t0, t1, style, bpm = 104) { this.bands.push({ t0, t1, style, bpm }); return this; }
    gap(t) { this.gaps.push(t); return this; }
    /** The recording from t on (from = seconds into it, d = how much of it): its words become sung lines, its beats the dancers'. names = its singers → ours. */
    song(t, file, data, names, { from = 0, d = null, words: w = true } = {}) { const S = { t0: t, t1: t + (d != null ? d : data.length - from), file, from, beats: data.beats }; this.songs.push(S); if (w) for (const [a, b, who, text] of data.lines) if (a >= from && a < from + S.t1 - S.t0) this.says.push({ t: t + a - from, d: b - a, who: names[who] || who, text, sung: true, all: who === "all" }); return S; }
    done(len) { this.len = len; for (const k of ["says", "acts", "snds", "fxs", "auds", "spots", "shows"]) this[k].sort((a, b) => a.t - b.t); return this; }
}
/** The beat at t (a float) or null when nothing plays. */
export function beatAt(S, t) {
    for (const s of S.songs) if (t >= s.t0 && t < s.t1) { const u = (t - s.t0 + s.from) * 100, B = s.beats; let lo = 0, hi = B.length - 1; if (u <= B[0]) return (u - B[0]) / (B[1] - B[0]); if (u >= B[hi]) return hi + (u - B[hi]) / (B[hi] - B[hi - 1]); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (B[m] <= u) lo = m; else hi = m; } return lo + (u - B[lo]) / (B[hi] - B[lo]); }
    for (const b of S.bands) if (t >= b.t0 && t < b.t1) return (t - b.t0) * b.bpm / 60;
    return null;
}

const _a = {}, _b = {}, _c = {}, _cam = {}, _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
export class Stage {
    /** rt: the room · D: house.js' build · S: a Score · opts { quirks: a Set of tonight's small disasters } */
    constructor(rt, D, S, opts = {}) {
        this.rt = rt; this.D = D; this.S = S; this.t = -1e9; this.g = new THREE.Group(); this.g.name = "Show"; rt.add(this.g); this.mine = [];
        const own = (...x) => { this.mine.push(...x); return x[0]; }; this.own = own;
        const K = { own, Bag, painted: (w, h, d, o) => painted(own, w, h, d, o), glow: () => this.gt || (this.gt = glowTex(own)), words, brush, THREE, rt };
        this.K = K; this.P = {}; this.A = {};
        for (const id in S.pieces) { const p = S.pieces[id], o = p.build(K); const w = new THREE.Group(); w.add(o); w.name = id; this.g.add(w); this.P[id] = { w, o, p }; }
        for (const id in S.cast) { const c = S.cast[id], p = spawnPerson(c.model || "npcMan", { colors: c.colors || null, scale: c.scale || 1, outfit: false, plain: true }); p.idleOn = false; p.idleSeed = "bw" + id; dress(K, p, c.wear || [], c); this.g.add(p.obj); this.A[id] = { p, c, w: 0, mv: null, ry: Math.PI, last: -1e9, ai: 0 }; }
        this.fx = new Fx(this); this.look = { x: 0 }; this.mood = { clap: 0, laugh: 0, gasp: 0, stand: 0 };
        this.hear = () => {}; this.aside = () => {}; this.laughs = 0; this.gasps = 0; this.laugh = d => { this.laughs = d; }; this.gasp = d => { this.gasps = d; }; MIS.setup(this, opts.mishap || null);
        this.cue = 0; this.on = null;            // on(cue kind, cue): the sound (sound.js) — each is told once, never when we jump over it
    }
    dispose() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); for (const d of this.mine) if (d && d.dispose) d.dispose(); this.mine.length = 0; this.fx = null; }
    beatAt(t) { return beatAt(this.S, t); }
    where(who, o = _v) { const a = this.A[who]; if (a) o.copy(a.p.obj.position); else if (this.P[who]) o.copy(this.P[who].w.position).setY(SY); else o.set(0, SY, 8); return o; }
    /** The stage at t; dt = real seconds since the last look (0 = we jumped). */
    set(t, dt) {
        const S = this.S, t0 = this.t, cut = !(t > t0 && t - t0 < 1.2); this.t = t; if (cut) dt = 0;
        const beat = this.beat = beatAt(S, t), D = this.D;
        { const k = S.curT.at(t, _b).k; D.curtain(k, t); this.shut = Math.min(1, (1 - k) / 0.4); } const L = S.lightT.at(t, this.L || (this.L = {})); 
        for (const id in this.P) { const o = this.P[id], v = o.p.track.at(MIS.pieceT(this, id, t), _b); o.w.position.set(v.x, SY + v.y, v.z); o.w.rotation.y = v.ry; let vis = true; for (const s of S.shows) { if (s.t > t) break; if (s.id === id) vis = s.on; } o.w.visible = vis && Math.abs(v.x) < 11.5 && v.y < 9; if (o.o.userData.tick) o.o.userData.tick(t, beat, this); }
        this.line = null; for (let i = S.says.length - 1; i >= 0; i--) { const s = S.says[i]; if (s.t <= t && t < s.t + s.d + (s.sung ? 0.15 : 0.35)) { this.line = s; break; } if (s.t < t - 9) break; }
        for (const id in this.A) this.actor(id, t, dt, beat, cut);
        let sp = null, sk = 1; for (let i = S.spots.length - 1; i >= 0; i--) if (S.spots[i].t <= t) { sp = S.spots[i].who; break; }
        const tgt = sp && this.where(sp, _v); if (tgt) { const p = this.sp || (this.sp = tgt.clone()); if (cut) p.copy(tgt); else p.lerp(tgt, 1 - Math.exp(-dt * 6)); }
        this.sk = (cut ? (tgt ? 1 : 0) : (this.sk || 0) + ((tgt ? 1 : 0) - (this.sk || 0)) * (1 - Math.exp(-dt * 7)));
        if (this.torch) { L.spot = _v2.copy(tgt || this.where(S.can && S.can.lead)).add(_v3.set(Math.sin(t * 1.9) * 1.1, 0, Math.sin(t * 1.3) * 0.5)); L.spotK = 0.8; } else { L.spot = this.sp || null; L.spotK = this.sk; } D.lights(this.power != null ? Object.assign({}, L, { wash: L.wash * this.power, tint: L.tint * this.power }) : L);
        // how the house takes it
        const m = this.mood; m.clap = m.laugh = m.gasp = m.stand = 0; for (const a of S.auds) { if (a.t > t) break; const u = t - a.t; if (u < a.d + 0.7) m[a.kind] = Math.max(m[a.kind], a.k * Math.min(1, u / 0.35, (a.d + 0.7 - u) / 0.7)); }
        MIS.tick(this, t, dt, cut); if (this.laughs > 0) { this.laughs -= dt; m.laugh = 1; } if (this.gasps > 0) { this.gasps -= dt; m.gasp = 1; }
        const c = S.camT.at(t, _cam); this.camX = c.x; this.camY = c.y; this.camW = c.w; if (c.on && this.A[c.on]) { const q = this.A[c.on].p.obj.position; this.camX = q.x; } this.look.x = this.camX;
        // the cues that just went by
        if (this.on && !cut) for (const [k, L] of [["say", S.says], ["snd", S.snds], ["aud", S.auds], ["fx", S.fxs]]) for (const q of L) { if (q.t > t) break; if (q.t > t0) this.on(k, q); }
        this.fx.set(t, dt, S.fxs);
    }
    actor(id, t, dt, beat, cut) {
        const a = this.A[id], p = a.p, S = this.S, o = p.obj, v = a.c.track.at(t, _a), k = a.c.track.K[a.c.track.idx(t)];
        const vx = k.d > 0 && v.moving ? (v.x - a.x) / Math.max(1e-3, dt) : 0, vz = k.d > 0 && v.moving ? (v.z - a.z) / Math.max(1e-3, dt) : 0, sp = cut ? 0 : Math.min(4, Math.hypot(vx, vz)); a.x = v.x; a.z = v.z;
        // the way he faces: along his walk, else where the cue says
        let h; if (sp > 0.45) h = Math.atan2(vx, vz); else if (typeof v.h === "number") h = v.h; else if (v.h !== "out" && (this.A[v.h] || this.P[v.h])) { const q = this.A[v.h] ? this.A[v.h].c.track.at(t, _c) : this.where(v.h, _v); h = Math.atan2(q.x - v.x, q.z - v.z); if (this.A[v.h]) { let e = h - Math.PI; while (e < -Math.PI) e += Math.PI * 2; h = Math.PI + Math.max(-0.95, Math.min(0.95, e)); } } else h = Math.PI;      // (two people talking still talk to the house: nobody shows it his back)
        const line = this.line, mine = line && line.t <= t && (line.who === id || line.all);
        let d = h - a.ry; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; a.ry += cut ? d : d * Math.min(1, dt * 8);
        // the step he's in
        let mv = null; for (const m of S.dances) if (m.who === id && t >= m.t0 && t < m.t1) mv = m;
        if (mv) a.mv = mv; a.w = cut ? (mv ? 1 : 0) : Math.max(0, Math.min(1, a.w + (mv ? dt : -dt) / 0.22));
        // a gesture: told once, or looked up in the middle when we jumped in
        let g = null; for (const q of S.acts) { if (q.t > t) break; if (q.who === id) g = q; } if (g && g !== a.g) { a.g = g; if (t - g.t < 1.2) p.act(g.name, g.d); }
        const talk = !!(line && !line.sung && line.who === id);
        p.update(dt, { walk: sp, talk, idle: false });
        let dx = 0, dz = 0, hop = 0, yaw = 0;
        if (a.w > 0 && a.mv) { const m = a.mv, b0 = beatAt(S, m.t0 + 0.02), b = beat != null && b0 != null ? beat - Math.round(b0) : (t - m.t0) * 1.7, G = pose(m.move, Math.max(0, b - MIS.lateBy(this, id)) * m.rate + m.off, m.i, m.n, MIS.lateBy(this, id) ? !m.flip : m.flip); apply(p, G, ease(a.w) * (sp > 0.6 ? 0.55 : 1) * (p.action ? 0.35 : 1)); dx = G.dx * a.w; dz = G.dz * a.w; hop = G.hop * a.w; yaw = G.yaw; }
        if (p.mouth) { const w = mine ? 0.35 + 0.65 * Math.abs(Math.sin(t * (line.sung ? 7.5 : 12.5) + a.c.id.length)) : 0; p.mouth.scale.set(1 + (line && line.sung ? 0.25 : -0.1) * w, 1 + (line && line.sung ? 3.4 : 2.2) * w, 1); }
        const sing = mine && line.sung && !line.all ? 0.02 * Math.abs(Math.sin(t * 9)) : 0;
        // (his own left is the house's right: a sidestep is along his shoulders)
        const c = Math.cos(a.ry), s = Math.sin(a.ry); o.position.set(v.x + c * dx - s * dz, SY + (v.y || 0) + hop + sing, v.z - s * dx - c * dz); o.rotation.y = a.ry + yaw; o.visible = Math.abs(v.x) < 8.9 && (v.y || 0) > -1.7;
        // (the curtain comes in behind the footlights, half a meter in front of their noses: a step back as it closes, all of them, or the
        //  Phantom's fork and the diva's gown stuck out through the closed velvet; whoever plays in FRONT of it stays there)
        if (this.shut > 0 && o.position.z > H.pros + 0.4) o.position.z = Math.max(o.position.z, H.pros + 0.55 + 1.35 * this.shut);
        if (a.c.tick) a.c.tick(p, t, beat, this);
    }
    /** Where somebody's mouth is (the caption's little tail, a bubble). */
    head(who, out) { const a = this.A[who]; if (!a) return null; return out.copy(a.p.obj.position).setY(a.p.obj.position.y + 1.85 * (a.c.scale || 1)); }
}

/** Steam, dust, confetti, sparks: 160 soft dots, placed by the time since their cue. */
class Fx {
    constructor(st) { const own = st.own; this.st = st; this.n = 170; const g = own(new THREE.PlaneGeometry(1, 1)); this.im = new THREE.InstancedMesh(g, own(new THREE.MeshBasicMaterial({ map: st.K.glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), this.n); this.im.frustumCulled = false; this.im.renderOrder = 4; this.im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.n * 3), 3); st.g.add(this.im);
        this.co = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(0.09, 0.14)), own(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })), 220); this.co.frustumCulled = false; this.co.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(660), 3); const c = new THREE.Color(), P = ["#FFD54F", "#FF5FA2", "#40C4FF", "#69F0AE", "#FFFFFF", "#FF8A65"]; for (let i = 0; i < 220; i++) this.co.setColorAt(i, c.set(P[i % 6])); st.g.add(this.co);
        this.M = new THREE.Matrix4(); this.c = new THREE.Color(); this.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.e = new THREE.Euler(); }
    set(t, dt, L) {
        const r = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); }; let n = 0, m = 0;
        for (const f of L) { if (f.t > t) break; const u = t - f.t, at = f.on ? this.st.where(f.on, this.v) : this.v.set(f.x || 0, SY, f.z || 9); const ax = at.x + (f.dx || 0), ay = SY + (f.y != null ? f.y : 1.2), az = at.z + (f.dz || 0);
            if ((f.name === "steam" || f.name === "dust" || f.name === "smoke") && u < f.d + 1.6) { const N = f.n || 22, life = f.name === "dust" ? 1.4 : 1.6; for (let i = 0; i < N && n < this.n; i++) { const b = r(i, f.t) * f.d, k = (u - b) / life; if (k < 0 || k > 1) continue; const sz = (f.name === "dust" ? 0.4 : 0.55) + k * (f.name === "dust" ? 0.8 : 1.5) * (0.7 + r(i, 9) * 0.6), fall = f.name === "dust" ? -0.9 * k * k : 1.7 * k; this.M.compose(this.v.set(ax + (r(i, 2) - 0.5) * (f.w || 0.6) + (f.vx || 0) * k + Math.sin(k * 5 + i) * 0.12, ay + fall, az - 0.25 - r(i, 3) * 0.3), this.q, this.s.setScalar(sz)); this.im.setMatrixAt(n, this.M); const a = Math.sin(k * Math.PI) * (f.name === "dust" ? 0.07 : 0.075); this.c.set(f.c || "#cfe0ff").multiplyScalar(a); this.im.setColorAt(n, this.c); n++; } }
            if (f.name === "confetti" && u < f.d + 5) for (let i = 0; i < 220; i++) { const b = r(i, 5) * f.d, k = u - b; if (k < 0 || k > 5) continue; this.M.compose(this.v.set((r(i, 6) - 0.5) * 11 + Math.sin(k * 2 + i) * 0.3, SY + 6.4 - k * (1.2 + r(i, 7) * 0.6), 5.4 + r(i, 8) * 5), new THREE.Quaternion().setFromEuler(this.e.set(k * 3 + i, k * 2, i)), this.s.setScalar(k * 1.5 > 6 ? 0 : 1)); this.co.setMatrixAt(m++, this.M); } }
        this.im.count = n; this.im.visible = n > 0; if (n) { this.im.instanceMatrix.needsUpdate = true; this.im.instanceColor.needsUpdate = true; } this.co.count = m; this.co.visible = m > 0; if (m) this.co.instanceMatrix.needsUpdate = true;
    }
}
