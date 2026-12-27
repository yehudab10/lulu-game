// features/lulu — THE NEW LULU'S SKIRT (lulu_new*.glb: 3d/blender/artblock/luluskin.py): four bones of its own, put where her legs push the cloth, after every pose, gesture and
// hand-off of the frame (index.js › handOffAll). The sums are the townspeople's (features/artblock/moves.js › cloth); a model without those bones (today's Lulu) gets null.
import * as THREE from "three";
import { cloth, BONE_NAMES } from "../artblock/moves.js";
const AT = n => BONE_NAMES.indexOf(n), JOINTS = { thighL: "ThighL", thighR: "ThighR", calfL: "ShinL", calfR: "ShinR", footL: "FootL", footR: "FootR" }, SK = ["SkF1", "SkF2", "SkB1", "SkB2"];
const PALM = [0.228, 0.80, 0.004], HEEL = 0.72, HIP = 0.80, KNEE = 0.44, HEM = 0.27, _inv = new THREE.Matrix4(), _h = new THREE.Matrix4(), _hi = new THREE.Matrix4(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), BIND = new THREE.Matrix4().makeTranslation(0, HIP, 0);
const LAY = { x: 0.88, z: 0.37, len: 0.93, up: 0 }, _f = new THREE.Matrix4(), _g = new THREE.Matrix4();          // (on the floor: how wide, how thick, how far down her shins, how far off them)
const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export function clothOf(obj, bones = null) {
    const B = {}; obj.traverse(o => { if (o.isBone || SK.includes(o.name)) B[o.name] = o; }); if (!B.SkF1 || !B.Hips) return null;
    const P = { Q: new Float32Array(96), J: new Float32Array(72), X: new Float32Array(72) }, K = { sc: new Float32Array(72).fill(1), legK: 1 }; for (const n of SK) B[n].matrixAutoUpdate = false;
    const legs = [["ShinL", "FootL"], ["ShinR", "FootR"]].map(([s, f]) => ({ s: B[s], f: B[f], set: new THREE.Quaternion(2, 0, 0, 0) })), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _x = new THREE.Vector3();
    /** a heel in the air isn't thrown higher behind her than the cloth can go (as the townspeople's: moves.js › modest); a foot on the ground is left alone. Once a pose, not once a frame: what was set is known again. */
    const modest = () => {
        for (const l of legs) {
            if (!l.s || !l.f || l.s.quaternion.equals(l.set)) continue; _a.setFromMatrixPosition(l.s.matrixWorld).applyMatrix4(_inv); _b.setFromMatrixPosition(l.f.matrixWorld).applyMatrix4(_inv); const h = _b.y; _b.sub(_a); const a = Math.atan2(_b.z, -_b.y), k = Math.min(1, Math.max(0, (h - 0.14) / 0.14));
            if (a < -HEEL && k > 0) { l.s.parent.getWorldQuaternion(_pq); _x.set(1, 0, 0).applyQuaternion(obj.getWorldQuaternion(_t)); _x.applyQuaternion(_pq.invert()); l.s.quaternion.premultiply(_t.setFromAxisAngle(_x, (a + HEEL) * 0.6 * k)); l.s.updateMatrixWorld(true); }
            l.set.copy(l.s.quaternion);
        }
    };
    const _c = new THREE.Vector3(), _r = new THREE.Matrix4(), _e = new THREE.Euler();
    // what she carries (HangL, HangR: a pocketbook, a briefcase, a clipboard) hangs from her palm, straight down whatever her arm does, and leans on her skirt instead of going through it
    let skin = bones; if (!skin) obj.traverse(o => { if (o.isSkinnedMesh && !skin) skin = o.skeleton; }); const hold = skin ? [["HangL", "ForeArmL", 1], ["HangR", "ForeArmR", -1]].map(([h, a, sg]) => { const i = skin.bones.findIndex(b => b.name === a), b = skin.bones.find(q => q.name === h); if (i < 0 || !b) return null; b.matrixAutoUpdate = false; return { b, arm: skin.bones[i], inv: skin.boneInverses[i], sg, at: new THREE.Vector3(sg * PALM[0], PALM[1], PALM[2]) }; }).filter(Boolean) : [];
    const carry = () => {
        for (const h of hold) {
            _p.copy(h.at).applyMatrix4(h.inv).applyMatrix4(h.arm.matrixWorld).applyMatrix4(_inv); const low = _p.y < 1.0 ? 1 : 0; _p.x += low * h.sg * Math.min(0.02, Math.max(0, 0.25 - h.sg * _p.x)); const lean = low * h.sg * Math.min(0.42, Math.max(0, (0.315 - h.sg * _p.x) * 2.6));
            _r.makeRotationFromEuler(_e.set(0, 0, lean)); _m.makeTranslation(_p.x, _p.y, _p.z).multiply(_r).multiply(_r.makeTranslation(-h.at.x, -h.at.y, -h.at.z)); h.b.matrix.copy(_hi).multiply(_m).multiply(BIND); h.b.matrixWorldNeedsUpdate = true; h.b.updateMatrixWorld(true);
        }
    };
    return (dt, w = null) => {          // (w: person.js › carry(): how far the hem trails (h) and swings aside (r))
        B.Hips.updateWorldMatrix(true, true); _inv.copy(obj.matrixWorld).invert(); if (!obj.userData.trousers && !(obj.userData.hem > 0.4)) modest();          /* (trousers, or a hem at her knee with leggings under it: nothing for a heel to throw up) */  _h.multiplyMatrices(_inv, B.Hips.matrixWorld); _h.decompose(_p, _q, _s); _q.toArray(P.Q, AT("pelvis") * 4); _hi.copy(_h).invert();
        for (const [k, n] of Object.entries(JOINTS)) _p.setFromMatrixPosition(B[n].matrixWorld).applyMatrix4(_inv).toArray(P.J, AT(k) * 3);
        P.pad = obj.userData.hem < 0.2 ? 0.075 : 0; cloth(K, P, Math.min(0.1, dt), HIP, KNEE, obj.userData.hem || HEM);          // (hem: how low what she wears hangs; a robe goes round her feet)
        // lying down (her body on its back, her legs straight): the cloth falls flat onto her legs, so nobody at her feet looks into an open hem
        const e = obj.matrixWorld.elements, up = e[5] / Math.max(1e-6, Math.hypot(e[4], e[5], e[6])), J = P.J, tz = (J[AT("thighL") * 3 + 2] + J[AT("thighR") * 3 + 2]) / 2, fz = (J[AT("footL") * 3 + 2] + J[AT("footR") * 3 + 2]) / 2, flat = soft((0.85 - Math.abs(up)) / 0.4) * (1 - soft((Math.abs(fz - tz) - 0.12) / 0.18));
        // down on the floor itself (upright, her knees as high as her hips or higher, BOTH shins sloping away in front): from the knee on the cloth lies along her shins and close round them,
        // down to her ankles. It hung straight down, behind her shins, and a lens near the ground looked in under it (ci/bugs-money saw it; modestsitnew.js)
        const kn = (J[AT("calfL") * 3 + 1] + J[AT("calfR") * 3 + 1]) / 2, kz = (J[AT("calfL") * 3 + 2] + J[AT("calfR") * 3 + 2]) / 2, hipY = (J[AT("thighL") * 3 + 1] + J[AT("thighR") * 3 + 1]) / 2; let sl = 9; for (const q of ["L", "R"]) sl = Math.min(sl, Math.atan2(J[AT("foot" + q) * 3 + 2] - J[AT("calf" + q) * 3 + 2], J[AT("calf" + q) * 3 + 1] - J[AT("foot" + q) * 3 + 1]));
        const floor = soft((sl - 0.15) / 0.35) * soft((kn - hipY + 0.05) / 0.08) * soft((up - 0.6) / 0.25);
        if (floor > 0.002) { const fy = (J[AT("footL") * 3 + 1] + J[AT("footR") * 3 + 1]) / 2, L = Math.hypot(fy - kn, fz - kz) || 1, dy = (fy - kn) / L, dz = (fz - kz) / L, kx = (J[AT("calfL") * 3] + J[AT("calfR") * 3]) / 2, ln = LAY.len * L / (KNEE - Math.min(0.3, obj.userData.hem || HEM)); _f.set(LAY.x, 0, 0, kx, 0, -dy * ln, dz * LAY.z, kn + dy * ln * KNEE + dz * LAY.up, 0, -dz * ln, -dy * LAY.z, kz + dz * ln * KNEE - dy * LAY.up, 0, 0, 0, 1); }
        // a skirt that ends at her knee has no fall of cloth past it: seated (both thighs forward) the whole of it lies round her thighs, close to them, so it is no umbrella over her lap (ci/outfits)
        let kn2 = 0; if (obj.userData.knee) { const ang = q => Math.atan2(J[AT("calf" + q) * 3 + 2] - J[AT("thigh" + q) * 3 + 2], J[AT("thigh" + q) * 3 + 1] - J[AT("calf" + q) * 3 + 1]), aL = ang("L"), aR = ang("R"); kn2 = soft((Math.min(aL, aR) - 0.35) / 0.5) * soft((up - 0.5) / 0.3); if (kn2 > 0.002) { const a = (aL + aR) / 2, c = Math.cos(a), s = Math.sin(a), l = q => AT(q) * 3, kx = (J[l("calfL")] + J[l("calfR")]) / 2, hx = (J[l("thighL")] + J[l("thighR")]) / 2, w2 = Math.max(0.88, (Math.abs(J[l("calfL")] - J[l("calfR")]) / 2 + 0.1) / 0.228), lean = (hx - kx) / (HIP - KNEE), z = 0.53, d = 0.004;
            _g.set(w2, lean, 0, hx - lean * HIP, 0, c, s * z, hipY - c * HIP + s * d, 0, -s, c * z, tz + s * HIP + c * d, 0, 0, 0, 1); } }
        SK.forEach((n, i) => { const o = i * 12, X = P.X; _m.set(X[o], X[o + 1], X[o + 2], X[o + 3], X[o + 4], X[o + 5], X[o + 6], X[o + 7], X[o + 8], X[o + 9], X[o + 10], X[o + 11], 0, 0, 0, 1); if (w) { const back = i > 1, a = (back ? Math.max(0, w.h) : Math.min(0, w.h)) * (i % 2 ? 0.55 : 0.2), b = (w.r || 0) * (i % 2 ? 0.5 : 0.25); if (Math.abs(a) + Math.abs(b) > 0.004) { _c.set(0, i % 2 ? KNEE : HIP, 0).applyMatrix4(_m); _r.makeRotationFromEuler(_e.set(a, 0, b)); _r.setPosition(_c.clone().sub(_p.copy(_c).applyMatrix4(_r))); _m.premultiply(_r); } } if (kn2 > 0.002) { const M = _m.elements, N = _g.elements, q = i < 2 ? 0.84 : 1; for (let k = 0; k < 16; k++) M[k] += (N[k] * (k > 7 && k < 11 ? q : 1) - M[k]) * kn2; }          /* (on top it lies closer than underneath) */ else if (floor > 0.002 && i % 2) { const M = _m.elements, N = _f.elements; for (let k = 0; k < 16; k++) M[k] += (N[k] - M[k]) * floor; } if (flat > 0.002) { const c = i % 2 ? fz : tz, z = 1 - (i % 2 ? (obj.userData.hem < 0.2 ? 0.58 : 0.46) : 0.2) * flat, x = 1 - (i % 2 ? 0.14 : 0.05) * flat; _m.premultiply(_r.set(x, 0, 0, 0, 0, 1, 0, 0, 0, 0, z, c * (1 - z), 0, 0, 0, 1)); } B[n].matrix.copy(_hi).multiply(_m).multiply(BIND); B[n].matrixWorldNeedsUpdate = true; B[n].updateMatrixWorld(true); });
        if (obj.userData.carries !== false) carry();
    };
}
