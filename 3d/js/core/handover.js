// 🤝 HANDING SOMETHING OVER (ci/glowup4): the giver's hand and the taker's hand meet, and the thing goes from one into the
// other. Before, one of them held an arm out into the air and the thing flew, or there was no thing at all.
//
//   handOver({ from, to, thing, then })   from / to: a Person (core/people.js, any of its rigs), or { obj, palm(out) } for
//                                         somebody drawn another way (the crowd) · thing: an Object3D (or a function that makes
//                                         one), null = a small paper bag · then: "pocket" (default: drawn in and put away) ·
//                                         "eat" (up to her mouth, bite by bite) · "keep" (it stays in the taker's hand: `onDone(thing)`)
//   → { done, stop() }. Two people are only ever in one hand-over: a new one ends the one before.
//
// How: both hands are aimed at ONE point between them (Person.hand → reachOut(), the arm only, over whatever pose they are in),
// each leans as far as is missing, and somebody behind a counter takes the half step (`step`) and goes back. It never holds the
// player: nothing waits for it, walking off simply lets go. Costs nothing while nobody hands anything over.
import * as THREE from "three";
import { hook, ctx } from "./ctx.js";
import { smooth01 } from "./people.js";

/** Seconds: hands out · together · the giver's arm goes down · the taker puts it away / eats it. */
export const PASS = { out: 0.3, meet: 0.42, back: 0.75, away: 1.1, eat: 2.3 };
const LEAN = 0.42, RUN = [];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();

let bagGeo = null, bagMat = null;
function bag() {
    if (!bagGeo) { bagGeo = new THREE.BoxGeometry(0.17, 0.22, 0.11).translate(0, -0.1, 0); bagMat = new THREE.MeshLambertMaterial({ color: 0xC79A64 }); }
    const m = new THREE.Mesh(bagGeo, bagMat); m.name = "HandBag"; return m;
}
const root = o => { while (o.parent) o = o.parent; return o; };
const shoulder = (p, out) => (p.limbs ? p.shoulder(out) : p.palm(out));

export function handOver({ from, to, thing = null, then = "pocket", step = 0.25, low = 0, onPass = null, onDone = null } = {}) {
    if (!from || !to || !from.obj || !to.obj || !from.obj.parent || !to.obj.parent) { if (onPass) onPass(); if (onDone) onDone(null); return null; }
    for (let i = RUN.length - 1; i >= 0; i--) { const r = RUN[i]; if (r.from === from || r.to === to || r.from === to || r.to === from) end(r); }
    const o = typeof thing === "function" ? thing() : thing || bag();
    const h = () => ({ x: 0, y: 0, z: 0, w: 0, lean: 0 });
    const r = { from, to, o, then, step, low, onPass, onDone, t: 0, passed: false, done: false, hf: h(), ht: h(), sf: 0, st: 0, size: o.scale.x, dur: !to.limbs ? PASS.back : then === "eat" ? PASS.eat : then === "keep" ? PASS.back : PASS.away, stop() { end(r); } };
    if (from.limbs) from.hand = r.hf;
    if (to.limbs) to.hand = r.ht;
    root(from.obj).add(o);
    o.visible = false;           // (until it's in a hand: the first tick)
    RUN.push(r);
    return r;
}
/** A Lulu: a player walks her, nobody else moves or turns her while she does. */
const hers = p => String(p.obj.userData.personKey || "").startsWith("luluPerson");
/** Is this person giving or taking something right now? */
export const handing = p => RUN.some(r => r.from === p || r.to === p);
export const handInfo = () => RUN.map(r => ({ t: r.t, passed: r.passed, wf: r.hf.w, wt: r.ht.w, at: r.o.position.toArray() }));

/** The half step toward the other one (only what is asked, and taken back the same way: a difference, never a place). */
function shift(p, was, now, dx, dz) { if (now !== was) { p.obj.position.x += dx * (now - was); p.obj.position.z += dz * (now - was); } return now; }

function end(r) {
    if (r.done) return;
    r.done = true;
    const i = RUN.indexOf(r); if (i >= 0) RUN.splice(i, 1);
    if (r.from.hand === r.hf) r.from.hand = null;
    if (r.to.hand === r.ht) r.to.hand = null;
    if (r.sf) r.sf = shift(r.from, r.sf, 0, r.ux, r.uz);
    if (!r.passed) { r.passed = true; if (r.onPass) call(r.onPass); }
    if (r.then !== "keep" || !r.onDone) { if (r.o.parent) r.o.parent.remove(r.o); r.o.scale.setScalar(r.size); }
    if (r.onDone) call(r.onDone, r.o);
}
function call(fn, x) { try { fn(x); } catch (e) { console.error("[handover]", e); } }
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function tick(r, dt) {
    const { from, to, hf, ht, o } = r;
    if (!from.obj.parent || !to.obj.parent || !o.parent) { end(r); return; }
    r.t += dt;
    const t = r.t;
    if (t >= r.dur) { end(r); return; }
    // where they meet: between the two shoulders, as low as both arms allow, over the counter
    if (!r.passed) {
        shoulder(from, _a); shoulder(to, _b);
        const d = flat(_a, _b) || 1e-3, y = Math.max(r.low, Math.min(_a.y, _b.y) - 0.2);
        if (d > 2.6) { if (t < PASS.out) { end(r); return; } }          // (walked off before it was given)
        if (r.ux == null) {
            r.ux = (_b.x - _a.x) / d; r.uz = (_b.z - _a.z) / d;
            // what the arms don't cover: the giver's half step first, the rest shared as a lean
            const la = from.limbs ? from.armLen() : 0, lb = to.limbs ? to.armLen() : 0;
            const ra = Math.sqrt(Math.max(0.04, la * la - (_a.y - y) ** 2)), rb = Math.sqrt(Math.max(0.04, lb * lb - (_b.y - y) ** 2));
            r.go = from.limbs && !hers(from) ? Math.min(r.step, Math.max(0, d - ra - rb - 0.2)) : 0;
            const miss = Math.max(0, d - r.go - ra - rb);
            hf.lean = Math.min(LEAN, miss * (from.limbs && to.limbs ? 1 : 2)); ht.lean = Math.min(LEAN, miss * (from.limbs && to.limbs ? 1 : 2));
            r.k = from.limbs ? to.limbs ? (ra + r.go) / (ra + rb + r.go) : 1 : 0;       // (somebody of the crowd holds a hand out: hers goes all the way to it)
        }
        hf.x = ht.x = _a.x + (_b.x - _a.x) * r.k; hf.z = ht.z = _a.z + (_b.z - _a.z) * r.k; hf.y = ht.y = r.k > 0 && r.k < 1 ? y : r.k ? _b.y : _a.y;
        if (from.limbs) turn(from, to, dt); if (to.limbs) turn(to, from, dt);
    }
    hf.w = smooth01(t / PASS.out) * (1 - smooth01((t - PASS.meet) / (PASS.back - PASS.meet)));
    if (from.limbs && r.go) r.sf = shift(from, r.sf, r.go * hf.w, r.ux, r.uz);
    // the taker: out to the hand, then drawn in to her middle and let down
    const back = smooth01((t - PASS.meet) / 0.33);
    ht.w = smooth01((t - 0.04) / PASS.out) * (1 - smooth01((t - (PASS.back + 0.05)) / (PASS.away - PASS.back - 0.05)));
    if (back > 0 && to.limbs) {
        if (r.mx == null) { r.mx = ht.x; r.my = ht.y; r.mz = ht.z; r.ml = ht.lean; }
        to.chest(_c);
        ht.x = r.mx + (_c.x - r.mx) * back; ht.y = r.my + (_c.y - r.my) * back; ht.z = r.mz + (_c.z - r.mz) * back; ht.lean = r.ml * (1 - back);
    }
    // the thing: in the giver's hand, then in the taker's (the last centimetres between them are glided, never jumped)
    from.palm(_a); to.palm(_b);
    const k = smooth01((t - PASS.out) / (PASS.meet - PASS.out));
    o.position.copy(_a).lerp(_b, k);
    root(o).worldToLocal(o.position);
    if (!r.passed && k >= 1) {
        r.passed = true; if (r.onPass) call(r.onPass);
        if (r.then === "eat" && to.act) to.act("eat", PASS.eat - PASS.meet - 0.1);
    }
    // (eaten: her arm belongs to the bites · put away: it shrinks into her pocket)
    if (r.passed && r.then === "eat") { if (to.hand === ht) { ht.w = 1 - smooth01((t - PASS.meet) / 0.25); if (ht.w <= 0) to.hand = null; } o.scale.setScalar(r.size * Math.max(0.15, 1 - 0.85 * Math.max(0, (t - PASS.meet - 0.35) / (PASS.eat - PASS.meet - 0.35)))); }
    else if (r.passed && !to.limbs) o.scale.setScalar(r.size * Math.max(0.02, 1 - smooth01((t - PASS.meet) / 0.22)));          // (the crowd's hands are drawn elsewhere: tucked away at once, before that arm moves on)
    else if (r.then === "pocket") o.scale.setScalar(r.size * Math.max(0.02, 1 - smooth01((t - PASS.back) / (PASS.away - PASS.back))) * Math.min(1, 0.2 + t / 0.12));
    else o.scale.setScalar(r.size * Math.min(1, 0.2 + t / 0.12));
    (k < 0.5 || !to.limbs ? from : to).obj.getWorldQuaternion(_q); o.quaternion.copy(_q);
    o.visible = true;
}
/** The two turn to each other as they reach (nobody seated: a chair stays where it is; never a walking player). */
function turn(p, q, dt) {
    const P = p.obj.position, H = p.hand, moved = H.px != null && Math.abs(P.x - H.px) + Math.abs(P.z - H.pz) > 0.4 * dt;
    H.px = P.x; H.pz = P.z;
    if (p.from.sit > 0 || moved && hers(p)) return;
    q.obj.getWorldPosition(_s); if (p.obj.parent) p.obj.parent.worldToLocal(_s);
    p.face(_s.x, _s.z, dt, 9);
}
function run(dt) { if (!RUN.length || ctx.paused) return; for (let i = RUN.length - 1; i >= 0; i--) { try { tick(RUN[i], Math.min(dt, 0.1)); } catch (e) { console.error("[handover]", e); end(RUN[i]); } } }
/** (Pictures and tests: one step by hand.) */
export const handTick = run;
hook("prerender", run);
hook("prerenderView", run);
ctx.handOver = handOver;
