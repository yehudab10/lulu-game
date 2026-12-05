// interiors/beach-set.js — Shtrand-by-the-Sea, SET-DRESSED (ci/roomdress): the beach set (assets_interiors.py › build_beach:
// the boardwalk + its arch, the ice-cream stand, the lifeguard tower, a sandcastle, two umbrellas, the cabana) gets the
// crowd's leftovers that make a beach read as a summer beach: more umbrellas over towels, folding beach chairs, a cooler,
// pails + spades, shells and sand ripples, a buoy line out in the water, a NO SWIMMING-ish sign by the tower. Everything is
// placed only where it stands clear of every spot, ✋ and collider (CLEAR m), so nobody's walk or a use changes. Static.
//
// Room coordinates (three.js): the boardwalk + door at the front (z ≈ +7.6), the sea at the back (z < −6.6), x −16.5 … 16.5.
import { dresser, text, rrect } from "./dress.js";

const CLEAR = 1.6;
const STRIPES = [["#E53935", "#FFFFFF"], ["#1E88E5", "#FFFFFF"], ["#FDD835", "#FB8C00"], ["#43A047", "#FFFFFF"], ["#8E24AA", "#F8BBD0"]];

export function dressBeach(rt) {
    const D = dresser(rt), low = D.low;
    const pts = [...Object.values(rt.spots || {}), ...(rt.hots || [])].filter(p => p && p.x != null && p.z != null);
    const clear = (x, z, r = CLEAR) => {
        if (pts.some(p => Math.hypot(p.x - x, p.z - z) < r)) return false;
        for (const c of rt.cols) if (x > c.x0 - r * 0.6 && x < c.x1 + r * 0.6 && z > c.z0 - r * 0.6 && z < c.z1 + r * 0.6) return false;
        return true;
    };

    // ── umbrellas over towels (striped canopies from 8 wedges), a beach chair or two beside them ──
    const umb = (x, z, k) => {
        D.cluster("umb" + k);
        const [a, b] = STRIPES[k % STRIPES.length];
        D.cyl(0.03, 2.3, "#ECEFF1", x, 1.15, z, { seg: 6 });
        for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4; D.box(0.62, 0.04, 0.5, i % 2 ? a : b, x + Math.cos(ang) * 0.5, 2.18, z + Math.sin(ang) * 0.5, { ry: -ang, rz: 0.32 * Math.cos(0), rx: 0 }); }
        D.sph(0.07, a, x, 2.32, z);
        D.box(0.8, 0.012, 1.7, b === "#FFFFFF" ? a : b, x + 0.55, 0.012, z + 0.3, { ry: 0.25 });
        if (!low) {           // a folding chair: a slanted back + a seat, wooden arms
            const cx = x - 0.75, cz = z + 0.2;
            D.box(0.52, 0.04, 0.5, a, cx, 0.32, cz); D.box(0.52, 0.62, 0.04, a, cx, 0.6, cz - 0.3, { rx: -0.45 });
            for (const s of [-1, 1]) { D.box(0.03, 0.03, 0.6, "#8D6E63", cx + s * 0.27, 0.45, cz); D.box(0.03, 0.34, 0.03, "#B0BEC5", cx + s * 0.25, 0.16, cz + 0.2); D.box(0.03, 0.5, 0.03, "#B0BEC5", cx + s * 0.25, 0.25, cz - 0.25, { rx: 0.4 }); }
        }
        D.col(x - 0.12, x + 0.12, z - 0.12, z + 0.12);
    };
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
    return D.finish();
}
