// features/hungry/friends.js — 👯 FRIENDS AT ONE TABLE, the part that keeps the screens together. Up to four who all said yes (ctx.group.invitable), one table, the rest of the twelve are the house's.
// Nothing new on the wire: one short row on the update everybody already sends (d.x.hg). No referee: every round is the same inputs on every screen, and rules.js does the rest.
//   [table's key, the round she's in, her input so far, is she done, { round: [who is still there (bits), [each one's input]] }]
// The first one still at the table closes a round (everybody done, or the time is up); everybody else takes over what she closed and passes it on, so whoever comes after her closes the next one
// the same way. Somebody's phone dies: she is missing from the next round's bits, on every screen. One alone can always finish.
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { FT as W_ } from "./data.js";
import { live, holy, note } from "./state.js";

export const MAX = 4, STALE = 7000, WAIT = { doors: 90, late: 360 };
export const FR = { t: null, me: "", why: "" };          // t: { key, all: [uids], seed, by, in: she's inside, left: [uids], dec: {}, cur, seen: { uid: ms }, at: ms, row }
const P = () => (ctx.party && ctx.party.active ? ctx.party : null), now = () => performance.now();
export const nameOf = u => { try { return ctx.party.displayName(u) || "A friend"; } catch (e) { return "A friend"; } };
const rowOf = u => { const p = P(), q = p && p.peer(u), v = q && q.x && q.x.hg; return FR.t && Array.isArray(v) && v[0] === FR.t.key && typeof v[1] === "string" && p.fresh(q, STALE) ? v : null; };
const push = () => { const t = FR.t; try { if (P()) P().setX("hg", t && t.in ? [t.key, t.cur ? t.cur.id : t.last || "a", t.cur ? t.cur.mine : 0, t.cur && t.cur.ready ? 1 : 0, t.dec] : null); } catch (e) { /* not connected */ } };

// ── the invitation ──
export const why = () => (!live() || holy() ? W_.not : FR.t ? W_.on : "");
/** Is there anybody to ask right now? */
export const can = () => !!(P() && ctx.group && ctx.group.roaming && P().members().length > 1 && !why());
export const ask = () => { try { return ctx.group.offer("hungry.table") || ""; } catch (e) { return W_.not; } };
export function open({ members, me, by, seed }) {
    const all = [...new Set(members)].sort().slice(0, MAX); if (!all.includes(me) || !live()) return false; FR.me = me; FR.t = { key: "t" + (seed >>> 0).toString(36), all, seed: (seed >>> 1) || 1, by, in: false, left: all.slice(), dec: {}, cur: null, seen: {}, at: now(), last: "" };
    H.toast(W_.yes, "pink", { prio: 2 }); note("table", { all: all.length }); return true;
}
/** Nobody came to the door for six minutes: it's off. */
export const stale = () => { const t = FR.t; if (t && !t.in && now() - t.at > WAIT.late * 1000) close("stale"); };
/** She's out of it: home, the coat, or the end. */
export function close(w = "") { if (!FR.t) return; note("tableEnd", { w }); FR.why = w; FR.t = null; push(); }
export const inst = () => (FR.t ? FR.t.key : null);
let reg = false; const register = () => { if (!reg && ctx.group && ctx.group.invitable) reg = ctx.group.invitable({ id: "hungry.table", icon: "🍽️", title: W_.title, blurb: W_.blurb, max: MAX, canStart: why, start: open }); };

// ── a round ──
const idx = u => FR.t.all.indexOf(u);
/** Friends still at it, the first one first (she closes the rounds). */
export const here = () => (FR.t ? FR.t.left.slice() : []);
const boss = () => FR.t.left.find(u => u === FR.me || rowOf(u) || (FR.t.seen[u] && now() - FR.t.seen[u] < STALE)) === FR.me;
/** Everybody's input, now: { uid: value } (null = not here yet, or gone). */
export function inputs() { const t = FR.t, c = t && t.cur, o = {}; if (!c) return o; for (const u of c.who) { if (u === FR.me) { o[u] = c.mine; continue; } const v = rowOf(u); o[u] = v && v[1] === c.id ? v[2] : null; } return o; }
const readyOf = u => { if (u === FR.me) return !!FR.t.cur.ready; const v = rowOf(u); return !!(v && v[1] === FR.t.cur.id && v[3]); };
/**
 * A round begins on this screen. id: the same on every screen · who: whose input counts · mine: hers, at first · secs: how long the first one waits · none(uid): the input of somebody who gave none · over(inputs, t): closed early?
 * → { set(v), ready(), closed (null until then), done: a promise of { uid: input } }
 */
export function round(id, { who, mine = 0, secs = 30, none = () => 0, over = null, ok = () => true }) {
    const t = FR.t, c = { id, who: who.slice(), mine, ready: !who.includes(FR.me), secs, none, over, ok, t: 0, closed: null, set(v) { c.mine = v; push(); }, finish(v) { if (v !== undefined) c.mine = v; c.ready = true; push(); } }; c.done = new Promise(r => { c.res = r; }); t.cur = c; t.last = id; push(); return c;
}
const clean = v => (Array.isArray(v) && Number.isFinite(v[0]) && Array.isArray(v[1]) ? v : null);
/** Every frame she is inside. */
export function tick(dt) {
    const t = FR.t; if (!t) return; if (!P()) { t.left = [FR.me]; } const n = now(); for (const u of t.left) if (u !== FR.me) { const v = rowOf(u); if (v) t.seen[u] = n; }
    const c = t.cur; if (!c || c.closed) return; c.t += dt; let d = null;
    for (const u of t.left) { if (u === FR.me) continue; const v = rowOf(u), q = v && v[4] && typeof v[4] === "object" ? clean(v[4][c.id]) : null; if (q) { d = q; break; } }
    if (!d && boss()) {
        const I = inputs(), all = c.who.every(u => readyOf(u) || (id0(c) ? false : !alive(u, n))); if (all || (c.over && c.over(I, c.t)) || c.t > c.secs) {
            const left = t.left.filter(u => u === FR.me || (id0(c) ? readyOf(u) : alive(u, n))); d = [left.reduce((m, u) => m | (1 << idx(u)), 0), t.all.map(u => (c.who.includes(u) ? (I[u] != null && left.includes(u) ? I[u] : c.none(u)) : 0))];
        }
    }
    if (!d) return; t.dec[c.id] = d; { const ks = Object.keys(t.dec); if (ks.length > 4) delete t.dec[ks[0]]; } t.left = t.left.filter(u => d[0] & (1 << idx(u))); c.closed = {}; for (const u of c.who) { const v = d[1][idx(u)]; c.closed[u] = v == null || !c.ok(v) ? c.none(u) : v; } push(); note("round", { id: c.id, left: t.left.length }); c.res(c.closed);
}
const id0 = c => c.id === "a", alive = (u, n) => u === FR.me || !!rowOf(u) || (FR.t.seen[u] && n - FR.t.seen[u] < STALE);
/** The others closed a round without her (she was away too long). */
export const out = () => !!(FR.t && !FR.t.left.includes(FR.me));
export function wire(room) {
    register(); try { if (ctx.together && ctx.together.addShared) ctx.together.addShared(room, inst, { zone: "seconds" }); } catch (e) { console.warn("[hungry] shared", e); }
    on("title", () => close("title")); on("party:status", e => { if (e && e.want === false && FR.t && !FR.t.in) close("party"); });
}
on("boot", register);
