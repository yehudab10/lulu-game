// features/cityhall/hall-set.js — CITY HALL, SET-DRESSED (ci/roomdress): the three dollhouse rooms (lobby.js: the mayor's
// office · the lobby · the windows) get what makes them read as a town hall at a glance: a marble floor with an inlaid
// medallion in the lobby + the windows hall, brass grilles over the three windows, a rope line to queue in, pilasters + a
// crown moulding, a gallery of past mayors, a wall clock and a PLEASE WAIT sign. Static; drawn, never emoji.
//
// Room coordinates (rooms.js): room centres x = −6.2 (office) · 0 (lobby) · 6.2 (windows), back wall z = −2.8, the open side
// z = +2.8, walls 2.9 m; the windows' counter at z = −1.55 (glass at −1.5), its ✋ spots at z = −0.6.
import { dresser, text, rrect } from "../interiors/dress.js";
import { W, D as DEPTH, WALL } from "./rooms.js";

const BRASS = "#C9A646", BRASSD = "#9C7E2E";
const PAST = [["MAYOR SHAPIRO", "1952–1960", "paved one street"], ["MAYOR KATZ", "1960–1988", "paved it again"], ["MAYOR FINKEL", "1988–2011", "potholes, mostly"]];

export function* dressHall(rt, { town, LB, WN, cz, accent = "#1F3A5F" }) {
    const D = dresser(rt), low = D.low;
    const bz = -DEPTH / 2, x0 = LB - W / 2, x1 = WN + W / 2;

    // ── marble across the lobby + the windows hall (the office keeps its wood + rug) ──
    D.floor(x0, x1, bz, -bz, 1.4, (g, p) => {
        g.fillStyle = "#EEE7D8"; g.fillRect(0, 0, p, p);
        g.strokeStyle = "rgba(130,118,100,0.2)"; g.lineWidth = 2;
        for (let k = 0; k < 4; k++) { g.beginPath(); let vx = (k * 61) % p, vy = 0; g.moveTo(vx, vy); for (let s = 0; s < 8; s++) { vx += ((s * 29 + k * 13) % 23) - 11; vy += p / 8; g.lineTo(vx, vy); } g.stroke(); }
        g.strokeStyle = "rgba(80,70,60,0.45)"; g.lineWidth = 3; g.strokeRect(1, 1, p - 2, p - 2);
        // a dark diamond at each corner (the classic town-hall inlay)
        g.fillStyle = "#5D4A3A";
        for (const [cx, cy] of [[0, 0], [p, 0], [0, p], [p, p]]) { g.beginPath(); g.moveTo(cx, cy - 22); g.lineTo(cx + 22, cy); g.lineTo(cx, cy + 22); g.lineTo(cx - 22, cy); g.fill(); }
    }, { rough: 0.3 });
    const medal = D.paint("medallion", 512, 512, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#4E3B2C"; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill();
        g.fillStyle = "#EEE7D8"; g.beginPath(); g.arc(c, c, c - 24, 0, 7); g.fill();
        g.fillStyle = "#8B6B4A";
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 120 : 190; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - 0.12) * 60, c + Math.sin(a - 0.12) * 60); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); g.lineTo(c + Math.cos(a + 0.12) * 60, c + Math.sin(a + 0.12) * 60); g.fill(); }
        g.fillStyle = BRASS; g.beginPath(); g.arc(c, c, 52, 0, 7); g.fill();
        g.fillStyle = "#4E3B2C"; g.beginPath(); g.arc(c, c, 38, 0, 7); g.fill();
        text(g, town === "midwood" ? "M" : "L", c, c + 3, 50, BRASS);
    });
    D.decal(medal, 2.0, 2.0, LB, 0.015, 1.55, { rx: -Math.PI / 2 });

    // ── brass grilles over the three windows (the top of each glass: the clerks' faces stay clear) ──
    D.cluster("grilles");
    for (const x of [WN - 2.0, WN, WN + 2.0]) {
        for (let i = 0; i < 11; i++) D.box(0.022, 0.36, 0.022, BRASS, x - 0.8 + i * 0.16, 2.02, cz + 0.09);
        D.box(1.86, 0.05, 0.04, BRASSD, x, 2.2, cz + 0.09);
        D.box(1.86, 0.04, 0.04, BRASSD, x, 1.84, cz + 0.09);
        D.box(0.5, 0.05, 0.05, BRASSD, x, 1.15, cz + 0.12);              // (the little brass sill for her papers)
    }

    // ── a drawn icon at the left end of each window's board (the boards are lettering only — no emoji on a sign) ──
    const ICON = {
        permits(g, w, h) {           // a form + a pencil
            g.fillStyle = "#FFFFFF"; g.fillRect(w * 0.22, h * 0.14, w * 0.46, h * 0.72);
            g.fillStyle = "#90A4AE"; for (let i = 0; i < 4; i++) g.fillRect(w * 0.3, h * (0.28 + i * 0.13), w * 0.3, h * 0.05);
            g.save(); g.translate(w * 0.66, h * 0.58); g.rotate(-0.7);
            g.fillStyle = "#FFC107"; g.fillRect(-w * 0.06, -h * 0.36, w * 0.12, h * 0.56);
            g.fillStyle = "#FFE0B2"; g.beginPath(); g.moveTo(-w * 0.06, h * 0.2); g.lineTo(w * 0.06, h * 0.2); g.lineTo(0, h * 0.34); g.fill();
            g.fillStyle = "#F48FB1"; g.fillRect(-w * 0.06, -h * 0.42, w * 0.12, h * 0.08); g.restore();
        },
        taxes(g, w, h) {             // a stack of gold coins
            for (let i = 0; i < 4; i++) { const y = h * (0.78 - i * 0.14);
                g.fillStyle = "#B8860B"; g.beginPath(); g.ellipse(w / 2, y + h * 0.04, w * 0.3, h * 0.11, 0, 0, 7); g.fill();
                g.fillStyle = "#FFD54F"; g.beginPath(); g.ellipse(w / 2, y, w * 0.3, h * 0.11, 0, 0, 7); g.fill(); }
            g.fillStyle = "#B8860B"; g.font = `800 ${Math.round(h * 0.16)}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", w / 2, h * 0.36);
        },
        complaints(g, w, h) {        // a megaphone
            g.fillStyle = "#ECEFF1"; g.beginPath(); g.moveTo(w * 0.28, h * 0.4); g.lineTo(w * 0.72, h * 0.16); g.lineTo(w * 0.72, h * 0.84); g.lineTo(w * 0.28, h * 0.6); g.closePath(); g.fill();
            g.fillStyle = "#E53935"; g.fillRect(w * 0.16, h * 0.38, w * 0.14, h * 0.24);
            g.strokeStyle = "#FFFFFF"; g.lineWidth = Math.max(3, w * 0.04); g.lineCap = "round";
            for (const k of [0, 1]) { g.beginPath(); g.arc(w * 0.72, h / 2, w * (0.12 + k * 0.1), -0.6, 0.6); g.stroke(); }
        },
    };
    [["permits", WN - 2.0], ["taxes", WN], ["complaints", WN + 2.0]].forEach(([id, x]) => {
        const r = D.paint("ico_" + id, 128, 128, (g, w, h) => { g.fillStyle = accent; g.fillRect(0, 0, w, h); ICON[id](g, w, h); });
        D.decal(r, 0.34, 0.34, x - 0.75, 2.45, cz + 0.085);
    });

    // ── the rope line in front of the windows (posts + red velvet; the lane is open at the lobby end) ──
    if (!low) {
        D.cluster("rope");
        const posts = [WN - 2.3, WN - 0.8, WN + 0.8, WN + 2.6], rz = 0.4;
        for (const x of posts) { D.cyl(0.13, 0.05, BRASS, x, 0.025, rz, { seg: 10 }); D.cyl(0.028, 0.9, BRASS, x, 0.47, rz, { seg: 6 }); D.sph(0.05, BRASS, x, 0.95, rz); }
        for (let i = 0; i < posts.length - 1; i++) {
            const a = posts[i], b = posts[i + 1], n = 6;
            for (let k = 0; k < n; k++) {                // (a sagging rope: short segments on a curve)
                const t0 = k / n, t1 = (k + 1) / n, y0 = 0.84 - Math.sin(t0 * Math.PI) * 0.1, y1 = 0.84 - Math.sin(t1 * Math.PI) * 0.1;
                const xa = a + (b - a) * t0, xb = a + (b - a) * t1;
                D.box(Math.hypot(xb - xa, y1 - y0) + 0.01, 0.04, 0.04, "#9E1B22", (xa + xb) / 2, (y0 + y1) / 2, rz, { rz: Math.atan2(y1 - y0, xb - xa) });
            }
        }
        D.col(posts[0] - 0.12, posts[posts.length - 1] + 0.12, rz - 0.08, rz + 0.08);
        const wait = D.paint("pleaseWait", 300, 160, (g, w, h) => {
            g.fillStyle = "#1F3A5F"; rrect(g, 0, 0, w, h, 14); g.fill();
            g.strokeStyle = BRASS; g.lineWidth = 6; rrect(g, 5, 5, w - 10, h - 10, 10); g.stroke();
            text(g, "PLEASE WAIT", w / 2, h * 0.36, 40, "#FFFFFF", { maxW: w * 0.85 });
            text(g, "to be called", w / 2, h * 0.7, 26, "#F4E3A1");
        });
        D.decal(wait, 0.5, 0.27, posts[0], 1.12, rz + 0.03);
        D.box(0.02, 0.2, 0.02, BRASS, posts[0], 1.0, rz);
    }

    // ── the walls: pilasters at the lobby's back corners + a crown moulding across the three rooms ──
    D.cluster("walls", { wall: true });
    for (const x of [LB - W / 2 + 0.2, WN - W / 2 + 0.2, WN + W / 2 - 0.2]) {
        D.box(0.3, WALL - 0.1, 0.1, "#F2ECDD", x, (WALL - 0.1) / 2, bz + 0.06);
        D.box(0.42, 0.2, 0.16, "#D8CCB0", x, 0.1, bz + 0.08);
        D.box(0.42, 0.16, 0.16, "#D8CCB0", x, WALL - 0.18, bz + 0.08);
    }
    D.box(x1 - (LB - W / 2 - W) - 0.1, 0.06, 0.04, BRASS, (x1 + LB - W / 2 - W) / 2, WALL - 0.24, bz + 0.06);

    // ── a gallery of past mayors on the lobby side of the wall into the windows hall ──
    const portrait = ([nm, yrs, deed], k) => D.paint("mayor" + k, 220, 300, (g, w, h) => {
        g.fillStyle = "#8D6E3C"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#C9A646"; g.fillRect(8, 8, w - 16, h - 16);
        const bg = ["#4E5D6C", "#5D4E6C", "#4E6C5D"][k % 3];
        g.fillStyle = bg; g.fillRect(18, 18, w - 36, h - 92);
        const cx = w / 2, cy = 120;
        g.fillStyle = "#2B2B2B"; g.beginPath(); g.ellipse(cx, cy + 90, 70, 50, 0, Math.PI, 0); g.fill();                    // (a dark suit)
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(cx - 14, cy + 42); g.lineTo(cx + 14, cy + 42); g.lineTo(cx, cy + 70); g.fill();
        g.fillStyle = ["#B71C1C", "#1A237E", "#1B5E20"][k % 3]; g.fillRect(cx - 5, cy + 48, 10, 28);
        g.fillStyle = "#F1C9A5"; g.beginPath(); g.ellipse(cx, cy, 34, 42, 0, 0, 7); g.fill();
        g.fillStyle = ["#9E9E9E", "#3E2723", "#E0E0E0"][k % 3]; g.beginPath(); g.ellipse(cx, cy - 30, 34, 16, 0, Math.PI, 0); g.fill();
        if (k === 1) { g.fillStyle = "#3E2723"; g.beginPath(); g.ellipse(cx, cy + 26, 26, 14, 0, 0, Math.PI); g.fill(); }          // (a beard)
        g.fillStyle = "#263238"; g.beginPath(); g.arc(cx - 12, cy - 4, 4, 0, 7); g.arc(cx + 12, cy - 4, 4, 0, 7); g.fill();
        g.strokeStyle = "#5D4037"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy + 12, 10, 0.2, Math.PI - 0.2); g.stroke();
        g.fillStyle = "#3E2A12"; g.fillRect(18, h - 72, w - 36, 54);
        text(g, nm, w / 2, h - 56, 18, "#F4E3A1", { maxW: w - 44 });
        text(g, `${yrs} · ${deed}`, w / 2, h - 32, 12, "#E8DDC4", { maxW: w - 44, weight: 600 });
    });
    PAST.forEach((p, k) => D.decal(portrait(p, k), 0.62, 0.85, LB + W / 2 - 0.08, 1.75, bz + 0.45 + k * 0.78, { ry: -Math.PI / 2 }));
    const gallery = D.paint("galleryTitle", 420, 70, (g, w, h) => { g.fillStyle = "#3E2A12"; rrect(g, 0, 0, w, h, 8); g.fill(); text(g, "OUR MAYORS (SO FAR)", w / 2, h / 2 + 2, 30, "#F4E3A1", { maxW: w * 0.9 }); });
    D.decal(gallery, 1.5, 0.25, LB + W / 2 - 0.08, 2.42, bz + 1.23, { ry: -Math.PI / 2 });

    // ── a wall clock over the windows (always five to five) ──
    const clock = D.paint("clock", 180, 180, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#FBF8F0"; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill();
        g.strokeStyle = "#4E3B2C"; g.lineWidth = 11; g.beginPath(); g.arc(c, c, c - 8, 0, 7); g.stroke();
        g.fillStyle = "#3E2723"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(c + Math.cos(a) * 62 - 3, c + Math.sin(a) * 62 - 3, 6, 6); }
        g.strokeStyle = "#3E2723"; g.lineCap = "round"; g.lineWidth = 7; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 30, c + 14); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 22, c - 54); g.stroke();
    });
    D.clock(WN, 2.6, bz + 0.04, 0, () => D.decal(clock, 0.5, 0.5, WN, 2.6, bz + 0.03));
    D.pool(LB, 0.3, 2.0); D.pool(WN, -0.4, 2.2);
    yield "dress";
    return D.finish();
}
