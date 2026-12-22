// ─────────────────────────────────────────────────────────────────────────
//  features/adspend — 💡 WHO IS ON THE SCREENS of Times Square-ish (roadmap 85 B, ci/adspend). The owner, 2026-12-22: "the ads that are shown
//  are based on the company sizes and how much they could afford to advertise".
//
//   data.js   the companies, prices, lines · rules.js all of it as PURE functions (the auction, the figures, her ad's quality)
//   mordy.js  the man on the plaza who sells the screens · studio.js the screen where she puts her ad together · art.js the shops' drawings
//   boss.js   the ad budget as a decision in the meeting room · net.js + server/ads.mjs players' ads for everybody (WORLD.ads)
//
//  The companies are a function of the world's clock and the shared tape: the same square on every phone, no messages.
//  ctx.adspend = { on, board(), ads(), quote(tier), buy({ tier, code, envelope }), margin(), cards(n, seed), fame(), debug }
//    margin()  what her orders' margin is multiplied by while her ads are up (playershops/orders.js asks; ≥ 1)
//  Events: adspend:up { ad } · adspend:result { ad, kind } · adspend:caught { ad, fine } · adspend:over { ad }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { store, saveNow, wallet } from "../../core/save.js";
import { secs, SOURCE } from "../timessq/state.js";
import { ADS, L as TL } from "../timessq/data.js";
import { SCREENS } from "../timessq/layout.js";
import { ART } from "./art.js";
import { face } from "../timessq/art.js";
import { SPONSOR } from "../banter/ads.js";
import { SWITCH, COMPANIES, TIERS, TASTE, CROOK, WEEK, DAY, HOUR, L, NIGHT, FACE } from "./data.js";
import * as R from "./rules.js";
import { ADSPEND } from "../corporate/rules.js";
import * as N from "./net.js";
import "./mordy.js";       // (these two read this file only when they are called)
import "./night.js";
import { bossTick } from "./boss.js";

const ID = "adspend";
/** ads: hers [{ id, tier, code, at, until, paid, w, q, crook: [kinds], ran, told, srv, co? }] · ran: how often a code ran · heat { n, w } · met */
export const S = store(ID, { ads: [], ran: {}, heat: { n: 0, w: 0 }, n: 0, met: 0 });
if (!Array.isArray(S.ads)) S.ads = [];
S.ads = S.ads.filter(a => a && TIERS[a.tier] && R.decode(a.code) && a.until > a.at).slice(-12);
export const V = { off: 0, rev: 0, show: null, log: [], t: 0, syncAt: 0 };
export const live = () => SWITCH.on && ctx.enabled(ID) && !(ctx.G && ctx.G.mode === "dina") && !!(ctx.timessq && ctx.timessq.on);
export const now = () => secs() * 1000 + V.off;
const pickOf = (a, k) => a[Math.floor(R.h01(k) * a.length) % a.length];

// ── what the screens show (timessq/state.js › SOURCE) ──
const BASE = new Map(ADS.map(a => [a.id, a]));
let adsW = -1, adsL = null;
/** The companies' ads this week: their picture and colours, the week's line. */
export function weekAds(T = now()) { const w = R.weekOf(T); if (w !== adsW) { adsW = w; adsL = COMPANIES.map((c, i) => Object.assign({}, BASE.get(c.id), { line: c.lines[(w + i) % c.lines.length] })); } return adsL; }
/** Everybody's bookings: the relay's while it answers (hers that it doesn't know yet beside them), else her own. */
export function bookings() { const mine = S.ads.map(a => Object.assign({}, a, { id: a.srv || a.id })); const known = new Set(N.NV.list.map(b => b.id)); return N.NV.list.concat(mine.filter(a => !known.has(a.id))); }
const up = T => R.upNow(bookings(), T);
SOURCE.by = {
    ads: () => (live() ? weekAds() : null),
    key: () => (live() ? `${Math.floor(now() / HOUR)}:${V.rev}:${N.NV.rev}:${Math.floor(now() / 600000)}:${V.show && V.show.until > now() ? 1 : 0}${V.swap && V.swap.until > now() ? 1 : 0}` : ""),
    rota(n) {
        if (!live()) return null;
        const T = now(), mine = new Map(), ups = up(T); for (const b of ups) { const d = R.decode(b.code); if (d.id) mine.set(d.id, d); }
        const W = new Map(weekAds(T).map(a => [a.id, a])), out = R.rotaNow(R.place(R.turnsAt(T), ups), n).map(id => (id ? mine.get(id) || W.get(id) || null : null));
        // (just bought: it is up there now, not in a minute's time)
        if (V.show && V.show.until > T) out[SCREENS.findIndex(s => s.id === V.show.screen)] = V.show.ad;
        if (V.swap && V.swap.until > T) out[SCREENS.findIndex(s => s.id === V.swap.screen)] = V.swap.ad;      // (night.js)
        return out;
    },
    news: () => (live() ? headlines() : null),
};
/** What the news band says of the week's advertising. */
export function headlines(T = now()) {
    const out = [], say = (k, c) => out.push(L.news[k].replace("{CO}", c.name.toUpperCase())), w = R.weekOf(T);
    for (const c of COMPANIES) { const h = R.healthAt(c, Math.floor(T / HOUR) * HOUR).why; if (h === "trouble" || h === "bust") say("dark", c); else if (h === "fresh") say("fresh", c); }
    for (const c of COMPANIES) { const r = R.campaign(c, w, T); if (r && T - r.at < 2 * DAY && r.kind !== "meh" && c.t && Math.abs(r.z) > 1) say(r.kind, c); }
    if (V.swap && V.swap.until > T) out.unshift(NIGHT.L.news);
    const b = R.boardAt(T)[0]; if (b && b.turns) say("top", R.byId(b.id));
    return out.slice(0, 4);
}
/** What people on the plaza say about it (timessq/crowd.js picks from this list): who's gone, whose ad they love, hers. */
let put = [];
function street() {
    const C = TL.crowd, T = Math.floor(now() / HOUR) * HOUR, w = R.weekOf(T), next = [];
    if (live()) {
        for (const c of COMPANIES) { const h = R.healthAt(c, T).why; if (h === "trouble" || h === "bust") next.push(pickOf(L.street.dark, `st:${c.id}:${w}`).replace("{co}", c.name)); }
        const hot = COMPANIES.map(c => [c, R.campaign(c, w, T) || R.campaign(c, w - 1, T)]).filter(x => x[1] && x[1].kind !== "meh").sort((a, b) => Math.abs(b[1].z) - Math.abs(a[1].z)).slice(0, 2);
        for (const [c, r] of hot) next.push(pickOf(L.street[r.kind], `st:${c.id}:${w}`).replace("{co}", c.name));
        if (S.ads.some(a => !a.co && a.until > now())) next.push(...L.street.mine);
    }
    for (const l of put) { const i = C.indexOf(l); if (i >= 0) C.splice(i, 1); }
    C.push(...next); put = next;
}

// ── her own ad ──
/** Her shops' kinds (the first = the one Mordy means), her good name with customers, is one of them on the Exchange? */
export function business() {
    const P = ctx.playershops, list = P && P.mine && ctx.enabled("playershops") ? P.mine() : []; let rep = 1, listed = false;
    try { rep = P.orders.rep().mult; } catch (e) { /* */ } try { const l = ctx.ipo && ctx.ipo.on && ctx.ipo.listing(); listed = !!(l && l.t && l.state !== "delisted"); } catch (e) { /* */ }
    return { kinds: [...new Set(list.map(s => s.kind).filter(k => R.decode(`${k}-0-0-0-0-0`)))], rep, listed, n: list.length };
}
export const mineUp = (T = now()) => S.ads.filter(a => a.until > T);
export function quote(tier) { const T = now(); return R.priceOf(tier, bookings().filter(b => b.tier === tier && b.until > T).length, business().listed); }
/** Which screen a booking of hers is on (its first), or null. */
export function screenOf(ad) { const T = now(), L1 = R.place(SCREENS.map(() => [null, null, null]), up(T)), d = R.decode(ad.code), k = L1.findIndex((s, i) => TIERS[ad.tier].on.includes(SCREENS[i].id) && s.includes(d.co || d.id)); return k < 0 ? TIERS[ad.tier].on[0] : SCREENS[k].id; }
function put1(ad) {
    S.ads.push(ad); if (S.ads.length > 12) S.ads.splice(0, S.ads.length - 12);
    S.ran[ad.code] = (S.ran[ad.code] || 0) + 1; { const K = Object.keys(S.ran); if (K.length > 40) delete S.ran[K[0]]; }
    V.rev++; const d = R.decode(ad.code); V.show = { until: now() + 45000, screen: screenOf(ad), ad: d.co ? weekAds().find(a => a.id === d.co) : d };
    saveNow(); street(); if (ctx.timessq.redress) ctx.timessq.redress();
    emit("adspend:up", { ad }); sync(); return ad;
}
/** She rents a screen for a week. o: { tier, code, envelope } → { ok, ad } | { ok: false, why, price } */
export function buy({ tier, code, envelope = false } = {}) {
    if (!live()) return { ok: false, why: "off" };
    const d = R.decode(code); if (!d || d.co || !TIERS[tier]) return { ok: false, why: "ad" };
    if (!business().kinds.includes(d.kind)) return { ok: false, why: "shop" };
    const price = envelope ? quote("small") + CROOK.cash : quote(tier); if (wallet.coins < price || !wallet.spend(price)) return { ok: false, why: "coins", price };
    const T = now(), id = "a" + (++S.n) + "_" + Math.floor(T / 1000).toString(36), w = R.weekOf(T), ran = S.ran[code] || 0, crook = [...(d.crook ? [d.crook] : []), ...(envelope ? ["envelope"] : [])];
    const ad = { id, tier: envelope ? "big" : tier, code, at: T, until: T + WEEK, paid: price, w, ran, crook, q: +R.qualityOf({ code, w, seed: id, rep: business().rep, ran }).toFixed(3), told: false, srv: "" };
    V.log.push({ ev: "buy", id, tier, price }); return { ok: true, ad: put1(ad), price };
}
/** A company she runs takes a screen (boss.js): its own picture, its own money. */
export function buyFor(coAd, tier, look = "") { const T = now(), id = "c" + (++S.n) + "_" + Math.floor(T / 1000).toString(36); if (!live()) return null; return put1({ id, tier, code: "co-" + coAd + look, at: T, until: T + WEEK, paid: 0, w: R.weekOf(T), ran: 0, crook: [], q: 0, told: true, co: coAd, srv: "" }); }
/** How known she is: the theater's fame + her own ads that were hits these last weeks. */
export function fame() { let f = 0; try { f = ctx.broadway && ctx.broadway.fame ? +ctx.broadway.fame() || 0 : 0; } catch (e) { /* */ } const w = R.weekOf(now()); return Math.max(0, Math.min(100, f + FACE.hit * (S.hits || []).filter(h => w - h < FACE.weeks).length)); }
export const faceOffer = () => (live() ? R.faceOffer(R.weekOf(now()), fame(), S.gigs || []) : null);
/** She gives the company a look: → { pay, good } and her face is on its wall for the week. */
export function faceDone(pose) { const o = faceOffer(); if (!o) return null; const k = (pose - o.want + 3) % 3, pay = Math.round(o.pay * FACE.fit[k]); (S.gigs || (S.gigs = [])).push(R.weekOf(now())); S.gigs = S.gigs.slice(-12); wallet.add(pay); const a = buyFor(o.co, "big", "-f" + pose); emit("adspend:face", { co: o.co, pay }); return { pay, good: k < 2, ad: a }; }
/** The companies' cards for the inside of a train (features/subway): n of this week's, the biggest spenders the likeliest → [{ lines: [name, line], bg, fg, draw(g, w, h) }]. */
export function cards(n = 6, seed = "") { if (!live()) return []; const T = now(), L = R.boardAt(T).filter(b => b.turns).map(b => [b, Math.sqrt(b.spent) * (0.3 + R.h01(`card:${seed}:${R.weekOf(T)}:${b.id}`))]).sort((a, b) => b[1] - a[1]).slice(0, n), W = weekAds(T); return L.map(([b]) => { const a = W.find(x => x.id === b.id); return { lines: [a.name, a.line], bg: a.c1, fg: a.ink, draw: (g, w, h) => { g.save(); g.fillStyle = a.c1; g.fillRect(0, 0, w, h); face(g, a, "wide", h * 2, h); g.translate(h * 2, 0); face(g, a, "line", w - h * 2, h); g.restore(); } }; }); }
/** Her orders' margin × this (≥ 1). */
export function margin() { if (!live()) return 1; const T = now(); return R.liftOf([...S.ads.filter(a => !a.co && a.until > T && a.at <= T), ...(V.nightAd && V.nightAd.until > T ? [{ tier: "big", q: 0.8 }] : [])]); }
/** What her ads add to an order right now, in whole percent. */
export const percent = () => Math.round((margin() - 1) * 100);

async function sync() { V.syncAt = Date.now(); for (const a of S.ads) if (!a.srv && a.until > now()) { const r = await N.put(a); if (r && r.ok && r.id) { a.srv = r.id; saveNow(); await N.pull(true); V.rev++; } } }
const text = (from, msg, emoji, color) => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from, emoji, color, msg, thread: from, need: true, dur: 5 }); } catch (e) { /* no phone here */ } };
/** The Commission, the shop next door, Mordy's boss: what she did comes back. */
function caught(a) {
    const kind = a.crook.includes("envelope") && !R.decode(a.code).crook ? "envelope" : R.decode(a.code).crook || "envelope", fine = Math.min(wallet.coins, R.fineOf(a.paid)), w = R.weekOf(now());
    if (fine > 0) wallet.spend(fine);
    S.heat = { n: 0, w }; a.found = kind;
    if (kind === "envelope") a.tier = "small"; else a.until = Math.min(a.until, a.at + TASTE.first);
    N.down(a); a.srv = ""; V.rev++; if (kind === "envelope") sync();
    text(kind === "envelope" ? L.who : L.commission, L.caught[kind](fine), kind === "envelope" ? "📺" : "📜", "#B71C1C");
    if (kind !== "envelope" && ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(["FALSE ADVERTISING"]); } catch (e) { /* */ }
    if (ctx.react && ctx.react.did) try { ctx.react.did("adLie", { crooked: 1 }, [], "shops"); } catch (e) { /* */ }
    emit("adspend:caught", { ad: a, fine, kind });
}
/** The figures of her ads as they come in, the ones that ran out. */
export function settle() {
    const T = now(); let ch = false;
    for (const a of S.ads.slice()) {
        if (!a.told && T >= a.at + TASTE.first) {
            a.told = true; ch = true;
            if (a.crook.length) { const h = R.heatAt(S.heat, a.w); if ((V.force != null ? V.force : R.h01("adfound:" + a.id)) < R.oddsOf(a.crook, h)) caught(a); else S.heat = { n: h + a.crook.length, w: a.w }; }
            if (a.until > T) { a.kind = R.verdict(a.q); if (a.kind === "hit") S.hits = [...(S.hits || []), R.weekOf(T)].slice(-8); text(L.who, L.result[a.kind](Math.round((R.liftOf([a]) - 1) * 100)), "📺", "#D81B60"); emit("adspend:result", { ad: a, kind: a.kind }); }
        }
        if (a.until <= T) { S.ads.splice(S.ads.indexOf(a), 1); ch = true; V.rev++; if (!a.co && !a.found) text(L.who, L.over, "📺", "#D81B60"); emit("adspend:over", { ad: a }); }
    }
    if (ch) { saveNow(); street(); }
}

let streetH = -1;
hook("hud", dt => {
    if ((V.t -= dt || 0.016) > 0) return; V.t = 4;
    if (!live()) { if (put.length) street(); return; }
    try {
        if (S.ads.length && !ctx.dialogOpen) settle();
        if (S.boss && S.boss.length && !ctx.dialogOpen) bossTick();
        const h = Math.floor(now() / HOUR); if (h !== streetH) { streetH = h; street(); }
        if (ctx.timessq.debug.T.near) N.pull().then(() => { if (N.NV.on && Date.now() - V.syncAt > 300000 && S.ads.some(a => !a.srv && a.until > now())) sync(); });
    } catch (e) { if (!V.err) { V.err = String((e && e.stack) || e).slice(0, 400); console.error("[adspend]", e); } }
});
on("boot", () => {
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "FALSE ADVERTISING", name: "FALSE ADVERTISING (FORTY FEET TALL)", weight: 1,
        cop: ["The sign says 'doctors'. Plural. We couldn't find ONE.", "It was forty feet tall, ma'am. We read it from the car."],
        lulu: ["It was a FIGURE of speech! A forty-foot figure!", "Nobody believes signs! Do people believe SIGNS?"],
        defense: "Your Honour, nobody who saw this ad became taller. Therefore nobody was misled. I rest." });
    try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "adspend", order: 63, visible: () => live() && S.ads.some(a => !a.co),
        row: () => { const a = S.ads.filter(x => !x.co).slice(-1)[0], d = R.decode(a.code), left = Math.max(1, Math.ceil((a.until - now()) / DAY)); return { icon: "📺", color: "#D81B60", title: "My ad in Times Square-ish", sub: `${d.name} · ${left} ${left === 1 ? "day" : "days"} left · orders +${percent()}%` }; },
        render: el => import("./studio.js").then(m => m.phonePage(el)) }); } catch (e) { console.warn("[adspend] phone", e); }
});

// 🛣️ the same ad on the highway: her own while it's up, else the week's biggest spender
SPONSOR.by = () => {
    if (!live()) return null;
    const T = now(), mine = S.ads.filter(a => !a.co && a.until > T).slice(-1)[0], b = mine ? null : R.boardAt(T).find(x => x.turns), ad = mine ? R.decode(mine.code) : b && weekAds(T).find(a => a.id === b.id); if (!ad) return null;
    return { key: "sponsor:" + ad.id + ":" + ad.line, bg: ["#FFFFFF", "#FFF3E0"], ink: "#212121", accent: ad.c1, art: g => { g.fillStyle = ad.c2; g.fillRect(-170, -170, 340, 340); g.scale(108, 108); (ART[ad.art] || ART.blank)(g); }, head: ad.name, sub: ad.line, small: "As seen in Times Square-ish",
        react: mine ? ["That's MY ad! On the HIGHWAY!", "I know them. I AM them."] : ["They're on every wall in Manhattan too.", "How much does a company like that MAKE?"] };
};
ADSPEND.by = (co, day, income) => (SWITCH.on && ctx.timessq && ctx.timessq.on ? R.booksAds(co, day, income) : null);
ctx.adspend = {
    get on() { return live(); },
    board: () => R.boardAt(now()), ads: () => mineUp().map(a => Object.assign({}, a)), quote, buy, margin, cards, fame,
    debug: { S, V, faceOffer, faceDone, R, N, NV: N.NV, SWITCH, settle, street, headlines, bookings, business, screenOf, sync, buyFor, live, now, bossTick, put: () => put.slice() },
};
