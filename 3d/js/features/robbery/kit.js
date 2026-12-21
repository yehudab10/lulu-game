// features/robbery/kit.js — the few street helpers the L5 jobs share (her line, a wait on the game's clock, the street's
// dialog, the two-shot onto a thing).
import { ctx } from "../../core/ctx.js";
import { RB } from "./index.js";

/** Her line during a job of hers (`own`: her deed — past the bubble ration, foot/bubbles.js). */
export const herSay = (t, dur = 2.4) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, dur, { own: true }); } catch (e) { /* */ } };
/** Someone else's line about what SHE just did (`own`: past the bubble ration — foot/bubbles.js). */
export const objSay = (obj, t, dur = 2.6) => { try { if (obj && ctx.foot && ctx.foot.say) ctx.foot.say(obj, t, dur, { own: true }); } catch (e) { /* */ } };
export const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));
/** The street's menu (core/dialog's choose). RB.force.menu answers it in tests. */
export async function choose(title, options) {
    if (RB.force.menu != null) { const i = RB.force.menu; return Array.isArray(i) ? (i.length ? i.shift() : options.length - 1) : i; }
    try { const D = await import("../../core/dialog.js"); return await D.choose(title, "", options); } catch (e) { return options.length - 1; }
}
/** The two-shot: her and a thing / a person at { x, z } (core/talkcam). */
export const beat = (x, z, hh = 1.4, sec = 3) => { try { if (ctx.talkcam && ctx.talkcam.beat) ctx.talkcam.beat({ spot: true, x, z, hh }, sec); } catch (e) { /* */ } };
/** She faces a point — and the camera comes round behind her (the job in view, foot's F.camYaw: the same yaw as F.h). */
export const faceTo = (x, z) => { try { const F = ctx.foot.debug && ctx.foot.debug.F; if (F && ctx.foot.pos) { F.h = Math.atan2(x - ctx.foot.pos.x, z - ctx.foot.pos.z); F.camYaw = F.h; if (ctx.foot.obj) ctx.foot.obj.rotation.y = F.h; } } catch (e) { /* */ } };
/** Tests' pictures: hold a finished job open a moment (RB.force.linger s) — her last line up, no other ✋ over it. */
export const linger = () => (RB.force.linger ? wait(RB.force.linger) : null);
