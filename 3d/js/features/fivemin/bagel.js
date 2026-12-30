// features/fivemin/bagel.js — "IS THIS LAKEWOOD?" (chapter 6.3, after the ring; on sealine.js, with bagelset.js): the World's Largest Bagel comes out of the dark, slow as a ship, a man with an umbrella in its hole; a hundred cars brake, one after the other; Tuvia walks round it once, scratches his head and hooks it on, as he would anything else.
// To do: ✋ brake; ✋ go on. Whoever does nothing: she brakes by herself, and drives on when the road is free.
import * as THREE from "three";
import { opens, need as all, when, wait, cut, says, hand, place, panOf, far, headOf, rumble, fade, FOLK, X, LINE, cl, lerp, ease, tau, wrap, sea } from "./sealine.js";
import * as talk from "./talk.js";
import { WHOSE } from "./ringcars.js";
import { RING } from "./waterpath.js";
import { bagel as makeBagel, crumbs, rings, BAGEL } from "./bagelset.js";
const V = THREE.Vector3, PI = Math.PI, _a = new V(), _b = new V();
/** z: where it comes to lie · halt: how far before it she stands (m) · from: how far to the left it comes from, over how many seconds, and when · turn: how long it takes to go round once · by itself: how near she drives to it before she brakes, how long till she goes on */
export const BGL = { z: -108, halt: 17, from: 50, secs: 9.2, at: 0.8, turn: 5.2, brakes: 13, goes: 5 };
/** Tuvia: how far to the left of the road he drives, z from the bagel · from one to the next: the truck, then the four */
const WAY = z => lerp(-5.0, -8.6, ease((26 - z) / 20)) + 2.0 * ease((2 - z) / 9) - 34 * ease((-26 - z) / 70), GAPS = [0, 7.6, 13.4, 19.2, 25.0], HALT = 34.6;

const SHOT = {
    dark: { rel: "car", t: [[0.7, 3.5, -7.6], [-1.9, 2.4, 14], 58], w: [[1.2, 2.9, -7.2], [-1.6, 2.1, 14], 44], go: { secs: 4.5, late: 1.8, t: [[0.9, 3.0, -7.6], [-3.8, 4.4, 14], 60], w: [[1.6, 2.5, -7.0], [-3.0, 3.0, 14], 46] } },
    wave: { rel: "at", t: [[4.0, 13.5, 88], [1.6, 0.0, 34], 44], w: [[3.0, 9.5, 86], [1.2, 1.2, 26], 32], drift: [0, 0, -0.35] },
    turns: { rel: "at", t: [[1.3, 4.9, 27.2], [0.0, 4.6, 0], 62], w: [[2.6, 2.7, 26], [-0.4, 5.6, 0], 40], drift: [0, 0, -0.18] },
    man: { rel: "at", t: [[-1.0, 3.35, 8.2], [0.08, 3.62, 1], 25], w: [[-1.2, 3.35, 7.8], [0.05, 3.72, 1], 20], drift: [0.03, 0, -0.06] },
    lulu: { rel: "car", t: [[-1.62, 1.66, 3.15], [-0.34, 1.24, -0.6], 31], w: [[-1.70, 1.55, 3.0], [-0.05, 1.28, -0.6], 24], sun: [-0.3, 0.8, -1, 1.15, "#ffe6c4"] },
    comes: { rel: "at", t: [[-1.5, 1.15, 13.4], [-5.3, 1.5, 40], 50], w: [[-1.5, 1.05, 13.4], [-5.0, 1.5, 40], 36], go: { secs: 2.2, late: 2.1, t: [[-1.5, 1.45, 13.4], [-8.4, 1.6, 5], 56], w: [[-1.5, 1.2, 13.4], [-8.6, 1.5, 6], 42] } },
    round: { rel: "at", t: [[0.6, 5.2, 27], [0, 3.4, 0], 62], w: [[1.5, 3.4, 24], [0, 4.6, 0], 44] },
    scratch: { rel: "at", t: [[-1.25, 1.0, 2.0], [-1.05, 1.50, 4.3], 48], w: [[-1.45, 1.0, 1.9], [-0.75, 1.42, 4.3], 36], sun: [0.6, 0.6, -1, 0.9, "#dfe6ff"] },
    both: { rel: "at", t: [[-2.7, 1.45, 9.0], [-0.55, 2.75, 1.6], 40], w: [[-3.9, 1.5, 8.4], [-0.2, 2.75, 1.4], 31] },
    hooks: { rel: "at", t: [[-5.2, 1.25, 4.6], [-2.5, 0.95, 1.7], 36], w: [[-5.0, 1.15, 4.7], [-2.3, 1.05, 1.7], 28] },
    off: { rel: "car", t: [[1.0, 4.9, -9.6], [-0.9, 3.0, 14], 60], w: [[1.6, 3.4, -8.8], [-1.6, 3.4, 14], 44], go: { secs: 3.5, late: 2.0, t: [[1.0, 4.7, -9.6], [-3.0, 3.0, 16], 58], w: [[1.6, 3.2, -8.8], [-3.6, 3.2, 16], 42] } },
    bye: { rel: "at", t: [[-0.7, 3.3, 10.2], [0.05, 4.15, 1], 34], w: [[-1.5, 3.2, 9.6], [0.1, 4.0, 1], 27], drift: [0, 0, 0.25] },
    crumbs: { rel: "at", t: [[2.0, 0.75, -3.2], [0.1, 0.55, 8], 46], w: [[2.3, 0.70, -3.0], [0.3, 0.80, 8], 34], sun: [0.4, 0.9, -1, 1.5, "#ffe6c4"] },
};
Object.assign(X.NEEDS, { bagel: ["rain-roof", "rain-ground", "tires-wet", "wipers", "sea-storm", "wind-low", "coin", "water-run", "brake-soft", "wade", "wade-out", "car-pulls", ...X.NEEDS.bagelsound] });
export const need = () => { X.load("bagel"); return all("bagelman", "tuvia"); };
export const enter = () => opens(DEF);

const DEF = {
    id: "bagel", SHOT, end: 640, from: 14, tower: [-60, 700], gold: [0, 330],
    x: z => { const d = Math.max(0, z - BGL.z - 24); return 16 * (1 - Math.cos(Math.min(d, 230) / 74)); },
    make(N) {
        const S = N.S, own = m => { N.set.own(m.geometry, m.material); if (m.isInstancedMesh) N.own.push(m); return m; }; N.at.set(0, 0, BGL.z);
        const B = N.B = makeBagel(N.low); B.water(S.U); for (const m of [B.body, B.seeds, B.wet, B.hold.children[0], B.straight]) own(m); N.scene.add(B.obj, B.straight); N.b = { x: -BGL.from, z: BGL.z, yaw: -1.15, lean: 0, vl: 0, len: 0 }; B.obj.position.set(-BGL.from, 0, BGL.z);
        const m = N.man = FOLK.bagelman(); N.set.own(m.own); B.seat.add(m.obj); m.pose("about", 0);
        const t = N.tuv = FOLK.tuvia(); N.set.own(t.own); N.scene.add(t.obj); t.obj.visible = false; N.tv = { x: 0, z: 0, h: 0, v: 0, path: [] }; t.splash = (s, x, z, out) => { N.R.add(x, z, out ? 0.5 : 0.8); const k = cl(3 / far({ x, z }), 0.15, 1); (N.wade ||= X.wading(N.M)).step("tuvia", { out, pan: panOf({ x, z }), vol: 0.75 * k ** 0.6, hz: 1600 + 6000 * k }); };
        { N.iron = new THREE.Group(); const ch = N.iron.add(new THREE.InstancedMesh(B.straight.geometry, B.straight.material, 7)).children[0], M = new THREE.Matrix4(), R = new THREE.Matrix4(); for (let i = 0; i < 7; i++) ch.setMatrixAt(i, M.makeRotationX(PI / 2).multiply(R.makeRotationZ(i % 2 ? PI / 2 : 0)).setPosition(0, -0.02 - i * 0.075, 0)); ch.scale.setScalar(0.8); N.own.push(ch); }
        N.C = crumbs(N.low); own(N.C.mesh); N.R = rings(); own(N.R.mesh); N.scene.add(N.C.mesh, N.R.mesh);
        for (let j = 0; j <= WHOSE.hook; j++) { N.T.gone.add(WHOSE.tow + j); } N.tw = null; N.T.on = i => brakes(N, i);
    },
    frees(N) { for (const m of N.own) m.dispose(); },
    tick(N, dt) {
        const { B, b, man, tuv, tv } = N;
        // it drifts in …
        if (!N.tug) { const k = cl((N.t - BGL.at) / BGL.secs), u = 1 - (1 - k) ** 1.7; b.x = -BGL.from * (1 - u); if (N.turning === undefined) b.yaw = -1.15 + 0.35 * k; else { N.turning += dt; b.yaw = lerp(N.yaw0, 2 * PI, ease(N.turning / BGL.turn)); } b.sway = 0.018 * Math.sin(N.t * 0.9); }
        // … and is pulled away
        else { const T = N.tw, rear = at(N, T.z + GAPS[4], _a); rear.z += 2.35; rear.y = 0.5; B.eye(_b); const d = Math.hypot(rear.x - _b.x, rear.z - _b.z); if (!b.len) b.len = Math.max(d, 1) + SLACK; b.slack = cl((b.len - d) * 0.5, 0, 0.5); if (d > b.len) { const g = d - b.len, ux = (rear.x - _b.x) / d, uz = (rear.z - _b.z) / d; b.x += ux * g; b.z += uz * g; if (!N.jerk) { N.jerk = N.t; jerks(N); } } b.yaw += (0.30 - wrap(b.yaw)) * tau(dt, 0.35) * (N.jerk ? 1 : 0); b.vl += (-b.lean * 14 - b.vl * 1.6) * dt; b.lean += b.vl * dt; b.sway = 0.02 * Math.sin(N.t * 1.3); }
        B.lit = lerp(0.012, 1, ease((BGL.from - 5 - Math.hypot(b.x * 1.0, 0)) / 30)) * (N.tug ? 1 - 0.93 * ease((BGL.z - b.z - 6) / 46) : 1); B.obj.position.set(b.x, 0.03 * Math.sin(N.t * 0.8), b.z); B.obj.rotation.set(b.lean || 0, b.yaw, b.sway || 0, "YXZ"); B.tick(); B.obj.updateMatrixWorld(true); heard(N, dt);
        N.lamps = lerp(N.lamps || 0, 1, tau(dt, 2)); man.look(N.sees || null); man.update(dt, { talk: N.talks === man && !!sea.st && speaking() });
        // the truck, and what hangs on it
        const T = N.tw; if (T) { const left = T.stop === undefined ? 1e9 : T.z - T.stop; T.v += cl(Math.min(T.want, Math.sqrt(Math.max(0, left) * 2 * 2.2)) - T.v, -4 * dt, 1.1 * dt); T.z -= T.v * dt; for (let j = 0; j <= WHOSE.hook; j++) { const q = N.list[WHOSE.tow + j]; q.mine = true; q.stops = T.v < 0.3 || left < 12; at(N, T.z + GAPS[j], q); q.y = 0; q.tilt = 0; } if (N.tug) B.tie(_a, b.slack || 0); }
        // Tuvia, on his feet
        if (tuv.obj.visible) { const q = tv.path[0]; let want = 0; if (q) { const dx = q[0] - tv.x, dz = q[1] - tv.z, d = Math.hypot(dx, dz); want = tv.path.length > 1 ? tv.top : Math.min(tv.top, 0.15 + d * 2); if (d > 0.05) tv.h += wrap(Math.atan2(dx, dz) - tv.h) * tau(dt, 5); const s = Math.min(d, tv.v * dt); if (d > 1e-4) { tv.x += dx / d * s; tv.z += dz / d * s; } if (d - s < 0.05) { tv.path.shift(); if (!tv.path.length && q[2] !== undefined) tv.to = q[2]; } } else if (tv.to !== undefined) tv.h += wrap(tv.to - tv.h) * tau(dt, 5); tv.v = lerp(tv.v, want, tau(dt, 6)); tuv.obj.position.set(tv.x, -0.06, BGL.z + tv.z); tuv.obj.rotation.y = tv.h; tuv.look(tv.look || null); tuv.update(dt, { walk: tv.v < 0.06 ? 0 : tv.v }); }
        if (N.shot === "bye") N.at.set(b.x, 0, b.z); N.C.tick(dt, N.me, (q, hit) => { if (!hit) N.R.add(q.p.x, q.p.z, 0.9); if (N.t < (N.plop || 0)) return; N.plop = N.t + 0.09; /* (a handful at once is still one after the other) */ N.M.play("crumb", { vol: (hit ? 0.8 : 0.9) * cl(10 / far(q.p), 0.1, 1) ** 0.7, rate: 0.92 + (Math.abs(q.r) * 7 % 1) * 0.2, pan: panOf(q.p) }); }); N.R.tick(dt);
    },
    lights(N, dt, P) { const h = N.set.hemi; h.color.set("#4e6796"); if (/man|both|round|turns|hooks|bye/.test(N.shot)) { N.set.sun.color.set("#ffe9c8"); N.set.sun.position.set(0.8, 1.0, 5); N.set.sun.intensity = 1.9; h.intensity = 0.7; } if (/dark|off/.test(N.shot)) { N.set.sun.color.set("#ffe9c8"); N.set.sun.position.set(0.5, 1.2, 5); N.set.sun.intensity = 1.7; h.intensity = 0.8; } },
};
/** How much too long the chain is (m). The truck pulls away with 1.1 m/s²: after 1.04 s it has that behind it, and that's when it jerks in "chain-tight" too. */
const SLACK = 0.59;
const speaking = () => !!talk.speaking();
/** Where the truck's line is, z in the world. */
function at(N, z, o) { const D = N.D, X_ = q => D.x(q) + WAY(q - BGL.z); o.x = X_(z); o.z = z; o.h = Math.atan2(X_(z - 1) - X_(z + 1), -2); return o; }
/** One after the other, all the way back, and each once: one hears it go. The last one of all hadn't noticed. */
const VOICES = [1, 3, 2, 1, 5, 2, 3];
function brakes(N, i) { const S = N.stopped ||= new Set(); if (S.has(i) || N.tug) return; S.add(i); const q = N.list[i], d = far(q), k = cl(9 / d, 0.05, 1); N.braked = i; N.M.play("brakes", { take: i === RING.cars ? 5 : i === WHOSE.getz ? 4 : VOICES[i % 7], vol: 0.80 * k ** 0.55 * (N.soft || 1), pan: panOf(q), rate: 0.93 + (i * 5 % 9) * 0.018, hz: lerp(900, 8000, k) }); }
/** As big as a house, and on the move: as loud as it's quick, and as it's near. */
function heard(N, dt) { N.soft = N.shot === "man" || N.shot === "lulu" ? 0.6 : 1; /* (while two people have to call to each other, the rain and the others hold back a little) */ const { b } = N, s = dt > 0 ? (Math.hypot(b.x - (b.x0 ?? b.x), b.z - (b.z0 ?? b.z)) + Math.abs(wrap(b.yaw - (b.y0 ?? b.yaw))) * 4) / dt : 0; b.x0 = b.x; b.z0 = b.z; b.y0 = b.yaw; b.sp = lerp(b.sp || 0, Math.min(s, 9), tau(dt, 3)); N.M.to("bagel-drifts", 1.1 * cl(b.sp / 5) ** 0.6 * cl(26 / (far(b) + 4), 0, 1), { tc: 0.4, pan: panOf(b) }); }
function jerks(N) { const { b } = N; b.vl = -0.16; rumble(0.4, 0.2, 180); _b.set(b.x - 1.0, 5.2, b.z + 1.2); N.C.burst(_b, i => [((i * 0.618) % 1 - 0.5) * 7.0 - 0.4, BGL.z + 1.5 + ((i * 0.377) % 1) * 9 - 1.5]); }
const walks = (N, path, top) => { N.tv.path = path; N.tv.top = top; N.tv.to = undefined; return when(() => !N.tv.path.length, 12); }, stand = (N, x, z, h) => { Object.assign(N.tv, { x, z, h, v: 0, path: [], to: undefined }); N.tuv.obj.visible = true; };

export async function bagel() {
    const N = sea.st, { man, tuv, B } = N, her = headOf(N.L), W = headOf(man), alive = () => sea.st === N; cut("dark"); N.reach = -BGL.z - 3;
    await when(() => N.t > 3.2, 9); if (!alive()) return; N.pedal = "brake"; const stop = -BGL.z - BGL.halt;
    await hand("brake", () => N.s > stop - BGL.brakes); if (!alive()) return;
    N.pedal = null; N.stopAt = stop; N.soft = 2.0; N.want = 2.2; N.hard = 5.5; N.M.play("brake-soft", { vol: 1 }); rumble(0.35, 0.15, 220); await wait(0.45); N.want = Math.max(2.4, (stop - N.s) / 3.8);
    // a hundred cars wait for a bagel
    N.redder = 3.6; cut("wave"); await wait(3.4); N.redder = 0; cut("turns"); await when(() => N.t > BGL.at + BGL.secs - 3.0, 9); if (!alive()) return; N.turning = 0; N.yaw0 = N.b.yaw; N.v = Math.min(N.v, 3); await wait(BGL.turn - 0.9); if (!alive()) return; man.pose("sit", 0.8); N.sees = her; await wait(0.7); await when(() => N.v === 0, 8); if (!alive()) return;
    cut("man"); N.eyes = W; await wait(0.45); man.act("ask"); await wait(0.2); await says("isthislakewood", man); await wait(0.4); cut("lulu"); await wait(0.25); await says("almostlake", N.L); await wait(0.2); cut("man"); man.act("thanks"); await wait(0.6); await says("thankslady", man); await wait(0.6); if (!alive()) return;
    // whoever drives a tow truck
    N.tw = { z: BGL.z + 46, v: 9.5, want: 9.5, stop: BGL.z - HALT }; N.sees = null; man.pose("about", 0.8); cut("comes"); await when(() => N.tw.z < BGL.z - 13, 11); if (!alive()) return; N.eyes = null; N.tw.z = N.tw.stop; N.tw.v = 0;      // (he doesn't get out while it rolls)
    stand(N, -5.4, 3.4, 1.3); tuv.pose("wade", 0).feel("calm"); N.sees = headOf(tuv); man.pose("sit", 0.6); N.tv.look = W; cut("round"); await walks(N, [[-3.0, 4.9], [0.4, 5.2], [4.0, 4.4], [6.6, 2.2], [7.4, -0.6]], 1.95); if (!alive()) return; stand(N, -1.0, 4.3, PI); tuv.pose("scratch", 0.4).feel("puzzled"); cut("scratch"); await wait(2.4); cut("both"); await wait(0.8); tuv.act("eh"); await wait(1.7); if (!alive()) return;
    stand(N, -2.5, 2.02, PI); N.tv.look = null; tuv.pose("hooks", 0).feel("works"); B.hold.visible = true; N.tug = true; N.b.len = 0; cut("hooks"); tuv.chain(N.iron); N.M.play("chain-up", { vol: 0.9 }); await wait(1.5); N.M.play("chain-hook", { vol: 0.8, take: 1 }); await wait(1.5); N.M.play("chain-hook", { vol: 0.9, take: 2 }); tuv.feel("done"); await wait(0.9); tuv.chain(null); if (!alive()) return;
    // …and off he goes with it, as with everything else
    tuv.obj.visible = false; N.sees = her; N.eyes = W; cut("off"); await wait(0.4); N.tw.stop = undefined; N.tw.want = 7.5; N.M.play("car-pulls", { vol: 0.5, pan: -0.4 }); N.M.play("chain-tight", { vol: 0.85, pan: -0.25 }); await when(() => N.jerk, 5); await wait(1.5); if (!alive()) return; man.pose("bye", 0.4).feel("bye"); cut("bye"); await wait(2.6); if (!alive()) return; N.at.set(0, 0, BGL.z); N.reach = Infinity; cut("off"); N.st = 9; await when(() => N.b.x < -8 || N.b.z < BGL.z - 26, 6); if (!alive()) return;
    N.pedal = "gas"; await hand("on", BGL.goes); if (!alive()) return; N.pedal = null; N.stopAt = Infinity; N.want = LINE.v; N.eyes = null; await wait(1.3); cut("crumbs"); N.log.push("through"); await when(() => N.me.z < BGL.z + 3.2, 6); void fade(1, 0.6); await wait(0.75);
}
export const COND = {}, PLACES = {}, SETS = { bagel: { need, enter } }, ACT = { bgbagel: bagel };
export const BEATS = [{ id: "bagel", cut: true, from: { set: "bagel", mirel: "none" }, steps: [["do", "bgbagel"]] }];
