// features/jerusalem/streets.js — BEN YEHUDA as a walking street (ci/jerusalem): down its middle, planters with olive
// trees + benches you can sit on (ctx.useit seats), café tables with umbrellas outside the cafés, a busker's spot; Zion
// Square's paving ring where it meets Yaffo. All merged (2 draw calls), colliders on the tables + planters.
import { ctx } from "../../core/ctx.js";
import { PL, toWorld, wH } from "../town/plan.js";
import { Parts, mats, person } from "./geo.js";
import { solid } from "./index.js";

const UMB = ["#1F5E8C", "#F4EDE0", "#8D3B2E", "#2E7D32", "#F4EDE0", "#B8860B"];
const SEAT0 = 4100;
let SEATS = [];
let seatsOn = false;

/** 🧍 ci/jerusalem2 — the streets aren't empty: the busker's ring, a tour group behind its guide's flag, people waiting at
 *  every tram stop (merged into the street's one draw; static — no bubbles, no ✋). Local = the town's frame. */
function buildPeople(P) {
    // the busker's spot on Ben Yehuda (def.spots.busker: along 46, the +z sidewalk): a half ring listening to him
    const bx = 46, bz = 5.6;            // (the busker himself is def.people's — town/people.js)
    for (let i = 0; i < 8; i++) {
        const a = -1.25 + i * (2.5 / 7), r = 2.4 + (i % 2) * 0.6, x = bx + Math.sin(a) * r, z = bz - Math.cos(a) * r;
        person(P, x, z, Math.atan2(bx - x, bz - z), { seed: 40 + i, skirt: i % 3 === 0, s: i === 3 ? 0.62 : 1 });
    }
    // a tour group on Ben Yehuda: the guide with an orange flag, ten tourists in matching red caps facing her
    const gx = 76, gz = -1.6;
    person(P, gx, gz, -Math.PI / 2, { arms: "flag", top: "#FF7043", bottom: "#455A64", hat: "#FFFFFF", seed: 7 });
    for (let i = 0; i < 10; i++) {
        const row = Math.floor(i / 4), col = i % 4, x = gx - 2.2 - row * 0.9 - (col % 2) * 0.2, z = gz - 1.4 + col * 0.95 + row * 0.25;
        person(P, x, z, Math.atan2(gx - x, gz - z), { hat: "#C62828", top: i % 3 ? "#FFFFFF" : "#90CAF9", seed: 60 + i * 5, skirt: i % 4 === 1 });
    }
    // Yaffo's sidewalks: window-shoppers at the fronts + pairs stopped to talk (the walkers go past them)
    const Y = PL.byName && PL.byName["Yaffo St"];
    if (Y) for (let u = Y.a0 + 12, k = 0; u < Y.a1 - 12; u += 13, k++) for (const sd of [-1, 1]) {
        if (Math.abs(u) < 12 || ((k + (sd > 0 ? 1 : 0)) % 3 === 2)) continue;
        const x = Y.c + sd * (Y.walk - 0.9), z = u + ((k * 5) % 7) - 3;
        if ((k + sd) % 2) person(P, x, z, sd > 0 ? Math.PI / 2 : -Math.PI / 2, { seed: 200 + k * 2 + (sd > 0 ? 1 : 0), skirt: k % 3 === 0 });      // (looking in a window)
        else { const xm = Y.c + sd * (Y.walk - 2.2); person(P, xm, z, 0, { seed: 230 + k, skirt: k % 2 === 0 }); person(P, xm, z + 0.9, Math.PI, { seed: 260 + k, hat: k % 4 === 0 ? "#111111" : null }); }
    }
    // people waiting at every tram stop (clear of the ✋ RIDE spot + the bench, on the platform's middle)
    const RL = PL.def && PL.def.rail;
    if (RL && RL.stations) RL.stations.forEach((sd, k) => {
        const n = 3 + (k % 3);
        for (let i = 0; i < n; i++) {
            const dz = [4.5, 7.5, -6.5, 10.5, -9.5][i], x = RL.x + ((i + k) % 2 ? -0.5 : 0.35);
            person(P, x, sd.z + dz, ((i + k) % 3) * 1.6 - 1.6, { seed: 100 + k * 9 + i, skirt: (i + k) % 3 === 0 });
        }
    });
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
        // (ci/jerusalem2: people at the tables — one to three, on the chairs, facing the table)
        const sat = 1 + ((u + (s > 0 ? 5 : 0)) % 3);
        [0, Math.PI, Math.PI / 2, Math.PI * 1.5].slice(0, sat).forEach((a, i) => person(P, u + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8, a + Math.PI, { sit: true, y: 0.02, seed: u * 3 + i + (s > 0 ? 11 : 0), skirt: i % 2 === 1 }));
    }
    buildPeople(P);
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
