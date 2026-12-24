// features/bank/cards.js — 💳 CREDIT CARDS (landing 2 of roadmap 56): applying where the brand lives (the teller's window
// for the bank's own cards, Sal's for Mazelati Financial, the clothes counter for the Clothes Club, the TKA counter for
// Kugel Miles), PAY WITH (one setting in 📱 — cash · debit · a card; no prompt at a till), the STATEMENT every 7 played
// days (the mailbox of the house her day starts at + the 📱 row), paying it (the teller, the ATM, 📱, autopay), the late
// steps of this landing (a letter + a late fee → frozen), and POINTS → perks / an upgrade / a stay. Never coins.
// The money itself is rules.js (pure). Landing 3 adds the collector, court and the payment plan to the same ladder.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet, flushShared, shared, save3d } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CARDS, CARD_LINES as CL, SECURED, REDEEM, REFUSE } from "./data.js";
import { LUX_IDS } from "../dealers/data.js";
import { carPaid } from "../garage/data.js";
import { OWN as HELI } from "../chopper/data.js";
import * as R from "./rules.js";
import { S, live, score, note, held } from "./index.js";
import { showStatement } from "./ui.js";
import * as LO from "./loans.js";
import * as FI_ from "./file.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const defOf = id => CARDS.find(c => c.id === id) || null;
const B = () => S.book;
export const fmt = n => Math.round(n).toLocaleString("en-US");

/** Another feature's card (a hotel brand, a store): one data row (data.js › CARDS shows the shape). */
export function addCard(row) { if (row && row.id && typeof row.limit === "function" && !defOf(row.id)) { CARDS.push(Object.assign({ at: [], pts: () => 1, rate: 0.03, late: 15, annual: 0, min: 650 }, row)); return true; } return false; }

// ── the facts a card asks about ──────────────────────────────────────────
export function applyFacts() {
    const st = (shared.get().stats) || {};
    let flown = false; try { const A = ctx.abroad && ctx.abroad.debug && ctx.abroad.debug.S; flown = !!((A && ((A.trips | 0) > 0 || A.ticket)) || (ctx.region && ctx.region.abroad)); } catch (e) { /* */ }
    const owned = shared.get().ownedSkins || [];
    return { score: score().score | 0, flownTka: flown, hotelStay: (st.hotelStays | 0) > 0, mazelati: owned.some(k => LUX_IDS.includes(k)),
        age: Math.max(0, S.played - S.acct.opened), homeowner: !!(ctx.realestate && ctx.realestate.count && ctx.realestate.count() > 0) };
}
/** Apply for card `id` (a secured card: `deposit` from the account). → { ok, why, limit } */
export function applyFor(id, deposit = 0, extra = null) {
    if (!live()) return { ok: false, why: "off" };
    const def = defOf(id);
    if (held()) return { ok: false, why: "hold" };          // (the Bureau's hold: no new card till it lifts)
    const r = R.apply(B(), S.acct, def, Object.assign(applyFacts(), extra || {}), S.played, deposit);
    note("apply", { id, ok: r.ok, why: r.why });
    emit("bank:apply", { id, ok: r.ok, why: r.why || "", limit: r.limit || 0 });
    if (r.ok) { if (!B().payWith || B().payWith === "debit" || B().payWith === "cash") B().payWith = id; saveSoon(); emit("stat", { id: "bankCards", n: 1 }); }
    return r;
}
const noLine = (why, def) => (why === "score" ? CL.no.score(def, score().score) : CL.no[why] || CL.no.score(def, score().score));

/** The card offered at `where` she'd qualify for now (not held; a menu row — no pitch, no daily mark) → def | null. */
export function offerable(where) {
    if (!live() || !S.acct.open || R.isFrozen(B()) || held()) return null;
    const f = applyFacts();
    return CARDS.find(c => (c.at || []).includes(where) && !B().cards[c.id] && (f.score | 0) >= (c.min | 0) && !(c.needs && c.needs(f))) || null;
}
/** The offer where the brand lives: io = { say(line), choose(q, opts) } in that place's person's voice.
 *  "bank" lists the bank's cards (the teller calls it from her menu); elsewhere it's one short pitch, once a real day. → true if it talked */
export async function offerAt(where, io, { force = false } = {}) {
    if (!live() || !io) return false;
    if (!S.acct.open && where !== "bank") return false;
    const list = CARDS.filter(c => (c.at || []).includes(where) && !B().cards[c.id]);
    if (!list.length) return false;
    const day = new Date().toDateString();
    let def;
    // (a pitch away from the bank only when she'd qualify on the facts — Sal doesn't pitch his card to a Bagel driver)
    if (where !== "bank" && !force && list[0].needs && list[0].needs(applyFacts())) return false;
    if (where !== "bank" && !force) { if (S.pitched[where] === day) return false; S.pitched[where] = day; saveSoon(); }
    if (where === "bank") {
        const opts = list.map(c => `💳 ${c.name}${c.annual ? ` · ${c.annual}/yr` : " · no fee"}`).concat(["‹ Back"]);
        const i = await io.choose(CL.pitch.bank, opts);
        if (i < 0 || i >= list.length) return true;
        def = list[i];
    } else {
        def = list[0];
        const i = await io.choose(CL.pitch[where] || def.gives, [CL.applyFor(def), CL.noThanks]);
        if (i !== 0) return true;
    }
    let deposit = 0;
    if (def.secured) {
        const steps = SECURED.steps.filter(n => n <= S.acct.bal);
        if (!steps.length) { await io.say(CL.no.deposit); return true; }
        const j = await io.choose(CL.securedAsk, steps.map(n => `💰 ${fmt(n)} from the account`).concat(["‹ Back"]));
        if (j < 0 || j >= steps.length) return true;
        deposit = steps[j];
    }
    let r = applyFor(def.id, deposit);
    // (ci/freedom, golden rule 14: the Onyx's "sixty played days" — the banker reads her file; Bubbe; a doctored one — file.js)
    if (!r.ok && r.why === "age" && where === "bank") {
        r = await FI_.onyxAge(def, io, extra => applyFor(def.id, deposit, extra));
        if (!r.ok && ["fine", "bubbe", "broke"].includes(r.why)) return true;
    }
    // (golden rule 13: a real block in one plain line — and the way out in the same choose)
    if (!r.ok && r.why === "frozen" && LO.dueNow() > 0) {
        const j = await io.choose(CL.no.frozen, [`💸 Pay what's due · ${fmt(LO.dueNow())}`, "‹ Not now"]);
        if (j === 0) await io.say(LO.payDue() ? CL.paidMin : CL.cantPay);
        return true;
    }
    await io.say(r.ok ? CL.yes(def, r.limit) : noLine(r.why, def));
    return true;
}

// ── PAY WITH (garage/buy.js › pay() asks) ─────────────────────────────────
export const payWith = () => (live() && S.acct.open ? B().payWith || "debit" : "cash");
export function setPayWith(v) { if (v === "cash" || v === "debit" || B().cards[v]) { B().payWith = v; saveSoon(); return true; } return false; }
/** A purchase of `n` (kind = garage/buy.js's kind) on the card she pays with. → { ok, cost, off, pts } | null (not a card / refused) */
export function charge(n, kind = "buy") {
    const w = payWith();
    if (w === "cash" || w === "debit") return null;
    const def = defOf(w);
    if (!def) return null;
    if (held()) { note("charge", { id: w, n, kind, why: "hold" }); return null; }      // (the Bureau's hold: debit / pocket pay instead)
    const r = R.charge(B(), def, n, kind, abroad());
    if (!r.ok) { note("charge", { id: w, n, kind, why: r.why }); return null; }
    saveSoon(); note("charge", { id: w, n, kind, cost: r.cost, pts: r.pts });
    emit("bank:charge", { id: w, n, kind, cost: r.cost, off: r.off, fx: r.fx, pts: r.pts });
    return r;
}
/** Would a purchase of `price` go through right now (pocket + debit, or the card)? */
export function canPay(price, kind = "buy") {
    if (wallet.coins >= price) return true;
    if (!live() || !S.acct.open) return false;
    const w = payWith(), def = defOf(w), c = def && B().cards[w];
    if (c && !R.isFrozen(B()) && !held() && !REFUSE.includes(kind)) { const off = def.discount && def.discount.kind === kind ? Math.floor(price * def.discount.pct) : 0; if (c.bal + price - off <= c.limit) return true; }
    return w !== "cash" && S.acct.bal >= price - Math.floor(wallet.coins) + R.foreignFee(price - Math.floor(wallet.coins), abroad());
}

// ── the statement ─────────────────────────────────────────────────────────
const defs = id => defOf(id);
function mail(k) { S.mail.push({ k, n: B().stmt ? B().stmt.n : 0, read: false }); if (S.mail.length > 8) S.mail.shift(); }
export const unreadMail = () => S.mail.filter(m => !m.read);
/** A new played day (index.js › newDay): the due date first, then a new statement, then autopay. */
export function cardDay() {
    const b = B();
    if (!Object.keys(b.cards).length && !Object.keys(b.loans || {}).length) return;
    try { LO.loanDay(); } catch (e) { console.error("[bank] loans day", e); }
    const od = Object.keys(b.cards).length ? R.overdue(b, defs, S.played) : null;
    if (od) { mail(od.frozen ? "frozen" : "late"); note("late", od); emit("bank:late", Object.assign({ missed: b.missed }, od)); }
    const st = R.post(b, defs, S.played);
    if (st) {
        note("stmt", { n: st.n, total: st.total });
        emit("bank:statement", { n: st.n, total: st.total, min: st.min });
        if (st.total > 0 || st.loanDue > 0) { mail("stmt"); if (b.autopay) autopay(); }
    }
    LO.writeLedger();
    saveSoon();
}
/** Autopay: the statement's balance from the account (never her pocket, never another card). */
export function autopay() {
    const left = R.stmtLeft(B()).full;
    const n = Math.min(left, S.acct.bal);
    if (n <= 0) return 0;
    const used = R.payCards(B(), defs, n);
    S.acct.bal -= used;
    note("autopay", { n: used }); emit("bank:pay", { n: used, auto: true });
    saveSoon();
    return used;
}
/** Pay `n` toward the cards: from the account first, then her pocket (never a card — a card can't pay a card). → paid */
export function payBill(n) {
    if (!live()) return 0;
    const owed = R.owedCards(B());
    n = Math.min(Math.floor(n) || 0, owed, S.acct.bal + Math.floor(wallet.coins));
    if (n <= 0) return 0;
    const fromAcct = Math.min(n, S.acct.bal), fromPocket = n - fromAcct;
    if (fromPocket > 0 && !wallet.spend(fromPocket)) return 0;
    S.acct.bal -= fromAcct;
    const used = R.payCards(B(), defs, n);
    if (used < n) { S.acct.bal += Math.min(fromAcct, n - used); }      // (never: n ≤ owed — kept for safety)
    flushShared(); saveSoon();
    note("pay", { n: used }); emit("bank:pay", { n: used });
    return used;
}
export const owedCards = () => R.owedCards(B());

// ── points → a reward ─────────────────────────────────────────────────────
export function redeemables() { return REDEEM.map(r => Object.assign({}, r, { have: R.points(B(), r.cards || null), ok: R.points(B(), r.cards || null) >= r.pts })); }
export function redeem(id) {
    const r = REDEEM.find(x => x.id === id);
    if (!r || !live()) return { ok: false, why: "unknown" };
    if (r.give === "upgrade" && !(ctx.abroad && ctx.abroad.canUpgrade && ctx.abroad.canUpgrade())) return { ok: false, why: "noflight" };
    if (r.give === "night" && !(ctx.hotel && ctx.hotel.comp)) return { ok: false, why: "nohotel" };
    if (!R.redeem(B(), r)) return { ok: false, why: "points" };
    if (r.give.startsWith("perk:") && ctx.perks && ctx.perks.give) ctx.perks.give(r.give.slice(5), { from: "your card's points" });
    else if (r.give === "upgrade") ctx.abroad.upgrade("points");
    else if (r.give === "night") ctx.hotel.comp({ nights: 1, from: "card points" });
    saveSoon(); note("redeem", { id }); emit("bank:redeem", { id, pts: r.pts });
    return { ok: true };
}
/** A cardholder's Kugel Lounge (abroad/jfk.js asks): the TKA card or the Onyx. */
export const lounge = () => live() && Object.keys(B().cards).some(id => { const d = defOf(id); return d && d.lounge; });

// ── the mailbox (the house her day starts at — the cameras' mailbox; their notices first) ──
const mailSpot = {
    r: 2.2, first: true, short: "MAIL",
    pos() {
        if (!live() || !unreadMail().length || !(ctx.foot && ctx.foot.active && ctx.state === "footRun") || !(ctx.town && ctx.town.active)) return null;
        if (ctx.cameras && ctx.cameras.unread && ctx.cameras.unread() > 0) return null;
        const m = ctx.cameras && ctx.cameras.mailbox ? ctx.cameras.mailbox() : null;
        return m && m.town === ctx.town.id ? { x: m.x, z: m.z } : null;
    },
    label: () => CL.mailHand,
    act() { readMail(); },
};
export function readMail() {
    const list = unreadMail();
    for (const m of list) m.read = true;
    if (B().stmt) B().stmt.read = true;
    saveSoon();
    return showStatement({ letters: list.map(m => ({ k: m.k, what: m.what || "" })) });
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(mailSpot); });

// ── where the brand lives: the clothes counter (its clerk), Sal (dealers/index.js asks), the TKA counter (abroad/jfk.js asks) ──
on("interior:enter", ({ id }) => {
    if (id !== "clothesShop" || !live()) return;
    const rt = current();
    const h = rt && rt.hots.find(x => x.id === "counter");
    if (!h || h.bank) return;
    const orig = h.action;
    h.bank = true;
    h.action = async r => {
        const who = rt.byId.clerk, o = { emoji: "👗", color: "#AD1457", person: who }, name = (who && who.name) || "The clerk";
        // (golden rule 13: her own business at the counter first — the card's pitch after it, never before)
        const out = await orig(r);
        if (!rt.disposed) await offerAt("clothes", { say: l => rt.say(name, l, o), choose: (q, op) => rt.choose(name, q, op, o) });
        return out;
    };
});

// ── the people who notice her cards (ctx.connect rows) ──
on("boot", () => {
    const C = ctx.connect;
    if (!C || !C.add) return;
    const has = id => live() && !!B().cards[id];
    C.add({ id: "bankOnyx", who: "teller", where: "greet:bank", cap: { days: 1 },
        when: () => has("black"),
        line: () => "Ms. Lulu. The Onyx. Please — skip the rope. The manager's office has the GOOD lollipops. And a chair that isn't bolted down.",
        effect: () => { }, knows: () => "carries the Onyx — skips the rope" });
    C.add({ id: "salConcierge", who: "sal", where: "greet:sal", cap: { days: 1 },
        when: () => has("dealer") || has("black"),
        line: () => has("black") ? "The ONYX. Sit, sit. Espresso? I'll get the espresso myself. Nobody touches the espresso but me." : "A Mazelati Financial member! The concierge is yours — coffee, the good chair, no waiting. Never waiting.",
        effect: () => { }, knows: () => "a Mazelati Financial member — the concierge treatment" });
    if (C.PEOPLE && !C.PEOPLE.tka) C.PEOPLE.tka = { name: "Shira", at: "the TKA counter", icon: "✈️", color: "#1A237E" };
    C.add({ id: "tkaMiles", who: "tka", where: "greet:tka", cap: { days: 1 },
        when: () => has("tka"),
        line: () => "A Kugel Miles member! The lounge is yours, motek — any ticket. Tell them Shira said.",
        effect: () => { }, knows: () => "a Kugel Miles member — the lounge with any ticket" });
});

/** What she owns that is neither a home nor a car, at what she paid, the dearest first: [{ id, name, paid }]. (A ship for 240,000 counted for nothing: whoever asked
 *  what she was worth, City Hall's receptionist or the Bureau with a clipboard, was told about her hatchback.) Not what she took or had copied. */
export function things() {
    const f = id => (save3d.f && save3d.f[id]) || {}, L = [], add = (id, name, paid) => { if (paid > 0) L.push({ id, name, paid: Math.round(paid) }); }, of = (id, fn) => { try { fn(f(id)); } catch (e) { console.warn("[bank] things", id, e); } };
    of("yacht", s => { if (s.own != null && !s.towed) add("yacht", "a ship", s.paid); });
    of("chopper", s => { if (s.mine) add("chopper", "a helicopter", HELI.price + (s.gilt ? HELI.gold : 0)); });
    of("jewels", () => { const J = ctx.jewels; if (J && J.on) add("jewels", J.count() > 1 ? "diamonds, several" : "a diamond", J.pieces.filter(p => J.owns(p.id) && !((f("jewels").own || {})[p.id] || {}).fake && !((f("jewels").own || {})[p.id] || {}).hot).reduce((a, p) => a + (p.price || 0), 0)); });
    of("gallery", s => add("gallery", "art", (s.own || []).filter(o => o && !o.fake && !o.hot && !o.gone).reduce((a, o) => a + (o.paid || 0), 0)));
    of("wrecks", s => { const M = Object.values(s.mine || {}); add("wrecks", M.length > 1 ? "houses that are falling down" : "a house that's falling down", M.reduce((a, r) => a + (r.ask || 0) + (r.spent || 0), 0)); });
    return L.sort((a, b) => b.paid - a.paid);
}
/** Her net worth (ctx.bank.worth): homes, cars and things at what she paid, no market invented. */
export function worth() {
    let homes = [], cars = [], mort = 0;
    try { homes = (ctx.realestate && ctx.realestate.owned ? ctx.realestate.owned() : []).map(h => h.price || h.paid || 0); } catch (e) { /* */ }
    try { mort = (ctx.realestate && ctx.realestate.mortgages ? ctx.realestate.mortgages() : []).reduce((a, m) => a + Math.max(0, (m.total || 0) - (m.paid || 0)), 0); } catch (e) { /* */ }
    if (live()) mort += R.loansOwed(B());      // (the bank's loans — a carried-over mortgage lives here, never in both)
    try { cars = (shared.get().ownedSkins || []).map(carPaid); } catch (e) { /* */ }
    const held = Object.values(B().cards).reduce((a, c) => a + c.held, 0);
    return R.worth({ coins: wallet.coins, banked: live() ? S.acct.bal : 0, held: live() ? held : 0, debt: (live() ? R.owedCards(B()) : 0) + mort, homes, cars, things: things().map(x => x.paid), score: live() ? score().score : null });
}
export { pick };
