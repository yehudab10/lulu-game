// features/farm/herd.js — 🐐 THE HERD. The same animals in the same places for every player, with nothing sent:
// each animal's spot is a pure function of the SHARED clock (the relay's world clock online, the party's in a 🎉 party,
// her own game clock offline) and a fixed seed — MULTIPLAYER.md way (a). On top of that plan each screen adds what the
// players near it cause (she runs → the hens scatter; a handful of feed → they crowd her; she stands by a goat → it
// starts on her sleeve), from positions every screen already has (her own, and the other players it draws).
// At night (the sky's clock, shared too) they walk to the barn and sleep in their stalls; hens + the cat go in for rain.
// All in the farm's own metres (model-local): the animals hang off the place's model.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { YARDS, POND, STALLS, ZOO } from "./data.js";
import { HERD, BEHAVE, OBST, TOPS, PERCH, WAY, FOCUS } from "./herd-data.js";
import { make } from "./animals.js";

const SEED = 0x4b554745;   // "KUGE"
const h01 = (a, b) => { let h = Math.imul((a | 0) ^ 0x2545F491, 0x9E3779B1) ^ Math.imul((b | 0) + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const STALL = Object.fromEntries(STALLS.map(([x, z, id]) => [id, [x, z]]));

/** The shared clock, in seconds. */
export function herdClock() {
    try {
        if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000;
        if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) return ctx.party.clock() / 1000;
    } catch (e) { /* her own clock */ }
    return ctx.time || 0;
}

// ── the plan: where animal i is at shared time T (pure) ──────────────────────────────────────────────────────────
function pushOut(p, list, pad) {
    for (const [ox, oz, r] of list || []) {
        const dx = p.x - ox, dz = p.z - oz, d = Math.hypot(dx, dz), rr = r + pad;
        if (d < rr) { const k = d > 0.01 ? rr / d : 1; p.x = ox + (d > 0.01 ? dx * k : rr); p.z = oz + dz * k; }
    }
    return p;
}
function clampYard(p, Y, pad) { p.x = Math.max(Y.x0 + pad, Math.min(Y.x1 - pad, p.x)); p.z = Math.max(Y.z0 + pad, Math.min(Y.z1 - pad, p.z)); return p; }
/** Stop number n of animal a: { x, z, y } (seeded; every 5 stops it picks a new corner of its yard to hang about in). */
function stopOf(a, n, out) {
    const B = a.B, k = a.k;
    out.y = 0; out.top = false;
    if (a.def.yard === "pond") {
        const ang = h01(SEED + k * 31 + 1, n) * 6.283, rr = Math.sqrt(h01(SEED + k * 31 + 2, n)) * 0.72;
        out.x = POND.x + Math.sin(ang) * POND.rx * rr; out.z = POND.z + Math.cos(ang) * POND.rz * rr; out.y = 0.02;
        return out;
    }
    if (a.def.yard === "bank") {
        const ang = -1.25 + h01(SEED + k * 31 + 1, n) * 2.3, rr = 1.9 + h01(SEED + k * 31 + 2, n) * 2.2;
        out.x = POND.x + Math.sin(ang) * (POND.rx + rr); out.z = POND.z + Math.cos(ang) * (POND.rz + rr);
        return out;
    }
    if (B.perch) { const P = PERCH[Math.floor(h01(SEED + k * 31 + 1, n) * (PERCH.length - 1)) % (PERCH.length - 1)]; out.x = P[0]; out.z = P[1]; out.y = P[2]; return out; }
    const Y = YARDS[a.def.yard], m = Math.floor(n / 5), pad = B.r + 0.7;
    if (B.climbs && h01(SEED + k * 31 + 5, n) < B.climbs) {
        const T = TOPS[Math.floor(h01(SEED + k * 31 + 6, n) * TOPS.length) % TOPS.length];
        out.x = T[0]; out.z = T[1]; out.y = T[2]; out.top = true;
        return out;
    }
    let cx = Y.x0 + pad + h01(SEED + k * 31 + 3, m) * (Y.x1 - Y.x0 - 2 * pad), cz = Y.z0 + pad + h01(SEED + k * 31 + 4, m) * (Y.z1 - Y.z0 - 2 * pad);
    // (company: most of the time they're where she stands and looks — by the gate, round the feeder)
    const F = FOCUS[a.def.yard];
    if (F && h01(SEED + k * 31 + 8, m) < 0.8) { const fa = h01(SEED + k * 31 + 3, m) * 6.283, fr = Math.sqrt(h01(SEED + k * 31 + 4, m)) * F[2]; cx = F[0] + Math.cos(fa) * fr; cz = F[1] + Math.sin(fa) * fr; }
    const ja = h01(SEED + k * 31 + 1, n) * 6.283, jr = Math.sqrt(h01(SEED + k * 31 + 2, n)) * B.step;
    out.x = cx + Math.cos(ja) * jr; out.z = cz + Math.sin(ja) * jr;
    clampYard(out, Y, pad); pushOut(out, OBST[a.def.yard], B.r + 0.25); clampYard(out, Y, pad);
    return out;
}
const _a = {}, _b = {};
/** Where the plan has animal a at shared time T: writes out { x, z, y, h, moving, pose }. */
export function planAt(a, T, out = {}) {
    if (a.def.follows && a.leader) {       // (a chick trails its mother, a beat behind, a step to the side)
        planAt(a.leader, T - 0.9 - a.trail * 0.7, out);
        const s = a.trail % 2 ? 1 : -1;
        out.x += Math.cos(out.h) * 0.35 * s - Math.sin(out.h) * (0.45 + a.trail * 0.3); out.z += -Math.sin(out.h) * 0.35 * s - Math.cos(out.h) * (0.45 + a.trail * 0.3);
        { const Y = YARDS[a.def.yard]; if (Y) clampYard(out, Y, a.B.r + 0.3); }
        out.pose = out.moving ? "walk" : a.B.idles[Math.floor(h01(SEED + a.k * 7, Math.floor(T / 3)) * a.B.idles.length) % a.B.idles.length];
        return out;
    }
    const L = a.period, u = (T + a.phase) / L, n = Math.floor(u), f = u - n;
    const A = stopOf(a, n, _a), B = stopOf(a, n + 1, _b);
    const dist = Math.hypot(B.x - A.x, B.z - A.z);
    const tr = Math.min(0.72, Math.max(0.05, dist / (a.B.speed * L)));       // the part of this stop spent walking there
    out.h = dist > 0.05 ? Math.atan2(B.x - A.x, B.z - A.z) : a.phase;
    if (f < tr && dist > 0.05) {
        const q = f / tr, e = smooth(q);
        out.x = A.x + (B.x - A.x) * e; out.z = A.z + (B.z - A.z) * e;
        // (up onto / down off a rock: a hop over the last / first third of the walk)
        const ya = A.y, yb = B.y;
        if (ya === yb) out.y = ya;
        else { const w = yb > ya ? smooth((q - 0.68) / 0.32) : smooth(q / 0.32); out.y = ya + (yb - ya) * w + Math.sin(w * Math.PI) * 0.35; }
        out.moving = true; out.pose = a.B.water ? "swim" : "walk";
    } else {
        out.x = B.x; out.z = B.z; out.y = B.y;
        out.h += (h01(SEED + a.k * 13 + 9, n) - 0.5) * 1.6;                  // (it turns a little once it's there)
        out.moving = false;
        out.pose = B.top ? "look" : a.B.idles[Math.floor(h01(SEED + a.k * 13 + 7, n) * a.B.idles.length) % a.B.idles.length];
    }
    return out;
}

// ── a live herd (one per copy of the farm she's near) ────────────────────────────────────────────────────────────
function sleepSpot(a) {
    if (a.def.yard === "pond") { const ang = 2.2 + a.k * 0.55; return [POND.x + Math.sin(ang) * (POND.rx - 0.9), POND.z + Math.cos(ang) * (POND.rz - 0.9), 0.02]; }
    if (a.def.yard === "bank") return [POND.x - POND.rx - 1.8, POND.z - 2.6, 0];
    if (a.B.perch) return PERCH[PERCH.length - 1];
    if (YARDS[a.def.yard] && YARDS[a.def.yard].inside) { const Y = YARDS[a.def.yard]; return [Y.x0 + 0.8 + h01(SEED + a.k, 77) * (Y.x1 - Y.x0 - 1.6), Y.z0 + 0.8 + h01(SEED + a.k, 78) * (Y.z1 - Y.z0 - 1.6), 0]; }
    if (YARDS[a.def.yard] && YARDS[a.def.yard].small) { const Y = YARDS[a.def.yard]; return [(Y.x0 + Y.x1) / 2 - 0.9 + (a.k % 3) * 0.9, Y.z0 + 2.3 + (a.k % 2) * 0.5, 0]; }      // (a neighbour's: in front of its hutch)
    if (a.def.yard === "pen") return [YARDS.pen.x1 - 6.2 + (a.k % 4) * 0.8, YARDS.pen.z0 + 5.6 + (a.k % 2) * 0.7, 0];     // (her own: by their hutch)
    const st = STALL[a.def.stall] || [0, -12], sg = Math.sign(st[0]) || 1;
    return [st[0] + sg * (h01(SEED + a.k, 77) * 1.6 - 0.2), st[1] + (h01(SEED + a.k, 78) - 0.5) * 3.0, 0];
}
/** Make the herd: every animal's seeded habits (the same on every screen). `low` = the LOW graphics level (fewer drawn). */
export function makeHerd(parent, { low = false, tier = "medium", defs = HERD, k0 = 0, name = "FarmHerd" } = {}) {
    const group = new THREE.Group(); group.name = name;
    parent.add(group);
    const list = defs.map((def, i) => {
        const k = k0 + i;
        const B = def.calf ? Object.assign({}, BEHAVE.cow, { r: 0.75, step: 1.4, tall: 1.1, speed: 0.8 }) : BEHAVE[def.species];
        const a = { def, k, B, period: B.period[0] + h01(SEED + k, 1) * (B.period[1] - B.period[0]), phase: h01(SEED + k, 2) * 1000,
            cur: { x: 0, z: 0, y: 0, h: 0 }, plan: {}, off: { x: 0, z: 0 }, speed: 0, way: null, inside: false, shy: h01(SEED + k, 3) * 0.16,
            fright: 0, petT: 0, eatT: 0, nibT: 0, nibCd: 0, still: 0, said: -99, view: null, sleep: null, trail: 0, leader: null, placed: false };
        a.sleep = sleepSpot(a);
        return a;
    });
    let trail = 0;
    for (const a of list) if (a.def.follows) { a.leader = list.find(b => b.def.id === a.def.follows) || null; a.trail = trail++; }
    for (const a of list) {
        if (low && (a.def.species === "chick" || ["pinky", "bubbeleh", "mandel", "kreplach", "blintz", "tante"].includes(a.def.id))) continue;
        // (the budget: a bird is built one detail level under the game's — it's a hand's width on screen; on MEDIUM / HIGH an
        //  animal near the camera casts a real shadow, so the kit's blob shadow is only for LOW)
        const small = a.B.r < 0.5, t = low ? "low" : small ? (tier === "high" ? "medium" : "low") : tier;
        a.view = make(a.def.species, { look: a.def.look, scale: a.def.big ? 1.18 : a.def.calf ? 0.5 : a.def.kid ? 0.6 : 1, sit: a.def.species === "cat" ? "sit" : null, tier: t, shadow: low });
        a.far = small ? 62 : a.B.r < 1 ? 96 : 200;          // (how far off it's still drawn: a hen can't be seen from the road)
        a.view.group.userData.farmAnimal = a.def.id;
        group.add(a.view.group);
    }
    return { group, list, night: false, rain: false, t: 0, low };
}
export function disposeHerd(H) {
    if (!H) return;
    for (const a of H.list) if (a.view) a.view.dispose();
    H.group.removeFromParent();
}

/** Does this animal belong inside right now? (night — each one a little earlier / later than the next — or rain) */
function wantsIn(H, a) {
    if (H.force) return H.force === "in";            // (tests: the shared sky may be at any hour)
    const n = (ctx.atmos && ctx.atmos.night) || 0;
    const night = a.inside ? n > 0.42 - a.shy : n > 0.6 + a.shy;
    return night || (!!a.B.shelter && H.rain);
}
function wayFor(a, toBarn) {
    if (YARDS[a.def.yard] && YARDS[a.def.yard].inside) return toBarn ? [[a.sleep[0], a.sleep[1], 0]] : null;      // (it lives in the barn: it just lies down)
    const sl = a.sleep, w = WAY[a.def.yard === "fence" ? "fence" : a.def.yard];
    if (!w) return toBarn ? [[sl[0], sl[1], sl[2]]] : null;            // (ducks, the goose: straight to the bank and back)
    const st = STALL[a.def.stall], pts = w.map(p => [p[0], p[1], 0]);
    if (toBarn) {
        if (st && !a.B.perch) pts.push([0, st[1] + 1.2, 0], [Math.sign(st[0]) * 3.9, st[1] + 1.2, 0]);
        else pts.push([0, -20, 0]);
        pts.push([sl[0], sl[1], sl[2]]);
        return pts;
    }
    const back = pts.reverse();
    if (st && !a.B.perch) back.unshift([Math.sign(st[0]) * 3.9, st[1] + 1.2, 0], [0, st[1] + 1.2, 0]);
    return back;
}

const _p = {};
/**
 * One frame. `players`: [{ x, z, speed, foot, feed, me }] in the farm's metres (her + the other players this screen
 * draws). → nothing; each animal's `cur` (x, z, y, h) + pose are current, its view placed.
 */
export function tickHerd(H, dt, players, eye = null) {
    const T = herdClock();
    H.t += dt;
    H.rain = !!(ctx.atmos && ctx.atmos.weather === "rain" && (ctx.atmos.wet || 0) > 0.25);
    for (const a of H.list) {
        const B = a.B, c = a.cur;
        const P = planAt(a, T, a.plan);
        // in or out? (a change starts the walk between the yard and the barn; arriving mid-night she finds them asleep)
        const want = wantsIn(H, a);
        if (!a.placed) { a.inside = want; a.way = null; }
        else if (want !== a.inside) { a.inside = want; a.way = wayFor(a, want); a.wi = 0; }
        let tx, tz, ty, pose, th = P.h;
        if (a.way) {
            const w = a.way[a.wi]; tx = w[0]; tz = w[1]; ty = w[2] || 0; pose = "walk";
            if (Math.hypot(tx - c.x, tz - c.z) < 0.35) { a.wi++; if (a.wi >= a.way.length) a.way = null; }
        } else if (a.inside) { tx = a.sleep[0]; tz = a.sleep[1]; ty = a.sleep[2] || 0; pose = B.water ? "idle" : "sleep"; th = a.phase; }
        else { tx = P.x; tz = P.z; ty = P.y; pose = P.pose; }
        // what the players near it make it do (only out in the yard, awake)
        let face = null, fast = false;
        if (!a.inside && !a.way) {
            const Y = YARDS[a.def.yard];
            let ox = 0, oz = 0, drawn = false;
            for (const p of players) {
                const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz);
                if (B.scatter && p.speed > ZOO.scatterSpeed && d < ZOO.scatterReach) { a.fright = 1.3; a.fx = dx / (d || 1); a.fz = dz / (d || 1); }
                if (p.feed && d < ZOO.feedReach && !B.perch && !B.water) {
                    // toward her, as near as its fence lets it
                    const g = { x: p.x + dx / (d || 1) * (B.r + 0.75), z: p.z + dz / (d || 1) * (B.r + 0.75) };
                    if (Y) clampYard(g, Y, B.r + 0.35);
                    ox = g.x - tx; oz = g.z - tz; drawn = true; face = p;
                    if (Math.hypot(g.x - c.x, g.z - c.z) < 0.8) { pose = B.scatter ? "peck" : "eat"; a.eatT = 0.4; }
                }
                // (a neighbour's small pen: whoever walks up to the rail is the day's event — they come over to look)
                if (Y && Y.small && !drawn && p.foot && p.speed < 2.2 && d < 5.2 && d > B.r + 0.9) {
                    const g = { x: p.x + dx / (d || 1) * (B.r + 0.8 + (a.k % 3) * 0.45), z: p.z + dz / (d || 1) * (B.r + 0.8 + (a.k % 3) * 0.45) };
                    clampYard(g, Y, B.r + 0.3);
                    ox = g.x - tx; oz = g.z - tz; face = p;
                    if (B.scatter && Math.hypot(g.x - c.x, g.z - c.z) < 0.5 && ((a.k + Math.floor(T / 2.5)) % 3)) pose = "peck";
                }
                if (p.me) {
                    if (B.nibbles && p.foot && d < B.r + 1.15 && p.speed < 0.4) { a.still += dt; if (a.still > ZOO.nibbleSecs && a.nibCd <= 0) { a.nibT = 3.2; a.nibCd = 26; a.still = 0; a.nib = true; } }
                    else if (B.nibbles) a.still = 0;
                    if ((a.petT > 0 || a.nibT > 0) && d < 4) face = p;
                }
            }
            if (a.fright > 0) { a.fright -= dt; ox += a.fx * 3.6; oz += a.fz * 3.6; fast = true; }
            const k = Math.min(1, dt * (drawn || a.fright > 0 ? 3.5 : 0.9));
            a.off.x += (ox - a.off.x) * k; a.off.z += (oz - a.off.z) * k;
            tx += a.off.x; tz += a.off.z;
            if (Y) { _p.x = tx; _p.z = tz; clampYard(_p, Y, B.r + 0.3); if (!(P.y > 0.3 && !drawn)) pushOut(_p, OBST[a.def.yard], B.r + 0.15); tx = _p.x; tz = _p.z; }
            if (a.petT > 0) { a.petT -= dt; pose = "happy"; tx = c.x; tz = c.z; ty = c.y; }
            else if (a.nibT > 0) { a.nibT -= dt; pose = "nibble"; tx = c.x; tz = c.z; ty = c.y; }
            if (a.nibCd > 0) a.nibCd -= dt;
        } else { a.off.x = a.off.z = 0; a.fright = 0; }
        // it goes there on its own legs (never a jump), at its own pace — faster when it has a reason
        if (!a.placed) { c.x = tx; c.z = tz; c.y = ty; c.h = th; a.placed = true; }
        const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
        const vmax = B.speed * (fast ? 4.2 : a.way ? 1.9 : d > 2.5 ? 2.6 : 1.5) + 0.2;
        const step = Math.min(d, vmax * dt);
        if (d > 0.02) { c.x += dx / d * step; c.z += dz / d * step; }
        a.speed = dt > 0 ? step / dt : 0;
        c.y += (ty - c.y) * Math.min(1, dt * 7);
        const moving = a.speed > 0.12;
        let wantH = moving ? Math.atan2(dx, dz) : th;
        if (!moving && face) wantH = Math.atan2(face.x - c.x, face.z - c.z);
        let dh = wantH - c.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
        c.h += dh * Math.min(1, dt * (moving ? 7 : 3));
        a.pose = moving ? (fast ? (B.scatter ? "flap" : "run") : B.water && !a.way ? "swim" : "walk") : pose;
        if (a.view) {
            const g = a.view.group, far = eye ? Math.hypot(c.x - eye.x, c.z - eye.z) : 0, show = far < a.far && !(ctx.animals && ctx.animals.gone(a.def.id));      // (it's out: features/animals)
            if (g.visible !== show) g.visible = show;
            if (!show) continue;
            g.position.set(c.x, c.y, c.z); g.rotation.y = c.h;
            const m = a.view.animal && a.view.animal.mesh;
            if (m) m.castShadow = !H.low && far < 42;
            const blob = a.view.animal && a.view.animal.blob;
            if (blob) blob.visible = far < 30;
            a.view.pose(a.pose);
            // (heads follow her when she's close — and whoever it's eating from / being petted by)
            const lk = face || (players[0] && !a.inside && Math.hypot(c.x - players[0].x, c.z - players[0].z) < 5 ? players[0] : null);
            if (lk && lk !== a.lk) a.view.lookAt(lk.wx != null ? lk.wx : null, 1.3, lk.wz);
            else if (!lk && a.lk) a.view.lookAt(null);
            a.lk = lk;
            a.view.wag(a.petT > 0 ? 1 : 0);
            a.view.update(dt, a.speed);
        }
    }
}
/** The animal nearest (x, z) within `reach` (+ its own size) that's awake and out — for the ✋. */
export function nearestAnimal(H, x, z, reach) {
    let best = null, bd = 1e9;
    for (const a of H.list) {
        if (a.B.water && !a.inside) continue;                    // (the ducks are out on the water)
        const d = Math.hypot(a.cur.x - x, a.cur.z - z) - a.B.r;
        if (d < reach && d < bd) { bd = d; best = a; }
    }
    return best;
}
