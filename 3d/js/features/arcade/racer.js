// features/arcade/racer.js — 🏎️ CARPOOL KARTS: the two-seat racing cabinet. She sits, takes the wheel, and races three laps on
// the cabinet's big screen (the game's own kart handling in miniature: rules2.js › kartStep) against the house's karts —
// Ima's minivan, Bubbe's Buick, Shmerel's car-service van — or, by invitation, a friend in the other seat (net.js: each
// screen drives its own kart; the other's rides on the group's update). The screen is its own canvas (redrawn every frame
// only while a race is on).
// Controls: the stick / ← → steer · ↓ / S (or hold Space) brakes · touch: hold the left / right half of the picture.
import * as THREE from "three";
import { TRACK, kartNew, kartStep, raceAI, KART } from "./rules2.js";
import { rng } from "./rules.js";
import { GAMES2, RACERS } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, hint, backHint, blip, jingle } from "./machine.js";
import { bindPointer } from "./controls.js";
import { cells } from "./play.js";
import { input, glyph } from "../../input.js";

const SCR = { w: 1.5, h: 0.96, y: 1.55, z: -0.62 }, SEAT = { x: 0.42, z: 0.35 };
const COL = ["#E91E63", "#29B6F6", "#FFB300", "#7CFF6B"];

export class Racer {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared;
        this.race = null; this.slot = { x: 0.85, y: 0.5, z: 0.2 };
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab;
        c.box(K, 2.0, 2.3, 0.5, "#1A0B2E", 0, 1.15, SCR.z - 0.28);                      // the screen's housing
        c.box(K, 2.02, 0.05, 0.05, "#FF4F9A", 0, 2.32, SCR.z - 0.02, { emissive: true });
        c.box(K, 2.02, 0.05, 0.05, "#6FE3FF", 0, 0.98, SCR.z - 0.02, { emissive: true });
        c.box(K, 2.0, 0.4, 0.5, "#24123F", 0, 2.55, SCR.z - 0.2);
        for (const s of [-1, 1]) {
            const x = s * SEAT.x;
            c.box(K, 0.55, 0.42, 0.62, "#24123F", x, 0.21, SEAT.z);                          // the seat's base
            c.box(K, 0.5, 0.1, 0.5, s < 0 ? "#C2185B" : "#0288D1", x, 0.47, SEAT.z + 0.04);   // the cushion
            c.box(K, 0.5, 0.6, 0.1, s < 0 ? "#C2185B" : "#0288D1", x, 0.8, SEAT.z + 0.32, { rx: -0.18 });
            c.box(K, 0.4, 0.62, 0.3, "#24123F", x, 0.31, SEAT.z - 0.5);                      // the dash
            c.cyl(K, 0.15, 0.15, 0.03, "#212121", x, 0.78, SEAT.z - 0.38, { rx: 1.1 }, 16);   // the wheel
        }
        // the race: its own canvas on the big screen
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 328;
        this.cv = cv; this.g = cv.getContext("2d");
        this.tex = this.rt.own(new THREE.CanvasTexture(cv)); this.tex.colorSpace = THREE.SRGBColorSpace;
        const scr = new THREE.Mesh(this.rt.own(new THREE.PlaneGeometry(SCR.w, SCR.h)), this.rt.own(new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false })));
        const p = c.w(0, SCR.y, SCR.z); scr.position.set(p.x, p.y, p.z); scr.rotation.y = c.ry; scr.name = "arcade_raceScreen"; scr.userData.keepClear = true;
        this.rt.add(scr); this.screen = scr;
        // the track drawn once (the karts go on top every frame)
        const bg = document.createElement("canvas"); bg.width = 512; bg.height = 328; const b = bg.getContext("2d");
        b.fillStyle = "#3B7A3B"; b.fillRect(0, 0, 512, 328);
        for (let i = 0; i < 40; i++) { b.fillStyle = i % 2 ? "#357035" : "#428A42"; b.fillRect((i * 97) % 512, (i * 53) % 328, 30, 18); }
        const sx = 512 / TRACK.W, sy = 328 / TRACK.H, path = () => { b.beginPath(); TRACK.pts.forEach((q, i) => b[i ? "lineTo" : "moveTo"](q[0] * sx, q[1] * sy)); b.closePath(); };
        b.lineJoin = "round"; b.strokeStyle = "#E0E0E0"; b.lineWidth = TRACK.half * 2 * sx + 6; path(); b.stroke();
        b.strokeStyle = "#555B63"; b.lineWidth = TRACK.half * 2 * sx; path(); b.stroke();
        b.setLineDash([10, 10]); b.strokeStyle = "#FFE14F"; b.lineWidth = 2; path(); b.stroke(); b.setLineDash([]);
        const a = TRACK.pts[0], q = TRACK.pts[1], h = Math.atan2(q[1] - a[1], q[0] - a[0]);
        b.save(); b.translate(a[0] * sx, a[1] * sy); b.rotate(h + Math.PI / 2); for (let i = -4; i < 4; i++) { b.fillStyle = i % 2 ? "#FFF" : "#111"; b.fillRect(i * 6, -3, 6, 6); } b.restore();
        this.bg = bg;
        this.idleT = 1;
    }
    drawScreen(t) {
        const g = this.g, R = this.race;
        g.drawImage(this.bg, 0, 0);
        const sx = 512 / TRACK.W, sy = 328 / TRACK.H;
        const karts = R ? R.karts : this.attract(t);
        karts.forEach((k, i) => {
            g.save(); g.translate(k.x * sx, k.y * sy); g.rotate(k.h);
            g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(-9, -5, 20, 12);
            g.fillStyle = k.col || COL[i % 4]; g.fillRect(-10, -6, 20, 12);
            g.fillStyle = "#FFFFFF"; g.fillRect(2, -4, 5, 8);
            g.fillStyle = "#111"; for (const [x, y] of [[-8, -7], [5, -7], [-8, 5], [5, 5]]) g.fillRect(x, y, 4, 2);
            g.restore();
            if (k.me) { g.strokeStyle = "#FFE14F"; g.lineWidth = 2; g.beginPath(); g.arc(k.x * sx, k.y * sy, 16, 0, 7); g.stroke(); }
        });
        if (R) {
            const me = R.karts[R.mine], place = R.place;
            g.fillStyle = "rgba(10,5,25,.72)"; g.fillRect(6, 6, 150, 58);
            txt(g, `LAP ${Math.max(1, Math.min(TRACK.laps, me.lap + 1))}/${TRACK.laps}`, 80, 22, 20, "#FFFFFF");
            txt(g, ["1ST", "2ND", "3RD", "4TH"][place - 1] || "", 80, 48, 26, place === 1 ? "#FFE14F" : "#6FE3FF");
            if (R.count > 0) txt(g, Math.ceil(R.count), 256, 164, 110, "#FFE14F", { glow: 18 });
            else if (R.count > -0.8) txt(g, "GO!", 256, 164, 100, "#7CFF6B", { glow: 18 });
            if (me.done) txt(g, place === 1 ? "WINNER!" : `${["1ST", "2ND", "3RD", "4TH"][place - 1]} PLACE`, 256, 160, 60, "#FFE14F", { glow: 16 });
        } else {
            g.fillStyle = "rgba(10,5,25,.6)"; g.fillRect(96, 116, 320, 96);
            txt(g, "CARPOOL KARTS", 256, 148, 40, "#FF4F9A", { glow: 14 });
            const bt = this.boardText ? this.boardText() : "";
            txt(g, Math.floor(t) % 6 < 2 ? `${GAMES2.race.cost} CREDITS · 2 SEATS` : Math.floor(t) % 6 < 4 || !bt ? "BEAT THE MINIVAN" : bt, 256, 186, 22, "#FFFFFF", { maxW: 310 });
        }
        this.tex.needsUpdate = true;
    }
    attract(t) {
        if (!this.att) { this.att = [0, 1, 2].map(i => Object.assign(kartNew(i + 1), { col: COL[i + 1] })); this.attR = rng(3); }
        return this.att;
    }
    tick(dt) {
        const R = this.race;
        if (!R) {
            if (this.att) for (const k of this.att) { if (k.done) { Object.assign(k, kartNew(this.att.indexOf(k) + 1)); } kartStep(k, raceAI(k, 0.6, this.attR), dt); }
            if ((this.idleT -= dt) <= 0) { this.idleT = 1 / 10; this.drawScreen(this.rt.t); }
            return;
        }
        if (R.count > -1) { const c0 = Math.ceil(R.count); R.count -= dt; if (R.count > 0 && Math.ceil(R.count) !== c0) blip(this.rt, this.cab, 440, 0.12, "square", 0.05); if (c0 === 1 && R.count <= 0) blip(this.rt, this.cab, 880, 0.3, "square", 0.06); }
        if (R.count <= 0) {
            R.karts.forEach((k, i) => {
                if (i === R.mine) kartStep(k, R.input, dt);
                else if (k.peer) { /* (net.js moves a friend's kart) */ }
                else kartStep(k, raceAI(k, k.skill, R.R), dt);
            });
            // (the engine's hum follows her speed)
            if ((R.hum = (R.hum || 0) - dt) <= 0) { R.hum = 0.12; const v = R.karts[R.mine].v; blip(this.rt, this.cab, 70 + v * 6, 0.14, "sawtooth", 0.018); }
        }
        const order = R.karts.map((k, i) => ({ i, p: k.done ? 1e6 - k.time : k.prog })).sort((a, b) => b.p - a.p);
        R.place = order.findIndex(o => o.i === R.mine) + 1;
        this.drawScreen(this.rt.t);
    }
    /** opts: { seat 0|1, peer: uid | null, names } → { place, time, stepAway } */
    play(rt, A, opts = {}) {
        const me = this, seat = opts.seat | 0, sgn = seat ? 1 : -1;
        const karts = (opts.peer ? [0, 1] : [0, 1, 2, 3]).map(i => Object.assign(kartNew(i), { col: COL[i], skill: 0.35 + i * 0.12 }));      // (head to head: just the two of them)
        const mine = seat === 0 ? 0 : 1;
        karts[mine].me = true;
        if (opts.peer) karts[1 - mine].peer = opts.peer;
        this.race = { karts, mine, count: 3, input: { steer: 0, brake: false }, R: rng((Math.random() * 1e9) >>> 0), place: 0, names: opts.names || RACERS };
        let stepAway = false, off = null, touch = { l: false, r: false }, over = 0;
        return rt.runMode({
            start() {
                A.cam = (r, dt, snap) => cabCamera(r, me.cab, [sgn * 0.12, 1.62, 1.6], [0, SCR.y - 0.05, SCR.z], dt, snap, 4);
                off = bindPointer({
                    down: e => { const left = e.clientX < window.innerWidth / 2; touch[left ? "l" : "r"] = true; touch.id = e.pointerId; },
                    up: () => { touch.l = touch.r = false; },
                });
            },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                const sp = me.cab.w(sgn * SEAT.x, 0, SEAT.z + 0.05), o = r.lulu.obj.position;
                o.x += (sp.x - o.x) * Math.min(1, dt * 8); o.z += (sp.z - o.z) * Math.min(1, dt * 8); o.y = 0.08;
                r.lulu.obj.rotation.y = me.cab.ry + Math.PI;
                r.lulu.update(dt, { walk: 0, sit: true });
                const R = me.race;
                const k = R.karts[R.mine];
                R.input.steer = touch.l && touch.r ? 0 : touch.l ? -1 : touch.r ? 1 : input.moveX;
                R.input.brake = (touch.l && touch.r) || input.moveY > 0.5 || !!input.handbrake;
                cells([["place", `${R.place || 1}/${R.karts.length}`, R.place === 1 ? "#7CFF6B" : "#FFFFFF"], ["lap", `${Math.max(1, Math.min(3, k.lap + 1))}/3`, "#6FE3FF"], ["best today", A.best && A.best("race") ? (A.best("race")).toFixed(1) + " s" : "—", "#FFE14F"]]);
                if (k.done) { hint(r, ""); return (over += dt) > 2.2; }
                hint(r, input.device === "touch" ? "hold the left / right half to steer · both to brake" : input.device === "gamepad" ? `${glyph("move")} steer · ↓ brake · 3 laps${backHint()}` : `← → steer · ↓ brake · 3 laps${backHint()}`);
                return false;
            },
            stop(r) { if (off) off(); A.cam = null; hint(r, ""); r.lulu.obj.position.y = 0; },
        }).then(() => { const R = me.race; me.race = null; const k = R.karts[R.mine]; return { place: k.done ? R.place : 4, time: k.done ? +k.time.toFixed(2) : 0, stepAway }; });
    }
}
