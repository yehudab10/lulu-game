// features/missing/street.js — 🅿️ what stands on Avenue J: the free parking spot nobody trusts, the order, the mail slot, Kalman arguing with nobody (from step 1) · the watch and the man with the
// sandwich (step 4) · the meeting on folding chairs (step 5). Built when she's near, given back when she isn't.
import { hook, on } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { Kit, disposeObj } from "../decor/props.js";
import { wear } from "../broadway/onstage.js";
import { AT, WHO, L, TUNE } from "./data.js";
import { ctx, saveSoon, R, S, fill, note, oops, out, inTown, me, free, dist, at, next, bubble, roll, shared, town, who, wday } from "./state.js";

/** Somebody on the street: there only while she's near. place() → { x, z, h } in the world. */
export class Somebody {
    constructor(who, place, o = {}) { this.who = who; this.place = place; this.o = o; this.p = null; this.walk = null; this.pose = {}; this.turn = o.turn !== false; this.t = 4 + Math.random() * 6; }
    get pos() { return this.p ? this.p.obj.position : null; }
    up() { if (this.p || this.asked) return; const k = this.who.key; if (!models[k]) { this.asked = true; ensureModels([k]).then(() => { if (!models[k]) throw 0; }).catch(() => { this.who = Object.assign({}, this.who, { key: this.who.key === "npcMan" || /man$/i.test(k) && !/woman$/i.test(k) ? "npcMan" : "npcWoman" }); return ensureModels([this.who.key]).catch(() => { }); }).then(() => { this.asked = false; }); return; } const p = this.p = spawnPerson(k, { colors: this.who.colors }), w = this.place(); p.obj.position.set(w.x, 0.02, w.z); p.obj.rotation.y = this.h0 = w.h; p.obj.name = "Missing_" + this.who.name; if (this.who.wear && this.who.wear.length) try { this.off = wear(p, this.who.wear); } catch (e) { this.off = null; } if (this.o.built) this.o.built(p); ctx.scene.add(p.obj); }
    down() { if (!this.p) return; if (this.off) try { this.off(); } catch (e) { /* gone */ } this.off = null; if (this.o.gone) this.o.gone(); for (const c of this.p.obj.children.filter(c => /^Missing_/.test(c.name))) { c.removeFromParent(); disposeObj(c); } this.p.obj.removeFromParent();          // (what they carried — a tray, a torch — goes with them: it stayed in the graphics card's memory)
        this.p = null; }
    say(t, sec) { bubble(this.p, t, sec); }
    act(g) { try { if (this.p) this.p.act(g); } catch (e) { /* no such gesture */ } }
    tick(dt) {
        const p = this.p; if (!p) return; const o = p.obj.position, m = me(); let sp = 0;
        if (this.walk) { const w = this.walk, t = typeof w.to === "function" ? w.to() : w.to, l = dist(t, o); if (l <= (w.stop || 0.15)) { if (w.then) { this.walk = null; w.then(); if (!this.p) return; } } else { sp = Math.min(w.speed || 1.7, l / Math.max(dt, 1e-3)); o.x += (t.x - o.x) / l * sp * dt; o.z += (t.z - o.z) / l * sp * dt; p.face(t.x, t.z, dt, 9); } }
        else if (this.turn && m && dist(m, o) < 7) p.face(m.x, m.z, dt, 5);
        p.update(dt, Object.assign({ walk: sp }, this.pose));
    }
}
/** quiet.js: what a thing really says (clue), and telling Kalman where somebody is. */
export const HOOK = { clue: null, canTell: null, tell: null };
const PROPS = {
    spot(k) { const w = "#F5F5F5"; for (const x of [-2.6, 2.6]) k.box(0.1, 0.012, 2.1, w, x, 0.012, 0); k.box(5.3, 0.012, 0.1, w, 0, 0.012, 1.05); k.box(0.46, 0.05, 0.46, "#263238", 0.4, 0.045, 0.1); k.cone(0.17, 0.62, "#F4511E", 0.4, 0.37, 0.1, {}, 14); k.cyl(0.088, 0.116, 0.11, w, 0.4, 0.4, 0.1, {}, 14); },
    order(k) { const c = "#42A5F5"; for (const y of [0.05, 0.2, 0.35]) { for (const z of [-0.17, 0.17]) k.box(0.42, 0.09, 0.03, c, 0, y, z); for (const x of [-0.2, 0.2]) k.box(0.03, 0.09, 0.34, c, x, y, 0); } for (const x of [-0.19, 0.19]) for (const z of [-0.16, 0.16]) k.box(0.05, 0.4, 0.05, c, x, 0.2, z); k.box(0.42, 0.03, 0.36, "#1E88E5", 0, 0.4, 0); k.box(0.26, 0.32, 0.16, "#C79C69", 0, 0.575, 0); k.box(0.26, 0.05, 0.17, "#B4865A", 0, 0.745, 0.01, { rx: 0.2 }); k.box(0.16, 0.11, 0.01, "#FFFDF4", 0, 0.585, 0.086); for (const y of [0.615, 0.585, 0.555]) k.box(0.11, 0.008, 0.012, "#37474F", 0, y, 0.088); },
    mail(k) { k.box(0.5, 0.34, 0.12, "#6D4C41", 0, 1.12, 0); k.box(0.42, 0.07, 0.14, "#212121", 0, 1.16, 0.01); const C = ["#FFFDF4", "#FFE082", "#B3E5FC", "#F8BBD0", "#FFFDF4", "#C8E6C9", "#FFCC80"]; C.forEach((c, i) => k.box(0.05 + (i % 3) * 0.02, 0.012 + (i % 2) * 0.05, 0.26, c, -0.16 + i * 0.054, 1.17 + (i % 3) * 0.02, 0.16, { rx: 0.25 + (i % 3) * 0.12, ry: (i - 3) * 0.12 })); for (let i = 0; i < 5; i++) k.box(0.24, 0.012, 0.16, C[i], -0.2 + (i * 37 % 40) / 100, 0.012 + i * 0.013, 0.22 + (i % 2) * 0.12, { ry: i * 0.8 }); },
    circle(k) { k.cyl(0.16, 0.18, 0.4, "#CFD8DC", 2.3, 0.95, -0.2); k.box(0.7, 0.05, 0.5, "#EFEBE9", 2.3, 0.72, -0.2); for (const x of [2.02, 2.58]) k.box(0.04, 0.72, 0.04, "#78909C", x, 0.36, -0.2); },
};
export const V = { props: {}, ppl: {}, busy: false, sayT: 6, wt: 0 };
const NEED = { spot: 1, order: 1, mail: 1, circle: 5 }, WHERE = { spot: AT.spot, order: AT.order, mail: AT.mail, circle: AT.meet };
const person = (id, spot, o) => () => new Somebody(WHO[id], () => at(spot), o);
/** A folding chair is part of whoever sits on it: it comes and goes with them, so there is never an empty one (DARK.md's lines). */
function chairs(a) { let c = null; a.o.built = () => { const k = new Kit(), w = a.place(); k.box(0.42, 0.04, 0.4, "#78909C", 0, 0.45, 0); k.box(0.42, 0.3, 0.03, "#78909C", 0, 0.76, -0.19); for (const s of [-0.16, 0.16]) for (const z of [-0.15, 0.15]) k.cyl(0.014, 0.014, 0.45, "#B0BEC5", s, 0.22, z, {}, 5); c = k.build("Missing_seat"); c.position.set(w.x, 0.03, w.z); c.rotation.y = w.h; ctx.scene.add(c); }; a.o.gone = () => { if (c) { c.removeFromParent(); disposeObj(c); c = null; } }; return a; }
const seat = i => { const a = -Math.PI * 0.62 + i * Math.PI * 1.24 / 4; return { x: AT.meet.x - Math.sin(a) * 1.5, z: AT.meet.z + Math.cos(a) * 1.15, h: AT.meet.h - a }; };
const meeting = () => town() >= 5, fed = () => S.zev === wday();
let beam = null;
/** id → { on(), make() }: who stands there today. */
const FOLK = {
    kalman: { on: () => town() >= 1 && !meeting(), make: person("kalman", AT.kalman, { turn: false }) },
    fruma: { on: () => town() >= 4 && !meeting(), make: person("fruma", AT.watch, { turn: false }) }, lazer: { on: () => town() >= 4 && !meeting(), make: person("lazer", AT.watch2, { turn: false, built: p => torch(p) }) },
    zev: { on: () => town() >= 4 && !meeting(), make: person("zev", AT.zev) },
};
["head", "kalman", "fruma", "lazer", "zev"].forEach((id, i) => { FOLK["m_" + id] = { on: meeting, make: () => { const a = new Somebody(WHO[id], () => at(seat(i)), { turn: false }); a.pose.sit = true; return chairs(a); } }; });
/** Lazer's flashlight: a little torch in his hand and a soft patch on the pavement by Zev's feet. */
function torch(p) { const k = new Kit(); k.cyl(0.035, 0.03, 0.2, "#FFCA28", 0, 0, 0, { rx: Math.PI / 2 }); k.cyl(0.05, 0.035, 0.06, "#37474F", 0, 0, 0.12, { rx: Math.PI / 2 }); const m = k.build("Missing_torch"); m.position.set(0.22, 1.02, 0.34); p.obj.add(m); beam = m; }
function clear(all = true) { for (const id in V.props) { V.props[id].removeFromParent(); disposeObj(V.props[id]); delete V.props[id]; } if (all) for (const id in V.ppl) { V.ppl[id].down(); delete V.ppl[id]; } if (beam) { disposeObj(beam); beam = null; } }
function stand() {
    const m = inTown() && out() ? me() || (ctx.state === "playing" && ctx.car && ctx.car.pos) : null; if (!m) { if (!V.busy) clear(); return; }
    for (const id in NEED) { const w = at(WHERE[id]), want = (id === "circle" ? meeting() : town() >= NEED[id]) && dist(m, w) < TUNE.far; if (want && !V.props[id]) { const k = new Kit(); PROPS[id](k); const o = k.build("Missing_" + id, { shadow: false }); o.position.set(w.x, 0.03, w.z); o.rotation.y = w.h; ctx.scene.add(o); V.props[id] = o; } else if (!want && V.props[id] && !V.busy) { V.props[id].removeFromParent(); disposeObj(V.props[id]); delete V.props[id]; } }
    for (const id in FOLK) { const d = FOLK[id], a = V.ppl[id], w = a ? a.place() : null, on_ = d.on(); if (a && ((!on_ && dist(m, a.pos || w) > 24) || dist(m, a.pos || w) > TUNE.far + 12) && !V.busy) { a.down(); delete V.ppl[id]; } else if (on_ && !a && !V.ppl[id.startsWith("m_") ? id.slice(2) : "m_" + id]) { const b = d.make(); if (dist(m, b.place()) < TUNE.far) V.ppl[id] = b; } if (V.ppl[id]) V.ppl[id].up(); }
}
/** What they say by themselves, one at a time, when she's near. */
function chatter() {
    const m = me(); if (!m || V.busy || ctx.dialogOpen || !free()) return; const P = V.ppl, near = id => P[id] && P[id].p && dist(m, P[id].pos) < TUNE.near; let a = null, t = "";
    if (near("m_head")) { const X = aboutHer("meet"), x = X.length && (V.wh ^= 1) ? X[V.wx = ((V.wx | 0) + 1) % X.length] : shared("m", L.meet); a = P["m_" + x[0]]; t = x[1]; } else if (near("lazer") || near("zev")) { V.wt ^= 1; a = V.wt ? P.lazer : P.zev; t = V.wt ? shared("watch", L.watchSay) : fed() ? next("zevD", L.zevDone) : shared("zevS", L.zevSay); } else if (near("kalman")) { const X = aboutHer("kalman"); a = P.kalman; t = X.length && (V.wh ^= 1) ? X[0][1] : shared("kal", L.kal); if (a) a.act(roll() < 0.5 ? "point" : "shrug"); }
    if (a && a.p && t) { a.say(t); V.sayT = TUNE.sayGap; }
}
let t0 = 0;
hook("prerender", dt => { dt = Math.min(0.1, dt || 0.016); try { if ((t0 -= dt) <= 0) { t0 = 0.4; stand(); } for (const id in V.ppl) V.ppl[id].tick(dt); if ((V.sayT -= dt) <= 0) { V.sayT = 1; chatter(); } } catch (e) { oops("street", e); } });
on("town:leave", () => { V.busy = false; clear(); }); on("title", () => { V.busy = false; clear(); });

// ── ✋ ──
const talkAs = (id, a) => { const w = WHO[id], o = { emoji: w.emoji, color: w.color, person: a && a.p }; return { say: t => say(w.name, t, o), ask: (t, l) => choose(w.name, t, l, o) }; };
/** She looks at a thing: Lulu says what it is. */
async function look(id) { const f = who(); const o = V.props[id]; if (o) await say("Lulu", fill(next(id, L[id]), f), { emoji: "🤔", color: "#E91E63" }); note("look", { id }); if (o && HOOK.clue) await HOOK.clue(id); }
/** Kalman: argue with him, that's all he wants. */
/** (features/latelulu) While the town thinks Lulu is gone: what they say about HER, to the man in the raincoat → [[who, line]] (her own story: in a group everybody hears the shared one besides). */
const aboutHer = k => { try { return (ctx.late && ctx.late.talk && ctx.late.talk(k)) || []; } catch (e) { return []; } };
async function kalman() {
    const a = V.ppl.kalman, T = talkAs("kalman", a), first = !S.kal, f = who(); if (await T.say(first ? fill(L.kalAsk, f) : L.kalAgain) < 0) return; for (const [, t] of aboutHer("kalman")) { if (a) a.act("point"); if (await T.say(t) < 0) return; } const q = L.kalQ[S.kal % L.kalQ.length], flip = S.kal % 2, list = flip ? q.a.slice().reverse() : q.a, sure = HOOK.canTell ? HOOK.canTell() : "", i = await T.ask(q.q, list.concat(sure || [], L.kalOpts)); if (i < 0 || i === (sure ? 3 : 2)) return; if (sure && i === 2) return HOOK.tell(T);
    S.kal++; const right = list[i] === q.a[0]; if (a) a.act(right ? "laugh" : "sigh"); if (right && S.kalD !== wday()) { S.kalD = wday(); R.calm(S, "", 1); } saveSoon(); note("kalman", { right }); await T.say(right ? next("kalY", L.kalYes) : L.kalNo[0]); if (right && HOOK.clue) { const c = await HOOK.clue("kalman"); if (c) await T.say(c.t); }
}
async function watch() { const T = talkAs("fruma", V.ppl.fruma); const i = await T.ask(L.watchAsk, L.watchOpts); if (i < 0) return; if (i === 1) R.suspect(S, "zev", 2); else R.calm(S, i === 2 ? "the watch found babka" : "", 1); saveSoon(); note("watch", { i }); await T.say(L.watchA[i]); }
async function zev() { const T = talkAs("zev", V.ppl.zev); if (fed()) return void await T.say(next("zevD", L.zevDone)); const i = await T.ask(L.zevAsk, L.zevOpts); if (i === 0) { if (V.ppl.zev) V.ppl.zev.walk = { to: () => { const w = at({ x: AT.watch.x + 1.1, z: AT.watch.z + 0.5 }); return w; }, speed: 1.6, stop: 0.2 }; await T.say(L.zevGood[0]); if (V.ppl.zev) V.ppl.zev.act("give"); await talkAs("fruma", V.ppl.fruma).say(L.zevGood[1]); R.suspect(S, "zev", -12); R.calm(S, "the watch has a new member, and he brings sandwiches", 1); S.zev = wday(); setTimeout(() => { const z = V.ppl.zev; if (z && z.p) z.walk = { to: at(AT.zev), speed: 1.5, then: () => { } }; }, 7000); note("zev", { ok: 1 }); } else if (i === 1) { R.suspect(S, "zev", 1); await T.say(L.zevBad); } saveSoon(); }
/** Everybody accuses everybody, then it's her turn. */
async function meet() {
    if (S.meet === wday()) return void await talkAs("head", V.ppl.m_head).say(L.meetOn); if (await talkAs("head", V.ppl.m_head).say(L.meetAsk) < 0) return; for (const [who, t] of L.meet.slice(0, 4).concat(aboutHer("meet"))) { const a = V.ppl["m_" + who]; if (a) a.act("point"); if (await talkAs(who, a).say(t) < 0) return; }
    const T = talkAs("head", V.ppl.m_head), i = await T.ask(L.meetQ, L.meetOpts), k = ["me", "went", "lift"][i]; if (!k) return; const sure = R.sheIs(S) >= 2; if (k === "me") R.suspect(S, "lulu", sure ? 2 : -3);
    await T.say(k === "me" ? L.meetA.me[sure ? 1 : 0] : L.meetA[k][0]); await T.say(L.meetEnd); S.meet = wday(); S.talk = Math.max(0, S.talk - 20); R.settle(S, false); saveSoon(); note("meet", { k });
}
const run = fn => { if (V.busy) return; V.busy = true; Promise.resolve().then(fn).catch(e => oops("✋", e)).finally(() => { V.busy = false; }); };
const atIt = id => { const m = me(), w = V.props[id] && V.props[id].position; return !!(m && w && dist(m, w) < 1.1); };
const spot = (id, pos, label, act, r = 2.1) => ({ id: "missing:" + id, r, first: true, short: "TALK", pos: () => { try { return !V.busy && free() ? pos() : null; } catch (e) { return null; } }, label, act: () => { run(act); return true; } });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return; const P = id => V.ppl[id] && V.ppl[id].pos;
    for (const id of ["spot", "order", "mail"]) {
        const o = Object.assign(spot(id, () => (V.props[id] ? V.props[id].position : null), () => L.look[id], () => look(id), id === "spot" ? 2 : 1.7), { short: "LOOK" });
        if (id !== "spot") Object.defineProperty(o, "first", { get: () => atIt(id) });          // (the sandwich stands at Mr. Swain's feet, who comes first too: right at it, it's the sandwich she looks at)
        ctx.foot.addSpot(o);
    }
    ctx.foot.addSpot(spot("kalman", () => P("kalman"), () => (S.kal ? L.labels.kalman2 : L.labels.kalman), kalman)); ctx.foot.addSpot(spot("watch", () => P("fruma"), () => L.labels.watch, watch)); ctx.foot.addSpot(spot("zev", () => P("zev"), () => L.labels.zev, zev));
    ctx.foot.addSpot(spot("meet", () => (meeting() && V.props.circle ? at({ x: AT.meet.x, z: AT.meet.z - 1 }) : null), () => L.labels.meet, meet, 2.6));
    Object.assign(ctx.missing.debug, { V, clear, FOLK, kalman, meet });
});
