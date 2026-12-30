// features/fivemin/thirtynine.js — 6.7 WHO HAS BUNIM?, the last of its three pictures (chapter 6), state "smThirty": City Hall, a 37, and on a bench, on his cushion, a man in a suit who has been sitting there since Thursday morning (lobbyset.js; try=who&from=hall | door | string | him | ask | cushion).
// From the handle of the front door a string leads away into the house. Whoever opens the door pulls it: that's all there is to do here. Whoever doesn't, for WAY.waits seconds: Malka does, with her foot.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import { ensureModels } from "../../models.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as X from "./sound.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as F from "./neighbors.js";
import * as B from "./props.js";
import { fade } from "./stage.js";
import { facts } from "./state.js";
import { promptAt } from "./night.js";
import { faces } from "./guard.js";
import { hung } from "./carlamp.js";
import { cord } from "./cord.js";
import { gfx } from "../../core/quality.js";
import { makeLobby, HL } from "./lobbyset.js";
import { shortHall } from "./hallset.js";
import { cityfront, FRONT } from "./cityfront.js";
import { minibus } from "./bus.js";
const V = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** him: where he sits, cush: his cushion · bubby: she, on it, later · waits: so long nobody opens the door · far: until what's at the other end falls over, still: and then until the bell · thinks: the display */
export const WAY = { him: [-1.35, 0.255], cush: 0.285, bubby: [-1.35, 0.40], waits: 14, far: 1.5, still: 1.35, thinks: 2.6, out: 400 };
const EX = WAY.out, HANDLE = [1.08, 1.15, -0.10];
let N = null; export const now = () => N;

// ───────────── pictures ───────────── t upright, w sideways: [from, to, how wide] · drift: metres a second · out: before the house, not in it
const SHOT = {
    front: { out: 1, t: [[EX + 9.5, 7.6, 30], [EX - 1.6, 5.2, 4], 50], w: [[EX + 9.5, 7.2, 27], [EX - 2.6, 5.2, 4], 38], drift: [-0.16, 0, -0.16] },
    red: { t: [[-0.35, 1.05, 2.20], [1.75, 1.80, -2.8], 58], w: [[-2.75, 1.32, 2.05], [0.75, 1.42, -2.8], 46], drift: [-0.03, 0, -0.05] },
    him: { t: [[-0.55, 1.12, -1.55], [-1.30, 0.98, 0.25], 44], w: [[-0.45, 1.12, -1.60], [-1.10, 1.02, 0.25], 34], drift: [0, 0, 0.03] },
    bow: { t: [[-0.05, 1.32, 1.95], [0.47, 1.10, 2.72], 38], w: [[-0.05, 1.32, 1.95], [0.40, 1.12, 2.72], 30], drift: [0.01, 0, 0.02] },
    along: { t: [[4.62, 1.42, -1.02], [1.82, 0.88, 1.72], 58], w: [[4.62, 1.40, -1.02], [1.50, 1.02, 1.72], 27] },
    small: { t: [[8.78, 1.52, -3.35], [8.30, 0.92, -8.2], 62], w: [[8.92, 1.50, -3.35], [8.25, 1.06, -8.2], 46] },
    show: { t: [[1.55, 1.62, 0.25], [2.18, 2.20, -2.8], 34], w: [[1.45, 1.62, 0.25], [2.20, 2.22, -2.8], 26], drift: [0.02, 0.01, -0.07] },
    clock: { out: 1, t: [[EX + 3.4, 11.4, 13.5], [EX - 0.05, 10.2, 1], 27], w: [[EX + 3.4, 11.4, 13.5], [EX - 0.05, 10.2, 1], 18] },
    loose: { t: [[-0.42, 0.86, 0.85], [0.18, 0.10, 2.08], 46], w: [[-0.50, 0.80, 0.85], [0.28, 0.16, 2.08], 38] },
    pockets: { t: [[0.05, 1.24, 0.72], [0.08, 1.02, 2.30], 42], w: [[0.05, 1.22, 0.62], [0.12, 1.04, 2.30], 33] },
    thats: { t: [[-0.72, 1.42, -2.05], [-1.22, 1.14, 0.40], 48], w: [[-0.62, 1.42, -2.10], [-0.72, 1.14, 0.40], 38] },
    oh: { t: [[-0.78, 1.60, 1.42], [-1.28, 1.22, -0.10], 42], w: [[-0.78, 1.58, 1.42], [-1.20, 1.26, -0.10], 34] },
    she: { t: [[-0.72, 1.40, 0.95], [0.06, 1.20, 2.95], 42], w: [[-0.62, 1.38, 0.95], [0.02, 1.22, 2.95], 32], drift: [0.02, 0, 0.05] },
    mayors: { t: [[-0.95, 1.98, -0.85], [2.9, 1.42, -1.42], 54], w: [[-0.75, 1.92, -0.55], [2.9, 1.36, -1.42], 38], drift: [0.06, 0, -0.02] },
    down: { t: [[0.98, 1.66, 1.55], [1.30, 0.42, 7.4], 38], w: [[0.98, 1.64, 1.55], [1.30, 0.55, 7.4], 30] },
    ask: { t: [[0.98, 1.34, -0.28], [-0.05, 1.12, 1.80], 55], w: [[0.98, 1.34, -0.28], [-0.14, 1.16, 1.80], 36], drift: [-0.012, 0, 0.018] },
    maybe: { t: [[-0.22, 1.40, 0.72], [0.16, 1.24, 1.97], 38], w: [[0.26, 1.38, 0.22], [0.02, 1.25, 1.85], 23] },
    gone: { t: [[0.72, 1.48, 0.10], [-0.20, 1.02, 3.4], 52], w: [[0.95, 1.45, 0.05], [-0.25, 1.06, 3.4], 40] },
    cushion: { t: [[-0.25, 1.22, -1.75], [-1.30, 0.92, 0.30], 46], w: [[-0.15, 1.22, -1.80], [-1.10, 0.98, 0.30], 36] },
    last: { t: [[-2.42, 1.40, 1.50], [0.45, 1.60, -1.2], 48], w: [[-2.62, 1.40, 1.55], [0.55, 1.50, -1.2], 38], drift: [0.02, 0, -0.02] },
};
export { SHOT };
const tall = () => N.S.set.camera.aspect < 1;
const cut = name => { if (!N) return; N.shot = name; N.snap = true; N.st = 0; N.log.push(name); };
function view(dt) { const c = N.S.set.camera, s = SHOT[N.shot], [f, t, v] = s[tall() ? "t" : "w"], d = s.drift || [0, 0, 0], k = Math.min(N.st, 9); c.position.set(f[0] + d[0] * k, f[1] + d[1] * k + Math.sin(N.t * 0.83) * 0.006, f[2] + d[2] * k); if (N.bump != null) { N.bump += dt; const b = N.bump - 0.42; if (b > 0) c.position.y -= 0.022 * Math.exp(-b * 7) * Math.cos(b * 41); } c.lookAt(t[0], t[1], t[2]); c.fov = v; c.near = 0.06; c.updateProjectionMatrix(); c.updateMatrixWorld(); N.snap = false; }

// ───────────── time ─────────────
const when = (fn, max = 1e9) => new Promise(res => N && N.w.push({ fn, max, t: 0, res })), wait = s => when(() => false, s), says = (id, k) => { N.talks = k; return talk.say(id); };

// ───────────── who ─────────────
const CAST = { mirel: () => FOLK.mirel(), bubbe: () => { const b = FOLK.bubbe(); b.outside(true); return b; }, zaidy: () => FOLK.zaidy(), leibish: () => { const l = FOLK.leibish(); l.wear({ leash: false }); return l; }, bathrobe: () => FOLK.bathrobe(), fraidy: () => FOLK.fraidy(), judge: () => FOLK.judge(), feldstein: () => FOLK.feldstein(), malka: () => { const m = FOLK.malka(); m.wear({ pad: false, pen: false }); return m; }, bubby: () => { const b = FOLK.benchBubby(); b.wear({ umbrella: false }); return b; } };
export const need = () => { X.load("lobby"); X.load("who"); return Promise.all([ensureModels(["lulu"]), F.luluReady(), FOLK.ready("mirel", "bubbe", "zaidy", "leibish", "bathrobe", "fraidy", "judge", "feldstein", "malka", "benchBubby", "bunim", "cushion")]); };
const person = (key, f) => { N.S.set.scene.add(f.obj); return N.who[key] = { key, f, x: 0, y: 0, z: 0, h: PI, v: 0, top: 1, path: [], look: null }; };
const put = (p, x, z, h = PI, y = 0) => Object.assign(p, { x, z, y, h, v: 0, path: [], turn: undefined });
const goes = (p, pts, v = 1.1) => new Promise(res => { p.path = pts.map(q => [...q]); p.top = v; p.res = res; });      // [x, z, how it stands in the end, y]
function moves(p, dt) {
    const o = p.f.obj; if (!o.visible) return; const q = p.path[0]; let want = 0;
    if (q) { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); want = p.path.length === 1 ? Math.min(p.top, 0.12 + d * 1.8) : p.top; if (d > 0.02) p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 7); const s = Math.min(d, p.v * dt); if (d > 1e-4) { p.x += dx / d * s; p.z += dz / d * s; } if (q[3] !== undefined) p.y = lerp(p.y, q[3], d < 0.02 ? 1 : cl(s / Math.max(d, s) * 1.6)); if (d - s < 0.02) { p.path.shift(); if (!p.path.length) { if (q[2] != null) p.turn = q[2]; const r = p.res; p.res = null; if (r) r(); } } }
    else if (p.turn !== undefined) { const d = wrap(p.turn - p.h); p.h += d * tau(dt, 5); if (Math.abs(d) < 0.01) p.turn = undefined; }
    p.v = lerp(p.v, want, tau(dt, 8)); const free = !p.own; if (free) { o.position.set(p.x, p.y, p.z); o.rotation.y = p.h; } if (p.carry) p.carry(p); p.f.look(p.look); p.f.update(dt, { walk: p.v < 0.06 ? 0 : p.v, sit: !!p.sits, talk: N.talks === p.key && !!talk.speaking() });
    if (p.v > 0.3 && !SHOT[N.shot].out && p.z < HL.front + 3.4 && (p.foot = (p.foot || 0) + p.v * dt) > (p.v > 1.9 ? 0.75 : 0.5)) { p.foot = 0; N.M.play("lobby-step", { vol: 0.16 * (p.key === "malka" ? 1.3 : 1), rate: 0.9 + Math.random() * 0.25, pan: cl(p.x * 0.2, -0.6, 0.6) }); }
}

// ───────────── the string ───────────── from the bow on the handle, through the opening, over the counter, and in at the little door
/** Loose: over the marble, any old way. Tight: from corner to corner. Both with the same number of points. */
const LOOSE = new THREE.CatmullRomCurve3([[0.62, 0.42, 2.45], [0.78, 0.024, 2.22], [1.30, 0.022, 1.62], [1.02, 0.022, 1.10], [1.95, 0.022, 1.05], [2.55, 0.022, 0.45], [3.25, 0.022, 0.72], [4.15, 0.022, 0.15], [4.60, 0.022, -0.45], [5.55, 0.022, -0.40], [6.05, 0.024, -0.98], [6.25, 0.62, -1.24], [6.32, 1.125, -1.27], [7.05, 1.115, -1.86], [8.05, 0.50, -2.55], [8.42, 0.03, -3.0], [8.22, 0.022, -5.2], [8.50, 0.022, -7.4], [8.36, 0.05, -9.80]].map(p => new V(...p)), false, "centripetal").getSpacedPoints(47).map(p => [p.x, Math.max(0.02, p.y), p.z]), FREE = 9;      // (FREE: so many of its points come along when the bow gives)
const CORNER = [[0.555, 1.02, 2.73], [6.32, 1.125, -1.27], [7.05, 1.115, -1.86], [8.06, 1.02, -2.76], [8.36, 0.30, -9.80]];
function tightAt(i, h) { const P = [[h.x, h.y, h.z], ...CORNER], L = P.slice(1).map((p, k) => Math.hypot(p[0] - P[k][0], p[1] - P[k][1], p[2] - P[k][2])), sum = L.reduce((a, b) => a + b, 0); let s = (i + 1) / LOOSE.length * sum, k = 0; while (k < L.length - 1 && s > L[k]) s -= L[k++]; const u = cl(s / L[k]); return P[k].map((v, j) => lerp(v, P[k + 1][j], u)); }
function string() { const c = cord([[0, 1, 0], ...LOOSE], { r: 0.0072, colour: "#b8272c", seg: 150, sag: 0, glow: 0.34 }); N.S.inn.add(c.m); const bow = new THREE.Group(), col = "#b8272c", loop = s => new THREE.TorusGeometry(0.026, 0.0052, 7, 18).scale(1.35, 0.8, 1).rotateZ(s * 0.35).translate(s * 0.034, 0.006, -0.026), tail = s => new THREE.CylinderGeometry(0.0046, 0.0046, 0.085, 6).rotateZ(s * 0.5).translate(s * 0.022, -0.045, -0.026); bow.add(B.fuse([[loop(1), col], [loop(-1), col], [tail(1), col], [tail(-1), col], [new THREE.SphereGeometry(0.0095, 10, 8).translate(0, 0, -0.026), col], [new THREE.TorusGeometry(0.0215, 0.0045, 7, 18).rotateX(PI / 2), col], [new THREE.TorusGeometry(0.0215, 0.0045, 7, 18).rotateX(PI / 2).translate(0, 0.009, 0), col]], { roughness: 0.9, emissive: "#3a0a0c", emissiveIntensity: 0.5 })); N.S.inn.add(bow); N.S.set.own(bow.children[0].geometry, bow.children[0].material, c.m.geometry, c.m.material); return { c, bow, k: 0, v: 0, to: 0, off: 0, hum: 0 }; }
/** Where the door's handle is just now. */
const handle = (out = new V()) => { const a = -N.S.door * 1.45, s = Math.sin(a), c = Math.cos(a); return out.set(-0.61 + HANDLE[0] * c + HANDLE[2] * s, HANDLE[1], HL.front - HANDLE[0] * s + HANDLE[2] * c); };
const END = [0.12, 0.022, 2.04];      // (right in front of Fraidy's feet)
function strings(dt) {
    const T = N.T, h = handle(); T.v += ((T.to - T.k) * 420 - T.v * 15) * Math.min(dt, 0.033); T.k = cl(T.k + T.v * Math.min(dt, 0.033), 0, 1.04); T.hum = Math.max(0, T.hum - dt * 0.75); if (T.gone) T.off = Math.min(1, T.off + dt / 0.55); const off = T.off, e = off * off; T.bow.visible = !T.gone; T.bow.position.copy(h); T.bow.rotation.y = -N.S.door * 1.45;
    const from = [lerp(h.x, END[0], ease(off * 1.1)), Math.max(END[1], lerp(h.y, END[1], e)), lerp(h.z, END[2], ease(off * 1.1))], slack = T.k, P = LOOSE.map((q, i) => { const t = tightAt(i, h), w = T.hum * 0.055 * Math.sin((i + 1) / LOOSE.length * PI * 3) * Math.sin(N.t * 58), l = i < FREE && off ? LOOSE[FREE].map((v, j) => lerp(q[j], lerp(END[j], v, (i + 1) / (FREE + 1)) + (j === 2 ? -0.16 * Math.sin((i + 1) / (FREE + 1) * PI) : 0), ease(off))) : q; return [lerp(l[0], t[0], slack), lerp(l[1], t[1], slack) + w, lerp(l[2], t[2], slack)]; });
    T.c.set([from, ...P]); T.c.tick(dt);
}

// ───────────── it begins ─────────────
export function enter(o = {}) {
    HUD.prompt(""); const free = !!o.free, S = makeLobby({ machine: [2.52, 2.25] }), L = F.lulu(), low = gfx.tier === "low"; S.set.camera.far = 140; S.set.scene.add(L.obj); S.set.scene.add(S.lampL, S.red); S.paper = 0; S.window = 0; S.small = 0.42; S.n = 37; S.snip = 0.35; S.rain = 0.10; S.lamp = [0.05, 0.03, 0.02]; S.set.camera.updateProjectionMatrix();
    N = { S, L, low, free, empty: o.empty, M: X.mouth(), t: 0, st: 0, w: [], log: [], who: {}, shot: "front", phase: "still", snap: true, idle: 0, want: false, talks: "", lampTo: null, door: 0, red: 1 };
    for (const k in CAST) person(k, CAST[k]()); const b = N.b = person("bunim", FOLK.bunim({ suit: true })); N.lu = person("lulu", L); N.cush = FOLK.cushion(); S.inn.add(N.cush); N.cush.position.set(WAY.him[0], 0.50, WAY.cush); N.cush.rotation.y = PI + 0.05; put(b, ...WAY.him, PI); b.sits = true; b.f.pose("hatknee", 0); b.f.feel("hopes");
    N.way = shortHall(S.set, { low }); N.way.g.position.set(HL.small[0], 0, HL.back); N.front = cityfront(S.set, { x: EX }); N.front.clock(50); N.T = string(); const own = g => { g.traverse(q => { if (q.isMesh) S.set.own(q.geometry, ...[].concat(q.material)); }); return g; };
    // (the bus and her car, once before the house and once as one sees them through the glass)
    N.bus = minibus(own); S.set.scene.add(N.bus.g); N.bus.g.scale.z = -1; N.bus.lamp.intensity = 5; N.bus.lamp.position.z = 0.2; N.bus.step.visible = false; N.car2 = S.car; N.lamp = hung(S.car, facts().went, 2.4);
    for (const k in CAST) N.who[k].f.soaked && k !== "malka" && N.who[k].f.soaked(0.3); L.pose && L.pose("stand", 0); A.setMusic(null); faces(S.set.camera); setState("smThirty"); const q = new URLSearchParams(location.search); void play(N, free && q.get("from") || "hall");
}
registerState("smThirty", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; document.body.classList.remove("lulu-interior"); HUD.prompt(""); const n = N; N = null; n.M.stop(1); n.lamp.free(); n.way.dispose(); n.T.c.dispose(); n.S.dispose(); X.free("lobby"); X.free("who"); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smThirty", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });

/** The bus and her car stand: before the house (out), or down there behind the glass. */
function wheels(out, k = 1) { const g = N.bus.g, c = N.car2; if (out) { const x = EX + 0.2 - (1 - k) * 17; g.position.set(x, 0, 13.9); g.rotation.y = PI / 2; if (c.parent !== N.S.set.scene) N.S.set.scene.add(c); c.position.set(EX - 6.8 - (1 - k) * 21, 0, 14.0); c.rotation.y = PI / 2; } else { g.position.set(-4.3, HL.y, 12.9); g.rotation.y = PI / 2; if (c.parent !== N.S.set.scene) N.S.set.scene.add(c); c.position.set(3.4, HL.y, 12.9); c.rotation.y = PI / 2; } }

const DOOR = { lulu: [0.98, 3.52, -2.55], mirel: [0.10, 4.62, PI], bubbe: [-0.72, 4.95, 2.9], zaidy: [-1.20, 5.25, 2.8], leibish: [0.62, 5.35, -2.9], bathrobe: [1.20, 5.10, -2.8], fraidy: [-0.42, 4.20, 2.95], judge: [-0.35, 5.70, PI], feldstein: [0.30, 5.95, PI], malka: [1.55, 4.35, -2.5], bubby: [-1.45, 4.45, 2.6] };
/** Inside: Fraidy first (what's on the floor lies before her feet), Lulu beside the door, Mirel still in it. */
const IN = { fraidy: [0.10, 2.32, PI], lulu: [0.98, 2.30, -2.5], mirel: [0.02, 3.02, PI], judge: [1.35, 1.30, 2.4], leibish: [-0.95, 2.42, 2.9], bathrobe: [-1.45, 2.20, 2.8], bubby: [-0.55, 2.62, 3.0], malka: [0.52, 3.45, -2.8], feldstein: [0.75, 3.95, PI], zaidy: [-0.85, 3.75, 2.9], bubbe: [-0.30, 3.85, 3.0] };
/** …and out of the way of the two of them. */
const ASIDE = { fraidy: [1.38, 1.42, -2.0], leibish: [1.72, 0.98, -1.9], bathrobe: [2.15, 1.10, -1.8], bubby: [0.98, 0.98, -2.2], judge: [2.35, 0.60, -1.7], malka: [1.05, 3.85, -2.7] };
const set = (at, keys = Object.keys(at)) => { for (const k of keys) put(N.who[k], at[k][0], at[k][1], at[k][2]); };
const eyes = k => N.who[k].f.B.head;

async function play(n, from) {
    const W = n.who, { S, M, T } = n, ORDER = ["hall", "door", "string", "him", "ask", "cushion"], at = ORDER.indexOf(from), skip = k => at > ORDER.indexOf(k), on = () => N === n; set(DOOR); W.lulu.look = null; for (const k of ["mirel", "fraidy", "bubby"]) W[k].look = W.bunim.f.B.head;
    if (!skip("hall")) {      // the house; and inside it something is red
        n.roll = 0; cut("front"); M.play("bus-goes", { vol: 0.35, hz: 900 }); await wait(4.6); if (!on()) return; cut("red"); n.roll = null; await wait(2.8); cut("him"); await wait(3.4); if (!on()) return;
    }
    if (!skip("door")) { n.roll = null; cut("bow"); await wait(2.7); if (!on()) return; cut("along"); n.idle = 0; n.phase = "door"; await wait(0.7); n.asks = true; await when(() => n.opened); if (!on()) return; }
    if (!skip("string")) {
        // ── the string ── it comes up off the floor from there to here, and then it hums
        n.phase = "still"; if (!n.opened) { n.opened = "from"; cut("along"); } M.play("glass-door", { vol: 0.7 }); n.doorTo = 1; await when(() => S.door > 0.42, 3); if (!on()) return; T.to = 1; T.hum = 1; n.log.push("tight"); M.play("string-tug", { vol: 0.9 }); M.play("rope-creak", { vol: 0.5, rate: 1.5, late: 0.05 }); M.play("string-hum", { vol: 0.8, late: 0.08 }); rumble(0.35, 0.5, 260); await wait(WAY.far); if (!on()) return;
        cut("small"); await wait(0.9); if (!on()) return; T.hum = 0.5; S.smallTo = 1; n.log.push("falls"); M.play("crate-slide", { vol: 0.5, hz: 1400 }); M.play("dish-falls", { vol: 0.55, hz: 1700, late: 0.35, pan: 0.3 }); M.play("door-fall", { vol: 0.6, hz: 700, late: 0.42 }); rumble(0.3, 0.1, 380); n.bump = 0; await wait(WAY.still + 0.4); if (!on()) return;
        cut("show"); await wait(1.15); if (!on()) return; M.play("big-ding", { vol: 1 }); S.n = 38; n.flash = 1; n.log.push("ding"); rumble(0.2, 0.4, 90); await wait(2.3); if (!on()) return;
        // ── up on the tower ── nine minutes to five. It's ten to four. But it's going
        n.min = 50; cut("clock"); await wait(1.5); if (!on()) return; n.jerk = 0; M.play("thick-jerk", { vol: 0.8, hz: 2600 }); M.play("clock-hands", { vol: 0.9 }); n.log.push("jerk"); await wait(2.7); if (!on()) return;
        set(IN); S.n = 38; S.door = n.doorTo = 0.86; W.fraidy.look = new V(...END); W.mirel.look = null; W.lulu.look = eyes("fraidy"); S.lamp = [0.20, 0.10, 0.05]; cut("loose"); n.loose = true; T.to = 0; await wait(0.55); T.gone = true; M.play("string-letgo", { vol: 0.8 }); n.log.push("loose"); await wait(2.0); if (!on()) return;
        cut("pockets"); await wait(0.8); n.pockets = n.t; W.fraidy.f.feel && n.log.push("pockets"); await wait(2.1); if (!on()) return;
    }
    if (skip("string")) { S.door = n.doorTo = 0.86; n.opened = n.opened || "from"; T.k = T.to = 0; T.gone = true; T.off = 1; S.n = 38; S.small = 1; n.pockets = -9; set(IN); S.lamp = [0.20, 0.10, 0.05]; }
    n.lampTo = [0.42, 0.26, 0.12]; const b = W.bunim, m = W.mirel;
    if (!skip("him")) {
        // ── a man whose number it is ──
        cut("thats"); b.look = null; await wait(0.5); void b.f.pose("thatsme", 0.3); b.f.feel("itsme"); b.f.hat("hands"); n.log.push("38"); const line = says("thatsme38", "bunim"); await wait(0.75); if (!on()) return; b.sits = false; b.own = true; void b.f.rise(0.9).then(() => { if (on()) { b.own = false; b.x = b.f.obj.position.x; b.z = b.f.obj.position.z; b.f.pose("hathands", 0.4); b.turn = 0.36; } }); await line; if (!on()) return; await when(() => !b.own, 1.6); b.look = eyes("mirel"); set(ASIDE); cut("oh"); b.f.feel("ashamed"); await wait(1.7); if (!on()) return;
        W.lulu.look = eyes("mirel"); void goes(W.lulu, [[0.92, 1.95, -2.4]], 0.7); m.look = eyes("bunim"); m.f.feel("calm"); cut("she"); await wait(1.5); await says("yourelate", "mirel"); await wait(0.7); if (!on()) return; cut("oh"); await wait(0.35); await says("didntcall", "bunim"); await wait(0.9); if (!on()) return;
        // ── the others ── find the mayors very interesting
        const V1 = { judge: [2.25, -0.98, 1.6], feldstein: [2.2, -1.56, 1.55], leibish: [2.3, -2.15, 1.7], bathrobe: [1.72, -1.90, 1.5], fraidy: [1.72, -1.24, 1.6], malka: [2.2, -0.36, 1.75], bubby: [1.62, -2.45, 1.5] }; set(V1); for (const k in V1) W[k].look = new V(3.02, 1.72 + 0.1 * (k === "fraidy"), W[k].z + 0.1); n.judges = n.t; put(W.lulu, 1.62, -0.55, 1.45); W.lulu.look = new V(3.0, 1.75, -0.8); put(W.bubbe, 0.9, 4.2, 0.2); put(W.zaidy, 1.05, 3.75, 0.2); cut("mayors"); n.log.push("mayors"); await wait(3.3); if (!on()) return;
        n.bag = FOLK.handbag ? FOLK.handbag() : null; down(n); cut("down"); n.log.push("bubbe"); await wait(3.6); if (!on()) return;
    }
    // ── so ask me ── both of them, and nobody else
    put(b, -0.46, 1.62, 1.40); b.sits = b.own = false; b.f.hat("hands"); b.f.pose("hathands", 0); b.look = eyes("mirel"); put(m, 0.19, 1.98, -2.45); m.look = eyes("bunim"); for (const k of ["bubbe", "zaidy"]) W[k].f.obj.visible = false; if (skip("him")) for (const k of ["judge", "feldstein", "leibish", "bathrobe", "malka", "bubby", "fraidy", "lulu"]) put(W[k], 2.0, -1.0 - 0.1, 1.5); n.quiet = true;
    if (!skip("ask")) {
        b.f.feel("ashamed"); m.f.feel("calm"); cut("ask"); await wait(1.9); if (!on()) return; await says("soaskme", "mirel"); await wait(1.3); if (!on()) return; b.f.feel("sorry"); await says("itsfriday", "bunim"); await wait(1.0); if (!on()) return; await says("justbunim", "mirel"); await wait(1.6); if (!on()) return; b.f.feel("hopes"); n.log.push("asks"); await says("forawalk", "bunim"); await wait(1.2); if (!on()) return;
        cut("maybe"); m.f.feel("soft"); await wait(1.4); await says("maybewalk", "mirel"); await wait(0.45); if (!on()) return;
        // ── she's already outside ──
        cut("gone"); m.look = null; n.log.push("goes"); void goes(m, [[0.15, 2.9], [0.35, 4.6], [0.55, 6.3, 0, -0.1], [0.75, 7.6, 0, -0.78], [1.0, 11.2, 0, -0.78]], 1.25); await wait(1.15); if (!on()) return; b.f.hat("head"); b.f.pose("stand", 0.4); b.f.feel("itsme"); await wait(0.35); b.look = null; void goes(b, [[0.10, 2.9], [0.30, 4.6], [0.50, 6.3, 0, -0.1], [0.70, 7.6, 0, -0.78], [0.6, 11.0, 0, -0.78]], 1.5); await wait(2.4); if (!on()) return;
    }
    // ── the cushion is free ──
    m.f.obj.visible = b.f.obj.visible = false; const y = W.bubby; put(y, ...WAY.bubby, PI, 0.05); y.sits = true; y.f.pose("sit", 0); y.look = null; n.doorTo = 0; cut("cushion"); N.M.play("bench-sit", { vol: 0.6 }); N.M.play("cushion", { vol: 0.6 }); n.log.push("sat"); await wait(1.9); if (!on()) return; y.look = new V(...HL.show, HL.back); await wait(0.8); cut("last"); await wait(1.5); if (!on()) return;
    n.think = 0; n.log.push("thinks"); await wait(WAY.thinks); if (!on()) return; n.think = null; S.n = 39; n.flash = 1; M.play("ding", { vol: 0.9 }); n.log.push("39"); await wait(3.4); if (!on()) return; await fade(1, 1.2); if (!on()) return; n.over = true; n.log.push("over"); if (n.empty) n.empty();
}
/** Down the steps, one hand at her ear; and he behind her, with her handbag. */
function down(n) {
    const W = n.who, D = [[1.55, 5.8], [1.6, 6.4, null, -0.18], [1.65, 7.6, null, -0.78], [1.9, 13.0, null, -0.78]]; put(W.bubbe, 1.35, 4.75, 0.1); put(W.zaidy, 0.72, 3.45, 0.1); W.bubbe.look = W.zaidy.look = null; void W.bubbe.f.pose("ear", 0); void goes(W.bubbe, D.map(q => [...q]), 1.75); void goes(W.zaidy, D.map(q => [q[0] - 0.62, ...q.slice(1)]), 1.62);
    const at = (p, x, y, z, o = {}) => { const s = Math.sin(p.h), c = Math.cos(p.h); return { x: p.x + c * x + s * z, y: p.y + y, z: p.z - s * x + c * z, ...o }; }; W.bubbe.carry = p => { p.f.hand2 = at(p, -0.24, 1.28, 0.02, { w: 1, left: false, g: 0.2 }); };
    if (n.bag) { n.S.set.scene.add(n.bag); n.bag.traverse(o => { if (o.isMesh) n.S.set.own(o.geometry); }); } W.zaidy.carry = p => { const h = at(p, -0.36, 0.72, 0.08); p.f.hand2 = { ...h, w: 1, left: false, g: 0.9 }; if (n.bag) { n.bag.position.set(h.x, h.y - 0.30, h.z); n.bag.rotation.y = p.h; } };
}

// ───────────── once a frame ─────────────
function tick(dt, Pr) {
    N.t += dt; N.st += dt; N.lamp.tick(dt); const { S } = N, use = !!(Pr.interact || Pr.confirm); for (const r of [...N.w]) { r.t += dt; const y = r.fn(); if (y || r.t >= r.max) { N.w.splice(N.w.indexOf(r), 1); r.res(!!y); } } if (!N) return;
    // ── the door is hers ──
    N.want = N.phase === "door" && !!N.asks && !N.opened; if (N.phase === "door" && !N.opened) { N.idle += dt; if (use && N.asks) { N.opened = "lulu"; N.log.push("opened"); } else if (N.idle > WAY.waits && !N.foot) { N.foot = true; N.log.push("malka"); const m = N.who.malka; put(m, 1.75, 4.1, -2.6); void goes(m, [[0.70, 3.52, -2.75]], 1.3).then(() => wait(0.35)).then(() => { if (N && !N.opened) N.opened = "malka"; }); void goes(N.who.lulu, [[1.55, 3.95, -2.3]], 1.2); } }
    { const L = N.lu, h = handle(_h); if (N.opened !== "malka" && (N.phase === "door" || S.door > 0.02 && S.door < 0.98 && N.shot === "along")) L.f.hand = { x: h.x + 0.02, y: h.y - 0.02, z: h.z + 0.14, w: N.asks ? 1 : 0.0, left: false, g: 0.8 }; else L.f.hand = null; if (N.opened === "malka" && N.shot === "along") { const m = N.who.malka; m.x = lerp(m.x, 0.95, tau(dt, 2)); m.z = lerp(m.z, 3.95, tau(dt, 2)); } }
    S.door = lerp(S.door, N.doorTo || 0, tau(dt, N.doorTo ? 2.1 : 3)); if (S.smallTo) S.small = lerp(S.small, 1, tau(dt, 7)); if (N.lampTo) S.lamp = S.lamp.map((v, i) => lerp(v, N.lampTo[i], tau(dt, 1.2)));
    // ── the fraction of a minute it takes a clock to remember what it's for ──
    if (N.jerk != null) { N.jerk += dt; const j = N.jerk, k = 1 - Math.exp(-j * 17) * Math.cos(j * 34); N.front.clock(50 + Math.max(0, k) + Math.max(0, j - 0.8) * 0.02); }
    if (N.pockets != null) { const p = N.who.fraidy, k = ease((N.t - N.pockets) / 0.7), s = Math.sin(p.h), c = Math.cos(p.h), at = (x, y, z) => ({ x: p.x + c * x + s * z, y, z: p.z - s * x + c * z }); p.f.hand = { ...at(lerp(0.13, 0.165, k), lerp(0.98, 0.72, k), lerp(0.26, 0.085, k)), w: 1, left: true, g: 0.6 }; p.f.hand2 = { ...at(lerp(-0.13, -0.165, k), lerp(0.98, 0.72, k), lerp(0.26, 0.085, k)), w: 1, left: false, g: 0.6 }; if (k > 0.6 && !p.said) { p.said = true; p.look = N.S.set.camera.position.clone().setY(1.5).add(new V(0.4, 0.25, 0)); } if (N.shot === "mayors" || N.quiet) p.look = p.look; }
    strings(dt); for (const k in N.who) moves(N.who[k], dt);
    // ── light ──
    if (N.roll != null) N.roll += dt; const out = !!SHOT[N.shot].out; wheels(out, N.roll != null ? 1 - (1 - ease(N.roll / 2.8)) ** 2 : 1); view(dt); if (N.think != null) { N.think += dt; } S.think = N.think; S.update(dt); N.front.show(out); if (out) { S.inn.visible = S.front.visible = S.out.visible = false; } else S.inn.visible = true; N.way.g.visible = N.shot === "small"; if (N.way.g.visible) N.way.tick(dt);
    for (const k in N.who) { const p = N.who[k]; if (p.hid === undefined) p.hid = false; const h = out; if (h !== p.hid) { p.hid = h; p.was = h ? p.f.obj.visible : p.was; p.f.obj.visible = h ? false : p.was; } }
    lights(dt, out); sounds(out); const h = N.want ? handle(_h) : null; thumbs.stick("off"); thumbs.pedals(false); promptAt(h ? glyph("interact") : "", h, S.set.camera, 24); if (N.free) talk.tick(dt);
}
const _h = new V();
/** One lamp of the lobby's stands where it's needed: out in the street, or at the lens, so that a face is one. */
function lights(dt, out) {
    const { S } = N, s = S.set, c = s.camera.position; N.flash = Math.max(0, (N.flash || 0) - dt * 1.1); S.red.position.set(...(out ? [N.front.door.x, N.front.door.y, N.front.door.z] : [HL.show[0], HL.show[1] - 0.1, HL.back + 0.75])); S.red.intensity *= out ? 5 : /red|show|last/.test(N.shot) ? 2.2 + 3 * N.flash : 1.3; S.red.distance = out ? 9 : 6.5;
    if (out) { S.lampL.position.copy(N.front.lamp); S.lampL.intensity = 105; S.lampL.distance = 46; s.hemi.intensity = 0.62; s.keyLevel = 0.25; } else { S.lampL.position.set(HL.lamp[0] + 1.2, HL.y + 4.0, HL.lamp[1] + 0.6); S.lampL.intensity = 46; S.lampL.distance = 17; }
    s.sun.color.set("#ffe2c2"); s.sun.position.set(c.x, c.y + 1.6, c.z); s.sun.target.position.set(0, 1, 1); s.sun.target.updateMatrixWorld(); s.sun.intensity = out ? 0 : /ask|maybe|oh|she|thats|pockets|cushion|small/.test(N.shot) ? 0.75 : /him|mayors|gone/.test(N.shot) ? 0.5 : /red|last/.test(N.shot) ? 0.12 : 0.28;
}
function sounds(out) { const { M } = N; M.tick(); M.to("lobby-air", out ? 0 : 0.5, { tc: 0.15 }); M.to("rain-ground", out ? 0.10 : S0(), { tc: 0.15, wide: 1 }); if (out && N.jerk > 0.9 || !out && N.jerk != null) { N.tick = (N.tick || 0) - 1; } }
const S0 = () => 0.03 + 0.05 * (N.S.door || 0);
const till = () => new Promise(res => { const n = N; if (!n || n.over) res(); else n.empty = res; });
export const SETS = { thirtynine: { need, enter: () => enter() } }, ACT = { /** The scene plays itself, to its end. */ whoover: till }, COND = {}, PLACES = {};
export const BEATS = [{ id: "thirtynine", cut: true, from: { set: "thirtynine", mirel: "none" }, steps: [["do", "whoover"]] }];
