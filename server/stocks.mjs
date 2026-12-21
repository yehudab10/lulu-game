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
  let ready = false, cache = null;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS stock_list (t TEXT PRIMARY KEY, owner TEXT, kind TEXT, ref TEXT, at INTEGER, reports TEXT DEFAULT '')");
    q("CREATE INDEX IF NOT EXISTS stock_list_owner ON stock_list (owner)");
    q("CREATE TABLE IF NOT EXISTS stock_hold (pid TEXT, t TEXT, n INTEGER, cost INTEGER, PRIMARY KEY (pid, t))");
    for (const sql of ["ALTER TABLE stock_list ADD COLUMN s TEXT DEFAULT ''", "ALTER TABLE stock_hold ADD COLUMN lost INTEGER DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN acc REAL DEFAULT 0", "ALTER TABLE stock_hold ADD COLUMN dps REAL DEFAULT 0"]) { try { q(sql); } catch (e) { /* (already there) */ } }
    q("CREATE TABLE IF NOT EXISTS stock_books (ref TEXT, day INTEGER, m INTEGER, rp INTEGER, n INTEGER, PRIMARY KEY (ref, day))");
    q("CREATE TABLE IF NOT EXISTS stock_cust (ref TEXT, pid TEXT, day INTEGER, m INTEGER, PRIMARY KEY (ref, pid, day))");
    q("CREATE TABLE IF NOT EXISTS stock_due (pid TEXT PRIMARY KEY, coins INTEGER)");
    q("CREATE TABLE IF NOT EXISTS stock_case (t TEXT, owner TEXT, at INTEGER, s TEXT)");
    q("CREATE TABLE IF NOT EXISTS stock_kv (k TEXT PRIMARY KEY, v REAL)");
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
  const due = (pid, coins) => { coins = Math.floor(coins); if (coins > 0) q("INSERT INTO stock_due (pid, coins) VALUES (?, ?) ON CONFLICT (pid) DO UPDATE SET coins = coins + excluded.coins", pid, coins); };
  const dueOf = (pid) => ((q("SELECT coins FROM stock_due WHERE pid = ?", pid)[0]) || {}).coins || 0;
  const biz = (r) => (opts.businessOf ? opts.businessOf(r.kind, r.ref) : null);
  const row = (t) => q("SELECT * FROM stock_list WHERE t = ?", t)[0] || null;
  const st = (r) => { try { return r && r.s ? JSON.parse(r.s) : null; } catch (e) { return null; } };
  const save = (t, L) => q("UPDATE stock_list SET s = ? WHERE t = ?", JSON.stringify(L), t);
  const holders = (t) => q("SELECT pid, n, cost, lost FROM stock_hold WHERE t = ?", t);
  const realHeld = (t) => ((q("SELECT SUM(n) AS n FROM stock_hold WHERE t = ?", t)[0]) || {}).n || 0;
  /** Lazy dividends: the listing keeps ONE running "coins per share" (L.dps); a holder is settled when she is touched (an
   *  order, mine, collect, a delisting, a case) — no write per holder per sale (the Free plan). */
  function accrue(t, L, h) {
    if (!h || !L) return;
    const owed = (Number(h.acc) || 0) + Math.max(0, (L.dps || 0) - (Number(h.dps) || 0)) * (h.n || 0), c = Math.floor(owed);
    q("UPDATE stock_hold SET acc = ?, dps = ? WHERE pid = ? AND t = ?", owed - c, L.dps || 0, h.pid, t);
    if (c > 0) due(h.pid, c);
  }
  function accrueAll(t, L) { for (const h of q("SELECT pid, n, acc, dps FROM stock_hold WHERE t = ?", t)) accrue(t, L, h); }
  function accruePid(pid) {
    for (const h of q("SELECT pid, t, n, acc, dps FROM stock_hold WHERE pid = ? AND n > 0", pid)) { const r = row(h.t), L = r && st(r); if (L) accrue(h.t, L, h); }
  }
  /** The Commission LOOKS NOW (a crooked move, a report, a swing): seeded by ticker + what + how many — the same answer each time. */
  function lookNow(r, L, now, what) {
    L.looks = (L.looks || 0) + 1;
    if (L.heat > 0.05 && R.h01("fcnow:" + r.t + ":" + what + ":" + L.looks) < P.lookOdds(L.heat)) { caught(r, L, now); return true; }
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
        for (let d = (L.hday || today - 1) + 1; d <= today; d++) { L.heat = P.fadeHeat(L.heat, 1); if (L.heat > 0.05 && P.looks(r.t, d, L.heat)) { caught(r, L, now); return L; } }
        L.hday = today; save(r.t, L);
      }
      return L;
    }
    let dirty = false;
    // the shop gone / seized / changed hands → delisted, every real holder bought out at the last price
    const b = biz(r);
    if (!b || b.owner !== r.owner || b.seized) { delist(r, L, now, b && b.seized ? "seized" : "gone"); return L; }
    // results weeks
    while (L.wk < P.weekOf(L, now) && L.state !== "delisted") {
      const k = L.wk + 1, Tk = L.at + k * P.WEEK, real = books(r.ref, Tk).M;
      let rep = Math.round(real * (IPO.cook[L.cook] || 1));
      if (L.cook) { L.heat += IPO.heat.cookWeek[L.cook]; }
      if (L.hideNext && rep < L.Mlast) { rep = L.Mlast; L.hidden = 1; L.heat += IPO.heat.hide; L.fraudAt = L.fraudAt || Tk; }
      L.hideNext = 0;
      if (rep < L.Mlast * (1 - IPO.dumpDrop) && (L.sells || []).some((x) => x.at > Tk - IPO.dumpDays * DAY && x.at <= Tk)) { L.heat += IPO.heat.dump; L.dump = 1; L.fraudAt = L.fraudAt || Tk; }
      Object.assign(L, P.results(L, rep));
      L.Mlast = rep; L.Mreal = real; L.wk = k;
      if (!L.cases) for (const sm of L.streams || []) { const w = P.streamWeek(sm, real); if (w.pay > 0) { due(r.owner, w.pay); L.rel = (L.rel || 0) + w.pay; L.got = (L.got || 0) + w.pay; } sm.left = w.left; }
      L.streams = (L.streams || []).filter((sm) => sm.left > 0);
      if (P.quote(L, Tk) < IPO.delistAt * L.ipo) { delist(r, L, Tk, "fell"); return L; }
      dirty = true;
    }
    // the Commission's daily look
    const today = P.dayOf(now);
    if (L.hday < today) {
      for (let d = L.hday + 1; d <= today; d++) {
        L.heat = P.fadeHeat(L.heat, 1);
        if (L.heat > 0.05 && P.looks(r.t, d, L.heat)) { caught(r, L, Math.max(now - (today - d) * DAY, L.at)); break; }
      }
      L.hday = today; dirty = true;
    }
    if (L.state === "halted" && now >= L.haltUntil) { L.state = "listed"; dirty = true; }
    if (L.fades && L.fades.length) { const n0 = L.fades.length; L.fades = L.fades.filter((e) => now - e.at < e.days * DAY); dirty = dirty || n0 !== L.fades.length; }
    if (dirty && L.state !== "delisted") save(r.t, L);
    return L;
  }
  /** Delisted: the house buys every real holder out at the bid of the last price (stage 1's fee) — into their dues. */
  function delist(r, L, T, why) {
    const p = P.exitPrice(L, T);
    accrueAll(r.t, L);
    for (const h of holders(r.t)) if (h.n > 0) {
      const g = R.sellGot(p, h.n); due(h.pid, g.paid);
      q("UPDATE stock_hold SET n = 0, cost = 0, lost = ? WHERE pid = ? AND t = ?", (h.lost || 0) + Math.max(0, (h.cost || 0) - g.paid), h.pid, r.t);
    }
    const left = (L.streams || []).reduce((a, sm) => a + sm.left, 0);
    if (left > 0 && (why === "gone" || why === "seized")) {      // she closed the doors while the funds were still paying: a breach
      const debt = Math.max(0, Math.floor((L.got || 0) - (L.back || 0)));   // (all the funds paid her − what her dividends paid them back)
      kvSet("owe:" + r.owner, kv("owe:" + r.owner) + debt); kvSet("ban:" + r.owner, T + IPO.ban); L.breach = 1;
    }
    L.streams = [];
    L.state = "delisted"; L.why = why; L.out = T; L.last = p;
    save(r.t, L); cache = null;
  }
  /** THE KNOCK — a caught fraud: the truth into the price, clawback, restitution FIRST, the fine, a debt, a ban, delisted. */
  function caught(r, L, T) {
    const before = P.quote(L, T);
    L.F = Math.round(L.mult * (L.Mreal != null ? L.Mreal : L.Mlast / (IPO.cook[L.cook] || 1)) / IPO.shares * (L.bx || 1) * 100) / 100;
    L.pi = Math.min(L.pi, 1); L.fades = []; L.cook = 0; L.hidden = 0;
    const after = P.exitPrice(L, T);
    // the clawback pool: the escrow not yet released + what the relay still owes her + her shop's till + her stake (sold to the house at the truth)
    const escLeft = Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0)); L.streams = [];
    const dueTaken = dueOf(r.owner); if (dueTaken) q("UPDATE stock_due SET coins = 0 WHERE pid = ?", r.owner);
    const tillTaken = opts.tillTake ? Math.max(0, Math.floor(Number(opts.tillTake(r.owner, 1e9)) || 0)) : 0;
    const stake = L.state === "delisted" ? 0 : Math.floor(L.own * R.bidOf(after));
    let swung = 0;                                 // (what accounts took from her swings comes back first — from what the relay owes them)
    for (const w of L.swing || []) { if (w.pid === r.owner) continue; const d = Math.min(dueOf(w.pid), Math.floor(w.gain)); if (d > 0) { q("UPDATE stock_due SET coins = coins - ? WHERE pid = ?", d, w.pid); swung += d; } }
    if (L.state !== "delisted") accrueAll(r.t, L);
    const pool = Math.max(0, escLeft) + dueTaken + tillTaken + stake + swung;
    const tookHome = Math.max(0, (L.rel || 0) - dueTaken - tillTaken);       // (everything the funds paid her that the relay can't take back here)
    const H = holders(r.t).filter((h) => h.pid !== r.owner && !(L.swing || []).some((w) => w.pid === h.pid));
    const fundBal = kv("fund");
    const res = P.restitution(H, after, pool, fundBal, L.gross);
    for (const p of res.pay) due(p.pid, p.coins);
    kvSet("fund", res.fund);
    const owe = res.owe + tookHome;
    if (owe > 0) kvSet("owe:" + r.owner, kv("owe:" + r.owner) + owe);
    kvSet("ban:" + r.owner, T + IPO.ban);
    const kinds = [L.cook0 ? "cook" : "", L.bd ? "backdate" : "", (L.swing || []).length ? "swing" : "", L.pumps ? "pump" : "", L.hidden0 || L.hideSeen ? "hide" : "", L.dump ? "dump" : "", L.wash ? "wash" : "", L.rumour ? "rumour" : ""].filter(Boolean);
    q("INSERT INTO stock_case (t, owner, at, s) VALUES (?, ?, ?, ?)", r.t, r.owner, T, JSON.stringify({ kinds, before, after, pool, rest: res.need, fromFund: res.fromFund, fine: res.fine, owe, holders: res.pay.length }));
    L.own = 0; L.cases = (L.cases || 0) + 1; L.heat = 0; L.caseAt = T; L.swing = [];
    for (const p of res.pay) q("UPDATE stock_hold SET lost = 0, cost = ? WHERE pid = ? AND t = ?", 0, p.pid, r.t);   // (made whole: nothing left to claim)
    // holders are whole to what they paid; the house buys them out at the truth's bid → every real holder ends at cost
    if (L.state !== "delisted") delist(r, L, T, "case"); else { L.why = "case"; save(r.t, L); cache = null; }
  }
  /** shops.mjs › onSale: one REAL sale at a shop → the books; a listed shop's float takes its dividend; a debt is cut. → cut */
  function onSale(ref, owner, buyer, share, margin, now) {
    schema();
    const day = P.dayOf(now), m = Math.max(0, Math.floor(Number(margin) || 0));
    const lists = q("SELECT * FROM stock_list WHERE ref = ?", String(ref));
    const related = lists.some((r) => q("SELECT 1 FROM stock_hold WHERE pid = ? AND t = ?", buyer, r.t).length > 0);
    q("INSERT INTO stock_books (ref, day, m, rp, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (ref, day) DO UPDATE SET m = m + excluded.m, rp = rp + excluded.rp, n = n + 1", String(ref), day, m, related ? m : 0);
    q("INSERT INTO stock_cust (ref, pid, day, m) VALUES (?, ?, ?, ?) ON CONFLICT (ref, pid, day) DO UPDATE SET m = m + excluded.m", String(ref), String(buyer), day, m);
    if (Math.random() < 0.02) { q("DELETE FROM stock_books WHERE day < ?", day - 400); q("DELETE FROM stock_cust WHERE day < ?", day - IPO.window - 2); }
    let cut = 0;
    const r = lists.find((x) => { const L = st(x); return L && L.state !== "delisted"; });
    if (r) {
      const L = settle(r, now);
      if (L && L.state !== "delisted") {
        L.dps = (L.dps || 0) + m * IPO.payout / IPO.shares;       // (each share's dividend — holders are settled lazily, see accrue)
        // the float's dividend: real holders' parts (above) + the funds' part (the house is repaid) — fractions carried, never lost
        const acc = (L.cacc || 0) + m * IPO.payout * (IPO.shares - L.own) / IPO.shares, c = Math.floor(acc);
        const fl = IPO.shares - L.own, house = fl > 0 ? Math.max(0, fl - realHeld(r.t)) / fl : 0;
        L.cacc = acc - c; cut += c; L.back = (L.back || 0) + c * house; save(r.t, L);     // (the funds' part repays what they paid her)
      }
    }
    const owe = kv("owe:" + owner);
    if (owe > 0) { const c = Math.min(owe, Math.max(0, share - cut)); cut += c; kvSet("owe:" + owner, owe - c); }
    return Math.min(Math.max(0, share), cut);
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
    if (method === "GET" && path === "/stocks/board") return ok({ list: board(now) });
    if (method === "GET" && path === "/stocks/mine") return { status: 403, body: { error: "POST /stocks/mine with your pid + secret" } };
    if (method === "POST" && path === "/stocks/mine") {          // her own: holdings, dues, cases, ban, debt — needs her secret
      const me = await auth(body);
      if (!me) return { status: 403, body: { error: "who are you" } };
      accruePid(me);
      const lr = q("SELECT * FROM stock_list WHERE owner = ? ORDER BY at DESC", me)[0] || null;
      const L = lr ? settle(lr, now) : null;
      const cases = q("SELECT t, owner, at, s FROM stock_case WHERE owner = ? ORDER BY at DESC LIMIT 5", me).map((c) => Object.assign({ t: c.t, at: c.at }, st(c)));
      return ok({ rows: q("SELECT t, n, cost, lost FROM stock_hold WHERE pid = ? AND n > 0", me), due: dueOf(me),
        listing: lr ? Object.assign({ t: lr.t, kind: lr.kind, ref: lr.ref }, L ? { state: L.state, price: P.quote(L, now), ipo: L.ipo, own: L.own, rel: L.rel, esc: L.esc, left: Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0)), wk: L.wk, F: L.F, lock: L.at + IPO.lockup, lockOver: now >= L.at + IPO.lockup, why: L.why || "" } : {}) : null,
        cases, ban: Math.max(0, kv("ban:" + me) - now), owe: kv("owe:" + me) });
    }
    if (method !== "POST" || !WRITES.has(path)) return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    // (a replayed request — the same id — answers the first answer and moves nothing twice)
    const rid = RID_RE.test(String(body.rid || "")) ? pid + ":" + body.rid : "";
    if (rid && rids.has(rid)) return rids.get(rid).res;
    if (path === "/stocks/mine") return { status: 404, body: {} };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    const res = await write(path, body, pid, now);
    if (rid) { rids.set(rid, { at: now, res }); if (rids.size > 3000) for (const [k, v] of rids) if (now - v.at > cfg.ridKeepMs) rids.delete(k); }
    return res;
  }

  async function write(path, body, pid, now) {
    if (path === "/stocks/audit") {               // the auditor reads her REAL books (the relay's, never the phone's)
      const ref = String(body.ref || ""), b = opts.businessOf ? opts.businessOf("shop", ref) : null;
      if (!b || b.owner !== pid) return no("mine");
      const bk = books(ref, now), age = Math.floor((now - (b.since || now)) / DAY);
      return ok(Object.assign({ ok: true, age, ready: age >= IPO.minAge, mult: P.multOf(age), V: Math.round(P.multOf(age) * bk.M) }, bk));
    }
    if (path === "/stocks/collect") {             // what the relay owes her → her phone (zeroed here; a replay finds 0)
      accruePid(pid);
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
      const ban = kv("ban:" + pid);
      if (ban > now && body.consultant !== true) return no("banned", { until: ban });
      if (q("SELECT s FROM stock_list WHERE ref = ?", ref).some((x) => { const L = st(x); return L && L.state !== "delisted"; })) return no("listed");
      const old = row(t);
      if (old) {                                  // a delisted ticker is free again: its records move to an archive key (cases keep working)
        const Lo = st(old); if (!Lo || Lo.state !== "delisted") return no("taken");
        const ak = t + "@" + old.at;
        q("UPDATE stock_list SET t = ? WHERE t = ?", ak, t); q("UPDATE stock_hold SET t = ? WHERE t = ?", ak, t); q("UPDATE stock_case SET t = ? WHERE t = ?", ak, t);
      }
      const relist = q("SELECT 1 FROM stock_list WHERE ref = ? OR owner = ?", ref, pid).length > 0;   // (a shop / an owner listed before: no second bell)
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
      const L = { v: 2, f, own: IPO.shares - Math.round(f * IPO.shares), ipo: o.p, mult: o.mult, d: o.d, cook, cook0: cook, rumour: body.rumour === true ? 1 : 0,
        bar: Math.round(o.Mrep * o.d), Mlast: o.Mrep, Mreal: bk.M, F: Math.round(o.mult * o.Mrep / IPO.shares * 100) / 100, pi: o.d, bx: 1,
        gross: o.gross, esc: o.esc, rel: 0, wk: 0, streams: [], bellPaid: 0, at: now, hday: P.dayOf(now), heat, fraudAt: heat > 0 ? now : 0,
        pumps: 0, fades: [], mv: [], swing: [], sells: [], soldCoins: 0, bd: back ? 1 : 0, back: 0, dps: 0, fa: 0, fat: now, fb: 0, fbt: now, depth: Math.max(IPO.depth, Math.round(IPO.depthFloat * Math.round(f * IPO.shares) * o.p)), state: "listed", branches: opts.shopsOf ? opts.shopsOf(pid) : 1 };
      kvSet("fund", kv("fund") + o.fund);
      const e = P.escrow(o.esc, o.mult, o.d, IPO.cook[cook], bk.M);           // a quarter at the bell, the rest as the shop pays
      if (relist) { e.stream.left += e.now; e.stream.per = e.stream.left / e.W; e.now = 0; }      // (a second listing: everything streams)
      L.streams.push(e.stream); L.bellPaid = e.now; L.rel = e.now; L.got = e.now; L.W = e.W; if (e.now) due(pid, e.now);
      q("INSERT INTO stock_list (t, owner, kind, ref, at, reports, s) VALUES (?, ?, 'shop', ?, ?, '', ?)", t, pid, ref, now, JSON.stringify(L));
      cache = null;
      return ok({ ok: true, t, p: o.p, d: o.d, V: o.V, gross: o.gross, uw: o.uw, fund: o.fund, esc: o.esc, bell: e.now, weeks: e.W, own: L.own, mult: o.mult, M: bk.M, Mrep: o.Mrep });
    }
    const r = row(String(body.t || "").toUpperCase());
    if (!r) return no("ticker");
    const L = settle(r, now);
    if (!L) return no("ticker");
    if (path === "/stocks/report") {               // "something's fishy" → the Commission's attention (heat + a look now) — never a delisting
      if (r.owner === pid) return no("none");
      const by = new Set((r.reports || "").split(",").filter(Boolean));
      if (by.has(pid)) return ok({ ok: true, again: true });
      by.add(pid);
      q("UPDATE stock_list SET reports = ? WHERE t = ?", [...by].slice(0, 10).join(","), r.t);
      if (L.state !== "delisted" && L.heat > 0.05) { L.heat += IPO.report.heat; lookNow(r, L, now, "report"); if (L.state !== "delisted") save(r.t, L); }
      return ok({ ok: true });
    }
    if (L.state === "delisted") return no("delisted", { why2: L.why });
    if (path === "/stocks/delist") {               // she takes it private: she pays the float's real holders out at the price + 10 %
      if (r.owner !== pid) return no("mine");
      // the buy-back is settled ONLY from money the relay holds for her (the escrow still owed, her dues, her shop's till) —
      // never from what her phone claims. Real holders get the house's buy-out at the bid (like any delisting) + the 10 %
      // premium from her money, then the funds' part; what she can't cover is her debt + a year's ban.
      const p = P.exitPrice(L, now), held = holders(r.t).filter((h) => h.n > 0), cost = Math.ceil((IPO.shares - L.own) * p * 1.1);
      const escLeft = Math.floor((L.streams || []).reduce((a, sm) => a + sm.left, 0)), dueH = dueOf(pid);
      if (body.pay !== true) return no("confirm", { cost, have: escLeft + dueH });
      let pool = escLeft + dueH; if (dueH) q("UPDATE stock_due SET coins = 0 WHERE pid = ?", pid);
      if (pool < cost && opts.tillTake) pool += Math.max(0, Math.floor(Number(opts.tillTake(pid, cost - pool)) || 0));
      L.streams = [];
      accrueAll(r.t, L);
      let paid = 0;
      for (const h of held) {
        const g = R.sellGot(p, h.n), prem = Math.min(Math.max(0, pool - paid), Math.ceil(h.n * p * 0.1));
        due(h.pid, g.paid + prem); paid += prem;
        q("UPDATE stock_hold SET n = 0, cost = 0, lost = ? WHERE pid = ? AND t = ?", (h.lost || 0) + Math.max(0, (h.cost || 0) - g.paid - prem), h.pid, r.t);
      }
      const short = Math.max(0, cost - pool);
      if (short > 0) { kvSet("owe:" + pid, kv("owe:" + pid) + short); kvSet("ban:" + pid, now + IPO.ban); }
      if (pool > cost) due(pid, pool - cost);
      L.state = "delisted"; L.why = "private"; L.out = now; L.last = p; save(r.t, L); cache = null;
      return ok({ ok: true, cost, price: p, from: Math.min(pool, cost), owe: short });
    }
    if (path === "/stocks/order") {               // against the float (the house) — stage 1's fee + spread + depth, the SHARED flow
      if (L.state === "halted") return no("halted");
      const n = Math.floor(Number(body.n)), side = body.side === "sell" ? "sell" : "buy";
      if (!(n >= 1 && n <= cfg.maxShares)) return no("size");
      const mineL = r.owner === pid;
      if (mineL && side === "buy") return no("own");               // (she can't buy her own: she knows her shop before the tape)
      if (mineL && now < L.at + IPO.lockup) return no("lockup", { until: L.at + IPO.lockup });
      const h = q("SELECT n, cost, lost FROM stock_hold WHERE pid = ? AND t = ?", pid, r.t)[0] || { n: 0, cost: 0, lost: 0 };
      if (side === "sell" && (mineL ? L.own : h.n) < n) return no("shares");
      if (side === "buy" && IPO.shares - L.own - realHeld(r.t) < n) return no("float", { left: IPO.shares - L.own - realHeld(r.t) });
      if (!mineL) accrue(r.t, L, Object.assign({ pid }, h, q("SELECT acc, dps FROM stock_hold WHERE pid = ? AND t = ?", pid, r.t)[0] || {}));
      const c = P.fillOrder(L, now, side, n);
      if (side === "sell") {                     // (a last-resort arithmetic guard — never a design limit)
        const cap = Math.floor(n * L.ipo * IPO.payoutGuard);
        if (c.paid > cap) { c.paid = cap; c.guard = 1; }
      }
      { const f = P.flowAt(L, now); if (side === "buy") { L.fa = c.x; L.fat = now; } else { L.fb = c.x; L.fbt = now; } void f; }   // (c.x = that side's pressure after this order)
      if (!mineL && L.fades.some((e) => e.pump && now - e.at < IPO.pump.days * DAY) && q("SELECT 1 FROM stock_cust WHERE ref = ? AND pid = ?", r.ref, pid).length) {
        L.heat += IPO.heat.wash; L.wash = 1;                         // (a customer of hers trading during her rumour — the related-party check)
      }
      let now$ = c.paid;
      if (mineL) {                                                   // her stake → the funds: paid like the offering (Kessler: "they pay you as the shop pays them")
        L.own -= n; L.sells.push({ at: now, n }); L.sells = L.sells.slice(-20);
        const e = P.escrow(c.paid, L.mult, 1, 1, L.Mreal || 1); L.streams.push(e.stream); now$ = e.now; L.rel = (L.rel || 0) + e.now; L.got = (L.got || 0) + e.now;
      }
      else if (side === "buy") q("INSERT INTO stock_hold (pid, t, n, cost, lost, acc, dps) VALUES (?, ?, ?, ?, 0, 0, ?) ON CONFLICT (pid, t) DO UPDATE SET n = excluded.n, cost = excluded.cost, dps = excluded.dps", pid, r.t, h.n + n, h.cost + c.paid, L.dps || 0);   // (a new share earns from NOW, never the dividends before it)
      else {
        const part = Math.round(h.cost * n / h.n), lost = Math.max(0, part - c.paid);
        // THE TAPE: a sale that profits from HER move (within 3 days) — the Commission reads it now
        if (c.paid > part * (1 + IPO.swing.gain) && (L.mv || []).some((e) => now - e.at < IPO.swing.days * DAY)) {
          const gain = c.paid - part;
          L.swing = (L.swing || []).concat([{ pid, gain, at: now }]).slice(-20);
          L.heat += IPO.swing.heat + IPO.swing.perGain * gain / Math.max(1, part);
          L.fraudAt = L.fraudAt || now;
          save(r.t, L);
          if (lookNow(r, L, now, "swing")) return ok({ ok: true, side, n, price: c.avg, paid: c.paid, fee: c.fee, deep: c.deep, case: 1 });
        }
        q("UPDATE stock_hold SET n = ?, cost = ?, lost = ? WHERE pid = ? AND t = ?", h.n - n, h.cost - part, (h.lost || 0) + lost, pid, r.t);
      }
      save(r.t, L); cache = null;
      return ok(Object.assign({ ok: true, side, n, price: c.avg, paid: now$, fee: c.fee, deep: c.deep }, mineL ? { later: c.paid - now$ } : {}));
    }
    if (path === "/stocks/move") {                // what the owner DOES — a closed list, each checked here, never claimed
      if (r.owner !== pid) return no("mine");
      const m = String(body.m || "");
      if (m === "branch") {                       // a second branch: she runs another shop on the relay
        const n = opts.shopsOf ? opts.shopsOf(pid) : 1;
        if (n <= (L.branches || 1)) return no("branch");
        L.branches = n; L.bx = Math.round((L.bx || 1) * (1 + IPO.branch) * 1000) / 1000; L.F = Math.round(L.F * (1 + IPO.branch) * 100) / 100;
      } else if (m === "cut") {                   // a price cut: her shelf sits low in the band
        const ratio = opts.shelfOf ? Number(opts.shelfOf(r.ref)) || 0 : 0;
        if (!(ratio > 0 && ratio <= 1.4)) return no("shelf", { ratio });
        const b = P.believed(L, "cut", now);
        if (b < 1) { L.heat += IPO.heat.cutRepeat / b; L.fraudAt = L.fraudAt || now; }   // (the same "news" again and again is manipulation)
        L.fades.push({ at: now, pct: IPO.cut * b, days: 3 });
      } else if (m === "dividend") {              // an extra dividend from her till (checked on the relay)
        const want = Math.floor(Number(body.coins) || 0);
        if (want < IPO.divMove.min) return no("coins");
        const got = opts.tillTake ? Math.floor(Number(opts.tillTake(pid, want)) || 0) : 0;
        if (got < want) { if (got > 0) due(pid, got); return no("till", { till: got }); }
        for (const h of holders(r.t)) if (h.n > 0) due(h.pid, Math.floor(got * h.n / IPO.shares));   // (real holders; the funds' part + her own → nobody / herself)
        due(pid, Math.floor(got * L.own / IPO.shares));
        L.fades.push({ at: now, pct: IPO.divMove.pct * P.believed(L, "dividend", now), days: IPO.divMove.days });
      } else if (m === "pump") {                  // ILLEGAL: a rumour through the Shmooze / KVETCH
        L.pumps = (L.pumps || 0) + 1; L.heat += IPO.heat.pump * L.pumps; L.fraudAt = L.fraudAt || now;
        L.fades.push({ at: now, pct: IPO.pump.pct * P.believed(L, "pump", now), days: IPO.pump.days, pump: 1 });
      } else if (m === "hide") {                  // ILLEGAL: the next bad week is reported as last week's
        L.hideNext = 1; L.hideSeen = 1;
      } else return no("move");
      L.mv = (L.mv || []).filter((e) => now - e.at < IPO.believeDays * DAY).concat([{ k: m, at: now }]).slice(-40);
      if (m === "pump" || m === "hide" || (m === "cut" && L.heat > 0.05)) { if (lookNow(r, L, now, m)) return ok({ ok: true, m, case: 1 }); }
      save(r.t, L); cache = null;
      return ok({ ok: true, m, price: P.quote(L, now) });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: its listings delisted (holders bought out), its holdings + dues + her books' customer rows gone. */
  function releaseAll(pid) {
    try {
    if (!ready) { const has = q("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'stock_list'"); if (!has.length) return; }   // (never made: nothing to clean)
    schema();
    const now = clock();
    for (const r of q("SELECT * FROM stock_list WHERE owner = ?", pid)) { const L = st(r); if (L && L.state !== "delisted") delist(r, L, now, "gone"); }
    q("DELETE FROM stock_list WHERE owner = ?", pid); q("DELETE FROM stock_hold WHERE pid = ?", pid); q("DELETE FROM stock_due WHERE pid = ?", pid);
    q("DELETE FROM stock_cust WHERE pid = ?", pid); q("DELETE FROM stock_kv WHERE k = ? OR k = ?", "ban:" + pid, "owe:" + pid); q("DELETE FROM stock_case WHERE owner = ?", pid);
    cache = null;
    } catch (e) { /* (an account's deletion never fails because of the market) */ }
  }
  return { handle, releaseAll, onSale, settle: (t) => { schema(); const r = row(t); return r ? settle(r, clock()) : null; }, cfg, books: (ref) => { schema(); return books(ref, clock()); }, _kv: kv };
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
    tillTake: (pid, max) => {
      try { const have = (q("SELECT coins FROM shop_till WHERE owner = ?", pid)[0] || {}).coins || 0, take = Math.max(0, Math.min(have, Math.floor(max)));
        if (take > 0) q("UPDATE shop_till SET coins = coins - ? WHERE owner = ?", take, pid); return take; } catch (e) { return 0; }
    },
  };
}
