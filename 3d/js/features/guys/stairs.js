// features/guys/stairs.js — 🎲 ZVIKA'S TABLE, three floors: a stairwell cut open. She has the top end and walks backwards, he has the bottom end and an opinion. It
// climbs by itself as long as it's level: the stick (← →) holds it level. Too far over = a bang, a step back, a neighbor. On the landings he says which way, and
// means HIS way. down: the same, the other direction. It always ends upstairs; how it looks when it gets there is up to her.
import * as THREE from "three";
import { ctx, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import { input } from "../../input.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { stub, Lens, up as tall } from "../bigjobs/room.js";
import { Bag } from "../works/parts.js";
import { STAIRS as D } from "./jobs-data.js";

export const SX = { auto: null, rt: null, over: null, speed: 1 };        // tests: auto = 0…1 how steady · over(res): what the job does with it
const FH = 2.7, LEN = 5.2, N = 12, pick = a => a[Math.floor(Math.random() * a.length)];
stub(models, "guys_stairs", [0, -2.2, 0], [0, -1.2, 0]);
/** Where a point k (0 … 1) up flight f is: { x, y } */
const at = (f, k) => { const s = f % 2 ? -1 : 1; return { x: s * (-LEN / 2 + LEN * k), y: f * FH + FH * k, s }; };

function build(rt) {
    const b = new Bag(), W = 10.4, wall = "#E4D3AE";
    rt.bounds = { x0: -5, x1: 5, z0: -2, z1: 2 }; rt.cols.length = 0;
    b.box(W, FH * 3 + 3.2, 0.2, wall, 0, (FH * 3 + 3) / 2 - 0.1, 1.55); for (const s of [-1, 1]) b.box(0.2, FH * 3 + 3.2, 3.2, "#D8C49C", s * W / 2, (FH * 3 + 3) / 2 - 0.1, 0.1); b.box(W, 0.2, 3.2, "#BFA67A", 0, -0.1, 0);
    for (let f = 0; f <= 3; f++) { const y = f * FH, sides = f === 0 ? [-1, 1] : [f % 2 ? 1 : -1]; for (const s of sides) if (f) b.box(2.5, 0.16, 2.4, "#C9B083", s * (LEN / 2 + 1.25), y - 0.08, 0.4); if (f === 3) b.box(2.5, 0.16, 2.4, "#C9B083", LEN / 2 + 1.25, y - 0.08, 0.4); }
    for (let f = 0; f < 3; f++) {
        for (let i = 0; i < N; i++) { const p = at(f, (i + 0.5) / N); b.box(LEN / N + 0.03, 0.14, 1.7, i % 2 ? "#CDB68C" : "#D6C19A", p.x, p.y - 0.02, 0.4); b.box(LEN / N + 0.02, 0.04, 1.72, "#A88C5E", p.x, p.y + 0.06, 0.4); }
        const a = at(f, 0), c = at(f, 1); b.beam([a.x, a.y + 0.95, 1.35], [c.x, c.y + 0.95, 1.35], 0.06, "#5E7F7A"); for (let i = 0; i <= 6; i++) { const p = at(f, i / 6); b.box(0.035, 0.95, 0.035, "#5E7F7A", p.x, p.y + 0.48, 1.35); }
        // the neighbor's door on the landing, a mat, a plant, a gas meter, the letterboxes
        const s = f % 2 ? -1 : 1, x = s * (LEN / 2 + 1.35), y = (f + 1) * FH; b.box(1.12, 2.12, 0.1, "#F3EBDD", x, y + 1.06, 1.45); b.box(0.96, 2.0, 0.1, ["#3F6E8C", "#8D3B2E", "#2E7D32"][f], x, y + 1.0, 1.41); b.ball(0.045, "#D4A92A", x - s * 0.36, y + 1.0, 1.34, { m: "shiny" }); b.box(0.9, 0.02, 0.45, "#8D6E63", x, y + 0.01, 1.05); b.cyl(0.13, 0.1, 0.22, "#C1713A", x + s * 0.85, y + 0.11, 1.2); for (let i = 0; i < 5; i++) b.beam([x + s * 0.85, y + 0.2, 1.2], [x + s * 0.85 + Math.cos(i * 1.3) * 0.24, y + 0.7 + (i % 2) * 0.15, 1.2 - Math.abs(Math.sin(i * 1.3)) * 0.2], 0.05, "#558B2F");
        b.box(1.0, 1.1, 0.04, "#A9D3EA", -s * 1.7, f * FH + 2.1, 1.44); b.box(1.12, 0.08, 0.1, "#F3EBDD", -s * 1.7, f * FH + 1.52, 1.42); b.box(0.05, 1.1, 0.06, "#F3EBDD", -s * 1.7, f * FH + 2.1, 1.42);
    }
    for (let i = 0; i < 6; i++) b.box(0.34, 0.24, 0.12, ["#8C9DB5", "#7F92AC"][i % 2], -4.4 + (i % 3) * 0.38, 1.3 + Math.floor(i / 3) * 0.28, 1.42);
    const o = b.build("GuysStairs"); o.traverse(m => m.isMesh && rt.own(m.geometry)); rt.add(o);
    const T = new Bag(); T.cyl(0.62, 0.62, 0.06, "#8D6E63", 0, 0.32, 0, {}, 22); T.cyl(0.05, 0.08, 0.72, "#3E2723", 0, -0.06, 0); T.cyl(0.3, 0.32, 0.04, "#3E2723", 0, -0.42, 0, {}, 14); T.box(0.72, 0.05, 0.5, "#5D4037", 0, 0.375, 0); T.box(0.66, 0.012, 0.44, "#E8D9BC", 0, 0.405, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) T.box(0.045, 0.008, 0.17, i % 2 ? "#8D3B2E" : "#33691E", -0.27 + i * 0.108, 0.414, s * 0.13);
    const table = new THREE.Group(), tb = T.build("Table"); tb.traverse(m => m.isMesh && rt.own(m.geometry)); table.add(tb); rt.add(table); const bits = []; const cg = rt.own(new THREE.CylinderGeometry(0.035, 0.035, 0.022, 12)), mm = ["#C62828", "#212121"].map(c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }))); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(cg, mm[i % 2]); m.position.set(-0.26 + (i % 4) * 0.17, 0.43, i < 4 ? -0.13 : 0.13); table.add(m); bits.push({ m, v: null }); }
    rt.pointLight("st", "#FFE2B0", 14, 11, 1.2).position.set(0, 3, -2.6);
    const z = rt.person("zvika", "npcMan", { x: 0, z: 0.4, ry: 0 }, { name: "Zvika", colors: { Top: "#795548", Bottom: "#37474F", Hair: "#BDBDBD" }, collide: false, faceLulu: false });
    const down = rt.opts.dir === -1; rt.data.st = { table, bits, z, f: down ? 2 : 0, k: down ? 1 : 0, dir: down ? -1 : 1, a: 0, v: 0, t: 0, bumps: 0, lens: new Lens(rt), saidT: 2, done: 0, ly: down ? FH * 3 : 0 }; SX.rt = rt; place(rt); rt.data.st.lens.hold(); frame(rt, true);
    rt.wait(0.7).then(() => { if (!rt.disposed) climb(rt).catch(e => console.error("[guys] stairs", e)); });
}
/** The two of them and the table between them. */
function place(rt, walk = 0, dt = 0) {
    const B = rt.data.st, g = k => at(B.f, k), m = g(B.k), hi = g(Math.min(1.12, B.k + 0.15)), lo = g(Math.max(-0.12, B.k - 0.15)), L = rt.lulu, up = p => ({ x: p.x, y: Math.max(B.f * FH, Math.min((B.f + 1) * FH, p.y)) }), H_ = up(hi), Lo = up(lo), face = m.s > 0 ? -Math.PI / 2 : Math.PI / 2;
    B.table.position.set(m.x, m.y + 0.95, 0.4); B.table.rotation.z = B.a + Math.atan2(FH, LEN) * m.s * 0.55; B.ly = H_.y + 0.05; L.obj.position.set(H_.x, B.ly, 0.4); L.obj.rotation.y = face; B.z.p.obj.position.set(Lo.x, Lo.y + 0.05, 0.4); B.z.p.obj.rotation.y = -face; rt.luluPose = { walk, carry: true }; B.z.pose = { walk, carry: true };
    for (const q of B.bits) if (q.v) { q.v.y -= 6 * dt; q.m.position.addScaledVector(q.v, dt); }
}
function frame(rt, cut = false) { const B = rt.data.st, T = tall(), y = at(B.f, B.k).y; B.lens.rate = 3.5; B.lens.set([at(B.f, B.k).x * (T ? 0.85 : 0.35), y + 1.7, T ? -7.4 : -6.0], [at(B.f, B.k).x * (T ? 0.9 : 0.4), y + 0.95, 0.6], T ? 46 : 44, cut); }
const Z = rt => ({ emoji: "🎲", color: "#5D4037", person: rt.byId.zvika });
async function climb(rt) {
    const B = rt.data.st; if (ctx.G) ctx.G.hint = "";
    for (;;) {
        await rt.runMode({ prompt: () => "", update(r, dt) {
            B.t += dt; const s = SX.auto != null ? -Math.sign(B.a + B.v * 0.25) * Math.min(1, Math.abs(B.a + B.v * 0.3) * 6 * SX.auto) : -(input.moveX || input.steer || 0);
            B.v += (B.a * 2.1 + Math.sin(B.t * 1.7 + B.f) * 0.42 + Math.sin(B.t * 4.1) * 0.3 + s * 2.7) * dt; B.v *= Math.exp(-dt * 0.9); B.a += B.v * dt;
            const lvl = Math.max(0, 1 - Math.abs(B.a) / 0.5), sp = 0.105 * (0.25 + 0.75 * lvl) * SX.speed; B.k += sp * dt * B.dir; place(rt, 0.9 * (0.3 + lvl), dt); frame(rt); if (B.t > (B.foot || 0)) { B.foot = B.t + 0.42; noise(0.05, 0.03, 500); }
            if ((B.saidT -= dt) <= 0) { B.saidT = 6.5 + Math.random() * 3; r.bubble(pick(D.say), B.z.p.obj, 3.4); }
            if (Math.abs(B.a) > 0.62) bump(rt, D.bump); return B.dir > 0 ? B.k >= 1 : B.k <= 0; } });
        if (rt.disposed) return; B.a *= 0.3; B.v = 0; const last = B.dir > 0 ? B.f >= 2 : B.f <= 0; rt.luluPose = { carry: true };
        if (B.dir > 0) { const d = D.door[B.f]; rt.bubble(`${d[0][0].toUpperCase()}${d[0].slice(1)}: "${d[1]}"`, B.z.p.obj, 3.4, { hold: true }); }
        if (last) break;
        const w = Math.random() < 0.5 ? 0 : 1, i = SX.auto != null ? 1 - w : await rt.choose("Zvika", D.turn[w], D.opts, Z(rt)); if (rt.disposed) return;       // (he's facing her: his right is her left)
        if (i === (w === 0 ? 0 : 1) || SX.auto != null) { rt.bubble(pick(D.ok), B.z.p.obj, 2.6); tone(620, 0.12, "triangle", 0.08, 880); } else bump(rt, D.wrong);
        B.f += B.dir; B.k = B.dir > 0 ? 0 : 1; place(rt); await rt.wait(0.9); if (rt.disposed) return;
    }
    noise(0.2, 0.2, 300); tone(120, 0.3, "sine", 0.3, 60); rt.lulu.act("sigh"); const lines = B.dir > 0 ? D.up : D.down; for (const l of lines) { await rt.say("Zvika", l, Z(rt)); if (rt.disposed) return; } B.done = 1; const f = SX.over; SX.over = null; if (f) f({ bumps: B.bumps }); rt.leave();
}
function bump(rt, lines) { const B = rt.data.st; B.bumps++; B.v = 0; B.a = Math.sign(B.a) * 0.12; B.k = Math.max(0, Math.min(1, B.k - 0.07 * B.dir)); B.lens.shake = 1; noise(0.25, 0.22, 420); tone(110, 0.3, "sawtooth", 0.08, 60); const q = B.bits.find(x => !x.v); if (q) q.v = new THREE.Vector3((Math.random() - 0.5) * 2, 2.4, -1.4); rt.bubble(pick(lines), B.z.p.obj, 3, { hold: true }); B.saidT = 5; rt.lulu.act("flinch"); }
defineInterior({ id: "guysStairs", name: "Zvika's stairs", short: "the stairs", emoji: "🎲", title: "Zvika's stairs", tagline: "Third floor. Of course.", model: "guys_stairs", models: ["npcMan"], light: "indoor", sky: "#D8C49C", ceil: 12, sharedLife: false, noWalkOut: true, ground: () => (SX.rt && SX.rt.data.st ? SX.rt.data.st.ly : 0), build, dispose(rt) { if (SX.rt === rt) SX.rt = null; } });
/** Into the stairwell; over(res) once it's upstairs (or down); she comes out where she was. */
export function carryTable(dir, over) { const I = ctx.interiors.guysStairs; if (!I) return false; SX.over = over; const opts = { dir, from: "foot", door: "guysStairs", exit: () => { SX.over = null; setState("footRun", { resume: "interior" }); } }; I.enter(opts); return true; }
