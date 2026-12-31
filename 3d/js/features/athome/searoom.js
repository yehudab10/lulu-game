// features/athome/searoom.js — WHO'S IN THE ROOM IN 6.2, in the full room's own measures (fullroom.js)
//     layout62(u)     the pictures: table62 (the table's left end and the window) · peg62 (Lulu's finger in the air, and Peg's hand on her sleeve) · phone62 (Connie at the telephone) · crowd62 (from the window: Lulu with her mouth full, and everybody behind her would like one, too)
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { BACK, HOW, stood } from "./fullroom.js";
const PI = Math.PI, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more });
export function layout62(u) {
    const w = u.wide, L = u.L, cam = L.window.cam, more = o => ({ glass: true, lay: "empty", cam, ...o }), at = PI, rose = { browL: 0.3, browR: 0.3 };
    u.adds("table62", more({ lulu: null, people: w ? { kid0: N(L.win - 0.10, -2.38, PI, "hangs"), kid1: N(L.win + 0.62, -2.36, PI + 0.2, "hangs"), winston: N(-1.95, -1.35, 0.9, "hangs"), peg: N(1.62, -1.05, -0.9, "heart") } : { kid0: N(L.win - 1.02, -2.40, PI - 0.3, "hangs"), kid1: N(L.win + 0.55, -2.38, PI + 0.3, "hangs") } }));
    u.adds("sea62", more({ lulu: null, people: {} }));
    // Lulu's got a finger up already; Peg's beside her, and has her by the sleeve
    const rows = w ? { winston: N(0.86, 2.46, at, "heart"), connie: N(-1.24, 2.62, at - 0.2, "heart"), gus: N(1.30, 2.70, at + 0.2, "hangs"), neighbor: N(-0.24, 2.98, at, "heart"), robe: N(0.40, 3.02, at, "hangs"), wants: N(-1.62, 3.05, at - 0.3, "hangs"), win1: N(1.80, 3.10, at + 0.3, "heart"), win2: N(0.98, 3.22, at, "hangs"), sofa: N(-0.84, 3.25, at, "hangs") }
        : { winston: N(0.56, 2.56, at, "heart"), neighbor: N(-0.14, 3.02, at, "heart"), connie: N(-0.74, 3.05, at, "heart"), gus: N(0.84, 3.10, at + 0.1, "hangs"), robe: N(0.32, 3.12, at, "hangs"), wants: N(-0.46, 3.55, at, "hangs"), win1: N(0.60, 3.55, at, "heart"), sofa: N(0.05, 3.60, at, "hangs") }, few = Object.fromEntries(Object.entries(rows).filter(([n]) => ["neighbor", "gus", "robe"].includes(n)));
    u.adds("peg62", more({ people: { ...few, peg: N(-0.42, 1.98, at - 0.32, k => ({ ...stood, chest: [0.05, -0.10, 0], head: [0.02, -0.20, 0], L: HOW.hangs(k, { at0: { armL: { y: 1.12 } } }).L, R: hand(k, -1, [0.20, 1.06, 0.20], [1, -0.7, -0.2], [0.30, 0.10, 0.85], [0.1, -0.95, 0.1], { g: 0.35 }) }), { mood: { smile: 0.35, ...rose } }) }, lulu: { xz: [0.08, 1.86], ry: at, mood: { smile: 0.45, browL: 0.5, browR: 0.5 }, look: [-0.2, 1.35, 0.6], how: k => ({ ...stood, spine: [0.05, 0, 0], chest: [0.04, 0.08, 0], L: hand(k, 1, [0.17, 1.20, 0.29], [1, -0.8, -0.3], [-0.12, 0.96, 0.18], [-0.15, 0.1, 1], { g: 0.95, ix: 0, th: 0.9 }), R: REST(k, -1, 0.26, TOP + 0.030, 0.33) }) } }));
    const D = u.call63 = { takes: 0, has: 0, clamps: 0, at: null, alone: true }, ph = D.phone = [L.kitchen[1] + (w ? 0.34 : 0.27), 1.44, BACK + 0.05];
    u.adds("phone62", more({ lulu: null, people: { connie: N(ph[0] + 0.46, BACK + 0.50, -0.55, "phone", { sees: [ph[0] + 0.9, 1.42, BACK + 2.4], mood: { smile: 0.5, browL: 0.5, browR: 0.3 } }) } }));
    // her cheeks are full; and nineteen would like one, too: they all look at where it came from
    u.adds("crowd62", more({ lulu: { xz: [0.02, 1.80], ry: PI, mood: { cheeks: 1, press: 0.4, smile: 0.5, wide: 0.3, browL: 0.7, browR: 0.7 }, look: [0.10, 1.40, -2.0], how: (k, p) => ({ ...HOW.hangs(k, p), ...stood, spine: [0.04, 0, 0], L: REST(k, 1, 0.26, TOP + 0.030, 0.33), R: hand(k, -1, [0.05, 1.20, 0.22], [1, -0.8, 0], [-0.55, 0.75, 0.2], [0.2, 0.1, -1], { g: 0.45 }), live(S, t) { const b = Math.abs(Math.sin((t || 0) * 7)); S.head[0] += 0.03 * b; S.head[2] += 0.025 * Math.sin((t || 0) * 3.5); } }) }, people: { ...rows, peg: N(w ? -0.62 : -0.50, 2.44, at, "heart"), ...(w ? { curls: N(-1.98, 2.60, at - 0.4, "heart"), six: N(2.16, 2.72, at + 0.4, "hangs"), mother: N(2.20, 3.30, at + 0.3, "baby"), tree1: N(-1.24, 3.40, at - 0.2, "hangs"), tree2: N(1.36, 3.45, at + 0.2, "hangs"), arm: N(0.30, 3.62, at, "heart"), kid0: N(-1.50, 2.30, at - 0.5, "hangs"), kid1: N(1.62, 2.34, at + 0.5, "hangs") } : { six: N(-1.02, 2.62, at - 0.2, "hangs"), curls: N(0.30, 3.98, at, "heart"), arm: N(-0.24, 4.02, at, "heart"), tree2: N(0.92, 3.62, at, "hangs"), kid0: N(0.26, 2.42, at, "hangs"), kid1: N(-0.22, 2.40, at, "hangs") }) } })); return u;
}
export const SHOTS62 = {
    win: { up: [-0.16, 1.80, 0.98, -0.47, 1.60, -2.75, 53], wide: [0.34, 1.48, 1.42, 0.02, 1.56, -2.75, 43] },
    peg: { up: [-0.02, 1.58, -0.30, -0.15, 1.27, 1.95, 47], wide: [0.20, 1.52, 0.26, -0.16, 1.22, 1.95, 38] },
    crowd: { up: [0.20, 1.86, -0.80, 0.02, 1.30, 2.40, 48], wide: [0.36, 1.62, -0.10, 0.06, 1.20, 2.40, 44] },
};
/** the telephone hangs wherever the kitchen's door is (as in 6.3) */
export const shots62 = u => { const [x, , z] = u.call63.phone; return { phone: { up: [x + 0.62, 1.52, z + 2.30, x + 0.46, 1.22, z + 0.5, 50], wide: [x + 0.62, 1.48, z + 2.20, x + 0.62, 1.30, z + 0.5, 36] } }; };
