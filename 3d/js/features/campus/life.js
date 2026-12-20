// features/campus/life.js — 🍊 KUMQUAT PARK's people, on the world clock (way (a): 0 messages — every screen sees the same
// commuters in the same places): Rafi the guard at his booth (he waves visitors to the visitor centre), the staff on the walks
// by the hour (in from the lot in the morning, round the lawn and to the cafeteria at lunch, out in the evening; nobody at night
// or on Shabbos / Yom Tov), a few on scooters round the ring walk. Built when she's within ~260 m of a copy, dropped past 320.
// The crowd is homes' instanced rig (~5 draws a body type; LOW: one body type, fewer people).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { Rig, LodCrowd } from "../homes/rig.js";
import { worldNow, holyNow } from "../storefronts/hours.js";
import { local, sayAt } from "../world/places.js";
import { BOOTH, LOT, PATHS, RING, ATRIUM, CAFE, VISITOR, KEYNOTE, HOURS, CROWD, L } from "./data.js";

export const LIFE = { spot: null, guard: null, rigs: {}, group: null, walkers: [], scoots: null, t: 0, said: 0, force: {}, drawn: 0, err: null };
const PERSON = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
const LOOKS = { man: "npcMan", woman: "npcWoman" };
const TOPS = ["#f4f1ea", "#37474f", "#ff8a3d", "#5c6bc0", "#26a69a", "#8d6e63", "#90a4ae", "#ef5350", "#263238"];
const h01 = (s, i) => { let h = 2166136261; const str = s + ":" + i; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const low = () => ((ctx.gfx && ctx.gfx.tier) || "medium") === "low";

/** The shared clock in seconds: the world clock online, a 🎉 party's clock, else her own. */
export function clockS() {
    try {
        if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000;
        if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) return ctx.party.clock() / 1000;
    } catch (e) { /* her own clock */ }
    return ctx.time || 0;
}
/** The world's hour (the sky's day in a Cruise; the device's elsewhere). */
export function worldHour() {
    if (LIFE.force.hour != null) return LIFE.force.hour;
    const d = worldNow();
    return d.getHours() + d.getMinutes() / 60;
}
/** Shabbos / Yom Tov: the park is shut (nobody comes in, the gate is down). */
export function isShut() {
    if (LIFE.force.shut != null) return !!LIFE.force.shut;
    return holyNow();
}
/** How busy the walks are at hour h (0 … 1): the morning in, lunch, the evening out; nobody at night. */
export function busyAt(h) {
    if (isShut()) return 0;
    if (h < 6.5 || h >= 21) return 0;
    let k = 0.35;
    if (h >= HOURS.arrive[0] && h < HOURS.arrive[1]) k = 0.95;
    else if (h >= HOURS.lunch[0] && h < HOURS.lunch[1]) k = 0.85;
    else if (h >= HOURS.leave[0] && h < HOURS.leave[1]) k = 0.9;
    else if (h < HOURS.arrive[0] || h >= HOURS.leave[1]) k = 0.15;
    return k;
}

// ── the routes (model-local polylines) ──
const ell = (rx, rz, th) => [RING.x + Math.sin(th) * rx, RING.z + Math.cos(th) * rz];
function ringRoute(n = 48) { const P = PATHS.ring, out = []; for (let i = 0; i <= n; i++) out.push(ell(P.rx, P.rz, i / n * Math.PI * 2)); return out; }
const ROUTES = {
    // the lot → the spine → round the kumquat → the atrium (in the morning, back in the evening: ping-pong)
    spine: { pts: [[-22, 44], [-8, 33], [0, 27], [0, 2], [0, -44], [-7.5, -51], [-7.5, -61], [0, -68], [0, -100]], loop: false },
    spine2: { pts: [[24, 44], [9, 33], [1.2, 27], [1.2, 2], [1.2, -44], [7.5, -51], [7.5, -61], [1.2, -68], [1.2, -100]], loop: false },
    ring: { pts: ringRoute(), loop: true },
    // the cafeteria ⇄ the atrium along the ring walk
    cafe: { pts: (() => { const out = [[CAFE.door.x - 0.8, CAFE.door.z], [PATHS.ring.rx + 0.6, -56]]; for (let i = 0; i <= 12; i++) out.push(ell(PATHS.ring.rx - 0.6, PATHS.ring.rz - 0.6, Math.PI / 2 + i / 12 * Math.PI / 2)); out.push([2, ATRIUM.door.z + 0.5]); return out; })(), loop: false },
    // the plaza: the visitor centre ⇄ the keynote hall
    plaza: { pts: [[VISITOR.door.x, VISITOR.door.z + 2.4], [-20, 26.5], [0, 25], [20, 26.5], [KEYNOTE.door.x, KEYNOTE.door.z + 1.6]], loop: false },
};
for (const R of Object.values(ROUTES)) { R.len = 0; R.seg = []; for (let i = 1; i < R.pts.length; i++) { const l = Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]); R.seg.push(l); R.len += l; } }
/** Where on route R at distance u along it (ping-pong when not a loop) → { x, z, rot } (model-local). */
function routeAt(R, u, out = {}) {
    let d = u % (R.loop ? R.len : 2 * R.len); if (d < 0) d += R.loop ? R.len : 2 * R.len;
    let back = false;
    if (!R.loop && d > R.len) { d = 2 * R.len - d; back = true; }
    let i = 0; while (i < R.seg.length - 1 && d > R.seg[i]) { d -= R.seg[i]; i++; }
    const a = R.pts[i], b = R.pts[i + 1], t = R.seg[i] ? Math.min(1, d / R.seg[i]) : 0;
    out.x = a[0] + (b[0] - a[0]) * t; out.z = a[1] + (b[1] - a[1]) * t;
    const dx = (b[0] - a[0]) * (back ? -1 : 1), dz = (b[1] - a[1]) * (back ? -1 : 1);
    out.rot = Math.atan2(dx, dz);
    return out;
}
/** Who walks where (pure: the same list on every screen). */
const WALKERS = [];
{
    const plan = [["spine", 6], ["spine2", 5], ["ring", 5], ["cafe", 4], ["plaza", 2]];
    let i = 0;
    for (const [route, n] of plan) for (let k = 0; k < n; k++, i++) {
        const r = h01("kq", i), look = r < 0.5 ? "woman" : "man";
        WALKERS.push({ i, route, look, at: h01("at", i), speed: CROWD.walk * (0.85 + h01("sp", i) * 0.3), gate: h01("gate", i), side: (h01("sd", i) - 0.5) * 1.4,
            colors: { top: new THREE.Color(TOPS[Math.floor(h01("t", i) * TOPS.length)]), bot: new THREE.Color(look === "woman" ? "#263238" : h01("b", i) < 0.5 ? "#37474f" : "#212121"), hair: new THREE.Color(["#3e2723", "#5d4037", "#212121", "#8d6e63"][Math.floor(h01("h", i) * 4)]) } });
    }
    for (let k = 0; k < CROWD.scooters; k++, i++) WALKERS.push({ i, route: "ring", look: "man", scoot: true, at: k / CROWD.scooters, speed: CROWD.scoot, gate: h01("gate", i) * 0.6, side: -0.9,
        colors: { top: new THREE.Color(TOPS[Math.floor(h01("t", i) * TOPS.length)]), bot: new THREE.Color("#37474f"), hair: new THREE.Color("#3e2723") } });
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _dp = new THREE.Vector3(), _p = {}, _w = {};
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));

function build(sp) {
    LIFE.spot = sp;
    LIFE.group = new THREE.Group(); LIFE.group.name = "CampusLife";
    ctx.scene.add(LIFE.group);
    const keys = low() ? ["man"] : ["man", "woman"];
    for (const k of keys) if (models[LOOKS[k]]) { LIFE.rigs[k] = new Rig(models[LOOKS[k]], PERSON, CROWD.max + CROWD.scooters, { name: "campus-" + k }); LIFE.group.add(LIFE.rigs[k].group); }
    // (past CROWD.near m from her: homes' 70-triangle crowd figure, one draw for all of them)
    LIFE.lod = new LodCrowd(CROWD.max + CROWD.scooters); LIFE.group.add(LIFE.lod.im);
    // the scooters: one instanced merged deck + stem + bar
    const g = new THREE.BoxGeometry(0.16, 0.06, 0.9); g.translate(0, 0.12, 0);
    const stem = new THREE.BoxGeometry(0.05, 1.0, 0.05); stem.translate(0, 0.6, 0.38);
    const bar = new THREE.BoxGeometry(0.5, 0.05, 0.05); bar.translate(0, 1.1, 0.38);
    const geo = mergeBoxes([g, stem, bar]);
    LIFE.scoots = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#2f3438", roughness: 0.6 }), CROWD.scooters);
    LIFE.scoots.count = 0; LIFE.scoots.frustumCulled = false; LIFE.scoots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    LIFE.group.add(LIFE.scoots);
    LIFE.walkers = WALKERS.filter(w => LIFE.rigs[w.look] || (w.look === "woman" && LIFE.rigs.man)).map(w => Object.assign({}, w, { look: LIFE.rigs[w.look] ? w.look : "man" }));
    // Rafi at the booth
    try {
        if (models.npcMan) {
            const p = spawnPerson("npcMan", { colors: { Top: "#263238", Bottom: "#37474f", Hair: "#212121" } });
            const a = local(sp, BOOTH.guard.x, BOOTH.guard.z, {});
            p.obj.position.set(a.x, 0, a.z); p.obj.rotation.y = sp.rot;
            p.name = L.guardName;
            LIFE.group.add(p.obj);
            LIFE.guard = { p, wave: 0 };
        }
    } catch (e) { console.warn("[campus] guard", e); }
}
function mergeBoxes(list) {
    const pos = [], nor = [], idx = [];
    let base = 0;
    for (const g of list) {
        const p = g.attributes.position, n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
        for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base);
        base += p.count;
        g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    out.setIndex(idx);
    return out;
}
export function drop() {
    for (const r of Object.values(LIFE.rigs)) r.dispose();
    LIFE.rigs = {};
    if (LIFE.scoots) { LIFE.scoots.geometry.dispose(); LIFE.scoots.material.dispose(); LIFE.scoots = null; }
    if (LIFE.lod) { LIFE.lod.dispose(); LIFE.lod = null; }
    if (LIFE.group && LIFE.group.parent) LIFE.group.parent.remove(LIFE.group);
    LIFE.group = null; LIFE.guard = null; LIFE.spot = null; LIFE.walkers = []; LIFE.drawn = 0;
}

function draw(sp, dt) {
    const T = clockS(), h = worldHour(), k = busyAt(h), lowQ = low();
    for (const r of Object.values(LIFE.rigs)) r.begin();
    if (LIFE.lod) LIFE.lod.begin();
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
    let sc = 0, n = 0, far = 0;
    const cap = lowQ ? CROWD.low : CROWD.max;
    for (const w of LIFE.walkers) {
        if (w.gate >= k) continue;
        if (!w.scoot && n >= cap) continue;
        const R = ROUTES[w.route];
        routeAt(R, T * w.speed + w.at * (R.loop ? R.len : 2 * R.len), _p);
        // (keep to the right of the walk: a small sideways offset by her own side)
        const ox = Math.cos(_p.rot) * w.side, oz = -Math.sin(_p.rot) * w.side;
        local(sp, _p.x + ox, _p.z + oz, _w);
        const rot = _p.rot + sp.rot;
        const rig = LIFE.rigs[w.look];
        if (!rig) continue;
        const ph = T * (w.scoot ? 0 : 5.2) + w.i, bob = w.scoot ? 0.16 : Math.abs(Math.cos(ph)) * 0.035;
        _m.compose(_v.set(_w.x, bob, _w.z), q3(0, rot, 0), _s);
        if (LIFE.lod && me && Math.hypot(_w.x - me.x, _w.z - me.z) > CROWD.near) {
            LIFE.lod.add(w, w.colors, _m); far++;
            if (w.scoot && LIFE.scoots) { _m.compose(_v.set(_w.x, 0, _w.z), q3(0, rot, 0), _s); LIFE.scoots.setMatrixAt(sc++, _m); }
            else n++;
            continue;
        }
        const i = rig.add(w, w.colors);
        if (i < 0) continue;
        const s = Math.sin(ph), sw = w.scoot ? 0 : 0.42;
        rig.pose(i, "Body", _m, null, _dp.set(0, 0, 0));
        rig.pose(i, "Arm_L", _m, q3(w.scoot ? -1.1 : -s * sw * 0.8, 0, 0.1));
        rig.pose(i, "Arm_R", _m, q3(w.scoot ? -1.1 : s * sw * 0.8, 0, -0.1));
        rig.pose(i, "Leg_L", _m, q3(s * sw, 0, 0)); rig.pose(i, "Leg_R", _m, q3(-s * sw, 0, 0));
        if (rig.parts._rest) rig.pose(i, "_rest", _m);
        if (w.scoot && LIFE.scoots) { _m.compose(_v.set(_w.x, 0, _w.z), q3(0, rot, 0), _s); LIFE.scoots.setMatrixAt(sc++, _m); }
        if (!w.scoot) n++;
    }
    for (const r of Object.values(LIFE.rigs)) r.end();
    if (LIFE.lod) LIFE.lod.end();
    LIFE.far = far;
    if (LIFE.scoots) { LIFE.scoots.count = sc; LIFE.scoots.instanceMatrix.needsUpdate = true; }
    LIFE.drawn = n + sc;
}

/** Rafi: waves when she walks up, says one line (a bubble — never a pop-up), once a while. */
function guardTick(dt) {
    const G = LIFE.guard;
    if (!G) return;
    G.p.update(dt, { wave: G.wave > 0 });
    G.wave = Math.max(0, G.wave - dt);
    LIFE.said -= dt;
    const F = ctx.foot;
    if (!F || !F.active || !F.pos || ctx.state !== "footRun") return;
    const d = Math.hypot(F.pos.x - G.p.obj.position.x, F.pos.z - G.p.obj.position.z);
    // (he turns to her when she's near)
    if (d < 14) { const want = Math.atan2(F.pos.x - G.p.obj.position.x, F.pos.z - G.p.obj.position.z); let dy = want - G.p.obj.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.p.obj.rotation.y += dy * Math.min(1, dt * 3); }
    if (d < 7 && LIFE.said <= 0) {
        LIFE.said = 40;
        G.wave = 1.6;
        const h = worldHour(), pool = isShut() ? L.guardShut : (h < 6.5 || h >= 21) ? L.guardNight : L.guardWave;
        const line = pool[Math.floor(Math.random() * pool.length)];
        sayAt(line, G.p.obj, { who: L.guardName, y: 2.25, dur: 3.4 });
        emit("campus:guard", { line });
    }
}

let loading = false;
/** Build near a copy, drop far from it; each frame: the crowd + Rafi. */
export function tick(dt, nearSpot) {
    const sp = nearSpot(LIFE.spot ? 320 : 260);
    if (!sp || (ctx.G && ctx.G.mode === "dina")) { if (LIFE.group) drop(); return; }
    if (LIFE.spot && LIFE.spot !== sp) drop();
    if (!LIFE.group) {
        if (loading) return;
        if (!models.npcMan || !models.npcWoman) { loading = true; ensureModels(Object.values(LOOKS)).then(() => { loading = false; }).catch(() => { loading = false; }); return; }
        build(sp);
        emit("campus:near", { s: sp.s });
    }
    LIFE.t += dt;
    draw(sp, dt);
    guardTick(dt);
}
export const lifeDebug = { ROUTES, WALKERS, routeAt, busyAt };
