// features/purpose/tourjob.js — 🚩 A LITTLE PAID WORK THERE (stage 3d; numbers + words: data.js › TOURJOB).
//   THE LOST TOUR  once she's done Moti's tour herself, a group of Americans stands lost on Zion Square (four people who
//                  turn their map round, look about, grumble). ✋ → Mrs. Shapiro ASKS → they FOLLOW her in a gaggle down
//                  Ben Yehuda to Moti's stops; at each she picks what to tell them (true-ish +2 · a joke +1 · nonsense 0)
//                  and they react (a clap, a laugh, a shrug); after the last stop they tip by the score — earn's real-day
//                  ledger, TOURJOB.perDay tours a day. Walk off and leave them → they wait for Moti, nothing paid.
//   THE COURIER    abroad's own favour (a box for someone's cousin, one a ticket) now also pays TOURJOB.courier.
// Israel only (the group lives in Jerusalem; the courier is delivered at Ben Gurion). Never on Shabbos there, never in
// Dina's mode. Local to her (the group is her job's own people, like a careers call).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { toWorld } from "../town/plan.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { dayLedger, payJob, chip } from "../earn/common.js";
import { TOUR } from "../jerusalem/dolines.js";
import { TOURJOB as J } from "./data.js";

const T = { live: () => false, st: "off", ppl: [], i: 0, score: 0, trail: [], chip: { el: null, text: "" }, t: 0, idleT: 4, away: 0, busy: false, log: [] };
const STOPS = TOUR.stops.filter(s => s.id !== "gate");            // (the walkable ones: Zion Square → Ben Yehuda)
const W = (lx, lz) => toWorld(lx, lz, {});
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const pick = a => a[Math.floor(Math.random() * a.length)];
const left = () => Math.max(0, J.perDay - dayLedger("purposeTour").n);
const didMoti = () => { try { return !!(ctx.jlmdo && ctx.jlmdo.S.done.tour); } catch (e) { return false; } };
const shabbos = () => { try { return !!(ctx.il && ctx.il.shabbosIL()); } catch (e) { return false; } };
const can = () => T.live() && inJlm() && didMoti() && !shabbos() && left() > 0 && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive));
const bubble = (p, text, sec = 2.8) => { try { if (ctx.foot && ctx.foot.say) ctx.foot.say(p.obj, text, sec); } catch (e) { /* */ } };

function spawn() {
    const keys = [...new Set(J.group.map(g => g.key))];
    if (!keys.every(k => models[k])) { ensureModels(keys).catch(() => { }); return false; }
    const c = W(J.start[0], J.start[1]);
    T.ppl = J.group.map((g, k) => {
        const p = spawnPerson(g.key, { colors: g.colors });
        const a = k * Math.PI * 2 / J.group.length;
        p.obj.position.set(c.x + Math.sin(a) * 0.75, 0, c.z + Math.cos(a) * 0.75);
        p.obj.rotation.y = a + Math.PI; p.obj.name = "PurposeTourist" + k; p.who = g.name; p.gT = 1 + k * 1.3;
        ctx.scene.add(p.obj);
        return p;
    });
    T.st = "idle"; T.c = c;
    return true;
}
function drop() {
    for (const p of T.ppl) p.obj.removeFromParent();
    T.ppl = []; T.st = "off"; T.trail = [];
    hideBeacon("purpose:tour"); chip(T.chip, "purpose:tour", "🚩", null);
}
const centre = () => { let x = 0, z = 0; for (const p of T.ppl) { x += p.obj.position.x; z += p.obj.position.z; } return { x: x / T.ppl.length, z: z / T.ppl.length }; };
const stopW = i => { const s = STOPS[i]; return W(s.at[0], s.at[1]); };

async function ask() {
    if (T.busy || T.st !== "idle" || !can()) return;
    T.busy = true;
    try {
        const lead = T.ppl[0], sp = { emoji: "🧳", color: "#F06292" };
        for (const p of T.ppl) p.faceTo = ctx.foot.pos;
        const k = await choose(lead.who, J.ask, [J.yes, J.no], sp);
        if (k !== 0 || T.st !== "idle") return;
        T.st = "lead"; T.i = 0; T.score = 0; T.trail = []; T.away = 0;
        bubble(lead, J.go, 3);
        for (const p of T.ppl) { try { p.act("hop"); } catch (e) { /* */ } }
        emit("purpose:tour", { phase: "start" });
    } finally { T.busy = false; }
}
async function tell() {
    if (T.busy || T.st !== "lead") return;
    T.busy = true;
    try {
        const s = STOPS[T.i], lines = J.tell[s.id] || J.tell["*"];
        // (the same three every time, in an order that turns with the stop — nothing to memorise by position)
        const order = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2]][T.i % 4];
        const k = await choose("Lulu", `${s.name}. Everyone's looking at you.`, order.map(o => `“${lines[o]}”`), { emoji: "🚩" });
        if (k < 0 || k > 2 || T.st !== "lead") return;
        const got = order[k], pts = got === 0 ? 2 : got === 1 ? 1 : 0;
        T.score += pts;
        const [line, gest] = J.react[pts];
        T.ppl.forEach((p, n) => { try { p.act(n === 0 || pts ? gest : "shrug"); } catch (e) { /* */ } });
        await say(T.ppl[(T.i + 1) % T.ppl.length].who, line, { emoji: "🧳", color: "#F06292" });
        T.log.push({ stop: s.id, pts });
        emit("purpose:tour", { phase: "stop", stop: s.id, pts });
        if (++T.i >= STOPS.length) finish();
    } finally { T.busy = false; }
}
function finish() {
    const max = STOPS.length * 2, L = dayLedger("purposeTour");
    const p = Math.round(J.pay[0] + (J.pay[1] - J.pay[0]) * Math.min(1, T.score / max));
    L.n++; L.coins += p;
    const extra = payJob(p, "purpose:tour");
    H.toast(J.tip(p, extra), "gold", { prio: 3, key: "purposeTour" });
    bubble(T.ppl[0], J.done(T.score), 4);
    for (const q of T.ppl) { try { q.act("wave"); } catch (e) { /* */ } }
    emit("purpose:tour", { phase: "done", score: T.score, pay: p });
    emit("earn:job", { kind: "purposeTour", phase: "done", pay: p });
    emit("stat", { id: "purposeTours", n: 1 });
    T.st = "bye"; T.t = 6;
    hideBeacon("purpose:tour"); chip(T.chip, "purpose:tour", "🚩", null);
}

hook("hud", dt => {
    dt = dt || 0;
    if (T.st === "off") { if ((T.t -= dt) <= 0) { T.t = 1; if (can() && onFoot()) spawn(); } return; }
    if (!inJlm() || !T.live()) { drop(); return; }
    const me = onFoot() ? ctx.foot.pos : null;
    if (T.st === "bye") { for (const p of T.ppl) p.update(dt, { wave: T.t > 3 }); if ((T.t -= dt) <= 0) { drop(); T.t = 20; } return; }
    if (T.st === "idle") {
        if (!can()) { drop(); T.t = 5; return; }
        // lost, on the spot: they turn, look about, grumble (never four posts)
        for (const p of T.ppl) {
            if (me && Math.hypot(me.x - p.obj.position.x, me.z - p.obj.position.z) < 6) p.face(me.x, me.z, dt, 4);
            if ((p.gT -= dt) <= 0) { p.gT = 4 + Math.random() * 5; try { p.act(pick(["look", "shrug", "point", "sigh"])); } catch (e) { /* */ } }
            p.update(dt, {});
        }
        if (me && (T.idleT -= dt) <= 0 && Math.hypot(me.x - T.c.x, me.z - T.c.z) < 14 && !ctx.dialogOpen) { T.idleT = 9 + Math.random() * 6; bubble(pick(T.ppl), pick(J.idle)); }
        return;
    }
    // leading: a gaggle on her trail
    if (!me) return;
    const last = T.trail[T.trail.length - 1];
    if (!last || Math.hypot(me.x - last.x, me.z - last.z) > 0.5) { T.trail.push({ x: me.x, z: me.z }); if (T.trail.length > 40) T.trail.shift(); }
    T.ppl.forEach((p, k) => {
        // (each keeps her own distance behind, on the way Lulu came: the first point of her trail that far back)
        const o = p.obj.position, back = (k + 1) * 1.15;
        let want = me;
        for (let n = T.trail.length - 1; n >= 0; n--) { const q = T.trail[n]; if (Math.hypot(q.x - me.x, q.z - me.z) >= back) { want = q; break; } }
        const side = (k % 2 ? 1 : -1) * 0.45, dx = want.x + side - o.x, dz = want.z + side * 0.4 - o.z, d = Math.hypot(dx, dz);
        const gap = Math.hypot(me.x - o.x, me.z - o.z);
        let v = 0;
        if (d > 0.35 && gap > 1.3) { v = Math.min(gap > 9 ? 4.2 : 2.9, d / Math.max(dt, 0.016)); o.x += dx / d * v * dt; o.z += dz / d * v * dt; p.face(o.x + dx, o.z + dz, dt, 8); }
        else p.face(me.x, me.z, dt, 5);
        p.update(dt, { walk: v > 0.3 ? Math.min(1, v / 2.6) : 0 });
    });
    const c = centre(), far = Math.hypot(me.x - c.x, me.z - c.z);
    T.away = far > J.lost ? T.away + dt : 0;
    if (T.away > 4) { bubble(T.ppl[0], J.gone, 4); emit("purpose:tour", { phase: "left" }); drop(); T.t = 30; return; }
    const s = STOPS[T.i], w = stopW(T.i);
    beacon("purpose:tour", w.x, w.z, "#F06292", 1.2, 3);
    chip(T.chip, "purpose:tour", "🚩", J.chip(T.i + 1, STOPS.length, s.name));
});
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.6, short: "LEAD", pos() { if (T.st !== "idle" || T.busy || !onFoot() || !can()) return null; const c = centre(); return { x: c.x, z: c.z }; }, label: () => J.label, act: () => { ask(); } });
    ctx.foot.addSpot({ r: J.reach, short: "TELL", pos() {
        if (T.st !== "lead" || T.busy || !onFoot()) return null;
        const w = stopW(T.i), c = centre();
        return Math.hypot(ctx.foot.pos.x - w.x, ctx.foot.pos.z - w.z) < J.reach && Math.hypot(c.x - w.x, c.z - w.z) < J.reach + 6 ? { x: w.x, z: w.z } : null;
    }, label: () => J.tellLabel(STOPS[T.i].name), act: () => { tell(); } });
});
// 📦 the courier favour pays (abroad's own flow hands the box over at Ben Gurion: one a ticket)
on("abroad:courier", () => {
    if (!T.live()) return;
    const L = dayLedger("purposeCourier");
    L.n++; L.coins += J.courier;
    H.toast(J.courierTip(J.courier, payJob(J.courier, "purpose:courier")), "gold", { prio: 3, key: "purposeCourier" });
    emit("earn:job", { kind: "purposeCourier", phase: "done", pay: J.courier });
});
export function initTourJob(live) { T.live = live; }
export const TOURJOB_DBG = { T, STOPS, J, can, left, spawn, drop, ask, tell, finish, stopW, centre };
