// features/arcade/claw.js — 🦾 KVETCH-A-CLAW: an HONEST claw machine. A glass box with a pile of plushies (the day's pile —
// the same for everyone that day: rules.js › clawPile), a claw on a gantry she steers, drops, and the prongs close round
// whatever is really under them (rules.js › clawGrab: dead centre = it holds all the way to the chute; near the edge = it
// lifts and slips; nothing under it = nothing). No rigged grip, no "win every N". The plush in the glass is the prize.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { BOX, GRIP, clawPile, clawGrab, clampClaw, hashStr } from "./rules.js";
import { TUNE, GAMES, PLUSH } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle, thud } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells } from "./play.js";
import { packSpot } from "./wire.js";
import { input, glyph } from "../../input.js";

const BZ = -0.56;                     // (the glass box's middle, cabinet-local z)
const NP = 9, TOPY = 1.7;
const ease = u => u * u * (3 - 2 * u);

/** One plush shape (white body + dark eyes: the instance colour tints the body, the eyes stay dark). */
export function plushGeometry() {
    const parts = [];
    const add = (g, col) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(col, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k); parts.push(g.index ? g.toNonIndexed() : g); };
    const body = new THREE.SphereGeometry(GRIP.r, 14, 10); body.scale(1, 0.82, 0.9); body.translate(0, GRIP.r * 0.82, 0); add(body, [1, 1, 1]);
    for (const s of [-1, 1]) {
        const ear = new THREE.SphereGeometry(0.028, 8, 6); ear.translate(s * 0.05, GRIP.r * 1.55, -0.01); add(ear, [0.92, 0.92, 0.92]);
        const eye = new THREE.SphereGeometry(0.011, 6, 5); eye.translate(s * 0.027, GRIP.r * 0.95, GRIP.r * 0.82); add(eye, [0.06, 0.04, 0.08]);
        const arm = new THREE.SphereGeometry(0.026, 7, 5); arm.scale(1, 1.3, 1); arm.translate(s * 0.08, GRIP.r * 0.6, 0.02); add(arm, [0.95, 0.95, 0.95]);
    }
    const g = mergeGeometries(parts, false); for (const p of parts) p.dispose();
    return g;
}

export class Claw {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared; this.base = k * NP;
        this.x = 0; this.z = 0; this.y = TOPY; this.open = 0.2; this.state = "idle"; this.held = -1; this.t = 0;
        this.slot = { x: 0.36, y: 0.32, z: 0.04 };
        const day = (shared.dayKey || "") + ":" + k;
        this.pile = clawPile(hashStr("claw:" + day), PLUSH.length, NP);
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab, col = this.k ? "#FF4F9A" : "#6FE3FF", body = this.k ? "#3A1450" : "#102A4A";
        const H = BOX.half;
        c.box(K, H * 2 + 0.14, BOX.floor, H * 2 + 0.14, body, 0, BOX.floor / 2, BZ);
        c.box(K, H * 2 + 0.16, 0.05, H * 2 + 0.16, col, 0, BOX.floor + 0.02, BZ, { emissive: true });
        c.box(K, 0.3, 0.26, 0.05, "#05030A", -H + 0.17, 0.32, BZ + H + 0.06);                      // the prize door
        c.box(K, 0.2, 0.2, 0.2, "#CFE8F2", BOX.chute.x, BOX.floor + 0.1, BZ + BOX.chute.z, { glass: true });   // the chute's wall
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.box(K, 0.05, BOX.top - BOX.floor, 0.05, body, sx * (H + 0.045), (BOX.floor + BOX.top) / 2, BZ + sz * (H + 0.045));
        c.box(K, H * 2 + 0.06, BOX.top - BOX.floor, 0.02, "#CFE8F2", 0, (BOX.floor + BOX.top) / 2, BZ + H + 0.05, { glass: true });
        c.box(K, H * 2 + 0.06, BOX.top - BOX.floor, 0.02, "#CFE8F2", 0, (BOX.floor + BOX.top) / 2, BZ - H - 0.05, { glass: true });
        for (const s of [-1, 1]) c.box(K, 0.02, BOX.top - BOX.floor, H * 2 + 0.06, "#CFE8F2", s * (H + 0.05), (BOX.floor + BOX.top) / 2, BZ, { glass: true });
        c.box(K, H * 2 + 0.16, 0.5, H * 2 + 0.16, body, 0, BOX.top + 0.25, BZ);                       // the header
        c.box(K, H * 2 + 0.18, 0.04, 0.04, col, 0, BOX.top + 0.52, BZ + H + 0.08, { emissive: true });
        c.box(K, H * 2, 0.03, H * 2, "#E8E2D2", 0, BOX.floor + 0.012, BZ);                             // the floor of the box
        c.box(K, 0.2, 0.12, 0.16, "#2B2B33", 0.25, 1.0, 0.04);                                          // the joystick's box
        c.cyl(K, 0.012, 0.012, 0.14, "#9E9E9E", 0.25, 1.12, 0.04);
        c.box(K, 0.07, 0.05, 0.07, "#E53935", 0.42, 1.08, 0.04);                                         // the drop button
        // its marquee screen
        this.cell = atlas.cell((g, W, Hh, t) => this.draw(g, W, Hh, t));
        atlas.quad(c, this.cell, H * 2 + 0.02, 0.4, 0, BOX.top + 0.26, BZ + H + 0.085);
        this.atlas = atlas;
        // the claw: the carriage (on the rails) + the head (its cable runs up into the header) — two meshes; the prongs are
        // the shared instanced mesh (3 a machine)
        const S = this.shared;
        this.car = new THREE.Mesh(S.geo.car, S.mats.metal); this.head = new THREE.Mesh(S.geo.head, S.mats.metal);
        this.cable = new THREE.Mesh(S.geo.cable, S.mats.metal);
        this.rt.add(this.car); this.rt.add(this.head); this.rt.add(this.cable);
        this.placeClaw(); this.placePile();
    }
    w(bx, y, bz) { return this.cab.w(bx, y, BZ + bz); }
    placeClaw() {
        const S = this.shared, w = this.w(this.x, 0, this.z);
        this.car.position.set(w.x, BOX.top - 0.04, w.z); this.car.rotation.y = this.cab.ry;
        this.head.position.set(w.x, this.y, w.z); this.head.rotation.y = this.cab.ry;
        this.cable.position.set(w.x, this.y + 0.03, w.z); this.cable.scale.y = Math.max(0.01, BOX.top - 0.07 - this.y);
        for (let j = 0; j < 3; j++) {
            const a = this.cab.ry + j * Math.PI * 2 / 3;
            S.E.set(0, a, 0, "YXZ"); S.Q.setFromEuler(S.E);
            const tilt = new THREE.Quaternion().setFromAxisAngle(S.AXX, 0.15 + this.open * 0.7);
            S.Q.multiply(tilt);
            S.P3.set(w.x + Math.sin(a) * 0.035, this.y - 0.03, w.z + Math.cos(a) * 0.035);
            S.M4.compose(S.P3, S.Q, S.S3.setScalar(1));
            S.prongs.setMatrixAt(this.k * 3 + j, S.M4);
        }
        S.prongs.instanceMatrix.needsUpdate = true;
    }
    placePile() {
        const S = this.shared;
        this.pile.forEach((o, i) => {
            if (o.gone) { S.M4.makeScale(0, 0, 0); S.plush.setMatrixAt(this.base + i, S.M4); return; }
            const y = o.y != null ? o.y : BOX.floor + 0.02;
            const w = this.w(o.x, y, o.z);
            S.E.set(o.tilt || 0, this.cab.ry + o.ry, 0); S.Q.setFromEuler(S.E);
            S.M4.compose(S.P3.set(w.x, w.y, w.z), S.Q, S.S3.setScalar(o.s || 1));
            S.plush.setMatrixAt(this.base + i, S.M4);
            S.plush.setColorAt(this.base + i, S.C.set(PLUSH[o.kind].c));
        });
        S.plush.instanceMatrix.needsUpdate = true; if (S.plush.instanceColor) S.plush.instanceColor.needsUpdate = true;
    }
    draw(g, W, H, t) {
        const col = this.k ? "#FF4F9A" : "#6FE3FF";
        g.fillStyle = "#0A0618"; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 14; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; g.fillStyle = on ? "#FFE14F" : "#3A2A10"; g.beginPath(); g.arc(10 + i * (W - 20) / 13, 8, 4, 0, 7); g.fill(); g.beginPath(); g.arc(10 + i * (W - 20) / 13, H - 8, 4, 0, 7); g.fill(); }
        if (this.state !== "idle" && this.mine) {
            txt(g, this.state === "move" ? `${Math.max(0, Math.ceil(this.left))}` : this.won ? "WINNER!" : "…", W / 2, H / 2, this.state === "move" ? 64 : 44, this.won ? "#7CFF6B" : "#FFE14F", { glow: 12 });
            return true;
        }
        txt(g, "KVETCH-A-CLAW", W / 2, H / 2 - 12, 34, col, { glow: 14, maxW: W - 20 });
        txt(g, Math.floor(t) % 4 < 2 ? "GRAB A PLUSH!" : `${GAMES.claw.cost} CREDITS`, W / 2, H / 2 + 26, 20, "#FFFFFF");
        return true;
    }
    pileTop(x, z) {
        let top = BOX.floor + 0.04;
        for (const o of this.pile) if (!o.gone && Math.hypot(o.x - x, o.z - z) < GRIP.r * 1.1) top = Math.max(top, (o.y != null ? o.y : BOX.floor) + GRIP.r * 1.5);
        return top;
    }
    /** One drop's whole show from where the claw is (the result is decided by clawGrab at the bottom). → a promise of { got, i, kind } */
    async drop() {
        const r = await this.run();
        return r;
    }
    run() {
        return new Promise(res => { this.seq = { phase: "down", u: 0, res, bottom: this.pileTop(this.x, this.z) }; this.state = "drop"; blip(this.rt, this.cab, 300, 0.6, "sawtooth", 0.03, 150); });
    }
    tick(dt) {
        const q = this.seq;
        if (!q) return;
        if (q.phase === "down") {
            q.u = Math.min(1, q.u + dt / 1.1);
            this.y = TOPY + (q.bottom + 0.02 - TOPY) * ease(q.u); this.open = Math.min(1, q.u * 2);
            if (q.u >= 1) { q.phase = "close"; q.u = 0; q.grab = clawGrab(this.pile, this.x, this.z); }
        } else if (q.phase === "close") {
            q.u = Math.min(1, q.u + dt / 0.45); this.open = 1 - q.u * (q.grab.i >= 0 && (q.grab.got || q.grab.slip) ? 0.75 : 1);
            if (q.u >= 1) { q.phase = "up"; q.u = 0; blip(this.rt, this.cab, 150, 0.7, "sawtooth", 0.03, 300); if (q.grab.got || q.grab.slip) this.held = q.grab.i; }
        } else if (q.phase === "up") {
            q.u = Math.min(1, q.u + dt / 1.1);
            this.y = q.bottom + 0.02 + (TOPY - q.bottom - 0.02) * ease(q.u);
            if (q.grab.slip && q.u > 0.75 && this.held >= 0) {           // (it slips off the prong and drops back under the claw)
                const o = this.pile[this.held]; o.x = clampClaw(this.x + (o.x - this.x) * 0.4); o.z = clampClaw(this.z + (o.z - this.z) * 0.4); o.y = null; o.tilt = 0.4;
                this.held = -1; thud(this.rt, this.cab, 0.06, 260);
            }
            if (q.u >= 1) { if (q.grab.got) { q.phase = "home"; q.u = 0; q.from = { x: this.x, z: this.z }; } else { q.phase = "end"; q.u = 0; } }
        } else if (q.phase === "home") {
            q.u = Math.min(1, q.u + dt / 1.0);
            this.x = q.from.x + (BOX.chute.x - q.from.x) * ease(q.u); this.z = q.from.z + (BOX.chute.z - q.from.z) * ease(q.u);
            if (q.u >= 1) { q.phase = "release"; q.u = 0; this.open = 1; jingle(this.rt, this.cab, [523, 659, 784, 1047, 784, 1047], 0.09, "square", 0.06); }
        } else if (q.phase === "release") {
            q.u = Math.min(1, q.u + dt / 0.7);
            const o = this.pile[this.held];
            if (o) { o.x = BOX.chute.x; o.z = BOX.chute.z; o.y = TOPY - 0.2 - q.u * (TOPY - BOX.floor + 0.6); if (q.u >= 1) o.gone = true; }
            if (q.u >= 1) { q.phase = "end"; q.u = 0; q.won = o ? o.kind : -1; this.held = -1; this.won = true; this.atlas.dirty(this.cell); }
        } else if (q.phase === "end") {
            this.open = 0.2;
            q.u += dt;
            if (q.u > 0.3) { this.seq = null; this.state = "idle"; q.res({ got: !!q.grab.got, slip: !!q.grab.slip, kind: q.won != null ? q.won : -1, d: q.grab.d }); }
        }
        // the plush in the claw rides with it
        if (this.held >= 0 && (q && (q.phase === "up" || q.phase === "home"))) { const o = this.pile[this.held]; o.x = this.x; o.z = this.z; o.y = this.y - GRIP.r * 1.9; o.tilt = 0; }
        this.placeClaw(); this.placePile();
    }
    /** Her go: steer, drop, the result. → { got, kind, slip, stepAway } */
    play(rt, A) {
        const me = this;
        let stepAway = false, armed = false, tap = null;
        this.mine = true; this.won = false; this.state = "move"; this.left = TUNE.claw.secs; this.atlas.dirty(this.cell);
        let off = null, drag = null;
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0, 2.1, 0.98], [0, 1.25, BZ - 0.02], dt, snap);
                off = bindPointer({
                    down: (e, P) => { drag = { x: e.clientX, y: e.clientY, cx: me.x, cz: me.z, t: performance.now(), moved: 0 }; },
                    move: e => { if (!drag || me.state !== "move") return; const k = 1.4 / Math.min(window.innerWidth, window.innerHeight); const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); me.x = clampClaw(drag.cx + dx * k); me.z = clampClaw(drag.cz + dy * k); },
                    up: () => { if (drag && drag.moved < 10 && performance.now() - drag.t < 350) tap = true; drag = null; },
                });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                standAt(r, me.cab, dt, 0.4, 0.4);
                r.lulu.update(dt, { walk: 0 });
                if (me.state === "move") {
                    if (P.back) { stepAway = true; me.state = "drop"; me.drop().then(x => { me.result = x; }); return false; }
                    me.left -= dt;
                    if (Math.floor(me.left) !== me.lastSec) { me.lastSec = Math.floor(me.left); me.atlas.dirty(me.cell); if (me.left < 5) blip(r, me.cab, 880, 0.05, "square", 0.04); }
                    // (the stick / arrows: in the camera's frame — right is right, up is away from her)
                    me.x = clampClaw(me.x + input.moveX * BOX.speed * dt);
                    me.z = clampClaw(me.z + input.moveY * BOX.speed * dt);
                    if (input.moveX || input.moveY) { if ((me.hum = (me.hum || 0) - dt) <= 0) { me.hum = 0.22; blip(r, me.cab, 95, 0.2, "sawtooth", 0.02); } }
                    const press = !!(P.interact || P.confirm || P.jump);
                    if (!input.interactHeld && !input.handbrake) armed = true;
                    if ((press && armed) || tap || me.left <= 0) { tap = null; me.drop().then(x => { me.result = x; }); if (me.onMove) me.onMove(packSpot(me.x, me.z) + "d"); }
                    me.placeClaw();
                    cells([["time", Math.max(0, Math.ceil(me.left)), me.left < 5 ? "#FF5252" : "#FFFFFF"], ["plushes won", Object.values(A.plush ? A.plush() : {}).reduce((a, b) => a + b, 0), "#FFE14F"]]);
                    if (me.onMove) me.onMove(packSpot(me.x, me.z) + (me.state === "move" ? "" : "d"));
                    hint(r, input.device === "touch" ? "drag anywhere to move the claw · tap to drop it" : input.device === "gamepad" ? `${glyph("move")} move the claw · ${glyph("confirm")} drop it${backHint()}` : `arrows move the claw · Space drops it${backHint()}`);
                    return false;
                }
                hint(r, "");
                return !!me.result;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); },
        }).then(() => { const res = me.result || { got: false }; me.result = null; me.mine = false; me.state = "idle"; me.atlas.dirty(me.cell); return Object.assign({ stepAway }, res); });
    }
}

/** The shapes both claws share: the carriage, the head (+ its cable), the prongs (instanced), the plushies (instanced). */
export function clawShared(rt, n = 2) {
    const own = x => rt.own(x);
    const car = new THREE.BoxGeometry(0.16, 0.07, 0.16);
    const head = new THREE.CylinderGeometry(0.045, 0.05, 0.07, 12);
    const cable = new THREE.CylinderGeometry(0.006, 0.006, 1, 5); cable.translate(0, 0.5, 0);
    const prong = new THREE.BoxGeometry(0.018, 0.13, 0.018); prong.translate(0, -0.065, 0);
    const metal = own(new THREE.MeshStandardMaterial({ color: "#C9CED6", metalness: 0.85, roughness: 0.25 }));
    const prongs = new THREE.InstancedMesh(own(prong), metal, n * 3); prongs.frustumCulled = false; prongs.name = "arcade_prongs";
    const plush = new THREE.InstancedMesh(own(plushGeometry()), own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })), n * NP);
    plush.frustumCulled = false; plush.name = "arcade_plush";
    rt.add(prongs); rt.add(plush);
    return { geo: { car: own(car), head: own(head), cable: own(cable) }, mats: { metal }, prongs, plush,
        M4: new THREE.Matrix4(), Q: new THREE.Quaternion(), P3: new THREE.Vector3(), S3: new THREE.Vector3(), E: new THREE.Euler(), C: new THREE.Color(), AXX: new THREE.Vector3(1, 0, 0) };
}
