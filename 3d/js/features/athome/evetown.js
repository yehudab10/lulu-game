// features/athome/evetown.js — THE TOWN THAT EVENING (season 2, chapter 2: 2.4, 2.5, 2.7): Midwood in blue light, Ocean Parkway without one parked car, nobody about and nothing driving. Only one at a time; free() puts everything back.
import { ctx, hook } from "../../core/ctx.js";
import { hideTagged } from "../town/kit.js";
import { wx, wz, wH } from "../town/plan.js";
/** How much brighter than the town's own at that hour */
export const EVE = { hemi: 1.75, sun: 1.35 };
let on = null; const D = () => ctx.town.debug;
export class Evening {
    constructor(W, o = {}) {
        const a = ctx.atmos.debug; a.time(o.time ?? 0.531); a.weather("clear", 1); a.settle(); W.night = true; const home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
        const T = this.town = D().S.T; if (ctx.traffic) { ctx.traffic.config.enabled = false; ctx.traffic.clear(); } T.coinMesh.visible = false; for (const c of T.coins) c.taken = true; if (ctx.foot) ctx.foot.stay = true; ctx.atmos.headlights(0); ctx.car.showDriver(false);
        this.gone = []; for (const pc of T.pcars || []) if (!pc.gone && !pc.live && pc.x < -222) { pc.gone = true; hideTagged(pc.tag, true); for (const c of pc.cols) c.off = true; this.gone.push(pc); } this.bright = o.bright || EVE; on = this;
    }
    /** (the town looks after what's near her car: it goes along, unseen) p: { x, z, h }, the town's own meters */
    car(p) { const c = ctx.car; c.place(wx(p.x, p.z), wz(p.x, p.z), wH(p.h || 0)); c.vx = c.vz = c.vF = 0; c.obj.visible = false; if (c.model) c.model.visible = false; }          // (no model: no shadow under it either, core/gfx.js)
    /** once a frame: nobody else is out */
    quiet() { const L = D().LIFE; if (L) { for (const b of L.bikes || []) b.obj.visible = false; for (const p of L.people || []) p.p.obj.visible = false; } if (ctx.traffic && ctx.traffic.cars.length) ctx.traffic.clear(); }
    free() { if (on === this) on = null; for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const c of pc.cols) c.off = false; } this.gone = []; if (ctx.foot) ctx.foot.stay = false; this.town.coinMesh.visible = true; ctx.car.obj.visible = true; if (ctx.car.model) ctx.car.model.visible = true; ctx.car.showDriver(true); }
}
/** A blue evening one can see in, and no moon in front of her nose (after the sky has had its say, atmos: 60) */
hook("prerender", () => { if (!on || ctx.state !== "playing") return; const L = ctx.lights, u = on.moon || (on.moon = moon()); L.hemi.intensity *= on.bright.hemi; L.sun.intensity *= on.bright.sun; u.value = 0; }, 70);
function moon() { let u = null; ctx.scene.traverse(o => { const q = o.material && o.material.uniforms; if (q && q.uMoon) u = q.uMoon; }); return u || { value: 0 }; }
