// features/careers/tractor.js — 🚜 THE FARMER'S TRACTOR (plan §6.10: "a ride … slow; on the highway's slow lane a
// trooper may cite IMPEDING TRAFFIC — comedy").
// Kugel Acres' old blue tractor by the barn (features/farm/build.js drew it as scenery; with the farmer career on,
// farm's `SCENERY.tractor()` says no and this file draws the same tractor as a live object at the same spot). A farmer
// (any rank, the farm's own switch) ✋ at it → she drives it: a model built here (body, seat, stack, four named wheels
// that turn like any car's), very slow handling, the putt-putt of the borrowed ride. On the highway's lanes for long
// enough a trooper cites her ONCE a ride: IMPEDING TRAFFIC, a small fine (a coin sink — never a gain), one line. Out of
// it, it stays where she parked it (it's her ride, like any car she left); once she drives something else, Yankel
// fetches it home: it's back by the barn (never two tractors). Nothing here pays.
// Other players (golden rule 11): her ride is her car shell — the same as any borrowed vehicle, 0 messages more.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { SCENERY } from "../farm/build.js";
import { S, K, live } from "./engine.js";

export const KEY = "farm_tractor";
/** Tune: how slow (car stats multipliers), how long on the highway before the trooper, the fine. */
export const TR = { handling: { top: 0.3, acc: 0.42, grip: 1.15, brake: 1.1 }, citeAfter: 18, fine: 25, reach: 2.8,
    lines: ["🚓 Trooper Gutman: \"IMPEDING TRAFFIC. In a TRACTOR. On the HIGHWAY.\" 25 💰. \"Nice tractor, though.\"",
        "🚓 Trooper Gutman: \"Ma'am, the minimum speed is 40. You're doing 9.\" 25 💰. \"Wave to the cows for me.\""] };
export const TC = { obj: null, spot: null, driving: false, hwT: 0, cited: false, rides: 0, cites: 0, force: {} };
const on_ = () => live("farm") && live("farmx") && !!(ctx.farm && ctx.farm.on);
const farmer = () => !!S().roles.farmer;
SCENERY.tractor = () => !on_();

// ── the model: built once, nose +z (a car shell's frame), wheels as Wheel_* groups that roll about x ──
function buildModel() {
    const g = new THREE.Group(); g.name = "FarmTractor";
    const std = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.05 });
    const M = { body: std("#2f6fb0"), dark: std("#24507e"), seat: std("#3a2a1c"), black: std("#222226"), hub: std("#e2b322"), grille: std("#c9ced2"), stack: std("#3a3a3a") };
    M.body.name = "Paint";
    const box = (w, h, d, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
    box(0.9, 0.75, 2.0, M.body, 0, 0.75, 0.9);              // the hood
    box(1.3, 0.55, 1.5, M.dark, 0, 0.55, -0.7);             // the rear frame
    box(0.7, 0.14, 0.6, M.seat, 0, 1.1, -0.75);             // the seat
    box(0.7, 0.5, 0.12, M.seat, 0, 1.38, -1.05);            // the back
    box(0.8, 0.55, 0.08, M.grille, 0, 0.85, 1.92);          // the grille
    for (const u of [-0.85, 0.85]) box(0.5, 0.08, 1.5, M.body, u, 1.62, -0.75);         // the mudguards
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 8), M.stack); stack.position.set(0.28, 1.5, 1.5); g.add(stack);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), M.black); col.position.set(0, 1.45, -0.15); col.rotation.x = -0.6; g.add(col);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 14), M.black); wheel.position.set(0, 1.68, -0.3); wheel.rotation.x = -0.6 - Math.PI / 2; g.add(wheel);
    // the wheels: big at the back, small in front (a hub on the outside)
    for (const [n, u, w, r, t] of [["Wheel_RL", -0.85, -0.75, 0.82, 0.42], ["Wheel_RR", 0.85, -0.75, 0.82, 0.42], ["Wheel_FL", -0.6, 1.5, 0.45, 0.24], ["Wheel_FR", 0.6, 1.5, 0.45, 0.24]]) {
        const wg = new THREE.Group(); wg.name = n; wg.position.set(u, r, w);
        const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 14), M.black); tyre.rotation.z = Math.PI / 2; tyre.castShadow = true; wg.add(tyre);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, t + 0.02, 10), M.hub); hub.rotation.z = Math.PI / 2; wg.add(hub);
        for (let k = 0; k < 6 && r > 0.6; k++) { const lug = new THREE.Mesh(new THREE.BoxGeometry(t + 0.04, 0.12, 0.08), M.black); const a = k / 6 * Math.PI * 2; lug.position.set(0, Math.cos(a) * r, Math.sin(a) * r); lug.rotation.x = a; wg.add(lug); }
        g.add(wg);
    }
    return g;
}
function model() { if (!models[KEY]) models[KEY] = buildModel(); return models[KEY]; }

// ── the parked one: in the farm's live copy (farm metres), gone with its chunk, hidden while she drives it ──
function place(sp) {
    if (TC.obj) TC.obj.removeFromParent();
    TC.obj = null; TC.spot = sp;
    if (!sp || !sp.obj) return;
    const A = SCENERY.tractorAt, o = model().clone(true);
    o.name = "FarmTractorParked";
    o.position.set(A.x, 0, A.z); o.rotation.y = A.rot;
    sp.obj.add(o);
    TC.obj = o;
}
/** Lulu on the seat: a borrowed ride hides its driver (a car's roof does), and an open tractor drove by itself. */
let her = null;
const _her = new THREE.Vector3();
function rider(dt) {
    const so = driving() && ctx.state !== "footRun" ? ctx.foot.shellObj : null;
    if (!so) { if (her) { her.obj.removeFromParent(); her = null; } return; }
    if (!her) { try { her = spawnPerson("luluPerson"); } catch (e) { return; } her.obj.name = "TractorLulu"; }
    if (her.obj.parent !== so) { so.add(her.obj); her.obj.position.set(0, 0.72, -0.72); her.obj.rotation.set(0, 0, 0); }
    her.update(dt, { sit: true });
    // (the view from her own eyes: not the inside of her own head when she looks back)
    if (ctx.camera) her.obj.visible = ctx.camera.position.distanceTo(her.obj.getWorldPosition(_her).setY(_her.y + 1.2)) > 1.1;
}
/** Is the tractor hers right now (she's on it, or it's the ride she left parked)? */
const driving = () => !!(ctx.foot && ctx.foot.vehicle && ctx.foot.vehicle.kind === KEY);
/** The parked tractor in world metres (+ its heading) | null. */
function parkedAt() {
    const at = ctx.farm && ctx.farm.at ? ctx.farm.at(200) : null;
    if (!at || !TC.obj) return null;
    const A = SCENERY.tractorAt, p = at.toWorld(A.x, A.z);
    return { x: p.x, z: p.z, h: (at.rot || 0) + A.rot };
}

// ── ✋ the tractor (a farmer only; anyone else: it's scenery) ──
const spot = {
    r: TR.reach, short: "TRACTOR",
    pos() {
        if (!on_() || !farmer() || !TC.obj || !TC.obj.visible || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun" || ctx.dialogOpen) return null;
        const p = parkedAt();
        return p ? { x: p.x, z: p.z } : null;
    },
    label: () => "🚜 DRIVE THE TRACTOR",
    act() { drive(); },
};
/** Put her on the tractor where it stands. → true */
export function drive() {
    const p = parkedAt();
    if (!p || !ctx.foot || !ctx.foot.drive) return false;
    model();
    TC.rides++; TC.cited = false; TC.hwT = 0;
    ctx.foot.drive({ vtype: "car", key: KEY, colors: null, x: p.x, z: p.z, h: p.h, handling: TR.handling, how: "tractor" });
    emit("careers:farm", { a: "tractor" });
    emit("stat", { id: "careersTractor", n: 1 });
    return true;
}

// ── every frame: hide the parked one while she drives; the trooper on the highway ──
hook("hud", dt => {
    const fl = ctx.farm && ctx.farm.debug && ctx.farm.debug.live, sp = on_() && fl && fl.L ? fl.L.spot : null;
    if (sp !== TC.spot) place(sp);
    const d = driving();
    if (TC.obj) TC.obj.visible = !d;
    TC.driving = d;
    rider(dt);
    if (!d || ctx.state !== "playing") { TC.hwT = 0; return; }
    // (on the highway's lanes — not in a town, not off on the farm's lot or a shoulder — and slow: the trooper comes)
    const car = ctx.car, onLanes = TC.force.lanes != null ? TC.force.lanes : !(ctx.town && ctx.town.active) && Math.abs(car.d || 0) < 8.5 && !(ctx.farm && ctx.farm.at && ctx.farm.at(60));
    TC.hwT = onLanes ? TC.hwT + dt : Math.max(0, TC.hwT - dt);
    if (!TC.cited && TC.hwT >= TR.citeAfter) cite();
});
/** IMPEDING TRAFFIC: once a ride, a small fine (a sink: never more than she has), one line. */
export function cite() {
    TC.cited = true; TC.cites++;
    const n = Math.min(TR.fine, wallet.coins | 0);
    if (n > 0) { wallet.spend(n); saveSoon(); }
    if (!K.quiet) H.toast(TR.lines[(TC.cites - 1) % TR.lines.length], "", { key: "careers:tractor", prio: 3 });
    emit("stat", { id: "careersTractorCites", n: 1 });
    return n;
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
on("run:start", () => { TC.hwT = 0; TC.cited = false; });

export const tractorDebug = { TC, TR, KEY, drive, cite, parkedAt, spot, model };
