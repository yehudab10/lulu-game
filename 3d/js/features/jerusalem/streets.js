// features/jerusalem/streets.js — BEN YEHUDA as a walking street (ci/jerusalem): down its middle, planters with olive
// trees + benches you can sit on (ctx.useit seats), café tables with umbrellas outside the cafés, a busker's spot; Zion
// Square's paving ring where it meets Yaffo. All merged (2 draw calls), colliders on the tables + planters.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { PL, toWorld, wH } from "../town/plan.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";

const UMB = ["#1F5E8C", "#F4EDE0", "#8D3B2E", "#2E7D32", "#F4EDE0", "#B8860B"];
const SEAT0 = 4100;
let SEATS = [];
let seatsOn = false;

/** (ci/jlm3: the people who stood here as code-built figures — the busker's ring, the tour group, Yaffo's pairs, the tram
 *  stops, the café tables — are the crowd's own people now: people.js. What stays here is what they hold: the guide's flag.) */
function buildProps(P) {
    const gx = 76, gz = -1.6;
    P.cyl(0.025, 0.025, 2.5, gx + 0.05, 1.25, gz + 0.42, "#424242", 5);
    P.box(0.04, 0.36, 0.52, gx + 0.05, 2.32, gz + 0.7, "#FF7043");
}

/** One café set at (x, z): a bistro table, four chairs CH m out facing it, a panelled market umbrella. kind 0 = rattan,
 *  1 = green iron. (people.js seats the café's people at the same CH.) */
export const CH = 0.8;
/** Ben Yehuda's café tables (local): [{ i, u, z, sat }] — sat = how many sit at it (people.js; do.js sits her at the next
 *  free chair: angles k·90° + 0.2 in the order 0, π, π/2, 3π/2). */
export function cafeTables() {
    const out = [];
    for (const u of [16, 34, 52, 70, 92, 110]) for (const s of [-1, 1]) {
        if ((u + s * 7) % 3 === 0) continue;
        out.push({ i: out.length, u, z: s * 2.6, sat: 1 + ((u + (s > 0 ? 5 : 0)) % 3) });
    }
    return out;
}
export const CHAIRS = [0, Math.PI, Math.PI / 2, Math.PI * 1.5];
function cafeSet(P, x, z, col, kind) {
    const seatC = kind ? "#2F5240" : "#B08453", legC = kind ? "#243F31" : "#3A2E25";
    P.cyl(0.38, 0.38, 0.04, x, 0.74, z, "#F1EDE6", 14); P.cyl(0.39, 0.39, 0.02, x, 0.715, z, "#9E9A92", 14);
    P.cyl(0.035, 0.05, 0.7, x, 0.37, z, "#2E2E2E", 6); P.cyl(0.22, 0.24, 0.03, x, 0.02, z, "#2E2E2E", 10);
    for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + 0.2, sx = Math.sin(a), sz = Math.cos(a), cx = x + sx * CH, cz = z + sz * CH;
        P.cyl(0.21, 0.2, 0.05, cx, 0.46, cz, seatC, 10);
        for (const [l, m] of [[0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]]) P.cyl(0.016, 0.016, 0.45, cx + l, 0.225, cz + m, legC, 4);
        // the back: two posts + a curved rail, on the side away from the table
        for (const t of [-1, 1]) { const px = cx + Math.sin(a + t * 1.2) * 0.19, pz = cz + Math.cos(a + t * 1.2) * 0.19; P.cyl(0.018, 0.018, 0.44, px, 0.69, pz, legC, 4); }
        P.cyl(0.2, 0.2, 0.13, cx, 0.84, cz, seatC, 9, { open: true, arc: 2.4, ry: a - 1.2 - Math.PI / 2 });
    }
    P.cyl(0.03, 0.03, 2.45, x, 1.22, z, "#EDE6D6", 5);
    for (let k = 0; k < 8; k++) {
        const c = k % 2 ? "#F4EDE0" : col, t0 = k * Math.PI / 4;
        const g = new THREE.ConeGeometry(1.5, 0.45, 1, 1, false, t0, Math.PI / 4); g.translate(x, 2.35, z); P.add(g, c);
        const v = new THREE.CylinderGeometry(1.5, 1.5, 0.2, 1, 1, true, t0, Math.PI / 4); v.translate(x, 2.03, z); P.add(v, c);
    }
    P.sphere(0.06, x, 2.62, z, "#EDE6D6", { seg: 5 });
}

export function buildStreets(group) {
    const P = new Parts();
    SEATS = [];
    // Ben Yehuda: local x = along (0 at Yaffo … 120 at HaNevi'im), z = across (its right = +z)
    let k = 0;
    for (const u of [24, 44, 64, 84, 100]) {
        // a stone planter with an olive tree, a bench either side of it
        P.box(2.2, 0.6, 2.2, u, 0.3, 0, "#D8C6A2");
        P.box(1.9, 0.08, 1.9, u, 0.62, 0, "#6B4E31");
        P.cyl(0.12, 0.16, 1.6, u, 1.4, 0, "#7A6650", 6);
        P.sphere(1.1, u, 2.6, 0, "#7C8C5A", { sy: 0.7 }); P.sphere(0.8, u + 0.5, 2.9, 0.3, "#8A9A66", { sy: 0.7 });
        solid(u, 0, 1.4, "planter");
        for (const s of [-1, 1]) {
            const bx = u + s * 2.6;
            P.box(1.7, 0.07, 0.5, bx, 0.46, 0, "#7B5A3A"); P.box(1.7, 0.42, 0.07, bx, 0.72, -s * 0.0 - 0.24 * s, "#7B5A3A");
            for (const lx of [-0.7, 0.7]) P.box(0.07, 0.46, 0.45, bx + lx, 0.23, 0, "#37474F");
            // (sat facing away from the planter's other bench: along the street)
            const w = toWorld(bx, 0, {}), rot = wH(s > 0 ? Math.PI : 0);
            SEATS.push({ x: w.x, z: w.z, rot: wH(s > 0 ? 0 : Math.PI), kind: "bench", id: SEAT0 + k++, seat: 0.05, label: "🪑 SIT ON BEN YEHUDA", y: 0, _r: rot });
        }
    }
    // café sets outside the cafés, both sides of the paved middle (ci/jlm3 landing 2 — "the umbrella is one flat cone and
    //  the chairs are black boxes"): a marble-topped bistro table on its iron foot, four rattan bistro chairs round it
    //  (seat, legs, a curved back — people.js sits the café's people ON them), a market umbrella in panels with a valance
    for (const { u, z } of cafeTables()) {
        const s = Math.sign(z);
        cafeSet(P, u, z, UMB[(u / 2 + (s > 0 ? 1 : 0)) % UMB.length | 0], (u + (s > 0 ? 3 : 0)) % 2);
        solid(u, z, 0.9, "table");
    }
    buildProps(P);
    // Zion Square: a ring of darker stone where Ben Yehuda meets Yaffo (flat, under her feet)
    const ring = P.cyl(9, 9, 0.02, 0, 0.049, 0, "#B9A887", 28);
    P.cyl(6.5, 6.5, 0.02, 0, 0.051, 0, "#D9CBAE", 28);
    void ring;
    // the whole town stands on worn stone, not grass (under the streets' own paving at y 0.03)
    P.box(300, 0.02, 780, 0, 0.012, 95, "#C9B894");
    const meshes = P.build(group, mats());
    if (!seatsOn && ctx.useit && ctx.useit.seats) { seatsOn = true; ctx.useit.seats(() => (ctx.town && ctx.town.active && ctx.town.id === "jerusalem" ? SEATS : [])); }
    return { meshes, dispose() { SEATS = []; } };
}
