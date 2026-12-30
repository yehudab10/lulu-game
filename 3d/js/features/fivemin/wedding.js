// features/fivemin/wedding.js — THE WEDDING'S PEOPLE (chapter 3): the bride, her aunt, the woman with the knee, the cousin, and a dozen guests nobody introduces. People.js hands them out.
//   const b = bride(); b.obj; b.update(dt, { walk: 3.2, talk: true }); b.feel("laugh"); b.look(point | Object3D)
//   Everybody: stand · walk · chain · hop · cheer · clap · holdout · sit (a chair, its seat 0.46 m high) · dance · point.   knee: nono, allright too.   aunt: point is hers, one hand on her hip.
//   chain: .obj looks the way she runs; her shoulders are turned to her left. In front goes her right hand (.hand = { x, y, z, w }), behind her the left one (.hand2 = { x, y, z, w, left: true }). update(dt, { walk }) moves her feet.
//   hop: the same with her feet off the floor: lift .obj.position.y yourself, 0.15 to 0.30 m; walk may go on, she lands running.
//   guest(i), i = 0 … GUESTS - 1: a dozen who don't look like each other (three faces, a head's difference in height); guest(i, { a, d, hair, skin }): in your colours (a: the dress, d: its top, the band or the scarf).   .every = 2: she's reckoned every second picture only (for those farther back).
import * as THREE from "three";
import { Haired } from "./hair.js";
import { models } from "../../models.js";
const sin = Math.sin, PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), Q = new THREE.Quaternion(), E = new THREE.Euler();

/** What one does at a wedding, for somebody whose shoulders are at [x, y], whose hips are h high and whose arms are l long. */
export function dances({ x, y, h, l = 0.40, bag }) {
    const k = l / 0.40, more = bag ? { bag } : {}, at = (g, p) => ({ L: 1, R: -1 }[g]) * p, F = (w = 1, a = 0.16) => ({ fL: [0.070 * w, 0, 0.020, a, 0], fR: [-0.070 * w, 0, -0.010, -a - 0.04, 0] });
    const side = g => ({ h: [at(g, x + 0.085), y - 0.365 * k, 0.050], e: [at(g, 0.6), 0, -1], g: 0.3, free: true }), hip = g => ({ h: [at(g, x + 0.030), y - 0.290 * k, 0.075], e: [at(g, 1), 0.1, -0.7], f: [at(g, -0.80), -0.30, 0.45], p: [at(g, -0.35), -0.10, -0.9], g: 0.5 });
    const O = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], ...F(), ...more }, up = (g, w, t = 0.30) => ({ h: [at(g, x + w), y + t * k, 0.070], e: [at(g, 1), -0.5, -0.1], f: [at(g, 0.18), 1, 0.05], p: [0, 0, 1], g: 0.06 });
    // (a bounce on every step: up when both her feet are off the floor)
    const beat = (S, p, a = 1) => { const c = (p.ph || 0) * PI * 4, w = p.w || 0; S.L.h[1] += 0.018 * a * sin(c + 0.6) * w; S.R.h[1] += 0.018 * a * sin(c + 0.2) * w; S.head[0] += 0.045 * a * sin(c + 1.2) * w; S.head[2] += 0.050 * a * sin(c / 2) * w; S.chest[2] += 0.030 * a * sin(c / 2 + 0.5) * w; };
    const LINE = { hips: [0, -0.012, 0], turn: [0.02, 0.10, 0], spine: [0.02, 0.26, 0], chest: [0.00, 0.34, 0], neck: [-0.06, -0.12, 0], head: [-0.15, -0.20, 0.03], R: { h: [-0.110 * k, y - 0.130 * k, 0.450 * k], e: [-0.7, -1, 0], f: [0.05, 0.10, 1], p: [0.9, -0.3, 0], g: 0.45, th: 0.4 }, L: { h: [0.245 * k, y - 0.165 * k, -0.400 * k], e: [0.6, -1, 0.2], f: [0.15, -0.10, -1], p: [-0.5, -0.8, 0.2], g: 0.45, th: 0.4 }, ...more };
    const SIT = { sit: true, hips: [0, 0.550 - h, -0.02], spine: [0.03, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.07, 0, 0], fL: [0.070, 0, 0.350, 0.08, 0], fR: [-0.070, 0, 0.335, -0.10, 0] }, s = 0.550 - h, lap = g => ({ h: [at(g, 0.095), 0.672, 0.215], e: [at(g, 1), -0.3, -0.5], f: [at(g, -0.75), -0.16, 0.62], p: [at(g, -0.15), -0.95, -0.25], g: 0.28 });
    return {
        stand: { ...O, turn: [0, 0.04, 0.012], L: side("L"), R: side("R") }, walk: { ...O, L: side("L"), R: side("R") },
        chain: { ...LINE, ...F(), live(S, t, p) { beat(S, p); } },
        hop: { ...LINE, air: true, stiff: true, hips: [0, 0.020, 0], turn: [0.06, 0.10, 0], head: [-0.24, -0.16, 0.05], fL: [0.075, 0.225, 0.110, 0.10, 0.35], fR: [-0.075, 0.185, -0.060, -0.10, 0.60] },
        cheer: { ...O, spine: [-0.02, 0, 0], chest: [-0.05, 0, 0], neck: [-0.05, 0, 0], head: [-0.14, 0, 0], L: up("L", 0.200), R: up("R", 0.200), live(S, t) { const a = Math.abs(sin(t * 6.4)), b = sin(t * 6.4); S.hips[1] += 0.030 * a - 0.020; S.L.h[1] += 0.050 * a; S.R.h[1] += 0.050 * a; S.L.h[0] += 0.030 * b; S.R.h[0] += 0.030 * b; S.chest[2] -= 0.05 * b; S.head[2] += 0.05 * b; } },
        clap: { ...O, head: [-0.08, 0, 0.03], L: { h: [0.040, y - 0.080 * k, 0.290 * k], e: [1, -0.6, -0.3], f: [-0.30, 0.78, 0.50], p: [-0.95, -0.10, -0.10], g: 0.06 }, R: { h: [-0.040, y - 0.080 * k, 0.290 * k], e: [-1, -0.6, -0.3], f: [0.30, 0.78, 0.50], p: [0.95, -0.10, -0.10], g: 0.06 }, live(S, t) { const a = Math.abs(sin(t * 6.4)) * 0.085, b = sin(t * 3.2); S.L.h[0] += a; S.R.h[0] -= a; S.hips[0] += 0.014 * b; S.chest[2] += 0.035 * b; S.hips[1] -= 0.008 * Math.abs(sin(t * 6.4)); } },
        // "Come!" One hand out to somebody, the palm up
        holdout: { ...O, hips: [0, -0.010, 0.012], spine: [0.07, 0.08, 0], chest: [0.07, 0.10, 0], head: [-0.10, -0.12, 0.07], fL: [0.070, 0, -0.050, 0.20, 0], fR: [-0.070, 0, 0.110, -0.10, 0], L: side("L"), R: { h: [-0.155 * k, y - 0.185 * k, 0.420 * k], e: [-0.7, -1, -0.1], f: [0.05, 0.04, 1], p: [0.25, 0.95, 0], g: 0.12, th: 0.1 }, live(S, t) { const a = sin(t * 5.2); S.R.h[1] += 0.010 * a; S.R.g += 0.10 * (a > 0 ? a : 0); } },
        sit: { ...SIT, L: lap("L"), R: lap("R"), ...(bag ? { bag: [0, bag[1] + s, bag[2] + 0.02, 0, 0, 0] } : {}) },
        // light on her feet, her arms open: whoever turns her does it with .obj.rotation.y
        dance: { ...O, stiff: true, turn: [0, 0, 0], spine: [-0.04, 0, 0], chest: [-0.06, 0, 0], neck: [-0.04, 0, 0], head: [-0.10, 0, 0], L: { h: [x + 0.265 * k, y + 0.085 * k, 0.110], e: [0.4, -1, -0.4], f: [0.88, 0.42, 0.20], p: [0.10, -0.30, 0.95], g: 0.06 }, R: { h: [-x - 0.265 * k, y + 0.040 * k, 0.110], e: [-0.4, -1, -0.4], f: [-0.88, 0.42, 0.20], p: [-0.10, -0.30, 0.95], g: 0.06 },
            live(S, t) { const c = t * 6.4, b = sin(c), u = Math.abs(sin(c)), q = sin(t * 3.2); S.hips[1] += 0.022 * u - 0.012; S.hips[0] += 0.026 * b; S.turn[2] += 0.050 * b; S.chest[2] -= 0.090 * b; S.head[2] += 0.11 * q; S.head[1] += 0.14 * q; S.L.h[1] += 0.075 * b * k; S.R.h[1] -= 0.075 * b * k; S.L.f[1] += 0.35 * b; S.R.f[1] -= 0.35 * b; const f = s_ => Math.max(0, sin(c + s_)); S.fL = [0.065 + 0.012 * b, 0.050 * f(0), 0.015 + 0.050 * f(0), 0.18, 0.25 * f(0)]; S.fR = [-0.065 + 0.012 * b, 0.050 * f(PI), 0.015 + 0.050 * f(PI), -0.18, 0.25 * f(PI)]; } },
        point: { ...O, hips: [0.014, -0.004, 0], turn: [0, 0.03, 0.02], spine: [0.03, 0.04, 0], chest: [0.05, 0.10, 0], head: [-0.06, -0.12, 0.04], L: hip("L"), R: { h: [-0.180 * k, y - 0.030 * k, 0.385 * k], e: [-1, -0.8, 0], f: [0.02, 0.06, 1], p: [0.35, -0.93, 0], g: 0.95, ix: 0, th: 0.7 }, live(S, t) { const a = Math.max(0, sin(t * 5.5)) * (t % 2.8 < 1.2 ? 1 : 0); S.R.h[2] += 0.030 * a; S.R.f[1] += 0.22 * a; S.head[0] += 0.05 * a; } },
    };
}

export class Guest extends Haired {
    /** (her feet leave the floor; the skirt goes on when she stops, and opens when she comes down) */
    update(dt, o = {}) {
        if (this.every > 1 && dt > 0) { this.late = (this.late || 0) + dt; if ((this.nth = (this.nth || 0) + 1) % this.every) return; dt = this.late; this.late = 0; }
        const air = this.cur.air; if (air && this.gait) for (const s of "LR") this.gait[s] = Math.max(0, this.gait[s] - dt / 0.10); if (air && o.walk) o = { ...o, walk: 0 }; super.update(dt, o);
    }
    /** which of the faces her file has (guests.py: 0 narrow, 1 round, 2 sixty); the head and the hair go a little with it */
    looks(n) { this.faceMesh.geometry = this.faces[n]; this.B.head.scale.fromArray(HEADS[n]); return this; }
    /** For dark skin. `skin` colours her skin and nothing else, so her lips stayed as bright as on the palest of them and her cheeks turned into two red spots: lips("#9a5b4b") gives her lips (and a tongue) of her own, and cheeks that are only a little warmer than the rest */
    lips(c, warm = 0.25) {
        const g = this.faceMesh.geometry, q = new THREE.BufferGeometry(), K = g.attributes.color, k = K.clone(), st = g.attributes.stuff, L = new THREE.Color(c); Object.assign(q.attributes, g.attributes); q.index = g.index; q.morphAttributes = g.morphAttributes; q.morphTargetsRelative = g.morphTargetsRelative; q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; q.groups = g.groups;
        for (let i = 0; i < K.count; i++) { const kind = Math.round(st.getY(i)), r = K.getX(i), y = K.getY(i), b = K.getZ(i); if (kind === 6 && y < r * 0.5) { const f = Math.min(1, 0.25 + r); k.setXYZ(i, L.r * f, L.g * f, L.b * f); } else if (kind === 0 && r > 0.2 && y < r * 0.5) k.setXYZ(i, r * 0.62, r * 0.24, r * 0.20); else if (kind === 10 && y < r * 0.52) k.setXYZ(i, Math.min(1, r * 1.06), r * 0.62 + (y - r * 0.62) * warm, r * 0.41 + (b - r * 0.41) * warm); }
        q.setAttribute("color", k); this.faceMesh.geometry = q; return this;
    }
    after(dt, o) {
        if (this.locks) super.after(dt, o); const O = this.obj, s = this.sk_ || (this.sk_ = { y: O.rotation.y, h: O.position.y, a: 0, va: 0, f: 0, vf: 0 }); if (dt > 0) { let r = O.rotation.y - s.y; r = clamp(Math.atan2(sin(r), Math.cos(r)) / dt, -6, 6); const v = clamp((O.position.y - s.h) / dt, -2.5, 2.5), c = (this.ph || 0) * PI * 2, w = this.w || 0, D = this.def.swing || 1, n = Math.max(1, Math.ceil(dt * 60)), h = dt / n, ta = (-r * 0.035 + 0.075 * sin(c) * w) * D, tf = (Math.abs(r) * 0.040 + Math.max(0, -v) * 0.16 + 0.05 * w) * D; for (let i = 0; i < n; i++) { s.va += ((ta - s.a) * 120 - s.va * 9) * h; s.a += s.va * h; s.vf += ((tf - s.f) * 120 - s.vf * 11) * h; s.f += s.vf * h; } } s.y = O.rotation.y; s.h = O.position.y;
        if (this.sitting) return; const f = clamp(s.f, 0, 0.42), a = clamp(s.a, -0.3, 0.3); for (const [n, g] of [["skF1", -1], ["skB1", 1]]) this.B[n].quaternion.multiply(Q.setFromEuler(E.set(g * f, 0, a)));
    }
}
const HEADS = [[0.945, 1.045, 0.975], [1.055, 0.965, 1.03], [1, 1, 1]];
const make = (model, def, how) => new Guest(models[model], def, how), RUN = { stride: 0.60, lift: 0.050, bob: 0.016, sway: 0.016, roll: 0.035, wide: 0.050, out: 0.10, long: 0.35 };
const JOY = { laugh: { laugh: 1, glad: 0.55, browL: 0.7, browR: 0.7, head: [-0.05, 0, 0.04] }, smile: { smile: 0.95, squint: 0.15, browL: 0.35, browR: 0.35 } };

// ───────────── THE BRIDE ─────────────
const BRIDE = { name: "Bride", still: "stand", seat: "sit", mood: "laugh", eager: 1.35, swing: 1.25, step: { ...RUN, lift: 0.065, bob: 0.020 }, style: { petal: "#fffdf8", petal2: "#fff6e4", grid: 27 }, moods: { ...JOY, laugh: { ...JOY.laugh, glad: 0.7 } }, poses: dances({ x: 0.168, y: 1.255, h: 0.800 }), acts: { cheer: { pose: "cheer", face: "laugh", secs: 1.8, in: 0.2 }, come: { pose: "holdout", face: "laugh", secs: 2.2, in: 0.3 } } };
/** wear({ veil: false }) · update(dt, { wind }) as with Lulu: the veil blows by itself when she runs */
// The veil is cloth one sees through, so it is a draw of its own, after everything solid; it writes no depth, and lamps behind it shine through whichever comes first. Thin where one looks straight at it, denser where a fold turns away.
let tulle = null; const net = () => { if (tulle) return tulle; tulle = new THREE.MeshStandardMaterial({ name: "Tulle", color: "#ffffff", roughness: 0.9, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, emissive: "#ffffff", emissiveIntensity: 0.06 }); tulle.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat thin=max(abs(dot(normalize(vNormal),normalize(vViewPosition))),.12);diffuseColor.a=min(.78,1.-pow(1.-.26,1./thin));"); }; tulle.customProgramCacheKey = () => "fiveTulle"; return tulle; };
export function bride() {
    const p = make("fiveBride", BRIDE, { k: 55, d: 5, fall: 0.75, soft: 1.3 }), b = p.bodyMesh, [at, n] = p.info.parts.tulle, g = new THREE.BufferGeometry(); for (const k in b.geometry.attributes) g.setAttribute(k, b.geometry.attributes[k]); g.setIndex(new THREE.BufferAttribute(p.full.array.slice(at, at + n), 1)); g.boundingSphere = b.geometry.boundingSphere;
    const v = p.tulle = new THREE.SkinnedMesh(g, net()); v.name = "Veil"; v.frustumCulled = false; v.receiveShadow = true; v.bind(b.skeleton, b.bindMatrix); v.position.copy(b.position); v.quaternion.copy(b.quaternion); v.scale.copy(b.scale); b.parent.add(v);
    const wear = p.wear; p.wear = function (o) { wear.call(this, o); v.visible = !!this.on.veil; return this; }; return p;
}
// ───────────── HER AUNT ─────────────
const AUNT = { name: "Aunt", still: "stand", seat: "sit", mood: "boss", eager: 1.45, swing: 0.6, step: { ...RUN, stride: 0.50, roll: 0.060, sway: 0.026, wide: 0.060, out: 0.18 }, style: { a: "#12806a" }, moods: { ...JOY, boss: { browL: 0.55, browR: 0.80, smile: 0.25, press: 0.10, head: [-0.05, 0, 0.03] }, calls: { wide: 0.45, browL: 0.8, browR: 0.8, open: 0.25, smile: 0.2, head: [-0.10, 0, 0] } }, poses: dances({ x: 0.186, y: 1.198, h: 0.770, l: 0.388 }), acts: { point: { pose: "point", face: "boss", secs: 2.4, in: 0.25 } } };
// (she stands with one hand on her hip: somebody has to look after all this)
AUNT.poses.stand = { ...AUNT.poses.stand, hips: [0.018, -0.004, 0], turn: [0, 0.04, 0.025], chest: [0.02, 0, -0.02], L: AUNT.poses.point.L };
// everybody out: both arms sweep to the door
AUNT.poses.out = { ...AUNT.poses.point, turn: [0, -0.12, 0], chest: [0.05, -0.16, 0], head: [-0.10, 0.12, 0], L: { h: [0.020, 1.110, 0.350], e: [1, -0.6, -0.2], f: [-0.85, 0.20, 0.45], p: [0.10, 0.10, 0.98], g: 0.05 }, R: { h: [-0.400, 1.180, 0.200], e: [-0.6, -1, -0.2], f: [-0.90, 0.20, 0.35], p: [0.25, 0.10, 0.95], g: 0.05 }, live(S, t) { const a = sin(t * 5); S.L.h[0] += 0.050 * a; S.R.h[0] -= 0.030 * a; S.chest[1] -= 0.05 * a; } };
export const aunt = () => make("fiveAunt", AUNT);
// ───────────── THE WOMAN WITH THE KNEE ─────────────
const KNEE = { name: "Knee", still: "stand", seat: "sit", mood: "calm", eager: 0.95, swing: 0.8, step: { ...RUN, stride: 0.56, bob: 0.018, roll: 0.045 }, moods: { ...JOY, calm: { smile: 0.22 }, no: { smile: 0.35, press: 0.25, sad: 0.25, browL: 0.65, browR: 0.65, head: [0, 0, 0.06] }, allright: { smile: 0.75, smirk: 0.35, browL: 0.8, browR: 0.25, head: [-0.05, 0, 0.08] } }, poses: dances({ x: 0.166, y: 1.212, h: 0.780, l: 0.390 }), acts: { nono: { pose: "nono", face: "no", secs: 2.4, in: 0.35 } } };
// "Me? I have a knee."
KNEE.poses.nono = { hips: [0.030, -0.085, -0.130], turn: [0.36, 0.06, 0.03], spine: [0.27, 0.03, 0.04], chest: [0.17, 0.02, 0.04], neck: [-0.08, 0, 0], head: [-0.60, -0.06, 0], fL: [0.085, 0, 0.130, 0.14, 0], fR: [-0.075, 0, -0.030, -0.22, 0], L: { h: [0.112, 0.600, 0.235], e: [1, 0.2, -0.5], f: [-0.15, -0.80, 0.50], p: [-0.10, -0.50, -0.85], g: 0.26 }, R: { h: [-0.255, 1.060, 0.420], e: [-1, -0.9, -0.1], f: [-0.05, 0.98, 0.15], p: [0.05, -0.15, 0.98], g: 0.05 }, live(S, t) { const q = t % 2.4, a = sin(t * 9) * (q < 1.5 ? 1 : 0.15); S.R.h[0] += 0.040 * a; S.R.f[0] += 0.34 * a; S.head[1] += 0.10 * sin(t * 4.5) * (q < 1.5 ? 1 : 0); } };
// "All right. One."
KNEE.poses.allright = { ...KNEE.poses.holdout, hips: [0, -0.004, 0], spine: [0.00, 0.04, 0], chest: [-0.02, 0.08, 0], head: [-0.12, -0.08, 0.07], R: { h: [-0.150, 1.085, 0.390], e: [-0.8, -1, -0.1], f: [0.06, -0.08, 1], p: [0.30, -0.93, -0.1], g: 0.28, th: 0.2 }, L: KNEE.poses.point.L, live: null };
export const knee = () => make("fiveKnee", KNEE);
// ───────────── THE COUSIN, AND THE GUESTS ─────────────
/** on: what they wear; face: Guest.looks; size: [wide, tall, deep], from 0.88 to 1.07 tall: leave .obj.scale as it is, or multiply it */
const LOOKS = [
    { on: ["full", "band", "long", "sneakers"], face: 0, size: [0.96, 1.00, 0.96], quick: 1.3, style: { a: "#e58c9a", d: "#a8324f", hair: "#7a4524" } },          // (the cousin)
    { on: ["slim", "bob", "pumps", "pearls"], face: 2, size: [1.03, 0.94, 1.03], style: { a: "#2f8f8a", hair: "#b9b0a6", skin: "#fbe9de" } },
    { on: ["two", "curly", "sneakers"], face: 1, size: [1.06, 0.90, 1.06], quick: 1.2, style: { a: "#5a3f8c", d: "#e9d9f2", hair: "#b0562a" } },
    { on: ["full", "scarf", "collar", "pumps"], face: 1, size: [1.13, 1.05, 1.13], style: { a: "#c94b3b", d: "#2e4a7d", hair: "#4a3426" } },
    { on: ["two", "snood", "pumps", "pearls"], face: 2, size: [1.13, 0.88, 1.13], style: { a: "#22304f", d: "#d9a441", hair: "#8a7d72", skin: "#f3dccb" } },
    { on: ["slim", "bun", "sneakers"], face: 0, size: [0.95, 1.07, 0.95], quick: 1.2, style: { a: "#c9629c", hair: "#d9ae62" } },
    { on: ["full", "band", "bob", "pumps"], face: 2, size: [1.00, 0.89, 1.00], style: { a: "#3f6fb5", d: "#f0d9a0", hair: "#8d8076", skin: "#e8c9b2" } },
    { on: ["two", "long", "sneakers"], face: 0, size: [0.91, 0.94, 0.91], quick: 1.35, style: { a: "#7f9c4a", d: "#fbf3e2", hair: "#2c1d17" } },
    { on: ["slim", "snood", "collar", "pumps"], face: 2, size: [1.16, 0.97, 1.18], style: { a: "#6d2742", d: "#e7b7c4", hair: "#a59a90" } },
    { on: ["full", "band", "curly", "pearls", "pumps"], face: 1, size: [1.09, 0.92, 1.09], style: { a: "#e0b04a", d: "#7a3b2a", hair: "#241a17", skin: "#d9b39a" } },
    { on: ["two", "scarf", "sneakers"], face: 0, size: [1.00, 1.04, 1.00], style: { a: "#40535c", d: "#e2725b", hair: "#4a3426" } },
    { on: ["slim", "long", "pearls", "pumps"], face: 1, size: [1.02, 0.99, 1.02], style: { a: "#8e7cc3", hair: "#a8602f", skin: "#fdeee4" } },
];
const OFF = Object.fromEntries(["full", "two", "slim", "band", "collar", "pearls", "sneakers", "pumps", "long", "bun", "bob", "curly", "scarf", "snood", "apron", "apronS"].map(k => [k, false])), PG = dances({ x: 0.168, y: 1.255, h: 0.800 }), HAIR = { k: 70, d: 6, fall: 0.7, soft: 1.1 };
// (the chair is 0.46 m high for a short one and for a tall one)
const seated = (S, k) => { const d = 0.550 / k - 0.550, up = a => ({ ...a, h: [a.h[0], a.h[1] + d, a.h[2]] }); return { ...S, hips: [S.hips[0], S.hips[1] + d, S.hips[2]], L: up(S.L), R: up(S.R) }; };
const defs = LOOKS.map((q, i) => ({ name: i ? "Guest" + i : "Cousin", still: "stand", seat: "sit", mood: "smile", eager: q.quick || 1, style: q.style, moods: { ...JOY, laugh: { ...JOY.laugh, glad: 0.25 + 0.25 * (i % 3), head: [-0.05, 0, 0.05 * (i % 3 - 1)] } }, step: { ...RUN, lift: 0.040 + 0.010 * (i % 3), roll: 0.028 + 0.008 * (i % 4) }, poses: { ...PG, sit: seated(PG.sit, q.size[1]) } }));
export const GUESTS = LOOKS.length;
/** (their colours stay the same few: every new one is a material more. Those without long hair don't reckon with it) */
export const guest = (i = 0, colours) => { i %= GUESTS; const q = LOOKS[i], p = make("fiveGuests", colours ? { ...defs[i], style: { ...q.style, ...colours } } : defs[i], q.on.includes("long") ? HAIR : null); p.wear({ ...OFF, ...Object.fromEntries(q.on.map(k => [k, true])) }); p.looks(q.face).obj.scale.set(...q.size); return p; };
export const cousin = () => guest(0);
