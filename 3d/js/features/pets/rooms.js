// features/pets/rooms.js — 🐾 ROOMS + HOME.
//   A ROOM she walks into: where it makes sense (data.js › COMES) the pet comes IN and keeps her company; everywhere else
//   it WAITS by the door outside — sits where she went in, is there when she comes out, delighted. (Other players see it
//   waiting: net.js letter "d".) A room she is put into without walking (the ER, a cell): no pet in the picture.
//   HER HOME (data.js › HOMES: Ima's house, a house she owns and lives in): a bed + a bowl by the door, a console with the
//   goldfish bowl / the hamster cage (the wheel spins) / the turtle tank, the parrot's perch — the pets that stayed home
//   are really there. ✋ the bowl = feed whoever is hungry. Ima says it when she had to feed one.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { makeAnimal } from "./rig.js";
import { makeBed, makeBowl, makeFishBowl, makeCage, makeTank, makePerch, makeHutch, makeConsole } from "./props.js";
import { TUNE, HOMES, LINES, SPECIES, HOME_SPOTS } from "./data.js";
import { live, S, wearDefs, sizeOf, along } from "./index.js";
import { W, worldApi } from "./world.js";
import * as R from "./rules.js";

export const RM = { rt: null, id: "", home: null, imaSaid: "", log: [] };
const _p = new THREE.Vector3(), _w = new THREE.Vector3();
const pickOf = a => a[Math.floor(Math.random() * a.length)];
const isHome = (id, rt) => {
    if (!HOMES.includes(id)) return false;
    if (id !== "realestateHouse") return true;
    const V = rt.data && rt.data.V; return !!(V && V.owner && !V.tenant);
};

function enter(e) {
    const rt = current();
    if (!live() || !rt || !e) return;
    const id = e.id, walked = rt.opts && rt.opts.from === "foot", home = isHome(id, rt);
    if (RM.home) dropHome();
    RM.rt = rt; RM.id = id;
    if (home) buildHome(rt);
    const c = W.comp;
    if (!c) { W.room = null; return; }
    worldApi.endErrand();
    if (!walked && !home) { W.room = { id, waits: true, gone: true }; c.group.visible = false; return; }
    if (ctx.pets.waitsAt(id) && !home) {
        // it sits down where she went in (the world isn't drawn while she's inside; other players do see it)
        const f = ctx.foot && ctx.foot.pos;
        W.room = { id, waits: true };
        if (f && !c.shoulder) { c.place(f.x + 0.7, f.z + 0.2, c.h); c.state = "wait"; c.animal.set(SPECIES[c.sp].comes === "aloof" ? "lie" : "sit"); }
        if (c.shoulder) { ctx.scene.add(c.group); c.group.visible = false; }
        worldApi.note("waits", { id });
        return;
    }
    W.room = { id, waits: false };
    const L = rt.lulu.obj;
    if (c.shoulder) { L.add(c.group); c.group.position.set(-0.42, 1.36, 0.0); c.group.rotation.set(0, 0, 0); c.group.scale.setScalar(c.animal.scale * 1.2 / (L.scale.x || 1)); if (c.animal.blob) c.animal.blob.visible = false; }
    else { rt.set.add(c.group); c.group.scale.setScalar(c.animal.scale); c.group.rotation.set(0, 0, 0); c.animal.flap(0); if (c.animal.blob) c.animal.blob.visible = true; c.place(L.position.x - (rt.out ? rt.out.x : 0) * -0.1 + 0.6, L.position.z + 0.3, L.rotation.y); }
    c.group.visible = true; W.where = "room";
    worldApi.note("comes", { id });
}
function exit() {
    const c = W.comp, was = W.room;
    worldApi.endErrand(); dropHome();
    RM.rt = null; RM.id = ""; W.room = null;
    if (!c) return;
    c.group.removeFromParent(); W.where = ""; c.placed = false;
    if (was && was.waits && !was.gone && !c.shoulder) {            // there it is, right where she left it — and SO pleased
        const f = ctx.foot && ctx.foot.pos;
        if (f) { ctx.scene.add(c.group); W.where = "foot"; c.place(f.x + 0.7, f.z + 0.2, c.h); c.act("happy", 1.4); worldApi.voice(c.sp); }
    }
}
on("interior:enter", enter);
on("interior:exit", exit);

// ── inside, every frame ──
function inside(dt) {
    const rt = RM.rt, c = W.comp;
    if (!rt || rt.disposed || !rt.ready) return;
    if (RM.home) for (const p of RM.home.props) p.update(dt);
    if (RM.home) homeTick(dt, rt);
    if (!c || !W.room || W.room.waits) return;
    const L = rt.lulu.obj, v = rt.vel;
    const her = { x: L.position.x, z: L.position.z, y: L.position.y, h: L.rotation.y, speed: v ? Math.hypot(v.x, v.z) : 0 };
    if (c.shoulder) { if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; } else c.animal.set("perch"); c.animal.update(dt); return; }
    if (Math.hypot(c.x - her.x, c.z - her.z) > 5) c.place(her.x + 0.5, her.z + 0.4, her.h);      // (she was moved: a lift, another room of the same set)
    c.y = rt.groundAt ? rt.groundAt(c.x, c.z) || 0 : 0;
    const clampIn = cc => { _p.set(cc.x, 0, cc.z); try { rt.collide(_p, 0.22); } catch (e) { /* a room without walls */ } cc.x = _p.x; cc.z = _p.z; };
    if (W.mind && !W.errand && !c.busy) W.mind(dt, her, c, along(), rt);
    if (W.errand) { if (!W.errand.step(dt, her, c, clampIn)) W.errand = null; c.finish(dt, { clamp: clampIn }); return; }
    c.follow(her, dt, { calm: true, clamp: cc => { _p.set(cc.x, 0, cc.z); try { rt.collide(_p, 0.22); } catch (e) { /* a room without walls */ } cc.x = _p.x; cc.z = _p.z; } });
}
hook("tick", dt => {
    // (taken out of the room without walking out: arrested, home from the menu, the title: no "interior:exit" then, and her dog stayed behind in a room that's gone)
    if (RM.rt && RM.rt.disposed) exit();
    if (ctx.state === "interior" && !ctx.paused && RM.rt && current() === RM.rt) inside(dt);
});

// ── her home ──
function buildHome(rt) {
    dropHome();
    const H = { props: [], pets: [], bowl: null, t: 0, ima: 0 }, door = rt.spots && rt.spots.door, out = rt.out || { x: 0, z: 1 };
    if (!door || !S.list.length) { RM.home = H; return; }
    const tx = out.z, tz = -out.x, B = rt.bounds;                                   // (along the door's wall)
    const at = (along, inn) => ({ x: Math.max(B.x0 + 0.4, Math.min(B.x1 - 0.4, door.x + tx * along - out.x * inn)), z: Math.max(B.z0 + 0.3, Math.min(B.z1 - 0.3, door.z + tz * along - out.z * inn)) });
    const yaw0 = Math.atan2(-out.x, -out.z), FIX = HOME_SPOTS[RM.id] || {};          // (things face into the room)
    let yaw = yaw0;
    const put = (p, a, y = 0, r = yaw) => { p.group.position.set(a.x, y, a.z); p.group.rotation.y = a.yaw != null ? a.yaw : r; rt.add(p.group); H.props.push(p); return p; };
    const spot = (name, along, inn, i = 0) => { const f = FIX[name]; return f ? { x: f[0] + Math.cos(f[2]) * i, z: f[1] - Math.sin(f[2]) * i, yaw: f[2] } : at(along, inn); };
    const home = S.list.filter(p => p !== along() || !W.comp), ground = S.list.filter(p => SPECIES[p.sp].home === "bed");
    const inn0 = -0.25;        // (the door spot stands ~0.75 in from the wall: back toward the wall)
    if (ground.length) {
        put(makeBed(0.44, "#C2456B"), spot("bed", 1.35, inn0 + 0.05));
        H.bowl = put(makeBowl(0.12), spot("bowl", 2.05, inn0 - 0.1));
        H.bowl.set(ground.some(p => p.mood >= TUNE.sulk));
        const b = spot("bowl", 2.05, inn0 - 0.1);
        rt.hot({ id: "petBowl", x: b.x, z: b.z - 0.35, r: 1.0, label: "Fill the bowl", action: () => fillBowl(rt, H) });
    }
    // a pet that stayed home (a dog / a cat that isn't the one with her): in the bed
    for (const p of home) {
        if (SPECIES[p.sp].home !== "bed") continue;
        const a = makeAnimal(p.sp, { look: p.look, wear: wearDefs(p.wear), clip: R.feeling(p) === "sulk" ? "lie" : "sleep", scale: sizeOf(p.sp, p.look) });
        const b = spot("bed", 1.35, inn0 + 0.05); a.group.position.set(b.x, 0.05, b.z); a.group.rotation.y = (b.yaw != null ? b.yaw : yaw) + 0.6; a.mood(worldApi.moodOf(p));
        rt.add(a.group); H.pets.push({ p, a, kind: "bed" });
        break;                                                                      // (one bed: the others are "in the other room")
    }
    const tanks = S.list.filter(p => ["bowl", "wheel", "tank"].includes(SPECIES[p.sp].home)).slice(0, 3);
    if (tanks.length) {
        const c = put(makeConsole(0.6 + tanks.length * 0.6), spot("console", -1.9, inn0 - 0.12));
        { const cp = c.group.position, yw = c.group.rotation.y; rt.hot({ id: "petConsole", x: cp.x + Math.sin(yw) * 0.75, z: cp.z + Math.cos(yw) * 0.75, r: 1.2, label: "Say hello", action: () => hello(rt, H, c) }); }
        tanks.forEach((p, i) => {
            const k = SPECIES[p.sp].home, pr = k === "bowl" ? makeFishBowl(p) : k === "wheel" ? makeCage(p) : makeTank(p);
            const off = (i - (tanks.length - 1) / 2) * 0.62, a = spot("console", -1.9 + off, inn0 - 0.12, off);
            put(pr, a, c.top, yaw);
            H.pets.push({ p, a: pr.pet, kind: k, prop: pr });
        });
    }
    const bird = home.find(p => p.sp === "parrot");
    if (bird) {
        const pr = put(makePerch(), spot("perch", -3.1, inn0 + 0.1)), a = makeAnimal("parrot", { look: bird.look, wear: wearDefs(bird.wear), clip: "perch", shadow: false, scale: sizeOf("parrot", bird.look) });
        a.group.position.copy(pr.seat); pr.group.add(a.group); a.group.rotation.y = 0;
        H.pets.push({ p: bird, a, kind: "perch" });
    }
    const bun = home.find(p => p.sp === "rabbit");
    if (bun) {
        const pr = put(makeHutch(), spot("hutch", 2.9, inn0 + 0.0)), a = makeAnimal("rabbit", { look: bun.look, clip: "sit", shadow: false, scale: sizeOf("rabbit", bun.look) * 0.8 });
        a.group.position.set(0, 0.06, 0); pr.group.add(a.group); H.pets.push({ p: bun, a, kind: "hutch" });
    }
    RM.home = H;
    worldApi.note("home", { props: H.props.length, pets: H.pets.length });
}
function dropHome() {
    const H = RM.home; if (!H) return;
    if (RM.rt && RM.rt.focusAt && H.focusT > 0) RM.rt.focusAt = null;
    for (const q of H.pets) if (!q.prop) q.a.dispose();
    for (const p of H.props) p.dispose();
    RM.home = null;
}
/** ✋ the console: the camera leans in on the little ones for a moment, and each does its thing (a spin, the wheel, a look). */
function hello(rt, H, c) {
    const at = c.group.position.clone(); at.y = c.top + 0.15;
    rt.focusAt = at; H.focusT = 4;
    for (const q of H.pets) if (q.prop && q.prop.hello) q.prop.hello();
    const who = H.pets.filter(q => q.prop).map(q => R.petName(q.p));
    rt.bubble(who.length > 1 ? `Hi ${who.slice(0, -1).join(", ")} and ${who[who.length - 1]}.` : `Hi ${who[0]}.`, rt.lulu.obj, 2.4);
    for (const q of H.pets) if (q.prop) ctx.pets.petted(q.p.id);
}
function fillBowl(rt, H) {
    let fed = 0;
    for (const p of S.list) if (p.mood < TUNE.moodMax - 10) { const r = ctx.pets.feed(p.id); if (r.ok) fed++; }
    if (H.bowl) H.bowl.set(true);
    const c = W.comp;
    if (fed && c && !c.shoulder && W.room && !W.room.waits) c.act("eat", 2.2);
    for (const q of H.pets) if (fed && q.kind === "bed") q.a.set("eat", { once: true, then: "sit" });
    rt.bubble(fed ? "There." : R.foodFor(S, S.list[0] || {}) ? "Nobody's hungry." : "No food. The pet store has it.", rt.lulu.obj, 2.2);
}
function homeTick(dt, rt) {
    const H = RM.home; H.t += dt;
    if (H.focusT > 0) { H.focusT -= dt; if (H.focusT <= 0) rt.focusAt = null; }
    const L = rt.lulu.obj.position;
    for (const q of H.pets) {
        if (q.prop) continue;                                                      // (a tank / a bowl / a cage ticks its own)
        const g = q.a.group; g.getWorldPosition(_w);
        const near = Math.hypot(_w.x - L.x, _w.z - L.z) < 2.6;
        if (q.kind === "bed" && q.a.clip !== "eat") q.a.set(near ? "lie" : R.feeling(q.p) === "sulk" ? "lie" : "sleep");
        q.a.lookAt(near ? _p.set(L.x, 1.3, L.z) : null); q.a.wag(near && q.p.sp === "dog" ? 0.8 : 0);
        q.a.update(dt);
    }
    // Ima has opinions (one line a day, after her own hello): she fed the one that sulked — or admits it's fine
    const today = R.dayKey(new Date()), ima = rt.byId && rt.byId.ima;
    if (ima && RM.imaSaid !== today && H.t > 5 && S.list.length && !ctx.dialogOpen) {
        RM.imaSaid = today;
        const fed = S.ima === today ? S.list.filter(p => p.mood <= TUNE.imaFed + 1)[0] || S.list[0] : null, who = fed || S.list[0];
        rt.bubble(pickOf(fed ? LINES.ima : LINES.imaHappy).replace(/\{name\}/g, R.petName(who)), ima.p.obj, 3.4);
        worldApi.note("ima", { fed: !!fed });
    }
}
on("pets:adopt", () => { const rt = current(); if (rt && RM.rt === rt && isHome(RM.id, rt)) buildHome(rt); });
on("pets:active", () => { const rt = current(); if (rt && RM.rt === rt && isHome(RM.id, rt)) buildHome(rt); });

export const roomsApi = { RM, buildHome, isHome };
// (she looks in the mirror: the dog lay down before the lens, over the shoes she was choosing. It waits outside the picture)
on("mirror", ({ on: m }) => { const c = W.comp; if (c && W.where === "room") c.group.visible = !m; });
