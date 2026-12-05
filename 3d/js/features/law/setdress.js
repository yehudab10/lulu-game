// features/law/setdress.js — the arrest flow's own sets, SET-DRESSED (ci/roomdress): the backgrounds the player sees most
// while she's in trouble — the booking room behind the mugshot (a flat grey wall around the height chart) and Courtroom
// 2B behind the judge (a beige slab between the bench and the seal). Built with interiors/dress.js (merged clusters + one
// canvas atlas), static, cheap: the courtroom gains a panelled reredos + a drape behind the judge's chair, the booking room
// a painted block wall, signs, a clock, a phone, a bulletin board and the STAND HERE feet.
import { dresser, text, rrect } from "../interiors/dress.js";

/** interiors/dress.js wants a room; a law set is a plain core/sets.js set — this is the little room it needs. */
const host = set => ({ own: (...x) => set.own(...x), add: o => set.add(o), cols: [], data: {} });

/** Courtroom 2B (assets_law.py › build_court: back wall z = −8, the bench at z ≈ −6.4, the seal at y 3.3–5.5). */
export function dressCourt(set) {
    const D = dresser(host(set));
    const WOOD = "#7A4A2C", WOODD = "#5A3520", WOODL = "#94603C", GOLD = "#D4AF37";
    D.cluster("reredos", { wall: true });
    // a tall panelled wood wall behind the bench, up to just under the seal, with a cornice + fluted pilasters
    D.box(6.4, 1.1, 0.06, WOOD, 0, 2.75, -7.96);
    for (let i = 0; i < 5; i++) { const x = -2.4 + i * 1.2; D.box(0.95, 0.75, 0.03, WOODL, x, 2.75, -7.92); D.box(0.85, 0.65, 0.02, WOOD, x, 2.75, -7.9); }
    D.box(6.7, 0.14, 0.18, WOODD, 0, 3.32, -7.9);
    D.box(6.7, 0.05, 0.2, GOLD, 0, 3.23, -7.89);
    for (const x of [-3.25, 3.25]) {
        D.box(0.36, 3.3, 0.14, WOODL, x, 1.65, -7.9);
        D.box(0.48, 0.22, 0.2, WOODD, x, 3.4, -7.88);
        D.box(0.48, 0.2, 0.2, WOODD, x, 0.1, -7.88);
        for (const dx of [-0.09, 0, 0.09]) D.box(0.03, 2.8, 0.02, WOOD, x + dx, 1.7, -7.82);
    }
    // a deep red drape behind the judge's chair: pleats + a gold-fringed pelmet
    D.cluster("drape", { wall: true });
    for (let i = 0; i < 12; i++) D.box(0.24, 1.0, 0.08, i % 2 ? "#7E1F27" : "#962A33", -1.32 + i * 0.24, 2.72, -7.86 + (i % 2) * 0.03);
    D.box(3.0, 0.2, 0.14, "#6A1820", 0, 3.18, -7.8);
    D.box(3.0, 0.05, 0.15, GOLD, 0, 3.07, -7.79);
    D.pool(0, -6.2, 2.4);
    return D.finish();
}

/** The booking room (assets_law.py › build_booking, placed at x = bx: the wall's face at z = −2.9, the chart x ±0.9). */
export function dressBooking(set, bx) {
    const D = dresser(host(set));
    const wall = (dado, cols, rows) => (g, w, h) => {
        g.fillStyle = "#77848F"; g.fillRect(0, 0, w, h);
        const bw = w / cols, bh = h / rows;
        for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
            const x = c * bw + (r % 2) * bw / 2, y = r * bh;
            g.fillStyle = (r * 7 + c * 3) % 5 ? "#7B8893" : "#727F8A"; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
            g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 3, y + 3, bw - 6, 4);
        }
        if (!dado) return;
        g.fillStyle = "#2F3C48"; g.fillRect(0, h * 0.86, w, h * 0.14);        // (a painted dado at the bottom)
        g.fillStyle = "#F2C230"; g.fillRect(0, h * 0.84, w, h * 0.02);
    };
    const blocks = D.paint("blocks", 512, 384, wall(true, 4, 8)), blocksTop = D.paint("blocksTop", 512, 200, wall(false, 2, 2));
    for (const s of [-1, 1]) D.decal(blocks, 3.5, 3.0, bx + s * 2.7, 1.5, -2.89);
    D.decal(blocksTop, 1.9, 0.75, bx, 2.95, -2.89);
    const sign = D.paint("nosmile", 300, 200, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 14); g.fill();
        g.strokeStyle = "#C62828"; g.lineWidth = 10; rrect(g, 6, 6, w - 12, h - 12, 10); g.stroke();
        text(g, "NO SMILING", w / 2, h * 0.3, 40, "#C62828", { maxW: w * 0.85 });
        text(g, "(we mean it)", w / 2, h * 0.55, 24, "#37474F");
        text(g, "(mostly)", w / 2, h * 0.76, 20, "#78909C");
    });
    D.decal(sign, 0.75, 0.5, bx - 1.75, 2.1, -2.87);
    const clock = D.paint("clock", 160, 160, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#FAFAFA"; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill();
        g.strokeStyle = "#263238"; g.lineWidth = 9; g.beginPath(); g.arc(c, c, c - 7, 0, 7); g.stroke();
        g.fillStyle = "#263238"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(c + Math.cos(a) * 58 - 3, c + Math.sin(a) * 58 - 3, 6, 6); }
        g.lineCap = "round"; g.lineWidth = 6; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 28, c + 10); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 8, c - 54); g.stroke();
        g.strokeStyle = "#C62828"; g.lineWidth = 2; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 40, c - 36); g.stroke();
    });
    D.decal(clock, 0.5, 0.5, bx + 1.6, 2.65, -2.87);
    const board = D.paint("bulletin", 320, 240, (g, w, h) => {
        g.fillStyle = "#C8A165"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#6D4C41"; g.lineWidth = 12; g.strokeRect(0, 0, w, h);
        const notes = [["#FFF8E1", 20, 20, -0.06, "SHIFT\nSWAP?"], ["#FFF176", 120, 30, 0.08, "DONUTS\nFRI"], ["#B3E5FC", 210, 22, -0.04, "LOST:\nHAT"], ["#F8BBD0", 50, 125, 0.05, "BE NICE\nTO PERPS"], ["#FFFFFF", 175, 120, -0.07, "MUGSHOT\nDAY!"]];
        for (const [c, x, y, r, s] of notes) { g.save(); g.translate(x + 45, y + 45); g.rotate(r); g.fillStyle = c; g.fillRect(-45, -42, 90, 84);
            s.split("\n").forEach((t, i) => text(g, t, 0, -12 + i * 24, 18, "#37474F", { weight: 800, maxW: 82 }));
            g.fillStyle = "#E53935"; g.beginPath(); g.arc(0, -36, 6, 0, 7); g.fill(); g.restore(); }
    });
    D.decal(board, 1.1, 0.82, bx + 2.0, 1.55, -2.87);
    const feet = D.paint("feet", 256, 200, (g, w, h) => {
        g.fillStyle = "#F2C230";
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * 46, h * 0.52, 30, 62, s * 0.08, 0, 7); g.fill(); }
        text(g, "STAND HERE", w / 2, h * 0.93, 26, "#F2C230");
    });
    D.decal(feet, 0.8, 0.62, bx, 0.012, -2.25, { rx: -Math.PI / 2 });
    // a wall phone + a fire extinguisher (small solid props)
    D.cluster("props");
    D.box(0.22, 0.34, 0.1, "#ECEFF1", bx - 2.6, 1.55, -2.84);
    D.box(0.08, 0.26, 0.08, "#263238", bx - 2.68, 1.58, -2.78);
    D.cyl(0.09, 0.5, "#C62828", bx + 3.3, 0.55, -2.8, { seg: 10 });
    D.box(0.08, 0.1, 0.08, "#212121", bx + 3.3, 0.86, -2.8);
    return D.finish();
}
