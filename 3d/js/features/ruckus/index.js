// features/ruckus — 💥 RUCKUS (roadmap 90, ci/ruckus): slapstick cartoon fighting. She can start something with (nearly) anybody, with
// whatever is in her hand, and the world answers. Plan + the lines that hold: 3d/docs/next/ci-ruckus.md; how it's built (add a weapon /
// a person's answer): ARCHITECTURE › Ruckus.
//   data.js the rows · people.js who can be in it, who never is, where nothing starts · body.js what the engine moves · moves.js the
//   motion · engine.js hits, answers, somebody who hits back · hands.js her button + what happens to her · fx.js / sound.js
//   ctx.ruckus { on, owns, active, strike(p, opts), never, debug }
import * as THREE from "three";
import { ctx, on, hook, addActor, addMenuItem, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addTouchButton, input } from "../../input.js";
import { footCrime } from "../crime/common.js";
import { STUFF, THINGS, FOOD, ID, SWITCH, TUNE, WEAPONS, NATURES, ONLOOKERS, COURT, weaponOf } from "./data.js";
import { animals, onAnimal, tell, MODES, impact, solid, ACT, ON, tick, clear, hitPed, join, fighting, FIGHT, HER, actorOf } from "./engine.js";
import { addGuest, guest, guests } from "./guests.js";
import { R, bonk, tickHands, guardPose, owns, lit, dukes, lower, aim, inHand, emptyHands, walking, takes, pepper, refuse } from "./hands.js";
import { never, offers, natureOf, quietPlaces, placeSays, childNear, FORCE, peds } from "./people.js";
import { birdsOut, starsOut } from "./fx.js";
import { played } from "./sound.js";
import { crowdSay } from "../homes/crowd.js";
import { onFace, FF, foodOut, tickFood, clearFood, foodStep, startFight, feed, stop as stopFood, throwIt } from "./food.js";
import { pieSpot, LIST as STUFFED, tickThings, resetThings, clearThings, smash, keeper, setTab, thingNear } from "./things.js";
import { BR, brawlRoom, brawlTick, startBrawl, endBrawl } from "./brawl.js";
import { G as GYMS, gymDoor, enter as enterGym, GYM_DEF, DOORS, ladder, nextFoe, BAG_ } from "./gym.js";
import { M as BOUT, startBout, endBout, boutTick } from "./ring.js";
import { FOES } from "./ringdata.js";
import { CM, tickComes, come, options as comesOptions } from "./comes.js";
import { TY, TR, FI, PI, tickToys, clearToys, fishelSpot, ropeSpot, canLay, lay, put, drop, deal, price, onTop, stealOdds, ropeAt } from "./toys.js";
import { PL, palSpot, tickPals, clearPals, fightOn, ask as askPal, yes as yesPal, stop as stopPal, able as palAble, friend as palNear } from "./pals.js";
import { makeProp } from "../houseitems/props.js";

const Q = new URLSearchParams(location.search);
export const S = store(ID, { v: 1, mode: "full", hits: 0, mem: {} });
const wanted = () => (Q.get("ruckus") === "0" ? false : Q.get("ruckus") === "1" ? true : SWITCH.on);
/** Is it here, now? (never in Dina's mode; a party: step 5) */
export const live = () => wanted() && ctx.enabled(ID) && !!ctx.G && ctx.G.mode !== "dina" && !!(ctx.town && ctx.town.active) && !(ctx.region && ctx.region.abroad) && !(ctx.party && ctx.party.active);
R.live = () => live() || fightOn();          // (in a group the street is left alone: only a friend who said yes)
BR.live = () => wanted() && ctx.enabled(ID) && !!ctx.G && ctx.G.mode !== "dina" && S.mode !== "gentle" && !(ctx.party && ctx.party.active);
BR.tell = tell;
GYMS.S = S; GYMS.live = () => wanted() && ctx.enabled(ID) && !(ctx.G && ctx.G.mode === "dina") && !(ctx.party && ctx.party.active);
BOUT.gentle = () => S.mode === "gentle";
if (wanted()) gymDoor();
PL.S = S; PL.R = R; PL.wanted = () => wanted() && ctx.enabled(ID);
TY.S = S; TY.live = live; TY.refuse = refuse;
R.gentle = () => S.mode === "gentle";          // (⚙️ Fighting: gentle = shoves + pillows, nobody flies)

MODES.food = foodStep;
CM.S = S;
setTab(CM.tab = { get: () => S.tab | 0, add(n) { S.tab = Math.min(400, (S.tab | 0) + Math.round(n)); saveSoon(); }, clear() { S.tab = 0; saveSoon(); } });          // (what she owes the avenue: a cost, never a coin to her)
let actorOn = false;
function actor() {
    if (actorOn || !wanted() || !ctx.enabled(ID)) return;
    actorOn = true;
    addActor({ foot: true, update(dt) { if (ACT.length || R.idle < 2 || birdsOut() || starsOut()) { tick(dt); R.idle = ACT.length || birdsOut() || starsOut() ? 0 : (R.idle || 0) + 1; } if (ctx.foot && ctx.foot.active) { tickHands(dt); guardPose(dt); } if (foodOut()) tickFood(dt); if (PL.M || PL.inc || PL.out) tickPals(dt); if (live()) { tickThings(dt); tickToys(dt); tickComes(dt); } return true; }, dispose() { actorOn = false; clear(); clearFood(); clearThings(); clearToys(); clearPals(); R.mode = ""; R.tum = null; R.body = null; R.dukes = 0; } });
}
on("foot:start", actor); on("run:start", () => { clear(); clearFood(); clearToys(); resetThings(); actor(); }); on("town:shared", () => { clear(); clearFood(); });
on("town:leave", () => { clearFood(); clearToys(); resetThings(); });
on("boot", () => { if (wanted() && ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(pieSpot); ctx.foot.addSpot(fishelSpot); ctx.foot.addSpot(ropeSpot); ctx.foot.addSpot(palSpot); } try { if (wanted() && ctx.law && ctx.law.addCharge) ctx.law.addCharge(Object.assign({}, COURT, { name: "ASSAULT WITH A HOUSEHOLD ITEM" })); } catch (e) { /* no law */ } });

// ── the world hears about it ─────────────────────────────────────────────
ON.push((ev, d) => {
    if (ev === "eyed" && d.p && !d.p.stunt) crowdSay(d.p, d.line, 1.6, "nice", true);
    if (ev === "broke" && (d.how === "hit" || d.how === "food")) { try { footCrime("ruckus", STUFF[d.what].charge, { x: d.x, z: d.z }); } catch (e) { /* no crime */ } }
    if (ev === "bill" && d.ran) { try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:ran", { trusted: -1 }, [], "trade"); } catch (e) { /* no react */ } }
    if (ev === "foodfight" && d.what === "start" && !d.theirs) { try { footCrime("ruckus", "INCITING A FOOD FIGHT", { x: d.x, z: d.z }); } catch (e) { /* no crime */ } }
    if (ev !== "hit") return;
    S.hits++; saveSoon();
    if (d.defence || d.unseen) return;                                                     // (they were already in it: nobody writes that down)
    try { footCrime("ruckus", d.W.charge, { x: d.x, z: d.z }); } catch (e) { /* no crime */ }
    // the block remembers who started it — once per person a while, never a farm for anything
    const now = Date.now(); if (now - (S.mem.deed || 0) < 90e3) return; S.mem.deed = now;
    try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:" + (d.power >= 0.45 ? "hit" : "shove"), d.power >= 0.45 ? { feared: 1, trusted: -1, wild: 1 } : { wild: 1 }, [], "street"); } catch (e) { /* no react */ }
});

// ── the picture: while a big one plays out and she stands still, the camera takes one step aside (never a cut, she stays in it), to the side
//    where no parked car stands in the way; walking, looking round or somebody hitting back ends it ──
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
/** Eased here, from wherever the lens is and looks NOW (the camera's own easing starts from the last shot's aim, minutes and streets ago: one frame of a parked car). */
const GP = new THREE.Vector3(), GL = new THREE.Vector3(), GF = { from: GP, look: GL, rate: 9999 }; let gT = -9;
function glide(rate = 3) {
    const t = ctx.time, c = ctx.camera, dt = t - gT; if (dt > 0.3 || dt < 0) { GP.copy(c.position); c.getWorldDirection(GL).multiplyScalar(Math.max(3, _look.distanceTo(c.position))).add(c.position); gT = t; }
    const k = Math.min(1, Math.max(0, Math.min(dt, 0.1)) * rate); gT = t; GP.lerp(_from, k); GL.lerp(_look, Math.min(1, k * 1.5)); return GF;
}
let frameP = null, frameT0 = 0, side = 0;
// (not on LOW — it shows more street, ~10 ms a frame there; not for something thrown from across the road; not in a food fight)
const step = d => !(ctx.gfx && ctx.gfx.tier === "low") && !FF.on && ctx.foot && ctx.foot.pos && Math.hypot(d.x - ctx.foot.pos.x, d.z - ctx.foot.pos.z) < (d.W && d.W.launch ? 5.1 : 3.2);
ON.push((ev, d) => { if (ev === "hit" && d.power >= 0.45 && step(d)) { frameP = d.p; frameT0 = ctx.time; side = 0; long = false; } });
// (a launcher's landing across the road, at her size on a phone, is a dot: the picture goes over to have a look, and comes back)
let long = false;
ON.push((ev, d) => { if (ev === "hit" && d.W.launch && d.power >= 0.45 && !(ctx.gfx && ctx.gfx.tier === "low") && ctx.foot && ctx.foot.pos && Math.hypot(d.x - ctx.foot.pos.x, d.z - ctx.foot.pos.z) > 5) { frameP = d.p; frameT0 = ctx.time; long = true; const x = d.x - ctx.foot.pos.x, z = d.z - ctx.foot.pos.z, l = Math.hypot(x, z); LD.x = x / l; LD.z = z / l; } });
const LD = { x: 0, z: 1 };
/** 🎹 from across the sidewalk, till they're back in shape. */
function pianoShot(F) {
    const o = PI.o; if (!o || !(PI.ph === "fall" || (PI.downT && ctx.time - PI.downT < 3.2)) || !live() || input.lookDrag || Math.hypot(input.moveX, input.moveY) > 0.2 || (ctx.gfx && ctx.gfx.tier === "low") || Math.hypot(F.pos.x - o.x, F.pos.z - o.z) > 6) return null;
    const up = innerHeight > innerWidth, b = up ? 5.6 : 4.6; _from.set(o.x + o.n.x * b - o.u.x * 1.5, up ? 3 : 2.5, o.z + o.n.z * b - o.u.z * 1.5); if (ctx.foot.debug.camSolid(_from.x, _from.z)) return null; _look.set(o.x + o.u.x * 0.5, 1.5, o.z + o.u.z * 0.5); return glide();
}
/** Can a lens there see the spot (h m up)? */
const sees = (x, z, h = 0.7) => { for (let q = 0.12; q < 0.96; q += 0.12) if (solid(_from.x + (x - _from.x) * q, _from.z + (z - _from.z) * q, _from.y + (h - _from.y) * q)) return false; return true; };
on("boot", () => {
    if (wanted() && ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(F => {
        if (!frameP) return pianoShot(F);
        const a = frameP.stunt && actorOf(frameP);
        if (!a || FF.on || ctx.time - frameT0 > 4.2 || !live() || input.lookDrag || Math.hypot(input.moveX, input.moveY) > 0.2 || a.mode === "fight" || a.mode === "home" || a.mode === "leave") { frameP = null; return null; }
        const S = a.b.S, x = F.pos.x, z = F.pos.z, up = innerHeight > innerWidth; let dx = S.x - x, dz = S.z - z;
        if (long) { const b = up ? 6 : 4.6; if (ctx.time - frameT0 > 3) { frameP = null; return null; } _from.set(S.x - LD.x * b + LD.z * 1.3, 3.1, S.z - LD.z * b - LD.x * 1.3); if (ctx.foot.debug.camSolid(_from.x, _from.z) || solid(_from.x, _from.z, 3.1)) { frameP = null; return null; } _look.set(S.x, 0.9 + Math.max(0, S.y) * 0.4, S.z); return glide(); }
        const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const put = s => { const b = up ? 4.4 : 3.4, w = up ? 1.7 : 2.4; _from.set(x - dx * b + dz * w * s, up ? 2.7 : 2.3, z - dz * b - dx * w * s); };
        const ok = s => { put(s); return !ctx.foot.debug.camSolid(_from.x, _from.z) && !solid(_from.x, _from.z, _from.y) && sees(S.x + dx, S.z + dz) && sees(x, z, 1); };
        if (!side) { const c = ctx.camera.position, near = (c.x - x) * dz - (c.z - z) * dx >= 0 ? 1 : -1; side = ok(near) ? near : ok(-near) ? -near : 9; }
        if (side === 9) { frameP = null; return null; }                      // (no better place: her own camera stays as it is)
        put(side); _look.set(x + dx * l * 0.5, 1.05 + Math.max(0, S.y) * 0.35, z + dz * l * 0.5); return glide();
    });
});
const _p = new THREE.Vector3();
/** (a thing: picked the way their own screen picks it, so the SAME one breaks here)
 *  Another player's hit, seen here: their swing, the word, and whoever stands there in OUR street goes flying (in a shared town that's the same
 *  person). No law, no memory, no answer to HER; a child near them → only the swing. Their settings are theirs: nobody of ours is ever hit by it. */
function playOther(person, kind) {
    if (!live() || !person || !person.obj) return false;
    const [, wid, b] = kind.split(":"), W = WEAPONS[wid], big = b === "1"; if (!W || !W.charge) return false;
    person.obj.getWorldPosition(_p); const e = person.obj.matrixWorld.elements, h = Math.atan2(e[8], e[10]);          // (which way they face in the world: a ghost's group does the turning)
    try { person.act(W.how === "swing" ? "swing" : W.how === "swat" ? "swat" : W.throws ? "toss" : W.jet ? "spray" : "give"); } catch (e) { /* a body without gestures */ }
    const t = childNear(_p.x, _p.z) ? null : offers(_p.x, _p.z, W.far || 2.8).map(o => o.p).find(p => (p.x - _p.x) * Math.sin(h) + (p.z - _p.z) * Math.cos(h) > -0.4);
    S.seen = (S.seen | 0) + 1;
    if (t && ACT.length < 8 && W.throws) throwIt(wid, { x: _p.x + Math.sin(h) * 0.5, y: 1.5, z: _p.z + Math.cos(h) * 0.5 }, { x: t.x, y: 1.5, z: t.z }, () => { const a = feed(t, wid, big ? 0.6 : 0.2, { x: _p.x, z: _p.z }, true); if (a && !W.launch) startFight(a, true); return !!a; });
    else if (t && ACT.length < 8) hitPed(t, W, big ? 0.75 : 0.2, { x: _p.x, z: _p.z }, true);
    else { const n = !W.far && thingNear(_p, Math.sin(h), Math.cos(h), 2.3, wid !== "hands"), o = n && n.o; if (o) return smash(o, "other", W, 0.6); }
    if (!t || ACT.length >= 8) impact(_p.x + Math.sin(h), 1.25, _p.z + Math.cos(h), W, big ? 0.6 : 0.2, big);
    return true;
}

// ── the button (its own only when her hands are empty: with a thing in hand it IS the 🎒 button) ──
const GLOVE = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M12 25c-3-9 3-17 13-17 9 0 15 6 14 14-.6 5-3 7-4 11H17c-1-3-4-5-5-8z" fill="#E53935" stroke="#4A1512" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 21c-5-1-8 3-6 7s7 5 11 3c3-2 2-6-1-7" fill="#EF5350" stroke="#4A1512" stroke-width="2.6" stroke-linejoin="round"/><path d="M19 14c3-2 8-2 11 0" stroke="#FFCDD2" stroke-width="2.6" stroke-linecap="round" fill="none"/><rect x="15" y="33" width="21" height="8" rx="3" fill="#FFF8E1" stroke="#4A1512" stroke-width="2.6"/></svg>`;
css("ruckus", `#tx_rk_hit svg { display: block; margin: 0 auto -3px; } #tx_rk_hit.up { background: rgba(255, 193, 7, .92); color: #3E2723; }`);
const btn = addTouchButton({ id: "rk_hit", emoji: GLOVE, label: "FISTS", action: "item", visible: () => live() && walking2() && emptyHands() && lit() && (R.dukes > 0 || pepper() <= 0) });          // (with pepper in her pocket the 🌶️ button is there already: tap = spray, hold = this)
addTouchButton({ id: "rk_in", emoji: GLOVE, label: "JUMP IN", action: "item", visible: () => !!BR.near && ctx.state === "interior" && !ctx.dialogOpen });          // (🌪️ the bar brawl)
const walking2 = () => walking() || R.mode !== "";
hook("hud", () => { if (!btn || !live()) return; const up = R.dukes > 0; if (btn._up !== up) { btn._up = up; btn.classList.toggle("up", up); btn.querySelector("small").textContent = up ? "HIT" : "FISTS"; } });

addMenuItem("settings", {
    id: "ruckus", order: 64, visible: () => wanted(),
    label: () => `🥊 Fighting <b>${S.mode === "gentle" ? "GENTLE" : "FULL"}</b>`,
    action: () => { S.mode = S.mode === "gentle" ? "full" : "gentle"; saveSoon(); },
});

// (🤝 hers alone: off till she says so, on her own device; step 5)
addMenuItem("settings", { id: "ruckuspals", order: 65, visible: () => wanted(), label: () => `🤝 Fighting with friends <b>${S.pals ? "IF WE BOTH SAY YES" : "OFF"}</b>`, action: () => { S.pals = !S.pals; if (!S.pals) clearPals(); saveSoon(); } });

ctx.ruckus = {
    get on() { return live(); },
    /** features/houseitems asks before it uses the thing in her hand: this press is a fight's. */
    get owns() { return owns(); },
    /** features/garage asks: empty-handed beside somebody, a press waits for a tap (spray) or a hold (this). */
    get takes() { return takes(); },
    /** she's been knocked over (foot's animCode: friends see her flat) */
    get down() { return !!R.tum; },
    playOther,
    /** features/houseitems: one press at a crook / a cop with a thing in hand → a real hit (false = its own BONK) */
    bonk,
    /** interiors/bar.js: the brawl */
    brawl: { room: brawlRoom, tick: brawlTick, start: startBrawl, end: endBrawl, BR },
    /** 🥊 Pincus's Gym (gym.js, ring.js) */
    gym: { enter: enterGym, def: GYM_DEF, doors: DOORS, bout: BOUT, start: startBout, end: endBout, tick: boutTick, FOES, ladder, next: nextFoe, bag: BAG_ },
    /** Another feature's crook: guests.js */
    addGuest, guest,
    /** 🍌 features/houseitems: the thing in her hand goes on the sidewalk (toys.js) */
    canLay, lay,
    get active() { return ACT.length > 0 || R.mode !== ""; },
    never, get fighting() { return fighting(); },
    /** a fresh copy of a thing (the keeper's broom) */
    prop: id => makeProp(id),
    debug: { pals: { PL, ask: askPal, yes: yesPal, stop: stopPal, able: palAble, near: palNear, spot: palSpot }, toys: { TY, TR, FI, PI, put, drop, deal, price, onTop, stealOdds, ropeAt, clearToys }, CM, come, comesOptions, animals, onAnimal, goo: (p, w) => onFace(p, () => p, w, 20), FF, FOOD, STUFF, THINGS, things: STUFFED, smash, keeper, startFight, feed, stopFood, guests, never, R, ACT, S, TUNE, WEAPONS, NATURES, ONLOOKERS, FIGHT, HER, FORCE, offers, natureOf, quietPlaces, placeSays, childNear, peds, hitPed, join, actorOf, aim, inHand, dukes, lower, clear, birdsOut, played, ON, weaponOf, input },
};
