// features/space/ways/folk.js: 🧍 the three who stand about for a seat's sake and aren't the site's own (those are site/folk.js): Yitta Zeiger with her binder in the yard, Getsh at his blanket by the fence, Shaya by the seat with his name on it.
// Built when she's near, gone when she isn't. ✋ on somebody = what they have for her (index.js › offers), and a way to say no.
import { ctx, hook } from "../../../core/ctx.js";
import { spawnPerson } from "../../../core/people.js";
import { ensureModels, models } from "../../../models.js";
import { PEOPLE, OURS, X, tell, ask } from "./talk.js";
import { FOLK } from "./scene-lines.js";
import { blanket } from "./props.js";
import { PLACES } from "./ways-data.js";
import { SHADY } from "./crook-lines.js";

/** id → where (the site's metres), and what offers() calls the place. */
const STAND = { yitta: { x: 7.4, z: 25.2, h: -1.2, at: "yitta", pose: "read" }, getsh: { x: -14, z: 126, h: 0.4, at: "fence" }, shaya: { x: 39.6, z: 70.4, h: 0.3, at: "shaya" } };
export const FK = { busy: false, offers: () => [], sore: () => null, gone: () => false, working: () => false, list: [], blanket: null };
const near = m => { const p = ctx.state === "footRun" ? ctx.foot && ctx.foot.debug.F.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null; if (!p) return null; return p; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

function up(id, d, f) {
    const P = PEOPLE[id]; if (!models[P.key]) { ensureModels([P.key]).catch(() => {}); return; } const p = spawnPerson(P.key, { colors: P.colors, scale: P.scale || 1 }), w = f.w(d.x, 0, d.z); p.obj.position.set(w.x, 0.02, w.z); p.obj.rotation.y = f.h + d.h; p.obj.name = "SpaceWays_" + id; p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); ctx.scene.add(p.obj); OURS[id] = p; const h0 = f.h + d.h; let g = 4 + Math.random() * 6;
    const off = ctx.foot.addSpot({ r: 2.1, short: "TALK", first: true, label: () => `Talk to ${P.name}`, pos: () => (FK.busy || X.on || ctx.dialogOpen || !p.obj.visible || ctx.space.clock.rest() ? null : { x: p.obj.position.x, z: p.obj.position.z }), act: () => { talk(id, d.at); return true; } });
    FK.list.push({ id, d, p, off, s: f.s, tick(dt, me) { const o = p.obj, dx = me.x - o.position.x, dz = me.z - o.position.z, l = Math.hypot(dx, dz), want = l < 6 ? Math.atan2(dx, dz) : h0; o.rotation.y += wrap(want - o.rotation.y) * Math.min(1, dt * 4); if ((g -= dt) < 0) { g = 7 + Math.random() * 9; p.act(FOLK.does[id] ? FOLK.does[id][Math.floor(Math.random() * FOLK.does[id].length)] : "look"); } p.update(dt, {}); } });
    if (id === "getsh" && !FK.blanket) { FK.blanket = blanket(); const b = f.w(d.x + 0.2, 0, d.z + 1.15); FK.blanket.position.set(b.x, 0.03, b.z); FK.blanket.rotation.y = f.h; ctx.scene.add(FK.blanket); }
}
function down(q) { q.off(); q.p.obj.removeFromParent(); if (OURS[q.id] === q.p) delete OURS[q.id]; FK.list.splice(FK.list.indexOf(q), 1); if (q.id === "getsh" && FK.blanket) { FK.blanket.removeFromParent(); FK.blanket.geometry.dispose(); FK.blanket.material.dispose(); FK.blanket = null; } }
let T = 0, gone = false;
hook("tick", dt => {
    const b = FK.busy || !!X.on || FK.working(); if (b !== gone) document.body.classList.toggle("space-errand", gone = b);      // (foot's own goal, "find a car", isn't what she's doing now)
    const m = ctx.space.live() ? near() : null; if (!m) { if (FK.list.length && !X.on && ctx.state !== "footRun" && ctx.state !== "playing") for (const q of FK.list.slice()) down(q); return; }
    if ((T -= dt) < 0) { T = 0.4; const f = ctx.space.frame(), site = ctx.space.site; for (const id in STAND) { const d = STAND[id], q = FK.list.find(z => z.id === id), w = f.w(d.x, 0, d.z), l = Math.hypot(w.x - m.x, w.z - m.z), theirs = !!(site.person && site.person(id)); const want = !theirs && !FK.gone(id) && l < (q ? 95 : 80) && !ctx.space.clock.rest(); if (q && (!want || q.s !== f.s)) down(q); else if (!q && want && !X.on) up(id, d, f); } } // (nobody new while a scene plays: the scene has its own copy of them)
    for (const q of FK.list) if (Math.hypot(q.p.obj.position.x - m.x, q.p.obj.position.z - m.z) < 60) q.tick(dt, m);
});
/** She talks to somebody: hello, what there is, or nothing. */
export async function talk(id, at) {
    if (FK.busy || X.on) return; FK.busy = true;
    try {
        const list = FK.offers(at, id).filter(o => !o.who || o.who === id), hi = FK.sore(id) || FOLK.hi[id] || ["Hello."]; if (!list.length) { await tell(id, FK.sore(id) || FOLK.none[id] || hi, "nod"); return; }
        const j = await ask(id, hi[Math.floor(Math.random() * hi.length)], list.map(o => o.label).concat("‹ Not now")); FK.busy = false; if (j >= 0 && j < list.length) await list[j].act();
    } catch (e) { console.error("[space] talk", e); } finally { FK.busy = false; }
}
/** Two things that just stand there, with nobody by them: a cart of laundry, a crate of soup. */
for (const at of ["laundry", "crate"]) ctx.foot.addSpot({ r: 2, short: SHADY.short[at], label: () => SHADY.spot[at === "crate" ? "soup" : "suit"], pos: () => { if (FK.busy || X.on || ctx.dialogOpen || !ctx.space.live() || ctx.space.clock.rest() || !near()) return null; const f = ctx.space.frame(), P = PLACES[at], w = f && f.w(P.x, 0, P.z); return w ? { x: w.x, z: w.z } : null; },
    act: () => { const o = FK.offers(at, null)[0]; if (!o) return false; FK.busy = true; Promise.resolve(o.act()).catch(e => console.error("[space] trick", e)).finally(() => { FK.busy = false; }); return true; } });
