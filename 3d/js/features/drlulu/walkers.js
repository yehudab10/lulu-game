// features/drlulu/walkers.js — 🚶 EVERYBODY SHE MADE IS OUT THERE: for weeks, a few of them at a time on the pavement of the avenue, each with the very face she gave them (one figure, one draw).
// They see her, they stop, they say what they think of it. Cheap clay comes down a little every day, and they come and show her. ✋ talks to one: put it right, give the money back, or say it's lovely.
// Nothing stands here without a face she made; nobody within sight pops up: they come round a corner of the picture.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { rowsOf } from "../homes/avenue.js";
import { toWorld } from "../town/plan.js";
import { S as ES, inTown, onFoot, herPos, holy, fmt } from "../evil/state.js";
import { STREET } from "./words.js";
import { saveSoon } from "../../core/save.js";
import { S, out, person, byId } from "./index.js";
import { wear } from "./face.js";

export const W = { list: [], rows: null, rowsKey: "", t: 0, busy: null, met: new Map(), force: null, near: 46, far: 62 };
const cap = () => (ctx.gfx && ctx.gfx.tier === "low" ? 2 : 4), pick = a => a[Math.floor(Math.random() * a.length)];
const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(new THREE.Vector3(), 1.4), _w = {};
const seen = (x, z) => { const c = ctx.camera; _f.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); _s.center.set(x, 1, z); return _f.intersectsSphere(_s); };
const spotOn = (r, a, n) => toWorld(r.x + r.ux * a + r.nx * n, r.z + r.uz * a + r.nz * n, _w);
function rows() { const k = `${ctx.town.def.id}|${Math.round(ctx.town.def.s0 || 0)}`; if (!W.rows || W.rowsKey !== k || !W.rows.length) { try { W.rows = rowsOf(); } catch (e) { W.rows = []; } W.rowsKey = k; } return W.rows; }
/** One more of hers comes along: somebody she hasn't just met, from outside the picture, on the pavement nearest her. */
async function come(me) {
    const now = ctx.time || 0, here = new Set(W.list.map(w => w.id)), L = out().filter(r => !here.has(r[0]) && !(now - (W.met.get(r[0]) ?? -1e9) < 75)); if (!L.length) return;
    const row = W.force != null ? byId(W.force) : L[Math.floor(Math.random() * L.length)]; if (!row || here.has(row[0])) return;
    let best = null; for (const r of rows()) for (let a = 0; a <= r.len; a += 4) { const p = spotOn(r, a, r.pave * 0.5), d = Math.hypot(p.x - me.x, p.z - me.z); if (d > 9 && d < W.near && (d > 34 || !seen(p.x, p.z))) { const s = d + Math.random() * 14; if (!best || s < best.s) best = { s, r, a }; } }
    if (!best) return; const c = person(row); if (!models[c.key]) { await ensureModels([c.key]).catch(() => null); if (!models[c.key]) return; }
    const p = spawnPerson(c.key, { colors: c.colors }), F = wear(p, c.f, { rows: c.rows, colors: c.colors, template: models[c.key] }), at = spotOn(best.r, best.a, best.r.pave * 0.5); if (!F) return;
    p.obj.position.set(at.x, 0.02, at.z); p.obj.name = "DrLuluFace"; ctx.scene.add(p.obj);
    // (toward her first: whoever has a new face wants it seen)
    const r = best.r, x0 = at.x, z0 = at.z, q = spotOn(r, best.a + 1, r.pave * 0.5), dir = Math.hypot(q.x - me.x, q.z - me.z) < Math.hypot(x0 - me.x, z0 - me.z) ? 1 : -1;
    W.list.push({ id: row[0], row, c, p, F, r, a: best.a, dir, n: 0.42 + Math.random() * 0.16, v: 1.05 + Math.random() * 0.3, said: 0, stop: 0, t: 0 });
}
function leave(w) { w.F.drop(); w.p.obj.removeFromParent(); }
const clear = () => { for (const w of W.list) leave(w); W.list = []; W.rows = null; };
export const mood = w => (w.c.mood in STREET.hello ? w.c.mood : "ok");
hook("prerender", dt => {
    if (!W.list.length) return; const me = herPos(); dt = dt || 0.016;
    for (const w of W.list) {
        const o = w.p.obj, d = me ? Math.hypot(me.x - o.position.x, me.z - o.position.z) : 1e9, talking = W.busy === w; w.t += dt; let v = 0;
        if (talking) w.stop = 1; else if (!w.said && d < 5.2 && !W.busy && !ctx.dialogOpen && !(ctx.foot && ctx.foot.chasing)) { w.said = 1; w.stop = 4.6; const l = pick(STREET.hello[mood(w)]); ctx.foot.say(o, l, Math.max(3.4, l.length / 16)); W.met.set(w.id, ctx.time || 0); w.row[8] = (w.row[8] | 0) + 1; saveSoon(); if (w.c.v === "wow" && w.p.act) w.p.act("hop"); }
        if (w.stop > 0) { w.stop -= dt; if (me && !(talking && ctx.talkcam && ctx.talkcam.w > 0.05)) w.p.face(me.x, me.z, dt, 6); }        // (in the two-shot the camera turns them: toward her, and toward us)
        else {
            v = w.v; w.a += w.dir * v * dt; if (w.a > w.r.len + 3 || w.a < -3) { w.dir *= -1; w.a = Math.max(-3, Math.min(w.r.len + 3, w.a)); } const q = spotOn(w.r, w.a, w.r.pave * w.n); o.position.set(q.x, 0.02, q.z);
            const x0 = q.x, z0 = q.z, z = spotOn(w.r, w.a + w.dir, w.r.pave * w.n); let e = Math.atan2(z.x - x0, z.z - z0) - o.rotation.y; while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2; o.rotation.y += e * Math.min(1, dt * 7);
        }
        w.p.update(dt, { walk: v, wave: !!w.said && w.stop > 2.6 && mood(w) !== "bad", talk: (talking && ctx.dialogOpen) || (w.stop > 0 && w.stop < 2.6) });
    }
});
const near = () => { const me = herPos(); if (!me || W.busy || ctx.dialogOpen) return null; let b = null, bd = 2.1; for (const w of W.list) { const d = Math.hypot(me.x - w.p.obj.position.x, me.z - w.p.obj.position.z); if (d < bd) { bd = d; b = w; } } return b; };
const spot = { r: 2.1, short: "TALK", pos: () => { const w = near(); return w ? { x: w.p.obj.position.x, z: w.p.obj.position.z } : null; }, label: () => { const w = near(); return w ? `💬 ${w.c.name.toUpperCase()}` : null; }, act() { const w = near(); if (w) talk(w); } };
/** 💬 About the face. */
export async function talk(w) {
    if (W.busy) return; W.busy = w; w.p.cheat = 0.5; const c = w.c, o = { emoji: "🙂", color: "#00897B", person: w.p }, tell = l => say(c.name, l, o), m = mood(w), open = !!ES.runs.faces; try { ctx.foot.clearSay(w.p.obj); } catch (e) { /* */ }
    try {
        const sad = m === "bad" || m === "drop"; await tell(pick(STREET.hello[m]));
        const keys = sad ? (open ? ["fix", "back", "nice"] : ["back", "nice"]) : ["nice", "tell"], back = 25, i = await choose(c.name, sad ? "So? It's your work. What do we do with me?" : "What do you think? Be honest. Not TOO honest.", keys.map(k => ({ fix: "Come in, I'll put it right", back: `Here's your money back · ${back} 💰`, nice: sad ? "It's growing on you" : "Best thing I ever made", tell: "Tell everybody who did it" })[k]).concat("‹ Got to run"), o), k = keys[i]; if (!k) return;
        if (k === "fix") { const r = ES.runs.faces, x = "fix:" + w.id; if (!r.wait.includes(x)) { r.wait.unshift(x); if (r.wait.length > 3) r.wait.pop(); r.stock = r.wait.length; saveSoon(); } await tell("I'll be on your bench. I'll be the one people are staring at."); W.met.set(w.id, 1e9); W.list.splice(W.list.indexOf(w), 1); W.gone = w; }
        else if (k === "back") { if (!wallet.spend(back)) { await tell("With what? You've got less in your pocket than I've got in my chin."); return; } H.toast(`−${fmt(back)} 💰`, "red"); w.row[7] = Math.max(w.row[7], 56); w.row[5] = Math.min(3, w.row[5]); w.c = person(w.row); const r = ES.runs.faces; if (r) { r.anger = Math.max(0, r.anger - 7); r.back = (r.back || []).filter(q => q !== w.id); } saveSoon(); try { ctx.react.did("drlulu:back", { kind: 1, trusted: 1 }, ["gold"]); } catch (e) { /* */ } await tell("That's… decent. You know what? In this light I look like my uncle. I LIKED my uncle."); }
        else if (k === "nice") { if (sad) { const r = ES.runs.faces; if (r) r.anger = Math.min(100, r.anger + 3); await tell("It's growing on me. That's the PROBLEM. It's still GROWING."); } else await tell(pick(["Stop. Go on. Stop. …Go on.", "I knew it. I told the mirror. The mirror said wait for the doctor."])); }
        else if (k === "tell") { const r = ES.runs.faces; if (r && r.wait.length < 3 && !w.row[9]) { w.row[9] = 1; r.wait.push(Math.floor(Math.random() * 1e6)); r.stock = r.wait.length; saveSoon(); await tell("I've already sent my cousin. She's on your bench. She's nervous, tell her it tickles."); } else await tell(open ? "Everybody knows. I stop people. I hold their sleeve." : "But you're CLOSED! …I'll tell them you're at a conference."); }
    } finally { if (W.gone) { leave(W.gone); W.gone = null; } W.busy = null; w.stop = 0.6; w.said = 1; }
}
hook("hud", dt => {
    try {
        if ((W.t -= dt) > 0) return; W.t = 0.8; const me = inTown() && onFoot() && !holy() ? herPos() : null;
        if (!me) { if (W.list.length && ctx.state !== "footRun") clear(); return; }
        W.list = W.list.filter(w => { if (w === W.busy) return true; const p = w.p.obj.position, d = Math.hypot(p.x - me.x, p.z - me.z); if (d > W.far || (w.t > 90 && !seen(p.x, p.z) && d > 12) || !byId(w.id)) { leave(w); return false; } return true; });
        if (S.faces.length && W.list.length < cap() && !W.wait) { W.wait = 1; come(me).catch(e => console.error("[drlulu] street", e)).finally(() => { W.wait = 0; }); }
    } catch (e) { if (W.fail !== String(e)) { W.fail = String(e); console.error("[drlulu] street", e); } }
});
on("town:leave", clear); on("title", clear); on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); }); on("evil:end", e => { if (e.id === "faces") for (const k of [...W.met.keys()]) if (W.met.get(k) > 1e8) W.met.delete(k); });
/** Whoever was put on the bench is out again with the new one. */
on("drlulu:face", () => { for (const k of [...W.met.keys()]) W.met.delete(k); });
ctx.drlulu.debug.walkers = { W, come, talk, clear, rows, near };
