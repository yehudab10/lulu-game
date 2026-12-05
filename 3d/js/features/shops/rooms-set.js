// features/shops/rooms-set.js — the pizza shop + the bakery, SET-DRESSED (ci/roomdress): rooms.js builds them from boxes
// (the counter, the oven / the display case, the menu board, three tables, the fridge, the gumball machine); this gives the
// bare walls a tiled (pizza) / beadboard (bakery) wainscot, a painted mural on the left wall, pendant lamps over the counter,
// backs on the block chairs, shakers on the tables, a stack of pizza boxes / a basket of rolls, a doormat, pools of light.
// Static; drawn, never emoji.
//
// Room coordinates (rooms.js): back wall z = −3.6 (the counter at z ≈ −2.1, x −4.1 … 1.7; the menu board x −3 … 0.6),
// the open side z = +3.6 (the door at x 3.2), side walls x = ±5; the tables at (−3.4, 1.2) (−0.8, 1.9) (1.6, 0.9), their
// chairs 0.85 m either side.
import { dresser, text, rrect } from "../interiors/dress.js";

export function dressShopRoom(rt, kind, R) {
    const D = dresser(rt), low = D.low, pizza = kind === "pizza";
    const W = 10, DEP = 7.2;

    // ── the wainscot: white subway tile with a red stripe (pizza) · warm beadboard (bakery) ──
    const wain = D.paint("wainscot", 512, 280, (g, w, h) => {
        if (pizza) {
            g.fillStyle = "#F4F1EA"; g.fillRect(0, 0, w, h);
            const tw = w / 8, th = h / 7;
            g.strokeStyle = "rgba(120,110,100,0.35)"; g.lineWidth = 3;
            for (let r = 0; r < 7; r++) for (let c = -1; c < 9; c++) g.strokeRect(c * tw + (r % 2) * tw / 2, r * th, tw, th);
            g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h * 0.07); g.fillStyle = "#2E7D32"; g.fillRect(0, h * 0.07, w, h * 0.035);
        } else {
            g.fillStyle = "#B78A5C"; g.fillRect(0, 0, w, h);
            for (let x = 0; x < w; x += 32) { g.fillStyle = "rgba(60,35,15,0.35)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(255,230,190,0.18)"; g.fillRect(x + 4, 0, 3, h); }
            g.fillStyle = "#7A5230"; g.fillRect(0, 0, w, h * 0.08);
        }
    });
    for (let x = -4; x <= 4; x += 2) D.decal(wain, 2.0, 1.1, x, 0.55, -DEP / 2 + 0.005);
    for (const s of [-1, 1]) for (let z = -2.7; z <= 2.7; z += 1.8) D.decal(wain, 1.8, 1.1, s * (W / 2 - 0.075), 0.55, z, { ry: -s * Math.PI / 2 });

    // ── the left wall's mural ──
    const mural = D.paint("mural", 640, 400, (g, w, h) => {
        g.fillStyle = pizza ? "#FFF3E0" : "#FBEFD9"; rrect(g, 0, 0, w, h, 24); g.fill();
        g.strokeStyle = pizza ? "#C62828" : "#8D6E63"; g.lineWidth = 12; rrect(g, 8, 8, w - 16, h - 16, 18); g.stroke();
        if (pizza) {     // a big slice
            const cx = w * 0.3, cy = h * 0.55;
            g.fillStyle = "#E8A33D"; g.beginPath(); g.moveTo(cx - 110, cy - 90); g.quadraticCurveTo(cx, cy - 130, cx + 110, cy - 90); g.lineTo(cx, cy + 120); g.closePath(); g.fill();
            g.fillStyle = "#FFD54F"; g.beginPath(); g.moveTo(cx - 95, cy - 72); g.quadraticCurveTo(cx, cy - 105, cx + 95, cy - 72); g.lineTo(cx, cy + 100); g.closePath(); g.fill();
            g.fillStyle = "#C62828"; for (const [dx, dy] of [[-35, -40], [30, -30], [0, 20], [-10, -75], [40, -70]]) { g.beginPath(); g.arc(cx + dx, cy + dy, 16, 0, 7); g.fill(); }
        } else {         // a braided loaf
            const cx = w * 0.3, cy = h * 0.55;
            g.fillStyle = "#B8722C"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(cx - 100 + i * 50, cy + (i % 2 ? -8 : 8), 42, 34, (i % 2 ? 0.5 : -0.5), 0, 7); g.fill(); }
            g.fillStyle = "#E0A050"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(cx - 104 + i * 50, cy - 6 + (i % 2 ? -8 : 8), 24, 14, (i % 2 ? 0.5 : -0.5), 0, 7); g.fill(); }
            g.fillStyle = "#FFF8E1"; for (let i = 0; i < 26; i++) g.fillRect(cx - 120 + (i * 37) % 240, cy - 30 + (i * 23) % 50, 4, 3);
        }
        text(g, pizza ? "HAND-TOSSED" : "BAKED FRESH", w * 0.68, h * 0.38, 54, pizza ? "#C62828" : "#6D4C41", { maxW: w * 0.55 });
        text(g, pizza ? "SINCE 1979" : "EVERY MORNING", w * 0.68, h * 0.58, 40, pizza ? "#2E7D32" : "#A1887F", { maxW: w * 0.55 });
        text(g, pizza ? "(the oven is older)" : "(except Shabbos)", w * 0.68, h * 0.74, 26, "#8D6E63", { maxW: w * 0.55, weight: 600 });
    });
    D.decal(mural, 2.6, 1.62, -W / 2 + 0.08, 2.1, 1.2, { ry: Math.PI / 2 });

    // ── pendant lamps over the counter (high: the menu board stays clear) + pools of light ──
    D.cluster("pendants", { wall: true, cast: false });
    for (const x of [-3.55, 1.15]) {          // (either side of the menu board: never across its lettering)
        D.cyl(0.01, 0.42, "#37474F", x, 2.8, -2.4, { seg: 4 });
        D.cyl(0.2, 0.16, pizza ? "#C62828" : "#B08A4A", x, 2.55, -2.4, { seg: 12, r2: 0.07 });
        D.glowBall(0.09, x, 2.46, -2.4);
    }
    for (const [x, z, r] of [[-1.2, -1.6, 2.6], [-3.55, -1.7, 1.2], [1.15, -1.7, 1.2], [-3.4, 1.2, 1.3], [-0.8, 1.9, 1.3], [1.6, 0.9, 1.3]]) D.pool(x, z, r);

    // ── backs on the block chairs, shakers on two tables ──
    D.cluster("chairs");
    for (const [x, z] of [[-3.4, 1.2], [-0.8, 1.9], [1.6, 0.9]]) for (const sd of [-1, 1]) D.box(0.06, 0.55, 0.42, R.chair, x + sd * 1.04, 0.72, z);
    if (!low) {
        for (const [x, z] of [[-3.4, 1.2], [-0.8, 1.9]]) {
            D.cyl(0.035, 0.11, pizza ? "#E53935" : "#FFFFFF", x - 0.12, 0.85, z - 0.08, { seg: 8 });
            D.cyl(0.035, 0.11, pizza ? "#F5F0E1" : "#C8B58E", x + 0.02, 0.85, z - 0.12, { seg: 8 });
            D.cyl(0.036, 0.02, "#B0BEC5", x - 0.12, 0.915, z - 0.08, { seg: 8 }); D.cyl(0.036, 0.02, "#B0BEC5", x + 0.02, 0.915, z - 0.12, { seg: 8 });
        }
        // a stack of pizza boxes / a basket of rolls at the counter's right end
        D.cluster("counterEnd");
        if (pizza) for (let i = 0; i < 5; i++) D.box(0.46, 0.05, 0.46, i % 2 ? "#E8D4B0" : "#DCC39A", 1.32, 1.11 + i * 0.052, -2.12, { ry: (i % 3 - 1) * 0.06 });
        else { D.cyl(0.22, 0.12, "#8D5A2B", -3.75, 1.14, -2.1, { seg: 12, r2: 0.25 }); for (let i = 0; i < 5; i++) D.sph(0.07, "#D9973F", -3.75 + Math.cos(i * 1.3) * 0.11, 1.22, -2.1 + Math.sin(i * 1.3) * 0.11, { sy: 0.75 }); }
    }

    // ── the room's clock on the back wall, right (features/alive's own would land on the menu board) ──
    D.clock(4.2, 2.3, -DEP / 2 + 0.03, 0);

    // ── a doormat at the door ──
    const mat = D.paint("doormat", 300, 180, (g, w, h) => {
        g.fillStyle = "#3B3330"; rrect(g, 0, 0, w, h, 18); g.fill();
        g.strokeStyle = "#5A4E48"; g.lineWidth = 8; rrect(g, 12, 12, w - 24, h - 24, 12); g.stroke();
        text(g, pizza ? "COME IN · WE'RE HOT" : "COME IN · IT'S WARM", w / 2, h / 2 + 2, 30, "#9C8F86", { maxW: w * 0.84 });
    });
    D.decal(mat, 1.2, 0.72, 3.2, 0.014, 2.85, { rx: -Math.PI / 2 });
    return D.finish();
}
