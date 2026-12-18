// features/phonestore/front.js — KUMQUAT ON KINGS HWY: the storefront that said "KINGS HWY SAVINGS BANK — NOW A PHONE STORE,
// coming soon" (features/storefronts NAMED row, `reserved: "phonestore"`) is ours once the switch is on: its ✋ walks her in
// (the store's hours, storefronts/hours.js: closed → the door rattles + one line), a lit window display either side of the
// door (white tables, phones, the kumquat) and the logo over it — ONE mesh, ONE small canvas texture, only while she's in
// Midwood — and the store's place on the 📱 Map (ctx.pins; found by walking past, like every shop).
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { openAt, nextOpen } from "../storefronts/hours.js";
import { FRONT, TUNE, L, SIGN, LOGO } from "./data.js";
import { live } from "./state.js";
import { drawKumquat, drawScreen } from "./art.js";
import { ROOM_ID } from "./room.js";

export const FS = { town: null, f: null, mesh: null, tex: null, log: [] };
const say = t => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, 3.4); };
export const shopOpen = () => (FS.force != null ? FS.force : openAt(TUNE.hours));

/** The front in the town she's in (or null). */
export function frontHere() {
    const SF = ctx.storefronts;
    if (!SF || !SF.debug || !ctx.town || !ctx.town.active) return null;
    return SF.debug.F.list.find(f => f.st && f.st.reserved === "phonestore" && f.door) || null;
}
export function claimTown() {
    const id = ctx.town && ctx.town.active ? ctx.town.id : null;
    if (!live()) { if (FS.town) drop(); return; }
    if (id === FS.town && FS.f) return;
    drop();
    FS.town = id;
    const f = frontHere(), SF = ctx.storefronts;
    if (!f || !SF || !SF.claim) return;
    FS.f = f;
    SF.claim(f.id, {
        get label() { return shopOpen() ? L.label.open : L.label.closed.replace("{when}", nextOpen(TUNE.hours) || "back soon"); },
        get walkIn() { return shopOpen() ? { id: ROOM_ID } : null; },      // (open: walked straight into, like any shop)
        enter: () => enter(f),
    });
    look(f);
    if (f.dlx != null && ctx.pins && ctx.pins.add) {
        try { ctx.pins.add({ id: "phonestore:kumquat", name: "Kumquat", icon: "📱", cat: "shops", town: id, local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: L.pin }); } catch (e) { /* no pins */ }
    }
    FS.log.push({ ev: "claim", town: id, front: f.id });
}
export function drop() {
    if (FS.f && ctx.storefronts && ctx.storefronts.release) ctx.storefronts.release(FS.f.id);
    if (FS.mesh) { FS.mesh.removeFromParent(); FS.mesh.geometry.dispose(); FS.mesh.material.dispose(); FS.mesh = null; }
    FS.f = null; FS.town = null;
}

/** ✋ at the door: in (open) or the door rattles (closed). */
export function enter(f) {
    if (!live()) return false;
    if (!shopOpen()) { say(`"${L.shut}" — ${nextOpen(TUNE.hours) || "back soon"}`); if (ctx.doors && f.door) ctx.doors.rattle(f.door.x, f.door.z); return true; }
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg) return false;
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
    const ref = { id: "phonestore:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    emit("phonestore:enter", { front: f.id });
    if (ctx.pins && ctx.pins.discover) { try { ctx.pins.discover("phonestore:kumquat"); } catch (e) { /* */ } }
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}

// ── the look: two lit windows + the logo over the door (one mesh) ──
function texture() {
    if (FS.tex) return FS.tex;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d");
    // cell 0 (x 0–255): a shop window — the white room behind the glass, a pale-wood table, three phones on stands
    g.fillStyle = "#F4F6F8"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 34);                        // the light strip's glow
    g.fillStyle = "#E2CDA6"; g.fillRect(14, 168, 228, 14); g.fillStyle = "#EEEEEE"; g.fillRect(30, 182, 10, 74); g.fillRect(216, 182, 10, 74);
    for (let i = 0; i < 3; i++) {
        const x = 46 + i * 62, y = 92;
        g.fillStyle = "#B0BEC5"; g.fillRect(x + 14, 158, 14, 10);
        g.fillStyle = ["#2f6f8f", "#4a4f57", "#c9a86a"][i]; g.beginPath(); g.roundRect(x, y, 42, 70, 7); g.fill();
        drawScreen(g, x + 4, y + 5, 34, 60, i);
    }
    drawKumquat(g, 128, 54, 40);
    g.strokeStyle = "rgba(160,190,210,.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 253);   // the glass's frame
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(150, 0); g.lineTo(196, 0); g.lineTo(80, 256); g.lineTo(34, 256); g.fill();   // a reflection
    // cell 1 (x 256–511): the logo panel — the kumquat + KUMQUAT, white on a glass-white
    g.fillStyle = LOGO.glass; g.fillRect(256, 0, 256, 256);
    drawKumquat(g, 384, 104, 150);
    g.fillStyle = "#37474F"; g.font = "600 34px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(SIGN[0], 384, 222);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return (FS.tex = tex);
}
function look(f) {
    if (FS.mesh || !ctx.scene) return;
    const fa = f.facade || { x: f.door.x, z: f.door.z };
    const pos = [], uv = [], idx = [];
    const quad = (cx, cy, cz, w, h, cell) => {
        const b = pos.length / 3, u0 = cell * 0.5 + 0.002, u1 = cell * 0.5 + 0.498;
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(cx - f.ux * a * w / 2 + f.nx * 0.05, cy + c * h / 2, cz - f.uz * a * w / 2 + f.nz * 0.05);
        uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    for (const o of [-2.5, 2.5]) quad(fa.x + f.ux * o, 1.45, fa.z + f.uz * o, 2.1, 1.7, 0);
    quad(f.door.x, 3.0, f.door.z, 0.9, 0.9, 1);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texture(), side: THREE.FrontSide, toneMapped: false }));      // (faces the street only: from the door, behind it, nothing)
    m.name = "phonestoreFront"; m.frustumCulled = false;
    ctx.scene.add(m);
    FS.mesh = m;
}

on("town:enter", () => { FS.town = null; claimTown(); });
on("town:built", () => { FS.town = null; claimTown(); });
on("town:leave", () => drop());
on("title", () => drop());
