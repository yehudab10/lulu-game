// features/qtrain/manhattan.js — 🌆 THE Q TO MANHATTAN (roadmap 84): the line's table for ./engine.js, what goes by outside its windows,
// its pins. On at AVENUE J while the Q the board calls "→ MANHATTAN" stands there (or stay on from Kings Hwy / Avenue M); over the
// bridge, through the tunnel, up the stairs onto Broadway (./entrance.js); home by the same stairs. The far end is features/manhattan's
// town, built during the ride; the toll, the tunnels and what they cost a driver are not touched.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { makeLine } from "./engine.js";
import { canvas, seeded, sky, roofs, strip } from "./view.js";
import { SWITCH, RIDE, LEG, SAY, STOPS } from "./data.js";
import { entrance } from "./entrance.js";
import { S as SUB } from "../subway/fare.js";
import { MSAY } from "../subway/moments-data.js";
import { SWITCH as SUBWAY } from "../subway/data.js";
import { saveSoon } from "../../core/save.js";

const M = () => ctx.manhattan;
export const qOn = () => !!(SWITCH.on && M() && M().on);
const here = () => !!(M() && M().in());

// ── outside ──────────────────────────────────────────────────────────────
// (sitting, the window shows a far wall from y 0.1 to 2.8: rows 117–197 of a 256-row picture hung 6.65 down to −1.85)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** The river from the bridge: out — the far bank; home — the harbour, with the green lady on her island. */
function river(g, R, dark, cold, out) {
    sky(g, dark, cold);
    if (!dark) for (let i = 0; i < 7; i++) { const x = R() * 1024, y = 60 + R() * 60; g.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 20 - 30, y + (k % 2) * 4, 24, 8, 0, 0, 7); g.fill(); } }
    else for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + R() * 0.5})`; g.fillRect(R() * 1024, R() * 120, 1.5, 1.5); }
    // the far bank: low, hazy
    for (let x = 0; x < 1024; x += 16) { const h = out ? 5 + R() * 9 : 2 + R() * 4; g.fillStyle = dark ? "#202B4C" : cold ? "#9FB2BF" : "#9CC0CF"; g.fillRect(x, 155 - h, 17, h + 2); if (dark && R() < 0.6) { g.fillStyle = "#FFD98A"; g.fillRect(x + 4 + R() * 8, 155 - h * 0.6, 2, 2); } }
    const w = g.createLinearGradient(0, 155, 0, 256);
    w.addColorStop(0, dark ? "#22345A" : cold ? "#86A3B1" : "#6DB7D3"); w.addColorStop(1, dark ? "#0E1A36" : cold ? "#4F7183" : "#2C7FA6");
    g.fillStyle = w; g.fillRect(0, 155, 1024, 101);
    for (let i = 0; i < 260; i++) { const y = 157 + R() * R() * 96, k = (y - 155) / 100; g.fillStyle = dark && R() < 0.35 ? `rgba(255,217,138,${0.15 + R() * 0.3})` : `rgba(255,255,255,${0.1 + R() * 0.28})`; g.fillRect(R() * 1024, y, 4 + k * 26 * R() + 3, 1 + k * 1.4); }
    if (out) return;
    // the green lady (a bagel held high), on her little island
    const x = 470, y = 158, c = dark ? "#4E8C7B" : "#6FB79F", s = dark ? "#38685C" : "#4F9480";
    g.fillStyle = dark ? "#2C3A3A" : "#8DA27C"; g.beginPath(); g.ellipse(x, y + 1, 34, 5, 0, 0, 7); g.fill();
    g.fillStyle = dark ? "#5A5C66" : "#C9BDA6"; g.fillRect(x - 9, y - 13, 18, 13); g.fillRect(x - 6, y - 19, 12, 7);
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 5.5, y - 19); g.lineTo(x - 3, y - 37); g.lineTo(x + 3, y - 37); g.lineTo(x + 5.5, y - 19); g.fill();
    g.fillStyle = s; g.fillRect(x - 0.6, y - 35, 1.4, 16); g.fillStyle = c; g.beginPath(); g.arc(x, y - 40, 2.8, 0, 7); g.fill();
    for (let k = -2; k <= 2; k++) { g.strokeStyle = c; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y - 42); g.lineTo(x + k * 2.2, y - 46.5 + Math.abs(k) * 0.7); g.stroke(); }
    g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2.5, y - 35); g.lineTo(x + 6.5, y - 48); g.stroke();
    g.strokeStyle = dark ? "#FFCF6B" : "#D8923B"; g.lineWidth = 2.4; g.beginPath(); g.arc(x + 7, y - 52, 3.2, 0, 7); g.stroke();
}
/** Lower Manhattan from the water: three rows of towers on a clear sky. */
function skyline(g, R, dark) {
    const rows = [[26, 0.55, dark ? ["#26335A", "#2B3963"] : ["#A9BECB", "#B5C7D1"]], [21, 0.85, dark ? ["#1D2747", "#232E52", "#2A2F4A"] : ["#8CA7B8", "#C2B49A", "#9DB2BD"]], [17, 0.62, dark ? ["#151D38", "#1C2440", "#251F38"] : ["#C9B99A", "#7FA6C2", "#A8674F", "#BFAE8E", "#6F97B5"]]];
    rows.forEach(([n, top, cols], r) => {
        for (let i = 0; i < n; i++) {
            const w = 1024 / n, mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 1.5, h = 256 * top * (0.3 + 0.7 * R()) * (0.45 + 0.55 * mid), x = i * w + (R() - 0.5) * w * 0.4, bw = w * (0.72 + R() * 0.34), y = 256 - h;
            g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(x, y, bw, h);
            const cr = R();
            if (cr < 0.35) { g.fillRect(x + bw * 0.2, y - 9, bw * 0.6, 9); g.fillRect(x + bw * 0.36, y - 16, bw * 0.28, 8); } else if (cr < 0.5) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw / 2, y - 22); g.lineTo(x + bw, y); g.fill(); g.fillRect(x + bw / 2 - 1, y - 36, 2, 16); }
            if (!r) continue;
            g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(x + bw * 0.72, y, bw * 0.28, h);
            for (let wy = y + 7; wy < 250; wy += 8) for (let wx = x + 4; wx < x + bw - 5; wx += 7) { if (dark ? R() < 0.42 : R() < 0.8) { g.fillStyle = dark ? (R() < 0.8 ? "#FFDB8F" : "#BFE3FF") : "rgba(40,62,80,.34)"; g.fillRect(wx, wy, 3.4, 4.2); } }
        }
    });
}
/** The bridge itself, right outside: blue steel, the big cable dipping between two towers. */
function steel(g, dark) {
    const c = dark ? "#2A3B5C" : "#5B86AE", c2 = dark ? "#1F2D49" : "#46708F";
    g.lineCap = "round";
    g.strokeStyle = c2; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= 1024; x += 16) { const k = (x - 512) / 512, y = 150 - 170 * k * k; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.lineWidth = 2; for (let x = 32; x < 1024; x += 64) { const k = (x - 512) / 512; g.beginPath(); g.moveTo(x, 150 - 170 * k * k); g.lineTo(x, 214); g.stroke(); }
    g.fillStyle = c; g.fillRect(0, 0, 26, 256); g.fillRect(998, 0, 26, 256); g.fillStyle = c2; g.fillRect(20, 0, 6, 256); g.fillRect(1018, 0, 6, 256);
    g.fillStyle = c; g.fillRect(0, 196, 1024, 9); g.fillRect(0, 226, 1024, 30);
    g.lineWidth = 3; g.strokeStyle = c; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 226); g.lineTo(x + 32, 200); g.lineTo(x + 64, 226); g.stroke(); }
}
/** The dark: ribs, pipes, a lamp every so often. */
function tunnel(g, R) {
    g.fillStyle = "#15171C"; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${0.015 + R() * 0.04})`; g.fillRect(R() * 1024, R() * 256, 20 + R() * 60, 6 + R() * 22); }
    for (let x = 0; x < 1024; x += 128) { g.fillStyle = "#0D0E12"; g.fillRect(x, 0, 16, 256); g.fillStyle = "#23262D"; g.fillRect(x + 16, 0, 3, 256); }
    for (const [y, h, c] of [[196, 7, "#30343C"], [208, 4, "#5B3A2A"], [70, 5, "#2A2E36"]]) { g.fillStyle = c; g.fillRect(0, y, 1024, h); }
    for (const [x, c] of [[72, "255,214,140"], [328, "255,214,140"], [584, "150,220,255"], [840, "255,214,140"]]) {
        const k = g.createRadialGradient(x, 112, 2, x, 122, 92); k.addColorStop(0, `rgba(${c},.95)`); k.addColorStop(0.08, `rgba(${c},.5)`); k.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = k; g.fillRect(x - 100, 20, 200, 200); g.fillStyle = `rgb(${c})`; g.fillRect(x - 9, 108, 18, 7); g.fillStyle = "#3A3E46"; g.fillRect(x - 11, 104, 22, 4);
    }
}
/** The station: white tile, a green band, its name on every panel. */
function platform(g, [a, b]) {
    g.fillStyle = "#E9E4D6"; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = "rgba(90,80,60,.16)"; for (let y = 0; y < 256; y += 12) { g.fillRect(0, y, 1024, 1); for (let x = (y / 12) % 2 * 12; x < 1024; x += 24) g.fillRect(x, y, 1, 12); }
    g.fillStyle = "#1F6B4F"; g.fillRect(0, 74, 1024, 10); g.fillRect(0, 172, 1024, 6); g.fillStyle = "#D9A441"; g.fillRect(0, 84, 1024, 3);
    for (const x of [128, 640]) {
        g.fillStyle = "#D9A441"; g.fillRect(x - 6, 92, 268, 76); g.fillStyle = "#17513C"; g.fillRect(x, 98, 256, 64);
        g.fillStyle = "#FFF8E6"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 32px Georgia, serif"; g.fillText(a, x + 128, 118, 240); g.font = "700 22px Georgia, serif"; g.fillText(b, x + 128, 146, 240);
    }
    for (const x of [16, 474, 528, 986]) { const k = g.createLinearGradient(x, 0, x + 24, 0); k.addColorStop(0, "#2B7A5B"); k.addColorStop(1, "#174B37"); g.fillStyle = k; g.fillRect(x, 0, 24, 256); }
}
function boat(g, dark, out) {
    const lit = dark ? "#FFE3A0" : "#37505E";
    if (out) {      // the ferry
        g.fillStyle = "#E57C23"; g.beginPath(); g.moveTo(8, 84); g.lineTo(248, 84); g.lineTo(232, 112); g.lineTo(24, 112); g.fill();
        g.fillRect(28, 56, 200, 28); g.fillStyle = "#F4933A"; g.fillRect(52, 34, 150, 22); g.fillStyle = "#C2611A"; g.fillRect(112, 14, 28, 20);
        g.fillStyle = lit; for (let x = 38; x < 220; x += 18) g.fillRect(x, 64, 11, 10); for (let x = 62; x < 194; x += 18) g.fillRect(x, 40, 11, 9);
    } else {        // a tug and its barge of bagels
        g.fillStyle = "#7A2E2E"; g.fillRect(20, 92, 128, 20); g.fillStyle = "#D49A4B"; for (let i = 0; i < 11; i++) { g.beginPath(); g.arc(34 + i * 10, 88 - (i % 3) * 6, 9, 0, 7); g.fill(); }
        g.fillStyle = "#8B5A22"; for (let i = 0; i < 11; i++) { g.beginPath(); g.arc(34 + i * 10, 88 - (i % 3) * 6, 3, 0, 7); g.fill(); }
        g.fillStyle = "#1E5C8A"; g.beginPath(); g.moveTo(166, 90); g.lineTo(240, 84); g.lineTo(230, 112); g.lineTo(170, 112); g.fill();
        g.fillStyle = "#F2EEE2"; g.fillRect(182, 64, 32, 24); g.fillStyle = "#C62828"; g.fillRect(198, 44, 11, 20); g.fillStyle = lit; g.fillRect(187, 69, 9, 8); g.fillRect(201, 69, 9, 8);
        g.strokeStyle = "#333"; g.lineWidth = 2; g.beginPath(); g.moveTo(148, 98); g.lineTo(168, 98); g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(2, 111, 252, 4);
}
/** A small door in the tunnel's wall, and a light under it. Nobody else ever looks up in time. */
function littleDoor(g) {
    const k = g.createRadialGradient(64, 150, 6, 64, 130, 120); k.addColorStop(0, "rgba(255,214,140,.75)"); k.addColorStop(1, "rgba(255,214,140,0)"); g.fillStyle = k; g.fillRect(0, 0, 128, 256);
    g.fillStyle = "#1F6B4F"; g.fillRect(30, 60, 68, 160); g.fillStyle = "#F6D58E"; g.fillRect(36, 66, 56, 154); g.fillStyle = "#4E3A2B"; g.fillRect(36, 66, 40, 150); g.fillStyle = "#6B5138"; g.fillRect(42, 74, 28, 60); g.fillRect(42, 144, 28, 62); g.fillStyle = "#D9A441"; g.fillRect(68, 140, 5, 8);
}
/** The far wall's layers, each on both sides of the car (the other side's pictures run the other way). → tick(dt, u, sx, v) */
function view(rt, { out, dark, cold, day }) {
    const sides = [1, -1], own = o => rt.own(o);
    /** A picture on both sides: x = metres out, w × h, its middle's height; `of` = the share of the canvas shown (null: all of it, still). */
    const layer = (paint, { x, w, h, y, of = null, order = 0, clear = true, size = [1024, 256] }) => {
        const { c, g } = canvas(size[0], size[1]); paint(g);
        const base = strip(rt, c, of || 1), geo = own(new THREE.PlaneGeometry(w, h)), L = { m: [], t: [] };
        for (const s of sides) {
            const t = s > 0 ? base : own(base.clone()), mat = own(new THREE.MeshBasicMaterial({ map: t, transparent: clear, fog: false, depthWrite: !clear }));
            const m = new THREE.Mesh(geo, mat); m.position.set(s * x, y, 0); m.rotation.y = -s * Math.PI / 2; m.renderOrder = order; rt.add(m);
            L.m.push(m); L.t.push([t, s]);
        }
        L.roll = k => { for (const [t, s] of L.t) t.offset.x = (t.offset.x + k * s + 2) % 1; };
        L.at = z => { for (const m of L.m) m.position.z = z; };
        L.show = k => { for (const m of L.m) { m.visible = k > 0.01; if (clear) m.material.opacity = k; } };
        L.each = f => L.m.forEach(f);
        return L;
    };
    const FAR = { w: 44, h: 8.5, y: 2.4, of: 0.55 };
    const city = layer(g => { sky(g, dark, cold); roofs(g, seeded(3), dark); }, { ...FAR, x: 7.05, clear: false });
    const water = layer(g => river(g, seeded(11), dark, cold, out), { ...FAR, x: 7, order: 1 });
    const towers = layer(g => skyline(g, seeded(out ? 5 : 9), dark), { x: 6.95, w: 22, h: 3.1, y: 0, order: 2 });
    const ship = layer(g => boat(g, dark, out), { x: 6.9, w: 2, h: 1, y: 1.3, order: 3, size: [256, 128] });
    const span = layer(g => steel(g, dark), { x: 3.4, w: 44, h: 4.6, y: 1.5, of: 1.6, order: 4 });
    const hole = layer(g => tunnel(g, seeded(21)), { x: 2.4, w: 60, h: 4.4, y: 1.5, of: 2.6, order: 5, clear: false });
    const little = SUBWAY.on ? layer(littleDoor, { x: 2.39, w: 1.3, h: 2.6, y: 1.35, order: 6, size: [128, 256] }) : null; let seen = !!SUB.saw || !SUBWAY.on;
    const halts = STOPS.map(q => layer(g => platform(g, q.wall), { x: 2.35, w: 40, h: 4.4, y: 1.5, of: 2, order: 6, clear: false }));
    const ease = k => 1 - (1 - k) * (1 - k), SUN = rt.set.sun, dir = out ? 1 : -1;
    return (dt, s0, sx) => {
        // (p: 0 = Brooklyn … 1 = the first station, whichever way she rides; past it the line stays underground)
        const p = clamp(s0), { roofs: a, bridge: b, tunnel: c } = LEG;
        const br = clamp((p - a) / 0.05), tn = clamp((p - b) / 0.035), w = 1 - c;
        city.roll(sx * 0.055); water.roll(sx * 0.006); span.roll(sx * 0.5); hole.roll(sx * 0.6);
        city.show(br < 1 ? 1 : 0); water.show(tn < 1 ? br : 0);
        // the skyline comes up out of the river as she crosses (and sinks back into it on the way home)
        const k = clamp((p - a) / (b - a)), s = 0.17 + 0.5 * Math.pow(k, 1.6), on = tn < 1 ? clamp((p - a - 0.02) / 0.05) : 0;
        towers.show(on); towers.each(m => { m.scale.set(s, s, 1); m.position.y = 1.49 + 1.55 * s; }); towers.at(-7 + k * 4);
        ship.show(on); ship.at(dir * (6 - (out ? k : 1 - k) * 15));
        // the steel slides in from ahead, the tunnel's mouth after it, the platform last, slowing down
        span.show(br > 0 && tn < 1 ? 1 : 0); span.at((1 - ease(br)) * 44);
        hole.each(m => { m.visible = tn > 0; }); hole.at((1 - tn) * 60);
        if (little) { const q = tn >= 1 ? (p - 0.8) / 0.03 : 9; little.show(Math.abs(q) < 1 ? 1 : 0); little.at(-q * 13); if (!seen && out && Math.abs(q) < 0.3) { seen = true; SUB.saw = 1; saveSoon(); rt.bubble(MSAY.saw, rt.lulu.obj, 3.2); } }
        // (each platform slides in as the train nears it, and away behind her when she rides on)
        halts.forEach((L, i) => { const q = (s0 - (i + 1)) / w, near = Math.abs(q) < 1; L.each(m => { m.visible = near; }); if (near) L.at(-Math.sign(q) * q * q * 48); });
        SUN.intensity = day * (1 - 0.7 * tn);
    };
}

const O = () => M().origin;
/** A row of data.js › STOPS as a stop of the line: its entrance is where she comes up and goes down. */
function stopOf(q) {
    const E = entrance(q);
    return Object.assign({}, q, {
        /** The top of the stairs, or { x, z, h } in the town's metres. */
        at(where) { const p = where && typeof where === "object" ? where : E.at(); return { x: O().x + p.x, z: O().z + p.z, h: p.h || 0 }; },
        near: E.near, up: E.up, down: E.down,
    });
}
export const LINE = makeLine({
    id: "manhattan", event: "qtrain:ride", on: qOn, here, ride: RIDE, say: SAY,
    room: { id: "manhattanQ", tagline: "Next stop: over the bridge", sign: (out, last) => (out ? ["MANHATTAN", last.name + " · the bridge is included"] : ["BROOKLYN", "AVENUE J · you know the way"]) },
    card: { out: ["Q · to Manhattan", "Stand clear of the closing doors"], back: ["Q · to Brooklyn", "Stand clear of the closing doors"], home: ["Avenue J", "Watch your step"] },
    view, town: "manhattan", get away() { return { x: O().x + 900, z: O().z + 900 }; },
    stops: STOPS.map(stopOf),
    takesCar: true,
    first: ["manhattanQ", "Over the bridge on the Q"],
});

/** Avenue J's station door, Midwood's own metres (test qtrain checks it). */
const AVE_J = [49.2, 238];
// ── 📍 the Map: the way there (Avenue J, in Midwood), and the way home once she's in Manhattan ──
on("boot", () => {
    const P = ctx.pins; if (!SWITCH.on || !P || !P.add) return;
    P.add({ id: "midwood:manhattanQ", name: "The Q to Manhattan", icon: "🌆", cat: "town", town: "midwood", local: AVE_J, group: "midwood", sub: "from Avenue J station, over the bridge", essential: true, hidden: () => !qOn() || here() });
    for (const q of STOPS) { const p = entrance(q).at(); P.add({ id: q === STOPS[0] ? "manhattan:q" : "manhattan:q:" + q.id, name: q === STOPS[0] ? "The Q home" : "The Q", icon: "🚇", cat: "town", town: "manhattan", local: [p.x, p.z], sub: q.where, essential: true, hidden: () => !qOn() || !here() }); }
});
ctx.qtrain = { get on() { return qOn(); }, stops: STOPS, go: LINE.go, goHome: LINE.goHome, debug: { SWITCH, LINE, Q: LINE.Q, CAR: LINE.CAR, board: LINE.board, find: LINE.find, outbound: LINE.outbound,
    /** Tests: one more stop, exactly as a row of data.js › STOPS would add it (its entrance goes up with the next visit). */
    addStop(row) { STOPS.push(row); LINE.L.stops.push(stopOf(row)); } } };
