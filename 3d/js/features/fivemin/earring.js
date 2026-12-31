// features/fivemin/earring.js — 4.8 BUBBE'S KITCHEN (state "smEarring", in the rooms of bubbes.js): the tiny screw, the coat, the drawer in the hall (chapter 4). The names of its questions and deeds begin with er….
// She sits with her face to the wall and has to keep still; Lulu has a screw between two fingers and can't walk off. Seven times it gives a little: a press and a nudge, any nudge. Nobody can break anything, nothing hurts her;
// whoever does nothing hears it, once or twice, and it goes on. The last one wants a push, then left.
// Where nobody says anything, nothing happens: HUSH and LOCK are the scene. They aren't to be made shorter.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { ears, fetchHome } from "./ears.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { cue, promptAt, moveSign } from "./night.js";
import * as F from "./neighbors.js";
import * as P from "./props.js";
import { makeBubbes, B } from "./bubbes.js";
import { ready, earring as gold, intoCoat } from "./people.js";
import { faces, stay } from "./guard.js";

/** Seconds: of nothing at a nudge, before Bubbe asks; from a press to its nudge, if none comes; from the nudge to the next word · nobody says anything, before "Somebody got her" and after "But you thought so" and "sit down" · her hand on the lock. */
export const WAIT = { nudge: 4, press: 1.1, then: 0.35, deed: 4.5 }, HUSH = [7, 2.6, 3], LOCK = 6;
const V = THREE.Vector3, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = new V(), _b = new V();
const [CX, CZ] = B.chair, SEAT = 0.10, LU = [-1.67, 0.20], PIC = new V(-2.05, 1.52, 1.72), UP = new V(-1.70, 1.16, 1.75), LOW = new V(-2.15, 0.75, 1.55), PAST = new V(-2.48, 1.10, 1.95);          // PIC: a picture on the wall, LOW: her lap, PAST: the wall beside the lens, where nothing hangs
/** What glows in high quality: the bulb and what's gold, not a cheek and not a tablecloth. */
const GLOW = { thr: 1.90, knee: 0.35, k: 0.12 };
let N = null;
export const earring = { get on() { return !!N; }, get st() { return N; } };
export const need = () => { fetchHome("nightkitchen"); return Promise.all([F.luluReady(), F.bubbeReady(), ready("earring", "bubCoat"), backReady()]); };

/** The number she took. Its back: a shopping list, in the same hand as the label on the kugel (assets/fivemin/ticket37.jpg). */
let back = null; const backReady = () => back || (back = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = new URL("../../../assets/fivemin/ticket37.jpg", import.meta.url).href; }));
function list(set) { const c = document.createElement("canvas"); c.width = 320; c.height = 512; const x = c.getContext("2d"), map = set.own(new THREE.CanvasTexture(c)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; x.fillStyle = "#efe1bd"; x.fillRect(0, 0, 320, 512); backReady().then(i => { if (i) x.drawImage(i, 0, 0, 320, 512); else { x.fillStyle = "#23408f"; x.font = "700 56px Fredoka, cursive"; ["eggs,", "onions,", "MIREL!!"].forEach((t, k) => x.fillText(t, 40, 180 + k * 110)); } map.needsUpdate = true; }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.0625, 0.100), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide })); set.own(m.geometry, m.material); return m; }
/** nearear.js has how they sit, hold and stand; here: Bubbe's fist held out, and Lulu's hand on her chair, open in her lap or held out to Bubbe. */
function poses(b, l) {
    const Q = b.def.poses, U = l.def.poses; if (!Q.offer) { const R = Q.lock.R, m = v => [-v[0], v[1], v[2]]; Q.lockL = { ...Q.lock, L: { ...R, h: m(R.h), e: m(R.e), f: m(R.f), p: m(R.p) }, R: Q.fist.R }; Q.offer = { ...Q.fist, stiff: true, chest: [0.06, -0.10, 0], R: { ...Q.fist.R, h: [-0.150, 0.800, 0.340], e: [-1, -0.5, -0.4], f: [0.10, 0.05, 1], p: [0.10, 0.98, 0], g: 0.80 } }; }
    const low = (p, h) => ({ ...U.unscrew, spine: [0.12, 0, 0], chest: [0.12, 0, 0], head: [0.06, 0, 0.03], R: { ...p.R, h }, live: p.live }); U.palmLap || Object.assign(U, { palmLap: low(U.palm, [0.000, 0.720, 0.330]), offerLap: low(U.palm, [0.055, 0.900, 0.400]), reads: { ...U.stand, head: [0.10, 0, 0.03], R: { h: [-0.055, 1.045, 0.330], e: [-1, -0.9, -0.2], f: [0.22, 0.72, 0.62], p: [0.55, 0.30, -0.72], g: 0.62, ix: 0.45, th: 0.9 } } });
    Object.assign(b.def.moods || (b.def.moods = {}), { quiet: { heavy: 0.20, sad: 0.22, press: 0.08, frown: 0.16, head: [0.02, 0, 0.02] }, /* (her mouth goes up a little by itself: without a frown every one of these is a smile) */ away: { heavy: 0.26, sad: 0.62, press: 0.14, frown: 0.24, browL: 0.10, browR: 0.10, head: [0.03, 0, 0.02] }, held: { heavy: 0.32, sad: 0.88, press: 0.34, frown: 0.28, browL: 0.18, browR: 0.18, head: [0.05, 0, 0.02] }, plain: { heavy: 0.28, sad: 0.82, press: 0.04, frown: 0.24, head: [0.01, 0, 0] }, fond: { smile: 0.42, sad: 0.35, squint: 0.20, heavy: 0.10, head: [-0.02, 0, 0.05] } }); b.face_.own = b.def.moods; l.def.moods.hears = { sad: 0.95, browL: 0.62, browR: 0.62, wide: 0.22, head: [0, 0, 0.03] }; l.def.moods.knows = { sad: 1.0, browL: 0.75, browR: 0.75, wide: 0.42, frown: 0.30, head: [-0.05, 0, 0.03] };
}

export function enter() {
    HUD.prompt(""); const S = makeBubbes(), set = S.set, L = F.lulu(), Bu = F.bubbe(set); set.scene.add(L.obj, Bu.obj); set.scene.userData.bloom = GLOW; L.soaked(true); poses(Bu, L); const paper = list(set); paper.visible = false; set.scene.add(paper);
    N = { S, set, L, B: Bu, paper, ears: ears("nightkitchen"), t: 0, ht: 0, idle: 0, phase: "door", shot: "door", hall: 0, lp: new V(-4.28, 0, 0.73), lh: PI / 2, ls: 0, bp: new V(-3.05, 0, -0.62), bh: -0.55, bs: 0, way: [], v: 0, near: null, win: null, gave: 0, asked: 0, slips: 0, cam: new V(), look: new V(), fov: 55, snap: true, done: new Set(), runs: [], log0: talk.log.length, moods: {} };
    N.e = gold(Bu, L); N.e.fine(false); Bu.feel("warm"); cut("door"); setState("smEarring");
}
registerState("smEarring", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; if (n.ears && n.ears.stop) n.ears.stop(); if (n.coat) n.coat.done(); n.e.free(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smScrew", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

// ───────────── pictures: t upright, w sideways: [from, to, how wide] · who: whose faces · back: which wall the lens is behind · fill: a small lamp [x, y, z, how strong] · slow: it comes nearer, metres in 12 s ─────────────
const SHOTS = {
    door: { t: [[-0.70, 1.46, 0.42], [-3.40, 1.04, 0.08], 75], w: [[-0.85, 1.38, 0.95], [-3.6, 1.10, 0.10], 48], who: "LB", slow: 0.25 },
    list: { t: [[-3.02, 1.36, 0.14], [-2.27, 1.10, -0.33], 24], w: [[-3.02, 1.36, 0.14], [-2.27, 1.10, -0.33], 18], who: "L", slow: 0.03, fill: [-2.7, 1.6, 0.3, 0.8] },
    sits: { t: [[-0.26, 1.24, 1.02], [-2.0, 1.02, 0.52], 68], w: [[-0.34, 1.18, 1.05], [-2.0, 1.04, 0.42], 46], who: "LB", back: "street", fill: [-0.9, 1.3, 0.9, 0.5], slow: 0.10 },
    // both of them: hers is the face one sees, she's turned away from Lulu
    two: { t: [[-2.46, 1.24, 2.50], [-2.09, 1.08, 0.50], 49], w: [[-2.55, 1.20, 2.36], [-1.80, 1.04, 0.42], 31], who: "BL", back: "photos", fill: [-1.85, 1.05, 1.30, 0.62], slow: 0.16 },
    face: { t: [[-2.32, 1.10, 2.26], [-2.02, 0.99, 0.72], 36], w: [[-2.32, 1.10, 2.26], [-1.98, 1.01, 0.66], 26], who: "B", back: "photos", fill: [-2.10, 1.05, 1.14, 0.55], slow: 0.12 },
    lulu: { t: [[-1.32, 1.20, 1.90], [-1.88, 1.12, 0.40], 43], w: [[-1.32, 1.20, 1.90], [-1.90, 1.12, 0.40], 27], who: "L", back: "photos", fill: [-1.85, 1.05, 1.30, 0.62], slow: 0.08 },
    // she listens, and looks up from the screw
    hears: { t: [[-1.46, 1.14, 1.92], [-1.86, 1.13, 0.40], 41], w: [[-1.46, 1.14, 1.92], [-1.98, 1.165, 0.42], 31], who: "L", back: "photos", fill: [-1.80, 1.05, 1.30, 0.62] },
    close: { t: [[-1.10, 1.02, 0.30], [-1.84, 0.99, 0.72], 17], w: [[-1.10, 1.02, 0.30], [-1.84, 0.99, 0.72], 14], who: "BL", fill: [-2.10, 1.05, 1.14, 0.55] },
    // over their heads: everybody on that wall
    wall: { t: [[-2.52, 1.42, -1.00], [-1.98, 1.20, 1.6], 50], w: [[-2.60, 1.45, -0.95], [-1.95, 1.22, 1.6], 42], who: "", slow: 0.30 },
    // past her: a doorway, a chair one sees from behind
    zaidy: { t: [[-0.10, 1.20, 1.10], [-2.10, 1.06, 0.70], 54], w: [[-0.10, 1.16, 1.15], [-2.10, 1.05, 0.86], 28], who: "B", back: "street", fill: [-1.1, 1.2, 1.2, 0.5], slow: 0.22 },
    hush: { t: [[-2.12, 0.99, 2.30], [-2.075, 1.00, 0.74], 28.5], w: [[-2.12, 1.00, 2.30], [-2.05, 1.01, 0.72], 20], who: "B", back: "photos", fill: [-2.10, 1.05, 1.14, 0.55] },
    palm: { t: [[-0.95, 1.34, 0.92], [0, 0, 0], 17], w: [[-0.95, 1.34, 0.92], [0, 0, 0], 13], who: "BL", aim: true, back: "photos", slow: 0.03, fill: [-1.2, 1.3, 0.8, 0.6] },
    coat: { t: [[-4.68, 1.36, -2.42], [-5.60, 0.95, -0.80], 60], w: [[-4.66, 1.30, -2.40], [-5.52, 1.02, -0.80], 46], who: "BL", fill: [-4.9, 1.6, -1.9, 0.9], slow: 0.10 },
    lock: { t: [[-4.30, 1.14, -2.22], [-5.80, 1.00, -2.27], 52], w: [[-4.36, 1.10, -2.50], [-5.66, 1.02, -2.14], 34], who: "B", fill: [-4.9, 1.5, -2.3, 1.3], slow: 0.10 },
    no: { t: [[-5.72, 1.40, 0.10], [-5.74, 1.02, -2.10], 39], w: [[-5.72, 1.36, 0.10], [-5.54, 1.09, -2.10], 31], who: "BL", fill: [-5.0, 1.6, -1.3, 0.9], slow: 0.12 },
    please: { t: [[-4.94, 1.30, -2.50], [-5.22, 1.23, -1.15], 54], w: [[-4.94, 1.30, -2.50], [-5.26, 1.30, -1.15], 44], who: "LB", fill: [-4.9, 1.6, -1.9, 1.0], slow: 0.08 },
    drawer: { t: [[-5.16, 1.72, 0.14], [-4.92, 0.72, -1.00], 52], w: [[-5.16, 1.72, 0.14], [-4.92, 0.78, -0.98], 40], who: "", fill: [-5.0, 1.45, -0.7, 1.2], slow: 0.06 },
    coin: { t: [[-4.96, 1.46, 1.62], [-5.20, 0.78, -0.62], 61], w: [[-4.98, 1.40, 1.62], [-5.12, 0.86, -0.62], 56], who: "", fill: [-5.1, 1.5, 0.1, 1.0] },
    leaves: { t: [[-5.72, 1.36, -0.30], [-5.16, 1.26, -1.92], 40], w: [[-5.72, 1.36, -0.30], [-5.22, 1.33, -1.92], 34], who: "L", fill: [-5.5, 1.6, -1.1, 1.0], slow: 0.08 },
    her: { t: [[-5.62, 1.20, -2.40], [-5.14, 1.00, -0.98], 36], w: [[-5.62, 1.20, -2.40], [-5.10, 1.01, -0.98], 28], who: "B", fill: [-5.6, 1.5, -1.7, 0.9], slow: 0.12 },
    seat: { t: [[-4.50, 1.06, 0.18], [-6.02, 0.80, -0.64], 48], w: [[-4.46, 1.06, 0.18], [-6.02, 0.90, -0.52], 38], who: "B", fill: [-4.9, 1.5, -0.2, 1.0], slow: 0.10 },
    chair: { t: [[-5.62, 1.34, 0.73], [-8.0, 0.98, 0.98], 40], w: [[-5.40, 1.30, 0.73], [-8.0, 1.00, 0.98], 30], who: "", slow: 0.14 },
};
const tall = () => N.set.camera.aspect < 1, about = () => { const s = SHOTS[N.shot]; faces(N.set.camera, ...[...s.who].map(k => N[k === "L" ? "L" : "B"])); stay(N.set.camera, N.shot === "close"); };
function cut(shot, still = false) { N.shot = shot; N.still = still; const near = shot === "close"; if (N.e.isFine !== near) N.e.fine(near); N.snap = true; N.st0 = N.t; const s = SHOTS[shot]; N.S.behind(s.back === "street", s.back === "photos"); N.L.obj.visible = shot !== "her";          /* (there the lens stands where she does) */ N.hall = /^(coat|lock|no|please|drawer|coin|leaves|her|seat|chair)$/.test(shot) ? 1 : 0; about(); }
function view(dt) {
    const s = SHOTS[N.shot], [p, l, f] = s[tall() ? "t" : "w"], u = N.t - N.st0; _a.set(...p); _b.set(...l); if (s.aim) { N.e.g.getWorldPosition(_b); } let fov = f; const d = _b.distanceTo(_a); if (s.slow && !N.still) _a.addScaledVector(_b.clone().sub(_a).normalize(), s.slow * Math.min(1.6, u / 12));
    if (N.shot === "close") { const q = N.e.view(tall(), "ear"); _a.copy(q.from); _b.copy(q.to); fov = q.fov * (1 - 0.04 * ease(u / 3)); if (N.win && N.win.i === 6) fov *= 0.94; }
    if (N.shot === "door") { const k = ease((N.lp.x + 4.0) / 1.9); _b.x = lerp(l[0], -2.7, k); _b.z = lerp(l[2], -0.35, k); _a.z = lerp(p[2], p[2] + 0.25, k); }
    N.cam.copy(_a); N.look.copy(_b); const c = N.set.camera, k = N.snap ? 1 : 1 - Math.exp(-dt * 2.4); N.c = N.c || new V(); N.l = N.l || new V(); N.c.lerp(N.cam, k); N.l.lerp(N.look, N.shot === "close" ? 1 : k);          /* (the ear stays where it is in the picture, whatever her head does) */ N.fov += (fov - N.fov) * k; N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix();
    const q = s.fill; N.S.A.fill = q ? q[3] : 0; N.S.A.lamp = N.shot === "close" ? 0.60 : N.shot === "palm" ? 0.46 : 0.80; if (q) N.S.lights.fill.position.set(q[0], q[1], q[2]);
}

// ───────────── who does what ─────────────
const once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f(); } }, turn = (k, to, dt, r = 6) => { N[k] += wrap(to - N[k]) * Math.min(1, dt * r); }, eyes = p => { p.obj.updateWorldMatrix(true, true); return p.socket("head").getWorldPosition(new V()).add(_c.set(0, 0.1, 0)); }, _c = new V();
/** The heavier the sentence, the less she opens her mouth (N.soft: 0 as always, 1 hardly at all). */
function softly(dt) { N.sk = (N.sk || 0) + ((N.soft || 0) - (N.sk || 0)) * Math.min(1, dt * 4); if (N.sk < 0.01) return; const F = N.B.face_; for (const q of ["open", "ee", "oo", "laugh"]) if (q in F.D) F.W[F.D[q]] *= 1 - 0.82 * N.sk; }
/** Somebody goes to (x, z): metres a second while on the way, 0 when there. */
function goes(p, k, x, z, v, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.03) return 0; const s = Math.min(d, v * dt); p.x += dx / d * s; p.z += dz / d * s; turn(k, Math.atan2(dx, dz), dt, 8); return v * Math.min(1, d * 4 + 0.2); }
const go = () => Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3;
/** A deed: a ✋ at `at`; it's done when she presses, or by itself after WAIT.deed seconds. */
const deed = (at, f, secs = WAIT.deed) => new Promise(res => { N.deed = { at, f, res, t: 0, secs }; N.idle = 0; });
/** Something that takes time: fn(k 0 … 1), then on. */
const over = (secs, fn = () => { }) => new Promise(res => { N.runs.push({ t: 0, secs, fn, res }); });

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const { S, L, B: Bu, e } = N, use = !!(Pr.interact || Pr.confirm), st = go(), who = talk.speaking(); N.near = null; N.use = use; N.st = st && !N.wasst; N.wasst = st; let lw = 0, bw = 0;
    for (const r of [...N.runs]) { r.t += dt; r.fn(clamp(r.t / r.secs)); if (r.t >= r.secs) { N.runs.splice(N.runs.indexOf(r), 1); r.res(); } } if (!N) return;
    if (N.phase === "door") {          // wet, in the doorway; the player walks her in, round the table, to the chair
        const way = [[-2.95, 0.42], [-2.36, -0.18], [-1.95, -0.20]], to = way[N.wi || 0]; N.idle = st || use ? 0 : N.idle + dt; if (use) N.auto = true; const v = N.t < 1.1 ? 0 : st ? 1.25 : N.auto || N.idle > 3.5 ? 0.85 : 0; if (to && v) { lw = goes(N.lp, "lh", to[0], to[1], v, dt); if (!lw) N.wi = (N.wi || 0) + 1; } if (!to) turn("lh", Math.atan2(N.bp.x - N.lp.x, N.bp.z - N.lp.z), dt); thumbs.stick(N.t < 1.1 || !to ? "off" : st || N.idle < 3.5 ? "on" : "soft"); turn("bh", Math.atan2(N.lp.x - N.bp.x, N.lp.z - N.bp.z), dt, 3);
    } else thumbs.stick(N.win && N.win.press != null ? "on" : N.phase === "ear" ? "soft" : "off");
    if (N.bway && N.bway.length) { bw = goes(N.bp, "bh", N.bway[0][0], N.bway[0][1], N.bv || 0.75, dt); if (!bw) { N.bway.shift(); if (!N.bway.length && N.bthen) { const f = N.bthen; N.bthen = null; f(); } } } else if (N.bto != null) turn("bh", N.bto, dt, 4);
    if (N.lway && N.lway.length) { lw = goes(N.lp, "lh", N.lway[0][0], N.lway[0][1], 0.9, dt); if (!lw) N.lway.shift(); } else if (N.lto != null) turn("lh", N.lto, dt, 5);
    if (N.win) nudging(dt, use, st);
    if (N.deed) { const d = N.deed; d.t += dt; if (d.t > 0.3) N.near = typeof d.at === "function" ? d.at() : d.at; if (use && d.t > 0.3 || d.t > d.secs || st && N.st && d.t > 0.3) { N.deed = null; N.near = null; rumble(0.2, 0.1, 80); Promise.resolve(d.f && d.f()).then(d.res); } }
    // Lulu
    const sat = N.ls > 0; L.obj.position.set(N.lp.x, N.ly || 0, N.lp.z); L.obj.rotation.set(0, N.lh, 0); L.update(dt, { walk: lw, sit: sat || undefined, talk: who === "lulu", mood: N.lm || "late" }); L.look(N.llook === undefined ? eyes(Bu) : N.llook);
    // Bubbe
    Bu.obj.position.set(N.bp.x, N.by || 0, N.bp.z); Bu.obj.rotation.set(0, N.bh, 0); if (N.bhand) { const [x, y, z, left, k] = N.bhand; Bu.hand = { x, y, z, w: k, left }; } else Bu.hand = null; const bsit = Bu.cur.sit; Bu.update(dt, { walk: bw, sit: bsit || undefined, talk: who === "bubbe" }); Bu.look(N.blook === undefined ? eyes(L) : N.blook); softly(dt);
    e.update(dt); if (N.coat) N.coat.update(dt); if (N.gl) { N.gl = Math.max(0, N.gl - dt / 0.6); e.glint = Math.sin(PI * Math.min(1, (1 - N.gl) * 1.4)); } if (N.coin) rolls(dt); paperIn(); S.update(dt); view(dt); N.ears.update({ t: N.t, hall: N.hall });
    if (N.near && !ctx.paused) promptAt(N.win && N.win.press != null && !N.win.done ? moveSign() : glyph("interact"), N.near === "screw" ? e.ring.getWorldPosition(_c) : N.near, N.set.camera, N.near === "screw" ? (tall() ? 190 : 120) : 34); else HUD.prompt("");
}
function paperIn() { const p = N.paper; if (!p.visible) return; N.L.obj.updateWorldMatrix(true, true); N.L.socket("fgR1").getWorldPosition(p.position); p.position.y += 0.055; p.lookAt(N.shot === "list" ? N.set.camera.position : eyes(N.B)); p.rotateZ(0.12); }

/** One of the seven. press: the fingers have it; a nudge, any (the last one: left), and it gives. */
function nudging(dt, use, st) {
    const w = N.win, e = N.e, mx = input.moveX || 0; w.t += dt;
    if (w.done) { w.d += dt; e.nudge = w.i < 6 ? 1 - ease(w.d / 0.2) : 0; if (w.i < 6) e.out = w.i + ease(w.d / 0.35); else e.push = w.d < 0.25 ? 0.36 * w.d / 0.25 : w.d < 0.41 ? 0.36 + 0.44 * (w.d - 0.25) / 0.16 : Math.min(1, 0.8 + 0.2 * (w.d - 0.41) / 0.14); if (w.d > (w.i < 6 ? WAIT.then : 1.1)) { N.win = null; w.res(); } return; }
    if (w.t < 0.25) return; N.near = "screw"; N.idle = use || st ? 0 : N.idle + dt;
    if (w.press == null && (use || N.st)) { w.press = 0; w.by = !use; cue("earring.touch", () => noise(0.04, 0.02, 2600)); rumble(0.12, 0.05, 50); }
    else if (w.press != null) {
        w.press += dt; e.nudge = (w.i === 6 ? 1 : 0.6) * ease(w.press / 0.14);
        const left = mx < -0.3, any = st && (w.by ? w.press > 0.12 : N.st || w.press > 0.10); if (w.i === 6 && any && !left && N.st) { N.slips++; w.slip = 0.3; e.swing(0.4); cue("earring.slip", () => noise(0.04, 0.015, 3200)); }
        if (w.i < 6 ? any || use && w.press > 0.12 || w.press > WAIT.press : (left && w.press > 0.16) || use && w.press > 0.25 || w.press > WAIT.press + 1.2 || N.slips > 2) gives(w);
        if (w.slip) { w.slip = Math.max(0, w.slip - dt); e.out = w.i - 0.3 * Math.sin(w.slip / 0.3 * PI); }
    } else if (N.idle > WAIT.nudge + (w.i === 6 ? 1.5 : 0)) { if (w.i < 4 && N.asked < 2 && !w.ask) { w.ask = true; N.asked++; N.idle = WAIT.nudge - 2.6; talk.say("doingit"); } else gives(w); }
}
function gives(w) { w.done = true; w.d = 0; N.near = null; N.gave = w.i + 1; N.e.swing(w.i === 6 ? 1.6 : 1); N.gl = 1; rumble(w.i === 6 ? 0.5 : 0.28, 0.15, w.i === 6 ? 130 : 70); if (w.i < 6) cue("earring.give", () => { tone(1500 + w.i * 60, 0.05, "triangle", 0.03); noise(0.05, 0.02, 3400); }, w.i); else cue("earring.click", () => { tone(900, 0.04, "square", 0.02); tone(1900, 0.09, "sine", 0.04, 0, 0.25); }); }

/** The coin that comes over the edge: down, across the floor to Lulu's foot, round once, and flat. Then up in her hand, and back. */
function rolls(dt) {
    const c = N.coin, o = c.o; c.t += dt; const a = _a.set(-4.96, 0.735, -0.86), b = _b.set(-5.20, 0.036, -0.10);
    if (c.way === "roll") { const f = clamp(c.t / 0.34), r = clamp((c.t - 0.34) / 1.15), q = 1 - (1 - r) ** 2, z = lerp(a.z, a.z + 0.06, f); o.position.set(lerp(a.x, -5.0, f), lerp(a.y, 0.036, f * f), z); if (f >= 1) { o.position.lerpVectors(_c.set(-5.0, 0.036, -0.80), b, q); o.position.x += 0.05 * Math.sin(q * PI); if (!c.floor) { c.floor = 1; } } const lie = ease((r - 0.86) / 0.14); o.rotation.set(0, 0.25, 0); o.rotateX(q * 20); o.quaternion.slerp(FLAT, lie); o.position.y = lerp(o.position.y, 0.012, lie); }
    else if (c.way === "hand") { N.L.obj.updateWorldMatrix(true, true); N.L.socket("fgR1").getWorldPosition(o.position); o.position.y -= 0.01; }
}
const FLAT = new THREE.Quaternion();
const at3 = (v, x, z) => v.set(x, 0, z);

export const COND = {};
export const ACT = {
    ershot: (s, still) => { if (N) { cut(s, still); if (s === "zaidy") N.S.A.creak = 0; } },
    /** The number out of her pocket, its back up. */
    erlist: () => { if (!N) return; N.phase = "list"; at3(N.lp, -1.95, -0.20); N.lh = -1.94; N.paper.visible = true; N.L.pose("reads", 0); cue("earring.paper", () => noise(0.08, 0.02, 3000)); },
    erlistshot: () => { if (!N) return; at3(N.bp, -3.05, -1.30); cut("list"); },
    /** She sits down, with her face to the wall. */
    ersit: () => { if (!N) return; N.phase = "sit"; N.paper.visible = false; N.L.pose("stand", 0.3); at3(N.lp, -1.86, 0.06); N.lto = N.lh = -0.28; at3(N.bp, CX, CZ + 0.27); N.by = SEAT; N.bh = 0; N.bto = 0; N.blook = eyes(N.L); N.B.pose("stand", 0).feel("quiet"); cut("sits"); over(0.45).then(() => { if (!N) return; N.B.pose("wall", 0.8); cue("kitchen4.sit", () => { noise(0.12, 0.05, 240); tone(120, 0.12, "sawtooth", 0.01, 90); }); N.blook = PIC; return over(0.8, k => { N.bp.z = CZ + 0.27 * (1 - ease(k)); }); }); },
    erear: () => { if (N) { N.B.pose("earSit", 0.6); N.blook = LOW; } },
    /** Lulu draws the other chair up, and has it between two fingers. */
    erby: async () => {
        if (!N) return; const { S, L, B: Bu, e } = N, y = Bu.obj.rotation.y; Bu.obj.position.set(CX, SEAT, CZ); e.place(); const to = L.obj.position.clone(); N.lh = N.lto = L.obj.rotation.y; S.guest.position.set(to.x + 0.02, 0, to.z - 0.10); S.guest.rotation.y = N.lh; Bu.obj.rotation.y = y;
        N.phase = "ear"; N.ls = 1; at3(N.lp, to.x, to.z + 0.30); L.pose("stand", 0); L.pose("sit", 0.75); cut("two"); cue("kitchen.chair", () => { noise(0.22, 0.09, 300); tone(150, 0.2, "sawtooth", 0.015, 120); }); N.lm = "hears";
        await over(0.8, k => { N.lp.z = lerp(to.z + 0.30, to.z, ease(k)); N.ly = to.y * ease(k); }); if (!N) return; L.pose("unscrew", 0.7); e.hold(true); Bu.pose("wall", 0.7); cue("earring.touch", () => noise(0.04, 0.02, 2600)); await over(0.8);
    },
    /** Her face goes to the wall. */
    erturn: () => { if (N) { N.blook = PIC; N.B.feel("away"); } },
    ermood: (m, at, soft) => { if (N) { N.B.feel(m); N.blook = at === "low" ? LOW : at === "lulu" ? eyes(N.L) : at === "past" ? PAST : PIC; if (soft != null) N.soft = soft; } },
    /** Lulu's face while Bubbe talks: her eyes are on the screw, and after `secs` they aren't any more. */
    erhears: secs => { if (!N) return; cut("hears", true); N.lm = "hears"; N.llook = undefined; over(secs).then(() => { if (N && N.shot === "hears") { N.lm = "knows"; N.llook = UP; } }); },
    /** ▸ */
    ernudge: i => { if (!N) return; N.llook = undefined; N.lm = "hears"; if (N.shot !== "close") cut("close"); N.idle = 0; N.slips = 0; return new Promise(res => { N.win = { i, t: 0, press: null, res }; }); },
    erow: () => { if (!N) return; cue("earring.slip", () => noise(0.04, 0.015, 3200)); N.e.swing(0.4); const o = N.e.out; over(0.3, k => { N.e.out = o - 0.25 * Math.sin(k * PI); }); },
    /** Nobody says anything. */
    erstill: () => { if (!N) return; cue("kitchen4.quiet", null, true); N.B.hush = true; N.B.feel("held"); N.soft = 1; N.blook = LOW; N.lm = "hears"; N.llook = undefined; cut("hush"); N.hushed = N.t; return over(HUSH[0], k => { const u = k * HUSH[0]; if (u > 2.6) N.blook = PAST; if (u > 4.8) N.blook = LOW; if (u > 6.0) N.blook = PAST; }); },
    erwait: s => (N ? over(s) : null),
    /** Click. It lies in her hand. */
    erend: async () => { if (!N) return; const { L, e } = N; e.hold(false); e.give("palm"); L.pose("palmLap", 0); L.close = 0; cut("palm"); N.lm = "hears"; cue("earring.hand", () => tone(2100, 0.06, "sine", 0.02)); N.palm = true; over(6, k => { if (N.palm) L.close = 0.5 * ease(k); }); N.B.hush = false; N.soft = 0.4; N.B.pose("earSit", 0.8).feel("plain"); N.blook = PIC; await over(1.0); if (N) cue("kitchen4.quiet", null, false); },
    /** Lulu holds it out. */
    ergive: async () => { if (!N) return; N.palm = false; const { L } = N, c = L.close || 0; const g = new V(); await deed(() => N.e.g.getWorldPosition(g), () => { }); /* (her palm still comes up, and the lens with it: the hand stays on it) */ if (!N) return; L.pose("offerLap", 0.6); await over(0.6, k => { L.close = c * (1 - k); }); if (N) { N.B.pose("wall", 0.6); N.B.hush = true; N.blook = undefined; } },
    /** Her coat. */
    ercoat: async () => {
        if (!N) return; const { B: Bu, L, e } = N; N.phase = "hall"; N.ls = 0; N.ly = N.by = 0; N.S.guest.visible = false; Bu.hush = false; at3(N.bp, -5.42, -1.18); N.bh = N.bto = PI; Bu.obj.position.copy(N.bp); Bu.obj.rotation.y = PI; Bu.pose("stand", 0).feel("shut"); N.blook = null; e.give("held"); e.g.visible = false; N.S.A.coat = false;
        const c = N.coat = intoCoat(Bu, L); c.place(); N.lp.copy(L.obj.position); N.lh = N.lto = L.obj.rotation.y; cut("coat"); await over(0.9);
        for (const [i, k0] of ["right", "left"].entries()) { if (!N) return; await deed(new V(-5.42 + (i ? -0.24 : 0.24), 0.80, -1.06), null); if (!N) return; cue("kitchen4.coat", () => noise(0.35, 0.05, 900), i); await over(0.9, k => { c[k0] = k; }); await over(0.15); }
        if (!N) return; c.done(); N.coat = null; Bu.pose("stand", 0.5); L.pose("stand", 0.4); await over(0.5); if (!N) return;
        // she turns round, and takes it
        N.bto = 0; N.blook = undefined; e.g.visible = true; L.pose("holdout", 0.5); await over(0.9); if (!N) return; const at = e.g.getWorldPosition(new V()); N.bhand = [at.x, at.y - 0.01, at.z, false, 0]; await over(0.55, k => { N.bhand[4] = ease(k); }); if (!N) return; e.give("fist"); facts().earring = "bubbe"; cue("earring.hand", () => tone(1900, 0.05, "sine", 0.015)); Bu.pose("fist", 0.5); L.pose("stand", 0.6); await over(0.5, k => { N.bhand[4] = 1 - ease(k); }); if (N) N.bhand = null; await over(0.3);
    },
    /** To the door. Her hand on the lock. It stays there. */
    erlock: async () => {
        if (!N) return; const Bu = N.B; N.blook = null; await new Promise(res => { N.bway = [[-5.62, -1.70], [-5.82, -2.11]];          /* (as near as her hand needs it: 0.13 beside the lock, 0.41 before it) */ N.bv = 0.62; N.bto = PI; N.bthen = res; cut("lock"); }); if (!N) return; Bu.pose("lockL", 0.6).feel("away"); at3(N.lp, -5.14, -1.15); N.lto = PI + 0.42; const at = N.S.spot(-5.95, 1.0, -2.485); const door = N.S.spot(-5.62, 0.92, -2.9); N.blook = door; await over(0.3); if (!N) return; N.bhand = [at.x, at.y, at.z, true, 0]; await over(0.7, k => { N.bhand[4] = ease(k); }); if (!N) return; cue("kitchen4.lock", () => tone(700, 0.03, "triangle", 0.015)); N.locked = N.t;
        await over(LOCK, k => { const u = k * LOCK; if (u > 1.6) Bu.feel("held"); if (u > 2.6 && u < 4.4) N.blook = N.S.spot(-5.60, 0.55, -2.6); else N.blook = door; });
    },
    /** Without turning round, she holds it out. */
    eroffer: () => { if (!N) return; N.B.pose("offer", 0.6).feel("plain"); N.bto = 0.75; N.bhand = null; N.blook = undefined; cut("no"); }, erkeeps: () => { if (N) { N.B.pose("fist", 0.7); N.blook = N.S.spot(-5.0, 0.4, -1.6); } },
    /** To put it away. It's full, up to the top. */
    erdrawer: async () => {
        if (!N) return; const Bu = N.B; at3(N.bp, -5.22, -1.12); N.bh = N.bto = PI / 2; Bu.pose("drawer", 0).feel("shut"); N.blook = N.S.spot(-4.7, 0.7, -0.98); at3(N.lp, -5.62, -0.12); N.lh = N.lto = 2.3; N.llook = N.S.spot(-4.75, 0.7, -0.95); cut("drawer"); const h = () => N.S.spot(-4.67 - 0.27 * ease(N.S.A.drawer), 0.69, -1.16); let p = h(); N.bhand = [p.x, p.y, p.z, true, 0]; await over(0.5, k => { N.bhand[4] = ease(k); }); if (!N) return; cue("kitchen4.drawer", () => { noise(0.4, 0.09, 420); }, true);
        await over(0.8, k => { N.S.A.drawer = Bu.pull = k; p = h(); N.bhand[0] = p.x; }); if (!N) return; await over(0.5); if (!N) return; const src = N.S.drawer.coins, o = new THREE.Mesh(src.geometry, new THREE.MeshStandardMaterial({ color: "#ffc94a", emissive: "#6a4204", emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.27 })); o.castShadow = true; N.set.own(o.material); N.set.scene.add(o); N.coin = { o, t: 0, way: "roll" }; cue("kitchen4.roll", () => { for (let i = 0; i < 6; i++) tone(2200 - i * 90, 0.06, "sine", 0.02, 0, 0.3 + i * 0.16); }); await over(0.25); if (!N) return; at3(N.lp, -5.50, -0.20); cut("coin"); N.llook = o.position; await over(1.35);
    },
    /** ✋ up with it, ✋ back among the others. */
    erpick: async () => {
        if (!N) return; const L = N.L, o = N.coin.o; await deed(o.position, () => { }); if (!N) return; N.lway = [[-5.34, 0.16]]; await over(0.55); if (!N) return; N.lway = null; at3(N.lp, -5.32, 0.18); N.lto = 2.75; L.pose("crouch", 0.45); await over(0.6, k => { const q = o.position; L.hand = { x: q.x, y: q.y + 0.02, z: q.z, w: ease(k), left: false }; L.reachOut(); }); if (!N) return; N.coin.way = "hand"; cue("kitchen4.pick", () => tone(2300, 0.07, "sine", 0.03), 0); L.pose("reach", 0.5); await over(0.6); if (!N) return;
        const to = N.S.spot(-4.90, 0.74, -0.80); await deed(to, () => { }); if (!N) return; N.lway = [[-5.18, -0.30]]; N.lto = 2.55; await over(0.75, k => { L.hand = { x: to.x, y: to.y + 0.05, z: to.z, w: ease(k), left: false }; L.reachOut(); }); if (!N) return; cue("kitchen4.pick", () => tone(2000, 0.09, "sine", 0.03), 1); N.coin.o.visible = false; N.coin = null; L.pose("stand", 0.5); N.lway = [[-5.52, -0.12]]; await over(0.75); if (!N) return; N.lway = null; N.lto = 2.3; N.llook = undefined;          /* (and out of the way: one sees whom she asks) */
    },
    ershut: () => { if (!N) return; at3(N.lp, -5.54, -0.14); N.lh = N.lto = 2.4; cut("coin"); N.llook = undefined; cue("kitchen4.drawer", () => noise(0.35, 0.09, 380), false); over(0.55, k => { N.S.A.drawer = N.B.pull = 1 - k; const x = N.S.spot(-4.67 - 0.27 * ease(1 - k), 0.69, -1.16).x; if (N.bhand) N.bhand[0] = x; }).then(() => { if (N) { N.bhand = null; N.blook = undefined; N.B.pose("fist", 0.5); N.bto = -0.4; } }); },
    /** At the door, on her way out. She turns round once more. */
    eratdoor: () => { if (!N) return; at3(N.lp, -5.22, -2.02); N.lh = N.lto = 0.15; N.llook = undefined; at3(N.bp, -5.12, -0.86); N.bh = N.bto = PI; N.bhand = null; N.B.pose("fist", 0).feel("shut"); N.blook = undefined; cut("leaves"); },
    /** She sits down in the hall, in her coat. */
    erseat: async () => { if (!N) return; const [x, z] = B.seat; at3(N.bp, x + 0.30, z); N.bh = N.bto = PI / 2; N.by = 0.03; N.blook = N.S.spot(-5.0, 0.35, -0.5); at3(N.lp, -5.0, -2.05); N.lto = -0.5; cut("seat"); N.B.pose("coatSit", 0.9).feel("plain"); cue("kitchen4.sit", () => noise(0.12, 0.05, 240)); await over(0.95, k => { N.bp.x = x + 0.30 * (1 - ease(k)); }); await over(0.7); },
    /** The chair next door. */
    erchair: async () => { if (!N) return; await over(0.8); if (!N) return; cut("chair"); await over(0.5); if (!N) return; N.S.A.creak = 1.4; cue("kitchen4.chair", () => { tone(180, 0.35, "sawtooth", 0.018, 140); }); await over(0.9); },
    ercut: async () => { if (!N) return; await fade(1, 0.5); },
};
const go_ = (a, ...b) => ["go", a, ...b], shot = (s, still) => go_("ershot", s, still), nudge = i => ["do", "ernudge", i];
export const SETS = { bubbes: { need, enter } };
export const BEATS = [{ id: "earring", cut: true, from: { set: "bubbes", mirel: "none" }, steps: [
    0.9, "soaked", go_("erlist"), 0.3, "foundlist", "iwritelists", go_("erlistshot"), "eggsonions", 0.4, go_("ersit"), 0.7, "gottheeggs", go_("erear"), 0.7, "helpme", ["do", "erby"],
    "youknowher", "ofcourseiknow", shot("lulu"), "whynobody", shot("face"), go_("erturn"), 1.2, shot("wall"), "knowstory", 1.3, "luluseat", go_("ermood", "fond"), shot("face"), "andigotin", 0.3,
    nudge(0), "heldthedoor", shot("face"), "theface", shot("wall"), "heyells", shot("two"), "andthen",
    nudge(1), "sucheears", shot("face"), go_("ermood", "quiet", "low"), "anhour", go_("erow"), 0.25, shot("lulu"), "sorryow", 0.3,
    nudge(2), shot("face"), go_("ermood", "away", "past", 0.35), "inslippers", shot("two"), "didsomebody", "whosaidyes",
    nudge(3), go_("erhears", 2.4), "theydidnt", "somebodyelse", shot("zaidy"), "zaidygoing", 1.4,
    nudge(4), go_("ermood", "quiet", "low"), "gaveussoup", shot("face"), "yourfriend",
    nudge(5), go_("ermood", "away", "past"), go_("erhears", 3.2), "hehaskeys", shot("zaidy"), "didsomebodyget",
    ["do", "erstill"], "somebodygot", 0.5, "youthought", ["do", "erwait", HUSH[1]], go_("ermood", "plain", "past", 1), "wantedsit", ["do", "erwait", HUSH[2]],
    nudge(6), shot("face", true), "thatsall", 0.8, ["do", "erend"], 0.4, "afterthat", shot("two"), "everybodyhappy", "fewdays", shot("wall"), "tookmine", shot("two"), "everyyear", shot("face"), "whoheldit", 0.6, shot("palm"),
    ["do", "ergive"], shot("two"), "giveittoher", 0.7, ["do", "ercoat"], ["do", "erlock"], go_("eroffer"), 0.3, "youtakeit", shot("please"), "lno", go_("ermood", "held", "lulu"), shot("no"), "lpleasebubbe", 0.4, shot("please"), "nobubbe", 0.3, shot("no"), go_("erkeeps"), 0.8,
    ["do", "erdrawer"], ["do", "erpick"], "whatisthat", "fromstep", go_("ershut"), 0.8, "gohomelate", go_("eratdoor"), 0.5, "doeszaidy", shot("her"), go_("ermood", "plain", "lulu"), "hethinks", "hewastired", 0.5, shot("leaves"), "nevertold", 0.4,
    ["do", "erseat"], "hessleeping", ["do", "erchair"], "imsleeping", 0.8, ["do", "ercut"] ] }];
