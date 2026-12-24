// features/outwork/sky.js — 🚁 A NERVOUS PASSENGER: Captain Hoch knows a man who wants to go up and is afraid of everything on the way. He sits on the folding stool behind them; her stick makes
// him worse, her answers better; now and then he wants something. The trip is the helicopter's own (chopper/fly.js), only hers takes him, and he pays the fuel and her work.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { say, choose } from "../../core/dialog.js";
import { how } from "../coneypark/kit.js";
import { R as FLY_ON } from "../chopper/fly.js";
import { FLY, HOCH } from "../chopper/data.js";
import { HELI } from "../chopper/model.js";
import { portrait } from "../../core/portrait.js";
import { STOOL } from "../chopper/show.js";
import { SKY } from "./data.js";
import * as R from "./rules.js";
import { S, open, worth, tired, paid, pick, fail, log, io as face } from "./state.js";

/** The man, while he is with her. */
export const NP = { on: null, met: 0, walk: null };
const M = SKY.man, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), _v = new THREE.Vector3();

on("boot", () => {
    if (!ctx.chopper || !ctx.chopper.more) return;
    ctx.chopper.more.push(T => {
        if (!open() || !ctx.chopper.debug.S.mine || !T.heli || NP.on) return null;
        return { label: SKY.row, act: async i => {
            const o = Object.assign({ color: HOCH.color || "#546E7A" }, i); await say(HOCH.name, NP.met || S.n.sky ? tired("sky") || pick(SKY.again) : SKY.hello[0], o); NP.met = 1;
            const t = ctx.chopper.offers().find(q => q.id === "far") || ctx.chopper.offers().find(q => q.id === "round"); if (!t) return false;
            const j = await choose(HOCH.name, SKY.ask(worth("sky")), [SKY.yes, SKY.no], o); if (j !== 0) return false; await say(HOCH.name, SKY.sits, o); return !(await go(t.id, t.price, T));
        } };
    });
});
/** → "" she's on her way | why not */
export async function go(id, cost, T = ctx.chopper.site()) {
    await ensureModels([M.key]); const p = spawnPerson(M.key, { colors: M.colors }); p.obj.name = "Outwork_nervous";
    // (his picture for the box, before he climbs in: in there the cabin is between the lens and his face)
    try { const o = ctx.foot.person.obj; p.obj.position.copy(T.w(-4.4, 0, 13.5)); p.obj.rotation.y = T.h; ctx.scene.add(p.obj); p.update(0.016, {}); p.obj.updateMatrixWorld(true); const was = o.visible; o.visible = false; const cv = portrait(M.name, { person: p }); o.visible = was; NP.face = cv ? `<img alt="" src="${cv.toDataURL("image/png")}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">` : NP.face; } catch (e) { fail("face", e); }
    p.obj.rotation.set(0, 0, 0); p.obj.position.set(STOOL.x, HELI.floor + 0.04 + STOOL.y, STOOL.z); T.heli.tilt.add(p.obj);
    NP.on = { p, id, cost, heli: T.heli, f: 0.35, t: 0, sayT: 0, talk: 0, asked: 0, want: null, got: 0, wants: 0, round: id === "round" }; const why = await ctx.chopper.book(id); if (why || !FLY_ON.on) { over(); return why || "Not today."; }
    FLY_ON.on.rider = NP.on; log("sky", { id }); return "";
}
function over() { const q = NP.on; if (!q) return; NP.on = null; how(""); q.p.obj.removeFromParent(); }
const speak = (q, t, s = 3.4) => { q.sayT = s + 2.2; const r = FLY_ON.on; if (r) { ctx.foot.clearSay(r.hoch.obj); ctx.foot.clearSay(r.me.obj); } try { ctx.foot.say(q.p.obj, t, s, { own: true, y: 1.7 }); } catch (e) { /* */ } };
/** By how far along the way it is: what he asks, what he wants. */
const PLAN = { far: [["talk", 0.27], ["low", 0.4], ["talk", 0.72], ["side", 0.8]], round: [["talk", 0.14], ["low", 0.5], ["talk", 0.72]] };
const WANT = { low: { good: r => r.sy < -7, need: 3 }, side: { good: r => Math.abs(r.sx) > 10, need: 3 } };
async function ask(q, r) {
    const A = SKY.talk[q.asked++ % SKY.talk.length]; r.viewT = 0; const L = A.a.slice().sort(() => Math.random() - 0.5), i = await choose(M.name, A.q, L.map(x => x[0]), Object.assign(NP.face ? { face: NP.face, portrait: false } : {}, face(M))); if (NP.on !== q || FLY_ON.on !== r) return;
    const a = L[Math.max(0, i)]; q.talk += { good: 1, plain: 0.5, bad: 0 }[a[1]]; q.f = cl(q.f + { good: -0.25, plain: -0.05, bad: 0.2 }[a[1]]); speak(q, a[2], 4.2); log("skyTalk", { a: a[1] });
}
hook("tick", dt => {
    walkOff(dt); const q = NP.on; if (!q) return; const r = FLY_ON.on; if (!r) { if (q.t > 0) over(); return; }
    q.t += dt; q.sayT -= dt; q.p.update(dt, { sit: true, idle: false, talk: q.sayT > 2.2 }); const l = q.p.limbs; if (l && l.Arm_L && l.Arm_R) { const s = Math.sin(q.t * 23) * 0.05 * q.f; l.Arm_L.rotation.set(-1.25 - q.f * 1.3, 0, -0.3 + s); l.Arm_R.rotation.set(-1.25 - q.f * 1.3, 0, 0.3 + s); }          // (the higher the hands, the worse it is)
    if (r.phase === "lift" && !q.up) { q.up = 1; speak(q, SKY.up); }
    if (r.phase !== "fly") { if (r.phase === "land" && q.want) { q.want = null; how(""); } return; }
    const wild = Math.max(0, (Math.abs(r.vx) / FLY.stick + Math.abs(r.vy) / FLY.stickY) - 0.55), was = q.f; if (!q.want) q.f = cl(q.f + dt * (wild * 0.11 + Math.abs(r.roll) * 0.16 - 0.014)); if (r.hopT > 0 && !q.hop) { q.hop = 1; q.f = cl(q.f + 0.15); } if (r.hopT <= 0) q.hop = 0;
    if (q.f > was && q.f > 0.45 && q.sayT < -1.5 && !ctx.dialogOpen) { q.bad = (q.bad || 0) + 1; speak(q, SKY.worse[q.bad % SKY.worse.length]); } else if (q.f < 0.2 && !q.calm && q.sayT < -3 && !ctx.dialogOpen) { q.calm = 1; speak(q, pick(SKY.calm), 4); }
    const P = PLAN[q.round ? "round" : "far"], n = P[q.i || 0], u = r.s / r.path.len;
    if (n && u > n[1] && !q.want && !ctx.dialogOpen && r.held <= 0) { q.i = (q.i || 0) + 1; if (n[0] === "talk") ask(q, r).catch(e => fail("ask", e)); else { q.want = { id: n[0], k: 0, t: 0 }; q.wants++; speak(q, SKY[n[0]], 4); r.viewT = 99; how(SKY.how[n[0]]); } }
    const w = q.want; if (w) { w.t += dt; if (WANT[w.id].good(r)) w.k += dt; const ok = w.k >= WANT[w.id].need; if (ok || w.t > 13) { q.want = null; how(""); if (ok) { q.got++; q.f = cl(q.f - 0.12); } speak(q, ok ? SKY[w.id + "Ok"] : SKY.not); log("skyWant", { id: w.id, ok }); } }
});
/** How it went for him, 0…1. */
export const mark = (q, landed) => cl(0.24 + 0.26 * (1 - q.f) + 0.16 * (q.talk / Math.max(1, q.asked)) + 0.14 * (q.got / Math.max(1, q.wants)) + ({ perfect: 0.2, beside: 0.1, laundry: 0.03 }[landed] || 0));
on("chopper:down", ({ how: landed }) => {
    const q = NP.on; if (!q) return; const m = mark(q, landed); NP.on = null; how(""); const p = q.p, me = ctx.foot.person.obj; p.obj.removeFromParent(); NP.last = { m, f: q.f, talk: q.talk, got: q.got, landed };
    const a = me.rotation.y + 0.75; p.obj.position.set(me.position.x + Math.sin(a) * 1.7, 0, me.position.z + Math.cos(a) * 1.7); p.obj.rotation.set(0, Math.atan2(me.position.x - p.obj.position.x, me.position.z - p.obj.position.z), 0); ctx.scene.add(p.obj); NP.walk = { p, t: 0, go: false };
    setTimeout(async () => { try { await say(M.name, pick(SKY.end[R.word(m)]), Object.assign({ person: p }, face(M))); paid("sky", m, { cost: q.cost }); } catch (e) { fail("sky end", e); } if (NP.walk) NP.walk.go = true; }, 700);
});
/** …and he goes, on the ground, touching it now and then. */
function walkOff(dt) {
    const w = NP.walk; if (!w) return; w.t += dt; const o = w.p.obj; if (!w.go) { w.p.update(dt, { talk: ctx.dialogOpen, cheer: false }); if (w.t < 60) return; } if (!w.dir) { const T = ctx.chopper.site(); w.dir = T ? T.h + 1.4 : o.rotation.y + Math.PI; w.t = 0; }
    o.rotation.y = w.dir; o.position.x += Math.sin(w.dir) * 1.2 * dt; o.position.z += Math.cos(w.dir) * 1.2 * dt; w.p.update(dt, { walk: 1.2 }); const me = ctx.foot && ctx.foot.pos; if (w.t > 14 || (me && _v.copy(o.position).sub(me).length() > 45)) { o.removeFromParent(); NP.walk = null; }
}
on("town:leave", () => { if (NP.walk) { NP.walk.p.obj.removeFromParent(); NP.walk = null; } });
