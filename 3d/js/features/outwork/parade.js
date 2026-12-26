// features/outwork/parade.js — 🎺 A PARADE: the Grand Marshal by City Hall has a band, a permit and nothing to put behind them. She drives the first of her cars behind the band, down the
// middle of Avenue K: the band stops without a reason, so does she; people want candy; the rest of her cars follow with her cousins in them.
// A foot script (as Coney's rides). show() draws a parade from three numbers, so a friend's screen draws the same one (friends.js). Cost: the people are two instanced rigs, a car is one merged
// mesh, at most five of them (three on a slow phone); the traffic in the street is out of sight while it passes. Gone at the end.
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { input, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import { dissolve } from "../../core/transition.js";
import { models, ensureModels, cloneWithColors, findNodes } from "../../models.js";
import { SKINS, KITS } from "../../car.js";
import { inv } from "../garage/data.js";
import { Rig } from "../homes/rig.js";
import { street, streetPoint, toWorld, wH } from "../town/plan.js";
import { Kit, disposeObj } from "../decor/props.js";
import { board } from "../wrecks/shell.js";
import { how } from "../coneypark/kit.js";
import { tone } from "../interiors/fx.js";
import { PARADE } from "./data.js";
import * as R from "./rules.js";
import { open, worth, tired, paid, pick, other, fail, log, herSay } from "./state.js";
import { CAST, tell, ask } from "./street.js";

export const ROUTE = { town: "midwood", street: "Avenue K", a0: -150, len: 296 }, BAND = 11.5, CARGAP = 8.2;
export const PR = { on: null, force: {} };
ctx.addActivity("parade", () => !!PR.on);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), low = () => !!(ctx.gfx && ctx.gfx.tier === "low");
/** Her cars that can come: not the ones the law has. */
export const cars = () => PR.force.cars || (inv.ownedSkins || []).filter(k => SKINS[k] && !(ctx.cars && ctx.cars.where && (ctx.cars.where(k) || {}).kind === "impound"));

// ── the marshal ──
const hat = p => { const k = new Kit(); k.cyl(0.17, 0.19, 0.34, "#FFFFFF", 0, 0.2, 0, {}, 14); k.cyl(0.2, 0.2, 0.05, "#FFC107", 0, 0.05, 0, { m: "shiny" }, 14); k.box(0.26, 0.02, 0.12, "#111111", 0, 0.02, 0.2, { rx: 0.25 }); k.cyl(0.035, 0.05, 0.24, "#E53935", 0, 0.48, 0.02); const o = k.build("MarshalHat"); p.obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p.obj); o.position.y = b.max.y - p.obj.position.y - 0.12; p.obj.add(o); };
CAST.push(() => {
    if (!open() || ctx.town.id !== ROUTE.town || PR.on) return []; const s = ctx.town.spot("cityhall"); if (!s) return []; const u = -8.5;
    return [{ key: "marshal", W: PARADE.man, x: s.x + s.ux * u + s.nx * 1.3, z: s.z + s.uz * u + s.nz * 1.3, h: Math.atan2(s.nx, s.nz), hi: PARADE.hail[0], act: marshal, dress: hat }];
});
async function marshal(c) {
    const L = cars(), t = tired("parade"); await tell(c, t || PARADE.hello[0]); if (L.length < 3) { await tell(c, PARADE.few(L.length)); return; }
    if (L.some(k => SKINS[k] && SKINS[k].luft)) await tell(c, PARADE.luft);
    const i = await ask(c, PARADE.ask(L.length, worth("parade", { extra: L.length - 3 })), [PARADE.yes, PARADE.no]); if (i !== 0) return; begin(c.p.obj.position.clone());
}

// ── a car of hers as one mesh ──
function carMesh(key, style) {
    const sk = SKINS[key] || SKINS.pink, o = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }), hair = findNodes(o, "Hair_"); try { if (sk.kit && KITS[sk.kit]) { const a = {}; o.traverse(x => { if (x.name && x.name.startsWith("Anchor_")) a[x.name.slice(7).replace(/\d+$/, "")] = x; }); KITS[sk.kit](o, a, sk); } } catch (e) { /* plain */ }
    hair.forEach((h, i) => { h.visible = i === style % hair.length; }); if (style < 0) for (const n of findNodes(o, "Driver")) n.visible = false; o.updateMatrixWorld(true); const inv0 = o.matrixWorld.clone().invert(), k = new Kit(), m4 = new THREE.Matrix4(), tint = new THREE.Color();
    o.traverse(m => { if (!m.isMesh || !m.geometry) return; for (let q = m; q; q = q.parent) if (!q.visible) return; const M = Array.isArray(m.material) ? m.material[0] : m.material; if (M.transparent && M.opacity < 0.2) return; const g = m.geometry.clone(); for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n); if (!g.attributes.normal) g.computeVertexNormals(); g.applyMatrix4(m4.multiplyMatrices(inv0, m.matrixWorld)); k.add(g, tint.copy(M.color || tint.set("#888")).getHex() === undefined ? "#888" : M.color, 0, 0, 0, { m: /Chrome|Body$|BodyLight|BodyDark|Glass/.test(M.name || "") ? "shiny" : "solid" }); });
    const g = k.build("ParadeCar", { shadow: false }); return g;
}

// ── the picture of a parade: cars (keys), the band's head at `b`, her nose at `c` (meters along the route), what they do ──
const P1 = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _d = new THREE.Vector3();
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ")), hue = (i, n) => new THREE.Color(["#E53935", "#1E88E5", "#43A047", "#FDD835", "#8E24AA", "#FB8C00", "#00ACC1", "#F06292"][(i * 5 + n) % 8]), h01 = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
/** [how far behind the head, across, what it plays] */
const PLAYERS = [[0, 0, "baton"], [2.2, -1.25, "pole"], [2.2, 1.25, "pole"], [4.8, -1.5, "horn"], [4.8, 0, "horn"], [4.8, 1.5, "horn"], [7.2, -1.3, "drum"], [7.2, 1.3, "cymbal"], [9.6, 0, "tuba"]];
/** Where people wait for candy along the route, and which side. */
export const SWEETS = [[26, 1], [58, -1], [92, 1], [122, -1], [160, 1], [196, -1], [232, 1], [264, -1]];
export function show(keys, reason, alone = false) {
    const G = new THREE.Group(), st = street(ROUTE.street); if (!st) return null; G.name = "Outwork_parade"; ctx.scene.add(G); const at = (a, d) => { const p = streetPoint(st, ROUTE.a0 + a, d, {}), w = toWorld(p.x, p.z, {}); return w; }, h = wH(st.h), n = low() ? 3 : 5, V = { G, at, h, cars: keys.slice(0, n).map((k, i) => { const g = carMesh(k, alone && !i ? -1 : i); G.add(g); return { g, c: null, k }; }), t: 0 };
    const rig = V.man = new Rig(models.npcMan, P1, 32, { name: "ow-parade" }), rigW = V.woman = new Rig(models.npcWoman, P1, 24, { name: "ow-paradeW" }); G.add(rig.group, rigW.group);
    V.band = PLAYERS.map(([a, d, play], i) => ({ a, d, play, colors: { top: new THREE.Color(play === "baton" ? "#FFFFFF" : "#C62828"), bot: new THREE.Color("#ECEFF1"), hair: new THREE.Color(["#3E2723", "#212121", "#6D4C41"][i % 3]) } }));
    // who watches: in little groups along both sidewalks, thicker where they want candy
    V.crowd = []; const N = low() ? 24 : 40; for (let i = 0; i < N; i++) { const n = SWEETS.length, S = SWEETS[i % n], near = i < Math.min(N - 6, n * 4), a = near ? S[0] + (h01(i) - 0.5) * 7 : 4 + h01(i + 40) * (ROUTE.len - 4), side = near ? S[1] : h01(i + 7) < 0.5 ? 1 : -1; V.crowd.push({ a, d: side * (6.5 + h01(i + 3) * 1.5), s: near ? i % n : -1, w: i % 2, ph: h01(i + 9) * 6, colors: { top: hue(i, 0), bot: new THREE.Color("#37474F"), hair: new THREE.Color(["#4E342E", "#212121", "#8D6E63"][i % 3]) } }); }
    // the instruments, one mesh, in the band's own meters (z = back from the head)
    { const k = new Kit(), gold = { m: "shiny" }; for (const [a, d, p] of PLAYERS) { const x = -d, z = -a; if (p === "horn") { k.cyl(0.025, 0.025, 0.85, "#FFC107", x, 1.32, z + 0.55, { rx: Math.PI / 2, m: "shiny" }); k.cone(0.16, 0.3, "#FFC107", x, 1.32, z + 1.0, { rx: -Math.PI / 2, m: "shiny" }, 14); } if (p === "drum") { k.cyl(0.42, 0.42, 0.34, "#FFFFFF", x, 1.02, z + 0.45, { rz: Math.PI / 2 }, 22); for (const s of [-1, 1]) k.cyl(0.44, 0.44, 0.05, "#C62828", x + s * 0.17, 1.02, z + 0.45, { rz: Math.PI / 2 }, 22); } if (p === "tuba") { k.cyl(0.13, 0.16, 0.8, "#FFB300", x + 0.24, 1.15, z + 0.26, gold, 14); k.cone(0.42, 0.55, "#FFC107", x + 0.24, 1.85, z + 0.26, { rx: Math.PI, m: "shiny" }, 20); k.torus(0.26, 0.07, "#FFB300", x, 1.1, z + 0.3, gold); } if (p === "cymbal") for (const s of [-1, 1]) k.cyl(0.24, 0.24, 0.02, "#FFD54F", x + s * 0.12, 1.32, z + 0.5, { rz: Math.PI / 2, m: "shiny" }, 18); if (p === "pole") k.cyl(0.025, 0.025, 2.1, "#8D6E63", x, 1.75, z + 0.3); if (p === "baton") { k.cyl(0.02, 0.02, 1.0, "#ECEFF1", x - 0.32, 1.75, z + 0.35, { rx: 0.5 }); k.ball(0.07, "#FFC107", x - 0.32, 2.2, z + 0.58, gold); } if (p !== "baton") { k.cyl(0.13, 0.14, 0.2, "#C62828", x, 1.84, z, {}, 12); k.cyl(0.02, 0.05, 0.18, "#FFFFFF", x, 2.0, z); } else { k.cyl(0.15, 0.16, 0.34, "#FFFFFF", x, 1.9, z, {}, 12); k.cyl(0.03, 0.05, 0.22, "#E53935", x, 2.16, z); } } V.kit = k.build("ParadeBand"); const B = board(2.6, 0.62, 640, (g, w, H0) => { g.fillStyle = "#B71C1C"; g.fillRect(0, 0, w, H0); g.strokeStyle = "#FFC107"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, H0 - 16); g.fillStyle = "#FFF8E1"; g.textAlign = "center"; g.textBaseline = "middle"; let z = H0 * 0.44; do g.font = `700 ${z}px Fredoka, Arial`; while (g.measureText(reason).width > w * 0.88 && --z > 10); g.fillText(reason, w / 2, H0 * 0.53); }, 0.25); B.position.set(0, 2.42, -1.87); B.material.side = THREE.FrontSide; V.sign = B; const B2 = new THREE.Mesh(B.geometry, B.material); B2.position.set(0, 2.42, -1.9); B2.rotation.y = Math.PI; V.sign2 = B2; V.kit.add(B, B2); G.add(V.kit); }
    // little flags in the crowd's hands, candy in the air
    { const g = new THREE.BoxGeometry(0.26, 0.17, 0.01); g.translate(0.13, 0.25, 0); V.flags = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: "#FFFFFF" }), V.crowd.length); V.flags.frustumCulled = false; V.crowd.forEach((q, i) => V.flags.setColorAt(i, hue(i, 3))); G.add(V.flags); V.candy = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075, 0), new THREE.MeshLambertMaterial(), 14); V.candy.frustumCulled = false; V.candy.visible = false; for (let i = 0; i < 14; i++) V.candy.setColorAt(i, hue(i, 1)); G.add(V.candy); }
    V.throw = (a, side) => { V.air = { t: 0, a, side }; };
    V.update = (dt, b, c, o = {}) => {
        V.t += dt; const t = V.t, mv = o.march ? 1 : 0; V.stepK = (V.stepK || 0) + (mv - (V.stepK || 0)) * Math.min(1, dt * 6); const w = at(b, 0); V.kit.position.set(w.x, Math.abs(Math.sin(t * 5.4)) * 0.035 * V.stepK, w.z); V.kit.rotation.y = h; rig.begin(); rigW.begin();
        for (const q of V.band) { const p = at(b - q.a, q.d), s = Math.sin(t * 5.4) * 0.6 * V.stepK, i = rig.add(q, q.colors); if (i < 0) continue; _m.compose(_v.set(p.x, Math.abs(Math.sin(t * 5.4)) * 0.035 * V.stepK, p.z), _q2.setFromEuler(_e.set(0, h, 0)), _s.set(1, 1, 1)); rig.pose(i, "Body", _m, null, _d.set(0, 0, 0)); const up = { baton: [-2.3 + Math.sin(t * 5.4) * 0.4, -0.2], pole: [-2.0, -2.0], horn: [-1.5, -1.5], drum: [-1.0 + Math.sin(t * 10.8) * 0.35 * V.stepK, -1.0 - Math.sin(t * 10.8) * 0.35 * V.stepK], cymbal: [-1.3, -1.3], tuba: [-1.2, -1.2] }[q.play]; rig.pose(i, "Arm_L", _m, q3(up[1], 0, 0.18)); rig.pose(i, "Arm_R", _m, q3(up[0], 0, -0.18)); rig.pose(i, "Leg_L", _m, q3(s, 0, 0)); rig.pose(i, "Leg_R", _m, q3(-s, 0, 0)); if (rig.parts._rest) rig.pose(i, "_rest", _m); }
        V.crowd.forEach((q, n0) => { const p = at(q.a, q.d), r = q.w ? rigW : rig, i = r.add(q, q.colors); if (i < 0) return; const near = Math.abs(q.a - (o.at == null ? c : o.at)) < 22, j = near ? Math.abs(Math.sin(t * 5 + q.ph)) * (q.s >= 0 && o.want === q.s ? 0.16 : 0.05) : 0, face = Math.atan2(at(c, 0).x - p.x, at(c, 0).z - p.z), a = near ? -2.5 + Math.sin(t * 7 + q.ph) * 0.35 : -0.15; _m.compose(_v.set(p.x, 0.12 + j, p.z), _q2.setFromEuler(_e.set(0, near ? face : h + (q.d > 0 ? Math.PI / 2 : -Math.PI / 2), 0)), _s.set(1, 1, 1)); r.pose(i, "Body", _m, null, _d.set(0, 0, 0)); r.pose(i, "Arm_L", _m, q3(near && q.s >= 0 ? a : -0.1, 0, 0.12)); r.pose(i, "Arm_R", _m, q3(a, 0, -0.12)); r.pose(i, "Leg_L", _m, q3(0, 0, 0)); r.pose(i, "Leg_R", _m, q3(0, 0, 0)); if (r.parts._rest) r.pose(i, "_rest", _m); const f = _v.set(p.x, near ? 1.95 + j : 0.9, p.z); _m.compose(f, q3(0, h + Math.sin(t * 7 + q.ph) * 0.6, Math.sin(t * 7 + q.ph) * 0.3), _s); V.flags.setMatrixAt(n0, _m); }); V.flags.instanceMatrix.needsUpdate = true; rig.end(); rigW.end();
        V.cars.forEach((q, i) => { const want = c - 2.2 - i * CARGAP; if (q.c == null) q.c = want; q.c += (want - q.c) * (i ? Math.min(1, dt * (2.4 - i * 0.25)) : 1); const p = at(q.c, Math.sin(q.c * 0.12 + i) * 0.12 * (i ? 1 : 0.4)); q.g.position.set(p.x, 0.02 + Math.sin(t * 9 + i) * 0.006, p.z); q.g.rotation.y = h; q.g.visible = q.c > -44; });
        const A = V.air; V.candy.visible = !!A; if (A) { A.t += dt; for (let i = 0; i < 14; i++) { const k = cl((A.t - i * 0.02) / 0.9), to = A.side * (5.4 + h01(i) * 2.2), p = at(A.a + (h01(i + 5) - 0.5) * 5 * k, A.side * 0.9 + (to - A.side * 0.9) * k); _m.compose(_v.set(p.x, 1.3 + Math.sin(k * Math.PI) * (1.3 + h01(i + 8)) - k * 1.1, p.z), q3(t * 8 + i, t * 6, 0), _s.set(1, 1, 1)); V.candy.setMatrixAt(i, _m); } V.candy.instanceMatrix.needsUpdate = true; if (A.t > 1.5) V.air = null; }
    };
    V.dispose = () => { rig.dispose(); rigW.dispose(); for (const q of V.cars) disposeObj(q.g); V.sign.geometry.dispose(); V.sign.material.map.dispose(); V.sign.material.dispose(); V.sign.removeFromParent(); V.sign2.removeFromParent(); disposeObj(V.kit); for (const m of [V.flags, V.candy]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } G.removeFromParent(); };
    return V;
}

// ── hers ──
css("ow-parade", `body.ow-parade #footPad, body.ow-parade #padHint, body.ow-parade #touchExtra > button:not(#tx_foot_hand):not(#tx_owLeave):not(#tx_owView) { display: none !important; } body.ow-parade #stickZone span { visibility: hidden; } body.ow-parade .foot-chip { display: none !important; }`);
addTouchButton({ id: "owLeave", emoji: "🏠", label: "LEAVE", action: "back", visible: () => !!PR.on && PR.on.phase === "go" });
// (from behind her car nobody ever saw the other cars, and they are what the parade is about: it begins and ends with a look at all of them, and there's a button)
addTouchButton({ id: "owView", emoji: "👀", label: "MY CARS", action: "camera", visible: () => !!PR.on && PR.on.phase === "go" && PR.on.t > OPEN });
const OPEN = 3.4, _a = new THREE.Object3D(), spot = (V, a, d, y = 0) => { const p = V.at(a, d); _a.position.set(p.x, y, p.z); _a.updateMatrixWorld(true); const o = new THREE.Object3D(); o.position.copy(_a.position); o.updateMatrixWorld(true); return o; }, shout = (V, a, d, t, s = 2.6) => { try { ctx.foot.say(spot(V, a, d), t, s, { own: true }); } catch (e) { /* */ } };
export async function begin(home) {
    if (PR.on || PR.wait) return false; PR.wait = true;          // (the cars and the band can take a while to come on a phone: she said yes twice, and the first parade stood on the street for good)
    const L = cars(), first = ctx.car && L.includes(ctx.car.skinKey) ? ctx.car.skinKey : L[0], keys = [first, ...L.filter(k => k !== first)]; await ensureModels(["npcMan", "npcWoman", "lulu"]).catch(() => null);
    dissolve(() => { PR.wait = false; try { roll(keys, home); } catch (e) { fail("parade", e); if (PR.on) finish(PR.on, true); } }, { ms: 700 }); return true;
}
function roll(keys, home) {
    const F = ctx.foot.debug.F; if (!F || ctx.state !== "footRun" || PR.on) return; const V = show(keys, other("parade", PARADE.reasons)); if (!V) return; const q = PR.on = { V, F, keys, home, t: 0, b: 14, c: 0, v: 0, bv: 0, phase: "go", plan: [], stopT: 0, close: 0, all: 0, bumps: 0, candy: 0, sweet: {}, note: 0, beat: 0, sayT: 3, view: 1, yaw: 0, hid: new Set() }; q.stops = [34, 80, 128, 176, 238].map(a => a + (h01(a + V.t + keys.length + Math.floor(ctx.time)) - 0.5) * 16); q.obj = F.lulu.obj;
    const ok = ctx.foot.script({ noPickups: true, hand: true, handWord: PARADE.candy, update: (dt, P) => step(q, dt, P || {}), camera: dt => lens(q, dt), abort: () => finish(q, true) }); if (!ok) { finish(q, true); return; }
    document.body.classList.add("ow-parade"); how(PARADE.how); setTimeout(() => { if (PR.on === q) herSay2(q, PARADE.start); }, 900); log("parade", { cars: keys.length });
}
const herSay2 = (q, t, s = 2.8) => shout(q.V, q.c + 1, 0.4, t, s);
function step(q, dt, P) {
    if (PR.on !== q) return false; q.t += dt; q.sayT -= dt; const V = q.V, F = q.F, end = ROUTE.len, my = -(input.moveY || 0) + (input.throttle || 0) - (input.brake || 0);
    if (q.phase === "go") {
        // the band: it walks, and now and then it doesn't
        if (q.stops.length && q.b > q.stops[0] + 14) { q.stops.shift(); q.stopT = 3.2 + Math.random() * 1.8; q.reason = PARADE.stop[(q.said = (q.said || 0) + 1) % PARADE.stop.length]; shout(V, q.b - 5, 0, q.reason, 3); }
        q.stopT -= dt; q.bv += ((q.stopT > 0 ? 0 : 2.7) - q.bv) * Math.min(1, dt * 5); q.b += q.bv * dt;
        // her foot
        const want = my > 0.25 ? 2.2 + 2.6 * Math.min(1, my) : my < -0.25 ? 0 : 2.35; q.v += (want - q.v) * Math.min(1, dt * (want < q.v ? 3.4 : 1.5)); q.c += q.v * dt; const gap = q.b - BAND - q.c;
        q.all += dt; if (gap > 1.2 && gap < 9.5) q.close += dt; else if (gap >= 9.5 && q.sayT < 0) { q.sayT = 6; shout(V, q.c + 6, 5.8, pick(PARADE.far)); }
        if (gap < 0.35) { q.c = q.b - BAND - 0.35; if (q.v > 0.7 && q.t - (q.bumpT || -9) > 1.4) { q.bumpT = q.t; q.bumps++; q.b += 0.5; tone(82, 0.5, "sawtooth", 0.16, 58); shout(V, q.b - 9.6, 0, PARADE.bump[q.bumps % 2], 2.6); log("bump"); } q.v = Math.min(q.v, q.bv); }
        // candy
        const S = SWEETS.findIndex((s, i) => !q.sweet[i] && q.c - 1.5 > s[0] - 11 && q.c - 1.5 < s[0] + 7); if (S >= 0 && q.want !== S) shout(V, SWEETS[S][0], SWEETS[S][1] * 6.6, pick(PARADE.sweet), 2.8); q.want = S; for (let i = 0; i < SWEETS.length; i++) if (!q.sweet[i] && q.c - 1.5 >= SWEETS[i][0] + 7) q.sweet[i] = 2;
        if (P.interact || P.confirm) { if (S >= 0) { q.sweet[S] = 1; q.candy++; V.throw(q.c - 1.5, SWEETS[S][1]); tone(1320, 0.05, "triangle", 0.08); tone(1760, 0.08, "triangle", 0.07, 0, 0.06); q.want = -1; } else if (!V.air) { V.throw(q.c - 1.5, q.t % 2 > 1 ? 1 : -1); if (q.sayT < 0) { q.sayT = 5; herSay2(q, PARADE.nobody); } } }
        // oom-pah, while they walk
        if (q.bv > 1) { q.beat -= dt; if (q.beat <= 0) { q.beat += 0.29; const n = q.note++ % 16, up = n % 2; if (!up) tone([87, 65, 87, 65, 98, 65, 87, 87][n >> 1], 0.16, "sawtooth", 0.09, null); else { tone(349, 0.07, "square", 0.022); tone(440, 0.07, "square", 0.022); } const mel = [698, 0, 698, 784, 880, 0, 698, 0, 784, 0, 784, 880, 698, 0, 523, 0][n]; if (mel) tone(mel, 0.2, "square", 0.035); } }
        if (q.b >= end) { q.phase = "end"; q.et = 0; how(""); for (let i = 0; i < 3; i++) setTimeout(() => { if (PR.on === q) { V.throw(q.c, i % 2 ? 1 : -1); tone([523, 659, 784][i], 0.25, "square", 0.05); } }, i * 420); shout(V, q.b, 0, PARADE.fin, 3); }
        if (P.back && q.t > 1.5) { q.phase = "end"; q.et = 1.6; q.left = 1; how(""); }
    } else { q.et += dt; q.bv = 0; q.v += (0 - q.v) * Math.min(1, dt * 4); q.c = Math.min(q.c + q.v * dt, q.b - BAND - 0.4); if (q.et > 3) { if (!q.fin) { q.fin = 1; dissolve(() => finish(q, false), { ms: 700 }); } } }
    if (PR.on !== q) return false;          // (it ended in this very frame)
    if (!q.seen && q.t > OPEN) { q.seen = 1; q.view = 0; q.snap = true; } if (q.phase === "end" && !q.bow) { q.bow = 1; q.view = 1; q.snap = true; }
    if (P.camera && q.seen && !q.bow) { q.view = 1 - q.view; q.snap = true; } if (P.honk) tone(392, 0.3, "square", 0.08);
    V.update(dt, q.b, q.c, { march: q.bv > 0.6, want: q.want }); const w = V.at(q.c - 2.2, 0); F.pos.set(w.x, 0, w.z); q.obj.visible = false; q.obj.position.copy(F.pos); clearStreet(q);
    if (ctx.outwork.sendParade) ctx.outwork.sendParade(q, dt); return true;
}
/** Whatever drives there is out of the picture while the parade is where it is (it has a permit). */
export function clearStreet(q) { const V = q.V, a = V.at(q.b, 0), T = ctx.traffic; for (const c of T.cars) { if (!c.obj || (c.data && c.data.carsKey) || c === q.F.car) continue; const dx = c.x - a.x, dz = c.z - a.z, f = dx * Math.sin(V.h) + dz * Math.cos(V.h), s = Math.abs(dx * Math.cos(V.h) - dz * Math.sin(V.h)); if (f < 16 && f > -70 && s < (q.hid.has(c) ? 9 : 5.2) && !(s > 3.9 && c.speed < 0.2)) { c.obj.visible = false; q.hid.add(c); } else if (q.hid.has(c)) { c.obj.visible = true; q.hid.delete(c); } } }
/** How it went, 0…1. */
export const mark = q => cl(0.08 + 0.47 * (q.close / Math.max(1, q.all)) + 0.45 * (q.candy / SWEETS.length) - Math.min(0.4, q.bumps * 0.09)) * (q.left ? 0.3 + 0.7 * cl(q.b / ROUTE.len) : 1);
function finish(q, cut) {
    if (PR.on !== q) return; PR.on = null; document.body.classList.remove("ow-parade"); how(""); for (const c of q.hid) if (c.obj) c.obj.visible = true; const F = q.F, m = mark(q); PR.last = { m, close: q.close / Math.max(1, q.all), candy: q.candy, bumps: q.bumps }; if (ctx.outwork.sendParade) ctx.outwork.sendParade(null); q.V.dispose(); q.obj.visible = true;
    const p = q.home; if (p && F) { F.pos.set(p.x + Math.sin(q.V.h) * 1.8, 0.05, p.z + Math.cos(q.V.h) * 1.8); const n = ctx.world.road.nearest(F.pos.x, F.pos.z, ctx.car.s, {}); F.s = n.s; F.d = n.d; q.obj.position.copy(F.pos); } if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); H.prompt(""); if (cut) return;
    setTimeout(async () => { try { const { say } = await import("../../core/dialog.js"); await say(PARADE.man.name, pick(PARADE.end[R.word(m)]), { emoji: PARADE.man.emoji, color: PARADE.man.color }); paid("parade", m, { cost: 0, extra: q.keys.length - 3 }); } catch (e) { fail("parade end", e); } }, 900);
}
const _c = new THREE.Vector3(), _l = new THREE.Vector3();
/** From behind her car over its roof, or from the front, back at all of it. */
function lens(q, dt) {
    const cam = ctx.camera, V = q.V, tall = cam.aspect < 1, fx = Math.sin(V.h), fz = Math.cos(V.h), p = V.at(q.c - 2.2, 0); q.yaw += (input.lookDX || 0) - (input.lookX || 0) * dt * 1.7; if (Math.abs(input.lookX || 0) < 0.08 && !input.lookDrag) q.yaw *= Math.exp(-dt * 1.2); const a = V.h + q.yaw + (q.view ? Math.PI : 0), d = q.view ? (tall ? 13 : 11) : tall ? 11 : 9.5; if (q.view) { _c.set(p.x - Math.sin(a) * d + fz * 2.5, tall ? 5.2 : 3.8, p.z - Math.cos(a) * d - fx * 2.5); _l.set(p.x - fx * 6, 0.6, p.z - fz * 6); } else { _c.set(p.x - Math.sin(a) * d, tall ? 6.4 : 5.0, p.z - Math.cos(a) * d); _l.set(p.x + Math.sin(a) * 7, 0.9, p.z + Math.cos(a) * 7); }
    if (!q.cp || q.snap) { q.cp = _c.clone(); q.lp = _l.clone(); q.snap = false; } else { q.cp.lerp(_c, Math.min(1, dt * 5)); q.lp.lerp(_l, Math.min(1, dt * 5)); } cam.position.copy(q.cp); cam.up.set(0, 1, 0); cam.lookAt(q.lp); const fov = tall ? 68 : 54; cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); ctx.cam.snap(); return true;
}
void herSay;
