// 🎞️ PLACES THAT MOVE (ci/alive; the owner: "Some places can be missing animation prob."). The people half is core —
// core/idles.js inside every core/people.js Person (weight shift, a look around, idle clips by role, heads that turn).
// This feature is the rest:
//   • ROOM LOOPS — a room with nothing moving gets a wall clock on its back wall (the hands on the WORLD clock: a game
//     hour is ~75 real seconds, so the minute hand visibly creeps) and, under a real ceiling, a slow ceiling fan.
//     Placed by raycasting the room's own set (the back wall straight behind the middle, the ceiling above it), so they
//     follow any room's layout; skipped where a room already has its own (a node called *Clock* / *Fan*), and in rooms
//     other branches own (SKIP). `ctx.alive.loop(rt, "clock" | "fan", { x, y, z, ry })` lets a room place one itself.
//   • REACTIONS — people near her react when she does something: a honk, a roll / slide / vault, a jump, an item used
//     (core/idles.js reactNear: the close ones flinch, the rest turn to look, a few clap a roll / shrug at a honk).
// Off: ?alive=0 (the loops + reactions; ?idle=0 turns the people's idles off).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { hourNow, hourOf, worldClockAt } from "../../core/daytime.js";
import { reactNear, IDLE, LIVE } from "../../core/idles.js";

export const ALIVE = {
    on: !(typeof location !== "undefined" && /[?&]alive=0\b/.test(location.search)),
    // rooms another branch owns (casino, hotel, the JFK terminal: hooks only) or is rebuilding (houses: ci/housetypes · shops: ci/shops3)
    SKIP: new Set(["guysStairs", "home", "casino", "hotel", "terminal", "shopsPizza", "shopsBakery", "storefront", "clothesShop"]),
    built: [], reacts: 0,
};

const RAY = new THREE.Raycaster(), O = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3();
const visible = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
/** The first visible surface from (o) along (d) in the room's set (not a person, not her) → { point, n } or null. */
function cast(rt, o, d, far) {
    RAY.set(o, d); RAY.far = far;
    const skip = new Set();
    if (rt.lulu) rt.lulu.obj.traverse(x => skip.add(x));
    for (const q of rt.people) q.p.obj.traverse(x => skip.add(x));
    const meshes = [];
    rt.set.scene.traverse(x => { if (x.isMesh && !x.isInstancedMesh && !skip.has(x)) meshes.push(x); });
    const hits = RAY.intersectObjects(meshes, false);
    for (const h of hits) {
        if (!visible(h.object) || !h.face) continue;
        if (h.object.material && h.object.material.transparent && h.object.material.opacity < 0.5) continue;
        N.copy(h.face.normal).transformDirection(h.object.matrixWorld);
        return { point: h.point.clone(), n: N.clone() };
    }
    return null;
}

// ── the props (code-built, a few boxes each; materials + geometry freed with the room) ──
function mat(rt, color, opts = {}) { return rt.set.own(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, opts))); }
function geo(rt, g) { return rt.set.own(g); }
/** A geometry painted one colour (vertex colours, un-indexed) — so a prop's fixed parts merge into ONE draw. */
function tinted(geom, color) {
    const c = new THREE.Color(color), n = geom.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    geom.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return geom.index ? geom.toNonIndexed() : geom;
}
/** The wall clock: TWO draws — the face, rim, twelve ticks and the pin are one merged mesh (they were 15 of its 18: a shop
 *  that opens on a picture of the whole room went 20 draws over its budget), plus the three hands that turn (one instanced draw). */
const _hand = new THREE.Matrix4();
function buildClock(rt) {
    const g = new THREE.Group();
    g.name = "AliveClock";
    const parts = [];
    parts.push(tinted(new THREE.CylinderGeometry(0.25, 0.25, 0.035, 28).rotateX(Math.PI / 2), "#FBF8EF"));
    parts.push(tinted(new THREE.TorusGeometry(0.255, 0.028, 8, 28).translate(0, 0, 0.012), "#3E2C23"));
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        parts.push(tinted(new THREE.BoxGeometry(0.018, 0.045, 0.006).rotateZ(-a).translate(Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0.021), "#37474F"));
    }
    parts.push(tinted(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10).rotateX(Math.PI / 2).translate(0, 0, 0.034), "#D32F2F"));
    const body = mergeGeometries(parts, false);
    for (const q of parts) q.dispose();
    g.add(new THREE.Mesh(geo(rt, body), mat(rt, "#FFFFFF", { roughness: 0.55, vertexColors: true })));
    // (the three hands are one draw: a box each, long and thin by its own matrix; u.h / u.m / u.s are what turns, u.set() writes them down)
    const U = g.userData, hands = new THREE.InstancedMesh(geo(rt, new THREE.BoxGeometry(1, 1, 1)), mat(rt, "#FFFFFF"), 3), L = [];
    const hand = (len, w, color, z) => { const o = new THREE.Object3D(); o.position.z = z; hands.setColorAt(L.length, new THREE.Color(color)); L.push([o, new THREE.Matrix4().makeScale(w, len, 0.008).setPosition(0, len / 2 - 0.02, 0)]); return o; };
    U.h = hand(0.13, 0.026, "#263238", 0.026);
    U.m = hand(0.19, 0.016, "#263238", 0.026);
    U.s = hand(0.2, 0.006, "#D32F2F", 0.03);
    U.set = () => { L.forEach(([o, box], i) => { o.updateMatrix(); hands.setMatrixAt(i, _hand.multiplyMatrices(o.matrix, box)); }); hands.instanceMatrix.needsUpdate = true; };
    U.set(); hands.frustumCulled = false; rt.set.own(hands); g.add(hands);
    return g;
}
/** The ceiling fan: ONE draw — the rod + the hub are round, so the whole fan spins with its blades (they were 6 meshes:
 *  a room's draw budget — the lanes' ≤ 45 — went over); the two colours ride on vertex colours. */
function buildFan(rt, drop) {
    const g = new THREE.Group();
    g.name = "AliveFan";
    const part = (geom, color) => {
        const c = new THREE.Color(color), n = geom.attributes.position.count, a = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
        geom.setAttribute("color", new THREE.BufferAttribute(a, 3));
        return geom.index ? geom.toNonIndexed() : geom;
    };
    const parts = [];
    parts.push(part(new THREE.CylinderGeometry(0.02, 0.02, drop, 8).translate(0, drop / 2, 0), "#5D4037"));
    parts.push(part(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 14), "#5D4037"));
    const m4 = new THREE.Matrix4(), rx = new THREE.Matrix4(), ry = new THREE.Matrix4(), tx = new THREE.Matrix4();
    for (let i = 0; i < 4; i++) {
        // (as before: a blade 0.38 out, pitched 0.12, on an arm turned a quarter each, the set 3 cm below the hub's middle)
        m4.makeTranslation(0, -0.03, 0).multiply(ry.makeRotationY(i * Math.PI / 2)).multiply(tx.makeTranslation(0.38, 0, 0)).multiply(rx.makeRotationX(0.12));
        parts.push(part(new THREE.BoxGeometry(0.62, 0.015, 0.13).applyMatrix4(m4), "#8D6E63"));
    }
    const geom = mergeGeometries(parts, false);
    for (const q of parts) q.dispose();
    const fan = new THREE.Mesh(geo(rt, geom), mat(rt, "#FFFFFF", { roughness: 0.6, metalness: 0.15, vertexColors: true }));
    g.add(fan);
    g.userData.blades = fan;
    return g;
}

/** Put a loop in a room: kind "clock" | "fan" at { x, y, z, ry } (the room's set space). → the object */
function loop(rt, kind, at) {
    const d = rt.data.alive || (rt.data.alive = { loops: [] });
    const o = kind === "fan" ? buildFan(rt, at.drop || 0.3) : buildClock(rt);
    o.position.set(at.x, at.y, at.z);
    o.rotation.y = at.ry || 0;
    rt.set.add(o);
    d.loops.push({ kind, o });
    return o;
}

const BX = new THREE.Box3(), CLOCK_R = 0.25;
/** A board, a sign, a poster its room hung up by itself: a flat picture drawn on a canvas (the realtor's listings had the clock on their corner). */
const drawn = o => !!(o.visible && o.geometry && o.geometry.type === "PlaneGeometry" && o.material && o.material.map && o.material.map.isCanvasTexture);
/** Where a room's clock hangs: the middle of the back wall, or the next free piece of it. (It hung in front of whatever was in the
 *  middle: over half the menu of the plane's bar, on a window's post.) A free piece = flat wall behind the whole face and no
 *  sign / menu / poster / screen under it. → { point, n } | null (then the walls are full: no clock) */
function clockWall(rt, cx, cz, painted = false) {
    const signs = [], y = 2.25, b = rt.bounds; let loose = null, big = 0;
    // (painted: a whole wall drawn on one canvas — the Dent's — is a wall, not a sign. Only where nothing else is free: a movie screen is as big)
    rt.set.scene.traverse(o => { if (!o.isMesh || !(o.userData.keepClear || drawn(o))) return; BX.setFromObject(o);
        if (Math.max(BX.max.x - BX.min.x, BX.max.z - BX.min.z) * (BX.max.y - BX.min.y) > 12) { big++; if (painted) return; } signs.push(BX.clone()); });
    // (the back wall first, then the two side walls: dir = the way to the wall, along = the way along it)
    for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0]]) {
        const wall = (a, yy) => { const w = cast(rt, O.set(cx + (dz ? a : 0), yy, cz + (dx ? a : 0)), D.set(dx, 0, dz), 14); return w && -(w.n.x * dx + w.n.z * dz) > 0.7 ? { point: w.point.clone(), n: w.n.clone(), at: w.point.x * dx + w.point.z * dz } : null; };
        for (const a of [0, -0.6, 0.6, -1.2, 1.2, -1.9, 1.9, -2.7, 2.7]) {
            if (dz ? cx + a < b.x0 + 0.1 || cx + a > b.x1 - 0.1 : cz + a < b.z0 + 0.1 || cz + a > b.z1 - 0.1) continue;
            const w = wall(a, y); if (!w) continue;
            const p = w.point, R = CLOCK_R, ex = dx ? 0.4 : R, ez = dz ? 0.4 : R;
            if (signs.some(q => q.min.x < p.x + ex && q.max.x > p.x - ex && q.min.y < y + R && q.max.y > y - R && q.min.z < p.z + ez && q.max.z > p.z - ez)) continue;
            if ([[-R, 0], [R, 0], [0, R], [0, -R]].every(([u, v]) => { const q = wall(a + u, y + v); return q && Math.abs(q.at - w.at) < 0.03; })) return w;
            if (!loose && dz) loose = w;          // (nothing flat anywhere: a free spot on the back wall, as it always was)
        }
    }
    return loose || (big && !painted ? clockWall(rt, cx, cz, true) : null);
}

function autoLoops(rt) {
    if (!ALIVE.on || ALIVE.SKIP.has(rt.def.id) || (rt.data.alive && rt.data.alive.auto)) return;
    (rt.data.alive || (rt.data.alive = { loops: [] })).auto = true;
    let hasClock = false, hasFan = false;
    rt.set.scene.traverse(o => { if (/clock/i.test(o.name)) hasClock = true; if (/fan/i.test(o.name) && !/fanc/i.test(o.name)) hasFan = true; });
    rt.set.scene.updateMatrixWorld(true);
    const b = rt.bounds, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    const out = [];
    if (!hasClock) {
        const w = clockWall(rt, cx, cz);
        if (w) {
            const ry = Math.atan2(w.n.x, w.n.z);
            loop(rt, "clock", { x: w.point.x + w.n.x * 0.025, y: w.point.y, z: w.point.z + w.n.z * 0.025, ry });
            out.push("clock");
        }
    }
    if (!hasFan) {
        const c = cast(rt, O.set(cx, 1.7, cz + (b.z1 - b.z0) * 0.12), D.set(0, 1, 0), 5);
        if (c && c.n.y < -0.7 && c.point.y >= 3.0) {
            loop(rt, "fan", { x: c.point.x, y: c.point.y - 0.32, z: c.point.z, drop: 0.32 });
            out.push("fan");
        }
    }
    if (out.length) ALIVE.built.push(rt.def.id + ":" + out.join("+"));
    if (ALIVE.built.length > 40) ALIVE.built.shift();
}

/** Every frame inside a room (interiors engine): the clock's hands on the world clock, the fan's blades. */
function tick(rt, dt) {
    const d = rt.data.alive;
    if (!d || !d.loops.length) return;
    let h = null;
    for (const L of d.loops) {
        if (L.kind === "fan") { L.o.userData.blades.rotation.y += dt * 3.2; continue; }
        if (h == null) { h = hourNow(); if (h == null) h = hourOf(worldClockAt(Date.now())); }
        const u = L.o.userData, mins = (h % 1) * 60;
        u.h.rotation.z = -((h % 12) / 12) * Math.PI * 2;
        u.m.rotation.z = -(mins / 60) * Math.PI * 2;
        // (the red hand ticks real seconds, like any wall clock — calm, and always something moving)
        u.s.rotation.z = -(Math.floor(Date.now() / 1000) % 60) / 60 * Math.PI * 2;
        u.set();
    }
}

on("interior:enter", () => { const rt = current(); if (rt) { try { autoLoops(rt); } catch (e) { console.error("[alive] loops", e); } } });

// ── reactions: people near her react to what she does ──
function herPos() {
    const rt = current();
    if (rt && rt.lulu && ctx.state === "interior") return rt.lulu.worldXZ ? rt.lulu.obj.getWorldPosition(O) : null;
    if (ctx.foot && ctx.foot.active && ctx.foot.pos) return ctx.foot.pos;
    return ctx.car && ctx.car.pos || null;
}
function react(kind) {
    if (!ALIVE.on || !IDLE.on) return 0;
    const p = herPos();
    if (!p) return 0;
    const n = reactNear(kind, p.x, p.z);
    ALIVE.reacts += n;
    return n;
}
on("honk", e => { if (!e || !e.selfDrive) react("honk"); });
on("moves:move", e => { if (e && (e.id === "roll" || e.id === "slide" || e.id === "vault")) react("roll"); });
on("foot:jump", () => react("jump"));
on("houseitems:use", () => react("item"));

// ── outdoors: townspeople (the Persons — cameos, the family, shopkeepers on the street, the crew) look at her as she
//    walks close, then back to what they were doing (a few times a second, no allocation) ──
let scanT = 0;
hook("hud", dt => {
    if ((scanT -= dt) > 0) return;
    scanT = 0.25;
    // (people nobody has updated for 3 s — a room closed, a cameo gone — leave the list, so it never holds them)
    const t0 = performance.now(), L = LIVE.list;
    for (let i = L.length - 1; i >= 0; i--) if (t0 - L[i].seenAt > 3000) { L[i].inLive = false; L.splice(i, 1); }
    if (!ALIVE.on || !IDLE.on || ctx.state === "interior" || !ctx.foot || !ctx.foot.active || !ctx.foot.pos) return;
    const f = ctx.foot.pos, now = performance.now();
    for (const p of LIVE.list) {
        if (p.idleOn === false || p.action || !p.obj.parent || now - p.seenAt > 1000 || (p.noticeAt && now < p.noticeAt)) continue;
        const w = p.worldXZ();
        if ((w.x - f.x) ** 2 + (w.z - f.z) ** 2 > 12) continue;
        p.lookAt(f.x, f.z, 2.2, true);
        p.noticeAt = now + 7000 + Math.random() * 5000;
    }
});

ctx.alive = { ALIVE, loop, tick, react, autoLoops };
