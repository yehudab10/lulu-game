// features/athome/full.js — a trial page for THE FULL ROOM (fullroom.js), gray: storymode.html?storymode=1&athome=fullroom · &pic=supper | window. A tap: the other picture. Turning the phone: the room is laid anew for that format (they sit and stand elsewhere).
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { needFullroom, fullroom } from "./fullroom.js";
import { Scene } from "./walkin.js";
import { isWide } from "./still.js";
export const open = async (o = {}) => { await needFullroom(); return new Full(o); };
class Full extends Scene {
    constructor(o) {
        super(o); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.pic = o.pic === "window" ? "window" : "supper"; this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }); const see = n => () => { const c = this.u.cams[n]; return [...c.at, ...c.to, c.fov]; }; for (const n of ["supper", "window"]) this.SHOTS[n] = { up: see(n), wide: see(n) };
        this.builds(); this.use(this.room, null); this.cut(this.pic); this.every = dt => { if (isWide() !== this.u.wide) { this.u.dispose(); this.builds(); this.cut(this.pic); } this.u.update(dt); }; const el = document.getElementById("scene"), tap = () => this.show(this.pic === "supper" ? "window" : "supper"); el.addEventListener("pointerup", tap); this.away = () => { el.removeEventListener("pointerup", tap); this.u.dispose(); };
    }
    builds() { const u = this.u = fullroom({ wide: isWide() }); this.room.add(u.obj); u.lights(this.room); u.scene(this.pic); u.update(1 / 30); }
    show(n) { this.pic = n; this.u.scene(n); this.cut(n); }
}
