// features/arcade/roller.js — 🥔 ROLL-A-LATKE: the alley roller. Four lanes side by side along the back wall; nine balls a
// game rolled up the lane, over the hump, onto the ring board (rules.js › rollerShot decides where it lands — pure). The
// balls of all four lanes are ONE instanced mesh; the four ring boards one mesh with one canvas; each lane's score is a cell
// of the room's screen atlas. A lane nobody's on runs its attract screen; a kid plays lane 3 now and then.
import * as THREE from "three";
import { ROLL, rollerShot } from "./rules.js";
import { TUNE, GAMES } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, aimKit, hint, throwHint, backHint, blip, jingle, thud } from "./machine.js";
import { Thrower } from "./controls.js";
import { cells, pop, power } from "./play.js";
import { snap, packThrow } from "./wire.js";

const NB = TUNE.roller.balls;
const AL = Math.atan2(ROLL.board.rise, ROLL.board.len);
/** A point on the ring board (u up it, x across) → lane-local {x, y, z}. */
export function boardAt(u, x) { return { x, y: ROLL.hump - 0.06 + u * Math.sin(AL) + 0.03, z: -(ROLL.L + ROLL.board.d0 + u * Math.cos(AL)) }; }

/** The ring board's picture (one canvas for all four lanes). */
function boardMaterial(rt) {
    if (rt.data.rollBoard) return rt.data.rollBoard;
    const B = ROLL.board, W = 256, H = Math.round(W * B.len / (B.half * 2));
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"), sx = W / (B.half * 2), sy = H / B.len;
    const px = (x, u) => [W / 2 + x * sx, H - u * sy];
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, "#3A1C71"); grd.addColorStop(1, "#1B0F3A");
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    const [cx, cy] = px(ROLL.centre.x, ROLL.centre.u);
    const ringCol = ["#FF4F9A", "#FFB300", "#6FE3FF", "#7CFF6B"], vals = [50, 40, 30, 20];
    for (let i = ROLL.ringR.length - 1; i >= 0; i--) {
        g.fillStyle = ringCol[i]; g.beginPath(); g.arc(cx, cy, ROLL.ringR[i] * sx, 0, 7); g.fill();
        g.fillStyle = "#14082B"; g.beginPath(); g.arc(cx, cy, ROLL.ringR[i] * sx - 6, 0, 7); g.fill();
    }
    g.fillStyle = "#000"; g.beginPath(); g.arc(cx, cy, ROLL.ringR[0] * sx * 0.7, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) txt(g, vals[i], cx, cy - (i ? (ROLL.ringR[i] + ROLL.ringR[i - 1]) / 2 : 0) * sy - (i ? 0 : 0), i ? 15 : 13, i ? ringCol[i] : "#FFFFFF");
    for (const cp of ROLL.cups) {
        const [x, y] = px(cp.x, cp.u);
        g.fillStyle = "#FFD54F"; g.beginPath(); g.arc(x, y, ROLL.cupR * sx + 4, 0, 7); g.fill();
        g.fillStyle = "#000"; g.beginPath(); g.arc(x, y, ROLL.cupR * sx - 2, 0, 7); g.fill();
        txt(g, "100", x, y - ROLL.cupR * sx - 11, 14, "#FFD54F");
    }
    txt(g, "10", W / 2, H - 16, 16, "#FFFFFF");
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return (rt.data.rollBoard = rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35 })));
}

export class Roller {
    /** k: the lane (0–3); shared: { balls (InstancedMesh, 4 × NB), boards: [geometries] } */
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared; this.base = k * NB;
        this.game = null;               // { score, balls, rolled, who: "me" | "npc" }
        this.flying = [];               // [{ i, path, t, r }]
        this.tray = [];                 // ball indices waiting in the tray
        for (let i = 0; i < NB; i++) this.tray.push(i);
        this.flash = 0; this.last = null;
        this.slot = { x: 0.3, y: 0.55, z: 0.02 };            // (the ticket mouth, lane-local)
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab, L = ROLL.L, H = ROLL.half, y0 = ROLL.y0;
        const col = ["#FF9F1C", "#FF4F9A", "#6FE3FF", "#7CFF6B"][this.k];
        // the body: the front (the ball tray), the lane bed, the side rails + their neon, the hump, the cage, the backboard
        c.box(K, H * 2 + 0.16, y0 - 0.05, 0.5, "#2A1B4A", 0, (y0 - 0.05) / 2, -0.2);
        c.box(K, H * 2 + 0.1, 0.03, 0.42, "#151022", 0, y0 - 0.1, 0.05);                       // the tray
        c.box(K, H * 2, 0.04, L, "#C8862E", 0, y0 - 0.02, -L / 2 - 0.02);                       // the lane (wood)
        c.box(K, H * 2 + 0.16, y0 - 0.1, L, "#2A1B4A", 0, (y0 - 0.1) / 2, -L / 2 - 0.02);
        for (const s of [-1, 1]) {
            c.box(K, 0.08, 0.2, L + 1.4, "#3B2A63", s * (H + 0.04), y0 + 0.08, -L / 2 - 0.45);
            c.box(K, 0.03, 0.03, L + 1.3, col, s * (H + 0.045), y0 + 0.19, -L / 2 - 0.45, { emissive: true });
            c.box(K, 0.06, 2.0, 0.06, "#3B2A63", s * (H + 0.04), y0 + 1.0, -L - 1.05);                   // (the cage's posts)
        }
        c.box(K, H * 2, 0.06, 0.12, "#E0A040", 0, ROLL.hump - 0.03, -L, { rx: 0.5 });           // the hump
        c.box(K, H * 2 + 0.16, 1.15, 0.1, "#2A1B4A", 0, y0 + 0.55, -L - 1.12);                  // behind the board
        c.box(K, H * 2 + 0.2, 0.62, 0.12, "#2A1B4A", 0, 2.3, -L - 1.1);                        // the score head
        c.box(K, H * 2 + 0.22, 0.04, 0.05, col, 0, 2.62, -L - 1.04, { emissive: true });
        c.box(K, H * 2 + 0.22, 0.04, 0.05, col, 0, 1.98, -L - 1.04, { emissive: true });
        // the ring board (one mesh for all lanes — room.js merges shared.boards)
        const B = ROLL.board, bg = new THREE.PlaneGeometry(B.half * 2, B.len);
        bg.rotateX(-Math.PI / 2 + AL);
        const mid = boardAt(B.len / 2, 0);
        bg.rotateY(c.ry); const w = c.w(0, mid.y - 0.03, mid.z); bg.translate(w.x, w.y, w.z);
        this.shared.boards.push(bg);
        this.shared.boardMat = boardMaterial(this.rt);
        // its screen (the score / the attract loop)
        this.cell = atlas.cell((g, W, Hh, t) => this.draw(g, W, Hh, t));
        atlas.quad(c, this.cell, H * 2 + 0.06, 0.5, 0, 2.3, -L - 1.03);
        this.atlas = atlas;
        this.placeTray();
    }
    // ── the balls ──
    setBall(i, x, y, z, spin = 0) {
        const M = this.shared.M4, w = this.cab.w(x, y, z);
        M.compose(this.shared.P3.set(w.x, w.y, w.z), this.shared.Q.setFromAxisAngle(this.shared.AX, spin), this.shared.S3.setScalar(1));
        this.shared.balls.setMatrixAt(this.base + i, M);
    }
    hideBall(i) { this.shared.M4.makeScale(0, 0, 0); this.shared.balls.setMatrixAt(this.base + i, this.shared.M4); }
    placeTray() {
        this.tray.forEach((b, j) => this.setBall(b, -ROLL.half + 0.08 + (j % 5) * 0.11, ROLL.y0 - 0.02, 0.1 - Math.floor(j / 5) * 0.12));
        this.shared.balls.instanceMatrix.needsUpdate = true;
    }
    /** Roll ball from the tray: → the rules' result (and the flight starts) | null (no ball in the tray). */
    roll(t, who = "me") {
        if (!this.tray.length) return null;
        const i = this.tray.shift();
        const r = rollerShot({ x0: t.x0 || 0, aim: t.aim, p: t.p });
        this.flying.push({ i, r, t: 0, who, done: false, path: this.pathOf(r) });
        this.placeTray();
        blip(this.rt, this.cab, 110, 0.5, "sawtooth", who === "me" ? 0.05 : 0.025, 70);
        return r;
    }
    pathOf(r) {
        const L = ROLL.L, v = r.v, v1 = Math.max(0.01, v - 0.18), avg = (v + v1) / 2;
        const x0 = r.xh - Math.tan(0) * 0;                              // (the hump's x; she lets go from the middle)
        const tA = L / avg;
        const seg = [];
        if (r.kind === "short" || (r.kind === "side" && r.u < 0)) {
            // up the lane part way and back down
            const up = Math.min(L * 0.95, v * v / 3.2);
            return { kind: "short", T: 2.2, at: s => { const u = s < 1.1 ? Math.sin(s / 1.1 * Math.PI / 2) * up : up * (1 - (s - 1.1) / 1.1); return { x: x0 * (u / L), y: ROLL.y0 + 0.04 + u * 0.05, z: -u }; } };
        }
        const vz = v1 * 0.86, vy = v1 * 0.5, land = r.land || 0.3;
        const lp = r.u >= 0 ? boardAt(Math.min(ROLL.board.len, r.u), r.x) : { x: r.x, y: ROLL.hump, z: -L - 0.5 };
        const sink = r.kind === "ring" || r.kind === "cup";
        const tC = sink ? 0.28 : 0.55;
        seg.push(tA, land, tC);
        return {
            kind: r.kind, T: tA + land + tC + 0.1, lp, at: s => {
                if (s < tA) { const u = s / tA; return { x: x0 * u, y: ROLL.y0 + 0.04 + u * (ROLL.hump - ROLL.y0), z: -L * u }; }
                s -= tA;
                if (s < land) { const k = s / land; return { x: x0 + (lp.x - x0) * k, y: ROLL.hump + vy * s - 4.905 * s * s + 0.03, z: -L - (Math.abs(lp.z) - L) * k }; }
                s -= land;
                const k = Math.min(1, s / tC);
                if (sink) return { x: lp.x, y: lp.y - k * 0.12, z: lp.z, scale: 1 - k * 0.6 };
                const bt = boardAt(0, lp.x * 0.5);       // (rolls down the board to the 10 slot)
                return { x: lp.x + (bt.x - lp.x) * k, y: lp.y + (bt.y - 0.08 - lp.y) * k, z: lp.z + (bt.z - lp.z) * k };
            },
        };
    }
    tick(dt) {
        if (this.flash > 0) this.flash -= dt;
        let dirty = false;
        for (const f of this.flying) {
            f.t += dt;
            const s = Math.min(f.t, f.path.T), p = f.path.at(s);
            if (f.t < f.path.T) { this.setBall(f.i, p.x, p.y, p.z, -f.t * 18); if (p.scale != null && p.scale < 0.99) { this.shared.balls.getMatrixAt(this.base + f.i, this.shared.M4); this.shared.M4.scale(this.shared.S3.setScalar(p.scale)); this.shared.balls.setMatrixAt(this.base + f.i, this.shared.M4); } }
            else if (!f.done) { f.done = true; this.hideBall(f.i); this.scored(f); }
            dirty = true;
            if (f.t > f.path.T + 0.9) { f.gone = true; this.tray.push(f.i); }
        }
        if (this.flying.some(f => f.gone)) { this.flying = this.flying.filter(f => !f.gone); this.placeTray(); }
        if (dirty) this.shared.balls.instanceMatrix.needsUpdate = true;
    }
    scored(f) {
        const G = this.game, r = f.r;
        if (G && G.who === f.who) { G.score += r.score; G.landed++; this.last = r; this.flash = 0.8; this.atlas.dirty(this.cell); if (G.who === "me") pop(r.score ? `+${r.score}` : "0", r.score >= 50 ? "#7CFF6B" : "#FFE14F"); }
        if (r.score >= 100) jingle(this.rt, this.cab, [784, 988, 1175, 1568], 0.08, "square", 0.06);
        else if (r.score >= 40) jingle(this.rt, this.cab, [659, 880], 0.07, "square", 0.05);
        else if (r.score > 0) blip(this.rt, this.cab, 330 + r.score * 6, 0.09, "triangle", 0.05);
        else thud(this.rt, this.cab, 0.06, 140);
        if (this.onScore) this.onScore(this, f, r);
    }
    get idle() { return !this.flying.length; }
    // ── the screen ──
    draw(g, W, H, t) {
        const G = this.game, col = ["#FF9F1C", "#FF4F9A", "#6FE3FF", "#7CFF6B"][this.k];
        g.fillStyle = "#0B0620"; g.fillRect(0, 0, W, H);
        if (G) {
            txt(g, "SCORE", W * 0.27, 26, 22, "#FFFFFF");
            txt(g, G.score, W * 0.27, 86, 64, this.flash > 0 ? "#FFE14F" : col, { glow: 12 });
            txt(g, "BALLS", W * 0.77, 26, 22, "#FFFFFF");
            txt(g, Math.max(0, NB - G.rolled), W * 0.77, 86, 64, "#FFFFFF");
            if (this.last && this.flash > 0) txt(g, `+${this.last.score}`, W / 2, H - 22, 30, "#FFE14F", { glow: 10 });
            return this.flash > 0;
        }
        // attract: the name, a latke rolling across, "4 CREDITS"
        const x = ((t * 70 + this.k * 60) % (W + 80)) - 40;
        g.fillStyle = "#C98B3A"; g.beginPath(); g.ellipse(x, H - 34, 22, 15, t * 3, 0, 7); g.fill();
        g.fillStyle = "#E8B96B"; g.beginPath(); g.ellipse(x - 4, H - 38, 10, 6, t * 3, 0, 7); g.fill();
        txt(g, "ROLL-A-LATKE", W / 2, 34, 32, col, { glow: 14, maxW: W - 16 });
        if (Math.floor(t * 2) % 2) txt(g, `${GAMES.roller.cost} CREDITS`, W / 2, 80, 22, "#FFFFFF");
        else txt(g, "HIGH SCORE 450", W / 2, 80, 22, "#FFE14F");
        return true;
    }
    // ── a game ──
    start(who = "me") { this.game = { score: 0, rolled: 0, landed: 0, who }; this.atlas.dirty(this.cell); }
    end() { const G = this.game; this.game = null; this.atlas.dirty(this.cell); return G; }

    /** Her game at this lane (a mode on the interiors engine). → { score } (when she's rolled all nine / stepped away) */
    play(rt, A) {
        const T = new Thrower({ period: 1.35 }), K = aimKit(rt);
        this.start("me");
        const me = this;
        let stepAway = false;
        return rt.runMode({
            start() { T.bind(() => true); A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0, 2.05, 1.05], [0, 0.95, -ROLL.L - 0.25], dt, snap); },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.6, -0.3);
                r.lulu.update(dt, { walk: 0 });
                const G = me.game;
                if (!G) return true;
                cells([["score", G.score], ["ball", `${Math.min(NB, G.rolled + (G.rolled < NB ? 1 : 0))}/${NB}`, "#6FE3FF"], ["tickets", A.tix ? A.tix("roller", G.score) : 0, "#FFE14F"], ["best today", A.best ? A.best("roller") : 0, "#7CFF6B"]]);
                if (G.rolled >= NB) { K.hide(); power(null); hint(r, ""); return me.idle && G.landed >= NB; }
                const th = T.update(dt);
                // the aim dots along the lane + the meter by her hand
                const pts = []; const ax = T.aim * 0.09;
                for (let i = 0; i < K.N; i++) { const z = -0.15 - i * (ROLL.L / K.N); pts.push(me.cab.w(Math.tan(ax) * -z, ROLL.y0 + 0.012, z)); }
                K.dotsAt(pts);
                power(T.holding ? T.power : 0, [0.42, 0.58]);
                if (th && me.tray.length) { const q = snap(th), res = me.roll({ x0: 0, aim: q.aim, p: q.p }, "me"); if (res) { G.rolled++; r.lulu.update(0.01, {}); if (me.onThrow) me.onThrow(packThrow(q), G); } }
                hint(r, `${throwHint("roll")}${backHint()}`);
                return false;
            },
            stop(r) { T.unbind(); K.hide(); power(null); hint(r, ""); A.cam = null; },
        }).then(() => { const G = me.end() || { score: 0 }; return { score: G.score, stepAway, rolled: G.rolled }; });
    }
    /** The house kid's roll (the room's shared timer: the same on every screen in the room). */
    npcRoll(R) {
        if (this.game && this.game.who !== "npc") return;
        if (!this.game) this.start("npc");
        if (this.game.rolled >= NB) { const G = this.end(); if (this.onNpcDone) this.onNpcDone(this, G); return; }
        if (!this.tray.length) return;
        this.roll({ x0: 0, aim: (R() * 2 - 1) * 0.5, p: 0.5 + (R() * 2 - 1) * 0.22 }, "npc");
        this.game.rolled++;
    }
}
