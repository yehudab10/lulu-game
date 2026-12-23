// features/coach/cabin.js — 🎬 THE RIDE AS A PLAYER SEES IT (ci/polish-connect part 7). It was the picture out of her window with nothing
// of the coach in it: at night six minutes of dark grass, and voices from nowhere. Now:
//   • SHOTS, all in the coach's own frame: "her" (from the aisle: Lulu at her window, the others behind her, the world going by the
//     glass), "window" (past her, out), "driver" (Shimon and the road ahead), "who" (somebody who is speaking), "road" (the coach from
//     outside, on the highway). The lens glides between them; in and out of the coach it melts. Whoever speaks is looked at.
//     A look around (right stick / drag) holds the shot she's in.
//   • the LAMPS: after dark the inside glows a little by itself (no light is added: a light more means every shader again).
//   • the SCENES people play on the way (data.js SCENES).
// The lens never comes lower than a seated head, and the row in front stands between it and her lap.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { DIM, GLOW } from "./model.js";
import { SHOTS, SCENES, L as LINES } from "./data.js";

const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const ease = u => u * u * (3 - 2 * u);
const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

/** The shot `name` for seat s → { from, at, fov, out } in the coach's frame. */
export function shotOf(name, s, tall, who = null) {
    const side = s.x < 0 ? 1 : -1;      // (her window on the left of the coach: the same shots, mirrored)
    if (name === "who" && who) { const w = who.position; return { from: v3([w.x * 0.15 + side * 0.18, SHOTS.y, Math.min(w.z + SHOTS.who, DIM.L / 2 - 1.4)]), at: v3([w.x * 0.92, SHOTS.head, w.z]), fov: tall ? 56 : 44 }; }
    if (name === "driver") return { from: v3([-0.3, SHOTS.y, DIM.L / 2 - 3.6]), at: v3([tall ? 0.62 : 0.35, 2.05, DIM.L / 2]), fov: tall ? 68 : 54 };
    if (name === "window") return { from: v3([s.x + side * 0.95, SHOTS.y, s.z - 0.62]), at: v3([s.x - side * 0.5, 2.24, s.z + 0.55]), fov: tall ? 72 : 60 };
    if (name === "road") return { from: v3([tall ? -8.6 : -7.4, 2.3, tall ? 17.5 : 9.5]), at: v3([0, 1.85, tall ? 2.2 : 0]), fov: tall ? 56 : 46, out: true };
    return { from: v3([s.x + side * 1.3, SHOTS.y + 0.12, s.z + (tall ? 1.6 : 1.35)]), at: v3([s.x + side * (tall ? 0.05 : 0.22), SHOTS.head - 0.12, s.z - (tall ? 0.05 : 0.25)]), fov: tall ? 66 : 54 };
}

/** The lens for one ride: cut to a shot, tick it, look around in it. */
export class Lens {
    constructor(seat) { this.seat = seat; this.name = ""; this.t = 0; this.u = 1; this.pos = null; this.at = null; this.fov = 58; this.who = null; this.yaw = 0; this.pitch = 0; this.hold = 0; }
    go(name, who = null) {
        if (this.name === name && this.who === who) return;
        const out = name === "road", was = this.name === "road";
        const set = () => { this.name = name; this.who = who; this.t = 0; this.yaw = this.pitch = 0; };
        if (this.pos && out !== was) { const cut = () => { set(); this.u = 1; this.from0 = null; }; if (ctx.skipping) cut(); else dissolve(cut, { ms: 420 }); return; }
        if (this.pos) { this.from0 = { p: this.pos.clone(), a: this.at.clone(), f: this.fov }; this.u = 0; }
        set();
    }
    /** Place `cam` for this frame. m = the coach's Object3D. look = { x, y } this frame. */
    frame(dt, m, cam, look) {
        const tall = cam.aspect < 1, S = shotOf(this.name || "her", this.seat, tall, this.who && this.who.obj);
        this.t += dt;
        if (Math.abs(look.x) + Math.abs(look.y) > 0.02) this.hold = SHOTS.hold; else this.hold = Math.max(0, this.hold - dt);
        this.yaw = Math.max(-1.5, Math.min(1.5, this.yaw - look.x * 0.045)); this.pitch = Math.max(-0.35, Math.min(0.4, this.pitch - look.y * 0.03));
        if (!this.hold) { const k = Math.min(1, dt * 1.6); this.yaw -= this.yaw * k; this.pitch -= this.pitch * k; }
        // (a breath of drift toward the subject: a still frame of people sitting looks frozen)
        const drift = Math.min(1, this.t / 14) * 0.12;
        _p.copy(S.from).lerp(S.at, S.out ? -drift * 0.6 : drift); _p.y = S.from.y;
        _d.copy(S.at).sub(_p).applyAxisAngle(_up, this.yaw); _d.y += Math.sin(this.pitch) * _d.length();
        _q.copy(_p).add(_d);
        let fov = S.fov;
        if (this.u < 1 && this.from0) {
            this.u = Math.min(1, this.u + dt / SHOTS.glide);
            const k = ease(this.u); _p.lerpVectors(this.from0.p, _p, k); { const w = Math.sin(Math.PI * k); _p.x *= 1 - w * 0.95; _p.y += w * 0.16; }      // (down the middle of the aisle: not through a head)
             _q.lerpVectors(this.from0.a, _q, k); fov = this.from0.f + (fov - this.from0.f) * k;
        }
        this.pos = (this.pos || new THREE.Vector3()).copy(_p); this.at = (this.at || new THREE.Vector3()).copy(_q); this.fov = fov;
        cam.position.copy(_p).applyMatrix4(m.matrixWorld); cam.up.set(0, 1, 0); cam.lookAt(_q.applyMatrix4(m.matrixWorld));
        if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
        return S;
    }
}

// ── the lamps ──
const night = () => { const N = ctx.nightlight && ctx.nightlight.info ? ctx.nightlight.info().k : 0; return Math.max(0, Math.min(1, N)); };
/** The people on board take a share of the same lamp (own copies of their materials, their own colours: nobody else's change). */
const PEOPLE = { value: 0 };
export function lampPerson(R, obj) {
    obj.traverse(o => {
        if (!o.isMesh || !o.material) return;
        const one = m => {
            if (!m || !m.emissive) return m;
            const c = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey; c.name = m.name; R.lamps.push(c);
            c.onBeforeCompile = function (sh, r) { if (was) was.call(this, sh, r); sh.uniforms.uLamp = PEOPLE; sh.fragmentShader = "uniform float uLamp;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLamp;"); };
            c.customProgramCacheKey = function () { return "coachLamp" + (key ? key.call(m) : ""); };
            return c;
        };
        o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
}
/** Lulu's own: kept as they are, put back when she gets off. */
export function lampLulu(R, obj, on) {
    if (on) { R.her = []; obj.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.emissive && m.color && !R.her.some(e => e[0] === m)) R.her.push([m, m.emissive.clone()]); }); return; }
    for (const [m, e] of R.her || []) m.emissive.copy(e);
    R.her = null;
}
export function lampFrame(R) {
    const k = night();
    GLOW.value = 0.16 + 0.31 * k;
    PEOPLE.value = 0.34 * k;
    glowHer(R, k);
}
function glowHer(R, k) { for (const [m] of R.her || []) m.emissive.copy(m.color).multiplyScalar(0.26 * k); }

// ── the scenes ──
/** What plays on this ride: the scenes shuffled (seeded by the departure: two friends hear the same ride), `news` ([who, line]) second; only what the people on board can say (LOW has two of them: one lady said both halves of a talk). */
export function playbill(n, news = null, aboard = null) {
    let h = (Math.imul(n | 0, 2654435761) >>> 0) || 1;
    const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; };
    const L = SCENES.concat((LINES.ride || []).map(t => [["driver", String(t).replace(/^Shimon, to nobody: "([\s\S]*)"$/, "$1")]])).filter(sc => !aboard || sc.every(([w]) => w === "lulu" || w === "driver" || aboard.includes(w)));
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    if (news) L.splice(1, 0, [news]);
    return L;
}
