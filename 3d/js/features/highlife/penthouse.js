// features/highlife/penthouse.js — 🏙️ THE RESIDENCES ENGINE (landing 6 + "more than one penthouse", 2026-12-21).
// ONE engine, a residence = a ROW of residences.js (the starter one-bedroom over Nickel & Dime, the Ticker Lofts over the
// Exchange, Chutzpah Tower · 70 — the classic, this file's first resident — and the Crown under the bank tower's gold
// crown). Each is a LINE of apartments: every player gets her own unit (residences.js › unit(), from her player id), and
// she may hold more than one (golden rule 14 › More never makes less: a second home costs its price + its upkeep on THE
// BILLS, and the gentle +10 % of maintenance per other home — no curve, no cap).
// She can LEASE (a night on THE BILLS, slept in or not) or BUY (the price on the spot, then the upkeep every night).
// WHO SAYS NO is a person: the door's man fetches the row's decider (a super, a landlord, a co-op board, a sales office),
// who reads her MONEY STORY on the spot by the row's own weights — how much she has (`need` is the price, or half a
// season's rent), where it came from (highlife's crooked heat, money crimes on file, what she owes Mr. Zeitlin) and how
// often she's asked lately. The crooked road: the row's envelope (helps a lot; the Shmooze may find it — likelier with
// every envelope — a few played days later: a fine, the row's charge, and out).
// After: living there with a money crime on file, a board that minds may MEET about her (`evict`, a played day's chance)
// → out (a lease ends, a bought one is sold at a forced price). Falling behind on THE BILLS: two weeks → a lease ends /
// the arrears letter; three → sold to cover the debt (forced). Each time, the door's man says it the next time she comes.
// Inside (wallst/penthouse.js's kit): the housekeeper where there is one, the house phone, the after-party on a party
// night. Friends visit (visit.js: EXTRA rows at the door, ROOMX in the room, `guest` while she's someone's visitor).
// Nothing here PAYS: a sale returns less than she paid (proven for every row in highlifeplaces). Homes are open on
// Shabbos; boards don't meet. Dina's mode: none. Not counted in realestate's registry (its 10-home count is the relay's).
// Save: S.res[id] (the morning's S.pent migrated into S.res.penthouse, unchanged).
import { restWord } from "../seasons/restword.js";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { PENT } from "./data.js";
import { RES, ORDER, unit as unitOf, byRoom } from "./residences.js";
import * as R from "./rules.js";
import { S, live, holy, letter, note, heat, warm, roll, fine, warrant } from "./index.js";
import * as EV from "./evening.js";
import * as PT from "./party.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const PX = { force: {}, said: "", guest: null };   // tests: force.rows = [i, …] (the dialogs' answers, in order), force.quiet · guest: visit.js
/** visit.js plugs in here (no import cycle): EXTRA(id) → [{ label, act }] more rows at the door; ROOMX(rt, id) in the room. */
export const EXTRA = [], ROOMX = [], ENTER = [];      // ENTER(id): she goes up to her own (friends at the door with her come too)
const row = id => RES[id] || RES.penthouse;
const blank = () => ({ kind: null, paid: 0, cost: 0, nights: 0, tries: 0, triesAt: 0, gift: null, gone: null, told: true, since: 0, arrears: false });
/** Every residence's state (the morning's single penthouse, S.pent, moves into S.res.penthouse — unchanged). */
export function all() {
    if (!S.res || typeof S.res !== "object") S.res = {};
    if (S.pent && typeof S.pent === "object") { if (!S.res.penthouse) S.res.penthouse = S.pent; S.pent = null; saveSoon(); }
    return S.res;
}
export const st = (id = "penthouse") => { const A = all(); if (!A[id] || typeof A[id] !== "object") A[id] = blank(); return A[id]; };
export const kept = (id = null) => (id ? !!st(id).kind : ORDER.some(k => !!(all()[k] && all()[k].kind)));
export const held = () => ORDER.filter(k => all()[k] && all()[k].kind);
/** Her player id (a stable seed saved once) → her unit in a residence. */
export function pid() { if (!S.pid) { S.pid = Math.random().toString(36).slice(2, 10); saveSoon(); } return S.pid; }
export const unit = (id = "penthouse") => unitOf(id, pid());
/** Her other homes (real estate's houses + her other residences) — the +10 % on maintenance. */
const homes = id => { let n = 0; try { n = ctx.realestate && ctx.realestate.count ? ctx.realestate.count() | 0 : 0; } catch (e) { n = 0; } return n + held().filter(k => k !== id).length; };
const crimes = id => { try { const w = ctx.law && ctx.law.warrants, re = row(id).crimes; return Array.isArray(w) ? w.filter(c => re.test(String(c))).length : 0; } catch (e) { return 0; } };
/** Her money story, as this residence's decider reads it. */
export function story(kind, id = "penthouse") {
    const s = st(id), r = row(id);
    return { coins: wallet.coins, need: kind === "buy" ? r.price : r.board.richLease / 2,
        heat: ["side", "word", "case", "exp", "tip", "board"].reduce((n, k) => n + heat(k), 0) - (s.gift && s.gift.at === S.played ? 1 : 0)
            + (() => { try { return ctx.scandal && ctx.scandal.herHeat ? 2 * ctx.scandal.herHeat() : 0; } catch (e) { return 0; } })(),      // (ci/scandal: the board reads the Shmooze)
        warrants: crimes(id), owing: S.owing | 0, tries: R.cool(s.tries | 0, S.played - (s.triesAt | 0), r.board.triesFade) };
}
/** The decider says NOW (a person in the lobby): → { yes, why, p } */
export function apply(kind, id = "penthouse") {
    const s = st(id), r = row(id), f = story(kind, id);
    if (!wallet.spend(Math.min(wallet.coins, r.fee))) { /* (nothing to take) */ }
    const gift = !!(s.gift && s.gift.at === S.played && !s.gift.used);
    const p = f.coins < f.need ? 0 : R.boardP(Object.assign({}, f, { gift }), r);
    const u = PX.force.board != null ? PX.force.board : roll();
    const yes = u < p && (kind !== "buy" || wallet.coins >= r.price);
    if (gift) s.gift.used = true;
    if (!yes) { s.tries = R.cool(s.tries | 0, S.played - (s.triesAt | 0), r.board.triesFade) + 1; s.triesAt = S.played; saveSoon(); note("board", { id, kind, yes: false, p }); return { yes: false, why: R.boardWhy(f, r), p }; }
    if (kind === "buy") wallet.spend(r.price);
    Object.assign(s, { kind, paid: kind === "buy" ? r.price : 0, cost: 0, nights: 0, gone: null, told: true, since: S.played, arrears: false, tries: 0 });
    saveSoon(); note("board", { id, kind, yes: true, p }); emit("highlife:penthouse", { on: true, kind, id });
    return { yes: true, why: "", p };
}
/** The row's envelope: taken now; whether the Shmooze finds it is drawn now, told later. */
export function gift(id = "penthouse") {
    const s = st(id), r = row(id);
    if (wallet.coins < r.gift.n || !wallet.spend(r.gift.n)) return false;
    const caught = (PX.force.caught != null ? (PX.force.caught ? 0 : 1) : roll()) < R.giftP(heat("board"), r);
    warm("board");
    s.gift = { at: S.played, caught, due: S.played + r.gift.after, used: false, told: false };
    saveSoon(); note("gift", { id, caught });
    return true;
}
/** Out (the board met, or the bills): a lease simply ends; a bought one is sold at the forced price, what she owes off it. */
function out(why, id) {
    const s = st(id), r = row(id); if (!s.kind) return 0;
    let back = 0;
    if (s.kind === "buy") {
        const gross = Math.round(s.paid * r.forced), off = Math.min(gross, S.owing | 0);
        S.owing = (S.owing | 0) - off; if (!S.owing) S.behind = 0;
        back = gross - off; if (back > 0) wallet.add(back);
    }
    Object.assign(s, { kind: null, paid: 0, cost: 0, nights: 0, gone: why, told: false, arrears: false });
    saveSoon(); note("out", { id, why, back }); emit("highlife:penthouse", { on: false, why, id });
    return back;
}
export function evict(why = "board", id = "penthouse") { const r = row(id), k = st(id).kind, back = out(why, id); letter(r.president, r.evicted + (k === "buy" ? ` (${fmt(back)} came back after the forced sale.)` : ""), r.emoji, r.color); return back; }
/** The bills two weeks behind: a lease ends; a bought one gets the arrears letter (once). Every residence she holds. */
export function behind(only = null) {
    for (const id of only ? [only] : held()) {
        const s = st(id), r = row(id); if (!s.kind) continue;
        if (s.kind === "lease") { out("dropped", id); letter(r.doorman, r.dropped, r.emoji, r.color); }
        else if (!s.arrears) { s.arrears = true; saveSoon(); letter(r.president, r.arrears, r.emoji, r.color); }
    }
}
/** Three weeks behind: sold to cover the debt (a lease simply ends). */
export function foreclose(only = null) {
    for (const id of only ? [only] : held()) {
        const s = st(id), r = row(id); if (!s.kind) continue;
        if (s.kind === "lease") { behind(id); continue; }
        const back = out("foreclosed", id); letter(r.president, r.foreclosed(back), r.emoji, r.color);
    }
}
/** She lets it go (the house phone / Zeitlin): a lease ends tonight; a bought one is sold back (less than she paid). → the line */
export function letGo(id = "penthouse") {
    const s = st(id), r = row(id); if (!s.kind) return "";
    if (s.kind === "lease") { Object.assign(s, { kind: null, gone: null, told: true }); saveSoon(); emit("highlife:penthouse", { on: false, why: "let", id }); return r.letGo.lease; }
    const back = R.saleBack(s.paid, false, 0, r);
    wallet.add(back);
    Object.assign(s, { kind: null, paid: 0, gone: null, told: true, arrears: false }); saveSoon();
    note("sold", { id, back }); emit("highlife:penthouse", { on: false, why: "sold", id });
    return r.letGo.sold(back);
}
/** A played day, every residence: a night on the bill; an envelope's story breaks; a board that minds may meet. */
export function day() {
    for (const id of ORDER) {
        const s = all()[id], r = row(id); if (!s) continue;
        if (s.gift && s.gift.caught && !s.gift.told && S.played >= s.gift.due) {
            s.gift.told = true; saveSoon();
            letter("The Midwood Shmooze", r.scandal, "🗞️", "#37474F");
            fine(r.gift.fine); warrant([r.gift.charge]);
            if (s.kind) evict("gift", id);
        }
        if (!s.kind) continue;
        s.nights = (s.nights | 0) + 1; s.cost = (s.cost | 0) + R.nightCost(s.kind, homes(id), r); saveSoon();
        if (r.evict > 0 && !holy() && crimes(id) > 0 && S.played > (s.since | 0) && (PX.force.evict != null ? PX.force.evict : roll()) < r.evict) evict("board", id);
    }
}
/** The statement's lines (THE BILLS' `extra`): one a residence with nights on it. */
export function lines() {
    const out = [];
    for (const id of ORDER) {
        const s = all()[id], r = row(id); if (!s) continue;
        const n = s.nights | 0, name = id === "penthouse" ? "The penthouse" : r.short[0].toUpperCase() + r.short.slice(1);
        if (n > 0 && s.cost > 0) out.push([s.kind ? `${name} · ${n} night${n === 1 ? "" : "s"} (${s.kind === "buy" ? (id === "penthouse" ? "maintenance" : "upkeep") : "rent"})` : `${name} · ${n} night${n === 1 ? "" : "s"}`, s.cost | 0]);
    }
    return out;
}
export function billed() { for (const id of ORDER) { const s = all()[id]; if (s) { s.nights = 0; s.cost = 0; } } }
/** Zeitlin's card: what each costs + the button to let it go. */
export function zeitRows() {
    if (holy()) return "";
    return held().map(id => {
        const s = st(id), r = row(id), n = R.nightCost(s.kind, homes(id), r), sale = R.saleBack(s.paid, false, 0, r), nm = id === "penthouse" ? "the penthouse" : r.short;
        return `<button class="btn lp-row" data-hl="pent" data-res="${esc(id)}"><span class="lp-tx"><b>${esc(s.kind === "lease" ? `Let ${nm} go` : `Sell ${nm} back · ${fmt(sale)}`)}</b><small>${esc(`${r.building} · ${unit(id)} · ${fmt(n)} a night · ${r.sub[s.kind]}`)}</small></span></button>`;
    }).join("");
}

// ── 🚪 the street door: the door's man, then the decider (rule 13: a short menu, "Not now" always) ──
const ask = async (who, text, rows, o) => { if (PX.force.rows && PX.force.rows.length) return PX.force.rows.shift(); return choose(who, text, rows, o); };
export const tell = async (who, text, o) => { PX.said = text; if (PX.force.quiet) return; return say(who, text, o); };
const MAN = { emoji: "🎩", color: "#1a237e" };
export const manOf = id => Object.assign({}, MAN, { color: row(id).color });
export async function door(go, id = "penthouse") {
    if (!live()) return go();                                          // (the high life off: a plain door)
    const s = st(id), r = row(id), M = manOf(id), B = { emoji: r.emoji === "🏙️" ? "🏛️" : r.emoji, color: r.color };
    if (s.gone && !s.told) { s.told = true; saveSoon(); await tell(r.doorman, pick(r.door), M); return; }
    if (s.kind) { PX.said = pick(r.home); for (const f of ENTER) { try { f(id); } catch (e) { /* */ } } return go(); }
    const more = []; for (const f of EXTRA) { try { more.push(...(f(id, go) || [])); } catch (e) { console.warn("[highlife] door extra", e); } }
    const now = more.find(m => m.now); if (now) return now.act();      // (a friend just took her up with her: no menu)
    const hello = (more.find(m => m.hello) || {}).hello || `"${pick(r.hello)}"`, extra = more.filter(m => m.label);
    PX.hello = hello;
    const first = [`Ask about ${id === "penthouse" ? "the penthouse" : r.short}`, ...extra.map(m => m.label), "Not now"];
    const i = await ask(r.doorman, hello, first, M);
    if (i > 0 && i <= extra.length) return extra[i - 1].act();
    if (i !== 0) return;
    if (holy()) return tell(r.doorman, id === "penthouse" ? r.shabbos : restWord(`"${r.president.split(" (")[0]} doesn't do business on Shabbos. Come back after. It isn't going anywhere."`), M);
    await tell(r.doorman, r.ask, M);
    let gave = false;
    for (let k = 0; k < 3; k++) {
        const rows = [r.rows.lease(r.night), r.rows.buy(r.price)];
        if (!gave && wallet.coins >= r.gift.n) rows.push(r.rows.gift(r.gift.n));
        rows.push(r.rows.not);
        const j = await ask(r.president, r.interview + ` (The application: ${fmt(r.fee)}. Yours would be ${unit(id)}.)`, rows, B);
        const pickd = rows[j];
        if (!pickd || pickd === r.rows.not) return;
        if (pickd === r.rows.gift(r.gift.n)) { gave = gift(id); if (gave) await tell(r.president, r.giftTaken, B); continue; }
        const kind = j === 0 ? "lease" : "buy", a = apply(kind, id);
        if (!a.yes) { const n = r.no[a.why] || r.no.any; await tell(r.president, typeof n === "function" ? n(kind === "buy" ? r.price : r.board.richLease / 2) : n, B); return; }
        await tell(r.president, r.yes[kind], B);
        return go();
    }
}

// ── inside: the housekeeper (where there is one), the house phone, the party; a visitor's view (visit.js) ──
function roomHook(rt, id) {
    if (!live()) return;
    const r = row(id), SP = (ctx.wallst.spots(r.room)) || {}, hk = SP.housekeeper || { x: 1.2, z: -4.2, ry: 0 }, guest = PX.guest && PX.guest.res === id ? PX.guest : null;
    rt.data.res = id; rt.data.guest = guest;
    if (r.housekeeper) {
        try { rt.person("hlShapiro", "npcWoman", { x: hk.x, z: hk.z, ry: hk.ry }, { name: r.housekeeper, colors: { Top: "#37474f", Bottom: "#263238", Hair: "#bdbdbd" } }); } catch (e) { /* */ }
        rt.every(14, 24, r2 => { const p = r2.byId.hlShapiro; if (p && !r2.busy) r2.bubble(guest ? pick([`A friend of ${guest.name}'s. Welcome. Shoes are… fine. Keep them.`, `${guest.name} said you'd come. I put out the good seltzer.`]) : pick(r.keeper && r.keeper.length ? r.keeper : PENT.shapiro), p.p.obj, 3.0); }, { first: 4 });
    }
    const ph = SP.phone || { x: -6.6, z: -4.4 };
    rt.hot({ id: "hlHousePhone", x: ph.x + 0.4, z: ph.z + 0.6, r: 1.2, label: "☎️ Call on the house phone", action: r2 => housePhone(r2, id) });
    if (!guest) try {
        const at = SP.party || { x: 0, z: 0 };
        if (PT.due()) PT.start(rt, at);
        else if (PT.api.state.at === S.played && !rt.byId.hlShades) PT.guests(rt, at);
    } catch (e) { console.warn("[highlife] residence party", e); }
    for (const f of ROOMX) { try { f(rt, id); } catch (e) { console.warn("[highlife] room extra", e); } }
}
export async function housePhone(rt, id = (rt && rt.data && rt.data.res) || "penthouse") {
    const s = st(id), r = row(id), rows = [], acts = [], guest = rt && rt.data && rt.data.guest;
    if (EV.invited() && !holy()) { rows.push(EV.carLabel()); acts.push(() => EV.car()); }
    if (s.kind && !guest) { rows.push(s.kind === "lease" ? "End the lease" : `Sell it back · ${fmt(R.saleBack(s.paid, false, 0, r))}`); acts.push(() => letGo(id)); }
    for (const f of ROOMX) if (f.phone) { try { for (const x of f.phone(rt, id) || []) { rows.push(x.label); acts.push(x.act); } } catch (e) { /* */ } }
    rows.push("Not now");
    const who = r.doorman.split(" (")[0];
    const i = await ask("☎️ The house phone", guest ? `"Front desk. ${who}. You're a guest of ${guest.name}'s. Need anything? Within reason."` : s.kind ? `"Front desk. ${who} speaking. Also security. Also the front desk."` : "\"…Who is this? How did you get up here?\"", rows, { emoji: "☎️", color: "#263238" });
    const f = acts[i];
    if (!f) return;
    const line = await f();
    if (line) await tell(`${who} (on the house phone)`, line, manOf(id));
}

on("boot", () => {
    try {
        if (ctx.wallst && ctx.wallst.gate) for (const id of ORDER) {
            const r = row(id);
            ctx.wallst.gate(r.room + "Door", () => ({ act: go => door(go, id) }));
            ctx.wallst.addRoomHook(r.room, rt => roomHook(rt, id));
        }
        const L = ctx.wallst && ctx.wallst.debug && ctx.wallst.debug.penthouse && ctx.wallst.debug.penthouse.LINES;
        if (L) { L.view = PENT.view; L.sofa = PENT.sofa; for (const id of ORDER) { const r = row(id); L[r.room] = { view: r.view, sofa: r.sofa, piano: r.piano || L.piano }; } }
    } catch (e) { console.warn("[highlife] residence hooks", e); }
    try {
        const seen = new Set();
        for (const id of ORDER) {
            const r = row(id), c = r.gift.charge; if (seen.has(c) || !ctx.law || !ctx.law.addCharge) continue; seen.add(c);
            ctx.law.addCharge({ key: c, name: c, weight: id === "resShaft" ? 1 : 2,
                cop: id === "penthouse" ? ["A building fund. With one donor. And one penthouse.", "The co-op board's president is cooperating. Loudly."] : [`${r.president.split(" (")[0]} is cooperating. Loudly.`, "An envelope. A door. An apartment. The court can count to three."],
                lulu: ["It was for the LOBBY!", "I like buildings! I fund them!"],
                defense: "Your Honor, my client merely supported a lobby. A very nice lobby. In an envelope.",
                court: [{ who: "PROSECUTOR", p: "prosecutor", text: id === "penthouse" ? "Exhibit A: an envelope marked BUILDING FUND. Exhibit B: no building work, anywhere, ever." : "Exhibit A: an envelope. Exhibit B: a key. The prosecution rests. Comfortably." },
                        { who: "JUDGE", p: "judge", text: "The court has seen the lobby. The court is not impressed. Order." }] });
        }
    } catch (e) { console.warn("[highlife] residence charges", e); }
});
export const api = { PX, EXTRA, ROOMX, ENTER, RES, ORDER, unitOf, all, st, held, unit, pid, story, apply, gift, evict, behind, foreclose, letGo, day, lines, door, housePhone, kept, zeitRows, byRoom,
    get state() { return JSON.parse(JSON.stringify(st("penthouse"))); }, stateOf: id => JSON.parse(JSON.stringify(st(id))) };
