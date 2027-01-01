// features/fivemin/parking.js — HERE YOU CAN ALWAYS PARK (chapter 2.6): a little after noon, the sun out, and nobody honks. One turn, and then Ocean Parkway: cars at both kerbs, bumper to bumper, as far as one can see. And one spot, wide and empty,
// right in front of the bench. It goes in at the first try. What stands between the car and the bench, small and red, only the player sees. Chapter 3 begins on this picture (spotted() has all of it).
// Whoever drives past comes by again: a hundred metres of this street look like the next hundred, and it's always the same bench. Whoever does nothing is driven there, and it parks.
import * as THREE from "three";
import { planeWait } from "../atmos/life.js";
import { ctx, hook } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels, models } from "../../models.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import { facts } from "./state.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import { cue, promptAt } from "./night.js";
import { ears, fetchHome } from "./ears.js";
import { Homeward, turnBack } from "./homeward.js";
import { Wayword } from "./wayword.js";
import * as thumbs from "./thumbs.js";
import { hideTagged } from "../town/kit.js";
import { nearCarsMesh, setShapeAt, nearCarObject, dropCarObject, SHAPES } from "../town/carshape.js";
import { street, streetPoint, toLocal, wx, wz, wH, lH } from "../town/plan.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** The town's own metres. The street she comes along, the lane between the rows, the kerb she parks at; g: the middle of the spot, gap: how long it is; the bench, and the small red thing. Speeds in m/s. */
export const PK = { start: -34, lane: -233.5, kerb: -236.8, row: -235.9, house: -231.15, g: 102, gap: 10, car: 101.7, bench: [-240.4, 102.6], red: [-238.1, 104.9], ground: 0.05, loop: 100, talk: -62, takes: -200, waits: -219, honk: -146, top: 9.5, calm: 8.5, slow: 5.2, idle: 9, reach: 13, sees: 46, tired: 4 };
const CROSS = [-55, 45, 145, 245], CAP = 64, HERO = 6, PAINT = ["#dfe3e6", "#2b2f36", "#8d949c", "#3e5f86", "#c9ccc8", "#54705a", "#b7a27a", "#6d7f92", "#efe9dc", "#4a4650", "#7c8f8a", "#1f2a3a"], KINDS = ["sedan", "suv", "sedan", "minivan", "wagon", "sedan", "suv", "minivan", "wagon", "sedan"];
let T = null;
const D = () => ctx.town.debug, hash = i => { const q = Math.sin(i * 91.7 + 4.1) * 43758.5453; return q - Math.floor(q); };
export const need = () => (fetchHome("park"), Promise.all([ctx.town.load("midwood"), ensureModels(["town_mw_bench"]), FOLK.ready("benchBubby", "hydrant")]));

/** How it begins: the clock of City Hall, far off over the roofs; then a cut, and she has the wheel. at: where the lens stands (no roof in between there), clock: how high it looks, words: how long Mirel's two words take, and not a moment more; most: no longer than this, whatever happens. */
export const FILM = { at: [6, 11.5, -67.5], clock: 10.2, words: 1.05, most: 8 };
// ── the rows ──
/** One kerb from crossing to crossing, the same in every block; hole: the cars that stand where the spot is (gone while it's there). */
function rows() {
    const out = [], len = k => 2 * SHAPES[k].L + 0.22; let n = 0;
    for (let b = -1; b <= 1; b++) {
        const o = b * PK.loop, from = 54.6 + o, to = 135.6 + o, put = (x, z, kind, hole, seed) => { const h = hash(seed); out.push({ x: x + (h - 0.5) * 0.1, z, rot: x < -233 ? 0 : Math.PI, shape: kind, color: new THREE.Color(PAINT[Math.floor(hash(seed + 9) * PAINT.length)]), hole, id: n++ }); };
        for (const [x, s0] of [[PK.row, 0], [PK.house, 50]]) {
            const a = PK.g + o - PK.gap / 2, e = PK.g + o + PK.gap / 2; let i = s0;
            for (let z = e; ;) { const k = KINDS[(i * 7 + 3) % 10], l = len(k); if (z + l > to) break; put(x, z + l / 2, k, null, i++); z += l; }
            for (let z = a; ;) { const k = KINDS[(i * 7 + 1) % 10], l = len(k); if (z - l < from) break; put(x, z - l / 2, k, null, i++); z -= l; }
            for (const s of [-1, 1]) put(x, PK.g + o + s * PK.gap / 4, "suv", x === PK.row ? b : null, i++);
        }
    }
    return out;
}
let near = null, hero = null;
function drawRows(town) {
    near = near || nearCarsMesh(CAP, false, { solid: true }); hero = hero || nearCarsMesh(HERO, true, { solid: true }); for (const m of [near, hero]) { m.frustumCulled = false; m.receiveShadow = true; m.name = "smRow"; m.count = 0; town.root.add(m); }
    const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.86, 4.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), T.cars.length); shade.name = "smShade"; shade.frustumCulled = false; town.root.add(shade); T.shade = shade;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), _v = new THREE.Vector3(), _e = new THREE.Vector3(), _c = {}, _f = {}, _l = {}, _n = {};
function fill(cam) {
    toLocal(cam.position.x, cam.position.z, _c); cam.getWorldDirection(_v); toLocal(cam.position.x + _v.x, cam.position.z + _v.z, _n); const fx = _n.x - _c.x, fz = _n.z - _c.z, l = Math.hypot(fx, fz) || 1, low = ctx.gfx && ctx.gfx.tier === "low", far = T.plain ? 55 : low ? 85 : 125; const L = [];
    for (const c of T.cars) { if (c.hole === T.at_) continue; const dx = c.x - _c.x, dz = c.z - _c.z, d = Math.hypot(dx, dz); if (d > far || (dx * fx + dz * fz) / l < -3.5) continue; c.d = d; L.push(c); } L.sort((a, b) => a.d - b.d); near.count = hero.count = 0;
    for (const c of L) { const m = !low && !T.plain && c.d < 12 && hero.count < HERO ? hero : near; if (m.count >= (m === hero ? HERO : CAP)) break; const i = m.count++; m.setMatrixAt(i, _m.compose(_p.set(c.x, 0, c.z), _q.setFromAxisAngle(UP, c.rot), _s)); m.setColorAt(i, c.color); setShapeAt(m, i, c.shape); }
    for (const m of [near, hero]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.geometry.attributes.ishape.needsUpdate = true; } T.drawn = L.length;
}
/** Solid, each of them (once per town: they stay in its list, switched off when she leaves). */
function solid(town) { if (!town.smRows) town.smRows = T.cars.map(c => [1, -1].map(k => town.addCollider({ x: wx(c.x, c.z + k * 1.15), z: wz(c.x, c.z + k * 1.15), r: 0.93, kind: "car", off: true }))); return town.smRows; }
export function solids(on) { T.cars.forEach((c, i) => { for (const q of T.solid[i]) q.off = !on || c.hole === T.at_; if (T.shade) T.shade.setMatrixAt(i, _m.makeTranslation(c.x, c.hole === T.at_ ? -9 : 0.055, c.z)); }); if (T.shade) T.shade.instanceMatrix.needsUpdate = true; }

// ── the spot: bench, umbrella, somebody under it who isn't surprised, a lamp, and what isn't there yet ──
export function spotted() {
    const g = new THREE.Group(), [bx, bz] = PK.bench, put = (o, x, y, z, h = 0) => { o.position.set(x, y, z); o.rotation.y = h; g.add(o); return o; }; g.name = "smSpot";
    const bench = put(models.town_mw_bench.clone(true), bx, PK.ground, bz, Math.PI / 2); P.lit(bench, true);
    const her = FOLK.benchBubby(); put(her.obj, bx, PK.ground, bz - 0.45, Math.PI / 2);          // (her handbag is on the other half: chapter 3 begins with that)
    const lamp = new THREE.Group(); lamp.add(P.cyl(0.045, 0.07, 2.9, "#2f3a36", 0, 1.45, 0, 8), P.cyl(0.13, 0.15, 0.16, "#2f3a36", 0, 0.08, 0, 8)); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), P.M("#f6efdc", { roughness: 0.4 })); ball.position.y = 3.02; lamp.add(ball); P.lit(lamp, true); put(lamp, bx - 0.15, PK.ground, bz - 1.75);
    const red = put(FOLK.hydrant(), PK.red[0], PK.ground, PK.red[1], 0.35); P.lit(red, true); red.visible = false; red.name = "smRed";
    return { g, bench, her, lamp, red, free() { if (her.own) her.own.dispose(); for (const o of lamp.children) o.geometry.dispose(); g.removeFromParent(); } };
}

// ── somebody small and dented, who's glad to see the car ──
function dented() { const o = nearCarObject("sedan", "#7fb0a6", true), g = new THREE.Group(); o.scale.set(0.88, 0.94, 0.76); g.add(o); const f = P.box(0.03, 0.34, 0.62, "#c9b48a", 0.80, 0.60, 0.98), b = P.box(1.5, 0.12, 0.1, "#9aa0a4", 0.05, 0.36, 1.86); b.rotation.z = 0.09; f.rotation.y = 0.05; g.add(f, b); g.visible = false; g.name = "smDented"; g.userData.car = o; return g; }
/** Long, short, short: is it down at second t? */
const LSS = t => t > 0.25 && t < 1.05 || t > 1.25 && t < 1.42 || t > 1.62 && t < 1.8;

/** The street, as it stands in 2.6. Whoever else plays here (bench.js, late.js) says what's different: sky, weather: [kind, how much], at: where she comes in: [street, along, d, speed, dir], parked: the car stands in the spot already,
 *  guest: { tick(dt), look(dt, cam), controls(ctl, dt) → true: that was all, dispose() }: from then on it's theirs. */
export function make(W, o = {}) {
    const Q = ctx.atmos.debug, wx_ = o.weather || ["clear", 1]; Q.time(o.sky || "noon"); Q.weather(...wx_); Q.settle(); W.night = !!o.night; const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
    const town = D().S.T; const film = !o.at && !o.guest && !o.parked; D().place(...(o.at || ["Avenue M", PK.start, -1.75, film ? 0 : PK.calm, -1])); if (ctx.cam) ctx.cam.snap(); if (ctx.traffic) { ctx.traffic.config.enabled = false; ctx.traffic.clear(); } town.coinMesh.visible = false; for (const c of town.coins) c.taken = true;
    T = { W, town, t: 0, cars: rows(), at_: 0, passes: 0, self: false, lulu: P.driver(), toot: null, ans: null, dent: dented(), ears: ears("parkway"), near: false, park: null, still: null, low: null, radio: 0, home: new Homeward("Avenue M", -150, n => Math.abs(n.z + 55) < 9 && n.x < -14), cam: new THREE.Vector3(), look: new THREE.Vector3(), k: 0 }; T.ww = new Wayword({ home: new Homeward("Ocean Pkwy", 20, n => Math.abs(n.z + 55) < 9), first: PK.idle, before: 23, firstly: { left: "makealeft" }, quiet: () => onRow(at()) || T.park || T.film || T.t < (T.road0 || 0) + 3 });
    if (film) { const h = ctx.town.spot("cityhall"); if (h) T.film = { t: 0, x: h.x + h.nx * 3, z: h.z + h.nz * 3 }; }
    T.solid = solid(town); drawRows(town); solids(true); T.gone = cleared(town, o.clear); ctx.atmos.headlights(o.night ? 1 : 0); T.road = paved(); T.spot = spotted(); town.root.add(T.spot.g, T.dent); quiet(); if (ctx.foot) ctx.foot.stay = true; if (o.parked) settle(); if (o.guest) T.guest = o.guest; slip();
    return { T, tick, controls, dispose };
}
/** It stands in the spot, and the last picture of 2.6 has been reached. In the spot by the bench itself: whoever drove past found it a hundred metres on, and comes back from there without a picture changing. */
export function settle() {
    const c = ctx.car; if (T.at_) { const d = -T.at_ * PK.loop, dx = wx(0, d) - wx(0, 0), dz = wz(0, d) - wz(0, 0); if (ctx.cam) ctx.cam.carry(0, 0, dx, dz, 0); T.at_ = 0; T.spot.g.position.z = 0; solids(true); } const p = at({}); T.way = null; T.near = false; H.prompt("");
    if (!T.park || T.still == null) T.park = { t: 99, s: 1, x0: p.x, z0: p.z, h0: 0, v0: 0, z1: PK.car + 5.9, steer: 0, d1: 1, u: 1, kiss: true, bird: true }; T.still = Math.max(T.still || 0, 9); T.low = Math.max(T.low || 0, 9); T.radio = null; T.spot.red.visible = true;
    c.place(wx(PK.row, PK.car), wz(PK.row, PK.car), wH(T.park.s > 0 ? 0 : Math.PI)); c.syncObject && c.syncObject();
}
/** The town measures from the middle of the boulevard, and out here on the side road the wheels threw up dust as if on a field: while she's here it counts as a street. → puts it back */
function paved() { const r = ctx.world.road, was = r.nearest, own = Object.prototype.hasOwnProperty.call(r, "nearest"); r.nearest = function (x, z, h, out) { const o = was.call(this, x, z, h, out), p = toLocal(x, z, {}); if (Math.abs(p.x - PK.lane) < 3.4) o.d = p.x - PK.lane; return o; }; return () => { if (own) r.nearest = was; else delete r.nearest; }; }
/** The town's own parked cars along here: folded away, and put back when she leaves (puddle.js does the same). */
/** These too, from now on (until this street is put away). */
export function clear(more) { T.gone.push(...cleared(T.town, more)); }
function cleared(town, more) { const out = []; for (const pc of town.pcars || []) { if (!(Math.abs(pc.x - PK.house) < 1.6 && pc.z > -62 && pc.z < 262 || more && more(pc)) || pc.gone || pc.live) continue; pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; out.push(pc); } return out; }
/** Nobody on a bicycle between the rows, nobody standing where the bench is. */
function quiet() { const L = D().LIFE; for (const b of L.bikes) b.obj.visible = false; for (const p of L.people) { const q = toLocal(p.p.obj.position.x, p.p.obj.position.z, _n); if (q.x < -229 && q.x > -262 && q.z > -70) p.p.obj.visible = false; } }

export const at = (out = _l) => { const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, out); out.h = lH(c.h); return p; };
/** The ticket: once Malka has written it, it stays under the wiper for the rest of the day, wherever she drives. */
export function slip(on) {
    if (on) facts().slip = 1; if (!T || T.slip || !facts().slip) return; const o = T.slip = P.box(0.10, 0.002, 0.17, "#f3d5d0"); ctx.car.tilt.add(o); o.position.set(-0.30, 1.00, 0.79); o.rotation.set(0.92, 0.12, 0); o.name = "smSlip";
}
export const gz = () => PK.g + T.at_ * PK.loop, onRow = p => Math.abs(p.x - PK.lane) < 3 && p.z > -46;
const cz = () => PK.car + T.at_ * PK.loop;
function tick(dt) {
    T.t += dt; const c = ctx.car, p = at(), t = T.t; quiet(); near.visible = hero.visible = true; if (T.guest) return void T.guest.tick(dt, T);
    if (T.park) { thumbs.pedals(false); thumbs.stick("off"); }      // (it swings itself in, and stands: nothing under her thumbs does anything now)
    if (T.film) { thumbs.pedals(false); thumbs.stick("off"); } around(p); if (!T.park && onRow(p)) {
        if (T.passes >= 3 && !T.told && p.z > gz() - PK.sees + 8 && !talk.speaking()) { T.told = true; talk.say("passedagain"); }
    }
    T.near = !T.park && onRow(p) && Math.abs(p.z - gz()) < PK.reach && T.t > 1; if (T.near && (input.pressed.interact || input.pressed.confirm)) { input.pressed.interact = false; begin(); }
    honking(dt, p); parked(dt); people(dt, p); T.row = lerp(T.row || 0, onRow(p) ? 1 : 0, tau(dt, 1.5)); T.ears.update({ t, v: c.speed, row: T.row, still: cl(((T.still ?? 0) - 0.35) / 0.8) });
    if (T.near && !ctx.paused) { _v.set(wx(PK.row, gz()), 0.5, wz(PK.row, gz())); promptAt(glyph("interact"), _v, ctx.camera, 0); T.asked = true; } else if (T.asked) { T.asked = false; H.prompt(""); }
}
/** She drives past, and there it is again, a hundred metres on; and when she's well beyond the crossing, the street has no more metres than that. p: where she is (at()) */
export function around(p) {
    if (T.park || !onRow(p)) return; const c = ctx.car; if (p.z > gz() + 13) { T.passes++; T.at_++; T.spot.g.position.z = T.at_ * PK.loop; solids(true); if (T.moved) T.moved(); }
    if (p.z > 154.8) { const q = _f; q.x = p.x; q.z = p.z - PK.loop; const dx = wx(q.x, q.z) - c.pos.x, dz = wz(q.x, q.z) - c.pos.z; c.pos.x += dx; c.pos.z += dz; c.syncObject(); if (ctx.cam) ctx.cam.carry(0, 0, dx, dz, 0); T.at_--; T.spot.g.position.z = T.at_ * PK.loop; solids(true); at(p); T.jumps = (T.jumps || 0) + 1; if (T.moved) T.moved(); }
}
function people(dt, p) {
    const L = T.lulu, M = T.W.mirel, says = talk.speaking(); if (M && !M.knitted) F.knit(M);
    // Lulu's hand goes to the radio, and comes back
    if (T.radio != null) { T.radio += dt; const q = T.radio - 1.1, k = ease(cl(q / 0.7)) * (1 - ease(cl((q - 1.5) / 0.8))); if (k > 0) { ctx.car.obj.updateWorldMatrix(true, false); _v.set(0.06, 0.96, lerp(0.1, 0.33, k)).applyMatrix4(ctx.car.obj.matrixWorld); L.hand = { x: _v.x, y: _v.y, z: _v.z, w: k, left: false }; } else L.hand = null; if (q > 3) T.radio = null; }
    if (T.park) L.look(T.still != null && T.W.mirel && says !== "lulu" && T.still > 4.4 ? T.W.mirel.B.head : null); L.steer = T.park && T.still == null ? T.park.steer : ctx.car.steerVal || 0; if (T.still > 0.9 && !T.glad) { T.glad = true; L.feel("laugh"); }
    if (Math.abs(p.z - gz()) < 60) { const b = T.spot.her; b.look(T.low > 3.4 ? ctx.car.obj : null); b.update(dt, {}); }      // (she has seen people park before)
    L.update(dt, { sit: true, talk: says === "lulu", wind: ctx.car.speed * 0.4 });
}
// ── the horn from the other side, and the answer ──
function honking(dt, p) {
    const o = T.toot; if (o) {
        o.t += dt; o.a += o.dir * 8.5 * dt; const q = streetPoint(o.st, o.a, o.d, _n); T.dent.position.set(q.x, 0, q.z); T.dent.rotation.set(0, o.h, Math.sin(o.t * 7) * 0.006); T.dent.visible = o.t < 14; const t = o.t - 1.0; if (t > 0 && !o.rang) { o.rang = true; cue("park.toot", () => { o.fall = true; }, 0.35); } if (o.fall) horn(LSS(t + 0.25) ? 1 : 0);
        if (o.t > 3.1 && !T.ans) { T.ans = { t: 0 }; if (T.W.mirel) T.W.mirel.pose("horn", 0.3); cue("park.answer", () => { T.ans.fall = true; }); }
    }
    const a = T.ans; if (a && !a.done) { a.t += dt; if (a.fall && a.t < 2.1) horn(LSS(a.t) ? 1 : 0); if (a.t > 2.05) { a.done = true; if (a.fall) horn(0); if (T.W.mirel) T.W.mirel.pose(T.W.mirel.def.seat, 0.5); } }
}
let down = 0; const horn = k => { if (k !== down) { down = k; A.sfxHorn(!!k); } };
/** On the street she's on, ahead of her, on the other side. */
function send() { const p = at({}), st = Math.abs(p.z + 55) < 8 ? street("Avenue M") : null, dir = 1; if (!st) { T.toot = { t: 99, a: 0, st: street("Avenue M"), dir, d: 0, h: 0, rang: true }; T.ans = { t: 0, done: true }; return; } const a = p.x - 74; T.toot = { t: 0, a, st, dir, d: -streetPoint(st, 0, 1.75, {}).z - 55 > 0 ? 1.75 : -1.75, h: Math.PI / 2 }; if (streetPoint(st, 0, T.toot.d, {}).z < -55) T.toot.d *= -1; }

// ── it goes in ──
/** From wherever she is: level with the car in front, and back in one sweep. The path is a curve; the hands on the wheel follow it. */
function begin() {
    const p = at({}), s = Math.cos(p.h) >= 0 ? 1 : -1, z1 = cz() + s * 5.9; T.park = { t: 0, s, x0: p.x, z0: p.z, h0: wrap(p.h - (s > 0 ? 0 : Math.PI)), v0: Math.max(1.5, ctx.car.speed), z1, steer: 0, d1: Math.max(0.55, Math.min(2.6, Math.abs(z1 - p.z) / 5.2 + 0.35)) }; T.near = false; H.prompt(""); cue("park.turn", () => { }, T.park.d1);
}
const BACK = 2.7;
function pose(t, o) {
    const k = T.park, s = k.s, xl = PK.lane + 0.25; if (t < k.d1) { const u = t / k.d1, e = 1 - (1 - u) * (1 - u) * (1 + 0.15 * u); o.z = lerp(k.z0, k.z1, e); o.x = lerp(k.x0, xl, ease(u)); o.h = k.h0 * (1 - ease(u)); o.v = 1; return o; }
    const u = cl((t - k.d1 - 0.12) / BACK), e = u * u * u * (u * (u * 6 - 15) + 10), q = ease(e), dz = Math.abs(k.z1 - cz()), dx = PK.row - xl, sl = 6 * e * (1 - e) * dx / dz; o.z = lerp(k.z1, cz(), e); o.x = lerp(xl, PK.row, q); o.h = -Math.atan(sl) * 0.96; o.v = -1; o.u = u; return o;
}
const _a = {}, _b = {};
function parked(dt) {
    const k = T.park, c = ctx.car; if (!k) return;
    if (T.still == null) { const u = k.u || 0; if (u > 0.93 && !k.kiss) { k.kiss = true; rumble(0.35, 0.15, 90); c.jolt && c.jolt(0, 0.25); cue("park.kerb", () => { }); } if (k.t > k.d1 + 0.12 + BACK) { T.still = 0; rumble(0.2, 0.35, 160); c.jolt && c.jolt(0, 0.5); cue("park.still", () => { }); } }
    else { T.still += dt; if (T.still > 1.15 && !k.bird) { k.bird = true; cue("park.bird", () => { }); } if (T.still > 0.35) A.updateEngine(0, 0, 0, 0, false, false); }
    if (T.low != null) { T.low += dt; if (!T.spot.red.visible && (T.low > 1.1 || !seen(T.spot.red))) T.spot.red.visible = true; }
}
function seen(o) { o.getWorldPosition(_v); _v.y += 0.4; _v.project(ctx.camera); return _v.z < 1 && Math.abs(_v.x) < 1.15 && Math.abs(_v.y) < 1.15; }

// ── the wheel ──
export const WAY = [[-20, -56.75], [-219, -56.75], [-225, -55.9], [-229.6, -53], [-232.4, -48.4], [PK.lane, -42], [PK.lane, 420]];      // (on the right of the yellow lines; the town lies mirrored to Brooklyn, so onto the Parkway it's a left)
/** Along the way: the hands for this frame. off: a little to the side, if she wants. */
export function follow(ctl, p, v, off = 0) {
    let best = 1e9, i = 0, u = 0; for (let j = 0; j < WAY.length - 1; j++) { const [ax, az] = WAY[j], [bx, bz] = WAY[j + 1], l = Math.hypot(bx - ax, bz - az), q = cl(((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / l, 0, l), d = Math.hypot(ax + (bx - ax) * q / l - p.x, az + (bz - az) * q / l - p.z); if (d < best) { best = d; i = j; u = q; } }
    let left = 4.2 + ctx.car.speed * 0.28, x, z; for (; ;) { const [ax, az] = WAY[i], [bx, bz] = WAY[i + 1], l = Math.hypot(bx - ax, bz - az); if (u + left <= l || i === WAY.length - 2) { x = ax + (bx - ax) * (u + left) / l; z = az + (bz - az) * (u + left) / l; break; } left -= l - u; u = 0; i++; }
    if (x < PK.lane + 0.5) x += off; const da = wrap(Math.atan2(x - p.x, z - p.z) - p.h); ctl.steer = cl(-da * 2.4, -1, 1); ctl.fine = false; ctl.analog = true; ctl.pull = 0; if (v != null) { ctl.throttle = ctx.car.speed < v ? 0.4 : 0; ctl.brake = ctx.car.speed > v + 1 ? 0.35 : 0; ctl.hold = false; ctl.handbrake = false; }
}
function controls(ctl, dt) {
    if (!T) return; if (!T.guest) planeWait(20);          // (the last picture here is chapter 3's first)
    const c = ctx.car, p = at(), k = T.park; ctl.boost = false; if (T.guest && T.guest.controls(ctl, dt, T)) return;
    if (k) {
        if (T.still != null) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return; }
        const a = pose(k.t, _a); k.t += dt; const b = pose(k.t, _b), d = Math.max(dt, 1e-3); k.u = b.u || 0; c.pos.x = wx(b.x, b.z) - (c.vx = (wx(b.x, b.z) - wx(a.x, a.z)) / d) * dt; c.pos.z = wz(b.x, b.z) - (c.vz = (wz(b.x, b.z) - wz(a.x, a.z)) / d) * dt; c.h = wH(b.h + (k.s > 0 ? 0 : Math.PI));
        k.steer = lerp(k.steer, b.v < 0 && b.u > 0 && b.u < 1 ? (b.u < 0.5 ? 0.95 : -0.95) * Math.sin(Math.PI * cl(b.u * 2 % 1, 0.02, 0.98)) : 0, tau(dt, 9)); Object.assign(ctl, { throttle: 0, brake: 0, hold: false, steer: k.steer, fine: false, analog: true, pull: 0, handbrake: false }); return;
    }
    if (T.film) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return; }          // (a picture, not a drive yet)
    const was = T.self; T.self = T.ww.tick(ctl, dt); T.ww.shows(T.W.mirel); if (was && !T.self) T.home.off();
    // (whoever has steered here takes the last corner with the wheel, too: to the left, anywhere near it, will do. Until then the car stops before it, and Mirel says it)
    const hers = T.ww.touched && !T.ww.led && !T.self && !T.takes && !onRow(p) && p.z > -64 && p.z < -46; if (hers && p.x < PK.takes && ctl.steer < -0.2) T.takes = true;
    const bend = (p.x < -219 || T.takes && p.x < PK.takes) && p.z > -64 && !(hers && !T.takes), row = onRow(p), g = gz(), here = row && p.z > g - 24 && p.z < g + PK.reach, top = here ? PK.slow : bend && !row ? 6 : row ? PK.calm : PK.top;
    if (T.passes >= PK.tired && T.near && p.z > g - 2) return void begin();          // (past it again and again: at some point nobody's looking for another one any more)
    if (T.self) { if (!bend && (Math.abs(p.z + 55) > 5 || Math.cos(p.h + Math.PI / 2) < 0.2)) return T.home.drive(ctl, dt, 7); follow(ctl, p, Math.min(top, 7.6)); if (T.near && p.z > g - 2) begin(); return; }      // (nobody's hands: it drives there, and it parks)
    // round the corner and between the two rows the street does most of it: she gives the gas, and leans a little
    if (bend || row) { T.lean = lerp(T.lean || 0, ctl.steer, tau(dt, 4)); follow(ctl, p, null, -T.lean * 0.32 * (row ? 1 : 0)); if (ctl.brake > 0 && c.vF < 0.4) { ctl.brake = 1; ctl.hold = true; } }
    // (on the avenue: the wheel at rest follows it too. Off it: the way back there)
    else if (Math.abs(p.z + 55) > 5 || Math.cos(p.h + Math.PI / 2) < 0.2) T.home.steer(ctl, dt);
    else { T.rest = Math.abs(ctl.steer) > 0.1 ? 0 : (T.rest || 0) + dt; if (T.rest > 0.3 && c.vF > 0.2) { follow(ctl, p, null); ctl.steer *= cl((T.rest - 0.3) / 0.7); } }
    if (hers && !T.takes && p.x < PK.takes + 14) { const v = Math.sqrt(4.8 * Math.max(0, p.x - PK.waits)); if (c.vF > v) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, cl((c.vF - v) * 0.3 + (v < 0.7 ? 1 : 0))); if (v < 0.7 && c.speed < 0.6) ctl.hold = true; } }
    if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.4); }
    // off the avenue there's nothing today: she turns round
    if (!bend && !row) turnBack(T.home, ctl, dt, (dx, dz) => p.x > -14 ? dx > 0.05 : p.z > -34 ? dz > 0.05 : p.z < -76 ? dz < -0.05 : false);
}
addTouchButton({ id: "smPark", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(T && T.near) });

// ── the picture ──
/** The town's own metres → the world's. */
export const V = (x, y, z, o = new THREE.Vector3()) => o.set(wx(x, z), y, wz(x, z)), _k = new THREE.Vector3(), _w = new THREE.Vector3();
/** Where it stands and what it looks at: beside the row while it goes in; the two of them through the windshield; and then round the nose of the car, down to the kerb. */
function shots(tall) {
    const z = cz(), s = T.park.s, u = ease(cl((T.park.u || 0) * 1.1));
    return { in: [[tall ? -233.4 : -231.6, tall ? 3.1 : 4.4, z - 10.2 * s], [tall ? lerp(-234.7, -237.4, u) : -235.4, tall ? 0.7 : 0.4, z + 1.6 * s], tall ? 62 : 44], face: [[-234.35, 1.72, z + 4.35 * s], [-235.85, 1.2, z + 0.1 * s], tall ? 44 : 32], mid: [[-236.6, 1.35, z + 4.5 * s]], mid2: [[-239.2, 0.92, z + 5.4 * s]], low: [tall ? [-239.2, 0.52, z + 8.6] : [-239.15, 0.58, z + 6.3], tall ? [-238.24, 0.8, z + 0.5] : [-237.9, 0.95, z + 0.4], tall ? 79 : 50] };
}
/** The clock. The lines lie over it; `pkroad` cuts to the car. */
function filmed(dt, cam, tall) {
    const f = T.film; f.t += dt; if (f.said == null && talk.log[talk.log.length - 1] === "nobodyfixed") f.said = f.t; if (f.t > FILM.most || f.said != null && f.t > f.said + FILM.words) return void road(); if (!f.fov) f.fov = cam.fov;
    cam.position.copy(V(...FILM.at, _k)); cam.quaternion.setFromRotationMatrix(_m.lookAt(_k, _w.set(f.x, FILM.clock, f.z), UP)); cam.fov = (tall ? 7.5 : 5) * (1 - 0.012 * f.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function road() { if (!T || !T.film) return; if (T.film.fov) { ctx.camera.fov = T.film.fov; ctx.camera.updateProjectionMatrix(); } T.film = null; T.road0 = T.t; D().place("Avenue M", PK.start, -1.75, PK.calm, -1); if (ctx.cam) ctx.cam.snap(); }
function look(dt, cam) {
    if (T.guest) return void T.guest.look(ctx.paused ? 0 : dt, cam);      /* (paused, the scene's own picture stands behind the menu, and not the parked car from behind) */
    const k = T.park, tall = cam.aspect < 1; if (T.film) return void filmed(ctx.paused ? 0 : dt, cam, tall); { const p = at(_f), on = !k && onRow(p) && p.z > gz() - PK.sees - 6 && p.z < gz() + 8 ? 1 : 0; if (!k && !ctx.paused) T.lift = lerp(T.lift || 0, on, tau(dt, on ? 1.1 : 1.8)); const u = T.lift || 0; if (u > 0.002) { cam.position.y += u * (tall ? 2.3 : 1.7); cam.quaternion.multiply(_q.setFromAxisAngle(_e.set(1, 0, 0), -u * (tall ? 0.13 : 0.12))); cam.updateMatrixWorld(); } }      // (as they come near, the picture rises over the roofs: there's the gap)
    if (!k) return; const S = shots(tall), a = ease(cl(k.t / 1.1)); let fov = cam.fov;
    const tc = document.getElementById("touch"); if (tc) tc.style.opacity = String(1 - cl(k.t * 2));
    _e.copy(cam.position).lerp(V(...S.in[0], _k), a); cam.getWorldDirection(_w).multiplyScalar(9).add(cam.position); _w.lerp(V(...S.in[1], _k), a); fov = lerp(fov, S.in[2], a);
    if (T.still != null) { const b = ease(cl((T.still - 0.5) / 1.5)); _e.lerp(V(...S.face[0], _k), b); _w.lerp(V(...S.face[1], _k), b); fov = lerp(fov, S.face[2], b); }
    if (T.low != null) { const u = ease(cl(T.low / 3.1)), P0 = [S.face[0], S.mid[0], S.mid2[0], S.low[0]]; T.way = T.way || new THREE.CatmullRomCurve3(P0.map(q => V(...q))); T.way.getPoint(u, _e); const w = ease(cl(T.low / 2.7)); V(...S.face[1], _w).lerp(V(...S.low[1], _k), w); fov = lerp(S.face[2], S.low[2], w); }
    cam.position.copy(_e); cam.quaternion.setFromRotationMatrix(_m.lookAt(_e, _w, UP)); T.fov = cam.fov; cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
hook("prerender", (dt, cam) => { if (!T || ctx.state !== "playing") return; cam = cam || ctx.camera; look(dt, cam); fill(cam); }, 50);
export function dispose() {
    if (!T) return; const t = T; if (t.slip) t.slip.removeFromParent(); if (t.guest && t.guest.dispose) t.guest.dispose(); solids(false); T = null; horn(0); ctx.atmos.headlights(1); t.road(); for (const pc of t.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } if (ctx.foot) ctx.foot.stay = false; t.ears.stop(); t.lulu.free(); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = ""; H.prompt("");
    near.removeFromParent(); hero.removeFromParent(); t.shade.removeFromParent(); t.shade.geometry.dispose(); t.shade.material.dispose(); t.shade.dispose(); t.spot.free(); dropCarObject(t.dent.userData.car); t.dent.removeFromParent(); t.town.coinMesh.visible = true;
}
export const COND = { pkfilm: () => !!T && !!T.film, pktalk: () => !!T && (at().x < PK.talk || onRow(at())), pkrow: () => !!T && onRow(at()), pkhonk: () => !!T && at().x < PK.honk, pkanswered: () => !!T && !!T.ans && (T.ans.done || T.ans.t > 2), pksees: () => !!T && onRow(at()) && at().z > gz() - PK.sees, pknot: () => !!T && !T.park, pkparked: () => !!T && T.still > 1.9, pkend: () => !!T && T.low > 6.4 };
export const ACT = { pkroad: road, pktoot: () => { if (T && !T.toot) send(); }, pklow: () => { if (T && T.low == null) T.low = 0; } };
export const BEAT = { id: "parking", cut: true, from: { place: "parkway", mirel: "car" }, steps: [
    ["if", "pkfilm", [0.1, "tentofive", "nobodyfixed", ["do", "pkroad"], 0.5, "somebodycalled"]], 1.0, "sheknows", ["until", "pktalk"], "goingback", 0.3, "herlunch", ["until", "pkhonk"], ["go", "pktoot"], ["until", "pkanswered", [[9, ["do", "pktoot"]]]], ["until", "pkrow"], 0.6, "sitdown", ["until", "pksees"], ["if", "pknot", ["canpark"]], ["until", "pkparked"], "neverspot", 0.7, ["do", "pklow"], ["until", "pkend"]] };
export const now = () => T;
