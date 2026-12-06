// LOW's HIGHWAY FLEET (ci/worldlook3, 2026-12-05). On LOW (weak phones, the PS5 / TV browser) the highway's traffic was
// still today's old models — a sedan, a van and a box truck, grey boxes of a dozen draws each. Now every one of them in
// sight is drawn by the kerb cars' code-built shapes (features/town/carshape.js) instead: sedans as the sedan shape, vans
// as the minivan, trucks as the box truck — ONE instanced draw for the cars, ONE for the trucks, their paint as the
// instance colour. The real model stays where it is (hidden), so the physics, the honks, the lamps' logic and the
// parties' shared traffic are untouched; a car she has HIT (it spins, it rocks) is the real model again.
// MEDIUM / HIGH: nothing changes (their fleet is the improved build). `?lowfleet=0` turns it off.
import * as THREE from "three";
import { ctx, hook } from "./core/ctx.js";
import { nearCarsMesh, setShapeAt, truckMesh, CAR_U } from "./features/town/carshape.js";

const ON = typeof location === "undefined" || new URLSearchParams(location.search).get("lowfleet") !== "0";
const SHAPE = { sedan: "sedan", van: "minivan" };
const CAP = 40, TCAP = 12, FAR2 = 220 * 220;
const L = { cars: null, trucks: null, hid: new Set() };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
const lowTier = () => !!(ctx.gfx && ctx.gfx.tier === "low");

function meshes() {
    if (L.cars) return;
    L.cars = nearCarsMesh(CAP, false, { solid: true });    // (moving: never see-through — carshape.js › nearMaterial)
    L.trucks = truckMesh(TCAP);
    for (const m of [L.cars, L.trucks]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.name = "lowFleet"; ctx.scene.add(m); }
}
/** A car's paint (its model's Paint material), read once. */
function paintOf(c) {
    if (c._lowPaint && c._lowPaintObj === c.obj) return c._lowPaint;
    let col = null;
    c.obj.traverse(o => { if (!col && o.isMesh && o.material && o.material.name === "Paint") col = o.material.color; });
    c._lowPaintObj = c.obj;
    return (c._lowPaint = col ? col.clone() : new THREE.Color("#C3C8CE"));
}
function unhideAll() {
    for (const c of L.hid) if (c.obj) c.obj.visible = true;
    L.hid.clear();
}
export function tickLowFleet() {
    const want = ON && lowTier() && ctx.traffic && ctx.scene && ctx.camera;
    if (!want) {
        if (L.hid.size) unhideAll();
        if (L.cars) L.cars.count = L.trucks.count = 0;
        return;
    }
    meshes();
    if (L.cars.parent !== ctx.scene) { ctx.scene.add(L.cars); ctx.scene.add(L.trucks); }
    const cam = ctx.camera.position, cars = ctx.traffic.cars;
    let n = 0, k = 0;
    const seen = new Set();
    for (const c of cars) {
        const kind = c.kind, truck = kind === "truck";
        if (!(truck || SHAPE[kind]) || !c.obj || !c.obj.parent) continue;
        if (c.hit || c.ai || c.free || c.keep) continue;            // (hit: the real model, it spins; a scripted car may carry riders / props)
        const dx = c.x - cam.x, dz = c.z - cam.z;
        if (dx * dx + dz * dz > FAR2) continue;                      // (beyond the fog: the model's own far LOD)
        if (truck ? k >= TCAP : n >= CAP) continue;
        const M = truck ? L.trucks : L.cars, i = truck ? k++ : n++;
        _m.compose(_v.set(c.x, 0, c.z), _q.setFromAxisAngle(UP, c.h), _one);
        M.setMatrixAt(i, _m);
        M.setColorAt(i, paintOf(c));
        if (!truck) setShapeAt(M, i, SHAPE[kind]);
        c.obj.visible = false;
        L.hid.add(c); seen.add(c);
    }
    for (const c of L.hid) if (!seen.has(c)) { if (c.obj) c.obj.visible = true; L.hid.delete(c); }
    L.cars.count = n; L.trucks.count = k;
    for (const M of [L.cars, L.trucks]) if (M.count) { M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; if (M.geometry.attributes.ishape) M.geometry.attributes.ishape.needsUpdate = true; }
    if (n || k) skyUniforms();
}
/** The sky the glass + paint reflect (as features/town/nearcars.js › skyUniforms — copied: the road mustn't import the town). */
function skyUniforms() {
    const Lt = ctx.lights, hemi = Lt && Lt.hemi, fog = ctx.scene && ctx.scene.fog;
    if (hemi) {
        CAR_U.uSkyHi.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.8);
        CAR_U.uGround.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * 0.35);
    }
    if (fog) CAR_U.uSkyLo.value.copy(fog.color).multiplyScalar(0.9);
    const night = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    CAR_U.uLamp.value = 0.22 + 0.5 * night;
}
hook("prerender", tickLowFleet, -10);
export const lowFleetDebug = () => ({ cars: L.cars ? L.cars.count : 0, trucks: L.trucks ? L.trucks.count : 0, hid: L.hid.size });
