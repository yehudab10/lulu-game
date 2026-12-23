// features/wallst/street.js — 💹 GELT STREET OUTSIDE (landing 2): what stands on ci/tunnel's lots (ctx.manhattan.plots()) —
// the exchange's columns, Nickel & Dime's awning, Chutzpah Capital's glass tower, the Fairness Commission's grey block, the
// First Minivan Tower, THE STUBBORN GOAT on Kugel Green — the kerb carts (a knish, a coffee, a shoe shine, the Shmooze:
// coin SINKS), the doors (walked into, open 7 am – 9 pm, shut on Shabbos / Yom Tov — the door says so), and THE PEOPLE BY
// THE HOUR (the morning rush up from the tunnel side, the lunch line at the carts, the closing-bell drift back, a street
// nearly empty at night and on Shabbos) on homes' skinned crowd + its thin far figure, positions a pure function of the
// shared clock. Built on `manhattan:built` into ctx.manhattan.root() (town-local metres), dropped with it.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { Geo } from "../farm/geo.js";
import { sayAt } from "../world/places.js";
import { buyExtra } from "../garage/buy.js";
import { choose, say } from "../../core/dialog.js";
import { bell, busy, board, isShut, hourNow } from "./clock.js";
import { ROOMS, NAMES, CARTS, MKT } from "./data.js";
import { STANDS } from "./hooks.js";
import { whoIs, GREET, lineFor } from "./who.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
/** Our lots (ci/tunnel's ids) → our room keys. */
export const LOT_ROOM = { exchange: "exchange", brokerage: "broker", fund: "fund", regulator: "regulator", bank: "bank" };
const FACE = { e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1] };
/** The carts on ci/tunnel's kerbs (kerb id → which stand). */
export const CART_AT = { gelt1: "knish", gelt2: "coffee", gelt3: "shine", bway1: "news", broke1: "coffee", plaza1: "knish" };
const VENDOR = { knish: "Moe (knishes)", coffee: "Esti (coffee + pretzels)", shine: "Shloimy (shoe shine)", news: "Faigy (the newsstand)" };
export const ST = { built: false, root: null, group: null, glass: null, doors: [], carts: [], walkers: [], rigs: null, said: 0, force: {}, err: null, tris: 0 };

// ── the atlas: every sign on the street in one canvas (one draw) ──
const ATL = { w: 1024, h: 1024, regions: {}, canvas: null, tex: null };
function region(id, x, y, w, h, draw) { ATL.regions[id] = { x, y, w, h, draw }; }
region("exchange", 0, 0, 1024, 128, (g, w, h) => { g.fillStyle = "#e8e0cc"; g.fillRect(0, 0, w, h); g.fillStyle = "#3e2f1c"; g.font = `700 ${h * 0.5}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GELT STREET EXCHANGE", w / 2, h * 0.55); });
region("broker", 0, 128, 1024, 128, (g, w, h) => { g.fillStyle = "#1b5e20"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd54f"; g.font = `700 ${h * 0.44}px Fredoka, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NICKEL & DIME", w / 2, h * 0.38); g.fillStyle = "#fff"; g.font = `500 ${h * 0.2}px Fredoka, Arial`; g.fillText("a brokerage for beginners · we don't give advice, we give pamphlets", w / 2, h * 0.8); });
region("fund", 0, 256, 1024, 96, (g, w, h) => { g.fillStyle = "#111"; g.fillRect(0, 0, w, h); g.fillStyle = "#e0e0e0"; g.font = `600 ${h * 0.5}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHUTZPAH CAPITAL", w / 2, h / 2); });
region("regulator", 0, 352, 1024, 96, (g, w, h) => { g.fillStyle = "#cfd8dc"; g.fillRect(0, 0, w, h); g.fillStyle = "#263238"; g.font = `700 ${h * 0.42}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE FAIRNESS COMMISSION", w / 2, h * 0.42); g.font = `500 ${h * 0.2}px Arial`; g.fillText("window 1 of 1 · see something fishy? 1-800-NU-SHOYN", w / 2, h * 0.82); });
region("bank", 0, 448, 1024, 96, (g, w, h) => { g.fillStyle = "#2e3b2f"; g.fillRect(0, 0, w, h); g.fillStyle = "#e6c766"; g.font = `700 ${h * 0.46}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE FIRST MINIVAN TOWER", w / 2, h / 2); });
region("goat", 0, 544, 512, 192, (g, w, h) => { g.fillStyle = "#3e2f1c"; g.fillRect(0, 0, w, h); g.fillStyle = "#e6c766"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.2}px Georgia, serif`; g.fillText("THE STUBBORN GOAT", w / 2, h * 0.24); g.font = `500 ${h * 0.11}px Georgia, serif`; g.fillText("It doesn't go up. It doesn't go down.", w / 2, h * 0.55); g.fillText("It just stands there and eats your portfolio.", w / 2, h * 0.75); });
for (const [i, [id, txt, bg]] of [["knish", "KNISHES", "#c62828"], ["coffee", "COFFEE · PRETZELS", "#4e342e"], ["shine", "SHOE SHINE", "#37474f"], ["news", "THE SHMOOZE", "#1a237e"]].entries())
    region("cart_" + id, 512, 544 + i * 64, 512, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `700 ${h * 0.5}px Fredoka, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2); });
region("residences", 512, 912, 512, 96, (g, w, h) => { g.fillStyle = "#101010"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a227"; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#e6c766"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${h * 0.42}px Georgia, serif`; g.fillText("THE RESIDENCES · 70", w / 2, h * 0.54); });
// (ci/highlife, more residences) the side doors' signs: the one-bedroom's, the Ticker Lofts', the Crown's canopy
region("shaft", 512, 848, 512, 64, (g, w, h) => { g.fillStyle = "#4e342e"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffe0b2"; g.font = `700 ${h * 0.46}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("APARTMENTS · RING THE SUPER", w / 2, h * 0.54); });
region("lofts", 0, 736, 512, 64, (g, w, h) => { g.fillStyle = "#212121"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb300"; g.font = `800 ${h * 0.62}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TICKER LOFTS", w / 2, h * 0.54); });
region("crown", 0, 912, 512, 96, (g, w, h) => { g.fillStyle = "#004d40"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a227"; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#ffe082"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${h * 0.42}px Georgia, serif`; g.fillText("♛ THE CROWN", w / 2, h * 0.54); });
region("boiler", 0, 848, 512, 64, (g, w, h) => { g.fillStyle = "#1a237e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `700 ${h * 0.42}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SHTICK & SONS · 2ND FL.", w / 2, h / 2); });
region("ticker", 0, 800, 1024, 48, (g, w, h) => { g.fillStyle = "#0d1110"; g.fillRect(0, 0, w, h); g.font = `700 ${h * 0.62}px "Courier New", monospace`; g.textBaseline = "middle"; let x = 8; for (const r of board().rows) { const s = `${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}  `; g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(s, x, h / 2); x += g.measureText(s).width; if (x > w) break; } });
function atlas() {
    if (ATL.tex) return ATL.tex;
    const c = ATL.canvas = document.createElement("canvas"); c.width = ATL.w; c.height = ATL.h;
    const g = c.getContext("2d");
    for (const r of Object.values(ATL.regions)) { g.save(); g.translate(r.x, r.y); r.draw(g, r.w, r.h); g.restore(); }
    ATL.tex = new THREE.CanvasTexture(c); ATL.tex.colorSpace = THREE.SRGBColorSpace; ATL.tex.anisotropy = 4;
    return ATL.tex;
}
const uvOf = id => { const r = ATL.regions[id]; return [r.x / ATL.w, 1 - (r.y + r.h) / ATL.h, (r.x + r.w) / ATL.w, 1 - r.y / ATL.h]; };

/** A lot's frame: the front faces f (out to the street), u runs along the front (left → right, looking at the door). */
function frame(P) {
    const [fx, fz] = FACE[P.facing] || [0, -1], ux = -fz, uz = fx;
    const hw = ((fx ? P.z1 - P.z0 : P.x1 - P.x0)) / 2, dep = (fx ? P.x1 - P.x0 : P.z1 - P.z0);
    // the front line: the lot's edge on the facing side; b = metres OUT from it (negative = into the lot)
    const fx0 = fx > 0 ? P.x1 : fx < 0 ? P.x0 : (P.x0 + P.x1) / 2, fz0 = fz > 0 ? P.z1 : fz < 0 ? P.z0 : (P.z0 + P.z1) / 2;
    const cx = fx ? fx0 : (P.x0 + P.x1) / 2, cz = fz ? fz0 : (P.z0 + P.z1) / 2;
    const at = (a, b) => ({ x: cx + ux * a + fx * b, z: cz + uz * a + fz * b });
    return { fx, fz, ux, uz, hw, dep, at, rot: Math.atan2(fx, fz) };
}
/** A box in the lot's frame: a0…a1 along the front, y0…y1, b0…b1 out from the front line. */
function fbox(G, F, a0, a1, y0, y1, b0, b1, color) { const c = F.at((a0 + a1) / 2, (b0 + b1) / 2); G.rbox(c.x, y0, c.z, F.rot, Math.abs(a1 - a0), y1 - y0, Math.abs(b1 - b0), color); }
/** A sign quad on the front (facing out), a0…a1 × y0…y1 at b. */
function fsign(T, F, id, a0, a1, y0, y1, b) {
    const A = F.at(a0, b), B = F.at(a1, b), uv = uvOf(id);
    // (seen from the street, a1 is on the viewer's LEFT: the text's left edge goes there)
    T.face([B.x, y0, B.z], [A.x, y0, A.z], [A.x, y1, A.z], [B.x, y1, B.z], [uv[0], uv[1], uv[2], uv[3]]);
}
/** A band of windows on a face (glass, vertex-coloured; lit from inside at night). */
function fwindows(GL, F, a0, a1, y0, y1, b, rows, cols, color = "#9fc3df") {
    const wa = (a1 - a0) / cols, hy = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) fbox(GL, F, a0 + c * wa + wa * 0.15, a0 + (c + 1) * wa - wa * 0.15, y0 + r * hy + hy * 0.2, y0 + (r + 1) * hy - hy * 0.15, b - 0.05, b + 0.06, color);
}
/** The other three faces, the ones the side streets look at (they were blank walls as big as a house: ci/polish-away). Windows in
 *  bays + a pier between bays, from b1 (behind the front) back to b0; one box right through the building does both sides. */
function sides(G, GL, F, hw, b0, b1, y0, y1, pier, glass = "#9fc3df", floor = 4.2) {
    const D = b1 - b0, nb = Math.max(2, Math.round(D / 5)), bw = D / nb, nr = Math.max(1, Math.floor((y1 - y0) / floor)), fh = (y1 - y0) / nr, na = Math.max(2, Math.round(2 * hw / 6)), aw = 2 * hw / na;
    for (let r = 0; r < nr; r++) { const ya = y0 + r * fh + fh * 0.22, yb = y0 + (r + 1) * fh - fh * 0.2;
        for (let k = 0; k < nb; k++) fbox(GL, F, -hw - 0.05, hw + 0.05, ya, yb, b0 + k * bw + bw * 0.22, b0 + (k + 1) * bw - bw * 0.22, glass);
        for (let k = 0; k < na; k++) fbox(GL, F, -hw + k * aw + aw * 0.22, -hw + (k + 1) * aw - aw * 0.22, ya, yb, b0 - 0.05, b0 + 0.2, glass); }
    for (let k = 0; k <= nb; k++) fbox(G, F, -hw - 0.22, hw + 0.22, 0, y1, b0 + k * bw - 0.28, b0 + k * bw + 0.28, pier);
    for (let k = 0; k <= na; k++) fbox(G, F, -hw + k * aw - 0.28, -hw + k * aw + 0.28, 0, y1, b0 - 0.22, b0 + 0.2, pier);
}
/** Solid circles round a building's footprint (the town's colliders are circles). */
function ringCols(out, P, inset = 1) {
    const x0 = P.x0 + inset, x1 = P.x1 - inset, z0 = P.z0 + inset, z1 = P.z1 - inset, step = 3.2, r = 1.9;
    for (let x = x0; x <= x1; x += step) { out.push([x, z0, r]); out.push([x, z1, r]); }
    for (let z = z0; z <= z1; z += step) { out.push([x0, z, r]); out.push([x1, z, r]); }
    // (the middle too: big footprints are solid all through)
    for (let x = x0 + step * 2; x < x1 - step; x += step * 2.5) for (let z = z0 + step * 2; z < z1 - step; z += step * 2.5) out.push([x, z, 2.6]);
}

// ── the buildings ──
function exchange(G, GL, T, P, cols) {
    const F = frame(P), hw = F.hw - 1, D = F.dep - 1, H = 24, B = "#e8e0cc";
    fbox(G, F, -hw, hw, 0, H, -D, -6, B);                                     // the mass, set back behind the portico
    fbox(G, F, -hw, hw, H, H + 1.2, -D, -6, "#d9cfb8");                        // the cornice
    fbox(G, F, -hw * 0.8, hw * 0.8, 0, 1.6, -6, 0, "#d9cfb8");                // the podium
    for (let k = 0; k < 3; k++) fbox(G, F, -hw * 0.6, hw * 0.6, 0, 1.2 - 0.4 * k, k * 0.5, (k + 1) * 0.5, "#cfc4ab");          // the steps, down to the sidewalk
    const nc = 6, span = hw * 1.3;
    for (let i = 0; i < nc; i++) { const a = -span / 2 + i * span / (nc - 1), c = F.at(a, -3); G.prim("cyl12", c.x, 1.6, c.z, 0, 0.9, 15, 0.9, "#f1ebdd"); G.prim("cyl12", c.x, 1.6, c.z, 0, 1.15, 0.6, 1.15, "#d9cfb8"); G.prim("cyl12", c.x, 16.0, c.z, 0, 1.15, 0.6, 1.15, "#d9cfb8"); }
    fbox(G, F, -hw * 0.8, hw * 0.8, 16.6, 19.6, -6, 0.2, B);                   // the entablature
    fsign(T, F, "exchange", -hw * 0.6, hw * 0.6, 17.3, 19.0, 0.25);
    // the pediment: a low triangle; in it, our own relief — a giant coin with a kugel on it (no mark, no flag)
    { const L = F.at(-hw * 0.8, 0.1), R = F.at(hw * 0.8, 0.1), M = F.at(0, 0.1), L2 = F.at(-hw * 0.8, -6), R2 = F.at(hw * 0.8, -6), M2 = F.at(0, -6);
      G.poly([[L.x, 19.6, L.z], [R.x, 19.6, R.z], [M.x, 24.5, M.z]], "#e8e0cc", true); G.poly([[L.x, 19.6, L.z], [M.x, 24.5, M.z], [M2.x, 24.5, M2.z], [L2.x, 19.6, L2.z]], "#d9cfb8", true); G.poly([[M.x, 24.5, M.z], [R.x, 19.6, R.z], [R2.x, 19.6, R2.z], [M2.x, 24.5, M2.z]], "#d9cfb8", true);
      const c = F.at(0, 0.25); G.disc(c.x, 21.4, c.z, 1.6, 0, "#c9a227", 16); }
    // the doors between the middle columns + windows down the sides
    fbox(G, F, -2.2, 2.2, 1.6, 7.5, -6.05, -5.9, "#3e2723");
    fwindows(GL, F, -hw + 2, hw - 2, 3, 15, -5.9, 2, 7, "#cfe3ec");
    sides(G, GL, F, hw, -D, -7, 2.4, 21, "#d9cfb8", "#cfe3ec", 6);
    // the bell's little balcony over the door (a gold rail) — the same bell rings inside
    fbox(G, F, -3, 3, 15.2, 15.4, -6, -4.6, "#c9a227");
    ringCols(cols, P, 1.2);
}
function brokerage(G, GL, T, P, cols) {
    const F = frame(P), hw = F.hw - 1, D = F.dep - 2, H = 12;
    fbox(G, F, -hw, hw, 0, H, -D, 0, "#a1887f");
    fbox(G, F, -hw, hw, H, H + 0.8, -D, 0.3, "#8d6e63");
    fbox(GL, F, -hw + 1.5, hw - 1.5, 0.4, 3.6, -0.1, 0.05, "#bfe3f2");        // the shop window
    fbox(G, F, -1.1, 1.1, 0, 3.0, -0.15, 0.08, "#3e2723");                     // the door
    // the green awning (slanting out over the sidewalk)
    { const a0 = -hw + 1, a1 = hw - 1, A = F.at(a0, 0), B = F.at(a1, 0), A2 = F.at(a0, 2.2), B2 = F.at(a1, 2.2);
      G.quad([A.x, 4.6, A.z], [B.x, 4.6, B.z], [B2.x, 3.8, B2.z], [A2.x, 3.8, A2.z], "#2e7d32", true); }
    fsign(T, F, "broker", -hw + 2, hw - 2, 4.8, 6.6, 0.12);
    fsign(T, F, "ticker", -hw + 2, hw - 2, 3.0, 3.4, 0.1);                     // the ticker in the window
    fwindows(GL, F, -hw + 1, hw - 1, 7, H - 0.5, 0.05, 2, 6);
    sides(G, GL, F, hw, -D, -0.6, 1.0, H - 0.6, "#8d6e63");
    // the side door up to the second floor (Shtick & Sons Securities — the boiler room) + its little sign
    fbox(G, F, hw - 3.6, hw - 2.4, 0, 2.8, -0.15, 0.08, "#1a237e"); fsign(T, F, "boiler", hw - 4.2, hw - 1.8, 2.95, 3.5, 0.12);
    ringCols(cols, P, 1.5);
}
function fundTower(G, GL, T, P, cols) {
    const F = frame(P), hw = F.hw - 2, D = F.dep - 4, H = 70;
    fbox(GL, F, -hw, hw, 4, H, -D, -2, "#2f4f6f");                             // the glass (dark, blue)
    for (let a = -hw; a <= hw + 0.01; a += hw / 4) fbox(G, F, a - 0.2, a + 0.2, 4, H, -2.1, -1.85, "#b0bec5");   // the mullions
    for (let y = 8; y < H; y += 4) fbox(G, F, -hw, hw, y, y + 0.25, -2.1, -1.85, "#90a4ae");
    fbox(G, F, -hw, hw, 0, 4, -D, -3, "#263238");                              // the lobby floor (set back)
    fbox(GL, F, -hw + 1, hw - 1, 0.2, 3.8, -3.05, -2.9, "#d7eef7");
    fbox(G, F, -hw - 0.3, hw + 0.3, H, H + 1.2, -D - 0.3, -1.7, "#cfd8dc");
    sides(G, GL, F, hw, -D, -3.2, 0.4, 4, "#37474f", "#d7eef7");
    for (let y = 8; y < H; y += 4) fbox(G, F, -hw - 0.12, hw + 0.12, y, y + 0.25, -D - 0.12, -2.3, "#90a4ae");      // (the floor lines go all round)
    fsign(T, F, "fund", -5, 5, 4.4, 5.4, -1.8);
    ringCols(cols, P, 2);
}
function regulator(G, GL, T, P, cols) {
    const F = frame(P), hw = F.hw - 1.5, D = F.dep - 3, H = 16;
    fbox(G, F, -hw, hw, 0, H, -D, 0, "#9e9e9e");
    fbox(G, F, -hw, hw, H, H + 0.6, -D, 0.2, "#8a8a8a");
    for (let y = 4; y < H - 1; y += 4) fbox(GL, F, -hw + 1, hw - 1, y, y + 1.6, -0.05, 0.08, "#b0bec5");   // ribbon windows
    sides(G, GL, F, hw, -D, -0.6, 0.8, H - 0.4, "#8a8a8a", "#b0bec5");
    fbox(G, F, -1.2, 1.2, 0, 3.0, -0.1, 0.1, "#455a64");
    fbox(G, F, -3, 3, 3.2, 3.4, 0, 1.6, "#757575");                            // a flat little canopy
    fsign(T, F, "regulator", -7, 7, 3.6, 5.1, 0.12);
    ringCols(cols, P, 1.5);
}
function bankTower(G, GL, T, P, cols) {
    const F = frame(P), hw = F.hw - 2, D = F.dep - 4, H = 55;
    fbox(G, F, -hw, hw, 0, H, -D, -1, "#d7ccb6");
    for (let a = -hw + 3; a < hw - 2; a += 3.4) fbox(GL, F, a - 0.9, a + 0.9, 8, H - 4, -0.95, -0.85, "#b3c7d6");   // tall window slots
    fbox(G, F, -hw - 0.5, hw + 0.5, 0, 7, -D, -0.2, "#c8bca6");                // the stone base
    sides(G, GL, F, hw, -D, -1.6, 8, H - 4, "#cbbfa7", "#b3c7d6", 6.8);
    sides(G, GL, F, hw + 0.5, -D, -0.8, 1.2, 6.6, "#bbae97", "#cfe3ec", 5.4);
    fbox(GL, F, -4, 4, 0.2, 5.5, -0.25, -0.1, "#cfe3ec");
    fbox(G, F, -hw * 0.6, hw * 0.6, H, H + 6, -D * 0.8, -3, "#c9a227");       // the gold crown
    G.prim("cone4", F.at(0, -D / 2).x, H + 6, F.at(0, -D / 2).z, Math.PI / 4, hw * 0.5, 8, hw * 0.5, "#c9a227");
    fsign(T, F, "bank", -7, 7, 5.8, 6.9, -0.1);
    ringCols(cols, P, 2);
}
/** THE STUBBORN GOAT on Kugel Green: our own animal and joke (a bronze goat, a little tie, a plaque). */
function goat(G, T, P, cols) {
    const cx = P.door ? P.door.x : (P.x0 + P.x1) / 2, cz = P.door ? P.door.z : (P.z0 + P.z1) / 2, Z = "#8d6e3c", Zd = "#6d5330";
    G.box(cx - 2.2, cx + 2.2, 0, 1.4, cz - 1.4, cz + 1.4, "#9e9e9e");          // the plinth
    G.box(cx - 1.6, cx + 1.4, 2.6, 3.9, cz - 0.7, cz + 0.7, Z);                // body
    for (const [dx, dz] of [[-1.3, -0.5], [-1.3, 0.5], [1.1, -0.5], [1.1, 0.5]]) G.box(cx + dx - 0.18, cx + dx + 0.18, 1.4, 2.7, cz + dz - 0.18, cz + dz + 0.18, Zd);
    G.box(cx + 1.3, cx + 2.2, 3.6, 4.6, cz - 0.4, cz + 0.4, Z);                // head
    G.prim("cone", cx + 1.6, 4.5, cz - 0.25, 0, 0.12, 0.9, 0.12, "#5d4037", 0, [0, -0.5]); G.prim("cone", cx + 1.6, 4.5, cz + 0.25, 0, 0.12, 0.9, 0.12, "#5d4037", 0, [0, 0.5]);
    G.prim("cone", cx + 2.05, 3.2, cz, 0, 0.14, 0.5, 0.14, Zd, 0, [Math.PI, 0]);   // the beard
    G.box(cx + 1.25, cx + 1.4, 2.9, 3.7, cz - 0.12, cz + 0.12, "#b71c1c");     // the little tie
    G.box(cx - 2.2, cx - 1.6, 3.4, 3.6, cz - 0.08, cz + 0.08, Zd);             // the tail
    { const y0 = 0.25, y1 = 1.15, a = cz - 1.0, b = cz + 1.0, x = cx + 2.25, uv = uvOf("goat"); T.face([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], [uv[0], uv[1], uv[2], uv[3]]); }
    for (const dz of [-6, 6]) { G.box(cx - 2.5, cx + 2.5, 0.42, 0.5, cz + dz - 0.3, cz + dz + 0.3, "#6d4c41"); G.box(cx - 2.4, cx - 2.2, 0, 0.42, cz + dz - 0.25, cz + dz + 0.25, "#424242"); G.box(cx + 2.2, cx + 2.4, 0, 0.42, cz + dz - 0.25, cz + dz + 0.25, "#424242"); }
    cols.push([cx, cz, 2.6]);
    return { x: cx + 3.6, z: cz };
}
/** A kerb cart (or a stand): a box on wheels, an umbrella, its sign; the vendor stands behind it. */
function cart(G, T, K, kind) {
    const [fx, fz] = FACE[K.facing] || [0, 1], ux = -fz, uz = fx, x = K.x + fx * 0.8, z = K.z + fz * 0.8, rot = Math.atan2(fx, fz);
    const col = { knish: "#c62828", coffee: "#6d4c41", shine: "#37474f", news: "#1a237e" }[kind];
    if (kind === "news") {
        G.rbox(x, 0, z, rot, 3.2, 2.4, 1.6, "#283593"); G.rbox(x, 2.4, z, rot, 3.6, 0.2, 2.0, "#1a237e");
        G.rbox(x + fx * 0.82, 0.9, z + fz * 0.82, rot, 2.8, 0.5, 0.1, "#eeeeee");        // the papers on the rack
    } else if (kind === "shine") {
        G.rbox(x, 0, z, rot, 1.6, 0.5, 1.2, "#5d4037"); G.rbox(x - fx * 0.3, 0.5, z - fz * 0.3, rot, 1.4, 0.8, 0.5, "#6d4c41"); G.rbox(x - fx * 0.35, 1.3, z - fz * 0.35, rot, 1.4, 0.12, 0.6, "#3e2723");
        for (const s of [-0.35, 0.35]) G.rbox(x + ux * s + fx * 0.35, 0.5, z + uz * s + fz * 0.35, rot, 0.25, 0.12, 0.4, "#212121");
    } else {
        G.rbox(x, 0.35, z, rot, 2.0, 1.0, 1.1, "#eceff1"); G.rbox(x, 1.35, z, rot, 2.1, 0.08, 1.2, col);
        for (const s of [-0.8, 0.8]) G.prim("cyl", x + ux * s, 0, z + uz * s, 0, 0.28, 0.08, 0.28, "#212121", 0, [0, Math.PI / 2]);
        G.prim("cyl", x, 1.4, z, 0, 0.04, 1.6, 0.04, "#9e9e9e"); G.prim("cone", x, 2.9, z, 0, 1.4, 0.5, 1.4, col); G.prim("cone", x, 3.0, z, 0, 1.3, 0.4, 1.3, "#ffffff");
    }
    // its sign (facing the sidewalk)
    const A = { x: x + fx * (kind === "news" ? 0.83 : 0.6) - ux * 0.9, z: z + fz * (kind === "news" ? 0.83 : 0.6) - uz * 0.9 }, B = { x: A.x + ux * 1.8, z: A.z + uz * 1.8 }, uv = uvOf("cart_" + kind), y0 = kind === "news" ? 1.6 : kind === "shine" ? 1.45 : 0.85, y1 = y0 + 0.36;
    T.face([B.x, y0, B.z], [A.x, y0, A.z], [A.x, y1, A.z], [B.x, y1, B.z], [uv[0], uv[1], uv[2], uv[3]]);
    return { id: K.id, kind, x, z, fx, fz, vx: x - fx * 1.2, vz: z - fz * 1.2, ry: rot };
}

/** Build everything on the lots into `root` (town-local). → { group, cols: [[x, z, r]], doors, carts, tris } */
export function buildStreet(root) {
    const M = ctx.manhattan, plots = M && M.plots ? M.plots() : [], kerbs = M && M.kerbs ? M.kerbs() : [];
    const G = new Geo(74), GL = new Geo(75), T = new Geo(76), cols = [], doors = [], carts = [];
    const byId = {}; for (const P of plots) byId[P.id] = P;
    const B = { exchange, brokerage, fund: fundTower, regulator, bank: bankTower };
    for (const id of Object.keys(B)) {
        const P = byId[id];
        if (!P || (P.owner && P.owner !== "wallst") || !P.claim("wallst")) continue;
        B[id](G, GL, T, P, cols);
        const [fx, fz] = FACE[P.facing] || [0, -1];
        if (P.door) { const out = id === "exchange" ? 2.4 : 1.4; doors.push({ id, room: LOT_ROOM[id], x: P.door.x + fx * out, z: P.door.z + fz * out, fx, fz, name: NAMES[LOT_ROOM[id]] }); }
        if (id === "brokerage") { const F = frame(P), a = F.at(F.hw - 1 - 3.0, 1.4); doors.push({ id: "boiler", room: "boiler", x: a.x, z: a.z, fx, fz, name: "Shtick & Sons (2nd floor)" }); }
        // (roadmap 77 B) the Gevaldik Grill on the bank tower's ground floor (a red door + an awning), the Stubborn Goat bar
        // beside the Fairness Commission (a green door) — side doors near each lot's left end, the rooms in grill.js
        // (roadmap 77 C, ci/highlife) THE RESIDENCES: a stone portal at the fund tower's left end, a gold-edged canopy over the
        // walk, a black door — the penthouse's own way in (wallst/penthouse.js); Ruben the doorman stands beside it (outside.js)
        if (id === "fund") {
            const F = frame(P), a0 = -F.hw + 6.5;
            // the residences' stone face: a pale limestone bay rising out of frame with window rows (the tower reads as a tower
            // from the walk), brass bands, then the portal + the canopy out over the walk (all in the street's merged geometry)
            fbox(G, F, a0 - 2.4, a0 + 3.7, 0, 30, -3.0, -0.35, "#d6cfc2");
            for (let y = 4.5; y < 30; y += 3.2) fbox(G, F, a0 - 2.4, a0 + 3.7, y, y + 0.18, -0.36, -0.2, "#bfb6a6");
            fwindows(GL, F, a0 - 2.0, a0 + 3.3, 4.8, 29.5, -0.33, 8, 4, "#a9c4d6");
            for (const s of [a0 - 2.5, a0 + 3.8]) fbox(G, F, s - 0.12, s + 0.12, 0, 30, -3.0, -0.2, "#c9a227");
            fbox(G, F, a0 - 0.5, a0 + 1.8, 0, 3.4, -0.4, -0.05, "#37474f");                 // the portal (out to the lot's front)
            fbox(G, F, a0, a0 + 1.3, 0, 2.8, -0.08, 0.06, "#101010"); fbox(G, F, a0 + 0.6, a0 + 0.7, 0, 2.8, 0.06, 0.09, "#c9a227");
            fbox(G, F, a0 - 1.6, a0 + 2.9, 3.0, 3.18, -0.05, 3.0, "#1c1c1c"); fbox(G, F, a0 - 1.6, a0 + 2.9, 3.18, 3.66, 2.9, 3.02, "#c9a227"); fsign(T, F, "residences", a0 - 1.1, a0 + 2.4, 3.22, 3.62, 3.04);
            for (const s of [a0 - 1.5, a0 + 2.8]) fbox(G, F, s - 0.05, s + 0.05, 0, 3.0, 2.85, 2.95, "#c9a227");   // the canopy's brass poles
            fbox(G, F, a0 - 1.6, a0 + 2.9, 0, 0.02, -0.05, 3.0, "#7b1f1f");                 // the red carpet under it
            fbox(G, F, a0 + 0.25, a0 + 1.05, 2.86, 2.98, 0.05, 0.1, "#c9a227");             // the brass plate ("70")
            const a = F.at(a0 + 0.65, 1.4), m = F.at(a0 + 2.3, 0.7);
            doors.push({ id: "penthouse", room: "penthouse", x: a.x, z: a.z, fx, fz, name: "Chutzpah Tower — the residences", home: true,
                man: { x: m.x, z: m.z, ry: Math.atan2(fx, fz), name: "Ruben (the doorman)", colors: { Top: "#1a237e", Bottom: "#1a237e", Hair: "#424242" } } });
        }
        // (ci/highlife, "more than one penthouse") three more residences' doors, each with its own man beside it (outside.js
        // makes him): the one-bedroom's brown side door at Nickel & Dime's left end · the Ticker Lofts' brick entrance at the
        // Exchange's right end (the mass stands back behind the portico: a little vestibule comes out to the walk) · the
        // Crown's glass door + green-and-gold canopy at the bank tower's right end (the duplex is up under the gold crown)
        if (id === "brokerage") {
            const F = frame(P), a0 = -F.hw + 3.5;
            fbox(G, F, a0, a0 + 1.2, 0, 2.6, -0.15, 0.1, "#5d4037"); fbox(G, F, a0 + 0.95, a0 + 1.05, 1.2, 1.3, 0.1, 0.14, "#c9a227");
            fbox(G, F, a0 - 0.2, a0 + 1.4, 2.6, 2.72, -0.15, 0.4, "#3e2723"); fsign(T, F, "shaft", a0 - 1.1, a0 + 2.3, 2.76, 3.24, 0.13);
            for (const k of [0, 1, 2]) fbox(G, F, a0 + 1.5, a0 + 1.75, 1.1 + k * 0.28, 1.3 + k * 0.28, -0.12, 0.12, "#e0e0e0");      // the buzzers
            const a = F.at(a0 + 0.6, 1.4), m = F.at(a0 + 2.4, 0.8);
            doors.push({ id: "resShaft", room: "resShaft", x: a.x, z: a.z, fx, fz, name: "The apartments upstairs (ring the super)", home: true,
                man: { x: m.x, z: m.z, ry: Math.atan2(fx, fz), name: "Mr. Feivish (the super)", colors: { Top: "#6d4c41", Bottom: "#37474f", Hair: "#757575" } } });
        }
        if (id === "exchange") {
            const F = frame(P), a0 = F.hw - 5.2;
            fbox(G, F, a0 - 0.8, a0 + 2.1, 0, 3.8, -6.0, -0.3, "#a5543a"); fbox(G, F, a0 - 0.9, a0 + 2.2, 3.8, 4.0, -6.0, -0.2, "#7b3a26");
            fbox(G, F, a0, a0 + 1.3, 0, 2.8, -0.42, -0.2, "#212121"); fbox(GL, F, a0 + 0.15, a0 + 1.15, 1.6, 2.6, -0.2, -0.16, "#cfe3ec");
            fsign(T, F, "lofts", a0 - 0.75, a0 + 2.05, 2.92, 3.76, -0.18);
            const a = F.at(a0 + 0.65, 1.4), m = F.at(a0 + 2.6, 0.8);
            doors.push({ id: "resLoft", room: "resLoft", x: a.x, z: a.z, fx, fz, name: "The Ticker Lofts (the freight door)", home: true,
                man: { x: m.x, z: m.z, ry: Math.atan2(fx, fz), name: "Benny (the porter)", colors: { Top: "#424242", Bottom: "#212121", Hair: "#3e2723" } } });
            cols.push([F.at(a0 + 0.65, -3).x, F.at(a0 + 0.65, -3).z, 1.6]);
        }
        if (id === "bank") {
            const F = frame(P), a0 = F.hw - 6.5;
            fbox(G, F, a0 - 0.15, a0 + 1.55, 0, 3.0, -0.3, 0.12, "#c9a227"); fbox(G, F, a0, a0 + 1.4, 0, 2.85, 0.12, 0.18, "#1c2b30"); fbox(G, F, a0 + 0.68, a0 + 0.72, 0.2, 2.6, 0.18, 0.22, "#c9a227");
            fbox(G, F, a0 - 1.4, a0 + 2.8, 3.1, 3.26, -0.2, 2.8, "#004d40"); fbox(G, F, a0 - 1.4, a0 + 2.8, 3.26, 3.74, 2.7, 2.82, "#c9a227"); fsign(T, F, "crown", a0 - 1.0, a0 + 2.4, 3.3, 3.7, 2.84);
            for (const s2 of [a0 - 1.3, a0 + 2.7]) fbox(G, F, s2 - 0.05, s2 + 0.05, 0, 3.1, 2.65, 2.75, "#c9a227");
            fbox(G, F, a0 - 1.4, a0 + 2.8, 0, 0.02, -0.2, 2.8, "#1b5e20");                  // a green carpet
            const a = F.at(a0 + 0.7, 1.4), m = F.at(a0 + 2.3, 0.7);
            doors.push({ id: "resCrown", room: "resCrown", x: a.x, z: a.z, fx, fz, name: "The Crown — the residences", home: true,
                man: { x: m.x, z: m.z, ry: Math.atan2(fx, fz), name: "Anton (the concierge)", colors: { Top: "#004d40", Bottom: "#263238", Hair: "#212121" } } });
        }
        if (id === "bank" || id === "regulator") {
            const F = frame(P), a0 = -F.hw + 4.5, room = id === "bank" ? "grill" : "goat", c = id === "bank" ? "#7f1d1d" : "#1b5e20";
            fbox(G, F, a0, a0 + 1.3, 0, 2.7, -0.15, 0.08, c); fbox(G, F, a0 - 0.5, a0 + 1.8, 2.8, 2.95, 0, 1.3, id === "bank" ? "#5d1f1a" : "#2e3b2f");
            fbox(G, F, a0 + 0.2, a0 + 1.1, 2.95, 3.35, 0.05, 0.12, "#c9a227");
            const a = F.at(a0 + 0.65, 1.4); doors.push({ id: room, room, x: a.x, z: a.z, fx, fz, name: room === "grill" ? "The Gevaldik Grill" : "The Stubborn Goat (bar)" });
        }
    }
    let goatAt = null;
    if (byId.plaza && (!byId.plaza.owner || byId.plaza.owner === "wallst") && byId.plaza.claim("wallst")) goatAt = goat(G, T, byId.plaza, cols);
    for (const K of kerbs) { const kind = CART_AT[K.id]; if (kind) { const c = cart(G, T, K, kind); carts.push(c); cols.push([c.x, c.z, 1.1]); } }
    const group = new THREE.Group(); group.name = "GeltStreet";
    const mk = (name, geo, mat) => { const m = new THREE.Mesh(geo.geometry(), mat); m.name = name; m.receiveShadow = true; m.castShadow = name === "GeltStatic"; group.add(m); return m; };
    mk("GeltStatic", G, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, side: THREE.DoubleSide }));
    const glass = mk("GeltGlass", GL, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, metalness: 0.4, emissive: "#ffd59a", emissiveIntensity: 0 }));
    const signs = mk("GeltSigns", T, new THREE.MeshStandardMaterial({ map: atlas(), roughness: 0.7, emissive: "#ffffff", emissiveMap: atlas(), emissiveIntensity: 0 }));
    // more on the kerb (addStand: another feature's stand on a free kerb spot; it may return { obj, cols: [[x, z, r]] } —
    // town-local circles that join the street's colliders, so a car or a body can't pass through it)
    const free = kerbs.filter(K => !CART_AT[K.id]);
    for (const f of STANDS) { const K = free.shift(); if (!K) break; try { const o = f(Object.assign({}, K)); if (o && o.obj) { group.add(o.obj); for (const c of o.cols || []) if (c && c.length === 3) cols.push(c); } else if (o) group.add(o); } catch (e) { console.error("[wallst] stand", e); } }
    if (root) root.add(group);
    return { group, glass, signs, cols, doors, carts, goat: goatAt, tris: G.tris + GL.tris + T.tris };
}

// ── the people by the hour (positions a pure function of the shared clock: every screen sees the same rush) ──
const WALK = { n: 48, lanes: [
    // Gelt St's two sidewalks (west → east: from the tunnel side to the exchange), Broke St's, Broadway's
    { a: [-230, -110.5], b: [190, -110.5], w: 3 }, { a: [-230, -89.5], b: [190, -89.5], w: 3 }, { a: [70.5, -250], b: [70.5, 40], w: 2 }, { a: [49.5, -250], b: [49.5, 40], w: 2 }, { a: [-69.5, -255], b: [-69.5, 40], w: 2 },
] };
const h01 = (s, i) => { let h = 2166136261; const str = s + ":" + i; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const TOPS = ["#263238", "#37474f", "#455a64", "#1e88e5", "#5d4037", "#212121", "#546e7a", "#8d6e63", "#e53935"];
function walkers() {
    const tot = WALK.lanes.reduce((a, l) => a + l.w, 0), out = [];
    for (let i = 0; i < WALK.n; i++) {
        let r = h01("lane", i) * tot, li = 0; while (r > WALK.lanes[li].w && li < WALK.lanes.length - 1) { r -= WALK.lanes[li].w; li++; }
        out.push({ i, lane: li, seed: h01("seed", i), speed: 1.1 + h01("sp", i) * 0.6, off: h01("off", i), look: h01("lk", i) < 0.6 ? "man" : "woman",
            cols: { top: new THREE.Color(TOPS[i % TOPS.length]), bot: new THREE.Color(i % 3 ? "#263238" : "#37474f"), hair: new THREE.Color(["#3e2723", "#212121", "#8d6e63", "#bdbdbd"][i % 4]) } });
    }
    return out;
}
/** Where walker w is at shared time t (s) in phase `ph` → { x, z, ry, walk } (town-local) or null (not out). */
export function walkerAt(w, t, b) {
    const k = busy(b); if (w.seed >= k * 0.95 + 0.05 * (b.phase === "night" ? 0 : 1) || b.phase === "shut") return null;
    const L = WALK.lanes[w.lane], dx = L.b[0] - L.a[0], dz = L.b[1] - L.a[1], len = Math.hypot(dx, dz);
    // the morning: everyone heads INTO the money (west → east); after the close: back out to the tunnel; else both ways
    const dir = b.phase === "pre" ? 1 : b.phase === "after" ? -1 : (w.i % 2 ? 1 : -1);
    let u = ((w.off * len + t * w.speed) % len) / len; if (dir < 0) u = 1 - u;
    const side = (h01("sd", w.i) - 0.5) * 3.0;      // (spread across the sidewalk's width: never one long single file)
    return { x: L.a[0] + dx * u - (dz / len) * side, z: L.a[1] + dz * u + (dx / len) * side, ry: Math.atan2(dx * dir, dz * dir), walk: 1 };
}
export const STREET = { WALK, walkers, ATL };
