// features/robbery/street.js — 🚗📦🔓 L3: what's lying around the street (and one thing it only hears about).
//   🚗 a PARKED CAR's glovebox — town's parked cars lift out of the merge as she walks up (features/town/parked.js › PK.live);
//      ✋ "🧤 Check the glovebox" at its back end (the 🚗 HOTWIRE stays at the driver's door). Once a car a visit. The alarm
//      may whoop (town's own sfx) and a neighbour may call it in (the cop on the beat).
//   📦 a PARCEL on a porch — a few lived-in doors have a delivery in the afternoon (seeded: the door + the day, the same on
//      every screen); never a house with a child at home (no parcel is put there), never by a shul; the doorbell camera
//      may get her face (a warrant, no chase) or a neighbour shouts (the cop on the beat).
//   🔓 the loud SAFE in a house is ci/insides' (homes/safes.js) — robbery only LISTENS to `homes:forced` and writes it into
//      her record (the ladder, rob:job) — no second safe, no coins (homes pays its own, inside its own cap).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { CAR, PORCH, SWITCH, LINES, CASE, RISK } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, status, rollWrong, copOutside, hourNow, log } from "./index.js";
import { kidNear, pocketDebug } from "./pocket.js";
import { watch, watched, streetPay } from "./careful.js";
import { PK } from "../town/parked.js";
import { toWorld, wH } from "../town/plan.js";
import * as TSFX from "../town/sfx.js";

const herSay = (t, dur = 2.2) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, dur); } catch (e) { /* */ } };
const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));
const onFoot = () => live() && free() && !RB.job && !!ctx.town && !!ctx.town.active && ctx.state === "footRun" && !!ctx.foot && !!ctx.foot.pos && ctx.foot.phase === "walk";
const VISIT = { cars: new Set() };
on("town:enter", () => { VISIT.cars.clear(); });

// ── 🚗 THE GLOVEBOX ──
let car = null;
/** The back end of a parked car (its length along rot): where she stands for the glovebox — away from the driver's door. */
//  (the town's parked cars are kept in the town's own frame — plan.js › toWorld / wH turn them into the world's)
const worldOf = pc => { const w = toWorld(pc.x, pc.z, {}); return { x: w.x, z: w.z, h: wH(pc.rot) }; };
const backOf = pc => { const w = worldOf(pc); return { x: w.x - Math.sin(w.h) * 2.0, z: w.z - Math.cos(w.h) * 2.0 }; };
/** Its glovebox hasn't been looked in yet. */
const closed = pc => !!pc.live && !pc.live.moved && !VISIT.cars.has(pc.tag);
/** She stands right at the back of a car whose glovebox is shut (≤ 1 m). */
const at = () => { const b = live() && carSpot.pos(), me = ctx.foot && ctx.foot.pos; return !!(b && me && Math.hypot(b.x - me.x, b.z - me.z) <= 1.0); };
export const carSpot = {
    r: 1.6, short: "GLOVEBOX", get ambient() { return !at(); },      // (right at it, it's this; a step away anything else in reach is)
    pos() {
        car = null;
        if (!onFoot() || SWITCH.car === false) return null;
        const me = ctx.foot.pos;
        let best = null, bd = CAR.reach;
        for (const pc of PK.live) {
            if (!closed(pc)) continue;
            const b = backOf(pc), d = Math.hypot(b.x - me.x, b.z - me.z);
            if (d < bd) { bd = d; best = pc; }
        }
        if (!best) return null;
        const w = worldOf(best);
        if (pocketDebug.nearHoly(w.x, w.z)) return null;
        car = best;
        watch("car" + best.tag);
        return backOf(best);
    },
    label() { return car ? CAR.btn : null; },
    act() { const pc = car; if (pc) glovebox(pc).catch(e => console.error("[robbery] car", e)); },
};

/** → "kid" | "ok" | "alarm" | "alarm-cop" | "empty" | "" */
export async function glovebox(pc) {
    if (RB.job || !live()) return "";
    { const w = worldOf(pc); if (kidNear(w.x, w.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "car" }); return "kid"; } }
    RB.job = { place: "car", way: "car", t: Date.now() };
    try {
        VISIT.cars.add(pc.tag);
        const key = `car@${townId() || "town"}`;
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 1 });
        herSay(pick(CAR.her), 2.4);
        await wait(1.4);
        const alarm = rollWrong(R.clamp(CAR.alarm + CAR.perStatus * status() - (watched("car" + pc.tag) ? CASE.off : 0), 0.05, 0.9));
        const take = streetPay("car", R.gloveOf(`${townId()}|${pc.tag}|${R.dayKey()}`)).take;
        log("carTry", { tag: pc.tag, alarm, take });
        if (alarm) {
            try { TSFX.alarm(0.8); } catch (e) { /* no sfx */ }
            rumble(0.5, 0.5, 300, true);
            herSay(pick(CAR.alarmL), 1.8);
        }
        const report = alarm && (RB.force.report != null ? !!RB.force.report : Math.random() < CAR.report);
        const got = take > 0 ? record({ place: key, way: "car", take, seen: report, charge: report ? CAR.charge : null, alarm }) : 0;
        await wait(alarm ? 1.8 : 0.4);
        if (take <= 0) { herSay(pick(CAR.empty), 2.4); return "empty"; }
        herSay(fill(pick(CAR.ok), { n: got }), 2.4);
        H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
        if (report) { await wait(1.2); herSay(pick(CAR.neighbour), 2.4); copOutside([CAR.charge]); return "alarm-cop"; }
        return alarm ? "alarm" : "ok";
    } finally { RB.job = null; }
}

// ── 📦 THE PARCEL ON THE PORCH ──
const KID_CAST = /^(boy|girl|kid|kids|baby|toddler|child)/;
/** Today's parcels near her: id → { mesh, at: {x, z}, worth } (drawn only within PORCH.near; gone when she's taken it). */
export const PC = { shown: new Map(), t: 0, mat: null, tape: null, geo: null };
const today = () => R.dayKey();
function parcelHere(d) {
    if (S.parcels && S.parcels[d.id] === today()) return 0;
    const hh = ctx.homes.household ? ctx.homes.household(d.id) : null;
    if (!hh || hh.status) return 0;
    if ((hh.cast || []).some(c => KID_CAST.test(c))) return 0;          // (a child at home → not that house)
    return R.parcelOf(d.id, today());
}
function parcelMesh() {
    if (!PC.geo) {
        PC.geo = new THREE.BoxGeometry(0.42, 0.3, 0.34);
        PC.mat = new THREE.MeshStandardMaterial({ color: "#C8A165", roughness: 0.85 });
        PC.tape = new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.6 });
        PC.tapeGeo = new THREE.BoxGeometry(0.43, 0.02, 0.08);
    }
    const g = new THREE.Group(); g.name = "RobParcel";
    const b = new THREE.Mesh(PC.geo, PC.mat); b.position.y = 0.15; b.castShadow = true; g.add(b);
    const t = new THREE.Mesh(PC.tapeGeo, PC.tape); t.position.y = 0.305; g.add(t);
    return g;
}
function clearParcels() { for (const [, P] of PC.shown) { try { ctx.scene.remove(P.mesh); } catch (e) { /* */ } } PC.shown.clear(); }
on("town:leave", clearParcels);
on("title", clearParcels);
function parcelsTick(dt) {
    if ((PC.t -= dt) > 0) return;
    PC.t = 0.5;
    const h = hourNow();
    const ok = live() && SWITCH.porch !== false && ctx.town && ctx.town.active && ctx.state === "footRun" && ctx.foot && ctx.foot.pos && ctx.homes && ctx.homes.doors
        && h != null && h >= PORCH.hours[0] && h < PORCH.hours[1];
    if (!ok) { if (PC.shown.size) clearParcels(); return; }
    const me = ctx.foot.pos, keep = new Set();
    for (const d of ctx.homes.doors()) {
        if (Math.hypot(d.ap.x - me.x, d.ap.z - me.z) > PORCH.near) continue;
        const worth = parcelHere(d);
        if (!worth) continue;
        keep.add(d.id);
        if (PC.shown.has(d.id)) continue;
        const hh = ctx.homes.household(d.id), door = hh && hh.door && hh.door.x != null ? hh.door : d.ap;
        const at = { x: door.x + (d.ap.x - door.x) * 0.35 + 0.5, z: door.z + (d.ap.z - door.z) * 0.35 };
        const mesh = parcelMesh();
        mesh.position.set(at.x, 0.02, at.z);
        mesh.rotation.y = (worth * 0.37) % Math.PI;
        ctx.scene.add(mesh);
        PC.shown.set(d.id, { mesh, at, worth, id: d.id, ap: { x: d.ap.x, z: d.ap.z } });
    }
    for (const [id, P] of PC.shown) if (!keep.has(id)) { ctx.scene.remove(P.mesh); PC.shown.delete(id); }
}
hook("hud", dt => { try { parcelsTick(dt); } catch (e) { console.error("[robbery] parcels", e); } });

let parcel = null;
export const porchSpot = {
    r: 1.6, short: "PARCEL", ambient: true,
    pos() {
        parcel = null;
        if (!onFoot() || SWITCH.porch === false || !PC.shown.size) return null;
        const me = ctx.foot.pos;
        let best = null, bd = PORCH.reach;
        for (const [, P] of PC.shown) { const d = Math.hypot(P.at.x - me.x, P.at.z - me.z); if (d < bd) { bd = d; best = P; } }
        if (!best || pocketDebug.nearHoly(best.at.x, best.at.z)) return null;
        parcel = best;
        watch("porch" + best.id);
        return best.at;
    },
    label() { return parcel ? PORCH.btn : null; },
    act() { const P = parcel; if (P) takeParcel(P).catch(e => console.error("[robbery] parcel", e)); },
};

/** → "kid" | "ok" | "cam" | "shout" | "" */
export async function takeParcel(P) {
    if (RB.job || !live()) return "";
    if (kidNear(P.at.x, P.at.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "porch" }); return "kid"; }
    RB.job = { place: "porch", way: "porch", t: Date.now() };
    try {
        const key = `porch@${townId() || "town"}`, looked = watched("porch" + P.id);
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 0.8 });
        herSay(pick(PORCH.her), 2.2);
        S.parcels = S.parcels || {};
        S.parcels[P.id] = today();
        try { ctx.scene.remove(P.mesh); } catch (e) { /* */ } PC.shown.delete(P.id);
        await wait(1.2);
        const cam = RB.force.cam != null ? !!RB.force.cam : Math.random() < PORCH.cam * (looked ? 0.5 : 1);      // (she saw where the camera points)
        const shout = !cam && (RB.force.shout != null ? !!RB.force.shout : Math.random() < R.clamp(PORCH.shout + RISK.status * status() - (looked ? CASE.off : 0), 0.05, 0.9));
        log("porchTry", { id: P.id, worth: P.worth, cam, shout });
        const got = record({ place: key, way: "porch", take: streetPay("porch", P.worth).take, seen: cam || shout, charge: cam || shout ? PORCH.charge : null });
        herSay(fill(pick(PORCH.ok), { n: got }), 2.4);
        H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
        if (cam) { await wait(2.4); herSay(pick(PORCH.cam2), 2.4); return "cam"; }
        if (shout) { await wait(1.2); try { if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(PORCH.shoutL), 2.4, { own: true }); } catch (e) { /* */ } copOutside([PORCH.charge]); return "shout"; }
        return "ok";
    } finally { RB.job = null; }
}

// ── 🔓 the loud safe (ci/insides' — we only listen) ──
on("homes:forced", d => {
    try {
        if (!live() || SWITCH.safe === false || !d) return;
        record({ place: `safe:${d.key || "house"}`, way: "safe", take: 0, seen: !!d.spotted, alarm: (d.loud | 0) > 0, quiet: true });
        log("safeHeard", { key: d.key, ok: !!d.ok, loud: d.loud | 0, spotted: !!d.spotted });
    } catch (e) { console.error("[robbery] forced", e); }
});

on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot(carSpot);
    ctx.foot.addSpot(porchSpot);
    // (features/tamper's bumper kick stood at the same end and always won: right at a shut glovebox there is no kick)
    if (ctx.rob) ctx.rob.atGlove = at;
    if (ctx.rob && ctx.rob.debug) ctx.rob.debug.street = { PK, PC, VISIT, glovebox, takeParcel, carSpot, porchSpot, backOf, worldOf, parcelHere };
});
