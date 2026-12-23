// features/apps/grovenet.js — 🌳 the Grove's line to the relay (server/apps.mjs, /apps/*). Roadmap 63 stage 3.
//
// Asleep until she opens Apps on her phone: then GET /apps/config (once an hour) says whether the Grove is on, whether the iPhone app may
// show it, and which of the apps on HER phone came down or have a newer version. An old relay, offline, the switch off: `ready()` stays
// false and everything here is as if it weren't there. Her role as a reviewer and news of her own apps ride along on the accounts' hello.
// Requests: config 1 an hour · list 1 per question per 10 minutes · get + keep 1 each for an app she takes · mine when there's news.
import { ctx, on } from "../../core/ctx.js";

import { req, call } from "../accounts/index.js";
import { SWITCH, TUNE } from "./data.js";

const safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
const now = () => Date.now(), MIN = 60000;
export const NET = { cfg: null, at: 0, busy: null, me: null, mine: null, mineAt: 0, lists: new Map(), apps: new Map(), log: [] };
export const gid = id => (typeof id === "string" && /^g\.a[a-z0-9]{5,16}$/.test(id) ? id.slice(2) : "");          // (on her phone an app from the Grove is "g.<its id>")
const reach = () => SWITCH.grove && !!ctx.accounts && !(ctx.mp && ctx.mp.online === false);
const iphone = () => !!(ctx.native && ctx.native.active);
/** Is there a Grove on her phone right now? */
/** The classroom's phone on loan (features/appschool) has no Grove: index.js says when it is that one. */
export const GATE = { loaned: null };
export const ready = () => !!(SWITCH.grove && !(GATE.loaned && GATE.loaned()) && NET.cfg && !NET.cfg.off && (!iphone() || NET.cfg.ios));
export const open = () => ready() && !!NET.cfg.pub;
export const role = () => (ready() && NET.me && NET.me.r) || "";
/** One signed-in call. → the answer, or { ok: false, why: "offline" } */
export async function post(path, body = {}) {
    if (!reach()) return { ok: false, why: "offline" };
    if (!(ctx.accounts.view)) await safe(() => ctx.accounts.hello(true), null);
    const r = await call("/apps/" + path, body); NET.log.push(path + " " + r.st); if (NET.log.length > 40) NET.log.shift();
    if (r.st === 503) { NET.cfg = null; NET.at = 0; } return r.st === 200 && r.j ? r.j : { ok: false, why: r.st === 403 && r.j && r.j.why === "staff" ? "staff" : "offline" };
}
async function get(path) { if (!reach()) return null; const r = await req("/apps/" + path); NET.log.push(path.split("?")[0] + " " + r.st); if (NET.log.length > 40) NET.log.shift(); if (r.st === 503) { NET.cfg = null; NET.at = 0; } return r.st === 200 ? r.j : null; }

/** The hourly question. have = { id: version } on her phone. → true when something changed that she should see */
export function check(have, done, force) {
    if (NET.busy || !reach() || (!force && now() - NET.at < (NET.cfg ? TUNE.groveCheckMs : MIN))) return;
    NET.at = now();
    NET.busy = get("config?have=" + Object.keys(have).slice(0, 40).map(id => id + "." + have[id]).join(",")).then(j => { const was = ready(); if (j) NET.cfg = j.v >= 1 ? j : null; done(j && !j.off ? j : null, was !== ready()); }).catch(() => { }).finally(() => { NET.busy = null; });
}
const row = x => (x && /^a[a-z0-9]{5,16}$/.test(x.id) && typeof x.n === "string" ? Object.assign({}, x, { v: x.v | 0, m: x.m | 0, k: Math.max(0, x.k | 0), r: x.r | 0, o: String(x.o || "").slice(0, 16), s: Array.isArray(x.s) ? x.s.map(String) : [] }) : null);
const tag = x => { if (x && x.r > 0) safe(() => ctx.accounts.giveBadge(x.o, "dev")); return x; };
/** A page of the Grove. → { list, more } | null (can't reach it) */
export async function list(by, q, p) {
    const k = [by, q, p].join("|"), c = NET.lists.get(k); if (c && now() - c.at < TUNE.groveListMs) return c;
    const j = await get(`list?by=${by === "top" ? "top" : "new"}&q=${encodeURIComponent(q || "")}&p=${p | 0}`); if (!j || !Array.isArray(j.list)) return c || null;
    const o = { at: now(), more: !!j.more, list: j.list.map(row).filter(Boolean).map(tag) }; if (NET.lists.size > 30) NET.lists.clear(); NET.lists.set(k, o); return o;
}
export const stale = () => { NET.lists.clear(); };
/** One app with its text. → row + src | null (offline) | false (not there any more) */
export async function app(id, fresh) {
    const c = NET.apps.get(id); if (c && !fresh) return c;
    const j = await get("get?id=" + encodeURIComponent(id)); if (!j) return null; const a = j.ok && row(j.app); if (!a || typeof a.src !== "string") return false;
    if (NET.apps.size > 30) NET.apps.clear(); a.src = j.app.src; NET.apps.set(id, tag(a)); return a;
}
/** Everything of her own in the Grove (seen: she has read the news). */
export async function mine(force, seen) {
    if (!ready()) return NET.mine; if (!force && NET.mine && now() - NET.mineAt < TUNE.groveListMs) return NET.mine;
    NET.mineAt = now(); const j = await post("mine", seen ? { seen: 1 } : {}); if (j.ok && Array.isArray(j.apps)) { NET.mine = j; if (seen) { NET.mine.seen = j.now; if (NET.me) NET.me.n = 0; } } return NET.mine;
}
/** What happened to her apps that she hasn't read yet. */
export const news = () => (ready() && NET.mine ? NET.mine.apps.filter(a => a.news > (NET.mine.seen || 0)) : []);

let onHello = () => { };
export const whenHello = fn => { onHello = fn; };
on("accounts:view", e => {
    NET.me = (e && e.view && e.view.grove) || null; const nm = safe(() => ctx.accounts.name, "");
    if (nm) safe(() => ctx.accounts.giveBadge(nm, NET.me && NET.me.d > 0 ? "dev" : ""));
    onHello(NET.me);
});

