// features/space/site/show.js: 🚀 the launch as everybody on the ground sees it: what is drawn at second t of a flight (minus = before it leaves). Every number is worked out from t alone,
// so whoever comes round the bend in the middle of it sees what the others see. Sky = what is seen from far (the trail, the light), Pad = what is there when she is near (the ground's cloud, the dust, the landing).
import * as THREE from "three";
import { SHIP, SITE } from "../data.js";
import { T, tip, up } from "../path.js";
import { puffs, glow, ribbon, shade } from "./fx.js";
import { CROSS, PAD } from "./site-data.js";

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const r1 = i => (i * 0.7548776662 + 0.13) % 1, r2 = i => (i * 0.5698402909 + 0.37) % 1, r3 = i => (i * 0.8191725134 + 0.71) % 1, TAU = Math.PI * 2;
const N = { low: { trail: 48, bill: 40, dust: 26, w: 1.5 }, medium: { trail: 90, bill: 84, dust: 62, w: 1.1 }, high: { trail: 140, bill: 140, dust: 96, w: 1 } };

/** How the light falls on the clouds: taken from the world's own sun and sky, so a cloud at dusk is a cloud at dusk. */
const _a = new THREE.Color(), _b = new THREE.Color(), _v = new THREE.Vector3();
export function tone(u, L, night) {
    if (!L || !L.sun) return; _v.copy(L.sun.position); if (L.sun.target) _v.sub(L.sun.target.position); _v.normalize(); u.uSun.value.copy(_v); const S = L.sun, H = L.hemi, day = 1 - night;
    _a.copy(S.color).multiplyScalar(0.3 * S.intensity * (0.25 + 0.75 * day)); _b.copy(H.color).multiplyScalar(0.32 * H.intensity * (0.4 + 0.6 * day)); u.uLit.value.copy(_a).add(_b); u.uShade.value.copy(_b).multiplyScalar(0.92).add(_a.multiplyScalar(0.16)); const m = Math.max(u.uLit.value.r, u.uLit.value.g, u.uLit.value.b); if (m > 1.25) u.uLit.value.multiplyScalar(1.25 / m);
}
/** Nothing is ever soot: in the dark a cloud keeps a little of the sky's light, and the floodlights' where they stand. */
function dark(u, night, flood) { if (night < 0.02) return; const a = u.uLit.value, b = u.uShade.value; a.r += night * (0.13 + 0.5 * flood); a.g += night * (0.14 + 0.45 * flood); a.b += night * (0.19 + 0.36 * flood); b.r += night * (0.06 + 0.2 * flood); b.g += night * (0.07 + 0.19 * flood); b.b += night * (0.12 + 0.2 * flood); }
/** t for a height (the way up, read backwards). */
const when = y => { let a = 0, b = 70; const o = {}; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; up(m, o).y < y ? (a = m) : (b = m); } return a; };

/** What is seen for miles: the trail she leaves, the light at its end. In the site's metres, its foot on the pad. Two draws. */
export class Sky {
    constructor(tier) {
        const n = N[tier] || N.medium, L = [], o = {}; this.g = new THREE.Group(); this.g.name = "Space_sky"; for (let i = 0; i < n.trail; i++) { const u = (i + r1(i) * 0.6) / n.trail, y = 14 + 3400 * Math.pow(u, 2.2), t = when(y); up(t, o); const w = (9 + y * 0.022) * n.w; L.push({ p: [PAD.x + (r2(i) - 0.5) * w * 0.35, PAD.y + y, PAD.z - o.out + (r3(i) - 0.5) * w * 0.35], v: [(r3(i) - 0.5) * 2.4, -3 - 3 * r1(i), (r2(i) - 0.5) * 2.4], birth: t + 0.12, life: 78 + 30 * r2(i), s0: w * 1.15, s1: w * 2.6 + 12, grow: 0.12, fade: 0.3, k: r1(i + 9) }); }
        // where it goes through the cloud: the cloud opens like a curtain
        for (let i = 0; i < n.trail / 5; i++) { const a = i / (n.trail / 5) * TAU, t = 25.2 + r1(i) * 2.2; up(t, o); L.push({ p: [PAD.x + Math.cos(a) * 30, PAD.y + 690 + 60 * r2(i), PAD.z - o.out + Math.sin(a) * 30], v: [Math.cos(a) * 34, 3, Math.sin(a) * 34], birth: t, life: 70, s0: 50, s1: 150, grow: 0.12, fade: 0.25, k: 2 }); }      // (k 2: only for whoever stands under it; from miles off it's a thread, and nothing but a thread)
        this.trail = puffs(L, { drag: 0.32, lift: 0.05, wind: [1.5, 0, -0.7], alpha: 0.86, soft: 0.7, fog: 0.22, fireR: 110, far: 1850, order: 2, name: "Space_trail" }); const C = [], m = tier === "low" ? 34 : 60; for (let i = 0; i <= m; i++) { const y = 1 + 3300 * Math.pow(i / m, 1.9), t = when(y); up(t, o); C.push({ p: [PAD.x, PAD.y + y, PAD.z - o.out], birth: t + 0.05, w: 6.5 + y * 0.021 }); } this.col = ribbon(C, this.trail.u, { alpha: 0.9, name: "Space_column", order: 2 }); this.g.add(this.col.mesh); this.spark = glow({ color: [1.9, 0.92, 0.36], core: 1.8, over: 0.6, far: 1800, near: 0, order: 4 }); this.spark.mesh.name = "Space_spark"; this.loom = glow({ color: [1.7, 0.62, 0.22], over: 0.25, far: 1850, order: 1 }); this.loom.mesh.name = "Space_loom"; this.g.add(this.trail.mesh, this.spark.mesh, this.loom.mesh); this.at = new THREE.Vector3();
    }
    /** t, night 0..1, D = metres from her eye to the light, L = the world's lights, B = the booster coming back { x, y, z, k } or null */
    set(t, night, D, L, B = null) {
        const o = up(t, this.o || (this.o = {})), k = t > T.cut ? clamp((T.gone - t) / 9) * 0.35 : o.flame, u = this.trail.u; this.at.set(PAD.x, PAD.y + o.y, PAD.z - o.out); u.uAmount.value = this.near ? 2 : 1; tone(u, L, night); dark(u, night, 0); { const h = night * clamp((D - 900) / 900); if (h > 0.01) { const a = u.uLit.value, b = u.uShade.value; a.r += 0.75 * h; a.g += 0.62 * h; a.b += 0.6 * h; b.r += 0.42 * h; b.g += 0.36 * h; b.b += 0.42 * h; } }      // (so far away and so high it is still in the sun: a bright thread in the dark)
        this.trail.mesh.visible = t > 0.2 && t < 176; this.col.mesh.visible = t > 0.2 && t < 150; this.col.u.uHead.value.copy(this.at).y -= 1.5; u.uT.value = t; u.uFire.value.copy(this.at); u.uFireK.value = k * (0.8 + 0.7 * night) * (1 - 0.6 * o.white);
        const inCloud = 1 - 0.55 * o.white, fl = 1 + 0.07 * Math.sin(t * 41) * Math.sin(t * 23); if (B && B.k > 0.01) { this.spark.mesh.position.set(B.x, B.y, B.z); this.spark.set(B.k * fl * (0.55 + 0.35 * night), Math.max(9, B.D * 0.02)); } else { this.spark.mesh.position.copy(this.at); this.spark.mesh.position.y -= 3; const far = clamp((D - 260) / 500); this.spark.set(t > 1 ? k * fl * inCloud * far * (0.75 + 0.35 * night) : 0, Math.max(14, D * (0.036 + 0.026 * night))); } this.spark.u.uOver.value = 0.8 * (1 - night);
        // from a town: the fire lights the haze it stands in long before it is over the roofs. It swells, trembles a little, and thins out as she climbs
        const lk = this.town ? o.flame * ease((t + 3) / 5) * (0.1 + 0.34 * night) * (1 - ease((o.y - 500) / 1700)) * (1 + 0.05 * Math.sin(t * 13) * Math.sin(t * 7.3)) : 0; this.loom.mesh.position.set(PAD.x, PAD.y + 120 + Math.min(500, o.y * 0.6), PAD.z); this.loom.set(lk, D * (0.62 + 0.12 * ease(t / 14)));
    }
    dispose() { this.g.removeFromParent(); this.trail.dispose(); this.col.dispose(); this.spark.dispose(); this.loom.dispose(); }
}

/** Round the pad: the cloud that rolls out of the mound's two mouths, along the ground, and stays; the dust where the booster comes down. Two draws. */
export class Pad {
    constructor(tier) {
        const n = N[tier] || N.medium, L = [], D = []; this.g = new THREE.Group(); this.g.name = "Space_padfx"; for (let i = 0; i < n.bill; i++) {
            const a = r1(i) * TAU, s = i % 2 ? 1 : -1, t = T.wake + 0.5 + Math.pow(r2(i), 1.35) * 15, strong = clamp((t + 4) / 5) * clamp((19 - t) / 9 + 0.3), v = 13 + 25 * r3(i) * strong, kind = i % 5;
            if (kind < 3) L.push({ p: [PAD.x + (r3(i) - 0.5) * 5, 1.4 + r1(i), PAD.z + s * 20.5], v: [(r1(i + 3) - 0.5) * 26, 0.6 + r2(i) * 2, s * v], birth: t, life: 38 + 34 * r3(i + 5), s0: 3.2, s1: 11 + 13 * r2(i + 2), grow: 0.33, fade: 0.28, k: r1(i + 1) });
            else L.push({ p: [PAD.x + Math.sin(a) * 9, PAD.y + 1, PAD.z + Math.cos(a) * 9], v: [Math.sin(a) * v * 0.75, 0.4 + r3(i) * 1.5, Math.cos(a) * v * 0.75], birth: t + 0.6, life: 30 + 26 * r2(i), s0: 3, s1: 9 + 9 * r3(i), grow: 0.4, fade: 0.25, k: r1(i + 1) });
        }
        this.bill = puffs(L, { drag: 0.42, lift: 0.1, floor: 0.02, wind: [1.1, 0, -0.5], alpha: 0.93, soft: 0.5, fireR: 24, name: "Space_cloud", tint: "#FFF8EE" });
        // the dust: a low ring that rolls out uneven, thick here, a gap there; behind its lip the thin stuff that hangs
        for (let i = 0; i < n.dust; i++) { const a = (i + r1(i) * 1.6) / n.dust * TAU, lump = 0.62 + 0.38 * Math.sin(a * 3 + 1.1) * Math.sin(a * 1.7 + 0.4), lip = i % 3 !== 0, t = T.down - (lip ? 1.9 - 1.7 * r2(i) : 3.4 - 4.4 * r2(i)), v = lip ? 13 + 8 * lump : 4 + 9 * r3(i); D.push({ p: [CROSS.x + Math.sin(a) * 4, 0.3, CROSS.z + Math.cos(a) * 4], v: [Math.sin(a) * v, lip ? 0.1 : 0.7 + r2(i), Math.cos(a) * v], birth: t, life: (lip ? 7 : 13) + 6 * r1(i + 4), s0: 1.4 + r3(i + 2), s1: (lip ? 3 + 5.5 * lump * r2(i + 7) : 7 + 7 * r3(i)), grow: lip ? 0.9 : 0.4, fade: lip ? 0.25 : 0.12, k: r1(i + 1) }); }
        for (let i = 0; i < n.dust * 0.7; i++) { const u = i / (n.dust * 0.7), s = i % 2 ? 1 : -1; D.push({ p: [CROSS.x + 5 + u * 25, 0.6, CROSS.z + s * 3], v: [(r1(i) - 0.3) * 5, 1.2 + 2 * r2(i), s * (5 + 7 * r3(i))], birth: T.down + 4.05 + 0.15 * r1(i), life: 9 + 6 * r2(i), s0: 1.2, s1: 5 + 4 * r3(i), grow: 0.8, fade: 0.15, k: 2 }); }      // (k 2: only when somebody tipped over, amount 2)
        this.dust = puffs(D, { drag: 0.7, lift: 0.12, floor: 0.02, wind: [0.9, 0, -0.4], alpha: 0.75, soft: 0.6, fireR: 16, tint: "#E9DDC6", name: "Space_dust" }); this.under = shade(); this.g.add(this.bill.mesh, this.dust.mesh, this.under.mesh);
    }
    set(t, night, flood, fire, L, tipped = false, turn = 0) {
        const b = this.bill.u, d = this.dust.u; this.bill.mesh.visible = t > T.wake && t < 92; if (this.bill.mesh.visible) { tone(b, L, night); dark(b, night, flood); b.uT.value = t; b.uFire.value.copy(fire.p); b.uFireK.value = fire.k * (1 + 0.5 * night); b.uFireR.value = 24 + fire.p.y * 0.35; }
        this.dust.mesh.visible = t > T.down - 4 && t < T.down + 34; if (this.dust.mesh.visible) { tone(d, L, night); dark(d, night, 0.55 * flood + 0.25); d.uT.value = t; d.uAmount.value = tipped ? 2 : 1; d.uFire.value.copy(fire.p); d.uFireK.value = fire.k; }
        // the booster's own shadow on the grass, long the way the sun has it, coming in to meet it
        const S = L && L.sun, on = t > T.seen + 6 && t < T.down + 0.4 && S && night < 0.6; this.under.mesh.visible = !!on; if (on) { _v.copy(S.position); if (S.target) _v.sub(S.target.position); _v.normalize(); const h = turn || 0, x = _v.x * Math.cos(h) - _v.z * Math.sin(h), z = _v.x * Math.sin(h) + _v.z * Math.cos(h), tan = Math.max(0.35, _v.y) / Math.max(0.05, Math.hypot(x, z)), y = Math.max(0, fire.p.y + 4), len = Math.min(34, 26 / tan), q = y / tan + len / 2, m = Math.hypot(x, z) || 1; this.under.mesh.position.set(fire.p.x - x / m * q, 0.12, fire.p.z - z / m * q); this.under.mesh.rotation.y = Math.atan2(x, z); this.under.mesh.scale.set(3.6 + y * 0.012, 1, len / 2 + 2); this.under.u.uK.value = 0.42 * (1 - night) * clamp(1.15 - y / 420); }
    }
    dispose() { this.g.removeFromParent(); this.bill.dispose(); this.dust.dispose(); this.under.dispose(); }
}

/** Where the booster is while it comes home, for the ship's own body: b = path.js › booster(t) → { x, y, z, rx, rz, down } */
export function landing(t, b, tipped, o = {}) {
    const k = b.k, sway = b.tilt; o.x = PAD.x + (CROSS.x - PAD.x) * k; o.z = PAD.z + (CROSS.z - PAD.z) * k; o.y = b.y; o.rx = sway * 0.7; o.rz = sway; o.squat = t > T.down ? Math.exp(-(t - T.down) * 3.2) * Math.sin((t - T.down) * 13) * 0.16 : 0;
    const f = tipped ? tip(t - T.down) : 0; o.fall = f; if (f > 0) { const a = f * (Math.PI / 2 - 0.02), p = 4.5; o.x = CROSS.x + p - Math.cos(a) * p; o.y = Math.sin(a) * p; o.rx = 0; o.rz = -a; } return o;
}
export const REACH = Math.hypot(SITE.d0, PAD.z), HIGH = SHIP.top;
