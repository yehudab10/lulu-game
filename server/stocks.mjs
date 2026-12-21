// Shared Road — 📈🔔 PLAYERS GO PUBLIC (roadmap 74 C stage 2 = roadmap 77 A). Written by ci/stocks (v1), extended by ci/ipo
// (v2: the IPO itself — plan 3d/docs/next/ci-ipo.md). Under AGENTS golden rule 3 › STANDING APPROVAL — NOT deployed by its
// builders; KILL SWITCH world.mjs › WORLD.stocks (0 until the coordinator turns it on and tells the owner).
//
// ADDITIVE like /plaques/*: endpoints under /stocks/* + small tables; nothing that exists changes shape; an old client never
// calls them; a new client against an old server gets a 404 on /stocks/config and simply has no player listings.
//
// WHAT IT KEEPS (player id + numbers; the owner's username is read from accounts when shown; no IP stored):
//   stock_list  ticker (6 letters, the username filter) · owner's player id · kind + ref (her shop) · when · reporters ·
//               s = the listing's numbers (JSON: shares, the offering, the escrow, F, π, heat, flow…)
//   stock_hold  player id · ticker · n · cost · lost (losses taken on it — for restitution)
//   stock_books shop · real day · margin · related-party margin · sales   (fed by shops.mjs › onSale at each REAL sale)
//   stock_cust  shop · buyer's player id · real day · margin              (the auditor's "who are your customers")
//   stock_due   player id · coins the relay owes her (escrow releases, dividends, restitution, buy-outs) → /stocks/collect
//   stock_case  ticker · owner · when · numbers (a caught fraud, for her letter + court and the holders' letters)
//   stock_kv    the Restitution Fund's balance · bans · debts
//
// COINS (golden rule 5 — the market lines as amended 2026-12-21; the full ledger is the plan's §5): coins stay on the
// device; the relay keeps what must be shared + honest. A trade is always against THE FLOAT (the house: NPC funds) at
// stage 1's fee + spread + depth — never coins from one player's wallet to another's. The owner EARNS: the offering's
// proceeds (bought by the NPC funds, held in escrow, released 1/12 a real week), and her own part of her shop's profit
// stays hers; real holders get the float's share of every REAL sale's margin as dividends. A caught fraud: clawback →
// REAL holders made whole first → the fine → a debt cut from her later sales.
import * as A from "../3d/js/features/accounts/rules.js";
import * as R from "../3d/js/features/stocks/rules.js";
import * as P from "../3d/js/features/ipo/rules.js";
import { IPO, TICKERS } from "../3d/js/features/ipo/data.js";
import { LIST } from "../3d/js/features/stocks/data.js";
import { GOODS as SHOP_GOODS } from "./shops.mjs";

export const CONFIG = {
  v: 2,
  maxShares: 1e6,               // (a technical bound on one request, not a game limit)
  reportsToReplace: 3,
  writeGapMs: 1500, ipGapMs: 300,
  boardCacheMs: 60 * 1000,      // the board is computed at most once a minute (the Free plan's budget)
  maxListings: 60,              // (the board's size — a technical bound)
  ridKeepMs: 10 * 60 * 1000,    // a replayed order (the same request id) answers the first answer, nothing moves twice
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, TICK_RE = /^[A-Z]{6}$/, RID_RE = /^[A-Za-z0-9]{4,24}$/;
const KINDS = new Set(["shop"]);
const WRITES = new Set(["/stocks/audit", "/stocks/collect", "/stocks/list", "/stocks/report", "/stocks/delist", "/stocks/order", "/stocks/move", "/stocks/mine"]);
const WORDS = new Set(Object.values(TICKERS).flat());     // tickers ONLY from the fixed word list — no free text from players          // (a farm / her company when they have books on the relay — the plan §1)
const DAY = P.DAY;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on() → bool, clock, config,
 *  businessOf(kind, ref) → { owner, thumbs, seized, since, name } | null, shopsOf(pid) → n open shops,
 *  shelfOf(ref) → the shelf's average price ÷ cost (or 0), tillTake(pid, max) → coins taken from her shop till } */
export function createStocks(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map(), rids = new Map();
  const ALPHA = IPO.ledger.alpha, CHUNK = IPO.window, CUST_KEEP = 4 * IPO.window + 8;
  let ready = false, cache = null, lots = null;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS stock_list (t TEXT PRIMARY KEY, owner TEXT, kind TEXT, ref TEXT, at INTEGER, reports TEXT DEFAULT '')");
    q("CREATE INDEX IF NOT EXISTS stock_list_owner ON stock_list (owner)");
    q("CREATE TABLE IF NOT EXISTS stock_hold (pid TEXT, t TEXT, n INTEGER, cost INTEGER, PRIMARY KEY (pid, t))");
    for (const sql of ["ALTER TABLE stock_list ADD COLUMN s TEXT DEFAULT ''", "ALTER TABLE stock_hold ADD COLUMN lost INTEGER DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN acc REAL DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN dps REAL DEFAULT 0",
      "ALTER TABLE stock_hold ADD COLUMN cp INTEGER DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN cg INTEGER DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN gat INTEGER DEFAULT 0"]) { try { q(sql); } catch (e) { /* (already there) */ } }
    q("CREATE TABLE IF NOT EXISTS stock_books (ref TEXT, day INTEGER, m INTEGER, rp INTEGER, n INTEGER, PRIMARY KEY (ref, day))");
    q("CREATE TABLE IF NOT EXISTS stock_cust (ref TEXT, pid TEXT, day INTEGER, m INTEGER, PRIMARY KEY (ref, pid, day))");
    q("CREATE TABLE IF NOT EXISTS stock_due (pid TEXT PRIMARY KEY, coins INTEGER)");
    q("CREATE TABLE IF NOT EXISTS stock_case (t TEXT, owner TEXT, at INTEGER, s TEXT)");
    q("CREATE TABLE IF NOT EXISTS stock_kv (k TEXT PRIMARY KEY, v REAL)");
    q("CREATE TABLE IF NOT EXISTS stock_lot (ref TEXT PRIMARY KEY, s TEXT)");     // THE LEDGER — one row a shop's place; numbers only
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (now - last < gap) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;
    return body.pid;
  }
  const ok = (b) => ({ status: 200, body: b });
  const no = (why, extra = {}) => ok(Object.assign({ ok: false, why }, extra));
  const kv = (k) => ((q("SELECT v FROM stock_kv WHERE k = ?", k)[0]) || {}).v || 0;
  const kvSet = (k, v) => q("INSERT INTO stock_kv (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", k, v);
  const due = (pid, coins) => { coins = Math.floor(coins); if (pid && coins > 0) q("INSERT INTO stock_due (pid, coins) VALUES (?, ?) ON CONFLICT (pid) DO UPDATE SET coins = coins + excluded.coins", pid, coins); };
  const dueOf = (pid) => ((q("SELECT coins FROM stock_due WHERE pid = ?", pid)[0]) || {}).coins || 0;
  const biz = (r) => (opts.businessOf ? opts.businessOf(r.kind, r.ref) : null);
  const row = (t) => q("SELECT * FROM stock_list WHERE t = ?", t)[0] || null;
  const st = (r) => { try { return r && r.s ? JSON.parse(r.s) : null; } catch (e) { return null; } };
  const save = (t, L) => q("UPDATE stock_list SET s = ? WHERE t = ?", JSON.stringify(L), t);
  const holders = (t) => q("SELECT pid, n, cost, lost FROM stock_hold WHERE t = ?", t);
  const realHeld = (t) => ((q("SELECT SUM(n) AS n FROM stock_hold WHERE t = ?", t)[0]) || {}).n || 0;
  const r2 = (x) => Math.round(x * 100) / 100;

  // ── THE LEDGER (the coordinator's invariant, round 3) ─────────────────────────────────────────────────────────────
  // One row a shop's PLACE (its lot id — no player data), surviving delistings + account deletions. Coins IN for that lot:
  //   h  — what holders paid for shares (+ a case's clawbacks): only ever pays holders' PRINCIPAL back (cost + losses taken)
  //   d  — the real holders' part of each dividend cut / extra dividend: only pays dividends
  //   a  — the funds' part of the dividend cut, her extra dividends' rest, her money for going private
  // and THE ROOM: a·IN + alpha × the lot's clean margin of real sales this era (per 28-day stretch, the auditor's rules).
  // pay(): principal ← h, then the room · dividends ← d, then the room · everything else (the bell, the escrow, her stake,
  // a holder's GAIN, a buy-out's premium) ← the room only. So OUT ≤ IN + alpha·margin by construction, whatever the price did.
  // A new era (the place changes hands — `since` moves) keeps the place's DEBT but none of its unused room.
  const LOT0 = (since) => ({ since, mDay: P.dayOf(since), mLife: 0, hIn: 0, hOut: 0, aIn: 0, aOut: 0, dIn: 0, dOut: 0, bells: 0, ban: 0, owe: 0, cases: 0, tIn: 0, tOut: 0, tM: 0 });
  function cleanOver(ref, d0, d1) {
    if (!(d1 > d0)) return { M: 0 };
    const days = q("SELECT m, rp FROM stock_books WHERE ref = ? AND day > ? AND day <= ?", ref, d0, d1);
    if (!days.length) return { M: 0 };
    const custs = q("SELECT pid, SUM(m) AS m FROM stock_cust WHERE ref = ? AND day > ? AND day <= ? GROUP BY pid", ref, d0, d1);
    return P.cleanMargin(days, custs);
  }
  function fold(K, now) {
    const today = P.dayOf(now);
    if (today - K.mDay > 15 * CHUNK) { K.mDay = today - 15 * CHUNK; K._d = true; }
    while (K.mDay + CHUNK < today) {            // (a finished 28-day stretch → its clean margin, once; older than the customers' rows → 0, the careful side)
      const d0 = K.mDay, pm = K.pm || 0;           // (pm: what this stretch already counted while it was open — the room never shrinks)
      K.mLife += d0 + 1 >= today - CUST_KEEP ? Math.max(pm, cleanOver(K.ref, d0, d0 + CHUNK).M) : pm;
      K.mDay = d0 + CHUNK; K.pm = 0; K._d = true; K._m = null;
    }
  }
  const mNow = (K, now) => {
    if (K._m == null) { const part = cleanOver(K.ref, K.mDay, Math.min(P.dayOf(now), K.mDay + CHUNK)).M; if (part > (K.pm || 0)) { K.pm = part; K._d = true; } K._m = K.mLife + Math.max(part, K.pm || 0); }
    return K._m;
  };
  function lot(ref, now) {
    ref = String(ref);
    if (lots && lots.has(ref)) return lots.get(ref);
    const rw = q("SELECT s FROM stock_lot WHERE ref = ?", ref)[0];
    let K = null; try { K = rw && rw.s ? JSON.parse(rw.s) : null; } catch (e) { K = null; }
    const b = opts.businessOf ? opts.businessOf("shop", ref) : null, since = b ? Math.floor(Number(b.since) || 0) : null;
    if (!K) { K = LOT0(since != null ? since : now); K._d = true; }
    K.ref = ref; K._m = null;
    fold(K, now);
    if (since != null && since !== K.since) {   // a new era: the debt stays with the place, the unused room doesn't
      const m = mNow(K, now), bal = K.aIn + ALPHA * m - K.aOut;
      K.tM += m;
      Object.assign(K, { since, mDay: Math.max(K.mDay, P.dayOf(since)), mLife: 0, pm: 0, aIn: Math.min(0, bal), aOut: 0, _m: null, _d: true });
      fold(K, now);
    }
    if (!lots) lots = new Map();
    lots.set(ref, K);
    return K;
  }
  function withLots(fn) {
    const outer = lots;
    if (!outer) lots = new Map();
    try { return fn(); } finally {
      if (!outer && lots) {
        for (const K of lots.values()) if (K._d) { const { ref, _d, _m, ...o } = K; q("INSERT INTO stock_lot (ref, s) VALUES (?, ?) ON CONFLICT (ref) DO UPDATE SET s = excluded.s", ref, JSON.stringify(o)); }
        lots = null;
      }
    }
  }
  const room = (K, now) => K.aIn + ALPHA * mNow(K, now) - K.aOut;
  function inflow(K, coins, b = "a") {
    coins = Number(coins) || 0;
    if (!K || !(coins > 0)) return;
    if (b === "h") K.hIn += coins; else if (b === "d") K.dIn += coins; else K.aIn += coins;
    K.tIn += coins; K._d = true;
  }
  /** THE ONE GATE: every coin the market credits goes through here. → what it can pay now (the rest: "no buyers today").
   *  kind: "p" a holder's principal (h first) · "d" a dividend (d first) · "g" a holder's gain · "o" the owner's money (the bell,
   *  the escrow weeks, her stake) — which waits behind every holder's gain still queued on the lot (K.gq). */
  function pay(K, want, kind, now) {
    want = Math.max(0, Math.floor(Number(want) || 0));
    if (!want || !K) return 0;
    let got = 0;
    if (kind === "p") { const x = Math.max(0, Math.min(want, Math.floor(K.hIn - K.hOut))); K.hOut += x; got += x; }
    else if (kind === "d") { const x = Math.max(0, Math.min(want, Math.floor(K.dIn - K.dOut))); K.dOut += x; got += x; }
    const a = Math.max(0, Math.min(want - got, Math.floor(room(K, now) - (kind === "o" ? Math.max(0, K.gq || 0) : 0)))); K.aOut += a; got += a;
    if (got) { K.tOut += got; K._d = true; }
    return got;
  }

  /** Lazy dividends: the listing keeps ONE running "coins per share" (L.dps); a holder is settled when she is touched (an
   *  order, collect) — no write per holder per sale (the Free plan). Paid through the gate (the d bucket). */
  function accrue(t, L, h, K, now) {
    if (!h || !L) return;
    const owed = (Number(h.acc) || 0) + Math.max(0, (L.dps || 0) - (Number(h.dps) || 0)) * (h.n || 0), c = Math.floor(owed);
    const got = c > 0 ? pay(K, c, "d", now) : 0;
    q("UPDATE stock_hold SET acc = ?, dps = ? WHERE pid = ? AND t = ?", owed - got, L.dps || 0, h.pid, t);
    if (got > 0) due(h.pid, got);
  }
  /** What a holding of a DELISTED listing becomes (pure): the buy-out at the exit price (+ going private's premium), a
   *  case's restitution (whole to what she paid + losses she took — not for an account that traded HER swings).
   *  → { p: principal claim, g: gain claim, lost } */
  function claimOf(h, L) {
    const n = h.n || 0, cost = h.cost || 0, lost = h.lost || 0, isCase = L.why === "case";
    const total = n > 0 ? R.sellGot(L.exitP || L.last || 0, n).paid + Math.floor(n * (L.prem || 0)) : 0;
    if (isCase) { const whole = Math.max(total, cost) + lost, p = Math.min(whole, cost + lost); return { p, g: whole - p, lost: 0 }; }
    const p = Math.min(total, cost); return { p, g: total - p, lost: lost + Math.max(0, cost - total) };
  }
  const claimable = (h, L) => L && L.state === "delisted" && ((h.n || 0) > 0 || (L.why === "case" && (h.lost || 0) > 0));
  function settleHold(h, L, now, K) {
    if (!claimable(h, L)) {
      if ((h.lost || 0) > 0 && L && L.state === "delisted" && L.why !== "case" && now - (L.out || now) > 91 * DAY) { q("UPDATE stock_hold SET lost = 0 WHERE pid = ? AND t = ?", h.pid, h.t); h.lost = 0; }
      return;
    }
    const c = claimOf(h, L);
    h.cp = (h.cp || 0) + c.p; h.cg = (h.cg || 0) + c.g; h.lost = c.lost; h.n = 0; h.cost = 0;
    if (c.g > 0 && K) { K.gq = (K.gq || 0) + c.g; K._d = true; }
    q("UPDATE stock_hold SET n = 0, cost = 0, lost = ?, cp = ?, cg = ? WHERE pid = ? AND t = ?", h.lost, h.cp, h.cg, h.pid, h.t);
  }
  function payClaims(h, K, now) {
    const p = (h.cp || 0) > 0 ? pay(K, h.cp, "p", now) : 0, g = (h.cg || 0) > 0 && (h.gat || 0) <= now ? pay(K, h.cg, "g", now) : 0;
    if (g) { K.gq = Math.max(0, (K.gq || 0) - g); K._d = true; }
    if (p || g) { q("UPDATE stock_hold SET cp = cp - ?, cg = cg - ? WHERE pid = ? AND t = ?", p, g, h.pid, h.t); due(h.pid, p + g); h.cp -= p; h.cg -= g; }
  }
  const HOLD_COLS = "pid, t, n, cost, lost, acc, dps, cp, cg, gat";
  const touched = (pid) => q(`SELECT ${HOLD_COLS} FROM stock_hold WHERE pid = ? AND (n > 0 OR cp > 0 OR cg > 0 OR lost > 0)`, pid);
  /** collect: her holdings settled (dividends, buy-outs, restitution, held gains) through the gate — her rows only. */
  function accruePid(pid, now) {
    for (const h of touched(pid)) {
      const r = row(h.t), L = r ? settle(r, now) : null;
      if (!L) continue;
      const K = lot(r.ref, now);
      accrue(h.t, L, h, K, now);
      settleHold(h, L, now, K);
      payClaims(h, K, now);
    }
  }
  /** What collect would bring (read-only, for 📱): dividends + claims, before the funds' bid is counted. */
  function pending(pid) {
    let x = 0;
    for (const h of touched(pid)) {
      const L = st(row(h.t));
      if (!L) continue;
      x += Math.floor((Number(h.acc) || 0) + Math.max(0, (L.dps || 0) - (Number(h.dps) || 0)) * (h.n || 0));
      if (claimable(h, L)) { const c = claimOf(h, L); x += c.p + c.g; }
      x += (h.cp || 0) + (h.cg || 0);
    }
    return x;
  }
  /** Her other shops that count as a BRANCH: four weeks old and selling (an empty shop claimed for the news isn't one). */
  function branchesOf(r, T) {
    if (!opts.shopRefsOf) return 0;
    const d1 = P.dayOf(T);
    let n = 0;
    for (const s of opts.shopRefsOf(r.owner) || []) {
      const id = s && (s.id || s.ref);
      if (!id || id === r.ref || T - (Number(s.since) || T) < IPO.branchAge * DAY) continue;
      if (((q("SELECT COUNT(*) AS n FROM stock_books WHERE ref = ? AND day > ? AND m > 0", id, d1 - IPO.window)[0]) || {}).n > 0) n++;
    }
    return n;
  }
  const bxOf = (L, n) => Math.round(Math.pow(1 + IPO.branch, Math.max(0, Math.min(L.bAnn || 0, n))) * 1000) / 1000;
  /** The Commission LOOKS NOW (a crooked move, a report, a swing): seeded by ticker + what + how many — the same answer each time. */
  function lookNow(r, L, now, what) {
    L.looks = (L.looks || 0) + 1;
    if (L.heat > 0.05 && R.h01("fcnow:" + r.t + ":" + what + ":" + L.looks) < P.lookOdds(L.heat)) return caught(r, L, now);
    return false;
  }
  /** The auditor's figures for a shop's 28 days ending at T (the relay's own books). */
  function books(ref, T) {
    const d1 = P.dayOf(T), d0 = d1 - IPO.window;
    const days = q("SELECT m, rp FROM stock_books WHERE ref = ? AND day > ? AND day <= ?", ref, d0, d1);
    const custs = q("SELECT pid, SUM(m) AS m FROM stock_cust WHERE ref = ? AND day > ? AND day <= ? GROUP BY pid", ref, d0, d1);
    return Object.assign(P.cleanMargin(days, custs), { sales: days.length });
  }
  /** The listing's state, brought up to now LAZILY (no timer): results weeks, escrow releases, the Commission's daily look,
   *  the shop gone → delisted. Returns L (saved) or null. */
  function settle(r, now) {
    const L = st(r);
    if (!L) return L;
    L.t = r.t;
    if (L.state === "delisted") {                 // (the Commission keeps reading a delisted tape for 90 days: a case can still open)
      const today = P.dayOf(now);
      if (!L.cases && L.heat > 0.05 && now - (L.out || now) < 90 * DAY && (L.hday || 0) < today) {
        for (let d = (L.hday || today - 1) + 1; d <= today; d++) { L.heat = P.fadeHeat(L.heat, 1); if (L.heat > 0.05 && P.looks(r.t, d, L.heat) && caught(r, L, now)) return L; }
        L.hday = today; save(r.t, L);
      }
      return L;
    }
    let dirty = false;
    // the shop gone / seized / changed hands → delisted, every real holder bought out at the last price (each when she collects)
    const b = biz(r);
    if (!b || b.owner !== r.owner || b.seized) { delist(r, L, now, b && b.seized ? "seized" : "gone"); return L; }
    const K = lot(r.ref, now);
    // results weeks
    while (L.wk < P.weekOf(L, now) && L.state !== "delisted") {
      const k = L.wk + 1, Tk = L.at + k * P.WEEK, real = books(r.ref, Tk).M;
      let rep = Math.round(real * (IPO.cook[L.cook] || 1));
      if (L.cook) { L.heat += IPO.heat.cookWeek[L.cook]; }
      if (L.hideNext && rep < L.Mlast) { rep = L.Mlast; L.hidden = 1; L.heat += IPO.heat.hide; L.fraudAt = L.fraudAt || Tk; }
      L.hideNext = 0;
      if (rep < L.Mlast * (1 - IPO.dumpDrop) && (L.sells || []).some((x) => x.at > Tk - IPO.dumpDays * DAY && x.at <= Tk)) { L.heat += IPO.heat.dump; L.dump = 1; L.fraudAt = L.fraudAt || Tk; }
      if (L.bAnn) L.bx = bxOf(L, branchesOf(r, Tk));          // (a branch given up, or gone quiet, stops counting — never a ratchet)
      Object.assign(L, P.results(L, rep));
      L.Mlast = rep; L.Mreal = real; L.wk = k;
      if (!L.cases) {                             // what the funds owe her, as the shop pays — through the gate (the rest waits)
        const give = (want) => { const x = pay(K, want, "o", now); if (x > 0) { due(r.owner, x); L.rel = (L.rel || 0) + x; L.got = (L.got || 0) + x; } return x; };
        if (L.later > 0) L.later -= give(L.later);
        for (const sm of L.streams || []) { const w = P.streamWeek(sm, real); if (w.pay > 0) L.later = (L.later || 0) + w.pay - give(w.pay); sm.left = w.left; }
      }
      L.streams = (L.streams || []).filter((sm) => sm.left > 0);
      if (P.quote(L, Tk) < IPO.delistAt * L.ipo) { delist(r, L, Tk, "fell"); return L; }
      dirty = true;
    }
    // the Commission's daily look (a look at an honest tape finds nothing)
    const today = P.dayOf(now);
    if (L.hday < today) {
      for (let d = L.hday + 1; d <= today; d++) {
        L.heat = P.fadeHeat(L.heat, 1);
        if (L.heat > 0.05 && P.looks(r.t, d, L.heat) && caught(r, L, Math.max(now - (today - d) * DAY, L.at))) return L;
      }
      L.hday = today; dirty = true;
    }
    if (L.state === "halted" && now >= L.haltUntil) { L.state = "listed"; dirty = true; }
    if (L.fades && L.fades.length) { const n0 = L.fades.length; L.fades = L.fades.filter((e) => now - e.at < e.days * DAY); dirty = dirty || n0 !== L.fades.length; }
    if (dirty && L.state !== "delisted") save(r.t, L);
    return L;
  }
  /** Delisted: the house buys every real holder out at the bid of the last price — LAZILY (each holder's claim is made when
   *  she collects: no write per holder here). Closing the doors while the funds still pay her is a breach. */
  function delist(r, L, T, why) {
    const p = P.exitPrice(L, T);
    const left = (L.streams || []).reduce((a, sm) => a + sm.left, 0) + (L.later || 0);
    if (left > 0 && (why === "gone" || why === "seized")) {      // she closed the doors while the funds were still paying: a breach
      const debt = Math.max(0, Math.floor((L.got || 0) - (L.back || 0)));   // (all the funds paid her − what her dividends paid them back)
      if (r.owner) { kvSet("owe:" + r.owner, kv("owe:" + r.owner) + debt); kvSet("ban:" + r.owner, T + IPO.ban); }
      const K = lot(r.ref, T); K.ban = Math.max(K.ban || 0, T + IPO.ban); K._d = true; L.breach = 1;
    }
    L.streams = []; L.later = 0;
    L.state = "delisted"; L.why = why; L.out = T; L.last = p; L.exitP = p;
    save(r.t, L); cache = null;
  }
  /** THE KNOCK — only for a crooked act on HER tape (cook / rumour / backdate / consultant / pump / hide / wash): the truth
   *  into the price, clawback, restitution FIRST (each holder's claim, lazily), the fine, a debt, a ban, delisted.
   *  On an honest tape the look finds nothing (→ false). */
  function caught(r, L, T) {
    if (!P.crooked(L)) { L.heat = 0; L.clear = (L.clear || 0) + 1; return false; }
    const K = lot(r.ref, T);
    const before = P.quote(L, T);
    L.F = Math.round(L.mult * (L.Mreal != null ? L.Mreal : L.Mlast / (IPO.cook[L.cook] || 1)) / IPO.shares * (L.bx || 1) * 100) / 100;
    L.pi = Math.min(L.pi, 1); L.fades = []; L.cook = 0; L.hidden = 0;
    const after = P.exitPrice(L, T);
    // the clawback: the escrow not yet released + what the relay still owes her + her shop's till + her stake (to the house)
    const escLeft = Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0) + (L.later || 0)); L.streams = []; L.later = 0;
    const dueTaken = r.owner ? dueOf(r.owner) : 0; if (dueTaken) q("UPDATE stock_due SET coins = 0 WHERE pid = ?", r.owner);
    const tillTaken = r.owner && opts.tillTake ? Math.max(0, Math.floor(Number(opts.tillTake(r.owner, 1e9)) || 0)) : 0;
    inflow(K, dueTaken + tillTaken, "h");           // (real coins back on the relay: they pay holders' principal, never her ring's gains)
    const stake = L.state === "delisted" ? 0 : Math.floor(L.own * R.bidOf(after));
    // the accounts that traded HER swings: their gains are still HELD on the relay (three days) — they never leave
    const sw = [...new Set((L.swing || []).map((w) => w.pid).filter((p) => p && p !== r.owner))];
    let swung = 0;
    for (const pid of sw) { const h = q("SELECT cg FROM stock_hold WHERE pid = ? AND t = ?", pid, r.t)[0]; if (h && h.cg > 0) { swung += h.cg; q("UPDATE stock_hold SET cg = 0 WHERE pid = ? AND t = ?", pid, r.t); } }
    K.gq = Math.max(0, (K.gq || 0) - swung);
    const pool = Math.max(0, escLeft) + dueTaken + tillTaken + stake + swung;
    const tookHome = Math.max(0, (L.rel || 0) - dueTaken - tillTaken);
    const H = holders(r.t).filter((h) => h.pid !== r.owner);      // (EVERY real holder made whole to what she paid — a swing trader loses only her gain)
    const res = P.restitution(H, after, pool, kv("fund"), L.gross);
    kvSet("fund", res.fund);
    const owe = res.owe + tookHome;
    if (r.owner) { if (owe > 0) kvSet("owe:" + r.owner, kv("owe:" + r.owner) + owe); kvSet("ban:" + r.owner, T + IPO.ban); }
    K.ban = Math.max(K.ban || 0, T + IPO.ban); K.cases = (K.cases || 0) + 1; K._d = true;
    const kinds = [L.cook0 ? "cook" : "", L.bd ? "backdate" : "", (L.swing || []).length ? "swing" : "", L.pumps ? "pump" : "", L.hidden0 || L.hideSeen ? "hide" : "", L.dump ? "dump" : "", L.wash ? "wash" : "", L.rumour ? "rumour" : "", L.consult ? "consultant" : ""].filter(Boolean);
    q("INSERT INTO stock_case (t, owner, at, s) VALUES (?, ?, ?, ?)", r.t, r.owner, T, JSON.stringify({ kinds, before, after, pool, rest: res.need, fromFund: res.fromFund, fine: res.fine, owe, holders: res.pay.length }));
    L.own = 0; L.cases = (L.cases || 0) + 1; L.heat = 0; L.caseAt = T; L.swungP = sw; L.swing = [];
    if (L.state !== "delisted") delist(r, L, T, "case"); else { L.why = "case"; save(r.t, L); cache = null; }
    return true;
  }
  /** shops.mjs › onSale: one REAL sale at a shop → the books (+ the ledger's margin); a listed shop's float takes its
   *  dividend (IN: the real holders' part → d, the funds' part → a); a debt is cut (a sink). → cut */
  function onSale(ref, owner, buyer, share, margin, now) {
    schema();
    return withLots(() => {
      const tnow = clock(), day = P.dayOf(now), m = Math.max(0, Math.floor(Number(margin) || 0));
      ref = String(ref);
      const lists = q("SELECT * FROM stock_list WHERE ref = ?", ref);
      const related = lists.some((r) => q("SELECT 1 FROM stock_hold WHERE pid = ? AND t = ?", buyer, r.t).length > 0);
      q("INSERT INTO stock_books (ref, day, m, rp, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (ref, day) DO UPDATE SET m = m + excluded.m, rp = rp + excluded.rp, n = n + 1", ref, day, m, related ? m : 0);
      q("INSERT INTO stock_cust (ref, pid, day, m) VALUES (?, ?, ?, ?) ON CONFLICT (ref, pid, day) DO UPDATE SET m = m + excluded.m", ref, String(buyer), day, m);
      if (Math.random() < 0.02) { q("DELETE FROM stock_books WHERE day < ?", day - 400); q("DELETE FROM stock_cust WHERE day < ?", day - CUST_KEEP - 2); }
      const K = lot(ref, tnow);
      let cut = 0;
      const r = lists.find((x) => { const L = st(x); return L && L.state !== "delisted"; });
      if (r) {
        const L = settle(r, tnow);
        if (L && L.state !== "delisted") {
          const rh = realHeld(r.t);
          L.dps = (L.dps || 0) + m * IPO.payout / IPO.shares;       // (each share's dividend — holders are settled lazily, see accrue)
          // the float's dividend: real holders' parts (above) + the funds' part (the house is repaid) — fractions carried, never lost
          const acc = (L.cacc || 0) + m * IPO.payout * (IPO.shares - L.own) / IPO.shares, c = Math.floor(acc);
          const fl = IPO.shares - L.own, house = fl > 0 ? Math.max(0, fl - rh) / fl : 0;
          L.cacc = acc - c; cut += c; L.back = (L.back || 0) + c * house; save(r.t, L);     // (the funds' part repays what they paid her)
          const real = Math.min(c, m * IPO.payout * rh / IPO.shares);
          inflow(K, real, "d"); inflow(K, c - real, "a");
        }
      }
      const owe = owner ? kv("owe:" + owner) : 0;
      if (owe > 0) { const c = Math.min(owe, Math.max(0, share - cut)); cut += c; kvSet("owe:" + owner, owe - c); }
      if (K.owe > 0) { const c = Math.min(K.owe, Math.max(0, share - cut)); cut += c; K.owe -= c; K._d = true; }   // (a deleted account's debt, carried by the place)
      return Math.min(Math.max(0, share), cut);
    });
  }
  function pub(r, L, now) {
    const b = biz(r) || {};
    return { t: r.t, kind: r.kind, o: (opts.nameOf && opts.nameOf(r.owner)) || "", name: b.name || "", price: P.quote(L, now), ipo: L.ipo,
      F: L.F, state: L.state, at: L.at, wk: L.wk, depth: P.depthOf(L), float: IPO.shares - L.own - realHeld(r.t), own: L.own,
      week: [6, 5, 4, 3, 2, 1, 0].map((d) => P.quote(L, now - d * DAY)) };
  }
  function board(now) {
    if (cache && now - cache.at < cfg.boardCacheMs) return cache.list;
    const list = [];
    for (const r of q("SELECT * FROM stock_list WHERE s NOT LIKE '%\"state\":\"delisted\"%' ORDER BY at DESC")) {
      if (list.length >= cfg.maxListings) break;
      const L = settle(r, now);
      if (L && L.state !== "delisted") list.push(pub(r, L, now));
    }
    cache = { at: now, list };
    return list;
  }

  async function handle(path, method, body, ip, query = {}) {
    const now = clock(), on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/stocks/config" && !on) return ok({ v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };       // (off: not even the tables are made)
    schema();
    if (method === "GET" && path === "/stocks/config") return ok({ v: cfg.v, cfg: { kinds: [...KINDS], ipo: { shares: IPO.shares, window: IPO.window, minAge: IPO.minAge, sells: IPO.sells, fees: IPO.fees, uw: IPO.uw, bell: IPO.bell, lockup: IPO.lockup, depth: IPO.depth, depthFloat: IPO.depthFloat } } });
    if (method === "GET" && path === "/stocks/board") return ok({ list: withLots(() => board(now)) });
    if (method === "GET" && path === "/stocks/mine") return { status: 403, body: { error: "POST /stocks/mine with your pid + secret" } };
    if (method === "POST" && path === "/stocks/mine") {          // her own: holdings, dues, cases, ban, debt — needs her secret; READS only
      const me = await auth(body);
      if (!me) return { status: 403, body: { error: "who are you" } };
      if (!rate("m:" + me, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
      return withLots(() => {
        const lr = q("SELECT * FROM stock_list WHERE owner = ? ORDER BY at DESC", me)[0] || null;
        const L = lr ? settle(lr, now) : null;
        const cases = q("SELECT t, owner, at, s FROM stock_case WHERE owner = ? ORDER BY at DESC LIMIT 5", me).map((c) => Object.assign({ t: c.t, at: c.at }, st(c)));
        const rows = q("SELECT t, n, cost, lost FROM stock_hold WHERE pid = ? AND n > 0", me).filter((h) => { const x = st(row(h.t)); return x && x.state !== "delisted"; });
        return ok({ rows, due: dueOf(me) + pending(me),
          listing: lr ? Object.assign({ t: lr.t, kind: lr.kind, ref: lr.ref }, L ? { state: L.state, price: P.quote(L, now), ipo: L.ipo, own: L.own, rel: L.rel, esc: L.esc, left: Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0)), later: Math.floor(L.later || 0), wk: L.wk, F: L.F, lock: L.at + IPO.lockup, lockOver: now >= L.at + IPO.lockup, why: L.why || "" } : {}) : null,
          cases, ban: Math.max(0, kv("ban:" + me) - now), owe: kv("owe:" + me) });
      });
    }
    if (method !== "POST" || !WRITES.has(path)) return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    // (a replayed request — the same id — answers the first answer and moves nothing twice)
    const rid = RID_RE.test(String(body.rid || "")) ? pid + ":" + body.rid : "";
    if (rid && rids.has(rid)) return rids.get(rid).res;
    if (path === "/stocks/mine") return { status: 404, body: {} };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    const res = withLots(() => write(path, body, pid, now));
    if (rid) { rids.set(rid, { at: now, res }); if (rids.size > 3000) for (const [k, v] of rids) if (now - v.at > cfg.ridKeepMs) rids.delete(k); }
    return res;
  }

  function write(path, body, pid, now) {
    if (path === "/stocks/audit") {               // the auditor reads her REAL books (the relay's, never the phone's)
      const ref = String(body.ref || ""), b = opts.businessOf ? opts.businessOf("shop", ref) : null;
      if (!b || b.owner !== pid) return no("mine");
      const bk = books(ref, now), age = Math.floor((now - (b.since || now)) / DAY);
      return ok(Object.assign({ ok: true, age, ready: age >= IPO.minAge, mult: P.multOf(age), V: Math.round(P.multOf(age) * bk.M) }, bk));
    }
    if (path === "/stocks/collect") {             // what the relay owes her → her phone (zeroed here; a replay finds 0)
      accruePid(pid, now);
      const c = dueOf(pid);
      if (c > 0) q("UPDATE stock_due SET coins = 0 WHERE pid = ?", pid);
      return ok({ ok: true, coins: c });
    }
    if (path === "/stocks/list") {                // THE OFFERING (her shop goes public — opt-in, after the road on her phone)
      const t = String(body.t || "").toUpperCase();
      if (!TICK_RE.test(t) || !WORDS.has(t) || LIST.some((x) => x.t === t)) return no("ticker");
      if (!KINDS.has(String(body.kind || "shop"))) return no("kind");
      const ref = String(body.ref || "").slice(0, 40), b = opts.businessOf ? opts.businessOf("shop", ref) : null;
      if (!b || b.owner !== pid || b.seized) return no("mine");
      const K = lot(ref, now);
      const ban = Math.max(kv("ban:" + pid), K.ban || 0);           // (her ban — and the PLACE's, which outlives a deleted account)
      if (ban > now && body.consultant !== true) return no("banned", { until: ban });
      if (q("SELECT s FROM stock_list WHERE ref = ?", ref).some((x) => { const L = st(x); return L && L.state !== "delisted"; })) return no("listed");
      const old = row(t);
      if (old) {                                  // a delisted ticker is free again: its records move to an archive key (cases + claims keep working)
        const Lo = st(old); if (!Lo || Lo.state !== "delisted") return no("taken");
        const ak = t + "@" + old.at;
        q("UPDATE stock_list SET t = ? WHERE t = ?", ak, t); q("UPDATE stock_hold SET t = ? WHERE t = ?", ak, t); q("UPDATE stock_case SET t = ? WHERE t = ?", ak, t);
      }
      const relist = (K.bells || 0) > 0 || q("SELECT 1 FROM stock_list WHERE ref = ? OR owner = ?", ref, pid).length > 0;   // (a place / an owner listed before: no second bell)
      const age0 = Math.floor((now - (b.since || now)) / DAY), back = age0 < IPO.minAge && body.friendly === true && body.backdate === true;
      if (age0 < IPO.minAge && !back) return no("young", { age: age0, need: IPO.minAge });   // (the auditor SAYS it; the nephew can "backdate")
      const age = back ? IPO.minAge : age0;
      const f = Number(body.f); if (!IPO.sells.includes(f)) return no("f");
      const cook = [0, 1, 2].includes(body.cook) ? body.cook : 0;
      if (cook && body.friendly !== true) return no("cook");          // (only the friendly auditor signs cooked books)
      const pitches = (Array.isArray(body.pitches) ? body.pitches : []).slice(0, 3).map((p) => (IPO.pitch[p] != null ? p : "honest"));
      const bk = books(ref, now);
      if (bk.M <= 0) return no("books", bk);
      const o = P.offering({ M: bk.M, age, f, pitches, cook, rumour: body.rumour === true });
      const heat = IPO.heat.cook[cook] + (body.friendly === true ? IPO.heat.friendly : 0) + (body.rumour === true ? IPO.heat.rumour : 0) + (ban > now ? IPO.heat.consultant : 0) + (back ? IPO.heat.backdate : 0);
      const L = { v: 3, f, own: IPO.shares - Math.round(f * IPO.shares), ipo: o.p, mult: o.mult, d: o.d, cook, cook0: cook, rumour: body.rumour === true ? 1 : 0, consult: ban > now ? 1 : 0,
        bar: Math.round(o.Mrep * o.d), Mlast: o.Mrep, Mreal: bk.M, F: Math.round(o.mult * o.Mrep / IPO.shares * 100) / 100, pi: o.d, bx: 1, bAnn: 0,
        gross: o.gross, esc: o.esc, rel: 0, wk: 0, streams: [], bellPaid: 0, later: 0, at: now, hday: P.dayOf(now), heat, fraudAt: heat > 0 ? now : 0,
        pumps: 0, fades: [], mk: {}, swing: [], sells: [], soldCoins: 0, bd: back ? 1 : 0, back: 0, dps: 0, fa: 0, fat: now, fb: 0, fbt: now, depth: Math.max(IPO.depth, Math.round(IPO.depthFloat * Math.round(f * IPO.shares) * o.p)), state: "listed" };
      kvSet("fund", kv("fund") + o.fund);
      const e = P.escrow(o.esc, o.mult, o.d, IPO.cook[cook], bk.M);           // a quarter at the bell, the rest as the shop pays
      if (relist) { e.stream.left += e.now; e.stream.per = e.stream.left / e.W; e.now = 0; }      // (a second listing: everything streams)
      const bell = e.now > 0 ? pay(K, e.now, "o", now) : 0;                  // (the funds' bid: what there is now, the rest later)
      L.streams.push(e.stream); L.bellPaid = bell; L.later = e.now - bell; L.rel = bell; L.got = bell; L.W = e.W; if (bell) due(pid, bell);
      K.bells = (K.bells || 0) + 1; K._d = true;
      q("INSERT INTO stock_list (t, owner, kind, ref, at, reports, s) VALUES (?, ?, 'shop', ?, ?, '', ?)", t, pid, ref, now, JSON.stringify(L));
      cache = null;
      return ok({ ok: true, t, p: o.p, d: o.d, V: o.V, gross: o.gross, uw: o.uw, fund: o.fund, esc: o.esc, bell, later: L.later, weeks: e.W, own: L.own, mult: o.mult, M: bk.M, Mrep: o.Mrep });
    }
    const r = row(String(body.t || "").toUpperCase());
    if (!r) return no("ticker");
    const L = settle(r, now);
    if (!L) return no("ticker");
    if (path === "/stocks/report") {               // "something's fishy" → the Commission's attention (heat + a look now) — never a delisting
      if (r.owner === pid) return no("none");
      const by = new Set((r.reports || "").split(",").filter(Boolean));
      if (by.has(pid)) return ok({ ok: true, again: true });
      if (by.size >= 10) return ok({ ok: true, again: true });     // (ten people have said it: the Commission has the file — an eleventh adds nothing)
      by.add(pid);
      q("UPDATE stock_list SET reports = ? WHERE t = ?", [...by].join(","), r.t);
      if (L.state !== "delisted" && L.heat > 0.05) { L.heat += IPO.report.heat; lookNow(r, L, now, "report"); if (L.state !== "delisted") save(r.t, L); }
      return ok({ ok: true });
    }
    if (L.state === "delisted") return no("delisted", { why2: L.why });
    const K = lot(r.ref, now);
    if (path === "/stocks/delist") {               // she takes it private: she pays the float's real holders out at the price + 10 %
      if (r.owner !== pid) return no("mine");
      // settled ONLY from money the relay holds for her (the escrow still owed, her dues, her shop's till) — never from what her
      // phone claims. Short of it: the world says no (no debt, no ban — she just can't afford it today).
      const p = P.exitPrice(L, now), cost = Math.ceil((IPO.shares - L.own) * p * 1.1);
      const escLeft = Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0) + (L.later || 0)), dueH = dueOf(pid);
      const tillH = opts.tillOf ? Math.max(0, Math.floor(Number(opts.tillOf(pid)) || 0)) : null;
      if (body.pay !== true) return no("confirm", { cost, have: escLeft + dueH + (tillH || 0) });
      if (tillH != null && escLeft + dueH + tillH < cost) return no("short", { cost, have: escLeft + dueH + tillH });
      const need = Math.max(0, cost - escLeft - dueH);
      const tillGot = need > 0 && opts.tillTake ? Math.max(0, Math.floor(Number(opts.tillTake(pid, need)) || 0)) : 0;
      if (escLeft + dueH + tillGot < cost) { if (tillGot) due(pid, tillGot); return no("short", { cost, have: escLeft + dueH + tillGot }); }   // (her till's coins wait in her dues)
      if (dueH) q("UPDATE stock_due SET coins = 0 WHERE pid = ?", pid);
      inflow(K, dueH + tillGot, "a");
      const refund = Math.min(dueH + tillGot, escLeft + dueH + tillGot - cost);
      if (refund > 0) due(pid, pay(K, refund, "o", now));
      L.streams = []; L.later = 0; L.prem = r2(p * 0.1);      // (each real holder's claim: the house's bid + 10 % a share — made when she collects)
      L.state = "delisted"; L.why = "private"; L.out = now; L.last = p; L.exitP = p; save(r.t, L); cache = null;
      return ok({ ok: true, cost, price: p, from: cost, owe: 0 });
    }
    if (path === "/stocks/order") {               // against the float (the house) — stage 1's fee + spread + depth, the SHARED flow
      if (L.state === "halted") return no("halted");
      const n = Math.floor(Number(body.n)), side = body.side === "sell" ? "sell" : "buy";
      if (!(n >= 1 && n <= cfg.maxShares)) return no("size");
      const mineL = r.owner === pid;
      if (mineL && side === "buy") return no("own");               // (she can't buy her own: she knows her shop before the tape)
      if (mineL && now < L.at + IPO.lockup) return no("lockup", { until: L.at + IPO.lockup });
      const h = q(`SELECT ${HOLD_COLS} FROM stock_hold WHERE pid = ? AND t = ?`, pid, r.t)[0] || { pid, t: r.t, n: 0, cost: 0, lost: 0, acc: 0, dps: 0, cp: 0, cg: 0, gat: 0 };
      if (side === "sell" && (mineL ? L.own : h.n) < n) return no("shares");
      if (side === "buy" && IPO.shares - L.own - realHeld(r.t) < n) return no("float", { left: IPO.shares - L.own - realHeld(r.t) });
      if (!mineL) { accrue(r.t, L, h, K, now); payClaims(h, K, now); }
      const custOf = () => q("SELECT 1 FROM stock_cust WHERE ref = ? AND pid = ?", r.ref, pid).length > 0;
      const washing = () => !mineL && L.fades.some((e) => e.pump && now - e.at < IPO.pump.days * DAY) && custOf();
      if (side === "buy") {
        const c = P.fillOrder(L, now, "buy", n);
        L.fa = c.x; L.fat = now;
        if (washing()) { L.heat += IPO.heat.wash; L.wash = 1; }       // (a customer of hers trading during her rumour — the related-party check)
        inflow(K, c.paid, "h");
        q("INSERT INTO stock_hold (pid, t, n, cost, lost, acc, dps) VALUES (?, ?, ?, ?, 0, 0, ?) ON CONFLICT (pid, t) DO UPDATE SET n = excluded.n, cost = excluded.cost, dps = excluded.dps", pid, r.t, h.n + n, h.cost + c.paid, L.dps || 0);   // (a new share earns from NOW, never the dividends before it)
        save(r.t, L); cache = null;
        return ok({ ok: true, side, n, price: c.avg, paid: c.paid, fee: c.fee, deep: c.deep });
      }
      const guard = (c, k) => { const cap = Math.floor(k * L.ipo * IPO.payoutGuard); if (c.paid > cap) { c.paid = cap; c.guard = 1; } return c; };
      if (mineL) {                                 // her stake → the funds: paid like the offering (Kessler: "they pay you as the shop pays them")
        const c = guard(P.fillOrder(L, now, "sell", n), n);
        L.fb = c.x; L.fbt = now;
        L.own -= n; L.sells.push({ at: now, n }); L.sells = L.sells.slice(-20);
        const e = P.escrow(c.paid, L.mult, 1, 1, L.Mreal || 1); L.streams.push(e.stream);
        const now$ = pay(K, e.now, "o", now); L.later = (L.later || 0) + e.now - now$; L.rel = (L.rel || 0) + now$; L.got = (L.got || 0) + now$;
        save(r.t, L); cache = null;
        return ok({ ok: true, side, n, price: c.avg, paid: now$, fee: c.fee, deep: c.deep, later: c.paid - now$ });
      }
      // a holder sells: her principal back from what holders paid in, any GAIN only from the funds' bid (the room)
      const swingWin = (L.lastMv && now - L.lastMv < IPO.swing.days * DAY) || (L.mv || []).some((e) => now - e.at < IPO.swing.days * DAY);
      const fillN = (k) => { const c = guard(P.fillOrder(L, now, "sell", k), k), part = Math.round(h.cost * k / h.n); return { k, c, part, prin: Math.min(c.paid, part), gain: Math.max(0, c.paid - part) }; };
      const isSwing = (x) => swingWin && x.c.paid > x.part * (1 + IPO.swing.gain);
      const f = fillN(n);
      const k = f.k, swing = isSwing(f);
      L.fb = f.c.x; L.fbt = now;
      if (washing()) { L.heat += IPO.heat.wash; L.wash = 1; }
      // her money back NOW (principal from what holders paid in); the gain now if the funds' bid has room, else it waits in line
      // ahead of the owner's escrow ("you got your money back — the rest when there are buyers"); a swing's gain waits 3 days
      const prin = pay(K, f.prin, "p", now), gainNow = swing ? 0 : pay(K, f.gain, "g", now), held = f.gain - gainNow, prinOwed = f.prin - prin;
      if (held > 0) { K.gq = (K.gq || 0) + held; K._d = true; }
      const lost = Math.max(0, f.part - f.c.paid);
      // THE HOLDING MOVES FIRST (one share is paid once, whatever the Commission does next)
      q("UPDATE stock_hold SET n = ?, cost = ?, lost = ?, cp = cp + ?, cg = cg + ?, gat = ? WHERE pid = ? AND t = ?", h.n - k, h.cost - f.part, (h.lost || 0) + lost, prinOwed, held, swing ? now + IPO.swing.days * DAY : (h.gat || 0), pid, r.t);
      const out = Object.assign({ ok: true, side, n: k, price: f.c.avg, paid: prin + gainNow, fee: f.c.fee, deep: f.c.deep }, swing && held ? { held } : {}, !swing && held + prinOwed > 0 ? { thin: 1, owed: held + prinOwed } : {});
      if (swing) {                                 // THE TAPE: a sale that profits from HER move (within 3 days) — the Commission reads it now; the gain waits 3 days
        L.swing = (L.swing || []).concat([{ pid, gain: f.gain, at: now }]).slice(-20);
        L.heat += IPO.swing.heat + IPO.swing.perGain * f.gain / Math.max(1, f.part);
        L.fraudAt = L.fraudAt || now;
        if (lookNow(r, L, now, "swing")) { cache = null; return ok(Object.assign(out, { case: 1 })); }
      }
      save(r.t, L); cache = null;
      return ok(out);
    }
    if (path === "/stocks/move") {                // what the owner DOES — a closed list, each checked here, never claimed
      if (r.owner !== pid) return no("mine");
      const m = String(body.m || "");
      if (m === "branch") {                       // a branch: another of her shops, four weeks old and selling, that she hasn't announced yet
        const n = branchesOf(r, now);
        if (n <= (L.bAnn || 0)) return no("branch");
        L.bAnn = n; const bx = bxOf(L, n); L.F = r2(L.F / (L.bx || 1) * bx); L.bx = bx;
      } else if (m === "cut") {                   // a price cut: her shelf sits low in the band (honest: never heat)
        const ratio = opts.shelfOf ? Number(opts.shelfOf(r.ref)) || 0 : 0;
        if (!(ratio > 0 && ratio <= 1.4)) return no("shelf", { ratio });
        L.fades.push({ at: now, pct: IPO.cut * P.believed(L, "cut", now), days: 3 });
      } else if (m === "dividend") {              // an extra dividend from her till (checked on the relay)
        const want = Math.floor(Number(body.coins) || 0);
        if (want < IPO.divMove.min) return no("coins");
        const got = opts.tillTake ? Math.floor(Number(opts.tillTake(pid, want)) || 0) : 0;
        if (got < want) { if (got > 0) due(pid, got); return no("till", { till: got }); }
        const rh = realHeld(r.t), real = got * rh / IPO.shares;
        L.dps = (L.dps || 0) + got / IPO.shares;          // (real holders: lazily, like every dividend; the funds' part stays with the house)
        inflow(K, real, "d"); inflow(K, got - real, "a");
        const hers = pay(K, Math.floor(got * L.own / IPO.shares), "o", now); if (hers) due(pid, hers);
        const cap = Math.max(1, P.quote(L, now) * IPO.shares);
        if (got >= IPO.divSensible * cap) L.fades.push({ at: now, pct: IPO.divMove.pct * P.believed(L, "dividend", now) * Math.min(1, got / (0.01 * cap)), days: IPO.divMove.days });
      } else if (m === "pump") {                  // ILLEGAL: a rumour through the Shmooze / KVETCH
        L.pumps = (L.pumps || 0) + 1; L.heat += IPO.heat.pump * L.pumps; L.fraudAt = L.fraudAt || now;
        L.fades.push({ at: now, pct: IPO.pump.pct * P.believed(L, "pump", now), days: IPO.pump.days, pump: 1 });
      } else if (m === "hide") {                  // ILLEGAL: the next bad week is reported as last week's
        L.hideNext = 1; L.hideSeen = 1; L.heat += IPO.heat.hide; L.fraudAt = L.fraudAt || now;
      } else return no("move");
      P.noteMove(L, m, now); delete L.mv;
      if (m === "pump" || m === "hide") { if (lookNow(r, L, now, m)) { cache = null; return ok({ ok: true, m, case: 1 }); } }
      save(r.t, L); cache = null;
      return ok({ ok: true, m, price: P.quote(L, now) });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: her listings delisted (holders keep their claims), her holdings + dues + ban + debt gone from
   *  HER — the ban + debt stay with the PLACE (lot numbers, no player id); her customer rows keep counting for the auditor's
   *  one-buyer rule under a random tag (no player id). */
  function releaseAll(pid) {
    try {
    if (!ready) { const has = q("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'stock_list'"); if (!has.length) return; }   // (never made: nothing to clean)
    schema();
    withLots(() => {
      const now = clock(), mineL = q("SELECT * FROM stock_list WHERE owner = ? ORDER BY at DESC", pid);
      for (const r of mineL) { const L = st(r); if (L && L.state !== "delisted") delist(r, L, now, "gone"); }
      const owe = kv("owe:" + pid), ban = kv("ban:" + pid);
      [...new Set(mineL.map((r) => r.ref))].forEach((ref, i) => {
        const K = lot(ref, now);
        if (ban > now) K.ban = Math.max(K.ban || 0, ban);
        if (i === 0 && owe > 0) K.owe = (K.owe || 0) + owe;
        K._d = true;
      });
      q("UPDATE stock_list SET owner = '' WHERE owner = ?", pid); q("UPDATE stock_case SET owner = '' WHERE owner = ?", pid);
      // (her queued gains leave the line with her: the owner of that shop stops waiting behind a holder who is gone)
      for (const h of q("SELECT t, cg FROM stock_hold WHERE pid = ? AND cg > 0", pid)) { const r = row(h.t); if (r) { const K = lot(r.ref, now); K.gq = Math.max(0, (K.gq || 0) - h.cg); K._d = true; } }
      q("DELETE FROM stock_hold WHERE pid = ?", pid); q("DELETE FROM stock_due WHERE pid = ?", pid);
      // every other copy of her id → one random tag (reporters + swing traders inside listings, her customer rows): the counts
      // still work (ten reporters, the one-buyer rule), nobody can tell it was her
      const tag = ("gone" + Math.random().toString(36).slice(2) + "0000000000000000").slice(0, 16);
      q("UPDATE stock_cust SET pid = ? WHERE pid = ?", tag, pid);
      q("UPDATE stock_list SET s = REPLACE(s, ?, ?), reports = REPLACE(reports, ?, ?) WHERE s LIKE ? OR reports LIKE ?", pid, tag, pid, tag, "%" + pid + "%", "%" + pid + "%");
      q("UPDATE stock_case SET s = REPLACE(s, ?, ?) WHERE s LIKE ?", pid, tag, "%" + pid + "%");
      q("DELETE FROM stock_kv WHERE k = ? OR k = ?", "ban:" + pid, "owe:" + pid);
    });
    cache = null;
    } catch (e) { /* (an account's deletion never fails because of the market) */ }
  }
  return { handle, releaseAll, onSale, settle: (t) => { schema(); return withLots(() => { const r = row(t); return r ? settle(r, clock()) : null; }); }, cfg,
    books: (ref) => { schema(); return books(ref, clock()); }, _kv: kv,
    _lot: (ref) => { schema(); return withLots(() => { const K = lot(ref, clock()); const m = mNow(K, clock()); return Object.assign({}, K, { m, room: room(K, clock()) }); }); }, alpha: ALPHA };
}

/** 🔔 The shop links the relay gives the market (the worker + the local relay share these, so they can't drift):
 *  how many open shops she runs, her shelf's price ÷ cost, and taking coins from her shop till (shops.mjs' tables). */
export function stockShopLinks(q) {
  return {
    shopsOf: (pid) => { try { return (q("SELECT COUNT(*) AS n FROM shops WHERE owner = ? AND seized = 0", pid)[0] || {}).n || 0; } catch (e) { return 0; } },
    shelfOf: (ref) => {
      try {
        const rows = q("SELECT good, n, price FROM shop_stock WHERE id = ? AND slot < 100 AND n > 0", ref);
        let p = 0, c = 0; for (const x of rows) { const k = SHOP_GOODS[x.good]; if (k) { p += x.price; c += k; } }
        return c ? p / c : 0;
      } catch (e) { return 0; }
    },
    shopRefsOf: (pid) => { try { return q("SELECT id, since FROM shops WHERE owner = ? AND seized = 0", pid); } catch (e) { return []; } },
    tillOf: (pid) => { try { return (q("SELECT coins FROM shop_till WHERE owner = ?", pid)[0] || {}).coins || 0; } catch (e) { return 0; } },
    tillTake: (pid, max) => {
      try { const have = (q("SELECT coins FROM shop_till WHERE owner = ?", pid)[0] || {}).coins || 0, take = Math.max(0, Math.min(have, Math.floor(max)));
        if (take > 0) q("UPDATE shop_till SET coins = coins - ? WHERE owner = ?", take, pid); return take; } catch (e) { return 0; }
    },
  };
}
