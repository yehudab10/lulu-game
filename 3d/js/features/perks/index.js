// ─────────────────────────────────────────────────────────────────────────
//  features/perks — ✨ PLACES AND PROPERTY WITH A REAL USE (ci/perks; the owner, 2026-12-04: "Places should have more
//  usefulness. My friend wants to know why he'd ever buy a house or get a room in a hotel").
//
//  The core: timed BOOSTS (data.js › BOOSTS), each wired through a hook another feature already has — nothing here edits
//  their internals:
//    😴 rested   driving's `damage` veto (low priority: a shield goes first) — the next crash costs no heart, then it's used
//    🍽️ fed      a `hud` tick — a lost heart comes back every minute, up to 2
//    ☕ coffee   foot's bounds FAST list — +15 % walking / running
//    😎 charm    garage/buy.js `pay` asks ctx.perks.discount(price) — 10 % off every shop, ≤ 150 off per Charm
//    🕶️ lowkey   law's `copLook` multiplier — a cop's look lands slower
//  Where they come from: her own home (home.js — the bed, the kitchen, the 📦 stash, the 🚓 hide-out), Ima's house (the weak
//  ones), the bar (bar.js — Sol's tips, a round, darts), JFK (jfk.js — duty-free, lay low, long-term parking) and the hotel
//  (ci/hotel calls ctx.perks.stay()). Free ones are once a real day; the rest cost coins; NOTHING here pays coins.
//
//  HUD: a quiet emoji strip inside the coins pill (`hud-secondary` — HUD "Clean" hides it; no new pop-up, no new chip).
//  📱 › 💬 Messages › ✨ Boosts: each boost with its time left + what it does, and 🏠 Take me home (realestate's Go there).
//  Save: store("perks") { on: { id: { until, from, n } }, day: { key: dayKey }, stash: [{ id, from, stolen }], stay, tips }.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import * as H from "../../hud.js";
import { BOOSTS, L, STAY, STASH_MAX, HOME_LINE, LOCAL, FROM } from "./data.js";
// the places (their top level only defines things: what they use from here is read when she gets there)
import { room, hideout, tailed, HOME } from "./home.js";
import { BARX } from "./bar.js";
import { JFKX } from "./jfk.js";

export const S = store("perks", { on: {}, day: {}, stash: [], stay: null, tips: {} });
const now = () => Date.now();
export const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
export const log = [];
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: now() }, d)); if (log.length > 60) log.shift(); };

// ── boosts ──────────────────────────────────────────────────────────────
/** Is boost `id` on right now? */
export function has(id) { const b = S.on[id]; return !!(b && b.until > now()); }
/** Give boost `id` for `mins` real minutes (default: the data's) from `from` — an active one is topped up, never shortened. */
export function give(id, { mins, from = "", quiet = false } = {}) {
    const def = BOOSTS[id];
    if (!def || dina()) return false;
    const m = mins != null ? mins : def.mins, until = now() + m * 60000;
    const b = S.on[id];
    if (b && b.until > now()) { b.until = Math.max(b.until, until); b.from = from || b.from; }
    else S.on[id] = { until, from, n: 0 };
    saveSoon();
    note("give", { id, mins: m, from });
    emit("perks:give", { id, mins: m, from });
    if (!quiet) H.toast(fill(L.got, def), "gold", { key: "perks:" + id });
    tickStrip(true);
    return true;
}
export function clear(id) { if (!S.on[id]) return false; delete S.on[id]; saveSoon(); note("clear", { id }); tickStrip(true); return true; }
/** The boosts on now: [{ id, emoji, name, left (s), does, from }] */
export function list() {
    const t = now(), out = [];
    for (const id of Object.keys(BOOSTS)) { const b = S.on[id]; if (b && b.until > t) out.push({ id, emoji: BOOSTS[id].emoji, name: BOOSTS[id].name, left: Math.ceil((b.until - t) / 1000), does: BOOSTS[id].does, from: b.from || "" }); }
    return out;
}
/** A once-a-real-day key: true the first time today (and marks it), false after. peek: don't mark. */
export function once(key, peek = false) {
    const d = dayKey();
    if (S.day[key] === d) return false;
    if (!peek) { S.day[key] = d; saveSoon(); }
    return true;
}

// 😴 rested — the next hit is forgiven (after any shield: priority below them all)
hook("damage", info => {
    if (!has("rested") || (info && info.source === "train")) return undefined;
    const G = ctx.G;
    clear("rested");
    if (G) { G.invT = Math.max(G.invT || 0, 1.4); G.invSoft = true; }
    H.toast(L.shrug, "gold", { key: "perks:rested" });
    note("rested", { why: info && info.why });
    return false;
}, -20);
// 🍽️ fed — a heart back every minute (≤ 2 a meal), only out in the world
let fedT = 0;
function fedTick(dt) {
    if (!has("fed")) { fedT = 0; return; }
    const G = ctx.G, b = S.on.fed, def = BOOSTS.fed;
    if (!G || !(ctx.state === "playing" || ctx.state === "footRun") || ctx.paused || G.hearts >= G.maxHearts || G.hearts <= 0 || (b.n | 0) >= def.heals) { fedT = 0; return; }
    if ((fedT += dt) < def.every) return;
    fedT = 0;
    b.n = (b.n | 0) + 1; saveSoon();
    heal(1);
    H.toast(L.healed, "pink", { key: "perks:fed" });
    note("fed", { n: b.n });
}
// 🕶️ low profile — law's copLook multiplier
hook("copLook", () => (has("lowkey") ? BOOSTS.lowkey.look : 1));
// ☕ coffee — foot's FAST list (bounds.js)
on("boot", () => { try { const B = ctx.foot && ctx.foot.bounds; if (B && B.fast) B.fast.push(() => (has("coffee") ? BOOSTS.coffee.mul : 1)); } catch (e) { console.warn("[perks] coffee", e); } });
// 😎 charm — garage/buy.js asks at the till
// 🏘️ the LOCALS' PRICE (ci/places2 — why own a home in each town): at any till in a town where she owns a home, LOCAL.pct
// off (≤ LOCAL.cap a buy), on top of Charm. The town she's standing in (ctx.town), her homes from realestate.
/** The town she's in, if she owns a home there ("" otherwise). */
export function localTown() {
    const T = ctx.town;
    if (!T || !T.active || !T.id || dina()) return "";
    return myHomes().some(h => !h.seized && !h.lost && String(h.id).split(":")[0] === T.id) ? T.id : "";
}
const SPLIT = { charm: 0, local: 0 };
export function discount(price) {
    SPLIT.charm = SPLIT.local = 0;
    if (!(price > 0)) return 0;
    if (has("charm")) { const b = S.on.charm, def = BOOSTS.charm; SPLIT.charm = Math.max(0, Math.min(Math.round(price * def.pct), def.cap - (b.n | 0))); }
    if (localTown()) SPLIT.local = Math.max(0, Math.min(LOCAL.cap, Math.round(price * LOCAL.pct)));
    return SPLIT.charm + SPLIT.local;
}
export function discounted(off) {
    if (!(off > 0)) return;
    const c = Math.min(off, SPLIT.charm), l = Math.min(off - c, SPLIT.local), b = S.on.charm;
    SPLIT.charm = SPLIT.local = 0;
    if (c > 0 && b) { b.n = (b.n | 0) + c; saveSoon(); }
    if (c > 0 || l > 0) H.toast(c > 0 && l > 0 ? fill(L.bothOff, { n: c + l }) : c > 0 ? fill(L.charmOff, { n: c }) : fill(L.localOff, { n: l }), "gold", { key: "perks:charm" });
    note(c > 0 ? "charm" : "local", { off, c, l });
}

// ── the HUD strip (inside the coins pill) ───────────────────────────────
css("perks", `
.pill .perk-strip { font-size: 13px; letter-spacing: 1px; margin-left: 2px; padding-left: 6px; border-left: 1px solid rgba(0,0,0,.15); line-height: 1; }
.pill .perk-strip:empty { display: none; }
body.tv .pill .perk-strip { font-size: 20px; }
.lp-perk small { display: block; opacity: .85; }
`);
const ST = { el: null, txt: null, t: 0 };
function tickStrip(force = false) {
    if (!ST.el || !ST.el.isConnected) {
        const c = document.getElementById("coins"), pill = c && c.parentElement;
        if (!pill) return;
        ST.el = document.createElement("span");
        ST.el.className = "perk-strip hud-secondary";
        pill.appendChild(ST.el);
        ST.txt = null;
    }
    const bs = dina() ? [] : list(), txt = bs.map(b => b.emoji).join("");
    if (txt !== ST.txt || force) {
        ST.txt = txt; ST.el.textContent = txt;
        // (ci/places2: where each one came from — the strip's tooltip + its spoken label)
        const why = bs.map(b => `${b.emoji} ${b.name}${b.from ? " — from " + fromName(b.from) : ""}`).join(" · ");
        if (why) { ST.el.title = why; ST.el.setAttribute("aria-label", why); } else { ST.el.removeAttribute("title"); ST.el.removeAttribute("aria-label"); }
    }
}
/** A boost's `from` in plain words ("bakery" → "the bakery"). */
export const fromName = f => FROM[f] || String(f || "");
hook("hud", dt => {
    fedTick(dt);
    if ((ST.t += dt) < 0.5) return;
    ST.t = 0;
    tickStrip();
});

// ── 📱 Messages › ✨ Boosts ─────────────────────────────────────────────
const mmss = s => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : s >= 60 ? `${Math.ceil(s / 60)} min` : `${s}s`);
function myHomes() { try { return (ctx.realestate && ctx.realestate.owned && ctx.realestate.owned()) || []; } catch (e) { return []; } }
/** The home "🏠 Take me home" goes to: the one her days start at, else the first she bought. */
export function homeId() {
    const hs = myHomes().filter(h => !h.seized && !h.lost);
    if (!hs.length) return null;
    const st = ctx.home && ctx.home.startAt;
    return (st && hs.find(h => h.id === st.key) ? st.key : hs[0].id);
}
function pinHtml() {
    const bs = list();
    let h = bs.length ? bs.map(b => `<div class="btn lp-row lp-perk"><span class="lp-av">${b.emoji}</span><span class="lp-tx"><b>${b.name} · ${mmss(b.left)}</b><small>${b.does}${b.from ? ` · from ${fromName(b.from)}` : ""}</small></span></div>`).join("")
        : `<p class="lp-empty">${L.none}</p>`;
    const id = homeId();
    if (id) h += `<button class="btn lp-row perk-home"><span class="lp-av">🏠</span><span class="lp-tx"><b>${L.home}</b><small>${(ctx.realestate.goBlock && ctx.realestate.goBlock(id)) || "a soft cut to your front door"}</small></span></button>`;
    else h += `<p class="lp-note">${HOME_LINE}</p>`;
    if (S.stash.length) h += `<p class="lp-fine">📦 Stash: ${S.stash.length}/${STASH_MAX}</p>`;
    return h;
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "perks", order: 55, visible: () => !dina(),
            row: () => { const bs = list(); return { icon: "✨", color: "#8E24AA", title: L.pinTitle, sub: bs.length ? bs.map(b => `${b.emoji} ${mmss(b.left)}${b.from ? ` (${fromName(b.from)})` : ""}`).join(" · ") : "none right now" }; },
            render(el, api) {
                el.innerHTML = pinHtml();
                const b = el.querySelector(".perk-home");
                if (b) b.addEventListener("click", () => { const id = homeId(); if (id && ctx.realestate.goTo(id) === "" && api && api.close) api.close(); else if (api) api.refresh(); });
            } });
    } catch (e) { console.warn("[perks] phone", e); }
});

// ── the hotel (ci/hotel) ────────────────────────────────────────────────
/**
 * A night somewhere that isn't her own home — ci/hotel's room: everything a night in her own home gives. → true
 *   place  "hotel" (any id: it's the key `inStay` checks)   tier 1–3 (STAY: how long she's rested)   nights ≥ 1
 * Rested (by tier) + breakfast (Fed), the stash + the hide-out reachable from that room until checkout (`room(rt, spots)`
 * puts the bed / stash hotspots in it; `hideout()` cools the cops), and her day can start there (`startAt`, a
 * ctx.home.startAt record — ci/hotel builds it, the town home-start contract: { town, door, face, label, key }).
 */
export function stay({ place = "hotel", tier = 1, nights = 1, startAt = null } = {}) {
    if (dina()) return false;
    const T = STAY[Math.max(1, Math.min(3, tier | 0))] || STAY[1];
    S.stay = { place, tier: tier | 0, until: now() + Math.max(1, nights | 0) * 86400000 };
    saveSoon();
    give("rested", { mins: T.rested, from: place });
    if (T.fed) give("fed", { from: place, quiet: true });
    if (startAt && ctx.home && ctx.home.setStartAt) { try { ctx.home.setStartAt(startAt); } catch (e) { console.warn("[perks] stay startAt", e); } }
    note("stay", { place, tier, nights });
    emit("perks:stay", { place, tier, nights });
    return true;
}
/** Is she checked in at `place` right now? */
export const inStay = (place = null) => !!(S.stay && S.stay.until > now() && (!place || S.stay.place === place));

ctx.perks = {
    give, has, list, clear, once, stay, inStay, discount, discounted, BOOSTS, room, hideout, tailed, localTown, fromName,
    /** What a home of her own gives, in a few plain words (the realtor's card). */
    homeLine: () => (ctx.purpose && ctx.purpose.on && ctx.purpose.homeLine ? ctx.purpose.homeLine(HOME_LINE) : HOME_LINE),
    get stash() { return S.stash.map(x => Object.assign({}, x)); },
    debug: { S, log, HOME, BARX, JFKX, fedTick, dayKey, tickStrip, reset() { S.on = {}; S.day = {}; S.stash = []; S.stay = null; S.tips = {}; saveSoon(); tickStrip(true); } },
};
