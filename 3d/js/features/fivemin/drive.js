// features/fivemin/drive.js — CHAPTER 3, WHAT DRIVES (3.2 to 3.6): a spot, gold, after it, Getz, five minutes (docs/next/five/forgetting.md). The road builder's. Names and seams: ch3.js.
// One thing pulls the next: a car leaves, a coin lies there, a truck loses more of them, a man with four hundred guests. No list, no arrow, no reminder; no road is closed. She can turn round at any moment (bench.near, asked in ch3.js), and nothing here says so.
// It plays in 2.6's street (parking.js) as its guest, like the bench. The things: drkit.js · parked cars: drrows.js · lines something drives along: drrail.js · on foot: drwalk.js.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { COIN_U } from "../../core/coin.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels, models } from "../../models.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as COAT from "./coat.js";
import * as KIT from "./drkit.js";
import * as TUNE from "./tune.js";
import { Rows } from "./drrows.js";
import { Rail, carOn, hands, inTheWay } from "./drrail.js";
import { Walker } from "./drwalk.js";
import { Headway, HEAD } from "./headway.js";
import { Homeward, route } from "./homeward.js";
import { Wayword } from "./wayword.js";
import { lot } from "./lot.js";
import { lastPuddle } from "./lastpuddle.js";
import { cue, promptAt } from "./night.js";
import { fetchHome } from "./ears.js";
import { facts } from "./state.js";
import { glance } from "./glance.js";
import { world, mirelTo, fade } from "./stage.js";
import { hideTagged } from "../town/kit.js";
import { toLocal, wx, wz, wH, movesFrom, blocked } from "../town/plan.js";
import { again } from "./loading.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PK = K.PK, G = PK.ground, Q90 = Math.PI / 2;
/** Places in the town's own metres (x, z), speeds in metres a second, times in seconds. spot: the last car before the Parkway, which leaves · chair, man, gate: what stands in the other gaps · again: she hasn't come to it by then, so the next one beside her leaves · leaves: so far before her it begins to go, so that she needn't wait for it · astray: so long off the way round the block, and early: not before that, and one beside her leaves, too · late: from then on it hurries a little. clear: on that drive whoever is ahead of her, up to so far away, makes room (m). idle: nobody's hands on anything. alone: so fast the car takes the cake home by itself then, and gives: so long the bus stands in its way (with a hand on something: until somebody honks, or much longer).
 *  hole: the pothole on East 8th · waits: Getz stands there till she comes out between the houses · away: as long as she has no car he gets no farther · gap: then he is this far ahead of her, however fast she drives · stop: where the truck gives up · car: where hers comes to stand behind it · bus: across both lanes, just past the bench · door: the kitchen's. sky: the hour at each scene. */
export const DR = { from: [-233.5, 118], spot: [-222.9, 40.4], chair: [-200.3, 149.7], man: [-72.2, 110], gate: [-134.1, 49.6], again: 56, idle: 5, net: 5, leaves: 84, astray: 7, early: 34, late: 45, top: { look: 13, after: 14, cake: 12.5 }, alone: 12.2, gives: 2, clear: 150, hole: [-166.7, 12], waits: 8.5, away: 85, gap: 17, stop: [-166.75, 229], car: [-166.75, 217.2], bus: [-247.2, 68, 2.2], door: [118.95, -67.5], here: [118.6, -59.4], timer: 300,
    sky: { spot: 0.18, gold: 0.235, sheets: 0.265, chase: 0.36, getz: 0.405, minutes: 0.435, late: 0.487 } };
/** Round the block, for somebody who does nothing. */
const LOOP = [DR.from, [-233.5, 132], [-232.4, 141.2], [-227, 146.2], [-219, 146.75], [-93, 146.75], [-83.5, 145.2], [-77, 138.5], [-74.9, 129], [-74.9, 58], [-77.5, 48.5], [-84.5, 43.8], [-94, 43.25], [-214, 43.25]], AWAY = [DR.car, [-165.9, 220.2], [-164.0, 224.6], [-163.7, 230], [-164.6, 235.4], [-168.6, 241.2], [-176.5, 243.25], [-231, 243.25], [-240.5, 240.9], [-244.4, 233], [-244.8, 223], [-244.8, -40], [-243.4, -48.6], [-237, -52.6], [-229, -53.25], [108, -53.25]];
/** What the coins do: the first by itself; eight along the pavement; round the corner of the house, through the washing and out on East 8th; back along the pavements to the car; the street. */
const ROW1 = [[-228.6, 32.6], [-228.4, 30.6], [-228.2, 28.6], [-228.1, 26.6], [-228.1, 24.6], [-228.1, 22.6], [-228.1, 20.4], [-227.9, 17.6]], ROW2 = [[-226.4, 14.2], [-224, 12.6], [-221.2, 12.1], [-218.4, 12.3], [-215.7, 13.4], [-213.3, 14.8], [-210.6, 15.4], [-207.8, 15.3], [-205, 14.9], [-202.2, 14.1], [-199.4, 13], [-196.6, 11.8], [-193.4, 10.6], [-189.4, 9.9], [-184.4, 9.9], [-179.4, 9.9]], HOME = [[-172.4, 14], [-172.4, 18], [-172.4, 22], [-172.4, 26], [-172.6, 30], [-173.4, 34], [-176.4, 37], [-180.6, 37.7], [-184.8, 37.7], [-189, 37.7], [-193.2, 37.7], [-197.4, 37.7], [-201.6, 37.7], [-205.8, 37.7], [-210, 37.7], [-214.2, 37.7], [-218.4, 37.8]];
const NA = TUNE.notes(TUNE.A), NB = TUNE.notes(TUNE.B), note = i => (i < 0 ? NA[0] : i < NA.length ? NA[i] : NB[(i - NA.length) % NB.length])[1];
let N = null; export const now = () => N;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _look = new THREE.Vector3(), _n = {};
const root = () => K.now().town.root, face = f => f.B.head, along = () => ["with", "back"].includes(facts().came);
const who = (name, make_ = FOLK[name]) => { const f = make_(); root().add(f.obj); P.foot(f.obj); return f; }, pose = (f, ...names) => { for (const n of names) if (f.def.poses[n]) { f.pose(n); return; } };
const CAST = ["getz", "spot", "accordion", "cook", "aprons"];
export const need = () => Promise.all([B.need(), COAT.need(), ensureModels(["foot_bus"]), fetchHome("park"), fetchHome("drive"), FOLK.ready(...CAST, "lulu", "neighbor")]);
setTimeout(() => need().catch(() => { }), 5000);          // ("spot" goes on in the bench's street, without a cut and so without a wait: by then it has to be here)

// ── she comes here ──
function make(W, o = {}) { const p = K.make(W, { sky: "noon", weather: ["clear", 1] }); take(o.at); return p; }
/** From here on the street is ours; at: which scene is set up out of nothing (else: she drives on, as she comes from the bench). */
function take(at = null) {
    const T = K.now(), W = world, was = at ? null : { ...K.at({}), v: ctx.car.speed }; if (T.guest) T.guest.dispose(); K.settle(); T.spot.red.visible = true; T.radio = null; const w = along();
    N = { T, W, L: T.lulu, w, phase: "", t: 0, at: 0, clock: DR.sky[at || "spot"], to: DR.sky[at || "spot"], idle: 0, self: false, film: null, shots: SHOTS, later: [], folk: [], things: [], said: new Set(), kit: {}, home: new Homeward("Avenue L", -214), notes: 0, lean: { x: 0, z: 0, vx: 0, vz: 0 }, picked: 0, gone: [] };
    N.rows = new Rows(T.town, DR.spot); N.coins = new KIT.Coins(root()); T.guest = { tick, look, controls, dispose }; ctx.atmos.debug.time(N.clock); clearing(T.town);
    if (at) { const f = SET[at]; N.setup = () => { N.setup = null; settle(w); things(at); f(); }; return; }          // (whoever sets the scene still puts Mirel where the script says: after that)
    settle(w); things(null); N.phase = "look"; const [x, z] = DR.from, L = B.loose, far = L && L.on, ok = far || Math.abs(was.x - x) < 2.5 && was.z > 100 && was.z < 138; if (far) L.on = false; put(ok ? was.x : x, ok ? was.z : z, far ? was.h : 0, far ? was.v : 5.4);          // (bench.loose: she was sent round the block and isn't back; from wherever she is)
}
/** Who sits in the car, and who on the bench. */
function settle(w) {
    const T = N.T, W = N.W; if (w) { const M = W.mirel || (mirelTo("wait"), W.mirel); F.knit(M); M.wear({ coat: false, bag: true }); mirelTo("car"); } else { COAT.seat({}); N.co = B.company(T.spot); } N.L.look(null); N.L.hand = null; ctx.car.showDriver(true); if (!N.L.seat) N.L.drive(ctx.car); film(null);
}
function put(x, z, h, v = 0) { const c = ctx.car; c.place(wx(x, z), wz(x, z), wH(h)); c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; c.syncObject && c.syncObject(); if (ctx.cam) ctx.cam.snap(); }
const go = (phase, film_ = null) => { N.phase = phase; N.at = 0; N.idle = 0; N.self = false; N.hand = null; film(film_); };
function film(name, sec = 0) { const was = N.film; N.film = name; if (name) B.aim(N, name, was ? sec : 0); else { N.pic = N.cam = null; if (was && ctx.cam) ctx.cam.snap(); } document.body.classList.toggle("sm-film", !!name); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = name ? "0" : ""; }
const after = (t, fn) => N.later.push({ t, fn }), wait = t => new Promise(r => after(t, r)), once = (k, f) => { if (N.said.has(k)) return false; N.said.add(k); f(); return true; }, says = (...ids) => ids.forEach(i => talk.say(i));
const thing = (o, x, z, h = 0, y = G) => { o.position.set(x, y, z); o.rotation.y = h; (o.parent || root()) === root() && root().add(o); N.things.push(o); return o; };

/** Kerb cars in front of the kitchen, and one garage that somebody took down: behind it the yards are open to East 8th Street. */
const GAR = [-190.9, 10.1, 2.7, 2.1], inGar = (x, z) => Math.abs(x - GAR[0]) < GAR[2] && Math.abs(z - GAR[1]) < GAR[3];
function clearing(town) {
    for (const pc of town.pcars || []) if (!pc.gone && !pc.live && Math.abs(pc.z + 59.6) < 1.2 && pc.x > 104 && pc.x < 136) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; N.gone.push(pc); }
    N.cut = []; for (const o of town.root.children) { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position || o.userData.shared) continue; const a = o.geometry.attributes.position, bs = o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox); if (bs.max.x < GAR[0] - GAR[2] || bs.min.x > GAR[0] + GAR[2] || bs.max.z < GAR[1] - GAR[3] || bs.min.z > GAR[1] + GAR[3]) continue;
        const ix = o.geometry.index, n = ix ? ix.count : a.count, at = i => (ix ? ix.getX(i) : i), hit = new Set(); for (let i = 0; i + 2 < n; i += 3) { let all = true, top = 0; for (let k = 0; k < 3; k++) { const j = at(i + k); if (!inGar(a.getX(j), a.getZ(j))) { all = false; break; } top = Math.max(top, a.getY(j)); } if (all && top > 0.09) for (let k = 0; k < 3; k++) hit.add(at(i + k)); } if (!hit.size) continue;
        const list = [...hit], y = list.map(j => a.getY(j)); for (const j of list) a.setY(j, -9); a.needsUpdate = true; N.cut.push(() => { list.forEach((j, i) => a.setY(j, y[i])); a.needsUpdate = true; }); }
}
/** What stands about, from the start or from the middle. */
function things(at) {
    const early = !at || at === "spot"; if (early) { thing(KIT.chair(), DR.chair[0], DR.chair[1], Math.PI + 0.3); N.win = who("window3", () => FOLK.neighbor(2)); N.win.obj.position.set(...WIN[0]); N.win.obj.rotation.y = WIN[1]; }
    N.man = who("spot"); stand(N.man, DR.man[0], DR.man[1], -Q90 + 0.5); arms(N.man, "stand");
    const w = KIT.wall(3.3); thing(w, -210.3, 15.35, Q90, 0); N.wash = [[-205.6, 15.4, "#f4f1ea", "#dfe9ef"], [-201.4, 14.2, "#f0d9dc", "#f4f1ea"], [-197.4, 12.6, "#f4f1ea", "#e6e0c9"]].map(([x, z, a, b], i) => { const q = KIT.washing(5.4, [[-2.45, -0.72, a], [-0.62, 1.05, b], [1.2, 2.5, a]]); thing(q.g, x, z, Q90 + 0.12 * (i - 1), 0); return q; });
    N.lot = lot(); if (N.lot) { N.last = lastPuddle(N.lot); const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#b5352b"; x.fillRect(0, 0, 256, 128); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "900 96px Arial, sans-serif"; x.fillText("FULL", 128, 98); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(0, 1.75, -0.03); m.rotation.y = Math.PI; g.add(m, P.box(1.56, 0.81, 0.04, "#8f2a22", 0, 1.75, 0), P.cyl(0.035, 0.035, 1.5, "#8d8a84", 0, 0.75, 0.02, 8)); thing(g, -172.4, 86.6, 0); }
    N.truck = KIT.truck(); N.truck.g.visible = false; root().add(N.truck.g); N.truck.v = 0; N.truck.s = 0;
}
/** In the window of the house by the driveway: where she stands, which way she looks. */
const WIN = [[-138.9, 1.05, 58.9], Math.PI];
const stand = (f, x, z, h, y = G) => { f.obj.position.set(x, y, z); f.obj.rotation.set(0, h, 0); f.obj.visible = true; };
/** Both arms straight out: that's what a parking spot looks like when somebody is in it. */
function arms(f, how) { pose(f, how, "stand"); }

/** Each scene out of nothing. */
const SET = {
    spot() { N.phase = "look"; put(...DR.from, 0, 5.4); },
    gold() { gap(); put(DR.spot[0], DR.spot[1], -Q90); go("in", "fits"); },
    sheets() { gap(); put(DR.spot[0], DR.spot[1], -Q90); feet(-213.4, 14.9, 1.4); row2(6); N.picked = 15; },
    chase() { gap(); put(DR.spot[0], DR.spot[1], -Q90); feet(-172.6, 12.2, 0.35); truckOn([[...DR.hole], [-166.7, 40], [-166.7, 70], [-166.75, 120], DR.stop], 9); cue("drive.truck", () => { }); N.truck.leaving = N.truck.hit = true; N.said.add("hole").add("there"); dropped(); back(); },
    getz() { put(DR.car[0], DR.car[1], 0); stopped(); go("film", "wide"); },
    minutes() { put(DR.car[0], DR.car[1], 0); stopped(); stand(N.getz, -168.7, 219.6, -0.4 + Math.PI); for (const i of [1, 2, 3]) aboard(i); rides(); clockOn(); },
};
/** The last car has left; the gap is there. */
function gap() { const r = N.rows.last; r.off = true; N.rows.under(r, N.rows.cars.indexOf(r)); for (const q of N.rows.solid[N.rows.cars.indexOf(r)]) q.off = true; N.spot = { x: DR.spot[0], z: DR.spot[1], h: -Q90, main: true, in: true }; }

// ── every frame ──
export const at = (o = {}) => K.at(o);
/** Where she is while she's out of the car, in the town's metres (null: at the wheel). bench.near wants to know. */
export const onfoot = () => (N && N.walk ? { x: N.walk.x, z: N.walk.z } : null);
function tick(dt, T) {
    if (N.setup) N.setup(); const c = ctx.car, p = K.at({}), says_ = talk.speaking(), L = N.L; N.t += dt; N.at += dt; for (const q of [...N.later]) if ((q.t -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q.fn(); if (!N) return; }
    if (Math.abs(N.to - N.clock) > 1e-4) { const v = N.laid ? 0.0045 : 0.0025;          // (it gets late, but nobody sees it getting late)
        N.clock += cl(N.to - N.clock, -v * dt, v * dt); ctx.atmos.debug.time(N.clock); }
    const me = N.walk ? { x: N.walk.x, z: N.walk.z, v: N.walk.v } : { x: p.x, z: p.z, v: c.speed };
    if (N.walk && N.by && !N.truck.off && N.idle > 1 && N.truck.g.visible) { const g = N.truck.g.position, d = Math.hypot(g.x - me.x, g.z - me.z); if (d < 34) N.walk.cy += wrap(Math.atan2(g.x - me.x, g.z - me.z) - N.walk.cy) * tau(dt, 2.2); }          // (nobody's hand on the picture: it looks where the noise is)
    if (N.walk && N.look_ != null) N.walk.cy += wrap(N.look_ - N.walk.cy) * tau(dt, 3);
    if (N.walk) N.walk.tick(dt, { mine: N.phase === "foot" && !N.hold, talk: says_ === "lulu" }); else { L.steer = N.rail_ ? N.rail_.st || 0 : c.steerVal || 0; L.update(dt, { sit: true, talk: says_ === "lulu", wind: c.speed * 0.4 }); }
    comes(dt, p); if (PHASE[N.phase]) PHASE[N.phase](dt, p, me); if (!N) return; N.rows.tick(dt, me); truck(dt, me); coins(dt, me); people(dt, says_, me); bus(dt, p); if (N.co) N.co.tick(dt); else N.T.spot.her.update(dt, {}); cake(dt); prompts(p);
    T.ears.update({ t: T.t, v: c.speed, row: cl(1 - Math.abs(p.x + 240) / 30), still: N.walk || N.film ? 1 : 0, ...hears() });
}
function people(dt, s, me) {
    const m = N.man; if (m) { const w = walks(m, dt); m.look(Math.hypot(m.obj.position.x - me.x, m.obj.position.z - me.z) < 16 ? N.walk ? face(N.L) : ctx.car.obj : null); m.update(dt, { walk: w, talk: s === "man" }); }
    if (N.win) { N.win.look(Math.abs(me.x - DR.gate[0]) < 22 ? ctx.car.obj : null); N.win.update(dt, { talk: s === "driveway" }); }
    if (N.getz) { N.getz.update(dt, { walk: walks(N.getz, dt), talk: s === "getz" }); } if (N.acc) { const a = N.acc, k = tempo(); if (a.on) { N.beat = (N.beat || 0) + dt * k / TUNE.BEAT; plays(); a.f.squeeze = 0.5 + 0.5 * Math.sin(N.beat * Math.PI / 2); } a.f.update(dt, a.on ? { sit: true, talk: s === "accordion" } : { walk: walks(a.f, dt) }); }
    if (N.cooks) for (const f of N.cooks) f.update(dt, { walk: walks(f, dt), talk: s === "cook" && f === N.cooks[0] });
    N.wash.forEach(q => { const o = q.g, dx = me.x - o.position.x, dz = me.z - o.position.z; if (Math.hypot(dx, dz) > 14 && N.t % 0.2 > dt * 1.5) return; const c = Math.cos(o.rotation.y), k = Math.sin(o.rotation.y), hit = q.tick(dt, { x: dx * c - dz * k, z: dx * k + dz * c, v: me.v }); if (hit) cue("drive.sheets", () => { }); if (hit || N.walk && me.x > -209.6 && me.x < -196 && Math.abs(me.z - 14.5) < 6) once("sheets", () => talk.aside("notsheets")); });          // (she sees her coming over the wall)
}
/** One step along a way. → metres a second */
function walks(f, dt) { const g = f.go; if (!g) return 0; const o = f.obj, w = g.way[0], dx = w[0] - o.position.x, dz = w[1] - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, g.v * dt); if (d > 1e-3) { o.position.x += dx / d * s; o.position.z += dz / d * s; o.rotation.y += wrap(Math.atan2(dx, dz) - o.rotation.y) * tau(dt, 9); } if (d < 0.07) g.way.shift(); if (!g.way.length) { f.go = null; if (g.face != null) o.rotation.y = g.face; g.res(); } return g.v; }
const goes = (f, way, v = 1.4, face_ = null) => new Promise(res => { f.go = { way, v, face: face_, res }; });
function prompts(p) {
    let v = null; if (!ctx.paused && N.ask) v = N.ask; if (v) { _v.set(wx(v[0], v[2]), v[1], wz(v[0], v[2])); promptAt(glyph("interact"), _v, ctx.camera, 0); N.asked = true; } else if (N.asked) { N.asked = false; H.prompt(""); }
}
const pressed = () => { if (!(input.pressed.interact || input.pressed.confirm)) return false; input.pressed.interact = false; return true; };
addTouchButton({ id: "smDrive", emoji: "✋", label: " ", action: "interact", visible: () => !!(N && N.ask) });

const PHASE = {
    // 3.2: what's in the gaps
    look(dt, p) {
        N.to = Math.max(N.to, lerp(DR.sky.spot, DR.sky.gold, cl(N.t / 60)));
        const near = (q, d) => Math.hypot(p.x - q[0], p.z - q[1]) < d; if (N.t > 1.5 && (N.t > 11 || N.ww && N.ww.turned && talk.idle())) once("spot", () => says("spotspot"));          // (the corner first: that one can't wait)
        N.astray = N.astray || 0; { const R = (N.lines = N.lines || {}).look || (N.lines.look = new Rail(LOOP)); N.astray = R.near(p.x, p.z).d > 9 ? N.astray + dt : 0; if (N.astray > DR.astray && N.t > DR.early && !N.spot) N.next = Math.min(N.next || 1e9, N.t); }          // (no street is the wrong one to look for a spot in: wherever she has got to, somebody ahead of her puts his lights on and goes. But not before she would have come to the last one by the words: getting lost is no shortcut)
        if (near(DR.chair, 17)) once("chair", () => { N.no = (N.no || 0) + 1; says("achair"); }); if (near(DR.man, 34)) once("man", () => { N.no = (N.no || 0) + 1; says("brotherinlaw", "whencoming", "sunday", ...(N.w ? ["hascar"] : [])); }); if (near(DR.gate, 19) && (N.no || 0) < 2) once("gate", () => { N.no = (N.no || 0) + 1; says("mydriveway", "justlooking"); });          // (two are funny; the third would be one too many)
        const S = N.spot, l = N.rows.last; if ((!S || !S.main && Math.hypot(S.x - p.x, S.z - p.z) > 25) && Math.abs(p.z - DR.spot[1]) < 7 && p.x - l.x > 0 && p.x - l.x < DR.leaves && Math.sin(p.h) < 0) { if (l.off) N.spot = { x: l.x, z: l.z, h: l.h, main: true, o: null, free: true }; else leaves(l, true); } else if ((!S || S.free && !S.main_near) && !N.self && N.t > (N.next || DR.again) + (!l.off && Math.abs(p.z - DR.spot[1]) < 7 && p.x > l.x && p.x < -70 && Math.sin(p.h) < -0.7 ? 20 : 0)) {          // (already on the last stretch, behind somebody slow: then it's worth waiting for that one. And not while the car drives by itself: it went past the one that left, and because a spot was open somewhere behind it the last car never left, and it went round and round at the end of its way for good. If the last one has long gone, its spot is still there: whoever had missed it, and then another one, went round for good, too)
            const c = N.rows.ahead(p); if (c) leaves(c, c === l); }
        // a kerb that's really free is free: slow down beside it, and it can be had
        const T_ = N.T, v = ctx.car.speed; if (!N.spot || !N.spot.main) { const k = v < 6.5 && Math.hypot(p.x - PK.bench[0], p.z - PK.bench[1]) > 45 ? N.rows.free(p, T_.town, [DR.chair, DR.man, DR.gate]) : null; if (k && !(N.spot && N.spot.ready)) { N.ask = [k.x, 0.5, k.z]; N.still = v < 0.9 ? (N.still || 0) + dt : 0; if (pressed() || N.steerTo > 0.25 && v < 4.5 || N.still > 0.25 || ctx.car.vF < -0.3) { N.spot = { ...k, main: false, o: null, free: true }; return park(p); } return; } N.still = 0; if (!N.spot) N.ask = null; }
        const s = N.spot; if (!s) return; if (!s.free && s.o.t > s.o.wait + 1.7) s.free = true; const f = (s.x - p.x) * Math.sin(s.h) + (s.z - p.z) * Math.cos(s.h), r = -(s.x - p.x) * Math.cos(s.h) + (s.z - p.z) * Math.sin(s.h), same = Math.cos(p.h - s.h); if (s.free && f < -45) N.next = Math.min(N.next || 1e9, N.t + 6);
        s.ready = s.free && same > 0.6 && f > -9 && f < 12.5 && r > -1.5 && r < 6; N.ask = s.ready ? [s.x, 0.5, s.z] : null; if (s.ready && (pressed() || N.steerTo > 0.3 || ctx.car.speed < 1.1 && N.at > 1 || N.self || N.rest > 0.5 && f < 8)) park(p);
    },
    park(dt) { const c = ctx.car; if (N.rs >= N.rail_.len - 0.02) { N.spot.in = true; N.rail_ = null; c.vx = c.vz = 0; c.jolt && c.jolt(0, 0.35); rumble(0.2, 0.35, 160); cue("drive.fits", () => { }); go("in", N.spot.main ? "fits" : null); } },
    // 3.3, 3.4: on foot. The car is where she left it
    foot(dt, p, me) {
        if (N.hold) return; if (N.walk.x > -213 && !N.by) once("there", () => stands());
        const w = N.walk, d = doorAt(), near = Math.hypot(w.x - d[0], w.z - d[1]) < 1.9; N.ask = near && w.moved > 1.2 ? [d[0], 0.9, d[1]] : null; if (N.ask && (pressed() || N.want && w.v > 0)) return inside(); if (w.v || w.still < 0.1) N.idle = 0; else N.idle += dt;
        if (w.hop < 0 && Math.abs(w.x + 210.3) < 0.75 && Math.abs(w.z - 15.35) < 1.8 && Math.abs(Math.sin(w.h)) > 0.4 && w.v > 1) w.hop = 0;
        if (N.first && me.x < -212 && N.idle > 20 || N.first && (N.idle > 26 || N.walked.tick(dt, Math.hypot(w.x - DR.hole[0], w.z - DR.hole[1])) > HEAD.patience)) once("by", () => by()); if (w.x > -183 && w.x < -158 && w.z > -46 && w.z < 42 && !N.by && (!talk.speaking() || w.x > -172.5)) once("hole", () => { stands(); shows(); });
        if (N.truck.leaving) lost(dt, me); { const d = Math.hypot(w.x - DR.stop[0], w.z - DR.stop[1]); if (N.truck.off && (d < 5.5 || d < 13 && w.v < 0.5)) N.caught = true; }          // (past him is past him)
    },
    out(dt, p) { if (N.rs >= N.rail_.len - 0.02) { N.rail_ = null; go("after"); } },
    after(dt, p, me) { lost(dt, me); const t = N.truck; if (!t.hit && !N.by && (p.x > -188 || N.at > 8)) once("hole", () => { stands(); shows(); });          // (into the car without having been there)
        { const f = DR.stop[1] - p.z, r = Math.abs(p.x - DR.stop[0]); if (t.off && f > -6 && f < 24 && r < 7 && (me.v < 3 || r < 2.6 && f < 20)) N.caught = true; } },
    halt() { if (N.rs >= N.rail_.len - 0.02) { N.rail_ = null; ctx.car.vx = ctx.car.vz = 0; N.phase = "film"; } },
    // 3.6
    cake(dt, p) {
        N.to = lerp(DR.sky.minutes, DR.sky.late, cl((DR.timer - N.clock_) / 100)); const south = Math.abs(p.x + 247.5) < 7 && Math.cos(p.h) < -0.3; if (N.co) { const m = Math.abs(p.x + 245) < 10; N.co.hail(m && south && p.z > 86 && p.z < 132 ? 2 : m && p.z > 70 && p.z < 232 ? 1 : 0); }          // (she sees her coming; whoever looks to the right sees her)
        if (south && p.z < 116 && p.z > 88) N.by_ = true; if (N.by_ && p.z < 88) once("passed", () => { if (!facts().crossed) facts().crossed = "quiet"; }); if (p.x > 97 && p.x < 124 && Math.abs(p.z + 55) < 7) arrive(p);
    },
};
/** Nobody comes: the man with the four hundred guests goes and looks for a car himself. */
function lost(dt, me) {
    N.lostT = (N.lostT || 0) + dt; const q = N.asks; if (q) { const o = q.g.obj.position, d = Math.hypot(o.x - me.x, o.z - me.z), y = d < 7.5 && q.said; q.still = me.v < 0.5 && d < 9 ? q.still + dt : 0; if (!N.ask || N.ask === q.ask) N.ask = q.ask = y ? [o.x, 1.35, o.z] : null; if (q.said && (q.still > 0.5 || N.lets || y && N.ask === q.ask && pressed())) { q.ask = N.ask = null; N.asks = null; return void rideWith(q); } if (d > 17 && q.there) { N.asks = null; if (N.ask === q.ask) N.ask = null; free(q.g); if (N.fetch === q.g) N.fetch = null; if (q.old) q.old.obj.visible = true; N.getz = q.old; N.lets = (N.lets || 0) + 1; N.lostT = 75; if (N.strays) N.strays.lost = HEAD.patience - 10; } return; }          // (she runs on: then he lets her; the next time he doesn't)
    const w = N.walk && (N.strays = N.strays || new Headway()), astray = !!w && w.tick(dt, Math.hypot(me.x - DR.stop[0], me.z - DR.stop[1])) > HEAD.patience;          // (she runs, and not after the truck)
    const home = N.walk && me.x < -226 && me.z > 38 && me.z < 135; if (!N.caught && !N.took && (N.idle > 14 || (N.lostT > 95 || astray) && !home && (N.walk || me.v < 4))) fetches(me);          // (not on the way up to the bench)
}

// ── back to her ──
/** NOTHING HERE EVER SAYS THAT SHE'S WAITING; BUT SHE ALWAYS ANSWERS. Whoever is at the wheel and stops anywhere near the bench, on either side of the avenue, or honks there and slows down, or backs up to it, is there. (Not: whoever has to stop for the bus; whoever drives by; and nobody's hands.) */
export const beside = () => !!N && !!N.beside;
const BY = { across: 14, before: 26, past: 18, slow: 4.5, sec: 3.5 };
function comes(dt, p) {
    N.beside = false; if (N.w || N.walk || N.rail_ || !["look", "after", "cake"].includes(N.phase)) return; const c = ctx.car, dz = p.z - PK.bench[1], b = N.bus; if (Math.hypot(p.x - PK.bench[0], dz) > 42) N.been = true;
    N.backs = c.vF < -0.4 ? (N.backs || 0) + dt : 0; if (Math.abs(p.x + 243) > BY.across || dz > BY.before || dz < -BY.past || N.self || !(N.been || N.phase === "cake") && Math.abs(dz) > 9) return;
    if (b && !b.away && p.z - b.g.position.z > 0 && p.z - b.g.position.z < 15 && !N.backs) return; const called = N.honked != null && N.t - N.honked < BY.sec;
    N.beside = c.speed < 1.2 || called && c.speed < BY.slow || N.backs > 0.5 && Math.abs(dz) < 9;
}

// ── the wheel ──
function controls(ctl, dt) {
    const c = ctx.car, p = K.at({}); if (!N) return true; ctl.boost = false; if (N.rail_) { const R = N.rail_, left = R.len - N.rs, push = Math.max(ctl.throttle, ctl.brake), V = N.rv ? N.rv(push) : 4; N.rspd = lerp(N.rspd ?? c.speed, Math.min(V, 0.5 + left * 1.5), tau(dt, 4)); N.rs = carOn(R, N.rs, N.rspd, ctl, dt); return true; }
    if (N.hold || !["look", "after", "cake"].includes(N.phase)) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); { const k = N.dim ? Math.exp(-dt * 6) : 0; c.vx *= k; c.vz *= k; } return true; }
    N.steerTo = ctl.steer; const mine = ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1; if (mine) { N.idle = 0; N.self = false; N.hand = null; } else N.idle += dt;
    if (N.phase !== "after") { const w = N.ww && N.ww.for === N.phase ? N.ww : (N.ww = leads(N.phase)); N.self = w.tick(ctl, dt); w.shows(N.w && N.W.mirel); }
    const top = N.phase === "look" ? DR.top.look : N.phase === "after" ? DR.top.after : DR.top.cake; if (N.self) { drives(ctl, p, dt); behind(ctl, p); return true; } keeps(ctl, p, dt); behind(ctl, p); if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1.5) ctl.brake = Math.max(ctl.brake, 0.3); } return true;
}
/** Who says the way (wayword.js). For a spot it goes round the block: Mirel says so, or Lulu to herself. With the cake: down the Parkway, as Getz said, and the last corner at the hall; whoever is on some other street already goes straight there. */
function leads(phase) {
    const cake = phase === "cake", spot = new Homeward("Avenue L", -214), down = new Homeward("Ocean Pkwy", 60), hall = new Homeward("Avenue M", 112); let on = down;
    const w = new Wayword({ home: () => { if (!cake) return spot; if (on === down) { const p = K.at({}); if (Math.abs(p.x + 250) < 20 && p.z < 205 || p.x > -120 || p.z < 40) { on = hall; on.off(); } } return on; }, who: () => (N.w ? "mirel" : cake ? "accordion" : "lulu"), first: cake ? DR.net : DR.idle, firstly: !cake && N.w ? { left: "leftonce" } : {} }); w.for = phase; return w;
}
/** The gas is hers, and the wheel is at rest: the car keeps to the street and takes the corners (as in chapter 2). While one looks for a spot that's round the block; after it, behind the truck; with the cake, down the Parkway. The moment she steers, she steers, and it begins again from where she is. */
const LINES = { look: [() => LOOP, "Avenue L", -214], after: [() => AFTER, "E 8th St", 200], cake: [() => AWAY, "Avenue M", 112] }, AFTER = [[-226, 46.75], [-180, 46.75], [-171.5, 48], [-167.6, 53], [-166.75, 62], [-166.75, 217]];
function keeps(ctl, p, dt) {
    const c = ctx.car; if (Math.abs(ctl.steer) > 0.1) { N.rest = 0; N.guide = null; if (N.ww) { N.ww.k = 0; N.ww.lane = null; } return; } N.rest = (N.rest || 0) + dt; if (N.rest < 0.3 || ctl.brake > 0.05 || c.vF < -0.3 || c.speed < 0.3 && ctl.throttle < 0.05) return; if (ctl.throttle > 0.05 && inTheWay(N, ctl, dt)) return;
    if (N.phase !== "after" && N.ww.touched && !N.ww.led) { N.ww.rest = 1; N.ww.assist(ctl, dt); } else holds(ctl, p, dt);          // (she has had the wheel in her hand: then the corners are hers)
    const s = N.spot;
    // (a bus across both lanes: with her foot on the gas she stands behind it, too; it wants to be honked at)
    const b = N.phase === "cake" && N.bus && !N.bus.away ? N.bus.g.position : null; if (b && Math.abs(p.x - b.x) < 8 && Math.cos(p.h) < -0.5 && p.z > b.z + 4 && p.z < b.z + 60) { slower(ctl, Math.sqrt(5 * Math.max(0, p.z - b.z - 12))); if (p.z < b.z + 12.5) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, c.speed > 0.5 ? 0.7 : 0); ctl.hold = c.speed < 0.5; } }
    // (somebody pulls out just ahead: she waits for that, as one does)
    if (N.phase === "look" && s && !s.in && s.o) { const f = (s.x - p.x) * Math.sin(s.h) + (s.z - p.z) * Math.cos(s.h); if (f > 0 && f < 40 && Math.cos(p.h - s.h) > 0.6) slower(ctl, 2.2 + Math.sqrt(4.4 * Math.max(0, f - 9))); }
}
/** The whole way, corners and all. */
function holds(ctl, p, dt) {
    const c = ctx.car;
    let g = N.guide; const [line, street_, along_] = LINES[N.phase]; if (!g || g.phase !== N.phase || !g.rail && (g.t += dt) > 1) { const R = (N.lines = N.lines || {})[N.phase] || (N.lines[N.phase] = new Rail(line())), n = R.near(p.x, p.z), on_ = n.d < 7 && n.s < R.len - 4 && Math.cos(R.at(n.s, _n).h - p.h) > 0.4; g = N.guide = { phase: N.phase, rail: on_ ? R : null, s: n.s, t: 0, home: g && g.phase === N.phase && g.home || new Homeward(street_, along_) }; }
    if (!g.rail) g.home.steer(ctl, dt); else {
        const gas = ctl.throttle, R = g.rail; hands(ctl, g, p, 99); ctl.steer *= cl((N.rest - 0.3) / 0.7); ctl.throttle = gas; ctl.brake = 0; const q = R.at(g.s, _n); if (Math.hypot(q.x - p.x, q.z - p.z) > 7 || g.s > R.len - 4) { N.guide = null; return; }
        bends(ctl, R, g.s, q.h);
    }
}
/** (or it trails somebody who stops at every corner, for a minute and a half) Whoever drives ahead of her hurries a little and turns off at the next corner. Only whom she can't see is taken off the road: out of the picture, or behind the houses. */
function makesRoom() {
    const me = ctx.car, fx = Math.sin(me.h), fz = Math.cos(me.h), eye = ctx.camera.position, look = ctx.camera.getWorldDirection(_look); for (const o of ctx.traffic ? [...ctx.traffic.cars] : []) {
        const T = o.data && o.data.town; if (!T || T.own || T.hazard || T.mode === "turn") continue; const dx = o.x - me.pos.x, dz = o.z - me.pos.z, f = dx * fx + dz * fz, d = Math.hypot(dx, dz); if (d > DR.clear) continue;
        if (f > 0 && Math.abs(dx * fz - dz * fx) < 6 && Math.cos(o.h - me.h) > 0.7) { T.cruise = Math.max(T.cruise, 13); T.roll = true; if (T.node && (!T.pick || T.pick.node !== T.node || T.pick.m && T.pick.m.street === T.street)) { const m = movesFrom(T.node).find(m => m.node && m.street !== T.street && !blocked(m.street, m.dir, T.node)); if (m) T.pick = { node: T.node, m }; } }
        const ex = o.x - eye.x, ez = o.z - eye.z; if (d > 30 && ((ex * look.x + ez * look.z) < 0.3 * Math.hypot(ex, ez) * Math.hypot(look.x, look.z) || ctx.town.blocksSight(eye.x, eye.z, o.x, o.z))) ctx.traffic.remove(o);
    }
}
/** Before a corner it slows down in time. */
function bends(ctl, R, s, h) { for (let d = 1; d < 22; d += 2) if (Math.abs(wrap(R.at(s + d + 5, _n).h - R.at(s + d, _n).h)) > 0.35 || d < 3 && Math.abs(wrap(R.at(s + 4, _n).h - h)) > 0.35) { slower(ctl, Math.sqrt(29 + 5 * d)); break; } }
/** The bus takes its time over the turn: whoever is behind it, with or without a foot on the gas, stays behind it. */
function behind(ctl, p) { const b = N.phase === "cake" && N.bus; if (!b || !b.away) return; const g = b.g.position, d = p.z - g.z; if (d > 0 && d < 50 && Math.cos(p.h) < -0.5 && Math.abs(p.x - g.x) < (b.s < 16 ? 7 : 2.7)) { slower(ctl, b.v + (d > 12 ? Math.sqrt(4 * (d - 12)) : (d - 12) * 0.8)); if (b.v < 0.5 && d < 12.5) ctl.throttle = 0; } }
function slower(ctl, v) { const k = ctx.car.vF - v; if (k > -0.4) ctl.throttle *= cl((0.4 - k) / 0.8); if (k > 0.4) ctl.brake = Math.max(ctl.brake, cl(k * 0.25, 0, 0.6)); }
/** Nobody's hands: she drives round the block, and later the cake to where it belongs, gently. */
function drives(ctl, p, dt) {
    const l = N.phase === "look", late = l && N.t > DR.late; if (!N.hand) {
        const R = new Rail(l ? LOOP : AWAY), n = R.near(p.x, p.z), on_ = n.d < 9 && (!l || n.s < R.len - 10 && Math.cos(R.at(n.s, _n).h - p.h) > 0.3); N.hand = { rail: on_ ? R : null, s: n.s, end: 0 };
        // (round the block it only goes one way, or at the last spot the car stands there facing the wrong way: whoever comes from the Parkway goes up to Avenue K first)
        if (!on_) { const to = !l ? "Avenue M" : p.x < -140 ? "Avenue K" : "Avenue L"; if (!N.home || N.home.to !== to) { N.home = new Homeward(to, !l ? 112 : to === "Avenue K" ? -140 : -214); N.home.to = to; } }
    } else if (l && N.hand.rail && N.hand.s > N.hand.rail.len - 4 && (N.hand.end += dt) > 4) { N.hand = null; return; }          // (at the end, and no spot: once more round)
    if (!l) makesRoom();
    if (inTheWay(N, ctl, dt)) return;
    if (!N.hand.rail) { N.home.drive(ctl, dt, late ? 9 : 7); if (N.t % 1 < dt) N.hand = null; return; } const b = N.bus && !N.bus.away && Math.abs(p.x + 247) < 8 && p.z > N.bus.g.position.z; if (b && p.z - N.bus.g.position.z < 13) return void Object.assign(ctl, { throttle: 0, brake: 0.7, hold: ctx.car.speed < 0.5, steer: 0 }); hands(ctl, N.hand, p, l ? (late ? 11 : 8.6) : DR.alone); if (late || !l) bends(ctl, N.hand.rail, N.hand.s, N.hand.rail.at(N.hand.s, _n).h);
}

// ── 3.2: it fits ──
function leaves(c, main) { const o = N.rows.leave(c, 3.0, main ? [[c.x - 24, 43.25], [c.x - 50, 43.1], [c.x - 80, 43]] : null); N.spot = { x: c.x, z: c.z, h: c.h, main, o, free: false }; N.next = N.t + 45; cue("drive.lights", () => { }); once("leaving", () => says("youleaving")); }          // (once: the second time its lamps say it)
/** Wherever she turns in from and whatever she does with the wheel: one sweep, and it stands there. The gas and the brake only say how fast. */
function park(p) {
    const s = N.spot, fx = Math.sin(s.h), fz = Math.cos(s.h), lx = fz, lz = -fx, q = (f, l) => [s.x + fx * f + lx * l, s.z + fz * f + lz * l], f = (p.x - s.x) * fx + (p.z - s.z) * fz; let R; if (s.main && f < -4.2) R = [[p.x, p.z], q(Math.max(f * 0.55, -5.2), 2.2), q(-1.9, 0.45), q(0.35, 0)]; else R = [[p.x, p.z], ...(f < 2.5 ? [q((f + 5.7) / 2, 2.75)] : []), [...q(5.9, 2.6), 1], q(3.0, 1.75), q(1.2, 0.35), q(0, 0)];
    N.rail_ = new Rail(R, p.h, s.h); N.rs = 0; N.rspd = Math.max(2, ctx.car.speed); N.rv = k => 2.4 + 2.6 * k; N.ask = null; N.phase = "park"; N.at = 0; H.prompt("");
}

// ── 3.3: gold ──
const doorAt = () => { const p = K.at({}), l = [Math.cos(p.h), -Math.sin(p.h)]; return [p.x + l[0] * 1.55 - Math.sin(p.h) * 0.1, p.z + l[1] * 1.55 - Math.cos(p.h) * 0.1]; };
function cardoor(open) { const D = ctx.carDoors, o = ctx.car.obj; if (!(D && D.has(o, 1) && D.swing(o, 1, open ? 1 : 0, open ? 0.35 : 0.3))) A.sfxCarDoor(open ? "open" : "shut"); }
function feet(x, z, h) { const L = N.L; if (L.seat) L.leave(); L.steer = 0; L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; root().add(L.obj); P.foot(L.obj); L.pose("stand", 0); L.look(null); if (N.walk) N.walk.dispose(); N.walked = new Headway(); N.walk = new Walker(L, N.T.town, [x, z, h], { skip: inGar, more: (x_, z_, fn) => { N.rows.near_(x_, z_, fn); const p = K.at({}); for (const k of [1.4, 0, -1.4]) fn(p.x + Math.sin(p.h) * k, p.z + Math.cos(p.h) * k, 0.9); if (N.truck.g.visible) { const t = N.truck.g; for (const k of [1.8, 0, -1.8]) fn(t.position.x + Math.sin(t.rotation.y) * k, t.position.z + Math.cos(t.rotation.y) * k, 1.1); } } }); go("foot"); }
function out() { const d = doorAt(), p = K.at({}); cardoor(true); after(0.9, () => cardoor(false)); feet(d[0], d[1], p.h); const w = N.walk; w.cy = p.h; if (N.spot && N.spot.main) { N.phase = "walks"; w.way = { pts: [[d[0] - 2.4, d[1] - 0.2], [-227.0, 38.9]], v: 2.0, then: () => { if (N && N.phase === "walks") { N.phase = "foot"; w.h = w.cy = Math.PI; } } }; } }
const row2 = (from = 0) => N.coins.put(ROW2.slice(from).map(([x, z], i) => ({ x, z, n: 8 + from + i, wait: i * 0.05 })), 0.55);
/** Getz's truck, for the ears: how far away, on which side of the picture (−1…1), how fast. */
function hears() { const t = N.truck; if (!t || !t.g.visible || t.off) return null; t.g.getWorldPosition(_v); const d = _v.distanceTo(ctx.camera.position), e = ctx.camera.matrixWorld.elements; return { truck: d, truckPan: cl(((_v.x - e[12]) * e[0] + (_v.z - e[14]) * e[2]) / Math.max(4, d), -1, 1), truckV: t.v }; }
/** One coin; and when she has it, the others are there. */
function first() { const s = N.spot, p = K.at({}), q = s && s.main ? [-228.4, 35.3] : [p.x - Math.cos(p.h) * 2.7 + Math.sin(p.h) * 3, p.z + Math.sin(p.h) * 2.7 + Math.cos(p.h) * 3]; N.first = true; N.pling = q; N.coins.fall(q[0], q[1], -1, [0, 0], 0.55); cue("drive.coin", () => A.sfxCoin(0), 0, note(0)); if (!s || !s.main) after(7, () => once("by", () => by())); }
function coins(dt, me) {
    for (const c of N.coins.tick(dt, me, N.walk ? 1.05 : 2.6)) { N.picked++; rumble(0, 0.2, 34); cue("drive.coin", () => tone(note(c.n)), Math.max(0, c.n), note(c.n)); if (c.n === -1 && N.spot && N.spot.main) { N.coins.put(ROW1.map(([x, z], i) => ({ x, z, n: i, wait: 0.1 + i * 0.07 })), 0.55); row2(); } }
}
/** Until the sound is there: a small bell on the right note. */
function tone(m, len = 0.35, vol = 0.05) { try { const ac = A.sharedAudio(); if (!ac || ac.state !== "running") return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "triangle"; o.frequency.value = TUNE.hz(m + 12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g).connect(A.sharedOut() || ac.destination); o.start(t); o.stop(t + len); } catch (e) { /* no sound, then */ } }

// ── Getz's truck ──
function truckOn(pts, v0 = 0) { const t = N.truck; t.rail = new Rail(pts); t.s = 0; t.v = v0; t.g.visible = true; t.off = false; t.waits = false; const q = t.rail.at(0, {}); t.g.position.set(q.x, 0, q.z); t.g.rotation.y = q.h; }
/** Double-parked on East 8th, the motor running: from the yards one sees him stand there. */
function stands() { const t = N.truck; if (t.waits) return; truckOn([[-166.7, -13], [-166.7, 0], DR.hole, [-166.7, 40], [-166.7, 70], [-166.75, 120], DR.stop]); t.s = DR.waits + 13; t.hole = DR.hole[1] + 13; t.waits = true; t.g.position.z = DR.waits; t.door = 0.05; }
/** WHERE THE COINS COME FROM. Nothing else happens meanwhile: from behind, so close that nobody can miss it, he pulls out, through the hole, the door flies open, eight of them jump out, and he drives on. */
function shows() {
    const t = N.truck, q = t.rail.at(t.hole, {}), fx = Math.sin(q.h), fz = Math.cos(q.h), side = t.passes ? -2.6 : 0, at = (f, l, y) => { if (l > 0.5) l += side; return [q.x + fx * f - fz * l, y, q.z + fz * f + fx * l]; };          // (he comes past her: there the cars stand on his right, and we stand in the middle of the road)
    t.show = 0; t.waits = false; talk.drop("notsheets"); talk.quiet(true);          // (nothing else now, not even a word)
    if (!t.passes) cue("drive.truck", () => { });
    N.shots = { ...SHOTS, hole: { t: [at(-14.5, 0.9, 2.0), at(-3, -0.1, 1.45), 42], w: [at(-13.2, 0.6, 1.9), at(-3, 0, 1.25), 34], to: { t: [at(-9.5, 1.3, 1.9), at(3.5, -0.1, 1.2), 44], w: [at(-9.5, 1.5, 1.8), at(3.5, 0, 1.1), 33] }, sec: 3.8 } };
    N.hold = true; film("hole"); const w = N.walk; if (w && !N.by && w.x < -173.5 && Math.abs(w.z - 10) < 7) w.way = { pts: [[-172.6, Math.max(9.5, Math.min(12, w.z))]], v: 3.4, then: () => { w.h = 0.5; } }; if (w) w.L.look(t.g);
}
/** HE DRIVES OFF, and that's how one learns where to: up East 8th, past the parking lot. From across the street, so close that he fills the picture; then he's out of it, and what he has driven past is left: the last puddle before the doorstep, and in it the green door (lastpuddle.js). Lulu is heard meanwhile: "Hey! Your door!" */
const PAST = { sec: 2.7, from: 92.5 };
function past() {
    const t = N.truck; t.past = t.s; t.s = t.rail.len - (DR.stop[1] - PAST.from); t.v = 8.5; N.last.seen = true; talk.quiet(false); film("past");
}
/** Over: she has seen it. */
function shown() { const t = N.truck, w = N.walk; if (t.past != null) { t.s = t.past + 8 * PAST.sec; const q = t.rail.at(t.s, {}); t.g.position.set(q.x, 0, q.z); t.g.rotation.y = q.h; } t.show = null; t.leaving = true; N.hold = false; talk.quiet(false); film(null); back(); if (w) { const g = t.g.position; w.way = null; w.L.look(null); if (!N.by && w.x < -170 && w.x > -184 && Math.abs(w.z - 10) < 7) { w.x = -170.2; w.z = 10.4; }          // (a step out onto the street, between two parked cars: from there one sees him drive off)
    w.h = w.cy = Math.atan2(g.x - w.x, g.z - w.z); w.fresh = true; w.own = 1.2; }
    else { const z = Math.max(DR.stop[1] - (t.rail.len - t.s), Math.max(46, K.at({}).z) + DR.gap); t.s = t.rail.len - (DR.stop[1] - z); N.seen = true; } }          // (she's in the car already: he's in front of her when we see her again)
/** How fast he drives. As long as she's on foot she sees him get away, and farther than the middle of the block he doesn't come; there he stands till she has a car. Then he's in front of her, as fast as she is, and she never quite has him. */
function pace(t, me) {
    if (t.show != null) return t.hit ? (t.since < 1.2 ? 2.6 : 9) : t.show < 0.3 ? 0 : 4.4; if (!t.leaving) return t.passes ? (t.s > t.hole - 14 ? 5 : 7.5) : 9;
    const z = DR.stop[1] - (t.rail.len - t.s), on = me.x > -182 && me.x < -158 && me.z > -46; if (N.walk) return cl((Math.max(DR.away, on && me.z > 50 ? me.z + 30 : 0) - z) * 0.8, 0, 9);
    if (on && me.z > 43) N.seen = true; if (!N.seen) return cl((DR.away - z) * 0.8, 0, 9); const gap = z - me.z; return !on ? 2.5 : gap < 0 ? 8 : cl(me.v + (DR.gap - gap) * 0.5, 0, 16.5);
}
/** She doesn't come after the coins: then the truck comes past her, from behind, and loses them there. */
function by() {
    N.by = true; const p = K.at({}), fx = Math.sin(p.h), fz = Math.cos(p.h), way = route(p.x + fz * 2.7 + fx * 12, p.z - fx * 2.7 + fz * 12, -fx, -fz, "E 8th St", 200).map(q => [q.x, q.z]); if (N.spot && N.spot.main) truckOn([[-250, 46.9], [-238, 46.8], [-222, 46.75], [-180, 46.75], [-171.5, 48], [-167.6, 53], [-166.75, 62], [-166.75, 120], DR.stop], 8); else { const s = smooth(way); truckOn([...s, DR.stop], 7); } N.truck.hole = Math.max(16, N.truck.rail.near(p.x + fx * 4, p.z + fz * 4).s - 2); N.truck.passes = true; cue("drive.truck", () => { });
}
/** Corners a truck can take, on the right side of the street. */
function smooth(P_) { const o = []; P_.forEach((q, i) => { const a = P_[i - 1], b = P_[i + 1], off = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l * 1.75, (v[0] - u[0]) / l * 1.75]; }; const to = (u, v, d) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, k = Math.min(d, l * 0.45); return [u[0] + (v[0] - u[0]) / l * k, u[1] + (v[1] - u[1]) / l * k]; }; if (a) { const s = off(a, q), t = to(q, a, 9); o.push([t[0] + s[0], t[1] + s[1]]); } if (b) { const s = off(q, b), t = to(q, b, 9); o.push([t[0] + s[0], t[1] + s[1]]); } }); return o; }
const dropped = () => { for (let i = 0; i < 8; i++) N.coins.put([{ x: DR.hole[0] + (i % 2 ? 0.7 : -0.6), z: DR.hole[1] + 0.8 + i * 1.7, n: 24 + i }]); };
function truck(dt, me) {
    const t = N.truck; if (!t.g.visible) return; t.t = (t.t || 0) + dt; if (t.rail && !t.off) {
        const h0 = t.g.rotation.y, b_ = (l = 0) => [t.g.position.x - Math.sin(h0) * 3.05 + Math.cos(h0) * l, t.g.position.z - Math.cos(h0) * 3.05 - Math.sin(h0) * l];
        while (N.street && N.street.length && N.street[0][1] < t.g.position.z - 3) { const c = N.street.shift(); if (Math.abs(t.g.position.x + 166.7) < 1) { const [x, z] = b_(0.4); N.coins.fall(x, z, c[2], [(c[0] - x) * 1.15, t.v * 0.3], 0.85, 2.6); t.kick = Math.max(t.kick || 0, 0.45); } }          // (one by one, out of the back)
        const q = t.rail.at(t.s, _n), v = t.waits ? 0 : pace(t, me), ax = (me.x - q.x) * Math.sin(q.h) + (me.z - q.z) * Math.cos(q.h), sx = Math.abs((me.x - q.x) * Math.cos(q.h) - (me.z - q.z) * Math.sin(q.h)), stop = N.walk && t.show == null && ax > 0 && ax < 9 && sx < 2.1; if (t.passes && !t.hit && t.show == null && t.s > t.hole - 6 && !stop) shows();
        if (stop) { t.v = Math.max(0, Math.min(t.v, (ax - 4.2) * 1.8)); if (!t.waits) once("beep", () => cue("drive.beep", () => { })); }          // (somebody on the road: it waits)
        else t.v += cl(v - t.v, -6 * dt, (t.leaving && !N.walk ? 6 : 3.4) * dt); const left = t.rail.len - t.s; if (left < 14) t.v = Math.min(t.v, Math.max(0.5, left * 0.9)); t.s += t.v * dt; t.rail.at(t.s, q); t.g.position.set(q.x, 0, q.z); t.g.rotation.y = q.h; t.wheels(t.v * dt); t.body.rotation.x = 0.004 * Math.sin(t.t * 21) - (t.kick || 0) * 0.055 * Math.sin(t.t * 14); t.body.position.y = 0.09 * (t.kick || 0) * Math.abs(Math.sin(t.t * 11)); t.kick = Math.max(0, (t.kick || 0) - dt * 1.4); if (t.show != null) t.show += dt; if (t.hit) t.since = (t.since || 0) + dt;
        if (t.hole && t.s > t.hole && !t.hit) { t.hit = true; t.since = 0; t.kick = 1; cue("drive.pothole", () => A.sfxBump(0.9)); for (let i = 0; i < 8; i++) after(0.1 + i * 0.13, () => { const h = t.g.rotation.y, g = t.g.position, l = i % 2 ? 0.5 : 0.05, side = [0.9, -0.8, 0.3, -1.3, 1.3, -0.3, 0.6, -1.0][i], k = [-0.5, -1.3, -0.9, -0.2, -0.7, -1.5, -0.3, -1.0][i] + t.v * 0.3; N.coins.fall(g.x - Math.sin(h) * 3.1 + Math.cos(h) * l, g.z - Math.cos(h) * 3.1 - Math.sin(h) * l, 24 + i, [Math.cos(h) * side + Math.sin(h) * k, -Math.sin(h) * side + Math.cos(h) * k], 0.78, 3.2 - (i % 3) * 0.6); }); }
        if (t.show != null && t.hit && t.since > (N.last ? 1.7 : 2.4)) { if (N.last && t.past == null) past(); else if (!N.last || t.since > 1.7 + PAST.sec) shown(); }
        if (t.hit || t.leaving) t.door = lerp(t.door, 0.62 + 0.34 * Math.sin(t.t * 3.1) * cl(t.v / 6) + 0.2 * (t.kick || 0), tau(dt, (t.kick || 0) > 0.3 ? 14 : 6)); else if (t.g.visible) t.door = 0.05 + 0.03 * Math.sin(t.t * 9);
        if (left < 0.4 && !t.off) { t.off = true; t.v = 0; cue("drive.cough", () => A.sfxBump(0.4)); smokes(); getzOut(); }
    }
    if (t.off) { t.g.position.y = 0; t.body.rotation.x = t.t % 1.7 < 0.25 && t.stopT < 2.4 ? 0.012 * Math.sin(t.t * 40) : 0; t.stopT = (t.stopT || 0) + dt; if (t.steam) for (const s of t.steam) { s.t += dt / s.dur; if (s.t > 1) { s.t -= 1; s.x = (Math.random() - 0.5) * 0.9; } s.o.position.set(s.x + s.t * 0.4, 1.2 + s.t * 2.4, 2.5 - s.t * 0.5); s.o.scale.setScalar(0.4 + s.t * 1.6); s.o.material.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, s.t * 1.4)) * (1 - s.t); } }
}
/** It stands there: one drives round it. */
function solid() { const town = N.T.town, S = town.smTruck = town.smTruck || [-1.9, 0, 1.9].map(k => town.addCollider({ x: wx(DR.stop[0], DR.stop[1] + k), z: wz(DR.stop[0], DR.stop[1] + k), r: 1.02, kind: "car", off: true })); for (const q of S) q.off = false; }
function smokes() { solid(); const t = N.truck; t.steam = Array.from({ length: 9 }, (_, i) => { const o = KIT.steam(); t.g.add(o); return { o, t: i / 9, x: 0, dur: 1.9 }; }); }
/** The way back to the car is full of them, and so is the street. Whoever sits in the car already has only the street. */
function back() {
    if (N.laid) return; N.laid = true; N.street = []; N.to = DR.sky.chase; const on = N.walk && !N.by; if (on) N.coins.put(HOME.map(([x, z], i) => ({ x, z, n: NA.length + i, wait: 0.2 + i * 0.04 })), 0.55); for (let i = 0; i < 17; i++) { const z = 63 + i * 9.4; N.street.push([-165.4 + 1.5 * Math.sin(i * 0.62), z, 32 + i]); }
}
// ── 3.4: back in, and after it ──
function inside() { const w = N.walk; N.phase = "getin"; N.at = 0; N.ask = null; N.want = false; const d = doorAt(); cardoor(true); w.way = { pts: [d], v: 1.8, then: () => seat() }; after(2.2, () => { if (N.phase === "getin" && N.walk) seat(); }); }
function seat() { if (!N.walk) return; N.walk.dispose(); N.walk = null; const L = N.L; ctx.car.showDriver(true); L.drive(ctx.car); L.look(null); cardoor(false); ctx.car.showDriver(true); if (ctx.cam) ctx.cam.snap(); N.spot && N.spot.main ? pulls() : go("after"); }
/** Out of the spot and round, onto the other side of the avenue; behind her somebody comes running. */
function pulls() { const [x, z] = DR.spot; N.rail_ = new Rail([[x, z], [x - 3.6, z + 0.5], [x - 8.2, z + 2.9], [x - 11.2, z + 6.6], [x - 9.4, z + 10], [x - 5, z + 9.0], [x + 1, z + 6.9], [x + 8, z + 6.35]], -Q90, Q90); N.rs = 0; N.rspd = 0; N.rv = k => 3.2 + 4.2 * k; N.phase = "out"; N.at = 0; film(null); if (N.truck.leaving || N.by) once("taking", () => { const m = N.man; stand(m, x + 17, z - 2.9, -Q90); arms(m, "run"); goes(m, [[x + 6.5, z - 2.6], [x + 0.6, z - 1.2], [x + 0.2, z]], 4.6, 0.3).then(() => arms(m, "stand")); after(0.6, () => { talk.say("takingit"); if (N.w) talk.say("honkathim"); }); }); }

// ── 3.5: Getz ──
function getzOut() { if (N.getz) return; const g = N.getz = who("getz"); stand(g, ...DOOR); pose(g, "door", "stand"); }
/** Where he stands with a hand on the left leaf, which comes back at him. */
const DOOR = [-166.0, 225.25, 0.15];
/** The truck stands there, steaming, and he behind it. */
function stopped() { const t = N.truck; truckOn([[-166.75, 190], DR.stop]); t.s = t.rail.len; t.g.position.set(DR.stop[0], 0, DR.stop[1]); t.g.rotation.y = 0; t.hit = t.leaving = t.off = true; t.stopT = 9; t.door = 0.8; smokes(); getzOut(); N.laid = true; }
/** He comes and asks. She stands still, or gives him her hand: then they go. She runs on: then not. */
function fetches(me) {
    const g = who("getz"), w = N.walk, h = w ? w.cy : K.at({}).h, mine = !!w && me.x < -219 && me.z > 28 && me.z < 44, sx = Math.sin(h), cz = Math.cos(h), at_ = (f, r) => [me.x + sx * f - cz * r, me.z + cz * f + sx * r], [x, z] = mine ? [-218.6, 15.6] : w ? at_(21, 3) : at_(26, 6.2); N.fetch = g; const old = N.getz; if (old) old.obj.visible = false; N.getz = g; const q = N.asks = { g, old, said: false, there: false, still: 0, ask: null };
    stand(g, x, z, h + Math.PI); goes(g, mine ? [[-224.8, 15.6], [-226.2, 19], [me.x + 0.9, me.z - 3]] : w ? [at_(3.2, 1.0)] : [at_(11, 4.6)], 4.8).then(() => { q.there = true; pose(g, "waveon", "stand"); }); if (mine) { N.walk.own = 0; N.look_ = Math.PI - 0.15; after(4, () => { N.look_ = null; }); } after(mine ? 3.0 : me.v > 1 ? 0.8 : 2.4, () => { if (N.asks !== q) return; if (N.lets) q.said = true; else say_("withcar").then(() => { q.said = true; }); });          // (the second time he has said it already)
}
async function rideWith(q) { N.took = true; await fade(1, 0.6); if (!N) return; free(q.g); N.getz = q.old; if (q.old) q.old.obj.visible = true; N.jump = true; N.caught = true; }
const say_ = id => new Promise(r => { talk.say(id).then(r); });
const free = f => { if (!f) return; if (f.own) f.own.dispose(); f.obj.removeFromParent(); };
/** She stops behind him. After "Come, come, come!" the two of them are simply there. */
function halts() { const p = K.at({}); if (N.walk) { N.walk.dispose(); N.walk = null; N.L.drive(ctx.car); ctx.car.showDriver(true); N.jump = true; } N.ask = null; N.coins.L.length = 0; if (!N.truck.off) stopped(); getzOut(); stand(N.getz, ...DOOR); pose(N.getz, "door", "stand"); N.to = DR.sky.getz; if (N.jump || Math.hypot(p.x - DR.car[0], p.z - DR.car[1]) > 32 || p.z > DR.car[1] - 2) { put(DR.car[0], DR.car[1], 0); go("film", "wide"); if (N.jump) { N.jump = false; fade(0, 0.7); } return; } N.rail_ = new Rail([[p.x, p.z], [lerp(p.x, DR.car[0], 0.6), lerp(p.z, DR.car[1], 0.5)], [DR.car[0], DR.car[1] - 2.5], DR.car], p.h, 0); N.rs = 0; N.rspd = Math.max(3, ctx.car.speed); N.rv = () => 8; go("halt", "wide"); }
const LOAD = { 1: { at: [-0.42, 0.60, -1.02] }, 2: { at: [-0.40, 0.86, -1.04] } };
/** It's in the car: a carton, a carton, the tower. */
function aboard(i) {
    const k = N.kit; if (i < 3) { const q = k["b" + i] || (k["b" + i] = KIT.carton()); q.removeFromParent(); q.position.set(...LOAD[i].at); q.rotation.set(0, i === 2 ? 0.14 : -0.05, 0); ctx.car.tilt.add(q); return; }
    const t = k.tower || (k.tower = KIT.tower()); t.removeFromParent(); t.scale.setScalar(1); if (N.w) { t.position.set(0, 0.36, 0.18); world.seat.add(t); } else { COAT.set({ squashed: true }); t.position.set(0, 0.205, 0.0); COAT.seated().add(t); } t.rotation.set(0, 0.2, 0); N.has = true;
}
const TRUNK = [-167.2, 225.2], SEAT = [-168.35, 217.0];
/** From the truck to the car, both arms full. The player says when it's down; or he does. */
async function carries(i) {
    const g = N.getz, k = N.kit, thing_ = i < 3 ? (k["b" + i] = KIT.carton()) : (k.tower = KIT.tower()); g.look(null); if (Math.hypot(g.obj.position.x - TRUNK[0], g.obj.position.z - TRUNK[1]) > 0.4) await goes(g, [[-168.4, 220.4], [-168.3, 224.2], TRUNK], 2.6, 0); g.carry(thing_); pose(g, i < 3 ? "box" : "tower", "stand"); film("load", 0.8); await goes(g, [[-168.5, 223.6], SEAT], i < 3 ? 2.3 : 1.35, Q90);
    if (!N) return; const y = i < 3 ? 0.95 : 0.85, t0 = N.t; N.ask = [-167.2, y, 217.2]; await new Promise(r => { N.each = () => { if (pressed() || N.t - t0 > 2.6) { N.each = null; N.ask = null; r(); } }; }); pose(g, "setdown", "stand"); g.carry(null); aboard(i); ctx.car.jolt && ctx.car.jolt(0, i < 3 ? 0.25 : 0.4); rumble(0.15, 0.3, 90); cue(i < 3 ? "drive.box" : "drive.tower", () => A.sfxBump(0.25)); await wait(0.45); pose(g, "stand"); 
}
const dash = () => { const t = N.kit.timer; t.position.set(...TIM[0]); t.rotation.set(0, TIM[1], 0); t.scale.setScalar(1.35); ctx.car.tilt.add(t); };
function clockOn() { const k = N.kit; if (!k.timer) { k.timer = KIT.timer(); dash(); } N.clock_ = DR.timer; N.ticks = true; cue("drive.timer", () => { }); if (N.co) N.co.bubby(false); else N.T.spot.her.obj.visible = false; }
/** On the dashboard, where she can see it and whoever looks over her shoulder. */
const TIM = [[-0.22, 0.978, 0.385], Math.PI + 0.14];
function rides() { if (!N.acc) N.acc = { f: who("accordion") }; const a = N.acc, f = a.f; f.go = null; a.on = true; f.ride(ctx.car); }

// ── 3.6: the cake ──
const tempo = () => cl(0.7 + ctx.car.speed / 12 * 0.6, 0.7, 1.4);
/** Bar by bar, faster when she's faster. */
function plays() { const L = N.song || (N.song = [...NA, ...NB.map(([t, m, l]) => [t + TUNE.PART, m, l])]); let i = N.notes; const loop = Math.floor(N.beat / (2 * TUNE.PART)), b = N.beat - loop * 2 * TUNE.PART; if (N.loop !== loop) { N.loop = loop; i = 0; } while (i < L.length && L[i][0] <= b) { const [, m, l] = L[i++]; if (N.phase === "cake") cue("drive.accordion", () => { }, m + 12, l * TUNE.BEAT / tempo()); } N.notes = i; }
function cake(dt) {
    if (N.each) N.each(); if (N.ticks && N.clock_ > 0 && N.phase !== "film" && N.phase !== "arrive") { N.clock_ -= dt; if (N.clock_ <= 0) { N.clock_ = 0; cue("drive.ring", () => A.sfxSelect()); } } if (N.kit.timer) N.kit.timer.set(N.wind != null ? N.wind : N.clock_); if (!N.has) return;
    const c = ctx.car, l = N.lean, tx = cl((c.latAcc || 0) * 0.13, -1.1, 1.1), tz = cl(-(c.accelLong || 0) * 0.10, -1.0, 1.0), on_ = N.phase === "cake"; l.vx += ((on_ ? tx : 0) - l.x) * 17 * dt - l.vx * 2.7 * dt; l.vz += ((on_ ? tz : 0) - l.z) * 17 * dt - l.vz * 2.7 * dt; l.x += l.vx * dt; l.z += l.vz * dt; const x = Math.tanh(l.x), z = Math.tanh(l.z), k = Math.hypot(x, z); N.kit.tower.lean(x, z); N.over = k;
    if (N.acc && N.acc.f.look) N.acc.f.look(k > 0.3 ? N.kit.tower : null); if (k > 0.55) cue("drive.lean", () => { }, k); if (on_ && k > 0.60 && talk.idle() && N.t > (N.warn || 0)) { N.warn = N.t + 7; const s = N.w ? ["holdingcake", "slowslow", "staystay"] : ["staystay", "slowslow"]; for (const id of s) if (!N.said.has(id)) { N.said.add(id); talk.say(id); if (id === "slowslow" && N.acc.f.feel) N.acc.f.feel("worried"); break; } }
}
/** How far its axles are apart: the front ones steer, the back ones come after, as with any bus. */
const AXLES = 6.4;
/** Across both lanes, just past the bench. It doesn't know where it wants to go. */
function busOn() { const g = models.foot_bus.clone(true), [x, z, h] = DR.bus; root().add(g); g.position.set(x, 0, z); g.rotation.y = h; P.lit(g, true); const town = N.T.town, S = town.smBus = town.smBus || [-3.9, -1.3, 1.3, 3.9].map(k => town.addCollider({ x: wx(x + Math.sin(h) * k, z + Math.cos(h) * k), z: wz(x + Math.sin(h) * k, z + Math.cos(h) * k), r: 1.45, kind: "car", off: true })); for (const q of S) q.off = false; N.bus = { g, S, t: 0, s: 0, v: 0, near: 0 }; }
function bus(dt, p) {
    const b = N.bus; if (!b) return; const o = b.g; if (!b.away) { const d = p.z - o.position.z; if (Math.abs(p.x + 247) < 8 && d > 0 && d < 27 || Math.hypot(p.x - o.position.x, d) < 11) { b.near += dt; if (b.near > 0.7 && (ctx.car.speed < 5 || d < 19)) once("comeon", () => says("comeonbus")); if (b.near > (N.self ? DR.gives : 11)) moves(); } return; }          // (or right beside him, from wherever she comes)
    b.t += dt; if (b.t < 0.7) return; for (const q of b.S) q.off = true; b.v = Math.min(12.5, b.v + (b.s < 16 ? 1.3 : 2.4) * dt); b.s += b.v * dt; const q = b.rail.at(b.s, _n), r = b.rear, dx = q.x - r[0], dz = q.z - r[1], l = Math.hypot(dx, dz); r[0] = q.x - dx / l * AXLES; r[1] = q.z - dz / l * AXLES; o.position.set((q.x + r[0]) / 2, 0, (q.z + r[1]) / 2); o.rotation.y = Math.atan2(dx, dz); if (b.s >= b.rail.len - 0.1) { o.removeFromParent(); N.bus = null; }
}
function moves() { const b = N.bus; if (!b || b.away) return; const [x, z, h] = DR.bus; b.away = true; const k = AXLES / 2, f = [x + Math.sin(h) * k, z + Math.cos(h) * k]; b.rear = [x - Math.sin(h) * k, z - Math.cos(h) * k]; b.rail = new Rail([f, [f[0] + 0.7, f[1] - 1.6], [f[0] + 0.7, f[1] - 5], [-245.1, z - 13], [-246.4, z - 27], [-246.4, 0], [-246.4, -120], [-246.4, -190]]); cue("drive.bus", () => { }); }
function honk() {
    const p = K.at({}); if (!["look", "after", "cake"].includes(N.phase)) return; const b = N.bus, dz = p.z - PK.bench[1]; if (N.co && Math.abs(p.x + 243) < 14 && dz > -44 && dz < 38) { if (N.phase === "cake") facts().crossed = "honked"; if (dz > -BY.past && dz < BY.before + 8) N.honked = N.t; N.co.wave(); if (p.x < -242 && !N.film && !N.walk) { /* (from the Parkway; in the lane on the other side the parked cars stand in front of her) */ const n = N, co = N.co; glance(co.M.obj, 1.0, () => N === n && N.co === co && !N.film && !N.walk); } N.L.look(face(N.co.M)); after(2.4, () => { if (!N.film && !N.walk) N.L.look(null); }); }          // (whoever calls is heard)
    if (b && !b.away && Math.hypot(p.x - b.g.position.x, p.z - b.g.position.z) < 48) after(0.55, () => { cue("drive.answer", () => A.sfxHorn(true)); after(0.7, () => { A.sfxHorn(false); moves(); }); }); }
on("honk", () => { if (N) honk(); });
/** Through the kitchen door. */
function arrive(p) { if (N.phase === "arrive") return; kitchen(); facts().cake = N.clock_ > 0 ? "four" : "six"; N.ticks = false; const [x, z] = DR.here; N.rail_ = new Rail([[p.x, p.z], [lerp(p.x, x, 0.45), lerp(p.z, z, 0.22)], [x - 3.2, z + 0.7], [x, z]], p.h, Q90); N.rs = 0; N.rspd = Math.max(3, ctx.car.speed); N.rv = () => 7; go("arrive", "door"); after(1.2, () => { N.opens = true; }); }
function kitchen() { const d = DR.door, k = N.kit.door = KIT.kitchen(); thing(k, d[0], d[1], 0); N.cooks = [who("cook")]; for (let i = 0; i < 6; i++) { const f = FOLK.aprons(i); root().add(f.obj); P.foot(f.obj); N.cooks.push(f); } N.cooks.forEach((f, i) => { stand(f, d[0] + (i % 2 ? 0.45 : -0.45), d[1] + 0.05 - 0.02 * i, 0); f.obj.visible = false; }); }
function opens() { const d = DR.door; cue("drive.kitchen", () => A.sfxBump(0.6)); N.opening = 0; const to = [[0, 3.3], [-1.3, 2.7], [1.3, 2.9], [-2.3, 3.4], [2.4, 3.5], [-0.8, 1.6], [0.9, 1.7]]; N.cooks.forEach((f, i) => after(0.12 + i * 0.16, () => { f.obj.visible = true; goes(f, [[d[0] + to[i][0] * 0.4, d[1] + 1.1], [d[0] + to[i][0], d[1] + to[i][1]]], 2.6, 0).then(() => pose(f, i % 2 ? "cheer" : "clap", "wave", "stand")); })); }

// ── the picture ──
/** [where, what it looks at, how wide]: t upright, w sideways; `to`: where it drifts, in `sec` */
const SHOTS = {
    fits: { t: [[-217.0, 2.5, 35.0], [-223.8, 1.2, 43.6], 58], w: [[-216.8, 2.2, 34.6], [-227.6, 1.3, 50], 44], to: { t: [[-217.8, 2.35, 35.6], [-224.6, 1.2, 43.6], 53], w: [[-218.4, 2.1, 36.0], [-230, 1.3, 58], 36] }, sec: 3.2 },
    wide: { t: [[-163.3, 2.0, 211.6], [-166.6, 1.25, 222], 60], w: [[-163.0, 1.8, 213.2], [-166.6, 1.2, 222], 44] },
    talk: { t: [[-163.5, 1.8, 220.2], [-166.95, 1.12, 217.45], 58], w: [[-164.5, 1.6, 220.2], [-167.5, 1.12, 217.0], 38] },
    over: { t: [[-165.15, 1.78, 216.0], [-168.4, 1.2, 217.42], 45], w: [[-164.5, 1.6, 220.2], [-167.5, 1.12, 217.0], 38] },          // (upright, and nobody in the other seat: over her shoulder, onto him)
    hi: { t: [[-166.45, 1.62, 219.1], [-167.05, 1.42, 223.5], 46], w: [[-166.1, 1.6, 218.7], [-166.75, 1.35, 223.5], 33] },
    bite: { t: [[-165.2, 1.5, 219.2], [-166.35, 1.30, 217.2], 38], w: [[-165.2, 1.5, 219.2], [-166.5, 1.34, 217.2], 27] },
    dash: { t: [[-166.9, 1.66, 216.4], [-167.1, 1.05, 217.7], 45], w: [[-166.88, 1.55, 216.45], [-167.08, 1.12, 217.7], 34] },
    dashw: { t: [[-166.76, 2.12, 216.5], [-167.02, 1.04, 217.6], 40], w: [[-166.76, 2.12, 216.55], [-167.0, 1.08, 217.6], 33] },          // (with Mirel in the seat: over both their heads)
    load: { t: [[-168.6, 1.75, 212.0], [-166.95, 1.05, 218.6], 58], w: [[-171.0, 1.75, 214.2], [-167.7, 1.0, 218.6], 44] },
    past: { t: [[-162.6, 2.75, 95.2], [-179.6, 1.0, 92.8], 64], w: [[-162.6, 2.75, 95.6], [-179.6, 0.1, 92.5], 36], to: { t: [[-168.6, 3.2, 93.7], [-179.2, 2.75, 92.8], 54], w: [[-168.6, 3.1, 94.0], [-179.2, 0.1, 92.6], 31] }, sec: 2.7 },          // (the sign by the way in stands to the right of it)
    door: { t: [[109.6, 2.3, -52.6], [117.5, 1.4, -61.5], 60], w: [[111.4, 2.0, -55.2], [119.2, 1.45, -64], 44] },
};
function look(dt, cam) { if (!N) return; if (N.film) B.picture(N, dt, cam); else if (N.walk) N.walk.look(dt, cam); N.rows.draw(cam); }
hook("prerender", (dt, cam) => { if (!N || !N.film && !N.walk) return; const w = N.walk, c = cam || ctx.camera, to = N.film || !w ? 0.9 : Math.max(0.9, Math.hypot(c.position.x - wx(w.x, w.z), c.position.z - wz(w.x, w.z)) - 1.6); COIN_U.uCoinNear.value.set(to * 0.5, to); }, -60);          // (a coin close to the lens dissolves, core/coin.js, as far as her CAR goes: that stands round the corner, and here the coins are what one is to see)
function dispose() {
    const n = N; if (!n) return; film(null); talk.quiet(false); N = null; H.prompt(""); if (n.walk) n.walk.dispose(); n.rows.dispose(); n.coins.dispose(); for (const f of n.cut || []) f(); for (const pc of n.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } if (n.bus) { n.bus.g.removeFromParent(); } for (const k of ["smBus", "smTruck"]) for (const q of n.T.town[k] || []) q.off = true; if (n.truck) n.truck.dispose(); for (const o of n.things) KIT.drop(o); if (n.last) n.last.dispose(); if (n.lot) n.lot.dispose(); for (const f of [n.man, n.win, n.getz, n.fetch, n.acc && n.acc.f, ...(n.cooks || [])]) free(f); for (const k in n.kit) KIT.drop(n.kit[k]); if (n.co) n.co.dispose(); n.T.spot.her.obj.visible = true; COAT.unseat(); ctx.car.showDriver(true); world.mode = n.w ? world.mode : "none"; const tc = document.getElementById("touch"); if (tc) tc.style.opacity = ""; }

// ── for the script ──
const enter = (id, f) => () => { if (!N) take(id); if (N.setup) N.setup(); N.scene = id; if (DR.sky[id] > N.to) N.to = DR.sky[id]; if (f) return f(); };
export const ACT = {
    drspot: async () => { await again(need); if (!N || N.scene) take(N ? "spot" : null); if (N.setup) N.setup(); N.scene = "spot"; }, drgold: enter("gold"), drsheets: enter("sheets"), drchase: enter("chase"),
    drgetz: enter("getz", () => { if (N.phase !== "film") halts(); }), drminutes: enter("minutes", () => { film(null); busOn(); if (N.getz) { pose(N.getz, "waveon", "stand"); after(5, () => N && N.getz && pose(N.getz, "stand")); } N.to = DR.sky.minutes; go("cake"); /* from the bench: she's on the Parkway already, and the timer has run on */ const f = facts(); if (f.past != null) { put(-244.8, f.past ? 66 : 101, Math.PI); N.clock_ = f.clock; if (f.past && N.bus) { N.bus.g.removeFromParent(); for (const q of N.bus.S) q.off = true; N.bus = null; } } }),
    drout: () => out(), drpling: () => first(), drturn: () => { const q = N.pling; N.L.look(K.V(q[0], 0.1, q[1], new THREE.Vector3())); after(1.4, () => N && N.L.look(null)); }, drwalk: () => { if (N.phase === "in" && !N.walk) out(); },
    drhi: () => { film("hi", 1.2); N.L.look(face(N.getz)); return goes(N.getz, [[-167.1, 222.5]], 2.4, Math.PI).then(() => { pose(N.getz, "stand"); N.getz.look(face(N.L)); }); },
    drtalk: () => { if (N.film !== "bite") film("talk"); return goes(N.getz, [[-168.6, 220.6], [-168.75, 217.3]], 2.8, Q90).then(() => { pose(N.getz, "stand"); N.getz.look(face(N.L)); N.L.look(face(N.getz)); }); },
    drbite: async () => {          // held up, bitten, held up again: a piece is missing, and it's brown
        const L = N.L, c = FOLK.chocCoin(), b = FOLK.chocCoin({ bitten: true }), g = N.kit.bitten = new THREE.Group(), s = L.socket("handR"), t0 = N.t, f = new THREE.Vector3(), q = new THREE.Vector3(); film("bite"); ACT.drtalk(); L.look(null); g.add(c, b); g.scale.setScalar(2.3); c.rotation.x = b.rotation.x = Math.PI / 2; b.visible = false; for (const m of [c, b]) m.userData.shared = true; ctx.car.obj.parent.add(g); let bit = false;
        N.each = () => { const t = N.t - t0, up = ease((t - 0.95) / 0.35) * (1 - ease((t - 1.55) / 0.35)), w = ease(t / 0.45) * (1 - ease((t - 4.6) / 0.5)); face(L).getWorldPosition(_v); f.set(Math.sin(ctx.car.h), 0, Math.cos(ctx.car.h)); q.set(-f.z, 0, f.x); L.hand = { x: _v.x + f.x * lerp(0.36, 0.27, up) + q.x * 0.03, y: _v.y - lerp(0.22, 0.10, up), z: _v.z + f.z * lerp(0.36, 0.27, up) + q.z * 0.03, w, left: false }; s.getWorldPosition(g.position); g.position.y += 0.05; _w.copy(ctx.camera.position); g.lookAt(_w); g.position.addScaledVector(_w.sub(g.position).normalize(), 0.05); g.visible = w > 0.4; if (t > 1.4 && !bit) { bit = true; cue("drive.bite", () => A.sfxPop(0.5)); c.visible = false; b.visible = true; } if (t > 5.2) { N.each = null; L.hand = null; g.removeFromParent(); } }; await wait(2.2);
    },
    drtimer: () => {          // he leans in, winds it, sets it down on the dashboard, takes his hand away; it ticks
        const g = N.getz, t0 = N.t, h = {}; film(N.w ? "dashw" : "dash"); stand(g, -168.02, 217.52, Q90 - 0.08); g.obj.rotateX(0.36); pose(g, "timer"); g.look(null); clockOn(); const t = N.kit.timer, at = t.position.clone(), turn = t.rotation.y; t.visible = true; N.wind = 0;
        N.each = () => { const u = N.t - t0, k = ease((u - 0.55) / 0.75), up = Math.sin(Math.PI * cl((u - 0.55) / 0.75)) * 0.07, off = ease((u - 1.55) / 0.5); t.position.set(at.x - 0.34 * (1 - k), at.y + 0.17 * (1 - k) + up, at.z + 0.05 * (1 - k)); t.rotation.set(0, turn, u > 1.4 && u < 6 ? 0.035 * (Math.floor(u * 4) % 2 ? 1 : -1) * Math.exp(-3 * ((u * 4) % 1)) : 0); N.wind = DR.timer * ease(u / 0.95);
            t.updateWorldMatrix(true, false); _v.set(0.055, 0.10, -0.03).applyMatrix4(t.matrixWorld); g.hand = Object.assign(h, { x: _v.x, y: _v.y, z: _v.z, w: 1 - off, left: false, g: 0.45 });
            if (u > 1.28 && !N.set_) { N.set_ = true; rumble(0.08, 0.2, 50); } if (u > 2.2) { N.each = null; g.hand = null; N.wind = null; N.set_ = false; t.position.copy(at); stand(g, -168.35, 217.3, Q90); pose(g, "stand"); } };
    }, drface: () => { const up = ctx.camera.aspect < 1; film(up && !N.w ? "over" : "talk", N.film === "bite" && !up ? 0.8 : 0);          // (from anywhere else a cut: the way there goes through his head)
        N.L.look(face(N.getz)); },
    drmusician: async () => { const a = N.acc = { f: who("accordion") }; stand(a.f, -165.3, 225.6, Math.PI); film("load"); await goes(a.f, [[-164.6, 221.4], [-164.7, 216.6]], 2.1, -Q90); rides(); cue("drive.seat", () => A.sfxCarDoor("shut")); },
    drload: i => carries(i), drcarry: () => carries(3), drshut: async () => { const g = N.getz; N.L.look(null); await goes(g, [[-168.9, 218.6], [-168.9, 220.2]], 1.4, Math.PI); g.look(face(N.L)); },
    drdoor: async () => { while (N && !(N.phase === "arrive" && N.rs >= N.rail_.len - 0.05)) await wait(0.05); N.rail_ = null; ctx.car.vx = ctx.car.vz = 0; N.phase = "film"; opens(); await wait(0.9); },
    drflash: async () => { cue("drive.flash", () => { }); await fade(0.85, 0.05, "#fff"); await fade(0, 0.35, "#fff"); }, drwhite: async () => { delete facts().past; delete facts().clock; /* (kept till here: a reload on the way begins where the two of them drove off) */ cue("drive.flash", () => { }); await fade(1, 0.12, "#fff"); },
};
export const COND = {
    drparked: () => !!N && !!N.spot && !!N.spot.in, drwall: () => !!N && (N.walk && N.walk.x > -212 && N.walk.z < 24 || !!N.by || !!N.truck.hit), drhit: () => !!N && !!N.truck.hit && (!N.hold || N.film === "past"), drincar: () => !!N && !N.walk, drcaught: () => !!N && !!N.caught, drarrived: () => !!N && N.phase === "arrive", drfour: () => facts().cake !== "six", drfilm: () => !!N && N.phase === "film", drhas: () => !!N && N.picked > 0, drcoin: () => !!N && (N.picked > 0 || !!N.by || !!N.truck.hit),
};
// (the door opens with it)
const open_ = dt => { if (N && N.opening != null && N.kit.door) { N.opening += dt; N.kit.door.opens(1 - Math.pow(1 - cl(N.opening / 0.32), 3)); } }; const cake0 = PHASE.film; PHASE.film = dt => { if (cake0) cake0(dt); open_(dt); };
const W_ = ["thatschoc", "howdoyou", "itssoft", "sitincar"];
export const BEATS = [
    { id: "spot", early: "straight", from: { place: "drspot", mirel: "car" }, enter: "drspot", steps: [["until", "drparked"], "itfits", 1.2] },          // 3.2
    { id: "gold", early: "straight", from: { place: "drgold", mirel: "car" }, enter: "drgold", steps: [["do", "drwalk"], 1.3, ["do", "drpling"], 0.5, ["do", "drturn"], 1.45, ["if", "withher", [["until", "drcoin", [[3, ["do", "drwalk"]]]], ["if", "drhas", W_]]], ["until", "drwall"]] },          // 3.3 as far as the wall
    { id: "sheets", early: "soon", from: { place: "drsheets", mirel: "car" }, enter: "drsheets", steps: [["until", "drhit"], 0.5, "yourdoor"] },          // 3.3 from the wall on
    { id: "chase", early: "soon", from: { place: "drchase", mirel: "car" }, enter: "drchase", steps: [["until", "drcaught"]] },          // 3.4
    { id: "getz", early: "soon", from: { place: "drgetz", mirel: "car" }, enter: "drgetz", steps: [["until", "drfilm"], ["do", "drhi"], "thedoor", ["do", "drbite"], ["if", "withher", [], ["chocolate"]], ["do", "drface"], ["if", "withher", [], ["whatelse"]], "fourhundred", "ballroomonm", "fiveminutes", ["if", "withher", ["sayseven"]], ["do", "drtimer"], "taketimer", ["go", "drmusician"], ["do", "drload", 1], ["do", "drload", 2], ["go", "drcarry"], 1.6, ["if", "withher", ["giveithere"], ["coathere", "putontop"]], ["until", "drloaded"], ["do", "drface"], "parkwaydown", ["do", "drshut"]] },          // 3.5, till the timer runs
    { id: "minutes", early: "cake", from: { place: "drminutes", mirel: "car" }, enter: "drminutes", steps: [["until", "drarrived"], ["do", "drdoor"], ["do", "drflash"], ["if", "drfour", ["saidfive"], ["saidsix"]], 0.4, ["do", "drwhite"]] },          // 3.6
];
COND.drloaded = () => !!N && !!N.has && !N.ask;
const place = at_ => ({ need, make: W => make(W, { at: at_ }) });
export const PLACES = { drspot: place("spot"), drgold: place("gold"), drsheets: place("sheets"), drchase: place("chase"), drgetz: place("getz"), drminutes: place("minutes") };
