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
import { ctx, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { findNodes } from "../../models.js";
import { pick, pool } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { LINES, ROOM_SERVICE, BELLHOP, STAY } from "./data.js";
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

function view(rt) {
    const draw = (g, w, h) => {
        const morning = !!rt.data.morning;
        const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
        if (morning) { sky.addColorStop(0, "#7EB6E8"); sky.addColorStop(0.7, "#FFD8A8"); sky.addColorStop(1, "#FFB07A"); }
        else { sky.addColorStop(0, "#5FA8E8"); sky.addColorStop(1, "#D7ECF8"); }
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        if (morning) { g.fillStyle = "#FFE7A0"; g.beginPath(); g.arc(w * 0.78, h * 0.56, 34, 0, 7); g.fill(); }
        g.fillStyle = "#86B064"; g.fillRect(0, h * 0.62, w, h);
        g.fillStyle = "#6E7478"; g.fillRect(0, h * 0.68, w, h * 0.12);
        g.fillStyle = "#F5F5F5"; for (let x = 14; x < w; x += 52) g.fillRect(x, h * 0.735, 26, 4);
        g.fillStyle = "#B0BEC5"; g.fillRect(0, h * 0.86, w, h * 0.06);
    };
    const p = canvasPlane(rt.set, RW - 1.2, 2.5, draw, { px: 1024 });
    p.mesh.position.set(RX, 1.55, ROOM.z0 + 0.1);
    rt.add(p.mesh);
    return p;
}
function jet(rt) {
    const g = new THREE.Group();
    const m = rt.own(new THREE.MeshBasicMaterial({ color: "#FAFAFA", toneMapped: false })), r = rt.own(new THREE.MeshBasicMaterial({ color: "#C62828", toneMapped: false }));
    const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.9, 0.09, 0.01)), m), w = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.16, 0.5, 0.01)), m), t = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.12, 0.2, 0.01)), r);
    w.position.x = 0.05; t.position.set(-0.4, 0.12, 0); g.add(b, w, t);
    g.visible = false; g.position.set(RX, 1.3, ROOM.z0 + 0.14);
    rt.add(g);
    return g;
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
    K.cyl(1.25, 1.25, 0.3, "#FAFAFA", RDOOR.x, 1.25, z1 - 0.15, { seg: 20 }).box(1.6, 2.3, 0.08, "#7F1D1D", RDOOR.x, 1.15, z1 - 0.1);
    // the bed: walnut base + headboard, white sheets, a red throw, two pillows
    K.box(2.1, 0.45, 2.3, "#5D4037", BED.x, 0.22, BED.z).box(2.0, 0.22, 2.2, "#FAFAFA", BED.x, 0.55, BED.z).box(2.02, 0.06, 1.0, "#C62828", BED.x + 0.35, 0.68, BED.z);
    K.box(0.15, 1.2, 2.4, "#4E342E", x0 + 0.2, 0.6, BED.z).box(0.45, 0.16, 0.7, "#FFF8E1", BED.x - 0.7, 0.72, BED.z - 0.55).box(0.45, 0.16, 0.7, "#FFF8E1", BED.x - 0.7, 0.72, BED.z + 0.55);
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
    D.view = view(rt);
    D.jet = jet(rt);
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
        rt.lulu.obj.position.set(RDOOR.x, 0, RDOOR.z - 0.6);
        rt.lulu.obj.rotation.y = Math.PI;
        if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.PI;
        D.inRoom = true;
        if (st.robe) robe(rt, true);
        rt.updateCamera(0, true);
    };
    if (cut) dissolve(swap);
    if (!D.inRoom) swap();         // (no renderer / skipping: dissolve calls swap anyway — this is a guard)
    emit("hotel:room", { room: st.room, suite: !!st.suite });
    rt.timers.push({ once: true, t: 0.9, gate: false, fn: () => { if (!rt.disposed && D.inRoom) rt.bubble(pick(LINES.room), rt.lulu.obj, 2.8); } });
    return true;
}
/** …and back to the lobby (out of the tube mouth on the right). */
export function goLobby(rt, TUBE) {
    const D = rt.data;
    if (!D.inRoom || rt.disposed) return false;
    const swap = () => {
        rt.bounds = D.lobbyBounds;
        rt.lulu.obj.position.set(TUBE.x - Math.sign(TUBE.x) * 0.2, 0, TUBE.z + 1.3);
        rt.lulu.obj.rotation.y = 0;
        if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0;
        D.inRoom = false;
        robe(rt, false);
        rt.updateCamera(0, true);
    };
    dissolve(swap);
    if (D.inRoom) swap();
    return true;
}

/** The room's ✋ (they only work while she's in it: each hot is out of reach from the lobby anyway). */
export function roomHots(rt, TUBE) {
    const D = rt.data, U = ctx.usables;
    const roomLine = pool(LINES.room), viewLine = pool(LINES.view);
    const st = () => (ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null);
    rt.hot({ id: "roomDoor", x: RDOOR.x, z: RDOOR.z - 0.2, r: 1.2, label: "🚇 Back down to the lobby", action: r => goLobby(r, TUBE) });
    rt.hot({ id: "phone", x: PHONE.x + 0.75, z: PHONE.z, r: 1.1, label: "📞 Room service", action: r => roomService(r) });
    rt.hot({ id: "robe", x: HOOK.x - 0.7, z: HOOK.z, r: 1.0, label: () => (D.robeOn ? "🧺 Hang up the robe" : "🥋 Put on the robe"),
        action: r => { const on = !D.robeOn; robe(r, on); const s = st(); if (s) { s.robe = on; ctx.hotel.saveSoon(); } r.bubble(pick(on ? LINES.robe : LINES.robeOff), r.lulu.obj, 2.6); emit("hotel:robe", { on }); } });
    rt.hot({ id: "view", x: RX - 0.4, z: ROOM.z0 + 0.9, r: 1.2, label: "✈️ Watch the planes", action: r => { flyBy(r); r.bubble(viewLine(), r.lulu.obj, 3); } });
    rt.hot({ id: "sleep", x: BED.x + 1.5, z: BED.z + 0.9, r: 0.9, label: () => (D.morning ? "🛏️ Make the bed (sort of)" : "😴 Sleep till morning"), enabled: () => !!st(), action: r => sleep(r) });
    if (U && U.attach) {
        U.attach(rt, { id: "roomBed", kind: "lie", what: "bed", x: BED.x + 1.45, z: BED.z - 0.5, r: 0.8, seat: { x: BED.x, y: 0.62, z: BED.z, ry: Math.PI / 2 }, col: "bed" });
        U.attach(rt, { id: "roomChair", kind: "sit", what: "armchair", x: CHAIR.x, z: CHAIR.z + 0.8, r: 0.7, seat: { x: CHAIR.x, z: CHAIR.z - 0.05, ry: 0 }, col: "chair" });
        U.attach(rt, { id: "roomCart", kind: "pour", what: "seltzer", label: "🥤 Pour a seltzer", x: CART.x - 0.75, z: CART.z, r: 0.7, col: "cart",
            onUse: (r, u, s, remote) => { if (!remote) r.bubble(pick(["*fssst* …the minibar is FREE? I love it here.", "*clink* …seltzer in a crystal glass. Fancy.", "*pours* To me!"]), r.lulu.obj, 2.4); } });
    }
}

function flyBy(rt) {
    const D = rt.data;
    if (!D.jet || D.jetT > 0) return;
    D.jetT = 5.5; D.jet.visible = true;
}
export function roomTick(rt, dt) {
    const D = rt.data;
    if (D.jet) {
        if (!(D.jetT > 0) && D.inRoom) rt.moment("jet", 14, 22, dt, () => flyBy(rt));
        if (D.jetT > 0) {
            D.jetT -= dt;
            const k = 1 - D.jetT / 5.5;
            D.jet.position.set(ROOM.x1 - 0.8 - k * (RW - 1.6), 1.0 + k * 0.9, ROOM.z0 + 0.14);
            D.jet.rotation.z = 0.18;
            if (D.jetT <= 0) D.jet.visible = false;
        }
    }
    if (D.cartT > 0) {
        D.cartT -= dt;
        if (D.cartT <= 0 && D.manny) { D.manny.p.obj.visible = false; }
    }
}

async function roomService(rt) {
    const D = rt.data, s = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null;
    if (!s) return;
    if ((s.rs | 0) >= STAY.roomService) return rt.say("Lulu", LINES.rsMax, { emoji: "📞" });
    const i = await rt.choose(BELLHOP.name, LINES.rsMenu, [...ROOM_SERVICE.map(r => r[0]), "📴 Never mind"], { emoji: "📞" });
    if (i < 0 || i >= ROOM_SERVICE.length) return;
    s.rs = (s.rs | 0) + 1; ctx.hotel.saveSoon();
    emit("hotel:roomService", { what: i });
    tone(660, 0.12, "sine", 0.08, 520);
    rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => {
        if (rt.disposed || !D.inRoom) return;
        bellhop(rt);
        rt.bubble(LINES.rsDone, D.manny.p.obj, 2.6);
        rt.timers.push({ once: true, t: 2.8, gate: false, fn: () => { if (!rt.disposed) rt.bubble(ROOM_SERVICE[i][1], rt.lulu.obj, 3); } });
    } });
}
function bellhop(rt) {
    const D = rt.data;
    if (!D.manny) D.manny = rt.person("manny", "npcMan", { x: RDOOR.x - 0.9, z: RDOOR.z - 0.5, ry: Math.PI }, { name: BELLHOP.name, colors: BELLHOP.colors });
    D.manny.p.obj.visible = true;
    D.manny.p.obj.position.set(RDOOR.x - 0.9, 0, RDOOR.z - 0.5);
    D.cartT = 5.5;
}

async function sleep(rt) {
    const D = rt.data, s = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null;
    if (!s || D.morning) { rt.bubble("*tucks the sheet in, badly* …housekeeping will understand.", rt.lulu.obj, 2.6); return; }
    rt.bubble(pick(LINES.sleep), rt.lulu.obj, 2.2);
    rt.busy = true;
    await rt.wait(1.6);
    if (rt.disposed) return;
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
    rt.timers.push({ once: true, t: 4.2, gate: false, fn: () => { if (!rt.disposed && D.inRoom) { bellhop(rt); rt.bubble("Breakfast! Compliments of the TKA. *bows*", D.manny.p.obj, 2.8); } } });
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
    rt.timers.push({ once: true, t: 4.0, gate: false, fn: () => { if (!rt.disposed && D.inRoom) { bellhop(rt); rt.bubble("Good morning! Breakfast, compliments of the TKA. *bows*", D.manny.p.obj, 2.8); } } });
    emit("hotel:wake", {});
}
