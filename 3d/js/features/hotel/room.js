// features/hotel/room.js — 🛏️ HER ROOM at the TKA Hotel: built INSIDE the lobby's room (the interiors engine has no
// room-to-room door), off to the side at x ≈ RX, out of sight behind its own walls; the red tube is a SOFT CUT between
// the two (core/transition.js › dissolve) — her spot, the room's walls (rt.bounds) and the camera swap on one frame.
//
// The jet-age room: walnut panelling, a king bed with a red throw, a tulip table + a red womb chair at the window, a bar
// cart (seltzer), the rotary phone (📞 room service: Manny wheels a cart in), the robe on its hook (✋ she wears it), the
// window onto the runway (a jet slides past now and then), and with a stay on: 😴 sleep till morning — a soft cut,
// the window turns to sunrise, Manny brings breakfast. Personal: only she is "in" her room (friends in the lobby never
// see it — it's her own copy of the room space, like Ima's house).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { findNodes } from "../../models.js";
import { pick, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { LINES, ROOM_SERVICE, BELLHOP, STAY, STAY2, VIEW_LINES, ic } from "./data.js";
import { watch, spotPrint } from "./view.js";
import { PIECES, pieceById } from "../clothes/data.js";
import { dress, current as wearing } from "../clothes/wear.js";

// the hotel's robe is a clothes piece no shop sells (shop "hotel"): worn only in her room, through the clothes dresser
// (every Lulu body — the animated one too — wears it the way it wears a bought robe)
export const ROBE_ID = "tka_robe";
if (!pieceById(ROBE_ID)) PIECES.push({ id: ROBE_ID, slot: "outer", shape: "robe", shop: "hotel", price: 0, prize: true, color: "#F7F5F0", brand: "TKA", name: "The TKA Robe", icon: "🥋", line: "Softer than your whole life. Stays at the hotel." });

export const RX = 46;                                  // (the room's middle, along the lobby's x — far off its walls)
const RW = 7.6, RD = 8.8, RC = 3.2;
export const ROOM = { x0: RX - RW / 2, x1: RX + RW / 2, z0: -RD / 2, z1: RD / 2 };
export const RDOOR = { x: RX + 2.4, z: RD / 2 - 0.7 };
const BED = { x: RX - 2.1, z: -0.4 }, PHONE = { x: RX - 3.25, z: 1.35 }, CART = { x: RX + 3.25, z: 0.6 }, HOOK = { x: RX + 3.55, z: 2.6 };
const CHAIR = { x: RX + 2.1, z: -3.2 };

/** (ci/artpass2) The room's surfaces, not flat paint: ONE canvas atlas on ONE merged mesh of planes laid just over the boxes —
 *  oak planks on the floor, the red rug with a gold jet-age border, walnut slats on the left wall, a tufted headboard, a
 *  pale wallpaper with a fine stripe on the cream walls. The boxes stay underneath (the lobby's colour-merged kit). */
function roomSkin(rt) {
    const N = 1024, cv = document.createElement("canvas"); cv.width = cv.height = N;
    const g = cv.getContext("2d"), H = N / 2;
    // [0,0]–[H,H]: the floor's planks
    g.fillStyle = "#D9C3A0"; g.fillRect(0, 0, H, H * 0.75);
    for (let y = 0, r = 0; y < H * 0.75; y += 26, r++) {
        for (let x = -(r * 97 % 160); x < H; x += 160) { g.fillStyle = (x + r * 13) % 3 ? "#D2B996" : "#DEC9A8"; g.fillRect(x + 1, y + 1, 158, 24); }
        g.fillStyle = "rgba(90,60,30,.25)"; g.fillRect(0, y, H, 2);
    }
    // [H,0]–[N,H]: the rug (red, a gold border, a field of small gold stars)
    g.fillStyle = "#B71C1C"; g.fillRect(H, 0, H, H);
    g.strokeStyle = "#E0B23A"; g.lineWidth = 14; g.strokeRect(H + 22, 22, H - 44, H - 44); g.lineWidth = 4; g.strokeRect(H + 46, 46, H - 92, H - 92);
    g.fillStyle = "rgba(255,213,79,.55)";
    for (let y = 90; y < H - 70; y += 56) for (let x = H + 90 + (y / 56 % 2) * 28; x < N - 70; x += 56) {
        g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
    }
    // [0,3H/4]–[H,H]: the ceiling — warm cream, a cove line, the pendant's pool of light in the middle
    { const y0 = H * 0.75, hh = H / 4;
      // (ci/hotel2 follow-up: no painted "pool of light" + gold dot any more — with no lamp under it, it read as a stray
      //  brown blob on the ceiling)
      g.fillStyle = "#F4EEE3"; g.fillRect(0, y0, H, hh);
      g.strokeStyle = "rgba(150,120,80,.35)"; g.lineWidth = 3; g.strokeRect(10, y0 + 6, H - 20, hh - 12); }
    // [H/2,H]–[H,N]: curtains — red velvet folds under a gold rail
    { const x0 = H / 2, w = H / 2;
      for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x0 + x, 0, x0 + x + 16, 0); gr.addColorStop(0, "#8E1616"); gr.addColorStop(0.5, "#D32F2F"); gr.addColorStop(1, "#8E1616"); g.fillStyle = gr; g.fillRect(x0 + x, H, 16, H); }
      g.fillStyle = "#E0B23A"; g.fillRect(x0, H, w, 14); for (let x = 8; x < w; x += 32) { g.beginPath(); g.arc(x0 + x, H + 16, 5, 0, 7); g.fill(); }
      g.fillStyle = "#E0B23A"; g.fillRect(x0, H + H * 0.55, w, 10); }
    // [0,H]–[H/2,N]: walnut slats
    g.fillStyle = "#5D4037"; g.fillRect(0, H, H / 2, H);
    for (let x = 0; x < H / 2; x += 32) { g.fillStyle = x / 32 % 2 ? "#6D4C41" : "#634438"; g.fillRect(x + 2, H, 28, H); g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x, H, 2, H); }
    for (let i = 0; i < 24; i++) { g.strokeStyle = "rgba(40,20,10,.18)"; g.lineWidth = 1.5; const x = (i * 53) % (H / 2); g.beginPath(); g.moveTo(x, H); g.bezierCurveTo(x + 6, H + 120, x - 6, H + 300, x + 4, N); g.stroke(); }
    // [H,H]–[N,3N/4]: the tufted headboard
    g.fillStyle = "#8E2A2A"; g.fillRect(H, H, H, N / 4);
    for (let y = H + 20; y < H + N / 4; y += 44) for (let x = H + 20 + ((y - H) / 44 % 2) * 30; x < N; x += 60) {
        const gr = g.createRadialGradient(x, y, 2, x, y, 30); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(0.25, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,255,255,.08)");
        g.fillStyle = gr; g.fillRect(x - 30, y - 22, 60, 44); g.fillStyle = "#4A1010"; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
    }
    // [H,3N/4]–[N,N]: the cream wallpaper (a fine stripe + a tiny gold dot)
    g.fillStyle = "#F3EFE7"; g.fillRect(H, N * 0.75, H, N / 4);
    for (let x = H; x < N; x += 24) { g.fillStyle = "rgba(190,170,140,.22)"; g.fillRect(x, N * 0.75, 6, N / 4); }
    g.fillStyle = "rgba(200,160,70,.35)"; for (let y = N * 0.75 + 16; y < N; y += 32) for (let x = H + 15; x < N; x += 24) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    // a plane at (cx, cy, cz) of w × h, facing `face` ("up" | "+x" | "-x" | "-z"), mapped onto atlas cell [u0, v0, u1, v1] (0..1, top-left
    // origin), the cell repeated rep × rep2 times by tiling quads
    const list = [];
    const quad = (cx, cy, cz, w, h, face, cell, rx = 1, ry = 1) => {
        for (let i = 0; i < rx; i++) for (let j = 0; j < ry; j++) {
            const pg = new THREE.PlaneGeometry(w / rx, h / ry), uv = pg.attributes.uv;
            for (let k = 0; k < uv.count; k++) { uv.setX(k, cell[0] + (cell[2] - cell[0]) * uv.getX(k)); uv.setY(k, 1 - (cell[1] + (cell[3] - cell[1]) * (1 - uv.getY(k)))); }
            const ox = -w / 2 + (i + 0.5) * w / rx, oy = -h / 2 + (j + 0.5) * h / ry;
            pg.translate(ox, oy, 0);
            if (face === "up") pg.rotateX(-Math.PI / 2); else if (face === "+x") pg.rotateY(Math.PI / 2); else if (face === "-x") pg.rotateY(-Math.PI / 2); else if (face === "-z") pg.rotateY(Math.PI);
            pg.translate(cx, cy, cz);
            list.push(pg);
        }
    };
    const x0 = ROOM.x0, x1 = ROOM.x1, z0 = ROOM.z0, z1 = ROOM.z1;
    quad(RX, 0.004, 0, RW - 0.25, RD - 0.25, "up", [0, 0, 0.5, 0.375], 4, 5);                       // the floor
    quad(RX + 0.2, 0.025, 0.2, RW - 1.6, RD - 2.6, "up", [0.5, 0, 1, 0.5]);                        // the rug
    quad(x0 + 0.13, RC / 2, 0, RD - 0.3, RC - 0.05, "+x", [0, 0.5, 0.25, 1], 6, 1);                 // walnut slats (left wall)
    quad(x0 + 0.285, 0.62, BED.z, 2.36, 1.14, "+x", [0.5, 0.5, 1, 0.75]);                          // the headboard
    quad(x1 - 0.13, RC / 2, 0, RD - 0.3, RC - 0.05, "-x", [0.5, 0.75, 1, 1], 4, 2);                // the cream wall (right)
    quad(RX - 0.6 - 1.4, RC / 2, z1 - 0.13, RW - 4.6, RC - 0.05, "-z", [0.5, 0.75, 1, 1], 2, 2);    // the cream wall (front, left of the door)
    // the ceiling (its pendant's warm pool) + red curtains either side of the big window, under a gold rail
    { const pg = new THREE.PlaneGeometry(RW - 0.3, RD - 0.3), uv = pg.attributes.uv;
      for (let k = 0; k < uv.count; k++) { uv.setX(k, 0.5 * uv.getX(k)); uv.setY(k, 1 - (0.375 + 0.125 * (1 - uv.getY(k)))); }
      pg.rotateX(Math.PI / 2); pg.translate(RX, RC - 0.06, 0); list.push(pg); }
    const ww = RW - 1.2;
    for (const sx of [-1, 1]) quad(RX + sx * (ww / 2 - 0.35), (RC - 0.25) / 2 + 0.05, z0 + 0.24, 0.95, RC - 0.3, "+z", [0.25, 0.5, 0.5, 1], 2, 1);
    const merged = mergeGeometries(list, false); for (const x of list) x.dispose();
    const mesh = new THREE.Mesh(rt.own(merged), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide })));
    mesh.name = "hotel_roomSkin"; mesh.receiveShadow = true; mesh.userData.fadeOk = false;      // (the room's skin is its shell: never faded)
    rt.add(mesh);
    return mesh;
}

/** The room's boxes (into the lobby's colour-merged kit — no extra draw calls for colours the lobby already uses). */
export function buildRoom(rt, K, col) {
    const D = rt.data, z0 = ROOM.z0, z1 = ROOM.z1, x0 = ROOM.x0, x1 = ROOM.x1;
    // shell: floor, walls (walnut left, cream right + front), ceiling, the window's frame
    K.box(RW, 0.1, RD, "#E8DCC8", RX, -0.05, 0).box(RW - 1.6, 0.02, RD - 2.6, "#B71C1C", RX + 0.2, 0.012, 0.2);
    K.box(0.25, RC, RD, "#6D4C41", x0, RC / 2, 0).box(0.25, RC, RD, "#F3EFE7", x1, RC / 2, 0);
    K.box(RW, RC, 0.25, "#F3EFE7", RX - 0.6, RC / 2, z1).box(RW, 0.25, RD, "#FBF9F4", RX, RC + 0.1, 0, { emissive: true });
    K.box(RW, 0.35, 0.25, "#F3EFE7", RX, 0.18, z0).box(RW, 0.35, 0.25, "#F3EFE7", RX, RC - 0.18, z0);
    for (const x of [x0 + 0.3, RX - 1.3, RX + 1.3, x1 - 0.3]) K.box(0.12, RC, 0.2, "#F3EFE7", x, RC / 2, z0 + 0.05);
    // the tube's end: a white ring round the door + red carpet
    K.box(1.9, 0.22, 0.3, "#FAFAFA", RDOOR.x, 2.42, z1 - 0.15).box(0.18, 2.42, 0.3, "#FAFAFA", RDOOR.x - 0.86, 1.21, z1 - 0.15).box(0.18, 2.42, 0.3, "#FAFAFA", RDOOR.x + 0.86, 1.21, z1 - 0.15).box(1.6, 2.3, 0.08, "#7F1D1D", RDOOR.x, 1.15, z1 - 0.1);
    // the bed: walnut base + headboard, white sheets, a red throw, two pillows
    K.box(2.1, 0.45, 2.3, "#5D4037", BED.x, 0.22, BED.z).box(2.0, 0.22, 2.2, "#FAFAFA", BED.x, 0.55, BED.z).box(2.02, 0.1, 1.0, "#C62828", BED.x + 0.35, 0.7, BED.z).box(1.9, 0.08, 0.5, "#C62828", BED.x + 0.55, 0.78, BED.z - 0.1);      // (a folded throw with some thickness)
    K.box(0.15, 1.2, 2.4, "#4E342E", x0 + 0.2, 0.6, BED.z).box(0.5, 0.24, 0.78, "#FFF8E1", BED.x - 0.68, 0.76, BED.z - 0.55).box(0.5, 0.24, 0.78, "#FFF8E1", BED.x - 0.68, 0.76, BED.z + 0.55);
    col("bed", BED.x - 1.05, BED.x + 1.05, BED.z - 1.15, BED.z + 1.15);
    // the nightstand + the rotary phone (red)
    K.box(0.55, 0.55, 0.55, "#5D4037", PHONE.x, 0.28, PHONE.z).box(0.3, 0.12, 0.24, "#C62828", PHONE.x, 0.62, PHONE.z).box(0.32, 0.05, 0.08, "#C62828", PHONE.x, 0.72, PHONE.z);
    col("nightstand", PHONE.x - 0.3, PHONE.x + 0.3, PHONE.z - 0.3, PHONE.z + 0.3);
    // the tulip table + the red womb chair by the window
    K.cyl(0.42, 0.42, 0.04, "#FAFAFA", CHAIR.x - 1.1, 0.68, CHAIR.z, { seg: 18 }).cyl(0.05, 0.25, 0.66, "#FAFAFA", CHAIR.x - 1.1, 0.33, CHAIR.z);
    K.box(0.8, 0.12, 0.75, "#C62828", CHAIR.x, 0.42, CHAIR.z).box(0.85, 0.75, 0.15, "#C62828", CHAIR.x, 0.75, CHAIR.z - 0.36, { rx: -0.25 }).cyl(0.04, 0.25, 0.36, "#B0BEC5", CHAIR.x, 0.18, CHAIR.z);
    col("table", CHAIR.x - 1.5, CHAIR.x - 0.7, CHAIR.z - 0.4, CHAIR.z + 0.4);
    col("chair", CHAIR.x - 0.42, CHAIR.x + 0.42, CHAIR.z - 0.5, CHAIR.z + 0.15);
    // the bar cart: walnut + brass, seltzer bottles, glasses
    K.box(0.5, 0.06, 0.9, "#5D4037", CART.x, 0.75, CART.z).box(0.5, 0.06, 0.9, "#5D4037", CART.x, 0.35, CART.z);
    for (const [dx, dz] of [[-0.22, -0.42], [0.22, -0.42], [-0.22, 0.42], [0.22, 0.42]]) K.box(0.04, 0.78, 0.04, "#FFB300", CART.x + dx, 0.39, CART.z + dz, { metal: 0.7, rough: 0.3 });
    for (let i = 0; i < 3; i++) K.cyl(0.05, 0.05, 0.3, "#80DEEA", CART.x - 0.1, 0.93, CART.z - 0.25 + i * 0.25, { seg: 8 });
    col("cart", CART.x - 0.3, CART.x + 0.3, CART.z - 0.5, CART.z + 0.5);
    // the suite's extras: a fruit basket + a record player on a low walnut credenza
    K.box(1.6, 0.5, 0.45, "#5D4037", RX - 0.3, 0.25, z1 - 0.35).box(0.42, 0.08, 0.36, "#212121", RX - 0.75, 0.54, z1 - 0.35).box(0.36, 0.14, 0.3, "#FFB300", RX + 0.2, 0.57, z1 - 0.35);
    col("credenza", RX - 1.1, RX + 0.5, z1 - 0.6, z1);
    // the robe on its hook (a white robe shape; hidden while she wears it)
    const robeMat = rt.own(new THREE.MeshStandardMaterial({ color: "#FBFBF8", roughness: 0.95 }));
    const hang = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.16, 0.3, 1.05, 10)), robeMat);
    hang.position.set(HOOK.x, 1.15, HOOK.z); hang.name = "HotelRobeHanging"; rt.add(hang);
    D.robeMat = robeMat; D.robeHang = hang;
    // the "do not disturb" joke on the door + the room number over it
    const sign = canvasPlane(rt.set, 1.2, 0.36, (g, w, h) => { g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h); drawLines(g, "PLEASE DISTURB\n(room service)", w / 2, h / 2, Math.round(h * 0.3), "#FFF8E1", { maxW: w * 0.94 }); }, { px: 256 });
    sign.mesh.position.set(RDOOR.x, 2.55, z1 - 0.2); sign.mesh.rotation.y = Math.PI; rt.add(sign.mesh);
    // (ci/hotel2) the window is GLASS: the shared airfield (view.js) stands behind it while she's in here — the old painted
    //  canvas + the 0.9 m cut-out jet were the "planes don't really work" bug. A framed print of her spotter's card on the wall
    const glass = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(RW - 0.6, RC - 0.7)), rt.own(new THREE.MeshBasicMaterial({ color: "#D6ECF7", transparent: true, opacity: 0.06, depthWrite: false })));
    glass.position.set(RX, RC / 2, ROOM.z0 + 0.06); glass.renderOrder = 3; glass.name = "hotel_roomGlass"; rt.add(glass);
    D.print = spotPrint(rt, x1 - 0.14, 1.65, -1.6, -Math.PI / 2);
    D.skin = roomSkin(rt);
}

/** Her robe on or off (the clothes dresser, over whatever she's wearing; never saved to her outfit). */
function robe(rt, on) {
    const D = rt.data;
    try { dress(rt.lulu.obj, on ? Object.assign({}, wearing(), { outer: ROBE_ID }) : wearing()); } catch (e) { console.warn("[hotel] robe", e); }
    D.robeOn = !!on;
    if (D.robeHang) D.robeHang.visible = !on;
}

/** The tube: lobby → her room, a soft cut. */
export function goRoom(rt, { cut = true } = {}) {
    const D = rt.data;
    if (D.inRoom || rt.disposed) return false;
    const st = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null;
    if (!st) { rt.bubble(pick(LINES.tube), rt.lulu.obj, 2.6); return false; }
    const swap = () => {
        D.lobbyBounds = D.lobbyBounds || rt.bounds;
        rt.bounds = { x0: ROOM.x0 + 0.45, x1: ROOM.x1 - 0.45, z0: ROOM.z0 + 0.5, z1: ROOM.z1 - 0.45 };
        // (a few steps in, turned toward the bed + the window: the camera has the room behind her — at the door it sat in
        //  the wall and looked straight down at her head)
        rt.lulu.obj.position.set(RX + 1.3, 0, 1.5);
        rt.lulu.obj.rotation.y = Math.PI + 0.55;
        if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.PI + 0.55; ctx.cam.free.pitch = 0.2; }
        D.inRoom = true; D.inTube = null; D.atPool = false;
        if (st.robe) robe(rt, true);
        rt.updateCamera(0, true);
    };
    if (cut) dissolve(swap);
    if (!D.inRoom) swap();         // (no renderer / skipping: dissolve calls swap anyway — this is a guard)
    emit("hotel:room", { room: st.room, suite: !!st.suite, day: st.kind === "day" });
    // 🚓 the room is a hide-out: walking in wanted cools the cops (features/perks), like her own front door
    try { if (ctx.law && ((ctx.law.wanted | 0) > 0 || ctx.law.chasing) && ctx.perks && ctx.perks.hideout) rt.timers.push({ once: true, t: 1.4, gate: false, fn: () => { if (!rt.disposed && D.inRoom) ctx.perks.hideout(true, rt); } }); } catch (e) { console.warn("[hotel] hideout", e); }
    rt.timers.push({ once: true, t: 0.9, gate: false, fn: () => { if (!rt.disposed && D.inRoom) rt.bubble(pick(LINES.room), rt.lulu.obj, 2.8); } });
    return true;
}
/** The room's ✋ (they only work while she's in it: each hot is out of reach from the lobby anyway). */
export function roomHots(rt) {
    const D = rt.data, U = ctx.usables;
    const viewLine = pool(LINES.view);
    const st = () => (ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null);
    rt.hot({ id: "roomDoor", x: RDOOR.x, z: RDOOR.z - 0.2, r: 1.2, label: ic("door", "Out to the corridor"),
        action: r => { robe(r, false); if (D.svc) D.svc.g.visible = false; if (D.manny) D.manny.p.obj.visible = false; if (D.watch) watch(r, false); D.toCorridor(r, "door"); } });
    rt.hot({ id: "phone", x: PHONE.x + 0.75, z: PHONE.z, r: 1.1, label: ic("phone", "Call room service"), action: r => roomService(r) });
    rt.hot({ id: "robe", x: HOOK.x - 0.7, z: HOOK.z, r: 1.0, label: () => ic("dress", D.robeOn ? "Hang up the robe" : "Put on the robe"),
        action: r => { const on = !D.robeOn; robe(r, on); const s = st(); if (s) { s.robe = on; ctx.hotel.saveSoon(); } r.bubble(pick(on ? LINES.robe : LINES.robeOff), r.lulu.obj, 2.6); emit("hotel:robe", { on }); } });
    rt.hot({ id: "view", x: RX - 0.4, z: ROOM.z0 + 0.9, r: 1.2, label: () => ic("plane", rt.data.watch ? "Step back from the window" : "Watch the planes"), action: r => { if (r.data.watch) { watch(r, false); return; } if (watch(r, true)) r.bubble(viewLine(), r.lulu.obj, 3); } });
    rt.hot({ id: "sleep", x: BED.x + 1.5, z: BED.z + 0.9, r: 0.9, label: () => { const s = st(); return s && s.kind === "day" ? ic("bed", s.napped ? "Make the bed" : "Nap + a shower") : ic(D.morning ? "bed" : "moon", D.morning ? "Make the bed" : "Sleep till morning"); }, enabled: () => !!st(), action: r => sleep(r) });
    // 📦 the stash (features/perks — the same stash as her own homes', reachable here until checkout)
    try { if (ctx.perks && ctx.perks.room) ctx.perks.room(rt, { stash: { x: RX - 0.3, z: ROOM.z1 - 1.05, r: 0.9 } }); } catch (e) { console.warn("[hotel] stash", e); }
    if (U && U.attach) {
        // (the ✋ spots are placed inside rt.bounds: the room's own walls while they're attached — with the lobby's, they all
        //  fell "outside the room" and none of them was ever usable)
        const B0 = rt.bounds; rt.bounds = { x0: ROOM.x0 + 0.45, x1: ROOM.x1 - 0.45, z0: ROOM.z0 + 0.5, z1: ROOM.z1 - 0.45 };
        U.attach(rt, { id: "roomBed", kind: "lie", what: "bed", label: s => ic(s ? "up" : "bed", s ? "Get up" : "Lie on the bed"), x: BED.x + 1.45, z: BED.z - 0.5, r: 0.8, seat: { x: BED.x + 0.8, y: 0.62, z: BED.z, ry: Math.PI / 2 }, col: "bed",
            onUse: (r, u, s2, remote) => { if (!remote && s2) r.bubble(pick(["Five minutes. FIVE.", "…I'm never leaving.", "This mattress is from the future."]), r.lulu.obj, 2.6); } });
        U.attach(rt, { id: "roomChair", kind: "sit", what: "armchair", label: s => ic(s ? "up" : "sit", s ? "Stand up" : "Curl up in the chair"), x: CHAIR.x, z: CHAIR.z + 0.8, r: 0.7, seat: { x: CHAIR.x, z: CHAIR.z - 0.05, ry: 0 }, col: "chair" });
        U.attach(rt, { id: "roomCart", kind: "pour", what: "seltzer", label: ic("cup", "Pour a seltzer"), x: CART.x - 0.75, z: CART.z, r: 0.7, col: "cart",
            onUse: (r, u, s, remote) => { if (!remote) r.bubble(pick(["The minibar is FREE? I love it here.", "Seltzer in a crystal glass. Fancy.", "To me!"]), r.lulu.obj, 2.4); } });
        rt.bounds = B0;
    }
}

export function roomTick(rt, dt) {
    const D = rt.data;
    // the cart: rolls in (2.6 s) with Manny behind it → the dome lifts → she eats a bite every ~1.4 s (the gesture; the
    //  dish gets smaller a layer at a time) → Manny goes; the empty plate + the cart stay till she leaves the room
    if (D.svc && D.svc.g.visible && D.manny) {
        const C = D.svc, m = D.manny.p.obj;
        if (D.svcRoll < 1) {
            // (she stands where it parks — at the bed, just up: the other side of the rug, not through her)
            if (!D.svcRoll) { const L = rt.lulu.obj.position; D.svcTo = Math.hypot(L.x - CART_TO.x, L.z - CART_TO.z) < 1.0 ? { x: Math.max(CART_TO.x, L.x + 1.05), z: L.z + 0.25 } : CART_TO; }
            const CART_AT = D.svcTo || CART_TO;
            D.svcRoll = Math.min(1, D.svcRoll + dt / 2.6);
            const k = D.svcRoll * D.svcRoll * (3 - 2 * D.svcRoll);
            const x = RDOOR.x + (CART_AT.x - RDOOR.x) * k, z = RDOOR.z - 0.9 + (CART_AT.z - RDOOR.z + 0.9) * k;
            C.g.position.set(x, 0, z); C.g.rotation.y = Math.atan2(CART_AT.x - RDOOR.x, CART_AT.z - RDOOR.z);
            m.position.set(x + (RDOOR.x - CART_AT.x) * 0.25, 0, z + 0.85); m.rotation.y = C.g.rotation.y;
            if (D.svcRoll >= 1) { rt.useShot = { u: { obj: C.g }, t: 6.5 }; C.dome.visible = false; tone(880, 0.1, "sine", 0.05, 1320); rt.burst({ x: C.g.position.x, y: 1.0, z: C.g.position.z }, ["#FFFFFF", "#FFF8E1"], 8, 0.8, 0.03); }
        } else if (D.svcBites < 4) {
            D.svcEat = (D.svcEat || 0) - dt;
            if (D.svcEat <= 0) {
                D.svcEat = 1.45; D.svcBites++;
                const L = rt.lulu.obj;
                L.rotation.y = Math.atan2(C.g.position.x - L.position.x, C.g.position.z - L.position.z);
                try { if (rt.lulu.act) rt.lulu.act("eat"); } catch (e) { /* */ }
                const f = C.food[D.svcDish], layers = f.userData.layers || [];
                const n = Math.ceil(layers.length * (1 - D.svcBites / 4));
                layers.forEach((l, i) => { l.visible = i < n; });
                if (f.userData.fill) f.userData.fill.scale.y = Math.max(0.05, 1 - D.svcBites / 4);
                if (D.svcBites === 1) tone(400, 0.06, "triangle", 0.03, 300);
            }
        }
    }
    if (D.cartT > 0) {
        D.cartT -= dt;
        if (D.cartT <= 0 && D.manny) { D.manny.p.obj.visible = false; }
    }
    // 🛏️ lying on the bed: the camera settles low and 3/4, looking past her to the window (the player's own look wins)
    const onBed = D.inRoom && D.sitting && D.sitting.id === "roomBed";
    // (she really lies down: tipped back onto the mattress, head on the pillows — the seat sits her at the bed's foot end)
    const lo = rt.lulu.obj;
    if (onBed && !rt.data.seatGlide) {
        lo.rotation.order = "YXZ";
        D.lieK = Math.min(1, (D.lieK || 0) + dt * 3);
        lo.rotation.x = -Math.PI / 2 * D.lieK; lo.position.y = 0.55 + 0.33 * D.lieK;
        if (D.lieK > 0.3 && rt.luluPose && rt.luluPose.sit) rt.luluPose = Object.assign({}, rt.luluPose, { sit: false });          // (…and her legs straighten: tipped back still seated, her knees stood up in the air and the lens at the bed's foot looked into her hem)
    } else if (D.lieK) { D.lieK = 0; lo.rotation.x = 0; lo.position.y = 0; }
    // (the camera: the engine's seat shot frames her from in front of the seat — for the bed, from its foot, along her —
    //  tipped a little more downward so the mattress + her are in frame, not the ceiling)
    // (the orbit rig looks 1.25 m over her pivot and the room's ceiling is low: from there it can't see down onto the bed.
    //  While she lies there the room uses the engine's fixed shot instead — low, 3/4 from the foot of the bed — and gives
    //  the orbit back when she gets up / leaves: bedCam(rt, false))
    if (onBed && !D.bedCam) bedCam(rt, true);
    else if (!onBed && D.bedCam) bedCam(rt, false);
}

/** The lying-down shot on / off (rt.def.cam is the lobby def's: restored on every way out — lounge.js' dispose too). */
export function bedCam(rt, on) {
    const D = rt.data;
    if (on) {
        D.bedCam = { cam: rt.def.cam, yaw: rt.yaw };
        // (from the bed's corner, ~45° down: her face, the robe and the window in frame. The engine's fixed shot looks at her
        //  pivot (her feet, at the bed's foot): its clampX pulls the aim toward her head; the engine scales dist / height up
        //  on a tall screen — divided back here so the lens stays under the room's ceiling)
        const asp = window.innerWidth / Math.max(1, window.innerHeight), k = asp < 0.7 ? 1.6 : asp < 1.05 ? 1.3 : 1;
        const aimX = BED.x - 0.1, clampX = (ROOM.x1 - 0.45) - aimX;
        rt.def.cam = Object.assign({}, rt.def.cam || {}, { fixed: true, dist: 2.3 / k * (k > 1 ? 1.15 : 1), height: 2.2 / k, lookY: 0.05, clampX });
        rt.yaw = 0.7;
    } else if (D.bedCam) {
        rt.def.cam = D.bedCam.cam; rt.yaw = D.bedCam.yaw; D.bedCam = null;
    }
}

async function roomService(rt) {
    const D = rt.data, s = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null;
    if (!s) return rt.say(BELLHOP.name, "Room service! And you are the guest in… this room is EMPTY, miss. Who is this?", { emoji: "📞" });      // (she got in without a key: the phone was dead)
    // (ci/hotel2: the shops' goods, brought up at a mark-up — concierge.js; the kitchen's dishes are the stay's free ones)
    const C = ctx.hotel && ctx.hotel.debug && ctx.hotel.debug.conc;
    const shops = C ? ["From the shops in town <small>pepper spray · the shield · coffee · snacks — +50%, on a tray</small>"] : [];
    const free = (s.rs | 0) < STAY.roomService;
    if (!free && !C) return rt.say("Lulu", LINES.rsMax, { emoji: "📞" });
    const i = await rt.choose(BELLHOP.name, LINES.rsMenu, [...(free ? ROOM_SERVICE.map(r => r[0]) : []), ...shops, "Never mind"], { emoji: "📞" });
    const nFree = free ? ROOM_SERVICE.length : 0;
    if (C && i === nFree) { if (await C.shopService(rt, s)) { rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { if (!rt.disposed && D.inRoom) { bellhop(rt, 1); rt.bubble("From the shops, madam. On a SILVER tray.", D.manny.p.obj, 2.6); } } }); } return; }
    if (i < 0 || i >= nFree) return;
    s.rs = (s.rs | 0) + 1; ctx.hotel.saveSoon();
    emit("hotel:roomService", { what: i });
    tone(660, 0.12, "sine", 0.08, 520);
    rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => {
        if (rt.disposed || !D.inRoom) return;
        bellhop(rt, i);
        rt.bubble(LINES.rsDone, D.manny.p.obj, 2.6);
        rt.timers.push({ once: true, t: 4.2, gate: false, fn: () => { if (!rt.disposed) rt.bubble(ROOM_SERVICE[i][1], rt.lulu.obj, 3); } });
    } });
}
// 🛎️ the room-service cart: a white tablecloth on brass legs, a silver dome, and the dish under it (one of four models)
const CART_TO = { x: RX - 0.4, z: 0.6 };            // (beside her, toward the bed: the use shot frames her + the cart)
function serviceCart(rt) {
    const D = rt.data;
    if (D.svc) return D.svc;
    const g = new THREE.Group(); g.name = "hotel_roomServiceCart";
    const M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
    const cloth = M("#FAFAFA"), brass = rt.own(new THREE.MeshStandardMaterial({ color: "#FFB300", metalness: 0.8, roughness: 0.3 })), silver = rt.own(new THREE.MeshStandardMaterial({ color: "#CFD8DC", metalness: 0.9, roughness: 0.2 }));
    const top = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.62, 0.32, 0.9)), cloth); top.position.y = 0.66; g.add(top);
    for (const [dx, dz] of [[-0.26, -0.38], [0.26, -0.38], [-0.26, 0.38], [0.26, 0.38]]) { const l = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6)), brass); l.position.set(dx, 0.25, dz); g.add(l); }
    const plate = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 18)), cloth); plate.position.set(0, 0.83, 0.12); g.add(plate);
    const dome = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.18, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), silver); dome.position.set(0, 0.84, 0.12); g.add(dome);
    // the dishes: pancakes (a stack + butter + syrup) · the kugel club · a sundae (+ a sparkler) · lemonade
    const food = [];
    { const f = new THREE.Group(), cake = M("#E0A85A"); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.12, 0.12, 0.035, 14)), cake); c.position.y = 0.02 + i * 0.037; f.add(c); }
      const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.05, 0.03, 0.05)), M("#FFF59D")); b.position.y = 0.21; f.add(b); f.userData.layers = f.children.slice(0, 5); food.push(f); }
    { const f = new THREE.Group(), bread = M("#F3D9A4"), kugel = M("#E8B04A"); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.2, 0.035, 0.12)), i % 2 ? kugel : bread); c.position.y = 0.02 + i * 0.037; f.add(c); } f.userData.layers = f.children.slice(); food.push(f); }
    { const f = new THREE.Group(), glass = rt.own(new THREE.MeshStandardMaterial({ color: "#E3F2FD", transparent: true, opacity: 0.55 })); const cup = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.09, 0.05, 0.14, 12)), glass); cup.position.y = 0.07; f.add(cup);
      const sc = [M("#FFF3E0"), M("#F8BBD0"), M("#6D4C41")]; for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.06, 10, 8)), sc[i]); b.position.set(Math.cos(i * 2.1) * 0.03, 0.17 + i * 0.05, Math.sin(i * 2.1) * 0.03); f.add(b); }
      const ch = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.025, 8, 6)), M("#D32F2F")); ch.position.y = 0.3; f.add(ch); f.userData.layers = f.children.slice(1).reverse(); food.push(f); }
    { const f = new THREE.Group(), lem = rt.own(new THREE.MeshStandardMaterial({ color: "#FFF59D", transparent: true, opacity: 0.8 })); const gl = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.06, 0.05, 0.2, 12)), lem); gl.position.y = 0.1; f.add(gl);
      const st = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 4)), M("#E53935")); st.position.set(0.02, 0.2, 0); st.rotation.z = 0.25; f.add(st); f.userData.layers = []; f.userData.fill = gl; food.push(f); }
    for (const f of food) { f.position.set(0, 0.84, 0.12); f.visible = false; g.add(f); }
    g.visible = false; rt.add(g);
    D.svc = { g, dome, food, plate };
    return D.svc;
}
function bellhop(rt, dish = 0) {
    const D = rt.data;
    if (!D.manny) D.manny = rt.person("manny", "npcMan", { x: RDOOR.x - 0.9, z: RDOOR.z - 0.5, ry: Math.PI }, { name: BELLHOP.name, colors: BELLHOP.colors });
    D.manny.p.obj.visible = true;
    D.manny.p.obj.position.set(RDOOR.x, 0, RDOOR.z - 0.3);
    // the cart rolls in ahead of him, from the door to the foot of the bed
    const C = serviceCart(rt);
    C.g.visible = true; C.dome.visible = true;
    C.food.forEach((f, i) => { f.visible = i === dish; f.scale.set(1, 1, 1); for (const l of f.userData.layers || []) l.visible = true; if (f.userData.fill) f.userData.fill.scale.y = 1; });
    D.svcDish = dish; D.svcRoll = 0; D.svcEat = 0; D.svcBites = 0;
    D.cartT = 14;
}

async function sleep(rt) {
    const D = rt.data, s = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null;
    if (!s || D.morning || s.napped) { rt.bubble("Housekeeping will understand.", rt.lulu.obj, 2.6); return; }
    if (s.kind === "day") return nap(rt, s);
    rt.bubble(pick(LINES.sleep), rt.lulu.obj, 2.2);
    rt.busy = true;
    await rt.wait(1.6);
    if (rt.disposed) return;
    try { if (ctx.atmos && ctx.atmos.sleepTill) ctx.atmos.sleepTill(7.6); } catch (e) { /* no sky */ }
    dissolve(() => {
        D.morning = true;
        if (D.view) D.view.redraw(0);
        rt.lulu.obj.position.set(BED.x + 1.5, 0, BED.z + 0.9);
        rt.lulu.obj.rotation.y = -Math.PI / 2;
        rt.updateCamera(0, true);
    }, { ms: 900 });
    if (!D.morning) { D.morning = true; if (D.view) D.view.redraw(0); }
    s.slept = (s.slept | 0) + 1; ctx.hotel.saveSoon();
    // a real night's rest: features/perks (rested + breakfast) — its own API, a suite rests longest
    try { if (ctx.perks && ctx.perks.stay) ctx.perks.stay({ place: "hotel", tier: s.suite ? 3 : s.from !== "paid" ? 2 : 1, nights: 1 }); } catch (e) { console.warn("[hotel] perks", e); }
    emit("hotel:sleep", { room: s.room });
    emit("stat", { id: "hotelNights", n: 1 });
    rt.busy = false;
    rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(LINES.morning), rt.lulu.obj, 2.8); } });
    rt.timers.push({ once: true, t: 4.2, gate: false, fn: () => { if (!rt.disposed && D.inRoom) { bellhop(rt, 0); rt.bubble("Breakfast! Compliments of the TKA.", D.manny.p.obj, 2.8); } } });
}

/** 🕒 A DAY ROOM's bed: a nap + a shower → a shorter Rested (STAY2.dayRested); her day goes on — no morning, no breakfast,
 *  the next run doesn't start here. Once a day room. */
async function nap(rt, s) {
    rt.bubble(LINES.nap || "Twenty minutes. Then a shower. Then I'm a new woman.", rt.lulu.obj, 2.2);
    rt.busy = true;
    await rt.wait(1.4);
    if (rt.disposed) return;
    dissolve(() => { rt.lulu.obj.position.set(BED.x + 1.5, 0, BED.z + 0.9); rt.lulu.obj.rotation.y = -Math.PI / 2; rt.updateCamera(0, true); }, { ms: 700 });
    s.napped = 1; ctx.hotel.saveSoon();
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give("rested", { mins: STAY2.dayRested, from: "hotel" }); } catch (e) { console.warn("[hotel] nap", e); }
    emit("hotel:nap", { mins: STAY2.dayRested });
    rt.busy = false;
    tone(520, 0.2, "sine", 0.04, 780);
    rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed) rt.bubble("Napped. Showered. The robe smelled like 1962.", rt.lulu.obj, 2.8); } });
}

/** 🌅 Her day starts here (wake.js): the lobby builds with her already in her room, in the morning — sunrise in the window,
 *  her line, Manny with breakfast. */
export function wakeUp(rt) {
    const D = rt.data;
    D.morning = true;
    if (D.view) D.view.redraw(0);
    goRoom(rt, { cut: false });
    rt.lulu.obj.position.set(BED.x + 1.5, 0, BED.z + 0.9);
    rt.lulu.obj.rotation.y = -Math.PI / 2;
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = -Math.PI / 2;
    rt.updateCamera(0, true);
    rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(LINES.morning), rt.lulu.obj, 2.8); } });
    rt.timers.push({ once: true, t: 4.0, gate: false, fn: () => { if (!rt.disposed && D.inRoom) { bellhop(rt, 0); rt.bubble("Good morning! Breakfast, compliments of the TKA.", D.manny.p.obj, 2.8); } } });
    emit("hotel:wake", {});
}
