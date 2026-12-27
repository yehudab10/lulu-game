// features/space/moon/live.js: 📺 the town watches: the little that is there from the start. Is she in Times Square-ish, and is there anything to see? Then live-show.js comes (and brings the rest); when she has left, all of it goes.
import { ctx, hook, on } from "../../../core/ctx.js";
export const LIVE = { wired: false, V: null, err: null, listen: undefined };
/** api = the moon's (live(), S). index.js › init calls it once. */
export function wire(api) {
    if (LIVE.wired) return; LIVE.wired = true; let t = 0, out = 0, coming = false, tries = 0; const drop = () => { if (LIVE.V) LIVE.V.dispose(); LIVE.V = null; out = 0; }, online = () => !!(ctx.mp && ctx.mp.online && ctx.worldClock && ctx.worldClock.flags && ctx.worldClock.flags.place);
    const ears = () => (LIVE.listen !== undefined ? Promise.resolve(LIVE.listen) : online() ? import("./shared-net.js").then(m => m.listen, () => null) : Promise.resolve(null)), say = e => { tries++; LIVE.err = String((e && e.stack) || e); console.error("[moon live]", e); };
    on("timessq:gone", drop); on("timessq:built", () => { tries = 0; });
    hook("hud", dt => {
        dt = dt || 1 / 60; const V = LIVE.V, q = ctx.timessq; if (V && (!q || !api.live())) return drop();
        if (V) { const stay = q.in(12); V.tick(dt, stay); if (stay) out = 0; else if ((out += dt) > 8 || (out > 1 && V.idle)) return drop(); }
        if ((t -= dt) > 0) return; t = 0.5; if (coming || tries > 2 || !q || !api.live() || !q.in()) return;
        if (V) { if (!V.heard && online()) { coming = true; ears().then(l => { coming = false; if (l && LIVE.V === V) V.hear(l); else tries++; }).catch(say); } return; }
        if (!(online() || LIVE.listen || (api.S.tape && api.S.tape.c && !api.S.tape.seen))) return; coming = true;
        Promise.all([import("./live-show.js"), ears()]).then(([m, listen]) => { coming = false; if (!LIVE.V && q.in(12) && api.live()) LIVE.V = m.open({ S: api.S, listen }); }).catch(e => { coming = false; say(e); });
    });
}
