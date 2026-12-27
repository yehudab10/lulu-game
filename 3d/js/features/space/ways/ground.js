// features/space/ways/ground.js: 🔧 the second rung, by hand: three hoses and three holes, the checklist where everybody says "check" and nobody looked, and Mrs. Tzenner's numbers. A grade that somebody says out loud.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { play, snd, clamp, mix, ease, toward, pick, tall, board, font } from "./stage.js";
import { PLACES } from "./ways-data.js";
import { HOSE, CHECK, COUNT } from "./scene-lines.js";
import { PAINT } from "../data.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), say3 = (o, L, g) => o.say(L[g >= 0.66 ? "well" : g >= 0.34 ? "okay" : "bad"], 3.2);

// ══ 🧵 THE HOSES ══
const HS = [{ id: "yellow", hex: "#F2B93B", x: -0.62, sides: 24 }, { id: "teal", hex: PAINT.teal, x: 0, sides: 4 }, { id: "cold", hex: PAINT.tomato, x: 0.62, sides: 3 }];
export function hoses() {
    return play({
        id: "hoses", ask: ["faivish", HOSE.ask], at: PLACES.hoses, word: "TURN", hang: 2,
        build(S) {
            const order = [0, 1, 2].sort(() => Math.random() - 0.5); S.port = order.map((h, i) => ({ h, x: [-0.62, 0, 0.62][i], y: 1.12 })); S.hose = HS.map((h, i) => { const a = [-1.25, 0.15, 1.35][i], p = { x: a, y: 0.16, z: 0.75 }; return { h, i, p: { ...p }, v: { x: 0, y: 0 }, home: p, root: { x: a * 1.6, y: 0.1, z: -0.2 }, in: 0 }; }); S.i = 0; S.miss = 0; S.sum = 0;
            S.thing(k => { k.box(2.25, 1.5, 0.36, PAINT.cream, 0, 0.95, -0.72); k.box(2.33, 0.1, 0.44, PAINT.teal, 0, 1.73, -0.72); k.box(2.33, 0.12, 0.44, PAINT.steel, 0, 0.18, -0.72); for (const s of [-1, 1]) k.cyl(0.05, 0.05, 3.2, PAINT.steel, s * 1.02, 1.6, -0.95, {}, 10); for (const p of S.port) { const h = HS[p.h]; k.cyl(0.2, 0.2, 0.06, "#C9A04A", p.x, p.y, -0.53, { rx: Math.PI / 2, m: "shiny" }, 28); k.cyl(0.155, 0.155, 0.07, h.hex, p.x, p.y, -0.522, { rx: Math.PI / 2, ry: h.sides === 4 ? Math.PI / 4 : 0 }, h.sides); k.cyl(0.115, 0.115, 0.075, "#1C2329", p.x, p.y, -0.52, { rx: Math.PI / 2, ry: h.sides === 4 ? Math.PI / 4 : 0 }, h.sides); k.box(0.035, 0.09, 0.03, "#FFFFFF", p.x, p.y + 0.235, -0.515); } for (let i = 0; i < 7; i++) k.ball(0.022, "#C9A04A", -0.98 + i * 0.327, 1.6, -0.535, { m: "shiny" }, 7); }, "HosePanel");
            const sg = board(1.5, 0.24, 512, (g, W, H) => { g.fillStyle = PAINT.ink; g.fillRect(0, 0, W, H); g.fillStyle = "#F6EEDC"; g.font = font(H * 0.62, 700); g.textAlign = "center"; g.fillText("NOT THE SOUP", W / 2, H * 0.72); }); sg.position.set(0, 0.62, -0.53); S.add(sg);
            const ring = new THREE.CylinderGeometry(0.075, 0.075, 0.075, 10); S.im = S.hose.map(q => { const im = new THREE.InstancedMesh(ring, new THREE.MeshStandardMaterial({ color: q.i === 2 ? "#DDE9F0" : "#4A535B", roughness: 0.7 }), 34); im.castShadow = true; im.frustumCulled = false; im.userData.own = true; S.add(im); return im; });
            S.head = S.hose.map(q => { const h = q.h, g = S.thing(k => { k.cyl(0.115, 0.095, 0.14, "#8D969D", 0, 0, 0.08, { rx: Math.PI / 2, m: "shiny" }, 18); k.cyl(0.135, 0.135, 0.09, h.hex, 0, 0, -0.03, { rx: Math.PI / 2, ry: h.sides === 4 ? Math.PI / 4 : 0 }, h.sides); k.box(0.035, 0.085, 0.09, "#FFFFFF", 0, 0.15, -0.03); if (q.i === 2) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3; k.ball(0.035, "#F4FBFF", Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0.05, {}, 6); } }, "HoseHead"); return g; });
            S.faivish = S.person("faivish", { x: tall() ? 1.1 : 1.75, z: 0.25, h: -0.7 }); S.her = { x: -0.2, z: 0.95, y: 0, h: Math.PI, opts: {} };
        },
        step(S, dt, I) {
            const q = S.hose[S.i]; if (!q) return; const port = S.port.find(p => p.h === q.i);
            if (!q.in) {
                const u = S.under("z", 0.1); let tx = q.p.x, ty = q.p.y; if (I.bot) { tx = I.bot.x; ty = I.bot.y; } else if (I.stick) { tx += I.x * 0.6; ty += I.y * 0.6; } else if (u && I.down) { tx = u.x; ty = u.y; } else { tx = q.p.x; ty = Math.max(0.25, q.p.y - 0.4 * (q.p.y > 0.3 ? 1 : 0)); }
                const w = q.i === 2 ? 0.9 : 0.45; tx += Math.sin(S.t * 6.1 + q.i) * 0.07 * w; ty += Math.cos(S.t * 7.3) * 0.06 * w; q.v.x = toward(q.v.x, clamp((tx - q.p.x) * 6, -1.8, 1.8), dt, 9); q.v.y = toward(q.v.y, clamp((ty - q.p.y) * 6, -1.8, 1.8), dt, 9); q.p.x = clamp(q.p.x + q.v.x * dt, -1.5, 1.5); q.p.y = clamp(q.p.y + q.v.y * dt, 0.15, 1.6); q.p.z = toward(q.p.z, q.p.y > 0.7 ? -0.22 : 0.55, dt, 6);
                if (q.i === 2) { if (Math.random() < dt * 14) S.dust(q.p.x, q.p.y, q.p.z, 1, [0.92, 0.96, 1], 0.3, 0.3); if (!S.hs && q.p.y > 0.5) { S.hs = 1; S.faivish.say(HOSE.hiss, 2); snd.whoosh(); } }
                S.near = null; for (const p of S.port) if (!p.full && Math.hypot(p.x - q.p.x, p.y - q.p.y) < 0.17) S.near = p;
                if (S.near) { S.dw = (S.dw || 0) + dt; if (S.dw > 0.22) { S.dw = 0; if (S.near === port) { q.in = 1; q.a = -2.2; q.spin = 2.5 + S.i * 0.7; q.tries = 0; port.full = 1; snd.clank(); } else { S.miss++; snd.bad(); snd.whoosh(); S.dust(S.near.x, S.near.y, -0.3, 14, S.near.h === 1 ? [0.75, 0.55, 0.3] : [0.9, 0.7, 0.35], 1.6, 0.35); S.faivish.say(HOSE.wrong[(S.miss - 1) % 3], 2.2); S.faivish.act("facepalm"); q.v.y = -1.8; q.v.x = 0; q.p.y -= 0.3; } } } else S.dw = 0;
                S.tell(S.i < 2 ? HOSE.how : ""); S.noWord = true;
            } else {
                q.p.x = toward(q.p.x, port.x, dt, 14); q.p.y = toward(q.p.y, port.y, dt, 14); q.p.z = toward(q.p.z, -0.42, dt, 10); S.noWord = false; if (q.in === 1) { q.a += q.spin * dt; if (q.a > Math.PI) q.a -= Math.PI * 2; S.tell(HOSE.turn); if ((S.rt = (S.rt || 0) - dt) < 0) { S.rt = 0.16; snd.tick(0.2); } if (I.press || I.go) { I.go = false; const e = Math.abs(q.a); if (e < 0.62) { const g = clamp(1 - Math.max(0, e - 0.16) / 0.6, 0.3, 1); S.sum += g; q.in = 2; q.dn = S.t; q.a0 = q.a; snd.clank(); snd.good(); S.faivish.say(HOSE.click, 1.4); } else { q.tries++; S.miss += 0.5; snd.bad(); q.spin *= 0.92; } } }
                else { q.a = q.a0 * (1 - ease((S.t - q.dn) / 0.25)); if (S.t - q.dn > 0.7) { S.i++; if (S.i >= 3) { const g = clamp(S.sum / 3 - S.miss * 0.13 - Math.max(0, S.t - 34) * 0.008, 0.05, 1); snd.done(); say3(S.faivish, HOSE, g); S.faivish.act(g > 0.66 ? "clap" : "nod"); S.noHand(); S.end({ grade: g, miss: S.miss }); } } }
            }
        },
        after: true,
        late(S, dt) {
            const q = S.hose[Math.min(S.i, 2)]; S.her.x = toward(S.her.x, clamp(q.p.x - 0.62, -1.5, 0.6), dt, 3); if (S.i < 3) S.hand(q.p.x, q.p.y + 0.02, q.p.z + 0.16, 1, false, 0.1);
            S.hose.forEach((h, i) => {
                const H = S.head[i]; H.position.set(h.p.x, h.p.y, h.p.z); H.rotation.set(h.in ? 0 : -0.35 * (1 - clamp(h.p.y - 0.2, 0, 1)), 0, h.in ? h.a || 0 : Math.sin(S.t * 5 + i) * 0.12 * (i === S.i ? 1 : 0)); const im = S.im[i], a = h.root, b = h.p, n = 34, sag = h.in ? 0.75 : 0.5; let px = 0, py = 0, pz = 0;
                const P = (u, o) => { const k = 1 - u, bx = b.x + (h.in ? 0 : 0.02), bz = b.z + 0.14, cx = b.x + (a.x - b.x) * 0.15, cy = Math.max(0.08, b.y - 0.05), cz = b.z + sag + 0.25, dx = a.x, dy = 0.08, dz = a.z + 0.9; return o.set(k * k * k * bx + 3 * k * k * u * cx + 3 * k * u * u * dx + u * u * u * a.x, Math.max(0.075, k * k * k * b.y + 3 * k * k * u * cy + 3 * k * u * u * dy + u * u * u * a.y), k * k * k * bz + 3 * k * k * u * cz + 3 * k * u * u * dz + u * u * u * a.z); };
                for (let j = 0; j < n; j++) { P(j / (n - 1), _v); P(Math.min(1, (j + 0.5) / (n - 1)), _w); _w.sub(_v); const l = _w.length() || 1; _q.setFromUnitVectors(UP, _w.multiplyScalar(1 / l)); _s.set(j % 2 ? 1 : 0.88, clamp(l * 2 / 0.075, 0.7, 3), j % 2 ? 1 : 0.88); im.setMatrixAt(j, _m.compose(_v, _q, _s)); } im.instanceMatrix.needsUpdate = true; void px; void py; void pz;
            });
        },
        cam(S, up) { return up ? { from: [0.95, 1.95, 4.7], look: [-0.02, 0.9, -0.3], fov: 48, rate: 5 } : { from: [1.25, 1.75, 3.2], look: [0.12, 0.95, -0.4], fov: 44, rate: 5 }; },
        bot(S, I, q) { const h = S.hose[S.i]; if (!h) return; const p = S.port.find(p => p.h === h.i); if (!h.in) { const e = (1 - q) * 0.1; I.bot = h.p.y < 0.75 ? { x: h.p.x * 0.7 + p.x * 0.3, y: 1.0 } : { x: p.x + Math.sin(S.t * 3) * e, y: p.y + Math.cos(S.t * 2) * e }; } else if (h.in === 1 && Math.abs(h.a) < 0.1 + (1 - q) * 0.5) I.go = true; },
    });
}

// ══ 📋 THE CHECKLIST ══ a round table that turns, a thing at a time. Everybody says "check". She has eyes.
const wood = "#A9743F", GOOD = {
    strap(k, b) { k.box(0.5, 0.05, 0.12, "#2F8F8B", b ? -0.2 : -0.14, 0.1, 0); k.box(0.5, 0.05, 0.12, "#2F8F8B", b ? 0.3 : 0.16, b ? 0.04 : 0.1, b ? 0.16 : 0, { ry: b ? 0.5 : 0 }); k.box(0.15, 0.09, 0.17, "#D9A441", b ? -0.42 : 0, b ? 0.05 : 0.11, 0, { m: "shiny" }); if (b) k.box(0.1, 0.03, 0.02, "#D9A441", 0.08, 0.05, 0.02, { m: "shiny" }); },
    radio(k, b) { k.box(0.5, 0.32, 0.22, "#D8432E", 0, 0.2, 0); k.cyl(0.1, 0.1, 0.02, "#F6EEDC", -0.12, 0.2, 0.115, { rx: Math.PI / 2 }, 20); for (let i = 0; i < 3; i++) k.box(0.15, 0.02, 0.01, "#7E2B1E", 0.14, 0.13 + i * 0.05, 0.112); k.cyl(0.008, 0.008, 0.36, "#C9D0D6", 0.2, 0.5, -0.05, { rz: -0.3, m: "shiny" }, 6); if (b) { k.cyl(0.012, 0.012, 0.34, "#2B3036", 0.4, 0.05, 0.12, { rz: 1.4, ry: 0.4 }, 6); k.box(0.08, 0.06, 0.06, "#2B3036", 0.6, 0.05, 0.2); for (const s of [-1, 1]) k.box(0.05, 0.012, 0.012, "#E8D9A0", 0.66, 0.05, 0.2 + s * 0.015); } else k.ball(0.028, "#7CF0A0", 0.18, 0.3, 0.115, { m: "glow" }, 8); },
    pencil(k, b) { k.box(0.06, 0.62, 0.06, wood, -0.3, 0.31, 0); k.box(0.62, 0.05, 0.06, wood, 0, 0.6, 0); if (!b) { k.cyl(0.006, 0.006, 0.2, "#FFFFFF", 0.1, 0.48, 0.02, {}, 5); k.cyl(0.026, 0.026, 0.26, "#F2B93B", 0.1, 0.26, 0.02, {}, 6); k.cone(0.026, 0.06, "#F0D9B0", 0.1, 0.1, 0.02, { rx: Math.PI }, 6); } else { k.cyl(0.006, 0.006, 0.2, "#FFFFFF", 0.1, 0.48, 0.02, { rz: 0.1 }, 5); k.cyl(0.026, 0.026, 0.26, "#F2B93B", 0.18, 0.03, 0.2, { rz: Math.PI / 2, ry: 0.4 }, 6); } },
    soup(k, b) { k.cyl(0.22, 0.17, 0.26, "#F6EEDC", 0, 0.14, 0, {}, 24); k.torus(0.2, 0.014, "#2F8F8B", 0, 0.19, 0, { rx: Math.PI / 2 }, 6.29, 28); if (b) { k.cyl(0.2, 0.2, 0.01, "#E8A23A", 0, 0.262, 0, {}, 24); for (let i = 0; i < 4; i++) k.ball(0.045, "#F3E2B4", Math.cos(i * 1.7) * 0.1, 0.27, Math.sin(i * 1.7) * 0.1, {}, 8); k.ball(0.05, "#E8A23A", 0.32, 0.01, 0.12, { sy: 0.15 }, 8); } else { k.cyl(0.08, 0.235, 0.06, "#2F8F8B", 0, 0.3, 0, {}, 24); k.ball(0.04, "#D9A441", 0, 0.36, 0, { m: "shiny" }, 10); } },
    chair(k, b) { const f = b ? -1 : 1, y = b ? 0.62 : 0; const Y = v => y + f * v; k.box(0.36, 0.05, 0.34, "#D8432E", 0, Y(0.3), 0); k.box(0.36, 0.34, 0.05, "#D8432E", 0, Y(0.48), -0.16); for (const x of [-0.15, 0.15]) for (const z of [-0.14, 0.14]) k.cyl(0.018, 0.018, 0.3, "#8D969D", x, Y(0.15), z, { m: "shiny" }, 8); },
    bell(k, b) { k.box(0.44, 0.05, 0.3, wood, 0, 0.03, 0); k.box(0.05, 0.6, 0.05, wood, -0.18, 0.32, 0); k.box(0.36, 0.05, 0.05, wood, -0.02, 0.6, 0); if (!b) { k.cyl(0.05, 0.14, 0.2, "#D9A441", 0.06, 0.44, 0, { m: "shiny" }, 18); k.ball(0.035, "#8A6A2A", 0.06, 0.33, 0, {}, 8); } else { k.cyl(0.04, 0.11, 0.17, "#C0472F", 0.06, 0.46, 0, {}, 10); k.box(0.05, 0.03, 0.05, "#5E8A3E", 0.06, 0.56, 0); } },
    lamp(k, b) { k.cyl(0.14, 0.16, 0.05, "#23303A", 0, 0.03, 0, {}, 18); k.cyl(0.02, 0.02, 0.3, "#8D969D", 0, 0.2, 0, { m: "shiny" }, 8); if (b) { k.ball(0.11, "#4A4F55", 0, 0.42, 0, {}, 14); k.box(0.02, 0.2, 0.01, "#1C2329", 0.02, 0.42, 0.105, { rz: 0.6 }); } else { k.ball(0.12, "#FFE9A0", 0, 0.42, 0, { m: "glow" }, 14); k.torus(0.2, 0.012, "#FFF4C8", 0, 0.42, 0, { m: "glow" }, 6.29, 24); } },
    boots(k, b) { for (const s of b ? [-1] : [-1, 1]) { k.cyl(0.075, 0.085, 0.26, "#F6EEDC", s * 0.13, 0.2, -0.05, {}, 14); k.box(0.16, 0.1, 0.32, "#F6EEDC", s * 0.13, 0.07, 0.04); k.box(0.17, 0.035, 0.33, "#D8432E", s * 0.13, 0.02, 0.04); k.torus(0.08, 0.016, "#2F8F8B", s * 0.13, 0.3, -0.05, { rx: Math.PI / 2 }, 6.29, 16); } if (b) { k.box(0.13, 0.05, 0.25, "#E88FB0", 0.16, 0.05, 0.05, { ry: 0.3 }); k.ball(0.05, "#FFFFFF", 0.16, 0.09, 0.12, {}, 8); } },
    map(k, b) { k.box(0.62, 0.44, 0.02, "#F4E3B8", 0, 0.26, 0, { rx: -0.25 }); const c = b ? "#C0472F" : "#5E9A5E"; if (b) { k.box(0.3, 0.05, 0.012, c, 0, 0.36, 0.0, { rx: -0.25 }); k.box(0.4, 0.03, 0.012, "#8A7A5A", 0, 0.27, 0.02, { rx: -0.25 }); k.box(0.4, 0.03, 0.012, "#8A7A5A", 0, 0.21, 0.035, { rx: -0.25 }); k.ball(0.05, "#F2B93B", -0.24, 0.4, -0.02, { sz: 0.3 }, 10); k.cyl(0.06, 0.06, 0.012, "#D8432E", 0.22, 0.17, 0.05, { rx: Math.PI / 2 - 0.25 }, 14); } else { k.ball(0.17, "#7FC0DE", 0, 0.27, 0.01, { sz: 0.12 }, 18); k.ball(0.07, c, -0.05, 0.31, 0.02, { sz: 0.16 }, 10); k.ball(0.06, c, 0.07, 0.22, 0.035, { sz: 0.16 }, 10); } },
    window(k, b) { k.torus(0.22, 0.045, "#D9A441", 0, 0.29, 0, { m: "shiny" }, 6.29, 28); k.cyl(0.21, 0.21, 0.02, "#A9DCF0", 0, 0.29, 0, { rx: Math.PI / 2 }, 28); if (b) { for (let i = 0; i < 5; i++) k.box(0.012, 0.2 - i * 0.02, 0.03, "#2B4450", Math.cos(i * 1.25) * 0.06, 0.29 + Math.sin(i * 1.25) * 0.06, 0.005, { rz: i * 1.25 + Math.PI / 2 }); } else { k.box(0.03, 0.18, 0.026, "#FFFFFF", -0.07, 0.32, 0.002, { rz: -0.6 }); k.box(0.015, 0.12, 0.026, "#FFFFFF", -0.02, 0.29, 0.002, { rz: -0.6 }); } },
};
export function check() {
    return play({
        id: "check", ask: ["tzenner", CHECK.ask], at: PLACES.check, word: CHECK.word, hang: 2.2,
        build(S) {
            const ids = Object.keys(GOOD).sort(() => Math.random() - 0.5).slice(0, 8), bad = new Set([1 + (Math.random() * 2 | 0), 3 + (Math.random() * 2 | 0), 5 + (Math.random() * 3 | 0)]); S.items = ids.map((id, i) => ({ id, bad: bad.has(i), a: i / 8 * Math.PI * 2 })); S.T = new THREE.Group(); S.T.position.set(0, 0.86, 0); S.add(S.T);
            const R = 0.98; S.T.add(S.thing(k => { k.cyl(1.42, 1.42, 0.07, "#F1E4C8", 0, -0.035, 0, {}, 48); k.cyl(1.45, 1.45, 0.04, PAINT.tomato, 0, -0.07, 0, {}, 48); k.cyl(0.3, 0.34, 0.1, "#D9A441", 0, 0.03, 0, { m: "shiny" }, 24); for (let i = 0; i < 16; i++) k.box(0.12, 0.012, 0.05, i % 2 ? PAINT.teal : "#FFFFFF", Math.sin(i / 16 * 6.283) * 1.34, 0.002, Math.cos(i / 16 * 6.283) * 1.34, { ry: i / 16 * 6.283 }); }, "CheckTable")); S.thing(k => { k.cyl(0.16, 0.5, 0.78, "#8A5A3B", 0, 0.4, 0, {}, 18); }, "CheckFoot");
            for (const it of S.items) { const g = new THREE.Group(); it.g = g; g.position.set(Math.sin(it.a) * R, 0, Math.cos(it.a) * R); g.rotation.y = it.a; g.scale.setScalar(0.92); g.add(S.thing(k => GOOD[it.id](k, it.bad), "CheckItem")); S.T.add(g); }
            S.tz = S.person("tzenner", { x: tall() ? -0.95 : -1.75, z: tall() ? -1.55 : -0.75, h: 0.75 }); S.clip = S.thing(k => { k.box(0.24, 0.32, 0.02, "#8A5A3B", 0, 0, 0); k.box(0.21, 0.27, 0.022, "#FFFDF4", 0, -0.01, 0.002); k.box(0.1, 0.04, 0.035, "#8D969D", 0, 0.15, 0.002, { m: "shiny" }); for (let i = 0; i < 5; i++) k.box(0.14, 0.012, 0.024, "#9AA6AE", 0.01, 0.07 - i * 0.045, 0.003); }, "CheckClip"); S.men = [S.person("faivish", { x: tall() ? 0.15 : 0.6, z: -1.75, h: 0 }), S.person("zanvil", { x: tall() ? 0.98 : 1.65, z: -1.35, h: -0.5 })]; for (const m of S.men) m.p.idleRole = null;
            S.her = { x: tall() ? -1.35 : 1.55, z: tall() ? 1.2 : 0.95, y: 0, h: tall() ? 2.6 : -2.3, opts: {} }; S.n = -1; S.ph = "turn"; S.pt = -1.2; S.rot = 0.5; S.hit = 0; S.fuss = 0; S.miss = 0;
        },
        step(S, dt, I) {
            S.pt += dt; const it = S.items[S.n], len = 2.75 - S.n * 0.09; S.noWord = S.ph !== "show"; S.tell(S.n < 2 ? CHECK.how : "");
            if (S.ph === "turn") { const n = S.n + 1; if (S.pt < 0) return; if (n >= 8) { const g = clamp((S.hit / 3) * 0.9 + 0.1 - S.fuss * 0.16, 0.05, 1); snd.done(); say3(S.tz, CHECK, g); S.end({ grade: g, hit: S.hit, fuss: S.fuss }); S.ph = "over"; return; } const k = ease(S.pt / 0.55); S.rot = -mix((n - 1) / 8, n / 8, k) * Math.PI * 2; if (!S.ts) { S.ts = 1; snd.whoosh(); } if (S.pt >= 0.55) { S.ts = 0; S.n = n; S.ph = "show"; S.pt = 0; S.checked = 0; S.tz.say(CHECK.items[S.items[n].id], 1.7); snd.tick(0.1); } return; }
            if (S.ph === "show") {
                if (S.pt > len * 0.42 && !S.checked) { S.checked = 1; const m = S.men[S.n % 2]; m.say(CHECK.check, 1.2); m.act("nod"); } it.g.position.y = Math.sin(clamp(S.pt / 0.3, 0, 1) * Math.PI) * 0.05;
                if (I.press || I.go) { I.go = false; S.me.act("spray", 0.9); S.say("lulu", CHECK.yell, 1); if (it.bad) { S.hit++; snd.good(); S.men[S.n % 2].act("facepalm"); S.tz.say(CHECK.right, 1.9); S.tz.act("point"); } else { S.fuss++; snd.bad(); S.men[S.n % 2].say(CHECK.fuss, 2); S.men[S.n % 2].act("shrug"); } S.ph = "wait"; S.pt = 0; S.fix = it.bad; }
                else if (S.pt > len) { if (it.bad) { S.miss++; S.men[(S.n + 1) % 2].say(CHECK.miss, 1.4); snd.hum(140, 0.03); } S.ph = "turn"; S.pt = 0; } return;
            }
            if (S.ph === "wait") { if (S.fix) { it.g.rotation.z = Math.sin(S.pt * 20) * 0.08 * Math.max(0, 1 - S.pt); it.g.scale.setScalar(0.92 * (1 - ease((S.pt - 0.7) / 0.35))); } if (S.pt > 1.5) { S.ph = "turn"; S.pt = 0; } }
        },
        after: true,
        late(S, dt) { S.T.rotation.y = S.rot; const t = S.tz.at, h = S.tz.p.obj.rotation.y, x = t.x + Math.sin(h) * 0.34 + Math.cos(h) * 0.06, z = t.z + Math.cos(h) * 0.34 - Math.sin(h) * 0.06; S.clip.position.set(x, 1.2, z); S.clip.rotation.set(-0.5, h + Math.PI, 0, "YXZ"); S.w(x - 0.05, 1.12, z, _v); S.tz.p.hand = { x: _v.x, y: _v.y, z: _v.z, w: 1, lean: 0 }; void dt; },
        cam(S, up) { return up ? { from: [0.05, 1.95, 3.55], look: [0.02, 1.02, 0.1], fov: 50, rate: 4 } : { from: [0, 1.72, 3.1], look: [0, 1.02, 0], fov: 44, rate: 4 }; },
        bot(S, I, q) { const it = S.items[S.n]; if (S.ph === "show" && S.pt > 0.75 && !S.dec) { S.dec = 1; if (it.bad ? S.n % 10 / 10 < q : false) I.go = true; } if (S.ph === "turn") S.dec = 0; },
    });
}

// ══ 🔢 THE COUNT ══ ten cards on a ring, a bell that swings, and a woman who stops at four.
export function count() {
    return play({
        id: "count", ask: ["tzenner", COUNT.ask], at: PLACES.count, word: COUNT.word, hang: 2.4,
        build(S) {
            S.thing(k => { for (const s of [-1, 1]) { k.box(0.09, 2.1, 0.09, PAINT.teal, s * 0.66, 1.05, -0.5); k.box(0.5, 0.08, 0.4, PAINT.teal, s * 0.66, 0.04, -0.5); } k.box(1.42, 0.09, 0.12, PAINT.teal, 0, 2.08, -0.5); for (const x of [-0.3, 0.3]) k.torus(0.06, 0.012, "#D9A441", x, 1.98, -0.46, { ry: Math.PI / 2, m: "shiny" }, 6.29, 16); k.box(1.26, 0.06, 0.05, PAINT.steel, 0, 0.62, -0.52); }, "CountFrame");
            S.cards = []; for (let i = 10; i >= 0; i--) { const c = board(1.08, 1.2, 256, (g, W, H) => { g.fillStyle = "#FBF5E6"; g.fillRect(0, 0, W, H); g.fillStyle = i === 4 ? PAINT.tomato : i === 0 ? PAINT.teal : PAINT.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(i === 10 ? H * 0.66 : H * 0.84, 800); g.fillText(i === 0 ? "GO" : String(i), W / 2, H * (i === 0 ? 0.52 : 0.55)); g.fillStyle = "#23303A"; for (const x of [W * 0.22, W * 0.78]) { g.beginPath(); g.arc(x, H * 0.05, 9, 0, 7); g.fill(); } if (i === 4) { g.font = font(H * 0.08, 700); g.fillStyle = "#8A5A3B"; g.fillText("did everybody eat?", W / 2, H * 0.95); } if (i === 0) g.font = font(H * 0.4, 800); }, { double: true }); c.geometry.translate(0, -0.6, 0); c.position.set(0, 1.95, -0.47 - (10 - i) * 0.006); c.castShadow = true; S.add(c); S.cards.push({ m: c, n: i, a: 0 }); }
            S.bell = S.thing(k => { k.cyl(0.012, 0.012, 0.42, "#8D969D", 0, -0.2, 0, { m: "shiny" }, 6); k.cyl(0.05, 0.15, 0.2, "#D9A441", 0, -0.48, 0, { m: "shiny" }, 20); k.ball(0.04, "#8A6A2A", 0, -0.6, 0, {}, 10); }, "CountBell"); S.thing(k => { k.box(0.06, 0.06, 0.5, PAINT.teal, 1.02, 2.08, -0.3); k.box(0.4, 0.06, 0.06, PAINT.teal, 0.86, 2.08, -0.5); }, "CountArm"); S.bell.position.set(1.02, 2.05, -0.1);
            const up = tall(); S.tz = S.person("tzenner", { x: up ? -0.92 : -1.4, z: up ? -0.6 : 0.05, h: up ? 0.3 : 0.9 }); S.thing(k => { k.cyl(0.02, 0.02, 1.28, "#4A5058", S.tz.at.x + 0.25, 0.64, S.tz.at.z + 0.32, {}, 8); k.cyl(0.14, 0.16, 0.04, "#23303A", S.tz.at.x + 0.25, 0.02, S.tz.at.z + 0.32, {}, 16); k.ball(0.065, "#8D969D", S.tz.at.x + 0.22, 1.32, S.tz.at.z + 0.28, { m: "shiny" }, 12); k.cyl(0.03, 0.045, 0.12, "#23303A", S.tz.at.x + 0.24, 1.25, S.tz.at.z + 0.3, {}, 10); }, "CountMic");
            S.her = { x: 0.9, z: 0.05, y: 0, h: -2.2, opts: {} }; S.i = 0; S.next = 2.4; S.beat = 1.06; S.err = []; S.four = 0;
        },
        step(S, dt, I) {
            const T = S.beat, left = S.next - S.t, c = S.cards[S.i]; if (!c || S.i >= 10) { if (!S.fin) { S.fin = S.t; const g = clamp(S.err.reduce((a, b) => a + b, 0) / Math.max(1, S.err.length), 0, 1); S.g = g; snd.bell(); setTimeout(snd.done, 250); say3(S.tz, COUNT, g); S.tz.act(g > 0.5 ? "clap" : "shrug"); S.me.act(g > 0.5 ? "cheer" : "shrug") || 0; S.end({ grade: g }); } return; }
            S.bellA = S.hold ? S.bellA * 0.96 : Math.cos((S.next - S.t) / T * Math.PI) * 0.55; if (S.i < 3) S.tell(COUNT.how); else S.tell("");
            // four: she stops. She always stops
            if (c.n === 4 && !S.four && left < 0.02) { S.four = 1; S.hold = S.t; S.wait = 2.6 + Math.random() * 1.6; S.next = 1e9; S.tz.say(COUNT.four, 2.4); S.tz.act("look"); }
            if (S.four === 1 && S.t - S.hold > 1.5 && !S.ate) { S.ate = 1; S.say("lulu", COUNT.yes, 1.6); } if (S.four === 1 && S.t - S.hold > S.wait) { S.four = 2; S.hold = 0; S.next = S.t + T; S.tz.say(COUNT.go, 1); snd.bell(); }
            if (!S.four || S.four === 2) { if (left < T * 0.5 && S.said !== S.i) { S.said = S.i; } if (left < 0.03 && S.spoke !== S.i && !(c.n === 4 && S.four < 2)) { S.spoke = S.i; if (c.n !== 4) S.tz.say(["", "One!", "Two.", "Three.", "", "Five.", "Six.", "Seven.", "Eight.", "Nine.", "Ten."][c.n], 0.8); snd.bell(); } }
            if (I.press || I.go) { I.go = false; const e = Math.abs(left); if (S.hold || left > T * 0.55) { S.err.push(0); snd.bad(); S.tz.say(COUNT.early, 1.3); if (S.hold) S.tz.act("no"); } else if (S.done !== S.i) flip(S, clamp(1 - Math.max(0, e - 0.08) / 0.27, 0, 1)); }
            else if (left < -0.42 && S.done !== S.i) { S.tz.say(COUNT.late, 1.2); flip(S, 0); }
        },
        after: true,
        late(S, dt) { for (const c of S.cards) if (c.go) { c.a = Math.min(1, c.a + dt * 3.4); c.m.rotation.x = -ease(c.a) * 2.95; c.m.position.z = -0.47 + Math.sin(c.a * Math.PI) * 0.05 - (c.a >= 1 ? 0.09 : 0); if (c.a >= 1) c.m.visible = false; } S.bell.rotation.z = S.bellA || 0; const c = S.cards[S.i], w = clamp(1 - Math.abs(S.next - S.t) * 2.2, 0, 1); const f = S.flipT != null ? clamp(1 - (S.t - S.flipT) / 0.35, 0, 1) : 0; S.hand(0.42, 0.86 + f * 0.9 + w * 0.06, -0.36, S.fin ? 0 : 1, false, 0.05); void c; void w; },
        cam(S, up) { return up ? { from: [-0.1, 1.55, 4.3], look: [0.02, 1.2, -0.35], fov: 51, rate: 4 } : { from: [0.15, 1.5, 3.35], look: [-0.05, 1.22, -0.35], fov: 44, rate: 4 }; },
        bot(S, I, q) { if (!S.hold && S.done !== S.i && S.next - S.t < 0.02 + (1 - q) * 0.25 * ((S.i % 3) - 1) && !(S.cards[S.i] && S.cards[S.i].n === 4 && S.four < 2)) I.go = true; },
    });
}
function flip(S, g) { const c = S.cards[S.i]; S.err.push(g); c.go = 1; S.flipT = S.t; S.done = S.i; if (g > 0.5) snd.tick(0.4 + g * 0.5); else snd.thud(); S.dust(0, 1.9, -0.4, 0); S.i++; S.next = Math.max(S.next, S.t - 0.1) + S.beat; if (S.i < 11 && S.cards[S.i].n === 4) S.four = 0; }
