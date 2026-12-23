// features/ruckus — 🥧 FOOD: thrown, in the face, and the fight it starts. A thing flies (one instanced mesh for everything in the air), it
// lands on whoever is there, it STAYS on their face a while and slides off. And a food fight spreads by itself: the one who got it throws one
// back, the people round them can't help themselves, she gets her share; it burns out, somebody tastes it. Nobody is hurt, no hearts, no coins.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { WEAPONS, FOOD, TUNE } from "./data.js";
import { ACT, HER, hitPed, impact, solid, say1, tell, turn, actorOf } from "./engine.js";
import { PedBody } from "./body.js";
import { offers, never, childNear, isKid, peds } from "./people.js";
import { SWINGS, pose, clamp } from "./moves.js";
import { snd } from "./sound.js";
import * as fx from "./fx.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _o = new THREE.Vector3(), _c = new THREE.Color();
const her = () => ctx.foot && ctx.foot.active && ctx.foot.pos;
/** Merge little parts [geometry, [r, g, b], x, y, z, sx, sy, sz] into one vertex-coloured geometry. */
export function bake(parts) {
    const pos = [], nor = [], col = [];
    for (const [g0, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0] of parts) {
        const g = g0.index ? g0.toNonIndexed() : g0.clone();
        g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
        pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
        for (let i = 0; i < g.attributes.position.count; i++) col.push(c[0], c[1], c[2]);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return G;
}
const inst = (geo, n, name) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), n); m.frustumCulled = false; m.count = 0; m.visible = false; m.name = name; m.setColorAt(0, _c.setRGB(1, 1, 1)); return m; };

// ── in the air ───────────────────────────────────────────────────────────
const NF = 14, FLY = []; let flyM = null;
/** A pie seen from any side: a tin, a crust, a heap of cream (a kugel, a knish… = the same shape in its own colour). */
export const pieGeo = () => bake([[new THREE.CylinderGeometry(0.17, 0.12, 0.06, 12), [0.8, 0.78, 0.74]], [new THREE.CylinderGeometry(0.185, 0.18, 0.03, 12), [0.87, 0.62, 0.32], 0, 0.035, 0], [new THREE.SphereGeometry(0.15, 10, 6), [1, 1, 1], 0, 0.045, 0, 1, 0.62, 1], [new THREE.SphereGeometry(0.07, 8, 5), [1, 1, 1], 0.02, 0.13, 0, 1, 0.8, 1], [new THREE.IcosahedronGeometry(0.03, 0), [0.9, 0.12, 0.15], 0.02, 0.2, 0]]);
/** from, to: { x, y, z } · onHit() when it gets there (→ false: it missed, it goes splat on the ground behind) */
export function throwIt(wid, from, to, onHit, onWall = null) {
    if (FLY.length >= NF) FLY.shift();
    const d = Math.hypot(to.x - from.x, to.z - from.z), T = clamp(d / (WEAPONS[wid].speed || 11), WEAPONS[wid].speed ? 0.1 : 0.16, 0.9);
    FLY.push({ wid, x: from.x, y: from.y, z: from.z, vx: (to.x - from.x) / T, vz: (to.z - from.z) / T, vy: (to.y - from.y) / T + 0.5 * 9 * T, t: 0, T, onHit, onWall, r: Math.random() * 6 });
    snd("whoosh", 0.5);
}
function tickFly(dt) {
    if (!FLY.length) { if (flyM && flyM.visible) { flyM.visible = false; flyM.count = 0; } return; }
    if (!flyM) flyM = inst(pieGeo(), NF, "ruckusFood");
    if (!flyM.parent) ctx.scene.add(flyM);
    let n = 0;
    for (let i = FLY.length - 1; i >= 0; i--) {
        const f = FLY[i], D = FOOD[f.wid] || FOOD.pie; f.t += dt; f.vy -= 9 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
        const wall = f.t > 0.08 && f.y < 3.2 && solid(f.x, f.z, f.y, true);
        if (f.t >= f.T || wall || f.y < 0.1) {
            let ok = false; if (f.onHit && !wall && f.t >= f.T) { const h = f.onHit; f.onHit = null; ok = h() !== false; }
            if (wall && f.onWall && f.onWall(f.x, f.z) !== false) ok = true;
            if (ok || wall || f.y < 0.12 || f.t > f.T + 0.6) { FLY.splice(i, 1); if (!ok) splash(f.x, Math.max(0.1, f.y), f.z, f.wid, 0.5); continue; }
        }
        _q.setFromEuler(_e.set(1.2, Math.atan2(f.vx, f.vz), f.r + f.t * 9, "YXZ")); flyM.setMatrixAt(n, _m.compose(_p.set(f.x, f.y, f.z), _q, Array.isArray(D.size) ? _s.set(...D.size) : _s.setScalar(D.size || 1))); flyM.setColorAt(n++, _c.setRGB(...D.tint));
    }
    flyM.count = n; flyM.visible = n > 0; flyM.instanceMatrix.needsUpdate = true; flyM.instanceColor.needsUpdate = true;
}
export function splash(x, y, z, wid, k = 1) { const W = WEAPONS[wid]; snd("splat"); fx.burst(x, y, z, W.pal, Math.round(8 + 10 * k), 2.4, 0.42, 0.6, 0.9); }

// ── on a face ────────────────────────────────────────────────────────────
const NG = 16, GOO = []; let gooM = null;
const gooGeo = () => { const C = [1, 1, 1], CR = [0.87, 0.6, 0.3], p = [[new THREE.TorusGeometry(0.175, 0.035, 6, 14), CR, 0, 0, 0.005], [new THREE.SphereGeometry(0.185, 12, 8), C, 0, 0, 0.01, 1, 1, 0.42], [new THREE.SphereGeometry(0.045, 8, 6), [0.92, 0.1, 0.16], 0, -0.015, 0.115]];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, r = 0.125 + (i % 3) * 0.018; p.push([new THREE.SphereGeometry(0.05 + (i % 2) * 0.014, 7, 5), C, Math.cos(a) * r, Math.sin(a) * r, 0.055, 1, 1, 0.8]); }
    for (const [x, y, l] of [[-0.09, -0.2, 1.7], [0.05, -0.225, 2.3], [0.12, -0.17, 1.3]]) p.push([new THREE.SphereGeometry(0.03, 6, 5), C, x, y, 0.03, 1, l, 0.8]);
    // (two eyes, very surprised, through the cream)
    for (const x of [-0.062, 0.062]) p.push([new THREE.SphereGeometry(0.034, 8, 6), [1, 1, 1], x, 0.055, 0.092, 1, 1.15, 0.6], [new THREE.SphereGeometry(0.016, 6, 5), [0.08, 0.06, 0.08], x * 0.93, 0.055, 0.117], [new THREE.SphereGeometry(0.041, 8, 6), [0.62, 0.5, 0.42], x, 0.055, 0.082, 1, 1.15, 0.5]);
    return bake(p); };
/** Cream on somebody: at() → { x, y, z, h, pitch, roll, sy } of their feet (an S, a ped); it slides, then drops off. */
export function onFace(key, at, wid, secs = 7) {
    const old = GOO.find(g => g.key === key); if (old) { old.t = 0.1; old.T = secs; old.wid = wid; old.k = Math.min(1.35, old.k + 0.18); return; }
    if (GOO.length >= NG) GOO.shift();
    GOO.push({ key, at, wid, t: 0, T: secs, k: 1 });
}
function tickGoo(dt) {
    if (!GOO.length) { if (gooM && gooM.visible) { gooM.visible = false; gooM.count = 0; } return; }
    if (!gooM) gooM = inst(gooGeo(), NG, "ruckusGoo");
    if (!gooM.parent) ctx.scene.add(gooM);
    let n = 0;
    for (let i = GOO.length - 1; i >= 0; i--) {
        const g = GOO[i]; g.t += dt; const S = g.at(); if (g.t >= g.T || !S) { GOO.splice(i, 1); continue; }
        const u = g.t / g.T, off = clamp((u - 0.86) / 0.14, 0, 1), H = (S.tall || 1.52) - u * 0.07, piv = S.piv || 0.85, sy = S.sy || 1, sz = S.sz || 1, k = Math.min(1, g.t * 12) * g.k * (1 - off * 0.4);
        _q.setFromEuler(_e.set(S.pitch || 0, S.h || 0, S.roll || 0, "YXZ")); _o.set(0, H * sy - piv, (S.nose || 0.15) * sz).applyQuaternion(_q);
        gooM.setMatrixAt(n, _m.compose(_p.set(S.x + _o.x, (S.y || 0) + piv + _o.y - off * off * 1.3, S.z + _o.z), _q, _s.set(k, k * (1 + u * 0.35), k * (sz < 0.5 ? 0.5 : 1)))); gooM.setColorAt(n++, _c.setRGB(...(FOOD[g.wid] || FOOD.pie).tint));
        if (off > 0.95 && !g.plop) { g.plop = true; snd("slap"); }
    }
    gooM.count = n; gooM.visible = n > 0; gooM.instanceMatrix.needsUpdate = true; gooM.instanceColor.needsUpdate = true;
}
export const gooOn = key => GOO.some(g => g.key === key);
const pedAt = p => () => (p.stunt || (p.x == null || p.out === false ? null : p));
/** It reached somebody of the street. */
export function feed(p, wid, power, from, theirs) {
    const W = WEAPONS[wid], a = hitPed(p, W, power, from, theirs); if (!a) return null;
    if (FOOD[wid].sticks) onFace(p, p.guest ? () => (p.alive() ? p.stunt || { x: p.x, y: 0, z: p.z, h: p.h } : null) : pedAt(p), wid);
    return a;
}

// ── 🥧 THE FIGHT ─────────────────────────────────────────────────────────
export const FF = { on: false, x: 0, z: 0, t: 0, end: 0, n: 0, hits: 0, theirs: false, kidT: 0, food: null };
const MENU = ["pie", "kugel", "knish", "pie", "slaw"];
/** The one she got throws back; whoever stands near can't help it. theirs = another player started it (nobody aims at HER). */
export function startFight(a, theirs = false) {
    const S = a.b.S; if (FF.on || a.p.guest || offers(S.x, S.z, FOOD.fight.r).length < 2) return false;
    Object.assign(FF, { on: true, x: S.x, z: S.z, t: 0, end: FOOD.fight.secs, n: 0, hits: 0, theirs, kidT: 0 });
    a.food = true; tell("foodfight", { x: S.x, z: S.z, theirs, what: "start" });
    setTimeout(() => { if (FF.on) { fx.word(FF.x, 3, FF.z, "FOOD FIGHT!", true); snd("whistleFor"); } }, 700);
    offers(S.x, S.z, FOOD.fight.r).slice(0, FOOD.fight.max - 1).forEach((o, i) => setTimeout(() => joinFood(o.p), 900 + i * 650));
    return true;
}
function joinFood(p) {
    if (!FF.on || p.stunt || never(p) || ACT.filter(a => a.food).length >= FOOD.fight.max || p.x == null || p.out === false) return null;
    const a = { p, b: new PedBody(p), nat: "eater", N: { lines: FOOD.fight.join }, hp: 0, landed: 0, t: 0, mode: "food", cool: 0.3 + Math.random() * 0.8, food: true, done: true };
    ACT.push(a); FF.n++; if (FF.n === 1 || FF.n === 3) a.b.say(FOOD.fight.join[(FF.said = (FF.said | 0) + 1) % FOOD.fight.join.length], 2); return a;
}
/** The engine's step for somebody in it (engine.js › MODES.food): find somebody, wind up, throw, duck about. */
export function foodStep(a, dt) {
    const S = a.b.S; if (!FF.on) { a.mode = "leave"; a.food = false; a.t = 0; return true; }
    if (!a.aim) {
        a.cool -= dt; const h = her();
        // (they never stand still: a step this way, a step that way, round the middle of it)
        const cx = FF.x - S.x, cz = FF.z - S.z, cd = Math.hypot(cx, cz) || 1, w = Math.sin(ctx.time * 2.3 + (a.p.id % 9)), want = cd > 5.5 ? 1 : cd < 2 ? -1 : 0;
        let vx = cx / cd * want + -cz / cd * w * 0.8, vz = cz / cd * want + cx / cd * w * 0.8; if (solid(S.x + vx * 0.6, S.z + vz * 0.6)) { vx = -vx; vz = -vz; }
        S.x += vx * 1.5 * dt; S.z += vz * 1.5 * dt; S.walk = 1.4; if (Math.hypot(vx, vz) > 0.2) turn(S, Math.atan2(vx, vz), dt, 6);
        S.pose.w = 0;
        if (a.cool <= 0) {
            const L = ACT.filter(o => o !== a && o.food && !(o.tum)).map(o => ({ a: o, x: () => o.b.S.x, z: () => o.b.S.z }));
            if (h && !FF.theirs && Math.hypot(h.x - S.x, h.z - S.z) < 10 && Math.random() < FOOD.fight.her) L.length = 0, L.push({ her: true, x: () => her() ? her().x : S.x, z: () => her() ? her().z : S.z });
            else if (Math.random() < 0.25) { const o = offers(FF.x, FF.z, FOOD.fight.r)[0]; if (o) L.push({ p: o.p, x: () => o.p.x, z: () => o.p.z }); }
            const T = L[Math.floor(Math.random() * L.length)]; if (!T) { a.cool = 0.5; return true; }
            a.aim = T; a.w = 0; a.wid = say1(MENU); S.walk = 0;
        }
        return true;
    }
    a.w += dt; const T = a.aim, k = a.w / 0.42; if (k < 1) turn(S, Math.atan2(T.x() - S.x, T.z() - S.z), dt, 12);
    SWINGS.toss(S, Math.min(2, k), 0.5, a.w);
    if (k >= 1 && !a.let) {
        a.let = true; const lead = { x: T.x(), z: T.z() };
        throwIt(a.wid, { x: S.x + Math.sin(S.h) * 0.4, y: 1.5, z: S.z + Math.cos(S.h) * 0.4 }, { x: lead.x, y: 1.5, z: lead.z }, () => {
            if (Math.hypot(T.x() - lead.x, T.z() - lead.z) > 0.9) return false;          // (they'd moved: it goes splat where they stood)
            FF.hits++;
            if (T.her) return HER.food ? HER.food(a.wid, S.x, S.z) : false;
            const p = T.p || T.a.p; if (T.p) joinFood(T.p);
            const r = feed(p, a.wid, 0.14 + Math.random() * 0.12 + (Math.random() < 0.18 ? 0.35 : 0), { x: S.x, z: S.z }, true); return !!r;
        });
    }
    if (k >= 2) { a.aim = null; a.let = false; a.cool = 0.5 + Math.random() * 1.1; S.pose.w = 0; S.sx = S.sy = S.sz = 1; S.roll = 0; }
    return true;
}
function tickFight(dt) {
    if (!FF.on) return; FF.t += dt;
    if ((FF.kidT -= dt) <= 0) { FF.kidT = 0.7; if (peds().some(p => isKid(p) && p.out !== false && p.x != null && Math.hypot(p.x - FF.x, p.z - FF.z) < TUNE.kids)) return stop("kids"); }
    const n = ACT.filter(a => a.food).length;
    if (FF.t > FF.end || (FF.t > 5 && n < 2)) stop("over");
}
export function stop(how) {
    if (!FF.on) return; FF.on = false; const L = ACT.filter(a => a.food);
    L.forEach((a, i) => { a.food = false; a.aim = null; if (a.mode === "food") { a.mode = "leave"; a.t = 0; a.b.S.pose.w = 0; } if (i < 2) setTimeout(() => { try { if (a.p.stunt) a.b.say(say1(how === "kids" ? FOOD.fight.kids : FOOD.fight.over), 2.8); } catch (e) { /* gone */ } }, 500 + i * 1700); });
    tell("foodfight", { x: FF.x, z: FF.z, how, what: "over", n: FF.n, hits: FF.hits, theirs: FF.theirs });
}
export const foodOut = () => FF.on || FLY.length > 0 || GOO.length > 0;
export function tickFood(dt) { tickFight(dt); tickFly(dt); tickGoo(dt); }
export function clearFood() { FF.on = false; FLY.length = 0; GOO.length = 0; for (const m of [flyM, gooM]) if (m) { m.count = 0; m.visible = false; if (m.parent) m.parent.remove(m); } }
export { childNear, actorOf, impact, pose };
