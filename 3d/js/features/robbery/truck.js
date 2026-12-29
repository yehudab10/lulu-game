// features/robbery/truck.js — 🚚 L5a: THE ARMOURED TRUCK ON ITS ROUND. SCHLEPPER ARMORED pulls up at the bank on the
// town's round days (two a week, picked by the town + the week — rules.js › roundDay) in the morning of the world's clock,
// while she's near: the guard carries sacks in, trip after trip (and the cassette for the ATM — atm.js reads the round).
//   👀 case it    is he inside? (six, seven seconds a trip — she counts) · two guards since last time?
//   🤫 a sack     while he's inside: quiet — the driver in the cab may see her in the mirror (a warrant); he's back → TWEET
//   📝 a note     to his face: he hands over a sack (always seen) or laughs and blows the whistle
// A hit truck: the bank remembers (bank@town — the ATM, the envelope, the next round brings a SECOND guard), and that day's
// ATM is never filled (the truck didn't get there). Faster cops. Nothing of heist's is touched (its bank, its robberies).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels, cloneWithColors } from "../../models.js";
import { TRUCK, SWITCH, LINES } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, hourNow, log } from "./index.js";
import { alertOf, caseDone, oddsLine } from "./careful.js";
import { kidNear, pocketDebug } from "./pocket.js";
import { linger, herSay, objSay, wait, choose, beat, faceTo } from "./kit.js";
import { bankKey, clockMs, ensure } from "./atm.js";
import { PL, streetPoint, headingOf, toLocal, toWorld, wH } from "../town/plan.js";

/** The nearest stretch of PARKING LANE by the bank's door — a no-parking zone too (an armoured truck stops where it likes;
 *  the cleared lane is empty, the traffic is in its own lanes) — clear of parked / double-parked cars. → { x, z, h } | null */
function kerbBy(door, len = 9) {
    const T = ctx.town && ctx.town.debug && ctx.town.debug.S ? ctx.town.debug.S.T : null;
    if (!T || !PL.STREETS) return null;
    const at = toLocal(door.x, door.z, {}), half = len / 2 + 1.5, busy = [...(T.parked || []), ...(T.jam || [])];
    let best = null, bd = 60;
    for (const st of PL.STREETS) {
        if (!st.parkLane) continue;
        for (let k = 0; k < st.cross.length - 1; k++) for (let u = st.cross[k].a + 10 + half; u <= st.cross[k + 1].a - 10 - half; u += 2) for (const side of [-1, 1]) {
            const p = streetPoint(st, u, side * st.park, {}), d = Math.hypot(p.x - at.x, p.z - at.z);
            if (d >= bd) continue;
            const hx = Math.sin(st.h), hz = Math.cos(st.h);
            if (busy.some(b => { const dx = b.x - p.x, dz = b.z - p.z; return Math.abs(dx * hx + dz * hz) < half && Math.abs(-dx * hz + dz * hx) < 3.4; })) continue;
            bd = d; const w = toWorld(p.x, p.z, {}); best = { x: w.x, z: w.z, h: wH(headingOf(st, side)), street: st.name };
        }
    }
    return best;
}

/** The truck at the kerb: { v, x, z, h, back, door, g (the guard), g2, ph, t, trip, hit, cols, said } | null */
export const TK = { t: null, spawning: false };
const inTown = () => live() && SWITCH.truck !== false && !!ctx.town && !!ctx.town.active && ctx.state === "footRun";
const bank = () => (ctx.town && ctx.town.spot ? ctx.town.spot("bank") : null);
const dnNow = () => R.dayNum(clockMs());

/** Is it the truck's round, here, now? */
export function due() {
    if (RB.force.truck != null) return !!RB.force.truck;
    const h = hourNow(), town = townId();
    if (h == null || h < TRUCK.hours[0] || h > TRUCK.hours[1] || !R.roundDay(town, dnNow())) return false;
    return S.truckDay !== `${town}|${dnNow()}`;
}

let label = null;
function sideLabel() {
    if (label) return label;
    const c = document.createElement("canvas"); c.width = 512; c.height = 160;
    const g = c.getContext("2d");
    g.fillStyle = "#ECEFF1"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#263238"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 148);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#263238"; g.font = "bold 58px Arial, sans-serif"; g.fillText("SCHLEPPER", 256, 62, 470);
    g.fillStyle = "#1565C0"; g.font = "bold 34px Arial, sans-serif"; g.fillText("ARMORED · we schlep, you shlep", 256, 120, 470);
    label = new THREE.CanvasTexture(c); label.colorSpace = THREE.SRGBColorSpace;
    return label;
}
const GUARD = { Top: "#455A64", Pants: "#263238", Hat: "#1E88E5" };

/** It pulls up at the kerb by the bank. → bool */
export async function spawn() {
    if (TK.t || TK.spawning) return false;
    const sp = bank();
    if (!sp || !ctx.town.curbSpot) return false;
    TK.spawning = true;
    try {
        if (!models.van || !models.npcMan) await ensureModels(["van", "npcMan"]);
        if (!inTown() || !models.van) return false;
        const door = { x: sp.x + (sp.nx || 0) * 1.2, z: sp.z + (sp.nz || 1) * 1.2 };
        // (the kerb by the bank — the nearest free stretch of the parking lane: in front of a bank is often a no-parking zone)
        const k = kerbBy(door) || ctx.town.curbSpot({ len: 9, near: door, minD: 0, maxD: 40, still: true });
        if (!k) { log("truckNoKerb"); return false; }
        ensure();
        const v = cloneWithColors(models.van, { Paint: "#90A4AE" });
        const bb = new THREE.Box3().setFromObject(v), half = Math.max(0.6, (bb.max.x - bb.min.x) / 2), len = Math.max(2, bb.max.z - bb.min.z);
        const mat = new THREE.MeshBasicMaterial({ map: sideLabel(), transparent: true, depthWrite: false });
        for (const s of [-1, 1]) {
            const p = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.6, len * 0.6 * 160 / 512), mat);
            p.position.set(s * (half + 0.025), bb.min.y + (bb.max.y - bb.min.y) * 0.45, (bb.max.z + bb.min.z) * 0.5);
            p.rotation.y = s * Math.PI / 2; v.add(p);
        }
        v.position.set(k.x, 0, k.z); v.rotation.y = k.h; v.name = "SchlepperTruck";
        ctx.scene.add(v);
        const fx = Math.sin(k.h), fz = Math.cos(k.h);
        const back = { x: k.x - fx * (len / 2 + 0.7), z: k.z - fz * (len / 2 + 0.7) };
        const cols = ctx.town.addCollider ? [1.3, -1.3].map(o => ctx.town.addCollider({ x: k.x + fx * o, z: k.z + fz * o, r: 1.05, kind: "car" })).filter(Boolean) : [];
        // (the guard loads at the back corner on the sidewalk's side — she stands at the door itself)
        const sx = fz, sz = -fx, side = (door.x - k.x) * sx + (door.z - k.z) * sz > 0 ? 1 : -1;
        const load = { x: back.x + sx * side * 1.1, z: back.z + sz * side * 1.1 };
        const g = spawnPerson("npcMan", { colors: GUARD });
        g.obj.position.set(load.x, 0.05, load.z); ctx.scene.add(g.obj);
        const sack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: "#8D6E63", roughness: 0.9 }));
        sack.scale.set(1, 1.2, 0.8); sack.position.set(0.25, 0.85, 0.15); sack.name = "sack"; g.obj.add(sack);
        let g2 = null;
        const two = alertOf(bankKey()) > 0.1 || RB.force.two === true;
        if (two && RB.force.two !== false) {
            g2 = spawnPerson("npcMan", { colors: GUARD });
            g2.obj.position.set(back.x - sx * side * 1.2, 0.05, back.z - sz * side * 1.2); g2.obj.rotation.y = k.h + Math.PI; ctx.scene.add(g2.obj);
        }
        TK.t = { v, x: k.x, z: k.z, h: k.h, back, load, door, g, g2, sack, ph: "load", t: TRUCK.load, trip: 0, hit: false, cols, said: false, town: townId() };
        S.truckDay = `${townId()}|${dnNow()}`; saveSoon();
        log("truckIn", { town: townId(), two: !!g2, d: Math.round(Math.hypot(k.x - door.x, k.z - door.z)), street: k.street });
        return true;
    } finally { TK.spawning = false; }
}
export function despawn() {
    const T = TK.t;
    if (!T) return;
    for (const o of [T.v, T.g && T.g.obj, T.g2 && T.g2.obj]) if (o) { try { ctx.scene.remove(o); } catch (e) { /* */ } }
    for (const c of T.cols || []) c.off = true;
    TK.t = null;
}
const walkTo = (p, to, dt, sp = 1.3) => {
    const o = p.obj.position, dx = to.x - o.x, dz = to.z - o.z, l = Math.hypot(dx, dz);
    if (l < 0.15) { p.update(dt, { walk: 0 }); return true; }
    const st = Math.min(l, sp * dt); o.x += dx / l * st; o.z += dz / l * st;
    p.obj.rotation.y = Math.atan2(dx, dz); p.update(dt, { walk: sp });
    return false;
};

hook("hud", dt => {
    try {
        const T = TK.t;
        if (!T) {
            if (!inTown() || !free() || !ctx.foot || !ctx.foot.pos || (ctx.heist && ctx.heist.busy && ctx.heist.busy("plan"))) return;
            const sp = bank();
            if (!sp || Math.hypot(sp.x - ctx.foot.pos.x, sp.z - ctx.foot.pos.z) > TRUCK.near || !due()) return;
            spawn().catch(e => console.error("[robbery] truck", e));
            return;
        }
        if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || T.town !== townId()) { despawn(); return; }
        const me = ctx.foot && ctx.foot.pos;
        if (me && Math.hypot(T.x - me.x, T.z - me.z) > 140) { despawn(); return; }
        if (!T.said && me && Math.hypot(T.x - me.x, T.z - me.z) < 24) { T.said = true; herSay(pick(TRUCK.spotted), 2.8); }
        if (T.g2) T.g2.update(dt, { walk: 0 });
        if (T.hold) { T.g.update(dt, { walk: 0 }); return; }
        const g = T.g;
        if (T.ph === "load") { g.update(dt, { walk: 0 }); if ((T.t -= dt) <= 0) T.ph = "toBank"; }
        else if (T.ph === "toBank") { if (walkTo(g, T.door, dt)) { T.ph = "inside"; T.t = TRUCK.inside; g.obj.visible = false; } }
        else if (T.ph === "inside") { if ((T.t -= dt) <= 0) { g.obj.visible = true; T.sack.visible = false; T.ph = "back"; } }
        else if (T.ph === "back") {
            if (walkTo(g, T.load, dt)) {
                T.trip++;
                if (T.trip >= TRUCK.trips || T.hit) { T.ph = "leave"; T.t = 2; if (me && Math.hypot(T.x - me.x, T.z - me.z) < 40) herSay(pick(TRUCK.leave), 2.4); }
                else { T.ph = "load"; T.t = TRUCK.load; T.sack.visible = true; }
            }
        } else if (T.ph === "leave") { g.update(dt, { walk: 0 }); if ((T.t -= dt) <= 0) despawn(); }
    } catch (e) { console.error("[robbery] truck tick", e); }
});
on("title", despawn);
on("town:leave", despawn);

const onFoot = () => live() && free() && !RB.job && !!ctx.foot && !!ctx.foot.pos && ctx.foot.phase === "walk" && ctx.state === "footRun";
export const truckSpot = {
    r: 1.6, short: "TRUCK", ambient: true, first: true,
    pos() {
        const T = TK.t;
        if (!T || T.done || T.ph === "leave" || !onFoot()) return null;
        return Math.hypot(T.back.x - ctx.foot.pos.x, T.back.z - ctx.foot.pos.z) < 2.6 ? T.back : null;
    },
    label() { return TK.t ? TRUCK.btn : null; },
    act() { menu().catch(e => console.error("[robbery] truck menu", e)); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(truckSpot); });

/** → "case" | "kid" | "inside" | "ok" | "ok-seen" | "turned" | "whistle" | "" */
export async function menu() {
    const T = TK.t;
    if (!T || RB.job || !live()) return "";
    faceTo(T.x, T.z);
    beat(T.back.x, T.back.z, 1.5, 3.2);
    const i = await choose("🚚 " + TRUCK.name, TRUCK.opts);
    if (i < 0 || i === 3 || TK.t !== T) return "";
    if (i === 0) {
        herSay(pick(T.ph === "inside" ? TRUCK.caseIn : TRUCK.caseOut), 2.8);
        caseDone(bankKey());
        if (T.g2) { await wait(3); herSay(pick(TRUCK.two), 2.8); }
        await wait(3);
        herSay(oddsLine(riskNow(TRUCK.sneak + (T.g2 ? TRUCK.guard2 : 0), bankKey(), T.g2 ? 1 : 0)), 2.8);
        return "case";
    }
    if (kidNear(T.back.x, T.back.z) || pocketDebug.nearHoly(T.x, T.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "truck" }); return "kid"; }
    const note = i === 2;
    if (note && T.ph === "inside") { herSay(pick(TRUCK.noOne), 2.2); return "inside"; }
    RB.job = { place: "truck", way: "truck", t: Date.now() };
    T.done = true;
    try {
        const key = bankKey(), out = T.ph !== "inside";
        const base = note ? TRUCK.note : TRUCK.sneak + (out ? TRUCK.out : 0);
        const p = riskNow(base + (T.g2 ? TRUCK.guard2 : 0), key, T.g2 ? 1 : 0);
        const wrong = rollWrong(p), take = R.bagOf();
        log("truckTry", { note, out, p: Math.round(p * 100) / 100, wrong, take });
        const gq = T.g2 && !note ? T.g2 : T.g;
        if (note) { T.hold = true; T.g.face(ctx.foot.pos.x, ctx.foot.pos.z, 1, 20); herSay(pick(TRUCK.noteHer), 2.4); await wait(2.4); }
        else { if (ctx.foot.pose) ctx.foot.pose(12, { secs: 1 }); herSay(pick(TRUCK.grab), 1.8); rumble(0.4, 0.5, 200, true); await wait(1.3); }
        if (wrong) {
            gq.obj.visible = true;
            gq.face(ctx.foot.pos.x, ctx.foot.pos.z, 1, 20);
            if (gq.act) gq.act("point", 1.2);
            objSay(gq.obj, pick(note ? TRUCK.noteNo : TRUCK.turned), 2.8);
            rumble(0.6, 0.7, 260, true);
            record({ place: key, way: "truck", take: 0, till: true, seen: true, charge: TRUCK.charge, witnesses: ["guard"] });
            copOutside([TRUCK.charge], { fast: true });
            T.hold = false; T.ph = "leave"; T.t = 3;
            return note ? "whistle" : "turned";
        }
        if (note) objSay(T.g.obj, pick(TRUCK.noteOk), 2.8);
        const seen = note || (RB.force.driver != null ? !!RB.force.driver : Math.random() < TRUCK.driver);
        const got = record({ place: key, way: "truck", take, till: true, seen, charge: TRUCK.charge, witnesses: seen ? ["driver"] : [], alarm: note });
        (S.truckHit[T.town] || (S.truckHit[T.town] = {}))[dnNow()] = true;
        for (const k of Object.keys(S.truckHit[T.town])) if (+k < dnNow() - 21) delete S.truckHit[T.town][k];
        saveSoon();
        T.hit = true; T.hold = false;
        await wait(note ? 2.6 : 0.4);
        herSay(fill(pick(TRUCK.ok), { n: got }), 2.6);
        H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
        if (seen && !note) { await wait(2.8); herSay(pick(TRUCK.driverL), 2.4); }
        return seen ? "ok-seen" : "ok";
    } finally { await linger(); RB.job = null; }
}

export const truckDebug = { TK, spawn, despawn, due, menu, truckSpot };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.truck = truckDebug; });
