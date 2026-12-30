// features/fivemin/ringstreet.js — "FOUR HUNDRED" (chapter 3.8): the whole wedding goes round the block, and she's in front. She runs and leans; everybody behind her stands where she was a moment ago, so whatever she does goes through four hundred people
// like a wave through a rope. What she can do: steer close enough to a held-out hand, and it's in the line; turn on the spot, and the line winds itself up like a snail and out again the other way; ✋ on the beat, and it runs to the very end, and they answer.
// Whoever does nothing is led: up the boards, over the roofs, round the lamp post, through the laundromat, past the bus and the men, home. Whoever holds up the mall at the corner takes them all to the bench.
// Plays in parking.js' street as its guest (the bench up the mall is the real one). The way: ringway.js. Who dances where: ringline.js. The figures: ringfolk.js. What's put up for tonight: ringset.js, ringwash.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as A from "../../audio.js";
import { ensureModels, models } from "../../models.js";
import * as K from "./parking.js";
import * as FOLK from "./people.js";
import { tone, noise } from "../interiors/fx.js";
import { hear, fetchHome } from "./ears.js";
import { knit } from "./neighbors.js";
import { mirelTo, fade } from "./stage.js";
import { facts } from "./state.js";
import * as talk from "./talk.js";
import { gather, need as benchNeed } from "./ringbench.js";
import { lamps } from "./lamps.js";
import { wx, wz, wH, toLocal } from "../town/plan.js";
import { Crowd } from "./ringfolk.js";
import { Line, GROUPS, onlookers, need as people } from "./ringline.js";
import { Thread, ground, posts, WAY, S, M, LONG, wayAt, along, BOARDS, BUS, GATES, CAR, STREET, LAMP, cl, lerp, ease } from "./ringway.js";
import { wedding, gates } from "./ringset.js";
import { parked } from "./ringroom.js";
import * as COAT from "./coat.js";
import { wash, INSIDE } from "./ringwash.js";
import * as MUSIC from "./ringmusic.js";
import { A as TUNE, notes, hz, BEAT } from "./tune.js";
const V3 = THREE.Vector3, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), PI = Math.PI, SCALE = notes(TUNE).map(n => n[1]);
/** m/s: how fast it goes by itself, with the stick all the way, round a tight bend, on the last stretch (times). gap: metres from one dancer to the next. reach: how near a held-out hand has to be. beat: how far off it a ✋ may be, in seconds. */
export const GO = { self: 4.85, top: 5.8, bend: 3.9, turn: 3.4, home: 1.22, gap: 0.70, first: 20, reach: 2.85, beat: 0.13, idle: 0.35 };
/** Winding up: how wide at most, how far from one round to the next, where the turn in the middle begins; how far she has to have turned (radians) */
const SNAIL = { wide: 4.1, step: 1.45, core: 1.45, after: 4.3, v: 5.4 };
/** Under the tracks: pairs with their hands up, everybody runs through. */
const ARCH = { x0: 35.5, x1: 55.5, n: 13, z: -58.7, wide: 0.98 };
/** The men come the other way, turn round in front of the bus and race her home. in, out: which z; x0: where they turn; far: where they come from. */
const MEN = { n: 72, v: 4.7, gap: 0.76, in: -54.3, out: -50.6, x0: 29.6, far: 128 };
/** Up the mall, to the bench: whoever holds the stick that way at the corner. */
const MALL = [[-226.5, -52], [-228.4, -45], [-233, -40.5], [-238, -37.5], [-240.9, -32], [-241.3, -20], [-239.8, 0], [-241.3, 22], [-239.8, 42], [-241.3, 62], [-239.8, 82], [-240.2, 97]];
function mall(p) { let b = 0, bd = 1e9; MALL.forEach(([x, z], i) => { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = i; } }); return MALL[MALL[b][1] <= p.z + 1.5 ? Math.min(MALL.length - 1, b + 1) : b]; }
let N = null; export const now = () => N; const withher = () => ["with", "back"].includes(facts().came);
export const need = () => { fetchHome("ring"); return Promise.all([K.need(), people(), benchNeed(), FOLK.ready("lulu", "mirel", "coatSeat"), COAT.need(), ensureModels(["foot_bus", "town_lamp", "copPerson"]).catch(() => { /* they walked */ })]); };

export function make(W, o = {}) {
    const p = K.make(W, { sky: "night", weather: ["clear", 1], night: true, clear: pc => Math.abs(pc.z + 55) < 8.5 && pc.x > -262 && pc.x < 140 || pc.x > -234 && pc.x < -219 && pc.z > -62 && pc.z < -28 || pc.x > -3 && pc.x < 14 && pc.z > -92 && pc.z < -58, at: ["Avenue M", 0, 0, 0, -1] });
    const T = K.now(), low = ctx.gfx && ctx.gfx.tier === "low", part = low ? 0.5 : 1; for (const q of T.cars) if (q.z < -23) q.hole = 0; K.solids(true); mirelTo("none"); W.mode = "none"; T.radio = null; T.toot = T.ans = null; const root = new THREE.Group(); root.name = "rg"; T.town.root.add(root);
    N = { W, T, root, t: 0, L: T.lulu, set: wedding(), gates: gates(), wash: wash(), lamps: lamps(T.town.root, T.spot), band: MUSIC.get(), th: new Thread(420 * GO.gap + 60), p: new V3(), v: 0, h: PI, u: 0, idle: 9, five: 0, combo: 0, comboT: 9, yaw: 0, snap: true, part, view: null, men: null, once: new Set(), log: [], spun: 0, calm: 0, snail: null, snailT: -9, side: -1 };
    N.women = new Crowd({ n: Line.size(part) + ARCH.n * 2, near: low ? 8 : 18, shadow: !low }); N.line = new Line({ women: N.women, root, part, gap: GO.gap / part * (low ? 0.62 : 1), first: GO.first, faces: low ? 5 : 8, mirel: withher() }); N.line.news = id => news("hands " + id); N.look0 = onlookers(part);
    N.lads = new Crowd({ n: Math.round(MEN.n * part) + N.look0.length, near: low ? 6 : 14, men: true, shadow: !low }); root.add(N.set.g, N.gates.g, N.wash.g, N.women.group, N.lads.group);
    // (the street lamp in front of the laundromat once more, after the hole in the wall: ringwash.js)
    if (models.town_lamp) for (const l of T.town.lamps) { const a = Math.atan2(l.gx - l.x, l.gz - l.z), x = l.x - Math.sin(a) * 2, z = l.z - Math.cos(a) * 2; if (Math.abs(x + 190) > 26 || Math.abs(z + 55) > 10) continue; const q = models.town_lamp.clone(true); q.position.set(x, 0, z); q.rotation.y = a; q.traverse(m => { if (m.isMesh) m.renderOrder = 2; }); root.add(q); }
    T.spot.her.obj.visible = false; T.spot.red.visible = true; const L = N.L; L.leave(); L.hand = L.hand2 = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; root.add(L.obj); L.obj.visible = true; L.feel("laugh"); L.confetti(true); L.pose("chain", 0); after(L.obj); for (const d of N.line.start) if (d.folk) after(d.folk.obj); after(N.wash.g, true);
    if (withher()) { const d = N.line.start[0]; N.mir = { d, f: d.folk, mode: "line", x: 0, z: 0, y: 0 }; d.folk.wear({ coat: false, bag: true }); knit(d.folk);          // (her coat lies in the car)
    } else { if (!W.mirel) { mirelTo("wait"); mirelTo("none"); W.mode = "none"; } const Q = N.M = W.mirel; knit(Q); T.spot.g.add(Q.obj); Q.obj.visible = true; Q.obj.position.set(K.PK.bench[0], 0.05, K.PK.bench[1] + 0.45); Q.obj.rotation.set(0, PI / 2, 0); Q.pose("bench", 0); Q.update(0, {}); }          // (she's where she is. One sees it, or one doesn't)
    N.hemi = ctx.scene.children.find(q => q.isHemisphereLight); N.pics = 0; const lt = N.lamps.light; N.light0 = [lt.position.clone(), lt.color.clone(), lt.intensity, lt.distance, lt.decay];
    // (a halo is a dot of so many pixels: through a long lens it has to grow with everything else. While one looks up the mall the whole row shines through the leaves, not only the white one)
    for (const q of [N.lamps.g, N.lamps.white]) { const m = q.children.find(c => c.isPoints), size = m.material.size, was = m.onBeforeRender; m.onBeforeRender = (r_, s_, cam) => { const far = Math.min(3.4, 0.5 / Math.tan(cam.fov * PI / 360)), k = q === N?.lamps.white ? far : Math.min(1.15, far); if (q === N?.lamps.white) { was.call(m, r_, s_, cam); m.material.size *= k; } else { m.material.size = size * k; m.material.depthTest = !(N && N.view && ["mall", "corner"].includes(N.view.name)); } }; }
    place(o.at || 0); T.guest = { tick, look, controls, dispose }; ctx.atmos.headlights(0); glass(T.town.root, root); N.before = ctx.scene.onBeforeRender; ctx.scene.onBeforeRender = (r, s_, c_, to) => { if (to) SIZE.value.set(to.width, to.height); else r.getDrawingBufferSize(SIZE.value); };
    { const c = N.car0 = parked(!withher()); c.position.set(CAR.x, STREET, CAR.z); c.rotation.y = -PI / 2; root.add(c); after(c); }
    input.stick2d = true; document.body.classList.add("lulu-interior"); N.band.at("street"); return p;
}
/** Drawn after the hole in the laundromat's front. keep: whatever has a number already keeps it. */
function after(o, keep) { o.traverse(m => { if ((m.isMesh || m.isLine || m.isPoints) && !(keep && m.renderOrder)) m.renderOrder = Math.max(2, m.renderOrder); }); }
/** Something new to see or to do: when, and what (the test measures how long nothing comes). */
function news(what) { if (what !== "ripple" && what !== "they answer") N.dry = 0; N.log.push([+N.t.toFixed(1), what]); }
/** She stands at s metres of the way, and the line behind her has come along it. */
export function place(s) {
    const p = {}; let y = STREET; N.th.lay([[128.25, STREET, -85]]); for (let q = 17; q > 0; q -= 1) N.th.go(128.25, STREET, -67 - q); for (let q = 0; q <= s; q += 0.4) { wayAt(q, p); if (q >= M.cut && q < M.cut + 0.4) { y = STREET; N.th.jump(p.x, y, p.z, PI / 2); continue; } const g = ground(p.x, p.z, y); if (g != null) y = g; N.th.go(p.x, y, p.z); }
    wayAt(s, p); const b = wayAt(s + 1, {}); N.p.set(p.x, y, p.z); N.h = Math.atan2(b.x - p.x, b.z - p.z); N.yaw = N.h; N.u = s; N.v = GO.self; N.snap = true; N.snail = null; N.spun = 0; N.roofs = s > M.over; N.far = s >= M.cut; N.men = null; N.once.clear(); N.view = null; N.idle = 9; BUS.there = N.far; N.litTo = s > M.over && s < M.wash ? 1 : 0; N.lit = N.litTo; if (s > M.up) N.once.add("roof").add("back"); if (s > M.corner) N.once.add("mall"); N.line.head = N.th.head; if (N.mir) { N.mir.mode = "line"; N.line.faces = N.mir.faces = N.mir.faces || N.line.faces; } N.line.reset(s, N.th); hands(); if (N.far) men();
}
const hands = () => { const n = N.line.count; N.n = n; N.band.hands(N.roofs && n > 150 ? Math.max(400, n) : n); };

// ── she ──
/** The stick: up is on, the way she's running. */
/** Which way up on the stick is. In a picture that was cut in: still the old way as long as the thumb hasn't let go, so that nobody runs up the Parkway only because the picture looks up it. */
const eye = () => N.view && N.view.free && N.view.fresh && !N.view.on ? N.view.yaw : N.yaw;          // (on: a look back, or from the side; up stays onward)
function steer(dt) {
    if (N.view && Math.hypot(input.moveX || 0, input.moveY || 0) < 0.25) N.view.fresh = true;
    if (N.gone && !N.mir && N.p.z < -43 && N.idle < GO.idle) { N.gone = false; N.north = 0; N.u = M.lamp; }          // (or not, after all)
    const p = N.p, x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)); if (l > 0.25 && (!N.view || N.view.free) && !N.snail) N.idle = 0; else N.idle += dt; if (N.lost > 0) { N.lost -= dt; N.idle = 9; }
    if (N.snail) return wind(dt); if (!N.roofs && p.y > 5 && p.x < -150) N.roofs = true; if (!N.far) where(p); else { const a = along(p.x, p.z, N.u, 9); if (a.d > 9) { let b = null; for (let s = M.cut + 1; s < LONG; s += 2) { const q = wayAt(s, {}), d = Math.hypot(q.x - p.x, q.z - p.z); if (!b || d < b.d) b = { s, d }; } N.u = b.s; } else N.u = Math.max(a.s, N.u - (N.idle < 1 ? 9 : 0)); if (p.z > -66) N.u = Math.max(N.u, M.side + 7); }          // (out on the avenue again: never back behind the houses)
    N.side = Math.abs(x) > 0.8 && Math.abs(y) < 0.4 && flat(p) ? Math.min(2, (N.side || 0) + dt * 1.2) : Math.max(0, (N.side || 0) - dt * 2); if (N.side > 1.9 && !N.far && N.t - N.snailT > 4 + 5 * Math.min(4, N.snails || 0)) { N.side = 0; snail(-Math.sign(x)); return; }          // (whoever holds it to one side wants to go round)
    { const s0 = N.far ? 1e9 : M.cut - 0.3, a = wayAt(Math.min(s0 - 6, N.u + 1), {}), b = wayAt(Math.min(s0, N.u + 13), {}); N.on = Math.atan2(b.x - a.x, b.z - a.z); if (N.gone) { const q = mall({ x: N.p.x, z: N.p.z + 6 }); N.on = Math.atan2(q[0] - N.p.x, q[1] - N.p.z); } }
    // up the mall?
    const corner = p.x < -216 && p.y < 1.3 && p.z > -53 && N.roofs; if (corner && !N.gone) { const Y = eye(), a0 = Math.atan2(Math.sin(Y) * y - Math.cos(Y) * x, Math.cos(Y) * y + Math.sin(Y) * x); N.north = l > 0.4 && Math.abs(wrap(a0 + 0.1)) < 0.95 ? (N.north || 0) + dt : Math.max(0, (N.north || 0) - dt * 2); if (p.z > -34) { N.gone = true; N.view = null; news("up the mall"); } } else if (!N.gone) N.north = 0;
    if (!N.roofs && !N.far && p.y < 1 && p.x < GATES[0].x - 1 && p.x > -112) { N.below = N.roofs = true; news("past the horses"); }          // (under the roofs instead of over them: that's allowed; the next thing is the corner)
    const g0 = N.gone || N.north > 0.3, w0 = g0 ? mall(p) : null, w = g0 ? { x: w0[0], z: w0[1] } : wayAt(N.u < M.cut ? Math.min(M.cut - 0.05, N.u + 3.6 * cl(1 - ((N.off || 0) - 1.6) / 2.4)) : N.u + 3.6, {}), way0 = through(p, w), way = Math.atan2(way0.x - p.x, way0.z - p.z), home = N.gone || N.far && N.u > M.arch ? GO.home : 1; let to = way, fast = GO.self * home;
    if (N.idle < GO.idle) { const Y = eye(), c = Math.sin(Y), s = Math.cos(Y), dx = c * y - s * x, dz = s * y + c * x; to = Math.atan2(dx, dz); const off = wrap(way - to), ramp = !g0 && !N.far && p.y < 5 && (N.roofs ? p.x > -196 && p.z < -46 : p.x < -56), post = !g0 && !N.far && N.roofs && p.y < 2 && N.u > M.corner && N.u < M.back + 7, pull = N.tocar ? 0 : post ? 0.85 : g0 ? 0.75 : ramp ? 0.72 : p.y > 1 ? 0.42 : 0.22; if (Math.abs(off) < (post ? 2.6 : ramp ? 1.9 : 1.2)) to += off * pull; fast = lerp(GO.bend, GO.top * (home > 1 ? 1.15 : 1), l) - (Math.abs(off) > 2 ? 1 : 0); }
    // whoever keeps turning turns wider and wider, and after most of a round it's a snail
    const da = wrap(to - N.h), wide = lerp(1, 0.42, ease(cl((Math.abs(N.spun) - 1.3) / 2))), r = GO.turn * (N.idle < GO.idle ? 1.12 : 1) * wide; N.w = lerp(N.w || 0, cl(da * 4.2, -r, r), tau(dt, 12)); N.h = wrap(N.h + N.w * dt); if (Math.sign(N.w) === Math.sign(N.spun || N.w) && Math.abs(N.w) > 0.7) N.spun += N.w * dt; else N.spun *= Math.exp(-dt * 3); if (Math.abs(N.spun) > SNAIL.after && N.idle < GO.idle && flat(p) && N.t - N.snailT > 4 + 5 * Math.min(4, N.snails || 0)) { snail(Math.sign(N.spun)); return; }
    fast -= Math.min(1.4, Math.abs(N.w) * 0.42); N.v = lerp(N.v, fast, tau(dt, 3.2)); go(N.v * dt, way, dt);
}
/** Whatever is on the other side of a row of horses: first to the gap in it. */
function through(p, w) { if (p.y < 1) for (const g of GATES) if ((g === GATES[0] ? N.far || p.x < g.x : N.below || g.at) && (p.x - g.x) * (w.x - g.x) < 0 && Math.abs(p.x - g.x) < 40 && w.z > -64) { const z = g.z ?? (g.at ? g.at.z : g.zs.reduce((a, b) => Math.abs(b - p.z) < Math.abs(a - p.z) ? b : a)); return Math.abs(p.z - z) < 0.9 && Math.abs(p.x - g.x) < 3 ? { x: g.x + Math.sign(w.x - g.x) * 3, z } : { x: g.x - Math.sign(w.x - g.x) * 1.6, z }; } return w; }
/** Somebody comes who has no business on this side any more, and four hundred people behind her: the man has seen it. */
function horses(dt) { const p = N.p; GATES.forEach((g, i) => { if (!g.at && p.y < 1 && (N.below || N.far) && Math.abs(p.x - g.x) < 9 && p.z > -62) opens(i, p.z); }); N.gates.tick(dt, p, N.band.beat()); }
const opens = (i, z) => { if (GATES[i].at) return; N.gates.open(i, z); news("the horses"); if (!hear("ring.chair", i)) noise(0.16, 0.08, 500); };
/** Along the ground, along walls, never over an edge. */
function go(d, way, dt) {
    const p = N.p, nx = p.x + Math.sin(N.h) * d, nz = p.z + Math.cos(N.h) * d; let g = ground(nx, nz, p.y); if (g == null && p.y > 0.3 && p.y < 1.5) g = ground(nx, nz, STREET); if (g != null) { p.x = nx; p.z = nz; p.y = lerp(p.y, g, tau(dt, 20)); N.wall = 0; }
    else if (p.y < 1 && GATES.some(g => Math.abs(nx - g.x) < 1 && Math.abs(p.x - g.x) > Math.abs(nx - g.x))) {          // (against the horses: for as long as one means it, and then one of them goes round)
        const i = GATES.findIndex(g => Math.abs(nx - g.x) < 1); if (N.idle < 0.3) N.push = (N.push || 0) + dt; if (N.push > 1.1) opens(i, p.z); const g = GATES[i], z = g.at ? g.at.z : p.z + Math.cos(N.h) * d; if (ground(p.x, g.at ? p.z + cl(z - p.z, -2 * dt, 2 * dt) : z, p.y) != null) p.z = g.at ? p.z + cl(z - p.z, -2 * dt, 2 * dt) : z; N.v *= Math.exp(-dt * 3); if (N.idle > 1) { N.stuck = (N.stuck || 0) + dt; if (N.stuck > 1.2) N.h = wrap(N.h + wrap(way - N.h) * tau(dt, 6)); }
    } else { const gx = ground(nx, p.z, p.y), gz = ground(p.x, nz, p.y); if (gx != null) { p.x = nx; p.y = gx; N.h = wrap(N.h + wrap((Math.sin(N.h) > 0 ? PI / 2 : -PI / 2) - N.h) * tau(dt, 7)); } else if (gz != null) { p.z = nz; p.y = gz; N.h = wrap(N.h + wrap((Math.cos(N.h) > 0 ? 0 : PI) - N.h) * tau(dt, 7)); } else N.h = wrap(N.h + wrap(way - N.h) * tau(dt, 6)); if ((N.wall = (N.wall || 0) + dt) > 0.7) { N.lost = 0.8; N.wall = 0; } N.stuck = (N.stuck || 0) + dt; if (N.stuck > 1.6) { const m = N.gone ? mall({ x: p.x, z: p.z + 3 }) : null, w = m ? { x: m[0], z: m[1] } : wayAt(N.u, {}), x = w.x - p.x, z = w.z - p.z, l = Math.hypot(x, z) || 1, k = Math.min(l, 4.5 * dt); p.x += x / l * k; p.z += z / l * k; const y = ground(p.x, p.z, p.y); if (y != null) p.y = y; N.h = Math.atan2(x, z); } }
    if (g != null && N.push) N.push = Math.max(0, N.push - dt * 2); if (!N.wall && N.stuck) N.stuck = Math.max(0, N.stuck - dt * 0.5);
    const q = { x: p.x, y: p.y, z: p.z }; posts(q); if (ground(q.x, q.z, p.y) != null) { p.x = q.x; p.z = q.z; } N.th.go(p.x, p.y, p.z);
}
/** How far along the way she is, before the cut; also for somebody who has run off it. */
function where(p) {
    if (N.below) { if (p.x > -214 && p.y < 1.5) { N.u = M.corner; N.off = 0; return; } N.below = false; N.u = M.corner; }
    const most = p.y < 1.5 && N.roofs && !(p.x > -188.6 && p.x < -183.4 && p.z < -65.5) ? M.wash + 0.5 : !N.roofs && p.y < 0.5 ? M.up + 0.8 : M.cut - 0.3; if (N.u > most) N.u = most; const a = along(p.x, p.z, N.u, 9); N.off = a.d; if (a.d < 9) { N.u = Math.max(Math.min(a.s, most), N.u - (N.idle < 1 ? 9 : 0)); return; } let from = 0, to = M.up; if (p.y > 5) { from = M.up; to = M.corner; } else if (N.roofs || p.x < -112) { from = M.corner; to = M.cut - 0.5; if (!N.roofs) N.roofs = true; if (p.x > -150) { N.far = true; N.u = M.bus; men(); return; } }          // (straight on under the roofs, or past the laundromat along the avenue: that's a way home, too)
    let b = null; for (let s = from; s < to; s += 2) { const q = wayAt(s, {}), d = Math.hypot(q.x - p.x, q.z - p.z) + (to > M.wash && s < N.u - 12 ? 4 : 0); if (!b || d < b.d) b = { s, d }; } N.u = Math.min(b.s, most);
}
const flat = p => p.y < 0.5 && p.z < -46 && (p.x > -216 && p.x < 120) && !(p.x < -74 && p.x > -104 && p.z < -52) && !(N.far && p.x > 8 && p.x < 62) && !(p.z < -62);
/** Round and round and into the middle, and out again between those who are still coming in. */
function snail(sg) {
    const p = N.p, long = N.line.order.length * N.line.gap, wide = cl(Math.sqrt(long * 0.62 * SNAIL.step / PI), 2.6, SNAIL.wide), a = SNAIL.step / (2 * PI), core = Math.min(SNAIL.core, wide * 0.5), f0 = N.h - sg * PI / 2, c0 = { x: p.x - Math.sin(f0) * wide, z: p.z - Math.cos(f0) * wide }, c1 = { x: cl(c0.x, -212, 116), z: cl(c0.z, -61.3 + wide, -48.7 - wide) }, T0 = (wide - core) / a, pts = [], put = (x, z) => pts.push([x, z]);
    for (let t = 0; t < T0; t += 0.1 / Math.max(1, wide - a * t) * 1.5) { const r = wide - a * t, f = f0 + sg * t, k = ease(cl(t / 2.4)); put(lerp(c0.x, c1.x, k) + Math.sin(f) * r, lerp(c0.z, c1.z, k) + Math.cos(f) * r); } const f1 = f0 + sg * T0, C = c1, px = Math.sin(f1) * core / 2, pz = Math.cos(f1) * core / 2;
    for (let i = 0; i <= 12; i++) { const q = f1 + sg * PI * i / 12; put(C.x + px + Math.sin(q) * core / 2, C.z + pz + Math.cos(q) * core / 2); } for (let i = 1; i <= 12; i++) { const q = f1 - sg * PI * i / 12; put(C.x - px + Math.sin(q) * core / 2, C.z - pz + Math.cos(q) * core / 2); }
    for (let t = 0; t < T0; t += 0.1 / Math.max(1, core + a * t) * 1.5) { const r = core + a * t, f = f1 + PI - sg * t; put(C.x + Math.sin(f) * r, C.z + Math.cos(f) * r); }
    let s = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); N.snail = { pts, at, s: 0, i: 0, long: s, C, wide, mid: s / 2 }; news("snail"); hear("ring.whirl"); rumble(0.3, 0.4, 160);
}
function wind(dt) {
    const Q = N.snail, near = cl(1 - Math.abs(Q.s - Q.mid) / 5), fast = lerp(SNAIL.v, 3.4, ease(near)); N.v = lerp(N.v, fast, tau(dt, 4)); Q.s += N.v * dt; if (Q.s >= Q.long - 0.02) { N.snail = null; N.snailT = N.t; N.snails = (N.snails || 0) + 1;          // (every one takes its time: the next one comes a little less readily)
        N.spun = 0; N.w = 0; N.idle = 9; news("unwound"); return; } while (Q.at[Q.i + 1] < Q.s) Q.i++; const k = (Q.s - Q.at[Q.i]) / (Q.at[Q.i + 1] - Q.at[Q.i]), a = Q.pts[Q.i], b = Q.pts[Q.i + 1], h = Math.atan2(b[0] - a[0], b[1] - a[1]); N.p.x = lerp(a[0], b[0], k); N.p.z = lerp(a[1], b[1], k); N.w = wrap(h - N.h) / Math.max(dt, 1e-3); N.h = wrap(N.h + wrap(h - N.h) * tau(dt, 22)); N.th.go(N.p.x, N.p.y, N.p.z);
    if (!Q.half && Q.s > Q.mid) { Q.half = true; news("the middle"); N.line.all4(0.8); stamp(0.6); } if (Q.s > Q.long * 0.75) where(N.p);
}
/** ✋: everybody does it, one after the other. On the beat it runs to the very end, and then they answer, all of them. */
function hop() {
    if (N.t - (N.hopT ?? -9) < 0.42) return; const b = N.band.beat(), on = Math.abs(b - Math.round(b)) * BEAT < GO.beat, end = N.line.ripple(on); N.hopT = N.t; rumble(on ? 0.6 : 0.2, 0.3, on ? 100 : 50); if (!hear("ring.hop", on)) { if (on) { tone(98, 0.16, "sine", 0.28, 46); noise(0.07, 0.16, 1700); } else noise(0.05, 0.07, 1100); } if (on && !N.answer) { N.answer = end; news("ripple"); }
}
const stamp = (v = 1) => { if (!hear("ring.stamp", v)) { tone(62, 0.24, "sine", 0.42 * v, 34); noise(0.14, 0.20 * v, 900); noise(0.05, 0.16 * v, 2600, 0.02); } };
/** Hands held out at the kerb: clapped in passing, a note of the tune each, on the next half beat. */
function fives(dt) {
    N.comboT += dt; const p = N.p, s = N.u, d = N.snail ? null : N.line.reach(p, s, GO.reach + 7 * cl(((N.dry = (N.dry || 0) + dt) - 2.5) / 4.5));          // (whoever keeps to the middle of the road: then they come and get her)
    if (d) { news("hand"); N.combo = N.comboT < 1.3 ? N.combo + 1 : 0; N.comboT = 0; N.five = 0.22; const wait = N.band.next(0.5) % (BEAT / 2); if (!hear("ring.hand", N.combo, wait)) { noise(0.04, 0.11, 1900, wait); tone(hz(SCALE[N.combo % SCALE.length] + 12), 0.14, "triangle", 0.10, 0, wait); } rumble(0.1, 0.35, 35); } N.near = N.line.near(p, s); if (N.line.order.length !== N.n0) { N.n0 = N.line.order.length; hands(); }
}
/** WITH HER ALONG: she has Lulu's hand. Every street she gets a little lighter; on the roofs it's she who pulls. At the lamp post she says it once, and if nobody listens she lets go and walks up the mall by herself. Then everybody goes after her. */
function along2(dt) {
    const m = N.mir, p = N.p, f = m.f; if (p.x < -216 && p.y < 1.3 && N.roofs && !m.said) { m.said = true; talk.say("makealeft"); } if (!N.gone && N.roofs && !N.far && p.y < 1.3 && N.u > M.lamp + 5) { N.gone = true; N.view = null; news("up the mall"); }
    const mode = N.gone ? "alone" : p.y > 5 ? "front" : "line"; if (mode !== m.mode) { if (m.mode === "line") { m.x = m.d.x; m.z = m.d.z; m.y = m.d.y; m.h = m.d.h; N.line.out(m.d); f.hand = f.hand2 = null; m.d.pose = ""; f.pose("chain", 0.2); } else if (mode === "line") N.line.back(m.d); m.mode = mode; m.link = false; } if (mode === "line") return;
    // (past Lulu's right side, never through her)
    const far = mode === "alone" ? 2.7 : 1.12, w = mode === "alone" ? mall({ x: p.x, z: p.z + far * 0.7 }) : null, h = w ? Math.atan2(w[0] - p.x, w[1] - p.z) : N.h, dx = m.x - p.x, dz = m.z - p.z, ahead = dx * Math.sin(h) + dz * Math.cos(h), side = 0.75 * cl((0.6 - ahead) / 0.8), tx = p.x + Math.sin(h) * far - Math.cos(h) * side, tz = p.z + Math.cos(h) * far + Math.sin(h) * side, g = ground(tx, tz, p.y), k = tau(dt, 5); m.x = lerp(m.x + Math.sin(N.h) * N.v * dt, tx, k); m.z = lerp(m.z + Math.cos(N.h) * N.v * dt, tz, k); m.y = lerp(m.y, g ?? p.y, tau(dt, 12)); m.h = m.h + wrap(h - m.h) * tau(dt, 8);
    const b = N.band.beat(), hop = N.line.lift(0, _l0).hop + 0.10 * Math.max(0, Math.sin(b * PI)); f.obj.position.set(m.x, m.y + hop * 0.8, m.z); f.obj.rotation.set(0, m.h, 0); m.link = mode === "front" && Math.hypot(m.x - p.x, m.z - p.z) < 1.6; if (m.link) { world((m.x + p.x) / 2, (m.y + p.y) / 2 + 0.88 + hop * 0.5, (m.z + p.z) / 2, _w); f.hand2 = { x: _w.x, y: _w.y, z: _w.z, w: 1, left: true }; } else f.hand2 = null; f.hand = null; f.update(dt, { walk: N.v, wind: N.v * 0.5 });
}
const _w = new V3(), world = (x, y, z, o = new V3()) => o.set(wx(x, z), y, wz(x, z)), _l0 = {};
function she(dt) {
    const L = N.L, p = N.p, w = N.line.lift(0, _l0), b = N.band.beat(), o = L.obj; o.position.set(p.x, p.y + w.hop * 0.8, p.z); o.rotation.set(0, N.h, 0); const first = N.line.order[0]; L.hand2 = first && first.link ? N.line.point(N.line.hands[0], L.hand2, true) : null; const pose = w.hop > 0.06 ? "hop" : "chain"; if (N.pose !== pose) L.pose(N.pose = pose, 0.12);
    N.five = Math.max(0, N.five - dt); const d = N.near, c = Math.cos(N.h), s = Math.sin(N.h); let k = 0; if (d) { const dx = d.spot.x - p.x, dz = d.spot.z - p.z, l = Math.hypot(dx, dz) || 1; world(p.x + dx / l * 0.52, p.y + 0.98, p.z + dz / l * 0.52, _w); k = cl((3.4 - l) / 0.8); } if (k <= 0.02) { world(p.x - c * 0.36 - s * 0.06, p.y + 1.56 + 0.07 * Math.sin(b * PI) + w.hop + 0.1 * w.up, p.z + s * 0.36 - c * 0.06, _w); k = 0.95; } const g = N.lh || (N.lh = _w.clone()); g.lerp(_w, tau(dt, 16)); if (g.distanceTo(_w) > 1.2) g.copy(_w); L.hand = { x: g.x, y: g.y, z: g.z, w: k, left: false };
    if (N.mir && N.mir.link) { const q = N.mir.f.hand2; L.hand = { x: q.x, y: q.y, z: q.z, w: 1, left: false }; g.set(q.x, q.y, q.z); }
    L.look(null); L.update(dt, { walk: N.v, wind: N.v * 0.7 });
}
function tick(dt) {
    if (N.bench) return N.bench.tick(dt); if (N.car) return drives(dt); if (aboard(dt)) return; N.t += dt; N.band.update(dt); if (input.pressed.interact || input.pressed.confirm) { input.pressed.interact = false; hop(); }
    steer(dt); horses(dt); if (N.mir) along2(dt); if (!N.far && N.p.z < -84.0 && N.p.x < -100 && !N.wash.slapping()) N.wash.slap(cut); fives(dt); story(dt); showers(); N.set.tick(dt); const b = N.band.beat(), me = { x: N.p.x, y: N.p.y, z: N.p.z, h: N.h }; N.line.step(dt, N.th, { ...me, ...N.line.lift(0, _l0) }, N.v); N.line.clasp(b, dt); she(dt); N.wash.tick(dt, N.t, b, N.p, N.u, N.v, N.roofs && N.p.y < 3 && !N.gone, N.men && N.men.lead);
    if (N.answer && N.t >= N.answer) { N.answer = 0; N.big = N.t + N.band.next(1); } if (N.big && N.t >= N.big) { N.big = 0; N.line.all4(1); stamp(1); rumble(0.9, 0.6, 220); N.bump = N.t; news("they answer"); }
    const c = ctx.car; world(N.p.x, 0, N.p.z, c.pos); c.vx = c.vz = c.vF = 0; c.obj.visible = false; A.updateEngine(0, 0, 0, 0, false, false); N.T.ears.update({ t: N.T.t, v: 0, row: 0, still: 1 }); hush();
}
/** Her own car stands there, with somebody's coat in it. Up to its door and on, or ✋ beside it, and she lets go. Without a word, and nobody minds. (With Mirel along it only stands there.) */
function aboard(dt) {
    N.tocar = false; if (N.mir || N.gone || N.snail || N.p.x < 129 || N.p.y > 1) { N.board = 0; return false; }
    // (how far from the car, whichever side of it she comes to; and from its door)
    const p = N.p, d = Math.hypot(Math.max(CAR.box[0] - p.x, 0), Math.max(p.z - CAR.box[1], 0)), door = Math.hypot(CAR.at[0] - p.x, CAR.at[1] - p.z) < 2.6; if (d > 4) { N.board = 0; return false; }
    // (where the stick points: at the car or not. Whoever means the car isn't lost at a wall, and the way home doesn't pull at her. A thumb that lifts for a moment still means it)
    const sx = input.moveX || 0, sy = -(input.moveY || 0), l = Math.hypot(sx, sy), Y = eye(), aim = l > 0.4 && Math.cos(Math.atan2(Math.sin(Y) * sy - Math.cos(Y) * sx, Math.cos(Y) * sy + Math.sin(Y) * sx) - Math.atan2(CAR.x - 0.5 - p.x, CAR.z - p.z)) > 0.45, near = d < 1.2 || door;
    if (aim) { N.tocar = true; N.lost = N.wall = N.stuck = 0; } if (aim && near) { N.v *= Math.exp(-dt * 14); N.board = (N.board || 0) + dt; } else N.board = Math.max(0, (N.board || 0) - dt * (l > 0.25 ? 2 : 0.5));
    if (!near || (N.far ? N.board < 1.4 : !((input.pressed.interact || input.pressed.confirm) && Math.hypot(CAR.at[0] - p.x, CAR.at[1] - p.z) < 1.9) && N.board < (door ? 0.3 : 0.9))) return false;          // (coming home they run toward it, and nobody gets in by accident, eight metres past the doors: there one has to mean it)
    input.pressed.interact = false;
    N.car = { t: 0, end: N.far }; facts().rg = 0; news("into the car"); const c = ctx.car, L = N.L; N.car0.visible = false; c.place(wx(CAR.x, CAR.z), wz(CAR.x, CAR.z), wH(-PI / 2)); c.vx = c.vz = c.vF = 0; c.syncObject && c.syncObject(); c.obj.visible = true; COAT.seat({ squashed: true }); L.hand = L.hand2 = null; L.feel("calm"); L.pose("stand", 0); c.showDriver(true); L.drive(c); N.pose = ""; if (!hear("late.cardoor")) A.sfxCarDoor && A.sfxCarDoor("shut"); N.shot = CARSHOT(ctx.camera.aspect < 1); return true;
}
/** They dance on without her; whoever was second is the first one now. */
function drives(dt) {
    const c = N.car; N.t += dt; c.t += dt; N.band.update(dt); N.idle = 9; { const p = N.p, w = c.t < 0.5 ? null : p.x > 131 && !c.round ? [130.5, -54.6] : (c.round = true, [100, -54.2]); N.v = lerp(N.v, w ? 4.2 : 0, tau(dt, 4)); if (w) { let a = wrap(Math.atan2(w[0] - p.x, w[1] - p.z) - N.h); if (a < -2 && p.z < CAR.box[1] && p.x > 131) a += PI * 2; N.h = wrap(N.h + cl(a, -3.4 * dt, 3.4 * dt));          // (beside the car: round the side where it isn't)
        p.x += Math.sin(N.h) * N.v * dt; p.z = Math.max(Math.min(-57.6, p.z + 3 * dt), p.z + Math.cos(N.h) * N.v * dt); posts(p); N.th.go(p.x, p.y, p.z); } } N.gates.tick(dt, N.p, N.band.beat()); N.set.tick(dt); const me = { x: N.p.x, y: N.p.y, z: N.p.z, h: N.h, on: 0 }; N.line.step(dt, N.th, { ...me, hop: 0, up: 0 }, N.v); N.line.clasp(N.band.beat(), dt); N.L.update(dt, {}); const k = ctx.car; k.vx = k.vz = k.vF = 0; if (N.men) march(N.men, dt);
    if (c.t > 0.9 && !c.on) { c.on = true; ctx.atmos.headlights(1); } if (c.t > 1.9 && !c.dark) { c.dark = true; N.band.hands(0); fade(1, 0.9); } if (c.t > 2.9) N.left = true; hush();
}
export const left = () => !!N && !!N.left;
/** Behind the sheet: four streets on, between somebody else's laundry. */
function cut() { const q = wayAt(M.cut + 0.3, {}); N.far = true; N.u = M.cut + 0.3; N.p.set(q.x, STREET, q.z); N.h = PI / 2; N.w = 0; N.yaw = PI / 2; N.th.jump(q.x, STREET, q.z, PI / 2); N.view = { t: 0, name: "burst", sec: 2.3, free: true, yaw: PI / 2, at: 1 }; N.snap = true; N.lit = N.litTo = 0; BUS.there = true; men(); news("out between the sheets"); if (!hear("ring.sheet")) noise(0.25, 0.2, 1400); }
/** Nobody who lives here goes for a walk through the wedding. */
function hush() { if (ctx.traffic && ctx.traffic.cars.length && N.t > (N.swept || 0)) { N.swept = N.t + 1.5; ctx.traffic.clear(); } const L = ctx.town.debug.LIFE; for (const p of L.people) { const o = p.p.obj, dx = o.position.x - ctx.car.pos.x, dz = o.position.z - ctx.car.pos.z; if (dx * dx + dz * dz < 70 * 70) o.visible = false; } }
/** What happens along the way. */
function story(dt) {
    // (somebody who dawdles where everybody is in the line already: then they come up with something themselves. Paper out of a window, or all of them jump)
    if (N.dry > 6.6 && !N.snail && !N.view && !N.bench) { const p = N.p, i = N.dull = (N.dull || 0) + 1; if (i % 2 && p.y < 1 && p.z > -64) { N.set.confetti(p.x + Math.sin(N.h) * 5, p.z + Math.cos(N.h) * 5); hear("ring.confetti", 0); news("confetti"); } else { N.big = N.t + N.band.next(1); hear("ring.cheer", 0.8, i % 4 ? 0.4 : -0.4); news("cheer"); } }
    N.line.gone = N.gone; if (N.gone && N.p.z > -18 && !N.once.has("lights")) { N.once.add("lights"); news("lights"); N.litTo = 1; N.big = N.t + N.band.next(1); hear("ring.cheer", 0.8, 0); }
    if (N.gone && N.p.z > 4 && !N.once.has("behind")) { N.once.add("behind"); news("behind"); N.view = { t: 0, name: "behind", sec: 3.8 }; }          // (once from in front: all of them, up the dark Parkway)
    if (N.gone && N.p.z > 88) { news("the bench"); N.bench = gather(over()); if (N.mir) N.mir.f.obj.removeFromParent(); return; }          // (from here on it's the bench's own scene: ringbench.js)
    const p = N.p, once = (k, f) => { if (!N.once.has(k)) { N.once.add(k); news(k); f && f(); } }; if (p.y > 0.6 && p.x < -80 && p.x > -100) once("boards", () => N.band.at("boards")); if (p.y > 6 && p.x < -104) once("roof", () => N.band.at("roof")); if (p.y > 6 && p.x < -110 && p.x > -150) once("back", () => { const q = N.band.lift(); N.view = { t: 0, name: "back", sec: 4.2, free: true, on: true }; N.litTo = 1; N.back = q.in; }); if (p.y > 5 && p.x < -156 && p.x > -178) once("bridge", () => { N.view = { t: 0, name: "bridge", sec: 3.4, free: true, on: true }; }); if (p.y > 5 && p.x < -201) once("the far roof", () => { N.big = N.t + N.band.next(1); hear("ring.cheer", 0.9, 0.3); });          // (the second roof is over, and all of it jumps)
    if (!N.roofs && !N.far && p.x < 56 && p.x > 30 && !N.once.has("train")) { N.once.add("train"); hear("ring.train"); }
    if (p.y > 1 && p.x < -222) once("down", () => N.band.at("boards")); if (p.y < 1.2 && p.x < -215 && p.z > -53 && N.roofs) once("mall", () => { N.view = ctx.camera.aspect < 1 ? { t: 0, name: "corner", sec: 4.4, free: true, yaw: N.yaw, near: true } : { t: 0, name: "mall", sec: 5.0, free: true, yaw: -0.05 }; }); if (p.y < 2 && p.x < -215) { if (!N.once.has("street")) { N.once.add("street"); N.band.at("street"); } } if (N.u > M.wash - 9 && !N.far && N.roofs && p.y < 1) once("laundromat"); if (!N.gone && !N.far && N.roofs && p.y < 1.2 && N.u > M.lamp + 9 && N.u < M.wash) once("all of them", () => { N.big = N.t + N.band.next(1); hear("ring.cheer", 0.7, -0.3); });      // (round the lamp post: there they all are, up to the roofs. And they see her)
    if (N.far && p.x > 8) once("bus", () => { N.honk = 0; hear("ring.bus", 0.4); }); if (N.far && p.x > 34) once("arch"); if (N.far && p.x > 62) once("race", () => { N.view = { t: 0, name: "tail", sec: 3.2, free: true, on: true }; }); if (N.far && p.x > 112) once("doors");
    if (N.far && p.x > 4 && p.x < 44 && p.z > -66) { const b = Math.floor(N.band.beat() / 2); if (b !== N.honk) { N.honk = b; if (!hear("ring.horns", cl((20 - p.x) / 14, -1, 1))) { tone(311, 0.16, "sawtooth", 0.05); tone(392, 0.16, "sawtooth", 0.045); } } }
    if (N.far) N.litTo = 0; N.lit = lerp(N.lit || 0, N.litTo || 0, tau(dt, N.litTo ? 1.1 : 0.7)); if (N.lit < 0.005) N.lit = 0; N.line.lit = N.lit; if (N.view && (N.view.t += dt) > N.view.sec) N.view = null; const m = N.men; if (m) march(m, dt);
}
/** The men's chain: along the avenue, round in front of the bus, and back beside her. s: how far its head has come. */
const TURN = (MEN.out - MEN.in) / 2, IN = MEN.far - MEN.x0, ROUND = PI * TURN;
function menAt(s, o = {}) { if (s < IN) { o.x = MEN.far - s; o.z = MEN.in; o.h = -PI / 2; } else if (s < IN + ROUND) { const f = (s - IN) / TURN; o.x = MEN.x0 - Math.sin(f) * TURN; o.z = MEN.in + TURN - Math.cos(f) * TURN; o.h = -PI / 2 + f; } else { o.x = MEN.x0 + s - IN - ROUND; o.z = MEN.out; o.h = PI / 2; } return o; }
function men() { N.men = { s: 58, t: 0, lead: null }; }
function march(m, dt) {
    const p = N.p, back = m.s > IN + ROUND, want = IN + ROUND + p.x - MEN.x0 + 1.6, v = back ? lerp(N.v, cl((want - m.s) * 1.2 + N.v, 0, N.v * 1.5), 0.8) : p.x < 6 && m.s > IN - 14 ? 1.2 : MEN.v * (m.s > IN - 4 ? cl((p.x - 10) / 20, 0.3, 1.25) : 1); m.v = lerp(m.v ?? MEN.v, v, tau(dt, 3)); m.s += m.v * dt; m.t += dt; const h = menAt(m.s, m.h_ || (m.h_ = {})); m.lead = m.s > IN - 2 ? menAt(m.s + 1.1, {}) : null; const long = MEN.n * MEN.gap, tail = menAt(Math.max(0, m.s - long), {}), d = Math.min(Math.abs(h.x - p.x), Math.abs(tail.x - p.x), h.x < p.x && tail.x > p.x ? 0 : 99); N.band.men(cl(1.05 - d / 45), cl((menAt(m.s - 8, {}).x - p.x) / 30, -1, 1)); if (back && !m.told) { m.told = true; }
}
const SHOWER = [[24, -56], [45, -58], [70, -57], [88, -57], [106, -57], [123, -59]];
function showers() { const p = N.p; if (!N.far || p.y > 1) return; for (const [x, z] of SHOWER) if (!N.once.has("c" + x) && p.x > x - 9) { N.once.add("c" + x); N.set.confetti(x, z); if (x > 60) news("confetti"); if (!hear("ring.confetti")) { noise(0.16, 0.16, 900); A.sfxPop && A.sfxPop(0.8); } } }
function controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); return true; }

// ── everybody else ──
const _L = new V3(), _R = new V3(), _o = {}, _u = {};
function crowd(cam) {
    const C = N.women, b = N.band.beat(); C.begin(cam); N.line.draw(b, N.far ? Math.max(N.u, M.cut) : N.roofs ? Math.max(N.u, M.back) : N.u, N.p);
    if (N.far && N.p.x > -12) for (let i = 0; i < ARCH.n; i++) for (const e of [-1, 1]) { const x = lerp(ARCH.x0, ARCH.x1, i / (ARCH.n - 1)), z = ARCH.z + e * ARCH.wide, sw = 0.05 * Math.sin(b * PI + i * 0.6), hp = N.line.lift(4 + i, _u).hop * 0.6 + 0.05 * Math.max(0, Math.sin(b * PI + i)); _L.set(x - 0.16 * e, 1.98 + hp + sw, ARCH.z + e * 0.02); _R.set(x + 0.16 * e, 1.98 + hp + sw, ARCH.z + e * 0.02); Object.assign(_o, { ph: b * 0.5, v: 0, twist: 0, hop: hp, glow: 0, ground: STREET, size: 1.16, L: _L, R: _R, turn: 0, cut: 0 }); C.put(N.line.n + i * 2 + (e > 0 ? 1 : 0), x, STREET, z, e > 0 ? PI : 0, _o); }
    C.end();
}
/** The men: the chain, a hand on the shoulder in front, the other one in the air; and those at the kerb, who clap. They answer every ripple with one of their own. */
function lads(cam) {
    const C = N.lads, m = N.men, b = N.band.beat(), n = Math.round(MEN.n * N.part), p = N.p, q = {}, f = {}; C.begin(cam); Object.assign(_o, { glow: 0, turn: 0, cut: 0, ground: STREET, size: 1 });
    if (m) for (let i = 0; i < n; i++) { const g = MEN.gap / N.part, s = m.s - i * g; if (s < 0) break; menAt(s, q); menAt(s + g * 0.82, f); const w = N.line.lift(12 + i * 0.7, _u), hp = w.hop * 0.9 + 0.05 * Math.max(0, Math.sin(b * PI)), c = Math.cos(q.h), sn = Math.sin(q.h), y = Math.sin(b * PI + (i % 2) * PI); _L.set(f.x + c * 0.02, STREET + 1.12 + hp, f.z - sn * 0.02); _R.set(q.x - c * 0.44 + sn * 0.16, STREET + 1.50 + 0.24 * y + hp, q.z + sn * 0.44 + c * 0.16); _o.ph = b; _o.v = m.v; _o.twist = -0.15; _o.hop = hp; _o.L = _L; _o.R = _R; _o.turn = m.told ? -0.25 : 0.25; C.put(i, q.x, STREET, q.z, q.h, _o); }
    N.look0.forEach((d, i) => { const far = Math.abs(d.x - p.x); if (N.far && BUS.there && d.z > -50 && d.x > 27 && d.x < 126 && false) return; const w = N.line.lift(far * 1.3, _u), a = Math.abs(Math.sin(b * PI + (i % 2) * PI)), c = Math.cos(d.h), sn = Math.sin(d.h), hp = 0.05 * Math.max(0, Math.sin(b * PI + i)) + w.hop * 0.6, y = lerp(1.18, 1.72, cl((i * 0.37) % 1 * 1.6 - 0.3 + w.up)), k = 0.03 + 0.17 * a; _L.set(d.x + c * k + sn * 0.3, STREET + y + hp, d.z - sn * k + c * 0.3); _R.set(d.x - c * k + sn * 0.3, STREET + y + hp, d.z + sn * k + c * 0.3); _o.ph = b * 0.5 + (i % 2) * 0.5; _o.v = 0; _o.twist = 0; _o.hop = hp; _o.L = _L; _o.R = _R; _o.turn = 0; C.put(n + i, d.x, STREET, d.z, d.h + cl(wrap(Math.atan2(p.x - d.x, p.z - d.z) - d.h), -0.6, 0.6) * cl((20 - far) / 8), _o); });
    C.end();
}

// ── the picture ──
const _e = new V3(), _l = new V3(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0), WARM = new THREE.Color("#b79ab0"), WARMG = new THREE.Color("#6a4c44");
/** On a straight stretch, when nobody steers, it goes to the side and down, so that the line comes into the picture as a curve and one sees faces; as soon as she steers it's behind her again. It stays on the road (that's how far the side goes). */
function look(dt, cam) {
    if (N.bench) { NEAR.value = SHOP.value = 0; return N.bench.look(dt, cam); }          // (at the bench everything is drawn: nobody looks through anything there)
    const p = N.p, tall = cam.aspect < 1, busy = N.idle < 0.5 && Math.abs(N.w || 0) > 0.5; N.calm = lerp(N.calm, busy ? 0 : 1, tau(dt, busy ? 2.4 : 0.8)); { const on = N.on ?? N.h, off = wrap(N.h - on), side = N.side || 0; N.yaw = N.snap ? N.h : wrap(N.yaw + wrap(on + cl(off, -1.6 - side, 1.6 + side) * lerp(0.45, 1, cl(side)) - N.yaw) * tau(dt, 1.5)); }      // (the picture looks where the street goes, and only half where she goes, unless somebody holds the stick to one side, then it goes round with her: up on the stick is always onward, and whoever turns round doesn't lose the way)
    N.cy = N.snap ? p.y : lerp(N.cy, p.y, tau(dt, 5));
    const m = N.low = lerp(N.low || 0, N.gone ? 1 : 0, tau(dt, 1.3)), up = cl((p.y - 0.4) / 2), k = N.calm * (1 - up * 0.7), D = lerp(tall ? 8.2 : 6.4, tall ? 8.0 : 5.9, k), lx = Math.cos(N.yaw), lz = -Math.sin(N.yaw); let th = lerp(tall ? 0.42 : 0.62, tall ? 0.66 : 1.08, k) * lerp(1, 0.4, m);
    // (how much room there is to her left before the kerb)
    const road = cl(2.5 - p.y) * (N.gone ? 0 : cl((p.x + 222) / 8)) * (p.z > -62.5 ? 1 : 0); if (road > 0 && Math.abs(lz) > 0.2) { const room = (lz > 0 ? -47.7 - p.z : p.z + 61.9) / Math.abs(lz); th = lerp(th, Math.min(th, Math.asin(cl((room - 0.1) / D, 0.16, 1))), road); } N.th_ = N.snap ? th : lerp(N.th_, th, tau(dt, 2.2)); th = N.th_; const y = N.yaw - th, H = lerp(lerp(tall ? 4.7 : 3.5, tall ? 3.3 : 2.25, k * cl((th - 0.3) / 0.5)), 2.0, m) - (N.far ? 0.9 * cl(1 - Math.abs(p.x - 45) / 14) : 0), s = Math.sin(y), c = Math.cos(y);
    _e.set(p.x - s * D, N.cy + H, p.z - c * D); _e.x = lerp(_e.x, Math.min(-238.1, Math.max(-242.6, _e.x)), m); if (road > 0) _e.z = lerp(_e.z, cl(_e.z, -61.9, -47.7), road); if (!N.roofs && p.x > 112) _e.z = Math.max(_e.z, -65.3);          // (in front of the porch posts of the Ballroom)
    const f = lerp(tall ? 0.4 : 1.6, tall ? -0.9 : 0.4, k); _l.set(p.x + Math.sin(N.yaw) * f, N.cy + (tall ? 0.7 : 0.95), p.z + Math.cos(N.yaw) * f); let fov = tall ? 64 : 54;
    // between the machines
    const in_ = N.far || !N.roofs || p.y > 1 || Math.abs(p.x + 186) > 7 ? 0 : cl((-62.5 - p.z) / 4); N.in_ = N.far ? 0 : lerp(N.in_ || 0, in_, tau(dt, 5)); if (N.in_ > 0.01) { const q = ease(N.in_), D2 = tall ? 5.0 : 4.5; _e.lerp(_t.set(cl(p.x - Math.sin(N.h) * D2 - 0.9, -187.9, -184.0), N.cy + 1.95, p.z - Math.cos(N.yaw) * D2), q); _l.lerp(_t.set(p.x, N.cy + 0.95, p.z - 1.5), q); fov = lerp(fov, tall ? 70 : 62, q); }
    // round the lamp post: from across the Parkway, with the boards behind it and everybody coming down them
    { const a = !N.gone && N.roofs && !N.far && p.y < 2 && N.u > M.corner && N.u < M.back + 7 ? 1 : 0; N.turn_ = N.snap ? a : lerp(N.turn_ || 0, a, tau(dt, a ? 3 : 1.1)); if (N.turn_ > 0.01) { const q = ease(N.turn_); _e.lerp(_t.set(tall ? -247 : -247.5, 3.3, tall ? -59 : -57.5), q); _l.lerp(_t.set(lerp(p.x, -234, 0.35), 1.5, lerp(p.z, -50, 0.35)), q); fov = lerp(fov, tall ? 66 : 50, q); } }
    const Q = N.snail; N.above = lerp(N.above || 0, Q ? 1 : 0, tau(dt, Q ? 2.0 : 1.5)); if (Q) N.sc = Q; if (N.above > 0.01 && N.sc) { const q = ease(N.above), C = N.sc.C, r = N.sc.wide; _e.lerp(_t.set(C.x - Math.sin(N.sy ?? (N.sy = N.yaw)) * (r + (tall ? 5.0 : 3.4)), (tall ? 11.5 : 7.8) + r * 0.3, C.z - Math.cos(N.sy) * (r + (tall ? 5.0 : 3.4))), q); _l.lerp(_t.set(C.x, 0.4, C.z), q); } else N.sy = null;
    const v = N.view; if (v) { const a = (v.at ?? 0) + (1 - (v.at ?? 0)) * ease(cl(v.t / 1.0)), q = a * (1 - ease(cl((v.t - v.sec + 1.1) / 1.1))), S0 = SHOT[v.name](p, tall, v.t); if (v.on && v.name !== "bridge") swing(p, S0, q, v); else { _e.lerp(S0[0], q); _l.lerp(S0[1], q); } if (!v.at && !v.on && !v.near) _e.y += Math.sin(PI * q) * 1.5; fov = lerp(fov, S0[2], q); }
    if (N.bump) { const a = N.t - N.bump; if (a < 0.5) _e.y += 0.10 * Math.exp(-a * 9) * Math.sin(a * 46); else N.bump = 0; } N.snap = false; if (N.shot) { const S0 = N.shot; _e.set(...S0[0]); _l.set(...S0[1]); fov = S0[2] || 55; } world(_e.x, _e.y, _e.z, cam.position); world(_l.x, _l.y, _l.z, _w); cam.quaternion.setFromRotationMatrix(_m.lookAt(cam.position, _w, UP)); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); lens(cam); lights(dt);
    const h = ctx.renderer.domElement.height; N.set.beat(N.band.beat(), h); N.women.glows.material.uniforms.h.value = h; crowd(cam); lads(cam);
}
const _t = new V3();
/** From behind her to in front of her: round her, never over her head. Always on round the same side. */
function swing(p, to, q, v) {
    const pol = (e, l) => { const x = e.x - p.x, z = e.z - p.z, a = l.x - e.x, b = l.z - e.z, r = Math.hypot(a, b); return [Math.atan2(x, z), Math.hypot(x, z), e.y, Math.atan2(a, b), Math.atan2(l.y - e.y, r), r]; }, A = pol(_e, _l), B = pol(to[0], to[1]), side = (k, d) => { d = wrap(d); const was = v[k]; if (was != null) while (d - was > PI) d -= 2 * PI; if (was != null) while (d - was < -PI) d += 2 * PI; return v[k] = d; };
    const d0 = side("da", B[0] - A[0]), d1 = side("db", B[3] - A[3]), a = A[0] + d0 * q, y = A[3] + (Math.sign(d1) === Math.sign(d0) || Math.abs(d1) < 1.2 ? d1 : d1 + 2 * PI * Math.sign(d0)) * q, r = lerp(A[1], B[1], q), pi = lerp(A[4], B[4], q), m = lerp(A[5], B[5], q);
    _e.set(p.x + Math.sin(a) * r, lerp(A[2], B[2], q) + 0.5 * Math.sin(PI * q), p.z + Math.cos(a) * r); _l.set(_e.x + Math.sin(y) * m, _e.y + Math.tan(pi) * m, _e.z + Math.cos(y) * m);
}
/** NOTHING BEFORE THE LENS: a street lamp, a sign, a branch that's nearer to it than she is isn't drawn (as if one had stepped round it); at the edge of that it comes and goes in dots. How near is measured along the ground, so that a lamp post is as near at its top as at its foot, and goes as one, foot and all. The ground stays. The town's own materials learn it once; everywhere else NEAR is 0. */
const NEAR = { value: 0 }, FLOOR = { value: 1 }, LOW = { value: 1 }, AHEAD = { value: new THREE.Vector2(0, 1) }, RAY = { value: new THREE.Matrix3() }, FROM = { value: new V3() }, ROOM = { value: new THREE.Vector4(...INSIDE) }, SHOP = { value: 0 }, SIZE = { value: new THREE.Vector2(1, 1) }, known = new WeakSet();
function glass(town, mine) {
    const theirs = new Set(), all = (o, f) => { if (f(o) === false) return; for (const c of o.children) all(c, f); }, mat = o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) theirs.add(m); }; all(ctx.scene, o => o === town ? false : mat(o)); mine.traverse(o => { if (o.isSkinnedMesh) mat(o); }); for (const d of N.line.start) if (d.folk) d.folk.obj.traverse(mat);          // (whatever somebody in the line also wears stays as it is)
    town.traverse(o => { let q = o; while (q) { if (q === mine) return; q = q.parent; } if (!(o.isMesh || o.isPoints)) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m || known.has(m) || theirs.has(m) || m.isShadowMaterial) continue; known.add(m); const was = m.onBeforeCompile, key = m.customProgramCacheKey, own = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey"), k0 = own ? null : String(was);
        m.onBeforeCompile = function (s, r) { was.call(this, s, r); Object.assign(s.uniforms, { rgNear: NEAR, rgRay: RAY, rgFrom: FROM, rgRoom: ROOM, rgIn: SHOP, rgFloor: FLOOR, rgLow: LOW, rgAhead: AHEAD, rgSize: SIZE }); s.fragmentShader = s.fragmentShader.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/, `uniform float rgNear, rgIn, rgFloor, rgLow; uniform vec2 rgAhead; uniform vec3 rgFrom; uniform mat3 rgRay; uniform vec4 rgRoom; uniform vec2 rgSize;
void main() { if (rgNear > 0.0 || rgIn > 0.0) { float rgD = 1.0 / gl_FragCoord.w; vec3 rgP = rgFrom + rgD * (rgRay * vec3(gl_FragCoord.xy / rgSize * 2.0 - 1.0, 1.0)); if (rgIn > 0.0 && rgP.y > 0.12 && rgP.y < 3.05 && rgP.x > rgRoom.x && rgP.x < rgRoom.z && rgP.z > rgRoom.y && rgP.z < rgRoom.w) discard; float rgH = dot(rgP.xz - rgFrom.xz, rgAhead); vec3 rgN = cross(dFdx(rgP), dFdy(rgP)); if (rgH < rgNear && (rgP.y > rgFloor || rgP.y > rgLow && abs(rgN.y) < 0.6 * length(rgN)) && smoothstep(rgNear, rgNear * 0.86, rgH) > fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453)) discard; }`); };
        m.customProgramCacheKey = function () { return (own ? key.call(this) : k0) + "|rgnear2"; }; m.needsUpdate = true;
    } });
}
function lens(cam) { const e = cam.matrixWorld.elements, t = Math.tan(cam.fov * PI / 360); const a = t * cam.aspect, o = toLocal(e[12], e[14]), ox = o.x, oz = o.z, L3 = (i, k) => { const q = toLocal(e[12] + e[i] * k, e[14] + e[i + 2] * k); return [q.x - ox, e[i + 1] * k, q.z - oz]; }, A = L3(0, a), B = L3(4, t), C = L3(8, -1); RAY.value.set(A[0], B[0], C[0], A[1], B[1], C[1], A[2], B[2], C[2]); FROM.value.set(ox, e[13], oz);          // (in the town's own metres)
    FLOOR.value = N.view && N.view.name === "bridge" ? 0.45 : N.p.y < 0.6 ? 0.26 : Math.max(0.45, N.p.y + 0.35); LOW.value = N.p.y < 0.6 ? 0.19 : FLOOR.value; { const f = -Math.hypot(C[0], C[2]) || -1; AHEAD.value.set(C[0] / -f, C[2] / -f); }
    // (the laundromat: what the town's own house has in there, walls and all, isn't there while she goes through)
    SHOP.value = N.roofs && !N.far && !N.gone && N.p.y < 1 && Math.abs(N.p.x + 186) < 9 && N.p.z < -62 ? 1 : 0;
    const d = (N.p.x - ox) * AHEAD.value.x + (N.p.z - oz) * AHEAD.value.y; const shop = N.roofs && !N.far && !N.gone && N.p.y < 1 && Math.abs(N.p.x + 186) < 11; N.clear = N.snap || N.clear == null ? 1 : lerp(N.clear, shop ? 0 : 1, 0.12); if (N.clear < 0.04) { NEAR.value = 0; return; }          // (not at the laundromat: there one looks in through the front)
    NEAR.value = N.car || d < 2 ? 0 : N.clear * Math.min(N.view && N.view.name === "bridge" ? 18 : 9.5, d * 0.97); }
/** Bulbs, shop windows, four hundred people: the night over this street is warm, and the one real light goes along with her. Up the mall it's blue again, and the light is at the bench. */
function lights(dt) {
    const p = N.p, k = N.warm = N.snap || N.warm == null ? 1 : lerp(N.warm, p.x < -216 && p.y < 2 ? (N.gone ? 0.5 * cl((82 - p.z) / 25) : 0.55) : 1, tau(dt, 1.2)), l = N.lamps.light, h = N.hemi; if (h && ++N.pics === 3) N.hemi0 = [h.color.clone(), h.groundColor.clone(), h.intensity]; if (h && N.hemi0) { h.color.copy(N.hemi0[0]).lerp(WARM, 0.62 * k); h.groundColor.copy(N.hemi0[1]).lerp(WARMG, 0.7 * k); h.intensity = N.hemi0[2] * (1 + 0.55 * k); }
    if (k < 0.06) { l.position.set(-240.3, 2.95, 101); l.color.set("#fff1d6"); l.intensity = 4.2 * (1 - k * 16); l.distance = 14; } else { const s = Math.sin(N.yaw), c = Math.cos(N.yaw), in_ = N.in_ || 0; l.position.set(p.x - s * 2.4 + c * 2.6, p.y + lerp(3.3, 2.7, in_), p.z - c * 2.4 - s * 2.6); l.color.set("#ffb56a").lerp(_c.set("#f4fff8"), in_); l.intensity = lerp(13, 9, in_) * k; l.distance = 17; }
}
const _c = new THREE.Color();
/** back: over the roof, down the boards and along the avenue: her own way, with everybody on it. mall: at the lamp post. burst: they come out between the sheets. */
const CARSHOT = tall => tall ? [[131.2, 2.9, -53.2], [135.6, 0.95, -60.0], 48] : [[131.4, 2.6, -53.8], [135.4, 1.0, -60.0], 40];
const SHOT = {
    // the same, upright: there it doesn't fly on ahead (she'd be gone, and the thumb wouldn't know whom it's steering). From behind her, and up the Parkway goes on over her head. Never into the lamp post
    corner: p => { const a = Math.atan2(-240.4 - p.x, 2 - p.z), s = Math.sin(a), c = Math.cos(a), e = new V3(Math.min(-222.8, p.x - s * 6.2 + 2.0), p.y + 3.5, p.z - c * 6.2), dx = e.x - LAMP[0], dz = e.z - LAMP[1], d = Math.hypot(dx, dz); if (d < 1.5) { e.x = LAMP[0] + (dx / d || 1) * 1.5; e.z = LAMP[1] + (dz / d || 0) * 1.5; } if (N && N.view) N.view.yaw = a; return [e, new V3(p.x + s * 9 + 1.6, p.y + 1.5, p.z + c * 9), 60]; },
    mall: (p, tall, t) => { const k = ease(cl((t - 0.7) / 2.4)); return [new V3(-238.9, 2.35, lerp(-55.5, -52.2, cl(t / 5))), new V3(lerp(-236.8, -240.1, ease(cl(t / 1.8))), 2.35, 20), lerp(tall ? 50 : 36, tall ? 24 : 13, k)]; },
    back: (p, tall) => tall ? [new V3(p.x - 10, p.y + 6.6, p.z - 0.5), new V3(p.x + 16, p.y - 0.4, p.z + 2.6), 66] : [new V3(p.x - 7, p.y + 5.6, p.z + 3.5), new V3(p.x + 20, p.y - 1.5, p.z + 8), 58],
    // from down in the side street: the bridge, and all of them on it against the sky
    bridge: (p, tall, t) => tall ? [new V3(lerp(-174.5, -177.5, cl(t / 3.4)), 1.7, -66.5), new V3(p.x + 2.2, 6.7, -74), 58] : [new V3(lerp(-166, -169.5, cl(t / 3.4)), 1.6, -55.5), new V3(lerp(-161.5, -166, cl(t / 3.4)), 6.9, -74), 46],
    // the way home, from in front and above: she, the arch, the bus, and everybody who's still coming
    tail: (p, tall, t) => tall ? [new V3(p.x + 8.8, 4.2 + t * 0.5, p.z + 2.0), new V3(p.x - 14, -0.6, p.z + 0.9), 62] : [new V3(p.x + 6.6, 3.9 + t * 0.5, -53.4), new V3(p.x - 14, 0.4, -57.6), 52],
    behind: (p, tall, t) => [new V3(p.x + (tall ? 0.6 : 1.5), 2.3 + t * 0.35, p.z + (tall ? 7.2 : 5.6) + (N && N.mir ? 2.6 : 0)), new V3(p.x - (tall ? 0.2 : 0.8), 1.2, p.z - 5), tall ? 62 : 50],
    burst: (p, tall, t) => [new V3(tall ? 0.4 : -0.4, 1.5, tall ? -78.9 : -78.3), new V3(lerp(-8.5, -4.5, cl(t / 2)), 1.0, -81.4), tall ? 66 : 54],
};
/** Whoever takes over at the bench gets everybody, where they are just now (ringbench.js). */
export const over = () => ({ mirel: N.mir ? { folk: N.mir.f, x: N.mir.x, y: N.mir.y, z: N.mir.z, h: N.mir.h } : null, W: N.W, root: N.root, women: N.women, folk: Object.fromEntries(N.line.start.filter(d => d.folk).map(d => [d.name, d.folk])), lulu: N.L, line: N.line.list(), band: N.band, tier: ctx.gfx && ctx.gfx.tier });
function dispose() {
    const n = N; N = null; if (!n) return; if (n.bench && n.bench.dispose) n.bench.dispose(); MUSIC.leave(); n.band.men(0); BUS.there = false; if (n.hemi0) { n.hemi.color.copy(n.hemi0[0]); n.hemi.groundColor.copy(n.hemi0[1]); n.hemi.intensity = n.hemi0[2]; } n.line.dispose(); n.women.dispose(); n.lads.dispose(); n.wash.free(); n.set.free(); n.gates.free(); NEAR.value = SHOP.value = 0; if (n.before) ctx.scene.onBeforeRender = n.before; n.lamps.free(); n.root.removeFromParent(); input.stick2d = false; document.body.classList.remove("lulu-interior"); ctx.car.obj.visible = true; ctx.car.showDriver(true);
}
addTouchButton({ id: "rgHop", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!N && !N.bench });
export const look_ = dt => look(dt, ctx.camera);
export const dbg = { near: () => Math.max(NEAR.value, SHOP.value), GO, ground, WAY, S, M, LONG, wayAt, BOARDS, LAMP, GROUPS };
