// features/town — the town's DRIVERS: identical silver minivans, school buses at all
// hours, one patrol cruiser. They're ordinary ctx.traffic cars (so crashes, near
// misses, honks, cops' traffic-dodging and CARJACKING all just work) driven by a small
// lane-following AI: down the street in the right-hand lane (traffic.place does the
// positioning through the TownRoad), a 4-way stop at every corner (four in ten drivers
// do the Lakewood roll-through), a curve through the intersection (free mode, a short
// bezier — or once round the gold minivan at the circle), then onto the next street.
import { HZ } from "../animals/hazards.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { registerKind } from "../../traffic.js";
import { lodBody } from "./ambient.js";
import { nearCarsMesh, setShapeAt } from "./carshape.js";
import { skyUniforms } from "./nearcars.js";
import { flowMeets, busCrosses } from "../openworld/towntraffic.js";
import { PL, LANE, streetPoint, streetOfS, movesFrom, nodeAhead, nodeAlong, headingOf, toLocal, toWorld, wH, blocked, keptOut, rng, cutAt, otherAt, stopsAt, sightBlocked } from "./plan.js";

registerKind("town_van", { len: 5.0, halfW: 0.98, circles: [1.5, -1.5], r: 1.0, mass: 1.5, model: "town_minivan", colors: { Paint: "#C3C8CE" } });
registerKind("town_bus", { len: 10.6, halfW: 1.25, circles: [-3.6, -1.2, 1.2, 3.6], r: 1.3, mass: 5, model: "roadevents_school_bus", paint: false });
// Midwood's: the car service (a black sedan, "five minutes"), the city bus, the alternate-side street sweeper
registerKind("town_carsvc", { len: 4.4, halfW: 0.9, circles: [1.3, -1.3], r: 0.95, mass: 1.2, model: "sedan", colors: { Paint: "#1C1C1E" } });
registerKind("town_citybus", { len: 10.6, halfW: 1.25, circles: [-3.6, -1.2, 1.2, 3.6], r: 1.3, mass: 5, model: "foot_bus", colors: { BusBlue: "#1565C0", BusWhite: "#F2F2F2", BusYellow: "#FFC107" } });
registerKind("town_sweeper", { len: 5.6, halfW: 1.15, circles: [1.6, -1.4], r: 1.15, mass: 3.5, model: "town_mw_sweeper", paint: false });
const CRUISE = { town_bus: 7.5, town_citybus: 7, town_sweeper: 3.2 };

const _l = {}, _p = {}, _nw = {};
export const C = { cars: [], patrol: null, rnd: rng(7), hazards: [], slow: new Set(), routes: {} };
/** The streets a kind may drive (def.routes: the city bus keeps to the avenues): a Set of street ids, or null = anywhere. */
const routeOf = kind => C.routes[kind] || null;

function laneD(dir) { return dir * LANE; }
const isCircle = node => !!(node && node.circle);
const RING_OUT = 15.5;     // where the circle's entry / exit sits from its centre

/** Put a town driver on the road at (street, along, dir). kind: town_van | town_bus | cop */
export function spawnDriver(kind, street, along, dir, opts = {}) {
    const st = PL.STREETS[street];
    const T = {
        town: true, street, dir, mode: "drive", turn: null, waited: 0, stopFor: null,
        cruise: opts.cruise || CRUISE[kind] || 8.5 + C.rnd() * 3.5,
        roll: !CRUISE[kind] && C.rnd() < 0.4, wait: 0.5 + C.rnd() * 0.9, stuck: 0, patrol: kind === "cop",
    };
    const c = ctx.traffic.add(kind, st.base + along, laneD(dir), dir, opts.speed || 0, {
        ai: (dt, car) => drive(dt, car), keep: true,
        data: { town: T, streetsHold: true },
    });
    T.node = nodeAhead(st, along, dir);
    C.cars.push(c);
    if (T.patrol) C.patrol = c;
    lean(c);
    freshDriver();
    return c;
}

/** The parked-in-the-lane hazard vans in front of the wedding hall (stationary, jackable). */
export function spawnHazard(street, along, d, kind = "town_van") {
    const st = PL.STREETS[street], dir = d < 0 ? -1 : 1;
    const T = { town: true, street, dir, mode: "park", hazard: true };
    const c = ctx.traffic.add(kind, st.base + along, d, dir, 0, { ai: (dt, car) => { car.speed = 0; }, keep: true, data: { town: T, streetsHold: true }, noNearMiss: true });
    C.cars.push(c);
    lean(c);
    freshDriver();
    C.hazards.push(c);
    return c;
}

/** Our own vehicles cast ONE shadow (the body paint), not one per wheel / seat / light: a third of the shadow pass. */
const BODY = /^(Paint|BusYellow|BusWhite|SweeperBody)$/;
function lean(c) {
    if (!/^town_/.test(c.kind) || c.obj.userData.townLean) return;
    c.obj.userData.townLean = true;
    c.obj.traverse(o => { if (o.isMesh) o.castShadow = BODY.test(o.material.name); });
}
/** Which town cars are drawn: the ones she can actually SEE — within `far` m down an open street (the old flat 120 m
 *  box dropped a car 125 m down a long avenue that the houses beyond it still showed), none hidden behind a block of
 *  houses (they cost a dozen draw calls each). Re-judged every few frames; anything close is always drawn. */
let lodN = 0;
const _cl = {}, _ol = {};
/** Past this a town minivan in sight is drawn as the parked cars' LOD model — every one of them in ONE instanced draw
 *  call (lodIM) instead of a dozen each; its pooled body is just hidden (nothing on it changes). */
export const LOD_D = 100;
/** Instances in each of the two instanced draws (the town’s far minivans + the through traffic’s — ci/fixes7: 24 → 64). */
const LOD_N = 64;
// (corridor cars: the FLOW_FULL.n nearest within FLOW_FULL.d are full builds, the rest the near instanced one — a bounded cost)
const FLOW_FULL = { high: { d: 70, n: 4 }, other: { d: 40, n: 1 } };   // (~18 draws a full build)
const _fullC = [];
let lodIM = null;
function lodMesh() {
    if (lodIM) return lodIM;
    const b = lodBody();
    if (!b) return null;
    lodIM = new THREE.InstancedMesh(b.geo, b.mat, LOD_N);
    lodIM.frustumCulled = false; lodIM.castShadow = false; lodIM.receiveShadow = true; lodIM.count = 0; lodIM.name = "townLodCars";
    ctx.scene.add(lodIM);
    return lodIM;
}
// 🚗 ci/worldlook2 — LOW (weak phones, the PS5 / TV browser) drew every town minivan as today's old model, ~a dozen draw
// calls each and a grey box to look at. There, a minivan in sight and nearer than LOD_D is the parked cars' NEAR build
// instead (carshape.js, its minivan shape): all of them in ONE instanced draw, rounder than the model it stands in for.
// A car she's hit (it rocks, it tilts) is the real model again.
let lowIM = null;
const lowTier = () => !!(ctx.gfx && ctx.gfx.tier === "low");
function lowMesh() {
    if (lowIM) return lowIM;
    lowIM = nearCarsMesh(LOD_N, false, { solid: true });     // (moving: never see-through — carshape.js › nearMaterial)
    lowIM.frustumCulled = false; lowIM.castShadow = false; lowIM.receiveShadow = true; lowIM.name = "townLowCars";
    ctx.scene.add(lowIM);
    return lowIM;
}
/** A car's just been put on the road: nobody has looked yet whether it's in sight, and until then it would be drawn in full,
 *  through houses, for up to three frames. So that's looked at before the next picture (index.js, "prerender"). */
let fresh = false;
export const freshDriver = () => { fresh = true; };
export function lodFresh(cam) { if (fresh) lodDrivers(cam, undefined, undefined, true); }
export function lodDrivers(cam, far = 210, near = 45, now = false) {
    if (now || (lodN = (lodN + 1) % 3) === 1) {
        fresh = false;
        toLocal(cam.x, cam.z, _cl);
        const im = lodMesh(), low = lowTier() && !!lowMesh();
        for (const c of C.cars) {
            const d = Math.hypot(c.x - cam.x, c.z - cam.z);
            let vis = d < near;
            if (!vis && d < far) { toLocal(c.x, c.z, _ol); vis = !sightBlocked(_cl.x, _cl.z, _ol.x, _ol.z); }
            const lod = !!im && vis && d > LOD_D && c.kind === "town_van" && !c.hit;
            const lw = low && vis && !lod && c.kind === "town_van" && !c.hit;
            if (c.data && c.data.town) { c.data.town.lod = lod; c.data.town.low = lw; }
            c.obj.visible = vis && !lod && !lw;
        }
        // 🚗 the through traffic (features/town/flow.js → openworld/towntraffic.js's corridors): the same rules — past LOD_D
        // in the one far instanced draw, on LOW in the near one — and on the other levels past FLOW_FULL in the near one too
        // (a parkway at rush hour is a dozen and more of them; full builds only up close) (ci/fixes7)
        const full = ctx.gfx && ctx.gfx.tier === "high" ? FLOW_FULL.high : FLOW_FULL.other;
        _fullC.length = 0;
        for (const c of ctx.traffic.cars) {
            const D = c.data;
            if (!D || !D.flowCar) continue;
            const d = Math.hypot(c.x - cam.x, c.z - cam.z);
            let vis = d < near;
            if (!vis && d < far) { toLocal(c.x, c.z, _ol); vis = !sightBlocked(_cl.x, _cl.z, _ol.x, _ol.z); }
            D.flowLod = !!im && vis && d > LOD_D;
            D.flowLow = vis && !D.flowLod && (low || (d > full.d && !!lowMesh()));
            D.flowD = d;
            if (vis && !D.flowLod && !D.flowLow) _fullC.push(c);
        }
        if (_fullC.length > full.n && lowMesh()) {
            _fullC.sort((a, b) => a.data.flowD - b.data.flowD);
            for (let i = full.n; i < _fullC.length; i++) _fullC[i].data.flowLow = true;
        }
        for (const c of ctx.traffic.cars) { const D = c.data; if (D && D.flowCar) c.obj.visible = _fullC.includes(c) && !D.flowLow; }
        _fullC.length = 0;
    }
    drawLod();
}
/** Every frame: the far minivans' instances where their cars are now. */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), UPV = new THREE.Vector3(0, 1, 0);
function drawLod() {
    if (!lodIM) return;
    let n = 0;
    for (const c of C.cars) {
        if (!(c.data && c.data.town && c.data.town.lod) || n >= LOD_N || !ctx.traffic.cars.includes(c)) continue;
        _m.compose(_v.set(c.x, 0, c.z), _q.setFromAxisAngle(UPV, c.h), _one);
        lodIM.setMatrixAt(n++, _m);
    }
    for (const c of ctx.traffic.cars) {
        if (!(c.data && c.data.flowCar && c.data.flowLod) || n >= LOD_N) continue;
        _m.compose(_v.set(c.x, 0, c.z), _q.setFromAxisAngle(UPV, c.h), _one);
        lodIM.setMatrixAt(n++, _m);
    }
    lodIM.count = n;
    lodIM.instanceMatrix.needsUpdate = true;
    if (!lowIM) return;
    let k = 0;
    if (lowTier()) for (const c of C.cars) {
        if (!(c.data && c.data.town && c.data.town.low) || k >= LOD_N || c.hit || !ctx.traffic.cars.includes(c)) continue;
        _m.compose(_v.set(c.x, 0, c.z), _q.setFromAxisAngle(UPV, c.h), _one);
        lowIM.setMatrixAt(k, _m);
        lowIM.setColorAt(k, LOW_PAINT);
        setShapeAt(lowIM, k, "minivan");
        k++;
    }
    for (const c of ctx.traffic.cars) {
        if (!(c.data && c.data.flowCar && c.data.flowLow) || k >= LOD_N) continue;
        _m.compose(_v.set(c.x, 0, c.z), _q.setFromAxisAngle(UPV, c.h), _one);
        lowIM.setMatrixAt(k, _m);
        lowIM.setColorAt(k, LOW_PAINT);
        setShapeAt(lowIM, k, "minivan");
        k++;
    }
    lowIM.count = k;
    if (k) { lowIM.instanceMatrix.needsUpdate = true; lowIM.instanceColor.needsUpdate = true; lowIM.geometry.attributes.ishape.needsUpdate = true; skyUniforms(); }
}
const LOW_PAINT = new THREE.Color("#C3C8CE");

export function clearDrivers() {
    for (const c of C.cars) { c.obj.visible = true; if (c.data && c.data.town) c.data.town.lod = false; if (ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); }
    C.cars.length = 0; C.hazards.length = 0; C.patrol = null;
    if (lodIM) lodIM.count = 0;
    if (lowIM) lowIM.count = 0;
}

/** Someone (or Lulu, on foot or driving) in this car's lane just ahead: the gap in metres. */
function gapAhead(c, T, st) {
    let gap = 1e9;
    for (const o of ctx.traffic.cars) {
        if (o === c || o.hit && o.hitT > 8) continue;
        const dd = o.free ? null : o.s;
        if (dd == null) {
            // a car mid-turn: close in world space ahead of us?
            const dx = o.x - c.x, dz = o.z - c.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), lat = Math.abs(-dx * Math.cos(c.h) + dz * Math.sin(c.h));
            if (f > 0 && f < 14 && lat < 2.4) gap = Math.min(gap, f);
            continue;
        }
        if (streetOfS(o.s) !== st || Math.abs(o.d - c.d) > 2.1) continue;
        const g = (o.s - c.s) * T.dir;
        if (g > 0 && g < gap) gap = g;
    }
    // Lulu: in her car or on foot
    const car = ctx.car, onFoot = ctx.foot && ctx.foot.active && ctx.foot.pos;
    const px = onFoot ? onFoot.x : car.pos.x, pz = onFoot ? onFoot.z : car.pos.z;
    const dx = px - c.x, dz = pz - c.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), lat = Math.abs(-dx * Math.cos(c.h) + dz * Math.sin(c.h));
    if (f > 0 && f < 30 && lat < (onFoot ? 1.8 : 2.3)) gap = Math.min(gap, f - (onFoot ? 2.5 : 0));
    // …and the other players drawn on THIS screen (a friend, a stranger online) standing or lying in the lane: a driver
    // brakes for them as for her (their own screen bumps them; this one just never drives through their figure)
    for (const w of otherWalkers()) {
        const ox = w.x - c.x, oz = w.z - c.z, of = ox * Math.sin(c.h) + oz * Math.cos(c.h), ol = Math.abs(-ox * Math.cos(c.h) + oz * Math.sin(c.h));
        if (of > 0 && of < 30 && ol < 1.8) gap = Math.min(gap, of - 2.5);
    }
    return gap;
}
/** Other players on foot drawn on this screen (party friends + strangers online), once a frame: [{ x, z }]. */
const OW = { f: -1, list: [] };
export function otherWalkers() {
    if (OW.f === ctx.frames) return OW.list;
    OW.f = ctx.frames; OW.list.length = 0;
    try {
        if (ctx.party && ctx.party.friendMovers) for (const p of ctx.party.friendMovers([])) if (p.foot) OW.list.push(p);
        if (ctx.mp && ctx.mp.drawnPeers) for (const p of ctx.mp.drawnPeers([])) if (p.foot) OW.list.push(p);
    } catch (e) { /* (no multiplayer) */ }
    for (const h of HZ.list) OW.list.push(h);      // (…and whoever got out of the farm: a car always stops for an animal)
    return OW.list;
}

/** Lulu on foot: a driver who stopped for her (she stepped out in front) waits a couple of seconds after she
 *  steps aside, and one she walks right up to stays put — so she can get to the door and carjack it (streets
 *  only takes a car that's stopped or crawling), the same as a highway car that braked for her. → holding */
function footHold(dt, c, T) {
    const F = ctx.foot && ctx.foot.active && ctx.foot.pos;
    if (F && ctx.state === "footRun") {
        const dx = F.x - c.x, dz = F.z - c.z, fx = Math.sin(c.h), fz = Math.cos(c.h);
        const f = dx * fx + dz * fz, lat = Math.abs(-dx * fz + dz * fx);
        if (Math.abs(f) < 4 && lat < 3.6 && c.speed < 6) T.footHold = 2.5;                 // she's right by its door
        else if (f > 0 && f < 14 && lat < 2) T.footHold = Math.max(T.footHold || 0, 2.5);   // she's in its path
    }
    if (!(T.footHold > 0)) return false;
    T.footHold -= dt;
    return true;
}

/** Is anyone in (or about to be in) this intersection? */
function boxBusy(node, self) {
    const nw = toWorld(node.x, node.z, _nw), nx = nw.x, nz = nw.z;
    const r = node.r || 8, mine = self.data && self.data.town, side = !!mine && !PL.STREETS[mine.street].priority;
    for (const o of ctx.traffic.cars) {
        if (o === self || o.hit || o.data && o.data.flowCar && o.speed > 2) continue;      // (the through traffic: clearToGo looked at where it WILL be; one is always somewhere in the box at rush hour)
        const T = o.data && o.data.town;
        if (T && T.mode === "turn" && T.turn.node === node) return true;
        // (…one that stands there itself, an ambulance behind Lulu's stopped car: after a while he goes, and looks out as he turns. The two waited for each other)
        if (!T && Math.hypot(o.x - nx, o.z - nz) < r && !(mine && mine.waited > 5 && o.speed < 0.3)) return true;
        // (a loop car — the city bus on its clock, a world-loop van — never stops for the box: one heading in counts too)
        if (!T && o.data && o.data.loop && o.speed > 0.5) {
            const dx = nx - o.x, dz = nz - o.z, dd = Math.hypot(dx, dz);
            if (dd < r + 14 && (dx * Math.sin(o.h) + dz * Math.cos(o.h)) / (dd || 1) > 0.5) return true;
        }
        // a side street waits for the priority road's traffic coming up to the crossing
        if (side && T && T.mode === "drive" && o.speed > 2 && T.node === node && PL.STREETS[T.street].priority) {
            const ost = PL.STREETS[T.street], gap = (nodeAlong(ost, node) - (o.s - ost.base)) * T.dir;
            if (gap > 0 && gap < r + 22) return true;
        }
    }
    const car = ctx.car;
    return !(ctx.foot && ctx.foot.active) && Math.hypot(car.pos.x - nx, car.pos.z - nz) < r - 1 && car.speed > 1.5;
}

function drive(dt, c) {
    const T = c.data.town;
    if (T.mode === "turn") return turning(dt, c, T);
    const st = PL.STREETS[T.street];
    const along = c.s - st.base;
    let v = T.cruise;
    if (C.slow.has(T.street)) v = Math.min(v, 4.5);                 // speed bumps (the locals know)
    const gap = gapAhead(c, T, st);
    if (gap < 30) v = Math.min(v, Math.max(0, (gap - 6.5) * 0.7));
    if (footHold(dt, c, T)) v = 0;
    // the corner ahead
    const node = T.node;
    if (node) {
        const na = nodeAlong(st, node);
        const circle = isCircle(node);
        const lineAt = circle ? na - T.dir * RING_OUT : cutAt(st, node, T.dir, laneD(T.dir), otherAt(node, st.id).outer + 2);
        const dist = (lineAt - along) * T.dir;
        if (circle) {
            if (dist < 18) v = Math.min(v, Math.max(4, dist * 0.6));       // "yield" (lol)
            if (dist < 0.4) beginTurn(c, T, st, node);
        } else {
            // (the through traffic never stops for this box, and the street she turns into may be full: look before going —
            //  ci/reds2; a driver who has to wait waits AT the line, the roll-through kind too)
            const wait = dist < 7 && !clearToGo(c, T, st, node, lineAt, dist);
            if (wait) v = Math.min(v, Math.max(0, dist * 0.9));
            // (at rush hour a left across both lanes may never open: after a while at the line, some other way will do)
            T.held = wait && dist < 1.5 ? (T.held || 0) + dt : 0;
            if (T.held > 6) { T.held = 0; T.pick = null; }
            if (!stopsAt(st, node)) {
                // the priority road: no stop sign, just ease off for the turn
                if (dist < 20) v = Math.min(v, Math.max(5.5, dist * 0.5), wait ? Math.max(0, dist * 0.9) : 99);
                if (dist < 0.8 && !wait) beginTurn(c, T, st, node);
            } else if (dist < 24) {
                const busy = dist < 3 && T.roll && boxBusy(node, c);
                v = Math.min(v, Math.max(T.roll && !wait && !busy ? 3.2 : 0, dist * 0.55));
                if (dist < 0.8 && (T.roll || c.speed < 0.5)) {
                    T.waited += dt;
                    if (!wait && (T.roll || T.waited > T.wait) && !boxBusy(node, c)) { T.waited = 0; beginTurn(c, T, st, node); }
                }
            }
        }
    } else if ((T.dir > 0 ? st.a1 - along : along - st.a0) < 10) {
        v = 0;   // the end of a dead-end stub (shouldn't happen): U-turn
        T.dir = -T.dir; c.dir = T.dir; c.d = c.dTarget = laneD(T.dir); T.node = nodeAhead(st, along, T.dir);
    }
    c.speed += Math.max(-9 * dt, Math.min(3.2 * dt, v - c.speed));
    c.speed = Math.max(0, c.speed);
    c.s += c.speed * T.dir * dt;
    c.d += (laneD(T.dir) - c.d) * Math.min(1, dt * 2);
    c.dTarget = c.d;
    T.stuck = c.speed < 0.2 ? T.stuck + dt : 0;
}

/** Does a double-parked van stand in the lane `dir` of `street` between `node` and the next crossing? */
function doubleParked(street, dir, node) {
    const st = PL.STREETS[street], a = nodeAlong(st, node), nx = nodeAhead(st, a + dir * 2, dir), b = nx ? nodeAlong(st, nx) : dir > 0 ? st.a1 : st.a0;
    return C.hazards.some(h => { const T = h.data.town, x = h.s - st.base; return T.street === street && T.dir === dir && (x - a) * dir > 0 && (b - x) * dir > 0; });
}
/** Which way this driver goes at `node` (rolled once, kept until it's through): a move of movesFrom, or null = turn round. */
function moveAt(c, T, node) {
    if (T.pick && T.pick.node === node) return T.pick.m;
    const R = routeOf(c.kind);
    let moves = movesFrom(node).filter(m => m.node && !(m.street === T.street && m.dir === -T.dir) && !blocked(m.street, m.dir, node) && !keptOut(m.street, m.dir, node));
    if (R) { const ok = moves.filter(m => R.has(m.street)); if (ok.length) moves = ok; }
    // (not into a block with a van double-parked in that lane: whoever did stood behind it for good, and the queue grew back into the
    //  crossing — ci/reds2; if every way is like that, any will do)
    { const ok = moves.filter(m => !doubleParked(m.street, m.dir, node)); if (ok.length) moves = ok; }
    const straight = moves.find(m => m.street === T.street);
    const m = !moves.length ? null : straight && C.rnd() < 0.5 ? straight : moves[Math.floor(C.rnd() * moves.length)];
    T.pick = { node, m };
    return m;
}
/** The way through `node` from local point a: { pts, len, exitAlong } */
function turnPath(T, st, node, m, a) {
    const nst = PL.STREETS[m.street];
    const na = nodeAlong(nst, node);
    const exitAlong = isCircle(node) ? na + m.dir * RING_OUT : cutAt(nst, node, -m.dir, laneD(m.dir), otherAt(node, nst.id).outer + 3);
    // the path (local coords): from here to the new lane
    const b = streetPoint(nst, exitAlong, laneD(m.dir), {});
    const pts = [a];
    if (isCircle(node)) {
        // round the island, keeping it on the left (a full ring for a U-ey… never mind)
        const cx = node.x, cz = node.z, R = PL.circle.ring;
        let a0 = Math.atan2(a.z - cz, a.x - cx), a1 = Math.atan2(b.z - cz, b.x - cx);
        // travelling with the island on the LEFT means the angle decreases (x right, z up seen from above, heading convention)
        let da = a1 - a0;
        const sgn = ringSign(cx, cz, a, R);
        if (sgn < 0) { while (da > 0) da -= Math.PI * 2; } else { while (da < 0) da += Math.PI * 2; }
        const n = Math.max(6, Math.ceil(Math.abs(da) / 0.25));
        for (let k = 0; k <= n; k++) { const t = a0 + da * k / n; pts.push({ x: cx + Math.cos(t) * R, z: cz + Math.sin(t) * R }); }
    } else {
        // a quadratic bezier through where the two lane lines meet
        const h0 = headingOf(st, T.dir), h1 = headingOf(nst, m.dir);
        const k = lineMeet(a, h0, b, h1) || { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
        for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; pts.push({ x: u * u * a.x + 2 * u * t * k.x + t * t * b.x, z: u * u * a.z + 2 * u * t * k.z + t * t * b.z }); }
    }
    pts.push(b);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    return { pts, len, exitAlong };
}
function beginTurn(c, T, st, node) {
    const m = moveAt(c, T, node);
    T.pick = null;
    if (!m) { T.dir = -T.dir; c.dir = T.dir; T.node = nodeAhead(st, c.s - st.base, T.dir); return; }
    toLocal(c.x, c.z, _l);
    const P = turnPath(T, st, node, m, { x: _l.x, z: _l.z });
    T.mode = "turn"; T.stuck = 0;
    T.turn = { pts: P.pts, len: P.len, u: 0, node, to: m, exitAlong: P.exitAlong };
    c.free = true;
}
const turnV = (T, node, m) => Math.min(T.cruise, isCircle(node) ? 6.5 : m.street === T.street ? 8 : 5.5);
/** May this driver, `dist` m from its line, go through the crossing now? Not while a car of the through traffic would meet
 *  it on the way (features/openworld › flowMeets: where those really will be), nor into a queue standing where it comes out. */
function clearToGo(c, T, st, node, lineAt, dist) {
    // (one at a time through a crossing, the priority road's drivers too: two turning at once stood nose to nose in the box for good)
    for (const o of ctx.traffic.cars) { const q = o !== c && !o.hit && o.data && o.data.town; if (q && q.mode === "turn" && q.turn.node === node) return false; }
    const m = moveAt(c, T, node);
    if (!m) {       // (turning round where the street ends: not into whoever is standing in the lane back)
        const b = streetPoint(st, c.s - st.base, laneD(-T.dir), {}), q = toWorld(b.x, b.z, _nw);
        return !ctx.traffic.cars.some(o => o !== c && !o.hit && Math.hypot(o.x - q.x, o.z - q.z) < 7);
    }
    const P = turnPath(T, st, node, m, streetPoint(st, lineAt, laneD(T.dir), {})), e = P.pts[P.pts.length - 1];
    if (flowMeets(P.pts, P.len, Math.max(0, dist), c.speed, turnV(T, node, m), 3)) return false;
    if (busCrosses(P.pts, Math.sin(headingOf(st, T.dir)), Math.cos(headingOf(st, T.dir)))) return false;
    // (its OWN lane there: the cars waiting in the other one, 3.5 m over, once had three sides of Kings Hwy waiting for each other for good)
    const w = toWorld(e.x, e.z, _nw), h = wH(headingOf(PL.STREETS[m.street], m.dir)), fx = Math.sin(h), fz = Math.cos(h), room = c.spec && c.spec.len > 8 ? 9 : 6;
    for (const o of ctx.traffic.cars) {
        if (o === c || o.speed >= 1) continue;
        const dx = o.x - w.x, dz = o.z - w.z;
        if (Math.abs(dx * fx + dz * fz) < room && Math.abs(-dx * fz + dz * fx) < 2.1) return false;
    }
    return true;
}
/** +1 / −1: which way round the circle keeps the island on the driver's left, from point a. */
function ringSign(cx, cz, a, R) {
    const t = Math.atan2(a.z - cz, a.x - cx);
    const tx = -Math.sin(t), tz = Math.cos(t);         // tangent for increasing angle
    const toC = { x: cx - a.x, z: cz - a.z };
    const right = { x: -tz, z: tx };                    // the driver's right for heading (tx, tz)
    return toC.x * right.x + toC.z * right.z < 0 ? 1 : -1;
}
function lineMeet(a, ha, b, hb) {
    const ax = Math.sin(ha), az = Math.cos(ha), bx = Math.sin(hb), bz = Math.cos(hb);
    const den = ax * bz - az * bx;
    if (Math.abs(den) < 1e-3) return null;
    const t = ((b.x - a.x) * bz - (b.z - a.z) * bx) / den;
    return { x: a.x + ax * t, z: a.z + az * t };
}

function turning(dt, c, T) {
    const tr = T.turn;
    const v = turnV(T, tr.node, tr.to);
    // still give way to whoever's right in front
    const ahead = gapTurn(c);
    let want = ahead < 9 ? 0 : v;
    // (held up half-way: before moving on, the same look for the through traffic as at the line)
    if (want && c.speed < 1 && tr.u > 1 && flowMeets(tr.pts, tr.len, -tr.u, c.speed, v, 3)) want = 0;
    c.speed += Math.max(-9 * dt, Math.min(3 * dt, want - c.speed));
    tr.u += c.speed * dt;
    T.stuck = c.speed < 0.2 ? T.stuck + dt : 0;      // (a driver who can't get on half-way through a crossing is stuck too: tendDrivers)
    if (tr.u >= tr.len) {
        const nst = PL.STREETS[tr.to.street];
        T.street = tr.to.street; T.dir = tr.to.dir; T.mode = "drive"; T.turn = null;
        c.free = false; c.dir = T.dir;
        c.s = nst.base + tr.exitAlong; c.d = c.dTarget = laneD(T.dir);
        T.node = nodeAhead(nst, tr.exitAlong, T.dir);
        return;
    }
    // walk the polyline
    let u = tr.u, i = 1;
    for (; i < tr.pts.length; i++) {
        const sl = Math.hypot(tr.pts[i].x - tr.pts[i - 1].x, tr.pts[i].z - tr.pts[i - 1].z);
        if (u <= sl) break;
        u -= sl;
    }
    i = Math.min(i, tr.pts.length - 1);
    const p0 = tr.pts[i - 1], p1 = tr.pts[i];
    const sl = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1, t = Math.min(1, u / sl);
    toWorld(p0.x + (p1.x - p0.x) * t, p0.z + (p1.z - p0.z) * t, c);
    const hw = wH(Math.atan2(p1.x - p0.x, p1.z - p0.z));
    let dh = hw - c.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    c.h += dh * Math.min(1, dt * 8);
}
/** What stands in a turning driver's way: another car ON the way it's going (the rest of its curve + a car's length down the
 *  street it comes out on), not whoever is in front of its nose for a moment — that was the car waiting at the next line, for the
 *  box to be free: the two of them waited for each other, and the avenue filled up behind them (ci/reds2). Her: a cone, as ever. */
const _gt = {};
function gapTurn(c) {
    const tr = c.data.town.turn, near = [];
    for (const o of ctx.traffic.cars) {
        if (o === c || o.hit || o.data && o.data.flowCar && o.speed > 2) continue;      // (the through traffic: it chose its moment)
        if (Math.abs(o.x - c.x) < 14 && Math.abs(o.z - c.z) < 14) near.push(o);
    }
    let g = 1e9;
    const fx = Math.sin(c.h), fz = Math.cos(c.h), P = tr.pts, last = P.length - 1;
    if (near.length) for (let f = 1.5; f < 12 && g > 1e8; f += 1.5) {
        let r = tr.u + f, i = 1;
        for (; i < last; i++) { const sl = Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (r <= sl) break; r -= sl; }
        const p0 = P[i - 1], p1 = P[i], q = r / (Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1);      // (past the end: straight on)
        toWorld(p0.x + (p1.x - p0.x) * q, p0.z + (p1.z - p0.z) * q, _gt);
        for (const o of near) {
            if ((o.x - c.x) * fx + (o.z - c.z) * fz < 0) continue;                      // (behind it)
            if (Math.hypot(o.x - _gt.x, o.z - _gt.z) < 2.3) { g = f; break; }
        }
    }
    const car = ctx.car, dx = car.pos.x - c.x, dz = car.pos.z - c.z, f = dx * fx + dz * fz;
    if (!(ctx.foot && ctx.foot.active) && f > 0 && f < 12 && Math.abs(-dx * fz + dz * fx) < 2.4) g = Math.min(g, f);
    return g;
}

/** A free spot on the grid for a new driver, at least `minD` m from Lulu: {street, along, dir}.
 *  unseen: only where the camera can't see it pop in (behind a block, or > 260 m off). */
export function randomSpot(minD = 60, kind = "town_van", unseen = false) {
    const car = ctx.car, cam = ctx.camera.position;
    if (unseen) toLocal(cam.x, cam.z, _cl);
    const R = routeOf(kind), pool = R ? PL.STREETS.filter(s => R.has(s.id)) : PL.STREETS;
    for (let k = 0; k < 40; k++) {
        const st = pool[Math.floor(C.rnd() * pool.length)];
        if (st.cross.length < 2) continue;
        const seg = Math.floor(C.rnd() * (st.cross.length - 1));
        const a0 = st.cross[seg].a, a1 = st.cross[seg + 1].a;
        // (short of the stop line at both ends: Ocean Pkwy's lies 22 m from the middle, and a driver put down past it stood there for good, the city bus behind)
        const r0 = Math.max(16, ((st.cross[seg].node || {}).r || 0) + 5), r1 = Math.max(16, ((st.cross[seg + 1].node || {}).r || 0) + 5);
        if (a1 - a0 < r0 + r1 + 2) continue;
        const along = a0 + r0 + C.rnd() * (a1 - a0 - r0 - r1);
        const dir = C.rnd() < 0.5 ? 1 : -1;
        if (blocked(st.id, 1, st.cross[seg].node) && dir > 0) continue;
        if (blocked(st.id, -1, st.cross[seg + 1].node) && dir < 0) continue;
        if (keptOut(st.id, 1, st.cross[seg].node)) continue;
        if (doubleParked(st.id, dir, st.cross[dir > 0 ? seg : seg + 1].node)) continue;
        const p = streetPoint(st, along, laneD(dir), _p);
        const w = toWorld(p.x, p.z, _nw), wx = w.x, wz = w.z;
        if (Math.hypot(wx - car.pos.x, wz - car.pos.z) < minD) continue;
        if (unseen && Math.hypot(wx - cam.x, wz - cam.z) < 260 && !sightBlocked(_cl.x, _cl.z, p.x, p.z)) continue;
        if (ctx.traffic.cars.some(o => Math.hypot(o.x - wx, o.z - wz) < (kind === "town_bus" ? 16 : 11))) continue;
        return { street: st.id, along, dir };
    }
    return null;
}

/** Keep the town busy: respawn wrecked / stuck drivers somewhere out of the way. */
/** 🌍 Remove the town's own drivers of kinds `which(kind)` once they're more than `far` m from her (not hazards / another feature's). */
export function dropOwnDrivers(which, far = 60) {
    const car = ctx.car;
    for (let i = C.cars.length - 1; i >= 0; i--) {
        const c = C.cars[i], T = c.data.town;
        if (!T || T.hazard || T.own || !which(c.kind)) continue;
        if (Math.hypot(c.x - car.pos.x, c.z - car.pos.z) < far || c === ctx.car) continue;
        if (C.patrol === c) C.patrol = null;
        ctx.traffic.remove(c); C.cars.splice(i, 1);
    }
}
export function tendDrivers(dt, want) {
    const car = ctx.car;
    for (let i = C.cars.length - 1; i >= 0; i--) {
        const c = C.cars[i], T = c.data.town;
        if (!ctx.traffic.cars.includes(c)) { C.cars.splice(i, 1); if (C.patrol === c) C.patrol = null; continue; }
        if (T.hazard || T.own) continue;      // (own: another feature's driver, ctx.town.addDriver — never respawned here)
        const far = Math.hypot(c.x - car.pos.x, c.z - car.pos.z) > 70;
        const gone = (c.hit && c.hitT > 7) || (T.stuck > 25 && far) || (c.data.streetsJack && false);
        if (gone && far) {
            const sp = randomSpot(70, c.kind, true);
            if (!sp) continue;
            ctx.traffic.remove(c);
            C.cars.splice(i, 1);
            if (C.patrol === c) C.patrol = null;
            spawnDriver(c.kind === "cop" ? "cop" : c.kind, sp.street, sp.along, sp.dir, { speed: 4 });
        }
    }
    for (const [kind, n] of Object.entries(want)) {
        const have = C.cars.filter(c => c.kind === kind && !c.data.town.hazard && !c.data.town.own).length;
        if (have < n) { const sp = randomSpot(70, kind, true); if (sp) spawnDriver(kind, sp.street, sp.along, sp.dir, { speed: 5 }); }
    }
}

export { THREE };
