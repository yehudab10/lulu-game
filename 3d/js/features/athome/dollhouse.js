// features/athome/dollhouse.js — THE HOUSE, CUT OPEN, round the round room (chapter 7: 7.2 rollroom.js, 7.7 clearatable.js): over it the roof with its water tank, a strip of night and two pigeons; under it somebody's apartment, dark, with one ceiling lamp and one framed picture. Flat and cheap: five draws, none of them lit.
//     const D = dollhouse({ wide, half, back, front, high })      D.obj: goes into the room's own group (the whole house leans) · D.update(dt, tilt): how far it leans, radians · D.lands(): one more time against a wall, and the picture hangs a little more crooked · D.stays: how many of those there have been · D.dispose()
// Everything here comes a moment after the floor: nobody in this house has anything to do with it.
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
/** outside: the dark round the house, the sky over it · seconds the pigeons are behind, meters they slide · how crooked the picture hangs after the first, the second, the third roll */
export const AIR = "#101a33", LAG = 0.38, SLIDE = 0.62, CROOKED = [0.02, 0.09, 0.18, 0.30, 0.36, 0.41], LEANS7 = 0.062;
const PI = Math.PI, LOW = -2.98, SLAB = 0.24, DEEP = 1.75, cl = (x, a, b) => Math.min(b, Math.max(a, x));
export function dollhouse({ wide = false, half, back, front, high = 3.05 }) {
    const mine = [], own = q => { mine.push(q); return q; }, obj = new THREE.Group(), [x0, x1] = half, W = x1 - x0, X = (x0 + x1) / 2, flat = own(new THREE.MeshBasicMaterial({ vertexColors: true })); obj.name = "DollHouse";
    const put = (b, n, to = obj) => { const m = b.done(n); own(m.geometry); m.material = flat; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; to.add(m); return m; };
    // ── what never moves in the house: the walls cut through, the roof, the tank, the apartment below
    { const b = new Bag(), zb = back - 0.10, brick = "#4a2c2a", roof = high + SLAB;
        for (const [x, s] of [[x0, -1], [x1, 1]]) b.box(0.30, high + 0.30 - LOW, 0.05, "#5a3530", x + s * 0.21, (high + LOW) / 2, zb).box(0.30, -LOW + 0.2, 0.05, "#6a3e36", x + s * 0.21, LOW / 2 - 0.1, front + 0.02);
        b.box(W + 0.72, SLAB, 0.06, "#6a3e36", X, -SLAB / 2 - 0.02, front + 0.05).box(W + 0.72, 0.30, 0.06, "#6a3e36", X, LOW - 0.15, front + 0.05);
        // the roof: tar, a parapet, a little hut with a door, the tank on its legs, an aerial
        b.box(W + 0.72, SLAB, 0.06, brick, X, high + SLAB / 2, back - 0.02).box(W + 0.72, 0.03, 3.2, "#2a2632", X, roof, back - 1.65).box(W + 0.78, 0.16, 0.14, "#7a4a40", X, roof + 0.08, back - 0.06).box(W + 0.78, 0.045, 0.20, "#8f6a5c", X, roof + 0.18, back - 0.06).box(W + 0.72, 0.22, 0.10, brick, X, roof + 0.11, back - 3.2);
        const tx = x0 + W * 0.27, tz = back - 1.45; for (const i of [-1, 1]) for (const j of [-1, 1]) b.rod([tx + i * 0.40, roof, tz + j * 0.40], [tx + i * 0.32, roof + 0.36, tz + j * 0.32], 0.032, "#2f2730", 6); b.box(0.95, 0.06, 0.95, "#3a2f36", tx, roof + 0.38, tz).cyl(0.50, 0.53, 0.95, "#7a553f", tx, roof + 0.88, tz, 0, 0, 0, 18); for (const y of [0.80, 1.14, 1.48]) b.cyl(0.542 - 0.012 * y, 0.545 - 0.012 * y, 0.035, "#33272b", tx, roof + y - 0.26, tz, 0, 0, 0, 18); b.cyl(0.02, 0.60, 0.34, "#54404a", tx, roof + 1.52, tz, 0, 0, 0, 18);
        const hx = x0 + W * 0.80; b.box(0.95, 0.85, 0.9, "#5a3d3a", hx, roof + 0.42, back - 1.9).box(1.05, 0.06, 1.0, "#3a2f36", hx, roof + 0.88, back - 1.9).box(0.40, 0.66, 0.02, "#2f4a4a", hx - 0.1, roof + 0.34, back - 1.44).ball(0.035, 0.035, 0.02, "#ffd890", hx - 0.1, roof + 0.76, back - 1.43, 7); b.rod([X + 0.25, roof, back - 2.4], [X + 0.25, roof + 1.05, back - 2.4], 0.014, "#26202a", 5); for (const [y, l] of [[0.98, 0.42], [0.86, 0.32], [0.74, 0.22]]) b.rod([X + 0.25 - l / 2, roof + y, back - 2.4], [X + 0.25 + l / 2, roof + y, back - 2.4], 0.009, "#26202a", 4);
        // below: a floor, a wall, a sofa, a table with a glass on it, slippers
        const y0 = LOW, zw = front - DEEP, H = -SLAB - y0, yc = (y0 - SLAB) / 2; b.box(W, 0.02, 0.5, "#3a2f2c", X, -SLAB - 0.02, front - 0.24); b.add(new THREE.PlaneGeometry(W, H, 26, 14), "#8d8a7c", X, yc, zw).add(new THREE.PlaneGeometry(W, DEEP + 0.05, 26, 10).rotateX(-PI / 2), "#8a6248", X, y0, front - DEEP / 2 + 0.02).box(W, 0.10, 0.03, "#6d675c", X, y0 + 0.05, zw + 0.02);
        for (const [x, s] of [[x0, 1], [x1, -1]]) b.add(new THREE.PlaneGeometry(DEEP, H, 8, 12).rotateY(s * PI / 2), "#7d7a6d", x, yc, front - DEEP / 2);
        const sx = x1 - 1.15; b.box(1.45, 0.26, 0.60, "#4a6a74", sx, y0 + 0.30, zw + 0.42).box(1.45, 0.55, 0.18, "#547680", sx, y0 + 0.62, zw + 0.16); for (const s of [-1, 1]) b.box(0.18, 0.46, 0.66, "#547680", sx + s * 0.76, y0 + 0.34, zw + 0.42); b.box(0.42, 0.16, 0.36, "#b98a5a", sx - 0.45, y0 + 0.50, zw + 0.40, 0, 0.3, 0.1).cyl(0.26, 0.26, 0.03, "#7a5236", x0 + 0.85, y0 + 0.52, zw + 0.7, 0, 0, 0, 16).cyl(0.03, 0.05, 0.50, "#5a3c2a", x0 + 0.85, y0 + 0.26, zw + 0.7, 0, 0, 0, 8).cyl(0.035, 0.028, 0.10, "#b9c6c8", x0 + 0.92, y0 + 0.585, zw + 0.74, 0, 0, 0, 9); for (const s of [-1, 1]) b.ball(0.055, 0.03, 0.09, "#b0605a", sx - 0.55 + s * 0.08, y0 + 0.03, zw + 0.98, 8);
        const m = put(b, "House"), p = m.geometry.attributes.position, c = m.geometry.attributes.color, L = [X - 0.35, LOW + 1.50, front - 0.55];
        // (the one lamp down there, painted on: warm round it, dark in the corners)
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > -SLAB - 0.05 || p.getZ(i) > front + 0.01) continue; const d = Math.hypot(p.getX(i) - L[0], (y - L[1]) * 0.9, p.getZ(i) - L[2]), k = 0.10 + 1.15 / (1 + 0.55 * d * d); c.setXYZ(i, c.getX(i) * k * 1.05, c.getY(i) * k * 0.86, c.getZ(i) * k * 0.66); } c.needsUpdate = true; }
    // ── outside: it doesn't lean. Night, stars, the houses farther on
    const sky = new THREE.Group(); obj.add(sky); { const b = new Bag(), z = back - 9; let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; b.box(90, 60, 0.02, AIR, 0, 0, z - 3); for (let i = 0; i < 90; i++) { const s = 0.018 + 0.03 * r() ** 3; b.box(s, s, 0.01, i % 7 ? "#c9d4ee" : "#ffe2b0", (r() - 0.5) * 40, 1.5 + r() * 12, z - 2.9); }
        for (let i = 0; i < 26; i++) { const w = 1.1 + 1.4 * r(), top = 2.6 * r(), x = -22 + i * 1.75; b.box(w, 14, 0.4, i % 2 ? "#0a1226" : "#0c152c", x, top - 7, z + r()); for (let k = 0; k < 5; k++) if (r() < 0.45) b.box(0.10, 0.15, 0.02, r() < 0.5 ? "#d9a65a" : "#b98a4c", x + (r() - 0.5) * (w - 0.3), top - 0.4 - 1.6 * r(), z + 1.25); }
        put(b, "Outside", sky).renderOrder = -1; } sky.matrixAutoUpdate = false;
    // ── what hangs down there, and who's up there
    const lamp = put(new Bag().rod([0, 0, 0], [0, -0.98, 0], 0.012, "#d8c8a0", 4).cyl(0.08, 0.27, 0.19, "#e8b060", 0, -1.06, 0, 0, 0, 0, 16).ball(0.085, 0.085, 0.085, "#fff0c0", 0, -1.16, 0, 9), "LampBelow"); lamp.position.set(X - 0.35, -SLAB - 0.04, front - 0.55);
    const pic = put(new Bag().box(0.56, 0.44, 0.03, "#a9823e", 0, -0.24, 0).box(0.47, 0.35, 0.034, "#8fb0b8", 0, -0.24, 0.002).box(0.47, 0.13, 0.036, "#6f8f5a", 0, -0.35, 0.003).ball(0.045, 0.045, 0.01, "#f0c060", 0.12, -0.14, 0.02, 9), "PictureBelow"); pic.scale.setScalar(1.15); pic.position.set(X - 1.62, LOW + 1.12, front - DEEP + 0.03);
    const doves = (() => { const b = new Bag(); for (const [x, s, c] of [[-0.16, 1, "#8f98a8"], [0.17, -1, "#a7a0a0"]]) { b.ball(0.095, 0.075, 0.065, c, x, 0.115, 0, 10).ball(0.045, 0.045, 0.042, "#6d7788", x + s * 0.085, 0.205, 0, 9).ball(0.050, 0.030, 0.045, "#5f8f86", x + s * 0.075, 0.165, 0, 8).box(0.11, 0.018, 0.05, "#5b6270", x - s * 0.12, 0.10, 0, 0, 0, s * -0.25).box(0.028, 0.012, 0.014, "#e0a050", x + s * 0.135, 0.200, 0); for (const j of [-1, 1]) b.ball(0.008, 0.008, 0.008, "#1a1414", x + s * 0.105, 0.215, j * 0.038, 5).rod([x + j * 0.02, 0, j * 0.02], [x + j * 0.02, 0.06, j * 0.02], 0.006, "#c97a5a", 4); } return put(b, "Pigeons"); })(), DX = X + (wide ? 0.6 : 0.35); doves.scale.setScalar(1.45); doves.position.set(DX, high + SLAB + 0.20, back - 0.05);
    let sw = 0, sv = 0, n = 0, hung = CROOKED[0], hv = 0, x = 0, xv = 0, t = 0; const past = [], m4 = new THREE.Matrix4();
    const D = { obj, get stays() { return n; }, lands() { n++; return D; },
        update(dt, tilt = 0) {
            dt = Math.min(dt, 0.05); t += dt; past.push([t, tilt]); while (past.length > 2 && past[1][0] < t - LAG) past.shift(); const a = tilt / LEANS7, late = cl(past[0][1] / LEANS7, -1, 1);
            // the lamp: its cord goes with the ceiling, it goes on swinging
            sv += (4.2 * a - 11 * sw - 0.45 * sv) * dt; sw = cl(sw + sv * dt, -0.62, 0.62); lamp.rotation.z = tilt + sw;
            { const to = CROOKED[Math.min(CROOKED.length - 1, Math.ceil(n / 2))]; hv += ((to - hung) * 90 - hv * 7) * dt; hung += hv * dt; pic.rotation.z = -hung; }
            // the pigeons: a moment later than everybody else, on stiff legs, and back to where they were
            xv += ((SLIDE * late - x) * 30 - xv * 9) * dt; x += xv * dt; doves.position.x = DX + x; doves.rotation.z = cl(xv * 0.10, -0.22, 0.22);
            const p = obj.parent; if (p) { p.updateMatrix(); sky.matrix.copy(m4.copy(p.matrix).invert()); sky.matrixWorldNeedsUpdate = true; } return D;
        }, dispose() { mine.forEach(q => q.dispose()); obj.removeFromParent(); } };
    return D;
}
