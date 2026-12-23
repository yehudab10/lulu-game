// features/hotel/mezz.js — 🏛️ THE LOBBY'S UPPER LEVEL (ci/hotel2; the owner 2026-12-06: "slightly bigger from the inside").
//
// The real flight centre has a raised level wrapped round the sunken lounge, stairs that curve up to it, and a bridge
// across the front looking out through the great window. Here: a balcony along each side wall (|x| ≥ MEZZ.x, y MEZZ.y),
// a red-carpeted stair up to each beside the desk / the bar (rising from the front toward the window), and a FOOTBRIDGE
// along the glass joining them (z ≤ MEZZ.bz) — down on the lounge, out at the plane on the plaza and the runway.
//   • the tube mouths are in the side walls up here (right: TO THE ROOMS · left: TO TERMINAL 4½ — tubes.js walks them);
//   • the left balcony is a tiny MUSEUM: three parody uniforms on mannequins + the 1962 living room, ✋ each for a line;
//   • the bridge's best window table is for hotel guests (✋ = the plane-watching view, view.js); anyone can stand at the
//     rail and watch from the lobby floor's own window spots.
// The floor stays single-valued (the engine's ground is one height per x, z): under the balconies + the bridge is solid
// (the bar's back wall, the window's sill), the stairs' inner sides have balustrades, the bridge's front a parapet.
// Everything is boxes in the lobby's colour-merged kit (≈ 0 extra draw calls) + three canvas signs.
import { ctx, emit } from "../../core/ctx.js";
import { pick } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { MEZZ, MUSEUM, VIEW_LINES, ic } from "./data.js";

const S = MEZZ.stair, Y = MEZZ.y, X = MEZZ.x, ZW = 15;          // (ZW: the side walls' |x|)
const TABLE = { x: 6.2, z: -12.05 };

/** The upper level's floor height (null: not up here). */
export function mezzGround(x, z) {
    const ax = Math.abs(x);
    if (ax >= X && z <= MEZZ.z1 && z >= MEZZ.z0 - 0.4) return Y;                              // a balcony
    if (ax < X && z <= MEZZ.bz && z >= MEZZ.z0 - 0.4) return Y;                               // the footbridge
    if (ax > S.x0 - 0.1 && z > MEZZ.z1 && z < S.bot) return Y * (S.bot - z) / (S.bot - MEZZ.z1);   // a stair
    return null;
}

/** The boxes (the lobby's kit K) + the colliders + the signs. */
export function buildMezz(rt, K, col) {
    const D = rt.data, sw = S.x1 - S.x0, run = S.bot - MEZZ.z1;
    for (const s of [-1, 1]) {
        const sx = s * (S.x0 + S.x1) / 2;
        // the balcony slab (its front face down to the floor is a white wall: under it is solid) + a red carpet on top
        K.box(ZW - X, 0.25, MEZZ.z1 - MEZZ.z0, "#F3EFE7", s * (X + ZW) / 2, Y - 0.125, (MEZZ.z0 + MEZZ.z1) / 2);
        K.box(ZW - X - 0.6, 0.02, MEZZ.z1 - MEZZ.z0 - 0.4, "#B71C1C", s * (X + ZW) / 2 + s * 0.2, Y + 0.012, (MEZZ.z0 + MEZZ.z1) / 2 - 0.1);
        K.box(0.2, Y, MEZZ.z1 - MEZZ.bz, "#ECE6DB", s * (X + 0.1), Y / 2, (MEZZ.bz + MEZZ.z1) / 2);
        // the parapet along the balcony's inner edge (a low white wall + a brass rail)
        K.box(0.22, 1.0, MEZZ.z1 - MEZZ.bz, "#FAFAFA", s * (X + 0.11), Y + 0.5, (MEZZ.bz + MEZZ.z1) / 2);
        K.box(0.08, 0.06, MEZZ.z1 - MEZZ.bz, "#C9A86A", s * (X + 0.11), Y + 1.03, (MEZZ.bz + MEZZ.z1) / 2, { metal: 0.6, rough: 0.35 });
        col("mzPar" + s, s > 0 ? X - 0.25 : -X, s > 0 ? X : -X + 0.25, MEZZ.bz, MEZZ.z1);
        // the stair: 14 treads rising toward the window, a red runner, a curving white balustrade on its inner side
        const N = 14;
        for (let i = 0; i < N; i++) {
            const z = S.bot - (i + 0.5) * run / N, y = Y * (i + 1) / N;
            K.box(sw, y, run / N + 0.02, i % 2 ? "#F7F4EE" : "#EFEAE1", sx, y / 2, z);
            K.box(sw * 0.55, 0.02, run / N, "#B71C1C", sx, y + 0.012, z);
        }
        for (let i = 0; i < 8; i++) {
            const z0 = S.bot - i * run / 8, z1 = S.bot - (i + 1) * run / 8, y = Y * (i + 0.5) / 8;
            const bend = Math.sin((i + 0.5) / 8 * Math.PI) * 0.12;                          // (it bows out a little: a curved stair)
            K.box(0.16, 1.0, z0 - z1 + 0.04, "#FAFAFA", s * (S.x0 - 0.12 - bend), y + 0.45, (z0 + z1) / 2);
            K.box(0.08, 0.05, z0 - z1 + 0.04, "#C9A86A", s * (S.x0 - 0.12 - bend), y + 0.97, (z0 + z1) / 2, { metal: 0.6, rough: 0.35 });
        }
        col("mzBal" + s, s > 0 ? S.x0 - 0.35 : -S.x0, s > 0 ? S.x0 : -S.x0 + 0.35, MEZZ.z1, S.bot - 0.5);
        // 🚇 the tube's mouth in the side wall: a white oval ring, the red tunnel going away, a warm glow
        const mouth = canvasPlane(rt.set, 3.2, 3.2, (g, w, h) => {
            g.fillStyle = "#F3EFE7"; g.fillRect(0, 0, w, h);
            for (let k = 0; k < 7; k++) {
                const f = 1 - k * 0.12;
                g.fillStyle = k === 6 ? "#FFE9C2" : k % 2 ? "#ECE4D6" : "#FAF6EE";
                g.beginPath(); g.ellipse(w / 2, h * (0.52 - k * 0.012), w * 0.44 * f, h * 0.46 * f, 0, 0, 7); g.fill();
            }
            g.fillStyle = "#B71C1C"; g.beginPath(); g.moveTo(w * 0.3, h * 0.97); g.lineTo(w * 0.7, h * 0.97); g.lineTo(w * 0.54, h * 0.6); g.lineTo(w * 0.46, h * 0.6); g.fill();
            g.fillStyle = "#FFF3D6"; for (const sx2 of [0.16, 0.84]) { g.save(); g.translate(w * sx2, h * 0.62); g.rotate(sx2 < 0.5 ? -0.5 : 0.5); g.fillRect(-3, -h * 0.18, 6, h * 0.36); g.restore(); }
        }, { px: 256 });
        mouth.mesh.position.set(s * (ZW - 0.17), Y + 1.55, MEZZ.mouthZ); mouth.mesh.rotation.y = -s * Math.PI / 2; mouth.mesh.name = "hotel_tubeMouth" + (s > 0 ? "R" : "L");
        rt.add(mouth.mesh);
        const sign = canvasPlane(rt.set, 2.6, 0.5, (g, w, h) => { g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h); drawLines(g, s > 0 ? "TO THE ROOMS ›" : "‹ TO TERMINAL 4½", w / 2, h / 2, Math.round(h * 0.46), "#FFF8E1", { maxW: w * 0.92, font: "Georgia, serif" }); }, { px: 512 });
        sign.mesh.position.set(s * (ZW - 0.17), Y + 3.5, MEZZ.mouthZ); sign.mesh.rotation.y = -s * Math.PI / 2;
        rt.add(sign.mesh);
    }
    // the footbridge along the glass: a slab + carpet, a front parapet (white + brass), the window table + two red chairs
    K.box(2 * X, 0.25, MEZZ.bz - MEZZ.z0 + 0.4, "#F3EFE7", 0, Y - 0.125, (MEZZ.z0 - 0.4 + MEZZ.bz) / 2);
    K.box(2 * X, 0.4, 0.2, "#ECE6DB", 0, Y - 0.45, MEZZ.bz);
    K.box(2 * X - 0.4, 0.02, 1.0, "#B71C1C", 0, Y + 0.012, (MEZZ.z0 + MEZZ.bz) / 2 + 0.2);
    K.box(2 * X + 0.4, 1.0, 0.2, "#FAFAFA", 0, Y + 0.5, MEZZ.bz + 0.1).box(2 * X + 0.4, 0.06, 0.1, "#C9A86A", 0, Y + 1.03, MEZZ.bz + 0.1, { metal: 0.6, rough: 0.35 });
    for (const x of [-9, -3, 3, 9]) K.cyl(0.18, 0.22, Y - 0.3, "#ECE6DB", x, (Y - 0.3) / 2, MEZZ.bz - 0.4, { seg: 12 });
    col("mzBridge", -X - 0.1, X + 0.1, MEZZ.bz, MEZZ.bz + 0.25);
    K.cyl(0.42, 0.42, 0.04, "#FAFAFA", TABLE.x, Y + 0.72, TABLE.z, { seg: 18 }).cyl(0.05, 0.25, 0.7, "#FAFAFA", TABLE.x, Y + 0.35, TABLE.z);
    for (const dx of [-0.8, 0.8]) K.box(0.5, 0.12, 0.5, "#C62828", TABLE.x + dx, Y + 0.45, TABLE.z).box(0.5, 0.5, 0.1, "#C62828", TABLE.x + dx, Y + 0.72, TABLE.z + 0.24).cyl(0.04, 0.2, 0.4, "#B0BEC5", TABLE.x + dx, Y + 0.2, TABLE.z);
    K.box(0.22, 0.14, 0.04, "#C62828", TABLE.x, Y + 0.82, TABLE.z);                          // (the little RESERVED card)
    col("mzTable", TABLE.x - 1.05, TABLE.x + 1.05, TABLE.z - 0.5, TABLE.z + 0.32);
    // 🖼️ the museum (left balcony): three plinths with mannequins (instanced crowd people, frozen) + the 1962 living room
    for (const p of MUSEUM.pieces) {
        K.cyl(0.42, 0.46, 0.22, "#FAFAFA", -ZW + 0.85, Y + 0.11, p.z, { seg: 16 });
        col("mz_" + p.id, -ZW, -ZW + 1.35, p.z - 0.45, p.z + 0.45);
        // a dress-form mannequin (code-built, merged into the kit: a few dozen triangles, not a crowd person): a pale stand, the
        //  uniform (a skirt / trousers + a jacket + the arms), a faceless white head, the hat (a pillbox / the captain's cap)
        const mx = -ZW + 0.85, my = Y + 0.22, pilot = p.id === "pilot";
        K.cyl(0.03, 0.03, 0.35, "#B0BEC5", mx, my + 0.17, p.z, { seg: 6 });
        if (pilot) K.box(0.17, 0.55, 0.14, p.bot, mx, my + 0.62, p.z - 0.1).box(0.17, 0.55, 0.14, p.bot, mx, my + 0.62, p.z + 0.1);
        else K.cyl(0.16, 0.3, 0.6, p.bot, mx, my + 0.65, p.z, { seg: 12 });
        K.cyl(0.24, 0.17, 0.62, p.top, mx, my + 1.24, p.z, { seg: 12 });
        for (const dz of [-0.28, 0.28]) K.cyl(0.055, 0.05, 0.6, p.top, mx, my + 1.22, p.z + dz, { seg: 6 });
        K.box(0.06, 0.08, 0.2, "#FFD54F", mx + 0.2, my + 1.4, p.z, { metal: 0.6, rough: 0.35 });      // (the wings pin)
        K.sph(0.14, "#F5F1E8", mx, my + 1.72, p.z);
        if (pilot) K.cyl(0.17, 0.15, 0.1, "#1A237E", mx, my + 1.86, p.z, { seg: 12 }).box(0.12, 0.02, 0.2, "#212121", mx + 0.13, my + 1.81, p.z);
        else K.cyl(0.1, 0.11, 0.1, p.top, mx, my + 1.87, p.z, { seg: 12 });
    }
    const L = MUSEUM.living, lz = (L.z0 + L.z1) / 2, lx = -ZW + 1.0;
    K.box(1.6, 0.02, L.z1 - L.z0, "#8D6E63", lx + 0.35, Y + 0.015, lz);                               // (a shag rug)
    K.box(0.8, 0.42, 1.9, "#26A69A", lx - 0.15, Y + 0.21, lz + 0.2).box(0.2, 0.75, 1.9, "#00897B", lx - 0.5, Y + 0.5, lz + 0.2);   // the teal sofa
    K.box(0.55, 0.7, 0.75, "#6D4C41", lx + 0.1, Y + 0.35, L.z0 + 0.35).box(0.42, 0.34, 0.06, "#455A64", lx + 0.39, Y + 0.6, L.z0 + 0.35, { emissive: true });   // the TV the size of a fridge
    K.cyl(0.02, 0.02, 1.4, "#FFB300", lx - 0.3, Y + 0.7, L.z1 - 0.3, { seg: 6 }).sph(0.24, "#FFE6B0", lx - 0.3, Y + 1.5, L.z1 - 0.3, { emissive: true });   // the planet lamp
    col("mzLiving", -ZW, -ZW + 1.75, L.z0, L.z1);
    const title = canvasPlane(rt.set, 3.2, 0.45, (g, w, h) => { g.fillStyle = "#FBF8F1"; g.fillRect(0, 0, w, h); drawLines(g, MUSEUM.title, w / 2, h / 2, Math.round(h * 0.4), "#C62828", { maxW: w * 0.94, font: "Georgia, serif" }); }, { px: 512 });
    title.mesh.position.set(-ZW + 0.17, Y + 2.6, -3.5); title.mesh.rotation.y = Math.PI / 2; rt.add(title.mesh);
}

/** The ✋ up here (and the lobby floor's window spots). */
export function mezzHots(rt, { enterTube, watch }) {
    const D = rt.data, up = r => r.lulu.obj.position.y > Y - 0.5, down = r => r.lulu.obj.position.y < 0.5;
    const guest = () => !!(ctx.hotel && ctx.hotel.guest && ctx.hotel.guest().in);
    rt.hot({ id: "tubeRooms", x: ZW - 1.0, z: MEZZ.mouthZ, r: 1.3, enabled: up, label: ic("door", "Walk the tube to the rooms"), action: r => enterTube(r, "rooms", { at: "start" }) });
    rt.hot({ id: "tubeTerm", x: -ZW + 1.0, z: MEZZ.mouthZ, r: 1.3, enabled: up, label: ic("plane", "Walk the tube to Terminal 4½"), action: r => enterTube(r, "terminal", { at: "start" }) });
    for (const p of MUSEUM.pieces) rt.hot({ id: "mz_" + p.id, x: -ZW + 2.1, z: p.z, r: 0.75, enabled: up, label: ic("eye", p.label), action: r => { r.bubble(p.line, r.lulu.obj, 3.6); emit("hotel:museum", { id: p.id }); } });
    const L = MUSEUM.living;
    rt.hot({ id: "mz_living", x: -ZW + 2.3, z: (L.z0 + L.z1) / 2, r: 1.0, enabled: up, label: ic("eye", L.label), action: r => { r.bubble(L.line, r.lulu.obj, 3.6); emit("hotel:museum", { id: "living" }); } });
    // 🔭 the best window table (the bridge, guests only) → the plane-watching view
    rt.hot({ id: "windowTable", x: TABLE.x, z: TABLE.z + 0.75, r: 0.8, enabled: up, label: () => ic("plane", guest() ? "Sit at the window table" : "The window table (guests)"),
        action: r => {
            if (!guest()) return r.bubble(VIEW_LINES.tableNo, r.lulu.obj, 2.8);
            r.lulu.obj.position.set(TABLE.x, Y, TABLE.z + 0.62);
            watch(r, true);
        } });
    // the lobby floor's own window spots (anyone) — between the lounge and the bridge's columns
    for (const s of [-1, 1]) rt.hot({ id: "watch" + (s > 0 ? "R" : "L"), x: s * 8.6, z: MEZZ.bz + 0.75, r: 1.0, enabled: down, label: () => ic("plane", rt.data.watch ? "Step back from the glass" : "Watch the planes"), action: r => watch(r, !r.data.watch) });
    D.mezz = { TABLE };
    void pick; void tone;
}
