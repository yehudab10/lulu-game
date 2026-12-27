// features/space/after: 📰 what a trip changes on the ground, and what she did on the ground, up there. Note for the others: 3d/docs/next/ci-space-d.md
//   after-data.js every word and number · rules.js the choosing and the sums (pure) · people.js who says what · paper.js the Shmooze · office.js the Office of Up, Nebech Mutual, what sticks to her · market.js Tushla on Gelt Street
//   friends.js a couch for a friend, a microphone for the others · keep.js the jar on her shelf · line.js Getzel's clothesline · tales.js the facts for the ride and Mr. Vayter
//   ctx.space.after = { tales: [{ id, fact, vayter, lulu }], tale("vayter" | "lulu") → { id, fact, line } | null, news() → what the town talks about { kind, n, at … } | null, n, sound, debug }
// Everything hangs on ONE event, `space:home`. Nothing here is said on a day of rest, abroad or in Dina's mode; nothing here pays a coin.
import { ctx, on, hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { SWITCH } from "../data.js";
import * as clock from "../clock.js";
import * as R from "./rules.js";
import { TUNE } from "./after-data.js";
import * as People from "./people.js";
import * as Paper from "./paper.js";
import * as Office from "./office.js";
import * as Market from "./market.js";
import * as Keep from "./keep.js";
import * as Line from "./line.js";
import * as Tales from "./tales.js";
import * as Friends from "./friends.js";

const P = People.P, W = { t: 0, l: null, back: false };
export const api = {
    get tales() { return P.S ? Tales.all(P.S) : []; }, debug: null, tale: who => (P.S ? Tales.tale(P.S, who) : null), get n() { return P.S ? P.S.n : 0; }, news: () => (P.S && !P.quiet() && R.fresh(P.S.last, TUNE.paper, P.now()) ? P.S.last : null), sound: null,
    /** The paint of the rocket a friend is getting into (site/livery.js › decode), told while they climb in; null = the company's. */
    theirs: () => Friends.theirs(),
};
/** She's on the grass. */
export function landed(e = {}) {
    const S = P.S; if (!S || !ctx.space.live()) return null; if (e.how && e.how !== "home") { W.back = true; W.l = null; W.t = TUNE.textAfter[0]; return null; }
    let cap = false; try { cap = ctx.space.ways.rank === 5; } catch (x) { /* no ways */ } const kind = R.kindOf(e, cap), o = e.landed || {}; S.n++; S.kinds[kind] = (S.kinds[kind] || 0) + 1; S.hung = Math.min(99, S.hung + 1);
    const l = S.last = { at: P.now(), kind, n: S.n, walk: !!e.walk || W.walked, off: +o.off || 0, vayter: !!e.vayter }; W.walked = false; for (const f of [() => Office.home(l), () => Keep.home(l), () => Market.news("me")]) try { f(); } catch (x) { console.error("[space] after", x); }
    W.back = false; W.l = l; W.t = TUNE.textAfter[0] + P.roll() * (TUNE.textAfter[1] - TUNE.textAfter[0]); saveSoon(); return l;
}
/** Ima writes when she's free to read. */
function tick(dt) { if (!(W.t > 0) || P.quiet() || !["playing", "footRun"].includes(ctx.state) || ctx.dialogOpen || (ctx.space.ride && ctx.space.ride.busy)) return; if ((W.t -= dt) > 0) return; W.t = 0; People.text(W.l || P.S.last, W.back); W.back = false; }

export function init(drawer) {
    const s = R.clean(drawer); for (const k in drawer) delete drawer[k]; P.S = Object.assign(drawer, s); P.quiet = () => !P.S || !ctx.space.live() || clock.rest(); if (!SWITCH.on) return;
    on("space:walk", () => { W.walked = true; }); on("space:board", () => { W.walked = false; }); on("space:home", landed); hook("hud", tick);
    on("boot", () => setTimeout(() => { for (const M of [People, Paper, Office, Market, Keep, Line, Friends]) try { M.wire(); } catch (e) { console.error("[space] after", e); } }, 80));      // (after everybody else's: a passer-by's news about her comes before the small talk)
}
export const debug = api.debug = { P, R, W, People, Paper, Office, Market, Keep, Line, Tales, Friends: Friends.friendsDebug, TUNE, landed, reset() { for (const k in P.S) delete P.S[k]; Object.assign(P.S, R.blank()); Paper.paperDebug.forget(); W.t = 0; saveSoon(); } };
