// features/athome/pennight.js — THE OTHER SIDE OF THE STREET (season 2, chapter 4: 4.5): one scene, one night, one lens from the first second to the last. turnover.js: the whole street turns over, and nobody has to do anything but look. pen.js: Avenue K, and that one's hers. penfolk.js: who's in it.
// penbed.js: the back seat, 2:58, before all of it. pendawn.js: how they come out of the houses before that, and go home after it.
// By itself: storymode.html?storymode=1&athome=pen (&at=17: from that second on, -10.8 is the street · &from=offer: the pen is held out to her · &from=pen: she has it already).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import * as HUD from "../../hud.js";
import * as talk from "../fivemin/talk.js";
import { fade } from "../fivemin/stage.js";
import { Turn, TURN, out, walked } from "./turnover.js";
import { Pen, GRAY } from "./pen.js";
import { boxes, fleet, wetGround, NIGHT, SEEN } from "./penlook.js";
import { Folks, needFolk } from "./penfolk.js";
import { Dawns, DAWN } from "./pendawn.js";
import { bed, needBed, BED } from "./penbed.js";
import { penears } from "./pensound.js";
import "./penlines.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), near = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, PI = Math.PI, turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export const need = () => Promise.all([needFolk(), needBed()]);
/** as a scene of chapter 4. o.end: it's over, and dark. She writes down: pen (it's in her pocket), looped (they drove a circle). She reads: capped (whoever never got Platz's pen to be put away: Platz thinks a moment longer before she holds it out) */
export async function open(o = {}) { const [{ gfx }, K] = await Promise.all([import("../../core/quality.js"), import("../fivemin/know.js"), need()]), sleeps = o.at === undefined && (o.from || "turn") === "turn" ? await bed() : null, N = new Across({ sleeps, low: gfx.tier === "low", know: K.know, doubts: "capped" in K.NAMES && !K.knows("capped"), ...o, end: () => { const go = o.end || o.then; if (go) void fade(1, 0.9).then(() => { go(); if (o.trial) fade(0, 0.6); }); } }); if (sleeps) { try { ctx.renderer.compile(N.road.scene, N.cam); } catch (e) { /* (then it's made when it's seen) */ } } return N; }
/** cars of the Parkway that are as good as those of Avenue K: so many · CLOSE: the lens when the two of them are what counts (the pen is held out; "That was straight.") · AT: where they stand and which way they look (PEN_AT: where she holds it out): she, Platz; while the pen changes hands, and while it draws */
const PEN_AT = [0.52, 1.0, 0.15], NEAR = 12, IMA = 40 + NEAR, CLOSE = [{ p: [0.5, 1.8, 6.9], a: [0.10, 1.15, -0.5], f: 50 }, { p: [0.5, 1.7, 6.2], a: [-0.7, 1.12, -0.5], f: 32 }], AT = { gives: [[0, 0, 1.15], [0.94, 0.02, -1.25]], draws: [[0, 0, PI], [0.74, 0.62, PI + 0.25]] };
/** after the landing, seconds: the man waves · she looks at the pen · she holds it out, and says so · Lulu takes it · the lens goes up · it's hers */
const GIVE = { waves: 0.3, thinks: 1.7, offers: 2.7, says: 3.3, takes: 5.0, has: 5.7, up: 6.0, rise: 2.8, hers: 7.4 }, END = { down: 0.4, fall: 3.0, says: 2.6, goes: 5.2, looks: 6.0, pocket: 9.0, over: 11.6 };
export class Across {
    constructor({ sleeps = null, low = false, at = DAWN.from, from = "turn", end = null, know = null, doubts = false } = {}) {
        this.low = low; this.doubts = doubts; this.end = end; this.know = know; this.t = from === "turn" ? at : TURN.end; this.u = from === "pen" ? GIVE.up : 0; const set = this.road = makeSet({ light: "night", sky: "#2a3654", shadows: false }), S = set.scene; S.fog = this.fog = new THREE.Fog("#2a3654", 50, 300); set.hemi.color.set("#8fa2d6"); set.hemi.groundColor.set("#262733"); set.hemi.intensity = 1.55; set.sun.color.set("#b4c6f6"); set.sun.intensity = 1.0; set.sun.position.set(-9, 16, 5);
        this.trash = []; const own = x => (this.trash.push(x), x), mat = own(new THREE.MeshLambertMaterial({ vertexColors: true })), wet = own(wetGround()); this.cam = set.camera; this.cam.near = 0.3; this.cam.far = 1500; this.L = { p: [0, 0, 0], a: [0, 0, 0], f: 50 }; this.L2 = { p: [0, 0, 0], a: [0, 0, 0], f: 50 };
        const F = this.fleet = fleet(41 + NEAR, S); this.T = new Turn(S, { own, mat, wet, fine: F, from: 40, slots: NEAR }); this.P = new Pen(S, { own, mat, paint: this.T.paint, fleet: F, van: IMA, low, trees: this.T.trees.map(([x, , z, ...k]) => { const [X, Z] = out(x, z); return [X, 0, Z, ...k]; }), cam: this.cam, end: () => { this.done = 0; } }); this.P.hears = (e, p) => this.hears(e, p);
        F.look(IMA, 3); F.shape(IMA, "minivan"); F.paint(IMA, "#8C6F86"); const K = this.K = new Folks(S, F, { low }), shape = this.shape = Array.from({ length: 41 + NEAR }, (_, i) => F.kinds[i]); K.man.into(3, shape[3]); K.ima.into(IMA, "minivan"); this.B = new Dawns(S, { fleet: F, folk: K, cup: [IMA - 1, IMA - 2], low });
        // a little light around the two of them that has no lamp: so one finds them from up there
        const pool = this.pool = new THREE.Mesh(own(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2)), own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: "varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float k; varying vec2 q; void main() { float r = dot(q, q); gl_FragColor = vec4(vec3(1.0, 0.93, 0.80) * k * (exp(-r * 5.0) - 0.0067) * step(r, 1.0), 1.0); " + SEEN + " }" }))); pool.renderOrder = 1; pool.frustumCulled = false; S.add(pool);
        // (and the same light for their faces: from the lens's side, for them alone it would be too dear, so it only shines when the lens is down there)
        this.ears = penears(); this.w = []; this.done = -1; this.did = new Set(); if (from === "pen") { this.K.D.p.holds({ pen: 0 }); this.K.D.does("offers", { what: "pen" }); this.K.D.update(1, {}); for (const k of ["waves", "thinks", "offers", "says", "takes"]) this.did.add(k); this.has(); this.u = GIVE.hers + 2; } this.step(0); /* (the street is there, and first there's the back seat) */ if (sleeps) { this.bed = sleeps; this.t = DAWN.from - BED.secs; sleeps.on = n => this.ears.bed(n); }
    }
    /** what's on the screen: the back seat, and then the street */
    get set() { return this.bed ? this.bed.set : this.road; }
    get R() { return this.P.R; } set log(L) { this.P.log = L; } get log() { return this.P.log; }
    once(k, f) { if (this.did.has(k)) return; this.did.add(k); f(); }
    hears(e, p) { this.ears.hears(e, p); if (e === "dark") this.ears.home(); if (e === "cross" && p.i < 2 && Math.random() < 0.3) { const d = this.K.all.find(q => (q.slot >> 1) === p.i); if (d && !d.f.doing) d.f.does("nod"); } if (e === "ring") this.looped = true; }
    has() { this.once("has", () => { this.K.takes(); if (this.know) this.know("pen", true); }); }
    update(dt, P) { dt = Math.min(dt, 0.05); talk.tick(dt); this.step(dt, P); }
    step(dt, P) {
        this.t += dt; NIGHT.t.value += dt; if (this.bed) { const s = this.t - DAWN.from + BED.secs; if (s < BED.secs) { this.ears.update(dt, { inside: true }); this.bed.update(dt, s); return; } this.wakes(); } const t = this.t, T = TURN, G = GIVE, K = this.K; if (t > T.end) this.u += this.doubts && this.u > G.thinks && this.u < G.offers ? dt * 0.4 : dt; const u = this.u; if (this.done >= 0) this.done += dt; this.P.update(dt, P); if (u > G.hers && !this.P.on) this.P.starts(); this.lens(dt); const y = this.cam.position.y, high = this.high = cl(y / 160); this.T.update(t, this.cam);
        if (t > 1.4 && t < 6) this.once("raises", () => { this.ears.sleeve(); if (K.D.now !== "raises") void K.D.does("raises", { hold: T.pen - 1.4 - 1.0 }); }); if (t > T.walk[0] - 0.4 && t < T.end) this.once("walks", () => { K.D.stop(); K.P.pose("stand", 0.4); });
        if (t >= T.end) { if (u > G.waves) this.once("waves", () => { K.man.f.does("hello", 1); K.P.look(this.man()); }); if (u > G.thinks) this.once("thinks", () => { K.P.look(null); }); if (u > G.offers) this.once("offers", () => { void K.D.does("offers", { what: "pen", to: this.point(...PEN_AT), look: K.L.B.head }); K.L.look(K.P.B.head); }); if (u > G.says) this.once("says", () => { void talk.say("oneavenue"); }); if (u > G.has) this.has(); if (u > G.up + 0.6) this.once("lets", () => { K.D.stop(); K.L.look(null); K.P.look(null); K.P.pose("behind", 0.8); }); }
        // (what one hears of it)
        if (t > T.on && t < T.pen) this.once("lights", () => this.ears.lights()); for (const [j, at] of this.T.when) if (t > at && t < at + 0.5) this.once("page" + j, () => this.ears.page(j)); if (t > 15.2 && t < T.end) this.once("note", () => this.ears.note()); const V = this.R.van, on = this.P.on; let go = t < T.end ? this.T.stir : 0, pan = 0; if (on) for (const p of this.R.P) if (p.z > -26 && p.z < 9) { const g = Math.min(1, Math.abs(p.vx) / 9) * 0.6; go += g * (1 - go); pan = p.x / 9; }
        this.ears.update(dt, { go, pan, high, van: V ? { near: cl(1 - Math.abs(V.z - 4) / 55) ** 2, pan: V.x / 6 } : null });
        // (who sits where: first in the cars that go past them on the Parkway, later in the ones on Avenue K)
        const later = t > 13; if (later !== this.later) { this.later = later; const S = later ? [1, 0, 2, 5] : this.T.near; K.some.forEach((d, i) => d.into(S[i] ?? -1, this.shape[S[i]])); }
        if (t < 0) { this.B.before(t, dt); if (t > DAWN.watch + 0.05) this.once("watch", () => { void K.D.does("watch", { secs: 1.5 }); this.ears.sleeve(); }); } else if (this.done < 0) this.B.away(); else if (this.done > 0.6) { if (!this.cars_) { this.cars_ = this.R.P.map(p => [p.x, p.z]); this.over_ = Math.sign(this.cars_.reduce((s, c) => s + c[0], 0)) || 1; } for (let i = 0; i < 40; i++) if (this.done > 0.9 + ((i * 1.7) % 4)) this.once("out" + i, () => { for (const d of K.all) if (d.slot === i) d.into(-1); this.fleet.empty(i); }); this.B.home(this.done, dt, this.cars_, this.over_); }
        this.P.draw({ from: t - T.on, big: near(1, 2.2, high), tall: near(3.6, 1.5, high), bright: near(near(0.66, 1, high), 1.5, cl((t - 13) / 3) * cl((T.end - t) / 3)) }); this.fleet.done(y > 45); this.two(t, u, high, dt); if (this.done >= 0) this.ends(this.done);
        if (this.R.van && this.R.van.z > -15) this.once("two", () => { K.ima.f.does("two", this.R.van.side < 0 ? 1 : -1); K.L.look(K.ima.f.B.head); K.P.look(K.ima.f.B.head); }); else if (this.did.has("two") && !this.R.van) this.once("byebye", () => { K.L.look(null); K.P.look(null); });
        K.update(dt, this.cam.position, { walk: this.speed, steers: s => (s < 0 ? 0 : s < 40 ? cl((this.R.P[s >> 1].dh || 0) * 0.9, -1, 1) : s === IMA ? (this.R.van ? this.R.van.h * 2 : 0) : cl(this.T.steer(s) * 1.4, -1, 1)) });
    }
    point(x, y, z) { return new THREE.Vector3(x, y, z); }
    man() { return this.K.man.f.B.head.getWorldPosition(new THREE.Vector3()); }
    /** where the two of them are */
    two(t, u, high, dt) {
        // (they walk side by side; at the corner Platz is at her right hand, and later half a step behind her)
        const { L, P } = this.K, w = walked(t, this.w), c = Math.cos(w[3]), s = Math.sin(w[3]), k = ease((t - TURN.walk[1] + 1.2) / 1.2), q = ease((u - GIVE.up) / 1.3), a = AT.gives, b = AT.draws, m = this.done >= 0 ? ease((this.done - 0.6) / 1.4) : 0; this.speed = t > TURN.walk[0] && t < TURN.walk[1] && dt ? Math.min(2.1, Math.abs(w[2] - (this.was ?? w[2])) / dt) : q > 0.02 && q < 0.98 || m > 0.02 && m < 0.98 ? 0.5 : 0; this.was = w[2];
        const put = (o, i, x, z, h) => { const at = j => near(near(a[i][j], b[i][j], q), a[i][j], m); o.position.set(near(x, at(0), k), 0, near(z, at(1), k)); o.rotation.y = turnTo(turnTo(turnTo(h, a[i][2], k), b[i][2], q), a[i][2], m); }; if (this.gone) { /* (she walks back to her car, past all of them, and counts) */ const G = this.gone; G.s += dt * 1.05; P.obj.position.set(a[1][0] + Math.sin(G.h) * G.s, 0, a[1][1] + Math.cos(G.h) * G.s); G.y = turnTo(G.y, G.h, 1 - Math.exp(-dt * 4)); P.obj.rotation.y = G.y; } else put(P.obj, 1, w[0] + c * 0.45, w[1] - s * 0.45, w[3]); put(L.obj, 0, w[0] - c * 0.45, w[1] + s * 0.45, w[3]);
        const aim = this.P.aim, on = q * (1 - m); if (on > 0) L.obj.rotation.y += aim[0] * 0.35 * on; if (u > GIVE.takes) this.K.points([aim[0] * 0.65 * on, near(0.35, aim[1], on)], ease((u - GIVE.takes) / 0.6) * (this.done > 0 ? 1 - ease((this.done - END.pocket) / 0.7) : 1), PEN_AT, 1 - ease((u - GIVE.has) / 0.7));
        this.pool.position.set((L.obj.position.x + P.obj.position.x) / 2, 0.06, (L.obj.position.z + P.obj.position.z) / 2); if (this.gone) this.pool.position.set(0.4, 0.06, 0); this.pool.scale.setScalar(near(2.6, 8.5, high)); this.pool.material.uniforms.k.value = near(0.30, 1.0, high);
    }
    /** everybody's over there, and it's dark */
    ends(d) {
        const K = this.K, E = END; if (d > E.says) this.once("straight", () => { this.said = talk.say("thatwasstraight"); }); if (d > E.goes) this.once("goes", () => { const go = () => { this.gone = { s: 0, h: PI - 0.07 * (this.over_ || 1), y: K.P.obj.rotation.y }; void K.D.does("counts", {}); }; go(); if (this.looped) void talk.say("thecircle", 0.6); });
        if (d > E.looks) this.once("looks", () => K.L.look(K.pen || null)); if (d > E.looks + 1.6) this.once("after", () => K.L.look(K.P.B.head)); if (d > E.pocket + 0.6) this.once("pocket", () => { if (K.pen) K.pen.removeFromParent(); K.L.look(null); if (this.know && this.looped) this.know("looped", true); }); if (d > E.over && talk.idle()) this.once("end", () => { if (this.end) this.end(); });
    }
    lens(dt = 0) {
        const L = this.L, c = this.cam, asp = innerWidth / innerHeight, N = CLOSE[asp > 1 ? 1 : 0]; if (this.B && this.B.lens(this.t, L)) { /* (before the lights go on) */ } else if (this.t < TURN.end) this.T.lens(this.t, N, L); else { const k = ease((this.u - GIVE.up) / GIVE.rise) * (this.done >= 0 ? 1 - ease((this.done - END.down) / END.fall) : 1), Q = this.P.lens(this.L2, dt); for (let i = 0; i < 3; i++) { L.p[i] = near(N.p[i], Q.p[i], k); L.a[i] = near(N.a[i], Q.a[i], k); } L.f = near(N.f, Q.f, k); }
        if (c.fov !== L.f || c.aspect !== asp) { c.fov = L.f; c.aspect = asp; c.updateProjectionMatrix(); } c.position.set(...L.p); c.lookAt(...L.a); c.updateMatrixWorld(); const v = cl((L.p[1] - 4) / 160); this.fog.near = near(60, 420, v); this.fog.far = near(330, 1100, v);
    }
    /** she's up: the back seat is thrown away, and there's the street */
    wakes() { const b = this.bed, seen = ctx.view === b.set.view; this.bed = null; if (seen) this.road.show(); b.free(); }
    free() { if (this.bed) { this.bed.free(); this.bed = null; } this.P.free(); this.T.free(); this.B.free(); this.K.free(); this.fleet.free(); for (const x of this.trash) x.dispose(); this.road.dispose(); this.ears.stop(); talk.hush(); HUD.prompt(""); }
}
