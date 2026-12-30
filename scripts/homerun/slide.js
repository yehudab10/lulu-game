// scripts/homerun/slide.js — THE TOWN THAT SLIDES, the numbers (no three.js; column.js › Over runs on it). Two lines of houses come toward her, each line a little faster, then a little slower than the other. Every house has a porch roof and a roof: two notes.
// gone: a house is missing there (over to the other line, or onto the next one's awning) · sheet: a big awning stretched over the roof: up · line: a clothesline (she ducks; whoever jumps has a sock on her head)
export const SL = { rows: [-2.75, 2.75], slide: 2.4, drift: 0.55, D: 7.6, W: 4.3, porch: 2.0, gap: 2.0, high: 6.2, awning: [2.3, 1.7], n: 13, street: 46, rules: { speed: 6.6, hop: 4.4, jump: 7.6, most: 9.4, floor: 3.6, pull: 0.6, near: 4, side: 9, sit: 0.55, alone: 10 }, boing: [15.5, 17.5] };
const PLAN = [["", ""], ["", ""], ["gone", ""], ["", "line"], ["", ""], ["sheet", "sheet"], ["", ""], ["", "gone"], ["line", ""], ["", ""], ["gone", ""], ["", ""], ["", ""]];
export function town({ n = SL.n } = {}) {
    const units = [], tops = []; for (const r of [0, 1]) { let w = r ? 6.2 : 0; for (let i = 0; i < n; i++) {
        const what = (PLAN[i] || [])[r] || "", y = SL.high + [0, 0.5, -0.2, 0.3, 0.7][(i * 2 + r * 3) % 5], U = { i, r, what: what === "gone" ? "bare" : what === "line" ? "branch" : what, kind: (i + r * 2) % 3, x: SL.rows[r], x0: SL.rows[r], w0: w, w, y, dip: 0, dv: 0, n: i * 2 + r }, base = { x: U.x, vx: 0, vw: 0, wall: r ? 1 : -1, U, hw: SL.W / 2 }; units.push(U);
        if (what === "gone") w += SL.D - 2.6; else {
            U.porch = { ...base, kind: "porch", hl: SL.porch / 2, y: () => y - 0.55 - U.dip, part: () => "porch", ledge: { d: SL.awning[0] - 0.55, l: SL.awning[1] } }; U.cab = { ...base, kind: "house", hl: (SL.D - SL.porch) / 2, y: k => y - U.dip + (what === "sheet" && k > 0.2 && k < 0.85 ? 0.45 : 0), part: k => what === "sheet" && k > 0.18 && k < 0.86 ? "mattress" : "tar" }; tops.push(U.porch, U.cab); w += SL.D + SL.gap; } } }
    for (const U of units) if (!U.cab) { const q = units.find(o => o.r === U.r && o.i === U.i + 1); U.cab = q.cab; U.none = true; }
    const T = { units, tops, rows: SL.rows, start: units[0].porch, boing: SL.boing, t: 0, u: 0, v: [0, 0], len: Math.max(...units.map(u => u.w0 + SL.D)) };
    T.set = () => { for (const U of units) if (!U.none) { U.porch.w = U.w + SL.porch / 2; U.cab.w = U.w + SL.porch + (SL.D - SL.porch) / 2; } };
    T.step = dt => { T.t += dt; T.u += SL.slide * dt; T.end = T.len - T.u; for (const r of [0, 1]) T.v[r] = -SL.slide + (r ? -1 : 1) * SL.drift * Math.sin(T.t * 0.5 + 0.4) * (T.out ? 0 : 1); for (const U of units) { const v = T.v[U.r]; U.w += v * dt; if (U.none) continue; for (const q of [U.porch, U.cab]) { q.vw = v; q.w += v * dt; } } }; T.set(); T.end = T.len; return T;
}
/** How the town bends: d meters ahead of her it's so much higher, behind her so much lower. She herself is always on the level bit. */
export const bend = d => d > 7 ? 0.0036 * Math.min(d - 7, 62) ** 2 + Math.max(0, d - 69) * 0.446 : d < -9 ? -0.0030 * Math.min(-d - 9, 70) ** 2 - Math.max(0, -d - 79) * 0.42 : 0;
export const slope = d => (bend(d + 0.5) - bend(d - 0.5));
