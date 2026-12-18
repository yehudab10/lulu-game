// features/arcade/bop.js — 🍞 BOP-A-BOBKA: the reflex game. A waist-high table with six holes; bobkas pop up (bop them: +1),
// now and then a golden rugelach (+3) — and Bubbe's challah (−2: never bop the challah). 30 seconds, faster and faster.
// The pop-up order is dealt for each game (rules.js › bopPattern); what it pays is only what she bopped (bopScore).
// Touch: tap the hole. Pad: point the stick at a hole, ✕ bops. Keys: the arrows pick the hole, Space bops.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bopPattern, bopUpAt, BOP, rng, hashStr } from "./rules.js";
import { TUNE, GAMES } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle, thud } from "./machine.js";
import { bindPointer, Nav } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const TOP = 0.86, HOLES = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) HOLES.push({ x: (c - 1) * 0.34, z: r ? -0.58 : -0.24 });
const KCOL = { bobka: "#6D4C41", gold: "#FFC94A" };

export class Bop {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared; this.base = k * 6;
        this.game = null; this.sel = 1; this.swing = 0; this.flash = 0; this.pops = new Array(6).fill(0);
        this.slot = { x: 0.5, y: 0.5, z: 0.03 };
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab, col = this.k ? "#FFB300" : "#7CFF6B", body = this.k ? "#3A1F0A" : "#0F2E1A";
        c.box(K, 1.16, TOP, 0.86, body, 0, TOP / 2, -0.41);
        c.box(K, 1.2, 0.05, 0.9, "#F5E6C8", 0, TOP + 0.02, -0.41);
        c.box(K, 1.22, 0.04, 0.04, col, 0, TOP + 0.05, 0.04, { emissive: true });
        for (const h of HOLES) { c.cyl(K, 0.12, 0.12, 0.02, "#120A06", h.x, TOP + 0.05, h.z, {}, 18); c.cyl(K, 0.135, 0.135, 0.012, col, h.x, TOP + 0.045, h.z, { emissive: true }, 18); }
        c.box(K, 1.16, 1.3, 0.14, body, 0, TOP + 0.65, -0.9);              // the back panel
        c.box(K, 1.2, 0.04, 0.05, col, 0, TOP + 1.32, -0.83, { emissive: true });
        this.cell = atlas.cell((g, W, H, t) => this.draw(g, W, H, t));
        atlas.quad(c, this.cell, 0.98, 0.6, 0, TOP + 0.85, -0.82);
        this.atlas = atlas;
        const S = this.shared;
        this.mallet = new THREE.Mesh(S.geo.mallet, S.mats.mallet); this.rt.add(this.mallet);
        this.placeAll(0);
    }
    hole(i) { return HOLES[i]; }
    placeAll(t) {
        const S = this.shared;
        for (let i = 0; i < 6; i++) {
            const h = HOLES[i], up = this.pops[i];
            const kind = this.kinds ? this.kinds[i] : "bobka";
            const y = TOP - 0.1 + up * 0.17, w = this.cab.w(h.x, y, h.z);
            S.E.set(0, this.cab.ry + (i * 1.3), 0); S.Q.setFromEuler(S.E);
            S.M4.compose(S.P3.set(w.x, w.y, w.z), S.Q, S.S3.setScalar(up > 0.02 ? 1 : 0.001));
            if (kind === "challah") { S.loaf.setMatrixAt(this.base + i, S.ZERO); S.challah.setMatrixAt(this.base + i, S.M4); }
            else { S.challah.setMatrixAt(this.base + i, S.ZERO); S.loaf.setMatrixAt(this.base + i, S.M4); S.loaf.setColorAt(this.base + i, S.C.set(KCOL[kind] || KCOL.bobka)); }
        }
        S.loaf.instanceMatrix.needsUpdate = true; S.challah.instanceMatrix.needsUpdate = true; if (S.loaf.instanceColor) S.loaf.instanceColor.needsUpdate = true;
        // the mallet over the picked hole (swinging down when she bops)
        const h = HOLES[this.sel], sw = this.swing > 0 ? Math.sin(this.swing / 0.16 * Math.PI) : 0;
        const w = this.cab.w(h.x + 0.05, TOP + 0.34 - sw * 0.2, h.z + 0.12);
        this.mallet.position.set(w.x, w.y, w.z); this.mallet.rotation.set(0, this.cab.ry, 0.5 + sw * 0.9, "YXZ");
        this.mallet.visible = !!this.game;
    }
    tick(dt) {
        const G = this.game;
        if (this.swing > 0) this.swing -= dt;
        if (this.flash > 0) this.flash -= dt;
        if (G) {
            G.t += dt;
            this.kinds = this.kinds || new Array(6).fill("bobka");
            for (let i = 0; i < 6; i++) {
                const j = bopUpAt(G.pattern, i, G.t, G.hit);
                const want = j >= 0 ? 1 : 0;
                if (j >= 0) this.kinds[i] = G.pattern[j].kind;
                if (want && this.pops[i] < 0.05 && j !== G.popped[i]) { G.popped[i] = j; blip(this.rt, this.cab, 520 + i * 40, 0.05, "square", 0.025); }
                this.pops[i] += (want - this.pops[i]) * Math.min(1, dt * (want ? 18 : 10));
            }
            if (G.who === "npc") this.npcTick(dt);
            if (Math.floor(G.t) !== G.sec) { G.sec = Math.floor(G.t); this.atlas.dirty(this.cell); }
        } else for (let i = 0; i < 6; i++) this.pops[i] *= Math.max(0, 1 - dt * 8);
        this.placeAll(G ? G.t : 0);
    }
    /** A bop on hole i now → the points (0 = a miss). */
    bop(i) {
        const G = this.game;
        this.sel = i; this.swing = 0.16;
        if (!G) return 0;
        const j = bopUpAt(G.pattern, i, G.t, G.hit);
        G.bops.push({ t: +G.t.toFixed(3), hole: i });
        if (j < 0) { thud(this.rt, this.cab, 0.05, 300); return 0; }
        G.hit.add(j);
        const k = G.pattern[j].kind, pts = BOP.kinds[k];
        G.score += pts; this.flash = 0.35; this.lastPts = pts; this.atlas.dirty(this.cell);
        if (k === "gold") jingle(this.rt, this.cab, [988, 1319, 1568], 0.06, "square", 0.05);
        else if (k === "challah") { jingle(this.rt, this.cab, [330, 247], 0.12, "triangle", 0.06); if (this.onChallah && G.who === "me") this.onChallah(this); }
        else blip(this.rt, this.cab, 200, 0.07, "triangle", 0.07, 90);
        return pts;
    }
    draw(g, W, H, t) {
        const G = this.game, col = this.k ? "#FFB300" : "#7CFF6B";
        g.fillStyle = "#0C0A06"; g.fillRect(0, 0, W, H);
        if (G) {
            const left = Math.max(0, Math.ceil(TUNE.bop.secs - G.t));
            txt(g, "TIME", W * 0.25, 24, 20, "#FFFFFF"); txt(g, left, W * 0.25, 84, 62, left <= 5 ? "#FF5252" : "#FFE14F", { glow: 10 });
            txt(g, "BOPS", W * 0.75, 24, 20, "#FFFFFF"); txt(g, G.score, W * 0.75, 84, 62, col, { glow: 10 });
            if (this.flash > 0) txt(g, this.lastPts > 0 ? `+${this.lastPts}` : `${this.lastPts}`, W / 2, H - 18, 26, this.lastPts > 0 ? "#7CFF6B" : "#FF5252");
            return this.flash > 0;
        }
        txt(g, "BOP-A-BOBKA", W / 2, 34, 32, col, { glow: 14, maxW: W - 16 });
        const up = Math.abs(Math.sin(t * 3));
        g.fillStyle = "#6D4C41"; g.beginPath(); g.ellipse(W / 2, H - 30 - up * 20, 26, 14, 0, 0, 7); g.fill();
        g.strokeStyle = "#A1887F"; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 18, H - 34 - up * 20); g.quadraticCurveTo(W / 2, H - 22 - up * 20, W / 2 + 18, H - 34 - up * 20); g.stroke();
        g.fillStyle = "#120A06"; g.fillRect(W / 2 - 34, H - 22, 68, 10);
        if (Math.floor(t * 2) % 2) txt(g, `${GAMES.bop.cost} CREDITS`, W / 2, 74, 20, "#FFFFFF");
        return true;
    }
    start(who = "me", seed = (Math.random() * 1e9) >>> 0) {
        this.game = { who, t: 0, sec: -1, score: 0, pattern: bopPattern(seed), hit: new Set(), bops: [], popped: new Array(6).fill(-1), seed };
        this.atlas.dirty(this.cell);
    }
    end() { const G = this.game; this.game = null; this.atlas.dirty(this.cell); this.placeAll(0); return G; }
    npcTick(dt) {
        const G = this.game;
        G.npcT = (G.npcT || 0) - dt;
        if (G.npcT > 0) return;
        G.npcT = 0.25;
        for (let i = 0; i < 6; i++) {
            const j = bopUpAt(G.pattern, i, G.t, G.hit);
            if (j >= 0 && G.t > G.pattern[j].at + 0.35 && G.pattern[j].kind !== "challah" && G.R() < 0.7) { this.bop(i); break; }
        }
        if (G.t >= TUNE.bop.secs) { const g = this.end(); if (this.onNpcDone) this.onNpcDone(this, g); }
    }
    npcPlay(R) { if (this.game) return; this.start("npc", (R() * 1e9) >>> 0); this.game.R = R; }

    /** Her game. → { score, stepAway } */
    play(rt, A) {
        const me = this, nav = new Nav();
        this.start("me");
        let stepAway = false, taps = [];
        let off = null;
        const pickTap = (cx, cy) => {
            const cam = rt.set.camera, r = document.getElementById("scene").getBoundingClientRect();
            let best = -1, bd = 1e9;
            for (let i = 0; i < 6; i++) {
                const v = me.cab.v3(HOLES[i].x, TOP + 0.05, HOLES[i].z).project(cam);
                const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height, d = Math.hypot(sx - cx, sy - cy);
                if (d < bd) { bd = d; best = i; }
            }
            return bd < Math.max(70, r.width * 0.12) ? best : -1;
        };
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0, 2.3, 0.78], [0, TOP + 0.02, -0.42], dt, snap, 4);
                off = bindPointer({ down: e => { const i = pickTap(e.clientX, e.clientY); if (i >= 0) taps.push(i); } });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.42, -0.32);
                r.lulu.update(dt, { walk: 0 });
                const G = me.game;
                if (!G) return true;
                cells([["score", G.score], ["time", Math.max(0, Math.ceil(TUNE.bop.secs - G.t)), "#FFFFFF"], ["tickets", A.tix ? A.tix("bop", G.score) : 0, "#FFE14F"], ["best today", A.best ? A.best("bop") : 0, "#7CFF6B"]]);
                if (G.t >= TUNE.bop.secs) { hint(r, ""); return (G.over = (G.over || 0) + dt) > 0.8; }
                // pick: the stick points at a hole (pad) · the arrows step (keys) · a tap is a bop where she tapped
                if (input.device === "gamepad" && Math.hypot(input.moveX, input.moveY) > 0.5) {
                    const col = input.moveX < -0.35 ? 0 : input.moveX > 0.35 ? 2 : 1, row = input.moveY > 0.25 ? 0 : input.moveY < -0.25 ? 1 : Math.floor(me.sel / 3);
                    me.sel = row * 3 + col;
                } else {
                    const n = nav.step(dt, P);
                    if (n.edge) { const col = Math.max(0, Math.min(2, (me.sel % 3) + n.dx)), row = Math.max(0, Math.min(1, Math.floor(me.sel / 3) - n.dy)); me.sel = row * 3 + col; }
                }
                if (P.interact || P.confirm || P.jump) me.bop(me.sel);
                while (taps.length) me.bop(taps.shift());
                hint(r, input.device === "touch" ? "tap the bobkas · never the challah" : input.device === "gamepad" ? `${glyph("move")} point · ${glyph("confirm")} bop${backHint()}` : `arrows pick · Space bops · never the challah${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); },
        }).then(() => { const G = me.end() || { score: 0 }; return { score: G.score, stepAway, bops: G.bops, seed: G.seed }; });
    }
}

/** The shapes both bop tables share: the loaf (bobka / golden rugelach, coloured per instance), the challah, the mallet. */
export function bopShared(rt, n = 2) {
    const own = x => rt.own(x);
    const tint = (g, c) => { const C = new THREE.Color(c), k = g.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g.index ? g.toNonIndexed() : g; };
    // a bobka: a fat twisted loaf (white: the instance colour browns it) with darker swirl ridges
    const loafParts = [tint(new THREE.CapsuleGeometry(0.06, 0.1, 4, 10).rotateZ(Math.PI / 2), "#ffffff")];
    for (let i = 0; i < 4; i++) loafParts.push(tint(new THREE.TorusGeometry(0.058, 0.012, 5, 12).rotateY(Math.PI / 2).rotateZ(0.5).translate(-0.06 + i * 0.04, 0, 0), "#8a8a8a"));
    const loaf = mergeGeometries(loafParts, false);
    // the challah: three plaits side by side, sesame on top
    const ch = [];
    for (const [z, y] of [[-0.035, 0], [0.035, 0], [0, 0.04]]) for (let i = 0; i < 4; i++) ch.push(tint(new THREE.SphereGeometry(0.042 - Math.abs(i - 1.5) * 0.004, 9, 7).translate(-0.075 + i * 0.05, y, z + ((i % 2) ? 0.01 : -0.01)), "#E1A84A"));
    for (let i = 0; i < 10; i++) ch.push(tint(new THREE.SphereGeometry(0.006, 4, 3).translate(-0.07 + i * 0.016, 0.085, (i % 3 - 1) * 0.02), "#FFF8E1"));
    const challah = mergeGeometries(ch, false);
    const mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
    const L = new THREE.InstancedMesh(own(loaf), mat, n * 6), C = new THREE.InstancedMesh(own(challah), mat, n * 6);
    L.frustumCulled = C.frustumCulled = false; L.name = "arcade_bobkas"; C.name = "arcade_challahs";
    rt.add(L); rt.add(C);
    const mallet = mergeGeometries([tint(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12).rotateZ(Math.PI / 2), "#FF4F9A"), tint(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6).translate(0, 0.16, 0), "#FFE14F")], false);
    const Z = new THREE.Matrix4().makeScale(0, 0, 0);
    return { loaf: L, challah: C, geo: { mallet: own(mallet) }, mats: { mallet: own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })) },
        M4: new THREE.Matrix4(), Q: new THREE.Quaternion(), P3: new THREE.Vector3(), S3: new THREE.Vector3(), E: new THREE.Euler(), C: new THREE.Color(), ZERO: Z };
}
export { HOLES, hashStr, rng };
