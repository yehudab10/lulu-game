// core/lampshade.js — 💡 A LAMP THAT CASTS SHADOWS DRAWS WHO STANDS ROUND IT ONCE, NOT SIX TIMES (ci/story-lampshade). A lamp looks to six sides, and everything that casts is drawn for each side it stands
// in. Three.js leaves out a side where a thing doesn't stand, except for people: where somebody is can't be read off their mesh (it's their bones that move), so they're marked "always draw",
// and under a lamp that was six times each. Here, for as long as a lamp's shadow is drawn and no longer, each of them has a ball round them that they're certain to be in: exactly the same shadows, for a third of the work.
//   The ball: no point of the skin can lie farther from its bones than it does in the model (`reach`, looked up once for each model), so all the bones and that much round them.
//   The sun and spotlights look to one side only and stay as they were. Called once by app.js. Test: lampreach.
import * as THREE from "three";
import { roundShadows } from "./shadowpass.js";

const REACH = new WeakMap(), _v = new THREE.Vector3(), _w = new THREE.Vector4(), _i = new THREE.Vector4(), _b = new THREE.Box3(), _m = new THREE.Matrix4();
export const SHADES = { on: true, people: 0 };
/** How far a point of this skin can be from the middle of the bones it hangs on (in the bones' own measure). */
export function reach(mesh) {
    const g = mesh.geometry, S = mesh.skeleton, at = REACH.get(g); if (at !== undefined) return at;
    const p = g.attributes.position, w = g.attributes.skinWeight, x = g.attributes.skinIndex, to = S.boneInverses.map(m => new THREE.Matrix4().multiplyMatrices(m, mesh.bindMatrix)); let far = 0;
    for (let i = 0; i < p.count; i++) { _w.fromBufferAttribute(w, i); _i.fromBufferAttribute(x, i); let d = 0; for (let k = 0; k < 4; k++) { const q = _w.getComponent(k), m = to[_i.getComponent(k)]; if (q && m) d += q * _v.fromBufferAttribute(p, i).applyMatrix4(m).length(); } if (d > far) far = d; }
    // (a face that laughs or blinks moves a little past that)
    let more = 0; for (const a of g.morphAttributes.position || []) for (let i = 0; i < a.count; i++) { const d = _v.fromBufferAttribute(a, i).length(); if (d > more) more = d; }
    REACH.set(g, far += more * 2); return far;
}
/** The ball round somebody, as they stand now, in the measure of their mesh. */
export function ball(mesh, out = new THREE.Sphere()) {
    const B = mesh.skeleton.bones; let big = 0; _b.makeEmpty();
    for (const b of B) { _b.expandByPoint(_v.setFromMatrixPosition(b.matrixWorld)); const s = b.matrixWorld.getMaxScaleOnAxis(); if (s > big) big = s; }
    _b.getCenter(out.center); let r = 0; for (const b of B) r = Math.max(r, out.center.distanceTo(_v.setFromMatrixPosition(b.matrixWorld)));
    out.radius = r + reach(mesh) * big + 0.01; return out.applyMatrix4(_m.copy(mesh.matrixWorld).invert());
}
const BALLS = new WeakMap();
export function lampShades(renderer) {
    const mine = [], who = o => { if (!o.visible) return; if (o.isSkinnedMesh && o.castShadow && !o.frustumCulled && o.bindMode === THREE.AttachedBindMode) mine.push(o); for (const c of o.children) who(c); };
    roundShadows(renderer, orig => function (lights, scene) {
        const sm = renderer.shadowMap; if (!SHADES.on || !sm.enabled || !(sm.autoUpdate || sm.needsUpdate) || !lights || !lights.some(l => l.isPointLight)) return orig.apply(this, arguments);
        who(scene); const had = mine.map(o => o.boundingSphere); SHADES.people = mine.length;
        for (const o of mine) { let b = BALLS.get(o); if (!b) BALLS.set(o, b = new THREE.Sphere()); o.boundingSphere = ball(o, b); o.frustumCulled = true; }
        try { return orig.apply(this, arguments); } finally { mine.forEach((o, i) => { o.boundingSphere = had[i]; o.frustumCulled = false; }); mine.length = 0; }
    });
}
