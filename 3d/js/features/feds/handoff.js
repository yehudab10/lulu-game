// features/feds/handoff.js — 🚓 THE LOCALS STOP AT THE LINE. A chase that reaches the stripe is over for them (law's handOver): every cruiser
// brakes with its nose at the paint, one slides over it and has to back up, two officers get out, the other state's trooper is already there with his
// coffee, and they argue about whose problem she is. She can stop and watch, walk up (✋), or drive back over it, and then they have her again.
import { ctx, on, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { say } from "../../core/dialog.js";
import { lapWorld } from "../../world.js";
import { input } from "../../input.js";
import { L } from "../law/cops.js";
import * as HUD from "../../hud.js";
import { HAND as T, HAND_L as W } from "./data.js";
import { live, herPos, pick, note, way } from "./state.js";
import { nearest, local } from "./stateline.js";

export const H = { scene: null, wait: null, glance: 0, D: 1 };
const chasers = () => L.units.filter(u => u.car && !u.car.hit && u.mode === "chase");

/** The other state's man, there before she is (from ~480 m off, while they chase her): his car on the shoulder past the line, he leans on nothing. */
function waiting(at, D) {
    if (H.wait || H.scene || !models.cop) return;
    const w = H.wait = { s: at.s, D, car: null, p: null };
    w.car = ctx.traffic.add("cop", at.s + D * 17, D * 8.4, D, 0, { keep: true, noNearMiss: true, immune: true, ai: (dt, c) => { c.speed = 0; }, data: { feds: true, fedsLine: true, partyLocal: true } });
    ensureModels(["copPerson"]).then(() => { if (H.wait !== w || !models.copPerson) return; w.p = officer(at.s, D * 9.7, D * 1.6, { Top: "#5D7B4F" }); w.p.act("drink"); }).catch(() => {});
}
function officer(s, d, along, colors) { const p = spawnPerson("copPerson", colors ? { colors } : {}), q = local(s, d, along); p.obj.position.set(q.x, 0.02, q.z); p.obj.name = "fedsOfficer"; ctx.scene.add(p.obj); p.at = q; return p; }
function dropWait() { const w = H.wait; if (!w) return; H.wait = null; if (w.car && ctx.traffic.cars.includes(w.car)) w.car.keep = false; if (w.p) w.p.obj.removeFromParent(); }

/** She is over. at = the line, D = the way she went, chase = what they had on her. → how many cruisers stopped */
export function stopAtLine(at, D, to) {
    dropScene();
    const units = chasers().sort((a, b) => (b.car.s - a.car.s) * D), ch = L.chase, G = ctx.G;
    const S = H.scene = { at, D, to, t: 0, units: [], a: null, b: H.wait && H.wait.p, bc: H.wait && H.wait.car, lines: pick(W.argue), i: 0, sayT: 1.2, charges: ch ? ch.charges.slice() : [], heat: ch ? ch.heat : 1, over: false };
    H.wait = null;
    ctx.law.handOver("line", { grace: T.grace });          // (law's own way to end a pursuit somebody else takes over)
    HUD.toast("🪧 " + W.banner(to), "green", { key: "feds:line" });
    let row = 0;
    for (const u of units) {
        const c = u.car, over = (c.s - at.s) * D > -1; if (Math.abs(c.s - at.s) > 260) continue;
        u.mode = "line"; u.siren = true; u.t = 0; c.keep = true; c.free = false; c.dir = D;
        const lane = D * (row % 2 ? 5.25 : 1.75), stop = at.s - D * (3.1 + Math.floor(row / 2) * 6.4); row++;
        if (over && !S.over) S.over = u;
        c.dTarget = lane; c.speed = Math.abs(c.speed);
        c.ai = (dt, q) => {
            const left = (stop - q.s) * D; let v;
            if (left < -0.4) v = q.speed > 0.2 ? Math.max(0, q.speed - 22 * dt) : Math.max(-4.5, -0.8 - Math.abs(left));      // (over it: stops, and comes back)
            else v = Math.min(q.speed + 6 * dt, Math.sqrt(2 * T.brake * Math.max(0, left)));
            if (Math.abs(left) < 0.4 && Math.abs(v) < 1.6) v = 0;
            q.speed = v; q.s += D * v * dt; const m = Math.min(Math.abs(q.dTarget - q.d), 2.6 * dt * Math.min(1, Math.abs(v) / 4)); q.d += Math.sign(q.dTarget - q.d) * m;
        };
        S.units.push(u);
    }
    if (G) G.invT = Math.max(G.invT || 0, T.shield);
    H.glance = H.looked || ctx.meta && ctx.meta.calm && ctx.meta.calm() ? 0 : T.glance[1]; H.D = D; H.looked = true;          // (once a run: the first time is the joke)
    ensureModels(["copPerson"]).catch(() => {});
    note("handoff", { to, n: S.units.length, heat: S.heat });
    return S.units.length;
}
function dropScene() {
    const S = H.scene; if (!S) return; H.scene = null;
    for (const u of S.units) if (u.car && u.mode === "line") { u.siren = false; u.mode = "giveup"; u.t = 99; u.car.keep = false; }
    for (const p of [S.a, S.b]) if (p) p.obj.removeFromParent();
    if (S.bc && ctx.traffic.cars.includes(S.bc)) S.bc.keep = false;
}
/** She is on their side again while they still stand there. */
function again(S) {
    const lead = S.units.find(u => u.car && !u.car.hit); note("again"); const ch = S.charges.slice(), heat = S.heat;
    for (const u of S.units) if (u.car) { u.car.ai = null; u.mode = "patrol"; }
    dropScene(); if (!lead) return;
    if (ctx.state === "playing") { L.grace = 0; ctx.law.startChase(ch[0] || "EVADING ARREST", { charges: ch, heat, msg: W.again, unit: lead }); }
    else if (ctx.foot && ctx.foot.startChase) ctx.foot.startChase({ x: lead.car.x, z: lead.car.z }, { charges: ch });
}
function tick(dt) {
    const S = H.scene, me = herPos(); if (!S || !me) return;
    S.t += dt;
    const lead = S.units.find(u => u.car && !u.car.hit && Math.abs(u.car.speed) < 0.3), n = ctx.world.highway.nearest(me.x, me.z, ctx.car.s, {}), past = (n.s - S.at.s) * S.D, off = Math.abs(n.d);
    if (!S.a && lead && S.t > 1.4 && models.copPerson) { S.a = officer(S.at.s, S.D * 8.9, -S.D * 1.7); S.sayT = 0.5; }
    if (!S.b && S.t > 1.4 && models.copPerson) S.b = officer(S.at.s, S.D * 9.3, S.D * 1.7, { Top: "#5D7B4F" });
    if (Math.abs(past) > T.gone || S.t > T.stay && Math.abs(past) > 130) return dropScene();
    if (S.over && S.over.car && !S.shout && S.t > 0.9 && ctx.foot) { S.shout = 1; ctx.foot.say(S.over.car.obj, pick(W.over), 3, { y: 2.2, edge: true }); }
    // back over it: they are standing right there
    if (S.t > 3 && past < (ctx.state === "playing" ? -4 : -1.2) && past > -(ctx.state === "playing" ? T.again : T.foot) && off < 24 && /^(playing|footRun)$/.test(ctx.state) && !(ctx.law && ctx.law.chasing) && !(ctx.foot && ctx.foot.chasing)) return again(S);
    if (S.a && S.b) {
        if ((S.sayT -= dt) <= 0 && !ctx.dialogOpen) {
            const x = S.lines[S.i % S.lines.length], p = x[0] === "a" ? S.a : S.b; S.i++; if (S.i % S.lines.length === 0) { S.lines = pick(W.argue); S.i = 0; }
            S.sayT = 3.4; p.act(x[1]); if (ctx.foot) ctx.foot.say(p.obj, x[2], 3.1);
        }
        const near = Math.abs(past) < 14 && off < 16;
        S.a.face(near ? me.x : S.b.obj.position.x, near ? me.z : S.b.obj.position.z, dt, 5); S.b.face(S.a.obj.position.x, S.a.obj.position.z, dt, 5);
        S.a.update(dt, {}); S.b.update(dt, {});
    }
}
async function talk() { const S = H.scene; if (!S || !S.b || ctx.dialogOpen) return; S.b.act("shrug"); await say("Trooper", W.hers[S.to][(S.tk = (S.tk || 0) + 1) % 2], { person: S.b, emoji: "👮", color: "#5D7B4F" }); }

hook("update", dt => {
    if (!live() || !lapWorld()) return;
    if (H.wait && H.wait.p) H.wait.p.update(dt, {});
    if (L.chase && ctx.state === "playing" && !ctx.world.district) { const D = way(), at = nearest(ctx.car.s), g = at.gap * D; if (g > 20 && g < 480) waiting(at, D); else if (H.wait && (g > 700 || H.wait.D !== D)) dropWait(); }
    else if (H.wait && !L.chase) dropWait();
    // a look over her shoulder, the wheel held for her meanwhile (below)
    if (H.glance > 0) { H.glance -= dt; if (H.glance < T.glance[1] - T.glance[0] && ctx.state === "playing") input.lookBack = true; }
}, -60);
hook("controls", ctl => {
    if (!(H.glance > 0) || !ctx.car || ctx.world.district) return;
    const c = ctx.car, D = H.D, h = ctx.world.highway.at(c.s + D * Math.max(8, c.speed * 0.5), {}).h + (D < 0 ? Math.PI : 0), lane = D * (Math.abs(c.d) > 3.5 ? 5.25 : 1.75), e = Math.atan2(Math.sin(h - c.h), Math.cos(h - c.h));
    ctl.steer = Math.max(-1, Math.min(1, -e * 2.6 + (lane - c.d) * D * 0.09)); ctl.brake = Math.min(ctl.brake || 0, 0.2);
});
// (it goes on while she stands there on foot, too)
hook("prerender", dt => { if (H.scene && !ctx.paused) { try { tick(Math.min(0.1, dt)); } catch (e) { console.error("[feds] line", e); dropScene(); } } });
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 3, short: "TALK", pos: () => { const S = H.scene; return S && S.b && S.t > 2 ? { x: S.b.obj.position.x, z: S.b.obj.position.z } : null; }, label: () => W.ask, act: () => { talk(); } }); });
// a friend beside her sees them stand there: the cruisers at the paint, the trooper's car, the two of them (on her update, 0 messages)
on("boot", () => { try { if (!ctx.mp || !ctx.mp.showMine) return; const at = o => ({ x: o.x, z: o.z, h: o.h });
    ctx.mp.showMine("feds_line", { model: "cop", bar: true, source: () => { const S = H.scene, w = H.wait; return S ? [...S.units.map(u => u.car), S.bc].filter(c => c && ctx.traffic.cars.includes(c)).slice(0, 3).map(at) : w && w.car ? [at(w.car)] : null; } });
    ctx.mp.showMine("feds_officers", { model: "copPerson", source: () => { const S = H.scene; return S ? [S.a, S.b].filter(Boolean).map(p => ({ x: p.obj.position.x, z: p.obj.position.z, h: p.obj.rotation.y })) : null; } }); } catch (e) { /* alone */ } });
on("run:start", () => { H.scene = null; H.wait = null; H.glance = 0; H.looked = false; });
on("title", () => { dropScene(); dropWait(); });
export const handDebug = { H, stopAtLine, dropScene, waiting };
