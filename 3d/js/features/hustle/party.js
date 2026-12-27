// features/hustle — SIDE JOBS IN A 🎉 PARTY (Road Trip + 🌍 Free Roam, on the highway).
//
// Jobs are personal: my cab fare rides in MY car, my cholent delivery is MY problem, the pay
// is mine. But the ☎️ payphones + 📋 HELP WANTED boards on the shoulder are part of the world,
// so they come from the party's seeded road plan (ctx.party.road, shared with roadevents +
// cameos): every friend drives past the same ringing payphone at the same s. Whoever drives
// into its glow takes the job — on THEIR screen; a friend still sees it ringing on theirs
// (each screen has its own copy, nothing to arbitrate). If I'm already on a job, it isn't
// built for me (a busy phone line). My own 📱 still rings at random — nobody else hears it —
// and the 💼 Jobs app works as usual. Friends see "🚕 on a cab job" over my car while I work
// (ctx.party.presence, when it's there).
import { ctx, hook, on } from "../../core/ctx.js";
import { J } from "./jobs.js";
import { M, spawnMarker, partyRoad, lawOn } from "./markers.js";
import { JOBS } from "./data.js";
import { way } from "./util.js";
import { holyNow } from "../storefronts/hours.js";

const CH = 200;
const P = { done: new Set(), log: [] };
const full = A => !!A && (A.k === "trip" || A.k === "roam");
on("boot", () => {
    if (!ctx.party || !ctx.party.road) return;
    ctx.party.road.claim("hustle", { payphone: A => (full(A) ? 0.55 : 0), board: A => (full(A) ? 0.45 : 0) });
});
on("run:start", () => { P.done.clear(); P.log.length = 0; });

/** The job a planned marker offers (the same for everyone). */
export function jobFor(sl, PL = planNow() || ctx.party) {
    if (sl.kind === "board") return "delivery";
    return lawOn() && PL.h01("hustleJob", PL.chunk ? PL.chunk(sl.k) : sl.k) < 0.3 ? "getaway" : "cab";
}
// 🛣️ online on the shared highway the WORLD's plan places the payphones + job boards (ci/sharedhighway): the same ones at the
// same lap metres for everyone; the job you take from one is yours
const planNow = () => (ctx.party && ctx.party.planNow ? ctx.party.planNow() : null);
/** Online: the world's plan places the markers (markers.js leaves only the phone's random ring). */
export const worldMarkers = () => { const PL = planNow(); return !!(PL && PL.world); };
const worldRoad = () => ctx.G.mode === "cruise" && !(ctx.town && ctx.town.active) && !(ctx.G && ctx.G.roadeventsOff);

hook("update", (dt, _P, controlsOn) => {
    const PL = planNow();
    if (!PL || !controlsOn || ctx.state !== "playing" || !ctx.enabled("hustle")) return;
    const roadOk = PL.world ? worldRoad : partyRoad;
    const car = ctx.car;
    if (way() < 0) return;                                  // (the plan's phones stand on the up-the-lap side)
    for (let k = Math.floor((car.s - 40) / CH); k <= Math.floor((car.s + 1000) / CH); k++) {
        const sl = PL.road.slot(k);
        if (!sl || sl.id !== "hustle" || P.done.has(sl.key)) continue;
        if (car.s < sl.s - 950) continue;                       // (built ~950 m out: before its chunk, like solo's unbuilt spot)
        P.done.add(sl.key);
        const id = jobFor(sl, PL);
        P.log.push({ key: sl.key, job: id, s: Math.round(sl.s * 10) / 10, built: false });
        if (holyNow() || sl.s - car.s < 300 || J.job || J.pending || M.marker || !roadOk() || (PL.world && ctx.engaged())) continue;   // busy / too late: not for me
        P.log[P.log.length - 1].built = true;
        spawnMarker(id, { s: sl.s }).catch(e => console.error("[hustle] party marker", e));
    }
}, 2);

// friends see what I'm up to (the other party work's ctx.party.presence — optional)
on("hustle:start", ({ id }) => {
    if (!(ctx.party && ctx.party.active) || !ctx.party.presence) return;
    const d = JOBS[id] || {};
    ctx.party.presence({ mode: "job", label: `on a ${d.name || "side job"}`, icon: d.emoji || "💼" }, { sticky: true });   // (until the job ends)
});
on("hustle:end", () => { if (ctx.party && ctx.party.active && ctx.party.presence) ctx.party.presence(null); });

export const partyDebug = { log: P.log, done: P.done, jobFor };
