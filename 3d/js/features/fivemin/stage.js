// features/fivemin/stage.js — WHAT A CHAPTER CAN ASK OF THE WORLD: set a beat up from nothing (setup), questions (COND), deeds (ACT). The words and the order are in ch1.js.
import * as THREE from "three";
import { input } from "../../input.js";
import { ctx, hook, on, setState } from "../../core/ctx.js";
import { startRun } from "../../core/driving.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import * as talk from "./talk.js";
import { facts, S } from "./state.js";
import { ensureModels } from "../../models.js";
import { shared } from "../../core/save.js";
import * as P from "./props.js";
import * as CARD from "./card.js";
import * as NIGHT from "./nightdrive.js";
import "./guard.js";
import "./lap.js";
import * as FREE from "./free.js";
import "./spray.js";
import { letGo } from "./acting.js";
import { tower, enterTower, down } from "./tower.js";
import * as X from "./sound.js";
import { luluReady } from "./neighbors.js";
import { makeRoad, GUST } from "./nightroad.js";
import * as day from "./day.js";
import * as coast from "./coast.js";
import * as night from "./night.js";
import * as garage from "./garage.js";
import * as dish from "./dish.js";
import * as thumbs from "./thumbs.js";
import { rainLoop } from "../atmos/sfx.js";
import { setSeasonPin, setColdPin } from "../life/common.js";
import { WIND } from "../life/wind.js";
import { LEAVES } from "../atmos/life.js";
import { again } from "./loading.js";
import * as curtain from "../../core/curtain.js";

/** The light's place on the lap she plays (the sea is drawn only here), where the car stops for it, the board Midwood sees, the tree on the way ahead. */
export const AT = { light: 15080, d: 40, park: 15066, board: 15520, walk: 17560, start: 18800, tree: 19640 };
/** "Five minutes, I said.": only while Mirel is this far off (m); one that is still waiting for quiet hands nearer than `late` isn't said any more. */
const ALONE = { from: 300, late: 220 };
/** "Here. Stop here.": from so far before the light (m) to so far, or not at all. */
const STOP = { from: 310, to: 130 };
const W = { on: false, night: false, load: null, mirel: null, mode: "", lit: false, flash: 6, lag: 0, tail: 0, t: 0, honk: 0, things: [], road: null, day: null };
export const world = W;
const _p = {}, _v = new THREE.Vector3(), road = () => ctx.world.highway;
const at = (s, d) => { const p = road().point(s, d, {}); return new THREE.Vector3(p.x, 0, p.z).setComponent(1, 0); };
const hAt = s => road().at(s, _p).h;
const scene = () => (W.road ? W.road.set.scene : ctx.scene);
/** The road at night is a stage of its own (nightroad.js): it comes with a beat that's driven, and goes before anything else is shown. */
const dayOff = () => { if (W.day) { W.day.dispose(); W.day = null; } };
function roadOff() { if (!W.road) return; const r = W.road; W.road = null; r.dispose(); }
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ── the white / black over everything ──
let veil = null;
export function fade(to, sec = 1, col = "#000") {
    if (!veil) { veil = document.createElement("div"); veil.id = "smVeil"; veil.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;z-index:25"; document.body.appendChild(veil); }
    veil.dataset.to = to; veil.style.background = col; const from = +veil.style.opacity || 0; let t = 0; if (from >= 0.999 && to < 1 && sec > 0) curtain.behind(); else if (to < 1) curtain.open();      // (out of the dark: first everything onto the graphics card, core/curtain.js)
    if (sec <= 0) { veil.style.opacity = to; if (to >= 1) curtain.shut(); return Promise.resolve(); }
    return new Promise(res => { W.fades = { step(dt) { if (curtain.waiting()) return; t += dt; const k = Math.min(1, t / sec); veil.style.opacity = from + (to - from) * k; if (k >= 1) { W.fades = null; if (to >= 1) curtain.shut(); res(); } } }; });
}
/** From whatever colour the last picture went out in, slowly to black, and a breath there: between two chapters, and after the last scene there is. */
export function rest(sec = 1.8, still = 1.2) {
    const from = (veil && getComputedStyle(veil).backgroundColor.match(/\d+/g) || [0, 0, 0]).map(Number), had = veil ? +veil.style.opacity : 0; if (had < 0.99) return fade(1, sec).then(() => rest(0.01, still)); let t = 0;
    return new Promise(res => { W.fades = { step(dt) { t += dt; const k = Math.max(0, 1 - t / sec); veil.style.background = `rgb(${from.slice(0, 3).map(v => Math.round(v * k)).join(",")})`; if (t >= sec + still) { W.fades = null; res(); } } }; });
}

// ── things in the world ──
const put = (id, make, s, d, turn = 0, y = 0) => { drop(id); const g = make(), p = at(s, d); g.position.set(p.x, y, p.z); g.rotation.y = hAt(s) + turn; g.userData.sm = id; scene().add(g); W.things.push(g); return g; };
const drop = id => { for (const g of W.things.filter(q => q.userData.sm === id)) { g.removeFromParent(); g.traverse(o => { if (o.isMesh && !o.userData.shared) { o.geometry.dispose(); } }); W.things.splice(W.things.indexOf(g), 1); } };
export function clear(veiled = false) { for (const g of [...W.things]) drop(g.userData.sm); loadOff(); mirelTo("none"); if (veil && !veiled) { veil.style.opacity = 0; curtain.open(); } curtain.drop(); roadOff(); dayOff(); placeOff(); letGo(); CARD.clear(); W.fades = null; W.night = W.on = W.lit = W.itself = false; H.prompt(""); for (const f of W.off || []) f(); W.off = []; }

// ── the load on the trunk ──
function loadOn() { if (W.load) return; const g = W.load = P.load(); g.position.set(0, 0.98, -1.5); ctx.car.tilt.add(g); }
function loadOff() { if (W.load) { W.load.removeFromParent(); W.load = null; } }

// ── Mirel ──
/** where: "walk" (along the white line toward Midwood) | "wait" | "car" | "none" */
export function mirelTo(where, o = {}) {
    if (where === "none") { if (W.mirel) { W.mirel.obj.removeFromParent(); if (ctx.car.attached && ctx.car.attached.passenger === W.seat) ctx.car.attach("passenger", null); } W.mode = "none"; return; }
    const m = W.mirel || (W.mirel = P.mirel()), ob = m.obj; ob.removeFromParent(); ob.visible = true; /* (she may have gone in at a door last) */ if (ctx.car.attached && ctx.car.attached.passenger === W.seat) ctx.car.attach("passenger", null);
    W.mode = where; m.look(null); m.pose5(where === "car");
    if (where === "car") { W.seat = W.seat || new THREE.Group(); W.seat.add(ob); ob.position.set(0, -0.33, 0.02); ob.rotation.set(0, 0, 0); ctx.car.attach("passenger", W.seat); return; }
    scene().add(ob); const p = o.at || at(o.s || AT.walk, o.d != null ? o.d : -8.7); ob.position.set(p.x, 0.03, p.z); ob.rotation.set(0, o.h != null ? o.h : hAt(AT.walk), 0); W.ms = o.s || AT.walk;
}
const besideCar = side => { const c = ctx.car, x = -Math.cos(c.h), z = Math.sin(c.h); return new THREE.Vector3(c.pos.x + x * side, 0, c.pos.z + z * side); };
function mirelTick(dt) {
    const m = W.mirel; if (!m || W.mode === "none") return; const o = m.obj, me = talk.speaking() === "mirel", c = ctx.car;
    // (two headlights straight in her face: she stops and holds a hand up against them until they've gone by)
    if (W.mode === "walk" && W.road && c.s > W.ms - 4 && far(c.pos, o.position) < 46) { const q = m.def && m.def.poses; if (q && q.up && !q.glare) q.glare = { ...q.up, spine: [0, 0, 0], neck: [0, 0, 0], head: [0.04, 0, 0] }; if (!W.glare) { W.glare = true; m.pose("glare", 0.35); } m.face(c.pos.x, c.pos.z, dt, 5); m.update(dt, {}); return; }
    if (W.glare) { W.glare = false; m.pose5(false); }
    if (W.mode === "walk") { W.ms += 0.95 * dt; const p = at(W.ms, -8.7); o.position.set(p.x, 0.03, p.z); o.rotation.y = hAt(W.ms); if (W.armUp > 0) W.armUp -= dt; m.update(dt, { walk: 0.95, wave: W.armUp > 0 }); return; }
    if (W.mode === "own") return;          // (the place itself says where she goes: eighth.js)
    if (W.mode === "path") {        // she goes round to a place, then `then`
        const g = W.path[0], dx = g.x - o.position.x, dz = g.z - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, (W.pace || 1.35) * dt); if (d > 1e-3) { o.position.x += dx / d * s; o.position.z += dz / d * s; m.face(g.x, g.z, dt, 6); }
        m.update(dt, { walk: W.pace || 1.35 }); if (d < 0.06) { W.path.shift(); if (!W.path.length) { const f = W.then; W.mode = "wait"; if (f) f(); } } return;
    }
    if (W.mode === "car") { const wipe = W.wipe > 0; if (wipe) W.wipe -= dt; m.update(dt, { sit: true, talk: me, point: false }); if (wipe && !W.wiped) { W.wiped = true; m.act("wipe"); } if (!wipe) W.wiped = false; return; }
    const h = ctx.car.pos; m.face(h.x, h.z, dt, 4); m.look(_v.set(h.x, 1.1, h.z)); m.update(dt, { talk: me });
}

// ── every frame ──
hook("tick", dt => {
    if (!W.on) { if (W.fades) W.fades.step(dt); thumbs.tick(/^sm/.test(ctx.state)); /* (sm…: one thing by itself, try.js) */ return; } if (ctx.paused) return; const G = ctx.G; W.t += dt;
    if (G) { G.hearts = G.maxHearts; G.noPullOver = false; } if (W.fades) W.fades.step(dt); mirelTick(dt);
    if (W.road && ctx.state === "playing") {
        const R = W.road, c = ctx.car, m = W.mirel && /walk|wait|path/.test(W.mode) ? W.mirel.obj.position : null, d = m ? far(c.pos, m) : 1e9; R.set.show(); R.update(dt, d < 25 ? m : null); R.find(W.mode === "walk" || W.mode === "wait" ? m : null, d, W.t);
        if (W.mode === "walk") for (const q of [185, 95]) if (d < q && d > q * 0.6 && !W["saw" + q]) { W["saw" + q] = 1; R.strike(0.75, q > 100 ? 0.3 : 0.55); }      // (twice in a flash: something yellow, by the road. The second time it has legs)
        // (the light: said in time to stop for it. Past it: said as soon as it's behind her, once; whoever drives on all the same hears it once more, and the car turns round: NIGHT.home)
        if (S.beat === "ride" && !W.here && c.s < AT.light + STOP.from && c.s > AT.light + STOP.to && Math.cos(c.h - hAt(c.s)) < 0 && talk.idle()) { W.here = 1; talk.say("wwhere"); }
        if (c.s < AT.light - NIGHT.NEAR.light.over && W.run && !W.over) { W.over = c.s; if (!W.overs) { W.overs = 1; talk.say(facts().mirel === "car" ? "drovebylight" : "backlight"); } } else if (c.s > AT.light - 20) W.over = 0;
        if (c.s > AT.tree - 22 && W.run && !W.stop) { W.stop = 1; talk.say("tree"); }
        back(dt, c);
    }
    if (W.place && ctx.state === "playing") { W.says = talk.speaking(); W.place.tick(dt); }
    if (W.day && ctx.state === "playing") { W.day.tick(dt); day.later(); }
    if (!W.itself) CARD.tick(dt); /* (season 2: a scene there brings its own words and its own clock) */ if (W.run) W.run.tick(dt, W.itself); thumbs.tick(true);
});
/** Mirel is in the car, and hasn't yet said that one can drive (and nobody has driven): the car doesn't set off by itself into the middle of it. */
function belt() {
    if (!W.run || !facts() || S.beat !== "ride") { W.belt = null; return false; } const b = W.belt; if (!b) return true; if (b.ok) return false; return talk.log.indexOf("drivenow", b.n) < 0 || !!talk.speaking();
}
/** 1.5, and she drives it the other way: after three seconds of that whoever is in the car says so, and again much later. Not where she only goes back to somebody standing there, and not between a question and its answer (gap). */
const BACK = { road: ["wrongway", "lwotherway"], ride: ["wwnohurry", "wwotherway"], alone: ["lwotherway", "wrongway"], after: 3, again: 22, gap: 0.3 };
function back(dt, c) {
    const say = BACK[S.beat], v = W.backS == null || dt <= 0 ? 0 : (c.s - W.backS) / dt; W.backS = c.s; if (!say || !W.run || !facts()) return; W.backT = Math.max(0, W.backT - dt);
    W.back = v > 4 && v < 90 && c.s > AT.light + 40 && !(W.mirel && /walk|wait|path/.test(W.mode) && c.s < W.ms + 4) ? W.back + dt : 0;
    W.backI = talk.idle() ? W.backI + dt : 0; if (W.back > BACK.after && !W.backT && W.backI > BACK.gap) { talk.say(say[W.backs++ % say.length]); W.backT = BACK.again; }
}
/** On the highway: so many metres on, in the lane. By day the way they're going, at night towards the light (past it: back), and never into the tree. */
const along = m => { const c = ctx.car, d = W.day ? 1 : c.s < AT.light - NIGHT.NEAR.light.stop ? 1 : -1, s = W.day ? c.s + m : Math.min(c.s, AT.tree - 30) + d * m, p = road().point(s, d * 1.8, {}); return { x: p.x, z: p.z, h: p.h + (d < 0 ? Math.PI : 0) }; };
hook("controls", (ctl, dt) => { if (!W.on) return; W.waits = false; wheel(ctl, dt); FREE.tick(ctl, dt, input, { hold: W.hold, wait: W.waits, beat: S.beat, road: W.day || W.road ? along : null }); });
function wheel(ctl, dt) {
    if (W.day) return W.day.controls(ctl, dt); if (W.place) W.place.controls(ctl, dt); if (W.hold) { ctl.throttle = 0; ctl.brake = 1; ctl.hold = true; }
    if (W.road && !W.hold && NIGHT.tree(ctl, dt, AT.tree, () => { const l = facts().mirel === "car" ? ["wwnohurry", "wwotherway"] : ["lwotherway", "wrongway"]; if (talk.idle() && !l.some(q => talk.log.includes(q))) talk.say(l[0]); })) return;      // (a tree is a tree: she turns round)
    if (W.road && !W.hold && NIGHT.home(ctl, dt, AT.light, W.over, () => { if (W.overs < 2) { W.overs = 2; talk.say(facts().mirel === "car" ? "wwnohurry" : "lwotherway"); } })) return;
    // (whoever stops for her and keeps the foot on the brake stands there. The same pedal backs up, so the car left her again, and the story went on without her. Somebody who has gone too far still backs up to her: until they're beside her)
    if (ctl.brake > 0.05 && (S.beat === "road" || S.beat === "hitch") && W.mirel && (W.mode === "walk" || W.mode === "wait")) { const c = ctx.car, q = W.mirel.obj.position, x = q.x - c.pos.x, z = q.z - c.pos.z; if (Math.hypot(x, z) < 60 && x * Math.sin(c.h) + z * Math.cos(c.h) > -3) ctl.hold = true; }
    // (alone: she has driven past her. The car went back there by itself and stood beside her for good, because nobody gets in any more)
    if (W.road) NIGHT.controls(ctl, dt, { her: S.beat !== "alone" && (W.mode === "walk" || W.mode === "wait") ? W.ms : null, light: AT.light, wait: (W.waits = belt()) });
    if (W.road) ctl.steer = Math.max(-1, Math.min(1, ctl.steer + W.road.push * GUST.steer));
    if (!W.load) return; W.lag += (ctl.steer - W.lag) * Math.min(1, dt * 3.4); W.tail += (W.lag - W.tail) * Math.min(1, dt * 1.7); ctl.steer = Math.max(-1, Math.min(1, W.lag * 1.12 - W.tail * 0.24)); ctl.throttle *= 0.86; ctl.brake *= 0.82;      // (heavy behind: it answers late and swings on)
    W.load.rotation.z = (W.lag - W.tail) * 0.09; W.load.rotation.x = Math.max(-0.05, Math.min(0.05, (ctx.car.accelLong || 0) * 0.004));
}
hook("damage", () => (W.on ? false : undefined), 100);
hook("prerender", () => {
    if (!W.on) return; const L = ctx.landmarks && ctx.landmarks.debug.LIVE.get("lighthouse"); if (!L) return;
    if (L.sm !== W.lit) { L.sm = W.lit; L.group.traverse(o => { if (o.name === "landmark-lit") o.visible = W.lit; }); }
}, 5);
hook("prerender", (dt, cam) => { if (W.on && W.day && ctx.state === "playing") { day.ungild(); W.day.view(ctx.paused ? 0 : dt, cam || ctx.camera); W.day.gild(); /* (the lens first: the gold along an edge goes by where one looks from. Behind the pause menu, too: without it the sky turned green there. Never twice without taking it off) */ } }, -60);
hook("tick", day.ungild, 1000);
on("honk", () => { W.honk = W.t; if (W.day) W.day.honk(); });
on("chunk:build", ({ chunk }) => { if (!W.on) return; chunk.coins.length = 0; if (chunk.hearts) for (const h of chunk.hearts) { h.taken = true; if (h.obj) h.obj.visible = false; } });
/** Nobody else in these pages talks, pops up or drives by at one in the morning. */
export function hushWorld() { setSeasonPin("summer"); setColdPin(false); LEAVES.on = false; for (const k in WIND.leaves) WIND.leaves[k] = 0; WIND.drift = 0; H.setPopupGate(() => true); if (ctx.foot.hushSay) ctx.foot.hushSay(() => W.on); }

function sky(night) {
    const D = ctx.atmos.debug; W.night = night; D.time(night ? "night" : "golden"); D.freeze(true); D.weather(night ? "rain" : "clear", 1); if (ctx.traffic) { ctx.traffic.config.enabled = !night; if (night) ctx.traffic.clear(); } D.settle();
    for (const ch of ctx.world.activeChunks()) { ch.coins.length = 0; if (ch.coinMesh) ch.coinMesh.visible = false; }
}
function dress() { put("board", P.board, AT.board, -11.4, 0); put("tree", P.fallen, AT.tree, 0, Math.PI); }
let from = null;
hook("runStart", G => { if (!from) return; const f = from; G.introStart = () => { place(f); return true; }; }, -200);
function carAt(s, d, dir = -1) { const p = road().point(s, d, {}), c = ctx.car; c.place(p.x, p.z, p.h + (dir < 0 ? Math.PI : 0)); c.s = s; c.d = d; c.vx = c.vz = c.vF = 0; ctx.world.dir = dir; }
function place(f) {
    if (f.car) carAt(f.car.s, f.car.d != null ? f.car.d : -1.9, f.car.dir || -1); if (f.day) { const c = ctx.car, v = 26; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; } if (f.park) carAt(AT.park, 12.4);
    setState("playing"); if (ctx.cam) ctx.cam.snap();
}
const cast = async () => { const h = shared.get().luluHairStyle; await ensureModels(["npcWoman", "luluPerson", "dinaPerson", "fiveMirel"]); await luluReady(); await ensureModels(["town_minivan"]).catch(() => { /* a box will do */ }); if (h) await ensureModels(["luluPerson_" + h]).catch(() => { /* not a style of its own */ }); };
/** Scenes that bring a place of their own: from: { set: … } (night.js has several). */
export const SETS = { garage, dish }, PLACES = {};
/** A later chapter brings its own questions, deeds and places (index.js › LATER). A name belongs to one chapter only: she can begin again from the front in the same visit, and there it has to mean what it meant. */
export function extend(m) { for (const [to, more] of [[COND, m.COND], [ACT, m.ACT], [PLACES, m.PLACES], [SETS, m.SETS]]) for (const k in more || {}) { if (to[k] && to[k] !== more[k]) console.error("[story] two things are called", k); else to[k] = more[k]; } }
const placeOff = () => { if (W.place) { const p = W.place; W.place = null; p.dispose(); } };
/** A beat out of nothing: where, which sky, who and what. */
/** Which sounds are fetched while she is where: the place itself and the one after it; everything else is let go. */
const HEARD = { day: ["day", "home"], home: ["home", "road"], road: ["road", "tower"], rope: ["tower", "lamp"], lamp: ["lamp", "road"], town: ["town"], none: [] };
export function fetchSounds(at) { for (const k in X.NEEDS) if (HEARD[at].includes(k)) X.load(k); else X.free(k); }
/** How many lamps of its own a place puts into the world. */
export const lampsOf = f => (f.place && PLACES[f.place] && PLACES[f.place].lamps) || 0;
/** What a beat needs before it can begin. (quietly: ahead.js, while the first page stands there) */
export async function needs(f, quietly = false) { const more = { pauses: [1200], quietly }; if (f.day) await ensureModels(["journey_beachhouse", "npcKid", "npcMan"]).catch(() => { /* then nobody lives there */ }); await again(cast, more); if (f.set) await again(() => (SETS[f.set] || night).need(), more); if (f.place) await again(() => PLACES[f.place].need(), more); }
export async function setup(f) {
    const mine = W.run; fetchSounds(f.sounds || (f.place ? "town" : f.day ? "day" : f.set ? "home" : !f.tower ? "road" : f.tower === "rope" || f.tower === "yard" ? "rope" : "lamp")); await needs(f); if (W.run !== mine) return;      // (she went back to the title meanwhile)
    // (a beat is heavy to build: in the dark the game stands still meanwhile, and the browser takes a breath between its parts)
    const C = curtain.still(), part = async () => { if (!C.breath) return true; await C.breath(); return W.run === mine; }; try {
    clear(); fade(1, 0); if (C.breath && !await part()) return; W.on = true; W.off = []; W.hold = false; W.lit = !!f.lit; W.night = !f.day; from = f; if (f.day) coast.before();
    try { startRun({ mode: "cruise", s: f.car ? f.car.s : AT.park, quick: true }); } finally { from = null; }
    if (C.breath && !await part()) return; sky(W.night); if (C.breath && !await part()) return; W.stop = W.saw185 = W.saw95 = W.over = W.overs = W.here = W.back = W.backT = W.backI = W.backs = 0; W.backS = null; W.glare = false; NIGHT.reset(); if (W.night && !f.tower && !f.set && !f.place) { W.road = makeRoad(AT); dress(); W.road.set.show(); } if (f.place) W.place = PLACES[f.place].make(W); if (f.load) loadOn(); if (!f.tower) mirelTo(facts().mirel === "passed" && !f.place ? "none" : f.mirel || "none", f.mirelAt || {});
    if (C.breath && !await part()) return; if (f.tower) enterTower(f.tower, W); if (f.set) { rainLoop(0); (SETS[f.set] || night).enter(f.set); } } finally { C.go(); } curtain.behind();
    { const p = W.place && W.place.ready && W.place.ready(); if (p) { W.hold = true; await p; if (W.run !== mine) return; W.hold = false; } }      // (still dark: what it needs on the graphics card first)
    if (f.day) { W.lit = true; W.day = day.makeDay(); W.day.D.fadeIn = () => fade(0, 1.6); W.day.D.roundTrip = (s, then) => { fade(1, 0.5, "#ffdf9e").then(() => { if (!W.day) return; carAt(s, 1.75, 1); const c = ctx.car, v = 24; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; if (ctx.cam) ctx.cam.snap(); then(); fade(0, 0.9, "#ffdf9e"); }); }; fade(1, 0); curtain.behind(); } else { A.setMusic(null); if (!W.itself) fade(0, 1.1); }
}

/** (the woman at the roadside, while the car goes past) */
hook("prerender", (dt, cam) => { if (W.on && W.road && ctx.state === "playing") W.road.glance(ctx.paused ? 0 : dt, cam || ctx.camera, W.mode === "walk" && W.mirel ? W.mirel.obj.position : null); }, -60);

// ── questions ──
export const COND = {
    ...day.COND, ...night.COND, ...garage.COND, ...dish.COND,
    moved: () => { if (!W.belt) W.belt = { n: talk.log.length }; return ctx.car.speed > 1.5 ? W.belt.ok = true : false; }, dark: () => W.t > 0 && ctx.car.s < AT.start - 240,
    /** Nobody at the roadside yet, and not soon either. */
    nobodyyet: () => W.mode === "walk" && ctx.car.s - W.ms > ALONE.from,
    met: () => { const m = W.mirel; if (!m) return true; const d = far(ctx.car.pos, m.obj.position); if (ctx.car.s - W.ms < ALONE.late) talk.drop("fiveisaid"); if (W.mode === "walk" && d < 60 && W.t - W.honk < 0.5) { W.mode = "wait"; facts().honked = 1; } if (d < 24 && ctx.car.speed < 1.6) { if (W.mode === "walk") W.mode = "wait"; return true; } if (ctx.car.s < W.ms - 70) { facts().mirel = "passed"; return true; } return false; },
    passed: () => facts().mirel === "passed", with: () => facts().mirel === "car", honked: () => !!facts().honked,
    near: () => { const m = W.mirel; return !!m && (W.mode === "path" || W.mode === "car" || far(ctx.car.pos, m.obj.position) < 30); },
    incar: () => ctx.state === "playing", half: () => ctx.car.s < 16750 || ctx.car.s > AT.tree - 80, board: () => ctx.car.s < AT.board + 75, atlight: () => { const near = Math.abs(ctx.car.s - AT.light) < 48; W.stood = near ? Math.max(0, (W.stood || 0) + (ctx.car.speed < 1.2 ? 1 : -1) / 60) : 0; /* (a foot that taps on the gas doesn't begin it again each time) */ return W.stood > 0.4; },
    up: () => !!facts().up, hooked: () => down.hooked, bulbin: () => !!facts().bulb, lit: () => W.lit, outside: () => down.on, seen: () => down.seen(),
    curve: () => ctx.car.s < 17000 && Math.abs(ctx.car.latAcc || 0) > 2.4 || ctx.car.s < 16500,
    close: () => down.near(), away: () => ctx.car.s < AT.light - 160,
};
export const cond = n => { const f = COND[n]; if (!f) throw new Error("no condition " + n); return !!f(); };

// ── deeds ──
export const ACT = {
    ...day.ACT, ...night.ACT, ...garage.ACT, ...dish.ACT, card: CARD.chapter,
    /** Into the sun, all gold; then black. */
    tolast: () => fade(1, 2.2),
    gold: async () => { day.finish(); await fade(0, 1.4); await fade(1, 2.0, "#ffd58a"); await fade(1, 0.7, "#000"); },
    flash: () => { if (W.road) W.road.strike(0.35, 0.6, 0.9); },
    /** To the door on the right (round the back if she stands on the other side), in, the belt. */
    getin: () => new Promise(res => {
        const c = ctx.car, m = W.mirel.obj, side = 1, door = besideCar(1.55 * side), fx = Math.sin(c.h), fz = Math.cos(c.h), here = (m.position.x - c.pos.x) * -Math.cos(c.h) + (m.position.z - c.pos.z) * Math.sin(c.h);
        W.hold = true; W.path = here * side > 0 ? [door] : [besideCar(-1.7 * side).add(_v.set(-fx * 3.3, 0, -fz * 3.3)), besideCar(1.7 * side).add(_v.set(-fx * 3.3, 0, -fz * 3.3)), door]; W.pace = Math.min(2.3, Math.max(1.35, far(m.position, door) / 7));      // (stopped a good way short of her: she hurries, it's raining)
        W.mode = "path"; W.then = () => { if (W.road) W.road.sound.door(true); W.mirel.act("bow"); setTimeout(() => { mirelTo("car"); if (W.road) W.road.sound.door(false); c.jolt && c.jolt(0, 0.4); W.hold = false; facts().mirel = "car"; res(); }, ctx.TEST ? 0 : 500); };
    }),
    aboard: () => down.aboard(),
    sweater: () => { const m = W.mirel; if (!m.sweater) { m.sweater = P.box(0.36, 0.09, 0.3, "#5f8f7a", 0, 0.74, 0.25); m.obj.add(m.sweater); } m.act("look"); },
    wipe: () => { W.wipe = 2; if (W.road) W.road.sound.wipe(); }, laugh: () => { if (W.mirel) W.mirel.act("laugh"); },
    /** Black, and then the rope. */
    climb: () => down.climb(),
    /** She stops at the light: out of the car. */
    yard: async () => { if (down.yard) return; W.hold = true; await fade(1, 0.6); loadOff(); mirelTo("none"); W.hold = false; for (const g of [...W.things]) drop(g.userData.sm); roadOff(); fetchSounds("rope"); enterTower("yard", W); fade(0, 0.9); },
    arm: () => { W.armUp = 5; }, lookdown: () => { if (W.mirel) W.mirel.act("look"); }, lookaway: () => { if (W.mirel) W.mirel.act("look"); },
    comes: () => down.comes(), turn: () => down.turn(),
    white: () => fade(1, 2.2, "#fff8e4"), clearload: () => loadOff(),
    gone: () => { facts().mirel = "passed"; W.hold = false; W.mode = "walk"; },
};
export const act = (n, a) => { const f = ACT[n]; if (!f) throw new Error("no act " + n); return f(...a); };

talk.setBusy(() => tower.loud || ctx.state === "playing" && ctx.car && (Math.abs(ctx.car.latAcc || 0) > 7.5 || (ctx.car.slip || 0) > 0.45 || W.hold));
talk.setHold(() => !!(W.day && (W.day.D.bank.on || W.day.D.bank.home)));
export function over() { }
