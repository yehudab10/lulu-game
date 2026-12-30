// features/fivemin/east.js — 5.2 EAST 15TH (state "smEast"; chapter 5, docs/next/five/trail.md). The names of its questions and deeds begin with ea….
// The street of 1.2 (dish.js), at half past four in the morning. In chapter 1 eight coins lay along this kerb, and a ninth on Bubbe's step: here they get there, in the same places.
// Lulu pushes, Mirel goes along the kerb and looks at the doors. The eighth, clank, and they're at Bubbe's. Mirel takes the ninth herself. Lulu holds the cart (it rolls); she can whisper, ring it, kick it. Mirel's hand goes up to the door, and stays there, and comes down.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as D from "./dish.js";
import * as stage from "./stage.js";
import { fetchHome } from "./ears.js";
import { Rail } from "./drrail.js";
import { Push, PUSH } from "./push.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { promptAt } from "./night.js";
import { Gold } from "./sheet.js";
import { slippers } from "./slippers.js";
import { HIGH, ringing } from "./coinnotes.js";
import { film } from "./uptown.js";
import { Eye, Clock, ease, wrap, tau } from "./trailkit.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, PI = Math.PI, _v = new THREE.Vector3();
/** The set's metres (dish.js). lane: where the cart goes · from, stops: the first eight lie from 12 on, 5.4 apart; it jams in front of her house · step: where the ninth lies, and how high; there: she stands at it · door: she stands at that · way: from the one to the other, over the grass and up on the porch (high)
 *  roll: how fast the cart gets away, and how far at most · up: how long her hand stays there (s) */
export const EA = { lane: -1.15, from: 6.6, stops: 51.6, step: [-3.72, 0.40, 53.02], there: [-3.55, 52.38], door: [-9.52, 52.82], way: [[-4.4, 51.5], [-6.0, 50.9], [-7.4, 51.3], [-9.5, 52.0]], high: 0.36, porch: -6.55, turn: 1.8, roll: [0.34, 1.35], up: 8 };
let N = null; export const now = () => N;
export const need = () => { fetchHome(); return Promise.all([D.need(), FOLK.ready("lulu", "mirel"), X.load("write"), X.load("push"), cartReady()]); };
export function enter() {
    HUD.prompt(""); const S = D.makePlace({ again: true, home: true, night: true, lamp: 0, blind: 1 }), sc = S.set.scene, L = FOLK.lulu(), M = FOLK.mirel(), cart = makeCart({ turn: EA.turn }), root = new THREE.Group(); sc.add(root); S.update(0, 0, 50); S.snd.stop(); S.set.scene.traverse(o => { if (o.name === "StillUp") o.visible = false; }); S.set.hemi.intensity = 1.9; S.set.sun.intensity = 0.75; S.car.visible = false;
    const gold = new Gold(400, (u, v, o) => o.set(u, Math.hypot(u - EA.step[0], v - EA.step[2]) < 0.3 ? EA.step[1] : 0.012, v)); gold.U.uSize.value = 0.42; root.add(gold.obj); M.wear({ coat: true, bag: true }); const glow = new THREE.PointLight("#ffb54a", 5, 5.5, 1.6), moon = new THREE.PointLight("#9db8ff", 0, 6, 1.4); glow.position.set(0, 1.35, 0.1); cart.obj.add(glow); moon.position.set(-10.9, 2.2, 50.6); sc.add(moon);
    N = { S, L, M, cart, gold, root, moon, V: X.mouth(), shoes: slippers(L), clock: new Clock(), t: 0, phase: "push", rolls: 0, rv: 0, deeds: 0, cy: 0 }; N.push = new Push({ L, M, cart, gold, root, rail: new Rail([[EA.lane, EA.from - 1.4], [EA.lane, 30], [EA.lane, 58]]), s: 1.4, room: [1.5, 0.45], turn: EA.turn, side: -0.85, W: (x, z) => [x, z], her: 1.62 }); N.push.goal = EA.stops - EA.from + 1.4;
    N.push.on = (w, a) => { if (w === "clank") { N.push.stuck = true; N.stops = true; } }; const f = (dt, cam) => N.push.look(dt, cam); N.eye = Object.assign(new Eye(SHOTS, () => ({ x: 0, z: 0, h: 0 }), (x, z) => [x, z]), { fn: f }); A.setMusic(null); setState("smEast");
}
registerState("smEast", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); const n = N; N = null; n.clock.off = true; film(false); n.V.stop(0.6); n.push.dispose(); if (n.gold.dispose) n.gold.dispose(); if (n.held) n.held.removeFromParent(); for (const k in n.shoes) n.shoes[k].traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const p of [n.L, n.M]) { p.hand = p.hand2 = null; p.obj.removeFromParent(); if (p.own) p.own.dispose(); } n.S.dispose(); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "smEast", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.asks) });

// ── pictures: t upright, w sideways ──
export const SHOTS = {
    both: { t: [[2.0, 1.58, 53.3], [-1.70, 0.93, 51.22], 60], w: [[1.5, 1.42, 53.3], [-1.75, 1.10, 51.2], 39] },
    ninth: { t: [[-0.10, 1.62, 53.55], [-1.95, 0.90, 51.75], 44], w: [[0.05, 1.50, 53.6], [-1.80, 1.00, 51.75], 36] },
    step: { t: [[-2.55, 1.50, 55.00], [-3.50, 0.80, 52.45], 50], w: [[-2.45, 1.40, 54.75], [-3.36, 0.86, 52.45], 40] },
    walk: { t: [[4.4, 2.5, 43.2], [-2.5, 1.15, 50.2], 66], w: [[1.6, 2.0, 45.6], [-4.9, 1.15, 51.9], 44] },
    hand: { t: [[-11.55, 1.52, 51.95], [-9.62, 1.22, 52.95], 46], w: [[-11.70, 1.45, 52.00], [-9.75, 1.28, 52.95], 36], to: { t: [[-11.25, 1.50, 52.12], [-9.62, 1.25, 52.95], 44], w: [[-11.45, 1.44, 52.12], [-9.75, 1.30, 52.95], 34] }, sec: 9 },
    her: { t: [[-2.52, 1.46, 49.80], [-2.38, 1.03, 52.0], 39], w: [[-2.62, 1.42, 49.95], [-2.12, 1.10, 52.0], 34] },
    lulu: { t: [[-0.55, 1.66, 53.75], [-1.16, 1.10, 50.65], 38], w: [[-0.45, 1.58, 53.6], [-1.32, 1.23, 50.65], 33] },
    looks: { t: [[0.15, 1.55, 56.3], [-2.92, 0.76, 52.45], 56], w: [[-0.3, 1.40, 55.6], [-3.05, 0.80, 52.5], 38] },
};
const shot = (n, sec = 0) => N.eye.aim(n, sec), coin = (m, vol) => N.V.play("coin", { ...ringing(m), vol });
/** Mirel goes there by herself: { way: [[x, z], …], v, to: [x, z] she looks at then } */
const goes = (way, to, v = 1.25) => new Promise(res => { N.go = { way: way.slice(), to, v, res }; });
function hers(dt, talks, m) {
    const M = N.M, o = M.obj, g = N.go; let v = 0; if (N.mx == null) { N.mx = m.x; N.mz = m.z; N.mh = m.h; } if (g) { const w = g.way[0]; if (w) { const dx = w[0] - N.mx, dz = w[1] - N.mz, d = Math.hypot(dx, dz), s = Math.min(d, g.v * dt); if (d > 1e-3) { N.mx += dx / d * s; N.mz += dz / d * s; N.mh += wrap(Math.atan2(dx, dz) - N.mh) * tau(dt, 7); } if (d < 0.05) g.way.shift(); v = g.v; } else { const e = wrap(Math.atan2(g.to[0] - N.mx, g.to[1] - N.mz) - N.mh); N.mh += e * tau(dt, 7); if (Math.abs(e) < 0.1) { N.go = null; g.res(); } } }
    const y = N.mx < EA.porch ? EA.high : N.mx < -3.0 ? 0.12 : 0.02; N.my = N.my == null ? y : N.my + (y - N.my) * tau(dt, 9); if ((v > 0) !== N.walks) { N.walks = v > 0; if (N.walks) M.pose("walk", 0.25); else if (!N.pose) M.pose("stand", 0.3); } o.position.set(N.mx, N.my, N.mz); o.rotation.set(0, N.mh, 0); m.x = N.mx; m.z = N.mz; m.h = N.mh; if (N.reach) M.hand = { ...N.reach, w: 1, left: false, g: 0.7 }; else M.hand = null; M.update(dt, { walk: v, talk: talks === "mirel" });
}
const pose = (p, t = 0.35) => { N.pose = p !== "stand"; N.M.pose(p, t); };
/** The ninth, between two fingers. */
function held() { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.011, 18), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.45 })); q.rotation.set(1.4, 0, 0.2); q.position.set(0, -0.055, 0.03); N.M.socket("handR").add(q); return q; }

export const COND = { eaat: () => !!N && (N.stops || N.push.s > (N.nextAt || 0)), eaclank: () => !!N && !!N.stops && !!N.push.jam && N.push.jam.t > 0.9 };
export const ACT = {
    eanext: m => { if (N) N.nextAt = N.push.s + m; }, eashot: (n, sec = 0) => { if (N) shot(n, sec); }, eafeel: (who, m) => { if (N) N[who === "lulu" ? "L" : "M"].feel(m); },
    /** Out of the cart, over her sleeve. */
    eaninth: async () => { const n = N; film(true); N.push.away = hers; shot("ninth", 0.7); await goes([[-1.98, 51.75]], [-1.2, 51.6]); if (N !== n) return; pose("point", 0.3); N.reach = { x: -1.32, y: 0.98, z: 51.72 }; await N.clock.wait(0.55); if (N !== n) return; N.held = held(); coin(HIGH(8), 0.5); N.cart.jolt(0.12, 0); N.reach = null; pose("polish", 0.35); await N.clock.wait(1.5); if (N !== n) return; N.M.look(N.L.B.head); await N.clock.wait(0.2); },
    /** She puts it down, gets up again, goes to the door. And the cart would like to go, too. */
    eadoor: async () => {
        const n = N, w = s => N.clock.wait(s); film(false); N.M.look(null); pose("stand"); N.phase = "hold"; const a = goes([[-2.6, 52.15], EA.there], [EA.step[0], EA.step[2] + 0.3]); await w(0.7); if (N !== n) return; shot("step"); await a; if (N !== n) return; pose("bow", 0.7); N.reach = { x: EA.step[0] + 0.05, y: EA.step[1] + 0.08, z: EA.step[2] - 0.05 }; await w(0.85); if (N !== n) return; if (N.held) { N.held.removeFromParent(); N.held = null; } N.gold.add(EA.step[0], EA.step[2]); coin(HIGH(8), 0.75); coin(HIGH(8) - 12, 0.25); N.reach = null; await w(0.35); if (N !== n) return; pose("stand", 0.6); await w(0.9); if (N !== n) return;
        const b = goes([...EA.way, EA.door], [EA.door[0], 60], 1.35); shot("walk"); await b; if (N !== n) return; N.phase = "up"; N.upAt = N.t; N.moon.intensity = 0; shot("hand"); await w(0.5); if (N !== n) return; pose("knock", 0.9); N.up = true;
        await N.clock.until(() => N.t - N.upAt > EA.up || N.deeds > 2 && N.t - N.deedAt > 1.8); if (N !== n) return; pose("stand", 1.3); N.up = false; await w(1.6); if (N !== n) return; N.phase = "hold"; shot("walk"); await goes([[-9.5, 52.0], [-7.4, 51.3], [-5.2, 51.0], [-3.0, 51.7], [-2.42, 52.02]], [-1.15, 50.6], 1.75); if (N !== n) return; N.phase = "talk"; film(true); shot("her"); N.M.look(N.L.B.head); N.L.look(N.M.B.head); await w(0.3);
    },
    /** She looks at the step. Then her foot. */
    eakick: async () => { const n = N; shot("looks", 0.8); N.L.look(null); N.M.look(new THREE.Vector3(...EA.step)); await N.clock.wait(2.1); if (N !== n) return; N.M.look(null); shot("both"); await goes([[-1.86, 51.0]], [-1.15, 51.35], 1.3); if (N !== n) return; N.push.stuck = false; N.push.away = null; N.push.mi.new = false; N.push.missed = true; N.push.kick("mirel"); N.phase = "push"; await N.clock.wait(0.55); if (N === n) { film(false); N.eye.follow((dt, cam) => N.push.look(dt, cam), 0.9); } },
    eaout: () => stage.fade(1, 1.0),
};
export const SETS = { east: { need, enter } }, PLACES = {};
export const BEATS = [{ id: "east", cut: true, from: { set: "east", mirel: "none" }, steps: [
    ["do", "eanext", 6], ["until", "eaat"], "newdoor", ["do", "eanext", 6], ["until", "eaat"], "thatradio", ["do", "eanext", 5], ["until", "eaat"], "everybodysdoor", 0.2, "knowthedoors", ["until", "eaclank"], ["do", "eaninth"], "holdthecart", ["do", "eadoor"], "everalight", 0.3,
    ["do", "eashot", "lulu"], "wasinthere", ["do", "eashot", "her"], "shecantell", 0.3, ["do", "eashot", "both"], "shekeepsthem", ["do", "eashot", "her"], "whatdrawer", ["do", "eashot", "lulu"], "inthehall", ["do", "eakick"], 2.6, ["do", "eaout"] ] }];

// ── every picture ──
const pressed = () => { const p = !!(input.pressed.interact || input.pressed.confirm); if (p) input.pressed.interact = input.pressed.confirm = false; return p; };
/** While she's at the door: a whisper, a ring, a foot. Nothing lights up in there. */
function deed() { const i = N.deeds++; N.deedAt = N.t; N.L.act && 0; if (i === 0) { N.L.feel("worried"); void talk.say("goon", 0.05); } else if (i % 2) { N.cart.hop(0.5); for (let k = 0; k < 7; k++) N.V.play("coin", { ...ringing(HIGH(4 + k * 3 % 7)), vol: 0.16, late: 0.02 + k * 0.05 }); rumble(0.2, 0.3, 60); } else { N.L.pose("wr_kick", 0.1); N.push.lean = null; N.cart.jolt(0.35, 0.2); N.V.play("kick", { vol: 0.55, rate: 1.9 }); rumble(0.4, 0.5, 70); N.clock.after(0.4, () => N.L.pose("wr_lean", 0.3)); } }
/** It rolls, and a hand holds it. */
function rolling(dt, tap) {
    const P = N.push, on = N.phase === "hold" || N.phase === "up", mv = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; if (!on) { N.sees = false; if (N.rolls > 0) { const w = N.rolls; N.rolls = Math.max(0, w - dt * 2.5); P.z += N.rolls - w; N.cart.tick(0, 0, 0); } return; } if (tap || mv) { if (N.rv > 0.06) { rumble(0.1, 0.25, 40); N.V.play("pulley", { rate: 1.3, vol: 0.10, hz: 3000 }); } N.rv = N.rolls > 0.05 ? -0.35 : 0; N.keep = N.t + 1.1; } if (N.t > (N.keep || 0)) N.rv = Math.min(EA.roll[0], Math.max(0, N.rv) + 0.16 * dt); else if (N.rolls <= 0) N.rv = Math.max(0, N.rv);
    const was = N.rolls; N.rolls = cl(N.rolls + N.rv * dt, 0, EA.roll[1]); P.z += N.rolls - was; N.cart.tick(0, 0, 0); if (Math.floor(N.rolls / 0.42) > Math.floor(was / 0.42)) N.V.play("pulley", { take: 1 + Math.floor(N.t) % 3, rate: 1.75, vol: 0.2, hz: 5200 }); N.sees = N.rv > 0.05 && N.rolls > 0.06;
}
function tick(dt) {
    N.t += dt; const n = N, says = talk.speaking(); thumbs.pedals(false); N.clock.tick(dt); if (N !== n) return; const tap = N.phase !== "push" && pressed(); if (N.phase === "up" && N.up && tap && N.t - (N.deedAt || 0) > 0.6) deed(); rolling(dt, tap); N.gold.tick(dt); N.push.tick(dt, { talk: says, mine: N.phase === "push" }); N.V.to("night-out", 1, { tc: 0.3 }); N.V.tick();
    if (N.phase === "push" && !N.push.away) { const z = N.push.z + 4, q = _v.set(-6.5, 1.3, z); if (N.t > (N.look || 0)) { N.look = N.t + 3.4; N.M.look(Math.sin(N.t * 1.7) > -0.4 ? q.clone() : null); } } const near = N.phase === "talk", m = near ? 1.5 : N.phase === "up" || N.phase === "hold" && N.mx < -5 ? 2.6 : 0; if (near && !N.close) { N.close = true; N.moon.position.set(-2.95, 1.30, 50.2); N.moon.color.set("#e6dcff"); /* (by the cart: a little light on her face from the front) */ } N.moon.intensity += (m - N.moon.intensity) * tau(dt, 2);
    let sees = false; if (N.sees && N.phase === "hold") { const h = _v.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld).project(N.S.set.camera); sees = h.z < 1 && Math.abs(h.x) < 0.92 && Math.abs(h.y) < 0.92; } /* (a hand for the cart only in a picture that has the cart in it) */ N.asks = N.push.near || !ctx.paused && (sees || N.up); if (!ctx.paused && !N.push.near) { if (sees || N.up) { _v.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); if (N.up) _v.set(EA.door[0], 0.95, EA.door[1]); promptAt(glyph("interact"), _v, N.S.set.camera, 26); N.asked = true; } else if (N.asked) { N.asked = false; HUD.prompt(""); } }
    const cam = N.S.set.camera; N.eye.look(dt, cam);
}
