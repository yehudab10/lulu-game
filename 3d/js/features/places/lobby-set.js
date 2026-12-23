// features/places/lobby-set.js — the courthouse LOBBY, SET-DRESSED (ci/roomdress): both towns' courthouses are the one
// Blender set (assets_places.py › build_court_lobby: Courtroom 2B's doors, the clerk's window, the docket board, two
// benches, the metal detector, the fountain, a flag, a portrait); this makes it read as a courthouse at a glance: a cream
// marble floor with a seal inlaid in it and a red runner to 2B, wood-panel mouldings + pilasters round the walls, a crown
// moulding, tall arched windows with the hour's sky, a felt-letter directory board, a second bench, flags flanking 2B,
// the x-ray belt + a tray stack + a rope line at security, a rack of forms, a clock, pools of light. Static.
//
// Room coordinates (three.js): back wall z = −4.5 (2B's doors in the middle), open (camera) side z = +4.5, left wall
// x = −7 (the exit door at z = 2.6), right wall x = +7.
import * as THREE from "three";
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

const WOOD = "#6D4C41", WOODD = "#4E342E", BRASS = "#C9A646", CREAM = "#EFE6D2", WALLC = "#E2D6BC";

export function* dressLobby(rt) {
    const D = dresser(rt), low = D.low;
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const name = String(rt.def.name || "the courthouse").replace(/^the\s+/i, "").toUpperCase();

    // ── the floor: cream marble with grey veins, 1 m slabs ──
    D.floor(-7, 7, -4.5, 4.5, 2.0, (g, p) => {
        const h = p / 2;
        for (const [x, y, c] of [[0, 0, "#EDE5D3"], [h, h, "#EDE5D3"], [h, 0, "#E2D8C2"], [0, h, "#E2D8C2"]]) {
            g.fillStyle = c; g.fillRect(x, y, h, h);
            g.strokeStyle = "rgba(120,110,95,0.22)"; g.lineWidth = 2;
            for (let k = 0; k < 3; k++) { g.beginPath(); let vx = x + ((k * 47 + y) % h), vy = y; g.moveTo(vx, vy);
                for (let s = 0; s < 6; s++) { vx += ((s * 31 + k * 17) % 21) - 10; vy += h / 6; g.lineTo(vx, vy); } g.stroke(); }
        }
        g.strokeStyle = "rgba(90,80,70,0.4)"; g.lineWidth = 3;
        g.strokeRect(1, 1, h - 2, h - 2); g.strokeRect(h + 1, 1, h - 2, h - 2); g.strokeRect(1, h + 1, h - 2, h - 2); g.strokeRect(h + 1, h + 1, h - 2, h - 2);
    }, { rough: 0.32 });
    yield "dress";
    // the red runner from the middle of the hall to 2B's doors, brass-edged
    const runner = D.paint("runner", 128, 512, (g, w, h) => {
        g.fillStyle = "#8E1F24"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#C9A646"; g.fillRect(0, 0, 8, h); g.fillRect(w - 8, 0, 8, h);
        g.fillStyle = "#6E1418"; g.fillRect(14, 0, 6, h); g.fillRect(w - 20, 0, 6, h);
        g.fillStyle = "rgba(255,210,140,0.18)"; for (let y = 20; y < h; y += 40) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 16, y + 16); g.lineTo(w / 2, y + 32); g.lineTo(w / 2 - 16, y + 16); g.fill(); }
    });
    D.decal(runner, 1.5, 4.2, 0, 0.015, -2.35, { rx: -Math.PI / 2 });
    yield "dress";
    // the seal inlaid in the floor (scales of justice)
    const seal = D.paint("floorSeal", 512, 512, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#5D4037"; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill();
        g.fillStyle = "#EFE6D2"; g.beginPath(); g.arc(c, c, c - 26, 0, 7); g.fill();
        g.strokeStyle = BRASS; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 90, 0, 7); g.stroke();
        g.strokeStyle = "#5D4037"; g.lineWidth = 12; g.lineCap = "round";
        g.beginPath(); g.moveTo(c, c - 110); g.lineTo(c, c + 100); g.moveTo(c - 110, c - 70); g.lineTo(c + 110, c - 70); g.moveTo(c - 50, c + 100); g.lineTo(c + 50, c + 100); g.stroke();
        g.lineWidth = 5;
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * 110, c - 70); g.lineTo(c + s * 140, c + 10); g.moveTo(c + s * 110, c - 70); g.lineTo(c + s * 80, c + 10); g.stroke();
            g.fillStyle = "#5D4037"; g.beginPath(); g.ellipse(c + s * 110, c + 12, 38, 12, 0, 0, Math.PI); g.fill(); }
        g.font = "800 34px Fredoka, Arial, sans-serif"; g.fillStyle = "#5D4037"; g.textAlign = "center"; g.textBaseline = "middle";
        const ring = (s, a0, flip) => { const n = s.length, step = 0.13; [...s].forEach((ch, i) => { const a = a0 + (i - (n - 1) / 2) * step * (flip ? -1 : 1);
            g.save(); g.translate(c + Math.cos(a) * (c - 58), c + Math.sin(a) * (c - 58)); g.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2)); g.fillText(ch, 0, 0); g.restore(); }); };
        ring("JUSTICE", -Math.PI / 2, false); ring("EVENTUALLY", Math.PI / 2, true);
    });
    D.decal(seal, 2.6, 2.6, 0, 0.016, 0.9, { rx: -Math.PI / 2 });

    // ── the walls: raised panel mouldings above the wainscot, pilasters, a crown moulding (all hug the walls) ──
    D.cluster("walls", { wall: true });
    const frame = (x0, x1, y0, y1, z, axis) => {          // (a raised panel outline on the back wall (axis "z") or a side wall)
        const t = 0.045, c = "#CDBF9F";
        if (axis === "z") { D.box(x1 - x0, t, 0.03, c, (x0 + x1) / 2, y0, z); D.box(x1 - x0, t, 0.03, c, (x0 + x1) / 2, y1, z); D.box(t, y1 - y0, 0.03, c, x0, (y0 + y1) / 2, z); D.box(t, y1 - y0, 0.03, c, x1, (y0 + y1) / 2, z); }
        else { D.box(0.03, t, x1 - x0, c, z, y0, (x0 + x1) / 2); D.box(0.03, t, x1 - x0, c, z, y1, (x0 + x1) / 2); D.box(0.03, y1 - y0, t, c, z, (y0 + y1) / 2, x0); D.box(0.03, y1 - y0, t, c, z, (y0 + y1) / 2, x1); }
    };
    for (const [a, b] of [[-6.75, -5.5], [-4.65, -3.3], [5.85, 6.8]]) frame(a, b, 1.55, 3.6, -4.48, "z");
    frame(-2.5, -1.1, 1.55, 3.6, -6.98, "x");
    frame(0.65, 1.55, 1.55, 3.6, 6.98, "x");
    yield "dress";
    // pilasters (flat columns with a base + a capital) on the back wall
    for (const x of [-5.1, -1.95, 1.95, 5.5]) {
        D.box(0.42, 4.1, 0.12, "#E8DDC4", x, 2.15, -4.44);
        D.box(0.56, 0.32, 0.18, "#CDBF9F", x, 0.16, -4.42);
        D.box(0.58, 0.22, 0.2, "#CDBF9F", x, 4.1, -4.41);
        for (const dx of [-0.11, 0, 0.11]) D.box(0.035, 3.4, 0.02, "#D6C9AC", x + dx, 2.2, -4.375);
    }
    yield "dress";
    // the crown moulding round the top + a gilded line
    D.box(13.98, 0.22, 0.14, "#CDBF9F", 0, 4.42, -4.43);
    D.box(13.98, 0.03, 0.15, BRASS, 0, 4.29, -4.42);
    for (const s of [-1, 1]) { D.box(0.14, 0.22, 8.98, "#CDBF9F", s * 6.93, 4.42, 0); D.box(0.15, 0.03, 8.98, BRASS, s * 6.92, 4.29, 0); }

    // ── tall arched windows with the hour's sky (lit) ──
    const win = D.paint("archWin", 220, 480, (g, w, h) => {
        g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.clip();
        windowView(g, w, h, hour, { blinds: false, frame: "#F3EEE2" });
        g.restore();
        g.strokeStyle = "#F3EEE2"; g.lineWidth = 14; g.beginPath(); g.moveTo(3, h); g.lineTo(3, w / 2); g.arc(w / 2, w / 2, w / 2 - 3, Math.PI, 0); g.lineTo(w - 3, h); g.stroke();
        g.lineWidth = 7; for (const y of [0.42, 0.68]) { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); }
    });
    const WINS = [[-6.965, -3.45, Math.PI / 2], [-6.965, -0.2, Math.PI / 2], [6.965, -3.65, -Math.PI / 2], [6.965, 2.3, -Math.PI / 2]];
    for (const [x, z, ry] of WINS) {
        D.decal(win, 1.0, 2.2, x, 2.75, z, { ry, lit: true });
        D.box(0.14, 0.07, 1.2, "#E8DDC4", x + Math.sign(-x) * 0.05, 1.62, z);         // (the sill)
    }

    // ── the directory board (felt + white letters behind glass, a brass frame) on the back wall right of 2B ──
    const dir = D.paint("directory", 420, 400, (g, w, h) => {
        g.fillStyle = "#1C1C1E"; g.fillRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,0.03)"; for (let y = 6; y < h; y += 12) g.fillRect(0, y, w, 4);          // (the felt's grooves)
        text(g, "DIRECTORY", w / 2, 34, 34, "#F4E3A1", { maxW: w * 0.8 });
        const rows = [["COURTROOM 2B", "↑"], ["CLERK OF COURT", "←"], ["SMALL CLAIMS", "2B"], ["BIG CLAIMS", "2B"], ["TRAFFIC — TUESDAYS", "2B"], ["JURY ASSEMBLY", "B1"], ["LOST & FOUND", "A HERRING"], ["SNACKS", "NO"]];
        rows.forEach(([a, b], i) => { const y = 82 + i * 39;
            text(g, a, 22, y, 24, "#F2F2F2", { align: "left", weight: 700, maxW: w * 0.62, font: "monospace" });
            text(g, b, w - 22, y, 24, "#F2F2F2", { align: "right", weight: 700, maxW: w * 0.3, font: "monospace" }); });
    });
    D.decal(dir, 1.3, 1.24, 2.95, 2.35, -4.43);
    D.cluster("walls");
    D.box(1.44, 0.07, 0.06, BRASS, 2.95, 3.0, -4.44); D.box(1.44, 0.07, 0.06, BRASS, 2.95, 1.7, -4.44);
    D.box(0.07, 1.37, 0.06, BRASS, 2.24, 2.35, -4.44); D.box(0.07, 1.37, 0.06, BRASS, 3.66, 2.35, -4.44);
    D.glass(1.34, 1.26, 0.02, 2.95, 2.35, -4.4);

    // a big clock high above the clerk
    const clock = D.paint("clock", 200, 200, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#FBF8F0"; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill();
        g.strokeStyle = WOODD; g.lineWidth = 12; g.beginPath(); g.arc(c, c, c - 8, 0, 7); g.stroke();
        g.fillStyle = "#3E2723"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(c + Math.cos(a) * 72 - 4, c + Math.sin(a) * 72 - 4, 8, 8); }
        g.strokeStyle = "#3E2723"; g.lineCap = "round"; g.lineWidth = 8; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 30, c - 32); g.stroke();
        g.lineWidth = 5; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 6, c - 70); g.stroke();
        text(g, "ALWAYS LATE", c, c + 40, 15, "#8D6E63", { weight: 700 });
    });
    D.clock(4.75, 3.7, -4.42, 0, () => D.decal(clock, 0.7, 0.7, 4.75, 3.7, -4.44));

    // ── 2B's doors flanked by two more flags ──
    D.cluster("flags");
    const flagA = D.paint("flagGold", 200, 280, (g, w, h) => {
        g.fillStyle = "#1F3A6B"; g.fillRect(0, 0, w, h);
        g.fillStyle = BRASS; g.fillRect(0, h - 26, w, 26);
        g.fillStyle = "#F4E3A1"; g.beginPath(); g.arc(w / 2, h * 0.4, 44, 0, 7); g.fill();
        g.strokeStyle = "#1F3A6B"; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h * 0.4 - 30); g.lineTo(w / 2, h * 0.4 + 28); g.moveTo(w / 2 - 30, h * 0.4 - 16); g.lineTo(w / 2 + 30, h * 0.4 - 16); g.stroke();
        g.fillStyle = "rgba(0,0,0,0.16)"; for (let x = w * 0.15; x < w; x += w * 0.3) g.fillRect(x, 0, w * 0.08, h);
    });
    for (const x of [-1.55, 1.55]) {
        D.block(0.32, 0.06, 0.32, WOODD, x, 0, -4.15);
        D.cyl(0.022, 2.7, BRASS, x, 1.38, -4.15, { seg: 6 });
        D.sph(0.05, "#E8C35A", x, 2.76, -4.15);
        D.decal(flagA, 0.5, 0.72, x + Math.sign(x) * 0.27, 2.25, -4.12);
        D.col(x - 0.2, x + 0.2, -4.35, -3.95);
    }

    // ── a third bench along the back wall under the directory ──
    D.cluster("bench");
    D.block(1.7, 0.08, 0.46, WOOD, 2.95, 0.42, -4.12);
    D.box(1.7, 0.5, 0.06, WOOD, 2.95, 0.82, -4.33, { rx: -0.1 });
    for (const dx of [-0.75, 0.75]) D.block(0.07, 0.42, 0.42, WOODD, 2.95 + dx, 0, -4.12);
    D.col(2.05, 3.85, -4.45, -3.85);

    // ── the walk-through metal detector (ci/homedress, the coordinator 2026-12-05): the Blender set's detector was two 0.5 m
    //    deep slabs facing ±z, so from the door (she looks along +x) it read as one flat grey wall filling a third of the
    //    view. Its triangles are cut out of the set's merged mesh here and a proper arch stands in their place, turned to
    //    face the door (bags through the x-ray, then you through the arch): two slim posts with grille panels, a top bar
    //    with a light strip (green, a red lamp), a tray table + a bin, the guard's stanchion rope. The set's colliders
    //    (detL / detR) move to the new posts; the ✋ spot stays where it was.
    detectorArch(D, rt, low);

    // ── security: the x-ray belt beside the detector, a tray stack, a rope line ──
    D.cluster("security");
    D.block(1.3, 0.72, 0.62, "#B0BEC5", 3.35, 0, 3.05);
    D.box(1.0, 0.5, 0.66, "#78909C", 3.35, 0.97, 3.05);
    D.box(1.32, 0.04, 0.5, "#263238", 3.35, 0.735, 3.05);
    for (const dx of [-0.35, -0.12, 0.12, 0.35]) D.box(0.02, 0.36, 0.6, "#37474F", 3.35 + dx, 1.08, 3.39);
    D.col(2.65, 4.05, 2.7, 3.4);
    if (!low) {
        for (let i = 0; i < 4; i++) D.box(0.42, 0.06, 0.3, "#5F6B74", 2.4, 0.06 + i * 0.065, 3.2, { ry: (i % 2) * 0.08 });
        D.col(2.15, 2.65, 3.0, 3.4);
        // a rope line: brass stanchions + red velvet
        const posts = [[5.9, 3.9], [5.9, 2.4], [6.5, 3.9]];
        for (const [x, z] of posts) { D.cyl(0.13, 0.05, BRASS, x, 0.025, z, { seg: 10 }); D.cyl(0.03, 0.9, BRASS, x, 0.47, z, { seg: 6 }); D.sph(0.05, BRASS, x, 0.95, z); }
        D.col(5.82, 6.58, 2.32, 3.98);
        for (const [[x0, z0], [x1, z1]] of [[posts[0], posts[1]], [posts[0], posts[2]]]) {
            const L = Math.hypot(x1 - x0, z1 - z0);
            D.box(0.04, 0.04, L, "#9E1B22", (x0 + x1) / 2, 0.82, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0) });
        }
        const sign = D.paint("traySign", 260, 200, (g, w, h) => {
            g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 14); g.fill();
            g.fillStyle = "#1F3A6B"; g.fillRect(0, 0, w, 50);
            text(g, "IN THE TRAY", w / 2, 26, 28, "#FFFFFF");
            ["KEYS · PHONE · COINS", "BELT · KUGEL", "ATTITUDE"].forEach((s, i) => text(g, s, w / 2, 82 + i * 40, 24, "#263238", { maxW: w * 0.9 }));
        });
        D.cyl(0.02, 1.2, "#90A4AE", 2.0, 0.6, 3.75, { seg: 5 }); D.cyl(0.12, 0.03, "#90A4AE", 2.0, 0.015, 3.75, { seg: 10 });
        D.decal(sign, 0.52, 0.4, 2.0, 1.36, 3.77);
        D.col(1.88, 2.12, 3.63, 3.87);
    }

    // ── a rack of forms by the clerk (left wall) + a waste bin + a second plant by the exit ──
    D.cluster("forms");
    D.box(0.12, 1.0, 0.9, WOOD, -6.92, 1.6, 0.85);
    const forms = D.paint("forms", 180, 200, (g, w, h) => {
        const cols = ["#FFF59D", "#F8BBD0", "#B3E5FC", "#C8E6C9", "#FFE0B2", "#FFFFFF"];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = 10 + c * 86, y = 8 + r * 64;
            g.fillStyle = cols[r * 2 + c]; g.fillRect(x, y, 76, 56);
            g.fillStyle = "rgba(0,0,0,0.25)"; for (let k = 0; k < 4; k++) g.fillRect(x + 8, y + 10 + k * 10, 54 - (k % 2) * 14, 3);
            text(g, ["27-A", "27-B", "28", "JURY", "APPEAL", "?"][r * 2 + c], x + 38, y + 49, 13, "#3E2723", { weight: 800 }); }
    });
    D.decal(forms, 0.82, 0.9, -6.855, 1.6, 0.85, { ry: Math.PI / 2 });
    if (!low) {
        D.cyl(0.17, 0.42, "#6D4C41", -6.55, 0.21, -0.75, { seg: 10, r2: 0.19 });
        D.col(-6.75, -6.35, -0.95, -0.55);
        D.cyl(0.22, 0.4, "#BF6B3A", -6.5, 0.2, 4.0, { seg: 10, r2: 0.27 });
        D.sph(0.48, "#3F8F3F", -6.5, 0.95, 4.0, { sy: 1.25 });
        D.sph(0.3, "#4CAF50", -6.35, 1.35, 3.9);
        D.col(-6.8, -6.2, 3.7, 4.3);
    }

    // ── pools of light under the tubes, two more fixtures over the back ──
    for (const x of [-4.2, 4.2]) { D.glow(1.6, 0.05, 0.2, x, 4.3, -3.0); D.cluster("fixtures", { wall: true, cast: false }); D.box(1.7, 0.08, 0.3, "#5D4037", x, 4.36, -3.0); }
    for (const [x, z, r] of [[-3.8, 0, 2.4], [3.8, 0, 2.4], [-4.2, -3.0, 1.6], [4.2, -3.0, 1.6], [0, -2.6, 1.8]]) D.pool(x, z, r);

    // (the lobby's own name on the back wall over the portrait — the town's courthouse)
    const plaque = D.paint("plaque", 640, 96, (g, w, h) => {
        g.fillStyle = "#2B1B10"; rrect(g, 0, 0, w, h, 10); g.fill();
        g.strokeStyle = BRASS; g.lineWidth = 5; rrect(g, 5, 5, w - 10, h - 10, 8); g.stroke();
        text(g, name, w / 2, h / 2 + 2, h * 0.46, "#F4E3A1", { maxW: w * 0.92 });
    });
    D.decal(plaque, 2.5, 0.38, -3.5, 3.95, -4.46);
    yield "dress";
    return D.finish();
}

/** The walk-through arch (see dressLobby). Room metres: centred on the ✋ spot (4.8, 2.0) — she stands IN it —, the opening along x. */
function detectorArch(D, rt, low) {
    const cx = 4.8, cz = 2.0, half = 0.6, H = 2.15, pd = 0.3, pw = 0.11;       // (the opening 0.86 m, as wide as the old detector's)
    // 1 · cut the old detector out of the set (CLMetal triangles in its box; its two lamps)
    try {
        const box = { x0: 4.1, x1: 5.5, y0: -0.05, y1: 2.5, z0: 2.55, z1: 3.25 };
        const v = new THREE.Vector3(), c = new THREE.Vector3();
        rt.set.scene.updateMatrixWorld(true);
        rt.set.scene.traverse(o => {
            if (!o.isMesh || !o.material || o.userData.detCut) return;
            const nm = o.material.name || "";
            if (nm === "NeonDetRed" || nm === "NeonDetGreen") { o.visible = false; return; }
            if (nm !== "CLMetal" || !o.geometry.index) return;
            const g = o.geometry.clone(); rt.own(g);
            const pos = g.attributes.position, idx = g.index.array, keep = [];
            for (let i = 0; i < idx.length; i += 3) {
                c.set(0, 0, 0);
                for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(o.matrixWorld); c.add(v); }
                c.multiplyScalar(1 / 3);
                if (c.x > box.x0 && c.x < box.x1 && c.y > box.y0 && c.y < box.y1 && c.z > box.z0 && c.z < box.z1) continue;
                keep.push(idx[i], idx[i + 1], idx[i + 2]);
            }
            g.setIndex(keep); o.geometry = g; o.userData.detCut = true;
        });
    } catch (e) { console.error("[places] detector cut", e); }
    // 2 · the arch
    D.cluster("detector", { cast: false });
    const PANEL = "#D9DEE2", EDGE = "#8C979F", DARK = "#4A555D";
    for (const s of [-1, 1]) {
        const z = cz + s * half;
        D.block(pw + 0.06, 0.08, pd + 0.08, DARK, cx, 0, z);                                   // the foot
        D.block(pw, H, pd, PANEL, cx, 0.08, z);                                                 // the post
        for (const ex of [-1, 1]) D.block(0.025, H, 0.03, EDGE, cx + ex * (pw / 2 + 0.005), 0.08, z - s * pd / 2 * 0);
        for (let i = 0; i < 9; i++) D.box(pw + 0.01, 0.018, pd - 0.08, "#AEB7BE", cx, 0.45 + i * 0.16, z);   // the grille
        D.box(0.02, 0.36, 0.14, "#263238", cx - pw / 2 - 0.006, 1.32, z);                       // a keypad panel (door side)
    }
    D.box(pw + 0.04, 0.2, 2 * half + pd, PANEL, cx, H + 0.18, cz);                              // the top bar
    D.box(pw + 0.05, 0.03, 2 * half + pd + 0.02, EDGE, cx, H + 0.07, cz);
    D.box(pw + 0.05, 0.03, 2 * half + pd + 0.02, EDGE, cx, H + 0.29, cz);
    if (!low) {
        D.glow(0.012, 0.05, 2 * half - 0.1, cx - pw / 2 - 0.03, H + 0.18, cz);                 // the light strip
        D.glowBall(0.045, cx - pw / 2 - 0.03, H + 0.18, cz - half - 0.06);
    }
    const label = D.paint("detLabel", 300, 60, (g, w, h) => { g.fillStyle = "#263238"; g.fillRect(0, 0, w, h); text(g, "WALK THROUGH · ONE AT A TIME", w / 2, h / 2, 22, "#FFD54F", { maxW: w * 0.92 }); });
    D.decal(label, 0.95, 0.16, cx - pw / 2 - 0.035, H + 0.18, cz + 0.08, { ry: -Math.PI / 2 });
    // the tray table + a grey bin on it (past the arch), a waste basket
    D.cluster("security");          // (the x-ray belt's cluster: no extra draw)
    { const tx = 5.45, tz = 3.0;              // (behind the arch, clear of the bailiff at (6.2, 1.9) + the rope line)
      D.box(0.62, 0.04, 0.45, "#90A4AE", tx, 0.78, tz);
      for (const [dx, dz] of [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]]) D.block(0.03, 0.76, 0.03, "#607D8B", tx + dx, 0, tz + dz);
      D.box(0.42, 0.08, 0.3, "#546E7A", tx - 0.04, 0.84, tz + 0.02, { ry: 0.08 });
      D.box(0.12, 0.02, 0.05, "#FFD54F", tx - 0.08, 0.89, tz); D.box(0.06, 0.025, 0.1, "#212121", tx + 0.06, 0.89, tz + 0.03);   // keys, a phone
      D.cyl(0.13, 0.32, "#455A64", tx + 0.2, 0.16, tz + 0.42, { r2: 0.15, seg: 12 });
      D.col(tx - 0.33, tx + 0.33, tz - 0.25, tz + 0.25, "detTable"); }
    // re-aim the set's colliders at the new posts
    for (const col of rt.cols) {
        const s = col.id === "detL" ? -1 : col.id === "detR" ? 1 : 0;
        if (!s) continue;
        const z = cz + s * half;
        col.x0 = cx - pw / 2 - 0.04; col.x1 = cx + pw / 2 + 0.04; col.z0 = z - pd / 2 - 0.02; col.z1 = z + pd / 2 + 0.02;
    }
}
