// features/fivemin/sit.js — FOUR WAYS TO COME BACK, AND STAYING (chapter 3, docs section 5): C · after two minutes, the coins · D · with the cake · E · from the party · F · five minutes on a bench. One bench, one way of coming up to it, one way of leaving it
// (bench.js, back.js); what changes is the hour, who still sits there, and what's in the car. Names begin with si.
//   soon (C) → three (F from its third minute) or back to the link that was running · cake (D) → minutes · party (E) → ring · five (F, whole) → withher
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { hammering } from "./lap.js";
import { input } from "../../input.js";
import { ensureModels, models } from "../../models.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as BACK from "./back.js";
import * as COAT from "./coat.js";
import * as KIT from "./drkit.js";
import * as FOLK from "./people.js";
import * as DRIVE from "./drive.js";
import * as ASK from "./choice.js";
import { lamps } from "./lamps.js";
import { cue } from "./night.js";
import { ANSWER } from "./lines.js";
import { facts } from "./state.js";
import { fade, mirelTo, world } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { wx, wz, wH } from "../town/plan.js";
const V3 = THREE.Vector3, PK = K.PK, G = PK.ground, AT = B.AT, face = B.face, N = () => B.now(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, rnd = i => { const q = Math.sin(i * 57.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
/** (over: three on one bench, everybody a little to the left.) The middle of the bench. Where Lulu stops. Where her car stands when she came on foot (3.2's spot). In front of the bus, on the Parkway: from there she goes on with the cake. sky: the hour. five: seconds. */
export const SI = { mid: [-240.4, 102.6], lu: [-238.5, 103.75], spot: [-222.9, 40.4, -Math.PI / 2], sky: { soon: 0.30, cake: 0.455, party: 0.545, danced: 0.565 }, five: 300, from3: 120, over: { her: 101.90, M: 102.58, L: 103.22 }, back: { her: 102.15, M: 103.05 } };
const SHOT = {
    // C, D, E: from beside her shoulder; closer; past Mirel at Lulu
    sicome: { t: [[-238.0, 1.5, 106.6], [-239.95, 1.05, 103.0], 56], w: [[-239.1, 1.48, 105.75], [-240.1, 1.0, 102.7], 38] },
    siher: { t: [[-238.35, 1.26, 104.45], [-240.3, 1.0, 102.95], 44], w: [[-238.75, 1.24, 104.6], [-240.35, 1.0, 102.8], 34] },
    simid: { t: [[-237.75, 1.28, 101.0], [-240.3, 1.02, 102.6], 42], w: [[-237.9, 1.24, 101.2], [-240.35, 1.0, 102.6], 34] },
    silu: { t: [[-240.1, 1.5, 102.0], [-238.45, 1.4, 103.7], 46], w: [[-240.2, 1.24, 101.7], [-238.35, 1.36, 103.6], 36] },
    sigoes: { t: [[-239.0, 1.52, 98.2], [-237.3, 0.98, 102.3], 58], w: [[-239.2, 1.48, 98.0], [-236.9, 1.0, 102.2], 38] },
    silap: { t: [[-234.75, 1.7, 105.3], [-235.95, 1.12, 101.6], 46], w: [[-234.6, 1.62, 105.2], [-236.0, 1.08, 101.6], 33] },
    // F: the three of them; from behind, what they look at; along the bench; the bird; and then from far off
    sirow: { t: [[-237.95, 1.27, 105.45], [-240.35, 1.0, 102.62], 54], w: [[-236.95, 1.22, 101.8], [-240.35, 0.90, 102.6], 40], to: { t: [[-238.05, 1.24, 105.3], [-240.35, 1.0, 102.62], 52], w: [[-237.1, 1.2, 102.0], [-240.35, 0.90, 102.6], 37] }, sec: 26 },
    sibird: { t: [[-237.0, 0.6, 102.7], [-239.9, 0.93, 102.62], 69], w: [[-236.9, 0.32, 102.3], [-239.9, 0.74, 102.65], 44] },
    siback: { t: [[-243.5, 1.78, 105.9], [-238.6, 0.95, 101.9], 60], w: [[-243.0, 1.7, 105.7], [-238.0, 0.95, 101.9], 44], to: { t: [[-243.2, 1.7, 106.2], [-238.6, 0.95, 101.9], 57], w: [[-242.7, 1.62, 106.0], [-238.0, 0.95, 102.0], 41] }, sec: 30 },
    sislip: { t: [[-238.75, 1.62, 104.75], [-236.6, 1.0, 102.35], 52], w: [[-238.6, 1.5, 104.5], [-236.4, 1.05, 102.3], 40] },
    sialong: { t: [[-238.5, 1.34, 100.2], [-240.35, 0.98, 102.62], 56], w: [[-238.7, 1.28, 100.5], [-240.3, 1.0, 102.5], 40], to: { t: [[-238.6, 1.32, 100.35], [-240.35, 0.98, 102.62], 53], w: [[-238.75, 1.26, 100.65], [-240.3, 1.0, 102.5], 37] }, sec: 24 },
    sihand: { t: [[-237.9, 1.25, 102.65], [-240.3, 0.95, 102.26], 60], w: [[-238.75, 1.2, 102.7], [-240.3, 0.90, 102.27], 37] },
    sishoe: { t: [[-238.30, 0.30, 104.15], [-239.95, 0.46, 102.95], 50], w: [[-238.35, 0.27, 104.15], [-239.9, 0.44, 102.85], 40] },
    silong: { t: [[-237.3, 1.5, 108.4], [-239.8, 1.15, 102.7], 54], w: [[-237.2, 1.36, 108.1], [-239.6, 1.2, 102.5], 39], to: { t: [[-237.4, 1.42, 107.2], [-239.9, 1.05, 102.7], 51], w: [[-237.3, 1.3, 107.0], [-239.75, 1.1, 102.6], 36] }, sec: 62 },
};

// ── what moves while they sit ──
/** That one, with the foot. walks(way, then): pecks its way along; it's never in a hurry. */
function pigeon() {
    const g = new THREE.Group(), m = models.town_mw_pigeon.clone(true); g.add(m); P.lit(g, true); g.name = "siBird"; g.visible = false; N().T.town.root.add(g); const b = { g, t: 0, way: [], v: 0, wait: 0, then: null };
    b.come = (way, then) => { if (!g.visible) { g.position.set(way[0][0], G, way[0][1]); g.visible = true; way = way.slice(1); } b.way = way.map(q => q.slice()); b.then = then || null; b.wait = 0; };
    b.tick = dt => { if (!g.visible) return; b.t += dt; const p = g.position, w = b.way[0]; let v = 0; if (b.wait > 0) b.wait -= dt; else if (w) { const dx = w[0] - p.x, dz = w[1] - p.z, d = Math.hypot(dx, dz); v = w[2] || 0.34; g.rotation.y += Math.atan2(Math.sin(Math.atan2(dx, dz) - g.rotation.y), Math.cos(Math.atan2(dx, dz) - g.rotation.y)) * (1 - Math.exp(-dt * 6)); p.x += dx / (d || 1) * Math.min(d, v * dt); p.z += dz / (d || 1) * Math.min(d, v * dt); if (d < 0.05) { b.way.shift(); b.wait = 0.8 + rnd(p.x + p.z) * 1.8; if (!b.way.length && b.then) { const f = b.then; b.then = null; f(); } } }
        // (it limps: one foot; and it pecks while it stands)
        const s = v ? Math.sin(b.t * 13) : 0, k = v ? 0 : Math.max(0, Math.sin(b.t * 2.1)) ** 6; m.position.y = v ? Math.abs(s) * 0.008 : 0; m.rotation.set(0.10 * (v ? Math.max(0, s) : 0) + 0.62 * k, 0, v ? 0.09 * Math.max(0, s) : 0); };
    return b;
}
/** A leaf now and then, out of the tree over the bench, over the path, and it stays where it lands. */
function leaves(n = 26) {
    const s = new THREE.Shape(); s.moveTo(0, -0.05); s.quadraticCurveTo(0.042, -0.01, 0, 0.055); s.quadraticCurveTo(-0.042, -0.01, 0, -0.05); const m = new THREE.InstancedMesh(new THREE.ShapeGeometry(s, 4), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), col = ["#c9a23a", "#a9b23e", "#d08a34", "#7f9a3c"].map(c => new THREE.Color(c)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), one = new V3(1, 1, 1); m.name = "siLeaves"; m.frustumCulled = false; N().T.town.root.add(m); let t = 0;
    const L = Array.from({ length: n }, (_, i) => { m.setColorAt(i, col[i % 4]); return { at: i < 5 ? -20 : 4 + (i - 5) * 13 + rnd(i) * 7, x: lerp(-242.4, -237.7, rnd(i + 1)), z: lerp(100.2, 107.4, rnd(i + 2)), y: 3.4 + rnd(i + 3) * 0.7, s: rnd(i + 4) * 6 }; });
    return { tick(dt) { t += dt; L.forEach((l, i) => { const u = t - l.at, y = Math.max(G + 0.012, l.y - 0.42 * Math.max(0, u)), air = y > G + 0.013; if (u < 0) p.set(0, -9, 0); else p.set(l.x + (air ? 0.34 : 0.0) * Math.sin(u * 1.5 + l.s) * (air ? 1 : 0), y, l.z + 0.05 * u * (air ? 1 : 0) + (air ? 0 : 0.05 * (l.y - G) / 0.42)); e.set(air ? -1.2 + 0.7 * Math.sin(u * 1.5 + l.s + 1.2) : -Math.PI / 2, l.s + (air ? u * 0.5 : 0), air ? 0.5 * Math.cos(u * 1.5 + l.s) : 0, "YXZ"); m.setMatrixAt(i, M.compose(p, q.setFromEuler(e), one)); }); m.instanceMatrix.needsUpdate = true; }, free() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } };
}
/** The bus, down the Parkway behind them, once. */
function busBy(n) { const g = models.foot_bus.clone(true); P.lit(g, true); g.position.set(-246.6, 0, 178); g.rotation.y = Math.PI; n.T.town.root.add(g); n.si.bus = g; }

// ── coming back ──
/** foot: she isn't in the car, and it stands where she left it. */
function begin(kind) {
    const d = DRIVE.now(), f = facts(); if (d) { f.foot = d.walk ? 1 : 0; if (kind === "cake") { f.clock = Math.max(0, d.clock_ || 0); f.past = d.bus && !d.bus.away ? 0 : 1; } } const n = BACK.set(); Object.assign(n.shots, SHOT); own(n); n.sb = ""; n.each = each; n.kind = kind; n.drive = null; BACK.film(n, true); B.sits(true); const L = n.L, M = n.M;
    if (f.foot && kind === "soon") { const [x, z, h] = SI.spot, c = ctx.car; c.place(wx(x, z), wz(x, z), wH(h)); c.syncObject && c.syncObject(); } if (kind !== "soon") { n.her.obj.visible = false; M.obj.position.z = kind === "cake" ? SI.mid[1] : AT.seat[1]; }
    B.stand(L, [-237.35, 104.3], SI.lu); B.go(L, [SI.lu], 1.5, [SI.mid[0], M.obj.position.z]); L.look(face(M)); M.look(face(L)); n.her.look(kind === "soon" ? face(L) : null); B.shot("sicome"); return n;
}
/** What this file puts into the street, and takes away again with it. */
function own(n) { if (n.si) return n.si; const S = n.si = { t: 0, on: false }, g = n.T.guest, off = g.dispose; g.dispose = () => { stick(false); for (const o of [S.bird && S.bird.g, S.bus, S.slip, S.candy]) if (o) o.removeFromParent(); if (S.leaves) S.leaves.free(); if (S.lamps) S.lamps.free(); if (S.acc) { if (S.acc.own) S.acc.own.dispose(); S.acc.obj.removeFromParent(); } for (const o of S.kit || []) KIT.drop(o); if (S.tap) removeEventListener("pointerdown", S.tap); off.call(g); }; return S; }
function each(dt) {
    const n = N(), S = n.si; if (S.on) { S.t += dt; facts().sat = S.t; } stick(S.on && S.t - S.sat > STICK); if (S.bird) S.bird.tick(dt); if (S.leaves) S.leaves.tick(dt); if (S.acc) S.acc.update(dt, { sit: true }); if (S.bus) { S.bus.position.z -= 9.5 * dt; if (S.bus.position.z < -40) { S.bus.removeFromParent(); S.bus = null; } }
    if (S.slide) { let left = 0; for (const k in S.slide) { const o = n[k].obj, d = S.slide[k] - o.position.z; if (Math.abs(d) > 0.004) left++; o.position.z += Math.sign(d) * Math.min(Math.abs(d), dt * (0.08 + 1.3 * Math.min(0.5, Math.abs(d)))); } if (!left) S.slide = null; }
    if (S.pat) { const p = S.pat, L = n.M; p.t += dt; const u = p.t, w = cl(u / 0.35) * cl((1.9 - u) / 0.35); if (u > 1.9) { L.hand = null; S.pat = null; } else L.hand = Object.assign(p.h, { w, y: G + 0.56 + 0.05 * Math.max(0, Math.sin(u * 8.4)) }); }
}

// ── staying ──
/** After a few seconds a stick is there, faint: whoever moves it gets up, and so does whoever taps anywhere.(Not whoever has been tapping all along, and so was sat down in the first place: she got up again at once, over and over.) */
const STICK = 4; let label = null;
function stick(on) {
    thumbs.pedals(false); thumbs.stick("on"); if (on === (label != null)) return; const l = document.querySelector("#stickZone span"), tc = document.getElementById("touch"); input.stick2d = on; if (tc) tc.style.opacity = on ? "0.5" : "0"; if (on) { label = l ? l.textContent : ""; if (l) l.textContent = ""; } else { if (l) l.textContent = label; label = null; }
}
const moves = () => { const n = N(), S = n && n.si; if (!S) return false; const on = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3 || Math.abs(input.steer || 0) > 0.3 || input.throttle > 0.3 || input.brake > 0.3; if (!on) S.rest = true;          // (whoever was holding on already when she sat down hasn't got up yet)
    return S.t - S.sat > 0.5 && (S.up || on && S.rest || !!(input.pressed.confirm || input.pressed.interact || input.pressed.jump)); };
/** Down on the free edge; from second `t` of the five minutes on. */
function down(t) {
    const n = N(); if (n.first) { const f = n.first; n.first = null; f(); } const S = own(n); Object.assign(n.shots, SHOT); n.each = each; S.t = Math.max(t, facts().sat || 0); facts().sat = S.t; S.on = true; S.up = false; S.leaves = S.leaves || leaves(); S.bird = S.bird || pigeon(); const L = n.L; n.edge = true; ASK.drop();
    if (n.name !== "sirow") B.shot("sirow", 1.6); L.go = null; if (!S.moved) B.stand(L, AT.edge, [AT.edge[0] + 1, AT.edge[1]]); L.pose("sit", 0.6); if (S.t > 6) slide(true); L.look(null); n.M.look(null); n.her.look(null); n.M.feel("calm"); n.her.feel("calm"); if (!S.tap) { S.tap = e => { if (S.on && !ctx.paused && !(e.target && e.target.closest && e.target.closest("button"))) S.up = S.t - S.sat > 0.5 && !hammering(); }; addEventListener("pointerdown", S.tap); } S.sat = S.t; S.rest = false; if (n.malka) { n.malka.look(null); n.malka.pose("write", 0.5); if (S.t > 62) SEE.slip(); }
}
/** "Move over." They do, and then there are three of them on it. */
const slide = on => { const n = N(); n.si.moved = on; n.si.slide = on ? { her: SI.over.her, M: SI.over.M, L: SI.over.L } : { ...SI.back }; if (on) cue("bench.sit", () => { }); };
const eye = (who, to, sec) => { const n = N(); who.look(to); if (sec) B.setTimeout_(sec, () => { if (N() === n) who.look(null); }); };
/** What there is to look at, minute by minute. */
const SEE = {
    row: () => B.shot("sirow"), over: () => slide(true), back: () => B.shot("siback"), along: () => B.shot("sialong"), long: () => { const n = N(); B.shot("silong"); for (const f of [n.M, n.L, n.her]) f.look(null); n.M.feel("calm"); n.L.feel("calm"); n.her.feel("calm"); },
    bird: () => { const S = N().si; S.bird.come([[-237.6, 104.0], [-238.5, 103.75], [-238.9, 103.3], [-238.75, 102.6]]); B.shot("sibird"); cue("park.bird", () => { }); for (const f of [N().M, N().L, N().her]) f.look(S.bird.g); },
    birdon: () => { const S = N().si; S.bird.come([[-239.2, 102.2], [-238.7, 100.6], [-239.1, 98.6]]); },
    /** Tap: it's written. Under the wiper, and she goes on to the next one. */
    slip: () => { const n = N(), S = n.si, m = n.malka; if (!m || S.slip || facts().slip) return; if (S.t < 62) B.shot("sislip"); const o = S.slip = m.tear ? m.tear() : P.box(0.09, 0.002, 0.15, "#f3d5d0"); m.pose("stand", 0.4); m.socket("handR").add(o); o.position.set(0, -0.13, 0.03); if (S.t < 62) B.stand(m, [-237.05, 104.6], [-237.0, 102.5]); B.go(m, [[-237.0, 102.5]], 0.9, [PK.row, PK.car + 0.75]).then(() => { m.pose("slip", 0.5); return B.wait(0.9); }).then(() => { if (N() !== n) return; o.removeFromParent(); S.slip = null; K.slip(true); return B.wait(1.0); }).then(() => { if (N() !== n) return; m.pose("stand", 0.4); B.go(m, [[-237.2, 106.5], [-237.6, 112], [-237.6, 126]], 1.0).then(() => { m.obj.visible = false; }); }); },
    bus: () => { const n = N(); if (!n.si.bus) busBy(n); cue("drive.bus", () => { }); },
    horses: () => { const n = N(); B.shot("siback"); eye(n.M, K.V(-246, 1.0, 96, new V3()), 5); },
    /** The bag is open; she holds one out. */
    candy: async () => { const n = N(), M = n.M, b = n.her; B.shot("sihand"); M.look(null); b.look(null); cue("bench.bag", () => { }); b.pose("offer", 0.6); const c = n.si.candy = P.box(0.034, 0.018, 0.020, "#e8b23a"); c.add(P.box(0.066, 0.004, 0.012, "#f4d98a")); b.socket("handR").add(c); c.position.set(0.004, -0.095, 0.034); await B.wait(0.9); if (N() === n) { M.look(face(b)); } },
    takes: () => { const n = N(); n.M.pose("benchTake", 0.5); cue("late.foil", () => { }); B.setTimeout_(1.6, () => { if (N() !== n) return; if (n.si.candy) { n.si.candy.removeFromParent(); n.si.candy = null; } n.M.pose("benchEat", 0.5); n.her.pose("sit", 0.6); n.M.look(null); n.her.look(null); B.setTimeout_(5, () => { if (N() === n && n.sat) n.M.pose("bench", 0.7); }); }); },
    shoe: () => { const n = N(), S = n.si; if (!S.bird.g.visible) S.bird.g.position.set(-238.7, G, 104.2); S.bird.g.visible = true; S.bird.come([[-239.1, 103.7], [-239.60, 103.2]]); B.shot("sishoe"); for (const f of [n.M, n.L, n.her]) f.look(S.bird.g); },
    thin: () => { const n = N(); B.shot("sialong"); n.her.look(face(n.M)); n.M.look(null); B.setTimeout_(1.6, () => { if (N() === n) n.M.look(face(n.her)); }); }, them: () => { const n = N(); n.L.look(face(n.M)); }, off: () => { const n = N(); for (const f of [n.M, n.L, n.her]) f.look(null); },
    /** She looks round at Lulu; it's over. */
    done: () => { const n = N(); B.shot("sirow", 0); n.M.look(face(n.L)); n.L.look(face(n.M)); },
    ends: () => { const n = N(); n.si.on = false; facts().sat = 0; n.her.look(null); n.her.feel("away"); n.her.pose("hands", 0.7); },
};
export const ACT = {
    sisoon: () => void begin("soon"), silook: on => { const n = N(); B.shot(n.kind === "cake" ? "simid" : "siher"); if (on) n.M.look(face(n.L)); }, silulu: () => B.shot("silu"),
    /** The wood beside her: there's room. */
    sipats: () => { const n = N(), w = K.V(AT.edge[0] + 0.12, 0.6, AT.edge[1] + 0.02, new V3()); B.shot("sicome"); n.si.pat = { t: 0, h: { x: w.x, y: w.y, z: w.z, w: 0, left: false } }; cue("late.pat", () => { }); },
    siask: () => { const n = N(), L = n.L; if (n.name !== "sicome") B.shot("sicome", 0.8); if (n.edge) { n.edge = false; } n.M.look(face(L)); L.look(face(n.M)); ASK.ask([["with", ANSWER.with], ["back", ANSWER.back]], { spots: [{ id: "edge", at: K.V(AT.edge[0] + 0.1, 0.62, AT.edge[1] + 0.05, new V3()) }] }); },
    /** Up, and off with her: to the car, or down the path to where it stands. */
    siwith: async () => {
        const n = N(), M = n.M, L = n.L; facts().came = "back"; facts().sat = 0; n.si.on = false; M.hand = null; n.si.pat = null; M.look(face(L)); n.si.slide = null; await M.rise(1.4); n.sat = false; if (n.kind === "soon" || n.edge) n.her.look(face(M)); L.look(null); M.look(null); if (n.edge) { n.edge = false; L.pose("stand", 0.5); B.stand(L, [AT.edge[0] + 0.75, AT.edge[1] + 0.1], AT.door); }
        if (facts().foot && n.kind === "soon") { B.shot("siback", 1.2); B.go(L, [[-238.7, 102.0], [-239.2, 96], [-239.4, 80]], 1.45); B.go(M, [[-239.3, 101.2], [-239.9, 95], [-239.9, 80]], 1.25); await B.wait(3.4); await fade(1, 0.7); return; }
        B.shot("sigoes"); B.go(L, [[-237.2, 104.9], [-235.9, 105.2], [-234.6, 103.6]], 1.7); await into(); if (n.kind === "soon") await fade(1, 0.6);
    },
    /** She was sent off again: the same as at the hydrant. */
    sigo: async () => { const n = N(); if (facts().foot) { const L = n.L; n.M.look(null); L.look(null); B.go(L, [[-239.2, 96], [-239.4, 80]], 1.7); await B.wait(2.6); await fade(1, 0.6); return; } await B.ACT.bcgo(); await fade(1, 0.5); },
    silit: () => fade(0, 0.7), sidark: () => fade(1, 0.5),

    // ── D ──
    sicake: () => { const n = begin("cake"), S = n.si, t = ctx.car.tilt; const a = KIT.carton(), b = KIT.carton(); a.position.set(-0.42, 0.60, -1.02); b.position.set(-0.40, 0.86, -1.04); a.rotation.y = -0.05; b.rotation.y = 0.14; t.add(a, b); const w = S.tower = KIT.tower(); COAT.set({ squashed: true }); w.position.set(0, 0.205, 0); w.rotation.y = 0.2; COAT.seated().add(w); S.kit = [a, b, w]; const f = S.acc = FOLK.accordion(); f.ride(ctx.car); f.look(face(n.M)); },
    /** She's past her already, and sits. The tower comes on her lap. */
    siseat: async () => { const n = N(), M = n.M; facts().came = "back"; n.sat = false; await M.rise(0.9); if (N() !== n) return; M.look(null); B.shot("sigoes"); n.L.look(face(M)); await into(true); },
    // ── E ──
    siparty: async () => { facts().again = 1; const n = begin("party"); if (facts().rg || facts().link === "hundred") n.L.confetti(true);          // (it stays in her hair)
        n.si.lamps = lamps(n.T.town.root, n.T.spot); const q = n.si.lamps.light; q.position.set(-240.3, 2.95, PK.bench[1] - 1.1); q.intensity = 3.2; q.color.set("#fff1d6"); q.distance = 13; },
    siup: () => { const n = N(), M = n.M; facts().came = "back"; M.look(null); M.rise(1.0).then(() => { if (N() !== n) return; n.sat = false; B.go(M, [[-239.3, 103.0]], 0.9, SI.lu).then(() => { if (N() === n) M.look(face(n.L)); }); }); },
    sioff: async () => { B.shot("sigoes"); N().L.look(face(N().M)); await into(); await B.wait(0.6); await fade(1, 0.8); },

    // ── F ──
    sidown: async t => { await bird(); return down(t || 0); }, sisee: (k, ...a) => SEE[k](...a), sisaid: t => { N().si.past = t; },
    siup5: async () => { const n = N(); n.si.on = false; n.si.up = false; n.si.moved = false; for (const f of [n.M, n.her]) f.look(null); await Promise.all([B.ACT.bcstand(), B.wait(0.5).then(() => { if (N() === n) slide(false); })]); },
};
/** To her door, which opens; in, and it shuts. lap: with the tower. */
async function into(lap) {
    const n = N(), M = n.M, L = n.L, D = ctx.carDoors, car = ctx.car.model; if (D && D.has(car, -1)) D.swing(car, -1, 1, 0.45); cue("late.frontdoor", () => A.sfxCarDoor("open")); await B.go(M, [[-238.0, 102.45], [-237.5, 102.1]], 1.25, [PK.row, 102.0]); if (D && D.has(car, -1)) D.set(car, -1, 0); if (N() !== n) return;
    M.go = null; COAT.unseat(); M.wear({ coat: false, bag: true }); mirelTo("car"); M.look(null); n.out = false; if (lap) { const w = n.si.tower; w.removeFromParent(); w.position.set(0, 0.36, 0.18); w.rotation.set(0, 0.2, 0); world.seat.add(w); n.out = true; n.front = true; root(L); B.stand(L, [-237.0, 104.4], [PK.row, 102]); }
    B.shot("silap"); cue("bench.door", () => A.sfxCarDoor("shut")); if (!lap) { B.luluIn(); await B.wait(1.0); return; } M.look(face(L)); B.go(L, [[-236.6, 104.95], [-235.4, 105.05], [-234.5, 103.2], [-234.45, 101.9]], 2.6); await B.wait(2.0); n.out = false; n.front = false; B.luluIn(); L.look(face(M)); cue("bench.door", () => A.sfxCarDoor("shut")); await B.wait(1.1); M.look(null); L.look(null); await B.wait(0.5);
}
const root = f => N().T.town.root.add(f.obj);
const past = t => () => { const n = N(); return !!n && !!n.si && n.si.t >= t; }, link = k => () => facts().link === k, MARK = [0, 7, 21, 36, 62, 92, 104, 122, 146, 183, 216, 240, 297];
export const COND = { sistays: () => { const n = N(), up = moves(); if (n && n.si) { n.si.up = false; if (up) { n.si.on = false; stick(false); } } return !up; }, sifoot: () => !!facts().foot, silsheets: link("sheets"), silchase: link("chase"), silgetz: link("getz"), silhundred: link("hundred") };
for (const t of MARK) { COND["si" + t] = past(t); COND["sipast" + t] = () => past(t)() || !!N() && !!N().si && N().si.past >= t; }
/** One stretch of the five minutes: it begins at second t; whoever had got up in between doesn't hear it again. */
const at = (t, next, steps) => ["if", "sipast" + next, [], [["until", "si" + t], ["do", "sisaid", next], ...steps]], see = (k, ...a) => ["go", "sisee", k, ...a];
/** Between two blocks nobody talks for fifteen to twenty-five seconds; what's answered is answered then. */
const MIN12 = [at(0, 7, [see("over"), "moveover"]), at(7, 21, [see("row"), "writingit"]), at(21, 36, [see("bird"), 3.2, "mypigeon", 0.4, "apigeon", 1.4, "everyday", 0.3, "knowsbread"]), at(36, 62, [see("off"), see("birdon"), see("row"), 5, see("slip"), 8.5, see("row")]),
    at(62, 92, [see("horses"), 1.2, "horses", 0.4, "neverhorses", 1.0, "bucket", 2, see("off"), 7, see("row")]), at(92, 104, ["brownone", 1.4, "weresix"]), at(104, 122, [see("row"), see("bus")])];
const MIN35 = [at(122, 146, [see("thin"), 0.8, "gotthin", 1.0, see("them"), 5.0, see("off"), 5, see("back")]), at(146, 183, [see("thin"), 0.8, "everybodythin", 1.6, "notthin", 2.0, see("off"), 9, see("row")]), at(183, 216, [see("candy"), 0.8, "takecandy", 0.3, "whatkind", 0.5, "honeykind", see("takes")]), at(216, 240, [see("shoe"), 5.4, "neverdoes", 0.5, "hascrumbs", 2.5, see("off")]), at(240, 297, [see("long")]),
    ["until", "si297"], see("done"), 0.6, "isthatfive", 0.4, "thatsfive", 1.4, "thoughtlonger", 1.2, see("ends"), 1.6];
const to = [["if", "silsheets", [["beat", "sheets"]]], ["if", "silchase", [["beat", "chase"]]], ["beat", "getz"]];
/** Nothing said for a while: she sits down. */
const ask3 = [["do", "siask"], ["until", "bcanswered", [[30, ["do", "bcedge"]]]]];
export const BEATS = [
    { id: "soon", from: { place: "alone", mirel: "none" }, enter: "sisoon", steps: [0.9, ["do", "silook", 1], "wasquick", ["do", "silulu"], 0.2, "werecoins", ["do", "silook"], 0.3, "whatdidyou", "pickedup", 0.9, "mgood", 0.8, ["do", "sipats"], 0.9, "threeleft", 0.4, ["beat", "again"]] },
    { id: "again", from: { place: "alone", mirel: "none" }, enter: "siagain", steps: [...ask3, ["if", "bcedged", [["beat", "three"]]], ["if", "bccame", ["comewith", 0.3, "foundspot", ["do", "siwith"], ["go", "silit"], ...to]], "backinfive", ["do", "bchalf"], 1.5, "sure", 0.4, ["do", "sigo"], ["go", "silit"], ...to] },
    { id: "three", from: { place: "alone", mirel: "none" }, enter: "siagain", steps: [["do", "sidown", SI.from3], ["while", "sistays", [...MIN35, ["if", "sifoot", ["whereyourcoins"], ["cometoo"]], ["do", "siwith"], ["go", "silit"], ...to], [["do", "siup5"], ["beat", "again"]]]] },
    { id: "cake", from: { place: "sigold", mirel: "none" }, enter: "sicake", steps: [0.9, ["do", "silook", 1], 0.3, "smellchoc", ["do", "silulu"], 0.2, "toldfive", ["do", "silook"], 0.7, ["go", "siseat"], "sowhyhere", ["until", "siin"], 0.6, ["do", "sidark"], ["go", "silit"], ["beat", "minutes"]] },
    { id: "party", cut: true, from: { place: "sidusk", mirel: "none" }, enter: "siparty", steps: [0.9, ["do", "silook", 1], 0.5, "ataparty", ["do", "silulu"], 0.4, "ileft", ["do", "silook"], 0.4, "whoseparty", 0.2, "dontknowwhose", 0.5, ["go", "siup"], 1.5, ["do", "sishow"], "haskugel", 0.7, ["do", "sioff"], ["if", "silhundred", [["beat", "hundred"]]], ["beat", "ring"]] },
];
/** F from 3.1, all of it. */
export const FIVE = { id: "five", from: { place: "seated", mirel: "car" }, steps: [["do", "sidown", 0], ["while", "sistays", [...MIN12, ...MIN35, "cometoo", ["do", "siwith"], ["do", "bcwith"], ["do", "sbgo"], ["beat", "withher"]], [["do", "siup5"], ["beat", "answer"]]]] };
COND.siin = () => { const n = N(); return !!n && n.name === "silap" && n.inn && !n.out; };
ACT.sishow = () => B.shot("sicome", 0);
ACT.siagain = () => { const n = N(); if (!n || !n.si) { begin("soon"); N().L.go = null; B.stand(N().L, SI.lu, AT.seat); } };
const make = o => ({ need: () => Promise.all([B.need(), ensureModels(["town_mw_pigeon", "foot_bus"]), FOLK.ready("accordion")]), make: W => B.make(W, { mirel: "bench", nobody: true, clear: BACK.clear, ...o }) });
/** The hour she left at: before the first dance, out of the ring, or out of the street. */
const LATE = make({ sky: SI.sky.party, night: true });
export const PLACES = { sigold: make({ sky: SI.sky.cake }), sidusk: { need: LATE.need, make: W => (facts().link === "hundred" ? make({ sky: "night", night: true }) : facts().rg ? make({ sky: SI.sky.danced, night: true }) : LATE).make(W) } };
/** (the pigeon comes in "five", which begins in the place of the scene before: whoever starts there needs it too) */
export const bird = () => ensureModels(["town_mw_pigeon"]);
setTimeout(() => ensureModels(["town_mw_pigeon"]).catch(() => { }), 4000);
