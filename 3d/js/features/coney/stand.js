// features/coney/stand.js — 🌭 BUN INTENDED, the kosher hot dog stand on the boards (ci/coney), and the food in her hand. Built
// on its plot through ctx.coney.addAttraction (the same plug the rides use). Frieda takes the order (say / choose), makes it
// (turns to the grill, back, hands it over), and it's really in Lulu's hand: she walks with it and eats it bite by bite; the
// last bite is what does something (perks). The gulls know (gulls.js) — a stolen one is replaced on the house.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { keep } from "../../core/kept.js";
import { tone } from "../interiors/fx.js";
import { Parts, mats, glow, nightK, Boards } from "./kit.js";
import { C, addPiece, winter, hour, shut } from "./index.js";
import { STAND } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = s => new Promise(r => { const t0 = ctx.time, w0 = performance.now(); const f = () => (ctx.time - t0 >= s || performance.now() - w0 > s * 4000 ? r() : setTimeout(f, 40)); f(); });
export const FOOD = { kind: null, gull: false, bites: 0, t: 0, obj: null, robbed: 0 };
const K = { M: null, B: null, who: null, shutter: null, busy: false, kit: null, sizzle: 0, smoke: null, t: 0 };
const openNow = () => { const h = hour(); return !shut() && (C.force.open || (h >= STAND.open[0] && h < STAND.open[1])); };
const lulu = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F && F.lulu; };

// ── the food ──
/** What the other players see in her hand (houseitems' own `hi` field: no message of its own). */
const show = kind => { try { if (ctx.houseitems && ctx.houseitems.lend) ctx.houseitems.lend(kind ? "coney_" + kind : null); } catch (e) { /* */ } };
on("boot", () => { if (ctx.houseitems && ctx.houseitems.addHeld) for (const k of Object.keys(STAND.menu)) ctx.houseitems.addHeld("coney_" + k, () => model(k)); });
// (one shape a kind for good: hers, a gull's, every friend's hand share it)
const SHAPE = new Map(); let FMAT = null;
function model(kind) { let m = SHAPE.get(kind); if (!m) { m = shape(kind); m.traverse(o => { if (o.isMesh) keep(o.geometry, "shared"); }); SHAPE.set(kind, m); } return m.clone(); }
function shape(kind) {
    const g = new THREE.Group(), P = new Parts();
    if (kind === "frank") { P.box(0.075, 0.045, 0.24, 0, 0, 0, "#D9A05B"); P.box(0.02, 0.05, 0.24, -0.035, 0.025, 0, "#E8B46E"); P.box(0.02, 0.05, 0.24, 0.035, 0.025, 0, "#E8B46E"); P.cyl(0.022, 0.022, 0.29, 0, 0.04, 0, "#A63A24", 7, { rx: Math.PI / 2 }); for (let k = 0; k < 6; k++) P.box(0.02, 0.012, 0.03, k % 2 ? 0.01 : -0.01, 0.066, -0.1 + k * 0.04, "#FFC928"); P.box(0.11, 0.02, 0.2, 0, -0.025, 0, "#FFFFFF"); }
    else if (kind === "knish") { P.box(0.16, 0.07, 0.16, 0, 0, 0, "#D8953F"); P.box(0.13, 0.02, 0.13, 0, 0.04, 0, "#E9B25E"); P.box(0.19, 0.012, 0.19, 0, -0.04, 0, "#FFFFFF"); }
    else { P.cyl(0.05, 0.038, 0.15, 0, 0, 0, kind === "hot" ? "#C62828" : "#FFF59D", 10); P.cyl(0.053, 0.053, 0.015, 0, 0.08, 0, "#FFFFFF", 10); if (kind === "cold") P.cyl(0.006, 0.006, 0.14, 0.015, 0.13, 0, "#E53935", 5); }
    P.build(g, { solid: FMAT || (FMAT = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), "shared")) });
    g.traverse(o => { if (o.isMesh) { o.matrixAutoUpdate = true; o.castShadow = false; } }); g.name = "Coney_food"; g.scale.setScalar(1.35);
    return g;
}
function give(kind) {
    drop();
    const m = STAND.menu[kind];
    Object.assign(FOOD, { kind, gull: !!m.gull, bites: m.bites, t: STAND.bite * 1.6, obj: model(kind) });
    if (C.root) C.root.add(FOOD.obj);
    show(kind);
    emit("coney:food", { kind });
}
function drop() { if (FOOD.obj) FOOD.obj.removeFromParent(); show(null); Object.assign(FOOD, { kind: null, gull: false, obj: null, bites: 0 }); }
/** It's gone from her hand (a gull) → the food's model, now the thief's to carry. */
export function lose() { const o = FOOD.obj; show(null); FOOD.robbed++; Object.assign(FOOD, { kind: null, gull: false, obj: null, bites: 0 }); return o; }
function eatTick(dt, p) {
    const L = lulu(); if (!FOOD.kind || !FOOD.obj) return;
    if (!L || !p) { FOOD.obj.visible = false; return; }
    const h = L.obj.rotation.y, up = FOOD.t < 0.45 ? Math.sin((0.45 - FOOD.t) / 0.45 * Math.PI) : 0, s = Math.sin(h), c = Math.cos(h), side = -0.2 + up * 0.17, fw = 0.3 - up * 0.04;
    FOOD.obj.visible = L.obj.visible;
    FOOD.obj.position.set(p.x + s * fw + c * side, L.obj.position.y + 0.86 + up * 0.42, p.z + c * fw - s * side); FOOD.obj.rotation.set(0, h + 0.5, 0);
    if (ctx.state !== "footRun" || ctx.dialogOpen) return;
    FOOD.t -= dt;
    if (FOOD.t > 0) return;
    if (L.act) { try { L.act("eat"); } catch (e) { /* */ } }
    FOOD.bites--; FOOD.t = STAND.bite; FOOD.obj.scale.z = 1.35 * (0.3 + 0.7 * FOOD.bites / STAND.menu[FOOD.kind].bites);
    tone(240, 0.06, "square", 0.03, 150);
    if (FOOD.bites === 2) ctx.foot.say(L.obj, pick(STAND.lulu[FOOD.kind]), 2.4);
    if (FOOD.bites > 0) return;
    const m = STAND.menu[FOOD.kind], kind = FOOD.kind; drop();
    if (ctx.perks && ctx.perks.give) ctx.perks.give(m.boost, { mins: m.mins, from: "the hot dog stand" });
    emit("coney:ate", { kind }); emit("stat", { id: "coneyEats", n: 1 });
}

// ── the order ──
async function order(kit) {
    if (K.busy || !K.who) return;
    const who = STAND.owner, o = { emoji: "🌭", color: "#C62828", person: K.who };
    if (FOOD.kind) { K.busy = true; try { await say(who, pick(STAND.busy), o); } finally { K.busy = false; } return; }
    K.busy = true;
    try {
        if (FOOD.robbed) { FOOD.robbed = 0; await say(who, pick(STAND.robbed), o); await cook("frank", kit); give("frank"); return; }
        const keys = ["frank", "knish", winter() ? "hot" : "cold"], M = STAND.menu;
        const i = await choose(who, pick(STAND.hello), keys.map(k => `${M[k].name} · ${M[k].price} 💰`).concat("Not now"), o);
        const k = keys[i]; if (!k) { if (i === keys.length) await say(who, pick(STAND.no), o); return; }
        if (!wallet.spend(M[k].price)) { await say(who, pick(STAND.broke), o); return; }
        H.setCoins(wallet.coins);
        await cook(k, kit); give(k);
        await say(who, pick(STAND.serve[k]), o);
    } finally { K.busy = false; }
}
async function cook(k, kit) {
    K.cook = 1; K.sizzle = 1; for (let i = 0; i < 5; i++) setTimeout(() => tone(3000 + Math.random() * 1500, 0.09, "sawtooth", 0.008), i * 110);
    await wait(1.1); K.cook = 0; if (K.who && K.who.act) { try { K.who.act("give"); } catch (e) { /* no such gesture */ } } await wait(0.45);
}

function* build(group, plot, kit) {          // (a yield every few ms of work: index.js › pieces)
    const M = K.M = mats(), P = new Parts(); K.kit = kit; K.t = 0;
    const Bd = K.B = new Boards({
        name: { bg: "#C62828", lines: [STAND.name], fg: "#FFF3D6", border: "#FFD54F" }, sub: { bg: "#FFF3D6", lines: [STAND.sub.toUpperCase()], fg: "#C62828" },
        menu: { bg: "#263238", lines: ["FRANK 7 · KNISH 5", winter() ? "HOT CIDER 4 · SMELLING: FREE" : "LEMONADE 4 · SMELLING: FREE"], fg: ["#FFE082", "#FFFFFF"], border: "#8D6E63" },
        count: { bg: "#FFD54F", lines: ["OVER 4,000,012 SOLD", "(and 6,204 stolen)"], fg: ["#B71C1C", "#5D4037"], border: "#B71C1C" },
        shut: { bg: "#ECEFF1", lines: ["CLOSED", "even the gulls went home"], fg: ["#37474F", "#607D8B"] },
    });
    yield;
    // the kitchen behind (a white tiled box), the counter under a striped awning, the great frank on the roof
    P.box(15, 3.6, 7.4, 0, 1.8, -2.6, "#FFF6E3"); P.box(15.4, 0.4, 7.8, 0, 3.7, -2.6, "#C62828"); P.box(15.1, 0.7, 7.5, 0, 0.35, -2.6, "#C62828");
    P.box(12.4, 2.1, 0.5, 0, 2.15, 1.0, "#3A2A20"); P.box(12.2, 1.9, 0.1, 0, 2.15, 1.26, "#FFE9BE", { look: "bulb" });
    P.box(13.4, 1.06, 0.8, 0, 0.53, 3.4, "#C62828"); for (let k = 0; k < 17; k++) P.box(0.36, 0.8, 0.02, -6.4 + k * 0.8, 0.52, 3.82, k % 2 ? "#FFFFFF" : "#FFD54F"); P.box(13.8, 0.1, 1.1, 0, 1.1, 3.4, "#ECEFF1", { look: "shiny" });
    for (const s of [-1, 1]) { P.box(0.8, 1.06, 2.6, s * 6.6, 0.53, 2.2, "#B71C1C"); P.cyl(0.08, 0.08, 3.5, s * 7.1, 1.75, 5.4, "#ECEFF1", 7); kit.solid(s * 7.1, 5.4, 0.2, "post"); }
    for (let k = 0; k < 16; k++) { const g = new THREE.BoxGeometry(0.95, 0.07, 5.1); g.rotateX(0.16); g.translate(-7.1 + k * 0.947, 3.45, 3.6); P.add(g, k % 2 ? "#FFFFFF" : "#D32F2F"); P.box(0.94, 0.34, 0.05, -7.1 + k * 0.947, 2.9, 6.12, k % 2 ? "#FFFFFF" : "#D32F2F"); }
    // on the counter + behind: the grill with franks, mustard + ketchup, napkins, the soda fountain
    P.box(2.6, 0.9, 0.8, -2.4, 0.45, 1.7, "#90A4AE", { look: "shiny" }); P.box(2.5, 0.06, 0.7, -2.4, 0.93, 1.7, "#37474F"); for (let k = 0; k < 8; k++) P.cyl(0.045, 0.045, 0.5, -3.4 + k * 0.29, 1.0, 1.7, k % 3 ? "#A63A24" : "#8C2F1C", 6, { rx: Math.PI / 2 });
    for (const [x, c] of [[1.6, "#FFC107"], [1.85, "#D32F2F"], [4.8, "#FFC107"]]) { P.cyl(0.07, 0.07, 0.24, x, 1.27, 3.5, c, 8); P.cone(0.05, 0.12, x, 1.45, 3.5, c, 7); } P.box(0.3, 0.22, 0.22, 2.4, 1.26, 3.45, "#B0BEC5", { look: "shiny" }); P.box(1.2, 0.9, 0.5, 4.2, 1.6, 3.2, "#1565C0"); P.box(1.0, 0.3, 0.05, 4.2, 1.8, 3.47, "#FFF8E1");
    { const q = new THREE.CapsuleGeometry(0.62, 6.4, 5, 12); q.rotateZ(Math.PI / 2); q.translate(0, 5.75, -1.2); P.add(q, "#B23A22"); for (const s of [-1, 1]) { const b = new THREE.CapsuleGeometry(0.62, 5.6, 5, 12); b.rotateZ(Math.PI / 2); b.scale(1, 0.95, 1); b.translate(0, 5.3, -1.2 + s * 0.62); P.add(b, "#E0A458"); } for (let k = 0; k < 15; k++) P.box(0.42, 0.16, 0.2, -3 + k * 0.43, 6.38, -1.2 + (k % 2 ? 0.16 : -0.16), "#FFCA28", { ry: k % 2 ? 0.6 : -0.6 }); for (const s of [-2.6, 2.6]) P.box(0.2, 1.1, 0.2, s, 4.4, -1.2, "#ECEFF1"); }
    Bd.add("name", 8.8, 1.5, 0, 4.65, 1.5, 0); P.box(9.1, 1.75, 0.2, 0, 4.65, 1.38, "#8E1B1B"); for (let k = 0; k <= 22; k++) for (const y of [3.8, 5.5]) P.sphere(0.075, -4.5 + k * 0.41, y, 1.52, k % 2 ? "#FFE082" : "#FFFFFF", { look: "bulb", seg: 5 });
    Bd.add("sub", 5.6, 0.42, 0, 3.0, 6.16, 0); Bd.add("menu", 4.2, 1.05, -3.6, 2.4, 1.33, 0); Bd.add("count", 3.4, 0.85, 3.6, 2.45, 1.33, 0);
    yield;
    // two high tables to stand at
    for (const x of [-4.6, 4.6]) { P.cyl(0.5, 0.5, 0.06, x, 1.06, 8.6 - 1.2, "#FFFFFF", 14); P.cyl(0.05, 0.05, 1.04, x, 0.52, 7.4, "#78909C", 7); P.cyl(0.32, 0.36, 0.05, x, 0.03, 7.4, "#455A64", 10); kit.solid(x, 7.4, 0.5, "table"); }
    yield; P.build(group, M); yield; Bd.build(group); glow(M);
    for (let x = -6.6; x <= 6.7; x += 0.95) kit.solid(x, 3.4, 0.62, "counter");
    for (const s of [-1, 1]) for (const z of [1.5, 2.45]) kit.solid(s * 6.8, z, 0.62, "counter");          // (…and its two sides: she walked in between them and stood in the grill)
    for (let z = -6; z <= 1; z += 1.2) for (const s of [-1, 1]) kit.solid(s * 7.2, z, 0.7, "wall", true); for (let x = -7; x <= 7; x += 1.2) kit.solid(x, -6, 0.7, "wall", true);
    yield;
    // the shutter: slats that come down in front of the counter (Shabbos, Yom Tov, the small hours)
    const S = new Parts(); for (let k = 0; k < 9; k++) S.box(13.6, 0.22, 0.06, 0, 1.25 + k * 0.23, 3.95, k % 2 ? "#B0BEC5" : "#CFD8DC"); K.shutter = new THREE.Group(); S.build(K.shutter, M); K.shutter.position.y = 2.2; group.add(K.shutter);
    const SB = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), Bd.mat), [u0, v0, u1, v1] = Bd.cells.shut, uv = SB.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0); SB.position.set(0, 2.1, 4.0); K.shutter.add(SB); K.down = 0;
    yield;
    // Frieda
    try { K.who = spawnPerson("npcWoman", { colors: { Top: "#FFFFFF", Bottom: "#263238", Hair: "#B23A1E" }, role: "clerk" }); K.who.obj.position.set(0, 0.12, 2.35); K.who.obj.userData.coney = "frieda"; group.add(K.who.obj);
        const A = new Parts(); A.box(0.36, 0.5, 0.03, 0, 0.98, 0.17, "#C62828"); A.box(0.3, 0.14, 0.26, 0, 1.76, 0, "#FFFFFF"); A.build(K.who.obj, M); } catch (e) { console.warn("[coney] Frieda", e); }
}
function update(dt, t, kit) {
    K.t += dt;
    const op = openNow(), k = nightK();
    glow(K.M); K.B.night(k);
    K.down += ((op ? 0 : 1) - K.down) * Math.min(1, dt * 2.5); K.shutter.position.y = 2.2 * (1 - K.down); K.shutter.visible = K.down > 0.03;
    if (!K.who) return;
    K.who.obj.visible = K.down < 0.9 && (kit.tier !== "low" || kit.dist < 45);
    if (kit.dist > 45 || !K.who.obj.visible) return;
    const her = kit.her(), O = K.who.obj, near = her && Math.hypot(her.x, her.z - 5) < 7;
    // (she keeps busy: along the grill and back; someone near — she turns to them; an order — to the grill)
    const tx = K.cook ? -2.2 : near ? Math.max(-3.5, Math.min(3.5, her.x)) : Math.sin(K.t * 0.22) * 3, dx = tx - O.position.x, mv = Math.abs(dx) > 0.25 && !K.busy || K.cook && Math.abs(dx) > 0.2;
    if (mv) O.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * (K.cook ? 2.6 : 0.9));
    const want = K.cook ? Math.PI : mv && !near ? Math.sign(dx) * Math.PI / 2 : near ? Math.atan2(her.x - O.position.x, her.z - O.position.z) : Math.sin(K.t * 0.5) > 0.2 ? 0 : Math.PI;
    let d = want - O.rotation.y; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; O.rotation.y += d * Math.min(1, dt * 6);
    K.who.update(dt, { walk: mv ? 1 : 0, talk: K.busy && ctx.dialogOpen });
}
ctx.coney.addAttraction({ id: "hotdogs", plot: "hotdogs", models: ["npcWoman"], build, update,
    actions: [{ id: "order", x: 0, z: 4.9, r: 3.4, label: () => (!openNow() ? "🌭 KNOCK ON THE SHUTTER" : FOOD.robbed && !FOOD.kind ? "🌭 TELL FRIEDA ABOUT THE GULL" : "🌭 ORDER FROM FRIEDA"), can: () => !shut() && !K.busy, act: kit => { if (!openNow()) { tone(120, 0.1, "square", 0.12, 70); const o = ctx.foot && ctx.foot.obj; if (o) ctx.foot.say(o, STAND.early, 3, { own: true }); return; } order(kit).catch(e => console.error("[coney] order", e)); } }],
    dispose() { if (K.who && K.who.dispose) K.who.dispose(); Object.assign(K, { M: null, B: null, who: null, shutter: null, busy: false, kit: null, cook: 0 }); } });
addPiece("food", () => ({ tick(dt, t, p) { eatTick(dt, p); }, dispose: drop }));
Object.assign(ctx.coney.debug, { food: FOOD, stand: K, give, order });
