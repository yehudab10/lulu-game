// features/animals/city.js — ④ THE CITY NEEDS THE FARM (roadmap 89).
//   🌱 THE LAWN    a goat at her side + any front door → "He'll do your lawn": it eats its way across the grass (an errand: friends see it),
//                  whoever's home comes out and looks. Now and then it ate the roses too. Paid from homes' own favours ledger (its slope:
//                  golden rule 5), and the goat is the limit: after a few lawns it's FULL, lies down, and looks it, till it has digested.
//   🥚 THE EGGS    the bakery + the pizza shop bake with Kugel Acres' eggs. While that town's hens are out on the avenue (loose.js, the shared
//                  clock) there are none, and the counter says so; bring them home and the next one behind a counter there says thank you.
//                  Any other day the cake has a name on it: her own hens' (the pen), or the farm's.
// Lines said to her; no message, no pop-up. No coins but the ledger's.
import { ctx, on, emit } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import * as A from "../../audio.js";
import { W, worldApi } from "../pets/world.js";
import { isRest } from "../farm/live.js";
import { HERD } from "../farm/herd-data.js";
import { floater } from "../foot/bubbles.js";
import { current } from "../interiors/engine.js";
import { M, bleat, herSay } from "./mind.js";
import { outNow, LS } from "./loose.js";
import { clockS } from "./clock.js";
import { kindOf, seen, D } from "./doors.js";
import { CITY as T, CL } from "./city-data.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)];
export const CT = { fullT: 0, ate: 0, owner: null, rt: null, t: 0, said: false, thanked: new Set(), force: {}, log: [], mowed: new Map() };
const note = (ev, o = {}) => { CT.log.push(Object.assign({ ev }, o)); if (CT.log.length > 30) CT.log.shift(); };

// ── 🌱 the lawn ──
/** Across the grass in front of the house: four stops, head down, chewing. (nx, nz) = away from the house. */
function graze(home, done) {
    const tx = home.nz, tz = -home.nx, sd = Math.random() < 0.5 ? 1 : -1, q = [[1.9, 2.2], [3.6, 1.5], [4.8, 2.5], [3.0, 3.2]].map(([a, b]) => ({ x: home.door.x + home.nx * b + tx * a * sd, z: home.door.z + home.nz * b + tz * a * sd }));
    let i = 0, t = 0, tot = 0, ph = "go";
    return { kind: "graze", step(dt, her, c) {
        t += dt; tot += dt; const An = c.animal; An.lookAt(null); if (tot > 22) { done(c); return false; }
        if (ph === "go") { const d = c.goto(q[i].x, q[i].z, 2.6, dt, 0.2); An.move(c.v); if (d < 0.35 || t > 4) { ph = "eat"; t = 0; } return true; }
        c.v = 0; An.set("eat"); if (Math.floor(t / 0.55) !== Math.floor((t - dt) / 0.55)) { A.sfxFoley("crunch"); M.scraps.puff(ctx.scene, c.x + Math.sin(c.h) * 0.6, 0.15, c.z + Math.cos(c.h) * 0.6, 2); }
        if (t > T.bite) { t = 0; ph = "go"; if (++i >= q.length) { done(c); return false; } }
        return true;
    } };
}
function lawnRow(home, api) {
    const a = ctx.animals && ctx.animals.on && ctx.animals.along(); if (!a || a.species !== "goat" || !W.comp || W.where !== "foot" || isRest()) return null;
    if (home.claim || home.menu || !home.door || home.nx == null) return null;
    return { label: CL.row, fn: async () => {
        api.end();                                                                  // (nobody stands at a door and stares at it: she watches, or walks on)
        const c = W.comp; if (!c) return true;
        if ((CT.mowed.get(home.key) || -1e9) > (ctx.time || 0) - T.grows) { herSay(pickOf(CL.short)); return true; }
        if (CT.fullT > 0) { c.act("lie", 3); floater(c.group, pickOf(CL.full), "#FFF3D6", 1.8, 1.5); bleat(c, 0.6); return true; }
        CT.mowed.set(home.key, ctx.time || 0); worldApi.endErrand(); herSay(pickOf(CL.go)); note("lawn"); ownerOut(home);
        W.errand = graze(home, () => paid(home)); W.errand.stop = () => { if (CT.owner && !CT.owner.said) dropOwner(); };      // (she drove off in the middle of it: no lawn, no coins)
        return true;
    } };
}
function paid(home) {
    const O = CT.owner, roses = CT.force.roses != null ? CT.force.roses : Math.random() < T.roses; CT.ate++; if (CT.ate % T.perGoat === 0) CT.fullT = T.fullFor;
    if (O) { O.said = true; O.t = 0; O.p.obj.visible = true; try { ctx.foot.say(O.p.obj, pickOf(roses ? CL.roses : CL.done), 3.6, { own: true, y: 2.2 }); O.p.act(roses ? "flinch" : "give"); } catch (e) { /* no bubbles */ } }
    const coins = ctx.homes.pay("lawn", roses ? T.rosesPay : 1); if (!roses && ctx.homes.favour) ctx.homes.favour(home.key, "lawn"); note("paid", { paid: coins, roses }); emit("animals:job", { job: "lawn", sp: "goat", roses, paid: coins });
}
/** Whoever's home comes out on the step to look at that. */
function dropOwner() { if (CT.owner) { CT.owner.p.obj.removeFromParent(); CT.owner = null; } }
function ownerOut(home) {
    dropOwner(); const key = Math.random() < 0.5 ? "npcMan" : "npcWoman"; if (!models[key]) { ensureModels([key]).then(() => { if (models[key] && W.errand && W.errand.kind === "graze" && !CT.owner) ownerOut(home); }).catch(() => {}); return; }
    const p = spawnPerson(key, {}), tx = home.nz, tz = -home.nx; p.obj.position.set(home.door.x + home.nx * 1.6 + tx * 1.1, 0, home.door.z + home.nz * 1.6 + tz * 1.1);
    p.obj.rotation.y = Math.atan2(home.nx, home.nz); p.obj.name = "LawnOwner"; p.obj.visible = false; ctx.scene.add(p.obj); CT.owner = { p, t: 0, said: false };
}
function ownerTick(dt) {
    const O = CT.owner; if (!O) return; O.t += dt; if (!ctx.foot || ctx.state === "interior" || ctx.state === "title" || (O.said ? O.t > 6 : O.t > 30)) return dropOwner();
    if (!O.said && O.t < 2.6) return; O.p.obj.visible = true; const c = W.comp, her = ctx.foot.pos; if (O.said && her) O.p.face(her.x, her.z, dt, 4); else if (c) O.p.face(c.x, c.z, dt, 4); O.p.update(dt, { talk: O.said && O.t < 3.2 });
}
const install = () => { const H = ctx.homes; if (!H || !H.doorRow || !H.jobsAdd) return; H.jobsAdd({ lawn: { emoji: "🐐", name: "let the goat do the lawn", pay: T.pay, cap: T.cap } }); H.doorRow(lawnRow); };
if (ctx.homes && ctx.homes.doorRow) install(); else on("boot", install);

// ── 🥚 the eggs ──
/** Are this town's hens out on the avenue right now, and not home yet? → the escape's key | "" */
export function hensOut(town, T0 = clockS()) { if (CT.force.out != null) return CT.force.out; if (!town || isRest()) return ""; const o = outNow(T0, town); return o && o.kind === "herd" && ((LS.mask.get(o.key) | 0) & 56) !== 56 ? o.key : ""; }      // (56 = the three hens' bits: loose.js › MEMBERS)
/** Whose eggs are in it today: her own hens first. */
export function eggsBy(r = Math.random()) {
    let own = []; try { own = ctx.farm.pen().animals.filter(a => a.kind === "hen").map(a => a.name); } catch (e) { own = []; }
    const farm = HERD.filter(a => a.species === "chicken").map(a => a.name), list = own.length ? own : farm; return { name: list[Math.floor(r * list.length)], mine: !!own.length };
}
on("animals:home-safe", e => { if (e && e.kind === "herd") CT.owed = ctx.town && ctx.town.id; });
export function cityTick(dt) {
    if (CT.fullT > 0) CT.fullT -= dt; ownerTick(dt);
    const rt = ctx.state === "interior" ? current() : null; if (!rt || !rt.ready) { CT.rt = null; return; }
    if (CT.rt !== rt) { CT.rt = rt; CT.t = 0; CT.said = kindOf(rt.def ? rt.def.id : "")[0] !== "food"; }
    if (CT.said || ctx.dialogOpen || D.rt === rt && D.said < 3) return;      // (whatever they have to say about her animal comes first)
    if ((CT.t += dt) < T.sayAfter) return;
    const who = (rt.people || []).find(p => T.counter.some(k => String(p.id).startsWith(k)) && p.p && p.p.obj.visible && (CT.t > 12 || seen(p.p.obj))); if (!who) { if (CT.t > 25) CT.said = true; return; }
    CT.said = true; const town = ctx.town && ctx.town.id, out = hensOut(town); let line = "", what = "";
    if (out) { what = "short"; line = pickOf(CL.noEggs); }
    else if (CT.owed && CT.owed === town) { what = "thanks"; line = pickOf(CL.eggsBack); CT.owed = ""; if (ctx.perks && ctx.perks.give) try { ctx.perks.give("fed", { from: "the first eggs of the day" }); } catch (e) { /* perks are off */ } }
    else if (CT.force.name || Math.random() < T.nameOdds) { what = "name"; const e = eggsBy(); line = pickOf(e.mine ? CL.yourEggs : CL.eggs).replace(/\{name\}/g, e.name); }
    if (line) { rt.bubble(line, who.p.obj, 3.4, {}); note("counter", { what }); }
}
