// features/animals/jobs.js — ③ THE PETS HAVE JOBS (roadmap 89). Her own pet, in the pets' own slot, does it by itself:
//   🐕 a dog runs a thief down (the pickpocket, the moped when she's on foot): the coins come back, no bonus; a new dog sometimes brings his hat
//      instead, and learns. Its nose stops at a door with something behind it (features/secrets) and points at a loose goat.
//   🐈 a cat walks in front of whoever is about to spot her in a house (homes › charm), and sees the mouse out of a shop.
// (What a parrot repeats is parrot.js; the goose is goose.js.) Everything is an `errand` of pets/world.js: friends near her see it run. No coins.
import { Vector3 } from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as A from "../../audio.js";
import { W, worldApi } from "../pets/world.js";
import { makeAnimal } from "../pets/rig.js";
import { current } from "../interiors/engine.js";
import { floater } from "../foot/bubbles.js";
import { JOB, J } from "./jobs-data.js";
import { kindOf, seen, D } from "./doors.js";
import { herSay } from "./mind.js";
import { ST } from "./stray.js";
import { LS } from "./loose.js";

const V3 = new Vector3(), pickOf = a => a[Math.floor(Math.random() * a.length)];
export const JB = { hunted: null, noseT: 4, noseGap: 0, pointed: new Set(), rt: null, charmT: 0, mouse: null, mouseAt: 0, mouseT: -1e9, t: 0, log: [], force: {} };
const note = (ev, o = {}) => { JB.log.push(Object.assign({ ev }, o)); if (JB.log.length > 40) JB.log.shift(); };
on("run:start", () => { JB.mouseT = -1e9; JB.hunted = null; });
const skill = () => (LS.store.dog || (LS.store.dog = { n: 0, got: 0 }));
export const dogOdds = n => Math.min(JOB.dog.best, JOB.dog.odds + JOB.dog.learn * n);
const bark = c => { worldApi.voice("dog"); c.act("speak", 1.1); };

/** Run at something that moves (or doesn't) and do something when it's there. at() → { x, z } | null = it's over. */
export function runAt(at, { v = 9, reach = 1.1, clip = null, max = 9, kind = "run", onHit, after }) {
    let ph = "go", t = 0, tot = 0;
    return { kind, step(dt, her, c, clamp) {
        tot += dt; c.animal.lookAt(null);
        if (ph === "go") {
            const q = at(c); if (!q || tot > max) return false;
            const ex = q.x - c.x, ez = q.z - c.z, el = Math.hypot(ex, ez) || 1; c.goto(q.x + ex / el * 2.4, q.z + ez / el * 2.4, v, dt); if (clamp) clamp(c);      // (through him, not up to him: goto slows down for where it's going)
            const d = Math.hypot(q.x - c.x, q.z - c.z);
            if (clip) { if (c.animal.clip !== clip) c.animal.set(clip); } else c.animal.move(c.v);
            if (d < reach) { ph = "there"; t = 0; if (onHit && onHit(c, q) === false) return false; }
            return true;
        }
        t += dt; return after ? after(dt, t, c, her, clamp) : false;
    } };
}

// ── 🐕 the thief ──
function hunt(c, p) {
    const th = ctx.underworld && ctx.underworld.thief, sn = ctx.heist && ctx.heist.snatcher, who = th && th.phase === "run" ? th.obj : sn && sn.mode === "foot" && sn.phase === "flee" ? sn : null;
    if (!who) { JB.hunted = null; return null; }
    if (JB.hunted === who || worldApi.moodOf(p) < -0.5) return null;      // (once each; a sulking dog lies down and thinks about breakfast)
    if (th ? th.runT < JOB.dog.after || th.called : sn.t < JOB.dog.moped || sn.called) return null;
    JB.hunted = who; const S = skill(), ok = JB.force.dog != null ? JB.force.dog : Math.random() < dogOdds(S.n);
    S.n++; saveSoon(); worldApi.voice("dog"); herSay(pickOf(J.dog.go)); note("hunt", { ok, moped: !th });
    const where = () => { if (th) { const q = ctx.underworld.thief; return q && q.phase === "run" ? q : null; } const q = ctx.heist.snatcher; return q === sn && q.phase === "flee" ? q : null; };
    return runAt(where, { v: JOB.dog.speed, reach: th ? 1.2 : 1.8, kind: "hunt", max: 14,
        onHit(c) {
            c.animal.set("yank", { restart: true, once: true }); A.sfxFoley("whoosh");
            if (!ok) { floater(c.group, pickOf(J.dog.hatHis), "#FFE082", 1.6, 1.7); return true; }
            const back = th ? ctx.underworld.thief && ctx.underworld.thief.tackle("dog") : ctx.heist.animalStops(ctx.pets.active().name);
            if (back) { S.got++; saveSoon(); emit("animals:job", { job: "thief", sp: "dog" }); emit("pets:show", { kind: "trick", pet: p.id, trick: "speak" }); try { ctx.homes.stare(14, 3); } catch (e) { /* nobody out */ } if (ctx.earn && ctx.earn.first) try { ctx.earn.first("animals.thief", "Your dog caught a thief"); } catch (e) { /* earn's own rules */ } }
            note("caught", { back: !!back }); return true;
        },
        after(dt, t, c, her) {
            if (t < 0.55) return true;
            if (ok) { if (t < 2.6) { c.v = 0; c.face(her.x, her.z, dt); c.animal.set("sit"); c.animal.wag(1); return true; } herSay(pickOf(J.dog.got), 3); worldApi.heart(3); return false; }
            // (it comes back with his hat, very pleased)
            const d = c.goto(her.x + Math.sin(her.h) * 1.1, her.z + Math.cos(her.h) * 1.1, 5, dt, 0.3); c.animal.move(c.v); c.animal.wag(1);
            if (d < 0.6 || t > 7) { herSay(pickOf(J.dog.hat), 3.2); c.act("sit", 1.6); return false; }
            return true;
        } });
}
// ── 🐕 the nose ──
function nose(c, her) {
    if (JB.noseGap > 0 || her.speed > 5) return null;
    const N = JOB.nose, goat = ST.comp, gk = ST.key;
    if (goat && !JB.pointed.has(gk)) { const d = Math.hypot(goat.x - c.x, goat.z - c.z); if (d > JOB.scent.from && d < JOB.scent.to) { JB.pointed.add(gk); JB.noseGap = N.gap; return point(c, { x: c.x, z: c.z }, goat, J.dog.goat, "goat"); } }
    const H = ctx.homes, SC = ctx.secrets; if (!H || !H.doors || !SC || !SC.findAt) return null;
    const known = SC.seen(); let best = null, bd = N.r;
    for (const h of H.doors()) { const d = Math.hypot(h.ap.x - c.x, h.ap.z - c.z); if (d >= bd || JB.pointed.has(h.id)) continue; const f = SC.findAt(h.id); if (f && !known[f.key]) { bd = d; best = h; } }
    if (!best) return null;
    JB.pointed.add(best.id); JB.noseGap = N.gap;
    const dx = c.x - best.ap.x, dz = c.z - best.ap.z, l = Math.hypot(dx, dz) || 1;
    return point(c, { x: best.ap.x + dx / l * 1.2, z: best.ap.z + dz / l * 1.2 }, best.ap, J.dog.door, "door");
}
function point(c, at, to, lines, what) {
    let ph = "sniff", t = 0, said = false; c.v = 0; note("nose", { what }); emit("animals:job", { job: "nose", sp: "dog", what });
    return { kind: "point", step(dt, her, c) {
        t += dt; const An = c.animal; An.lookAt(null);
        if (ph === "sniff") {
            c.v = 0; An.set("sniff");
            if (t > 1.3) {      // (a step to the side of the line from her to it: she has to SEE it sit there, not look at the back of her own head)
                ph = "go"; t = 0; bark(c); if (what === "door") { const dx = to.x - her.x, dz = to.z - her.z, l = Math.hypot(dx, dz) || 1, sd = (c.x - her.x) * dz - (c.z - her.z) * dx > 0 ? 1.5 : -1.5; at = { x: at.x + dz / l * sd, z: at.z - dx / l * sd }; }
            }
            return true;
        }
        if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; return true; }
        if (ph === "go") { const d = c.goto(at.x, at.z, 3.6, dt, 0.25); An.move(c.v); if (d < 0.4 || t > 8) { ph = "sit"; t = 0; } return true; }
        c.v = 0; c.face(to.x, to.z, dt, 6); An.set("sit"); An.wag(0.7);
        const near = Math.hypot(her.x - c.x, her.z - c.z) < 6;
        if (!said && t > 0.8) { said = true; bark(c); herSay(pickOf(lines), 3); }
        return t < (near ? JOB.nose.wait : JOB.nose.wait * 0.6) && Math.hypot(her.x - c.x, her.z - c.z) < 24;
    } };
}

// ── 🐈 in a house: "whose cat are you?" ──
function charm(rt, c) {
    if (JB.charmT > 0 || !ctx.homes || !ctx.homes.charm) return null;
    const r = ctx.homes.charm(JOB.cat.charm, pickOf(J.cat.charm)); if (!r) return null;
    JB.charmT = JOB.cat.gap; note("charm", { who: r.kind }); emit("animals:job", { job: "charm", sp: "cat", who: r.kind });
    return runAt(() => r, { v: 4.6, reach: 1.0, kind: "charm", max: 6, onHit: c => { c.act("happy", 1.4); worldApi.voice("cat"); return true; },
        after(dt, t, c) { if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; return true; } c.v = 0; c.face(r.x, r.z, dt); c.animal.set("sit"); if (t > 2.6 && !JB.said) { JB.said = true; rt.bubble(pickOf(J.cat.lulu), rt.lulu.obj, 2.2); } return t < 4.5; } });
}
// ── 🐈 in a shop: the mouse is seen out ──
function mouse(rt, c, clampAny) {
    const m = makeAnimal("mouse", { scale: 2.6 }), g = m.group, door = rt.spots && rt.spots.door, b = rt.bounds, her = rt.lulu.obj.position;
    let a0 = Math.random() * 6.28, q = null; for (let i = 0; i < 8 && !q; i++) { const p = { x: her.x + Math.sin(a0 + i) * 3, z: her.z + Math.cos(a0 + i) * 3 }; if (!b || (p.x > b.x0 + 0.4 && p.x < b.x1 - 0.4 && p.z > b.z0 + 0.4 && p.z < b.z1 - 0.4)) q = p; }
    q = q || { x: her.x + 1, z: her.z + 1 }; clampAny(q);
    rt.set.add(g); g.scale.setScalar(m.scale || 2.6); g.position.set(q.x, 0, q.z);
    let t = 0, h = a0, turn = 0, said = false, out = 0;
    JB.mouse = { x: q.x, z: q.z, group: g }; note("mouse"); worldApi.voice("cat");
    const who = D.by && D.by.p.obj.visible && seen(D.by.p.obj) ? D.by.p.obj : null, say = (lines, s) => { const r = who || ((rt.people || []).find(p => p.p && p.p.obj.visible && seen(p.p.obj)) || { p: {} }).p.obj; if (r) rt.bubble(pickOf(lines), r, s); };
    const stop = () => { g.removeFromParent(); m.dispose(); JB.mouse = null; };
    return { kind: "mouse", step(dt, _her, c, clamp) {
        t += dt; if (!said && t > 0.5) { said = true; say(J.cat.mouse, 2.4); }
        // it runs from the cat, in zigzags, and in the end for the door
        const away = Math.atan2(q.x - c.x, q.z - c.z), home = door && t > JOB.cat.chase * 0.5; let want = away + Math.sin(t * 5) * 0.8;
        if (home) want = Math.atan2(door.x - q.x, door.z - q.z) + Math.sin(t * 9) * 0.35;
        h += Math.atan2(Math.sin(want + turn - h), Math.cos(want + turn - h)) * Math.min(1, dt * 9); turn *= 1 - Math.min(1, dt * 2);
        const v = 3.1, nx = q.x + Math.sin(h) * v * dt, nz = q.z + Math.cos(h) * v * dt, w = { x: nx, z: nz }; clampAny(w);
        if (Math.hypot(w.x - nx, w.z - nz) > 0.005) turn += 1.4;      // (a wall: round it)
        q.x = w.x; q.z = w.z; g.position.set(q.x, 0, q.z); g.rotation.y = h; m.move(v); m.update(dt); JB.mouse.x = q.x; JB.mouse.z = q.z;
        c.goto(q.x, q.z, 3.3, dt, 0.55); if (clamp) clamp(c); c.animal.move(c.v); c.animal.lookAt(null);
        { const dx = c.x - q.x, dz = c.z - q.z, l = Math.hypot(dx, dz) || 1; if (l < 0.5) { c.x = q.x + dx / l * 0.5; c.z = q.z + dz / l * 0.5; c.v *= 0.5; } }      // (never on top of it: she is seeing it out, not eating it)
        if ((home && Math.hypot(door.x - q.x, door.z - q.z) < 0.9) || t > JOB.cat.chase) {
            stop(); A.sfxFoley("squeak"); c.act("sit", 2); JB.mouseT = ctx.time || 0; const food = D.kind === "food";
            setTimeout(() => { if (current() === rt) say(food ? J.cat.done : J.cat.shop, 3.2); }, 900);
            if (food && ctx.perks && ctx.perks.give) try { ctx.perks.give("fed", { from: "a rugelach for the cat's manager" }); } catch (e) { /* perks are off */ }
            emit("animals:job", { job: "mouse", sp: "cat", room: D.id }); if (ctx.react && ctx.react.did) try { ctx.react.did("catMouse", { generous: 1 }, [], "block"); } catch (e) { /* react is off */ }
            return false;
        }
        return true;
    }, stop };
}

/** What her own pet does by itself (pets/world.js › W.mind asks every frame it has nothing on; rt = the room she's in | null). */
export function petMind(dt, her, c, p, rt) {
    if (p.sp === "dog" && !rt) {
        const e = hunt(c, p); if (e) return e;
        if (JB.noseGap > 0) JB.noseGap -= dt; if ((JB.noseT -= dt) <= 0 && !(ctx.engaged && ctx.engaged())) { JB.noseT = JOB.nose.every; return nose(c, her); }
    }
    if (p.sp === "cat" && rt) {
        if (JB.rt !== rt) { JB.rt = rt; JB.charmT = 0; JB.said = false; const k = kindOf(rt.def ? rt.def.id : "")[0], shop = k === "food" || k === "shop"; JB.mouseAt = shop && (JB.force.mouse || ((ctx.time || 0) - JB.mouseT > JOB.cat.micGap && Math.random() < JOB.cat.mice)) ? 11 : 0; }
        if (JB.charmT > 0) JB.charmT -= dt;
        if (rt.data && rt.data.V) return charm(rt, c);
        if (JB.mouseAt > 0 && !ctx.dialogOpen && (JB.mouseAt -= dt) <= 0) { JB.mouseAt = 0; return mouse(rt, c, q => { V3.set(q.x, 0, q.z); try { rt.collide(V3, 0.12); } catch (e) { /* no walls */ } q.x = V3.x; q.z = V3.z; }); }
    }
    return null;
}
