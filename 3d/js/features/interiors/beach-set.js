// interiors/beach-set.js — Shtrand-by-the-Sea, SET-DRESSED (ci/roomdress): the beach set (assets_interiors.py › build_beach:
// the boardwalk + its arch, the ice-cream stand, the lifeguard tower, a sandcastle, two umbrellas, the cabana) gets the
// crowd's leftovers that make a beach read as a summer beach: more umbrellas over towels, folding beach chairs, a cooler,
// pails + spades, shells and sand ripples, a buoy line out in the water, a NO SWIMMING-ish sign by the tower. Everything is
// placed only where it stands clear of every spot, ✋ and collider (CLEAR m), so nobody's walk or a use changes. Static.
//
// Room coordinates (three.js): the boardwalk + door at the front (z ≈ +7.6), the sea at the back (z < −6.6), x −16.5 … 16.5.
import * as THREE from "three";
import { dresser, text, rrect } from "./dress.js";

const CLEAR = 1.6;
const STRIPES = [["#E53935", "#FFFFFF"], ["#1E88E5", "#FFFFFF"], ["#FDD835", "#FB8C00"], ["#43A047", "#FFFFFF"], ["#8E24AA", "#F8BBD0"]];

export function dressBeach(rt) {
    const D = dresser(rt), low = D.low; D.hasClock();      // (no wall here: a clock two metres wide hung over the sand)
    const pts = [...Object.values(rt.spots || {}), ...(rt.hots || [])].filter(p => p && p.x != null && p.z != null);
    const clear = (x, z, r = CLEAR) => {
        if (pts.some(p => Math.hypot(p.x - x, p.z - z) < r)) return false;
        for (const c of rt.cols) if (x > c.x0 - r * 0.6 && x < c.x1 + r * 0.6 && z > c.z0 - r * 0.6 && z < c.z1 + r * 0.6) return false;
        return true;
    };

    // ── umbrellas over towels (striped canopies from 8 wedges), a beach chair or two beside them ──
    // (each canopy a piece of its own: it turns see-through when the lens is under it or behind it, the towel and the chair stay)
    const canopy = (x, z, a, b, n) => {
        D.cluster("umb" + n); D.cyl(0.03, 2.3, "#ECEFF1", x, 1.15, z, { seg: 6 });
        for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4; D.box(0.62, 0.04, 0.5, i % 2 ? a : b, x + Math.cos(ang) * 0.5, 2.18, z + Math.sin(ang) * 0.5, { ry: -ang, rz: 0.32, rx: 0 }); }
        D.sph(0.07, a, x, 2.32, z);
    };
    const umb = (x, z, k) => {
        const [a, b] = STRIPES[k % STRIPES.length];
        canopy(x, z, a, b, k); D.cluster("under" + k);
        D.box(0.8, 0.012, 1.7, b === "#FFFFFF" ? a : b, x + 0.55, 0.012, z + 0.3, { ry: 0.25 });
        if (!low || x === 13.5) {           // a folding chair: a slanted back + a seat, wooden arms (on any phone where somebody sits in it: beach.js › zaidy)
            const cx = x - 0.75, cz = z - 0.1;      // (they all sat with their backs to the sea)
            D.box(0.52, 0.04, 0.5, a, cx, 0.32, cz); D.box(0.52, 0.62, 0.04, a, cx, 0.6, cz + 0.3, { rx: 0.45 });
            for (const s of [-1, 1]) { D.box(0.03, 0.03, 0.6, "#8D6E63", cx + s * 0.27, 0.45, cz); D.box(0.03, 0.34, 0.03, "#B0BEC5", cx + s * 0.25, 0.16, cz - 0.2); D.box(0.03, 0.5, 0.03, "#B0BEC5", cx + s * 0.25, 0.25, cz + 0.25, { rx: -0.4 }); }
        }
        D.col(x - 0.12, x + 0.12, z - 0.12, z + 0.12);
    };
    // (the set's own three were part of meshes as long as the beach, which can't fade: under one of them half the picture was its cloth)
    const OWN = [[-1.5, -1.8, "#FF5252"], [9.6, 1.2, "#FFB300"], [-14.8, 2.5, "#40C4FF"]];
    fold(rt, /^Bch(Umb|StripeWhite|Pole)/, (m, V) => { const o = V.y > 0.05 && OWN.find(q => Math.hypot(V.x - q[0], V.z - q[1]) < 1.55); if (!o) return false; V.set(o[0], -0.2, o[1]); return true; });
    OWN.forEach(([x, z, c], i) => canopy(x, z, c, "#FFFFFF", "Own" + i));
    let k = 0;
    for (const [x, z] of [[-12.5, -2.5], [-8.5, -4.2], [-5.0, 1.5], [5.5, -4.5], [13.5, -3.0], [-14.0, 2.5], [14.0, 3.0], [-10.5, 4.2], [7.0, 3.6]]) {
        if (k >= (low ? 4 : 7)) break;
        if (clear(x, z, 2.2)) umb(x, z, k++);
    }

    // ── a cooler, pails + spades, a frisbee: the small things on the sand ──
    if (!low) {
        D.cluster("smalls");
        const smalls = [[-6.5, -1.8], [3.8, 2.2], [-11.2, 0.6], [10.0, 1.2], [-3.2, -4.6], [12.0, -0.6]];
        let n = 0;
        for (const [x, z] of smalls) {
            if (!clear(x, z, 1.2)) continue;
            const kind = n++ % 3;
            if (kind === 0) { D.block(0.55, 0.34, 0.36, "#1E88E5", x, 0, z); D.block(0.57, 0.06, 0.38, "#FFFFFF", x, 0.34, z); D.box(0.36, 0.03, 0.03, "#ECEFF1", x, 0.44, z); }
            else if (kind === 1) { D.cyl(0.13, 0.2, "#E53935", x, 0.1, z, { seg: 10, r2: 0.16 }); D.box(0.04, 0.03, 0.36, "#FDD835", x + 0.25, 0.02, z, { ry: 0.6 }); D.box(0.1, 0.02, 0.12, "#FDD835", x + 0.36, 0.02, z + 0.14, { ry: 0.6 }); }
            else D.cyl(0.13, 0.02, "#FF7043", x, 0.012, z, { seg: 14 });
            D.col(x - 0.3, x + 0.3, z - 0.25, z + 0.25);
        }
        // shells scattered along the wet line
        D.cluster("shells", { cast: false });
        for (let i = 0; i < 18; i++) { const x = -15 + i * 1.75 + ((i * 37) % 7) * 0.12, z = -5.6 + ((i * 53) % 9) * 0.12;
            D.sph(0.06, i % 3 ? "#FFE0B2" : "#F8BBD0", x, 0.02, z, { sx: 1.2, sy: 0.4 }); }
    }

    // ── a buoy line out in the water (+ a float rope) ──
    D.cluster("buoys", { wall: true, cast: false });
    for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; D.sph(0.22, i % 2 ? "#FF5722" : "#FFFFFF", x, 0.1, -15, { sy: 0.8 }); }
    D.box(28, 0.03, 0.03, "#FFFFFF", 0, 0.08, -15);

    // ── sand ripples under the open middle (paint only) + a sign by the lifeguard tower ──
    const ripple = D.paint("ripples", 512, 512, (g, w, h) => {
        g.strokeStyle = "rgba(160,120,70,0.22)"; g.lineWidth = 6; g.lineCap = "round";
        for (let y = 20; y < h; y += 46) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 40 + y) * 8); g.stroke(); }
        g.globalCompositeOperation = "destination-in"; const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
    });
    for (const [x, z] of [[-9, -1], [8, -1.5], [-2, 3.5]]) D.decal(ripple, 5, 5, x, 0.015, z, { rx: -Math.PI / 2 });
    const sign = D.paint("swimSign", 360, 240, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 16); g.fill(); g.strokeStyle = "#C62828"; g.lineWidth = 12; rrect(g, 6, 6, w - 12, h - 12, 12); g.stroke();
        text(g, "SWIM BETWEEN", w / 2, h * 0.28, 40, "#C62828", { maxW: w * 0.86 }); text(g, "THE FLAGS", w / 2, h * 0.5, 40, "#C62828", { maxW: w * 0.86 });
        text(g, "(there are no flags)", w / 2, h * 0.76, 24, "#455A64");
    });
    const tower = rt.spots && rt.spots.lifeguardTalk;
    const sx = tower ? tower.x - 2.4 : 6, sz = tower ? tower.z + 0.6 : -2;
    if (clear(sx, sz, 1.0)) {
        D.cluster("sign"); D.cyl(0.04, 1.6, "#8D6E63", sx, 0.8, sz, { seg: 6 });
        D.decal(sign, 0.9, 0.6, sx, 1.75, sz + 0.05); D.col(sx - 0.1, sx + 0.1, sz - 0.1, sz + 0.1);
    }
    hut(rt, D); inland(D, low);
    const F = D.finish();
    rt.set.scene.traverse(o => { if (/^Dress_umb/.test(o.name)) { o.userData.fadeOk = true; o.userData.wallLike = false; } });      // (tall as a wall, but nothing the lens has to stop at)
    return F;
}

/** Move corners of the set's merged meshes: at(material name, V in the room) changes V → true, or leaves it → false. (On copies: the model stays.) */
function fold(rt, mats, at) {
    const V = new THREE.Vector3(); rt.root.updateMatrixWorld(true);
    rt.root.traverse(o => {
        const m = o.isMesh && !Array.isArray(o.material) && o.material; if (!m || !mats.test(m.name || "")) return;
        const g = o.geometry, p = g.attributes.position, inv = o.matrixWorld.clone().invert(); let n = null;
        for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (!at(m.name, V)) continue; if (!n) n = p.clone(); V.applyMatrix4(inv); n.setXYZ(i, V.x, V.y, V.z); }
        if (n) { const q = rt.own(g.clone()); q.setAttribute("position", n); q.computeBoundingSphere(); q.computeBoundingBox(); o.geometry = q; }
    });
}
/** The lifeguard's lookout. The set's was a closed red box: he stood walled in, with his hair coming out of the roof. The roof goes up, the
 *  box comes off, and there are a rail to lean on, four posts and a view. */
function hut(rt, D) {
    const X = 5.2, Z = -1.75, F = 2.31;
    // (the roof up · the box, its window and the sill folded into the floor)
    fold(rt, /^Bch(Red|Tower)|^Glass/, (m, V) => { if (Math.abs(V.x - X) > 1.1 || Math.abs(V.z - Z) > 1.1 || V.y < 2.36) return false; if (/Tower/.test(m) && V.y > 3.4) V.y += 0.98; else V.set(X, 2.2, Z); return true; });
    D.cluster("hut");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) D.box(0.09, 2.2, 0.09, "#FFFFFF", X + sx * 0.78, F + 1.1, Z + sz * 0.66);
    for (const [w, d, x, z] of [[1.6, 0.05, 0, 0.68], [0.05, 1.36, -0.79, 0], [0.05, 1.36, 0.79, 0]]) { D.box(w, 0.62, d, "#E53935", X + x, F + 0.36, Z + z); D.box(w + 0.05, 0.06, d + 0.05, "#FFFFFF", X + x, F + 0.7, Z + z); }
    D.box(1.62, 0.06, 0.08, "#FFFFFF", X, F + 0.7, Z - 0.68); D.box(1.6, 0.05, 0.04, "#E53935", X, F + 0.38, Z - 0.68);      // (open to the sea, but for a rail)
    D.box(1.96, 0.16, 1.76, "#E53935", X, 4.68, Z); D.cyl(0.02, 1.1, "#ECEFF1", X + 0.8, 5.2, Z + 0.7, { seg: 5 }); D.box(0.62, 0.36, 0.02, "#FDD835", X + 0.5, 5.5, Z + 0.7); D.box(0.62, 0.18, 0.024, "#E53935", X + 0.5, 5.59, Z + 0.7);
    const name = D.paint("guard", 384, 96, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); text(g, "LIFEGUARD", w / 2, h * 0.38, 46, "#C62828", { maxW: w * 0.9 }); text(g, "(mostly he points)", w / 2, h * 0.78, 24, "#455A64", { maxW: w * 0.9 }); });
    D.decal(name, 1.5, 0.4, X, F + 0.35, Z + 0.712);
}
/** Behind the boardwalk: dunes with grass and a path, then the beach houses and three stands. There was nothing there but sky. */
const FRONTS = [["#F8BBD0", "#AD1457"], ["#B3E5FC", "#0277BD"], ["#FFF3C4", "#EF6C00"], ["#C8E6C9", "#2E7D32"], ["#E1D5F5", "#5E35B1"], ["#FFE0CC", "#BF360C"], ["#D7F3EE", "#00695C"]];
const STANDS = { 2: ["KNISHES", "hot. HOT. told you."], 5: ["TAFFY", "pulls fillings since 1931"], 8: ["SUNGLASSES", "2 for $5 · 1 for $6"] };
function inland(D, low) {
    D.cluster("inland", { wall: true, cast: false, ray: false });
    for (let i = 0; i < 15; i++) { const x = -42 + i * 6 + ((i * 37) % 5) * 0.6, z = 12.2 + ((i * 53) % 4) * 0.9, w = 2.6 + (i * 29 % 3) * 0.6; D.sph(1, i % 2 ? "#EBCB86" : "#E3C27C", x, -0.12, z, { sx: w, sy: 0.55, sz: 1.5 });
        if (!low || i % 2) for (let g = 0; g < 7; g++) D.box(0.03, 0.62, 0.05, g % 2 ? "#8DB255" : "#A9C46C", x - 1.1 + g * 0.36, 0.55, z + ((g * 7) % 3 - 1) * 0.3, { rz: (g % 3 - 1) * 0.28, rx: (g % 2) * 0.2 }); }
    D.box(130, 0.04, 7, "#8C8F94", 0, 0, 17.6); for (let i = 0; i < 16; i++) D.box(2.4, 0.05, 0.14, "#F2E6B8", -45 + i * 6, 0.005, 17.6);      // (Ocean Avenue)
    const win = D.paint("bwin", 128, 128, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); const G = g.createLinearGradient(0, 0, w, h); G.addColorStop(0, "#9FD0E8"); G.addColorStop(1, "#5C8FAE"); g.fillStyle = G; g.fillRect(10, 10, 48, 50); g.fillRect(70, 10, 48, 50); g.fillRect(10, 68, 48, 50); g.fillRect(70, 68, 48, 50); });
    for (let i = 0; i < 11; i++) {
        const x = -45 + i * 9, z = 25, [c, t] = FRONTS[i % FRONTS.length], S = STANDS[i], h = S ? 3.4 : 5.2 + (i * 31 % 3) * 0.5, w = 7.4, zf = z - 3;
        D.block(w, h, 6, c, x, 0, z); D.block(w + 0.1, 0.5, 6.1, "#D8CFC0", x, 0, z);
        if (S) {
            D.box(w + 0.6, 0.3, 6.6, t, x, h + 0.1, z); D.box(5.4, 1.5, 0.1, "#3E2723", x, 1.75, zf - 0.02); D.box(5.8, 0.14, 0.7, "#FFFFFF", x, 1.0, zf - 0.3);
            for (let k = 0; k < 8; k++) D.box(0.74, 0.08, 1.5, k % 2 ? t : "#FFFFFF", x - 2.6 + k * 0.743, 2.75, zf - 0.6, { rx: -0.3 });
            D.box(5.6, 1.3, 0.14, "#FFF8E1", x, h + 0.9, zf + 0.2);
            D.decal(D.paint("st" + i, 512, 120, (g, W, H) => { g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, W, H); text(g, S[0], W / 2, H * 0.4, 62, t, { maxW: W * 0.9 }); text(g, S[1], W / 2, H * 0.82, 26, "#6D4C41", { maxW: W * 0.92 }); }), 5.4, 1.2, x, h + 0.9, zf + 0.12, { ry: Math.PI });
        } else {
            for (const s of [-1, 1]) D.box(4.7, 0.22, 6.8, t, x + s * 1.95, h + 1.1, z, { rz: -s * 0.55 });      // the roof, its gable, the porch with its rail and posts
            for (let k = 0; k < 5; k++) D.box(w - 0.2 - k * 1.5, 0.48, 5.9, c, x, h + 0.2 + k * 0.45, z);
            D.box(w, 0.16, 2, "#FFFFFF", x, 0.5, zf - 1); D.box(w + 0.3, 0.16, 2.3, t, x, 2.95, zf - 1.05); for (const k of [-1, -0.33, 0.33, 1]) D.box(0.14, 2.4, 0.14, "#FFFFFF", x + k * (w / 2 - 0.15), 1.7, zf - 1.95);
            D.box(w * 0.36, 0.08, 0.08, "#FFFFFF", x - w * 0.31, 1.3, zf - 1.95); D.box(w * 0.36, 0.08, 0.08, "#FFFFFF", x + w * 0.31, 1.3, zf - 1.95); D.box(1.5, 0.25, 0.9, "#D8CFC0", x, 0.12, zf - 2.4);
            D.box(1.1, 2.1, 0.08, t, x, 1.6, zf - 0.03);
            for (const [wx, wy] of [[-2.3, 1.75], [2.3, 1.75], [-1.7, h - 0.9], [1.7, h - 0.9]]) D.decal(win, 1.3, 1.3, x + wx, wy, zf - 0.03, { ry: Math.PI });
        }
    }
}
