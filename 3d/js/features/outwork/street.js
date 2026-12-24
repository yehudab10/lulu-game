// features/outwork/street.js — 🧍 who stands on the street with a job for something she owns: Perel with a clipboard by a place of hers (film.js), the Grand Marshal by City Hall (parade.js).
// Golden rule 13: a person, found by walking. Cost: at most two people, within 55 m only.
import { ctx, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { live, holy, fail } from "./state.js";

/** fn() → [{ key, W (who), x, z, h, hi, act(c) }] in world metres */
export const CAST = [];
export const F = { people: [], busy: false, t: 0 };
const herPos = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : null);
const scripted = () => { const f = ctx.foot.debug.F; return !f || f.phase === "script"; };
function drop(keep) { F.people = F.people.filter(p => { if (keep.has(p.key)) return true; p.p.obj.removeFromParent(); return false; }); }
// (F.here: seconds she has been walking about here. Nobody appears out of the air beside her: she paid for a wreck and in the same second a woman with a clipboard
//  stood on the lawn and talked over her. She is there when Lulu comes out of a door, drives up or walks back)
const OK = new Set();
function stand() {
    if (F.busy) return; const me = herPos(); if (!me || !F.last || Math.hypot(me.x - F.last.x, me.z - F.last.z) > 25) F.here = 0; else F.here = (F.here || 0) + 0.7; F.last = me && { x: me.x, z: me.z }; const L = me && live() && !holy() && ctx.town.active && !scripted() ? CAST.flatMap(f => { try { return f() || []; } catch (e) { fail("cast", e); return []; } }).filter(c => Math.hypot(c.x - me.x, c.z - me.z) < 55) : []; drop(new Set(L.map(c => c.key))); for (const k of OK) if (!L.some(c => c.key === k)) OK.delete(k); for (const c of L) if (F.here <= 1.6 || Math.hypot(c.x - me.x, c.z - me.z) >= 18) OK.add(c.key);          // (once allowed, allowed: the model may still be on its way)
    for (const c of L) {
        if (F.people.some(p => p.key === c.key) || !OK.has(c.key)) continue; if (!models[c.W.key]) { ensureModels([c.W.key]).catch(() => null); continue; }
        const p = spawnPerson(c.W.key, { colors: c.W.colors }); p.obj.position.set(c.x, 0.02, c.z); p.obj.rotation.y = c.h; p.obj.name = "Outwork_" + c.key.split(":")[0]; ctx.scene.add(p.obj); if (c.dress) try { c.dress(p); } catch (e) { fail("dress", e); } F.people.push(Object.assign(c, { p, said: 0 }));
    }
}
hook("hud", dt => { if ((F.t -= dt) > 0) return; F.t = 0.7; stand(); });
hook("prerender", dt => {
    if (!F.people.length) return; dt = dt || 0.016; const me = herPos();
    for (const c of F.people) {
        const d = me ? Math.hypot(me.x - c.x, me.z - c.z) : 1e9; if (d < 12) c.p.face(me.x, me.z, dt, 4); c.p.update(dt, { wave: !F.busy && d < 16 && d > 3.4 && !c.said, talk: F.busy === c.key && ctx.dialogOpen });
        if (!c.said && d < 9 && !F.busy && !ctx.dialogOpen && c.hi && !scripted()) { c.said = 1; ctx.foot.say(c.p.obj, c.hi, Math.max(3, c.hi.length / 15)); }
    }
});
const near = () => { const me = herPos(); if (!me || F.busy || ctx.dialogOpen) return null; let b = null, bd = 2.2; for (const c of F.people) { const d = Math.hypot(me.x - c.x, me.z - c.z); if (d < bd) { bd = d; b = c; } } return b; };
export async function talk(c) { if (F.busy || !c) return; F.busy = c.key; c.said = 1; try { ctx.foot.clearSay(c.p.obj); } catch (e) { /* */ } try { await c.act(c); } catch (e) { fail("talk", e); } finally { F.busy = false; F.t = 0; } }
if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.2, first: true, short: "TALK", pos: () => near(), label: () => { const c = near(); return c ? `💬 ${c.W.name.toUpperCase()}` : null; }, act() { talk(near()); } });
const o = c => ({ emoji: c.W.emoji, color: c.W.color, person: c.p });
export const tell = (c, l) => say(c.W.name, l, o(c)), ask = (c, q, a) => choose(c.W.name, q, a, o(c));
