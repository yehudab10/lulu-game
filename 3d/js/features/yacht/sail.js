// features/yacht/sail.js — 🧭 SHE STEERS IT: slow, huge, with a horn that sets off every car alarm in Brooklyn (ci/yacht step 2).
// A trip is a foot script (as Coney's rides): her walking place stays at the wheel in the berth, the ship and her figure go. How it moves and
// what it runs into: sea.js (pure). Out here: the buoys and their arches, the wake, the light, Manhattan far off, the calm man in his tiny
// sailboat, the captain's remarks, three views, the horn. Built when a trip starts, freed when the ship leaves the berth's list or she does.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { css } from "../../core/ctx.js";
import { input, addTouchButton, rumble } from "../../input.js";
import { dissolve } from "../../core/transition.js";
import { Parts, person as figure, tile } from "../coney/kit.js";
import { how, calm as calmScreen } from "../coneypark/kit.js";
import { ORIGIN } from "../coney/layout.js";
import { BERTH, WHO, L, TRIAL, SEA_SAY as T } from "./data.js";
import { SHIPS, HELM, Y, halfAt } from "./decks.js";
import * as SEA from "./sea.js";
import { B, addPiece, action, put, refresh, WX, WZ } from "./berth.js";
import { S, shut, next, pick, note } from "./index.js";
import { PP, luluSays } from "./people.js";
import { BK } from "./broker.js";
import * as SND from "./sound.js";

export const SL = { on: false, K: null, M: null, g: null, view: 0, yaw: 0, pitch: 0, c: null, l: null, horns: 0, hornT: 0, sayT: 0, log: [], auto: false, others: [], force: {}, phase: "", shot: null };          // shot(cam, dt) → true: somebody else holds the lens for a moment (features/outwork: a party on her decks)
ctx.addActivity("sail", () => SL.on);          // (at the wheel she is busy: nobody robs, rings or stops her out there)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const _v = new THREE.Vector3(), _l = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
const cap = () => PP.list.captain && PP.list.captain.p && PP.list.captain.p.obj;
const capSays = (t, s = 3.4) => { const o = cap(); if (o && ctx.foot.say) ctx.foot.say(o, t, s); SL.sayT = 4.5; };
/** Somebody has something to say, if nobody just did. */
const chat = (f, gap = 0) => { if (SL.sayT > gap) return false; f(); return true; };

// ── the wheel on its desk: always there, it turns when she turns it ──
addPiece("wheel", b => {
    if (!b.ship) return {}; const g = new THREE.Group(), P = new Parts(), o = { look: "shiny" }; g.position.set(33.72, Y.fly + 1.28, 0); g.rotation.z = 0.24; const w = SL.wheel = new THREE.Group();
    const ring = new THREE.TorusGeometry(0.36, 0.035, 7, 22); ring.rotateY(Math.PI / 2); P.add(ring, "#7B4B2A"); const hub = new THREE.CylinderGeometry(0.07, 0.07, 0.12, 10); hub.rotateZ(Math.PI / 2); P.add(hub, "#C9A227", "shiny"); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; P.box(0.035, 0.94, 0.035, 0, 0, 0, "#8D5A33", { rx: a, ...(k > 3 ? {} : {}) }); if (k >= 4) break; } P.build(w, b.M); g.add(w); b.ship.add(g);
    return { tick(dt) { const want = SL.on && SL.K ? SL.K.rud * 2.6 : 0; w.rotation.x += (want - w.rotation.x) * Math.min(1, dt * 6); }, dispose() { SL.wheel = null; } };
});
// ── ✋ at the wheel ──
addPiece("helm", b => {
    if (!b.ship) return {}; const own = b.who.kind === "mine", acts = [], at = { u: HELM.u - 1.1, v: 0, y: HELM.y, r: 1.5 };
    if (own && S.crewGone) acts.push(action(Object.assign({ id: "helmNo", always: true, label: "🧭 THE WHEEL", act: () => luluSays(L.helm.noCrew, 3.4) }, at)));
    else if (b.who.kind !== "friend") { acts.push(action(Object.assign({ id: "helm", label: () => (own ? "🧭 " + L.helm.mine : "🧭 " + L.helm.sale(TRIAL)), can: () => !SL.on && !PP.busy, act: () => cast() }, at))); acts.push(action(Object.assign({ id: "helmHoly", always: true, label: "🧭 THE WHEEL", can: () => shut(), act: () => luluSays(L.helm.shabbos, 3.6) }, at))); }
    return { dispose() { for (const a of acts) a(); } };
});
BK.trial = [() => ({ label: L.rows.trial(TRIAL), act: async () => { const { say } = await import("../../core/dialog.js"); if (wallet.coins < TRIAL) { await say(WHO.knotkin.name, pick(L.broke(TRIAL)), { emoji: WHO.knotkin.emoji, color: WHO.knotkin.color }); return false; } await say(WHO.knotkin.name, L.trial[0], { emoji: WHO.knotkin.emoji, color: WHO.knotkin.color }); dissolve(() => put(HELM.u - 1.6, 0.2, HELM.y, Math.PI / 2)); setTimeout(() => cast(), 500); return true; } })];

// ══ what's out there ══
function buoyGeo(P, c) { P.cyl(0.9, 1.25, 1.1, 0, 0.45, 0, c, 12); P.cyl(1.3, 1.3, 0.25, 0, 0.1, 0, "#37474F", 12); for (let k = 0; k < 3; k++) { const a = k * 2.094; P.box(0.1, 2.3, 0.1, Math.cos(a) * 0.5, 2.0, Math.sin(a) * 0.5, c, { rz: Math.cos(a) * 0.2, rx: -Math.sin(a) * 0.2 }); } P.sphere(0.32, 0, 2.2, 0, "#C9A227", { look: "shiny", seg: 8 }); P.cone(0.45, 0.8, 0, 3.5, 0, c, 8); P.sphere(0.16, 0, 4.0, 0, "#FFF3C4", { look: "bulb", seg: 6 }); }
function build() {
    if (SL.g) return; const g = SL.g = new THREE.Group(), M = B.M, G = SEA.GATES; g.name = "Yacht_sea"; B.root.add(g);
    // the buoys: red on the right going out, green on the left, two meshes a colour; an arch of light from one to the other
    SL.buoys = [0, 1].map(s => { const h = new THREE.Group(), P = new Parts(); buoyGeo(P, s ? "#D8322B" : "#1E9E57"); P.build(h, M); const out = h.children.map(m => { const i = new THREE.InstancedMesh(m.geometry, m.material, G.length); i.frustumCulled = false; i.name = "Yacht_buoys"; g.add(i); return i; }); return out; }); SL.dip = G.flatMap(() => [0, 0]);
    SL.arch = new THREE.Mesh(new THREE.TorusGeometry(1, 0.028, 6, 40, Math.PI), new THREE.MeshBasicMaterial({ color: "#FF4FA3", transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false, fog: false })); SL.arch.name = "Yacht_arch"; SL.arch.renderOrder = 4; g.add(SL.arch);
    // the light, close up (Coney's own shore draws the tower); Manhattan, hazy; the green lady and her ice cream
    { const P = new Parts(), R = (s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647)(77); for (let i = 0; i < 64; i++) { const z = 250 + R() * 520, d = R(), h = 40 + R() * 95 * (1 - Math.abs(z - 510) / 420), w = 14 + R() * 18; P.box(w, h, w * (0.8 + R() * 0.5), -960 - d * 120, h / 2, z, ["#8FA3B5", "#A9B7C4", "#7C8FA3", "#B8A999"][i % 4]); if (i % 5 === 0) P.box(3, h * 0.3, 3, -960 - d * 120, h * 1.13, z, "#8FA3B5"); for (let k = 0; k < 5; k++) P.box(0.4, 2.4, 2.4, -960 - d * 120 + w / 2 + 0.2, 8 + R() * (h - 14), z + (R() - 0.5) * w * 0.8, "#FFE3A3", { look: "bulb" }); }
        const gx = -690, gz = 585, C = "#7FB8A4"; P.cyl(22, 30, 5, gx, 0.5, gz, "#6F7A5F", 12); P.box(13, 15, 13, gx, 9, gz, "#CDBFA6"); P.cyl(3.2, 5.2, 20, gx, 26, gz, C, 9); P.sphere(2.4, gx, 38, gz, C, { seg: 9 }); for (let k = -3; k <= 3; k++) P.cone(0.4, 2.6, gx + Math.sin(k * 0.4) * 2.4, 41, gz + Math.cos(k * 0.4) * 1, C, 4); P.cyl(0.8, 0.9, 13, gx + 1, 42, gz + 4.6, C, 7, { rx: 0.22 }); P.cone(1.7, 4.2, gx + 1, 49.5, gz + 6.4, "#E0A458", 8); { const L0 = P.lists.solid, c = L0[L0.length - 1]; c.translate(0, -49.5, 0); c.scale(1, -1, 1); const I = c.attributes.position, N = c.attributes.normal; for (let i = 0; i < I.count; i += 3) for (const A of [I, N]) { const a = [A.getX(i), A.getY(i), A.getZ(i)]; A.setXYZ(i, A.getX(i + 1), A.getY(i + 1), A.getZ(i + 1)); A.setXYZ(i + 1, ...a); } for (let i = 0; i < N.count; i++) N.setY(i, -N.getY(i)); c.translate(0, 49.5, 0); } P.sphere(1.9, gx + 1, 52.6, gz + 6.4, "#F8BBD0", { seg: 9 }); P.sphere(1.3, gx + 1, 54.6, gz + 6.4, "#FFF3E0", { seg: 8 }); P.build(g, M); }
    // the calm man: a tub, one sail with a patch, a hat, a glass of tea
    { const c = SL.boat = new THREE.Group(), P = new Parts(); const hull = new THREE.SphereGeometry(1, 14, 6, 0, 6.3, Math.PI / 2, Math.PI / 2); hull.scale(1.9, 0.75, 0.85); hull.translate(0, 0.62, 0); P.add(hull, "#C1713A"); P.box(3.5, 0.08, 0.1, 0, 0.64, 0.74, "#8D5A33"); P.box(3.5, 0.08, 0.1, 0, 0.64, -0.74, "#8D5A33"); P.box(2.9, 0.05, 1.3, 0, 0.42, 0, "#A87A47"); P.cyl(0.05, 0.06, 4.2, 0.35, 2.6, 0, "#7B4B2A", 6);
        for (const s of [1, -1]) { const t = new THREE.BufferGeometry(), p = s > 0 ? [0.3, 0.95, 0, 0.3, 4.6, 0, -1.7, 0.95, 0.25] : [0.3, 0.95, 0, -1.7, 0.95, 0.25, 0.3, 4.6, 0]; t.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); t.computeVertexNormals(); P.add(t, "#FFF8E8"); const q = new THREE.PlaneGeometry(0.4, 0.4); if (s < 0) q.rotateY(Math.PI); q.translate(-0.35, 2.0, 0.12 + s * 0.02); P.add(q, "#F48FB1"); }
        figure(P, 1.05, 0, -Math.PI / 2, { sit: true, y: 0.12, top: "#ECEFF1", bottom: "#5D4037", hair: "#E0E0E0", hat: "#E8D9B0", seed: 3 }); P.cyl(0.05, 0.04, 0.13, 0.62, 0.92, 0.28, "#C77B30", 8, { look: "shiny" }); P.build(c, M); c.name = "Yacht_calm"; g.add(c); }
    // the wake: two arms of foam that open behind her; the bow's own wave along the sides
    const foam = SL.foam = tile(256, 64, g2 => { for (let i = 0; i < 120; i++) { const x = Math.random() * 256, y = 6 + Math.random() * 52, l = 12 + Math.random() * 34; g2.strokeStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.55})`; g2.lineWidth = 2 + Math.random() * 4; g2.beginPath(); g2.moveTo(x, y); g2.quadraticCurveTo(x + l / 2, y + (Math.random() - 0.5) * 12, x + l, y); g2.stroke(); } }, 1, 1, true);
    SL.foamMat = new THREE.MeshBasicMaterial({ map: foam, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 });
    const N = 64, w = SL.wake = { N, pts: [], t: 0 }, bg = new THREE.BufferGeometry(); w.pos = new Float32Array(N * 6 * 3); w.uv = new Float32Array(N * 6 * 2); w.col = new Float32Array(N * 6 * 4); const idx = []; for (let i = 0; i < N - 1; i++) for (const s of [0, 2, 4]) { const a = i * 6 + s, b = a + 1, c = a + 6, d = c + 1; idx.push(a, b, c, b, d, c, a, c, b, b, c, d); }
    bg.setAttribute("position", new THREE.BufferAttribute(w.pos, 3)); bg.setAttribute("uv", new THREE.BufferAttribute(w.uv, 2)); bg.setAttribute("color", new THREE.BufferAttribute(w.col, 4)); bg.setIndex(idx); w.mesh = new THREE.Mesh(bg, SL.foamMat); w.mesh.frustumCulled = false; w.mesh.renderOrder = 2; w.mesh.name = "Yacht_wake"; g.add(w.mesh);
    // Brooklyn's car alarms: orange lamps blinking along the avenue and in every street behind it
    { const n = 90, p = new Float32Array(n * 3), c = SL.alarmCol = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = -230 + ((i * 97) % 490); p[i * 3 + 1] = 1.0 + (i % 4) * 0.5; p[i * 3 + 2] = i % 3 ? 4 + (i % 7) * 9 : -8 - (i % 5) * 9; } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(p, 3)); q.setAttribute("color", new THREE.BufferAttribute(c, 3)); const dot = document.createElement("canvas"); dot.width = dot.height = 32; const x = dot.getContext("2d"), r = x.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, "#fff"); r.addColorStop(0.35, "rgba(255,255,255,.8)"); r.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 32, 32); SL.dot = new THREE.CanvasTexture(dot); SL.alarm = new THREE.Points(q, new THREE.PointsMaterial({ size: 7, map: SL.dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); SL.alarm.name = "Yacht_alarms"; SL.alarm.visible = false; SL.alarm.frustumCulled = false; g.add(SL.alarm); }
    g.visible = false;
}
function unbuild() { const g = SL.g; if (!g) return; g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); SL.foam.dispose(); SL.foamMat.dispose(); SL.arch.material.dispose(); SL.alarm.material.dispose(); SL.dot.dispose(); SL.g = SL.wake = SL.boat = SL.arch = SL.alarm = SL.buoys = null; }
on("coney:gone", () => { SL.on = false; SL.phase = ""; document.body.classList.remove("yacht-sail"); unbuild(); });

/** The ship where K says it is, leaning into its turn. */
function place(K, t) {
    const S0 = SHIPS[K.tier], d = S0.L * SEA.PIVOT, sh = B.ship, k = calmScreen() ? 0.25 : 1; if (!sh) return; sh.rotation.order = "YXZ";
    sh.position.set(K.x - Math.cos(K.a) * d, Math.sin(t * 0.7) * 0.12 * k, K.z - Math.sin(K.a) * d); sh.rotation.set((K.turnRate * K.v * 0.03 + Math.sin(t * 0.53) * 0.006) * k, -K.a, (Math.sin(t * 0.61) * 0.004 + clamp((K.v - (SL.v0 || 0)) * 0.006, -0.035, 0.035)) * k); SL.v0 = (SL.v0 || 0) + (K.v - (SL.v0 || 0)) * 0.05; sh.updateMatrixWorld(true);
    if (B.shade) { B.shade.position.set(sh.position.x, 0, sh.position.z); B.shade.rotation.y = -K.a; }
}
function wake(K, dt, t) {
    const w = SL.wake, S0 = SHIPS[K.tier]; w.t -= dt; const st = SEA.at(K, 2), go = Math.max(0, K.v) / 13; if (w.t <= 0) { w.t = 0.3; w.pts.unshift({ x: st.x, z: st.z, a: K.a, k: go, age: 0 }); if (w.pts.length > w.N) w.pts.pop(); }
    let len = 0; for (let i = 0; i < w.N; i++) { const q = i === 0 ? { x: st.x, z: st.z, a: K.a, k: go, age: 0 } : w.pts[Math.min(i - 1, w.pts.length - 1)] || { x: st.x, z: st.z, a: K.a, k: 0, age: 0 }; if (i && i - 1 < w.pts.length) q.age += dt; const nx = -Math.sin(q.a), nz = Math.cos(q.a), half = S0.w * 0.8 + q.age * 1.5 * q.k, wd = 1.6 + q.age * 0.34, al = i - 1 >= w.pts.length ? 0 : q.k * Math.max(0, 1 - q.age / 17) * (i === 0 ? 0.6 : 1); len += 3;
        const row = [[-half - wd, -half + wd * 0.4], [half - wd * 0.4, half + wd], [-S0.w * 0.7, S0.w * 0.7]]; row.forEach(([a, b], r) => { for (const [e, o] of [[0, a], [1, b]]) { const n = i * 6 + r * 2 + e; w.pos[n * 3] = q.x + nx * o; w.pos[n * 3 + 1] = 0.13 + r * 0.004; w.pos[n * 3 + 2] = q.z + nz * o; w.uv[n * 2] = len / 26 + (r === 2 ? t * 0.02 : 0); w.uv[n * 2 + 1] = e; w.col[n * 4] = w.col[n * 4 + 1] = w.col[n * 4 + 2] = 1; w.col[n * 4 + 3] = al * (r === 2 ? 0.5 * Math.max(0, 1 - q.age / 6) : 0.85); } }); }
    const a = w.mesh.geometry.attributes; a.position.needsUpdate = a.uv.needsUpdate = a.color.needsUpdate = true;
    // (the bow's wave rides along with the ship)
    if (!w.bow && B.ship) { const g = new THREE.BufferGeometry(), pos = [], uv = [], col = [], id = [], n = 16; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const u = S0.L - 7 - (S0.L * 0.62) * i / n, h = halfAt(S0, u) * (u > S0.L - S0.bow ? 0.55 + 0.4 * (S0.L - u) / S0.bow : 0.93); for (const e of [0, 1]) { pos.push(u, 0.15, s * (h - 0.4 + e * (1.0 + i * 0.22))); uv.push(i / 3, e); col.push(1, 1, 1, (1 - i / n) * (e ? 0.55 : 1)); } if (i < n) { const b = (s > 0 ? n + 1 : 0) * 2 + i * 2; id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b, b + 2, b + 1, b + 1, b + 2, b + 3); } } g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(id); w.bowMat = SL.foamMat.clone(); w.bowMat.map = SL.foam; w.bow = new THREE.Mesh(g, w.bowMat); w.bow.renderOrder = 2; w.bow.name = "Yacht_bow"; SL.g.add(w.bow); w.bow.matrixAutoUpdate = false; }
    if (w.bow) { w.bow.matrix.makeRotationY(-K.a).setPosition(B.ship.position.x, 0, B.ship.position.z); w.bow.matrixWorldNeedsUpdate = true; w.bowMat.opacity = clamp(K.v / 9, 0, 1); } SL.foam.offset.x = (SL.foam.offset.x - dt * K.v * 0.02) % 1;
}
function floaters(K, dt, t) {
    const G = SEA.GATES, S0 = SHIPS[K.tier];
    G.forEach((q, i) => { for (const s of [0, 1]) { const o = (s ? 1 : -1) * q.w, x = q.x - Math.sin(q.a) * o, z = q.z + Math.cos(q.a) * o, n = i * 2 + s, p = SEA.inShip(K, x, z), under = p.u > -1 && p.u < S0.L - 4 && Math.abs(p.v) < halfAt(S0, clamp(p.u, 0, S0.L)) + 0.8;
        if (under && !(SL.dip[n] > 0)) { SND.bell(); SL.hitBuoys++; } SL.dip[n] = under ? 1 : Math.max(0, SL.dip[n] - dt * 0.7); const d = SL.dip[n], y = under ? -3.6 : Math.sin(t * 1.1 + n) * 0.18 + (d > 0 ? Math.sin(d * 9) * 1.1 * d : 0); _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(Math.sin(t * 0.9 + n) * 0.09 + d * 0.5 * Math.sin(t * 7), n, Math.cos(t * 0.8 + n) * 0.09)), _s); for (const m of SL.buoys[s]) m.setMatrixAt(i, _m); } });
    for (const s of SL.buoys) for (const m of s) m.instanceMatrix.needsUpdate = true;
    const q = G[K.gate], A = SL.arch; A.visible = !!q; if (q) { A.position.set(q.x, 0.4, q.z); A.rotation.y = -q.a + Math.PI / 2; const w = q.w * (1 + Math.sin(t * 2.4) * 0.012); A.scale.set(w, w * 1.15, w); A.material.opacity = 0.55 + Math.sin(t * 3) * 0.2; }
    // the calm man; past him, he's ahead again two gates on (nobody saw how)
    const M = SL.M, c = SL.boat, up = SEA.calm(M, K, dt); if (up) { SL.met++; const far = () => ctx.foot.say(c, SL.met === 1 ? T.calm[0] : next("calm", T.calm), 3); chat(far, 5); setTimeout(() => { if (SL.on) chat(() => (Math.random() < 0.4 && !S.met.calmC ? (S.met.calmC = 1, capSays(T.calmCaptain, 4)) : luluSays(next("calmL", T.calmLulu), 3)), 2.5); }, 3300); }
    const pm = SEA.inShip(K, M.x, M.z); if (pm.u < -130 && K.gate < G.length - 1) { const n = G[K.gate + 1], m = G[K.gate] || n; if (Math.hypot(n.x - K.x, n.z - K.z) > 210) { M.x = n.x + (m.x - n.x) * 0.35 + 10; M.z = n.z + (m.z - n.z) * 0.35 + 8; M.a = n.a + 0.3; } }
    c.position.set(M.x, Math.sin(t * 1.3) * 0.12 + M.rock * Math.sin(t * 2.6) * 0.5, M.z); c.rotation.set(M.rock * Math.sin(t * 2.1) * 0.5 + Math.sin(t * 0.9) * 0.05, -M.a, M.rock * Math.sin(t * 1.7 + 1) * 0.2, "YXZ");
}
export function horn() {
    if (SL.hornT > 0) return false; SL.hornT = 3.2; SL.horns++; SND.horn(2.4, 0, [1, 0.92, 0.84][SL.K ? SL.K.tier : 0]); rumble(0.5, 0.9, 900);
    const d = SL.K ? Math.max(0, SL.K.z - 160) : 20; if (d < 420) { SND.alarms(5); SL.alarmT = 7.5; } emit("yacht:horn", { at: "sea", n: SL.horns, dist: d }); emit("stat", { id: "yachtHorns", n: 1 });
    setTimeout(() => { if (!SL.on) return; SL.sayT = 0; if (SL.horns % 2) luluSays(next("hornL", T.hornLulu), 2.8); else capSays(next("hornC", T.horn), 3.6); }, 1900); return true;
}

// ══ the trip ══
css("yacht-sail", `
body.yacht-sail #footPad, body.yacht-sail #padHint, body.yacht-sail #touchExtra > button:not([id^="tx_ya"]) { display: none !important; }
body.yacht-sail #stickZone span { visibility: hidden; } body.yacht-sail .foot-chip { display: none !important; }`);
addTouchButton({ id: "yaHorn", emoji: "📯", label: "HORN", action: "honk", visible: () => SL.on && SL.phase === "sail" });
addTouchButton({ id: "yaView", emoji: "🎥", label: "VIEW", action: "camera", visible: () => SL.on && SL.phase === "sail" });
addTouchButton({ id: "yaHome", emoji: "⚓", label: "GO HOME", action: "back", visible: () => SL.on && SL.phase === "sail" });
export function cast(o = {}) {
    const F = ctx.foot && ctx.foot.debug.F, me = F && F.lulu; if (!F || !me || SL.on || !B.ship || shut()) return false; const own = B.who.kind === "mine";
    if (!own) { if (!wallet.spend(TRIAL)) { luluSays(pick(["A hundred and fifty coins of fuel. For an HOUR.", "I can't even afford to turn it on."]), 3); return false; } H.setCoins(wallet.coins); if (ctx.pickup) ctx.pickup.paid("yacht", TRIAL, { what: "your hour at sea", from: "The harbor", secs: 90 }); }
    build(); SL.g.visible = true; SL.on = true; SL.phase = "cast"; const K = SL.K = SEA.begin(B.S.id); SL.M = { x: 178, z: 318, a: 1.2, rock: 0 }; Object.assign(SL, { t: 0, pt: 0, view: SL.view || 0, yaw: 0, pitch: 0, c: null, l: null, horns: 0, hornT: 0, sayT: 0, met: 0, hitBuoys: 0, alarmT: 0, v0: 0, tried: !own, lookT: 0, own }); SL.wake.pts.length = 0; SL.dip.fill(0);
    if (SL.wake.bow) { SL.wake.bow.geometry.dispose(); SL.wake.bow.removeFromParent(); SL.wake.bow = null; }
    B.away = "sailing"; if (B.plank) B.plank.visible = false; document.body.classList.add("yacht-sail"); 
    const ok = ctx.foot.script({ noPickups: true, footY: HELM.y, pet: () => (SL.petBy ? SL.petBy(1319) : null), update: (dt, P) => tick(dt, P || {}, me, F), camera: dt => camera(dt, me), abort: () => done(me, F, true) });
    if (!ok) { done(me, F, true); return false; }
    SND.horn(1.4, 0.1); setTimeout(() => SND.splash(0.8), 700); capSays(next("cast", T.cast), 3.4); emit("yacht:cast", { own }); return true;
}
function tick(dt, P, me, F) {
    const K = SL.K; SL.t += dt; SL.pt += dt; SL.hornT -= dt; SL.sayT -= dt; F.pos.set(WX + HELM.u - 1.05, 0, WZ); F.y = HELM.y;
    if (SL.phase === "cast") {
        const k = ease(SL.pt / 4.2), z = BERTH.z + SEA.OUT * k; Object.assign(K, { z, v: 0 }); place(K, SL.t); her(me, dt, K); floaters(K, dt, SL.t); wake(K, 0, SL.t);
        if (SL.pt > 4.2 || (SL.pt > 0.8 && (P.confirm || P.back))) { K.z = BERTH.z + SEA.OUT; SL.phase = "sail"; SL.pt = 0; SL.c = null; if (ctx.cam.blend) ctx.cam.blend(0.9); chat(() => luluSays(pick(T.lulu.start), 3)); how(T.how); }
        return true;
    }
    if (SL.phase === "sail") {
        const st = SL.auto ? SEA.pilot(K) : { x: input.moveX || 0, y: input.moveY || 0 }; let end = false;
        for (const e of SEA.step(K, dt, st, SL.others)) {
            SL.log.push(e.id); if (SL.log.length > 80) SL.log.shift();
            if (e.id === "gate") { SND.tone(784, 0.12, "triangle", 0.08); SND.tone(1175, 0.25, "triangle", 0.08, 0, 0.1); rumble(0.2, 0.4, 160); SL.sayT = Math.min(SL.sayT, 1); chat(() => (e.n === 4 ? capSays(T.halfway, 4.4) : e.n === 5 ? capSays(T.lady, 4) : e.n % 2 ? luluSays(next("gateL", T.lulu.gate), 2.6) : capSays(next("gateC", T.gate), 3.2)), 1.2); }
            else if (e.id === "missed") chat(() => capSays(next("missed", T.missed), 3.2), 1);
            else if (e.id === "hit") hit(e, K);
            else if (e.id === "free") { SL.sayT = 0; capSays(T.free, 4); }
            else if (e.id === "edge") chat(() => capSays(next("edge", T.edge), 3.6), 2);
            else if (e.id === "home") end = true;
        }
        if (P.honk) horn(); if (P.camera) { SL.view = (SL.view + 1) % 3; SL.c = null; SND.tone(660, 0.05, "square", 0.04); if (ctx.cam.blend) ctx.cam.blend(0.6); }
        place(K, SL.t); her(me, dt, K); floaters(K, dt, SL.t); wake(K, dt, SL.t); blink(dt); if (SL.t > 26 && !SL.said) { SL.said = true; chat(() => luluSays(pick(T.lulu.view), 3)); } if (SL.sayT < -34) { SL.sayT = 0; capSays(next("captain", L.captain), 4.4); }
        if (end || (P.back && SL.pt > 1)) { SL.phase = "home"; SL.pt = 0; how(""); SL.sayT = 0; capSays(next("home", T.home), 3); }
        return true;
    }
    if (SL.phase === "home") { SEA.step(K, dt, SEA.pilot(K), SL.others); place(K, SL.t); her(me, dt, K); floaters(K, dt, SL.t); wake(K, dt, SL.t); blink(dt); if (SL.pt > 2.4) dissolve(() => { SL.phase = "dock"; SL.pt = 0; SL.c = null; SL.v0 = 0; Object.assign(K, { x: BERTH.x + SHIPS[K.tier].L * SEA.PIVOT, z: BERTH.z + 15, a: 0, c: 0, v: 0, turnRate: 0 }); SL.wake.pts.length = 0; }); return true; }
    if (SL.phase === "dock") { const k = ease(SL.pt / 3.6); K.z = BERTH.z + 15 * (1 - k); place(K, SL.t); her(me, dt, K); wake(K, 0, SL.t); if (SL.pt > 2.9 && !SL.bump) { SL.bump = true; SND.creak(); SND.splash(0.6); } if (SL.pt > 4.2) { done(me, F, false); return false; } return true; }
    return false;
}
/** She's at the wheel, both hands on it. */
function her(me, dt, K) {
    const o = me.obj; _p.set(HELM.u - 1.05, HELM.y + 0.01, 0); B.ship.localToWorld(_p); o.position.copy(_p); o.rotation.set(0, Math.PI / 2 - K.a, 0); _v.set(33.62, HELM.y + 1.3, K.rud * 0.12); B.ship.localToWorld(_v); me.hand = { x: _v.x, y: _v.y, z: _v.z, w: 0.95, lean: 0.03 }; me.update(dt, {});
}
function hit(e, K) {
    SND.crunch(clamp(e.sp / 8, 0.5, 1.3)); rumble(0.9, 0.9, 420); SL.shake = calmScreen() ? 0 : clamp(e.sp / 9, 0.25, 1); SL.sayT = 0; const l = T.hit[e.what] || T.hit.any; capSays(next("hit:" + e.what, l), 3.8); splinters(e); note("hit", { what: e.what, cost: e.cost }); emit("yacht:hit", { what: e.what, speed: e.sp, cost: e.cost });
    if (e.what === "pier") setTimeout(() => { if (SL.on && B.root) { _a.position.set(ORIGIN.x + e.x, 1, ORIGIN.z + e.z); _a.updateMatrixWorld(true); ctx.foot.say(_a, next("fisher", T.fisher), 3); } }, 900);
}
const _a = new THREE.Object3D();
/** Planks and paint in the air (a handful, gone in two seconds). */
function splinters(e) {
    const n = 14, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.08, 0.22), new THREE.MeshLambertMaterial(), n), c = new THREE.Color(), list = Array.from({ length: n }, (_, i) => ({ x: e.x, y: 0.8 + Math.random(), z: e.z, vx: (Math.random() - 0.5) * 9, vy: 4 + Math.random() * 5, vz: (Math.random() - 0.5) * 9, r: Math.random() * 6, w: (Math.random() - 0.5) * 12, s: 0.5 + Math.random() })); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(e.what === "pier" ? ["#A9835C", "#94704C", "#B99670"][i % 3] : ["#FFFFFF", "#FF4FA3", "#EDEDE6"][i % 3])); m.frustumCulled = false; SL.g.add(m); (SL.bits || (SL.bits = [])).push({ m, list, t: 0 });
}
function blink(dt) {
    for (const b of SL.bits || []) { b.t += dt; b.list.forEach((q, i) => { q.vy -= 12 * dt; q.x += q.vx * dt; q.y = Math.max(0.12, q.y + q.vy * dt); q.z += q.vz * dt; if (q.y <= 0.13) { q.vx *= 0.9; q.vz *= 0.9; q.w *= 0.9; } q.r += q.w * dt; _m.compose(_v.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.r, q.r * 0.7, 0)), _s.setScalar(q.s * clamp((4 - b.t) / 1.2, 0.001, 1))); b.m.setMatrixAt(i, _m); }); _s.setScalar(1); b.m.instanceMatrix.needsUpdate = true; if (b.t > 4) { b.m.removeFromParent(); b.m.geometry.dispose(); b.m.material.dispose(); b.dead = true; } } if (SL.bits) SL.bits = SL.bits.filter(b => !b.dead);
    SL.alarmT -= dt; const on = SL.alarmT > 0 && SL.alarmT < 7; if (SL.alarm.visible !== on) SL.alarm.visible = on; if (on) { const c = SL.alarmCol, n = c.length / 3; for (let i = 0; i < n; i++) { const k = Math.sin(SL.t * (7 + (i % 5)) + i * 1.7) > 0 && SL.alarmT > (i % 9) * 0.35 ? 1 : 0.04; c[i * 3] = k; c[i * 3 + 1] = k * 0.55; c[i * 3 + 2] = k * 0.08; } SL.alarm.geometry.attributes.color.needsUpdate = true; }
}
function done(me, F, cut) {
    if (!SL.on) return; const K = SL.K; SL.on = false; if (ctx.pickup) ctx.pickup.done("yacht"); SL.phase = ""; SL.bump = SL.said = false; document.body.classList.remove("yacht-sail"); how(""); me.hand = null; B.away = null; for (const b of SL.bits || []) { b.m.removeFromParent(); b.m.geometry.dispose(); b.m.material.dispose(); } SL.bits = null;
    if (B.ship) { B.ship.position.set(BERTH.x, 0, BERTH.z); B.ship.rotation.set(0, 0, 0); if (B.shade) { B.shade.position.set(BERTH.x, 0, BERTH.z); B.shade.rotation.y = 0; } } if (B.plank && B.who && B.who.kind !== "none") B.plank.visible = true; if (SL.g) SL.g.visible = false; _m.identity();
    const cost = SL.own ? K.bill : Math.round(K.bill * 0.2); if (SL.own) { S.trips++; S.dents += K.hits; } if (cost > 0) S.repairs += cost; S.sailed++; saveSoon();
    const r = { own: SL.own, tier: K.tier, through: K.through, gates: SEA.GATES.length, hits: K.hits, cost, horns: SL.horns, secs: Math.round(SL.t), whole: K.gate >= SEA.GATES.length }; note("trip", r); SL.last = r;
    if (cut) { me.obj.position.y = 0; emit("yacht:trip", r); return; }
    put(HELM.u - 1.6, 0.2, HELM.y, Math.PI / 2); emit("yacht:trip", r); emit("stat", { id: "yachtTrips", n: 1 }); refresh();
    setTimeout(() => { SL.sayT = 0; capSays(!K.hits ? pick(T.done.clean) : K.hits < 4 ? T.done.some(K.hits) : pick(T.done.lots), 4.4); if (cost > 0) setTimeout(() => capSays(T.bill(cost), 4), 4600); }, 500);
}
// ── three views: from the air behind her (which way it goes) · at the wheel, over her shoulder · off the bow, looking back at it all ──
function camera(dt, me) {
    const K = SL.K, S0 = SHIPS[K.tier], cam = ctx.camera, tall = cam.aspect < 1; let fov = tall ? 72 : 56; SL.yaw += (input.lookDX || 0) - (input.lookX || 0) * dt * 1.7; SL.pitch = clamp(SL.pitch + (input.lookDY || 0) - (input.lookY || 0) * dt * 1.2, -0.7, 0.8);
    if (Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) + Math.abs(input.lookDX || 0) > 0.001) SL.lookT = 2.5; else if ((SL.lookT -= dt) < 0) { SL.yaw *= Math.exp(-dt * 1.4); SL.pitch *= Math.exp(-dt * 1.4); }
    if (SL.phase === "sail" && SL.shot && SL.shot(cam, dt)) { SL.c = null; ctx.cam.snap(); return true; }
    const O = (x, y, z, to) => to.set(ORIGIN.x + x, y, ORIGIN.z + z), lead = K.turnRate * 1.5;
    if (SL.phase === "cast" || SL.phase === "dock") { O(BERTH.x - 30, 7 + SL.pt * 0.5, BERTH.z - 26, _v); O(BERTH.x + 14, 4, K.z, _l); fov = tall ? 78 : 58; }
    else if (SL.view === 0) { const a = K.a + SL.yaw + lead * 0.6, d = S0.L * (tall ? 0.62 : 0.5) + 24, h = (S0.L * 0.17 + 13) * (1 + SL.pitch * 0.9), p = SEA.at(K, S0.L * 0.34), q = SEA.at(K, S0.L * 0.86 + 12); O(p.x - Math.cos(a) * d, Math.max(4, h), p.z - Math.sin(a) * d, _v); O(q.x, 1.5, q.z, _l); if (Math.abs(SL.yaw) > 0.05) { const c = SEA.at(K, S0.L * 0.45); O(c.x + Math.cos(a) * 20, 4, c.z + Math.sin(a) * 20, _l); } }
    else if (SL.view === 1) { _v.set(HELM.u - (tall ? 4.4 : 3.9), HELM.y + (tall ? 2.35 : 2.15), tall ? 0.45 : 0.95); B.ship.localToWorld(_v); const a = K.a + SL.yaw + lead * 0.4; _l.set(_v.x + Math.cos(a) * 30, _v.y - 3.4 - SL.pitch * 14, _v.z + Math.sin(a) * 30); fov = tall ? 74 : 60; }
    else { const p = SEA.at(K, S0.L + 20 + (tall ? 14 : 0), -26 - SL.yaw * 20), q = SEA.at(K, S0.L * 0.5); O(p.x, 5 + SL.pitch * 10 + 3, p.z, _v); O(q.x, 6, q.z, _l); fov = tall ? 76 : 58; }
    if (!SL.c) { SL.c = _v.clone(); SL.l = _l.clone(); } else { const k = 1 - Math.exp(-dt * (SL.view === 1 && SL.phase === "sail" ? 14 : 2.6)); SL.c.lerp(_v, k); SL.l.lerp(_l, 1 - Math.exp(-dt * (SL.view === 1 ? 14 : 4))); }
    cam.position.copy(SL.c); if (SL.shake > 0) { SL.shake = Math.max(0, SL.shake - dt * 1.6); const s = SL.shake * SL.shake * 0.9; cam.position.x += Math.sin(SL.t * 61) * s; cam.position.y += Math.sin(SL.t * 73) * s; }
    cam.up.set(0, 1, 0); cam.lookAt(SL.l); cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); ctx.cam.snap(); return true;
}
Object.defineProperty(ctx.yacht, "sailing", { get: () => SL.on, configurable: true });
Object.assign(ctx.yacht.debug, { SL, SEA, cast, horn });
export { build as buildSea, place, wake, floaters };
