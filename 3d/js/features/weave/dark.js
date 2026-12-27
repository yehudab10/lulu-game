// features/weave/dark.js — 🌑 THE EIGHT DARK STORIES HEAR ABOUT EACH OTHER (roadmap 117; scripts/connect-map.mjs said: they knew the town, and only one of them knew another). Three threads, by events and public
// doors only: what each of them makes the town think (ctx.missing.theory), a union in a basement that hears everything (letters, each once, one a day at the most), a face that turns up on somebody else in Israel.
// Nothing pays, nothing pops up; a story that isn't in the game is never mentioned.
import { ctx, on, hook } from "../../core/ctx.js";
import { models } from "../../models.js";
import { zi } from "../drlulu/clay.js";
import { THEORY, LOCAL, FACE, ASIDE } from "./dark-data.js";
import { S, R, live, safe, saveSoon, note, letter } from "./state.js";

const T = S.told;
// ── what the town thinks ── (missing keeps them only while the page is open: told again at the next boot)
const think = i => safe(() => ctx.missing && ctx.missing.on && ctx.missing.theory(THEORY[i][1]));
THEORY.forEach(([ev, , is], i) => on(ev, e => { if (!live() || (is && !is(e || {})) || T["th" + i]) return; T["th" + i] = 1; saveSoon(); think(i); note("theory", { i }); }));
on("boot", () => THEORY.forEach((r, i) => { if (T["th" + i]) think(i); }));
// ── Local 12 ──
const down = () => safe(() => !!(ctx.kugel && ctx.kugel.on && ctx.kugel.knows), false);
const okRow = (r, e) => (r[0] === "bossnap:done" ? e.how !== "caught" : r[0] === "weave:flower" ? e.phase === "heard" : true);
LOCAL.rows.forEach((r, i) => on(r[0], e => { if (!live() || !down() || T["l12" + i] || !okRow(r, e || {}) || S.later.some(x => x.id === "local")) return; R.later(S, "local", 0.5, String(i)); saveSoon(); }));
/** (index.js › DUE) */
export function local(v) { const r = LOCAL.rows[v | 0]; if (!r || T["l12" + (v | 0)] || !down()) return; T["l12" + (v | 0)] = 1; saveSoon(); letter(LOCAL.from, r[1], "🧽", "#00838F"); }
// ── a word aside ── what she has done that they'd hear of: down in Tunkel's basement · an auction of a late lady's things · somebody sent off to a new life · a face at Dr. Lulu's
const HEARD = { down, auction: () => !!T.auction, gone: () => safe(() => !!(ctx.vanish && ctx.vanish.on && ctx.vanish.done.length), false), face: () => safe(() => !!(ctx.drlulu && ctx.drlulu.on && ctx.drlulu.faces().length), false) };
on("late:auction", () => { if (live() && !T.auction) { T.auction = 1; saveSoon(); } });
/** One of the other stories comes up, once in a save: who = "swain" | "grubman" | "aide" → what they say about it, or "". */
export function aside(who) { if (!live()) return ""; const i = ASIDE.findIndex((r, k) => r[0] === who && !T["as" + k] && HEARD[r[1]]()); if (i < 0) return ""; T["as" + i] = 1; saveSoon(); note("aside", { i }); return ASIDE[i][2]; }
// ── the second-hand face ── S.face = { n: whose it was, id: Dr. Lulu's own number for it, on: who wears it now }
on("drlulu:face", e => { if (!live() || !e || e.v !== "awful" || (S.face && S.face.on)) return; const f = safe(() => ctx.drlulu.faces().filter(x => x.name === e.name).pop(), null); if (!f) return; S.face = { n: String(e.name).slice(0, 40), id: f.id | 0, on: "" }; saveSoon(); give(); });
/** Somebody over there she hasn't met yet, and nobody a story still needs. */
function give() {
    if (!live() || !S.face || S.face.on || !(ctx.gone && ctx.gone.on)) return; const r = safe(() => ctx.gone.all(), []).find(x => !x.found && !x.keep && x.first.length < 4 && ctx.gone.place(x.place) && ctx.gone.place(x.place).region === "il" && !ctx.gone.place(x.place).room); if (!r) return;
    S.face.on = r.id; saveSoon(); safe(() => ctx.gone.add(Object.assign({}, r, { first: r.first.concat(FACE.line(S.face.n)) }))); note("face", { on: r.id });
}
on("gone:add", e => { if (e && S.face && !S.face.on) setTimeout(give, 0); }); on("gone:back", e => { if (e && S.face && S.face.on === e.id) { S.face = null; saveSoon(); } });
/** Second-hand: a long chin for sure, the rest of it worn softer, and never the top of the head or the hair (a hat goes on it over there). */
function second(f) { const g = f.map(v => Math.max(-0.5, Math.min(0.5, v))), c = zi("chin"); for (const z of ["top", "hair", "smile"]) g[zi(z)] = g[zi(z) + 1] = 0; g[c] *= 0.6; g[c + 1] = -0.95; return g; }
const W = new Map(), drop = p => { const w = W.get(p); W.delete(p); safe(() => w && w.drop && w.drop()); }; let t = 0;
/** The one at the cart puts it on as soon as they stand there. */
hook("prerender", dt => {
    if ((t -= dt || 0.016) > 0) return; t = 0.4; if (!S.face || !S.face.on || !live()) { for (const p of [...W.keys()]) drop(p); return; }
    for (const p of [...W.keys()]) if (!p.obj.parent) drop(p); const up = safe(() => ctx.gone.debug.V.up, null); for (const k in up || {}) for (const f of up[k].folk) { if (f.id !== S.face.on || W.has(f.p)) continue; const c = safe(() => ctx.drlulu.faces().find(x => x.id === S.face.id), null); if (!c) continue; const e = ctx.gone.get(f.id) || {}, w = safe(() => ctx.drlulu.wear(f.p, second(c.f), { colors: e.colors, template: models[models[e.key] ? e.key : e.lady ? "npcWoman" : "npcMan"] }), null); W.set(f.p, w); note("wears", { ok: !!w }); }
});
export const darkDebug = { ASIDE, aside, THEORY, LOCAL, FACE, give, local, worn: () => [...W.values()].filter(Boolean).length };
