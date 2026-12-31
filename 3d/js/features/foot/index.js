// features/foot — LULU ON FOOT (+ Avigail's wedding, see wedding.js).
//
// When the car is wrecked (cameos' crash reprieve), impounded (law), parked
// (parking) or she just pulls onto the shoulder and climbs out, Lulu walks the
// REAL road world: chunks keep streaming around her, traffic keeps flowing
// (cars come up from behind and the other way), actors with foot:true keep
// running. She is NOT invincible — a car that clips her knocks her flat and
// costs a heart; at zero it's the ER or game over.
//
// The hand button (✕ / E / ✋) does whatever's nearest: talk to people, pet
// animals, ENTER a storefront (ctx.interiors[id].enter), duck into the
// QUICK-CHANGE booth, hotwire a parked car, hail a passing one, climb back into
// her own parked car — or, with nothing around, busk for tips.
//
// Moving (ci/move): she walks RELATIVE TO THE CAMERA, which the player turns and which stays put (core/camera.js
// `orbit`), and she JUMPS (jump.js: ○ / B · Space · the JUMP button) — over and onto the low things (benches, rails,
// parked cars); □ / X · C · ROLL is features/moves' roll / slide / vault.
//
// Provides ctx.foot { start(reason, opts), active, level, addSpot(spot), meetAvigail(outcome) }.
// Emits foot:start {reason, level} / foot:end {why, reason, coins}, stat footDist / weddings.
import { coachOn, coachOff } from "../../core/coach.js";
import * as THREE from "three";
import { ctx, on, emit, hook, registerState, setState, css, rand, pick, wrapAngle, vetoHooks } from "../../core/ctx.js";
import { store, saveSoon, shared, save3d } from "../../core/save.js";
import { updateActors, addCoins, heal, resetRun, knockout as runKnockout } from "../../core/driving.js";
import { models, registerModels, ensureModels, cloneWithColors, findNodes, fullOf } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { registerKind, kindSpec } from "../../traffic.js";
import { SKINS, wearBody } from "../../car.js";
import { LANES_OURS } from "../../world.js";
import { input, glyph, addTouchButton, rumble, fingerPlay } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import * as L from "./lines.js";
import { bubble, floater, clearBubbles, showBubbles, updateBubbles, hasBubble, HUSH as SAY_HUSH, clearFor } from "./bubbles.js";
import { allDoors, refreshDoors, nextDoorAt } from "./street.js";
import { openAt, nextOpen } from "../storefronts/hours.js";
import { startWedding, weddingState } from "./wedding.js";
import * as B from "./bounds.js";
import { lungeTick, lungeClear, seeStars } from "./lunge.js";
import { addExitButton, midPrompt, EX as EXIT, exitCar, exitMode } from "./exit.js";
import { pickDoorShot, segDist } from "./doorcam.js";
import { dropCrumb, target as chaseGoal, stride, walkOff } from "./pursuer.js";
import { clearYaw, JUMP, LOW, initAir, collideAll, carBox, carDims, pushC, airStep, landFx, launch, camClip, camSolidAt, lineBlock, standAt, FLOORS, LIDS } from "./jump.js";
import { freeSkeleton } from "../lulu/person.js";

const WALK = 3.4, RUN = 7.6;        // m/s (the 2D walk was 150 px/s cruise, ×2 running)
const LULU_R = 0.32;
const BUBBE_S = 4800;               // Bubbe's house (56,000 px in 2D)

const LAZY = ["npcWoman", "npcMan", "npcKid", "avigailPerson", "copPerson",
    "foot_booth", "foot_ambulance", "foot_bus", "foot_dozer", "foot_duck", "foot_raccoon", "foot_ostrich"];
registerModels({
    foot_booth: "foot_booth", foot_ambulance: "foot_ambulance", foot_bus: "foot_bus", foot_dozer: "foot_dozer",
    foot_duck: "foot_duck", foot_raccoon: "foot_raccoon", foot_ostrich: "foot_ostrich",
});

const S = store("foot", { walks: 0, borrowed: 0, hailed: 0, knockouts: 0, weddings: 0, bouquets: 0, bestFrac: 0, coach: {} });
if (!S.coach || typeof S.coach !== "object") S.coach = {};

// parked rides: what the 2D game left on the shoulder, and how hard each one is to hotwire
const VEH = {
    car:       { label: "🚗 HOTWIRE CAR", pins: 1, zoneW: 0.36, speed: 0.85 },
    cop:       { label: "🚓 HOTWIRE COP CAR", pins: 2, zoneW: 0.25, speed: 1.08, key: "cop", circles: [1.3, -1.3], r: 0.95 },
    ambulance: { label: "🚑 HOTWIRE AMBULANCE", pins: 2, zoneW: 0.25, speed: 1.08, key: "foot_ambulance", circles: [1.6, -1.4], r: 1.1 },
    bus:       { label: "🚌 HOTWIRE BUS", pins: 2, zoneW: 0.25, speed: 1.08, key: "foot_bus", circles: [-3.6, -1.2, 1.2, 3.6], r: 1.3 },
    dozer:     { label: "🚜 HOTWIRE STEAMROLLER", pins: 3, zoneW: 0.19, speed: 1.30, key: "foot_dozer", circles: [1.0, -1.4], r: 1.15 },
};
const PAINTS = ["#E53935", "#42A5F5", "#FFFFFF", "#FFCA28", "#66BB6A", "#8D6E63", "#9E9E9E", "#26C6DA", "#263238", "#BA68C8"];
const TOPS = ["#81C784", "#4FC3F7", "#FFB74D", "#F06292", "#9575CD", "#FFFFFF", "#E57373", "#4DB6AC", "#FFD54F", "#90A4AE"];
const BOTTOMS = ["#37474F", "#283593", "#212121", "#5D4037", "#1565C0", "#6A1B9A", "#455A64"];
const HAIRS = ["#4E342E", "#3E2723", "#1A1A1A", "#8D6E63", "#D7B56D", "#BDBDBD", "#6D4C41"];

// ── tiny helpers ─────────────────────────────────────────────────────────
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _p = {}, _n = {}, _st = { x: 0, z: 0 };
const PROXY = { pos: new THREE.Vector3(1e7, 0, 1e7), h: 0, vx: 0, vz: 0, speed: 0, applyImpulse() {} };
function road() { return ctx.world.road; }
/** In a 🎉 party: the traffic is shared (seeded, immune) and nobody loses hearts — a knock is comedy. */
const partyOn = () => !!(ctx.party && ctx.party.active && ctx.G && ctx.G.mode === "party");
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function wanted() { return ((ctx.law && ctx.law.wanted) || 0) > 0 || (F && F.disguise === "prison"); }
function avigailRel() {
    try { if (ctx.avigail && ctx.avigail.rel) return ctx.avigail.rel(); } catch (e) { /* fall through */ }
    const r = shared.get().avigailRel;
    return typeof r === "number" ? r : 50;
}
function bumpAvigail(d) {
    if (ctx.avigail && ctx.avigail.bump) { try { ctx.avigail.bump(d); return; } catch (e) { console.error(e); } }
    let rel = 50;
    shared.update(s => { rel = s.avigailRel = clamp((typeof s.avigailRel === "number" ? s.avigailRel : 50) + d, 0, 100); });
    emit("avigail:rel", { rel });
}
function beep(n = 1) {
    for (let i = 0; i < n; i++) setTimeout(() => { A.sfxHorn(true); setTimeout(() => A.sfxHorn(false), 140); }, i * 260);
}

// ── CSS + DOM: hotwire slider, the ✋ button, chips, the arrest wash ─────
css("foot", `
body.onfoot .hud-br { display: none !important; }
body.onfoot #touch .pedals { display: none !important; }
body.onfoot #touchExtra { left: auto !important; right: max(18px, env(safe-area-inset-right)); bottom: calc(max(22px, env(safe-area-inset-bottom)) + 106px) !important; flex-direction: column-reverse; align-items: flex-end; }
@media (min-aspect-ratio: 1/1) { body.onfoot #touchExtra { right: calc(max(18px, env(safe-area-inset-right)) + 180px) !important; bottom: max(22px, env(safe-area-inset-bottom)) !important; flex-direction: row-reverse; align-items: flex-end; } }
#tx_foot_hand { width: 96px; height: 96px; border-radius: 50%; font-size: 40px; background: rgba(46, 125, 50, 0.78); }
#tx_foot_hand.has { background: rgba(255, 193, 7, 0.92); color: #2b1b2e; }
#tx_foot_hand small { font-size: 11px; }
#tx_foot_exit { width: 84px; height: 64px; font-size: 26px; background: rgba(126, 87, 194, 0.85); }
.foot-chip { background: var(--glass); border-radius: 999px; padding: 5px 12px; font-weight: 700; font-size: 15px; box-shadow: var(--shadow); white-space: nowrap; }
.foot-chip small { opacity: .65; font-size: 12px; }
.foot-goal { display: inline-flex; align-items: center; gap: 6px; background: var(--glass); border-radius: 999px; padding: 5px 13px; font-weight: 700; font-size: 15px;
  box-shadow: var(--shadow); white-space: nowrap; }
body.tv .foot-goal { font-size: 22px; padding: 7px 18px; }
body.lulu-interior .foot-chip, body.lulu-interior .foot-goal { display: none; }   /* (inside a room it said ON FOOT over the room's own chips — ci/sweep-phone) */
.foot-chase { background: rgba(183, 28, 28, .9); color: #fff; border-radius: 16px; padding: 6px 14px; font-weight: 700; text-align: center; min-width: 230px; box-shadow: var(--shadow); }
.foot-chase .meter { height: 8px; background: rgba(0,0,0,.35); border-radius: 99px; margin-top: 5px; overflow: hidden; }
.foot-chase .meter i { display: block; height: 100%; border-radius: 99px; transition: width .1s; }
.foot-chase small { display: block; font-size: 12px; opacity: .9; margin-top: 2px; }
#footHot { position: fixed; left: 50%; top: 58%; transform: translate(-50%, -50%); width: min(520px, 88vw); z-index: 8;
  background: rgba(8, 10, 18, .88); border: 3px solid #FFD54F; border-radius: 18px; padding: 12px 18px 14px; color: #fff; text-align: center; pointer-events: auto; }
#footHot.fail { border-color: #FF5252; }
#footHot .ttl { font-weight: 700; font-size: 18px; color: #FFD54F; margin-bottom: 8px; }
#footHot.fail .ttl { color: #FF8A80; }
#footHot .bar { position: relative; height: 30px; border-radius: 10px; background: #37474F; overflow: hidden; }
#footHot .zone { position: absolute; top: 0; bottom: 0; background: #66BB6A; border-radius: 6px; }
#footHot .needle { position: absolute; top: -2px; bottom: -2px; width: 8px; margin-left: -4px; background: #fff; border-radius: 4px; box-shadow: 0 0 8px #fff; }
#footHot .pins { margin-top: 9px; display: flex; gap: 10px; justify-content: center; }
#footHot .pins i { width: 14px; height: 14px; border-radius: 50%; background: #546E7A; display: inline-block; }
#footHot .pins i.on { background: #FFD54F; box-shadow: 0 0 8px #FFD54F; }
#footHot .hint { margin-top: 6px; font-size: 14px; opacity: .85; }
#footWash { position: fixed; inset: 0; pointer-events: none; z-index: 5; opacity: 0; background: #000; transition: opacity .25s; }
body.tv #footHot { width: min(760px, 70vw); } body.tv #footHot .ttl { font-size: 28px; } body.tv .foot-chip { font-size: 22px; }
@media (max-aspect-ratio: 1/1) { body.onfoot.touch .hud-slot.bottom { bottom: calc(max(14px, env(safe-area-inset-bottom)) + 170px);
    left: max(12px, env(safe-area-inset-left)); right: calc(max(18px, env(safe-area-inset-right)) + 104px); transform: none; }
  body.onfoot.touch .hud-slot.bottom .prompt { white-space: normal; text-align: center; max-width: 100%; box-sizing: border-box; } }
/* (ci/hudfit: the prompt sits just above the WALK stick — hud.js lifts it off the stick / ✋ if it must — and the chips
   start where they do when driving; the old +196 px left-slot drop + a prompt at +236 px left the WELCOME banner no room) */
`);
const hot = document.createElement("div");
hot.id = "footHot";
hot.className = "hidden";
hot.innerHTML = `<div class="ttl"></div><div class="bar"><div class="zone"></div><div class="needle"></div></div><div class="pins"></div><div class="hint"></div>`;
document.body.appendChild(hot);
let hotTap = false;
hot.addEventListener("pointerdown", e => { e.preventDefault(); hotTap = true; });
const wash = document.createElement("div");
wash.id = "footWash";
document.body.appendChild(wash);

let handBtn = null, exitBtn = null;
// the ✋ touch button's word for what's in reach (the kinds' own names read "OWN" at her car, "RIP" at a wreck; ci/sweep-phone)
const HAND_WORD = { own: "DRIVE", rip: "LOOK", avigail: "CHAT" };

// ── session ──────────────────────────────────────────────────────────────
let F = null;               // the on-foot session (null when Lulu's in a car)
B.attach(() => F);
let shell = null;           // a borrowed vehicle's body riding on Lulu's car physics
let driveOff = { t: 0, shown: false };
let chaseActive = false;
on("cop:chase", e => { chaseActive = !!(e && e.active); });

function bumpRuns() {
    let n = 1;
    shared.update(s => { n = s.footRunsPlayed = (s.footRunsPlayed || 0) + 1; });
    S.walks++;
    saveSoon();
    return n;
}

function luluKey() {
    const st = shared.get().luluHairStyle;
    return st && models["luluPerson_" + st] ? "luluPerson_" + st : "luluPerson";
}
function luluColors(disguise) {
    const hair = shared.get().luluHair || null;
    const c = hair ? { Hair: hair } : {};
    if (disguise === "oldLady") Object.assign(c, { Hair: "#CFCFCF", Top: "#C2185B", Bottom: "#8D6E63" });
    if (disguise === "oldMan") Object.assign(c, { Hair: "#CFCFCF", Top: "#546E7A", Bottom: "#455A64" });
    if (disguise === "prison") Object.assign(c, { Top: "#FF6F00", Bottom: "#E65100" });
    return c;
}
function makeLulu() {
    const p = spawnPerson(luluKey(), { colors: luluColors(F && F.disguise) });
    p.obj.rotation.order = "YXZ";
    return p;
}
function swapLulu() {
    const old = F.lulu;
    const p = makeLulu();
    p.obj.position.copy(old.obj.position);
    p.obj.rotation.copy(old.obj.rotation);
    ctx.scene.remove(old.obj); freeSkeleton(old.obj);
    ctx.scene.add(p.obj);
    F.lulu = p;
}

// Her OWN car this run — it outlives a walk, so whoever puts her back on the road (law's
// release, the ER's discharge) can tell whether there's a car to give back:
//   "ok"      she's in it (or nothing happened to it) · "parked" left on the road in one piece
//   "wrecked" left on the road as a wreck · "gone" impounded / left far behind for a borrowed ride
let ownCar = "ok";
const CARLESS = new Set(["copWalk", "jailbreak", "discharged"]);   // reasons that start her with no car at all

/**
 * Lulu climbs out and walks. reason: carWreck | crashReprieve | droveOff | copWalk | jailbreak | parked | discharged
 *   | knockout (out of hearts: she climbs out of her patched-up car, dazed — core's knock-out)
 *   | home (a run's start: she's at her front door, the car parked in the driveway — features/world)
 * opts: { line, crash (parked → the parking crash lines), parked (her car's on the shoulder), noIntro (the caller already showed her getting out: no hop),
 *         at {x, z} (where she stands), stubAi(dt, car) (drives the car she left behind), drivable,
 *         outOf { v {x, z, h}, side, code, seat [x, y, z], obj, to: [{x, z}…] } (out of a friend's car: from her place in it, through its door (code), to the
 *         first of the spots that is clear and not in a lane — openworld/ride.js),
 *         face (yaw she stands facing), camBlend (s: glide the picture there from wherever the camera is),
 *         home { frame(F, roadH, dt) → walking yaw, quiet() → no random townsfolk / nudges yet, onOwnCar() (after she hops in),
 *                driveState (the driving state her own car's hop-in lands in, instead of "playing"),
 *                hint (the first ✋ hint), hazards: false } }
 */
function start(reason = "carWreck", opts = {}) {
    if (F && !F.suspended && ctx.state === "footRun") return false;
    if (F) end("restart");
    if (!ctx.world || !ctx.car) return false;
    // what happens to the wheels she's leaving (see ownCar)
    // (opts.noCar: a teleport with no car of hers coming along — ./teleport.js)
    if (CARLESS.has(reason) || opts.noCar) { ownCar = "gone"; restoreCar(); }     // impounded / walked out of jail or the ER: no car, no stolen ride either
    else if (!shell) ownCar = (reason === "droveOff" || reason === "parked" || !!opts.drivable) && !opts.crash ? "parked" : "wrecked";
    // (out of a borrowed ride: her own car was already left behind — enterCar marked it "gone")
    if (ctx.G.hearts == null) resetRun({ mode: "cruise" });
    ensureModels(LAZY).catch(e => console.error("[foot] models", e));
    const G = ctx.G, car = ctx.car, T = ctx.traffic;
    const level = bumpRuns();
    const rd = road();
    const near = rd.nearest(car.pos.x, car.pos.z, car.s, {});
    let pos = car.pos.clone(), h = car.h;
    if (reason === "parked" || opts.parked) {   // her car is tucked in on the right shoulder
        rd.point(near.s, 8.0, _p);
        pos.set(_p.x, 0, _p.z); h = _p.h;
    } else if (near.s < 6 && rd !== ctx.world.highway && (reason === "knockout" || reason === "carWreck") && !ctx.world.district && !(ctx.town && ctx.town.active)) {
        // (knocked out past the start of a road that HAS one — the highway has none since ci/looproad)
        rd.point(8, clamp(near.d, -8, 8), _p);
        pos.set(_p.x, 0, _p.z); h = _p.h;
        car.place(_p.x, _p.z, _p.h); car.s = 8;
    }
    const homeOpts = opts.home || null;
    F = {
        reason, level, t: 0, phase: "intro", phaseT: 0, handoff: null, suspended: null,
        lulu: null, pos: new THREE.Vector3(), vel: new THREE.Vector3(), s: near.s, d: near.d, h: rd.at(near.s).h, camYaw: rd.at(near.s).h,
        car: null, peds: [], animals: [], parked: [], booth: null, companion: null, walker: null,
        chase: null, hotwire: null, approach: null, hail: null, prompt: null, knock: null, arrest: null, enter: null,
        coins: 0, distAcc: 0, statT: 0, startS: near.s, maxFrac: 0, fracSaved: 0,
        chatT: rand(8, 12), buskT: 0, parkCool: 4.5, pedCool: 0, animalCool: rand(4, 8), behindT: 2, boothCool: 3,
        avigailT: rand(14, 30), avigailDone: false, chaseCool: 3, disguise: reason === "jailbreak" ? "prison" : null,
        // (chatT: her first idle line waits out the 6 s walk hint + the town's own arrival lines — at 2.5–4.5 s she talked
        //  over both: three of her lines in ~3 s on calm's "on foot in town" minute — sweep-health2)
        attn: Math.max(0.35, 0.75 - level * 0.04), savedOurs: T.config.ours, hintT: 6,
        introDur: reason === "droveOff" ? 0.8 : reason === "knockout" ? 1.7 : 2.1, introLine: opts.line || pick(introPool(reason, opts)), introSaid: false, titleShown: false,
        home: homeOpts,
    };
    initAir(F);                  // jump.js: her height, the jump + landing state
    T.config.ours = 1;           // she isn't overtaking anything; cars come at her from behind (see trafficStep)
    // her car: parked (drivable) or wrecked, or gone (impounded / she broke out of jail)
    if (!CARLESS.has(reason) && !opts.noCar) {
        F.car = makeCarStub(pos, h, { drivable: (reason === "droveOff" || reason === "parked" || !!opts.drivable) && !opts.crash, ai: opts.stubAi || null, hazards: !(homeOpts && homeOpts.hazards === false) });
    }
    // Lulu, hopping out over the convertible's door toward the roadside
    F.lulu = makeLulu();
    ctx.scene.add(F.lulu.obj);
    const out = F.out = Math.sign(near.d || 1);
    const rr = rd.at(near.s);
    F.hopFrom = F.car ? F.car.stub.obj.localToWorld(new THREE.Vector3(0.38, 0.62, -0.06)) : pos.clone();
    // (over the car's own side — the one toward the roadside: a car parked across the road's line, like the airport's
    //  kerb in its own frame, had her land 1.8 m along its length, i.e. standing in its seats — ci/qaweekend)
    const ox = -Math.cos(rr.h) * out, oz = Math.sin(rr.h) * out, cx = -Math.cos(h), cz = Math.sin(h), k = cx * ox + cz * oz < 0 ? -1 : 1;
    F.hopTo = new THREE.Vector3(pos.x + cx * k * 1.8, 0.05, pos.z + cz * k * 1.8);
    // (hard against a wall on that side, the tunnel's say: out over the other one — 1.8 m to the roadside put her inside the tiles)
    if (F.car && solidAt(F.hopTo, F.car.stub)) { const o = { x: pos.x - cx * k * 1.8, z: pos.z - cz * k * 1.8 }; if (!stepOutBlocked(o.x, o.z, F.car.stub)) F.hopTo.set(o.x, 0.05, o.z); }
    if (!F.car) F.hopFrom.copy(F.hopTo);
    // (her car out past the fence line — it drives the fields to 70 m: the fence lets her walk round it)
    const outD = Math.abs(rd.nearest(F.hopTo.x, F.hopTo.z, near.s, {}).d);
    if (outD > B.EDGE.fence - 1.5) F.outLim = Math.min(76, outD + 3);
    if (opts.outOf) { const d = Math.abs(rd.nearest(opts.outOf.v.x, opts.outOf.v.z, near.s, {}).d); if (d > B.EDGE.fence - 3) F.outLim = Math.min(76, d + 5); }      // (…or her friend's, out there)
    // 🚪 out through a door (ci/cardoors): she steps out of her stopped car on the side that's clear
    if (opts.outOf) outOfTheirs(F, opts.outOf);
    else if (F.car && !opts.at && !opts.noIntro && DOOR_OUT.has(reason) && !opts.crash) doorOut(F, h);
    // where the caller's own animation put her (streets' bail-out dive lands her here)
    if (opts.at) F.hopTo.set(opts.at.x, 0.05, opts.at.z);
    F.pos.copy(F.hopFrom);
    F.lulu.obj.position.copy(F.pos);
    F.lulu.obj.rotation.y = h;
    // the player's car object becomes an invisible anchor that follows Lulu, so the
    // world streaming, the sun's shadow box and the trip bar all follow HER
    car.obj.visible = false;
    car.vx = car.vz = car.vF = car.vR = car.spin = 0;
    car.h = F.h;                 // the anchor faces down the ROAD (a wreck can leave the car facing any way) — the snap's camera yaw
    car.boosting = G.boosting = false;
    G.hearts = Math.max(G.hearts || 0, 1);
    G.invT = 2.0; G.invSoft = true;        // (a courtesy shield as she climbs out: no blink — see line ~651)
    H.setHearts(G.hearts, G.maxHearts);
    A.sfxHorn(false);
    if (opts.noIntro || opts.noCar) {          // (no car = nothing to climb out of: every arrival in Israel began with that shot, squeezed into her own middle)
        // the caller already showed her getting out (parking's walk-out): she starts on her feet beside the car
        F.pos.copy(F.hopTo);
        F.lulu.obj.position.copy(F.pos);
        F.lulu.obj.rotation.y = opts.face != null ? opts.face : F.h;
        F.introSaid = F.titleShown = true;
        G.invT = 0;              // no re-entry shield blink the moment she appears (she's out on the shoulder)
        if (F.introLine) bubble(F.lulu.obj, F.introLine, 3.2);
        beginWalk();
    }
    if (homeOpts && homeOpts.frame) { F.h = F.camYaw = homeOpts.frame(F, F.h, 0); car.h = F.h; }
    B.begin(F);                  // the soft edges out in the fields + the gentle nudges back into a car
    // (one move, no cut: the picture glides from the chase cam to her — a caller's own scene that ended elsewhere still cuts)
    if (ctx.cam) {
        if (opts.camBlend && ctx.cam.blend) ctx.cam.blend(opts.camBlend);
        else if (ctx.state === "playing" && ctx.cam.blend) ctx.cam.blend(0.7);
        else ctx.cam.snap();
    }
    setState("footRun", { start: true });
    emit("foot:start", { reason, level });
    emit("stat", { id: "footWalks", n: 1 });
    return true;
}

// (she stepped out herself / was let out — the LULU ON FOOT hint is shown once for these; a wreck always says it)
const CHOSE_FOOT = ["parked", "copWalk", "droveOff", "jailbreak", "discharged", "home", "knockout"];
function introPool(reason, opts) {
    if (reason === "home") return [""];
    // (no car at all — she wakes up abroad, walks out of a station: "I'll leave it here. Nobody'll notice" in the middle of Jerusalem)
    if (reason === "droveOff" && opts.noCar) return L.FOOT_INTRO_LINES.noCar;
    if (reason === "knockout") return L.FOOT_INTRO_LINES.knockout;
    if (reason === "parked") return opts.crash ? L.FOOT_INTRO_LINES.parkingCrash : L.FOOT_INTRO_LINES.droveOff;
    if (reason === "copWalk") return L.FOOT_INTRO_LINES.copWalk;
    if (reason === "droveOff") return L.FOOT_INTRO_LINES.droveOff;
    if (reason === "jailbreak") return L.FOOT_INTRO_LINES.jailbreak;
    if (reason === "discharged") return L.FOOT_INTRO_LINES.discharged;
    return L.FOOT_INTRO_LINES.wreck;
}

// Her car left on the road, as a stationary traffic "car" so the other drivers
// slow down and steer round it (and so a later crash into it is a real crash).
function makeCarStub(pos, h, { drivable, ai = null, hazards = true }) {
    const T = ctx.traffic, rd = road();
    // (the car left standing is the build she drove: its FULL build when that's all that loaded — ci/carlook)
    const fk = shell && shell.full ? fullOf(shell.key) : null;
    const key = shell ? (!models[shell.key] && fk && models[fk] ? fk : shell.key) : "lulu";
    const sk = SKINS[ctx.car.skinKey] || SKINS.pink;
    const colors = shell ? shell.colors : { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark };
    const luft = !shell && sk.luft;          // (features/roadster: a body of its own, so a pool of its own)
    const kind = "foot_wreck_" + key + (luft ? "_luft" : "");
    if (!kindSpec(kind)) registerKind(kind, { len: 4.4, halfW: 0.95, circles: [1.15, -1.15], r: 0.95, mass: 3, model: key });
    const near = rd.nearest(pos.x, pos.z, ctx.car.s, {});
    const c = T.add(kind, near.s, near.d, near.d >= 0 ? 1 : -1, 0, { ai: ai || ((dt, cc) => { cc.speed = 0; }), data: { footStub: true }, noNearMiss: true });
    c.free = true; c.x = pos.x; c.z = pos.z; c.h = h;
    T.place(c, 0);
    if (luft) wearBody(c.obj, ctx.car.skinKey);
    c.obj.traverse(o => {
        if (!o.isMesh || !colors || !colors[o.material.name]) return;
        if (!o.userData.footOwn) { o.material = o.material.clone(); o.userData.footOwn = true; }
        o.material.color.set(colors[o.material.name]);
    });
    for (const n of [...findNodes(c.obj, "Driver"), ...findNodes(c.obj, "Hair_")]) n.visible = false;
    if (!hazards) c.obj.userData.footHazOff = true;
    else delete c.obj.userData.footHazOff;
    if (!c.obj.userData.footHaz) {   // amber hazard blinkers on the rear corners
        const m = new THREE.MeshStandardMaterial({ color: "#FFB300", emissive: "#FFB300", emissiveIntensity: 2.5 });
        const g = new THREE.SphereGeometry(0.09, 10, 8);
        const haz = [];
        for (const sx of [-0.72, 0.72]) for (const sz of [-1.95, 1.95]) {
            const b = new THREE.Mesh(g, m); b.position.set(sx, 0.78, sz); c.obj.add(b); haz.push(b);
        }
        c.obj.userData.footHaz = haz;
    }
    return { stub: c, drivable, wrecked: !drivable, key: shell ? shell.key : key, colors, vtype: shell ? shell.vtype : null, handling: shell ? shell.handling : null };      // (Ima's minivan stays Ima's after a stop)
}

/** Tear the session down. why: car | hail | own | gameover | er | arrest | title | runStart | restart … */
function end(why = "end") {
    if (!F) return;
    const f = F;
    F = null;
    B.finish(f);
    if (f.script && f.script.abort) { try { f.script.abort(why); } catch (e) { console.error("[foot] script abort", e); } }
    const G = ctx.G, T = ctx.traffic;
    saveFrac(f, true);
    flushDist(f);
    ctx.scene.remove(f.lulu.obj); freeSkeleton(f.lulu.obj);
    for (const p of f.peds) ctx.scene.remove(p.p.obj);
    for (const a of f.animals) ctx.scene.remove(a.p.obj);
    for (const pc of f.parked) { if (pc.ext) { if (pc.ext.drop) try { pc.ext.drop(pc); } catch (e) { console.error(e); } } else ctx.scene.remove(pc.obj); }
    if (f.booth) ctx.scene.remove(f.booth.obj);
    if (f.companion) ctx.scene.remove(f.companion.p.obj);
    if (f.walker) ctx.scene.remove(f.walker.p.obj);
    if (f.chase) { lungeClear(f.chase); ctx.scene.remove(f.chase.p.obj); }
    if (f.arrest && f.arrest.cop) ctx.scene.remove(f.arrest.cop.p.obj);
    clearBubbles();
    showBubbles(false);
    hot.classList.add("hidden");
    wash.style.opacity = "0";
    H.prompt("");
    clearChips();
    G.hint = null;
    T.config.ours = f.savedOurs;
    const car = ctx.car;
    const driving = why === "car" || why === "hail" || why === "own";
    const hasStub = !!(f.car && f.car.stub && T.cars.includes(f.car.stub));
    if (hasStub && !driving) {
        // she's not driving anything else: put the real car back where she left it
        const c = f.car.stub;
        car.place(c.x, c.z, c.h);
        T.remove(c);
    }
    // (caught ON FOOT: the law walks up to HER where she stands — she is never put back behind the wheel first: her own
    //  parked car stays where it was, empty; no car of hers here (impounded / elsewhere) → none appears. It used to pop
    //  her into the car — "transferring me to a car before arresting me" — ci/impoundfix)
    if (why === "arrest") { car.obj.visible = hasStub; car.showDriver(false); }
    else if (!driving) { car.obj.visible = true; car.showDriver(true); }
    emit("foot:end", { why, reason: f.reason, coins: f.coins });
}

// ── back behind a wheel ─────────────────────────────────────────────────
/** v: { own, vtype, key, colors, x, z, h, lemon, how } */
let fromDoorShot = false;
function enterCar(v) {
    const car = ctx.car, G = ctx.G, T = ctx.traffic;
    const ownStub = F && F.car && F.car.stub;
    end(v.own ? "own" : v.how || "car");
    ownCar = v.own ? "ok" : "gone";      // into a borrowed ride: her own car stays behind
    if ((v.own || v.removeStub) && ownStub && T.cars.includes(ownStub)) T.remove(ownStub);
    restoreCar();
    car.place(v.x, v.z, v.h);
    const near = road().nearest(v.x, v.z, car.s, _n);
    car.s = near.s; car.d = near.d;
    if (!v.own) attachShell(v);
    car.obj.visible = true;
    car.showDriver(!shell);
    G.hearts = Math.max(G.hearts, 1);
    H.setHearts(G.hearts, G.maxHearts);
    G.invT = Math.max(G.invT || 0, 2.0);
    G.invSoft = true;            // (a courtesy shield as she pulls away: no blink)
    G.lemon = v.lemon ? { type: v.lemon, drift: Math.random() < 0.5 ? -1 : 1, sput: 0 } : null;
    G.borrowed = v.own ? null : v.vtype;
    // (the picture glides to the chase cam — from the door shot, one slower eased move: ci/camfix; round her, at most
    //  ~0.6 m a frame, in a hurry too: core/camera.js › arcAt, ci/fixes7)
    if (ctx.cam) { if (ctx.cam.blend) ctx.cam.blend(fromDoorShot ? 1.2 : 0.6, () => _hd.set(ctx.car.pos.x, 1.2, ctx.car.pos.z)); else ctx.cam.snap(); }
    fromDoorShot = false;
    setState(v.state && ctx.states[v.state] ? v.state : "playing");     // (v.state: a driving state of the caller's — world's driveway pull-out)
    A.setMusic("../luludriving.mp3");
    if (v.lemon === "tire") H.toast("🛠️ Flat tire! It pulls sideways", "red");
    else if (v.lemon === "engine") H.toast("🛠️ Bad engine! It keeps cutting out", "red");
}

// ── getting in: 🚪 ci/cardoors — she walks to the door, it swings open, she steps in and sits, it shuts behind her
//    (≤ ~1 s, steering hers the moment she's seated). In a hurry (a chase, running, the run button held) it's today's
//    0.42 s hop: over the convertible's door, or the door yanked open and a dive in. A second ✋ skips straight to the
//    seat. No door to swing (LOW graphics, a build with none) → the hop. ──
const HOP_IN = 0.42;      // s — the hurried hop (never slower than it was)
const GETIN = { reach: 0.35, open: 0.24, step: 0.38, shut: 0.24 };      // s (the reach is the most, for a car ~2 m off)
/** local (car frame: +Z forward, +X the driver's side) → world */
function carPt(v, lx, ly, lz, out = new THREE.Vector3()) {
    const c = Math.cos(v.h), s = Math.sin(v.h);
    return out.set(v.x + lx * c + lz * s, ly, v.z - lx * s + lz * c);
}
/** In a hurry: a cop on her tail, running, or the run button held. */
function hurried() {
    if (!F) return false;
    if (F.chase || (ctx.law && ctx.law.chasing)) return true;
    if (input.boost) return true;
    return Math.hypot(F.vel.x, F.vel.z) > WALK + 0.6;
}
/** The car object she's getting into, to swing its door: the caller's, her own parked car, or the car standing there. */
function doorObjFor(v, opts) {
    if (opts.door) return opts.door;
    if (v.obj && v.obj.isObject3D) return v.obj;
    const near = (x, z) => (x - v.x) * (x - v.x) + (z - v.z) * (z - v.z) < 1.2;
    if ((v.own || v.removeStub) && F.car && F.car.stub && near(F.car.stub.x, F.car.stub.z)) return F.car.stub.obj;
    for (const pc of F.parked) if (pc.obj && near(pc.x, pc.z)) return pc.obj;
    for (const c of ctx.traffic.cars) if (c.obj && near(c.x, c.z)) return c.obj;
    return null;
}
/** v as enterCar. opts.before() runs at the moment she lands in the seat (take the other car off the road),
 *  opts.after() once she's driving, opts.door = the car object whose door she opens (found when not given).
 *  Anywhere a hop can't play (a script, far from the car) she's simply in. */
const BESIDE = { side: -1, code: -1, x: -0.38, y: 0.62, z: -0.06, w: 0.95, own: true };      // (seat: "passenger" = the seat beside the driver of an open two-seater)
function hopIn(v, opts = {}) {
    const go = () => { if (opts.before) opts.before(); enterCar(v); if (opts.after) opts.after(); };
    if (!F || ctx.state !== "footRun" || ctx.skipping || F.phase === "getin") return go();
    const P = v.seat === "passenger" ? BESIDE : v.seat || null, sx = P ? P.x : 0.38;      // (a place in a friend's car — openworld/seats.js › doorOf: { side, code, x, y, z, w })
    const to = carPt(v, sx, P ? P.y : 0.62, P ? P.z : -0.06);
    if (Math.hypot(to.x - F.pos.x, to.z - F.pos.z) > (P ? 9 : 7)) return go();
    // her side of the car: the door on that side if it has one (the convertible's passenger door: she slides over),
    // else the seat's own side
    const dx = F.pos.x - v.x, dz = F.pos.z - v.z, lx = dx * Math.cos(v.h) - dz * Math.sin(v.h);
    const seatSide = P ? P.code : sx > 0 ? 1 : -1, CD = ctx.carDoors;
    // (a friend's car: only the door of her own place — from the other side it's still the hop)
    const obj = CD && !(P && lx * P.side < -0.3) ? doorObjFor(v, opts) : null;
    let side = P ? seatSide : Math.abs(lx) > 0.3 ? Math.sign(lx) : seatSide;
    // (a hard-top whose road build has no door: its full build stands in for the beat — ctx.carDoors.dress)
    let dressed = false;
    if (obj && P && P.kind && !CD.has(obj, side)) dressed = CD.dress(obj, P.kind, P.paint ? { Paint: P.paint } : null, side, { auto: true });
    else if (obj && !v.own && v.key && !CD.has(obj, side) && !CD.has(obj, seatSide)) dressed = CD.dress(obj, v.key, v.colors, seatSide) || CD.dress(obj, v.key, v.colors, side);
    if (obj && !CD.has(obj, side)) side = seatSide;
    const door = obj && CD.has(obj, side) ? obj : null;
    if (dressed && !door) CD.undress(obj);
    const hurry = hurried();
    // a convertible's door is vaulted in a hurry; a hard-top's is yanked open
    const vault = hurry && (!door || /^LookCar/.test(firstMeshRoot(door)));
    const g = F.getin = { v, opts, from: F.pos.clone(), to, side, door, hurry, vault, k: 0, t: 0, seated: false, dressed: dressed && !!door };
    if (door && !hurry) {
        g.spot = Math.abs(side) > 1 || (P && !P.own) ? carPt(v, Math.sign(side) * (P.w + 0.25), 0.05, P.z - 0.75) : carPt(v, side * 1.18, 0.05, -1.38);      // (just behind the door's back edge: it swings open in front of her, never through her)
        g.reach = clamp(Math.hypot(g.spot.x - F.pos.x, g.spot.z - F.pos.z) / 5.5, 0.12, GETIN.reach);
        g.dur = g.reach + GETIN.step;
        g.openAt = g.reach * 0.35;
    } else g.dur = HOP_IN;
    if (door && hurry && !vault) CD.swing(door, side, 1, 0.12);      // (yanked open)
    // 🎥 the door shot (ci/camfix): the beat is watched from a clear three-quarter shot, the picture glides there (a cut if
    // the glide would pass through her head), and the driving camera takes over with one eased glide once she's seated
    if (door && !hurry && ctx.camera && ctx.cam && ctx.cam.blend && !ctx.skipping) {
        const shot = pickDoorShot(v, Math.sign(side), clipCam, ctx.camera, [door, F.lulu.obj, ctx.car.obj], { her: F.pos, next: v.state === "worldPullOut" ? "front" : "behind" });
        if (shot) {
            g.shot = shot;
            // (a glide from a picture that doesn't show her properly — her head off the screen, the lens in her hair —
            //  or one that would pass through her head is a cut instead: straight to a good picture)
            const head = _hd.set(F.pos.x, 1.5, F.pos.z), c = ctx.camera, hv = _hv.copy(head).project(c);
            const bad = c.position.distanceTo(head) < 2.5 || hv.z > 1 || Math.abs(hv.x) > 0.7 || Math.abs(hv.y) > 0.85 || shot.blocked(head, c.position);
            // (…or one on whose way something comes between: a porch post swept across her at home; ci/polish-engine)
            const mid = [0.2, 0.4, 0.6, 0.8].some(k => shot.blocked(head, _gm.lerpVectors(c.position, shot.from, k)));
            if (bad || mid || segDist(head, c.position, shot.from) < 0.8) ctx.cam.snap(); else ctx.cam.blend(0.35, shot.see);
        }
    }
    F.phase = "getin"; F.phaseT = 0;
    F.vel.set(0, 0, 0);
    F.hotwire = null; F.approach = null; F.hail = null;
    hot.classList.add("hidden");
    H.prompt("");
    ctx.G.invT = Math.max(ctx.G.invT || 0, g.dur + 0.3);
    if (hurry || !door) A.sfxCloseCall(2);
    emit("foot:getin", { door: !!door, hurry, side });
}
/** The top-level model under a car object (its root's name tells her convertible from a hard-top). */
function firstMeshRoot(obj) {
    let n = "";
    obj.traverse(o => { if (!n && o.name === "LuluCar_body") { let r = o; while (r.parent && r.parent !== obj && !/^LookCar/.test(r.name)) r = r.parent; n = r.name; } });
    return n;
}
/** 🚪 Her hand on a car door while it swings (w 0…1): the one nearer to it, on its back edge wherever that is (ci/glowup4). */
const _gm = new THREE.Vector3(), _dh = new THREE.Vector3(), DOOR_HAND = { x: 0, y: 0, z: 0, w: 0, lean: 0, left: false };
/** Her root's height so that her hips are `k` of the way from standing (0) to the car's seat (1), however far her knees are bent. */
const hipY = (seat, k, arc) => 0.05 + (seat - 0.35 - 0.05) * k + Math.sin(k * Math.PI) * arc + (F.lulu.low || 0);
function handOn(car, side, w, dt) {
    const L = F.lulu, H = DOOR_HAND;
    w = clamp(w, 0, 1);
    if (w <= 0 || !car || !ctx.carDoors.handle || !ctx.carDoors.handle(car, side, _dh)) { if (L.hand === H) L.hand = null; return; }
    w *= clamp((1.2 - Math.hypot(_dh.x - F.pos.x, _dh.z - F.pos.z)) / 0.35, 0, 1);          // (it has swung out of her reach: she lets go)
    H.x = _dh.x; H.y = _dh.y; H.z = _dh.z; H.w = w; H.left = side > 0;
    L.hand = H;
}
function updateGetIn(dt, P) {
    const g = F.getin, o = F.lulu.obj, CD = ctx.carDoors;
    g.t += dt;
    // a second ✋ skips the rest (not the press that started it)
    const skip = g.t > 0.12 && P && P.interact;
    if (g.door && !g.hurry && g.spot) {
        // 1 · to the door (it opens as she reaches it) · 2 · in, a little lift over the sill, and down into the seat
        // (her hand goes to the handle as the latch clicks — the reach gesture — and the door swings out past her)
        if (!g.opened && g.t >= g.openAt) { g.opened = true; CD.swing(g.door, g.side, 1, GETIN.open); }
        handOn(g.door, g.side, g.t < g.reach ? g.t / Math.max(0.12, g.openAt + 0.05) : 1 - (g.t - g.reach) / (GETIN.step * 0.55), dt);
        if (g.t < g.reach && !skip) {
            const k = clamp(g.t / g.reach, 0, 1), e = k * (2 - k);
            const px = F.pos.x, pz = F.pos.z;
            F.pos.lerpVectors(g.from, g.spot, e);
            o.position.set(F.pos.x, 0.05, F.pos.z);
            F.lulu.face(g.v.x + (g.spot.x - g.v.x) * 0.2 - Math.sin(g.v.h) * 0.5, g.v.z + (g.spot.z - g.v.z) * 0.2 - Math.cos(g.v.h) * 0.5, dt, 10);
            // (her stride follows how fast she really covers the ground: no sliding feet)
            F.lulu.update(dt, { walk: dt > 0 ? Math.hypot(F.pos.x - px, F.pos.z - pz) / dt : 0 });
            return;
        }
        const k = skip ? 1 : clamp((g.t - g.reach) / GETIN.step, 0, 1), e = k * k * (3 - 2 * k);
        F.pos.lerpVectors(g.spot, g.to, e);
        // (her HIPS go to the seat: over the sill and down onto it while the knees bend — she used to stand up on the seat first)
        o.position.set(F.pos.x, hipY(g.to.y, e, 0.07), F.pos.z);
        o.rotation.y += wrapAngle(g.v.h - o.rotation.y) * Math.min(1, dt * 12);
        o.rotation.x = 0.14 * Math.sin(Math.min(1, e * 1.25) * Math.PI);        // (she ducks in under the screen's frame, then sits up)
        F.lulu.update(dt, { walk: 0, sit: true });
        if (k < 1) return;
        o.rotation.x = 0;
    } else {
        const k = skip ? 1 : clamp(g.t / HOP_IN, 0, 1), e = k * k * (3 - 2 * k);
        F.pos.lerpVectors(g.from, g.to, e);
        o.position.set(F.pos.x, 0.05 + (g.to.y - 0.05) * e + Math.sin(e * Math.PI) * (g.vault ? 0.55 : 0.4), F.pos.z);
        o.rotation.y += wrapAngle(g.v.h - o.rotation.y) * Math.min(1, dt * 12);
        F.lulu.update(dt, g.vault && k < 0.7 ? { air: 1, cheer: true } : { walk: k < 0.7 ? 2.4 : 0, sit: k >= 0.7 });
        if (k < 1) return;
    }
    F.getin = null; F.lulu.hand = null;
    // the car she stepped into is the one she drives from now on: its door comes along at the same angle, then shuts
    const doorK = g.door ? CD.angle(g.door, g.side) : 0;
    // (a friend's car she rides in stays on the road as it is: its door just swings shut behind her)
    const theirs = g.door && !!g.v.seat;
    if (theirs) CD.swing(g.door, g.side, 0, g.hurry ? 0.14 : GETIN.shut);
    else if (g.door) CD.set(g.door, g.side, 0);
    if (g.dressed && !theirs) CD.undress(g.door);              // (the road car goes back as it was before it leaves the street)
    doorBehind = doorK > 0.05 && !theirs ? { side: g.side, k: doorK, dur: g.hurry ? 0.14 : GETIN.shut, at: ctx.time } : null;
    if (g.opts.before) g.opts.before();
    fromDoorShot = !!g.shot;
    enterCar(g.v);
    if (g.opts.after) g.opts.after();
    if (doorBehind && !g.v.own) doorBehind = null;          // (a borrowed shell took it in attachShell)
    else if (doorBehind) { shutDoorBehind(ctx.car.model); }
    emit("foot:seated", { door: !!g.door, hurry: g.hurry, secs: +g.t.toFixed(3) });
    // 🎞️ the springs take her weight as she drops in: a 6 cm dip and back (ci/animate)
    const C = ctx.car;
    if (C && ctx.anim) { C.settle = 0; ctx.anim.to(C, { settle: -0.06 }, { dur: 0.11, ease: "out", yoyo: true, key: "settle", onDone: () => { C.settle = 0; } }); }
}
const _hd = new THREE.Vector3(), _hv = new THREE.Vector3();
let doorBehind = null;     // { side, k, dur } — the door she just came through, still open: the driven car's shuts behind her

/** "Lulu's eyes" (core/camera.js) sit where her head is in her own open car: in a van, a truck, a bus that's INSIDE the bodywork, and she drove
 *  looking at a black wall. → null: that place is fine · [height, forward, look]: the nearest one with nothing of the car itself in front of it. */
function eyeIn(obj) {
    const T = ctx.car.tilt, R = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), Y = 1.68, Z = -0.06;
    T.updateWorldMatrix(true, true); T.getWorldQuaternion(q);
    let front = 0; obj.traverse(m => { if (m.isMesh && m.geometry && m.visible) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); for (const c of [g.boundingBox.min, g.boundingBox.max]) front = Math.max(front, T.worldToLocal(m.localToWorld(o.copy(c))).z); } });
    const seen = h => { for (let a = h.object; a; a = a.parent) if (!a.visible) return false; const m = h.object.material; return !(m && m.transparent && m.opacity < 0.6); };
    const wall = (z, side, up = -0.035) => { R.set(T.localToWorld(o.set(0.38, Y, z)), d.set(side, up, 1).normalize().applyQuaternion(q)); R.near = 0; R.far = front - z + 0.4; return R.far > 0 && R.intersectObject(obj, true).some(seen); };
    for (let z = Z; z < front + 0.2; z += 0.15) if (!wall(z, 0) && !wall(z, 0, 0.16) && !(wall(z, 0.35) && wall(z, -0.35))) return z === Z ? null : [Y, z + 0.08, -0.035];
    return [Y, front + 0.1, -0.035];
}
function attachShell(v) {
    // (ci/carlook: the vehicle she drives is its FULL improved build on MEDIUM / HIGH — loaded the first time, swapped in
    //  under her when it arrives; until then, and on LOW, the one every car on the road uses)
    const fk = fullOf(v.key);
    if (fk && !models[fk]) ensureModels([fk]).then(() => swapShellFull(v.key, fk)).catch(() => {});
    if (fk && !models[v.key]) ensureModels([v.key]).catch(() => {});     // (the plain build too: what's left parked / wrecked after)
    const tpl = (fk && models[fk]) || models[v.key];
    if (!tpl) return;
    const obj = cloneWithColors(tpl, v.colors || null);
    ctx.car.tilt.add(obj);
    ctx.car.model.visible = false;
    shell = { obj, key: v.key, colors: v.colors || null, vtype: v.vtype, wheels: findNodes(obj, "Wheel_"), handling: v.handling || null, full: !!(fk && models[fk]), at: ctx.time, parts: [...obj.children] };
    shutDoorBehind(obj);
    for (const w of shell.wheels) w.rotation.order = "YXZ";
    ctx.car.setRide(obj, shell.wheels);
    try { shell.eye = eyeIn(obj); } catch (e) { console.error("[foot] eyes", e); }
    // a ride with its own handling (streets: the box truck is a slug, the sports car a rocket…)
    if (v.handling) ctx.car.stats = Object.assign({}, SKINS[ctx.car.skinKey] || ctx.car.stats, v.handling);
}
/** 🎞️ The door swings shut behind her as she settles in (ci/animate → ci/cardoors): the door she came in by, at the angle
 *  it had (doorBehind); with no door beat (a script put her in) the driver's door of a build that has one shuts once
 *  (ci/carlook's FULL builds). No door (LOW, a build without one): nothing happens. */
function shutDoorBehind(obj) {
    const CD = ctx.carDoors;
    if (!obj || !CD) return;
    const d = doorBehind && ctx.time - doorBehind.at < 1.2 ? doorBehind : null;
    doorBehind = null;
    if (d) { if (CD.set(obj, d.side, d.k)) CD.swing(obj, d.side, 0, d.dur); return; }
    if (!obj.getObjectByName("Door_FL")) return;
    if (CD.set(obj, 1, 1)) CD.swing(obj, 1, 0, 0.4);
}
/** The full build arrived while she's still in that vehicle: swap its body under her (the same paint, nothing else changes). */
function swapShellFull(key, fk) {
    if (!shell || shell.key !== key || shell.full || !shell.obj.parent || !models[fk]) return;
    // the SAME shell object, its model parts swapped inside it: every feature holding ctx.foot.shellObj (rides' ride,
    // streets' carjack, the siren rig, the door swing) keeps a live reference — a new object read as a new ride
    const obj = shell.obj, nu = cloneWithColors(models[fk], shell.colors || null);
    for (const ch of shell.parts || []) obj.remove(ch);
    shell.parts = [...nu.children];
    for (const ch of shell.parts) obj.add(ch);
    obj.userData.look = true;
    shell.full = true;
    if (ctx.carDoors) ctx.carDoors.forget(obj);
    if (ctx.time - (shell.at || 0) < 1.2) shutDoorBehind(obj);         // (the full build arrived as she sat down: its door too)
    shell.wheels = findNodes(obj, "Wheel_");
    for (const w of shell.wheels) w.rotation.order = "YXZ";
    ctx.car.setRide(obj, shell.wheels);
    try { shell.eye = eyeIn(obj); } catch (e) { console.error("[foot] eyes", e); }
}
function restoreCar() {
    const car = ctx.car;
    if (!car) return;
    if (shell) {
        car.setRide(null);
        if (shell.obj.parent) shell.obj.parent.remove(shell.obj);
        if (shell.handling) car.stats = SKINS[car.skinKey] || car.stats;
        shell = null;
    }
    if (car.model) car.model.visible = true;
    if (ctx.G) { ctx.G.lemon = null; ctx.G.borrowed = null; }
}

// borrowed-ride extras while driving: spin the shell's wheels, the lemon's misbehaviour
hook("update", (dt, P, controlsOn) => {
    const car = ctx.car;
    if (shell) for (const w of shell.wheels) w.rotation.x += car.vF * dt / (shell.key === "foot_bus" ? 0.5 : shell.key === "foot_dozer" ? 0.7 : 0.36);
    const lm = ctx.G.lemon;
    if (lm && lm.type === "engine" && Math.random() < 0.35) {
        const fx = Math.sin(car.h), fz = Math.cos(car.h);
        car.fx.emit(car.pos.x + fx * 1.9, 1.1, car.pos.z + fz * 1.9, (Math.random() - 0.5), 1.6, (Math.random() - 0.5), 1.3, 1.0, [0.45, 0.45, 0.47]);
    }
    updateDriveOff(dt, P, controlsOn);
});
hook("controls", (ctl, dt) => {
    const lm = ctx.G.lemon;
    if (!lm) return;
    if (lm.type === "tire") ctl.pull = (ctl.pull || 0) + lm.drift * 0.2;
    else {
        lm.sput -= dt;
        if (lm.sput <= -1.7) lm.sput = 0.45;
        if (lm.sput > 0) ctl.throttle *= 0.15;
    }
});
hook("runStart", () => { if (F) end("runStart"); restoreCar(); driveOff.t = 0; ownCar = "ok"; });
on("title", () => { if (F) end("title"); restoreCar(); ownCar = "ok"; });
on("skin", () => { if (shell) restoreCar(); });
on("wreck", () => { ensureModels(LAZY).catch(() => {}); });   // get the townsfolk loading early
on("pause", e => {   // keep our overlays off the pause menu
    const p = !!(e && e.paused);
    hot.style.visibility = p ? "hidden" : "";
    if (p) showBubbles(false);
});

// ── pulling onto the shoulder and climbing out (the 2D "EXIT" button) ────
/** In a town: stopped at the kerb (in the parking lane, or against the kerb of a street without one) — where people get
 *  out of cars. The highway's |d| > 6.4 is the pavement in a town: she had to mount it before "Get out" showed, and
 *  backing on and off the kerb read as "the car reverses" (ci/crimefix). */
const _tk = {};
function atTownKerb(car) {
    const T = ctx.town;
    if (!T || !T.active || !ctx.world.road || !ctx.world.road.nearest) return false;
    const n = ctx.world.road.nearest(car.pos.x, car.pos.z, null, _tk), st = n && n.street;
    if (!st) return false;
    const inner = st.parkLane ? st.park - 1.0 : 3.5 * (st.lanes || 1) - 1.0;
    return Math.abs(n.d) >= inner;
}
function updateDriveOff(dt, P, controlsOn) {
    const car = ctx.car, G = ctx.G;
    // (✕ is also the gas button on a pad, so act on the prompt that was showing BEFORE this press)
    if (driveOff.shown && P.interact && ctx.state === "playing") {
        driveOff.t = 0; driveOff.shown = false;
        H.prompt("");
        start("droveOff");
        return;
    }
    const rides = !!(ctx.openworld && ctx.openworld.riding);      // (in a friend's passenger seat it's "Hop out", openworld/ride.js: this took its place as soon as the friend stopped)
    const ok = !rides && !ctx.foot.stay && ctx.state === "playing" && controlsOn && !chaseActive && !G.arrived && !(ctx.law && ctx.law.chasing) &&
        (Math.abs(car.d) > 6.4 || atTownKerb(car)) && car.speed < 0.8 && input.throttle < 0.05 &&
        !(ctx.parking && ctx.parking.holdsStop && ctx.parking.holdsStop());      // (stopped in the 🅿️ START box: that's the challenge)
    driveOff.t = ok ? driveOff.t + dt : 0;
    const show = driveOff.t > 1.3;
    // (ci/exit-car: stopped ANYWHERE else — mid-street, a lot — keys / a pad are told the held way out: hold E / △; ✕ /
    //  E's tap stays the kerb's, where it can't be mistaken for the gas. Touch has the one 🚪 button all along — ./exit.js)
    const mid = !ok && !rides && ctx.state === "playing" && controlsOn && EXIT.mode === "out" && !EXIT.braking && car.speed < 0.8 &&
        input.throttle < 0.05 && !(ctx.parking && ctx.parking.holdsStop && ctx.parking.holdsStop());
    driveOff.mt = mid ? (driveOff.mt || 0) + dt : 0;
    midPrompt(driveOff.mt > 1.3);
    // Re-assert every frame while offered (H.prompt de-dupes), and tell the parking
    // pull-over to stand down: stopped on the shoulder = walk, crawling = park.
    if (ctx.foot) ctx.foot.offering = show;
    // (touch: the WALK button on screen IS this prompt — no second pill for it; ci/artpass. Pad / keys keep it.)
    if (show && input.device !== "touch") H.prompt(`${glyph("interact")} 🚶‍♀️ Get out &amp; walk`);
    else if (driveOff.shown) H.prompt("");
    driveOff.shown = show;
}

// (a wreck nobody claims is core's knock-out now: recoverFromWreck → start("knockout") beside her patched-up car.
//  ctx.foot.force.wreck === true still makes the old "the car's a meatball, borrow one" walk-away for tests.)
hook("wreck", info => {
    if (ctx.foot.force.wreck === true) { start("carWreck"); return true; }
    return false;
}, 1);

// ── the state ───────────────────────────────────────────────────────────
registerState("footRun", {
    hud: true, touch: true, pausable: true, world: true, driving: false,
    enter(data = {}) {
        document.body.classList.add("onfoot");
        input.stick2d = true;
        input.foot = true;           // ○ / B · Space jump, □ / X · C roll, △ / Y emote (input.js)
        const lbl = document.querySelector("#stickZone span");
        if (lbl) lbl.textContent = "WALK";
        ctx.view = null;
        A.updateEngine(0, 0, 0, 0, false, false);
        A.sfxHorn(false);
        A.setMusic("../walking.mp3");
        showBubbles(true);
        refreshDoors();
        if (!F) return;
        if (data.resume || F.suspended) resume(data);
    },
    exit(next) {
        fingerPlay(false);
        document.body.classList.remove("onfoot");
        input.stick2d = false;
        input.foot = false;
        const lbl = document.querySelector("#stickZone span");
        if (lbl) lbl.textContent = "STEER";
        H.prompt("");
        hot.classList.add("hidden");
        showBubbles(false);
        if (!F) return;
        // (the 6 s "Find a car to borrow" hint from climbing out is the street's: walked straight into a room, it sat at
        //  the bottom of the hospital / the shul / Borough Hall for the whole visit — only the street's frames clear it)
        if (F.hintT > 0 && ctx.G) { F.hintT = 0; ctx.G.hint = null; }
        // (ci/doors: where she stood at a door counts only for a room that opens now — not a menu that said no, then later)
        if (F.walkInAt && !(next === "interior" && ctx.time - (F.walkInAt.t || 0) < 6)) F.walkInAt = null;
        if (F.handoff) { F.suspended = F.handoff; return; }
        if (["title", "gameover", "intro", "playing"].includes(next)) end(next);
        else F.suspended = next;     // somebody else's cutscene; we'll pick up where we left off
    },
    update(dt, P) { if (F && !F.handoff) footUpdate(dt, P); },
    camera(dt) { return footCamera(dt); },
});

// a cutscene that took over on foot then dropped straight into driving: tidy up
on("state", ({ to }) => {
    if (!F || !F.suspended || to === "footRun" || to === "footWedding") return;
    const def = ctx.states[to];
    if (def && def.driving) end("drove");
});

function resume(data) {
    const G = ctx.G;
    const kind = data.resume || F.suspended;
    F.handoff = null; F.suspended = null;
    if (kind === "interior" && data.door) {
        const dr = data.door;
        const rd = road();
        rd.point(dr.s, dr.side * (Math.abs(dr.d) - 1.4), _p);
        F.pos.set(_p.x, 0.05, _p.z);
        F.lulu.obj.rotation.y = Math.atan2(-Math.cos(_p.h) * -dr.side, Math.sin(_p.h) * -dr.side);
        if (!F.stepOut) bubble(F.lulu.obj, pick(F.car && F.car.key === "lulu" && Math.hypot(F.car.x - F.pos.x, F.car.z - F.pos.z) < 45 ? L.FOOT_EXIT_CAR : L.FOOT_EXIT_QUIPS), 2.2);
    }
    const stepOut = F.stepOut && kind === "interior"; F.stepOut = false;
    // (ci/doors: out of a door she pressed ✋ at — back where she stood, facing out; the road coords are only the fallback)
    //  (…also when the room gave no road door: out of the cinema she stood with her nose to its wall, the lens behind her)
    if (!stepOut && kind === "interior" && F.walkInAt && F.walkInAt.hand) {
        const W0 = F.walkInAt;
        if (W0.town === (ctx.town && ctx.town.active ? ctx.town.id : null) && Math.hypot(W0.x - F.pos.x, W0.z - F.pos.z) < 12) {
            F.pos.set(W0.x, 0.05, W0.z); F.lulu.obj.rotation.y = Math.atan2(W0.nx, W0.nz);
        }
    }
    F.phase = "walk"; F.phaseT = 0; F.enter = null;
    F.vel.set(0, 0, 0);
    F.y = 0; F.vy = 0; F.air = false; F.launch = null;
    F.lulu.obj.rotation.x = 0;
    F.lulu.obj.position.copy(F.pos);
    G.invT = Math.max(G.invT || 0, 2.0); G.invSoft = true;   // shield on re-entry to the road
    wash.style.opacity = "0";
    // (ci/doors: she WALKED out — on the pavement, facing away from the door, still walking; the camera right behind)
    if (stepOut) {
        const W0 = F.walkInAt;
        if (W0 && W0.town === (ctx.town && ctx.town.active ? ctx.town.id : null) && Math.hypot(W0.x - F.pos.x, W0.z - F.pos.z) < 12) {
            F.pos.set(W0.x, 0.05, W0.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(W0.nx, W0.nz);
        }
        const y = F.lulu.obj.rotation.y; F.vel.set(Math.sin(y) * WALK, 0, Math.cos(y) * WALK); F.camFree = true;
    }
    // (out of a door onto the street: features/props swings the door shut behind her — ci/animate)
    if (kind === "interior") { const y = F.lulu.obj.rotation.y; emit("foot:outOfDoor", { x: F.pos.x, z: F.pos.z, nx: Math.sin(y), nz: Math.cos(y), walked: stepOut }); }
    F.walkInAt = null;
    if (ctx.cam) { ctx.cam.snap(); if (ctx.cam.free) ctx.cam.free.yaw = F.lulu.obj.rotation.y; }
}

// ── per-frame ───────────────────────────────────────────────────────────
function footUpdate(dt, P) {
    const G = ctx.G;
    if (F.t < 0.25) { A.updateEngine(0, 0, 0, 0, false, false); A.sfxHorn(false); }   // (climbing out mid-drive-frame left them on)
    F.t += dt; F.phaseT += dt;
    G.invT = Math.max(0, (G.invT || 0) - dt);
    if (G.invT <= 0) G.invSoft = false;
    if (F.buskT > 0) F.buskT -= dt;
    if (F.chaseCool > 0) F.chaseCool -= dt;

    const rd = road();
    if (F.phase === "intro") updateIntro(dt);
    else if (F.phase === "knock") updateKnock(dt);
    else if (F.phase === "arrest") updateArrest(dt);
    else if (F.phase === "enter") updateEnter(dt);
    else if (F.phase === "approach") updateApproach(dt);
    else if (F.phase === "hail") updateHail(dt);
    else if (F.phase === "hotwire") updateHotwire(dt, P);
    else if (F.phase === "getin") updateGetIn(dt, P);
    else if (F.phase === "script") updateScript(dt, P);
    else walk(dt, P);
    if (!F) return;
    fingerPlay(F.phase === "script" && !!(F.script && F.script.finger));
    if (F.phase !== "walk" && (F.y || F.air)) { F.y = 0; F.vy = 0; F.air = false; }     // a scene took her: back on the ground

    // keep road coordinates, the invisible car anchor, and the world in step with her
    const near = rd.nearest(F.pos.x, F.pos.z, F.s, _n);
    F.s = near.s; F.d = near.d;
    // (a town's streets meet at right angles: it keeps the walking frame steady round corners)
    F.h = F.home && F.home.frame ? F.home.frame(F, near.h, dt)
        : ctx.town && ctx.town.active && ctx.town.footYaw ? ctx.town.footYaw(F, near.h, dt) : near.h;
    const car = ctx.car;
    car.pos.set(F.pos.x, 0, F.pos.z);
    car.s = F.s; car.d = F.d; car.h = F.h;
    car.vx = car.vz = 0;
    car.obj.visible = false;
    F.camYaw += wrapAngle(F.h - F.camYaw) * Math.min(1, dt * 2);
    if (P.recentre && (F.phase === "walk" || F.script?.hand) && ctx.cam && ctx.cam.free) ctx.cam.free.recentre(F.lulu.obj.rotation.y);

    trafficStep(dt);
    if (!F) return;
    updateActors(dt, true);
    car.fx.update(dt);
    if (!F) return;          // (an actor can end the walk mid-update — then there's nothing left to step; sweep-logic2)
    updateStub(dt);
    if (F.phase !== "intro") {
        pickups();
        spawners(dt);
        updatePeds(dt);
        updateAnimals(dt);
        updateParked(dt);
        updateBooth(dt);
        updateAvigail(dt);
        updateChase(dt);
        if (!F) return;
        B.update(F, dt);
        if (!F) return;
        if (F.phase === "walk") { F.offered = true; interact(P, dt); }
        else if (F.offered) { F.offered = false; if (/^(hail|approach|enter|knock)$/.test(F.phase)) H.prompt(""); }          // (she's on her way to it: "✋ HAIL RIDE" stood there till the car had stopped, its button gone)
        if (!F) return;
        chatter(dt);
        arrivedOnFoot();
        if (!F) return;
    }
    // (a ✋ / a doorway took her into a room THIS frame — the state changed under us and exit() already put the street's
    //  overlays away: re-showing the bubbles here left "No car? No problem." frozen over the room for the whole visit)
    if (ctx.state !== "footRun") { showBubbles(false); return; }
    stats(dt);
    hud(dt);
    showBubbles(!ctx.paused && !H.screenOpen());
    updateBubbles(dt, ctx.camera);
}

// another feature's scripted moment on foot (streets' carjack / bail-out roll): its update owns Lulu
// until it returns false; the world, traffic and townsfolk keep living around her
// 📱🖱️ A script with `tap: true` is played with ONE press (a chant on the beat, a clap, a paddle swing): the ✋ button stays
// up while it runs AND a tap / a click anywhere on the picture is that press. (A script hides the walk's ✋, so on a phone
// these games had nothing to press — the owner, 2026-12-21. Not a tap on a real button: those press what they say.)
let scriptTap = false;
document.addEventListener("pointerdown", e => {
    if (!F || F.phase !== "script" || !F.script || !F.script.tap || ctx.state !== "footRun" || ctx.dialogOpen) return;
    const t = e.target;
    if (t && t.closest && t.closest("button, a, input, select, textarea")) return;
    scriptTap = true;
}, true);
function updateScript(dt, P) {
    const sc = F.script;
    let more = false;
    if (scriptTap && sc && sc.tap && P) P.interact = true;
    scriptTap = false;
    try { more = !!(sc && sc.update(dt, P, F)); } catch (e) { console.error("[foot] script", e); }
    if (!F || F.phase !== "script" || F.script !== sc) return;
    const word = sc.handWord ? (sc.hand ? sc.handWord : "") : sc.tap ? "TAP" : "";      // (a game played with one press and no word of its own: the ✋ went on saying what it said before, DRIVE under a protest chant)
    if (handBtn && word) { const html = `👉<small>${word}</small>`; if (handBtn.dataset.html !== html) { handBtn.dataset.html = html; handBtn.classList.add("has"); handBtn.innerHTML = html; } }      // (what the ✋ does in this script, in one word: features/chopper)
    if (!more && P && (sc.hand || sc.tap)) P.interact = false;          // (the ✋ that ended it is spent: the same press, the same frame, began the nearest ✋ again. "DONE" in the Dead Sea's mud put her back in the mud)
    if (!more) { F.script = null; F.phase = "walk"; F.phaseT = 0; if (!sc.keepVel) F.vel.set(0, 0, 0); }    // (keepVel: features/moves' roll comes out still moving — ci/roll2)
}

/** The yaw "up on the stick" means while she walks: the free camera's (third-person), else the road's. */
function frameYaw() {
    const c = ctx.cam && ctx.cam.free;
    return c && F.camFree ? c.yaw : F.h;
}
/** A card is up (a letter from the bank, a till): the pad is the card's. Its own press must not ALSO be hers: "Done" on the bank's letter pressed
 *  the mailbox behind it, and the stick walked her down the street behind the card. (3 frames on: the press that closed it; interact() feeds the card) */
function cardUp() { if (H.screenOpen()) F.cardF = ctx.frames; return F.cardF != null && ctx.frames - F.cardF < 4; }
/** Her place, never lost: whatever it was that broke it (it says so once), she stands at her last good step — without this one bad number froze the game for good. */
const LAST = { x: NaN, z: NaN, told: false }, fin = Number.isFinite;
function keepPlace(px, pz) {
    if (fin(F.pos.x) && fin(F.pos.z)) { LAST.x = F.pos.x; LAST.z = F.pos.z; return; }
    if (!LAST.told) { LAST.told = true; console.warn("[foot] her place was lost: " + (fin(px) && fin(pz) ? "" : "before the step, ") + (fin(F.vel.x) && fin(F.vel.z) ? "not her speed" : "her speed") + ", camera " + frameYaw() + ", h " + F.h); }
    const c = ctx.cam && ctx.cam.free; if (c && !fin(c.yaw)) c.yaw = fin(F.h) ? F.h : 0;
    F.vel.set(0, 0, 0); if (fin(px) && fin(pz)) { LAST.x = px; LAST.z = pz; } if (fin(LAST.x)) { F.pos.x = LAST.x; F.pos.z = LAST.z; }
}
function walk(dt, P = {}) {
    const L1 = F.lulu, still = ctx.dialogOpen || cardUp();
    let mx = still ? 0 : input.moveX, my = still ? 0 : input.moveY;
    let mag = Math.min(1, Math.hypot(mx, my));
    const running = input.boost || (input.device === "gamepad" && input.throttle > 0.5) || (input.device === "touch" && mag > 0.9);
    // the stick is relative to the CAMERA (up = away from it), as in any third-person game
    const h = F.frameYaw = frameYaw();
    const fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h);
    let wx = fx * -my + rx * mx, wz = fz * -my + rz * mx;
    const wl = Math.hypot(wx, wz);
    if (wl > 1) { wx /= wl; wz /= wl; }
    if (F.goDoor) {
        const G = F.goDoor, gx = G.x - F.pos.x, gz = G.z - F.pos.z, gd = Math.hypot(gx, gz);
        if (mag > 0.15 || (G.t -= dt) <= 0 || gd < 0.15) F.goDoor = null; else { mag = 1; wx = gx / gd; wz = gz / gd; }
    }
    // turned round at the edge of the fields (a goose, a dog, a sprinkler…): she runs back toward the road
    const shooed = B.steer(F, wx, wz, _st);
    if (shooed) { wx = _st.x; wz = _st.z; }
    const sp = (F.buskT > 0 && !shooed ? 0 : (running || shooed ? RUN : WALK)) * B.speedMul(F);   // tall grass, mud, sore feet
    _v.set(wx * sp, 0, wz * sp);
    // on the ground she turns on a dime; in the air the stick only bends the flight a little
    const grip = F.air ? JUMP.airCtl : (F.landT > 0 && F.landHard ? 3 : (mag > 0.05 || shooed ? 9 : 12));
    if (F.air && mag < 0.05) _v.copy(F.vel);           // (let go mid-air: she keeps her momentum)
    F.vel.lerp(_v, Math.min(1, dt * grip));
    B.damp(F);                   // at the fence line she slides along it (no wall to grind against)
    const px0 = F.pos.x, pz0 = F.pos.z;
    F.pos.x += F.vel.x * dt;
    F.pos.z += F.vel.z * dt;
    const g = collideStatic(); keepPlace(px0, pz0);
    const near = road().nearest(F.pos.x, F.pos.z, F.s, _n);
    B.limit(F, near, dt);        // safety net just inside the fence (the old far fence in the town / a party)
    if (near.s < 4 && road() !== ctx.world.highway) { F.pos.x += Math.sin(near.h) * (4 - near.s); F.pos.z += Math.cos(near.h) * (4 - near.s); }
    // the jump (jump.js): up, over, onto — and the landing
    const canJump = !still && !(F.buskT > 0);
    const was = F.air;
    const ev = airStep(F, dt, P, g, canJump);
    if (ev === "jump") jumped();
    else if (ev === "land") landed(was);
    if (F.landT > 0) F.landT -= dt;
    const speed = Math.hypot(F.vel.x, F.vel.z);
    if (speed > 0.25) faceTurn(L1, F.vel.x, F.vel.z, dt, F.air ? 4 : 10);
    // pose: a dip + a forward crouch as she lands, a lean when running
    const lk = F.landT > 0 ? Math.sin(Math.min(1, F.landT / (F.landHard ? 0.26 : 0.16)) * Math.PI) : 0;
    L1.obj.position.set(F.pos.x, 0.05 + F.y - lk * (0.05 + 0.08 * (F.landP || 0)), F.pos.z);
    const lean = F.air ? (F.vy > 0 ? -0.12 : 0.1) : (speed > RUN * 0.7 ? 0.14 : 0) + lk * 0.3;
    L1.obj.rotation.x += (lean - L1.obj.rotation.x) * Math.min(1, dt * (F.air ? 10 : 6));
    L1.obj.rotation.z = 0;
    // 🧱 (ci/lookpass5-treadmill) her legs go at the speed she REALLY covers the ground — pushing into a wall / a car she
    // comes to a stand instead of stepping on the spot; sliding along it she walks at the slide (smoothed: a push-out jitters)
    const real = dt > 0 ? Math.min(RUN * 1.3, Math.hypot(F.pos.x - px0, F.pos.z - pz0) / dt) : speed;
    F.legSp = !Number.isFinite(F.legSp) ? real : F.legSp + (Math.min(speed, real) - F.legSp) * Math.min(1, dt * 14);
    L1.update(dt, { walk: F.air ? 0 : F.legSp, dance: F.buskT > 0, wave: F.waveT > 0, air: F.air ? (F.vy > 0 ? 1 : -1) : 0 });
    if (F.waveT > 0) F.waveT -= dt;
    // shield blink
    // (the blink says "just been hit": a courtesy shield — out of the car, out of a door: G.invSoft — doesn't flicker her)
    L1.obj.visible = !(ctx.G.invT > 0 && !ctx.G.invSoft && F.phase === "walk" && Math.floor(ctx.time * 12) % 2 === 0 && ctx.G.invT < 1.9);
    F.distAcc += speed * dt;
}
/** 🔄 (ci/lookpass5-turn) She turns to face where she's going — eased as before for a small change of way, but never
 *  faster than TURN.max (a half-turn takes ~0.25 s, not one 60° whip); her movement itself still answers the stick at once. */
const TURN = { max: 12.5 };      // rad/s (≈ 720°/s)
function faceTurn(L1, vx, vz, dt, rate) {
    const o = L1.obj;
    let d = Math.atan2(vx, vz) - o.rotation.y;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const cap = TURN.max * dt;
    o.rotation.y += Math.max(-cap, Math.min(cap, d * Math.min(1, dt * rate)));
}
function jumped() {
    if (F.jumps <= 1 || (S.coach.jump || 0) < 3) coachDid("jump");
    B.engaged(F, "jump");
    emit("foot:jump", { long: !!F.longJump, from: F.from });
    emit("stat", { id: "footJumps", n: 1 });
}
/** Touchdown: feedback, and the style combo (features/moves) if she cleared or climbed something. */
function landed() {
    landFx(F);
    const mv = ctx.moves;
    const climbed = F.ground > 0.3 && F.ground > F.from + 0.2;
    const cleared = F.over > 0.3 && F.ground < F.over - 0.2;
    if (mv && mv.addMove && mv.on) {
        if (F.longJump) mv.addMove("longjump", 220, "🦘 LONG JUMP!", { foot: true, color: "#FFD54F" });
        else if (climbed) {
            mv.addMove("perch", 140, F.ground > 1.3 ? "🚗 ON THE ROOF!" : "🧍‍♀️ UP TOP!", { foot: true, color: "#80DEEA" });
            if (F.ground > 1.3 && mv.save && mv.save.q) mv.save.q.roofs = (mv.save.q.roofs || 0) + 1;
        }
        else if (cleared) mv.addMove("hop", 100, `🦘 HOP${F.overKind === "car" ? " — OVER THE HOOD" : F.overKind === "rail" ? " — OVER THE RAIL" : ""}!`, { foot: true, color: "#80DEEA" });
    }
    if (climbed) emit("stat", { id: "footPerches", n: 1 });
    emit("foot:land", { y: F.ground, hard: !!F.landHard, over: F.over, kind: F.overKind, long: !!F.longJump });
    F.longJump = false;
}

const _famP = new THREE.Vector3();
/** Push her out of what's solid at her height (jump.js), find the ground under her. */
function collideStatic() {
    return collideAll(F, (p, reach) => {
        if (F.booth) pushC(p, F.booth.x, F.booth.z, 0.95);
        if (F.y < 1.6) for (const ped of F.peds) pushC(p, ped.p.obj.position.x, ped.p.obj.position.z, 0.3);
        // (her own family on the porch: Ima in the doorway, Dina on the step. She walked right into them, two heads in one)
        const fam = F.phase === "walk" && F.y < 1.6 && ctx.places && ctx.places.home && ctx.places.home.people;
        if (fam) for (const k of ["ima", "dina"]) { const o = fam[k] && fam[k].obj; if (!o || !o.visible || !o.parent || !o.parent.visible) continue; o.getWorldPosition(_famP); if (Math.abs(_famP.x - p.x) < 2 && Math.abs(_famP.z - p.z) < 2) pushC(p, _famP.x, _famP.z, k === "dina" ? 0.18 : 0.26); }
        // a stopped car she can hop onto (her own, a stopped traffic car): two boxes, hood + roof
        for (const c of ctx.traffic.cars) {
            if (!standable(c)) continue;
            const dx = c.x - p.x, dz = c.z - p.z;
            if (dx * dx + dz * dz > 49) continue;
            carBox(p, c.x, c.z, c.h, carDims(carKey(c)), reach);
        }
    });
}
/** A traffic car she can stand on: stopped, car-shaped (her own stub, a sedan / cop / van, a town minivan). */
function carKey(c) { return c.data && c.data.footStub ? (F.car ? F.car.key : "lulu") : c.kind; }
function standable(c) {
    const sp = c.hit ? Math.hypot(c.vx, c.vz) : c.speed;
    if (sp > 0.6) return false;
    const k = carKey(c);
    return !!carDims(k) && !/truck|bus|ambul|dozer/.test(k);
}
/** Roughly how tall a traffic car is (her feet above this = it passes under her). */
function carTop(c) {
    const D = carDims(carKey(c));
    return D ? Math.max(D.hood, D.roof) : 9;
}
function pushCircle(x, z, r) {
    const p = F.pos, dx = p.x - x, dz = p.z - z, rr = r + LULU_R;
    const d2 = dx * dx + dz * dz;
    if (!(d2 < rr * rr) || d2 < 1e-8) return false;
    const d = Math.sqrt(d2);
    p.x = x + dx / d * rr; p.z = z + dz / d * rr;
    return true;
}
function pushOut(o, circles, r) {
    const fx = Math.sin(o.h), fz = Math.cos(o.h);
    let hit = false;
    for (const co of circles) hit = pushCircle(o.x + fx * co, o.z + fz * co, r) || hit;
    return hit;
}

// ── traffic around a pedestrian ─────────────────────────────────────────
function trafficStep(dt) {
    const T = ctx.traffic, rd = road();
    for (const c of T.cars) {
        if (c.hit || c.ai || c.free) continue;
        if (c.data.footAttn === undefined) c.data.footAttn = Math.random() < F.attn;
        const g = (F.s - c.s) * c.dir;
        if (g > 0 && g < 34 && Math.abs(c.d - F.d) < 1.8 && F.phase !== "intro") {
            if (c.data.footAttn) c.want = Math.min(c.want, Math.max(0, (g - 7) * 0.7));
            else if (!c.data.footHonk && g < 28) { c.data.footHonk = true; beep(2); floater(c.obj, pick(["BEEP BEEP!", "📣 Outta the ROAD!", "📣 MOVE, lady!"]), "#FFFFFF", 1.3, 1.8, { flavour: true }); }    // (the beep says it: colour, in the bubble budget)
        }
    }
    // cars come up from behind her (the built-in spawner only adds them ahead)
    F.behindT -= dt;
    if (F.behindT <= 0 && ctx.enabled("foot") && !partyOn()) {      // (a party's traffic is the shared, seeded one)
        F.behindT = Math.max(1.6, 4.4 - F.level * 0.15) * rand(0.7, 1.3);
        const d = LANES_OURS[Math.random() < 0.5 ? 0 : 1];
        const s = F.s - 150;
        if (s > 20 && T.laneFree(s, d, 1, 30)) {
            const mix = T.config.mix;
            let r = Math.random() * Object.values(mix).reduce((a, b) => a + b, 0), kind = "sedan";
            for (const [k, w] of Object.entries(mix)) { if ((r -= w) <= 0) { kind = k; break; } }
            T.add(kind, s, d, 1, rand(15, 23));
        }
    }
    // (never below 0: a day that started at home in Midwood measured this from a town street's metre — lookpass2)
    const diff = Math.max(0, Math.min(1, (F.s - (ctx.G.startS || 0)) / 9000)) * 0.6 + Math.min(0.4, F.level * 0.03);
    const events = T.update(dt, PROXY, F.s, F.d, diff, false, ctx.time);
    for (const e of events) {
        if (e.type === "oncomingHonk" && F.phase === "walk") H.toast("📣 BEEP! Off the road, lady!", "red");
    }
    // cars vs. Lulu: slow ones shove her, fast ones knock her flat
    if (F.phase === "intro" || F.phase === "knock" || F.phase === "arrest" || F.phase === "script" || F.phase === "getin") return;
    for (const c of T.cars) {
        const dx0 = c.x - F.pos.x, dz0 = c.z - F.pos.z;
        if (!(dx0 * dx0 + dz0 * dz0 <= 64)) continue;          // (this way round: a car without a place is nowhere near her)
        if (F.y > 0.05 && (F.y > carTop(c) || standable(c))) continue;     // she's above it / up on it (collideStatic's boxes)
        if (standable(c) && F.phase === "walk") continue;
        const sp = c.hit ? Math.hypot(c.vx, c.vz) : c.speed;
        const fx = Math.sin(c.h), fz = Math.cos(c.h);
        for (const co of c.spec.circles) {
            const qx = c.x + fx * co, qz = c.z + fz * co;
            const dx = F.pos.x - qx, dz = F.pos.z - qz, rr = c.spec.r + LULU_R;
            const d2 = dx * dx + dz * dz;
            if (!(d2 < rr * rr)) continue;
            const d = Math.sqrt(d2) || 1e-3;
            F.pos.x = qx + dx / d * rr; F.pos.z = qz + dz / d * rr;
            if (sp > 3.2 && F.y < 0.5) { knockout(c, sp); return; }      // (up on a car that pulls away: she just slides off)
        }
    }
}

function knockout(c, sp) {
    const G = ctx.G;
    const fx = Math.sin(c.h), fz = Math.cos(c.h);
    if (G.invT > 0) {   // shielded: just a shove out of the way
        F.vel.set(fx * 4, 0, fz * 4);
        return;
    }
    // (hooks.footHit — features/buzz's 💪 Nerve: a knock that would cost a heart can be shrugged off — a shove instead)
    if (!partyOn() && vetoHooks("footHit", { sp, who: c.who || "" })) { F.vel.set(fx * 4, 0, fz * 4); G.invT = Math.max(G.invT, 1.2); G.invSoft = true; return; }
    if (partyOn()) {
        // with friends a knock is a pratfall: flat on her back, up again, no heart lost (the party's BONK rules)
        G.invT = 2.0;
        H.flash();
        A.sfxBump();
        rumble(0.8, 0.9, 380, true);
        floater(F.lulu.obj, c.who ? `BONK! — ${c.who}!` : pick(["BONK! 💫", "OOF! 💫", "Watch it!! 💫"]), "#FFD54F", 1.4);
        ctx.car.fx.burst(F.pos.x, 1.0, F.pos.z, 18, 4, [1, 0.94, 0.46], 0.45, 0.6);
        if (F.hotwire) { F.hotwire = null; hot.classList.add("hidden"); }
        F.approach = null; F.hail = null;
        F.knock = { vx: fx * Math.min(7, sp * 0.35), vz: fz * Math.min(7, sp * 0.35), vy: 3.0, y: 0.05, fatal: false };
        F.phase = "knock"; F.phaseT = 0;
        F.vel.set(0, 0, 0);
        emit("stat", { id: "footKnockouts", n: 1 });
        return;
    }
    G.hearts--;
    G.invT = 2.0;
    G.crashes = (G.crashes || 0) + 1;
    H.setHearts(G.hearts, G.maxHearts);
    H.flash();
    A.sfxCrash(0.5);          // (a body, not a windshield)
    rumble(1, 1, 450, true);
    S.knockouts++; saveSoon();
    if (!c.ai) { c.want = 0; c.speed *= 0.4; }
    const info = { power: 0.7, why: "Clipped by a car — on FOOT!", source: "foot" };
    emit("damage", info);
    emit("stat", { id: "footKnockouts", n: 1 });
    floater(F.lulu.obj, G.hearts > 0 ? "OW! watch it!" : "💫", "#FF8A80", 1.4);
    ctx.car.fx.burst(F.pos.x, 1.0, F.pos.z, 18, 4, [1, 0.85, 0.45], 0.45, 0.6);
    if (F.hotwire) { F.hotwire = null; hot.classList.add("hidden"); }
    F.approach = null; F.hail = null;
    F.knock = { vx: fx * Math.min(9, sp * 0.45), vz: fz * Math.min(9, sp * 0.45), vy: 3.2, y: 0.05, fatal: G.hearts <= 0 };
    F.phase = "knock"; F.phaseT = 0;
    F.vel.set(0, 0, 0);
}

function updateKnock(dt) {
    const k = F.knock, o = F.lulu.obj, t = F.phaseT;
    if (t < 0.55) {
        F.pos.x += k.vx * dt; F.pos.z += k.vz * dt;
        k.vx *= Math.exp(-2 * dt); k.vz *= Math.exp(-2 * dt);
        k.vy -= 14 * dt; k.y = Math.max(0.05, k.y + k.vy * dt);
        if (!k.down && k.vy < 0 && k.y <= 0.05) { k.down = true; if (!ctx.skipping) A.sfxLand(0.9); }      // (she's thrown, and lands: heard when she does)
        o.rotation.x += (-1.5 - o.rotation.x) * Math.min(1, dt * 9);
    } else if (t < (k.dazed ? 1.7 : 1.15)) {      // (knocked out: a beat longer flat on her back, seeing stars)
        k.y += (0.2 - k.y) * Math.min(1, dt * 10);
        o.rotation.x = -1.5;
        if (k.dazed && Math.random() < 0.25) ctx.car.fx.emit(F.pos.x + rand(-0.4, 0.4), 0.7, F.pos.z + rand(-0.4, 0.4), 0, 0.8, 0, 0.5, 0.25, [1, 0.9, 0.4]);
    } else {
        k.y += (0.05 - k.y) * Math.min(1, dt * 10);
        o.rotation.x += (0 - o.rotation.x) * Math.min(1, dt * 8);
    }
    collideStatic();
    o.position.set(F.pos.x, k.y, F.pos.z);
    o.visible = true;
    F.lulu.update(dt, { walk: 0, cheer: t > 1.15 && t < 1.5 && !k.fatal && !k.dazed });
    if (k.fatal && t > 1.0) { knockedOut(); return; }
    if (t > (k.dazed ? 2.1 : 1.55)) { o.rotation.x = 0; F.phase = "walk"; F.phaseT = 0; F.knock = null; }
}

// Out of hearts on foot: a KNOCK-OUT (core's rule: score banked + a small fee, hearts back) — now and then the ER
// scoops her up (a moment, skippable; its bill instead of the fee), otherwise she sits up, sees stars, and walks it off.
const ER_ON_FOOT = 0.2;
/** How likely the ER scoops her up after a knock-out on foot. Never in a town: the ER is a set on the highway side, so
 *  she'd wake up outside town (until the hospital is a real building there — roadmap 4). */
const erChance = () => (ctx.town && ctx.town.active && !(ctx.civic && ctx.civic.here) ? 0 : ER_ON_FOOT);   // (features/places: a town with a hospital)
function knockedOut() {
    const force = ctx.foot.force.er;
    const er = ctx.er && ctx.er.admit && (force === true || (force !== false && ctx.enabled("foot") && Math.random() < erChance()));
    const info = { why: "Clipped by a car — on FOOT!", source: "foot" };
    if (er) {
        runKnockout(info, { fee: false, hearts: false, where: "foot" });
        end("er");
        try { ctx.er.admit("knockout"); } catch (e) { console.error(e); ctx.G.hearts = ctx.G.maxHearts; start("discharged"); }
        return;
    }
    const ko = runKnockout(info, { where: "foot" });
    F.knock.fatal = false;
    F.knock.dazed = true;
    floater(F.lulu.obj, "💫 ✨ 💫", "#FFD54F", 1.6);
    bubble(F.lulu.obj, pick(L.FOOT_INTRO_LINES.getUp), 2.6);
    emit("foot:knockout", { n: ko.n });
}

// ── the intro: she hops out over the door, the car smokes, LULU ON FOOT ──
function updateIntro(dt) {
    if (F.getout) return updateGetOut(dt);
    const o = F.lulu.obj, t = F.phaseT, T = F.introDur;
    const k = clamp(t / (T * 0.5), 0, 1);
    const e = k * k * (3 - 2 * k);
    F.pos.lerpVectors(F.hopFrom, F.hopTo, e);
    const y = F.hopFrom.y * (1 - e) + Math.sin(e * Math.PI) * 0.6 + 0.05;
    o.position.set(F.pos.x, Math.max(0.05, y), F.pos.z);
    if (k < 1 && F.hopFrom.distanceToSquared(F.hopTo) > 0.01) F.lulu.face(F.hopTo.x + (F.hopTo.x - F.hopFrom.x), F.hopTo.z + (F.hopTo.z - F.hopFrom.z), dt, 10);
    else if (F.car) F.lulu.face(F.car.stub.x, F.car.stub.z, dt, 3);
    F.lulu.update(dt, { walk: k < 1 ? 2 : 0, cheer: k < 0.5 && F.reason !== "droveOff" });
    const prog = t / T;
    if (!F.titleShown && prog > 0.2 && F.reason !== "droveOff" && F.reason !== "knockout") {
        F.titleShown = true;
        // (a hint: once she's seen it, it isn't repeated every time she steps out — ci/calmfoot. A wreck still says so.)
        // (ci/artpass: only when she has NO car to get back into — "borrow a car" with her own pink car beside her read wrong)
        if ((!save3d.footTitleSeen || !CHOSE_FOOT.includes(F.reason)) && !(F.car && F.car.drivable)) { save3d.footTitleSeen = true; saveSoon(); H.banner(`🚶‍♀️ <b>LULU ON FOOT</b><small>borrow a car to get back on the road</small>`, 2600); }
    }
    if (!F.introSaid && prog > 0.32) { F.introSaid = true; bubble(o, F.introLine, 3.2); }
    // (she's hers again as soon as she's on her feet — the banner and her line carry on while she walks)
    if (t >= T * 0.6) beginWalk();
}
// ── 🚪 getting out through the door (ci/cardoors) ──
const DOOR_OUT = new Set(["droveOff", "parked"]);
const GETOUT = { open: 0.2, rise: 0.12, step: 0.36, shutAt: 0.44, shut: 0.26 };      // s — on her feet + walking at ~0.48 s (as before)
const solidAt = (p, stub) => !!(ctx.unstuck && ctx.unstuck.normal && ctx.unstuck.normal(p.x, p.z, "foot", { ignore: stub }));
/** Is (x, z) a bad place to step out to: a wall / a car / something solid, or a lane with a car coming? */
function stepOutBlocked(x, z, stub) {
    const U = ctx.unstuck;
    if (U && U.normal) { const why = U.normal(x, z, "foot", { ignore: stub }); if (why) return why; }
    const rd = road(), n = rd.nearest(x, z, F ? F.s : 0, {});
    const st = n && n.street, lane = st ? Math.abs(n.d) < (st.parkLane ? st.park - 1.0 : 3.5 * (st.lanes || 1) - 0.3) : Math.abs(n.d) < 6.2;
    if (!lane) return null;
    for (const c of ctx.traffic.cars) {
        if (c === stub || (c.data && c.data.footStub) || (c.speed || 0) < 1) continue;
        const dx = x - c.x, dz = z - c.z, d2 = dx * dx + dz * dz;
        if (d2 > 45 * 45) continue;
        const fx = Math.sin(c.h), fz = Math.cos(c.h), ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
        if (ahead > -2 && side < 2.8) return "traffic";       // (a car passing that close would clip the door, or her)
    }
    return null;
}
/** Pick her side (the driver's unless it's blocked, then the passenger's — she slides over), aim her feet there, open
 *  that door. No door to swing (LOW, today's car): the old hop over the door, toward the roadside. */
function doorOut(F, h) {
    const CD = ctx.carDoors, stub = F.car.stub, obj = stub && stub.obj;
    if (!CD || !obj) return;
    const v = { x: stub.x, z: stub.z, h: stub.h != null ? stub.h : h };
    const spot = s => carPt(v, s * 1.35, 0.05, -0.35);
    let sides = [1, -1].filter(s => CD.has(obj, s));
    // (a borrowed hard-top whose road build has no door: its full build stands in until the door has shut)
    if (!sides.length && F.car.key && F.car.key !== "lulu" && CD.dress(obj, F.car.key.replace(/__(full|lite)$/, ""), F.car.colors, 1, { auto: true })) sides = [1, -1].filter(s => CD.has(obj, s));
    if (!sides.length) return;
    let side = null;
    for (const s of sides) { const p = spot(s); if (!stepOutBlocked(p.x, p.z, stub)) { side = s; break; } }
    if (side == null) {
        // both blocked: today's rule — out toward the roadside
        const p0 = spot(sides[0]), rd = road(), n0 = Math.abs(rd.nearest(p0.x, p0.z, F.s, {}).d);
        const p1 = sides[1] ? spot(sides[1]) : null, n1 = p1 ? Math.abs(rd.nearest(p1.x, p1.z, F.s, {}).d) : -1;
        side = p1 && n1 > n0 ? sides[1] : sides[0];
    }
    F.hopTo.copy(spot(side));
    F.hopFrom = carPt(v, 0.38, 0.62, -0.06);
    F.getout = { v, obj, side, mid: carPt(v, side * 0.85, 0.5, -0.25), shut: false };
    CD.swing(obj, side, 1, GETOUT.open);
}
/** Out of a friend's car she rode in: from her own seat, through that seat's door if it has one, to a spot nobody else gets. */
function outOfTheirs(F, o) {
    const CD = ctx.carDoors, stub = F.car && F.car.stub, lane = p => { const n = road().nearest(p.x, p.z, F.s, {}), st = n && n.street; return st ? Math.abs(n.d) < (st.parkLane ? st.park - 1.0 : 3.5 * (st.lanes || 1) - 0.3) : Math.abs(n.d) < 6.2; };
    const why = p => stepOutBlocked(p.x, p.z, stub), to = o.to.find(p => !lane(p) && !why(p)) || o.to.find(p => !why(p)) || o.to.find(p => !lane(p)) || o.to[0], own = to === o.to[0];
    F.hopFrom = carPt(o.v, ...o.seat); F.hopTo.set(to.x, 0.05, to.z);
    if (!own || !CD || !o.obj || !CD.has(o.obj, o.code)) return;
    F.getout = { v: o.v, obj: o.obj, side: o.code, mid: carPt(o.v, o.side * (Math.abs(o.seat[0]) + 0.4), Math.max(0.5, o.seat[1] - 0.1), o.seat[2]), shut: false };
    CD.swing(o.obj, o.code, 1, GETOUT.open);
}
function updateGetOut(dt) {
    const g = F.getout, o = F.lulu.obj, t = F.phaseT, CD = ctx.carDoors;
    // rise in the seat · step through the open door · onto her feet, facing out — then it shuts behind her
    const k = clamp((t - GETOUT.rise) / GETOUT.step, 0, 1), e = k * k * (3 - 2 * k);
    const px = F.pos.x, pz = F.pos.z;
    if (e < 0.5) F.pos.lerpVectors(F.hopFrom, g.mid, e * 2); else F.pos.lerpVectors(g.mid, F.hopTo, e * 2 - 1);
    const y = hipY(F.hopFrom.y, 1 - e, 0.06 + 0.03 * Math.min(1, t / GETOUT.rise));          // (her hips slide off the seat as she straightens: never up on it)
    o.position.set(F.pos.x, Math.max(0.05, y), F.pos.z);
    const out = Math.atan2(F.hopTo.x - g.v.x, F.hopTo.z - g.v.z);
    o.rotation.y += wrapAngle((k < 0.15 ? g.v.h : out) - o.rotation.y) * Math.min(1, dt * 10);
    o.rotation.x = 0.28 * Math.sin(clamp(e * 1.4, 0, 1) * Math.PI);          // (she ducks out, then straightens up)
    handOn(g.obj, g.side, k < 0.4 ? t / 0.08 : 1 - (k - 0.4) / 0.3, dt);      // (her hand pushes the door open)
    F.lulu.update(dt, { walk: k > 0.1 && k < 1 && dt > 0 ? Math.hypot(F.pos.x - px, F.pos.z - pz) / dt : 0, sit: k <= 0.1 });
    // 🎞️ her weight leaves the seat as she steps through: the parked car rises a touch on its springs and settles
    if (!g.sprung && k > 0.55 && g.obj && ctx.anim) {
        g.sprung = true;
        for (const c of g.obj.children) {
            if (!c.visible) continue;
            const y0 = c.position.y;
            ctx.anim.to(c, { "position.y": y0 + 0.035 }, { dur: 0.13, ease: "out", yoyo: true, key: "springs", onDone: () => { c.position.y = y0; } });
        }
    }
    if (!g.shut && t >= GETOUT.shutAt) { g.shut = true; if (CD) CD.swing(g.obj, g.side, 0, GETOUT.shut); }
    if (t >= GETOUT.rise + GETOUT.step) {
        // on her feet: the rest of the intro (its line, the banner, when she's hers) carries on from where she stands
        F.getout = null; F.lulu.hand = null;
        o.rotation.x = 0;
        F.hopFrom = F.hopTo.clone();
        updateIntro(0);
    }
}
function beginWalk() {
    F.phase = "walk"; F.phaseT = 0;
    // the free camera starts from the picture on screen (no swing), and from now on "up" is away from it
    if (ctx.cam && ctx.cam.free) {
        const fc = ctx.cam.free;
        fc.fromCamera(); F.camFree = true; F.looks0 = fc.looks;
        // (the climb-out shot looks a little across the road: square it up so "up" walks along the road — the 0.45 s
        // glide into the free camera hides the turn)
        for (const a of [F.h, F.h + Math.PI]) if (Math.abs(wrapAngle(a - fc.yaw)) < 0.5) fc.yaw = a;
        // (out of a door shot — ci/camfix: the free camera keeps the shot's bearing AND its height, which was picked clear of
        //  the car parked in the next stall / along the kerb; at today's low pitch that car pulled it in to a crop of her)
        if (F.outShot) {
            const s = F.outShot, dx = s.from.x - s.see.x, dz = s.from.z - s.see.z;
            fc.yaw = Math.atan2(-dx, -dz);
            fc.pitch = Math.atan2(s.from.y - s.see.y, Math.hypot(dx, dz));
        }
    }
    if (F.home && F.home.hint) ctx.G.hint = typeof F.home.hint === "function" ? F.home.hint() : F.home.hint;
    else if (F.reason === "knockout") { if (input.device !== "touch") ctx.G.hint = `${glyph("interact")} near your car to hop back in 🚗 · or take a walk`; }
    else {
        // the GOAL goes on the objective line (hud() › goalEl); the CONTROLS are the bottom hint the first walk only (per
        // device: a new controller = new buttons), for 6 s — the ✋ prompt above it stays (ci/exitsign: no permanent stack)
        // (not overseas: no car of hers came along, and the trip isn't about finding one)
        if (!(ctx.region && ctx.region.abroad)) F.goal = "Find a car to “borrow”";
        const hs = S.hints || (S.hints = {});
        if (input.device !== "touch" && !hs[input.device]) { hs[input.device] = 1; saveSoon(); ctx.G.hint = `${glyph("interact")} use things · ${glyph("boost")} run`; }
    }
    F.hintT = F.home && F.home.hintT ? F.home.hintT : 6; F.hintOwn = ctx.G.hint;
}
// (a finger after a controller: "L-stick … A to hop in" stayed up beside the WALK pad)
on("device", () => {
    if (!F || F.hintOwn == null || ctx.G.hint !== F.hintOwn) return;
    if (F.home && typeof F.home.hint === "function") ctx.G.hint = F.home.hint(); else if (!(F.home && F.home.hint) && input.device === "touch") ctx.G.hint = "";
    F.hintOwn = ctx.G.hint;
});

function updateStub(dt) {
    const c = F.car && F.car.stub;
    if (!c || !ctx.traffic.cars.includes(c)) return;
    const haz = c.obj.userData.footHaz;
    if (haz) { const on = !c.obj.userData.footHazOff && Math.sin(ctx.time * 6) > 0; for (const b of haz) b.visible = on; }
    if (F.car.wrecked) {
        const dx = c.x - F.pos.x, dz = c.z - F.pos.z;
        if (dx * dx + dz * dz < 4900 && Math.random() < (F.phase === "intro" ? 0.9 : 0.4)) {
            const fx = Math.sin(c.h), fz = Math.cos(c.h);
            ctx.car.fx.emit(c.x + fx * 1.5 + rand(-0.3, 0.3), 1.0, c.z + fz * 1.5 + rand(-0.3, 0.3), rand(-0.3, 0.3), rand(1.2, 2.2), rand(-0.3, 0.3), 1.6, 1.6, [0.42, 0.42, 0.44]);
            if (F.phase === "intro" && F.phaseT < 0.9 && Math.random() < 0.3) ctx.car.fx.burst(c.x + fx * 1.7, 0.9, c.z + fz * 1.7, 3, 3, [1, 0.7, 0.2], 0.25, 0.4);
        }
    }
}

// ── camera ──────────────────────────────────────────────────────────────
const shot = { from: new THREE.Vector3(), look: new THREE.Vector3() };
function footCamera(dt) {
    if (!F) return false;
    if (F.phase === "script" && F.script && F.script.camera) {
        try { if (F.script.camera(dt) === true) return true; } catch (e) { console.error("[foot] script camera", e); }
    }
    const cam = ctx.cam;
    // 🎥 the door shot (ci/camfix): in through a door — and out through one, until she's on her feet and walking
    if (F.phase === "getin" && F.getin && F.getin.shot) {
        const s = F.getin.shot;
        cam.cinematic(s.from, s.look, dt, 30, s.fov, { see: s.see });
        return true;
    }
    if (F.phase === "intro" && (F.getout || F.outShot) && ctx.camera) {
        if (!F.outShot) {
            F.outShot = pickDoorShot(F.getout.v, Math.sign(F.getout.side), clipCam, ctx.camera, [F.getout.obj, F.lulu.obj, ctx.car.obj], { her: F.hopTo, next: "behind" }) || null;
            // (into the shot: a glide that keeps her in the picture — or a cut, when the straight line there would pass
            //  through her in the seat / a wall)
            const s = F.outShot;
            if (s && ctx.cam.blend && !ctx.skipping) {
                const head = _hd.set(F.hopFrom.x, 1.4, F.hopFrom.z), c = ctx.camera.position;
                if (segDist(head, c, s.from) < 1.2 || s.blocked(head, c)) ctx.cam.snap(); else ctx.cam.blend(0.45, s.see);
            }
        }
        const s = F.outShot;
        if (s) { cam.cinematic(s.from, s.look, dt, 30, s.fov, { see: s.see }); return true; }
    }
    if (F.phase === "intro") {
        // a 3/4 shot over her shoulder, in the ROAD's frame (a wreck leaves the car facing any way — framing
        // off its heading parked the camera on top of the car), so when she starts walking the follow cam
        // behind her only drifts a little instead of swinging round through the car
        const ref = F.car ? F.car.stub : F.hopTo;
        const fx = Math.sin(F.h), fz = Math.cos(F.h), out = F.out || 1;
        const rx = -Math.cos(F.h) * out, rz = Math.sin(F.h) * out;
        const mx = (ref.x + F.hopTo.x) / 2, mz = (ref.z + F.hopTo.z) / 2;
        // (once per climb-out: the over-the-shoulder side that's clear of walls — parked side-on against a block of
        //  houses, the usual side put the camera inside them — and no farther back than the walls allow)
        if (!F.introCam) {
            const piv = new THREE.Vector3(mx, 1.2, mz), cand = [1, -1].map(k => {
                const dx = -fx * 6.2 + rx * 2.4 * k, dz = -fz * 6.2 + rz * 2.4 * k, D = Math.hypot(dx, 1.6, dz);
                const r = camClip(F, piv, dx / D, 1.6 / D, dz / D, D);
                return { k, D, lim: typeof r === "number" ? r : r.d };
            });
            const c = cand[0].lim >= cand[0].D - 0.01 || cand[0].lim >= cand[1].lim ? cand[0] : cand[1];
            F.introCam = { k: c.k, f: Math.min(1, c.lim / c.D) };
        }
        const ic = F.introCam;
        if (ic.f > 0.35) {          // (a wall right behind her on both sides: her own camera then, never a lens pressed into her)
        shot.from.set(mx + (-fx * 6.2 + rx * 2.4 * ic.k) * ic.f, 1.2 + 1.6 * ic.f, mz + (-fz * 6.2 + rz * 2.4 * ic.k) * ic.f);
        shot.look.set(mx + fx * 1.5, 1.0, mz + fz * 1.5);
        cam.cinematic(shot.from, shot.look, dt, 2.5, 52);
        return true;
        }
    }
    if (F.phase === "arrest" && F.arrest) {
        const a = F.arrest;
        shot.from.set(F.pos.x - Math.sin(F.h) * 7 + Math.cos(F.h) * 3, 3.2, F.pos.z - Math.cos(F.h) * 7 - Math.sin(F.h) * 3);
        shot.look.set((F.pos.x + a.x) / 2, 1.1, (F.pos.z + a.z) / 2);
        cam.cinematic(shot.from, shot.look, dt, 2, 50);
        return true;
    }
    // 🎬 a place's own framing while she stands there (ci/jerusalem2: the tram stop — its name, the tram's front + the
    //    street in one picture): fn(F) → { from, look, fov } | null; walking off it hands back to her camera
    if (F.phase === "walk" || F.phase === "script") for (const fn of FRAMES) {
        let s = null;
        try { s = fn(F); } catch (e) { s = null; }
        if (s) { cam.cinematic(s.from, s.look, dt, s.rate || 2.2, s.fov || 55); return true; }
    }
    const close = F.phase === "hotwire" || F.phase === "approach" || F.phase === "getin";
    if (!F.camFree || !cam.orbit) {
        // (a quiet place — F.hush: a calmer, wider shot that looks a little up, ci/jerusalem's Kotel plaza)
        cam.follow(F.lulu.obj, F.hush ? { dist: 7.4, height: 2.3, look: 2.1, yaw: F.camYaw, fov: 52 } : { dist: close ? 4.4 : 6.3, height: close ? 2.3 : 3.0, look: 1.15, yaw: F.camYaw, fov: 58 }, dt);
        return true;
    }
    // the FREE camera: where the player put it. It frames what she stands on (a bench, a car roof) and only some of
    // a jump's height; while the look is left alone it straightens gently along the road / street she walks down.
    F.camY += ((F.ground || 0) + Math.max(0, (F.y || 0) - (F.ground || 0)) * 0.4 - F.camY) * Math.min(1, dt * 6);
    let dip = 0;
    if (F.landT > 0 && !save3d.settings.calm) dip = Math.sin(Math.min(1, F.landT / (F.landHard ? 0.26 : 0.16)) * Math.PI) * (0.04 + 0.1 * (F.landP || 0));
    cam.orbit(F.lulu.obj, { dist: close ? 4.8 : F.hush ? 7.4 : 6.6, look: close ? 1.05 : F.hush ? 1.8 : 1.2, fov: F.hush ? 52 : 58, y: F.camY - dip, feet: Math.max(0, Math.min(F.ground || 0, F.camY)), auto: autoFollow(), clip: clipCam }, dt);
    return true;
}
// (the free camera stays on her side of a wall: jump.js camClip — the colliders she walks into, a town's blocks)
// (ci/sweep-camera: + the airport's terminal + tower boxes, as the chase cam has — on foot at the kerb the free camera only
//  knew the terminal's collision circles)
/** JFK's walls for the lens: the terminal + the tower (airport), the hotel's leaning glass front (hotel). */
const airClip = (tgt, dx, dy, dz, D) => {
    const a = ctx.airport && ctx.airport.camClip ? ctx.airport.camClip(tgt, dx, dy, dz, D) : null, h = ctx.hotel && ctx.hotel.camClip ? ctx.hotel.camClip(tgt, dx, dy, dz, D) : null;
    return a == null ? h : h == null ? a : Math.min(a, h);
};
const clipCam = (tgt, dx, dy, dz, D) => {
    if (!F) return D;
    const r = camClip(F, tgt, dx, dy, dz, D), air = airClip(tgt, dx, dy, dz, D);
    // (a townsperson right in front of the lens near her counts like a wall: the camera comes in on her side — features/homes)
    let ppl = null;
    if (ctx.homes && ctx.homes.camBlock) { try { ppl = ctx.homes.camBlock(tgt, dx, dy, dz, D); } catch (e) { ppl = null; } }
    // (the family house as its real box — its circles let the lens into its corners / under the porch roof: lookpass6 G)
    let hb = null;
    if (ctx.home && ctx.home.camClip) { try { hb = ctx.home.camClip(tgt, dx, dy, dz, D); } catch (e) { hb = null; } }
    const lim = Math.min(air != null ? air : Infinity, ppl != null ? ppl : Infinity, hb != null && hb < D ? hb : Infinity);
    return lim < (typeof r === "number" ? r : r.d) ? (typeof r === "number" ? lim : { d: lim, noLift: r.noLift }) : r;
};
// (ci/lookpass: core/camera.js's swing round her asks this before it settles the lens somewhere — never in a house front)
clipCam.solidAt = (x, z) => camSolidAt(x, z) || !!(ctx.home && ctx.home.camSolid && ctx.home.camSolid(x, z));
// (lookpass6 G: by the family porch the lens stays under its roof's height — core/camera.js asks maxYAt)
clipCam.maxYAt = (x, z) => ctx.home && ctx.home.lensMaxY ? ctx.home.lensMaxY(x, z) : null;
// (…and leaves her own lot alone: Ima's house, its porch, the hedge + the driveway have their own tuned shots — ci/camfix)
clipCam.noSwing = tgt => {
    // (on the porch itself the wall is right behind her whichever way she turns: the lens may go round — ci/polish-home: it sat over
    //  her head looking down at the siding, on the way to her own front door)
    if (ctx.home && ctx.home.onPorch && ctx.home.onPorch(tgt.x, tgt.z)) return false;
    const T = ctx.town, a = T && T.active && T.spot ? T.spot("luluHome") : null;
    if (!a || a.nx == null || !a.w) return false;
    const dx = tgt.x - a.x, dz = tgt.z - a.z, u = dx * -a.nz + dz * a.nx, n = dx * a.nx + dz * a.nz;
    return Math.abs(u) < a.w / 2 + 3 && Math.abs(n) < (a.d || 24) / 2 + 4;
};
/** Gentle auto-follow: only while she walks roughly "up" (away from the camera) and the camera is already within ~40°
 *  of the road / street's direction — then it eases onto it, so walking along a bend keeps the road ahead. Pointing the
 *  camera across the road, strafing, walking back toward it or standing still: it stays exactly where it is. */
function autoFollow() {
    if (F.phase !== "walk" || F.air) return null;
    const mx = input.moveX, my = input.moveY, mag = Math.hypot(mx, my);
    if (mag < 0.4 || Math.abs(Math.atan2(mx, -my)) > 0.6) return null;
    const yaw = ctx.cam.free.yaw;
    const axes = ctx.town && ctx.town.active ? 4 : 2;
    let best = null, bd = 9;
    for (let i = 0; i < axes; i++) {
        const a = F.h + i * (Math.PI * 2 / axes), d = Math.abs(wrapAngle(a - yaw));
        if (d < bd) { bd = d; best = a; }
    }
    if (bd > 0.7 || bd < 0.01) return null;
    return { yaw: best, k: 0.9 * Math.min(1, Math.hypot(F.vel.x, F.vel.z) / WALK) };
}

// ── pickups ─────────────────────────────────────────────────────────────
function pickups() {
    if (F.phase === "script" && F.script && F.script.noPickups) return;       // (features/coach: a passenger collects nothing on the way)
    const G = ctx.G;
    for (const ch of ctx.world.activeChunks()) {
        if (Math.abs(ch.s0 + 100 - F.s) > 220) continue;
        for (const coin of ch.coins) {
            if (coin.taken) continue;
            const dx = coin.x - F.pos.x, dz = coin.z - F.pos.z;
            if (dx * dx + dz * dz < 1.7) {
                coin.taken = true;
                addCoins(coin.value, "foot");
                F.coins += coin.value;
                A.sfxCoin(0);
                rumble(0, 0.25, 40);
                ctx.car.fx.burst(coin.x, 1.1, coin.z, 6, 2.5, [1, 0.85, 0.3], 0.35, 0.5);
            }
        }
        for (const ht of ch.hearts) {
            if (ht.taken) continue;
            const dx = ht.x - F.pos.x, dz = ht.z - F.pos.z;
            if (dx * dx + dz * dz < 2) {
                ht.taken = true; ht.obj.visible = false;
                if (G.hearts < G.maxHearts) { heal(1); H.toast("❤️ +1 HEART", "pink"); }
                A.sfxCoin(10);
            }
        }
    }
}

// ── the people, animals and cars around her ─────────────────────────────
function homeQuiet() { return !!(F.home && F.home.quiet && F.home.quiet(F)); }
function spawners(dt) {
    if (!ctx.enabled("foot") || homeQuiet()) return;
    F.pedCool -= dt;
    const want = 5 + Math.min(3, Math.floor(F.level / 3));
    if (F.pedCool <= 0 && F.peds.length < want && models.npcWoman && models.npcMan && models.npcKid) {
        F.pedCool = 0.6;
        spawnPed();
    }
    F.animalCool -= dt;
    if (F.animalCool <= 0) {
        F.animalCool = rand(9, 15);
        if (F.animals.length < 2) spawnAnimal();
    }
    F.parkCool -= dt;
    if (F.parkCool <= 0) {
        F.parkCool = rand(5, 9);
        if (!F.parked.some(p => p.s > F.s - 8 && !p.busted)) spawnParked();
    }
    F.avigailT -= dt;
    if (F.avigailT <= 0 && !F.avigailDone && !F.walker && !F.companion && models.avigailPerson) spawnAvigail();
}

function nearBar() { return allDoors().some(d => d.id === "bar" && Math.abs(d.s - F.s) < 70); }

function spawnPed(opts = {}) {
    const key = opts.key || pick(["npcWoman", "npcWoman", "npcMan", "npcMan", "npcKid"]);
    if (!models[key]) return null;
    const p = spawnPerson(key, { colors: { Top: pick(TOPS), Bottom: pick(BOTTOMS), Hair: pick(HAIRS) } });
    const ahead = opts.s != null ? opts.s : F.s + (Math.random() < 0.65 ? rand(22, 70) : -rand(18, 45));
    const side = opts.side || (Math.random() < 0.5 ? 1 : -1);
    const ped = {
        p, s: ahead, d: opts.d != null ? opts.d : side * rand(9.4, 11.8), dir: Math.random() < 0.5 ? 1 : -1,
        speed: opts.speed != null ? opts.speed : (Math.random() < 0.3 ? 0 : rand(0.9, 1.5)),
        key, kid: key === "npcKid", drunk: opts.drunk != null ? opts.drunk : Math.random() < (nearBar() ? 0.3 : 0.1), talkT: 0, commentT: rand(1, 3), sway: Math.random() * 6,
    };
    road().point(ped.s, ped.d, _p);
    p.obj.position.set(_p.x, 0.05, _p.z);
    p.obj.rotation.y = _p.h + (ped.dir < 0 ? Math.PI : 0);
    ctx.scene.add(p.obj);
    F.peds.push(ped);
    return ped;
}

function updatePeds(dt) {
    const rd = road();
    for (let i = F.peds.length - 1; i >= 0; i--) {
        const ped = F.peds[i], o = ped.p.obj;
        if (Math.abs(ped.s - F.s) > 95) { ctx.scene.remove(o); F.peds.splice(i, 1); continue; }
        const dx = F.pos.x - o.position.x, dz = F.pos.z - o.position.z, dist = Math.hypot(dx, dz);
        if (ped.sprayT > 0) {
            // pepper-sprayed: rubbing their eyes and stumbling off down the sidewalk, away from her
            ped.sprayT -= dt;
            ped.talkT = 0; ped.drunk = false;
            ped.s += ped.dir * 3.2 * dt;
            rd.point(ped.s, ped.d, _p);
            o.position.set(_p.x, 0.05, _p.z);
            o.rotation.y = _p.h + (ped.dir < 0 ? Math.PI : 0) + Math.sin(ctx.time * 9) * 0.25;
            ped.p.update(dt, { walk: 3.2, wave: Math.sin(ctx.time * 7) > 0 });
            continue;
        }
        if (ped.talkT > 0) {
            ped.talkT -= dt;
            ped.p.face(F.pos.x, F.pos.z, dt);
            ped.p.update(dt, { talk: true, wave: ped.waveT > 0, cheer: ped.cheerT > 0 });
            if (ped.waveT > 0) ped.waveT -= dt;
            if (ped.cheerT > 0) ped.cheerT -= dt;
            continue;
        }
        ped.commentT -= dt;
        if (ped.drunk && dist < 12) {
            // drunk folk shuffle toward her and holler
            ped.s += (F.s - ped.s) * Math.min(1, dt * 0.5);
            ped.d += (F.d - ped.d) * Math.min(1, dt * 0.3);
            if (Math.abs(ped.d) < 8.2) ped.d = Math.sign(ped.d || 1) * 8.2;
            ped.sway += dt;
            if (ped.commentT <= 0 && Math.random() < dt * 0.5) { ped.commentT = 2.6; bubble(o, pick(L.FOOT_DRUNK_REPLY), 2.0, { cls: "drunk" }); }
            rd.point(ped.s, ped.d + Math.sin(ped.sway * 2.3) * 0.25, _p);
            o.position.set(_p.x, 0.05, _p.z);
            ped.p.face(F.pos.x, F.pos.z, dt, 3);
            o.rotation.z = Math.sin(ped.sway * 2.3) * 0.12;
            ped.p.update(dt, { walk: 0.8 });
        } else {
            ped.s += ped.dir * ped.speed * dt;
            rd.point(ped.s, ped.d, _p);
            o.position.set(_p.x, 0.05, _p.z);
            if (ped.speed > 0) { const want = _p.h + (ped.dir < 0 ? Math.PI : 0); o.rotation.y += wrapAngle(want - o.rotation.y) * Math.min(1, dt * 5); }
            else if (dist < 6) ped.p.face(F.pos.x, F.pos.z, dt, 3);
            ped.p.update(dt, { walk: ped.speed, wave: ped.speed === 0 && dist < 6 && Math.sin(ctx.time + ped.sway) > 0.6 });
        }
    }
}

// ── pepper spray on foot (garage's usePepper picks the target through ctx.foot.sprayTargets) ──
const PEPPERED = ["🤧 MY EYES!", "AGH — SPICY!", "Was that MACE?!", "I can't SEE!", "Why, Lulu, WHY?!", "*coughing fit*"];
function pepperPed(ped, e) {
    ped.sprayT = 3.6; ped.talkT = 0;
    ped.dir = Math.sign(ped.s - F.s) || 1;          // stumbles off AWAY from her
    const o = ped.p.obj;
    e.line = pick(PEPPERED);
    bubble(o, e.line, 2.2);
    // a cop who sees it puts it on her sheet — and the next one on foot gives chase
    if (ctx.law && ctx.law.copNear && ctx.law.copNear(o.position.x, o.position.z, 45)) {
        if (ctx.law.addWarrant) ctx.law.addWarrant(["ASSAULT WITH PEPPER SPRAY"]);
        floater(F.lulu.obj, "👮 A cop SAW that!", "#FF5252", 1.8);
        F.chaseCool = Math.min(F.chaseCool, 0.5);
    }
}
function pepperAnimal(a) {
    a.scoot = 2.6; a.wait = 2.6;
    a.ts = a.s + (Math.sign(a.s - F.s) || 1) * 9;
    a.td = clamp(a.d + (Math.sign(a.d - F.d) || 1) * 4, -16, 16);
    if (Math.abs(a.td) < 8.4) a.td = Math.sign(a.td || 1) * 8.4;
    bubble(a.p.obj, "💨", 1.2);
}

const ANIMALS = { foot_duck: { r: 0.3, speed: 0.6 }, foot_raccoon: { r: 0.35, speed: 0.9 }, foot_ostrich: { r: 0.5, speed: 1.4 } };
function spawnAnimal(opts = {}) {
    const key = opts.key || pick(["foot_duck", "foot_duck", "foot_raccoon", "foot_raccoon", "foot_ostrich"]);
    if (!models[key]) return null;
    const p = spawnPerson(key);
    const s = opts.s != null ? opts.s : F.s + rand(18, 45), side = opts.side || (Math.random() < 0.5 ? 1 : -1);
    const a = { p, key, s, d: opts.d != null ? opts.d : side * rand(9, 14), ts: s, td: 0, wait: rand(0.5, 2), scoot: 0, petT: 0 };
    a.td = a.d;
    road().point(a.s, a.d, _p);
    p.obj.position.set(_p.x, 0, _p.z);
    ctx.scene.add(p.obj);
    F.animals.push(a);
    return a;
}
function updateAnimals(dt) {
    const rd = road();
    for (let i = F.animals.length - 1; i >= 0; i--) {
        const a = F.animals[i], o = a.p.obj, def = ANIMALS[a.key];
        if (Math.abs(a.s - F.s) > 90) { ctx.scene.remove(o); F.animals.splice(i, 1); continue; }
        a.wait -= dt;
        if (a.wait <= 0 && a.scoot <= 0) { a.wait = rand(1.5, 4); a.ts = a.s + rand(-3, 3); a.td = clamp(a.d + rand(-2.5, 2.5), -16, 16); if (Math.abs(a.td) < 8.2) a.td = Math.sign(a.td || 1) * 8.4; }
        const sp = def.speed * (a.scoot > 0 ? 3 : 1);
        if (a.scoot > 0) a.scoot -= dt;
        const ds = a.ts - a.s, dd = a.td - a.d, len = Math.hypot(ds, dd);
        let moving = 0;
        if (len > 0.1) { const k = Math.min(1, sp * dt / len); a.s += ds * k; a.d += dd * k; moving = sp; }
        rd.point(a.s, a.d, _p);
        if (moving) a.p.face(_p.x + (_p.x - o.position.x), _p.z + (_p.z - o.position.z), dt, 8);
        o.position.set(_p.x, 0.02, _p.z);
        o.rotation.z = a.key === "foot_duck" && moving ? Math.sin(ctx.time * 12) * 0.12 : 0;
        a.p.update(dt, { walk: moving });
        if (a.petT > 0) a.petT -= dt;
        // she trips over critters when running into them ("oof!")
        const dx = F.pos.x - o.position.x, dz = F.pos.z - o.position.z;
        if (dx * dx + dz * dz < (def.r + LULU_R) ** 2) {
            const fast = Math.hypot(F.vel.x, F.vel.z) > RUN * 0.8;
            pushCircle(o.position.x, o.position.z, def.r);
            if (fast && F.phase === "walk" && ctx.G.invT <= 0) { ctx.G.invT = 0.7; F.vel.multiplyScalar(0.1); floater(F.lulu.obj, "oof!", "#FFFFFF", 1); A.sfxBump(); }
        }
    }
}

function spawnParked(opts = {}) {
    const r = Math.random();
    const vtype = opts.vtype || (r < 0.68 ? "car" : r < 0.80 ? "cop" : r < 0.90 ? "ambulance" : r < 0.97 ? "bus" : "dozer");
    const def = VEH[vtype];
    let key = def.key || pick(["sedan", "sedan", "sedan", "van", "truck"]);
    if (!models[key]) key = "sedan";
    const paint = (key === "sedan" || key === "van" || key === "truck") ? { Paint: pick(PAINTS) } : null;
    const lemon = opts.lemon !== undefined ? opts.lemon : (vtype === "car" && Math.random() < 0.25 ? (Math.random() < 0.5 ? "engine" : "tire") : null);
    const side = opts.side || (Math.random() < 0.7 ? 1 : -1);
    const s = opts.s != null ? opts.s : F.s + rand(30, 55);
    for (const pc of F.parked) if (Math.abs(pc.s - s) < 14 && pc.side === side) return null;
    const rd = road();
    const d = side * (key === "foot_bus" ? 8.4 : 8.05);
    rd.point(s, d, _p);
    const obj = cloneWithColors(models[key], paint);
    const h = _p.h;
    obj.position.set(_p.x, 0, _p.z);
    obj.rotation.order = "YXZ";
    obj.rotation.y = h;
    if (lemon === "tire") { obj.rotation.z = -side * 0.05; obj.position.y = -0.04; }
    ctx.scene.add(obj);
    const spec = kindSpec(key === "cop" ? "cop" : key) || {};
    const pc = {
        vtype, key, colors: paint, obj, x: _p.x, z: _p.z, h, s, d, side, lemon, busted: false,
        circles: def.circles || spec.circles || [1.3, -1.3], r: def.r || spec.r || 0.95,
    };
    F.parked.push(pc);
    return pc;
}
function updateParked(dt) {
    for (let i = F.parked.length - 1; i >= 0; i--) {
        const pc = F.parked[i];
        if (!pc.ext && (pc.s < F.s - 70 || pc.s > F.s + 240)) { ctx.scene.remove(pc.obj); F.parked.splice(i, 1); continue; }
        if (pc.lemon === "engine" && Math.random() < 0.3) {
            const fx = Math.sin(pc.h), fz = Math.cos(pc.h);
            ctx.car.fx.emit(pc.x + fx * 1.8 + rand(-0.2, 0.2), 1.05, pc.z + fz * 1.8, rand(-0.2, 0.2), rand(0.8, 1.5), rand(-0.2, 0.2), 1.1, 1.1, [0.5, 0.5, 0.52]);
        }
        if (pc.alarmT > 0) {
            pc.alarmT -= dt;
            const on = Math.sin(ctx.time * 14) > 0;
            pc.obj.position.y = on ? 0.03 : 0;
        }
    }
}

// the QUICK-CHANGE booth turns up on the shoulder while she's wanted
function updateBooth(dt) {
    F.boothCool -= dt;
    const want = wanted() && F.disguise !== "oldLady" && F.disguise !== "oldMan";
    if (!F.booth && want && F.boothCool <= 0 && models.foot_booth && ctx.enabled("foot")) spawnBooth();
    const b = F.booth;
    if (!b) return;
    b.t += dt;
    if (b.s < F.s - 60 || (!want && Math.abs(b.s - F.s) > 25)) { ctx.scene.remove(b.obj); F.booth = null; F.boothCool = rand(4, 8); return; }
    b.glow.material.opacity = 0.18 + 0.12 * Math.abs(Math.sin(b.t * 4));
}
function spawnBooth(opts = {}) {
    if (!models.foot_booth) return null;
    const rd = road();
    const side = opts.side || (Math.random() < 0.5 ? 1 : -1);
    const s = opts.s != null ? opts.s : F.s + rand(28, 42);
    const d = side * 10.6;
    rd.point(s, d, _p);
    const obj = models.foot_booth.clone(true);
    obj.position.set(_p.x, 0, _p.z);
    obj.rotation.y = Math.atan2(-Math.cos(_p.h) * -side, Math.sin(_p.h) * -side);
    const sign = findNodes(obj, "Anchor_sign")[0];
    if (sign) {
        const c = document.createElement("canvas"); c.width = 512; c.height = 112;
        const g = c.getContext("2d");
        g.fillStyle = "#311B92"; g.fillRect(0, 0, 512, 112);
        g.fillStyle = "#F3E5F5"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = "700 60px Fredoka, Arial, sans-serif"; g.fillText("QUICK CHANGE", 256, 60, 480);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.4), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
        plane.position.copy(sign.position); plane.position.z += 0.012;
        sign.parent.add(plane);
    }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: "#CE93D8", transparent: true, opacity: 0.25, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.07;
    obj.add(glow);
    ctx.scene.add(obj);
    const front = new THREE.Vector3(0, 0, 1.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), obj.rotation.y).add(obj.position);
    F.booth = { obj, x: _p.x, z: _p.z, s, side, t: 0, glow, fx: front.x, fz: front.z };
    return F.booth;
}

// ── Avigail ─────────────────────────────────────────────────────────────
function spawnAvigail(opts = {}) {
    if (!models.avigailPerson) return null;
    const p = spawnPerson("avigailPerson");
    const side = Math.sign(F.d || 1);
    const s = opts.s != null ? opts.s : F.s + 42;
    const w = { p, s, d: opts.d != null ? opts.d : side * 9.8, dir: -1, speed: 1.3, busy: false, t: 0 };
    road().point(w.s, w.d, _p);
    p.obj.position.set(_p.x, 0.05, _p.z);
    ctx.scene.add(p.obj);
    F.walker = w;
    F.avigailT = 9999;
    return w;
}
function updateAvigail(dt) {
    const rd = road();
    const w = F.walker;
    if (w) {
        w.t += dt;
        w.s += w.dir * w.speed * dt;
        if (!w.busy) w.d += (F.d - w.d) * Math.min(1, dt * 0.25) * (Math.abs(w.s - F.s) < 20 ? 1 : 0);
        rd.point(w.s, w.d, _p);
        const o = w.p.obj;
        o.position.set(_p.x, 0.05, _p.z);
        if (w.busy) { const want = _p.h; o.rotation.y += wrapAngle(want - o.rotation.y) * Math.min(1, dt * 5); }
        else w.p.face(F.pos.x, F.pos.z, dt, 4);
        w.p.update(dt, { walk: w.speed, wave: !w.busy && Math.abs(w.s - F.s) < 15 });
        const dist = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z);
        if (!w.busy && dist < 2.0 && F.phase === "walk") { meetAvigail(); return; }
        if (w.s < F.s - 35 || w.s > F.s + 60 && w.busy) { ctx.scene.remove(o); F.walker = null; }
    }
    const c = F.companion;
    if (c) {
        const h = F.h, fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h);
        _v.set(F.pos.x - fx * 1.5 - rx * 1.0, 0.05, F.pos.z - fz * 1.5 - rz * 1.0);
        const o = c.p.obj;
        const before = _w.copy(o.position);
        o.position.lerp(_v, Math.min(1, dt * 3.5));
        const moved = before.distanceTo(o.position) / Math.max(dt, 1e-3);
        if (moved > 0.3) c.p.face(o.position.x + (o.position.x - before.x), o.position.z + (o.position.z - before.z), dt, 8);
        else c.p.face(F.pos.x, F.pos.z, dt, 3);
        c.p.update(dt, { walk: moved, talk: hasBubble(o) });
        c.sayNext -= dt;
        // (every 10–16 s: at 4–7 s she was most of a walk's pop-ups — the calm test's foot minute had 6 of her lines in 60 s)
        if (c.sayNext <= 0) { c.sayNext = rand(10, 16); bubble(o, pick(L.AVIGAIL_WALK_LINES), 2.2, { cls: "pink" }); }
    }
}

/** On foot she runs into Avigail: usually she tags along, sometimes she's off with
 *  her chosson Aviel, and (rarely!) she's getting MARRIED right now. */
function meetAvigail(outcome) {
    if (!F) return;
    const w = F.walker;
    F.avigailDone = true;
    const rel = avigailRel();
    const wedCh = 0;          // (ci/family: no random wedding — it plays at the hall on Kings Hwy, when she walks in)
    const r = Math.random();
    const forced = outcome || ctx.foot.force.avigail;
    const res = forced || (r < wedCh ? "wedding" : r < wedCh + 0.2 ? "busy" : "join");
    if (res === "wedding") {
        if (w) { ctx.scene.remove(w.p.obj); F.walker = null; }
        goWedding();
        return;
    }
    if (!w) return;
    if (res === "busy") {
        w.busy = true; w.dir = 1; w.speed = 2.2;
        bubble(w.p.obj, "💕 " + pick(L.AVIGAIL_BUSY), 2.6, { cls: "pink" });
        setTimeout(() => { if (F) bubble(F.lulu.obj, pick(L.LULU_AVIGAIL_BUSY), 2.6); }, 900);
        A.sfxCloseCall(3);
        const o = w.p.obj.position;
        for (let i = 0; i < 6; i++) ctx.car.fx.emit(o.x + rand(-0.4, 0.4), 1.6, o.z + rand(-0.4, 0.4), rand(-0.5, 0.5), rand(1.2, 2.2), rand(-0.5, 0.5), 0.6, 1.0, [1, 0.5, 0.67]);
        return;
    }
    // she joins the walk
    F.walker = null;
    F.companion = { p: w.p, sayNext: rand(3, 5) };
    bubble(w.p.obj, "Lulu?! Wait for ME!", 2.4, { cls: "pink" });
    bubble(F.lulu.obj, "Avigail! Walk with me!", 2.2);
    floater(F.lulu.obj, "Avigail joined the walk! 💅", "#FF80AB", 1.8, 2.6);
    A.sfxCloseCall(4);
}

/** opts (features/family's hall): { hall: true — staged in the Avenue M Ballroom, paid(): false → the dancing only, no coins } */
function goWedding(opts = {}) {
    F.handoff = "wedding";
    H.prompt("");
    S.weddings++; saveSoon();
    startWedding({
        rel: avigailRel(), hall: !!opts.hall,
        luluKey: luluKey(), luluColors: luluColors(F.disguise),
        onReward(caught) {
            if (opts.paid && !opts.paid(caught)) { bumpAvigail(caught ? 4 : 2); return 0; }      // (the hall: a second wedding the same real day — the dancing only)
            const n = caught ? 40 : 15;
            addCoins(n, "wedding");
            if (caught) addCoins(1, "wedding star");   // the 2D footAwardStar: +1 ⭐ (= the coin wallet)
            if (F) F.coins += n + (caught ? 1 : 0);
            if (caught) { S.bouquets++; saveSoon(); }
            bumpAvigail(caught ? 20 : 15);
            return n;
        },
        onDone() { if (F) setState("footRun", { resume: "wedding" }); else setState("playing"); },
    });
}

// ── the cop chase on foot (when she's WANTED) ───────────────────────────
function copNearby(range) {
    const r2 = range * range;
    for (const c of ctx.traffic.cars) {
        if (!/cop/.test(c.kind) || (F.car && c === F.car.stub)) continue;
        const dx = c.x - F.pos.x, dz = c.z - F.pos.z;
        if (dx * dx + dz * dz < r2) return { x: c.x, z: c.z };
    }
    for (const ch of ctx.world.activeChunks()) {
        if (Math.abs(ch.s0 + 100 - F.s) > 200) continue;
        for (const t of ch.traps) {
            if (!t.obj) continue;
            const dx = t.obj.position.x - F.pos.x, dz = t.obj.position.z - F.pos.z;
            if (dx * dx + dz * dz < r2) return { x: t.obj.position.x, z: t.obj.position.z };
        }
    }
    return null;
}

/** A cop who can actually see her (law's line of sight), or any cop car right next to her. */
function copSaw(range) {
    if (ctx.law && ctx.law.copSees && ctx.law.copSees(F.pos.x, F.pos.z, range)) return true;
    return !!copNearby(Math.min(range, 18));
}

function updateChase(dt) {
    if (!F.chase) {
        const recognisable = F.disguise !== "oldLady" && F.disguise !== "oldMan";
        if (wanted() && recognisable && F.buskT <= 0 && F.chaseCool <= 0 && F.phase === "walk" && ctx.enabled("foot")) {
            const cop = copNearby(30);
            if (cop && Math.random() < dt * 0.7) startFootChase(cop);
        }
        return;
    }
    const ch = F.chase, o = ch.p.obj;
    ch.t += dt;
    dropCrumb(F, ch);
    if (ch.ruckus) { if (ch.lg) { ch.lg = 0; lungeClear(ch); } ch.dist = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z); return; }          // (💥 features/ruckus has him: in the air, or on his back)
    // (ci/robbery: his hand is on her shoulder — a CAUGHT hook is playing its scene; or he's shaken off for a moment)
    if ((ch.held || ch.holdT > 0) && !ch.giveUp) { if (!ch.held) ch.holdT -= dt; if (ch.lg) { ch.lg = 0; lungeClear(ch); } ch.p.face(F.pos.x, F.pos.z, dt, 8); ch.p.update(dt, { walk: 0 }); ch.dist = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z); return; }
    if (ch.giveUp) {
        if (ch.lg) { ch.lg = 0; lungeClear(ch); }       // (given up mid-lunge / mid-sprawl: he's on his feet to walk off)
        // (he stands there a moment, hands up, out of breath, looking after her — then he walks back the way he came: pursuer.js)
        ch.giveUp -= dt;
        ch.p.face(F.pos.x, F.pos.z, dt, 3);
        ch.p.update(dt, { walk: 0 });
        if (ch.giveUp <= 1.1) { lungeClear(ch); F.chase = null; walkOff(F, ch); }
        return;
    }
    // (features/houseitems: a BONK spun his hat / a kugel on the pavement — he stops for a moment, looking)
    const stunned = ch.stunT > 0;
    // 🌳 she rolled in behind cover with him well back (features/roll, ci/roll2): he's lost her — he walks to where he last
    // saw her and looks round; hidden long enough, he gives up. Spotted (she moved off, he walked right up, the cover's
    // not between them any more): the chase is back on.
    const hid = !stunned && !ch.sprayed && ctx.roll && ctx.roll.hidden ? ctx.roll.hidden(F, ch, dt) : 0;
    if (hid > 0) {
        if (ch.lg) { ch.lg = 0; lungeClear(ch); }
        const sn = ctx.roll.seen;
        const sx = sn ? sn.x - o.position.x : 0, sz = sn ? sn.z - o.position.z : 0, sd = Math.hypot(sx, sz);
        if (sd > 0.4) { const k = Math.min(sd, 2.6 * dt) / sd; o.position.x += sx * k; o.position.z += sz * k; ch.p.face(sn.x, sn.z, dt, 6); }
        else o.rotation.y += Math.sin(ch.t * 2.2) * dt * 1.6;          // looking round
        ch.p.update(dt, { walk: sd > 0.4 ? 2.6 : 0 });
        ch.dist = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z);
        if (!ch.hid) bubble(o, pick(["Where'd she GO?! 🤨", "She was RIGHT here…", "Lady? …Lady?! 👀"]), 1.6, { cls: "cop" });
        ch.hid = hid;
        if (hid > ctx.roll.searchFor) { ctx.roll.endHide(); lostCop(ch, "Lost him! 🌳😎"); }
        return;
    }
    if (ch.hid) { ch.hid = 0; bubble(o, "THERE you are! 👀", 1.4, { cls: "cop" }); }
    // 🙅‍♀️ close in, he LUNGES (a tell, then a dive) — a roll started inside it makes him sprawl (./lunge.js, ci/roll)
    if (stunned || ch.sprayed) { if (ch.lg) { ch.lg = 0; lungeClear(ch); } }
    else if (lungeTick(F, ch, dt, Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z), () => caught())) {
        if (F && F.chase === ch) ch.dist = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z);
        return;
    }
    const speed = stunned ? 0 : Math.min(6.9, 6.0 + F.level * 0.06);
    const dx = F.pos.x - o.position.x, dz = F.pos.z - o.position.z, dist = Math.hypot(dx, dz);
    if (dist > 0.01 && F.phase !== "knock" && !stunned) {
        const go = chaseGoal(F, ch, dt);
        stride(F, ch, go.x, go.z, speed, dt);
        ch.p.face(go.x, go.z, dt, 8);
    } else ch.p.face(F.pos.x, F.pos.z, dt, 8);
    ch.p.update(dt, { walk: speed, point: Math.sin(ch.t * 3) > 0.3 });
    ch.dist = dist;
    ch.tauntT -= dt;
    if (ch.tauntT <= 0 && Math.random() < dt * 0.8) { ch.tauntT = 2.0; bubble(o, pick(L.FOOT_CHASE_TAUNTS), 1.9, { cls: "cop" }); }
    if (dist > 32) {
        ch.escapeT += dt;
        if (ch.escapeT > 1.8) { lostCop(ch); return; }
    } else ch.escapeT = 0;
    if (ch.sprayed) { caught(["ASSAULTING AN OFFICER", "PEPPER-SPRAYING A COP"]); return; }   // (garage: pepper spray on the cop on her tail)
    if (dist < 1.1 && F.phase === "walk" && !stunned) caught();
}

/** She got away: he gives up and walks off. */
function lostCop(ch, line = "Lost the cop! 😎") {
    floater(F.lulu.obj, line, "#7CFC4F", 1.8);
    A.sfxCloseCall(6);
    ch.giveUp = 2.5;
    F.buskT = 0; F.chaseCool = 8;
    emit("stat", { id: "escapes", n: 1 });
}

const CAUGHT = [];       // (ctx.foot.onCaught — ci/robbery's caught scene)
function startFootChase(from) {
    if (!models.copPerson) return null;
    const p = spawnPerson("copPerson");
    const rd = road();
    let x = from && from.x, z = from && from.z;
    if (x == null) { rd.point(F.s - 26, F.d, _p); x = _p.x; z = _p.z; }
    p.obj.position.set(x, 0.05, z);
    ctx.scene.add(p.obj);
    F.chase = { p, t: 0, escapeT: 0, tauntT: 1.6, dist: 30, from: { x, z } };
    bubble(p.obj, pick(L.FOOT_CHASE_TAUNTS), 1.8, { cls: "cop" });
    floater(F.lulu.obj, "🚓 A cop's after you — RUN! 🏃‍♀️", "#FF5252", 2);
    A.sfxSiren(1.2);
    rumble(0.4, 0.6, 300, true);
    return F.chase;
}

// Run down by the cop: the law takes it from here (or, without it, a cruiser
// pulls up and walks her into the precinct).
function caught(extra = null) {
    if (!extra && F && F.chase && F.chase.charges) extra = F.chase.charges;     // (a chase started with its own charges: features/homes' burglary)
    let charges = (ctx.law && Array.isArray(ctx.law.charges) && ctx.law.charges.length) ? ctx.law.charges.slice() : ["EVADING ARREST", "RESISTING ARREST"];
    if (extra) charges = extra.concat(charges.filter(c => !extra.includes(c)));
    // 🚓 ci/robbery: "caught" can be a scene she plays (run · bribe · talk · go quietly) — a CAUGHT hook that wants it returns a
    // promise of "arrest" (+ more charges) | "run" (he's shaken off a moment) | "free" (he lets her go); he holds still meanwhile
    const ch0 = F && F.chase;
    if (ch0 && !ch0.held && !ch0.passed) {
        for (const fn of CAUGHT) {
            let pr = null;
            try { pr = fn(charges.slice(), ch0); } catch (e) { console.error("[foot] caught hook", e); }
            if (!pr || typeof pr.then !== "function") continue;
            ch0.held = true;
            const done = v => {
                ch0.held = false;
                if (!F || F.chase !== ch0) return;
                const r = v && typeof v === "object" ? v : { to: v };
                if (r.to === "run") { ch0.holdT = r.secs || 1.5; return; }
                if (r.to === "free") { lostCop(ch0, r.line || "He lets her go. 😮‍💨"); return; }
                ch0.passed = true;
                caught(r.charges && r.charges.length ? r.charges : extra);
            };
            pr.then(done, () => done("arrest"));
            return;
        }
    }
    if (ctx.law && ctx.law.arrest) {
        // law places its own Lulu at this spot for the arrest scene (onFoot + x/z/h)
        const at = F && F.pos ? { x: F.pos.x, z: F.pos.z, h: F.h || 0 } : {};
        end("arrest");
        try { ctx.law.arrest(charges, Object.assign({ foot: true, onFoot: true }, at)); } catch (e) { console.error(e); }
        return;
    }
    footStartArrest();
}
function footStartArrest() {
    const rd = road();
    if (F.chase) { lungeClear(F.chase); ctx.scene.remove(F.chase.p.obj); F.chase = null; }
    const cop = models.copPerson ? spawnPerson("copPerson") : null;
    rd.point(F.s + 3, F.d + (F.d > 0 ? -1.4 : 1.4), _p);
    if (cop) { cop.obj.position.set(_p.x, 0.05, _p.z); ctx.scene.add(cop.obj); }
    F.arrest = { x: _p.x, z: _p.z, cop: cop ? { p: cop } : null, line: pick(L.FOOT_COP_PICKUP) };
    F.phase = "arrest"; F.phaseT = 0;
    bubble(F.lulu.obj, pick(L.FOOT_ARREST_PROTEST), 2.0);
    A.sfxSiren(2.4);
}
function updateArrest(dt) {
    const a = F.arrest, t = F.phaseT;
    F.lulu.update(dt, { walk: 0, stop: t < 0.55, cuffed: t >= 0.55 });          // (palms up: "okay, okay!" — then her hands together, for the cuffs)
    if (a.cop) { a.cop.p.face(F.pos.x, F.pos.z, dt); a.cop.p.update(dt, { point: true, talk: t > 0.6 }); }
    if (t > 0.6 && !a.said && a.cop) { a.said = true; bubble(a.cop.p.obj, a.line, 1.8, { cls: "cop" }); }
    wash.style.transition = "none";
    wash.style.background = Math.sin(ctx.time * 8) > 0 ? "rgba(80,120,255,1)" : "rgba(255,70,70,1)";
    wash.style.opacity = t < 1.7 ? String(0.14 + 0.08 * Math.sin(ctx.time * 16)) : String(clamp((t - 1.7) / 0.7, 0, 1));
    if (t >= 2.4) {
        if (a.cop) ctx.scene.remove(a.cop.p.obj);
        F.arrest = null;
        wash.style.background = "#000";
        const reg = ctx.interiors && ctx.interiors.police;
        const door = allDoors().find(d => d.id === "police") || { s: F.s, d: F.d, side: Math.sign(F.d || 1), id: "police" };
        if (reg) { handoffInterior("police", door); return; }
        wash.style.opacity = "0";
        H.toast("👮 Let off with a warning. Walk on!", "gold");
        F.phase = "walk"; F.phaseT = 0; F.chaseCool = 10;
    }
}

// ── interactions (the ✋ hand button) ────────────────────────────────────
const spotList = [];
/**
 * 🚪 DOORS THAT ARE EASY TO USE (ci/doors stage 0). A door's ✋ reaches across the whole doorway / shopfront and from
 * the step out to the kerb — not one square metre. `at` is a town spot ({x, z, ux, uz, nx, nz, len?}: n points to the
 * street, u along it; the town's door spots stand on the sidewalk 2.6 m out from the lot front). The point returned is
 * `at` slid toward her inside that strip (then the spot's own r is measured from it, as before). Without axes → `at`.
 *   o = { w: half-width along u, inn: metres toward the door, out: metres toward the kerb }
 */
const DOOR = { w: 1.6, inn: 1.6, out: 1.0 }, DOOR_FLOOR = 0.5, NEXT_TO = 1.2, AMBIENT = 2;      // (floor: someone within half their reach — the inspector at her door, a chat — still wins)
/** How near a kerbside car's BODY she must be for its ✋ (m), facing it; right against it (PARKED_TOUCH) any way — ci/lookpass. */
const PARKED_REACH = 1.4, PARKED_TOUCH = 0.5, PARKED_ASIDE = 0.92;     // (ASIDE: not turned to it — beside its door, as a step off the kerb)
/**
 * 🚶‍♀️ NO CUT (ci/doors stage 2): a PUBLIC door (a spot with `walkIn: { id, n? }` — id = its interior) is entered by
 * walking into the doorway: within ±WALKIN.w of the door's middle, past n (metres from the spot toward the door —
 * the town's door spots stand 2.6 m out; default WALKIN.n) and pushing the stick at the door for WALKIN.push s. The room
 * was built while she walked up (warm() from ~24 m); not ready yet → the handle rattles, never a black screen. ✋ still
 * works there too; a door with a choice (a stranger's house…) has no walkIn. `walkIn` may be a getter (null while the place
 * is shut) and may carry `at()` → the doorway's frame {x, z, ux, uz, nx, nz} when the spot's own pos() has none.
 */
const WALKIN = { w: 1.15, n: -0.9, push: 0.18, rattle: 1.2, reach: 1.7 };
function walkIn(dt) {
    if (F.phase !== "walk" || F.air || ctx.dialogOpen || F.chase || H.screenOpen()) { F.pushT = 0; return; }
    const mx = input.moveX, my = input.moveY, mag = Math.min(1, Math.hypot(mx, my));
    if (mag < 0.5) { F.pushT = 0; return; }
    const h = frameYaw(), fx = Math.sin(h), fz = Math.cos(h);
    const wx = fx * -my - fz * mx, wz = fz * -my + fx * mx, wl = Math.hypot(wx, wz) || 1;
    const p = F.pos;
    for (const sp of spotList) {
        const wi = sp.walkIn;                 // (may be a getter: read once)
        if (!wi) continue;
        let at = null;
        try { at = sp.pos ? sp.pos() : sp; if (at && wi.at) at = wi.at(); } catch (e) { continue; }      // (walkIn.at: the doorway's own frame, for a spot whose pos() slides with her)
        if (!at || at.nx == null) continue;
        // (ci/doors: a spot with only its facing (nx, nz) — Gelt Street's — had NO width test: u was NaN, so walking into
        //  Chutzpah Capital's doorway took her into the brokerage three doors down the same frontage. Along = the facing turned.)
        const ux = at.ux != null ? at.ux : at.nz, uz = at.uz != null ? at.uz : -at.nx;
        const dx = p.x - at.x, dz = p.z - at.z, u = dx * ux + dz * uz, n = dx * at.nx + dz * at.nz, n0 = wi.n != null ? wi.n : WALKIN.n;
        if (Math.abs(u) > WALKIN.w || n > n0 + WALKIN.reach || n < -4.5) continue;
        if (-(wx * at.nx + wz * at.nz) / wl < 0.6) continue;           // (pushing AT the door, not along the wall)
        // (✋ ci/glowup4: her hand goes to the handle and the door opens on the way — town/doors.js › REACHING; it changes nothing here)
        if (ctx.doors && ctx.doors.reach) { const id0 = typeof wi.id === "function" ? wi.id() : wi.id, r0 = ctx.interiors && ctx.interiors[id0]; ctx.doors.reach(sp, at, Math.max(0, n - n0), !(r0 && r0.ready && !r0.ready())); }
        if (n > n0) continue;
        if (F.pushSp !== sp) { F.pushSp = sp; F.pushT = 0; }
        F.pushT += dt;
        if (F.pushT < WALKIN.push) return;
        const wid = typeof wi.id === "function" ? wi.id() : wi.id, reg = ctx.interiors && ctx.interiors[wid];
        if (reg && reg.ready && !reg.ready()) {
            if (reg.warm) reg.warm();
            if (ctx.time > (F.rattleT || 0)) { F.rattleT = ctx.time + WALKIN.rattle; A.sfxCloseCall(-4); rumble(0.15, 0.1, 60); bubble(F.lulu.obj, pick(["*rattle rattle* — one sec…", "It's stuck. Hold on…", "*jiggles the handle*"]), 1.1); }
            return;
        }
        F.pushT = 0; F.walkInT = ctx.time;
        // (where she went in: she comes back out of THIS doorway — just outside it, on the step)
        // (exactly where she stood pushing — free ground by definition: a fixed step toward the door put her INSIDE a roadside
        //  building's collision circle, and the next frame shoved her + the camera ~5 m out: qa27's Hatzalah jump)
        F.walkInAt = { x: p.x, z: p.z, nx: at.nx, nz: at.nz, town: ctx.town && ctx.town.active ? ctx.town.id : null, t: ctx.time };
        emit("doors:walkIn", { id: wid });
        try { sp.act(); } catch (e) { console.error("[foot] walk in", e); }
        return;
    }
    F.pushT = 0;
}
function doorReach(at, o, p = F && F.pos) {
    if (!at || !p || at.nx == null || at.ux == null) return at;
    const w = o && o.w != null ? o.w : at.len ? clamp(at.len / 2 - 1.2, 0.6, DOOR.w) : DOOR.w;
    const inn = o && o.inn != null ? o.inn : DOOR.inn, out = o && o.out != null ? o.out : DOOR.out;
    const dx = p.x - at.x, dz = p.z - at.z;
    const u = clamp(dx * at.ux + dz * at.uz, -w, w), n = clamp(dx * at.nx + dz * at.nz, -inn, out);
    return { x: at.x + at.ux * u + at.nx * n, z: at.z + at.uz * u + at.nz * n };
}
/** Places with NO ✋ at all (ci/jerusalem: the Kotel plaza — a quiet place): fn(pos) → true while she's in one. */
const QUIET = [];
/** In a quiet place: the nearest spot marked `quiet: true` in reach (ci/kotel: the note stand + the stones), else none. */
function quietSpot() {
    let best = null;
    for (const sp of spotList) {
        if (!sp.quiet) continue;
        let at = null;
        try { at = sp.pos ? sp.pos() : sp; } catch (e) { at = null; }
        if (!at) continue;
        const lbl = typeof sp.label === "function" ? sp.label() : sp.label;
        if (!lbl) continue;
        const d = Math.hypot(at.x - F.pos.x, at.z - F.pos.z), r = sp.r || 2.0;
        if (d < r && (!best || d / r < best.score)) best = { kind: "spot", ent: sp, label: lbl, score: d / r, d };
    }
    return best;
}
/** Places that frame their own shot (see footCamera › FRAMES). */
const FRAMES = [];
/** Any door of the game: its room is fetched while she walks up to it (twice a second, from 24 m), so the street melts into it instead of going
 *  black. Seventeen doors had nobody asking (all of Gelt Street's, the theater's, The Dent, the Potato Cellar). A spot says which room it opens by its
 *  walkIn, or, with no walking straight in, by `room: id`. */
function warmAhead() {
    if (!F.pos || F.phase !== "walk" || F.t < 2 || ctx.frames % 30) return;      // (not while the start's camera is still gliding in)
    for (const sp of spotList) {
        let id = sp.room || null;
        try { const w = id ? null : sp.walkIn; if (w) id = typeof w.id === "function" ? w.id() : w.id; } catch (e) { continue; }
        const reg = id && ctx.interiors && ctx.interiors[id]; if (!reg || !reg.warm) continue;
        let at = null; try { at = sp.pos ? sp.pos() : sp; } catch (e) { continue; }
        if (at && Math.hypot(at.x - F.pos.x, at.z - F.pos.z) < 24) reg.warm();
    }
}
function interactables() {
    F.hush = !!(QUIET.length && F.pos && QUIET.some(f => { try { return f(F.pos); } catch (e) { return false; } }));
    if (F.hush) return quietSpot();        // (ci/kotel: only a quiet place's OWN spots — `quiet: true` — come through)
    const out = [];
    const p = F.pos;
    const consider = (kind, ent, label, x, z, range) => {
        const d = Math.hypot(x - p.x, z - p.z);
        if (d < range) out.push({ kind, ent, label, score: d / range, d });
    };
    for (const dr of allDoors()) {
        const reg = ctx.interiors && ctx.interiors[dr.id];
        // (walking up to a door: its inside starts loading now, so the step through is short)
        if (reg && reg.warm && Math.hypot(dr.x - p.x, dr.z - p.z) < 22) reg.warm();
        consider("enter", dr, reg ? doorLabel(dr) : "🔔 KNOCK", dr.x, dr.z, 3.2);     // (ci/doors: was 2.3 — the whole step)
    }
    if (F.booth) consider("disguise", F.booth, "🥸 DUCK IN — change your look", F.booth.fx, F.booth.fz, 2.2);
    for (const pc of F.parked) {
        if (pc.busted) continue;
        // (ci/lookpass: a kerbside car is in reach by its BODY, as her own car is — its 3.4 m circle round the middle covered
        //  the whole sidewalk, so walking past a shop the ✋ said HOTWIRE CAR instead of the shop she was looking at)
        const D = pc.kerb && (pc.vtype === "car" || pc.vtype === "cop") && carDims(pc.key);     // (only a town's kerbside cars: a lot car at JFK, a roadside one, as ever)
        if (!D) { consider("borrow", pc, VEH[pc.vtype].label, pc.x, pc.z, pc.vtype === "bus" ? 6.2 : 3.4); continue; }
        const fx = Math.sin(pc.h), fz = Math.cos(pc.h), dx = p.x - pc.x, dz = p.z - pc.z;
        const lon = dx * fx + dz * fz, lat = dx * -fz + dz * fx;
        const bd = Math.hypot(Math.max(0, Math.abs(lon) - D.len), Math.max(0, Math.abs(lat) - D.w));
        if (bd >= PARKED_REACH) continue;
        // (…and unless she's turned to it or right against it, anything else of hers in reach comes first — a shop door, a
        //  chat: walking along the kerb past a shop, the shop is what she's after; beside the car with nothing else, it's the car)
        let aside = 0;
        if (bd > PARKED_TOUCH) {
            const cl = Math.max(-D.len, Math.min(D.len, lon)), cw = Math.max(-D.w, Math.min(D.w, lat));
            const tx = pc.x + fx * cl - fz * cw - p.x, tz = pc.z + fz * cl + fx * cw - p.z, tl = Math.hypot(tx, tz) || 1, y = F.lulu.obj.rotation.y;
            if ((tx * Math.sin(y) + tz * Math.cos(y)) / tl < 0.5) aside = 1;
        }
        if (aside && bd > PARKED_ASIDE) continue;
        // (ranked as it always was — by its middle, out of 3.4 m — so a swing, a chat, a usable she's at still wins over a car
        //  beside her: the body reach above only takes cars AWAY from the ✋, never makes one stronger — ci/lookpass-hotwire3)
        const dc = Math.hypot(dx, dz);
        out.push({ kind: "borrow", ent: pc, label: VEH[pc.vtype].label, score: Math.max(bd / PARKED_REACH * 0.9, dc / 3.4) + aside, d: dc, aside: !!aside });
    }
    if (F.car && F.car.stub && ctx.traffic.cars.includes(F.car.stub)) {
        const c = F.car.stub;
        const ripLabel = F.car.key === "lulu" ? "💀 RIP, little pink car" : "💀 That one's had it";
        const n0 = out.length;
        consider(F.car.drivable ? "own" : "rip", c, F.car.drivable ? (F.reason === "home" ? "🚗 GET IN — let's go!" : "🚗 GET BACK IN") : ripLabel, c.x, c.z, 3.3);
        // (her own car counts as "right next to her" by its BODY, not its centre: beside its door she's ~1 m from it though
        //  2 m from the middle — else a shop door's wide zone a few metres on won (sweep-health: qa4 got 🏘️ ENTER REALTY))
        if (out.length > n0 && F.car.drivable) {
            const fx = Math.sin(c.h), fz = Math.cos(c.h), dx = p.x - c.x, dz = p.z - c.z;
            const lon = Math.abs(dx * fx + dz * fz), lat = Math.abs(dx * -fz + dz * fx);
            out[n0].d = Math.hypot(Math.max(0, lon - 2.1), Math.max(0, lat - 0.95));
        }
    }
    for (const ped of F.peds) consider("talk", ped, "💬 TALK", ped.p.obj.position.x, ped.p.obj.position.z, 2.1);
    for (const a of F.animals) consider("pet", a, "🐾 PET", a.p.obj.position.x, a.p.obj.position.z, a.key === "foot_ostrich" ? 2.4 : 1.9);
    if (F.companion) consider("avigail", F.companion, "💅 CHAT WITH AVIGAIL", F.companion.p.obj.position.x, F.companion.p.obj.position.z, 1.6);
    for (const c of ctx.traffic.cars) {
        if (c.hit || c.ai || c.free || c.speed < 1) continue;
        const fx = Math.sin(c.h), fz = Math.cos(c.h);
        const dx = c.x - p.x, dz = c.z - p.z;
        const lon = dx * fx + dz * fz, lat = dx * -fz + dz * fx;
        if (Math.abs(lat) < 4.8 && lon > -3 && lon < 14) {
            out.push({ kind: "hail", ent: c, label: /cop/.test(c.kind) ? "🚓 HAIL COP CAR" : "🚕 HAIL RIDE", score: 0.85 + Math.abs(lat) / 20 });
        }
    }
    for (const sp of spotList) {
        let at = sp.pos ? sp.pos() : sp;
        if (!at) continue;
        const lbl = typeof sp.label === "function" ? sp.label() : sp.label;
        if (!lbl) continue;
        if (sp.door) at = doorReach(at, sp.door === true ? null : sp.door, p);
        const n0 = out.length;
        consider("spot", sp, lbl, at.x, at.z, sp.r || 2.0);
        if (sp.door && out.length > n0) { out[n0].score = Math.max(out[n0].score, DOOR_FLOOR); out[n0].door = true; }   // (a chat right beside her still wins)
        if (sp.first && out.length > n0) out[n0].score *= 0.2;      // (urgent: wins over a door / a car / a chat in reach)
        if (sp.ambient && out.length > n0) { out[n0].score += AMBIENT; out[n0].ambient = true; }     // (a passer-by: after anything of hers in reach)
    }
    // THE RULE (ci/doors): someone / something she's standing right next to (≤ NEXT_TO m — Dina on the porch, a shopkeeper
    // in a doorway, the inspector at her door, a mailbox) always outranks a door's wide zone; the door's ✋ is there again a
    // step away from them. (A door's own zone made Ima's porch say GO INSIDE beside Dina.)
    if (out.some(o => !o.door && !o.ambient && !o.aside && o.kind !== "enter" && o.kind !== "hail" && o.d != null && o.d <= NEXT_TO)) for (const o of out) if (o.door || o.kind === "enter") o.score += 1;
    out.sort((a, b) => a.score - b.score);
    return out[0] || null;
}

/** A door just past its ✋ reach (≤ AHEAD.d m beyond it) that she's facing / walking toward → { label, x, z } | null. Its name is on
 *  the ✋ line, so the ✋ works too: she walks the last steps and goes in (goDoor). It was the first thing on a new player's screen,
 *  "GO INSIDE", and pressing it did nothing. */
const AHEAD = { d: 4.5, cos: 0.55 };
function doorAhead() {
    const p = F.pos, y = F.lulu.obj.rotation.y, v = F.vel, sp0 = Math.hypot(v.x, v.z);
    const fx = sp0 > 0.4 ? v.x / sp0 : Math.sin(y), fz = sp0 > 0.4 ? v.z / sp0 : Math.cos(y);
    let best = null, bd = 1e9;
    // (the one she's walking most straight AT wins — distance × how far off her line it is: the impound's gate zone is
    //  nearer than its loose panel, but facing the panel she means the panel)
    //  (facing is measured to the THING — the door's middle, the panel — distance to its ✋ reach, which reaches toward her)
    const look = (x, z, reach, label, tx = x, tz = z) => {
        const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
        const ax = tx - p.x, az = tz - p.z, ad = Math.hypot(ax, az), c = ad > 0.01 ? (ax * fx + az * fz) / ad : -1;
        if (d > reach + AHEAD.d || d < 0.01 || c < AHEAD.cos) return;
        const sc = d * (1.3 - c);
        if (sc >= bd) return;
        bd = sc; best = { label, x, z };
    };
    for (const sp of spotList) {
        if (!sp.door && !sp.ahead) continue;           // (a door — or a spot that asks to be named the same way: the impound's loose panel)
        let at = null, lbl = null;
        try { at = sp.pos ? sp.pos() : sp; lbl = at && (typeof sp.label === "function" ? sp.label() : sp.label); } catch (e) { continue; }
        if (!at || !lbl) continue;
        const r = doorReach(at, sp.door === true ? null : sp.door, p);
        look(r.x, r.z, sp.r || 2.0, lbl, at.x, at.z);
    }
    for (const dr of allDoors()) if (ctx.interiors && ctx.interiors[dr.id]) look(dr.x, dr.z, 3.2, doorLabel(dr));
    return best;
}

// ── the moves coach: the first few walks, the empty prompt line says what the buttons do — until she's done each ──
function coachDid(k) { const n = S.coach[k] || 0; if (n < 99) { S.coach[k] = n + 1; saveSoon(); } }
function coachHint() {
    // (a walk hint is up — the first start's "drag the WALK pad to your car": ONE thing to do at a time; ci/sweep-phone)
    if (F.t < 1.2 || F.chase || ctx.dialogOpen || (F.hintT > 0 && ctx.G && ctx.G.hint) || (ctx.G && ctx.G.coaching)) return "";
    const c = S.coach, young = F.t < 45;
    if (F.camFree && ctx.cam && ctx.cam.free && ctx.cam.free.looks > (F.looks0 || 0) && !F.lookedThisWalk) { F.lookedThisWalk = true; coachDid("look"); }
    // (touch: a thumb taps the JUMP button itself — core/coach.js; ci/artpass)
    if ((c.jump || 0) < 3 && young) { if (input.device === "touch") { F.coachBtn = "tJump"; return ""; } return `${glyph("jump")} JUMP · hold = higher`; }
    if (F.near && (c.perch || 0) < 3) return `${glyph("jump")} hop up on the ${F.near}!`;
    if ((c.look || 0) < 2 && young) return input.device === "touch" ? "👆 drag the picture to look around" : `${glyph("freeLook")} look around — it stays put`;
    if (ctx.moves && ctx.moves.on && (c.roll || 0) < 2 && young) { if (input.device === "touch") { F.coachBtn = "tRoll"; return ""; } return `${glyph("footMove")} ROLL · while running: SLIDE · at a car: VAULT`; }
    return "";
}
/** Something low and standable close in front of her (for the coach). */
function nearLow() {
    const p = F.pos, y = F.lulu.obj.rotation.y, ax = p.x + Math.sin(y) * 1.4, az = p.z + Math.cos(y) * 1.4;
    for (const ch of ctx.world.activeChunks()) {
        if (Math.abs(ch.s0 + 100 - F.s) > 120) continue;
        for (const c of ch.colliders) {
            if (c.off || !LOW[c.kind] || !LOW[c.kind].stand) continue;
            if ((c.x - ax) ** 2 + (c.z - az) ** 2 < (c.r + 0.9) ** 2) return c.kind === "car" ? "car" : c.kind === "chair" ? "chair" : "bench";
        }
    }
    for (const pc of F.parked) if (carDims(pc.key) && (pc.x - ax) ** 2 + (pc.z - az) ** 2 < 9) return "car";
    return "";
}
on("foot:land", ({ y }) => { if (F && y > 0.3) coachDid("perch"); });
on("foot:dodge", () => coachDid("dodge"));
on("moves:move", ({ id }) => { if (id === "roll" || id === "slide" || id === "vault") coachDid("roll"); });

function interact(P, dt = 1 / 60) {
    warmAhead();
    walkIn(dt);
    if (!F || F.handoff || ctx.state !== "footRun") return;     // (she just walked in)
    // (…and nobody else gives a street card its presses: with a pad or a keyboard the bank's letter could not be closed. A feature whose card runs
    //  a script of its own is in another phase: nothing is pressed twice)
    if (cardUp()) { H.prompt(""); F.goDoor = null; if (H.screenOpen()) H.menuInput(P); return; }
    const reach = interactables();
    // (her very first start: how to walk comes first — "GO INSIDE" in the biggest button said the opposite of Ima. Pressed, it does what it always did)
    const hush = !P.interact && !!ctx.firstStart && ctx.firstStart(), pr = hush ? null : reach;
    F.prompt = pr;
    F.nearT = (F.nearT || 0) - 1;
    if (F.nearT <= 0) { F.nearT = 8; F.near = (S.coach.perch || 0) < 3 ? nearLow() : ""; }
    // (a door she's walking at, a step or two short of its ✋: its name, not a generic hint — the yeshiva's steps said
    //  "💃 dance for the crowd" 4 m out; ci/doors. The coach + dance only on an empty line with no door ahead.)
    const ahead = pr || hush ? null : doorAhead();
    F.coachBtn = null;
    const coach = pr || ahead || hush ? "" : coachHint();
    if (F.coachBtn && input.device === "touch") F.coached = coachOn(F.coachBtn, "tap");
    else if (F.coached) { F.coached = false; coachOff("tap"); }
    H.prompt(pr ? `${glyph("interact")} ${pr.label}` : ahead ? `${glyph("interact")} ${ahead.label}` : coach || (F.t > 4 && F.t < 16 && !homeQuiet() && crowdNear() ? `${glyph("interact")} 💃 dance for the crowd` : ""));
    if (handBtn) {
        // (refreshed whenever what's in reach CHANGES — from her car straight to a door it kept saying "OWN")
        const has = !!(pr || ahead), html = has && !pr ? `👉<small>${HAND_WORD.enter || "ENTER"}</small>` : has ? `👉<small>${(pr.kind === "spot" && pr.ent.short) || HAND_WORD[pr.kind] || pr.kind.toUpperCase()}</small>` : `✋<small>HAND</small>`;
        if (handBtn.dataset.html !== html) {
            handBtn.dataset.html = html;
            handBtn.classList.toggle("has", has);
            handBtn.innerHTML = html;
        }
    }
    // (she was sent to the door ahead: in it goes, unless the player took the stick back or something else is nearer)
    if (F.goDoor && pr) { const go = F.goDoor; F.goDoor = null; if (pr.label === go.label) return doInteract(pr); }
    if (P.interact && !pr && ahead) { F.goDoor = Object.assign({ t: 3 }, ahead); return; }
    if (!P.interact) return;
    B.engaged(F, pr ? pr.kind : "busk");     // doing something winds back the "get in a car already" clock
    if (!pr) { if (!homeQuiet()) busk(); return; }
    doInteract(pr);
}

function doInteract(pr) {
    const e = pr.ent;
    switch (pr.kind) {
        case "enter": return enterDoor(e);
        case "disguise": return doDisguise();
        case "borrow": return startApproach(e);
        case "own": return F.car.key === "lulu"
            ? hopIn({ own: true, x: e.x, z: e.z, h: e.h, state: F.home && F.home.driveState }, F.home && F.home.onOwnCar ? { after: F.home.onOwnCar } : {})
            : hopIn({ vtype: F.car.vtype || "car", key: F.car.key, colors: F.car.colors, x: e.x, z: e.z, h: e.h, how: "own", removeStub: true, handling: F.car.handling || null });

        case "rip": bubble(F.lulu.obj, pick(["She's taking a nap.\nA... permanent nap. 😴", "RIP, little pink car. 🥀\nYou served me... okay.", "It's not a car now,\nit's modern ART."]), 2.4); return;
        case "talk": return talkTo(e);
        case "pet": return pet(e);
        case "avigail": bubble(e.p.obj, pick(L.AVIGAIL_WALK_LINES), 2.2, { cls: "pink" }); return;
        case "hail": return hail(e);
        case "spot": {
            // (ci/doors: a door's ✋ — she comes back out where she stood pressing it, free ground by definition, as a
            //  walk-in does: the road-coords way out put her 1.4 m "toward the road" from a doorway set back off the street —
            //  inside Brooklyn Kollege's gate. Kept only if a room opens within a few seconds: footRun's exit() checks.)
            let dr = false; try { dr = !!(e.door || e.walkIn); } catch (err) { dr = false; }
            if (dr) {
                let at = null; try { at = e.pos ? e.pos() : null; } catch (err) { at = null; }
                const nx = at && at.nx != null ? at.nx : -Math.sin(F.lulu.obj.rotation.y), nz = at && at.nz != null ? at.nz : -Math.cos(F.lulu.obj.rotation.y);
                F.walkInAt = { x: F.pos.x, z: F.pos.z, nx, nz, town: ctx.town && ctx.town.active ? ctx.town.id : null, t: ctx.time, hand: true };
            }
            try { e.act(); } catch (err) { console.error(err); }
            return;
        }
    }
}

function talkTo(ped) {
    const o = ped.p.obj;
    ped.talkT = 2.6;
    if (ctx.talkcam) ctx.talkcam.beat(ped.p, 2.6);      // 🎥 a two-shot for the chat (core/talkcam.js)
    if (!ped.drunk && Math.random() < 0.25) {      // sometimes it's a high-five
        bubble(F.lulu.obj, "Up high! ✋", 1.6);
        bubble(o, pick(L.FOOT_HIGHFIVE), 2.0);
        ped.cheerT = 0.8; F.waveT = 0.8;
        A.sfxCloseCall(5);
    } else {
        bubble(o, pick(ped.drunk ? L.FOOT_DRUNK_REPLY : L.FOOT_PED_REPLY), 2.4, { cls: ped.drunk ? "drunk" : "" });
        bubble(F.lulu.obj, pick(L.FOOT_TALK_LULU), 2.0);
        A.sfxCloseCall(1);
    }
    // (no tips: a chat is free — paying out per tap was an endless coin tap)
    emit("stat", { id: "footChats", n: 1 });
}

function pet(a) {
    // (pets pay in happiness only — a coin per pat was an endless coin tap)
    floater(a.p.obj, pick(L.FOOT_PET_LINES), "#FFB74D", 1.5, a.key === "foot_ostrich" ? 2.5 : 1.0);
    A.sfxCloseCall(2);
    rumble(0.1, 0.3, 120);
    // it scoots off, delighted
    a.scoot = 1.2;
    const away = Math.sign(a.d - F.d || 1);
    a.ts = a.s + rand(-2, 2); a.td = clamp(a.d + away * 3, -16, 16);
    a.petT = 1.5;
    emit("stat", { id: "pets", n: 1 });
}

/** Are there people close enough to watch her dance? (the same ones busk() cheers — the hint is only offered then) */
function crowdNear() {
    const x = F.pos.x, z = F.pos.z;
    for (const ped of F.peds) { const o = ped.p.obj.position; if ((o.x - x) ** 2 + (o.z - z) ** 2 < 144) return true; }
    return false;
}
// With nothing nearby the hand button makes her busk/dance; passers-by cheer (applause only — no coins: it was spammable).
function busk() {
    F.buskT = 1.6;
    bubble(F.lulu.obj, pick(L.FOOT_BUSK_LINES), 1.8);
    A.sfxCloseCall(3);
    const cols = [[1, 0.5, 0.67], [0.31, 0.76, 0.97], [1, 0.84, 0.31], [0.68, 0.84, 0.5]];
    for (let i = 0; i < 10; i++) ctx.car.fx.emit(F.pos.x + rand(-0.5, 0.5), 1.4, F.pos.z + rand(-0.5, 0.5), rand(-1.5, 1.5), rand(2, 4), rand(-1.5, 1.5), 0.35, 1.0, cols[i % 4]);
    let fans = 0;
    for (const ped of F.peds) {
        const o = ped.p.obj;
        if (Math.hypot(o.position.x - F.pos.x, o.position.z - F.pos.z) < 12) { fans++; bubble(o, "👏", 1.2); ped.talkT = 1.4; ped.cheerT = 1.0; }
    }
    if (fans > 0) {
        floater(F.lulu.obj, fans > 2 ? "👏👏👏 the crowd LOVES it!" : "👏 a fan!", "#FFD700", 1.6, 2.7);
        A.sfxCloseCall(4 + Math.min(fans, 4));
        emit("stat", { id: "footBuskCheers", n: fans });
    }
}

function doDisguise() {
    const b = F.booth;
    ctx.scene.remove(b.obj); F.booth = null; F.boothCool = rand(8, 14);
    if (F.chase) { F.chase.giveUp = 2.5; }
    F.disguise = Math.random() < 0.5 ? "oldLady" : "oldMan";
    swapLulu();
    // the heat's really off: any fugitive stretch / call-in ends, and the warrant file doesn't know this face this run
    if (ctx.law) {
        try {
            if (ctx.law.clearHeat) ctx.law.clearHeat("");
            if (ctx.law.changeLook) ctx.law.changeLook("disguise");
        } catch (e) { console.error(e); }
    }
    emit("foot:disguise", { look: F.disguise });
    floater(F.lulu.obj, F.disguise === "oldLady" ? "👵 SWEET OLD LADY!" : "👴 OLD MAN DISGUISE!", "#7CFC4F", 2.0, 2.8);
    bubble(F.lulu.obj, "Heat's off — nobody knows you! 😎", 2.4);
    A.sfxCloseCall(5); setTimeout(() => A.sfxCloseCall(8), 110);
    const cols = [[0.81, 0.58, 0.85], [1, 0.84, 0.31], [0.5, 0.87, 0.92], [1, 1, 1]];
    for (let i = 0; i < 18; i++) ctx.car.fx.emit(F.pos.x + rand(-0.6, 0.6), 1.0, F.pos.z + rand(-0.6, 0.6), rand(-2, 2), rand(2, 4.5), rand(-2, 2), 0.3, 0.8, cols[i % 4]);
}

/** 🔔 ci/freedom (golden rule 14): a door with no inside used to say only CLOSED — back soon. Now each door has its own
 *  reason, from the world — a sign with hours, a private house, someone answering from inside (a stable pick per door). */
export const DOOR_NO = [
    "*from inside* We're CLOSED! The sign says so! …There's no sign? Then I'm saying so!",
    "*a sign on the glass* BACK AT 3. (It is not 3. It is never 3.)",
    "*a voice through the door* This is a HOUSE, sweetie. Private. The store is next door.",
    "*knock knock* …*a dog barks, then nothing.* Nobody home but Shnitzel.",
    "*a sign* CLOSED FOR A SIMCHA. MAZAL TOV TO US.",
    "*from upstairs* Deliveries round the back! …You're not a delivery? Then goodbye!",
    "*a sign* INVENTORY. DO NOT DISTURB. WE ARE COUNTING.",
];
function doorNo(door) {
    let h = 7; for (const c of String(door.id || "") + "|" + Math.round(door.x || 0) + "|" + Math.round(door.z || 0)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return DOOR_NO[h % DOOR_NO.length];
}
// ── doors → the interiors feature ───────────────────────────────────────
// (the bar and the cheder keep Shabbos and Yom Tov like every shop on the street: the jukebox played and the class sat on Shabbos)
const RESTS = { bar: "0-6 0-24", school: "0-6 0-24" };
const rests = door => !!RESTS[door.id] && !openAt(RESTS[door.id]);
const doorName = door => L.FOOT_DOOR_NAME[door.id] || door.id.toUpperCase();
const doorLabel = door => { if (!rests(door)) return `🚪 ENTER ${doorName(door)}`; const n = nextOpen(RESTS[door.id]); return `🕐 ${doorName(door)}: CLOSED${n ? " · " + n : ""}`; };
function enterDoor(door) {
    const reg = ctx.interiors && ctx.interiors[door.id];
    if (reg && rests(door)) { bubble(F.lulu.obj, pick(["Closed. The lights are off and somebody is having soup.", "Closed! The sign says so. I'll be back."]), 2.6); A.sfxBump(); return; }
    if (!reg) {
        bubble(new THREE.Vector3(door.x, 0.2, door.z), doorNo(door), 3, { own: true });   // (ci/freedom: a reason in the world, per door)
        bubble(F.lulu.obj, pick(["Closed?! On a TUESDAY?", "Ugh. Fine. NEXT.", "Who closes at noon?!"]), 1.8);
        A.sfxBump();
        return;
    }
    F.phase = "enter"; F.phaseT = 0; F.enter = { door, from: F.pos.clone() };
    A.sfxSelect();
}
function updateEnter(dt) {
    const e = F.enter, t = F.phaseT, dr = e.door;
    const rd = road();
    rd.point(dr.s, dr.side * (Math.abs(dr.d) + 1.2), _p);
    _v.set(_p.x, 0, _p.z);
    F.pos.lerpVectors(e.from, _v, clamp(t / 0.7, 0, 1));
    F.lulu.face(_v.x, _v.z, dt, 10);
    F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z);
    F.lulu.update(dt, { walk: 2.2 });
    // (the inside is loaded — the door warmed it: no black, the street melts into the room; else the old fade)
    const reg = ctx.interiors && ctx.interiors[dr.id];
    if (e.soft == null) e.soft = !!(reg && reg.ready && reg.ready());
    if (!e.soft) {
        wash.style.transition = "none";
        wash.style.background = "#000";
        wash.style.opacity = String(clamp((t - 0.3) / 0.45, 0, 1));
    }
    if (t > (e.soft ? 0.7 : 0.8)) handoffInterior(dr.id, dr);
}
function handoffInterior(id, door) {
    const reg = ctx.interiors && ctx.interiors[id];
    F.handoff = "interior";
    H.prompt("");
    clearBubbles();
    const exit = () => { if (F) setState("footRun", { resume: "interior", door }); };
    if (id !== "luluHome") emit("stat", { id: "footInteriors", n: 1 });       // (her own front door isn't "pop into a shop")
    try { reg.enter({ exit, door: id, from: "foot" }); }
    catch (err) { console.error("[foot] interior", id, err); exit(); }
    setTimeout(() => { wash.style.transition = "opacity .4s"; wash.style.opacity = "0"; }, 60);
}

// ── borrowing a parked car: walk up, then the HOTWIRE timing challenge ───
function startApproach(pc) {
    if (ctx.carDoors && pc.key) ctx.carDoors.warm(pc.key);      // (its full build, for the door beat — ci/cardoors)
    F.phase = "approach"; F.phaseT = 0;
    F.approach = { pc };
    floater(F.lulu.obj, "🚗 …sidling up to it", "#FFE082", 1.4, 2.4);
    A.sfxCloseCall(-2);
}
function doorSpot(pc) {
    // the driver's door: the vehicle's LEFT side (+X in the model), a little forward on the big ones
    const fx = Math.sin(pc.h), fz = Math.cos(pc.h), lx = Math.cos(pc.h), lz = -Math.sin(pc.h);
    const half = { foot_bus: 1.3, foot_ambulance: 1.1, foot_dozer: 1.1 }[pc.key] || 0.95;
    const fwd = { foot_bus: 3.6, foot_ambulance: 1.6, foot_dozer: 0.3 }[pc.key] || 0.25;
    return { x: pc.x + lx * (half + 0.5) + fx * fwd, z: pc.z + lz * (half + 0.5) + fz * fwd };
}
function updateApproach(dt) {
    const pc = F.approach.pc;
    if (!F.parked.includes(pc)) { F.approach = null; F.phase = "walk"; return; }
    const tgt = doorSpot(pc);
    const dx = tgt.x - F.pos.x, dz = tgt.z - F.pos.z, dist = Math.hypot(dx, dz);
    if (dist > 0.05) { const k = Math.min(dist, WALK * 1.2 * dt) / dist; F.pos.x += dx * k; F.pos.z += dz * k; }
    if (dist > 0.3) F.lulu.face(tgt.x, tgt.z, dt, 10); else F.lulu.face(pc.x, pc.z, dt, 8);
    F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z);
    F.lulu.update(dt, { walk: dist > 0.1 ? WALK : 0 });
    if ((dist < 0.25 && F.phaseT > 0.4) || F.phaseT > 1.5) { F.approach = null; startHotwire(pc); }
}
function startHotwire(pc) {
    const v = VEH[pc.vtype];
    const tm = ctx.buzz && ctx.buzz.timing ? ctx.buzz.timing() : null;     // (features/buzz: slow-motion / jittery hands)
    F.hotwire = { pc, pins: v.pins, zoneW: v.zoneW * (tm ? tm.zone : 1), speed: v.speed * (tm ? tm.speed : 1), hit: 0, misses: pc.slips || 0, pos: 0, dir: 1, zoneC: rand(0.28, 0.72), result: null, resultT: 0, armed: false };
    F.phase = "hotwire"; F.phaseT = 0;
    hotTap = false;
    bubble(F.lulu.obj, pick(L.FOOT_STEAL_LINES), 2.0);
    A.sfxCloseCall(0);
    drawHotwire();
    hot.classList.remove("hidden");
}
function drawHotwire() {
    const h = F.hotwire;
    const name = { car: "CAR", cop: "COP CAR", ambulance: "AMBULANCE", bus: "BUS", dozer: "STEAMROLLER" }[h.pc.vtype];
    hot.classList.toggle("fail", h.result === "fail");
    hot.querySelector(".ttl").textContent = h.result === "win" ? "🔓 GOT IT!" : h.result === "fail" ? "🚨 ALARM — RUN!" : `HOTWIRE THE ${name} — press in the GREEN!`;
    const z = hot.querySelector(".zone");
    z.style.left = ((h.zoneC - h.zoneW / 2) * 100).toFixed(1) + "%";
    z.style.width = (h.zoneW * 100).toFixed(1) + "%";
    hot.querySelector(".needle").style.left = (h.pos * 100).toFixed(1) + "%";
    const pins = hot.querySelector(".pins");
    if (pins.children.length !== h.pins) pins.innerHTML = "<i></i>".repeat(h.pins);
    [...pins.children].forEach((el, i) => el.classList.toggle("on", i < h.hit));
    hot.querySelector(".hint").innerHTML = h.result ? "" : `${glyph("interact")} when the needle's in the green · ${h.misses ? "one more slip sets off the ALARM!" : "two slips sets off the alarm"}`;
}
function updateHotwire(dt, P) {
    const h = F.hotwire;
    F.lulu.update(dt, { walk: 0, point: true });
    F.lulu.face(h.pc.x, h.pc.z, dt, 6);
    if (h.result) {
        h.resultT += dt;
        if (h.result === "win" && h.resultT > 0.5) { hot.classList.add("hidden"); finalizeBorrow(h.pc); return; }
        if (h.result === "fail" && h.resultT > 1.1) { hot.classList.add("hidden"); hotwireFail(h); return; }
        drawHotwire();
        return;
    }
    // (changed her mind: the stick, let go and pushed again, walks her off. It used to hold her there till the car was hers or its alarm went)
    const push = Math.hypot(input.moveX, input.moveY);
    if (push < 0.3) h.armed = true;
    if ((h.armed && push > 0.6) || P.back) { hot.classList.add("hidden"); F.hotwire = null; F.phase = "walk"; F.phaseT = 0; hotTap = false; return; }
    const tap = P.interact || P.confirm || hotTap;
    hotTap = false;
    if (tap) {
        if (Math.abs(h.pos - h.zoneC) < h.zoneW / 2 || ctx.foot.force.hotwire === true) {
            h.hit++;
            A.sfxCloseCall(2 + h.hit * 2);
            rumble(0.2, 0.4, 80);
            if (h.hit >= h.pins) { h.result = "win"; h.resultT = 0; A.sfxCoin(6); }
            else { h.zoneC = rand(0.22, 0.78); h.speed *= 1.06; }
        } else {
            h.misses++; h.pc.slips = h.misses;      // (the car remembers: walking off doesn't take a slip back)
            A.sfxBump();
            rumble(0.5, 0.3, 160, true);
            floater(F.lulu.obj, "✖ slipped!", "#FF8A80", 1.0, 2.2);
            if (h.misses >= 2) { h.result = "fail"; h.resultT = 0; }
        }
    } else {
        h.pos += h.dir * h.speed * dt;
        if (h.pos >= 1) { h.pos = 1; h.dir = -1; } else if (h.pos <= 0) { h.pos = 0; h.dir = 1; }
    }
    drawHotwire();
}
function finalizeBorrow(pc) {
    floater(F.lulu.obj, "🔓 HOTWIRED!", "#7CFC4F", 1.4);
    // only a cop who actually SEES it (close, clear line of sight — or right next to her) reacts
    const watcher = copSaw(40);
    S.borrowed++; saveSoon();
    emit("stat", { id: "carsBorrowed", n: 1 });
    F.hotwire = null;
    // she hops in (the parked car stays put until she's in the seat), then it's hers
    hopIn({ vtype: pc.vtype, key: pc.key, colors: pc.colors, x: pc.x, z: pc.z, h: pc.h, lemon: pc.lemon, how: "car" }, {
        before() {
            const i = F ? F.parked.indexOf(pc) : -1;
            if (i >= 0) F.parked.splice(i, 1);
            // (another feature's parked car — a town's kerb: ctx.foot.addParked — takes its own car off the street)
            if (pc.ext) { if (pc.ext.taken) try { pc.ext.taken(pc); } catch (e) { console.error(e); } }
            else ctx.scene.remove(pc.obj);
        },
        after() {
            H.toast(L.FOOT_HAIL_VEHICLE[pc.vtype] || "🔓 HOTWIRED!", "gold");
            if (watcher) {
                H.banner(`🚨 <b>GRAND THEFT AUTO — DRIVE!</b>`, 2200);
                if (ctx.law && ctx.law.startChase) { try { ctx.law.startChase("GRAND THEFT AUTO", { at: { x: pc.x, z: pc.z } }); } catch (e) { console.error(e); } }
                emit("foot:crime", { charges: ["GRAND THEFT AUTO", "JOYRIDING"], seen: true });
            } else if (ctx.law && ctx.law.changeLook) { try { ctx.law.changeLook("car"); } catch (e) { console.error(e); } }   // new wheels, nobody saw
        },
    });
}
function hotwireFail(h) {
    floater(F.lulu.obj, "🚨 ALARM! Walk AWAY, casual...", "#FF8A80", 1.8);
    beep(3);
    h.pc.busted = true; h.pc.alarmT = 2.5;
    emit("foot:hotwireFail", { obj: h.pc.obj, key: h.pc.key, x: h.pc.x, z: h.pc.z, town: !!h.pc.ext });   // (features/life: hazards + the alarm + the owner)
    F.hotwire = null; F.phase = "walk"; F.phaseT = 0;
    if (copSaw(45)) {
        floater(F.lulu.obj, "👮 a cop SAW that — you're WANTED!", "#FF8A80", 2.0, 2.9);
        if (ctx.law && ctx.law.addWanted) { try { ctx.law.addWanted(["ATTEMPTED GRAND THEFT AUTO"]); } catch (e) { console.error(e); } }
        emit("foot:crime", { charges: ["ATTEMPTED GRAND THEFT AUTO"], seen: true });
    }
}

// ── thumbing a ride from a passing car ──────────────────────────────────
function hail(c) {
    const ok = ctx.foot.force.hail != null ? ctx.foot.force.hail : Math.random() < 0.42;   // most folks blow past
    F.waveT = 1.0;
    if (!ok) {
        bubble(c.obj, "Off duty!", 1.4);
        floater(F.lulu.obj, pick(L.FOOT_HAIL_NO), "#FF8A80", 1.6, 2.4);
        beep(1);
        return;
    }
    // they pull over beside her
    c.ai = (dt, car) => {
        car.speed = Math.max(0, car.speed - 12 * dt);
        car.s += car.speed * car.dir * dt;
    };
    c.noNearMiss = true;
    F.hail = { c };
    if (ctx.carDoors && c.spec) ctx.carDoors.warm(c.spec.model || c.kind);
    F.phase = "hail"; F.phaseT = 0;
    A.sfxCloseCall(4);
}
function updateHail(dt) {
    const c = F.hail.c;
    if (!ctx.traffic.cars.includes(c)) { F.hail = null; F.phase = "walk"; return; }
    const tx = c.x, tz = c.z;
    const dx = tx - F.pos.x, dz = tz - F.pos.z, dist = Math.hypot(dx, dz);
    if (c.speed < 0.5 && dist > 2.2) { const k = Math.min(dist - 2.0, WALK * 1.3 * dt) / dist; F.pos.x += dx * k; F.pos.z += dz * k; }
    F.lulu.face(tx, tz, dt, 8);
    F.lulu.obj.position.set(F.pos.x, 0.05, F.pos.z);
    F.lulu.update(dt, { walk: c.speed < 0.5 && dist > 2.2 ? WALK : 0, wave: c.speed >= 0.5 });
    if ((c.speed < 0.5 && dist <= 2.4) || F.phaseT > 4) {
        const spec = c.spec || {};
        const key = spec.model || c.kind;
        let colors = null;
        c.obj.traverse(o => { if (!colors && o.isMesh && o.material.name === "Paint") colors = { Paint: "#" + o.material.color.getHexString() }; });
        const vtype = /cop/.test(c.kind) ? "cop" : "car";
        const v = { vtype, key: models[key] ? key : "sedan", colors, x: c.x, z: c.z, h: c.h, how: "hail" };
        S.hailed++; saveSoon();
        F.hail = null;
        // she hops in (the stopped car waits for her), then it's hers
        hopIn(v, {
            before() { if (ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); },
            after() {
                if (ctx.law && ctx.law.changeLook && !ctx.law.chasing) { try { ctx.law.changeLook("car"); } catch (e) { console.error(e); } }   // a stranger's car: not what they're looking for
                H.toast(L.FOOT_HAIL_VEHICLE[vtype] || pick(L.FOOT_HAIL_OK), "gold");
            },
        });
    }
}

// ── chatter, arrival, stats, HUD ────────────────────────────────────────
function chatter(dt) {
    F.chatT -= dt;
    if (F.chatT <= 0) {
        // (ci/calm: was every 4–7 s whatever the setting — now ⚙️ Lulu's chatter decides; Quiet with friends)
        const ch = (save3d.settings && save3d.settings.chatter) || "normal";
        F.chatT = ch === "quiet" ? rand(30, 45) : ch === "chatty" ? rand(6, 10) : rand(18, 28);
        if (!hasBubble(F.lulu.obj) && !F.chase) {
            // (in a town: the street she's on and what she's been up to — memory/talk.js; "where do I get a CAR" is the highway's, and her own car
            //  may be right there)
            const own = ctx.town && ctx.town.active && ctx.blocktalk ? ctx.blocktalk.musing() : null;
            bubble(F.lulu.obj, own || pick(L.FOOT_LULU_CHAT), own ? 2.6 : 2.0);
        }
    }
    if (F.hintT > 0) { F.hintT -= dt; if (F.hintT <= 0) ctx.G.hint = null; }
}

// Walked all the way to Bubbe's? Zeidy's got the car — she drives the last bit in.
function arrivedOnFoot() {
    const G = ctx.G;
    if (G.mode !== "story" || G.arrived || !ctx.trip || F.phase !== "walk") return;
    // (in a town the trip bar is the town's street chip — its progress is always 1: she's NOT at Bubbe's. Home is a
    //  Midwood street now, so a road trip's first leg starts on foot in town: features/world, roadmap 14)
    if (ctx.town && ctx.town.active) return;
    if (ctx.trip.progress() < 0.999) return;
    H.banner(`🏡 <b>You WALKED to Bubbe's?!</b><small>Zeidy towed the car over. Hop in!</small>`, 2600);
    const rd = road();
    rd.point(F.s, 1.75, _p);
    enterCar({ own: true, x: _p.x, z: _p.z, h: _p.h });
}

function frac(f) {
    const G = ctx.G;
    if (G.mode === "story" && ctx.trip) return clamp(ctx.trip.progress(), 0, 1);
    const s0 = G.startS || 0;
    return clamp((f.s - s0) / Math.max(1, BUBBE_S - s0), 0, 1);
}
function saveFrac(f, force) {
    f.maxFrac = Math.max(f.maxFrac, frac(f));
    if (!force && f.maxFrac < f.fracSaved + 0.02) return;
    f.fracSaved = f.maxFrac;
    const v = Math.round(f.maxFrac * 1000) / 1000;
    if (v > (S.bestFrac || 0)) { S.bestFrac = v; saveSoon(); }
    if (v > (shared.get().footRunHigh || 0)) shared.update(s => { s.footRunHigh = Math.max(s.footRunHigh || 0, v); });
}
function flushDist(f) {
    const m = Math.floor(f.distAcc);   // metres (meta converts for the 2D "walk 3,000" quest)
    if (m >= 1) { emit("stat", { id: "footDist", n: m }); f.distAcc -= m; }
}
function stats(dt) {
    F.statT += dt;
    if (F.statT >= 1) { F.statT = 0; flushDist(F); saveFrac(F, false); }
}

let chipEl = null, chaseEl = null;
/** The chase box's last line: his lunge's tell (ROLL!), he's down, or — the first few chases — what the roll does there. */
function chaseLine(ch) {
    const roll = input.device === "touch" ? "🤸 ROLL" : `${glyph("footMove")} ROLL`;
    if (ch.hid) return "<small><b>🌳 He lost you — stay put…</b></small>";      // (features/roll: hidden behind cover)
    if (ch.lg === 1 || ch.lg === 2) return `<small><b>He's grabbing — ${roll}!</b></small>`;
    if (ch.lg === 3) return "<small>💫 He's down — RUN!</small>";
    if (ch.dist > 32) return "<small>KEEP GOING! 🏃‍♀️</small>";
    if (ch.dist < 9 && (S.coach.dodge || 0) < 2 && ctx.moves && ctx.moves.on) return `<small>${roll} when he grabs</small>`;
    return "<small>distance</small>";
}
// (this HUD stands still in a room: "RUN! Shift sprint" stayed over the whole film she had ducked into. He's still out there when she comes out, and so is the banner)
on("interior:enter", () => { if (chaseEl) { chaseEl.remove(); chaseEl = null; } });
function clearChips() {
    if (chipEl) { chipEl.remove(); chipEl = null; }
    if (goalEl) { goalEl.remove(); goalEl = null; }
    if (chaseEl) { chaseEl.remove(); chaseEl = null; }
}
let chipText = "", goalEl = null;
/** Her goal on foot ("Find a car to borrow") on the objective line, while she's walking and nothing more pressing is on. */
function goalChip() {
    // (with her own car standing right there nobody needs to "borrow" one: out on bail beside the pink car, it told her to — ci/polish-connect)
    const mine = F.car && F.car.key === "lulu" && F.car.drivable && F.car.stub && Math.hypot(F.car.stub.x - F.pos.x, F.car.stub.z - F.pos.z) < 400;
    const want = F.goal && !mine && F.phase === "walk" && !F.chase && !F.handoff;
    if (want && !goalEl) {
        goalEl = document.createElement("div"); goalEl.className = "foot-goal";
        goalEl.innerHTML = `${icon("car", { size: 18 })} ${F.goal}`;
        H.hudSlot("center").appendChild(goalEl); H.objective(goalEl, { prio: H.OBJ.info, id: "footgoal", badge: false });
    } else if (!want && goalEl) { goalEl.remove(); goalEl = null; }
}
function hud() {
    goalChip();
    if (F.reason === "home" && homeQuiet()) { if (chipEl) { chipEl.remove(); chipEl = null; } return; }    // (just stepping out of the house: no "ON FOOT" trip chip)
    // (ci/artpass: a bare "ON FOOT" said what the picture already shows — in every town shot, stacked over the scene. The
    //  chip shows only when it carries something: a story trip's progress, coins picked up on foot, sore feet)
    const carries = (ctx.G.mode === "story" && ctx.trip) || F.coins || B.chip(F);
    if (!carries) { if (chipEl) { chipEl.remove(); chipEl = null; chipText = ""; } }
    else if (!chipEl) { chipEl = document.createElement("div"); chipEl.className = "foot-chip"; H.hudSlot("left").appendChild(chipEl); chipText = ""; }
    const f = frac(F), best = Math.max(shared.peek().footRunHigh || 0, F.maxFrac);
    const label = ctx.G.mode === "story" && ctx.trip ? "trip" : "🏡";
    // (the "🏡 %" was the old walk-to-Bubbe's run's progress: in the open world it read "🏡 100% · best 100%" in every town
    //  and room and meant nothing to a player — only a story trip, where it's the trip's progress, shows it; ci/sweep-phone)
    const prog = label === "trip" ? ` <small>· trip ${Math.round(f * 100)}% · best ${Math.round(best * 100)}%</small>` : "";
    const t = `🚶‍♀️ ON FOOT${prog}${F.coins ? ` <small>· 💰+${F.coins}</small>` : ""}${B.chip(F)}`;
    if (chipEl && t !== chipText) { chipText = t; chipEl.innerHTML = t; }
    const ch = F.chase;
    if (ch && !ch.giveUp) {
        if (!chaseEl) { chaseEl = document.createElement("div"); chaseEl.className = "foot-chase"; H.hudSlot("center").appendChild(chaseEl); H.objective(chaseEl, { prio: H.OBJ.chase, id: "footchase" }); }
        const gp = clamp(ch.dist / 32, 0, 1);
        const col = gp > 0.6 ? "#7CFC4F" : gp > 0.3 ? "#FFD740" : "#FF5252";
        chaseEl.innerHTML = `🚨 COP CHASING — RUN! ⚡ <small>${input.device === "touch" ? "stick all the way" : `${glyph("boost")} sprint`}</small><div class="meter"><i style="width:${(gp * 100).toFixed(0)}%;background:${col}"></i></div>${chaseLine(ch)}`;
    } else if (chaseEl) { chaseEl.remove(); chaseEl = null; }
}

// ── touch: the ✋ hand button (on foot) and 🚶‍♀️ WALK (pulled over) ────────
// (the DRIVING chase cam in a town keeps out of the houses, the blocks, the circle's statue and the trees' leaves with the
//  same check as the free camera on foot; on the highway it's off — nothing to hit there, and no cost)
// (ci/qaweekend: and on her own home street — the run starts there, and a kid mashing the gas from the driveway backed
//  into the house with the chase cam inside it: one flat colour on screen. Past the first 160 m it's off again.)
const carProbe = { s: 0 };
const homeStreet = () => ctx.state === "playing" && !ctx.world.district && ctx.world.road === ctx.world.highway && ctx.car.s >= 0 && ctx.car.s < 160;     // (not the scripted pull-out: its own shot)
const carClipFn = (tgt, dx, dy, dz, D) => {
    // (ci/airport-polish: and the airport's buildings — ctx.airport.camClip: the terminal + the tower; null away from it)
    const air = airClip(tgt, dx, dy, dz, D);
    // (ci/sweep-camera: and a rest area's lot — its buildings are solid; backed into one, the chase cam showed one flat white)
    if (!(ctx.town && ctx.town.active) && !homeStreet() && !(ctx.exits && ctx.exits.inside)) return air;
    carProbe.s = ctx.car.s; const r = camClip(carProbe, tgt, dx, dy, dz, D);
    return air != null && (r == null || air < (typeof r === "number" ? r : r.d)) ? air : r;
};
// (🎥 the street talk shot's candidates: trees / poles / parked cars on the line from a lens to a face — ci/camfix)
const lineBlockFn = (a, b) => (F ? lineBlock(F, a, b) : 0);
on("run:start", () => { if (ctx.cam) { ctx.cam.carClip = carClipFn; ctx.cam.lineBlock = lineBlockFn; } });
on("town:enter", () => { if (ctx.cam) ctx.cam.carClip = carClipFn; });
on("town:leave", () => { if (ctx.cam) ctx.cam.carClip = carClipFn; });
on("title", () => { if (ctx.cam) ctx.cam.carClip = null; });
on("boot", () => {
    handBtn = addTouchButton({ id: "foot_hand", emoji: "✋", label: "HAND", action: "interact",
        visible: () => ctx.state === "footRun" && !!F && (F.phase === "walk" || F.phase === "hotwire" || (F.phase === "script" && (F.script?.hand || F.script?.tap))) });
    // (ci/exit-car: the 🚶‍♀️ WALK button that showed only stopped at a kerb + streets' ✋ BAIL are ONE button now — ./exit.js)
    exitBtn = addExitButton();
});

// ── the service other features call ─────────────────────────────────────
ctx.foot = {
    start,
    /** 🚪 at the wheel: the one way out right now — "out" (stopped / crawling: she gets out) | "bail" (the dive) | null
     *  (not hers to leave: on foot, a passenger, a scripted moment) · use it (→ true when she's on her way out). ./exit.js */
    get exitMode() { return exitMode(); },
    exitCar,
    get exitBraking() { return !!EXIT.braking; },
    /** true from the moment she climbs out until she's behind a wheel again (incl. inside a building / the wedding). */
    get active() { return !!F; },
    get level() { return F ? F.level : (shared.get().footRunsPlayed || 0); },
    get phase() { return F ? F.phase : null; },
    get pos() { return F ? F.pos : null; },
    /** Her walking velocity (world m/s) — null when she isn't on foot. */
    get vel() { return F ? F.vel : null; },
    /** How fast she really goes, for the other players' screens: a script moves her itself, so there it is measured (her friends saw her glide on still legs). */
    get netVel() {
        if (!F || F.phase !== "script" || Math.hypot(F.vel.x, F.vel.z) > 0.3) { if (F) F.nv = null; return F ? F.vel : null; }
        const o = F.lulu.obj.position, n = F.nv || (F.nv = { x: 0, z: 0, px: o.x, pz: o.z, t: ctx.time }), dt = ctx.time - n.t;
        if (dt > 0.08) { const x = (o.x - n.px) / dt, z = (o.z - n.pz) / dt, far = Math.hypot(x, z) > 9; n.x = far ? 0 : x; n.z = far ? 0 : z; n.px = o.x; n.pz = o.z; n.t = ctx.time; }          // (> 9 m/s: put somewhere, not walked)
        return n;
    },
    /** What she's doing, as a small code for the party's friends (remote.js): 0 walk/run · 1 roll · 2 slide · 3 vault
     *  · 4 knocked flat · 5 dance (busk) · 6 wave · 7 busy (hotwire / approach) · 8 sit (sliding into a car) · 9 talk · 10 in the air (a jump)
     *  · 11 sitting on a prop · 12 reach · 13 toss · 14 lean · 15 crouching to stroke (pose() below — what a prop / a room's thing set)
     *  · 16 hands together for the cuffs. (An older game reads 15 / 16 as 14.) */
    get animCode() {
        if (!F) return 0;
        const ph = F.phase;
        if (ph === "knock") return 4;
        if (ph === "arrest" && F.phaseT >= 0.55) return 16;
        if (ph === "getin") return F.getin && F.getin.vault ? 3 : 8;      // (in through the door / over it — ci/cardoors)
        if (ph === "intro" && F.getout) return 8;
        const NP = F.netPose;
        if (NP) { if (ctx.time < NP.until) return NP.code; F.netPose = null; }
        if (ph === "walk" && F.air) return 10;
        if (ph === "hotwire" || ph === "approach") return 7;
        if (ph === "hail") return 6;
        if (ph === "script") {
            if (ctx.ruckus && ctx.ruckus.down) return 4;                       // (💥 somebody knocked her over: flat, on their screens too)
            if (ctx.ruckus && ctx.ruckus.active) return 0;
            if (F.script && F.script.netAnim != null) return F.script.netAnim | 0;          // (a script's own word for it: features/deadsea lies on the water, 4)
            const mv = ctx.moves && ctx.moves.debug && ctx.moves.debug.foot ? ctx.moves.debug.foot() : null;
            if (mv && mv.on) return mv.kind === "roll" ? 1 : mv.kind === "slide" ? 2 : 3;
            // (the pose she is in on her own screen — core/people.js › poseKey: 1 sit · 2 dance · 4 cheer · 8 wave · 16 point · 256 talk. Every script
            //  went out as 8: at the lottery machine, over a dealer's card, walking up to a bench, friends saw her sitting in the air)
            const k = F.lulu && F.lulu.from ? F.lulu.from.key : -1;
            return k < 0 || k & 1 ? 8 : k & 2 ? 5 : k & 4 ? 3 : k & 8 ? 6 : k & 16 ? 7 : k & 256 ? 9 : 0;
        }
        if (F.buskT > 0) return 5;
        if (F.waveT > 0) return 6;
        if (F.peds.some(p => p.talkT > 0)) return 9;
        return 0;
    },
    /** 🌍 A pose the OTHER players see her in (golden rule 11 — friends + everyone near; 0 extra messages, it rides on the
     *  foot code d.f / d.x.f): 11 sit on a prop (held until pose(0) or she gets up) · 12 reach · 13 toss · 14 lean (one-shots:
     *  held `secs`, default 0.8 s, so every update rate catches them — the receivers play `give` / `toss` / `place` once).
     *  opts.prop = the prop's index (0–4095, the caller's own list — the town's benches, a house's couch) → d.f[3], so a sit
     *  snaps to the same seat on every screen (ctx.mp.sitSpot). Her OWN figure is the caller's to pose. → false off foot. */
    pose(code, opts = {}) {
        if (!F) return false;
        code = code | 0;
        if (!code) { F.netPose = null; return true; }
        if (code < 11 || code > 15) return false;
        const prop = Number.isInteger(opts.prop) && opts.prop >= 0 && opts.prop < 4096 ? opts.prop : -1;
        F.netPose = { code, prop, until: code === 11 ? Infinity : ctx.time + (opts.secs > 0 ? Math.min(3, opts.secs) : 0.8) };
        return true;
    },
    /** The prop index of the pose she's in (d.f[3]) or -1. */
    get propCode() { const P = F && F.netPose; return P && ctx.time < P.until && P.prop >= 0 ? P.prop : -1; },
    /** How high her feet are (decimetres) — friends' walker rides up with her (a jump, a bench, a car roof). */
    get heightCode() { const y = !F ? 0 : F.phase === "walk" ? F.y : F.phase === "script" && F.script ? F.script.footY : 0; return Math.max(0, Math.min(120, Math.round((y || 0) * 10))); },   // (a script's footY: features/coach's seat · up to 12 m: a yacht's top deck)
    /** Her look on foot: 0 · 1 the jumpsuit (a jailbreak) · 2 old-lady / 3 old-man disguise. */
    get lookCode() { return !F ? 0 : F.disguise === "prison" ? 1 : F.disguise === "oldLady" ? 2 : F.disguise === "oldMan" ? 3 : 0; },
    /** The car she left on the road while she walks: { x, z, h, key ("lulu" | a ride's model), paint, wrecked, drivable } | null
     *  (heist's car thief; features/shops: her driveway). */
    get parkedCar() {
        const c = F && F.car && F.car.stub;
        if (!c || !ctx.traffic.cars.includes(c)) return null;
        return { x: c.x, z: c.z, h: c.h, key: F.car.key, paint: (F.car.colors && F.car.colors.Paint) || null, wrecked: !!F.car.wrecked, drivable: !!F.car.drivable, handling: F.car.handling || null };
    },
    /** Something that isn't a traffic car hit her (a friend's car in a party): src = { h, speed, who? }. */
    bump(src) {
        if (!F || F.phase === "intro" || F.phase === "knock" || F.phase === "script" || F.phase === "arrest" || ctx.state !== "footRun") return false;
        knockout({ h: src.h || 0, speed: src.speed || 6, ai: true, who: src.who || "" }, src.speed || 6);
        return true;
    },
    /** In the air right now (a jump, stepping off a bench / a car). */
    get airborne() { return !!(F && F.air); },
    /** Her feet's height (m) and the ground under her (a bench 0.55, a car's hood / roof…). */
    get height() { return F ? F.y || 0 : 0; },
    get ground() { return F ? F.ground || 0 : 0; },
    /** She stands on a floor of the place (a step, a deck), not on a thing she climbed · how hard she last landed (0…1). */
    get softFloor() { return !!(F && F.floor); }, get landP() { return F ? F.landP || 0 : 0; },
    /** The yaw "up on the stick" walks toward (the free camera's) — moves' roll uses it too. */
    get frameYaw() { return F ? (F.frameYaw != null ? F.frameYaw : F.h) : null; },
    /** Jump now (features/moves' slide → LONG JUMP passes { long: true, vx, vz }): applied on her next walking frame. */
    jump(opts = {}) { if (!F) return false; F.launch = opts; return true; },
    /** jump.js's tuning + the low-obstacle table (kind → { top, stand }). */
    JUMP, LOW,
    /** Lulu's on-foot Object3D / Person (people.js) while walking. */
    get obj() { return F && F.lulu ? F.lulu.obj : null; },
    get person() { return F ? F.lulu : null; },
    /** The same person by the name the street scenes call her (`ctx.foot.lulu.act("eat")`): it never existed, so she stood still in all of them. */
    get lulu() { return F ? F.lulu : null; },
    /** ★ Cartoon stars over somebody's head for a moment (robbery's BONKs). */
    stars: seeStars,
    /** The borrowed ride she's driving (null in her own car): { kind, vtype, color }. */
    get vehicle() { return shell ? { kind: shell.key, vtype: shell.vtype, color: shell.colors && shell.colors.Paint || null } : null; },
    get borrowed() { return shell ? shell.vtype : null; },
    /** Where her eyes are in it (core/camera.js): undefined = her own car · null = the usual place · [height, forward, look]. */
    get shellEye() { return shell ? shell.eye || null : undefined; },
    /** Her OWN car this run: "ok" (she's in it / fine) | "parked" (left on the road, in one piece) | "wrecked" | "gone" (impounded / left behind). */
    get ownCar() { return ownCar; },
    /** Her own parked car takes ctx.car's current skin (features/shops: picking which car to drive in her driveway). */
    repaintCar() {
        if (!F || !F.car || !F.car.stub || shell || F.car.key !== "lulu") return false;
        const sk = SKINS[ctx.car.skinKey] || SKINS.pink, colors = { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark };
        F.car.colors = colors;
        F.car.stub.obj.traverse(o => {
            if (!o.isMesh || !colors[o.material.name]) return;
            if (!o.userData.footOwn) { o.material = o.material.clone(); o.userData.footOwn = true; }
            o.material.color.set(colors[o.material.name]);
        });
        return true;
    },
    /** The borrowed ride is gone (taken back, towed, kept as evidence): she's back in her own car's shell. */
    dropRide() { const had = !!shell; restoreCar(); return had; },
    /** She goes somewhere WITHOUT the ride she borrowed (a teleport — ./teleport.js): the car stays where it stands as an
     *  ordinary parked car on the street — the one she got out of (left as features/cars' getIn leaves it), or the one
     *  under her (stopped where it is) — and she's back in her own car's shell. → { x, z, h, key, stub } | null. */
    leaveRide() {
        let left = null;
        if (F && F.car && F.car.stub && F.car.key !== "lulu") {
            const c = F.car.stub;
            c.keep = false;
            left = { x: c.x, z: c.z, h: c.h, key: F.car.key, stub: c };
            F.car = null;
        } else if (!F && shell && ctx.car && ctx.traffic) {
            const st = makeCarStub(ctx.car.pos, ctx.car.h, { drivable: true, hazards: false });
            st.stub.keep = false;
            left = { x: st.stub.x, z: st.stub.z, h: st.stub.h, key: st.key, stub: st.stub };
        }
        if (shell) restoreCar();
        if (left) emit("foot:leftRide", { key: left.key, x: left.x, z: left.z });
        return left;
    },
    /** Which way she's facing on foot (yaw; same frame as car.h) — null when she isn't walking. */
    get facing() { return F && F.lulu ? F.lulu.obj.rotation.y : null; },
    /** Who's around her on foot for the garage's pepper spray: [{ pos, kind: "person" | "animal" | "cop", kid, pepper(e) }]. */
    sprayTargets() {
        if (!F || F.phase !== "walk") return [];
        const out = [];
        for (const ped of F.peds) if (!(ped.sprayT > 0)) out.push({ pos: ped.p.obj.position, kind: "person", kid: !!ped.kid, pepper: e => pepperPed(ped, e) });
        for (const a of F.animals) if (!(a.scoot > 0)) out.push({ pos: a.p.obj.position, kind: "animal", pepper: () => pepperAnimal(a) });
        if (F.chase && !F.chase.giveUp && !F.chase.sprayed) out.push({ pos: F.chase.p.obj.position, kind: "cop", pepper: () => { if (F && F.chase) F.chase.sprayed = true; } });
        return out;
    },
    /** The borrowed ride's model (child of ctx.car.tilt), e.g. to repaint it; null in her own car. */
    get shellObj() { return shell ? shell.obj : null; },
    /** Put her behind the wheel of v = { vtype, key, colors, x, z, h, handling?, how } (ends the walk; "playing"). */
    drive(v) { enterCar(v); return true; },
    /** The same, with the hop-in beat (no cut): v as drive() (+ seat: "passenger", or a place in a friend's car, ctx.openworld.seatDoor() — she gets in there),
     *  opts { before(), after() } around the moment she lands in the seat. */
    hopInto(v, opts = {}) { hopIn(v, opts); return true; },
    /** Hand Lulu to another feature for a moment: { update(dt, P, F) → true while running, camera?(dt) → true, abort?(why) }. */
    script(def) {
        if (!F || ctx.state !== "footRun") return false;
        F.script = def; F.phase = "script"; F.phaseT = 0;
        F.scriptAt = ctx.time; if (def.dodge === true) F.dodgeAt = ctx.time;      // (a dodge's start: the cop's lunge reads it — ./lunge.js)
        F.hotwire = null; F.approach = null; F.hail = null;
        hot.classList.add("hidden");
        H.prompt("");
        return true;
    },
    /** A speech bubble over any 3D object while she's on foot (opts.cls: "" | "pink" | "cop" | "drunk"). */
    say(obj, text, sec = 2.2, opts = {}) { return bubble(obj, text, sec, opts); },
    /** A quiet moment (ci/kotel): fn(anchor) → true while no bubble may show over that anchor; clearSay(anchor) takes one down. */
    hushSay(fn) { SAY_HUSH.push(fn); return () => { const i = SAY_HUSH.indexOf(fn); if (i >= 0) SAY_HUSH.splice(i, 1); }; },
    clearSay(anchor) { if (anchor) clearFor(anchor); },

    /** Add an on-foot interactable: { x, z } or pos() → {x, z}; r; label (string | fn); act(); first (urgent: it
     *  wins the ✋ button over other things in reach — a tackle). Returns a remover. */
    addQuiet(fn) { QUIET.push(fn); },
    /** 🎬 A place's own camera while she stands in it: fn(F) → { from: Vector3, look: Vector3, fov?, rate? } | null (ci/jerusalem2). */
    addFrame(fn) { FRAMES.push(fn); },
    /** 🚓 ci/robbery: when the cop's hand is on her — fn(charges, chase) → a promise (see caught()) to play a scene first, or null. */
    onCaught(fn) { if (typeof fn === "function" && !CAUGHT.includes(fn)) CAUGHT.push(fn); },
    /** 🎥 The camera behind her at `at`, as near `yaw` as it can see her from (no tree, no house between): now. */
    faceClear(at, yaw) { const y = clearYaw(F, at, yaw), c = ctx.cam && ctx.cam.free; if (c) c.yaw = y; return y; },
    /** A low ceiling outdoors: fn(x, z) (world) → its height, 0 = none. The camera stays under it while she's under it. → remove(). */
    addLid(fn) { LIDS.push(fn); return () => { const i = LIDS.indexOf(fn); if (i >= 0) LIDS.splice(i, 1); }; },
    /** 🪜 Raised ground she walks up onto: fn(x, z) (world) → metres above the street, 0 = none. → remove(). */
    /** Raised ground at (x, z): its height, 0 = the street. */
    floorAt(x, z) { let h = 0; for (const f of FLOORS) h = Math.max(h, f(x, z) || 0); return h; },
    /** o.stand(x, z, y): the same ground for other feet than hers (jump.js › standAt) — a deck with an edge, one deck over another. */
    addFloor(fn, o = null) { if (o && o.stand) { fn.stand = o.stand; fn.top = !!o.top; } if (fn.top) FLOORS.unshift(fn); else FLOORS.push(fn); return () => { const i = FLOORS.indexOf(fn); if (i >= 0) FLOORS.splice(i, 1); }; },
    standAt,
    /** A script that carries her somewhere (a ship's wheel) says where her pet sits meanwhile: script({ pet: () → { x, y, z, h } }). */
    get petAt() { const s = F && F.phase === "script" && F.script; return s && s.pet ? s.pet() : null; },
    addSpot(spot) { spotList.push(spot); return () => { const i = spotList.indexOf(spot); if (i >= 0) spotList.splice(i, 1); }; },
    /** 🚪 ci/doors: a door spot's reach — `at` ({x, z, ux, uz, nx, nz}) slid toward `p` (default: her) within the doorway
     *  strip (o = { w, inn, out }, see DOOR). A spot with `door: true` (or door: o) and a pos() that returns the town's
     *  spot WITH its axes gets this for free. → {x, z} */
    doorReach(at, o = null, p = null) { return doorReach(at, o, p || (F && F.pos)); },
    /** All registered ✋ spots (read-only — the doors test walks a probe across each door). */
    spots: () => spotList.slice(),
    /** 🏈 ci/roll: she rolled / slid INTO someone — the nearest ✋ TACKLE spot (a running pickpocket, porch pirate,
     *  robber…) whose person is within r m of (x, z) is tackled, exactly as its ✋ would. → true when one was. No allocation. */
    rollInto(x, z, r = 1.4) {
        let best = null, bd = r;
        for (const sp of spotList) {
            if (sp.short !== "TACKLE" || typeof sp.act !== "function") continue;
            let at = null;
            try { at = sp.pos ? sp.pos() : sp; } catch (e) { at = null; }
            if (!at || at.x == null) continue;
            const d = Math.hypot(at.x - x, at.z - z);
            if (d < bd) { bd = d; best = sp; }
        }
        if (!best) return false;
        try { best.act(); } catch (e) { console.error("[foot] roll tackle", e); return false; }
        return true;
    },
    /** ci/doors: did she just WALK into a doorway (rather than press ✋)? The interiors engine then swaps with no fade. */
    get walkingIn() { return !!F && ctx.time - (F.walkInT != null ? F.walkInT : -9) < 0.5; },
    /** ci/doors: she's walking OUT of a room's door — the resume puts her on the pavement still walking. */
    stepOut() { if (F) F.stepOut = true; },
    /** Another feature's parked car she can hotwire (a town's kerbside cars): pc = { vtype ("car"…), key (the shell's model),
     *  colors, obj (its Object3D — the owner adds / removes it), x, z, h, circles, r, ext: { taken(pc) when she drives off in it,
     *  drop(pc) when her walk ends } } — never pruned by distance (the owner takes it back with the remover). → remover | null */
    addParked(pc) {
        if (!F || !pc || !pc.obj) return null;
        pc.ext = pc.ext || {};
        Object.assign(pc, { busted: false, lemon: pc.lemon || null, side: pc.side || 1, s: pc.s != null ? pc.s : F.s, d: pc.d || 0 });
        F.parked.push(pc);
        const f = F;
        return () => { const i = f.parked.indexOf(pc); if (i >= 0) f.parked.splice(i, 1); };
    },
    /** Bump into Avigail right now ("wedding" | "busy" | "join"; default: the 2D odds). */
    meetAvigail(outcome) {
        if (!F) return false;
        if (!F.walker && outcome !== "wedding") { if (!spawnAvigail({ s: F.s + 1.5, d: F.d + 0.6 })) return false; }
        meetAvigail(outcome);
        return true;
    },
    end(why = "end") { if (F) end(why); },
    /** The cop on foot (when she's WANTED): is one chasing her? · drop it (he gives up and walks off) · start one from {x, z}. */
    get chasing() { return !!(F && F.chase && !F.chase.giveUp); },
    /** The cop on foot after her (his figure, world space) — friends' screens draw him too (features/crime/show.js) — or null. */
    get chaser() { return F && F.chase && F.chase.p && F.chase.p.obj ? F.chase.p.obj : null; },
    dropChase() { if (F && F.chase && !F.chase.giveUp) { F.chase.giveUp = 2.5; F.chaseCool = 10; return true; } return false; },
    startChase(from, opts = {}) { const ch = F && !F.chase && startFootChase(from); if (ch && opts.charges) ch.charges = opts.charges.slice(); return !!ch; },
    /** Walk into another feature's interior from your own ✋ spot (features/homes' houses): like a door — the interior's
     *  exit() resumes the walk at `door` ({ s, d, side } road coords; the caller may move her after). */
    handoff(id, door) {
        if (!F || ctx.state !== "footRun" || !(ctx.interiors && ctx.interiors[id])) return false;
        F.script = null; F.phase = "walk";
        handoffInterior(id, door);
        return true;
    },
    /** 💍 Avigail's wedding NOW (on foot, in footRun): features/family's hall — opts { hall, paid(caught) → bool }. */
    wedding(opts = {}) { if (!F || ctx.state !== "footRun") return false; goWedding(opts); return true; },
    /** The soft edges + nudges (bounds.js): { EDGE, NUDGE, state, zone, visuals, debug } */
    bounds: B.api,
    /** Test / debug knobs: { avigail, er, hail, hotwire, wreck } (tip: gone — talking pays no coins) */
    force: {},
    /** The odds a knock-out on foot becomes an ER trip right now (0 in a town). */
    erChance: () => erChance(),
    /** A speech bubble over anyone while she's on foot (foot's own bubbles — banter's only show while driving). */
    bubble: (anchor, text, secs = 2.4, opts = {}) => bubble(anchor, text, secs, opts),
    debug: {
        get F() { return F; }, swapLulu: () => F && swapLulu(),
        spawnParked: o => F && spawnParked(o), spawnPed: o => F && spawnPed(o), spawnAnimal: o => F && spawnAnimal(o),
        spawnAvigail: o => F && spawnAvigail(o), spawnBooth: o => F && spawnBooth(o), startChase: o => F && startFootChase(o),
        interactables: () => F && interactables(), doorAhead: () => F && doorAhead(), crowdNear: () => F && crowdNear(), spots: () => spotList, nextDoorAt, weddingState, allDoors,
        wedding: (o) => { if (!F) return false; goWedding(o); return true; },
        /** Would the walking camera's lens at (x, z) be inside something solid (a town block front, the family house)? — tests. */
        camSolid: (x, z) => clipCam.solidAt(x, z),
        /** Hop into her own car (as ✋ GET IN would) — tests. */
        getIn: () => { if (!F || !F.car || !F.car.drivable || !F.car.stub) return false; doInteract({ kind: "own", ent: F.car.stub }); return true; },
    },
};
