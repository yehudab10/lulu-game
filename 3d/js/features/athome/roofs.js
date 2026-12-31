// features/athome/roofs.js — WHAT ONE REMEMBERS OF THE ROOFS (season 2, chapter 7; docs/next/home/cold.md 7.4): every third house has something on it, and it does something when she comes; and what gets loose up there comes rolling past her, more of it the longer it goes on.
//     const q = new Roofs({ many, gray, set, low, man, fx })     many(geometry, material, n): an instanced mesh, in the picture · man: somebody who can sit (people.js)
//     q.begin()     q.give(house)     every frame: q.update(dt, { lines, run, time, worse })     worse: 0 … 1, how bad it is by now
//     house: { x, w, y, base, hw, hl, vw, line: { s } } (../fivemin/footrun.js, slide.js). What stands at the outer edge takes some of its width: house.keep.
// NOTHING HERE IS IN THE WAY: she runs through the wash and through the pool, over his feet and past everything else; what comes rolling keeps to the side she isn't on. One draw for every kind, and none for a kind that isn't there.
import * as THREE from "three";
import { shape } from "./slideshape.js";
import { topY } from "../fivemin/footrun.js";
import { hand } from "../fivemin/upstairs.js";
import { tone, noise } from "./sound.js";
import { heard } from "./slidesound.js";
const V = THREE.Vector3, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** On the row she's on, one after the other; beside her, what one sees from far away. KEEP: meters it takes at the outer edge */
const WHAT = ["pool", "man", "wash", "coop", "boards", "tank"], ASIDE = ["tank", "wash", "coop"], KEEP = { coop: 1.5, tank: 1.7, man: 1.05 };
/** What comes loose, seconds after she has set off. There's one shoe. */
export const LOOSE = [[13, "pot"], [19, "shoe"], [24, "cart"], [28, "pot"], [31, "pot"], [35, "cart"], [38, "pot"]];
const SND = {
    sheet: () => noise(0.16, 0.06, 1700), splash: () => { noise(0.35, 0.13, 1300); tone(420, 0.16, "sine", 0.06, 210); tone(610, 0.12, "sine", 0.04, 300, 0.07); }, birds: () => { for (let i = 0; i < 9; i++) noise(0.045, 0.05, 900 + (i % 3) * 260, i * 0.07); }, feet: () => tone(190, 0.09, "triangle", 0.05, 250),
    boing: () => { for (let i = 0; i < 6; i++) tone(150 - i * 5, 0.07, "triangle", 0.11 * (1 - i / 7), 118 - i * 4, i * 0.075); }, glug: () => { for (let i = 0; i < 3; i++) tone(120 + i * 26, 0.13, "sine", 0.11, 84, i * 0.16); },
    pot: k => heard("pot-bounce", { vol: 0.8 }, () => { tone(760 + k * 90, 0.20, "triangle", 0.045); tone(1210 + k * 70, 0.12, "sine", 0.03); noise(0.03, 0.05, 1900); }), shoe: () => { tone(130, 0.06, "sine", 0.12, 80); noise(0.03, 0.05, 500); }, cart: () => heard("cart-past", { vol: 0.8 }, () => { for (let i = 0; i < 4; i++) tone(1500 + (i * 370) % 900, 0.05, "square", 0.012, 0, i * 0.035); noise(0.10, 0.08, 2400); }),
};
const wood = ["#B98552", "#A87545", "#C8935E"];
const SHAPES = {
    poles: () => [[0, 0, 2.5, 0.09, 1.75, 0.09, "#6E5F52"], [0, 0, -2.5, 0.09, 1.75, 0.09, "#6E5F52"]],
    wash: () => [[0, -0.02, 0, 0.03, 0.03, 5, "#5B5048"], ...[-1.7, -0.6, 0.65, 1.75].map((z, i) => [0, -[1.1, 0.75, 1.25, 0.8][i], z, 0.04, [1.1, 0.75, 1.25, 0.8][i], [0.95, 0.7, 1.0, 0.75][i], ["#E9DFC8", "#C9705F", "#D9A94E", "#5F8FB0"][i]])],
    pool: () => [["c", 0, 0, 0, 1.25, 0.10, "#D8604A"], ["c", 0, 0.10, 0, 1.28, 0.10, "#F0C04A"], ["c", 0, 0.20, 0, 1.31, 0.10, "#D8604A"], ["c", 0, 0.24, 0, 1.12, 0.075, "#6FC3DD", 1.15], ["o", 0.45, 0.42, -0.2, 0.15, "#F2C230", 1.1], ["o", 0.45, 0.58, -0.10, 0.10, "#F2C230", 1.1], [0.45, 0.54, 0.02, 0.07, 0.04, 0.09, "#E07A2E"]],
    spill: () => [[0, 0.012, 1.95, 0.95, 0.012, 1.9, "#4E93AD", 1.1], [0.16, 0.014, 1.95, 0.35, 0.014, 1.9, "#8FD3E6", 1.1]],          // (from the pool to the edge, toward us; from there it hangs: `fall`)
    fall: () => [[0, -1, 0, 0.95, 1, 0.05, "#5FA9C2", 1.1], [0.16, -1, 0.02, 0.35, 1, 0.05, "#9ADCEC", 1.15], [-0.28, -1, 0.02, 0.14, 1, 0.05, "#9ADCEC", 1.15]],
    chair: () => [[0, 0.40, 0, 0.46, 0.04, 0.44, "#3F8C86"], [0, 0.55, -0.24, 0.46, 0.36, 0.04, "#3F8C86", 1, -0.12], ...[-1, 1].flatMap(s => [[s * 0.23, 0, 0.02, 0.03, 0.60, 0.03, "#B9BEC4", 1, 0.62], [s * 0.23, 0, -0.02, 0.03, 0.60, 0.03, "#B9BEC4", 1, -0.62], [s * 0.23, 0.40, -0.24, 0.03, 0.54, 0.03, "#B9BEC4", 1, -0.12]])],
    boards: () => [-0.62, 0, 0.62].map((x, i) => [x, 0.03 + (i % 2) * 0.03, -0.1 - i * 0.12, 0.54, 0.055, 4.3, wood[i]]),
    trestle: () => [[0, 0, 1.4, 1.9, 0.03, 0.12, "#7C5533"], [0, 0, 0.2, 1.9, 0.03, 0.12, "#7C5533"]],
    coop: () => [[0, 0, 0, 1.25, 0.35, 1.7, "#7C5533"], [0, 0.35, 0, 1.15, 0.85, 1.6, "#4A3A34"], ...[-0.55, 0, 0.55].flatMap((z, i) => [[-0.60, 0.35, z - 0.22, 0.05, 0.85, 0.07, wood[i]], [0.60, 0.35, z - 0.22, 0.05, 0.85, 0.07, wood[i]], [i * 0.5 - 0.5, 0.35, 0.82, 0.07, 0.85, 0.05, wood[i]]]), [0, 1.20, 0, 1.45, 0.08, 1.95, "#8FA39A"], [0, 1.28, 0.5, 1.45, 0.05, 0.05, "#6E8078"], [0, 0.72, 0.84, 1.15, 0.05, 0.05, wood[2]]],
    bird: () => [["o", 0, 0, 0, 0.10, "#9AA3B4"], [0, -0.02, 0.12, 0.09, 0.05, 0.14, "#6E7688"], ["o", 0, 0.09, -0.10, 0.06, "#6F7E8E"], [0.16, 0.03, 0, 0.24, 0.02, 0.13, "#C2C9D4"], [-0.16, 0.03, 0, 0.24, 0.02, 0.13, "#C2C9D4"]],
    legs: () => [...[-1, 1].flatMap(s => [-1, 1].map(z => [s * 0.62, 0, z * 0.62, 0.11, 1.55, 0.11, "#5B4636"])), [0, 0.75, 0.62, 1.3, 0.08, 0.06, "#5B4636"], [0, 0.75, -0.62, 1.3, 0.08, 0.06, "#5B4636"], [0, 1.50, 0, 1.55, 0.10, 1.55, "#5B4636"]],
    tank: () => [["c", 0, 0, 0, 0.86, 1.55, "#9A6A42"], ["c", 0, 0.30, 0, 0.89, 0.06, "#4B4038"], ["c", 0, 1.10, 0, 0.89, 0.06, "#4B4038"], ["c", 0, 1.55, 0, 0.98, 0.10, "#6E7F84"], ["c", 0, 1.65, 0, 0.66, 0.16, "#7E9095"], ["c", 0, 1.81, 0, 0.32, 0.14, "#8FA2A6"]],
    pot: () => [["c", 0, -0.24, 0, 0.32, 0.46, "#B9C2C8"], ["c", 0, 0.20, 0, 0.35, 0.05, "#8D969C"], [0.43, 0.02, 0, 0.22, 0.07, 0.10, "#4B4B4D"], [-0.43, 0.02, 0, 0.22, 0.07, 0.10, "#4B4B4D"]],
    shoe: () => [[0, -0.09, 0, 0.17, 0.06, 0.46, "#3A2A24"], [0, -0.03, -0.08, 0.16, 0.10, 0.28, "#C8432F", 1.1], [0, -0.03, 0.13, 0.16, 0.20, 0.18, "#C8432F", 1.1], [0, 0.03, -0.02, 0.10, 0.03, 0.14, "#F0E4CC"]],
    cart: () => [...[-1, 1].flatMap(s => [[s * 0.30, 0.28, 0, 0.03, 0.03, 0.85, "#C7CDD2"], [s * 0.33, 0.46, 0, 0.03, 0.03, 0.92, "#C7CDD2"], [s * 0.36, 0.64, 0, 0.03, 0.03, 1.0, "#C7CDD2"], ...[-0.4, -0.13, 0.13, 0.4].map(z => [s * 0.33, 0.28, z, 0.02, 0.40, 0.02, "#AEB5BB"]), [s * 0.26, 0, -0.32, 0.06, 0.14, 0.14, "#33333A"], [s * 0.26, 0, 0.32, 0.06, 0.14, 0.14, "#33333A"]]), [0, 0.27, 0, 0.60, 0.03, 0.85, "#AEB5BB"], ...[-0.45, 0.45].flatMap(z => [[0, 0.46, z, 0.66, 0.03, 0.03, "#C7CDD2"], [0, 0.64, z * 1.1, 0.72, 0.03, 0.03, "#C7CDD2"]]), [0, 0.80, 0.60, 0.74, 0.06, 0.06, "#C8432F", 1.1], [0.08, 0.30, -0.1, 0.26, 0.36, 0.2, "#D9A94E"]],
};
const many_ = { poles: 3, wash: 3, pool: 3, spill: 3, fall: 3, chair: 2, boards: 3, trestle: 3, coop: 3, bird: 8, legs: 3, tank: 3, pot: 5, shoe: 1, cart: 2 };
export class Roofs {
    constructor({ many, gray, set, low, man, fx }) {
        this.m = {}; for (const k in SHAPES) { const m = this.m[k] = many(shape(SHAPES[k]()), gray, many_[k]); m.count = 0; m.castShadow = !low && !/spill|fall/.test(k); } this.fx = fx; this.man = man; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.p = new V(); this.s = new V(1, 1, 1); this.up = 0;
        if (man) {          // (he reads. He doesn't look up; his feet do)
            const k = man.obj.scale.y; man.def = { ...man.def, poses: { ...man.def.poses, roof: { sit: true, hips: [0, 0.52 / k - man.at0.hips.y, 0], spine: [-0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.05, 0, 0], head: [0.20, 0, 0], L: hand(k, 1, [0.20, 0.86, 0.34], [1, -0.5, -0.3], [-0.25, 0.75, 0.5], [-0.8, 0, -0.4], { g: 0.8 }), R: hand(k, -1, [0.20, 0.86, 0.34], [1, -0.5, -0.3], [-0.25, 0.75, 0.5], [-0.8, 0, -0.4], { g: 0.8 }), fL: [0.09, 0, 0.36, 0.12, 0], fR: [-0.09, 0, 0.33, -0.12, 0], live: S => { for (const f of [S.fL, S.fR]) { f[1] += this.up * 0.44 / k; f[2] += this.up * 0.26 / k; } S.spine[0] -= this.up * 0.12; } } } };
            man.pose("roof", 0); man.feel("content"); man.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; if (low) q.castShadow = false; } }); set.add(man.obj); const pages = this.pages = new THREE.Mesh(shape([[-0.17, -0.20, 0, 0.34, 0.44, 0.012, "#E9E4D6"], [0.17, -0.20, 0, 0.34, 0.44, 0.012, "#DDD7C6"], [0, 0.13, 0.008, 0.56, 0.06, 0.004, "#4A4642"], [-0.17, -0.12, 0.008, 0.24, 0.20, 0.004, "#A9A498"], [0.17, -0.12, 0.008, 0.24, 0.20, 0.004, "#A9A498"]]), gray); pages.scale.setScalar(1 / k); man.obj.add(pages); pages.position.set(0, 0.95 / k, 0.40 / k); pages.rotation.x = -0.35;
        }
        this.begin();
    }
    begin() { this.n = this.n2 = 0; this.loose = []; this.next = 0; this.t = 0; }
    give(h, hers) { h.keep = 0; h.what = null; h.did = 0; h.at = null; if (h.off) return; if (!h.line.houses.length) { h.line.due = true; return; } if (h.i % 3 === (h.line.s ? 2 : 1)) h.line.due = true; const s = h.line.s ? 1 : -1; if (!h.line.due || (h.bumps || []).some(b => b.x * s > 0)) return;          /* (not where a chimney stands) */ h.line.due = false; h.what = hers ? WHAT[this.n++ % WHAT.length] : ASIDE[this.n2++ % ASIDE.length]; h.keep = KEEP[h.what] || 0; }
    put(k, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const m = this.m[k]; if (this.c[k] >= many_[k]) return; m.setMatrixAt(this.c[k]++, this.M.compose(this.p.set(x, y, z), this.Q.setFromEuler(this.E.set(rx, ry, rz, "YXZ")), this.s.set(sx, sy, sz))); }
    update(dt, { lines, run: r, time, worse, hang }) {
        this.t += dt; this.c = Object.fromEntries(Object.keys(SHAPES).map(k => [k, 0])); let him = null; const [hx, hz] = hang, t = time;
        for (const l of lines) for (const h of l.houses) if (h.what) {
            const o = l.s ? 1 : -1, y = h.base, z = -h.w, dw = h.w - r.w, on = r.on === h, dx = r.x - h.x; if (h.did) h.age += dt; const did = f => { if (!h.did) { h.did = 1; h.age = 0; f(); } };
            if (h.what === "wash") { const x = h.x + (h.hw - 0.3) * o; this.put("poles", x, y, z); this.put("wash", x, y + 1.72, z, -hz * 0.2, 0, hx + Math.sin(t * 2.1 + h.ph) * 0.05 + (h.did ? 0.5 * Math.exp(-h.age * 2) * Math.sin(h.age * 9) : 0)); if (on && Math.abs(r.x - x) < 0.6) did(SND.sheet); }
            else if (h.what === "pool") {
                const x = h.x + o * 0.55, w = 0.6, a = h.did ? Math.exp(-h.age * 1.4) : 0, f = 0.8 + 0.2 * Math.sin(t * 3 + h.ph) + a * 0.8; this.put("pool", x, y, z - w, 0.03 * Math.sin(t * 2) + 0.10 * a * Math.sin(h.age * 8 || 0)); const len = (h.hl + w - 1.1) / 1.9; this.put("spill", x, y, z - w + 1.0 - len * 1.0 + 0.05, 0, 0, 0, 0.8 + 0.4 * a, 1, len); this.put("fall", x, y, z + h.hl + 0.19, 0, 0, 0, 0.8 + 0.4 * a, 1.1 + 0.7 * worse + f * 0.5, 1);
                if (on && Math.abs(r.x - x) < 1.25 && Math.abs(dw + w) < 1.2) { did(SND.splash); if (this.fx && Math.random() < dt * 60) for (const s of [-1, 1]) this.fx.emit(r.x + s * 0.2, y + 0.35, -r.w - 0.2, s * (1 + Math.random() * 1.6), 2 + Math.random() * 2.2, 0.6 + Math.random(), 0.05 + Math.random() * 0.05, 0.5, "#A9E2F0", 9); }
            }
            else if (h.what === "man") { const x = h.x + o * (h.hw - 0.62); him = { h, x, y, z, o, dw }; this.put("chair", x, y, z, 0, -o * (PI / 2 - 0.35), 0); }
            else if (h.what === "boards") { const q = h.did ? 0.16 * Math.exp(-h.age * 2.6) * Math.sin(h.age * 21) : 0, end = -h.hl; this.put("trestle", h.x, y, z + end + 0.6); this.put("boards", h.x - o * 0.2, y + 0.03, z + end + 0.8, q); if (r.from === h && !r.on && dw < 0) did(SND.boing); }
            else if (h.what === "coop") {
                const x = h.x + o * (h.hw - 0.75); this.put("coop", x, y, z); if (Math.abs(r.x - x) < 6.5 && dw < 7.5) did(SND.birds);
                for (let i = 0; i < 7; i++) { const a = h.did ? Math.max(0, h.age - i * 0.07) : 0, k = ease(a / 1.1), R = 0.4 + a * 2.1, th = i * 0.9 + a * 1.7, fly = a > 0; if (a > 4.5) continue; const bx = x + (fly ? Math.cos(th) * R * k - o * a * 0.8 : ((i * 5) % 7 - 3) * 0.17), bz = z + (fly ? Math.sin(th) * R * 0.6 * k - a * 3.2 : ((i * 3) % 7 - 3) * 0.24), by = y + 1.42 + (fly ? a * 2.3 + 0.25 * Math.sin(a * 5 + i) : 0.012 * Math.sin(t * 5 + i * 2)); this.put("bird", bx, by, bz, 0, fly ? -th : i * 1.3, 0, fly ? 0.45 + 0.75 * Math.abs(Math.sin(a * 17 + i)) : 0.42, 1, 1); }
            }
            else if (h.what === "tank") { const x = h.x + o * (h.hw - 0.82), q = (h.did ? 0.10 * Math.exp(-h.age * 0.9) * Math.sin(h.age * 5) : 0); this.put("legs", x, y, z); this.put("tank", x, y + 1.60, z, hz * 0.35 + q * 0.6, 0, hx * 0.45 + q + 0.02 * Math.sin(t * 1.3)); if (on && dw < 4) did(SND.glug); }
        }
        if (this.man) { const m = this.man; m.obj.visible = !!him; if (him) { const { h, x, y, z, o, dw } = him, near = Math.abs(r.x - h.x) < h.hw + 0.4 && dw < 3.4 && dw > -1.0; if (near && !h.did) { h.did = 1; h.age = 0; SND.feet(); } this.up += ((near ? 1 : 0) - this.up) * (1 - Math.exp(-dt * (near ? 11 : 6))); m.obj.position.set(x, y, z); m.obj.rotation.y = -o * (PI / 2 - 0.35); if (dt > 0 || !this.sat) { this.sat = true; m.update(dt, {}); } } }
        this.rolls(dt, r, time, lines); for (const k in this.m) { this.m[k].count = this.c[k]; this.m[k].instanceMatrix.needsUpdate = true; }
    }
    /** It hops from roof to roof toward us, on the side where she isn't, and gives her a wide berth */
    rolls(dt, r, time) {
        const q = LOOSE[this.next]; if (q && time > q[0]) { this.next++; const s = r.x > 0 ? -1 : 1, w = r.w + 30, x = s * 2.7; this.loose.push({ k: q[1], x, w, y: null, vy: 0, a: 0, s, n: this.next }); }
        const tops = r.tops(); for (const o of this.loose) {
            const low = o.k === "cart" ? 0.02 : o.k === "shoe" ? 0.13 : 0.34; o.w -= (o.k === "cart" ? 5.4 : 4.4) * dt; o.a += dt * (o.k === "shoe" ? 7 : 6); const d = o.w - r.w; if (d < 9 && d > -2 && Math.abs(o.x - r.x) < 1.5) o.x += Math.sign(o.x - r.x || o.s) * 5 * dt; let h = -9; for (const T of tops) if (Math.abs(o.x - T.x) < T.hw + 0.5 && Math.abs(o.w - T.w) < T.hl + 0.3) h = Math.max(h, topY(T, o.w)); if (o.y === null) { o.y = Math.max(h, 7) + 1.6; o.vy = 0; }
            o.vy -= 12 * dt; o.y += o.vy * dt; if (o.y < h + low && o.vy < 0 && o.y > h - 1.5) { o.y = h + low; const near = clamp(1 - Math.abs(d) / 26); if (near > 0.1) { if (o.k === "pot") SND.pot(o.n % 3); else if (o.k === "shoe") SND.shoe(); else SND.cart(); } o.vy = o.k === "cart" ? 3.4 : o.k === "shoe" ? 4.4 : 3.9; }
            if (o.k === "cart") this.put("cart", o.x, o.y, -o.w, clamp(-o.vy * 0.07, -0.4, 0.4), PI + 0.25 * Math.sin(o.a), 0.10 * Math.sin(o.a * 1.7)); else if (o.k === "shoe") this.put("shoe", o.x, o.y, -o.w, o.a, 0.6, 0); else this.put("pot", o.x, o.y, -o.w, o.a, 0.2, PI / 2);
        }
        this.loose = this.loose.filter(o => o.w > r.w - 8 && o.y > -3);
    }
    free() { if (this.pages) { this.pages.removeFromParent(); this.pages.geometry.dispose(); } if (this.man) this.man.obj.removeFromParent(); }
}
