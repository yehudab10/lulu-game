// features/fivemin/closet.js — 4.5 THE STRING: Fraidy's closet, the plan, the thirty-seven tickets (chapter 4), state "smCloset", played on closetset.js. The names of its questions and deeds begin with cs….
// She hands Lulu the string: it's wound round her finger and stays there, nothing is held down. Now and then it tugs; one hears and sees it come, and one press answers it. Missed: a bell, far off, and Fraidy has it.
// With the free hand: a drawer (whichever, it's that one), and a plan rolls out. A finger down the road in ink, and on along the pencil, all the way round: whoever has done that knows it before anybody says so. Then the tickets, one, two, three, and the back of the last.
// ✋, a tap, a thumb that draws, the stick: all of them do. Who does nothing gets Fraidy's elbow, and it goes on.
import { works } from "./lap.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { ears, hear, fetchHome } from "./ears.js";
import * as FOLK from "./people.js";
import * as P from "./props.js";
import * as THUMBS from "./thumbs.js";
import { faces, unwatch } from "./guard.js";
import { fade } from "./stage.js";
import { makeCloset, C } from "./closetset.js";
import { papers } from "./paper.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** lead: one sees a tug come for so long · grace: and so long after it's there it still counts · elbow: who does nothing for so long is helped · draw: the finger's fastest, plans' lengths a second · help: after so many seconds of trying any push will do */
export const GO = { lead: 1.45, grace: 0.45, elbow: 8, draw: 0.34, stick: 0.26, help: 40, near: 0.13 };
const LULU = [-0.61, -0.30], FRAIDY = C.chair, HERS = new V3(0.27, 0.96, -0.22), UP = new V3(0, 1, 0);
let N = null; export const now = () => N;
export const need = () => { fetchHome("windows"); return Promise.all([FOLK.ready("lulu", "fraidy"), papers()]); };

// ── the pictures ── [from, to, how wide] upright · the same sideways
const SHOT = {
    wide: { t: [[0.10, 1.50, 3.05], [0.00, 1.32, -0.4], 52], w: [[0.10, 1.35, 2.30], [0.00, 1.18, -0.4], 42] },
    fraidy: { t: [[-0.42, 1.36, 0.72], [0.66, 1.04, -0.36], 40], w: [[-0.42, 1.34, 0.66], [0.52, 1.06, -0.36], 32] },
    lulu: { t: [[0.42, 1.36, 0.98], [-0.60, 1.26, -0.32], 47], w: [[0.42, 1.36, 0.88], [-0.46, 1.41, -0.34], 37] },
    hands: { t: [[0.03, 1.45, 2.85], [0.0, 1.24, -0.3], 58], w: [[-0.02, 1.40, 1.36], [0.0, 1.22, -0.3], 40] },
    tug: { t: [[0.34, 1.44, 1.30], [-0.33, 1.38, -0.30], 50], w: [[0.22, 1.36, 1.62], [-0.05, 1.28, -0.3], 42] },
    drawers: { t: [[-0.06, 1.20, 1.42], [-0.02, 0.72, 0.02], 45], w: [[-0.10, 1.05, 0.95], [0.0, 0.68, 0.05], 38] },
    roll: { t: [[0.0, 2.05, 1.15], [0.0, 0.74, -0.34], 52], w: [[0.0, 1.75, 0.95], [0.0, 0.74, -0.40], 46] },
    whole: { t: [[0.0, 2.62, -0.13], [0.0, 0.74, -0.40], 50], w: [[0.0, 2.02, -0.08], [0.0, 0.74, -0.40], 48] },
    tickets: { t: [[0.17, 1.63, 0.25], [0.205, 0.75, -0.030], 27], w: [[0.17, 1.63, 0.25], [0.205, 0.75, -0.035], 16] },
    last: { t: [[0.165, 1.66, 0.27], [0.174, 1.05, -0.02], 21], w: [[0.165, 1.66, 0.27], [0.174, 1.05, -0.02], 14.5] },
    cup: { t: [[-0.34, 1.20, 0.60], [0.50, 1.02, -0.36], 40], w: [[-0.34, 1.20, 0.60], [0.40, 1.04, -0.36], 31] },
    away: { t: [[0.16, 1.28, 1.20], [0.62, 1.04, -0.34], 38], w: [[0.16, 1.26, 1.20], [0.50, 1.06, -0.34], 29] },
};

/** How much light comes from where the lens stands: for the faces (over the paper hardly any). */
const FACE = { wide: 2.0, hands: 2.4, tug: 1.1, lulu: 1.15, fraidy: 1.0, cup: 1.0, away: 1.3, wind: 0.6 };

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = makeCloset({ low }), L = FOLK.lulu(), F = FOLK.fraidy(); F.soaked(false); F.wear({ cloth: false }); S.set.scene.add(L.obj, F.obj); { const g = P.glasses("#cfd8d6"); g.scale.setScalar(1.55); g.traverse(o => { if (o.isMesh && o.geometry.type === "CylinderGeometry") { o.material.transparent = true; o.material.opacity = 0.22; o.material.depthWrite = false; } }); const e = F.info.face, h = F.at0.head; F.B.head.add(g); g.position.set(0, F.info.headc[1] - h.y + e[1] - 0.040, F.info.headc[2] - h.z + 0.182); }
    N = { S, L, F, low, t: 0, hum: 0, w: [], ears: ears("windows"), shot: "", c: new V3(), l: new V3(), fov: 48, snap: true, log: [], hold: 0, near: true, want: null, elbow: 0, tugs: 0, missed: 0, tap: false, finger: { on: false, x: 0, y: 0 }, u: 0, arm: null, lh: new V3(-1.2, 0, 0.52), lv: 0, ly: PI / 2, door: 1, res: null, end: new V3().copy(HERS), kind: facts().came || "late" };
    F.obj.position.set(FRAIDY[0] - 0.02, 0, FRAIDY[1]); F.obj.rotation.y = -PI / 2; F.pose("sit", 0); F.feel("calm"); L.pose("stand", 0); L.feel("calm"); S.coil.visible = true; S.set.scene.add(S.coil); A.setMusic(null); cut("wide"); body(0); lens(0); setState("smCloset"); void play(N);
}
registerState("smCloset", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); for (const [k, f] of FINGER) addEventListener(k, f, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; for (const [k, f] of FINGER) removeEventListener(k, f, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const n = N; N = null; arm(n, false); hear("closet.hum", 0); n.ears.stop(); unwatch(n.S.set.camera); n.S.dispose(); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "csHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });
const free = e => !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]")) && !ctx.paused;
const FINGER = [["pointerdown", e => { if (!N || !free(e)) return; N.tap = true; N.finger = { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; }], ["pointermove", e => { const f = N && N.finger; if (!f || !f.on || f.id !== e.pointerId) return; f.dx += e.clientX - f.x; f.dy += e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; }], ["pointerup", e => { if (N && N.finger.id === e.pointerId) N.finger.on = false; }], ["pointercancel", e => { if (N && N.finger.id === e.pointerId) N.finger.on = false; }]];

// ── time, and what one waits for (all of it the story's own time: a pause stops it) ──
const when = (fn, max = 1e9) => new Promise(res => N && N.w.push({ fn, max, t: 0, res })), wait = s => when(() => false, s), say = id => talk.say(id);
const snd = (cue, f, ...a) => { const r = hear(cue, ...a); if (r === false && f) f(); return r; };
/** Her hand is wanted. → true: she did it · false: nobody did, for so long. */
async function press(max = GO.elbow, near = null) { const n = N; n.want = near || true; n.tap = false; n.hit = false; const r = await when(() => n.hit, max); n.want = null; n.log.push(r ? "does" : "elbow"); if (r) rumble(0.12, 0.3, 40); return r; }
const cut = name => { const n = N; if (n.shot === name) return; n.shot = name; n.snap = true; const c = n.S.set.camera; if (["wide", "hands", "tug"].includes(name)) faces(c, n.L, n.F); else if (name === "lulu") faces(c, n.L); else if (["fraidy", "cup", "away"].includes(name)) faces(c, n.F); else unwatch(c); }, glide = (name, sec) => { N.from = { c: N.c.clone(), l: N.l.clone(), f: N.fov, t: 0, sec }; N.shot = name; if (["whole", "tickets", "last", "follow", "roll"].includes(name)) unwatch(N.S.set.camera); };

// ── the string ──
/** A tug: far off in the wall it begins to hum, a ripple runs along, up the corner, over the wheels and down to her finger. One press on the way or just after. quiet: nobody presses, she's to miss it. */
async function tug() {
    const n = N; n.tugs++; n.pull = { t: 0 }; n.S.str.wave(GO.lead, 1); n.want = true; n.tap = false; n.hit = false; n.log.push("tug"); let there = false; const ok = await when(() => { const t = n.pull.t; if (!there && t >= GO.lead) { there = true; snd("closet.jerk", () => tone(110, 0.12, "triangle", 0.10, 80)); rumble(0.3, 0.6, 90); if (!n.hit) n.L.act("tugged"); } return n.hit && t > 0.3; }, GO.lead + GO.grace); n.want = null; n.pull = null;
    if (ok) { n.log.push("held"); if (!there) { snd("closet.jerk", () => tone(130, 0.1, "triangle", 0.08, 95)); n.L.act("tugged"); } rumble(0.25, 0.4, 60); n.L.feel("calm"); await wait(0.5); return true; }
    n.log.push("ding"); n.missed++; snd("closet.ding", () => tone(1180, 0.7, "sine", 0.10, 1170)); n.F.feel("surprised"); n.grab = 1; n.L.feel("surprised"); return false;
}
async function pulled() { const n = N; if (await tug()) return; await wait(0.18); if (N !== n) return; cut("hands"); await say("holdit"); n.grab = 0; n.F.feel("calm"); n.L.feel("calm"); await wait(0.4); }
/** Round Lulu's finger, or off it again: seen from close by, turn after turn. (Fraidy's arm isn't that long: she leans over for it, and neither her chair nor the table's edge is in this picture.) */
async function over(to, sec = 1.9) { const n = N; if (to) n.L.pose("finger", 0); n.pass = { b: to, t: 0, sec }; n.offer = 0; cut("wind"); snd("windows.find", () => noise(0.2, 0.05, 700)); await when(() => !n.pass); cut("hands"); }

// ── her other hand, by itself ──
const ARM = new Set(["armL", "foreL", "handL", "thL1", "thL2", "ixL1", "ixL2", "fgL1", "fgL2", "ForeArmL"]);
/** Only her left arm is drawn (a finger on paper, seen from above; the rest of her would be in the light). */
function arm(n, on) {
    const L = n.L; if (!on) { if (!n.arm) return; for (const [m, g, own] of n.arm.swap) { if (m.geometry === own) m.geometry = g; own.dispose(); } L.faceMesh.visible = true; n.arm = null; L.onlyarm = false; L.pose("finger", 0); L.obj.rotation.set(0, n.ly, 0); return; }
    if (!L.def.poses.csPoint) L.def.poses.csPoint = { ...L.def.poses.stand, stiff: true, hips: [0, 0, 0], turn: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], L: { h: [0.13, 1.02, 0.30], e: [1, 0.15, -0.3], f: [-0.22, -0.50, 0.84], p: [-0.12, -0.86, -0.50], g: 0.80, ix: 0.10, th: 0.60 } };
    n.arm = { swap: [], p: new V3(), look: 0 }; L.pose("csPoint", 0); L.hand = L.hand2 = null; L.obj.rotation.set(0, PI - 0.50, 0); L.update(0, {}); L.obj.updateWorldMatrix(true, true); L.faceMesh.visible = false; L.onlyarm = true; L.fade(0); for (const m of [L.bodyMesh, L.clothMesh]) if (m) only(n, m);
}
/** m without anything but the lower half of that arm; and past the elbow the sleeve goes on level over the table, so that upright, too, it comes from outside the picture (`more` metres) */
function only(n, m, more = 0.8) {
    const g = m.geometry; if (!g.index || !g.attributes.skinIndex) return; const G = g.attributes, bones = m.skeleton.bones, B = bones.map(b => ARM.has(b.name)), a = g.index.array, r = [], N0 = G.position.count, own = new THREE.BufferGeometry(), F = n.L.B.foreL.getWorldPosition(new V3()), H = n.L.B.handL.getWorldPosition(new V3()), d = H.clone().sub(F), len = d.length(); d.normalize(); n.L.obj.updateMatrixWorld(true); m.skeleton.update();
    // (every corner of it where it is right now, in the room)
    const at = Array.from({ length: N0 }, (_, i) => { let s = 0; for (let k = 0; k < 4; k++) if (B[G.skinIndex.getComponent(i, k)]) s += G.skinWeight.getComponent(i, k); return s > 0.5 ? m.applyBoneTransform(i, new V3().fromBufferAttribute(G.position, i)).applyMatrix4(m.matrixWorld) : null; }), along = i => _t.copy(at[i]).sub(F).dot(d) / len, in_ = i => at[i] && along(i) > 0.06; for (let i = 0; i < a.length; i += 3) if (in_(a[i]) && in_(a[i + 1]) && in_(a[i + 2])) r.push(a[i], a[i + 1], a[i + 2]);
    const near = m === n.L.clothMesh ? [...new Set(r)].filter(i => along(i) < 0.5) : []; if (!near.length) for (const k in G) own.setAttribute(k, G[k]); else {
        const K = 14, M = 3, c = new V3(); for (const i of near) c.add(at[i]); c.multiplyScalar(1 / near.length); let t0 = 9, R = 0; for (const i of near) { t0 = Math.min(t0, along(i)); R += _q.copy(at[i]).sub(c).addScaledVector(d, -_t.copy(at[i]).sub(c).dot(d)).length() / near.length; }
        const like = near[0], arm_ = bones.findIndex(b => b.name === "foreL"), back = d.clone().negate(), out = back.clone(); out.y = 0; out.normalize(); out.y = 0.08; out.normalize(); const c0 = c.clone().addScaledVector(d, (t0 + 0.10) * len - _t.copy(c).sub(F).dot(d)), c1 = c0.clone().addScaledVector(back, 0.10 * len + 0.02), rings = [[back, c0], [back.clone().add(out).normalize(), c1], [out, c1.clone().addScaledVector(out, more)]], side = new V3().crossVectors(back, out).normalize(), f = new V3(), inv = new THREE.Matrix4().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse).multiply(new THREE.Matrix4().multiplyMatrices(bones[arm_].matrixWorld, m.skeleton.boneInverses[arm_])).multiply(m.bindMatrix).invert();
        for (const k in G) { const A = G[k], z = A.itemSize, arr = new A.array.constructor((N0 + K * M) * z); for (let i = 0; i < N0 * z; i++) arr[i] = A.isInterleavedBufferAttribute ? A.getComponent(Math.floor(i / z), i % z) : A.array[i]; for (let i = 0; i < K * M; i++) for (let q = 0; q < z; q++) arr[(N0 + i) * z + q] = arr[like * z + q]; const o = new THREE.BufferAttribute(arr, z, A.normalized); if (A.gpuType) o.gpuType = A.gpuType; own.setAttribute(k, o); }
        for (let i = 0; i < K * M; i++) { const w = (i % K) / K * 2 * PI, [ax, mid] = rings[Math.floor(i / K)], v = N0 + i, w1 = v - (i % K) + (i + 1) % K; f.crossVectors(ax, side).normalize(); _q.copy(side).multiplyScalar(Math.cos(w)).addScaledVector(f, Math.sin(w)); _t.copy(_q).multiplyScalar(R * 1.03).add(mid).applyMatrix4(inv); own.attributes.position.setXYZ(v, _t.x, _t.y, _t.z); _q.transformDirection(inv); own.attributes.normal.setXYZ(v, _q.x, _q.y, _q.z); own.attributes.skinIndex.setXYZW(v, arm_, 0, 0, 0); own.attributes.skinWeight.setXYZW(v, 1, 0, 0, 0); if (i < K * (M - 1)) r.push(v, w1, v + K, w1, w1 + K, v + K); }
    }
    own.setIndex(r); own.userData.once = true; own.boundingSphere = new THREE.Sphere(new V3(0, 0.8, 0), 3); m.geometry = own; n.arm.swap.push([m, g, own]);
}
const _t = new V3(), _q = new V3(), _r = new THREE.Vector2(), ray = new THREE.Raycaster(), table = new THREE.Plane(UP, -C.top - 0.004);
/** Her fingertip is there: the whole of her is moved along. */
function points(n, dt, p, lift = 0) { const L = n.L, a = n.arm; for (const s of [L.clothMesh]) if (s && a.swap.length && !a.swap.some(q => q[2] === s.geometry)) only(n, s); L.obj.rotation.set(0, PI - 0.50, 0); L.update(dt, {}); L.obj.updateWorldMatrix(true, true); _t.set(0, 0, 0); const ix = L.B.ixL2; _t.copy(_q.set(0.62, -0.78, 0).normalize()).multiplyScalar(0.030); ix.localToWorld(_t); L.obj.position.add(_q.copy(p).sub(_t)); L.obj.position.y += lift; L.obj.updateWorldMatrix(true, true); }

// ── a finger along the lines ──
const _d = new V3(), _g = new V3();
/** What the player's hand asks for: how far along the way (a share of it), in this frame. */
function asks(n, dt) {
    const W = n.S.way, f = n.finger, c = n.S.set.camera; let go = 0; W.dir(n.u, _d);
    const x = input.moveX || 0, y = input.moveY || 0, l = Math.hypot(x, y); if (l > 0.2) { const k = (x * _d.x + y * _d.z) / l; if (k > 0.1 || n.tries > GO.help) go = Math.max(go, GO.stick * Math.min(1, l) * dt * (n.tries > GO.help ? 1 : 0.35 + 0.65 * k)); n.tries += dt; n.still = 0; }
    if (f.on) {          // (where the thumb is on the paper; and if it's somewhere else, which way it's drawing)
        n.tries += dt; _r.set(f.x / innerWidth * 2 - 1, 1 - f.y / innerHeight * 2); ray.setFromCamera(_r, c); if (ray.ray.intersectPlane(table, _g)) { let best = n.u, bd = GO.near * (n.tries > GO.help ? 3 : 1); for (let k = 0; k <= 22; k++) { const u = Math.min(n.top, n.u + k * 0.0075), d = W.p(u, _t).distanceTo(_g); if (d < bd - 0.0005) { bd = d; best = u; } } if (best > n.u) { go = Math.max(go, Math.min(best - n.u, GO.draw * dt)); n.still = 0; } }
        const m = Math.hypot(f.dx, f.dy); if (m > 0.5) { const per = 2 * Math.tan(c.fov * PI / 360) * (c.position.y - C.top) / innerHeight, k = (f.dx * _d.x + f.dy * _d.z) * per; if (k > 0) { go = Math.max(go, Math.min(k * 1.25 / W.len, GO.draw * dt)); n.still = 0; } else if (n.tries > GO.help) go = Math.max(go, GO.draw * 0.5 * dt); } }
    f.dx = f.dy = 0; if (n.hit) { n.hit = false; n.push = Math.min(n.top, Math.max(n.push || 0, n.u) + 0.115); n.still = 0; } if (n.push > n.u) go = Math.max(go, Math.min(n.push - n.u, 0.34 * dt)); return go;
}
/** As far as `to`. at: { share: what then happens } */
async function trace(to, at = {}) { const n = N; n.top = to; n.tracing = true; n.still = 0; n.push = 0; n.want = true; const todo = Object.entries(at).map(([k, f]) => [+k, f]); await when(() => { for (const q of todo) if (q[1] && n.u >= q[0]) { q[1](); q[1] = null; } return n.u >= to - 1e-4; }); n.tracing = false; n.want = null; n.log.push(to >= 1 ? "round" : "tower"); }

// ── what happens ──
async function play(n) {
    const { S, L, F } = n, on = f => (...a) => { if (N !== n) return new Promise(() => { }); return f(...a); }, s = on(say), w = on(wait), shot = on(async k => cut(k));
    // she's in
    snd("closet.in"); L.look(new V3(FRAIDY[0], 1.15, FRAIDY[1])); await w(0.35); n.walk = [...LULU, PI / 2]; void when(() => n.lh.x > -0.86).then(() => { if (N === n) n.shut = true; }); await s("draft"); await when(() => !n.walk, 4); L.feel("surprised"); await shot("lulu"); await s("tantefraidy"); F.look(L.B.head); await shot("fraidy"); F.feel("polite"); await s("youpulled"); L.feel("calm"); await shot("lulu"); await s("inwindows"); F.feel("tired"); await shot("fraidy"); await s("atape");
    if (n.kind === "late") { await shot("lulu"); L.feel("doubt"); await s("soundedme"); await shot("fraidy"); await s("soundslike"); } F.feel("proud"); await s("retired"); await shot("hands"); F.feel("calm"); L.feel("calm"); n.offer = 1; await s("holdthis"); await press(7); await on(over)(1); n.log.push("wound"); F.hand2 = null; n.shakes = 1.6; F.feel("smile"); await w(1.5); await shot("tug");
    // she pours, and asks, and it tugs
    await on(pulled)(); n.pours = 0; await s("whatsitfor"); await shot("fraidy"); await s("stays37"); await w(0.3); await shot("tug"); await w(0.3); await on(pulled)(); L.feel("doubt"); await shot("lulu"); await s("ifletgo"); await shot("fraidy"); F.feel("knows"); await s("then38"); await shot("tug"); L.feel("calm"); await on(pulled)(); F.feel("calm");
    // sugar: whichever it is, it's that one
    await shot("fraidy"); await s("sugar"); await shot("drawers"); arm(n, true); n.dr = { i: 0, k: 0, on: false }; await w(0.4); n.pick = true; const did = await on(press)(); n.pick = false; if (!did) n.dr.i = 1; else if (n.finger.x && n.byFinger) n.dr.i = n.side || 0; n.dr.on = true; n.log.push("drawer" + n.dr.i); snd("closet.drawer", () => noise(0.35, 0.08, 380)); await when(() => n.dr.k >= 1);
    // it opens by itself
    n.away = 1; n.jump = 0; S.plan.visible = true; snd("closet.paper", () => noise(0.7, 0.07, 1500)); glide("roll", 0.7); await when(() => n.jump >= 1); n.unroll = 0; snd("closet.paper", () => noise(1.1, 0.08, 1200)); await when(() => n.unroll >= 1); n.log.push("plan"); S.been.mesh.visible = true; S.been.to(0); await w(0.25);
    // down the road, and there it ends
    n.onpaper = true; glide("follow", 0.9); await w(0.7); await on(trace)(S.way.road, { [S.way.road * 0.42]: () => void say("ourroad") }); await w(0.35); await s("itstops"); await s("busturned"); n.red = 1; await w(0.5);
    // the pencil goes on. All the way round
    await on(trace)(1); n.lift = 1; snd("closet.pencil", () => tone(520, 0.10, "triangle", 0.05, 640)); glide("whole", 1.5); await w(2.5); await s("abagel"); await s("anoval"); arm(n, false); n.onpaper = false; cut("lulu"); L.feel("surprised"); await s("whybend"); await shot("fraidy"); F.feel("polite"); await s("thetrucks"); await shot("lulu"); L.feel("doubt"); await s("thebusdid");
    await shot("cup"); F.look(new V3(0.05, 0.80, -0.20)); F.feel("shut"); n.stirs = 0; await w(2.2); await s("getout"); await w(0.5); F.feel("sad"); await s("lighton"); await shot("lulu"); L.feel("awe"); await s("sixtyyears"); await shot("cup"); n.blows = 0; await w(1.7);
    // under the corner
    S.been.mesh.visible = false; S.tickets.visible = true; cut("tickets"); arm(n, true); n.fan = 0; n.corner = 0; n.lift = 0; n.fans = 0; await w(0.4); await when(() => n.corner >= 1); for (let i = 1; i <= 3; i++) { await on(press)(i > 1 ? 5 : 7); n.fans = i; snd("closet.card", () => noise(0.09, 0.10, 2400)); await when(() => n.fan >= i); } await w(0.25); n.fans = 37; n.log.push("fan"); await when(() => n.fan >= 37); n.lift = 1; await w(0.9);
    await s("whosethese"); arm(n, false); cut("fraidy"); F.look(L.B.head); F.feel("proud"); await s("tookanumber"); await s("nonames"); cut("lulu"); L.feel("calm"); await s("and38"); cut("fraidy"); F.feel("polite"); await s("bunim38"); await s("haveaseat"); cut("lulu"); L.feel("doubt"); await s("andtheclock"); cut("fraidy"); await s("atfive");
    // the back of the last one
    cut("tickets"); arm(n, true); n.lift = 0; await w(0.3); await on(press)(); n.lift = 1; snd("closet.card", () => noise(0.12, 0.10, 2100)); n.flip = 0; glide("last", 0.9); await when(() => n.flip >= 1); n.log.push("turned"); await w(2.4); arm(n, false); cut("lulu"); L.feel("awe"); await s("herwriting"); cut("away"); F.look(null); F.feel("polite"); n.loud = 1; await s("myglasses"); n.loud = 0; await w(0.4);
    cut("hands"); L.look(new V3(C.staple[0], C.top, C.staple[1])); L.feel("shut"); n.takes = 0; snd("closet.card", () => noise(0.14, 0.12, 1700)); await when(() => n.takes >= 1); facts().ticket = 1; n.log.push("ticket"); L.look(F.B.head); await w(0.3);
    // and the string
    F.look(L.B.head); F.feel("calm"); n.asks = 1; await s("stringback"); const gave = await on(press)(6); if (gave) { n.gave = true; n.asks = 0; await on(over)(0, 1.5); L.pose("stand", 0.4); } else { const u = n.pull = { t: 0 }; S.str.wave(GO.lead, 1); await when(() => u.t >= GO.lead + 0.05); n.pull = null; snd("closet.jerk", () => tone(110, 0.12, "triangle", 0.10, 80)); n.L.act("tugged"); await w(0.25); n.log.push("ding"); snd("closet.ding", () => tone(1180, 0.7, "sine", 0.10, 1170)); n.grab = 1; F.feel("surprised"); await on(over)(0, 0.7); L.pose("stand", 0.4); await s("luluno"); n.grab = 0; n.asks = 0; }
    F.feel("calm"); await w(0.4); cut("lulu"); L.feel("shut"); await s("inmycar"); cut("away"); F.look(new V3(0.15, 1.3, 2.2)); F.feel("tender"); await w(1.1); await s("howlook"); cut("lulu"); L.feel("warm"); await s("comesee"); cut("fraidy"); F.look(L.B.head); F.feel("polite"); await s("ofcoursecome"); cut("lulu"); L.feel("angry"); await s("justsaid"); cut("wide"); F.look(null); await s("draftagain"); L.look(null); L.feel("sad"); n.shut = false; n.walk = [-1.06, 0.50, -PI / 2]; await when(() => n.lh.x < -0.84, 5); n.log.push("out"); await fade(1, 0.8); if (N === n && n.res) n.res();
}

// ── every frame ──
function body(dt) {
    const n = N, { S, L, F } = n, says = talk.speaking();
    // through the door, and to her place
    let v = 0; if (n.walk) { const [x, z, h] = n.walk, dx = x - n.lh.x, dz = z - n.lh.z, d = Math.hypot(dx, dz); if (d > 0.03) { v = Math.min(0.95, d * 3 + 0.2); n.lh.x += dx / d * Math.min(d, v * dt); n.lh.z += dz / d * Math.min(d, v * dt); n.ly += wrap(Math.atan2(dx, dz) - n.ly) * tau(dt, 7); } else { n.ly += wrap(h - n.ly) * tau(dt, 8); if (Math.abs(wrap(h - n.ly)) < 0.06) n.walk = null; } }
    n.door = lerp(n.door, n.shut ? 0 : 1, tau(dt, 3.5)); S.hinge.rotation.y = -1.15 * n.door;
    // whose the string is: from Fraidy's fist to Lulu's finger and back
    let wind = null; if (n.pass) { const q = n.pass; q.t += dt / q.sec; wind = q.b ? cl(q.t) : 1 - cl(q.t); if (q.t >= 1) { n.hold = q.b; n.pass = null; wind = null; } }
    const k = n.hold, off = 1 - k, round = wind == null ? 0 : wind * 6.5 * PI; n.of = lerp(n.of || 0, n.offer ? 1 : 0, tau(dt, 4)); F.obj.position.x = wind != null && n.lf ? n.lf.x + 0.27 : FRAIDY[0] - 0.02; n.gr = lerp(n.gr || 0, n.grab ? 1 : 0, tau(dt, n.grab ? 16 : 5)); n.as = lerp(n.as || 0, n.asks ? 1 : 0, tau(dt, 5));
    { const o = n.of * 0.12, x = HERS.x - o - n.gr * 0.05 - 0.02 * n.as, y = HERS.y + 0.04 * n.of + 0.10 * n.gr, z = HERS.z + 0.02; if (off > 0.02 || n.of > 0.02 || n.gr > 0.02 || n.as > 0.02) F.hand = { x, y, z, w: Math.max(off, n.of, n.gr, n.as), left: true, g: n.as > 0.5 && k > 0.5 ? 0.1 : 0.7 }; else F.hand = null; n.fh = [x, y, z]; if (wind != null && n.lf) F.hand = { x: n.lf.x - 0.010 + 0.024 * Math.cos(round), y: n.lf.y + 0.030 + 0.03 * wind, z: n.lf.z + 0.030 * Math.sin(round), w: 1, left: true, g: 0.75 }; }
    // (her finger's asleep; tea; sugar, if there were any; then she blows on it)
    if (n.shakes > 0) { n.shakes -= dt; const a = Math.sin(n.t * 30) * 0.02; F.hand = { x: 0.40 + a, y: 1.05 + Math.abs(a), z: -0.16, w: 1, left: true, g: 0.05 }; }
    n.sw = lerp(n.sw || 0, n.away ? 1 : 0, tau(dt, 4)); let cup = [0.25, C.top, -0.50], th = [0.30, C.top, -0.80, 0]; S.pour.visible = false;
    if (n.pours != null && n.pours < 1) { n.pours = Math.min(1, n.pours + dt / 4.2); const q = n.pours, up = ease(q / 0.22) * (1 - ease((q - 0.78) / 0.22)); th = [lerp(0.30, 0.335, up), C.top + 0.13 * up, lerp(-0.80, -0.50, up), 1.35 * ease((q - 0.2) / 0.12) * (1 - ease((q - 0.68) / 0.12))]; F.hand2 = { x: th[0] + 0.04, y: th[1] + 0.13, z: th[2], w: up, left: false, g: 0.6 }; if (q > 0.33 && q < 0.68) { S.pour.visible = true; S.pour.position.set(0.25, C.top + 0.115, -0.50); S.pour.scale.y = 0.14; if (!n.tea) { n.tea = 1; snd("closet.tea", () => noise(1.2, 0.03, 1800)); } } S.hot = ease((q - 0.4) / 0.3); if (q >= 1) F.hand2 = null; }
    if (n.sw > 0.01) { th = [lerp(0.30, 0.56, n.sw), lerp(C.top, 1.1425, n.sw), lerp(-0.80, C.back + 0.15, n.sw), 0]; let y = 0.785, x = 0.325, z = -0.33; if (n.stirs != null) { n.stirs += dt; x += 0.006 * Math.cos(n.stirs * 6); } if (n.blows != null) { n.blows += dt; const b = ease(n.blows / 0.5) * (1 - ease((n.blows - 1.4) / 0.5)); y += 0.022 * b; x += 0.012 * b; if (n.blows > 0.6 && !n.blew) { n.blew = 1; F.feel({ oo: 1, sad: 0.4 }); snd("closet.blow", () => noise(0.7, 0.03, 900)); } } cup = [lerp(0.25, x, n.sw), lerp(C.top, y - 0.03, n.sw), lerp(-0.50, z, n.sw)]; F.hand2 = { x: cup[0] + 0.045, y: cup[1] + 0.03, z: cup[2] - 0.02, w: n.sw, left: false, g: 0.62 }; }
    S.cup.position.set(...cup); S.thermos.position.set(th[0], th[1], th[2]); S.thermos.rotation.z = th[3];
    if (n.elb > 0) { n.elb -= dt; F.obj.rotation.z = 0.10 * Math.sin(PI * cl(n.elb / 0.5)); } else F.obj.rotation.z = 0;
    F.update(dt, { sit: true, talk: says === "fraidy" });
    if (n.arm) hand(dt); else { if (n.flip >= 1 && n.takes == null) L.hand2 = { x: -0.24, y: 1.02, z: -0.20, w: 1, left: true, g: 0.7 }; if (n.takes != null && n.takes < 1) { n.takes = Math.min(1, n.takes + dt / 1.7); const q = n.takes, g = ease(q / 0.3), p = ease((q - 0.45) / 0.4); void g; L.hand2 = { x: lerp(-0.24, -0.52, p), y: lerp(1.02, 0.84, p), z: lerp(-0.20, -0.40, p), w: (1 - ease((q - 0.88) / 0.12)), left: true, g: 0.7 }; n.inhand = q > 0.12 && q < 0.86; if (q >= 1) L.hand2 = null; } L.obj.position.set(n.lh.x, 0, n.lh.z); L.obj.rotation.set(0, n.ly, 0); L.update(dt, { walk: v > 0.08 ? v : 0, talk: says === "lulu" }); slip(n); }
    if (dt === 0) F.obj.updateWorldMatrix(true, true);
    // the end of it: round whichever finger. (And the cup is where her hand really is, not where it was told to go)
    F.obj.updateWorldMatrix(true, true); if (n.sw > 0.02) { F.B.fgR1.getWorldPosition(_t); S.cup.position.lerp(_t.add(_q.set(-0.030, -0.034, 0.012)), ease(n.sw)); } const fp = F.B.ixL1.getWorldPosition(new V3()); if (!n.arm) { L.obj.updateWorldMatrix(true, true); n.lf = L.B.ixR2.getWorldPosition(n.lf || new V3()); L.B.ixR1.getWorldPosition(_t); n.lq = _q.copy(n.lf).sub(_t).normalize().clone(); }
    const e = n.end; e.copy(fp).lerp(n.lf || fp, k); if (wind != null && n.lf) e.copy(n.lf).add(_t.set(0.019 * Math.cos(round), wind * 0.028, 0.019 * Math.sin(round))); const caught = n.gr > 0.02 && k > 0.5 && wind == null;
    const ax = (k > 0.5 || wind != null) && n.lq ? n.lq : UP; S.coil.position.copy(wind != null && n.lf ? n.lf : e).addScaledVector(ax, -0.006); S.coil.quaternion.setFromUnitVectors(UP, ax); S.coil.children.forEach((q, i) => { q.visible = wind == null || wind * 4 > i + 0.5; }); S.coil.visible = S.str.m.visible = !n.arm; if (!n.arm && (dt === 0 || !n.last_ || n.last_.distanceToSquared(e) > 4e-7 || caught || n.was_)) { (n.last_ || (n.last_ = new V3())).copy(e); n.was_ = caught; const [wx, wy, wz] = C.wheel; S.hold([e.x, e.y + (wind == null ? 0.012 : 0), e.z], caught ? [lerp(lerp(e.x, wx, 0.12), fp.x, n.gr), lerp(lerp(e.y, wy, 0.12), fp.y, n.gr), lerp(lerp(e.z, wz, 0.12), fp.z, n.gr)] : null); }
}
/** The last ticket, once it's turned: what she's holding while she looks at it, and then it's in her pocket. */
function slip(n) { const S = n.S; if (n.flip == null) return; const on = n.flip >= 1 && (n.takes == null || n.inhand); S.last.visible = on; if (!on) return; n.L.obj.updateWorldMatrix(true, true); n.L.B.ixL1.getWorldPosition(_t); S.tickets.worldToLocal(_t); S.last.position.set(_t.x + 0.02, _t.y + 0.01, _t.z - 0.03); S.last.rotation.set(1.0, -0.5, PI, "YXZ"); }
/** The free hand: at a drawer, on the plan, on the tickets. */
function hand(dt) {
    const n = N, S = n.S; n.lf_ = n.lf_ || new V3(); let p = _g.set(0, C.top, 0), up = 0;
    if (n.dr && n.jump == null) { const d = S.drawers[n.dr.i]; p.set(d.position.x, d.position.y + 0.012, d.position.z + 0.062); if (!n.dr.on) p.z += 0.07 + 0.012 * Math.sin(n.t * 4); }
    else if (n.fan != null) { p.copy(S.tip(Math.max(1, Math.min(37, n.fan)))); if (n.fan < 0.05) p.set(C.staple[0] - 0.05, C.top + 0.03 + 0.05 * (1 - cl(n.corner)), C.staple[1] - 0.075); }
    else { const w = n.S.way; w.p(n.u, p); p.y = C.top + 0.006; if (n.tracing && n.still > 1.6) { const q = (n.still - 1.6) % 2.1; if (q < 1.2) { const e = 0.030 * Math.sin(PI * ease(q / 1.2)); w.p(Math.min(n.top, n.u + e), p); p.y = C.top + 0.006; } } }          // (nobody moves it: it goes a little way ahead and comes back)
    n.lf_.lerp(p, n.hs ? tau(dt, 16) : 1); n.hs = true; n.li = lerp(n.li || 0, n.lift ? (ctx.camera.aspect < 1 ? 1 : 2.4) : n.jump != null && n.unroll == null || n.unroll < 1 ? (ctx.camera.aspect < 1 ? 0.8 : 2.4) : 0, tau(dt, 3.4)); up = n.li; p = _t.copy(n.lf_); points(n, dt, new V3(p.x - 0.38 * up, p.y + 0.22 * up, p.z + 0.62 * up));
}
function paperwork(dt) {
    const n = N, S = n.S; if (n.dr && n.dr.on && n.dr.k < 1) n.dr.k = Math.min(1, n.dr.k + dt / 0.45); if (n.dr) S.drawers[n.dr.i].position.z = C.table[2] - 0.025 + 0.24 * ease(n.dr.k) * (n.unroll != null ? 1 - ease((n.unroll - 0.2) / 0.6) : 1);
    if (n.jump != null && n.jump < 1) { n.jump = Math.min(1, n.jump + dt / 0.62); const q = ease(n.jump), x = (n.dr.i ? 1 : -1) * C.drawer; S.plan.position.set(lerp(x * 0.2, 0, q), lerp(C.top - 0.13, C.top + 0.003, q) + 0.26 * Math.sin(PI * q), lerp(0.16, 0, q)); S.plan.rotation.x = 0; }
    if (n.unroll != null && n.unroll < 1) { n.unroll = Math.min(1, n.unroll + dt / 1.35); S.plan.position.set(0, C.top + 0.003, 0); S.lay(ease(n.unroll) * 0.985 + 0.015 * n.unroll); }
    if (n.corner != null && n.corner < 1) { n.corner = Math.min(1, n.corner + dt / 0.7); S.lay(1, 0.27 * ease(n.corner)); }
    if (n.fan != null && n.fan < n.fans) { const was = Math.floor(n.fan); n.fan = Math.min(n.fans, n.fan + dt * (n.fans > 3 ? 20 : 4.5)); S.fan(n.fan); if (n.fans > 3 && Math.floor(n.fan) !== was && was % 2) snd("closet.tick", () => noise(0.02, 0.05, 2800)); }
    if (n.flip != null) { n.flip = Math.min(1, n.flip + dt / 0.9); const q = ease(n.flip), a = S.last; a.position.set(-0.035 * q, 0.0158 + 0.355 * q + 0.018 * q, 0.039 * q); a.rotation.set(0.50 * q, 0, PI * q, "YXZ"); }
}
function lens(dt) {
    const n = N, c = n.S.set.camera, tall = ctx.camera.aspect < 1; let e, l, f;
    if (n.shot === "follow") { const W = n.S.way; W.p(Math.min(1, n.u + 0.035), _d); n.fx = n.fx ? n.fx.lerp(_d, tau(dt, 2.6)) : _d.clone(); const x = cl(n.fx.x, -0.14, tall ? 0.14 : 0.04), z = n.fx.z, back = ease((n.u - 0.80) / 0.2), h = lerp(tall ? 1.26 : 1.24, tall ? 1.72 : 1.36, back); e = _g.set(x * (1 - 0.7 * back), C.top + h, lerp(z + 0.30, -0.12, back)); l = _q.set(x * (1 - 0.7 * back), C.top, lerp(z + 0.045, -0.38, back)); f = tall ? 50 : lerp(35, 42, back); }
    else if (n.shot === "wind") { const p = n.lf || HERS; e = _g.set(p.x + 0.20, p.y + 0.16, p.z + 0.78); l = _q.set(p.x + 0.035, p.y + 0.02, p.z); f = tall ? 28 : 24; }
    else { const s = SHOT[n.shot][tall ? "t" : "w"]; e = _g.set(...s[0]); l = _q.set(...s[1]); f = s[2]; }
    if (n.from) { const q = n.from; q.t += dt; const k = ease(q.t / q.sec); n.c.lerpVectors(q.c, e, k); n.l.lerpVectors(q.l, l, k); n.fov = lerp(q.f, f, k); if (q.t >= q.sec) n.from = null; } else { n.c.copy(e); n.l.copy(l); n.fov = f; } if (n.snap) { n.snap = false; n.from = null; n.c.copy(e); n.l.copy(l); n.fov = f; }
    n.S.face.position.copy(n.c); n.S.face.intensity = FACE[n.shot] ?? 0.12;
    c.position.copy(n.c); c.lookAt(n.l); if (Math.abs(c.fov - n.fov) > 0.01) { c.fov = n.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
}
function tick(dt) {
    const n = N; n.t += dt; const use = input.pressed.interact || input.pressed.confirm; if (use) input.pressed.interact = input.pressed.confirm = false; if (n.want) { if (use || n.tap && !n.tracing) { n.hit = true; n.byFinger = !use; if (n.pick && !use) n.side = n.finger.x > innerWidth / 2 ? 1 : 0; } } n.tap = false; if (n.pick) { const x = input.moveX || 0; if (Math.abs(x) > 0.4) n.dr.i = x > 0 ? 1 : 0; }
    THUMBS.stick(n.tracing && !n.finger.on ? "soft" : "off"); if (n.pull) n.pull.t += dt; n.hum = n.pull ? ease(n.pull.t / GO.lead) : 0; n.S.str.hum(n.hum * 0.9); hear("closet.hum", n.hum);
    if (n.tracing) { n.still = (n.still || 0) + dt; n.tries = n.tries || 0; const g = asks(n, dt), was = n.u; n.u = Math.min(n.top, n.u + g); if (n.still > GO.elbow) { if (!n.elbowed) { n.elbowed = true; n.log.push("elbow"); n.elb = 0.5; } n.u = Math.min(n.top, n.u + 0.10 * dt); } else n.elbowed = false; n.S.been.to(n.u); if (n.u > was) { works(n.u); n.run = (n.run || 0) + (n.u - was) * n.S.way.len; if (n.run > 0.05) { n.run = 0; snd(n.u > n.S.way.road ? "closet.pencil" : "closet.finger", () => noise(0.03, 0.035, n.u > n.S.way.road ? 2600 : 1300)); rumble(0.03, 0.08, 14); } } }
    n.S.red.value = lerp(n.S.red.value, n.red ? 1 : 0.2, tau(dt, 2.2)); paperwork(dt); body(dt); n.S.tick(dt); n.ears.update({ t: n.t, near: 0, pan: 0, open: 0, on: 0 }); lens(dt); for (const q of [...n.w]) { q.t += dt; const r = q.fn(); if (r || q.t >= q.max) { n.w.splice(n.w.indexOf(q), 1); q.res(!!r); } }
}

export const COND = {};
export const ACT = { csgo: () => new Promise(res => { if (!N) return res(); N.res = res; }) };
export const PLACES = {};
export const SETS = { closet: { need, enter } };
export const BEATS = [{ id: "closet", cut: true, from: { set: "closet" }, steps: [["do", "csgo"]] }];
