// features/story/home/lulu.js — LULU as players know her today: the open world's own model (lulu/lulu_new.glb, 3,300 triangles, one picture), its own walk (lulu/base.glb) and its own skirt (lulu/cloth.js, plain sums), moved by a few lines
// here. Not features/lulu itself: that hangs on the save and the world. The same few words as every person on this stage (figure.js).
import * as THREE from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { clothOf } from "../../lulu/cloth.js";
const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), SEAT = 1.42;
//             hips down, back; thigh, shin; arm forward, elbow, arm out; lean
const POSE = { stand: [0, 0, 0, 0, 0, 0, 0, 0], sit: [0.29, 0, SEAT, SEAT, 0.55, 0.75, 0.05, 0], kneel: [0.36, 0, 0.1, 1.5, 0.3, 0.5, 0, 0.05], crouch: [0.3, 0.08, 1.2, 1.5, 0.5, 0.7, 0, 0.25], carry: [0, 0, 0, 0, 0.62, 1.05, 0, 0], reach: [0, 0, 0, 0, 2.3, 0.3, 0, 0], bow: [0, 0, 0, 0, 0.3, 0.2, 0, 0.5] };
const COLOR = { Top: "#4FC3F7", Bottom: "#283593", Tights: "#2B2B3A", Shoes: "#E91E63" };
export function lulu(tpl, base, { hair } = {}) {
    const obj = new THREE.Group(), in_ = clone(tpl.scene), B = {}, own = [], mix = new THREE.AnimationMixer(in_), clip = n => mix.clipAction(base.animations.find(a => a.name === n)), idle = clip("Idle"), walk = clip("Walk"); obj.add(in_); obj.updateMatrixWorld(true);
    in_.traverse(o => { if (o.name) B[o.name.replace(/\./g, "")] = o; if (o.isMesh) { const m = o.material = o.material.clone(), n = m.name.replace(/[._]?\d+$/, ""); own.push(m); if (n === "Hair" && hair) m.color.set(hair); else if (COLOR[n]) m.color.set(COLOR[n]); o.castShadow = true; o.frustumCulled = false; } });
    for (const n in B) if (B[n].isBone) B[n].name = n; const cloth = clothOf(obj), hands = new THREE.Group(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), v = new THREE.Vector3(), hip0 = B.Hips.position.clone(); hands.position.set(0, 0.98, 0.34); obj.add(hands); idle.play(); walk.play(); walk.setEffectiveWeight(0);
    const now = [...POSE.stand]; let want = "stand", says = false, held = null, eye = null, w = 0, t = 0, yaw = 0, pitch = 0;
    /** turned about her own axis (x: across her), on top of what the walk does or (k → 1) instead of it */
    const turn = (b, axis, a, k = 0) => { if (!b) return; b.parent.getWorldQuaternion(qp).premultiply(obj.getWorldQuaternion(new THREE.Quaternion()).invert()).invert(); v.copy(axis).applyQuaternion(qp); if (k > 0) b.quaternion.slerp(b.userData.rest, k); b.quaternion.premultiply(q.setFromAxisAngle(v, a)); b.updateMatrixWorld(true); };
    for (const n in B) if (B[n].isBone) { B[n].userData.rest = B[n].quaternion.clone(); B[n].userData.clip = B[n].quaternion.clone(); }
    const bones = Object.values(B).filter(b => b.isBone);
    return {
        obj, get posed() { return want; }, pose(n) { want = POSE[n] ? n : "stand"; }, talk(on) { says = on; }, look(x, y, z) { eye = x == null ? null : [x, y, z]; }, hold(th) { hands.clear(); held = th || null; if (th) { hands.add(th); th.position.set(0, 0, 0); } },
        update(dt) {
            const sp = obj.userData.speed || 0, P = POSE[held && (want === "stand" || !POSE[want]) ? "carry" : want], e = 1 - Math.exp(-dt * 7); t += dt; w += ((sp > 0.05 ? 1 : 0) - w) * Math.min(1, dt * 8); for (let i = 0; i < 8; i++) now[i] += (P[i] - now[i]) * e; idle.setEffectiveWeight(1 - w); walk.setEffectiveWeight(w); walk.timeScale = Math.max(0.5, sp / 1.45); for (const b of bones) b.quaternion.copy(b.userData.clip); mix.update(dt); for (const b of bones) b.userData.clip.copy(b.quaternion);        /* (the mixer writes a bone only when its value changes: what was turned on top the frame before has to go first) */
            const [down, back, th, sh, ar, el, , lean] = now, legs = Math.min(1, th * 2 + sh), arms = Math.min(1, (ar + el) * 1.4); B.Hips.position.copy(hip0); B.Hips.position.y -= down; B.Hips.position.z -= back; in_.updateMatrixWorld(true); turn(B.Spine, X, lean);
            for (const s of ["L", "R"]) { turn(B["Thigh" + s], X, -th, legs); turn(B["Shin" + s], X, sh, legs); turn(B["Foot" + s], X, 0, legs); turn(B["UpperArm" + s], X, -ar - (says && s === "R" ? 0.35 + Math.sin(t * 4) * 0.18 : 0), arms); turn(B["ForeArm" + s], X, -el - (says && s === "R" ? 0.5 : 0), arms); if (held) turn(B["ForeArm" + s], Y, s === "L" ? -0.35 : 0.35); }
            let y = 0, p = 0; if (eye) { v.set(eye[0], eye[1], eye[2]); obj.worldToLocal(v); y = Math.max(-1, Math.min(1, Math.atan2(v.x, v.z))); p = Math.max(-0.4, Math.min(0.5, Math.atan2(1.5 - down - v.y, Math.hypot(v.x, v.z)))); } yaw += (y - yaw) * e; pitch += (p - pitch) * e; turn(B.Head, Y, yaw); turn(B.Head, X, pitch); if (cloth) cloth(dt);
        },
        dispose() { hands.clear(); mix.stopAllAction(); mix.uncacheRoot(in_); obj.removeFromParent(); in_.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); for (const m of own) m.dispose(); },
    };
}
