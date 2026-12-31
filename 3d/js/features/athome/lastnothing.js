// features/athome/lastnothing.js — 7.9 C, AFTER "nothing" (docs/next/home/cold.md; what it hangs in, and what S has for it: lastpicture.js). Nobody says a word.
// Ima, Bubbe and Platz have come over, and they've all sat down. The lens goes in between them, past the lamp, turns round: and there's the window, and in it the roofs, the sea, the sun going down. And very far out, very faint, whose table it all is (faredge.js).
// GRAY: only the turn so far. (Still to come: ✋ she opens, the three of them come in, the chair.) &k=0 … 1: it stands still there
import * as THREE from "three";
import { gfx } from "../../core/quality.js";
import { STILL } from "./still.js";
import { sat } from "./fullroom.js";
import { REST } from "../fivemin/upstairs.js";
import { Bag } from "../fivemin/guests.js";
import * as PP from "../fivemin/people.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { makeCart, cartReady } from "../fivemin/cart.js";
import { pot } from "./lobbythings.js";
import { farEdge } from "./faredge.js";
import { PI, cl, soft } from "./stays.js";
/** Seconds: they sit · in and round and up to the window · what's out there */
export const T = { sits: 3.0, turn: 12, out: 8 };
/** how late it is in her room, 0 morning … 1 night: the sun's going down */
const HOUR = 0.86, K = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("k");
export const need = () => Promise.all([PP.ready("lulu", "ima", "bubbe"), readyPlatz(), cartReady()]);

export class Ending {
    constructor(S) { this.S = S; this.t = 0; this.k = 0; this.after = 0; this.folk = []; }
    sets() {
        const S = this.S, own = S.R.own, me = S.life.p; S.hour = S.dusk = HOUR; S.sits(); S.L.pose("sit" + S.pose_, 0); const x0 = S.mid, G = this.G = new THREE.Group(); S.set.add(G);
        // ── who has come. Ima beside her; two of them on chairs, and between those a way for the lens
        const who = (f, x, z, ry, seat = 0.46) => { const k = f.obj.scale.y; f.def = { ...f.def, poses: { ...f.def.poses, sofa: { spine: [0.04, 0, 0], chest: [0.03, 0, 0], neck: [0, 0, 0], head: [-0.02, 0, 0], ...sat(k, f, seat), L: REST(k, 1, 0.13, 0.64, 0.26), R: REST(k, -1, 0.13, 0.64, 0.26) } } }; f.obj.position.set(x, 0, z); f.obj.rotation.y = ry; G.add(f.obj); f.pose("sofa", 0); if (f.feel) f.feel("calm"); this.folk.push(f); return f; };
        const chair = (x, z, ry, c) => { const b = new Bag(); b.box(0.42, 0.03, 0.40, c, 0, 0.445, 0).box(0.42, 0.44, 0.03, c, 0, 0.70, -0.20); for (const u of [-0.18, 0.18]) for (const v of [-0.17, 0.17]) b.box(0.035, 0.44, 0.035, c, u, 0.22, v); const m = b.done("Chair"); own(m.geometry); m.position.set(x, 0, z); m.rotation.y = ry; G.add(m); };
        const side = this.side = S.lamp_ && S.lamp_.p.x > me.x ? -1 : 1, a = S.sat_ ? S.facing(S.sat_) : 0, w = S.wide, z = 0.25, free = (x, d) => !S.things.some(q => q.body && !q.flat && Math.hypot(q.p.x - x, q.p.z - z) < d + Math.max(q.box.max.x, q.box.max.z)), at = u => { const D = w ? 1.18 : 0.86; for (const m of [0, 0.12, 0.24, 0.36]) if (free(x0 + u * (D + m), 0.24)) return x0 + u * (D + m); return x0 + u * D; }; this.ima = who(PP.ima(), me.x + side * 0.56 * Math.cos(a), me.z - side * 0.56 * Math.sin(a), a);
        const bx = at(side), px = at(-side), in_ = 1.0; this.bubbe = who(PP.bubbe(), bx, z, -side * in_); chair(bx, z, -side * in_, "#8f6b4a"); this.platz = who(platz(), px, z, side * in_); this.platz.coat(0); this.platz.holds({ pen: 0, book: 0, rule: false }); this.platz.shoes(false); chair(px, z, side * in_, "#5f7f74"); this.gap = [(bx + px) / 2, z];
        const p = this.pot = pot(own); p.position.set(0, 0.60, 0.27); this.ima.obj.add(p); const c = this.cart = makeCart(); c.level(0); c.tick(0); c.obj.position.set(bx + side * 0.06, 0, z + 0.78); c.obj.rotation.y = -side * 0.5; G.add(c.obj);
        const E = this.E = farEdge({ own, low: gfx.tier === "low" }), W = S.win; E.g.position.set(W.x, 0, W.z + 0.1); E.g.rotation.y = PI; E.g.visible = false; S.set.add(E.g); if (K != null) { this.k = +K; this.still = true; } this.way(this.k);
    }
    /** the way of the lens: [k, x, y, z, how far round (0: into the room … 1: to the window), down, fov] */
    get stops() { const S = this.S, w = S.wide, A = w ? STILL.wide : STILL.up, [gx, gz] = this.gap, W = S.win, s = -this.side, wx = W.x + W.w / 8, fx = (S.life.p.x + this.ima.obj.position.x) / 2; return [[0, S.mid, A.y, A.z, 0, A.down, A.fov], [0.28, fx, 1.50, gz + 1.0, 0, 8, w ? 42 : 54], [0.42, fx, 1.42, gz + 0.14, 0.05, 6, w ? 48 : 58], [0.52, gx - s * 0.10, 1.42, gz, 0.27, 2, w ? 48 : 60], [0.64, gx - s * 0.20, 1.40, gz + 0.04, 0.53, 4, w ? 48 : 60], [0.78, gx, 1.62, gz + 0.22, 1, 3, w ? 48 : 60], [0.88, W.x + (wx - W.x) * 0.5, 1.80, 1.35, 1, 5, w ? 44 : 54], [1, wx, 1.86, W.z - 0.18, 1, w ? 8.4 : 8, w ? 29 : 47]]; }
    way(k) {
        const S = this.S; this.k = k; const P = this.stops; let i = 0; while (i < P.length - 2 && k > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], h = c[0] - b[0], u = cl((k - b[0]) / h), q = [1, 2, 3, 4, 5, 6].map(j => { const m0 = i ? (c[j] - a[j]) / (c[0] - a[0]) * h : 0, m1 = i < P.length - 2 ? (d[j] - b[j]) / (d[0] - b[0]) * h : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * m1; });
        const inn = k > 0 && q[2] < 2.7; if (inn !== !!S.walled) S.wall(inn); this.E.g.visible = inn; if (S.flat.V.pane) S.flat.V.pane.visible = false; S.eye(k > 0 ? cam => { cam.position.set(q[0], q[1], q[2]); cam.rotation.set(-q[4] * PI / 180, this.side * cl(q[3]) * PI, 0, "YXZ"); cam.fov = q[5]; } : null);
    }
    async plays() { const S = this.S; await S.wait(T.sits); if (this.still) return void await S.wait(1e6); if (S.calm) this.way(1); else await S.Z.over(T.turn, k => this.way(k)); S.seen_(); await S.wait(T.out); }
    every(dt) { this.t += dt; if (this.k >= 1) this.after += dt; this.E.sun(0.6 * soft((this.k - 0.6) / 0.4) + 0.4 * cl(this.after / T.out)).update(this.t); for (const f of this.folk) f.update(dt, { sit: true }); }
    away() { this.S.eye(null); if (this.cart) this.cart.dispose(); for (const f of this.folk) { f.obj.removeFromParent(); if (f.free) f.free(); if (f.own && f.own.dispose) f.own.dispose(); } }
}
