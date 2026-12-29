// features/fivemin/ringstreet.js — "FOUR HUNDRED" (chapter 3.8): the whole wedding goes round the block, and she's in front. She runs and leans; everybody behind her stands where she was a moment ago (ringway.js › Thread), so whatever she does goes
// through four hundred people like a wave through a rope: a bend, a hop. The hands held out at the kerb are clapped in passing. Whoever does nothing is led: up the boards, over the roofs, round the lamp post, home.
// Plays in parking.js' street as its guest (the bench up the mall is the real one). The figures: ringfolk.js. What's put up for tonight: ringset.js. The beat: ringband.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as A from "../../audio.js";
import { ensureModels, models } from "../../models.js";
import * as K from "./parking.js";
import * as P from "./props.js";
import * as FOLK from "./people.js";
import { tone, noise } from "../interiors/fx.js";
import { hear } from "./ears.js";
import { knit as FOLK_knit } from "./neighbors.js";
import { mirelTo } from "./stage.js";
import { lamps } from "./lamps.js";
import { wx, wz } from "../town/plan.js";
import { Crowd } from "./ringfolk.js";
import { Thread, ground, posts, WAY, S, LONG, wayAt, along, BOARDS, ROOF, STREET, LAMP, cl, lerp, ease } from "./ringway.js";
import { wedding } from "./ringset.js";
import { plain, BEAT } from "./ringband.js";
import { A as TUNE, notes, hz } from "./tune.js";
const V3 = THREE.Vector3, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), PI = Math.PI, SCALE = notes(TUNE).map(n => n[1]);
/** m/s: how fast it goes by itself, with the stick all the way, round a tight bend. gap: metres from one dancer to the next. wave: how many dancers a second a hop runs down the line. reach: how near a held-out hand has to be */
export const GO = { self: 4.75, top: 5.7, bend: 3.7, turn: 3.4, gap: 0.70, wave: 32, first: 20, all: 400, reach: 2.3, look: 5.4, idle: 0.35 };
/** Who comes out of which door: [from x, to x, z of the kerb, height, how many (of 400), rows deep]. Everybody who has been passed belongs to it. */
const DOORS = [[116, 101, -47.6, 0, 14, 1], [87, 66, -62.4, 0, 18, 1], [57, 34, -47.6, 0, 40, 2], [27, 5, -62.4, 0, 34, 2], [-4, -31, -47.6, 0, 48, 2], [-34, -56, -62.4, 0, 42, 2], [-60, -78, -47.6, 0, 40, 2], [-66, -76, -62.4, 0, 18, 2], [-103, -146, -79.4, ROOF, 44, 1], [-101, -122, -68.8, ROOF, 24, 1], [-182, -219, -79.4, ROOF, 34, 1], [-214, -186, -68.8, ROOF, 24, 1]];
const COUNT = GO.first + DOORS.reduce((s, d) => s + d[4], 0);
/** Under the tracks: pairs with their hands up, everybody runs through. */
const ARCH = { x0: 35, x1: 55.5, n: 13, z: -51.3, wide: 0.98 };
/** The men come the other way, on the other side. from: how far ahead of her they turn up; gap: from one to the next. */
const MEN = { n: 88, v: 4.5, from: 62, gap: 0.76, z: x => lerp(-55.7, -55.2, ease(cl((-52 - x) / 18))) };
/** Up the mall, to the bench: whoever holds the stick that way at the corner. */
const MALL = [[-226.5, -52], [-228.4, -45], [-233, -40.5], [-238, -37.5], [-240.9, -32], [-241.3, -20], [-239.8, 0], [-241.3, 22], [-239.8, 42], [-241.3, 62], [-239.8, 82], [-240.2, 97]];
function up(p) { let b = 0, bd = 1e9; MALL.forEach(([x, z], i) => { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = i; } }); const n = MALL[b][1] <= p.z + 1.5 ? Math.min(MALL.length - 1, b + 1) : b; return MALL[n]; }
let N = null; export const now = () => N;
const rnd = i => { const q = Math.sin(i * 53.7 + 11.3) * 43758.5453; return q - Math.floor(q); };
export const need = () => Promise.all([K.need(), FOLK.ready("lulu"), ensureModels(["foot_bus"]).catch(() => { /* they walked */ })]);

export function make(W, o = {}) {
    const p = K.make(W, { sky: "night", weather: ["clear", 1], night: true, clear: pc => Math.abs(pc.z + 55) < 8.5 && pc.x > -262 && pc.x < 140 || pc.x > -234 && pc.x < -219 && pc.z > -62 && pc.z < -28, at: ["Avenue M", 0, 0, 0, -1] });
    const T = K.now(), low = ctx.gfx && ctx.gfx.tier === "low", part = low ? 0.5 : 1; for (const q of T.cars) if (q.z < -23) q.hole = 0; K.solids(true); mirelTo("none"); W.mode = "none"; T.radio = null; T.toot = T.ans = null; const root = new THREE.Group(); root.name = "rg"; T.town.root.add(root);
    N = { W, T, root, t: 0, L: T.lulu, set: wedding(), lamps: lamps(T.town.root, T.spot), band: o.band ? o.band() : plain(), th: new Thread(GO.all * GO.gap + 60), p: new V3(), v: 0, h: PI, u: 0, idle: 9, hop: 0, waves: [], five: 0, combo: 0, comboT: 0, cam: new V3(), look: new V3(), yaw: 0, snap: true, part, gap: GO.gap / part * (low ? 0.62 : 1), log: [], hold: null, view: null, men: null, once: new Set() };
    N.women = new Crowd({ n: Math.ceil(COUNT * part) + 4 + ARCH.n * 2, near: low ? 10 : 22, shadow: !low }); root.add(N.set.g, N.women.group); { const [, , pool] = N.lamps.g.children, w = N.lamps.white; N.lamps.g.position.y = -0.72; pool.position.y = 0.72; T.spot.lamp.position.y -= 0.72; w.children[2].position.y += 0.72; for (const q of [N.lamps.g, w]) q.traverse(m => { if (m.material) { m.material.fog = false; m.material.needsUpdate = true; } }); }          // (a head shorter than by day: the trees would hang in front of them)
    T.spot.her.obj.visible = false; T.spot.red.visible = true;
    N.lads = new Crowd({ n: Math.round(MEN.n * part), near: low ? 6 : 14, men: true, shadow: !low }); root.add(N.lads.group); if (models.foot_bus) { const b = models.foot_bus.clone(true); b.position.set(-75.6, 0, -37.2); b.rotation.y = PI; root.add(b); }
    // who waits where
    N.d = []; const first = Math.round(GO.first * part); for (let i = 0; i < first; i++) N.d.push({ i, in: 1, join: -1e9, spot: null });
    DOORS.forEach((D, g) => { const [x0, x1, z, y, c, rows] = D, n = Math.round(c * part); for (let i = 0; i < n; i++) { const r = i % rows, k = (Math.floor(i / rows) + 0.5 + (r ? 0.5 : 0)) / Math.ceil(n / rows), out = z > -55 ? 1 : -1; N.d.push({ i: N.d.length, g, in: 0, join: 0, spot: { x: lerp(x0, x1, cl(k)) + (rnd(i + g * 60) - 0.5) * 0.35, y: y || STREET, z: z + (y ? 0 : out * (r * 0.95 + rnd(i * 3 + g) * 0.25)), h: (y ? z < -74 : z < -55) ? 0 : PI, row: r }, met: false }); } });
    N.groups = DOORS.map((D, g) => ({ g, x: (D[0] + D[1]) / 2, x0: Math.max(D[0], D[1]), z: D[2], y: D[3], on: false })); N.hands = N.d.map(() => new V3()); N.inN = first;
    const L = N.L; L.leave(); L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; root.add(L.obj); L.obj.visible = true; L.feel("laugh"); L.confetti(true); L.pose("walk", 0);
    { if (!W.mirel) { mirelTo("wait"); mirelTo("none"); W.mode = "none"; } const M = N.M = W.mirel; FOLK_knit(M); T.spot.g.add(M.obj); M.obj.visible = true; M.obj.position.set(K.PK.bench[0], 0.05, K.PK.bench[1] + 0.45); M.obj.rotation.set(0, PI / 2, 0); M.pose("bench", 0); M.update(0, {}); }          // (she's where she is. One sees it, or one doesn't)
    place(o.at || 0); T.guest = { tick, look, controls, dispose }; ctx.atmos.headlights(0); input.stick2d = true; document.body.classList.add("lulu-interior"); N.band.start(); N.band.hands(first); return p;
}
/** She stands at s metres of the way, and the line behind her has come along it. */
export function place(s) {
    const pts = []; for (let q = 9; q > 0; q -= 1) pts.push([128.25, STREET, -67 - q * 2]); const p = {}; let y = STREET; for (let q = 0; q <= s; q += 0.4) { wayAt(q, p); const g = ground(p.x, p.z, y); if (g != null) y = g; pts.push([p.x, y, p.z]); } N.th.lay(pts); const e = pts[pts.length - 1], b = wayAt(s + 1, {}); N.p.set(e[0], e[1], e[2]); N.h = Math.atan2(b.x - e[0], b.z - e[2]); N.yaw = N.h; N.u = s; N.v = GO.self; N.snap = true;
    for (const g of N.groups) { g.on = false; } for (const d of N.d) if (d.spot) { d.in = 0; d.met = false; } N.inN = N.d.filter(d => !d.spot).length; N.roofs = s > S[25]; for (const g of N.groups) { let best = 1e9; for (let q = 0; q < s; q += 2) { wayAt(q, p); best = Math.min(best, Math.hypot(p.x - g.x, p.z - g.z)); } if (best < 13) meet(g, true); }
}
/** They've been passed: they belong to it. Each finds her place where the line is long enough, when it comes by. */
function meet(g, quiet) {
    if (g.on) return; g.on = true; for (const d of N.d) if (d.g === g.g) { d.in = 1; d.i = N.inN++; let bs = 0, bd = 1e9; const q = {}; for (let s = Math.max(0, N.th.head - 130); s < N.th.head; s += 0.5) { N.th.at(s, q); if (Math.abs(q.y - d.spot.y) > 1.5) continue; const e = (q.x - d.spot.x) ** 2 + (q.z - d.spot.z) ** 2; if (e < bd) { bd = e; bs = s; } } d.join = quiet ? -1e9 : bs; d.t0 = N.t; }
    N.band.hands(Math.round(N.inN / N.part)); if (!quiet) { hear("ring.cheer", 1, 0); N.waves.push({ t: N.t, k: 0.5, from: 0 }); }
}

// ── she ──
/** The stick, as the picture stands: up is away from whoever looks. */
function steer(dt) {
    const p = N.p, x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)); if (l > 0.25 && (!N.view || N.view.free)) N.idle = 0; else N.idle += dt; if (N.lost > 0) { N.lost -= dt; N.idle = 9; }
    const a = along(p.x, p.z, N.u, 9); if (a.d > 11) { const at = p.x < -214 && N.u < S[30] ? S[WAY.findIndex(q => q[0] === -226.5)] : !N.roofs && p.x > -108 ? S[19] - 1 : p.x < -100 && !N.roofs ? S[40] : null; if (at != null) N.u = at; else { let b = null; for (let s = S[40]; s < LONG; s += 2) { const q = wayAt(s, {}), d = Math.hypot(q.x - p.x, q.z - p.z); if (!b || d < b.d) b = { s, d }; } N.u = b.s; } } else N.u = Math.max(a.s, N.u - (N.idle < 1 ? 9 : 0)); if (p.y > 5 && p.x < -150) N.roofs = true;
    const corner = p.x < -216 && p.y < 1.3 && p.z > -53 && N.roofs !== false; if (corner && !N.gone) { const Y = N.view && N.view.free ? N.view.yaw : N.yaw, a0 = Math.atan2(Math.sin(Y) * y - Math.cos(Y) * x, Math.cos(Y) * y + Math.sin(Y) * x); N.north = l > 0.4 && Math.abs(wrap(a0 + 0.1)) < 0.95 ? (N.north || 0) + dt : Math.max(0, (N.north || 0) - dt * 2); if (p.z > -34) { N.gone = true; N.view = null; } } else if (!N.gone) N.north = 0;
    const g0 = N.gone || N.north > 0.3, w0 = g0 ? up(p) : null, w = g0 ? { x: w0[0], z: w0[1] } : wayAt(N.u + 3.6, {}), way = Math.atan2(w.x - p.x, w.z - p.z); const home = N.u > S[41] ? 1.3 : 1; let to = way, fast = GO.self * home; if (N.idle < GO.idle) { const Y = N.view && N.view.free ? N.view.yaw : N.yaw, c = Math.sin(Y), s = Math.cos(Y), dx = c * y - s * x, dz = s * y + c * x; to = Math.atan2(dx, dz); const off = wrap(way - to), pull = g0 ? 0.75 : p.y > 1 ? 0.42 : 0.22; if (Math.abs(off) < 1.2) to += off * pull; fast = lerp(GO.bend, GO.top * (home > 1 ? 1.15 : 1), l) - (Math.abs(off) > 2 ? 1 : 0); }
    const da = wrap(to - N.h), r = GO.turn * (N.idle < GO.idle ? 1.12 : 1); N.w = lerp(N.w || 0, cl(da * 4.2, -r, r), tau(dt, 12)); N.h = wrap(N.h + N.w * dt); fast -= Math.min(1.4, Math.abs(N.w) * 0.42); N.v = lerp(N.v, fast, tau(dt, 3.2));
    const nx = p.x + Math.sin(N.h) * N.v * dt, nz = p.z + Math.cos(N.h) * N.v * dt; let g = ground(nx, nz, p.y); if (g == null && p.y > 0.3 && p.y < 1.5) g = ground(nx, nz, STREET); if (g != null) { p.x = nx; p.z = nz; p.y = lerp(p.y, g, tau(dt, 20)); N.wall = 0; }
    else { const gx = ground(nx, p.z, p.y), gz = ground(p.x, nz, p.y); if (gx != null) { p.x = nx; p.y = gx; N.h = wrap(N.h + wrap((Math.sin(N.h) > 0 ? PI / 2 : -PI / 2) - N.h) * tau(dt, 7)); } else if (gz != null) { p.z = nz; p.y = gz; N.h = wrap(N.h + wrap((Math.cos(N.h) > 0 ? 0 : PI) - N.h) * tau(dt, 7)); } else N.h = wrap(N.h + wrap(way - N.h) * tau(dt, 6)); if ((N.wall = (N.wall || 0) + dt) > 0.7) { N.lost = 0.8; N.wall = 0; } }
    const q = { x: p.x, y: p.y, z: p.z }; posts(q); if (ground(q.x, q.z, p.y) != null) { p.x = q.x; p.z = q.z; } N.th.go(p.x, p.y, p.z);
}
/** The hop: everybody does it, one after the other. On the beat it goes higher. */
function hop() { if (N.t - (N.hopT ?? -9) < 0.42) return; const b = N.band.beat(), off = Math.abs(b - Math.round(b)) * BEAT, on = off < 0.11; N.hopT = N.t; N.waves.push({ t: N.t, k: on ? 1 : 0.7, from: 0, on }); if (N.waves.length > 6) N.waves.shift(); rumble(on ? 0.5 : 0.2, 0.3, on ? 90 : 50); A.sfxJump && A.sfxJump(0.4); if (on) N.beats = (N.beats || 0) + 1; else N.beats = 0; }
/** How high dancer i is just now, and how much her arms are up. */
const _h = { y: 0, up: 0 };
function lifts(i) { let y = 0, up = 0; for (const w of N.waves) { const a = N.t - w.t - i / GO.wave; if (a < 0 || a > 0.9) continue; if (a < 0.40) y = Math.max(y, w.k * 0.46 * Math.sin(PI * a / 0.40)); up = Math.max(up, w.k * (a < 0.12 ? a / 0.12 : 1 - (a - 0.12) / 0.78)); } _h.y = y; _h.up = up; return _h; }
/** Hands held out at the kerb. */
function fives(dt) {
    N.comboT += dt; const p = N.p; let best = null, bd = 3.4; for (const d of N.d) { if (!d.spot || d.gone) continue; const dx = d.spot.x - p.x, dz = d.spot.z - p.z; if (Math.abs(d.spot.y - p.y) > 1 || Math.abs(dx) > 4) continue; const q = Math.hypot(dx, dz); if (!d.met && q < GO.reach) { d.met = true; d.hopT = N.t; N.combo = N.comboT < 1.3 ? N.combo + 1 : 0; N.comboT = 0; N.five = 0.22; N.clap = d; if (!hear("ring.hand", N.combo)) { noise(0.04, 0.10, 1900); tone(hz(SCALE[N.combo % SCALE.length] + 12), 0.10, "triangle", 0.07); } rumble(0.1, 0.35, 35); } if (q < bd && (d.met ? N.t - d.hopT < 0.16 : true)) { bd = q; best = d; } }
    N.near = best; for (const g of N.groups) if (!g.on && Math.abs(g.y - p.y) < 1 && Math.abs(p.z - g.z) < 13 && p.x < g.x0 + 1.5 && p.x > Math.min(DOORS[g.g][0], DOORS[g.g][1]) - 4) meet(g);
}

// ── everybody ──
const _a = {}, _b = {}, _L = new V3(), _R = new V3(), _o = {};
function crowd(cam) {
    const C = N.women, b = N.band.beat(), head = N.th.head, gap = N.gap, n = N.inN, H = N.hands; C.begin(cam); const lit = N.lit || 0, slow = N.v; const D = N.d;
    // where hands meet: between one and the next, up and down with the beat, and high when a hop comes by
    const pos = N.pos || (N.pos = D.map(() => ({ x: 0, y: 0, z: 0, h: 0, hop: 0, on: 0 })).concat([{ x: 0, y: 0, z: 0, h: 0, hop: 0, on: 1 }])), by = N.by || (N.by = []); by.length = n; for (const d of D) if (d.in) by[d.i] = d; const me = pos[D.length]; me.x = N.p.x; me.y = N.p.y; me.z = N.p.z; me.h = N.h; me.hop = N.hop;
    for (let i = 0; i < n; i++) {
        const d = by[i], q = pos[i], s = head - (i + 1) * gap - 0.12; if (!d) { q.on = 0; continue; } N.th.at(s, _a); const w = lifts(i + 1); q.hop = w.y; q.up = w.up; let k = 1; if (d.spot && !d.gone) { k = cl((s - d.join) / 5.5); if (d.t0 != null && d.join > -1e8 && s < d.join) k = 0; if (k >= 1) d.gone = true; } if (s < 0) { q.on = 0; q.out = true; continue; } q.out = false;
        if (k < 1) { const e = ease(k), S0 = d.spot; if (k <= 0) { q.on = 0; q.wait = true; continue; } q.wait = false; q.x = lerp(S0.x, _a.x, e); q.y = lerp(S0.y, _a.y, e); q.z = lerp(S0.z, _a.z, e); q.h = S0.h + wrap(_a.h - S0.h) * Math.min(1, e * 2); q.on = e > 0.8 ? 1 : 0; } else { q.wait = false; q.x = _a.x; q.y = _a.y; q.z = _a.z; q.h = _a.h; q.on = 1; }
    }
    for (let i = 0; i < n; i++) { const q = pos[i], f = i ? pos[i - 1] : me; if (!by[i] || q.wait || q.out) continue; const u = (q.up || 0), m = Math.hypot(f.x - q.x, f.z - q.z); q.link = q.on && (f.on || !i) && m < 1.5; if (q.link) H[i].set((q.x + f.x) / 2, (q.y + f.y) / 2 + 0.80 + 0.10 * Math.sin(b * PI + i * 0.5) + (q.hop + f.hop) * 0.5 + 0.62 * u, (q.z + f.z) / 2); }
    for (let i = 0; i < n; i++) {
        const q = pos[i], d = by[i]; if (!d || q.wait || q.out) continue; const nx = i + 1 < n ? pos[i + 1] : null, c = Math.cos(q.h), s = Math.sin(q.h); _o.ph = b + (d.g || 0) * 0; _o.v = slow; _o.twist = -0.62; _o.hop = q.hop; _o.tilt = 0; _o.glow = 0; _o.spin = 0; _o.ground = q.y; _o.L = q.link ? H[i] : null; _o.R = nx && nx.link && !nx.wait ? H[i + 1] : null;
        if (lit > 0.01) { const g = cl(lit * 1.6 - i / n * 0.6); if (g > 0) { const sw = Math.sin(b * PI * 0.5 + i * 0.12) * 0.16; _R.set(q.x - c * 0.20 + sw * c, q.y + lerp(0.8, 1.72, g) + q.hop, q.z + s * 0.20 - sw * s); if (_o.R) _R.lerp(_o.R, 1 - g); const f = i ? pos[i - 1] : me; if (_o.L) { _L.set(f.x + (q.x - f.x) * 0.18, f.y + 0.98 + f.hop, f.z + (q.z - f.z) * 0.18).lerp(_o.L, 1 - g); _o.L = _L; } _o.R = _R; _o.glow = g; } }
        else if (!_o.R && q.on) { const u = Math.sin(b * PI) * 0.1; _R.set(q.x - s * 0.25 - c * 0.18, q.y + 1.45 + u + q.hop, q.z - c * 0.25 + s * 0.18); _o.R = _R; }
        C.put(d.k ?? (d.k = D.indexOf(d)), q.x, q.y + 0, q.z, q.h, _o);
    }
    // whoever still waits: claps, steps from foot to foot, holds a hand out when she comes
    for (let j = 0; j < D.length; j++) {
        const d = D[j]; if (!d.spot || d.gone) continue; if (d.in && pos[d.i] && !pos[d.i].wait) continue; const S0 = d.spot, dx = N.p.x - S0.x, dz = N.p.z - S0.z, far = Math.hypot(dx, dz), c = Math.cos(S0.h), s = Math.sin(S0.h), hp = d.hopT != null && N.t - d.hopT < 0.42 ? 0.34 * Math.sin(PI * (N.t - d.hopT) / 0.42) : d.in ? 0.10 * Math.max(0, Math.sin(b * PI + j)) : 0, cp = Math.abs(Math.sin(b * PI)) * 0.16, up = d.in ? 1.30 : 1.02;
        _o.ph = b * 0.5 + (j % 2) * 0.5; _o.v = 0; _o.twist = 0; _o.hop = hp; _o.glow = 0; _o.ground = S0.y; const T0 = (x, y, z, out) => out.set(S0.x + c * x + s * z, S0.y + y + hp, S0.z - s * x + c * z); T0(0.03 + cp, up, 0.26, _L); T0(-0.03 - cp, up, 0.26, _R); const r = S0.row ? 0 : cl((7.5 - far) / 3) * (d.met && N.t - (d.hopT || 0) > 0.3 ? 0 : 1), h = S0.h + cl(wrap(Math.atan2(dx, dz) - S0.h), -0.7, 0.7) * cl((14 - far) / 5);
        if (r > 0) { T0(-0.10, 1.05, 0.62, _a.v || (_a.v = new V3())); _R.lerp(_a.v, r); } if (lit > 0.01) { T0(-0.20 + Math.sin(b * PI * 0.5 + j) * 0.1, 1.72, 0.10, _a.v || (_a.v = new V3())); _R.lerp(_a.v, lit); _o.glow = lit; } _o.L = _L; _o.R = _R; C.put(j, S0.x, S0.y, S0.z, h, _o);
    }
    if (N.roofs && N.p.y < 1 && N.p.x > -60) for (let i = 0; i < ARCH.n; i++) for (const e of [-1, 1]) { const x = lerp(ARCH.x0, ARCH.x1, i / (ARCH.n - 1)), z = ARCH.z + e * ARCH.wide, sw = 0.05 * Math.sin(b * PI + i * 0.6), hp = lifts(4 + i).y * 0.6 + 0.05 * Math.max(0, Math.sin(b * PI + i)); _L.set(x - 0.16 * e, 1.98 + hp + sw, ARCH.z + e * 0.02); _R.set(x + 0.16 * e, 1.98 + hp + sw, ARCH.z + e * 0.02); _o.ph = b * 0.5; _o.v = 0; _o.twist = 0; _o.hop = hp; _o.glow = 0; _o.ground = STREET; _o.size = 1.16; _o.L = _L; _o.R = _R; C.put(D.length + i * 2 + (e > 0 ? 1 : 0), x, STREET, z, e > 0 ? PI : 0, _o); } _o.size = 1;
    C.end();
}
/** The men's chain: a hand on the shoulder in front, the other one in the air. They answer every hop with one of their own. */
function lads(cam) {
    const C = N.lads, m = N.men; C.group.visible = !!m && m.x > -1e3; if (!C.group.visible) return; C.begin(cam); const b = N.band.beat(), n = C.n; for (let i = 0; i < n; i++) {
        const x = m.x + i * MEN.gap / N.part, z = MEN.z(x), zz = MEN.z(x - 0.3), h = Math.atan2(-0.3, zz - z), w = lifts(12 + i * 0.7), hp = w.y * 0.9 + 0.05 * Math.max(0, Math.sin(b * PI)), c = Math.cos(h), s = Math.sin(h); if (x < -214 || x > 34 && m.t < 3 && x > m.x + 200) continue; const q = MEN.gap / N.part * 0.82; _L.set(x + s * q + c * 0.02, STREET + 1.12 + hp, z + c * q - s * 0.02); const p = Math.sin(b * PI + (i % 2) * PI); _R.set(x - c * 0.44 + s * 0.16, STREET + 1.50 + 0.24 * p + hp, z + s * 0.44 + c * 0.16); _o.ph = b; _o.v = MEN.v; _o.twist = -0.15; _o.hop = hp; _o.glow = 0; _o.ground = STREET; _o.L = _L; _o.R = _R; C.put(i, x, STREET, z, h, _o);
    } C.end();
}
const _w = new V3(), world = (x, y, z, o = new V3()) => o.set(wx(x, z), y, wz(x, z));
function she(dt) {
    const L = N.L, p = N.p, w = lifts(0); N.hop = w.y; const o = L.obj; o.position.set(p.x, p.y + w.y, p.z); o.rotation.set(0, N.h, 0); const H = N.hands[0]; if (N.pos && N.pos[0].link) { world(H.x, H.y, H.z, _w); L.hand = { x: _w.x, y: _w.y, z: _w.z, w: 1, left: false }; } else L.hand = null;
    N.five = Math.max(0, N.five - dt); const d = N.near, c = Math.cos(N.h), s = Math.sin(N.h); let k = 0; if (d) { const dx = d.spot.x - p.x, dz = d.spot.z - p.z, l = Math.hypot(dx, dz) || 1; world(p.x + dx / l * 0.52, p.y + 0.98, p.z + dz / l * 0.52, _w); k = cl((3.4 - l) / 0.8); } if (k <= 0.02) { world(p.x + c * 0.26 + s * 0.14, p.y + 1.42 + 0.07 * Math.sin(N.band.beat() * PI) + w.y, p.z - s * 0.26 + c * 0.14, _w); k = 0.95; } const g = N.lh || (N.lh = _w.clone()); g.lerp(_w, tau(dt, 16)); if (g.distanceTo(_w) > 1.2) g.copy(_w); L.hand2 = { x: g.x, y: g.y, z: g.z, w: k, left: true };
    L.look(null); L.update(dt, { walk: N.v, wind: N.v * 0.7 });
}
function tick(dt) {
    N.t += dt; N.band.update(dt); const u = input.pressed.interact || input.pressed.confirm; if (u) { input.pressed.interact = false; hop(); }
    steer(dt); fives(dt); story(dt); showers(); N.set.tick(dt); she(dt); const c = ctx.car; world(N.p.x, 0, N.p.z, c.pos); c.vx = c.vz = c.vF = 0; c.obj.visible = false; A.updateEngine(0, 0, 0, 0, false, false); N.T.ears.update({ t: N.T.t, v: 0, row: 0, still: 1 }); hush();
}
/** Nobody who lives here goes for a walk through the wedding. */
function hush() { if (ctx.traffic && ctx.traffic.cars.length && N.t > (N.swept || 0)) { N.swept = N.t + 1.5; ctx.traffic.clear(); } const L = ctx.town.debug.LIFE; for (const p of L.people) { const o = p.p.obj, x = o.position.x, z = o.position.z, dx = x - ctx.car.pos.x, dz = z - ctx.car.pos.z; if (dx * dx + dz * dz < 70 * 70) o.visible = false; } }
/** What happens along the way: the phones on the roof, the look back, the lamp post, home. */
function story(dt) {
    const p = N.p, once = (k, f) => { if (!N.once.has(k)) { N.once.add(k); f(); } }; if (p.y > 6 && p.x < -104) once("roof", () => { N.band.at("roof"); }); if (p.y > 6 && p.x < -128 && p.x > -150) once("back", () => { const q = N.band.lift(); N.view = { t: 0, name: "back", sec: GO.look }; N.litTo = 1; N.back = q.in; }); if (p.y < 1.2 && p.x < -215 && p.z > -53) once("mall", () => { N.view = { t: 0, name: "mall", sec: 5.6, free: true, yaw: -0.05 }; }); if (p.y < 2 && p.x < -215) once("street", () => N.band.at("street"));
    if (p.x > -180 && p.y < 1 && N.roofs) N.litTo = 0; N.lit = lerp(N.lit || 0, N.litTo || 0, tau(dt, N.litTo ? 1.1 : 0.7)); if (N.lit < 0.005) N.lit = 0; if (N.view && (N.view.t += dt) > N.view.sec) N.view = null;
    const m = N.men; if (!m && N.roofs && p.y < 1 && p.x > -150 && p.x < 60) N.men = { x: p.x + MEN.from, t: 0 }; if (m) { m.x -= MEN.v * dt; m.t += dt; const mid = m.x + MEN.n * MEN.gap / 2, d = Math.max(0, Math.abs(mid - p.x) - MEN.n * MEN.gap / 2), k = cl(1 - d / 45); N.band.men(k, cl((mid - p.x) / 40, -1, 1)); if (m.x + MEN.n * MEN.gap < p.x - 75) N.men = { ...m, x: -1e4, v: 0 }; }
}
const SHOWER = [[-20, -53], [8, -53], [45, -51.3], [78, -53], [104, -54], [124, -57]];
function showers() { const p = N.p; if (!N.roofs || p.y > 1 || p.x < -60) return; for (const [x, z] of SHOWER) if (!N.once.has("c" + x) && p.x > x - 9) { N.once.add("c" + x); N.set.confetti(x, z); if (!hear("ring.confetti")) { noise(0.16, 0.16, 900); A.sfxPop && A.sfxPop(0.8); } } }
function controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); return true; }

// ── the picture ──
const _e = new V3(), _l = new V3(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0);
function look(dt, cam) {
    const p = N.p, tall = cam.aspect < 1; N.yaw = N.snap ? N.h : wrap(N.yaw + wrap(N.h - N.yaw) * tau(dt, 1.5)); const sd = N.side = N.snap && N.side == null ? 1 : lerp(N.side ?? 1, p.y > 1 && p.x > -200 && N.roofs || p.y > 5 && p.x > -200 || p.y < 1 && N.u > S[34] && p.x < -196 ? -1 : 1, tau(dt, p.x < -200 && p.y < 1 ? 1.6 : 0.7)), m = N.low = lerp(N.low || 0, N.gone ? 1 : 0, tau(dt, 1.3)), y = N.yaw + sd * (tall ? 0.42 : 0.66) * lerp(1, 0.42, m), D = tall ? 7.6 : 6.6, under = p.y < 3 ? Math.max(cl(1 - Math.abs(p.x - 45) / 13), N.roofs ? 1.9 * cl(1.6 - Math.abs(p.x + 224) / 7) : 0, 0) : 0, H = lerp(Math.max(1.9, lerp(tall ? 4.9 : 3.7, 3.0, under)), 2.0, m), s = Math.sin(y), c = Math.cos(y); N.cy = N.snap ? p.y : lerp(N.cy, p.y, tau(dt, 5));
    _e.set(p.x - s * D, N.cy + H, p.z - c * D); _e.x = lerp(_e.x, Math.min(-238.1, Math.max(-242.6, _e.x)), m); { const q = cl(2.5 - p.y) * cl((p.x + 214) / 6) * cl((122 - p.x) / 4); const z0 = _e.z; _e.z = lerp(z0, Math.min(-47.9, Math.max(-61.7, z0)), q); _e.y += 0.3 * Math.abs(_e.z - z0); } { const f = tall ? 1.2 : 1.6, a = Math.sin(N.yaw), b = Math.cos(N.yaw); _l.set(p.x + a * f, N.cy + (tall ? 0.7 : 1.0), p.z + b * f); } let fov = tall ? 64 : 54; const v = N.view; if (v) { const k = ease(cl(v.t / 1.0)) * (1 - ease(cl((v.t - v.sec + 1.1) / 1.1))); const S0 = SHOT[v.name](p, tall, v.t); _e.lerp(S0[0], k); _l.lerp(S0[1], k); _e.y += Math.sin(PI * k) * 1.5; fov = lerp(fov, S0[2], k); }
    N.snap = false; if (N.shot) { const S0 = N.shot; _e.set(...S0[0]); _l.set(...S0[1]); fov = S0[2] || 55; } world(_e.x, _e.y, _e.z, cam.position); world(_l.x, _l.y, _l.z, _w); cam.quaternion.setFromRotationMatrix(_m.lookAt(cam.position, _w, UP)); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const h = ctx.renderer.domElement.height; N.set.beat(N.band.beat(), h); N.women.glows.material.uniforms.h.value = h; crowd(cam); lads(cam);
}
/** Back over the roof, down the boards and along the avenue: her own way, with everybody on it. */
const SHOT = { mall: (p, tall, t) => [new V3(-239.5, tall ? 1.9 : 1.75, lerp(-55.5, -52.6, cl(t / 5))), new V3(lerp(-236.8, -240.3, ease(cl(t / 2.4))), 2.0, 20), lerp(tall ? 50 : 36, tall ? 36 : 25, ease(cl((t - 1.5) / 3.5)))], back: (p, tall) => tall ? [new V3(p.x - 10, p.y + 6.6, p.z - 0.5), new V3(p.x + 16, p.y - 0.4, p.z + 2.6), 66] : [new V3(p.x - 7, p.y + 5.6, p.z + 3.5), new V3(p.x + 20, p.y - 1.5, p.z + 8), 58] };
function dispose() {
    const n = N; N = null; if (!n) return; n.band.stop(); n.women.dispose(); n.lads.dispose(); n.set.free(); n.lamps.free(); n.root.removeFromParent(); input.stick2d = false; document.body.classList.remove("lulu-interior"); ctx.car.obj.visible = true; ctx.car.showDriver(true);
}
addTouchButton({ id: "rgHop", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!N });
export const look_ = dt => look(dt, ctx.camera);
export const dbg = { GO, ground, WAY, S, LONG, wayAt, BOARDS, LAMP };
