// features/roadster/law.js — 👮 what the law SEES of it: a cop with a clear look at the thing (standing on the road: sometimes; up in the air: always). First a warning,
// then the usual chase (law.notice), with charges of its own. A paper is shown by itself when he looks: the honest one holds up to three meters; the other
// ones are a gamble, worse each time, better where they make sense (a boat in the rain, a helicopter that is up, a lawnmower that crawls).
import { ctx, on, hook, emit, pick, MPH } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { NL } from "./places-data.js";
import { CHARGES, COP, ID, LAW, PAPERS, THIEF } from "./data.js";
import { F, hers, ready } from "./fly.js";
import { inField } from "./field.js";

export const W = { t: 0, look: 0, quiet: 0, seen: new WeakSet(), show: false, force: { roll: null }, log: [] };
let S = null;
export function initLaw(save) { S = save; try { if (ctx.law && ctx.law.addCharge) for (const c of Object.values(CHARGES)) ctx.law.addCharge(c); } catch (e) { console.warn("[roadster] charges", e); } }
const J = () => (ctx.play && ctx.play.jump) || { y: 0 };
/** Would he believe this paper right now? c = { wet 0..1, up (m), mph, used } → the chance that he does NOT. Pure: tests. */
export function doubt(kind, c) {
    const P = PAPERS[kind]; if (!P || P.miss == null) return 1; let q = P.miss + P.wear * (c.used || 0);
    if (kind === "boat") q += c.wet > 0.4 ? -0.3 : 0.05; if (kind === "copter") q += c.up > 0.5 ? -0.2 : 0.25; if (kind === "mower") q += c.up > 0.5 ? 0.6 : c.mph > 25 ? 0.3 : -0.15; return Math.max(0.03, Math.min(0.97, q));
}
const now = () => ({ wet: (ctx.atmos && ctx.atmos.wet) || 0, up: J().y, mph: ctx.car.speed * MPH, used: (S.paper && S.paper.used) || 0 });
const cop = (t, sub = "") => H.banner(`<b>${t}</b>${sub ? `<small>${sub}</small>` : ""}`, 2600, { key: "law:warn", prio: 2 });
/** A cop has had his look. air: it was up. → "permit" | "paper" | "warn" | "chase" | "" */
export function looked(air, unit = null) {
    const p = S.permit === PAPERS.permit.stamps, high = J().y > LAW.permitTop || F.over > LAW.permitTop; W.quiet = ctx.time + LAW.again;
    if (S.hot && ctx.law.chasing) return "chase";
    if (S.hot) { const r = ctx.law.startChase && ctx.law.startChase(NL.charge.key, { msg: `🚨 ${pick(NL.charge.cop)}`, heat: 1, unit: unit && unit.car ? unit : undefined }) ? "chase" : ""; note("hot", air); return r; }      // (off the floor, and still looked for: no paper helps)
    if (p && !(air && high)) { if (Math.random() < 0.5) cop(pick(COP.ok.permit)); note("permit", air); return "permit"; }
    if (!p && S.paper) {
        const k = S.paper.kind, roll = W.force.roll != null ? W.force.roll : Math.random(), no = roll < doubt(k, now()); S.paper.used++; saveSoon();
        if (!no) { cop(pick(COP.ok[k])); note("paper", air); return "paper"; }
        S.paper = null; saveSoon(); emit("roadster:paper", { kind: k, phase: "caught" }); const r = ctx.law.notice(CHARGES.paper.key, { amount: 1, witness: true, unit: unit && unit.car ? unit : null, msg: `🚨 ${COP.bad[k]}` }); note("forged", air); return r || "warn";
    }
    const c = air ? CHARGES.air : CHARGES.road, r = ctx.law.notice(c.key, { amount: air ? 0.7 : 0.5, witness: true, src: W, warn: air && p ? COP.high : pick(air ? COP.air : COP.road) });
    if (air && r) mail(p ? "Flying over the three meters on the paper" : "Leaving the road, upward", LAW.mail.up); note(r || "none", air); return r;
}
const note = (r, air) => { W.log.push({ r, air, t: ctx.time }); if (W.log.length > 40) W.log.shift(); };
/** A ticket in the mail: a line on her account at City Hall (no pop-up; it waits there). */
export function mail(what, n) { try { const T = ctx.cityhall && ctx.cityhall.tax; if (T && T.addLine) T.addLine("fine", `📬 ${what}`, n); S.tickets = (S.tickets || 0) + 1; saveSoon(); emit("roadster:ticket", { what, n }); } catch (e) { /* no City Hall */ } }

hook("tick", dt => {
    if (!S || (W.t -= dt) > 0) return; W.t = 0.2; if (!ready() || ctx.paused || !ctx.law || !ctx.law.copSees || ctx.law.chasing || W.show || inField()) { W.look = 0; return; }
    const air = J().y > 0.9 && !!J().pilot, p = ctx.car.pos; if (!air && ctx.time < W.quiet) { W.look = 0; return; }
    let u = null; try { u = (ctx.law.whoSees || ctx.law.copSees)(p.x, p.z, air ? LAW.air : LAW.road); } catch (e) { u = null; }
    if (!u) { W.look = Math.max(0, W.look - 0.1); return; } if (air && ctx.time < (W.airQuiet || 0)) return;
    // (on the road: this cop either minds or he doesn't; one look each)
    if (!air && typeof u === "object") { if (W.seen.has(u)) return; } W.look += 0.2; if (W.look < (air ? LAW.lookAir : LAW.look)) return; W.look = 0;
    if (!air) { if (typeof u === "object") W.seen.add(u); if (!S.hot && Math.random() > LAW.roadChance && W.force.roll == null) { W.quiet = ctx.time + 12; return; } } else W.airQuiet = ctx.time + 5;
    looked(air, typeof u === "object" ? u : null);
});
// over a cruiser's roof in a chase: he can't do that
on("stat", e => { if (e && e.id === "leapfrogs" && J().pilot && ctx.law && ctx.law.chasing) emit("roadster:overcop", {}); });
on("roadster:roof", e => { const p = ctx.car.pos; if (e.car && /cop/.test(String(e.car.kind || ""))) { if (ctx.law && ctx.law.struck) ctx.law.struck(["PARKING ON A POLICEMAN", CHARGES.air.key]); return; } if (ctx.law && ctx.law.copSees && ctx.law.copSees(p.x, p.z, 60)) mail("Parking, briefly, on a car", LAW.mail.roof); });
// a thief with his hand on the door (features/heist: a car this dear has an alarm): this one breathes out
on("heist:theft", e => {
    if (!e || e.phase !== "alarm" || !ctx.car || ctx.car.skinKey !== ID || !ctx.foot || !ctx.foot.active) return; const c = ctx.foot.debug.F && ctx.foot.debug.F.car && ctx.foot.debug.F.car.stub; S.thieves = (S.thieves || 0) + 1; saveSoon(); if (!c) return;
    for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 5; ctx.car.fx.emit(c.x + Math.cos(a), 0.45, c.z + Math.sin(a) * 1.4, Math.cos(a) * v, 0.9, Math.sin(a) * v, 0.8, 0.9, [0.95, 0.97, 1]); }
    tone(52, 0.6, "sine", 0.2, 30); try { ctx.foot.say(c.obj, pick(THIEF), 3.6, { own: true }); } catch (x) { /* she's gone */ } emit("roadster:thief", {});
});
export const lawDebug = { W, looked, doubt, mail };
export { hers };
