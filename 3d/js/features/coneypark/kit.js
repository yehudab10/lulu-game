// features/coneypark/kit.js — what the rides and the booths share: one instanced box mesh for everything made of planks,
// painted signs, a held Lulu (a seat that moves), the clock, the seats other screens see, a small HUD line.
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { save3d, wallet } from "../../core/save.js";
import { mats } from "../decor/props.js";
import { keep } from "../../core/kept.js";
import { input, addTouchButton } from "../../input.js";
import { friends } from "../together/where.js";
import { tone, noise, synth } from "../interiors/fx.js";

export const FONT = "Fredoka, Arial, sans-serif";
export { tone, noise };

// ── planks: every post, tie, brace and rail of a ride in ONE instanced mesh ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _c = new THREE.Color(), _x = new THREE.Vector3(), _z = new THREE.Vector3();
export class Planks {
    constructor() { this.list = []; }
    /** A beam w × d from a to b ([x, y, z]). */
    beam(a, b, w, d, color) {
        _a.fromArray(a); _b.fromArray(b); _s.subVectors(_b, _a);
        const l = _s.length(); if (l < 0.02) return this;
        _q.setFromUnitVectors(_y, _s.divideScalar(l));
        this.list.push([new THREE.Matrix4().compose(_a.add(_b).multiplyScalar(0.5), _q, _s.set(w, l, d)), color]);
        return this;
    }
    /** A box w × h × d turned to the axes r / u / f. */
    turned(p, r, u, f, w, h, d, color) {
        _m.makeBasis(_x.fromArray(r).negate(), _y2.fromArray(u), _z.fromArray(f)); _m.setPosition(p[0], p[1], p[2]);
        this.list.push([_m.clone().scale(_s.set(w, h, d)), color]);
        return this;
    }
    build(name) {
        const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), this.list.length);
        this.list.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, _c.set(c)); });
        mesh.name = name; mesh.castShadow = false; mesh.receiveShadow = false; mesh.computeBoundingSphere();
        this.list = null;
        return mesh;
    }
}
const _y2 = new THREE.Vector3();

/** A painted board: draw(g, w, h) on a canvas → a mesh facing +z. */
export function sign(w, h, px, draw, { glow = false } = {}) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
    draw(c.getContext("2d"), c.width, c.height);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.12 }));
    m.userData.redraw = f => { f(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
    return m;
}
export function words(g, t, x, y, size, fill, { stroke = null, lw = 0, w = 0, weight = 800, align = "center" } = {}) {
    g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = "middle"; g.lineJoin = "round";
    if (w) { const k = g.measureText(t).width; if (k > w) g.font = `${weight} ${Math.floor(size * w / k)}px ${FONT}`; }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(t, x, y); }
    g.fillStyle = fill; g.fillText(t, x, y);
}
/** Little bulbs (one instanced mesh, one draw): dull by day, bright after dark, a slow chase of light round them. */
export function bulbs(points, r, name) {
    const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(r, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), points.length);
    points.forEach((p, i) => { mesh.setMatrixAt(i, _m.makeTranslation(p[0], p[1], p[2])); mesh.setColorAt(i, _c.set("#8A7A5A")); });
    mesh.name = name; mesh.computeBoundingSphere();
    let step = -1, lit = null;
    mesh.userData.tick = (t, night) => {
        const s = night ? Math.floor(t * 2.5) : 0;
        if (s === step && lit === night) return;
        step = s; lit = night;
        for (let i = 0; i < points.length; i++) mesh.setColorAt(i, _c.set(!night ? "#E9DDB8" : (i + s) % 4 === 0 ? "#FFFFFF" : (i % 3 ? "#FFC94A" : "#FF7A4A")));
        mesh.instanceColor.needsUpdate = true;
    };
    return mesh;
}
export const isNight = () => !!(ctx.atmos && ctx.atmos.night > 0.4);
export const lowTier = () => !!(ctx.gfx && ctx.gfx.tier === "low");

// ── the clock: online the world's own (the same train at the same place on every screen), alone her own ──
let skew = 0;
export const online = () => !!(ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) || !!(ctx.party && ctx.party.active);
/** Seconds. Alone, `hurry(s)` may move it on (nobody else is waiting on that train). */
export function now() { return online() && ctx.worldClock ? (ctx.worldClock.now() / 1000) % 1e6 : ctx.time + skew; }
export function hurry(s) { if (!online() && s > 0) { skew += s; return true; } return false; }

// ── the seats: useit's moving seats (ctx.foot.pose 11 + the seat's number) — a friend sits where she sits, 0 messages ──
// 4000–4015 the coaster (train × 8 + seat) · 4020–4067 the wheel (car × 4 + seat)
const SEATS = [];
const seen = new Map();
export function seats(from, n, fn) {
    const S = { from, n, fn }; SEATS.push(S);
    return () => { const i = SEATS.indexOf(S); if (i >= 0) SEATS.splice(i, 1); };
}
/** Somebody else sat in seat `id` a moment ago (another player: asked for by her screen's copy every frame). */
export const taken = id => ctx.time - (seen.get(id) ?? -9) < 0.6;
let hooked = false;
export function hookSeats() {
    if (hooked || !ctx.useit) return;
    hooked = true;
    ctx.useit.spot(id => { for (const S of SEATS) if (id >= S.from && id < S.from + S.n) { seen.set(id, ctx.time); return S.fn(id - S.from); } return null; });
}

// ── her at a ride / a booth: the walk's controls go, a short line of what does what ──
css("coneypark", `
body.cp-busy #stickZone, body.cp-busy #footPad, body.cp-busy #touch .pedals, body.cp-busy #padHint,
body.cp-busy #touchExtra > button:not([id^="tx_cp"]) { display: none !important; }
body.cp-busy.arcade-play #touchExtra > button[id^="tx_cp"][data-v="true"] { display: flex !important; }
body.cp-busy #arcBoard .how:empty { display: none; }
#cpHow { position: fixed; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 40; pointer-events: none;
  background: rgba(255,248,238,.93); color: #2B1B2E; border-radius: 999px; padding: 5px 16px; font: 700 15px var(--font); opacity: 0; transition: opacity .5s; max-width: calc(100vw - 32px); text-align: center; }
#cpHow.on { opacity: 1; }
@media (max-width: 520px) { #cpHow { bottom: auto; top: calc(64px + env(safe-area-inset-top, 0px)); font-size: 13px; border-radius: 14px; } body.arcade-play #cpHow { top: auto; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); } }
`);
let howEl = null, howT = 0, howKey = "";
/** Said once for the device in her hands, gone after a few seconds: { touch, pad, keys } | "" */
export function how(t) {
    const s = !t ? "" : input.device === "touch" ? t.touch : input.device === "gamepad" ? t.pad : t.keys;
    if (s === howKey) return;
    howKey = s;
    if (!howEl) { howEl = document.createElement("div"); howEl.id = "cpHow"; document.body.appendChild(howEl); }
    if (s) howEl.textContent = s;
    howEl.classList.toggle("on", !!s); howT = s ? ctx.time : 0;
}
export const HER = { at: "", buttons: {} };
export function busy(id) {
    HER.at = id || "";
    document.body.classList.toggle("cp-busy", !!id);
    if (!id) how("");
}
export function tickHow() { if (howT && ctx.time - howT > 7) { howEl.classList.remove("on"); howT = 0; } }
/** Touch buttons for what she's on: [id, picture, label, action, where]. Made once. */
export function touchButton(id, emoji, label, action, at) {
    if (HER.buttons[id]) return;
    HER.buttons[id] = addTouchButton({ id: "cp" + id, emoji, label, action, visible: () => [].concat(at).includes(HER.at) });
}
/** Calm screen (⚙️) or what she told the operator: no roll, no shake, an even horizon. */
export const calm = () => !!save3d.settings.calm;
export const say = (o, t, s = 2.6) => { if (o && ctx.foot && ctx.foot.say) ctx.foot.say(o, t, s); };
/** A few coins (a sink, golden rule 5). → false: she's short. */
export function pay(n) { if (n <= 0) return true; const ok = wallet.spend(n); if (ok) tone(988, 0.08, "square", 0.05); return ok; }
/** Her head level before a seated frame: lulu/person.js adds its nods to the head bone, and the walk's clip never writes that
 *  bone back, so what a talk / a run left behind stays (she rode with her chin on her chest). */
export function headUp(me) { const h = me.bones && me.bones.Head; if (h) h.quaternion.identity(); }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

// ── one looping rush of wind (a ride's speed): made once, turned up and down ──
let wind = null;
export function rush(level, pitch = 500) {
    if (level <= 0 && !wind) return;
    const S = synth(); if (!S) return;
    const A = S.ac;
    if (!wind) {
        const n = A.sampleRate * 2, buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0); let l = 0;
        for (let i = 0; i < n; i++) { l = l * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = l * 3; }
        const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
        s.buffer = buf; s.loop = true; f.type = "bandpass"; f.Q.value = 0.5; g.gain.value = 0; s.connect(f).connect(g).connect(S.out); s.start();
        wind = { s, f, g, A };
    }
    wind.g.gain.setTargetAtTime(Math.max(0, level) * 0.22, wind.A.currentTime, 0.12); wind.f.frequency.setTargetAtTime(pitch, wind.A.currentTime, 0.12);
}
export function rushOff() { if (!wind) return; try { wind.g.gain.setTargetAtTime(0, wind.A.currentTime, 0.1); wind.s.stop(wind.A.currentTime + 0.6); } catch (e) { /* */ } wind = null; }

export const sfxWin = big => (big ? [523, 659, 784, 1047, 1319] : [523, 659, 784]).forEach((f, i) => tone(f, 0.16, "square", 0.05, 0, i * 0.09));
/** decor's four shared materials outlive a visit (the place frees everything under a plot when she leaves). */
export function keepShared() { for (const m of Object.values(mats())) keep(m, "shared"); }

// ── friends at the booths: one small field on the update her group already gets (d.x.cp = [booth, round, lane, score]) ──
let sent = "";
export function share(booth, n = 0, lane = 0, score = 0) {
    const P = ctx.party; if (!P || !P.active || !P.setX) { sent = ""; return; }
    const w = booth ? [booth, n | 0, lane, score] : null, k = JSON.stringify(w); if (k === sent) return;
    sent = k; try { P.setX("cp", w); } catch (e) { /* not connected */ }
}
const FR = []; let frAt = -1;
/** [{ uid, n, lane, score }] — the friends playing at `booth` now (read a few times a second). */
export function friendsAt(booth) {
    const P = ctx.party;
    if (!P || !P.active || !P.peer) { FR.length = 0; return FR; }
    if (ctx.time - frAt > 0.2 || ctx.time < frAt) { frAt = ctx.time; FR.length = 0; for (const uid of friends()) { const p = P.peer(uid), a = p && P.fresh(p, 8000) && p.x && p.x.cp; if (Array.isArray(a) && a.length === 4 && typeof a[0] === "string") FR.push({ uid, booth: a[0], n: a[1] | 0, lane: clamp(a[2] | 0, 0, 4), score: clamp(a[3] | 0, 0, 99) }); } }
    return FR.filter(q => q.booth === booth);
}
