// core/lap.js — 👗 A MODEST SIT, FOR EVERYBODY WHO WEARS A SKIRT (the owner's standing rule: clothes are always modest).
//
// Whoever sits down in a skirt keeps it over her knees, from every side and every height a camera can look from. One formula, used by
// every way the game draws a person (Lulu herself has bones for it: features/lulu/person.js › the lap):
//   · the skinned townspeople (features/lulu/npc.js) and the skinned crowds (features/homes/skinrig.js): LAP_GLSL in their shader;
//   · the crowds of plain parts (features/homes/rig.js): the same LAP_GLSL;
//   · the five-limb rig (core/people.js › Person): SeatedSkirt below — the same formula worked out once into geometries every copy shares.
// Two halves: the CLOTH lies on the lap to the knee and falls from it, and the THIGHS under it fold into the knee — nobody can see them,
// so there is nothing left to come out at the back, at the side or from below. No triangle and no draw more.
//
// The words: h = how much a point follows the thighs (0 at the waist … 1 a hand under the hips), t = how much it follows the shins
// (0 above the knee … 1 below), a = the thighs' angle (< 0 = forward), all in the body's frame. SEAT = a full sit.
import * as THREE from "three";
import { keep } from "./kept.js";

export const SEAT = 1.4;
/** What legs under a skirt or a dress wear (trousers are "Bottom"): who has these and cloth down past the knee is a skirt wearer. */
export const BARE = /^(Tights|Skin)$/;

/** Needs a rotation about x (`mat3 lapRX(float)`) of its own: said here so the shaders only add this. */
export const LAP_GLSL = `
mat3 lapRX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
vec3 lapCloth(vec3 p, vec3 hip, float kneeY, float h, float t, float a, float bend, out mat3 R) {
    float s = clamp(-a / 1.4, 0.0, 1.0); vec3 q = p - hip, J = vec3(0.0, kneeY, 0.0);
    q.y -= 0.13 * s * t;
    q.x *= 1.0 - 0.08 * s * (1.0 - h); q.z *= 1.0 - s * (0.1 * (1.0 - h) + 0.4 * h);
    mat3 L = lapRX(bend * t * s), T = lapRX(a * h);
    R = T * L;
    return T * (L * (q - J) + J) + hip;
}
vec3 lapThigh(vec3 q, float kneeY, float t, float a) { float f = smoothstep(0.01, 0.1, -a / 1.4) * (1.0 - t); return mix(q, vec3(0.0, kneeY, 0.0), vec3(f, f, min(1.0, f * 1.8))); }`;          // (thinner still front to back: the knee itself stays inside the fall of the cloth)

const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), smooth = x => x * x * (3 - 2 * x);
/** A skirt's shares at a height (`rel`: from the hips). */
export const clothH = rel => smooth(clamp01((0.02 - rel) / 0.14));
export const clothT = (rel, kneeY) => smooth(clamp01((kneeY - rel) / 0.02));
/** A leg's: below the knee it follows the shin, blended over ±16 % of the leg. */
export const shinT = (rel, kneeY, len) => smooth(clamp01((kneeY - rel) / (0.32 * len) + 0.5));

/** lapCloth on the processor: p (a Vector3 in the body's frame) is moved, and n (its normal) turned with it. */
export function cloth(p, n, hipY, hipZ, kneeY, h, t, a, bend) {
    const s = clamp01(-a / SEAT);
    let y = p.y - hipY - 0.13 * s * t, z = (p.z - hipZ) * (1 - s * (0.1 * (1 - h) + 0.4 * h));
    p.x *= 1 - 0.08 * s * (1 - h);
    const b = bend * t * s, A = a * h, cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(A), sa = Math.sin(A);
    y -= kneeY; [y, z] = [cb * y - sb * z + kneeY, sb * y + cb * z]; [y, z] = [ca * y - sa * z, sa * y + ca * z];
    p.y = y + hipY; p.z = z + hipZ;
    if (n) { const c = Math.cos(A + b), q = Math.sin(A + b), ny = n.y; n.y = c * ny - q * n.z; n.z = q * ny + c * n.z; }
    return p;
}

// ── THE FIVE-LIMB RIG ─────────────────────────────────────────────────────────────────────────────────────────────────────
// Its legs are straight sticks that turn at the standing hips while the body goes down 35 cm: seated, they came out of her chest
// over a skirt that hung on. Here her skirt's and her legs' meshes wear seated shapes instead, made once for a model and a step of the way
// down (STEPS of them) and shared by every copy; standing again they wear their own. The limbs themselves are never touched.
const STEPS = 6, BAKED = new WeakMap(), _p = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _n3 = new THREE.Matrix3(), _b = new THREE.Box3();

function baked(src, key, make) {
    let by = BAKED.get(src);
    if (!by) { BAKED.set(src, by = new Map()); src.addEventListener("dispose", () => { for (const g of by.values()) g.dispose(); by.clear(); }); }
    let g = by.get(key);
    if (!g) { g = keep(src.clone(), "seated"); for (const k of ["position", "normal"]) if (g.attributes[k]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(g.attributes[k].array.length), 3)); make(g); g.computeBoundingBox(); g.computeBoundingSphere(); by.set(key, g); }
    return g;
}
/** Every point of `src` through fn(point, normal) in the limb's frame (M: mesh → limb) and back. */
function through(src, g, M, fn) {
    _i.copy(M).invert(); const P = src.attributes.position, N = src.attributes.normal, a = _n3.getNormalMatrix(M), b = new THREE.Matrix3().getNormalMatrix(_i);
    for (let i = 0; i < P.count; i++) {
        _p.fromBufferAttribute(P, i).applyMatrix4(M); if (N) _n.fromBufferAttribute(N, i).applyMatrix3(a);
        fn(_p, _n); _p.applyMatrix4(_i); g.attributes.position.setXYZ(i, _p.x, _p.y, _p.z);
        if (N) { _n.applyMatrix3(b).normalize(); g.attributes.normal.setXYZ(i, _n.x, _n.y, _n.z); }
    }
}

export class SeatedSkirt {
    /** → one for this person's limbs (core/people.js), or null: no skirt, or legs that aren't hers to move (a skinned person's are empty). */
    static of(limbs) {
        const B = limbs.Body, legs = [limbs.Leg_L, limbs.Leg_R]; if (!B || !legs[0] || !legs[1] || legs.some(l => l.parent !== B.parent)) return null;
        const inside = (limb, mesh) => { _m.identity(); for (let o = mesh; o !== limb; o = o.parent) { o.updateMatrix(); _m.premultiply(o.matrix); } return _m.clone(); };
        const meshes = limb => { const out = []; limb.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry.attributes.position) out.push({ o, M: inside(limb, o) }); }); return out; };
        const span = ({ o, M }) => { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); return _b.copy(o.geometry.boundingBox).applyMatrix4(M); };
        const L = legs.map(meshes); let low = 0; for (const l of L) for (const e of l) low = Math.min(low, span(e).min.y);
        const len = -low; if (!(len > 0.2)) return null;
        const at = k => (legs[0].userData.basePos[k] + legs[1].userData.basePos[k]) / 2 - B.userData.basePos[k], hipY = at("y"), hipZ = at("z"), kneeY = -len / 2;
        const name = o => [].concat(o.material)[0].name || "";
        const cloths = meshes(B).filter(e => { const b = span(e); return (b.min.y < hipY - len * 0.3 && b.max.y < hipY + len * 0.75) || (name(e.o) === "Apron" && b.min.y < hipY); });
        if (!L.flat().some(e => BARE.test(name(e.o))) || !cloths.some(e => span(e).min.y < hipY + kneeY)) return null;          // (a long coat over trousers is no skirt)
        return new SeatedSkirt(B, cloths, L.flat(), { len, hipY, hipZ, kneeY });
    }
    constructor(body, cloths, legs, D) {
        this.body = body; this.D = D; this.step = 0; const k = `${D.hipY.toFixed(3)},${D.hipZ.toFixed(3)},${D.len.toFixed(3)}`;
        this.parts = [...cloths.map(e => ({ ...e, leg: false })), ...legs.map(e => ({ ...e, leg: true }))].map(e => Object.assign(e, { own: null, at: e.leg ? null : e.o.matrix.clone(), still: !e.leg && e.o.parent === body && e.o.matrixAutoUpdate, key: (e.leg ? "leg," : "cloth,") + k + "," + e.M.elements.map(x => x.toFixed(3)).join() }));
    }
    /** Her lap stays with her hips when she turns or leans in her seat (after the pose has its lean: core/people.js). */
    hold() {
        const B = this.body, on = this.step > 0; if (!on && !this.held) return; this.held = on;
        if (on) { B.updateMatrix(); _m.makeRotationFromQuaternion(B.userData.base).setPosition(B.userData.basePos.x, B.userData.basePos.y - this.low, B.userData.basePos.z); _i.copy(B.matrix).invert().multiply(_m); }
        for (const e of this.parts) if (e.still) { const o = e.o; (on ? _m.multiplyMatrices(_i, e.at) : _m.copy(e.at)).decompose(o.position, o.quaternion, o.scale); }
    }
    /** a = what both her thighs do (0: standing), drop(s) = how far down the hips are `s` of the way. */
    pose(a, drop, low) {
        this.low = low;
        const step = a < 0 ? Math.min(STEPS, Math.max(1, Math.round(-a / SEAT * STEPS))) : 0; if (step === this.step) return;
        this.step = step; const D = this.D, s = step / STEPS, A = -SEAT * s, sunk = drop(s);
        for (const e of this.parts) {
            if (e.own && e.o.geometry !== e.worn) e.own = null;          // (someone gave it another shape meanwhile: that one is hers now)
            if (!step) { if (e.own) e.o.geometry = e.own; e.own = e.worn = null; continue; }
            const src = e.own || e.o.geometry; e.own = src;
            e.worn = e.o.geometry = baked(src, e.key + step, g => through(src, g, e.M, e.leg
                ? (p, n) => { const t = shinT(p.y, D.kneeY, D.len), f = 1 - t, b = -A * t, c = Math.cos(b), q = Math.sin(b), y = (p.y - D.kneeY) * (1 - f), z = p.z * (1 - Math.min(1, f * 1.8)); p.x *= 1 - f;
                    p.y = c * y - q * z + D.kneeY - Math.cos(A) * sunk; p.z = q * y + c * z + Math.sin(A) * sunk; const ny = n.y; n.y = c * ny - q * n.z; n.z = q * ny + c * n.z; }          // (… and down with the hips, said in the turned leg's own frame)
                : (p, n) => { const rel = p.y - D.hipY; cloth(p, n, D.hipY, D.hipZ, D.kneeY, clothH(rel), clothT(rel, D.kneeY), A, -A); }));
        }
    }
}
