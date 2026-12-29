// features/realestate/rent.js — 🧑 TENANTS + RENT, and 🪧 SELLING (stage 3).
//
// RENT (golden rule 5 by ECONOMICS — ci/limits, no wall): a home with a tenant earns RENT.share (1 %) of its value per
// real day she PLAYS, into that home's mailbox (✋ 📬 to collect; it piles up to RENT.pileDays days' worth), less its
// upkeep + property tax — her n-th house costs keep(n) of its rent (data.js), and a tenant is away now and then
// (RENT.vacancy): each house adds a little less than the one before and ALWAYS adds (golden rule 14 › More never makes
// less: netShare(n) = 0.95 × 0.8^n ≥ 0.1) — never a money printer: each house costs its price, and a vacant day its bills. A mailbox in the red
// is the tax office's letter: collecting it pays the bill (never below 0). Days she
// doesn't play earn nothing. The tenant moves in the day after the realtor finds them; a home with a tenant can't be
// redecorated (it's their home now); she can ask them to leave any time.
//
// SELLING: through the realtor, at today's value − SALE.fee (10 %). The value only drifts ±3.5 % over the real days, so
// buying and selling again always loses at least ~3 % (no arbitrage). A home with a mortgage: the sale pays the bank off
// first (the early pay-off price, half the remaining fee off) and she gets the rest — never below zero (if the sale
// doesn't cover it, the bank calls it even).
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { RENT, SALE, TENANTS, netRent } from "./data.js";
import { registry, S } from "./registry.js";
import { valueOf, today } from "./market.js";
import { payoff } from "./mortgage.js";
import { log } from "./deal.js";
import { flatWorth, isApt } from "./flats.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const valueOfOwned = (id, h) => { const w = flatWorth(id, h); return w != null ? w : valueOf({ id, price: (h && h.price) || 0 }); };          // (a wreck she fixed and kept — features/wrecks: its own worth is its price, `good` = × an ordinary house's rent)

// ── tenants ──────────────────────────────────────────────────────────────
export const tenantOf = id => { const r = S.rent[id]; return r && r.tenant != null ? TENANTS[r.tenant % TENANTS.length] : null; };
/** Find a tenant for one of her homes: they move in tomorrow (the next played day). who: that one (TENANTS index). → the tenant | null */
export function findTenant(id, who = null) {
    if (!registry.mine(id) || tenantOf(id) || isApt(id)) return null;          // (a co-op: the board lets nobody rent out — the realtor says so)
    // (nobody rents two of her homes at once while there is somebody else to ask; who never moves in by themselves: `only`)
    const taken = new Set(Object.values(S.rent).filter(r => r && r.tenant != null).map(r => r.tenant % TENANTS.length));
    const all = TENANTS.map((x, i) => i).filter(i => !TENANTS[i].only), free = all.filter(i => !taken.has(i)), L = free.length ? free : all;
    const k = who != null && TENANTS[who] ? who : L[Math.floor(Math.random() * L.length)];
    S.rent[id] = { tenant: k, since: today() + 1, pile: (S.rent[id] && S.rent[id].pile) || 0 };      // (what the last one left in the mailbox is still there)
    saveSoon();
    emit("realestate:tenant", { id, phase: "in", who: TENANTS[k].name });
    emit("stat", { id: "reTenants", n: 1 });
    return TENANTS[k];
}
/** The tenant leaves (rent already in the mailbox stays hers). */
export function tenantOut(id) {
    const r = S.rent[id];
    if (!r || r.tenant == null) return false;
    r.tenant = null;
    if (!r.pile) delete S.rent[id];
    saveSoon();
    emit("realestate:tenant", { id, phase: "out" });
    return true;
}
/** Today's rent for each tenanted home (a tenant only pays from the day after they moved in), net of its upkeep + tax
 *  (keep(n): n = its place among the homes she holds, in the order she bought them) — can be below 0 (the bills). */
/** What a law or the town's rents do to what a tenant pays (features/bigidea): × on the day's rent; a law that RAISES them
 *  empties a flat now and then. The whole day's figure moves with it, bills too, so one more house still always adds. */
const feels = town => (ctx.bigidea && ctx.bigidea.price ? ctx.bigidea.price("rent", town, true) : { x: 1, do: "" });
export const LEAVES = 0.05;
const hashOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };      // (mixed: without it two days that differ by one digit came out side by side, and a tenant who was away was away for ten days in a row)
export function rentToday(d = today()) {
    const rows = [], mine = registry.listFor(null).filter(h => !h.seized && !h.lost && !isApt(h.id));          // (a flat has no tenant: it doesn't stand in the row that makes the next house earn a little less)
    mine.forEach((h, n) => {
        const r = S.rent[h.id];
        if (!r || r.tenant == null || d < r.since) return;
        const law = feels(h.town), vacant = !(ctx.landlady && ctx.landlady.settled(h.id)) && hashOf(`${h.id}|${d}`) < RENT.vacancy + (law.do === "raise" ? LEAVES : 0);      // (a tenant for life is never away: features/landlady)
        rows.push({ id: h.id, n: Math.round(netRent(valueOfOwned(h.id, h), n, vacant) * law.x * (h.good || 1)) || 0, vacant, law: law.do });
    });
    return rows;
}
/** A new PLAYED day: each tenant pays into their mailbox (capped across every home + a pile limit per home). */
export function tick() {
    const d = today();
    if (S.days.rent == null) { S.days.rent = d; return; }
    // (the phone's clock stood days ahead and was put back: no rent came until that day came round. It starts again from today, nothing paid for it)
    if (d < S.days.rent - 1) { S.days.rent = d; for (const id in S.rent) if (S.rent[id] && S.rent[id].since > d + 1) S.rent[id].since = d + 1; saveSoon(); return; }
    if (d <= S.days.rent) return;
    S.days.rent = d;
    let total = 0;
    for (const row of rentToday(d)) {
        const r = S.rent[row.id];
        const top = Math.abs(row.n) * RENT.pileDays;
        r.pile = Math.max(-top, Math.min((r.pile || 0) + row.n, Math.max(r.pile || 0, top)));
        total += row.n;
    }
    if (total) emit("realestate:rent", { day: d, total });
    saveSoon();
}
/** ✋ the mailbox: collect what's piled up there. → coins (0 = nothing yet) */
export function collect(id) {
    const r = S.rent[id];
    if (r && (r.pile || 0) < 0) {        // (the tax office's letter: the bill is paid from her wallet, never below 0)
        const bill = Math.min(wallet.coins, Math.round(-r.pile));
        if (bill > 0) wallet.spend(bill);
        r.pile = 0; S.earned -= bill; saveSoon();
        log({ ev: "rentBill", id, n: bill });
        return -bill;
    }
    const n = r ? Math.max(0, Math.round(r.pile || 0)) : 0;
    if (!n) return 0;
    r.pile = 0;
    if (r.tenant == null) delete S.rent[id];
    S.earned += n;
    saveSoon();
    if (ctx.G && ctx.state !== "title") { import("../../core/driving.js").then(m => m.addCoins(n, "rent")).catch(() => wallet.add(n)); }
    else wallet.add(n);
    log({ ev: "rent", id, n });
    emit("stat", { id: "reRent", n });
    return n;
}

/** What the tenant says about the rent with the envelope ("" = the usual). */
export const rentWord = id => { const h = registry.get(id); return h ? feels(h.town).say || "" : ""; };
/** Does a law say nobody pays rent there? */
export const rentFree = id => { const h = registry.get(id); return !!h && feels(h.town).x === 0; };

// ── selling ──────────────────────────────────────────────────────────────
/** What selling a home gets her today: { value, fee, bank (paid to the bank), net }. */
export function quote(id) {
    const h = registry.get(id);
    if (!h) return null;
    const value = valueOfOwned(id, h), fee = h.gift ? 0 : Math.round(value * SALE.fee);          // (the one she was given: a coin back for the coin it cost, features/apartments/gift.js)
    const m = S.mortgage[id], bl = !m && ctx.bank && ctx.bank.payoffFor ? ctx.bank.payoffFor(id) : 0, bank = m ? payoff(m) : bl;
    // (features/bank: a sale that doesn't cover the bank's loan → `short`: she brings the rest, or keeps the home)
    return { value, fee, bank, net: Math.max(0, value - fee - bank), short: Math.max(0, bank - (value - fee)), bankLoan: bl > 0 };
}
/** Sell it: the house goes back on the market, the coins to her. → the quote | null */
export function sell(id) {
    const q = quote(id), h = registry.get(id);
    if (!q || !h) return null;
    // (features/bank: a lien → no selling; a loan → the sale pays it off first — the bank's share comes off the price, and a
    //  short sale needs the rest from her account / pocket before anything moves)
    if (ctx.bank && ctx.bank.lien && ctx.bank.lien()) return null;
    if (q.bankLoan) {
        if (q.short > 0) { if (!ctx.bank.payLoans || !ctx.bank.payDown(q.short)) return null; }
        const st = ctx.bank.settleSale(id, q.value - q.fee + q.short);
        if (!st.ok) { if (q.short > 0) wallet.add(q.short); return null; }
    }
    delete S.mortgage[id];
    const r = S.rent[id];
    const pile = r ? Math.max(0, Math.round(r.pile || 0)) : 0;      // (uncollected rent comes with the sale)
    delete S.rent[id];
    delete S.decor[id];
    registry.release(id, "sold");
    const n = q.net + pile;
    if (n) wallet.add(n);
    S.sold.push({ id, address: h.address, n: q.net, day: today() }); if (S.sold.length > 30) S.sold.shift();
    S.earned += q.net;
    log({ ev: "sold", id, n: q.net });
    saveSoon();
    emit("realestate:owner", { id, from: "lulu", to: null, price: q.net, why: "sold", address: h.address, town: h.town });
    emit("stat", { id: "reSold", n: 1 });
    return Object.assign({ pile }, q);
}
export { fmt };
