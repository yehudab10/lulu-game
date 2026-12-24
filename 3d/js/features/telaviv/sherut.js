// features/telaviv/sherut.js — the JERUSALEM ⇄ TEL AVIV SHERUT (ci/telaviv): a yellow shared minibus waiting at a stop in each
// city (Tel Aviv: the east end of Rothschild Blvd · Jerusalem: the west end of Yaffo St, by the driver with opinions) — ✋ →
// ctx.abroad.intercity(to): the fare, the black card, off at the other city's stop. Code-built + merged: the bus + its sign
// are a few draw calls, only while she's in that city (each city's own piece: telaviv/index.js · jerusalem/index.js).
import { ctx } from "../../core/ctx.js";
import { choose } from "../../core/dialog.js";
import { PL, toWorld } from "../town/plan.js";
import { Parts, mats, person } from "../jerusalem/geo.js";
import { Boards } from "./signs.js";
import { boardAtlas } from "./streets.js";
import { INTERCITY } from "../abroad/data.js";

/** Each city's stop (LOCAL to that town): the bus, the board, the ✋ spot, where she says she's going. */
export const STOPS = {
    telaviv: { bus: { x: -8.6, z: -326, ry: 0 }, board: { x: -11.6, z: -333, ry: Math.PI / 2 }, to: "jerusalem", key: "sherut" },
    jerusalem: { bus: { x: -5.6, z: -256, ry: 0 }, board: { x: -8.7, z: -262, ry: Math.PI / 2 }, to: "telaviv", key: "sherutJlm" },
};
const SHERUT_LINES = {
    telaviv: "🚐 SHERUT → JERUSALEM",
    jerusalem: "🚐 SHERUT → TEL AVIV",
};
const here = () => (ctx.town && ctx.town.active ? ctx.town.id : "");
const _l = { x: 0, z: 0 };
function local() {
    const p = ctx.foot && ctx.foot.pos;
    if (!p || !ctx.town || !ctx.town.active) return null;
    const dx = p.x - PL.ORIGIN.x, dz = p.z - PL.ORIGIN.z;
    _l.x = dx * PL.COS - dz * PL.SIN; _l.z = dx * PL.SIN + dz * PL.COS;
    return _l;
}
const fare = () => INTERCITY.fare;

/** The minibus: a high yellow box with a dark window band, a sloped nose, wheels, the roof sign (local; nose toward +z). */
function minibus(P, x, z, ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    const box = (w, h, d, dx, y, dz, hex, look) => { const [px, pz] = at(dx, dz); P.box(w, h, d, px, y, pz, hex, { ry, look }); };
    box(2.05, 1.55, 6.2, 0, 1.25, 0, "#FDD835");                      // the body
    box(2.07, 0.12, 6.22, 0, 0.5, 0, "#424242");                     // the rocker strip
    box(2.08, 0.62, 5.0, 0, 1.62, -0.35, "#263238", "shiny");        // the side windows' band
    box(1.86, 0.62, 0.08, 0, 1.6, 3.12, "#37474F", "shiny");         // the windscreen
    box(1.95, 0.5, 0.7, 0, 0.82, 3.35, "#FBC02D");                   // the nose
    box(1.7, 0.18, 0.06, 0, 0.72, 3.71, "#9E9E9E");                  // the grille
    for (const sx of [-0.72, 0.72]) box(0.32, 0.14, 0.04, sx, 0.98, 3.71, "#FFF8E1", "glow");
    box(2.0, 0.1, 6.0, 0, 2.06, 0, "#F9A825");                       // the roof
    box(0.9, 0.3, 0.3, 0, 2.26, 2.4, "#212121");                     // the roof sign's box
    box(0.03, 1.5, 0.9, -1.04, 1.2, 1.9, "#E0E0E0");                 // the sliding door's line (kerb side = −x)
    for (const [dx, dz] of [[-0.95, 2.1], [0.95, 2.1], [-0.95, -2.1], [0.95, -2.1]]) {
        const [px, pz] = at(dx, dz);
        P.cyl(0.38, 0.38, 0.26, px, 0.38, pz, "#212121", 10, { rz: Math.PI / 2, ry });
    }
    // two passengers already in (the window band hides the rest) + the driver
    for (const [dx, dz, sd] of [[0.45, 1.2, 3], [-0.45, -0.6, 8], [-0.5, 2.6, 11]]) { const [px, pz] = at(dx, dz); person(P, px, pz, ry, { sit: true, seed: sd, y: 0.55 }); }
}

/** A city's stop → { tick?, dispose? } (the bus + the board; the ✋ is the one spot below). */
export function buildStop(id) {
    return group => {
        const S = STOPS[id], P = new Parts(), Bd = new Boards(boardAtlas());
        minibus(P, S.bus.x, S.bus.z, S.bus.ry);
        // the stop's board on a yellow pole
        P.box(0.12, 2.8, 0.12, S.board.x, 1.4, S.board.z, "#FDD835");
        Bd.add(S.key, 2.4, 0.6, S.board.x + 0.08, 2.75, S.board.z, S.board.ry);
        Bd.add(S.key, 2.4, 0.6, S.board.x - 0.08, 2.75, S.board.z, S.board.ry + Math.PI);
        const meshes = P.build(group, mats());
        const boards = Bd.build(group);
        // a solid bus (she walks round it)
        const cols = [];
        if (ctx.town && ctx.town.addCollider) for (const dz of [-2.1, 0, 2.1]) {
            const w = toWorld(S.bus.x, S.bus.z + dz, {});
            cols.push(ctx.town.addCollider({ x: w.x, z: w.z, r: 1.15, kind: "sherut" }));
        }
        return { meshes, boards, cols };
    };
}

/** Where to? The other city, or BEN GURION for the flight home (the owner, 2026-12-07: "Is it possible to get to Ben
 *  gurion from Jerusalem or tlv? I can't seem to find a way out" — it was only a row in 📱 › ✈️ TKA). → what she picked */
export const ASK = { busy: false, last: "" };
const CITY = { telaviv: "Tel Aviv", jerusalem: "Jerusalem" };
export async function ride() {
    const S = STOPS[here()];
    if (!S || ASK.busy || !ctx.abroad) return "";
    ASK.busy = true;
    try {
        // (🧂 ci/il-sea: whatever else registered as a place over there and isn't one of the two cities — the Dead Sea)
        const more = ctx.abroad.destinations().filter(d => !CITY[d.id]);
        const i = await choose("Sherut driver", "Where to? I go when I'm full. I'm full when you get in.", [
            `${CITY[S.to] || S.to}<small>${fare()} 💰 · the other city</small>`,
            `✈️ Ben Gurion airport<small>your flight home · it's on your ticket</small>`,
            ...more.map(d => `${d.name}<small>${fare()} 💰 · ${String(d.line || "").replace(/^the sherut · /, "")}</small>`),
            "‹ Not now",
        ], { emoji: "🚐", color: "#F9A825" });
        if (i >= 2 && i < 2 + more.length) { ASK.last = "more:" + more[i - 2].id; ctx.abroad.intercity(more[i - 2].id); return ASK.last; }
        ASK.last = i === 0 ? "city" : i === 1 ? "airport" : "no";
        if (i === 0) ctx.abroad.intercity(S.to);
        else if (i === 1) ctx.abroad.sherut();
        return ASK.last;
    } finally { ASK.busy = false; }
}

/** 📍 Each city's stop on the 📱 Map — the way to the other city AND the way home (the owner, 2026-12-07: "I figured out
 *  how to get to the airport in Israel but was hard to find"). */
export const SHERUT_PINS = {
    jerusalem: { id: "sherut:jerusalem", name: "The sherut — Tel Aviv + ✈️ the airport", good: "🚐 the yellow minibus to Tel Aviv · ✈️ Ben Gurion airport, for your flight home (it's on your ticket)" },
    telaviv: { id: "sherut:telaviv", name: "The sherut — Jerusalem + ✈️ the airport", good: "🚐 the yellow minibus to Jerusalem · ✈️ Ben Gurion airport, for your flight home (it's on your ticket)" },
};
export function sherutPins() {
    if (!ctx.pins || !ctx.pins.add) return;
    for (const [town, p] of Object.entries(SHERUT_PINS)) {
        if (ctx.pins.get(p.id)) continue;
        const S = STOPS[town];
        ctx.pins.add({ id: p.id, name: p.name, icon: "🚐", cat: "town", town, local: [S.bus.x - 1.7, S.bus.z + 1.9], essential: true, hidden: () => here() !== town });
        if (ctx.pins.good) ctx.pins.good(p.id, p.good);
    }
}

/** The ✋ at the bus's kerb-side door in whichever city she's in. */
export function sherutSpot() {
    return {
        r: 2.6, short: "RIDE",
        pos() {
            const id = here(), S = STOPS[id];
            if (!S || !ctx.abroad || !ctx.abroad.intercity || ctx.abroad.at !== id) return null;
            if (!ctx.abroad.destinations().some(d => d.id === S.to)) return null;
            const L = local();
            if (!L || Math.hypot(L.x - (S.bus.x - 1.9), L.z - (S.bus.z + 1.9)) > 5) return null;
            const w = toWorld(S.bus.x - 1.7, S.bus.z + 1.9, {});
            return { x: w.x, z: w.z };
        },
        label: () => `${SHERUT_LINES[here()] || "🚐 SHERUT"} · ✈ AIRPORT`,
        act() { ride(); },
    };
}
