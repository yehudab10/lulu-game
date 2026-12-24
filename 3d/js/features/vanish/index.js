// ─────────────────────────────────────────────────────────────────────────
//  features/vanish — 🧳 GONE, AND VERY HAPPY (roadmap 113, ci/vanish; 3d/docs/next/DARK.md › 2, plan + hand-over ci-vanish.md). Word gets round that Lulu makes people disappear (she
//  moved a couch once). Somebody with his collar up says "psst" at a corner of Midwood: half now, half when there's a picture. She can't hurt a fly. The one who has to go turns out to have
//  wanted to go for years; together they make a room look as if something happened, she takes the picture, and they fly to Israel with a silly new name. She meets them there (ctx.gone).
//    data.js words, people, places · rules.js the numbers, pure (Node test `vanishrules`) · state.js the save · street.js the corner, the frightening, the picture shown · room.js the scene · after.js what comes home
//  Each of the five goes once. Everybody is a grown-up who wants to. Nothing in Dina's mode, on Shabbos / Yom Tov. `?vanish=0` off; tests &enable=…gone,vanish.
//  ctx.vanish = { on, job, offer, done, debug } · events vanish:job { c } · vanish:glad { c } · vanish:gone { c, name, newName, place } · vanish:done { c, g, n, client, name, place } · vanish:after { c, how: peace | talked | half | refund | moved | found }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import * as R from "./rules.js";
import { SWITCH, CASES, CORNERS, TEXT, TUNE } from "./data.js";
import { S, F, V, LOG, live, holy, fill, text, log, oops, roll, saveSoon } from "./state.js";
import * as Street from "./street.js";
import * as Room from "./room.js";
import * as After from "./after.js";
import * as Pair from "./pair.js";

Street.A.enter = Room.enter; Street.A.settle = After.settle; Street.A.clue = After.clue;
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
/** A new day she plays: somebody who has waited too long has talked it over. */
export function newDay(d = today()) {
    if (S.day === d) return; if (S.day != null) S.played++; S.day = d; const o = S.offer; if (o && !holy()) { const old = S.played - o.day, p = CORNERS[o.corner % CORNERS.length].name; if (old >= TUNE.waits) { S.offer = null; S.next = S.played + 1; text(TEXT.from, TEXT.emoji, TEXT.color, TEXT.gone); log("gone", { c: o.c }); } else if (old === 1 && !o.met) text(TEXT.from, TEXT.emoji, TEXT.color, fill(TEXT.late, { p })); } After.day(); saveSoon();
}
function clock(dt) { if (!live() || ctx.paused || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return; newDay(); S.mins += dt / 60; if (holy() || (ctx.region && ctx.region.abroad) || (ctx.law && ctx.law.chasing) || (ctx.engaged && ctx.engaged())) return; if (R.due(S, S.mins)) { const c = R.nextCase(S.done); if (c) Street.send(c); } }
let slow = 0, quick = 0;
on("boot", () => {
    if (!SWITCH.on) return; if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(Street.spot);
    hook("hud", dt => { dt = dt || 1 / 60; try { Street.tick(dt); Street.frame(dt); Street.seenTick(dt); if ((quick += dt) >= 0.25) { Pair.tick(quick); quick = 0; } if ((slow += dt) >= 2) { clock(slow); slow = 0; } } catch (e) { oops("tick", e); } });
});
// (she's back: whoever was waiting for her starts waiting now, not weeks ago)
on("late:back", () => { if (S.trouble) S.trouble.day = S.played; if (S.offer) S.offer.day = S.played; saveSoon(); });
if (ctx.addActivity) ctx.addActivity("vanish", () => V.busy || !!(Room.X.rt && !Room.X.rt.disposed));
void roll;

ctx.vanish = {
    get on() { return live(); }, get job() { return S.job ? { c: S.job.c, step: S.job.step } : null; }, get offer() { return S.offer ? { c: S.offer.c } : null; }, get done() { return S.done.slice(); },
    debug: { S, F, V, LOG, R, CASES, CORNERS, TUNE, SWITCH, Street, Room, After, Pair, newDay, holy, err: () => V.err, reset() { Object.assign(S, { next: null, offer: null, job: null, done: [], files: [], trouble: null, n: 0, made: 0 }); saveSoon(); },
        /** Tests + pictures: at a step of case c. */ at(c, step = "find", o = {}) { S.offer = null; S.job = Object.assign({ c, corner: 0, step, paid: TUNE.half, nerve: 1, fix: {}, tries: 0 }, o); saveSoon(); return S.job; }, send: Street.send, enter: Room.enter },
};
