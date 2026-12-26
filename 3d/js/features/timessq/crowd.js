// features/timessq/crowd.js — 🧍🧍🧍 THE PEOPLE. Packed: tourists who stop dead to look up, phones in the air, pairs who talk, a group behind a flag,
// the walkers who live here and don't look up. Every place + pose is a pure function of the world's clock and a seed, so friends see the same
// people (0 messages). Three figures by how near: homes' jointed one, its thin copy, the 70-triangle one (refreshed every few frames); whoever is
// behind the camera isn't drawn. New Year's Eve fills the plaza (ball.js sets the mood). Umbrellas in the rain, lit phones at night.
// THE STREETS: people cross where flow.js leaves them a gap, in waves (`crosser`), and wait at the kerb between. Nobody is ever run over: whoever a car
// comes close to jumps aside (`dodge`), drawn where the car isn't. CROWD.extra = figures another file places this frame (traffic.js: on the bus, on the pedicabs).
//   TUNE = the numbers · CROWD = { mood, shout, stats }
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { crowd } from "../wallst/kit.js";
import { LodCrowd } from "../homes/rig.js";
import { FAR } from "../homes/skinrig.js";
import { TOPS, BOTTOMS, HAIRS, SHEITELS } from "../homes/data.js";
import { sayAt } from "../world/places.js";
import { addPiece, secs, night, T } from "./state.js";
import { on, SEGS, plazaX, islandX, onPlaza, PLAZA, ISLAND, STEPS, TOWER, ELBOW, aveX, SEC, BX } from "./layout.js";
import { meet } from "./screens.js";
import { L } from "./data.js";
import { sfx } from "./sfx.js";
import { CYCLE, CROSSINGS } from "./flow.js";
import { taken } from "./steps.js";

export const TUNE = {
    //        stand  eve  walk  near figures  thin figures  how near each (m)
    low: { stand: 110, eve: 170, walk: 24, cross: 42, near: 2, mid: 14, d: [4, 17], slow: 4, cell: 0.13 },
    medium: { stand: 150, eve: 240, walk: 44, cross: 88, near: 6, mid: 20, d: [8, 24], slow: 3, cell: 0.085 },
    high: { stand: 190, eve: 330, walk: 64, cross: 124, near: 16, mid: 44, d: [14, 38], slow: 2, cell: 0.05 },
};
/** How full by the hour of the sky's day (it never sleeps, it only sits down). */
export const FULL = h => (h < 2 ? 0.85 : h < 5 ? 0.4 : h < 8 ? 0.4 + (h - 5) * 0.12 : h < 11 ? 0.76 + (h - 8) * 0.08 : 1);
export const CROWD = { mood: "", shout: null, extra: [], cross: [], push: null, stand: [], standing: 0, dodged: 0, stats: { drawn: 0, near: 0, mid: 0, far: 0 } };

const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const C3 = h => new THREE.Color(h), pickOf = (a, r) => a[Math.floor(r * a.length) % a.length];
const COATS = ["#1B5E20", "#B71C1C", "#0D47A1", "#4A148C", "#E65100", "#263238", "#F9A825", "#AD1457", "#00695C", "#5D4037"];
function person(i) { const w = rnd(i + 0.1) < 0.5; return { i, look: w ? "woman" : "man", cols: { top: C3(pickOf(rnd(i + 0.2) < 0.45 ? COATS : TOPS, rnd(i + 0.3))), bot: C3(pickOf(BOTTOMS, rnd(i + 0.4))), hair: C3(pickOf(w ? SHEITELS : HAIRS, rnd(i + 0.5))) }, s: 0.93 + rnd(i + 0.6) * 0.14, ph: rnd(i + 0.7) * 100, dx: 0, dz: 0 }; }

/** The standing places on the plaza + the island (nearest the middle first is NOT wanted: they come in their seeded order). cols = what stands there. */
function spots(cols, n) {
    const out = [], ok = (x, z, r) => !cols.some(([cx, cz, cr]) => Math.hypot(cx - x, cz - z) < cr + 0.45) && !out.some(o => Math.hypot(o.x - x, o.z - z) < r);
    const steps = (x, z) => Math.abs(x - STEPS.x) < STEPS.w / 2 + 1 && z < STEPS.z0 + STEPS.n * STEPS.run + 1.5;
    for (let k = 0; out.length < n && k < n * 14; k++) {
        const isl = rnd(k + 0.05) < 0.1, z = isl ? ISLAND.z0 + 5 + rnd(k + 0.15) * 34 : PLAZA.z0 + 3 + rnd(k + 0.15) * 86, [a, b] = isl ? islandX(z) : plazaX(z);
        const x = a + 1.8 + rnd(k + 0.25) * (b - a - 3.6); if (!onPlaza(x, z, 1.7) || steps(x, z)) continue;
        const r = rnd(k + 0.35), kind = r < 0.4 ? "look" : r < 0.62 ? "photo" : r < 0.74 ? "selfie" : "chat";
        if (!ok(x, z, 0.95)) continue;
        const p = Object.assign(person(1000 + k), { x, z, kind, h: rnd(k + 0.45) * 6.283 }); out.push(p);
        if (kind === "chat") { const x2 = x + Math.sin(p.h) * 1.05, z2 = z + Math.cos(p.h) * 1.05; if (onPlaza(x2, z2, 1.5) && ok(x2, z2, 0.8)) out.push(Object.assign(person(5000 + k), { x: x2, z: z2, kind, h: p.h + Math.PI })); else p.kind = "look"; }
    }
    // (on the steps: they sit, looking up the square)
    return out;
}
/** Lines people walk: [[x, z] …], how many metres. */
function lanes() {
    const line = (pts, w = 1) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); return { pts, at: L, len: L[L.length - 1], w }; }, out = [];
    for (const b of [1.7, 3.3, 4.7]) out.push(line([on("westS", 3, b), meet({ s: "westS" }, { s: "westN" }, b), on("westN", 92, b)], 3));
    for (const b of [1.7, 3.2, 4.5]) out.push(line([on("eastS", 3, b), meet({ s: "eastS" }, { s: "eastN" }, b), on("eastN", 108, b)], 3));
    const xz = (x, z) => ({ x, z });
    // (Canal St's pavement, in three pieces: across the two roads people go with the crossers)
    const a0 = aveX(208.4), cw = 7.2 * SEC, cb = 7.2; out.push(line([xz(-172, 208.4), xz(a0 - cw, 208.4)], 0.8), line([xz(a0 + cw, 208.4), xz(BX - cb, 208.4)], 1.6), line([xz(BX + cb, 208.4), xz(-32, 208.4)], 1));
    out.push(line([xz(plazaX(212)[0] + 2.6, 212), xz(plazaX(292)[0] + 2.6, 292)], 1.5), line([xz(-88.2, 212), xz(-88.2, 296)], 1.5), line([xz(-71.6, 366), xz(-71.6, 396)], 0.4));
    return out;
}
const at = (l, d, o) => { let i = 1; while (i < l.at.length - 1 && d > l.at[i]) i++; const a = l.pts[i - 1], b = l.pts[i], k = (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1]); o.x = a.x + (b.x - a.x) * k; o.z = a.z + (b.z - a.z) * k; o.h = Math.atan2(b.x - a.x, b.z - a.z); return o; };
const _o = {};
/** Walker w at t: up and down her lane, stopping dead now and then to look up → { x, z, h, walk, up }. Pure. */
export function walkerAt(w, t) {
    const WALK = w.tour ? 9 : 26, STOP = w.tour ? 4.5 : w.ph % 7 < 2 ? 3 : 0, P = WALK + STOP, tt = t + w.ph * 3, n = Math.floor(tt / P), r = tt - n * P, d = w.v * (n * WALK + Math.min(r, WALK)), span = w.lane.len * 2, m = ((d % span) + span) % span, back = m > w.lane.len;
    at(w.lane, back ? span - m : m, _o); const nx = Math.cos(_o.h), nz = -Math.sin(_o.h);
    return { x: _o.x + nx * w.off, z: _o.z + nz * w.off, h: _o.h + (back ? Math.PI : 0), walk: r < WALK ? 1 : 0, up: r >= WALK };
}

// (the costumes' beats — hustlers.js › SPOTS — are kept free of people who stand)
const BEATS = [[-98.6, 227.5], [-93.6, 252], [-111.5, 236], [-109.3, 250.5], [-98.4, 270.6], [-92.6, 277.4], [-88.6, 244.5], [-88.6, 257], [-96.2, 239.5], [-110.4, 243.5], [-95.4, 274], [-89.5, 250.7]].map(([x, z]) => [x, z, 1.5]).concat([[-104.5, 249.5, 2.1], [-105.8, 252.6, 1.2]]);      // (…and the star, and the way the lens looks at it)
const SHARE = [2, 3, 0, 2, 1, 3, 4, 2, 5, 3, 6];      // (which crossing the i-th one uses: most at the tip of the plaza)
/** Someone who crosses at c (flow.js › CROSSINGS) at time t: over on even turns, back on odd ones, waiting at the kerb between → { x, z, h, walk }. Pure. */
export function crosserAt(w, t) {
    const c = w.c, tt = t - c.win[0] - w.late, n = Math.floor(tt / CYCLE), r = tt - n * CYCLE, k = Math.min(1, r * w.v / c.len), odd = (((n + w.i) % 2) + 2) % 2, a = odd ? c.b : c.a, b = odd ? c.a : c.b;
    const ux = (b[0] - a[0]) / c.len, uz = (b[1] - a[1]) / c.len, wait = (odd ? w.wb : w.wa) * (k > 0 ? 0 : 1), over = k >= 1 ? 1 : 0, back = over ? Math.min(1, (r - c.len / w.v) / 2) * (odd ? w.wa : w.wb) : 0;
    const d = c.len * k + back - wait, side = w.off * (odd ? 1 : -1); return { x: a[0] + ux * d + uz * side, z: a[1] + uz * d - ux * side, h: Math.atan2(ux, uz) + (over && back >= (odd ? w.wa : w.wb) - 0.02 ? Math.PI : 0), walk: k < 1 || (over && back < (odd ? w.wa : w.wb) - 0.02) ? 1 : 0 };
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _m2 = new THREE.Matrix4();
const _ph = new THREE.Vector3();
const mat4 = (x, y, z, h, s, lean = 0) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(lean, h, 0, "YXZ")), _s.set(s, s, s));
function props(geo, mat, n, name) { const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }

addPiece("crowd", root => {
    try { ensureModels(["npcMan", "npcWoman"]); } catch (e) { /* the tick waits */ }
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", N = TUNE[tier] || TUNE.medium, g = new THREE.Group(); g.name = "TimesSqCrowd"; root.add(g);
    const stand = spots(T.P.cols.concat(BEATS), N.eve), LN = lanes(), W = LN.reduce((a, l) => a + l.w, 0), walk = [];
    // some sit on the red steps
    const sit = []; for (let k = 0; k < Math.round(N.stand * 0.2); k++) { const row = Math.floor(rnd(k + 0.77) * (STEPS.n - 1)) + 1, x = STEPS.x - STEPS.w / 2 + 1 + Math.floor(rnd(k + 0.88) * 20) * 0.88; if (taken(x, row) || sit.some(o => o.row === row && Math.abs(o.x - x) < 0.8)) continue; sit.push(Object.assign(person(8000 + k), { row, x, z: STEPS.z0 + row * STEPS.run + 0.42, y: (STEPS.n - row) * STEPS.rise - 0.02, kind: "sit", h: 0 })); }
    for (let i = 0; i < N.walk; i++) { let r = rnd(i + 0.31) * W, l = LN[0]; for (const q of LN) { r -= q.w; if (r <= 0) { l = q; break; } } const w = person(3000 + i); w.lane = l; w.tour = rnd(i + 0.41) < 0.55; w.v = w.tour ? 0.75 + rnd(i + 0.51) * 0.3 : 1.35 + rnd(i + 0.51) * 0.5; w.ph = rnd(i + 0.61) * 400; w.off = (rnd(i + 0.71) - 0.5) * 0.7; walk.push(w); }
    // the crossers: shared out over the crossings, some ahead, some who only noticed the light now
    const cross = []; for (let i = 0; i < N.cross; i++) { const c = CROSSINGS[SHARE[i % SHARE.length]], w = person(6000 + i); w.c = c; w.v = 1.35 + rnd(i + 0.33) * 0.55; w.late = rnd(i + 0.43) * Math.max(0, Math.min(9, c.win[1] - c.len / w.v - 2)); w.off = (rnd(i + 0.53) - 0.5) * (c.wide - 0.5); w.wa = rnd(i + 0.63) * 1.1; w.wb = rnd(i + 0.73) * 1.1; w.phone = rnd(i + 0.83) < 0.3; cross.push(w); }
    CROWD.cross = cross; CROWD.stand = stand;
    // the group behind the flag: one lane, one leader, eight who follow
    const flagL = LN[LN.length - 2], tour = []; for (let i = 0; i < (tier === "low" ? 6 : 9); i++) { const w = person(7000 + i); w.lane = flagL; w.tour = true; w.v = 0.7; w.ph = 40 - i * 0.55; w.off = i ? (i % 2 ? -0.45 : 0.45) : 0; w.lead = !i; if (i) w.cols.top = C3("#FFEB3B"); tour.push(w); }
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42).translate(0.36, 2.55, 0), new THREE.MeshStandardMaterial({ color: "#FF1744", side: THREE.DoubleSide, roughness: 0.8 })), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.7, 5).translate(0.05, 1.95, 0), new THREE.MeshStandardMaterial({ color: "#ECEFF1" }));
    flag.name = "TimesSqCrowd_flag"; pole.name = "TimesSqCrowd_pole"; g.add(flag, pole);
    let sets = null, frame = 0, lodT = 0; const lod = new LodCrowd(N.eve + N.walk + N.cross + 70); lod.im.name = "TimesSqCrowd_far"; g.add(lod.im);
    const ph = props(new THREE.BoxGeometry(0.085, 0.16, 0.014), new THREE.MeshBasicMaterial({ color: "#BFE8FF" }), 48, "TimesSqCrowd_phones"), um = props(new THREE.ConeGeometry(0.62, 0.26, 8, 1, true).translate(0, 2.13, 0), new THREE.MeshStandardMaterial({ color: "#ffffff", side: THREE.DoubleSide, roughness: 0.6 }), 90, "TimesSqCrowd_umbrellas");
    g.add(ph, um); const uc = ["#212121", "#C62828", "#1565C0", "#F9A825", "#212121", "#6A1B9A"].map(C3);
    const cam = new THREE.Vector3(), dir = new THREE.Vector3(), anchor = [0, 1, 2].map(() => { const o = new THREE.Object3D(); g.add(o); return o; });
    CROWD.sets = () => sets; const riders = new Map(); let yelp = 0; const W5 = [];
    let shoutAt = 0, chat = 6, nearest = [];
    const pose = (p, x, z, h, a, d, far) => {      // one person at one of the three details
        const S = CROWD.stats;
        if (far) { if (lodT === 0) lod.add(p, p.cols, mat4(x, a.y || 0.08, z, h, p.s * (a.sit ? 0.82 : 1), a.lean || 0)); return null; }
        const R = sets && (sets[p.look] || sets.man); if (!R) return null;
        const thin = d > N.d[0] || (p.thrift && tier === "low") || R.n >= N.near, i = R.add(p, p.cols, R.skinned ? thin : undefined); if (i < 0) return null;
        S.drawn++; const root4 = mat4(x, a.y || 0.08, z, h, p.s);
        if (R.skinned) { const hand = R.posePerson(i, root4, a); return hand; }
        R.pose(i, "Body", root4, _q.setFromEuler(_e.set(a.bodyX || 0, 0, 0)), _p.set(0, 0, 0)); R.pose(i, "Arm_L", root4, _q.setFromEuler(_e.set(a.armL || 0, 0, a.armLz || 0))); R.pose(i, "Arm_R", root4, _q.setFromEuler(_e.set(a.armR || 0, 0, a.armRz || 0))); R.pose(i, "Leg_L", root4, _q.setFromEuler(_e.set(a.legL || 0, 0, 0))); R.pose(i, "Leg_R", root4, _q.setFromEuler(_e.set(a.legR || 0, 0, 0))); if (R.parts._rest) R.pose(i, "_rest", root4);
        return null;
    };
    return {
        tick(dt, t0, her) {
            // (the thin figure thinner than homes': there are so many of them)
            if (!sets) { CROWD.extra.length = 0; if (!models.npcMan || !models.npcWoman) return; const c0 = FAR.cell; FAR.cell = N.cell; try { sets = crowd({ add: o => g.add(o), set: { camera: ctx.camera } }, N.near + N.mid, "timessq"); } finally { FAR.cell = c0; } }
            const o = ctx.manhattan.origin; cam.copy(ctx.camera.position); cam.x -= o.x; cam.z -= o.z; ctx.camera.getWorldDirection(dir);
            const close = cam.z > 60; g.visible = close; if (!close) { sfx.hum(0); CROWD.extra.length = 0; return; }
            yelp -= dt; frame++; lodT = frame % N.slow; const t = secs(), n = night(), rain = ((ctx.atmos && ctx.atmos.rain) || (ctx.atmos && ctx.atmos.weather === "rain" ? 1 : 0)) > 0.3, holy = !!T.holy, mood = holy ? "calm" : CROWD.mood;
            const eve = mood === "look" || mood === "count" || mood === "cheer" || mood === "party", hour = ctx.wallst ? hourOfDay() : 14, full = eve || mood === "wait" ? 1 : holy ? 0.3 : FULL(hour) * (rain ? 0.75 : 1);
            const nS = Math.round((eve ? N.eve : mood === "wait" ? (N.eve + N.stand) / 2 : N.stand) * full), nW = Math.round(N.walk * full * (eve ? 0.6 : 1));
            CROWD.standing = nS; for (const R of Object.values(sets)) R.begin(); if (lodT === 0) lod.begin();
            let np = 0, nu = 0; const S = CROWD.stats; S.drawn = 0; nearest = [];
            // who has wheels near people now: her own car (she may drive anywhere) + the stream's cars that are off their timetable
            const W4 = wheels(o, her), watch = CROWD.watch; if (watch) watch.length = 0;
            const one = (p, x, z, h, a, up) => {
                if (!a.sit && W4.length) { const q = dodge(p, x, z, dt, W4); x = q.x; z = q.z; if (q.k > 0.05) a = { armL: -2.5 * q.k, armR: -2.5 * q.k, armLz: 0.5 * q.k, armRz: -0.5 * q.k, legL: -0.7 * q.k, legR: 0.7 * q.k, kneeL: 0.6 * q.k, y: (a.y || 0.08) + 0.35 * Math.sin(Math.min(1, q.k) * Math.PI), bodyX: -0.2 * q.k }; }
                if (watch && !a.sit) watch.push({ x, z });      // (tests: where everybody really stands this frame)
                const dx = x - cam.x, dz = z - cam.z, d = Math.hypot(dx, dz); if (d > 5 && dx * dir.x + dz * dir.z < -2) return;
                if (d > 150 || (d < 10 && inTheWay(x, z, d))) return; if (d < 16 && !a.sit) nearest.push({ d, x, z });
                const R = sets[p.look] || sets.man, far = d > N.d[1] || (p.thrift && tier === "low" && d > 7) || (R.skinned ? R.n >= N.near && R.nMid >= N.mid : R.n >= N.near + 4);
                const hand = pose(p, x, z, h, a, d, far);
                if (a.phone && np < 48 && d < 60 && lodT === lodT) { const c = Math.cos(h), s = Math.sin(h), q = a.phone === 2 ? [0.1, 1.78, 0.62] : [0.06, 1.72, 0.5]; _m2.makeRotationY(h).setPosition(x + (q[0] * c + q[2] * s) * p.s, q[1] * p.s + 0.08, z + (-q[0] * s + q[2] * c) * p.s);
                    if (hand) { _ph.set(0, -0.47, 0.04).applyMatrix4(hand); _m2.setPosition(_ph.x, _ph.y + 0.06, _ph.z); }      // (IN the hand: close by it hung a foot above it)
                    else if (far) _m2.setPosition(x + (0.05 * c + 0.2 * s) * p.s, 1.4 * p.s + 0.08, z + (-0.05 * s + 0.2 * c) * p.s);      // (far off their arms hang: the phone against the chest)
                    ph.setMatrixAt(np++, _m2); }
                if (rain && !a.sit && p.i % 5 && nu < 90 && d < 80) { um.setColorAt(nu, uc[p.i % 6]); um.setMatrixAt(nu++, _m2.makeRotationY(h).setPosition(x, 0.08, z)); }
                return hand;
            };
            // (nobody's head between the lens and her)
            const inTheWay = (x, z, d) => { if (d < 1.6 || !her) return true; const hx = her.x - cam.x, hz = her.z - cam.z, L2 = hx * hx + hz * hz || 1, k = Math.max(0, Math.min(1, ((x - cam.x) * hx + (z - cam.z) * hz) / L2)); return L2 < 130 && k < 0.93 && Math.hypot(x - cam.x - hx * k, z - cam.z - hz * k) < 0.55 + 0.5 * (1 - k); };
            const cheer = (p, k) => { const j = Math.abs(Math.sin(t * 5.2 + p.ph)) * k; return { armL: -2.75 + Math.sin(t * 9 + p.ph) * 0.25, armR: -2.75 + Math.cos(t * 8 + p.ph) * 0.25, armLz: 0.22, armRz: -0.22, elbowL: 0.2, elbowR: 0.2, y: 0.08 + j * 0.22, kneeL: j * 0.3, kneeR: j * 0.3 }; };
            for (let i = 0; i < nS && i < stand.length; i++) {
                const p = stand[i]; let x = p.x + p.dx, z = p.z + p.dz, h = p.h, a;
                // (she walks through: they step aside, and back after her)
                if (her && ctx.foot && ctx.foot.active) { const ex = p.x + p.dx - her.x, ez = p.z + p.dz - her.z, ed = Math.hypot(ex, ez), k = Math.min(1, dt * 7); if (ed < 0.85) { const q = (0.85 - ed) / (ed || 1); p.dx += ex * q * k * 2; p.dz += ez * q * k * 2; } else if (ed > 1.8) { p.dx *= 1 - dt * 0.8; p.dz *= 1 - dt * 0.8; } }
                if (CROWD.push && !eve) for (const H of CROWD.push) { const ex = x - H.x, ez = z - H.z; if (Math.abs(ex) < 1 && Math.abs(ez) < 1) { const ed = Math.hypot(ex, ez), q = (1 - ed) / (ed || 1); if (ed < 1) { x += ex * q; z += ez * q; } } }
                const c = (t + p.ph) % 23, tw = Math.atan2(TOWER.cx - x, TOWER.z0 - z), sw = Math.sin(t * 1.1 + p.ph) * 0.05;
                if (eve) { h = tw + (p.kind === "chat" ? Math.sin(p.ph) * 0.5 : 0); if (mood === "cheer" || (mood === "count" && (t + p.ph) % 1 < 0.45)) a = cheer(p, mood === "cheer" ? 1 : 0.35); else if (mood === "party") a = p.i % 3 ? cheer(p, 0.4 + 0.4 * Math.sin(p.ph)) : { armR: -1.3, elbowR: 1.2, phone: 1, bodyX: -0.08 }; else a = p.kind === "photo" || p.kind === "selfie" ? { armL: -1.75, armR: -1.75, elbowL: 0.9, elbowR: 0.9, bodyX: -0.12, phone: 1 } : { bodyX: -0.14 + sw, armL: sw, armR: -sw }; }
                else if (p.kind === "look") a = c < 15 ? { bodyX: -0.15 + sw, armL: sw, armR: c > 6 && c < 10 ? -2.5 : -sw, elbowR: c > 6 && c < 10 ? 0.15 : 0 } : { bodyX: sw };
                else if (p.kind === "photo") { h += Math.sin(t * 0.13 + p.ph) * 0.8; a = c < 17 ? { armL: -1.75, armR: -1.75, elbowL: 0.9, elbowR: 0.9, bodyX: -0.12, phone: 1 } : { armR: -0.9, elbowR: 1.5, bodyX: 0.12, phone: 0 }; }
                else if (p.kind === "selfie") { h += Math.sin(t * 0.21 + p.ph) * 0.5; a = { armR: -1.65, armRz: -0.1, elbowR: 0.1, armL: c < 12 ? -2.3 : 0, armLz: 0.4, bodyX: sw, phone: 2 }; }
                else a = { armR: -0.5 + Math.sin(t * 2.3 + p.ph) * 0.35, elbowR: 1.1, armL: sw * 2, bodyX: sw };
                // (corner.js: whoever wants a picture with the bagel waves at her, and holds the camera up when she's there)
                if (p.shoot) continue;                         // (the lens is where they stand)
                if (p.call && her) { h = Math.atan2(her.x - x, her.z - z); a = { armR: -2.75, armRz: Math.sin(t * 8 + p.ph) * 0.4, armL: -0.6, elbowL: 0.6, bodyX: 0.05, y: 0.08 + Math.abs(Math.sin(t * 4 + p.ph)) * 0.05 }; }
                one(p, x, z, h, a);
            }
            if (!holy) for (const p of sit) one(p, p.x, p.z, p.h, eve && (mood === "cheer" || mood === "count") ? Object.assign(cheer(p, 0), { y: p.y - 0.42, legL: -1.5, legR: -1.5, kneeL: 1.45, kneeR: 1.45, sit: 1 }) : { y: p.y - 0.42, legL: -1.5, legR: -1.5, kneeL: 1.45, kneeR: 1.45, armL: -0.5, armR: p.i % 3 ? -0.5 : -1.2, elbowR: p.i % 3 ? 0.4 : 1.3, elbowL: 0.4, bodyX: -0.06, sit: 1 });
            const go = (w, k = 0) => { const q = walkerAt(w, t), s = Math.sin((t * w.v * 4.6 + w.ph)) * q.walk; let x = q.x, z = q.z; if (her && ctx.foot && ctx.foot.active) { const ex = x - her.x, ez = z - her.z, ed = Math.hypot(ex, ez); if (ed < 1.1) { const f = (1.1 - ed) * 0.9 / (ed || 1); x += ex * f; z += ez * f; } } one(w, x, z, q.h, q.up ? { bodyX: -0.14, armR: w.i % 2 ? -1.75 : 0, armL: w.i % 2 ? -1.75 : 0, elbowL: 0.9, elbowR: 0.9 * (w.i % 2), phone: w.i % 2 ? 1 : 0 } : { armL: s * 0.6, armR: k ? -2.9 : -s * 0.6, legL: -s * 0.55, legR: s * 0.55, kneeL: Math.max(0, s) * 0.6, kneeR: Math.max(0, -s) * 0.6, elbowL: 0.25, elbowR: k ? 0 : 0.25 }); return q; };
            for (let i = 0; i < nW; i++) go(walk[i]);
            const nC = Math.round(N.cross * full); for (let i = 0; i < nC; i++) { const w = cross[i], q = crosserAt(w, t), s = Math.sin(t * w.v * 4.6 + w.ph) * q.walk; one(w, q.x, q.z, q.h, { armL: s * 0.6, armR: w.phone ? -1.2 : -s * 0.6, elbowR: w.phone ? 1.4 : 0.25, elbowL: 0.25, legL: -s * 0.55, legR: s * 0.55, kneeL: Math.max(0, s) * 0.6, kneeR: Math.max(0, -s) * 0.6, bodyX: w.phone ? 0.14 : 0 }); }
            for (const q of CROWD.extra) { let p = riders.get(q.id); if (!p) riders.set(q.id, p = Object.assign(person(q.id), { s: q.s || 1, thrift: q.id >= 9503 && q.id <= 9506 })); q.a.y = q.y; one(p, q.x, q.z, q.h + (q.dh || 0), q.a); } CROWD.extra.length = 0;      // (drawn: whoever ticks before or after this one puts them there anew)
            const showT = !holy && !eve; flag.visible = pole.visible = showT; if (showT) for (const w of tour) { const q = go(w, w.lead ? 1 : 0); if (w.lead) for (const m of [flag, pole]) { m.position.set(q.x + Math.cos(q.h) * -0.2, 0.05, q.z + Math.sin(q.h) * 0.2); m.rotation.y = q.h + (m === flag ? Math.sin(t * 3) * 0.25 : 0); } }
            for (const R of Object.values(sets)) R.end(); if (lodT === 0) lod.end();
            ph.count = np; ph.visible = np > 0; if (np) ph.instanceMatrix.needsUpdate = true; um.count = nu; um.visible = nu > 0; if (nu) { um.instanceMatrix.needsUpdate = true; if (um.instanceColor) um.instanceColor.needsUpdate = true; }
            S.near = Object.values(sets).reduce((a, R) => a + R.n, 0); S.mid = Object.values(sets).reduce((a, R) => a + (R.nMid || 0), 0); S.far = lod.n;
            voices(dt, eve, mood, holy); sfx.hum(her && her.z > 150 ? full * (holy ? 0.3 : 1) * Math.min(1, (her.z - 150) / 80) : 0);
        },
        dispose() { sfx.hum(0); if (sets) for (const R of Object.values(sets)) R.dispose(); lod.dispose(); for (const m of [ph, um]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } for (const m of [flag, pole]) { m.geometry.dispose(); m.material.dispose(); } g.removeFromParent(); },
    };
    function wheels(o, her) {
        const out = []; W5.length = 0; const add = (x, z, h, hl, hw, v, her2) => out.push({ x, z, s: Math.sin(h), c: Math.cos(h), hl, hw, v, her: her2 });
        if (her && !(ctx.foot && ctx.foot.active) && ctx.car) { const c = ctx.car, sp = Math.hypot(c.vx || 0, c.vz || 0), sg = ((c.vx || 0) * Math.sin(c.h) + (c.vz || 0) * Math.cos(c.h)) < 0 ? -1 : 1; add(c.pos.x - o.x, c.pos.z - o.z, c.h, 2.2, 0.95, sp * sg, true); }
        for (const c of CROWD.cars ? CROWD.cars() : W5) if (!c.gone && (c.lag > 0.4 || Math.abs(c.side) > 1.8)) add(c.x, c.z, c.h, c.half, c.w.kind === "tsq_bus" ? 1.25 : 0.92, c.v, false);
        return out;
    }
    /** Out of the way: the nearest side of any car near (x, z), eased over a stride, never inside it → where p stands now + how much of a jump it is. */
    function dodge(p, x, z, dt, W4) {
        let tx = 0, tz = 0, hit = null; const jx = p.jx || 0, jz = p.jz || 0;
        for (const w of W4) {
            const dx = x + jx * 0.02 - w.x, dz = z + jz * 0.02 - w.z; if (Math.abs(dx) > 14 || Math.abs(dz) > 14) continue;
            const f = dx * w.s + dz * w.c, l = dx * w.c - dz * w.s, ahead = w.hl + 0.5 + Math.max(0, w.v) * 0.75, behind = w.hl + 0.5 + Math.max(0, -w.v) * 0.75, wide = w.hw + 0.55;
            if (f > ahead || f < -behind || Math.abs(l) > wide) continue;
            const sd = p.sd && p.sdT > 0 ? p.sd : l >= 0 ? 1 : -1; p.sd = sd; p.sdT = 1.2; const push = sd * wide - l; tx += w.c * push; tz -= w.s * push; if (w.her && Math.abs(w.v) > 1.2) hit = w;
        }
        if (p.sdT > 0) p.sdT -= dt; if (!tx && !tz && !jx && !jz) return { x, z, k: 0 };
        const far = Math.hypot(tx - jx, tz - jz), v = (tx || tz ? 7.5 : 1.6) * dt, k = far > v ? v / far : 1; p.jx = jx + (tx - jx) * k; p.jz = jz + (tz - jz) * k;
        // (whatever the stride: never drawn inside a car)
        let X = x + p.jx, Z = z + p.jz; for (const w of W4) { const dx = X - w.x, dz = Z - w.z, f = dx * w.s + dz * w.c, l = dx * w.c - dz * w.s; if (Math.abs(f) < w.hl + 0.3 && Math.abs(l) < w.hw + 0.3) { const sd = p.sd || (l >= 0 ? 1 : -1), q = sd * (w.hw + 0.3) - l; X += w.c * q; Z -= w.s * q; p.jx += w.c * q; p.jz -= w.s * q; } }
        if (hit && !p.yelped) { p.yelped = 3; CROWD.dodged++; if (yelp <= 0 && !T.holy) { yelp = 3.5; anchor[2].position.set(X, 0, Z); anchor[2].updateMatrixWorld(true); sayAt(L.traffic.dodge[Math.floor(Math.random() * L.traffic.dodge.length)], anchor[2], { y: 2.1, dur: 1.8, cls: "angry" }); } }
        if (p.yelped && (p.yelped -= dt) < 0) p.yelped = 0;
        return { x: X, z: Z, k: tx || tz ? Math.min(1, far * 0.7) : 0 };
    }
    function voices(dt, eve, mood, holy) {
        if (!nearest.length || holy || !(ctx.foot && ctx.foot.active)) return;
        nearest.sort((a, b) => a.d - b.d); const put = (k, text, dur) => { const p = nearest[Math.min(nearest.length - 1, k * 2 + 1)]; anchor[k].position.set(p.x, 0, p.z); anchor[k].updateMatrixWorld(true); sayAt(text, anchor[k], { y: 2.05, dur }); };
        if (CROWD.shout && CROWD.shout.at > shoutAt) { shoutAt = CROWD.shout.at; put(CROWD.shout.at * 7 % 3 | 0, CROWD.shout.text, 0.9); return; }
        if ((chat -= dt) < 0 && mood !== "count" && mood !== "cheer") { chat = 9 + Math.random() * 9; const list = eve || mood === "wait" ? (mood === "party" ? L.crowdAfter : L.crowdBefore) : mood === "drift" ? L.crowdAfter : L.crowd; put(0, list[Math.floor(Math.random() * list.length)], 2.6); }
    }
});
function hourOfDay() { try { const c = ctx.atmos && ctx.atmos.clock; return typeof c === "number" ? ((7.3 + (c % 1) * 24) % 24 + 24) % 24 : 14; } catch (e) { return 14; } }
