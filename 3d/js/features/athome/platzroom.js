// features/athome/platzroom.js — FOUR MINUTES (season 2, chapter 4: 4.1; docs/next/home/platz.md), state "smPlatzRoom": a very tidy room, a desk one stands at, no chair anywhere, and a white rectangle on the floor, about as big as somebody. By itself: storymode.html?storymode=1&try=platzroom
// ✋ into the rectangle (a little crooked, that's how one steps into it), ✋ straight. Whoever does neither: Lulu goes in by herself after a while, and then there are two fingers at her shoulders.
// One room, one drawer with a few hundred cards in one draw, a clock that goes from four to two minutes past while they talk. Metres: 0 / 0 is the middle of the desk, the open side is +z; Platz stands behind it and looks to +z.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { input, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { waits } from "../fivemin/waits.js";
import { faces, unwatch } from "../fivemin/guard.js";
import { NEEDS, load, free as let_, mouth } from "../fivemin/sound.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { leaves } from "./platzlines.js";
import * as card from "../fivemin/card.js";
NEEDS.platzroom = ["clock", "paper-on", "sleeve", "light-clunk", "door-open", "box-shuffle", "step-lulu"];
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), rnd = i => { const q = Math.sin(i * 91.7 + 2.3) * 43758.5453; return q - Math.floor(q); };
/** half, back, front, up: the room · desk: half its width, its back and front edge · top: how high · box: the rectangle [x, z, half wide, half long] · drawer: its middle [x, y], how far out · door: in the right wall, from z to z · waits: s until Lulu goes in by herself, until somebody helps her stand straight */
export const R = { half: 1.60, back: -1.55, front: 3.4, up: 2.9, desk: [0.66, -0.40, 0.10], top: 1.02, box: [0.02, 0.66, 0.29, 0.25], drawer: [-0.30, 0.80, 0.24], door: [0.45, 1.33, 2.05], waits: [6.5, 5.5], cards: 340 };
const HERE = { platz: [0, -0.70, 0], in: [1.12, 0.98, -PI / 2], crooked: [0.09, 0.70, PI + 0.42], straight: [R.box[0], R.box[1], PI], behind: [R.box[0], R.box[1] + 0.56, PI], holds: [1.20, 0.20, 0.95] };
const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function makeRoom() {
    const set = makeSet({ light: "indoor", sky: "#1d211f", fov: 48, shadows: true }), sc = set.scene, own = q => set.own(q), std = (color, o = {}) => own(new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o })), add = (g, m, x, y, z, to = sc) => { const q = new THREE.Mesh(own(g), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; }, box = (w, h, d, m, x, y, z, to) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, to);
    set.hemi.intensity = 1.0; set.sun.position.set(-2.2, 4.2, 2.6);
    const low = std("#8fa39a"), high = std("#e9e4d3"), rail = std("#5f726a"), wood = std("#8d6a46", { roughness: 0.55 }), dark = std("#6b4d31", { roughness: 0.6 }), brass = std("#c2a15a", { metalness: 0.5, roughness: 0.4 }), white = std("#f6f4ec", { roughness: 0.7 }), D = R.front - R.back, zm = (R.front + R.back) / 2;
    // ── the walls: green up to there, cream above it, and the line between them dead straight
    const wall = (w, x, z, ry) => { for (const [m, y0, y1] of [[low, 0, 1.18], [high, 1.18, R.up]]) { const q = add(new THREE.PlaneGeometry(w, y1 - y0), m, x, (y0 + y1) / 2, z); q.rotation.y = ry; q.castShadow = false; } const q = box(w, 0.035, 0.02, rail, x, 1.18, z); q.rotation.y = ry; const s = box(w, 0.09, 0.024, rail, x, 0.045, z); s.rotation.y = ry; };
    wall(2 * R.half, 0, R.back, 0); wall(D, -R.half, zm, PI / 2); wall(2 * R.half, 0, R.front, PI); const [d0, d1, dh] = R.door; wall(d0 - R.back, R.half, (d0 + R.back) / 2, -PI / 2); wall(R.front - d1, R.half, (R.front + d1) / 2, -PI / 2); { const q = add(new THREE.PlaneGeometry(d1 - d0, R.up - dh), high, R.half, (R.up + dh) / 2, (d0 + d1) / 2); q.rotation.y = -PI / 2; }
    { const q = add(new THREE.PlaneGeometry(2 * R.half, D), std("#ddd8c8", { emissive: "#6d685a" }), 0, R.up, zm); q.rotation.x = PI / 2; q.castShadow = false; }
    { const f = add(new THREE.PlaneGeometry(2 * R.half, D), std("#ffffff", { roughness: 0.45, map: own(tex(512, 768, (c, w, h) => { for (let i = 0; i < 8; i++) for (let k = 0; k < 12; k++) { c.fillStyle = (i + k) % 2 ? "#6f7d78" : "#7c8a84"; c.fillRect(i * 64, k * 64, 64, 64); c.fillStyle = "rgba(255,255,255,.05)"; c.fillRect(i * 64, k * 64, 64, 1); } })) }), 0, 0, zm); f.rotation.x = -PI / 2; f.castShadow = false; }
    // ── the rectangle
    const [bx, bz, bw, bl] = R.box, paint = own(new THREE.MeshStandardMaterial({ color: "#fbfaf4", roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), T = 0.045; for (const [w, d, x, z] of [[2 * bw + T, T, 0, -bl], [2 * bw + T, T, 0, bl], [T, 2 * bl - T, -bw, 0], [T, 2 * bl - T, bw, 0]]) { const q = add(new THREE.PlaneGeometry(w, d), paint, bx + x, 0.004, bz + z); q.rotation.x = -PI / 2; q.castShadow = false; }
    // ── the desk: one stands at it. On it: a pen, a ruler, a sheet, all of them parallel
    const [hw, z0, z1] = R.desk, dm = (z0 + z1) / 2, dd = z1 - z0; box(2 * hw, 0.04, dd, wood, 0, R.top - 0.02, dm); box(2 * hw - 0.06, R.top - 0.10, 0.03, dark, 0, (R.top - 0.10) / 2 + 0.06, z1 - 0.05); for (const s of [-1, 1]) box(0.035, R.top - 0.04, dd - 0.06, wood, s * (hw - 0.03), (R.top - 0.04) / 2, dm); for (let i = 0; i < 3; i++) box(0.36, 0.70, 0.012, wood, (i - 1) * 0.40, 0.52, z1 - 0.030);
    box(0.21, 0.003, 0.295, white, 0.0, R.top + 0.0015, dm - 0.02); box(0.30, 0.004, 0.032, std("#e2bd62"), 0.32, R.top + 0.002, dm - 0.02); box(0.008, 0.008, 0.15, std("#2f4f9a"), 0.145, R.top + 0.004, dm - 0.02); { const cup = add(new THREE.CylinderGeometry(0.036, 0.032, 0.085, 20), std("#5f726a", { roughness: 0.4 }), -0.52, R.top + 0.0425, dm - 0.10); void cup; }
    // ── the drawer, on her side, and what's in it: a few hundred edges, every one of them stands straight
    const [ax, ay] = R.drawer, dr = new THREE.Group(); dr.position.set(ax, ay, 0); sc.add(dr); box(0.44, 0.19, 0.02, wood, 0, -0.02, z0 + 0.03, dr); box(0.40, 0.012, 0.42, dark, 0, -0.105, z0 + 0.25, dr); for (const s of [-1, 1]) box(0.012, 0.11, 0.42, dark, s * 0.20, -0.05, z0 + 0.25, dr); box(0.07, 0.012, 0.025, brass, 0, 0, z0 + 0.010, dr); box(0.10, 0.032, 0.004, white, 0, 0.042, z0 + 0.018, dr);
    const cards = new THREE.InstancedMesh(own(new THREE.BoxGeometry(0.118, 0.078, 0.0007)), own(new THREE.MeshStandardMaterial({ roughness: 0.9 })), R.cards), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new V3(1, 1, 1), p = new V3(), c = new THREE.Color(); for (let i = 0; i < R.cards; i++) { const row = i % 3, k = Math.floor(i / 3) / Math.ceil(R.cards / 3); M.compose(p.set((row - 1) * 0.126, -0.058 + (rnd(i) > 0.985 ? 0.010 : 0), z0 + 0.055 + k * 0.385), Q.setFromEuler(E.set(-0.10, 0, 0)), one); cards.setMatrixAt(i, M); c.set(["#f3ead2", "#efe3c6", "#f6efdc", "#e9ddc0"][Math.floor(rnd(i + 9) * 4)]).multiplyScalar(0.80 + 0.20 * rnd(i + 5)); cards.setColorAt(i, c); } cards.frustumCulled = false; dr.add(cards); set.own({ dispose() { cards.dispose(); } });
    // ── behind her: the rest of them, a wall of small drawers, one like the other
    const cols = 9, rows = 7, cw = 0.166, ch = 0.140, X0 = -R.half + 0.09; box(cols * cw + 0.06, rows * ch + 0.10, 0.30, dark, X0 + cols * cw / 2, 0.14 + rows * ch / 2, R.back + 0.15); { const N_ = cols * rows, F = new THREE.InstancedMesh(own(new THREE.BoxGeometry(cw - 0.014, ch - 0.014, 0.018)), wood, N_), K = new THREE.InstancedMesh(own(new THREE.BoxGeometry(0.034, 0.010, 0.020)), brass, N_), S = new THREE.InstancedMesh(own(new THREE.BoxGeometry(0.062, 0.026, 0.004)), white, N_); Q.identity(); for (let i = 0; i < N_; i++) { const x = X0 + (i % cols + 0.5) * cw, y = 0.14 + (Math.floor(i / cols) + 0.5) * ch; F.setMatrixAt(i, M.compose(p.set(x, y, R.back + 0.305), Q, one)); K.setMatrixAt(i, M.compose(p.set(x, y - 0.030, R.back + 0.322), Q, one)); S.setMatrixAt(i, M.compose(p.set(x, y + 0.022, R.back + 0.316), Q, one)); } for (const m of [F, K, S]) { m.receiveShadow = true; m.frustumCulled = false; sc.add(m); } set.own({ dispose() { F.dispose(); K.dispose(); S.dispose(); } }); }
    // ── the hook, and a hanger for a raincoat, with nothing on it
    const hang = new THREE.Group(); hang.position.set(1.15, 1.86, R.back + 0.02); sc.add(hang); box(0.09, 0.09, 0.02, dark, 0, 0, 0, hang); const wire = (P, r = 0.0045) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new V3(...q)), false, "catmullrom", 0.1), 40, r, 7), brass, 0, 0, 0, hang); wire([[0, 0.01, 0.01], [0, -0.005, 0.045], [0, 0.012, 0.075]], 0.007); wire([[0.012, -0.030, 0.055], [0.022, 0.004, 0.055], [0, 0.018, 0.055], [-0.018, 0, 0.055], [0, -0.045, 0.055], [0, -0.085, 0.055]]); wire([[0, -0.085, 0.055], [0.21, -0.175, 0.055], [0.20, -0.195, 0.055], [-0.20, -0.195, 0.055], [-0.21, -0.175, 0.055], [0, -0.085, 0.055]], 0.007);
    // ── the clock
    const clock = new THREE.Group(); clock.position.set(0.42, 2.18, R.back + 0.03); sc.add(clock); add(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 40).rotateX(PI / 2), rail, 0, 0, 0, clock); add(new THREE.CircleGeometry(0.172, 40), own(new THREE.MeshStandardMaterial({ roughness: 0.6, map: own(tex(256, 256, (g, w) => { g.fillStyle = "#fbfaf2"; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * PI / 30); g.fillStyle = "#2b3431"; if (i % 5) g.fillRect(-1, -114, 2, 7); else g.fillRect(-3.5, -114, 7, i % 15 ? 20 : 30); g.restore(); } })) })), 0, 0, 0.027, clock); const hand = (l, w, m, z) => { const g = new THREE.Group(); g.position.z = z; clock.add(g); box(w, l, 0.004, m, 0, l / 2 - 0.02, 0, g); return g; }, ink = std("#232b28"), H = hand(0.105, 0.014, ink, 0.034), Mi = hand(0.150, 0.010, ink, 0.040), Se = hand(0.155, 0.004, std("#c9483c"), 0.046);
    // ── the door, outward, and a bit of corridor
    const frame = std("#5f726a"); box(0.10, dh + 0.06, 0.06, frame, R.half + 0.01, dh / 2, d0 - 0.02); box(0.10, dh + 0.06, 0.06, frame, R.half + 0.01, dh / 2, d1 + 0.02); box(0.10, 0.07, d1 - d0 + 0.10, frame, R.half + 0.01, dh + 0.03, (d0 + d1) / 2); const hinge = new THREE.Group(); hinge.position.set(R.half + 0.03, 0, d0 + 0.01); sc.add(hinge); box(0.045, dh - 0.02, d1 - d0 - 0.02, wood, 0, dh / 2, (d1 - d0) / 2, hinge); const knob = add(new THREE.SphereGeometry(0.030, 16, 12), brass, -0.045, 1.0, d1 - d0 - 0.10, hinge);
    box(1.6, 0.02, 2.4, std("#59655f"), R.half + 0.86, -0.012, 0.9); const far = add(new THREE.PlaneGeometry(2.6, R.up), std("#cfc8b2"), R.half + 1.64, R.up / 2, 0.9); far.rotation.y = -PI / 2;
    return { set, dr, hinge, knob, at: (sec) => { Mi.rotation.z = -sec / 3600 * 2 * PI; H.rotation.z = -(4 + sec / 3600) / 12 * 2 * PI; Se.rotation.z = -Math.floor(sec) / 60 * 2 * PI; }, dispose() { set.dispose(); } };
}
/** the pictures: [from, to, how wide] upright · the same sideways */
const SHOT = {
    wide: { t: [[-1.05, 1.62, 3.25], [0.12, 1.16, 0], 52], w: [[-1.20, 1.55, 3.05], [0.28, 1.08, 0.1], 38] },
    floor: { t: [[-0.62, 1.42, 2.20], [0.08, 0.40, 0.55], 48], w: [[-0.75, 1.20, 2.10], [0.18, 0.40, 0.55], 38] },
    platz: { t: [[0.50, 1.50, 1.32], [-0.02, 1.27, -0.70], 33], w: [[0.62, 1.48, 1.25], [0.10, 1.33, -0.70], 28] },
    lulu: { t: [[-0.74, 1.50, -0.86], [0.03, 1.40, 0.66], 49], w: [[-0.74, 1.48, -0.86], [0.10, 1.50, 0.66], 40] },
    drawer: { t: [[-1.02, 1.72, -1.06], [-0.20, 0.88, -0.46], 48], w: [[-1.02, 1.66, -1.06], [-0.16, 0.92, -0.44], 38] },
    coat: { t: [[0.30, 1.36, 1.72], [0.97, 0.80, -0.45], 46], w: [[0.34, 1.34, 1.66], [0.90, 0.82, -0.45], 35] },
    clock: { t: [[0.42, 1.75, 0.55], [0.42, 2.10, -1.5], 24], w: [[0.42, 1.80, 0.45], [0.42, 2.14, -1.5], 17] },
    door: { t: [[-0.75, 1.55, 2.35], [1.02, 1.12, 0.55], 48], w: [[-0.60, 1.50, 2.30], [0.98, 1.10, 0.6], 36] },
};
let N = null; export const now = () => N;
export const need = () => { void load("platzroom"); return Promise.all([FOLK.ready("lulu"), readyPlatz("all")]); };
const cut = name => { const n = N; if (n.shot === name) return; n.shot = name; n.L.obj.visible = name !== "platz" && name !== "drawer" && name !== "coat"; const c = n.S.set.camera, w = { platz: [n.P], drawer: [n.P], coat: [n.P], lulu: [n.L], wide: [n.L, n.P], door: [n.L, n.P] }[name]; if (w) faces(c, ...w); else unwatch(c); };
/** ✋, or nobody for so long → true when it was her */
async function asks(sec) { const n = N; n.want = true; n.hit = false; const ok = await n.Z.when(() => n.hit, sec); n.want = false; return ok; }
async function play(n) {
    const { L, P, D, Z, S, M } = n, lean = L.def.poses.stand; L.def.poses.leandesk = { ...lean, spine: [0.13, 0, 0], chest: [0.12, 0, -0.04], head: [-0.16, 0, 0.05], R: { h: [-0.170, 1.060, 0.500], e: [-1, -0.2, -0.5], f: [0.55, -0.05, 0.85], p: [0, -1, 0.05], g: 0.10 } }; const say = (id, after) => talk.say(id, after), knobs = () => S.knob.getWorldPosition(new V3());
    // in the door. Platz looks at the floor, and one looks along
    n.go(L, ...HERE.in); await Z.wait(1.5); P.look(new V3(R.box[0], 0, R.box[1])); await Z.wait(0.5); cut("floor"); L.look(new V3(R.box[0], 0, R.box[1])); n.mine = await asks(R.waits[0]); n.go(L, ...HERE.crooked); await Z.when(() => !L.to, 4); n.open = 0; M.play("step-lulu", { vol: 0.5 }); L.look(P.B.head); await Z.wait(0.4); cut("wide"); await Z.wait(0.9); P.look(new V3(0.05, 0, 0.66)); P.feel("think"); n.stood = await asks(R.waits[1]);
    if (n.stood) n.go(L, ...HERE.straight); else { await n.go(P, 0.98, -0.55, 0.4); await n.go(P, 0.95, 1.10, -PI / 2); await n.go(P, ...HERE.behind); L.look(null); cut("wide"); await D.does("turns", { lulu: L, to: PI }); L.at[2] = PI; n.go(L, ...HERE.straight); L.look(P.B.head); await n.go(P, 0.95, 1.10, 0); await n.go(P, 0.98, -0.55, -PI / 2); await n.go(P, ...HERE.platz); }
    await Z.when(() => !L.to, 2); P.look(L.B.head); P.feel("content"); await Z.wait(0.3); P.act && P.act("nod"); await Z.wait(0.7); P.feel("level");
    // four minutes, and she's leaning on it already
    L.pose("leandesk", 0.35); await Z.wait(0.4); cut("platz"); await say("fourminutes4", 0.1); L.pose("stand", 0.15); M.play("sleeve", { vol: 0.3 }); await Z.wait(0.25); cut("lulu"); L.feel("sad"); await say("signinfront", 0.25); cut("platz"); P.feel("think"); await say("whatisitfor", 0.15); cut("lulu"); L.feel("angry"); await say("idontknow4", 0.3); L.feel("doubt");
    // the drawer
    cut("drawer"); P.feel("level"); const got = D.does("card", { drawer: new V3(R.drawer[0], R.drawer[1], R.desk[1] + 0.01), look: L.B.head }); await Z.wait(3.0); cut("platz"); await got; await say("itdoesntsay", 0.2); void D.does("cardback", { drawer: new V3(R.drawer[0], R.drawer[1], R.desk[1] + 0.01), look: L.B.head }); await Z.wait(2.2); D.free();
    // every button, from the bottom up
    cut("wide"); L.look(P.B.head); P.look(null); await n.go(P, 0.98, -0.45, -0.12); cut("coat"); P.pose("button", 0.3); await Z.wait(4.7); P.pose("stand", 0.3); await Z.wait(0.25); cut("door"); n.open = 1; M.play("door-open", { vol: 0.6 }); await n.go(P, ...HERE.holds); void D.does("door", { at: new V3(R.half - 0.02, 1.02, R.door[0] + 0.02) }); await Z.wait(0.5); n.sec = Math.max(n.sec, 120); cut("clock"); await Z.wait(1.2); cut("door"); P.look(L.B.head); await say("youdrive", 0.2); L.feel("surprised"); await Z.wait(0.4); L.look(null); await n.go(L, 1.15, 0.92, PI / 2); void n.go(L, 2.7, 0.92, PI / 2); await Z.wait(0.9); n.done = true; leaves(n.o, 0.6);
}
export async function enter(o = {}) {
    HUD.prompt(""); const S = makeRoom(), L = FOLK.lulu(), P = platz(); S.set.scene.add(L.obj, P.obj); const n = N = { S, L, P, D: platzDoes(P), Z: waits(), M: mouth(), o, t: 0, sec: 0, shot: "", open: 1, door: 1, want: false, tap: false }; n.go = (f, x, z, h) => { f.to = [x, z, h]; return n.Z.when(() => !f.to || f.to[0] !== x || f.to[1] !== z, 9); };
    n.D.on = w => { if (w === "drawer" || w === "shut") n.M.play("box-shuffle", { vol: 0.35 }); if (w === "sleeve") n.M.play("sleeve", { vol: 0.25 }); }; L.at = [R.half + 0.5, 0.92, -PI / 2]; P.at = HERE.platz.slice(); P.pose("think", 0); P.feel("level"); L.pose("stand", 0); L.feel("calm"); A.setMusic(null); cut("wide"); tick(0); setState("smPlatzRoom"); ctx.platzroom = { get now() { return N; } }; void play(n).catch(e => console.error("[platzroom]", e));
}
/** somebody goes to where she's meant to be */
function walks(f, dt, fast) { let v = 0; if (f.to) { const [x, z, h] = f.to, a = f.at, dx = x - a[0], dz = z - a[1], d = Math.hypot(dx, dz); if (d > 0.025) { v = Math.min(fast, d * 3.2 + 0.18); const s = Math.min(d, v * dt); a[0] += dx / d * s; a[1] += dz / d * s; a[2] += wrap((d > 0.22 ? Math.atan2(dx, dz) : h) - a[2]) * tau(dt, 8); } else { a[2] += wrap(h - a[2]) * tau(dt, 9); if (Math.abs(wrap(h - a[2])) < 0.03) { a[2] = h; f.to = null; } } } if (!(f === N.L && N.D.now === "turns")) f.obj.position.set(f.at[0], 0, f.at[1]); return v; }
function tick(dt) {
    const n = N; if (!n) return; n.t += dt; thumbs.pedals(false); thumbs.stick("off"); talk.tick(dt); if (n.o.card) { if (!n.carded && n.t > 0.15) { n.carded = true; card.chapter(n.o.card); } card.tick(dt); } n.sec = Math.min(n.sec + dt * 1.55, n.open === 1 && n.shot === "door" ? 1e4 : 120 + (n.shot === "clock" ? 3 : 0)); n.S.at(n.sec); const use = input.pressed.interact || input.pressed.confirm; if (use) input.pressed.interact = input.pressed.confirm = false; if (n.want && (use || n.tap || (input.moveY || 0) < -0.6 && n.shot === "floor")) n.hit = true; n.tap = false;
    const { L, P, D, S } = n, sp = talk.speaking(), vl = walks(L, dt, 1.25), vp = walks(P, dt, 1.15); P.obj.rotation.y = P.at[2]; L.obj.rotation.y = L.at[2]; L.update(dt, { walk: vl, talk: sp === "lulu" }); D.update(dt, { walk: vp, talk: sp === "platz" });
    n.door += (n.open - n.door) * tau(dt, 3.2); S.hinge.rotation.y = 1.45 * n.door; S.dr.position.z = -(D.pull || 0) * R.drawer[2]; n.M.tick(); n.M.to("clock", 0.35, { tc: 0.6 }); n.Z.tick(dt);
    if (N !== n) return; const c = S.set.camera, tall = ctx.camera.aspect < 1, [a, b, f] = SHOT[n.shot][tall ? "t" : "w"]; c.position.set(...a); c.up.set(0, 1, 0); c.lookAt(...b); if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); } c.updateMatrixWorld();
}
const FINGER = e => { if (N && !ctx.paused && !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]"))) N.tap = true; };
registerState("smPlatzRoom", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); addEventListener("pointerdown", FINGER, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; removeEventListener("pointerdown", FINGER, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const n = N; N = null; if (n.o.card) card.clear(); n.M.stop(); let_("platzroom"); unwatch(n.S.set.camera); for (const f of [n.L, n.P]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } n.S.dispose(); ctx.view = null; HUD.prompt(""); },
    update(dt) { tick(dt); },
});
addTouchButton({ id: "smRect", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });
export const SETS = { platzroom: { need, enter } };
