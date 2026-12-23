// features/lulu — THE NEW LULU'S SKIRT (lulu_new*.glb: 3d/blender/artblock/luluskin.py): four bones of its own, put where her legs push the cloth, after every pose, gesture and
// hand-off of the frame (index.js › handOffAll). The sums are the townspeople's (features/artblock/moves.js › cloth); a model without those bones (today's Lulu) gets null.
import * as THREE from "three";
import { cloth, BONE_NAMES } from "../artblock/moves.js";
const AT = n => BONE_NAMES.indexOf(n), JOINTS = { thighL: "ThighL", thighR: "ThighR", calfL: "ShinL", calfR: "ShinR", footL: "FootL", footR: "FootR" }, SK = ["SkF1", "SkF2", "SkB1", "SkB2"];
const HEEL = 0.72, HIP = 0.80, KNEE = 0.44, HEM = 0.27, _inv = new THREE.Matrix4(), _h = new THREE.Matrix4(), _hi = new THREE.Matrix4(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), BIND = new THREE.Matrix4().makeTranslation(0, HIP, 0);
export function clothOf(obj) {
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
    return (dt, w = null) => {          // (w: person.js › carry(): how far the hem trails (h) and swings aside (r))
        B.Hips.updateWorldMatrix(true, true); _inv.copy(obj.matrixWorld).invert(); modest(); _h.multiplyMatrices(_inv, B.Hips.matrixWorld); _h.decompose(_p, _q, _s); _q.toArray(P.Q, AT("pelvis") * 4); _hi.copy(_h).invert();
        for (const [k, n] of Object.entries(JOINTS)) _p.setFromMatrixPosition(B[n].matrixWorld).applyMatrix4(_inv).toArray(P.J, AT(k) * 3);
        P.pad = obj.userData.hem < 0.2 ? 0.075 : 0; cloth(K, P, Math.min(0.1, dt), HIP, KNEE, obj.userData.hem || HEM);          // (hem: how low what she wears hangs; a robe goes round her feet)
        SK.forEach((n, i) => { const o = i * 12, X = P.X; _m.set(X[o], X[o + 1], X[o + 2], X[o + 3], X[o + 4], X[o + 5], X[o + 6], X[o + 7], X[o + 8], X[o + 9], X[o + 10], X[o + 11], 0, 0, 0, 1); if (w) { const back = i > 1, a = (back ? Math.max(0, w.h) : Math.min(0, w.h)) * (i % 2 ? 0.55 : 0.2), b = (w.r || 0) * (i % 2 ? 0.5 : 0.25); if (Math.abs(a) + Math.abs(b) > 0.004) { _c.set(0, i % 2 ? KNEE : HIP, 0).applyMatrix4(_m); _r.makeRotationFromEuler(_e.set(a, 0, b)); _r.setPosition(_c.clone().sub(_p.copy(_c).applyMatrix4(_r))); _m.premultiply(_r); } } B[n].matrix.copy(_hi).multiply(_m).multiply(BIND); B[n].matrixWorldNeedsUpdate = true; B[n].updateMatrixWorld(true); });
    };
}
