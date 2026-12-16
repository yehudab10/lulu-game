// features/parking/friends.js — 👯 FRIENDS AT THE COURSE (ci/parkinglot2, the Parking Challenge's stage 2).
//
// With friends in her world (a group's 🌍 Free Roam — features/party › lightRoam) the course is open to everyone, ONE AT
// A TIME, and it's a little contest. Client only: nothing new on the relay, no coins move between players (each run
// pays its own player, as alone).
//   • MINE, on my party update (d.x.pk, ~30 bytes): [course key, level, stars, lives, my best level today, on the course 1|0]
//     while I'm in a run; [ "", 0, 0, 0, best, 0 ] once I have a best today; nothing otherwise.
//   • TAKE TURNS: a friend mid-run on a course that stands on my screen → its START box doesn't start mine ("Shira's turn
//     — wait for her"), the attendant calls out her level as it changes.
//   • WATCHING: her level's two parked cars round the bay are drawn on my course (scenery: no collisions — her car is her
//     ride on my screen already, the party draws it while she parks). Strangers near her see the same two cars as
//     `ctx.mp.showMine` puppets ("park_car").
//   • BEST SCORE: the group's best level today (mine + every friend's d.x.pk) — on my chip while I park and on the
//     attendant's board at the end of my run (index.js reads bestLine()).
// Service: ctx.parking.friends = { mine(), turnAt(c), bestLine(), debug }
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { models, cloneWithColors } from "../../models.js";
import * as LOT from "./lot.js";
import * as CO from "./course.js";

const F = store("parkingFriends", { d: "", best: 0 });
const FR = { sent: "", fake: null, ghosts: new Map(), lastLvl: new Map(), run: null };
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function myBest() { if (F.d !== dayKey()) { F.d = dayKey(); F.best = 0; } return F.best; }
const party = () => !!(ctx.party && ctx.party.active);
/** A course's key, the same on every screen: a town lot's "<town>:<x>:<z>", a rest area's "rest:<s>". */
export const courseKey = c => (c ? c.key || `rest:${Math.round(c.s)}` : "");

/** Index.js tells me about my run (S) each frame it's on. */
export function setRun(S) { FR.run = S && S.active && S.c ? { key: courseKey(S.c), level: S.level, stars: S.chStars, lives: S.lives } : null; }
on("parking:result", e => { if (e && e.ok && e.level) { myBest(); if (e.level > F.best) { F.best = e.level; saveSoon(); } } });
/** What I publish (d.x.pk). */
export function mine() {
    const b = myBest(), r = FR.run;
    if (r) return [r.key, r.level | 0, r.stars | 0, r.lives | 0, b, 1];
    return b ? ["", 0, 0, 0, b, 0] : null;
}
/** My friends' pk rows: [{ uid, name, pk }]. */
function peers() {
    const out = [];
    if (FR.fake) out.push(FR.fake);
    if (!party()) return out;
    let me = null;
    try { me = ctx.party.uid; } catch (e) { /* */ }
    for (const uid of ctx.party.members()) {
        if (uid === me) continue;
        const p = ctx.party.peer(uid), pk = p && p.x && Array.isArray(p.x.pk) ? p.x.pk : null;
        if (!pk || pk.length < 6 || !ctx.party.fresh(p, 6000)) continue;
        let name = "A friend";
        try { name = ctx.party.displayName(uid) || name; } catch (e) { /* */ }
        out.push({ uid, name, pk });
    }
    return out;
}
const running = q => q.pk[5] === 1 && typeof q.pk[0] === "string" && q.pk[0].length > 0 && q.pk[0].length < 40;
/** A friend mid-run on course c → their name (it's their turn), else null. */
export function turnAt(c) { const k = courseKey(c); const q = k && peers().find(q => running(q) && q.pk[0] === k); return q ? q.name : null; }
/** "🏆 Best today: Shira — level 6" over me + my friends (null when nobody has one). */
export function bestLine() {
    const rows = peers().map(q => ({ name: q.name, best: q.pk[4] | 0 }));
    if (party() || rows.length) rows.push({ name: "you", best: myBest() });
    const top = rows.filter(r => r.best > 0).sort((a, b) => b.best - a.best)[0];
    return top && rows.length > 1 ? `🏆 Best today: ${top.name} — level ${top.best}` : null;
}

// ── a friend's level, drawn on my course (her two cars round the bay) ──
function ghostFor(q, c) {
    const lvl = Math.max(1, Math.min(10, q.pk[1] | 0)), g0 = FR.ghosts.get(q.uid);
    if (g0 && g0.c === c && g0.level === lvl) return;
    dropGhost(q.uid);
    if (!models.sedan) return;
    const cfg = LOT.levelConfig(lvl), lay = LOT.challengeLayout(cfg.spotWidth), G = new THREE.Group();
    G.name = "ParkingFriendLevel";
    for (const pc of lay.cars.filter(x => !x.deco)) {
        const obj = cloneWithColors(models.sedan, { Paint: pc.color });
        obj.position.set(LOT.lotX(pc.x), 0, LOT.lotZ(pc.y)); obj.rotation.y = LOT.rotToH(pc.rot || 0);
        G.add(obj);
    }
    G.position.set(c.O.x, 0, c.O.z); G.rotation.y = c.phi;
    ctx.scene.add(G);
    FR.ghosts.set(q.uid, { c, level: lvl, G });
}
function dropGhost(uid) { const g = FR.ghosts.get(uid); if (g) { g.G.removeFromParent(); FR.ghosts.delete(uid); } }
let tickT = 0;
hook("hud", dt => {
    if ((tickT -= dt) > 0) return;
    tickT = 0.25;
    // mine
    if (party()) {
        const m = mine(), k = m ? JSON.stringify(m) : "";
        if (k !== FR.sent) { FR.sent = k; try { ctx.party.setX("pk", m); } catch (e) { /* not connected */ } }
    } else FR.sent = "";
    // theirs
    const live = CO.liveCourses(), seen = new Set(), me = ctx.car && ctx.car.pos;
    for (const q of peers()) {
        if (!running(q)) { FR.lastLvl.delete(q.uid); continue; }
        const c = live.find(c => courseKey(c) === q.pk[0]);
        if (!c || (FR.run && FR.run.key === q.pk[0])) continue;
        seen.add(q.uid);
        ghostFor(q, c);
        // the attendant calls her level out when it changes (only heard near the course)
        const lv = q.pk[1] | 0;
        if (FR.lastLvl.get(q.uid) !== lv) {
            FR.lastLvl.set(q.uid, lv);
            const at = CO.attendantPoint(c);
            if (c.person && me && Math.hypot(at.x - me.x, at.z - me.z) < 70 && ctx.foot && ctx.foot.say)
                ctx.foot.say(c.person.obj, `${q.name}'s on level ${lv}! ${"★".repeat(Math.min(3, q.pk[2] | 0))} Everybody watch.`, 2.8);
        }
    }
    for (const uid of [...FR.ghosts.keys()]) if (!seen.has(uid)) dropGhost(uid);
});
on("run:start", () => { for (const uid of [...FR.ghosts.keys()]) dropGhost(uid); FR.lastLvl.clear(); });
// strangers near her see her level's two cars as puppets (golden rule 11 (b))
on("boot", () => { try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("park_car", { model: "sedan", colors: { Paint: "#2196F3" },
    source: () => { const S = ctx.parking && ctx.parking._debug, L = S && S.active && S.L, c = S && S.c; if (!L || !c) return null;
        return L.parked.filter(p => !p.deco).slice(0, 2).map(p => { const w = CO.toWorld(c, p.obj.position.x, p.obj.position.z, {}); return { x: w.x, z: w.z, h: CO.hWorld(c, p.obj.rotation.y) }; }); } }); } catch (e) { /* offline */ } });

export const friends = { mine, turnAt, bestLine, courseKey,
    debug: { FR, F, peers, ghostCars: () => [...FR.ghosts.values()].reduce((n, g) => n + g.G.children.length, 0),
        /** A pretend friend { uid, name, pk } (null = gone) — tests. */
        fake(q) { FR.fake = q || null; tickT = 0; return true; } } };
