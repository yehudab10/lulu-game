// features/life — 🌙 NIGHT MOMENTS (ci/nightlife — the owner: "make the towns feel different after dark"; nothing pays but
// an earn "first", nothing pops up: things to SEE and hear). In a town, once it's properly dark:
//   🦝 GARBAGE NIGHT — a few houses have their trash can out by the front walk (the same houses for everyone: hashed off the
//      house's id); walk (or roll slowly) up to one and, now and then, a raccoon pops its head out, stares at her, and
//      scurries off across the lawn. The can rattles. Once a can a night.
//   💡 MOTION-SENSOR PORCH LIGHTS — about one house in four: walk past its front path and its porch light clicks on (a warm
//      lamp over the door + a pool of light), then goes off again a while after she's gone.
//   🚂 A FAR TRAIN — its horn, a long way off, on the shared world clock (every screen hears it at the same moment).
//   🍞 THE BAKERY STARTS ITS OVENS before dawn (Midwood's bakery vent puffs twice as hard from ~3:30 to 6:30 — puffs.js).
// Never on Shabbos / Yom Tov / a fast (no garbage night, the motion lights are off for Shabbos, the ovens are cold) — the
// town keeps its own quiet then. Dina's mode / sets / the title: life itself is off there (index.js placeOK).
// Draw calls: one InstancedMesh for the cans, one mesh for the raccoon, one InstancedMesh for the porch lamps (+ their
// pools) — only while it's dark and one is near.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { L, hash01, strHash, rand, clamp } from "./common.js";
import { play } from "./sounds.js";
import { PUFF } from "./puffs.js";

export const NIGHT = {
    dark: 0.6,                                    // atmos.night at / over which the moments happen
    cans: { share: 0.08, R: 70, max: 10, near: 6.5, chance: 0.6 },
    porch: { share: 0.25, r: 4.2, on: 22, max: 6, R: 40 },
    train: { every: 210, at: 37 },                // (world seconds: every 3½ min, 37 s into the period)
    bake: [3.5, 6.5],                             // the bakery's hours before dawn (the sky's clock)
};
export const NT = { cans: null, coon: null, lamps: null, list: [], porch: new Map(), act: null, done: new Set(), night: -1, lastTrain: -1,
    stats: { raccoons: 0, lights: 0, trains: 0, baking: false, cans: 0 } };

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);

/** Shabbos / Yom Tov / a fast: the town's own quiet (no garbage night, the motion lights are off, the ovens are cold). */
function quiet() {
    try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov || d.fast)); } catch (e) { return false; }
}

// ── geometry (code-built, vertex colours, merged) ──────────────────────
function paint(geo, hex) {
    const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k);
    return g;
}
function merge(parts) {
    let n = 0; for (const p of parts) n += p.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let o = 0;
    for (const p of parts) { P.set(p.attributes.position.array, o * 3); N.set(p.attributes.normal.array, o * 3); C.set(p.attributes.color.array, o * 3); o += p.attributes.position.count; }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    return g;
}
const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { geo.scale(sx, sy, sz); if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); geo.translate(x, y, z); return geo; };
/** A kerbside trash can: a green bin with its lid ajar (the raccoon's been at it). */
function canGeo() {
    return merge([
        paint(at(new THREE.CylinderGeometry(0.3, 0.26, 0.95, 10), 0, 0.475, 0), "#2E7D32"),
        paint(at(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 10), 0, 0.96, 0), "#1B5E20"),
        paint(at(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 10), 0.05, 1.03, 0, 0, 0, 0.35), "#388E3C"),
        paint(at(new THREE.BoxGeometry(0.08, 0.04, 0.1), 0, 1.07, 0.2), "#1B5E20"),
    ]);
}
/** The raccoon: grey, a black bandit mask, a ringed tail. Faces +z. */
function coonGeo() {
    const parts = [
        paint(at(new THREE.SphereGeometry(0.22, 10, 8), 0, 0.22, 0, 0, 0, 0, 1, 0.85, 1.35), "#B0B0B0"),
        paint(at(new THREE.SphereGeometry(0.15, 10, 8), 0, 0.36, 0.3), "#C2C2C2"),
        paint(at(new THREE.CylinderGeometry(0.155, 0.155, 0.07, 10), 0, 0.39, 0.33, Math.PI / 2), "#212121"),        // the mask
        paint(at(new THREE.SphereGeometry(0.05, 6, 5), 0, 0.33, 0.46), "#212121"),                                  // the nose
        paint(at(new THREE.SphereGeometry(0.03, 6, 5), -0.06, 0.4, 0.43), "#FFFFFF"),
        paint(at(new THREE.SphereGeometry(0.03, 6, 5), 0.06, 0.4, 0.43), "#FFFFFF"),
        paint(at(new THREE.ConeGeometry(0.05, 0.09, 5), -0.09, 0.5, 0.28), "#616161"),
        paint(at(new THREE.ConeGeometry(0.05, 0.09, 5), 0.09, 0.5, 0.28), "#616161"),
    ];
    for (let i = 0; i < 5; i++) parts.push(paint(at(new THREE.CylinderGeometry(0.07 - i * 0.008, 0.07 - i * 0.008, 0.08, 8), 0, 0.26 + i * 0.03, -0.3 - i * 0.075, -1.0), i % 2 ? "#212121" : "#BDBDBD"));
    return merge(parts);
}
const MAT = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.05 });

function build() {
    if (NT.cans || !ctx.scene) return;
    NT.cans = new THREE.InstancedMesh(canGeo(), MAT(), NIGHT.cans.max);
    NT.cans.count = 0; NT.cans.frustumCulled = false; NT.cans.name = "nightCans";
    NT.coon = new THREE.Mesh(coonGeo(), MAT()); NT.coon.visible = false; NT.coon.name = "nightRaccoon"; NT.coon.scale.setScalar(1.25);
    // the porch lamps: a glowing disc over the door + a soft pool on the ground, one instanced quad each (additive)
    const lamp = new THREE.PlaneGeometry(1, 1);
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,236,179,1)"); gr.addColorStop(0.35, "rgba(255,214,120,0.55)"); gr.addColorStop(1, "rgba(255,200,100,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    NT.lamps = new THREE.InstancedMesh(lamp, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }), NIGHT.porch.max * 2 + 2);
    NT.lamps.count = 0; NT.lamps.frustumCulled = false; NT.lamps.name = "nightPorch";
    ctx.scene.add(NT.cans, NT.coon, NT.lamps);
}
export function nightClear() {
    for (const k of ["cans", "coon", "lamps"]) {
        const o = NT[k]; if (!o) continue;
        o.removeFromParent(); o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); if (o.dispose && o.isInstancedMesh) o.dispose();
        NT[k] = null;
    }
    NT.list = []; NT.porch.clear(); NT.act = null;
}
export function nightHide() { if (NT.cans) NT.cans.visible = false; if (NT.coon) NT.coon.visible = false; if (NT.lamps) NT.lamps.visible = false; }

/** The houses near her that put a can out / have a motion light (the town's homes, hashed by id). */
let pickT = 0;
function pickHouses() {
    const H = ctx.homes && ctx.homes.homes ? ctx.homes.homes() : [];
    const cans = [], lights = [];
    for (const h of H) {
        const ap = h.ap, d = ap ? Math.hypot(ap.x - L.x, ap.z - L.z) : 1e9;
        if (!ap || ap.nx == null || d > NIGHT.cans.R) continue;
        const k = strHash(h.key || String(h.i));
        if (hash01(k, 7) < NIGHT.cans.share) cans.push({ key: h.key, d, x: ap.x + ap.ux * 1.15 + ap.nx * 0.4, z: ap.z + ap.uz * 1.15 + ap.nz * 0.4, nx: ap.nx, nz: ap.nz, rot: hash01(k, 9) * 6.28 });
        if (hash01(k, 11) < NIGHT.porch.share && h.door) lights.push({ key: h.key, d, ap, door: h.door });
    }
    cans.sort((a, b) => a.d - b.d);
    NT.list = cans.slice(0, NIGHT.cans.max);
    NT.lightSpots = lights;
    NT.stats.cans = NT.list.length;
}

// ── 🦝 the raccoon ─────────────────────────────────────────────────────
function startCoon(c) {
    NT.done.add(c.key);
    const dx = L.x - c.x, dz = L.z - c.z;
    NT.act = { c, t: 0, look: Math.atan2(dx, dz), away: Math.atan2(-c.nx, -c.nz) + rand(-0.5, 0.5) };
    play("lifeRattle", { x: c.x, y: 0.9, z: c.z }, { gain: 0.9 });
    NT.stats.raccoons++;
    emit("life:raccoon", { key: c.key });
    try { if (ctx.earn && ctx.earn.first) ctx.earn.first("raccoon", "Garbage night: you met a raccoon"); } catch (e) { /* */ }
}
function tickCoon(dt) {
    const A = NT.act, o = NT.coon;
    if (!A || !o) { if (o) o.visible = false; return; }
    A.t += dt;
    const c = A.c, t = A.t;
    o.visible = true;
    if (t < 0.35) { o.position.set(c.x, 0.72 + (t / 0.35) * 0.45, c.z); o.rotation.set(0, A.look, 0); }          // pops up out of the can
    else if (t < 1.8) { o.position.set(c.x, 1.17 + Math.sin(t * 9) * 0.015, c.z); o.rotation.set(0, A.look + Math.sin(t * 3) * 0.25, 0); }   // stares at her
    else if (t < 2.2) { const u = (t - 1.8) / 0.4; o.position.set(c.x + Math.sin(A.away) * u * 0.8, 1.17 - u * 1.17 + Math.sin(u * Math.PI) * 0.4, c.z + Math.cos(A.away) * u * 0.8); o.rotation.set(0, A.away, 0); }  // hops out
    else if (t < 3.8) { const u = (t - 2.2) / 1.6, r = 0.8 + u * 7; o.position.set(c.x + Math.sin(A.away) * r, Math.abs(Math.sin(t * 14)) * 0.06, c.z + Math.cos(A.away) * r); o.rotation.set(0, A.away, 0); }   // scurries off over the lawn
    else { o.visible = false; NT.act = null; }
}

// ── 💡 the porch lights ─────────────────────────────────────────────────
function tickPorch(dt) {
    const now = L.time;
    if (L.foot && NT.lightSpots) for (const s of NT.lightSpots) {
        if (Math.hypot(s.ap.x - L.x, s.ap.z - L.z) > NIGHT.porch.r) continue;
        const was = NT.porch.get(s.key);
        if (!was || now > was.until - NIGHT.porch.on + 3) {
            if (!was || now > was.until) { play("lifeClick", { x: s.door.x, y: 2.4, z: s.door.z }, { gain: 0.8 }); NT.stats.lights++; }
            NT.porch.set(s.key, { s, until: now + NIGHT.porch.on, from: was && now <= was.until ? was.from : now });
        }
    }
    const M = NT.lamps;
    let n = 0;
    for (const [k, p] of NT.porch) {
        if (now > p.until + 0.6) { NT.porch.delete(k); continue; }
        if (n >= NIGHT.porch.max * 2) break;
        const on = clamp(Math.min((now - p.from) / 0.12, (p.until + 0.6 - now) / 0.6)), s = p.s, ap = s.ap;
        const lx = s.door.x + ap.nx * 0.35, lz = s.door.z + ap.nz * 0.35, face = Math.atan2(ap.nx, ap.nz);
        // the lamp over the door
        _q.setFromAxisAngle(UP, face); _m.compose(_v.set(lx, 2.45, lz), _q, _s.set(0.9 * on, 0.9 * on, 1)); M.setMatrixAt(n++, _m);
        // its pool on the path
        _q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, face)); _m.compose(_v.set(s.door.x + ap.nx * 1.6, 0.04, s.door.z + ap.nz * 1.6), _q, _s.set(3.2 * on, 3.2 * on, 1)); M.setMatrixAt(n++, _m);
    }
    // 👀 the raccoon's eyes catch the light — two tiny glows on the same instanced quads (no draw call of their own)
    const o = NT.coon;
    if (o && o.visible && n + 2 <= M.instanceMatrix.count) {
        o.updateMatrixWorld(true);
        for (const ex of [-0.06, 0.06]) {
            _v.set(ex, 0.4, 0.45).applyMatrix4(o.matrixWorld);
            _q.copy(ctx.camera.quaternion); _m.compose(_v, _q, _s.set(0.14, 0.14, 1)); M.setMatrixAt(n++, _m);
        }
    }
    M.count = n; M.visible = n > 0;
    if (n) M.instanceMatrix.needsUpdate = true;
}

// ── 🚂 the far train ─────────────────────────────────────────────────────
function tickTrain() {
    const W = ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now();      // (ms, the shared clock)
    const sec = W / 1000;
    const slot = Math.floor((sec - NIGHT.train.at) / NIGHT.train.every);
    if (NT.lastTrain < 0) { NT.lastTrain = slot; return; }
    if (slot === NT.lastTrain) return;
    NT.lastTrain = slot;
    const a = hash01(slot, 3) * Math.PI * 2;
    if (play("lifeTrain", { x: L.x + Math.cos(a) * 110, y: 4, z: L.z + Math.sin(a) * 110 }, { gain: 1 })) { NT.stats.trains++; emit("life:train", {}); }
}

// ── per frame ────────────────────────────────────────────────────────────
export function tickNight(dt) {
    const dark = L.town && L.night >= NIGHT.dark && !quiet();
    // 🍞 the bakery fires its ovens before dawn (puffs.js reads it)
    let h = 12; try { h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : 12; } catch (e) { /* */ }
    PUFF.dawnBake = L.town && !quiet() && h >= NIGHT.bake[0] && h < NIGHT.bake[1];
    NT.stats.baking = PUFF.dawnBake;
    if (!dark) { nightHide(); NT.act = null; NT.porch.clear(); if (L.night < 0.2) NT.done.clear(); return; }
    build();
    if (!NT.cans) return;
    if ((pickT -= dt) <= 0) { pickT = 0.8; pickHouses(); }
    // the cans
    const C = NT.cans;
    let n = 0;
    for (const c of NT.list) {
        _q.setFromAxisAngle(UP, c.rot); _m.compose(_v.set(c.x, 0, c.z), _q, _s.set(1, 1, 1)); C.setMatrixAt(n++, _m);
        // a raccoon? (walking up / rolling by slowly, once a can a night, one at a time)
        if (!NT.act && !NT.done.has(c.key) && L.speed < 4 && Math.hypot(c.x - L.x, c.z - L.z) < NIGHT.cans.near) {
            if (hash01(strHash(c.key), 13) < NIGHT.cans.chance) startCoon(c); else NT.done.add(c.key);
        }
    }
    C.count = n; C.visible = n > 0; if (n) C.instanceMatrix.needsUpdate = true;
    tickCoon(dt);
    tickPorch(dt);
    if (!L.quiet) tickTrain();
}
export function nightInfo() {
    return Object.assign({ cans: NT.list.length, porchOn: NT.porch.size, raccoonOut: !!NT.act, lightSpots: (NT.lightSpots || []).length,
        draws: [NT.cans && NT.cans.visible, NT.coon && NT.coon.visible, NT.lamps && NT.lamps.visible].filter(Boolean).length }, NT.stats);
}
