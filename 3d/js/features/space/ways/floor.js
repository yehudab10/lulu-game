// features/space/ways/floor.js: 🧹 the first rung, by hand: the floor under the tail, the window from outside, the cow on the cable. Each is one shot, about forty seconds, and a grade that Mrs. Besen says out loud.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { play, snd, clamp, mix, ease, toward, pick, tall, board, font, X } from "./stage.js";
import { PLACES } from "./ways-data.js";
import { SWEEP, PANE, COW } from "./ways-lines.js";
import { PAINT } from "../data.js";
import { sweepMark, tail, trestles } from "./props.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);

// ══ 🧹 THE FLOOR ══ push everything into the pan. The broom goes where her finger goes; the bits go where the broom goes.
const WIDE = { x0: -2.5, x1: 2.5, z0: -1.7, z1: 1.9, pan: { x: 1.72, z: -0.95, w: 0.62, d: 0.46 }, n: 64, par: 34, besen: [2.95, 0.35, -1.2], faivish: [-3.6, -1.9], comes: [-1.55, -1.95], screw: { x: -1.1, z: -0.9 } };
const TALL = { x0: -1.65, x1: 1.65, z0: -2.5, z1: 2.3, pan: { x: 0.85, z: -1.85, w: 0.62, d: 0.46 }, n: 64, par: 34, besen: [1.62, -3.05, -0.5], faivish: [-2.6, -3.1], comes: [-0.75, -2.95], screw: { x: -0.7, z: -0.4 } };
export function sweep(o = {}) {
    const FL = tall() ? TALL : WIDE;
    return play({
        id: "sweep", ask: ["besen", SWEEP.ask], at: PLACES.floor, word: SWEEP.done, hang: 1.6,
        build(S) {
            S.add(sweepMark(FL)); S.add(tail(FL)); S.thing(k => trestles(k, FL), "SweepStand"); const P = FL.pan;
            S.thing(k => { k.box(P.w * 2, 0.02, P.d * 2, "#C94F3A", P.x, 0.035, P.z); for (const s of [-1, 1]) k.box(0.03, 0.14, P.d * 2, "#B23F2C", P.x + s * P.w, 0.1, P.z); k.box(P.w * 2 + 0.03, 0.16, 0.03, "#B23F2C", P.x, 0.11, P.z - P.d); k.cyl(0.028, 0.028, 0.7, "#8A5A3B", P.x, 0.34, P.z - P.d - 0.2, { rx: -0.7 }, 8); }, "SweepPan");
            S.broom = S.thing(k => { k.cyl(0.02, 0.022, 1.32, "#B98650", 0, 0.76, 0, {}, 8); k.box(0.74, 0.07, 0.1, "#8A5A3B", 0, 0.14, 0); k.box(0.72, 0.13, 0.085, "#E8C46A", 0, 0.065, 0); k.box(0.74, 0.02, 0.1, PAINT.tomato, 0, 0.115, 0); }, "SweepBroom");
            // the bits: shavings (curls), shells, a few bolts of paper
            const G = [new THREE.TorusGeometry(0.035, 0.009, 5, 9, 4.6), new THREE.OctahedronGeometry(0.03, 0).scale(1.5, 0.5, 0.75), new THREE.IcosahedronGeometry(0.045, 0)], C = [["#C9D0D6", "#AAB4BC", "#E3E7EA"], ["#2E2A26", "#5A5148", "#EDE6D6"], ["#FFFDF4", "#F2B93B", "#8FC7E8"]];
            S.bits = []; S.im = G.map((g, k) => { const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: k === 0 ? 0.3 : 0.8, metalness: k === 0 ? 0.7 : 0 }), 60); im.count = 0; im.castShadow = true; im.frustumCulled = false; im.userData.own = true; S.add(im); return im; });
            S.drop = (k, x, z, y = 0.02, vx = 0, vz = 0) => { const im = S.im[k], i = im.count; if (i >= 60) return; im.count++; const c = pick(C[k]); im.setColorAt(i, new THREE.Color(c)); im.instanceColor.needsUpdate = true; S.bits.push({ k, i, x, z, y, vx, vz, vy: y > 0.1 ? 0.6 : 0, a: Math.random() * 6, r: Math.random() * 6, in: 0, s: 1.5 + Math.random() * 0.8 }); };
            for (let i = 0; i < FL.n; i++) { let x, z; do { x = mix(FL.x0 + 0.25, FL.x1 - 0.25, Math.random()); z = mix(FL.z0 + 0.25, FL.z1 - 0.3, Math.random()); } while (Math.abs(x - FL.pan.x) < 0.95 && Math.abs(z - FL.pan.z) < 0.8); S.drop(Math.random() < 0.55 ? 0 : Math.random() < 0.6 ? 1 : 2, x, z); }
            S.besen = S.person("besen", { x: FL.besen[0], z: FL.besen[1], h: FL.besen[2] }); S.faivish = S.person("faivish", { x: FL.faivish[0], z: FL.faivish[1], h: 1.2 });
            S.b = { x: 0, z: 0.9, a: 0, vx: 0, vz: 0, tilt: 0 }; S.her = { x: -0.25, z: 1.75, y: 0, h: Math.PI, opts: {} }; S.left = FL.n; S.total = FL.n; S.look0 = { x: 0, z: 0 };
            if (o.screw) S.thing(() => {}, "x"); S.screwAt = null;
        },
        step(S, dt, I) {
            const B = S.b, u = S.under("y", 0.05), R = 0.37; let tx = B.x, tz = B.z;
            if (I.bot) { tx = I.bot.x; tz = I.bot.z; } else if (I.stick) { tx = B.x + I.x * 0.9; tz = B.z - I.y * 0.9; } else if (u && (I.down || I.on)) { tx = u.x; tz = u.z; }
            tx = clamp(tx, FL.x0 + 0.1, FL.x1 - 0.05); tz = clamp(tz, FL.z0 + 0.08, FL.z1 - 0.1);
            const dx = tx - B.x, dz = tz - B.z, l = Math.hypot(dx, dz), v = Math.min(3.2, l * 9); B.vx = toward(B.vx, l > 0.01 ? dx / l * v : 0, dt, 14); B.vz = toward(B.vz, l > 0.01 ? dz / l * v : 0, dt, 14); B.x += B.vx * dt; B.z += B.vz * dt; const sp = Math.hypot(B.vx, B.vz);
            if (sp > 0.25) { const w = Math.atan2(B.vx, B.vz); let d = Math.atan2(Math.sin(w - B.a), Math.cos(w - B.a)); if (Math.abs(d) > Math.PI / 2) d -= Math.sign(d) * Math.PI; B.a += d * Math.min(1, dt * 12); if ((S.bt = (S.bt || 0) - dt * sp) < 0) { S.bt = 0.42; snd.brush(); S.dust(B.x, 0.05, B.z, 1, [0.85, 0.82, 0.76], 0.4, 0.22); } }
            B.tilt = toward(B.tilt, clamp(sp * 0.12, 0, 0.34), dt, 9);
            // she walks behind it, on the side the lens doesn't stand on
            const H = S.her, hx = clamp(B.x - B.vx * 0.12 - 0.28, FL.x0 - 0.3, FL.x1 - 0.2), hz = B.z + 0.72 - B.vz * 0.05, mx = hx - H.x, mz = hz - H.z, ml = Math.hypot(mx, mz), mv = Math.min(2.3, ml * 4); if (!S.walk && ml > 0.03) { H.x += mx / ml * Math.min(ml, mv * dt); H.z += mz / ml * Math.min(ml, mv * dt); } if (!S.walk) { H.vv = mv > 0.3 ? mv : 0; const w = Math.atan2(B.x - H.x, B.z - H.z); H.h += Math.atan2(Math.sin(w - H.h), Math.cos(w - H.h)) * Math.min(1, dt * 3.5); }
            // the bits
            const fx = Math.sin(B.a), fz = Math.cos(B.a), rx = Math.cos(B.a), rz = -Math.sin(B.a), P = FL.pan; let left = 0;
            for (const b of S.bits) {
                if (b.in) { b.in += dt; continue; }
                if (b.y > 0.021) { b.vy -= 9 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.z += b.vz * dt; if (b.y < 0.02) { b.y = 0.02; b.vx *= 0.4; b.vz *= 0.4; } left++; continue; }
                const ox = b.x - B.x, oz = b.z - B.z, across = ox * rx + oz * rz, along = ox * fx + oz * fz;
                if (sp > 0.05 && Math.abs(across) < R + 0.03 && Math.abs(along) < 0.15) { const side = (B.vx * fx + B.vz * fz) >= 0 ? 1 : -1, push = side * 0.15 - along; b.x += fx * push * 0.7; b.z += fz * push * 0.7; b.vx = B.vx * (0.9 + 0.2 * Math.sin(b.r)) + rx * across * 0.35; b.vz = B.vz * (0.9 + 0.2 * Math.cos(b.r)) + rz * across * 0.35; b.a += sp * dt * 5; }
                const f = Math.exp(-7 * dt); b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= f; b.vz *= f;
                if (b.x < FL.x0 + 0.05 || b.x > FL.x1 - 0.05) { b.x = clamp(b.x, FL.x0 + 0.05, FL.x1 - 0.05); b.vx *= -0.3; } if (b.z < FL.z0 + 0.05 || b.z > FL.z1 - 0.05) { b.z = clamp(b.z, FL.z0 + 0.05, FL.z1 - 0.05); b.vz *= -0.3; }
                if (Math.abs(b.x - P.x) < P.w - 0.04 && Math.abs(b.z - P.z) < P.d - 0.03) { b.in = 0.001; b.tx = P.x + (Math.random() - 0.5) * P.w * 1.5; b.tz = P.z - 0.06 + (Math.random() - 0.5) * P.d * 1.2; S.got = (S.got || 0) + 1; if ((S.tk = (S.tk || 0) - 1) < 0) { S.tk = 1; snd.tick((S.got % 12) / 12); } continue; }
                left++;
            }
            S.left = left; const k = 1 - left / S.bits.length;
            // Faivish comes by with a bag of sunflower seeds. Of course he does
            if (k > 0.38 && !S.f1) { S.f1 = 1; S.faivish.go(FL.comes[0], FL.comes[1], { v: 1.4, h: 0.3, then() { S.faivish.act("eat"); S.faivish.say(SWEEP.shells, 2.6); S.f2 = S.t; } }); }
            if (S.f2 && S.t > S.f2 + 0.7 && S.f3 !== 9) { S.f3 = (S.f3 || 0); if (S.t > S.f2 + 0.7 + S.f3 * 0.13) { S.f3++; S.drop(1, FL.comes[0] + Math.random() * 0.4, FL.comes[1] + 0.4, 1.1, 0.5 + Math.random() * 1.4, 0.5 + Math.random() * 1.6); if (S.f3 === 9) { S.total = S.bits.length; S.besen.say(SWEEP.shellsB, 2); S.besen.act("facepalm"); S.faivish.go(FL.faivish[0], FL.faivish[1], { v: 1.8 }); } } }
            if (k > 0.6 && !S.m1) { S.m1 = 1; S.besen.say(SWEEP.more, 2); S.besen.act("point"); }
            // the screw: under the shells there is something that isn't a shell
            if (o.screw && S.f3 === 9 && k > 0.72 && !S.screw) { S.screwAt = FL.screw; S.screw = S.thing(q => { q.cyl(0.075, 0.075, 0.03, "#E9B949", 0, 0.06, 0, { m: "shiny" }, 6); q.cyl(0.034, 0.03, 0.2, "#D9A53A", 0.1, 0.045, 0, { rz: Math.PI / 2, m: "shiny" }, 8); q.torus(0.12, 0.012, "#FFF3B0", 0.03, 0.02, 0, { rx: Math.PI / 2, m: "glow" }); }, "SweepScrew"); S.screw.position.set(S.screwAt.x, 0, S.screwAt.z); snd.bell(); }
            if (S.screw && !S.found) { S.screw.rotation.y += dt; const d = Math.hypot(B.x - S.screwAt.x, B.z - S.screwAt.z), hit = u && Math.hypot(u.x - S.screwAt.x, u.z - S.screwAt.z) < 0.35; if ((I.press && (d < 0.6 || hit)) || (I.bot && d < 0.4)) { S.found = S.t; S.screw.visible = false; snd.good(); S.say("lulu", SWEEP.find, 2.6); S.me.act("show"); } }
            S.tell(S.screw && !S.found && Math.hypot(B.x - S.screwAt.x, B.z - S.screwAt.z) < 0.7 ? SWEEP.screwHow : k < 0.12 || S.t < 6 ? SWEEP.how : ""); S.noWord = k < 0.5;
            const enough = I.press && k >= 0.5 && !(S.screw && !S.found && Math.hypot(B.x - S.screwAt.x, B.z - S.screwAt.z) < 0.7);
            if ((left === 0 && S.f3 === 9 && (!o.screw || S.found)) || enough || S.t > 150) { if (!S.fin) { S.fin = S.t; const c = 1 - left / S.bits.length, g = clamp((c - 0.45) / 0.5, 0, 1) * mix(1, 0.62, clamp((S.t - FL.par) / 60, 0, 1)); S.her.vv = 0; snd.done(); S.besen.say(SWEEP[g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad"], 3); S.besen.act(g >= 0.66 ? "clap" : g >= 0.34 ? "nod" : "sigh"); S.end({ grade: g, clean: c, screw: !!S.found }); } }
        },
        after: true,
        late(S, dt) {
            const B = S.b, g = S.broom, fx = Math.sin(B.a), fz = Math.cos(B.a), side = (B.vx * fx + B.vz * fz) >= 0 ? 1 : -1; const H = S.her, tx = H.x - B.x, tz = H.z - B.z, L = Math.hypot(tx, tz) || 1, lean = clamp(L * 0.42, 0.1, 0.42);
            g.position.set(B.x, 0, B.z); _q.setFromAxisAngle(UP, B.a); _e.set(0, 0, 0); const ax = _v.set(tz / L, 0, -tx / L); g.quaternion.setFromAxisAngle(ax, lean + B.tilt * 0.25).multiply(_q); void side;
            _v.set(0, 1.22, 0).applyQuaternion(g.quaternion).add(g.position); S.hand(_v.x, _v.y, _v.z, 1, false, 0.16 + B.tilt * 0.4);
            for (const b of S.bits) { const im = S.im[b.k]; let x = b.x, y = b.y, z = b.z, s = b.s; if (b.in) { const u = ease(b.in / 0.3); x = mix(b.x, b.tx, u); z = mix(b.z, b.tz, u); y = 0.05 + Math.sin(u * Math.PI) * 0.12; } im.setMatrixAt(b.i, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(b.r, b.a, b.k === 0 ? 1.2 : b.r * 0.3)), _s.setScalar(s))); }
            for (const im of S.im) im.instanceMatrix.needsUpdate = true;
        },
        cam(S, up) { const B = S.b; S.cx = toward(S.cx || 0, B.x * 0.32, 0.016, 2); return up ? { from: [S.cx * 0.5, 5.6, 5.6], look: [S.cx * 0.5, 0.2, -0.75], fov: 54, rate: 4 } : { from: [S.cx * 0.6 - 0.9, 3.0, 4.9], look: [S.cx * 0.6 + 0.1, 0.5, -0.25], fov: 46, rate: 4 }; },
        bot(S, I, q) {
            // to the far side of the nearest bit, then through it into the pan
            const P = FL.pan; let t = S.aim; if (S.screw && !S.found) { I.bot = S.screwAt; return; }
            if (!t || t.done || S.t - t.t > 2.6) { let b = null, d = -1; for (const w of S.bits) if (!w.in && w.y < 0.03) { const l = Math.hypot(w.x - P.x, w.z - P.z); if (l > d) { d = l; b = w; } } if (!b) { I.bot = { x: S.b.x, z: S.b.z }; return; } const dx = b.x - P.x, dz = b.z - P.z, l = Math.hypot(dx, dz) || 1; t = S.aim = { ph: 0, t: S.t, x0: b.x + dx / l * 0.3, z0: b.z + dz / l * 0.3 }; }
            const g = t.ph ? { x: P.x, z: P.z + 0.1 } : { x: clamp(t.x0, FL.x0 + 0.1, FL.x1 - 0.1), z: clamp(t.z0, FL.z0 + 0.1, FL.z1 - 0.12) }; if (Math.hypot(S.b.x - g.x, S.b.z - g.z) < (t.ph ? 0.25 : 0.12)) { if (t.ph) t.done = 1; else t.ph = 1; } I.bot = g; if (1 - S.left / S.bits.length > q && S.f3 === 9) I.press = true;
        },
    });
}

// ══ 🪟 THE PANE ══ seen from the seat: the glass is thick with soap and dust, and somebody is out there with a rag. It clears, and it's her, and behind her the whole sky.
const PN = { r: 0.62, y: 1.42, px: 512 };
export function pane() {
    return play({
        id: "pane", cut: true, ask: ["besen", PANE.ask], at: PLACES.pane, word: PANE.word, hang: 2.2,
        build(S) {
            // the inside of the wall round the window: cream quilting, a brass ring, a pencil on a string that has nothing to do yet
            S.thing(k => { const n = 40; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = PN.r + 1.15; k.box(0.42, 1.9, 0.2, i % 2 ? "#F1E7D2" : "#EADFC7", Math.sin(a) * r, PN.y + Math.cos(a) * r, 0.42, { rz: -a }); } k.torus(PN.r + 0.11, 0.1, PAINT.cream, 0, PN.y, 0.36, {}, 6.2832, 48); k.torus(PN.r + 0.02, 0.035, "#D9A441", 0, PN.y, 0.42, { m: "shiny" }, 6.2832, 48); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; k.ball(0.026, "#D9A441", Math.sin(a) * (PN.r + 0.13), PN.y + Math.cos(a) * (PN.r + 0.13), 0.45, { m: "shiny" }, 8); } }, "PaneWall", false);
            const c = S.c = document.createElement("canvas"); c.width = c.height = PN.px; const g = S.g = c.getContext("2d"); const W = PN.px; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.clip(); g.fillStyle = "rgba(196,184,160,.96)"; g.fillRect(0, 0, W, W); for (let i = 0; i < 520; i++) { const r = 6 + Math.random() * 34; g.fillStyle = pick(["rgba(150,136,110,.16)", "rgba(226,218,198,.2)", "rgba(120,108,88,.13)"]); g.beginPath(); g.ellipse(Math.random() * W, Math.random() * W, r, r * (0.4 + Math.random() * 0.6), Math.random() * 3, 0, 7); g.fill(); }
            g.strokeStyle = "rgba(120,108,88,.4)"; g.lineWidth = 7; g.lineCap = "round"; for (let i = 0; i < 9; i++) { const x = Math.random() * W; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, W * 0.3, x - 14, W * 0.5, x + 6, W * (0.5 + Math.random() * 0.5)); g.stroke(); } g.fillStyle = "rgba(110,98,78,.62)"; g.textAlign = "center"; g.font = font(58, 800); g.fillText("WASH ME", W / 2, W * 0.3); g.font = font(30, 700); g.fillText("(not Faivish)", W / 2, W * 0.375); g.globalCompositeOperation = "destination-out";
            const t = S.tx = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(PN.r + 0.02, 48), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, side: 2, depthWrite: false, emissive: "#8a7f68", emissiveMap: t, emissiveIntensity: 0.35 })); m.position.set(0, PN.y, 0.32); m.userData.own = true; m.renderOrder = 5; S.add(m);
            const gl = new THREE.Mesh(new THREE.CircleGeometry(PN.r + 0.02, 48), new THREE.MeshStandardMaterial({ color: "#CFE9F5", transparent: true, opacity: 0.1, roughness: 0.05, side: 2, depthWrite: false })); gl.position.set(0, PN.y, 0.3); gl.userData.own = true; gl.renderOrder = 6; S.add(gl);
            S.rag = S.thing(k => { k.box(0.17, 0.13, 0.03, "#F28CA8", 0, 0, 0, { rz: 0.2 }); k.box(0.13, 0.17, 0.035, "#F7A9BE", 0.02, -0.01, 0.004, { rz: -0.3 }); }, "PaneRag"); S.her = { x: 0.05, z: -0.42, y: 0, h: 0, opts: {} };
            // how clean: a coarse grid of the glass
            S.cell = []; const N = 14; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1; if (x * x + y * y < 0.95) S.cell.push({ x: x * PN.r, y: y * PN.r, d: 1 }); } S.p = { x: -0.2, y: 0.25 }; S.lp = { x: -0.2, y: 0.25 }; S.wet = 0; S.besen = S.person("besen", { x: 1.15, z: -1.7, h: -0.4 }); S.k = 0;
        },
        step(S, dt, I) {
            const u = S.under("z", 0.3), R = PN.r; let tx = S.p.x, ty = S.p.y, on = false; if (I.bot) { tx = I.bot.x; ty = I.bot.y; on = true; } else if (I.stick) { tx += I.x * dt * 2.2; ty += I.y * dt * 2.2; on = true; } else if (u) { tx = u.x; ty = u.y - PN.y; on = I.down || I.on; }
            const l0 = Math.hypot(tx, ty); if (l0 > R * 0.97) { tx *= R * 0.97 / l0; ty *= R * 0.97 / l0; } S.p.x = toward(S.p.x, tx, dt, 18); S.p.y = toward(S.p.y, ty, dt, 18); const mx = S.p.x - S.lp.x, my = S.p.y - S.lp.y, mv = Math.hypot(mx, my);
            if (on && mv > 0.004) {
                const W = PN.px, q = v => (v / (R + 0.02) * 0.5 + 0.5) * W, g = S.g; g.lineCap = "round"; g.lineWidth = 66; g.strokeStyle = "rgba(0,0,0,.24)"; g.beginPath(); g.moveTo(q(S.lp.x), W - q(S.lp.y)); g.lineTo(q(S.p.x) + 0.01, W - q(S.p.y)); g.stroke(); S.dirty = true; for (const c of S.cell) { const d = Math.hypot(c.x - S.p.x, c.y - S.p.y); if (d < 0.11) c.d = Math.max(0, c.d - mv * 1.7); else if (d < 0.15) c.d = Math.max(0, c.d - mv * 0.7); }
                if ((S.sq = (S.sq || 0) - mv) < 0) { S.sq = 0.34; snd.wet(); } S.lp.x = S.p.x; S.lp.y = S.p.y;
            }
            let d = 0; for (const c of S.cell) d += c.d > 0.35 ? 1 : 0; const k = S.k = 1 - d / S.cell.length;
            if (k > 0.5 && !S.h1) { S.h1 = 1; S.say("lulu", PANE.hello, 2); S.me.act("wave", 1.2); } if (k > 0.72 && !S.h2) { S.h2 = 1; S.besen.say(PANE.half, 2.4); }
            S.tell(k < 0.3 ? PANE.how : ""); S.noWord = k < 0.7;
            if (k > 0.985 || (I.press && k > 0.7) || S.t > 90) { const g = clamp((k - 0.55) / 0.42, 0, 1) * mix(1, 0.68, clamp((S.t - 30) / 50, 0, 1)); snd.done(); S.besen.say(PANE[g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad"], 3.4); S.clean = 1; S.end({ grade: g, clean: k }); }
        },
        after: true,
        late(S, dt) {
            if (S.dirty) { S.dirty = false; S.tx.needsUpdate = true; } if (S.clean && S.clean < 40) { S.clean++; S.g.fillStyle = "rgba(0,0,0,.06)"; S.g.fillRect(0, 0, PN.px, PN.px); S.dirty = true; }
            const x = S.p.x, y = S.p.y + PN.y; S.her.x = toward(S.her.x, x * 0.42 + 0.05, dt, 4); if (S.clean) { S.noHand(); S.rag.visible = false; if (!S.wv) { S.wv = 1; S.me.act("wave", 2); } } else { S.rag.position.set(x, y, 0.27); S.rag.rotation.z = Math.sin(S.t * 5) * 0.2; S.hand(x, y, 0.21, 1, x > 0.12, 0.04); }
        },
        cam(S, up) { const z = up ? 2.35 : 1.62, k = Math.sin(S.t * 0.5) * 0.02; return { from: [k, PN.y - 0.02 + k * 0.4, z], look: [0, PN.y, 0], fov: up ? 50 : 50, rate: 5 }; },
        bot(S, I, q) { let b = null, m = 9; for (const c of S.cell) if (c.d > 0.35) { const d = Math.hypot(c.x - S.p.x, c.y - S.p.y); if (d < m) { m = d; b = c; } } const w = S.t * 9; I.bot = b ? { x: b.x + Math.cos(w) * 0.1, y: b.y + Math.sin(w) * 0.1 } : { x: 0, y: 0 }; if (S.k > q) I.press = true; },
    });
}

// ══ 🐄 THE COW ══ on the cable, on purpose. Lulu backs away with a carrot; the cow comes as long as it's near enough to want and far enough not to have.
const CW = { goal: 3.6, near: 0.5, far: 1.55, carrots: 3 };
export function cow() {
    return play({
        id: "cow", ask: ["faivish", COW.ask], at: PLACES.cable, hang: 2,
        build(S) {
            S.thing(k => { for (const [z, c] of [[-0.12, "#2B3036"], [0.1, "#3A4148"], [0.3, "#2B3036"]]) for (let i = 0; i < 9; i++) k.cyl(0.055, 0.055, 1.06, c, -0.35 + Math.sin(i * 0.9 + z) * 0.05 + z, 0.06, 2.4 - i * 1.0, { rx: Math.PI / 2 }, 8); k.box(0.9, 0.8, 0.5, PAINT.cream, -0.3, 0.42, -6.6); k.box(0.92, 0.12, 0.52, PAINT.teal, -0.3, 0.8, -6.6); }, "CowCable");
            S.lamp = S.thing(k => { k.cyl(0.02, 0.02, 0.6, "#4A5058", -1.15, 0.3, -1.2, {}, 6); k.box(0.62, 0.34, 0.06, "#F6EEDC", -1.15, 0.72, -1.2); k.box(0.5, 0.05, 0.02, "#23303A", -1.15, 0.78, -1.16); k.box(0.36, 0.05, 0.02, "#23303A", -1.15, 0.68, -1.16); }, "CowSign"); S.thing(k => { for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 0.95; k.cone(0.03, 0.22, i % 3 ? "#5E9A3E" : "#79B356", CW.goal + Math.cos(a) * r, 0.1, Math.sin(a) * r * 0.8, { rz: (Math.random() - 0.5) * 0.5 }, 5); } for (let i = 0; i < 7; i++) k.ball(0.04, i % 2 ? "#FFFFFF" : "#F2B93B", CW.goal + (Math.random() - 0.5) * 1.6, 0.16, (Math.random() - 0.5) * 1.3, {}, 7); }, "CowGrass");
            S.c = cowMade(S); S.cx = 0; S.cv = 0; S.st = "look"; S.stT = 1.2; S.eaten = 0; S.lost = 0; S.her = { x: 1.95, z: 0.05, y: 0, h: -Math.PI / 2, opts: {} }; S.carrot = S.thing(k => { k.cone(0.045, 0.24, "#F07F2E", 0, 0, 0, { rz: Math.PI / 2 }, 9); for (const a of [-0.4, 0, 0.4]) k.cone(0.014, 0.13, "#4F9A3A", 0.16, a * 0.05, a * 0.08, { rz: -Math.PI / 2 + a }, 5); }, "CowCarrot"); S.faivish = S.person("faivish", { x: -1.9, z: 0.6, h: 1.4 });
        },
        step(S, dt, I) {
            const pull = I.bot != null ? I.bot : clamp(Math.max(-I.y, I.x), 0, 1), H = S.her; if (!S.walk) { const v = pull * 1.25; H.x = Math.min(CW.goal + 1.9, H.x + v * dt); H.vv = v > 0.1 ? v * 0.8 : 0; }
            const nose = S.cx + 1.28, car = H.x - 0.52, gap = car - nose; S.gap = gap; S.stT -= dt; let want = 0;
            if (S.st === "eat") { S.head = 0.5 + Math.sin(S.t * 14) * 0.12; if (S.stT <= 0) { S.st = "look"; S.stT = 0.8; } }
            else if (S.st === "chew") { S.head = 0.2 + Math.sin(S.t * 9) * 0.05; if (S.stT <= 0) { S.st = "walk"; S.stT = 1.7 + Math.random() * 1.7; } }
            else if (S.st === "away") { S.head = -0.5; want = S.cx > 0.05 ? -0.22 : 0; if (S.stT <= 0 && gap < CW.far) { S.st = "walk"; S.stT = 2; } }
            else { S.head = 0.02 + Math.sin(S.t * 3) * 0.04; want = 0.62; if (S.st === "look") want = 0; if (S.stT <= 0) { if (S.st === "look") { S.st = "walk"; S.stT = 2; } else { S.st = "chew"; S.stT = 0.9 + Math.random() * 0.9; if (Math.random() < 0.5) { S.bubble(COW.chew); } else moo(); } } }
            if (S.st !== "eat" && S.t > 1.2) { if (gap < 0.1 && !S.fin) { S.st = "eat"; S.stT = 1.6; S.eaten++; snd.pop(); S.say("lulu", COW.ate, 2.6); S.pocket = S.t; if (S.eaten < CW.carrots) H.x = Math.min(H.x + 0.001, 9); } else if (gap > CW.far && S.st !== "away") { S.st = "away"; S.stT = 1.3; S.lost++; snd.bad(); S.faivish.say(COW.lost, 2.4); } }
            if (S.st === "eat" && !S.walk && H.x - S.cx < 2.35) { H.x += dt * 1.1; H.vv = 0.9; }
            S.cv = toward(S.cv, want, dt, 5); S.cx += S.cv * dt; S.ph = (S.ph || 0) + S.cv * dt * 4.2; S.tell(S.t < 9 ? COW.how : "");
            if (S.cx > 1.6 && !S.off) { S.off = 1; snd.good(); S.faivish.act("cheer") || S.faivish.act("clap"); }
            if (!S.fin && (S.cx >= CW.goal - 1.0 || S.eaten >= CW.carrots || S.t > 80)) { S.fin = 1; const there = S.cx >= CW.goal - 1.0, g = there ? clamp(1 - S.lost * 0.16 - S.eaten * 0.2 - Math.max(0, S.t - 24) * 0.012, 0.1, 1) : 0.15; S.her.vv = 0; if (there) { S.st = "eat"; S.stT = 99; } snd.done(); moo(); S.faivish.say(COW[g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad"], 3); S.end({ grade: g, lost: S.lost, eaten: S.eaten }); }
        },
        start(S) { S.bubble = t => { try { ctx.foot.say(S.c.head, t, 1.6, { own: true, y: 0.5 }); } catch (e) { /* */ } }; },
        after: true,
        late(S, dt) {
            const c = S.c; c.g.position.x = S.cx; c.h += ((S.head || 0) - c.h) * Math.min(1, dt * 7); c.head.rotation.z = -c.h - (S.st === "eat" ? 0.55 : 0); c.legs.forEach((l, i) => { l.rotation.z = Math.sin((S.ph || 0) + (i % 3 ? Math.PI : 0)) * clamp(Math.abs(S.cv) * 0.7, 0, 0.42); }); c.g.position.y = Math.abs(Math.sin(S.ph || 0)) * 0.02 * clamp(S.cv * 2, 0, 1); c.tail.rotation.x = Math.sin(S.t * 2.3) * 0.5; c.ears.forEach((e, i) => { e.rotation.x = (i ? 1 : -1) * (0.25 + (S.st === "away" ? 0.5 : 0) + Math.max(0, Math.sin(S.t * 1.7 + i)) ** 12 * 0.6); });
            const x = S.her.x - 0.5, y = 1.12 + Math.sin(S.t * 2.2) * 0.02, eatT = S.st === "eat" && !S.fin; S.hand(x + 0.07, y, 0.02, 1, false, 0.12); S.carrot.visible = !eatT; S.carrot.position.set(x - 0.1, y, 0.02);
        },
        cam(S, up) { const m = (S.cx + S.her.x) / 2 + 0.2; S.mx = toward(S.mx ?? m, m, 0.016, 3); return up ? { from: [S.mx + 0.9, 2.5, 8.6], look: [S.mx + 0.05, 0.8, 0], fov: 50, rate: 5 } : { from: [S.mx + 0.7, 1.55, 4.9], look: [S.mx - 0.1, 0.95, 0], fov: 42, rate: 5 }; },
        bot(S, I, q) { const g = S.gap ?? 1; if (q < 0.5 && Math.sin(S.t * 0.9) > q) { I.bot = 1; return; } I.bot = S.st === "eat" || g < 0.45 + (1 - q) * 0.2 ? 1 : g < 0.85 && S.st === "walk" ? 0.5 : S.st === "walk" && g < 1.1 ? 0.25 : 0; },
    });
}
const moo = () => { snd.hum(92, 0.09); setTimeout(() => snd.hum(84, 0.08), 110); setTimeout(() => snd.hum(76, 0.06), 230); };
/** Getzel's cow (roadster/field.js has it standing for good: a box of a cow; this one has to walk, so it has legs). */
function cowMade(S) {
    const g = new THREE.Group(), W = "#F4EFE2", D = "#3A3230", K = f => S.thing(f, "CowPart"); const body = K(k => { k.ball(0.62, W, -0.1, 1.08, 0, { sx: 1.45, sy: 0.82, sz: 0.74 }, 18); k.ball(0.4, W, 0.62, 1.14, 0, { sx: 0.95, sy: 0.95, sz: 0.8 }, 14); k.ball(0.33, D, -0.35, 1.3, 0.12, { sx: 1.2, sy: 0.8, sz: 1.07 }, 12); k.ball(0.27, D, 0.4, 1.02, 0.26, { sx: 1, sy: 1, sz: 0.72 }, 12); k.ball(0.27, D, 0.15, 1.2, -0.3, { sx: 1.2, sy: 0.9, sz: 0.6 }, 12); k.ball(0.17, "#E8A79B", -0.42, 0.66, 0, { sx: 1.2 }, 10); });
    const legs = [[-0.72, 0.24], [-0.68, -0.24], [0.55, 0.24], [0.58, -0.24]].map(([x, z]) => { const l = K(k => { k.cyl(0.1, 0.075, 0.62, W, 0, -0.32, 0, {}, 10); k.cyl(0.085, 0.095, 0.13, D, 0, -0.66, 0, {}, 10); }); l.position.set(x, 0.74, z); g.add(l); return l; });
    const head = new THREE.Group(); head.position.set(0.92, 1.42, 0); head.add(K(k => { k.ball(0.2, W, -0.1, -0.12, 0, { sx: 1.1, sy: 1.3 }, 12); k.ball(0.25, W, 0.16, 0, 0, { sx: 1.05, sy: 0.92, sz: 0.88 }, 14); k.ball(0.19, "#E8A79B", 0.36, -0.08, 0, { sx: 0.8, sy: 0.8, sz: 1 }, 12); for (const s of [-1, 1]) { k.ball(0.024, "#5B3A35", 0.5, -0.05, s * 0.075, {}, 6); k.ball(0.043, "#FFFFFF", 0.24, 0.1, s * 0.185, {}, 8); k.ball(0.028, "#201A18", 0.26, 0.1, s * 0.212, {}, 8); k.cone(0.035, 0.16, "#E6D9B8", 0.03, 0.27, s * 0.12, { rx: s * 0.5 }, 7); } k.ball(0.13, D, 0.17, 0.14, 0, { sy: 0.7 }, 10); }));
    const ears = [1, -1].map(s => { const e = K(k => k.ball(0.09, D, 0, 0, s * 0.11, { sx: 0.5, sy: 0.7, sz: 1.35 }, 8)); e.position.set(0.06, 0.12, s * 0.17); head.add(e); return e; }); const tail = K(k => { k.cyl(0.02, 0.015, 0.62, W, 0, -0.3, 0, {}, 6); k.ball(0.06, D, 0, -0.64, 0, { sy: 1.6 }, 8); }); tail.position.set(-0.98, 1.28, 0); tail.rotation.z = -0.15; g.add(body, head, tail); S.add(g); return { g, head, legs, ears, tail, h: 0 };
}
