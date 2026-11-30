// core/anim.js — 🎞️ ctx.anim: one-line prop animation for any feature (ci/animate; the owner: "Anything that doesn't
// have animation should be added"). A thin layer on core/tween.js (game time: a pause freezes it, the test clock drives
// it) that adds what doors, lids, tills and pumps need — a hinge from the rest pose, a squash-pop, a shake — and keeps
// it cheap on phones: something too far away for the graphics level, or one more than the level's budget of moving
// things, simply JUMPS to where it ends (same end state, no tween). Never blocks input; never sends a message — a
// door other players see open is one whose open state is already shared, and every screen animates it itself.
//
//   ctx.anim.hinge(obj, "y", -1.9, { dur, ease, key })   open from the rest angle (0 = back to rest) — doors, lids, gates
//   ctx.anim.to(obj, { "position.y": 0.4 }, opts)       tween() with the throttle (any dotted path, scale: n)
//   ctx.anim.pulse(obj, { amount: 0.12, dur: 0.22 })     a squash-pop (a button pressed, a coin in a slot, a till)
//   ctx.anim.shake(obj, { amount: 0.05, dur: 0.35 })     a rattle (a locked door, a stuck machine, a kicked bin)
//   ctx.anim.ok(obj)                                     would it animate now (near enough + within budget)?
//   ctx.anim.stop(obj, key) · ctx.anim.busy(obj, key)    stopTweens / tweening
//   ctx.anim.door({ wall: { x, z }, from })              a door swinging in a wall (merged buildings' walk-ins)
//   ctx.anim.pulseAt(instancedMesh, j, { from, to })     pop ONE instance (+ ease its colour) — meter heads, lamps…
// Every call returns tween()'s handle { stop(jump), done } (a jumped one is already done).
import * as THREE from "three";
import { ctx } from "./ctx.js";
import { tween, stopTweens, tweening, TW } from "./tween.js";

// per graphics level: how far away things still animate (m from the camera), how many may move at once
const LEVEL = { low: { far: 28, max: 24 }, medium: { far: 50, max: 80 }, high: { far: 90, max: 240 } };
const _p = new THREE.Vector3();
const level = () => LEVEL[ctx.gfx && ctx.gfx.tier] || LEVEL.medium;

/** Near enough to the camera and within the level's budget of moving things? (Not a THREE object → always.) */
function ok(obj) {
    const L = level();
    if (TW.list.length >= L.max) return false;
    if (!obj || !obj.isObject3D || !ctx.camera) return true;
    if (!obj.parent) return false;
    obj.getWorldPosition(_p);
    return _p.distanceToSquared(ctx.camera.position) <= L.far * L.far;
}
/** tween() — or, when it shouldn't animate now, the same end state at once. */
function to(obj, props, opts = {}) {
    if (ok(obj)) return tween(obj, props, opts);
    return tween(obj, props, Object.assign({}, opts, { dur: 0.0001, delay: 0, yoyo: false, loop: 0 }));
}
/** A hinge: the axis' angle = its REST angle + `angle` (remembered the first time it's moved, so open / close never drift). */
function hinge(obj, axis = "y", angle = 0, opts = {}) {
    if (!obj) return null;
    const rest = obj.userData.animRest || (obj.userData.animRest = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z });
    return to(obj, { ["rotation." + axis]: rest[axis] + angle }, Object.assign({ dur: 0.35, ease: "out", key: "hinge" }, opts));
}
/** A squash-pop: a little bigger and back (yoyo) from its own scale. */
function pulse(obj, { amount = 0.12, dur = 0.22, key = "pulse" } = {}) {
    if (!obj || !obj.scale) return null;
    const s0 = obj.userData.animScale || (obj.userData.animScale = obj.scale.x);
    obj.scale.setScalar(s0);
    return to(obj, { scale: s0 * (1 + amount) }, { dur: dur / 2, ease: "out", yoyo: true, key });
}
/** A rattle: a few quick turns about z (or `axis`) and back to rest. */
function shake(obj, { amount = 0.05, dur = 0.35, axis = "z", key = "shake" } = {}) {
    if (!obj) return null;
    const rest = obj.userData.animRest || (obj.userData.animRest = { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z });
    obj.rotation[axis] = rest[axis] - amount;
    return to(obj, { ["rotation." + axis]: rest[axis] + amount }, { dur: dur / 6, ease: "inOut", yoyo: true, loop: 3, key,
        onDone: () => { obj.rotation[axis] = rest[axis]; } });
}

// ── A DOOR IN A WALL (walk-ins: the town's / highway's buildings are merged meshes — their doors can't turn). A slab in
// the wall's own colour, hinged at one edge, swings over a dark doorway, then both go. ─────────────────────────────
const _ray = new THREE.Raycaster(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _c = new THREE.Color();
const DOORWAY = new THREE.MeshBasicMaterial({ color: "#1b1512" });
const DOORS = [];
/** The wall nearest a point (chest height, within `reach` m, any of 12 directions or along `dir`): { x, z, nx, nz, color } | null. */
function wallAt(x, z, { reach = 2.6, dir = null, y = 1.0, minR = 4.5 } = {}) {
    const dirs = dir ? [dir] : Array.from({ length: 12 }, (_, i) => ({ x: Math.sin(i * Math.PI / 6), z: Math.cos(i * Math.PI / 6) }));
    let best = null;
    for (const v of dirs) {
        _ray.set(_o.set(x, y, z), _d.set(v.x, 0, v.z).normalize());
        _ray.far = reach; _ray.camera = ctx.camera;               // (sprites need the camera to be hit-tested)
        let hits = [];
        try { hits = _ray.intersectObjects(ctx.scene.children, true); } catch (e) { continue; }
        for (const h of hits) {
            const o = h.object;
            if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !h.face || !o.visible || o.userData.animDoor) continue;
            // (a WALL: big static geometry — a building / a merged town block — never a car, a person or a prop in the way)
            const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
            if (g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < minR) continue;
            const n = h.face.normal.clone().transformDirection(o.matrixWorld);
            if (Math.abs(n.y) > 0.3) continue;                          // (floors / roofs / awnings)
            if (!best || h.distance < best.d) {
                let col = null;
                const ca = o.geometry.attributes.color;
                if (ca) { _c.setRGB(0, 0, 0); for (const k of ["a", "b", "c"]) { _c.r += ca.getX(h.face[k]) / 3; _c.g += ca.getY(h.face[k]) / 3; _c.b += ca.getZ(h.face[k]) / 3; } col = _c.clone(); }
                const m = Array.isArray(o.material) ? o.material[h.face.materialIndex || 0] : o.material;
                if (m && m.color) col = col ? col.multiply(m.color) : m.color.clone();
                best = { d: h.distance, x: h.point.x, z: h.point.z, nx: n.x, nz: n.z, color: col };
            }
            break;
        }
    }
    return best;
}
/** A door swinging in a wall: opts { x, z (on the wall), nx, nz (out of the wall), w 1.0, h 2.1, color, from "closed" |
 *  "open", dur 0.4, hold 1.4 (s it stays, then goes) }. `wall: { x, z }` instead finds the wall + its colour there.
 *  Far / over the level's budget → nothing at all (never a pop). Returns the group or null. */
function door(opts = {}) {
    let { x, z, nx, nz, w = 1.0, h = 2.1, color = null, from = "closed", dur = 0.4, hold = 1.4, y = 0 } = opts;
    if (opts.wall) {
        const W = wallAt(opts.wall.x, opts.wall.z, opts.wall);
        if (!W) return null;
        ({ x, z, nx, nz } = W); color = color || W.color;
    }
    if (x == null || !ctx.scene) return null;
    _o.set(x, y + 1, z);
    const L = level();
    if (!ctx.camera || _o.distanceToSquared(ctx.camera.position) > L.far * L.far || TW.list.length >= L.max) return null;
    const g = new THREE.Group(); g.userData.animDoor = true;
    const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    g.position.set(x + nx * 0.03, y, z + nz * 0.03);
    g.rotation.y = Math.atan2(nx, nz);                                      // (local +z = out of the wall)
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(w, h), DOORWAY);
    hole.position.set(0, h / 2, 0.005); hole.userData.animDoor = true; g.add(hole);
    const hingeN = new THREE.Group(); hingeN.position.set(-w / 2, 0, 0.03); g.add(hingeN);
    const slabMat = new THREE.MeshStandardMaterial({ color: color || "#6D4C41", roughness: 0.7 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h * 0.98, 0.05), slabMat);
    slab.position.set(w / 2, h / 2, 0); slab.castShadow = true; slab.userData.animDoor = true; hingeN.add(slab);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: "#C9A227", metalness: 0.6, roughness: 0.3 }));
    knob.position.set(w * 0.85, h * 0.47, 0.05); slab.add(knob);
    const OPEN = 1.55;
    hingeN.rotation.y = from === "open" ? OPEN : 0;
    ctx.scene.add(g);
    DOORS.push(g);
    tween(hingeN, { "rotation.y": from === "open" ? 0 : OPEN }, { dur, ease: "out", key: "door" });
    const gone = () => { const i = DOORS.indexOf(g); if (i >= 0) DOORS.splice(i, 1); if (g.parent) g.parent.remove(g); hole.geometry.dispose(); slab.geometry.dispose(); slabMat.dispose(); knob.geometry.dispose(); knob.material.dispose(); };
    tween(g, { "position.y": g.position.y }, { dur: dur + hold, onDone: gone, key: "doorLife" });
    return g;
}

/** A squash-pop of ONE instance of an InstancedMesh (a meter head, a street lamp…) — and, with `from` / `to` colours,
 *  its instance colour eased across. Far / over budget → straight to the end colour, no pop. */
const _ip = new THREE.Vector3(), _iq = new THREE.Quaternion(), _is = new THREE.Vector3(), _im = new THREE.Matrix4();
function pulseAt(im, j, { amount = 0.18, dur = 0.32, from = null, to: toC = null } = {}) {
    if (!im || !im.isInstancedMesh || j < 0 || j >= im.count) return null;
    const m0 = new THREE.Matrix4(); im.getMatrixAt(j, m0);
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); m0.decompose(p, q, sc);
    const cA = from ? new THREE.Color(from) : null, cB = toC ? new THREE.Color(toC) : null, cc = new THREE.Color();
    _ip.copy(p).applyMatrix4(im.matrixWorld);
    const L = level(), near = ctx.camera && _ip.distanceToSquared(ctx.camera.position) <= L.far * L.far && TW.list.length < L.max;
    const set = k => {
        const f = 1 + amount * Math.sin(Math.PI * k);
        im.setMatrixAt(j, _im.compose(p, q, _is.copy(sc).multiplyScalar(f))); im.instanceMatrix.needsUpdate = true;
        if (cA && cB && im.instanceColor) { im.setColorAt(j, cc.copy(cA).lerp(cB, Math.min(1, k * 1.6))); im.instanceColor.needsUpdate = true; }
    };
    const st = { k: 0 };
    if (!near) { set(1); return null; }
    return tween(st, { k: 1 }, { dur, ease: "linear", onUpdate: () => set(st.k), onDone: () => set(1) });
}

export const anim = { to, hinge, pulse, pulseAt, shake, ok, stop: stopTweens, busy: tweening, door, wallAt, doors: DOORS, LEVEL };
ctx.anim = anim;
