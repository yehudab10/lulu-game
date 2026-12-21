// features/homes — 🧭 ROOM TO WALK (roadmap 71 c; the owner 2026-12-20: "too many things can be too close together in a
// house"). ONE placement pass for everything that stands on a house's floor: the furniture, the type's own solid pieces
// (types.js dress), what another feature puts in a house (ctx.homes.addInside — features/secrets) — and the ✋ spots.
//
//   THE LANE    a band across the house at the doorways' height (LANE.z0…z1, inside every doorway gap) + the strip inside
//               the front door: NOTHING solid stands in it, so she can always walk door → every room. Seated people sit
//               outside it (the tables stand back far enough that a chair's sitter clears it).
//   THE GAP     two big pieces (≥ GAP.bigSize on a side) are either part of one GROUP (the kitchen run, the couch + its
//               coffee table) or ≥ GAP.big apart (a gap she can walk through); a small piece (a lamp, a plant) keeps GAP.small
//               from anything. Nothing overlaps a wall, a doorway or the front door's strip; nothing tall under a window.
//   ✋ SPOTS     every fixed ✋ (the grabs, the looks, the usables, the safe's peek, the windows, the door) ≥ GAP.hot from
//               every other — spread() moves the later one to free floor it can still reach its thing from.
//
// Pure (no three.js): house.js asks a Layout where each piece goes and builds it there; tests can run it on its own
// (scripts/tests3d/insides.js). Seeded only by the house's own dice → the same house on every visit and every screen.

export const LANE = { z0: 0.25, z1: 1.15 };
export const GAP = { big: 0.7, small: 0.12, bigSize: 0.6, hot: 0.7, wall: 0.03, frontPad: 0.14 };

const E = 1e-6;
const overlap = (a, b, pad = 0) => a.x0 < b.x1 + pad - E && a.x1 > b.x0 - pad + E && a.z0 < b.z1 + pad - E && a.z1 > b.z0 - pad + E;
/** The gap between two rects (0 when they touch / overlap). */
export const gapOf = (a, b) => Math.hypot(Math.max(0, Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1)), Math.max(0, Math.max(a.z0, b.z0) - Math.min(a.z1, b.z1)));
/** The floor rect of a piece w × d (at ry = 0) standing at x, z turned by ry (a quarter turn swaps its sides). */
export function rectOf(x, z, w, d, ry = 0) {
    const sw = Math.abs(Math.cos(ry)) > 0.5, hw = (sw ? w : d) / 2, hd = (sw ? d : w) / 2;
    return { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd };
}
const isBig = r => Math.max(r.x1 - r.x0, r.z1 - r.z0) >= GAP.bigSize;

export class Layout {
    /** rooms: [{ type, x0, x1, cx, open }] in a row · D: the depth · doorX: the front door · windows: [{ x, room }] · zones: the
     *  doorways' + the front door's clear rects (interiors/clear.js doorZones). */
    constructor({ rooms, D, doorX, windows = [], zones = [] }) {
        this.rooms = rooms; this.D = D; this.doorX = doorX; this.bz = -D / 2;
        this.placed = [];          // { id, name, room, x, z, ry, rect, group, big, view, solid }
        this.dropped = [];
        this.forced = [];
        this.zones = zones.slice();
        // the lane: across the whole house at the doorways' height + the strip from the front door down to it
        this.lane = [{ id: "lane", x0: rooms[0].x0, x1: rooms[rooms.length - 1].x1, z0: LANE.z0, z1: LANE.z1 },
            { id: "front", x0: doorX - 0.8, x1: doorX + 0.8, z0: LANE.z0, z1: D / 2 + 1 }];
        // windows: nothing TALL in front of one (its ✋ to jump out is there, and the glass shows) — a basement's high little
        // window is over a shelf's head
        this.winKeep = windows.filter(w => !w.high).map(w => ({ x0: w.x - 0.75, x1: w.x + 0.75, z0: this.bz - 0.2, z1: this.bz + 1.35 }));
    }
    /** Is there a partition (a wall with a doorway — not an open-plan beam) between x a and x b? */
    walled(a, b) {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        return this.rooms.some((r, i) => i > 0 && !r.open && r.x0 > lo + 0.05 && r.x0 < hi - 0.05);
    }
    roomOf(x) { return this.rooms.find(r => x >= r.x0 && x < r.x1) || (x < this.rooms[0].x0 ? this.rooms[0] : this.rooms[this.rooms.length - 1]); }
    /** The floor a piece of room r may use (its own walls, inset). */
    lim(r) { return { x0: r.x0 + GAP.wall + 0.06, x1: r.x1 - GAP.wall - 0.06, z0: this.bz, z1: this.D / 2 - GAP.frontPad }; }
    /** Can a piece with this floor rect stand here? spec: { room, group, view, small, ignore: [ids] } → "" (yes) | why not. */
    why(rect, spec = {}) {
        const r = spec.room || this.roomOf((rect.x0 + rect.x1) / 2), L = this.lim(r);
        if (rect.x0 < L.x0 - E || rect.x1 > L.x1 + E || rect.z0 < L.z0 - E || rect.z1 > L.z1 + E) return "room";
        for (const z of this.zones) if (overlap(rect, z)) return "doorway";
        if (!spec.inLane) for (const z of this.lane) if (overlap(rect, z)) return "lane";
        if (spec.view === "tall") for (const z of this.winKeep) if (overlap(rect, z)) return "window";
        const big = !spec.small && isBig(rect);
        const cx = (rect.x0 + rect.x1) / 2;
        for (const p of this.placed) {
            if (!p.solid || (spec.ignore && spec.ignore.includes(p.id))) continue;
            if (this.walled(cx, p.x)) continue;          // (a partition stands between them: two rooms, not one crowd)
            if (spec.group && p.group === spec.group) { if (overlap(rect, p.rect, -0.01)) return "group"; continue; }
            const need = big && p.big ? GAP.big : GAP.small;
            if (overlap(rect, p.rect, need)) return "gap:" + p.id;
        }
        return "";
    }
    /**
     * Find a place for a piece and RESERVE it. spec: { id, name, room (a room object), w, d, ry, at: [{ x, z, ry }…] (the
     * wanted spots, best first), slide (m to search along x / z from each), view, group, small, solid (default true) }
     * → { x, z, ry, rect } | null (no room for it: it's left out).
     */
    place(spec) {
        if (Array.isArray(spec.at) && !spec.at.length) return null;          // (no spot wanted in this house: a type left it out)
        const cands = spec.at ? spec.at : [{ x: spec.x, z: spec.z, ry: spec.ry || 0 }];
        const slide = spec.slide != null ? spec.slide : 1.2, step = 0.1;
        let why0 = "";
        for (const c0 of cands) {
            const ry = c0.ry != null ? c0.ry : spec.ry || 0;
            // (snapped inside its room first: a wanted spot is written for the kit piece's size, a swapped piece can be bigger)
            const c = Object.assign({}, c0), r0 = rectOf(c.x, c.z, spec.w, spec.d, ry), Lm = this.lim(spec.room || this.roomOf(c.x));
            if (r0.x1 > Lm.x1) c.x -= r0.x1 - Lm.x1; if (r0.x0 < Lm.x0) c.x += Lm.x0 - r0.x0;
            if (r0.z1 > Lm.z1) c.z -= r0.z1 - Lm.z1; if (r0.z0 < Lm.z0) c.z += Lm.z0 - r0.z0;
            if (!why0) why0 = this.why(rectOf(c.x, c.z, spec.w, spec.d, ry), spec) || "";
            // (along the wall first — the way furniture moves when a room is full — then into the room)
            const tries = [[0, 0]];
            for (let d = step; d <= slide + E; d += step) tries.push([d, 0], [-d, 0], [0, -d], [0, d]);
            for (let d = step; d <= slide * 0.7 + E; d += step) tries.push([d, -d], [-d, -d], [d, d], [-d, d]);
            for (const [dx, dz] of tries) {
                if (c.lockZ && dz) continue;
                if (c.lockX && dx) continue;
                const x = c.x + dx, z = c.z + dz, rect = rectOf(x, z, spec.w, spec.d, ry);
                if (this.why(rect, spec)) continue;
                return this.take(spec, x, z, ry, rect);
            }
        }
        this.dropped.push((spec.id || spec.name) + "(" + why0 + ")");
        // (a piece the room can't be without — the counter, the bunk bed — stands where it was asked, and says so)
        if (spec.need) { const c = cands[0], ry = c.ry != null ? c.ry : spec.ry || 0; this.forced.push(spec.id || spec.name); return this.take(spec, c.x, c.z, ry); }
        return null;
    }
    /** Reserve a rect without searching (the walls' own pieces: a required piece that must be where it is). */
    take(spec, x, z, ry, rect = rectOf(x, z, spec.w, spec.d, ry)) {
        const p = { id: spec.id || spec.name, name: spec.name, room: spec.room ? spec.room.type : this.roomOf(x).type, x, z, ry, rect, group: spec.group || null,
            big: !spec.small && isBig(rect), small: !!spec.small, view: spec.view || "", solid: spec.solid !== false, w: spec.w, d: spec.d };
        this.placed.push(p);
        return p;
    }
    /** Every pair of solid pieces that breaks THE GAP (tests + the debug view): ["a~b:0.31", …]. */
    tight() {
        const out = [], S = this.placed.filter(p => p.solid);
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
            const a = S[i], b = S[j];
            if (a.group && a.group === b.group) continue;
            if (this.walled(a.x, b.x)) continue;
            const need = a.big && b.big ? GAP.big : GAP.small, g = gapOf(a.rect, b.rect);
            if (g < need - 0.011) out.push(`${a.id}~${b.id}:${g.toFixed(2)}`);
        }
        return out;
    }
}

/**
 * THE FURNITURE of a room, as data: each piece { name (a kit piece), w, d (its floor footprint at ry 0), view ("" | "low" |
 * "tall"), group, small, need (never left out — placed first), at(r, F) → the wanted spots (best first) }. F: the room's
 * frame + what's already there { cx, bz, fz (the front's usable edge), x0, x1, D, at(name) → a placed piece, cast }.
 * Every room type's list keeps the classic house's pieces where they always stood when they fit, so a family still
 * reads as itself — what changed is that a piece that would crowd another (or the lane) slides or steps aside.
 */
export const FURNISH = {
    living: [
        { name: "Couch", w: 2.2, d: 0.9, view: "low", group: "sofa", need: true, at: (r, F) => [{ x: F.x(-0.8), z: F.bz + 0.48, lockZ: true }, { x: F.x(0.6), z: F.bz + 0.48, lockZ: true }] },
        { name: "CoffeeTable", w: 1.1, d: 0.6, group: "sofa", at: (r, F) => { const c = F.at("Couch"); return c ? [{ x: c.x, z: c.rect.z1 + GAP.big + 0.3 }] : []; } },
        { name: "FloorLamp", w: 0.3, d: 0.3, small: true, at: (r, F) => { const c = F.at("Couch"); return [c ? { x: F.s > 0 ? c.rect.x0 - 0.3 : c.rect.x1 + 0.3, z: F.bz + 0.2 } : { x: F.x(-2.6), z: F.bz + 0.45 }]; } },
        { name: "TV", w: 1.4, d: 0.45, view: "low", at: (r, F) => [{ x: F.wxA(0.45), z: F.bz + 1.25, ry: F.ryA }, { x: F.wxA(0.45), z: F.fz - 0.75, ry: F.ryA }, { x: F.wxB(0.45), z: F.bz + 1.25, ry: F.ryB }, { x: F.x(1.8), z: F.wz(0.45), ry: 0 }, { x: F.x(-2.0), z: F.wz(0.45), ry: 0 }] },
        { name: "Bookcase", w: 1.6, d: 0.4, view: "tall", at: (r, F) => [{ x: F.x(2.3), z: F.bz + 0.21, lockZ: true }, { x: F.wxB(0.4), z: F.bz + 1.3, ry: F.ryB, lockX: true }, { x: F.wxA(0.4), z: F.bz + 1.3, ry: F.ryA, lockX: true }] },
        { name: "Armchair", w: 0.95, d: 0.85, view: "low", at: (r, F) => { const c = F.at("Couch"); return [{ x: F.x(1.0), z: F.bz + 0.85, ry: F.ry(-0.5) }, c ? { x: F.s > 0 ? c.rect.x1 + 0.95 : c.rect.x0 - 0.95, z: c.rect.z1 + 0.6, ry: F.ry(-1.1) } : null, { x: F.x(2.3), z: F.fz - 0.55, ry: F.ry(Math.PI - 0.6) }].filter(Boolean); } },
        { name: "Plant", w: 0.4, d: 0.4, small: true, at: (r, F) => [{ x: F.x(2.75), z: F.fz - 0.3 }, { x: F.wxB(0.4), z: F.bz + 0.3 }, { x: F.wxA(0.4), z: F.fz - 0.3 }] },
        { name: "CoatRack", w: 0.4, d: 0.4, small: true, door: true, at: (r, F) => [{ x: F.doorX + 1.05, z: F.fz - 0.22 }, { x: F.doorX - 1.05, z: F.fz - 0.22 }] },
    ],
    kitchen: [
        { name: "Counter", w: 2.6, d: 0.66, view: "low", group: "run", need: true, at: (r, F) => [{ x: F.cx - 0.35, z: F.bz + 0.35, lockZ: true }] },
        { name: "Stove", w: 0.8, d: 0.7, view: "low", group: "run", need: true, at: (r, F) => { const c = F.at("Counter"); return [{ x: c ? c.rect.x1 + 0.42 : F.cx + 1.4, z: F.bz + 0.37, lockZ: true }]; } },
        { name: "Fridge", w: 0.82, d: 0.74, view: "tall", group: "run", need: true, at: (r, F) => { const s = F.at("Stove"); return [{ x: s ? s.rect.x1 + 0.71 : F.cx + 2.5, z: F.bz + 0.39, lockZ: true }, { x: F.x1 - 0.45, z: F.bz + 0.39, lockZ: true }]; } },
        // (the table stands in FRONT of the lane where the room is deep enough; a shallow kitchen gets the little table)
        // (the table stands in the MIDDLE of the kitchen, between the counters and the lane — what the camera sees as she
        //  walks in; the front of the room, behind the lane, only where the middle has no room: there the dollhouse camera
        //  shows it faded in the foreground)
        // (the little two-seat table first, in the MIDDLE of the kitchen between the counters and the lane — what the camera
        //  sees as she walks in, with floor left in front of the counters for the ✋ there; the big one only in the front of
        //  the room, behind the lane, where the dollhouse camera shows it faded in the foreground)
        { name: "KitchenTable", id: "SmallTable", w: 0.84, d: 0.84, s: 0.7, group: "ktable", at: (r, F) => [{ x: F.cx - 1.0, z: LANE.z0 - 0.47, lockZ: true }, { x: F.cx - 1.6, z: LANE.z0 - 0.47 }] },
        { name: "KitchenTable", w: 1.2, d: 1.2, group: "ktable", alt: "SmallTable", at: (r, F) => [{ x: F.cx - 1.3, z: Math.max(LANE.z1 + 0.605, F.fz - 0.62) }, { x: F.cx - 1.6, z: LANE.z1 + 0.605 }] },
        { name: "HighChair", w: 0.5, d: 0.5, small: true, baby: true, group: "ktable", at: (r, F) => { const t = F.at("KitchenTable") || F.at("SmallTable"); return t ? [{ x: t.rect.x1 + 0.4, z: t.z, ry: -Math.PI / 2 }, { x: t.x, z: t.rect.z0 - 0.35, ry: 0 }] : []; } },
    ],
    dining: [
        // (the Shabbos table stands back from the lane: a guest on a front chair sits clear of it)
        { name: "ShabbosTable", w: 2.5, d: 1.1, view: "low", need: true, group: "dtable", at: (r, F) => [{ x: F.cx, z: Math.min(LANE.z0 - 1.17, F.bz + 1.95), lockZ: true }] },
        { name: "Bookcase", w: 1.6, d: 0.4, view: "tall", at: (r, F) => [{ x: F.cx + 2.2, z: F.bz + 0.21, lockZ: true }, { x: F.wx1(0.4), z: F.bz + 1.0, ry: -Math.PI / 2, lockX: true }] },
        { name: "Plant", w: 0.4, d: 0.4, small: true, at: (r, F) => [{ x: F.cx - 2.7, z: F.bz + 0.3 }, { x: F.x0 + 0.3, z: F.fz - 0.3 }] },
    ],
    kids: [
        { name: "BunkBed", w: 2.0, d: 0.95, view: "tall", need: true, at: (r, F) => [{ x: F.x(-1.65), z: F.bz + 0.5, lockZ: true }] },
        // (the big family: four kids in two rooms is a luxury they don't have — a second bunk bed)
        { name: "BunkBed", id: "BunkBed2", w: 2.0, d: 0.95, view: "tall", types: ["bigfamily"], at: (r, F) => [{ x: F.x(2.45), z: F.bz + 0.5, lockZ: true }] },
        { name: "ToyBox", w: 0.8, d: 0.5, view: "low", at: (r, F) => [{ x: F.x(0.7), z: F.bz + 0.28, lockZ: true }, { x: F.x(0.3), z: F.fz - 0.3, ry: Math.PI }] },
        { name: "Desk", w: 1.0, d: 0.55, view: "low", at: (r, F) => [{ x: F.x(2.3), z: F.bz + 0.3, ry: 0, lockZ: true }, { x: F.wxB(0.55), z: F.fz - 0.55, ry: F.ryB }, { x: F.wxB(0.55), z: F.bz + 1.4, ry: F.ryB }] },
        { name: "BeanBag", w: 0.7, d: 0.7, at: (r, F) => [{ x: F.x(0.3), z: F.fz - 0.45 }, { x: F.x(-1.0), z: F.fz - 0.45 }] },
        { name: "Crib", w: 0.65, d: 1.2, view: "low", baby: true, at: (r, F) => [{ x: F.wxA(1.2), z: F.fz - 0.4, ry: Math.PI / 2 }, { x: F.x(1.2), z: F.fz - 0.4, ry: Math.PI / 2 }] },
    ],
};

/** The frame of room r for FURNISH's at() (F) — `layout`'s placed pieces of that room by name. */
export function frameOf(layout, r, doorX, flip = false) {
    const D = layout.D, s = flip ? -1 : 1;
    const lx0 = r.x0 + GAP.wall + 0.06, lx1 = r.x1 - GAP.wall - 0.06;
    const wx0 = d => lx0 + d / 2 + 0.005, wx1 = d => lx1 - d / 2 - 0.005;
    return { cx: r.cx, bz: -D / 2, fz: D / 2 - GAP.frontPad, x0: r.x0, x1: r.x1, D, doorX, s,
        /** (a mirrored room — every house its own arrangement: x(dx) = the middle ± dx; wxA / wxB = the near / far side wall
         *  and ryA / ryB the turn that faces into the room from it) */
        x: dx => r.cx + s * dx, wxA: d => (flip ? wx1 : wx0)(d), wxB: d => (flip ? wx0 : wx1)(d), ryA: s * Math.PI / 2, ryB: -s * Math.PI / 2, ry: a => s * a,
        /** the centre of a piece `d` deep against the back wall / the left wall / the right wall */
        wz: d => -D / 2 + d / 2 + 0.005, wx0: d => lx0 + d / 2 + 0.005, wx1: d => lx1 - d / 2 - 0.005,
        at: name => layout.placed.find(p => p.room === r.type && (p.id === name || p.name === name) && p.x >= r.x0 && p.x < r.x1) || null };
}

/**
 * Spread the ✋ spots: hots = the room's fixed ones, the ones that should move first first ([{ id, x, z, r }]); free(x, z) →
 * can she stand there. A spot on no free floor (in a piece) or closer than GAP.hot to another moves to the nearest free floor ≥ GAP.hot from every other, at most
 * `reach` m from where it wanted to be (its thing stays in reach — the spot's r grows by the move); nowhere → it stays and
 * is reported. Mutates the hots → [ids that could not be spread].
 */
export function spread(hots, free, { reach = 0.9, keep = () => false } = {}) {
    const stuck = [];
    const tooNear = (h, x, z) => hots.some(o => o !== h && !o.track && o.x != null && Math.hypot(o.x - x, o.z - z) < GAP.hot - 1e-3);
    for (const h of hots) {
        if (h.track || h.x == null || keep(h) || (free(h.x, h.z) && !tooNear(h, h.x, h.z))) continue;
        let best = null;
        for (let d = 0.1; d <= reach + 1e-6 && !best; d += 0.1) {
            for (let k = 0; k < 24; k++) {
                const a = k * Math.PI / 12, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d;
                if (free(x, z) && !tooNear(h, x, z)) { best = { x, z, d }; break; }
            }
        }
        if (!best) { stuck.push(h.id); continue; }
        h.x = best.x; h.z = best.z; h.r = (h.r || 1) + best.d * 0.6;
    }
    return stuck;
}
