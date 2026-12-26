// ─────────────────────────────────────────────────────────────────────────
//  features/scandal — 📰 SCANDALS (roadmap 67, ci/scandal; the owner 2026-12-08 + 2026-12-21: "66 and 67 should be added
//  and Incooperated with existing game features"). Plan: 3d/docs/next/ci-scandal.md. Switch: data.js › SWITCH (?scandal=0).
//
//  ONE scandal engine, entered through power's door: `ctx.power.scandal(story?)` (with no story it does what it always did
//  — her standing drops — and a story about her is recorded here). Never a second standing, never a second paper.
//  A story LEAKS (the corner office's file, the mayor's chain's "spill", the paving photo; slice 2: a secretary), RUNS where
//  people already read + hear the news (the Shmooze's A-frame — careers/newsboard.js › FRONT; the 📱 group chat — react's
//  CHAT_EXTRA; KVETCH 1450 — ctx.hustle.radio.topical; passers-by on foot), has CONSEQUENCES through each owner's own hook
//  (ctx.scandal.under(id) → the person's line: power's mayor favours + envelopes; a company's books + its ticker; a react
//  deed on the official's group; a warrant) and a WAY BACK (time, the apology tour, a bigger story on page one).
//  NPC officials get stories on their own: the WORLD's, seeded by the world's date (rules.js › worldStories — the same
//  for every player, 0 messages: golden rule 11 (a)). The ones she causes are hers (her save).
//
//  ctx.scandal { on, stories(), front(), under(id), open(story), learn(who, from), held(), use(key, how), today(), debug }
//  Events: scandal:open {id, who, by} · scandal:stage {id, stage} · scandal:learn {key, who} · scandal:use {key, how, wrong}
// ─────────────────────────────────────────────────────────────────────────
import { restWord } from "../seasons/restword.js";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { LIFE } from "../town/life.js";
import { CHAT_EXTRA } from "../react/index.js";
import * as NB from "../careers/newsboard.js";
import { SWITCH, OFFICIALS, LINES, STORY, PAY, RECALL } from "./data.js";
import * as R from "./rules.js";
import * as RCL from "./recall.js";
import * as SHR from "./shared.js";

// ── the switch (power's way) ─────────────────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("scandal");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bscandal\b/.test(Q);

export const S = store("scandal", { v: 1, played: 0, day: null, mine: [], held: [], used: {}, uses: {}, fx: {}, n: 0 });
for (const k of ["mine", "held"]) if (!Array.isArray(S[k])) S[k] = [];
for (const k of ["used", "uses", "fx"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};

export const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 80) LOG.shift(); };
export const FORCE = { holy: null, wday: null, roll: null, month: null };
const PEND = { careers: null };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
const abroad = () => !!(ctx.region && ctx.region.abroad);
function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
const pick = a => a[Math.floor(Math.random() * a.length)];
const roll = () => (FORCE.roll != null ? FORCE.roll : Math.random());
const fill = (t, o, extra = {}) => String(t).replace(/\{o\}/g, o.name).replace(/\{s\}/g, o.short).replace(/\{r\}/g, o.rival || "").replace(/\{d\}/g, o.deputy || "").replace(/\{h\}/g, extra.h || "");

// ── the two clocks: the world's day (world stories, the same everywhere) + her played days (hers) ──
const wdate = () => (ctx.worldDate ? ctx.worldDate() : new Date());
export const worldDay = () => (FORCE.wday != null ? FORCE.wday : (d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5))(wdate()));
const month = () => (FORCE.month != null ? FORCE.month : (d => `${d.getFullYear()}-${d.getMonth() + 1}`)(wdate()));
const realDay = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
function newDay(d = realDay()) { if (S.day === d) return false; S.day = d; S.played++; saveSoon(); return true; }
export const today = () => ({ w: worldDay(), p: S.played });
const dayOf = s => (s.clock === "p" ? S.played : worldDay());

// ── the stories ──────────────────────────────────────────────────────────
/** Every story that could be warm now: the world's + hers. */
export function stories() {
    if (!live()) return [];
    return R.worldStories(worldDay()).concat(S.mine);
}
const official = who => (who === "lulu" ? { name: herName(), short: herName(), rival: "", deputy: "" } : OFFICIALS[who] || { name: who, short: who });
/** The front page today → { s, o, head, stage, heat } | null */
export function frontNow() {
    const s = R.front(stories(), today());
    if (!s) return null;
    const d = dayOf(s);
    return { s, o: official(s.who), head: s.head, stage: R.stage(s, d), heat: R.heat(s, d) };
}
/** Is this official under fire today? → the line his people say | "". id = an OFFICIALS id or "mayor:<town>". */
export function under(id) {
    if (!live()) return "";
    let who = id;
    if (/^mayor:/.test(id)) { const town = id.slice(6); who = Object.keys(OFFICIALS).find(k => OFFICIALS[k].town === town && OFFICIALS[k].under === "favours") || ""; }
    if (!who || !OFFICIALS[who]) return "";
    const hit = stories().find(s => s.who === who && R.underFire(s, dayOf(s)));
    if (!hit) return "";
    const o = OFFICIALS[who], f = LINES.under[o.under];
    return f ? f(o, o.deputy || "") : "";
}

/** Open a story (power's door, a leak, a found-out path). story: { who, dirt?, size?, solid?, src?, by?, head? } → the story */
export function open(story = {}) {
    if (!live()) return null;
    const who = story.who || "lulu";
    const size = Math.max(1, Math.min(3, story.size | 0 || 2));
    if (who === "lulu" && !story.head && PEND.careers) { story = Object.assign({}, story, PEND.careers); PEND.careers = null; }
    const head = story.head || (who === "lulu" ? pick(LINES.her)(herName().toUpperCase()) : (OFFICIALS[who] ? `${OFFICIALS[who].name.toUpperCase()} IN HOT WATER` : "SCANDAL"));
    const s = { id: `m${++S.n}`, who, dirt: story.dirt || "", size, solid: story.solid !== false, src: story.src || "power", by: story.by || "", clock: "p", d0: S.played, head: String(head).slice(0, 140), back: null, at: Date.now() };
    S.mine.push(s);
    while (S.mine.length > STORY.keep) S.mine.shift();
    saveSoon();
    note("open", { id: s.id, who, src: s.src, by: s.by });
    emit("scandal:open", { id: s.id, who, by: s.by, src: s.src });
    tick(true);
    return s;
}

// ── dirt she holds (the 🗞️ notice row) ───────────────────────────────────
/** What she knows and hasn't decided about yet. */
export const held = () => S.held.filter(h => !S.used[h.key]);
/** She learns a piece of dirt on `who` (an OFFICIALS id) → the dirt | null (none left this world-month). */
export function learn(who, from = "file") {
    if (!live() || !OFFICIALS[who]) return null;
    const m = month();
    const all = R.dirtOf(who, m).filter(d => !S.used[d.key] && !S.held.some(h => h.key === d.key));
    if (!all.length) return null;
    const d = all[Math.floor(roll() * all.length) % all.length];
    const h = { key: d.key, who, id: d.id, size: d.size, solid: d.solid, what: d.what, head: d.head, from, d: S.played, m };
    S.held.push(h);
    while (S.held.length > 12) S.held.shift();
    saveSoon();
    // a listed company: she now knows something the market doesn't (trading on it = finance's insider trading)
    const t = tickerOf(who);
    if (t) { try { ctx.stocks.know(t, "scandal:" + d.id); } catch (e) { /* */ } }
    note("learn", { key: d.key, who, from });
    emit("scandal:learn", { key: d.key, who, from });
    return h;
}
function tickerOf(who) {
    const co = OFFICIALS[who] && OFFICIALS[who].co;
    if (!co || !ctx.stocks || !ctx.stocks.on || !ctx.stocks.tickers) return "";
    try { const r = ctx.stocks.tickers().find(x => x.co === co); return r ? (r.t || r.id || "") : ""; } catch (e) { return ""; }
}
/** Use what she knows: how = "tip" | "rival" | "hush" | "keep" → { ok, line, r } */
export function use(key, how) {
    const h = S.held.find(x => x.key === key);
    if (!live() || !h || S.used[key]) return { ok: false, line: "" };
    if (how !== "keep" && holy()) return { ok: false, line: restWord("Nobody's printing anything on Shabbos. Nobody's BUYING anything on Shabbos. Ask after.") };
    const o = OFFICIALS[h.who];
    const mk = h.m || month(), U = S.uses[mk] || (S.uses[mk] = { rival: 0, hush: 0 });
    for (const k of Object.keys(S.uses)) if (k !== mk) delete S.uses[k];
    const r = R.useDirt(how, h, U[how] | 0, roll(), roll());
    if (how in U) U[how]++;
    S.used[key] = how;
    let line = "";
    if (r.paid > 0) wallet.add(r.paid);
    if (r.fine > 0) { const n = Math.min(r.fine, wallet.coins | 0); if (n > 0) wallet.spend(n); }
    if (r.charge) { try { ctx.law && ctx.law.addWarrant && ctx.law.addWarrant(r.charge); } catch (e) { /* */ } }
    const G = o.group || "street";
    const did = (k, m, w = []) => { try { ctx.react && ctx.react.did && ctx.react.did(k, m, w, G); } catch (e) { /* */ } };
    if (how === "tip") { line = r.libel ? LINES.said.tipWrong(r.fine) : h.solid ? LINES.said.tipYes(r.paid) : LINES.said.tipYes(r.paid) + " " + LINES.said.tipShakyRan(); did("scandal:tip", r.libel ? { trusted: -1 } : { trusted: 1 }, ["kvetchman"]); }
    if (how === "rival") { line = r.wrong ? LINES.said.rivalBad(o, r.fine) : LINES.said.rivalOk(o, r.paid); did("scandal:sold", r.wrong ? { crooked: 1, trusted: -1 } : { crooked: 1 }); }
    if (how === "hush") { line = r.wrong ? LINES.said.hushBad(o) : LINES.said.hushOk(o, r.paid); did("scandal:hush", r.wrong ? { crooked: 2, feared: 1, trusted: -1 } : { crooked: 2, feared: 1 }); }
    if (how === "keep") { line = LINES.said.keep(o); did("scandal:keep", { trusted: 1 }); }
    if (r.runs) open({ who: h.who, dirt: h.id, size: h.size, solid: h.solid && !r.libel, src: how === "tip" ? "leak" : how, by: "lulu", head: h.head });
    if (r.named) { const n = herName().toUpperCase(); scandalHer({ size: Math.max(2, h.size), src: "hush", head: `${n} ASKED ${o.short.toUpperCase()} FOR "SOMETHING TO KEEP QUIET" — HE CALLED THE PRECINCT` }); }
    saveSoon();
    note("use", { key, how, paid: r.paid, fine: r.fine, wrong: r.wrong });
    emit("scandal:use", { key, how, wrong: !!r.wrong, paid: r.paid, fine: r.fine });
    return { ok: true, line, r };
}
/** A story about HER goes through power's door (her standing drops there; the door opens the story here). */
function scandalHer(story) {
    try { if (ctx.power && ctx.power.on && ctx.power.scandal) return ctx.power.scandal(Object.assign({ who: "lulu" }, story)); } catch (e) { /* */ }
    return open(Object.assign({ who: "lulu" }, story));
}

// ── her own: how hot she is, what it costs her, the way back ──
/** Her hottest running story's heat (0–1): the co-op board reads it (highlife), her shop's customers feel it (playershops). */
export function herHeat() {
    if (!live()) return 0;
    let h = 0;
    for (const s of S.mine) if (s.who === "lulu") h = Math.max(h, R.heat(s, S.played));
    return h >= STORY.gone ? h : 0;
}
/** Her shop's orders: the margin's share while she's in the paper (1 = nobody minds). */
export const shoppers = () => 1 - STORY.shoppers * herHeat();
const herRunning = () => S.mine.filter(s => s.who === "lulu" && R.heat(s, S.played) >= STORY.gone);
/** The way back for one of her stories: "sorry" (KVETCH: the way back starts today) · "amends" (a sink × size: it cools
 *  more, react generous) · "low" (nothing — time). → the line */
export function way(id, how) {
    const s = S.mine.find(x => x.id === id && x.who === "lulu");
    if (!live() || !s) return "";
    const W = LINES.way;
    if (how === "sorry") {
        if (s.back != null) return W.done;
        s.back = S.played; saveSoon();
        try { ctx.react && ctx.react.did && ctx.react.did("scandal:sorry", { trusted: 1 }, ["kvetchman"], "street"); } catch (e) { /* */ }
        emit("scandal:way", { id, how });
        return W.sorrySaid;
    }
    if (how === "amends") {
        if (s.amend) return W.done;
        const n = STORY.amends * s.size;
        if ((wallet.coins | 0) < n || !wallet.spend(n)) return W.broke(n);
        s.amend = 1; if (s.back == null) s.back = S.played; saveSoon();
        try { ctx.react && ctx.react.did && ctx.react.did("scandal:amends", { generous: 1 }, ["kvetchman"], "street"); } catch (e) { /* */ }
        emit("scandal:way", { id, how });
        return W.amendsSaid(n);
    }
    return W.lowSaid;
}

// ── consequences, once each, through the owners' hooks (checked every 2 s; a story first seen late gets only what's left) ──
function applyStage(s) {
    const d = dayOf(s), st = R.stage(s, d);
    if (!st || st === "gone") { if (st === "gone" && !S.fx[s.id]) { S.fx[s.id] = { gone: 1 }; saveSoon(); } return; }
    const F = S.fx[s.id] || (S.fx[s.id] = {});
    const o = OFFICIALS[s.who];
    if (!F.b) {
        F.b = 1;
        if (o && o.co && d - s.d0 <= 2) {
            try { ctx.corp && ctx.corp.effect && ctx.corp.effect(o.co, { rep: -5 * s.size }, "scandal"); } catch (e) { /* */ }
            const t = tickerOf(s.who);
            if (t) { try { ctx.stocks.move(t, -0.02 * s.size, "scandal:" + (s.dirt || s.id), { src: "scandal" }); } catch (e) { /* */ } }
        }
        if (s.who === "lulu" && d - s.d0 <= 2) {
            // the town reads it (a deed about HER: the street trusts her less) · her company, if she runs one, feels it
            try { ctx.react && ctx.react.did && ctx.react.did("scandal:her", { trusted: -1 }, ["kvetchman"], "street"); } catch (e) { /* */ }
            try {
                const j = ctx.corp && ctx.corp.job && ctx.corp.job();
                if (j && j.rung >= 4 && j.co) {
                    ctx.corp.effect(j.co, { rep: -4 * s.size }, "scandal:ceo");
                    const T = ctx.stocks && ctx.stocks.on && ctx.stocks.tickers ? ctx.stocks.tickers().find(x => x.co === j.co) : null;
                    if (T) ctx.stocks.move(T.t, -0.015 * s.size, "scandal:ceo", { src: "scandal" });
                }
            } catch (e) { /* */ }
        }
        if (s.by === "lulu" || s.who === "lulu") inbox(s, "breaks");
        emit("scandal:stage", { id: s.id, stage: "breaks" });
    }
    if ((st === "hearing" || st === "back") && !F.h) {
        F.h = 1;
        const v = R.verdict(s);
        if (o && o.co && v !== "cleared") { try { ctx.corp && ctx.corp.effect && ctx.corp.effect(o.co, { rep: v === "aside" ? -6 : -2 }, "hearing"); } catch (e) { /* */ } }
        if (s.by === "lulu" && o) inbox(s, "hearing");
        emit("scandal:stage", { id: s.id, stage: "hearing", verdict: v });
    }
    saveSoon();
}
function inbox(s, phase) {
    const o = official(s.who);
    const msg = phase === "breaks" ? `PAGE ONE: ${s.head}` : fill(LINES.hearing[R.verdict(s)], o);
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: LINES.paper, emoji: "🗞️", color: "#37474F", msg, thread: LINES.paper, need: true }); } catch (e) { /* */ }
}
let tT = 0;
function tick(force) {
    if (!live()) return;
    for (const s of stories()) { const F = S.fx[s.id]; if (!F || !F.h) applyStage(s); }
    // forget the effects of world stories long gone (the save stays small)
    if (force !== true) for (const k of Object.keys(S.fx)) if (/^w/.test(k) && !stories().some(s => s.id === k)) delete S.fx[k];
}
hook("hud", dt => {
    if (!live() || (tT += dt) < 2) return;
    tT = 0;
    if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay();
    try { tick(); } catch (e) { console.warn("[scandal] tick", e); }
    try { RCL.tick(); } catch (e) { console.warn("[scandal] recall", e); }
    try { SHR.tick(); } catch (e) { console.warn("[scandal] shared", e); }
});

// ── where it RUNS ────────────────────────────────────────────────────────
// 1. the Shmooze's A-frame (careers/newsboard.js asks FRONT after her own byline)
if (NB.FRONT) NB.FRONT.push(() => {
    const f = frontNow();
    if (!f || holy()) return null;
    const st = f.stage;
    if (st === "hearing" || st === "back") { const o = official(f.s.who); const v = R.verdict(f.s); return { head: fill(LINES.hearing[v], o).replace(/["“”]/g, "").toUpperCase().slice(0, 90), by: LINES.by, column: false }; }
    return { head: f.head, by: LINES.by, column: false };
});
// 2. the 📱 group chat's paper line (react)
CHAT_EXTRA.push(day => {
    const f = frontNow();
    if (!f) return [];
    const o = official(f.s.who);
    const text = f.stage === "back" ? fill(pick(LINES.back), o) : `🗞️ ${LINES.paper.toUpperCase()}, page one: ${f.head}`;
    return [{ day, who: "kvetchman", text, paper: true }];
});
// 3. KVETCH 1450 AM: Dr. Feh's callers have opinions (only the talk station, now and then)
function topical(st) {
    if (!live() || !st || st.id !== "talk" || Math.random() > 0.35) return null;
    const f = frontNow();
    if (!f) return null;
    const o = official(f.s.who);
    if (f.stage === "back") return fill(pick(LINES.back), o);
    if (f.stage === "hearing") return fill(LINES.hearing[R.verdict(f.s)], o);
    return fill(pick(LINES.radio), o, { h: f.head });
}
let radioHooked = false;
const hookRadio = () => { if (!radioHooked && ctx.hustle && ctx.hustle.radio && typeof ctx.hustle.radio.topical === "function") { radioHooked = true; ctx.hustle.radio.topical(topical); } };
on("boot", () => { hookRadio(); setTimeout(hookRadio, 0); });
on("run:start", hookRadio);
// 4. the street: a passer-by near her on foot says it (power's way; one line now and then; no bubble over another)
let stT = 0, stNext = 50;
hook("hud", dt => {
    if (!live() || (stT += dt) < stNext) return;
    stT = 0; stNext = 45 + Math.random() * 50;
    if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || abroad() || ctx.dialogOpen || holy()) return;
    const f = frontNow();
    if (!f || f.heat < 0.25) return;
    const me = ctx.foot && ctx.foot.pos;
    if (!me || !ctx.foot.say) return;
    let best = null, bd = 9;
    for (const r of LIFE.people || []) {
        const ob = r && r.p && r.p.obj;
        if (!ob || !ob.visible) continue;
        const dd = Math.hypot(ob.position.x - me.x, ob.position.z - me.z);
        if (dd < bd) { bd = dd; best = ob; }
    }
    if (!best) return;
    const o = official(f.s.who);
    const shop = (() => { try { return ctx.playershops && ctx.playershops.mine && ctx.playershops.mine().length > 0; } catch (e) { return false; } })();
    const line = f.s.who === "lulu" ? pick(shop && Math.random() < 0.5 ? LINES.shopStreet : LINES.herStreet)(herName()) : fill(f.stage === "back" ? pick(LINES.back) : pick(LINES.street), o);
    try { ctx.foot.say(best, line, 2.8); note("street", { id: f.s.id }); } catch (e) { /* */ }
});

// ── 📱 one notice: what she knows (the four choices) + her story while it runs ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const mineRunning = () => S.mine.filter(s => (s.by === "lulu" || s.who === "lulu") && R.heat(s, S.played) >= STORY.gone);
function choices(h) {
    const o = OFFICIALS[h.who], mk = h.m || month(), U = S.uses[mk] || { rival: 0, hush: 0 };
    return [
        { how: "tip", label: LINES.opts.tip(R.feeOf("tip", h), h.solid) },
        { how: "rival", label: LINES.opts.rival(o, R.feeOf("rival", h), LINES.odds(R.odds("rival", U.rival))), arm: true },
        { how: "hush", label: LINES.opts.hush(o, R.feeOf("hush", h), LINES.odds(R.odds("hush", U.hush))), arm: true },
        { how: "keep", label: LINES.opts.keep },
    ];
}
function render(el) {
    const hs = held(), run = mineRunning();
    let h = "";
    for (const x of hs) {
        const o = OFFICIALS[x.who];
        h += `<div class="lp-note">🗞️ ${esc(LINES.held(o, x.what))} <small>${esc(x.solid ? LINES.solid : LINES.shaky)}</small></div>`;
        h += choices(x).map(c => `<button class="btn lp-row" data-sc="${esc(x.key)}" data-how="${c.how}"${c.arm ? ' data-arm="1"' : ""}><span class="lp-tx"><b>${esc(c.label)}</b></span></button>`).join("");
    }
    for (const s of run) {
        h += `<div class="lp-note">📰 <b>${esc(s.head)}</b> <small>${esc(R.stage(s, S.played) === "back" || s.back != null ? "Fading. Give it time." : "On page one.")}</small></div>`;
        if (s.who !== "lulu") continue;
        const W = LINES.way;
        try { if (ctx.playershops && ctx.playershops.mine && ctx.playershops.mine().length && shoppers() < 0.98) h += `<p class="lp-fine">${esc(LINES.shopRow(shoppers()))}</p>`; } catch (e) { /* */ }
        for (const l of RCL.herLines()) h += `<p class="lp-fine">${esc(l)}</p>`;
        if (s.back == null) h += `<button class="btn lp-row" data-way="${s.id}" data-how="sorry"><span class="lp-tx"><b>${esc(W.sorry)}</b></span></button>`;
        if (!s.amend) h += `<button class="btn lp-row" data-way="${s.id}" data-how="amends"><span class="lp-tx"><b>${esc(W.amends(STORY.amends * s.size))}</b></span></button>`;
    }
    h += `<p class="lp-fine" id="scSaid"></p>`;
    el.innerHTML = h || `<p class="lp-fine">Nothing in the paper about anyone you know.</p>`;
    el.querySelectorAll("[data-way]").forEach(b => b.addEventListener("click", () => {
        const line = way(b.dataset.way, b.dataset.how);
        render(el);
        const p = el.querySelector("#scSaid");
        if (p && line) p.textContent = line;
    }));
    el.querySelectorAll("[data-sc]").forEach(b => b.addEventListener("click", () => {
        if (b.dataset.arm === "1" && b.dataset.armed !== "1") { b.dataset.armed = "1"; const t = b.querySelector("b"); if (t) t.textContent += " · tap again"; return; }
        const r = use(b.dataset.sc, b.dataset.how);
        render(el);
        const p = el.querySelector("#scSaid");
        if (p && r.line) p.textContent = r.line;
    }));
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.add) return;
        ctx.phone.add({ kind: "notice", id: "scandal", order: 57,
            visible: () => live() && !abroad() && (held().length > 0 || mineRunning().length > 0),
            row: () => {
                const hs = held();
                if (hs.length) { const o = OFFICIALS[hs[hs.length - 1].who]; return { icon: "🗞️", color: "#37474F", title: `You know something about ${o.short}`, sub: "Give it to the paper, sell it, or keep it", badge: hs.length }; }
                const s = mineRunning().slice(-1)[0];
                return { icon: "📰", color: "#37474F", title: s && s.who === "lulu" ? "You're in the paper" : "Your story's in the paper", sub: s ? s.head : "" };
            },
            render });
    } catch (e) { console.warn("[scandal] phone", e); }
    // 📜 a recall petition she may sign (recall.js): ONE notice row while there is one
    try {
        if (!ctx.phone || !ctx.phone.add) return;
        ctx.phone.add({ kind: "notice", id: "recall", order: 56,
            visible: () => RCL.petitions().length > 0,
            row: () => { const x = RCL.petitions()[0]; return { icon: "📜", color: "#1565C0", title: RECALL.lines.row(x ? x.n : "").replace(/^📜 /, ""), sub: x ? x.h : "" }; },
            render: renderRecall });
    } catch (e) { console.warn("[scandal] recall row", e); }
});
function renderRecall(el) {
    const L = RECALL.lines;
    let h = "";
    for (const x of RCL.petitions()) {
        h += `<div class="lp-note"><b>${esc(L.row(x.n))}</b> <small>${esc(x.h)}</small></div>`;
        const more = [x.s ? L.sorry : "", x.a ? L.amends : "", L.names(x.count)].filter(Boolean).join(" ");
        if (more) h += `<p class="lp-fine">${esc(more)}</p>`;
        if (!x.signed) h += `<button class="btn lp-row" data-rc="${esc(x.town)}"><span class="lp-tx"><b>${esc(L.sign)}</b></span></button>`;
        else h += `<p class="lp-fine">${esc(L.signed(0))}</p>`;
    }
    h += `<p class="lp-fine" id="rcSaid"></p>`;
    el.innerHTML = h;
    el.querySelectorAll("[data-rc]").forEach(b => b.addEventListener("click", async () => {
        if (b.disabled) return; b.disabled = true;
        const line = await RCL.sign(b.dataset.rc);
        renderRecall(el);
        const p = el.querySelector("#rcSaid");
        if (p && line) p.textContent = line;
    }));
}

// ── where a LEAK comes from (the existing found-out paths; nothing edited in their features) ──
// the corner office's file (corporate): she read the boss's file → dirt on that CEO
const BOSS = { aba: "gelt", nebech: "plotkin", shtark: "shtark", paving: "feldstein" };
on("corp:file", e => { if (live() && e && BOSS[e.co]) learn(BOSS[e.co], "file"); });
// the mayor's small wrong favour (react's chain): she tells Yenta → the town's mayor is in the paper, and she caused it
on("react:choice", e => {
    if (!live() || !e || e.id !== "mayorPaper" || e.key !== "spill") return;
    const town = (ctx.town && ctx.town.active && ctx.town.id) || "midwood";
    const who = town === "lakewood" ? "kugelman" : "marxdani";
    const d = R.dirtOf(who, month()).find(x => !S.used[x.key]) || R.dirtOf(who, month())[0];
    if (d) { S.used[d.key] = "whistle"; open({ who, dirt: d.id, size: 2, solid: true, src: "whistle", by: "lulu", head: d.head }); }
});
// the paving photo (cityhall's story): to the paper → Old Feldstein's company is on page one
on("cityhall:story", e => {
    if (!live() || !e || e.step !== 3 || e.how !== "paper") return;
    const d = R.dirtOf("feldstein", month()).find(x => x.id === "bid");
    open({ who: "feldstein", dirt: "bid", size: 2, solid: true, src: "photo", by: "lulu", head: d ? d.head : "" });
});

// careers' own scandals (ci/careers part 4: a family exposed, a player cop's bad arrest, a judge on the take) — careers
// calls power.scandal() itself; this gives that story its headline (or opens one when power is off)
on("careers:scandal", e => {
    if (!live() || !e || !LINES.careers[e.kind]) return;
    const head = LINES.careers[e.kind](herName());
    const s = S.mine.slice().reverse().find(x => x.who === "lulu" && x.src === "power" && x.d0 === S.played && Date.now() - (x.at || 0) < 5000);
    if (s) { s.head = head; s.src = "careers:" + e.kind; saveSoon(); return; }
    // (the event came first: power's story, when it comes this moment, takes this headline; none → open it here)
    PEND.careers = { head, src: "careers:" + e.kind };
    setTimeout(() => { if (PEND.careers && PEND.careers.head === head) { PEND.careers = null; open({ who: "lulu", size: 2, src: "careers:" + e.kind, head }); } }, 0);
});

// ── the service ──────────────────────────────────────────────────────────
ctx.scandal = {
    get on() { return live(); },
    stories, front: frontNow, under, open, learn, held, use, today, herHeat, shoppers, way,
    OFFICIALS,
    debug: {
        S, LOG, FORCE, R, SWITCH, tick, newDay, topical, worldDay, recall: RCL.recallDebug, shared: SHR.sharedDebug,
        on(v = true) { SWITCH.on = !!v; },
        days(n = 1) { S.played += n; S.day = null; saveSoon(); return S.played; },
        reset() { S.played = 0; S.day = null; S.mine = []; S.held = []; S.used = {}; S.uses = {}; S.fx = {}; S.n = 0; LOG.length = 0; FORCE.holy = null; FORCE.wday = null; FORCE.roll = null; FORCE.month = null; saveSoon(); },
    },
};
RCL.wire({ S, live, herRunning: () => herRunning() });
SHR.wire({ live, herRunning: () => herRunning() });
