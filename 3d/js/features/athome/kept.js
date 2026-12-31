// features/athome/kept.js — 7.8 B, THE CHAIR (season 2, chapter 7; docs/next/home/cold.md). storymode.html?storymode=1&athome=kept (&from=house | two | gus | lights | phone: starts there · &pic=chair | lights&n=0…7: a still)
// She has sat down on 7.7's chair (clearatable.js › places). The cake goes one floor down, the house comes up for its chairs, the young woman takes her finger away, Gus brings the duster; the notebook goes into the drawer.
// ONE THING AFTER THE OTHER, and always the same ✋: whoever presses nothing sees it happen by itself after T8.asks seconds, whoever presses all the time sees every bit of it all the same. No order to get wrong, nothing that can be left open.
// NOBODY SAYS IT: beside her there's room for a second chair. One was standing there; its cup stays. That's all there is to see.
// THE SEVEN LIGHTS (T8 › light): what she puts down on the board is there outside, as large as life (nighttown.js), the room's a little darker and the window a little larger. Then the telephone; and the last picture is the first one, with one lamp in her hand. Then o.end().
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as X from "../fivemin/sound.js";
import * as PP from "../fivemin/people.js";
import * as talk from "../fivemin/talk.js";
import { CAST_, baby, hand, REST, SIDE } from "../fivemin/upstairs.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { Bag } from "../fivemin/guests.js";
import { needFullroom, fullroom, sat, stood, TOP, BACK, FRONT, HIGH } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { coldtable } from "./coldtable.js";
import { edge } from "./tablecloth.js";
import { Clear, FLOORS, PAST, places } from "./clearatable.js";
import { dusk, PIANO, CART } from "./dollhouse.js";
import { nightTown, SPOTS } from "./nighttown.js";
import { keptthings, NEXT, ROUND } from "./keptthings.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Hand } from "./hand.js";
import "./coldlines.js";
X.NEEDS.kept = ["lamp-hum", "chair-sits", "creak", "sleeve", "dial-jumps", "floor-ding", "door-opens", "cheer", "good-nights", "slippers-bunch", "slippers", "chair-out", "chair-next-door", "plate-soft", "lamp-notch", "key-hand", "little-door", "laugh", "pat", "paper", "string-letgo", "gold-drawer", "steps-down", "ring-night", "line", "hang-up", "window-on", "key-fob", "brake-soft", "bench", "sea-far"];
export const need = () => Promise.all([needFullroom(), readyCrowd(), PP.ready("lulu"), import("./everyevening.js")]);
export const open = async (o = {}) => { await need(); return new Kept(o, (await import("./everyevening.js")).Duster); };
/** seconds. asks: the ✋, then it goes by itself · sits … : how long one looks */
export const T8 = { sits: 3.0, asks: 4, goes: 1.5, dial: 1.6, below: 2.6, walk: 2.1, stays: 1.6, breath: 2.6, drawer: 1.1, light: 2.3, next: 1.15, whole: 3.4, last: 3.2 };
const IDS = Object.keys(SPOTS);
const V = (...q) => new V3(...q).normalize(), SEAT = 0.46, { sin, cos } = Math;
class Kept extends Scene {
    constructor(o, Duster) {
        super(o); const low = this.low = !gfx.T.shadows, wide = this.wide = isWide(), s = this.room = makeSet({ light: "indoor", shadows: !low, sky: "#1d1622" }), own = this.own = x => { s.own(x); return x; }; own.push = own;
        const u = this.u = fullroom({ wide, apart: true, people: false, open: true, coats: false, measures: wide ? { door: [2.25, 3.25], half: [-4.3, 4.0] } : { door: [1.95, 2.85], half: [-2.9, 3.5] } }); s.add(u.obj); u.lights(s); u.dummies(false); for (const q of u.obj.children) if (q.name === "Chairs" || q.name === "Laid") q.visible = false; this.L_ = u.L;
        const B = this.B = bigBoard({ wide, low }); u.board.add(B.obj); B.lit(1); const C = this.C = coldtable(u, B, { low }), T = this.T = nightTown({ low }); u.view.add(T.obj); s.camera.far = 1100; s.camera.updateProjectionMatrix();
        Clear.prototype.dial.call(this, own); this.lift.visible = false; this.needle.rotation.z = this.angle = this.to_ = PAST;
        // ── her, on the chair from 7.7
        const P = places(u.L, wide), [cx, cz] = P.seat, ry = P.ry; this.seat = [cx, cz, ry]; let f0 = 0, d = 9; for (let i = 0; i < 400; i++) { const e = edge(i / 400, 0.34), q = Math.hypot(e.x - cx, e.z - cz); if (q < d) { d = q; f0 = i / 400; } } this.f0 = f0; const K = this.K = keptthings(own, { C, low, f0, wide }); u.obj.add(K.obj);
        // the room as in 7.7: evening in the corners, something dark under the table and her chair; what rolled about in 7.2 (upright it stands behind us)
        { const [x0, x1] = u.L.half, S = wide ? [[x0 + 0.52, -0.55, PI / 2 + 0.10, PIANO()], [x1 - 0.40, -0.02, -0.45, CART()]] : [], L0 = u.L.lamp, under = (x, z, a, b, rx, rz, k) => k * Math.pow(Math.max(0, 1 - Math.hypot((x - a) / rx, (z - b) / rz)), 0.8); for (const [x, z, a, b] of S) { const m = b.done("Stands"); own(m.geometry); m.castShadow = false; m.position.set(x, 0, z); m.rotation.y = a; u.obj.add(m); }
            const m = dusk({ half: u.L.half, back: BACK, front: FRONT, high: HIGH, at: (x, z, y) => { const far = Math.hypot(x - L0[0], (z - L0[2]) * 0.92, y * 0.5), k = 0.62 * soft(cl((far - 1.9) / 3.6)); return y > 0.02 ? k : Math.max(k, k * 0.6 + under(x, z, -0.2, 0.25, 2.25, 1.75, 0.75) + under(x, z, cx, cz, 0.42, 0.42, 0.55) + S.reduce((q, [a, b]) => q + under(x, z, a, b, 0.62, 0.8, 0.7), 0)); } }); own(m.geometry); own(m.material); u.obj.add(m); }
        const f = PP.lulu({}), k = f.obj.scale.y, base = { neck: [0.02, 0, 0], ...sat(k, f, SEAT), L: REST(k, 1) }, tips = (x, y, z, more) => hand(k, -1, [x, y, z], [1, -0.4, -0.5], [0.10, -0.24, 0.95], [0.1, -0.97, -0.1], more), two = { g: 0.72, ix: 0.10, th: 0.35 }, holdsUp = hand(k, -1, [0.13, 0.97, 0.34], [1, -0.7, -0.4], [-0.35, 0.20, 0.90], [-0.8, 0.2, 0.4], { g: 0.85, th: 0.8 });
        f.def = { ...f.def, poses: { ...f.def.poses, does: { ...base, spine: [0.22, -0.06, 0], chest: [0.20, -0.08, 0], head: [0.22, -0.06, 0.05], R: tips(0.06, TOP + 0.12, 0.60, two) }, rests: { ...base, spine: [0.04, 0, 0], chest: [0.04, 0, 0], head: [-0.02, 0, 0], R: REST(k, -1) }, takes: { ...base, spine: [0.02, 0, 0], chest: [0.02, 0.10, 0], head: [-0.06, 0.25, 0], R: REST(k, -1), L: hand(k, 1, [0.26, 1.00, 0.26], [1, -0.6, -0.3], [0.35, 0.10, 0.9], [-0.3, 0.9, 0.1], { g: 0.3 }) },
            has: { ...base, spine: [0.04, 0, 0], chest: [0.04, 0, 0], head: [0.05, 0.10, 0], R: REST(k, -1), L: hand(k, 1, [0.24, 0.94, 0.24], [1, -0.7, -0.4], [-0.35, 0.30, 0.85], [-0.8, 0.2, 0.4], { g: 0.85, th: 0.8 }) }, keeps: { ...base, spine: [0.08, 0, 0], chest: [0.08, 0, 0], head: [0.20, -0.10, 0.03], R: holdsUp }, calls: { ...base, spine: [0.08, 0, 0], chest: [0.08, 0, 0], head: [0.16, -0.10, 0.08], R: holdsUp, L: hand(k, 1, [0.215, 1.14, 0.10], [1, -0.7, 0.1], [0.05, 0.9, 0.3], [-0.95, 0, 0], { g: 0.8, th: 0.7 }) } } };
        const L = this.L = this.person("lulu", f, s); L.put(cx, cz, ry); L.pose("rests", 0);
        { const b = new Bag(), sn = sin(ry), cs = cos(ry), bit = (a, d, y, w, h, t, c) => b.box(w, h, t, c, cx + a * cs + d * sn, y, cz - a * sn + d * cs, 0, ry, 0); bit(0, 0, SEAT - 0.02, 0.44, 0.04, 0.42, "#a8743f"); for (const y of [0.70, 0.90]) bit(0, -0.20, y, 0.44, 0.07, 0.03, "#a8743f"); for (const a of [-0.19, 0.19]) { bit(a, 0.18, SEAT / 2, 0.036, SEAT, 0.036, "#8a5a30"); bit(a, -0.20, 0.47, 0.036, 0.94, 0.036, "#8a5a30"); } const m = this.seat7 = b.done("Chair7"); own(m.geometry); s.add(m); }
        // ── whoever has a name, and whoever hasn't
        const who = (key, p, poses) => { const k = p.obj.scale.y, Q = {}; for (const [n, how] of Object.entries(poses)) Q[n] = { spine: [0.04, 0, 0], chest: [0.04, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...(/^(sits|finger)8$/.test(n) ? sat(k, p, SEAT) : stood), ...how(k, p) }; p.def = { ...p.def, poses: { ...p.def.poses, ...Q } }; const q = this.person(key, p, s); p.obj.visible = false; q.steps = () => this.E.step(); return q; }, down = (k, g) => hand(k, g, [0.20, 0.80, 0.08], [1, -0.1, -0.7], [-0.1, -0.95, 0.2], [-0.8, 0, -0.4], { g: 0.3 }), holds = k => hand(k, 1, [0.06, 0.915, 0.215], [1, -0.7, 0], [-0.80, 0.45, 0.1], [0, 0.1, -1], { g: 0.3 });
        this.winston = who("winston", CAST_.winston().wear({ hat: false }), { lifts8: k => ({ head: [0.10, 0, 0], L: down(k, 1), R: hand(k, -1, [0.25, 1.52, 0.20], [1, -0.4, -0.2], [0.35, 0.75, 0.5], [0.2, -0.3, 0.9], { g: 0.6 }) }) }); K.hat.visible = false;
        this.peg = who("peg", CAST_.peg(), { plate8: k => ({ L: SIDE(k, 1, 0.105, 0.94, 0.27), R: SIDE(k, -1, 0.105, 0.94, 0.27) }), puts8: k => ({ spine: [0.22, 0, 0], chest: [0.16, 0, 0], head: [-0.12, 0, 0.05], L: SIDE(k, 1, 0.105, 0.86, 0.50), R: SIDE(k, -1, 0.105, 0.86, 0.50) }) });
        this.gus = who("gus", CAST_.gus().wear({ duster: false }), { gives8: k => ({ spine: [0.10, 0, 0], head: [0.02, 0, 0.03], L: down(k, 1), R: hand(k, -1, [0.14, 1.02, 0.42], [1, -0.6, -0.3], [-0.10, 0.10, 0.98], [-0.5, 0.8, 0.1], { g: 0.85 }) }), has8: k => ({ L: down(k, 1), R: hand(k, -1, [0.17, 0.95, 0.24], [1, -0.7, -0.3], [-0.1, 0.4, 0.9], [-0.8, 0.1, 0.4], { g: 0.85 }) }) });
        this.mother = who("mother", CAST_.mother(), { baby8: k => ({ spine: [-0.02, 0, 0], head: [0.02, -0.06, -0.10], L: holds(k), R: down(k, -1) }), sits8: k => ({ head: [0.06, 0.04, -0.08], L: holds(k), R: REST(k, -1) }), finger8: k => ({ spine: [0.12, 0, 0], chest: [0.10, 0.06, 0], head: [0.04, 0, -0.06], L: holds(k), R: hand(k, -1, [0.05, TOP + 0.17, 0.56], [1, -0.5, -0.4], [0.12, -0.16, 0.97], [0, -0.98, -0.1], { g: 0.85, ix: 0.02, th: 0.7 }) }) }); baby({ p: this.mother.f }, own); this.mother.pose("baby8", 0);
        const c = this.c_ = crowd({ n: 5, area: [-9, 9, -9, 9], cast: [], seed: 23, shadow: !low }); u.obj.add(c.obj); c.people.forEach(p => { c.put(p, 2.4, BACK - 1.1); p.y = -9; }); c.obj.visible = false; this.strolls = [];
        // ── the telephone by the kitchen door (7.7's), and its cord, which is long enough
        { const p = P.phone, big = wide ? 1.35 : 1.10, blue = "#8fc4bc", put = (b, n) => { const m = b.done(n); own(m.geometry); m.castShadow = false; m.scale.setScalar(big); s.add(m); return m; }, b = new Bag().box(0.29, 0.44, 0.03, "#5a3a30", 0, 0.01, -0.030).box(0.20, 0.30, 0.07, blue, 0, 0, 0).box(0.22, 0.03, 0.09, "#79b0a8", 0, 0.155, 0.01).cyl(0.075, 0.075, 0.02, "#f3efe4", 0, -0.02, 0.040, PI / 2, 0, 0, 18).cyl(0.030, 0.030, 0.024, blue, 0, -0.02, 0.042, PI / 2, 0, 0, 12); put(b, "Telephone").position.set(...p); this.phone = p; this.horn = put(new Bag().rod([0, -0.085, 0.018], [0, 0.085, 0.018], 0.014, blue, 7).ball(0.030, 0.026, 0.026, blue, 0, 0.092, 0, 8).ball(0.030, 0.026, 0.026, blue, 0, -0.092, 0, 8), "Receiver"); this.cord = null; }
        const D = this.duster = new Duster(); s.add(D.g); D.g.visible = false;
        // ── her hand by itself: at the small house, at the window, at the drawer
        const H = this.hand_ = new Hand({ size: 1, sleeve: 2.4, thin: 0.85 }); H.grip = { g: 0.70, ix: 0.10, th: 0.35 }; s.add(H.g); H.g.visible = false; this.bits = bits(own, s); this.bit = this.bits.lamp;
        this.tip = new V3(-0.56, TOP + 0.20, -0.30);
        const at = (df, out, y) => { const e = edge(f0 + df, out); return [e.x, y, e.z]; }, from = (df, d, y) => { const e = edge(f0 + df, 0); return [e.x + sin(e.ry) * d, y, e.z + cos(e.ry) * d]; }, look = (a, b, up, w) => ({ up: [...a, ...b, up], wide: [...a, ...b, w] }), S1 = K.setsAt(new V3()), hx = S1.x, mid = at(NEXT / 2, 0.18, 1.02);
        this.SHOTS = { chair: { up: [-2.55, 2.55, 2.75, 0.62, 0.80, -0.55, 58], wide: [-3.00, 2.00, 2.20, 0.42, 0.88, -0.62, 42] },
            cake: look(from(0.040, 1.75, 1.75), at(0.028, 0.02, 1.00), 58, 38), terrace: { up: [hx + 0.10, 1.50, 0.92, hx + 0.01, 1.09, -0.10, 40], wide: [hx + 0.16, 1.46, 0.86, hx + 0.02, 1.09, -0.10, 32] }, dial: { up: [1.05, 1.62, -0.55, (u.L.door[0] + u.L.door[1]) / 2, 1.88, BACK, 62], wide: [1.10, 1.60, -0.60, (u.L.door[0] + u.L.door[1]) / 2, 1.86, BACK, 40] },
            house: { up: [-1.75, 2.10, 1.65, 1.25, 0.98, -1.15, 60], wide: [-2.35, 1.90, 1.55, 0.92, 1.02, -1.05, 46] }, hat: look(at(0.03, -1.30, 1.42), at(0.045, 0.50, 1.36), 56, 36), peg: look(from(0.0, 1.45, 1.55), at(0.030, 0.35, 1.02), 60, 38),
            two: look(from(NEXT / 2, 1.85, 1.80), mid, 60, 38), key: { up: [-0.20, 2.00, 0.72, -0.66, 1.00, -2.5, 50], wide: [-0.20, 2.00, 1.30, -0.62, 1.22, -2.6, 36] }, gus: look(from(0.02, 1.30, 1.50), at(0.028, 0.45, 1.16), 58, 38), drawer: look(at(NEXT + 0.009, 0.62, 1.74), at(NEXT + 0.009, 0.04, 0.70), 64, 42),
            // the seven lights: with every one of them the lens goes nearer (this.near, 0 … 1), till there's hardly any room left round the window
            lights: { up: S => { const e = S.near, z = lerp(0.95, -1.10, e), a = lerp(0.36, 0.215, e); return [u.L.win, 2.00, z, u.L.win, 2.00 - Math.tan(a) * (z + 2.75), -2.75, 62]; }, wide: S => { const e = S.near, z = lerp(1.45, -0.22, e), a = lerp(0.17, 0.165, e), x = u.L.win + lerp(0.10, 0, e); return [x, 2.00, z, x, 2.00 - Math.tan(a) * (z + 2.75), -2.75, 44]; } },
            phone: look(from(NEXT * 0.30, 1.95, 1.62), at(NEXT * 0.30, 0.18, 1.04), 60, 40) };
        this.dim(1); this.use(s, null); this.E = ears(); const pic = o.pic || ""; this.near = 0; if (pic || o.from === "lights" || o.from === "phone") { K.chairs.forEach(c => { c.off = true; }); K.cake.visible = false; K.piece.visible = true; K.tiny.visible = true; K.setsAt(K.tiny.position); K.book.visible = false; T.key(1, 1); const n = +(o.n ?? (o.from === "phone" ? 7 : 0)); IDS.forEach((id, i) => T.lit(id, i < n ? 1 : 0)); this.near = this.near_ = n / 7; this.dim(1 - n / 7); this.hover(0, 1); this.holds_(IDS[n] || "lamp"); L.pose("does", 0); this.cut(pic === "chair" ? "chair" : "lights"); if (pic) return; } else this.cut("chair"); this.go(() => this.runs());
    }
    /** 1: the lamp's on, as in 7.7 … 0: only the table has any light left */
    dim(k) { const s = this.room, q = this.lit0 || (this.lit0 = [s.hemi.intensity, s.sun.intensity]); this.u.lamp(lerp(0.0, 0.95, k)).kitchen(0).door(1); this.K.pool.material.uniforms.K.value = lerp(0.55, 1, k); q[2] = [lerp(0.16, 0.80, k), lerp(0.05, 0.75, k)]; s.hemi.intensity = q[0] * q[2][0]; s.sun.intensity = q[1] * q[2][1]; }
    angleTo(i) { this.to_ = PI * (1 - (i + 0.5) / FLOORS.length); if (this.angle === undefined) this.angle = this.to_; return this; }
    get arm() { return /^(terrace|key|drawer|lights)$/.test(this.shot); }
    /** ✋, and whoever doesn't: it goes by itself */
    async asked(where) { await this.hand(where, T8.asks); }
    /** the way in from the hall, round the table to f, and back out again. out: so far from the edge */
    way(f, back) {
        const [d0, d1] = this.u.L.door, D = (d0 + d1) / 2, W = [[D + 0.62, BACK - 1.10], [D + 0.10, BACK - 0.80], [D, BACK + 0.35]]; if (this.fD === undefined) { let d = 9; for (let i = 0; i < 400; i++) { const e = edge(i / 400, 0.8), q = Math.hypot(e.x - D, e.z - BACK - 0.55); if (q < d) { d = q; this.fD = i / 400; } } } const n = Math.max(1, Math.ceil(Math.abs(f - this.fD) / 0.03)), R = []; for (let i = 0; i <= n; i++) { const g = lerp(this.fD, f, i / n), by = Math.abs(g - this.f0) < 0.085 ? 1.05 : back ? 0.96 : 0.74, e = edge(g, by); R.push([Math.min(e.x, this.u.L.half[1] - 0.35), Math.max(e.z, BACK + 0.34)]); } const all = [...W, ...R]; return back ? all.reverse() : all;
    }
    /** somebody without a name walks: as a promise, like person.go */
    strolls_(p, way, v) { p.y = 0; return new Promise(res => { this.strolls.push({ p, way: way.map(q => [...q]), v, res }); }); }
    async fetches(i, go, face, near = 0) { const c = this.K.chairs[i], e = edge(c.f, 0.66), ring = []; for (let k = 1; near && k <= 4; k++) { const q = edge(lerp(near, c.f, k / 4), 0.80); ring.push([q.x, q.z]); } await go([...(near ? ring : this.way(c.f)), [e.x, e.z]]); this.E.folds(); await this.Z.over(0.45, k => { c.k = soft(k); }); c.by = face; await this.Z.over(0.3, k => { c.up = soft(k); }); await go(this.way(c.f, true)); c.off = true; if (face.f) face.f.obj.visible = false; }
    async runs() {
        const K = this.K, E = this.E, L = this.L, Z = this.Z, u = this.u, fr = this.o.from || "";
        if (!fr) {
            // ── 1. She sits. It creaks. The cake goes one floor down
            E.sits(); L.pose("rests", 0.4); await this.wait(T8.sits * 0.5); L.pose("does", 0.7); await this.wait(T8.sits * 0.5);
            this.cut("cake"); const c = K.cake.position, top = () => ({ x: c.x, y: TOP + 0.24, z: c.z }); await this.asked(new V3(c.x, TOP + 0.13, c.z)); L.hand = { ...top(), w: 0, left: true }; await Z.over(0.45, k => { L.hand.w = soft(k); }); E.takes(); await Z.over(0.35, k => { c.y = TOP + 0.07 * soft(k); L.hand.y = c.y + 0.24; }); await this.wait(0.15);
            this.cut("terrace"); K.cake.visible = false; L.hand = null; K.tiny.visible = true; const S = K.setsAt(new V3()), tip = this.tip; const puts = k => { const e = soft(k); tip.set(S.x + 0.10 * (1 - e), S.y + 0.050 + 0.15 * (1 - e), S.z + 0.10 * (1 - e)); K.tiny.position.copy(tip); K.tiny.position.y -= 0.050; }; puts(0); await Z.over(T8.goes, puts); K.tiny.position.copy(S); E.puts(); await Z.over(0.5, k => { tip.y = S.y + 0.050 + 0.12 * soft(k); tip.x = S.x + 0.09 * soft(k); }); await this.wait(0.5);
            // ── 2. The hand goes back to 12. Ding, one floor below
            this.cut("dial"); await this.wait(0.35); this.angleTo(FLOORS.length - 2); E.ding(); await this.wait(T8.dial); E.pours(); await this.wait(1.1); await this.said_("heresatable", 1.6); await this.wait(0.4);
        }
        // ── 3. Up the back stairs: only quickly for their chairs
        if (!fr || fr === "house") {
            K.cake.visible = false; this.cut("house"); L.pose("rests", 0.4); this.c_.obj.visible = true; E.comes(); const all = this.c_.people.map(async (p, i) => { await this.wait([0, 0.8, 2.0, 3.9, 5.6][i]); await this.fetches([4, 3, 1, 2, 6][i], w => this.strolls_(p, w, T8.walk + 0.15 * (i % 3)), { get x() { return p.x; }, get z() { return p.z; }, get h() { return p.yaw; } }); p.y = -9; });
            const W = this.winston, e = edge(this.f0 + 0.052, 1.05), w0 = this.way(this.f0 + 0.052); this.hatOn = true; const come = this.wait(4.0).then(() => W.put(...w0[0], 0)).then(() => W.go(w0, 1.7, Math.atan2(L.x - e.x, L.z - e.z))); await come; this.sees(L, W); await this.wait(0.2);
            this.cut("hat"); W.pose("lifts8", 0.45); this.lifts = 0; await this.wait(0.3); await Z.over(0.5, k => { this.lifts = soft(k); }); await this.wait(1.1); await Z.over(0.4, k => { this.lifts = 1 - soft(k); }); W.pose("stand", 0.4); const off = this.fetches(5, w => W.go(w, 1.7), W, this.f0 + 0.052); L.pose("does", 0.8); L.f.look(null); await this.wait(1.0);
            const P = this.peg, q = edge(this.f0 + 0.056, 0.42); const ps = edge(this.f0 + 0.125, 0.95); P.put(ps.x, ps.z, ps.ry); this.carries = true; K.piece.visible = true; P.pose("plate8", 0); void P.go([[q.x, q.z]], 1.3, q.ry); this.cut("peg"); const home = K.piece.position.clone(); await this.wait(1.5); P.pose("puts8", 0.5); await this.wait(0.45); this.carries = false; const from = K.piece.position.clone(); await Z.over(0.35, k => { K.piece.position.lerpVectors(from, home, soft(k)); }); E.plate(); P.pose("stand", 0.5); this.sees(L, P); await this.wait(1.0);
            this.cut("house"); L.f.look(null); L.pose("does", 0.8); await Promise.race([Promise.all([...all, off, this.fetches(7, w => P.go(w, 1.6), P, this.f0 + 0.060)]), this.wait(6.5)]);
        }
        // ── 4. The young woman stays a moment longer
        if (fr === "phone") return void await this.rings_(); if (fr !== "lights") {
        if (!fr || /house|two/.test(fr)) {
            const M = this.mother, c = K.chairs[0], w = this.way(c.f), e = edge(c.f, 0.36); if (fr === "two") { K.cake.visible = false; K.piece.visible = true; K.chairs.slice(1).forEach(q => { q.off = true; }); }
            this.cut("two"); L.pose("does", 0.3); M.put(e.x, e.z, e.ry); M.pose("sits8", 0); await this.wait(1.0); M.pose("finger8", 0.6); await this.wait(1.3); this.sees(M, L); await this.wait(0.55); M.pose("sits8", 0.6); await this.wait(0.8);
            this.cut("key"); const T = this.T, by = k => { const e = soft(k); T.key(e, 0); this.tip.set(lerp(-0.20, -0.28, e), TOP + (this.wide ? 0.33 : 0.20), this.wide ? -0.50 : -0.62); }; by(0); await this.asked(() => _w.copy(this.tip).setY(this.tip.y + 0.06)); E.notch(); await Z.over(0.55, by); await this.wait(0.7); E.key(); await this.wait(0.5); E.door(); await Z.over(1.5, k => T.key(1, k)); await this.wait(0.5);
            this.cut("two"); this.sees(M, L); L.pose("rests", 0.5); this.sees(L, M); await this.wait(0.35); await Z.over(0.7, k => { M.nod = sin(k * PI); }); M.f.look(null); const o = edge(c.f - 0.004, 0.74); M.pose("baby8", 0.5); await Z.over(0.5, k => { M.x = lerp(e.x, o.x, soft(k)); M.z = lerp(e.z, o.z, soft(k)); }); E.folds(); await Z.over(0.45, k => { c.k = soft(k); }); c.side = 1; c.by = M; await Z.over(0.3, k => { c.up = soft(k); }); M.pose("stand", 0.3); void M.go([[o.x, o.z], ...this.way(c.f, true)], 1.5).then(() => { c.off = true; M.f.obj.visible = false; }); await this.wait(1.6); L.f.look(null); L.pose("does", 0.9); void w; await this.wait(T8.breath);
        }
        // ── 5. Gus is last
        const G = this.gus, g0 = this.way(this.f0 + 0.05), ge = edge(this.f0 + 0.050, 0.62), D = this.duster; if (fr === "gus") { K.chairs.forEach(q => { q.off = true; }); K.cake.visible = false; K.piece.visible = true; } G.put(...g0[g0.length - 1], 0); G.pose("has8", 0); D.g.visible = true; this.dusts = G; this.cut("gus"); void G.go([[ge.x, ge.z]], 1.0, Math.atan2(L.x - ge.x, L.z - ge.z)); L.pose("rests", 0.4); this.sees(L, G); await this.wait(0.7); this.sees(G, L); void this.said_("needsdusting", 0); await this.wait(2.4); G.pose("gives8", 0.5); L.pose("takes", 0.6); await this.wait(0.8); this.dusts = L; E.pat(); G.pose("stand", 0.5); L.pose("has", 0.6); await this.when(() => !talk.speaking(), 3); await this.wait(0.3); void G.go(this.way(this.f0 + 0.05, true), 1.4).then(() => { G.f.obj.visible = false; }); await this.wait(0.9); E.connie(); L.f.look(null); await this.wait(1.6);
        // the notebook: into the drawer, under the tissue paper
        this.cut("drawer"); D.g.visible = false; K.drawer.visible = true; const n = K.book, H = this.tip, N0 = n.position.clone(), out = k => { K.box.position.z = 0; K.drawer.position.copy(this.d0).add(_w.set(sin(K.drawer.rotation.y), 0, cos(K.drawer.rotation.y)).multiplyScalar(-0.30 * k)); }; this.d0 = K.drawer.position.clone(); out(0); H.copy(N0); E.lets(); await Z.over(0.4, k => { n.position.y = N0.y + 0.05 * soft(k); H.copy(n.position); }); K.string.visible = false; E.drawer(); await Z.over(0.6, k => out(soft(k))); const inn = K.drawer.localToWorld(new V3(0, 0.02, 0.20)); const a = n.position.clone(); E.tissue(); await Z.over(0.4, k => { K.tissue.rotation.x = 1.1 * soft(k); }); await Z.over(T8.drawer, k => { const e = soft(k); n.position.lerpVectors(a, inn, e); n.position.y += 0.16 * sin(e * PI); n.rotation.x = -PI / 2 * e; H.copy(n.position); }); await Z.over(0.4, k => { K.tissue.rotation.x = 1.1 * (1 - soft(k)); H.y = inn.y + 0.10 * soft(k); }); K.obj.updateMatrixWorld(true); K.drawer.attach(n); await Z.over(0.6, k => out(1 - soft(k))); E.shuts(); K.drawer.visible = false; await this.wait(0.4);
        n.visible = false; await this.lights_();
        }
        if (fr === "lights") await this.lights_(); await this.rings_();
    }
    /** what she has between her fingers, and all of the others away */
    holds_(id) { for (const k in this.bits) this.bits[k].visible = false; this.bit = this.bits[id]; this.has = id; this.down = false; }
    /** where the hand waits with it. The nearer the lens, the higher it's held: from the board up in front of the window, so it's always free and always at the same place in the picture. d: 0 up here … 1 put down, out of the picture */
    hover(d, up = 1) { const e = this.near, w = this.wide, x = this.u.L.win; this.tip.set(x + lerp(w ? 0.16 : 0.10, w ? 0.18 : 0.12, e), lerp(w ? 1.16 : 1.05, w ? 1.62 : 1.50, e) - d * lerp(0.13, 0.34, e) - (1 - up) * 0.5, lerp(w ? -0.42 : -0.55, w ? -1.22 : -1.80, e) - d * 0.10); return this.tip; }
    // ── 6 to 8. Seven things, each for somebody. She puts it down, and out there it's as large as life. The room's a little darker each time and the window a little larger
    async lights_() {
        const T = this.T, E = this.E, Z = this.Z; this.near = this.near_ = 0; this.hover(0, 0); this.holds_(IDS[0]); this.cut("lights"); this.T.key(1, 1); await Z.over(0.6, k => { this.hover(0, soft(k)); });
        for (let i = 0; i < IDS.length; i++) {
            const id = IDS[i]; await this.asked(() => _w.copy(this.tip).setY(this.tip.y + 0.075)); E.sleeve(); await Z.over(0.42, k => { this.hover(soft(k)); }); E.light(id); this.down = true;
            /* (the light has its own time, and doesn't wait for her: whoever goes on quickly has two of them opening at once) */ const n0 = this.near, d0 = 1 - i / 7; void Z.over(T8.light, k => { T.lit(id, k); }); await Z.over(T8.next, k => { const e = soft(k); this.near = lerp(n0, (i + 1) / 7, e); this.dim(lerp(d0, 1 - (i + 1) / 7, e)); this.hover(1 - 0.3 * e, 1 - 0.6 * e); });
            this.holds_(IDS[i + 1] || "lamp"); if (i === 6) this.mine = true; await Z.over(0.55, k => { this.hover(0.7 * (1 - soft(k)), 0.4 + 0.6 * soft(k)); });
        }
        await this.wait(T8.whole);
    }
    // ── 9. The telephone. And then the first picture once more
    async rings_() {
        const L = this.L, E = this.E, u = this.u, K = this.K; E.rings(); await this.wait(1.7); E.rings(); await this.wait(1.3);
        this.dim(0); L.f.look(null); L.pose("calls", 0); this.lamp_ = true; this.phoned = true; this.holds_("lamp"); this.cut("phone"); E.lifts(); await this.wait(0.9); await this.said_("isthisaman", 0); await this.wait(0.7); await this.said_("oneminute7", 0); await this.wait(0.5); E.hangs(); await this.wait(0.4);
        this.phoned = false; L.pose("keeps", 0); this.bits.halo.scale.setScalar(1.5); this.cut("chair"); void u; void K; await this.wait(T8.last); this.half = this.done = true; if (this.o.end && !this.gone) this.o.end();
    }
    /** one looks the other in the face */
    sees(a, b) { a.f.look(b.f.B.head); }
    async said_(id, least) { this.say(id); await this.when(() => talk.speaking(), 1.5); await this.when(() => !talk.speaking(), 5); if (least) await this.wait(Math.max(0, least - 1.2)); }
    every(dt) {
        const on = this.arm, K = this.K; this.hand_.g.visible = on; this.L.f.obj.visible = !on; if (this.shot === "key") this.holds_("lamp"); this.bit.visible = !!this.lamp_ || on && !this.down && /^(key|lights)$/.test(this.shot); this.bit.position.copy(this.tip); if (this.has !== "lamp") this.bit.position.y += 0.022; if (on) { if (this.shot === "drawer") { const s = sin(this.K.drawer.rotation.y), c = cos(this.K.drawer.rotation.y); this.hand_.put(this.tip, V(s * 0.3, -0.85, c * 0.3), V(s, -0.2, c), V(-s, 0.55, -c), V(-s, 0.7, -c), dt); } else this.hand_.put(this.tip, V(-0.80, -0.42, -0.42), V(-0.36, -0.86, 0.34), ...(this.shot === "lights" ? [V(0.80, lerp(0.10, -0.62, this.near), 0.50), V(0.80, lerp(0.05, -0.75, this.near), 0.50)] : [V(0.84, 0.18, 0.50), V(0.86, 0.14, 0.50)]), dt); }
        this.angle += (this.to_ - this.angle) * tau(dt, 7); this.needle.rotation.z = this.angle;
        for (const w of [...this.strolls]) { const p = w.p, q = w.way[0], dx = q[0] - p.x, dz = q[1] - p.z, l = Math.hypot(dx, dz), s = Math.min(l, w.v * dt); if (!w.on) { w.on = true; if (w.way.length > 6 && p.z < BACK - 0.8) { [p.x, p.z] = q; } this.c_.set(p, { stride: 0.95, armR: 0.25 }); } if (l > 1e-3) { p.x += dx / l * s; p.z += dz / l * s; const a = Math.atan2(dx, dz); p.yaw += Math.atan2(sin(a - p.yaw), cos(a - p.yaw)) * tau(dt, 8); } if (l < 0.06) { w.way.shift(); if (!w.way.length) { this.strolls.splice(this.strolls.indexOf(w), 1); this.c_.set(p, { stride: 0 }); w.res(true); } } }
        if (this.c_.obj.visible) this.c_.update(dt); this.B.update(dt); this.C.update(); this.u.update(dt); this.T.update(dt); K.update(); this.E.tick(dt);
        const s = this.room, q = this.lit0; s.hemi.intensity = q[0] * q[2][0]; s.sun.intensity = q[1] * q[2][1]; T_size(this); this.T.quiet(/^(key|lights)$/.test(this.shot) ? 0 : this.lamp_ ? 1 : 2); this.seat7.visible = !on; { const l = this.lampshade ??= this.u.obj.getObjectByName("Lamp"); if (l) l.visible = !(this.wide && this.shot === "lights"); } if (this.mine && !this.lamp_) this.u.glow([this.tip.x - 0.16, this.tip.y + 0.34, this.tip.z + 0.40]);
    }
    late() {
        if (this.lamp_) { /* the post through her hand, the light over it; it falls on her sleeve, on the table and on the place beside her */ const p = this.bit.position, a = this.L.f.B.handR.getWorldPosition(_v), sn = sin(this.L.h), cs = cos(this.L.h); p.copy(a); p.x += sn * 0.065 + cs * 0.012; p.z += cs * 0.065 - sn * 0.012; p.y += 0.085; this.bit.scale.setScalar(1.35); this.u.glow([p.x + sn * 0.10 - cs * 0.30, p.y + 0.10, p.z + cs * 0.10 + sn * 0.30]); this.bits.halo.visible = true; this.bits.halo.position.copy(p); this.bits.halo.position.y += 0.016; this.bits.halo.quaternion.copy(this.room.camera.quaternion); }
        { const r = this.horn, p = this.phone; if (!this.phoned) { r.position.set(p[0] - 0.02, p[1] + 0.02, p[2] + 0.080); r.rotation.set(0, 0, PI / 2); if (this.cord) this.cord.visible = false; } else { const b = this.L.f.B.head; b.getWorldPosition(r.position); b.getWorldQuaternion(r.quaternion); r.position.add(_w.set(0.235, 0.075, 0.055).multiplyScalar(this.L.f.obj.scale.y).applyQuaternion(r.quaternion)); r.quaternion.multiply(_q.setFromEuler(TILT));
            if (!this.cord) { const a = new V3(0, -0.10, 0.02).applyQuaternion(r.quaternion).add(r.position), z = new V3(p[0], p[1] - 0.15, p[2] + 0.02), P = [a, a.clone().add(_w.set(-0.10, -0.34, -0.05)), new V3(lerp(a.x, z.x, 0.42), 0.98, lerp(a.z, z.z, 0.55)), new V3(lerp(a.x, z.x, 0.80), 0.86, lerp(a.z, z.z, 0.88)), z], line = new THREE.CatmullRomCurve3(P), n = 420, Q = []; for (let i = 0; i <= n; i++) { const t = i / n, q = line.getPoint(t), w = t * PI * 2 * 70; Q.push(q.add(_w.set(0.013 * cos(w), 0.013 * sin(w), 0.008 * cos(w)))); } const m = this.cord = new THREE.Mesh(this.own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), n, 0.0045, 3)), this.own(new THREE.MeshStandardMaterial({ color: "#79b0a8", roughness: 0.6 }))); m.name = "Cord"; m.castShadow = false; this.room.add(m); } this.cord.visible = true; } }
        const K = this.K, W = this.winston, P = this.peg; if (this.hatOn) { const b = W.f.B.head; b.getWorldPosition(_v); b.getWorldQuaternion(_q); const k = W.f.obj.scale.y; _w.set(0, 0.265, 0.01).multiplyScalar(k).applyQuaternion(_q).add(_v); K.hat.quaternion.copy(_q); K.hat.visible = W.f.obj.visible; if (this.lifts) { W.f.B.handR.getWorldPosition(_u); _u.y += 0.05; const q = 0.20 * sin(this.lifts * PI); _w.lerp(_u, this.lifts); _w.y += q; _w.x -= cos(W.h) * q; _w.z += sin(W.h) * q; } K.hat.position.copy(_w); }
        if (this.carries) { const a = P.f.B.handL.getWorldPosition(_v), b = P.f.B.handR.getWorldPosition(_w); K.piece.position.copy(a).add(b).multiplyScalar(0.5); K.piece.position.y += 0.045; K.piece.position.x += sin(P.h) * 0.05; K.piece.position.z += cos(P.h) * 0.05; }
        if (this.mother.nod) this.mother.f.B.head.rotation.x += 0.22 * this.mother.nod;
        const o = this.dusts; if (o && this.duster.g.visible) { const b = o === this.L ? o.f.B.handL : o.f.B.handR; b.getWorldPosition(_u); this.duster.holds(b, _w.set(_u.x + 0.10 * sin(o.h) + (o === this.L ? 0.16 * cos(o.h) : 0), _u.y + 0.30, _u.z + 0.10 * cos(o.h) - (o === this.L ? 0.16 * sin(o.h) : 0))); }
    }
    away() { this.E.stop(); this.hand_.free(); this.duster.dispose(); this.c_.dispose(); this.C.dispose(); this.B.dispose(); this.T.dispose(); this.u.dispose(); }
}
const TILT = new THREE.Euler(-0.45, -PI / 2, 0), T_size = S => { const h = S.room.camera && innerHeight * Math.min(2, ctxRatio()); S.T.size(h); }, ctxRatio = () => (globalThis.devicePixelRatio || 1);
const _u = new V3(), _v = new V3(), _w = new V3(), _q = new THREE.Quaternion();
/** what one hears. The house below stays under it, a floor away, till they've all gone down */
function ears() {
    void X.load("kept"); const E = X.mouth(), p = (n, o) => E.play(n, o); let last = 0; return {
        sits() { p("creak", { vol: 0.7 }); p("chair-sits", { vol: 0.6 }); }, takes() { p("plate-soft", { vol: 0.5 }); p("sleeve", { vol: 0.4 }); }, puts() { p("plate-soft", { vol: 0.35, rate: 1.5 }); }, ding() { p("dial-jumps", { vol: 0.7 }); p("floor-ding", { vol: 0.8, late: 0.18, hz: 5000 }); }, pours() { p("door-opens", { vol: 0.5, hz: 1400 }); p("slippers-bunch", { vol: 0.8, hz: 1400, late: 0.3 }); p("cheer", { vol: 0.7, hz: 1300, late: 0.7 }); },
        sleeve() { p("sleeve", { vol: 0.35 }); }, light(id) { p("window-on", { vol: 0.45, hz: 5000 }); if (id === "door" || id === "clocks") p("little-door", { vol: 0.32, hz: 2600, late: 0.35 }); if (id === "spot") p("brake-soft", { vol: 0.25, hz: 1800, late: 0.5 }); }, rings() { p("ring-night", { vol: 0.55 }); }, lifts() { p("hang-up", { vol: 0.35, rate: 1.2 }); }, hangs() { p("hang-up", { vol: 0.5 }); },
        comes() { p("slippers-bunch", { vol: 0.6 }); p("slippers-bunch", { vol: 0.5, late: 1.6 }); }, step() { if (E.now() - last > 0.16) { last = E.now(); p("slippers", { vol: 0.25 }); } }, folds() { p("chair-out", { vol: 0.35, rate: 1.15 }); }, plate() { p("plate-soft", { vol: 0.8 }); }, notch() { p("lamp-notch", { vol: 0.8 }); }, key() { p("key-hand", { vol: 0.5, hz: 3500 }); }, door() { p("little-door", { vol: 0.5, hz: 3500 }); }, pat() { p("pat", { vol: 0.4 }); }, connie() { p("laugh", { vol: 0.6, hz: 1900 }); p("steps-down", { vol: 0.4, hz: 1900 }); }, lets() { p("string-letgo", { vol: 0.7 }); }, drawer() { p("gold-drawer", { vol: 0.5, take: 1 }); }, tissue() { p("paper", { vol: 0.4, secs: 1.2 }); }, shuts() { p("gold-drawer", { vol: 0.6, take: 2 }); },
        tick() { E.to("lamp-hum", 0.09, { tc: 0.6 }); E.tick(); }, stop() { E.stop(0.4); X.free("kept"); },
    };
}

/** the seven things, and the one lamp: each as large as two fingers can hold it, hanging from them a little */
function bits(own, s) {
    const R = {}, add = (id, f, o) => { const b = new Bag(); f(b); const m = R[id] = b.done("Bit_" + id); own(m.geometry); if (o) m.material = own(new THREE.MeshBasicMaterial({ vertexColors: true })); m.castShadow = false; m.visible = false; s.add(m); };
    add("benches", b => { b.box(0.075, 0.005, 0.022, "#d2925a", 0, -0.028, 0).box(0.075, 0.020, 0.004, "#d2925a", 0, -0.010, -0.010); for (const x of [-0.03, 0.03]) b.box(0.005, 0.022, 0.020, "#6a5048", x, -0.040, 0); });
    add("door", b => b.box(0.044, 0.078, 0.007, "#b7aebf", 0, -0.036, -0.003).box(0.034, 0.068, 0.009, "#4f8f86", 0, -0.038, 0).ball(0.0035, 0.0035, 0.0035, "#e8c878", 0.011, -0.040, 0.006, 7).box(0.056, 0.006, 0.030, "#a9a2b4", 0, -0.077, 0.010));
    add("clocks", b => { b.cyl(0.030, 0.030, 0.007, "#ffd76a", 0, -0.030, 0, PI / 2, 0, 0, 22); for (let i = 0; i < 10; i++) b.box(0.005, 0.014, 0.004, "#ffd76a", 0.041 * sin(i * PI / 5), -0.030 + 0.041 * cos(i * PI / 5), 0, 0, 0, -i * PI / 5); });
    add("spot", b => { b.box(0.090, 0.003, 0.050, "#5b6072", 0, -0.030, 0); for (const x of [-0.040, 0.040]) b.box(0.004, 0.004, 0.044, "#f4f1e6", x, -0.029, 0); b.box(0.084, 0.004, 0.004, "#f4f1e6", 0, -0.029, 0.022); });
    add("bubbe", b => { b.cyl(0.003, 0.004, 0.040, "#7a5e52", 0.012, -0.040, 0, 0, 0, 0, 7).ball(0.028, 0.022, 0.025, "#86b070", 0.010, -0.010, 0, 14).box(0.042, 0.004, 0.014, "#d2925a", -0.012, -0.048, 0.012).box(0.042, 0.012, 0.003, "#d2925a", -0.012, -0.038, 0.005); });
    add("sea", b => { for (let i = 0; i < 9; i++) b.box(0.0135, 0.003, 0.020, i % 2 ? "#7fb4e0" : "#5b93cc", -0.052 + i * 0.013, -0.018 + 0.006 * sin(i * 1.3), 0, 0, 0, 0.45 * cos(i * 1.3)); });
    add("kitchen", b => { b.box(0.092, 0.040, 0.007, "#b7aebf", 0, -0.026, 0); for (const x of [-0.029, 0, 0.029]) b.box(0.020, 0.030, 0.009, "#ffdf9a", x, -0.026, 0.001); });
    add("lamp", b => b.cyl(0.0035, 0.0045, 0.10, "#5a4a3c", 0, -0.045, 0, 0, 0, 0, 8).cyl(0.016, 0.018, 0.005, "#5a4a3c", 0, -0.095, 0, 0, 0, 0, 14).ball(0.017, 0.017, 0.017, "#ffe6a8", 0, 0.012, 0, 14), true);
    { const m = R.halo = new THREE.Mesh(own(new THREE.PlaneGeometry(0.62, 0.62)), own(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;void main(){float k=max(0.,1.-length(u));gl_FragColor=vec4(vec3(1.,.66,.30)*(k*k*.42+pow(k,9.)*.8),1.);}" }))); m.name = "Halo"; m.renderOrder = 3; m.visible = false; s.add(m); }
    return R;
}
