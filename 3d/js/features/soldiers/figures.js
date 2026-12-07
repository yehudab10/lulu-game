// features/soldiers/figures.js — the soldiers' (and a scene's people's) figures: ONE instanced rig of the crowd's own man
// (homes/rig.js — the same faces + rig as every walker; ~6 draw calls for all of them) in olive, plus the kit as a few
// instanced, merged meshes (one draw each, only when someone wears it): the belt + the beret tucked under the shoulder strap
// + a daypack (every soldier) · the cap + the radio (on duty) · the huge pack with its bedroll (going home) · a ponytail ·
// boots on the legs · a falafel / a phone in the hand · a scooter / a ball (a scene). Far off: the crowd's one-draw far figure.
// NO weapon anywhere (data.js › tone). Nothing allocated per frame.
import * as THREE from "three";
import { models, findNodes } from "../../models.js";
import { Rig, LodCrowd, crowdMaterial } from "../homes/rig.js";
import { LOOK, CIV } from "./data.js";

const PARTS = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _root = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _v = new THREE.Vector3(), _dp = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
const _body = new THREE.Matrix4(), _armR = new THREE.Matrix4(), _armL = new THREE.Matrix4(), _legL = new THREE.Matrix4(), _legR = new THREE.Matrix4();
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));

// ── a tiny geometry kit: boxes / cylinders / spheres, vertex-coloured, merged into one indexed-free geometry ──
function piece(list) {
    let n = 0;
    const gs = list.map(([g, col, slot]) => { const ng = g.index ? g.toNonIndexed() : g; if (ng !== g) g.dispose(); n += ng.attributes.position.count; return [ng, col, slot || 0]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
    let o = 0;
    for (const [g, col, slot] of gs) {
        const c = g.attributes.position.count;
        P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
        _c.set(col);
        for (let i = 0; i < c; i++) { C[(o + i) * 3] = _c.r; C[(o + i) * 3 + 1] = _c.g; C[(o + i) * 3 + 2] = _c.b; S[o + i] = slot; }
        o += c; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    out.setAttribute("slot", new THREE.BufferAttribute(S, 1));
    out.computeBoundingSphere();
    return out;
}
const box = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx || ry || rz) g.applyMatrix4(_m.makeRotationFromEuler(_e.set(rx, ry, rz))); g.translate(x, y, z); return g; };
const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0, seg = 8) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg); if (rx || rz) g.applyMatrix4(_m.makeRotationFromEuler(_e.set(rx, 0, rz))); g.translate(x, y, z); return g; };
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, ws = 8, hs = 6, phiLen = Math.PI) => { const g = new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, phiLen); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };

/** One kind of kit: an InstancedMesh of a merged piece, with the crowd material's per-instance colour slots. */
class Kit {
    constructor(geo, max, name) {
        this.geo = geo; this.max = max;
        for (const nm of ["iTop", "iBot", "iHair"]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nm, a); }
        this.im = new THREE.InstancedMesh(geo, crowdMaterial(), max);
        this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.im.frustumCulled = false; this.im.castShadow = false; this.im.receiveShadow = true;
        this.im.count = 0; this.im.visible = false; this.im.name = "Soldiers:" + name;
        this.owners = new Array(max).fill(null); this.n = 0; this.dirty = false;
    }
    begin() { this.n = 0; }
    add(owner, cols, m) {
        if (this.n >= this.max) return -1;
        const i = this.n++;
        if (this.owners[i] !== owner) {
            this.owners[i] = owner;
            const a = this.geo.attributes, c = cols.hair;
            a.iTop.setXYZ(i, cols.top.r, cols.top.g, cols.top.b); a.iBot.setXYZ(i, cols.bot.r, cols.bot.g, cols.bot.b); a.iHair.setXYZ(i, c.r, c.g, c.b);
            this.dirty = true;
        }
        this.im.setMatrixAt(i, m);
        return i;
    }
    end() {
        this.im.count = this.n; this.im.visible = this.n > 0;
        if (this.n) this.im.instanceMatrix.needsUpdate = true;
        if (this.dirty) { for (const nm of ["iTop", "iBot", "iHair"]) this.geo.attributes[nm].needsUpdate = true; this.dirty = false; }
    }
    dispose() { this.geo.dispose(); this.im.dispose(); if (this.im.parent) this.im.parent.remove(this.im); }
}

/** A box of the meshes under `node` in the template's root frame. */
function partBox(T, node, rootInv) {
    const b = new THREE.Box3(), mb = new THREE.Box3();
    (node || T).traverse(o => {
        if (!o.isMesh) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        mb.copy(o.geometry.boundingBox).applyMatrix4(_m2.multiplyMatrices(rootInv, o.matrixWorld));
        b.union(mb);
    });
    return b;
}
/** The head: the template's vertices above the shoulders (root frame). */
function headBox(T, rootInv, above) {
    const b = new THREE.Box3();
    T.traverse(o => {
        if (!o.isMesh) return;
        const pos = o.geometry.attributes.position;
        _m2.multiplyMatrices(rootInv, o.matrixWorld);
        for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(_m2); if (_v.y > above) b.expandByPoint(_v); }
    });
    return b;
}

export class Figures {
    /** max: figures drawn at once. null when the crowd's man model isn't loaded. */
    static make(group, max) { return models.npcMan ? new Figures(group, max) : null; }
    constructor(group, max) {
        const T = models.npcMan;
        T.updateMatrixWorld(true);
        const rootInv = T.matrixWorld.clone().invert();
        this.group = group;
        this.rig = new Rig(T, PARTS, max, { name: "soldier" });
        group.add(this.rig.group);
        // where things are on him (root frame: y up from the soles, +z his front)
        const node = n => { let f = null; T.traverse(o => { if (!f && o.name && o.name.startsWith(n) && o !== T) f = o; }); return f; };
        const all = partBox(T, null, rootInv), arm = partBox(T, node("Arm_R"), rootInv), armL = partBox(T, node("Arm_L"), rootInv);
        const legL = partBox(T, node("Leg_L"), rootInv), legR = partBox(T, node("Leg_R"), rootInv), body = partBox(T, node("Body"), rootInv);
        const H = all.max.y, sh = Math.max(arm.max.y, armL.max.y), hip = Math.max(legL.max.y, legR.max.y);
        const head = headBox(T, rootInv, sh + 0.06);
        const hx = (head.min.x + head.max.x) / 2, hz = (head.min.z + head.max.z) / 2, hr = Math.max(0.1, (head.max.x - head.min.x) / 2);
        const front = body.max.z, back = body.min.z, bw = Math.max(0.2, Math.min(0.5, (body.max.x - body.min.x)));
        // (which arm is on her left: the one with the larger x faces +x — the left shoulder is the +x one when facing +z)
        const leftX = (armL.min.x + armL.max.x) / 2, rightX = (arm.min.x + arm.max.x) / 2;
        this.dims = { H, sh, hip, hx, hz, hr, front, back, bw, leftX, rightX, handY: arm.min.y + 0.04, legLX: (legL.min.x + legL.max.x) / 2, legRX: (legR.min.x + legR.max.x) / 2, foot: Math.min(legL.min.y, legR.min.y) };
        const D = this.dims, cy = (back + front) / 2, depth = Math.max(0.14, front - back);
        // the rest frames (to hang kit on a posed part: posed × rest⁻¹ × piece-in-root-frame)
        this.restInv = {};
        for (const p of PARTS) { const P = this.rig.parts[p]; if (!P) continue; _m.compose(P.pos, P.quat, P.scale); this.restInv[p] = new THREE.Matrix4().multiplyMatrices(P.parentM, _m).invert(); }
        const L = LOOK;
        // every soldier: the belt, the beret folded on the LEFT shoulder, the daypack (no front straps: on a round body they
        // float off it and, side-on, read like something slung — and nothing here may read like that)
        const base = piece([
            [box(bw + 0.05, 0.055, depth + 0.05, 0, hip + 0.04, cy), L.belt],
            [box(0.16, 0.035, 0.1, D.leftX * 0.86, sh - 0.005, cy, 0, 0, 0.25), L.beret],
            [box(bw * 0.78, 0.36, 0.13, 0, sh - 0.25, back - 0.065), L.pack], [box(bw * 0.6, 0.12, 0.04, 0, sh - 0.36, back - 0.14), L.packDark],
            [box(bw * 0.8, 0.07, 0.15, 0, sh - 0.06, back - 0.06), L.packDark],
        ]);
        // on duty: the cap (a crown + a brim) + a small radio clipped to the belt (no aerial)
        const duty = piece([
            [ball(hr * 1.07, hx, head.max.y - hr * 0.62, hz, 1, 0.78, 1.05, 10, 5, Math.PI / 2), L.cap],
            [box(hr * 1.3, 0.025, hr * 0.95, hx, head.max.y - hr * 0.66, hz + hr * 1.12, 0.12), L.capBrim],
            [box(0.07, 0.1, 0.05, D.leftX * 0.9, hip + 0.02, cy), L.radio],
        ]);
        // going home: the HUGE pack (taller than her head) + the bedroll across its top
        const big = piece([
            [box(bw * 1.05, 0.82, 0.34, 0, sh - 0.12, back - 0.17), L.pack],
            [box(bw * 1.08, 0.3, 0.08, 0, sh - 0.3, back - 0.37), L.packDark],
            [cyl(0.11, 0.11, bw * 1.2, 0, sh + 0.36, back - 0.17, 0, Math.PI / 2, 10), L.bedroll],
        ]);
        // a ponytail (the instance's own hair colour: slot 3)
        const pony = piece([[ball(hr * 0.42, hx, head.min.y + (head.max.y - head.min.y) * 0.45, head.min.z - hr * 0.25, 0.8, 1.5, 0.8, 7, 5), "#333", 3],
            [ball(hr * 0.3, hx, head.min.y + (head.max.y - head.min.y) * 0.72, head.min.z - hr * 0.02, 1, 1, 1, 6, 4), "#333", 3]]);
        // boots: one per leg (built at x 0, moved to each leg) — a high laced boot the trousers tuck into
        const boot = piece([[box(0.15, 0.24, 0.2, 0, D.foot + 0.12, 0.015), L.boots], [box(0.16, 0.05, 0.27, 0, D.foot + 0.025, 0.045), "#241A12"],
            [box(0.165, 0.06, 0.17, 0, D.foot + 0.25, 0.0), L.bot]]);
        // in the right hand (built at the hand: x of the arm, at handY)
        const hy = D.handY, hxR = rightX;
        const falafel = piece([[cyl(0.06, 0.06, 0.16, hxR, hy + 0.06, 0.06, 0.3, 0, 8), L.falafel], [ball(0.05, hxR, hy + 0.15, 0.09, 1, 0.6, 1, 6, 4), L.lettuce]]);
        const phone = piece([[box(0.05, 0.11, 0.012, hxR, hy + 0.04, 0.03), L.phone]]);
        // a scene's things, in the world (built at the root)
        const scooter = piece([[box(0.16, 0.05, 0.75, 0, 0.12, 0), CIV.scooter], [cyl(0.02, 0.02, 0.9, 0, 0.58, 0.34, -0.2, 0), "#263238"],
            [box(0.42, 0.03, 0.03, 0, 1.02, 0.43), "#263238"], [cyl(0.08, 0.08, 0.04, 0, 0.08, 0.36, 0, Math.PI / 2, 10), "#212121"], [cyl(0.08, 0.08, 0.04, 0, 0.08, -0.34, 0, Math.PI / 2, 10), "#212121"]]);
        const kickball = piece([[ball(0.11, 0, 0.11, 0, 1, 1, 1, 10, 8), CIV.ball]]);
        this.kits = { base: new Kit(base, max, "base"), duty: new Kit(duty, max, "duty"), big: new Kit(big, 8, "big"), pony: new Kit(pony, max, "pony"),
            boot: new Kit(boot, max * 2, "boots"), falafel: new Kit(falafel, 4, "falafel"), phone: new Kit(phone, 4, "phone"),
            scooter: new Kit(scooter, 2, "scooter"), ball: new Kit(kickball, 2, "ball") };
        for (const k in this.kits) group.add(this.kits[k].im);
        this.lod = new LodCrowd(max); group.add(this.lod.im);
        this.tris = this.rig.tris;
    }
    begin() { this.rig.begin(); for (const k in this.kits) this.kits[k].begin(); this.lod.begin(); }
    end() { this.rig.end(); for (const k in this.kits) this.kits[k].end(); this.lod.end(); }
    /** The far figure (one draw for all of them). */
    far(f) { _root.compose(_v.set(f.x, f.y || 0, f.z), q3(0, f.h, 0), _dp.set(f.s || 1, f.s || 1, f.s || 1)); this.lod.add(f, f.cols, _root); }
    /** Pose one figure f: { x, y, z, h, s (scale), cols {top, bot, hair: THREE.Color}, kit: { base, duty, big, pony, hand }, phase, t }
     *  with o: { walk, sit, wave, point, talk, eat, phone, shake, kick, calm, still }. */
    pose(f, o) {
        const rig = this.rig, i = rig.add(f, f.cols);
        if (i < 0) return false;
        const s = f.s || 1;
        _root.compose(_v.set(f.x, f.y || 0, f.z), q3(0, f.h, 0), _dp.set(s, s, s));
        const walk = o.walk || 0, swing = walk > 0.05 ? Math.min(0.75, 0.25 + walk * 0.22) : 0, ph = f.phase, sn = Math.sin(ph), t = f.t;
        let legL = sn * swing, legR = -sn * swing, armL = -sn * swing * 0.8, armR = sn * swing * 0.8, armLz = 0.06, armRz = -0.06, bodyX = 0, bob = 0, sway = 0;
        if (walk > 0.05) bob = Math.abs(Math.cos(ph)) * 0.035 * Math.min(1, walk);
        else if (!o.still) { bob = Math.sin(t * 2.2) * 0.012; sway = Math.sin(t * 0.7 + (f.seed || 0)) * (o.calm ? 0.01 : 0.025); }
        if (o.sit) { legL = legR = -1.12; armL = armR = -0.5; }
        if (o.eat) { armR = -2.0 + Math.sin(t * 2.4) * 0.12; armRz = 0.35; armL = o.sit ? -0.6 : -0.3; }
        if (o.phone) { armR = -2.55; armRz = 0.62; armL = -0.35 + Math.sin(t * 1.6) * 0.25; armLz = 0.2; }
        if (o.talk && !o.eat && !o.phone && walk < 0.05) { const x = Math.sin(t * 3.3 + (f.seed || 0)), y = Math.sin(t * 2.1); armL = -0.35 - y * 0.22; armLz = 0.1 - x * 0.12; if (!o.point) { armR = -0.55 + x * 0.3; armRz = -0.08 + y * 0.22; } }
        if (o.point) { armR = -1.55; armRz = -0.05; }
        if (o.stop) { armR = -2.2; armRz = -0.15; }
        if (o.wave) { armR = -2.6; armRz = -0.35 + Math.sin(t * 9) * 0.45; }
        if (o.shake) { armR = -1.05 + Math.sin(t * 9) * 0.1; armRz = 0.12; }
        if (o.kick) { legR = 0.75 * Math.max(0, Math.sin(o.kick * Math.PI)); }
        if (o.hands) { armL = armR = -0.25; armLz = 0.12; armRz = -0.12; }          // (on post: hands loosely clasped in front)
        _body.copy(rig.pose(i, "Body", _root, q3(bodyX + (o.talk ? Math.sin(t * 6) * 0.02 : 0), 0, sway), _dp.set(0, bob + (o.sit ? -0.35 : 0), 0)));
        const sdp = o.sit ? _v.set(0, -0.35, 0) : null;
        const al = rig.pose(i, "Arm_L", _root, q3(armL, 0, armLz), sdp); if (al) _armL.copy(al);
        const ar = rig.pose(i, "Arm_R", _root, q3(armR, 0, armRz), sdp ? _v.set(0, -0.35, 0) : null); if (ar) _armR.copy(ar);
        const ll = rig.pose(i, "Leg_L", _root, q3(legL, 0, 0)); if (ll) _legL.copy(ll);
        const lr = rig.pose(i, "Leg_R", _root, q3(legR, 0, 0)); if (lr) _legR.copy(lr);
        if (rig.parts._rest) rig.pose(i, "_rest", _root);
        // the kit
        const K = this.kits, k = f.kit || {}, RI = this.restInv;
        if (k.base || k.duty || k.big || k.pony) {
            _m.multiplyMatrices(_body, RI.Body);
            if (k.base) K.base.add(f, f.cols, _m);
            if (k.duty) K.duty.add(f, f.cols, _m);
            if (k.big) K.big.add(f, f.cols, _m);
            if (k.pony) K.pony.add(f, f.cols, _m);
        }
        if (k.boots) {
            _m.multiplyMatrices(_legL, RI.Leg_L).multiply(_m2.makeTranslation(this.dims.legLX, 0, 0)); K.boot.add(f, f.cols, _m);
            _m.multiplyMatrices(_legR, RI.Leg_R).multiply(_m2.makeTranslation(this.dims.legRX, 0, 0)); K.boot.add(f.b2 || (f.b2 = {}), f.cols, _m);
        }
        if (k.hand && K[k.hand]) { _m.multiplyMatrices(_armR, RI.Arm_R); K[k.hand].add(f, f.cols, _m); }
        return true;
    }
    /** A scene's thing in the world (a scooter under a rider, a ball). */
    thing(kind, owner, x, y, z, h) { const K = this.kits[kind]; if (!K) return; _root.compose(_v.set(x, y, z), q3(0, h, 0), _one); K.add(owner, owner.cols || DUMMY, _root); }
    dispose() { this.rig.dispose(); for (const k in this.kits) this.kits[k].dispose(); this.lod.dispose(); }
    /** Draw calls + triangles for what's out this frame (tests / the hand-back). */
    stats() {
        let calls = 0, tris = 0;
        const by = {}, t3 = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
        const per = this.rig.list;
        let rt = 0;
        for (const P of per) if (P.im.visible && P.im.count) { calls++; rt += t3(P.geo) * P.im.count; by.full = P.im.count; }
        by.rig = Math.round(rt); tris += rt;
        for (const k in this.kits) { const K = this.kits[k]; if (K.im.visible && K.im.count) { calls++; const x = t3(K.geo) * K.im.count; tris += x; by[k] = Math.round(x); } }
        if (this.lod.im.visible && this.lod.im.count) { calls++; const x = t3(this.lod.geo) * this.lod.im.count; tris += x; by.far = this.lod.im.count; by.farTris = Math.round(x); }
        return { calls, tris: Math.round(tris), by };
    }
}
const DUMMY = { top: new THREE.Color("#fff"), bot: new THREE.Color("#fff"), hair: new THREE.Color("#fff") };
export { findNodes };
