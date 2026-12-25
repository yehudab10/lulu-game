// features/space/ways: 🎟️ how she gets a seat: the job (job.js); the money, the favor and the crooked ways come next (3d/docs/next/ci-space-c.md). Whoever has a seat goes up through board(): one door to ctx.space.ride.go({ way, role, … }), and one place that hears how it ended.
// Each played scene stands on stage.js; the people who stand about are folk.js; numbers ways-data.js, words ways-lines.js, sums rules.js.
//
// 🔔 Hooks, one event each, all `space:way { id, step, … }` (STEPS):  hired · promoted { rank } · seat { role } a seat is hers · caught { charge } · aboard sneaked in · launch her own · invited { friend, seat }.  Finer steps (each piece of work, the screw, quit, fired, flew, stayed) use the same event.
import { ctx, on, emit } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { paved } from "../../../core/driving.js";
import { X, need, tell } from "./stage.js";
import * as R from "./rules.js";
import { PLACES, OWN } from "./ways-data.js";
import { SEATS } from "./ways-lines.js";
import * as Floor from "./floor.js";
import * as Ground from "./ground.js";
import * as Train from "./training.js";
import * as Job from "./job.js";
import { FK, talk } from "./folk.js";

let S = R.blank(); const MORE = [], PARTS = [Job];
export const STEPS = ["hired", "promoted", "seat", "caught", "aboard", "launch", "invited"];
export const note = (id, step, more) => emit("space:way", Object.assign({ id, step }, more));
/**
 * offers(at: "gate" | "control" | "hangar" | "zev" | "tower" | "yard" | "fence", who?): what the person there has for her [{ id, label, act }] · add(fn(at, who) → offers): one more from another feature (golden rule 13: they ask, she picks) ·
 * rank: 0 none … 5 · ticket: the seat that waits for her { way, role } | null · board(t): up she goes · near: D sets it: () => [{ id, name }], friends who stand by her · seats(): what each of them can have [{ id, name, seat: "beside" | "control" }] · talk(id, at): somebody's hello and what they have
 */
export const api = {
    offers(at, who) {
        const L = []; if (!ctx.space || !ctx.space.live() || X.on) return L; for (const P of PARTS) try { L.push(...(P.offers(at, who) || [])); } catch (e) { console.error("[space] offers", e); }
        if (at === "tower" && S.tk) L.unshift({ id: "up", label: SEATS.up, act: () => board(S.tk) }); for (const f of MORE) try { L.push(...(f(at, who) || [])); } catch (e) { console.error("[space] offers", e); } return L;
    },
    add(fn) { MORE.push(fn); return () => { const i = MORE.indexOf(fn); if (i >= 0) MORE.splice(i, 1); }; },
    get rank() { return Job.rank(); }, get ticket() { return S.tk || null; }, get busy() { return !!X.on || Job.JB.busy || FK.busy; }, near: () => [],
    seats() { const n = S.own ? OWN.seats : 1; return api.near().map((f, i) => Object.assign({ seat: i < n ? "beside" : "control" }, f)); }, board, talk,
};

/** 🚀 One door up, for every way. → the ride's result | null (it didn't leave, or she stayed) */
export async function board(t) {
    const sp = ctx.space; if (!t || !sp.live()) return null; if (sp.clock.rest()) { await tell("tzenner", SEATS.rest, "no"); return null; } const mates = api.seats(); let out = null; for (const m of mates) note(t.way, "invited", { friend: m.id, seat: m.seat });
    try { out = await sp.ride.go({ way: t.way, role: t.role, suit: t.suit, job: t.job || null, with: mates.filter(m => m.seat === "beside").map(m => m.id), quick: S.flown.length + S.seats + S.launches > 1 }); } catch (e) { console.error("[space] ride", e); }
    if (!out) { note(t.way, "stayed"); return null; } if (out.how === "home") { if (S.tk && S.tk.way === t.way) S.tk = null; S.last = t.way; } saveSoon(); note(t.way, out.how === "home" ? "flew" : "back"); return out;
}

export function init(drawer) { S = Object.assign(drawer, R.clean(drawer)); if (!S.tk || typeof S.tk !== "object" || typeof S.tk.way !== "string") S.tk = null; Job.JB.seat = board; Job.register(S); FK.offers = (at, who) => api.offers(at, who); }
on("boot", () => { if (ctx.space && ctx.space.live()) setTimeout(() => need("npcWoman", "npcMan"), 9000); });

/** Every played scene by name (the pictures and the tests run them one by one). */
export const SCENES = { sweep: Floor.sweep, pane: Floor.pane, cow: Floor.cow, hoses: Ground.hoses, check: Ground.check, count: Ground.count, spin: Train.spin, soup: Train.soup, wall: Train.wall, suit: Train.suit, screw: () => Floor.sweep({ screw: true }) };
export const debug = {
    X, SCENES, PLACES, R, Job, FK, get S() { return S; }, run: (id, arg) => { X.mute = true; return need("npcWoman", "npcMan").then(() => SCENES[id](arg || {})).finally(() => { X.mute = false; }); },
    reset() { for (const k in S) delete S[k]; Object.assign(S, R.blank()); S.tk = null; },
    /** She stands on the site, on foot (tests, pictures; the ground is hers there, as the site itself makes it). */
    stand(x = 0, z = 60) { if (!debug.ground) { debug.ground = true; const P = {}; paved.push((s, d) => { if (d > -9) return 0; ctx.world.highway.point(s, d, P); return ctx.space.inside(P.x, P.z) ? 1 : 0; }); } const f = ctx.space.frame(10305), p = f.w(x, 0, z); if (ctx.state !== "footRun") ctx.foot.start("parked", { noIntro: true, at: { x: p.x, z: p.z } }); const F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.set(p.x, 0.02, p.z); return true; },
};
