// features/athome/kept.js — 7.8 B, THE CHAIR (season 2, chapter 7; docs/next/home/cold.md). GRAY so far: two pictures. storymode.html?storymode=1&athome=kept&pic=chair | lights&n=0…7
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { hand, REST } from "../fivemin/upstairs.js";
import { needFullroom, fullroom, sat, TOP } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { coldtable } from "./coldtable.js";
import { nightTown, SPOTS } from "./nighttown.js";
import { Scene, V3 } from "./walkin.js";
import { isWide } from "./still.js";
import { Hand } from "./hand.js";
export const need = () => Promise.all([needFullroom(), PP.ready("lulu")]);
export const open = async (o = {}) => { await need(); return new Kept(o); };
const V = (...q) => new V3(...q).normalize();
const { PI } = Math;
class Kept extends Scene {
    constructor(o) {
        super(o); const low = !gfx.T.shadows, wide = isWide(), s = this.room = makeSet({ light: "indoor", shadows: !low, sky: "#1d1622" }), own = x => { s.own(x); return x; }, u = this.u = fullroom({ wide, apart: true, people: false, open: true, measures: wide ? null : { door: [1.95, 2.85], half: [-2.9, 3.5] } }); s.add(u.obj); u.lights(s); u.dummies(false); for (const q of u.obj.children) if (q.name === "Chairs" || q.name === "Laid") q.visible = false;
        const B = this.B = bigBoard({ wide, low }); u.board.add(B.obj); B.lit(1); const C = this.C = coldtable(u, B, { low }), T = this.T = nightTown({ low }); u.view.add(T.obj);
        // she's on the chair from 7.7, where it stood (clearatable.js › places): at the end where the board's right side is. Beside her so much wood that another one would go there
        const SEAT = 0.46, CH = this.CH = [1.96, -0.58], ry = Math.atan2(-CH[0], -CH[1]), sn = Math.sin(ry), cs = Math.cos(ry), x = CH[0] + sn * 0.12, z = CH[1] + cs * 0.12, f = PP.lulu({}), k = f.obj.scale.y, lights = o.pic === "lights";
        const base = { neck: [0.02, 0, 0], ...sat(k, f, SEAT), L: REST(k, 1) }; f.def = { ...f.def, poses: { ...f.def.poses, does: { ...base, spine: [0.22, -0.06, 0], chest: [0.20, -0.08, 0], head: [0.22, -0.06, 0.05], R: hand(k, -1, [0.06, TOP + 0.12, 0.60], [1, -0.4, -0.5], [0.10, -0.24, 0.95], [0.1, -0.97, -0.1], { g: 0.72, ix: 0.10, th: 0.35 }) } } };
        const L = this.L = this.person("lulu", f, s); L.put(x, z, ry); L.pose("does", 0); { const b = new Bag(), at = (a, d) => [CH[0] + a * cs + d * sn, CH[1] - a * sn + d * cs], bit = (a, d, y, w, h, t, c) => { const [px, pz] = at(a, d); b.box(w, h, t, c, px, y, pz, 0, ry, 0); }; bit(0, 0, SEAT - 0.02, 0.44, 0.04, 0.42, "#a8743f"); for (const y of [0.70, 0.90]) bit(0, -0.20, y, 0.44, 0.07, 0.03, "#a8743f"); for (const a of [-0.19, 0.19]) { bit(a, 0.18, SEAT / 2, 0.036, SEAT, 0.036, "#8a5a30"); bit(a, -0.20, 0.47, 0.036, 0.94, 0.036, "#8a5a30"); }
            /* five cups on the edge (as in 7.7); her piece of cake, whole */ for (const [cx, cz] of [[-1.52, 0.62], [-0.72, 1.62], [0.30, 1.80], [1.16, 1.24], [1.26, -0.60]].slice(0, 4)) b.cyl(0.036, 0.029, 0.085, "#e9dfce", cx, TOP + 0.043, cz, 0, 0, 0, 16); { const [cx, cz] = at(0.42, 0.62); b.cyl(0.098, 0.070, 0.014, "#fbf7ee", cx, TOP + 0.008, cz, 0, 0, 0, 20).box(0.075, 0.075, 0.13, "#d98f8f", cx, TOP + 0.055, cz, 0, 0.5, 0); } const m = b.done("Chair7"); own(m.geometry); s.add(m); }
        this.SHOTS = { chair: { up: [-2.55, 2.55, 2.75, 0.62, 0.80, -0.55, 58], wide: [-3.00, 2.00, 2.20, 0.42, 0.88, -0.62, 42] }, chair2: { up: [-2.10, 2.90, 3.30, 0.72, 0.72, -0.50, 56], wide: [-2.60, 2.20, 2.90, 0.40, 0.90, -0.60, 40] },
            lights: { up: [-0.44, 2.08, 1.12, -0.42, 0.84, -2.5, 60], wide: [-0.30, 1.92, 1.50, 0.20, 1.15, -2.6, 40] }, lights2: { up: [-0.44, 2.00, 0.72, -0.42, 0.86, -2.5, 62], wide: [-0.10, 1.96, 1.62, 0.30, 1.12, -2.6, 42] } };
        /* upright one doesn't see her at the window: only her hand, from her chair on the right */ const H = this.hand_ = new Hand({ size: 1, sleeve: 2.4, thin: 0.85 }); H.grip = { g: 0.70, ix: 0.10, th: 0.35 }; s.add(H.g); H.g.visible = false; { const b = new Bag(); b.cyl(0.0035, 0.0045, 0.10, "#5a4a3c", 0, -0.045, 0, 0, 0, 0, 8).cyl(0.016, 0.018, 0.005, "#5a4a3c", 0, -0.095, 0, 0, 0, 0, 14).ball(0.017, 0.017, 0.017, "#ffe6a8", 0, 0.012, 0, 14); const m = this.bit = b.done("ThisOne"); own(m.geometry); s.add(m); m.visible = false; } this.tip = new V3(-0.56, TOP + 0.20, -0.30);
        this.wide_ = wide; u.lamp(0.72).kitchen(0).door(1); s.hemi.intensity *= 0.42; s.sun.intensity *= 0.35; this.use(s, null); this.cut(o.pic === "lights" ? "lights" : "chair"); const n = +(o.n ?? (o.pic === "lights" ? 4 : 2)); Object.keys(SPOTS).forEach((id, i) => T.lit(id, i < n ? 1 : 0));
    }
    every(dt) { const on = !this.wide_ && /^lights/.test(this.shot); this.hand_.g.visible = on; this.bit.visible = on; this.bit.position.copy(this.tip); if (on) this.hand_.put(this.tip, V(-0.80, -0.42, -0.42), V(-0.36, -0.86, 0.34), V(0.84, 0.18, 0.50), V(0.86, 0.14, 0.50), dt); this.L.f.obj.visible = !on; this.B.update(dt); this.C.update(); this.u.update(dt); this.T.update(dt); }
    away() { this.hand_.free(); this.C.dispose(); this.B.dispose(); this.T.dispose(); this.u.dispose(); }
}
