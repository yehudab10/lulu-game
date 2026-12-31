// features/athome/searoom.js — WHO'S IN THE ROOM IN 6.2, in the full room's own measures (fullroom.js)
//     layout62(u)     the pictures: table62 (the table's left end and the window)
import { BACK } from "./fullroom.js";
const PI = Math.PI, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more });
export function layout62(u) {
    const w = u.wide, L = u.L, cam = L.window.cam; void BACK;
    u.adds("table62", { glass: true, lay: "empty", cam, lulu: null, people: w ? { kid0: N(L.win - 0.10, -2.38, PI, "hangs"), kid1: N(L.win + 0.62, -2.36, PI + 0.2, "hangs"), winston: N(-1.95, -1.35, 0.9, "hangs"), peg: N(1.62, -1.05, -0.9, "heart") } : { kid0: N(L.win - 0.78, -2.40, PI, "hangs"), kid1: N(L.win + 0.55, -2.38, PI + 0.3, "hangs") } }); return u;
}
