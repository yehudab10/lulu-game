// features/athome/full.js — a trial page for THE FULL ROOM (fullroom.js), gray: storymode.html?storymode=1&athome=fullroom · &pic=supper | push | out | window | empty; &pic=found: 5.8 as it's played (foundyours.js; &lamp=0: without the good lamp; a tap on somebody at the table: they explain it). A tap: the next picture; in "push" the tap is her finger, and what comes then runs by itself (nine()). Turning the phone: the room is laid anew for that format (they sit and stand elsewhere).
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { fullroom } from "./fullroom.js";
import { found, plays, ears, needFound } from "./foundyours.js";
import { bigBoard } from "./board.js";
import { Scene } from "./walkin.js";
import * as talk from "../fivemin/talk.js";
import { isWide } from "./still.js";
export const open = async (o = {}) => { await needFound(); return new Full(o); };
const PICS = ["supper", "push", "out", "window", "empty"];
class Full extends Scene {
    constructor(o) {
        super(o); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; this.plays = o.pic === "found"; this.pic = PICS.includes(o.pic) ? o.pic : "supper"; this.after = -1; this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }); const see = n => () => { const c = this.u.cams[n]; return [...c.at, ...c.to, c.fov]; }; for (const n of [...PICS, "alone", "come", "hers", "gus", "beam"]) this.SHOTS[n] = { up: see(n), wide: see(n) };
        this.builds(); this.use(this.room, null); this.cut(this.pic); this.every = dt => { if (isWide() !== this.u.wide && this.F5) { this.turned(); } else if (isWide() !== this.u.wide) { this.B.dispose(); this.u.dispose(); this.builds(); this.cut(this.pic); } this.walk(dt); { const p = this.u.who.lulu && this.u.who.lulu.p.pushed || 0; if (p !== this.was5) { this.was5 = p; this.B.flag(this.x0 + 0.16 * p, !p); } this.B.update(dt); } if (this.F5) this.F5.update(dt); if (this.ears) this.ears.update(dt); this.u.update(dt); }; const el = document.getElementById("scene"), tap = e => this.plays ? this.asks5 && this.touched(e) : this.pic === "push" && this.u.since < 0 ? this.nine() : this.show(PICS[(PICS.indexOf(this.pic) + 1) % PICS.length]); el.addEventListener("pointerup", tap); this.away = () => { el.removeEventListener("pointerup", tap); if (this.ears) this.ears.stop(); if (this.F5) this.F5.dispose(); this.B.dispose(); this.u.dispose(); }; if (this.plays) this.go(async () => { this.F5 = found(this.u); this.ears = ears(this); await plays(this, { lamp: o.lamp !== "0", hears: w => { this.heard = [...(this.heard || []), w]; this.ears.on(w); } }); this.over5 = true; this.plays = false; this.show("supper"); });
    }
    builds() { const u = this.u = fullroom({ wide: isWide(), people: this.pic !== "empty" }); this.room.add(u.obj); u.lights(this.room); const B = this.B = bigBoard({ wide: u.wide, low: gfx.tier === "low" }), l = u.L.window.lulu; u.board.add(B.obj); u.dummies(false); u.view.children.forEach(o => { o.visible = true; }); this.x0 = l.tip[0]; B.flag(this.x0, true); u.scene(this.pic); u.update(1 / 30); }
    /** 5.9 from her finger to the moment when all of them look at it */
    nine() { this.after = -1; this.said = []; this.u.on = n => { this.said.push(n); if (n === "rise") { this.show("out"); this.u.gaze("stop", 0); this.after = 0; } }; this.u.starts(); }
    walk(dt) { if (this.after < 0) return; const e = this.after, t = this.after += dt; this.u.stop(1.9 - 0.42 * Math.min(t, 4)); if (e < 2.3 && t >= 2.3) { this.show("window"); this.u.gaze("stop", 0); this.after = t; } if (e < 4.2 && t >= 4.2) this.u.gaze("finger", 1.1); }
    // ── 5.8 ──
    shows(n) { this.pic = n; this.u.scene(n); this.cut(n); if (n !== "come" && n !== "alone") this.u.door(0).lamp(1); }
    /** somebody turns the phone round in the middle of it: the same picture, laid out for that format (whoever was on their way has arrived) */
    turned() { const D = this.F5.D, t = this.F5.t, on = this.F5.on, p = this.pic; this.F5.dispose(); this.B.dispose(); this.u.dispose(); this.pic = "supper"; this.builds(); this.pic = p; this.F5 = found(this.u); for (const k of ["give", "pat", "butter", "reach", "has", "sees", "still", "face", "hot", "red"]) this.F5.D[k] = D[k]; if (p === "come") { this.F5.waits(); if (t >= 0) { this.F5.comes(); for (let i = 0; i < t * 15; i++) { this.F5.update(1 / 15); this.u.update(1 / 15); } } } this.F5.on = on; if (p !== "come") this.shows(p); else this.cut(p); this.u.says(talk.speaking() || (p === "supper" ? undefined : null)); if (p === "beam") this.u.gaze(this.set.camera.position.clone().set(...this.u.cams.beam.at), 0); }
    touched(e) { const u = this.u, v = this.set.camera.position.clone(), x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2, r = innerWidth / innerHeight; let best = null, d = 0.16; for (const n in u.who) { const w = u.who[n]; if (n === "lulu" || !w.obj.visible) continue; w.p.B.head.getWorldPosition(v).project(this.set.camera); const q = Math.min(Math.hypot((v.x - x) * r, v.y - y), Math.hypot((v.x - x) * r, v.y - 0.12 - y)); if (q < d) { d = q; best = n; } } if (best) this.told = this.F5.tells(best); }
    show(n) { this.after = -1; this.pic = n; if (n === "empty" || !this.u.folk) { this.B.dispose(); this.u.dispose(); this.builds(); } else this.u.scene(n); this.cut(n); }
}
