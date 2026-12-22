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
import { ID, SWITCH, TUNE, WEAPONS, NATURES, ONLOOKERS, COURT, weaponOf } from "./data.js";
import { impact, solid, ACT, ON, tick, clear, hitPed, join, fighting, FIGHT, HER, actorOf } from "./engine.js";
import { R, tickHands, guardPose, owns, lit, dukes, lower, aim, inHand, emptyHands, walking, takes, pepper } from "./hands.js";
import { never, offers, natureOf, quietPlaces, placeSays, childNear, FORCE, peds } from "./people.js";
import { birdsOut, starsOut } from "./fx.js";
import { played } from "./sound.js";
import { crowdSay } from "../homes/crowd.js";

const Q = new URLSearchParams(location.search);
export const S = store(ID, { v: 1, mode: "full", hits: 0, mem: {} });
const wanted = () => (Q.get("ruckus") === "0" ? false : Q.get("ruckus") === "1" ? true : SWITCH.on);
/** Is it here, now? (never in Dina's mode; a party: step 5) */
export const live = () => wanted() && ctx.enabled(ID) && !!ctx.G && ctx.G.mode !== "dina" && !!(ctx.town && ctx.town.active) && !(ctx.region && ctx.region.abroad) && !(ctx.party && ctx.party.active);
R.live = live;
R.gentle = () => S.mode === "gentle";          // (⚙️ Fighting: gentle = shoves + pillows, nobody flies)

let actorOn = false;
function actor() {
    if (actorOn || !wanted() || !ctx.enabled(ID)) return;
    actorOn = true;
    addActor({ foot: true, update(dt) { if (ACT.length || R.idle < 2 || birdsOut() || starsOut()) { tick(dt); R.idle = ACT.length || birdsOut() || starsOut() ? 0 : (R.idle || 0) + 1; } if (ctx.foot && ctx.foot.active) { tickHands(dt); guardPose(dt); } return true; }, dispose() { actorOn = false; clear(); R.mode = ""; R.tum = null; R.body = null; R.dukes = 0; } });
}
on("foot:start", actor); on("run:start", () => { clear(); actor(); }); on("town:shared", () => clear());
on("boot", () => { try { if (wanted() && ctx.law && ctx.law.addCharge) ctx.law.addCharge(Object.assign({}, COURT, { name: "ASSAULT WITH A HOUSEHOLD ITEM" })); } catch (e) { /* no law */ } });

// ── the world hears about it ─────────────────────────────────────────────
ON.push((ev, d) => {
    if (ev === "eyed" && d.p && !d.p.stunt) crowdSay(d.p, d.line, 1.6, "nice", true);
    if (ev !== "hit") return;
    S.hits++; saveSoon();
    if (d.defence) return;                                                     // (they were already in it: nobody writes that down)
    try { footCrime("ruckus", d.W.charge, { x: d.x, z: d.z }); } catch (e) { /* no crime */ }
    // the block remembers who started it — once per person a while, never a farm for anything
    const now = Date.now(); if (now - (S.mem.deed || 0) < 90e3) return; S.mem.deed = now;
    try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:" + (d.power >= 0.45 ? "hit" : "shove"), d.power >= 0.45 ? { feared: 1, trusted: -1, wild: 1 } : { wild: 1 }, [], "street"); } catch (e) { /* no react */ }
});

// ── the picture: while a big one plays out and she stands still, the camera takes one step aside (never a cut, she stays in it), to the side
//    where no parked car stands in the way; walking, looking round or somebody hitting back ends it ──
const _from = new THREE.Vector3(), _look = new THREE.Vector3(), FR = { from: _from, look: _look, rate: 2.6 };
let frameP = null, frameT0 = 0, side = 0;
ON.push((ev, d) => { if (ev === "hit" && d.power >= 0.45) { frameP = d.p; frameT0 = ctx.time; side = 0; } });
/** Can a lens there see the spot (h m up)? */
const sees = (x, z, h = 0.7) => { for (let q = 0.12; q < 0.96; q += 0.12) if (solid(_from.x + (x - _from.x) * q, _from.z + (z - _from.z) * q, _from.y + (h - _from.y) * q)) return false; return true; };
on("boot", () => {
    if (wanted() && ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(F => {
        if (!frameP) return null;
        const a = frameP.stunt && actorOf(frameP);
        if (!a || ctx.time - frameT0 > 4.2 || !live() || input.lookDrag || Math.hypot(input.moveX, input.moveY) > 0.2 || a.mode === "fight" || a.mode === "home" || a.mode === "leave") { frameP = null; return null; }
        const S = a.b.S, x = F.pos.x, z = F.pos.z, up = innerHeight > innerWidth; let dx = S.x - x, dz = S.z - z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const put = s => { const b = up ? 4.4 : 3.4, w = up ? 1.7 : 2.4; _from.set(x - dx * b + dz * w * s, up ? 2.7 : 2.3, z - dz * b - dx * w * s); };
        const ok = s => { put(s); return !ctx.foot.debug.camSolid(_from.x, _from.z) && !solid(_from.x, _from.z, _from.y) && sees(S.x + dx, S.z + dz) && sees(x, z, 1); };
        if (!side) { const c = ctx.camera.position, near = (c.x - x) * dz - (c.z - z) * dx >= 0 ? 1 : -1; side = ok(near) ? near : ok(-near) ? -near : 9; }
        if (side === 9) { frameP = null; return null; }                      // (no better place: her own camera stays as it is)
        put(side); _look.set(x + dx * l * 0.5, 1.05 + Math.max(0, S.y) * 0.35, z + dz * l * 0.5); return FR;
    });
});
const _p = new THREE.Vector3();
/** Another player's hit, seen here: their swing, the word, and whoever stands there in OUR street goes flying (in a shared town that's the same
 *  person). No law, no memory, no answer to HER; a child near them → only the swing. Their settings are theirs: nobody of ours is ever hit by it. */
function playOther(person, kind) {
    if (!live() || !person || !person.obj) return false;
    const [, wid, b] = kind.split(":"), W = WEAPONS[wid], big = b === "1"; if (!W || wid === "handbag") return false;
    person.obj.getWorldPosition(_p); const e = person.obj.matrixWorld.elements, h = Math.atan2(e[8], e[10]);          // (which way they face in the world: a ghost's group does the turning)
    try { person.act(W.how === "swing" ? "swing" : W.how === "swat" ? "swat" : "give"); } catch (e) { /* a body without gestures */ }
    const t = childNear(_p.x, _p.z) ? null : offers(_p.x, _p.z, 2.8).map(o => o.p).find(p => (p.x - _p.x) * Math.sin(h) + (p.z - _p.z) * Math.cos(h) > -0.4);
    S.seen = (S.seen | 0) + 1;
    if (t && ACT.length < 8) hitPed(t, W, big ? 0.75 : 0.2, { x: _p.x, z: _p.z }, true);
    else impact(_p.x + Math.sin(h), 1.25, _p.z + Math.cos(h), W, big ? 0.6 : 0.2, big);
    return true;
}

// ── the button (its own only when her hands are empty: with a thing in hand it IS the 🎒 button) ──
const GLOVE = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M12 25c-3-9 3-17 13-17 9 0 15 6 14 14-.6 5-3 7-4 11H17c-1-3-4-5-5-8z" fill="#E53935" stroke="#4A1512" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 21c-5-1-8 3-6 7s7 5 11 3c3-2 2-6-1-7" fill="#EF5350" stroke="#4A1512" stroke-width="2.6" stroke-linejoin="round"/><path d="M19 14c3-2 8-2 11 0" stroke="#FFCDD2" stroke-width="2.6" stroke-linecap="round" fill="none"/><rect x="15" y="33" width="21" height="8" rx="3" fill="#FFF8E1" stroke="#4A1512" stroke-width="2.6"/></svg>`;
css("ruckus", `#tx_rk_hit svg { display: block; margin: 0 auto -3px; } #tx_rk_hit.up { background: rgba(255, 193, 7, .92); color: #3E2723; }`);
const btn = addTouchButton({ id: "rk_hit", emoji: GLOVE, label: "FISTS", action: "item", visible: () => live() && walking2() && emptyHands() && lit() && (R.dukes > 0 || pepper() <= 0) });          // (with pepper in her pocket the 🌶️ button is there already: tap = spray, hold = this)
const walking2 = () => walking() || R.mode !== "";
hook("hud", () => { if (!btn || !live()) return; const up = R.dukes > 0; if (btn._up !== up) { btn._up = up; btn.classList.toggle("up", up); btn.querySelector("small").textContent = up ? "HIT" : "FISTS"; } });

addMenuItem("settings", {
    id: "ruckus", order: 64, visible: () => wanted(),
    label: () => `🥊 Fighting <b>${S.mode === "gentle" ? "GENTLE" : "FULL"}</b>`,
    action: () => { S.mode = S.mode === "gentle" ? "full" : "gentle"; saveSoon(); },
});

ctx.ruckus = {
    get on() { return live(); },
    /** features/houseitems asks before it uses the thing in her hand: this press is a fight's. */
    get owns() { return owns(); },
    /** features/garage asks: empty-handed beside somebody, a press waits for a tap (spray) or a hold (this). */
    get takes() { return takes(); },
    /** she's been knocked over (foot's animCode: friends see her flat) */
    get down() { return !!R.tum; },
    playOther,
    get active() { return ACT.length > 0 || R.mode !== ""; },
    never, get fighting() { return fighting(); },
    debug: { never, R, ACT, S, TUNE, WEAPONS, NATURES, ONLOOKERS, FIGHT, HER, FORCE, offers, natureOf, quietPlaces, placeSays, childNear, peds, hitPed, join, actorOf, aim, inHand, dukes, lower, clear, birdsOut, played, ON, weaponOf, input },
};
