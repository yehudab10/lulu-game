// interiors/hospital-set.js — the urgent-care waiting room, SET-DRESSED (ci/roomdress): both towns' hospitals (St. Shloimy's,
// Midwood General) are the one Blender room (assets_interiors.py › build_hospital: reception, two rows of joined chairs, the
// TV, the fish tank, SNAX, the gurney + an IV, the eye chart); this makes it read as an ER at a glance: clean sheet vinyl
// with coloured lines to follow from the door, a glass sliding window on the reception desk, a curtained triage bay round
// the gurney, steel handrails, sanitizer pumps, a wheelchair, a WET FLOOR sign, the PAIN SCALE faces, a hand-washing
// poster, the hospital's name on the wall, pools of light. Static.
//
// Room coordinates (three.js): back wall z = −5, the open (camera) side z = +5, left wall x = −8, right wall x = +8 (the
// exit door at z = 2.9). The nurse who crosses the room walks along z = 3.9 — nothing stands there.
import { dresser, text, rrect } from "./dress.js";

const STEEL = "#B8C4CC", TEAL = "#26A69A", TEALD = "#00796B";

export function* dressHospital(rt) {
    const D = dresser(rt), low = D.low;
    const name = String(rt.def.name || "Urgent Care").replace(/^the\s+/i, "").toUpperCase();

    // ── the floor: pale sheet vinyl with a soft fleck (no checkerboard) ──
    D.floor(-8, 8, -5, 5, 1.6, (g, p) => {
        g.fillStyle = "#C6D5D8"; g.fillRect(0, 0, p, p);
        for (let i = 0; i < 260; i++) {
            const v = (i * 7919) % 1000 / 1000;
            g.fillStyle = v < 0.4 ? "rgba(90,120,130,0.18)" : v < 0.75 ? "rgba(255,255,255,0.55)" : "rgba(120,170,165,0.22)";
            g.fillRect((i * 131) % p, (i * 197 + (i >> 3)) % p, 2 + (i % 3), 2 + (i % 2));
        }
        g.strokeStyle = "rgba(120,140,150,0.18)"; g.lineWidth = 2; g.strokeRect(0, 0, p, p);     // (the sheet's seams, far apart)
    }, { rough: 0.4 });
    yield "dress";
    // the coloured lines to follow from the door (paint on the floor: thin strips + a label at each end)
    D.cluster("lines", { wall: true, cast: false });
    const strip = (x0, z0, x1, z1, c) => { const L = Math.hypot(x1 - x0, z1 - z0); D.box(0.11, 0.004, L + 0.11, c, (x0 + x1) / 2, 0.012, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0) }); };
    const BLUE = "#1E88E5", GREEN = "#43A047", RED = "#E53935";
    strip(6.7, 3.2, 0.7, 3.2, BLUE); strip(0.7, 3.2, 0.7, -1.0, BLUE);
    strip(6.7, 3.4, -2.2, 3.4, GREEN);
    strip(6.7, 3.0, 5.6, 3.0, RED); strip(5.6, 3.0, 5.6, 1.6, RED);
    const label = (key, s, c, left = false) => D.paint(key, 320, 90, (g, w, h) => {
        g.fillStyle = c; rrect(g, 0, 0, w, h, 18); g.fill();
        g.fillStyle = "#FFFFFF"; g.beginPath();
        if (left) { g.moveTo(70, h * 0.2); g.lineTo(22, h / 2); g.lineTo(70, h * 0.8); } else { g.moveTo(w - 70, h * 0.2); g.lineTo(w - 22, h / 2); g.lineTo(w - 70, h * 0.8); }
        g.fill();
        text(g, s, left ? 70 + (w - 70) / 2 - 8 : (w - 70) / 2 + 8, h / 2 + 2, h * 0.5, "#FFFFFF", { maxW: w - 100 });
    });
    D.decal(label("lnReception", "RECEPTION", BLUE), 1.0, 0.28, 0.7, 0.014, -0.55, { rx: -Math.PI / 2, rz: Math.PI / 2 });
    D.decal(label("lnWaiting", "WAITING", GREEN, true), 0.9, 0.25, -1.75, 0.014, 3.4, { rx: -Math.PI / 2 });
    D.decal(label("lnTriage", "TRIAGE", RED), 0.8, 0.23, 5.6, 0.014, 1.95, { rx: -Math.PI / 2, rz: Math.PI / 2 });

    // ── the reception desk's glass sliding window (one pane slid open in the middle) ──
    D.cluster("reception", { ray: false });       // (thin posts + rails: the camera looks through them — a merged run blocked the cooler's use shot)
    D.glass(1.75, 0.82, 0.02, -1.15, 1.56, -2.36);
    D.glass(1.75, 0.82, 0.02, 1.15, 1.56, -2.36);
    D.glass(0.95, 0.82, 0.02, 0.62, 1.56, -2.4);            // (the open pane, slid behind its neighbour)
    for (const x of [-2.1, -0.25, 0.25, 2.1]) D.box(0.05, 0.9, 0.06, "#ECEFF1", x, 1.56, -2.37);
    D.box(4.3, 0.06, 0.08, "#ECEFF1", 0, 2.0, -2.37);
    D.box(4.3, 0.04, 0.1, "#ECEFF1", 0, 1.14, -2.35);
    const signIn = D.paint("signin", 220, 280, (g, w, h) => {
        g.fillStyle = "#8D6E63"; rrect(g, 0, 0, w, h, 12); g.fill();
        g.fillStyle = "#FFFFFF"; g.fillRect(14, 30, w - 28, h - 44);
        g.fillStyle = "#B0BEC5"; g.fillRect(w / 2 - 40, 8, 80, 30);
        text(g, "SIGN IN", w / 2, 60, 28, TEALD);
        g.fillStyle = "#90A4AE"; for (let i = 0; i < 7; i++) g.fillRect(28, 92 + i * 24, i < 5 ? 140 - (i * 23) % 60 : 60, 4);
    });
    D.decal(signIn, 0.24, 0.3, 0.55, 1.125, -2.05, { rx: -Math.PI / 2 + 0.2 });
    if (!low) { D.cyl(0.035, 0.16, "#E0F2F1", -0.6, 1.19, -2.05, { seg: 8 }); D.cyl(0.012, 0.06, "#455A64", -0.6, 1.3, -2.05, { seg: 5 }); }

    // ── the triage bay: a ceiling track + curtains round the gurney (the room side left open) ──
    D.cluster("curtains");
    D.box(1.75, 0.05, 0.05, STEEL, 7.12, 2.62, -1.7); D.box(1.75, 0.05, 0.05, STEEL, 7.12, 2.62, 1.3); D.box(0.05, 0.05, 3.0, STEEL, 6.25, 2.62, -0.2);
    for (const [x, z] of [[6.25, -1.7], [6.25, 1.3]]) D.box(0.03, 1.15, 0.03, STEEL, x, 3.2, z);
    const curtain = (x0, x1, z, along) => {             // pleats: alternating boxes, a print band near the top
        const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.2));
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n, c = i % 2 ? "#9FD4E6" : "#B7E1EE";
            if (along === "x") D.box(Math.abs(x1 - x0) / n + 0.01, 2.1, 0.05, c, x0 + (x1 - x0) * t, 1.5, z + (i % 2) * 0.04);
            else D.box(0.05, 2.1, Math.abs(x1 - x0) / n + 0.01, c, z + (i % 2) * 0.04, 1.5, x0 + (x1 - x0) * t);
        }
    };
    curtain(6.3, 7.95, -1.7, "x");                    // (drawn: the back side)
    curtain(7.15, 7.95, 1.3, "x");                     // (half drawn: the front side)
    curtain(-1.65, -1.05, 6.28, "z");                  // (bunched at the open side's ends)
    curtain(0.7, 1.25, 6.28, "z");
    D.col(6.25, 8, -1.8, -1.6); D.col(7.1, 8, 1.2, 1.4); D.col(6.2, 6.36, -1.7, -1.0); D.col(6.2, 6.36, 0.65, 1.3);

    // ── the walls: steel handrails on brackets, corner guards, sanitizer pumps ──
    D.cluster("walls", { wall: true });
    const rail = (x0, z0, x1, z1) => {
        const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
        D.box(0.05, 0.05, L, STEEL, (x0 + x1) / 2, 1.0, (z0 + z1) / 2, { ry });
        const n = Math.max(2, Math.round(L / 1.2));
        for (let i = 0; i <= n; i++) { const t = i / n, nx = Math.abs(x1 - x0) < 0.01 ? -Math.sign(x0) : 0, nz = Math.abs(z1 - z0) < 0.01 ? -Math.sign(z0) : 0;
            D.box(0.04, 0.05, 0.04, STEEL, x0 + (x1 - x0) * t - nx * 0.04, 1.0, z0 + (z1 - z0) * t - nz * 0.04); }
    };
    rail(-7.9, -4.4, -7.9, -3.2); rail(-7.9, -1.0, -7.9, 4.6);
    rail(-4.6, -4.9, -3.1, -4.9);
    rail(7.9, 3.75, 7.9, 4.8);
    for (const [x, z] of [[-7.95, -4.95], [7.95, -4.95]]) D.box(0.1, 1.5, 0.1, STEEL, x, 0.75, z);
    if (!low) for (const [x, z, ry] of [[-7.93, 0.0, Math.PI / 2], [-3.75, -4.93, 0], [7.93, 1.85, -Math.PI / 2]]) {
        D.box(0.2, 0.3, 0.1, "#FAFAFA", x, 1.45, z, { ry }); D.box(0.12, 0.05, 0.06, TEAL, x + Math.sin(ry) * 0.04, 1.3, z + Math.cos(ry) * 0.04, { ry });
    }

    // ── posters + the hospital's name on the wall ──
    const pain = D.paint("painScale", 560, 220, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h);
        text(g, "HOW'S THE PAIN?", w / 2, 28, 30, "#37474F");
        const cols = ["#43A047", "#7CB342", "#FDD835", "#FB8C00", "#E53935", "#8E24AA"];
        for (let i = 0; i < 6; i++) { const cx = 50 + i * 92, cy = 120;
            g.fillStyle = cols[i]; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.fill();
            g.fillStyle = "#263238"; g.beginPath(); g.arc(cx - 12, cy - 8, 4.5, 0, 7); g.arc(cx + 12, cy - 8, 4.5, 0, 7); g.fill();
            g.strokeStyle = "#263238"; g.lineWidth = 4; g.beginPath(); const k = 1 - i / 2.5; g.moveTo(cx - 15, cy + 14 - k * 5); g.quadraticCurveTo(cx, cy + 14 + k * 9, cx + 15, cy + 14 - k * 5); g.stroke();
            text(g, String(i * 2), cx, cy + 58, 22, "#37474F"); }
        text(g, "11 = YOU WAITED HERE", w / 2, h - 12, 18, "#8E24AA", { weight: 700 });
    });
    D.decal(pain, 1.4, 0.55, -3.75, 1.95, -4.94);
    const hands = D.paint("handwash", 260, 340, (g, w, h) => {
        g.fillStyle = "#E0F7FA"; g.fillRect(0, 0, w, h);
        g.fillStyle = TEALD; g.fillRect(0, 0, w, 60);
        text(g, "WASH YOUR", w / 2, 22, 24, "#FFFFFF"); text(g, "HANDS", w / 2, 46, 24, "#FFFFFF");
        for (const s of [-1, 1]) { g.fillStyle = "#FFCC9E"; g.beginPath(); g.ellipse(w / 2 + s * 34, 170, 32, 50, s * 0.35, 0, 7); g.fill();
            for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(w / 2 + s * (34 + (k - 1.5) * 13), 112 - Math.abs(k - 1.5) * 6, 7, 20, s * 0.2, 0, 7); g.fill(); } }
        g.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(70 + (i * 53) % 130, 120 + (i * 37) % 120, 8 + (i % 3) * 4, 0, 7); g.fill(); }
        text(g, "20 SECONDS", w / 2, 270, 26, TEALD); text(g, "(sing something)", w / 2, 302, 18, "#4DB6AC");
    });
    D.decal(hands, 0.62, 0.81, -7.95, 1.75, 1.6, { ry: Math.PI / 2 });
    const mural = D.paint("mural", 900, 200, (g, w, h) => {
        const cx = h / 2;
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(cx, h / 2, h * 0.44, 0, 7); g.fill();
        g.fillStyle = "#E53935"; g.fillRect(cx - h * 0.1, h * 0.2, h * 0.2, h * 0.6); g.fillRect(cx - h * 0.3, h * 0.4, h * 0.6, h * 0.2);
        text(g, name, h + (w - h) / 2, h * 0.38, h * 0.32, TEALD, { maxW: (w - h) * 0.95 });
        text(g, "URGENT CARE · WALK-INS WELCOME · WALK-OUTS ALSO WELCOME", h + (w - h) / 2, h * 0.76, h * 0.12, "#4DB6AC", { maxW: (w - h) * 0.95, weight: 700 });
    });
    D.decal(mural, 3.6, 0.8, -7.96, 2.85, -2.3, { ry: Math.PI / 2 });

    // ── a wheelchair parked by the desk + a WET FLOOR sign ──
    D.cluster("wheelchair");
    { const x = -2.75, z = -1.35;
      for (const s of [-1, 1]) {
          D.cyl(0.3, 0.04, "#37474F", x + s * 0.28, 0.32, z + 0.05, { seg: 16, rz: Math.PI / 2 });
          D.cyl(0.24, 0.045, "#B0BEC5", x + s * 0.29, 0.32, z + 0.05, { seg: 12, rz: Math.PI / 2 });
          D.cyl(0.07, 0.04, "#37474F", x + s * 0.22, 0.07, z - 0.36, { seg: 8, rz: Math.PI / 2 });
          D.box(0.03, 0.6, 0.03, STEEL, x + s * 0.24, 0.72, z + 0.22);
          D.box(0.03, 0.03, 0.55, STEEL, x + s * 0.24, 0.62, z - 0.03);
          D.box(0.04, 0.03, 0.14, "#212121", x + s * 0.24, 1.02, z + 0.3);
      }
      D.box(0.46, 0.06, 0.44, "#1565C0", x, 0.5, z - 0.02);
      D.box(0.46, 0.42, 0.04, "#1565C0", x, 0.78, z + 0.21);
      D.box(0.4, 0.03, 0.14, "#455A64", x, 0.12, z - 0.42);
      D.col(x - 0.38, x + 0.38, z - 0.5, z + 0.35); }
    if (!low) {
        D.cluster("wet");
        const wet = D.paint("wetfloor", 200, 300, (g, w, h) => {
            g.fillStyle = "#FDD835"; g.beginPath(); g.moveTo(w * 0.2, 0); g.lineTo(w * 0.8, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
            text(g, "CAUTION", w / 2, h * 0.18, 30, "#212121");
            g.fillStyle = "#212121"; g.beginPath(); g.arc(w / 2, h * 0.38, 12, 0, 7); g.fill();
            g.lineWidth = 9; g.strokeStyle = "#212121"; g.lineCap = "round"; g.beginPath(); g.moveTo(w / 2, h * 0.43); g.lineTo(w / 2 - 6, h * 0.58); g.lineTo(w / 2 + 22, h * 0.66); g.moveTo(w / 2 - 6, h * 0.58); g.lineTo(w / 2 - 30, h * 0.66); g.stroke();
            g.fillStyle = "#4FC3F7"; g.beginPath(); g.ellipse(w / 2, h * 0.72, 46, 9, 0, 0, 7); g.fill();
            text(g, "WET FLOOR", w / 2, h * 0.86, 28, "#212121", { maxW: w * 0.8 });
        });
        const x = 1.5, z = 1.4;
        for (const s of [-1, 1]) {
            D.box(0.36, 0.62, 0.02, "#FBC02D", x, 0.32, z + s * 0.1, { rx: -s * 0.28 });
            D.decal(wet, 0.32, 0.5, x, 0.33, z + s * 0.116, { rx: -0.28, ry: s > 0 ? 0 : Math.PI });
        }
        D.col(x - 0.22, x + 0.22, z - 0.24, z + 0.24);
    }

    // ── pools of light under the three panels ──
    for (const x of [-5, 0, 5]) D.pool(x, -0.5, 2.4);
    D.pool(0, 3.0, 1.8);
    yield "dress";
    return D.finish();
}
