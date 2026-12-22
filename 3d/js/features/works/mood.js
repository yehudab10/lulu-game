// features/works/mood.js — 👀 what the town makes of a ride, whoever built it (roadmap 88: "npcs would need to notice it and
// depending on the size of the change would need to be more noticeable"). The row everybody shares → bigidea's own answer (ideas.js ›
// replay, notice.js): the same argument, the same signs, on every screen. Nothing here decides anything.
import { ctx } from "../../core/ctx.js";
import * as I from "../bigidea/ideas.js";
import * as NO from "../bigidea/notice.js";

const cache = new Map(), DAY = 864e5, OLD = 5 * DAY;
/** → { size (how loud it is now), st, paper: the stop-work fight | null, framed: never asked for, and it stands, topic (a picket line's signs + chant) | null, say(k, town) → { say, name?, side } | null } | null */
export function moodOf(row, now) {
    if (!row || !Array.isArray(row.i)) return null; const key = [row.id, row.b, (row.a || []).length, (row.c || []).length, Math.floor((now - row.t) / DAY)].join(); let m = cache.get(key); if (m) return m;
    const run = I.replay(row); if (!run) return null; const days = Math.max(0, (now - row.t) / DAY); if (run.st === "on" && now - row.t > OLD) run.st = "stands"; run.age = run.st === "on" ? 0 : Math.round(days * 2);
    const w = I.worldFor(row), town = row.town || I.WHERE[row.i[2]].town; m = { size: NO.loud(run, w), st: run.st, topic: NO.topic(run, w), paper: run.st !== "on" ? null : I.paperOf ? I.paperOf(run) : run.fights.find(f => f.k === "stopwork" && f.on && f.left) || null, framed: run.st === "stands" && !!(run.idea.opts || {}).permit, say: (k, at = town) => NO.person(run, w, { town: at, street: "" }, k) };
    if (cache.size > 24) cache.clear(); cache.set(key, m); return m;
}
/** The row of a ride only her own town has (the relay off): bigidea's run of it. */
export function ownRow(site) { try { const g = ctx.bigidea && ctx.bigidea.on && ctx.bigidea.going().find(x => x.site === site); return g ? g.row : null; } catch (e) { return null; } }
