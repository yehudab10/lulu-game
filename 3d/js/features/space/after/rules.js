// features/space/after/rules.js: 📰 the sums and the choosing, pure (node test `spaceafter`): what kind of trip it was, what somebody says about it (nothing twice), the listing's price, the premium, the file, the tales.
import { TUNE, NEBECH, TALES, FOUND } from "./after-data.js";

export const DAY = 86400000, KINDS = ["crew", "captain", "rich", "owner", "friend", "guest", "stow"];
const num = (v, d = 0) => (Number.isFinite(v) ? v : d), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export const blank = () => ({ v: 1, n: 0, kinds: {}, last: null, said: [], up: [], pol: { st: "", n: 0, no: 0 }, file: { n: 0, at: 0, end: 0 }, day: { go: "", me: "" }, tu: [], dinner: 0, hung: 0, got: [] });
export function clean(s) {
    const b = blank(), q = obj(s), k = {}; for (const id of KINDS) if (num(obj(q.kinds)[id]) > 0) k[id] = q.kinds[id] | 0; const l = obj(q.last), p = obj(q.pol), f = obj(q.file), d = obj(q.day);
    return Object.assign(b, { n: Math.max(0, num(q.n) | 0), kinds: k, last: q.last && num(l.at) > 0 && KINDS.includes(l.kind) ? { at: l.at, kind: l.kind, n: Math.max(1, num(l.n, 1) | 0), walk: !!l.walk, off: num(l.off), vayter: !!l.vayter } : null,
        said: Array.isArray(q.said) ? q.said.filter(x => typeof x === "string").slice(-160) : [], up: Array.isArray(q.up) ? q.up.filter(x => typeof x === "string").slice(-40) : [], pol: { st: ["", "offer", "on", "no"].includes(p.st) ? p.st : "", n: Math.max(0, num(p.n) | 0), no: Math.max(0, num(p.no) | 0) },
        file: { n: Math.max(0, num(f.n) | 0), at: num(f.at), end: num(f.end) }, day: { go: String(d.go || ""), me: String(d.me || "") }, tu: Array.isArray(q.tu) ? q.tu.filter(x => Number.isFinite(x)).slice(-40) : [], dinner: num(q.dinner) | 0, hung: Math.max(0, Math.min(99, num(q.hung) | 0)), got: Array.isArray(q.got) ? [...new Set(q.got.filter(x => typeof x === "string" && FOUND[x]))] : [] });
}
/** How she went. e = space:home's { way, role, … }; captain = she's the one in charge. */
export function kindOf(e, captain) { const r = e && e.role, w = e && e.way; return r === "stow" || w === "crooked" ? "stow" : r === "owner" ? "owner" : r === "friend" || w === "friend" ? "friend" : r === "guest" ? (w === "rich" ? "rich" : "guest") : captain ? "captain" : "crew"; }

/** Which drawers of lines fit this trip, the most telling first. */
export function pools(l) { const L = []; if (!l) return L; if (l.n === 1) L.push("first"); L.push(l.kind); if (l.walk) L.push("walk"); if (l.off > 9) L.push("off"); if (l.vayter) L.push("vayter"); if (l.n >= 3) L.push("again"); return L; }
/** The next line nobody has said yet, or null. `said` grows by its key. skip: how many fitting lines to step over (so two people standing together don't say the same). */
export function next(voice, table, l, said, { again = false, any = true } = {}) {
    const P = pools(l).concat(any ? ["any"] : []); for (const p of P) { const L = table[p]; if (!L) continue; for (let i = 0; i < L.length; i++) { const k = `${voice}:${p}:${i}`; if (said.includes(k)) continue; said.push(k); if (said.length > 160) said.shift(); return L[i]; } }
    if (!again) return null; const p = P.filter(q => table[q]).pop(), L = p && table[p]; return L ? L[l.n % L.length] : null;
}
export const fresh = (l, days, now) => !!l && now - l.at < days * DAY && now >= l.at - DAY;

/** 📈 The listing on Gelt Street. The town's opinion of the last launch is worth a hair of the price: LEVEL, how far above or below its ordinary self it stands after one that flew, one that
 *  fell over, one that didn't go. Each day's launch moves it from yesterday's opinion to today's, so launches never add up, whoever watches which. Best buy to best sale, her own trips on top
 *  (`me`, fading in three days, so at most twice that), stays under what buying and selling costs: also for somebody who knows every launch ahead (the sim in `spaceafter`). */
export const LEVEL = { go: 0.003, tip: -0.008, scrub: -0.002 }, ME = { pct: 0.003, days: 3 };
export const most = (L = LEVEL, m = ME) => Math.max(L.go, L.tip, L.scrub) - Math.min(L.go, L.tip, L.scrub) + m.pct * (m.days + 1) / 2;
/** What to move now. `kept` = the steps the exchange still remembers (its list has `keep` places, the oldest falls out as a new one comes in); it grows by this one. */
export function step(kept, kind, keep = 40) { while (kept.length >= keep) kept.shift(); const p = kind === "me" ? ME.pct : Math.round((LEVEL[kind] - kept.reduce((a, b) => a + b, 0)) * 1e4) / 1e4; if (p) kept.push(kind === "me" ? 0 : p); return p; }

export const premium = n => Math.min(TUNE.pol.max, TUNE.pol.base + TUNE.pol.more * Math.max(0, n));
/** Why not, this time. */
export function refusal(l, n) { const F = NEBECH.refuse; return l.kind === "stow" ? F.stow : l.off > 9 ? F.off : l.walk && n % 2 === 0 ? F.walk : F.any[n % F.any.length]; }

/** The Office of Up. → "letter" (the first time) | "more" | "over" (there's a paper now) | "" */
export function filed(f, kind, now) {
    if (kind === "stow") { const first = !f.n || f.end; if (f.end) f.n = 0; f.n++; f.at = now; f.end = 0; return first ? "letter" : "more"; }
    if (f.n && !f.end && (kind === "crew" || kind === "captain")) { f.end = now; return "over"; } return "";
}
export const open = (f, now) => f.n > 0 && !f.end && now - f.at < TUNE.file * DAY;

/** 🌌 The facts that have something to say up there. F = what tales.js found out about her → [{ id, fact, v, l }], the most telling first. */
export function tales(F) {
    const L = [], put = (id, on, x = {}) => { if (!on) return; const T = TALES[id], f = t => t.replace(/\{(\w+)\}/g, (_, k) => (x[k] != null ? x[k] : "")); L.push({ id, fact: on === true ? 1 : on, vayter: f(T.v), lulu: f(T.l) }); };
    put("wanted", F.wanted); put("angry", F.angry, { name: F.angry }); put("jar", F.jar); put("street", F.street, { name: F.street }); put("lit", F.lit >= 3 && F.lit); put("ship", F.ship, { name: F.ship }); put("chopper", F.chopper); put("bunker", F.bunker); put("evil", F.evil); put("guards", F.guards); put("kugel", F.kugel);
    put("homes", F.homes >= 2 && F.homes, { n: F.homes }); put("shops", F.shops); put("ride", F.ride); put("pet", F.pet, { name: F.pet }); put("again", F.trips >= 1 && F.trips); put("any", true); return L;
}
/** The next one for `who` ("vayter" | "lulu"): not one of the last times' as long as there's another. */
export function tale(L, who, up) { const t = L.find(x => !up.includes(who + ":" + x.id)); if (!t) { for (let i = up.length - 1; i >= 0; i--) if (up[i].startsWith(who + ":")) up.splice(i, 1); return L.length ? tale(L, who, up) : null; } up.push(who + ":" + t.id); if (up.length > 40) up.shift(); return { id: t.id, fact: t.fact, line: t[who] }; }
