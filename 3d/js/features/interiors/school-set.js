// interiors/school-set.js — the school hallway, SET-DRESSED (ci/roomdress): the cheder hallway (assets_interiors.py ›
// build_school: the chalkboard, two windows, the clock, the principal's door, lockers, the bake sale, three little desks,
// the bags on hooks) gets what makes it read as a school at a glance: classic speckled hallway tiles with a few coloured
// ones, a hopscotch, a WELCOME BACK banner + pennant bunting, a STAR STUDENTS board, cubbies under the bags, a classroom
// door with a window, a trophy case, a NO RUNNING sign (the kids run anyway), a fire extinguisher, pools of light. Static,
// secular props only.
//
// Room coordinates (three.js): back wall z = −4, the open side z = +4, left wall x = −9, right wall x = +9 (the exit door at
// z = 1.6). Kids run across the room at z = 1.4 … 3.0 — nothing solid stands in that band.
import { dresser, text, rrect } from "./dress.js";

const KID = ["#EF5350", "#42A5F5", "#66BB6A", "#FFA726", "#AB47BC", "#26C6DA", "#FFEE58"];

export function* dressSchool(rt) {
    const D = dresser(rt), low = D.low;

    // ── the floor: speckled cream hallway tiles, a coloured one here and there ──
    D.floor(-9, 9, -4, 4, 2.0, (g, p) => {
        const n = 4, s = p / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            const k = (i * 7 + j * 13) % 16;
            g.fillStyle = k === 3 ? "#8EC5E8" : k === 9 ? "#F4D35E" : k === 14 ? "#9CCF7A" : (i + j) % 2 ? "#EDE3CC" : "#E4D8BC";
            g.fillRect(i * s, j * s, s, s);
            for (let q = 0; q < 26; q++) { g.fillStyle = q % 2 ? "rgba(90,80,60,0.22)" : "rgba(255,255,255,0.4)"; g.fillRect(i * s + (q * 37 + j * 11) % s, j * s + (q * 23 + i * 7) % s, 2 + q % 2, 2); }
            g.strokeStyle = "rgba(90,80,60,0.25)"; g.lineWidth = 2; g.strokeRect(i * s + 1, j * s + 1, s - 2, s - 2);
        }
    }, { rough: 0.45 });
    const hop = D.paint("hopscotch", 200, 512, (g, w, h) => {
        g.strokeStyle = "#FFFFFF"; g.lineWidth = 7; g.fillStyle = "#FFFFFF"; g.font = "800 38px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        const rows = [[1], [2], [3, 4], [5], [6, 7], [8]], bh = h / 6.4;
        rows.forEach((r, i) => { const y = h - (i + 1) * bh; const bw = r.length > 1 ? w / 2 - 6 : w / 2;
            r.forEach((n, k) => { const x = r.length > 1 ? 4 + k * (w / 2) : w / 4; g.strokeRect(x, y, bw, bh - 6); g.fillText(String(n), x + bw / 2, y + bh / 2); }); });
        g.beginPath(); g.arc(w / 2, bh * 0.35, bh * 0.32, Math.PI, 0); g.stroke();
    });
    D.decal(hop, 0.9, 2.3, 3.7, 0.014, 2.6, { rx: -Math.PI / 2, rz: Math.PI / 2 });

    // ── the back wall: a WELCOME BACK banner over the chalkboard + pennant bunting along the top ──
    const banner = D.paint("welcome", 900, 130, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 16); g.fill();
        const s = "WELCOME BACK, STARS!", fs = h * 0.6; g.font = `800 ${fs}px Fredoka, Arial, sans-serif`;
        let x = (w - g.measureText(s).width) / 2; g.textBaseline = "middle";
        [...s].forEach((ch, i) => { g.fillStyle = KID[i % KID.length]; g.fillText(ch, x, h / 2 + 3 + (i % 2 ? -4 : 4)); x += g.measureText(ch).width; });
    });
    D.decal(banner, 4.0, 0.58, -5.2, 3.3, -3.97);
    const pennants = D.paint("bunting", 1024, 90, (g, w, h) => {
        g.strokeStyle = "#6D4C41"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); for (let x = 0; x <= w; x += 8) g.lineTo(x, 6 + Math.sin(x / w * Math.PI * 3) * 4); g.stroke();
        for (let i = 0; i < 24; i++) { const x = i * (w / 24); g.fillStyle = KID[i % KID.length]; g.beginPath(); g.moveTo(x + 4, 8); g.lineTo(x + w / 24 - 4, 8); g.lineTo(x + w / 48, h - 4); g.fill(); }
    });
    D.decal(pennants, 6.4, 0.42, 1.0, 3.6, -3.975);
    D.decal(pennants, 6.0, 0.42, -8.97, 3.45, 0.0, { ry: Math.PI / 2 });

    // ── the left wall: STAR STUDENTS over the bags, cubbies under them, a classroom door with a window ──
    const stars = D.paint("starStudents", 520, 300, (g, w, h) => {
        g.fillStyle = "#1E88E5"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#FFF59D"; g.fillRect(12, 12, w - 24, h - 24);
        text(g, "STAR STUDENTS", w / 2, 42, 40, "#1E3A8A", { maxW: w * 0.9 });
        for (let i = 0; i < 6; i++) { const cx = 70 + (i % 3) * 190, cy = 130 + Math.floor(i / 3) * 100;
            g.fillStyle = "#FFFFFF"; g.fillRect(cx - 34, cy - 40, 68, 72);
            g.fillStyle = KID[i]; g.beginPath(); g.arc(cx, cy - 6, 22, 0, 7); g.fill();
            g.fillStyle = "#FFE0B2"; g.beginPath(); g.arc(cx, cy - 2, 14, 0, 7); g.fill();
            g.fillStyle = "#263238"; g.beginPath(); g.arc(cx - 5, cy - 4, 2.4, 0, 7); g.arc(cx + 5, cy - 4, 2.4, 0, 7); g.fill();
            g.fillStyle = "#FFC107"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 14; g.lineTo(cx + 30 + Math.cos(a) * r, cy - 36 + Math.sin(a) * r); } g.fill(); }
    });
    D.decal(stars, 2.2, 1.27, -8.97, 2.55, 0.45, { ry: Math.PI / 2 });
    D.cluster("cubbies");
    D.block(0.4, 0.82, 2.3, "#C98B52", -8.78, 0, 0.0);
    for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) D.box(0.02, 0.32, 0.5, "#8D5A33", -8.57, 0.22 + r * 0.38, -0.86 + i * 0.57);
    if (!low) for (let i = 0; i < 4; i++) D.box(0.16, 0.18, 0.3, KID[(i + 2) % KID.length], -8.62, 0.24 + (i % 2) * 0.38, -0.86 + i * 0.57);
    D.col(-9, -8.55, -1.2, 1.2);
    const classDoor = D.paint("classDoor", 256, 560, (g, w, h) => {
        g.fillStyle = "#B07A4A"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#9A6A3E"; g.fillRect(w * 0.12, h * 0.6, w * 0.76, h * 0.32);
        g.fillStyle = "#CFE8F5"; g.fillRect(w * 0.25, h * 0.12, w * 0.5, h * 0.3);
        g.strokeStyle = "#7A4E2D"; g.lineWidth = 8; g.strokeRect(w * 0.25, h * 0.12, w * 0.5, h * 0.3);
        g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(w * 0.3, h * 0.38); g.lineTo(w * 0.48, h * 0.15); g.lineTo(w * 0.56, h * 0.15); g.lineTo(w * 0.38, h * 0.38); g.fill();
        g.fillStyle = "#FFFFFF"; rrect(g, w * 0.18, h * 0.46, w * 0.64, h * 0.1, 8); g.fill();
        text(g, "CLASS 2A", w / 2, h * 0.51, 30, "#1E3A8A", { maxW: w * 0.58 });
        g.fillStyle = "#FFD54F"; g.beginPath(); g.arc(w * 0.82, h * 0.62, 11, 0, 7); g.fill();
    });
    D.decal(classDoor, 1.0, 2.2, -8.96, 1.1, -2.45, { ry: Math.PI / 2 });
    D.cluster("walls", { wall: true });
    D.box(0.05, 2.32, 0.1, "#7A4E2D", -8.975, 1.16, -2.98); D.box(0.05, 2.32, 0.1, "#7A4E2D", -8.975, 1.16, -1.92); D.box(0.05, 0.1, 1.16, "#7A4E2D", -8.975, 2.27, -2.45);

    // ── the right wall: a trophy case, NO RUNNING, a fire extinguisher by the door ──
    D.cluster("trophies");
    { const x = 8.72, z0 = -2.6, z1 = -0.9, zc = (z0 + z1) / 2;
      D.block(0.5, 0.8, z1 - z0, "#7A4E2D", x, 0, zc);
      D.box(0.5, 0.06, z1 - z0 + 0.08, "#5D3A1E", x, 2.26, zc);
      D.box(0.46, 0.03, z1 - z0 - 0.06, "#EFE6D2", x, 1.42, zc);
      D.glass(0.02, 1.4, z1 - z0, x - 0.25, 1.55, zc);
      for (const z of [z0, z1]) D.box(0.5, 1.48, 0.05, "#5D3A1E", x, 1.54, z);
      if (!low) for (let i = 0; i < 4; i++) { const z = z0 + 0.25 + i * 0.4, y = i % 2 ? 1.44 : 0.82;
          D.cyl(0.08, 0.04, "#8D6E63", x, y + 0.02, z, { seg: 8 }); D.cyl(0.03, 0.14, "#D4AF37", x, y + 0.11, z, { seg: 6 }); D.cyl(0.08, 0.12, "#D4AF37", x, y + 0.24, z, { seg: 10, r2: 0.11 }); }
      D.col(x - 0.28, 9, z0 - 0.05, z1 + 0.05); }
    const run = D.paint("noRunning", 280, 200, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 14); g.fill();
        g.strokeStyle = "#E53935"; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, h * 0.42, 54, 0, 7); g.stroke();
        g.strokeStyle = "#263238"; g.lineWidth = 9; g.lineCap = "round";
        g.beginPath(); g.arc(w / 2 + 6, h * 0.24, 9, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(w / 2 + 4, h * 0.3); g.lineTo(w / 2 - 6, h * 0.48); g.lineTo(w / 2 + 14, h * 0.6); g.moveTo(w / 2 - 6, h * 0.48); g.lineTo(w / 2 - 26, h * 0.58); g.moveTo(w / 2, h * 0.36); g.lineTo(w / 2 + 22, h * 0.42); g.moveTo(w / 2, h * 0.36); g.lineTo(w / 2 - 22, h * 0.32); g.stroke();
        g.strokeStyle = "#E53935"; g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2 - 38, h * 0.42 - 38); g.lineTo(w / 2 + 38, h * 0.42 + 38); g.stroke();
        text(g, "NO RUNNING", w / 2, h * 0.86, 34, "#E53935");
    });
    D.decal(run, 0.6, 0.43, 8.97, 2.0, -3.3, { ry: -Math.PI / 2 });
    if (!low) {
        D.cluster("extinguisher");
        D.cyl(0.09, 0.48, "#D32F2F", 8.86, 0.9, 2.65, { seg: 10 });
        D.box(0.08, 0.1, 0.08, "#212121", 8.86, 1.2, 2.65);
        D.box(0.04, 0.24, 0.06, "#B0BEC5", 8.97, 1.0, 2.65);
    }
    for (const x of [-6, 0, 6]) D.pool(x, -0.4, 2.3);
    yield "dress";
    return D.finish();
}
