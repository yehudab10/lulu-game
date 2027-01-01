// features/power/rules.js — 🎩 THE STANDING + the favours' caps + the sponsorships, PURE (no DOM, no ctx, no imports but
// data + the username filter) so scripts/tests3d/powerrules.js proves them in Node — and a server could run them too.
//
//  standing(f) — "how big is she": f = { net, spent, homes, shops, cars, days, warrant, scandalAgo (played days since,
//    null = none), collections } → { w, rung, name, line, parts: [{ id, pts, words }], top: the two parts that move it
//    most, next: { rung, name, need } | null }. Never a currency: nothing is earned, saved up or spent from it.
//  favours: a rolling real week of timestamps — left(list, now, per) / use(list, now, per) (never more than `per`).
//  sponsorships: quote(place, rec, me, now) → { ok, price, why, days } · take(place, rec?, me, text, price, now) → rec ·
//    shown(rec, now) (the misspelt day) · misspell(text). Every sponsorship is a coin SINK: nothing here pays anyone back.
import { WEIGHT as W, RUNGS, FAVOURS, PLACES, SPONSOR, DEALS, JET } from "./data.js";
import { checkText, tidyText, generated, WHY } from "../accounts/rules.js";

const whole = n => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const DAY = 86400000;

// ── THE STANDING ────────────────────────────────────────────────────────────────────────────────────────────────
const WORDS = {
    net: n => n >= 1000 ? `what you own (${Math.round(n / 1000)}k)` : "owning something",
    spent: n => n >= 2000 ? "spending around town" : "spending around town",
    homes: n => `${n} home${n === 1 ? "" : "s"}`,
    shops: n => `${n} shop${n === 1 ? "" : "s"} of your own`,
    cars: n => `${n} car${n === 1 ? "" : "s"}`,
    days: () => "being around",
    warrant: "a warrant on your name",
    scandal: "the story in the paper",
    collections: "the bank's collector calling",
    negNet: "owing more than you have",
};
/** What would move it most when she has nothing yet (the "how" line): the cheapest next things. */
export const HOW = { homes: "buy a home", shops: "open a shop", spent: "spend around town", net: "own more", days: "keep coming back", cars: "buy a car" };
export function rungOf(w) { let r = 0; for (let i = 0; i < RUNGS.length; i++) if (w >= RUNGS[i][0]) r = i; return r; }
export function standing(f = {}) {
    const parts = [];
    const add = (id, pts, words) => { if (pts) parts.push({ id, pts: Math.round(pts * 10) / 10, words }); };
    const net = Number.isFinite(f.net) ? f.net : 0;
    add("net", Math.min(W.net.max, Math.max(0, net) * W.net.per), WORDS.net(net));
    add("spent", Math.min(W.spent.max, whole(f.spent) * W.spent.per), WORDS.spent(whole(f.spent)));
    add("homes", Math.min(W.homes.max, whole(f.homes) * W.homes.per), WORDS.homes(whole(f.homes)));
    add("shops", Math.min(W.shops.max, whole(f.shops) * W.shops.per), WORDS.shops(whole(f.shops)));
    add("cars", Math.min(W.cars.max, whole(f.cars) * W.cars.per), WORDS.cars(whole(f.cars)));
    add("days", Math.min(W.days.max, whole(f.days) * W.days.per), WORDS.days());
    if (f.warrant) add("warrant", -W.warrant, WORDS.warrant);
    if (f.scandalAgo != null && Number.isFinite(f.scandalAgo)) {
        const k = Math.max(0, 1 - whole(f.scandalAgo) / W.scandal.fade);
        if (k > 0) add("scandal", -W.scandal.max * k, WORDS.scandal);
    }
    if (f.collections) add("collections", -W.collections, WORDS.collections);
    if (net < 0) add("negNet", -Math.min(W.negNet.max, -net * W.negNet.per), WORDS.negNet);
    const w = Math.max(0, Math.round(parts.reduce((a, p) => a + p.pts, 0) * 10) / 10);
    const rung = rungOf(w), R = RUNGS[rung];
    // the two that move it most: anything pulling her DOWN first (that's what she'd fix), then the biggest helps
    const down = parts.filter(p => p.pts < 0).sort((a, b) => a.pts - b.pts);
    const up = parts.filter(p => p.pts > 0).sort((a, b) => b.pts - a.pts);
    const top = down.concat(up).slice(0, 2);
    const nx = RUNGS[rung + 1];
    return { w, rung, name: R[1], line: R[2], parts, top, next: nx ? { rung: rung + 1, name: nx[1], need: Math.max(0, Math.ceil((nx[0] - w) * 10) / 10) } : null };
}

/** What she's CALLED is one rung above what she is, for good (fivemin/door.js › gift "rung": a yes or a no, so twice is still one). Only her title and the ladder on her phone and who says hello: a rung opens jobs, votes, the Mayor's
 *  favor and cheaper wheels, and those go by standing(), which this never touches. Whoever's at the top stays there. */
export function titled(st) { const rung = Math.min(RUNGS.length - 1, st.rung + 1); return rung === st.rung ? st : Object.assign({}, st, { rung, name: RUNGS[rung][1] }); }

// ── THE FAVOURS: a rolling real week, capped ────────────────────────────────────────────────────────────────────
/** Timestamps inside the window. */
export const inWeek = (list, now, week = FAVOURS.week) => (Array.isArray(list) ? list.filter(t => Number.isFinite(t) && t <= now && now - t < week) : []);
/** How many are left this week. */
export const left = (list, now, per, week = FAVOURS.week) => Math.max(0, per - inWeek(list, now, week).length);
/** Use one if one's left → the new list (pruned) | null (none left). Never more than `per` in any week. */
export function use(list, now, per, week = FAVOURS.week) {
    const L = inWeek(list, now, week);
    if (L.length >= per) return null;
    L.push(now);
    return L;
}
/** (ci/limits) How many past the week's own ones THIS one would be (0 = one of the free ones). */
export const extra = (list, now, per, week = FAVOURS.week) => Math.max(0, inWeek(list, now, week).length - per + 1);
/** The mayor's price for one more this week: 0 while one's left, then base, 2×base, 4×base… (a sink, never a refund). */
export const againPrice = (list, now, per, base = FAVOURS.mayorAgain, week = FAVOURS.week) => { const k = extra(list, now, per, week); return k ? base * Math.pow(2, k - 1) : 0; };
/** The captain's odds of one more this week: 1 while one's left, then half, a quarter… */
export const againOdds = (list, now, per, half = FAVOURS.captainAgain, week = FAVOURS.week) => Math.pow(half, extra(list, now, per, week));
/** Mark one more used (past the free ones too) → the pruned list. */
export const mark = (list, now, week = FAVOURS.week) => inWeek(list, now, week).concat([now]);
/** When the next one frees up (ms) — 0 = now. */
export function nextFree(list, now, per, week = FAVOURS.week) {
    const L = inWeek(list, now, week).sort((a, b) => a - b);
    return L.length < per ? 0 : L[L.length - per] + week - now;
}
/** The camera ticket the mayor can "lose": the smallest open one (not a summons, not served), owed ≤ max. */
export function loseable(tickets, max = FAVOURS.ticketMax) {
    const ok = (tickets || []).filter(t => t && ["new", "mailed", "late"].includes(t.stage) && t.owed > 0 && t.owed <= max);
    ok.sort((a, b) => a.owed - b.owed);
    return ok[0] || null;
}

// ── THE SPONSORSHIPS ────────────────────────────────────────────────────────────────────────────────────────────
export const placeById = id => PLACES.find(p => p.id === id) || null;
/** The dedication she typed → { text, why } (why = the filter's own words, "" = fine). */
export function dedication(raw) {
    const text = tidyText(raw);
    const k = checkText(text);
    return { text, why: k ? (WHY[k] || WHY.rude) : "" };
}
/** A record: { id, text, by, at, price, tier, fixedAt, rep } (by = an account / player id; "me" = hers, local). */
export function sane(rec) {
    if (!rec || typeof rec !== "object" || typeof rec.text !== "string") return null;
    const P = placeById(rec.id);
    if (!P) return null;
    return { id: P.id, text: String(rec.text).slice(0, 40), by: String(rec.by || ""), at: whole(rec.at), price: whole(rec.price) || P.price, tier: P.tier, rep: !!rec.rep };
}
/** What would it cost her to put her name on `P` now? rec = who's on it (null = nobody), me = her id.
 *  → { ok, price, why: "" | "mine" | "held" | "forever", days (left in the hold) } */
export function quote(P, rec, me, now) {
    if (!P) return { ok: false, price: 0, why: "none", days: 0 };
    if (!rec) return { ok: true, price: P.price, why: "", days: 0 };
    if (rec.by && rec.by === me) return { ok: false, price: 0, why: "mine", days: 0 };
    if (P.forever) return { ok: false, price: 0, why: "forever", days: 0 };
    const until = whole(rec.at) + P.hold * DAY;
    if (now < until) return { ok: false, price: 0, why: "held", days: Math.max(1, Math.ceil((until - now) / DAY)) };
    return { ok: true, price: Math.round(Math.max(P.price, whole(rec.price)) * SPONSOR.outbid / 50) * 50, why: "", days: 0 };
}
/** Her name goes up: the new record (the caller took `price` from her wallet FIRST). Nothing goes back to anyone. */
export function take(P, me, text, price, now) {
    return { id: P.id, text, by: me, at: now, price: whole(price), tier: P.tier, rep: false };
}
/** Spelt wrong the first day: a doubled letter / two swapped (the same mistake every time for the same text). */
export function misspell(text) {
    const s = String(text);
    let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const idx = [];
    for (let i = 1; i < s.length - 1; i++) if (/[a-z]/i.test(s[i]) && /[a-z]/i.test(s[i + 1]) && s[i].toLowerCase() !== s[i + 1].toLowerCase()) idx.push(i);
    if (!idx.length) return s + s.slice(-1);
    const i = idx[h % idx.length];
    return h % 2 ? s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2) : s.slice(0, i + 1) + s[i] + s.slice(i + 1);
}
/** What the plaque says right now (the first real day: misspelt). */
export const shown = (rec, now) => (!rec ? "" : now - whole(rec.at) < SPONSOR.misspeltMs ? misspell(rec.text) : rec.text);
/** A reported plaque's replacement (exactly like a reported username). */
export const replaced = (rnd = Math.random) => `A Friend, ${generated(rnd)}`;

// ── LANDING 3: THE ENVELOPES (a risk, not a button) ─────────────────────────────────────────────────────────────
/** What the envelope costs: a fixed ticket = `cut` of what she owes (≥ min, to the 10) · a variance = its price. Always ≥ 1:
 *  an envelope is never free and never pays. → coins | 0 (no such deal / out of range) */
export function envelope(kind, owed = 0) {
    const D = DEALS[kind];
    if (!D) return 0;
    if (kind === "ticket") { const o = whole(owed); if (!o || o > D.maxOwed) return 0; return Math.max(D.min, Math.round(o * D.cut / 10) * 10); }
    if (kind === "variance") return D.price;
    return 0;
}
/** Decided WHEN she hands it over (r1, r2 in [0, 1) — stored, so a reload never re-rolls it): → { out, outDay }
 *  out = it comes out; outDay = the played day the paper has it (day + outIn), or the day it's safe for good. */
export function fate(kind, day, r1, r2, chance = null) {
    const D = DEALS[kind];
    if (!D) return { out: false, outDay: whole(day) + DEALS.safeAfter };
    const out = r1 < (Number.isFinite(chance) ? chance : D.chance);
    const [a, b] = D.outIn;
    return { out, outDay: whole(day) + (out ? a + Math.min(b - a, Math.floor(r2 * (b - a + 1))) : DEALS.safeAfter) };
}
/** Open envelopes on `played` day → { due: the ones the paper has today, safe: the ones nobody will ever mention, open } */
export function dealsDue(list, played) {
    const due = [], safe = [], open = [];
    for (const d of list || []) {
        if (!d || d.done) continue;
        if (played >= d.outDay) (d.out ? due : safe).push(d); else open.push(d);
    }
    return { due, safe, open };
}
/** Can she hand one over now? → "" | why ("weekly" | "tooMany"). */
export function canDeal(list, kind, now, week = DEALS.week) {
    const L = (list || []).filter(d => d && !d.done);
    if (L.length >= DEALS.max) return "tooMany";
    if ((list || []).some(d => d && d.kind === kind && now - whole(d.at) < week)) return "weekly";
    return "";
}
/** ci/freedom (golden rule 14): the chance THIS envelope comes out — anyone may try (no rung, no weekly lock); what stood
 *  in the way is now risk: a Nobody (below the deal's rung) +`nobody`, the same kind again inside a real week +`again`,
 *  `max` or more envelopes already out +`crowd` — capped at `cap`. Pure: (kind, list, now, rung) → 0..1 */
export function odds(kind, list, now, rung = 0, week = DEALS.week) {
    const D = DEALS[kind];
    if (!D) return 0;
    const X = DEALS.risk || {};
    const L = (list || []).filter(d => d && !d.done);
    let c = D.chance;
    if (D.rung && (rung | 0) < D.rung) c += X.nobody || 0;
    if ((list || []).some(d => d && d.kind === kind && now - whole(d.at) < week)) c += X.again || 0;
    if (L.length >= DEALS.max) c += X.crowd || 0;
    return Math.min(X.cap || 0.9, c);
}
/** The jet's played day: she pays the upkeep if she can; `lapse` unpaid days → it goes back. Pure: → { pay, owing, gone } */
export function jetDay(jet, coins) {
    if (!jet || !jet.owned) return { pay: 0, owing: 0, gone: false };
    if (whole(coins) >= JET.upkeep) return { pay: JET.upkeep, owing: 0, gone: false };
    const owing = whole(jet.owing) + 1;
    return { pay: 0, owing, gone: owing >= JET.lapse };
}
