// features/dealers/drive.js — 🔑 A TEST DRIVE THAT GOES SOMEWHERE (ci/polish-road, 2026-12-23): both lots, one drive: up the
// highway to the Lookout (1.6 km), with Sal beside her (Mazelati) or the car itself talking (Tushla), and back.
//   • her own car stays on the lot as the hostage; she's in the other one, on the forecourt, nose up the road;
//   • on the way he has something to say: pulling out, over 75, under 30, the wood, a bump, the last stretch;
//   • she stops at the Lookout → the view, the question ("Nu?"): talk price / order it, or take me back; a cut back to the lot;
//   • every real bump is a scratch: TRIP.scratch coins at the end, what she has. A clean drive: Sal has one more patience;
//   • past the Lookout he wants it back; TRIP.grace s later he phones it in as stolen, from the seat beside her (ctx.law.callIn,
//     the same as Uncle Refael's: shops/dealer.js). She stops the car or gets caught: it's over.
// Pays nothing, gives nothing away. In a party: her own drive (the car's looks travel with her update, as any skin's).
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { SKINS } from "../../car.js";
import { LAP, lapS } from "../../world.js";
import { spawnPerson } from "../../core/people.js";
import { seat, unseat } from "../hustle/rider.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { inv } from "../garage/data.js";
import { sayAt } from "../world/places.js";
import { forecourt } from "./deliver.js";
import { DS } from "./perks.js";
import { SAL, EV_CONFIG, TRIP, LUX, EV } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const T = { on: false, brand: "", id: null, orig: null, sp: null, goal: 0, s0: 0, t: 0, said: null, quiet: 0, hits: 0, hitT: 0, past: -1, hot: false, busy: false, sal: null, chip: null, after: null };
const W = () => (T.brand === "sal" ? SAL.drive : EV_CONFIG.drive), WHO = () => (T.brand === "sal" ? SAL.name : `The ${SKINS[T.id].name}`), LOOK = () => (T.brand === "sal" ? { emoji: SAL.emoji, color: SAL.color } : { emoji: "⚡", color: "#3E6AE1" });
const fill = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ""));
ctx.addActivity("dealerdrive", () => T.on && !T.hot);

function line(k, o = {}, force = false) {
    if (!T.on || T.said.has(k) || (!force && T.quiet > 0) || ctx.dialogOpen) return false;
    T.said.add(k); T.quiet = 7;
    const text = fill(pick(W()[k]), Object.assign({ c: fmt(TRIP.scratch) }, o));
    if (T.sal) sayAt(text, T.sal.obj, { who: SAL.name, dur: 4.4, y: 1.6 }); else sayAt(text, ctx.car.obj, { who: WHO(), dur: 4.4, y: 2.2 });
    return true;
}
function chip(html) {
    if (!html) { if (T.chip) { T.chip.remove(); T.chip = null; } return; }
    if (!T.chip) { T.chip = document.createElement("div"); T.chip.className = "day-chip"; H.hudSlot("left").appendChild(T.chip); H.objective(T.chip, { prio: H.OBJ.errand, id: "dealerdrive", icon: "🔑" }); }
    if (T.chip.dataset.t !== html) { T.chip.dataset.t = html; T.chip.innerHTML = html; }
}
// (one activity at a time, like Uncle Refael's test drive: a robbery, a cameo or a job's call used to start in the middle of it. Reported stolen, it is just the car she drives)
ctx.addActivity("dealerdrive", () => T.on && !T.hot);
/** Can she start one from here? "" or the line saying what he wants first. */
export function whyNot(brand) {
    const D = brand === "sal" ? SAL.drive : EV_CONFIG.drive;
    if (T.on || !ctx.foot || !ctx.foot.active || !ctx.foot.drive) return " ";
    return ctx.foot.ownCar === "parked" || ctx.foot.ownCar === "ok" ? "" : pick(D.hostage);
}
/** Off she goes in car `id` from showroom spot `sp`. after(id, bought?): what "talk price" opens once she's back on the lot. */
export function startDrive(brand, id, sp, after) {
    const w = sp && forecourt(sp, 2);
    if (!w || whyNot(brand)) return false;
    const base = Math.floor(sp.s / LAP) * LAP;
    Object.assign(T, { on: true, brand, id, orig: ctx.car.skinKey, sp, goal: base + TRIP.to, s0: sp.s, t: 0, said: new Set(), quiet: 0, hits: 0, hitT: 0, past: -1, hot: false, busy: false, after, still: 0 });
    const swap = () => {
        ctx.car.setSkin(id);
        ctx.foot.drive({ own: true, x: w.x, z: w.z, h: w.h, how: "testDrive" });
        if (ctx.car.showDriver) ctx.car.showDriver(true);
        if (brand === "sal") try { T.sal = spawnPerson("npcMan", { colors: SAL.colors }); T.sal.obj.name = "SalSeat"; if (!seat(T.sal, { who: SAL.name })) T.sal = null; } catch (e) { T.sal = null; }
        line("start", {}, true);
    };
    if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap();
    emit("dealers:ev", { id, act: "test" });
    emit("dealers:drive", { id, phase: "start", brand });
    return true;
}
/** Over. where: "lot" (a cut back to the forecourt, on her feet) | "here" (a scene has her: only the car goes back). */
export function endDrive(why, where = "lot", then = null) {
    if (!T.on) return false;
    const { id, orig, sp, brand } = T, clean = why === "there" && !T.hits;
    T.on = false; chip(""); hideBeacon("dealerdrive");
    const restore = () => {
        if (T.sal) { try { unseat(T.sal); } catch (e) { /* gone */ } T.sal.obj.removeFromParent(); T.sal = null; }
        if (ctx.car.skinKey === id) ctx.car.setSkin(orig || inv.selectedSkin || "pink");
    };
    if (clean) { DS.clean = Object.assign({}, DS.clean, { [id]: 1 }); }
    emit("dealers:ev", { id, act: "testEnd" });
    emit("dealers:drive", { id, phase: "end", why, clean, hits: T.hits, brand });
    if (where === "here") { restore(); return true; }
    const swap = () => {
        restore();
        if (ctx.foot.active) ctx.foot.end("dealer");
        const w = forecourt(sp, 0), c = ctx.car, n = w && ctx.world.highway ? ctx.world.highway.nearest(w.x, w.z, sp.s, {}) : null;
        if (w) { c.place(w.x, w.z, w.h); if (n) { c.s = n.s; c.d = n.d; } c.vx = c.vz = c.vF = 0; }
        if (ctx.world.prebuild) ctx.world.prebuild(sp.s);
        if (ctx.traffic && ctx.traffic.clear) ctx.traffic.clear();
        ctx.foot.start("droveOff", { noIntro: true, drivable: true, line: "" });
        if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
        if (then) setTimeout(then, 700);
    };
    if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap();
    return true;
}
/** The paint: a coin or a hundred, never more than she has. */
async function bill() {
    if (!T.hits) { await say(WHO(), pick(W().clean), LOOK()); return; }
    const due = T.hits * TRIP.scratch, pay = Math.min(due, wallet.coins);
    await say(WHO(), fill(pick(W().bill), { n: T.hits, c: fmt(due) }).replace(/^1 little kisses/, "One little kiss"), LOOK());
    if (pay > 0) wallet.spend(pay);
    if (pay < due) await say(WHO(), pick(W().broke), LOOK());
}
async function there() {
    T.busy = true;
    const { id, after, brand } = T;
    try {
        const i = await choose(WHO(), pick(W().there), [brand === "sal" ? "🤝 Let's talk price" : "⚡ Order it", "🔑 Take me back"], LOOK());
        if (!T.on) return;
        await bill();
        if (T.on) endDrive("there", "lot", i === 0 && after ? () => after(id) : null);
    } catch (e) { console.error("[dealers] drive", e); endDrive("there"); } finally { T.busy = false; }
}
hook("hud", dt => {
    if (!T.on || ctx.paused) return;
    const st = ctx.state;
    if (st === "footRun") { if (T.t > 1.5 && !T.busy) endDrive("out"); return; }
    if (st !== "playing" || T.busy || ctx.dialogOpen) return;
    const car = ctx.car, v = car.speed, left = T.goal - car.s, gone = car.s - T.s0;
    T.t += dt; T.quiet -= dt; T.hitT -= dt;
    if (!T.hot) {
        const p = ctx.world.highway.point(T.goal, 12.5, {});
        if (left < 420 && left > -200) beacon("dealerdrive", p.x, p.z, "#C9A227", 2.4, 16); else hideBeacon("dealerdrive");
        const mi = Math.abs(left) / 1609, far = mi >= 0.1 ? `${mi.toFixed(1)} mi` : `${Math.max(0, Math.round(Math.abs(left) * 3.28 / 50) * 50)} ft`;
        chip(T.past >= 0 ? `🔑 Turn back · <span class="bad">${Math.max(0, Math.ceil(TRIP.grace - T.past))} s</span><small>the Lookout is behind you</small>` : `🔑 To the Lookout · <span class="ok">${far}</span><small>${left > -16 ? "pull in on the right and stop" : "it's behind you"}</small>`);
    } else chip(`🔥 Hot car · <span class="bad">the ${SKINS[T.id].name}</span><small>stop, and it's over</small>`);
    // there: stopped in the pull-in
    if (!T.hot && Math.abs(left) < 16 && car.d > 8 && car.d < 19 && v < 1.6) { there(); return; }
    if (T.hot) { T.still = v < 1 ? T.still + dt : 0; if (T.still > 3) endDrive("stopped"); return; }
    if (left < -TRIP.past || gone < -TRIP.past) {      // (past the Lookout, or off down the road the other way)
        if (T.past < 0) { T.past = 0; line("past", {}, true); }
        T.past += dt;
        if (T.past >= TRIP.grace) {
            T.hot = true; line("call", {}, true);
            try { if (ctx.law && ctx.law.callIn) ctx.law.callIn(TRIP.charge, { msg: `📞 ${T.brand === "sal" ? "Sal Mazel" : "The car"} reported the ${SKINS[T.id].name} stolen` }); } catch (e) { console.error("[dealers] report", e); }
            try { if (ctx.react && ctx.react.did) ctx.react.did("testcar", { crooked: 2 }, [], "trade"); } catch (e) { /* */ }
        }
        return;
    }
    if (T.past >= 0 && left > -TRIP.past + 60) T.past = -1;
    // what he has to say
    if (gone > 90 && v > 8) line("merge");
    if (left < 430 && left > 60) line("near", {}, true);
    else if (v > 33.5) line("fast");
    else if (T.t > 16 && v < 13 && gone > 120) line("slow");
    else { const m = lapS(car.s); if (m > 1770 && m < 2040) line("wood"); }
});
on("crash", e => {
    if (!T.on || T.hitT > 0 || ctx.state !== "playing" || !((e && e.impact) > 4)) return;
    T.hits++; T.hitT = 1.5; T.said.delete("hit"); line("hit", {}, true);
});
on("state", ({ to }) => { if (T.on && !T.busy && !["playing", "footRun", "paused"].includes(to) && !/^world/.test(to)) endDrive("scene", "here"); });
on("town:enter", () => { if (T.on) endDrive("left", "here"); });
on("run:start", () => { if (T.on) endDrive("abort", "here"); });
on("title", () => { if (T.on) endDrive("abort", "here"); });
/** Did she bring this one back without a scratch? (haggle.js: one more patience, once) */
export function cleanOnce(id) { if (!DS.clean || !DS.clean[id]) return false; delete DS.clean[id]; return true; }
export const driveDebug = { T, whyNot, startDrive, endDrive, LUX, EV };
