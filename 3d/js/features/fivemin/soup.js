// features/fivemin/soup.js — A BOWL OF SOUP (chapter 6.4; on sealine.js, played on soupset.js): Lakewood, the top of the ramp. Everybody's on the sidewalk in slippers, no power, flashlights. Dina hangs on Lulu's neck, a blanket, a bowl. Everything here is warm and it all works: she eats (✋), she sits down (the stick
// toward one), people come and hug her. The car key is in her other hand. Out there the beam lies on the empty water. ✋ PUT THE BOWL DOWN is all it needs, and nothing says so: there's a wall (the stick away from one, or when the bowl is empty), just wide enough for a bowl. "Back."
// Then the road back, alone, the gold under the wheels; and for eight seconds we're up there, at the pane, with Mirel's hand on the brass and two small yellow lights at the bend, as it went in chapter 5 (facts().waited: "once" | "again" | "five"). They move.
// Doing nothing: after 30 s the light, from far out: long, short, short ("That's for you."). After 60 s she puts it down by herself.
// ONE scene, three places: the street, the water and the lamp room (holdset.js, aloft.js) are all there from the start, so nothing loads between them.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { opens, need as all, when, wait, says, cut, headOf, fade, rumble, panOf, far, FOLK, X, LINE, cl, lerp, ease, tau, wrap, soft, sea } from "./sealine.js";
import * as F from "./neighbors.js";
import * as P from "./props.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { faces } from "./guard.js";
import { makeStreet, WALL, SEAT, TABLE } from "./soupset.js";
import { makeHold, ROAD } from "./holdset.js";
import * as ALOFT from "./aloft.js";
const V = THREE.Vector3, PI = Math.PI, sin = Math.sin, _a = new V(), _b = new V(), _q = new THREE.Quaternion();
/** at: the wall's middle (m from where the water begins), high: how far up · ask: so long till they ask about the lady, if she doesn't eat · sips: then the bowl is empty · light, down: seconds of nothing till the light says it, till she puts it down by herself · hug: when somebody comes · road, lamp: how long the road back and the lamp room are */
export const SOUP = { at: 99, high: 9, ask: 5, sips: 5, light: 30, down: 60, hug: [8, 19], road: 9.5, lamp: 8 };
const y = z => SOUP.high * ease((z - 45) / 42), x = z => (z > 0 ? -5 * ease(z / 90) : 9 * sin(z / 120));
// (a road that goes on: where she drives back it begins far from the shore)
const SHOT = {
    hug: { rel: "at", t: [[-0.02, 1.50, -0.85], [-0.13, 1.22, 1.5], 40], w: [[-0.05, 1.46, -0.75], [-0.13, 1.24, 1.5], 30], drift: [0, 0, 0.035] },
    bowl: { rel: "at", t: [[0.12, 1.62, -1.45], [0.23, 1.16, 1.5], 40], w: [[0.05, 1.56, -1.15], [0.16, 1.16, 1.5], 32] },
    all: { rel: "at", t: [[0.10, 1.68, -2.75], [0.0, 1.10, 1.7], 41], w: [[0.30, 1.58, -1.55], [0.04, 1.12, 1.8], 36] },
    wall: { rel: "at", t: [[-0.60, 1.82, 2.55], [0.10, 1.10, -1.6], 49], w: [[-0.80, 1.72, 2.15], [-0.30, 1.14, -1.6], 36] },
    puts: { rel: "at", t: [[-1.02, 1.52, 1.12], [-0.10, 0.99, 0.0], 43], w: [[-1.18, 1.42, 0.92], [-0.08, 1.02, 0.0], 30] },
    stays: { rel: "at", t: [[-0.34, 1.32, -1.35], [-0.24, 1.08, 1.6], 45], w: [[-0.34, 1.22, -1.05], [-0.14, 1.12, 1.6], 35] },
    road: { rel: "car", t: [[-1.3, 2.4, -7.6], [0.1, 1.2, 12], 52], w: [[-2.4, 1.9, -6.6], [0.6, 1.2, 12], 38], go: { secs: 8, late: 1.6, t: [[-4.5, 14, -27], [1.5, 0, 26], 50], w: [[-6, 11, -25], [2, 0, 24], 38] } },
};
Object.assign(X.NEEDS, { soup: ["rain-roof", "rain-ground", "tires-wet", "wipers", "sea-storm", "wind-low", "coin", "water-run", "key-hand", "car-unlock", "rain-glass", "lamp-hum", "on-brass", ...X.NEEDS.soupsound] });
const NEARBY = { hug: 0.55, bowl: 0.8, wall: 0.45, puts: 0.40, stays: 0.75 };
export const need = () => Promise.all([X.load("soup"), all("ima", "dina", "aunt", "knee", "cousin"), ALOFT.need()]);          // (waited for, a second and a half at most: its first sound belongs to its first picture, and was left out when it came later)

// ── how they stand ──
const hand = (h, e, f, p, g, th = 0.3) => ({ h, e, f, p, g, th }), two = (w, h, z, k = 1) => ({ L: hand([w, h, z], [1, -0.7, -0.5], [-0.62, 0.05, 0.78], [-0.62, 0.62, -0.45], 0.3, 0.2), R: hand([-w, h, z], [-1, -0.7, -0.5], [0.62, 0.05, 0.78], [0.62, 0.62, -0.45], 0.3, 0.2) });
// (the bowl on her left palm; the key in the other hand, half forgotten)
const PALM = hand([0.120, 0.985, 0.250], [1, -0.7, -0.5], [-0.70, 0.02, 0.70], [-0.10, 0.99, 0.06], 0.22, 0.1), KEYS = hand([-0.185, 0.985, 0.205], [-1, -0.5, -0.6], [0.30, 0.05, 0.95], [0.85, -0.45, -0.2], 0.85, 0.7);
const LULU = {
    soup: { spine: [0.03, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [0.02, 0, 0.04], L: PALM, R: KEYS },
    sip: { spine: [0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.10, 0, 0], L: hand([0.110, 1.265, 0.215], [1, -0.8, -0.1], [-0.78, 0.18, 0.60], [-0.05, 0.93, -0.36], 0.22, 0.1), R: KEYS },
    soupsit: { sit: true, hips: [0, -0.335, 0], spine: [0.08, 0, 0], chest: [0.09, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0.05], fL: [0.085, 0, 0.375, 0.05, 0], fR: [-0.080, 0, 0.345, -0.10, 0], L: { ...PALM, h: [0.105, 0.735, 0.295] }, R: { ...KEYS, h: [-0.150, 0.690, 0.260] } },
    sipsit: { sit: true, hips: [0, -0.335, 0], spine: [0.06, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [-0.10, 0, 0], fL: [0.085, 0, 0.375, 0.05, 0], fR: [-0.080, 0, 0.345, -0.10, 0], L: hand([0.110, 0.945, 0.235], [1, -0.8, -0.1], [-0.78, 0.18, 0.60], [-0.05, 0.93, -0.36], 0.22, 0.1), R: { ...KEYS, h: [-0.150, 0.690, 0.260] } },
    // (at the wall: the bowl a little out to the side)
    soupout: { spine: [0.03, 0, 0], chest: [0.05, 0.05, 0], neck: [0.02, 0, 0], head: [0, 0, 0], L: { ...PALM, h: [0.215, 0.985, 0.270] }, R: KEYS },
    // (one arm under her sister, the other one round her)
    holds: { hips: [-0.020, -0.010, 0], turn: [0, 0.05, -0.03], spine: [-0.03, 0, -0.03], chest: [-0.03, 0.06, -0.03], neck: [0, 0, 0], head: [0.02, 0.10, -0.10], fL: [0.085, 0, 0.02, 0.12, 0], fR: [-0.090, 0, -0.01, -0.18, 0], L: hand([0.340, 0.960, -0.010], [1, -0.7, -0.6], [0.30, 0.05, 0.95], [-0.80, 0.55, -0.1], 0.35), R: hand([0.115, 1.030, 0.300], [-0.8, -1, 0], [0.95, 0.25, 0.10], [0.05, 0, -1], 0.2) },
    stands: { spine: [0, 0, 0], chest: [0.02, 0, 0], head: [-0.02, 0, 0], L: hand([0.262, 0.890, 0.045], [0.5, -0.1, -1], undefined, undefined, 0.28), R: hand([-0.255, 0.900, 0.075], [-0.5, -0.1, -1], undefined, undefined, 0.8) },
};
const HANGS = { stiff: true, spine: [0.02, 0, 0.05], chest: [0.02, 0, 0.05], neck: [0, 0, 0], head: [-0.06, 0.10, 0.14], fL: [0.050, 0.02, -0.050, 0.05, 0.55], fR: [-0.045, 0.06, -0.110, -0.05, 0.75], L: hand([0.10, 0.90, 0.30], [1, -0.3, 0], [-0.6, 0.1, 0.8], [-0.7, 0, -0.6], 0.25), R: hand([-0.10, 0.90, 0.30], [-1, -0.3, 0], [0.6, 0.1, 0.8], [0.7, 0, -0.6], 0.25), live(S, t) { S.fL[2] += 0.03 * sin(t * 3.1); S.fR[2] += 0.03 * sin(t * 2.6 + 1); } };
const HUGS = { hips: [0, -0.01, 0.02], spine: [0.10, 0, 0.03], chest: [0.08, 0, 0.03], neck: [0, 0, 0], head: [-0.06, 0, 0.18], L: hand([0.190, 1.120, 0.330], [1, -0.6, 0], [-0.75, 0.05, 0.62], [-0.6, 0, -0.8], 0.2), R: hand([-0.190, 1.060, 0.330], [-1, -0.6, 0], [0.75, 0.05, 0.62], [0.6, 0, -0.8], 0.2) };
/** Dina in the blanket: she holds it shut in front */
const WRAPS = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], head: [-0.05, 0, 0.05], L: hand([0.035, 0.700, 0.175], [1, -1, 0], [-0.9, 0.3, 0.2], [0, 0, -1], 0.7), R: hand([-0.035, 0.665, 0.180], [-1, -1, 0], [0.9, 0.3, 0.2], [0, 0, -1], 0.7) };
const GOES = { smile: 0.35, browL: 0.22, browR: 0.22 };
/** her mood up there. She has seen those two lights before */
const DOUBTS = { press: 0.55, heavy: 0.12, squint: 0.30, browL: 0.60, browR: -0.10, smirk: 0.18, head: [0.03, 0, 0.07] }, DARES = { browL: 0.42, browR: 0.42, ache: 0.45, open: 0.10, wide: 0.10, head: [-0.03, 0, 0] };

const DEF = {
    id: "soup", SHOT, end: 1400, from: -(SOUP.at + 6.4), tower: [12, -620], gold: [0, 700], x, y,
    make(N) {
        N.at.set(0, SOUP.high, SOUP.at); const G = N.G = makeStreet(N, N.at), n = (f, poses, moods) => { N.set.own(f.own); G.root.add(f.obj); f.def = { ...f.def, poses: { ...f.def.poses, ...poses }, moods: { ...f.def.moods, ...moods } }; f.obj.traverse(o => { o.castShadow = false; }); return f; };
        const L = N.lu = n(F.lulu(), LULU, { goes: GOES }), D = N.d = n(F.dina(), { hangs: HANGS, wraps: WRAPS }), I = N.i = n(FOLK.ima()), A = N.a = n(FOLK.aunt(), { soup: two(0.125, 1.000, 0.265) }), K = N.k = n(FOLK.knee(), { soup: two(0.125, 1.020, 0.265) }), H = N.h = [n(FOLK.cousin(), { hugs: HUGS }), n(FOLK.guest(2), { hugs: HUGS })]; L.glasses(false);
        for (const [f, c] of [[L, "#8fb3cf"], [D, "#e58c9c"], [I, "#7d5596"], [A, "#c94b3b"], [K, "#6d8f5a"], [H[0], "#d9a441"], [H[1], "#5f7fae"]]) G.slippers(f, c);
        N.wool = G.blanket(L); N.small = G.blanket(D, 0.80); N.small.visible = false; N.bowl = G.bowl(); N.steam = G.steam(); N.pot = G.steam(1.6); N.pot.position.set(TABLE.x - 0.18, TABLE.h + 0.24, TABLE.z); N.others = [A, K].map(f => { const b = G.bowl(), s = G.steam(0.8); b.removeFromParent(); s.removeFromParent(); f.obj.add(b, s); b.position.set(0, f === A ? 0.985 : 1.005, 0.335); s.position.copy(b.position).y += 0.06; return b; }); I.wear({ bowl: true });
        const key = P.fuse([[new THREE.TorusGeometry(0.020, 0.0035, 6, 18).rotateY(PI / 2), "#d9dde1"], [new THREE.BoxGeometry(0.008, 0.058, 0.016).translate(0, -0.052, 0.004), "#d9dde1"], [new THREE.CylinderGeometry(0.017, 0.017, 0.008, 12).rotateZ(PI / 2).translate(0, -0.028, -0.008), "#ff5fa2"], [new THREE.BoxGeometry(0.012, 0.040, 0.026).translate(0, -0.040, -0.024), "#ff5fa2"]], { roughness: 0.35, metalness: 0.4 }); N.set.own(key.geometry, key.material); N.key = key; G.root.add(key); key.castShadow = false;
        // (their cars, at the kerb and across the street; hers at the top of the ramp)
        for (let i = 1; i < N.list.length; i++) N.T.gone.add(i); for (const [i, px, pz, h, on] of [[1, 3.6, 8.2, PI / 2, 0], [3, 9.4, 8.25, PI / 2 + 0.03, 0], [5, -11.5, 8.1, -PI / 2, 0], [4, -17.4, 5.0, PI / 2, 0], [8, 15.6, 4.8, -PI / 2, 0.9]].slice(0, N.low ? 3 : 5)) Object.assign(N.list[i], { mine: true, x: N.at.x + px, y: SOUP.high - 0.14, z: N.at.z + pz, h, lamp: on, on });
        N.noLulu = true; N.ears = 0; N.want = N.v = 0; N.stopAt = N.s; N.folk.faces.mesh.layers.disable(0); N.place = ""; N.idle = 0; N.sips = 0; N.gulp = -1; N.at2 = new V(); N.p = new Map(); N.air = 0; N.sig = -1; N.hot = 1; N.asked = false;
        // (weak phones: her car stands eight metres off in the dark, so its smallest parts and the cart aren't drawn till she drives)
        N.fine = []; if (N.low) N.scene.traverse(o => { if (o.isMesh && /^(LuluCar_body_(2|4|7|10)|Wheel_\w\w_3|SteeringWheel|smCartBody|smGold)$/.test(o.name)) { N.fine.push(o); o.layers.disable(0); } });
        // up there, already now: nothing loads when we get there
        const R = N.up = makeHold({ low: N.low }), U = R.U; N.al = ALOFT.aloft(R); U.uWet.value = 1; U.uRoad.value = -6; U.uEnd.value = 0.2; U.uStars.value = 0; U.uBeam.value = 1; U.uTwo.value = 1; R.rain.visible = true; const M = N.mi = N.al.M; M.def = { ...M.def, moods: { ...M.def.moods, doubts: DOUBTS, dares: DARES } }; N.al.show(true); R.tiller.visible = true; N.al.L.obj.visible = false; N.al.post.visible = false; M.obj.position.set(-0.235, ALOFT.STAND.step, -1.12); M.obj.rotation.y = PI; R.near.position.set(0.55, 3.0, -0.2); R.add(P.cyl(0.022, 0.030, 1.95, R.iron, 0, 0.975, -0.22, 12), R.room); R.add(P.cyl(0.034, 0.034, 0.055, R.brass, 0, 1.955, -0.22, 14), R.room);
        try { R.set.camera.position.set(0, 27, 1); R.set.camera.updateMatrixWorld(); ctx.renderer.compile(R.set.scene, R.set.camera); } catch (e) { /* (then it's made when it's looked at) */ }
    },
    tick(N, dt, h) { if (N.alone) talk.tick(dt); /* (in the story run.js does) */ if (N.shot === "lamp") lamp(N, dt); else if (N.G.root.visible) street(N, dt, h); },
    lights(N) { const s = N.set.sun, h = N.set.hemi, G = N.G, w = N.shot; if (!G.root.visible) return; h.intensity = w === "wall" ? 1.5 : 0.62; s.color.set("#ffd9a8"); s.position.set(-1, 1.2, w === "wall" || w === "puts" ? 1.5 : -1.6); s.intensity = { hug: 0.42, bowl: 0.42, all: 0.38, stays: 0.32, wall: 0.18, puts: 0.45 }[w] || 0; G.front.intensity = { hug: 3.4, bowl: 3.4, all: 5.2, stays: 3.6 }[w] || 0; G.front.position.set(w === "stays" ? 0.7 : -1.0, 1.95, w === "all" ? -1.1 : -0.7); G.bright = w === "wall" || w === "puts" ? 9 : w === "stays" ? 6 : 8; },
    draws(N, dt) {
        const S = N.S; S.rain.layers[N.shot === "road" ? "enable" : "disable"](0); if (N.shot === "road") return;
        // out there the light lies on the road, and nobody's on it. Long, short, short
        N.sig = N.sig < 0 ? -1 : N.sig + dt; const t = N.sig, on = t < 0 || t > 4.6 ? 1 : [[0.5, 1.7], [2.2, 2.7], [3.2, 3.7]].some(([a, b]) => t >= a && t < b) ? 1.25 : 0.03; N.shine = lerp(N.shine ?? 1, on, tau(dt, 16)); const w = 0.012 * sin(N.t * 0.23); S.light(10, -585, -4 + 90 * w, 6, 6.5, N.shine);
    },
    // (on the sidewalk it isn't raining. The shot says how near all of them are; when the light out there says something, they're far away)
    sounds(N) { const { M } = N, st = N.G.root.visible && N.shot !== "lamp", up = N.shot === "lamp", road = N.shot === "road", wall = N.place === "wall"; M.to("soup-street", st ? (N.sig >= 0 && N.sig < 3.4 ? 0.25 : NEARBY[N.shot] ?? 1) : 0, { tc: up ? 0.1 : 0.5 }); M.to("rain-ground", road ? 0.18 : 0, { tc: 0.4, wide: 1 }); M.to("sea-storm", st ? (wall ? 0.22 : 0.05) : up ? 0.05 : 0.07, { tc: up ? 0.1 : 0.8, wide: 1, hz: 900 }); M.to("rain-roof", road ? 0.16 : 0, { tc: up ? 0.1 : 0.35 }); M.to("rain-glass", up ? 0.30 : 0, { tc: 0.10, wide: 1 }); M.to("lamp-hum", up ? 0.45 : 0, { tc: 0.10 }); if (up) for (const n of ["water-run", "tires-wet", "wipers", "wind-low"]) M.to(n, 0, { tc: 0.1 }); },
    frees(N) { N.up.dispose(); N.G.dispose(); },
};
/** free: by itself (&try=soup, try.js): it plays itself, and says when it's over */
export const enter = (o = {}) => { const N = opens(DEF); if (o && o.free) { N.alone = true; void eat().then(() => { if (sea.st === N && o.empty) { o.empty(); void fade(0, 1.2); } }); } };

// ───────────── on the sidewalk ─────────────
/** f stands at x, z and looks to `to` ([x, z] or an angle); walks there if it isn't at once */
function puts(f, px, pz, to, now = true) { const N = sea.st; const q = N.p.get(f) || {}; N.p.set(f, q); q.x = px; q.z = pz; q.to = to; q.far = undefined; if (now) { f.obj.position.set(px, 0, pz); f.obj.rotation.y = angle(f, to); } return q; }
const angle = (f, to) => (typeof to === "number" ? to : Math.atan2(to[0] - f.obj.position.x, to[1] - f.obj.position.z));
function moves(N, f, dt, o = {}) {
    const q = N.p.get(f); if (!q) { f.update(dt, o); return; } const p = f.obj.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); let walk = 0, want = angle(f, q.to); if (d > 0.02) { walk = Math.min(q.v || 1.1, 0.35 + d * 2.4); const s = Math.min(d, walk * dt); p.x += dx / d * s; p.z += dz / d * s; if (d > 0.35) want = Math.atan2(dx, dz); }
    f.obj.rotation.y += wrap(want - f.obj.rotation.y) * tau(dt, 7); f.update(dt, { ...o, walk });
    // (every foot that comes down, and hers a little nearer than the others')
    const k = Math.floor(f.ph * 2); if (walk > 0.25 && f.step_ !== undefined && k !== f.step_ && f.obj.visible) { const w = (N.at3 ||= new V()).copy(p); N.G.root.localToWorld(w); N.M.play("soup-step", { vol: (f === N.lu ? 0.9 : 0.55) * cl(2.2 / Math.max(1, far(w)), 0, 1), rate: f === N.d ? 1.14 : f === N.i ? 0.94 : 1, pan: panOf(w) }); } f.step_ = walk > 0.25 ? k : undefined;
}
/** The bowl goes from her hands into Lulu's. */
function hands(N, I) { I.obj.updateWorldMatrix(true, false); N.from = N.G.root.worldToLocal(I.obj.localToWorld(new V(0, 1.00, 0.335))); N.flew = 0; }
const there = f => { const N = sea.st, q = N && N.p.get(f); return !q || Math.hypot(q.x - f.obj.position.x, q.z - f.obj.position.z) < 0.03; };
/** Where they all are: her own place, or at the wall. now: at once (a cut) */
function atTable(N, now = true) {
    N.place = "all"; N.sits = false; const { lu: L, d: D, i: I, a: A, k: K, h: [G1, G2] } = N; puts(L, 0, 1.5, PI, now); L.pose("soup", now ? 0 : 0.5); puts(D, -0.36, 1.36, PI + 0.55, now); if (D.cur.name !== "stand") D.pose("stand", now ? 0 : 0.4); D.obj.position.y = 0; puts(A, -0.62, 2.02, [-0.05, 0.4], now); puts(K, 0.60, 1.86, [0.05, 0.6], now); puts(I, 0.98, 2.52, [0.2, 1.3], now); if (now) { puts(G1, 1.62, 2.05, [0.0, 1.3]); puts(G2, 2.15, 1.75, [0.0, 1.3]); }
}
function atWall(N) {
    N.place = "wall"; N.sits = false; const { lu: L, d: D, i: I, a: A, k: K, h: [G1, G2] } = N; L.obj.position.set(0.16, 0, 1.15); L.obj.rotation.y = PI; puts(L, 0.14, 0.50, PI + 0.42, false); L.pose("soupout", 0); puts(D, 1.05, 1.6, PI); puts(A, -1.9, 3.1, 0.4); puts(K, 1.7, 2.3, 0.2); puts(I, 1.2, 2.45, 0.2); puts(G1, -2.4, 2.7, 0.9); puts(G2, 1.9, 3.0, -0.6); L.look(_far(N)); cut("wall");
}
const _far = N => N.out || (N.out = new V(-40, 6, -400));
/** The bowl lies on her palm wherever that is; k: how far it tips toward her. The key hangs from the other hand. */
const bowls = N => {
    const { lu: L, G, bowl: b } = N; L.obj.updateWorldMatrix(true, true); const inHand = N.held !== false; if (inHand) { L.B.propL.getWorldPosition(_a); G.root.worldToLocal(_a); const s = sin(L.obj.rotation.y), c = Math.cos(L.obj.rotation.y); b.position.copy(_a); b.position.y += 0.012; const k = N.tip || 0; b.rotation.set(0, L.obj.rotation.y, 0, "YXZ"); b.rotation.x = -0.62 * k; b.position.x -= s * 0.02 * k; b.position.z -= c * 0.02 * k; if (N.from) { const u = ease((N.flew += N.dt) / 0.45); b.position.lerpVectors(N.from, _b.copy(b.position), u); if (u >= 1) N.from = null; } }
    N.steam.position.copy(b.position).y += 0.055; N.steam.k = N.nobowl ? 0 : N.hot * (1 - 0.7 * (N.tip || 0)); b.visible = N.steam.visible = !N.nobowl; L.B.propR.getWorldPosition(_a); G.root.worldToLocal(_a); N.key.position.copy(_a).y -= 0.018; N.key.rotation.y = L.obj.rotation.y + 0.4; N.key.rotation.z = 0.12 * sin(N.t * 2.1); N.key.visible = L.obj.visible;
};
function street(N, dt, h) {
    const { lu: L, d: D, i: I, a: A, k: K, G } = N, who = talk.speaking(), say = n => ({ talk: who === n }); N.idle += dt; N.dt = dt; if (N.phase === "eat" && N.sips === 0) N.hot = Math.max(0, 1 - Math.max(0, N.idle - 10) / 24);
    if (N.phase === "eat") {
        const my = h.brake > 0.5 ? 1 : h.gas > 0.5 ? -1 : 0; if (my !== N.my) { N.my = my; if (my && N.gulp < 0) { N.idle = 0; steps(N, my); } }
        if (h.use && N.gulp < 0 && there(L)) { if (N.place === "wall") N.done = "hand"; else gulps(N); }
        if (N.gulp >= 0) { N.gulp += dt; const t = N.gulp; N.tip = ease(t / 0.55) * (1 - ease((t - 1.35) / 0.5)); if (t > 0.5 && !N.drank) { N.drank = true; N.M.play("soup-sip", { vol: 0.9 }); rumble(0.08, 0.05, 60); } if (t > 1.35 && !N.lowers) { N.lowers = true; L.pose(N.sits ? "soupsit" : "soup", 0.55); L.feel(N.sips > 1 ? "smile" : "fed"); } if (t > 2.0) { N.gulp = -1; N.tip = 0; if (N.sips >= SOUP.sips) { N.want2 = "wall"; } } }
        if (N.want2 === "wall" && !who && N.gulp < 0) { N.want2 = null; if (N.place !== "wall") steps(N, -1); if (N.place !== "wall") steps(N, -1); }
        if (N.idle > SOUP.light && !N.flashed) { N.flashed = true; if (N.place !== "wall") atWall(N); void flashes(N); } if (N.idle > SOUP.down) N.done = "itself";
    }
    N.stick = N.phase === "eat" && !N.done;
    N.near = N.phase === "eat" && N.gulp < 0 && !N.done && there(L) ? G.root.localToWorld(N.at2.copy(N.bowl.position).setY(N.bowl.position.y + 0.16)) : null;
    if (N.shot === "hug") hangs(N); if (N.lets !== undefined) { const u = ease((N.lets += dt) / 0.7); reach(N, u); }
    N.wk = lerp(N.wk || 0, N.sits ? 1 : 0, tau(dt, 7)); N.wool.sits(N.wk < 0.01 ? 0 : N.wk);
    moves(N, L, dt, { ...say("lulu"), sit: !!L.sitting }); moves(N, D, dt, say("dina")); moves(N, I, dt, say("ima")); moves(N, A, dt, say("aunt")); moves(N, K, dt, say("knee")); for (const f of N.h) moves(N, f, dt); bowls(N); G.tick(dt, N.t, N.S.cam);
}
/** The stick: toward her she sits down, away from her she gets up, and then she turns to the wall; from there it brings her back. */
function steps(N, my) {
    const L = N.lu; if (N.place === "wall") { if (my > 0) { atTable(N); N.h.forEach(f => f.pose("stand", 0)); cut("all"); looks(N); } return; } if (my > 0 && !N.sits) { N.sits = true; puts(L, SEAT.x, SEAT.z + 0.02, PI, false).v = 1.4; L.pose("soupsit", 0.95); N.M.play("soup-crate", { vol: 0.9, late: 0.7 }); N.log.push("sits"); } else if (my < 0 && N.sits) { N.sits = false; puts(L, 0, 1.5, PI, false).v = 2; L.pose("soup", 0.5); N.log.push("up"); } else if (my < 0) { atWall(N); N.log.push("turns"); }
}
function gulps(N) { N.idle = 0; N.gulp = 0; N.drank = N.lowers = false; N.sips++; N.hot = Math.max(0.25, N.hot - 0.13); N.lu.pose(N.sits ? "sipsit" : "sip", 0.55); N.log.push("eats"); }
/** The light out there means her. */
async function flashes(N) { N.sig = 0; N.log.push("lightsays"); await wait(3.0); if (sea.st !== N || N.phase !== "eat" || N.done) return; puts(N.d, 0.62, 0.62, PI + 0.25, false).v = 1.6; await when(() => there(N.d) || N.done, 3); if (sea.st !== N || N.done) return; N.d.act("point"); N.d.look(_far(N)); await says("thatsforyou", N.d); }
/** Dina, on her neck: her feet off the ground. */
function hangs(N) { const { lu: L, d: D } = N, sway = 0.012 * sin(N.t * 2.2); N.p.delete(D); D.obj.position.set(-0.30, 0.395 + sway, 1.40); D.obj.rotation.set(0, 2.05, 0.05 + sway, "YXZ"); const w = (p, left, o) => { N.G.root.localToWorld(_b.set(...p)); return { x: _b.x, y: _b.y, z: _b.z, w: 1, left, ...o }; }; D.hand = w([0.10, 1.250, 1.37], false, { g: 0.2 }); D.reachOut(); D.hand = w([0.085, 1.270, 1.62], true, { g: 0.2 }); D.reachOut(); void L; }
function looks(N) { const { lu: L, d: D, i: I, a: A, k: K } = N, h = headOf(L); D.look(h); I.look(h); A.look(h); K.look(h); L.look(null); }
/** Her left hand goes to the wall, and lets go there. */
function reach(N, u) { const L = N.lu, G = N.G; if (N.held === false && N.lets > 1.5) { L.hand = null; return; } const k = N.held === false ? 1 - ease((N.lets - 1.0) / 0.5) : u; G.root.localToWorld(_b.set(N.spot[0] + 0.02, WALL.top + 0.005 + 0.06 * (1 - u), N.spot[1] + 0.055)); L.hand = { x: _b.x, y: _b.y, z: _b.z, w: k, left: true, g: 0.2 }; L.reachOut(); }

export async function eat() {
    const N = sea.st, alive = () => sea.st === N, { lu: L, d: D, i: I, a: A, k: K, h: [G1, G2] } = N; N.spot = [-0.16, 0.0];
    // the hug
    atTable(N); for (const f of [A, K]) f.pose("soup", 0); for (const f of [G1, G2]) f.pose("stand", 0); I.pose("bowl", 0).feel("warm"); A.feel("smile"); K.feel("calm"); D.pose("hangs", 0).feel("smile"); L.pose("holds", 0).feel("smile"); N.held = N.nobowl = true; cut("hug"); N.phase = "hug"; N.M.play("soup-hug", { take: 1 }); looks(N); L.look(null); D.look(null); await wait(1.3); if (!alive()) return; await says("longway6", D); if (!alive()) return; await wait(0.9); if (!alive()) return;
    // the bowl: it's hot
    D.obj.rotation.set(0, 0, 0); atTable(N); D.pose("stand", 0).feel("smile"); L.pose("stands", 0).feel("late"); puts(L, -0.06, 1.5, [0.10, 0.75]); puts(I, 0.70, 1.58, [0.22, 0.98]); puts(K, -0.05, 2.35, [0.2, 1.2]); puts(D, -0.42, 1.30, [0.1, 1.0]); I.pose("bowl", 0); N.p.get(I).v = 0.8; cut("bowl"); N.M.play("soup-wool"); looks(N); L.look(headOf(I)); I.look(N.G.root.localToWorld(new V(0.25, 1.16, 0.7))); await wait(0.5); if (!alive()) return; puts(I, 0.62, 1.52, [0.12, 0.98], false); I.look(headOf(L)); L.pose("soup", 0.7); await wait(0.75); if (!alive()) return; hands(N, I); I.wear({ bowl: false }); N.nobowl = false; N.M.play("soup-given", { late: 0.15 }); I.pose("stand", 0.6).feel("warm"); L.look(N.G.root.localToWorld(new V(-0.02, 1.12, 0.75))); await says("eatwhile", I); if (!alive()) return; await wait(0.5); if (!alive()) return;
    // everything here is warm, and it all works
    atTable(N); L.feel("fed"); looks(N); cut("all"); N.phase = "eat"; N.idle = 0; void asks(N); void hugs(N); await when(() => N.done); if (!alive()) return; N.near = null; N.phase = "puts"; N.log.push(N.done === "hand" ? "down" : "down by herself");
    // a wall just wide enough for a bowl
    if (N.place !== "wall") atWall(N); await when(() => there(L), 2); if (!alive()) return; L.look(N.bowl); cut("puts"); puts(D, 1.05, 1.5, PI); N.lets = 0; await wait(0.75); if (!alive()) return; N.held = false; N.bowl.position.set(N.spot[0], WALL.top, N.spot[1]); N.bowl.rotation.set(0, 0.4, 0); N.M.play("soup-wall"); rumble(0.25, 0.2, 70); await wait(1.5); if (!alive()) return;
    // it stands there, and steams, and behind it everybody is warm. She has given her the blanket
    N.lets = undefined; L.hand = null; N.hot = Math.max(N.hot, 0.4); N.wool.visible = false; N.small.visible = true; N.place = "stays"; N.bowl.position.x = -0.44; puts(L, -0.56, 1.55, [-0.16, 0.55]); L.pose("stands", 0).feel("goes"); puts(D, 0.06, 1.38, [-0.50, 0.90]); D.pose("wraps", 0).feel("please"); puts(A, -0.24, 2.45, [-0.5, 1.4]); puts(K, 0.44, 2.30, [-0.4, 1.4]); puts(I, 0.80, 2.60, [-0.4, 1.4]); puts(G1, -1.5, 3.0, 1.9); puts(G2, 2.2, 3.2, -1.6); looks(N); L.look(N.G.root.localToWorld(new V(-0.02, 1.22, 1.05))); cut("stays"); N.M.play("soup-wool", { vol: 0.5, pan: 0.2, rate: 1.08 }); await wait(0.6); if (!alive()) return; await says("whereto", D); if (!alive()) return; await wait(0.25); L.feel("smile"); await says("justback", L); if (!alive()) return; N.M.play("key-hand", { vol: 0.6 }); await wait(0.35); if (!alive()) return; L.look(null); const q = puts(L, -3.6, 2.3, -PI / 2, false); q.v = 1.9; await wait(2.3); if (!alive()) return; N.M.play("car-unlock", { vol: 0.25 }); await fade(1, 0.45); if (!alive()) return;
    await back(N);
}
/** Two women she has danced with. */
async function asks(N) { const ok = () => sea.st === N && N.phase === "eat" && !N.done; await when(() => N.sips > 0 && N.gulp < 0 || N.place === "wall" || !ok(), SOUP.ask); if (!ok()) return; await wait(0.5); if (!ok()) return; N.a.feel("calls"); await says("thelady", N.a); if (!ok()) return; await wait(0.7); if (!ok()) return; N.k.look(N.out || _far(N)); N.k.feel("no"); await says("somebodygot6", N.k); if (!ok()) return; await wait(1.2); if (ok() && N.place !== "wall") { looks(N); N.a.feel("smile"); } }
/** More of them come, one after the other, and put their arms round her. Not at the wall. */
async function hugs(N) {
    const ok = () => sea.st === N && N.phase === "eat" && !N.done && N.place !== "wall"; for (const [i, at] of SOUP.hug.entries()) { await when(() => N.st > at || !ok(), 90); if (sea.st !== N) return; if (!ok()) continue; await when(() => N.gulp < 0 && !N.sits || !ok(), 90); if (!ok()) continue; const f = N.h[i]; puts(f, 0.36, 1.33, [0.02, 1.47], false).v = 1.3; await when(() => there(f) || !ok(), 4); if (!ok()) continue; f.pose("hugs", 0.5).feel("smile"); N.lu.feel("smile"); N.M.play("soup-hug", { take: 2 + i, vol: 0.9 }); N.log.push("hugged"); await wait(2.6); if (sea.st !== N) return; f.pose("stand", 0.5); if (!ok()) continue; puts(f, i ? 2.15 : 1.62, i ? 1.75 : 2.05, [0, 1.3], false).v = 1.0; }
}
/** The road, once more, the other way. No line, no other car. */
async function back(N) {
    const alive = () => sea.st === N; N.phase = "back"; N.lone = true; N.G.show(false); for (const o of N.fine) o.layers.enable(0); N.noLulu = false; N.ears = 1; N.stopAt = Infinity; const from = 170; N.s = from; N.want = N.v = LINE.v; const g = N.coins; N.next = g.findIndex(c => -c.z > from - 40); N.rung = N.next; while (N.next < g.length && -g[N.next].z < from + 17) { const q = g[N.next++]; N.gold.add(q.x, q.z, true, 0); } while (N.rung < g.length && -g[N.rung].z < from + 1.2) N.gold.ring(N.rung++); for (const q of N.list) if (q.mine) { q.mine = false; q.x = 0; q.z = 6000; q.y = -60; q.on = 0; }
    N.L.feel && N.L.feel("calm"); cut("road"); N.log.push("alone"); N.rain = 0.5; await wait(0.15); if (!alive()) return; void fade(0, 0.7); await wait(SOUP.road); if (!alive()) return;
    // and for eight seconds we're up there
    const R = N.up, M = N.mi, how = facts().waited || "once"; N.how = how; N.lt = 0; N.phase = "lamp"; N.ears = 0; cut("lamp"); N.shot = "lamp"; faces(R.set.camera, M); R.set.show(); lamp(N, 0); N.log.push("lamp " + how); await wait(SOUP.lamp); if (!alive()) return; await fade(1, 0.9);
}

// ───────────── the lamp room ─────────────
const Y = ROAD.eye - 2.8 + ALOFT.STAND.step, UP = {
    over: { t: [[0.12, Y + 1.52, 1.10], [-0.34, Y - 0.60, -10], 41], w: [[0.16, Y + 1.50, 0.90], [-0.10, Y - 0.45, -10], 36] },
    face: { t: [[0.36, Y + 1.36, -2.75], [-0.20, Y + 1.14, -1.10], 36], w: [[0.42, Y + 1.34, -2.60], [-0.08, Y + 1.12, -1.10], 31] },
    long: { t: [[0.14, Y + 1.52, 1.10], [-0.08, Y - 0.35, -14], 27], w: [[0.18, Y + 1.50, 0.90], [-0.08, Y - 0.32, -14], 19] },
};
/** 0 … 3.4 s her back and the two lights · … 5.3 her face: she doesn't believe a word of it · then the lights again, and they move */
function lamp(N, dt) {
    const R = N.up, U = R.U, M = N.mi, c = R.set.camera, t = N.lt += dt, k = c.aspect < 1 ? "t" : "w", a = t < 3.4 ? 0 : t < 5.3 ? 1 : 2; let [f, to, fov] = UP[a === 1 ? "face" : "over"][k]; if (a === 2) { const u = soft() ? 1 : ease((t - 5.3) / 2.2), [g, h, w] = UP.long[k]; f = f.map((v, i) => lerp(v, g[i], u)); to = to.map((v, i) => lerp(v, h[i], u)); fov = Math.exp(lerp(Math.log(fov), Math.log(w), u)); }
    c.position.set(f[0] + 0.008 * sin(t * 0.7), f[1], f[2]); c.up.set(0, 1, 0); c.lookAt(to[0], to[1], to[2]); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); N.al.lamp.visible = a === 1; if (a !== N.la) { N.la = a; N.snap = true; }
    // the two at the bend stand there; and then they come
    const go = Math.max(0, t - 5.9), s = ROAD.two[0] - Math.min(40, go * go * 4.5 + go * 3); U.uTwoAt.value.set(0, s); U.uTwo.value = 1.5 + 0.1 * sin(t * 2.3); R.cars([]); if (go > 0 && !N.come) { N.come = true; N.log.push("they move"); M.feel("dares", 0.5); N.M.play("soup-grip", { late: 0.25 }); }
    // how it went the last time (chapter 5): looked the other way · let go, and took it again · never moved
    const at = N.bend || (N.bend = new V()), side = N.how === "once" ? ease((t - 1.5) / 0.5) : 1; at.set(lerp(8, 0, side), lerp(Y + 1.1, 1, side), lerp(-0.4, -s, side)); M.look(at); if (N.mood !== a) { N.mood = a; if (a === 0) M.feel(N.how === "five" ? "blank" : "without"); if (a === 1) M.feel("doubts"); }
    const off = N.how === "again" ? 1 - ease((t - 1.3) / 0.8) : 0; R.room.updateWorldMatrix(true, true); R.tiller.localToWorld(_a.set(0.0, 0.022, -1.46)); M.hand = { x: _a.x + 0.13 * off, y: _a.y + 0.15 * off, z: _a.z + 0.05 * off, w: 1, left: false, g: lerp(0.88, 0.12, off) }; if (N.how === "again" && t > 2.1 && !N.took) { N.took = true; N.log.push("takes it again"); N.M.play("on-brass", { vol: 0.8 }); }
    N.al.tick(dt); U.uWind.value.x = -2; R.update(dt, t);
}
export const COND = {}, PLACES = {}, SETS = { soup: { need, enter } }, ACT = { spsoup: eat };
export const BEATS = [{ id: "soup", cut: true, from: { set: "soup", mirel: "none" }, steps: [["do", "spsoup"]] }];
