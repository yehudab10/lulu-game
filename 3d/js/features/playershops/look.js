// features/playershops/look.js — 🎨🎞️ HOW HER SHOP LOOKS + MOVES (ci/shops2 stage 2; the owner: "more animation,
// improved graphics"). The room (room.js) asks this module to dress itself:
//   • per KIND its own props (models.js › KIND_PROPS: a kugel shop's deck ovens + steam table, a bakery's glass case +
//     bread racks, a sushi bar, a pegboard, a balloon ceiling, a tyre stack) — merged into ≤ 3 meshes;
//   • 3 LOOKS per kind (floor / walls / accent): built here, chosen by `sh.look`; not priced or sold yet (stage 3's OK);
//   • the goods as small models: ONE InstancedMesh per good (models.js › goodGeo) — a full shelf of four goods = 4 draws;
//   • the back room's boxes: one InstancedMesh;
//   • the loop animated on ctx.anim (core/anim.js — game time, throttled by the graphics level): goods popping onto a
//     shelf, a box dropping into the back room, the oven door + its glow + a tray, the till drawer, the shutter rolling
//     up when she opens for the day, the clerk walking counter ↔ shelf; and Lulu's own gestures (person.act place / reach).
// And Feldman's depot as a real little warehouse whose roll-up door goes up as she walks over (depot.js asks).
// Service: ctx.playershops.look { stats(), oven(on), till(), shelfPop(slot), depotParts(), debug }.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { goodGeo, boxGeo, KIND_PROPS, Kit, vcMat, registerKit, ovenKit, depotKit } from "./models.js";
import { SHELF, KINDS } from "./data.js";

/** 3 looks per kind: [floor, walls (shop floor), walls (back room), accent] — the first is the default. */
export const LOOKS = {
    kugel: [{ id: "classic", name: "Bubbe's kitchen", floor: "#D7C4A3", wall: "#FFF1D0", back: "#E0D6C8", accent: "#F9A825" },
        { id: "diner", name: "Kugel diner", floor: "#B0BEC5", wall: "#FFE0B2", back: "#CFD8DC", accent: "#D84315" },
        { id: "deli", name: "The old deli", floor: "#8D6E63", wall: "#F1E4C8", back: "#D7CCC8", accent: "#6D4C41" }],
    cake: [{ id: "pink", name: "Pink frosting", floor: "#F3E5F5", wall: "#FCE4EC", back: "#EDE7F6", accent: "#EC407A" },
        { id: "french", name: "Pâtisserie", floor: "#ECEFF1", wall: "#E8F5E9", back: "#E0E0E0", accent: "#2E7D32" },
        { id: "rustic", name: "Rustic bakery", floor: "#A1887F", wall: "#FFF3E0", back: "#D7CCC8", accent: "#8D5524" }],
    sushi: [{ id: "wood", name: "Cedar bar", floor: "#BCAAA4", wall: "#F5F5F0", back: "#D7CCC8", accent: "#26A69A" },
        { id: "night", name: "Tokyo night", floor: "#455A64", wall: "#263238", back: "#37474F", accent: "#E53935" },
        { id: "zen", name: "Zen garden", floor: "#D7D2C4", wall: "#EEF2E6", back: "#E0E0E0", accent: "#558B2F" }],
    handy: [{ id: "shop", name: "Hardware store", floor: "#A1887F", wall: "#EFEBE9", back: "#D7CCC8", accent: "#5D4037" },
        { id: "garage", name: "Garage", floor: "#9E9E9E", wall: "#CFD8DC", back: "#B0BEC5", accent: "#F9A825" },
        { id: "barn", name: "Red barn", floor: "#8D6E63", wall: "#FFEBEE", back: "#D7CCC8", accent: "#C62828" }],
    party: [{ id: "confetti", name: "Confetti", floor: "#EDE7F6", wall: "#FFF8E1", back: "#E1F5FE", accent: "#7E57C2" },
        { id: "disco", name: "Disco", floor: "#311B92", wall: "#4A148C", back: "#4527A0", accent: "#FFD600" },
        { id: "simcha", name: "Simcha hall", floor: "#E0E0E0", wall: "#E3F2FD", back: "#ECEFF1", accent: "#1565C0" }],
    carcare: [{ id: "pit", name: "Pit stop", floor: "#9E9E9E", wall: "#E3F2FD", back: "#CFD8DC", accent: "#1565C0" },
        { id: "chrome", name: "Chrome", floor: "#CFD8DC", wall: "#ECEFF1", back: "#B0BEC5", accent: "#455A64" },
        { id: "racing", name: "Racing stripes", floor: "#424242", wall: "#FFEBEE", back: "#BDBDBD", accent: "#D32F2F" }],
};
export const lookOf = (kindId, sh) => { const L = LOOKS[kindId] || LOOKS.kugel; return L[Math.max(0, Math.min(L.length - 1, (sh && sh.look) | 0))]; };

// ── the room's dressing ──────────────────────────────────────────────────────────────────────────────────────────
const T = { rt: null, V: null };            // the room being dressed (one at a time)
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _e = new THREE.Euler();
const anim = () => ctx.anim;

/** Dress the room: rt (the interior), kindId, B (rooms()), SF / BR (the two rooms' centres), sh (her shop or null). */
export function dress(rt, kindId, B, SF, BR, sh, { owner = false, units = [], levels = [], room = null } = {}) {
    const V = { rt, kindId, B, SF, BR, units, levels, goods: new Map(), slots: [], key: "", stockN: -1, props: 0, mat: rt.own(vcMat()), parts: [], owner, room, mute: {} };
    T.rt = rt; T.V = V;
    rt.data.LOOK = V;
    const L = lookOf(kindId, sh);
    // the kind's props (shop-floor coordinates → room coordinates: + SF on x)
    const solid = new Kit(), glass = new Kit(), glow = new Kit();
    const f = KIND_PROPS[kindId] || KIND_PROPS.kugel;
    const cols = f(solid, glass, glow) || [];
    V.props = solid.parts.length + glass.parts.length + glow.parts.length;
    // the register on the counter (its drawer slides — its own mesh)
    const drawerGeo = registerKit(solid, 2.05, 0.95, 0.2);
    // the back room's oven (baking kinds): its door hinges down; a glow inside while it bakes
    let doorGeo = null;
    if (KINDS[kindId] && KINDS[kindId].bake) doorGeo = ovenKit(solid, BR - SF + 1.9, -2.8 + 0.45);
    // an accent stripe along the shop floor's walls (the look's colour)
    solid.box(6.0, 0.18, 0.04, L.accent, 0, 2.3, -2.72);
    // (shop-floor props sit at x + SF: shift the merged geometry once)
    const add = (geo, mat, name) => { if (!geo) return null; const m = new THREE.Mesh(rt.own(geo), mat); m.name = name; m.position.x = SF; m.castShadow = false; m.receiveShadow = true; rt.add(m); V.parts.push(m); return m; };
    add(solid.done(), V.mat, "PS_props");
    add(glass.done(), rt.own(vcMat({ transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.1, depthWrite: false })), "PS_glass");
    V.glowMesh = add(glow.done(), rt.own(vcMat({ emissive: new THREE.Color("#FF8F00"), emissiveIntensity: 0.8 })), "PS_glow");
    for (const [x0, x1, z0, z1] of cols) B.col("prop" + x0 + z0, SF + x0, SF + x1, z0, z1);
    // the till drawer
    V.drawer = new THREE.Mesh(rt.own(drawerGeo), V.mat); V.drawer.position.set(SF + 2.05, 0.97, 0.2); V.drawer.name = "PS_drawer"; rt.add(V.drawer);
    // the oven door + its glow (hidden until it bakes)
    if (doorGeo) {
        const piv = new THREE.Group(); piv.position.set(BR + 1.9, 0.2, -2.8 + 0.45 + 0.38); rt.add(piv);
        V.ovenDoor = new THREE.Mesh(rt.own(doorGeo), V.mat); piv.add(V.ovenDoor); V.ovenPivot = piv;
        V.ovenGlow = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.6, 0.38)), rt.own(new THREE.MeshBasicMaterial({ color: "#FF9800", transparent: true, opacity: 0, toneMapped: false })));
        V.ovenGlow.position.set(BR + 1.9, 0.52, -2.8 + 0.45 + 0.36); rt.add(V.ovenGlow);
        V.tray = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.5, 0.03, 0.4)), rt.own(new THREE.MeshStandardMaterial({ color: "#B0BEC5", metalness: 0.4, roughness: 0.4 })));
        V.tray.position.set(BR + 1.9, 0.42, -2.8 + 0.45); rt.add(V.tray);
    }
    // the shutter over the door: rolled up, unless she's opening for the day (then it rolls up as she walks in)
    const sg = new Kit(); for (let i = 0; i < 11; i++) sg.box(1.3, 0.2, 0.04, i % 2 ? "#90A4AE" : "#B0BEC5", 0, -0.1 - i * 0.2, 0);
    V.shutter = new THREE.Mesh(rt.own(sg.done()), V.mat); V.shutter.name = "PS_shutter";
    V.shutter.position.set(B.doorX, 2.3, 2.65); rt.add(V.shutter);
    const today = new Date().toDateString();
    if (owner && sh && sh.opened !== today) {
        sh.opened = today;
        V.shutter.scale.y = 1;
        if (anim()) anim().to(V.shutter, { "scale.y": 0.05 }, { dur: 1.1, delay: 0.35, ease: "inOut", key: "shutter" });
        else V.shutter.scale.y = 0.05;
        V.shutterOpened = true;
        share("open", { d: today }, 30);
    } else { V.shutter.scale.y = 0.05; V.shutterOpened = true; }
    // the back room's boxes: one instanced mesh (≤ 12 shown)
    V.boxes = new THREE.InstancedMesh(boxGeo(), V.mat, 12); V.boxes.count = 0; V.boxes.name = "PS_boxes"; V.boxes.frustumCulled = false; rt.add(V.boxes);
    V.boxDrop = [];
    return V;
}

// ── the goods on the shelves: one InstancedMesh per good ─────────────────────────────────────────────────────────
function goodMesh(V, g) {
    let m = V.goods.get(g);
    if (m) return m;
    m = new THREE.InstancedMesh(goodGeo(g), V.mat, SHELF.slots * SHELF.perSlot + 8);
    m.count = 0; m.name = "PS_good_" + g; m.frustumCulled = false;
    V.rt.add(m); V.goods.set(g, m);
    return m;
}
const HCACHE = new Map();
/** A good's height (its model's bounding box) — for stacking a second layer. */
function goodH(g) { if (HCACHE.has(g)) return HCACHE.get(g); const geo = goodGeo(g); if (!geo.boundingBox) geo.computeBoundingBox(); const h = geo.boundingBox.max.y - Math.min(0, geo.boundingBox.min.y); HCACHE.set(g, h); return h; }
const slotPop = new Map();        // slot → scale 0…1 (a tween in progress)
/** Lay the goods out from the shelf array ([{ g, n }] per slot). Slots whose count grew pop in. */
export function layGoods(shelf, force = false) {
    const V = T.V;
    if (!V) return;
    const key = shelf.map(x => (x ? x.g + x.n : "-")).join(",");
    if (!force && key === V.key) return;
    const prev = V.prevN || [];
    V.prevN = shelf.map(x => (x ? x.n : 0));
    V.key = key;
    V.lastShelf = shelf;
    if (!force) shelf.forEach((x, i) => { if (x && x.n > (prev[i] || 0)) { shelfPop(i); if (V.owner && ctx.time - (V.popAt || -9) > 1.5) { V.popAt = ctx.time; share("pop", { s: i }, 1); } } });
    writeGoods();
}
function writeGoods() {
    const V = T.V, shelf = V.lastShelf || [];
    for (const m of V.goods.values()) m.count = 0;
    shelf.forEach((x, i) => {
        if (!x || x.n <= 0) return;
        const u = Math.floor(i / 6), j = i % 6, col = j % 3, lev = Math.floor(j / 3);
        const unit = V.units[u];
        if (!unit) return;
        unit.updateMatrix();
        const m = goodMesh(V, x.g), k = slotPop.has(i) ? slotPop.get(i) : 1;
        for (let n = 0; n < Math.min(SHELF.perSlot, x.n); n++) {
            // 2 across × 2 deep, then a second layer on top (shops2: 6 a spot)
            const row = Math.floor(n / 2) % 2, layer = Math.floor(n / 4);
            const lx = -0.44 + col * 0.44 + ((n % 2) * 0.2 - 0.1), ly = V.levels[lev] + 0.025 + layer * (goodH(x.g) + 0.01), lz = 0.02 + (row ? 0.1 : -0.06);
            _l.compose(_v.set(lx, ly, lz), _q.setFromEuler(_e.set(0, (n * 0.37) % 0.4 - 0.2, 0)), _s.setScalar(Math.max(0.001, k)));
            _m.multiplyMatrices(unit.matrix, _l);
            if (m.count < m.instanceMatrix.count) m.setMatrixAt(m.count++, _m);
        }
    });
    for (const m of V.goods.values()) m.instanceMatrix.needsUpdate = true;
}
/** Slot i's goods pop onto the shelf (a squash-in on game time). */
export function shelfPop(i) {
    const V = T.V; if (!V || !anim()) return null;
    const p = { k: 0.01 };
    slotPop.set(i, p.k);
    return anim().to(p, { k: 1 }, { dur: 0.42, ease: "back", key: "pop" + i, onUpdate: () => { slotPop.set(i, p.k); writeGoods(); }, onDone: () => { slotPop.delete(i); writeGoods(); } });
}
/** The back room: n boxes (≤ 12); a new one drops in from above. */
export function layBoxes(n) {
    const V = T.V; if (!V || !V.boxes) return;
    n = Math.min(12, n);
    if (V.stockN === n) return;
    const grew = V.stockN >= 0 && n > V.stockN;
    const from = V.stockN < 0 ? n : V.stockN;
    V.stockN = n;
    const place = (k, dy = 0) => { _l.compose(_v.set(V.BR - 2.3 + (k % 3) * 0.6, Math.floor(k / 3) % 3 * 0.43 + dy, -5.6 / 2 + 0.4 + Math.floor(k / 9) * 0.5), _q.setFromEuler(_e.set(0, (k % 4) * 0.12, 0)), _s.setScalar(1)); V.boxes.setMatrixAt(k, _l); };
    for (let k = 0; k < n; k++) place(k);
    V.boxes.count = n; V.boxes.instanceMatrix.needsUpdate = true;
    if (grew && anim()) for (let k = from; k < n; k++) {
        const p = { y: 0.9 };
        place(k, p.y);
        anim().to(p, { y: 0 }, { dur: 0.45, delay: (k - from) * 0.12, ease: "bounce", key: "box" + k, onUpdate: () => { place(k, p.y); V.boxes.instanceMatrix.needsUpdate = true; } });
    }
}
/** The oven: open (the door hinges down, it glows, the tray goes in) / shut (the tray slides out golden). */
export function oven(on) {
    const V = T.V; if (!V || !V.ovenPivot || !anim()) return false;
    anim().hinge(V.ovenPivot, "x", on ? 1.35 : 0, { dur: 0.45, key: "ovenDoor" });
    anim().to(V.ovenGlow.material, { opacity: on ? 0.85 : 0 }, { dur: on ? 0.8 : 0.3, key: "ovenGlow" });
    if (V.tray) anim().to(V.tray, { "position.z": -2.8 + 0.45 + (on ? 0 : 0.55) }, { dur: 0.5, delay: on ? 0 : 0.35, key: "tray" });
    if (V.glowMesh) anim().pulse(V.glowMesh, { amount: 0.02, dur: 0.3 });
    V.ovenOn = !!on;
    share("oven", { on: on ? 1 : 0 }, 3);
    return true;
}
/** The till: the drawer slides out and back (a sale, a tip). */
export function till(fromRoom = false) {
    const V = T.V; if (!V || !V.drawer || !anim()) return false;
    if (!fromRoom) share("till", { t: Date.now() }, 1);
    V.drawer.position.z = 0.2;
    return !!anim().to(V.drawer, { "position.z": 0.42 }, { dur: 0.22, ease: "out", yoyo: true, key: "drawer" });
}
/** Mrs. Zissel, the clerk: walks counter ↔ a shelf and reaches, now and then (a person record from rt.person). */
export function clerkTick(rec, dt) {
    const V = T.V; if (!V || !rec) return;
    const c = rec.clerk || (rec.clerk = { t: 3, leg: 0 });
    c.t -= dt;
    if (c.t > 0) return;
    const stops = [[V.SF + 1.6, -0.5], [V.SF + 0.0, -1.9], [V.SF - 1.9, -0.3], [V.SF + 1.6, -0.5]];
    const [x, z] = stops[c.leg = (c.leg + 1) % stops.length];
    const o = rec.p.obj, d = Math.hypot(x - o.position.x, z - o.position.z), dur = Math.max(0.6, d / 1.1);
    o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z);
    rec.pose.walk = 1;
    if (anim()) anim().to(o.position, { x, z }, { dur, ease: "inOut", key: "clerk", onDone: () => { rec.pose.walk = 0; rec.home.x = x; rec.home.z = z; if (rec.p.act) rec.p.act(c.leg % 2 ? "reach" : "place"); } });
    c.t = dur + 3 + Math.random() * 3;
}
export function undress() { T.rt = null; T.V = null; slotPop.clear(); }

// ── 👀 golden rule 11: what she does in her shop, seen by whoever's in it with her (ctx.roomMemory — a room note each:
//    the shutter (30 min: a late visitor finds it up), the oven (3 min), a sale's till, goods going on a shelf (≤ 1 a 1.5 s).
//    Every screen in the room plays the same animation; offline / alone it's this screen only. ──
function share(key, data, mins) {
    const V = T.V;
    if (!V || !V.room || !ctx.roomMemory || !ctx.roomMemory.remember) return;
    V.mute[key] = ctx.time;
    try { ctx.roomMemory.remember(V.room, key, data, { mins }); } catch (e) { /* offline */ }
}
on("room:mem", e => {
    const V = T.V;
    if (!V || !e || e.room !== V.room || !e.data) return;
    if (V.mute[e.key] != null && ctx.time - V.mute[e.key] < 0.6) return;          // (my own note coming back)
    if (e.key === "oven") { const was = V.room; V.room = null; oven(!!e.data.on); V.room = was; }
    else if (e.key === "till") till(true);
    else if (e.key === "pop" && e.data.s != null) shelfPop(e.data.s | 0);
    else if (e.key === "open" && V.shutter && V.shutter.scale.y > 0.5 && anim()) anim().to(V.shutter, { "scale.y": 0.05 }, { dur: 1.1, ease: "inOut", key: "shutter" });
});
/** On the way in: what the room remembers (the oven still on). */
export function recallRoom() {
    const V = T.V;
    if (!V || !V.room || !ctx.roomMemory || !ctx.roomMemory.recall) return;
    try { const o = ctx.roomMemory.recall(V.room, "oven"); if (o && o.data && o.data.on && !o.mine) { const was = V.room; V.room = null; oven(true); V.room = was; } } catch (e) { /* */ }
}

// ── 📦 the depot's warehouse ──────────────────────────────────────────────────────────────────────────────────────
const DP = { group: null, door: null, parts: 0, open: 0, feldman: null };
/** Build the warehouse into the depot's group (once); → the group. */
export function depotBuild(group) {
    if (DP.group === group) return group;
    const { body, door, cols } = depotKit();
    const mat = vcMat();
    const m = new THREE.Mesh(body, mat); m.name = "PS_depot"; m.castShadow = true; m.receiveShadow = true; group.add(m);
    const piv = new THREE.Group(); piv.position.set(-0.18, 0, 0); group.add(piv);
    DP.door = new THREE.Mesh(door, mat); DP.door.name = "PS_depotDoor"; piv.add(DP.door); DP.pivot = piv;
    DP.parts = cols;
    DP.group = group;
    return group;
}
/** Each tick: she's near → the roll-up door goes up; she walks off → down. */
export function depotDoorTick(near) {
    if (!DP.door) return;
    const want = near ? 1 : 0;
    if (DP.want === want) return;
    DP.want = want;
    const go = { y: want ? 0.12 : 1 };
    if (anim()) anim().to(DP.door.scale, go, { dur: 0.9, ease: "inOut", key: "depotDoor", onUpdate: () => { DP.door.position.y = 2.4 * (1 - DP.door.scale.y); } , onDone: () => { DP.door.position.y = 2.4 * (1 - DP.door.scale.y); } });
    else { DP.door.scale.y = go.y; DP.door.position.y = 2.4 * (1 - go.y); }
}
export const depotOpen = () => (DP.door ? 1 - DP.door.scale.y : 0);
export const depotParts = () => (DP.group ? DP.parts : 0);
/** The warehouse's walls + the pallets + the forklift as foot colliders: [[x, z, r, tall]] (tall: a wall for the lens too) in the depot's own frame (the door
 *  — z −1.1…1.1 on the front at x ≈ 0 — stays open: she can step into the doorway to Feldman). */
export const DEPOT_COLS = (() => {
    const c = [];
    for (let z = -2.9; z <= 2.91; z += 0.7) c.push([4.25, z, 0.45, true]);
    for (let x = 0.2; x <= 4.0; x += 0.7) { c.push([x, -2.95, 0.45, true]); c.push([x, 2.95, 0.45, true]); }
    for (const z of [-2.6, -1.9, -1.35, 1.35, 1.9, 2.6]) c.push([-0.1, z, 0.4, true]);
    c.push([-1.2, 2.3, 0.75], [-1.4, -2.4, 0.75], [-2.6, 3.6, 0.85], [-3.2, 3.6, 0.5]);
    return c;
})();

/** For tests + the owner's pictures. */
export function stats() {
    const V = T.V;
    if (!V) return null;
    let units = 0, instanced = 0;
    for (const m of V.goods.values()) if (m.count > 0) { instanced++; units += m.count; }
    return { kind: V.kindId, props: V.props, instanced, units, boxes: V.boxes ? V.boxes.count : 0 };
}
export const lookDebug = {
    shutterUp: () => !!(T.V && T.V.shutterOpened),
    moving: () => { const tw = ctx.anim && ctx.anim.busy; let n = 0; const V = T.V; if (!V) return 0; for (const o of [V.drawer, V.shutter, V.ovenPivot]) if (o && tw && tw(o)) n++; return n + slotPop.size; },
    ovenOpen: () => !!(T.V && T.V.ovenOn),
    depotDoor: () => depotOpen(),
    V: () => T.V, DP,
};
