// core/nightlight.js — 🌙 NIGHT YOU CAN PLAY IN (ci/nightlight). Night was a black screen with lit shop windows: Lulu a
// silhouette, the parked cars and the road black blobs. The night stays the night (a dark sky, the stars, the lamps and
// the windows the brightest things on screen) but what she plays with keeps its colour and its shape:
//
//   🌕 the moonlit fill   features/atmos/sky.js' NIGHT palette is a brighter, cooler moonlight (the hemisphere's sky +
//                         ground colours, the moon's key) — it follows the day clock's keyframes, so dusk + dawn blend.
//   🔦 the soft key       ONE cool directional light (no shadow) that comes from over the camera's shoulder onto what
//                         she's looking at: Lulu's back, the street ahead, the cars beside her read at night. It is
//                         added once at boot (a fixed light count: no shader recompiles when night falls) and sits at
//                         intensity 0 all day. Same on every tier: a directional light without a shadow costs a few
//                         instructions a pixel — no draw call, no texture, nothing per lamp.
//   🧍 Lulu's floor       her own materials get a little cool lift (emissive) on top, only at night, so she never
//                         drops below a readable brightness on a phone in the sun — whoever's screen it is, the same
//                         for every Lulu (friends' too): it's the night that lights them, not the viewer.
//
// The warm pools under the street lamps / porches / headlights are atmos' + the towns' (already there); this file only
// turns the base light up. `k` = how much night (0 by day → 1 at full night) — atmos' own `night` (cruise's clock, a
// Story leg that's night, a storm's gloom count for less: the key is for the dark, not for the rain).
//
//   nightlightInstall(scene)   once at boot (app.js), before the first draw
//   nightlightFrame(dt, cam)   once a frame before the driving scene renders (core/gfx.js)
//   ctx.nightlight.info()      { k, key, hemi } — tests (nightlight)
import * as THREE from "three";
import { ctx } from "./ctx.js";

export const NL = {
    key: 0.42,              // the soft key's intensity at full night
    keyCol: "#aebcff",      // …its colour: moonlight-cool, not white (it's still night)
    lift: 0.05,             // Lulu's own floor: emissive = this × her colour… at full night
    up: 0.75,               // how high over the camera's shoulder the key comes from (y of a unit offset)
};

const key = new THREE.DirectionalLight(NL.keyCol, 0);
key.name = "nightKey";
key.castShadow = false;
let k = 0;
const _f = new THREE.Vector3(), _o = new THREE.Vector3();

/** Once at boot (a fixed light count from the first frame: no recompiles when night falls). */
export function nightlightInstall(scene) {
    scene.add(key, key.target);
}

// ── Lulu's floor: a cool emissive lift on her own materials (cloned per Lulu by people.js / car.js? — we only touch
//    materials whose emissive is black, and put them back by day) ──
const LULU_MATS = /^(Skin|Hair|Top|Bottom|Shoes|Tights|Shirt|Dress|Skirt|Sleeve|Collar|Coat|Jacket)/;
const lifted = new Map();      // material → its own emissive (to restore)
const _c = new THREE.Color(), LIFT_TINT = new THREE.Color("#b8c6ff");
let scanT = 0, lastLift = -1;
function luluRoot() {
    const F = ctx.foot;
    if (F && F.active && F.obj && F.obj.parent) return F.obj;
    const car = ctx.car;
    return car && car.model && car.model.visible !== false ? car.model : null;
}
function liftLulu(dt) {
    const want = k * NL.lift;
    scanT -= dt;
    if (want > 0.002 && scanT <= 0) {
        scanT = 1;
        const root = luluRoot();
        if (root) root.traverse(o => {
            if (!o.isMesh || !o.material) return;
            for (const m of [].concat(o.material)) {
                if (!m || !m.emissive || lifted.has(m) || !LULU_MATS.test(m.name || "")) continue;
                if (m.emissive.r + m.emissive.g + m.emissive.b > 0.02) continue;      // (already glows: leave it)
                lifted.set(m, m.emissive.clone());
                lastLift = -1;
            }
        });
    }
    if (Math.abs(want - lastLift) < 0.002) return;
    lastLift = want;
    for (const [m, e0] of lifted) {
        if (want <= 0.002) { m.emissive.copy(e0); continue; }
        _c.copy(m.color || LIFT_TINT).lerp(LIFT_TINT, 0.35).multiplyScalar(want);
        m.emissive.copy(e0).add(_c);
    }
    if (want <= 0.002) lifted.clear();
}

/** Once a frame before the driving scene renders. */
export function nightlightFrame(dt, camera) {
    const A = ctx.atmos;
    const night = A && typeof A.night === "number" ? A.night : 0;
    // (a smoothstep on atmos' night: nothing at golden hour, all of it once the sky is dark)
    const x = Math.min(1, Math.max(0, (night - 0.05) / 0.9));
    k = x * x * (3 - 2 * x);
    key.intensity = k * NL.key;
    key.visible = true;                // (a light's visibility changes the shader's light count: it always stays in)
    if (k > 0.001 && camera) {
        // what she's looking at: Lulu on foot / her car, else a point ahead of the camera
        const F = ctx.foot, car = ctx.car;
        if (F && F.active && F.pos) _f.copy(F.pos);
        else if (car && car.pos) _f.set(car.pos.x, 0, car.pos.z);
        else camera.getWorldDirection(_f).multiplyScalar(8).add(camera.position);
        // from over the camera's shoulder: the camera's side of her, raised
        _o.set(camera.position.x - _f.x, 0, camera.position.z - _f.z);
        if (_o.lengthSq() < 1e-4) _o.set(0, 0, -1);
        _o.normalize();
        _o.y = NL.up;
        _o.x += 0.25 * _o.z; _o.z -= 0.25 * _o.x;          // (a touch off-axis: shape, not a flat flash)
        key.target.position.copy(_f);
        key.position.copy(_f).addScaledVector(_o.normalize(), 30);
        key.target.updateMatrixWorld();
        key.updateMatrixWorld();
    }
    try { liftLulu(dt); } catch (e) { console.error("[nightlight]", e); }
}

ctx.nightlight = { NL, info: () => ({ k, key: key.intensity, hemi: ctx.lights ? ctx.lights.hemi.intensity : 0, lifted: lifted.size }) };
