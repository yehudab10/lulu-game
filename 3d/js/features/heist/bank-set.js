// features/heist/bank-set.js — the bank's lobby, SET-DRESSED (ci/roomdress): both towns' banks are the one Blender room
// (assets_heist.py › build_bank_interior: the teller counter behind glass, the velvet line, the vault, the napping guard,
// a bench, a plant, the founder); this makes it read as an old-money bank at a glance: the bank's name in gold over the
// tellers, raised wall panels + pilasters + a crown, a deposit-slip island with chained pens, a TODAY'S RATES board (by
// realestate's mortgage desk), tall windows, brass pendant lamps with pools of light, a red runner from the door, a security
// camera that watches the vault. Static.
//
// Room coordinates (three.js): back wall z = −5 (the tellers on the left, the vault on the right), the open side z = +5,
// left wall x = −8 (the exit door at z = 2.8), right wall x = +8.
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

const WOOD = "#6D4C41", WOODD = "#4E342E", BRASS = "#C9A646", GREEN = "#1F4D3A";

export function* dressBank(rt) {
    const D = dresser(rt), low = D.low;
    D.hasClock();          // (the set has its own brass clock over the tellers: features/alive mustn't hang a second one)
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const name = String(rt.def.name || "the bank").replace(/^the\s+/i, "").toUpperCase();

    // ── the bank's name in gold over the tellers ──
    const banner = D.paint("bankName", 1024, 150, (g, w, h) => {
        g.fillStyle = GREEN; rrect(g, 0, 0, w, h, 14); g.fill();
        g.strokeStyle = BRASS; g.lineWidth = 8; rrect(g, 7, 7, w - 14, h - 14, 10); g.stroke();
        text(g, name, w / 2, h * 0.42, h * 0.42, "#F4E3A1", { maxW: w * 0.9 });
        text(g, "EST. 1911 · YOUR MONEY IS SAFE · MOSTLY", w / 2, h * 0.78, h * 0.15, "#CDE3D6", { maxW: w * 0.8, weight: 700 });
    });
    D.decal(banner, 5.6, 0.82, -3.6, 4.02, -4.94);

    // ── the walls: raised panels above the wainscot, pilasters, a crown moulding ──
    D.cluster("walls", { wall: true });
    const frameZ = (x0, x1, y0, y1, z) => { const c = "#C7B892", t = 0.05; D.box(x1 - x0, t, 0.03, c, (x0 + x1) / 2, y0, z); D.box(x1 - x0, t, 0.03, c, (x0 + x1) / 2, y1, z); D.box(t, y1 - y0, 0.03, c, x0, (y0 + y1) / 2, z); D.box(t, y1 - y0, 0.03, c, x1, (y0 + y1) / 2, z); };
    const frameX = (z0, z1, y0, y1, x) => { const c = "#C7B892", t = 0.05; D.box(0.03, t, z1 - z0, c, x, y0, (z0 + z1) / 2); D.box(0.03, t, z1 - z0, c, x, y1, (z0 + z1) / 2); D.box(0.03, y1 - y0, t, c, x, (y0 + y1) / 2, z0); D.box(0.03, y1 - y0, t, c, x, (y0 + y1) / 2, z1); };
    frameZ(0.95, 2.3, 1.35, 3.3, -4.97);
    frameX(-4.6, -2.6, 1.35, 3.3, -7.97); frameX(0.4, 1.9, 1.35, 3.3, -7.97);
    frameX(-4.6, -2.8, 1.35, 3.3, 7.97);
    for (const x of [-7.65, 0.65, 7.65]) {
        D.box(0.42, 4.5, 0.12, "#E6DAC0", x, 2.25, -4.94);
        D.box(0.56, 0.3, 0.18, "#C7B892", x, 0.15, -4.92);
        D.box(0.58, 0.24, 0.2, "#C7B892", x, 4.48, -4.91);
        for (const dx of [-0.11, 0, 0.11]) D.box(0.035, 3.8, 0.02, "#D3C6A7", x + dx, 2.3, -4.875);
    }
    D.box(15.98, 0.24, 0.14, "#C7B892", 0, 4.66, -4.93);
    D.box(15.98, 0.04, 0.15, BRASS, 0, 4.52, -4.92);
    for (const s of [-1, 1]) { D.box(0.14, 0.24, 9.98, "#C7B892", s * 7.93, 4.66, 0); D.box(0.15, 0.04, 9.98, BRASS, s * 7.92, 4.52, 0); }

    // ── tall windows on the right wall (the hour's sky) ──
    const win = D.paint("tallWin", 220, 440, (g, w, h) => {
        g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.clip();
        windowView(g, w, h, hour, { blinds: false, frame: "#EFE6D2" }); g.restore();
        g.strokeStyle = "#EFE6D2"; g.lineWidth = 14; g.beginPath(); g.moveTo(3, h); g.lineTo(3, w / 2); g.arc(w / 2, w / 2, w / 2 - 3, Math.PI, 0); g.lineTo(w - 3, h); g.stroke();
    });
    for (const z of [-1.0, 2.2]) { D.decal(win, 1.0, 2.0, 7.965, 2.65, z, { ry: -Math.PI / 2, lit: true }); D.box(0.14, 0.07, 1.2, "#E6DAC0", 7.93, 1.62, z); }

    // ── TODAY'S RATES board (right wall, between the windows, behind realestate's mortgage desk at x 4.6) ──
    const rates = D.paint("rates", 360, 300, (g, w, h) => {
        g.fillStyle = "#14231B"; g.fillRect(0, 0, w, h);
        g.strokeStyle = BRASS; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
        text(g, "TODAY'S RATES", w / 2, 36, 32, "#F4E3A1", { maxW: w * 0.85 });
        [["SAVINGS", "0.01%"], ["CHECKING", "CHECK"], ["CD (12 MO)", "SOON"], ["LOLLIPOPS", "FREE"], ["PATIENCE", "100%"]].forEach(([a, b], i) => {
            const y = 88 + i * 44;
            text(g, a, 24, y, 24, "#E8F5E9", { align: "left", weight: 700, font: "monospace" });
            text(g, b, w - 24, y, 24, "#FFD54F", { align: "right", weight: 700, font: "monospace" });
        });
    });
    D.decal(rates, 1.1, 0.92, 7.965, 2.35, 0.6, { ry: -Math.PI / 2 });

    // ── a red runner from the door along the front ──
    const runner = D.paint("runner", 512, 96, (g, w, h) => {
        g.fillStyle = "#8E1F24"; g.fillRect(0, 0, w, h);
        g.fillStyle = BRASS; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
        g.fillStyle = "#6E1418"; g.fillRect(0, 12, w, 5); g.fillRect(0, h - 17, w, 5);
    });
    D.decal(runner, 7.0, 1.2, -4.3, 0.012, 2.8, { rx: -Math.PI / 2 });

    // ── the deposit-slip island (a marble-topped writing desk, chained pens, slips) ──
    D.cluster("island");
    { const x = 1.6, z = 0.7;
      D.block(1.5, 0.95, 0.55, WOOD, x, 0, z);
      D.box(1.62, 0.06, 0.66, "#E9E2D2", x, 0.98, z);
      D.box(1.4, 0.12, 0.08, WOODD, x, 0.08, z + 0.3); D.box(1.4, 0.12, 0.08, WOODD, x, 0.08, z - 0.3);
      if (!low) {
          for (const dx of [-0.45, 0.45]) {
              D.box(0.26, 0.012, 0.18, "#FFF8E1", x + dx, 1.018, z - 0.05, { ry: dx > 0 ? 0.1 : -0.08 });
              D.cyl(0.03, 0.04, BRASS, x + dx + 0.18, 1.03, z + 0.15, { seg: 8 });
              D.box(0.13, 0.012, 0.012, "#263238", x + dx + 0.1, 1.03, z + 0.12, { ry: 0.6 });
          }
          D.box(0.4, 0.2, 0.18, "#DCCFB6", x, 1.11, z + 0.15);                // (the slips' rack)
      }
      D.col(x - 0.82, x + 0.82, z - 0.34, z + 0.34); }

    // ── a security camera watching the vault (top of the back wall, right) ──
    if (!low) {
        D.cluster("camera");
        D.box(0.08, 0.3, 0.08, "#ECEFF1", 7.6, 4.15, -4.9);
        D.box(0.42, 0.18, 0.2, "#ECEFF1", 7.45, 3.95, -4.72, { ry: 0.6, rx: 0.35 });
        D.cyl(0.06, 0.06, "#212121", 7.27, 3.9, -4.6, { seg: 8, rx: Math.PI / 2 - 0.35, ry: 0.6 });
        D.glow(0.04, 0.04, 0.02, 7.55, 4.02, -4.62);
    }

    // ── brass pendant lamps (globes) + pools of light ──
    D.cluster("pendants", { wall: true, cast: false });
    for (const [x, z] of [[-3.6, -0.4], [1.6, 0.7], [-3.6, 2.6]]) {
        D.cyl(0.012, 1.05, BRASS, x, 4.28, z, { seg: 4 });
        D.cyl(0.14, 0.08, BRASS, x, 3.74, z, { seg: 10 });
        D.glowBall(0.2, x, 3.52, z);
    }
    for (const [x, z, r] of [[-3.6, -0.4, 2.2], [1.6, 0.7, 1.8], [-3.6, 2.6, 1.6], [4.6, -3.2, 1.8]]) D.pool(x, z, r);
    yield "dress";
    return D.finish();
}
