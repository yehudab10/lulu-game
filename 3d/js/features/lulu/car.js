// 🚗 LULU'S IMPROVED CAR (ci/animate; the owner, 2026-11-29: "implement the improved car graphics") — her pink
// convertible rebuilt with more care (3d/blender/assets_lulu.py: a rounded body, real wheel arches, proper tyres + rims,
// chrome lights, a grille, bumpers, a dashboard, seats with headrests), same size + same part names, so everything that
// uses her car keeps working: wheels, steering, every paint, dents + dirt, the hubcap, dealer body kits, bling on the
// anchors, Lulu at the wheel, the LULU plate. Every car she can OWN is this model with a paint + a kit, so they all get it.
//
// Which build is drawn — ONE rule, also for the dealers agent's fleet (ctx.carBuild.pick):
//   HIGH (laptops)       "full" for every copy
//   MEDIUM (phones)      "full" for the car she drives, "lite" for every other copy (her parked cars, friends', lots)
//   LOW (weak phones)    "lite" for the car she drives, "base" (today's lulu_car) for every other copy
//   ?look=0              "base" everywhere (the kill switch, with today's Lulu)
// Measured in 3d/docs/looktest/README.md: one full car ≈ +2 % of a frame; twelve full copies more than doubled a weak
// phone's frame — hence the lite build (14.6k triangles vs 26.9k; today's 9.3k) for copies.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { models, registerModels, needAtHome } from "../../models.js";
import { PlayerCar } from "../../car.js";

const OFF = new URLSearchParams(location.search).get("look") === "0";
/** live: the improved car is on (the look panel / ?look=2&car=0 flip it) · lite: the lite build everywhere (look test)
 *  · override: () => a template (the look test's Kenney car) or null. */
export const CARS = { live: !OFF, lite: false, override: null };

let real = null, driving = 0;
/** THE NEW LULU in the copies (index.js sets it while she's on: little.js › carWithHer): (build, fine) → the same car with her in the seat, or null */
export const SEATED = { car: null };
/** "full" | "lite" | "base" for a copy of her car — `driven` = the car she's driving (PlayerCar). */
export function pick(driven) {
    if (!CARS.live) return "base";
    const tier = ctx.gfx ? ctx.gfx.tier : "high";
    if (CARS.lite) return "lite";
    if (tier === "high") return "full";
    if (tier === "medium") return driven ? "full" : "lite";
    return driven ? "lite" : "base";
}
const TRIS = new Map();
function tris(m) {
    if (!m) return 0;
    if (!TRIS.has(m)) { let n = 0; m.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); TRIS.set(m, n); }
    return TRIS.get(m);
}
/** How many more triangles the build drawn for the car she drives has than today's lulu_car (0 when it IS today's) — the
 *  allowance the town tests add to their scene ceilings, so the town's own budget stays exactly as strict. */
function extraTris() {
    const b = pick(true);
    if (b === "base" || !real) return 0;
    const m = b === "full" ? (models.luluCarFull || models.luluCarLite) : (models.luluCarLite || models.luluCarFull);
    return Math.max(0, Math.round(tris(m) - tris(real)));
}
ctx.carBuild = { pick, extraTris, get on() { return CARS.live; } };

if (!OFF) {
    // (the title shows the one she drives: the other builds come behind it — models.js › THE FIRST START)
    registerModels({ luluCarFull: "lulu_car_full" }, { preload: true, later: () => pick(true) !== "full" });
    registerModels({ luluCarLite: "lulu_car_lite" }, { preload: true, later: () => pick(true) !== "lite" });
    registerModels({ luluCarFar: "lulu_car_far" }, { preload: true, later: true });
    needAtHome(() => [pick(false) === "lite" ? ["luluCarLite", "luluCarFar"] : pick(false) === "full" ? ["luluCarFull"] : []].flat());      // (her car in the drive is a copy)
    // the car she drives is built in PlayerCar.setSkin (car.js) — while it runs, a copy is "driven"
    const setSkin = PlayerCar.prototype.setSkin;
    PlayerCar.prototype.setSkin = function () { driving++; try { return setSkin.apply(this, arguments); } finally { driving--; } };
    // models.lulu hands out the build (the real lulu_car stays underneath as "base")
    Object.defineProperty(models, "lulu", {
        configurable: true, enumerable: true,
        get() {
            if (CARS.override) { const o = CARS.override(); if (o) return o; }
            const b = pick(driving > 0);
            if (SEATED.car && driving === 0) { const t = b === "full" ? models.luluCarFull || models.luluCarLite || real : b === "lite" ? models.luluCarLite || models.luluCarFull || real : real, o = t && SEATED.car(t, b === "full"); if (o) return t === models.luluCarLite ? watchLite(o) : o; }
            if (b === "full") return models.luluCarFull || models.luluCarLite || real;
            if (b === "lite") return watchLite(models.luluCarLite) || models.luluCarFull || real;
            return real;
        },
        set(v) { real = v; },
    });
}

// ── THE FAR TIER (MEDIUM's copies): a copy of the lite build more than ~40 m from the camera swaps its parts' SHAPES for
// lulu_car_far's (same part names + materials: 10.5k triangles instead of 14.6k; the wheel trim simply goes). Nothing
// else changes — the copy's nodes, materials (its paint), wheels, anchors, bling and kit all stay — so no feature knows.
// Copies are caught when they're cloned (cloneWithColors → template.clone); the car she drives never swaps.
const COPIES = new Set();
const FAR = new Map(), NEAR = new Map();     // lite geometry → far geometry (or an empty one) · and back
const FAR_D = 44, NEAR_D = 36;               // (a little hysteresis: no flicker at the line)
export const FARTIER = { on: true, swaps: 0, copies: COPIES };
// a part's key: its top-level node under the car's root (names as the game may have renamed them: "Driver001" → "Driver")
// + its material + which one of that material in that node
function keysOf(root) {
    const out = [], seen = new Map();
    root.traverse(o => {
        if (!o.isMesh) return;
        let n = o; while (n.parent && n.parent !== root) n = n.parent;
        const k0 = n.name.replace(/[._]?\d{3}$/, "") + "|" + (o.material && o.material.name), i = seen.get(k0) || 0;
        seen.set(k0, i + 1);
        out.push([k0 + "#" + i, o]);
    });
    return out;
}
let mapped = null;
function mapTiers() {
    const lite = models.luluCarLite, far = models.luluCarFar;
    if (!lite || !far) return false;
    if (mapped === lite) return true;
    const farBy = new Map(keysOf(far).map(([k, o]) => [k, o.geometry]));
    for (const [k, o] of keysOf(lite)) {
        if (FAR.has(o.geometry)) continue;
        let g = farBy.get(k);
        if (!g) {                                 // (a part the far build drops: an empty shape with the same bounds)
            g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(0), 3));
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
            g.boundingSphere = o.geometry.boundingSphere.clone();
        }
        FAR.set(o.geometry, g); NEAR.set(g, o.geometry);
    }
    mapped = lite;
    return true;
}
/** Every copy of the lite build is remembered from the moment it's handed out (not the one she drives). */
function watchLite(lite) {
    if (!lite || lite.userData.luluWatched) return lite;
    lite.userData.luluWatched = true;
    const clone = lite.clone;
    lite.clone = function () { const c = clone.apply(this, arguments); c.userData.luluWatched = false; if (driving === 0) COPIES.add(c); return c; };
    return lite;
}
const _w = new THREE.Vector3();
let tick = 0;
function swap(c, far) {
    if (!!c.userData.luluFar === far) return;
    c.userData.luluFar = far;
    FARTIER.swaps++;
    const M = far ? FAR : NEAR;
    c.traverse(o => { if (o.isMesh) { const g = M.get(o.geometry); if (g) o.geometry = g; } });
}
if (!OFF) hook("tick", () => {
    if ((tick = (tick + 1) % 10) !== 0) return;  // (6 times a second is plenty)
    if (!mapped && !mapTiers()) return;
    const cam = ctx.camera, use = FARTIER.on && CARS.live && ctx.gfx && ctx.gfx.tier === "medium" && cam;
    for (const c of COPIES) {
        if (!c.parent) { c.userData.luluGone = (c.userData.luluGone || 0) + 1; if (c.userData.luluGone > 60) COPIES.delete(c); continue; }
        c.userData.luluGone = 0;
        if (!use) { swap(c, false); continue; }
        c.getWorldPosition(_w);
        const d = _w.distanceTo(cam.position);
        if (d > FAR_D) swap(c, true); else if (d < NEAR_D) swap(c, false);
    }
});

