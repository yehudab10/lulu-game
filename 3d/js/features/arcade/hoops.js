// features/arcade/hoops.js — 🏀 NOTHING BUT NOSH: hoops against the clock. A cage, a ball bed that rolls the balls back to
// her, a backboard + rim that start sliding side to side 20 seconds in. 40 seconds; 2 a basket, 3 in the last 10.
// rules.js › hoopShot decides make / rim / miss (pure); this draws the shot and keeps the clock.
import * as THREE from "three";
import { HOOP, hoopShot, hoopX } from "./rules.js";
import { TUNE, GAMES } from "./data.js";
import { txt } from "./kit.js";
import { cabCamera, standAt, aimKit, hint, throwHint, backHint, blip, jingle, thud } from "./machine.js";
import { Thrower } from "./controls.js";
import { cells, pop, power } from "./play.js";
import { snap, packShot } from "./wire.js";

const NBALL = 4, GV = 9.81, BED = { y: 0.95, z0: -0.05, z1: -0.85 };

export class Hoops {
    constructor(rt, cab, K, atlas, k, shared) {
        this.rt = rt; this.cab = cab; this.k = k; this.shared = shared; this.base = k * NBALL;
        this.game = null; this.flying = []; this.rack = [0, 1, 2, 3]; this.hx = 0; this.flash = 0; this.swish = 0;
        this.slot = { x: 0.62, y: 0.5, z: 0.02 };
        this.build(K, atlas);
    }
    build(K, atlas) {
        const c = this.cab, col = this.k ? "#6FE3FF" : "#FF4F9A";
        c.box(K, 1.3, BED.y - 0.05, 0.95, "#1E2A4A", 0, (BED.y - 0.05) / 2, -0.45);
        c.box(K, 1.2, 0.04, 0.9, "#FF8F00", 0, BED.y, -0.45, { rx: -0.12 });                       // the ball bed
        for (const s of [-1, 1]) {
            c.box(K, 0.06, 2.95, 0.06, "#1E2A4A", s * 0.65, 1.47, -0.02);
            c.box(K, 0.06, 2.95, 0.06, "#1E2A4A", s * 0.65, 1.47, -2.55);
            c.box(K, 0.02, 1.9, 2.5, "#CFE8F2", s * 0.65, 1.95, -1.3, { glass: true });             // the side nets
            c.box(K, 0.03, 0.03, 2.5, col, s * 0.66, 2.93, -1.3, { emissive: true });
        }
        c.box(K, 1.36, 0.08, 2.6, "#1E2A4A", 0, 2.96, -1.3);
        c.box(K, 1.3, 2.9, 0.06, "#121A33", 0, 1.45, -2.6);                                          // the back wall
        c.box(K, 1.38, 0.05, 0.05, col, 0, 0.92, 0.02, { emissive: true });
        // the moving part: the backboard, the rim, the net — one small mesh of its own
        const g = new THREE.Group(), M = this.shared.mats;
        const board = new THREE.Mesh(this.shared.geo.board, M.board); board.position.set(0, HOOP.y + 0.3, -HOOP.d - HOOP.rimR - 0.08); g.add(board);
        const rim = new THREE.Mesh(this.shared.geo.rim, M.rim); rim.position.set(0, HOOP.y, -HOOP.d); rim.rotation.x = Math.PI / 2; g.add(rim);
        const net = new THREE.Mesh(this.shared.geo.net, M.net); net.position.set(0, HOOP.y - 0.17, -HOOP.d); g.add(net);
        const p = c.w(0, 0, 0); g.position.set(p.x, 0, p.z); g.rotation.y = c.ry;
        this.rt.add(g); this.mover = g; this.net = net;
        this.cell = atlas.cell((gg, W, H, t) => this.draw(gg, W, H, t));
        c.box(K, 1.2, 0.62, 0.1, "#1E2A4A", 0, 3.27, -2.58);
        atlas.quad(c, this.cell, 1.0, 0.5, 0, 3.27, -2.52);
        this.atlas = atlas;
        this.placeRack();
    }
    setBall(i, x, y, z, spin = 0) {
        const S = this.shared, w = this.cab.w(x, y, z);
        S.M4.compose(S.P3.set(w.x, w.y, w.z), S.Q.setFromAxisAngle(S.AX, spin), S.S3.setScalar(1));
        S.balls.setMatrixAt(this.base + i, S.M4);
    }
    placeRack() {
        this.rack.forEach((b, j) => this.setBall(b, -0.42 + j * 0.24, BED.y + HOOP.ballR + 0.02, -0.12));
        this.shared.balls.instanceMatrix.needsUpdate = true;
    }
    /** Shoot from the rack: → the rules' result | null (no ball ready). */
    shoot(t, who = "me", at = null) {
        if (!this.rack.length) return null;
        const T = at != null ? at : this.game ? this.game.t : 0;          // (a friend's shot, replayed: at ITS moment)
        const i = this.rack.shift(), hx = this.hxAt(T);
        // (the rim's x WHEN the ball gets there: the shot is judged against where the hoop will be)
        const r0 = hoopShot(t, 0), hxThen = this.hxAt(T + (r0.t || 0));
        const r = hoopShot(t, hxThen);
        this.flying.push({ i, r, t: 0, who, aim: t.aim, hx, hxThen, phase: 0, at: T });
        this.placeRack();
        blip(this.rt, this.cab, 220, 0.12, "triangle", who === "me" ? 0.05 : 0.025, 330);
        return r;
    }
    hxAt(t) { return this.game ? hoopX(t) : 0; }
    ballAt(f, s) {
        const r = f.r, H = HOOP, v = r.v, vh = v * Math.cos(H.angle), vv = v * Math.sin(H.angle);
        const dirx = Math.tan((Math.max(-1, Math.min(1, f.aim || 0))) * 0.16);
        const nz = 1 / Math.sqrt(1 + dirx * dirx);
        const flight = (tt) => ({ x: vh * tt * dirx * nz, y: H.hand + vv * tt - GV * tt * tt / 2, z: -vh * tt * nz });
        const T1 = r.t || 1.0;
        if (s < T1 || r.air) {
            const p = flight(s);
            if (p.y < BED.y + 0.1 && s > 0.3) return null;
            return p;
        }
        const a = flight(T1), u = s - T1;
        if (r.made) {           // (down through the net, then down to the bed)
            const y = a.y - u * 2.2;
            if (y < BED.y + 0.1) return null;
            return { x: f.hxThen + (a.x - f.hxThen) * Math.max(0, 1 - u * 6), y, z: -H.d + (a.z + H.d) * Math.max(0, 1 - u * 6), made: u < 0.25 };
        }
        // off the rim / the board: bounced back out and down
        const ex = a.x - f.hxThen, ez = a.z + H.d, n = Math.hypot(ex, ez) || 1;
        const bx = ex / n * 1.2, bz = ez / n * 1.2 + 0.6, by = r.rim ? 1.4 : -0.5;
        const p = { x: a.x + bx * u, y: a.y + by * u - GV * u * u / 2, z: a.z + bz * u };
        if (p.y < BED.y + 0.1) return null;
        return p;
    }
    tick(dt) {
        if (this.game) { this.game.t += dt; }
        this.hx = this.hxAt(this.game ? this.game.t : 0);
        this.mover.position.copy(this.cab.v3(this.hx, 0, 0));
        if (this.flash > 0) this.flash -= dt;
        if (this.swish > 0) { this.swish -= dt; this.net.scale.y = 1 + Math.sin(this.swish * 30) * 0.12 * this.swish; } else this.net.scale.y = 1;
        let dirty = false;
        for (const f of this.flying) {
            f.t += dt;
            const p = f.back ? null : this.ballAt(f, f.t);
            if (p) { this.setBall(f.i, p.x, p.y, p.z, -f.t * 9); dirty = true; }
            if (!f.judged && f.t >= (f.r.t || 1)) { f.judged = true; this.scored(f); }
            if (!p && !f.back) { f.back = true; f.bt = 0; }
            if (f.back) {
                f.bt += dt;
                const u = Math.min(1, f.bt / 0.7);
                this.setBall(f.i, (f.r.dx || 0) * (1 - u) * 0.5, BED.y + HOOP.ballR, -0.85 + u * 0.7, f.bt * 12); dirty = true;
                if (u >= 1) { f.gone = true; this.rack.push(f.i); }
            }
        }
        if (this.flying.some(f => f.gone)) { this.flying = this.flying.filter(f => !f.gone); this.placeRack(); }
        if (dirty) this.shared.balls.instanceMatrix.needsUpdate = true;
        if (this.game && this.game.who === "me" && Math.floor(this.game.t) !== this.game.sec) { this.game.sec = Math.floor(this.game.t); this.atlas.dirty(this.cell); }
    }
    scored(f) {
        const G = this.game;
        if (f.r.made) {
            this.swish = 0.6;
            const pts = f.at > TUNE.hoops.secs - TUNE.hoops.lastSecs ? 3 : 2;          // (by the shot's own moment: the same on every screen)
            if (G && G.who === f.who && f.at <= TUNE.hoops.secs) { G.score += pts; G.made++; this.flash = 0.5; this.atlas.dirty(this.cell); if (G.who === "me") pop(`+${pts}`, "#7CFF6B"); }
            jingle(this.rt, this.cab, f.r.rim ? [523, 659] : [659, 988], 0.06, "square", 0.05);
        } else if (f.r.rim) blip(this.rt, this.cab, 180, 0.1, "square", 0.05, 120);
        else thud(this.rt, this.cab, 0.05, 220);
        if (this.onScore) this.onScore(this, f);
    }
    get idle() { return !this.flying.length; }
    draw(g, W, H, t) {
        const G = this.game, col = this.k ? "#6FE3FF" : "#FF4F9A";
        g.fillStyle = "#06101F"; g.fillRect(0, 0, W, H);
        if (G) {
            const left = Math.max(0, Math.ceil(TUNE.hoops.secs - G.t));
            txt(g, "TIME", W * 0.25, 24, 20, "#FFFFFF"); txt(g, left, W * 0.25, 84, 66, left <= TUNE.hoops.lastSecs ? "#FF5252" : "#FFE14F", { glow: 10 });
            txt(g, "SCORE", W * 0.75, 24, 20, "#FFFFFF"); txt(g, G.score, W * 0.75, 84, 66, this.flash > 0 ? "#7CFF6B" : col, { glow: 10 });
            if (left <= TUNE.hoops.lastSecs && left > 0) txt(g, "3 POINTS!", W / 2, H - 18, 22, "#FF5252");
            else txt(g, `BASKETS ${G.made}/${G.shots}`, W / 2, H - 18, 20, "#FFFFFF");
            return this.flash > 0 || (left <= TUNE.hoops.lastSecs);
        }
        txt(g, "NOTHING", W / 2, 30, 30, col, { glow: 14 }); txt(g, "BUT NOSH", W / 2, 62, 30, col, { glow: 14 });
        const bx = W / 2 + Math.sin(t * 2.2) * 70, by = H - 22 - Math.abs(Math.sin(t * 4.4)) * 34;
        g.fillStyle = "#FF8F00"; g.beginPath(); g.arc(bx, by, 12, 0, 7); g.fill();
        g.strokeStyle = "#5D2E00"; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 12, by); g.lineTo(bx + 12, by); g.stroke();
        if (Math.floor(t * 2) % 2) txt(g, `${GAMES.hoops.cost} CREDITS`, W / 2, H - 16, 18, "#FFFFFF");
        return true;
    }
    start(who = "me") { this.game = { score: 0, made: 0, shots: 0, t: 0, sec: -1, who }; this.atlas.dirty(this.cell); }
    end() { const G = this.game; this.game = null; this.atlas.dirty(this.cell); return G; }

    play(rt, A) {
        const T = new Thrower({ period: 1.05 }), K = aimKit(rt), me = this;
        this.start("me");
        let stepAway = false, reload = 0;
        return rt.runMode({
            start() { T.bind(() => true); A.cam = (r, dt, snap) => cabCamera(r, me.cab, [0, 2.05, 0.75], [0, 2.42, -HOOP.d + 0.1], dt, snap, 3.2, { h: 1.55, w: 1.35 }); },
            update(r, dt, P) {
                if (r.disposed) return true;
                if (P.back) { stepAway = true; return true; }
                standAt(r, me.cab, dt, 0.5, -0.32);
                r.lulu.update(dt, { walk: 0 });
                const G = me.game;
                if (!G) return true;
                const left = Math.max(0, Math.ceil(TUNE.hoops.secs - G.t));
                cells([["score", G.score], ["baskets", `${G.made}/${G.shots}`, "#6FE3FF"], ["time", left, left <= TUNE.hoops.lastSecs ? "#FF5252" : "#FFFFFF"], ["best today", A.best ? A.best("hoops") : 0, "#7CFF6B"]]);
                if (G.t >= TUNE.hoops.secs) { K.hide(); power(null); hint(r, ""); return me.idle; }
                reload -= dt;
                const th = T.update(dt);
                // THE GUIDE: the ball's real flight at this aim + the power she'd throw now (rules.js' numbers) — dots in the air
                const pw = T.holding ? T.power : 0.5, sh = hoopShot({ aim: T.aim, p: pw }, me.hx), v = sh.v, vh = v * Math.cos(HOOP.angle), vv = v * Math.sin(HOOP.angle);
                const dirx = Math.tan(T.aim * 0.16), nz = 1 / Math.sqrt(1 + dirx * dirx), T1 = Math.max(0.3, sh.t || 0.9), pts = [];
                for (let i = 0; i < K.N; i++) { const tt = T1 * (i + 1) / K.N; pts.push(me.cab.w(vh * tt * dirx * nz, HOOP.hand + vv * tt - GV * tt * tt / 2, -vh * tt * nz)); }
                K.dotsAt(pts, false);
                power(T.holding ? T.power : 0, [0.44, 0.57]);
                if (th && reload <= 0 && me.rack.length) { const q = snap(th), at = G.t; if (me.shoot({ aim: q.aim, p: q.p }, "me")) { G.shots++; reload = TUNE.hoops.reload; if (me.onThrow) me.onThrow(packShot(q, at), G); } }
                hint(r, `${throwHint("shoot")}${backHint()}`);
                return false;
            },
            stop(r) { T.unbind(); K.hide(); power(null); hint(r, ""); A.cam = null; },
        }).then(() => { const G = me.end() || { score: 0, made: 0 }; return { score: G.score, made: G.made, stepAway }; });
    }
    npcShoot(R) {
        if (this.game && this.game.who !== "npc") return;
        if (!this.game) this.start("npc");
        if (this.game.t >= TUNE.hoops.secs) { const G = this.end(); if (this.onNpcDone) this.onNpcDone(this, G); return; }
        this.shoot({ aim: (R() * 2 - 1) * 0.25, p: 0.45 + (R() * 2 - 1) * 0.2 }, "npc");
    }
}

/** The backboard's face: white, the shooter's square, the house's name. */
function boardTex() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 168;
    const g = c.getContext("2d");
    g.fillStyle = "#F7F7F2"; g.fillRect(0, 0, 256, 168);
    g.strokeStyle = "#FF4F9A"; g.lineWidth = 8; g.strokeRect(6, 6, 244, 156);
    g.strokeStyle = "#E53935"; g.lineWidth = 7; g.strokeRect(86, 70, 84, 64);
    txt(g, "NOSH", 128, 38, 30, "#311B92");
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
/** The shapes + materials both hoops share. */
export function hoopsShared(rt) {
    const own = x => rt.own(x);
    const netG = new THREE.CylinderGeometry(HOOP.rimR, HOOP.rimR * 0.6, 0.34, 12, 3, true);
    return {
        geo: { board: own(new THREE.BoxGeometry(0.95, 0.62, 0.04)), rim: own(new THREE.TorusGeometry(HOOP.rimR, 0.014, 6, 20)), net: own(netG) },
        mats: {
            board: own(new THREE.MeshStandardMaterial({ map: own(boardTex()), roughness: 0.4, emissive: "#ffffff", emissiveMap: null, emissiveIntensity: 0.12 })),
            rim: own(new THREE.MeshStandardMaterial({ color: "#FF5722", roughness: 0.4, metalness: 0.4 })),
            net: own(new THREE.MeshBasicMaterial({ color: "#FFFFFF", wireframe: true, transparent: true, opacity: 0.8 })),
        },
    };
}
