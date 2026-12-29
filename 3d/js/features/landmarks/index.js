// 🌉 THE HIGHWAY GOES SOMEWHERE (ci/polish-road, roadmap 92). Sixteen kilometres of the same flat strip had nothing to look
// forward to and nothing to remember. Now the lap has places ON the road, each once, at a fixed metre, the same for everyone:
//   🌳 an autumn wood whose crowns meet over the shoulders · 🚂 a stone viaduct with a freight train on the world's clock ·
//   🕳️ Kvetch Hill Tunnel (its own light, an echo, the daylight growing at the far end) · 🌉 the steel arch over Cholent
//   Creek (a real river down below: the ground is cut open) · 🌬️ a wind farm · 🥒🍲🥯 the World's Largest Pickle, Cholent + Bagel.
// Cheap: each place is one merged mesh, built when she's ~700 m off and let go behind her; nothing here ticks unless it's near.
// Solo, party and online alike (lap metre + world clock = 0 messages). Not on the Story Trip's own road. `?landmarks=0` = off.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { damage } from "../../core/driving.js";
import { LAP, lapS, lapOf, lapWorld } from "../../world.js";
import { rumble } from "../../input.js";
import * as A from "../../audio.js";
import { SWITCH, MARKS, NEAR, TUNNEL, RIVER, TRAIN, HALF, SCRAPE, SIGNS, LINES, markOf } from "./data.js";
import * as M from "./build.js";
import * as Q3 from "./quiet.js";
import { GU } from "../highwaylook/ground.js";
import { bigThing } from "../../core/bigthings.js";

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("landmarks") : null;
export const ON = SWITCH && Q !== "0";
const SKIP = new Set();        // marks somebody wants gone for now (Story Mode's afternoon: no wood, no viaduct)
const LIVE = new Map();        // mark id → { mark, base (this lap's metre 0), group, … }
const S = { t: 0, inTunnel: 0, scrapeT: 0, said: new Map(), was: null, trainT: 0, wall: 0 };
const low = () => !!(ctx.gfx && ctx.gfx.tier === "low");
const shown = () => ON && lapWorld() && ctx.world && (!ctx.world.district || ctx.world.district.keepHighway);
/** Metres from s to a mark (0 = beside it / in it), on whichever lap is nearest → [gap, that lap's metre 0]. */
function gapTo(m, s) {
    let best = 1e9, base = 0;
    for (let n = lapOf(s) - 1; n <= lapOf(s) + 1; n++) { const a = n * LAP + m.at, b = n * LAP + m.to, g = s < a ? a - s : s > b ? b - s : 0; if (Math.abs(g) < Math.abs(best)) { best = g; base = n * LAP; } }
    return [best, base];
}

// ── keep the roadside free, and the boards ahead of them ──
on("boot", () => {
    const w = ctx.world;
    if (!ON || !w || !w.onLap) return;
    w.onLap(n => {
        for (const m of MARKS) if (m.res) w.reserve(n * LAP + m.at + m.res[0], n * LAP + m.to + m.res[1], m.side || 0, m.res[2], m.res[3]);
        for (const [id, before, d, lines, bg] of SIGNS) w.addSign({ s: n * LAP + markOf(id).at - before, d, lines, bg, landmark: true });
    });
});

// ── the walls: circles for her feet, the lens and a car out of control; her car slides along the band's edge (below) ──
const BANDS = ["tunnel", "river"].map(markOf);
on("chunk:build", ({ chunk, world }) => {
    if (!ON || !lapWorld()) return;
    try {
        const R = world.highway, base = lapOf(chunk.s0 + 1) * LAP, p = {};
        const put = (s, d, r, kind = "wall", walk = false) => { if (s < chunk.s0 || s >= chunk.s1) return; R.point(s, d, p); chunk.addCollider({ x: p.x, z: p.z, r, kind, walk }); };
        for (const m of BANDS) {
            const a = base + m.at, b = base + m.to, river = m.id === "river", w = (river ? 9.75 : TUNNEL.wall) + 1.1;
            if (b < chunk.s0 || a > chunk.s1) continue;
            for (let s = a; s <= b; s += 1.9) for (const sd of [1, -1]) put(s, sd * w, 1.1, "wall", true);
            for (let d = w; d < NEAR.walls; d += 2.1) for (const sd of [1, -1]) for (const e of [a - 0.5, b + 0.5]) put(e + (river ? Math.sign(e - (a + b) / 2) * (0.5 + Math.abs(M.wander(d))) : 0), sd * d, 1.25);
        }
        // a pier / a trunk / a plinth
        for (const id of ["viaduct", "wood", "pickle", "pot", "bagel", "drivein", "lighthouse"]) {
            if (SKIP.has(id)) continue; const m = markOf(id), s0 = base + m.at, s1 = base + m.to;
            if (s1 + 20 < chunk.s0 || s0 - 20 > chunk.s1) continue;
            for (const [s, d, r] of solidOf(m, base)) put(s, d, r, id === "wood" ? "tree" : "wall");
        }
    } catch (e) { console.error("[landmarks] walls", e); }
});
const SOLID = new Map();
function solidOf(m, base) {
    if (!SOLID.has(m.id)) {
        const F = M.frame(ctx.world.highway), T = m.id === "wood" ? M.wood(F, m.at, m.to, true).trunks : m.id === "viaduct" ? [-1, 1].flatMap(k => [[0, k * 12, 1.9], [2.4, k * 12, 1.6], [-2.4, k * 12, 1.6], [0, k * 25, 3.6], [0, k * 38, 3.6]]) : m.id === "drivein" ? [...[-10.8, -3.6, 3.6, 10.8].map(k => [0, m.d + k, 1.2]), [-30, m.d - 17, 4.2], [-44, m.d + 10.4, 0.4], [-44, m.d + 15.6, 0.4], ...Q3.DRIVEIN_CARS.flatMap(([a, o]) => [[a - 1.2, m.d - o, 1], [a + 1.2, m.d - o, 1]])]
            : m.id === "lighthouse" ? [[0, m.d, 6.2], [-11, m.d + 1, 4.3], [9, m.d + 5, 1.2]] : [[0, m.d, 5.0]];
        SOLID.set(m.id, m.id === "wood" ? T : T.map(([s, d, r]) => [m.at + s, d, r]));
    }
    return SOLID.get(m.id).map(([s, d, r]) => [s + base, d, r]);
}

// (no lens inside the hill / through the bridge's side — spun round in there the chase cam would swing out through the wall)
const _nn = {};
bigThing(null, (p, dx, dy, dz, D) => {
    if (!LIVE.has("tunnel") || !ctx.car || !lapWorld()) return null;
    const m = markOf("tunnel"), x = lapS(ctx.car.s);
    if (x < m.at - 20 || x > m.to + 20) return null;
    const R = ctx.world.highway;
    for (let t = 0.6; t <= D; t += 0.6) {
        R.nearest(p.x + dx * t, p.z + dz * t, ctx.car.s, _nn);
        const q = lapS(_nn.s);
        if (q > m.at - 0.5 && q < m.to + 0.5 && (Math.abs(_nn.d) > TUNNEL.wall - 0.45 || p.y + dy * t > TUNNEL.top - 0.5)) return Math.max(1, t - 0.6);
    }
    return null;
});

// ── building + letting go ──
function build(m, base) {
    const F = M.frame(ctx.world.highway), a = base + m.at, b = base + m.to, L = { mark: m, base, low: low(), group: new THREE.Group() };
    let r;
    if (m.id === "wood") r = M.wood(F, a, b, L.low);
    else if (m.id === "viaduct") { r = M.viaduct(F, a); L.line = r.line; L.train = M.train(); L.train.visible = false; r.meshes.push(L.train); }
    else if (m.id === "tunnel") {
        r = M.tunnel(F, a, b, L.low);
        L.glare = [[a, 1], [b, -1]].map(([s]) => { const g = M.glare(), p = F.P(s, 0); g.position.set(p[0], 0, p[2]); g.rotation.y = F.h(s); r.meshes.push(g); return g; });
    } else if (m.id === "river") { r = M.river(F, a, b, L.low); L.cut = r.cut; }
    else if (m.id === "wind") { r = M.windfarm(F, a, b, L.low); L.blades = r.blades; L.hubs = r.hubs; }
    else if (m.id === "drivein") { r = Q3.drivein(F, a, m.d); L.film = r.film; }
    else if (m.id === "lighthouse") { r = Q3.lighthouse(F, a, m.d); L.beam = r.beam; L.lamp = r.lamp; }
    else if (m.id === "balloons") { r = Q3.balloons(F, a); L.balloons = r.balloons; L.spots = r.spots; }
    else { r = M.giant(m.id, F, a, m.d); L.top = r.top; }
    for (const x of r.meshes) L.group.add(x);
    L.group.name = "landmark:" + m.id;
    L.group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o !== L.train) { o.updateMatrixWorld(true); o.matrixAutoUpdate = false; o.updateMatrix(); } });
    ctx.scene.add(L.group);
    LIVE.set(m.id, L);
    return L;
}
function drop(id) {
    const L = LIVE.get(id);
    if (!L) return;
    LIVE.delete(id);
    ctx.scene.remove(L.group);
    L.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.name === "landmark-glare") o.material.dispose(); if (/^landmark-(marquee|film|lit|beam)$/.test(o.name)) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    if (id === "river") GU.uHwCut.value.w = 0;
}
function stream(s) {
    if (!shown()) { for (const id of [...LIVE.keys()]) drop(id); return; }
    let made = false;
    for (const m of MARKS) {
        if (SKIP.has(m.id)) { drop(m.id); continue; }
        const [g, base] = gapTo(m, s), L = LIVE.get(m.id), far = NEAR.build * (low() ? 0.75 : 1);
        if (L && (Math.abs(g) > far + 60 || L.base !== base)) drop(m.id);
        if (!LIVE.has(m.id) && !made && Math.abs(g) < far) { build(m, base); made = true; }      // (one a look: never two in a frame)
    }
}

// ── the train: world clock → where it is on the viaduct (null = none now) ──
const _tr = new THREE.Vector3();
export function trainAt(ms, line) {
    const run = line.D1 - line.D0 + TRAIN.cars * TRAIN.carLen + 40, t = (ms / 1000) % TRAIN.every, x = t * TRAIN.v;
    return x < run ? line.D0 - 20 + x : null;
}
function tickTrain(L) {
    const ms = ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on && ctx.mp.worldSky.on() && ctx.worldClock ? ctx.worldClock.now() : (ctx.time || 0) * 1000 + 60000;
    const d = trainAt(ms, L.line), T = L.train, l = L.line;
    T.visible = d != null;
    if (d == null) { L.horn = false; return; }
    T.position.set(l.ox + l.rx * d, l.y, l.oz + l.rz * d);
    T.rotation.y = Math.atan2(-l.rz, l.rx);
    if (!L.horn && d > -110 && Math.abs(ctx.car.s - L.base - L.mark.at) < 380 && A.spatial.ready) { L.horn = true; A.spatial.play("trainHorn", _tr.copy(T.position).clone(), { gain: 0.8 }); }
}

// ── per frame ──
/** 0..1: how deep in the tunnel a road spot is (the light, the echo). */
export function depth(s, d) {
    const m = markOf("tunnel"), x = lapS(s);
    if (!ON || !lapWorld() || Math.abs(d) > TUNNEL.wall + 1 || x < m.at - 2 || x > m.to + 2) return 0;
    return Math.max(0, Math.min(1, Math.min(x - m.at, m.to - x) / 16));
}
const here = () => { const F = ctx.foot && ctx.foot.active ? ctx.foot : null, w = ctx.world; if (!F) return [ctx.car.s, ctx.car.d]; const p = F.pos; if (!p || !w || w.district) return [ctx.car.s, 999]; const n = w.highway.nearest(p.x, p.z, ctx.car.s, _n); return [n.s, n.d]; };
const _n = {}, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _o = new THREE.Vector3(1, 1, 1);
hook("prerender", (dt, cam) => {
    if (!ON || !ctx.car || !ctx.world) return;
    if ((S.t -= dt) <= 0) { S.t = 0.25; stream(ctx.car.s || 0); }
    if (!LIVE.size) { if (S.inTunnel) setIn(0); return; }
    const t = ctx.time || 0;
    M.WATER.uT.value = t;
    M.FLOOD.uFlood.value = 0.55 * ((ctx.atmos && ctx.atmos.night) || 0);
    const R = LIVE.get("river");
    if (R) { const c = R.cut; GU.uHwCut.value.set(c.x, c.z, Math.atan2(c.fx, c.fz), RIVER.half); }
    const W = LIVE.get("wind");
    if (W) { W.hubs.forEach(([x, y, z], i) => W.blades.setMatrixAt(i, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, 0.4, t * (0.7 + i * 0.05) + i * 1.3, "YXZ")), _o))); W.blades.instanceMatrix.needsUpdate = true; }
    quiet(t, cam);
    const V = LIVE.get("viaduct");
    if (V) tickTrain(V);
    const T = LIVE.get("tunnel"), [s, d] = here();
    let k = T && !ctx.world.district ? depth(s, d) : 0;
    if (k !== S.inTunnel) setIn(S.inTunnel + Math.max(-dt * 2.4, Math.min(dt * 2.4, k - S.inTunnel)));
    if (T) for (const g of T.glare) {
        const far = Math.hypot(g.position.x - cam.position.x, g.position.z - cam.position.z);
        g.material.opacity = S.inTunnel * 0.85 * Math.max(0, Math.min(1, (far - 22) / 70)) * (0.25 + 0.75 * (1 - ((ctx.atmos && ctx.atmos.night) || 0)));
        g.visible = g.material.opacity > 0.01;
    }
}, 30);
/** The movie runs, the lamp turns, the balloons sway: one clock for everybody (friends watch the same second of the film). */
function quiet(t, cam) {
    const N = (ctx.atmos && ctx.atmos.night) || 0, D = LIVE.get("drivein"), H = LIVE.get("lighthouse"), A3 = LIVE.get("balloons");
    const sky = ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on && ctx.mp.worldSky.on() && ctx.worldClock, T = sky ? (ctx.worldClock.now() / 1000) % 86400 : t;
    if (D) { const f = D.film, k = Math.floor(T * 8); if (f.at !== k && Math.hypot(f.x - cam.position.x, f.z - cam.position.z) < 330) { f.at = k; Q3.frameOf(f.cv.getContext("2d"), k / 8); f.tex.needsUpdate = true; } }
    if (H) { H.beam.visible = N > 0.05; H.beam.material.opacity = N * 0.2; H.lamp.rotation.y = T * 0.55; }
    if (A3) { A3.spots.forEach(([x, y, z, k], i) => A3.balloons.setMatrixAt(i, _m.compose(_v.set(x + Math.sin(T * 0.31 + i) * 0.7, y + Math.sin(T * 0.5 + i * 1.7) * 0.5, z + Math.cos(T * 0.27 + i * 2) * 0.7), _q.setFromEuler(_e.set(Math.sin(T * 0.4 + i) * 0.03, i * 0.7, Math.cos(T * 0.36 + i) * 0.03, "YXZ")), _o2.setScalar(k)))); A3.balloons.instanceMatrix.needsUpdate = true; }
}
const _o2 = new THREE.Vector3(1, 1, 1);
function setIn(k) {
    S.inTunnel = k < 0.002 ? 0 : k;
    if (ctx.atmos) { if (ctx.atmos.indoorDim) ctx.atmos.indoorDim(S.inTunnel * TUNNEL.dim); const roof = S.inTunnel > 0.05; if (roof !== !!S.roof) { S.roof = roof; ctx.atmos.roof(roof); } }
    A.setEcho(S.inTunnel * TUNNEL.echo);
}

// her car between two walls: it slides along them (sparks, a scrape, a real hit only when she drives INTO one), and from the
// fields it can't drive into the hill or off the bank
hook("update", dt => {
    const car = ctx.car, w = ctx.world;
    if (!ON || !lapWorld() || !w || w.district) { S.was = null; return; }
    const x = lapS(car.s);
    S.scrapeT -= dt;
    for (const m of BANDS) {
        const margin = m.id === "river" ? 12 : 2;
        if (x < m.at - margin || x > m.to + margin) continue;
        const ad = Math.abs(car.d), sd = Math.sign(car.d) || 1, h = w.highway.at(car.s, _n).h, rx = -Math.cos(h), rz = Math.sin(h);
        if (ad > HALF && ad < HALF + 2.2 && x > m.at && x < m.to) {
            const out = (car.vx * rx + car.vz * rz) * sd;      // (how fast into the wall)
            car.pos.x -= rx * sd * (ad - HALF); car.pos.z -= rz * sd * (ad - HALF); car.d = sd * HALF;
            if (out > 0) {
                car.vx -= rx * sd * out * 1.18; car.vz -= rz * sd * out * 1.18; car.vx *= SCRAPE.keep; car.vz *= SCRAPE.keep;
                const along = Math.atan2(Math.sin(car.h - h), Math.cos(car.h - h)), to = Math.abs(along) < Math.PI / 2 ? 0 : Math.PI;
                car.h -= Math.max(-dt * 2.5, Math.min(dt * 2.5, Math.atan2(Math.sin(car.h - h - to), Math.cos(car.h - h - to))));      // (the wall turns her along it)
                if (out > SCRAPE.hurt) damage(out / 20, m.id === "river" ? "The bridge has a side, Lulu" : "That's the tunnel, Lulu", "wall");
                else if (out > SCRAPE.bump && S.scrapeT <= 0) { S.scrapeT = 0.4; A.sfxBump(); rumble(0.5, 0.4, 140, true); if (car.jolt) car.jolt(-rx * sd * out, -rz * sd * out); }
                if (car.speed > 6) { car.fx.burst(car.pos.x + rx * sd * 0.95, 0.6, car.pos.z + rz * sd * 0.95, 2, 3, [1, 0.75, 0.3], 0.22, 0.35); rumble(0.15, 0.3, 80); }
                S.wall++;
            }
        }
    }
    talk(x);
});

// going by: a line of hers, now and then (never the same place twice in ten minutes)
function talk(x) {
    if (!ctx.enabled("banter") || !ctx.banter || !ctx.banter.say || (ctx.law && ctx.law.chasing)) return;
    for (const m of MARKS) {
        const L = LINES[m.id];
        if (!L || x < m.at - 60 || x > m.to || (S.said.get(m.id) || -1e9) > ctx.time - 600) continue;
        S.said.set(m.id, ctx.time);
        if (Math.random() < 0.6) { try { ctx.banter.say(L[Math.floor(Math.random() * L.length)]); } catch (e) { /* she's busy */ } }
    }
}
on("state", ({ to }) => { if (to === "title" && S.inTunnel) setIn(0); });

ctx.landmarks = {
    get on() { return ON; }, skip: SKIP,
    marks: MARKS, depth,
    /** Is a road spot between a tunnel's / a bridge's walls? (no roadside there) */
    walled(s) { const x = lapS(s); return ON && BANDS.some(m => x > m.at - 4 && x < m.to + 4); },
    /** Does a stretch of road touch the tunnel, the bridge or the viaduct (± 40 m)? Nothing big is planned there. */
    busy(s0, s1) { return ON && [...BANDS, markOf("viaduct")].some(m => { const [, base] = gapTo(m, (s0 + s1) / 2); return s1 > base + m.at - 40 && s0 < base + m.to + 40; }); },
    debug: { S, LIVE, stream, trainAt, info: () => ({ live: [...LIVE.keys()], inTunnel: +S.inTunnel.toFixed(2), wall: S.wall, tris: Object.fromEntries([...LIVE].map(([k, L]) => { let n = 0; L.group.traverse(o => { if (o.geometry) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.count || 1); }); return [k, n]; })) }) },
};
