// features/athome/sundown.js — WHAT THE LAMP DOES WITH THE LIGHT (chapter 6, 6.6 SEVEN O'CLOCK, docs/next/home/yourturn.md): shadows one can pull longer and shorter, the sun behind the roofs, and pigeons that go to bed and get up again. The same number for the table and for the street; seven.js holds the string.
//     shadows(list, { y, color, own })    list: [x, z, [shape …]], shape: ["box", u0, u1, v0, v1] | ["ball", u, v, r]: what it looks like from the front, u across, v how high. ONE mesh, one draw; .cast(sx, sz, long, dark, most): the light stands over sx, sz; everything throws a shadow `long` times its height, away from there, at most `most` long
//     sundown(V, { wide, low, places })    outside: .sets(p): 0 the sun's up … 1 it's seven … 1.35 it's gone · .update(dt) · .birds · .dispose()          onTable(B, { wide, own }): .sets(p)
// Not real shadows: nothing out there has a light of its own (answers.js), and real ones would cost a second picture of everything.
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import * as P from "./boardplan.js";
import { HOUSES, DEEP } from "./answers.js";
const { sin, cos, PI } = Math, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** how long shadows are at p, in heights of what throws them; how dark (after the sun's gone there aren't any) */
export const long = p => p < 1 ? lerp(0.35, 4.2, ease(p * 0.5) * 2) : lerp(4.2, 7, cl((p - 1) / 0.35)), dark = p => (0.26 + 0.20 * cl(p)) * (1 - ease((p - 1.06) / 0.24));

export function shadows(list, { y = 0.03, step = 0.002, color = "#33204e", own = q => q } = {}) {
    const S = [], ix = []; let layer = 0; for (const [x, z, shapes, cap = 1] of list) for (const s of shapes) { const a = S.length, add = (u, v) => S.push([x, z, u, v, y - step * layer, cap]); if (s[0] === "box") { const [, u0, u1, v0, v1] = s; add(u0, v0); add(u1, v0); add(u1, v1); add(u0, v1); ix.push(a, a + 1, a + 2, a, a + 2, a + 3); } else { const [, u, v, r] = s, n = 14; for (let i = 0; i < n; i++) add(u + r * cos(i / n * 2 * PI), v + r * sin(i / n * 2 * PI)); for (let i = 1; i < n - 1; i++) ix.push(a, a + i, a + i + 1); } layer++; }
    // (each shape lies a hair lower than the one drawn before it: where two overlap, the second isn't drawn, and it doesn't get darker twice)
    const g = own(new THREE.BufferGeometry()), pos = new Float32Array(S.length * 3); g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix); const mat = own(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: true })), m = new THREE.Mesh(g, mat); m.name = "Shadows"; m.renderOrder = 1; m.frustumCulled = false;
    return { mesh: m, cast(sx, sz, k, a, most = 99, far = 99) { mat.opacity = a; m.visible = a > 0.01; if (!m.visible) return; for (let i = 0; i < S.length; i++) { const [x, z, u, v, h, cap] = S[i]; let dx = x - sx, dz = z - sz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let d = Math.min(v * k, most * cap); if (dz > 0) d = Math.min(d, (far - z) / dz); pos[i * 3] = x + dx * d + dz * u; pos[i * 3 + 1] = h; pos[i * 3 + 2] = z + dz * d - dx * u; } g.attributes.position.needsUpdate = true; } };
}
const tree = k => [["box", -0.13 * k, 0.13 * k, 0, 1.9 * k], ["ball", 0, 2.5 * k, 0.92 * k], ["ball", 0.5 * k, 3.1 * k, 0.65 * k], ["ball", -0.6 * k, 2.1 * k, 0.6 * k]];

/** the clock shop on the board since 5.10 (flypast.js: PARK) */
export const SHOP = { x: 0.12, z: 0.78 };
/** the light over the table: everything on the green has a shadow, and it points away from the lamp */
export function onTable(B, { wide = true } = {}) {
    const mine = [], own = q => { mine.push(q); return q; }, off = P.beside(wide), hang = P.ROOM[wide ? "wide" : "up"].lamp, H = wide ? P.HOUSE.wide : P.HOUSE.up, keep = ([x, z]) => z < 0.485 || z > 0.68 || Math.abs(x) >= 0.66, block = (w, h) => [["box", -w / 2, w / 2, 0, h]], roof = (w, h) => [["box", -w / 2, w / 2, 0, h], ["box", -w * 0.3, w * 0.3, h, h + 0.022]];
    const S = shadows([[H[0], H[1], block(P.HOUSE.w * 0.95, 0.26), 1.6], ...P.HOUSES.map(([x, z, w, , h]) => [x, z, roof(w, h)]), ...P.ROW.map(([x, z, w, , h]) => [x + off - P.CLOSES, z, roof(w, h)]), [SHOP.x, SHOP.z, block(0.10, 0.10)], ...P.TREES.filter(keep).map(([x, z]) => [x, z, [["box", -0.003, 0.003, 0, 0.03], ["ball", 0, 0.050, 0.021]]]), ...P.LAMPS.filter(keep).map(([x, z]) => [x, z, [["box", -0.0035, 0.0035, 0, 0.09], ["ball", 0, 0.098, 0.010]]]), [B.x || 0, P.RIBBON.z, [["box", -0.004, 0.004, 0, 0.12], ["box", -0.036, 0.036, 0.12, 0.18]]]], { y: 0.0125, step: 2e-5, color: "#4a3018", own }); B.obj.add(S.mesh);
    return { mesh: S.mesh, sets(p) { S.cast(hang[0], hang[2], 0.30 + 1.15 * long(Math.min(p, 1.2)) / 4.2 * 1.9, 0.16 + 0.24 * cl(p), 0.24); }, dispose() { S.mesh.removeFromParent(); mine.forEach(o => o.dispose()); } };
}

/** where the sun is (in the view's own meters; it stands behind the town), and from where its light comes along the ground (in the street's) */
const SUN = { up: { x: 1.9, y: [6.6, 3.15, 1.6], r: 0.62 }, wide: { x: 1.6, y: [6.3, 3.05, 1.6], r: 0.62 } }, FROM = { up: [3.2, -34], wide: [2.6, -34] };
export function sundown(V, { wide = true, low = false, places = null } = {}) {
    const mine = [], own = q => { mine.push(q); return q; }, st = V.st, Q = SUN[wide ? "wide" : "up"], F = FROM[wide ? "wide" : "up"], stop = places ? places.stop : [2, -15], bench = places ? places.bench : [4, -15];
    // the sun: a disc, and round it what one sees when one looks at it; the town stands in front
    const ring = (r0, r1, c, a) => { const g = new THREE.RingGeometry(r0, r1, 40, 3), p = g.attributes.position, q = new Float32Array(p.count * 3), k = new THREE.Color(c); for (let i = 0; i < p.count; i++) { const e = a * (1 - (Math.hypot(p.getX(i), p.getY(i)) - r0) / (r1 - r0)) ** 2; q[i * 3] = k.r * e; q[i * 3 + 1] = k.g * e; q[i * 3 + 2] = k.b * e; } g.setAttribute("color", new THREE.BufferAttribute(q, 3)); return own(g); };
    const sun = new THREE.Group(), disc = new THREE.Mesh(own(new THREE.CircleGeometry(Q.r, 40)), own(new THREE.MeshBasicMaterial({ color: "#fff2b8" }))), halo = new THREE.Mesh(ring(Q.r * 0.98, Q.r * 4.6, "#ffb648", 0.75), own(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); sun.name = "Sun"; sun.add(disc, halo); sun.position.set(Q.x, Q.y[0], -20.6); V.obj.add(sun); const tints = ["#fffbe0", "#ffd25a", "#ff8a3c"].map(c => new THREE.Color(c));
    const list = [...HOUSES.map(h => [h.x, DEEP.houses + 0.05, [["box", -h.w / 2 + 0.04, h.w / 2 - 0.04, 0, h.top]], 0.24]), ...[[-9.2, -11.4, 0.85], [-6.2, -10.7, 0.80], [6.4, -11.4, 0.85], [9.4, -10.7, 0.9], [-5.0, -5.1, 0.55], [-1.6, -5.1, 0.5], [2.0, -5.1, 0.5], [5.4, -5.1, 0.55]].map(([x, z, k]) => [x, z, tree(k)]), ...[-5.2, 2.4, 8.2].map(x => [x, -16.2, [["box", -0.07, 0.07, 0, 3.6], ["ball", 0, 3.65, 0.22]]]), [stop[0], stop[1], [["box", -0.09, 0.09, 0, 3.8], ["box", -0.72, 0.72, 3.8, 5.0]]], [bench[0], bench[1], [["box", -1.3, 1.3, 0.55, 1.15], ["box", 0.05, 0.62, 0, 1.7], ["ball", 0.34, 2.0, 0.34]]]];
    const S = shadows(list, { y: 0.10, step: 0.0008, own }); st.add(S.mesh);
    // ── pigeons: round and round over the roofs; when it gets low they come down, one after another, and pull their heads in. Up again: up again
    const n = low ? 14 : 22, b = new Bag().ball(0.13, 0.115, 0.24, "#8f93b4", 0, 0, 0, 8).ball(0.075, 0.075, 0.085, "#6f7aa0", 0, 0.10, 0.20, 7).box(0.12, 0.02, 0.20, "#b8bcd4", 0, 0.02, -0.28).box(0.025, 0.02, 0.05, "#f0b060", 0, 0.09, 0.29), w = new Bag().box(0.40, 0.012, 0.20, "#a8adca", 0.26, 0, 0, 0, 0, 0.45).box(0.40, 0.012, 0.20, "#a8adca", -0.26, 0, 0, 0, 0, -0.45), made = [b, w].map((q, i) => { const m = q.done(i ? "Wings" : "Pigeons"), I = own(new THREE.InstancedMesh(own(m.geometry), V.mat, n)); I.name = m.name; I.frustumCulled = false; st.add(I); return I; });
    const on = HOUSES.filter(h => Math.abs(h.x - 0.5) < 9), birds = Array.from({ length: n }, (_, i) => { const h = on[i * 7 % on.length], u = i * 0.618 % 1; return { x: h.x + (u - 0.5) * (h.w - 0.7), y: h.top + 0.13, z: DEEP.houses + 0.05, a: i * 2.4, r: 3.2 + 2.6 * (i * 0.382 % 1), up: 1.6 + 1.6 * (i * 0.271 % 1), late: i * 0.618 % 1, k: 0, v: 0, turn: (u - 0.5) * 1.6 }; }); let t = 0, p = 0, stir = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Vector3(), one = new THREE.Vector3(), tone = new THREE.Color();
    const U = { sun, S, birds, get down() { return birds.filter(o => o.k > 0.98).length; }, onStir: null,
        sets(k) { p = k; const y = k < 1 ? lerp(Q.y[0], Q.y[1], k) : lerp(Q.y[1], Q.y[2], (k - 1) / 0.35); sun.position.y = y; sun.visible = k < 1.34; tone.lerpColors(tints[0], tints[1], cl(k)); if (k > 1) tone.lerp(tints[2], cl((k - 1) / 0.3)); disc.material.color.copy(tone); halo.scale.setScalar(1 + 0.45 * cl(k)); halo.material.opacity = 1; S.cast(F[0], F[1], long(k), dark(k), 11, -0.2); return U; },
        update(dt) {
            t += dt; let moved = 0; birds.forEach((o, i) => {
                const to = p > 0.62 + 0.26 * o.late ? 1 : 0; if (to !== o.to) { if (o.to !== undefined) { o.wait = 0.9 * o.late; moved++; } o.to = to; } o.wait = Math.max(0, (o.wait || 0) - dt); if (!o.wait) o.k = cl(o.k + (to ? 0.62 : -0.85) * dt);
                const a = o.a + t * (0.75 + 0.1 * (i % 3)), k = ease(o.k), fx = 0.6 + cos(a) * o.r * 1.5, fz = DEEP.houses - 0.4 + sin(a) * 1.6, fy = 6.4 + o.up + 0.35 * sin(a * 2.3 + i), fly = 1 - k, sleepy = ease((p - 0.96) / 0.12) * k;
                c.set(lerp(fx, o.x, k), lerp(fy, o.y, k) + sin(k * PI) * 0.5 - 0.035 * sleepy, lerp(fz, o.z, k)); const dir = Math.atan2(-sin(a) * 1.5 * o.r, cos(a) * 1.6), yaw = k > 0.6 ? lerp(dir, o.turn, ease((k - 0.6) / 0.4)) : dir; q.setFromEuler(e.set(k > 0.3 && k < 1 ? -0.5 * sin(k * PI) : 0.25 * sleepy, yaw, 0.35 * fly * (k < 0.05 ? 1 : 0), "YXZ")); const s = 1.15; made[0].setMatrixAt(i, m4.compose(c, q, one.set(s * (1 + 0.12 * sleepy), s * (1 - 0.10 * sleepy), s * (1 - 0.18 * sleepy))));
                const beat = o.k < 1 ? sin(t * (o.k > 0.02 ? 30 : 16) + i) : 0, open = o.k < 1 ? 1 : 0.02; made[1].setMatrixAt(i, m4.compose(c, q, one.set(s * open, s * (beat || 0.02), s))); }); for (const I of made) I.instanceMatrix.needsUpdate = true; stir = moved; if (moved && U.onStir) U.onStir(stir, p); return U;
        },
        dispose() { sun.removeFromParent(); S.mesh.removeFromParent(); made.forEach(I => I.removeFromParent()); mine.forEach(o => o.dispose()); mine.length = 0; } };
    U.sets(0); U.update(1e-3); return U;
}
