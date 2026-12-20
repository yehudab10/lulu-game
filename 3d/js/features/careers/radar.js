// features/careers/radar.js — 📡 THE RADAR HOUR (stage 1b, ci/careers-world; the plan §6.1 + §13: "the cruiser, the radar
// hour"). An Officer's shift can send her to a corner of her beat for the radar (the cop's `radar` call, PLAYS.radar):
//   • a SPEED TRAILER stands on the walk beside her (a drawn "YOUR SPEED" board on a little trailer, amber digits that
//     turn red over the limit — the number of the car coming at it), the radar gun in her hand;
//   • three cars come down the street one after another (the call's `cars`, shuffled per call: a speeder, one a hair
//     over, Bubbe well under), each at its own speed on her side's lane;
//   • ✋ CLOCK IT while one is on the board: the SPEEDER brakes and pulls over at the kerb just past her — that car IS the
//     traffic stop's car (scene.js: hidden until now, then moved to where he stops), its driver gets out, and she walks
//     up for the stop's talk (the same four stances, the same envelope); the one a hair over / Bubbe = a wave, a line,
//     "okay" / "bad"; let all three go = "okay".
// Nothing here pays or saves (the engine does, from the result). Her own business: the passing cars and the trailer are
// local; the pulled-over car + driver go out as the stop's caller puppet like any stop (scene.js, 0 extra messages).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, cloneWithColors } from "../../models.js";
import { ui } from "../../core/uisfx.js";
import { sfxSiren } from "../../audio.js";
import * as R from "./rules.js";
import { S, K, PLAYS, live, callById } from "./engine.js";
import { ROLES } from "./roles/index.js";
import { stageShow, restage, stageCar } from "./scene.js";

export const RD = { on: null, trailer: null, tex: null, shown: null, stats: { plays: 0, clocked: 0, pulled: 0, passes: 0 } };
const MPH = 0.44704, SPAN = [-85, 55], READ = [-48, 6], GAP = 2.2;
const PAINTS = ["#1565C0", "#2E7D32", "#F9A825", "#6D4C41", "#00838F", "#5E35B1"];

// ── the trailer: a box on two wheels, a post, the YOUR SPEED board (one small canvas, redrawn when the number changes) ──
const MATS = new Map();
const mat = (hex, o = {}) => { const k = hex + JSON.stringify(o); let m = MATS.get(k); if (!m) { m = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.7 }, o)); MATS.set(k, m); } return m; };
const box = (w, h, d, hex, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex)); m.position.set(x, y, z); m.castShadow = true; return m; };
function boardTex() {
    if (RD.tex) return RD.tex;
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
    RD.tex = new THREE.CanvasTexture(cv); RD.tex.colorSpace = THREE.SRGBColorSpace; RD.tex.anisotropy = 4;
    RD.cv = cv;
    return RD.tex;
}
function drawBoard(mph, limit) {
    const cv = RD.cv, g = cv && cv.getContext("2d");
    if (!g) return;
    const key = mph == null ? "-" : String(mph);
    if (RD.shown === key) return;
    RD.shown = key;
    g.fillStyle = "#F5F5F5"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#111"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 26px system-ui, sans-serif"; g.fillText("SPEED LIMIT " + limit, 128, 26);
    g.fillStyle = "#1A1A1A"; g.fillRect(14, 48, 228, 196);
    g.fillStyle = "#FFB300"; g.font = "bold 22px system-ui, sans-serif"; g.fillText("YOUR SPEED", 128, 72);
    const over = mph != null && mph > limit;
    g.fillStyle = mph == null ? "#3A2A00" : over ? "#FF3B30" : "#FFC107";
    g.font = "bold 120px ui-monospace, Menlo, monospace";
    g.fillText(mph == null ? "88" : String(mph).padStart(2, " "), 128, 162);
    if (mph == null) { g.fillStyle = "rgba(26,26,26,0.78)"; g.fillRect(30, 100, 196, 120); }      // (unlit: the digits' ghost)
    if (over) { g.fillStyle = "#FF3B30"; g.font = "bold 22px system-ui, sans-serif"; g.fillText("SLOW DOWN", 128, 228); }
    RD.tex.needsUpdate = true;
}
function trailer() {
    const g = new THREE.Group(); g.name = "RadarTrailer";
    g.add(box(1.1, 0.35, 0.7, "#F5F5F5", 0, 0.45, 0), box(0.06, 1.2, 0.06, "#9E9E9E", 0, 1.2, 0), box(0.9, 0.05, 0.05, "#9E9E9E", 0, 0.32, 0.55));
    for (const x of [-0.45, 0.45]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 14), mat("#212121")); w.rotation.z = Math.PI / 2; w.position.set(x * 1.05, 0.22, 0); g.add(w); }
    const frame = box(1.0, 1.0, 0.08, "#263238", 0, 2.1, 0);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), new THREE.MeshBasicMaterial({ map: boardTex(), toneMapped: false }));
    face.position.set(0, 2.1, 0.045);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat("#FFB300", { emissive: "#FF8F00", emissiveIntensity: 1.5 }));
    beacon.position.set(0, 2.68, 0); g.userData.beacon = beacon;
    g.add(frame, face, beacon);
    return g;
}
// ── the radar gun in her right hand (while she's at it) ──
function gun(on) {
    const me = ctx.foot && ctx.foot.person, arm = me && me.obj.getObjectByName("Arm_R");
    const had = arm && arm.getObjectByName("CareerRadar");
    if (!on) { if (had) had.removeFromParent(); return; }
    if (!arm || had) return;
    const g = new THREE.Group(); g.name = "CareerRadar";
    g.add(box(0.07, 0.07, 0.2, "#37474F", 0.02, -0.46, 0.1), box(0.04, 0.1, 0.05, "#212121", 0.02, -0.52, 0.03));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), mat("#90CAF9", { emissive: "#42A5F5", emissiveIntensity: 0.8 }));
    lens.position.set(0.02, -0.46, 0.201); g.add(lens);
    arm.add(g);
}

// ── the play ──
const road = () => ctx.world && ctx.world.road;
function frame(at) {
    const rd = road();
    if (!rd || !rd.nearest || !rd.point) return null;
    const n = rd.nearest(at.x, at.z, ctx.car ? ctx.car.s : 0, {}), side = Math.sign(n.d) || 1;
    const pd = (n.street && n.street.parkLane && n.street.park) || 4.7;
    return { s: n.s, side, pd, lane: side * Math.max(1.5, pd - 2.7), dir: side > 0 ? 1 : -1, flip: side > 0 ? 0 : Math.PI };
}
function poseAt(F, s, off) { const p = road().point(s, off, {}); return { x: p.x, z: p.z, h: p.h + F.flip }; }
function carObj(spec, i) {
    const st = stageCar();
    const key = spec.speeder ? st.key : spec.bubbe ? (models.town_minivan ? "town_minivan" : st.key) : st.key;
    if (!key || !models[key]) return null;
    const paint = spec.speeder ? st.paint : spec.bubbe ? "#B0BEC5" : PAINTS[i % PAINTS.length];
    const o = cloneWithColors(models[key], { Paint: paint });
    o.name = "RadarCar";
    return o;
}
PLAYS.radar = ({ sh, c, def, t }) => new Promise(resolve => {
    const me = ctx.foot && ctx.foot.pos;
    const F = me && frame(me);
    if (!F) { resolve({ q: "okay" }); return; }
    // the three cars, shuffled per call (a reload drives the same three)
    const d = R.rng((c.pick ^ 0x9e3779b9) >>> 0);
    const cars = def.cars.map(x => Object.assign({}, x, { mph: Math.round(x.mph[0] + d() * (x.mph[1] - x.mph[0])) }));
    for (let i = cars.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [cars[i], cars[j]] = [cars[j], cars[i]]; }
    const tr = trailer();
    const tp = poseAt(F, F.s - F.dir * 2.5, F.side * (F.pd + 1.7));
    tr.position.set(tp.x, 0, tp.z);
    // (the board faces the street, turned toward the cars coming at it: read from the lane AND from the walk)
    const mid = poseAt(F, F.s - F.dir * 2.5, 0), up = poseAt(F, F.s - F.dir * 14, F.lane);
    const fx = 0.55 * (mid.x - tp.x) + 0.45 * (up.x - tp.x), fz = 0.55 * (mid.z - tp.z) + 0.45 * (up.z - tp.z);
    tr.rotation.y = Math.atan2(fx, fz);
    tr.scale.setScalar(1.2);
    ctx.scene.add(tr);
    RD.trailer = tr; RD.shown = null; drawBoard(null, def.limit);
    gun(true);
    stageShow(false);
    RD.stats.plays++;
    RD.on = { F, def, c, t, cars, i: -1, car: null, wait: 0.6, done: false, resolve, pull: null, spot: { x: me.x, z: me.z }, blink: 0 };
});
function finish(res) {
    const P = RD.on;
    if (!P || P.done) return;
    P.done = true;
    gun(false);
    if (P.car && P.car.obj && !P.keep) P.car.obj.removeFromParent();
    if (RD.trailer) { RD.trailer.removeFromParent(); RD.trailer = null; }
    RD.on = null;
    P.resolve(res);
}
function say(text) { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, text, 3.4); } catch (e) { /* */ } }
const pick = a => a[Math.floor(Math.random() * a.length)];
/** ✋ CLOCK IT: the car on the board. */
export function clock() {
    const P = RD.on;
    if (!P || P.pull || P.after) return false;
    const me = ctx.foot && ctx.foot.person;
    try { if (me && me.act) me.act("point"); } catch (e) { /* */ }
    const car = P.car && P.car.reading ? P.car : null;
    if (!car) { try { ui("nope"); } catch (e) { /* */ } say("Nothing on the gun."); return false; }
    RD.stats.clocked++;
    car.clocked = true;
    if (car.spec.speeder) {
        try { ui("reward"); sfxSiren(1.2); } catch (e) { /* */ }
        // he pulls over at the kerb just past her: the stop's car + driver are moved there; this car eases into that spot
        const ahead = Math.max(car.s, P.F.s) + P.F.dir * 16;
        const kp = poseAt(P.F, ahead, P.F.side * P.F.pd);
        const pose = restage(kp.x, kp.z) || { x: kp.x, z: kp.z, h: kp.h };
        P.pull = { from: { x: car.obj.position.x, z: car.obj.position.z, h: car.obj.rotation.y }, mid: poseAt(P.F, car.s + P.F.dir * 9, P.F.lane), to: pose, k: 0 };
        RD.stats.pulled++;
        return true;
    }
    try { ui("nope"); } catch (e) { /* */ }
    say(pick(car.spec.bubbe ? P.def.lines.bubbe : P.def.lines.hair));
    P.after = { t: 2.2, q: car.spec.bubbe ? "bad" : "okay" };
    return true;
}
const lerpA = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
let hideT = 0;
hook("hud", dt => {
    const P = RD.on;
    if (!P) {
        // (a radar corner not played yet: the stop's car + driver stay out of sight until a speeder is clocked)
        if ((hideT -= dt) > 0) return;
        hideT = 0.25;
        const sh = live() ? S().shift : null, c = sh && sh.calls[sh.i];
        if (c && c.id === "radar" && !c.played && ROLES[sh.role] && callById(ROLES[sh.role], c.id).play === "radar") stageShow(false);
        return;
    }
    const sh = live() ? S().shift : null;
    const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    if (!sh || !me || ctx.state !== "footRun") { finish(null); return; }
    if (Math.hypot(me.x - P.spot.x, me.z - P.spot.z) > 30 && !P.pull) { say("The radar can wait."); finish(null); return; }
    if (RD.trailer && (P.blink += dt) > 0.5) { P.blink = 0; RD.trailer.userData.beacon.visible = !RD.trailer.userData.beacon.visible; }
    if (P.after && (P.after.t -= dt) <= 0) { finish({ q: P.after.q }); return; }
    // the pull-over: brake, swing into the kerb, stop — then the stop's own car + driver take over
    if (P.pull) {
        const pl = P.pull, o = P.car.obj;
        pl.k = Math.min(1, pl.k + dt / 2.4);
        const e = 1 - Math.pow(1 - pl.k, 2), u = 1 - e;
        o.position.x = u * u * pl.from.x + 2 * u * e * pl.mid.x + e * e * pl.to.x;
        o.position.z = u * u * pl.from.z + 2 * u * e * pl.mid.z + e * e * pl.to.z;
        o.rotation.y = lerpA(pl.from.h, pl.to.h, e);
        drawBoard(null, P.def.limit);
        if (pl.k >= 1) { P.car.obj.removeFromParent(); stageShow(true); finish({ restaged: true }); }
        return;
    }
    // the next car comes once the last is well past (or straight away for the first)
    if (!P.car || P.car.gone) {
        if ((P.wait -= dt) > 0) return;
        P.i++;
        if (P.i >= P.cars.length) { say(pick(P.def.lines.none)); P.after = { t: 1.8, q: "okay" }; return; }
        const spec = P.cars[P.i], obj = carObj(spec, P.i);
        if (!obj) { P.after = { t: 0.5, q: "okay" }; return; }
        ctx.scene.add(obj);
        P.car = { spec, obj, s: P.F.s + P.F.dir * SPAN[0], v: spec.mph * MPH, reading: false, gone: false };
        P.wait = GAP;
        RD.stats.passes++;
    }
    const car = P.car;
    car.s += P.F.dir * car.v * dt;
    const rel = (car.s - P.F.s) * P.F.dir;
    const p = poseAt(P.F, car.s, P.F.lane);
    car.obj.position.set(p.x, 0, p.z); car.obj.rotation.y = p.h;
    car.reading = rel >= READ[0] && rel <= READ[1];
    drawBoard(car.reading ? car.spec.mph : null, P.def.limit);
    // (tests: K.force.radar names the car to clock — "speeder" | "hair" | "bubbe" — or "none")
    const f = K.force.radar;
    if (f && f !== "none" && car.reading && rel > -20 && car.spec[f]) clock();
    if (rel > SPAN[1]) { car.gone = true; car.obj.removeFromParent(); }
});
// ✋ the one button while the radar's up
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({
        r: 6, short: "CLOCK IT",
        pos() { const P = RD.on; return P && !P.pull && !P.after && ctx.foot.pos ? { x: ctx.foot.pos.x, z: ctx.foot.pos.z } : null; },
        label() { const P = RD.on; return P && P.car && P.car.reading ? `📡 CLOCK IT · ${P.car.spec.mph} MPH` : "📡 CLOCK IT"; },
        act() { clock(); },
    });
});
on("careers:shift", e => { if (e && !e.on && RD.on) finish(null); });
export const radarDebug = { RD, clock, finish };
