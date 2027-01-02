// features/fivemin/lap.js — THE SAME HAND, AND NOTHING COMES OF IT. Every scene helps whoever does nothing: after a while Lulu walks by herself, the car goes, the door is knocked at. But any hand at all set that clock back, so whoever kept a thumb on the
// stick against a wall, a foot on the brake, or tapped on where a ✋ had been, stood there for good. Here, before a scene sees what the hands do: one and the same hand for LAP.patience seconds, while nothing in the picture moves, nobody says anything new
// → from then on it counts as a hand in her lap, and the scene does what it does for somebody whose hands are there. The moment that hand is lifted (LAP.lift), or does anything else, or another scene begins, it's hers again.
// A press on a ✋ that's really there always counts. Not in 5.7 (hold.js): there doing nothing is letting go.
import { ctx, hook } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as talk from "./talk.js";
import * as ASK from "./choice.js";
import { thumbs } from "./thumbs.js";
import { S } from "./state.js";
/** patience: seconds · lift: so long nothing is touched, and the hand is gone (taps come one after the other), thumb: the same for a stick, which is either held or it isn't · other: how far a stick has to move to be another hand (from a stick that only drifts: less) · apart: seconds since the last press, and the next one isn't the same tapping any more · place: how far apart two taps are in the same place (px) · ground: how far the lens moves before the picture counts as another one (m) */
export const LAP = { patience: 12, lift: 1, thumb: 0.3, other: 0.5, ground: 2.5, apart: 3, place: 50 };
const WAY = /^([lw]w[a-z]|aw(slow|not|[a-z]+3$))/, N = { t: 0, up: 0, hand: null, off: false, at: [], log: 0, beat: "", said: new Set(), v: 0, last: 9, free: 3, held: 0, was: false }, KEYS = ["moveX", "moveY", "steer", "throttle", "brake"];
/** Is her hand in her lap, whatever it does? (Then there's nothing more to wait for.) */
export const given = () => N.off || lent > 0, state = () => N;
/** For so many seconds the car is the scene's, whatever the hands do (free.js: it has just been let go of something). */
let lent = 0; export const rest = sec => { lent = sec; };
/** A scene says so while the hand gets somewhere where the lens doesn't move and nobody says anything: a bulb that turns, a pane that gets clean. v: how far it is; so much more (by) is something. Nothing: every time. */
export const works = (v, by = 0.01) => { if (v == null || Math.abs(v - N.v) > by) { N.v = v ?? N.v; N.t = 0; } };
/** Has she been tapping on the picture all along, wherever? here: always in the same place. (A tap on nothing is no press, so `given` knows nothing of it.) */
const row = { from: 0, last: -1e9, here: 0, x: 0, y: 0 }; addEventListener("pointerdown", e => {
    const t = performance.now(), far = Math.hypot(e.clientX - row.x, e.clientY - row.y) > LAP.place; if (t - row.last > LAP.apart * 1000) row.from = row.here = t; if (far) row.here = t; if (far || row.here === t) { row.x = e.clientX; row.y = e.clientY; } row.last = t;
}, true);
export const hammering = (here = false) => performance.now() - row.last < LAP.apart * 1000 && row.last - (here ? row.here : row.from) > LAP.patience * 1000;
const clear = () => { N.t = 0; N.hand = null; N.off = false; }, there = e => !!e && e.checkVisibility() && getComputedStyle(e).opacity > 0.3;
const asked = () => ASK.asking() || there(document.querySelector("#hud .prompt")) || [...document.querySelectorAll("#touchExtra button")].some(there);
/** Something new: a line that hasn't been said in this scene, or the picture is somewhere else. */
function news() {
    let y = false; if (S.beat !== N.beat) { N.beat = S.beat; N.said.clear(); y = true; } if (talk.log.length < N.log) N.log = 0; while (N.log < talk.log.length) { const l = talk.log[N.log++]; if (!N.said.has(l)) { N.said.add(l); if (!WAY.test(l)) y = true; }          // (which way she should have gone, wayword.js: that's no sign that she gets anywhere)
        }
    if (y) N.at.length = 0; if (ctx.state === "playing" && ctx.car && (ctx.car.vF < -0.5 || input.brake > 0.2)) return y;          // (a foot on the brake, or backwards: the road may go by then too, but nobody has ever got anywhere that way)
    const c = (ctx.view && ctx.view.camera || ctx.camera).position, l = N.at[N.at.length - 1]; if (l && l.distanceTo(c) < LAP.ground) return y;
    // (somewhere the lens hasn't been yet in this scene: whoever walks round and round in a room gets nowhere. A road may well come round again)
    if (ctx.state === "playing" && ctx.car && ctx.car.speed > 3 || N.at.every(q => q.distanceTo(c) > LAP.ground)) y = true; if (y) { N.at.push(c.clone()); if (N.at.length > 300) N.at.shift(); } return y;
}
hook("input", (dt, P) => {
    if (ctx.paused) return void clear(); if (lent > 0) { lent -= dt; if (S.beat && ctx.state === "playing") for (const k of KEYS) input[k] = 0; else lent = 0; } if (!S.beat || ctx.state === "smHold" || ctx.state === "smBetween" || ctx.state !== "playing" && !/^sm|^athome$/.test(ctx.state)) return void clear();
    const v = KEYS.map(k => input[k] || 0), press = P.interact || P.confirm || input.interactHeld, stick = v.some(q => Math.abs(q) > 0.2);
    if (stick || press) N.up = 0; else if ((N.up += dt) > (N.thumb ? LAP.thumb : LAP.lift)) clear();
    if (stick) N.held = N.was ? N.held + dt : 0; N.was = stick; if (stick || press) N.thumb = N.held > LAP.lift && v.slice(0, 3).some(q => Math.abs(q) > 0.2);          // (a finger that taps where the stick is pushes it a little each time)
    const tap = P.interact || P.confirm; N.last += dt; if (tap) { if (N.last > LAP.apart) clear(); N.last = 0; }          // (a press out of the blue is something else, also with a thumb still on the stick, or a stick that drifts)
    if (stick) { if (N.hand && Math.hypot(...v.map((q, i) => q - N.hand[i])) > Math.min(LAP.other, 0.15 + 0.5 * Math.hypot(...N.hand))) clear(); N.hand = N.hand || v; }
    const free = (thumbs.stick === "off" ? 0 : 1) + (thumbs.pedals ? 2 : 0); if (free & ~N.free) clear(); N.free = free;          // (whoever held on all through a film, and now it's her turn: that's no hand that leads nowhere)
    const beat = N.beat; if (news()) { if (N.beat !== beat) N.off = false; N.t = 0; } else if (N.up < LAP.lift && (!talk.speaking() || WAY.test(talk.log[talk.log.length - 1])) && (N.t += dt) > LAP.patience) N.off = true;
    if (!N.off) return; for (const k of KEYS) input[k] = 0; if (press && !asked()) { P.interact = P.confirm = false; input.interactHeld = false; }
});
