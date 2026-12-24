// features/feds/box.js — 📦 THE BOX: their planned operation. Two gray cars side by side up the road at a federal forty-nine, blinkers on, a third coming up behind her at
// exactly the limit. In between them she is boxed in: they slow down, politely, to nothing. She can see it coming and do something: go round over the far lanes or
// the shoulder (they move over, slower than she does), turn round, stop before the back door closes. Caught = a calm voice at the window ("fedsCalm"), the sheet, court.
import * as THREE from "three";
import { ctx, on, hook, registerState, setState } from "../../core/ctx.js";
import { updateDriving } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import { LAP, lapS } from "../../world.js";
import { ensureModels, models } from "../../models.js";
import { BOX as T, CAR, CHARGE, LYNE, DOTT, OL } from "./data.js";
import * as R from "./rules.js";
import { S, hello, solo, way, onHighway, lulu, pick, note, emit, saveSoon, letter } from "./state.js";
import { nearest } from "./stateline.js";
import { add, dropAll } from "./graycar.js";
import { body, snack, stage, closeFile } from "./agents.js";

export const B = { on: null, calm: null };
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
/** A good stretch for it: no line, no exit, no tunnel mouth in the next ~900 m (JFK, the towns, the tunnels and the river keep it off). */
const BUSY = [[2650, 2850], [3300, 3950], [4500, 5000], [6250, 6700], [7700, 8000], [8500, 9250], [10850, 11250], [11650, 12350]];
export function clearRoad(s, D) { const a = Math.min(s, s + D * T.room), b = a + T.room; if (Math.abs(nearest(s + D * T.room / 2).gap) < T.room / 2 + 60) return false; const m = lapS(a); return !BUSY.some(([x, y]) => (m < y && m + T.room > x) || (m - LAP < y && m - LAP + T.room > x)) && b > a; }

/** The front cars: abreast, at T.v; the one nearer her line moves over to stand in front of her (b.lat), slower than she steers. Once she is in they brake. */
function lead(c, dt, b, i) {
    const me = ctx.car, D = b.D, gap = (c.s - me.s) * D, v = b.shut ? Math.max(0, c.speed - T.slow * dt) : c.speed + Math.max(-3 * dt, Math.min(3 * dt, (gap > 34 && b.near ? Math.max(T.meet, Math.min(T.v, me.speed - 3)) : T.v) - c.speed)); c.speed = v;          // (she hangs back? they slow down for her)
    c.dir = D;
    const lanes = T.lanes; let want = lanes[i] * D;
    if (gap > 0 && gap < 46 && b.cover === i) want = Math.max(-5.4, Math.min(8.2, me.d * D)) * D;
    c.sigTo = c.d + D * 3; c.dTarget = want; c.d += Math.sign(want - c.d) * Math.min(Math.abs(want - c.d), b.lat * dt * Math.min(1, v / 3)); c.s += D * v * dt;
}
function back(c, dt, b) {
    const me = ctx.car, D = b.D, gap = (me.s - c.s) * D, v = b.shut ? Math.max(0, me.speed + (gap - T.rearV) * 0.8) : Math.min(CAR.limit, me.speed + Math.max(-3, (gap - T.rear + 5) * 0.5)); c.dir = D;
    c.speed += Math.max(-9 * dt, Math.min(4 * dt, v - c.speed)); if (c.speed < 0.05) c.speed = 0; c.dTarget = Math.max(-5.25, Math.min(5.25, me.d)); c.d += Math.sign(c.dTarget - c.d) * Math.min(Math.abs(c.dTarget - c.d), b.lat * dt * Math.min(1, c.speed / 3)); c.s += D * c.speed * dt;
}
export function start() {
    if (B.on || !onHighway() || !models.sedan) return false; const D = way(), me = ctx.car; if (!clearRoad(me.s, D)) return false;
    dropAll(); const n = T.cars[Math.min(T.cars.length - 1, S.ops)], b = B.on = { D, n, lat: T.lat[Math.min(T.lat.length - 1, S.ops)], t: 0, shut: 0, in: 0, still: 0, front: [], back: null, cover: 0, said: 0, hornT: 3 };
    for (const c of ctx.traffic.cars.slice()) if (!c.keep && (c.s - me.s) * D > 60 && (c.s - me.s) * D < T.lead + 70 && c.d * D > 0) ctx.traffic.remove(c);      // (nobody else in between)
    for (let i = 0; i < n; i++) b.front.push(add(me.s + D * (T.lead + i * 1.5), D * T.lanes[i], D, T.v, (dt, c) => lead(c, dt, b, i), { box: true }));
    b.back = add(me.s - D * 150, D * 1.75, D, Math.min(CAR.limit, me.speed + 4), (dt, c) => back(c, dt, b), { box: true });
    ensureModels(["npcMan", "npcWoman"]).catch(() => {}); note("box", { n }); emit("feds:box", { phase: "start", n }); return true;
}
function end(how) {
    const b = B.on; if (!b) return; B.on = null; for (const c of [...b.front, b.back]) if (c) { c.keep = false; const v = c.speed; c.ai = (dt, q) => { q.speed = Math.min(CAR.limit, Math.max(q.speed, how === "caught" ? 0 : v) + 2 * dt); q.s += q.dir * q.speed * dt; }; }
    note("boxEnd", { how }); if (how === "off") R.later(S); if (how === "caught" || how === "off") return;
    const r = R.escaped(S); lulu(OL.got); emit("feds:box", { phase: "escaped", how, tired: r === "tired" }); if (r === "tired") { letter("The Line Office", OL.tired, "📏"); stage("tired"); } else stage("escaped");
}
const speak = (c, t) => { if (c && ctx.foot && ctx.foot.say) ctx.foot.say(c.obj, t, 3, { y: 2, edge: true }); };
hook("update", (dt, P, controlsOn) => {
    const b = B.on; if (!b || !ctx.car) return;
    if (ctx.state !== "playing" || ctx.world.district) return end("off");
    if (ctx.law && ctx.law.chasing || !solo()) return end("off");          // (somebody joined her: they drive on, like anybody)
    b.t += dt; const me = ctx.car, D = b.D, alive = b.front.filter(c => ctx.traffic.cars.includes(c)), up = alive.filter(c => !c.hit); if (!up.length) return end("broke");
    const gaps = up.map(c => (c.s - me.s) * D), g = Math.min(...gaps), rear = b.back && !b.back.hit && ctx.traffic.cars.includes(b.back) ? (me.s - b.back.s) * D : 1e9, ahead = Math.max(...gaps);
    if (!b.said && g < 190) { b.said = 1; lulu(S.tip ? OL.tip : pick(OL.herald)); }
    if (!b.sand && rear < 32 && g < 60 && b.t > 4) { b.sand = 1; lulu(OL.sandwich); }
    let near = 0, bd = 1e9; b.front.forEach((c, i) => { const q = Math.abs(c.d - me.d); if (!c.hit && q < bd) { bd = q; near = i; } }); b.cover = near;
    if (g < 60 && g > -5 && (b.hornT -= dt) <= 0) { b.hornT = 5.5; speak(b.front[near], pick(OL.horn)); }
    if (ahead < -T.past) return end("past"); if (g < T.far * 0.7) b.near = 1; if (b.near && g > T.far || rear > 1e8 && b.t > 12 || (b.t > 20 && g > 120 && me.speed < 4)) return end("away"); if (b.t > T.long && !b.shut) return end("long");
    const inside = g > 0 && g < T.front && rear > 0 && rear < T.rear + 4 && Math.abs(me.d) < 8.4;
    b.in = inside ? b.in + dt : Math.max(0, b.in - dt * 2); if (!b.shut && b.in > T.held) { b.shut = 1; note("shut"); speak(b.front[near], OL.horn[0]); } if (b.shut && !inside && b.in <= 0) b.shut = 0;
    b.still = b.shut && me.speed < 1.2 && inside ? b.still + dt : 0; if (b.still > T.still && controlsOn !== false) { const f = b.front.slice(), k = b.back; end("caught"); for (const c of [...f, k]) if (c) { c.keep = true; c.ai = (d2, q) => { q.speed = 0; }; } setState("fedsCalm", { cars: [...f, k] }); }
}, -55);

// ── the window: two people, a clipboard, a sandwich ──
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
registerState("fedsCalm", {
    hud: false, touch: false, pausable: true, driving: true,
    enter(d = {}) { const c = B.calm = { cars: (d.cars || []).filter(Boolean), two: null, t: 0, asked: false }; ctx.cam.blend(0.7); ensureModels(["npcMan", "npcWoman"]).then(() => { if (B.calm !== c) return; const me = ctx.car, sn = Math.sin(me.h), cs = Math.cos(me.h);
        c.two = [[LYNE, 1.55, 0.35], [DOTT, -1.6, 0.25]].map(([who, l, f]) => { const p = body(who), x = me.pos.x + cs * l + sn * f, z = me.pos.z - sn * l + cs * f; p.obj.position.set(x + cs * Math.sign(l) * 1.4 - sn * 4, 0, z - sn * Math.sign(l) * 1.4 - cs * 4); ctx.scene.add(p.obj); return { who, p, x, z }; }); }).catch(() => {}); },
    exit() { const c = B.calm; B.calm = null; if (!c) return; for (const m of c.two || []) m.p.obj.removeFromParent(); for (const q of c.cars) { q.keep = false; q.ai = (dt, x) => { x.speed = Math.min(CAR.limit, x.speed + 3 * dt); x.s += x.dir * x.speed * dt; }; } },
    update(dt) {
        const c = B.calm; if (!c) return; c.t += dt; updateDriving(dt, {}, false, { steer: 0, throttle: 0, brake: 0.3, handbrake: false, analog: true, hold: true }); let there = !!c.two;
        for (const m of c.two || []) { const o = m.p.obj.position, d = Math.hypot(m.x - o.x, m.z - o.z); if (d > 0.12) { there = false; const h = Math.atan2(m.x - o.x, m.z - o.z), v = Math.min(d / dt, 1.7); o.x += Math.sin(h) * v * dt; o.z += Math.cos(h) * v * dt; m.p.obj.rotation.y += wrap(h - m.p.obj.rotation.y) * Math.min(1, dt * 8); m.p.update(dt, { walk: v }); } else { m.p.face(ctx.car.pos.x, ctx.car.pos.z, dt, 5); m.p.update(dt, {}); } }
        if (!c.asked && (there || c.t > 7)) { c.asked = true; talk(c).catch(e => { console.error("[feds] window", e); free(); }); }
    },
    camera(dt) { const me = ctx.car, sn = Math.sin(me.h), cs = Math.cos(me.h), tall = ctx.camera.aspect < 1, L = tall ? 0.6 : -0.4, F = tall ? 10.2 : 4.3; ctx.cam.cinematic(_v.set(me.pos.x + cs * L + sn * F, tall ? 2.5 : 1.85, me.pos.z - sn * L + cs * F), _w.set(me.pos.x + cs * (tall ? 0.15 : 0.6), tall ? 0.75 : 1.05, me.pos.z - sn * (tall ? 0.15 : 0.6)), dt, 2.4, 46); return true; },
});
function free() { if (ctx.state === "fedsCalm") { ctx.G.invT = Math.max(ctx.G.invT || 0, 3); setState("playing"); } }
/** The sheet: the federal charge, then what crossed with her. */
export const sheet = () => [CHARGE, ...new Set(S.facts.slice().sort((a, b) => b.loot - a.loot).map(f => f.what).filter(w => w && w !== CHARGE && /[A-Z]/.test(w) && !/^A CAR|^HOT/.test(w)))].slice(0, 4);
async function talk(c) {
    const O = who => { const m = (c.two || []).find(q => q.who === who); return Object.assign({ emoji: who.emoji, color: who.color, framed: true }, m ? { person: m.p } : { noPerson: true }); }, act = (who, a) => { const m = (c.two || []).find(q => q.who === who); if (m) m.p.act(a); };
    act(LYNE, "nod"); if (await say(LYNE.name, OL.calm.replace("{hi}", hello()), O(LYNE)) < 0 || B.calm !== c) return; act(DOTT, "wave"); if (await say(DOTT.name, OL.calm2, O(DOTT)) < 0 || B.calm !== c) return;
    const rows = [["come", OL.come], ["note", OL.calmNo]]; if (snack()) rows.splice(1, 0, ["food", OL.calmFood]);
    const i = await choose(LYNE.name, OL.calmAsk, rows.map(r => r[1]), O(LYNE)), k = (rows[i] || rows[0])[0]; if (B.calm !== c) return;
    if (k === "food") { ctx.houseitems.take(snack()); act(DOTT, "panic"); await say(DOTT.name, OL.calmAte, O(DOTT)); act(LYNE, "facepalm"); await say(LYNE.name, OL.calmAte2, O(LYNE)); if (B.calm !== c) return; const r = R.escaped(S); emit("feds:box", { phase: "escaped", how: "food", tired: r === "tired" }); stage("escaped"); return free(); }
    act(LYNE, "write"); if (k === "note") await say(LYNE.name, OL.calmPolite, O(LYNE)); await say(LYNE.name, OL.calmYes, O(LYNE)); if (B.calm !== c) return;
    const ch = sheet(); emit("feds:box", { phase: "caught", charges: ch }); note("caught", { ch }); closeFile("court"); saveSoon();
    if (!(ctx.law && ctx.law.arrest && ctx.law.arrest(ch, { skipCinematic: true }))) free();
}
on("run:start", () => { B.on = null; });
