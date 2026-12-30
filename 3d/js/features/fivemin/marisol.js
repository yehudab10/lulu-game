// features/fivemin/marisol.js — MARISOL, who runs the crane and is eating (season 2, chapter 1; a guest in chapter 2). marisol() → m, a Folk (acting.js) like everybody else. Made in 3d/blender/fivemin/marisol.py and cranebox.py. Not used by the game yet.
//   m.sits()          on her milk crate, one leg over the other, the iron box with the lever at her left (m.place: seat, lever, bag; all children of m.obj)
//   m.pose(…)         eat (bite, chew, bite …) · talk (the sandwich lowered: "I'm eating. You do it.") · fold (the paper bag, once and once more, then into her breast pocket: 4 s) · legs (nothing in her hands)
//                     standing: stand · bites (eats) · shrug · draw (with a fork, on a tablecloth) · walk
//   m.press = 0 … 1   how far her elbow leans on the lever (eases by itself). m.stick = -1 … 1: the lever when Lulu's box moves it from afar
//   m.has("sub" | "rest" | 0)      the whole sandwich, what's left of it, nothing · m.guest()    without vest and hat
// Moods: calm · chewing · busy ("I'm eating.") · shrug · mine ("That's my sandwich.")
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk, folkMaterial } from "./acting.js";
const THINGS = ["craneseat", "cranelever", "paperbag", "paperfold"], up = s => s[0].toUpperCase() + s.slice(1), V = THREE.Vector3;
registerModels({ fiveMarisol: "fivemin/marisol", ...Object.fromEntries(THINGS.map(k => ["five" + up(k), "fivemin/" + k])) });
export const readyMarisol = () => ensureModels(["fiveMarisol", ...THINGS.map(k => "five" + up(k))]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, both = f => ({ L: f(1), R: f(-1) }), arr = v => [v.x, v.y, v.z];
/** Her two hands round the sandwich: its upper end at `end`, lying along d (toward that end), the right palm looking up along p. len: from the right hand to the end */
function held(S, end, d, p, len, left = 0.13) {
    d = new V(...d).normalize(); p = new V(...p); p.addScaledVector(d, -p.dot(d)).normalize(); const f = new V().crossVectors(p, d), o = new V(...end).addScaledVector(d, -len);
    S.R = { h: arr(o.clone().addScaledVector(p, -0.046).addScaledVector(f, -0.070)), e: [-1, -0.9, -0.3], f: arr(f), p: arr(p), g: 0.50, th: 0.55 };
    if (left) { const q = o.clone().addScaledVector(d, left), pl = new V(0.15, 1, 0.1); pl.addScaledVector(d, -pl.dot(d)).normalize(); const fl = new V().crossVectors(d, pl).multiplyScalar(-1); if (fl.x > 0) fl.negate(); S.L = { h: arr(q.addScaledVector(pl, -0.052).addScaledVector(fl, -0.070)), e: [1, -0.35, -0.15], f: arr(fl), p: arr(pl), g: 0.48, th: 0.5 }; }
}
const LEGS = { sit: true, hips: [0, 0.545 - 0.785, 0], spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.060, 0, 0.32, 0.10, 0], fR: [0.120, 0.235, 0.455, 0.12, 0.30] }, UP = { spine: [0.03, 0, 0], chest: [0.05, 0, 0], head: [-0.05, 0, 0], fL: [0.080, 0, 0.02, 0.24, 0], fR: [-0.080, 0, -0.01, -0.26, 0] }, HANG = both(g => ({ h: [g * 0.225, 0.815, 0.05], e: [g * 0.7, -0.1, -1], g: 0.28, free: true }));
/** bite, and then she takes her time */
/** sitting: her left elbow on the lever, the upper end of the sandwich in that hand */
const RESTS = (S, k, d) => { const w = [0.170, 0.935 - 0.012 * d, 0.262], f = [-0.80, 0.22, 0.30], p = [0.15, 0.96, -0.1]; S.L = { h: S.L.h.map((x, i) => lerp(w[i], x, k)), e: [1, lerp(-0.62, -0.35, k), lerp(0.35, -0.15, k)], f: S.L.f.map((x, i) => lerp(f[i], x, k)), p: S.L.p.map((x, i) => lerp(p[i], x, k)), g: 0.42, th: 0.45 }; }, LOW = [0.135, 0.996, 0.245], LAY = [0.72, 0.30, -0.42];
const EAT = (low, mouth) => ({ live(S, t, m) { const q = t % 6.4, k = (1 - ease(m.leans)) * (q < 0.55 ? ease(q / 0.55) : q < 1.15 ? 1 : 1 - ease((q - 1.15) / 0.7)), L = m.on.rest ? 0.100 : 0.285, tug = q > 0.75 && q < 1.15 ? Math.sin((q - 0.75) / 0.4 * Math.PI) : 0; m.chew = q > 1.25 && q < 5.4 ? 1 : 0; const e = low.map((x, i) => lerp(x, mouth[i], k)); e[2] += 0.030 * tug; const up_ = [0.42, 0.65, -0.72], lay = m.sitting ? LAY : [0.42, 0.55, -0.72]; held(S, e, lay.map((x, i) => lerp(x, up_[i], k)), [0.35, 0.85, 0.35], L, m.on.rest ? 0.02 : 0.13); if (m.sitting) RESTS(S, k, m.leans); S.head[0] += 0.06 * k - 0.05 * tug; S.chest[0] += 0.05 * k; m.bent(S); } });
const POSES = {
    stand: { ...UP, ...HANG }, walk: { spine: [0.04, 0, 0], ...HANG }, legs: { ...LEGS, ...both(g => ({ h: [g * 0.085, 0.675, 0.255], e: [g, -0.2, -0.6], f: [-0.6 * g, -0.1, 0.75], p: [0, -1, -0.2], g: 0.30 })) },
    eat: { ...LEGS, ...EAT(LOW, [0.004, 1.100, 0.212]) }, bites: { ...UP, ...EAT([0.030, 1.220, 0.300], [0.004, 1.338, 0.212]) },
    talk: { ...LEGS, head: [-0.05, 0.05, 0.06], live(S, t, m) { m.chew = 0; held(S, LOW, LAY, [0.30, 0.9, 0.35], m.on.rest ? 0.100 : 0.285, m.on.rest ? 0.02 : 0.13); RESTS(S, 0, m.leans); m.bent(S); } },
    // smooth it on her knee, fold it, fold it again, press it flat, into her breast pocket
    fold: { ...LEGS, head: [0.20, 0, 0], live(S, t, m) { const T = clamp(t, 0, 4), a = 0.065 + 0.030 * Math.max(0, Math.sin(T * 3.6)) * (T < 2.4 ? 1 : 0), k = ease((T - 2.9) / 0.6); m.chew = 0; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * a + (g < 0 ? 0.085 * k : 0), 0.740 + (g < 0 ? 0.215 * k : 0) + 0.015 * Math.sin(T * 3.6 + g), 0.290 - (g < 0 ? 0.075 * k : 0)], e: [g, -0.3, -0.5], f: [-0.75 * g, -0.10, 0.55], p: [0.1 * -g, -0.9 + 0.7 * (g < 0 ? k : 0), -0.3 - 0.7 * (g < 0 ? k : 0)], g: 0.30, th: 0.4 }; S.head[0] -= 0.16 * k; } },
    shrug: { ...UP, head: [-0.03, 0, 0.12], ...both(g => ({ h: [g * 0.285, 1.010, 0.170], e: [g * 0.6, -1, -0.5], f: [g * 0.75, 0.25, 0.55], p: [0.1 * g, 0.95, 0.15], g: 0.10 })), live(S, t) { const k = Math.sin(clamp(t / 1.1) * Math.PI); for (const s of "LR") S[s].h[1] += 0.045 * k; S.neck[0] += 0.05 * k; } },
    draw: { ...UP, spine: [0.22, 0, 0], chest: [0.14, 0, 0], head: [0.12, 0, 0], L: { h: [0.180, 0.830, 0.330], e: [1, -0.3, -0.6], f: [-0.3, -0.2, 0.9], p: [0, -1, 0], g: 0.05 }, R: { h: [-0.060, 0.900, 0.370], e: [-1, -0.4, -0.4], f: [0.35, -0.55, 0.70], p: [0.6, -0.6, -0.3], g: 0.62, ix: 0.35, th: 0.6 }, live(S, t) { S.R.h[0] += 0.055 * Math.sin(t * 2.6); S.R.h[2] += 0.035 * Math.sin(t * 5.2); } },
};
const MOODS = { calm: { heavy: 0.22, smile: 0.18, browL: 0.10, browR: 0.10 }, chewing: { heavy: 0.28, smile: 0.30, browL: 0.20, browR: 0.12, head: [0, 0, 0.03] }, busy: { heavy: 0.30, browL: 0.55, browR: 0.15, smirk: 0.35, head: [0, 0, 0.06] }, shrug: { press: 0.55, browL: 0.65, browR: 0.65, frown: 0.25 }, mine: { heavy: 0.10, browL: -0.15, browR: 0.60, press: 0.25, head: [0.03, 0, -0.06] } };
const STEP = { stride: 0.54, lift: 0.030, bob: 0.010, sway: 0.016, roll: 0.036, wide: 0.055, out: 0.20, long: 0.35 };
export function craneThing(name) { let g; models["five" + up(name)].traverse(o => { if (o.isMesh) g = o.geometry; }); if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } g.userData.kept = true; const m = new THREE.Mesh(g, folkMaterial(0)); m.name = up(name); m.castShadow = m.receiveShadow = true; return m; }
class Marisol extends Folk {
    constructor() { super(models.fiveMarisol, { name: "Marisol", still: "stand", seat: "legs", mood: "calm", eager: 0.9, moods: MOODS, step: STEP, poses: Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, { ...p }])) }); this.press = 0; this.leans = 0; this.stick = 0; this.chew = 0; this.place = null; this.has(0); }
    has(w) { return this.wear({ sub: w === "sub", rest: w === "rest" }); }
    guest(on = true) { return this.wear({ vest: !on, hat: !on }); }
    sits() { if (!this.place) { const seat = craneThing("craneseat"), lever = craneThing("cranelever"), bag = craneThing("paperbag"), fold = craneThing("paperfold"); lever.position.set(0.310, 0.700, 0.135); bag.position.set(-0.40, 0, 0.16); bag.rotation.y = 0.4; fold.visible = false; this.place = { seat, lever, bag, fold }; this.obj.add(seat, lever, bag, fold); } this.has("sub").pose("eat", 0).feel("chewing"); return this; }
    /** her weight on that elbow */
    bent(S) { const k = this.leans; S.chest[2] -= 0.05 + 0.10 * k; S.spine[2] -= 0.05 * k; S.head[2] += 0.10 * k; }
    update(dt, o = {}) {
        this.leans = lerp(this.leans, this.press, 1 - Math.exp(-dt * 7)); const F = this.face_, c = this.chew && !o.talk ? 1 : 0; this.cud = (this.cud || 0) + dt * 8.2; if (c) { F.mood.press = 0.30 + 0.45 * Math.max(0, Math.sin(this.cud)); F.mood.smirk = 0.45 * Math.max(0, Math.sin(this.cud * 0.5)); F.mood.oo = 0.16; } else if (this.was) this.feel(F.name || "calm"); this.was = c;
        const P = this.place; if (P) { P.lever.rotation.set(0.10 * this.stick, 0, -0.42 * Math.max(this.leans, 0) - 0.45 * this.stick * (1 - this.leans)); if (this.cur.name === "fold") { const t = this.pt; P.bag.visible = false; P.fold.visible = t < 3.75; } else P.bag.visible = !P.fold.visible && !this.gone_; if (this.cur.name === "fold" && this.pt > 3.75) this.gone_ = true; }
        super.update(dt, o);
        if (P && P.fold.visible) { const t = this.pt, k = ease((t - 2.9) / 0.6), a = this.obj.worldToLocal(this.B.handR.getWorldPosition(new V())), b = this.obj.worldToLocal(this.B.handL.getWorldPosition(new V())); P.fold.position.lerpVectors(a, b, 0.5 * (1 - k)); P.fold.position.y += -0.030 * (1 - k) - 0.03 * k; P.fold.position.z += 0.070 * (1 - k); P.fold.position.x += 0.075 * k; P.fold.rotation.set(1.3 * k, 0, 0); const q = lerp(1.9, 1, ease((t - 0.8) / 0.5)), r = lerp(1.9, 1, ease((t - 1.9) / 0.5)); P.fold.scale.set(q, 1 / Math.sqrt(q * r), r); }
    }
}
export const marisol = () => new Marisol();
