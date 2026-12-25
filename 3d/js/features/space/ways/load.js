// features/space/ways/load.js: 📦 what she plays (play.js: the scenes, their things, the yard) isn't downloaded with the game: it comes when she's on the site. Late or lost, somebody says come back in a minute; nothing waits for it.
import { ctx, hook } from "../../../core/ctx.js";
import { WAIT } from "./ways-lines.js";
import { tell } from "./talk.js";

export const LD = { m: null, coming: null, tries: 0, wait: 3500, get: () => import("./play.js"), then: [] };
/** → play.js, or it throws (the next one asks again) */
export function load() {
    if (LD.m) return Promise.resolve(LD.m); if (LD.coming) return LD.coming; LD.tries++;
    return (LD.coming = LD.get().then(m => { LD.m = m; LD.coming = null; for (const f of LD.then) try { f(m); } catch (e) { console.error("[space] play", e); } return m; }, e => { LD.coming = null; throw e; }));
}
/** For whoever she's talking to: it's here, it's here in a moment, or they say come back. → play.js | null */
export async function soon(who) {
    if (LD.m) return LD.m; let t = 0; const m = await Promise.race([load().catch(() => null), new Promise(r => { t = setTimeout(() => r(null), LD.wait); })]); clearTimeout(t); if (!m) await tell(who, WAIT, "shrug"); return m;
}
let T = 3;
hook("tick", dt => { if (LD.m || (T -= dt) > 0) return; T = LD.tries > 2 ? 30 : 4; if (!ctx.space || !ctx.space.live()) return; const p = ctx.state === "footRun" ? ctx.foot && ctx.foot.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null; if (p && ctx.space.inside(p.x, p.z, 4)) load().catch(() => {}); });
