// features/cinema/film.js — 🎥 THE FILM ENGINE: a movie is a SCREENPLAY (films/<id>.js) written with a running clock, and every frame of it is looked up
// from one number, t = the seconds since the first title. So the film is the same for everybody, every time: late comers, friends, a phone that stalled.
// It has its own little world (scene, lights, camera) and is drawn into one picture, the screen's (screen.js).
//
// THE SCREENPLAY'S WORDS (F.…; a line moves the clock on by itself; positions are in the set's own metres, y up; h = an angle, 0 = +z, or a name to look at)
//   actor(id, { name, ink, model, colors, scale, wear, voice })      place(id, build(K) → Object3D, { sky, fog: [near, far], hemi, key, at, keyK, hemiK, grade })
//   prop(id, build(K) → Object3D, { set, x, y, z, ry, s })           (o.userData.tick(t, dt) is called while it shows)
//   scene(place)      put(who, x, z, h, { y, sit })     off(who)     walk(who, x, z, { d, h, wait })     move(prop, { x, y, z, ry, s }, d, { wait })
//   SHOTS: wide([eye], [at], fov, { to, atTo })  cu(who, { side, dist, up, push })  two(a, b, { side, dist })  over(a, b)  follow(who, [dx, dy, dz], fov)
//   say(who, text, { act, gap, over })   (over: he talks but the clock stands: somebody will talk into him)      act(who, gesture, d)    wait(s)
//   card(text | draw(g, w, h), d, { over })  title pictures      snd(name, arg)  laugh(d, k)  gasp()  clap(d)      music(style, bpm) … music(null)
//   fx(kind, { x, y, z, on, d, n, c, w })  steam · spark · splash · crumbs · confetti      fade(k, d)  0 = black      shake(d, k)
import * as THREE from "three";
import { spawnPerson } from "../../core/people.js";
import { Track } from "../broadway/stage.js";
import { Bag, painted, glowTex, words, brush, SERIF, FONT } from "../broadway/kit.js";
import { dress } from "../broadway/wardrobe.js";
import { pose, apply } from "../broadway/dance.js";
import { wear } from "../broadway/onstage.js";
import { PARTS, nameCard } from "./films/parts.js";

const cl = v => Math.max(0, Math.min(1, v)), ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
export class Reel {
    constructor(id, title, o = {}) { Object.assign(this, { id, title }, o); this.cast = {}; this.places = {}; this.props = {}; this.shots = []; this.says = []; this.acts = []; this.dances = []; this.snds = []; this.auds = []; this.cards = []; this.bands = []; this.fxs = []; this.shakes = []; this.fadeT = new Track({ k: 1 }); this.T = 0; this.at = null; this.len = 0; }
    actor(id, o) { this.cast[id] = Object.assign({ id, name: id, ink: "#FFE082", track: new Track({ x: 0, y: 0, z: 0, h: 0, set: "", sit: 0 }) }, o); return this; }
    place(id, build, o = {}) { this.places[id] = Object.assign({ id, build }, o); return this; }
    prop(id, build, { set = this.at, x = 0, y = 0, z = 0, ry = 0, rz = 0, s = 1 } = {}) { this.props[id] = { id, build, track: new Track({ set, x, y, z, ry, rz, s }) }; return this; }
    scene(id) { this.at = id; return this; }
    wait(s) { this.T += s; return this; }
    put(who, x, z, h = 0, { y = 0, sit = 0 } = {}) { this.cast[who].track.key(this.T, 0, { x, y, z, h, sit: sit ? 1 : 0, set: this.at }); return this; }
    off(...who) { for (const w of who) this.cast[w].track.key(this.T, 0, { set: "" }); return this; }
    walk(who, x, z, { d = null, h = null, wait = false, y = null } = {}) { const T = this.cast[who].track, a = T.at(this.T, {}), n = d != null ? d : Math.max(0.3, Math.hypot(x - a.x, z - a.z) / 1.5), p = { x, z, set: this.at }; if (h != null) p.h = h; if (y != null) p.y = y; T.key(this.T, n, p); if (wait) this.T += n; return this; }
    face(who, h) { this.cast[who].track.key(this.T, 0, { h }); return this; }
    move(id, v, d = 1, { wait = false } = {}) { this.props[id].track.key(this.T, d, v); if (wait) this.T += d; return this; }
    shot(s) { this.shots.push(Object.assign({ t: this.T, set: this.at }, s)); return this; }
    wide(eye, at, fov = 40, o = {}) { return this.shot(Object.assign({ k: "wide", eye, at, fov }, o)); }
    cu(who, o = {}) { return this.shot(Object.assign({ k: "cu", who, side: 0.35, dist: 1.5, up: 0.02, push: 0.12, fov: 32 }, o)); }
    two(a, b, o = {}) { return this.shot(Object.assign({ k: "two", who: a, b, side: 1, dist: 0, up: 0.05, push: 0.08, fov: 34 }, o)); }
    over(a, b, o = {}) { return this.shot(Object.assign({ k: "over", who: a, b, side: 0.42, back: 0.95, fov: 34, push: 0.05 }, o)); }
    follow(who, eye, fov = 38, o = {}) { return this.shot(Object.assign({ k: "follow", who, eye, fov, up: 0 }, o)); }
    say(who, text, { act = null, gap = 0.42, over = false, d = null } = {}) { const n = d != null ? d : 1.2 + text.length * 0.06; this.says.push({ t: this.T, d: n, who, text }); if (act) this.act(who, act, 0, 0.1); if (!over) this.T += n + gap; return this; }
    act(who, name, d = 0, dt = 0) { for (const w of [].concat(who)) this.acts.push({ t: this.T + dt, who: w, name, d }); return this; }
    dance(who, move, d, rate = 1) { [].concat(who).forEach((w, i, L) => this.dances.push({ t0: this.T, t1: this.T + d, who: w, move, rate, i, n: L.length })); return this; }
    card(draw, d, { over = false, inK = 0.3, wait = true } = {}) { this.cards.push({ t: this.T, d, draw, over, inK }); if (wait) this.T += d; return this; }
    snd(name, arg, dt = 0) { this.snds.push({ t: this.T + dt, name, arg }); return this; }
    laugh(d = 1.4, k = 1, dt = -0.35) { this.auds.push({ t: this.T + dt, kind: "laugh", d, k }); return this; }
    gasp(d = 1) { this.auds.push({ t: this.T, kind: "gasp", d, k: 1 }); return this; }
    clap(d = 3, k = 0.8) { this.auds.push({ t: this.T, kind: "clap", d, k }); return this; }
    music(style, bpm = 100, vol = 1) { const b = this.bands[this.bands.length - 1]; if (b && b.t1 == null) b.t1 = this.T; if (style) this.bands.push({ t0: this.T, t1: null, style, bpm, vol }); return this; }
    fx(name, o = {}) { this.fxs.push(Object.assign({ t: this.T + (o.dt || 0), name, d: 1.2, x: 0, y: 1.2, z: 0, set: this.at }, o)); return this; }
    fade(k, d = 0.8, wait = true) { this.fadeT.key(this.T, d, { k }); if (wait) this.T += d; return this; }
    shake(d = 0.6, k = 1) { this.shakes.push({ t: this.T, d, k }); return this; }
    done() { this.music(null); this.len = this.T; for (const k of ["shots", "says", "acts", "snds", "auds", "cards", "fxs"]) this[k].sort((a, b) => a.t - b.t); return this; }
}
export const beatOf = (F, t) => { for (const b of F.bands) if (t >= b.t0 && t < b.t1) return (t - b.t0) * b.bpm / 60; return null; };
const last = (L, t) => { let r = null; for (const q of L) { if (q.t > t) break; r = q; } return r; };
const _a = {}, _b = {}, _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _l = new THREE.Vector3(), _c = new THREE.Color();
const r01 = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };

/** One print of a film: the sets, the people, the camera. set(t, dt) puts everything where second t has it. */
export class Film {
    constructor(F) {
        this.F = this.F0 = F; this.hers = []; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 1.85, 0.1, 260); this.mine = []; const own = (...x) => { this.mine.push(...x); return x[0]; };
        const K = this.K = { own, Bag, words, brush, THREE, SERIF, FONT, painted: (w, h, d, o) => painted(own, w, h, d, o), glow: () => this.gt || (this.gt = glowTex(own)), mat: o => own(new THREE.MeshStandardMaterial(o)), basic: o => own(new THREE.MeshBasicMaterial(o)) };
        this.hemi = new THREE.HemisphereLight("#fff", "#777", 1.6); this.key = new THREE.DirectionalLight("#fff", 2.2); this.rim = new THREE.DirectionalLight("#fff", 0.8); this.scene.add(this.hemi, this.key, this.key.target, this.rim, this.rim.target); this.scene.background = new THREE.Color("#000"); this.fog = new THREE.Fog("#000", 20, 90);
        this.S = {}; this.P = {}; this.A = {};
        for (const id in F.places) { const g = new THREE.Group(); g.name = id; g.add(F.places[id].build(K)); g.visible = false; this.scene.add(g); this.S[id] = g; }
        for (const id in F.props) { const p = F.props[id], w = new THREE.Group(), o = p.build(K); w.add(o); this.scene.add(w); this.P[id] = { w, o, p }; }
        for (const id in F.cast) { const c = F.cast[id], p = spawnPerson(c.model || "npcMan", { colors: c.colors || null, scale: c.scale || 1, outfit: false, plain: true }); p.idleOn = false; dress(K, p, c.wear || []); this.scene.add(p.obj); this.A[id] = { p, c, ry: 0, x: 0, z: 0, w: 0, set: "" }; }
        const n = Object.keys(this.A).length; this.blob = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), own(new THREE.MeshBasicMaterial({ map: K.glow(), color: "#000", transparent: true, opacity: 0.5, depthWrite: false })), n + 3); this.blob.frustumCulled = false; this.scene.add(this.blob);
        this.fx = new Fx(this); this.t = -1e9; this.line = null; this.mood = { laugh: 0, clap: 0, gasp: 0 }; this.on = null; this.grade = null; this.black = 1; this.card = null; this.cardK = 0; this.focus = 0; this.place = null;
    }
    /** Who else is in this print: [{ rung (1 … 3), name, make() → a person }], the first one in the best place. The film's own seconds stay as they are. */
    recast(list) {
        for (const h of this.hers) { h.off(); h.a.p.obj.removeFromParent(); delete this.A[h.id]; } this.hers = []; const F0 = this.F0, F = this.F = Object.assign(Object.create(Object.getPrototypeOf(F0)), F0), P = PARTS[F0.id]; this.sh = null; if (!P || !list.length) return;
        F.cast = Object.assign({}, F0.cast); for (const k of ["shots", "says", "acts", "auds", "cards"]) F[k] = F0[k].slice();
        list.slice(0, 3).forEach((w, i) => {
            const id = "her" + i, c = { id, name: w.name, ink: i ? "#9BE7FF" : "#FF8AC4", voice: { f: 300 + i * 25, size: 1.15 }, track: new Track({ x: 0, y: 0, z: 0, h: 0, set: "", sit: 0 }) }, p = w.make(), dx = i * 0.75 * (i % 2 ? -1 : 1); for (const [t, d, v] of P.keys) c.track.key(t, d, "x" in v ? Object.assign({}, v, { x: v.x + dx, z: v.z + i * 0.35 }) : v); p.idleOn = false; F.cast[id] = c; this.scene.add(p.obj); this.A[id] = { p, c, ry: 0, x: 0, z: 0, w: 0, set: "", hid: true }; this.hers.push({ id, a: this.A[id], off: wear(p, P.wear) });
            // (one of them has the lines; the others are in it too)
            const top = i ? 1 : w.rung; for (let r = 1; r <= top; r++) { const q = P[r]; for (const [t, g] of q.acts || []) F.acts.push({ t, who: id, name: g, d: 0 }); if (i) continue; for (const [t, s, d] of q.says || []) { F.says.push({ t, d, who: id, text: s }); F.auds.push({ t: t + d - 0.25, kind: "laugh", d: 1.3, k: 0.9 }); } for (const [t, d, s] of q.cuts || []) this.cut(t, d, Object.assign({ k: "cu", who: id, side: 0.3, dist: 1.3, up: 0.02, push: 0.12, fov: 32 }, s), r === top ? nameCard(w.name, P.as[top], top > 2) : null); }
        }); for (const k of ["shots", "says", "acts", "auds", "cards"]) F[k].sort((a, b) => a.t - b.t);
    }
    /** Shot s for d seconds from t, then whatever was on goes on (its own movement as if nothing had happened). */
    cut(t, d, s, name) { const L = this.F.shots.sort((a, b) => a.t - b.t), e = t + d, on = last(L, e), set = last(L, t).set; this.F.shots = L.filter(q => q.t < t || q.t >= e); if (on && on.t < e) this.F.shots.push(Object.assign({}, on, { t: e, from: on.from != null ? on.from : on.t })); this.F.shots.push(Object.assign({ t, set }, s)); if (name) this.F.cards.push({ t: t + 0.1, d: d - 0.1, draw: name, over: true, inK: 0.15 }); }
    dispose() { this.recast([]); this.scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); for (const d of this.mine) if (d && d.dispose) d.dispose(); this.mine.length = 0; this.fx = null; }
    head(who, out) { const a = this.A[who]; if (!a) { const p = this.P[who]; return p ? out.copy(p.w.position).setY(p.w.position.y + (p.o.userData.head || 0.6)) : out.set(0, 1.5, 0); } return out.set(a.p.obj.position.x, a.p.obj.position.y + (1.56 - 0.34 * (a.sit || 0)) * (a.c.scale || 1), a.p.obj.position.z); }
    set(t, dt) {
        const F = this.F, t0 = this.t, jump = !(t >= t0 && t - t0 < 1); this.t = t; if (jump) dt = 0;
        const sh = last(F.shots, t) || F.shots[0], pl = F.places[sh.set]; if (this.place !== pl) { this.place = pl; for (const id in this.S) this.S[id].visible = id === sh.set; this.light(pl); }
        const cut = this.sh !== sh; this.sh = sh; const beat = beatOf(F, t);
        this.line = null; for (let i = F.says.length - 1; i >= 0; i--) { const s = F.says[i]; if (s.t <= t && t < s.t + s.d + 0.15) { this.line = s; break; } if (s.t < t - 12) break; }
        for (const id in this.P) { const o = this.P[id], v = o.p.track.at(t, _b); o.w.visible = v.set === sh.set; if (!o.w.visible) continue; o.w.position.set(v.x, v.y, v.z); o.w.rotation.set(0, v.ry, v.rz); o.w.scale.setScalar(Math.max(1e-3, v.s)); if (o.o.userData.tick) o.o.userData.tick(t, beat, this.line && this.line.who === id ? this.line : null); }
        const set = this.S[sh.set]; if (set.children[0].userData.tick) set.children[0].userData.tick(t, beat);
        let n = 0; for (const id in this.A) if (this.actor(id, t, dt, beat, jump, sh.set)) { const q = this.A[id].p.obj.position; this.fx.M.compose(this.fx.v.set(q.x, (this.A[id].y || 0) + 0.015, q.z), this.fx.q0, this.fx.s.setScalar(1.15)); this.blob.setMatrixAt(n++, this.fx.M); } this.blob.count = n; this.blob.instanceMatrix.needsUpdate = true;
        this.camera(t, sh, cut); this.fx.set(t, F.fxs, sh.set);
        const cd = last(F.cards, t); this.card = cd && t < cd.t + cd.d ? cd : null; this.cardK = this.card ? Math.min(1, (t - cd.t) / cd.inK, (cd.t + cd.d - t) / cd.inK) : 0; this.black = F.fadeT.at(t, _b).k;
        const m = this.mood; m.laugh = m.clap = m.gasp = 0; for (const a of F.auds) { if (a.t > t) break; const u = t - a.t; if (u < a.d + 0.6) m[a.kind] = Math.max(m[a.kind], a.k * Math.min(1, u / 0.3, (a.d + 0.6 - u) / 0.6)); }
        if (this.on && !jump) for (const [k, L] of [["say", F.says], ["snd", F.snds], ["aud", F.auds]]) for (const q of L) { if (q.t > t) break; if (q.t > t0) this.on(k, q); }
    }
    light(p) { const L = this; L.hemi.color.set((p.hemi || ["#fff"])[0]); L.hemi.groundColor.set((p.hemi || ["", "#8a7a70"])[1]); L.hemi.intensity = p.hemiK != null ? p.hemiK : 1.5; L.key.color.set(p.key || "#FFF1DC"); L.key.intensity = p.keyK != null ? p.keyK : 2.4; const a = p.at || [4, 7, 6]; L.key.position.set(...a); L.rim.color.set(p.rim || "#9FC4FF"); L.rim.intensity = p.rimK != null ? p.rimK : 1; L.rim.position.set(-a[0], a[1] * 0.7, -a[2]); L.scene.background.set(p.sky || "#000"); if (p.fog) { L.fog.color.set(p.fogC || p.sky || "#000"); L.fog.near = p.fog[0]; L.fog.far = p.fog[1]; L.scene.fog = L.fog; } else L.scene.fog = null; L.grade = p.grade || null; }
    actor(id, t, dt, beat, jump, set) {
        const F = this.F, a = this.A[id], p = a.p, o = p.obj, T = a.c.track, k = T.K[T.idx(t)], v = T.look(k, t, _a); o.visible = v.set === set; if (!o.visible) { a.x = v.x; a.z = v.z; a.hid = true; return false; }
        const cut = jump || a.hid; a.hid = false; const vx = v.moving ? (v.x - a.x) / Math.max(1e-3, dt) : 0, vz = v.moving ? (v.z - a.z) / Math.max(1e-3, dt) : 0, sp = cut ? 0 : Math.min(4, Math.hypot(vx, vz)); a.x = v.x; a.z = v.z; a.sit = v.sit; a.y = v.y;
        let h = v.h; if (sp > 0.4) h = Math.atan2(vx, vz); else if (typeof h === "string") { this.whereIs(h, t, _h1); h = Math.atan2(_h1.x - v.x, _h1.z - v.z); }
        let d = h - a.ry; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; a.ry += cut ? d : d * Math.min(1, dt * 9);
        let g = null; for (const q of F.acts) { if (q.t > t) break; if (q.who === id) g = q; } if (g && g !== a.g) { a.g = g; if (t - g.t < 1.2) p.act(g.name, g.d); }
        const ln = this.line, talk = !!(ln && ln.who === id); p.update(dt, { walk: sp, talk: talk && !v.sit, idle: false, sit: v.sit > 0.5 });
        let mv = null; for (const m of F.dances) if (m.who === id && t >= m.t0 && t < m.t1) mv = m; if (mv) a.mv = mv; a.w = cut ? (mv ? 1 : 0) : cl(a.w + (mv ? dt : -dt) / 0.22);
        let dx = 0, dz = 0, hop = 0, yaw = 0; if (a.w > 0 && a.mv) { const G = pose(a.mv.move, Math.max(0, (t - a.mv.t0) * 2) * a.mv.rate, a.mv.i, a.mv.n, false); apply(p, G, ease(a.w) * (p.action ? 0.35 : 1)); dx = G.dx * a.w; dz = G.dz * a.w; hop = G.hop * a.w; yaw = G.yaw; }
        if (p.mouth) { const w = talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 12.5 + id.length)) : 0; p.mouth.scale.set(1 - 0.1 * w, 1 + 2.2 * w, 1); }
        o.position.set(v.x + dx, v.y + hop, v.z + dz); o.rotation.y = a.ry + yaw; return true;
    }
    whereIs(who, t, out) { const q = this.F.cast[who] || this.F.props[who]; if (!q) return out.set(0, 0, 0); const v = q.track.at(t, _b); return out.set(v.x, v.y, v.z); }
    camera(t, s, cut) {
        const F = this.F, i = F.shots.indexOf(s), end = i + 1 < F.shots.length ? F.shots[i + 1].t : F.len, s0 = s.from != null ? s.from : s.t, u = cl((t - s0) / Math.max(0.4, end - s0)), C = this.cam; let fov = s.fov || 40;
        if (s.k === "wide") { _e.set(...s.eye); _l.set(...s.at); const q = s.d ? ease((t - s0) / s.d) : ease(u); if (s.to) _e.lerp(_d.set(...s.to), q); if (s.atTo) _l.lerp(_d.set(...s.atTo), q); if (s.fov2) fov += (s.fov2 - fov) * q; }
        else if (s.k === "cu") { this.head(s.who, _h1); const a = this.A[s.who], ry = (a ? a.ry : s.ry || 0) + s.side, D = (s.dist * (a ? a.c.scale || 1 : 1)) * (1 - s.push * u); _e.set(_h1.x + Math.sin(ry) * D, _h1.y + s.up * D * 3 + (s.high || 0), _h1.z + Math.cos(ry) * D); _l.copy(_h1); _l.y -= 0.05 * D; }
        else if (s.k === "two" || s.k === "over") { this.head(s.who, _h1); this.head(s.b, _h2); _d.subVectors(_h2, _h1).setY(0); const n = Math.max(0.3, _d.length()); _d.divideScalar(n);
            // (two people: from the side their faces are on)
            if (s.k === "two") { let sd = s.side; const A = this.A[s.who], B = this.A[s.b], look = (A ? -Math.sin(A.ry) * _d.z + Math.cos(A.ry) * _d.x : 0) + (B ? -Math.sin(B.ry) * _d.z + Math.cos(B.ry) * _d.x : 0); if (Math.abs(look) > 0.75) sd = Math.sign(look) * Math.abs(sd);        const D = Math.max(s.dist, n * 0.95 + 1.15) * (1 - s.push * u); _l.addVectors(_h1, _h2).multiplyScalar(0.5); _e.set(_l.x - _d.z * D * sd, _l.y + s.up * D, _l.z + _d.x * D * sd); _l.y -= 0.16; }
            else { _e.copy(_h1).addScaledVector(_d, -s.back * (1 - s.push * u)); _e.x += -_d.z * s.side; _e.z += _d.x * s.side; _e.y += 0.14; _l.copy(_h2); _l.addScaledVector(_d, 0).y -= 0.05; } }
        else if (s.k === "follow") { this.head(s.who, _h1); _e.set(_h1.x + s.eye[0], _h1.y + s.eye[1], _h1.z + s.eye[2]); _l.copy(_h1); _l.y += s.up; }
        // (a hand holds it: a breath of movement, and the big bumps)
        let j = 0.012; for (const q of F.shakes) { const w = t - q.t; if (w >= 0 && w < q.d) j += 0.09 * q.k * (1 - w / q.d); } const J = _l.distanceTo(_e) * 0.3; _l.x += j * J * Math.sin(t * (j > 0.02 ? 39 : 0.9)); _l.y += j * J * Math.sin(t * (j > 0.02 ? 47 : 1.3) + 2);
        C.position.copy(_e); C.lookAt(_l); if (Math.abs(C.fov - fov) > 0.001) { C.fov = fov; C.updateProjectionMatrix(); } this.focus = s.pan || 0;
    }
}
/** Steam, sparks, splashes, crumbs, confetti: placed by the time since their cue. */
class Fx {
    constructor(f) {
        const own = f.K.own, N = this.N = 140; this.f = f; this.M = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1); this.q = new THREE.Quaternion(); this.q0 = new THREE.Quaternion(); this.e = new THREE.Euler(); this.c = new THREE.Color();
        this.soft = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshBasicMaterial({ map: f.K.glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), N); this.hard = new THREE.InstancedMesh(own(new THREE.SphereGeometry(0.5, 7, 5)), own(new THREE.MeshStandardMaterial({ roughness: 0.6 })), N);
        for (const m of [this.soft, this.hard]) { m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); f.scene.add(m); }
    }
    set(t, L, set) {
        let n = 0, m = 0; const C = this.f.cam;
        for (const f of L) { if (f.t > t) break; const u = t - f.t; if (f.set !== set || u > f.d + 4) continue; if (f.on) this.f.head(f.on, _h2); else _h2.set(f.x, f.y, f.z); if (f.on) { _h2.y += f.dy || 0; _h2.x += f.dx || 0; _h2.z += f.dz || 0; } const c = [].concat(f.c || (f.name === "spark" ? ["#FFE27A", "#FFF6D0"] : f.name === "steam" ? "#cfe0ff" : ["#B4174B", "#D8306A"]));
            const N = f.n || 20; for (let i = 0; i < N; i++) {
                if (f.name === "steam" || f.name === "spark") { if (n >= this.N) break; const life = f.name === "steam" ? 1.7 : 0.8, k = (u - r01(i, f.t) * f.d) / life; if (k < 0 || k > 1) continue; const st = f.name === "steam", w = f.w || (st ? 0.5 : 0.7), a = r01(i, 2) * 6.28, R = st ? w * r01(i, 4) * 0.5 : w * (0.25 + k * 0.9) * (0.4 + r01(i, 4)); this.M.compose(this.v.set(_h2.x + Math.cos(a) * R, _h2.y + (st ? k * 1.3 : Math.sin(a) * R + 0.2 * k), _h2.z + (st ? Math.sin(a) * R : (r01(i, 5) - 0.5) * w)), C.quaternion, this.s.setScalar((st ? 0.35 + k * 0.8 : 0.12 * (1 - k) + 0.03) * (f.size || 1))); this.soft.setMatrixAt(n, this.M); this.soft.setColorAt(n++, this.c.set(c[i % c.length]).multiplyScalar(st ? 0.16 * Math.sin(k * Math.PI) : 1.3 * (1 - k))); }
                else { if (m >= this.N) break; const conf = f.name === "confetti", k = u - (conf ? r01(i, 5) * f.d : 0); if (k < 0 || k > (conf ? 4 : 1.3)) continue; const a = r01(i, 2) * 6.28, w = f.w || 1; let x, y, z; if (conf) { x = _h2.x + (r01(i, 3) - 0.5) * w; y = _h2.y - k * (0.9 + r01(i, 7) * 0.5); z = _h2.z + (r01(i, 4) - 0.5) * w; } else { const V = w * (0.6 + r01(i, 3) * 1.2); x = _h2.x + Math.cos(a) * V * k; z = _h2.z + Math.sin(a) * V * k; y = Math.max(0.02, _h2.y + (1.6 + r01(i, 6) * 2) * k * (f.up || 1) - 4.9 * k * k); } const sz = (conf ? 0.07 : 0.05 + r01(i, 8) * 0.06) * (f.size || 1); this.e.set(k * 5 + i, i, k * 3); this.M.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e), this.s.set(sz, conf ? sz * 0.15 : sz, sz)); this.hard.setMatrixAt(m, this.M); this.hard.setColorAt(m++, this.c.set(c[i % c.length])); } } }
        for (const [q, k] of [[this.soft, n], [this.hard, m]]) { q.count = k; q.visible = k > 0; if (k) { q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; } }
    }
}
