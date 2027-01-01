// features/athome/lastnothing.js — 7.9 C, AFTER "nothing" (docs/next/home/cold.md; what it hangs in, and what S has for it: lastpicture.js). Nobody says a word.
// ✋ She opens. Bubbe with the pot, Ima with Bubbe's cart, Platz from down the hall, in her socks, with a chair of her own. There isn't enough room, and they all sit down. The lens goes in between them, past the lamp, turns round: and there's the window, and in it the roofs, the sea, the sun going down. And very far out, whose table it all is (faredge.js).
// THE LAMP AND THE SUN have the same fringe, and the lens goes from the one to the other. In the window one thing moves, very large and very slowly: a spoon that comes to rest. Nobody's sitting there.
// &k=0 … 1: the turn stands still there (they're all sitting)
import * as THREE from "three";
import { gfx } from "../../core/quality.js";
import { STILL } from "./still.js";
import { sat, stood } from "./fullroom.js";
import { REST } from "../fivemin/upstairs.js";
import { Bag } from "../fivemin/guests.js";
import * as PP from "../fivemin/people.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { makeCart, cartReady } from "../fivemin/cart.js";
import { pot } from "./lobbythings.js";
import { Ending as Told } from "./lasttold.js";
import { farEdge } from "./faredge.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
import { tone, noise } from "./sound.js";
/** Seconds: ✋ at most · it opens · they come in · they sit · in, round and up to the window · what's out there: before the spoon goes, while it goes, after */
export const T = { door: 6, opens: 0.8, in: 5.1, sits: 2.0, turn: 11, before: 1.6, lies: 4.4, after: 2.6 };
/** how late it is in her room, 0 morning … 1 night: the sun's going down */
const HOUR = 0.86, K = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("k");
export const need = () => Promise.all([PP.ready("lulu", "ima", "bubbe"), readyPlatz(), cartReady()]);

export class Ending {
    constructor(S) { this.S = S; this.t = 0; this.k = 0; this.out = 0; this.folk = []; this.stand = Told.prototype.stands; this.home = Told.prototype.home; }
    sets() {
        const S = this.S, own = S.R.own; S.hour = S.dusk = HOUR; const G = this.G = new THREE.Group(); S.set.add(G);
        const who = (n, f) => { const k = f.obj.scale.y, lap = { L: REST(k, 1, 0.13, 0.64, 0.26), R: REST(k, -1, 0.13, 0.64, 0.26) }; f.def = { ...f.def, poses: { ...f.def.poses, sofa: { spine: [0.04, 0, 0], chest: [0.03, 0, 0], neck: [0, 0, 0], head: [-0.02, 0, 0], ...sat(k, f, 0.46), ...lap }, brings: { spine: [0.02, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...stood, L: REST(k, 1, 0.17, 0.92, 0.30), R: REST(k, -1, 0.17, 0.92, 0.30) } } }; f.obj.visible = false; G.add(f.obj); if (f.feel) f.feel("calm"); const w = { n, f, v: 0 }; this.folk.push(w); return this[n] = w; };
        who("ima", PP.ima()); who("bubbe", PP.bubbe()); const p = who("platz", platz()).f; p.coat(0); p.holds({ pen: 0, book: 0, rule: false }); p.shoes(false);
        const thing = (b, name) => { const m = b.done(name); own(m.geometry); m.visible = false; G.add(m); return m; }, c = "#5f7f74", d = "#4d6a60";
        { const b = new Bag(); b.box(0.42, 0.035, 0.40, c, 0, 0.445, 0).box(0.40, 0.06, 0.03, c, 0, 0.88, -0.215).box(0.40, 0.10, 0.026, c, 0, 0.70, -0.205); for (const u of [-0.18, 0.18]) b.box(0.034, 0.48, 0.034, d, u, 0.68, -0.20).box(0.034, 0.44, 0.034, d, u, 0.22, -0.18).box(0.034, 0.44, 0.034, d, u, 0.22, 0.17).box(0.026, 0.026, 0.34, d, u, 0.17, 0); b.box(0.36, 0.026, 0.026, d, 0, 0.24, 0.17); this.chair = thing(b, "Chair"); }
        this.boxes = [0, 1].map(i => { const b = new Bag(); b.box(0.50, 0.44, 0.42, i ? "#b98d5c" : "#c09565", 0, 0.22, 0).box(0.07, 0.442, 0.424, "#d9c49a", 0, 0.221, 0).box(0.17, 0.06, 0.004, "#8a6238", 0.13, 0.32, 0.212); return thing(b, "Box" + i); });
        this.pot = pot(own); this.pot.visible = false; G.add(this.pot); const C = this.cart = makeCart(); C.level(0); C.tick(0); C.obj.visible = false; G.add(C.obj);
        const E = this.E = farEdge({ own, low: gfx.tier === "low" }), W = S.win; E.g.position.set(W.x, 0, W.z + 0.1); E.g.rotation.y = PI; E.g.visible = false; S.set.add(E.g); S.sits(); S.L.pose("sit" + S.pose_, 0); if (K != null) { this.still = true; this.seated(); this.way(+K); }
    }
    /** they've all sat down: Ima beside her, if there's room for two on what she sits on; Bubbe on one of the boxes from the move; Platz on her chair. Between the two of them there's a way for the lens */
    seated() {
        const S = this.S, me = S.life.p, x0 = S.mid, w = S.wide, z = 0.25, side = this.side = S.lamp_ && S.lamp_.p.x > me.x ? -1 : 1, a = S.sat_ ? S.facing(S.sat_) : 0, put = (q, x, z_, ry) => { q.f.obj.visible = true; q.f.obj.position.set(x, 0, z_); q.f.obj.rotation.y = ry; q.f.pose("sofa", 0); q.v = 0; q.f.look(null); }, at = (o, x, z_, ry) => { o.visible = true; o.position.set(x, 0, z_); o.rotation.y = ry; }, spot = u => { const s = S.place(new THREE.Group(), [[x0 + u * (w ? 1.18 : 0.86), z]], 0.24, 0, x => (x - x0) * u > 0.80 && (x - x0) * u < (w ? 1.7 : 1.06)); return s || { x: x0 + u * (w ? 1.18 : 0.86), z }; };
        const two = S.sat_ && ["couch", "bed"].includes(S.sat_.kind), ix = me.x + side * (two ? 0.56 : 0.72) * Math.cos(a), iz = me.z - side * (two ? 0.56 : 0.72) * Math.sin(a) + (two ? 0 : 0.15); put(this.ima, ix, iz, a); if (!two) at(this.boxes[1], ix, iz, a);
        const b = spot(side), p = spot(-side), turn = q => Math.atan2(x0 - q.x, -0.42 - q.z + 0.95); put(this.bubbe, b.x, b.z, turn(b)); at(this.boxes[0], b.x, b.z, turn(b)); put(this.platz, p.x, p.z, turn(p)); at(this.chair, p.x, p.z, turn(p)); this.gap = [(b.x + p.x) / 2, z];
        const o = this.pot; o.visible = true; this.bubbe.f.obj.add(o); o.position.set(0, 0.60 / this.bubbe.f.obj.scale.y, 0.27); const c = this.cart.obj, s = S.place(new THREE.Group(), [[b.x + side * 0.62, b.z - 0.25], [b.x + side * 0.1, b.z + 0.85]], 0.30); c.visible = !!s; if (s) { c.position.set(s.x, 0, s.z); c.rotation.y = -side * 0.5; }
    }
    /** (a cut: nobody's hair is still on its way from where she stood before) */
    still_() { for (let i = 0; i < 24; i++) { for (const w of this.folk) w.f.update(0.05, { sit: true }); this.S.L.update(0.05, { sit: true }); } }
    /** the way of the lens: [k, x, y, z, how far round (0: into the room … 1: to the window), down, fov] */
    get stops() { const S = this.S, w = S.wide, A = w ? STILL.wide : STILL.up, [gx, gz] = this.gap, W = S.win, s = -this.side, wx = W.x + W.w / 8, fx = (S.life.p.x + this.ima.f.obj.position.x) / 2; return [[0, S.mid, A.y, A.z, 0, A.down, A.fov], [0.28, fx, 1.50, gz + 1.0, 0, 8, w ? 42 : 54], [0.42, fx, 1.42, gz + 0.14, 0.05, 6, w ? 48 : 58], [0.52, gx - s * 0.10, 1.42, gz, 0.27, 2, w ? 48 : 60], [0.64, gx - s * 0.20, 1.40, gz + 0.04, 0.53, 4, w ? 48 : 60], [0.78, gx, 1.62, gz + 0.22, 1, 3, w ? 48 : 60], [0.88, W.x + (wx - W.x) * 0.5, 1.80, 1.35, 1, 5, w ? 44 : 54], [1, wx, 1.86, W.z - 0.18, 1, w ? 8.4 : 8, w ? 29 : 47]]; }
    way(k) {
        const S = this.S; this.k = k; const P = this.stops; let i = 0; while (i < P.length - 2 && k > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], h = c[0] - b[0], u = cl((k - b[0]) / h), q = [1, 2, 3, 4, 5, 6].map(j => { const m0 = i ? (c[j] - a[j]) / (c[0] - a[0]) * h : 0, m1 = i < P.length - 2 ? (d[j] - b[j]) / (d[0] - b[0]) * h : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * m1; });
        const inn = k > 0 && q[2] < 2.7; if (inn !== !!S.walled) S.wall(inn); this.E.g.visible = inn; if (S.flat.V.pane) S.flat.V.pane.visible = false; S.eye(k > 0 ? cam => { cam.position.set(q[0], q[1], q[2]); cam.rotation.set(-q[4] * PI / 180, this.side * cl(q[3]) * PI, 0, "YXZ"); cam.fov = q[5]; } : null);
    }
    /** somebody walks: [[x, z], …], meters a second */
    async goes(w, L, v) { const o = w.f.obj; o.visible = true; o.position.set(L[0][0], 0.004, L[0][1]); for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], m = Math.hypot(bx - ax, bz - az), to = Math.atan2(bx - ax, bz - az), was = i > 1 ? o.rotation.y : to; w.v = v; await this.S.Z.over(m / v, k => { if (this.sat_) return; o.position.set(lerp(ax, bx, k), 0.004, lerp(az, bz, k)); o.rotation.y = was + Math.atan2(Math.sin(to - was), Math.cos(to - was)) * soft(k * 2.5); }); } if (!this.sat_) w.v = 0; }
    async plays() {
        const S = this.S, L = S.L, H = S.life; if (this.still) return void await S.wait(1e6);
        // ✋ she opens
        L.look(new V3(S.doorX, 1.2, -2.6)); await S.hand(() => new V3(H.p.x, 0.66, H.p.z + 0.42), T.door); const seat = { ...H, p: { ...H.p } }; this.stand(); const A = this.home(), X = S.doorX, lens = u => S.eye(c => { c.position.copy(A.p); c.up.set(0, 1, 0); c.lookAt(A.to); c.fov = A.fov * (1 - 0.08 * u); }); lens(0); L.look(this.bubbe.f.B.head);
        this.bubbe.f.pose("brings", 0); this.ima.f.pose("brings", 0); this.platz.f.pose("brings", 0); this.pot.visible = true; this.holds = true; const B = this.bubbe.f.obj; B.visible = true; B.position.set(X, 0.004, -3.45); B.rotation.y = 0; noise(0.06, 0.12, 900); tone(196, 0.07, "triangle", 0.10, 150); await S.Z.over(T.opens, k => S.opens(soft(k))); H.mood = "smile";
        // in they come, and nobody waits to be asked
        void this.goes(this.bubbe, [[X, -3.45], [X - 0.05, -2.2], [X - 0.75, -1.15], [X - 1.05, -0.1]], 1.05); void S.wait(1.0).then(() => { this.pushes = true; return this.goes(this.ima, [[X + 1.7, -4.05], [X + 0.25, -4.05], [X, -3.4], [X - 0.1, -2.1], [X - 0.55, -1.35]], 1.45); }); void S.wait(2.3).then(() => { this.chair.visible = true; L.look(this.platz.f.B.head); return this.goes(this.platz, [[X - 1.7, -3.6], [X - 0.3, -3.6], [X + 0.02, -3.2], [X + 0.05, -2.3]], 1.15).then(() => { if (!this.sat_) this.platz.f.look(new V3(X + 0.05, 0, -1.9)); }); }); void S.Z.over(T.in, lens); await S.wait(T.in);
        // there isn't enough room, and they all sit down; Platz last
        this.sat_ = true; this.holds = this.pushes = false; S.opens(0); S.eye(null); Object.assign(H, seat, { p: Object.assign(H.p, seat.p) }); S.sits(); L.pose("sit" + S.pose_, 0); L.look(null); this.seated(); const p = this.platz.f, z0 = p.obj.position.z; p.pose("brings", 0); this.still_(); await S.wait(0.35); p.pose("sofa", 0.45); await S.wait(0.30); tone(150, 0.08, "triangle", 0.10, 90); noise(0.05, 0.10, 420); H.mood = "calm"; void z0; await S.wait(T.sits - 0.65);
        if (S.calm) this.way(1); else await S.Z.over(T.turn, k => this.way(k));
        S.seen_(); await S.wait(T.before); await S.Z.over(T.lies, k => { this.lies = k; }); this.lies = 1; this.rings = 0; tone(1480, 1.5, "sine", 0.035, 1470); tone(2230, 0.9, "sine", 0.014, 2220); tone(410, 0.22, "triangle", 0.03, 380); await S.wait(T.after);
    }
    every(dt) {
        this.t += dt; if (this.k >= 1) this.out += dt; if (this.rings != null) { this.rings += dt; this.E.rock = Math.exp(-this.rings * 1.5) * Math.sin(this.rings * 5.5); } this.E.lies(this.lies || 0).sun(0.55 * soft((this.k - 0.6) / 0.4) + 0.45 * cl(this.out / 9)).update(this.t);
        for (const w of this.folk) if (w.f.obj.visible) w.f.update(dt, this.sat_ || this.still ? { sit: true } : { walk: w.v });
        if (this.holds) { const f = this.bubbe.f.obj; f.updateMatrixWorld(true); this.pot.position.copy(f.localToWorld(new V3(0, 0.84 / f.scale.y, 0.30))); this.pot.rotation.y = f.rotation.y; if (this.chair.visible) { const p = this.platz.f.obj; p.updateMatrixWorld(true); this.chair.position.copy(p.localToWorld(new V3(0, 0.16 / p.scale.y, 0.44))); this.chair.rotation.y = p.rotation.y + PI; } }
        if (this.pushes) { const c = this.cart.obj, o = this.ima.f.obj; c.visible = o.visible; const h = o.rotation.y; c.position.set(o.position.x + Math.sin(h) * 0.98, 0, o.position.z + Math.cos(h) * 0.98); c.rotation.y = h; this.cart.tick(dt, this.ima.v, 0); }
    }
    away() { this.S.eye(null); this.cart.dispose(); for (const { f } of this.folk) { f.obj.removeFromParent(); if (f.free) f.free(); if (f.own && f.own.dispose) f.own.dispose(); } }
}
