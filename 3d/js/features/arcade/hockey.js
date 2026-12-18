// features/arcade/hockey.js — 🏒 SCHMEAR HOCKEY: the air-hockey table. First to 7. Alone she plays the house (Bubbe's
// grandson Mendy, who is very proud of his wrist); with a friend it's head to head by invitation — each screen runs the
// puck while it's on ITS half (net.js passes it over at the middle line: whoever is about to hit it is the one deciding the
// hit, so her own swing never waits on the network), the scores travel with it.
// Controls: the stick / the arrows move her paddle · touch: drag on the picture (the paddle follows her finger).
import * as THREE from "three";
import { HOCKEY, hockeyNew, hockeyStep, hockeyMove, hockeyAI, hockeyOver, hockeyServe } from "./rules2.js";
import { GAMES2 } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, hint, backHint, blip, jingle, thud } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const TOP = 0.78, STEP = 1 / 120;

export class Hockey {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared;
        this.st = hockeyNew(); this.game = null; this.flash = 0; this.acc = 0;
        this.slot = { x: 0.55, y: 0.5, z: HOCKEY.l + 0.2 };
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab, H = HOCKEY;
        c.box(K, H.w * 2 + 0.22, TOP - 0.06, H.l * 2 + 0.22, "#0D47A1", 0, (TOP - 0.06) / 2, 0);
        c.box(K, H.w * 2, 0.02, H.l * 2, "#E3F2FD", 0, TOP - 0.03, 0);                                    // the air surface
        c.box(K, H.w * 2 + 0.02, 0.022, 0.015, "#E53935", 0, TOP - 0.02, 0, { emissive: true });               // the middle line
        for (const s of [-1, 1]) {
            c.box(K, 0.08, 0.08, H.l * 2 + 0.22, "#1565C0", s * (H.w + 0.04), TOP + 0.01, 0);                  // the side rails
            c.box(K, 0.02, 0.02, H.l * 2 + 0.2, s > 0 ? "#6FE3FF" : "#FF4F9A", s * (H.w + 0.085), TOP + 0.03, 0, { emissive: true });
            for (const g of [-1, 1]) c.box(K, H.w - H.goal + 0.04, 0.08, 0.08, "#1565C0", g * (H.goal + (H.w - H.goal) / 2 + 0.02), TOP + 0.01, s * (H.l + 0.04));   // the ends, either side of the goal
            c.box(K, H.goal * 2, 0.03, 0.06, "#05030A", 0, TOP - 0.05, s * (H.l + 0.03));                       // the goal slot
        }
        for (const z of [-0.5, 0.5]) c.cyl(K, 0.15, 0.15, 0.012, "#90CAF9", 0, TOP - 0.015, z * H.l, {}, 20);       // the face-off rings
        c.box(K, 0.9, 0.5, 0.1, "#0D47A1", 0, 1.45, -H.l - 0.16);                                                  // the score head (at the far end)
        c.box(K, 0.92, 0.04, 0.04, "#6FE3FF", 0, 1.72, -H.l - 0.1, { emissive: true });
        c.box(K, 0.06, 0.7, 0.06, "#0D47A1", 0, 1.0, -H.l - 0.16);
        this.cell = atlas.cell((g, W, Hh, t) => this.draw(g, W, Hh, t));
        atlas.quad(c, this.cell, 0.82, 0.42, 0, 1.45, -H.l - 0.1);
        this.atlas = atlas;
        const S = this.shared;
        ["#1B1B1B", "#6FE3FF", "#FF4F9A"].forEach((c, i) => S.mesh.setColorAt(this.k * 3 + i, S.C.set(c)));
        if (S.mesh.instanceColor) S.mesh.instanceColor.needsUpdate = true;
        this.place();
    }
    /** The puck + both paddles: three instances of one shared cylinder (one draw). */
    place() {
        const S = this.st, X = this.shared, put = (i, x, z, r, h) => { const w = this.cab.w(x, TOP + 0.005, z); X.M4.makeScale(r, h, r); X.M4.setPosition(w.x, w.y, w.z); X.mesh.setMatrixAt(this.k * 3 + i, X.M4); };
        put(0, S.puck.x, S.puck.z, HOCKEY.puckR, 0.018);
        for (let i = 0; i < 2; i++) put(1 + i, S.pad[i].x, S.pad[i].z, HOCKEY.padR, 0.04);
        X.mesh.instanceMatrix.needsUpdate = true;
    }
    draw(g, W, H, t) {
        const G = this.game;
        g.fillStyle = "#04122A"; g.fillRect(0, 0, W, H);
        if (G) {
            const s = this.st.score, me = G.side;
            txt(g, G.names[1], W * 0.25, 22, 18, "#FF4F9A", { maxW: W * 0.45 }); txt(g, G.names[0], W * 0.75, 22, 18, "#6FE3FF", { maxW: W * 0.45 });
            txt(g, s[1], W * 0.25, 92, 72, this.flash > 0 && G.lastGoal === 1 ? "#FFE14F" : "#FF4F9A", { glow: 12 });
            txt(g, s[0], W * 0.75, 92, 72, this.flash > 0 && G.lastGoal === 0 ? "#FFE14F" : "#6FE3FF", { glow: 12 });
            txt(g, "–", W / 2, 90, 50, "#FFFFFF");
            if (G.count > 0) txt(g, Math.ceil(G.count), W / 2, H - 22, 30, "#FFE14F");
            else if (hockeyOver(this.st)) txt(g, s[me] > s[1 - me] ? "YOU WIN!" : "GOOD GAME!", W / 2, H - 20, 24, "#7CFF6B");
            return true;
        }
        txt(g, "SCHMEAR", W / 2, 34, 34, "#6FE3FF", { glow: 14 }); txt(g, "HOCKEY", W / 2, 70, 34, "#FF4F9A", { glow: 14 });
        const x = W / 2 + Math.sin(t * 2.6) * 90; g.fillStyle = "#212121"; g.beginPath(); g.ellipse(x, H - 30, 14, 7, 0, 0, 7); g.fill();
        txt(g, Math.floor(t) % 4 < 2 ? `${GAMES2.hockey.cost} CREDITS` : "FIRST TO 7", W / 2, H - 12, 16, "#FFFFFF");
        return true;
    }
    /** A game: { side (my end: 0 = the near end), vs: "house" | uid, names: [side0, side1] }. */
    start(opts) {
        this.st = hockeyNew();
        this.game = Object.assign({ side: 0, vs: "house", names: ["YOU", "MENDY"], count: 3, lastGoal: -1, mine: true, own: true }, opts);
        hockeyServe(this.st, this.game.vs === "house" ? 1 - this.game.side : 1);      // (head to head: the same first serve on both screens)
        this.atlas.dirty(this.cell);
    }
    end() { const G = this.game; this.game = null; this.atlas.dirty(this.cell); return G; }
    tick(dt) {
        if (this.flash > 0) this.flash -= dt;
        const G = this.game;
        if (!G) { this.place(); return; }
        if (G.count > 0) { const c0 = Math.ceil(G.count); G.count -= dt; if (Math.ceil(G.count) !== c0) { blip(this.rt, this.cab, G.count <= 0 ? 880 : 440, 0.1, "square", 0.05); this.atlas.dirty(this.cell); } this.place(); return; }
        if (hockeyOver(this.st)) { this.place(); return; }
        // the house's paddle (alone) — the friend's is moved by net.js
        this.acc += dt;
        while (this.acc >= STEP) {
            this.acc -= STEP;
            if (G.vs === "house") { const a = hockeyAI(this.st, 1 - G.side, 0.55); hockeyMove(this.st, 1 - G.side, a.x, a.z, STEP); }
            else if (G.peerPad) hockeyMove(this.st, 1 - G.side, G.peerPad.x, G.peerPad.z, STEP);
            if (G.target) hockeyMove(this.st, G.side, G.target.x, G.target.z, STEP);
            // (head to head: only the screen whose half the puck is on runs it; the other draws what it was sent)
            const P = this.st.puck, mine = G.vs === "house" || (G.side === 0 ? P.z >= 0 : P.z < 0);
            if (mine) {
                const e = hockeyStep(this.st, STEP);
                if (e) this.event(e);
            } else if (G.ghost) { P.x += P.vx * STEP; P.z += P.vz * STEP; }
        }
        this.place();
    }
    event(e) {
        const G = this.game;
        if (e === "wall") blip(this.rt, this.cab, 900, 0.03, "square", 0.05);
        else if (e.startsWith("hit")) thud(this.rt, this.cab, 0.08, 1400);
        else if (e.startsWith("goal")) {
            const who = +e.slice(4); G.lastGoal = who; this.flash = 1.2; this.atlas.dirty(this.cell);
            if (who === G.side) jingle(this.rt, this.cab, [659, 784, 988, 1319], 0.08, "square", 0.06);
            else jingle(this.rt, this.cab, [392, 330, 262], 0.12, "triangle", 0.06);
            if (this.onGoal) this.onGoal(this, who);
        }
    }
    /** Her game (a mode). opts as start(). → { won, score: [mine, theirs], stepAway } */
    play(rt, A, opts = {}) {
        const me = this;
        this.start(Object.assign({ side: 0 }, opts));
        const G = this.game, H = HOCKEY, s = G.side === 0 ? 1 : -1;
        G.target = { x: 0, z: s * H.l * 0.7 };
        let stepAway = false, off = null, drag = null, over = 0;
        const fromScreen = (cx, cy) => {
            const cam = rt.set.camera, r = document.getElementById("scene").getBoundingClientRect();
            const ndc = new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
            const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, cam);
            const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP), hit = new THREE.Vector3();
            if (!ray.ray.intersectPlane(pl, hit)) return null;
            return me.cab.l(hit.x, hit.z);
        };
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0.0, 2.65, s * (H.l + 0.85)], [0, TOP, -s * 0.12], dt, snap, 4);
                off = bindPointer({ down: e => { drag = fromScreen(e.clientX, e.clientY); if (drag) G.target = { x: drag.x, z: drag.z }; }, move: e => { const p = fromScreen(e.clientX, e.clientY); if (p) G.target = { x: p.x, z: p.z }; }, up: () => { drag = null; } });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, s * (H.l + 0.42), 0);
                if (G.side === 1) r.lulu.obj.rotation.y = me.cab.ry;
                r.lulu.update(dt, { walk: 0 });
                { const sc = me.st.score, o = 1 - G.side; cells([[G.names[G.side] || "YOU", sc[G.side], "#6FE3FF"], [G.names[o] || "THEM", sc[o], "#FF4F9A"], ["first to", HOCKEY.to, "#FFFFFF"]]); }
                if (hockeyOver(me.st)) { hint(r, ""); return (over += dt) > 1.6; }
                // the stick / arrows move the paddle in HER view (right is right, up is toward the other end)
                const mx = input.moveX, my = input.moveY, p = me.st.pad[G.side];
                if (Math.abs(mx) > 0.05 || Math.abs(my) > 0.05) G.target = { x: p.x + mx * 0.5 * s, z: p.z + my * 0.5 * s };
                else if (!drag && input.device !== "touch") G.target = { x: p.x, z: p.z };
                hint(r, input.device === "touch" ? "drag anywhere: your paddle follows" : input.device === "gamepad" ? `${glyph("move")} your paddle · first to 7${backHint()}` : `arrows move your paddle · first to 7${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); },
        }).then(() => { const S = me.st.score.slice(), g = me.end() || G; return { won: S[g.side] > S[1 - g.side] && hockeyOver({ score: S }), score: [S[g.side], S[1 - g.side]], stepAway }; });
    }
}

export function hockeyShared(rt, n = 1) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 20); g.translate(0, 0.5, 0);
    const mesh = new THREE.InstancedMesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial({ roughness: 0.35 })), n * 3);
    mesh.frustumCulled = false; mesh.name = "arcade_hockey";
    rt.add(mesh);
    return { mesh, M4: new THREE.Matrix4(), C: new THREE.Color() };
}
