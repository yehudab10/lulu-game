// features/places/roadrooms-set.js — the roadside rooms, SET-DRESSED (ci/roomdress): Trooper Post 7 (+ its first-aid
// room), the Highway Traffic Court trailer, the Hatzalah garage, the Weigh Station and Doc-in-a-Box are box-built rooms
// (roadrooms.js, data in ROOMS); every one gets a wainscot + rail in its trim colour, a window by the hour, a clock, a
// ceiling light with pools on the floor, a doormat — and a few touches of its own (the post's badge mural + a flag, the
// trailer's fake-wood panelling + a seal behind the bench, Hatzalah's stripe + star-of-life + oxygen tanks, the first-aid
// red cross + a screen, the Weigh Station's scale readout + cones, the clinic's eye chart + its name). Static; drawn.
//
// Room coordinates (roadrooms.js): W 10 × D 7.2, back wall z = −3.6, side walls x = ±5, the open front z = +3.6 with the
// door at x = 3.2. Each room's own furniture boxes, people and ✋ spots stay where they are.
import * as THREE from "three";
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

const W = 10, D = 7.2, WALL = 3.0;
const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };

// per room: which wall + where along it the window and the clock go ("L" = x −5, "R" = x +5), + its own extras
const LAYOUT = {
    roadsideTrooper: { win: ["L", 1.6], clock: ["R", -1.2] },
    roadsideCourt: { win: ["R", 0.4], win2: ["L", 0.9], clock: ["R", -2.4] },
    roadsideHatzalah: { win: ["R", 1.6], clock: ["R", -1.0] },
    roadsideFirstAid: { win: ["L", 0.6], clock: ["R", -1.4] },
    roadsideWeigh: { win: ["L", 1.2], clock: ["R", -2.2] },
    roadsideClinic: { win: ["R", 0.8], clock: ["R", -1.4] },
};

export function dressRoad(rt, R) {
    const id = rt.def.id, L = LAYOUT[id] || { win: ["L", 1.0], clock: ["R", -1.0] };
    const D_ = dresser(rt), low = D_.low;
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const trim = R.trim, wainC = shade(R.wall, -0.12);
    const onWall = (side, z, y, w, h, rect, lit = false) => D_.decal(rect, w, h, (side === "L" ? -1 : 1) * (W / 2 - 0.02), y, z, { ry: side === "L" ? Math.PI / 2 : -Math.PI / 2, lit });

    // ── the walls: a wainscot + rail in the room's trim colour ──
    D_.cluster("walls", { wall: true });
    D_.box(W - 0.05, 0.95, 0.03, wainC, 0, 0.475, -D / 2 + 0.015); D_.box(W - 0.05, 0.06, 0.05, trim, 0, 0.97, -D / 2 + 0.025);
    for (const s of [-1, 1]) { D_.box(0.03, 0.95, D - 0.1, wainC, s * (W / 2 - 0.015), 0.475, 0); D_.box(0.05, 0.06, D - 0.1, trim, s * (W / 2 - 0.025), 0.97, 0); }

    // ── a window by the hour (+ its sill), a clock ──
    const win = D_.paint("window", 300, 240, (g, w, h) => windowView(g, w, h, hour, { frame: "#F3EEE2" }));
    for (const k of ["win", "win2"]) if (L[k]) { const [side, z] = L[k]; onWall(side, z, 1.95, 1.3, 1.05, win, true); D_.box(0.12, 0.06, 1.45, "#F3EEE2", (side === "L" ? -1 : 1) * (W / 2 - 0.05), 1.4, z); }
    const clock = D_.paint("clock", 140, 140, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#FBF8F0"; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill();
        g.strokeStyle = trim; g.lineWidth = 9; g.beginPath(); g.arc(c, c, c - 7, 0, 7); g.stroke();
        g.fillStyle = "#37474F"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(c + Math.cos(a) * 48 - 3, c + Math.sin(a) * 48 - 3, 6, 6); }
        g.strokeStyle = "#37474F"; g.lineCap = "round"; g.lineWidth = 6; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 22, c + 10); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 12, c - 42); g.stroke();
    });
    { const [side, z] = L.clock; D_.clock((side === "L" ? -1 : 1) * (W / 2 - 0.03), 2.35, z, side === "L" ? Math.PI / 2 : -Math.PI / 2, () => onWall(side, z, 2.35, 0.45, 0.45, clock)); }

    // ── a ceiling light (a panel on two rods) + pools, a doormat ──
    D_.glow(1.6, 0.05, 0.3, 0, WALL - 0.12, -0.6);
    D_.cluster("fixture", { wall: true, cast: false });
    D_.box(1.7, 0.07, 0.38, "#455A64", 0, WALL - 0.07, -0.6);
    D_.pool(0, -0.6, 2.6); D_.pool(-2.6, -1.8, 1.4); D_.pool(2.6, -1.8, 1.4);
    const mat = D_.paint("doormat", 300, 180, (g, w, h) => { g.fillStyle = "#3B3330"; rrect(g, 0, 0, w, h, 18); g.fill(); g.strokeStyle = "#5A4E48"; g.lineWidth = 8; rrect(g, 12, 12, w - 24, h - 24, 12); g.stroke(); text(g, "WIPE YOUR FEET", w / 2, h / 2 + 2, 30, "#9C8F86", { maxW: w * 0.84 }); });
    D_.decal(mat, 1.2, 0.72, 3.2, 0.014, 2.85, { rx: -Math.PI / 2 });

    // ── each room's own touches ──
    const EXTRA = {
        roadsideTrooper() {
            const mural = D_.paint("mural", 900, 220, (g, w, h) => {
                const bx = h / 2, by = h / 2, Rr = h * 0.42;
                g.fillStyle = "#C9962A"; g.beginPath(); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i * Math.PI / 7, r = i % 2 ? Rr * 0.78 : Rr; g.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); } g.closePath(); g.fill();
                g.fillStyle = "#263238"; g.beginPath(); g.arc(bx, by, Rr * 0.5, 0, 7); g.fill();
                text(g, "7", bx, by + 3, Rr * 0.7, "#E8B83A");
                text(g, "TROOPER POST 7", h + (w - h) / 2, h * 0.4, h * 0.34, "#263238", { maxW: (w - h) * 0.95 });
                text(g, "STATE POLICE · SINCE THE ROAD", h + (w - h) / 2, h * 0.76, h * 0.13, "#455A64", { maxW: (w - h) * 0.9, weight: 700 });
            });
            D_.decal(mural, 3.4, 0.83, -1.0, 2.2, -D / 2 + 0.02);
            D_.cluster("flag");
            D_.block(0.3, 0.05, 0.3, "#3E2F24", 2.6, 0, -3.2); D_.cyl(0.022, 2.2, "#C9A64B", 2.6, 1.12, -3.2, { seg: 6 }); D_.sph(0.045, "#E8C35A", 2.6, 2.25, -3.2);
            const flag = D_.paint("flag", 240, 170, (g, w, h) => { g.fillStyle = "#1F3A6B"; g.fillRect(0, 0, w, h); g.fillStyle = "#E8B83A"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 42; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.fill(); });
            D_.decal(flag, 0.62, 0.44, 2.94, 1.85, -3.19);
            D_.col(2.4, 2.8, -3.4, -3.0);
        },
        roadsideCourt() {
            const panel = D_.paint("panel", 256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? "#8D6E50" : "#7E6146"; g.fillRect(x, 0, 32, h); g.fillStyle = "rgba(40,25,10,0.4)"; g.fillRect(x, 0, 2, h); } g.fillStyle = "rgba(255,240,210,0.08)"; for (let i = 0; i < 30; i++) g.fillRect((i * 53) % w, (i * 37) % h, 14, 2); });
            for (let x = -4; x <= 4; x += 2) D_.decal(panel, 2.0, 1.9, x, 1.95, -D / 2 + 0.01);
            for (const s of [-1, 1]) for (let z = -2.7; z <= 2.7; z += 1.8) { if (Math.abs(z - (s > 0 ? 0.4 : 0.9)) < 0.8 || (s > 0 && Math.abs(z + 2.4) < 0.5)) continue; D_.decal(panel, 1.8, 1.9, s * (W / 2 - 0.02), 1.95, z, { ry: -s * Math.PI / 2 }); }
            const seal = D_.paint("seal", 256, 256, (g, w) => { const c = w / 2; g.fillStyle = "#C9A646"; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill(); g.fillStyle = "#22396B"; g.beginPath(); g.arc(c, c, c - 22, 0, 7); g.fill();
                g.strokeStyle = "#C9A646"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(c, c - 60); g.lineTo(c, c + 55); g.moveTo(c - 62, c - 38); g.lineTo(c + 62, c - 38); g.moveTo(c - 30, c + 55); g.lineTo(c + 30, c + 55); g.stroke();
                g.fillStyle = "#C9A646"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(c + s * 62, c + 6, 22, 7, 0, 0, Math.PI); g.fill(); } });
            D_.decal(seal, 0.9, 0.9, 0, 2.15, -D / 2 + 0.03);
        },
        roadsideHatzalah() {
            D_.cluster("walls");
            D_.box(W - 0.05, 0.22, 0.03, "#FF8F00", 0, 1.35, -D / 2 + 0.02); D_.box(W - 0.05, 0.06, 0.03, "#1565C0", 0, 1.52, -D / 2 + 0.02);
            for (const s of [-1, 1]) { D_.box(0.03, 0.22, D - 0.1, "#FF8F00", s * (W / 2 - 0.02), 1.35, 0); D_.box(0.03, 0.06, D - 0.1, "#1565C0", s * (W / 2 - 0.02), 1.52, 0); }
            const star = D_.paint("starOfLife", 256, 256, (g, w) => { const c = w / 2; g.fillStyle = "#1565C0"; for (let k = 0; k < 3; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 3); g.fillRect(-26, -110, 52, 220); g.restore(); }
                g.strokeStyle = "#FFFFFF"; g.lineWidth = 10; g.beginPath(); g.moveTo(c, c - 80); g.lineTo(c, c + 80); g.stroke(); g.beginPath(); g.arc(c + 10, c - 50, 14, Math.PI, 0); g.stroke(); });
            onWall("R", -0.6, 2.3, 0.9, 0.9, star);
            D_.cluster("tanks");
            for (let i = 0; i < 3; i++) { D_.cyl(0.11, 1.0, "#2E7D32", 2.35 + i * 0.25, 0.5, -3.35, { seg: 10 }); D_.cyl(0.04, 0.1, "#B0BEC5", 2.35 + i * 0.25, 1.05, -3.35, { seg: 6 }); }
            D_.col(2.22, 2.98, -3.5, -3.2);
        },
        roadsideFirstAid() {
            const cross = D_.paint("redCross", 200, 200, (g, w) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, w); g.fillStyle = "#C62828"; g.fillRect(w * 0.38, w * 0.12, w * 0.24, w * 0.76); g.fillRect(w * 0.12, w * 0.38, w * 0.76, w * 0.24); });
            onWall("R", 0.4, 2.1, 0.7, 0.7, cross);
            D_.cluster("screen");
            for (let i = 0; i < 3; i++) { const x = -0.65 + 0.02 * i, z = -2.75 + i * 0.5 - 0.5; D_.box(0.04, 1.55, 0.5, i % 2 ? "#CFE6EE" : "#B9DCE8", x, 0.95, z + 0.5, { ry: (i % 2 ? 0.25 : -0.25) }); D_.box(0.26, 0.19, 0.04, "#78909C", x, 0.095, z + 0.5); }      // (on its feet)
            D_.col(-0.85, -0.45, -3.0, -1.6);
        },
        roadsideWeigh() {
            const read = D_.paint("readout", 360, 150, (g, w, h) => { g.fillStyle = "#101418"; rrect(g, 0, 0, w, h, 12); g.fill(); g.strokeStyle = "#455A64"; g.lineWidth = 8; rrect(g, 4, 4, w - 8, h - 8, 10); g.stroke();
                text(g, "SCALE 1", w / 2, 30, 22, "#90A4AE"); text(g, "NICE", w / 2, 92, 66, "#FF5252", { font: "monospace" }); });
            onWall("R", 0.4, 2.0, 1.1, 0.46, read, true);
            const sign = D_.paint("allTrucks", 600, 140, (g, w, h) => { g.fillStyle = "#FDD835"; rrect(g, 0, 0, w, h, 12); g.fill(); g.strokeStyle = "#212121"; g.lineWidth = 8; rrect(g, 6, 6, w - 12, h - 12, 8); g.stroke();
                text(g, "ALL TRUCKS MUST STOP", w / 2, h * 0.4, 48, "#212121", { maxW: w * 0.9 }); text(g, "(people: optional)", w / 2, h * 0.76, 26, "#424242"); });
            D_.decal(sign, 2.2, 0.51, -0.6, 2.35, -D / 2 + 0.02);
            if (!low) { D_.cluster("cones"); for (const [x, y] of [[4.3, 0], [4.3, 0.16], [4.3, 0.32]]) { D_.cyl(0.2, 0.42, "#FF6D00", x, y + 0.21, 1.4, { seg: 10, r2: 0.04 }); D_.cyl(0.12, 0.06, "#FFFFFF", x, y + 0.2, 1.4, { seg: 10 }); } D_.block(0.44, 0.04, 0.44, "#E65100", 4.3, 0, 1.4); D_.col(4.05, 4.55, 1.15, 1.65); }
        },
        roadsideClinic() {
            const chart = D_.paint("eyechart", 200, 280, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); ["E", "F P", "T O Z", "L P E D", "P E C F D"].forEach((s, i) => text(g, s, w / 2, 34 + i * 50, 58 - i * 10, "#212121", { font: "Arial, sans-serif" })); });
            onWall("L", -1.6, 1.8, 0.5, 0.7, chart);
            const logo = D_.paint("logo", 760, 180, (g, w, h) => { g.fillStyle = "#00897B"; rrect(g, 0, 0, w, h, 20); g.fill();
                g.fillStyle = "#FFFFFF"; g.fillRect(40, h * 0.3, 90, h * 0.4); g.fillRect(65, h * 0.15, 40, h * 0.7);
                text(g, "DOC-IN-A-BOX", (w + 150) / 2, h * 0.42, h * 0.36, "#FFFFFF", { maxW: w - 200 }); text(g, "URGENT CARE · CARE MAY VARY", (w + 150) / 2, h * 0.76, h * 0.14, "#B2DFDB", { maxW: w - 200, weight: 700 }); });
            D_.decal(logo, 2.3, 0.55, -1.4, 2.33, -D / 2 + 0.02);
            // the humming vending machine gets its glass front + snacks; the green box becomes a potted plant
            const vend = D_.paint("vend", 200, 400, (g, w, h) => { g.fillStyle = "#B71C1C"; g.fillRect(0, 0, w, h);
                g.fillStyle = "#CFE8F2"; g.fillRect(14, 50, w * 0.66, h * 0.66); const C = ["#FFCA28", "#42A5F5", "#66BB6A", "#FF7043", "#AB47BC"];
                for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { g.fillStyle = C[(r + c) % 5]; g.fillRect(24 + c * 40, 62 + r * 50, 28, 30); }
                g.fillStyle = "#263238"; g.fillRect(w * 0.76, 90, w * 0.16, 110); g.fillStyle = "#111"; g.fillRect(24, h - 70, w * 0.6, 40);
                text(g, "SNACKS", w / 2, 26, 30, "#FFF59D"); });
            D_.decal(vend, 0.86, 1.8, 4.25, 0.95, -2.69);
            D_.cluster("plant");
            D_.block(0.72, 0.5, 0.72, "#B5653A", -4.3, 0, -3.1);
            for (const [dx, dy, dz, r] of [[0, 1.05, 0, 0.42], [0.18, 1.35, 0.1, 0.3], [-0.16, 1.3, -0.08, 0.32], [0.05, 1.6, 0, 0.24]]) D_.sph(r, dy > 1.3 ? "#4CAF50" : "#3F8F3F", -4.3 + dx, dy, -3.1 + dz);
        },
    };
    if (EXTRA[id]) EXTRA[id]();
    return D_.finish();
}
