// features/athome/full.js — a trial page for THE FULL ROOM (fullroom.js), gray: storymode.html?storymode=1&athome=fullroom · &pic=supper | push | out | window | empty. A tap: the next picture; in "push" the tap is her finger, and what comes then runs by itself (nine()). Turning the phone: the room is laid anew for that format (they sit and stand elsewhere).
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { needFullroom, fullroom } from "./fullroom.js";
import { Scene } from "./walkin.js";
import { isWide } from "./still.js";
export const open = async (o = {}) => { await needFullroom(); return new Full(o); };
const PICS = ["supper", "push", "out", "window", "empty"];
class Full extends Scene {
    constructor(o) {
        super(o); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.pic = PICS.includes(o.pic) ? o.pic : "supper"; this.after = -1; this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }); const see = n => () => { const c = this.u.cams[n]; return [...c.at, ...c.to, c.fov]; }; for (const n of PICS) this.SHOTS[n] = { up: see(n), wide: see(n) };
        this.builds(); this.use(this.room, null); this.cut(this.pic); this.every = dt => { if (isWide() !== this.u.wide) { this.u.dispose(); this.builds(); this.cut(this.pic); } this.walk(dt); this.u.update(dt); }; const el = document.getElementById("scene"), tap = () => this.pic === "push" && this.u.since < 0 ? this.nine() : this.show(PICS[(PICS.indexOf(this.pic) + 1) % PICS.length]); el.addEventListener("pointerup", tap); this.away = () => { el.removeEventListener("pointerup", tap); this.u.dispose(); };
    }
    builds() { const u = this.u = fullroom({ wide: isWide(), people: this.pic !== "empty" }); this.room.add(u.obj); u.lights(this.room); u.scene(this.pic); u.update(1 / 30); }
    /** 5.9 from her finger to the moment when all of them look at it */
    nine() { this.after = -1; this.said = []; this.u.on = n => { this.said.push(n); if (n === "rise") { this.show("out"); this.u.gaze("stop", 0); this.after = 0; } }; this.u.starts(); }
    walk(dt) { if (this.after < 0) return; const e = this.after, t = this.after += dt; this.u.stop(1.9 - 0.42 * Math.min(t, 4)); if (e < 2.3 && t >= 2.3) { this.show("window"); this.u.gaze("stop", 0); this.after = t; } if (e < 4.2 && t >= 4.2) this.u.gaze("finger", 1.1); }
    show(n) { this.after = -1; this.pic = n; if (n === "empty" || !this.u.folk) { this.u.dispose(); this.builds(); } else this.u.scene(n); this.cut(n); }
}
