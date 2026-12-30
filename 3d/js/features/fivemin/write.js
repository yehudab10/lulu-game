// features/fivemin/write.js — WRITING: the highway from above, and one thumb. Where the thumb goes, Lulu comes running after it with the cart, and it leaves gold; near the sea it rings high,
// near the land low, and at every eighth coin the cart hops: that's the beat. Nothing is asked, nothing is counted on the screen, nothing can go wrong.
// (state "smWrite"; the numbers: wrote.js, the picture: sheet.js, the cart: cart.js)
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { saveSoon } from "../../core/save.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import { facts } from "./state.js";
import { faces } from "./guard.js";
import { makeCart, HANDLE } from "./cart.js";
import { Ink, Pen, note, read as readAll, SHEET } from "./wrote.js";
import { Gold, LAMP, VIEW, at, hang, makeSheet, under } from "./sheet.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** big: how much bigger than life Lulu and the cart are from up here · her: how much Mirel is, and lean: how far she's tipped toward the lens (rad), or one would see nothing but her hair · Lulu behind the cart (m) · the sheet moves on: when less than this much of it is empty (0…1), so long after the thumb is up (s), so far (what was written last lies there, 0…1; the phone sideways, upright), how fast · side: one sees this much more of the sea's side (m; sideways, upright) ·
 *  edge: with the thumb this near the edge the paper comes along (0…1), so fast (m/s) · two: a second finger within so long is a hand that pushes (s) · stick: how fast with a stick or keys (m/s) */
export const WR = { big: 1.55, her: 1.75, lean: 0.65, arm: 0.9, on: 0.38, wait: 0.7, to: [0.3, 0.42], side: [0.75, 1.35], pan: 2.6, edge: 0.13, pull: 9, two: 0.35, stick: 7 };
/** The low notes under it, one every eight coins; with the ten above them it's never wrong. (A flat, F, D flat, E flat, as the radio in chapter 1.) */
/** Everything rings on one grid (s): three to a coin when she runs as she likes to, two when she hurries. One doesn't hear it, one hears that it's music. */
const GRID = 0.0421;
const STEPS = [0, 2, 4, 7, 9], HIGH = n => 68 + STEPS[n % 5] + 12 * Math.floor(n / 5), LOW = [44, 41, 37, 39, 44, 48, 37, 39];
let N = null;
export const now = () => N;
export const need = () => Promise.all([FOLK.ready("lulu", "mirel"), X.load("write")]);

/** What one hears. Every note is written down, too (N.heard). */
function voice() {
    const M = X.mouth(), play = (m, vol, late, pan) => { const take = m < 74 ? 1 : m < 86 ? 2 : 3; M.play("coin", { take, rate: 2 ** ((m - 56 - take * 12) / 12), vol, late, pan }); }; let last = -1, same = 0, k = 0;
    return { M,
        /** the coin at height v; i: which one it is; pan −1…1 */
        coin(v, i, late, pan, own = true) { const n = note(v), m = HIGH(n); same = n === last ? same + 1 : 0; last = n; k++; const beat = i % 8 === 0, half = i % 4 === 0, vol = beat ? 0.95 : half ? 0.74 : 0.56 + 0.1 * (i % 2); play(m, vol * (same > 3 ? 0.85 : 1), late, pan * 0.6); if (same > 1 && i % 2) play(m + (same % 4 === 1 ? 7 : 12), 0.2, late + 0.012, pan * 0.6); if (own && N) N.heard.push([N.t + late, m, vol]); if (beat) { const b = LOW[Math.floor(i / 8) % LOW.length]; play(b + 12, 0.5, late, 0); play(b, 0.62, late, 0); if (own && N) N.heard.push([N.t + late, b, 0.6]); } },
        /** under the thumb itself, before the gold is there: the same note, far away; she plays it after one */
        touch(v, k) { const m = HIGH(note(v)); M.play("coin", { take: m < 74 ? 1 : m < 86 ? 2 : 3, rate: 2 ** ((m - 56 - (m < 74 ? 1 : m < 86 ? 2 : 3) * 12) / 12), vol: 0.2 * k, hz: 2600, late: Math.max(0, Math.ceil(N.t / GRID) * GRID - N.t) }); N.heard.push([N.t, m, 0.12 * k, 1]); },
        /** over a coin that lies there already: it rings again */
        again(n, late) { if (N.t - (N.at2 || -1) < GRID * 1.9) return; N.at2 = N.t; play(HIGH(n), 0.34, Math.max(0, Math.ceil((N.t + late) / GRID) * GRID - N.t), 0); },
        soft(n) { play(HIGH(n), 0.13, 0, 0.3); if (N) N.heard.push([N.t, HIGH(n), 0.13]); },
        tick(sea = 1) { M.tick(); M.to("sea-storm", 0.13 * sea, { hz: 850, tc: 0.8, rate: 0.72 }); }, clank(k) { const e = N ? 1 - N.pen.left / SHEET.cart : 0; M.play("kick", { vol: (0.18 + 0.3 * e * e) * k, rate: 1.4 + 0.9 * e }); }, stop() { M.stop(0.8); } };
}
/** The line the thumb leaves on the wet road, until the gold is there: a soft spot of light every hand's breadth (the brighter one counts: rubbing in one place doesn't make it whiter). */
function trail(set) {
    const CAP = 1600, g = new THREE.PlaneGeometry(1, 1), S = new THREE.InstancedBufferAttribute(new Float32Array(CAP).fill(-1e6), 1), U = { uDone: { value: 0 }, uTip: { value: 0 }, uT: { value: 0 } }; g.rotateX(-Math.PI / 2); g.setAttribute("aS", S);
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: `attribute float aS;uniform float uDone,uTip,uT;varying vec2 p;varying float vA,vK;void main(){p=position.xz*2.;float d=aS-uDone;vK=exp(-abs(aS-uTip)*.7);vA=smoothstep(-.3,.5,d)*(.66+.08*sin(aS*2.2-uT*7.));gl_Position=vA<.001?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*(1.05+.3*vK),1.);}`, fragmentShader: "varying vec2 p;varying float vA,vK;void main(){float r=dot(p,p),a=max(0.,1.-r);gl_FragColor=vec4(mix(vec3(.36,.60,1.),vec3(.85,.93,1.),max(vK,a*a*a*.6))*a*vA*(1.+.35*vK),1.);\n#include <colorspace_fragment>\n}" }), CAP); m.count = 0; m.frustumCulled = false; m.position.y = 0.02; m.renderOrder = 0; set.own(g, m.material); set.scene.add(m);
    let n = 0, q = 0; const M4 = new THREE.Matrix4();
    return { m, tick(dt, pen) {
        U.uT.value += dt; const L = pen.path; if (L !== this.L) { this.L = L; n = 0; q = 0; S.array.fill(-1e6); S.needsUpdate = true; } const was = n = Math.max(n, pen.i - 4);
        for (; n < L.length; n++) { const p = L[n]; m.setMatrixAt(q % CAP, M4.makeTranslation(p.u, 0, -p.v)); S.array[q % CAP] = p.s; q++; } if (n !== was) { m.count = Math.min(CAP, q); m.instanceMatrix.needsUpdate = S.needsUpdate = true; }
        const p = L[Math.min(pen.i, L.length - 1)], l = L[L.length - 1]; U.uDone.value = !p || pen.i >= L.length ? 1e9 : p.start ? p.s : p.s - Math.hypot(p.u - pen.u, p.v - pen.v); U.uTip.value = pen.down && l ? l.s : -1e6;
    } };
}

// ── the hands ──
/** Everything that touches the picture. One finger writes, two push the paper, the mouse is a finger. */
function hands() {
    const F = new Map(), free = e => e.target && e.target.closest && e.target.closest("button, a, [role=button], .card, #screenCard, .overlay"), xy = e => [e.clientX / innerWidth, e.clientY / innerHeight], ok = () => N && ctx.state === "smWrite" && !ctx.paused && N.open;
    const down = e => { if (!ok() || free(e) || e.button > 0) return; const [x, y] = xy(e); F.set(e.pointerId, { x, y, t: e.timeStamp }); if (F.size === 1) { N.idle = 0; N.pan = null; N.pd = e.timeStamp; N.touched = true; N.hold = { x, y }; const [u, v] = under(N.S.set.camera, x, y); N.glide = null; N.pen.press(u, v); ripple(u, v, 1); rumble(0.1, 0.25, 18); } else if (F.size === 2) { if (N.pen.down && (e.timeStamp - N.pd) / 1000 < WR.two) N.pen.undo(); if (!N.pen.down) { N.pan = mid(); N.glide = null; } } };
    const mid = () => { let x = 0, y = 0; for (const f of F.values()) { x += f.x; y += f.y; } return [x / F.size, y / F.size]; };
    const move = e => { const f = F.get(e.pointerId); if (!f || !N) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; for (const q of L && L.length ? L : [e]) { const x = q.clientX / innerWidth, y = q.clientY / innerHeight; if (N.pen.down && !N.pan && F.keys().next().value === e.pointerId) { const [u, v] = under(N.S.set.camera, x, y); N.pen.move(u, v, Math.max(1, q.timeStamp - f.t) / 1000); N.hold = { x, y }; N.idle = 0; } f.x = x; f.y = y; f.t = q.timeStamp; }
        if (N.pan && F.size > 1) { const m = mid(), a = under(N.S.set.camera, ...N.pan), b = under(N.S.set.camera, ...m); N.at = cl(N.at + a[0] - b[0], 0, SHEET.len); N.pv = (a[0] - b[0]) * 0.5; N.pan = m; N.idle = 0; } };
    const up = e => { const first = F.keys().next().value === e.pointerId; if (!F.delete(e.pointerId) || !N) return; if (first && N.pen.down) { N.pen.lift(); N.hold = null; N.wait = 0; } if (F.size < 2) N.pan = null; };
    const L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) addEventListener(n, f, { passive: true }); return { F, off() { for (const [n, f] of L) removeEventListener(n, f); F.clear(); } };
}
/** A ring on the wet road. */
function ripples(set) {
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); set.own(g); const L = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float k;varying vec2 p;void main(){float r=length(p),a=smoothstep(.10,0.,abs(r-k*.9))+.6*smoothstep(.07,0.,abs(r-k*.6));gl_FragColor=vec4(vec3(.6,.8,1.)*a*(1.-k)*.7,1.);}" })); m.scale.setScalar(3.4); m.visible = false; m.position.y = 0.03; set.own(m.material); set.scene.add(m); return m; }); let i = 0;
    return { hit(u, v) { const m = L[i++ % 4]; m.position.set(u, 0.03, -v); m.material.uniforms.k.value = 0.05; m.visible = true; }, tick(dt) { for (const m of L) if (m.visible && (m.material.uniforms.k.value += dt * 2.2) >= 1) m.visible = false; } };
}
const ripple = (u, v) => N.rip.hit(u, v);

// ── there ──
/** o: { u: where she stands on the sheet, closed: true (the hand doesn't write yet), free: true (nothing is kept, and nothing was there), empty(): the cart is empty, and it has been quiet for a while } */
export function enter(o = {}) {
    HUD.prompt(""); const S = makeSheet(), f = facts(), ink = new Ink(o.free ? "" : f.wrote), L = FOLK.lulu(), M = FOLK.mirel(), cart = makeCart(), last = ink.n ? null : { u: o.u ?? 5, v: -1.5 }, gold = new Gold(); const tip = new THREE.Group(); tip.add(M.obj); S.set.scene.add(gold.obj, cart.obj, L.obj, tip); const old = ink.n ? reread(ink, gold) : null, p = old || last;
    N = { S, L, M, tip, cart, gold, ink, trail: trail(S.set), rip: ripples(S.set), pen: new Pen({ u: p.u + (old ? 1.2 : 0), v: p.v, left: SHEET.cart - ink.n, has: gold.L }), free: !!o.free, empty: o.empty || null, open: !o.closed, t: 0, idle: 0, at: 0, pv: 0, glide: null, wait: 9, turn: null, a: 1.2, heard: [], lulu: [p.u - 1.2, p.v], saved: ink.n, mu: p.u - 3, mv: 0.4, own: [], V: voice(), slot: 0, rang: [], strum: 0 }; N.first = true; N.pen.again = (i, late) => { N.gold.ring(i, late); N.V.again(note(N.gold.L[i].v), late); };
    cart.on = (w, k) => { if (w === "land" && N) N.V.clank(k); }; for (const q of [L.obj, cart.obj, M.obj]) q.scale.setScalar(WR.big); tip.scale.setScalar(WR.her); M.obj.scale.setScalar(1); M.wear({ coat: true, bag: true }); N.hands = hands(); faces(S.set.camera); setState("smWrite");
}
const reread = (ink, gold) => { let l = null; for (const c of readAll(ink.text)) { gold.add(c.u, c.v, true); l = c; } return l; };
registerState("smWrite", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; fingerPlay(true); document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; fingerPlay(false); document.body.classList.remove("lulu-interior"); HUD.prompt(""); const n = N; keep(true); N = null; n.hands.off(); n.V.stop(); n.L.free(); if (n.M.own) n.M.own.dispose(); n.cart.dispose(); n.gold.dispose(); n.S.set.dispose(); ctx.view = null; },
    update(dt, P) { if (N) tick(dt, P); },
});
/** Into the save: after every stroke, and in a long one every sixteen coins. */
function keep(all) { if (N.free) return; const f = facts(); if (f.wrote === N.ink.text || !N.ink.n) return; if (all || N.ink.n - N.saved >= 16) { f.wrote = N.ink.text; N.saved = N.ink.n; saveSoon(); } }
function lay(u, v, fresh, late) {
    const p = N.ink.add(u, v, fresh), i = N.ink.n - 1, s = _a.set(p.u, 0, -p.v).project(N.S.set.camera).x; let slot = Math.ceil((N.t + late) / GRID - 0.15); if (slot <= N.slot) slot = N.slot + 1; if (slot * GRID - N.t - late > 0.13) slot = Math.ceil((N.t + late) / GRID); N.slot = slot; late = Math.max(0, slot * GRID - N.t);
    N.gold.add(p.u, p.v, false, late); N.V.coin(p.v, i, late, cl(s, -1, 1)); if (i % 8 === 0) { N.cart.hop(1); rumble(0.35, 0.3, 40); } else rumble(0.05, 0.22, 12); return p;
}
/** The beam goes over what's written, from the land to the sea: it rings very softly, all in a row. */
function strum(a0, a1) {
    const L = N.gold.L, half = N.G.along / 2 + 3; for (let i = 0; i < L.length; i++) { const c = L[i]; if (Math.abs(c.u - N.at) > half) continue; const a = Math.atan2(-(c.v - LAMP.v), c.u - LAMP.u); if (wrap(a - a1) < 0 || wrap(a - a0) >= 0 || Math.abs(wrap(a - a1)) > 0.5) continue; const n = note(c.v); if (N.t - (N.rang[n] ?? -9) < 0.6 || N.t - N.strum < 0.028) continue; N.rang[n] = N.strum = N.t; N.V.soft(n); }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function tick(dt, P) {
    N.t += dt; N.idle += dt; const S = N.S, cam = S.set.camera, pen = N.pen, tall = cam.aspect < 1 ? 1 : 0; thumbs.stick("off"); thumbs.pedals(false); if (N.turn == null) N.turn = tall; N.turn += (tall - N.turn) * (Math.abs(tall - N.turn) < 0.002 ? 1 : tau(dt, 7));
    // a stick, or the arrow keys: the cart rolls that way, as long as one pushes
    const x = input.device === "touch" ? 0 : input.moveX || 0, y = input.device === "touch" ? 0 : -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)); if (P.interact || P.confirm) { N.shut = !N.shut; N.idle = 0; if (pen.down && N.byStick) { pen.lift(); N.byStick = false; } }
    if (N.open && l > 0.25 && !N.hands.F.size) { N.idle = 0; const a = N.turn * Math.PI / 2, dx = x / l, dy = y / l, du = dx * Math.cos(a) - dy * Math.sin(a), dv = dy * Math.cos(a) + dx * Math.sin(a); if (!N.byStick) { N.byStick = true; N.tip = [pen.u, pen.v]; N.glide = null; if (!N.shut) pen.press(pen.u, pen.v); } const w = WR.stick * l * dt; N.tip[0] = cl(N.tip[0] + du * w, 0.6, SHEET.len - 0.6); N.tip[1] = cl(N.tip[1] + dv * w, -SHEET.out, SHEET.out); if (N.shut) { pen.u = N.tip[0]; pen.v = N.tip[1]; pen.h = Math.atan2(dv, du); pen.speed = WR.stick * l; } else pen.move(N.tip[0], N.tip[1], dt); } else if (N.byStick) { N.byStick = false; pen.lift(); }
    // a thumb near the edge draws the paper along under it
    const G = N.G ||= hang(cam, N.at, N.turn, { v: lerp(...WR.side, N.turn) }); if (N.first) { N.at = cl(pen.u + G.along * lerp(0.3, 0.12, N.turn), G.along * 0.5 - 6, SHEET.len); N.first = false; } const half = G.along / 2;
    if (pen.down && !N.byStick && N.hold) { const w = N.turn > 0.5 ? N.hold.y : N.hold.x, e = WR.edge, k = w > 1 - e ? (w - 1 + e) / e : w < e ? -(e - w) / e : 0; if (k) { N.at = cl(N.at + k * WR.pull * dt, half - 8, SHEET.len + 4 - half); } N.G = hang(cam, N.at, N.turn, { v: lerp(...WR.side, N.turn) }); if (k) { const [u, v] = under(cam, N.hold.x, N.hold.y); pen.move(u, v, dt); } }
    if (N.byStick) { const d = N.tip[0] - N.at, r = half * 0.45; if (Math.abs(d) > r) N.at = cl(N.at + (d - Math.sign(d) * r) * tau(dt, 4), half - 8, SHEET.len + 4 - half); }
    // …and with the thumb up it moves on by itself, when there isn't much of it left
    if (!pen.down && !N.hands.F.size && !N.byStick) { N.wait += dt; const end = pen.path.length ? Math.max(...pen.path.slice(-160).map(p => p.u)) : pen.u; if (!N.glide && N.touched && N.wait > WR.wait && end - (N.at - half) > (1 - WR.on) * 2 * half) N.glide = Math.min(end - lerp(...WR.to, N.turn) * 2 * half + half, SHEET.len + 4 - half); if (N.glide != null) { const d = N.glide - N.at; N.gv = lerp(N.gv || 0, cl(d * WR.pan, -26, 26), tau(dt, 5)); N.at += N.gv * dt; if (Math.abs(d) < 0.03) { N.glide = null; N.gv = 0; } } else if (Math.abs(N.pv) > 0.002) { N.at = cl(N.at + N.pv, 0, SHEET.len); N.pv *= Math.exp(-dt * 6); } } else { N.gv = 0; if (!N.pan) N.pv = 0; }
    pen.tick(dt, lay); if (!pen.left && !N.open && N.empty && N.idle > 6 && !N.hands.F.size) { const f = N.empty; N.empty = null; f(); } if (!pen.left && N.open) { N.idle = 0; N.open = false; pen.down = false; pen.path = []; pen.i = 0; }
    if (pen.down) { const L = pen.path, l = L[L.length - 1]; if (N.felt == null || l.s < N.felt) N.felt = l.s - 9; while (l.s - N.felt >= SHEET.gap) { N.felt = Math.max(N.felt + SHEET.gap, l.s - SHEET.gap); if (N.t - (N.ft || -1) > 0.05) { N.ft = N.t; N.V.touch(l.v, cl((pen.behind - 2) / 5)); rumble(0, 0.12, 8); } } }
    // done, for now: she pushes on out of what's written, to where the next of it might begin
    if (!pen.idle) N.off = null; else if (N.touched && !N.byStick && N.wait > 0.35) { if (!N.off) { const L = pen.path.slice(-160); N.off = L.length ? [cl(Math.max(...L.map(p => p.u)) + 2.3, 0.6, SHEET.len + 3), pen.v] : [pen.u, pen.v]; } const du = N.off[0] - pen.u, dv = N.off[1] - pen.v, d = Math.hypot(du, dv), w = Math.min(d, cl(d * 2.2, 0.6, 5.5) * dt); if (d > 0.05) { pen.u += du / d * w; pen.v += dv / d * w; pen.h = Math.atan2(dv, du); pen.speed = w / dt; } }
    if (!pen.down) keep(pen.idle); keep(false); if (pen.i < pen.path.length) N.idle = 0;
    // she runs behind it, as the back wheels of a bus: round every corner a little later
    const h0 = pen.h, w = N.w = wrap(h0 - (N.h ?? h0)); N.h = (N.h ?? h0) + w * tau(dt, 16); const R = N.lulu, arm = WR.arm * WR.big; let dx = pen.u - R[0], dy = pen.v - R[1]; const d = Math.hypot(dx, dy) || 1e-3; if (d > arm) { R[0] += dx / d * (d - arm); R[1] += dy / d * (d - arm); } else if (d < arm * 0.8) { R[0] -= Math.cos(N.h) * dt * 3; R[1] -= Math.sin(N.h) * dt * 3; } dx = pen.u - R[0]; dy = pen.v - R[1]; const hb = Math.atan2(dy, dx), v = pen.speed;
    at(pen.u, pen.v, 0, N.cart.obj.position); N.cart.obj.rotation.y = hb + Math.PI / 2; N.cart.level(pen.left / SHEET.cart); N.cart.flap(pen.gold); N.cart.tick(dt, v, cl(wrap(N.h - hb) * 6, -6, 6)); at(R[0], R[1], 0, N.L.obj.position); N.L.obj.rotation.y = hb + Math.PI / 2; N.cart.obj.updateMatrixWorld();
    for (const [k, s] of [["hand", 1], ["hand2", -1]]) { _a.set(HANDLE.x * s, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); N.L[k] = { x: _a.x, y: _a.y, z: _a.z, w: 1, left: s > 0, g: 0.8 }; } N.L.update(dt, { walk: Math.min(v / WR.big, 6.5), talk: talk.speaking() === "lulu" });
    // Mirel, up the middle, her bag on her arm. She looks where it rings
    const want = Math.min(SHEET.len - 4, Math.max(N.mu, N.at - 1.5)), go = cl((want - N.mu) * 0.5, 0, 1.15); N.mu += go * dt; const near = Math.abs(pen.v - N.mv) < 1.3 && Math.abs(pen.u - N.mu) < 3; N.ms = lerp(N.ms || 0, near ? (pen.v > N.mv ? -1.5 : 1.5) : 0, tau(dt, 2)); at(N.mu, N.mv + N.ms, 0, N.tip.position); { const a = N.turn * Math.PI / 2; N.tip.quaternion.setFromAxisAngle(_b.set(Math.cos(a), 0, -Math.sin(a)), -WR.lean); } N.M.obj.rotation.y = lerp(N.M.obj.rotation.y || 0, Math.PI / 2, tau(dt, 4)); N.M.look(N.cart.obj); N.M.update(dt, { walk: go / WR.big, talk: talk.speaking() === "mirel" });
    // the lamp goes round, and all the gold flashes
    { const a = N.a; N.a -= Math.PI * 2 / LAMP.every * dt; strum(a, N.a); } S.U.uA.value = N.a; N.gold.beam(N.a, 1); N.gold.tick(dt); S.tick(dt); N.rip.tick(dt); N.trail.tick(dt, pen); N.G = hang(cam, N.at, N.turn, { v: lerp(...WR.side, N.turn) }); N.V.tick();
}
export const SETS = { write: { need, enter: () => enter() } };
