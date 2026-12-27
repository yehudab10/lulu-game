// features/space/ways: 🎟️ how she gets a seat: the job (job.js); the money, the favor and the crooked ways come next (3d/docs/next/ci-space-c.md). Whoever has a seat goes up through board(): one door to ctx.space.ride.go({ way, role, … }), and one place that hears how it ended.
// At the start of the game: this file, the careers row (job.js), who is who (talk.js), numbers ways-data.js, words ways-lines.js, sums rules.js. When she's on the site: play.js (load.js) with the scenes on stage.js, the shift, the yard, who stands about.
//
// 🔔 Hooks, one event each, all `space:way { id, step, … }` (STEPS):  hired · promoted { rank } · seat { role } a seat is hers · caught { charge } · aboard sneaked in · launch her own · invited { friend, seat }.  Finer steps (each piece of work, the screw, quit, fired, flew, stayed) use the same event.
import { ctx, on, emit } from "../../../core/ctx.js";
import { lapS } from "../../../world.js";
import { frame, inside } from "../place.js";
import { SITE } from "../data.js";
import { saveSoon } from "../../../core/save.js";
import { X, need, tell, ask } from "./talk.js";
import { LD, load, soon } from "./load.js";
import * as Rich from "./rich.js";
import * as Power from "./power.js";
import * as Crook from "./crook.js";
import * as R from "./rules.js";
import { PLACES, OWN } from "./ways-data.js";
import { SEATS, RICH } from "./ways-lines.js";
import * as Job from "./job.js";

let S = R.blank(); const MORE = [], PARTS = [Job, Rich, Power, Crook];
export const STEPS = ["hired", "promoted", "seat", "caught", "aboard", "launch", "invited"];
export const note = (id, step, more) => emit("space:way", Object.assign({ id, step }, more));
/**
 * offers(at: "gate" | "control" | "hangar" | "zev" | "tower" | "yard" | "fence", who?): what the person there has for her [{ id, label, act }] · add(fn(at, who) → offers): one more from another feature (golden rule 13: they ask, she picks) ·
 * rank: 0 none … 5 · ticket: the seat that waits for her { way, role } | null (her own rocket and a captain's flight count: she may ask a friend along) · board(t): up she goes · near: D sets it: () => [{ id, name }], friends who stand by her · seats(): what each of them can have [{ id, name, seat: "beside" | "control" }] · talk(id, at): somebody's hello and what they have
 */
export const api = {
    offers(at, who) {
        const L = []; if (!ctx.space || !ctx.space.live() || X.on) return L; for (const P of PARTS) try { L.push(...(P.offers(at, who) || [])); } catch (e) { console.error("[space] offers", e); }
        if ((at === "tower" || at === "control") && S.tk) L.unshift({ id: "up", label: SEATS.up, act: () => board(S.tk) }); for (const f of MORE) try { L.push(...(f(at, who) || [])); } catch (e) { console.error("[space] offers", e); } return L;
    },
    add(fn) { MORE.push(fn); return () => { const i = MORE.indexOf(fn); if (i >= 0) MORE.splice(i, 1); }; },
    get rank() { return Job.rank(); }, get ticket() { return S.tk || (Rich.hull() ? { way: "own", role: "owner" } : Job.rank() >= 5 ? { way: "job", role: "crew" } : null); }, get busy() { return !!X.on || Job.JB.busy || !!(LD.m && LD.m.FK.busy); }, near: () => [],
    seats() { const n = OWN.seats; return api.near().map((f, i) => Object.assign({ seat: i < n ? "beside" : "control" }, f)); }, board, hull: Rich.hull, minds: Power.minds, sore: Power.sore,
    async talk(id, at) { const m = await soon(id); if (m) return m.talk(id, at); },
};

/** 🚀 One door up, for every way. → the ride's result | null (it didn't leave, or she stayed) */
export async function board(t) {
    const sp = ctx.space; if (!t || !sp.live()) return null; if (sp.clock.rest()) { await tell("tzenner", SEATS.rest, "no"); return null; } const mates = api.seats(); let out = null;
    // (her rocket, her say: the couch beside her is one friend's, the others get the chairs and the headphones)
    if (t.way === "own" && mates.length > 1) { const j = await ask("zev", RICH.couch, mates.map(m => m.name).concat(RICH.alone)); if (j < 0) return null; mates.forEach((m, i) => { m.seat = i === j ? "beside" : "control"; }); }
    for (const m of mates) note(t.way, "invited", { friend: m.id, seat: m.seat });
    try { out = await sp.ride.go({ way: t.way, role: t.role, suit: t.suit, trick: t.trick, job: t.job || null, to: t.to, with: mates.filter(m => m.seat === "beside").map(m => m.id), quick: S.flown.length + S.seats + S.launches > 1 }); } catch (e) { console.error("[space] ride", e); }
    if (!out) { note(t.way, "stayed"); return null; } if (out.how === "home") { if (S.tk && S.tk.way === t.way) S.tk = null; S.last = t.way; S.up++; } saveSoon(); note(t.way, out.how === "home" ? "flew" : "back"); return out;
}

// 🔖 a refresh on the way up, or with a seat in her pocket at the site: ▶ PLAY puts her down by the tower, where the seat waits (features/pickup)
const upNow = () => { const sp = ctx.space; return !!(sp && sp.live() && ((sp.ride && sp.ride.on) || (S.tk && ctx.state === "footRun" && inside(ctx.foot.pos.x, ctx.foot.pos.z)))); };
on("boot", () => { if (ctx.pickup) ctx.pickup.about("space", { now: upNow, line: () => (S.tk ? SEATS.kept : SEATS.keptOn), at: () => { const f = frame(SITE.lap), t = PLACES.tower, x = t.x + 2, z = t.z + 14, p = f.w(x, 0, z), n = ctx.world.highway.nearest(p.x, p.z, SITE.lap, {}); return { ls: lapS(n.s), d: n.d, h: f.h + Math.atan2(SITE.pad.x - x, SITE.pad.z - z) - n.h, car: 0 }; } }); });

export function init(drawer) { S = Object.assign(drawer, R.clean(drawer)); if (!S.tk || typeof S.tk !== "object" || typeof S.tk.way !== "string") S.tk = null; Job.JB.seat = board; Job.register(S); Object.assign(Rich.RB, { S, board, note }); Object.assign(Power.PW, { S, board, note }); Object.assign(Crook.CK, { S, board, note }); LD.then.push(m => { m.FK.offers = (at, who) => api.offers(at, who); m.FK.sore = id => Power.sore(id) || Crook.knows(id); m.FK.working = () => Job.JB.busy || Crook.CK.on || !!m.Shift.WALK.on; m.FK.gone = id => id === "yitta" && !!S.tk && S.tk.way === "call"; }); }

export const debug = {
    X, LD, PLACES, R, get Job() { return Object.assign({}, Job, LD.m && LD.m.Shift); }, get SCENES() { return LD.m && LD.m.SCENES; }, get FK() { return LD.m && LD.m.FK; }, get Y() { return LD.m && LD.m.Y; }, Rich, Power, Crook, get CrookPlay() { return LD.m && LD.m.Crook; }, get RichPlay() { return LD.m && LD.m.Rich; }, get S() { return S; }, run: (id, arg) => { X.mute = true; return load().then(() => need("npcWoman", "npcMan")).then(() => LD.m.SCENES[id](arg || {})).finally(() => { X.mute = false; }); },
    reset() { for (const k in S) delete S[k]; Object.assign(S, R.blank()); S.tk = null; },
    /** She stands on the site, on foot (tests, pictures). */
    stand(x = 0, z = 60) { const f = ctx.space.frame(10305), p = f.w(x, 0, z); if (ctx.state !== "footRun") ctx.foot.start("parked", { noIntro: true, at: { x: p.x, z: p.z } }); const F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.set(p.x, 0.02, p.z); return true; },
};
