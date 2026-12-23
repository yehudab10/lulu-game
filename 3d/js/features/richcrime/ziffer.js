// features/richcrime/ziffer.js — 💼 AGENT ZIFFER, Department of Revenue & Regret. When something has brought the island out he turns up behind her in
// the street, with a briefcase, at a polite distance, and stays there till she turns round (✋). Five answers: pay what she owes (the honest way home:
// no charge, the rest of it in her pocket, a sticker) · "what island?" · a coffee with an envelope in it · it's the goat's money · not now. She can
// always walk off; after a few played days of walking he writes it down for a judge (hidden.js › late).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { WITNESSES } from "../law/court.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { S, here, holy, pick, saveSoon } from "./state.js";
import { ZIF as Z } from "./data.js";
import * as R from "./rules.js";
import * as M from "./hidden.js";

export const A = { p: null, x: 0, z: 0, h: 0, busy: false, sayT: 3, wait: 0, trail: [], bye: 0, look: 0, err: null, walk: 0 };
const GAP = 4.6, FAR = 46;
function body() {
    const p = spawnPerson("npcMan", { colors: { Top: "#4E5B66", Bottom: "#37424A", Hair: "#3E3A36" }, role: "clerk" }); p.obj.name = "AgentZiffer";
    const k = new Kit(); k.box(0.11, 0.3, 0.42, "#5D4037", 0, -0.62, 0); k.box(0.115, 0.03, 0.425, "#3E2723", 0, -0.54, 0); k.torus(0.05, 0.012, "#3E2723", 0, -0.46, 0, { ry: Math.PI / 2 }, Math.PI, 10); for (const z of [-0.12, 0.12]) k.box(0.12, 0.035, 0.03, "#C9A227", 0, -0.545, z);
    const b = k.build("Briefcase"), arm = p.limbs && p.limbs.Arm_L; if (arm) { b.position.set(0.02, 0, 0.02); arm.add(b); } p.case = b; return p;
}
WITNESSES.rc_ziffer = () => body();
const due = () => !!(S.isle && S.isle.found && S.isle.found.day <= S.played);
const F = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active && !ctx.foot.chasing ? ctx.foot.pos : null);
const O = () => ({ emoji: Z.emoji, color: Z.color, person: A.p });
function drop() { if (A.p) { A.p.obj.removeFromParent(); A.p = null; } A.trail.length = 0; A.bye = 0; }
const solid = (x, z) => { try { return ctx.foot.debug.camSolid(x, z); } catch (e) { return false; } };

async function talk() {
    const I = S.isle; if (A.busy || !I || !I.found || !A.p) return; A.busy = true;
    try {
        const h = I.n, again = I.found.met; I.found.met = 1; saveSoon(); A.p.act("open"); await say(Z.name, again ? Z.hiAgain : Z.hi(M.fmt(h) + " coins"), O());
        const i = await choose(Z.name, "I have my pen ready.", Z.opts(R.taxOn(h), R.envelopeFor(h)), O()), w = ["pay", "deny", "envelope", "goat"][i]; if (!w) { A.p.act("nod"); await say(Z.name, Z.not, O()); A.sayT = 12; return; }
        const me = ctx.foot.person || (ctx.foot.debug.F && ctx.foot.debug.F.lulu), r = M.answer(w); if (me && me.act) me.act({ pay: "give", deny: "shrug", envelope: "give", goat: "point" }[w]); if (!r) return;
        A.p.act(w === "pay" && r.ok ? "cry" : w === "envelope" && r.ok ? "drink" : w === "goat" ? "write" : r.ok ? "look" : "sigh"); tone(r.ok ? 520 : 200, 0.15, "triangle", 0.08, r.ok ? 700 : 150); await say(Z.name, r.line, O());
        if (r.more) { A.p.act("clap"); await say(Z.name, r.more, O()); } if (w === "envelope" && r.ok && A.p.case) A.p.case.visible = false;
        if (!S.isle.found) A.bye = 1;
    } catch (e) { A.err = String((e && e.stack) || e); console.error("[richcrime] ziffer", e); } finally { A.busy = false; }
}
/** Behind her: he walks where she walked. */
function tick(dt) {
    const f = F(); if (!f || !here() || holy() || (!due() && !A.bye)) { if (A.p && !ctx.dialogOpen && ctx.state !== "interior") drop(); else if (ctx.state === "interior" && A.p) drop(); A.wait = 0; return; }
    if (!A.p) {
        if (!models.npcMan) { ensureModels(["npcMan"]); return; } if ((A.wait += dt) < 6 || ctx.dialogOpen) return; const h = ctx.foot.facing || 0; let at = null;
        for (const [d, a] of [[13, 0], [11, 0.35], [11, -0.35], [9, 0.6], [9, -0.6], [7, 0]]) { const x = f.x - Math.sin(h + a) * d, z = f.z - Math.cos(h + a) * d; let bad = solid(x, z); for (let q = 0.15; q < 1 && !bad; q += 0.15) bad = solid(f.x + (x - f.x) * q, f.z + (z - f.z) * q); if (!bad) { at = { x, z }; break; } } if (!at) { A.wait = 4; return; }
        A.p = body(); A.x = at.x; A.z = at.z; A.h = h; A.trail = [{ x: f.x, z: f.z }]; ctx.scene.add(A.p.obj); A.sayT = 2;
    }
    const p = A.p, d = Math.hypot(f.x - A.x, f.z - A.z); let v = 0;
    if (A.bye) { A.bye += dt; v = 1.5; A.x += Math.sin(A.h) * v * dt; A.z += Math.cos(A.h) * v * dt; if (solid(A.x + Math.sin(A.h), A.z + Math.cos(A.h))) A.h += dt * 2.4; if (d > 34 || A.bye > 26) return drop(); }
    else if (!A.busy) {
        const last = A.trail[A.trail.length - 1]; if (!last || Math.hypot(f.x - last.x, f.z - last.z) > 0.8) A.trail.push({ x: f.x, z: f.z }); if (A.trail.length > 80) A.trail.shift(); if (d > FAR) { drop(); A.wait = 2; return; }
        if (d > GAP) { const q = A.trail[0], dx = q.x - A.x, dz = q.z - A.z, m = Math.hypot(dx, dz); if (m < 0.5 && A.trail.length > 1) A.trail.shift(); else if (m > 0.05) { v = d > 14 ? 6.2 : d > 8 ? 3.9 : 1.9; A.x += dx / m * Math.min(m, v * dt); A.z += dz / m * Math.min(m, v * dt); A.h = Math.atan2(dx, dz); } } else { A.trail.length = 0; A.trail.push({ x: f.x, z: f.z }); }
        if ((A.sayT -= dt) <= 0 && d < 12 && !ctx.dialogOpen) { A.sayT = 17 + Math.random() * 10; ctx.foot.say(p.obj, pick(Z.follow), 3, { y: 1.8 }); if (d < 7) p.act("wave"); }
    }
    p.obj.position.set(A.x, 0.05, A.z); if (v > 0.1) p.obj.rotation.y += Math.atan2(Math.sin(A.h - p.obj.rotation.y), Math.cos(A.h - p.obj.rotation.y)) * Math.min(1, dt * 8); else p.face(f.x, f.z, dt, 5); p.update(dt, { walk: v, talk: A.busy });
}
hook("hud", dt => { if (!A.p && !(S.isle && S.isle.found)) return; try { tick(Math.min(0.1, dt || 1 / 60)); } catch (e) { if (!A.err) { A.err = String((e && e.stack) || e); console.error("[richcrime] ziffer", e); } } });
on("run:start", drop); on("title", drop); on("town:leave", drop);
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 3.1, short: "TALK", pos: () => (A.p && !A.busy && !A.bye && F() ? { x: A.x, z: A.z } : null), label: () => `💬 ${Z.name}`, act: () => { talk(); } });
    try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("rc_ziffer", { model: "npcMan", colors: { Top: "#4E5B66" }, source: () => (A.p ? [{ x: A.x, z: A.z, h: A.p.obj.rotation.y }] : []) }); } catch (e) { /* alone */ } });
export const zifferDebug = { A, talk, body, drop, now() { A.wait = 9; } };
