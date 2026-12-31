// ─────────────────────────────────────────────────────────────────────────
//  features/power — 🎩 WEALTH BECOMES POWER (roadmap 58, ci/power; the owner 2026-12-06). Plan + decisions:
//  3d/docs/next/ci-power.md. Behind its own switch (data.js › SWITCH; ?power=1).
//
//  ONE standing — "how big is she" — derived from what the game already counts (rules.js › standing: net worth from
//  ctx.bank.worth(), homes, cars, her shops, lifetime spend, played days, her record). Never a currency, never a bar: it
//  shows as how PEOPLE treat her, plus one modest row in 📱 (her rung + the two things that would move it most). It can
//  go down (a warrant, debt, a scandal). Nobody is locked out of anything that was there before for being poor.
//
//  LANDING 1 — CONNECTIONS (ctx.connect rows + small hooks; every favour capped and a THING, never coins):
//   • rung 1+  the bartender's "the usual" (connect row, the bar)
//   • rung 2+  Captain Ostrow: a 2nd petty strike → one more warning instead of a chase (law/cops.js › notice asks
//              ctx.power.pass), 2 a real week — never a real chase, a warrant or court
//   • rung 3+  📞 Contacts › the Mayor's office: ONE favour a real week from a short menu — a permit waved through
//              (cityhall permits.wave), a camera ticket "lost" (cameras.lose, ≤ 150 owed, never a summons), a ribbon she
//              cuts (cityhall cutRibbon({hers})) + the town's welcome line names her for a day (town/index.js asks welcome)
//              · the hotel desk's "the usual"
//   • rung 4+  people greet her by name on the street (town/life.js people) · Sal shows her a car first (greet:sal)
//   • rung 5   the maître d' holds a table (the bar)
//  LANDING 2 — HER NAME ON THINGS: plaques.js.
//  Off: the switch, Dina's mode, abroad (the favours are US things; ctx.region), Shabbos / Yom Tov (no favours asked).
//
//  ctx.power { on, standing(), facts(), rung, favours(), pass(charge), welcome(town), mayor(kind), plaques…, debug }
//  Events: power:rung {rung, was} · power:favour {kind} · power:pass {charge}
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, shared, wallet } from "../../core/save.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { LIFE } from "../town/life.js";
import { SWITCH, RUNGS, OPENS, FAVOURS as F, MAYOR_LINES as ML, CAPTAIN } from "./data.js";
import * as R from "./rules.js";
import * as PL from "./plaques.js";
import * as DLS from "./deals.js";
import * as JT from "./jet.js";
import { STORY, DEAL_LINES, NEIGHBOR as NB } from "./data.js";
import { gift } from "../fivemin/door.js";

// ── the switch (the bank's way) ──────────────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("power");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
// (other features' tests: off unless asked — ?power=1 or &enable=…power… named explicitly, never by "all")
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bpower\b/.test(Q);

export const S = store("power", { v: 1, spent: 0, day: null, played: 0, mayor: [], captain: [], ribbon: null, scandal: -1, rung: 0, plaques: {}, hidden: {}, edits: {} });
for (const k of ["mayor", "captain"]) if (!Array.isArray(S[k])) S[k] = [];
for (const k of ["plaques", "hidden", "edits"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
if (typeof S.spent !== "number" || !(S.spent >= 0)) S.spent = 0;

export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 60) LOG.shift(); };
export const FORCE = { holy: null, clock: null, roll: null };
export const now = () => (FORCE.clock ? FORCE.clock() : Date.now());
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
export const abroad = () => !!(ctx.region && ctx.region.abroad);
export function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
/** Her name on a plaque / in a speech: her username, else "Lulu". */
export const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
const pick = a => a[Math.floor(Math.random() * a.length)];

// ── what she spends (her wallet's spends — never a deposit to her own account, never a bet's stake) ──
on("wallet", e => { if (live() && e && e.delta < 0) { S.spent += -e.delta; saveSoon(); } });
const unspend = n => { if (n > 0) { S.spent = Math.max(0, S.spent - n); saveSoon(); } };
on("bank:move", e => { if (e && e.k === "dep") unspend(e.n | 0); });
on("casino:bet", e => { if (e) unspend(e.bet | 0); });
on("lottery:buy", e => { if (e) unspend(e.price | 0); });

// ── the played-day clock (only days she plays count) ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
function newDay(d = today()) {
    if (S.day === d) return false;
    S.day = d; S.played++; saveSoon();
    // (landing 3: the paper has an envelope that came out · the jet's hangar bill)
    try { DLS.dayTick(); } catch (e) { console.warn("[power] deals", e); }
    try { JT.dayTick(); } catch (e) { console.warn("[power] jet", e); }
    return true;
}

// ── THE STANDING: the facts from what the game counts ──
export function facts() {
    const f = { net: 0, spent: S.spent, homes: 0, shops: 0, cars: 0, days: S.played, warrant: false, scandalAgo: S.scandal >= 0 ? S.played - S.scandal : null, collections: false };
    try {
        if (ctx.bank && ctx.bank.worth) {
            const w = ctx.bank.worth();
            f.net = w.net || 0;
        }
    } catch (e) { /* no bank */ }
    try { f.homes = ctx.realestate && ctx.realestate.owned ? ctx.realestate.owned().length : 0; } catch (e) { /* */ }
    try { f.cars = Math.max(0, ((shared.get().ownedSkins) || []).length - 1); } catch (e) { /* (the starting car doesn't count) */ }
    try { f.shops = ctx.playershops && ctx.playershops.mine ? ctx.playershops.mine().length : 0; } catch (e) { /* */ }
    try { f.warrant = ((shared.get().wanted) || []).length > 0; } catch (e) { /* */ }
    try { const bf = ctx.bank && ctx.bank.on && ctx.bank.facts ? ctx.bank.facts() : null; f.collections = !!(bf && bf.collections); } catch (e) { /* */ }
    if (FORCE.facts) Object.assign(f, FORCE.facts);
    return f;
}
FORCE.facts = null;
let stCache = null, stAt = -1;
/** Her standing now (cached for half a second). */
export function standing() {
    const t = now();
    if (stCache && t - stAt < 500 && !FORCE.facts) return stCache;
    stCache = R.standing(facts()); stAt = t;
    return stCache;
}
export const rung = () => (live() ? standing().rung : 0);
/** …and what she's called: the same, or one above it (rules.js › titled). For words only; whatever a rung opens asks rung(). */
export const title = () => (gift("rung") ? R.titled(standing()) : standing());

// ── 📱 one modest row: her rung + the two things that would move it most ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function pinHtml() {
    const s = title(), nx = s.next;
    let h = `<div class="pw-card"><div class="pw-hat">${icon("hat")}</div><div class="pw-who"><b>${esc(s.name)}</b><small>${esc(s.line)}</small></div></div>`;
    const ladder = RUNGS.map((r, i) => `<span class="pw-step${i <= s.rung ? " on" : ""}${i === s.rung ? " me" : ""}" title="${esc(r[1])}"></span>`).join("");
    h += `<div class="pw-ladder" aria-hidden="true">${ladder}</div>`;
    if (s.top.length) h += s.top.map(p => `<div class="btn lp-row nonav pw-why" style="pointer-events:none"><span class="lp-av">${icon(p.pts < 0 ? "warn" : "up")}</span><span class="lp-tx"><b>${esc(p.words[0].toUpperCase() + p.words.slice(1))}</b><small>${p.pts < 0 ? "pulls you down" : "helps the most"}</small></span></div>`).join("");
    else h += `<p class="lp-empty">Nobody knows you yet. Buy a home, open a shop, be around.</p>`;
    if (nx && OPENS[nx.rung]) h += `<p class="lp-fine">Next: ${nx.rung > s.rung ? esc(nx.name) + " — " : ""}${esc(OPENS[nx.rung])}.</p>`;
    const mine = PL.mine();
    if (mine.length) h += `<p class="lp-fine">Your name is on ${mine.map(m => esc(m.room)).join(" · ")}.</p>`;
    return h;
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "power", order: 57.5, visible: () => live() && !abroad(),
            row: () => { const s = title(); return { icon: "🎩", color: "#4E342E", title: "Who you are in town", sub: s.name }; },
            render(el) { el.innerHTML = pinHtml(); } });
    } catch (e) { console.warn("[power] phone", e); }
});

// ── the rung changes: a person notices, never a toast with a number ──
let rungT = 0;
hook("hud", dt => {
    if (!live() || (rungT += dt) < 2) return;
    rungT = 0;
    if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay();
    const r = standing().rung;
    if (r !== S.rung) { const was = S.rung; S.rung = r; saveSoon(); note("rung", { r, was }); emit("power:rung", { rung: r, was }); }
});

// ── 🚓 Captain Ostrow: a second petty strike → one more warning (law/cops.js › notice asks), 2 a real week ──
/** Would the captain let this one go? → his line (and one of the week's used) | "". Never mid-chase: law only asks on a
 *  petty strike (amount < 1), never for a reckless one, a hit, a warrant or court. */
export function pass(charge) {
    if (!live() || abroad() || rung() < F.captainRung) return "";
    // (roadmap 67: Internal Affairs is in his drawers — no extra warnings while he's in the paper)
    try { if (ctx.scandal && ctx.scandal.under && ctx.scandal.under("ostrow")) return ""; } catch (e) { /* */ }
    // (ci/limits: past the week's two he MAY still — odds halving each time; when he won't, the law is the law)
    const odds = R.againOdds(S.captain, now(), F.captainPerWeek);
    //  (he counts the ones he DIDN'T let go too — every strike he sees this week makes the next less likely)
    if (odds < 1 && !((FORCE.roll != null ? FORCE.roll : Math.random()) < odds)) { S.captain = R.mark(S.captain, now()); saveSoon(); return ""; }
    S.captain = R.mark(S.captain, now()); saveSoon();
    note("pass", { charge, again: odds < 1 });
    emit("power:pass", { charge });
    return pick(odds < 1 ? CAPTAIN.again : CAPTAIN.warn);
}

// ── 📞 the Mayor's office (a contact from rung 3; ONE favour a real week from a short menu — golden rule 13) ──
const townId = () => (ctx.town && ctx.town.active && ctx.town.id) || "midwood";
const mayorName = (town = townId()) => { try { return (ctx.cityhall && ctx.cityhall.mayor && ctx.cityhall.mayor(town).short) || "the mayor"; } catch (e) { return "the mayor"; } };
/** What the mayor can do right now: [{ kind, label, ok, why }] (each row always shown; a blocked one says why). */
export function favours() {
    const out = [];
    const perm = (() => { try { return (ctx.cityhall && ctx.cityhall.permits && ctx.cityhall.permits.open()) || []; } catch (e) { return []; } })();
    out.push({ kind: "permit", label: ML.rows.permit, ok: perm.length > 0, why: perm.length ? "" : ML.permitNone });
    const tk = (() => { try { return R.loseable(ctx.cameras ? ctx.cameras.tickets() : []); } catch (e) { return null; } })();
    out.push({ kind: "ticket", label: ML.rows.ticket, ok: !!tk, why: tk ? "" : ML.ticketNone });
    out.push({ kind: "ribbon", label: ML.rows.ribbon, ok: !(S.ribbon && S.ribbon.pending), why: S.ribbon && S.ribbon.pending ? ML.ribbonDone : "" });
    return out;
}
export const mayorLeft = () => R.left(S.mayor, now(), F.mayorPerWeek);
/** Ask the mayor for `kind` → the line he says back (and the week's favour used when it worked). */
export function mayor(kind, opts = {}) {
    if (!live() || abroad()) return "";
    if (holy()) return ML.shabbos;
    // (roadmap 66: a meeting his secretary booked — the price was the wait or the scheduling fund, not who she is)
    if (rung() < F.mayorRung && !(opts && opts.meeting)) return ML.notYet;
    // (roadmap 67: the mayor is in the paper this week → his office says no, in a person's words)
    try { const u = ctx.scandal && ctx.scandal.under ? ctx.scandal.under("mayor:" + townId()) : ""; if (u) return u; } catch (e) { /* */ }
    // (ci/limits: past the week's one, another favour costs a donation to the re-election fund — doubling; a pure sink)
    const price = R.againPrice(S.mayor, now(), F.mayorPerWeek);
    const f = favours().find(x => x.kind === kind);
    if (!f) return "";
    if (!f.ok) return f.why;
    if (price) { if (wallet.coins < price || !wallet.spend(price)) return ML.againBroke(price); }
    let line = "";
    if (kind === "permit") {
        const g = ctx.cityhall.permits.wave && ctx.cityhall.permits.wave();
        if (!g) return ML.permitNone;
        line = ML.permitDone(g.form || "permit");
    } else if (kind === "ticket") {
        const t = R.loseable(ctx.cameras.tickets());
        const n = t && ctx.cameras.lose ? ctx.cameras.lose(t.id) : 0;
        if (!n) return ML.ticketNone;
        line = ML.ticketDone(n);
    } else if (kind === "ribbon") {
        S.ribbon = { pending: true, town: townId(), at: 0, name: "" };
        line = ML.ribbonDone;
    }
    S.mayor = R.mark(S.mayor, now());
    if (price) line = ML.again(price) + " " + line;
    saveSoon();
    note("favour", { kind });
    emit("power:favour", { kind });
    return line;
}
function mayorRender(el) {
    const s = title(), left = mayorLeft(), friend = rung() >= F.mayorRung;
    // (ci/freedom: anyone may call — a Nobody gets the aide and his envelope, not the mayor's favours: the office SAYS why)
    let h = friend ? `<div class="lp-note">${icon("crown")} <b>${esc(ML.name)}</b> — ${esc(mayorName())}'s office. ${left ? "One favor this week." : "You've had this week's favor."}</div>`
        : `<div class="lp-note">${icon("crown")} <b>${esc(ML.name)}</b> — "${esc(DEAL_LINES.aideNobody)}"</div>`;
    if (holy()) h += `<p class="lp-fine">${esc(ML.shabbos)}</p>`;
    else if (friend) for (const f of favours()) {
        const price = left ? 0 : R.againPrice(S.mayor, now(), F.mayorPerWeek), dis = !f.ok || (price && wallet.coins < price);
        h += `<button class="btn lp-row${dis ? " pw-dim" : ""}" data-fav="${f.kind}"><span class="lp-tx"><b>${esc(f.label)}</b><small>${esc(!f.ok ? f.why : price ? ML.againRow(price) : "ask the mayor")}</small></span></button>`;
    }
    // (landing 3: the aide's envelope — its price and its odds on the row)
    if (!holy()) h += DLS.rowsHtml("mayor");
    h += `<p class="lp-fine" id="pwSaid"></p><p class="lp-fine">${esc(s.name)} · the mayor's friends get one favor a week.</p>`;
    el.innerHTML = h;
    DLS.bind(el, () => mayorRender(el), line => { const p = el.querySelector("#pwSaid"); if (p && line) p.textContent = line; });
    el.querySelectorAll("[data-fav]").forEach(b => b.addEventListener("click", () => {
        const line = mayor(b.dataset.fav);
        mayorRender(el);
        const p = el.querySelector("#pwSaid");
        if (p && line) p.textContent = `${mayorName()}: “${line}”`;
    }));
}
on("boot", () => {
    try {
        if (ctx.community && ctx.community.addContact) ctx.community.addContact({ id: "mayor", icon: "🎩", name: ML.name, tag: ML.tag, color: "#4E342E", render: mayorRender,
            when: () => live() && !abroad() });          // (ci/freedom: anyone can call; the favours are for the mayor's friends)
    } catch (e) { console.warn("[power] contact", e); }
});

// ── 📏 somebody down the hall (hers since fivemin/door.js › gift "favor"): one ticket a week, out of the Mayor's own week ──
/** Ask her → what she says. Only a ticket that hasn't been paid (rules.js › loseable, as the Mayor): nothing ever comes back to the wallet. No second one for money, as the Mayor has: she doesn't take any. */
export function neighbor() {
    if (!live() || abroad() || !gift("favor")) return ""; if (holy()) return NB.rest; if (!mayorLeft()) return NB.used;
    const L = ctx.cameras ? ctx.cameras.tickets() : [], t = R.loseable(L); if (!t) return L.some(x => x.owed > 0) ? NB.big : NB.none;
    if (!ctx.cameras.lose(t.id)) return NB.none; S.mayor = R.mark(S.mayor, now()); saveSoon(); note("neighbor", { id: t.id }); return NB.done;
}
function neighborRender(el, said = "") {
    el.innerHTML = `<button class="btn lp-row" data-nb="1"><span class="lp-tx"><b>${esc(NB.ask)}</b><small>${esc(NB.sub)}</small></span></button><p class="lp-fine" id="nbSaid">${said ? `${esc(NB.name)}: “${esc(said)}”` : ""}</p>`;
    el.querySelector("[data-nb]").addEventListener("click", () => neighborRender(el, neighbor()));
}
on("boot", () => { try { if (ctx.community && ctx.community.addContact) ctx.community.addContact({ id: "neighbor", icon: "📏", name: NB.name, tag: NB.tag, color: "#6D5C3F", render: el => neighborRender(el), when: () => live() && !abroad() && gift("favor") }); } catch (e) { console.warn("[power] neighbor", e); } });

// ── ✂️ the ribbon she cuts: the next time she walks in that town, the mayor brings the big scissors ──
let ribT = 0;
hook("hud", dt => {
    if (!live() || (ribT += dt) < 3) return;
    ribT = 0;
    const R0 = S.ribbon;
    if (!R0 || !R0.pending || holy() || abroad()) return;
    if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || ctx.town.id !== R0.town) return;
    if (ctx.cityhall && ctx.cityhall.ribbon) return;
    if (now() - (R0.tried || 0) < 90000) return;          // (she walked off: the mayor tries again in a minute and a half)
    R0.tried = now();
    try { if (ctx.cityhall && ctx.cityhall.cutRibbon && ctx.cityhall.cutRibbon({ hers: true })) note("ribbon", { town: R0.town }); } catch (e) { console.warn("[power] ribbon", e); }
});
on("cityhall:ribbon", e => {
    if (!e || !e.hers || e.phase !== "snip" || !S.ribbon) return;
    S.ribbon = { pending: false, town: e.town, at: now(), name: herName() };
    saveSoon();
    note("snipped", { town: e.town });
    PL.shareRibbon && PL.shareRibbon(S.ribbon);
});
/** The town's welcome sign's small line: "ribbon cut today by …" for a real day after hers. */
export function welcome(town) {
    if (!live()) return "";
    const r = S.ribbon;
    if (r && !r.pending && r.town === town && now() - r.at < F.ribbonDayMs) return ML.welcome(r.name || herName());
    const f = PL.friendRibbon && PL.friendRibbon(town);
    return f ? ML.welcome(f) : "";
}

// ── 👋 the street: at the top rungs, people say hello by name ──
const STREET = {
    hi: [n => `Look who it is — ${n}!`, n => `${n}! My mother says hi. You don't know her. She knows YOU.`, n => `Good morning, ${n}!`, () => "That's her. From the plaque.",
        n => `${n}, tell the mayor the pothole's back.`, () => "*tips his hat*", n => `Ooh, ${n}. Nice car.`],
};
let stT = 0, stNext = 90;
hook("hud", dt => {
    if (!live() || (stT += dt) < stNext) return;
    stT = 0; stNext = F.streetGap[0] + Math.random() * (F.streetGap[1] - F.streetGap[0]);
    const talk = DLS.gossiping();          // (landing 3: in the paper → the street talks about it, at any rung)
    if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || abroad() || ctx.dialogOpen || (title().rung < F.streetRung && !talk)) return;
    const me = ctx.foot && ctx.foot.pos;
    if (!me || !ctx.foot.say) return;
    let best = null, bd = F.streetNear;
    for (const r of LIFE.people || []) {
        const o = r && r.p && r.p.obj;
        if (!o || !o.visible) continue;
        const d = Math.hypot(o.position.x - me.x, o.position.z - me.z);
        if (d < bd) { bd = d; best = o; }
    }
    if (!best) return;
    try { ctx.foot.say(best, pick(talk ? STORY.gossip : STREET.hi)(herName()), 2.8); note("street", { talk }); } catch (e) { /* */ }
});

// ── the people (ctx.connect rows — a person, a line, never a number) ──
on("boot", () => {
    const C = ctx.connect;
    if (!C || !C.add) return;
    const P = C.PEOPLE;
    if (P && !P.captain) P.captain = { name: CAPTAIN.name, at: "the precinct", icon: "🚓", color: "#1A3A6B" };
    if (P && !P.mayor) P.mayor = { name: "The mayor", at: "City Hall", icon: "🎩", color: "#4E342E" };
    const at = n => () => live() && !abroad() && rung() >= n;
    C.add({ id: "powerUsual", who: "sol", where: "bar", person: ["bartender"], cap: { days: 1 }, when: at(1),
        line: () => "The usual? I started pouring when you walked in. Seltzer, lemon, the little umbrella. Don't tell anybody about the umbrella.",
        effect: () => { }, knows: () => "pours you \"the usual\"" });
    C.add({ id: "powerCaptain", who: "captain", where: "police", person: ["deskcop"], cap: { days: 3 }, when: at(F.captainRung),
        line: () => `The captain says hi. He says — and I'm quoting — "that one's alright." Coming from him, that's a medal.`,
        effect: () => { }, knows: () => CAPTAIN.knows });
    C.add({ id: "powerDesk", who: "sid", where: "hotelLobby", person: ["sid"], cap: { days: 1 }, when: at(3),
        line: () => "Your usual room's ready whenever you want it. The doorman already knows your car. He saluted it.",
        effect: () => { }, knows: () => "the desk knows \"the usual\"" });
    C.add({ id: "powerSal", who: "sal", where: "greet:sal", cap: { days: 2 }, when: at(4),
        line: () => "Before ANYBODY — I show YOU. The new ones come in Tuesday. You see them Monday.",
        effect: () => { }, knows: () => "shows you a car before anybody" });
    C.add({ id: "powerTable", who: "sol", where: "bar", person: ["bartender"], cap: { days: 1 }, when: at(5),
        line: () => "Your table. By the window. I told a man with a reservation it was broken. The table. He believed me.",
        effect: () => { }, knows: () => "a table is always held for you" });
});

// ── the service ──────────────────────────────────────────────────────────
ctx.power = {
    get on() { return live(); },
    get rung() { return rung(); },
    standing: () => (live() ? standing() : null), facts,
    favours, mayor, mayorLeft, neighbor, title: () => (live() ? title() : null), pass, welcome,
    /** (landing 3) found out: the standing drops, fading over played days. THE DOOR of roadmap 67's one scandal engine
     *  (features/scandal): the story about her runs in the paper / on KVETCH / on the street from here. story (optional):
     *  { head, size 1–3, src } — with none, the engine writes a headline of its own. → the story | undefined */
    scandal(story) {
        if (!live()) return;
        S.scandal = S.played; saveSoon(); note("scandal", {});
        try { return ctx.scandal && ctx.scandal.open ? ctx.scandal.open(Object.assign({}, story || {}, { who: "lulu" })) : undefined; } catch (e) { console.warn("[power] scandal story", e); }
    },
    plaques: PL.api,
    /** (landing 3) an envelope's odds in words, for any label that offers one — cityhall's inspector asks ("" = off). */
    risk: k => DLS.risk(k),
    deals: DLS.api,
    jet: JT.api,
    RUNGS,
    debug: {
        S, LOG, R, SWITCH, FORCE, PL, DLS, JT, newDay,
        on(v = true) { SWITCH.on = !!v; },
        reset() { S.spent = 0; S.mayor = []; S.captain = []; S.ribbon = null; S.scandal = -1; S.rung = 0; S.plaques = {}; S.hidden = {}; S.edits = {}; S.deals = []; S.story = null; S.jet = { owned: false, owing: 0, flights: 0 }; S.driver = { until: 0, rides: 0 }; FORCE.facts = null; stCache = null; saveSoon(); },
        days(n = 1) { S.played += n; S.day = null; stCache = null; saveSoon(); return S.played; },
        facts(f) { FORCE.facts = f || null; stCache = null; },
    },
};
