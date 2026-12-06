// features/jerusalem/streets.js — BEN YEHUDA as a walking street (ci/jerusalem): down its middle, planters with olive
// trees + benches you can sit on (ctx.useit seats), café tables with umbrellas outside the cafés, a busker's spot; Zion
// Square's paving ring where it meets Yaffo. All merged (2 draw calls), colliders on the tables + planters.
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
    // café tables + umbrellas outside the cafés, both sides of the paved middle
    for (const u of [16, 34, 52, 70, 92, 110]) for (const s of [-1, 1]) {
        if ((u + s * 7) % 3 === 0) continue;
        const z = s * 2.6, c = UMB[(u / 2 + (s > 0 ? 1 : 0)) % UMB.length | 0];
        P.cyl(0.42, 0.42, 0.05, u, 0.74, z, "#ECEFF1", 10); P.cyl(0.05, 0.05, 0.72, u, 0.37, z, "#37474F", 5);
        for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const cx = u + Math.sin(a) * 0.75, cz = z + Math.cos(a) * 0.75; P.box(0.4, 0.05, 0.4, cx, 0.45, cz, "#37474F"); P.box(0.4, 0.4, 0.05, cx + Math.sin(a) * 0.18, 0.66, cz + Math.cos(a) * 0.18, "#37474F", { ry: a }); }
        P.cyl(0.03, 0.03, 2.3, u, 1.15, z, "#ECEFF1", 4);
        P.cone(1.35, 0.55, u, 2.35, z, c, 8);
        solid(u, z, 0.8, "table");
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
