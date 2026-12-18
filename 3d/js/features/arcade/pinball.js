// features/arcade/pinball.js — 🎱 PINBALABUSTA: a pinball table (the house's own: a kitchen-themed playfield — three
// cholent-pot bumpers, the K·U·G rollovers at the top). Real little physics (rules3.js › pinStep: gravity down the incline,
// walls, bumpers that kick, flippers whose swing goes into the ball, a plunger), three balls. The playfield is ONE canvas
// picture under glass; the ball and the two flippers are three small meshes.
// Controls: ← / → (or the stick) = the left / right flipper · hold ✕ / Space and let go = the plunger · touch: hold the left /
// right half of the picture for each flipper, a swipe up on the right launches.
import * as THREE from "three";
import { PIN, WALLS, pinNew, pinServe, pinLaunch, pinStep, flipSeg } from "./rules3.js";
import { GAMES3 } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle, thud } from "./machine.js";
import { bindPointer, swipeThrow } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const TILT = 0.12, H0 = 0.86, SUB = 1 / 480;
export class Pinball {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.st = null; this.acc = 0; this.slot = { x: 0.4, y: 0.5, z: 0.15 };
        this.build(K, atlas);
    }
    /** Table metres (x across, y up the incline) → cabinet-local (the bottom of the table is at z = 0, the top far away). */
    loc(x, y, lift = 0) { return { x, y: H0 + y * Math.sin(TILT) + lift, z: -y * Math.cos(TILT) }; }
    w(x, y, lift = 0) { const p = this.loc(x, y, lift); return this.cab.w(p.x, p.y, p.z); }
    build(K, atlas) {
        const c = this.cab, L = PIN.L + 0.16, W = PIN.W * 2 + 0.08;
        // the cabinet: legs, the body, the glass, the backbox
        for (const [x, z] of [[-W / 2, -0.05], [W / 2, -0.05], [-W / 2, -L + 0.1], [W / 2, -L + 0.1]]) c.box(K, 0.05, H0 - 0.05, 0.05, "#212121", x, (H0 - 0.05) / 2, z);
        const mid = this.loc(0, PIN.L / 2 - 0.05);
        c.box(K, W + 0.06, 0.16, L, "#6A1B9A", 0, mid.y - 0.07, mid.z, { rx: TILT });
        for (const s of [-1, 1]) c.box(K, 0.03, 0.03, L, s < 0 ? "#FF4F9A" : "#6FE3FF", s * (W / 2 + 0.03), mid.y + 0.03, mid.z, { emissive: true, rx: TILT });
        c.box(K, W + 0.04, 0.01, L - 0.04, "#CFE8F2", 0, mid.y + 0.07, mid.z, { glass: true, rx: TILT });
        c.box(K, W + 0.1, 0.7, 0.14, "#4A148C", 0, H0 + PIN.L * Math.sin(TILT) + 0.4, -PIN.L - 0.1);
        // the bumpers (merged into the room: they don't move)
        for (const b of PIN.bumpers) { const p = this.loc(b.x, b.y, 0.02); c.cyl(K, b.r, b.r * 1.1, 0.04, "#FFB300", p.x, p.y, p.z, { rx: TILT }, 18); const q = this.loc(b.x, b.y, 0.045); c.cyl(K, b.r * 0.6, b.r * 0.6, 0.012, "#FFE14F", q.x, q.y, q.z, { emissive: true, rx: TILT }, 14); }
        // the playfield picture: the walls, the lanes, the art
        const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512;
        const g = cv.getContext("2d"), sx = 256 / (PIN.W * 2), sy = 512 / (PIN.L + 0.16), P = (x, y) => [(x + PIN.W) * sx, 512 - (y + 0.02) * sy];
        const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, "#311B92"); grd.addColorStop(1, "#880E4F"); g.fillStyle = grd; g.fillRect(0, 0, 256, 512);
        for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + (i % 3) * 0.02})`; g.beginPath(); g.arc((i * 71) % 256, (i * 113) % 512, 10 + (i % 4) * 6, 0, 7); g.fill(); }
        g.strokeStyle = "#FFE14F"; g.lineWidth = 4; for (const s of WALLS) { const a = P(s[0], s[1]), b = P(s[2], s[3]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        PIN.rollovers.forEach((q, i) => { const p = P(q.x, q.y); txt(g, "KUG"[i], p[0], p[1], 20, "#FFFFFF"); });
        txt(g, "PINBALABUSTA", 128, 300, 22, "#FFE14F", { glow: 8 });
        { const p = P(0, 0.36); txt(g, "♥ BUBBE ♥", p[0], p[1], 14, "#FF4F9A"); }
        const tex = this.rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        const pf = new THREE.Mesh(this.rt.own(new THREE.PlaneGeometry(PIN.W * 2, PIN.L + 0.16)), this.rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
        pf.rotation.order = "YXZ"; pf.rotation.set(-Math.PI / 2 + TILT, c.ry, 0);
        const m0 = this.w(0, (PIN.L + 0.16) / 2 - 0.02, 0.002); pf.position.set(m0.x, m0.y, m0.z); pf.name = "arcade_playfield"; this.rt.add(pf);
        // the moving parts: the ball + the flippers (one instanced mesh of boxes for the flippers, a sphere for the ball)
        const S = this.shared || (this.shared = {});
        this.ball = new THREE.Mesh(this.rt.own(new THREE.SphereGeometry(PIN.r * 1.25, 14, 10)), this.rt.own(new THREE.MeshStandardMaterial({ color: "#ECEFF1", metalness: 0.9, roughness: 0.15 })));
        this.ball.visible = false; this.rt.add(this.ball);
        const fg = new THREE.BoxGeometry(1, 0.025, 0.022); fg.translate(0.5, 0, 0);
        this.flips = new THREE.InstancedMesh(this.rt.own(fg), this.rt.own(new THREE.MeshStandardMaterial({ color: "#FF4F9A", roughness: 0.4 })), 2);
        this.flips.frustumCulled = false; this.rt.add(this.flips);
        this.cell = atlas.cell((gg, Wd, Hh, t) => this.draw(gg, Wd, Hh, t));
        atlas.quad(c, this.cell, W - 0.04, 0.5, 0, H0 + PIN.L * Math.sin(TILT) + 0.4, -PIN.L - 0.02);
        this.atlas = atlas;
        this.M4 = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.V3 = new THREE.Vector3(); this.S3 = new THREE.Vector3();
        this.place();
    }
    place() {
        const st = this.st;
        for (let i = 0; i < 2; i++) {
            const a = st ? st.ang[i] : PIN.flip[i].rest, s = flipSeg(i, a), p = this.w(s[0], s[1], 0.015), dx = s[2] - s[0], dy = s[3] - s[1];
            // (in the cabinet's frame: x across, the table's y runs along −z and up the tilt)
            const yaw = Math.atan2(dy * Math.cos(TILT), dx);
            this.E.set(0, this.cab.ry + yaw, 0, "YXZ"); this.Q.setFromEuler(this.E);
            this.M4.compose(this.V3.set(p.x, p.y, p.z), this.Q, this.S3.set(PIN.flip[i].len, 1, 1)); this.flips.setMatrixAt(i, this.M4);
        }
        this.flips.instanceMatrix.needsUpdate = true;
        const b = st && st.ball;
        this.ball.visible = !!b;
        if (b) { const p = this.w(b.x, b.y, PIN.r * 1.25); this.ball.position.set(p.x, p.y, p.z); }
    }
    draw(g, W, H, t) {
        g.fillStyle = "#1A0B2E"; g.fillRect(0, 0, W, H);
        const st = this.st;
        if (st) { txt(g, st.score.toLocaleString("en-US"), W / 2, 62, 54, "#FFE14F", { glow: 12 }); txt(g, `BALL ${Math.min(PIN.balls, PIN.balls - st.balls + 1)}`, W / 2, 124, 22, "#FFFFFF"); return true; }
        txt(g, "PINBALABUSTA", W / 2, 50, 34, "#FF4F9A", { glow: 14 });
        txt(g, Math.floor(t) % 4 < 2 ? `${GAMES3.pinball.cost} CREDITS` : "3 BALLS", W / 2, 110, 22, "#FFFFFF");
        return true;
    }
    tick(dt) {
        const st = this.st;
        if (!st) return;
        this.acc += Math.min(dt, 0.05);
        const inp = this.inp || { left: false, right: false };
        while (this.acc >= SUB) {
            this.acc -= SUB;
            for (const e of pinStep(st, inp, SUB)) {
                if (e === "bumper") { blip(this.rt, this.cab, 660 + Math.random() * 200, 0.06, "square", 0.05); this.atlas.dirty(this.cell); }
                else if (e === "flip") thud(this.rt, this.cab, 0.05, 900);
                else if (e === "rollover") blip(this.rt, this.cab, 1200, 0.05, "triangle", 0.04);
                else if (e === "bonus") jingle(this.rt, this.cab, [523, 659, 784, 1047], 0.07, "square", 0.05);
                else if (e === "drain") { jingle(this.rt, this.cab, [330, 262], 0.14, "triangle", 0.05); this.atlas.dirty(this.cell); }
            }
        }
        this.place();
    }
    play(rt, A) {
        const me = this;
        this.st = pinNew(); pinServe(this.st); this.atlas.dirty(this.cell);
        let stepAway = false, off = null, hold = -1, armed = false, over = 0, touch = { l: false, r: false }, pts = null;
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0.0, 1.85, 0.08], [0, H0, -0.45], dt, snap, 4);
                off = bindPointer({
                    // (a ball in the lane: hold anywhere, let go — the plunger; in play: hold the left / right half — the flippers)
                    down: (e, P) => { if (me.st.ball && me.st.ball.inLane) touch.plunge = true; else touch[e.clientX < window.innerWidth / 2 ? "l" : "r"] = true; },
                    up: () => { touch.l = touch.r = false; if (touch.plunge) { touch.plunge = false; touch.fire = true; } },
                });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.42, 0); r.lulu.update(dt, { walk: 0 });
                const st = me.st;
                cells([["score", st.score.toLocaleString("en-US")], ["ball", `${Math.min(PIN.balls, PIN.balls - st.balls + 1)}/${PIN.balls}`, "#6FE3FF"], ["tickets", A.tix ? A.tix("pinball", st.score) : 0, "#FFE14F"], ["best today", A.best ? A.best("pinball") : 0, "#7CFF6B"]]);
                if (st.over) { hint(r, ""); return (over += dt) > 1.5; }
                if (!st.ball) pinServe(st);
                me.inp = { left: touch.l || input.moveX < -0.3, right: touch.r || input.moveX > 0.3 };
                // the plunger: hold, let go
                const holding = !!(input.interactHeld || input.handbrake || touch.plunge);
                if (!holding) armed = true;
                if (holding && armed && hold < 0 && st.ball && st.ball.inLane) hold = 0;
                if (hold >= 0) { hold += dt; st.plunge = Math.min(1, hold / 1.2); if (!holding || touch.fire) { touch.fire = false; pinLaunch(st, st.plunge); hold = -1; st.plunge = 0; blip(r, me.cab, 200, 0.2, "sawtooth", 0.05, 600); } }
                hint(r, st.ball && st.ball.inLane ? (input.device === "touch" ? "hold anywhere, let go to launch" : input.device === "gamepad" ? `hold ${glyph("confirm")}, let go to launch${backHint()}` : `hold Space, let go to launch${backHint()}`)
                    : input.device === "touch" ? "hold the left / right half: the flippers" : `← → the flippers${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); me.inp = null; },
        }).then(() => { const st = me.st; me.st = null; me.place(); me.atlas.dirty(me.cell); return { score: st.score, stepAway }; });
    }
}
