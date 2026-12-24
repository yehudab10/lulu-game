// features/drlulu/net.js — 🌍 WHAT SHE MADE, SEEN BY WHOEVER IS NEAR HER (3d/docs/next/DARK.md › one world): the faces she shaped that are walking round her ride on the update she already sends,
// 0 extra messages:  d.dl = [who, dx×10, dz×10, heading×100] × ≤ 2 from where she stands (in a 🎉 group: d.x.dl). who = 25 characters: eyebrow rows, the story, the number that is the person (4, base 36),
// the twenty letters of the face, as clay.js packs them — a look is worked out from the number here too, no words, no names of players. They are scenery on the other screen: they walk, they nod, they answer nobody.
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { inTown, onFoot, herPos } from "../evil/state.js";
import { eachGhost } from "../multiplayer/ghosts.js";
import { unpack, pack } from "./clay.js";
import { customer, story, STORY } from "./people.js";
import { wear } from "./face.js";
import { W } from "./walkers.js";

const KIND = ["", "hide", "half", "famous"], RE = /^[1-4][0-3][0-9a-z]{4}[0-9a-zA-Z]{20}$/, NEAR = 26, MAX = 4;
export const NET = { pups: new Map(), sent: "", t: 0 };
const ang = h => Math.round((((h % 6.2832) + 6.2832) % 6.2832) * 100);
const code = w => `${Math.max(1, Math.min(4, w.c.rows | 0))}${Math.max(0, KIND.indexOf(w.c.kind || ""))}${Math.max(0, Math.min(1679615, w.c.seed | 0)).toString(36).padStart(4, "0")}${pack(w.c.f)}`;
/** The nearest two of hers right now, from where she stands, or null. */
export function wireNow() {
    const me = onFoot() ? herPos() : ctx.state === "playing" && ctx.car ? ctx.car.pos : null; if (!me || !W.list.length) return null;
    const L = W.list.map(w => [w, Math.hypot(w.p.obj.position.x - me.x, w.p.obj.position.z - me.z)]).filter(q => q[1] < NEAR).sort((a, b) => a[1] - b[1]).slice(0, 2); if (!L.length) return null;
    return L.flatMap(([w]) => [code(w), Math.round((w.p.obj.position.x - me.x) * 10), Math.round((w.p.obj.position.z - me.z) * 10), ang(w.p.obj.rotation.y)]);
}
/** Is this a list somebody could really have sent? (Nothing from outside is trusted.) */
export const wireOk = d => Array.isArray(d) && d.length > 0 && d.length <= 8 && d.length % 4 === 0 && d.every((v, i) => (i % 4 === 0 ? typeof v === "string" && RE.test(v) : Number.isInteger(v) && Math.abs(v) <= 700));
function make(who) {
    const kind = KIND[+who[1]], seed = parseInt(who.slice(2, 6), 36), c = kind ? story(kind, seed) : customer(seed), colors = kind === "famous" ? Object.assign({}, c.colors, STORY.famous.wear) : c.colors; if (!models[c.key]) { ensureModels([c.key]).catch(() => null); return null; }
    const p = spawnPerson(c.key, { colors }), F = wear(p, unpack(who.slice(6)), { rows: +who[0], colors, template: models[c.key] }); if (!F) return null; p.obj.name = "DrLuluFriendFace"; ctx.scene.add(p.obj); return { p, F, who, placed: false, v: 0 };
}
const drop = (k, P) => { P.F.drop(); P.p.obj.removeFromParent(); NET.pups.delete(k); };
hook("prerender", dt => {
    dt = dt || 0.016; const want = [], cam = ctx.camera;
    if (inTown() && ctx.state !== "interior" && cam) {
        const take = (id, dl, x, z) => { if (!wireOk(dl)) return; for (let i = 0; i < dl.length; i += 4) { const X = x + dl[i + 1] / 10, Z = z + dl[i + 2] / 10; want.push({ k: id + ":" + dl[i], who: dl[i], x: X, z: Z, h: dl[i + 3] / 100, d: Math.hypot(X - cam.position.x, Z - cam.position.z) }); } };
        try { eachGhost((id, p, g) => { if (p.dl && g.shown && g.obj.visible) take(id, p.dl, g.obj.position.x, g.obj.position.z); }); } catch (e) { /* nobody online */ }
        const P = ctx.party; if (P && P.active) for (const u of P.members()) { if (u === P.uid) continue; const q = P.peer(u), rc = P.remoteCar ? P.remoteCar(u) : null; if (q && q.x && q.x.dl && P.fresh(q, 6000) && rc && rc.shown) take("f" + u, q.x.dl, rc.x, rc.z); }
    }
    want.sort((a, b) => a.d - b.d); const keep = new Set();
    for (const w of want.slice(0, ctx.gfx && ctx.gfx.tier === "low" ? 2 : MAX)) {
        if (w.d > 70) continue; let P = NET.pups.get(w.k); if (!P) { P = make(w.who); if (!P) continue; NET.pups.set(w.k, P); } keep.add(w.k);
        const o = P.p.obj, k = P.placed ? Math.min(1, dt * 6) : 1, x0 = o.position.x, z0 = o.position.z; o.position.set(x0 + (w.x - x0) * k, 0.02, z0 + (w.z - z0) * k); let e = w.h - o.rotation.y; while (e > Math.PI) e -= 6.2832; while (e < -Math.PI) e += 6.2832; o.rotation.y += P.placed ? e * Math.min(1, dt * 6) : e;
        P.v += ((P.placed ? Math.hypot(o.position.x - x0, o.position.z - z0) / dt : 0) - P.v) * Math.min(1, dt * 6); P.placed = true; P.p.update(dt, { walk: P.v > 0.25 ? Math.min(2, P.v) : 0 });
    }
    for (const [k, P] of NET.pups) if (!keep.has(k)) drop(k, P);
    if ((NET.t -= dt) > 0) return; NET.t = 0.2; const pt = ctx.party; if (!pt || !pt.active || !pt.setX) { NET.sent = ""; return; } const a = wireNow(), s = a ? a.join() : ""; if (s !== NET.sent) { NET.sent = s; try { pt.setX("dl", a); } catch (e) { /* left */ } }
});
on("title", () => { for (const [k, P] of [...NET.pups]) drop(k, P); });
Object.assign(ctx.drlulu, { wireNow, wireOk }); ctx.drlulu.debug.net = NET;
