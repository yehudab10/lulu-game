// features/space/moon/jar-net.js: 🫙📮 the jars' part of the relay (server/moonjars.mjs), only while /world/config says moonjars: 2, on the WEBSITE, and she plays online with a player name. Whatever it answers is checked before it is used. Nothing of a note
// ever goes from phone to phone: not in a room's notes, not in what goes out while she walks.
import { ctx } from "../../../core/ctx.js";
import { NOTE, jarSpot, thingOf } from "./jar-data.js";
import { onWebsite } from "../../voice/gate.js";

/** Players' own jars: on the website only, till Apple has let the app's first version in (the owner, 2026-12-27). The relay says 2, not 1: a copy of the game from before
 *  this line (the app's too) only knows 1 and stays off. In the app the site's own jars are there, and nothing is asked, left or found. Test: moonjarsapp.js. */
export const switchOn = () => { const W = ctx.worldClock; return onWebsite() && !!(W && W.flags && W.flags.moonjars === 2); };
export const online = () => !!netDebug.fake || (switchOn() && !!(ctx.mp && ctx.mp.online));
/** An account with a player name: only she can leave one, or get one somebody left */
export const named = () => !!me() && (!!netDebug.fake || !!(ctx.accounts && ctx.accounts.on && ctx.accounts.name && !ctx.accounts.off));
export const me = () => netDebug.me || (ctx.accounts && ctx.accounts.name) || "";
/** Tests and pictures: fake (what, body) → an answer, me = her player name there */
export const netDebug = { fake: null, me: "", n: {} };
const id = v => (Number.isInteger(v) && v > 0 && v < 1e12 ? v : 0), str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
export async function ask(what, body = {}) { netDebug.n[what] = (netDebug.n[what] || 0) + 1; if (netDebug.fake) return netDebug.fake(what, body); if (!online() || !named() || !ctx.accounts.call) return null; try { const r = await ctx.accounts.call("/moon/jar/" + what, body); return r && r.st === 200 && r.j && typeof r.j === "object" ? r.j : null; } catch (e) { return null; } }
const newsOf = j => (Array.isArray(j.news) ? j.news : []).slice(0, 6).filter(n => n && id(n.i)).map(n => ({ i: n.i, by: /^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(n.by) ? n.by : "" }));
/** → { jar: { i, x, z } | null, mine, shut, news } | null (nobody answers) */
export async function look() { const j = await ask("look"); if (!j || !j.ok) return null; const q = j.jar; return { jar: q && id(q.i) && Number.isFinite(q.x) && Number.isFinite(q.z) ? { i: q.i, x: q.x, z: q.z, ok: jarSpot(q.x, q.z) } : null, mine: Math.max(0, Math.min(99, j.mine | 0)), shut: !!j.shut, news: newsOf(j) }; }
/** → { th, t, u, at, wet } | "gone" | null */
export async function open(i) { const j = await ask("open", { i }); if (!j) return null; if (!j.ok || !thingOf(j.th)) return "gone"; return { th: j.th, t: [...str(j.note, 600)].slice(0, NOTE.max * 2).join(""), u: /^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(j.n) ? j.n : "", at: Number(j.at) || 0, wet: !!j.wet }; }
/** → { ok, i } | { why, w } | null */
export async function leave(q) { const j = await ask("leave", { k: q.k, th: q.th, note: q.t, x: q.x, z: q.z }); return j ? (j.ok ? { ok: true, i: id(j.i) } : { why: str(j.why, 12) || "no", w: str(j.w, 12) }) : null; }
export const report = i => ask("report", { i });
/** Who opened hers since she last asked: told once, then never again */
export async function news() { const j = await ask("news"); return j && j.ok ? { news: newsOf(j), mine: Math.max(0, Math.min(99, j.mine | 0)) } : null; }
export const told = l => ask("told", { i: l });
