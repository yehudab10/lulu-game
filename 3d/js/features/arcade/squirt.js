// features/arcade/squirt.js — 💦 SELTZER SQUIRT: the water race (no weapons — it's a seltzer siphon). Three stations along the
// front wall, a target on the wall in front of each (a pickle with its mouth open) and a balloon over it. Keep the stream in
// the pickle's mouth while it wobbles (rules3.js › squirtTarget + squirtFill, pure); the balloon fills; the first one to pop
// wins. Alone she races two of the house's kids; the stream is a line of droplets (one instanced mesh for every station).
// Controls: the stick / the arrows aim · touch: drag the aim.
import * as THREE from "three";
import { SQUIRT, squirtTarget, squirtFill } from "./rules3.js";
import { rng } from "./rules.js";
import { GAMES3 } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const N = 3, PITCH = 0.82, WALL = -0.75, TY = 1.45, DROPS = 10;
const sx = i => (i - 1) * PITCH;
export class Squirt {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared; this.race = null; this.slot = { x: 1.25, y: 0.5, z: 0.05 };
        this.aims = [0, 1, 2].map(() => ({ x: 0, y: 0 })); this.fill = [0, 0, 0]; this.pop = [0, 0, 0];
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab;
        c.box(K, N * PITCH + 0.3, 0.95, 0.45, "#0D47A1", 0, 0.475, -0.12);
        c.box(K, N * PITCH + 0.32, 0.05, 0.5, "#FFE14F", 0, 0.97, -0.12);
        c.box(K, N * PITCH + 0.3, 1.6, 0.08, "#1565C0", 0, 1.75, WALL - 0.05);
        c.box(K, N * PITCH + 0.32, 0.04, 0.04, "#6FE3FF", 0, 2.56, WALL - 0.02, { emissive: true });
        for (let i = 0; i < N; i++) {
            const x = sx(i);
            c.cyl(K, 0.035, 0.045, 0.2, "#B0BEC5", x, 1.08, 0.0, {}, 12);                         // the siphon on its swivel
            c.box(K, 0.03, 0.03, 0.14, "#90A4AE", x, 1.2, -0.06, { metal: 0.6 });
            // the target: a pickle face (the mouth is the hole)
            c.cyl(K, 0.17, 0.17, 0.03, "#7CB342", x, TY, WALL, { rx: Math.PI / 2 }, 24);
            c.cyl(K, 0.055, 0.055, 0.035, "#1B0B05", x, TY, WALL + 0.005, { rx: Math.PI / 2 }, 16);
            for (const s of [-1, 1]) { c.cyl(K, 0.03, 0.03, 0.034, "#FFFFFF", x + s * 0.07, TY + 0.08, WALL + 0.004, { rx: Math.PI / 2 }, 10); c.cyl(K, 0.014, 0.014, 0.036, "#111111", x + s * 0.07, TY + 0.08, WALL + 0.006, { rx: Math.PI / 2 }, 8); }
            c.box(K, 0.02, 0.22, 0.02, "#ECEFF1", x, TY + 0.3, WALL + 0.02);                         // the balloon's neck
        }
        const S = this.shared;
        this.cell = atlas.cell((g, W, H, t) => this.draw(g, W, H, t));
        atlas.quad(c, this.cell, 0.9, 0.36, 0, 2.3, WALL);
        this.atlas = atlas;
        this.place(0);
    }
    place(t) {
        const S = this.shared, c = this.cab;
        for (let i = 0; i < N; i++) {
            // the balloon: grows with the fill, wobbles, gone when it pops
            const f = this.fill[i], b = this.pop[i] > 0 ? 0 : 0.06 + f * 0.16, w = c.w(sx(i), TY + 0.42 + f * 0.12, WALL + 0.04);
            S.M4.makeScale(b, b * 1.12, b); S.M4.setPosition(w.x + Math.sin(t * 3 + i) * 0.01, w.y, w.z); S.balloons.setMatrixAt(this.k * N + i, S.M4);
            S.balloons.setColorAt(this.k * N + i, S.C.set(["#E91E63", "#29B6F6", "#FFB300"][i]));
            // the stream: droplets from the siphon to the aim on the wall
            const on = !!this.race && this.race.go && !this.race.done, a = this.aims[i], T = this.race ? squirtTarget(this.race.seed, this.race.t) : { x: 0, y: 0 };
            const from = c.w(sx(i), 1.2, -0.12), to = c.w(sx(i) + T.x + a.x, TY + T.y + a.y, WALL + 0.02);
            for (let d = 0; d < DROPS; d++) {
                const u = ((d / DROPS) + (t * 3)) % 1, y = from.y + (to.y - from.y) * u + Math.sin(u * Math.PI) * 0.1;
                if (on) { S.M4.makeScale(0.012, 0.012, 0.012); S.M4.setPosition(from.x + (to.x - from.x) * u, y, from.z + (to.z - from.z) * u); } else S.M4.makeScale(0, 0, 0);
                S.drops.setMatrixAt(S.dropBase + (this.k * N + i) * DROPS + d, S.M4);
            }
        }
        S.balloons.instanceMatrix.needsUpdate = true; if (S.balloons.instanceColor) S.balloons.instanceColor.needsUpdate = true;
    }
    draw(g, W, H, t) {
        g.fillStyle = "#04122A"; g.fillRect(0, 0, W, H);
        const R = this.race;
        if (R) { [0, 1, 2].forEach(i => { g.fillStyle = ["#E91E63", "#29B6F6", "#FFB300"][i]; g.fillRect(16, 26 + i * 40, (W - 32) * this.fill[i], 26); g.strokeStyle = "#FFFFFF"; g.strokeRect(16, 26 + i * 40, W - 32, 26); txt(g, R.names[i], 22, 39 + i * 40, 14, "#FFFFFF", { align: "left" }); }); return true; }
        txt(g, "SELTZER SQUIRT", W / 2, 50, 30, "#6FE3FF", { glow: 12 });
        txt(g, Math.floor(t) % 4 < 2 ? `${GAMES3.squirt.cost} CREDITS` : "POP THE BALLOON FIRST", W / 2, 104, 18, "#FFFFFF");
        return true;
    }
    tick(dt) {
        const R = this.race;
        for (let i = 0; i < N; i++) if (this.pop[i] > 0) this.pop[i] = Math.max(0, this.pop[i] - dt);
        if (R) {
            if (!R.go) { R.count -= dt; if (R.count <= 0) { R.go = true; blip(this.rt, this.cab, 880, 0.25, "square", 0.05); } }
            else if (!R.done) {
                R.t += dt;
                const T = squirtTarget(R.seed, R.t);
                for (let i = 0; i < N; i++) {
                    if (i !== R.me) {      // (the house's kids: a hand that drifts, a little better or worse each — dealt for the race)
                        const k = R.kids[i], a = this.aims[i];
                        k.wob += dt; a.x = Math.sin(k.wob * k.f1) * k.err; a.y = Math.cos(k.wob * k.f2) * k.err * 0.7;
                    }
                    const a = this.aims[i], err = Math.hypot(a.x, a.y);
                    this.fill[i] = Math.min(1, this.fill[i] + squirtFill(err) * dt);
                    if (this.fill[i] >= 1 && !R.done) { R.done = true; R.winner = i; this.pop[i] = 1; jingle(this.rt, this.cab, i === R.me ? [784, 988, 1319, 1568] : [392, 330], 0.08, "square", 0.06); if (this.onPop) this.onPop(this, i); }
                }
                if ((R.sq = (R.sq || 0) - dt) <= 0) { R.sq = 0.09; blip(this.rt, this.cab, 1800 + Math.random() * 600, 0.05, "sine", 0.012); }
                void T;
            }
            this.atlas.dirty(this.cell);
        }
        this.place(this.rt.t);
    }
    /** Her race at station 1 (the middle). → { won, fill, stepAway } */
    play(rt, A) {
        const me = this, seed = (Math.random() * 1e9) >>> 0, R0 = rng(seed + 7);
        this.fill = [0, 0, 0]; this.aims = [0, 1, 2].map(() => ({ x: (R0() - 0.5) * 0.2, y: (R0() - 0.5) * 0.15 }));
        this.race = { seed, t: 0, count: 3, go: false, done: false, me: 1, winner: -1, names: ["MALKY", "YOU", "YANKY"], kids: [0, 1, 2].map(() => ({ wob: R0() * 6, f1: 0.7 + R0() * 0.9, f2: 0.6 + R0() * 0.9, err: 0.045 + R0() * 0.05 })) };
        let stepAway = false, off = null, drag = null, over = 0;
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0.0, 1.85, 1.3], [0, TY - 0.05, WALL], dt, snap, 4);
                off = bindPointer({ down: e => { drag = { x: e.clientX, y: e.clientY, ax: me.aims[1].x, ay: me.aims[1].y }; }, move: e => { if (!drag) return; const k = 0.5 / Math.min(window.innerWidth, window.innerHeight); me.aims[1].x = Math.max(-0.3, Math.min(0.3, drag.ax + (e.clientX - drag.x) * k)); me.aims[1].y = Math.max(-0.25, Math.min(0.25, drag.ay - (e.clientY - drag.y) * k)); }, up: () => { drag = null; } });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.45, sx(1) + 0.3); r.lulu.update(dt, { walk: 0 });
                const R = me.race;
                cells(R.names.map((n, i) => [n, `${Math.round((me.fill[i] || 0) * 100)}%`, i === R.me ? "#7CFF6B" : "#FF4F9A"]));
                if (R.done) { hint(r, ""); return (over += dt) > 1.6; }
                // her aim: the stick / arrows steer it (the target wobbles away — keep up with it)
                const a = me.aims[1];
                if (R.go && !drag) {
                    const T0 = squirtTarget(R.seed, R.t), T1 = squirtTarget(R.seed, R.t + dt);
                    a.x = Math.max(-0.3, Math.min(0.3, a.x + input.moveX * 0.45 * dt - (T1.x - T0.x)));
                    a.y = Math.max(-0.25, Math.min(0.25, a.y - input.moveY * 0.45 * dt - (T1.y - T0.y)));
                }
                hint(r, input.device === "touch" ? "drag anywhere to keep the stream in the pickle's mouth" : input.device === "gamepad" ? `${glyph("move")} aim the seltzer${backHint()}` : `arrows aim the seltzer${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); },
        }).then(() => { const R = me.race, f = me.fill[1]; me.race = null; me.atlas.dirty(me.cell); return { won: R.winner === 1, fill: f, stepAway }; });
    }
}
/** The balloons AND the droplets: one instanced mesh of spheres (the droplets are the tiny pale ones). */
export function squirtShared(rt, n = 1) {
    const m = new THREE.InstancedMesh(rt.own(new THREE.SphereGeometry(1, 14, 10)), rt.own(new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.05 })), n * N + n * N * DROPS);
    m.frustumCulled = false; m.name = "arcade_squirt";
    const C = new THREE.Color("#B3E5FC");
    for (let i = n * N; i < m.count; i++) m.setColorAt(i, C);
    rt.add(m);
    return { balloons: m, drops: m, dropBase: n * N, M4: new THREE.Matrix4(), C: new THREE.Color() };
}
