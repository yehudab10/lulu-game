// features/story/home/toy.js — the family as the open world draws them (its own models: ima_person, law_abba, dina_person, homes_bubbe, lulu_person: a body, two arms, two legs), moved by a few lines of the story's own.
// Same words as every person on this stage (figure.js). Why not the game's: core/people.js hangs on the save and the world.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const lerp = (a, b, k) => a + (b - a) * k, POSE = { /* hips down, leg angle, arm angle, lean */ stand: [0, 0, 0, 0], walk: [0, 0, 0, 0], sit: [0.34, -1.5, -0.5, 0], kneel: [0.42, 1.2, -0.4, 0.1], crouch: [0.4, -1.3, -0.6, 0.25], carry: [0, 0, -1.1, 0], reach: [0, 0, -2.5, 0], eat: [0.34, -1.5, -2.2, 0.06], peel: [0.34, -1.5, -0.95, 0.06], phone: [0, 0, -2.2, 0] };
/** A limb's parts (skin, sleeve, eyes …) as ONE mesh with the colors in its corners: five draws a person instead of thirty. */
function oneLimb(limb, mat, hair, own) {
    limb.updateMatrixWorld(true); const back = limb.matrixWorld.clone().invert(), parts = [], M = new THREE.Matrix4(), c = new THREE.Color(), gone = [];
    limb.traverse(o => { if (!o.isMesh) return; gone.push(o); const m = o.material, g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.applyMatrix4(M.multiplyMatrices(back, o.matrixWorld)); c.copy(m.color); if (hair && /^Hair$/.test(m.name)) c.set(hair); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); parts.push(g); });
    if (!parts.length) return; const g = mergeGeometries(parts, false); for (const p of parts) p.dispose(); own.push(g); for (const o of gone) if (o !== limb) o.removeFromParent(); if (limb.isMesh) { limb.geometry = g; limb.material = mat; limb.castShadow = true; } else { const o = new THREE.Mesh(g, mat); o.castShadow = true; o.name = "part"; limb.add(o); }
}
export function toy(tpl, { hair, h } = {}) {
    const obj = new THREE.Group(), in_ = tpl.clone(true), P = {}, own = [], mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); obj.add(in_);
    in_.traverse(o => { const n = o.name.replace(/[._]?\d+$/, ""); if (/^(Arm_L|Arm_R|Leg_L|Leg_R|Body)$/.test(n) && !P[n]) P[n] = o; }); for (const n in P) oneLimb(P[n], mat, hair, own); obj.userData.hair = hair || null;
    const box = new THREE.Box3().setFromObject(in_), tall = box.max.y - box.min.y, k = h ? h / tall : 1; in_.scale.multiplyScalar(k); const hands = new THREE.Group(); hands.position.set(0, tall * 0.56, tall * 0.24); in_.add(hands); hands.scale.setScalar(1 / k);
    const now = [0, 0, 0, 0]; let want = "stand", t = Math.random() * 9, says = false, eye = null, held = null, yaw = 0; const v = new THREE.Vector3(), y0 = in_.position.y;
    return {
        obj, get posed() { return want; }, pose(n) { want = POSE[n] ? n : "stand"; }, talk(on) { says = on; }, look(x, y, z) { eye = x == null ? null : [x, y, z]; }, hold(th) { hands.clear(); held = th || null; if (th) { hands.add(th); th.position.set(0, 0, 0); } },
        update(dt) {
            const sp = obj.userData.speed || 0, Q = POSE[held && (want === "stand" || want === "walk") ? "carry" : want], e = 1 - Math.exp(-dt * 7), go = sp > 0.05; t += dt * (go ? sp * 4.4 : 1); for (let i = 0; i < 4; i++) now[i] = lerp(now[i], Q[i], e); const w = go ? Math.sin(t) * Math.min(0.6, sp * 0.45) : 0;
            in_.position.y = y0 - now[0] * (tall / 1.65) * k + (go ? Math.abs(Math.cos(t)) * 0.035 : Math.sin(t * 1.5) * 0.004); in_.rotation.x = now[3]; if (P.Leg_L) { P.Leg_L.rotation.x = now[1] + w; P.Leg_R.rotation.x = now[1] - w; } const a = held ? 0 : w; if (P.Arm_L) { P.Arm_L.rotation.x = now[2] - a + (want === "peel" ? Math.sin(t * 5) * 0.16 : 0); P.Arm_R.rotation.x = (want === "reach" || want === "phone" ? now[2] : now[2]) + a + (says ? Math.sin(t * 4) * 0.22 - 0.3 : 0); if (want === "phone") P.Arm_L.rotation.x = -0.1 + (says ? Math.sin(t * 5) * 0.4 : 0); }
            let y = 0; if (eye) { v.set(eye[0], eye[1], eye[2]); obj.worldToLocal(v); y = Math.max(-0.5, Math.min(0.5, Math.atan2(v.x, v.z))); } yaw = lerp(yaw, y, e * 0.6); if (P.Body) P.Body.rotation.y = yaw * (go ? 0 : 1);
        },
        dispose() { hands.clear(); obj.removeFromParent(); mat.dispose(); for (const g of own) g.dispose(); },
    };
}
