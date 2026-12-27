// features/space/moon/jar-keep.js: 🫙💾 what is hers of the jars, there from the start of the game (light): the little book, the note she is in the middle of, the jar in her arms, her own that still stand up there. And 📱 the one row that says
// somebody opened hers. On the moon: jar.js. At home: jar-home.js, fetched when she comes into the house and has something to look at.
//  S.jars = { book: [{ i, s, th, t, u, at }] (i = the relay's number, 0 for one of the site's; s = that one's own number; t "" = it had no note, or it is gone), draft: { th, t } | null, hand: { k, th, t } | null, out: [{ i, x, z, at }],
//   seen: [numbers of the site's jars she has opened], rep: [numbers whose report hasn't got through yet], n: jars she left, m: jars she opened }
import { ctx, on, hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { NOTE, thingOf } from "./jar-names.js";
import { JARS } from "./moon-data.js";

export const JK = { S: null, api: null, t: 0, asked: false, posted: [] };
const num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b, int = (v, a, b) => (num(v, a, b) ? Math.floor(v) : 0), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : null), arr = v => (Array.isArray(v) ? v : []);
const text = (v, n = NOTE.max) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");
export const blankJars = () => ({ book: [], draft: null, hand: null, out: [], seen: [], rep: [], n: 0, m: 0 });
/** What the save says, made safe */
export function cleanJars(j) {
    const o = blankJars(); j = obj(j); if (!j) return o; const d = obj(j.draft), h = obj(j.hand);
    for (const b of arr(j.book).slice(-NOTE.book)) if (obj(b) && thingOf(b.th)) o.book.push({ i: int(b.i, 1, 1e12), s: int(b.s, 1, 99), th: b.th, t: text(b.t), u: text(b.u, 24), at: num(b.at, 0, 1e14) ? b.at : 0 });
    if (d) o.draft = { th: thingOf(d.th) ? d.th : -1, t: text(d.t, NOTE.max * 2) }; if (h && thingOf(h.th) && typeof h.k === "string" && /^[a-z0-9]{8,20}$/.test(h.k)) o.hand = { k: h.k, th: h.th, t: text(h.t) };
    o.out = arr(j.out).filter(q => obj(q) && int(q.i, 1, 1e12) && num(q.x, -130, 130) && num(q.z, -130, 130)).slice(-NOTE.waiting).map(q => ({ i: q.i, x: q.x, z: q.z, at: num(q.at, 0, 1e14) ? q.at : 0 })); o.seen = arr(j.seen).filter(n => int(n, 1, 99)).slice(-99); o.rep = arr(j.rep).filter(n => int(n, 1, 1e12)).slice(-9); o.n = int(j.n, 0, 1e6); o.m = int(j.m, 0, 1e6); return o;
}
export const D = () => { const S = JK.S; return S.jars || (S.jars = blankJars()); };
export const save = () => saveSoon();
/** Into the little book, the moment it is open */
export function book(b) { const l = D().book; l.push(Object.assign({ i: 0, s: 0, th: 0, t: "", u: "", at: Date.now() }, b)); while (l.length > NOTE.book) l.shift(); D().m++; if (b.s) D().seen.push(b.s); saveSoon(); return l[l.length - 1]; }
const same = (a, b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();
/** Whoever she has blocked wrote nothing, as far as she is concerned */
export const hidden = b => !!b.i && !!b.u && ((ctx.friends && ctx.friends.blocked) || []).some(q => q && (same(q.n, b.u) || same(q.u, b.u)));
/** How a note is signed: with other players' names switched off there is somebody there, and no name */
export const signed = b => (!b.i ? b.u : !b.u || (ctx.accounts && ctx.accounts.hideNames) ? "another player" : b.u);
/** 🚩 It is gone from her book at once, whether or not the relay can be reached this minute (then it's told the next time) */
export async function report(i) { const d = D(); for (const b of d.book) if (b.i === i) { b.t = ""; b.r = 1; } if (!d.rep.includes(i)) d.rep.push(i); saveSoon(); return sendReports(); }
export async function sendReports() { const d = D(), N = await import("./jar-net.js"); for (const i of d.rep.slice()) { const j = await N.report(i); if (!j) return false; d.rep = d.rep.filter(q => q !== i); saveSoon(); } return true; }
/** 📱 Somebody opened hers: one row in the phone, once, no more. l = [{ i, by }] */
export async function tell(l) {
    if (!l || !l.length) return 0; const { NEWS } = await import("./jar-site.js"), N = await import("./jar-net.js"), d = D(), fresh = l.filter(n => !JK.posted.includes(n.i));
    for (const n of fresh) { JK.posted.push(n.i); const by = n.by && !(ctx.accounts && ctx.accounts.hideNames) && !hidden({ i: 1, u: n.by }) ? n.by : ""; try { ctx.phone.inbox.post({ from: NEWS.from, emoji: NEWS.emoji, color: NEWS.color, msg: by ? NEWS.line(by) : NEWS.some, thread: NEWS.from, need: true }); } catch (e) { /* no phone */ } d.out = d.out.filter(q => q.i !== n.i); }
    if (fresh.length) saveSoon(); await N.told(l.map(n => n.i)); return fresh.length;
}
// (once a time she plays, and only if one of hers stands up there: has somebody found it?)
hook("tick", dt => { if (JK.asked || !JARS.on || !JK.S || !JK.api.live()) return; JK.t += dt; if (JK.t < 25 || !["playing", "footRun"].includes(ctx.state) || (ctx.space.ride && ctx.space.ride.busy)) return; JK.asked = true; if (!D().out.length && !D().rep.length) return; (async () => { const N = await import("./jar-net.js"); if (!N.online() || !N.named()) return; await sendReports(); const j = await N.news(); if (j) await tell(j.news); })().catch(e => console.warn("[moon jars] news", e)); });
// 🏠 on a shelf over her bed
on("interior:enter", e => { if (!JARS.on || !e || e.id !== "luluHome" || !JK.S || !JK.api.live() || !D().book.length || (ctx.party && ctx.party.active)) return; import("./jar-home.js").then(m => m.put(e.id)).catch(x => console.warn("[moon jars] home", x)); });
export function init(S, api) { JK.S = S; JK.api = api; S.jars = cleanJars(S.jars); }
