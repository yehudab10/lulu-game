// features/athome/bowroom.js — WHO'S IN THE ROOM WHILE SHE TIES THE BOW (6.3), in the full room's own measures (fullroom.js). They stand behind her and look over her shoulder: so in the window's pictures there's only whoever's really in front of it, and all the others are there when one turns round to them.
//     layout63(u)            the pictures: tie63 (the table and the window) · bell63 (the same, once it's done, with whoever stands beside the window) · laugh63 (from the window: Lulu holds on to the table, and behind her everybody) · leave63 (the door: the young mother, and the two with the tree)
//     crowd(u, "held" | "roar" | "awed" | "content")      what's on their faces; roar: within a tenth of a second, all of them. How far it shakes them is u.merry (0 … 1), and Lulu u.hers
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { HOW, stood } from "./fullroom.js";
const PI = Math.PI, { sin, abs } = Math, P3 = (xz, ry, how, more = {}) => ({ xz, ry, how, ...more });
export const MOOD = { held: { wide: 0.75, browL: 0.8, browR: 0.8, press: 0.3, still: 1 }, awed: { wide: 0.8, browL: 0.9, browR: 0.9, open: 0.25 }, content: { smile: 0.5, squint: 0.2, browL: 0.3, browR: 0.3 }, roar: { laugh: 1, smile: 0.75, squint: 0.55, open: 0.35, browL: 0.65, browR: 0.65 } };
export function crowd(u, mood) { for (const n in u.who) if (n !== "lulu" && u.who[n].obj.visible) { const p = u.who[n].p; p.feel(mood === "roar" && p.face_ && p.face_.own.roar ? "roar" : MOOD[mood]); } }          // (whoever has a laugh of their own laughs that one)
/** what laughing does to whoever's standing there: back with the head, forward with the shoulders, each in their own time */
export const merry = (u, seed) => S => { const k = u.merry || 0; if (k < 0.01) return; const t = u.beat63, b = abs(sin(t * (7.6 + seed % 3 * 0.7) + seed * 1.9)), sway = sin(t * 2.3 + seed * 2.1); S.chest[0] += k * (0.10 * (seed % 2 ? 1 : -0.6) + 0.07 * b); S.spine[0] += k * 0.06 * (seed % 2 ? 1 : -0.5); S.head[0] -= k * (seed % 2 ? 0.05 : 0.24); S.head[2] += k * 0.09 * sway; S.hips[1] += k * 0.013 * b; S.chest[2] += k * 0.05 * sway; for (const g of ["L", "R"]) if (S[g] && S[g].h && !S[g].in) S[g].h[1] += k * 0.012 * b; };
/** both hands on the table's edge, doubled over, and her face still up where one sees it */
export const holdson = u => (k, p) => ({ live(S) { const q = u.hers || 0, b = abs(sin(u.beat63 * 8.3)); S.hips[1] -= 0.045 * q - 0.012 * q * b; S.turn[0] += 0.10 * q; S.spine[0] += 0.10 * q + 0.03 * q * b; S.chest[0] += 0.06 * q + 0.05 * q * b; S.head[0] -= 0.05 * q; S.head[2] += 0.07 * q * sin(u.beat63 * 2.7); }, ...stood, hips: [0, -0.02, 0.02], turn: [0.16, 0, 0], spine: [0.10, 0, 0], chest: [0.08, 0, 0], neck: [-0.06, 0, 0], head: [-0.14, 0, 0.05], L: REST(k, 1, 0.26, TOP + 0.030, 0.33), R: REST(k, -1, 0.26, TOP + 0.030, 0.33) });
/** one hand on the belly, the other in front of the mouth, nearly */
export const belly = k => ({ L: hand(k, 1, [0.05, 0.98, 0.21], [1, -0.7, 0], [-0.9, 0.2, 0.2], [0, 0.1, -1], { g: 0.2 }), R: hand(k, -1, [0.10, 1.20, 0.22], [1, -0.8, 0], [-0.55, 0.75, 0.2], [0.2, 0.1, -1], { g: 0.4 }) });
export function layout63(u) {
    const w = u.wide, L = u.L; u.merry = u.hers = u.beat63 = 0; const up = u.update; u.update = dt => { u.beat63 += dt; return up(dt); }; let seed = 0; const N = (x, z, ry, how, more = {}) => P3([x, z], ry, how === "belly" ? belly : how, { live: merry(u, ++seed), ...more }), at = PI;
    const kids = w ? { kid0: N(L.win - 0.42, -2.40, PI, "hangs"), kid1: N(L.win + 0.80, -2.38, PI + 0.3, "hangs") } : { kid0: N(L.win - 0.40, -2.42, PI, "hangs"), kid1: N(L.win + 1.02, -2.36, PI + 0.45, "hangs") };
    u.adds("tie63", { glass: true, lay: "empty", cam: L.window.cam, lulu: null, people: kids }); u.adds("bell63", { glass: true, lay: "empty", cam: L.window.cam, lulu: null, people: w ? { ...kids, curls: N(-1.62, -2.22, 0.75, "heart"), six: N(-1.98, -1.75, 0.95, "hangs"), mother: N(1.52, -1.62, -0.75, "baby"), tree1: N(1.98, -1.30, -0.95, "hangs"), tree2: N(2.36, -1.62, -0.95, "hangs") } : kids });
    // from the window: Lulu in front, her hands on the edge, and behind her the house
    const rows = w ? { peg: N(-0.62, 2.42, at, "belly"), winston: N(0.66, 2.46, at, "heart"), connie: N(-1.14, 2.62, at - 0.2, "belly"), gus: N(1.20, 2.66, at + 0.2, "hangs"), neighbor: N(-0.24, 2.98, at, "heart"), robe: N(0.30, 3.02, at, "belly"), wants: N(-1.62, 3.05, at - 0.3, "hangs"), win1: N(1.70, 3.10, at + 0.3, "belly"), win2: N(0.88, 3.22, at, "hangs"), sofa: N(-0.84, 3.25, at, "hangs") }
        : { peg: N(-0.50, 2.45, at, "belly"), winston: N(0.52, 2.50, at, "heart"), neighbor: N(-0.18, 2.98, at, "heart"), connie: N(-0.74, 3.02, at, "belly"), gus: N(0.80, 3.05, at + 0.1, "hangs"), robe: N(0.30, 3.05, at, "belly"), wants: N(-0.46, 3.50, at, "hangs"), win1: N(0.56, 3.52, at, "belly"), sofa: N(0.05, 3.55, at, "hangs") };
    u.adds("laugh63", { glass: true, lay: "empty", cam: L.window.cam, lulu: { xz: [0.02, 1.80], ry: PI, how: holdson(u), mood: { laugh: 1, smile: 0.8, blink: 0.94, browL: 0.8, browR: 0.8, open: 0.40 }, look: [0.10, 1.35, -2.0] }, people: rows });
    // the door
    const [a, b] = L.door, m = (a + b) / 2; u.adds("leave63", { glass: true, lay: "empty", out: [[m, -2.30], [m, -3.75]], cam: L.window.cam, lulu: null, people: w ? { mother: N(2.72, -1.62, -0.62, "baby"), tree1: N(3.36, -1.42, 0.3, "argues"), tree2: N(4.02, -1.30, -1.0, "argues") } : { mother: N(1.42, -1.72, -0.5, "baby"), tree1: N(1.96, -1.42, 0.5, "argues"), tree2: N(2.42, -1.30, -1.3, "argues") } }); return u;
}
export const SHOTS63 = {
    laugh: { up: [0.26, 1.92, -0.62, 0.02, 1.27, 2.20, 46], wide: [0.42, 1.42, 0.02, 0.06, 1.16, 2.20, 42] },
    bell: { up: [0.14, 1.90, 2.12, -0.105, 1.16, -0.06, 60], wide: [0.10, 1.66, 1.98, 0.02, 1.10, -0.60, 52] },
    leave: { up: [0.45, 1.56, 0.75, 1.72, 1.12, -2.40, 52], wide: [1.95, 1.50, 1.25, 3.30, 1.08, -2.30, 42] },
};
