// features/ilstreet/life.js — 🚶 SMALL STREET LIFE in the two cities. Being abroad counts as an activity (abroad/region.js:
// ctx.engaged() is never free there), which is right for everything American — the Fixer, robberies, Midwood's own people — and
// left her alone on every street in Israel. So Israel gets its own: now and then somebody walks up to her with one small thing
// (which way to the shuk, is this a good price for tomatoes, where's your sweater), she answers or doesn't, they go. Never a coin,
// never a job, never while she's in anything; one at a time, minutes apart, and not the same person twice running.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { findSpot } from "../react/walkup.js";
import { WALK } from "./shoplines.js";
import { SWITCH } from "./data.js";
import { SS } from "./shopsave.js";

export const LF = { a: null, t: 75, last: "", n: 0, busy: () => false, force: null };
const FIRST = [60, 100], GAP = [210, 380], rnd = ([a, b]) => a + Math.random() * (b - a);
const town = () => (ctx.town && ctx.town.active && WALK[ctx.town.id] ? ctx.town.id : null), dina = () => !!(ctx.G && ctx.G.mode === "dina");
/** Is she just walking about? (everything engaged() would stop, except being abroad itself) */
const free = () => SWITCH.shops && !!town() && !dina() && ctx.state === "footRun" && !!(ctx.foot && ctx.foot.pos) && ctx.foot.phase === "walk" && !ctx.dialogOpen && !ctx.engaged("abroad") && !(ctx.foot.quiet && ctx.foot.quiet()) && !LF.busy();
const inQuiet = () => { const l = ctx.town.debug.PL, z = ctx.foot.pos.z - l.ORIGIN.z; return town() === "jerusalem" && z > 236; };          // (the Old City is left alone)
function drop() { if (LF.a) { LF.a.p.obj.removeFromParent(); LF.a = null; } }
function start() {
    const list = WALK[town()].filter(w => w.id !== LF.last), w = LF.force ? WALK[town()].find(x => x.id === LF.force) || list[0] : list[Math.floor(Math.random() * list.length)]; if (!models[w.who.key]) { ensureModels([w.who.key]).catch(() => { }); LF.t = 3; return; }
    const s = findSpot(1.8, 9); if (!s) { LF.t = 6; return; } const p = spawnPerson(w.who.key, { colors: w.who.colors }); p.obj.name = "IlWalkup"; p.obj.position.set(s.sx, 0, s.sz); ctx.scene.add(p.obj); LF.a = { w, p, s, st: "come", t: 0, talk: 0 }; LF.last = w.id; LF.force = null; emit("ilstreet:walkup", { id: w.id, phase: "come" });
}
async function answer() {
    const A = LF.a; if (!A || A.st !== "wait") return; A.st = "talk"; const o = { emoji: "🙂", color: "#1F5E8C", person: A.p }, i = await choose(A.w.who.name, A.w.ask, A.w.opts.map(q => q[0]), o); if (LF.a !== A) return;
    if (i >= 0) { await say(A.w.who.name, A.w.opts[i][1], o); if (LF.a === A && A.w.bye) await say(A.w.who.name, A.w.bye, o); if (A.w.perk && ctx.perks && !SS.walk[A.w.id]) try { ctx.perks.give(A.w.perk, { from: "somebody on the street", mins: 8 }); } catch (e) { /* no boosts */ } SS.walk[A.w.id] = (SS.walk[A.w.id] | 0) + 1; saveSoon(); LF.n++; emit("ilstreet:walkup", { id: A.w.id, phase: "done", i }); } if (LF.a === A) { A.st = "go"; A.t = 0; }
}
function tick(dt) {
    const A = LF.a;
    if (!A) { if (!town()) return; if (free() && !inQuiet()) { if ((LF.t -= dt) <= 0) { LF.t = rnd(GAP); start(); } } return; }
    if (!town() || ctx.state !== "footRun" || !ctx.foot.pos) { drop(); return; } const o = A.p.obj, me = ctx.foot.pos; A.t += dt;
    const go = (x, z, v) => { const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, v * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; const a = Math.atan2(dx, dz) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); return d; };
    if (A.st === "come") { const d = Math.hypot(me.x - o.position.x, me.z - o.position.z); if (d < 1.9) { A.st = "wait"; A.t = 0; if (ctx.foot.say) ctx.foot.say(o, A.w.ask, 4); } else go(me.x, me.z, 1.9); A.p.update(dt, { walk: 1.3, wave: d < 5 }); if (A.t > 14) { A.st = "go"; A.t = 0; } }
    else if (A.st === "go") { const l = Math.atan2(o.position.x - me.x, o.position.z - me.z); go(o.position.x + Math.sin(l) * 3, o.position.z + Math.cos(l) * 3, 1.5); A.p.update(dt, { walk: 1.2 }); if (A.t > 7) drop(); }
    else { const a = Math.atan2(me.x - o.position.x, me.z - o.position.z) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); A.p.update(dt, { talk: A.st === "talk" || A.t < 3 }); if (A.st === "wait" && (A.t > 13 || Math.hypot(me.x - o.position.x, me.z - o.position.z) > 6)) { A.st = "go"; A.t = 0; } }
}
hook("hud", dt => { try { tick(dt || 1 / 60); } catch (e) { console.error("[ilstreet] walk-up", e); drop(); } });
on("town:enter", () => { drop(); LF.t = rnd(FIRST); }); on("town:leave", drop);
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.4, short: "TALK", pos() { const A = LF.a; if (!A || A.st !== "wait" || ctx.dialogOpen) return null; return { x: A.p.obj.position.x, z: A.p.obj.position.z }; }, label: () => "ANSWER", act: () => { answer(); } }); });
export const lifeDebug = { LF, start, answer, now(id) { LF.force = id || null; LF.t = 0; } };
