// features/arcade/stacker.js — 🍰 TOWER OF BABKA: the timing tower. A row of lit blocks slides side to side; ✕ / Space / a
// tap stops it; whatever hangs over the row below falls away (rules3.js › stackX + stackStop, pure). Row 8 = the MINOR prize,
// row 12 = the JACKPOT — the room's lights go wild and the bell rings for everyone in the arcade (index.js). Its tall screen is
// a canvas of its own (portrait), redrawn only while it changes.
import * as THREE from "three";
import { STACK, stackX, stackStop, stackMax } from "./rules3.js";
import { GAMES3 } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle, thud } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const SCR = { w: 0.66, h: 1.14, y: 1.45, z: -0.32 };
export class Stacker {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.game = null; this.slot = { x: 0.3, y: 0.5, z: 0.04 };
        this.build(K);
    }
    build(K) {
        const c = this.cab;
        c.box(K, 0.92, 2.5, 0.62, "#3A0D3A", 0, 1.25, -0.36);
        c.box(K, 0.94, 0.05, 0.05, "#FFE14F", 0, 2.42, -0.04, { emissive: true });
        for (const s of [-1, 1]) c.box(K, 0.04, 2.3, 0.04, s < 0 ? "#FF4F9A" : "#6FE3FF", s * 0.45, 1.25, -0.04, { emissive: true });
        c.box(K, 0.7, 0.1, 0.3, "#24123F", 0, 0.82, 0.0);                    // the button shelf
        c.cyl(K, 0.09, 0.09, 0.05, "#E53935", 0, 0.9, 0.02, {}, 18);          // THE button
        const cv = document.createElement("canvas"); cv.width = 224; cv.height = 388;
        this.cv = cv; this.g = cv.getContext("2d");
        this.tex = this.rt.own(new THREE.CanvasTexture(cv)); this.tex.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(this.rt.own(new THREE.PlaneGeometry(SCR.w, SCR.h)), this.rt.own(new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false })));
        const p = c.w(0, SCR.y, SCR.z + 0.29); m.position.set(p.x, p.y, p.z); m.rotation.y = c.ry; m.name = "arcade_stackScreen"; m.userData.keepClear = true;
        this.rt.add(m);
        this.idleT = 0; this.draw(0);
    }
    draw(t) {
        const g = this.g, W = 224, H = 388, G = this.game, cw = 26, ch = 26, x0 = (W - STACK.cols * cw) / 2, y0 = H - 22;
        g.fillStyle = "#12051C"; g.fillRect(0, 0, W, H);
        txt(g, "TOWER OF BABKA", W / 2, 16, 18, "#FFE14F", { glow: 8 });
        for (let r = 0; r < STACK.rows; r++) for (let cI = 0; cI < STACK.cols; cI++) { g.fillStyle = r === STACK.minor - 1 ? "#6A6A26" : r === STACK.rows - 1 ? "#8A2A72" : "#4E3486"; g.fillRect(x0 + cI * cw + 2, y0 - (r + 1) * ch + 2, cw - 4, ch - 4); }
        // (along the edge, beside their rows: across it there was room for half the word)
        for (const [s, x, r, col] of [["MINOR", x0 / 2, STACK.minor, "#FFE14F"], ["JACKPOT", W - x0 / 2, STACK.rows, "#FF4F9A"]]) { g.save(); g.translate(x, y0 - (r - 0.5) * ch); g.rotate(-Math.PI / 2); txt(g, s, 0, 0, 10, col); g.restore(); }
        const lit = (r, x, w, col) => { for (let i = 0; i < w; i++) { g.fillStyle = col; g.fillRect(x0 + (x + i) * cw + 2, y0 - (r + 1) * ch + 2, cw - 4, ch - 4); } };
        if (G) {
            G.rows.forEach((row, r) => lit(r, row.x, row.w, "#FF4F9A"));
            if (!G.over) lit(G.rows.length, stackX(G.rows.length, G.w, G.t), G.w, Math.floor(t * 8) % 2 ? "#FFE14F" : "#FFB300");
            if (G.fall) lit(G.fall.r, G.fall.x, G.fall.w, `rgba(255,79,154,${Math.max(0, 1 - G.fall.t * 2)})`);
            if (G.over) txt(g, G.rows.length >= STACK.rows ? "JACKPOT!" : G.rows.length >= STACK.minor ? "MINOR PRIZE!" : `${G.rows.length} ROWS`, W / 2, H / 2, 28, "#FFFFFF", { glow: 14 });
        } else {
            const r = Math.floor(t * 2) % STACK.rows; for (let k = 0; k <= r; k++) lit(k, 2, 3, k === r ? "#FFE14F" : "#FF4F9A");
            txt(g, `${GAMES3.stacker.cost} CREDITS`, W / 2, 40, 14, "#FFFFFF");
        }
        this.tex.needsUpdate = true;
    }
    tick(dt) {
        const G = this.game;
        if (G) {
            G.t += dt; if (G.fall) { G.fall.t += dt; if (G.fall.t > 0.6) G.fall = null; }
            const x = stackX(G.rows.length, G.w, G.t);
            if (!G.over && x !== G.lastX) { G.lastX = x; blip(this.rt, this.cab, 300 + G.rows.length * 40, 0.03, "square", 0.025); }
            this.draw(this.rt.t);
        } else if ((this.idleT -= dt) <= 0) { this.idleT = 0.25; this.draw(this.rt.t); }
    }
    /** Stop the sliding row (her press). → the row's result */
    stop() {
        const G = this.game;
        if (!G || G.over) return null;
        const r = G.rows.length, x = stackX(r, G.w, G.t), below = r ? G.rows[r - 1] : null;
        const s = stackStop(below, x, G.w, r);
        const placedW = below ? Math.max(0, Math.min(x + G.w, below.x + below.w) - Math.max(x, below.x)) : G.w;
        if (placedW < G.w) G.fall = { r, x: placedW > 0 ? (x < (below ? below.x : x) ? x : Math.max(x, below.x) + placedW) : x, w: G.w - placedW, t: 0 };
        const cab = this.cab || { x: this.rt.lulu.obj.position.x, z: this.rt.lulu.obj.position.z };
        if (!placedW) { G.over = true; thud(this.rt, cab, 0.1, 120); jingle(this.rt, cab, [330, 262, 196], 0.14, "triangle", 0.05); return { r, w: 0 }; }
        G.rows.push({ x: Math.max(x, below ? below.x : x), w: placedW });
        G.w = Math.min(s.w || placedW, stackMax(r + 1)); G.t = 0; G.lastX = -1;
        blip(this.rt, cab, 520 + r * 50, 0.1, "square", 0.05);
        if (G.rows.length === STACK.minor) jingle(this.rt, cab, [784, 988, 1175], 0.07, "square", 0.05);
        if (G.rows.length >= STACK.rows) { G.over = true; }
        return { r, w: placedW };
    }
    /** 🏆 The top-shelf prize at home: a tiny Tower of Babka on her shelf (screen = { x, y, z } in the room, facing +z). */
    static mini(rt, at) {
        const m = Object.create(Stacker.prototype);
        m.rt = rt; m.game = null;
        const cv = document.createElement("canvas"); cv.width = 224; cv.height = 388;
        m.cv = cv; m.g = cv.getContext("2d");
        m.tex = rt.own(new THREE.CanvasTexture(cv)); m.tex.colorSpace = THREE.SRGBColorSpace;
        const s = at.screen, mesh = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.17, 0.25)), rt.own(new THREE.MeshBasicMaterial({ map: m.tex, toneMapped: false })));
        mesh.name = "arcade_miniScreen"; rt.add(mesh);
        m.screen = s; m.place = () => { const a = s.ry || 0; mesh.position.set(s.x + 0.004 * Math.sin(a), s.y, s.z + 0.004 * Math.cos(a)); mesh.rotation.y = a; }; m.place(); m.draw(0);          // (ry: the shelf it's on may stand along another wall)
        rt.timers.push({ min: 0.25, max: 0.25, t: 0.25, gate: false, fn: () => { if (!m.game) m.draw(rt.t); }, idx: "minicab", mine: true });
        return m;
    }
    playMini(rt) {
        const me = this, s = this.screen;
        this.game = { rows: [], w: STACK.start, t: 0, over: false, lastX: -1, fall: null };
        let off = null, tap = false, armed = false, over = 0;
        const P0 = new THREE.Vector3(), L0 = new THREE.Vector3(s.x, s.y, s.z); const ca = Math.cos(s.ry || 0), sa = Math.sin(s.ry || 0);
        const base = rt.updateCamera.bind(rt);
        return rt.runMode({
            start(r) { r.lulu.obj.visible = false; r.updateCamera = (dt, snap) => { const cam = r.set.camera, k = snap ? 1 : 1 - Math.exp(-dt * 4); cam.position.lerp(P0.set(s.x + 0.12 * ca + 0.75 * sa, s.y + 0.12, s.z - 0.12 * sa + 0.75 * ca), k); r.camLook.lerp(L0, k); cam.lookAt(r.camLook); }; off = bindPointer({ down: () => { tap = true; } }); },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) return true;
                const G = me.game;
                G.t += dt; if (G.fall) { G.fall.t += dt; if (G.fall.t > 0.6) G.fall = null; }
                me.draw(r.t);
                if (G.over) return (over += dt) > 1.2;
                if (!input.interactHeld && !input.handbrake) armed = true;
                if ((armed && (P.interact || P.confirm || P.jump)) || tap) { tap = false; me.stop(); }
                return false;
            },
            stop(r) { if (off) off(); r.updateCamera = base; r.lulu.obj.visible = true; },
        }).then(() => { const G = me.game; me.game = null; me.draw(rt.t); return { rows: G.rows.length }; });
    }
    play(rt, A) {
        const me = this;
        this.game = { rows: [], w: STACK.start, t: 0, over: false, lastX: -1, fall: null };
        let stepAway = false, off = null, tap = false, armed = false, over = 0;
        return rt.runMode({
            start() { A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0, 1.52, 1.2], [0, SCR.y + 0.04, SCR.z + 0.27], dt, snap, 4); off = bindPointer({ down: () => { tap = true; } }); },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.5, -0.28); r.lulu.update(dt, { walk: 0 });
                const G = me.game;
                cells([["row", `${G.rows.length}/${STACK.rows}`], ["minor prize", `row ${STACK.minor}`, "#6FE3FF"], ["jackpot", "the top!", "#FFE14F"]]);
                if (G.over) { hint(r, ""); return (over += dt) > 1.4; }
                if (!input.interactHeld && !input.handbrake) armed = true;
                if ((armed && (P.interact || P.confirm || P.jump)) || tap) { tap = false; me.stop(); }
                hint(r, input.device === "touch" ? "tap anywhere to stop the row · stack to the top" : input.device === "gamepad" ? `${glyph("confirm")} stop the row${backHint()}` : `Space stops the row${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); },
        }).then(() => { const G = me.game; me.game = null; me.draw(rt.t); return { rows: G.rows.length, jackpot: G.rows.length >= STACK.rows, stepAway }; });
    }
}
