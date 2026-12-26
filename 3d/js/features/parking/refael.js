// features/parking/refael.js — 🔑 VALET FOR UNCLE REFAEL (ci/parkinglot2, the Parking Challenge's stage 2).
//
// Uncle Refael's Brooklyn lot (Coney Island Ave, Midwood — features/shops) has no room for the trade-ins that come back
// from test drives, so he parks them on the municipal lot on E 8th St (the town course, course.js › TOWN_LOTS). On foot
// near his lot, a trade-in waits at his kerb: ✋ PARK IT FOR UNCLE REFAEL → she takes the keys (ctx.foot.hopInto — his
// car, no hotwire, no crime; her own car stays where she left it) → one chip + a light over the VALET bay on the
// municipal lot → stop in it → paid by how neat it is (RV.pay: ★ / ★★ / ★★★), through earn's helpers (payJob:
// the first job of the day's bonus, the earn ledger) → back on her feet for the walk back. RV.cap a real day: a capped
// job, never a free source (golden rule 5). Driving off with it (RV.lose from the lot) → he takes the keys back.
// Shown to others: the trade-in waiting at his kerb is a `ctx.mp.showMine` puppet; the car she's driving is her ride on
// everyone's screen already.
// Service: ctx.parking.refael = { left(), kerb(), car, job, bay(), takeKeys(), debug }
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { models, cloneWithColors } from "../../models.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { kerbAt } from "../places/out.js";
import { dayLedger, live, townId, onFoot, busy, dist, chip, payJob, thin } from "../earn/common.js";
import { holyNow } from "../storefronts/hours.js";
import * as CO from "./course.js";
import { REFAEL } from "./pay.js";

/** Every number of the job. pay[k-1] for k stars; reach / neat: metres + degrees from the bay. */
export const RV = { ...REFAEL, near: 70, ahead: 6, lose: 600, reach: 1.7, neat: [[0.6, 12], [1.1, 25]],
    bay: { x: -7.0, z: 16.9 } };          // (the lane's far side, toward the closed end: clear of the bay row a level sets out)
const LINES = {
    hand: ["A trade-in just came back! Park it on the municipal lot on E 8th — nice and neat, buyers look at bumpers.",
        "Take this one round to the lot on E 8th. Gently! It's pre-loved, not pre-dented.",
        "No room here, motek. The municipal lot, E 8th, the VALET spot by the curb. Go, go."],
    done: { 3: ["Like a glove! Uncle Refael is kvelling.", "Perfect. You park better than my salesmen. Don't tell them."],
        2: ["Good! A little crooked, but the buyers won't notice. Probably.", "Nice. Next one, straighter."],
        1: ["It's… in the spot. Mostly. Thank you, motek.", "Parked! Ish. I'll send someone to straighten it."] },
    slow: "Another one came back. The tip's smaller now, motek — I've paid for the good ones today.",
    back: "Uncle Refael called — he wants his car back on the lot, not on a joyride. 🔑",
};
const PAINT = ["#8D6E63", "#546E7A", "#C0A060", "#2E7D32", "#6A1B9A", "#B71C1C", "#ECEFF1"];
const pick = a => a[Math.floor(Math.random() * a.length)];
const R = { car: null, job: null, mark: null, c: { el: null, text: "" } };
const L = () => dayLedger("rf");
/** Full-tip trade-ins left today (past them the cars still come back — the tip halves each time: ci/limits). */
export const left = () => Math.max(0, RV.cap - L().n);
const lotHere = () => { const l = CO.townLot(); return l && townId() === l.town ? CO.townCourseNow() : null; };
const dealer = () => (ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot("dealer") : null);
/** The kerb in front of his showroom (where a trade-in waits) — only in a town with both his lot and a course lot. */
export function kerb() { const sp = dealer(); return sp && lotHere() && ctx.world && ctx.world.road ? kerbAt(sp, RV.ahead) : null; }
/** The VALET bay on the municipal lot (world {x, z, h}): parallel, on the lane's far side toward the closed end. */
export function bay() {
    const c = lotHere();
    if (!c) return null;
    const p = CO.toWorld(c, RV.bay.x, RV.bay.z, {});
    return { x: p.x, z: p.z, h: CO.hWorld(c, CO.START_H) };
}
// (Shabbos / Yom Tov: his showroom is shut, and nobody brings a trade-in back)
const open = () => live() && !holyNow() && !!kerb() && !(ctx.parking && ctx.parking.active);

// ── the trade-in at his kerb ──
function bringCar() {
    if (R.car || R.job || !models.sedan) return false;
    const k = kerb();
    if (!k) return false;
    const colors = { Paint: pick(PAINT) };
    const obj = cloneWithColors(models.sedan, colors);
    obj.position.set(k.x, 0, k.z); obj.rotation.y = k.h; obj.name = "RefaelTradeIn";
    ctx.scene.add(obj);
    R.car = { obj, x: k.x, z: k.z, h: k.h, colors };
    return true;
}
function dropCar() { if (R.car) { R.car.obj.removeFromParent(); R.car = null; } }
const nearFoot = (p, r) => { const f = onFoot() ? ctx.foot.pos : null; return !!(f && p && Math.hypot(p.x - f.x, p.z - f.z) < r); };
const keysSpot = {
    r: 3.2, short: "PARK IT",
    pos() { return R.car && !R.job && nearFoot(R.car, 5) ? { x: R.car.x, z: R.car.z } : null; },
    label() { const m = thin(L().n, RV.cap); return `🔑 PARK IT FOR UNCLE REFAEL — ${Math.round(RV.pay[0] * m)}–${Math.round(RV.pay[2] * m)} 💰`; },
    act() { if (!busy()) takeKeys(); },
};
// (ci/freedom: the day's trade-ins done → the kerb isn't silent: Uncle Refael says why)
export const DONE_LINE = "*Uncle Refael, from the showroom door* No more trade-ins today, motek — the lot's FULL. Tomorrow, first thing!";
const doneSpot = {
    r: 3.2, short: "REFAEL",
    pos() { if (!(live() && !holyNow() && left() <= 0 && !R.car && !R.job)) return null; const k = kerb(); return k && nearFoot(k, 4) ? { x: k.x, z: k.z } : null; },
    label: () => "🔑 UNCLE REFAEL'S CURB",
    act() { try { const k = kerb(); if (k && ctx.foot && ctx.foot.say) ctx.foot.say(ctx.foot.obj, DONE_LINE, 3.4); } catch (e) { /* */ } },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(keysSpot); ctx.foot.addSpot(doneSpot); } });
/** She takes the keys: into his trade-in (her own car stays put), a light over the VALET bay. */
export function takeKeys() {
    const c = R.car, b = bay();
    if (!c || !b || !ctx.foot || !ctx.foot.hopInto) return false;
    R.job = { to: b, town: townId(), t: 0 };
    if (ctx.foot.say) ctx.foot.say(c.obj, left() > 0 ? pick(LINES.hand) : LINES.slow, 3.4);
    ctx.foot.hopInto({ vtype: "car", key: "sedan", colors: c.colors, x: c.x, z: c.z, h: c.h, how: "valet" }, { before() { dropCar(); } });
    markBay(true);
    emit("earn:job", { kind: "refael", phase: "start" });
    return true;
}
/** The bay's paint while a job is on (a yellow outline on the town course, in its frame). */
function markBay(on) {
    if (R.mark) { R.mark.removeFromParent(); R.mark = null; }
    const c = lotHere();
    if (!on || !c) return;
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#FFD54F" });
    const x = RV.bay.x, z = RV.bay.z, hl = 2.7, hw = 1.25;
    for (const [w, d, px, pz] of [[hl * 2, 0.14, x, z - hw], [hl * 2, 0.14, x, z + hw], [0.14, hw * 2, x - hl, z], [0.14, hw * 2, x + hl, z]]) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m);
        s.position.set(px, 0.052, pz); g.add(s);
    }
    g.position.set(c.O.x, 0, c.O.z); g.rotation.y = c.phi; g.name = "RefaelValetBay";
    ctx.scene.add(g);
    R.mark = g;
}
function stop(why) {
    R.job = null;
    hideBeacon("parking:rf"); markBay(false); chip(R.c, "refael", "🔑", null);
    if (why === "lost") H.toast(LINES.back, "", { key: "parking:rf" });
}
function parked(stars) {
    const led = L(), pay = Math.max(1, Math.round(RV.pay[stars - 1] * thin(led.n, RV.cap)));
    led.n++; led.coins += pay; saveSoon();
    stop("done");
    const extra = payJob(pay, "parking:refael");
    emit("stat", { id: "parkingRefael", n: 1 });
    emit("earn:job", { kind: "refael", phase: "done", pay, stars });
    H.toast(`🔑 ${"★".repeat(stars)} Uncle Refael: "${pick(LINES.done[stars])}" +${pay} ${extra} 💰`, "gold", { key: "parking:rf", prio: 3 });
    if (ctx.foot && ctx.foot.start) ctx.foot.start("parked", { noIntro: true });
}
/** How neat she is in the bay right now: 0 (not in it) … 3. */
function neatness(b, car) {
    const m = Math.hypot(b.x - car.pos.x, b.z - car.pos.z);
    if (m > RV.reach) return 0;
    const d = ((car.h - b.h) % Math.PI + Math.PI) % Math.PI;       // (either way along the kerb)
    const dh = Math.min(d, Math.PI - d) * 180 / Math.PI;
    return m < RV.neat[0][0] && dh < RV.neat[0][1] ? 3 : m < RV.neat[1][0] && dh < RV.neat[1][1] ? 2 : 1;
}
let tickT = 0;
hook("hud", dt => {
    if ((tickT -= dt) <= 0) {
        tickT = 0.5;
        const want = open() && !R.job && nearFoot(kerb(), RV.near);
        if (want && !R.car) bringCar();
        else if (!want && R.car && !nearFoot(R.car, RV.near + 20)) dropCar();
        if (R.car && !open()) dropCar();
    }
    const j = R.job;
    if (!j) return;
    const c = ctx.car;
    if (!live() || townId() !== j.town || ctx.state === "title" || busy() || !lotHere()) { stop("gone"); return; }
    if (ctx.state === "footRun" && j.drove) { stop("gone"); return; }      // (she got out before the bay)
    if (ctx.state !== "playing" || !c) return;
    j.drove = true;
    const b = j.to, m = Math.hypot(b.x - c.pos.x, b.z - c.pos.z);
    if (m > RV.lose) { stop("lost"); return; }
    beacon("parking:rf", b.x, b.z, "#FFD54F", 1.4, 12);
    chip(R.c, "refael", "🔑", `🔑 Park Refael's trade-in on the municipal lot<small>${dist(m)}</small>`);
    if (Math.abs(c.speed) < 0.8) { const k = neatness(b, c); if (k) parked(k); }
});
on("run:start", () => { dropCar(); if (R.job) stop("gone"); });
on("town:leave", () => { dropCar(); if (R.job) stop("gone"); });
// (everyone near sees the trade-in waiting at his kerb)
on("boot", () => { try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("refael_tradein", { model: "sedan", colors: { Paint: "#8D6E63" }, source: () => (R.car ? [{ x: R.car.x, z: R.car.z, h: R.car.h }] : null) }); } catch (e) { /* offline */ } });

export const refael = { left, kerb, bay, takeKeys, get car() { return R.car ? { x: R.car.x, z: R.car.z } : null; }, get job() { return R.job ? { to: Object.assign({}, R.job.to) } : null; },
    debug: { R, RV, L, PAY: RV.pay, CAP: RV.cap, open, mult: () => thin(L().n, RV.cap), keysSpot, neatness, reset() { const l = L(); l.n = 0; l.coins = 0; dropCar(); if (R.job) stop("gone"); } } };
