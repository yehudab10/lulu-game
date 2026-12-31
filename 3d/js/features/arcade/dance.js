// features/arcade/dance.js — 💃 SIMCHA STEPS: two dance pads side by side under one big screen. A song off the radio (SIMCHA
// 101.3 — its beat measured from the track itself: data.js › SONGS2) plays, arrows rise up the screen, she steps on the
// arrow as it reaches the line: PERFECT · GOOD · miss (rules2.js › danceChart + danceJudge, pure). Alone, or head to head
// with a friend on the other pad (each screen judges its own steps; the scores ride on the group's update).
// Controls: the arrows / WASD · the d-pad / the stick · touch: tap the screen's left · bottom · top · right.
import * as THREE from "three";
import { danceChart, danceJudge, STEP } from "./rules2.js";
import { GAMES2, SONGS2 } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, hint, backHint, blip, jingle } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells, arrows } from "./play.js";
import { input, glyph } from "../../input.js";
import * as AU from "../../audio.js";

const PAD = { x: 0.55, size: 0.86 }, SCR = { w: 2.1, h: 1.05, y: 1.9, z: -1.05 };
const DIR = ["←", "↓", "↑", "→"], DCOL = ["#FF4F9A", "#6FE3FF", "#7CFF6B", "#FFE14F"];
const PANEL = [[-1, 0], [0, 1], [0, -1], [1, 0]];         // (where each arrow's panel is on a pad: x, z in thirds)

export class Dance {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared;
        this.game = null; this.lit = [new Float32Array(4), new Float32Array(4)]; this.slot = { x: 1.15, y: 0.5, z: 0.1 };
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab;
        c.box(K, 2.4, 2.6, 0.4, "#1A0B2E", 0, 1.3, SCR.z - 0.25);
        c.box(K, 2.42, 0.05, 0.05, "#7CFF6B", 0, 2.45, SCR.z - 0.04, { emissive: true }); c.box(K, 2.42, 0.05, 0.05, "#FF4F9A", 0, 1.35, SCR.z - 0.04, { emissive: true });
        for (const s of [-1, 1]) {
            const x = s * PAD.x;
            c.box(K, PAD.size + 0.08, 0.06, PAD.size + 0.08, "#2B2B33", x, 0.03, 0);
            c.box(K, 0.05, 1.05, 0.05, "#9E9E9E", x, 0.55, -PAD.size / 2 - 0.05, { metal: 0.6 });           // the safety bar's posts
            c.box(K, PAD.size, 0.05, 0.05, "#9E9E9E", x, 1.05, -PAD.size / 2 - 0.05, { metal: 0.6 });
            for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) c.box(K, PAD.size / 3 - 0.02, 0.07, PAD.size / 3 - 0.02, "#3A3A46", x + px * PAD.size / 3, 0.035, pz * PAD.size / 3);
        }
        // the 8 arrow panels (2 pads × 4): one instanced mesh, each lights in its colour when stepped on
        const S = this.shared;
        this.panels = S.panels; this.base = this.k * 8;
        const M = new THREE.Matrix4();
        for (let p = 0; p < 2; p++) for (let d = 0; d < 4; d++) { const w = c.w((p ? 1 : -1) * PAD.x + PANEL[d][0] * PAD.size / 3, 0.075, PANEL[d][1] * PAD.size / 3); M.makeRotationY(c.ry); M.setPosition(w.x, w.y, w.z); S.panels.setMatrixAt(this.base + p * 4 + d, M); }
        S.panels.instanceMatrix.needsUpdate = true;
        // the screen (its own canvas — redrawn every frame only while a song is on)
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        this.cv = cv; this.g = cv.getContext("2d");
        this.tex = this.rt.own(new THREE.CanvasTexture(cv)); this.tex.colorSpace = THREE.SRGBColorSpace;
        const scr = new THREE.Mesh(this.rt.own(new THREE.PlaneGeometry(SCR.w, SCR.h)), this.rt.own(new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false })));
        const p = c.w(0, SCR.y, SCR.z); scr.position.set(p.x, p.y, p.z); scr.rotation.y = c.ry; scr.name = "arcade_danceScreen"; scr.userData.keepClear = true;
        this.rt.add(scr);
        this.idleT = 0;
        this.colorPanels();
    }
    colorPanels() {
        const S = this.shared, C = S.C;
        for (let p = 0; p < 2; p++) for (let d = 0; d < 4; d++) { const l = this.lit[p][d]; C.set(DCOL[d]).multiplyScalar(0.25 + l * 0.75); S.panels.setColorAt(this.base + p * 4 + d, C); }
        if (S.panels.instanceColor) S.panels.instanceColor.needsUpdate = true;
    }
    drawScreen(t) {
        const g = this.g, W = 512, H = 256, G = this.game;
        g.fillStyle = "#0E0622"; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) { g.fillStyle = `hsla(${(t * 40 + i * 30) % 360}, 80%, 55%, .12)`; g.fillRect(i * 44, 0, 22, H); }
        if (!G) {
            txt(g, "SIMCHA STEPS", W / 2, 90, 54, "#7CFF6B", { glow: 16 });
            const bt = this.boardText ? this.boardText() : "";
            txt(g, Math.floor(t) % 6 < 2 ? `${GAMES2.dance.cost} CREDITS · 2 PADS` : Math.floor(t) % 6 < 4 || !bt ? "DANCE TO THE RADIO" : bt, W / 2, 150, 24, "#FFFFFF", { maxW: 470 });
            DIR.forEach((d, i) => txt(g, d, W / 2 - 90 + i * 60, 205 + Math.sin(t * 4 + i) * 8, 40, DCOL[i], { glow: 10 }));
            this.tex.needsUpdate = true; return;
        }
        // the two lanes of arrows (hers + the other pad's), rising to the line
        const lineY = 44, speed = 150;
        for (let side = 0; side < 2; side++) {
            const x0 = side ? W * 0.56 : W * 0.06, mine = side === G.pad;
            g.fillStyle = mine ? "rgba(255,255,255,.07)" : "rgba(255,255,255,.03)"; g.fillRect(x0, 0, W * 0.38, H);
            DIR.forEach((d, i) => txt(g, d, x0 + 24 + i * 46, lineY, 34, "rgba(255,255,255,.35)"));
            const ch = mine ? G.chart : (G.other ? G.chart : null);
            if (!ch) continue;
            for (let i = 0; i < ch.length; i++) {
                const a = ch[i], y = lineY + (a.t - G.t) * speed;
                if (y < lineY - 30 || y > H + 30) continue;
                if (mine && G.hit.has(i)) continue;
                txt(g, DIR[a.dir], x0 + 24 + a.dir * 46, y, 36, DCOL[a.dir], { glow: mine ? 8 : 0 });
            }
        }
        txt(g, `${G.score}`, W * 0.25, H - 22, 26, "#FFFFFF");
        if (G.other) txt(g, `${G.other.score}`, W * 0.75, H - 22, 26, "#FFFFFF");
        if (G.flash > 0) txt(g, G.judge, W * (G.pad ? 0.75 : 0.25), 110, 34, G.judge === "PERFECT" ? "#FFE14F" : G.judge === "GOOD" ? "#7CFF6B" : "#FF5252", { glow: 10 });
        if (G.t < STEP.lead) txt(g, G.song.title, W / 2, 140, 26, "#FFFFFF");
        this.tex.needsUpdate = true;
    }
    tick(dt) {
        for (let p = 0; p < 2; p++) for (let d = 0; d < 4; d++) this.lit[p][d] = Math.max(0, this.lit[p][d] - dt * 3);
        const G = this.game;
        if (G) { G.t += dt; if (G.flash > 0) G.flash -= dt; if (G.other && G.other.lit) { for (const d of G.other.lit) this.lit[1 - G.pad][d] = 1; G.other.lit = null; } this.drawScreen(this.rt.t); }
        else if ((this.idleT -= dt) <= 0) { this.idleT = 1 / 8; this.drawScreen(this.rt.t); }
        this.colorPanels();
    }
    step(dir) {
        const G = this.game;
        this.lit[G ? G.pad : 0][dir] = 1;
        if (!G) return;
        G.presses.push({ t: +G.t.toFixed(3), dir });
        const j = danceJudge(G.chart, G.presses);
        const gained = j.score - G.score;
        G.score = j.score; G.hit = new Set(j.hits);
        G.judge = gained >= 3 ? "PERFECT" : gained >= 1 ? "GOOD" : "MISS"; G.flash = 0.5;
        blip(this.rt, this.cab, [523, 587, 659, 784][dir], 0.08, "square", gained ? 0.05 : 0.02);
        if (gained >= 3) G.combo = (G.combo || 0) + 1; else G.combo = 0;
    }
    /** opts: { pad 0|1, song index, seed, peer } → { score, perfect, good, miss, stepAway } */
    play(rt, A, opts = {}) {
        const me = this, pad = opts.pad | 0, sgn = pad ? 1 : -1;
        const song = SONGS2[(opts.song | 0) % SONGS2.length], seed = opts.seed != null ? opts.seed : (Math.random() * 1e9) >>> 0;
        this.game = { pad, song, seed, chart: danceChart(song, seed), presses: [], hit: new Set(), score: 0, t: 0, flash: 0, judge: "", other: null };
        const prevMusic = AU.musicSrc();
        try { AU.setMusic(song.src, { cut: true }); AU.restartMusic(); } catch (e) { /* no audio */ }
        let stepAway = false, off = null, taps = [], over = 0;
        const end = STEP.lead + STEP.secs + 1.5;
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [sgn * 0.12, 1.95, 0.55], [sgn * 0.03, 1.8, SCR.z], dt, snap, 4);
                off = bindPointer({ down: e => { const dx = e.clientX - window.innerWidth / 2, dy = e.clientY - window.innerHeight / 2; taps.push(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 3) : (dy > 0 ? 1 : 2)); } });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                const sp = me.cab.w(sgn * PAD.x, 0, 0.05), o = r.lulu.obj.position;
                o.x += (sp.x - o.x) * Math.min(1, dt * 8); o.z += (sp.z - o.z) * Math.min(1, dt * 8);
                r.lulu.obj.rotation.y = me.cab.ry + Math.PI;
                const G = me.game;
                r.lulu.update(dt, { walk: 0, cheer: G.flash > 0.3 && G.judge !== "MISS" });
                cells([["score", G.score], [G.judge || "step", G.judge ? "!" : "♪", G.judge === "MISS" ? "#FF5252" : "#7CFF6B"], ["time", Math.max(0, Math.ceil(end - 1.5 - G.t)), "#FFFFFF"], ["best today", A.best ? A.best("dance") : 0, "#FFE14F"]]);
                arrows(G.t < end);
                if (G.t >= end) { arrows(false); hint(r, ""); return (over += dt) > 1.0; }
                // the arrows: keys / d-pad edges; the stick flicks; taps
                if (P.left || P.navLeft) me.step(0); if (P.down) me.step(1); if (P.up) me.step(2); if (P.right || P.navRight) me.step(3);
                const sx = input.device === "gamepad" ? input.moveX : 0, sy = input.device === "gamepad" ? input.moveY : 0, dir = Math.hypot(sx, sy) > 0.6 ? (Math.abs(sx) > Math.abs(sy) ? (sx < 0 ? 0 : 3) : (sy > 0 ? 1 : 2)) : -1;
                if (dir >= 0 && dir !== G.stick) me.step(dir); G.stick = dir;
                while (taps.length) me.step(taps.shift());
                hint(r, input.device === "touch" ? "tap the arrow side of the screen on the beat" : input.device === "gamepad" ? `${glyph("move")} step on the arrows${backHint()}` : `the arrows: step on the beat${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); try { if (prevMusic) AU.setMusic(prevMusic); } catch (e) { /* */ } },
        }).then(() => { const G = me.game; me.game = null; const j = danceJudge(G.chart, G.presses); return Object.assign({ stepAway, seed: G.seed, presses: G.presses }, j); });
    }
}
export function danceShared(rt, n = 1) {
    const g = new THREE.BoxGeometry(0.26, 0.012, 0.26);
    const panels = new THREE.InstancedMesh(rt.own(g), rt.own(new THREE.MeshBasicMaterial({ toneMapped: false })), n * 8);
    panels.frustumCulled = false; panels.name = "arcade_dancepanels";
    rt.add(panels);
    return { panels, C: new THREE.Color() };
}
export { DIR };
