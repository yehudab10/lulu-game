// features/town — the PARKED CARS UP CLOSE (ci/worldlook, ci/worldlook2 2026-12-05). Every kerb car is baked into the
// merged clusters as its FAR build (carshape.js: ≈ 110 triangles, one of four body shapes); within NEAR_CAR.d metres of
// the camera its far build is HIDDEN (kit.js › hideTagged: a few dozen vertices re-sent, not the cluster) and the NEAR
// build is drawn in its place (carshape.js: ≈ 700 triangles — smooth body, cut arches, round wheels, one glass, lamps).
//   • ONE InstancedMesh for every near car of every shape (1 draw call): the four shapes share one topology, an
//     instance's `ishape` morphs it into its own shape, its instance colour is its paint (the paint parts only).
//   • refilled a frame at a time: the cars within NEAR_CAR.d and not wholly behind the camera, none lifted out
//     (parked.js: bumped / walked up to — a real object of the same build then) or gone. A car within the radius but
//     behind the camera is hidden in the far build and not drawn — nothing of it can be seen.
//   • the glass / paint / lamp look follows the sky: CAR_U from the hemisphere light + the fog, every frame.
//   • HERO (ci/worldlook3): the ≤ HERO.cap nearest within HERO.d m — the cars she actually walks past — are drawn by a
//     second InstancedMesh of the finer build (carshape.js › nearSoup(s, true): 16-sided wheels with a rounded tyre,
//     the 8-point body ring; ≈ 1250 triangles). +1 draw call, ≤ 6 × ~550 triangles over the near build.
//   • LOW (ci/worldlook3): only the ≤ LOW_NEAR.cap nearest within LOW_NEAR.d m (a kerb car right by the lens was the
//     far build: hexagon wheels, flat) — the same one draw, no hero; `?parkednear=0` turns it off everywhere;
//     `?herocars=0` the hero.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { hideTagged } from "./kit.js";
import { NEAR_CAR } from "./build.js";
import { toLocal } from "./plan.js";
import { nearCarsMesh, setShapeAt, CAR_U } from "./carshape.js";
import { keep } from "../../core/kept.js";

const CAP = 64;                       // (instances: the most near cars a view holds is ~25)
export const HERO = { on: typeof location === "undefined" || new URLSearchParams(location.search).get("herocars") !== "0", d: 12, cap: 6 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0);
const _l = {}, _f = {}, _fw = new THREE.Vector3(), _hc = [];

const frameNo = () => (ctx.renderer && ctx.renderer.info ? ctx.renderer.info.render.frame : 0);
export const LOW_NEAR = { d: 14, cap: 8 };          // (from the LENS: 14 m ≈ the car just ahead of her; ≤ 8 × 698 tris)
const isLow = () => !!(ctx.gfx && ctx.gfx.tier === "low");
const tierOk = () => NEAR_CAR.on;
const hiddenNow = tag => !!(tag && tag.parts && tag.parts.length && tag.parts[0].saved);

// The near-car meshes are the same for every town, so a town that goes hands its two back for the next one (ci/leak: each
// town built used to leave both on the graphics card). At most as many as towns ever stood at once.
const SPARE = { near: [], hero: [] };
function take(kind) {
    const m = SPARE[kind].pop() || (kind === "hero" ? nearCarsMesh(HERO.cap, true) : nearCarsMesh(CAP));
    keep(m.geometry, null); m.count = 0;
    return m;
}
function giveBack(N) {
    for (const [kind, m] of [["near", N.mesh], ["hero", N.hero]]) if (m) { m.removeFromParent(); m.onBeforeRender = () => {}; keep(m.geometry, "nearcars"); SPARE[kind].push(m); }
}

/** Make the town's near-car mesh (once per town build; T.root holds it, so it goes when the town goes). */
export function setupNearCars(T) {
    if (T.nearCars) return;                       // (a town standing by the road is entered again: its mesh is there)
    if (!tierOk() || !((T.pcars && T.pcars.length) || (T.nearOnly && T.nearOnly.length))) return;
    const list = (T.pcars || []).filter(pc => pc.shape).concat(T.nearOnly || []);
    if (!list.length) return;
    const mesh = take("near");
    mesh.frustumCulled = false;            // (refilled every frame with only what's near and ahead)
    // (no shadow of its own — each near car carries its own soft patch on the ground: a shadow pass of the near cars
    //  cost ~7k triangles a frame, over the town's budget at night — measured, nightlife.js)
    mesh.castShadow = false; mesh.receiveShadow = true;
    mesh.name = "town:nearcars";
    const N = { mesh, list, mine: new Set(), n: 0, f: 0 };
    // (not ticked lately — she left the town, it stands by the road behind her: nothing near to draw, and every far
    //  build this hid shows again. Counted in drawn frames, not wall time: a slow frame isn't "left the town")
    mesh.onBeforeRender = () => { if (frameNo() - N.f > 20) { mesh.count = 0; release(N); } };
    T.root.add(mesh);
    if (HERO.on) {
        const hero = take("hero");
        hero.frustumCulled = false; hero.castShadow = false; hero.receiveShadow = true;
        hero.name = "town:nearcars:hero";
        hero.onBeforeRender = () => { if (frameNo() - N.f > 20) { hero.count = 0; mesh.count = 0; release(N); } };
        T.root.add(hero);
        N.hero = hero;
    }
    T.nearCars = N;
    const gone = T.dispose;
    T.dispose = () => { gone(); if (T.nearCars === N) { T.nearCars = null; giveBack(N); } };
}
/** Every far build this module hid shows again. */
function release(N) {
    for (const c of N.mine) if (!c.gone && !c.live && hiddenNow(c.tag)) hideTagged(c.tag, false);
    N.mine.clear();
}

/** The sky the glass + paint reflect (the hemisphere light's sky / ground, the fog at the horizon). */
export function skyUniforms() {
    const L = ctx.lights, hemi = L && L.hemi, fog = ctx.scene && ctx.scene.fog;
    if (hemi) {
        CAR_U.uSkyHi.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.8);
        CAR_U.uGround.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * 0.35);
    }
    if (fog) CAR_U.uSkyLo.value.copy(fog.color).multiplyScalar(0.9);
    const night = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    CAR_U.uLamp.value = 0.22 + 0.5 * night;
}

/** Each frame: the cars within NEAR_CAR.d of the camera, not behind it, into the instances; their far builds hidden. */
export function tickNearCars(T) {
    const N = T && T.nearCars;
    if (!N) return;
    const mesh = N.mesh, hero = N.hero;
    mesh.count = 0;
    if (hero) hero.count = 0;
    if (!tierOk()) { release(N); return; }
    N.f = frameNo();
    skyUniforms();
    const cam = ctx.camera;
    toLocal(cam.position.x, cam.position.z, _l);
    cam.getWorldDirection(_fw);
    toLocal(cam.position.x + _fw.x, cam.position.z + _fw.z, _f);
    const fx = _f.x - _l.x, fz = _f.z - _l.z, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl;
    const low = isLow(), R = low ? LOW_NEAR.d : NEAR_CAR.d, R2 = R * R, OUT2 = (R + 2) * (R + 2), H2 = HERO.d * HERO.d;
    const cap = low ? LOW_NEAR.cap : CAP, useHero = hero && !low;
    let n = 0;
    _hc.length = 0;
    if (low) { n = tickLow(N, R2, OUT2, ux, uz, cap); N.n = n; N.h = 0; return; }
    for (const pc of N.list) {
        if (pc.gone || pc.live) { N.mine.delete(pc); continue; }
        const dx = pc.x - _l.x, dz = pc.z - _l.z, d2 = dx * dx + dz * dz;
        if (d2 > R2) {
            // (out of the radius, with a little give so a car on the line doesn't flicker between builds)
            if (d2 > OUT2 && N.mine.has(pc)) { if (hiddenNow(pc.tag)) hideTagged(pc.tag, false); N.mine.delete(pc); }
            else if (N.mine.has(pc) && mesh.count < CAP && !(dx * ux + dz * uz < -7)) put(mesh, pc);
            continue;
        }
        if (!hiddenNow(pc.tag)) hideTagged(pc.tag, true);
        N.mine.add(pc);
        if (d2 > 64 && dx * ux + dz * uz < -7) continue;     // (wholly behind the camera — a car alongside it still shows its front half)
        if (useHero && d2 <= H2) { pc._d2 = d2; _hc.push(pc); n++; continue; }      // (a hero candidate: sorted below)
        if (mesh.count >= CAP) continue;
        put(mesh, pc);
        n++;
    }
    if (_hc.length) {
        // the nearest HERO.cap of them in the finer build, the rest in the near one
        if (_hc.length > HERO.cap) _hc.sort((a, b) => a._d2 - b._d2);
        for (let i = 0; i < _hc.length; i++) {
            if (i < HERO.cap) put(hero, _hc[i]);
            else if (mesh.count < CAP) put(mesh, _hc[i]);
        }
        _hc.length = 0;
    }
    for (const m of hero ? [mesh, hero] : [mesh]) if (m.count) {
        m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
        m.geometry.attributes.ishape.needsUpdate = true;
    }
    N.n = n;
    N.h = hero ? hero.count : 0;
}
/** LOW: only the `cap` nearest within the radius (a little give for the ones already near), not wholly behind the
 *  camera, are hidden in the far build and drawn near; every other one this module hid shows its far build again. */
function tickLow(N, R2, OUT2, ux, uz, cap) {
    const mesh = N.mesh;
    for (const pc of N.list) {
        if (pc.gone || pc.live) { N.mine.delete(pc); continue; }
        const dx = pc.x - _l.x, dz = pc.z - _l.z, d2 = dx * dx + dz * dz;
        if (d2 > (N.mine.has(pc) ? OUT2 : R2) || dx * ux + dz * uz < -3) continue;
        pc._d2 = d2; _hc.push(pc);
    }
    if (_hc.length > cap) _hc.sort((a, b) => a._d2 - b._d2);
    if (_hc.length > cap) _hc.length = cap;
    for (const pc of N.mine) if (!_hc.includes(pc)) { if (!pc.gone && !pc.live && hiddenNow(pc.tag)) hideTagged(pc.tag, false); N.mine.delete(pc); }
    for (const pc of _hc) { if (!hiddenNow(pc.tag)) hideTagged(pc.tag, true); N.mine.add(pc); put(mesh, pc); }
    const n = _hc.length;
    _hc.length = 0;
    if (mesh.count) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.geometry.attributes.ishape.needsUpdate = true; }
    return n;
}
function put(mesh, pc) {
    const i = mesh.count++;
    _q.setFromAxisAngle(_y, pc.rot);
    mesh.setMatrixAt(i, _m.compose(_p.set(pc.x, 0, pc.z), _q, _s));
    mesh.setColorAt(i, pc.paintC || (pc.paintC = new THREE.Color(pc.paint || "#C3C8CE")));
    setShapeAt(mesh, i, pc.shape);
}
