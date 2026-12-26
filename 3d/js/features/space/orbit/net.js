// features/space/orbit/net.js: 🕸️ the net under the ride. Every part of it has a longest time it can sensibly take; past that, or when something in it breaks, the ride moves itself on to the next safe part: before the engines, off
// the tower; from the house up there or from outside, her own seat; from the seat or the climb, the fall; from the fall, the grass. Whatever happens she ends on her feet, in her own clothes, with her song back.
import { ctx } from "../../../core/ctx.js";
import * as Hum from "../after/sound.js";
import { SHOT, clamp, door, finish, press, setNet, tall, SEATED } from "./trip.js";
import { back, homeNow } from "./home.js";
import * as A from "../../../audio.js";

/** Seconds. (window, room, sit and walk are as long as she likes; there the way home is always open. Where she has a button to press, it's how long till somebody presses it for her.) */
export const MOST = { lift: 90, arm: 40, enter: 40, straps: 900, count: 75, climb: 150, hush: 120, drift: 30, dock: 60, through: 40, scope: 400, ima: 120, gloves: 240, lock: 60, reel: 60, comein: 40, leave: 40, belt: 120, flip: 120, burn: 60, fall: 120, touch: 25, field: 70 };
const GROUND = ["lift", "arm", "enter", "straps", "count"], SEAT = ["climb", "belt", "flip", "burn"], DOWN = ["fall", "touch", "field"];
/** Every step: has this part gone on too long? */
export function watch(r, dt) { if (r.netP !== r.phase) { r.netP = r.phase; r.netT = 0; } else r.netT += dt; if (r.fault) { const e = r.fault; r.fault = null; rescue(r, e); } else if (r.netT > (MOST[r.phase] || 1e9)) rescue(r, "too long"); return r.phase; }
/** On to the next safe part. Never the same one twice: seat, fall, grass. */
export function rescue(r, why) {
    const p = r.phase; if (r.over) return; const to = GROUND.includes(p) ? 9 : Math.max((r.netL || 0) + 1, DOWN.includes(p) ? 3 : SEAT.includes(p) ? 2 : 1), n = to === 9 ? "off" : ["", "belt", "fall", "home"][Math.min(3, to)]; r.netL = to; (r.nets = r.nets || []).push([p, n, String(why && why.message || why)]); console.warn(`[space ride] net: ${p} → ${n}`, why);
    try {
        if (n === "off") return finish(r, "abort", "net"); if (n === "home") { r.landed = { off: r.off || 0, who: null }; return finish(r, "home", "net"); }
        r.talk = []; r.talkT = 0; press(r, ""); door(r, ""); document.body.classList.remove("sp-steer", "sp-bare", "sp-soft", "sp-look"); r.act.add = {}; r.hushT = 0; Hum.music(false); if (Hum.silent()) Hum.hear(); A.holdAll(false); if (r.sc) r.sc.mesh.visible = false; r.leave = false; r.lean = null; r.rate = 1; r.vac = 0; r.at = null; r.open = false; r.seated = r.inside = r.strapped = true; r.cityT = 0;
        const c = r.cab.group, q = r.her.obj; if (r.suit) r.suit.out(false); if (r.stn) r.stn.g.visible = false; if (r.V) r.V.p.obj.visible = false; r.away = null; r.slide = null; c.visible = true; r.cab.swing(0); c.add(q); q.position.set(...SEATED); q.rotation.set(0, Math.PI, 0, "YXZ"); q.visible = true; if (r.gear) r.gear.line.visible = false;
        if (n === "belt" && ctx.view && r.out) { r.re = null; r.out.room.rotation.x = -r.pr.pitch; r.roll = 0; r.lens.in(c); r.lens.shot(...SHOT.glass(tall()), 1, true); homeNow(r); return; }
        r.netL = 2; r.re = Object.assign(r.re || {}, { flame: 0, shake: 0, air: 0 }); r.roll = 0; r.floaty = 0; r.cab.shut.fill(1); r.cab.free.fill(0); if (r.S.ship) r.S.ship.capsule.visible = true; r.ship.visible = true; r.lens.in(c); r.lens.shot(...SHOT.glass(tall()), 1, true); back(r); r.phase = "fall"; r.t = 0; r.netP = null; void clamp;
    } catch (e) { console.warn("[space ride] net", e); r.landed = { off: r.off || 0, who: null }; finish(r, "home", "net"); }
}
setNet(watch, rescue);
