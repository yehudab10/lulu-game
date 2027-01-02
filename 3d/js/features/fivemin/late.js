// features/fivemin/late.js — THE COAT, AND THE BENCH (chapter 3.9 to its end). The car stands under the canopy of the Ballroom; it rains. On the passenger seat lies the coat. She gets in, and the game does nothing. Nobody says anything, nothing is
// pointed at, nothing sounds but the rain; the car is hers the whole time. Then Avenue M, the Parkway, a row of yellow lamps with one white one in it, and who's sitting under it.
import * as thumbs from "./thumbs.js";
import { inTheWay } from "./drrail.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as ASK from "./choice.js";
import * as CARD from "./card.js";
import * as COAT from "./coat.js";
import { lamps } from "./lamps.js";
import { skylight } from "./skylight.js";
import { wipers } from "./wipers.js";
import { Walker } from "./drwalk.js";
import { Homeward, turnBack } from "./homeward.js";
import { cue, promptAt } from "./night.js";
import { fetchHome } from "./ears.js";
import { facts } from "./state.js";
import { ANSWER } from "./lines.js";
import { world, mirelTo, fade } from "./stage.js";
import { wx, wz, wH, toLocal } from "../town/plan.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PK = K.PK, G = PK.ground;
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _k = new THREE.Quaternion(), _n = {};
/** The canopy (its middle, how long along the street, from … to across the pavement), where the car stands under it, where Lulu stands, her way round to her own door. Seconds: until she gets in by herself; until the bubby comes by, and if the car hasn't moved yet (sits); until the car finds the way by itself. Metres a second on the avenue, on the Parkway, near the light. */
export const CT = { x: 128.25, long: 4.9, foot: { take: 5.2, by: [128.1, -60.9], secs: 13, max: 30, mall: [-239.0, 66], near: 6.6, idle: 9 }, from: -58.5, to: -67.6, high: 2.85, car: [128.2, -59.55], she: [125.35, -63.2], way: [[125.2, -60.4], [125.25, -58.2], [127.5, -57.85]], alone: 7, bubby: 90, sits: 31, self: 45, lost: 16, net: 60, top: 12.5, row: 8.5, slow: 4.6 };
/** (lost: seconds at the wheel and no nearer to it than before: then there's a little light over the roofs on that side, till she's there; net: and this long without getting nearer, the car takes them there. Still nobody says anything) */
/** (foot: how far from the car before she has taken the coat along · where she stands for that · seconds on the avenue, at the most · where the mall begins again · this near the bench she's there · standing about this long, she walks on by herself) */
/** The story's own name. */
export const TITLE = ["BACK IN", "FIVE MINUTES"];
const EDGE = [-300, -340, 226, 330];      // (the town, as far as this goes)
let N = null; export const now = () => N;
const root = () => K.now().town.root, face = f => f.B.head;

/** Purple cloth on four posts, a scalloped edge, and small lamps underneath. */
function canopy() {
    const g = new THREE.Group(), L = CT.long, D = CT.from - CT.to, z = (CT.from + CT.to) / 2, cloth = P.M("#4A148C", { roughness: 0.9, side: THREE.DoubleSide }), post = P.M("#b9975a", { metalness: 0.5, roughness: 0.4 }); const top = P.box(L, 0.07, D, cloth, 0, CT.high, 0); g.add(top);
    const n = 34, s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, -0.24); for (let i = n; i > 0; i--) { const a = -L / 2 + L * i / n, b = -L / 2 + L * (i - 1) / n; s.quadraticCurveTo((a + b) / 2, -0.36, b, -0.24); } const fr = new THREE.Mesh(new THREE.ShapeGeometry(s), cloth); fr.position.set(0, CT.high, D / 2); g.add(fr); for (const sx of [-1, 1]) { const q = P.box(0.03, 0.27, D, cloth, sx * L / 2, CT.high - 0.13, 0); g.add(q); }
    for (const sx of [-1, 1]) for (const pz of [-60.98, -66.6]) g.add(P.cyl(0.045, 0.045, CT.high, post, sx * (L / 2 - 0.16), CT.high / 2, pz - z, 10)); const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe2ad" }), 16), m = new THREE.Matrix4(); for (let i = 0; i < 16; i++) bulbs.setMatrixAt(i, m.makeTranslation((i % 2 ? 1 : -1) * (L / 2 - 0.35), CT.high - 0.1, -D / 2 + 0.6 + Math.floor(i / 2) * (D - 1.2) / 7)); g.add(bulbs);
    g.position.set(CT.x, 0, z); g.name = "smCanopy"; return g;
}
export const need = () => Promise.all([B.need(), COAT.need(), fetchHome("late")]);
/** o.at: "bench": the car stands by the bench already, they've begun to talk */
export function make(W, o = {}) {
    const there = o.at === "bench", p = K.make(W, { sky: "night", weather: ["rain", 0.62], night: true, clear: pc => Math.abs(pc.z + 59.6) < 1 && pc.x > 106 && pc.x < 141, ...o, at: there ? ["Ocean Pkwy", 0, 0, 0, 1] : ["Avenue M", CT.car[0], CT.car[1] + 55, 0, -1] });
    const T = K.now(), M = W.mirel || (mirelTo("wait"), W.mirel); mirelTo("none"); W.mode = "none"; N = { T, M, L: T.lulu, t: 0, phase: there ? "bench" : "out", at: 0, home: new Homeward("Avenue M", -150, n => n.x > EDGE[0] && n.z > EDGE[1] && n.x < EDGE[2] && n.z < EDGE[3]), idle: 0, x: canopy(), lamps: lamps(T.town.root, T.spot), sky: skylight(), wipe: wipers(), bub: null }; root().add(N.x); T.radio = null; T.toot = T.ans = null; T.moved = () => N && N.lamps.at(T.at_);
    T.spot.her.obj.visible = false; T.spot.red.visible = true; M.wear({ coat: false, bag: true, bakery: true }); M.soaked(true); F.knit(M); coins(T.spot.g);
    N.L.confetti(true); COAT.seat({ squashed: true, coin: true, wet: there }); T.guest = { tick, look, controls, dispose };
    if (there) { const c = ctx.car, q = noseIn(1); c.place(wx(q.x, q.z), wz(q.x, q.z), wH(q.h)); c.syncObject && c.syncObject(); arrive(true); } else { out(); film(true); if (ctx.cam) ctx.cam.snap(); } lightAt(0); return p;
}
/** On her half, very straight. (In the first picture: whoever sets a scene up says where Mirel is after the place has been made.) */
function waits() { const M = N.M; mirelTo("none"); N.T.spot.g.add(M.obj); M.obj.visible = true; M.obj.position.set(PK.bench[0], G, PK.bench[1] + 0.45); M.obj.rotation.set(0, Math.PI / 2, 0); M.pose("benchRain", 0); M.look(N.phase === "bench" ? face(N.L) : null); M.feel("calm"); M.update(0, {}); }
/** Real ones, eight, in a neat row on the wet wood. */
function coins(g) { const m = P.M("#e6b93c", { metalness: 0.75, roughness: 0.24 }), o = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20), m, 8), q = new THREE.Matrix4(); for (let i = 0; i < 8; i++) o.setMatrixAt(i, q.makeTranslation(PK.bench[0] + 0.12, G + 0.497, PK.bench[1] + 0.02 - i * 0.105)); o.castShadow = o.receiveShadow = true; o.name = "smCoins"; g.add(o); }
/** The one light: under the canopy, and later under the white lamp. Its place changes where nobody sees it. */
function lightAt(dt) { const q = N.lamps.light, p = here(), far = p.x < 60 && !N.back2; if (far) { q.position.set(-240.3, 2.95, K.gz() - 1.1); q.intensity = 4.2; q.color.set("#fff1d6"); q.distance = 14; } else { q.position.set(CT.x, 2.55, -60.6); q.intensity = 9; q.color.set("#ffd9a0"); q.distance = 12; } }
const film = on => { document.body.classList.toggle("sm-film", on); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = on ? "0" : ""; };

// ── out, in, and nothing ──
function out() { const L = N.L; L.leave(); L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; B.stand(L, CT.she, [CT.car[0] - 0.4, CT.car[1]]); L.feel(N.phase === "bench" ? "ashamed" : "calm"); N.out = true; }
function inside() { const L = N.L; offFoot(); if (N.arm) { N.arm.free(); N.arm = null; COAT.seat({ squashed: true, coin: true, wet: true }); } ctx.car.showDriver(true); L.go = null; L.drive(ctx.car); L.look(null); N.out = false; cue("late.cardoor", () => A.sfxCarDoor("shut")); N.phase = "car"; N.at = 0; N.stay = 1; shot("stay"); film(false); H.prompt(""); if (ctx.cam) ctx.cam.snap(); }
const row = p => Math.abs(p.x - PK.lane) < 3 && p.z > -46;
function tick(dt, T) {
    const p = K.at({}), c = ctx.car, says = talk.speaking(), L = N.L, M = N.M; if (!N.t) waits(); N.t += dt; N.at += dt; ASK.tick(dt); K.around(p); lightAt(dt); lights(dt, p); if (N.walker || N.take) onFoot(dt, says); if (N.later) for (const q of [...N.later]) if ((q.t -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q.fn(); if (!N) return; }
    if (N.phase === "out") { thumbs.pedals(false); const go = input.pressed.interact || input.pressed.confirm, by = nearCar(); if (!N.walker && !N.walks && !N.mall && N.at > 0.9 && Math.hypot(input.moveX, input.moveY) > 0.5) foot([L.obj.position.x, L.obj.position.z, L.obj.rotation.y]); if (!L.go && !N.take && !N.mall && !N.gone && N.at > 0.9 && (go && by || (N.walker ? N.walker.still > CT.alone && !N.arm && by : N.at > CT.alone))) { offFoot(); film(true); N.pic = null; input.pressed.interact = false; H.prompt(""); N.walks = true; B.go(L, CT.way, 1.75).then(() => N && N.phase === "out" && inside()); } if (N.walker && !by && N.asked) { N.asked = false; H.prompt(""); } if (!N.walks && !N.take && by && !ctx.paused && N.at > 0.9) { if (!N.asked) thumbs.under(true); N.asked = true; _v.set(wx(CT.car[0], CT.car[1]), 0.75, wz(CT.car[0], CT.car[1])); promptAt(glyph("interact"), _v, ctx.camera, 0); } }
    if (N.phase === "car") {
        const far = Math.hypot(p.x - CT.car[0], p.z - CT.car[1]); if (far > 4) N.x.visible = false;          // (the camera drives out behind her, right through the canvas)
        if (far > 7 && !N.wet) { N.wet = true; COAT.set({ wet: true }); L.soaked && L.soaked(true); } N.row = lerp(N.row || 0, row(p) ? 1 : 0, tau(dt, 1.5));
        if (N.at > (N.moved ? CT.bubby : CT.sits) && !N.bub && !(row(p) && p.z > 20)) passes(p); N.near = row(p) && Math.abs(p.z - K.gz()) < PK.reach; if (N.near && (input.pressed.interact || input.pressed.confirm || c.speed < 0.8 && N.stood > 0.7)) { input.pressed.interact = false; N.phase = "in"; N.at = 0; N.from = { ...p }; N.v0 = Math.max(2.5, c.speed); N.near = false; H.prompt(""); film(true); }
        N.stood = N.near && c.speed < 0.8 ? (N.stood || 0) + dt : 0; if (N.near && !ctx.paused) { _v.set(wx(PK.row, K.gz()), 0.5, wz(PK.row, K.gz())); promptAt(glyph("interact"), _v, ctx.camera, 0); N.asked = true; } else if (N.asked) { N.asked = false; H.prompt(""); }
    }
    if (N.phase === "in" && N.at > IN + 0.9) arrive(); N.wipe.tick(dt, !!N.wet && !N.out);
    const w = B.walk(L, dt), q = { talk: says === "lulu" }; if (N.walker && !N.take) { /* her own feet */ } else if (N.out) L.update(dt, { ...q, walk: w, sit: N.lsit || undefined }); else { L.steer = c.steerVal || 0; L.update(dt, { ...q, sit: true, wind: c.speed * 0.4 }); }
    if (N.arm && N.arm.parent !== T.town.root) N.arm.on(L);
    if (N.phase !== "back") M.update(dt, { talk: says === "mirel", walk: B.walk(M, dt) }); else M.update(dt, { talk: says === "mirel", sit: true });
    if (N.bub) { const b = N.bub; b.update(dt, { walk: B.walk(b, dt), talk: says === "bubby" }); } T.ears.update({ t: T.t, v: c.speed, row: N.mall ? 1 : N.row || 0, still: N.phase === "bench" ? 1 : 0, rain: 1 });
}
/** How long she has been no nearer to the white lamp than she was before. */
function lights(dt, p) {
    const x = PK.bench[0] - p.x, z = K.gz() - p.z, d = Math.hypot(x, z), on = N.phase === "car", near = d < 22 || row(p); if (on && N.moved) { if (N.best == null || d < N.best - 4) { N.best = d; N.lost = 0; } else if (!N.self) N.lost = (N.lost || 0) + dt; if (row(p) && p.z < K.gz()) N.lost = 0; if (N.lost > CT.net) N.net = true; }
    if (near) N.lit = false; else if (on && N.lost > CT.lost) N.lit = true; const c = ctx.camera.position, tx = wx(PK.bench[0], K.gz()), tz = wz(PK.bench[0], K.gz()); N.sky.tick(dt, on && N.lit ? 1 : 0, tx - c.x, tz - c.z);
}
/** She comes by under her umbrella, whoever is standing there, says what she'd like to be true, and doesn't wait for the answer. */
function passes(p) {
    const b = N.bub = FOLK.benchBubby(); b.room(true, true); b.wear({ bag: true, umbrella: true }); b.pose("stand", 0); const hx = Math.sin(p.h), hz = Math.cos(p.h), side = p.z < -50 && p.x > -200 ? [p.x, -62.4, -1] : null;
    const a = side ? [p.x - 9.5, side[1]] : [p.x + hx * 11 - hz * 3.6, p.z + hz * 11 + hx * 3.6], m = side ? [p.x - 0.4, side[1]] : [p.x + hx * 0.8 - hz * 3.4, p.z + hz * 0.8 + hx * 3.4], e = side ? [p.x + 26, side[1]] : [p.x - hx * 24 - hz * 3.6, p.z - hz * 24 + hx * 3.6]; B.stand(b, a, m); b.feel("away"); b.look(null); B.go(b, [m, e], 0.85); after(5.5, () => { if (N && N.bub) { N.bub.look(face(N.L)); talk.say("tookherhome"); } }); after(9.5, () => { if (N && N.bub) N.bub.look(null); });
}
const after = (t, fn) => { (N.later = N.later || []).push({ t, fn }); };
const wait = t => new Promise(r => after(t, r));

// ── on foot ──
/** Whoever would rather walk, walks: along the avenue in the rain. The coat goes with her, over her arm. A block and a half later it's the Parkway, and the white lamp. */
const here = () => { const w = N.walker; return w ? { x: w.x, z: w.z, h: w.h } : N.mall ? { x: PK.bench[0], z: PK.bench[1], h: 0 } : K.at({}); }, nearCar = () => !N.walker || !N.mall && Math.hypot(N.walker.x - CT.car[0], N.walker.z - CT.car[1]) < 4.2;
function foot(at) {
    const c = CT.car, mall = !!N.mall; N.foot = true; N.wt = 0; film(false); H.prompt(""); N.L.go = null; N.walker = new Walker(N.L, K.now().town, at, { zone: mall ? (x, z) => x > -250 && x < -230 && z > 30 && z < 130 : (x, z) => x > 40 && x < 215 && z > -78 && z < -34, more: (x, z, out) => { if (!mall) for (const d of [-1.3, 0, 1.3]) out(c[0] + d, c[1], 0.95); } });
}
function offFoot() { if (N.walker) { N.walker.dispose(); N.walker = null; } }
function onFoot(dt, says) {
    const L = N.L, w = N.walker, F_ = CT.foot;
    if (N.take) { const k = N.take; k.t += dt; if (k.t > 0.9 && !N.arm) { COAT.unseat(); N.arm = FOLK.coatArm(); N.arm.soaked(false); L.pose("coatarm", 0.5); cue("late.belt", () => A.sfxCarDoor("shut")); } if (k.t > 2.3) { N.take = null; [w.x, w.z, w.h] = k.at; w.cy = w.h; w.fresh = true; w.put(); L.look(null); film(false); } return; }
    if (N.gone) { w.tick(dt, { mine: true }); return; } N.wt += dt; if (N.mall) { w.x = cl(w.x, -243.6, -237.0); w.z = cl(w.z, 50, 124); if (w.still > F_.idle && !w.way) w.way = { v: 2.0, pts: [[-239.0, PK.bench[1] - 5]], then: null }; } else { w.x = cl(w.x, 52, 205); w.z = cl(w.z, -67.4, -41); }
    w.tick(dt, { mine: true, talk: says === "lulu" });
    if (N.mall) { if (Math.abs(w.z - PK.bench[1]) < F_.near) arrive(); return; }
    const d = Math.hypot(w.x - CT.car[0], w.z - CT.car[1]); if (!N.arm) { if (d > F_.take) { N.take = { t: 0, at: [w.x, w.z, w.h] }; film(true); [w.x, w.z] = F_.by; w.h = 0; w.v = 0; w.put(); L.pose("reach", 0.35); L.update(0, {}); shot("take"); } N.wt = 0; return; }
    if (d > 7.5 && !N.wet) { N.wet = true; L.soaked && L.soaked(true); N.arm.soaked(true); }
    if (N.wt > F_.secs && w.moved > 3 || N.wt > F_.max) { N.gone = true; const n = N; fade(1, 0.9).then(() => { if (N !== n) return; offFoot(); N.gone = false; N.mall = true; N.x.visible = false; if (!N.wet) { N.wet = true; L.soaked && L.soaked(true); N.arm.soaked(true); } foot([...F_.mall, 0]); fade(0, 0.9); }); }
}
/** On foot the two of them go back the way she came: the car stands where it stood. The pictures at the kerb are the same ones, seen from that car. */
const from = () => { const a = noseIn(1), b = K.at({}); return ([x, z]) => { const dx = x - a.x, dz = z - a.z, f = dx * Math.sin(a.h) + dz * Math.cos(a.h), s = dx * Math.cos(a.h) - dz * Math.sin(a.h); return [b.x + f * Math.sin(b.h) + s * Math.cos(b.h), b.z + f * Math.cos(b.h) - s * Math.sin(b.h)]; }; };
const at = q => N.foot && N.mall ? (N.map = N.map || from())(q) : q;
async function away() {
    if (!(N.foot && N.mall)) return; await fade(1, 0.6); if (!N) return; N.from = null; N.back2 = true; N.x.visible = true; const m = p => { const [x, z] = at([p[0], p[2]]); return [x, p[1], z]; }, k = s => [m(s[0]), m(s[1]), s[2]]; for (const n of ["door", "back", "seat"]) view.shots[n] = { t: k(SHOT[n].t), w: k(SHOT[n].w) }; fade(0, 0.7);
}

// ── the way there ──
const IN = 2.3;
/** Straight in off the lane, a little crooked: nobody is thinking about parking. */
function noseIn(u) { const a = N.from || { x: PK.lane, z: K.gz() - 9, h: 0 }, b = { x: PK.row + 0.25, z: K.gz() - 0.7, h: -0.13 }, l = Math.max(4, b.z - a.z), k = 1 - (1 - u) ** 2, k2 = k * k, k3 = k2 * k, h1 = 2 * k3 - 3 * k2 + 1, h2 = k3 - 2 * k2 + k, h3 = -2 * k3 + 3 * k2, h4 = k3 - k2, x = h1 * a.x + h2 * Math.sin(a.h) * l + h3 * b.x + h4 * Math.sin(b.h) * l, z = h1 * a.z + h2 * Math.cos(a.h) * l + h3 * b.z + h4 * Math.cos(b.h) * l; return { x, z, h: lerp(wrap(a.h), b.h, ease(k)) }; }
function controls(ctl, dt) {
    const c = ctx.car, p = K.at({}); ctl.boost = false; if (N.phase === "in") { const a = noseIn(cl(N.at / IN)), b = noseIn(cl((N.at + dt) / IN)), d = Math.max(dt, 1e-3), X = wx(b.x, b.z), Z = wz(b.x, b.z); c.vx = (X - wx(a.x, a.z)) / d; c.vz = (Z - wz(a.x, a.z)) / d; c.pos.x = X - c.vx * dt; c.pos.z = Z - c.vz * dt; const dh = b.x - a.x || b.z - a.z ? Math.atan2(b.x - a.x, b.z - a.z) : b.h; c.h = wH(N.at < IN ? lerp(dh, b.h, ease(N.at / IN)) : b.h); Object.assign(ctl, { throttle: 0, brake: 0, hold: N.at >= IN, steer: 0 }); return true; }
    if (N.phase !== "car") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return true; }
    const hands = !N.net && (ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1); if (N.net) N.self = true; if (hands) { N.idle = 0; if (N.self) { N.self = false; N.home.off(); } } else if (c.speed < 0.6 && !N.self) { N.idle += dt; if (N.at > CT.self && N.idle > 6) N.self = true; } else if (!N.self) N.idle = N.moved ? N.idle + dt : 0; if (c.speed > 3) N.moved = true; if (N.moved && N.idle > 14) N.self = true;
    const bend = p.x < -217 && p.x > -240 && p.z > -64 && p.z < -36, on = row(p), g = K.gz(), here = on && p.z > g - 24 && p.z < g + PK.reach, top = here ? CT.slow : on ? CT.row : bend ? 6.5 : CT.top;
    if (N.self && inTheWay(N, ctl, dt)) return true;
    if (N.self) { if (!bend && !on && (Math.abs(p.z + 55) > 6 || Math.cos(p.h + Math.PI / 2) < 0.2)) N.home.drive(ctl, dt, 8); else K.follow(ctl, p, Math.min(top, bend || on ? 7.6 : 10)); if (N.near && p.z > g - 9) input.pressed.interact = true; return true; }
    if (on || bend && Math.sin(p.h) < 0.3 && ctl.steer > -0.6 && !N.past) { N.lean = lerp(N.lean || 0, ctl.steer, tau(dt, 4)); K.follow(ctl, p, null, -N.lean * 0.32 * (on ? 1 : 0)); if (ctl.brake > 0 && c.vF < 0.4) { ctl.brake = 1; ctl.hold = true; } }
    if (N.near && N.T.passes > 0 && p.z > g - 9) input.pressed.interact = true;      // (driven past it once, and there it is again: this time the car stops there, whatever her foot does)
    if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.4); }
    const X = EDGE; turnBack(N.home, ctl, dt, (dx, dz) => p.x < X[0] ? dx < -0.05 : p.x > X[2] ? dx > 0.05 : p.z < X[1] ? dz < -0.05 : p.z > X[3] ? dz > 0.05 : false); return true;      // (the town's edge)
}
addTouchButton({ id: "smPull", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.near || N.phase === "out" && !N.walks && !N.take && N.at > 0.9 && nearCar())) });

// ── the bench, in the rain ──
const S = PK.bench[1] + 0.45, SHOT = {
    out: { t: [[123.5, 2.0, -67.4], [128.2, 0.85, -59.7], 58], w: [[123.9, 1.85, -66.8], [127.9, 0.95, -59.9], 42] },
    stay: { t: [[125.75, 1.8, -62.55], [128.15, 0.72, -59.65], 58], w: [[125.6, 1.65, -62.3], [128.0, 0.8, -59.75], 40] },
    in: { t: [[-245.6, 1.6, 92.4], [-238.3, 1.35, 102.0], 60], w: [[-243.9, 1.35, 96.0], [-238.2, 1.35, 102.9], 40] },
    she: { t: [[-237.9, 1.30, 103.95], [-240.4, 1.04, 102.95], 44], w: [[-237.7, 1.28, 104.0], [-240.4, 1.02, 102.85], 32] },
    lulu: { t: [[-240.0, 1.22, 103.75], [-238.35, 1.50, 102.35], 48], w: [[-240.1, 1.22, 103.9], [-238.35, 1.48, 102.45], 36] },
    two: { t: [[-236.0, 1.6, 105.5], [-239.3, 1.1, 102.92], 56], w: [[-236.5, 1.4, 105.3], [-239.7, 1.0, 102.7], 36], to: { t: [[-236.1, 1.57, 105.4], [-239.33, 1.1, 102.92], 54], w: [[-236.9, 1.32, 104.9], [-239.75, 1.0, 102.7], 33] }, sec: 26 },
    asks: { t: [[-236.0, 1.6, 105.5], [-239.3, 0.5, 102.92], 62], w: [[-236.5, 1.4, 105.3], [-239.7, 1.0, 102.7], 36], to: { t: [[-236.1, 1.57, 105.4], [-239.33, 0.52, 102.92], 60], w: [[-236.9, 1.32, 104.9], [-239.75, 1.0, 102.7], 33] }, sec: 26 },          // (upright: four answers lie below them, not over them)
    near: { t: [[-238.4, 1.2, 103.95], [-240.36, 1.0, 103.0], 42], w: [[-238.35, 1.18, 103.95], [-240.38, 1.0, 102.95], 31], to: { t: [[-238.6, 1.18, 103.85], [-240.36, 1.0, 103.0], 41], w: [[-238.55, 1.16, 103.85], [-240.38, 1.0, 102.95], 29] }, sec: 14 },
    pat: { t: [[-237.9, 1.35, 104.85], [-240.05, 0.88, 102.85], 44], w: [[-237.8, 1.3, 104.9], [-240.05, 0.9, 102.85], 32] },
    title: { t: [[-239.6, 1.05, 111.6], [-239.0, 1.45, 102.2], 62], w: [[-239.6, 0.95, 110.4], [-238.6, 1.35, 102.2], 44], to: { t: [[-239.6, 1.1, 112.6], [-239.0, 1.45, 102.2], 62], w: [[-239.6, 1.0, 111.4], [-238.6, 1.35, 102.2], 44] }, sec: 9 },
    door: { t: [[-240.75, 1.5, 99.3], [-237.55, 1.0, 101.65], 56], w: [[-240.6, 1.45, 99.2], [-237.2, 1.0, 101.4], 42] },
    back: { t: [[-240.75, 1.5, 99.3], [-237.3, 1.0, 100.95], 56], w: [[-240.6, 1.45, 99.2], [-237.0, 1.0, 101.0], 42] },
    take: { t: [[125.7, 1.72, -62.9], [128.15, 0.95, -60.3], 54], w: [[125.5, 1.6, -62.9], [128.2, 0.95, -60.4], 38] },
    seat: { t: [[-239.1, 1.62, 99.7], [-235.9, 1.02, 100.75], 54], w: [[-238.6, 1.6, 99.6], [-235.8, 1.02, 100.85], 38] },
};
function look(dt, cam) { if (N.walker && !N.take) { N.walker.look(dt, cam); return; } if (N.phase === "out") { if (!N.pic) shot("out"); return pic(dt, cam); } if (N.phase === "car") return staying(dt, cam); if (N.phase === "in" && !N.pic2) { N.pic2 = true; shot("in"); } pic(dt, cam); }
/** As long as the car stands, the picture stays where it is, at the kerb: the coat is on the seat, and nobody points at it. When she drives off, the camera is behind her again as always. */
function staying(dt, cam) {
    if (!(N.stay > 0)) return; if (!N.left && Math.hypot(K.at({}).x - CT.car[0], K.at({}).z - CT.car[1]) > 0.35) N.left = true; if (N.left) N.stay -= dt / 1.7; const k = ease(N.stay); if (N.stay <= 0) return; _p.copy(cam.position); _q.copy(cam.quaternion); const f = cam.fov; pic(dt, cam);
    cam.position.lerpVectors(_p, cam.position, k); cam.quaternion.slerpQuaternions(_q, _k.copy(cam.quaternion), k); cam.fov = lerp(f, cam.fov, k); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const view = { shots: { ...SHOT }, pic: null, cam: null };
function shot(n, sec = 0) { B.aim(view, n, sec); N.pic = n; }
function pic(dt, cam) { B.picture(view, dt, cam); }
const LU = [-238.55, 102.55];
/** She has got out. (Already: they've begun to talk before the page went away.) */
function arrive(now = false) {
    N.phase = "bench"; N.at = 0; if (K.now().at_) home(); film(true); const w = N.walker && [N.walker.x, N.walker.z]; offFoot(); out(); N.wet = true; COAT.set({ wet: true }); const L = N.L; if (N.arm) L.pose("coatarm", 0); B.stand(L, now ? LU : w || [-237.2, 104.4], [PK.bench[0], S]); if (L.soaked) L.soaked(true); L.look(face(N.M)); if (!w) cue("late.getout", () => A.sfxCarDoor("shut")); cue("late.rain", () => { }); if (now) shot("two"); else { shot("in"); B.go(L, w ? [LU] : [[-237.7, 103.7], LU], w ? 1.3 : 0.95, [PK.bench[0], S]); } N.M.look(face(L));
}
/** (She had driven past, and it was the bench a hundred metres on: from here on it's the one, again without a picture changing.) */
function home() { const T = K.now(), c = ctx.car, d = -T.at_ * PK.loop, p = K.at({}); T.at_ = 0; T.spot.g.position.z = 0; c.place(wx(p.x, p.z + d), wz(p.x, p.z + d), c.h); N.lamps.at(0); K.solids(true); }
const give = () => { if (N.arm) { N.arm.free(); N.arm = null; } N.M.wear({ coat: true, bakery: true }); N.M.soaked(true); COAT.unseat(); N.L.carry(null); if (N.held) { N.held.removeFromParent(); N.held = null; } };
export const ACT = {
    ctout: () => { },
    ctshot: (n, sec) => shot(n, sec || 0),
    ctkugel: () => ASK.ask([["noodle", ANSWER.noodle], ["potato", ANSWER.potato]]),
    ctask: () => { shot("asks", 0); return ASK.ask([["forgot", ANSWER.forgot], ["onway", ANSWER.onway], ["sorry", ANSWER.sorry], ["coat", ANSWER.coat, true]]); },
    ctpick: id => { if (ASK.asking()) ASK.pick(id); },
    ctnod: async () => { N.L.act("nod"); await wait(0.7); },
    /** Her hand on Lulu's. */
    ctpat: async () => { const L = N.L; if (N.arm) { root().add(N.arm); N.arm.position.set(PK.bench[0] - 0.33, G + 0.87, PK.bench[1] + 0.98); N.arm.rotation.set(0, Math.PI / 2, 0); } shot("pat"); B.stand(L, [-239.7, S - 0.36], [PK.bench[0], S - 0.1]); L.pose("crouch", 0); L.look(face(N.M)); N.M.pose("benchPat", 0.5); cue("late.pat", () => { }); await wait(2.4); N.M.pose("benchRain", 0.6); },
    /** The coat, out of the car and round her. */
    ctcoat: async () => { const L = N.L; COAT.unseat(); if (N.arm) { N.arm.free(); N.arm = null; } const h = N.held = FOLK.coatHeld(); h.soaked(true); B.stand(L, [-237.75, 103.35], [PK.bench[0], S]); L.pose("holdcoat", 0); L.carry(h); shot("two"); cue("late.coat", () => { }); await B.go(L, [[PK.bench[0] + 0.55, S - 0.03]], 0.8, [PK.bench[0], S]); L.pose("wrap", 0.5); await wait(0.9); },
    /** It's on her. */
    cton: () => { give(); const L = N.L; L.pose("stand", 0); L.obj.visible = true; B.stand(L, [-238.95, S - 0.75], [PK.bench[0], S]); L.look(face(N.M)); N.M.pose("benchBrush", 0); shot("near"); cue("late.brush", () => { }); },
    ctchoc: async () => { give(); const M = N.M; B.stand(N.L, [-238.95, S - 0.75], [PK.bench[0], S]); N.L.pose("stand", 0); shot("near"); M.look(null); M.pose("benchTake", 0.6); const c = FOLK.chocCoin(); M.socket("handR").add(c); c.position.set(-0.05, -0.095, 0.035); await wait(1.3); cue("late.foil", () => { }); M.look(c); M.pose("benchCoin", 0.6); await wait(1.7); M.look(null); c.removeFromParent(); const b = FOLK.chocCoin({ bitten: true }); b.position.copy(c.position); M.socket("handR").add(b); M.pose("benchEat", 0.5); await wait(1.7); M.look(face(N.L)); N.choc = b; },
    ctrest: async () => { N.M.pose("benchEat", 0.5); await wait(1.3); if (N.choc) N.choc.removeFromParent(); N.M.pose("benchBrush", 0.6); },
    cthands: () => { N.M.pose("benchRain", 0.7); N.M.look(face(N.L)); shot("two", 0); },
    /** The clasp of her bag, with her sleeve, once, before she speaks. */
    ctclasp: () => { shot("near"); N.M.look(null); N.M.pose("benchClasp", 0.7); cue("late.clasp", () => { }); after(1.9, () => { N.M.pose("benchRain", 0.8); cue("late.clasp", null, false); }); },
    ctlooks: on => { N.M.look(on ? face(N.L) : null); },
    /** The story's name, for the first time. Nothing sounds. */
    cttitle: () => { cue("late.clasp", null, false); shot("title"); return CARD.show(TITLE, { big: true, fade: 1.1, stay: 3.6 }); },
    ctdoor: async () => { await away(); if (!N) return; const L = N.L, M = N.M, D = ctx.carDoors, car = ctx.car.model; shot("door"); if (D && D.has(car, -1)) D.set(car, -1, 1); B.stand(L, at([-237.35, 102.95]), at([-237.9, 101.0])); L.pose("holddoor", 0); L.feel("calm"); L.look(face(M)); B.stand(M, at([-239.4, 102.4]), at([-237.6, 101.2])); M.wear({ bag: true }); M.pose("stand", 0); M.look(null); cue("late.frontdoor", () => A.sfxCarDoor("open")); await B.go(M, [at([-237.75, 101.25])], 0.85, at([-237.35, 102.95])); M.look(face(L)); },
    ctback: async () => { const M = N.M; shot("back", 1.4); M.look(null); await B.go(M, [at([-237.35, 100.35])], 0.8, at([-236.3, 100.35])); cue("late.backdoor", () => A.sfxCarDoor("open")); await wait(0.5); },
    /** In the back. She does the belt herself. */
    ctseat: async () => { const M = N.M, L = N.L, D = ctx.carDoors; if (D && D.has(ctx.car.model, -1)) D.set(ctx.car.model, -1, 0); ctx.car.obj.add(M.obj); N.phase = "back"; M.pose("sit", 0); M.obj.position.set(-0.36, 0.30, -1.06); M.obj.rotation.set(0, 0, 0); if (ctx.car.tilt) ctx.car.tilt.add(M.obj); ctx.car.showDriver(true); L.drive(ctx.car); N.out = false; L.look(null); shot("seat"); cue("late.belt", () => A.sfxCarDoor("shut")); M.act && M.pose("clasp", 0.5); await wait(1.6); M.pose("sit", 0.5); M.look(null); },
    ctlate: () => { facts().came = "late"; },
};
export const COND = { ctcar: () => !!N && N.phase !== "out", ctthere: () => !!N && N.phase === "bench" && N.at > 1.1, ctby: () => !!N && N.phase === "bench" && !N.L.go, ctsaid: () => !ASK.asking() && !!ASK.last, ctnoodle: () => ASK.last === "noodle", ctforgot: () => ASK.last === "forgot", ctonway: () => ASK.last === "onway", ctsorry: () => ASK.last === "sorry",
    ctsix: () => facts().cake === "six", cthonked: () => facts().crossed === "honked", ctquiet: () => facts().crossed === "quiet" };
export const BEATS = [
    { id: "coat", cut: true, from: { place: "canopy" }, steps: [["until", "ctcar"], ["until", "ctthere"], ["beat", "lamp"]] },
    { id: "lamp", from: { place: "lamp" }, steps: [["do", "ctlate"], ["until", "ctby"], 0.4, ["do", "ctshot", "she"], 1.4, "youdanced", ["do", "ctshot", "lulu"], 0.5, "mireldash", ["do", "ctshot", "she"], 0.2, "waskugel", ["do", "ctshot", "two"], 0.9, "therewas", "noodlepotato",
        ["go", "ctkugel"], ["until", "ctsaid", [[20, ["do", "ctpick", "potato"]]]], ["do", "ctshot", "she"], ["if", "ctnoodle", ["raisins", ["do", "ctnod"], "noraisins"], ["withcrust", ["do", "ctnod"], 0.4, "acrust"]], 1.2,
        ["go", "ctask"], ["until", "ctsaid", [[30, ["do", "ctpick", "coat"]]]],
        ["if", "ctforgot", ["iforgot", 1.4, ["do", "ctshot", "near"], "nobodytold", 0.6, "feelbetter", 1.4, ["do", "cton"]],
            [["if", "ctonway", ["onmyway", ["do", "ctshot", "near"], 0.7, "traffic", 0.9, "yestraffic", "lottraffic", ["do", "ctpat"], 0.4, ["do", "cton"]],
                [["if", "ctsorry", ["imsorry", 0.8, ["do", "ctshot", "near"], "ismycoat", ["do", "ctcoat"], ["do", "cton"]], [["do", "ctcoat"], ["do", "ctchoc"], "badchocolate", ["do", "ctrest"]]]]]]],
        1.0, ["do", "ctlooks", true], "onthis", "acake", "getthere", "toldhimfive", ["do", "cthands"], "howlongtook", ["if", "ctsix", ["tooksix", "msix"], ["tookfour", 0.5, "mfour"]], 3.2,
        ["if", "cthonked", ["drovebyhonk", 0.8, "abus", 0.4, "iwaved", 1.6], [["if", "ctquiet", ["droveby", 0.8, "didntsee", 0.4, "iwaved", 1.6]]]],
        ["do", "ctclasp"], 2.0, "usedtothink", 1.0, ["do", "ctlooks", true], "nicegirl", ["do", "ctlooks", false], 2.0, "theysaidfive", 1.8, ["do", "cttitle"],
        ["do", "ctdoor"], "sitfront", "finehere", ["do", "ctback"], ["do", "ctseat"], 0.4, "cityhallplease", 1.6, ["beat", "end"]] },
];
function dispose() { const n = N; N = null; if (!n) return; ASK.drop(); CARD.clear(); COAT.unseat(); if (n.walker) n.walker.dispose(); if (n.arm) n.arm.free(); for (const k of ["door", "back", "seat"]) view.shots[k] = SHOT[k]; film(false); n.wipe.free(); n.lamps.free(); n.sky.free(); n.x.removeFromParent(); n.x.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); if (n.L.carry) n.L.carry(null); if (n.held) n.held.removeFromParent(); n.L.confetti(false); if (n.bub) { n.bub.own.dispose(); n.bub.obj.removeFromParent(); } const M = n.M; M.wear({ coat: true, bakery: false, bag: true }); M.soaked(false); M.pose5(false); M.obj.removeFromParent(); const D = ctx.carDoors; if (D && D.has(ctx.car.model, -1)) D.set(ctx.car.model, -1, 0); ctx.car.showDriver(true); H.prompt(""); world.mode = "none"; }
