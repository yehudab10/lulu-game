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

export const anim = { to, hinge, pulse, shake, ok, stop: stopTweens, busy: tweening, LEVEL };
ctx.anim = anim;
