// features/impound/tow.js — 🚛 TUVIA'S TOW TRUCK, SEEN (ci/towhome; the owner 2026-11-29: "is there an animation of the car
// coming by tow truck to the player so they can see it happen and hop in? … every single aspect is multiplayer viewable").
//
// Two crew jobs on the repairs engine (features/repairs — one record { kind, key, since, until, at, data } stages the
// same scene on every screen that has it, 0 messages; only the record's times drive it):
//   towbring — her paid-for car comes to her ON THE HOOK: the truck drives in, parks in front of the drop spot, Tuvia gets
//              out and walks to it, the car goes down onto the ground (the work), and at `until` it's hers to ✋ GET IN
//              (bring.js turns it into a real parked car — on HER screen only: `mine`); Tuvia walks back, the truck goes.
//   towaway  — a car of hers towed while she's near (features/cars: the 3-day rule, a no-parking spot): the truck drives in,
//              Tuvia hooks it (its front comes up), and it leaves on the hook — instead of the car just vanishing.
// The truck is the plain traffic truck in Tuvia's yellow with its box off and a wrecker built on (a bed, an A-frame boom, the
// wheel-lift bar, an amber light bar) + her car (her skin) as a child: on the ground it's held at its world spot (whatever
// the truck does), on the hook it rides along. No colliders — it never blocks or pushes anyone (it parks; the repairs
// engine never shoves). Phones first: the repairs engine draws ONE crew scene, the nearest.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, cloneWithColors, findNodes } from "../../models.js";
import { SKINS, wearBody } from "../../car.js";
import { TOW, TL } from "./data.js";
import { toLocal, lH } from "../town/plan.js";
import { LAP } from "../../world.js";

/** A world spot as a record can share it (ci/lapkeys: a town on another lap is the same town ~15 km away in world x / z):
 *  in a town { town, lx, lz, lh } (its own frame — placed per screen by ctx.repairs), on the highway { s, d, h } (lap
 *  metres — the copy nearest each screen), else the world spot itself. */
export function shareAt(w) {
    if (!w) return w;
    if (ctx.town && ctx.town.active && ctx.town.id) {
        const l = toLocal(w.x, w.z, {});
        return { town: ctx.town.id, lx: +l.x.toFixed(2), lz: +l.z.toFixed(2), lh: +lH(w.h || 0).toFixed(4) };
    }
    const rd = ctx.world && ctx.world.road;
    if (!rd) return w;
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, hint = ctx.foot && ctx.foot.active && F && Number.isFinite(F.s) ? F.s : ctx.car ? ctx.car.s : 0;
    const n = rd.nearest(w.x, w.z, hint, {});
    const s = ((n.s % LAP) + LAP) % LAP;
    return { s: +s.toFixed(2), d: +n.d.toFixed(2), h: +(w.h || 0).toFixed(4) };
}

/** The keys of the records THIS page made (her own deliveries): only those turn into a real car at `until`. */
export const MINE = new Set();
/** Her own tow scenes (deliveries + tow-aways of HER cars): shown to other players near her (ctx.mp.showMine). */
export const SHOW = new Set();
const TUVIA = { Shirt: TOW.color, Pants: "#37474F" };
const ease = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

let MAT = null;
function mats() {
    if (MAT) return MAT;
    MAT = {
        steel: new THREE.MeshLambertMaterial({ color: "#37474F" }),
        yel: new THREE.MeshLambertMaterial({ color: TOW.color }),
        amber: new THREE.MeshLambertMaterial({ color: "#FFB300", emissive: "#FF8F00", emissiveIntensity: 0.6 }),
    };
    return MAT;
}
const BOX = new Map();
function box(w, h, d, mat, x, y, z, rx = 0) {
    const k = `${w}|${h}|${d}`;
    if (!BOX.has(k)) BOX.set(k, new THREE.BoxGeometry(w, h, d));
    const m = new THREE.Mesh(BOX.get(k), mat);
    m.position.set(x, y, z); m.rotation.x = rx;
    return m;
}

/** Tuvia's truck with car `skin` on it (the car's pose is set every frame by step()). */
export function buildRig(skin) {
    const g = new THREE.Group(), M = mats();
    if (models.truck) {
        const t = cloneWithColors(models.truck, { Paint: TOW.color });
        t.traverse(o => { if (o.isMesh && o.material && o.material.name === "Cargo") o.visible = false; });
        g.add(t);
    }
    // the wrecker: a bed over the back, an A-frame behind the cab, the boom down to the wheel-lift, the lift bar, a light bar
    g.add(box(2.1, 0.16, 4.9, M.steel, 0, 0.92, -1.25));
    for (const s of [-1, 1]) g.add(box(0.18, 1.7, 0.18, M.yel, s * 0.8, 1.85, 1.2));
    g.add(box(1.78, 0.2, 0.22, M.yel, 0, 2.7, 1.2));
    const boom = box(0.26, 0.26, 5.0, M.yel, 0, 2.05, -1.35, -0.27);
    g.add(boom);
    g.add(box(0.24, 0.2, 1.1, M.steel, 0, 0.5, -4.05));
    g.add(box(1.9, 0.18, 0.26, M.steel, 0, 0.5, -4.6));
    g.add(box(1.4, 0.14, 0.3, M.amber, 0, 2.38, 2.7));
    const sk = SKINS[skin] || SKINS.pink;
    if (models.lulu) {
        const car = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark });
        for (const n of [...findNodes(car, "Driver"), ...findNodes(car, "Hair_")]) n.visible = false;
        wearBody(car, skin); car.traverse(o => { if (o.isMesh) o.castShadow = false; });
        g.add(car);
        g.userData.towCar = car;
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return g;
}

/** Where the truck parks: in front of the car, facing the car's way; double-parked (dbl) in the street, a lane over from it. */
export function truckAt(P, dbl) { const h = P.h, s = Math.sin(h), c = Math.cos(h), o = dbl ? TOW.dbl : 0; return { x: P.x + s * TOW.gap + c * o, z: P.z + c * TOW.gap - s * o, h }; }
function park(r, P) { return truckAt(P, r.data && r.data.dbl); }
/** Where Tuvia stands to work: by the car's nose, on its right. */
function spot(r, P) { const h = P.h; return { x: P.x + Math.sin(h) * 1.7 + Math.cos(h) * 1.55, z: P.z + Math.cos(h) * 1.7 - Math.sin(h) * 1.55 }; }

/** The car's pose: k = 0 on the ground at its world spot (P), 1 on the hook (rides with the truck). */
function pose(r, sc, k) {
    const car = sc.veh && sc.veh.userData.towCar;
    if (!car) return;
    const v = sc.veh, th = v.rotation.y, c = Math.cos(th), s = Math.sin(th);
    const dx = sc.P.x - v.position.x, dz = sc.P.z - v.position.z;
    const gx = dx * c - dz * s, gz = dx * s + dz * c, gy = sc.P.h - th;
    const H = TOW.hook;
    car.position.set(gx * (1 - k), H.y * k, gz + (H.z - gz) * k);
    car.rotation.set(H.pitch * k, gy * (1 - k), 0, "YXZ");
}
function stepBring(r, sc, t, T) {
    const k = t < T.W ? 1 : t >= T.F ? 0 : 1 - ease((t - T.W) / Math.max(1, T.F - T.W));
    pose(r, sc, k);
    // (on her own screen the real parked car takes over once features/cars has drawn it)
    const car = sc.veh && sc.veh.userData.towCar;
    if (car && t >= T.F && MINE.has(r.key)) {
        try { car.visible = !(ctx.cars && ctx.cars.props().some(p => p.key === r.data.skin)); } catch (e) { /* keep it */ }
    }
}
function stepAway(r, sc, t, T) { pose(r, sc, t < T.W ? 0 : t >= T.F ? 1 : ease((t - T.W) / Math.max(1, T.F - T.W))); }

/** Register both jobs on the repairs engine (land: bring.js's — the car becomes hers at `until`). */
export function registerTow(api, land) {
    const base = {
        dur: TOW.dur, lead: TOW.dur,
        models: ["npcMan", "lulu"],
        crew: () => [{ model: "npcMan", colors: TUVIA, role: "work" }],
        park, spot,
    };
    api.add("towbring", Object.assign({}, base, {
        vehicle: { model: "truck", build: r => buildRig(r.data && r.data.skin) },
        step: stepBring,
        fix: r => { if (MINE.has(r.key)) land(r); },
        lines: TL.bringLines,
    }));
    api.add("towaway", Object.assign({}, base, {
        vehicle: { model: "truck", build: r => buildRig(r.data && r.data.skin) },
        step: stepAway,
        lines: TL.awayLines,
    }));
}

// ── 🌐 everyone near her sees it (the friends agent's helper, `ctx.mp.showMine`: her business rides on her own online
//    update as ≤ 3 puppets — 0 extra messages; no collisions, nothing a stranger can steer). Registered the same on every
//    screen: the truck (Tuvia's yellow, its light bar flashing) + her car in each paint (it rides on the hook / stands
//    where it went down, wherever the scene puts it). Only HER scenes (SHOW) are sent. When the room-memory notes feed
//    the repairs records to everyone (ci/oneserver-claims), a bystander stages the identical scene from the record.
const _w = new THREE.Vector3();
function mine() {
    const sc = ctx.repairs && ctx.repairs.debug && ctx.repairs.debug.R.scene;
    return sc && sc.veh && sc.veh.visible && SHOW.has(sc.rec.key) ? sc : null;
}
export function registerShow(mp) {
    if (!mp || !mp.showMine) return false;
    mp.showMine("tow_truck", { model: "truck", colors: { Paint: TOW.color }, bar: true, source: () => { const sc = mine(); return sc ? [{ x: sc.veh.position.x, z: sc.veh.position.z, h: sc.veh.rotation.y }] : null; } });
    for (const k of Object.keys(SKINS)) {
        const sk = SKINS[k];
        mp.showMine("tow_car_" + k, {
            model: "lulu", colors: { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark },
            source: () => {
                const sc = mine(), car = sc && sc.veh.userData.towCar;
                if (!car || !car.visible || (sc.rec.data && sc.rec.data.skin) !== k) return null;
                car.getWorldPosition(_w);
                return [{ x: _w.x, z: _w.z, h: sc.veh.rotation.y + car.rotation.y }];
            },
        });
    }
    return true;
}
