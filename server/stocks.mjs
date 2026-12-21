// Shared Road — 📈 PLAYERS GO PUBLIC (roadmap 74 C stage 2 / roadmap 68, ci/stocks; plan 3d/docs/next/ci-stocks.md §6).
// Written + tested under AGENTS golden rule 3 › STANDING APPROVAL — NOT deployed by its builder; KILL SWITCH
// world.mjs › WORLD.stocks (0 until the coordinator turns it on and tells the owner).
//
// ADDITIVE like /plaques/*: new endpoints under /stocks/* + two small tables; nothing that exists changes shape; an old
// client never calls them; a new client against an old server gets a 404 on /stocks/config and simply has no player listings.
//
// What it keeps: listings { ticker (6 letters, the username filter), owner's random player id, the business kind + its id
// (her player shop — checked through opts.businessOf), when, reporters (≤ 10 ids) } and holdings { player id, ticker, n,
// cost }. Player id + numbers only; the owner's username is read from accounts when the board is shown. No IP stored.
//
// COINS (golden rule 5): coins stay on the device, as everything does — the client asks HERE first (/stocks/order), then pays
// or is paid on her phone, by the stage 1 rules (the same fee + spread, rules.js). A share is bought from THE MARKET (the house):
// the owner gets NOTHING from her share price, and no coin ever moves from one player's wallet to another's (no faucet, no
// way to drain a friend). Whether an owner should ever earn from going public (an "IPO") is the owner's word — not built.
// The price = the SAME fair shared tape as stage 1 (features/stocks/rules.js › walk, seeded by the ticker) × the business's
// own standing (thumbs up on her shop, a seizure) — so every player sees one price.
import * as A from "../3d/js/features/accounts/rules.js";
import * as R from "../3d/js/features/stocks/rules.js";
import { LIST } from "../3d/js/features/stocks/data.js";

export const CONFIG = {
  v: 1,
  p0: 20,                       // a new listing's price at the tape's start (coins)
  vol: 0.3,                     // its own yearly swing
  perAccount: 1,                // listings one account may have
  depth: 800,                   // a player's shop is a thin company: coins of shares near the price (no hard limits —
                                //   golden rule 14: a big order fills worse and worse, rules.js › fill)
  maxShares: 1e6,               // (a technical bound on one request, not a game limit)
  reportsToReplace: 3,
  writeGapMs: 1500, ipGapMs: 300,
  boardCacheMs: 60 * 1000,      // the board is computed at most once a minute (the Free plan's budget)
  maxListings: 60,
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, TICK_RE = /^[A-Z]{6}$/;
const KINDS = new Set(["shop", "farm"]);
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on() → bool, clock, config, businessOf(kind, ref) → { owner, thumbs, seized } | null } */
export function createStocks(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map();
  let ready = false, cache = null;
  const press = new Map();      // her pressure on a listing's side (in memory, fading — rules.js › pressure)
  /** stage 1's fill on a thin player listing (its own depth). */
  const fillAt = (t, p, side, n, x0) => R.fill("P:" + t, p, side, n, x0, 0, cfg.depth);
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS stock_list (t TEXT PRIMARY KEY, owner TEXT, kind TEXT, ref TEXT, at INTEGER, reports TEXT DEFAULT '')");
    q("CREATE INDEX IF NOT EXISTS stock_list_owner ON stock_list (owner)");
    q("CREATE TABLE IF NOT EXISTS stock_hold (pid TEXT, t TEXT, n INTEGER, cost INTEGER, PRIMARY KEY (pid, t))");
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
  const listing = (t) => q("SELECT * FROM stock_list WHERE t = ?", t)[0] || null;
  /** A player listing's price at T: the shared fair tape (its own seed) × the business's standing. */
  function priceOf(r, T) {
    const b = opts.businessOf ? opts.businessOf(r.kind, r.ref) : null;
    const stand = b ? Math.max(0.5, Math.min(1.3, 1 + Math.min(0.3, 0.02 * (Number(b.thumbs) || 0)) - (b.seized ? 0.4 : 0))) : 1;
    const row = { t: "P:" + r.t, p0: cfg.p0 * stand, beta: 0.8, vol: cfg.vol };
    return R.priceAt(row, T, []);
  }
  function board(now) {
    if (cache && now - cache.at < cfg.boardCacheMs) return cache.list;
    const list = q("SELECT * FROM stock_list ORDER BY at LIMIT ?", cfg.maxListings).map((r) => ({
      t: r.t, kind: r.kind, o: (opts.nameOf && opts.nameOf(r.owner)) || "", price: priceOf(r, now),
      week: [6, 5, 4, 3, 2, 1, 0].map((d) => priceOf(r, now - d * 86400000)) }));
    cache = { at: now, list };
    return list;
  }

  async function handle(path, method, body, ip, query = {}) {
    schema();
    const now = clock(), on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/stocks/config" && !on) return ok({ v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    if (method === "GET" && path === "/stocks/config") return ok({ v: cfg.v, cfg: { perAccount: cfg.perAccount, depth: cfg.depth, kinds: [...KINDS] } });
    if (method === "GET" && path === "/stocks/board") return ok({ list: board(now) });
    if (method === "GET" && path === "/stocks/mine") {
      const me = String(query.pid || "");
      if (!PID_RE.test(me)) return { status: 400, body: { error: "bad pid" } };
      return ok({ rows: q("SELECT t, n, cost FROM stock_hold WHERE pid = ?", me), listing: (q("SELECT t, kind FROM stock_list WHERE owner = ?", me)[0]) || null });
    }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };

    if (path === "/stocks/list") {                // her business goes public (opt-in only)
      const t = String(body.t || "").toUpperCase();
      if (!TICK_RE.test(t) || LIST.some((x) => x.t === t)) return no("ticker");
      if (A.checkText(t, 6)) return no("text", { w: A.checkText(t, 6) });
      if (!KINDS.has(String(body.kind))) return no("kind");
      const b = opts.businessOf ? opts.businessOf(String(body.kind), String(body.ref || "")) : null;
      if (!b || b.owner !== pid) return no("mine");
      if ((q("SELECT COUNT(*) AS n FROM stock_list WHERE owner = ?", pid)[0] || {}).n >= cfg.perAccount) return no("cap");
      if (listing(t)) return no("taken");
      if ((q("SELECT COUNT(*) AS n FROM stock_list")[0] || {}).n >= cfg.maxListings) return no("full");
      q("INSERT INTO stock_list (t, owner, kind, ref, at, reports) VALUES (?, ?, ?, ?, ?, '')", t, pid, String(body.kind), String(body.ref).slice(0, 40), now);
      cache = null;
      return ok({ ok: true, t });
    }
    const r = listing(String(body.t || ""));
    if (!r) return no("ticker");
    if (path === "/stocks/delist") {               // (holders keep nothing to sell: they are paid out at the bid by their phone — the client does that from /stocks/mine)
      if (r.owner !== pid) return no("mine");
      q("DELETE FROM stock_list WHERE t = ?", r.t); cache = null;
      return ok({ ok: true, price: priceOf(r, now) });
    }
    if (path === "/stocks/order") {               // the client asks first, then pays / is paid on her phone (stage 1's fees)
      const n = Math.floor(Number(body.n)), side = body.side === "sell" ? "sell" : "buy";
      if (!(n >= 1 && n <= cfg.maxShares)) return no("size");
      if (r.owner === pid) return no("own");       // (no trading your own listing: the owner knows her shop before the tape)
      const h = q("SELECT n, cost FROM stock_hold WHERE pid = ? AND t = ?", pid, r.t)[0] || { n: 0, cost: 0 };
      const p = priceOf(r, now), key = pid + ":" + r.t + ":" + side, pr = press.get(key);
      if (side === "sell" && h.n < n) return no("shares");
      const c = fillAt(r.t, p, side, n, R.pressure(pr, now));
      press.set(key, { x: c.x, at: now });
      if (press.size > 5000) for (const [k, v] of press) if (now - v.at > 86400000) press.delete(k);
      if (side === "buy") {
        q("INSERT INTO stock_hold (pid, t, n, cost) VALUES (?, ?, ?, ?) ON CONFLICT (pid, t) DO UPDATE SET n = excluded.n, cost = excluded.cost", pid, r.t, h.n + n, h.cost + c.paid);
        return ok({ ok: true, side, n, price: c.avg, paid: c.paid, fee: c.fee, deep: c.deep });
      }
      const g = c, cost = Math.round(h.cost * n / h.n);
      if (h.n === n) q("DELETE FROM stock_hold WHERE pid = ? AND t = ?", pid, r.t);
      else q("UPDATE stock_hold SET n = ?, cost = ? WHERE pid = ? AND t = ?", h.n - n, h.cost - cost, pid, r.t);
      return ok({ ok: true, side, n, price: g.avg, paid: g.paid, fee: g.fee, deep: g.deep });
    }
    if (path === "/stocks/report") {               // a rude ticker: 3 different accounts → delisted
      if (r.owner === pid) return no("none");
      const by = new Set((r.reports || "").split(",").filter(Boolean)); by.add(pid);
      if (by.size >= cfg.reportsToReplace) { q("DELETE FROM stock_list WHERE t = ?", r.t); cache = null; return ok({ ok: true, removed: true }); }
      q("UPDATE stock_list SET reports = ? WHERE t = ?", [...by].slice(0, 10).join(","), r.t);
      return ok({ ok: true });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: its listing goes, its holdings go (nothing about her stays). */
  function releaseAll(pid) { schema(); q("DELETE FROM stock_list WHERE owner = ?", pid); q("DELETE FROM stock_hold WHERE pid = ?", pid); cache = null; }
  return { handle, releaseAll, cfg, priceOf };
}
