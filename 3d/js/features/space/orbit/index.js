// features/space/orbit: 🌍 the ride: up the tower, the straps, the climb, the black sky, Earth, floating, the station, the walk, and home under three tablecloths. (ride.js · outside.js · cabin.js …)
/** pace: () => the second it leaves on the shared clock | "wait" (friends on one rocket: the count stands still, 20 s at most) | nothing
 *  go({ way, role: "crew" | "guest" | "stow" | "owner" | "friend", with: [friends], suit, job: id | null, quick, pace }) → Promise<result | null> (null = it didn't leave);
 *  result = { how: "home" | "abort", secs, saw: [ids], job: { id, grade 0..1 } | null, walk, vayter, souvenir, landed: { off (m from the middle), who } } · busy: she is on it · phase · warm(): make ready what the ride needs, in slices */
import { ctx, emit } from "../../../core/ctx.js";
import { RD, start, finish, couch, setClear } from "./ride.js";
import { clear } from "./home.js";
import "./aboard.js";
import "./net.js";

let S = null;
export const api = {
    get on() { return !!RD.on; }, get busy() { return !!RD.on; }, get phase() { return RD.on ? RD.on.phase : ""; }, get last() { return RD.last; },
    go(o = {}) {
        return new Promise(res => {
            if (RD.on || !ctx.space.live() || ctx.state !== "footRun" || !ctx.space.site.built()) return res(null);
            const ok = start(o, (r, why) => { if (r && S) { S.flights = (S.flights || 0) + (r.how === "home" ? 1 : 0); ctx.space.S.flights = (ctx.space.S.flights || 0) + (r.how === "home" ? 1 : 0); ctx.space.S.last = Date.now(); } if (r) emit("space:home", { way: o.way, role: o.role, how: r.how, saw: r.saw, grade: r.job ? r.job.grade : null, secs: r.secs, walk: r.walk, vayter: r.vayter, landed: r.landed }); void why; res(r); }); if (!ok) res(null);
        });
    },
    /** Before the engines wake: put a figure (spawnPerson) into the other couch. → Promise<{ say(text, secs), look(y), out() } | null>; when the ride ends the figure is back where it was, in its own clothes */
    couch: person => couch(RD.on, person),
    warm() {},   // (nothing to do before: the ride makes itself ready, a piece a frame, while she is in the lift and the straps)
    abort() { if (RD.on) finish(RD.on, "abort"); },
};
export function init(s) { S = s; setClear(clear); }
export const debug = { RD, finish, clear };
