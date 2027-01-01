// features/coneypark/kit.js — what the rides and the booths share: merged boxes for everything made of planks,
// painted signs, a held Lulu (a seat that moves), the clock, the seats other screens see, a small HUD line.
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { save3d, wallet } from "../../core/save.js";
import { mats } from "../decor/props.js";
import { keep } from "../../core/kept.js";
import { input, addTouchButton, glyph } from "../../input.js";
import { friends, locate } from "../together/where.js";
import { tone, noise, synth } from "../interiors/fx.js";

export const FONT = "Fredoka, Arial, sans-serif";
export { tone, noise };

// ── planks: every post, tie, brace and rail of a ride, merged ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _c = new THREE.Color(), _x = new THREE.Vector3(), _z = new THREE.Vector3();
export class Planks {
    constructor() { this.list = []; }
    /** A beam w × d from a to b ([x, y, z]). small: left out when it's looked at from far off. */
    beam(a, b, w, d, color, small = false, open = false) {
        _a.fromArray(a); _b.fromArray(b); _s.subVectors(_b, _a);
        const l = _s.length(); if (l < 0.02) return this;
        _q.setFromUnitVectors(_y, _s.divideScalar(l));
        this.list.push([new THREE.Matrix4().compose(_a.add(_b).multiplyScalar(0.5), _q, _s.set(w, l, d)), color, small, open]);
        return this;
    }
    /** A box w × h × d turned to the axes r / u / f. */
    turned(p, r, u, f, w, h, d, color, small = false) {
        _m.makeBasis(_x.fromArray(r).negate(), _y2.fromArray(u), _z.fromArray(f)); _m.setPosition(p[0], p[1], p[2]);
        this.list.push([_m.clone().scale(_s.set(w, h, d)), color, small]);
        return this;
    }
    /** Everything (+ `more`: another list, its beams with their ends) merged into ONE mesh, one draw. open: no end faces (a beam
     *  always ends in another beam or the ground). userData.far(on): only the big beams (the small ones stand last: one number). */
    build(name, open = false, more = null) {
        const box = new THREE.BoxGeometry(1, 1, 1), P = box.attributes.position, N = box.attributes.normal, OPEN = [0, 1, 4, 5], ALL = [0, 1, 2, 3, 4, 5], n = new THREE.Matrix3(), v = _a;
        const B = [...this.list.map(q => [q[0], q[1], q[2], open || q[3] ? OPEN : ALL]), ...(more ? more.list.map(q => [q[0], q[1], q[2], q[3] ? OPEN : ALL]) : [])].sort((a, b) => (a[2] ? 1 : 0) - (b[2] ? 1 : 0)), faces = B.reduce((a, q) => a + q[3].length, 0), nv = faces * 4;
        const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), col = new Uint8Array(nv * 3), ix = new (nv > 65535 ? Uint32Array : Uint16Array)(faces * 6); let k = 0, w = 0, big = 0;
        for (const [m, c, small, F] of B) {
            n.getNormalMatrix(m); _c.set(c); if (!small) big += F.length * 6;
            for (const f of F) {
                for (const o of [0, 2, 1, 2, 3, 1]) ix[w++] = k + o;
                v.fromBufferAttribute(N, f * 4).applyMatrix3(n).normalize(); const nx = v.x * 127, ny = v.y * 127, nz = v.z * 127;
                for (let q = 0; q < 4; q++, k++) { v.fromBufferAttribute(P, f * 4 + q).applyMatrix4(m); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz; col[k * 3] = _c.r * 255; col[k * 3 + 1] = _c.g * 255; col[k * 3 + 2] = _c.b * 255; }
            }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3, true)); g.setAttribute("color", new THREE.BufferAttribute(col, 3, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere();
        const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.name = name; mesh.userData.far = on => g.setDrawRange(0, on ? big : Infinity);
        box.dispose(); this.list = null;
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
/** A built thing's shiny materials → matte ones that look the same from where she stands and cost a good deal less (HIGH keeps
 *  the shine). One matte material per shiny one, shared; own(m) hands it over for freeing. */
const MATTE = new Map();
export function matte(root) {
    if (ctx.gfx && ctx.gfx.tier === "high") return root;
    root.traverse(o => { const m = o.isMesh && o.material; if (!m || !m.isMeshStandardMaterial || m.emissiveMap || (m.emissive && m.emissive.getHex())) return; let l = MATTE.get(m); if (!l) { l = keep(new THREE.MeshLambertMaterial({ vertexColors: m.vertexColors, map: m.map, color: m.color }), "shared"); l.name = m.name; MATTE.set(m, l); } o.material = l; });
    return root;
}
/** Riders in many colours, one draw: each one's own colour dyes only what is white on them (the shirt). It dyed all of them: green faces, red hands. */
const DYED = new Map();
export function shirts(mesh) {
    const m = mesh.material; let l = DYED.get(m);
    if (!l) {
        l = keep(m.clone(), "shared"); l.name = m.name; DYED.set(m, l); const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
        l.onBeforeCompile = (sh, r) => { if (prev) prev.call(l, sh, r); sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n#if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )\n if ( min( color.r, min( color.g, color.b ) ) < 0.93 ) vColor.xyz = color.xyz;\n#endif"); };
        l.customProgramCacheKey = () => key + "|shirts";
    }
    mesh.material = l; return mesh;
}
/** She looks into a booth: no rain or snow falls between her and the counter. */
export const roof = on => { if (ctx.atmos && ctx.atmos.roof) ctx.atmos.roof(on); };
export const isNight = () => !!(ctx.atmos && ctx.atmos.night > 0.4);
export const lowTier = () => !!(ctx.gfx && ctx.gfx.tier === "low");

// ── the clock: online the world's own (the same train at the same place on every screen), alone her own. Each ride has its
// own small offset: while nobody else is near it she may be hurried along (no waiting for a train nobody else waits for);
// the moment somebody's there, a ride she isn't on runs a bit fast until it's back on the shared clock. A
// connection lost or found in the middle of a ride never moves the train under her: the offset takes up the difference. ──
const CLK = { kind: "", base: 0, at: 0, off: {}, of: {} };
/** A ride's clock: per = the seconds after which it looks the same again, on() = she's on it now (then it's left alone),
 *  group + r: where it stands, how near somebody else counts. */
export function clock(id, per, on, group, r) { CLK.of[id] = { per, on, group, r }; if (CLK.off[id] == null) CLK.off[id] = 0; }
function base() {
    let k = "own", t = ctx.time;
    if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) { k = "world"; t = (ctx.worldClock.now() / 1000) % 1e6; }
    else if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) { k = "party"; t = (ctx.party.clock() / 1000) % 1e6; }
    if (k !== CLK.kind) { if (CLK.kind) { const jump = CLK.base + (ctx.time - CLK.at) - t; for (const id in CLK.off) CLK.off[id] += jump; } CLK.kind = k; }
    CLK.base = t; CLK.at = ctx.time;
    return t;
}
/** Seconds on ride `id`'s clock. */
export const now = id => base() + (CLK.off[id] || 0);
/** Nobody else at ride `id` to wait for: she's offline, or no other player is near it. */
export const alone = id => { base(); const O = CLK.of[id]; return CLK.kind === "own" || !O || !othersAt(O.group, 0, 0, O.r).length; };
/** Move ride `id` on by s seconds — only while she's alone at it. */
export function hurry(id, s) { if (!(s > 0) || !alone(id)) return false; CLK.off[id] = (CLK.off[id] || 0) + s; return true; }
/** Somebody else is there now and nothing she'd see has begun yet: ride `id` is on everybody's clock at once → true when that moved it. */
export function join(id) { if (!CLK.off[id] || alone(id)) return false; CLK.off[id] = 0; return true; }
/** Put ride `id` at second s of its round (a plan nobody else sees). */
export function off(id, s) { base(); const O = CLK.of[id]; if (O) CLK.off[id] = s - base(); }
export function tickClock(dt) {
    for (const id in CLK.of) {
        const O = CLK.of[id], P = O.per; if (!CLK.off[id] || O.on() || alone(id)) continue;
        const r = ((CLK.off[id] % P) + P) % P;
        CLK.off[id] = r < 4 ? Math.max(0, r - dt * 0.6) : r + dt * 1.4 >= P ? 0 : r + dt * 1.4;
    }
}
export const clockInfo = CLK;

/** Two people took one place in the same second (o = the other one): true = it's hers to move over (the same answer, the
 *  other way round, on the other screen). */
export const yields = o => !!o && String(o.me || "") > String(o.id || "");
/** Who sits in seat `id` (4000–4067)? */
export const sitter = id => others().find(o => o.f && o.f[0] === 11 && seatOf(o.f[3]) === id) || null;
/** A seat's number, whether her hands are up or not. */
export const seatOf = id => (id >= 4090 ? id - 6 : id >= 4084 ? id : id >= 4068 ? id - 68 : (id >= 3860 && id < 3896 && (id - 3860) % 12 >= 6) || (id >= 3400 && id < 3460 && (id - 3400) % 12 >= 6) ? id - 6 : id);          // (3400–3459: the lots on the sand)

// ── who else is in Coney Island (friends + strangers), read a few times a second: { id, x, z (world), f: the foot code } ──
const OT = []; let otAt = -1;
export function others() {
    if (ctx.time - otAt < 0.15 && ctx.time >= otAt) return OT;
    otAt = ctx.time; OT.length = 0;
    const P = ctx.party;
    if (P && P.active && P.peer) for (const uid of friends()) { const l = locate(uid), p = P.peer(uid); if (l && l.kind === "here" && l.zone === "coney" && P.fresh(p, 8000)) OT.push({ id: uid, me: P.uid, x: l.x, z: l.z, f: p.x && Array.isArray(p.x.f) ? p.x.f : null }); }
    if (ctx.mp && ctx.mp.drawnPeers) for (const p of ctx.mp.drawnPeers()) if (p.foot) OT.push({ id: p.id, me: ctx.mp.myId, x: p.x, z: p.z, f: p.f || null });
    return OT;
}
const _w = new THREE.Vector3();
/** The others within r metres of (x, z) in `group`'s frame. */
export function othersAt(group, x, z, r) { if (!others().length) return OT; _w.set(x, 0, z).applyMatrix4(group.matrixWorld); return others().filter(o => Math.hypot(o.x - _w.x, o.z - _w.z) < r); }

// ── the seats: useit's moving seats (ctx.foot.pose 11 + the seat's number) — a friend sits where she sits, 0 messages ──
// 4084–4095 what players build (features/works), the first lot; 3860–3895 the next ones (6 seats, the same 6 with hands up) · 4000–4015 the coaster (train × 8 + seat) · 4068–4083 the same seats with her hands up · 4020–4067 the wheel (car × 4 + seat)
const SEATS = [];
const REACH = 120;          // (m from where she got on: the train runs over 50 m out, and past useit's 40 the others saw her back at the gate, her seat empty)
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
    ctx.useit.spot(id => { for (const S of SEATS) if (id >= S.from && id < S.from + S.n) { seen.set(seatOf(id), ctx.time); const r = S.fn(id - S.from); if (r) r.reach = REACH; return r; } return null; });
}

// ── her at a ride / a booth: the walk's controls go, a short line of what does what ──
css("coneypark", `
body.cp-busy #stickZone, body.cp-busy #footPad, body.cp-busy #touch .pedals, body.cp-busy #padHint,
body.cp-busy #touchExtra > button:not([id^="tx_cp"]) { display: none !important; }
body.cp-busy.arcade-play #touchExtra#touchExtra#touchExtra > button[id^="tx_cp"][data-v="true"] { display: flex !important; }
body.cp-busy #arcBoard .how:empty { display: none; }
body.cp-busy #tripLabel { visibility: hidden !important; }      /* (the ride's help line and the scoreboard hang where the street sign is) */
#cpHow { position: fixed; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 40; pointer-events: none;
  background: rgba(255,248,238,.93); color: #2B1B2E; border-radius: 999px; padding: 5px 16px; font: 700 15px var(--font); opacity: 0; transition: opacity .5s; max-width: calc(100vw - 32px); text-align: center; }
#cpHow.on { opacity: 1; }
@media (max-height: 480px) { #cpHow.touch { bottom: auto; top: calc(12px + env(safe-area-inset-top, 0px)); font-size: 14px; } body.arcade-play #cpHow.touch { top: calc(74px + env(safe-area-inset-top, 0px)); } }
@media (max-width: 520px) { #cpHow { bottom: auto; top: calc(64px + env(safe-area-inset-top, 0px)); font-size: 13px; border-radius: 14px; } body.arcade-play #cpHow { top: auto; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); } }
`);
let howEl = null, howT = 0, howKey = "", howOf = null;
/** Said once for the device in her hands, gone after a few seconds: { touch, pad, keys } | "" */
export function how(t) {
    howOf = t || null;
    const s = !t ? "" : input.device === "touch" ? t.touch : input.device === "gamepad" ? t.pad.replace(/\{(\w+)\}/g, (_, a) => glyph(a)) : t.keys;          // (the pad's own names: {interact} ✕ / A, {back} ○ / B, {honk} L1 / LB, {camera} △ / Y)
    if (s === howKey) return;
    howKey = s;
    if (!howEl) { howEl = document.createElement("div"); howEl.id = "cpHow"; document.body.appendChild(howEl); }
    if (s) howEl.innerHTML = s;
    howEl.classList.toggle("touch", input.device === "touch");
    howEl.classList.toggle("on", !!s); howT = s ? ctx.time : 0;
}
export const HER = { at: "", buttons: {} };
export function busy(id) {
    HER.at = id || "";
    document.body.classList.toggle("cp-busy", !!id);
    if (!id) how("");
}
export function tickHow() { if (howOf && howT) how(howOf); if (howT && ctx.time - howT > 7) { howEl.classList.remove("on"); howT = 0; } }
/** Touch buttons for what she's on: [id, picture, label, action, where]. Made once. */
export function touchButton(id, emoji, label, action, at) {
    if (HER.buttons[id]) return;
    HER.buttons[id] = addTouchButton({ id: "cp" + id, emoji, label, action, visible: () => [].concat(at).includes(HER.at) });
}
/** The people of a ride, too far off to be more than a dot: not drawn, not moved. → true: they're near enough. */
export function crowd(kit, list) { const on = !kit || kit.dist < (lowTier() ? 45 : 80); for (const p of list) if (p && p.obj && (on || p.obj.visible) && p.obj.visible !== on) p.obj.visible = on; return on; }
/** Calm screen (⚙️) or what she told the operator: no roll, no shake, an even horizon. */
export const calm = () => !!save3d.settings.calm;
export const say = (o, t, s = 2.6) => { if (o && ctx.foot && ctx.foot.say) ctx.foot.say(o, t, s); };
export const coins = () => wallet.coins;
/** A few coins (a sink, golden rule 5). → false: she's short. */
export function pay(n) { if (n <= 0) return true; const ok = wallet.spend(n); if (ok) tone(988, 0.08, "square", 0.05); return ok; }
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

// ── what she's doing at a booth, for everyone near (friends + strangers, 0 messages): the foot code's "leaning at a
// counter" (14) / "throwing" (13) carries a number (0–4095) that only the booth reads —
//   the Herring Dash  (race & 15) × 125 + lane × 25 + points      · Bagel Toss  2000 + bagels thrown × 21 + (bottle hit + 1)
let shown = -1, shownAt = 0, tossT = 0;
export function show(code) {
    if (code < 0) { if (shown >= 0 && ctx.foot) ctx.foot.pose(0); shown = -1; return; }
    if (ctx.time < tossT || (code === shown && ctx.time - shownAt < 1.5)) return;
    shown = code; shownAt = ctx.time; ctx.foot.pose(14, { prop: code, secs: 3 });
}
export function showToss(code) { shown = -1; tossT = ctx.time + 0.8; ctx.foot.pose(13, { prop: code }); }
/** The number of somebody at a booth, or -1. */
export const boothCode = o => (o.f && (o.f[0] === 13 || o.f[0] === 14) && o.f.length > 3 ? o.f[3] | 0 : -1);
