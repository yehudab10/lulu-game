// features/story/toysegypt/handnight.js — THE SAME HOLE, THAT NIGHT, gray (3d/docs/story/script/1-fun.md): the brick is pushed out from the other side, and Paser's hand lies in it, open. Hold: her hand goes in to his, and they meet inside the wall (Pesachim 7:12): his never comes out on this side. He doesn't grab.
// Nothing to win, nothing to get wrong, not a word, not a label. Let go, and he holds on a moment longer. Never taken, it lies there open for a while, and goes back. Hold long enough, and he falls asleep, and one sees that it's sleep: a sigh, his fingers once as in a dream, and his mother's hand that tucks his in and takes it along.
import { kit } from "../toys/kit.js";
import { HOLE, makeWall, makeFingers, makeArm } from "./wall.js";
export function makeNight({ wait = 11, sleep = 13 } = {}) {
    const S = { mode: "brick", t: 0, brick: 0, h: -1, k: 0, his: 0, held: 0, asleep: 0, slept: 0, gone: 0, big: -1, tuck: 0, touched: false }, E = [], to = (v, w, r) => v + Math.max(-r, Math.min(r, w - v)), mode = k => { S.mode = k; S.t = 0; };
    return Object.assign(S, {
        /** in: { down } → "scrape" · "comes" · "holds" (his fingers close round hers) · "asleep" · "dreams" · "lets go" · "back" · "mother" · "end" */
        step(dt, { down = false } = {}) {
            E.length = 0; S.t += dt; const m = S.mode; if (m === "brick") { if (S.t > 1 && S.t - dt <= 1 || S.t > 2.3 && S.t - dt <= 2.3) E.push("scrape"); S.brick = to(S.brick, S.t > 2.3 ? 1 : S.t > 1 ? 0.4 : 0, dt * 0.7); if (S.t > 4) { mode("open"); E.push("comes"); } return E; }
            if (m === "open") { S.h = to(S.h, 1, dt * (S.h > 0.2 ? 0.45 : 0.9)); S.gone = S.k ? 0 : S.gone + dt; }
            const can = S.h > 0.75 && (m === "open"); S.k = to(S.k, can && down ? 1 : 0, dt * 2.2); if (S.k > 0.95) { S.touched = true; S.held += dt; } if (S.held > sleep) { if (!S.asleep) E.push("asleep"); S.asleep = Math.min(1, S.asleep + dt * 0.35); S.slept += dt; if (S.slept > 4 && S.slept - dt <= 4) E.push("dreams"); }
            const w = S.k > 0.9 && S.held > 0.5 ? 1 - S.asleep * 0.75 : S.his > 0 && S.k > 0.02 ? S.his : S.lag > 0 ? S.his : 0; if (S.k > 0.9) S.lag = 0.9; else S.lag = Math.max(0, (S.lag || 0) - dt); if (w && !S.his) E.push("holds"); S.his = to(S.his, w, dt * 1.6);
            if (m === "open") { if (S.slept > 6.5 && (!down || S.held > sleep + 11)) { mode("mother"); E.push("mother"); } else if (S.touched && S.gone > 3.2) { mode("back"); E.push("back"); } else if (!S.touched && S.t > wait + 2.5) { mode("back"); E.push("back"); } }
            if (m === "back") { if (S.t > 0.8) S.h = to(S.h, -1, dt * 0.5); if (S.t > 5.2) { mode("over"); E.push("end"); } }
            // he's asleep with his hand on this side. Somebody comes, sees it, waits a little, and takes it home
            if (m === "mother") { S.big = S.t < 5.6 ? to(S.big, 0.35, dt * 0.6) : to(S.big, -1.4, dt * 0.3); S.tuck = Math.max(0, Math.min(1, (S.t - 3) / 1.6)); if (S.t > 5.6) S.h = to(S.h, -0.9, dt * 0.3); if (S.t > 11.5) { mode("over"); E.push("end"); } } return E;
        },
    });
}
export async function playHandNight(G, b, X) {
    const { THREE } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), root = new THREE.Group(); G.piece.root.add(root); const K = kit(G, X, root); G.playing(false); /* (no game now: nothing on the glass) */ const W = makeWall(G, K, root, { glow: "#8d6a48", spill: 0.10 }), [x0, y0, z0] = HOLE, cl = v => Math.max(0, Math.min(1, v)), ease = v => (v = cl(v)) * v * (3 - 2 * v);
    const her = G.her.p, noa = K.p("hadas"), mine = makeFingers(K, { size: 1.12, left: true }), his = makeFingers(K, { skin: "#a87a52", size: 0.98 }), hers = makeFingers(K, { skin: "#b98a62", size: 1.3, burn: true }), arm = makeArm(K, 0.029, his.m), big = makeArm(K, 0.042, hers.m), S = G.toy = makeNight({}); her.free = true; let dream = 0, t = 0, near = 0; K.who("hadas").pose("lie"); noa.look(null); K.say = () => false;
    await G.until(dt => {
        t += dt; K.step(dt); for (const e of S.step(dt, { down: X.hold.down })) { if (e === "scrape") X.sound.one("scratch", 0.45); else if (e === "comes") X.sound.one("cloth-move", 0.15); else if (e === "holds") X.sound.one("cloth-move", 0.12); else if (e === "asleep") { X.sound.one("breath", 0.35); her.face("grin", 5); } else if (e === "dreams") { dream = 0.001; X.sound.one("cloth-move", 0.08); } else if (e === "mother") X.sound.one("cloth-cloak", 0.2); else if (e === "end") return true; }
        const br = ease(S.brick), k = ease(S.k), breath = Math.sin(t * 1.25); W.light(0.75 * S.brick - 0.35 * cl(S.h + 0.4) - 0.3 * cl(S.big + 1)); W.eye(0, t); W.brick.position.set(x0 - 0.0 - br * 0.24, y0 - (br > 0.55 ? ease((br - 0.55) / 0.45) * (y0 - 0.083) : 0), z0 + br * 0.20); W.brick.rotation.set(0, br * 0.5, 0);
        // she, awake; she turns to it, and the hand goes down into his
        K.seat("her", -0.47 - k * 0.02, -4.06, 326); her.body.position.y = 0; Object.assign(her.now, { hip: 0.14, side: -0.08 - k * 0.12, lean: 0.10 + breath * 0.012 + k * 0.05, footL: [-0.05, 0.03, 0.36], footR: [-0.05, 0.03, 0.42], handL: [0.12, -0.22, 0.24] }); const nap = S.asleep * Math.sin(t * 1.5), hx = x0 + 0.40 - 0.185 * S.h, hy = y0 - HOLE_LOW + breath * 0.002 + nap * 0.004, w = V(-0.44, 0.34, -3.78).lerp(V(x0 + 0.005, hy + 0.066, z0 - 0.02), k); her.world.R = w; her.poles.R = [-0.8, -0.4, 0.5]; mine.aim(w, V(-0.35 - 0.3 * k, -0.35, 0.8 - 0.8 * k).add(V(1.55 * k, 0, 0)), V(0.1, -1, 0)); mine.set(0.62 - 0.30 * k, 0, dt);
        // his: palm up, open; it shuts slowly, a little after hers; asleep it goes slack
        his.g.visible = arm.o.visible = S.h > -0.9; const p = V(hx, hy, z0 + 0.005); his.aim(p, V(-1, -0.02 - S.asleep * 0.03, 0.06), V(0, 1, 0)); if (dream) { dream += dt; if (dream > 0.9) dream = 0; } const tw = dream ? Math.sin(dream / 0.9 * Math.PI) * Math.abs(Math.sin(dream * 11)) * 0.38 : 0; his.set(0.86 - S.his * 0.5 - S.tuck * 0.55 - tw + (S.k < 0.1 && S.h > 0.9 ? Math.sin(t * 0.9) * 0.03 : 0), 0.1, dt * (dream ? 1 : 0.3)); arm.lay(V(x0 + 0.62, y0 - 0.02, z0), p);
        const bo = S.big > -0.95; hers.g.visible = big.o.visible = bo; if (bo) { const q = V(x0 + 0.33 - 0.22 * S.big + (hx - x0 - 0.215) * 0, y0 + 0.052 + nap * 0.004, z0 - 0.005); hers.aim(q, V(-1, -0.3, 0.05), V(0, -1, 0)); hers.set(S.t > 3 ? 0.8 - S.tuck * 0.4 : 0.8, 0.1, dt * 0.3); big.lay(V(x0 + 0.65, y0 + 0.08, z0), q); }
        K.seat("hadas", -2.0, -3.12, 280); noa.look(null); noa.face("shut", 1); if (S.asleep || S.mode === "back" || S.mode === "over") her.look(x0 - 0.35, y0, z0 + 0.3); else her.look(x0 - 0.25, y0 + (S.brick ? 0 : 0.35), z0 + 0.35); if (S.mode === "brick" && S.t > 1 && S.t < 2) her.face("oh", 0.6); 
        near += ((S.k > 0.5 || S.asleep ? 1 : 0) - near) * Math.min(1, dt * 0.35); const q = ease(near); K.cam(K.up() ? { from: [-1.92 + q * 0.34, 0.88 - q * 0.10, -2.78 - q * 0.12], at: [-0.25, 0.62 - q * 0.05, -3.84 + q * 0.03], fov: 47 } : { from: [-1.7, 0.95, -2.55], at: [-0.35, 0.52, -3.8], fov: 38 });
        return S.mode === "over";
    });
    X.facts.hand_night = Math.round(S.held); her.poles.R = null; noa.face("plain", 0); W.away(); K.end(); her.pose("floor"); G.toy = null;
}
const HOLE_LOW = 0.055;
