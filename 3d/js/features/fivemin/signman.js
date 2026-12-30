// features/fivemin/signman.js — THE MAN ON THE LADDER (season 2), who puts up a sign that others decided on. People.js hands him out; how he's made: 3d/blender/fivemin/signman.py; his ladder and screwdriver: homethings.js (ready("signman") brings them along).
//   const m = signman(), l = ladder(); scene.add(l, m.obj): the ladder stands at l.position and leans to its own +z, on a post 0.70 away at the top.
//   m.atop(l): he stands on its third rung, his face to the post. work: he turns a screw at SCREW (in the ladder's own metres: 0.33 to his right, 2.38 up); m.onTurn = () => clink          over: he stops and looks back over his right shoulder, down (use m.look, too)
//   await m.down(secs): down he comes, rung by rung (m.goes(rung, secs): up or down to any), and a step back with the ladder upright in his hands          await m.folds(secs): it slides together (m.onClack), and goes on his shoulder. From there he walks as anybody, the ladder with him: m.obj is his again
//   stand · walk (with the ladder on his shoulder or without) · hat: two fingers to it · nod          moods: works · congrats · checks
import * as THREE from "three";
import { models } from "../../models.js";
import { Folk } from "./acting.js";
import { screwdriver, grips, RUNG, LEAN, WIDE } from "./homethings.js";
import { carrying } from "./carry.js";
import { ease } from "./townmen.js";
const sin = Math.sin, V = THREE.Vector3, HS = 1.10, Y = RUNG * Math.cos(LEAN), Z = RUNG * sin(LEAN), T = Math.tan(LEAN), FEET = [0.0125, -0.055];
/** the rung he works on; where the screw is: from him, and from the ladder */
export const AT = 3, HERE = [-0.33, 1.550, 0.470], SCREW = [HERE[0], HERE[1] + AT * Y + FEET[0], HERE[2] + AT * Z + FEET[1]];
const RAIL = [0, 1, T], rail = (g, y, off = 0.017) => [g * WIDE, y, 0.055 + y * T + off];
const N0 = { spine: [0.02, 0, 0], chest: [0.06, 0, 0], neck: [0.05, 0, 0], head: [-0.10, 0, 0], fL: [0.082, 0, 0.018, 0.20, 0], fR: [-0.082, 0, -0.008, -0.24, 0] }, HANG = (g, s) => ({ h: [g * 0.292, 0.895, 0.055], e: [g * 0.6, 0, -1], g: 0.34, free: true });
const UP = { stiff: true, spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.08, 0, 0], fL: [0.082, 0, 0, 0.06, 0], fR: [-0.082, 0, 0, -0.06, 0] };
const HOLDS = grips("L", rail(1, 1.17), RAIL, [-0.75, 0.1, -0.45], HS, { e: [1, -1, -0.3] });
const DRIVER = 0.165 + 0.06 * HS, AIM = new V(0.02, 0.30, 0.95).normalize().toArray();
const TOP = { on: "chest", at: [-0.222, 1.432, 0], by: [WIDE, 0.70, 0.017], u: [1, 0, 0], v: [0, 0.07, 1] };
const LOWER = [-0.250, 1.040, 0.150], ONIT = { h: LOWER, e: [-0.7, -0.6, -0.9], f: [0.10, -0.30, 0.95], p: [0.75, -0.62, -0.10], g: 0.72, ix: 0.70, th: 0.6 };
const SIGNMAN = {
    name: "Signman", still: "stand", seat: "stand", mood: "calm", eager: 0.9, step: { stride: 0.62, lift: 0.036, bob: 0.013, sway: 0.014, roll: 0.036, wide: 0.058, out: 0.20, long: 0.5 },
    moods: { works: { press: 0.45, squint: 0.35, browL: -0.10, browR: 0.25, mad: 0.12, head: [0, 0, 0.05] }, congrats: { smile: 0.72, squint: 0.20, browL: 0.55, browR: 0.55, head: [0.02, 0, 0.05] }, checks: { squint: 0.40, smirk: 0.30, browL: 0.50, browR: 0.05, head: [-0.03, 0, 0.10] }, calm: { smile: 0.16, heavy: 0.14, browL: 0.10, browR: 0.10, head: [0, 0, 0] } },
    poses: {
        stand: { ...N0, L: HANG(1), R: HANG(-1) }, walk: { ...N0, spine: [0.05, 0, 0], L: HANG(1), R: HANG(-1) },
        nod: { ...N0, L: HANG(1), R: HANG(-1), live(S, t) { S.head[0] += 0.20 * Math.max(0, sin(t * 7)) * Math.exp(-t * 1.2); } },
        hat: { ...N0, head: [-0.03, 0, 0.04], L: HANG(1), R: { in: "head", h: [-0.205, 1.618, 0.165], e: [-1, -0.8, 0.1], f: [0.42, 0.72, 0.42], p: [0.70, -0.60, -0.2], g: 0.55, ix: 0.10, th: 0.5 } },
        // ── on the ladder
        work: { ...UP, tool: true, hips: [-0.028, 0, 0], spine: [0.02, 0, 0.03], chest: [0.04, -0.12, 0.05], head: [-0.14, -0.20, 0.02], L: HOLDS, R: { h: HERE.map((x, i) => x - AIM[i] * DRIVER), e: [-0.9, -1, 0], f: AIM, p: [0.55, -0.80, 0.20], g: 0.80, ix: 0.74, th: 0.75 },
            live(S, t, p) { const q = t % 1.15, a = ease(q / 0.55), b = ease((q - 0.62) / 0.42), r = 1.15 * (a - b) - 0.45, P = [0.55, -0.80, 0.20], c = Math.cos(r), s = sin(r), F = AIM, X = [F[1] * P[2] - F[2] * P[1], F[2] * P[0] - F[0] * P[2], F[0] * P[1] - F[1] * P[0]]; S.R.p = P.map((x, i) => x * c + X[i] * s); S.R.h[2] -= 0.012 * sin(Math.PI * b); S.chest[1] += 0.02 * (a - b); const n = Math.floor(t / 1.15); if (p.turns !== n) { if (p.turns !== undefined && n > 0 && p.onTurn) p.onTurn(n); p.turns = n; } } },
        over: { ...UP, tool: true, turn: [0, -0.16, 0], spine: [0.05, -0.20, -0.02], chest: [0.06, -0.36, -0.04], neck: [0.05, -0.30, 0], head: [0.12, -0.52, 0], L: grips("L", rail(1, 1.17), RAIL, [-0.75, 0.1, -0.45], HS, { e: [1, -1, -0.3] }), R: { h: [-0.300, 1.120, 0.110], e: [-0.8, -0.8, -0.8], f: [0.10, 0.62, 0.72], p: [0.90, -0.30, 0.12], g: 0.80, ix: 0.74, th: 0.75 } },
        climb: { ...UP, L: HOLDS, R: grips("R", rail(-1, 1.17), RAIL, [0.75, 0.1, -0.45], HS, { e: [-1, -1, -0.3] }), live(S, t, p) { p.steps(S); } },
        // ── and off it
        lowers: { ...N0, spine: [0.04, 0, 0], chest: [0.06, 0, 0], head: [-0.10, 0, 0], L: { h: [0.205, 1.080, 0.215], e: [1, -0.9, -0.3], f: [-0.10, 0.45, 0.88], p: [-0.95, 0, -0.10], g: 0.72, ix: 0.70, th: 0.6 }, R: { h: [-0.205, 1.080, 0.215], e: [-1, -0.9, -0.3], f: [0.10, 0.45, 0.88], p: [0.95, 0, -0.10], g: 0.72, ix: 0.70, th: 0.6 }, live(S, t, p) { const k = p.lad ? p.lad.reach : 0, y = 0.36 * ease((k - 0.42) / 0.58); S.L.h[1] += y; S.R.h[1] += y; S.head[0] -= 0.22 * ease((k - 0.3) / 0.7); S.neck[0] -= 0.06 * k; } },
    },
    acts: { nod: { pose: "nod", face: "congrats", secs: 1.3, in: 0.2 }, hat: { pose: "hat", face: "congrats", secs: 1.4, in: 0.3 } },
};
const _v = new V(), _e = new THREE.Euler(0, 0, 0, "YXZ");
class Signman extends carrying(Folk, { rest: TOP, mid: [0, 0.79, 0] }) {
    constructor(...a) { super(...a); this.driver = screwdriver(); this.driver.quaternion.setFromUnitVectors(new V(0, -1, 0), new V(-Math.sin(40 * Math.PI / 180), -Math.cos(40 * Math.PI / 180), 0)); _v.set(0, 0.165, 0).applyQuaternion(this.driver.quaternion); this.driver.position.copy(_v.negate()); this.socket("propR").add(this.driver); this.tools(); }
    tools() { const t = !!this.cur.tool; if (this.driver.visible !== t) this.driver.visible = t; if (this.on_ !== t) { this.on_ = t; this.wear({ tool: !t }); } }
    pose(name, secs) { super.pose(name, secs); if (this.driver) this.tools(); this.turns = undefined; return this; }
    /** onto the ladder, his feet on that rung */
    atop(l, c = AT) { this.lad = l; this.c = c; this.back = 0; this.place(); return this; }
    place() { const l = this.lad, b = this.back || 0; _v.set(0, this.c * Y + FEET[0] * Math.min(1, this.c), this.c * Z + FEET[1] - 0.265 * ease(b)); this.obj.position.copy(_v.applyAxisAngle(new V(0, 1, 0), l.rotation.y).add(l.position)); this.obj.rotation.y = l.rotation.y; }
    /** a hand or a foot at a time, two rungs each */
    steps(S) {
        if (this.c === undefined) return;
        const c = this.c, lim = (o, up) => { const s = (c + o) / 2, n = Math.floor(s), q = s - n, k = ease((q - 0.5) * 2); return [Math.max(up ? -9 : 0, 2 * (n + (q < 0.5 ? 0 : k)) - o) - c, q < 0.5 ? 0 : sin(Math.PI * k)]; };
        const low = Math.min(lim(0)[0], lim(1)[0]); S.hips[1] += low * Y * 0.98 + 0.012; S.hips[2] += 0.5 * low * Z;          // (his hips go down to the lower foot)
        for (const [s, o] of [["L", 0], ["R", 1]]) { const [d, off] = lim(o), f = S["f" + s]; f[1] += d * Y + 0.015 * off; f[2] += d * Z - 0.050 * off; f[4] = 0.16 * off; }
        for (const [s, o] of [["L", 1], ["R", 0]]) { const [d, off] = lim(o, true); S[s].h[1] += (d - 0.1) * Y; S[s].h[2] += (d - 0.1) * Z - 0.030 * off; S[s].g -= 0.35 * off; }
        S.turn[2] += 0.03 * sin(c * Math.PI); S.hips[0] += 0.012 * sin(c * Math.PI); S.head[0] += 0.18; S.head[1] -= 0.16;
    }
    goes(c, secs = Math.abs(this.c - c) * 0.62) { this.pose("climb", 0.4); return this.run(secs, (k, a) => { this.c = a + (c - a) * k; }, this.c); }
    async down(secs) { this.feel("calm"); await this.goes(0, secs); this.pose("lowers", 0.5); const l = this.lad, a = l.lean; await this.run(0.75, k => { this.back = k; l.lean = a * (1 - ease(k)); }); return this; }
    async folds(secs = 2.4) {
        const l = this.lad, r = l.reach, a = l.lean; if (this.cur.name !== "lowers") this.pose("lowers", 0.4); if (a > 0.01) await this.run(secs * 0.26, k => { l.lean = a * (1 - ease(k)); }); await this.run(secs * 0.36, k => { l.reach = r * (1 - k * k); }); l.reach = 0; if (this.onClack) this.onClack(); await this.run(secs * 0.10, () => {});
        this.lad = null; this.pose("stand", secs * 0.32); this.takes(l, secs * 0.32); await this.run(secs * 0.34, () => {}); return this;
    }
    run(secs, f, a) { return new Promise(r => { this.job = [0, secs, f, r, a]; }); }
    bend(S) { if (this.has && !this.cur.has && S.R.free) S.R = { ...ONIT, h: LOWER.slice() }; }
    update(dt, o) { const j = this.job; if (j) { j[0] += dt; const k = Math.min(1, j[0] / Math.max(0.001, j[1])); j[2](k, j[4]); if (k >= 1) { this.job = null; j[3](); } } if (this.lad) this.place(); super.update(dt, o); }
}
export function signman() { const p = new Signman(models.fiveSignman, SIGNMAN); p.update(0, {}); return p; }
