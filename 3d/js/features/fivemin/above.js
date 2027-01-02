// features/fivemin/above.js — 5.6 FROM ABOVE (chapter 5, docs/next/five/trail.md), state "smAbove", played on holdset.js. The names of its deeds begin with ab….
// The light comes round, and this time the picture goes with it: out along the beam, over the road, higher and higher, and there it all lies, the way the phone was held while writing. One pushes it, turns it, comes nearer.
// And while one is up there THE SUN COMES UP over the sea (holdset.js › uDawn): a strip of orange, then the road is pink, and the gold on it shines. The picture never goes back into the lamp room.
// Somebody drives out from Midwood. The motor stops, the beam stands still, and one lays it on the road: a thumb draws it round, a tap says where, the stick, or ✋. On the road: he sees it, and follows it.
// A few seconds in his car are a scene of their own (minivan.js; ch5.js tells it to `ridden`). Then one is down beside the road, and he drives into the sun.
// Whoever does nothing: Mirel moves the light herself, later and slower, and he finds the line in any case.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import * as X from "./sound.js";
import { facts } from "./state.js";
import { fade, fetchSounds } from "./stage.js";
import * as THUMBS from "./thumbs.js";
import { waits } from "./waits.js";
import { END } from "./storm.js";
import { lines, LIGHT, makeHold, mid, placeRound, ROAD, round, wide } from "./holdset.js";
import { looks, makeCars } from "./holdcars.js";
import { horn } from "./holdhorn.js";
import { house } from "./holdhouse.js";
import { flock } from "./flock.js";
import * as ALOFT from "./aloft.js";
import { note, read, SHEET } from "./wrote.js";
import { road } from "./line.js";
import { under } from "./sheet.js";
import { padSign } from "./night.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** every: seconds for once round · fly: how long the flight takes · see: how long the whole picture is hers before anybody comes · fov, len, at: the lens up there, how much road it has to have in it, what's in the middle (metres from the tower)
 *  stop: where the beam stands when the motor's off (rad; out over the sea) · help: so long she waits, then Mirel moves it · on: so near the road it lies on it (rad) · v: how fast he drives
 *  sun: how light it is, and how high the sun, at each of the moments below (dawn): [day 0 … 1, metres up on one off, how many seconds it takes to get there] */
export const AB = { every: 10, fly: 7.6, see: 2.2, fov: 34, len: 262, at: 124, stop: -0.80, help: 7, sign: 62, on: 0.045, v: 15, sun: { room: [0.03, -0.09, 0], fly: [0.20, -0.05, 9], look: [0.34, -0.02, 8], beam: [0.40, 0.0, 8], after: [0.62, 0.045, 0], end: [0.86, 0.085, 11] } };
const NEAR = 0.16, FAR = 1.12;
let N = null; export const now = () => N;
let RIDE = null; /** m: { need(), ride({ wrote, own, crossed }) → promise } */ export const ridden = m => { RIDE = m; };
export const need = () => { fetchSounds("lamp"); X.load("above"); return Promise.all([ALOFT.need(), RIDE && RIDE.need()]); };

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = makeHold({ dawn: true, low, where: placeRound }), T = ALOFT.aloft(S), H = house(S), W = X.storm("lamp"), L = lines(facts().wrote, facts().own); S.set.camera.far = 2600; S.U.uRound.value = 1; S.U.uDawn.value = 1; S.lay(L); T.show(true);
    N = { S, T, H, W, low, L, way: road(facts().wrote || L), lamp: X.lamp(W), Z: waits(), t: 0, log: [], shot: "two", th: -1.95, om: 2 * PI / AB.every, motor: true, phase: "round", hold: "", cars: [], rang: new Set(), dingT: 0, dings: 0, f: new Map(), touched: -9, air: null, go: null, goal: null, free: { u: 0, v: 0, d: 1, a: 0 }, up: 1, sun: [...AB.sun.room], want: false };
    N.string = makeCars(S.add, S.shader, { max: 4, light: LIGHT, where, bare: true }); N.dots = dots(S, L); N.dots.visible = false; N.bodies = bodies(S); N.flock = flock(S, LIGHT); T.dawn(1); A.setMusic(null); sun(0); lens(0); setState("smAbove"); void play(N);
}
registerState("smAbove", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); for (const [k, f] of FINGER) addEventListener(k, f, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); for (const [k, f] of FINGER) removeEventListener(k, f, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); if (N.away) return; const n = N; N = null; n.W.stop(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "abHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });
/** The morning goes on by itself, softly, toward what's asked of it: dawn("look") */
const dawn = (name, at) => { const n = N, [d, y, sec] = AB.sun[name]; n.rise = { from: at ? [...at] : [...n.sun], to: [d, y], sec, t: 0 }; if (!sec) { n.sun = [d, y]; n.rise = null; } sun(0); };
function sun(dt) { const n = N, U = n.S.U, R = n.rise; if (R) { R.t += dt; const k = cl(R.t / R.sec); n.sun = [lerp(R.from[0], R.to[0], k), lerp(R.from[1], R.to[1], k)]; if (k >= 1) n.rise = null; } const [d, y] = n.sun; U.uDay.value = d; U.uSun.value.y = y; U.uStars.value = cl(1 - d * 2.6); n.H.day(d); n.T.day(d); if (n.S.gold) n.S.gold.day(d); }


/** From up there a coin is three points on the glass: here each has a point of light that never gets smaller than that. uRun: a brighter one runs down the rows, row by row, to whoever is coming (metres from the tower). */
function dots(S, L) {
    const g = new THREE.BufferGeometry(), p = [], s = []; for (const c of L) { placeRound(c.u, c.v, _a); p.push(_a.x, 0.4, _a.z); s.push(ROAD.from + c.u); } g.setAttribute("s", new THREE.Float32BufferAttribute(s, 1)); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return S.add(new THREE.Points(g, S.shader({ uniforms: Object.assign({}, S.U, { uRun: { value: -900 } }), transparent: true, depthWrite: false, vertexShader: `attribute float s;uniform float uPx,uMin,uRun;varying float vL,vS,vR;
${LIGHT}
void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float w=uPx*1.5/-m.z;vS=1.-smoothstep(9.,26.,w/uMin*2.);float r=(s-uRun)/10.;vR=exp(-r*r);gl_PointSize=max(uMin*2.1,w*1.4)*(1.+.45*vR);vL=lying(position.xz);}`, fragmentShader: `varying float vL,vS,vR;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.45,1.,r))*vS;vec3 c=mix(vec3(.80,.40,.05),vec3(1.10,.60,.10),clamp(vL,0.,1.))+vec3(.75,.50,.20)*vR;gl_FragColor=vec4(c,a*.95);${END}}` })));
}

// ── who's on the road ──
/** Where somebody is who has come c.s metres (from the tower; minus: still on the Midwood side), and which way he looks */
function where(c, at, dir) { const f = s => mid(s) + round(s) - vAt(c, s), a = f(c.s + 1.5) - f(c.s - 1.5), q = 1 / Math.hypot(a, 3); at.set(f(c.s), 0, -c.s); dir.set(a * q, 0, -3 * q); return true; }
/** He keeps to his lane until he has seen it; from then on he's on the line. */
const vAt = (c, s) => { const u = s - ROAD.from, W = N.way, i = cl(u / 2, 0, W.length - 1.001), k = i | 0, on = ease((s - 2) / 14) * (1 - ease((u - SHEET.len + 6) / 24)); return lerp(-3.5, lerp(W[k][1], W[k + 1][1], i - k), on); };
const somebody = (i, o) => { const c = Object.assign({ i, v: 0, s: -118, brake: 0, lamp: 1, ...looks(i), load: -1 }, o); N.cars.push(c); return c; };
/** Today's: his minivan, a small car, a truck. (holdcars.js has the lights; the bodies there are sixty years old.) */
function bodies(S) {
    const paint = (g, c) => { g = g.toNonIndexed(); const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("c", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
    // (a box with its upper edges drawn in, so that one sees from above what is roof and what is glass)
    const box = (w, h, d, x, y, z, c, tw = 1, td = 1, dz = 0) => { const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * tw); p.setZ(i, p.getZ(i) * td + dz); } g.translate(x, y, z); g.computeVertexNormals(); return paint(g, c); };
    const car = (l, w, c, roof, cab) => [box(w, 0.75, l, 0, 0.72, 0, c, 0.94, 0.97), box(w * 0.92, 0.55, l * cab, 0, 1.36, l * (0.5 - cab / 2) - 0.12, "#1b2430", 0.84, 0.80, 0.10), box(w * 0.76, 0.05, l * cab * 0.76, 0, 1.66, l * (0.5 - cab / 2) - 0.02, roof), box(w * 0.5, 0.02, l * 0.13, 0, 1.105, -l * 0.40, roof)];
    const van = [...car(5.0, 1.98, "#3f6f9a", "#5b8db8", 0.74), ...[-0.62, 0.62].map(x => box(0.06, 0.07, 2.4, x, 1.73, 0.62, "#c8ced4"))], small = car(4.0, 1.74, "#a8402f", "#c65a45", 0.60), big = [box(2.3, 1.9, 2.0, 0, 1.35, -3.3, "#d9a13a", 0.95, 0.8, 0.1), box(2.0, 0.7, 0.3, 0, 1.9, -4.15, "#1b2430"), box(2.5, 2.7, 7.4, 0, 1.85, 1.6, "#c9ccd2"), box(2.2, 0.03, 0.12, 0, 3.22, -1.0, "#9aa0a8"), box(2.2, 0.03, 0.12, 0, 3.22, 1.4, "#9aa0a8"), box(2.2, 0.03, 0.12, 0, 3.22, 3.8, "#9aa0a8")];
    const mat = S.shader({ vertexShader: "attribute vec3 c;varying vec3 vC,vN,vW;void main(){vC=c;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 vC,vN,vW;uniform float uDay,uDawn;uniform vec3 uSun;
${LIGHT}
void main(){vec3 n=normalize(vN);float u=max(0.,n.y);vec3 c=vC*(.035+.10*u+min(1.,lying(vW.xz))*(.18+.55*u))+vC*uDay*uDawn*(vec3(.26,.20,.24)+vec3(.55,.30,.24)*u+vec3(1.5,.72,.30)*max(0.,dot(n,normalize(vec3(uSun.x,.2,uSun.z)))));gl_FragColor=vec4(c,1.);${END}}` });
    return [van, small, big].map(g => { const m = S.add(new THREE.Mesh(mergeGeometries(g), mat)); m.visible = false; return m; });
}
function drive(dt) {
    const n = N, L = n.cars; for (let i = 0; i < L.length; i++) {
        const c = L[i], a = L[i - 1]; let v = c.want ?? AB.v; where(c, _a, _b); const dark = Math.abs(wrap(Math.atan2(_a.x, -_a.z) - n.th)) * Math.hypot(_a.x, _a.z) > wide(c.s) * 1.6; if (c.s > 30 && c.s < 240 && dark) v *= 0.45; if (c.stop != null) v = Math.min(v, Math.max(0, (c.stop - c.s) * 0.9)); if (a) v = Math.min(v, Math.max(0, (a.s - c.s - (c.gap || 13)) * 0.8));
        c.v += cl(v - c.v, -9 * dt, 6 * dt); c.s += c.v * dt; c.brake += ((v < c.v - 0.4 || c.v < 0.4 ? 1 : 0) - c.brake) * tau(dt, 12); c.lamp = 1 - ease((c.s - ROAD.bend - 26) / 26);
        if (i < 2 && c.s > ROAD.from - 2) for (let k = 0; k < n.L.length; k++) { const q = n.L[k], id = k + i * 1e4; if (Math.abs(q.u + ROAD.from - c.s - 2) < 0.9 && !n.rang.has(id)) { n.rang.add(id); if (Math.abs(q.v - vAt(c, c.s)) < 2.6) { if (!i) n.dings++; ring(q, i ? 0.22 : 0.62); } } }
    }
    const big = n.string.grow = 1 + 0.75 * n.high; n.string(L); n.bodies.forEach((m, i) => { const c = L[i]; m.visible = !!c; if (c) { where(c, _a, _b); m.position.copy(_a); m.rotation.y = Math.atan2(-_b.x, -_b.z); m.scale.setScalar(big); } });
}
const STEPS = [0, 2, 4, 7, 9];
/** The coin says its note again, the one it had when it was laid (never two in one breath). */
function ring(q, vol) { const n = N, G = n.S.gold, i = G ? G.L.findIndex(c => c.u === q.u && c.v === q.v) : -1; if (i >= 0) G.ring(i); if (n.t - n.dingT < 0.07) return; n.dingT = n.t; const k = note(q.v), m = 68 + STEPS[k % 5] + 12 * Math.floor(k / 5), take = m < 74 ? 1 : m < 86 ? 2 : 3; n.W.M.play("coin", { take, rate: 2 ** ((m - 56 - take * 12) / 12), vol, hz: 7000 }); if (vol > 0.4) rumble(0.03, 0.12, 14); }

// ── the hands ──
const free = e => !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]")) && !ctx.paused, xy = e => [e.clientX / innerWidth, e.clientY / innerHeight];
const pair = () => { const [a, b] = [...N.f.values()], x = (b[0] - a[0]) * innerWidth, y = (b[1] - a[1]) * innerHeight; return { m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: Math.hypot(x, y) || 1, a: Math.atan2(y, x) }; };
const up = e => { const n = N, p = n && n.f.get(e.pointerId); if (!p) return; n.f.delete(e.pointerId); n.pair = null; if (n.hold === "beam" && n.air && !n.f.size && n.down && n.t - n.down.t < 0.35 && Math.hypot(p[0] - n.down.p[0], p[1] - n.down.p[1]) < 0.03) { const [x, z] = under(n.S.set.camera, ...p), a = Math.atan2(x, z); if (Math.hypot(x, z) > 20) { n.goal = Math.abs(a) < 0.16 ? 0 : cl(a, -1.4, 1.4); n.slow = 5; n.touched = n.t; return; } } settle(); };
const FINGER = [["pointerdown", e => { if (!N || !free(e)) return; N.f.set(e.pointerId, xy(e)); N.pair = null; N.down = { t: N.t, p: xy(e) }; }], ["pointerup", up], ["pointercancel", up],
    ["wheel", e => { if (N && N.hold && N.air) { N.free.d = cl(N.free.d * Math.exp(e.deltaY * 0.0012), NEAR, FAR); N.touched = N.t; } }],
    ["pointermove", e => {
        const n = N, was = n && n.f.get(e.pointerId); if (!was || !n.air) return; const p = xy(e), cam = n.S.set.camera;
        if (n.f.size > 1 && n.hold) { const a = n.pair || pair(); n.f.set(e.pointerId, p); const b = n.pair = pair(); push(a.m, b.m); n.free.d = cl(n.free.d * a.d / b.d, NEAR, FAR); const t = wrap(b.a - a.a); if (Math.abs(t) < 0.5) n.free.a += t; n.touched = n.t; return; }
        n.f.set(e.pointerId, p); if (n.hold === "look") { push(was, p); n.touched = n.t; } else if (n.hold === "beam") { const [ax, az] = under(cam, ...was), [bx, bz] = under(cam, ...p); if (Math.hypot(bx, bz) > 14) turn(wrap(Math.atan2(bx, bz) - Math.atan2(ax, az))); }
    }]];
/** The picture goes with the finger: what was under it stays under it. (under: x of the world, and −z) */
function push(a, b) { const n = N, cam = n.S.set.camera, [ax, az] = under(cam, ...a), [bx, bz] = under(cam, ...b); n.free.u += az - bz; n.free.v -= ax - bx; n.free.moved = true; }
function turn(d) { const n = N; if (!d) return; n.th = wrap(n.th + d); n.touched = n.t; n.goal = null; }
/** Left near the road, it lies down on it by itself. */
function settle() { const n = N; if (n.hold === "beam" && !n.f.size && Math.abs(n.th) < 0.10 && Math.abs(n.th) > 0.002) n.goal = 0; }
const dead = (v, d) => (Math.abs(v || 0) > d ? v : 0);
function sticks(dt) {
    const n = N, x = dead(input.moveX, 0.12), y = -dead(input.moveY, 0.12), lx = dead(input.lookX, 0.15), ly = dead(input.lookY, 0.15); if (n.air && (lx || ly) && !n.f.size) { n.free.a -= lx * dt * 0.9; n.free.d = cl(n.free.d * Math.exp(ly * dt * 0.9), NEAR, FAR); n.touched = n.t; }
    if (!x && !y) { if (n.sticks) { n.sticks = false; settle(); } return; } n.sticks = true; const e = n.S.set.camera.matrixWorld.elements;
    if (n.hold === "look" && n.air) { const s = n.air.D * n.free.d * 0.42 * dt; n.free.u -= (e[2] * x + e[6] * y) * s; n.free.v -= (e[0] * x + e[4] * y) * s; n.free.moved = true; n.touched = n.t; }
    // (the beam's far end goes where the stick points)
    if (n.hold === "beam") { const tx = Math.cos(n.th), tz = Math.sin(n.th); turn((x * (e[0] * tx + e[2] * tz) + y * (e[4] * tx + e[6] * tz)) * dt * 0.62); }
}

// ── the lens ──
const tall = () => N.S.set.camera.aspect < 1;
/** The whole road: how high above it. */
const whole = () => { const a = N.S.set.camera.aspect, k = 2 * Math.tan(AB.fov * PI / 360); return Math.max(AB.len / k / (a < 1 ? 1 : a), 46 / k / Math.min(1, a)); };
/** air: { u, v: what's in the middle, D: how far off, p: how steeply (rad; a quarter: straight down), a: 0 the road runs up the glass, as from the lamp; ½ sideways, the sea on top (a little less: from the lower left to the upper right); 1 down the glass, as one writes upright } */
const top = (o = {}) => ({ u: AB.at - ROAD.from, v: 0, D: whole(), p: PI / 2, a: tall() ? 1 : 0.415, f: AB.fov, ...o });
/** The first half of it one looks along the road, and then a little to the left, where the sky is orange; the second half it goes up. */
function flight(k) { const a = ease(k / 0.55), b = ease((k - 0.40) / 0.60), e = top(); return { u: lerp(lerp(67.2, 150, a), AB.at, b) - ROAD.from, v: lerp(0, e.v, b), D: Math.exp(lerp(Math.log(lerp(72.3, 66, a)), Math.log(e.D), b)), p: lerp(0.39 - 0.10 * a, PI / 2, b), a: lerp(0.17 * ease((k - 0.08) / 0.34), e.a, ease((k - 0.46) / 0.54)), f: lerp(tall() ? 62 : 50, AB.fov, ease((k - 0.30) / 0.60)) }; }
function lens(dt) {
    const n = N, c = n.S.set.camera; if (!n.air) { const [a, b, f] = n.T.shot(n.shot)[c.aspect < 1 ? "t" : "w"]; c.position.set(...a); c.position.x += Math.sin(n.t * 0.5) * 0.005; c.position.y += Math.sin(n.t * 0.83) * 0.003; c.up.set(0, 1, 0); c.lookAt(_a.set(...b)); c.fov = f; c.near = 0.08; c.updateProjectionMatrix(); return; }
    if (n.go) { const g = n.go; g.t += dt; const k = ease(g.t / g.sec), q = g.to(); for (const i of ["u", "v", "p", "a", "f"]) n.air[i] = lerp(g.from[i], q[i], k); n.air.D = Math.exp(lerp(Math.log(g.from.D), Math.log(q.D), k)); if (k >= 1) n.go = null; } else if (n.follow) { const q = n.follow(), k = dt ? tau(dt, 5) : 1; for (const i in q) n.air[i] += (q[i] - n.air[i]) * k; }
    // (however far one pushes it, there's always road in it; left alone, it goes back)
    const F = n.free; F.u = cl(F.u, 5 - AB.at, AB.len - AB.at); F.v = cl(F.v, -60, 60); if (n.hold !== "look" && n.t - n.touched > 0.5) { const k = tau(dt, 1.6); F.u -= F.u * k; F.v -= F.v * k; F.a -= F.a * k; F.d += (1 - F.d) * k; }
    const q = n.air, D = q.D * F.d, y = q.a * PI + F.a, sway = Math.sin(n.t * 0.31) * D * 0.004; _b.set(-Math.sin(y), 0, -Math.cos(y)); _a.set(-q.v - F.v + sway, 0, -(ROAD.from + q.u + F.u)); c.position.copy(_a).addScaledVector(_b, -Math.cos(q.p) * D); c.position.y = Math.sin(q.p) * D; c.up.copy(_b).multiplyScalar(Math.sin(q.p)); c.up.y = Math.cos(q.p); c.lookAt(_a); c.fov = q.f; c.near = D > 60 ? 2 : 0.08; c.updateProjectionMatrix(); c.updateMatrixWorld();
}
const _a = new V3(), _b = new V3(), air = (to, sec) => { const n = N; n.go = { t: 0, sec, from: { ...n.air }, to }; };
function outside(a) { const n = N; n.T.show(false); n.S.tiller.visible = false; n.air = a; n.free = { u: 0, v: 0, d: 1, a: 0 }; }

// ── every frame ──
function tick(dt, Pr) {
    const n = N, U = n.S.U; n.t += dt; if (n.want && Pr && (Pr.interact || Pr.confirm)) { n.goal = 0; n.slow = 5; n.touched = n.t; rumble(0.1, 0.2, 40); } sun(dt); THUMBS.stick(n.hold ? "soft" : "off"); if (n.hold) sticks(dt); const was = n.th; if (n.motor) n.om += ((n.slowly ? 0.014 : 2 * PI / AB.every) - n.om) * tau(dt, 2); else n.om = Math.max(0, n.om - dt * 0.4); n.th = wrap(n.th + n.om * dt);
    if (n.goal != null) { n.th += wrap(n.goal - n.th) * tau(dt, n.slow || 5); if (Math.abs(wrap(n.th - n.goal)) < 0.002) { n.th = n.goal; n.goal = null; n.slow = 0; click(); } }
    n.lies = !n.motor && Math.abs(n.th) < AB.on ? (n.lies || 0) + dt : 0; U.uTh.value = n.th; n.lamp.round(dt, n.motor ? 0 : Math.abs(wrap(n.th - was)) / Math.max(dt, 1e-3) * 0.6);
    if (n.cars.length) drive(dt); n.W.update({ t: n.t, wind: 0.10, windZ: 0, calm: 0.16 }); lens(dt); if (n.air) { const y = n.S.set.camera.position.y, h = ease((y - 40) / 160); U.uHigh.value = h; n.dots.visible = h > 0.02; n.H.roof.visible = y > 40; n.high = h; } else n.high = 0;
    // (on the light, a little way out from the tower)
    padSign(n, n.want && n.air ? _a.set(Math.sin(n.th) * AB.sign, 0, -Math.cos(n.th) * AB.sign) : null, n.S.set.camera); // (from up there the beam is a long white plank: softer, so that the gold in it stays gold)
    U.uBeam.value = n.up * (1 - 0.40 * n.high); n.H.glow(n.high); n.H.tick(dt, n.t); n.S.update(dt, n.t); if (n.S.gold && n.high) n.S.gold.beam(n.th - PI / 2, 0.5 - 0.36 * n.high, [0, 0]); n.T.tick(dt); n.Z.tick(dt);
    if (n.air) n.flock.tick(dt, n.t, n.up > 0.5 ? n.th : 9, n.high); const R = n.dots.material.uniforms.uRun, he = n.cars[0]; if (!he || !n.high) R.value = -900; else { const at = Math.max(he.s, 0); R.value = R.value < at - 24 ? AB.len : R.value - dt * 105; }
}
const click = () => { tone(520, 0.05, "triangle", 0.05, 380); noise(0.04, 0.03, 2200); rumble(0.2, 0.3, 40); };

// ── what happens ──
async function play(n) {
    const gone = () => N !== n, { Z, T, S } = n, { wait, when, over } = Z, say = async (...l) => { for (const id of l) { await talk.say(id); if (gone()) return true; } return false; }, any = read(facts().wrote).length > 0;
    // the two of them behind the glass; the light comes round behind them, and into the lens
    await 0; if (gone()) return; void fade(1, 0, "#fff"); void fade(0, 1.0, "#fff"); T.M.feel("calm"); T.L.feel("spent"); T.L.look(_out); T.M.look(_out); n.log.push("room"); n.lamp.below(0.4);
    await when(() => n.th > -0.36 && n.th < 0.3); if (gone()) return; await fade(1, 0.45, "#fffaf0"); if (gone()) return;
    // and this time the picture goes with it: out over the road, past a strip of orange, and up
    outside(flight(0)); n.th = -0.04; n.om = 0.014; n.slowly = true; n.log.push("out"); dawn("fly"); lens(0); void fade(0, 0.9, "#fffaf0"); noise(1.6, 0.05, 500); await over(AB.fly, (k, t) => { n.air = flight(cl(t / AB.fly)); if (t > AB.fly * 0.5) n.slowly = false; }); if (gone()) return; n.air = top(); n.follow = top; n.phase = "whole"; n.log.push("whole"); dawn("look");
    // all of it. It's hers: push it, turn it, come nearer
    n.hold = "look"; await wait(0.4); if (gone()) return; if (await say(...any ? ["bubbebynine", "ohokay"] : ["justrows", "wrongwithrows"])) return;
    // two headlights from Midwood; the motor stops, far below, and the light stands still out over the sea
    const he = somebody(1, { s: -92, want: 12, stop: -4 }); n.log.push("comes"); await wait(AB.see); if (gone()) return; n.hold = ""; n.f.clear(); void talk.say("givehimlight"); dawn("beam"); const start = () => top(tall() ? { u: 62, D: whole() * 0.66 } : { u: 60, v: -7, D: whole() * 0.80 }); /* (and he's in the picture) */ n.follow = null; air(start, 2.0); n.motor = false; n.lamp.below(0); click(); n.log.push("off"); n.om = 0; n.slow = 2.2; n.goal = AB.stop; await wait(1.5); if (gone()) return;
    n.follow = start; n.phase = "beam"; he.want = 6; n.hold = "beam"; n.want = true; n.log.push("beam");
    // ✋ the light. It stays where one leaves it
    const mine = await when(() => n.lies > 0.30 && !n.f.size || n.lies > 1.2, AB.help); if (gone()) return; n.want = false; n.log.push(mine ? "does" : "herself"); if (!mine) { n.slow = 1.3; n.goal = 0; await when(() => Math.abs(n.th) < 0.01, 6); if (gone()) return; } else n.goal = 0;
    // he has seen it
    he.stop = null; he.want = 9; await when(() => he.s > 16, 6); if (gone()) return; n.phase = "ride"; n.hold = ""; n.log.push("ride");
    if (RIDE) { await fade(1, 0.25); if (gone()) return; n.away = true; await RIDE.ride({ wrote: facts().wrote || "", own: facts().own || 0, crossed: facts().crossed, sun: AB.sun.beam, quit: () => { if (N === n) { N = null; n.W.stop(); n.S.dispose(); } } }); if (gone()) return; n.away = false; setState("smAbove"); }
    // down beside the road, and the sun is up: he goes by, on her line, and away into it. Behind him comes another one
    dawn("after"); dawn("end"); he.s = 62; he.v = he.want = AB.v * 0.8; n.up = 0; n.phase = "sun"; n.log.push("sun"); n.air = beside(0, he.s); n.follow = null; lens(0); void fade(0, 0.5); const at = n.t; n.follow = () => beside(n.t - at, he.s); somebody(5, { s: he.s - 58, v: AB.v * 0.8, want: AB.v * 0.8, gap: 16 }); n.log.push("second"); await wait(1.9); if (gone()) return;
    if (facts().crossed === "honked") { horn("his", 0.1); n.log.push("honk"); await wait(1.3); if (gone()) return; } else { await wait(0.5); if (gone()) return; }
    if (await say("saidhello")) return; await wait(0.5); if (gone()) return; if (await say("droveoverit")) return; await wait(1.9); if (gone()) return;
    await fade(1, 0.6); if (gone()) return; n.log.push("over"); if (n.res) n.res();
}
/** Beside the road, a man's height above the grass, looking out over it at the sun, and along with him as far as the last of it; t: for so many seconds, and it climbs a little. */
const beside = (t, s) => ({ u: Math.min(s - 8, 142), v: 1.5, D: (tall() ? 40 : 34) + t * 1.5, p: 0.17 + Math.min(0.10, t * 0.010), a: tall() ? 0.26 : 0.30, f: tall() ? 58 : 40 });
const _out = new V3(0, 8, -60);
export const COND = {}, PLACES = {}, SETS = { above: { need, enter } };
export const ACT = { abgo: () => new Promise(res => { if (N) N.res = res; else res(); }) };
export const BEATS = [{ id: "above", cut: true, from: { set: "above" }, steps: [["do", "abgo"]] }];
