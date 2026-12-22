// features/roadevents — CONES, PUDDLES, POTHOLES and CONSTRUCTION ZONES.
//
// 2D: stray cones every 2.5–5 s (a hit costs a heart), puddles every 4–8 s
// (a splash slows you for 0.7 s), and the construction zone: a cone gauntlet,
// hard-hatted road workers (who catcall now and then), and steamrollers.
// 3D: cones are instanced and go flying (a bonk + a little speed lost — they never cost a heart),
// puddles splash, potholes jolt, and a work zone closes a lane with a cone taper,
// a flashing arrow board, barricades and workers — switching sides so you weave.
import * as THREE from "three";
import { ctx, addActor } from "../../core/ctx.js";
import { instanced } from "../../models.js";
import { rumble } from "../../input.js";
import { LANES_OURS, LANES_ONCOMING } from "../../world.js";
import { defineEvent, R, count } from "./state.js";
import { K, need, pt, place, rnd, rint, pick, clamp, funnels, sfx, burst, models, cloneWithColors, carTouches, solid, stat } from "./common.js";
import { addPed } from "./passengers.js";
import { freeMaterial } from "../../core/kept.js";

// ── the cone pool (one InstancedMesh per material for every cone on the road) ──
const MAX_CONES = 160;
let pool = null;
const cones = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function ensurePool() {
    if (pool || !models[K("cone")]) return pool;
    pool = instanced(models[K("cone")], MAX_CONES);
    for (const im of pool.group.children) { im.frustumCulled = false; im.count = 0; }
    ctx.scene.add(pool.group);
    return pool;
}
export function addCone(s, d, opts = {}) {
    if (!ensurePool() || cones.length >= MAX_CONES) return null;
    const p = pt(s, d);
    const c = { s, d, x: p.x, z: p.z, y: 0, ry: rnd(0, 6.28), rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, spin: 0, flying: false, down: false, zone: !!opts.zone };
    cones.push(c);
    return c;
}
function knock(c, vx, vz, power = 1) {
    c.flying = true;
    c.vx = vx * 1.1 + rnd(-1.5, 1.5); c.vz = vz * 1.1 + rnd(-1.5, 1.5);
    c.vy = 3 + Math.hypot(vx, vz) * 0.18 * power;
    c.spin = rnd(6, 12) * (Math.random() < 0.5 ? -1 : 1);
}
export function updateCones(dt, collide) {
    if (!pool) return;
    const car = ctx.car;
    let n = 0;
    for (let i = cones.length - 1; i >= 0; i--) {
        const c = cones[i];
        if (c.flying) {
            c.vy -= 16 * dt;
            c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
            c.rx += c.spin * dt; c.rz += c.spin * 0.6 * dt;
            if (c.y <= 0) {
                c.y = 0;
                if (Math.abs(c.vy) < 2.5) { c.flying = false; c.down = true; c.rx = Math.PI / 2; c.rz = 0; }
                c.vy = -c.vy * 0.3; c.vx *= 0.5; c.vz *= 0.5;
            }
        }
        const dx = c.x - car.pos.x, dz = c.z - car.pos.z, d2 = dx * dx + dz * dz;
        if (d2 > 260 * 260 || (c.s < car.s - 50 && !c.flying)) { cones.splice(i, 1); continue; }
        if (collide && !c.flying && !c.down && d2 < 9 && carTouches(c.x, c.z, 0.28)) hitCone(c);
    }
    // traffic knocks cones flying too
    for (const t of ctx.traffic.cars) {
        if (t.hit) continue;
        for (const c of cones) {
            if (c.flying || c.down) continue;
            const dx = c.x - t.x, dz = c.z - t.z;
            if (dx * dx + dz * dz < 2.2) knock(c, Math.sin(t.h) * t.speed, Math.cos(t.h) * t.speed, 0.7);
        }
    }
    for (const c of cones) {
        _q.setFromEuler(_e.set(c.rx, c.ry, c.rz, "YXZ"));
        pool.set(n++, _m.compose(_v.set(c.x, c.y + (c.down ? 0.2 : 0), c.z), _q, _s.set(1, 1, 1)));
    }
    for (const im of pool.group.children) { im.count = n; im.instanceMatrix.needsUpdate = true; }
}
function hitCone(c) {
    const car = ctx.car;
    knock(c, car.vx, car.vz);
    count("cones");
    stat("cones", 1);
    if (ctx.roadevents && ctx.roadevents.vehicle === "steamroller") { sfx.thud(); return; }
    // (the owner, 2026-11-27: "Cones shouldn't be taking lives" — a cone is a bonk at any speed: it flies, she loses a
    //  little speed, and that's all. No heart, no pop-up.)
    rumble(0.4, 0.4, 120, true);
    sfx.thud();
    car.vx *= 0.94; car.vz *= 0.94;
}
export function clearCones() { cones.length = 0; if (pool) for (const im of pool.group.children) im.count = 0; }

/** 2D spawnObstacle("cone"): a stray cone (or a little cluster) in a lane ahead. */
export async function spawnCone(opts = {}) {
    await need(["cone"]);
    const car = ctx.car;
    const s = opts.s != null ? opts.s : car.s + clamp(car.speed * 6, 80, 220);
    const oncoming = opts.oncoming != null ? opts.oncoming : Math.random() < 0.2;
    let d;
    if (opts.d != null) d = opts.d;
    else if (Math.random() < 0.28) d = (oncoming ? -1 : 1) * 3.5 + rnd(-0.7, 0.7);     // straddling the lane line
    else d = pick(oncoming ? LANES_ONCOMING : LANES_OURS) + rnd(-0.9, 0.9);
    const n = opts.n || (Math.random() < 0.25 ? rint(2, 3) : 1);
    const out = [];
    for (let i = 0; i < n; i++) out.push(addCone(s + i * rnd(1.5, 2.5), d + rnd(-0.5, 0.5)));
    count("conesSpawned", n);
    return out;
}
defineEvent("cone", { label: "Stray cones", emoji: "🚧", models: ["cone"], spawn: spawnCone });

// ── puddles & potholes ─────────────────────────────────────────────────────
// 💧 ci/worldlook3: the road puddle was a flat translucent blue CIRCLE (a perfect disc lying on the asphalt, two lanes
// across from the chase cam). Now it reads as water on a road: an irregular rim (four seeded shapes — the same
// silhouette maths as the towns' rain puddles, features/life/puddles.js), the asphalt showing through its shallow edge, the
// sky's reflection deepening toward its far side, a bright wet lip, slow ripple rings and a glint that slides across
// it. One small quad per puddle, the same material for all (its clock ticks in onBeforeRender); cosmetic only: the
// spawn, the place, the size and the splash are as before.
const PUD_VS = `
attribute float aSeed;
varying vec2 vUv; varying float vSeed; varying vec3 vW;
#include <common>
#include <fog_pars_vertex>
void main() {
    vUv = uv; vSeed = aSeed;
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    vec4 mvPosition = viewMatrix * w;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
}`;
const PUD_FS = `
uniform vec3 uSky; uniform vec3 uDeep; uniform float uTime;
varying vec2 vUv; varying float vSeed; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
void main() {
    vec2 c = vUv - 0.5;
    float a = atan(c.y, c.x), r = length(c) * 2.0;
    float rim = 1.0 + 0.16 * sin(a * 3.0 + vSeed * 31.0) + 0.09 * sin(a * 5.0 + vSeed * 17.0) + 0.05 * sin(a * 9.0 + vSeed * 7.0);
    float rr = r * rim * 1.12;
    float edge = smoothstep(1.0, 0.8, rr);
    if (edge < 0.01) discard;
    // (the sky in it: stronger where the view grazes the water — the far side from the camera)
    vec3 V = normalize(cameraPosition - vW);
    float fr = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
    vec3 col = mix(uDeep, uSky, 0.4 + 0.55 * fr);
    float lip = smoothstep(0.99, 0.9, rr) * smoothstep(0.78, 0.92, rr);
    col = mix(col, uSky * 1.15, lip * 0.55);
    // slow ripple rings from two points, and a glint sliding across
    float ring = 0.0;
    for (int k = 0; k < 2; k++) {
        float fk = float(k), ph = fract(uTime * 0.35 + fk * 0.5 + vSeed * 3.7);
        vec2 ctr = vec2(sin(vSeed * 41.0 + fk * 2.1), cos(vSeed * 23.0 + fk * 1.3)) * 0.18;
        ring += smoothstep(0.018, 0.0, abs(length(c - ctr) - ph * 0.34)) * (1.0 - ph);
    }
    col += vec3(0.22) * ring;
    float gl = fract(uTime * 0.12 + vSeed);
    col += vec3(1.0, 0.98, 0.92) * 0.5 * smoothstep(0.06, 0.0, abs(c.x * 0.8 + c.y * 0.6 - (gl * 1.6 - 0.8))) * smoothstep(0.85, 0.5, rr);
    // (shallow at its edge: the road shows through; deeper in the middle)
    float alpha = edge * mix(0.45, 0.88, smoothstep(0.95, 0.35, rr));
    gl_FragColor = vec4(col, alpha);
    #include <fog_fragment>
}`;
let PUD = null;
function pudMats() {
    if (PUD) return PUD;
    const mat = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uSky: { value: new THREE.Color("#bcd4ea") }, uDeep: { value: new THREE.Color("#33414c") }, uTime: { value: 0 } }]),
        vertexShader: PUD_VS, fragmentShader: PUD_FS, transparent: true, depthWrite: false, fog: true,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    });
    mat.name = "WaterPuddle";
    // four shapes (a seed per quad, the rim drawn from it)
    const geos = [0.13, 0.41, 0.67, 0.89].map(sd => {
        const g = new THREE.PlaneGeometry(2, 2, 1, 1);
        g.rotateX(-Math.PI / 2);
        g.setAttribute("aSeed", new THREE.BufferAttribute(new Float32Array(4).fill(sd), 1));
        return g;
    });
    PUD = { geos, water: mat };
    return PUD;
}
/** Each frame a puddle is drawn: the material's clock + the sky it reflects (the fog's colour at the horizon). */
function pudTick() {
    const U = PUD.water.uniforms;
    U.uTime.value = ctx.time || performance.now() / 1000;
    const fog = ctx.scene && ctx.scene.fog;
    if (fog) U.uSky.value.copy(fog.color).multiplyScalar(0.95);
}
export async function spawnPuddle(opts = {}) {
    const pothole = !!opts.pothole;
    if (pothole) await need(["pothole"]);
    const car = ctx.car;
    const s = opts.s != null ? opts.s : car.s + clamp(car.speed * 6, 80, 220);
    const d = opts.d != null ? opts.d : pick(Math.random() < 0.8 ? LANES_OURS : LANES_ONCOMING) + rnd(-0.8, 0.8);
    let obj;
    if (pothole) {
        obj = cloneWithColors(models[K("pothole")]);
        place(obj, s, d, rnd(0, 6), 0);
        obj.scale.setScalar(rnd(0.8, 1.2));
    } else {
        const M = pudMats();
        obj = new THREE.Mesh(M.geos[Math.floor(Math.abs(s * 0.37)) % M.geos.length], M.water);      // (shape by where: no extra random draw)
        obj.renderOrder = 1;
        obj.onBeforeRender = pudTick;
        place(obj, s, d, rnd(-0.3, 0.3), 0.04);
        obj.scale.set(rnd(1.1, 1.6), 1, rnd(1.8, 2.8));
    }
    ctx.scene.add(obj);
    const E = { s, d, hit: false };
    count(pothole ? "potholes" : "puddles");
    addActor({
        foot: true,
        update() { return E.s - ctx.car.s > -40 && E.s - ctx.car.s < 900; },
        collide(car) {
            if (E.hit || Math.abs(E.s - car.s) > 4) return null;
            if (!carTouches(obj.position.x, obj.position.z, pothole ? 0.5 : 0.9)) return null;
            E.hit = true;
            if (pothole) {
                rumble(0.9, 0.5, 220, true);
                ctx.G.shake = Math.max(ctx.G.shake || 0, 0.5);
                car.vx *= 0.88; car.vz *= 0.88;
                car.bump = (car.bump || 0) + 0.25;
                sfx.thud();
                burst(obj.position.x, 0.3, obj.position.z, 10, 2.5, [0.4, 0.4, 0.42], 0.35, 0.6);
                // (no "🕳️ POTHOLE!" toast: the jolt, the thud, the dust and Lulu's line say it — the toast landed on top of
                //  her line, two pop-ups for one bump; calm's solo highway minute went over budget on it)
                stat("potholes", 1);
            } else if (car.speed > 3) {
                wet.t = Math.max(wet.t, 0.7);
                car.vx *= 0.92; car.vz *= 0.92;
                sfx.splash();
                rumble(0.15, 0.4, 140);
                const v = Math.min(car.speed, 30) / 30;
                for (let i = 0; i < 24; i++) car.fx.emit(car.pos.x + rnd(-1, 1), 0.3, car.pos.z + rnd(-1, 1), rnd(-4, 4) * v, rnd(2, 5) * v + 1, rnd(-4, 4) * v, 0.35, 0.6, pick([[0.26, 0.65, 0.96], [0.56, 0.79, 0.98], [0.73, 0.87, 0.98]]));
                // (no "💦 SPLASH!" toast any more: the spray, the sound and Lulu's "wet!" line say it — it landed on top of her line)
                stat("puddles", 1);
            }
            return null;
        },
        dispose() { if (obj.parent) obj.parent.remove(obj); },
    });
    return E;
}
export const wet = { t: 0 };
defineEvent("puddle", { label: "Puddle", emoji: "💦", models: [], spawn: spawnPuddle });
defineEvent("pothole", { label: "Pothole", emoji: "🕳️", models: ["pothole"], spawn: o => spawnPuddle(Object.assign({ pothole: true }, o)) });

// ── the work zone: a closed lane that switches sides ────────────────────────
/** Start (or force) a construction stretch from s0 to s1. */
export async function startWorkZone(s0, s1, rand = Math.random) {
    // (rand: the shared highway's zones pass a seeded one — the same closed lanes for everyone)
    await need(["cone", "barrier", "arrowboard", "roadevents_worker"]);
    ensurePool();
    const W = { s0, s1, genS: s0, segs: [], props: [], lane: rand() < 0.6 ? 1 : 0 };
    // plan the segments (closed lane alternates; 35 m tapers)
    let a = s0 + 40;
    while (a < s1 - 80) {
        const len = Math.min(160 + rand() * 80, s1 - 40 - a);
        W.segs.push({ a, b: a + len, closed: W.lane, built: false });
        W.lane = 1 - W.lane;
        a += len + 30;
    }
    for (const sg of W.segs) {
        const open = LANES_OURS[1 - sg.closed];
        const f = { s: sg.b, lanes: [open], len: sg.b - sg.a + 70, speed: 15 };
        funnels.add(f);
        sg.funnel = f;
    }
    const group = new THREE.Group();
    ctx.scene.add(group);
    count("workZones");
    addActor({
        foot: true, workZone: W,
        update(dt) {
            const car = ctx.car;
            for (const sg of W.segs) if (!sg.built && sg.a < car.s + 330) buildSeg(W, sg, group);
            for (const p of W.props) if (p.blink) p.blink(ctx.time);
            return car.s < s1 + 120;
        },
        collide(car) {
            let w = 0;
            for (const p of W.props) {
                if (!p.solid || Math.abs(p.s - car.s) > 6) continue;
                w = Math.max(w, solid(p.x, p.z, p.r));
            }
            return w > 2 ? { impact: w * 0.9, why: "Lulu vs. the road crew's barricade", source: "construction" } : null;
        },
        dispose() { for (const m of W.amber || []) freeMaterial(m); for (const sg of W.segs) if (sg.funnel) funnels.delete(sg.funnel); if (group.parent) group.parent.remove(group); },
    });
    return W;
}
function buildSeg(W, sg, group) {
    sg.built = true;
    const right = sg.closed === 1;                 // closing the right (outer) lane?
    const edge = right ? 7.0 : 0.25, line = right ? 3.85 : 3.15, mid = right ? 5.3 : 1.7;
    // taper in, straight run, taper out
    for (let s = sg.a; s <= sg.b; s += 6.5) {
        const k = clamp((s - sg.a) / 35, 0, 1) * clamp((sg.b - s) / 20, 0, 1);
        addCone(s, edge + (line - edge) * k, { zone: true });
    }
    // flashing arrow board at the start of the closure, in the closed lane
    const ab = cloneWithColors(models[K("arrowboard")]);
    place(ab, sg.a + 4, right ? 7.6 : 1.4, Math.PI);
    if (right) ab.scale.x = -1;          // arrow points to the open lane
    group.add(ab);
    const amber = [];
    ab.traverse(o => { if (o.isMesh && o.material.name === "NeonAmber") { o.material = o.material.clone(); amber.push(o.material); (W.amber || (W.amber = [])).push(o.material); } });
    const p0 = pt(sg.a + 4, right ? 7.6 : 1.4);
    W.props.push({ s: sg.a + 4, x: p0.x, z: p0.z, r: 1.1, solid: true, blink: t => { for (const m of amber) m.emissiveIntensity = Math.sin(t * 7) > 0 ? 3 : 0.1; } });
    // barricades + workers inside the closed lane
    for (let s = sg.a + 45; s < sg.b - 25; s += rnd(38, 55)) {
        const b = cloneWithColors(models[K("barrier")]);
        place(b, s, mid + rnd(-0.6, 0.6), Math.PI + rnd(-0.2, 0.2));
        group.add(b);
        const p = pt(s, mid);
        W.props.push({ s, x: p.x, z: p.z, r: 0.8, solid: true });
        if (Math.random() < 0.55) {
            const ped = addPed({ s: s + rnd(4, 9), d: mid + rnd(-0.8, 0.8), kind: "worker", model: "roadevents_worker" });
            if (ped) ped.faceYaw = pick([Math.PI / 2, -Math.PI / 2, Math.PI]);
        }
    }
}
export function inWorkZone(s) { return R.zone === "construction" && s >= R.zoneS0 && s <= R.zoneS1; }
/** Is a work zone's cone within `ahead` metres in front of highway metre s (on our side)? (features/dealers' self-drive
 *  hands the wheel back before a construction zone.) */
export function zoneAhead(s, ahead = 150) {
    for (const c of cones) if (c.zone && !c.down && c.s > s && c.s - s < ahead && c.d > -0.5) return true;
    return false;
}
