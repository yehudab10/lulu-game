// features/vanish/pair.js — 👯 THE PART FOR TWO: one makes the room, the other takes the picture. Offered through friends' missions (ctx.group.invitable): whoever says yes walks to the same door,
// is in the same room (together's shared rooms) and gets the camera. The story stays the first one's; the second half of the money is split, so nothing is made twice.
// On the wire: one small field on the update each of them already sends (d.x.vt), numbers and a key, no message of its own, no picture: only where the lens looked. The host's screen develops it.
//   host  ["h", key, helper uid, case, what's done (bits), phase 0 room · 1 taken · 2 paid, the helper's share]        helper ["g", key, pictures so far, yaw, pitch, how far they peeked (×1000)]
// Somebody leaves in the middle: the host always finishes alone; the helper is let out and told.
import { ctx, on } from "../../core/ctx.js";
import { addShared } from "../together/rooms.js";
import * as H from "../../hud.js";
import * as R from "./rules.js";
import { CASES, ORDER, PAIR as T, TUNE } from "./data.js";
import { S, here, live, fill, coins, log, oops, saveSoon, holy } from "./state.js";

export const PR = { host: null, guest: null, off: 0, n: 0, seen: 0, snap: null };          // host { key, uid } · guest { key, by, c, fix, step, met, hid, … } (stands in for a job upstairs)
const ALL = R.GOOD.concat(R.BAD), P = () => (ctx.party && ctx.party.active ? ctx.party : null), nameOf = uid => ((P() && P().players.find(m => m.uid === uid)) || {}).name || "your friend";
const put = v => { try { if (P()) P().setX("vt", v); } catch (e) { oops("pair", e); } }, vt = uid => { const p = P(), q = p && p.peer(uid), a = q && q.x && q.x.vt; return Array.isArray(a) ? a : null; };
const num = (v, a, b) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : a), sent = () => S.job && PR.host && S.job.pair === PR.host.key;
/** The room they share: the same key = the same room; alone = nobody's but hers. */
addShared("vanishRoom", () => (PR.guest ? PR.guest.key : PR.host ? PR.host.key : null), { zone: "vanish" });
const why = () => (!live() || holy() ? "Not today." : !S.job || S.job.step !== "scene" ? T.why : "");
/** Is there somebody to ask right now? */
export const can = () => !PR.host && !!(ctx.group && ctx.group.roaming && P() && P().members().length > 1 && !why());
export const ask = () => { try { return ctx.group.offer("vanish.scene") || ""; } catch (e) { oops("offer", e); return T.why; } };
function start({ members, me, by, seed }) {
    const other = members.find(u => u !== by); if (!other || !by) return; const key = "v" + (seed >>> 0).toString(36);
    if (me === by) { if (why()) return; S.job.pair = key; saveSoon(); PR.host = { key, uid: other, phase: 0, share: 0 }; PR.seen = 0; PR.snap = null; H.toast(fill(T.hers, { f: nameOf(other) }), "pink", { prio: 2 }); log("pair", { role: "host", key }); }
    else if (me === other) { PR.guest = { key, by, c: "", fix: {}, step: "scene", met: 1, hid: 1, nerve: 0, tries: 0, t: 0 }; PR.n = 0; H.toast(fill(T.theirs, { f: nameOf(by) }), "pink", { prio: 2 }); log("pair", { role: "guest", key }); }
}
/** The helper aimed and pressed. */
export function snapped(pose) { if (!PR.guest) return; PR.n++; PR.pose = [Math.round(pose.y * 1000), Math.round(pose.p * 1000), Math.round(pose.k * 1000)]; put(["g", PR.guest.key, PR.n, ...PR.pose]); }
/** The client pays n: the helper's half is on its way, if she's still here. → what's left for the host */
export function split(n) { const h = PR.host; if (!sent() || !h.helped || !(n > 0) || !vt(h.uid)) return n; h.share = Math.floor(n / 2); h.phase = 2; h.bye = 40; publish(); log("split", { n, share: h.share }); return n - h.share; }
export const taken = () => { if (PR.host) { PR.host.phase = Math.max(1, PR.host.phase); PR.host.helped = PR.seen > 0; publish(); } };
function publish() { const h = PR.host; if (!h) return; const j = S.job, c = ORDER.indexOf(j ? j.c : h.c), fix = j ? ALL.reduce((m, k, i) => m | (j.fix[k] ? 1 << i : 0), 0) : 0; if (j) h.c = j.c; put(["h", h.key, h.uid, c, fix, h.phase, h.share]); }
const clearHost = () => { PR.host = null; PR.snap = null; put(null); }, letGo = why_ => { const g = PR.guest; if (!g) return; PR.guest = null; PR.gone = true; PR.off = 8; if (why_) H.toast(why_, "", { prio: 2 }); log("pairEnd", { why: why_ || "" }); };
/** Four times a second. */
export function tick(dt) {
    if (!P()) { if (PR.host) clearHost(); if (PR.guest) letGo(T.left); return; }
    if (PR.off > 0 && (PR.off -= dt) <= 0) put(null);
    const h = PR.host, g = PR.guest;
    if (h) {
        const a = vt(h.uid); if (a && a[0] === "g" && a[1] === h.key && h.phase === 0) { const n = num(a[2], 0, 999) | 0; if (n > PR.seen) { PR.seen = n; PR.snap = { y: num(a[3], -750, 750) / 1000, p: num(a[4], -500, 300) / 1000, k: num(a[5], 0, 1000) / 1000 }; log("snapIn", PR.snap); } }
        if (h.bye != null) { if ((h.bye -= dt) <= 0) return clearHost(); } else if (!sent()) return clearHost(); publish();
    }
    if (g) {
        const a = vt(g.by), ok = a && a[0] === "h" && a[1] === g.key && a[2] === P().uid && ORDER[a[3] | 0]; if (!ok) { if ((g.t += dt) > 12) letGo(T.left); return; } g.t = 0; g.c = ORDER[a[3] | 0]; ALL.forEach((k, i) => { g.fix[k] = (a[4] >> i) & 1; }); g.phase = a[5] | 0;
        if (g.phase >= 2) { S.got = Array.isArray(S.got) ? S.got : []; const pay = Math.min(Math.floor(TUNE.rest / 2), Math.max(0, a[6] | 0)); if (!S.got.includes(g.key) && pay) { S.got.push(g.key); while (S.got.length > 20) S.got.shift(); coins(pay); saveSoon(); log("share", { pay }); } letGo(fill(T.paid, { f: nameOf(g.by), a: CASES[g.c].a.name })); }
    }
}
/** What the helper reads under the hearts, and where the door is. */
export const guestAt = () => (PR.guest && PR.guest.c && !PR.guest.phase && here() ? CASES[PR.guest.c].t : null);
export const guestLine = () => { const g = PR.guest; return !g || !g.c ? "" : g.phase ? fill(T.lineWait, { f: nameOf(g.by) }) : fill(T.line, { f: nameOf(g.by), a: CASES[g.c].t.at.split(",")[0] }); };
export const guestLabel = () => fill(T.up, { f: nameOf(PR.guest.by).toUpperCase() });
let reg = false; const register = () => { if (!reg && ctx.group && ctx.group.invitable) reg = ctx.group.invitable({ id: "vanish.scene", icon: "🧳", title: T.title, blurb: T.blurb, max: 2, canStart: why, start }); };
register(); on("boot", register); on("title", () => { if (PR.host) clearHost(); PR.guest = null; });
