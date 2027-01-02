// features/fivemin/east.js — 5.2 EAST 15TH (state "smEast"; chapter 5, docs/next/five/trail.md). The names of its questions and deeds begin with ea….
// What Mirel does every night, in quick pictures: eight doors, a coin before each, a note higher each time, a little quicker each time. Then the street of 1.2 (dish.js), at half past four in the morning: the ninth, over her sleeve, up on Bubbe's step.
// Mirel's hand goes up to the door, and stays there, and comes down. ✋ Lulu rings the cart: nothing lights up in there, and she comes back sooner.
import { steady } from "./steady.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as D from "./dish.js";
import * as P from "./props.js";
import * as stage from "./stage.js";
import { fetchHome } from "./ears.js";
import { PUSH } from "./push.js";
import { makeCart, cartReady } from "./cart.js";
import { promptAt } from "./night.js";
import { Gold } from "./sheet.js";
import { slippers } from "./slippers.js";
import { teach } from "./row.js";
import { HIGH, ringing } from "./coinnotes.js";
import { film } from "./uptown.js";
import { Eye, Clock, wrap, tau, handsOn } from "./trailkit.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, _v = new THREE.Vector3();
/** The set's metres (dish.js). lane: where the cart goes · doors: where the first of the eight is, and how far to the next; wide, front: a house, and where it stands (x) · secs: so long each picture · goes: how fast they walk
 *  way: over the grass and up on her porch (high): comein.js, the end of chapter 6, walks along it · stops: the cart, before her house · step: where the ninth lies, and how high; there: she stands at it · door: she stands at that · porch, high: from here on she's up on it · up: how long her hand stays there; rings: so long after the cart rang (s) */
export const EA = { lane: -1.15, doors: [84, 4.2], wide: 4.2, front: -5.7, secs: [2.0, 1.15, 1.05, 0.95, 0.9, 0.85, 0.8, 1.1], goes: 1.3, turn: 1.8, stops: 51.6, step: [-3.72, 0.40, 53.02], there: [-3.55, 52.38], door: [-9.52, 52.82], way: [[-4.4, 51.5], [-6.0, 50.9], [-7.4, 51.3], [-9.5, 52.0]], porch: -6.55, high: 0.36, up: 5.5, rings: 1.3 };
let N = null; export const now = () => N;
export const need = () => { fetchHome(); return Promise.all([D.need(), FOLK.ready("lulu", "mirel"), X.load("write"), X.load("push"), cartReady()]); };
/** EIGHT FRONT DOORS, one next to the other: brick, a stoop, a door of its own colour, and beside it what lives there: a scooter, a plant, boots, a broom, milk. One shape. */
const HOUSES = [["#7d4a3a", "#2f5f86"], ["#a08a6c", "#7a2f2c"], ["#6b5148", "#2f6b4a"], ["#8c6a52", "#c08a2e"], ["#74584c", "#3a3f66"], ["#9a7f66", "#6a3a5a"], ["#7a4f40", "#e0d8c4"], ["#8f755c", "#2b6f78"]];
function fronts(sc) {
    { const m = new THREE.Matrix4(), a = EA.doors[0] - 9, b = EA.doors[0] + 8 * EA.doors[1] + 6; sc.traverse(I => { if (I.isInstancedMesh) for (let i = 0; i < I.count; i++) { I.getMatrixAt(i, m); const x = m.elements[12], z = m.elements[14]; if (x < -4.5 && x > -22 && z > a && z < b) { I.setMatrixAt(i, m.makeScale(0, 0, 0)); I.instanceMatrix.needsUpdate = true; } } }); }          // (what stands there by day: the row takes its place)
    const L = [], B = (w, h, d, x, y, z, c) => L.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), c]), C = (r, h, x, y, z, c, q = r) => L.push([new THREE.CylinderGeometry(r, q, h, 12).translate(x, y, z), c]), S = (r, x, y, z, c) => L.push([new THREE.IcosahedronGeometry(r, 1).translate(x, y, z), c]), X0 = EA.front;
    HOUSES.forEach(([wall, door], i) => {
        const z = EA.doors[0] + i * EA.doors[1], f = i % 3 === 1 ? 1.15 : -1.15, up = 0.12 + 0.17 * (2 + i % 2), W = EA.wide; B(0.5, 4.6, W - 0.04, X0 - 0.25, 2.4, z, wall); for (let k = 0; k < 6; k++) B(0.02, 0.03, W - 0.1, X0 + 0.005, 0.6 + k * 0.7, z, "#5c4a40"); B(0.34, 0.24, W, X0 - 0.05, 4.62, z, "#c9bda6"); B(0.12, 0.42, W - 0.04, X0 + 0.02, 0.33, z, "#5a5048");
        const n = 2 + i % 2; for (let k = 0; k < n; k++) B(0.36 * (n - k) + 0.7, 0.17, 1.5 - k * 0.06, X0 + (0.36 * (n - k) + 0.7) / 2, 0.12 + 0.085 + k * 0.17, z, k % 2 ? "#a59a89" : "#978c7c"); for (const q of [-0.72, 0.72]) { B(0.04, 0.72, 0.04, X0 + 0.72, up + 0.36, z + q, "#20242c"); B(0.75, 0.04, 0.04, X0 + 0.36, up + 0.72, z + q, "#20242c"); }
        B(0.10, 2.32, 1.26, X0 + 0.02, up + 1.16, z, "#e6dcc8"); B(0.06, 2.08, 0.98, X0 + 0.07, up + 1.05, z, door); for (const [y, h] of [[0.55, 0.62], [1.42, 0.78]]) for (const q of [-0.21, 0.21]) B(0.03, h, 0.30, X0 + 0.105, up + y, z + q, i === 6 ? "#c8bfa9" : "#1d2229"); S(0.035, X0 + 0.14, up + 1.0, z + 0.38, "#d9b25a"); B(0.02, 0.05, 0.34, X0 + 0.11, up + 0.92, z, "#cdb57a"); B(0.6, 0.02, 0.8, X0 + 0.42, up + 0.012, z, ["#6a4a34", "#3d4a58", "#7a3b36"][i % 3]);
        B(0.08, 1.26, 1.18, X0 + 0.02, 2.0, z + f * 1.27, "#d9cfbb"); B(0.04, 1.1, 1.02, X0 + 0.06, 2.0, z + f * 1.27, "#10151f"); B(0.05, 1.1, 0.04, X0 + 0.07, 2.0, z + f * 1.27, "#d9cfbb"); B(0.22, 0.07, 1.3, X0 + 0.08, 1.36, z + f * 1.27, "#d9cfbb");
        const x = X0 + 0.34, w = z + (f > 0 ? -1.12 : 1.12), y = 0.12; if (i === 0) { B(0.10, 0.03, 0.52, x, y + 0.08, w, "#d8506e"); B(0.03, 0.66, 0.03, x, y + 0.40, w + 0.24, "#c9cfd6"); B(0.34, 0.03, 0.03, x, y + 0.72, w + 0.24, "#20242c"); C(0.06, 0.03, x, y + 0.06, w - 0.22, "#20242c"); } else if (i === 1) { C(0.17, 0.28, x, y + 0.14, w, "#b5653f", 0.12); for (let k = 0; k < 6; k++) S(0.13, x + 0.09 * Math.sin(k * 2.1), y + 0.40 + 0.06 * (k % 3), w + 0.10 * Math.cos(k * 2.1), ["#4f7a3c", "#628f49"][k % 2]); } else if (i === 2) for (const q of [-0.09, 0.09]) { B(0.12, 0.26, 0.11, x - 0.03, y + 0.15, w + q, "#e2b93a"); B(0.24, 0.09, 0.11, x + 0.03, y + 0.05, w + q, "#e2b93a"); }
        else if (i === 3) { C(0.015, 1.25, x - 0.2, y + 0.72, w, "#a9773f"); B(0.10, 0.20, 0.30, x - 0.2, y + 0.11, w, "#d8b45c"); } else if (i === 4) { B(0.30, 0.26, 0.42, x, y + 0.13, w, "#3a6fb0"); for (const q of [-0.11, 0.11]) C(0.045, 0.24, x, y + 0.34, w + q, "#f3f3ee"); } else if (i === 5) { S(0.17, x, y + 0.17, w, "#d8702a"); } else if (i === 6) { B(0.40, 0.34, 0.60, x, y + 0.42, w, "#3d5f8a"); B(0.36, 0.30, 0.24, x, y + 0.68, w - 0.18, "#33527a"); for (const q of [-0.2, 0.2]) C(0.10, 0.05, x, y + 0.10, w + q, "#20242c"); } else { C(0.03, 0.72, x - 0.12, y + 0.36, w, "#8a2f3a", 0.05); B(0.30, 0.10, 0.20, x + 0.05, y + 0.05, w - 0.2, "#e9e2d2"); }
    }); const m = P.fuse(L, { roughness: 0.9 }); m.name = "smEightDoors"; m.castShadow = false; return m;
}
export function enter() {
    HUD.prompt(""); const S = D.makePlace({ again: true, home: true, night: true, lamp: 0, blind: 1 }), sc = S.set.scene, L = FOLK.lulu(), M = FOLK.mirel(), cart = makeCart({ turn: EA.turn }), root = new THREE.Group(); sc.add(root); S.update(0, 0, 50); S.snd.stop(); S.set.scene.traverse(o => { if (o.name === "StillUp") o.visible = false; }); S.set.hemi.intensity = 1.9; S.set.sun.intensity = 0.75; S.car.visible = false; teach(L, M);
    const gold = new Gold(40, (u, v, o) => o.set(u, Math.hypot(u - EA.step[0], v - EA.step[2]) < 0.3 ? EA.step[1] : 0.012, v)); gold.U.uSize.value = 0.42; root.add(gold.obj, cart.obj, L.obj, M.obj); M.wear({ coat: true, bag: true }); const glow = new THREE.PointLight("#ffb54a", 5, 5.5, 1.6), moon = new THREE.PointLight("#9db8ff", 0, 6, 1.4), row = fronts(sc), lamp = new THREE.PointLight("#ffd9a0", 9, 9, 1.2); glow.position.set(0, 1.35, 0.1); cart.obj.add(glow); moon.position.set(-10.9, 2.2, 50.6); root.add(row, lamp); sc.add(moon); cart.level(1);
    const one = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.025, 16), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.4 })); one.visible = false; root.add(one);
    N = { S, L, M, cart, gold, root, moon, glow, row, lamp, one, V: X.mouth(), shoes: slippers(L), clock: new Clock(), t: 0, phase: "doors", at: 0, z: EA.doors[0] - 1.1, v: EA.goes, deeds: 0, sq: 0, mx: -2.6, mz: EA.doors[0] - 0.6, mh: 0 }; cart.on = (w, k) => { if (w === "squeak" && N) N.V.play("pulley", { take: 1 + N.sq++ % 3, rate: 1.8, vol: 0.14, hz: 5200 }); }; L.pose("walk", 0); M.pose("walk", 0);
    N.eye = new Eye(SHOTS, () => ({ x: 0, z: N.phase === "doors" ? EA.doors[0] + N.at * EA.doors[1] : 0, h: 0 }), (x, z) => [x, z]); door(0); stands(); film(true); A.setMusic(null); steady(sc, 8); setState("smEast");
}
registerState("smEast", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); const n = N; N = null; n.clock.off = true; film(false); n.V.stop(0.6); n.cart.dispose(); if (n.gold.dispose) n.gold.dispose(); if (n.held) n.held.removeFromParent(); for (const m of [n.row, n.one]) { m.geometry.dispose(); m.material.dispose(); } for (const k in n.shoes) n.shoes[k].traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const p of [n.L, n.M]) { p.hand = p.hand2 = null; p.obj.removeFromParent(); if (p.own) p.own.dispose(); } n.S.dispose(); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "smEast", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.asks) });

// ── pictures: t upright, w sideways. d…: from the middle of a door on (z) ──
export const SHOTS = {
    dA: { t: [[2.9, 1.55, 1.9], [-3.1, 1.32, -0.25], 58], w: [[2.0, 1.35, 1.7], [-3.6, 1.25, -0.5], 46] },
    dB: { t: [[-0.35, 0.34, 1.75], [-3.6, 1.18, -0.35], 66], w: [[-0.15, 0.36, 1.6], [-3.8, 0.95, -0.25], 50] },
    dC: { t: [[-5.25, 1.72, 0.10], [-2.20, 0.95, -0.28], 72], w: [[-4.85, 1.62, 0.5], [-1.6, 0.92, -0.15], 52] },
    dD: { t: [[0.55, 2.55, -1.75], [-3.6, 0.80, 0.45], 60], w: [[0.55, 2.1, -1.7], [-4.0, 0.85, 0.35], 48] },
    both: { t: [[2.0, 1.58, 53.3], [-1.70, 0.93, 51.22], 60], w: [[1.5, 1.42, 53.3], [-1.75, 1.10, 51.2], 39] },
    ninth: { t: [[-0.10, 1.62, 53.55], [-1.95, 0.90, 51.75], 44], w: [[0.05, 1.50, 53.6], [-1.80, 1.00, 51.75], 36] },
    step: { t: [[-2.55, 1.50, 55.00], [-3.50, 0.80, 52.45], 50], w: [[-2.45, 1.40, 54.75], [-3.36, 0.86, 52.45], 40] },
    walk: { t: [[2.9, 2.1, 43.4], [-2.35, 1.20, 49.44], 62], w: [[1.6, 2.0, 45.6], [-4.9, 1.15, 51.9], 44] },
    hand: { t: [[-11.55, 1.52, 51.95], [-9.62, 1.22, 52.95], 46], w: [[-11.70, 1.45, 52.00], [-9.75, 1.28, 52.95], 36], to: { t: [[-11.25, 1.50, 52.12], [-9.62, 1.25, 52.95], 44], w: [[-11.45, 1.44, 52.12], [-9.75, 1.30, 52.95], 34] }, sec: 9 },
    her: { t: [[-2.52, 1.46, 49.80], [-2.38, 1.03, 52.0], 39], w: [[-2.62, 1.42, 49.95], [-2.12, 1.10, 52.0], 34] },
    lulu: { t: [[-0.55, 1.66, 53.75], [-1.16, 1.10, 50.65], 38], w: [[-0.45, 1.58, 53.6], [-1.32, 1.23, 50.65], 33] },
};
const shot = (n, sec = 0) => N.eye.aim(n, sec), coin = (m, vol) => N.V.play("coin", { ...ringing(m), vol }), WAY = ["dA", "dB", "dC", "dD", "dB", "dA", "dC", "dB"];
/** Looked at from the houses they have the street lamps behind them: a little light from where one looks. [x, y, z, how much]; d…: from the middle of a door on (z) */
const FILL = { dC: [-5.0, 2.1, 0.6, 3.2], step: [-2.3, 1.7, 54.6, 2.6], hand: [-11.3, 2.0, 51.5, 4.5] };
/** They're before the i-th door, and one falls out. */
function door(i) {
    const z = EA.doors[0] + i * EA.doors[1]; N.at = i; N.z = z - 1.05; N.mx = -2.75; N.mz = z - 0.75; N.mh = 0; N.lamp.position.set(-1.9, 3.1, z + 0.6); shot(WAY[i]); N.M.look(new THREE.Vector3(EA.front, 1.35, z)); const x = EA.lane - 0.55, to = z + 0.15; N.cart.flap(true);
    void N.clock.over(0.30, k => { const o = N.one; o.visible = k < 1; o.position.set(lerp(EA.lane - 0.1, x, k), lerp(0.62, 0.03, k * k), lerp(z - 0.2, to, k)); o.rotation.set(k * 9, 0, k * 5); }).then(() => { if (!N) return; N.gold.add(x, to); coin(HIGH(i), 0.7); if (i === 7) coin(HIGH(7) - 12, 0.3); N.cart.flap(false); });
}
/** Mirel goes there by herself: { way: [[x, z], …], v, to: [x, z] she looks at then } */
const goes = (way, to, v = 1.25) => new Promise(res => { N.go = { way: way.slice(), to, v, res }; }), put = (x, z, to) => { N.go = null; N.mx = x; N.mz = z; N.mh = Math.atan2(to[0] - x, to[1] - z); N.my = null; };
function hers(dt, talks) {
    const M = N.M, o = M.obj, g = N.go; let v = 0; if (N.phase === "doors") { v = EA.goes; N.mz += v * dt; } else if (g) { const w = g.way[0]; if (w) { const dx = w[0] - N.mx, dz = w[1] - N.mz, d = Math.hypot(dx, dz), s = Math.min(d, g.v * dt); if (d > 1e-3) { N.mx += dx / d * s; N.mz += dz / d * s; N.mh += wrap(Math.atan2(dx, dz) - N.mh) * tau(dt, 7); } if (d < 0.05) g.way.shift(); v = g.v; } else { const e = wrap(Math.atan2(g.to[0] - N.mx, g.to[1] - N.mz) - N.mh); N.mh += e * tau(dt, 7); if (Math.abs(e) < 0.1) { N.go = null; g.res(); } } }
    const y = N.mx < EA.porch ? EA.high : N.mx < -3.0 ? 0.12 : 0.02; N.my = N.my == null ? y : N.my + (y - N.my) * tau(dt, 9); if ((v > 0) !== N.walks) { N.walks = v > 0; if (N.walks) M.pose("walk", 0.25); else if (!N.pose) M.pose("stand", 0.3); } o.position.set(N.mx, N.my, N.mz); o.rotation.set(0, N.mh, 0); if (N.reach) M.hand = { ...N.reach, w: 1, left: false, g: 0.7 }; else M.hand = null; M.update(dt, { walk: v, talk: talks === "mirel" });
}
/** Lulu, and the cart under her hands. */
function stands() { const o = N.cart.obj; o.position.set(EA.lane, 0.02, N.z); o.rotation.y = 0; o.updateWorldMatrix(true, true); N.L.obj.position.set(EA.lane, 0.02, N.z - PUSH.behind); N.L.obj.rotation.set(0, 0, 0); handsOn(N.L, N.cart); }
const pose = (p, t = 0.35) => { N.pose = p !== "stand"; N.M.pose(p, t); };
/** The ninth, between two fingers. */
function held() { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.011, 18), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.45 })); q.rotation.set(1.4, 0, 0.2); q.position.set(0, -0.055, 0.03); N.M.socket("handR").add(q); return q; }

export const COND = {};
export const ACT = {
    eashot: (n, sec = 0) => { if (N) shot(n, sec); },
    /** Eight doors, a coin before each. */
    eadoors: async () => { const n = N; for (let i = 0; i < 8; i++) { if (i) door(i); await N.clock.wait(EA.secs[i]); if (N !== n) return; } N.phase = "hold"; N.v = 0; N.z = EA.stops; N.lamp.intensity = 0; N.glow.intensity = 2.6; N.L.pose("stand", 0); put(-2.1, 51.35, [-1.2, 51.6]); N.M.look(null); pose("stand", 0); },
    /** Out of the cart, over her sleeve; and down on the step. */
    eaninth: async () => {
        const n = N, w = s => N.clock.wait(s); shot("ninth"); void goes([[-1.98, 51.75]], [-1.2, 51.6]); await w(0.35); if (N !== n) return; pose("point", 0.25); N.reach = { x: -1.32, y: 0.98, z: 51.72 }; await w(0.45); if (N !== n) return; N.held = held(); coin(HIGH(8), 0.5); N.cart.jolt(0.12, 0); N.reach = null; pose("polish", 0.3); await w(1.7); if (N !== n) return;
        shot("step"); put(...EA.there, [EA.step[0], EA.step[2] + 0.3]); pose("bow", 0.55); N.reach = { x: EA.step[0] + 0.05, y: EA.step[1] + 0.08, z: EA.step[2] - 0.05 }; await w(0.75); if (N !== n) return; if (N.held) { N.held.removeFromParent(); N.held = null; } N.gold.add(EA.step[0], EA.step[2]); coin(HIGH(8), 0.75); coin(HIGH(8) - 12, 0.25); N.reach = null; await w(0.35); if (N !== n) return; pose("stand", 0.6); await w(0.85);
    },
    /** Up the steps. Her hand goes up, and stays there, and comes down. */
    eaup: async () => {
        const n = N, w = s => N.clock.wait(s); shot("walk"); put(-7.2, 51.15, [-9.5, 52]); await goes([[-8.2, 51.5], [-9.5, 52.0], EA.door], [EA.door[0], 60], 1.5); if (N !== n) return; N.phase = "up"; N.upAt = N.t; N.moon.intensity = 0; shot("hand"); film(false); await w(0.35); if (N !== n) return; pose("knock", 0.9); await w(0.9); if (N !== n) return; N.up = true; N.upOn = N.t;
        await N.clock.until(() => N.t - N.upAt > EA.up || N.deeds && N.t - N.deedAt > EA.rings); if (N !== n) return; N.up = false; pose("stand", 1.2); await w(1.35); if (N !== n) return; N.phase = "talk"; film(true); N.M.look(null); N.L.pose("stand", 0); put(-2.42, 52.02, [-1.15, 50.6]); N.M.look(N.L.B.head); N.L.look(N.M.B.head); shot("both"); await w(0.35);
    },
    eaout: () => stage.fade(1, 0.9),
};
export const SETS = { east: { need, enter } }, PLACES = {};
export const BEATS = [{ id: "east", cut: true, from: { set: "east", mirel: "none" }, steps: [["do", "eadoors"], ["do", "eaninth"], ["do", "eaup"], "shekeepsthem", ["do", "eashot", "her"], 0.35, "everalight", 0.7, ["do", "eaout"]] }];

// ── every picture ──
const pressed = () => { const p = !!(input.pressed.interact || input.pressed.confirm); if (p) input.pressed.interact = input.pressed.confirm = false; return p; };
/** While her hand's up: Lulu rings the cart. Nothing lights up in there; Mirel turns her head. */
function deed() { N.deeds++; N.deedAt = N.t; N.cart.hop(0.6); for (let k = 0; k < 7; k++) N.V.play("coin", { ...ringing(HIGH(4 + k * 3 % 7)), vol: 0.2, late: 0.02 + k * 0.05 }); rumble(0.2, 0.3, 60); N.clock.after(0.35, () => N.M.look(N.L.B.head)); }
function tick(dt) {
    N.t += dt; const n = N, says = talk.speaking(); thumbs.pedals(false); thumbs.stick("off"); N.clock.tick(dt); if (N !== n) return; if (N.up && pressed() && !N.deeds && N.t - N.upOn > 0.25) deed();
    if (N.phase === "doors") N.z += N.v * dt; N.cart.tick(dt, N.phase === "doors" ? N.v : 0, 0); stands(); N.L.update(dt, { walk: N.phase === "doors" ? N.v : 0, talk: says === "lulu" }); hers(dt, says); N.gold.tick(dt); N.V.to("night-out", 1, { tc: 0.3 }); N.V.tick();
    const near = N.phase === "talk", F = FILL[N.eye.name]; if (F) { N.moon.color.set("#ffe2bd"); N.moon.position.set(F[0], F[1], F[2] + (N.eye.name === "dC" ? EA.doors[0] + N.at * EA.doors[1] : 0)); N.moon.intensity = F[3]; } const m = F ? F[3] : near ? 1.5 : N.phase === "up" || N.mx < -5 ? 2.6 : 0; if (near && !N.close) { N.close = true; N.moon.position.set(-2.95, 1.30, 50.2); N.moon.color.set("#e6dcff"); /* (by the cart: a little light on her face from the front) */ } N.moon.intensity += (m - N.moon.intensity) * tau(dt, 4);
    N.asks = !ctx.paused && !!N.up && !N.deeds; if (N.asks) { promptAt(glyph("interact"), _v.set(EA.door[0], 0.95, EA.door[1]), N.S.set.camera, 26); N.asked = true; } else if (N.asked) { N.asked = false; HUD.prompt(""); }
    N.eye.look(dt, N.S.set.camera);
}
