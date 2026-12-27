// features/space/orbit: 🌍 the ride: up the tower, the straps, the climb, the black sky, Earth, floating, the station, the walk, and home under three tablecloths. (ride.js · outside.js · cabin.js …)
/** pace: () => the second it leaves on the shared clock | "wait" (friends on one rocket: the count stands still, 20 s at most) | nothing
 *  to: "moon" = the longer flight (../moon; only while its switch is on, else the ordinary one)
 *  go({ way, role: "crew" | "guest" | "stow" | "owner" | "friend", with: [friends], suit, job: id | null, quick, pace }) → Promise<result | null> (null = it didn't leave);
 *  result = { how: "home" | "abort", secs, saw: [ids], job: { id, grade 0..1 } | null, walk, vayter, souvenir, landed: { off (m from the middle), who } } · busy: she is on it · phase · warm(): make ready what the ride needs, in slices */
import { ctx, emit, hook } from "../../../core/ctx.js";
import { RD } from "./ride.js";
import { L } from "./orbit-data.js";
import { tell } from "../ways/talk.js";

let S = null, M = null, coming = null, asked = false, T = 2;
/** The ride's own code, fetched once she is on the site (or at the latest when she goes) → { start, finish, couch, clear, phases } */
const LATE = { get: () => import("./all.js"), wait: 3, told: 0, forget() { M = coming = null; } };
const load = () => (M ? Promise.resolve(M) : coming || (coming = LATE.get().then(m => { M = m; coming = null; M.setClear(M.clear); return m; }, e => { coming = null; throw e; })));
hook("tick", dt => { if (M || coming || (T -= dt) > 0) return; T = 3; if (ctx.space && ctx.space.live() && ctx.space.site.built()) load().catch(() => { T = 20; }); });
const can = () => !RD.on && ctx.space.live() && ctx.state === "footRun" && ctx.space.site.built();
export const api = {
    get on() { return !!RD.on; }, get busy() { return !!RD.on || asked; }, get phase() { return RD.on ? RD.on.phase : ""; }, get last() { return RD.last; },
    async go(o = {}) {
        if (asked || !can()) return null; asked = true;
        // (slow or lost: she is told, and presses again later; the lift never just does nothing)
        try { let t = 0; const ok = M || await Promise.race([load().catch(e => { console.warn("[space ride] not here yet", e); return null; }), new Promise(q => { t = setTimeout(() => q(null), LATE.wait * 1000); })]); clearTimeout(t); if (!ok) { LATE.told++; if (can()) await tell("tzenner", L.tz.late); return null; } 
            if (o.to) { const far = o.to === "moon" && ctx.space.moon.live() ? await ctx.space.moon.load().catch(e => { console.warn("[space ride] the moon isn't here yet", e); return null; }) : null; if (!far) { if (o.to === "moon" && ctx.space.moon.live()) { LATE.told++; if (can()) await tell("tzenner", L.tz.late); return null; } o = Object.assign({}, o, { to: undefined }); } }
        } finally { asked = false; } if (!can()) return null;
        return new Promise(res => { const ok = M.start(o, r => {
            if (r && S) { S.flights = (S.flights || 0) + (r.how === "home" ? 1 : 0); ctx.space.S.flights = (ctx.space.S.flights || 0) + (r.how === "home" ? 1 : 0); ctx.space.S.last = Date.now(); }
            if (r) emit("space:home", { way: o.way, role: o.role, how: r.how, saw: r.saw, grade: r.job ? r.job.grade : null, secs: r.secs, walk: r.walk, vayter: r.vayter, landed: r.landed, to: o.to }); res(r); }); if (!ok) res(null); });
    },
    /** Before the engines wake: put a figure (spawnPerson) into the other couch. → Promise<{ say(text, secs), look(y), out() } | null>; when the ride ends the figure is back where it was, in its own clothes */
    couch: person => (M ? M.couch(RD.on, person) : Promise.resolve(null)),
    /** Fetch the ride's code. (Its rooms make themselves, a piece a frame, while she is in the lift and the straps.) */
    warm: () => load().then(() => true, () => false),
    abort() { if (RD.on) M.finish(RD.on, "abort"); },
};
export function init(s) { S = s; }
export const debug = { RD, load, LATE, get M() { return M; }, finish: (...a) => M && M.finish(...a), clear: () => { if (M) M.clear(); } };
