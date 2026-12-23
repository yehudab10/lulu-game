// features/bigshot/friends.js — 👯 in a 🎉 group: a friend's people, on MY screen (golden rule 11 b). OUT: `d.x.bs` = one letter per man who walks with me
// ("bl", ≤ 5 characters on the snapshot I already send: 0 messages). IN: the nearest friend on foot gets their men, standing where mine would stand
// beside me (this screen works it out: no positions are sent). Strangers see the nearest three through ctx.mp.showMine (car.js).
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { PEOPLE, ORDER } from "./data.js";
import { live } from "./state.js";
import { C } from "./crew.js";

const LETTER = { berish: "b", lemel: "l", feitel: "f", nobody: "n" }, WHO = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k]));
export const F = { uid: null, men: new Map(), last: "", t: 0 };
const party = () => !!(ctx.party && ctx.party.active);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** The letters → ids; anything that isn't one of the four is nobody. */
export const read = s => (typeof s === "string" && /^[blfn]{1,4}$/.test(s) ? [...new Set(s)].map(c => WHO[c]) : []);
export const mine = () => (C.rt || !live() ? "" : ORDER.filter(id => C.figs.has(id)).map(id => LETTER[id]).join(""));
function clear() { for (const m of F.men.values()) m.p.obj.removeFromParent(); F.men.clear(); F.uid = null; }
function nearest() {
    let best = null, bd = 60 * 60; const cam = ctx.camera.position; let L = []; try { L = ctx.party.members() || []; } catch (e) { L = []; }
    for (const m of L) {
        const uid = m && (m.uid || m.id || m), pr = uid && ctx.party.peer(uid), ids = pr && pr.x ? read(pr.x.bs) : []; if (!ids.length) continue;
        const rc = ctx.party.remoteCar(uid); if (!rc || !rc.shown || !rc.foot || !rc.walker) continue;
        const d = (rc.x - cam.x) ** 2 + (rc.z - cam.z) ** 2; if (d < bd) { bd = d; best = { uid, ids, x: rc.x, z: rc.z, h: rc.walker.obj.rotation.y }; }
    }
    return best;
}
export function tick(dt) {
    if (!party() || !live()) { if (F.men.size) clear(); if (F.last) F.last = ""; return; }
    const w = mine(); if (w !== F.last) { F.last = w; try { ctx.party.setX("bs", w || null); } catch (e) { /* not in a group any more */ } }
    const B = ctx.state === "interior" ? null : nearest(); if (!B) { if (F.men.size) clear(); return; }
    if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => null); return; }
    if (F.uid !== B.uid) clear(); F.uid = B.uid;
    for (const id of [...F.men.keys()]) if (!B.ids.includes(id)) { F.men.get(id).p.obj.removeFromParent(); F.men.delete(id); }
    for (const id of B.ids) {
        const K = PEOPLE[id], tx = B.x + Math.sin(B.h) * K.ahead - Math.cos(B.h) * K.side, tz = B.z + Math.cos(B.h) * K.ahead + Math.sin(B.h) * K.side;
        let m = F.men.get(id); if (!m) { const p = spawnPerson(K.look.key, { colors: K.look.colors, scale: K.look.scale }); m = { p, x: tx, z: tz, h: B.h, v: 0 }; F.men.set(id, m); ctx.scene.add(p.obj); }
        const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz); if (d > 14) { m.x = tx; m.z = tz; }
        else if (d > 0.35 || m.v > 0.2) { const v = Math.min(7.5, d * 2.6); m.v = v; m.x += dx / (d || 1) * v * dt; m.z += dz / (d || 1) * v * dt; m.h += wrap((v > 0.4 ? Math.atan2(dx, dz) : B.h) - m.h) * Math.min(1, dt * 8); } else m.v = 0;
        m.p.obj.position.set(m.x, 0, m.z); m.p.obj.rotation.y = m.h; m.p.update(dt, { walk: m.v > 0.2 ? m.v : 0 });
    }
}
hook("tick", dt => { if (!ctx.paused && (party() || F.men.size)) tick(dt); });
for (const e of ["title", "run:start"]) on(e, clear);
