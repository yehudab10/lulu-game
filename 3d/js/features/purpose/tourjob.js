// features/purpose/tourjob.js — 🚩 A LITTLE PAID WORK THERE (stage 3d; numbers + words: data.js › TOURJOB).
//   THE LOST TOUR  once she's done Moti's tour herself, a group of Americans stands lost on Zion Square (four people who
//                  turn their map round, look about, grumble). ✋ → Mrs. Shapiro ASKS → they FOLLOW her in a gaggle down
//                  Ben Yehuda to Moti's stops; at each she picks what to tell them (true-ish +2 · a joke +1 · nonsense 0)
//                  and they react (a clap, a laugh, a shrug); after the last stop they tip by the score — earn's real-day
//                  ledger, TOURJOB.perDay tours a day. Walk off and leave them → they wait for Moti, nothing paid.
//   THE COURIER    abroad's own favour (a box for someone's cousin, one a ticket) now also pays TOURJOB.courier.
// Israel only (the group lives in Jerusalem; the courier is delivered at Ben Gurion). Never on Shabbos there, never in
// Dina's mode. Local to her (the group is her job's own people, like a careers call).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { toWorld } from "../town/plan.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { dayLedger, payJob, chip, thin } from "../earn/common.js";
import { TOUR } from "../jerusalem/dolines.js";
import { C as CROWD } from "../homes/crowd.js";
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
const can = () => T.live() && inJlm() && didMoti() && !shabbos() && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive));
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
        shotOn({ x: ctx.foot.pos.x, z: ctx.foot.pos.z }, centre(), "ask");
        const k = await choose(lead.who, J.ask, [J.yes, J.no], sp);
        shotOff();
        if (k !== 0 || T.st !== "idle") return;
        T.st = "lead"; T.i = 0; T.score = 0; T.trail = []; T.away = 0;
        bubble(lead, J.go, 3);
        for (const p of T.ppl) { try { p.act("hop"); } catch (e) { /* */ } }
        emit("purpose:tour", { phase: "start" });
    } finally { T.busy = false; }
}
/** 🎬 THE STREET SHOT: for the ask and for each "tell them" the picture eases from the play camera to a side view of
 *  Lulu and the group facing each other (a post-step, like core/talkcam.js; at weight 0 it is the play camera). */
const SHOT = { on: false, w: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), tmp: new THREE.Vector3(), dir: new THREE.Vector3() };
/** Does the lens at p see her and every one of the four? (the BEN YEHUDA sign stood right in front of it and hid Josh) */
const _ray = new THREE.Raycaster(), _from = new THREE.Vector3(), _to = new THREE.Vector3();
function clearView(a, p, y) {
    const up = window.innerWidth < window.innerHeight, f = up ? 1.3 : 1, L = [];
    ctx.scene.children.forEach(o => { if (/^Town:|^Jerusalem$/.test(o.name)) o.traverseVisible(m => { if (m.isMesh && !m.isInstancedMesh) L.push(m); }); });
    _from.set(a.x + (p.x - a.x) * f, y * (up ? 1.2 : 1), a.z + (p.z - a.z) * f);
    const near = [0.35, 0.65].map(k => ({ x: _from.x + (a.x - _from.x) * k, z: _from.z + (a.z - _from.z) * k, y: 0.2 }));      // (…nor over the pavement at the picture's foot)
    return [a, ...near, ...T.ppl.map(q => q.obj.position)].every(q => { _to.set(q.x, q.y > 0.1 ? q.y : 1.1, q.z).sub(_from); _ray.far = _to.length() - 0.5; _ray.set(_from, _to.normalize()); return !_ray.intersectObjects(L, false).length; });
}
/** a = Lulu, b = the group's middle. mode "tell": the lens stands behind + beside HER (over her shoulder), so the four
 *  faces read and she is in profile; mode "ask": lifted and pulled back behind her, so she and the four are a normal size. */
function shotOn(a, b, mode = "tell") {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
    const R = (ctx.town && ctx.town.occluders) || [], free = (x, z) => !R.some(r => x > r.x0 - 0.6 && x < r.x1 + 0.6 && z > r.z0 - 0.6 && z < r.z1 + 0.6);
    // (candidates, the best first: for the ask farther back + higher, then closer + higher still when a wall is behind her)
    const C = mode === "ask" ? [[5.2, 1.6, 3.5], [3.8, 1.2, 4.3], [2.6, 0.8, 5.2], [1.6, 0, 6.0]] : [[2.3, 2.7, 1.95], [1.6, 2.2, 2.3], [1.0, 1.7, 2.8]];
    // (ci/polish3: and nobody of the street's crowd standing at the lens — a passer-by's head filled a corner of the tell shot)
    const peds = (CROWD && CROWD.on && CROWD.peds) || [];
    const clearOfPeople = p => !peds.some(q => q && !q.hidden && Number.isFinite(q.x) && Math.hypot(q.x - p.x, q.z - p.z) < 1.5);
    const open = p => [0.4, 0.75, 1].every(k => free(a.x + (p.x - a.x) * k, a.z + (p.z - a.z) * k)) && clearOfPeople(p);
    let p = null, y = 0, first = null;
    for (const [bk, lat, yy] of C) { for (const sg of [1, -1]) { const q = { x: a.x - ux * bk + sg * -uz * lat, z: a.z - uz * bk + sg * ux * lat }; if (!open(q)) continue; if (!first) first = [q, yy]; if (clearView(a, q, yy)) { p = q; y = yy; break; } } if (p) break; }
    if (!p && first) [p, y] = first;
    // (the ask is always at the group's own spot on Zion Square — open paving the town's blocks count as a lot: stand there anyway)
    if (!p && mode === "ask") { p = { x: a.x - ux * 3.8 - uz * 1.2, z: a.z - uz * 3.8 + ux * 1.2 }; y = 4.3; }
    if (!p) { SHOT.on = false; return false; }          // (no open street for the lens: the street's own camera frames it)
    SHOT.at = p; SHOT.y = y;
    SHOT.look.set(a.x + dx * (mode === "ask" ? 0.7 : 0.8), mode === "ask" ? 1.0 : 1.25, a.z + dz * (mode === "ask" ? 0.7 : 0.8));
    SHOT.from = { x: a.x, z: a.z }; SHOT.on = true; SHOT.mode = mode; SHOT.ly = SHOT.look.y;
    return true;
}
const shotOff = () => { if (!SHOT.hold) SHOT.on = false; };
/** The four stand in a loose half-circle `r` m from her, on the side away from the thing she's telling them about. */
function gather(me, away, r = 2.3) {
    const a0 = Math.atan2(away.x, away.z);
    T.arc = T.ppl.map((p, k) => { const a = a0 + (k - (T.ppl.length - 1) / 2) * 0.52; return { x: me.x + Math.sin(a) * r, z: me.z + Math.cos(a) * r }; });
    return { x: me.x + away.x * r, z: me.z + away.z * r };
}
const settle = (secs = 2.4) => new Promise(res => { T.settle = { t: secs, res }; });
async function tell() {
    if (T.busy || T.st !== "lead") return;
    T.busy = true;
    try {
        const s = STOPS[T.i], lines = J.tell[s.id] || J.tell["*"], me = { x: ctx.foot.pos.x, z: ctx.foot.pos.z }, w = stopW(T.i);
        // she turns her back to the thing and faces them; they come round into a half-circle; the beacon goes
        let ax = me.x - w.x, az = me.z - w.z; const al = Math.hypot(ax, az);
        if (al < 0.6) { const h = (ctx.foot.obj && ctx.foot.obj.rotation.y) || 0; ax = -Math.sin(h); az = -Math.cos(h); } else { ax /= al; az /= al; }
        const gc = gather(me, { x: ax, z: az });
        T.st = "tell"; hideBeacon("purpose:tour");
        T.telling = true;
        try { ctx.foot.script({ update(dt, P, F) { if (F.lulu) { F.lulu.face(gc.x, gc.z, dt, 6); F.lulu.update(dt, { walk: 0 }); } return T.telling; }, abort() { T.telling = false; } }); } catch (e) { /* she just stands */ }
        shotOn(me, gc, "tell");
        await settle();
        try { if (ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu && ctx.foot.debug.F.lulu.act) ctx.foot.debug.F.lulu.act("point"); } catch (e) { /* */ }
        // (the three in a new order every time: there is no "always the first one")
        const order = [0, 1, 2]; for (let n = 2; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [order[n], order[m]] = [order[m], order[n]]; }
        const k = await choose("Lulu", `${s.name}. Everyone's looking at you.`, order.map(o => `“${lines[o]}”`), { emoji: "🚩" });
        if (k >= 0 && k <= 2 && T.st === "tell") {
            const got = order[k], pts = got === 0 ? 2 : got === 1 ? 1 : 0;
            T.score += pts;
            const [line, gest] = J.react[pts];
            T.ppl.forEach((p, n) => { try { p.act(n === 0 || pts ? gest : "shrug"); } catch (e) { /* */ } });
            T.pose = pts;
            await say(T.ppl[(T.i + 1) % T.ppl.length].who, line, { emoji: "🧳", color: "#F06292" });
            T.log.push({ stop: s.id, pts });
            emit("purpose:tour", { phase: "stop", stop: s.id, pts });
            T.i++;
        }
        T.telling = false; T.arc = null; shotOff();
        if (T.st === "tell") { T.st = "lead"; if (T.i >= STOPS.length) finish(); }
    } finally { T.busy = false; T.telling = false; }
}
function finish() {
    const max = STOPS.length * 2, L = dayLedger("purposeTour");
    // (no wall — ci/limits: lost groups keep turning up; past J.perDay a day the tip shrinks a little each time — the late
    //  groups already half-know the way: earn's gentle thin, never below a coin)
    const p = Math.max(1, Math.round((J.pay[0] + (J.pay[1] - J.pay[0]) * Math.min(1, T.score / max)) * thin(L.n, J.perDay)));
    L.n++; L.coins += p;
    const extra = payJob(p, "purpose:tour");
    H.toast(J.tip(p, extra), "gold", { prio: 3, key: "purposeTour" });
    bubble(T.ppl[0], J.done(T.score), 4);
    // 👕 the first tour she leads: the Shapiros' spare tour T-shirt — hers, and on her
    try { if (ctx.clothes && ctx.clothes.give && ctx.clothes.wear && !(ctx.clothes.owns && ctx.clothes.owns("il_tourtee"))) { ctx.clothes.give("il_tourtee"); ctx.clothes.wear(Object.assign({}, ctx.clothes.current ? ctx.clothes.current() : {}, { top: "il_tourtee" }), "gift"); setTimeout(() => { if (T.ppl[1]) bubble(T.ppl[1], J.tee, 4); }, 2600); } } catch (e) { console.warn("[purpose] tee", e); }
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
        // (by them, the ✋ up: the picture lifts and pulls back — the four and her at a normal size, not the back of her head)
        if (!T.busy) { const nearThem = !!me && Math.hypot(me.x - T.c.x, me.z - T.c.z) < 4.2; if (nearThem && !SHOT.on) shotOn({ x: me.x, z: me.z }, centre(), "ask"); else if (!nearThem && SHOT.on) shotOff(); else if (nearThem && SHOT.on) { SHOT.from.x = me.x; SHOT.from.z = me.z; } }
        if (me && (T.idleT -= dt) <= 0 && Math.hypot(me.x - T.c.x, me.z - T.c.z) < 14 && !ctx.dialogOpen) { T.idleT = 9 + Math.random() * 6; bubble(pick(T.ppl), pick(J.idle)); }
        return;
    }
    if (T.settle && (T.settle.t -= dt) <= 0) { const r = T.settle.res; T.settle = null; r(); }
    if (T.st === "tell") {
        // in the half-circle, facing her
        T.ppl.forEach((p, k) => {
            const o = p.obj.position, want = (T.arc && T.arc[k]) || o, dx = want.x - o.x, dz = want.z - o.z, d = Math.hypot(dx, dz);
            let v = 0;
            if (d > 0.15) { v = Math.min(3.2, d / Math.max(dt, 0.016)); o.x += dx / d * v * dt; o.z += dz / d * v * dt; p.face(o.x + dx, o.z + dz, dt, 8); }
            else if (me) p.face(me.x, me.z, dt, 6);
            p.update(dt, { walk: v > 0.3 ? 1 : 0 });
        });
        if (T.settle && T.arc && T.ppl.every((p, k) => Math.hypot(T.arc[k].x - p.obj.position.x, T.arc[k].z - p.obj.position.z) < 0.25)) { const r = T.settle.res; T.settle = null; r(); }
        return;
    }
    // leading: a gaggle on her trail
    if (!me) return;
    const last = T.trail[T.trail.length - 1];
    if (!last || Math.hypot(me.x - last.x, me.z - last.z) > 0.5) { T.trail.push({ x: me.x, z: me.z }); if (T.trail.length > 40) T.trail.shift(); }
    // (a loose V beside and just behind her — inside the play camera's picture, never a queue behind the lens)
    const hd = (ctx.foot.obj && ctx.foot.obj.rotation.y) || 0, fx = Math.sin(hd), fz = Math.cos(hd);
    T.ppl.forEach((p, k) => {
        const o = p.obj.position, sg = k % 2 ? 1 : -1, row = k < 2 ? 1 : 2, lat = sg * (0.95 + (row - 1) * 0.85), back = 0.55 + (row - 1) * 1.15;
        const want = { x: me.x - fx * back + fz * lat, z: me.z - fz * back - fx * lat };
        const dx = want.x - o.x, dz = want.z - o.z, d = Math.hypot(dx, dz), gap = Math.hypot(me.x - o.x, me.z - o.z);
        let v = 0;
        if (d > 0.3) { v = Math.min(gap > 7 ? 5 : 3.4, d / Math.max(dt, 0.016)); o.x += dx / d * v * dt; o.z += dz / d * v * dt; p.face(o.x + dx, o.z + dz, dt, 8); }
        else p.face(o.x + fx, o.z + fz, dt, 5);
        p.update(dt, { walk: v > 0.3 ? Math.min(1, v / 2.6) : 0 });
    });
    const c = centre(), far = Math.hypot(me.x - c.x, me.z - c.z);
    T.away = far > J.lost ? T.away + dt : 0;
    if (T.away > 4) { bubble(T.ppl[0], J.gone, 4); emit("purpose:tour", { phase: "left" }); drop(); T.t = 30; return; }
    const s = STOPS[T.i], w = stopW(T.i);
    beacon("purpose:tour", w.x, w.z, "#F06292", 1.2, 3);
    chip(T.chip, "purpose:tour", "🚩", J.chip(T.i + 1, STOPS.length, s.name));
});
hook("hud", dt => {
    if (!SHOT.on && SHOT.w < 0.01) { SHOT.w = 0; return; }
    const cam = ctx.camera;
    if (!cam || !SHOT.at || T.st === "off") { SHOT.on = false; SHOT.w = 0; return; }
    SHOT.w += ((SHOT.on ? 1 : 0) - SHOT.w) * Math.min(1, (dt || 0.016) * 3.2);
    const k = SHOT.w * SHOT.w * (3 - 2 * SHOT.w), up = window.innerWidth < window.innerHeight, f = up ? 1.3 : 1;
    SHOT.pos.set(SHOT.from.x + (SHOT.at.x - SHOT.from.x) * f, SHOT.y * (up ? 1.2 : 1), SHOT.from.z + (SHOT.at.z - SHOT.from.z) * f);
    // (ci/polish3: the ask's choice box covers the lower ~40 % of a sideways phone — Lulu stood under it; aimed lower, the
    //  picture tilts down and she and the four sit in the clear top of the screen)
    //  (a "tell" line's box is one line: a little lower is enough)
    if (SHOT.ly != null) SHOT.look.y = up ? SHOT.ly : SHOT.mode === "ask" ? SHOT.ly - 1.6 : SHOT.ly - 0.6;
    cam.getWorldDirection(SHOT.dir); SHOT.tmp.copy(cam.position).addScaledVector(SHOT.dir, 5);
    cam.position.lerp(SHOT.pos, k); SHOT.tmp.lerp(SHOT.look, k); cam.lookAt(SHOT.tmp);
});
// 👯 other players see the group (golden rule 11 (b): puppets on her own update, 0 messages — the nearest three)
on("boot", () => {
    if (!ctx.mp || !ctx.mp.showMine) return;
    for (const key of [...new Set(J.group.map(g => g.key))]) {
        const g0 = J.group.find(g => g.key === key);
        ctx.mp.showMine("purpose_tour_" + key.toLowerCase().slice(3), { model: key, colors: g0.colors, source: () => (T.st === "off" || !T.live() ? [] : T.ppl.filter((p, k) => J.group[k].key === key && p.obj.parent).map(p => ({ x: p.obj.position.x, z: p.obj.position.z, h: p.obj.rotation.y }))) });
    }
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
export const TOURJOB_DBG = { T, SHOT, STOPS, J, can, left, spawn, drop, ask, tell, finish, stopW, centre };
