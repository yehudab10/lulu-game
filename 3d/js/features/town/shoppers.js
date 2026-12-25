// features/town — 🛍️ SHOPPERS GO IN AND OUT OF THE SHOPS (coordinator 2026-12-04, the held job: townspeople walking THROUGH
// doors instead of popping). Near her, an OPEN storefront (features/storefronts) now and then has a customer: one walks up the
// sidewalk to its door, the door swings open (features/town/doors.js › openDoor), she steps in and is gone inside; or the door
// opens, someone steps out of the shop and walks off along the sidewalk. Never a house door (homes' doors mean knock / sneak).
//   • WHEN: each shop has a 30 s slot; a hash of (shop, slot) picks "in", "out" or nothing, and when in the slot — on the world
//     clock online, so two players by the same shop see the same customer go in at the same moment; the device's clock offline
//   • NO POP-INS: a walker in starts further along the sidewalk, only where the camera can't see the spot; one coming out starts
//     INSIDE, hidden, and shows as the door opens; at the end of her walk she goes only once she's out of view (or far)
//   • BUDGET: ≤ 3 at once, only within 45 m of her, pooled people (features/rides' cast), nothing per frame when nobody's near;
//     never while she's in a room
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { borrowPerson, returnPerson } from "../rides/common.js";
import { models } from "../../models.js";

export const SHOP = { slot: 30, near: 45, max: 3, odds: 0.5, speed: 1.25, walk: 4.6, along: 13, outAlong: 12, life: 30 };
const SP = { list: [], t: 0, inRoom: false, seen: new Set(), log: [] };
const KEYS = ["npcWoman", "npcMan", "npcWoman", "npcKid"];

const hash01 = (s, n) => { let h = 2166136261; const k = String(s) + ":" + n; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** The clock everyone agrees on online (the world's), the device's offline — seconds. */
const clock = () => (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock ? ctx.worldClock.now() : Date.now()) / 1000;
/** The shop's plan for slot n: null, or { kind: "in" | "out", at (s into the slot), side (±1), key (model) }. */
export function planOf(id, n) {
    const r = hash01(id, n);
    if (r > SHOP.odds) return null;
    return { kind: hash01(id + "k", n) < 0.5 ? "in" : "out", at: 3 + hash01(id + "t", n) * (SHOP.slot - 12), side: hash01(id + "s", n) < 0.5 ? -1 : 1, key: KEYS[Math.floor(hash01(id + "m", n) * KEYS.length)] };
}

on("interior:enter", () => { SP.inRoom = true; });
on("interior:leave", () => { SP.inRoom = false; });
on("town:leave", () => { for (const s of SP.list) returnPerson(s.p); SP.list.length = 0; SP.seen.clear(); });

const _fr = new THREE.Frustum(), _m4 = new THREE.Matrix4(), _v = new THREE.Vector3();
function seen(x, z) {
    const cam = ctx.camera; if (!cam) return true;
    _m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_m4);
    return _fr.containsPoint(_v.set(x, 1, z)) && Math.hypot(x - cam.position.x, z - cam.position.z) < 120;
}

/** Start shop f's customer (door: { i, x, z, nx, nz } world, n = street side). → true if one started. */
function start(f, door, pl, key) {
    if (!models[pl.key] || SP.list.length >= SHOP.max) return false;
    const nl = Math.hypot(door.nx, door.nz) || 1, nx = door.nx / nl, nz = door.nz / nl, tx = nz, tz = -nx;
    const P = (out, along) => ({ x: door.x + nx * out + tx * along, z: door.z + nz * out + tz * along });
    let path;
    if (pl.kind === "in") {
        // from along the sidewalk, out of sight — this side, or else the other
        let side = pl.side, a = P(SHOP.walk, side * SHOP.along);
        if (seen(a.x, a.z)) { side = -side; a = P(SHOP.walk, side * SHOP.along); if (seen(a.x, a.z)) return false; }
        path = [a, P(SHOP.walk, side * 1.5), P(1.3, 0), P(-0.9, 0)];
    } else {
        path = [P(-0.7, 0), P(1.4, 0), P(SHOP.walk, pl.side * 2), P(SHOP.walk, pl.side * SHOP.outAlong)];
    }
    const p = borrowPerson(pl.key);
    if (!p) return false;
    p.obj.position.set(path[0].x, 0, path[0].z);
    p.obj.visible = pl.kind === "in";
    SP.list.push({ p, f: f.id, door, path, k: 1, kind: pl.kind, t: 0, opened: false, key });
    SP.log.push({ f: f.id, kind: pl.kind, t: +ctx.time.toFixed(1) }); if (SP.log.length > 20) SP.log.shift();
    return true;
}
function step(s, dt) {
    s.t += dt;
    const o = s.p.obj, tgt = s.path[s.k];
    // the door: opened as she reaches it (in), or as she comes out (out) — the leaf hung on the far edge from her
    if (!s.opened && ctx.doors && ctx.doors.open && (s.kind === "out" || s.k >= 3 || Math.hypot(o.position.x - s.door.x, o.position.z - s.door.z) < 1.8)) {
        s.opened = true; ctx.doors.open(s.door.i, false, "shopper", { x: o.position.x, z: o.position.z }, { hold: 1.6 });
        if (s.kind === "out") o.visible = true;
    }
    if (!tgt) return false;
    const dx = tgt.x - o.position.x, dz = tgt.z - o.position.z, d = Math.hypot(dx, dz);
    if (d < 0.08) { s.k++; if (s.kind === "in" && s.k >= s.path.length) return false; if (s.kind === "out" && s.k >= s.path.length) { s.done = true; } return true; }
    const v = Math.min(d, SHOP.speed * dt);
    o.position.x += dx / d * v; o.position.z += dz / d * v;
    o.rotation.y = Math.atan2(dx, dz);
    s.p.update(dt, { walk: 1 });
    return true;
}
hook("prerender", dt => {
    if (!ctx.town || !ctx.town.active || !ctx.enabled("town")) return;
    // the walkers
    for (let i = SP.list.length - 1; i >= 0; i--) {
        const s = SP.list[i], o = s.p.obj;
        let keep = !SP.inRoom && step(s, dt || 0.016);
        // (one walking off: gone once she's out of view, or far, or her time's up — never in plain sight)
        if (keep && s.done && (!seen(o.position.x, o.position.z) || s.t > SHOP.life)) keep = false;
        if (keep && s.t > SHOP.life * 2) keep = false;
        if (!keep) { returnPerson(s.p); SP.list.splice(i, 1); }
    }
    // the schedule (once a second)
    if ((SP.t += dt || 0.016) < 1) return;
    SP.t = 0;
    if (SP.inRoom || !ctx.storefronts || !ctx.storefronts.fronts || !ctx.doors || !ctx.doors.list) return;
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!me) return;
    const T = clock(), n = Math.floor(T / SHOP.slot), into = T - n * SHOP.slot;
    let doors = null;
    for (const f of ctx.storefronts.fronts()) {
        if (!f.door || f.state !== "open" || Math.hypot(f.door.x - me.x, f.door.z - me.z) > SHOP.near) continue;
        const pl = planOf((ctx.town.id || "") + ":" + f.id, n);
        if (!pl || into < pl.at || into > pl.at + 3) continue;       // (its moment: a 3 s window, then the slot's done)
        const key = f.id + ":" + n;
        if (SP.seen.has(key) || SP.list.some(s => s.f === f.id)) continue;
        SP.seen.add(key); if (SP.seen.size > 200) SP.seen.clear();
        doors = doors || ctx.doors.list();
        let best = null, bd = 7;
        for (const d of doors) { const dd = Math.hypot(d.x - f.door.x, d.z - f.door.z); if (dd < bd) { bd = dd; best = d; } }
        if (!best) continue;
        start(f, best, pl, key);
    }
});

export const shoppersDebug = { SP, SHOP, planOf, clock, start: (fid, kind = "in", side = 1) => {
    const f = ctx.storefronts.fronts().find(x => x.id === fid); if (!f) return false;
    let best = null, bd = 7; for (const d of ctx.doors.list()) { const dd = Math.hypot(d.x - f.door.x, d.z - f.door.z); if (dd < bd) { bd = dd; best = d; } }
    return !!best && start(f, best, { kind, at: 0, side, key: "npcWoman" }, "test:" + fid + ":" + ctx.time);
} };
ctx.shoppers = { debug: shoppersDebug };
