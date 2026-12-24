// features/feds/graycar.js — 🚗 THE GRAY CAR: a sedan with a surveyor's tripod on the roof and a blinker that never stops. On the highway it stays behind her at the
// limit (never over it: go faster and it's gone, for a while); in a town it stands at a kerb, two people eating in it, ✋ to walk up. One at a time.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { registerKind } from "../../traffic.js";
import { models, cloneWithColors } from "../../models.js";
import { Kit } from "../decor/props.js";
import { CAR as T, OL } from "./data.js";
import * as R from "./rules.js";
import { S, way, herPos, walking, onHighway, looks, lulu, pick, note, roll, saveSoon } from "./state.js";
import { nearest } from "./stateline.js";

registerKind("feds_gray", { len: 4.4, halfW: 0.9, circles: [1.3, -1.3], r: 0.95, mass: 1.6, model: "sedan", colors: { Paint: "#8A9197" } });
export const G = { tail: null, wait: 20, kerb: null, kerbT: 0, saidT: 0, all: new Set() };
const LAMPS = new Set();

/** The tripod on its roof and two blinker lamps of its own (they go on when it's parked, too). Once a body: traffic keeps its bodies. */
export function dress(obj) {
    if (obj.userData.fedsDress) return obj.userData.fedsDress;
    const k = new Kit(); for (const [x, c] of [[-0.12, "#FBC02D"], [0, "#F9A825"], [0.12, "#FBC02D"]]) k.cyl(0.035, 0.05, 1.7, c, x, 1.55, -0.25, { rx: Math.PI / 2 }, 6);
    k.box(0.34, 0.12, 0.24, "#C62828", 0, 1.57, 0.68); k.box(0.62, 0.05, 0.07, "#37474F", 0, 1.49, -0.75); k.box(0.62, 0.05, 0.07, "#37474F", 0, 1.49, 0.2);
    obj.add(k.build("feds_tripod"));
    // (on its right corners, measured on whatever body the sedan has today: a lamp you can see from behind, and a small one on the roof rack's end)
    const at = obj.position.clone(), q = obj.quaternion.clone(); obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(obj); obj.position.copy(at); obj.quaternion.copy(q);
    const b = new Kit(), w = (bb.max.x - bb.min.x) / 2; for (const z of [bb.max.z + 0.01, bb.min.z - 0.01]) b.box(0.3, 0.15, 0.06, "#FFA000", -w * 0.78, 0.72, z, { m: "glow" }); b.box(0.12, 0.12, 0.12, "#FFA000", -0.36, 1.52, -0.75, { m: "glow" });
    const lamp = b.build("feds_blinker"); obj.add(lamp); obj.userData.fedsDress = lamp; return lamp;
}
export function add(s, d, dir, speed, ai, data = {}) {
    const c = ctx.traffic.add("feds_gray", s, d, dir, speed, { keep: true, noNearMiss: true, ai, data: Object.assign({ feds: true, partyLocal: true }, data), onRemove: q => { G.all.delete(q); LAMPS.delete(q.obj); if (G.tail === q) { G.tail = null; G.wait = 40; } } });
    dress(c.obj); G.all.add(c); LAMPS.add(c.obj); c.onCrash = e => (e && e.impact > 9 ? undefined : false); return c;
}
export function blink() { const on = Math.floor((ctx.time || 0) * 2.6) % 2 === 0; for (const o of LAMPS) { const l = o.userData.fedsDress; if (l) l.visible = on; } if (G.kerb && G.kerb.obj.userData.fedsDress) G.kerb.obj.userData.fedsDress.visible = on; }
export const gone = c => { if (c && ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); };

// ── parked on the shoulder up the road: she goes by, it doesn't move (a first sign) ──
export function shoulder(ahead, done) {
    const D = way(), s = ctx.car.s + D * ahead; if (Math.abs(nearest(s).gap) < 60 || !ctx.traffic.laneFree(s, D * T.off, D, 20)) return null;
    const c = add(s, D * T.off, D, 0, (dt, q) => { q.speed = 0; const g = (ctx.car.s - q.s) * D; if (!q.data.seen && Math.abs(g) < 14) { q.data.seen = true; if (done) done(q); } if (g > 180 || g < -700) q.keep = false; });
    return c;
}

// ── the tail ──
function follow(dt, c) {
    const D = way(), me = ctx.car, gap = (me.s - c.s) * D; c.dir = D;
    if (ctx.law && ctx.law.chasing || !onHighway()) { c.keep = false; c.speed = Math.max(0, c.speed - 5 * dt); c.s += c.dir * c.speed * dt; return; }
    const stopped = me.speed < 3 && Math.abs(me.d) > 6.5, want = stopped ? Math.max(0, (gap - T.stop) * 0.5) : Math.max(0, me.speed + (gap - T.behind) * 0.35);
    const v = Math.min(T.limit, want); c.speed += Math.max(-7 * dt, Math.min(3 * dt, v - c.speed)); if (c.speed < 0.05) c.speed = 0;
    c.dTarget = stopped && gap < T.stop + 26 ? D * T.off : D * (Math.abs(me.d) > 3.5 && !stopped ? 1.75 : 5.25);          // (the lane beside hers: she sees it past her own shoulder)
    c.d += Math.sign(c.dTarget - c.d) * Math.min(Math.abs(c.dTarget - c.d), 1.2 * dt * Math.min(1, c.speed / 4)); c.s += D * c.speed * dt;
    c.data.t = (c.data.t || 0) + dt;
    if (!c.data.said && c.data.t > 9 && gap < 130) { c.data.said = true; lulu(pick(OL.tail)); }
    if (gap < 90 && !S.spot) { S.spot = looks(); saveSoon(); }
    if (gap > T.lost || gap < -120) { c.keep = false; if (G.tail === c) { G.tail = null; G.wait = T.again[0] + (T.again[1] - T.again[0]) * roll(); note("lost"); if (c.data.said) lulu(OL.lost); } }
}
/** Once a second while they follow her (stage 2 and on). */
export function tailTick(sec) {
    if (G.tail && !G.all.has(G.tail)) G.tail = null;
    if (onHighway() && !G.tail) {
        if ((G.wait -= sec) > 0 || ctx.car.speed < 10 || (ctx.law && ctx.law.chasing) || !models.sedan) return;
        const L = looks();
        if (R.changed(S, L.look, L.car)) { S.sure = Math.max(0, S.sure - 1); S.spot = L; G.wait = T.fooled; saveSoon(); note("fooled"); lulu(OL.fooled); return; }
        const D = way(), s = ctx.car.s - D * T.spawn; if (!ctx.traffic.laneFree(s, D * 1.75, D, 12)) { G.wait = 3; return; }
        G.tail = add(s, D * 1.75, D, Math.min(T.limit, ctx.car.speed), (dt, c) => follow(dt, c)); G.wait = 0; note("tail");
    }
    if (walking() && ctx.town && ctx.town.active) park(sec); else if (G.kerb) unpark();
}

// ── parked in town, eating ──
function park(sec) {
    const p = herPos();
    if (G.kerb) { const d = Math.hypot(p.x - G.kerb.x, p.z - G.kerb.z); if (d > 170) { unpark(); G.kerbT = 12; return; }
        if (d < T.near + 6 && (G.saidT -= sec) <= 0 && ctx.foot) { G.saidT = 14; ctx.foot.say(G.kerb.obj, pick(OL.munch), 3, { y: 1.9 }); }
        if (d < 40 && !G.kerb.said) { G.kerb.said = true; lulu(pick(OL.parked)); } return; }
    if ((G.kerbT -= sec) > 0 || !models.sedan || !ctx.town.curbSpot) return;
    const at = max => ctx.town.curbSpot({ len: 6, near: p, minD: T.kerb[0], maxD: max, still: true, edge: true }), k = at(T.kerb[1]) || at(T.kerb[2]); if (!k) { G.kerbT = 6; note("noKerb"); return; }
    const o = cloneWithColors(models.sedan, { Paint: "#8A9197" }); dress(o); o.position.set(k.x, 0, k.z); o.rotation.y = k.h; o.name = "fedsCar"; ctx.scene.add(o); G.kerb = { x: k.x, z: k.z, h: k.h, obj: o, said: false }; note("kerb");
}
export function unpark() { if (!G.kerb) return; G.kerb.obj.removeFromParent(); G.kerb = null; }
export function dropAll() { for (const c of [...G.all]) gone(c); G.tail = null; unpark(); }
on("run:start", () => { G.all.clear(); LAMPS.clear(); G.tail = null; G.wait = 20; unpark(); });
on("town:leave", unpark); on("title", unpark);
on("boot", () => { try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("feds_gray", { traffic: true, model: "sedan", colors: { Paint: "#8A9197" } }); if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("feds_car", { model: "sedan", colors: { Paint: "#8A9197" }, source: () => (G.kerb ? [{ x: G.kerb.x, z: G.kerb.z, h: G.kerb.h }] : []) }); } catch (e) { /* alone */ } });
