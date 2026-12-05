// features/realestate/office-set.js — the realtor's office, SET-DRESSED (ci/roomdress): two dollhouse rooms (office.js: the
// desk + chairs + bookcase + the LISTINGS board · the waiting area's couch, coffee table, coat rack, coffee machine) on bare
// walls; this adds a wainscot + rail, framed photos of SOLD houses, a town map with pins, a window by the hour, a rug under
// the desk, a SOLD! yard sign in the corner, a pendant lamp with pools. Clear of every spot, ✋ and collider. Static; drawn.
//
// Room coordinates (cityhall/rooms.js geometry): room centres x = −3.1 (office) · +3.1 (waiting), back wall z = −2.8, the open
// side z = +2.8, walls 2.9 m.
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

export function dressOffice(rt, { OF, WA, bz, R }) {
    const D = dresser(rt), low = D.low;
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const acc = (R && R.signBg) || "#1F3A5F";

    // ── a wainscot + rail on the back walls (behind everything) ──
    D.cluster("walls", { wall: true });
    D.box(12.3, 0.9, 0.02, "#C9B79A", 0, 0.45, bz + 0.012); D.box(12.3, 0.05, 0.04, acc, 0, 0.92, bz + 0.02);

    // ── framed SOLD houses over the couch, a town map with pins in the office ──
    const sold = k => D.paint("sold" + k, 220, 180, (g, w, h) => {
        g.fillStyle = "#4E342E"; g.fillRect(0, 0, w, h); g.fillStyle = "#BFE3F7"; g.fillRect(12, 12, w - 24, h - 24);
        g.fillStyle = "#8BC34A"; g.fillRect(12, h - 50, w - 24, 38);
        const hx = w / 2, hy = h - 50; g.fillStyle = ["#EF9A9A", "#FFE082", "#B39DDB"][k]; g.fillRect(hx - 50, hy - 60, 100, 60);
        g.fillStyle = "#6D4C41"; g.beginPath(); g.moveTo(hx - 60, hy - 60); g.lineTo(hx, hy - 100); g.lineTo(hx + 60, hy - 60); g.fill();
        g.fillStyle = "#FFFFFF"; g.fillRect(hx - 12, hy - 34, 24, 34);
        g.save(); g.translate(w - 50, 40); g.rotate(-0.35); g.fillStyle = "#C62828"; g.fillRect(-46, -16, 92, 32); text(g, "SOLD!", 0, 1, 22, "#FFFFFF"); g.restore();
    });
    for (let k = 0; k < 3; k++) D.decal(sold(k), 0.6, 0.49, WA - 1.3 + k * 0.72, 1.85, bz + 0.015);
    const map = D.paint("townmap", 300, 240, (g, w, h) => {
        g.fillStyle = "#F3EBD3"; g.fillRect(0, 0, w, h); g.strokeStyle = "#D2C6A4"; g.lineWidth = 8;
        for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, h * i / 6); g.lineTo(w, h * i / 6); g.stroke(); g.beginPath(); g.moveTo(w * i / 6, 0); g.lineTo(w * i / 6, h); g.stroke(); }
        g.fillStyle = "#A8D08D"; g.fillRect(w * 0.6, h * 0.1, w * 0.25, h * 0.2);
        for (const [x, y, c] of [[0.2, 0.3, "#E53935"], [0.45, 0.55, "#43A047"], [0.7, 0.7, "#E53935"], [0.3, 0.8, "#FDD835"], [0.8, 0.45, "#43A047"]]) { g.fillStyle = c; g.beginPath(); g.arc(x * w, y * h, 9, 0, 7); g.fill(); }
        text(g, "FOR SALE · SOLD · SOON", w / 2, h - 14, 18, "#5D4037", { maxW: w * 0.9 });
        g.strokeStyle = "#5D4037"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
    });
    D.decal(map, 0.9, 0.72, OF - 3.08, 1.75, -0.6, { ry: Math.PI / 2 });

    // ── a window by the hour on the waiting room's side wall ──
    const win = D.paint("window", 260, 240, (g, w, h) => windowView(g, w, h, hour, { frame: "#F3EEE2" }));
    D.decal(win, 1.1, 1.0, WA + 3.08, 1.85, 0.3, { ry: -Math.PI / 2, lit: true });
    D.cluster("walls"); D.box(0.1, 0.06, 1.25, "#F3EEE2", WA + 3.05, 1.32, 0.3);

    // ── a rug under the desk, a SOLD! yard sign in the office corner, a pendant + pools ──
    const rug = D.paint("rug", 256, 180, (g, w, h) => { g.fillStyle = "#7B1F24"; rrect(g, 0, 0, w, h, 10); g.fill(); g.strokeStyle = "#D7B26A"; g.lineWidth = 8; rrect(g, 14, 14, w - 28, h - 28, 8); g.stroke(); g.strokeStyle = "#A33A3F"; g.lineWidth = 4; rrect(g, 32, 32, w - 64, h - 64, 6); g.stroke(); });
    D.decal(rug, 2.4, 1.7, OF - 0.6, 0.013, -0.9, { rx: -Math.PI / 2 });
    if (!low) {
        D.cluster("yardsign");
        const x = OF + 2.6, z = 1.9;
        D.cyl(0.03, 1.1, "#ECEFF1", x - 0.35, 0.55, z, { seg: 6 }); D.box(0.85, 0.04, 0.04, "#ECEFF1", x, 1.0, z);
        const ys = D.paint("yard", 260, 160, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = acc; g.fillRect(0, 0, w, 40); text(g, (R && R.firm || "REALTY").toUpperCase(), w / 2, 21, 20, "#FFFFFF", { maxW: w - 16 });
            g.save(); g.translate(w / 2, 100); g.rotate(-0.12); g.fillStyle = "#C62828"; g.fillRect(-90, -30, 180, 60); text(g, "SOLD!", 0, 2, 40, "#FFFFFF"); g.restore(); });
        D.decal(ys, 0.7, 0.43, x, 0.78, z + 0.02);
        D.col(x - 0.45, x + 0.45, z - 0.12, z + 0.12);
    }
    D.pool(OF - 0.6, -0.9, 1.8); D.pool(WA - 0.4, 0.3, 1.8);
    return D.finish();
}
