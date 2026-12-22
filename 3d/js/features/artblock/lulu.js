// features/artblock — LULU, two ways (the panel's "Lulu" button): HERS = today's Lulu, untouched · NEW = her own look (long hair, the shades
// up on it, her colours) on the block's new body, moved by HER OWN skeleton, bone by bone, every frame: every walk, wave, sit, jump and gesture she
// has stays hers, and whatever a feature hangs on her stays where it is. Today's body is hidden, not gone: it still throws the shadow.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
const FROM = { pelvis: "Hips", spine1: "Spine", spine2: "Spine", chest: "Chest", clavL: "Chest", clavR: "Chest", neck: "Neck", head: "Head" };
for (const s of ["L", "R"]) Object.assign(FROM, { ["arm" + s]: "UpperArm" + s, ["fore" + s]: "ForeArm" + s, ["hand" + s]: "ForeArm" + s, ["fing" + s]: "ForeArm" + s, ["thigh" + s]: "Thigh" + s, ["calf" + s]: "Shin" + s, ["foot" + s]: "Foot" + s, ["toe" + s]: "Foot" + s });
const WEAR = ["torsoW", "puffs", "skirt", "hairLulu", "shades"], CELLS = { torso: 2, skirt: 0, shoe: 0, hat: 0 };
const HANG = 27 * Math.PI / 180, _q = new THREE.Quaternion(), _o = new THREE.Quaternion(), _r = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), hang = { L: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -HANG), R: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), HANG) };
export function takeLulu(folk, inside, frame) {
    const L = { p: null, s: null, on: false, hid: [], rest: null, colT: 0 };
    /** each bone's turn at rest, in her own frame */
    function restOf(p) { const R = {}; const go = b => { if (R[b]) return R[b]; const par = Object.keys(p.bones).find(k => p.bones[k] === p.bones[b].parent), q = p.bones[b].userData.rest || p.bones[b].quaternion; return (R[b] = par ? go(par).clone().multiply(q) : q.clone()); }; for (const b of new Set(Object.values(FROM))) if (p.bones[b]) go(b); return R; }
    function colours(p) { const c = {}; p.obj.traverse(o => { if (o.isSkinnedMesh) for (const m of [].concat(o.material)) c[(m.name || "").replace(/\.\d+$/, "")] = "#" + m.color.getHexString(); }); return { skin: c.Skin || "#f3c6a2", hair: c.Hair || "#6b3f22", top: c.Top || "#2fa7d8", bottom: c.Bottom || "#3b46a8", acc: c.Shoes || "#e91e63" }; }
    function drop() { for (const [m, k] of L.hid) m.layers.mask = k; L.hid = []; if (L.s) folk.drop(L.s); L.s = L.p = null; }
    return {
        L, get active() { return !!L.s; },
        /** her old body throws the shadow: its meshes are lit up for the shadow pass alone (main.js) */
        shadow(v) { for (const [m, k] of L.hid) m.layers.mask = v ? k : 0; },
        frame(dt) {
            const F = ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F, p = F && F.lulu, ok = L.on && p && p.bones && p.bones.Hips && p.obj.parent && !F.disguise && inside(p.obj.position.x, p.obj.position.z);
            if (L.p && (!ok || p !== L.p)) drop(); if (!ok) return;
            if (!L.p) { const c = colours(p), s = folk.spawn({ build: "lulu", wear: WEAR, cells: CELLS, colors: c, seed: 0.3 }); if (!s) return; s.pose.play("idleA"); L.p = p; L.s = s; L.rest = restOf(p); L.key = JSON.stringify(c); p.obj.traverse(o => { if (o.isSkinnedMesh) { L.hid.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
            const s = L.s, P = s.pose, M = folk.M, B = s.B; s.visible = p.obj.visible; if (!s.visible) return; if ((L.colT -= dt) <= 0) { L.colT = 1; const c = colours(p), k = JSON.stringify(c); if (k !== L.key) { L.key = k; s.dress(WEAR, c, CELLS); } }
            p.obj.updateWorldMatrix(true, true); p.obj.getWorldQuaternion(_o).invert(); const names = Object.keys(M.I), Q = P.Q; let low = 9;
            for (const n of names) { const b = p.bones[FROM[n]], i = M.I[n] * 4; if (!b) continue; b.getWorldQuaternion(_q).premultiply(_o); _q.multiply(_r.copy(L.rest[FROM[n]]).invert()); const arm = /^(arm|fore|hand|fing)/.test(n); if (arm) _q.multiply(hang[n.slice(-1)]); Q[i] = _q.x; Q[i + 1] = _q.y; Q[i + 2] = _q.z; Q[i + 3] = _q.w; }
            // her hips' own path (a bob, a sit, a crouch), scaled to these legs; the lower shoe where her own lower shoe is
            p.bones.Hips.getWorldPosition(_v); p.obj.worldToLocal(_v); for (const f of ["FootL", "FootR"]) { p.bones[f].getWorldPosition(_w); p.obj.worldToLocal(_w); const y = _w.y; p.bones[f].getWorldQuaternion(_q).premultiply(_o).multiply(_r.copy(L.rest[f]).invert()); for (const z of [-0.06, 0.13]) low = Math.min(low, y + _w.set(0, -0.085, z).applyQuaternion(_q).y); }          // (heel and toe, not the ankle: that one rises when she pushes off)
            P.place(B, _v.x, _v.y * B.hipY / 0.86, _v.z, Math.max(0, low));
            s.root = (L.root || (L.root = new THREE.Matrix4())).multiplyMatrices(frame, p.obj.matrixWorld); s.root.elements[13] += Math.max(0, 0.055 - p.obj.matrixWorld.elements[13]);          // (the paving is painted 5.5 cm above y 0; foot stands her at 5 already)
             folk.fill(s, false); const talk = !!(p.talkT > 0 || (p.last && p.last.talk)); s.t += dt; s.face(dt, talk, null); s.write();
        },
        set(v) { L.on = v; if (!v) drop(); }, drop,
    };
}
