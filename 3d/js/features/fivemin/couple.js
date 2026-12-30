// features/fivemin/couple.js — THE COUPLE ON THE COUCH (season 2, chapter 1). couple() → c: c.her, c.him, two Folk (acting.js). Made in 3d/blender/fivemin/wife.py and husband.py: two draws each. Not used by the game yet.
//   c.on(couch)          both sit on it, side by side, and stay on it wherever it goes, on the hook too (velvet.js; it must already be in the scene)
//   c.do(what)           "bounce" she tries it, then he does, turn and turn about · "sit" hand in hand · "ride" the same with nothing under their feet · "breeze" (her line: "There's a breeze up here.")
//                        "take" they get up, each takes one end, and they lift it (5.2 s; c.done tells) · "lift" the same as far as their hands are under it, and there they stay (4.6 s), a finger above the ground · "drop" they put it down · "off" they get up in Lulu's room and look round · "thanks" he lifts his cap
//   c.go(x, z)           side by side, there (in the couch's parent's metres); c.done when they're there
//   c.look(point)        both; null: at each other when they bounce or sit, else straight on
//   c.update(dt, { talk: true })      talk: she speaks
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk } from "./acting.js";
registerModels({ fiveWife: "fivemin/wife", fiveHusband: "fivemin/husband" });
export const readyCouple = () => ensureModels(["fiveWife", "fiveHusband"]);
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, both = f => ({ L: f(1), R: f(-1) }), PI = Math.PI;
const STEP = { stride: 0.50, lift: 0.030, bob: 0.010, sway: 0.016, roll: 0.036, wide: 0.050, out: 0.18, long: 0.35 };
/** what both can do. s: which side the other one sits (1: at one's own left) */
function poses({ hip, x, y, tall, s }) {
    const st = both(g => ({ h: [g * (x + 0.075), hip + 0.03, 0.05], e: [g * 0.7, -0.1, -1], g: 0.28, free: true })), near = s > 0 ? "L" : "R", far = s > 0 ? "R" : "L", S0 = { sit: true, hips: [0, 0.545 - hip, 0], spine: [0.03, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [-0.07, 0, 0], fL: [0.075, 0, 0.36 * tall, 0.14, 0], fR: [-0.075, 0, 0.33 * tall, -0.14, 0] };
    const LAP = g => ({ h: [g * 0.10, 0.665, 0.25], e: [g, -0.2, -0.6], f: [-0.6 * g, -0.15, 0.7], p: [0, -1, -0.2], g: 0.3 }), PUSH = g => ({ h: [g * (x + 0.055), 0.585, 0.06], e: [g * 0.7, 0.1, -1], f: [g * 0.25, -0.25, 1], p: [0, -1, -0.1], g: 0.05 });
    // (hers lies underneath, his on top of it)
    const HAND = s > 0 ? { h: [0.232, 0.690, 0.175], e: [0.7, -0.3, -0.8], f: [0.30, -0.12, 0.9], p: [0.1, -1, 0], g: 0.42, th: 0.5 } : { h: [-0.236, 0.640, 0.170], e: [-0.7, -0.3, -0.8], f: [-0.25, 0.02, 0.9], p: [0.1, 1, 0], g: 0.40, th: 0.4 };
    const HANDS = { [near]: HAND, [far]: LAP(-s) }, stand = { spine: [0.03, 0, 0], chest: [0.05, 0, 0], head: [-0.06, 0, 0], fL: [0.075, 0, 0.02, 0.22, 0], fR: [-0.075, 0, -0.01, -0.24, 0], ...st };
    return {
        stand, walk: { spine: [0.04, 0, 0], ...st }, sit: { ...S0, ...both(LAP) }, hands: { ...S0, ...HANDS }, bounce: { ...S0, ...both(PUSH) },
        air: { ...S0, fL: [0.080, -0.035, 0.34 * tall, 0.10, 0.42], fR: [-0.080, -0.035, 0.32 * tall, -0.10, 0.42], ...HANDS, live(S, t) { const a = Math.sin(t * 1.9 + s), b = Math.sin(t * 1.9 + s + 2.2); S.fL[2] += 0.055 * a; S.fL[1] += 0.012 * a; S.fR[2] += 0.055 * b; S.fR[1] += 0.012 * b; } },
        // bent down, both hands under it; and up again with it
        grip: { sit: false, stiff: true, hips: [0, -0.20 * tall, -0.12], turn: [0.55, 0, 0], spine: [0.30, 0, 0], chest: [0.12, 0, 0], neck: [-0.20, 0, 0], head: [-0.42, 0, 0], fL: [0.13, 0, 0.05, 0.30, 0], fR: [-0.13, 0, -0.05, -0.30, 0], ...both(g => ({ h: [g * 0.17, 0.235, 0.375], e: [g, 0.2, -0.5], f: [-0.1 * g, 0, 1], p: [0, 1, 0], g: 0.55 })) },
        carry: { sit: false, stiff: true, hips: [0, -0.050 * tall, -0.06], turn: [-0.05, 0, 0], spine: [-0.02, 0, 0], chest: [0, 0, 0], head: [-0.05, 0, 0], fL: [0.12, 0, 0.05, 0.30, 0], fR: [-0.12, 0, -0.06, -0.30, 0], ...both(g => ({ h: [g * 0.17, 0.515, 0.300], e: [g * 0.6, 0, -1], f: [-0.1 * g, 0, 1], p: [0, 1, 0], g: 0.55 })) },
        arm: { ...stand, [near]: { h: [s * 0.225, hip + 0.02, 0.09], e: [s * 0.6, -0.1, -1], g: 0.45 } },
    };
}
const MOODS = { caught: { wide: 0.55, open: 0.24, browL: 0.90, browR: 0.90, head: [-0.10, 0, 0] }, glee: { smile: 1, glad: 0.15, browL: 0.60, browR: 0.60, open: 0.22, head: [-0.05, 0, 0] }, amused: { smile: 0.85, squint: 0.15, browL: 0.40, browR: 0.30, head: [0, 0, 0.04] }, try: { press: 0.35, browL: 0.65, browR: 0.25, head: [0.03, 0, 0] }, sunny: { smile: 0.85, squint: 0.30, browL: 0.35, browR: 0.35, head: [-0.06, 0, 0] }, shut: { smile: 0.80, blink: 1, browL: 0.45, browR: 0.45, head: [-0.17, 0, 0.05] }, heave: { press: 0.7, mad: 0.25, squint: 0.35, head: [0, 0, 0] }, thanks: { smile: 0.95, browL: 0.55, browR: 0.55, head: [0.07, 0, 0] } };
const HER = { hip: 0.690, x: 0.190, tall: 0.92, s: -1 }, HIM = { hip: 0.860, x: 0.150, tall: 1.10, s: 1 };
const herP = poses(HER), himP = poses(HIM);
herP.breeze = { ...herP.air, spine: [-0.05, 0, 0], chest: [-0.04, 0, 0], L: { h: [0.235, 1.070, 0.215], e: [0.7, -1, -0.3], f: [0.25, 0.85, 0.35], p: [0.05, -0.35, 1], g: 0.08, th: 0.1 } }; herP.thanks = { ...herP.stand, spine: [0.10, 0, 0], L: { h: [0.030, 0.985, 0.205], e: [1, -0.6, -0.2], f: [-0.85, 0.35, 0.1], p: [-0.1, -0.1, -1], g: 0.12 } };
himP.breeze = { ...himP.air, chest: [0.04, 0.22, 0] }; himP.capup = { ...himP.stand, spine: [0.12, 0, 0], R: { h: [-0.175, 1.640, 0.205], e: [-1, -0.5, -0.1], f: [1, 0, 0], p: [0, -1, 0], g: 0.55, th: 0.6 }, live(S, t) { const k = ease((t - 0.42) / 0.55) * (1 - ease((t - 1.60) / 0.55)); S.R.h = [-0.175 + 0.010 * k, 1.640 - 0.560 * k, 0.205 + 0.115 * Math.sin(Math.min(1, k) * PI) + 0.065 * k]; S.R.f = [1, -0.10 * k, 0.05]; S.R.p = [0, -1, -0.45 * k]; S.spine[0] += 0.10 * k; S.head[0] += 0.10 * k; } };
/** (his mustache hides half a smile: his eyes do the rest) */
const HIS = { ...MOODS, amused: { smile: 1, squint: 0.55, sad: 0.20, browL: 0.45, browR: 0.45, head: [0, 0, -0.05] }, sunny: { smile: 1, squint: 0.70, sad: 0.15, browL: 0.35, browR: 0.35, head: [-0.06, 0, 0] }, thanks: { smile: 1, squint: 0.60, sad: 0.25, browL: 0.55, browR: 0.55, head: [0.07, 0, 0] }, glee: { smile: 1, glad: 0.75, browL: 0.65, browR: 0.65, open: 0.15, head: [-0.05, 0, 0] } };
const make = (m, name, P, mood) => new Folk(models[m], { name, still: "stand", seat: "sit", mood, eager: 1, moods: name === "Husband" ? HIS : MOODS, step: STEP, poses: P }), X = 0.262, Z = 0.170;
class Couple {
    constructor() { this.her = make("fiveWife", "Wife", herP, "amused"); this.him = make("fiveHusband", "Husband", himP, "amused"); this.obj = new THREE.Group(); this.obj.name = "Couple"; this.obj.add(this.her.obj, this.him.obj); this.what = "stand"; this.t = 0; this.done = true; this.hop = { her: { a: 0, w: 0, y: 0 }, him: { a: 0, w: 0, y: 0 } }; this.at = null; this.phase = 0; this.lift = 0; this.near(); for (const k of ["her", "him"]) this[k].bend = S => this.bounces(k, S); this.him.wear({ cap: true, capoff: false }); }
    near() { this.her.obj.position.set(X, 0, 0); this.him.obj.position.set(-X, 0, 0); return this; }
    on(c) { this.couch = c; c.obj.parent.add(this.obj); this.seated = true; for (const [k, s] of [["her", 1], ["him", -1]]) { this[k].obj.position.set(s * X, 0, Z); this[k].obj.rotation.set(0, 0, 0); } this.base = null; this.do("sit", 0); return this; }
    look(p) { this.at = p; return this; }
    do(what, secs = 0.5) {
        const { her, him } = this; this.what = what; this.t = 0; this.step = -1; this.done = !["take", "lift", "drop", "thanks", "off"].includes(what); const P = (a, b, m, n) => { her.pose(a, secs); him.pose(b, secs); her.feel(m); him.feel(n || m); };
        if (what === "bounce") P("bounce", "bounce", "try", "amused"); else if (what === "sit") P("hands", "hands", "amused"); else if (what === "ride") P("air", "air", "sunny"); else if (what === "breeze") P("breeze", "breeze", "shut", "amused");
        if (what === "take" || what === "lift") { this.base = this.couch.obj.position.y; this.seated = false; } if (what === "off") this.seated = false; return this;
    }
    go(x, z, v = 0.85) { this.what = "go"; this.to = [x, z]; this.v = v; this.done = false; this.seated = false; this.him.wear({ cap: true, capoff: false }); this.her.feel("amused"); this.him.feel("amused"); return this; }
    /** up and down on the cushion: she by herself first, then he comes in on the other beat */
    bounces(k, S) { const h = this.hop[k]; if (!this[k].sitting) return; const y = h.y; S.hips[1] += y; for (const s of "LR") { S[s].h[1] += y * (this.what === "bounce" ? 0.35 : 1); S["f" + s][1] += Math.max(0, y) * 0.95; S["f" + s][2] += Math.max(0, y) * 0.5; S["f" + s][4] += Math.max(0, y) * 2.2; } S.spine[0] += y * 0.7; S.head[0] -= (h.v || 0) * 0.055; S.chest[0] += (h.v || 0) * 0.03; }
    walk(p, x, z, v, dt) { const o = p.obj.position, dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < 0.03) { this.pace[p.def.name] = 0; return true; } const s = Math.min(d, v * dt); p.face(x + dx * 9, z + dz * 9, dt, 9); o.x += dx / d * s; o.z += dz / d * s; this.pace[p.def.name] = v; return false; }
    update(dt, o = {}) {
        const { her, him, couch: c } = this, w = this.what; dt = Math.min(dt, 0.1); this.t += dt; this.pace = {}; const once = (n, f) => { if (this.step < n && this.t >= 0) { this.step = n; f(); } };
        if (this.seated && c) { this.obj.position.copy(c.obj.position); this.obj.quaternion.copy(c.obj.quaternion); }
        // the springs
        this.phase += dt * 2 * PI * 0.80; for (const [k, i, late] of [["her", 0, 0.25], ["him", 1, 2.6]]) { const h = this.hop[k], want = w === "bounce" && this.t > late ? 1 : 0; h.a = lerp(h.a, want, 1 - Math.exp(-dt * (want ? 2.5 : 5))); const q = this.phase + i * PI / 2, up = Math.abs(Math.sin(q)), y = h.a * (0.135 * up - 0.040) * (i ? 0.75 : 1); h.v = dt ? clamp((y - h.y) / dt, -1, 1) : 0; h.y = y; if (c) { const sat = this[k].sitting ? ease(this[k].u) : 0; c.press(i, (i ? -1 : 1) * X, Z - 0.02, sat * clamp(0.042 - y * 1.0, -0.012, 0.085), 0.20); } if (w === "bounce" && this.t > late + 0.9 && this[k].face_.name !== "glee") this[k].feel("glee"); }
        // getting up and taking it away
        if (w === "take" || w === "lift") {
            const t = this.t, W = (p, s) => { const o = p.obj; if (t < 0.7) { o.position.z = lerp(Z, 0.80, ease(t / 0.7)); return; } p.way = p.way || 0; const L = [[s * 1.99, 0.80], [s * 1.99, 0]]; if (p.way < 2) { if (this.walk(p, L[p.way][0], L[p.way][1], s > 0 ? 1.15 : 1.25, dt)) p.way++; } else p.face(0, 0, dt, 9); };
            once(0, () => { her.way = him.way = 0; her.pose("stand", 0.7); him.pose("stand", 0.7); her.feel("amused"); him.feel("amused"); }); W(her, 1); W(him, -1); if (t > 3.45) once(1, () => { her.pose("grip", 0.5); him.pose("grip", 0.5); her.feel("heave"); him.feel("heave"); }); if (w === "lift") { this.lift = 0.02 * ease((t - 4.0) / 0.4); if (t > 4.6) this.done = true; } else { if (t > 4.35) once(2, () => { her.pose("carry", 0.8); him.pose("carry", 0.8); }); this.lift = 0.28 * ease((t - 4.40) / 0.75); if (t > 5.2) this.done = true; } }
        if (w === "drop") { once(0, () => { her.pose("grip", 0.6); him.pose("grip", 0.6); }); this.lift = Math.min(this.lift, 0.28 * (1 - ease((this.t - 0.05) / 0.55))); if (this.t > 0.75) once(1, () => { her.pose("stand", 0.5); him.pose("stand", 0.5); her.feel("amused"); him.feel("amused"); }); if (this.t > 1.3) this.done = true; }
        if ((w === "take" || w === "lift" || w === "drop") && c) c.obj.position.y = this.base + this.lift;
        // in Lulu's living room
        if (w === "off") { once(0, () => { her.pose("arm", 0.8); him.pose("arm", 0.8); her.feel("glee", 0.6); him.feel("amused"); }); const k = ease(this.t / 0.8); her.obj.position.z = him.obj.position.z = lerp(Z, 0.82, k); const a = Math.max(0, this.t - 0.8); her.gz = Math.sin(a * 1.25) * 0.85; him.gz = Math.sin(a * 1.0 + 0.3) * -0.75 * ease(a); if (this.t > 5) this.done = true; }
        if (w === "thanks") { once(0, () => { her.pose("thanks", 0.5); her.feel("thanks"); him.feel("thanks"); him.pose("capup", 0.45); }); const off = this.t > 0.42 && this.t < 2.15; if (off !== !!him.on.capoff) him.wear({ cap: !off, capoff: off }); if (this.t > 2.25) once(1, () => { him.pose("arm", 0.5); her.pose("arm", 0.5); }); if (this.t > 2.75) this.done = true; }
        if (w === "go") { const [x, z] = this.to, a = this.walk(her, x + X, z, this.v, dt), b = this.walk(him, x - X, z, this.v, dt); if (a && b) this.done = true; }
        // where they look
        for (const [p, q, s] of [[her, him, -1], [him, her, 1]]) { if (w === "off") { const o = p.obj; p.look(o.localToWorld(new V(Math.sin(p.gz) * 3, 1.5 + 0.5 * Math.cos(p.gz * 2.3), Math.cos(p.gz) * 3))); } else if (this.at) p.look(this.at); else if (w === "sit" || w === "bounce" && Math.sin(this.t * 1.1 + s) > -0.25 || w === "breeze" && p === him) p.look(q.B.head.getWorldPosition(new V()).add(new V(0, 0.14, 0.02))); else p.look(null); }
        her.update(dt, { walk: this.pace.Wife || 0, talk: o.talk }); him.update(dt, { walk: this.pace.Husband || 0, talk: o.talkHim }); return this;
    }
}
export const couple = () => new Couple();
