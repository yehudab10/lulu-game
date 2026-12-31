// features/athome/lampfolk.js — WHO'S IN THE ROOM IN 6.1, in the full room's own measures (fullroom.js), and what goes through it: the pot she brings back, the napkin, a plate somebody has put in front of her, the long board under Winston's arm.
//     layout61(u, D)   the pictures: win61 (they've been standing at the window since morning) · door61 (she comes in; it gets quiet, and they make way) · only61 (at the table, from the window: she puts the pot down, and behind her everybody) · go61 (the door: Winston goes out in his slippers, and comes back with something long) · apart61 (he, and the board, and she)
//                      D: { walks 0 … 1 how far she has come in · puts 0 … 1 the pot goes from under her arm to the table · eats 0 … 1 the fork · merry }
//     things(own)      .pot .napkin .plate .board
import * as THREE from "three";
import { Bag, lathe } from "../fivemin/guests.js";
import { hand, REST, PLATE, TOP } from "../fivemin/upstairs.js";
import { BACK, HOW, stood } from "./fullroom.js";
import { merry } from "./bowroom.js";
import { pot } from "./imaspot.js";
import { LEAF } from "./leafbeach.js";
const PI = Math.PI, V = THREE.Vector3, _v = new V(), N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), ease = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** the pot under her left arm (onlylamp.js has it the same): where its middle is, in her own meters, and that arm round it */
export const TUCK = [0.275, 0.80, 0.075], ROUND = { h: [0.335, 0.815, 0.235], e: [1, -0.15, -0.55], f: [-0.70, -0.30, 0.62], p: [-0.55, 0.45, -0.70], g: 0.25 };
/** on the table's edge, on a napkin: x, z · the plate in front of her */
export const SPOT = [-0.31, 1.27], DISH = [0.03, 1.36], HER = [0.02, 1.80];
const quiet = { wide: 0.30, browL: 0.6, browR: 0.6, press: 0.15 };
/** how he carries it: under his right arm, flat against his side, his hand under its edge */
const CARRIES = k => ({ ...stood, spine: [0.02, 0, 0.05], chest: [0.02, 0, 0.03], L: HOW.hangs(k, { at0: { armL: { y: 1.12 } } }).L, R: hand(k, -1, [0.265, 0.70, 0.12], [1, -0.15, -0.7], [-0.35, -0.15, 0.92], [-0.3, 0.95, 0], { g: 0.35 }) });
export function layout61(u, D) {
    const w = u.wide, L = u.L, win = L.window.people, m = D.door = (L.door[0] + L.door[1]) / 2, more = o => ({ glass: true, lay: "empty", cam: L.window.cam, ...o }), at = PI;
    u.adds("win61", more({ lulu: null, people: Object.fromEntries(Object.entries(win).map(([n, P]) => [n, n === "connie" || n === "winston" || n === "stoveman" ? { ...P, xz: n === "connie" ? [L.win - (w ? 0.60 : 0.98), -1.86] : n === "winston" ? [L.win + (w ? 0.66 : 0.30), -1.86] : [L.win + (w ? 1.92 : 1.30), -1.42], ry: PI + (n === "connie" ? -0.25 : 0.25), how: n === "connie" ? "hangs" : P.how } : P])) }));
    // she's in the door, the pot under her arm. Whoever's on her way steps aside
    const kin = w ? { neighbor: N(m - 0.95, -1.62, 0.95, "heart"), win2: N(m - 1.30, -2.20, 1.2, "hangs"), gus: N(m - 1.62, -1.36, 1.2, "hangs"), sofa: N(m + 0.62, -1.45, -0.9, "hangs"), curls: N(m - 0.02, -1.40, 0.2, "heart"), kid0: N(m - 0.62, -2.10, 1.0, "hangs"), mother: N(m - 2.0, -2.05, 1.25, "baby"), tree2: N(m + 1.00, -1.05, -0.8, "hangs") } : { neighbor: N(m - 0.78, -1.86, 0.9, "heart"), win2: N(m - 1.02, -2.32, 1.15, "hangs"), sofa: N(m + 0.52, -1.62, -0.8, "hangs"), curls: N(m - 0.04, -1.45, 0.2, "heart"), kid0: N(m - 0.56, -2.32, 1.0, "hangs") };
    u.adds("door61", more({ lulu: { xz: [m, BACK - 0.25], ry: 0, mood: { smile: 0.45, browL: 0.4, browR: 0.4 }, look: [m - 0.4, 1.3, 1.2], how: k => ({ ...stood, L: tucked(k), R: HOW.hangs(k, { at0: { armL: { y: 1.12 } } }).R }) }, people: Object.fromEntries(Object.entries(kin).map(([n, P]) => [n, { ...P, mood: quiet, sees: [m, 1.3, BACK + 0.3] }])) }));
    // at the table, from the window: the same rows as in 6.2 (searoom.js has laid them already), each with a laugh of their own
    const rows = {}; let seed = 0; for (const [n, P] of Object.entries(L.crowd62.people)) { const l = merry(u, ++seed); rows[n] = { ...P, mood: quiet, live: P.live ? (S, a, b) => { P.live(S, a, b); l(S, a, b); } : l }; }
    const near = { ...rows, winston: N(w ? 0.74 : 0.60, 2.14, at + 0.55, "heart", { mood: { smile: 0.3, browL: 0.4, browR: 0.4 }, live: rows.winston.live }) }; if (w) near.gus = { ...rows.gus, xz: [1.42, 2.62] };
    const her = { xz: HER, ry: PI, mood: { smile: 0.4, browL: 0.4, browR: 0.4 }, look: [0, 1.30, -1.2], how: k => ({ ...stood, spine: [0.05, 0, 0], chest: [0.05, 0, 0], L: tucked(k), R: REST(k, -1, 0.24, TOP + 0.030, 0.33), live(S, t, p) { const e = ease(D.puts || 0), o = ease(((D.puts || 0) - 0.80) / 0.20); if (e > 0) { _v.set(SPOT[0] - 0.155, TOP + 0.10 + 0.10 * Math.sin(e * PI), SPOT[1] + 0.06); p.obj.worldToLocal(_v); const r = REST(k, 1, 0.26, TOP + 0.030, 0.33); for (const q of ["h", "e", "f", "p"]) { const a = q === "h" ? _v.toArray() : r[q]; S.L[q] = S.L[q].map((x, i) => lerp(lerp(x, a[i], e), r[q][i], o)); } S.chest[0] += 0.08 * Math.sin(e * PI); S.head[0] += 0.14 * Math.sin(e * PI); } const m_ = u.hers || 0; S.head[0] -= 0.05 * m_; S.chest[0] += 0.05 * m_; } }) };
    u.adds("only61", more({ lulu: her, people: rows })); u.adds("eye61", more({ lulu: { ...her, mood: { smile: 0.6, glad: 0.4, squint: 0.1 }, look: [near.winston.xz[0], 1.42, 2.0] }, people: near }));
    // the door; and he
    u.adds("go61", more({ lulu: null, people: { winston: N(m - 0.12, -1.55, PI, "hangs", { mood: { smile: 0.2 } }), ...(w ? { kid1: N(m - 1.10, -2.10, 0.9, "hangs", { mood: quiet }), sofa: N(m + 0.72, -1.70, -0.8, "hangs", { mood: quiet }) } : { kid1: N(m - 0.72, -2.28, 0.9, "hangs", { mood: quiet }) }) } }));
    const { winston: _, ...others } = near; u.adds("apart61", more({ lulu: { ...her, mood: { wide: 0.5, browL: 0.8, browR: 0.8, open: 0.12 }, look: [0.9, 1.0, 1.9] }, people: { ...others, winston: N(w ? 0.96 : 0.78, 2.00, at + 1.0, CARRIES, { mood: { smile: 0.45, browL: 0.5, browR: 0.2 } }) } })); return u;
}
const tucked = k => ({ ...ROUND, h: ROUND.h.map(x => x / k) });
export const SHOTS61 = {
    only: { up: [0.12, 1.66, -0.52, -0.03, 1.27, 1.95, 49], wide: [0.24, 1.58, -0.26, 0.06, 1.33, 1.95, 42] },
    cheer: { up: [0.20, 1.80, -0.66, 0.02, 1.16, 2.40, 46], wide: [0.36, 1.62, -0.10, 0.06, 1.20, 2.40, 44] },
    eye: { up: [0.10, 1.74, -0.10, 0.24, 1.17, 1.90, 48], wide: [0.12, 1.74, -0.22, 0.22, 1.29, 1.90, 44] },
    apart: { up: [-0.10, 1.62, -0.35, 0.46, 1.08, 2.05, 48], wide: [0.05, 1.60, -0.25, 0.56, 1.24, 2.05, 44] },
};
/** the door's lens goes by where the door is */
export const shots61 = (u, D) => { const m = D.door; return { ...SHOTS61, win: { up: u.cams.window.at.concat(u.cams.window.to, u.cams.window.fov), wide: u.cams.window.at.concat(u.cams.window.to, u.cams.window.fov) }, door: { up: [m - 0.62, 1.56, 0.75, m - 0.10, 1.12, -2.40, 50], wide: [m - 1.05, 1.50, 1.05, m - 0.30, 1.10, -2.30, 42] } }; };
export function things(own) {
    const one = (n, f) => { const b = new Bag(); f(b); const m = b.done(n); own(m.geometry); m.castShadow = false; m.receiveShadow = true; m.visible = false; return m; }, p = pot(own); p.name = "Pot61"; p.visible = false;
    return { pot: p,
        napkin: one("Napkin", b => b.box(0.34, 0.003, 0.34, "#f2e6cc", 0, 0.0015, 0, 0, 0.35, 0).box(0.30, 0.004, 0.022, "#c9605a", 0.03, 0.002, 0.135, 0, 0.35, 0).box(0.30, 0.004, 0.022, "#c9605a", -0.03, 0.002, -0.135, 0, 0.35, 0)),
        plate: one("Plate61", b => { lathe(b, PLATE, "#f3efe4", 0, 0, 0, 22); b.box(0.105, 0.045, 0.060, "#e3b878", 0, 0.036, 0, 0, 0.5, 0).box(0.107, 0.012, 0.062, "#c98b5c", 0, 0.062, 0, 0, 0.5, 0).box(0.107, 0.008, 0.062, "#fff3dc", 0, 0.040, 0, 0, 0.5, 0).box(0.006, 0.004, 0.17, "#d5dade", 0.085, 0.024, 0.02, 0.10, -0.25, 0); }),
        /** the leaf, as long as the one she'll lay in (leaf.js): wood, darker at its two ends, a brass pin in each */
        board: one("Board61", b => { b.box(0.052, LEAF, 2.60, "#c2a274", 0, 0, 0); for (const e of [-1, 1]) { b.box(0.054, LEAF + 0.002, 0.02, "#a5855a", 0, 0, e * 1.30); b.cyl(0.013, 0.013, 0.06, "#e0b04a", 0, 0.10, e * 1.335, PI / 2, 0, 0, 12).cyl(0.013, 0.013, 0.06, "#e0b04a", 0, -0.10, e * 1.335, PI / 2, 0, 0, 12); } b.box(0.056, 0.02, 2.58, "#d8bd90", 0, 0.12, 0); }) };
}
