// features/pets/world.js — 🐾 THE PET IN THE WORLD: the one that comes along is really there.
//   ON FOOT   it follows with character (companion.js), sits when she stops; ✋ on it = pet it / throw the ball / a trick / feed
//   THE CAR   it is simply in the car when she is (the passenger seat, or the back when someone has shotgun); a dog's ears
//             flap with the speed. It can't be left behind: there is no "outside the car" for it while she drives.
//   A PARROT  rides her shoulder
//   THE WORLD NOTICES in lines people say (data.js › LINES): a kid asks to pet it, a neighbour makes room, street dogs greet.
// Rooms + home are rooms.js; what other players see is net.js. Everything here is HER screen only and costs ≤ 3 draws.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { choose } from "../../core/dialog.js";
import { floater } from "../foot/bubbles.js";
import { sfxFoley, sfxPop } from "../../audio.js";
import { C as CROWD, sayPick } from "../homes/crowd.js";
import { TUNE, ITEMS, WORLD, LINES, VOICE, FIRSTS, SPECIES, BALL_R } from "./data.js";
import { Companion, STATE } from "./companion.js";
import { makeBall } from "./props.js";
import { useAt } from "../useit/index.js";
import { live, S, wearDefs, along } from "./index.js";
import * as R from "./rules.js";
import { G, look, settle, reach, path, clearRun, groundDebug } from "./ground.js";

export const W = {
    comp: null, petId: "", wearKey: "", where: "", ball: null, fetch: null, near: false, menu: false,
    t: 0, kidT: 30, crossT: 80, greetT: 10, parrotT: 40, greet: 0, log: [], seat: "", room: null, hold: null, trickT: -99, lastTrick: "",
    errand: null, mind: null, street: null, guestMenu: null,      // (features/animals: what a guest is up to — { step(dt, her, c, clamp) → still at it } · its brain · the street's answer · its ✋)
};
const note = (ev, o = {}) => { W.log.push(Object.assign({ ev, t: +W.t.toFixed(1) }, o)); if (W.log.length > 50) W.log.shift(); };
const pickOf = a => a[Math.floor(Math.random() * a.length)];
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
const activeRaw = along;
const nameOf = p => R.petName(p);
const moodOf = p => (p.mood < TUNE.sulk ? -0.8 : p.mood >= TUNE.happy ? 0.7 : 0.1);
const driving = () => { const st = ctx.states[ctx.state]; return !!(st && st.driving) && !(ctx.foot && ctx.foot.active); };
const walking = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos && ctx.state === "footRun" && ctx.foot.obj);
/** Her on foot, as the companion wants her. */
export function herNow() {
    const p = ctx.foot.pos, v = ctx.foot.vel, f = ctx.foot.facing;
    return { x: p.x, z: p.z, y: ctx.foot.height || 0, h: f == null ? 0 : f, speed: v ? Math.hypot(v.x, v.z) : 0 };
}

// ── the body: built when it is first needed, rebuilt when who comes along (or what it wears) changes ──
function ensure() {
    const p = activeRaw();
    if (!p) { drop(); return null; }
    const wk = JSON.stringify(p.wear || {});
    if (W.comp && W.petId === p.id && W.comp.look === p.look) { if (wk !== W.wearKey) { W.comp.dress(wearDefs(p.wear)); W.wearKey = wk; } return p; }
    drop();
    W.comp = new Companion(p, { wear: wearDefs(p.wear) });
    W.petId = p.id; W.wearKey = wk; W.where = "";
    W.comp.setMood(moodOf(p));
    note("body", { sp: p.sp });
    return p;
}
/** Whatever a guest was up to, it stops (a door, the car, she's gone): down off the car, nothing in its mouth. */
export function endErrand() { const e = W.errand; W.errand = null; if (e && e.stop) e.stop(W.comp); if (W.comp) { W.comp.y = (W.where === "foot" && W.comp.gy) || 0; W.comp.up = null; } }
export function drop() {
    if (W.ball) { W.ball.dispose(); W.ball = null; } W.fetch = null; endErrand();
    if (W.comp) { W.comp.dispose(); W.comp = null; }
    W.petId = ""; W.where = ""; W.near = false;
}
function park(parent, where) {
    const g = W.comp.group;
    if (g.parent !== parent) { parent.add(g); }
    if (W.where !== where) { W.where = where; W.comp.placed = false; note("where", { where }); }
}

// ── the car: the passenger seat (the back seat when somebody rides shotgun) ──
const SEAT = { front: [-0.52, 0.6, -0.3], back: [-0.5, 0.62, -1.1] };      // (hard against the door: its head is over the side, in the wind)
function inCar(dt, p) {
    const car = ctx.car, c = W.comp;
    if (!car || !car.tilt) return hide();
    if (W.errand) endErrand();
    c.walkOn(null, false, 0);
    park(car.tilt, "car");
    const taken = !!(car.attached && car.attached.passenger) || !!(ctx.party && ctx.party.active && ctx.openworld && ctx.openworld.seats && ctx.openworld.seats(ctx.party.uid).riders.length), s = taken ? SEAT.back : SEAT.front;
    W.seat = taken ? "back" : "front";
    const g = c.group, k = seatScale(c);
    g.visible = !!(car.model && car.model.visible);
    g.position.set(s[0], seatY(c, s[1]), s[2]); g.rotation.set(0, c.shoulder ? 0 : -0.35, 0);
    g.scale.setScalar(c.animal.scale * k);
    if (c.animal.blob) c.animal.blob.visible = false;
    const sp = Math.abs(car.vF || 0);
    if (!(c.chewT > 0)) c.animal.set(c.animal.clips.ride ? "ride" : "idle");
    c.animal.flap(Math.max(0, Math.min(1, (sp - 3) / 14)));
    c.animal.mood(Math.max(c.mood, sp > 3 ? 1 : 0.3));      // (the wind: mouth open, tongue out)
    c.animal.wag(sp > 2 ? 0.5 : 0.2);
    c.animal.lookAt(null);
    c.state = "car"; c.animal.update(dt);
}
/** A big dog folds itself into a small car; a small pet sits up high enough to see out (cartoon logic: on the armrest). */
export const seatScale = c => { const head = ((c.animal.dim.hc && c.animal.dim.hc[1]) || 0.3) * c.animal.scale; return head > 0.62 ? 0.62 / head : 1; };      // (a big dog folds itself into a small car)
export function seatY(c, base) { const head = ((c.animal.dim.hc && c.animal.dim.hc[1]) || 0.3) * c.animal.scale * seatScale(c); return Math.max(base, 1.62 - head); }      // (its head clears the door and the headrest)
function hide() { if (W.comp) { W.comp.group.visible = false; W.comp.walkOn(null, false, 0); } W.near = false; }

// ── on foot ──
const FAR = 60;          // m: no errand takes it this far from her
const OUT = { clamp: settle, reach, path, wait: null };
function onFoot(dt, p) {
    const c = W.comp, her = herNow();
    const g = c.group;
    g.visible = true; g.scale.setScalar(c.animal.scale); c.animal.flap(0); c.animal.mood(c.mood);
    if (c.animal.blob) c.animal.blob.visible = true;
    if (c.shoulder) {                                                            // a parrot: on her shoulder, facing where she faces
        const fig = ctx.foot.obj;
        park(fig, "shoulder");
        g.position.set(-0.42, 1.36, 0.0); g.rotation.set(0, 0.25, 0);
        g.scale.setScalar(c.animal.scale * 1.2 / (fig.scale.x || 1));      // (a big parrot, out on her shoulder: it reads from behind, clear of her hair)
        c.animal.lookAt(Math.sin(W.t * 0.7) > 0.3 ? _w.set(her.x - Math.sin(her.h) * 3, 1.5, her.z - Math.cos(her.h) * 3) : null);      // (it looks back over her shoulder now and then)
        if (c.animal.blob) c.animal.blob.visible = false;
        if (!c.busy) c.animal.set(her.speed > 4.5 ? "flap" : "perch", her.speed > 4.5 ? { once: true, then: "perch" } : {});
        else { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; }
        c.animal.update(dt); c.x = her.x; c.z = her.z; c.h = her.h;
        W.near = true;
        return;
    }
    if (g.parent !== ctx.scene) { g.rotation.set(0, 0, 0); }
    park(ctx.scene, "foot");
    const at = ctx.foot.petAt;                                                   // (she's at a ship's wheel, out at sea: it sits by her there)
    if (at) { c.x = at.x; c.y = at.y; c.z = at.z; c.h = at.h; c.v = 0; c.fresh = true; c.state = "sit"; c.animal.set(c.animal.clips.sit ? "sit" : "idle"); c.animal.wag(0.3); c.animal.lookAt(null); c.finish(dt); c.walkOn(null, false, dt); W.near = false; return; }
    // (she's been set down somewhere else in the middle of its errand — out of a bus, back from being stuck: it's at her side again. It saw the errand through half a
    //  mile off, and "stay here and guard" posted the goose there. One that's on its way home walks on)
    if (W.errand && W.errand.kind !== "leave" && Math.hypot(c.x - her.x, c.z - her.z) > FAR) { endErrand(); c.placed = false; }
    look(her, dt); her.y = G.hy;
    if (W.mind && !W.fetch && !W.errand && !c.busy) W.mind(dt, her, c, p, null);
    if (W.fetch) fetchStep(dt, her, p);
    else if (W.errand) { const high = W.errand.kind === "climb"; if (!W.errand.step(dt, her, c, null)) W.errand = null; c.finish(dt, high ? null : OUT); if (high) c.fresh = true; }
    else { OUT.wait = W.hold; c.follow(her, dt, OUT); }
    { const L = ctx.foot.obj && ctx.foot.obj.userData.person; c.walkOn(L, !W.fetch && !W.hold && !c.busy && ctx.foot.phase === "walk", dt); }
    W.near = Math.hypot(c.x - her.x, c.z - her.z) < 2.4 && Math.abs(c.y - her.y) < 1.2;
}

// ── ✋ : pet it · throw the ball · a trick · feed ──
const heart = (n = 3) => { const c = W.comp; if (!c) return; c.group.getWorldPosition(_v); if (ctx.car && ctx.car.fx) for (let i = 0; i < n; i++) ctx.car.fx.emit(_v.x + (Math.random() - 0.5) * 0.3, _v.y + 0.5, _v.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4, 0.9 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4, 0.14, 0.9, [1, 0.36, 0.55]); };
const voice = sp => { const v = VOICE[sp]; if (v) { try { sfxFoley(v); } catch (e) { /* muted */ } } };
function doPet(p) {
    const c = W.comp, sulk = R.feeling(p) === "sulk";
    ctx.pets.petted(p.id);
    c.setMood(moodOf(p));
    c.act("happy", 1.4);
    // (she goes down to it and strokes it — it was hearts over a girl standing stiffly beside her dog)
    if (!c.shoulder && ctx.foot && ctx.foot.active && ctx.foot.phase === "walk") {
        const P = ctx.foot.pos, dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, 0.72);
        try { useAt({ x: c.x + dx / d * r, z: c.z + dz / d * r, px: c.x, pz: c.z }, { g: "stroke", at: 0.1, dur: 1.65, free: true, low: 1 }); } catch (e) { /* the pat still counts */ }
    }
    heart(sulk ? 1 : 4); try { sfxPop(0.5); } catch (e) { /* muted */ }
    floater(c.group, sulk ? pickOf(LINES.sulk) : "♥", "#FF6B9A", 1.2, c.shoulder ? 0.4 : 0.9);
    if (!sulk && Math.random() < 0.5) voice(p.sp);
    emit("stat", { id: "petPats", n: 1 });
    emit("pets:show", { kind: "pet", pet: p.id });
    note("pet");
}
function doTrick(p, t) {
    const c = W.comp, r = ctx.pets.trick(p.id, t.id), knows = r.ok && (r.knows || r.learnt);
    if (!c.shoulder && ctx.foot && ctx.foot.facing != null) c.h = ctx.foot.facing + Math.PI / 2 * (c.side || 1);      // (SIDE-ON to the camera behind her: the paw / the roll is seen, not hidden by its own body)
    if (knows) { c.act(t.anim, null); if (t.id === "speak") { voice(p.sp); setTimeout(() => voice(p.sp), 480); } heart(2); emit("pets:show", { kind: "trick", pet: p.id, trick: t.id }); }
    else if (r.sulk) { c.act("sit", 1.2); floater(c.group, pickOf(LINES.sulk), "#B0BEC5", 1.4, 0.9); }
    else { c.act(Math.random() < 0.5 ? "sit" : "speak", 1.3); floater(c.group, r.wait ? "…!" : "?", "#FFE082", 1.3, 0.9); }      // (practising: it tries)
    W.trickT = W.t; W.lastTrick = knows ? t.id : "";
    note("trick", { id: t.id, knows: !!knows, learnt: r.learnt || "" });
    return r;
}
function doFeed(p) {
    const r = ctx.pets.feed(p.id);
    if (r.ok) { W.comp.setMood(moodOf(p)); W.comp.act("eat", 2.2); heart(2); emit("pets:show", { kind: "eat", pet: p.id }); }
    note("feed", { ok: !!r.ok });
    return r;
}
function throwBall(p) {
    const c = W.comp, her = herNow();
    if (!W.ball) W.ball = makeBall(BALL_R);      // (cartoon-big: it has to read from the walking camera)
    ctx.scene.add(W.ball.group);
    const fx = Math.sin(her.h), fz = Math.cos(her.h);
    const run = clearRun(fx, fz, WORLD.fetchDist), far = Math.max(0.6, run.d);      // (on a deck it lands on the deck)
    W.fetch = { phase: "fly", t: 0, x0: her.x + fx * 0.4, z0: her.z + fz * 0.4, x1: her.x + fx * far, z1: her.z + fz * far, y0: G.hy, y1: run.y, bx: her.x, bz: her.z, by: 1.2 };
    if (ctx.foot.person && ctx.foot.person.act) { try { ctx.foot.person.act("toss"); } catch (e) { /* no such gesture */ } }
    if (ctx.foot.pose) ctx.foot.pose(13, { secs: 0.8 });
    emit("pets:show", { kind: "fetch", pet: p.id });
    note("throw");
}
function fetchStep(dt, her, p) {
    const F = W.fetch, c = W.comp, A = c.animal, b = W.ball.group;
    F.t += dt;
    if (F.phase === "fly") {
        const k = Math.min(1, F.t / 1.15);
        F.bx = F.x0 + (F.x1 - F.x0) * k; F.bz = F.z0 + (F.z1 - F.z0) * k; F.by = F.y0 + (F.y1 - F.y0) * k + BALL_R + 1.2 * (1 - k) + Math.sin(k * Math.PI) * 1.0;      // (a low lob: a higher arc left the top of a sideways phone)
        b.position.set(F.bx, F.by, F.bz); b.rotation.x += dt * 9;
        if (F.t > 0.25) { c.goto(F.x1, F.z1, 8.5, dt, 0.2); A.set("run"); A.rate = 2.2; A.lookAt(null); A.wag(0.6); }
        else { A.lookAt(_w.set(F.bx, F.by, F.bz)); A.set("idle"); }
        if (k >= 1) { F.phase = "chase"; b.position.y = F.y1 + BALL_R; }
    } else if (F.phase === "chase") {
        const d = c.goto(F.x1, F.z1, 8.5, dt, 0.2); A.set(c.v > 0.3 ? "run" : "sniff"); A.rate = 2.2;
        if (d < 0.3) { F.phase = "back"; const jaw = A.bone("jaw") || A.bone("head"); jaw.add(b); b.position.set(0, 0.0, 0.1); b.scale.setScalar(0.62 / A.scale); /* (in its mouth the ball is a mouthful, not a beach ball) */ voice(p.sp); }
    } else if (F.phase === "back") {
        const tx = her.x + Math.sin(her.h) * 1.2 + Math.cos(her.h) * 1.1, tz = her.z + Math.cos(her.h) * 1.2 - Math.sin(her.h) * 1.1, d = c.goto(tx, tz, 4.2, dt, 0.2);      // (a proud trot back, not a sprint: she gets to watch)
        A.move(c.v); A.wag(1);
        if (d < 0.3 || F.t > 12) { F.phase = "drop"; F.t = 0; ctx.scene.add(b); b.scale.setScalar(1); b.position.set(c.x + Math.sin(c.h) * 0.5, c.y + BALL_R, c.z + Math.cos(c.h) * 0.5); c.state = "sit"; A.set("sit"); }
    } else {
        c.face(her.x, her.z, dt); A.lookAt(_w.set(her.x, her.y + 1.3, her.z)); A.wag(1);
        if (F.t > 1.6) {
            W.ball.group.removeFromParent(); W.fetch = null;
            ctx.pets.played(p.id); c.setMood(moodOf(p)); heart(3);
            emit("stat", { id: "petFetches", n: 1 });
            if (ctx.earn && ctx.earn.first) ctx.earn.first("pets.fetch", FIRSTS.fetch);
            note("fetched");
        }
    }
    settle(c); A.update(dt); c.sync();
}
async function menu() {
    const p = activeRaw(), c = W.comp;
    if (!p || !c || W.menu || W.fetch) return;
    if (p.guest && W.guestMenu) { W.menu = true; try { await W.guestMenu(p, c); } finally { W.menu = false; } return; }
    const opts = [{ k: "pet", label: "🤚 Pet" }];
    if (!c.shoulder && S.own.some(id => ITEMS[id].kind === "toy" && ITEMS[id].for.includes(p.sp)) && SPECIES[p.sp].comes === "heel" && p.sp === "dog") opts.push({ k: "ball", label: "🎾 Throw the ball" });
    const tr = ctx.pets.tricks(p.id), knows = tr.filter(t => t.knows), learning = tr.find(t => t.learning);
    for (const t of knows.slice(-2)) opts.push({ k: "trick", t, label: `⭐ ${t.name}` });
    if (learning) opts.push({ k: "trick", t: learning, label: `🎓 Teach: ${learning.name}` });
    if (R.foodFor(S, p) && p.mood < TUNE.moodMax - 4 && opts.length < 4) opts.push({ k: "feed", label: "🍖 Feed" });
    if (opts.length === 1) return doPet(p);
    W.menu = true;
    let i = -1;
    try { i = await choose(nameOf(p), R.feeling(p) === "sulk" ? "…" : R.feeling(p) === "happy" ? "!!" : "?", opts.slice(0, 4).map(o => o.label), { emoji: "🐾", portrait: false }); } finally { W.menu = false; }
    const o = opts[i];
    if (!o || !W.comp || activeRaw() !== p) return;
    if (o.k === "pet") doPet(p); else if (o.k === "ball") throwBall(p); else if (o.k === "trick") doTrick(p, o.t); else if (o.k === "feed") doFeed(p);
}
const spot = {
    r: 2.1, short: "PET",
    pos() { const c = W.comp; if (!c || !live() || !walking() || !W.near || W.menu || W.fetch || W.where === "car") return null; if (c.shoulder) { const p = ctx.foot.pos; return ctx.foot.vel && Math.hypot(ctx.foot.vel.x, ctx.foot.vel.z) < 0.3 && W.still > 1.2 ? { x: p.x, z: p.z } : null; } return { x: c.x, z: c.z }; },
    label() { const p = activeRaw(); return p ? `🐾 PET ${nameOf(p).toUpperCase()}` : null; },
    act() { menu(); },
    ambient: true,       // (she trots along everywhere: the ✋ is hers only when no door, person or thing is in reach. At the precinct's steps it said PET KNISH)
};
if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); else on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });       // (this module loads after boot)

// ── the world notices (lines people say; each rare; nothing in a room, nothing while she's busy) ──
function sayAt(x, y, z, text, secs = 2.4, cls = "") { if (ctx.foot && ctx.foot.say) ctx.foot.say(new THREE.Vector3(x, y, z), text, secs, { cls }); }
function notices(dt, p) {
    const c = W.comp;
    if (!c || !walking() || W.fetch || W.menu || (ctx.engaged && ctx.engaged())) return;
    W.kidT -= dt; W.crossT -= dt; W.greetT -= dt; W.parrotT -= dt;
    if (c.shoulder && W.parrotT <= 0) {
        W.parrotT = WORLD.parrotGap * (0.7 + Math.random() * 0.6);
        c.act("speak", 1.6); voice("parrot");
        if (ctx.foot.say) ctx.foot.say(c.group, pickOf(LINES.parrot), 2.2, {});
        emit("pets:show", { kind: "trick", pet: p.id, trick: "speak" }); note("parrot");
    }
    if (!CROWD.on || !CROWD.peds) return;
    const near = (r, f) => { let best = null, bd = r; for (const q of CROWD.peds) { if (!q.out || q.quiet || q.kind === "bike" || !f(q)) continue; const d = Math.hypot(q.x - c.x, q.z - c.z); if (d < bd) { bd = d; best = q; } } return best; };
    if (p.guest) { if (W.street) W.street(dt, c, p); return; }
    if (W.kidT <= 0) {
        const kid = near(WORLD.kidR, q => q.look === "kid");
        if (kid) {
            W.kidT = WORLD.kidGap; kid.lookAt = { x: c.x, z: c.z }; kid.lookAtT = 3.5; kid.waveT = 1.8;
            sayAt(kid.x, 1.35, kid.z, sayPick(kid, "pet", p.sp === "cat" ? LINES.kidCat : p.sp === "parrot" ? LINES.kidBird : LINES.kid), 2.6, "nice");
            if (!c.shoulder && !c.busy) c.animal.wag(1);
            note("kid");
        } else W.kidT = 4;
    }
    if (p.sp === "dog" && W.crossT <= 0) {
        const q = near(WORLD.crossR, q => q.look !== "kid" && q.kind === "walker" && q.type !== "dog");
        if (q) { W.crossT = WORLD.crossGap; q.lookAt = { x: c.x, z: c.z }; q.lookAtT = 2.5; sayAt(q.x, 1.9, q.z, sayPick(q, "dogcross", LINES.cross), 2.8); note("cross"); }
        else W.crossT = 6;
    }
    if (p.sp === "dog" && W.greetT <= 0 && !c.busy) {
        let dg = null, bd = WORLD.greetR;
        for (const q of CROWD.peds) { if (q.type !== "dog" || !q.dogPos) continue; const d = Math.hypot(q.dogPos.x - c.x, q.dogPos.z - c.z); if (d < bd) { bd = d; dg = q; } }
        if (dg) { W.greetT = WORLD.greetGap; W.greet = 2.2; W.greetAt = { x: dg.dogPos.x, z: dg.dogPos.z }; voice("dog"); note("greet"); }
        else W.greetT = 2;
    }
    if (W.greet > 0 && W.greetAt) { W.greet -= dt; c.animal.lookAt(_w.set(W.greetAt.x, 0.3, W.greetAt.z)); c.animal.wag(1); }
}

// ── every frame ──
hook("tick", dt => {
    if (!activeRaw()) { if (W.comp) drop(); return; }
    if (ctx.paused) return;
    W.t += dt;
    const p = ensure();
    if (!p) return;
    const v = ctx.foot && ctx.foot.vel; W.still = v && Math.hypot(v.x, v.z) < 0.3 ? (W.still || 0) + dt : 0;
    if (W.room) { W.comp.walkOn(null, false, 0); return; }          // (rooms.js has it)
    if (driving()) inCar(dt, p);
    else if (walking()) { onFoot(dt, p); notices(dt, p); }
    else hide();
});
on("pets:active", () => { const p = activeRaw(); if (!p) drop(); });
on("pets:mood", e => { if (W.comp && e && e.pet && e.pet.id === W.petId) { const p = activeRaw(); if (p) W.comp.setMood(moodOf(p)); } });
on("run:start", () => { W.fetch = null; endErrand(); W.hold = null; if (W.ball) W.ball.group.removeFromParent(); if (W.comp) W.comp.placed = false; });
on("title", () => drop());

export const worldApi = { W, endErrand, menu, doPet, doTrick, doFeed, throwBall, herNow, STATE, moodOf, activeRaw, heart, voice, note, hide, park, look, reach, path, settle, ground: groundDebug };
