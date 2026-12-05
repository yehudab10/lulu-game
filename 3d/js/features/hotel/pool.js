// features/hotel/pool.js — 🏊 THE ROOFTOP POOL on the guest wing, over the runway: built INSIDE the lobby's room (like her
// room — the interiors engine has no room-to-room door), at x ≈ PX, reached by the elevator by the bar (a soft cut). A
// public deck: everyone in the lobby's shared room can be up here together (its people run on the shared clock).
//
// The deck (terrazzo), the infinity pool (she wades in: the floor drops — `groundAt` — and she swims with her head above
// the water, a splash as she goes in), red + white loungers (✋ lie), umbrellas, the glass rail, and past it the airfield:
// a painted runway + jets that really take off across it (on `rt.moment`). Ziggy the pool attendant hands out towels.
// Nothing pays; no effects.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { pick, pool as linePool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { POOL_LINES, ATTENDANT, ic } from "./data.js";
import { npc } from "./lounge.js";
import { GESTURES } from "../../core/people.js";

// 🏊 a slow breaststroke-ish paddle for her arms while she's in the water (a gesture on core/people.js' table; looped by poolTick)
if (!GESTURES.paddle) GESTURES.paddle = { dur: 1.4, beat: 0, fn(k, t, g) { const w = Math.sin(t * 4.5); g.armR = -1.25 + w * 0.35; g.armL = -1.25 + w * 0.35; g.armRz = -0.35 - w * 0.25; g.armLz = 0.35 + w * 0.25; g.lean = 0.12; } };

export const PX = -50;
const PW = 18, PD = 13;
export const DECK = { x0: PX - PW / 2, x1: PX + PW / 2, z0: -PD / 2, z1: PD / 2 };
export const WATER = { x0: PX - 5.5, x1: PX + 5.5, z0: -4.6, z1: -0.4, y: -1.3, top: -0.06 };
export const LIFT = { x: PX + 7.6, z: 5.6 };
const LOUNGERS = [-6.4, -3.6, -0.8, 2.0, 4.8].map((dx, i) => ({ x: PX + dx, z: 2.4, i }));

/** The deck's floor: 0, or the water's bottom (with a short ramp at the shallow end on her side). */
export function poolGround(x, z) {
    if (x < WATER.x0 || x > WATER.x1 || z < WATER.z0 || z > WATER.z1) return null;
    const edge = Math.min(x - WATER.x0, WATER.x1 - x, z - WATER.z0, WATER.z1 - z);
    return WATER.y * Math.min(1, edge / 0.7);
}

/** A tiling water texture: `floor` = the caustic net of light on the tiles (with the tile grid), else the surface's ripples. */
function waterTex(rt, floor) {
    const N = 128, c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d");
    g.fillStyle = floor ? "#4FC3F7" : "#7FD3F7"; g.fillRect(0, 0, N, N);
    if (floor) { g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; for (let i = 0; i <= N; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, N); g.moveTo(0, i); g.lineTo(N, i); g.stroke(); } }
    g.strokeStyle = floor ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.55)"; g.lineWidth = floor ? 2.2 : 1.6; g.lineCap = "round";
    // (wobbly closed cells, drawn three times shifted so the texture tiles seamlessly)
    let seed = floor ? 7 : 19; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const pts = []; for (let i = 0; i < 14; i++) pts.push([rnd() * N, rnd() * N, 10 + rnd() * 14]);
    for (const [x, y, r] of pts) for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
        g.beginPath();
        for (let a = 0; a <= 6.3; a += 0.5) { const rr = r * (0.75 + 0.25 * Math.sin(a * 3 + x)); const px = x + ox + Math.cos(a) * rr, py = y + oy + Math.sin(a) * rr * (floor ? 1 : 0.55); a === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
        g.stroke();
    }
    const t = rt.own(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function ring(rt, x, z, big) {
    const D = rt.data; if (!D.rings) return;
    const R = D.rings[D.ringI++ % D.rings.length];
    R.t = big ? 1.6 : 1.1; R.T = R.t; R.big = big; R.m.position.x = x; R.m.position.z = z; R.m.visible = true;
}

function backdrop(rt) {
    const p = canvasPlane(rt.set, 40, 13, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, h * 0.7);
        sky.addColorStop(0, "#4F9DE6"); sky.addColorStop(1, "#D3EAF8");
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,.8)"; for (const [x, y, r] of [[90, 70, 26], [124, 78, 34], [520, 50, 22], [560, 60, 30], [880, 96, 26], [910, 90, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        g.fillStyle = "#8FB86A"; g.fillRect(0, h * 0.7, w, h);
        g.fillStyle = "#6E7478"; g.fillRect(0, h * 0.76, w, h * 0.08);
        g.fillStyle = "#F5F5F5"; for (let x = 10; x < w; x += 40) g.fillRect(x, h * 0.795, 20, 3);
        g.fillStyle = "#9EA6AB"; g.fillRect(0, h * 0.9, w, h * 0.04);
    }, { px: 1024 });
    p.mesh.position.set(PX, 4.6, DECK.z0 - 9);
    rt.add(p.mesh);
}
function jetSprite(rt) {
    const g = new THREE.Group();
    const w = rt.own(new THREE.MeshBasicMaterial({ color: "#FAFAFA", toneMapped: false })), r = rt.own(new THREE.MeshBasicMaterial({ color: "#1565C0", toneMapped: false }));
    const body = new THREE.Mesh(rt.own(new THREE.BoxGeometry(5.0, 0.5, 0.05)), w), wing = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.9, 2.4, 0.05)), w), tail = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.7, 1.1, 0.05)), r);
    tail.position.set(-2.2, 0.7, 0); g.add(body, wing, tail);
    g.visible = false; g.position.set(PX, 2, DECK.z0 - 8.8);
    rt.add(g);
    return g;
}

/** The deck's boxes into the lobby's kit + its people + its ✋. */
/** (ci/artpass2) The deck in sun-bleached stone tiles (grout lines, a little colour in each), not a flat cream slab: one
 *  texture on four planes round the water, a thin blue mosaic band along the edge. One draw. */
function deckTiles(rt) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const l = 86 + R() * 6; g.fillStyle = `hsl(38, 30%, ${l}%)`; g.fillRect(x * 64, y * 64, 64, 64); }
    g.fillStyle = "rgba(120,100,70,.35)"; for (let k = 0; k < 4; k++) { g.fillRect(k * 64, 0, 3, 256); g.fillRect(0, k * 64, 256, 3); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,130,100,${0.06 + R() * 0.08})`; g.beginPath(); g.arc(R() * 256, R() * 256, 1 + R() * 3, 0, 7); g.fill(); }
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    const list = [], T = 1.6;
    const plane = (x0, x1, z0, z1) => {
        const pg = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = pg.attributes.uv;
        for (let k = 0; k < uv.count; k++) { uv.setX(k, (x0 + uv.getX(k) * (x1 - x0)) / T); uv.setY(k, (z0 + uv.getY(k) * (z1 - z0)) / T); }
        pg.rotateX(-Math.PI / 2); pg.translate((x0 + x1) / 2, 0.003, (z0 + z1) / 2); list.push(pg);
    };
    const e = 0.06;
    for (const [x0, x1, z0, z1] of [[DECK.x0, WATER.x0 - e, DECK.z0, DECK.z1], [WATER.x1 + e, DECK.x1, DECK.z0, DECK.z1], [WATER.x0 - e, WATER.x1 + e, WATER.z1 + e, DECK.z1], [WATER.x0 - e, WATER.x1 + e, DECK.z0, WATER.z0 - e]]) plane(x0, x1, z0, z1);
    const merged = mergeGeometries(list, false); for (const x of list) x.dispose();
    const m = new THREE.Mesh(rt.own(merged), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })));
    m.name = "hotel_deckTiles"; m.receiveShadow = true; m.userData.fadeOk = false; rt.add(m);
    return m;
}

export function buildPool(rt, K, col) {
    const D = rt.data;
    // the deck + the rail + the pool's tiles (the water itself: one translucent box)
    // (the deck in four pieces round the water — the water itself sits in the hole)
    for (const [x0, x1, z0, z1] of [[DECK.x0, WATER.x0, DECK.z0, DECK.z1], [WATER.x1, DECK.x1, DECK.z0, DECK.z1], [WATER.x0, WATER.x1, WATER.z1, DECK.z1], [WATER.x0, WATER.x1, DECK.z0, WATER.z0]])
        K.box(x1 - x0, 0.1, z1 - z0, "#E8E2D6", (x0 + x1) / 2, -0.05, (z0 + z1) / 2);
    for (const [w, d, x, z] of [[WATER.x1 - WATER.x0, 0.12, PX, WATER.z0], [WATER.x1 - WATER.x0, 0.12, PX, WATER.z1], [0.12, WATER.z1 - WATER.z0, WATER.x0, (WATER.z0 + WATER.z1) / 2], [0.12, WATER.z1 - WATER.z0, WATER.x1, (WATER.z0 + WATER.z1) / 2]])
        K.box(w, -WATER.y + 0.1, d, "#B3E5FC", x, WATER.y / 2, z);
    {   // the pool floor: tiles + moving light (caustics, a scrolling texture) · the surface: see-through, its ripples scroll the
        // other way, a lighter rim of foam where it meets the tiles · rings on the water where someone moves (pool of 6)
        const W = WATER.x1 - WATER.x0, Dp = WATER.z1 - WATER.z0, cz = (WATER.z0 + WATER.z1) / 2;
        const caus = waterTex(rt, true), rip = waterTex(rt, false);
        caus.repeat.set(W / 2.2, Dp / 2.2); rip.repeat.set(W / 3, Dp / 3);
        const fl = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, Dp)), rt.own(new THREE.MeshBasicMaterial({ map: caus, color: "#9FE3FF" })));
        fl.rotation.x = -Math.PI / 2; fl.position.set(PX, WATER.y + 0.01, cz); fl.name = "hotel_poolFloor"; rt.add(fl);
        const wm = rt.own(new THREE.MeshStandardMaterial({ color: "#29B6F6", map: rip, transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0.15, depthWrite: false, emissive: "#0B5E8A", emissiveIntensity: 0.25 }));
        const w = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, Dp)), wm);
        w.rotation.x = -Math.PI / 2; w.position.set(PX, WATER.top, cz); w.renderOrder = 2; w.name = "hotel_poolWater";
        rt.add(w); D.water = w; D.caus = caus; D.rip = rip;
        // the foam rim: a thin pale frame on the surface
        const rim = rt.own(new THREE.MeshBasicMaterial({ color: "#E1F5FE", transparent: true, opacity: 0.75, depthWrite: false }));
        for (const [rw, rd, x, z] of [[W, 0.14, PX, WATER.z0 + 0.07], [W, 0.14, PX, WATER.z1 - 0.07], [0.14, Dp, WATER.x0 + 0.07, cz], [0.14, Dp, WATER.x1 - 0.07, cz]]) {
            const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(rw, rd)), rim); m.rotation.x = -Math.PI / 2; m.position.set(x, WATER.top + 0.005, z); m.renderOrder = 3; rt.add(m);
        }
        const ringG = rt.own(new THREE.RingGeometry(0.42, 0.5, 28));
        D.rings = [];
        for (let i = 0; i < 6; i++) {
            const m = new THREE.Mesh(ringG, rt.own(new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0, depthWrite: false })));
            m.rotation.x = -Math.PI / 2; m.position.y = WATER.top + 0.01; m.renderOrder = 4; m.visible = false; rt.add(m);
            D.rings.push({ m, t: 0 });
        }
        D.ringI = 0;
    }
    deckTiles(rt);
    K.box(PW, 1.1, 0.08, "#B3E5FC", PX, 0.55, DECK.z0 + 0.1, { glass: true }).box(PW, 0.08, 0.14, "#ECEFF1", PX, 1.12, DECK.z0 + 0.1);
    for (const s of [-1, 1]) K.box(0.08, 1.1, PD, "#B3E5FC", PX + s * PW / 2, 0.55, 0, { glass: true });
    col("rail", DECK.x0 - 1, DECK.x1 + 1, DECK.z0 - 1, DECK.z0 + 0.35);
    // the back wall (the wing's lift tower) + the lift doors
    K.box(PW, 3.6, 0.3, "#F3EFE7", PX, 1.8, DECK.z1).box(1.6, 2.4, 0.1, "#B0BEC5", LIFT.x, 1.2, DECK.z1 - 0.2, { metal: 0.6, rough: 0.3 });
    col("liftWall", DECK.x0, DECK.x1, DECK.z1 - 0.3, DECK.z1 + 1);
    // loungers (white frames, red / cream cushions) + umbrellas
    for (const L of LOUNGERS) {
        // (ci/artpass2) a lounger, not a slab: two white side rails on four legs, the cushion with three stripes, a tilted back
        const cu = L.i % 2 ? "#C62828" : "#FFF8E1", st = L.i % 2 ? "#FFF8E1" : "#C62828";
        for (const sx of [-0.33, 0.33]) K.box(0.05, 0.06, 1.9, "#FAFAFA", L.x + sx, 0.27, L.z);
        for (const [sx, sz] of [[-0.33, -0.88], [0.33, -0.88], [-0.33, 0.88], [0.33, 0.88]]) K.box(0.05, 0.27, 0.05, "#FAFAFA", L.x + sx, 0.135, L.z + sz);
        K.box(0.62, 0.1, 1.8, cu, L.x, 0.35, L.z).box(0.62, 0.55, 0.1, cu, L.x, 0.55, L.z + 0.85, { rx: -0.5 });
        for (const dz of [-0.55, -0.1, 0.35]) K.box(0.63, 0.104, 0.12, st, L.x, 0.352, L.z + dz);
        col("lounger" + L.i, L.x - 0.38, L.x + 0.38, L.z - 0.98, L.z + 0.98);
    }
    for (const dx of [-5, 3.4]) { K.cyl(0.05, 0.05, 2.4, "#ECEFF1", PX + dx, 1.2, 4.3).cyl(0.02, 1.6, 0.7, dx < 0 ? "#C62828" : "#FFF8E1", PX + dx, 2.5, 4.3, { seg: 10 }); col("umb" + dx, PX + dx - 0.15, PX + dx + 0.15, 4.15, 4.45); }
    // the towel cart + Ziggy
    K.box(1.1, 0.9, 0.6, "#5D4037", PX - 7.6, 0.45, 4.6).box(1.0, 0.25, 0.5, "#FAFAFA", PX - 7.6, 1.0, 4.6);
    col("towels", PX - 8.2, PX - 7.0, 4.25, 4.95);
    D.ziggy = npc(rt, { id: "ziggy", zone: "pool", look: "man", x: PX - 7.6, z: 3.7, ry: Math.PI, top: "#FFF8E1", bot: "#C62828", hair: "#5D4037" });
    // a swimmer + a sunbather (the deck's regulars)
    D.swimmer = npc(rt, { id: "swimmer", zone: "pool", look: "woman", x: PX + 2.5, z: -2.6, ry: Math.PI / 2, y: WATER.top - 1.32, top: "#00838F", bot: "#00838F" });
    D.sunbather = npc(rt, { id: "sunbather", zone: "pool", look: "man", x: LOUNGERS[3].x, z: LOUNGERS[3].z + 0.2, ry: Math.PI, y: 0.42, pose: { lie: true }, top: "#FFB300", bot: "#1565C0" });
    // the sign over the lift
    const s = canvasPlane(rt.set, 3.0, 0.7, (g, w, h) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, w, h); drawLines(g, "THE POOL · ADULTS & KUGEL ONLY", w / 2, h / 2, Math.round(h * 0.34), "#C62828", { maxW: w * 0.94 }); }, { px: 512 });
    s.mesh.position.set(PX, 3.2, DECK.z1 - 0.17); s.mesh.rotation.y = Math.PI; rt.add(s.mesh);
    backdrop(rt);
    D.poolJet = jetSprite(rt);
}

/** The lift: lobby ⇄ the deck (a soft cut). */
export function goPool(rt) {
    const D = rt.data;
    if (D.atPool || D.inRoom || rt.disposed) return false;
    const swap = () => {
        D.lobbyBounds = D.lobbyBounds || rt.bounds;
        rt.bounds = { x0: DECK.x0 + 0.4, x1: DECK.x1 - 0.4, z0: DECK.z0 + 0.45, z1: DECK.z1 - 0.45 };
        rt.lulu.obj.position.set(LIFT.x, 0, LIFT.z - 1.0);
        rt.lulu.obj.rotation.y = Math.PI;
        if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI;
        D.atPool = true;
        rt.updateCamera(0, true);
    };
    dissolve(swap);
    if (!D.atPool) swap();
    emit("hotel:pool", { up: true });
    rt.timers.push({ once: true, t: 0.9, gate: false, fn: () => { if (!rt.disposed && D.atPool) rt.bubble(pick(POOL_LINES.arrive), rt.lulu.obj, 2.8); } });
    return true;
}
export function leavePool(rt, back) {
    const D = rt.data;
    if (!D.atPool || rt.disposed) return false;
    const swap = () => {
        rt.bounds = D.lobbyBounds;
        rt.lulu.obj.position.set(back.x + 1.2, 0, back.z);
        rt.lulu.obj.rotation.y = Math.PI / 2;
        if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI / 2;
        D.atPool = false;
        rt.updateCamera(0, true);
    };
    dissolve(swap);
    if (D.atPool) swap();
    return true;
}

export function poolHots(rt, back) {
    const D = rt.data, U = ctx.usables, towelLine = linePool(POOL_LINES.towel);
    rt.hot({ id: "poolLift", x: LIFT.x, z: LIFT.z - 0.9, r: 1.2, label: ic("down", "Ride down to the lobby"), action: r => leavePool(r, back) });
    rt.hot({ id: "towels", x: PX - 7.6, z: 3.0, r: 1.2, label: ic("hand", "Get a towel"), action: r => r.say(ATTENDANT.name, towelLine(), { emoji: "🧺" }) });
    rt.hot({ id: "poolView", x: PX - 3, z: DECK.z0 + 0.8, r: 1.4, label: ic("plane", "Watch the runway"), action: r => { poolJet(r); r.bubble(pick(POOL_LINES.view), r.lulu.obj, 3); } });
    const B0 = rt.bounds; rt.bounds = { x0: DECK.x0 + 0.4, x1: DECK.x1 - 0.4, z0: DECK.z0 + 0.45, z1: DECK.z1 - 0.45 };      // (see room.js: the deck's own walls while its ✋ are placed)
    if (U && U.attach) for (const L of LOUNGERS) {
        if (L.i === 3) continue;            // (the sunbather's)
        U.attach(rt, { id: "lounger" + L.i, kind: "lie", what: "lounger", label: s => ic(s ? "up" : "sun", s ? "Get up" : "Sunbathe"), x: L.x + 0.85, z: L.z - 0.2, r: 0.7, seat: { x: L.x, y: 0.35, z: L.z, ry: Math.PI }, col: "lounger" + L.i });
    }
    rt.bounds = B0;

}

function poolJet(rt) {
    const D = rt.data;
    if (!D.poolJet || D.poolJetT > 0) return;
    D.poolJetT = 7; D.poolJet.visible = true;
    tone(140, 1.6, "sawtooth", 0.02, 90);
}
function print(rt, x, z, yaw) {
    const D = rt.data;
    if (!D.prints) {
        D.prints = []; const g = rt.own(new THREE.CircleGeometry(0.07, 10)); g.scale(1, 1.7, 1);
        for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(g, rt.own(new THREE.MeshBasicMaterial({ color: "#8D8576", transparent: true, opacity: 0, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.visible = false; rt.add(m); D.prints.push({ m, t: 0 }); }
        D.printI = 0;
    }
    const P = D.prints[D.printI++ % D.prints.length], side = D.printI % 2 ? 0.1 : -0.1;
    P.m.position.x = x + Math.cos(yaw) * side; P.m.position.z = z - Math.sin(yaw) * side; P.m.rotation.z = yaw; P.m.visible = true; P.t = 3.5;
}
export function poolTick(rt, dt) {
    const D = rt.data;
    if (!D.poolJet) return;
    // the runway: a jet takes off now and then (the shared clock online — every swimmer sees the same one)
    if (!(D.poolJetT > 0)) rt.moment("poolJet", 16, 26, dt, () => { if (D.atPool) poolJet(rt); });
    if (D.poolJetT > 0) {
        D.poolJetT -= dt;
        const k = 1 - D.poolJetT / 7;
        D.poolJet.position.set(PX + 22 - k * 44, 1.6 + Math.max(0, k - 0.35) * 9, DECK.z0 - 8.8);
        D.poolJet.rotation.z = k > 0.35 ? 0.16 : 0;
        if (D.poolJetT <= 0) D.poolJet.visible = false;
    }
    // the water moves: the caustics on the floor drift one way, the surface ripples the other; the rings spread + fade
    if (D.caus && D.atPool) { D.caus.offset.x += dt * 0.03; D.caus.offset.y += dt * 0.018; D.rip.offset.x -= dt * 0.025; D.rip.offset.y += dt * 0.012; }
    if (D.rings) for (const R of D.rings) {
        if (!(R.t > 0)) continue;
        R.t -= dt; const k = 1 - R.t / R.T, sc = (R.big ? 0.6 : 0.4) + k * (R.big ? 3.2 : 1.8);
        R.m.scale.set(sc, sc, 1); R.m.material.opacity = 0.7 * (1 - k);
        if (R.t <= 0) R.m.visible = false;
    }
    // in the water: a splash + a big ring going in, rings while she swims, a gentle bob (she's in to her shoulders)
    const o = rt.lulu.obj.position, wet = D.atPool && poolGround(o.x, o.z) != null && o.y < -0.4;
    if (wet && !D.wet) { ring(rt, o.x, o.z, true); ring(rt, o.x + 0.3, o.z - 0.2, false); rt.burst({ x: o.x, y: 0.05, z: o.z }, ["#E1F5FE", "#B3E5FC", "#FFFFFF"], 16, 2.2, 0.06); tone(300, 0.2, "sine", 0.05, 120); if (!D.swam) { D.swam = true; rt.bubble(pick(POOL_LINES.swim), rt.lulu.obj, 2.6); emit("hotel:swim", {}); emit("stat", { id: "hotelSwims", n: 1 }); } }
    D.wet = wet;
    if (wet && rt.lulu && typeof rt.lulu.act === "function" && rt.lulu.acting !== "paddle") rt.lulu.act("paddle");
    if (wet) { D.ripT = (D.ripT || 0) - dt; if (D.ripT <= 0) { D.ripT = 0.7; ring(rt, o.x, o.z, false); } }
    // getting out: wet footprints for a few steps (dark marks on the deck that fade)
    if (D.wasWet && !wet && D.atPool) D.drip = 2.2;
    D.wasWet = wet;
    if (D.drip > 0) { D.drip -= dt; D.stepT = (D.stepT || 0) - dt; if (D.stepT <= 0) { D.stepT = 0.32; print(rt, o.x, o.z, rt.lulu.obj.rotation.y); } }
    if (D.prints) for (const P of D.prints) if (P.t > 0) { P.t -= dt; P.m.material.opacity = 0.35 * Math.min(1, P.t / 1.5); if (P.t <= 0) P.m.visible = false; }
    // the swimmer does slow lengths (her own little loop)
    if (D.swimmer) {
        const t = rt.t * 0.22, a = D.swimmer.a; a.x = PX + Math.sin(t) * 4; a.ry = Math.cos(t) > 0 ? Math.PI / 2 : -Math.PI / 2; a.walk = 0.35; a.phase += dt * 2.2;
        a.y = WATER.top - 1.32 + Math.sin(rt.t * 2.1) * 0.03;
        if (D.atPool) { D.swimRing = (D.swimRing || 0) - dt; if (D.swimRing <= 0) { D.swimRing = 1.1; ring(rt, a.x, a.z, false); } }
    }
}
