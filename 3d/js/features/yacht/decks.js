// features/yacht/decks.js — 🛥️ where she can stand on the ship. PURE DATA + sums (no imports): Node proves it (tests3d/yachtrules).
//
// THE SHIP'S FRAME: u = metres from the stern toward the bow (u 0 = the transom) · v = across, + = the sea side when she's
// moored · y = up from the water. All three lengths share everything up to u 36; the length is added in front of it. So two
// people on deck stand in the same place on both screens, whichever ship each of them sees there.

/** The three ships: id = how many times she has said "that one, then". */
export const SHIPS = [
    { id: 0, name: "The Modest One", L: 76, w: 7.4, bow: 24, feet: 249 },
    { id: 1, name: "The Other One", L: 112, w: 8.2, bow: 30, feet: 367 },
    { id: 2, name: "The One Behind the Curtain", L: 156, w: 9.0, bow: 36, feet: 512 },
];
/** Half the width of ship S at u (the deck's edge). */
export function halfAt(S, u) {
    const b0 = S.L - S.bow;
    if (u <= 3) return S.w * (0.9 + 0.02 * Math.max(0, u));
    if (u <= b0) return S.w * Math.min(1, 0.96 + 0.04 * (u - 3) / 14);
    const k = Math.min(1, (u - b0) / S.bow);
    return Math.max(0.12, S.w * Math.pow(1 - Math.pow(k, 2.3), 0.72));
}
export const Y = { swim: 0.6, main: 2.4, upper: 5.2, fly: 8.0, pier: 0.08 };
export const POOL = { u: 12.4, v: 0, w: 2.9, d: 1.9 };            // (the anchor is 4.4 m: that's the joke, and Captain Fishbein tells it)
export const HELM = { u: 33.6, v: 0, y: Y.fly };
export const PAD = { u: 46, v: 0, y: Y.fly + 0.1, r: 4.5, chair: { u: 39.4, v: -3.0 } };       // the H on the roof: the same place on all three (features/chopper)
export const DOOR = { u: 21, v: -0.9 };                          // the saloon's glass doors, at the end of the main deck
export const TABLE = { u: 23.4, v: 2.4 };                        // the table on the upper deck

const flat = (id, u0, u1, v0, v1, y, o) => Object.assign({ id, u0, u1, v0, v1, y0: y, y1: y }, o);
const ramp = (id, u0, u1, v0, v1, y0, y1, o) => Object.assign({ id, u0, u1, v0, v1, y0, y1, solid: true }, o);
/** Everything flat or sloping she can stand on, on ship S. solid: nobody walks UNDER it. */
export function regionsOf(S) {
    const R = [
        flat("pier", -19, -6.35, -14, 14, Y.pier),
        ramp("plank1", -8.7, -6.7, -0.62, 0.62, Y.pier, 1.32), flat("plank2", -6.7, -5.3, -0.62, 0.62, 1.32, { solid: true }), ramp("plank3", -5.3, 0.1, -0.62, 0.62, 1.32, Y.swim),
        flat("swim", -0.3, 3.1, -5.4, 5.4, Y.swim),
        ramp("sternP", 2.9, 6.5, -5.9, -4.5, Y.swim, Y.main), ramp("sternS", 2.9, 6.5, 4.5, 5.9, Y.swim, Y.main),
        flat("tail", 4.0, 6.6, -4.1, 4.1, Y.main), flat("main", 6.3, 20.6, -6.2, 6.2, Y.main),
        flat("sideP", 20.4, S.L - 17, -6.2, -5.3, Y.main), flat("sideS", 20.4, S.L - 17, 5.3, 6.2, Y.main),
        ramp("stair1", 15.2, 20.4, 3.2, 4.5, Y.main, Y.upper), flat("upper", 18.8, 26.9, -5.0, 5.0, Y.upper, { hole: [18.0, 20.3, 2.9, 4.8] }),
        ramp("stair2", 21.6, 26.9, -4.5, -3.2, Y.upper, Y.fly), flat("fly", 26.7, 35.0, -4.1, 4.1, Y.fly),
        flat("roof", 34.8, 51.4, -4.0, 4.0, Y.fly), flat("pad", PAD.u - 4.2, PAD.u + 4.2, -4.0, 4.0, PAD.y),                 // (through the gap in the glass, on the sea side of the wheel: the captain stands on the other)
    ];
    for (let u = S.L - 17.4; u < S.L - 3.4; u += 1.4) { const w = Math.min(halfAt(S, u), halfAt(S, u + 1.4)) - 0.75; if (w > 0.5) R.push(flat("fore", u - 0.1, u + 1.5, -w, w, Y.main)); }
    return R;
}
/** What stands on the decks: [u0, u1, v0, v1, y of the deck it stands on, how high]. */
export const THINGS = [
    [POOL.u - POOL.w / 2 - 0.5, POOL.u + POOL.w / 2 + 0.5, -POOL.d / 2 - 0.5, POOL.d / 2 + 0.5, Y.main, 0.6],
    [7.6, 9.9, -4.9, -1.5, Y.main, 0.6], [7.6, 9.9, 1.5, 4.9, Y.main, 0.6],                                  // the sunbeds
    [17.6, 19.9, -4.7, -2.7, Y.main, 1.2],                                                                       // the bar
    [21.9, 24.9, 1.5, 3.3, Y.upper, 1.0],                                                                        // the table upstairs
    [28.0, 29.3, 0.6, 3.7, Y.fly, 0.8], [33.4, 35.2, -1.6, 1.6, Y.fly, 1.2],                                     // the couch, the wheel's desk
    [35.2, 36.2, -4.7, 1.65, Y.fly, 1.15], [35.2, 36.2, 3.05, 4.7, Y.fly, 1.15],                               // the glass before the wheel, with its gap
    [PAD.chair.u - 0.5, PAD.chair.u + 0.5, PAD.chair.v - 0.5, PAD.chair.v + 0.5, Y.fly, 0.9],                    // the lawn chair
];
const hOf = (r, u) => (r.y0 === r.y1 ? r.y0 : r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, (u - r.u0) / (r.u1 - r.u0))));
const inR = (r, u, v) => u >= r.u0 && u <= r.u1 && v >= r.v0 && v <= r.v1 && !(r.hole && u > r.hole[0] && u < r.hole[1] && v > r.hole[2] && v < r.hole[3]);
const UP = 0.5;
/** The deck under feet at height y over (u, v) → its height, or null: nothing to stand on there. */
export function floorAt(R, u, v, y) {
    let best = null;
    for (const r of R) { if (!inR(r, u, v)) continue; const h = hOf(r, u); if (h <= y + UP && (best == null || h > best)) best = h; }
    return best;
}
/** May she stand at (u, v) coming from deck height y? (no drop, no step too high, not inside the bar or under a stair) */
export function ok(R, u, v, y) {
    const h = floorAt(R, u, v, y);
    if (h == null || h < y - 0.75) return false;
    for (const r of R) if (r.solid && inR(r, u, v)) { const k = hOf(r, u); if (k > h + 0.05 && k < h + 2.0) return false; }
    for (const t of THINGS) if (u > t[0] && u < t[1] && v > t[2] && v < t[3] && Math.abs(h - t[4]) < 0.3) return false;
    return true;
}
/** Keep her on the decks: from (u0, v0) she wants (u1, v1), her deck is y → { u, v } (she slides along a rail). */
export function walk(R, u0, v0, u1, v1, y) {
    if (ok(R, u1, v1, y)) return { u: u1, v: v1 };
    if (!ok(R, u0, v0, y)) { const b = nearest(R, u1, v1, y); if (b) return b; }
    if (ok(R, u1, v0, y)) return { u: u1, v: v0 };
    if (ok(R, u0, v1, y)) return { u: u0, v: v1 };
    return { u: u0, v: v0 };
}
/** The nearest place she can stand near (u, v) at about height y. */
export function nearest(R, u, v, y) {
    let best = null, bd = 1e9;
    for (let a = 0; a < 16; a++) for (const d of [0.15, 0.35, 0.7, 1.2, 2, 3.2]) { const x = u + Math.cos(a * Math.PI / 8) * d, z = v + Math.sin(a * Math.PI / 8) * d; if (d < bd && ok(R, x, z, y)) { bd = d; best = { u: x, v: z }; } }
    return best;
}
/** For the lens: how high something solid stands at (u, v) — the houses on the deck, the hull itself — 0 = the open sea. feet: whose lens. */
export function solidAt(S, R, u, v, feet) {
    if (u < -0.4 || u > S.L || Math.abs(v) > halfAt(S, u)) return u < -0.4 && u > -8.7 && Math.abs(v) < 0.7 ? Math.min(1.32, feet) : 0;
    const a = Math.abs(v);
    for (const r of R) if (r.y0 !== r.y1 && r.y1 > 1.5 && u > r.u0 - 0.3 && u < r.u1 + 0.3 && v > r.v0 - 0.35 && v < r.v1 + 0.35) { const h = hOf(r, u) + 0.95; if (h > feet + 0.3) return h; }          // (a stair is solid from below too, and its rails stand up)
    if (u > 26.8 && u < 36.4 && a < 4.4) return Y.fly;
    if (u > 26.8 && u < S.L - 21 && a < 4.6) return S.id === 2 && u > 58 ? 10.6 : Y.fly - 0.3;
    if (u > 20.8 && u < S.L - 18 && a < 5.1) return feet > Y.upper - 1 || u > 26.8 ? Y.upper : 5.15;
    const h = floorAt(R, u, v, feet + 0.2);
    return h == null ? Y.main : h;
}
/** What hangs over (u, v) for somebody whose feet are at `feet`: the lens stays under it with her. 0 = the sky. */
export function lidAt(u, v, feet) {
    const a = Math.abs(v);
    if (feet > Y.fly - 0.6) return u > 27.2 && u < 36.6 && a < 4.0 ? 10.4 : 0;
    if (feet > Y.upper - 0.6) return u > 26.0 && u < 27 && a < 4.8 ? 7.6 : 0;
    return feet > Y.main - 0.6 && u > 18.7 && u < 21 && a < 5.6 && !(v > 2.9 && v < 4.8) ? 4.85 : 0;
}
