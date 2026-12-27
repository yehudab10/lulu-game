// features/story/table.js — the places session's table of measures (3d/docs/story/places/*-graybox.json) → pieces of a gray map: walls she can't pass, the ground as it falls, decks she walks on, a house with two floors, named spots.
// So a street can be walked, and its measures judged, before anybody paints it.
import { grayPiece } from "./gray.js";
import { field, RAD } from "./solids.js";
const COLOR = { house: "#b3a588", wall: "#a08f76", door: "#6f5138", stair: "#8c8172", prop: "#8a7a5e", deck: "#9a9184" };
const inside = (b, x, z, pad = 0) => { const t = (b.turn || 0) * RAD, c = Math.cos(t), s = Math.sin(t), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) <= b.w / 2 + pad && Math.abs(dx * s + dz * c) <= b.d / 2 + pad; };
/** How high she stands in this piece at (x, z) when her feet were at y: the ground, a deck she can step onto, the floor she is on. */
export function standing(ground, blocks) {
    const g = ground.y ? field(ground) : () => ground.flat || 0, decks = blocks.filter(b => b.kind === "deck"), F = ground.floors, STEP = 0.5;
    return (x, z, y = 0) => { if (F) return F.reduce((a, f) => (Math.abs(f - y) < Math.abs(a - y) ? f : a)); let h = g(x, z); for (const d of decks) { const top = d.y + d.h; if (top > h && (top <= y + STEP || y === 0) && inside(d, x, z)) h = top; } return h; };
}
export function tablePiece(file, id, { ground = "#8d8069", color } = {}) {
    return { files: [file], *build({ piece, models }) {
        const T = models[file.replace(/\.\w+$/, "")].json, P = T.pieces.find(p => p.id === id), all = T.blocks.filter(b => b.piece === id), boxes = all.filter(b => !["keepout", "ground"].includes(b.kind)).map(b => ({ id: b.id, x: b.x, z: b.z, w: b.w, d: b.d, h: b.h, y: b.y || 0, turn: b.turn || 0, color: color || COLOR[b.kind], ghost: b.kind === "deck" || b.kind === "stair" || (b.kind === "door" && !b.shut) || (b.kind === "house" && b.over) }));
        yield; const flat = P.ground.flat != null && !P.ground.y, xs = all.map(b => b.x), zs = all.map(b => b.z), x0 = Math.min(...xs) - 12, z0 = Math.min(...zs) - 12, nx = Math.max(...xs) + 12 - x0, nz = Math.max(...zs) + 12 - z0, lay = v => ({ x0, z0, step: Math.max(nx, nz), y: [[v, v], [v, v]] });
        const r = yield* grayPiece({ ground, boxes: boxes.filter(b => !(b.ghost && b.color === COLOR.door)), heights: flat ? lay(P.ground.flat) : P.ground }); piece.root.add(r.parts); if (P.ground.floors) { yield; const f = yield* grayPiece({ ground: "#9b8464", boxes: [], heights: { x0: Math.min(...xs) - 1, z0: Math.min(...zs) - 1, step: Math.max(nx, nz) - 22, y: [[P.ground.floors[1], P.ground.floors[1]], [P.ground.floors[1], P.ground.floors[1]]] } }); piece.root.add(f.parts); }
        const spots = {}; for (const s of T.spots) if (s.piece === id) spots[s.id] = [s.x, s.z, s.facing, 0.05, s.y]; return { solids: [...r.solids, ...all.filter(b => b.kind === "keepout").map(b => ({ ...b, h: 0.4 }))], spots, height: standing(P.ground, all) };
    } };
}
