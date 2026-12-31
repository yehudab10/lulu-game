// features/athome/hillroom.js — WHO'S IN THE ROOM IN 6.4, in the full room's own measures (fullroom.js)
//     layout64(u)     the pictures: hill64 (the table and the window, nobody in front of it)
import { BACK, HOW, stood } from "./fullroom.js";
const PI = Math.PI, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more });
export function layout64(u) {
    const w = u.wide, L = u.L, cam = L.window.cam, more = o => ({ glass: true, lay: "empty", cam, ...o }); void [HOW, stood];
    const kids = w ? { kid1: N(L.win + 1.42, -2.25, PI + 0.8, "hangs") } : { kid1: N(L.win + 1.36, -2.30, PI + 0.9, "hangs") };
    u.adds("hill64", more({ lulu: null, people: kids })); u.adds("view64", more({ lulu: null, people: {} }));
    const D = u.call63 = { takes: 0, has: 0, clamps: 0, at: null, alone: true }; D.phone = [L.kitchen[1] + (w ? 0.34 : 0.27), 1.44, BACK + 0.05]; return u;
}
