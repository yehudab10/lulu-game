// features/broadway/dance.js — 💃 THE STEPS: a move is a pose at a beat (pure: b = beats since it began, i = her place in the line of n), so
// a whole chorus is in time by itself, on every screen, whenever anybody walks in. apply() lays one over a Person after its own update.
import * as THREE from "three";

const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
/** A hit on every beat: 0 … 1 fast in, eased out. */
const hit = b => { const f = b - Math.floor(b); return f < 0.22 ? ease(f / 0.22) : 1 - ease((f - 0.35) / 0.65) * 0.75; };
const step = (b, list) => { const n = Math.floor(b), f = ease((b - n) / 0.32), a = list[(((n - 1) % list.length) + list.length) % list.length], c = list[((n % list.length) + list.length) % list.length]; return a + (c - a) * f; };
/** x: an arm forward / up is negative (−1.57 level, −3.1 up); z: + = away from the body on both arms here; lx / rx legs forward negative; lz / rz legs out. */
export const MOVES = {
    sway(b, g) { const s = sin(b * PI / 2); g.sway = 0.13 * s; g.dx = 0.1 * s; g.hop = 0.03 * abs(sin(b * PI)); g.lz = cl(-s) * 0.1; g.rz = cl(s) * 0.1; g.ax = g.bx = -0.35 - 0.12 * sin(b * PI); g.az = g.bz = 0.16; g.turn = 0.12 * s; },
    bounce(b, g) { g.hop = 0.05 * abs(sin(b * PI)); g.ax = -0.5 - 0.35 * sin(b * PI); g.bx = -0.5 + 0.35 * sin(b * PI); g.az = g.bz = 0.12; g.lx = -0.22 * cl(sin(b * PI)); g.rx = -0.22 * cl(-sin(b * PI)); },
    step(b, g) { const k = step(b, [0, 1, 0, -1]), o = b % 2 < 1; g.dx = 0.42 * k; g.lz = 0.24 * cl(k) * (o ? 1 : 0.3); g.rz = 0.24 * cl(-k) * (o ? 1 : 0.3); g.hop = 0.045 * abs(sin(b * PI)); g.sway = -0.1 * k; g.ax = -0.9 * hit(b); g.bx = -0.9 * hit(b); g.az = 0.25 + 0.5 * cl(k); g.bz = 0.25 + 0.5 * cl(-k); },
    kick(b, g, i, n) { const q = ((b % 4) + 4) % 4, up = f => sin(cl(f / 0.95) * PI) ** 0.8; if (q >= 1 && q < 2) g.lx = -1.45 * up(q - 1); if (q >= 3) g.rx = -1.45 * up(q - 3); if (q < 1) g.lx = -0.35 * up(q); if (q >= 2 && q < 3) g.rx = -0.35 * up(q - 2); g.hop = 0.05 * abs(sin(b * PI)); g.lean = -0.07 * hit(b); const L = i < n - 1, R = i > 0; g.ax = L ? -0.12 : -0.2; g.az = L ? 1.42 : 2.3; g.bx = R ? -0.12 : -0.2; g.bz = R ? 1.42 : 2.3; },
    jazz(b, g, i) { const u = ease(b / 0.6), w = 0.13 * sin(b * PI * 8 + i); g.ax = g.bx = -0.35 * u; g.az = (1.95 + w) * u; g.bz = (1.95 - w) * u; g.lz = g.rz = 0.17 * u; g.lean = -0.08 * u; g.hop = 0.02 * abs(sin(b * PI)); },
    shiver(b, g, i) { const w = sin(b * PI * 9 + i * 2) * 0.05; g.ax = -1.25 + w; g.bx = -1.15 - w; g.az = -0.62; g.bz = -0.62; g.lean = 0.16; g.sway = w * 0.6; g.lz = g.rz = -0.05; g.dx = w * 0.25; g.turn = 0.1 * sin(b * PI / 2); g.hop = 0.012 * abs(sin(b * PI * 4)); },
    fan(b, g, i) { g.bx = -2.05; g.bz = -0.3 + 0.32 * sin(b * PI * 2); g.ax = -0.15; g.az = 0.35; g.lean = -0.13; g.sway = 0.08 * sin(b * PI / 2 + i); g.turn = -0.12; g.lz = g.rz = 0.09; },
    // (freezing on the left side, roasting on the right)
    half(b, g, i) { const q = ((b % 8) + 8) % 8, u = ease((q % 4) / 0.45) * (1 - ease(((q % 4) - 3.6) / 0.4)), k = sin(b * PI), w = sin(b * PI * 9 + i); if (q < 4) { g.ax = -1.35 * u + 0.06 * w; g.az = -0.7 * u; g.bx = -1.15 * u - 0.06 * w; g.bz = -0.55 * u; g.sway = 0.24 * u + 0.05 * k; g.turn = 0.55 * u; g.lean = 0.2 * u; g.dx = 0.16 * u + 0.025 * w; g.rx = -0.55 * cl(k) * u; g.lz = 0.12 * u; g.hop = 0.05 * abs(k); } else { g.bx = -2.1 * u; g.bz = (-0.2 + 0.5 * sin(b * PI * 2)) * u; g.ax = -0.3; g.az = (1.0 + 0.2 * k) * u; g.sway = -0.24 * u + 0.05 * k; g.turn = -0.55 * u; g.lean = -0.18 * u; g.dx = -0.16 * u; g.lx = -0.45 * cl(-k) * u; g.rz = 0.16 * u; g.hop = 0.04 * abs(k); } },
    tap(b, g, i) { const f = b * 2, s = sin(f * PI); g.lx = -0.5 * cl(s); g.rx = -0.5 * cl(-s); g.lz = 0.12 * cl(sin(b * PI)); g.rz = 0.12 * cl(-sin(b * PI)); g.hop = 0.03 * abs(s); g.ax = g.bx = 0.25; g.az = g.bz = 0.62 + 0.1 * s; g.turn = 0.16 * sin(b * PI / 2); },
    broadway(b, g, i) { g.ax = step(b, [-2.9, -0.2, -0.3, -1.4]); g.bx = step(b, [-2.9, -0.2, -0.3, -1.4]); g.az = step(b, [0.35, 1.5, 0.1, -0.25]); g.bz = step(b, [0.35, 1.5, 0.1, -0.25]); g.hop = 0.05 * hit(b); g.lz = 0.18 * (Math.floor(b) % 2 ? hit(b) : 0.3); g.rz = 0.18 * (Math.floor(b) % 2 ? 0.3 : hit(b)); g.lean = step(b, [-0.12, 0, 0.12, 0]); },
    march(b, g) { const s = sin(b * PI); g.lx = -0.75 * cl(s); g.rx = -0.75 * cl(-s); g.ax = 0.55 * s; g.bx = -0.55 * s; g.hop = 0.035 * abs(s); },
    conga(b, g, i) { const s = sin(b * PI); g.ax = g.bx = i ? -1.45 : -2.7 + 0.2 * s; g.az = g.bz = i ? 0.05 : 0.35; g.lx = -0.55 * cl(s); g.rx = -0.55 * cl(-s); g.sway = 0.13 * s; g.hop = 0.03 * abs(s); },
    point(b, g, i) { const u = ease(b / 0.3); g.bx = -1.52 * u; g.bz = -0.02; g.ax = 0.3 * u; g.az = 0.4 * u; g.lean = 0.16 * u; g.lx = -0.3 * u; g.rx = 0.25 * u; g.hop = 0.012 * abs(sin(b * PI)); },
    notme(b, g, i) { const u = ease(b / 0.22); g.ax = g.bx = -1.75 * u; g.az = g.bz = (0.42 + 0.06 * sin(b * PI * 2)) * u; g.lean = -0.2 * u; g.turn = 0.3 * sin(b * PI * 2) * u * cl(2.2 - b); g.rx = 0.25 * u; g.dz = 0.22 * u; },
    gasp(b, g, i) { const u = ease(b / 0.18); g.ax = -2.25 * u; g.bx = -2.25 * u; g.az = g.bz = -0.35 * u; g.lean = -0.24 * u; g.dz = 0.16 * u; g.hop = 0.1 * sin(cl(b / 0.6) * PI); },
    hands(b, g, i) { const u = ease(b / 1.5), w = 0.12 * sin(b * PI + i * 0.7); g.ax = g.bx = -2.75 * u; g.az = 0.3 + w; g.bz = 0.3 - w; g.sway = 0.1 * sin(b * PI / 2); g.hop = 0.02 * abs(sin(b * PI)); },
    steam(b, g, i) { const q = b * PI / 2 + i * 0.9; g.ax = -2.6 + 0.35 * sin(q); g.bx = -2.6 - 0.35 * sin(q); g.az = 0.25 + 0.25 * cos(q); g.bz = 0.25 - 0.25 * cos(q); g.sway = 0.16 * sin(q); g.turn = 0.25 * sin(q * 0.5); },
    wring(b, g) { const s = sin(b * PI * 2); g.ax = -1.2 + 0.18 * s; g.bx = -1.2 - 0.18 * s; g.az = g.bz = -0.35; g.lean = 0.1; g.sway = 0.06 * s; },
    grand(b, g, i) { const u = ease(b / 1.2); g.bx = -0.35 * u; g.bz = (1.75 + 0.1 * sin(b * PI / 2)) * u; g.ax = -1.15 * u; g.az = -0.5 * u; g.lean = -0.14 * u; g.turn = 0.08 * sin(b * PI / 2); g.rx = 0.2 * u; },
    spin(b, g) { const u = ease(b / 2); g.yaw = u * PI * 2; const o = sin(cl(b / 2) * PI); g.az = g.bz = 0.3 + 1.1 * o; g.hop = 0.12 * o; },
    ball(b, g, i, n) { const L = i % 2 ? -1 : 1, s = sin(b * PI / 2 + i); g.ax = g.bx = -1.3; g.az = g.bz = 0.15; g.sway = 0.1 * s; g.dx = 0.12 * s; g.turn = 0.3 * sin(b * PI / 4); g.hop = 0.03 * abs(sin(b * PI)); },
    still(b, g) { g.ax = g.bx = -0.04; g.az = g.bz = 0.05; },
    smile(b, g, i) { const u = ease(b / 0.4); g.ax = g.bx = -0.85 * u; g.az = g.bz = -0.42 * u; g.lean = -0.05 * u; g.turn = 0.02 * sin(b * PI * 3); },
    bow(b, g) { const u = sin(cl(b / 4) * PI); g.lean = 0.85 * u; g.ax = g.bx = -0.2 * u; g.az = g.bz = 0.2 * u; },
    sleep(b, g) { g.lean = 0.3 + 0.04 * sin(b * PI / 4); g.sway = 0.1 * sin(b * PI / 8); g.ax = g.bx = -0.5; g.az = g.bz = -0.25; },
    row(b, g, i) { const s = sin(b * PI / 2); g.ax = g.bx = -1.3 + 0.5 * s; g.az = g.bz = -0.1; g.lean = 0.15 * s; },
};
const _g = {}, _q = new THREE.Quaternion(), _e = new THREE.Euler(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
export function pose(name, b, i, n, flip) {
    const g = _g; g.ax = g.bx = g.az = g.bz = g.lx = g.rx = g.lz = g.rz = g.lean = g.sway = g.turn = g.hop = g.dx = g.dz = g.yaw = 0; (MOVES[name] || MOVES.still)(b, g, i, n);
    if (flip) { let t = g.ax; g.ax = g.bx; g.bx = t; t = g.az; g.az = g.bz; g.bz = t; t = g.lx; g.lx = g.rx; g.rx = t; t = g.lz; g.lz = g.rz; g.rz = t; g.sway *= -1; g.turn *= -1; g.dx *= -1; g.yaw *= -1; }
    return g;
}
const limb = (n, x, z, w) => { if (n) n.quaternion.slerp(_q.setFromEuler(_e.set(x, 0, z, "XYZ")).multiply(n.userData.base), w); };
/** Lay pose g over person p with weight w (after p.update). */
export function apply(p, g, w) {
    if (!(w > 0.001)) return; const L = p.limbs;
    limb(L.Leg_L, g.lx, g.lz, w); limb(L.Leg_R, g.rx, -g.rz, w); limb(L.Arm_L, g.ax, g.az, w); limb(L.Arm_R, g.bx, -g.bz, w);
    const B = L.Body, sh = L.Arm_R || L.Arm_L; if (!B) return;
    const hip = sh ? sh.userData.basePos.y * 0.6 : 0.78; _q2.setFromEuler(_e.set(g.lean * w, g.turn * w, g.sway * w, "YXZ"));
    B.quaternion.slerp(B.userData.base, w).premultiply(_q2); _v.set(0, hip - B.userData.basePos.y, 0); _v2.copy(_v).applyQuaternion(_q2); B.position.lerp(_v2.subVectors(_v.add(B.userData.basePos), _v2), w);
    for (const k of ["Arm_L", "Arm_R"]) { const n = L[k]; if (!n) continue; _v.copy(n.userData.basePos); _v.y -= hip; _v.applyQuaternion(_q2); _v.y += hip; n.position.lerp(_v, w); n.quaternion.premultiply(_q.identity().slerp(_q2, w)); }
}
