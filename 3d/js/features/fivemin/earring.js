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
import { pic } from "./block.js";
import { makeBubbes, B } from "./bubbes.js";
import { screw } from "./screw.js";
import { faces } from "./guard.js";

/** Seconds: of nothing at a nudge, before Bubbe asks; from a press to its nudge, if none comes; from the nudge to the next word · nobody says anything, before "Somebody got her" and after "But you thought so" and "sit down" · her hand on the lock. */
export const WAIT = { nudge: 4, press: 1.1, then: 0.35, deed: 4.5 }, HUSH = [7, 2.6, 3], LOCK = 6;
const V = THREE.Vector3, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = new V(), _b = new V();
const [CX, CZ] = B.chair, SEAT = 0.10, LU = [-1.67, 0.20], PIC = new V(-2.05, 1.52, 1.72), LOW = new V(-2.15, 0.75, 1.55);
let N = null;
export const earring = { get on() { return !!N; }, get st() { return N; } };
export const need = () => { fetchHome("nightkitchen"); return Promise.all([F.luluReady(), F.bubbeReady()]); };

/** The number she took. Its back: a shopping list. */
function list(set) { const map = set.own(pic(200, 260, (x, w, h) => { x.fillStyle = "#f3e6c4"; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = "rgba(120,86,40,.07)"; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2); } x.fillStyle = "#1f3f8a"; x.font = "600 44px 'Bradley Hand','Segoe Print','Comic Sans MS',Fredoka,cursive"; x.save(); x.rotate(-0.05); x.fillText("eggs,", 26, 78); x.fillText("onions,", 26, 138); x.font = "700 48px 'Bradley Hand','Segoe Print','Comic Sans MS',Fredoka,cursive"; x.fillText("MIREL!!", 18, 206); x.fillRect(20, 214, 158, 3); x.restore(); x.strokeStyle = "rgba(120,86,40,.35)"; x.beginPath(); x.moveTo(0, 130); x.lineTo(w, 126); x.stroke(); })), m = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.081), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide })); set.own(m.geometry, m.material); return m; }
/** What Bubbe does here and nowhere else. rub: her thumb goes over the apron · hush: it stops · lock: a hand on the lock (.hand has the place) · in, in2: an arm goes back into a sleeve · fist */
function bubbePoses(b) {
    const Q = b.def.poses, S = Q.sit, W = Q.stand; if (Q.rub) return; const FIST = { h: [-0.075, 0.560, 0.262], e: [-1, -0.3, -0.5], f: [0.72, 0.10, 0.62], p: [0.25, -0.85, -0.35], g: 1, ix: 1, th: 1 };
    Q.rub = { ...S, live(q, t) { const a = Math.sin(t * 2.6); q.R.h[0] += 0.007 * a; q.R.h[2] += 0.006 * Math.cos(t * 2.6); q.R.g += 0.08 * a; q.L.h[1] += 0.001 * a; } }; Q.hush = { ...S, stiff: true };
    Q.bare = { ...S, L: { ...Q.earSit.L }, head: [0.05, -0.08, 0.08], stiff: true }; const back = s => { const g = s === "L" ? 1 : -1; return { h: [g * 0.262, 0.720, -0.115], e: [g * 0.5, 0.2, -1], f: [g * 0.10, -0.85, -0.45], p: [-g, 0, 0], g: 0.25 }; };
    Q.in1 = { ...W, spine: [0.10, -0.14, 0], chest: [0.08, -0.12, 0], head: [-0.04, -0.20, 0], R: back("R") }; Q.in2 = { ...W, spine: [0.10, 0.14, 0], chest: [0.08, 0.12, 0], head: [-0.04, 0.20, 0], L: back("L") };
    Q.lock = { ...W, stiff: true, spine: [0.06, 0, 0], chest: [0.05, 0, 0], head: [0.02, 0, 0], R: { ...FIST, h: [-0.110, 0.715, 0.250] } }; Q.offer = { ...W, chest: [0.05, -0.10, 0], R: { h: [-0.150, 0.800, 0.330], e: [-1, -0.5, -0.4], f: [0.10, 0.05, 1], p: [0.10, 0.98, 0], g: 0.85, ix: 0.8, th: 0.9 } }; Q.keeps = { ...W, R: { ...FIST, h: [-0.070, 0.740, 0.262] } }; Q.fistSit = { ...S, stiff: true, R: FIST };
    Object.assign(b.def.moods || (b.def.moods = {}), { quiet: { heavy: 0.20, sad: 0.18, press: 0.10, head: [0.02, 0, 0.02] }, away: { heavy: 0.26, sad: 0.42, press: 0.24, browL: 0.10, browR: 0.10, head: [0.03, 0, 0.02] }, held: { heavy: 0.30, sad: 0.72, press: 0.62, browL: 0.18, browR: 0.18, head: [0.05, 0, 0.02] }, plain: { heavy: 0.28, sad: 0.60, press: 0.10, head: [0.01, 0, 0] }, fond: { smile: 0.42, sad: 0.35, squint: 0.20, heavy: 0.10, head: [-0.02, 0, 0.05] } }); b.face_.own = b.def.moods;
}

export function enter() {
    HUD.prompt(""); const S = makeBubbes(), set = S.set, L = F.lulu(), Bu = F.bubbe(set); set.scene.add(L.obj, Bu.obj); L.soaked(true); L.def.moods.hears = { sad: 0.62, browL: 0.34, browR: 0.34, heavy: 0.06, head: [0, 0, 0.03] }; bubbePoses(Bu); const paper = list(set); paper.visible = false; set.scene.add(paper);
    N = { S, set, L, B: Bu, paper, ears: ears("nightkitchen"), t: 0, ht: 0, idle: 0, phase: "door", shot: "door", hall: 0, lp: new V(-4.28, 0, 0.73), lh: PI / 2, ls: 0, bp: new V(-3.05, 0, -0.62), bh: -0.55, bs: 0, way: [], v: 0, near: null, win: null, gave: 0, asked: 0, slips: 0, cam: new V(), look: new V(), fov: 55, snap: true, done: new Set(), runs: [], log0: talk.log.length, moods: {} };
    N.e = screw(Bu, L); Bu.feel("warm"); cut("door"); setState("smEarring");
}
registerState("smEarring", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; if (n.ears && n.ears.stop) n.ears.stop(); n.e.dispose(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smScrew", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

// ───────────── pictures: t upright, w sideways: [from, to, how wide] · who: whose faces · back: which wall the lens is behind · fill: a small lamp [x, y, z, how strong] · slow: it comes nearer, metres in 12 s ─────────────
const SHOTS = {
    door: { t: [[-0.70, 1.46, 0.10], [-3.50, 1.02, 0.03], 74], w: [[-0.85, 1.38, 0.52], [-3.6, 1.10, -0.02], 48], who: "LB", slow: 0.25 },
    list: { t: [[-3.02, 1.36, 0.14], [-2.27, 1.10, -0.33], 24], w: [[-3.02, 1.36, 0.14], [-2.27, 1.10, -0.33], 18], who: "", slow: 0.03, fill: [-2.7, 1.6, 0.3, 0.8] },
    sits: { t: [[-0.26, 1.24, 1.02], [-2.0, 1.02, 0.52], 68], w: [[-0.34, 1.18, 1.05], [-2.0, 1.04, 0.42], 46], who: "LB", back: "street", fill: [-0.9, 1.3, 0.9, 0.5], slow: 0.10 },
    // both of them: hers is the face one sees, she's turned away from Lulu
    two: { t: [[-2.46, 1.24, 2.50], [-1.93, 1.00, 0.50], 46], w: [[-2.55, 1.20, 2.36], [-1.80, 1.04, 0.42], 31], who: "BL", back: "photos", fill: [-1.55, 1.25, 1.55, 0.9], slow: 0.16 },
    face: { t: [[-2.32, 1.10, 2.26], [-2.02, 0.99, 0.72], 36], w: [[-2.32, 1.10, 2.26], [-1.98, 1.01, 0.66], 26], who: "B", back: "photos", fill: [-1.55, 1.25, 1.55, 0.9], slow: 0.12 },
    lulu: { t: [[-0.98, 1.24, 1.46], [-1.66, 1.10, 0.22], 36], w: [[-0.98, 1.24, 1.46], [-1.70, 1.10, 0.26], 28], who: "L", back: "photos", fill: [-1.0, 1.4, 1.0, 0.7], slow: 0.08 },
    close: { t: [[-0.78, 0.955, 1.02], [-1.842, 0.985, 0.712], 13.6], w: [[-0.78, 0.955, 1.02], [-1.838, 0.983, 0.695], 11.4], who: "B", back: "street", fill: [-1.2, 1.15, 0.55, 0.55] },
    // over their heads: everybody on that wall
    wall: { t: [[-2.52, 1.42, -1.00], [-1.98, 1.20, 1.6], 50], w: [[-2.60, 1.45, -0.95], [-1.95, 1.22, 1.6], 42], who: "", slow: 0.30 },
    // past her: a doorway, a chair one sees from behind
    zaidy: { t: [[-0.10, 1.16, 1.15], [-2.10, 1.03, 0.90], 45], w: [[-0.10, 1.16, 1.15], [-2.10, 1.05, 0.86], 28], who: "B", back: "street", fill: [-1.1, 1.2, 1.2, 0.5], slow: 0.22 },
    hush: { t: [[-2.12, 0.98, 2.30], [-2.05, 1.00, 0.74], 27], w: [[-2.12, 1.00, 2.30], [-2.03, 1.00, 0.72], 20], who: "B", back: "photos", fill: [-1.55, 1.25, 1.55, 0.75] },
    palm: { t: [[-0.95, 1.34, 0.92], [0, 0, 0], 20], w: [[-0.95, 1.34, 0.92], [0, 0, 0], 16], who: "BL", aim: true, back: "photos", slow: 0.03, fill: [-1.2, 1.3, 0.8, 0.6] },
    coat: { t: [[-4.72, 1.34, -2.40], [-5.52, 0.96, -0.80], 60], w: [[-4.66, 1.30, -2.40], [-5.46, 1.02, -0.80], 44], who: "BL", fill: [-4.9, 1.6, -1.9, 0.9], slow: 0.10 },
    lock: { t: [[-4.36, 1.10, -2.50], [-5.66, 0.99, -2.16], 46], w: [[-4.36, 1.10, -2.50], [-5.66, 1.02, -2.14], 34], who: "B", fill: [-4.7, 1.5, -2.3, 0.8], slow: 0.10 },
    no: { t: [[-5.62, 1.40, 0.10], [-5.48, 1.02, -2.10], 38], w: [[-5.62, 1.36, 0.10], [-5.42, 1.05, -2.10], 30], who: "BL", fill: [-5.0, 1.6, -1.3, 0.9], slow: 0.12 },
    please: { t: [[-4.94, 1.30, -2.50], [-5.22, 1.16, -1.15], 52], w: [[-4.94, 1.30, -2.50], [-5.26, 1.15, -1.15], 38], who: "LB", fill: [-4.9, 1.6, -1.9, 1.0], slow: 0.08 },
    drawer: { t: [[-5.22, 1.62, 0.10], [-4.90, 0.72, -0.98], 48], w: [[-5.22, 1.62, 0.10], [-4.90, 0.78, -0.96], 38], who: "", fill: [-5.0, 1.45, -0.7, 1.2], slow: 0.06 },
    coin: { t: [[-4.98, 1.46, 1.58], [-5.14, 0.62, -0.62], 56], w: [[-4.98, 1.40, 1.58], [-5.12, 0.78, -0.62], 44], who: "", fill: [-5.1, 1.5, 0.1, 1.0] },
    leaves: { t: [[-5.72, 1.36, -0.30], [-5.16, 1.26, -1.92], 40], w: [[-5.72, 1.36, -0.30], [-5.22, 1.26, -1.92], 32], who: "L", fill: [-5.5, 1.6, -1.1, 1.0], slow: 0.08 },
    her: { t: [[-5.62, 1.20, -2.40], [-5.14, 1.00, -0.98], 36], w: [[-5.62, 1.20, -2.40], [-5.10, 1.01, -0.98], 28], who: "B", fill: [-5.6, 1.5, -1.7, 0.9], slow: 0.12 },
    seat: { t: [[-4.50, 1.06, 0.18], [-6.02, 0.80, -0.56], 48], w: [[-4.46, 1.06, 0.18], [-6.02, 0.90, -0.52], 38], who: "B", fill: [-4.9, 1.5, -0.2, 1.0], slow: 0.10 },
    chair: { t: [[-5.62, 1.34, 0.73], [-8.0, 0.98, 0.98], 40], w: [[-5.40, 1.30, 0.73], [-8.0, 1.00, 0.98], 30], who: "", slow: 0.14 },
};
const tall = () => N.set.camera.aspect < 1, about = () => { const s = SHOTS[N.shot]; faces(N.set.camera, ...[...s.who].map(k => N[k === "L" ? "L" : "B"])); };
function cut(shot) { N.shot = shot; N.snap = true; N.st0 = N.t; const s = SHOTS[shot]; N.S.behind(s.back === "street", s.back === "photos"); N.hall = /^(coat|lock|no|please|drawer|coin|leaves|her|seat|chair)$/.test(shot) ? 1 : 0; about(); }
function view(dt) {
    const s = SHOTS[N.shot], [p, l, f] = s[tall() ? "t" : "w"], u = N.t - N.st0; _a.set(...p); _b.set(...l); if (s.aim) { _b.copy(N.e.obj.position); _b.y -= 0.01; } let fov = f; const d = _b.distanceTo(_a); if (s.slow) _a.addScaledVector(_b.clone().sub(_a).normalize(), s.slow * Math.min(1.6, u / 12));
    // (nobody says anything: her hands, and slowly up to her face, and it stays there)
    if (N.shot === "hush") { const k = 1 - ease((u - 0.5) / 3.2); _b.y -= (tall() ? 0.30 : 0.36) * k; _a.y -= 0.02 * k; fov = f * (1 - 0.05 * Math.min(1, u / 9)); }
    if (N.shot === "close") { fov = f * (1 - 0.04 * ease(u / 3)); if (N.win && N.win.i === 6) fov *= 0.94; }
    if (N.shot === "door") { const k = ease((N.lp.x + 4.0) / 1.9); _b.x = lerp(l[0], -2.7, k); _b.z = lerp(l[2], -0.35, k); _a.z = lerp(p[2], p[2] + 0.25, k); }
    N.cam.copy(_a); N.look.copy(_b); const c = N.set.camera, k = N.snap ? 1 : 1 - Math.exp(-dt * 2.4); N.c = N.c || new V(); N.l = N.l || new V(); N.c.lerp(N.cam, k); N.l.lerp(N.look, k); N.fov += (fov - N.fov) * k; N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix();
    const q = s.fill; N.S.A.fill = q ? q[3] : 0; if (q) N.S.lights.fill.position.set(q[0], q[1], q[2]);
}

// ───────────── who does what ─────────────
const once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f(); } }, turn = (k, to, dt, r = 6) => { N[k] += wrap(to - N[k]) * Math.min(1, dt * r); }, eyes = p => { p.obj.updateWorldMatrix(true, true); return p.socket("head").getWorldPosition(new V()).add(_c.set(0, 0.1, 0)); }, _c = new V();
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
    if (N.deed) { const d = N.deed; d.t += dt; if (d.t > 0.3) N.near = d.at; if (use && d.t > 0.3 || d.t > d.secs || st && N.st && d.t > 0.3) { N.deed = null; N.near = null; rumble(0.2, 0.1, 80); Promise.resolve(d.f && d.f()).then(d.res); } }
    // Lulu
    const sat = N.ls > 0; L.obj.position.set(N.lp.x, N.ly || 0, N.lp.z); L.obj.rotation.set(0, N.lh, 0); L.close = e.close; L.update(dt, { walk: lw, sit: sat || undefined, talk: who === "lulu", mood: N.lm || "late" }); L.look(N.llook === undefined ? eyes(Bu) : N.llook);
    // Bubbe
    Bu.obj.position.set(N.bp.x, N.by || 0, N.bp.z); Bu.obj.rotation.set(0, N.bh, 0); if (N.bhand) { const [x, y, z, left, k] = N.bhand; Bu.hand = { x, y, z, w: k, left }; } else Bu.hand = null; const bsit = Bu.cur.sit; Bu.update(dt, { walk: bw, sit: bsit || undefined, talk: who === "bubbe" }); Bu.look(N.blook === undefined ? (who === "bubbe" ? eyes(L) : eyes(L)) : N.blook);
    e.update(dt); if (N.coat) coatOn(dt); if (N.coin) rolls(dt); paperIn(); S.update(dt); view(dt); N.ears.update({ t: N.t, hall: N.hall });
    if (N.near && !ctx.paused) promptAt(N.win && N.win.press != null && !N.win.done ? moveSign() : glyph("interact"), N.near === "screw" ? e.spot : N.near, N.set.camera, N.near === "screw" ? -96 : 34); else HUD.prompt("");
}
function paperIn() { const p = N.paper; if (!p.visible) return; N.L.obj.updateWorldMatrix(true, true); N.L.socket("fgR1").getWorldPosition(p.position); p.position.y += 0.030; p.lookAt(N.shot === "list" ? N.set.camera.position : eyes(N.B)); p.rotateZ(0.12); }

/** One of the seven. press: the fingers have it; a nudge, any (the last one: left), and it gives. */
function nudging(dt, use, st) {
    const w = N.win, e = N.e, mx = input.moveX || 0; w.t += dt; if (w.done) { w.d += dt; if (w.i < 6) e.out = w.i + ease(w.d / 0.35); else { e.push = Math.max(w.press == null ? ease(w.d / 0.12) : 1, 0) * (1 - ease((w.d - 0.36) / 0.12)); e.tug = -ease((w.d - 0.25) / 0.16); e.out = 6 + ease((w.d - 0.33) / 0.10); } if (w.d > (w.i < 6 ? WAIT.then : 1.1)) { N.win = null; if (w.i === 6) { e.push = 0; e.tug = 0; } w.res(); } return; }
    if (w.t < 0.25) return; N.near = "screw"; N.idle = use || st ? 0 : N.idle + dt;
    if (w.press == null && (use || N.st)) { w.press = 0; w.by = !use; cue("earring.touch", () => noise(0.04, 0.02, 2600)); rumble(0.12, 0.05, 50); }
    else if (w.press != null) {
        w.press += dt; if (w.i === 6) e.push = ease(w.press / 0.16); else e.push = 0.35 * ease(w.press / 0.12);
        const left = mx < -0.3, any = st && (w.by ? w.press > 0.12 : N.st || w.press > 0.10); if (w.i === 6 && any && !left && N.st) { N.slips++; w.slip = 0.3; cue("earring.slip", () => noise(0.04, 0.015, 3200)); }
        if (w.i < 6 ? any || use && w.press > 0.12 || w.press > WAIT.press : (left && w.press > 0.16) || use && w.press > 0.25 || w.press > WAIT.press + 1.2 || N.slips > 2) gives(w);
        if (w.slip) { w.slip = Math.max(0, w.slip - dt); e.tug = 0.5 * Math.sin(w.slip / 0.3 * PI); }
    } else if (N.idle > WAIT.nudge + (w.i === 6 ? 1.5 : 0)) { if (w.i < 4 && N.asked < 2 && !w.ask) { w.ask = true; N.asked++; N.idle = WAIT.nudge - 2.6; talk.say("doingit"); } else gives(w); }
}
function gives(w) { w.done = true; w.d = 0; N.near = null; N.gave = w.i + 1; N.e.nudge(w.i === 6 ? 1.6 : 1); rumble(w.i === 6 ? 0.5 : 0.28, 0.15, w.i === 6 ? 130 : 70); if (w.i < 6) { N.e.push = 0; cue("earring.give", () => { tone(1500 + w.i * 60, 0.05, "triangle", 0.03); noise(0.05, 0.02, 3400); }, w.i); } else cue("earring.click", () => { tone(900, 0.04, "square", 0.02); tone(1900, 0.09, "sine", 0.04, 0, 0.25); }); }

/** Her coat: a thing Lulu holds by its shoulders; then the sleeves; then she has it on. k 0 … 2 */
function coatOn() {
    const { L, B: Bu } = N, c = N.coat, k = clamp(c.k / 2), y = N.lh; c.o.visible = c.k < 1.98; const hx = N.lp.x + Math.sin(y) * lerp(0.36, 0.30, k), hz = N.lp.z + Math.cos(y) * lerp(0.36, 0.30, k); c.o.position.set(lerp(hx, N.bp.x, ease(k)), 0.10 * (1 - ease(k)), lerp(hz, N.bp.z, ease(k))); c.o.rotation.set(0.06 * (1 - k), N.bh, 0);
    for (const s of [-1, 1]) { const g = _a.set(s * 0.115, 0.925, -0.02).applyEuler(c.o.rotation).add(c.o.position), h = { x: g.x, y: g.y, z: g.z, w: c.w, left: s * Math.cos(y - N.bh) > 0 }; L.hand = h; L.reachOut(); } L.hand = null;
}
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
    ershot: s => { if (N) { cut(s); if (s === "zaidy") N.S.A.creak = 0; } },
    /** The number out of her pocket, its back up. */
    erlist: () => { if (!N) return; N.phase = "list"; at3(N.lp, -1.95, -0.20); N.lh = -1.94; N.paper.visible = true; N.L.def.poses.reads || (N.L.def.poses.reads = { ...N.L.def.poses.stand, head: [0.10, 0, 0.03], R: { h: [-0.055, 1.045, 0.330], e: [-1, -0.9, -0.2], f: [0.22, 0.72, 0.62], p: [0.55, 0.30, -0.72], g: 0.62, ix: 0.45, th: 0.9 } }); N.L.pose("reads", 0); cue("earring.paper", () => noise(0.08, 0.02, 3000)); },
    erlistshot: () => { if (N) cut("list"); },
    /** She sits down, with her face to the wall. */
    ersit: () => { if (!N) return; N.phase = "sit"; N.paper.visible = false; N.L.pose("stand", 0.3); at3(N.lp, -1.86, 0.06); N.lto = N.lh = -0.28; at3(N.bp, CX, CZ + 0.27); N.by = SEAT; N.bh = 0; N.bto = 0; N.blook = eyes(N.L); N.B.pose("stand", 0).feel("quiet"); cut("sits"); over(0.45).then(() => { if (!N) return; N.B.pose("rub", 0.8); cue("kitchen4.sit", () => { noise(0.12, 0.05, 240); tone(120, 0.12, "sawtooth", 0.01, 90); }); N.blook = PIC; return over(0.8, k => { N.bp.z = CZ + 0.27 * (1 - ease(k)); }); }); },
    erear: () => { if (N) { N.B.pose("bare", 0.6); N.blook = LOW; } },
    /** Lulu draws the other chair up, and has it between two fingers. */
    erby: async () => {
        if (!N) return; const g = N.S.guest; g.position.set(LU[0], 0, LU[1] + 0.02); g.rotation.y = -0.33; at3(N.lp, LU[0] - 0.02, LU[1] + 0.34); N.lh = N.lto = -0.33; N.ly = 0; N.phase = "ear"; N.ls = 1; cut("two"); N.L.pose("sit", 0.75); cue("kitchen.chair", () => { noise(0.22, 0.09, 300); tone(150, 0.2, "sawtooth", 0.015, 120); }); N.lm = "hears";
        await over(0.8, k => { N.lp.set(LU[0] - 0.02 * (1 - k), 0.14 * ease(k), LU[1] + 0.34 * (1 - ease(k))); N.ly = 0.14 * ease(k); }); if (!N) return; N.L.pose("screw", 0.6); N.B.pose("rub", 0.7); cue("earring.touch", () => noise(0.04, 0.02, 2600)); await over(0.8, k => { N.e.hold = ease(k); });
    },
    /** Her face goes to the wall. */
    erturn: () => { if (N) { N.blook = PIC; N.B.feel("away"); } },
    ermood: (m, at) => { if (N) { N.B.feel(m); N.blook = at === "low" ? LOW : at === "lulu" ? eyes(N.L) : PIC; } },
    /** ▸ */
    ernudge: i => { if (!N) return; if (N.shot !== "close") cut("close"); N.idle = 0; N.slips = 0; return new Promise(res => { N.win = { i, t: 0, press: null, res }; }); },
    erow: () => { if (!N) return; cue("earring.slip", () => noise(0.04, 0.015, 3200)); N.e.nudge(0.4); const o = N.e.out; over(0.3, k => { N.e.out = o - 0.25 * Math.sin(k * PI); }); },
    /** Nobody says anything. */
    erstill: () => { if (!N) return; cue("kitchen4.quiet", null, true); N.B.pose("hush", 0.9).feel("held"); N.blook = LOW; N.lm = "hears"; cut("hush"); N.hushed = N.t; return over(HUSH[0], k => { const u = k * HUSH[0]; if (u > 3.4) N.blook = PIC; if (u > 5.3) N.blook = LOW; if (u > 6.4) N.blook = PIC; }); },
    erwait: s => (N ? over(s) : null),
    /** Click. It lies in her hand. */
    erend: async () => { if (!N) return; cut("palm"); N.e.at = "palm"; N.e.hold = 0; N.e.close = 0; N.L.pose("palm", 0); N.llook = undefined; N.lm = "hears"; cue("earring.hand", () => tone(2100, 0.06, "sine", 0.02)); N.palm = true; over(6, k => { if (N.palm) N.e.close = 0.5 * ease(k); }); N.B.pose("bare", 0.8).feel("plain"); N.blook = PIC; await over(1.0); if (N) { cue("kitchen4.quiet", null, false); } },
    /** Lulu holds it out. */
    ergive: async () => { if (!N) return; N.palm = false; N.L.obj.updateWorldMatrix(true, true); await deed(N.e.obj.position, () => { }); if (!N) return; N.L.pose("holdout2", 0.6); await over(0.6, k => { N.e.close = lerp(N.e.close, 0, k); }); if (N) { N.B.pose("hush", 0.6); N.blook = undefined; } },
    /** Her coat. */
    ercoat: async () => {
        if (!N) return; const { B: Bu, L } = N; N.phase = "hall"; N.ls = 0; N.ly = N.by = 0; at3(N.bp, -5.42, -1.18); N.bh = N.bto = PI; Bu.pose("stand", 0).feel("shut"); N.blook = null; at3(N.lp, -5.42, -0.60); N.lh = N.lto = PI; L.pose("stand", 0); N.e.at = "fist"; N.S.A.coat = false; const o = Bu.loose("coat"); N.set.scene.add(o); N.coat = { o, k: 0, w: 1 }; cut("coat"); await over(0.9);
        for (const i of [0, 1]) { if (!N) return; await deed(new V(-5.42 + (i ? -0.24 : 0.24), 0.80, -1.06), null); if (!N) return; Bu.pose(i ? "in2" : "in1", 0.35); cue("kitchen4.coat", () => noise(0.35, 0.05, 900), i); await over(0.85, k => { N.coat.k = i + ease(k); }); }
        if (!N) return; Bu.outside(true); Bu.pose("stand", 0.5); N.coat.o.removeFromParent(); N.coat.o.geometry.dispose(); N.coat = null; await over(0.5); if (!N) return;
        // she turns round, and takes it
        N.bto = 0; N.blook = undefined; N.e.at = "held"; L.pose("palmUp", 0.5); await over(0.9); if (!N) return; const at = N.e.obj.position; N.bhand = [at.x, at.y + 0.02, at.z, false, 0]; await over(0.55, k => { N.bhand[4] = ease(k); }); if (!N) return; N.e.at = "fist"; facts().earring = "bubbe"; cue("earring.hand", () => tone(1900, 0.05, "sine", 0.015)); Bu.pose("keeps", 0.5); L.pose("stand", 0.6); await over(0.5, k => { N.bhand[4] = 1 - ease(k); }); if (N) N.bhand = null; await over(0.3);
    },
    /** To the door. Her hand on the lock. It stays there. */
    erlock: async () => {
        if (!N) return; const Bu = N.B; N.blook = null; await new Promise(res => { N.bway = [[-5.50, -1.75], [-5.62, -2.03]]; N.bv = 0.62; N.bto = PI; N.bthen = res; }); if (!N) return; Bu.pose("lock", 0.6).feel("away"); at3(N.lp, -5.14, -1.15); N.lto = PI + 0.42; const at = N.S.spot(-5.95, 1.0, -2.485); const door = N.S.spot(-5.60, 0.92, -2.9); N.blook = door; await over(0.3); if (!N) return; cut("lock"); N.bhand = [at.x, at.y, at.z, true, 0]; await over(0.7, k => { N.bhand[4] = ease(k); }); if (!N) return; cue("kitchen4.lock", () => tone(700, 0.03, "triangle", 0.015)); N.locked = N.t;
        await over(LOCK, k => { const u = k * LOCK; if (u > 1.6) Bu.feel("held"); if (u > 2.6 && u < 4.4) N.blook = N.S.spot(-5.58, 0.55, -2.6); else N.blook = door; });
    },
    /** Without turning round, she holds it out. */
    eroffer: () => { if (!N) return; N.B.pose("offer", 0.6).feel("plain"); N.bto = 0.75; N.bhand = null; N.blook = undefined; cut("no"); }, erkeeps: () => { if (N) { N.B.pose("keeps", 0.7); N.blook = N.S.spot(-5.0, 0.4, -1.6); } },
    /** To put it away. It's full, up to the top. */
    erdrawer: async () => {
        if (!N) return; const Bu = N.B; at3(N.bp, -5.30, -1.18); N.bh = N.bto = PI / 2 - 0.15; Bu.pose("keeps", 0).feel("shut"); N.blook = N.S.spot(-4.7, 0.7, -0.98); at3(N.lp, -5.62, -0.12); N.lh = N.lto = 2.3; N.llook = N.S.spot(-4.75, 0.7, -0.95); cut("drawer"); const h = () => N.S.spot(-4.67 - 0.27 * ease(N.S.A.drawer), 0.69, -1.16); let p = h(); N.bhand = [p.x, p.y, p.z, true, 0]; await over(0.5, k => { N.bhand[4] = ease(k); }); if (!N) return; cue("kitchen4.drawer", () => { noise(0.4, 0.09, 420); }, true);
        await over(0.8, k => { N.S.A.drawer = k; p = h(); N.bhand[0] = p.x; }); if (!N) return; await over(0.5); if (!N) return; const src = N.S.drawer.coins, o = new THREE.Mesh(src.geometry, new THREE.MeshStandardMaterial({ color: "#ffc94a", emissive: "#6a4204", emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.27 })); o.castShadow = true; N.set.own(o.material); N.set.scene.add(o); N.coin = { o, t: 0, way: "roll" }; cue("kitchen4.roll", () => { for (let i = 0; i < 6; i++) tone(2200 - i * 90, 0.06, "sine", 0.02, 0, 0.3 + i * 0.16); }); await over(0.25); if (!N) return; cut("coin"); N.llook = o.position; await over(1.35);
    },
    /** ✋ up with it, ✋ back among the others. */
    erpick: async () => {
        if (!N) return; const L = N.L, o = N.coin.o; await deed(o.position, () => { }); if (!N) return; N.lway = [[-5.34, 0.16]]; await over(0.55); if (!N) return; N.lway = null; at3(N.lp, -5.32, 0.18); N.lto = 2.75; L.pose("crouch", 0.45); await over(0.6, k => { const q = o.position; L.hand = { x: q.x, y: q.y + 0.02, z: q.z, w: ease(k), left: false }; L.reachOut(); }); if (!N) return; N.coin.way = "hand"; cue("kitchen4.pick", () => tone(2300, 0.07, "sine", 0.03), 0); L.pose("reach", 0.5); await over(0.6); if (!N) return;
        const to = N.S.spot(-4.90, 0.74, -0.80); await deed(to, () => { }); if (!N) return; N.lway = [[-5.18, -0.30]]; N.lto = 2.55; await over(0.75, k => { L.hand = { x: to.x, y: to.y + 0.05, z: to.z, w: ease(k), left: false }; L.reachOut(); }); if (!N) return; cue("kitchen4.pick", () => tone(2000, 0.09, "sine", 0.03), 1); N.coin.o.visible = false; N.coin = null; L.pose("stand", 0.5); await over(0.4);
    },
    ershut: () => { if (!N) return; at3(N.lp, -5.66, -0.16); N.lh = N.lto = 2.4; cut("coin"); N.llook = undefined; cue("kitchen4.drawer", () => noise(0.35, 0.09, 380), false); over(0.55, k => { N.S.A.drawer = 1 - k; const x = N.S.spot(-4.67 - 0.27 * ease(1 - k), 0.69, -1.16).x; if (N.bhand) N.bhand[0] = x; }).then(() => { if (N) { N.bhand = null; N.blook = undefined; N.bto = -0.4; } }); },
    /** At the door, on her way out. She turns round once more. */
    eratdoor: () => { if (!N) return; at3(N.lp, -5.22, -2.02); N.lh = N.lto = 0.15; N.llook = undefined; at3(N.bp, -5.12, -0.86); N.bh = N.bto = PI; N.bhand = null; N.B.pose("keeps", 0).feel("shut"); N.blook = undefined; cut("leaves"); },
    /** She sits down in the hall, in her coat. */
    erseat: async () => { if (!N) return; const [x, z] = B.seat; at3(N.bp, x + 0.30, z); N.bh = N.bto = PI / 2; N.by = 0.03; N.blook = N.S.spot(-5.0, 0.35, -0.5); at3(N.lp, -5.0, -2.05); N.lto = -0.5; cut("seat"); N.B.pose("fistSit", 0.9).feel("plain"); cue("kitchen4.sit", () => noise(0.12, 0.05, 240)); await over(0.95, k => { N.bp.x = x + 0.30 * (1 - ease(k)); }); await over(0.7); },
    /** The chair next door. */
    erchair: async () => { if (!N) return; await over(0.8); if (!N) return; cut("chair"); await over(0.5); if (!N) return; N.S.A.creak = 1.4; cue("kitchen4.chair", () => { tone(180, 0.35, "sawtooth", 0.018, 140); }); await over(0.9); },
    ercut: async () => { if (!N) return; await fade(1, 0.5); },
};
const go_ = (a, ...b) => ["go", a, ...b], shot = s => go_("ershot", s), nudge = i => ["do", "ernudge", i];
export const SETS = { bubbes: { need, enter } };
export const BEATS = [{ id: "earring", cut: true, from: { set: "bubbes", mirel: "none" }, steps: [
    0.9, "soaked", go_("erlist"), 0.3, "foundlist", "iwritelists", go_("erlistshot"), "eggsonions", 0.4, go_("ersit"), 0.7, "gottheeggs", go_("erear"), 0.7, "helpme", ["do", "erby"],
    "youknowher", "ofcourseiknow", shot("lulu"), "whynobody", shot("face"), go_("erturn"), 1.2, shot("wall"), "knowstory", 1.3, "luluseat", go_("ermood", "fond"), shot("face"), "andigotin", 0.3,
    nudge(0), "heldthedoor", shot("face"), "theface", shot("wall"), "heyells", shot("two"), "andthen",
    nudge(1), "sucheears", shot("face"), go_("ermood", "quiet", "low"), "anhour", go_("erow"), 0.25, shot("lulu"), "sorryow", 0.3,
    nudge(2), go_("ermood", "away"), "inslippers", shot("two"), "didsomebody", "whosaidyes",
    nudge(3), "theydidnt", shot("lulu"), "somebodyelse", shot("zaidy"), "zaidygoing", 1.4,
    nudge(4), go_("ermood", "quiet", "low"), "gaveussoup", shot("face"), "yourfriend",
    nudge(5), go_("ermood", "away"), "hehaskeys", shot("zaidy"), "didsomebodyget",
    ["do", "erstill"], "somebodygot", 0.5, "youthought", ["do", "erwait", HUSH[1]], go_("ermood", "plain"), "wantedsit", ["do", "erwait", HUSH[2]],
    nudge(6), shot("face"), "thatsall", 0.8, ["do", "erend"], 0.4, "afterthat", shot("two"), "everybodyhappy", "fewdays", shot("wall"), "tookmine", shot("two"), "everyyear", shot("face"), "whoheldit", 0.6, shot("palm"),
    ["do", "ergive"], shot("two"), "giveittoher", 0.7, ["do", "ercoat"], ["do", "erlock"], go_("eroffer"), 0.3, "youtakeit", shot("please"), "lno", go_("ermood", "held", "lulu"), shot("no"), "lpleasebubbe", 0.4, shot("please"), "nobubbe", 0.3, shot("no"), go_("erkeeps"), 0.8,
    ["do", "erdrawer"], ["do", "erpick"], "whatisthat", "fromstep", go_("ershut"), 0.8, "gohomelate", go_("eratdoor"), 0.5, "doeszaidy", shot("her"), go_("ermood", "plain", "lulu"), "hethinks", "hewastired", 0.5, shot("leaves"), "nevertold", 0.4,
    ["do", "erseat"], "hessleeping", ["do", "erchair"], "imsleeping", 0.8, ["do", "ercut"] ] }];
