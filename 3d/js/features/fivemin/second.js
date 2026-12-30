// features/fivemin/second.js — 2.5, THE SECOND DISH (state "smSecond"): East 15th Street once more. It begins as 1.2 does (dish.js: the same street, the same light on the window, the same arms, the same place to
// stand and look from), so that the hand goes out by itself. Then the arm doesn't let go. From there on the picture stays where it is until the car has driven out of it.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { cue, moveSign, promptAt } from "./night.js";
import * as F from "./neighbors.js";
import { faces } from "./guard.js";
import * as P from "./props.js";
import * as D from "./dish.js";
import { fetchHome } from "./ears.js";

/** Where the car comes to stand (her side of it under the window), how far from the kerb · metres a second: by itself, at most, at the window · seconds: until Lulu reaches out by herself; until Bubbe's eyes get to Mirel, and until she's spoken to; only the engine; until the car goes by itself; until it's black. */
export const SEC = { stop: 56.42, at: -1.95, start: 1.6, roll: 4.1, most: 6.6, creep: 1.1, alone: 3.4, sees: 3.6, hello: 5.8, quiet: 4, goes: 6, dark: 2.8 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r);
const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _q = new THREE.Quaternion();
let N = null;
export const second = { get on() { return !!N; }, get st() { return N; } };
export const need = () => { fetchHome("second"); return Promise.all([D.need(), F.mirelReady()]); };

// ── what 1.2 didn't need: a window that shuts, a blind, a dish that has fallen ──
/** The lower half of the window: k = 0 up (as always), 1 down. */
export function sash(S) {
    const { x, z, half, y0, y1 } = S.window, g = new THREE.Group(), w = "#f4efe3", h = y1 - y0 - 0.02; g.add(P.box(0.05, 0.06, half * 2, w, 0, 0.03, 0), P.box(0.05, 0.05, half * 2, w, 0, h * 0.52, 0), P.box(0.05, 0.05, half * 2, w, 0, h, 0), P.box(0.05, h, 0.05, w, 0, h / 2, half - 0.03), P.box(0.05, h, 0.05, w, 0, h / 2, 0.03 - half));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, h).rotateY(Math.PI / 2).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: "#a9bfcb", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.2, depthWrite: false })); p.castShadow = false; g.add(p); S.own(g); S.set.scene.add(g);
    return k => { g.position.set(x - 0.04, lerp(y1 - 0.265, y0 + 0.01, k), z); };
}
/** The blind behind it: slats. set(down 0…1, open 0…1): how far it hangs, how far two fingers hold it open. */
function blind(S) {
    const { x, z, half, y0, y1 } = S.window, n = 24, m = 30, top = y1 - 0.01, H = top - y0, sp = H / n, pos = new Float32Array(n * (m + 1) * 6), ix = [], nor = new Float32Array(pos.length); for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) { const a = (i * (m + 1) + j) * 2; for (const v of [a, a + 1]) { nor[v * 3] = v % 2 ? 0.55 : 0.98; nor[v * 3 + 1] = v % 2 ? 0.83 : 0.2; } if (j < m) ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setIndex(ix); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#efe6d0", roughness: 0.75, side: THREE.DoubleSide })); o.frustumCulled = false; o.receiveShadow = true; S.set.own(g, o.material); S.set.scene.add(o);
    const bar = P.box(0.04, 0.03, half * 2 - 0.04, "#e2d6ba"); S.own(bar); S.set.scene.add(bar);
    return { eye: new V3(x - 0.12, 1.46, z + 0.16), set(k, gap) {
        const low = top - Math.max(0.05, H * k); o.visible = bar.visible = k > 0; for (let i = 0; i < n; i++) { const y = Math.max(top - (i + 1) * sp, low + (n - 1 - i) * 0.0018); for (let j = 0; j <= m; j++) { const q = z - half + 0.02 + (half * 2 - 0.04) * j / m, d = (q - this.eye.z) / 0.15, r = (y + sp / 2 - this.eye.y) / sp, e = gap * Math.exp(-d * d) * (r > 0 ? 0.042 * Math.exp(-(r - 0.5) / 2.2) : -0.06 * Math.exp((r + 0.5) / 2.2)), a = (i * (m + 1) + j) * 6; pos[a] = x - 0.1; pos[a + 1] = y + e; pos[a + 2] = q; pos[a + 3] = x - 0.118; pos[a + 4] = y + sp * 1.12 + e; pos[a + 5] = q; } }
        g.attributes.position.needsUpdate = true; bar.position.set(x - 0.105, low, z);
    } };
}
/** One soft ribbon of steam, in daylight. */
function steam(S, k) {
    const u = { uT: { value: k * 7 }, uK: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(0.34 * k, 0.8 * k).translate(0, 0.4 * k, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}", fragmentShader: "varying vec2 v;uniform float uT,uK;void main(){float x=v.x-.5+sin(v.y*6.-uT*1.5)*.13*v.y+sin(v.y*14.-uT*2.2)*.05*v.y,w=.06+v.y*.17;float a=exp(-x*x/(w*w))*smoothstep(0.,.1,v.y)*(1.-smoothstep(.3,1.,v.y));a*=.62+.38*sin(v.y*10.-uT*2.+x*8.);gl_FragColor=vec4(1.,.99,.96,a*.62*uK);}" })); m.u = u; S.own(m); S.set.scene.add(m); return m;
}
/** The dish, lying in the road: one edge up on the kerb, the foil come open, half of the kugel beside it. */
function fallen(S) {
    const g = new THREE.Group(), gl = P.M("#dbe9ee", { roughness: 0.12, transparent: true, opacity: 0.88 }), d = new THREE.Group(); for (const [w, h, l, x, y, z] of [[0.4, 0.02, 0.27, 0, 0, 0], [0.4, 0.08, 0.015, 0, 0.04, 0.13], [0.4, 0.08, 0.015, 0, 0.04, -0.13], [0.015, 0.08, 0.27, 0.2, 0.04, 0], [0.015, 0.08, 0.27, -0.2, 0.04, 0], [0.05, 0.02, 0.12, 0.22, 0.075, 0], [0.05, 0.02, 0.12, -0.22, 0.075, 0]]) d.add(P.box(w, h, l, gl, x, y, z));
    const crust = (w, h, l, seed) => { const q = new THREE.BoxGeometry(w, h, l, 9, 2, 7), p = q.attributes.position, c = new Float32Array(p.count * 3), A0 = new THREE.Color("#a8642a"), B0 = new THREE.Color("#e8bd63"), C = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = y > h * 0.4, e = Math.sin(x * 61 + seed) * Math.sin(z * 53 + seed * 2); p.setXYZ(i, x + Math.sin(z * 47 + seed) * 0.008, y + (up ? e * 0.009 : 0), z + Math.sin(x * 39 + seed) * 0.008); C.copy(up ? A0 : B0).lerp(up ? B0 : A0, clamp(0.35 + e * 0.5) * 0.6).toArray(c, i * 3); } q.setAttribute("color", new THREE.BufferAttribute(c, 3)); q.computeVertexNormals(); return new THREE.Mesh(q, P.M("#ffffff", { vertexColors: true, roughness: 0.85, flatShading: true })); };
    const k1 = crust(0.2, 0.06, 0.24, 1); k1.position.set(-0.085, 0.045, 0); d.add(k1); const foil = (w, l, k) => { const q = new THREE.PlaneGeometry(w, l, 8, 8).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(i * 7.3) * 0.012 + Math.max(0, p.getX(i) + w * 0.1) ** 2 * k); q.computeVertexNormals(); return new THREE.Mesh(q, P.M("#dfe4e8", { metalness: 0.55, roughness: 0.34, flatShading: true, side: THREE.DoubleSide })); };
    const f = foil(0.34, 0.27, 5); f.position.set(-0.17, 0.1, 0); f.rotation.z = Math.PI - 0.55; d.add(f); d.rotation.set(0.0, Math.PI / 2 + 0.22, 0); const tilt = new THREE.Group(); tilt.add(d); tilt.rotation.z = -0.36; tilt.position.set(-0.05, 0.075, 0.06); g.add(tilt);
    const k2 = crust(0.17, 0.055, 0.21, 4); k2.position.set(0.055, 0.032, 0.34); k2.rotation.set(0.05, 0.7, -0.06); const k3 = crust(0.06, 0.04, 0.07, 9); k3.position.set(-0.01, 0.022, 0.53); k3.rotation.y = 1.9; g.add(k2, k3); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; S.set.own(o.geometry, o.material); } }); g.position.set(-2.93, 0, 56.1); g.visible = false; S.set.scene.add(g); return g;
}
/** Arms that get a little longer than arms are, as long as somebody reaches (both of them do; nobody can see where). */
function longer(p, s, k) { const j = p.at1 || (p.at1 = {}); for (const n of ["fore" + s, "hand" + s]) { const r = j[n] || (j[n] = p.G[n].rest.clone()); p.G[n].rest.copy(r).multiplyScalar(k); p.B[n].position.copy(p.G[n].rest); } }

/** at: "" · "again" (she drove past: the street once more, from nearer) */
export function enter() {
    HUD.prompt(""); const S = D.makePlace({ again: true }), sc = S.set.scene, L = F.lulu(), M = F.mirel(S.set).soaked(false), B = F.bubbe(S.set), K = D.theDish(S.set, true); sc.add(B.obj); K.visible = false; F.atWheel(L, S.body); L.rest0 = L.obj.position.clone(); F.knit(M); S.seat.add(M.obj); M.obj.position.set(0, -0.33, 0.02); M.obj.rotation.set(0, 0, 0); M.pose("mirror", 0); M.feel("calm");
    { const m = B.face_.own; m.glad = { smile: 1, laugh: 0.25, squint: 0.55, browL: 0.45, browR: 0.45, head: [-0.03, 0, 0.05] }; m.sees = { wide: 0.45, browL: 0.35, browR: 0.35, sad: 0.6, frown: 0.45, open: 0.10, head: [0.01, 0, 0] }; }      // (glad: it's all in her face, so that one sees it go)
    const P0 = B.def.poses; if (!P0.out) {      // (out of the window with it, as far as she goes · and the hand at the other ear: the one that's turned to the street)
        const pull = S => { const k = B.pull || 0, a = 0.008 * Math.sin(performance.now() / 260); S.bag = [0, S.bag[1], S.bag[2] + k * 0.06 + a * (1 - Math.abs(k)), S.bag[3]]; for (const s of "LR") S[s].h[2] += k * 0.06 + a * (1 - Math.abs(k)); };
        P0.out = { ...P0.give, turn: [0.42, 0, 0], hips: [0, 0.0, -0.02], spine: [0.32, 0, 0], chest: [0.16, 0, 0], neck: [-0.1, 0, 0], head: [-0.55, 0, 0], L: { ...P0.give.L, h: [0.222, 0.86, 0.66] }, R: { ...P0.give.R, h: [-0.222, 0.86, 0.66] }, bag: [0, 0.84, 0.76, 0.1], stiff: true, live: pull };
        const m = h => ({ ...h, h: [-h.h[0], h.h[1], h.h[2]], e: [-h.e[0], h.e[1], h.e[2]], f: [-h.f[0], h.f[1], h.f[2]], p: [-h.p[0], h.p[1], h.p[2]] }); P0.hers = { ...P0.ear, head: [0.05, 0.1, -0.08], R: { ...m(P0.ear.L), h: [-0.246, 1.012, 0.09] }, L: m(P0.ear.R), live: undefined };
    } B.wear({ dish: false }).pose("arms", 0);
    N = { S, L, M, B, K, sash: sash(S), blind: blind(S), down: fallen(S), st: [steam(S, 1), steam(S, 0.7), steam(S, 0.85)], phase: "drive", t: 0, ht: 0, z: -6, x: SEC.start, v: SEC.roll, vx: 0, h: 0, near: null, idle: 0, gasT: 0, cam: new V3(), look: new V3(), fov: 55, snap: true, shot: "", bx: S.window.x - 0.04, lean: 0, wk: 0, bk: 0, gap: 0, pull: 0, hush: null, log0: talk.log.length };
    N.sash(0); N.blind.set(0, 0); N.st[0].position.set(-2.95, 0.1, 56.12); N.st[1].position.set(-2.88, 0.06, 56.46); N.st[2].position.set(-3.03, 0.14, 56.02);
    A.setMusic(null); faces(N.S.set.camera); setState("smSecond"); cue("dish.street", () => { });
}
registerState("smSecond", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; n.S.dispose(); A.updateEngine(0, 0, 0, 0, false, false); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smReach", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });
const tall = () => N.S.set.camera.aspect < 1, said = id => talk.log.indexOf(id, N.log0) >= 0, inCar = (x, y, z, o = _a) => N.S.car.localToWorld(o.set(x, y, z)), headOf = (p, o) => p.B.head.getWorldPosition(o).setY(o.y + 0.12);

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const S = N.S, use = !!(Pr.interact || Pr.confirm), y = -(input.moveY || 0), sx = clamp((input.moveX || 0) + (Math.abs(input.moveX || 0) < 0.1 ? input.steer || 0 : 0), -1, 1), gas = Math.max(input.throttle || 0, y > 0.35 ? y : 0), brake = Math.max(input.brake || 0, y < -0.45 ? -y : 0), ph = N.phase, d = SEC.stop - N.z; N.near = null; if (use || gas > 0.2) N.idle = 0; else N.idle += dt;
    let want = SEC.roll, tx = null;
    if (ph === "drive") {
        want = lerp(SEC.roll, SEC.most, gas); if (brake > 0.2) want = 1.6;
        if (d < 24) { if (!N.arr) { N.arr = true; N.latch = gas > 0.3; } if (gas < 0.2) N.latch = false; if (gas > 0.4 && !N.latch) N.gasT += dt; else N.gasT = 0; if (N.gasT > 0.6 && d > 4.5) N.past = true; if (!N.past) { if (!said("fromsweater") || talk.speaking() === "mirel") want = Math.min(want, d > 6.5 ? 0.5 + d * 0.13 : 0.25); want = Math.min(want, Math.sqrt(Math.max(0, d - 0.05) * 3.6) + 0.5); if (d < 16) tx = SEC.at; } }
        if (N.past) { want = SEC.most; if (N.z > SEC.stop + 3 && !N.back) { N.back = true; N.backT = N.t; talk.say("goaround"); }
            if (N.back && !N.round && N.t - N.backT > 1.6) { const n = N; N.round = true; fade(1, 0.6).then(() => { if (N !== n) return; Object.assign(N, { z: 22, x: SEC.start, v: SEC.roll, vx: 0, past: false, back: false, round: false, arr: false, gasT: 0, snap: true, lz: null }); fade(0, 0.7); }); } }
        else if (d < 4.5 && said("fromsweater") && talk.speaking() !== "mirel") { N.phase = "arm"; N.ht = 0; N.idle = 0; N.snap = true; }
    } else if (ph === "arm") {      // the car rolls, the dish is there, the hand is free
        tx = SEC.at; want = d > 0.05 ? Math.min(SEC.creep, 0.18 + d * 0.8) : 0; if (N.took == null) { if (use) N.want = true; if (N.ht > 0.55 && d < 1.9) { N.near = "dish"; if (N.want || N.ht > SEC.alone && d < 0.6) { N.took = N.t; N.near = null; } } } else if (N.t - N.took > 0.42) { N.phase = "held"; N.ht = 0; N.hot = true; cue("dish.foil", () => noise(0.12, 0.04, 3200)); rumble(0.25, 0.4, 130); }
    } else if (ph === "held") {      // she pulls. It doesn't come
        want = d > 0.4 ? 0.7 : 0; tx = SEC.at; if (N.tug > 0) { N.tug += dt / 0.8; if (N.tug >= 1) N.tug = 0; } else if (N.ht > 0.35 && N.ht < SEC.sees + 0.5) { N.near = "dish"; if (use) { N.tug = 0.001; N.near = null; cue("dish.tug", () => noise(0.1, 0.05, 1900), 1); rumble(0.12, 0.25, 120); } }
    } else if (ph === "road") { want = 0; if (N.hush != null && N.t - N.hush > SEC.quiet) { if (!N.free) { N.free = true; S.snd.stop(); } if (gas > 0.3 || N.t - N.hush > SEC.quiet + SEC.goes) { N.phase = "off"; N.ht = 0; } } }
    else { want = N.ht < 1.1 ? 1.1 : lerp(4.2, 7, gas); tx = -0.7; if (N.z > SEC.stop + 9 && !N.black) { N.black = true; const n = N; N.dk = N.t; n.wait = true; } if (N.wait && N.t - N.dk > SEC.dark) { N.wait = false; fade(1, 1.6).then(() => { if (N) N.gone = true; }); } }
    N.v = lerp(N.v, want, tau(dt, want < N.v ? 3.4 : 1.6)); if (want === 0 && N.v < 0.06) N.v = 0; N.z += N.v * dt;
    if (tx == null) N.vx = lerp(N.vx, -sx * (1.2 + N.v * 0.34), tau(dt, 6)); else N.vx = lerp(N.vx, clamp((tx - N.x) * 1.5, -2.2, 2.2) * Math.min(1, N.v / 2), tau(dt, 5)); N.x = clamp(N.x + N.vx * dt, SEC.at - 0.02, 2.3); N.h = lerp(N.h, Math.atan2(N.vx, Math.max(2.5, N.v)) * 0.9, tau(dt, 8));
    S.car.position.set(N.x, Math.sin(N.t * 11) * 0.004 * Math.min(1, N.v) + Math.sin(N.t * 47) * 0.0012, N.z); S.car.rotation.set(0, N.h, 0); S.body.rotation.z = lerp(S.body.rotation.z, N.vx * 0.012 + (N.lean || 0) * 0.012, tau(dt, 6)); S.car.updateMatrixWorld(true); { const far = N.black ? clamp((N.t - N.dk) / 1.6) : 0; A.updateEngine(N.v * (1 - far), far ? 0 : gas, 0, 0, false, (N.hush == null || !!N.free) && far < 1); }      // (one motor at a time: in the four seconds it's the close one of second.hush; then it's gone round the corner)
   
    bubbe(dt); lulu(dt); mirel(dt); things(dt); view(dt); S.update(dt, N.x, N.z);
    thumbs.stick(N.phase === "drive" || N.phase === "road" && N.free ? "on" : N.phase === "off" ? "soft" : "off");
    if (N.near && !ctx.paused) { N.B.socket("bag").getWorldPosition(_a); promptAt(glyph("interact"), _a, S.set.camera, 46); } else if (N.free && N.phase === "road" && N.t - N.hush > SEC.quiet + 1 && !ctx.paused) promptAt(moveSign(), inCar(0, 0.7, 1.4), S.set.camera, 0); else HUD.prompt("");
}
function bubbe(dt) {
    const { B, S } = N, w = S.window, ph = N.phase, who = talk.speaking(), near = N.z > w.z - 30; let pose = "arms", mood = near ? "smile" : "calm", at = null, walk = 0;
    if (ph === "drive") { if (N.z > w.z - 13) { pose = "dish"; mood = "warm"; if (!N.full) { N.full = true; B.wear({ dish: true }); } } at = inCar(0.38, 1.45, -0.1, _c).clone(); }
    else if (ph === "arm") { pose = "out"; mood = "smile"; at = headOf(N.L, _c).clone(); }
    else if (ph === "held") { pose = "out"; const u = N.ht; mood = u < SEC.sees ? "glad" : u < SEC.sees + 0.9 ? "calm" : "sees"; at = headOf(u < SEC.sees - 0.15 ? N.L : N.M, _c).clone(); }
    else if (N.shutT == null) { const u = N.t - N.fell; pose = N.hand ? "hers" : u < 0.5 ? "arms" : "stand"; mood = N.hand ? "shut" : "sees"; at = N.hand ? headOf(N.L, _c).clone() : u < 1.1 ? _c.set(-2.9, 0.1, 56).clone() : headOf(N.M, _c).clone(); }
    else { const u = N.t - N.shutT; pose = u < 2.2 ? "hers" : "blind"; mood = "shut"; if (u < 2.2) { N.bx = lerp(w.x - 0.05, w.x - 0.6, ease(u / 0.7)); walk = u < 0.6 ? 0.5 : 0; at = headOf(N.M, _c).clone(); } else { N.bx = w.x - 0.45; at = headOf(N.M, _c).clone(); } }
    if (ph === "arm" || ph === "held") N.bx = lerp(N.bx, w.x + 0.16, tau(dt, 6)); else if (N.fell != null && N.shutT == null) N.bx = lerp(N.bx, w.x - 0.05, tau(dt, 3.5));
    const k = N.tug > 0 ? Math.sin(Math.PI * clamp(N.tug)) : 0; N.pull = lerp(N.pull, k, tau(dt, 14)); B.pull = N.pull; for (const s of "LR") longer(B, s, lerp(1, 1.22, pose === "out" ? 1 : 0));
    if (B.cur.name !== pose && !(pose === "stand" && B.cur.name === "walk")) B.pose(pose, pose === "out" ? 0.4 : pose === "hers" ? 0.7 : pose === "arms" && N.fell ? 0.12 : 0.35); if (N.mood !== mood) B.feel(N.mood = mood);
    B.obj.position.set(N.bx, 0.4, w.z + (N.shutT != null && N.t - N.shutT > 2.2 ? 0.08 : 0)); B.obj.rotation.y = Math.PI / 2 + (N.shutT != null && N.t - N.shutT > 2.2 ? 0 : -0.12); B.look(at); B.update(dt, { talk: who === "bubbe", walk });
}
function lulu(dt) {
    const L = N.L, ph = N.phase, who = talk.speaking(), out = N.took != null && N.fell == null; N.lean = lerp(N.lean, out ? 1 : N.fell != null && N.t - N.fell < 0.5 ? 0.9 : N.fell != null && N.shutT == null ? 0.35 : 0, tau(dt, out ? 9 : 4)); const k = N.lean;
    L.obj.position.copy(L.rest0); L.obj.position.x -= 0.44 * k; L.obj.position.y += 0.2 * k; L.obj.position.z -= 0.24 * k; L.obj.rotation.set(0.1 * k, -0.3 * k, 0.36 * k);      // (half standing, past Mirel, behind her)
    longer(L, "R", lerp(1, 1.06, k));
    let at = null, mood = "calm"; if (ph === "drive") { mood = /bubbeshouse|howknow/.test(talk.log[talk.log.length - 1]) && who === "lulu" ? "doubt" : "smile"; at = said("iknowit") && !said("fromsweater") || who === "lulu" && said("howknow") ? headOf(N.M, _c).clone() : N.z > N.S.window.z - 22 ? headOf(N.B, _c).clone() : null; }
    else if (ph === "arm") { mood = "smile"; at = headOf(N.B, _c).clone(); }
    else if (ph === "held") { mood = N.ht < 1.6 ? "smile" : "doubt"; at = headOf(N.swap && N.t - N.swap < 1.1 ? N.M : N.B, _c).clone(); }
    else { const u = N.shutT == null ? -1 : N.t - N.shutT; mood = u > 1 ? "late" : who === "lulu" ? "warm" : "doubt"; at = N.t - N.fell < 0.8 ? _c.set(-2.9, 0.1, 56).clone() : said("myearrings") ? headOf(N.M, _c).clone() : headOf(N.B, _c).setX(Math.max(_c.x, N.S.window.x - 0.2)).clone(); if (ph === "off") at = null; }
    if (N.lm !== mood) N.lm = mood; L.look(at);
    if (k > 0.3) { N.B.socket("bag").getWorldPosition(_b); if (N.fell != null) _b.set(-3.0, 1.16, 56.1); const w = ease((k - 0.3) / 0.5) * (N.fell != null ? 1 - ease((N.t - N.fell - 0.35) / 0.5) : 1); if (w > 0.02) { L.hand = { x: _b.x + 0.1, y: _b.y + 0.02, z: _b.z - 0.1, w, left: false }; L.reachOut(); } inCar(0.1, 1.33, -0.42, _b); L.hand = { x: _b.x, y: _b.y, z: _b.z, w: ease(k), left: true }; L.reachOut(); L.hand = null; }
    L.steer = clamp(-N.vx * 0.4, -1, 1); L.update(dt, { sit: true, talk: who === "lulu", idle: false, mood });
}
function mirel(dt) {
    const M = N.M, who = talk.speaking(), ph = N.phase, id = talk.log[talk.log.length - 1]; let pose = "sit", mood = "calm", at = null;
    if (ph === "drive" || ph === "arm" || ph === "held" && !N.turned) { pose = said("howknow") || N.z > -2 && !said("makeleft") ? "mirror" : N.z > N.S.window.z - 30 ? "mirror" : "sit"; mood = "calm"; if (ph === "drive" && pose === "sit") at = who === "mirel" && id === "makeleft" ? inCar(-0.5, 1.4, 6, _c).clone() : null; }
    else { mood = N.fell == null ? "warm" : N.shutT == null ? "calm" : said("myearrings") ? "proud" : "calm"; at = ph === "off" ? null : headOf(N.B, _c).clone(); if (at && N.shutT != null) at.set(N.S.window.x - 0.1, 1.5, N.S.window.z + 0.1); if (N.hush != null && N.t - N.hush > 1.4) at = null; }
    if (M.cur.name !== pose) M.pose(pose, pose === "sit" ? 0.8 : 0.6); if (N.mm !== mood) M.feel(N.mm = mood); M.look(at); M.update(dt, { sit: true, talk: who === "mirel" });
}
/** The dish on its way down; the window, the blind, two fingers; steam. */
function things(dt) {
    const { K } = N, u = N.fell == null ? -1 : N.t - N.fell; if (u >= 0 && !N.lies) { const g = 9.2, y = N.from.y - 0.5 * g * u * u, k = clamp(u / 0.5); K.visible = true; K.position.set(lerp(N.from.x, -2.98, k), Math.max(0.1, y), lerp(N.from.z, 56.1, k)); K.rotation.set(0.9 * k, Math.PI / 2, -0.55 * k); if (y <= 0.1) { N.lies = N.t; K.visible = false; N.down.visible = true; cue("second.drop", () => { noise(0.16, 0.24, 420); tone(140, 0.16, "triangle", 0.16, 70); tone(1900, 0.09, "sine", 0.03, 0, 0.05); }); rumble(0.5, 0.3, 160); } }
    if (N.lies) { const q = N.t - N.lies; N.down.position.y = Math.abs(Math.sin(q * 16)) * 0.035 * Math.exp(-q * 9); }
    N.st.forEach((s, i) => { s.u.uT.value += dt; s.u.uK.value = N.lies ? ease((N.t - N.lies - 0.3 - i * 0.25) / 1.4) : 0; });
    if (N.shutT != null) { const q = N.t - N.shutT, a = ease((q - 0.45) / 0.34), b = ease((q - 1.25) / 0.75), c = ease((q - 3.4) / 0.28) * (1 - ease((q - 4.7) / 0.16)); if (q > 0.45 && !N.c1) { N.c1 = 1; cue("second.window", () => { noise(0.12, 0.16, 500); tone(110, 0.14, "triangle", 0.14, 70); }); } if (q > 1.2 && !N.c2) { N.c2 = 1; cue("second.blind", () => noise(0.6, 0.05, 2600)); } if (q > 3.35 && !N.c3) { N.c3 = 1; cue("second.fingers", () => noise(0.06, 0.03, 3400)); } if (q > 4.68 && !N.c4) { N.c4 = 1; cue("second.letgo", () => noise(0.05, 0.05, 3000)); } if (q < 6) { N.sash(a); N.blind.set(b, c); } N.lifted = q > 5; }
}
function view(dt) {
    const c = N.S.set.camera, t9 = tall(); let fov, rate = 2.4;
    if (N.phase === "drive") { N.cam.set(N.x * 0.55 + 0.6, t9 ? 3.3 : 2.75, N.z - (t9 ? 7.6 : 6.6)); N.look.set(N.x * 0.55 - (t9 ? 0.9 : 1.1), t9 ? 1.1 : 1.0, N.z + 6); fov = t9 ? 62 : 52; rate = 6; }
    else { const w = N.S.window; const near = t9 ? 2.9 : 2.7, back = ease((N.z - SEC.stop + 3.9) / 3.5); fov = t9 ? 61 : 47;      // (as in 1.2; the car, coming on, pushes it back along the pavement until all three are in it)
        N.cam.set(lerp(t9 ? -2.98 : -2.75, t9 ? -2.72 : -2.6, back), lerp(1.66, t9 ? 2.0 : 1.85, back), w.z + lerp(near, t9 ? 5.2 : 3.9, back)); N.look.set(lerp(t9 ? -3.5 : -3.08, t9 ? -3.03 : -2.85, back), lerp(t9 ? 1.2 : 1.3, t9 ? 0.98 : 1.0, back), w.z - 0.05);
// to her face, slowly, for as long as they both hold on to it: there one sees it. When the window is down it goes back again, to the glass, the dish and Mirel
        const to = N.phase === "arm" ? 0 : N.phase === "held" ? ease((N.ht + 0.2) / 4.2) : 1, bk = N.shutT == null ? 0 : ease((N.t - N.shutT - 0.9) / 4), k = to * (1 - bk), f = N.fell == null ? 0 : ease((N.t - N.fell - 0.2) / 1.4);
        if (bk > 0) { N.cam.z -= (t9 ? 0.85 : 0.5) * bk; N.look.x += (t9 ? 0.22 : -0.25) * bk; N.cam.x -= (t9 ? 0.2 : 0.5) * bk; } N.cam.lerp(_a.set(t9 ? lerp(-2.8, -2.15, f) : -2.85, t9 ? 1.72 : 1.62, w.z + (t9 ? lerp(3.6, 4.0, f) : 1.8)), k); N.look.lerp(_a.set(t9 ? lerp(-3.08, -3.2, f) : -2.92 - 0.27 * f, t9 ? 1.13 : 1.36, w.z), k); fov = lerp(fov, t9 ? lerp(58, 62, f) : 39 + 3 * f, k);          /* (the three of them, the dish in the middle: her face and Mirel's both whole) */ if (N.phase !== "arm") rate = 4;
        if (N.phase === "off") { N.cam.x = -3.35; rate = 1.7; } }
    const oz = N.z - (N.lz == null ? N.z : N.lz); N.lz = N.z; const k = N.snap ? 1 : tau(dt, rate); N.c = N.c || N.cam.clone(); N.l = N.l || N.look.clone(); if (N.phase === "drive") { N.c.z += oz; N.l.z += oz; } N.c.lerp(N.cam, k); N.l.lerp(N.look, k); N.fov += (fov - N.fov) * k; N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix();
}
export const COND = { secarm: () => !N || N.phase !== "drive", secheld: () => !N || N.phase !== "arm" && N.phase !== "drive" && N.ht > SEC.hello, seclies: () => !N || !!N.lies, seclifted: () => !N || !!N.lifted, secgone: () => !N || !!N.gone };
export const ACT = {
    secturns: () => { if (N) N.turned = N.hello = true; }, secswap: () => { if (N) N.swap = N.t; },
    secdrops: () => { if (!N || N.fell != null) return; N.fell = N.t; N.phase = "road"; N.near = null; N.tug = 0; N.B.socket("bag").getWorldPosition(N.from = new V3()); N.B.wear({ dish: false }); },
    sechand: () => { if (N) { N.hand = true; cue("dish.earring", () => tone(2350, 0.5, "sine", 0.012)); } }, secshut: () => { if (N) N.shutT = N.t; },
    sechush: () => { if (!N) return; N.hush = N.t; cue("second.hush", () => N.S.snd.stop()); },
};
/** For ch2.js. */
export const BEAT = { id: "second", cut: true, from: { set: "second", mirel: "none" }, steps: [
    0.9, "makeleft", "bubbeshouse", "iknowit", "howknow", "fromsweater", ["until", "secarm"], 0.35, "catchagain", ["until", "secheld"], ["go", "secturns"], 0.5, "helloettie", 0.3, ["go", "secswap"], 1.2, ["go", "secdrops"], ["until", "seclies"], 1.3,
    "thismirel", ["go", "sechand"], 0.7, "dontknow", 0.7, ["go", "secshut"], ["until", "seclifted"], 0.5, "myearrings", 0.2, ["go", "sechush"], ["until", "secgone"] ] };
