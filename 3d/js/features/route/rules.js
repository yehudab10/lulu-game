// features/route/rules.js — 🥤 the route's arithmetic, PURE (no page, no ctx): the game (index.js) and the Node sim
// (scripts/route-sim.mjs) both run THIS. A machine sells on the shared world clock, by the hour and the weekday, only what is
// in it; `settle` walks the game hours from the last time it was looked at to now — nothing ticks in the background.
import { HOUR_MS, MACHINES, STOCK, PRICE, SPOTS, JAM, OWE, REVIEW, THEFT, SHLOIMY, TRUNK, LOBBY, TIME, HELPER, CART, LUNCH, REGULARS } from "./data.js";

/** A small seeded hash → 0..1 (the same machine, the same sale → the same jam: friends' screens and reloads agree). */
export function h01(s) {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** How many of a spot's thirsty people buy at this price (1 at PRICE.ref, fewer above, a few more below). */
export const demand = (price, pay = 0) => Math.exp(-(price - PRICE.ref - pay) / PRICE.k);   // (pay: a new machine's card reader + cold door)
/** People a game hour at a spot who'd buy at PRICE.ref: its peak × the hour's span × (Shabbos / Yom Tov: `holy`). */
export function traffic(spot, hour, holy) {
    const S = typeof spot === "string" ? SPOTS[spot] : spot;
    if (!S) return 0;
    let m = 0;
    for (const [a, b, k] of S.hours) if (hour >= a && hour < b) { m = k; break; }
    return S.peak * m * (holy ? S.holy : 1);
}
/** What a spot is worth a game day to a full machine at `price` (its people × the margin) — Shloimy's price to leave a spot. */
export function worthDay(spotId, price = PRICE.start) {
    let n = 0;
    for (let h = 0; h < 24; h++) n += traffic(spotId, h + 0.5, false) * demand(price);
    return n * (price - STOCK.caseCost / STOCK.case);
}
/** A fresh machine record (hers, in the save). */
export function machine(id, kind, spotKey, at) {
    const M = MACHINES[kind] || MACHINES.dented;
    return { id, kind, spot: spotKey || null, stock: 0, price: PRICE.start, box: 0, sold: 0, at: at || 0, jam: false, n: 0,
        owed: 0, carry: 0, stale: 0, rent: null, raised: 0, hold: M.hold, placed: at || 0, rv: null };
}
/** The rent a spot names for a new machine (a copy: it rises per machine). */
export const rentOf = spotId => Object.assign({}, (SPOTS[spotId] || {}).rent || {});

/**
 * Walk a machine from m.at to `to` (ms on the shared clock), selling by the game hour. env: { hourAt(ms), holyAt(ms) }.
 * share = the machine's share of the spot's people (1 / the machines in that building) · reg = her regulars there (regularsOf), while
 * she has been by herself lately (m.by). Mutates m; → { sold, gross, stale, jammed }.
 * Bounded: it stops early once the machine is empty / jammed (only flat rent keeps adding, a day at a time).
 */
export function settle(m, spotId, to, env, share = 1, reg = 0) {
    const out = { sold: 0, gross: 0, stale: 0, jammed: false, robbed: 0, gum: false };
    if (!m || !m.spot || !(to > m.at)) { if (m && !(m.at > 0)) m.at = to; return out; }
    const S = SPOTS[spotId], M = MACHINES[m.kind] || MACHINES.dented, rent = m.rent || {};
    let t = m.at;
    const flatDay = rent.flat || 0;
    // flat rent is owed for every game day it stands, selling or not
    if (flatDay) m.owed += flatDay * (to - m.at) / (HOUR_MS * 24);
    const DAY = HOUR_MS * 24;
    // 🦹 / 😤 each game day she was away rolls once (a pure hash of the machine + the day: the same on every reload) — with
    // the box as it stood when that day began
    const rolls = (t0, t1) => {
        for (let k = Math.floor(t0 / DAY) + 1, kEnd = Math.floor(t1 / DAY), n = 0; k <= kEnd && n < 400; k++, n++) {
            if (m.box > 0 && !env.noTheft) {
                const p = (THEFT.perDay + THEFT.per100 * m.box / 100) * (THEFT.spot[spotId] != null ? THEFT.spot[spotId] : 1);
                if (h01(`${m.id}:theft:${k}`) < p) { const c = Math.round(m.box * THEFT.share); m.box -= c; out.robbed += c; }
            }
            if (m.rival && !m.jam && h01(`${m.id}:gum:${k}`) < Math.min(SHLOIMY.gum.max, SHLOIMY.gum.perDay * (1 + (m.rivalDays || 0) / 7))) { m.jam = true; out.gum = true; }
            if (m.rival) m.rivalDays = (m.rivalDays || 0) + 1;
        }
    };
    if (S && m.stock > 0) {
        // (beside Big Shloimy's machine the lobby's people pick by price: her part = her demand / both machines')
        const dm = demand(m.price, M.pay || 0), d = m.rival ? dm * dm / (dm + demand(m.rival === "calm" ? SHLOIMY.price : SHLOIMY.undercut)) : dm;
        let steps = 0;
        while (t < to && m.stock > 0 && steps < 24 * 400) {
            const step = Math.min(HOUR_MS, to - t), mid = t + step / 2;
            const want = traffic(S, env.hourAt(mid), env.holyAt(mid)) * d * share * (1 + (reg && m.by && mid - m.by < REGULARS.days * DAY ? reg : 0)) * (step / HOUR_MS);
            // stale stock: a share of what's in it goes off as the hours pass
            m.stale = (m.stale || 0) + m.stock * STOCK.stale * step / (HOUR_MS * 24);
            if (m.stale >= 1) { const g = Math.min(m.stock, Math.floor(m.stale)); m.stale -= g; m.stock -= g; out.stale += g; if (m.stock <= 0) break; }
            if (!m.jam) m.carry += want;          // (jammed: it only sits there going stale)
            while (m.carry >= 1 && m.stock > 0 && !m.jam) {
                m.carry -= 1; m.stock--; m.n++; m.sold++; out.sold++;
                m.box += m.price; out.gross += m.price;
                if (h01(`${m.id}:jam:${m.n}`) < M.jam) { m.jam = true; out.jammed = true; }
            }
            rolls(t, t + step);
            t += step; steps++;
        }
        if (m.stock <= 0) m.carry = 0;
    }
    if (t < to) rolls(t, to);
    m.at = to;
    return out;
}
/** Collecting the box: the landlord's cut comes off the top; flat rent owed is paid from the box (never from her wallet here).
 *  → { take (hers), cut, flat (paid), owed (left owing) }. */
export function collect(m) {
    const rent = m.rent || {}, cut = Math.round(m.box * (rent.cut || 0));
    let take = m.box - cut;
    const pay = Math.min(take, Math.floor(m.owed));
    take -= pay; m.owed -= pay;
    m.box = 0;
    return { take, cut, flat: pay, owed: Math.floor(m.owed) };
}
/** The landlord looks at the rent once a week, like any lease (data.js › REVIEW): sold more a game day than `notice` since the
 *  last look → the rent goes up (the next look compares again — a machine that slows down stops the rises). now = ms. → bool */
export function maybeRaise(m, spotId, now) {
    const S = SPOTS[spotId];
    if (!S) return false;
    const rv = m.rv || (m.rv = { at: m.placed != null ? m.placed : now, sold: 0 });
    const days = (now - rv.at) / (HOUR_MS * 24);
    if (days < REVIEW.days) return false;
    const perDay = (m.sold - rv.sold) / days;
    m.rv = { at: now, sold: m.sold };
    if (!(perDay > S.notice)) return false;
    const r = m.rent || (m.rent = rentOf(spotId));
    if (S.raise.cut != null) r.cut = (r.cut || 0) + S.raise.cut;
    if (S.raise.favour != null) r.favour = (r.favour || 0) + S.raise.favour;
    if (S.raise.flat != null) r.flat = Math.round((r.flat || 0) * (1 + S.raise.flat));
    m.raised++;
    return true;
}
/** Refill from the loose items in her car (cases are opened as needed — what's left stays in the car); the favour's share
 *  goes to the desk. → { used (items out of her car), items (into the machine), favour } */
export function refill(m, have) {
    const room = Math.max(0, m.hold - m.stock), used = Math.max(0, Math.min(room, Math.floor(have)));
    const fav = (m.rent && m.rent.favour) ? Math.round(used * m.rent.favour) : 0;
    m.stock += used - fav;
    m.stale = 0;
    return { used, items: used - fav, favour: fav };
}
/** A whack: the i-th try's chance (JAM.whacks), seeded. → freed? */
export function whack(m, i) {
    const p = JAM.whacks[Math.min(i, JAM.whacks.length - 1)];
    const ok = h01(`${m.id}:whack:${m.n}:${i}`) < p;
    if (ok) m.jam = false;
    return ok;
}
/** Does the landlord unplug it? (flat rent owed beyond OWE.days game days of it) */
export const unplugged = m => !!(m.rent && m.rent.flat && m.owed > m.rent.flat * OWE.days);
/** A pure Shabbos / Yom Tov guess for a time in the past (the real weekday: Friday 17:00 → Saturday 20:00, local). The game
 *  uses ctx.seasons for "now"; the walk over hours she was away uses this. */
export function holyGuess(ms) {
    const d = new Date(ms), wd = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    return (wd === 5 && h >= 17) || (wd === 6 && h < 20);
}

/** 👋 The regulars of her i-th machine (0 = her first): data.js › REGULARS. */
export const regularsOf = i => REGULARS.first * Math.pow(REGULARS.keep, Math.max(0, i));

/** 🏪 A lobby with n machines draws its people × lobbyMult(n) (more choice → a few more sales; data.js › LOBBY) — rises, never falls. */
export function lobbyMult(n) { let m = n > 0 ? 1 : 0, step = LOBBY.choice; for (let i = 1; i < n; i++) { m += step; step *= LOBBY.keep; } return m; }
/** One machine's share of its lobby's people when n machines stand there. */
export const lobbyShare = n => n > 1 ? lobbyMult(n) / n : 1;
/** Cases the car with this key holds (data.js › TRUNK; an unknown car → STOCK.trunk). */
export const trunkOf = key => (key && TRUNK.by[key] != null) ? TRUNK.by[key] : STOCK.trunk;
/** Her minutes for one round: the dock (+ another trip for every extra trunkful), each town's drive, and each stop — the first in
 *  a town full time, the next ones less (she's parked, she's loaded: data.js › TIME.cluster, never under TIME.floor), a second
 *  machine in the same lobby TIME.sameLobby. stops: [{ town, spot }] in the order she drives them; far: { town: minutes }. */
export function roundMin(stops, trips, far = {}) {
    let t = TIME.dock + TIME.perDockTrip * Math.max(0, trips - 1);
    const inTown = new Map(), lobby = new Set();
    for (const s of stops) {
        const k = inTown.get(s.town) || 0, key = `${s.town}:${s.spot}`;
        if (!k && far[s.town]) t += TIME.perTown + far[s.town];
        t += lobby.has(key) ? TIME.sameLobby : Math.max(TIME.floor, TIME.perMachine * Math.pow(TIME.cluster, k));
        inTown.set(s.town, k + 1); lobby.add(key);
    }
    return t;
}

// ── 🧑‍🔧 the helper (slice 4) ──
/** A new helper (hers, in the save): a seeded name + honesty; jobs: rounds always, the cart at `cart` (a town) or null. */
export function helper(seed, at, cart = null) {
    const name = HELPER.names[Math.floor(h01(`${seed}:name`) * HELPER.names.length)];
    const [lo, hi] = HELPER.honest, honesty = lo + (hi - lo) * h01(`${seed}:honest`);
    return { id: `h${seed}`, name, honesty, at, checked: at, till: 0, gross: 0, skimSince: 0, skimmed: 0, unpaid: 0, stock: 0, cart, quit: false, days: 0 };
}
/** His wage a game day: what he handles. */
export const wageOf = (H, n) => HELPER.base + HELPER.perMachine * n + (H.cart ? HELPER.cart : 0);
/** What the cart takes at a lunch run by someone who serves `skill` of the line (the pitch's people, its prices, its rent). */
export function lunchTake(P, skill) {
    const came = (LUNCH.to - LUNCH.from) * HOUR_MS / 1000 / P.gap, served = came * skill;
    const avg = CART.dishes.reduce((a, d) => a + d.price, 0) / CART.dishes.length * P.mult;
    return { gross: served * avg, cost: served * CART.caseCost / CART.caseN, rent: P.rent, served };
}
/** How slack he is after `d` game days nobody checked: the share of machines he still visits, the share of the take he skims. */
export const diligence = d => Math.max(HELPER.floor, 1 - HELPER.slack * d);
export const skimShare = (H, d) => Math.min(HELPER.skim.max, (HELPER.skim.base + HELPER.skim.grow * d) * (1 - H.honesty));
/**
 * Walk the helper from H.at to `to`: each game day at HELPER.hour (not on Shabbos / Yom Tov) he settles the machines, does his
 * round (collect → the till, whack, refill from cases he buys at the dock out of the till) on the machines he bothers with,
 * runs the lunch line if he has the cart, skims, and takes his wage. ms: [{ m, spotId, share }]; P: the cart's pitch (or null).
 * Mutates H + the machines; → { gross, skim, wage, cases, rounds, lunches, robbed, jams, quit }. Pure (seeded), bounded.
 */
export function helperWalk(H, ms, to, env, P = null) {
    const out = { gross: 0, skim: 0, wage: 0, cases: 0, rounds: 0, lunches: 0, robbed: 0, jams: 0, quit: false };
    if (!H || H.quit) return out;
    const DAY = HOUR_MS * 24, off = HELPER.hour * HOUR_MS;
    for (let k = Math.floor((H.at - off) / DAY) + 1, n = 0; n < 120; k++, n++) {
        const t = k * DAY + off;
        if (t > to) break;
        if (t <= H.at) continue;
        for (const o of ms) { const r = settle(o.m, o.spotId, t, env, o.share); out.robbed += r.robbed; }
        H.at = t; H.days++;
        if (env.holyAt(t)) continue;
        const d = (t - H.checked) / DAY, dil = diligence(d), sk = skimShare(H, d);
        let take = 0;
        ms.forEach((o, i) => {
            const m = o.m;
            if (!m.spot || m.off || h01(`${H.id}:go:${k}:${i}`) >= dil) return;
            const c = collect(m); take += c.take;
            for (let j = 0; m.jam && j < 3; j++) whack(m, j);
            const need = m.hold - m.stock;
            if (need > 0) {
                if (H.stock < need) { const cs = Math.ceil((need - H.stock) / STOCK.case); H.stock += cs * STOCK.case; H.till -= cs * STOCK.caseCost; out.cases += cs; }
                H.stock -= refill(m, H.stock).used;
            }
            maybeRaise(m, o.spotId, t);
        });
        out.rounds++;
        if (P && H.cart) {
            const L = lunchTake(P, HELPER.cartSkill * dil);
            take += L.gross - L.rent; H.till -= L.cost; out.lunches++;
        }
        const skim = Math.max(0, take * sk), cut = Math.max(0, take * HELPER.cut);
        take -= skim + cut; out.wage += cut; H.skimSince += skim; H.skimmed += skim; out.skim += skim;
        H.gross += take + skim; out.gross += take + skim;
        H.till += take;
        const w = wageOf(H, ms.length); out.wage += w;
        if (H.till >= w) { H.till -= w; H.unpaid = 0; } else { H.unpaid += w - Math.max(0, H.till); H.till = Math.min(H.till, 0); }
        if (H.unpaid > wageOf(H, ms.length) * HELPER.quitDays) { H.quit = true; out.quit = true; break; }
        if (d > HELPER.vanish.after && H.till > 0 && h01(`${H.id}:vanish:${k}`) < HELPER.vanish.perDay * (d - HELPER.vanish.after)) {
            out.vanished = Math.round(H.till); H.skimmed += H.till; H.vanished = Math.max(1, Math.round(H.till)); H.till = 0; H.quit = true; out.quit = true; break;
        }
    }
    return out;
}
/** She turns up: the till is hers (never below 0 — what he's short is his problem), and the books may give him away. → { till, caught } */
export function turnUp(H, now) {
    const till = Math.max(0, Math.round(H.till)), ratio = H.gross > 0 ? H.skimSince / Math.max(1, H.gross) : 0;
    const caught = H.skimSince >= 1 && h01(`${H.id}:catch:${Math.floor(now / HOUR_MS)}`) < HELPER.catch.base + HELPER.catch.per * ratio;
    const short = Math.round(H.skimSince);
    H.till = 0; H.gross = 0; H.checked = now;
    if (!caught) H.skimSince = 0;
    return { till, caught, short };
}
