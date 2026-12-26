// ─────────────────────────────────────────────────────────────────────────
//  features/chopper — 🚁 THE HELICOPTER FOR A SIX-MINUTE TRIP (roadmap 102, ci/chopper; plan + hand-over: 3d/docs/next/ci-chopper.md). Hoch Air on
//  E 34th St in Midwood, its pad on the roof, a field behind the trees in Lakewood, and Captain Hoch, who can't stand heights.
//
//  data.js numbers + words · place.js where it stands (town data, pure) · model.js what is built · path.js the way through the air (pure) ·
//  fly.js the trip · cloud.js the way to a town with a ground of its own · wash.js the wind off the blades · sound.js the blades · index.js the sites, the people, the shoe
//
//  ctx.chopper = { on, flying, sites(), offers() → what she is offered here, book("far" | "lake" | "jfk" | "manhattan" | "round" | "hall"), more: [fn(site) → { label, act }] (what else he has for her at his desk), debug }
//  events: chopper:board { from, to } · chopper:up { from, to } · chopper:wind { x, z, r } · chopper:down { at, how, round }
// ─────────────────────────────────────────────────────────────────────────
import { soon } from "../../core/soon.js";
import * as THREE from "three";
import { ctx, on, emit, hook, pick, css } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { addTouchButton } from "../../input.js";
import { LAP } from "../../world.js";
import { holyNow } from "../storefronts/hours.js";
import { buyExtra } from "../garage/buy.js";
import { disposeObj, mats } from "../decor/props.js";
import { keep } from "../../core/kept.js";
import { tone } from "../interiors/fx.js";
import { bigThing } from "../../core/bigthings.js";
import { SWITCH, PRICE, OWN, HOCH, CREW, PERL, MORT, PLACES, FLY, ROOF, L } from "./data.js";
import { SITES, JFK, SKY, HALLS, ROUND, inTown } from "./place.js";
import { Bag } from "../works/parts.js";
import { buildHeli, buildBase, buildField, buildStand, buildShoe, BASE } from "./model.js";
import { between, around, hop, sky } from "./path.js";
import { POSTS, openPosts, postIn, pad, change, park, white, gone } from "./cloud.js";
import { makeWash } from "./wash.js";
import { R, start as takeOff, abort, hush, detach } from "./fly.js";
import * as Block from "./block.js";
import * as Roof from "./roof.js";
import * as Own from "./own.js";
import * as Gold from "./gold.js";
import * as Harbor from "./harbor.js";
import { hookSeat, debug as showDebug } from "./show.js";

const S = store("chopper", { v: 1, trips: 0, spent: 0, perfect: 0, pool: 0, shoes: 0, told: 0, met: 0, noise: 0, petition: 0, feld: "", feldFlew: 0, blech: 0, permit: 0, shown: 0, roofs: 0, toilet: 0, mine: 0, gilt: 0, owing: 0, day: 0, guest: 0, air: "", ticket: "" });
/** more: what else he has for her at his desk (features/outwork): fn(site) → { label, act(io) → true: she's gone } | null. */
const C = { more: [], call: null, site: null, wash: null, shoe: null, talking: false, t: 0, force: { shut: null, storm: null } };
const TO = { midwood: "lakewood", lakewood: "midwood" };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina() && ctx.enabled("chopper");
const shut = () => (C.force.shut != null ? C.force.shut : holyNow());
const storm = () => { if (C.force.storm != null) return C.force.storm; try { const w = ctx.atmos.info().weather; return !!(w && w.rain > 0.55); } catch (e) { return false; } };          // (ctx.atmos.weather is only a word, "rain": asked for its strength it never rained)
const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
const say = (o, t, s = 3.6) => { try { if (o && t) ctx.foot.say(o, t, s, { own: true }); } catch (e) { /* not on foot */ } };

css("chopper", `body.ch-fly .foot-goal, body.ch-fly #footPad, body.ch-fly #padHint { display: none !important; }`);

// ── the sites ──
/** A town's own point → the world (she's in it: its plan; not yet: where it will stand). */
function placer(town, exitS) {
    if (ctx.town.active && ctx.town.id === town) { const P = ctx.town.plan; return { w: (x, z) => P.world(x, z), h: a => P.wh(a) }; }
    const P = exitS != null ? ctx.town.placement(town, exitS) : null; if (!P) return null; const c = Math.cos(P.rot), s = Math.sin(P.rot); return { w: (x, z) => ({ x: P.x + x * c + z * s, z: P.z - x * s + z * c }), h: a => a + P.rot };
}
/** Where a site is, built or not: { town, kind, exitS, s, pad: {x, y, z, h, s}, w(x, y, z) → Vector3, h } */
function siteAt(town, exitS) {
    if (town === "jfk") return standAt();
    const D = SITES[town] || postIn(town), P = D && placer(town, exitS); if (!P) return null; const o = P.w(D.x, D.z), h = P.h(D.h), c = Math.cos(h), s = Math.sin(h);
    const w = (x, y, z) => new THREE.Vector3(o.x + x * c + z * s, y, o.z - x * s + z * c), p = w(D.pad.x, D.pad.y, D.pad.z);
    return { town, post: SITES[town] ? null : D, kind: D.kind, exitS, s: exitS, h, at: o, w, pad: { x: p.x, y: p.y, z: p.z, h, s: exitS } };
}
/** His stand at the airport (planned, maybe not built yet). */
function standAt() {
    const o = ctx.airport && ctx.airport.spot ? ctx.airport.spot(JFK.f, JFK.r) : null; if (!o) return null; const c = Math.cos(o.h), s = Math.sin(o.h), w = (x, y, z) => new THREE.Vector3(o.x + x * c + z * s, y, o.z - x * s + z * c), p = w(JFK.pad.x, JFK.pad.y, JFK.pad.z), at = o.s + JFK.f + 330;
    return { town: "jfk", kind: JFK.kind, exitS: o.s, s: at, h: o.h, at: { x: o.x, z: o.z }, w, pad: { x: p.x, y: p.y, z: p.z, h: o.h, s: at } };
}
/** The roof he may not land on in the town she's in. */
function hallAt(town) { const D = HALLS[town], P = D && placer(town, C.exitS); if (!P) return null; const o = P.w(D.x, D.z), h = P.h(D.h), c = Math.cos(h), s = Math.sin(h), w = (x, y, z) => new THREE.Vector3(o.x + x * c + z * s, y, o.z - x * s + z * c), p = w(D.pad.x, D.pad.y, D.pad.z); return { town, kind: "ledge", exitS: C.exitS, s: C.exitS, h, at: o, w, front: D.front, ladder: [-7, 0, 16.8], pad: { x: p.x, y: p.y, z: p.z, h, s: C.exitS } }; }
const HELI_H = { midwood: 0.55, lakewood: 2.6, jfk: 2.6, manhattan: 2.6, coney: 0.5 };         // (how it stands on its pad: on the roof half toward the street, in the field with its nose to the open side, away from the trees)
const FOLK = [...new Set([HOCH, CREW, PERL, MORT].map(d => d.key))];
/** The people of a site have to be there before it is built (on the highway nobody may have needed them yet). → true when they are */
function folk() { if (FOLK.every(k => models[k])) return true; if (!C.asked) { C.asked = true; ensureModels(FOLK).catch(e => console.warn("[chopper] people", e)).finally(() => { C.asked = false; }); } return false; }
/** All of it or nothing: what a failed build left standing goes, or every new try would add another one. */
function build(town) {
    drop(); const T = siteAt(town, ctx.town.exitS != null ? ctx.town.exitS : C.exitS); if (!T) return;
    try { raise(town, T); } catch (e) { C.site = null; for (const c of [...(T.cols || []), ...(T.hcols || [])]) c.r = 0; if (T.heli) T.heli.dispose(); for (const p of T.people || []) p.obj.removeFromParent(); if (T.group) disposeObj(T.group); throw e; }
}
function raise(town, T) {
    for (const m of Object.values(mats())) keep(m, "shared");
    const g = T.group = T.kind === "deck" ? new THREE.Group() : T.kind === "roof" ? buildBase() : town === "jfk" || town === "manhattan" ? buildStand({ pier: town === "manhattan" }) : buildField(); g.position.set(T.at.x, 0, T.at.z); g.rotation.y = T.h; ctx.scene.add(g); g.updateMatrixWorld(true);
    T.cols = []; for (const [x, z, r, house] of g.userData.solid || []) { const p = T.w(x, 0, z), c = wall(T, p.x, p.z, r, !!house); if (c) T.cols.push(c); }
    T.heli = buildHeli(); T.heli.paint(...Own.paint(S)); T.heli.obj.position.set(T.pad.x, T.pad.y, T.pad.z); T.heli.obj.rotation.y = T.h + HELI_H[town]; ctx.scene.add(T.heli.obj);
    T.people = []; if (!shut()) { T.hoch = man(T, HOCH, ...hochAt(T)); capOf(T.hoch); if (town === "jfk") T.crew = man(T, PERL, -3.7, 8.2, 0.2); else if (town === "manhattan") T.crew = man(T, MORT, -5.2, 7.2, 0.4); else if (T.kind === "field") { T.crew = man(T, CREW, -6.9, 3.6, 0.7); paddles(T.crew); } }
    else if (T.group.userData.sign) T.shutUp = true;
    solid(T, true);
    if (g.userData.pool) { const q = g.userData.pool; T.pool = () => T.w(q.x, 0, q.z); }
    C.site = T; C.wash = C.wash || makeWash(ctx.scene); Block.dress(S, T);
}
const hochAt = T => (T.kind === "roof" ? [BASE.desk.x, 6.35, 0] : T.kind === "deck" ? T.post.hoch : [-4.6, 6.4, 0.6]);
function man(T, d, x, z, ry) { const p = spawnPerson(d.key, { colors: d.colors }); p.home = { x, z, ry }; stand(T, p); ctx.scene.add(p.obj); p.obj.name = "chopper_" + d.name.split(" ")[0]; T.people.push(p); return p; }
function stand(T, p) { p.obj.position.copy(T.w(p.home.x, (T.post && T.post.floor) || 0, p.home.z)); p.obj.rotation.set(0, T.h + p.home.ry, 0); }
/** Something to bump into (camWall: and the lens stays out of it, or behind her at the foot of the stairs it sat in the house): in a town it goes with the town, at the airport with the highway's chunks (as the airport's own do). */
function wall(T, x, z, r, camWall = false) {
    if (T.town !== "jfk") return ctx.town.addCollider({ x, z, r, kind: "house", camWall }); const n = ctx.world.highway.nearest(x, z, T.s, {}), c = { x, z, r, kind: "house", s: n.s, d: n.d }; (T.walls = T.walls || []).push(c); const ch = ctx.world.chunks && ctx.world.chunks.get(Math.floor(n.s / 200)); if (ch) ch.colliders.push(c); return c;
}
on("chunk:build", ({ chunk }) => { const T = C.site; if (T && T.walls) for (const c of T.walls) if (c.r > 0 && Math.floor(c.s / 200) === chunk.k) chunk.colliders.push(c); });
/** The airport comes and goes with the road: his stand goes with it (not while she is on her way to somewhere else). */
function standHere() {
    if (!live() || !ctx.airport || (ctx.town && ctx.town.active)) return; const T = C.site, jfk = T && T.town === "jfk"; if (T && !jfk) return; const at = ctx.airport.ready ? standAt() : null;
    if (jfk) { if (!at || at.exitS !== T.exitS || (!R.on && Math.abs(ctx.car.s - T.s) > JFK.near * 2)) drop(); return; }
    if (!at || (R.on && R.on.to.town !== "jfk") || Math.abs(ctx.car.s - at.s) > JFK.near || C.bad === at.exitS || !folk()) return; try { build("jfk"); arriveSite(); } catch (e) { C.bad = at.exitS; console.error("[chopper] jfk", e); }
}
/** The helicopter where it stands is solid (its body, its tail), up there it isn't: walkers and lenses go round it. */
function solid(T, on) {
    for (const c of T.hcols || []) c.r = 0; T.hcols = []; if (!on || !T.heli || T.kind !== "field") return; T.heli.obj.updateMatrixWorld(true);
    for (const [z, r] of [[1.0, 1.15], [-0.6, 1.2], [-2.6, 0.7], [-4.4, 0.5], [-5.9, 0.5]]) { const p = new THREE.Vector3(0, 0, z).applyMatrix4(T.heli.obj.matrixWorld), c = wall(T, p.x, p.z, r); if (c) T.hcols.push(c); }
}
bigThing(() => {
    const T = C.site; if (!T || !T.heli || R.on) return null; const o = T.heli.obj, h = o.rotation.y, at = z => ({ x: o.position.x + Math.sin(h) * z, z: o.position.z + Math.cos(h) * z }); if (T.kind !== "field") return null;
    return [Object.assign(at(0.1), { h, len: 5.2, half: 1.35, top: o.position.y + 3.5 }), Object.assign(at(-4.4), { h, len: 4.2, half: 0.6, top: o.position.y + 3.4 })];
});
/** A captain's cap (his mother bought it: it is a size too big) and the headset. */
function capOf(p) { const n = p.limbs && (p.limbs.Head || p.limbs.Body); if (!n) return; const k = new Bag(); k.cyl(0.235, 0.2, 0.09, "#FFFFFF", 0, 0.1, 0, {}, 16); k.cyl(0.2, 0.2, 0.07, "#1A237E", 0, 0.03, 0, {}, 16); k.box(0.24, 0.02, 0.13, "#151515", 0, 0.0, 0.21, { rx: 0.25 }); k.ball(0.03, "#FFD54F", 0, 0.05, 0.2, {}, 6); const o = k.build("HochCap"); o.position.y = topOf(p, n); o.position.z = 0.02; o.scale.setScalar(1.25); n.add(o); p.cap = o; }
/** How high the top of his hair is over where the hat is fastened (these people are cut in five: the head goes with the body). */
function topOf(p, n) { p.obj.updateMatrixWorld(true); const v = new THREE.Vector3(); let b = new THREE.Box3().setFromObject(p.obj); n.getWorldPosition(v); const top = Number.isFinite(b.max.y) ? b.max.y : p.obj.position.y + 1.6; return top - v.y - 0.09; }
/** The ground crew's two table-tennis paddles. */
function paddles(p) { for (const [a, c] of [["Arm_L", "#D63A34"], ["Arm_R", "#1565C0"]]) { const n = p.limbs && p.limbs[a]; if (!n) continue; const m = new THREE.Group(), f = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 14).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: c })), k = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.03), new THREE.MeshLambertMaterial({ color: "#C79A63" })); f.position.y = -0.2; m.add(f, k); m.position.set(0, -0.52, 0.06); n.add(m); } }
function drop() {
    Block.dress(S, null); const T = C.site; if (!T) return; C.site = null; if (C.carry && T.heli === C.carry.heli) { T.heli = null; T.people = T.people.filter(p => p !== C.carry.hoch); } if (R.on && (R.on.from === T || R.on.to === T)) { if (R.on.heli === T.heli) { T.heli = null; T.people = T.people.filter(p => p !== R.on.hoch); } }
    for (const c of T.cols) c.r = 0; for (const c of T.hcols || []) c.r = 0; disposeObj(T.group); if (T.group) T.group.traverse(o => { if (o.material && o.material.map && o.material.name === "") { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } }); if (T.heli) T.heli.dispose(); for (const p of T.people) p.obj.removeFromParent(); if (T.up) T.up.obj.removeFromParent(); Roof.gone(); unshoe();
}
on("town:enter", e => { C.exitS = e.exitS; if (!live()) return; if (SITES[e.town] || e.town === "manhattan") { const up = () => { try { build(e.town); arriveSite(); } catch (err) { console.error("[chopper] build", err); } }; if (e.drove) soon("chopper", up); else up(); } });
on("town:enter", e => { if (live() && e.town === "manhattan") try { Harbor.build(); } catch (err) { Harbor.drop(); console.error("[chopper] harbor", err); } });
on("town:leave", () => { drop(); Harbor.drop(); });
on("run:start", () => { abort("reset"); owe(); });
on("run:end", () => abort("reset"));
on("title", () => { abort("title"); });
/** She is coming in over this very town: what stands on its pad is the one she's in. */
function arriveSite() {
    const r = R.on, T = C.site; if (!r || !T || r.to.town !== T.town || r.phase === "walk") return;
    if (r.heli !== T.heli && T.heli) { T.heli.dispose(); T.heli = r.heli; } if (T.hoch && T.hoch !== r.hoch) { T.hoch.obj.removeFromParent(); T.people = T.people.filter(p => p !== T.hoch); }
    { const [x, z, ry] = hochAt(T); r.hoch.home = { x, z, ry }; } T.hoch = r.hoch; T.people.push(r.hoch); r.to = Object.assign(r.to, { group: T.group, pool: T.pool, w: T.w, pad: T.pad });
}

// ── the hangar: a played day wherever she is, not only when she happens to stand under it ──
hook("tick", dt => { if ((C.dayT = (C.dayT || 0) - dt) > 0) return; C.dayT = 5; if (live() && S.mine && !ctx.paused && (ctx.state === "playing" || ctx.state === "footRun")) Own.day(S); });
on("chopper:lost", () => { if (C.site && C.site.heli) C.site.heli.paint(...Own.paint(S)); });
on("boot", () => { try { if (ctx.highlife && ctx.highlife.addBill) ctx.highlife.addBill(Own.keeper(S)); } catch (e) { console.warn("[chopper] bills", e); } });
// ── from her first step up the stairs till she's down again she is busy: nobody rings, robs or stops her up there (a pickpocket took 30 coins from her belt over Avenue K) ──
ctx.addActivity("flight", () => !!R.on);
on("chopper:board", () => { try { const T = ctx.underworld && ctx.underworld.thief; if (T && T.phase === "approach") T.foil("wary"); } catch (e) { /* nobody there */ } });
// ── every frame she's near ──
let sock = 0, look = 0;
hook("tick", dt => {
    if (SWITCH.on && !ctx.view && (look -= dt) < 0) { look = 0.4; standHere(); } { const q = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car && ctx.car.pos; if (q) Harbor.tick(q); } const T = C.site; if (!T || ctx.view) return; const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car && ctx.car.pos; if (!me) return;
    const d = Math.hypot(me.x - T.at.x, me.z - T.at.z), near = d < 80, flying = !!R.on, t = ctx.time; sock += dt;
    if (T.group.userData.sock) { const w = flying && (R.on.phase === "spool" || R.on.phase === "lift" || R.on.phase === "land") ? 1 : 0.35; T.group.userData.sock.rotation.set(0.5 * (1 - w) + Math.sin(sock * 2.3) * 0.08, Math.sin(sock * 0.4) * 0.5 + 0.6, 0); }
    const night = ctx.atmos ? ctx.atmos.night || 0 : 0; if (T.group.userData.sign) T.group.userData.sign.material.emissiveIntensity = 0.15 + night * 0.6;
    for (const p of T.people) {
        if (flying && p === R.on.hoch) continue; p.obj.visible = d < 120; if (!near) continue;
        const h = p.obj.position, dx = me.x - h.x, dz = me.z - h.z, close = Math.hypot(dx, dz) < 7; if (p.lookAt && close) p.lookAt(me.x, me.z, 0.4);
        if (p === T.crew && flying && R.on.phase === "land") { p.update(dt, { cheer: true }); const s = Math.sin(t * 5); if (p.limbs.Arm_L) { p.limbs.Arm_L.rotation.z += s * 0.5; p.limbs.Arm_R.rotation.z -= s * 0.5; } } else p.update(dt, { sit: T.kind !== "field" && p === T.hoch, talk: !!C.talking && p === T.hoch });
    }
    if (C.shoe) { C.shoe.t += dt; C.shoe.obj.position.y = 0.03 + Math.abs(Math.sin(C.shoe.t * 2.4)) * 0.05; C.shoe.obj.rotation.y += dt * 0.9; }
    try { Block.tick(dt); Roof.tick(dt); } catch (e) { if (!C.err) { C.err = String(e); console.error("[chopper] block", e); } }
    if (T.kind === "deck" && !flying && !(pad() && pad().at()) && (T.lost = (T.lost || 0) + dt) > 1) { drop(); if (!shut()) Own.text(L.deckGone); return; }          // (she took the ship out, or lost it, or it's Shabbos: he doesn't wait in the air)
    if (T.away && !flying && ctx.time > T.away && Math.hypot(me.x - T.heli.obj.position.x, me.z - T.heli.obj.position.z) > 60) home(T);
    if (!flying && C.wash) C.wash.tick(dt, t, T.pad.x, T.pad.z, 0, 0);
});

// ── his business ──
function refuse() {
    if ((ctx.law && ctx.law.chasing) || (footF() && footF().chase)) return L.chased; if (!(C.site && C.site.kind === "deck") && storm()) return pick(L.storm); return "";          // (out at sea he takes her home in any weather)
}
/** The price in a row: hers flies for the fuel. */
const lab = (id, t) => t.replace(/· \d+ coins$/, `· ${Own.cost(S, id)} coins`);
/** Where he could take her from here: [{ id, label, to, exitS, price }] */
export function offers() { return offersNow().map(o => (S.ticket !== o.id ? o : Object.assign(o, { price: 0, label: o.label.replace(/· [\d,]+ coins$/, "· he owes you this one") }))); }
function offersNow() {
    const T = C.site; if (!T) return []; const out = [], to = TO[T.town]; let ex = null;
    if (T.town === "jfk") {          // (from the airport: whichever of the two is nearer comes first)
        for (const [id, t] of [["far", "midwood"], ["lake", "lakewood"]]) { const e = [ctx.town.exitOf(t, T.exitS - LAP + 61), ctx.town.exitOf(t, T.exitS)].filter(q => q != null && q > 0 && Math.abs(q - T.exitS) < JFK.reach && ctx.town.placement(t, q)).sort((a, b) => Math.abs(a - T.exitS) - Math.abs(b - T.exitS))[0]; if (e != null) out.push({ id, label: lab(id, L.where.far(PLACES[t])), to: t, exitS: e, price: Own.cost(S, id) }); }
        return out;
    }
    if (T.post) {          // (back through the cloud; or round the harbor)
        const h = ctx.town.home, e = C.homeS != null ? C.homeS : h && h.exitS; if (e != null) out.push({ id: T.post.id, label: L.where.far(PLACES.midwood).replace(/\d+ coins$/, `${Own.cost(S, T.post.id)} coins`), to: "midwood", exitS: e, price: Own.cost(S, T.post.id), sky: true });
        if (ROUND[T.town]) out.push({ id: "round", label: lab("round", L.where.harbor), to: T.town, exitS: null, price: Own.cost(S, "round") }); return out;
    }
    if (to && ctx.town.attached !== false && T.exitS != null) { const e = to === "lakewood" ? ctx.town.exitOf(to, T.exitS + 61) : ctx.town.exitOf(to, T.exitS - LAP + 61); ex = e != null && (to === "lakewood" ? e > T.exitS : e < T.exitS && e > 0) ? e : null; if (ex != null && !ctx.town.placement(to, ex)) ex = null; }
    if (ex != null) out.push({ id: "far", label: lab("far", L.where.far(PLACES[to])), to, exitS: ex, price: Own.cost(S, "far") });
    const J = ctx.town.attached !== false && T.exitS != null ? standAt() : null; if (J && Math.abs(J.s - T.exitS) < JFK.reach) out.push({ id: "jfk", label: lab("jfk", L.where.far(PLACES.jfk)), to: "jfk", exitS: J.exitS, price: Own.cost(S, "jfk") });
    if (T.town === "midwood") for (const p of openPosts()) out.push({ id: p.id, label: lab("far", L.where.far(p.name || PLACES[p.id])).replace(/\d+ coins$/, `${Own.cost(S, p.id)} coins`), to: p.town, exitS: null, price: Own.cost(S, p.id), sky: true });
    out.push({ id: "round", label: lab("round", L.where.round), to: T.town, exitS: T.exitS, price: Own.cost(S, "round") }); if (HALLS[T.town]) out.push({ id: "hall", label: lab("hall", L.hall.offer(L.hall.where[T.town], PRICE.hall)), to: T.town, exitS: T.exitS, price: Own.cost(S, "hall") }); return out;
}
async function talk() {
    const T = C.site; if (!T || C.talking || R.on) return; const p = T.hoch, io = { emoji: "🚁", person: p }; C.talking = true;
    try {
        if (!p) return void (await dlgSay("Hoch Air", T.away ? L.hall.away : L.shabbos, { emoji: "🚁" })); if (T.backLine) { T.backLine = false; await dlgSay(HOCH.name, pick(L.hall.back), io); } const no = refuse(); if (no) return void (await dlgSay(HOCH.name, no, io));
        let hi = S.met && Math.random() < 0.5 ? pick(L.bus) : S.met ? pick(L.hello) : L.hello[0]; if (S.met > 1 && ctx.roadster && ctx.roadster.mine && Math.random() < 0.5) hi = pick(L.luft); S.met = (S.met || 0) + 1; let why = false;
        for (;;) {
            const O = offers(), X = C.more.map(f => { try { return f(T); } catch (e) { return null; } }).filter(Boolean), rows = [...O.map(o => o.label), ...X.map(x => x.label), ...(S.permit || !S.roofs ? [] : [L.hall.cousin]), ...(S.mine || S.trips < OWN.after ? [] : [L.own.ask]), ...(S.mine && !S.gilt ? [L.own.gild(OWN.gold)] : []), ...(why || S.trips > 1 ? [] : [L.where.why]), L.where.no], i = await choose(HOCH.name, hi, rows, io); if (i == null || i < 0 || C.site !== T) return;
            if (rows[i] === L.where.no) return; const x = X.find(q => q.label === rows[i]); if (x) { if (await x.act(io)) return; hi = pick(L.hello); continue; } if (rows[i] === L.where.why) { why = true; hi = pick(L.whyPilot); continue; } if (rows[i] === L.own.ask) { const j = await choose(HOCH.name, L.own.pitch(OWN.price), [L.own.yes(OWN.price), L.where.no], io); if (j === 0) { const was = S.mine; hi = Own.buy(S); if (S.mine && !was) T.heli.paint(...Own.paint(S)); } else hi = pick(L.hello); continue; }
            if (rows[i] === L.own.gild(OWN.gold)) { hi = Own.gild(S); T.heli.paint(...Own.paint(S)); continue; }
            if (rows[i] === L.hall.cousin) { const j = await choose(HOCH.name, `${Roof.offerLine()}`, [`Take one · ${Roof.price()} coins`, L.where.no], io); hi = j === 0 ? Roof.buyPermit(S) : pick(L.hello); continue; }
            if (O[i].id === "hall") await dlgSay(HOCH.name, pick(L.hall.warn), io);
            const r = await book(O[i].id, io); if (r) return void (await dlgSay(HOCH.name, r, io)); return;
        }
    } finally { C.talking = false; }
}
/** A trip she paid for and never got (the game closed in the air, the title, a machine that wouldn't start): he owes her THAT trip, one free one. Never
 *  coins: she may have paid less than the price (a discount) or with a card, and coins handed back would be made of nothing. */
function owe() {
    if (!S.air) return; S.ticket = S.air; S.air = ""; saveSoon();
    if (ctx.phone && ctx.phone.text) setTimeout(() => { try { ctx.phone.text({ from: "HOCH AIR", emoji: "🚁", msg: "We never got there. I had my eyes closed, but I noticed. The next one like it is on me.", dur: 5 }); } catch (e) { /* no phone */ } }, 6000);
}
/** She goes: the form, the coins, up. → "" or why not. */
export async function book(id, io = null) {
    const T = C.site, o = offers().find(q => q.id === id); if (!T || !o || R.on) return "Not today."; if (T.away) return L.hall.away; if (wallet.coins < o.price && !(ctx.bank && ctx.bank.canPay && ctx.bank.canPay(o.price))) return L.broke;
    if (io) await dlgSay(HOCH.name, pick(L.form), io); if (C.site !== T || !ctx.foot.active) return "";
    const w0 = wallet.coins, r = buyExtra("chopper", o.id, o.price); if (!r.ok) return L.broke; if (S.ticket === o.id) S.ticket = ""; S.air = o.id; S.spent += o.price; S.trips++; saveSoon(); emit("stat", { id: "chopperTrips", n: 1 }); tone(988, 0.08, "square", 0.05);
    if (fly(Object.assign({}, o, { price: w0 >= o.price ? w0 - wallet.coins : 0 }))) {          // (price from here on: what left her pocket; a card or the bank paid = 0, and then he owes her a trip, not coins)
        if (o.id !== "hall" && !o.sky && ctx.mp && ctx.mp.event) try { ctx.mp.event("chopper", { t: T.town, id: o.id }); } catch (e) { /* alone */ } return ""; } owe(); return "Something's stuck. Not me. Come back in a minute.";
}
/** 👯 Somebody near has booked: for half a minute the ✋ by the desk says "go along with her" (one small event a trip). */
on("mp:event", e => { if (e && e.k === "chopper" && !e.late && e.d && C.site && e.d.t === C.site.town && ["far", "round", "jfk", "lake"].includes(e.d.id)) C.call = { name: String((e.peer && e.peer.name) || "your friend").slice(0, 24), id: e.d.id, at: ctx.time }; });
const calling = () => (C.call && C.site && !R.on && C.site.hoch && ctx.time - C.call.at < 26 && offers().some(o => o.id === C.call.id) ? C.call : null);
function goAlong() { const c = calling(), o = c && offers().find(q => q.id === c.id); if (!o) return false; C.call = null; S.guest++; saveSoon(); return fly(o, c.name); }
function fly(o, guest = "") {
    if (o.sky) return flySky(o); const T = C.site, hall = o.id === "hall", round = o.id === "round" || hall, to = hall ? hallAt(T.town) : round ? T : siteAt(o.to, o.exitS); if (!to) return false; const P = T.town === "jfk" ? null : placer(T.town, T.exitS);
    const over = hall ? HALLS[T.town].over.map(([x, z]) => P.w(x, z)) : null, path = hall ? hop(T.pad, over, to.pad, FLY) : round ? around(T.pad, ROUND[T.town].map(([x, z]) => P.w(x, z)), FLY) : between(ctx.world.highway, T.pad, to.pad, FLY); const home = T.town === "midwood" && ctx.town.spot && ctx.town.spot("luluHome");
    if (!round && o.to !== "jfk" && ctx.town.load) ctx.town.load(o.to); unshoe(); solid(T, false);
    return takeOff({ guest, from: T, to, path, round, heli: T.heli, hoch: T.hoch, wash: C.wash, homeAt: home ? { x: home.x, z: home.z } : null, done: landed });
}

/** Through the cloud: the first half ends in the white, the second begins there over the other town. */
function flySky(o) {
    const T = C.site, away = o.to !== "midwood", post = away ? POSTS[o.id] : T.post, P = placer(T.town, T.exitS), pts = (away ? SKY.midwood : post.cloud.slice().reverse()).map(([x, z]) => P.w(x, z)), path = sky(T.pad, pts, false, FLY); if (away) C.homeS = T.exitS;
    const e = pts[pts.length - 1], home = away && ctx.town.spot && ctx.town.spot("luluHome"); unshoe(); solid(T, false); ctx.town.load(o.to);
    const ahead = () => (away ? ctx.town.prebuildFar(o.to, 4) : ctx.town.prebuild("midwood", o.exitS, 4));
    return takeOff({ sky: "out", from: T, to: { town: o.to, kind: "cloud", pad: { x: e.x, y: 20, z: e.z, h: 0 } }, path, heli: T.heli, hoch: T.hoch, wash: C.wash, homeAt: home ? { x: home.x, z: home.z } : null, ahead, through: (r, ok) => through(r, o, T, post, ok), done: landed });
}
/** In the white: the towns change places (or, if the other one never stood up: back down where she came from, and her coins with her). */
function through(r, o, T, post, ok) {
    const back = !ok, to = back ? T.town : o.to, far = to !== "midwood", { heli, hoch, view } = r; C.carry = { heli, hoch }; detach(r);
    try {
        if (back) { wallet.add(o.price); S.spent -= o.price; if (!o.price) S.ticket = o.id; S.air = ""; saveSoon(); }
        const W = far ? (x, z) => ({ x: post.origin.x + x, z: post.origin.z + z }) : placer("midwood", back ? T.exitS : o.exitS).w, c = far ? post.cloud : SKY.midwood.slice().reverse(), a = W(...c[0]), b = W(...c[1]), at = { x: a.x, z: a.z, h: Math.atan2(b.x - a.x, b.z - a.z) };
        if (!back) { if (!change({ town: to, exitS: far ? null : o.exitS, at: () => at })) throw new Error("no town on the other side"); park(POSTS.manhattan.origin); if (far && post.kind === "deck") build(to); }
        const N = C.site; if (!N) throw new Error("no pad on the other side"); const path = sky(N.pad, c.slice().reverse().map(([x, z]) => W(x, z)), true, FLY); solid(N, false);
        if (!takeOff({ sky: "in", from: { town: to, kind: "cloud", pad: { x: at.x, y: 0, z: at.z, h: at.h }, w: N.w }, to: N, path, heli, hoch, view, see: W(...(far ? post.see : [-60, 60])), wash: C.wash, done: landed })) throw new Error("no second half"); arriveSite(); C.carry = null;
        if (back) setTimeout(() => { if (R.on) say(hoch.obj, L.cloudBack, 5); }, 2600);
    } catch (e) { console.error("[chopper] cloud", e); C.carry = null; gone(); document.body.classList.remove("ch-fly"); heli.dispose(); hoch.obj.removeFromParent(); if (ctx.onegame && ctx.onegame.home) ctx.onegame.home(); }
}

// ── afterwards ──
function landed(q) {
    const T = C.site, F = footF(); if (T && T.kind === "deck" && !(pad() && pad().arrive()) && ctx.coney && ctx.coney.go) ctx.coney.go("boardwalk");          // (the ship was towed under them? then the boardwalk) if (!T || !T.heli) { const h = R.last; if (h) h.dispose(); }
    if (q) S.air = ""; else owe(); if (q && q.how === "roof" && T) return stuck(T, q.to); if (T && T.hoch) stand(T, T.hoch); if (!q) return back(); if (T) solid(T, true); const me = ctx.foot.person && ctx.foot.person.obj; if (ctx.foot.clearSay && T && T.hoch) ctx.foot.clearSay(T.hoch.obj); if (q.how === "perfect" || q.how === "pool") S[q.how]++; saveSoon();
    if (T && T.town === "midwood" && T.kind === "roof" && !S.told && ctx.phone && ctx.phone.text) { S.told = 1; saveSoon(); setTimeout(() => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: pick(L.ima), dur: 5 }); } catch (e) { /* no phone */ } }, 9000); }
    if (q.how === "guest") return void setTimeout(() => say(me, pick(L.guest.bye), 3.4), 900);
    if (q.how === "perfect") return void setTimeout(() => say(me, pick(L.shoeKept), 3.2), 900); if (T && T.kind === "deck") return void setTimeout(() => say(me, pick(L.shoeSea), 3.6), 900); if (T && F) dropShoe(T, F);
}
/** On the wedding hall: it stays up there and so does he, till somebody comes with a ladder truck. She has other company. */
function stuck(T, to) { T.away = ctx.time + ROOF.back; T.people = T.people.filter(p => p !== T.hoch); const p = T.hoch; T.up = p; T.hoch = null; p.obj.position.copy(to.w(1.9, to.pad.y, 0.6)); p.obj.rotation.set(-Math.PI / 2, to.h, 0); Roof.meet(S, to.w(to.front[0], 0, to.front[1])).catch(e => console.error("[chopper] roof", e)); }
/** …and he is back at his desk, and it is back on its letter. */
function home(T) { T.away = 0; back(); if (T.up) { T.hoch = T.up; T.up = null; T.people.push(T.hoch); stand(T, T.hoch); T.backLine = true; } }
/** It is not where it stood (an aborted trip): put it back on its pad. */
function back() { const T = C.site; if (T && T.heli) { T.heli.setSpin(0); T.heli.obj.position.set(T.pad.x, T.pad.y, T.pad.z); T.heli.obj.rotation.set(0, T.h + HELI_H[T.town], 0); solid(T, true); } }
/** The wind had one of her shoes. It lies a few steps off; finding it is part of the price. */
function dropShoe(T, F) {
    unshoe(); const spots = T.kind === "roof" ? [[-7.6, 9.0], [2.6, 11.2], [10.4, 10.6], [-11.6, 11.4]] : [[-2.4, 12.6], [7.2, 6.4], [-7.6, 8.8], [3.4, 15.4]], q = spots.map(p => T.w(p[0], 0, p[1])).filter(p => Math.hypot(p.x - F.pos.x, p.z - F.pos.z) > 4), at = pick(q.length ? q : [T.w(...[0, 0, 11])]);
    const obj = buildShoe(); obj.position.copy(at); ctx.scene.add(obj); C.shoe = { obj, t: 0, town: T.town }; setTimeout(() => { const me = ctx.foot.person; if (C.shoe && me) say(me.obj, pick(L.shoe), 3.6); }, 700); emit("chopper:shoe", { x: at.x, z: at.z });
}
function unshoe() { if (C.shoe) { disposeObj(C.shoe.obj); C.shoe = null; } }
function wear() { if (!C.shoe) return; unshoe(); S.shoes++; saveSoon(); tone(520, 0.1, "triangle", 0.08); tone(780, 0.12, "triangle", 0.07, 0, 0.09); const me = ctx.foot.person; if (me) say(me.obj, C.site && C.site.town === "lakewood" && Math.random() < 0.5 ? L.shoeBus : pick(L.shoeOn), 3.6); emit("chopper:shoed", {}); }

on("boot", () => {
    if (!SWITCH.on || !ctx.foot || !ctx.foot.addSpot) return; Own.phone(S); hookSeat(); Block.hookSpots(); if (ctx.foot.hushSay) ctx.foot.hushSay(hush);
    ctx.foot.addSpot({ r: 3.0, short: "TALK", pos: () => { const T = C.site; if (!T || R.on || !live()) return null; const p = T.hoch ? T.hoch.obj.position : T.w(BASE.desk.x, 0, 7.6); return { x: p.x, z: p.z }; }, label: () => (C.site && C.site.hoch ? L.hot : C.site && C.site.away ? "Hoch Air" : L.shut), act: talk });
    ctx.foot.addSpot({ r: 5.5, short: "GO ALONG", first: true, pos: () => (calling() ? C.site.w(-3.8, 0, C.site.kind === "roof" ? 9 : 7.4) : null), label: () => { const c = calling(); return c ? L.guest.hot(c.name) : null; }, act: goAlong });
    ctx.foot.addSpot({ r: 2.2, short: "PICK UP", first: true, pos: () => (C.shoe && !R.on ? { x: C.shoe.obj.position.x, z: C.shoe.obj.position.z } : null), label: () => L.shoeHot, act: wear });
    ctx.foot.addSpot({ r: 2.4, short: "TALK", pos: () => { const T = C.site; return T && T.crew && !R.on ? { x: T.crew.obj.position.x, z: T.crew.obj.position.z } : null; }, label: () => ({ jfk: L.perlHot, manhattan: L.mortHot })[C.site && C.site.town] || "Shimmy, ground crew", act: () => { const T = C.site; if (T && T.town === "jfk") return void say(T.crew.obj, Math.random() < 0.2 ? L.perlJfk[0] : pick(L.perl), 5); if (T && T.town === "manhattan") return void say(T.crew.obj, pick(L.mort), 5); if (T && T.crew) say(T.crew.obj, Math.random() < 0.34 ? L.crewTwo : pick(L.crewHello), 4.6); } });
    addTouchButton({ id: "ch_view", emoji: "👁", label: "VIEW", action: "camera", visible: () => !!R.on && (R.on.phase === "fly" || R.on.phase === "land") });
    if (ctx.pins && ctx.pins.add) for (const t of Object.keys(SITES)) { const p = inTown(t, t === "midwood" ? BASE.desk.x : 0, 8.6); try { ctx.pins.add({ id: `${t}:chopper`, town: t, local: [Math.round(p.x), Math.round(p.z)], cat: "town", icon: "🚁", name: "Hoch Air", sub: t === "midwood" ? "a helicopter to Lakewood, JFK or Manhattan" : "a helicopter to Midwood or JFK", good: () => "It goes up. It comes right back down." }); } catch (e) { console.error("[chopper] pin", e); } }
});

ctx.chopper = { get on() { return live(); }, get flying() { return !!R.on; }, get phase() { return R.on ? R.on.phase : ""; }, sites: () => [...Object.keys(SITES), "jfk", ...Object.keys(POSTS)], site: () => C.site, siteAt, offers, book, more: C.more, gold: Gold, debug: { S, C, R, FLY, build, drop, talk, fly, landed, wear, abort, show: showDebug, Block, Roof, Own, Harbor, goAlong, calling, home: () => home(C.site) } };
