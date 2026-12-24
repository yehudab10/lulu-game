// features/iltrouble/vouch.js — 🧕 SOMEBODY SIGNS FOR HER, and for a while she is theirs: three calls, at a time that suits them, each a small thing done on her own feet
// (fetch it from the shuk, come and stand there and say "ooh"). Forget them and they go back to Mizrahi and take their name off.
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { say } from "../../core/dialog.js";
import { models } from "../../models.js";
import { tone } from "../interiors/fx.js";
import { PL } from "../town/plan.js";
import { TUNE, FRIENDS, VOUCH, MIZ } from "./data.js";
import { S, V, save, log, pick, fill, inJlm, free, herSay, text, tire, W, shabbos } from "./state.js";

const by = id => FRIENDS.find(f => f.id === id);
export const VO = { fig: null, near: null, busy: false };
/** Who would sign: family always; the others once she knows them (a game, a tour, a hello) or she's been here before. Never whoever is still waiting to be paid back. */
export function friends() {
    if (S.vouch) return []; const J = (ctx.jlmdo && ctx.jlmdo.S) || {}, known = { ruchie: true, zvika: (J.games | 0) > 0, guide: !!(J.done && J.done.tour), savta: S.n > 1 };
    return FRIENDS.filter(f => known[f.id] || f.always);
}
/** At the station: she picks, Mizrahi dials, they come in and sign. → bool */
export async function callFriend(rt) {
    const F = friends(), mo = { emoji: MIZ.emoji, color: MIZ.color, person: rt.byId.miz }; if (!F.length) return false;
    const i = F.length === 1 ? 0 : await rt.choose(MIZ.name, VOUCH.ask, F.map(f => f.name).concat("‹ Nobody"), mo); if (rt.disposed || !F[i]) return false; const f = F[i], n = S.vn[f.id] | 0;
    rt.bubble(VOUCH.wait, rt.byId.miz.p.obj, 2); for (let k = 0; k < 6; k++) tone(700 + (k * 137) % 400, 0.07, "sine", 0.06, 0, k * 0.16); await rt.wait(1.5); if (rt.disposed) return false;
    const r = rt.person("friend", f.id === "zvika" || f.id === "guide" ? "npcMan" : "npcWoman", { x: 0, z: -3.6, ry: 0 }, { name: f.name, colors: LOOK[f.id], collide: false, faceLulu: false }); tone(880, 0.1, "square", 0.06); tone(660, 0.12, "square", 0.06, 0, 0.1);
    await new Promise(res => { rt.data.step = dt => { const p = r.p.obj.position, dx = 1.6 - p.x, dz = -0.7 - p.z, l = Math.hypot(dx, dz); if (l < 0.08 || rt.disposed) { rt.data.step = null; return res(); } const s = Math.min(l, dt * 2.6) / l; p.x += dx * s; p.z += dz * s; r.p.obj.rotation.y = Math.atan2(dx, dz); r.pose = { walk: 2.4 }; }; }); if (rt.disposed) return false; r.pose = {}; r.faceLulu = true;
    await rt.say(f.name, pick(n ? f.again : f.comes), { emoji: f.emoji, color: f.color, person: r }); if (rt.disposed) return false; r.p.act && r.p.act("write"); await rt.say(MIZ.name, fill(VOUCH.owe, { name: f.name }), mo); if (rt.disposed) return false;
    S.vn[f.id] = n + 1; S.vouch = { who: f.id, left: TUNE.vouch.errands, i: n * TUNE.vouch.errands, at: S.play + TUNE.vouch.first, on: false, got: false, nag: 0, t0: 0 }; save(); log("vouched", { who: f.id }); return true;
}
const LOOK = { ruchie: { Shirt: "#6A1B9A", Top: "#6A1B9A", Pants: "#4A148C", Bottom: "#4A148C", Hair: "#5D4037" }, zvika: { Shirt: "#795548", Top: "#795548", Pants: "#37474F", Bottom: "#37474F", Hair: "#BDBDBD" }, savta: { Shirt: "#5D4037", Top: "#5D4037", Pants: "#3E2723", Bottom: "#3E2723", Hair: "#CFD8DC" }, guide: { Shirt: "#E64A19", Top: "#E64A19", Pants: "#455A64", Bottom: "#455A64", Hair: "#3E2723" } };
const cur = () => { const v = S.vouch, f = v && by(v.who); return f ? { v, f, ask: f.asks[v.i % f.asks.length] } : null; };
/** Where she has to be now (local): the shuk first when there's something to fetch, then them. */
const goal = () => { const c = cur(); if (!c || !c.v.on) return null; const g = c.ask.get && !c.v.got; return { x: g ? c.ask.get.at[0] : c.f.at[0], z: g ? c.ask.get.at[1] : c.f.at[1], get: g, c }; };
const PINID = "jlm:iltrouble_vouch";
function pin(p, name, sub) { try { ctx.pins.remove(PINID); if (!p) return; ctx.pins.add({ id: PINID, town: "jerusalem", local: [Math.round(p.x), Math.round(p.z)], cat: "town", icon: p.c.f.emoji, name, sub, hidden: () => !inJlm() }); ctx.pins.ping(PINID, { from: "iltrouble" }); } catch (e) { /* no map */ } }
const repin = () => { const g = goal(); pin(g, g ? (g.get ? "The shuk" : g.c.f.name) : "", g ? (g.get ? `for ${g.c.f.name}` : "they're waiting for you") : ""); };
const msg = (f, m) => text({ from: f.name, emoji: f.emoji, color: f.color, msg: m, thread: f.id === "ruchie" ? "ruchie" : "il:" + f.id });
/** Her phone. It's them. */
function call(c) { c.v.on = true; c.v.got = false; c.v.nag = 0; c.v.t0 = S.play; save(); msg(c.f, c.ask.say); repin(); herSay(VOUCH.hers[0], 2.4); log("errand", { who: c.f.id, i: c.v.i }); }
async function act() {
    const g = goal(); if (!g || VO.busy) return; const { v, f, ask } = g.c; VO.busy = V.busy = true;
    try {
        if (g.get) { v.got = true; save(); if (ctx.foot.obj && ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("take"); await say("At the stall", ask.get.got, { emoji: "🧺", color: "#8D6E63" }); repin(); return; }
        if (VO.fig && VO.fig.act) VO.fig.act("clap"); await say(f.name, ask.thanks, { emoji: f.emoji, color: f.color, person: VO.fig || undefined }); v.left--; v.i++; v.on = false; v.at = S.play + TUNE.vouch.gap; tone(784, 0.12, "triangle", 0.1); tone(1047, 0.18, "triangle", 0.1, 0, 0.1); log("errandDone", { who: f.id, left: v.left });
        if (v.left <= 0) { S.vouch = null; tire("free"); await say(f.name, pick(VOUCH.done), { emoji: f.emoji, color: f.color }); log("even", { who: f.id }); H.toast(`${f.emoji} You and ${f.name}: even`, "gold", { key: "iltrouble" }); } save(); pin(null);
    } finally { VO.busy = V.busy = false; }
}
/** Once in a while: is it time to call, have they waited too long, are they standing there? */
export function vouchTick() {
    const c = cur(); if (!c || !inJlm()) { drop(); return; }
    if (!c.v.on) { if (S.play >= c.v.at && free() && !shabbos()) call(c); drop(); return; }
    if (!ctx.pins.get(PINID)) repin();
    const late = S.play - c.v.t0; if (late > TUNE.vouch.late && !c.v.nag) { c.v.nag = 1; save(); msg(c.f, pick(VOUCH.nag)); }
    if (late > TUNE.vouch.late * 2.2) { msg(c.f, VOUCH.letdown); S.vouch = null; S.slip = { case: { what: `letting down ${c.f.name}`, kind: "any", cost: TUNE.fine.cost }, at: S.play }; tire("letdown"); pin(null); log("letdown", { who: c.f.id }); drop(); return; }
    // (Ruchie comes down to the street; the others have a place of their own there)
    const g = goal(), me = ctx.foot && ctx.foot.pos, p = W(c.f.at[0], c.f.at[1]), want = !g.get && c.f.id === "ruchie" && me && Math.hypot(me.x - p.x, me.z - p.z) < 60 && models.npcWoman;
    if (want && !VO.fig) { const q = W(c.f.at[0], c.f.at[1] + 1.4); VO.fig = spawnPerson("npcWoman", { colors: LOOK.ruchie }); VO.fig.obj.position.set(q.x, 0.05, q.z); VO.fig.obj.rotation.y = PL.ROT + Math.PI; ctx.scene.add(VO.fig.obj); } else if (!want) drop();
}
const drop = () => { if (VO.fig) { VO.fig.obj.removeFromParent(); VO.fig = null; } };
const spot = { r: 2.7, first: true, short: "GO", pos: () => { const g = inJlm() && free() && !VO.busy ? goal() : null; return g ? W(g.x, g.z) : null; }, label: () => { const g = goal(); return g ? (g.get ? g.c.ask.get.label : `${g.c.f.emoji} ${g.c.f.name.toUpperCase()}`) : ""; }, act: () => act() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
hook("hud", dt => { if (VO.fig) VO.fig.update(dt, {}); });
on("town:leave", drop);
export const debug = { VO, goal, act, call: () => { const c = cur(); if (c && !c.v.on) call(c); return !!c; }, spot };
