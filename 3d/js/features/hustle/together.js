// features/hustle — 👯 SIDE JOBS FOR TWO (ci/friends stage 2, step 3: missions together). With friends in 🌍 Free Roam,
// 👯 › Missions lists 🚕 Lulu Cab · 🔥 Hot Delivery · 💰 The Getaway "for two" (ctx.group.invitable — features/friends):
//   • the one who offers it DRIVES — the normal job, in her car;
//   • a friend who opts in NAVIGATES — hops into her passenger seat (openworld's ride-along) and handles the fares;
//   • the pay is the job's normal pay, SPLIT between the crew (the driver keeps her share; each fare / the job's
//     total is shared out the moment it's paid) — never more than the solo job pays (golden rule 5), the job's own
//     caps and limits unchanged. The shares travel in the driver's party state — x.hc = [jobKey, totalEach, crew]
//     (a running total: a lost packet costs nothing, each navigator credits only what's new since it last looked).
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { addCoins } from "../../core/driving.js";
import { holyNow } from "../storefronts/hours.js";
import { offRoad } from "./jobs.js";

// got: job key → what I've been paid of it, over: the jobs I know are done. Kept for the tab: after a reload she goes on riding along, and nothing is paid twice.
const T = { crew: null, key: "", total: 0, clearAt: 0, driver: null, got: new Map(), over: new Set(), endAt: 0, was: "" }, PAID = "luluCrewPaid";
try { for (const [k, n, o] of JSON.parse(sessionStorage.getItem(PAID) || "[]")) { T.got.set(String(k), +n || 0); if (o) T.over.add(String(k)); } } catch (e) { /* nothing kept */ }
function keep() { while (T.got.size > 20) T.got.delete(T.got.keys().next().value); try { sessionStorage.setItem(PAID, JSON.stringify([...T.got].map(([k, n]) => [k, n, T.over.has(k) ? 1 : 0]))); } catch (e) { /* private mode */ } }
const PER_JOB_MAX = 5000;                            // a sanity cap on what one job's shares can add up to
const JOB_DEF = {
    cab: { icon: "🚕", title: "Lulu Cab for two", blurb: "One of you drives, the other rides along. You split every fare." },
    delivery: { icon: "🔥", title: "Hot Delivery for two", blurb: "One of you drives, the other holds the food. You split the pay." },
    getaway: { icon: "💰", title: "The Getaway for two", blurb: "One of you drives, the other keeps watch. You split the money." },
};

/** Is she still in it? A line that blinks is (20 s, as the group itself waits); one who left or went silent isn't: her half was paid to nobody. */
const stillIn = u => { if (u === ctx.party.uid) return true; const p = ctx.party.peer(u), w = performance.now(); return !!p && !(p.left && w - p.leftAt > 20000) && w - p.lastRecv < 60000; };
/** The pay line of a job (cab.js / delivery.js / getaway.js): → what the DRIVER keeps (the full pay when solo). */
export function payCrew(job, pay) {
    const all = job && Array.isArray(job.crew) ? job.crew : null;
    if (!all || all.length < 2 || !(pay > 0) || !(ctx.party && ctx.party.active) || job.crewKey !== T.key) return pay;
    const crew = all.filter(stillIn); if (crew.length < 2) return pay;
    const each = Math.floor(pay / crew.length), mine = pay - each * (crew.length - 1);
    T.total += each;
    ctx.party.setX("hc", [T.key, T.total, crew.filter(u => u !== ctx.party.uid), T.clearAt ? 1 : 0]);
    emit("hustle:share", { id: job.def && job.def.id, pay, mine, each, crew: crew.length });
    return mine;
}

const why = id => {
    const town = offRoad(); if (town) return town;      // (a town switches the highway's jobs off: "Side jobs are off right now." sounded broken)
    if (!ctx.hustle || !ctx.enabled("hustle")) return "Side jobs are off right now.";
    if (ctx.hustle.job) return "Finish the job you're doing first.";
    if (holyNow()) return "Dispatch is closed today. Nobody's sending anybody anywhere.";
    if (ctx.state !== "playing" || (ctx.foot && ctx.foot.active)) return "Get in your car first.";
    if (id === "getaway" && !(ctx.law && ctx.enabled("law"))) return "Getaways are off right now.";
    return "";
};
function start(id, { members, me, by }) {
    if (me === by) {
        const job = ctx.hustle.start(id, { via: "group" });
        if (!job) { H.toast("The job couldn't start. Try again in a moment.", "", { prio: 2 }); return; }
        job.crew = members.slice();
        T.crew = members.slice();
        T.key = job.crewKey = Math.random().toString(36).slice(2, 8);
        T.total = 0; T.clearAt = 0;
        ctx.party.setX("hc", [T.key, 0, members.filter(u => u !== me)]);
        return;
    }
    T.driver = by;
    const P = ctx.party, name = (P && P.players.find(m => m.uid === by) || {}).name || "your friend";
    const r = ctx.openworld && ctx.openworld.ride ? ctx.openworld.ride(by) : "";
    H.toast(r ? `${JOB_DEF[id].icon} You're helping ${name}. ${r}` : `${JOB_DEF[id].icon} You're riding with ${name}. You get half of the pay.`, "pink", { prio: 2 });
}
let reg = false;
function register() {
    if (reg || !ctx.group || !ctx.group.invitable || !ctx.hustle) return reg;
    for (const id of Object.keys(JOB_DEF)) ctx.group.invitable(Object.assign({ id: "hustle." + id, max: 2, canStart: () => why(id), start: o => start(id, o) }, JOB_DEF[id]));
    return (reg = true);
}
if (!register()) on("boot", register);

// the driver's job ended: the crew is told so, and sees the last total for a while more (it was six seconds: a line that was gone for seven lost her half)
on("hustle:end", () => { if (T.crew) { const crew = T.crew.filter(u => u !== ctx.party.uid); T.crew = null; T.clearAt = Date.now() + 45000; ctx.party.setX("hc", [T.key, T.total, crew, 1]); } });
function clear() { T.crew = null; T.driver = null; T.key = ""; T.total = 0; T.clearAt = 0; T.was = ""; T.endAt = 0; }
const jobOf = u => { const q = ctx.party.peer(u), hc = q && q.x && q.x.hc; return Array.isArray(hc) && typeof hc[0] === "string" && Array.isArray(hc[2]) && hc[2].includes(ctx.party.uid) && !T.over.has(hc[0]) ? hc : null; };
// a navigator: credit my share of whatever the driver's running total has added (real time: it's network)
setInterval(() => {
    const P = ctx.party;
    if (!P || !P.active) { if (T.key || T.driver) clear(); return; }
    if (T.clearAt && Date.now() > T.clearAt) { T.clearAt = 0; T.key = ""; P.setX("hc", null); }
    // (her phone loaded the game again in the middle of it: she's still on somebody's crew, and was paid nothing any more)
    if (!T.driver) { T.driver = P.members().find(u => u !== P.uid && jobOf(u)) || null; T.endAt = 0; if (!T.driver) return; }
    const q = P.peer(T.driver), hc = jobOf(T.driver);
    if (hc) {
        T.was = hc[0];
        const had = T.got.get(hc[0]) || 0, tot = Math.min(PER_JOB_MAX, Math.max(0, Math.round(+hc[1] || 0))), add = tot - had;
        if (add > 0) {
            T.got.set(hc[0], tot); keep();
            addCoins(add, "hustle");
            H.toast(`💰 Your share: ${add} coins.`, "gold", { prio: 2 });
            emit("hustle:shareIn", { from: T.driver, add, total: tot });
        }
        if (!hc[3]) T.endAt = 0; else if (!T.endAt) T.endAt = Date.now();
        else if (Date.now() - T.endAt > 2500) { T.over.add(hc[0]); T.got.set(hc[0], T.got.get(hc[0]) || 0); keep(); }      // (the pay of a job can come a moment after its end)
    } else if (T.was && q && q.x) { T.was = ""; T.driver = null; T.endAt = 0; H.toast("The job is over. Nice teamwork!", "", { prio: 1 }); }
}, 500);
// (left, or into another group. Not a line that blinks: that says { connected } only, and took the crew off the driver's job: nobody was paid a share any more)
on("party:status", e => { if (e && e.want !== undefined) { clear(); ctx.party.setX("hc", null); } });
export const togetherDebug = () => ({ why, crew: T.crew, key: T.key, total: T.total, driver: T.driver, got: [...T.got] });
