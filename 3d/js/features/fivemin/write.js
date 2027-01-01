// features/fivemin/write.js — WRITING: the highway from above, and one thumb. Where the thumb goes, Lulu comes running after it with the cart, and it leaves gold; near the sea it rings high,
// near the land low, and at every eighth coin the cart hops: that's the beat. Nothing is asked, nothing is counted on the screen, nothing can go wrong.
// Before it a straight row, down on the road, and after it a handful more (row.js); then the picture goes up and comes down again, and it's one place all the time.
// (state "smWrite"; the numbers: wrote.js, the picture: sheet.js and shore.js, the cart: cart.js)
import { works, hammering } from "./lap.js";
import * as THREE from "three";
import { ctx, registerState, setState, addMenuItem } from "../../core/ctx.js";
import { input, glyph, rumble, fingerPlay, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { save3d, saveSoon } from "../../core/save.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import { facts } from "./state.js";
import { showPauseMenu } from "../../core/screens.js";
import { fade } from "./stage.js";
import { promptAt } from "./night.js";
import * as P from "./props.js";
import * as ROW from "./row.js";
import { GRID, STEPS, HIGH, LOW, ringing } from "./coinnotes.js";
import { slippers } from "./slippers.js";
import { makeShore } from "./shore.js";
import { FIRST, LANES, ROW as THREE8, own } from "./line.js";
import { faces } from "./guard.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { Ink, Pen, note, read as readAll, SHEET } from "./wrote.js";
import { Gold, LAMP, VIEW, at, hang, makeSheet, under } from "./sheet.js";
/** up, down: how long the picture takes (s) · coin: how big the gold is from close by (1: as big as from above) · alone: with nobody writing for so long, Mirel lays a row (s), and how fast (m/s) · still: she has written, and stands so long: is that it? (s); yes: nobody answers that either (s) · end: the cart is empty, and that has been heard (s) · wait: at the very end the light comes round, after so long at the latest (s) */
export const LIFT = { up: 4.8, down: 4.6, coin: 0.4, alone: 15, hers: 2.9, still: 12, yes: 14, end: 2.4, wait: 6 };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** big: how much bigger than life Lulu and the cart are from up here · her: how much Mirel is, and lean: how far she's tipped toward the lens (rad), or one would see nothing but her hair · Lulu behind the cart (m) · the sheet moves on: when less than this much of it is empty (0…1), so long after the thumb is up (s), so far (what was written last lies there, 0…1; the phone sideways, upright), how fast · side: one sees this much more of the sea's side (m; sideways, upright) ·
 *  edge: with the thumb this near the edge the paper comes along (0…1), so fast (m/s) · two: a second finger within so long is a hand that pushes (s) · stick: how fast with a stick or keys (m/s) */
export const WR = { big: 1.55, her: 1.75, lean: 0.65, arm: 0.9, on: 0.38, wait: 0.7, to: [0.3, 0.42], side: [0.75, 1.35], pan: 2.6, edge: 0.13, pull: 9, two: 0.35, stick: 7 };
let N = null;
export const now = () => N;
export const need = () => Promise.all([FOLK.ready("lulu", "mirel"), X.load("write"), cartReady()]);

/** What one hears. Every note is written down, too (N.heard). */
function voice() {
    const M = X.mouth(), K = X.cart(M), play = (m, vol, late, pan) => M.play("coin", { ...ringing(m), vol, late, pan }); let last = -1, same = 0, k = 0;
    return { M,
        /** the coin at height v; i: which one it is; pan −1…1 */
        coin(v, i, late, pan, own = true) { const n = note(v), m = HIGH(n); same = n === last ? same + 1 : 0; last = n; k++; const beat = i % 8 === 0, half = i % 4 === 0, vol = beat ? 0.95 : half ? 0.74 : 0.56 + 0.1 * (i % 2); play(m, vol * (same > 3 ? 0.85 : 1), late, pan * 0.6); if (same > 1 && i % 2) play(m + (same % 4 === 1 ? 7 : 12), 0.2, late + 0.012, pan * 0.6); if (own && N) N.heard.push([N.t + late, m, vol]); if (beat) { const b = LOW[Math.floor(i / 8) % LOW.length]; play(b + 12, 0.5, late, 0); play(b, 0.62, late, 0); if (own && N) N.heard.push([N.t + late, b, 0.6]); } },
        /** under the thumb itself, before the gold is there: the same note, far away; she plays it after one */
        touch(v, k) { const m = HIGH(note(v)); M.play("coin", { ...ringing(m), vol: 0.2 * k, hz: 2600, late: Math.max(0, Math.ceil(N.t / GRID) * GRID - N.t) }); N.heard.push([N.t, m, 0.12 * k, 1]); },
        /** over a coin that lies there already: it rings again */
        again(n, late) { if (N.t - (N.at2 || -1) < GRID * 1.9) return; N.at2 = N.t; play(HIGH(n), 0.34, Math.max(0, Math.ceil((N.t + late) / GRID) * GRID - N.t), 0); },
        soft(n) { play(HIGH(n), 0.13, 0, 0.3); if (N) N.heard.push([N.t, HIGH(n), 0.13]); },
        /** the first eight: one step higher each time, as in town */
        row(i) { const m = HIGH(i + 1); play(m, 0.72, 0, 0); if (N) N.heard.push([N.t, m, 0.72]); }, own(i) { const m = HIGH(i + 2); play(m, 0.62, 0, 0.1); play(m - 12, 0.2, 0.02, 0.1); if (N) N.heard.push([N.t, m, 0.62]); },
        squeak: k => K.squeak(k), creak: () => K.creak(), jam: () => K.jam(), kick(k) { K.kick(k); for (let i = 0; i < 5; i++) play(68 + STEPS[i * 3 % 5] + 12, 0.10 * k, 0.09 + i * 0.045, 0); },
        sigh: () => K.sigh(), foil() { M.play("foil", { vol: 0.5 }); }, rustle() { M.play("handbag", { vol: 0.35, rate: 1.1 }); }, clasp() { M.play("handbag", { vol: 0.5, rate: 1.5 }); },
        tick(dt) { M.tick(); const p = N.pen; K.update(dt, { v: N.mode === "near" ? N.v || 0 : p.speed, left: p.left / SHEET.cart, high: N.k, beam: wrap(N.a - Math.atan2(-(p.v - LAMP.v), p.u - LAMP.u)) }); }, clank: k => K.land(k), stop() { M.stop(0.8); } };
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
    let late = null; const onSign = e => !!(e.target.closest && e.target.closest(".prompt")); /* (right on the ✋: a tap there is night.js's; "is that it?" was answered with "no" by it. Whoever draws on from there goes on writing) */ const down = (e, sure) => { if (!N || ctx.state !== "smWrite" || ctx.paused || free(e) || e.button > 0 || hammering(true)) return; if (N.mode === "near") { if (!onSign(e)) N.tap = [e.clientX, e.clientY]; return; } if (!ok()) return; if (sure !== true && N.ask && N.ask.said && onSign(e)) { late = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } if (N.ask) unasked(); if (N.hers) takes(); const [x, y] = xy(e); if (once()) { N.idle = 0; N.touched = true; F.set(e.pointerId, { x, y, t: e.timeStamp, x0: x, y0: y }); return; } F.set(e.pointerId, { x, y, t: e.timeStamp }); if (F.size === 1) { N.idle = 0; N.pan = null; N.pd = e.timeStamp; N.touched = true; N.hold = { x, y }; const [u, v] = under(N.S.set.camera, x, y); N.glide = null; N.pen.press(u, v); ripple(u, v, 1); rumble(0.1, 0.25, 18); } else if (F.size === 2) { if (N.pen.down && (e.timeStamp - N.pd) / 1000 < WR.two) N.pen.undo(); if (!N.pen.down) { N.pan = mid(); N.glide = null; } } };
    const mid = () => { let x = 0, y = 0; for (const f of F.values()) { x += f.x; y += f.y; } return [x / F.size, y / F.size]; };
    const move = e => { if (late && late.id === e.pointerId) { if (Math.hypot(e.clientX - late.x, e.clientY - late.y) < 12) return; late = null; down(e, true); return; } const f = F.get(e.pointerId); if (!f || !N) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; for (const q of L && L.length ? L : [e]) { const x = q.clientX / innerWidth, y = q.clientY / innerHeight; if (N.pen.down && !N.pan && F.keys().next().value === e.pointerId) { const [u, v] = under(N.S.set.camera, x, y); N.pen.move(u, v, Math.max(1, q.timeStamp - f.t) / 1000); N.hold = { x, y }; N.idle = 0; } f.x = x; f.y = y; f.t = q.timeStamp; }
        if (N.pan && F.size > 1) { const m = mid(), a = under(N.S.set.camera, ...N.pan), b = under(N.S.set.camera, ...m); N.at = cl(N.at + a[0] - b[0], 0, SHEET.len); N.pv = (a[0] - b[0]) * 0.5; N.pan = m; N.idle = 0; } };
    const up = e => { if (late && late.id === e.pointerId) late = null; const first = F.keys().next().value === e.pointerId, f0 = F.get(e.pointerId); if (!F.delete(e.pointerId) || !N) return; if (first && once() && f0 && !N.pan) { if (N.open) oneTap(...under(N.S.set.camera, f0.x0, f0.y0)); } else if (first && N.pen.down) { N.pen.lift(); N.hold = null; N.wait = 0; } if (F.size < 2) N.pan = null; };
    const L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) addEventListener(n, f, { passive: true }); return { F, off() { for (const [n, f] of L) removeEventListener(n, f); F.clear(); } };
}
/** A ring on the wet road. */
function ripples(set) {
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); set.own(g); const L = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float k;varying vec2 p;void main(){float r=length(p),a=smoothstep(.10,0.,abs(r-k*.9))+.6*smoothstep(.07,0.,abs(r-k*.6));gl_FragColor=vec4(vec3(.6,.8,1.)*a*(1.-k)*.7,1.);}" })); m.scale.setScalar(3.4); m.visible = false; m.position.y = 0.03; set.own(m.material); set.scene.add(m); return m; }); let i = 0;
    return { hit(u, v) { const m = L[i++ % 4]; m.position.set(u, 0.03, -v); m.material.uniforms.k.value = 0.05; m.visible = true; }, tick(dt) { for (const m of L) if (m.visible && (m.material.uniforms.k.value += dt * 2.2) >= 1) m.visible = false; } };
}
const ripple = (u, v) => N.rip.hit(u, v);

/** ⚙️ "One tap at a time", for hands that can't draw: tap a place, and she draws a line to it; tap where she stands, and the flap shuts: then she goes there without. */
export const once = () => !!(save3d.settings && save3d.settings.oneTap);
addMenuItem("pause", { id: "smOneTap", order: 45, visible: () => ctx.state === "smWrite" && !!N && N.mode === "write", label: () => `☝️ One tap at a time: ${once() ? "on" : "off"}`, action: () => { save3d.settings.oneTap = !once(); saveSoon(); if (N) { N.off = null; N.from = null; } showPauseMenu(); } });
function oneTap(u, v) {
    const p = N.pen, at0 = N.from || [p.u, p.v]; N.wait = 0; if (Math.hypot(u - p.u, v - p.v) < 1.7 && p.idle) { N.shut = !N.shut; N.V.clank(0.7); ripple(p.u, p.v, 1); return; } ripple(u, v, 1);
    if (N.shut) { N.from = [u, v]; N.off = [u, v]; N.shut = false; return; } p.press(...at0); const n = Math.max(1, Math.ceil(Math.hypot(u - at0[0], v - at0[1]) / 0.3)); for (let i = 1; i <= n; i++) p.move(at0[0] + (u - at0[0]) * i / n, at0[1] + (v - at0[1]) * i / n, 0.05); p.lift(); N.from = [u, v]; N.off = [u, v];
}

// ── there ──
/** o: { at: "row" (before it) | "write" | "after", free: true (nothing is kept, and nothing was there), empty(): the cart is empty, and it has been quiet for a while } */
export function enter(o = {}) {
    if (N) { N.free = true; close(); } HUD.prompt(""); const S = makeSheet(), f = facts(), ink = new Ink(o.free || o.at === "row" ? "" : f.wrote), L = FOLK.lulu(), M = FOLK.mirel(), cart = makeCart(), gold = new Gold(SHEET.cart + 60); const tip = new THREE.Group(); tip.add(M.obj); S.set.scene.add(gold.obj, cart.obj, L.obj, tip); for (const q of [L.obj, M.obj]) P.foot(q); const glow = new THREE.PointLight("#ffb54a", 0, 5.5, 1.6); glow.name = "smGlow"; glow.position.set(0, 1.35, 0.1); cart.obj.add(glow);          // (the gold lights their faces, as on the way here; from above there's nobody to light)
    if (!o.free) for (const q of Object.values(slippers(L))) q.traverse(m => { if (m.isMesh) S.set.own(m.geometry, m.material); }); const start = { u: 2.6, v: FIRST[0][1] };
    if (!o.free && o.at !== "row") for (const [u, v] of FIRST) gold.add(u, v, true); const old = ink.n ? reread(ink, gold) : null, p = old || start; if (o.at === "after" && !ink.n) for (const v of LANES) for (let i = 0; i < THREE8.n; i++) gold.add(THREE8.from + i * SHEET.gap, v, true);
    N = { S, W: makeShore(S), L, M, tip, cart, glow, gold, ink, trail: trail(S.set), rip: ripples(S.set), pen: new Pen({ u: p.u + (old ? 1.2 : 0), v: p.v, left: Math.max(0, SHEET.cart - ink.n), has: gold.L }), free: !!o.free, empty: o.empty || null, open: !o.at || o.at === "write", mode: !o.at || o.at === "write" ? "write" : "near", k: !o.at || o.at === "write" ? 1 : 0, lift: null, t: 0, idle: 0, at: 0, pv: 0, glide: null, wait: 9, turn: null, a: o.at === "row" ? 1.9 : 1.2, heard: [], lulu: [p.u - 1.2, p.v], saved: ink.n, mu: p.u - 3, mv: 0.4, mw: 0, V: voice(), slot: 0, rang: [], strum: 0, waits: [], P: null, cam: null, hers: null, ask: null }; N.first = N.born = true; N.pen.again = (i, late) => { N.gold.ring(i, late); N.V.again(note(N.gold.L[i].v), late); };
    cart.on = (w, k) => { if (!N) return; if (w === "land") N.V.clank(k); else if (w === "squeak" && N.mode === "near" && !N.runs) N.V.squeak(k); }; ROW.teach(L, M); M.wear({ coat: true, bag: true }); N.hands = hands(); if (o.at === "row") ROW.before(N); if (o.at === "after") { N.runs = true; ROW.after(N); for (const [u, v] of own(ink.n ? ink.text : "", N.own)) gold.add(u, v, true); } if (!N.free && N.mode === "write" && ink.n) N.touched = true; faces(S.set.camera); setState("smWrite");
}
const reread = (ink, gold) => { let l = null; for (const c of readAll(ink.text)) { gold.add(c.u, c.v, true); l = c; } return l; };
let stick0 = false;
function close() { const n = N; keep(true); N = null; n.waits.length = 0; ROW.left(n); n.hands.off(); n.V.stop(); n.L.free(); if (n.M.own) n.M.own.dispose(); n.cart.dispose(); n.gold.dispose(); n.S.set.dispose(); }
registerState("smWrite", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.born = false; fingerPlay(true); stick0 = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; fingerPlay(false); input.stick2d = stick0; document.body.classList.remove("lulu-interior"); HUD.prompt(""); if (!N.born) close(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "wrHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.near || N.ask && N.ask.said)) });
/** Into the save: after every stroke, and in a long one every sixteen coins. */
function keep(all) { if (N.free) return; const f = facts(); if (f.wrote === N.ink.text || !N.ink.n) return; if (all || N.ink.n - N.saved >= 16) { f.wrote = N.ink.text; N.saved = N.ink.n; saveSoon(); } }
function lay(u, v, fresh, late) {
    if (N.herL) { for (const q of N.herL) N.ink.add(...q); N.pen.left = Math.max(0, N.pen.left - N.herL.length); N.herL = null; fresh = true; } const p = N.ink.add(u, v, fresh), i = N.ink.n - 1, s = _a.set(p.u, 0, -p.v).project(N.S.set.camera).x; let slot = Math.ceil((N.t + late) / GRID - 0.15); if (slot <= N.slot) slot = N.slot + 1; if (slot * GRID - N.t - late > 0.13) slot = Math.ceil((N.t + late) / GRID); N.slot = slot; late = Math.max(0, slot * GRID - N.t);
    N.gold.add(p.u, p.v, false, late); N.V.coin(p.v, i, late, cl(s, -1, 1)); if (i % 8 === 0) { N.cart.hop(1); rumble(0.35, 0.3, 40); } else rumble(0.05, 0.22, 12); return p;
}
/** The beam goes over what's written, from the land to the sea: it rings very softly, all in a row. */
function strum(a0, a1) {
    const L = N.gold.L, half = N.G.along / 2 + 3; for (let i = 0; i < L.length; i++) { const c = L[i]; if (Math.abs(c.u - N.at) > half) continue; const a = Math.atan2(-(c.v - LAMP.v), c.u - LAMP.u); if (wrap(a - a1) < 0 || wrap(a - a0) >= 0 || Math.abs(wrap(a - a1)) > 0.5) continue; const n = note(c.v); if (N.t - (N.rang[n] ?? -9) < 0.6 || N.t - N.strum < 0.028) continue; N.rang[n] = N.strum = N.t; N.V.soft(n); }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** How big everybody is just now: as in life down there, bigger the higher one is. */
const size = k => { N.L.obj.scale.setScalar(lerp(1, WR.big, k)); N.cart.obj.scale.setScalar(lerp(1, WR.big, k)); N.tip.scale.setScalar(lerp(1, WR.her, k)); N.gold.size(lerp(LIFT.coin, 1, k)); };
function tick(dt, Pr) {
    N.t += dt; const S = N.S, cam = S.set.camera, tall = cam.aspect < 1 ? 1 : 0; ROW.clock(N, dt); if (!N) return; if (N.turn == null) N.turn = tall; N.turn += (tall - N.turn) * (Math.abs(tall - N.turn) < 0.002 ? 1 : tau(dt, 7));
    if (N.lift) { const l = N.lift; l.t += dt; const q = cl(l.t / l.s); N.k = l.to ? ease(q) : 1 - ease(q); if (q >= 1) { N.lift = null; l.res(); } } size(N.k); N.quiet = (N.quiet || 0) + dt;
    N.glow.intensity = 5 * (1 - N.k) * (0.4 + 0.6 * N.pen.left / SHEET.cart);
    if (N.mode === "near") { N.near = false; ROW.near(N, dt, Pr); } else { N.near = false; above(dt, Pr); } if (!N) return;
    // the lamp goes round, and all the gold flashes
    { const a = N.a; N.a -= Math.PI * 2 / LAMP.every * dt * homing(dt); if (N.k > 0.5) strum(a, N.a); } S.U.uA.value = N.a; S.U.uNear.value = 1 - N.k; N.gold.beam(N.a, 1); N.gold.tick(dt); S.tick(dt); N.rip.tick(dt); N.trail.tick(dt, N.pen); lens(dt); N.W.tick(dt, N.a, cam, N.k, N.F || [N.pen.u, N.pen.v]); N.V.tick(dt);
}
/** After the last coin the lamp is already on its way: a little faster than usual, if it would come too late for the white at the end. N.due: so many seconds until everything has been said. → how much faster (1: as ever) */
function homing(dt) {
    if (N.due == null) return N.hurry = 1; N.due = Math.max(0, N.due - dt); const c = N.S.set.camera.position, w = Math.PI * 2 / LAMP.every, t = ((N.a - Math.atan2(-(-c.z - LAMP.v), c.x - LAMP.u)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) / w; const left = t < N.due - 0.2 ? t + LAMP.every : t;
    return N.hurry = lerp(N.hurry || 1, cl(left / (N.due + LIFT.wait * 0.45), 1, 1.7), tau(dt, 2.5));
}
/** The lens: above the paper, down by the two of them, or on its way from one to the other: straight up, and looking down more and more. */
const _p0 = new THREE.Vector3(), _d0 = new THREE.Vector3(), _d1 = new THREE.Vector3(), _l1 = new THREE.Vector3(), _u1 = new THREE.Vector3();
function lens(dt) {
    const cam = N.S.set.camera, k = N.k, side = lerp(...WR.side, N.turn), G = N.G = hang(cam, N.at, N.turn, { v: side }), H = N.S.set; H.hemi.intensity = lerp(0.95, 1.5, k); H.sun.intensity = lerp(0.8, 1.5, k); if (k >= 1) { if (cam.near !== 4) { cam.near = 4; cam.updateProjectionMatrix(); } return; }
    const c = ROW.frame(N, dt, N.turn); cam.near = k > 0.8 ? 1 : 0.08; if (k > 0) {
        _p0.copy(cam.position); _u1.copy(cam.up); _l1.set(N.at, 0, -side); _d1.copy(_p0).sub(_l1); const D1 = _d1.length(); _d1.divideScalar(D1); _d0.copy(c.p).sub(c.l); const D0 = _d0.length(); _d0.divideScalar(D0); const f = lerp(c.f, VIEW.fov, k), wide = q => Math.tan(q * Math.PI / 360), W = Math.exp(lerp(Math.log(D0 * wide(c.f)), Math.log(D1 * wide(VIEW.fov)), k)) / wide(f), t = cl(k * 1.25), q = t * t * (3 - 2 * t);
        _d0.lerp(_d1, q).normalize(); _l1.lerpVectors(c.l, _l1, k * k); cam.up.set(0, 1, 0).lerp(_u1, q).normalize(); cam.position.copy(_l1).addScaledVector(_d0, W); cam.lookAt(_l1); cam.fov = f;
    } else { cam.up.set(0, 1, 0); cam.position.copy(c.p); cam.lookAt(c.l); cam.fov = c.f; } cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
/** The picture goes up (1) or comes down (0). */
const lift = (to, s) => new Promise(res => { N.lift = { to, s, t: 0, res }; });
function above(dt, P) {
    N.idle += dt; const S = N.S, cam = S.set.camera, pen = N.pen, big = lerp(1, WR.big, N.k); thumbs.stick("off"); thumbs.pedals(false);
    // a stick, or the arrow keys: the cart rolls that way, as long as one pushes
    const x = input.device === "touch" ? 0 : input.moveX || 0, y = input.device === "touch" ? 0 : -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)); const yes = P.interact || P.confirm; if (N.hers && (l > 0.25 || yes)) takes(); if (N.ask && N.ask.said && yes) return done(); if (N.ask && l > 0.25) unasked(); if (yes && N.open) { N.shut = !N.shut; N.idle = 0; if (pen.down && N.byStick) { pen.lift(); N.byStick = false; } }
    if (N.open && l > 0.25 && !N.hands.F.size) { N.idle = 0; works(pen.u + pen.v, 0.3); const a = N.turn * Math.PI / 2, dx = x / l, dy = y / l, du = dx * Math.cos(a) - dy * Math.sin(a), dv = dy * Math.cos(a) + dx * Math.sin(a); if (!N.byStick) { N.byStick = true; N.aim = [pen.u, pen.v]; N.glide = null; if (!N.shut) pen.press(pen.u, pen.v); } const w = WR.stick * l * dt; N.aim[0] = cl(N.aim[0] + du * w, 0.6, SHEET.len - 0.6); N.aim[1] = cl(N.aim[1] + dv * w, -SHEET.out, SHEET.out); if (N.shut) { pen.u = N.aim[0]; pen.v = N.aim[1]; pen.h = Math.atan2(dv, du); pen.speed = WR.stick * l; } else pen.move(N.aim[0], N.aim[1], dt); } else if (N.byStick) { N.byStick = false; pen.lift(); }
    // a thumb near the edge draws the paper along under it
    const G = N.G ||= hang(cam, N.at, N.turn, { v: lerp(...WR.side, N.turn) }); if (N.first) { N.at = cl(pen.u + G.along * lerp(0.3, 0.12, N.turn), G.along * 0.5 - 6, SHEET.len); N.first = false; } const half = G.along / 2;
    if (pen.down && !N.byStick && N.hold) { const w = N.turn > 0.5 ? N.hold.y : N.hold.x, e = WR.edge, k = w > 1 - e ? (w - 1 + e) / e : w < e ? -(e - w) / e : 0; if (k) { N.at = cl(N.at + k * WR.pull * dt, half - 8, SHEET.len + 4 - half); } N.G = hang(cam, N.at, N.turn, { v: lerp(...WR.side, N.turn) }); if (k) { const [u, v] = under(cam, N.hold.x, N.hold.y); pen.move(u, v, dt); } }
    if (N.byStick) { const d = N.aim[0] - N.at, r = half * 0.45; if (Math.abs(d) > r) N.at = cl(N.at + (d - Math.sign(d) * r) * tau(dt, 4), half - 8, SHEET.len + 4 - half); }
    // …and with the thumb up it moves on by itself, when there isn't much of it left
    if (!pen.down && !N.hands.F.size && !N.byStick) { N.wait += dt; const end = pen.path.length ? Math.max(...pen.path.slice(-160).map(p => p.u)) : pen.u; if (!N.glide && N.touched && N.wait > WR.wait && end - (N.at - half) > (1 - WR.on) * 2 * half) N.glide = Math.min(end - lerp(...WR.to, N.turn) * 2 * half + half, SHEET.len + 4 - half); if (N.glide != null) { const d = N.glide - N.at; N.gv = lerp(N.gv || 0, cl(d * WR.pan, -26, 26), tau(dt, 5)); N.at += N.gv * dt; if (Math.abs(d) < 0.03) { N.glide = null; N.gv = 0; } } else if (Math.abs(N.pv) > 0.002) { N.at = cl(N.at + N.pv, 0, SHEET.len); N.pv *= Math.exp(-dt * 6); } } else { N.gv = 0; if (!N.pan) N.pv = 0; }
    if (N.back) { const [u, v] = N.back, d = Math.hypot(pen.u - u, pen.v - v); if (d < WR.arm * WR.big * 1.25) N.back = null; } if (!N.back) pen.tick(dt, lay); if (!pen.left && !N.open && N.empty && N.idle > 6 && !N.hands.F.size) { const f = N.empty; N.empty = null; f(); } if (!pen.left && N.open) { N.idle = 0; N.drained = N.t; N.open = false; pen.down = false; pen.path = []; pen.i = 0; }
    if (pen.down) { const L = pen.path, l = L[L.length - 1]; if (N.felt == null || l.s < N.felt) N.felt = l.s - 9; while (l.s - N.felt >= SHEET.gap) { N.felt = Math.max(N.felt + SHEET.gap, l.s - SHEET.gap); if (N.t - (N.ft || -1) > 0.05) { N.ft = N.t; N.V.touch(l.v, cl((pen.behind - 2) / 5)); rumble(0, 0.12, 8); } } }
    // done, for now: she pushes on out of what's written, to where the next of it might begin
    if (!pen.idle) N.off = null; else if (N.leave || N.touched && !N.byStick && N.wait > 0.35 && !N.hers) { if (N.leave) N.off = N.leave; if (!N.off) { const L = pen.path.slice(-160); N.off = L.length ? [cl(Math.max(...L.map(p => p.u)) + 2.3, 0.6, SHEET.len + 3), pen.v] : [pen.u, pen.v]; } const du = N.off[0] - pen.u, dv = N.off[1] - pen.v, d = Math.hypot(du, dv), w = Math.min(d, cl(d * 2.2, 0.6, N.leave ? 13 : 5.5) * dt); if (d > 0.05) { pen.u += du / d * w; pen.v += dv / d * w; pen.h = Math.atan2(dv, du); pen.speed = w / dt; } }
    if (!pen.down) keep(pen.idle); keep(false); if (pen.i < pen.path.length) N.idle = 0; if (N.hers) rows(dt); else if (!N.free) nobody(dt);
    // she runs behind it, as the back wheels of a bus: round every corner a little later
    const h0 = pen.h, w = N.w = wrap(h0 - (N.h ?? h0)); N.h = (N.h ?? h0) + w * tau(dt, 16); const R = N.hers ? N.herR : N.lulu, arm = WR.arm * big; if (N.back) { const [u, v] = N.back, d = Math.hypot(pen.u - u, pen.v - v) || 1, w = Math.min(d, 9 * dt); N.back = [u + (pen.u - u) / d * w, v + (pen.v - v) / d * w]; R[0] = N.back[0]; R[1] = N.back[1]; } let dx = pen.u - R[0], dy = pen.v - R[1]; const d = Math.hypot(dx, dy) || 1e-3; if (N.back) ; else if (d > arm) { R[0] += dx / d * (d - arm); R[1] += dy / d * (d - arm); } else if (d < arm * 0.8) { R[0] -= Math.cos(N.h) * dt * 3; R[1] -= Math.sin(N.h) * dt * 3; } dx = pen.u - R[0]; dy = pen.v - R[1]; const hb = Math.atan2(dy, dx), v = N.back ? 6 : pen.speed;
    at(pen.u, pen.v, 0, N.cart.obj.position); N.cart.obj.rotation.y = hb + Math.PI / 2; N.cart.level(pen.left / SHEET.cart); N.cart.flap(pen.gold); N.cart.tick(dt, N.back ? 0 : v, cl(wrap(N.h - hb) * 6, -6, 6)); const who = N.hers ? "mirel" : "lulu", X_ = N.hers ? N.M : N.L; if (!N.hers) { at(R[0], R[1], 0, N.L.obj.position); N.L.obj.rotation.y = hb + Math.PI / 2; } N.cart.obj.updateMatrixWorld();
    for (const [k, s] of [["hand", 1], ["hand2", -1]]) { _a.set(HANDLE.x * s, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); X_[k] = { x: _a.x, y: _a.y, z: _a.z, w: N.back ? 0 : 1, left: s > 0, g: 0.8 }; } if (!N.hers) N.L.update(dt, { walk: Math.min(v / big, 6.5), talk: talk.speaking() === "lulu" }); else { const q = N.lulu, to = N.pen.v > 0 ? -6.3 : 5.8; q[2] = lerp(q[2] || 0, cl((to - q[1]) * 1.2, -1.5, 1.5) * (Math.abs(N.herR[0] - q[0]) < 6 || Math.abs(to - q[1]) < 3 ? 1 : 1), tau(dt, 3)); q[1] += q[2] * dt; at(q[0], q[1], 0, N.L.obj.position); N.L.hand = N.L.hand2 = null; N.L.look(N.cart.obj); N.L.obj.rotation.y = Math.abs(q[2]) > 0.2 ? (q[2] > 0 ? Math.PI : 0) : lerp(N.L.obj.rotation.y, Math.PI / 2, tau(dt, 4)); N.L.update(dt, { walk: Math.abs(q[2]) / big }); }
    if (N.hers) { at(R[0], R[1], 0, N.tip.position); N.mu = R[0]; N.mv = R[1]; N.ms = 0; } else { N.M.hand = N.M.hand2 = null; }
    // Mirel, up the middle, her bag on her arm. She looks where it rings
    if (!N.hers) {
        const A = N.ask, want = A ? pen.u - 1.4 : Math.min(SHEET.len - 4, Math.max(N.mu, N.at - 1.5)), wv = A ? pen.v + (pen.v > 0 ? -1.75 : 1.75) : 0.4, go = A ? cl((want - N.mu) * 1.6, -3.2, 3.2) : cl((want - N.mu) * 0.5, 0, 1.15) * N.k, gv = cl((wv - N.mv) * 1.6, -2.6, 2.6) * (A ? 1 : 0.4); N.mw = lerp(N.mw || 0, go, tau(dt, 5)); N.mx = lerp(N.mx || 0, gv, tau(dt, 5)); N.mu += N.mw * dt; N.mv += N.mx * dt; if (A) A.there = Math.hypot(want - N.mu, wv - N.mv) < 0.35;
        const close = !A && Math.abs(pen.v - N.mv) < 1.3 && Math.abs(pen.u - N.mu) < 3; N.ms = lerp(N.ms || 0, close ? (pen.v > N.mv ? -1.5 : 1.5) : 0, tau(dt, 2)); { const du = N.mu - R[0], dv = N.mv + N.ms - R[1], d = Math.hypot(du, dv), room = 1.25 * lerp(0.5, 1, N.k); if (d < room) { const k = (room - d) * tau(dt, 9) / Math.max(d, 0.05); N.mu += (du || 0.01) * k; N.mv += (dv || 0.05) * k; } if (N.leave) { const du = N.mu - pen.u, dv = N.mv + N.ms - pen.v, d = Math.hypot(du, dv), r = 1.7 * lerp(0.7, 1, N.k); if (d < r) { const k = (r - d) * tau(dt, 11) / Math.max(d, 0.05), s = du * Math.sin(pen.h) - dv * Math.cos(pen.h) > 0 ? 1 : -1; N.mu += (du + s * Math.sin(pen.h) * 0.9) * k; N.mv += (dv - s * Math.cos(pen.h) * 0.9) * k; } } } at(N.mu, N.mv + N.ms, 0, N.tip.position);
    }
    { const a = N.turn * Math.PI / 2; N.tip.quaternion.setFromAxisAngle(_b.set(Math.cos(a), 0, -Math.sin(a)), -WR.lean * N.k); } const mv = N.hers ? v : Math.hypot(N.mw, N.mx), mh = N.hers ? hb + Math.PI / 2 : N.ask ? (N.ask.there ? Math.atan2(pen.u - N.mu, -(pen.v - N.mv)) : Math.atan2(N.mw, -N.mx)) : Math.PI / 2; N.M.obj.rotation.y += wrap(mh - N.M.obj.rotation.y) * tau(dt, 6); N.M.look(N.cart.obj); N.M.update(dt, { walk: mv > 0.08 ? mv / big : 0, talk: talk.speaking() === "mirel" });
    if (N.ask && N.ask.said) promptAt(glyph("interact"), at(pen.u, pen.v, 0.6, _a), cam, 34);
}

// ── who doesn't, and when it's done ──
/** She stands there and nobody writes: Mirel takes the handle and lays a straight row, and another, and a third. Any touch, and it's Lulu's cart. */
function nobody(dt) {
    const pen = N.pen; if (N.k < 1 || N.ask || N.done) { if (N.ask) asking(dt); return; } if (N.drained != null) { if (N.t - N.drained > LIFT.end) done(); return; }
    if (!N.open) return; if (!N.ink.n) { if (N.idle > LIFT.alone && pen.idle && !N.herL) { const R = N.lulu; N.hers = { i: 0, k: 0, s: 0 }; N.herL = []; N.herR = [R[0], R[1]]; N.L.pose("stand", 0.3); } else if (N.herL && !N.hers && N.idle > LIFT.alone) done(); return; }
    if (pen.u > SHEET.len - 1.2 && pen.idle && N.idle > 2.5) return done(); if (pen.idle && N.idle > LIFT.still && talk.idle()) N.ask = { t: 0 };
}
function rows(dt) {
    const H = N.hers, pen = N.pen, dir = H.i % 2 ? -1 : 1, v = LANES[H.i], n = THREE8.n, g = SHEET.gap, u = i => THREE8.from + (dir > 0 ? i : n - 1 - i) * g; if (H.i >= LANES.length) { H.wait = (H.wait || 0) + dt; pen.speed = lerp(pen.speed, 0, tau(dt, 6)); if (H.wait > 1.6) { N.M.pose("stand", 0.3); N.hers = null; N.lulu = [N.lulu[0], N.lulu[1]]; N.idle = 0; done(); } return; }
    const goal = H.k === 0 && !H.on ? [u(0) - dir * 0.8, v] : [u(n - 1) + dir * 0.7, v], du = goal[0] - pen.u, dv = goal[1] - pen.v, d = Math.hypot(du, dv), w = Math.min(d, LIFT.hers * dt); pen.gold = !!H.on; pen.speed = lerp(pen.speed, LIFT.hers, tau(dt, 5)); if (d > 1e-4) { pen.u += du / d * w; pen.v += dv / d * w; pen.h = Math.atan2(dv, du); }
    if (!H.on) { if (d < 0.06) H.on = true; return; } while (H.k < n && (pen.u - u(H.k)) * dir >= 0) { const i = N.herL.length; N.herL.push([u(H.k), v, H.k === 0]); N.gold.add(u(H.k), v); N.V.coin(v, i, 0, 0); if (i % 8 === 0) N.cart.hop(1); H.k++; } if (H.k >= n && d < 0.06) { H.i++; H.k = 0; H.on = false; }
}
/** Now it's Lulu's. She runs over; whatever Mirel has laid stays and counts as written, as soon as there's something more. */
function takes() { const R = N.lulu; N.hers = null; N.M.hand = N.M.hand2 = null; N.M.pose("stand", 0.3); N.L.look(null); N.back = [R[0], R[1]]; N.pen.speed = 0; N.pen.gold = false; N.idle = 0; N.touched = true; if (N.herL && !N.herL.length) N.herL = null; N.pen.has = N.gold.L.map(c => [c.u, c.v]); }
/** Mirel comes over and looks into the cart. */
function asking(dt) { const A = N.ask; A.t += dt; if (!A.said) { if (A.there || A.t > 5) { A.said = true; A.t = 0; void talk.say("isthatit"); } } else if (A.t > LIFT.yes) done(); }
function unasked() { N.ask = null; N.idle = 0; HUD.prompt(""); talk.drop("isthatit"); }
function done() { if (N.done) return; N.ask = null; HUD.prompt(""); N.done = true; N.open = false; if (N.pen.down) N.pen.lift(); N.byStick = false; keep(true); }

// ── what a chapter can ask of it ── (ch5.js; names: wr…)
const near = q => (...a) => (N ? q(N, ...a) : undefined);
export const ACT = {
    ...Object.fromEntries(Object.entries(ROW.ACT).map(([k, f]) => [k, near(f)])),
    /** The picture goes up, and it's a sheet of paper. */
    async wrUp() {
        if (!N || N.mode === "write") return; const p = N.pen; N.near = false; N.want = null; HUD.prompt(""); N.runs = true; N.cart.jam(false); N.P.lulu.to = N.P.mirel.to = null; N.L.pose("stand", 0.3); N.L.look(null); N.lulu = [N.P.lulu.u, N.P.lulu.v]; N.mu = N.P.mirel.u; N.mv = N.P.mirel.v; N.ms = N.mw = N.mx = 0; p.h = N.h; p.speed = 0; p.has = N.gold.L.map(c => [c.u, c.v]); N.F = [p.u, p.v]; N.mode = "write"; N.first = true; N.idle = 0; N.open = false; N.cam0 = null;
        const n = N; void lift(1, LIFT.up); await ROW_wait(LIFT.up * 0.8); if (N !== n) return; N.open = true; N.idle = 0;
    },
    /** It comes down again, there where the last of it lies. */
    async wrDown() {
        if (!N || N.mode === "near") return; const n = N, A = ROW.place(N.ink.n ? N.ink.text : ""), gone = () => N !== n; done(); const half = N.G ? N.G.along / 2 : 15; if (Math.abs(A.e - N.pen.u) > 34) { await fade(1, 0.45); if (gone()) return; Object.assign(N.pen, { u: A.cart[0] - 3, v: A.cart[1] }); N.lulu = [A.cart[0] - 4.5, A.cart[1]]; N.mu = A.mirel[0] - 3; N.mv = A.mirel[1]; N.at = Math.min(A.e, SHEET.len + 4 - half); void fade(0, 0.6); }
        N.leave = A.cart; N.glide = null; N.mu = Math.max(N.mu, A.e - 14); await ROW_wait(5, () => Math.hypot(N.pen.u - A.cart[0], N.pen.v - A.cart[1]) < 0.4 && N.pen.idle); if (gone()) return; const k = N.h; N.leave = N.off = null; N.pen.path = []; N.pen.i = 0; N.pen.speed = 0;
        N.P = { lulu: ROW.person(N.lulu[0], N.lulu[1], k), mirel: ROW.person(N.mu, N.mv + (N.ms || 0), 0) }; N.tip.quaternion.identity(); N.mode = "near"; N.L.hand = N.L.hand2 = null; ROW.after(N, true); for (const [u, v] of own(N.ink.n ? N.ink.text : "", N.own)) N.gold.add(u, v, true); void ROW.settle(N); await lift(0, LIFT.down);
    },
    /** The light comes round, and everything is white. */
    async wrAway() { if (!N) return; const n = N; await ROW.ACT.wrAway(N); N.due = 0; const t0 = N.t; await ROW_wait(LIFT.wait, () => N.W.on(N.a, N.S.set.camera.position.x, -N.S.set.camera.position.z, 0.24) > 0.35); if (N !== n) return; N.waited = N.t - t0; await fade(1, 0.55, "#fff3d6"); },
};
const ROW_wait = (s, fn = () => false) => new Promise(res => N.waits.push({ fn, max: s, t: 0, res }));
export const COND = { ...Object.fromEntries(Object.entries(ROW.COND).map(([k, f]) => [k, () => !!N && !!f(N)])), wrDone: () => !!N && !!N.done };
export const PLACES = {}, SETS = { wrRow: { need, enter: () => enter({ at: "row" }) }, wrWrite: { need, enter: () => enter({ at: "write" }) }, wrAfter: { need, enter: () => enter({ at: "after" }) } };
export const BEATS = [
    { id: "row", cut: true, from: { set: "wrRow" }, steps: [
        ["until", "wrGoes", [[7, ["do", "wrPush"]]]], 0.9, "alwaysacurve", 0.7, "wasrows", 0.35, ["do", "wrFace"], 0.25, "envelopes", 0.25, ["do", "wrBoth"], 0.15, "whodid", 0.3, "nobodyknocked",
        ["until", "wrFree", [[16, ["do", "wrKick"]]]], 0.6, "turnedaround", 0.3, ["do", "wrFace"], 0.2, "allbyherself", 0.7, ["do", "wrHerFace"], 0.2, "thatwasme5", 0.5, ["do", "wrBoth"], 0.3, "likedacurve", 0.9,
        ["do", "wrTwice"], "nowitruns", 0.6, "whateveryoulike", 0.5] },
    { id: "write", from: { set: "wrWrite" }, steps: [["do", "wrUp"], ["until", "wrDone"]] },
    { id: "wrote", from: { set: "wrAfter" }, steps: [["do", "wrDown"], 0.6, ["do", "wrPockets"], 0.4, ["do", "wrPurse"], ["until", "wrGiven"], ["do", "wrTurn"], ["if", "wrHers", ["thoseareyours", 0.5, "iknowtheyare"], ["thatsthat"]], 0.5, ["do", "wrAway"]] },
];
