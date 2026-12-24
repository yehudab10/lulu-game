// features/guys/jobs.js — 🫱 THE FAVORS, DONE (roadmap 107): what somebody in the city needs from her, played on the street. A pot carried to the other end of town
// without running, a post stood at while its owner is away, a table up three floors (stairs.js). The same people's calls are paid back the same way.
// ctx.guys.biz(id) → { label, act } | null: the row his own menu shows (features/jerusalem, sem, dinner, ilhotel ask for it).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { Bag } from "../works/parts.js";
import { disposeObj } from "../decor/props.js";
import { Actor } from "../bigjobs/street.js";
import { noise, tone } from "../interiors/fx.js";
import { JOBS, OPTS, BUSY, THINGS, FAST, POSTS, POST_END, LINE } from "./jobs-data.js";
import { S, live, guy, rec, met, helped, fill } from "./index.js";
import * as R from "./rules.js";
import { carryTable, SX } from "./stairs.js";

const pick = a => a[Math.floor(Math.random() * a.length)], inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem" && !ctx.town.transitioning);
const pos = () => (ctx.foot && ctx.foot.active ? ctx.foot.pos : null), walking = () => ctx.state === "footRun" && !!pos() && ctx.foot.phase === "walk";
export const J = { prop: null, post: null, was: null, fastT: 0, busy: false, chip: null };        // S.job: { id, kind, full, to, thing, pay } (a carry keeps; a post is done standing)
const local = (x, z) => { const w = ctx.town.plan.world(x, z); return { x: w.x, z: w.z }; };
const semAt = id => { try { const t = ctx.sem.spots().talk.find(q => q.id === id); return t ? { x: t.at.x, z: t.at.z } : null; } catch (e) { return null; } };
/** Where somebody is found on the street. */
export function whereIs(id) {
    if (!inJlm()) return null; if (id === "ganz") return semAt("ganz") || local(20, -166); if (id === "avi") return semAt("guard") || local(30, -168); if (id === "zvika") return local(58.6, -7.6); if (id === "ruchie") return local(60, 118.4); if (id === "shimon") return local(-16.6, 221);
    if (id === "moti") { const g = ctx.town.person && ctx.town.person("guide"); return g ? { x: g.p.obj.position.x, z: g.p.obj.position.z } : local(9.4, 14); } if (id === "nissim") { const p = ctx.pins && ctx.pins.target && ctx.pins.target("jlm:dinner"); return p ? { x: p.x, z: p.z } : local(30, 7); } return null;
}
const face = id => { const g = guy(id); return { emoji: g.emoji, color: g.color }; }, herSay = (t, s = 3) => { try { ctx.foot.say(ctx.foot.obj, t, s, { own: true }); } catch (e) { /* not on foot */ } };

// ── the row in his own menu ──
export function biz(id) {
    if (!live() || !JOBS[id] || !guy(id)) return null; met(id); const r = rec(id); if (r.owes || J.post) return null; if (S.job && S.job.id === id && S.job.pay === !!r.debt) return null; const pay = !!r.debt;
    return { label: pay ? "\"You called. I'm here.\"" : r.sour ? "\"Let me make it up to you\"" : JOBS[id].row, act: (o = {}) => offer(id, o) };
}
/** What he says before anything, when there's something between them ("" = nothing). */
export function greet(id) { if (!live() || !guy(id)) return ""; const g = guy(id), st = R.standing(S.g[id]); return st === "owes" ? pick(g.owesLine) : st === "sour" ? pick(g.sourLine) : st === "even" && Math.random() < 0.4 ? pick(g.evenLine) : ""; }
async function offer(id, io = {}) {
    const g = guy(id), D = JOBS[id], r = rec(id), pay = !!r.debt, tell = io.say || say, ask = io.choose || choose, o = Object.assign(face(id), io.o || {});
    if (S.job) { await tell(g.name, BUSY, o); return false; }
    if (!pay) { const i = await ask(g.name, D.ask, [OPTS.yes, OPTS.no], o); if (i !== 0) return false; }
    await tell(g.name, pay ? D.pay.go : D.go, o); start(id, pay); return true;
}
export function start(id, pay = false) {
    const D = JOBS[id], P = pay ? Object.assign({}, D, D.pay) : D; emit("guys:job", { id, kind: D.kind, pay });
    if (D.kind === "stairs") { const go = () => carryTable(P.dir, res => done(id, res)); if (ctx.state === "footRun") go(); return; }
    if (D.kind === "carry") { S.job = { id, kind: "carry", thing: P.thing, to: P.to, from: P.from || null, full: 1, got: P.from ? 0 : 1, pay }; saveSoon(); ping(P.from || P.to); return; }
    J.post = new Post(id, POSTS[P.set], pay);
}
function ping(id) { const g = guy(id); try { if (g && g.pin && ctx.pins && ctx.pins.ping) ctx.pins.ping(g.pin, { from: "guys" }); } catch (e) { /* no pin */ } }
/** It's done: he says so (on the spot, or he hears of it and writes). */
function done(id, o = {}) { const x = helped(id); if (!x) return; emit("guys:done", { id, how: x.how, bumps: o.bumps || 0, full: o.full }); const t = `${x.line}`; setTimeout(() => { if (!live()) return; const g = guy(id), a = whereIs(id), p = pos(), near = a && p && Math.hypot(a.x - p.x, a.z - p.z) < 14; if (near && !ctx.dialogOpen && ctx.state === "footRun") say(g.name, t, face(id)); else try { ctx.phone.text({ from: `${g.emoji} ${g.name}`, emoji: g.emoji, color: g.color, msg: t, thread: "guy:" + id, title: g.name, need: true, dur: 5 }); } catch (e) { /* no phone */ } }, ctx.TEST ? 150 : 1600); }

// ═══ CARRIED IN BOTH HANDS ═══
const DRAW = {
    soup: b => { b.cyl(0.2, 0.18, 0.22, "#C62828", 0, 0, 0, {}, 18); b.cyl(0.185, 0.185, 0.02, "#E8A33C", 0, 0.105, 0, {}, 18); for (const s of [-1, 1]) b.torus(0.05, 0.014, "#8E1B1B", s * 0.22, 0.03, 0, { rx: Math.PI / 2 }, 6.3, 10); for (let i = 0; i < 4; i++) b.cyl(0.028, 0.028, 0.02, "#FF7043", Math.cos(i * 1.7) * 0.1, 0.12, Math.sin(i * 1.7) * 0.1, {}, 8); },
    pot: b => { b.cyl(0.23, 0.21, 0.26, "#90A4AE", 0, 0.01, 0, { m: "shiny" }, 18); b.cyl(0.24, 0.24, 0.03, "#B0BEC5", 0.02, 0.16, 0, { m: "shiny", rz: 0.08 }, 18); b.ball(0.03, "#17131B", 0.02, 0.2, 0); for (const s of [-1, 1]) b.torus(0.05, 0.014, "#546E7A", s * 0.25, 0.04, 0, { rx: Math.PI / 2 }, 6.3, 10); },
    kugel: b => { b.box(0.46, 0.06, 0.32, "#ECEFF1", 0, -0.06, 0); b.box(0.4, 0.2, 0.26, "#C98A3C", 0, 0.06, 0); b.box(0.41, 0.03, 0.27, "#8D5A2B", 0, 0.165, 0); },
    teas: b => { b.cyl(0.32, 0.32, 0.02, "#B0BEC5", 0, -0.04, 0, { m: "shiny" }, 20); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? 0.09 + (i % 3) * 0.075 : 0; b.cyl(0.032, 0.026, 0.09, "#C98A3C", Math.cos(a) * r, 0.02, Math.sin(a) * r, {}, 8); } },
};
function hands(on) {
    const j = S.job, F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu, want = on && j && j.got && L ? j.thing : "";
    if (J.prop && (J.prop.of !== want || J.prop.on !== (L && L.obj))) { disposeObj(J.prop.o); J.prop = null; }
    if (want && !J.prop) { const b = new Bag(); DRAW[want](b); const o = b.build("Favor_" + want, { shadow: true }); o.position.set(0, 0.98, 0.36); L.obj.add(o); J.prop = { o, of: want, on: L.obj }; }
}
const THIRDS = [0.72, 0.45, 0.2];
function carry(dt) {
    const j = S.job, p = pos(); if (!j || j.kind !== "carry" || !p) return; if (!j.got) return;
    if (!walking()) { J.was = null; return; } const w = J.was; J.was = { x: p.x, z: p.z }; if (!w) return; const v = Math.hypot(p.x - w.x, p.z - w.z) / dt; if (v > 20) return;       // (moved by something else)
    const loss = (v > 4.6 ? (v - 4.6) * 0.022 : 0) + (ctx.foot.airborne ? 0.3 : 0), was = j.full; if (J.prop) J.prop.o.rotation.z = Math.sin(ctx.time * 9) * Math.min(0.16, v * 0.016);
    if (loss) { j.full = Math.max(0, j.full - loss * dt); if ((J.fastT -= dt) <= 0 && Math.random() < 0.5) { J.fastT = 7; herSay(pick(FAST), 2.4); } }
    for (const [i, k] of THIRDS.entries()) if (was > k && j.full <= k) { herSay(THINGS[j.thing].some[i], 3.2); noise(0.2, 0.12, 900); tone(300, 0.12, "sine", 0.06, 180); saveSoon(); }
}
async function hand() {
    const j = S.job; if (!j || J.busy) return; J.busy = true; try {
        const T = THINGS[j.thing], at = j.got ? j.to : j.from, g = guy(at); if (!j.got) { j.got = 1; j.full = 1; saveSoon(); await say(g.name, "Her pot? HER pot. Take it. I put something in. So it shouldn't be EMPTY. I'm not an animal.", face(at)); ping(j.to); return; }
        const how = j.full > 0.6 ? "ok" : j.full > 0.08 ? "half" : "none", id = j.id; S.job = null; saveSoon(); hands(false); met(at); await say(g.name, T[how][at] || T[how][Object.keys(T[how])[0]], face(at));
        if (how === "none") { herSay("I'll go back. I'll say it was delicious. I'll ask for more.", 3.4); emit("guys:spilled", { id }); } else done(id, { full: j.full });
    } finally { J.busy = false; }
}

// ═══ SOMEBODY'S POST ═══
class Post {
    constructor(id, D, pay) { this.id = id; this.D = D; this.pay = pay; this.list = D.list.slice().sort(() => Math.random() - 0.5).slice(0, 4); this.i = -1; this.good = 0; this.t = 2.5; this.a = null; this.at = whereIs(id); this.far = 0; }
    next() {
        this.i++; const d = this.list[this.i]; if (!d) return this.end(); const p = this.at, m = pos(), a = Math.random() * 6.28; let from = null; for (let k = 0; k < 12 && !from; k++) { const h = a + k * 0.52, x = p.x + Math.sin(h) * 13, z = p.z + Math.cos(h) * 13; let bad = false; for (let q = 2; q <= 13; q += 1.5) { try { if (ctx.foot.debug.camSolid(p.x + Math.sin(h) * q, p.z + Math.cos(h) * q)) bad = true; } catch (e) { /* no walls known */ } } if (!bad) from = { x, z }; } from = from || { x: m.x + 6, z: m.z };
        this.d = d; this.a = new Actor({ key: d.key, colors: d.colors, wear: d.wear, name: "somebody", emoji: "🧍", color: d.colors.Top, place: () => ({ x: from.x, z: from.z, h: 0 }), far: 60 }); this.a.walk = { to: () => pos() || p, stop: 1.7, speed: 2.4, then: () => { this.here = 1; } }; this.here = 0;
    }
    async talk() {
        const d = this.d, a = this.a; if (!d || J.busy) return; J.busy = true; a.walk = null; a.talking = true; try { const o = { emoji: "🧍", color: d.colors.Top, person: a.p || undefined }, raw = d.opts || [this.D.in_, this.D.out], sw = d.opts && Math.random() < 0.5, i = await choose(this.D.ask, d.say, sw ? raw.slice().reverse() : raw, o), pickd = i < 0 ? 1 : sw ? 1 - i : i, ok = d.opts ? pickd === 0 : (pickd === 0) === d.yes; if (ok) this.good++; tone(ok ? 660 : 180, 0.2, ok ? "triangle" : "sawtooth", 0.08, ok ? 880 : 110); await say(this.D.ask, ok ? d.good : d.bad, o); emit("guys:post", { id: this.id, ok }); }
        finally { a.talking = false; J.busy = false; const m = this.at; a.walk = { to: { x: m.x + (Math.random() - 0.5) * 20, z: m.z + 14 }, speed: 2.6 }; const gone = a; setTimeout(() => gone.remove(), ctx.TEST ? 300 : 5000); this.a = null; this.d = null; this.here = 0; this.t = 1.6; }
    }
    end() { const g = guy(this.id), ok = this.good >= 3; this.stop(); const l = pick(POST_END[ok ? "good" : "bad"]).replace("{g}", g.name); J.busy = true; say("Lulu", l, { emoji: g.emoji, color: g.color, portrait: false }).finally(() => { J.busy = false; if (ok) done(this.id); }); }
    tick(dt) { const m = pos(); if (!m || !inJlm() || !this.at) return this.stop(); const d = Math.hypot(m.x - this.at.x, m.z - this.at.z); if (d > 24) { if ((this.far += dt) > 4) { this.stop(); herSay("I left the post. Somebody's in there now with a trumpet.", 3.4); } return; } this.far = 0; if (!this.a && (this.t -= dt) <= 0 && walking() && !ctx.dialogOpen) this.next(); }
    stop() { if (this.a) this.a.remove(); this.a = null; J.post = null; }
}

// ── one line under the hearts; the ✋s ──
function line() {
    const j = S.job, P = J.post; let t = "", go = () => null; if (live() && inJlm()) { if (P) { t = P.D.stay; go = () => P.at; } else if (j) { const who = guy(j.got ? j.to : j.from); t = j.got ? LINE.carry.replace("{t}", THINGS[j.thing].name).replace("{g}", who.name) : `Get Ruchie's pot from ${who.name}`; go = () => whereIs(j.got ? j.to : j.from); } }
    if (!J.chip || !J.chip.isConnected) { if (!t) return; J.chip = document.createElement("div"); J.chip.className = "day-chip"; H.hudSlot("left").appendChild(J.chip); } if (J.chip.dataset.t === t) return; J.chip.dataset.t = t; J.chip.textContent = t; J.chip.classList.toggle("hidden", !t); H.objective(J.chip, { prio: H.OBJ.errand + 1, id: "guyjob", icon: "🫱", badge: false, label: t, at: go });
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return; let t = 0;
    hook("hud", dt => { dt = dt || 1 / 60; try { if (S.job || J.prop) { hands(live() && inJlm() && ctx.state === "footRun"); if (live()) carry(dt); } if (J.post) J.post.tick(dt); if ((t -= dt) <= 0) { t = 0.3; line(); } } catch (e) { console.error("[guys] job", e); } });
    ctx.foot.addSpot({ r: 2.9, first: true, short: "GIVE", pos() { const j = S.job; if (!live() || !j || J.busy || !walking() || ctx.dialogOpen) return null; const w = whereIs(j.got ? j.to : j.from), p = pos(); return w && Math.hypot(w.x - p.x, w.z - p.z) < 6 ? w : null; }, label: () => { const j = S.job; return j ? (j.got ? THINGS[j.thing].label.replace("{g}", guy(j.to).name) : "Ask for Ruchie's pot") : ""; }, act: () => { hand(); } });
    ctx.foot.addSpot({ r: 3.2, first: true, short: "TALK", pos() { const P = J.post; return P && P.a && P.a.p && !J.busy && walking() && Math.hypot(P.a.p.obj.position.x - pos().x, P.a.p.obj.position.z - pos().z) < 3.4 ? P.a.p.obj.position : null; }, label: () => "💬 whoever this is", act: () => { if (J.post) J.post.talk(); } });
    Object.assign(ctx.guys, { biz, greet, whereIs }); Object.assign(ctx.guys.debug, { J, start, hand, SX, JOBS });
});
on("town:leave", () => { if (J.post) J.post.stop(); hands(false); });
// Ruchie's desk (her own menu asks ctx.ruchieBiz)
(ctx.ruchieBiz || (ctx.ruchieBiz = [])).push({ offer: P => live() && !!(P && /ruchie/.test(P.id || "")) && !!biz("ruchie"), label: () => (biz("ruchie") || {}).label || "", async act(rt, who, o) { const g = greet("ruchie"); if (g) await rt.say(who, g, o); const b = biz("ruchie"); if (b && !rt.disposed) await b.act({ say: rt.say.bind(rt), choose: rt.choose.bind(rt), o }); } });
