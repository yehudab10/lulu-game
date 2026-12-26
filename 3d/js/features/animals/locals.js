// features/animals/locals.js — ⑤ THE CITY'S OWN ANIMALS (roadmap 89). Characters, not scenery: each has a place, an hour, a habit and a use:
//   🦝 Nudelman (Fingerhut in Lakewood)  on a can after dark. Knows everybody's garbage: which house has something behind it, which is empty tonight.
//                Takes food she's carrying for something he found. Sent at the cans of a block he makes such a racket that nobody looks at who's in the hall.
//   🐦 Ziskind   the pigeon who walks. Crosses with the traffic waiting (hazards.js). A crumb, and next time Malka writes he stands on her pad.
//   🐈 Perel     lives at the One Sock Laundromat. Tuna on three different days, and it's HER decision: she comes home (ctx.pets, free, once).
//   🐕 Shoko     waits for the Q every evening. Most times he comes. When he doesn't, she can let Shoko walk her to his door.
//   🎵 the Four  sing in a row at night. She can join. A racket too.
// WHERE THEY ARE is a pure function of the town's own walls + the shared clock + the game's hour: the same for everybody, 0 messages. What one does with HER
// is on her own screen. One set of bodies at a time is built, only within LOCALS.near. Nothing on Shabbos / Yom Tov but Perel, who sleeps.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import * as A from "../../audio.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { NAMES } from "../pets/data.js";
import { Companion } from "../pets/companion.js";
import { worldApi } from "../pets/world.js";
import { isRest } from "../farm/live.js";
import { floater } from "../foot/bubbles.js";
import { gameHour } from "../homes/life.js";
import { kerbAt } from "../places/out.js";
import { kerbClear } from "../careers/scene.js";
import { toWorld } from "../town/plan.js";
import * as TS from "../town/sfx.js";
import { HZ } from "./hazards.js";
import { herSay } from "./mind.js";
import { dayNo, LS } from "./loose.js";
import { clockS, h01 } from "./clock.js";
import * as PAPER from "./paper.js";
import { LOCALS as T, LC_L as L } from "./locals-data.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)], fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
export const LC = { live: new Map(), t: 0, force: {}, log: [], racket: null, talk: null, busy: false, near: null, full: 0 };
const note = (ev, o = {}) => { LC.log.push(Object.assign({ ev }, o)); if (LC.log.length > 40) LC.log.shift(); };
const pal = () => (LS.store.pal || (LS.store.pal = {}));      // (her save: { owed, tuna: [days], perel: "home", walks })
const hourIn = (h, a, b) => (a < b ? h >= a && h < b : h >= a || h < b);
const hour = () => (LC.force.hour != null ? LC.force.hour : gameHour());

// ── where they live ──
let SPOTS = { key: "", at: {}, tries: 0 };
/** A place by the kerb near storefront poster i (off the walkway): { x, z, h (facing the street), s, d } */
function kerbBy(i) { const ps = PAPER.posters(); if (!ps.length) return null; const p = ps[i % ps.length]; for (const a of [2, -2, 5, -5, 8, -8, 12, -12]) { const k = kerbAt({ x: p.x, z: p.z }, a); if (k && kerbClear(k, k.h)) return k; } return kerbAt({ x: p.x, z: p.z }, 2); }
function spots() {
    const town = ctx.town.id, st = ctx.town.stores, ps = PAPER.posters(); if (!ps.length || !st.length) return null; const key = town + ":" + st[0].x.toFixed(0) + ":" + st[0].z.toFixed(0) + ":" + ps.length;
    if (SPOTS.key === key) return SPOTS.at; const at = {}, rd = ctx.world.road;
    { const p = ps[ps.length > 6 ? 6 : 0]; at.raccoon = { x: p.x + p.nx * 0.55, z: p.z + p.nz * 0.55, h: Math.atan2(p.nx, p.nz) }; }
    { const k = kerbBy(ps.length > 2 ? 2 : 0); if (k && rd) { const sd = Math.sign(k.d) || 1, D = Math.abs(k.d) + 1.5, q = (a, d) => { const o = rd.point(k.s + a, d, {}); return { x: o.x, z: o.z }; }; at.pigeon = { x: k.x, z: k.z, path: [q(0, sd * D), q(0, -sd * D), q(6, -sd * (D + 1.4))] }; } }
    { const s = st.find(s => String(s.sign || s.name || "").toUpperCase().includes(T.stray.store)); if (s) at.stray = { x: s.door.x + s.ux * 1.55 + s.nx * 0.35, z: s.door.z + s.uz * 1.55 + s.nz * 0.35, h: Math.atan2(s.nx, s.nz) }; }
    { const R = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T && ctx.town.debug.S.T.rail, S = R && R.stations && R.stations[1 % R.stations.length]; if (S && S.spot) { const w = toWorld(S.spot.x + 1.7, S.spot.z + S.spot.nz * 1.5, {}), d = toWorld(S.spot.x, S.spot.z, {}); at.waiter = { x: w.x, z: w.z, h: Math.atan2(d.x - w.x, d.z - w.z), door: { x: d.x, z: d.z } }; } }
    { const H = ctx.homes && ctx.homes.doors ? ctx.homes.doors() : []; if (H.length > 6) { const id = H[Math.floor(H.length * 0.4)].id, h = ctx.homes.debug.byId(id); if (h && h.nx != null) at.choir = { x: h.door.x + h.nx * T.choir.out, z: h.door.z + h.nz * T.choir.out, h: Math.atan2(h.nx, h.nz), ux: h.nz, uz: -h.nx }; } }
    if (at.choir || !ctx.homes || !T.choir.towns[town] || ++SPOTS.tries > 40) SPOTS = { key, at, tries: 0 };      // (the houses come a moment after the shops)
    return at;
}
/** Who is out here now, pure in the hour: [kind, …] */
export function outHere(town = ctx.town && ctx.town.id, h = hour(), rest = isRest()) {
    const o = []; for (const k of ["raccoon", "pigeon", "stray", "waiter", "choir"]) { const C = T[k]; if (!C.towns[town] || (rest && k !== "stray")) continue; if (k === "stray" ? pal().perel : !hourIn(h, C.from, C.to)) continue; if (LC.force.only && LC.force.only !== k) continue; o.push(k); }
    return o;
}

// ── the bodies ──
let CAN = null;
function can() {
    if (!CAN) { const g = []; const cyl = (r0, r1, h, y, c) => { const q = new THREE.CylinderGeometry(r0, r1, h, 14).toNonIndexed(); q.translate(0, y, 0); const n = q.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.push(q); };
        cyl(0.33, 0.27, 0.78, 0.39, "#8B949B"); for (const y of [0.2, 0.42, 0.64]) cyl(0.337 - (0.64 - y) * 0.06, 0.337 - (0.66 - y) * 0.06, 0.035, y, "#727B82"); cyl(0.37, 0.37, 0.05, 0.8, "#A7B0B6"); cyl(0.2, 0.34, 0.07, 0.86, "#98A1A8");
        const pos = [], nor = [], col = []; for (const q of g) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); col.push(...q.attributes.color.array); }
        CAN = new THREE.BufferGeometry(); for (const [n, a] of [["position", pos], ["normal", nor], ["color", col]]) CAN.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); }
    const m = new THREE.Mesh(CAN, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x20262c })); m.name = "NudelmansCan"; m.castShadow = true; return m;
}
const body = (sp, look, scale = 1) => { const c = new Companion({ sp, look }, {}); c.scale0 = c.animal.scale * scale; c.group.scale.setScalar(c.scale0); ctx.scene.add(c.group); return c; };
function build(k, at) {
    const o = { k, at, name: T[k].towns[ctx.town.id], c: [], t: 0, sayT: 2, extra: [] };
    if (k === "raccoon") { o.c.push(body("raccoon", "")); o.can = can(); o.can.position.set(at.x, 0, at.z); ctx.scene.add(o.can); o.extra.push(o.can); o.c[0].place(at.x, at.z, at.h); o.c[0].y = 0.9; }
    else if (k === "pigeon") o.c.push(body("pigeon", ""));
    else if (k === "stray") { o.c.push(body("cat", "tuxedo")); o.c[0].place(at.x, at.z, at.h); }
    else if (k === "waiter") { o.c.push(body("dog", "shoko")); o.c[0].place(at.x, at.z, at.h); }
    else ["grey", "tuxedo", "tabby", "white"].slice(0, T.choir.n).forEach((look, i) => { const c = body("cat", look, [0.92, 1.1, 0.8, 1][i]); c.place(at.x + at.ux * (i - 1.5) * 0.72, at.z + at.uz * (i - 1.5) * 0.72, at.h); o.c.push(c); });
    LC.live.set(k, o); note("here", { k }); return o;
}
function drop(k) { const o = LC.live.get(k); if (!o) return; for (const c of o.c) c.dispose(); for (const e of o.extra) { e.removeFromParent(); if (e.material) e.material.dispose(); } if (o.man) o.man.p.obj.removeFromParent(); LC.live.delete(k); if (LC.near && LC.near.o === o) LC.near = null; }
export function dropLocals() { for (const k of [...LC.live.keys()]) drop(k); LC.racket = null; }
on("run:start", dropLocals); on("title", dropLocals);

// ── every frame ──
const V = new THREE.Vector3();
/** In a bubble on foot (it stays inside the picture), a floating word from the car. */
const say = (c, text, secs = 2.6, y = 0.9) => { if (ctx.state === "footRun" && ctx.foot.say) try { ctx.foot.say(c.group, text, secs, { own: true, y: y + 0.15 }); return; } catch (e) { /* no bubbles */ } floater(c.group, text, "#FFF3D6", secs, y); };
export function localsTick(dt) {
    const F = ctx.foot, foot = ctx.state === "footRun" && F && F.active && F.pos, me = foot ? F.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null;
    inside(dt); if (LC.full > 0) LC.full -= dt; if (LC.racket && (LC.racket.t -= dt) <= 0) LC.racket = null;
    if (!me || !ctx.town || !ctx.town.active) { if (LC.live.size && ctx.state !== "interior") dropLocals(); return; }
    if ((LC.t -= dt) <= 0) {
        LC.t = 0.5; const at = spots(), out = at ? outHere() : [];
        for (const [k, o] of LC.live) if ((!out.includes(k) && !o.busy) || !at[k] || Math.hypot(o.at.x - me.x, o.at.z - me.z) > T.drop) if (!o.walk || Math.hypot(o.c[0].x - me.x, o.c[0].z - me.z) > T.drop) drop(k);
        for (const k of out) if (at[k] && !LC.live.has(k) && Math.hypot(at[k].x - me.x, at[k].z - me.z) < T.near) build(k, at[k]);
    }
    LC.near = null; let bd = 2.6;
    for (const o of LC.live.values()) {
        o.t += dt; o.sayT -= dt; const c0 = o.c[0], d = Math.hypot(c0.x - me.x, c0.z - me.z); STEP[o.k](o, dt, me, d, foot);
        for (const c of o.c) { if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; } c.finish(dt); }
        if (foot) for (const c of o.c) { const q = Math.hypot(c.x - me.x, c.z - me.z); if (q < bd) { bd = q; LC.near = { o, c, d: q }; } }
        if (!foot && c0 && o.k !== "raccoon") HZ.list.push({ x: c0.x, z: c0.z, r: 0.35, what: o.k });      // (whoever is by a road: no car ever touches one)
        else if (foot && o.k === "pigeon") HZ.list.push({ x: c0.x, z: c0.z, r: 0.35, what: "pigeon" });
    }
}
const STEP = {
    raccoon(o, dt, me, d) {
        const c = o.c[0], An = c.animal; c.y = 0.9; if (c.busy) return;
        const look = d < 9; if (look) { c.face(me.x, me.z, dt, 4); An.set("sit"); An.lookAt(d < 6 ? V.set(me.x, 1.5, me.z) : null); if (o.sayT <= 0 && !ctx.dialogOpen && d < 6.5) { o.sayT = 15 + Math.random() * 9; say(c, pickOf(L.raccoon.stare), 3, 1); c.act("speak", 1.2); } }
        else { An.lookAt(null); An.set(Math.floor(o.t / 5) % 3 ? "eat" : "sniff"); }
    },
    /** His whole day, pure in the clock. */
    pigeon(o, dt, me, d) {
        const c = o.c[0], P = o.at.path, C = T.pigeon, leg = C.wait + C.cross + C.eat, u = clockS() % (leg * 2), back = u >= leg, v = back ? u - leg : u, a = back ? P[1] : P[0], b = back ? P[0] : P[1], An = c.animal;
        const face = (x, z) => { c.h = Math.atan2(x - c.x, z - c.z); };
        if (c.busy) return;
        if (v < C.wait) { c.x = a.x; c.z = a.z; face(b.x, b.z); const k = Math.floor(v / (C.wait / 3)); c.h += [0.9, -0.9, 0.9][k] || 0; An.set("idle"); if (o.k3 !== k && d < 10) { o.k3 = k; say(c, L.pigeon.kerb[k], 1.8, 0.7); } o.road = false; }
        else if (v < C.wait + C.cross) { const k = (v - C.wait) / C.cross; c.x = a.x + (b.x - a.x) * k; c.z = a.z + (b.z - a.z) * k; face(b.x, b.z); An.move(Math.hypot(b.x - a.x, b.z - a.z) / C.cross); o.k3 = -1; if (!o.road) { o.road = true; if (d < 26 && Math.random() < 0.6) try { ctx.homes.stare(16, 2, L.pigeon.cross); } catch (e) { /* nobody out */ } } }
        else { const k = v - C.wait - C.cross, q = back ? { x: b.x, z: b.z } : P[2], w = back ? 0 : Math.min(1, k / 7) * Math.min(1, (C.eat - k) / 7), nx = b.x + (q.x - b.x) * w, nz = b.z + (q.z - b.z) * w, m = Math.hypot(nx - c.x, nz - c.z); if (m > 0.002) face(nx, nz); c.x = nx; c.z = nz; if (m / Math.max(dt, 1e-3) > 0.2) An.move(1); else An.set("peck"); o.road = false; }
    },
    stray(o, dt, me, d) { const c = o.c[0], An = c.animal; if (c.busy) return; const n = Math.floor(clockS() / 40) % 4; if (d < 3.4 && !isRest()) { An.set("sit"); An.lookAt(V.set(me.x, 1.4, me.z)); if (o.sayT <= 0) { o.sayT = 24; say(c, pickOf(L.stray.look), 2.4, 0.7); } } else { An.lookAt(null); An.set(["sleep", "lie", "sleep", "sit"][n]); } },
    waiter(o, dt, me, d, foot) {
        const c = o.c[0], An = c.animal; if (o.walk) return walkHome(o, dt, me, d, foot); if (c.busy) return;
        const C = T.waiter, n = Math.floor(clockS() / C.every), u = clockS() - n * C.every - C.train + (LC.force.train || 0), yes = LC.force.comes != null ? LC.force.comes : h01(n, 77) < C.comes;
        if (u > -7 && u < 3) { An.set("idle"); An.wag(1); c.face(o.at.door.x, o.at.door.z, dt, 5); if (o.n1 !== n) { o.n1 = n; if (d < 14) { worldApi.voice("dog"); herSay(pickOf(L.waiter.train)); } } }
        else if (u >= 3 && u < 30 && yes) manHome(o, dt, u - 3, me);
        else { if (o.man) { o.man.p.obj.removeFromParent(); o.man = null; } if (u >= 3 && u < 9 && o.n2 !== n) { o.n2 = n; o.missed = true; if (d < 14) herSay(pickOf(L.waiter.not), 3.2); } An.wag(0); c.face(o.at.door.x, o.at.door.z, dt, 3); const R = Math.hypot(c.x - o.at.x, c.z - o.at.z); if (R > 0.4) { if (yes && u >= 30 && d > 30) c.place(o.at.x, o.at.z, o.at.h); else if (!yes || u < 0) { c.goto(o.at.x, o.at.z, 2, dt, 0.2); An.move(c.v); return; } else c.group.visible = false; } else c.group.visible = true; An.set("sit"); if (o.sayT <= 0 && d < 7 && foot && !ctx.dialogOpen) { o.sayT = 26; herSay(pickOf(L.waiter.wait), 2.8); } }
    },
    choir(o, dt, me, d) {
        const C = T.choir, K = clockS(), n = Math.floor(K / C.line[0]), who = Math.floor(h01(n, 5) * o.c.length), all = n % 6 === 5;
        o.c.forEach((c, i) => { if (c.busy) return; c.animal.set("sit"); c.animal.lookAt(null); if (o.n !== n && (all || i === who)) c.act("speak", 1.6); });
        if (o.n !== n) { o.n = n; if (d < 34) { worldApi.voice("cat"); if (all) setTimeout(() => worldApi.voice("cat"), 350); say(o.c[who], pickOf(L.choir.sing), 1.8, 0.8); } if (d < 22 && n % 5 === 2) try { ctx.homes.stare(18, 1, Math.random() < 0.5 ? L.choir.shut : L.choir.love); } catch (e) { /* everybody's in */ } }
        if (d < T.choir.racket) racket("cats", 3, o.at);
    },
};
/** The street makes a noise: for these seconds whoever is in a house near by listens to THAT (homes › distract, once a visit). */
function racket(what, t, at) { if (!LC.racket || LC.racket.what === what || LC.racket.t < t) LC.racket = { what, t, x: at.x, z: at.z }; }
on("interior:enter", e => { const R = LC.racket, p = ctx.foot && ctx.foot.pos; LC.inside = R && e && p && Math.hypot(p.x - R.x, p.z - R.z) < T.choir.racket + 20 ? { t: 0, what: R.what } : null; });
/** (a moment after she's in: whoever's home goes to the window) */
function inside(dt) {
    const I = LC.inside, H = ctx.homes; if (!I || ctx.state !== "interior") { if (I && ctx.state === "footRun") LC.inside = null; return; } I.t += dt; if (I.t < 2.2) return; if (I.t > 12 || !H || !H.distract) { LC.inside = null; return; }
    if (H.house && H.house.mode === "guest") { LC.inside = null; return; } if (H.distract(22, pickOf(L.racketIn))) { LC.inside = null; note("racket", { what: I.what }); emit("animals:job", { job: "racket", sp: I.what }); }
}

// ── 🐕 Mr. Perlman off the train, and the walk home ──
const man = (o, key, at, colors) => { if (!models[key]) { ensureModels([key]).catch(() => {}); return null; } const p = spawnPerson(key, { colors }); p.obj.position.set(at.x, 0, at.z); p.obj.name = "Shokos_" + key; ctx.scene.add(p.obj); return { p, said: false }; };
function manHome(o, dt, u, me) {
    const c = o.c[0], D = o.at.door; if (!o.man) { o.man = man(o, "npcMan", D, { Shirt: "#EDE7DA", Pants: "#3A4256" }); c.group.visible = true; if (!o.man) return; }
    const p = o.man.p, q = p.obj.position;
    if (u < 9) { const d = Math.hypot(c.x - q.x, c.z - q.z); if (d > 1.1) { c.goto(q.x, q.z, 5, dt, 0.9); c.animal.move(c.v); } else { c.v = 0; c.face(q.x, q.z, dt, 8); if (!c.busy) c.act("happy", 1.4); } c.animal.wag(1); p.face(c.x, c.z, dt, 5); p.update(dt, { talk: u > 1 && u < 5 }); if (!o.man.said && u > 1) { o.man.said = true; worldApi.voice("dog"); o.missed = false; note("home", { by: "train" }); if (ctx.state === "footRun") try { ctx.foot.say(p.obj, pickOf(L.waiter.comes), 3.8, { own: true, y: 2.2 }); } catch (e) { /* no bubbles */ } } return; }
    const a = Math.atan2(o.at.x - D.x, o.at.z - D.z), side = a + Math.PI / 2, vx = Math.sin(side) * 1.5, vz = Math.cos(side) * 1.5; q.x += vx * dt; q.z += vz * dt; p.face(q.x + vx, q.z + vz, dt, 5); p.update(dt, { walk: 1.5 }); c.goto(q.x + Math.cos(side) * 0.9, q.z - Math.sin(side) * 0.9, 2.4, dt, 0.2); c.animal.move(c.v); c.animal.wag(1);
}
/** His door: a lived-in house a decent walk from the station, the same one every evening. */
export function shokosDoor(at) { const [a, b] = T.waiter.walk, H = ctx.homes && ctx.homes.doors ? ctx.homes.doors() : []; let best = null, bs = 1e9; for (const h of H) { const d = Math.hypot(h.ap.x - at.x, h.ap.z - at.z), s = d < a ? 1e4 + a - d : d > b ? 1e4 + d - b : Math.abs(d - 80); if (s < bs) { bs = s; best = h; } } return best; }
function walkHome(o, dt, me, d, foot) {
    const c = o.c[0], W = o.walk, An = c.animal; W.t += dt; An.wag(0.6); if (!foot && ctx.state !== "playing") return;
    if (W.done) { if (W.man) { W.man.p.face(me.x, me.z, dt, 5); W.man.p.update(dt, { talk: W.t < 4 }); } An.set("sit"); if (W.t > 12) { if (W.man) W.man.p.obj.removeFromParent(); drop("waiter"); LC.t = 40; } return; }
    const r = Math.hypot(W.to.x - c.x, W.to.z - c.z);
    if (r < T.waiter.homeR) {
        W.done = true; W.t = 0; c.v = 0; worldApi.voice("dog"); const h = ctx.homes.debug.byId(W.id); W.man = man(o, "npcWoman", { x: W.to.x - (h && h.nx || 0) * 0.6, z: W.to.z - (h && h.nz || 0) * 0.6 }, { Top: "#7E57C2" });
        if (W.man) try { ctx.foot.say(W.man.p.obj, pickOf(L.waiter.door), 4.2, { own: true, y: 2.1 }); } catch (e) { /* no bubbles */ }
        pal().walks = (pal().walks | 0) + 1; saveSoon(); note("home", { by: "her" }); emit("animals:job", { job: "walkhome", sp: "dog" }); if (ctx.perks && ctx.perks.give) try { ctx.perks.give("fed", { from: "Mrs. Perlman's soup" }); } catch (e) { /* perks are off */ }
        if (ctx.homes.favour) ctx.homes.favour(W.id, "shoko"); if (ctx.react && ctx.react.did) try { ctx.react.did("shokoHome", { generous: 1, trusted: 1 }, [], "block"); } catch (e) { /* react is off */ } return;
    }
    if (d > 8) { c.v = 0; c.face(me.x, me.z, dt, 5); An.set("sit"); if ((W.lost += dt) > 7) { W.lost = 0; worldApi.voice("dog"); if (d < 40) say(c, "Wuf?", 1.6, 0.9); } if (d > 90) { drop("waiter"); LC.t = 30; } return; }
    // (round whatever is in the way: a tree, a car, a stoop)
    const x0 = c.x, z0 = c.z, v = 2.9; let a = Math.atan2(W.to.x - c.x, W.to.z - c.z) + (W.veer > 0 ? 1.25 * W.side : 0); if (W.veer > 0) W.veer -= dt;
    c.goto(c.x + Math.sin(a) * 4, c.z + Math.cos(a) * 4, v, dt, 0); const TT = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T; if (TT && TT.near) for (const k of TT.near(c.x, c.z)) { if (k.off) continue; const dx = c.x - k.x, dz = c.z - k.z, l = Math.hypot(dx, dz), R = (k.r || 0.5) + 0.3; if (l < R && l > 1e-4) { c.x = k.x + dx / l * R; c.z = k.z + dz / l * R; } }
    if (Math.hypot(c.x - x0, c.z - z0) < c.v * dt * 0.45 && (W.stuck = (W.stuck || 0) + dt) > 0.35) { W.stuck = 0; W.veer = 1.1; W.side = W.side ? -W.side : 1; } An.move(c.v);
}

// ── ✋ ──
/** What he knows: a TRUE thing about a house near by. → { kind, name, id } | null */
export function garbage(x, z) {
    const H = ctx.homes; if (!H || !H.doors) return null; const near = H.doors().filter(h => Math.hypot(h.ap.x - x, h.ap.z - z) < T.raccoon.tipR); if (!near.length) return null;
    const SC = ctx.secrets, seen = SC && SC.seen ? SC.seen() : {}, sec = near.filter(h => { const f = SC && SC.findAt && SC.findAt(h.id); return f && !seen[f.key]; }), emp = near.filter(h => { const s = H.sceneAt && H.sceneAt(h.id); return s && s.id === "out"; });
    const told = LC.told || (LC.told = new Set()), fresh = l => l.filter(h => !told.has(h.id)), S = fresh(sec), E = fresh(emp), kind = S.length && (Math.random() < 0.6 || !E.length) ? "secret" : E.length ? "empty" : "other", h = pickOf(kind === "secret" ? S : kind === "empty" ? E : near); told.add(h.id); return { kind, name: h.name, id: h.id };
}
const FOOD = ["kugel", "rugelach", "challah"], FOUND = ["chicken", "herring", "lampshade", "pillow", "pan", "trophy"];
async function raccoonTalk(o) {
    const c = o.c[0], R = L.raccoon, bag = ctx.houseitems ? ctx.houseitems.bag : [], fi = bag.findIndex(b => FOOD.includes(b.id)), M = R.menu.slice(); if (fi < 0) M[1] = `🍕 Buy him a crust (${T.raccoon.crust})`;
    const i = await choose(o.name, pickOf(R.hello), M, { emoji: "🦝", portrait: false }); if (!LC.live.has("raccoon")) return; c.act("speak", 1.4);
    const line = (t, s = 4) => { try { ctx.foot.say(c.group, t, s, { own: true, y: 1.1 }); } catch (e) { say(c, t, s, 1); } };
    if (i === 0) { if (!(LC.paid > 0)) { line(R.wants); note("wants"); return; } LC.paid--; const g = garbage(c.x, c.z); line(g ? fill(pickOf(R[g.kind]), g) : pickOf(R.none), 5); note("tip", g || {}); emit("animals:job", { job: "garbage", sp: "raccoon", what: g ? g.kind : "" }); }
    else if (i === 1) {
        if (fi >= 0) { const id = bag[fi].id; ctx.houseitems.take(id); const got = LC.force.found || pickOf(FOUND); if (!ctx.houseitems.add(got, null, false)) { line(pickOf(R.swapNo)); return; } LC.paid = (LC.paid | 0) + 2; c.act("happy", 1.4); line(fill(pickOf(R.swapYes), { food: { kugel: "KUGEL", rugelach: "RUGELACH", challah: "CHALLAH" }[id] }), 4.5); note("swap", { id, got }); emit("animals:job", { job: "swap", sp: "raccoon" }); }
        else if (wallet.spend(T.raccoon.crust)) { LC.paid = (LC.paid | 0) + 2; c.act("eat", 2.2); A.sfxFoley("crunch"); line(pickOf(R.crust)); note("crust"); }
        else line("…So we're both hungry.");
    } else if (i === 2) {
        line(pickOf(R.go)); herSay(pickOf(R.her)); note("cans"); racket("cans", T.raccoon.racket, c); emit("animals:job", { job: "cans", sp: "raccoon" });
        for (const [k, w] of [[0, 1200], [1, 2100], [2, 3300], [3, 5200]]) setTimeout(() => { if (ctx.paused || ctx.state !== "footRun") return; A.sfxFoley("clang"); if (k === 1 || k === 3) try { ctx.homes.stare(26, 3, R.racket); } catch (e) { /* nobody out */ } }, w);
        if (Math.random() < (LC.force.seen != null ? LC.force.seen : T.raccoon.seenOdds)) { note("seen"); setTimeout(() => { try { ctx.homes.stare(16, 1, R.told); } catch (e) { /* */ } }, 7000); if (ctx.react && ctx.react.did) try { ctx.react.did("raccoonCans", { wild: 1 }, [], "block"); } catch (e) { /* react is off */ } }
    }
}
async function pigeonTalk(o) {
    const c = o.c[0], P = L.pigeon, i = await choose(o.name, pickOf(P.coo), P.menu, { emoji: "🐦", portrait: false }); if (!LC.live.has("pigeon")) return;
    if (i === 0) { if (LC.full > 0) { herSay(pickOf(P.full)); return; } if (!wallet.spend(T.pigeon.crumb)) return; LC.full = T.pigeon.full; herSay(pickOf(P.crumb)); c.act("peck", 2.4); TS.coo(0.8); pal().owed = 1; saveSoon(); note("crumb"); setTimeout(() => herSay(pickOf(P.owes)), ctx.TEST ? 50 : 3000); }
    else if (i === 1) { TS.coo(0.8); c.act("flap", 1.2); say(c, pickOf(P.coo), 1.8, 0.7); herSay(pickOf(P.who)); }
}
/** Malka is writing and Ziskind owes her one: he walks up. → { up, line } | null (index.js › malka) */
export async function ziskindHelps(who) {
    if (!pal().owed || !ctx.town || ctx.town.id !== "midwood" || isRest()) return null; pal().owed = 0; saveSoon(); const R = L.pigeon.malka, up = LC.force.malka != null ? LC.force.malka : Math.random() < T.pigeon.malka;
    if (who) { const p = who.position, c = body("pigeon", ""), car = ctx.car.pos, a = Math.atan2(p.x - car.x, p.z - car.z) + 0.8; c.place(p.x + Math.sin(a) * 2.6, p.z + Math.cos(a) * 2.6, a + Math.PI); let t = 0; const id = setInterval(() => { t += 0.033; if (!ctx.paused) { const d = c.goto(p.x, p.z, 1.6, 0.033, 0.35); c.animal.move(c.v); if (d < 0.5) c.animal.set("peck"); c.finish(0.033); } if (t > 9 || !ctx.car || ctx.state === "title") { clearInterval(id); c.dispose(); } }, 33); TS.coo(1); }
    note("malka", { up }); emit("animals:job", { job: "malka", sp: "pigeon", up }); await new Promise(r => setTimeout(r, ctx.skipping ? 0 : 1500)); return { up, line: pickOf(up ? R.yes : R.no) };
}
async function strayTalk(o) {
    const c = o.c[0], S = L.stray, i = await choose(o.name, pickOf(S.her), [S.menu[0] + ` (${T.stray.tuna})`, S.menu[1], S.menu[2]], { emoji: "🐈", portrait: false }); if (!LC.live.has("stray")) return; const P = pal(), day = LC.force.day != null ? LC.force.day : dayNo();
    if (i === 1) { c.act("happy", 1.4); worldApi.voice("cat"); say(c, pickOf(S.look), 2.2, 0.7); return; } if (i !== 0) return;
    P.tuna = Array.isArray(P.tuna) ? P.tuna : []; if (P.tuna.includes(day)) { herSay(pickOf(S.again)); if (P.tuna.length >= T.stray.days) decide(o); return; }
    if (!wallet.spend(T.stray.tuna)) return; P.tuna.push(day); saveSoon(); c.act("eat", 2.6); worldApi.voice("cat"); herSay(pickOf(S.tuna), 3); note("tuna", { n: P.tuna.length }); if (P.tuna.length >= T.stray.days) setTimeout(() => decide(o), ctx.TEST ? 60 : 3400);
}
/** Three days of tuna: she comes along (once; if there's room at home). */
function decide(o) {
    if (!LC.live.has("stray") || pal().perel) return; if (ctx.pets.cap().left <= 0) { herSay(pickOf(L.stray.full), 4); note("fullhouse"); return; }
    const c = o.c[0], at = { x: c.x, z: c.z }, r = ctx.pets.adopt("cat", { free: true, look: "tuxedo", name: NAMES.cat.indexOf("Perel") }); if (!r.ok) return; pal().perel = "home"; saveSoon(); drop("stray"); if (!(ctx.animals.along())) ctx.pets.setActive(r.pet.id); note("perel", { id: r.pet.id }); emit("animals:job", { job: "adopt", sp: "cat", at }); herSay(pickOf(L.stray.follow), 4); if (ctx.earn && ctx.earn.first) try { ctx.earn.first("animals.perel", "Perel decided"); } catch (e) { /* earn's own rules */ }
}
async function waiterTalk(o) {
    if (o.walk) return; const c = o.c[0], S = L.waiter, i = await choose(o.name, pickOf(S.wait), S.menu, { emoji: "🐕", portrait: false }); if (!LC.live.has("waiter") || o.man) return;
    if (i === 0) { c.act("happy", 1.3); worldApi.voice("dog"); note("wait"); } else if (i === 1) { const h = shokosDoor(o.at); if (!h) return; const H = ctx.homes.debug.byId(h.id), nx = (H && H.nx) || 0, nz = (H && H.nz) || 0; o.walk = { id: h.id, to: { x: h.ap.x + nx * 1.2, z: h.ap.z + nz * 1.2 }, t: 0, lost: 0, veer: 0, side: 0 }; o.busy = true; c.group.visible = true; herSay(pickOf(S.lead)); worldApi.voice("dog"); note("walk", { id: h.id }); }
}
function sing(o) {
    o.sung = (o.sung | 0) + 1; herSay(pickOf(L.choir.her), 2.4); note("sing", { n: o.sung }); try { ctx.foot.lulu && ctx.foot.lulu.act && ctx.foot.lulu.act("cheer"); } catch (e) { /* her hands are full */ }
    setTimeout(() => { if (!LC.live.has("choir")) return; o.c.forEach(c => c.act("speak", 1.6)); worldApi.voice("cat"); try { ctx.homes.stare(20, 2, o.sung % 2 ? L.choir.shut : L.choir.love); } catch (e) { /* */ } if (o.sung % 3 === 0) { o.c.forEach(c => c.act("happy", 1.4)); setTimeout(() => herSay(pickOf(L.choir.slipper), 3.2), ctx.TEST ? 50 : 2600); emit("animals:job", { job: "choir", sp: "cat" }); } }, ctx.TEST ? 50 : 1200);
}
const LABEL = { raccoon: o => `🦝 ${o.name.toUpperCase()}`, pigeon: o => `🐦 ${o.name.toUpperCase()}`, stray: o => `🐈 ${o.name.toUpperCase()}`, waiter: o => `🐕 ${o.name.toUpperCase()}`, choir: () => L.choir.label.shut };
const spot = {
    r: 2.3, short: "ANIMAL", get first() { return !!(LC.near && LC.near.d < 1.7); },      // (right beside him: him, not the parked car or the shop's door behind him)
    pos() { const n = LC.near; return n && !LC.busy && !n.o.walk && !isRest() && !n.o.man && n.c.group.visible && ctx.state === "footRun" && ctx.animals.on ? { x: n.c.x, z: n.c.z } : null; },
    label() { return LC.near ? LABEL[LC.near.o.k](LC.near.o) : null; },
    act: async () => { const n = LC.near; if (!n || LC.busy) return; LC.busy = true; try { await ({ raccoon: raccoonTalk, pigeon: pigeonTalk, stray: strayTalk, waiter: waiterTalk, choir: sing })[n.o.k](n.o); } finally { LC.busy = false; } },
};
export const spotsNow = () => spots() || {}, actLocal = () => { const p = spot.pos(); if (p) spot.act(); return !!p; };
const add = () => ctx.foot.addSpot(spot); if (ctx.foot && ctx.foot.addSpot) add(); else on("boot", add);
