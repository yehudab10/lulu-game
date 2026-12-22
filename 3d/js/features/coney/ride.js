// features/coney/ride.js — 🚇 THE Q TO THE LAST STOP, and home again (ci/coney). The ride itself is features/qtrain/engine.js (the
// card, the car, the friends, the far end built ahead); this file is Coney Island's table: on at KINGS HWY in Midwood while the Q
// the board calls "→ CONEY ISLAND" stands there (or stay on from Avenue J / M), Brooklyn's roofs and then the sea and the wheel,
// out of the terminal's doors onto Surf Ave. Home: ✋ at the same doors — a Q is always waiting. ctx.coney.go(spot?) / goHome().
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeLine } from "../qtrain/engine.js";
import { canvas, seeded, sky, roofs, strip } from "../qtrain/view.js";
import { SPOTS, STATION, ORIGIN, toWorld } from "./layout.js";
import { TOWN, RIDE, SAY } from "./data.js";
import { coneyOn, here, night, winter } from "./index.js";

/** The shore: the sea, the sand, the boards, the wheel and the coaster's hills. */
export function shore(g, R, dark, cold) {
    const sea = g.createLinearGradient(0, 118, 0, 200); sea.addColorStop(0, dark ? "#1A2C4E" : cold ? "#5F8296" : "#2E86B5"); sea.addColorStop(1, dark ? "#24395C" : cold ? "#86A5B0" : "#4FC3D0");
    g.fillStyle = sea; g.fillRect(0, 118, 1024, 90);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.35})`; g.fillRect(R() * 1024, 124 + R() * 74, 8 + R() * 26, 1.5); }
    g.fillStyle = dark ? "#4B4238" : "#E6D2A4"; g.fillRect(0, 200, 1024, 26);
    g.fillStyle = dark ? "#3A2C22" : "#9A6F4B"; g.fillRect(0, 222, 1024, 34);
    // the wheel + the coaster's hills, standing against the sea
    g.strokeStyle = dark ? "#FFCF6B" : "#E53935"; g.lineWidth = 4; g.beginPath(); g.arc(330, 128, 76, 0, 7); g.stroke();
    g.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(330, 128); g.lineTo(330 + Math.cos(a) * 76, 128 + Math.sin(a) * 76); g.stroke(); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillStyle = ["#FDD835", "#1E88E5", "#43A047"][k % 3]; g.fillRect(325 + Math.cos(a) * 76, 126 + Math.sin(a) * 76, 11, 10); }
    g.strokeStyle = dark ? "#FFB3A0" : "#FAFAFA"; g.lineWidth = 5; g.beginPath(); g.moveTo(520, 226); g.bezierCurveTo(580, 226, 590, 70, 650, 70); g.bezierCurveTo(700, 70, 700, 205, 745, 205); g.bezierCurveTo(790, 205, 785, 120, 830, 120); g.bezierCurveTo(870, 120, 880, 226, 940, 226); g.stroke();
    g.lineWidth = 2; for (let x = 560; x < 920; x += 14) { g.beginPath(); g.moveTo(x, 226); g.lineTo(x, x < 650 ? 226 - (x - 560) * 1.6 : x < 745 ? 80 + (x - 650) * 1.3 : x < 830 ? 205 - (x - 745) : 120 + (x - 830) * 1.1); g.stroke(); }
}
/** What's outside: a wall of picture each side, painted once a ride — Brooklyn's roofs, then the shore. */
function view(rt, { out, dark, cold }) {
    const tex = [false, true].map(sea => {
        const { c, g } = canvas(), R = seeded(sea ? 7 : 3);
        sky(g, dark, cold);
        if (sea) shore(g, R, dark, cold); else roofs(g, R, dark);
        return strip(rt, c);
    });
    const walls = [];
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(44, 8.5)), rt.own(new THREE.MeshBasicMaterial({ map: tex[k], transparent: k === 1, opacity: k ? 0 : 1, fog: false })));
        m.position.set(s * (7 - k * 0.05), 2.4, 0); m.rotation.y = -s * Math.PI / 2; m.renderOrder = k; rt.add(m); walls.push({ m, k });
    }
    return (dt, s, sx) => {
        for (const t of tex) t.offset.x = (t.offset.x + sx * 0.055 * (t === tex[1] ? 0.35 : 1) + 1) % 1;
        const sh = Math.max(0, Math.min(1, (s - (out ? 0.58 : 0.64)) / 0.12));
        for (const w of walls) if (w.k) { w.m.material.opacity = sh; w.m.visible = sh > 0.01; }
    };
}
const _w = { x: 0, z: 0 };
const LINE = makeLine({
    id: "coney", event: "coney:ride", on: coneyOn, here, night, winter, ride: RIDE, say: SAY,
    room: { id: "coneyQ", tagline: "Next stop: the ocean", sign: out => ["CONEY ISLAND", out ? "LAST STOP · bring a sweater" : "THIS TRAIN GOES THE OTHER WAY NOW"] },
    card: { out: ["Q · to Coney Island", "Stand clear of the closing doors"], back: ["Q · to Midwood", "Stand clear of the closing doors"], home: ["Kings Highway", "Watch your step"] },
    view,
    town: TOWN, away: { x: ORIGIN.x - 900, z: ORIGIN.z - 900 },
    stops: [{
        id: "coney", name: "CONEY ISLAND", card: ["Coney Island", "Last stop. Everybody off!"],
        /** A named spot (layout.js › SPOTS) or { x, z, h } local. */
        at(where = "station") { const p = typeof where === "string" ? SPOTS[where] || SPOTS.station : where, w = toWorld(p.x, p.z); return { x: w.x, z: w.z, h: p.h || 0 }; },
        /** ✋ home anywhere along the terminal's doors. */
        near(P) {
            const D = STATION.door, w = toWorld(D.x, D.z + 1.2);
            if (Math.abs(P.x - w.x) > 5 || Math.abs(P.z - w.z) > 3) return null;
            _w.x = Math.max(w.x - 4, Math.min(w.x + 4, P.x)); _w.z = w.z;
            return _w;
        },
    }],
    first: ["coneyQ", "All the way to the last stop"],
});
export const { Q, CAR, go, goHome } = LINE;
ctx.coney.go = go; ctx.coney.goHome = goHome;
Object.assign(ctx.coney.debug, { Q, CAR, board: LINE.board, find: LINE.find, outbound: LINE.outbound });
