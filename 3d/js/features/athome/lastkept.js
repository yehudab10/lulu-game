// features/athome/lastkept.js — 7.9 B, AFTER "kept" (docs/next/home/cold.md; what it hangs in, and what S has for it: lastpicture.js). Nobody says a word.
// The couch is empty. The lens goes back: the edge of the floor, the edge of the walls. It's the small one, and in front of it sits Lulu, in slippers, her cheek in her hand, one cup. The bell. She opens the small door with one finger, and down there, large, the glass door swings open all by itself. Ima looks at it, looks up, goes in.
// At the end of Lulu's hall somebody has laid two cloths. Ima sits down on the second chair. ✋ Their lamp: Lulu reaches in and pushes it nearer. The room turns gold. And then she eats her half a sandwich, looking in.
// (&pic=0 … 8: one of its pictures, standing still)
import { needEmpty, TOP } from "./fullroom.js";
import * as PP from "../fivemin/people.js";
import { readyPlatz } from "../fivemin/platz.js";
import { ensureModels } from "../../models.js";
import { readyOutside } from "./outfolk.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { keptworld, AT } from "./keptworld.js";
import { Door, endofhall } from "./keptima.js";
import { K } from "./smallhouse.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
export const need = () => Promise.all([needEmpty(), PP.ready("lulu", "ima", "homeThings"), readyPlatz("all"), readyOutside(), ensureModels(["lulu"])]);
/** Seconds. back: the move · sees: it stands · hears: the bell, she looks up · door: her finger · opens, up, goes: Ima · table: two cloths · sits · asks: the ✋ · push · stays: her finger · bread, last */
export const T = { back: 6.2, sees: 1.1, hears: 0.8, first: 3.2, door: 1.5, opens: 1.5, up: 2.4, goes: 1.6, table: 1.0, sits: 2.8, eat: 1.2, asks: 4, push: 1.2, stays: 1.8, wrap: 3.2, eats: 6.0, light: 1.8, stops: 0.7, looks: 1.5, dark: 0.35 };
/** so long she looks up; then she turns to the door, and that isn't over yet at the cut: the last of it is her first step */
const AWAY = 1.55;
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), lg = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), k));
const OFF = new V3(-0.62, -0.10, 0.12);
/** Her kitchen in one piece, for when it's no larger than a matchbox: thirty things to draw, and then it's one. small(true): that one instead */
function melt(scene, own) {
    const P = [], N = [], C = [], from = [], m = new THREE.Matrix3(), p = new V3(), q = new V3(); scene.updateMatrixWorld(true); scene.traverse(o => { if (/^Kit_/.test(o.name) && o.visible) from.push(o); });
    for (const o of from) o.traverse(e => { if (!e.isMesh || !e.visible || !e.geometry.attributes.normal) return; const g = e.geometry, a = g.attributes, I = g.index, c = e.material.color || { r: 1, g: 1, b: 1 }; m.getNormalMatrix(e.matrixWorld); for (let i = 0, n = I ? I.count : a.position.count; i < n; i++) { const j = I ? I.getX(i) : i; p.fromBufferAttribute(a.position, j).applyMatrix4(e.matrixWorld); q.fromBufferAttribute(a.normal, j).applyMatrix3(m).normalize(); P.push(p.x, p.y, p.z); N.push(q.x, q.y, q.z); C.push(c.r, c.g, c.b); } });
    if (!P.length) return () => { }; const g = own(new THREE.BufferGeometry()); for (const [k, l] of [["position", P], ["normal", N], ["color", C]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(l), 3)); const one = new THREE.Mesh(g, own(new THREE.MeshLambertMaterial({ vertexColors: true }))); one.name = "KitchenSmall"; one.visible = false; scene.add(one); return on => { one.visible = on; for (const o of from) o.visible = !on; };
}
/** and then nothing */
class Night { constructor() { this.set = makeSet({ light: "night" }); this.set.scene.background = new THREE.Color("#0b0807"); } get camera() { return this.set.camera; } show() { this.set.show(); } update() {} drops() { this.set.dispose(); } }
/** the lens, in the big room's meters: [upright, sideways], from, to, fov */
const CAM = {
    she: [[[0.34, 1.50, 2.42], [1.33, 1.02, 0.72], 56], [[0.30, 1.42, 2.10], [1.38, 1.02, 0.66], 38]],
    /* (sideways a little farther back: so the bread's in the picture, and the sign on it) */ bread: [[[0.46, 1.36, 2.10], [1.37, 1.03, 0.74], 54], [[0.38, 1.40, 2.12], [1.30, 0.96, 0.74], 42]],
    door: [[[1.02, TOP + 0.060, 0.93], [1.108, TOP + 0.030, 0.70], 42], [[1.00, TOP + 0.055, 0.92], [1.112, TOP + 0.028, 0.70], 30]],
    last: [[[0.46, 1.36, 2.10], [1.37, 1.03, 0.74], 54], [[0.42, 1.34, 1.92], [1.37, 1.09, 0.70], 38]],
};
export class Ending {
    constructor(S) { this.S = S; this.ph = "room"; this.k = 0; this.t = 0; }
    sets() {
        const S = this.S; S.L.obj.visible = false; S.evening = 1; const c = S.seat_ || { p: { x: S.mid } }, l = S.lampsOf().sort((a, b) => Math.hypot(a.p.x - c.p.x, a.p.z - c.p.z) - Math.hypot(b.p.x - c.p.x, b.p.z - c.p.z))[0]; for (const q of S.things) if (q.kind === "lamp" || q.kind === "disco") q.on = q === l; S.lamp_ = l; S.at0 = c.p.x; S.middle(c.p.x); this.A = new V3(c.p.x, 1.1, c.p.z);
        S.set.camera.far = 6e4; S.set.camera.updateProjectionMatrix(); this.W = keptworld(S); this.E = endofhall(S, this.W); this.small = melt(S.set.scene, S.R.own); this.D = new Door(); this.pic = Q.has("pic") ? +Q.get("pic") : -1;
    }
    lens(c, [p, q, f]) { const W = this.W; c.position.copy(W.v(...p)); c.near = 2; c.far = 6e4; c.fov = f; c.lookAt(W.v(...q)); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
    shot(n) { this.small(true); const s = CAM[n][+this.S.wide]; this.S.eye(c => this.lens(c, s)); }
    /** the move back, k 0 … 1: every second so many times farther from her couch than the second before (5.7) */
    goes(c, k) {
        this.small(k > 0.45); this.alone(); const S = this.S, s = S.stands, A = this.A, z = this.end_ || (this.end_ = (() => { const e = new THREE.PerspectiveCamera(50, c.aspect, 1, 9), [p, q, f] = CAM.she[+S.wide]; e.position.copy(this.W.v(...p)); e.lookAt(this.W.v(...q)); const d = (pos, qu) => { const v = pos.clone().sub(A), l = v.length(); return { l, d: v.divideScalar(l), a: A.clone().sub(pos).applyQuaternion(qu.clone().invert()).normalize(), q: qu.clone() }; }; return { from: { ...d(s.p, s.q), fov: s.fov }, to: { ...d(e.position, e.quaternion), fov: f } }; })()), e = soft(k), a = z.from, b = z.to;
        const l = lg(a.l, b.l, k), d = a.d.clone().lerp(b.d, e); d.x -= 0.55 * Math.sin(PI * k); /* (round her, not past her nose) */ d.normalize(); const is = a.a.clone().lerp(b.a, e).normalize(); c.position.copy(A).addScaledVector(d, l); const q = a.q.clone().slerp(b.q, e); c.quaternion.setFromUnitVectors(is.applyQuaternion(q), d.clone().negate()).multiply(q); const u = new THREE.Euler().setFromQuaternion(c.quaternion, "YXZ"); u.z = 0; c.quaternion.setFromEuler(u); c.fov = lerp(a.fov, b.fov, e) + (S.wide ? 17 * Math.sin(PI * cl((k - 0.35) / 0.65)) : 0); /* (sideways: wide enough in between that her head's all there when she comes into it) */ c.near = lg(0.1, 4, cl(k * 1.4)); c.far = 6e4; c.updateProjectionMatrix(); c.updateMatrixWorld();
    }
    /** close to the last room of her hall, through the open front */
    inside(c) { const S = this.S, x = this.W.H.room(S.flat.plan.n), w = S.wide; c.position.set(x + (w ? -0.5 : 0.1), w ? 1.95 : 2.05, w ? 8.4 : 12.2); c.near = 0.2; c.far = 6e4; c.fov = w ? 30 : 42; c.lookAt(x + (w ? -0.1 : 0.05), 1.12, 0.6); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
    async plays() {
        this.at = "back"; const S = this.S, W = this.W, E = this.E, D = this.D, over = (s, f) => S.Z.over(s, f); if (this.pic >= 0) { this.still(this.pic); return new Promise(() => { }); }
        // back, back, back
        W.show(true); W.sees(W.v(AT.house[0], TOP + 0.33, AT.house[1])); S.eye(c => this.goes(c, this.k)); W.L.pose("back", 0); W.away(S.wide ? 1 : 0); await over(T.back, k => { this.k = k; if (k > 0.80 && !this.leans) { this.leans = true; if (S.wide) over(1.9, q => W.away(1 - soft(q))); W.L.pose("cheek", 0.9); } }); this.shot("she"); this.at = "she"; await S.wait(T.sees);
        S.bell(0.35); W.L.pose("listens", 0.4); W.sees(W.v(AT.house[0], TOP + 0.04, AT.house[1] + 0.1)); await S.wait(T.hears);
        // one finger on the small door
        W.show(true, true); this.shot("door"); this.at = "door"; this.finger(0); await S.hand(() => W.v(AT.house[0] + 0.012, TOP + 0.030, AT.house[1] + 0.075), T.first); await over(T.door, k => this.finger(k)); W.tip(null);
        S.looks(D); D.cut("door"); this.at = "street"; await over(T.opens, k => { D.k.opens = soft(k); }); await S.wait(0.5); D.k.up = 1; await over(0.5, k => { D.k.turn = 0.5 * k * k; }); D.cut("up"); this.at = "up"; over(0.45, k => { D.k.turn = 1 - 0.5 * (1 - k) * (1 - k); }); await S.wait(AWAY - 0.12); D.k.up = 0; /* (first the eyes, then she) */ await S.wait(0.12); over(1.2, k => { D.k.turn = 1 - soft(k); }); await S.wait(T.up - AWAY); D.cut("door"); this.at = "street"; await over(T.goes, k => { D.k.x = k; }); S.looks(null);
        E.show(true); this.at = "hall"; E.comes(0); S.eye(c => this.inside(c)); await S.wait(T.table); E.ima.pose("potwalk9", 0.2); await over(T.sits, k => E.comes(k)); await S.wait(T.eat);
        await S.hand(() => E.post, T.asks); await over(T.push, k => this.pushes(k)); await S.wait(T.stays); await over(0.6, k => this.leaves(k)); W.tip(null);
        // half a sandwich
        W.show(true); W.sees(W.v(AT.house[0] + 0.1, TOP + 0.33, AT.house[1])); W.L.pose("listens", 0.1); this.shot("bread"); this.at = "bread"; await S.hand(() => W.v(AT.bread[0], TOP + 0.05, AT.bread[1]), T.wrap); await over(0.7, k => W.unwraps(k)); { const [a, b] = ["bread", "last"].map(n => CAM[n][+S.wide]), m = (x, y, k) => x.map((v, i) => lerp(v, y[i], k)); let z = 0; over(1.6, k => { z = soft(k); }); S.eye(c => this.lens(c, [m(a[0], b[0], z), m(a[1], b[1], z), lerp(a[2], b[2], z)])); } W.L.pose("eats", 0.5); await S.wait(0.35); this.eats = true; this.at = "eats"; S.seen_(); await S.wait(T.eats);
        // and while she's eating, the light in her room gets a little warmer, and nearer: as if somebody had pushed a lamp up to her as well. She stops, and looks up
        this.at = "near"; over(T.light, k => W.nearer(k)); await S.wait(T.light * 0.55); this.stops = true; await S.wait(T.stops); this.looksup(0.45); await S.wait(T.looks); this.at = "dark"; this.night = new Night(); S.looks(this.night); await S.wait(T.dark);
    }
    looksup(s) { const W = this.W, c = this.S.set.camera; this.up = true; W.L.pose("up", s); W.sees(c.position.clone().add(new V3(0.10 * K, 0.55 * K, 0))); }
    finger(k) { const W = this.W, a = AT.house, e = soft(cl(k * 2.4)), o = soft(cl((k - 0.45) / 0.5)); W.H.enter(o); W.touches(W.v(a[0] + 0.0005 + 0.05 * (1 - e) - 0.004 * o, TOP + 0.016 + 0.05 * (1 - e), a[1] + 0.071 + 0.05 * (1 - e) + 0.010 * o)); }
    pushes(k) { const E = this.E, a = cl(k / 0.35), b = cl((k - 0.35) / 0.65); E.lamp(b); this.W.pokes(E.post.clone().add(OFF).add(new V3(3.4, 0.9, 2.4).multiplyScalar(1 - soft(a)))); this.fing = true; }
    leaves(k) { this.W.pokes(this.E.post.clone().add(OFF).add(new V3(3.4, 0.9, 2.4).multiplyScalar(soft(k)))); }
    /** one of its pictures: 0 her room · 1 … 2 the way back · 3 she · 4 the small door · 5 Ima and the door · 6 she looks up · 7 two cloths, the lamp's too far away · 8 pushed nearer · 9 half a sandwich · 10 somebody's lamp */
    still(n) {
        const S = this.S, W = this.W, E = this.E, D = this.D; S.dark(0); { const e = document.getElementById("smVeil"); if (e) e.style.display = "none"; } this.small(false); S.looks(null); E.show(false); W.tip(null); W.show(false); this.eats = false; if (n === 0) return S.eye(null); W.show(true, n === 4 || n === 7 || n === 8); W.sees(W.v(AT.house[0], TOP + 0.33, AT.house[1]));
        W.L.pose(n < 3 ? "back" : "cheek", 0); W.unwraps(n > 8 ? 1 : 0); W.away(S.wide && n < 3 ? 1 : 0); W.nearer(n === 10 ? 1 : 0); this.stops = n === 10; this.up = false; if (n < 3) S.eye(c => this.goes(c, [0, 0.45, 0.75][n])); else if (n === 3) this.shot("she"); else if (n === 4) { this.shot("door"); this.finger(0.78); } else if (n === 5 || n === 6) { S.looks(D); D.k.opens = 1; D.k.up = D.k.turn = n === 6 ? 1 : 0; D.cut(n === 6 ? "up" : "door"); }
        else if (n < 9) { E.show(true); E.comes(1); E.ima.pose("sits9", 0); E.sat = true; if (n === 8) this.pushes(1); S.eye(c => this.inside(c)); } else { E.show(true); E.lamp(1); E.show(true); W.L.pose("eats", 0); this.eats = true; this.shot("last"); if (n === 10) this.looksup(0); }
    }
    /** (her own shadow on the floor: she isn't there) */
    alone() { const S = this.S, p = S.L.obj.position, M = new THREE.Matrix4(); this.flats ||= S.set.scene.children.filter(o => o.isInstancedMesh && !o.name && o.geometry.type === "PlaneGeometry"); for (const o of this.flats) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const e = M.elements; if (e[0] && Math.hypot(e[12] - p.x, e[14] - p.z) < 0.02 && e[13] < 0.1) { o.setMatrixAt(i, M.makeScale(0, 0, 0)); o.instanceMatrix.needsUpdate = true; } } }
    every(dt) { this.t += dt; this.alone(); if (this.eats) { const q = (this.te = (this.te || 0) + (this.stops ? 0 : dt)) % 3.9; this.W.bites(this.up ? 0 : q < 0.5 ? q / 0.5 : q < 0.9 ? 1 : 1 - cl((q - 0.9) / 0.6)); const b = this.W.half, L = this.W.L; if (b.parent !== L.obj) { L.obj.add(b); b.rotation.set(-0.5, 0, 0); } const a = L.B.handL.getWorldPosition(new V3()), c = L.B.handR.getWorldPosition(new V3()); b.position.copy(L.obj.worldToLocal(a.add(c).multiplyScalar(0.5))); b.position.y += 0.03; b.position.z += 0.04; } this.W.update(dt); this.E.update(dt); }
    away() { this.W.free(); this.E.free(); this.D.drops(); if (this.night) this.night.drops(); }
}
void PI; void K;
