// features/town — the PARKED CARS, made real. Every kerbside / driveway / jammed car is baked into the
// merged clusters (kit.js: cheap) with two collider circles (build.js › parkedCar), and TAGGED, so one of
// them can be lifted out of the merge into a real model when it matters:
//   • she bumps one (driving): it lifts out, gets shoved (a slide + a spin + a rock on its springs) and its
//     alarm whoops — the colliders move with it;
//   • she walks up to one (on foot): it lifts out and joins foot's parked cars (ctx.foot.addParked), so the
//     ✋ offers 🚗 HOTWIRE CAR exactly like a car on the highway's shoulder — win the minigame and she drives
//     off in it (it's gone from the kerb for the rest of the visit), fumble it and the alarm goes off.
// An untouched car goes back into the merge once she's walked on (a shoved one stays a real car).
import { ctx, emit } from "../../core/ctx.js";
import { models, cloneWithColors } from "../../models.js";
import { hideTagged } from "./kit.js";
import { NEAR_OF } from "./build.js";
import { nearCarObject, dropCarObject, shellOf } from "./carshape.js";
import { PL, toLocal, toWorld, wH } from "./plan.js";
import * as SFX from "./sfx.js";

export const PK = { T: null, live: new Set(), footT: 0, hits: 0, taken: 0 };
/** The model she drives off in (the parked one is a light LOD). */
const SHELL = { town_minivan_lod: "town_minivan", town_mw_sedan_lod: "sedan" };
const shellKey = k => SHELL[k] || (models[k.replace(/_lod$/, "")] ? k.replace(/_lod$/, "") : "sedan");
const NEAR = 10, FAR = 24, SHOW = 140;
const _l = {};

export function setupParked(T) {
    PK.T = T; PK.live.clear(); PK.footT = 0;
    const town = (ctx.town && ctx.town.id) || "";
    T.pcars.forEach((pc, i) => {
        for (const c of pc.cols) c.onHit = imp => { bump(pc, imp); };
        // 🔧 ci/repairs: its key + where it belongs; shoved last visit and nobody's come yet → still where it ended up
        pc.rkey = `pk:${town}:${i}`;
        if (pc.hx == null) { pc.hx = pc.x; pc.hz = pc.z; pc.hrot = pc.rot; }
        if (pc.kept) { pc.kept = pc.gone = false; pc.x = pc.hx; pc.z = pc.hz; pc.rot = pc.hrot; for (const c of pc.cols) c.off = false; syncCols(pc); hideTagged(pc.tag, false); }          // (keepClear: asked afresh every visit)
        // (taken last visit and nobody's parked there yet → the spot's still empty)
        if (repairsOn() && ctx.repairs.broken("pg:" + pc.rkey)) { pc.gone = true; for (const c of pc.cols) c.off = true; hideTagged(pc.tag, true); return; }
        const r = repairsOn() && ctx.repairs.get(pc.rkey);
        if (r && !r.fixed && r.data && r.data.x != null && lift(pc)) {
            pc.x = r.data.x; pc.z = r.data.z; pc.rot = r.data.rot;
            pc.live.moved = true; pc.live.obj.position.set(pc.x, 0, pc.z); pc.live.obj.rotation.y = pc.rot;
            syncCols(pc);
        }
    });
}
// ── 🔧 repairs (ci/repairs): a shoved car's owner comes back and puts it where it was ──
const repairsOn = () => !!(ctx.repairs && ctx.enabled("repairs"));
const byKey = key => (PK.T ? PK.T.pcars.find(pc => pc.rkey === key) : null);
function noteShove(pc) {
    if (!repairsOn() || !pc.rkey) return;
    // (town-local: the same spot on every lap's copy of the town — ci/lapkeys)
    const town = (ctx.town && ctx.town.id) || "";
    const r = ctx.repairs.damage("parked", pc.rkey, { town, lx: pc.x, lz: pc.z, lh: pc.rot, park: { lx: pc.hx, lz: pc.hz, lh: pc.hrot } }, { x: pc.x, z: pc.z, rot: pc.rot });
    pc.rrec = r;
}
/** The owner eases it back (f: 0 → 1 across the job; in the town's local frame). */
export function easeParked(key, f) {
    const pc = byKey(key);
    if (!pc || !pc.live || pc.gone) return false;
    const r = pc.rrec || (ctx.repairs && ctx.repairs.get(key)), d = (r && r.data) || {};
    const x0 = d.x != null ? d.x : pc.x, z0 = d.z != null ? d.z : pc.z, a0 = d.rot != null ? d.rot : pc.rot;
    const k = f * f * (3 - 2 * f);
    let da = pc.hrot - a0; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    pc.x = x0 + (pc.hx - x0) * k; pc.z = z0 + (pc.hz - z0) * k; pc.rot = a0 + da * k;
    pc.live.vx = pc.live.vz = pc.live.spin = 0;
    pc.live.obj.position.set(pc.x, 0, pc.z); pc.live.obj.rotation.y = pc.rot;
    syncCols(pc);
    return true;
}
/** 🔧 Somebody parked in the empty spot: a car is there again (the merged one, untouched). key = "pg:" + rkey. */
export function restoreTaken(key) {
    const pc = byKey(key.replace(/^pg:/, ""));
    if (!pc || !pc.gone) return false;
    pc.gone = false; pc.x = pc.hx; pc.z = pc.hz; pc.rot = pc.hrot;
    for (const c of pc.cols) c.off = false;
    syncCols(pc);
    hideTagged(pc.tag, false);
    return true;
}
/** Back in its spot, back in the merge. */
export function restoreParked(key) {
    const pc = byKey(key);
    if (!pc || pc.gone) return false;
    pc.x = pc.hx; pc.z = pc.hz; pc.rot = pc.hrot;
    if (pc.live) { pc.live.vx = pc.live.vz = pc.live.spin = 0; pc.live.moved = false; pc.live.obj.position.set(pc.x, 0, pc.z); pc.live.obj.rotation.y = pc.rot; }
    syncCols(pc);
    if (pc.live) settle(pc);
    pc.rrec = null;
    return true;
}
export function clearParked() {
    for (const pc of PK.live) { if (pc.rm) pc.rm(); pc.rm = null; pc.fp = null; }
    PK.live.clear(); PK.T = null;
}

/** A piece of the kerb somebody has for herself (features/apartments › spot.js): what the town has parked within `r` m of local (x, z) isn't there as long as it's asked for in this visit. → how many went just now */
export function keepClear(x, z, r) {
    let n = 0; if (PK.T) for (const pc of PK.T.pcars) { if (pc.gone || pc.fp || Math.hypot(pc.x - x, pc.z - z) > r) continue; if (pc.live) { dropCarObject(pc.live.obj); PK.live.delete(pc); pc.live = null; } pc.gone = pc.kept = true; for (const c of pc.cols) c.off = true; hideTagged(pc.tag, true); n++; } return n;
}
/** Lift a parked car out of the merge: a real model in its place. */
function lift(pc) {
    if (pc.live) return pc.live;
    // (the near build: she's right beside it — ci/worldlook2: the very object the street draws, its shape + paint)
    const tpl = pc.shape ? null : models[NEAR_OF[pc.key]] || models[pc.key];
    if ((!pc.shape && !tpl) || !PK.T) return null;
    hideTagged(pc.tag, true);
    // (the HERO build — she's right beside it — except on LOW, which keeps the plain near build: ci/worldlook3)
    // (≤ 2 lifted cars in the hero build at once — a crowd bumping the kerb lifts several: 6 × 1250 tris put the night
    //  street over its budget; the rest are the near build)
    let heroes = 0; for (const o of PK.live) if (o.live && o.live.hero) heroes++;
    const hero = !!pc.shape && !(ctx.gfx && ctx.gfx.tier === "low") && heroes < 2;
    const obj = pc.shape ? nearCarObject(pc.shape, pc.paint, hero) : cloneWithColors(tpl, { Paint: pc.paint });
    obj.rotation.order = "YXZ";
    obj.position.set(pc.x, 0, pc.z);
    obj.rotation.y = pc.rot;
    obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    PK.T.root.add(obj);
    pc.live = { obj, vx: 0, vz: 0, spin: 0, rock: 0, moved: false, hero };
    PK.live.add(pc);
    return pc.live;
}
/** Back into the merge (only an untouched one that foot isn't using). */
function settle(pc) {
    if (!pc.live || pc.live.moved || pc.fp) return;
    dropCarObject(pc.live.obj);
    hideTagged(pc.tag, false);
    pc.live = null;
    PK.live.delete(pc);
}
function syncCols(pc) {
    const fx = Math.sin(pc.rot), fz = Math.cos(pc.rot);
    pc.cols.forEach((c, i) => { const k = i ? -1 : 1; toWorld(pc.x + fx * pc.off * k, pc.z + fz * pc.off * k, c); });
    if (pc.fp) { toWorld(pc.x, pc.z, pc.fp); pc.fp.h = wH(pc.rot); }
}

/** Her car hit it (a static collider's onHit, impact in m/s): shove it, rock it, set off the alarm. */
export function bump(pc, imp) {
    if (pc.gone || imp < 1.2 || !ctx.car) return;
    const L = lift(pc);
    if (!L) return;
    // (all in the town's local frame: pc.x / pc.z / rot are local)
    const car = ctx.car, cl = toLocal(car.pos.x, car.pos.z, {}), wx = pc.x, wz = pc.z;
    let nx = wx - cl.x, nz = wz - cl.z;
    const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n;
    const k = Math.min(3.6, imp * 0.24) / (pc.sedan ? 1.2 : 1.5);
    L.vx += nx * k; L.vz += nz * k;
    // a hit off its middle swings it round (the contact's lever arm about the car's centre)
    const rx = cl.x - wx, rz = cl.z - wz;
    L.spin = Math.max(-0.9, Math.min(0.9, L.spin + (rx * nz - rz * nx) * k * 0.09));
    L.rock = Math.min(0.12, L.rock + imp * 0.012);
    L.moved = true;
    PK.hits++;
    if (!(pc.alarmAt > ctx.time - 3)) { pc.alarmAt = ctx.time; SFX.alarm(Math.min(1, imp / 8)); }
    emit("town:parkedHit", { impact: imp, key: pc.shape ? "pk_" + pc.shape : pc.key, obj: L.obj, alarm: pc.alarmAt === ctx.time });     // (obj, alarm: features/life blinks its lights)
}

function footPc(pc) {
    const w = toWorld(pc.x, pc.z, {});
    return {
        vtype: "car", key: pc.shape ? shellOf(pc.shape) : shellKey(pc.key), colors: { Paint: pc.paint }, obj: pc.live.obj,
        x: w.x, z: w.z, h: wH(pc.rot), circles: [pc.off, -pc.off], r: pc.sedan ? 0.95 : 1.0,
        kerb: true,           // (a kerbside car beside a pavement: foot gives its ✋ by its body, and a shop on the pavement first)
        ext: {
            taken: () => {        // she drove off in it: gone from the kerb for the rest of the visit
                // (🔧 repairs: until somebody parks a car there again — a car pulls in, seen)
                if (repairsOn() && pc.rkey) { const L = { lx: pc.hx, lz: pc.hz, lh: pc.hrot }; ctx.repairs.damage("parkgone", "pg:" + pc.rkey, Object.assign({ town: (ctx.town && ctx.town.id) || "", park: Object.assign({}, L) }, L), { model: pc.shape ? shellOf(pc.shape) : shellKey(pc.key), paint: pc.paint }); }
                pc.gone = true; pc.fp = null; pc.rm = null;
                for (const c of pc.cols) c.off = true;
                if (pc.live) dropCarObject(pc.live.obj);
                pc.live = null; PK.live.delete(pc);
                PK.taken++;
                emit("town:borrow", { key: pc.key });
            },
            drop: () => { pc.fp = null; pc.rm = null; },
        },
    };
}

/** A car centred at local (x, z) reaches into a block of houses (its half-width ~1 m in from the front line). */
const inBlock = (x, z) => PL.OCCLUDERS.some(r => x > r.x0 - 1 && x < r.x1 + 1 && z > r.z0 - 1 && z < r.z1 + 1);
/** Per frame (town tick): shoved cars slide to a stop, the ones by her on foot are hotwirable. */
export function tickParked(dt) {
    const T = PK.T;
    if (!T) return;
    const cam = toLocal(ctx.camera.position.x, ctx.camera.position.z, {});
    for (const pc of PK.live) {
        const L = pc.live;
        if (L.moved && (Math.abs(L.vx) + Math.abs(L.vz) + Math.abs(L.spin) > 0.004)) {
            const nx = pc.x + L.vx * dt, nz = pc.z + L.vz * dt;
            // (ci/qaweekend: rammed again and again, a kerbside car slid on across the sidewalk into the houses — it stops at
            //  a block's wall; one already standing in a driveway inside a block moves as before)
            if (inBlock(nx, nz) && !inBlock(pc.x, pc.z)) { L.vx = L.vz = 0; L.spin *= 0.5; }
            else { pc.x = nx; pc.z = nz; }
            pc.rot += L.spin * dt;
            const damp = Math.exp(-2.4 * dt);
            L.vx *= damp; L.vz *= damp; L.spin *= damp;
            L.obj.position.x = pc.x; L.obj.position.z = pc.z; L.obj.rotation.y = pc.rot;
            syncCols(pc);
            if (Math.abs(L.vx) + Math.abs(L.vz) + Math.abs(L.spin) <= 0.004) noteShove(pc);      // (🔧 at rest: the record knows where)
        }
        if (L.rock > 0.002) { L.rock *= Math.exp(-3 * dt); L.obj.rotation.z = Math.sin(ctx.time * 17) * L.rock; }
        L.obj.visible = Math.abs(pc.x - cam.x) < SHOW && Math.abs(pc.z - cam.z) < SHOW;
    }
    // on foot: the cars right by her join foot's parked cars (🚗 HOTWIRE CAR); the ones she's left go back
    PK.footT -= dt;
    if (PK.footT > 0) return;
    PK.footT = 0.2;
    const F = ctx.foot && ctx.foot.active && ctx.foot.addParked && ctx.foot.pos;
    const ph = ctx.foot && ctx.foot.phase;
    const p = F ? toLocal(F.x, F.z, _l) : null;
    if (p) for (const pc of T.pcars) {
        if (pc.gone || pc.fp) continue;
        if (Math.abs(pc.x - p.x) > NEAR || Math.abs(pc.z - p.z) > NEAR) continue;
        if (!lift(pc)) continue;
        pc.fp = footPc(pc);
        pc.rm = ctx.foot.addParked(pc.fp);
        if (!pc.rm) pc.fp = null;
    }
    for (const pc of [...PK.live]) {
        const far = !p || Math.hypot(pc.x - p.x, pc.z - p.z) > FAR;
        if (pc.fp && far && ph !== "hotwire" && ph !== "approach") { if (pc.rm) pc.rm(); pc.rm = null; pc.fp = null; }
        if (!pc.fp && far) settle(pc);
    }
}
