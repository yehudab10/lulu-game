// features/ruckus — 🧍 A BODY: the only thing the engine can move. A feature OFFERS one (people.js); nobody is a body by default.
// The two kinds: a passer-by of homes' crowd (instanced — the same figure, no new draw call) and a rigged Person (Lulu; anyone spawned).
//   { S: { x, y, z, h, pitch, roll, sx, sy, sz, piv, walk, pose }, apply(dt), free(), say(text), home() }
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { stuntPed, stuntHome, crowdSay } from "../homes/crowd.js";
import { GESTURES } from "../../core/people.js";

const newPose = () => ({ w: 0, armL: 0, armR: 0, armLz: 0.06, armRz: -0.06, legL: 0, legR: 0, knee: 0, elbow: 0, lean: 0, sway: 0, turn: 0 });
const newS = (x, y, z, h) => ({ x, y, z, h, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1, piv: 0.85, walk: 0, pose: newPose() });
// a rigged Person takes the pose through its own gesture layer (the skinned Lulu's too): `low` = the pose
GESTURES.ruckus = { dur: 1, beat: 0, fn(k, t, g, P) { if (!P || typeof P !== "object") return; g.armR = P.armR; g.armL = P.armL; g.armRz = P.armRz; g.armLz = P.armLz; g.lean = P.lean; g.sway = P.sway; g.turn = P.turn; } };

/** One of the street's people. */
export class PedBody {
    constructor(p) {
        this.p = p; this.kind = "ped"; this.S = newS(p.x, p.y || 0, p.z, p.h);
        this.at = { x: p.x, z: p.z, h: p.h, y: p.y || 0 };          // (a porch, a stander: where they go back to)
        this.anchor = new THREE.Object3D(); ctx.scene.add(this.anchor);
        stuntPed(p, this.S); this.apply(0);
    }
    get x() { return this.S.x; } get z() { return this.S.z; }
    apply() { const S = this.S; this.anchor.position.set(S.x, Math.max(0, S.y), S.z); this.anchor.updateMatrixWorld(true); }
    say(t, dur = 2.4) { crowdSay(this.p, t, dur, "nice", true); }
    /** → { x, z } they have to walk back to, or null = they carry on from here */
    home() { return this.p.kind === "walker" && !this.p.tour ? stuntHome(this.p) : { x: this.at.x, z: this.at.z }; }
    free() {
        const p = this.p, stay = p.kind !== "walker";
        this.S.y = this.at.y;
        if (stay) { p.x = this.at.x; p.z = this.at.z; p.h = this.at.h; }
        stuntPed(p, null);
        if (this.anchor.parent) this.anchor.parent.remove(this.anchor);
    }
}
/** Lulu (or any rigged Person whose place is ours to set): `move(x, z)` keeps its owner's own idea of where she is. */
const _o = new THREE.Vector3(), _e = new THREE.Euler();
export class RigBody {
    constructor(person, move = null, y0 = 0.05) {
        const o = person.obj;
        this.person = person; this.kind = "rig"; this.move = move; this.y0 = y0;
        this.S = newS(o.position.x, 0, o.position.z, o.rotation.y);
        this.base = o.scale.clone(); this.order = o.rotation.order; this.anchor = o; this.air = 0;
        person.act("ruckus", 999, this.S.pose);
    }
    get x() { return this.S.x; } get z() { return this.S.z; }
    apply(dt) {
        const S = this.S, o = this.person.obj;
        if (this.move) this.move(S.x, S.z);
        o.rotation.order = "YXZ"; o.rotation.set(S.pitch, S.h, S.roll);
        // (turned about her middle, squashed from her feet — as the crowd's stuntRoot does)
        _o.set(0, -S.piv, 0).applyEuler(_e.set(S.pitch, S.h, S.roll, "YXZ"));
        o.position.set(S.x + _o.x, this.y0 + S.y + S.piv + _o.y, S.z + _o.z);
        o.scale.set(this.base.x * S.sx, this.base.y * S.sy, this.base.z * S.sz);
        const a = this.person.action;
        if (!a || a.name !== "ruckus") this.person.act("ruckus", 999, S.pose);
        if (this.person.action) this.person.action.t = Math.min(this.person.action.t, 1);      // (held: it never runs out by itself)
        this.person.update(dt, { walk: S.walk, air: this.air, idle: false });
        o.visible = true;
    }
    say(t, dur = 2.4) { try { ctx.foot.say(this.anchor, t, dur, { own: true }); } catch (e) { /* */ } }
    home() { return null; }
    free() {
        const o = this.person.obj, S = this.S, a = this.person.action;
        o.scale.copy(this.base); o.rotation.order = this.order; o.rotation.set(0, S.h, 0); o.position.set(S.x, this.y0, S.z);
        if (a && a.name === "ruckus") { a.dur = 0.5; a.t = 0.3; }          // (her arms come down over a moment)
    }
}
