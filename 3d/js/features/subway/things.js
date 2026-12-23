// features/subway/things.js — 🥨 WHAT'S ON A PLATFORM PAST MIDWOOD besides the train (roadmap 87 step 4; track.js calls it): a busker with an
// accordion (never on Shabbos / Yom Tov), the chips machine that keeps your coin, the man with the long stick who fishes the tracks so nobody
// ever climbs down, and under Broadway a little door with a light under it (old.js). None of it pays; coins only go in.
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { railNow } from "../town/rail.js";
import { hourNow } from "../../core/daytime.js";
import * as SFX from "../town/sfx.js";
import { noise, tone } from "../interiors/fx.js";
import { kit } from "../abroad/kit.js";
import { on } from "./acts-props.js";
import { S, coins } from "./fare.js";
import { h01 } from "./car.js";
import { MSAY as T } from "./moments-data.js";

const PRICE = 1, limb = (p, a, x, z = 0) => { const l = p.limbs[a]; if (l) { l.rotateX(x); if (z) l.rotateZ(z); } };
// (three bars, minor, round and round)
const D = 293.7, F = 349.2, G = 392, A = 440, Bb = 466.2, C5 = 523.3, D5 = 587.3, Cs = 554.4;
const SONG = [[[D, 0.5], [F, 0.5], [A, 1], [A, 0.5], [Bb, 0.5], [A, 1]], [[G, 0.5], [Bb, 0.5], [D5, 1], [C5, 0.5], [Bb, 0.5], [A, 1]], [[D5, 0.5], [Cs, 0.5], [D5, 0.5], [A, 0.5], [Bb, 0.5], [G, 0.5], [A, 1]], [[F, 0.5], [G, 0.5], [A, 0.5], [F, 0.5], [D, 2]]];

/** tests: put somebody there whatever the hour. */
export const DBGT = { all: false };
export function things(rt, B, { d, look, free, X1, L0, v }) {
    const under = !!look.under, day = Math.floor(railNow() / 86400), hour = hourNow(), out = [], leave = f => { d.leave = true; v.leave = f; rt.leave(); };
    // ── the chips machine ──
    const cz = under ? -9.4 : 7.6, cx = X1 - 0.36;
    B.box(0.66, 1.85, 0.95, "#C62828", cx, 0.925, cz); B.box(0.03, 1.15, 0.62, "#1B2A33", cx - 0.335, 1.12, cz - 0.1); B.box(0.03, 0.2, 0.62, "#111111", cx - 0.335, 0.32, cz - 0.1); B.box(0.035, 0.34, 0.13, "#ECEFF1", cx - 0.335, 1.2, cz + 0.35); B.box(0.04, 0.03, 0.08, "#111111", cx - 0.34, 1.28, cz + 0.35);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) B.box(0.04, 0.19, 0.11, ["#FDD835", "#43A047", "#FB8C00", "#1E88E5", "#EC407A"][(r * 3 + c) % 5], cx - 0.345, 0.72 + r * 0.27, cz - 0.33 + c * 0.155);
    B.sign(["CHIPS"], cx - 0.345, 1.76, cz, 0.8, 0.16, { bg: "#FDD835", fg: "#C62828", font: 90, ry: -Math.PI / 2 }); rt.cols.push({ id: "chips", x0: cx - 0.36, x1: X1, z0: cz - 0.5, z1: cz + 0.5, on: true });
    if (!free) rt.hot({ id: "chips", x: cx - 0.8, z: cz, r: 0.95, label: () => (d.stuck ? T.kick : T.chips.replace("{n}", PRICE)), enabled: () => !d.leave && !d.here, action: () => chips(rt, d) });
    // ── the busker ──
    if (under && ((!free && hour >= 8 && hour < 23) || DBGT.all)) {
        const at = { x: 3.45, z: 19.3, ry: -1.9 }, lady = h01("busk" + day + v.id) < 0.5, q = rt.person("busker", lady ? "npcWoman" : "npcMan", at, { faceLulu: false, role: "wait", colors: { Top: lady ? "#6A1B9A" : "#00695C", Bottom: "#3E2723", Hair: lady ? "#BF360C" : "#90A4AE" }, post: p => { const k = Math.sin(d.t * 3); limb(p, "Arm_R", -1.05, 0.28 + k * 0.12); limb(p, "Arm_L", -1.05, -0.28 - k * 0.12); if (box) box.scale.x = 1 + k * 0.22; } });
        const box = on(rt, q.p, null, K => { for (const s of [-1, 1]) K.box(0.09, 0.32, 0.2, "#B71C1C", s * 0.17, 1.06, 0.3); for (let i = 0; i < 6; i++) K.box(0.03, i % 2 ? 0.3 : 0.27, i % 2 ? 0.19 : 0.17, i % 2 ? "#212121" : "#ECEFF1", -0.1 + i * 0.04, 1.06, 0.3); K.box(0.04, 0.26, 0.05, "#FAFAFA", 0.235, 1.06, 0.32); });
        on(rt, q.p, null, K => { K.cyl(0.23, 0.03, "#212121", 0, 1.69, 0, 14); K.cyl(0.16, 0.11, "#212121", 0, 1.75, 0, 12); });
        { const K = kit(rt); K.cyl(0.16, 0.12, "#4E342E", 2.75, 0.06, 19.0, 14); K.cyl(0.25, 0.02, "#4E342E", 2.75, 0.012, 19.0, 16); K.cyl(0.05, 0.02, "#FFD54F", 2.78, 0.125, 19.02, 8); K.cyl(0.05, 0.02, "#FFD54F", 2.7, 0.125, 18.96, 8); K.bake(); }
        let next = 0, bar = 0;
        out.push((dt, t, P) => { if ((next -= dt) > 0) return; const r = Math.hypot(P.x - at.x, P.z - at.z), vol = Math.max(0, 1 - r / 22), b = SONG[bar++ % SONG.length]; next = b.reduce((a, n) => a + n[1], 0) * 60 / 150; if (vol > 0.04 && !ctx.dialogOpen) SFX.tune(b, 150, vol * 1.1); });
        rt.hot({ id: "music", x: 2.7, z: 18.6, r: 1.7, label: T.music, enabled: () => !d.leave && !d.here, action: async () => {
            const i = await rt.choose(lady ? "Mrs. Fidelman" : "Mr. Akkord", T.musicAsk, T.musicOpts, { emoji: "🎵", person: q }); if (rt.disposed || i < 0) return;
            if (i === 0 && !(coins() >= 1 && rt.pay(1))) { rt.bubble("I only have pockets.", rt.lulu.obj, 2.4); return; } if (i === 1) { rt.luluPose = { dance: true }; rt.timers.push({ once: true, t: 5, gate: false, fn: () => { if (!rt.disposed && rt.luluPose && rt.luluPose.dance) rt.luluPose = null; } }); }
            rt.bubble(T.musicSay[i][0], q.p.obj, 3.4); emit("subway:music", { how: i }); } });
    }
    // ── the man with the long stick ──
    if ((h01("stick" + day + v.id + v.dir) < 0.6 && hour >= 7 && hour < 21 && !free) || DBGT.all) {
        const at = { x: 1.95, z: 14.2, ry: -Math.PI / 2 }, q = rt.person("stick", "npcMan", at, { faceLulu: false, role: "wait", colors: { Top: "#FF8F00", Bottom: "#37474F", Hair: "#5D4037" }, post: p => { const k = Math.sin(d.t * 0.9) * 0.12; limb(p, "Arm_R", -1.15 + k, 0.2); limb(p, "Arm_L", -0.95 + k, -0.35); } });
        on(rt, q.p, null, K => { K.cyl(0.215, 0.11, "#FDD835", 0, 1.71, 0, 14); K.cyl(0.27, 0.025, "#FDD835", 0, 1.665, 0.03, 14); K.box(0.42, 0.06, 0.32, "#FFF59D", 0, 1.12, 0); }); on(rt, q.p, "Arm_R", K => { const s = K.cyl(0.022, 2.6, "#8D6E63", 0, -0.75, 0.55, 7); s.rotation.x = 1.25; });
        { const K = kit(rt); K.box(0.5, 0.36, 0.7, "#78909C", 2.75, 0.18, 15.3); const u = K.cyl(0.02, 0.9, "#C62828", 2.7, 0.55, 15.2, 6); u.rotation.z = 0.3; const u2 = K.cyl(0.02, 0.9, "#1565C0", 2.8, 0.55, 15.4, 6); u2.rotation.x = -0.25; const t = K.cyl(0.14, 0.3, "#FFC107", 2.75, 0.45, 15.5, 12); t.rotation.x = 0.7; K.bake(); }
        rt.hot({ id: "stick", x: 2.6, z: 14.2, r: 1.0, label: T.stick, enabled: () => !d.leave && !d.here, action: async () => { const i = await rt.choose("Mr. Angler", T.stickAsk, T.stickOpts, { emoji: "🎣", person: q }); if (rt.disposed || i < 0) return; rt.bubble(T.stickSay[i][0], q.p.obj, 3.8); emit("subway:stick", { how: i }); } });
    }
    // ── the little door at the end, under Broadway ──
    if (look.dress === "gelt") {
        const x = 3.35, z = L0 + 0.06; B.box(1.0, 1.86, 0.06, "#3E2E22", x, 0.93, z); B.box(1.14, 0.1, 0.1, "#1F6B4F", x, 1.9, z); for (const s of [-1, 1]) B.box(0.09, 1.9, 0.1, "#1F6B4F", x + s * 0.53, 0.95, z); for (const y of [0.5, 1.3]) B.box(0.72, 0.6, 0.02, "#4E3A2B", x, y, z + 0.04); B.box(0.05, 0.05, 0.08, "#D9A441", x + 0.38, 0.95, z + 0.06);
        B.sign(["NO ADMITTANCE", "nobody's here. especially not now."], x, 1.62, z + 0.06, 0.74, 0.2, { bg: "#F3EEDF", fg: "#7B1F1F", font: 66 });
        const lm = rt.own(new THREE.MeshBasicMaterial({ color: "#FFD98A" })), l = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.94, 0.025, 0.08)), lm); l.position.set(x, 0.014, z + 0.04); rt.add(l);
        out.push((dt, t) => { const off = d.knocks && d.t < (d.dark || 0); lm.color.set(off ? "#1B1510" : "#FFD98A"); if (!off) lm.color.multiplyScalar(0.88 + Math.sin(t * 7) * 0.05); });
        rt.hot({ id: "little", x, z: L0 + 2, r: 1.2, label: () => (S.old ? "Go in" : T.knock), enabled: () => !d.leave, action: async () => {
            const go = () => leave(() => v.old && v.old());
            if (S.old) return go(); const key = S.met && S.met.owner, n = d.knocks = (d.knocks || 0) + 1; for (let k = 0; k < Math.min(3, n + 1); k++) tone(140, 0.07, "square", 0.12, 90, k * 0.17); noise(0.05, 0.06, 300);
            if (key) { rt.bubble(T.withKey, rt.lulu.obj, 3); await rt.wait(2.2); if (!rt.disposed) go(); return; }
            d.dark = d.t + (n < 3 ? 6 : 0); rt.bubble(T.knocks[Math.min(2, n - 1)], rt.lulu.obj, 2.8); if (n < 3) return; await rt.wait(2.4); if (rt.disposed) return; const o = new THREE.Object3D(); o.position.set(x, 0, z); rt.add(o); rt.bubble(T.opens, o, 3); await rt.wait(2.4); if (!rt.disposed) go();
        } });
    }
    return out;
}
async function chips(rt, d) {
    const L = rt.lulu.obj;
    if (d.stuck) { d.stuck = false; tone(120, 0.16, "square", 0.22, 60); noise(0.12, 0.2, 500); rt.bubble(pick(T.kicked), L, 3.4); eat(rt); return; }
    if (coins() < PRICE || !rt.pay(PRICE)) { rt.bubble("It wants a coin. I want a coin. We have that in common.", L, 2.8); return; }
    S.chips = (S.chips || 0) + 1; saveSoon(); tone(700, 0.05, "square", 0.08); tone(500, 0.07, "square", 0.08, 0, 0.12); await rt.wait(0.7); if (rt.disposed) return;
    if (h01("chips" + S.chips) < 0.5) { d.stuck = true; rt.bubble(pick(T.chipsNo), L, 3); emit("subway:chips", { got: false }); } else { noise(0.08, 0.2, 700); rt.bubble(pick(T.chipsYes), L, 3); eat(rt); }
}
function eat(rt) { emit("subway:chips", { got: true }); const o = rt.lulu.obj.position; rt.burst({ x: o.x, y: 1.2, z: o.z }, ["#FDD835", "#FFB300"], 8, 1.4, 0.035); try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: 5, from: "the chips machine", quiet: true }); } catch (e) { /* no perks */ } }
