// features/athome/mail.js — 3.5 MAIL (season 2, chapter 3; docs/next/home/up.md): storymode.html?storymode=1&athome=mail. The still picture, afternoon; it has become quite full in her room. She's standing up with her soup, because where would one sit. An envelope slides in under the door. Then two. Then they come like a deck of cards.
// ✋ or a finger on any of them: up it comes. They're all the same. Whoever does nothing: one lands in her soup. All its numbers are T.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { Stays, V3, PI, cl, lerp, soft } from "./stays.js";
import { hers } from "./chapter.js";
import { basket, fountain, envelopes, invitation, PAPER } from "./presents.js";
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.homemail = ["letter", "paper", "water-run", "street-day", "coin-row"];
/** Seconds: the stove, and nobody looks · until the first · until the two · until all of them · how long they keep coming · Mrs. Adler, after they've begun · how long she's asked · a card stays · another one may be had for so long */
export const T = { pots: 1.5, first: 0.9, two: 1.5, rest: 1.35, flow: 4.2, adler: 1.7, asks: 6.0, card: 2.3, more: 2.2, n: 54 };
export const need = () => Promise.all([import("./settle.js"), X.load("homemail")]);
export const open = o => hers({ ...o, make: Mail });
const LAG = 0.37, _v = new V3(), _q = new THREE.Quaternion(), _w = new V3();
export class Mail extends Stays {
    constructor(o) { super({ ...o, hour: 0.42 }); }
    sets() {
        this.shows(15, 50);
        const own = this.R.own, D = this.L.def.poses, q = D.soup, up = h => [h[0], h[1] + LAG, h[2]], wide = innerWidth >= innerHeight, P = this.flat.plan, dx = this.dx = -P.doorX, S = this.life; D.mailstands = { ...D.stand, spine: [0.03, 0, 0], chest: [0.03, 0, 0], head: [0.05, 0, 0], L: { ...q.L, h: up(q.L.h) }, R: { ...q.R, h: up(q.R.h) }, live: (Z, t) => { if (this.stop_) return; q.live(Z, t); } };
        // (she's where there's room, on that side of the door on which the room is)
        const near = this.flat.stops.reduce((b, c) => (Math.abs(c - dx) < Math.abs(b - dx) ? c : b)), side = this.side = near >= dx ? 1 : -1; this.at0 = dx + side * 0.42; const free = (x, z) => !S.full(x, z, {}); let at = null; for (const [u, z] of [[0.84, -0.9], [0.84, -0.5], [0.84, -0.1], [0.80, 0.3], [-0.84, -0.7], [-0.84, -0.2], [0.72, 0.5], [0.5, 0.4], [0.3, 0.5]]) if (free(dx + side * u, z)) { at = [dx + side * u, z]; break; } at = at || [dx + side * 0.5, 0.4]; const s2 = Math.sign(at[0] - dx) || side; this.at0 = (dx + at[0]) / 2; S.p.x = at[0]; S.p.z = at[1]; S.h = -s2 * 0.60; this.L.pose("mailstands", 0); S.mood = "calm"; S.phase = "still"; for (const T of this.things) if (T.kind === "lamp" || T.kind === "disco") T.on = false; this.middle(this.at0);
        const F = this.F = fountain(own), B = basket(own), m = this.mid, w = wide ? 1 : 0.5; this.place(F.obj, [[m - side * 1.9 * w, 0.2], [m + side * 2.0 * w, -0.4]], 0.34); this.place(B, [[m + side * 2.0 * w, 0.4], [m - side * 1.5 * w, -0.8]], 0.29); this.blooms(wide ? 12 : 8); this.potsOn(2);
        // the envelopes: where each comes out, where it lies in the end, and how
        const E = this.E = envelopes(own, T.n), R = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; this.set.add(E.mesh); this.mail = []; this.top = []; for (let i = 0; i < T.n; i++) { const a = -PI * 0.5 + (R(i, 1) - 0.5) * 2.5, d = i < 3 ? 1.15 + 0.32 * i : 0.55 + 1.75 * Math.sqrt(R(i, 2)); let x, z; if (i < 3) { x = at[0] - s2 * (0.40 + 0.20 * (i % 2)); z = at[1] + 0.02 + 0.24 * i; } else if (i % 3) { /* (all the way to the front) */ x = this.mid + (R(i, 1) - 0.5) * (wide ? 5.2 : 1.45); z = lerp(at[1] - 0.2, 2.25, R(i, 2)); } else { x = dx + Math.cos(a) * d * 0.85; z = -2.62 - Math.sin(a) * d; } if (Math.hypot(x - at[0], z - at[1]) < 0.26) z += 0.46; this.mail.push({ i, at: null, x0: dx + (R(i, 3) - 0.5) * 0.5, x, z, ry: (R(i, 4) - 0.5) * 2.2, ry0: (R(i, 5) - 0.5) * 0.5, hi: i < 3 ? 0 : 0.25 + 1.0 * R(i, 6), spin: (R(i, 7) - 0.5) * 9, y: 0, on: false }); }
        const inv = this.inv = invitation(own); this.card = new THREE.Group(); { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(1, 700 / 1024)), own(new THREE.MeshBasicMaterial({ map: inv, color: "#D8D4CC", toneMapped: false, depthFunc: THREE.AlwaysDepth }))); m.renderOrder = 20; const b = new THREE.Mesh(own(new THREE.PlaneGeometry(1.03, 0.715)), own(new THREE.MeshBasicMaterial({ color: "#5A3A22", transparent: true, opacity: 0.35, depthWrite: false }))); b.position.set(0.008, -0.014, -0.001); b.renderOrder = 19; this.card.add(b, m); this.grains = new THREE.Group(); for (const [x, y] of [[-0.31, 0.21], [0.24, -0.26], [0.33, 0.12], [-0.12, -0.29]]) { const g = new THREE.Mesh(own(new THREE.SphereGeometry(0.018, 10, 8).scale(1.3, 0.9, 0.5)), own(new THREE.MeshBasicMaterial({ color: "#D9B36C", depthTest: false, transparent: true }))); g.position.set(x, y, 0.004); g.renderOrder = 21; this.grains.add(g); } this.grains.visible = false; this.card.add(this.grains); } this.card.visible = false; this.set.add(this.card); this.up_ = null; this.picks = 0; this.ear = X.mouth(); this.listen();
    }
    listen() { const el = document.getElementById("scene"), f = e => { if (this.asks && !ctx.paused) { this.wants = this.nearest(e.clientX, e.clientY); this.asks.hit = true; } }; el.addEventListener("pointerdown", f); this.unhand = () => el.removeEventListener("pointerdown", f); }
    /** which one a finger means: the nearest that lies there */
    nearest(x, y) { let b = null, d = 1e9; for (const m of this.mail) if (m.on && m.i !== this.up_) { _v.set(m.x, m.y, m.z).project(this.set.camera); const e = Math.hypot((_v.x + 1) / 2 * innerWidth - x, (1 - _v.y) / 2 * innerHeight - y); if (e < d) { d = e; b = m.i; } } return b; }
    /** (well inside the picture: a thumb has to fit) */
    shown(m) { _v.set(m.x, m.y, m.z).project(this.set.camera); return Math.abs(_v.x) < (innerWidth >= innerHeight ? 0.6 : 0.78) && Math.abs(_v.y) < 1 - 60 / innerHeight; }
    /** those one can still see beside the card, the nearest first */
    get beside() { const w = innerWidth >= innerHeight, c = this.set.camera, L = this.mail.filter(q => q.on && q.i !== this.up_), out = L.filter(m => { _v.set(m.x, m.y, m.z).project(c); return Math.abs(_v.x) < 0.88 && _v.y > -0.88 && (w ? Math.abs(_v.x) > 0.62 : _v.y < -0.30); }); return (out.length ? out : L).sort((a, b) => b.z - a.z); }
    /** the one the hand is over: on top, near the front, in the picture */
    get first() { if (this.f_ == null) this.f_ = this.mail.filter(m => m.on && this.shown(m)).sort((a, b) => b.z + b.y * 9 - a.z - a.y * 9)[0]; return this.f_; }
    script() {
        return async () => {
            const M = this.mail, L = this.L, S = this.life; this.corner(this.kitchen); await this.wait(T.pots); this.corner(null); await this.wait(T.first); this.comes(M[0]); L.look(new V3(M[0].x, 0.62, M[0].z + 0.15)); await this.wait(0.8); this.stop_ = true; await this.wait(T.two - 0.8); this.comes(M[1]); await this.wait(0.22); this.comes(M[2]); await this.wait(T.rest); L.look(null);
            S.mood = "surprised"; L.act("gasp"); const t0 = this.t; let i = 3; const adler = this.wait(T.adler).then(async () => { for (const w of [0, 0.2, 0.4]) { this.below(1.25); await this.wait(0.2); void w; } if (!this.gone) await this.say("itsallforyou"); }); await this.when(() => { const k = cl((this.t - t0) / T.flow), n = 3 + Math.floor((T.n - 4) * (k * 0.35 + 0.65 * k * k)); while (i < Math.min(n, T.n - 1)) this.comes(M[i++]); return k >= 1; }, T.flow + 1); S.mood = "smile"; await adler;
            const got = await this.hand(() => { const m = this.first; return _w.set(m.x, m.y + 0.06, m.z); }, T.asks); if (got) await this.lifts(this.wants ?? this.first.i); else { // nobody wanted one: one goes and gets her
                const m = M[T.n - 1]; m.soup = true; this.comes(m); await this.wait(0.72); this.plop(); await this.wait(0.85); await this.lifts(m.i, true); }
            for (let k = 0; k < 2; k++) { this.wants = null; const again = await this.hand(() => { const m = this.beside[0]; return _w.set(m.x, m.y + 0.06, m.z); }, T.more); if (!again) break; await this.lifts(this.wants ?? M.find(q => q.on && q.i !== this.up_).i); }
            await this.wait(0.2); this.ends();
        };
    }
    comes(m) { m.at = this.t; if (!this.ear.play(m.i < 3 ? "letter" : "paper", { vol: m.i < 3 ? 0.7 : 0.16 + 0.10 * Math.random(), rate: m.i < 3 ? 1 : 1.3 + 0.7 * Math.random(), secs: m.i < 3 ? 0.8 : 0.16 })) noise(m.i < 3 ? 0.22 : 0.05, m.i < 3 ? 0.08 : 0.05, 2400); if (m.i > 2) { noise(0.035, 0.09, 1700 + 60 * (m.i % 12)); if (m.i % 6 === 0) rumble(0.08, 0.2, 30); } }
    plop() { const p = this.soup_; tone(210, 0.12, "sine", 0.22, 620); noise(0.10, 0.12, 900); rumble(0.3, 0.2, 80); this.life.mood = "doubt"; this.L.act("gasp"); if (p) for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; this.fx.emit(p.x, p.y, p.z, Math.cos(a) * 0.5, 1.1 + Math.random() * 0.7, Math.sin(a) * 0.5, 0.014 + Math.random() * 0.012, 0.6, i % 3 ? "#D9B36C" : "#F0DDB0", 6); } }
    /** one of them comes up before the lens and is what's in it */
    async lifts(i, wet = false) {
        const m = this.mail[i], c = this.set.camera, old = this.up_; this.picks++; if (this.ear.play("letter", { vol: 0.6, rate: 1.15 }) === false) noise(0.15, 0.08, 2200); tone(330, 0.06, "triangle", 0.08, 520); m.up = { t: this.t, x: m.px ?? m.x, y: m.py ?? m.y, z: m.pz ?? m.z }; m.on = false; this.up_ = i; await this.wait(0.42); if (old != null && this.mail[old]) { const o = this.mail[old]; o.up = null; o.gone = true; }
        m.up = { ...m.up, over: true }; this.card.visible = true; this.grains.visible = wet; this.cardT = this.t; tone(392 + 65 * this.picks, 0.22, "sine", 0.06); rumble(0.15, 0.1, 40); void c; await this.wait(T.card * (this.picks > 1 ? 0.45 : 1));
    }
    every(dt) {
        const E = this.E, m_ = this.ear, wide = innerWidth >= innerHeight, c = this.set.camera; m_.tick(); m_.to("street-day", 0.10, { tc: 0.8, hz: 1400 }); m_.to("water-run", 0.09, { tc: 0.5, hz: 2600 }); this.F.tick(this.t, dt, this.fx);
        for (const m of this.mail) {
            if (m.gone || m.at == null) { E.put(m.i, 0, -5, 0, 0, 0, 0); continue; } const secs = m.i < 3 ? 0.95 : 0.55 + m.hi * 0.32, k0 = cl((this.t - m.at) / secs), k = m.i < 3 ? 1 - (1 - k0) ** 3 : 1 - (1 - k0) ** 1.7;
            if (m.up) { const q = soft((this.t - m.up.t) / 0.42); if (m.up.over) { E.put(m.i, 0, -5, 0, 0, 0, 0); continue; } _v.set(0, 0, -0.95).applyQuaternion(c.quaternion).add(c.position); _w.set(m.up.x, m.up.y, m.up.z).lerp(_v, q); E.put(m.i, _w.x, _w.y + 0.25 * Math.sin(q * PI), _w.z, lerp(m.ry, 0, q), lerp(0, PI / 2 - 0.4, q), 1 + q * 0.6); continue; }
            if (m.soup) { const s = this.soup_ || _v.set(this.life.p.x, 1.1, this.life.p.z), t = cl((this.t - m.at) / 0.72), x = lerp(m.x0, s.x, t), z = lerp(-2.72, s.z, t), y = lerp(0.02, s.y, t) + 1.35 * Math.sin(t * PI) * (1 - t * 0.25); m.px = x; m.py = y; m.pz = z; E.put(m.i, x, y, z, m.ry0 + t * 7, t >= 1 ? 1.15 : t * 9, t >= 1 ? 0.72 : 1); continue; }
            if (k0 >= 1 && !m.on) { m.on = true; let h = 0.006; for (const q of this.top) if (Math.abs(q.x - m.x) < PAPER[0] * 0.8 && Math.abs(q.z - m.z) < PAPER[1] * 0.9) h = Math.max(h, q.y + 0.006); m.y = h; this.top.push(m); this.f_ = null; }
            const y = m.on ? m.y : lerp(0.004, 0.03, k) + m.hi * Math.sin(k * PI), tilt = m.on || m.i < 3 ? 0 : Math.sin(k * PI * 2 + m.i) * 0.9 * (1 - k); E.put(m.i, lerp(m.x0, m.x, k), y, lerp(-2.78, m.z, k), lerp(m.ry0, m.ry, k) + (1 - k) * m.spin * k, tilt);
        } E.done();
        if (this.card.visible) { const a = innerWidth / innerHeight, d = 1.0, h = 2 * d * Math.tan(c.fov * PI / 360), w = Math.min(h * a * (wide ? 0.62 : 0.92), h * 0.80 * 1024 / 700), q = soft((this.t - this.cardT) / 0.22), s = w * (0.72 + 0.28 * q + 0.05 * Math.sin(cl((this.t - this.cardT) / 0.34) * PI)); this.card.position.set(0, wide ? 0 : h * 0.06, -d).applyQuaternion(c.quaternion).add(c.position); this.card.quaternion.copy(c.quaternion).multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), -0.02 + 0.10 * (1 - q) * (this.picks % 2 ? 1 : -1))); this.card.scale.setScalar(s); }
    }
    /** the pot in her arm, the ladle in it; she's on her feet */
    potted() {
        const h = this.L.obj; if (!this.set_) return void super.potted(); this.lid.visible = false; this.ladle.visible = this.pot.visible = true; h.updateMatrixWorld(true); this.pot.position.set(0, 0.60 + LAG, 0.30).applyMatrix4(h.matrixWorld); this.pot.quaternion.copy(h.quaternion); this.soup_ = (this.soup_ || new V3()).copy(this.pot.position); this.soup_.y += 0.19; const B = this.L.B.handR; if (!B) return; B.getWorldPosition(_a); const e = soft((h.worldToLocal(_b.copy(_a)).y - 0.93 - LAG) / 0.13); _b.set(-0.02, 0.70 + LAG, 0.30).lerp(_c.set(0, 1.10 + LAG, 0.27), e).applyMatrix4(h.matrixWorld); const d = _b.subVectors(_a, _b).normalize(); this.ladle.quaternion.setFromUnitVectors(UP, d); this.ladle.position.copy(_a).addScaledVector(d, -0.20);
    }
    away() { this.unhand && this.unhand(); this.ear && this.ear.stop(); X.free("homemail"); }
}
const _a = new V3(), _b = new V3(), _c = new V3(), UP = new V3(0, 1, 0);
