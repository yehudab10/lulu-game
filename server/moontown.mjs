// Shared Road — 🏘️ THE TOWN ON THE MOON (SCHLEP-X's moon; section 12 of 3d/docs/next/ci-moon.md). Whoever flies up brings one thing along and
// puts it down in the one street up there; everybody's things stand there, each with its owner's username on a small tag.
//
// ADDITIVE, like moon.mjs, which hands /moon/town/* over to this file: two small tables and one row in the existing Board object. An old
// client never calls it; a new one asks only while GET /world/config says moontown: 1. KILL SWITCH: world.mjs › WORLD.moontown (0: config and
// list say { off: 1 }, hold and put { ok: false, why: "off" }; the games go back to her own things and those of whoever is up there with her).
//
// NO FREE TEXT anywhere. A thing is three whole numbers (which of the game's things, which of 64 ways it looks, which place), all three checked
// with the GAME'S own rules (3d/js/features/space/moon/town-rules.js). The place is given out HERE, so two never stand in each other. The only
// words another player reads are the owner's USERNAME, taken from the accounts at answer time, never from the client. Nobody can move, turn or
// take anybody's thing, not her own either: there is no such call.
//
// What it keeps: a row a thing (its number, her random player id, the trip's own random name, what, which way, when), how many there have ever
// been, and which numbers are free again. No IP (rate limits live in memory for seconds), nothing about the person.
//   • POST /moon/town/list { pid?, sec? } (or GET) → { v, c, n: [names], l: ["<five signs>" …], w: [index into n …], fr: [indexes that are her
//       friends], me: ["<five signs>" …], mi: [the trip each of hers came with] }     c = how many have ever been carried up: it never goes back
//   • POST /moon/town/hold { pid, sec, i, k } → { ok, n } : place n is kept for her while she carries it (one place an account; two hours)
//   • POST /moon/town/put { pid, sec, i, k, y } → { ok, n, c } : it stands. The same trip sent twice is one thing
//       why: "off" | "bad" | "wait"
//   • her account deleted → her things go, their places are given out again, the count stays what it was
import { KINDS, P, TRIP, TURNS, thingOut } from "../3d/js/features/space/moon/town-rules.js";

export const CONFIG = {
  v: 1,
  mine: 200,                  // things an account has in here at most: past that its oldest one goes (her own phone still knows it)
  show: 12,                   // of one stranger's in one answer: nobody fills the street alone
  friends: 80,                // friends' things in one answer
  read: 600,                  // the newest rows an answer is made of (kept in memory till something changes)
  maxRows: 40000, evict: 200, // past that the oldest go; their numbers aren't given out again
  holdMs: 2 * 3600000,        // a place kept for somebody who never came
  putBurst: 6, putRefillMs: 240000,   // a trip is minutes long; a few at once are ones that waited for a connection
  ipGapMs: 200, readGapMs: 1500, holdGapMs: 1500,
};
const PID_RE = /^[A-Z2-7]{16}$/, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

/** q(sql, ...args) → rows. opts: { auth(body) → pid | null, nameOf(pid), friendsOf(pid) → [pid], blocked(a, b) → bool (both ways), on() → bool,
 *  clock, config } */
export function createTown(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), hits = new Map(), buckets = new Map();
  let ready = false, base = null, rows = -1, swept = 0;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS moon_town (n INTEGER PRIMARY KEY, pid TEXT, i TEXT, k INTEGER, y INTEGER, s INTEGER, t INTEGER)");
    q("CREATE UNIQUE INDEX IF NOT EXISTS moon_town_p ON moon_town (pid, i)");
    q("CREATE TABLE IF NOT EXISTS moon_town_free (n INTEGER PRIMARY KEY)");
    q("CREATE TABLE IF NOT EXISTS moon_town_c (k INTEGER PRIMARY KEY, next INTEGER, c INTEGER)");
    q("INSERT INTO moon_town_c (k, next, c) VALUES (1, 0, 0) ON CONFLICT (k) DO NOTHING");
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (gap > 0 && now - last < gap && now >= last) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  function token(pid, now) {
    const b = buckets.get(pid) || { n: cfg.putBurst, t: now };
    b.n = Math.min(cfg.putBurst, b.n + Math.max(0, now - b.t) / Math.max(1, cfg.putRefillMs)); b.t = now;
    buckets.set(pid, b);
    if (buckets.size > 5000) for (const [k, v] of buckets) if (now - v.t > cfg.putRefillMs * cfg.putBurst) buckets.delete(k);
    if (b.n < 1) return false;
    b.n -= 1;
    return true;
  }
  const name = (pid) => (pid && opts.nameOf && opts.nameOf(pid)) || "";
  const ok = (b) => ({ status: 200, body: b }), no = (why) => ok({ ok: false, why }), slow = () => ({ status: 429, body: { ok: false, why: "rate" } });
  const total = () => Number((q("SELECT c FROM moon_town_c WHERE k = 1")[0] || {}).c) || 0;
  const row = (r) => ({ pid: r.pid, i: r.i, k: Number(r.k), y: Number(r.y), n: Number(r.n), s: Number(r.s) });
  const code = (r) => thingOut({ k: r.k, yaw: (r.y / TURNS) * Math.PI * 2, n: r.n });
  const COLS = "SELECT n, pid, i, k, y, s FROM moon_town";

  /** The next place: one that is free again, else a new one */
  function place(now) {
    if (now - swept > 600000 || now < swept) {          // (places kept for somebody who never came)
      swept = now;
      for (const r of q("SELECT n FROM moon_town WHERE s = 0 AND t < ?", now - cfg.holdMs)) { q("DELETE FROM moon_town WHERE n = ?", r.n); q("INSERT INTO moon_town_free (n) VALUES (?) ON CONFLICT (n) DO NOTHING", r.n); rows = -1; }
    }
    const f = q("SELECT n FROM moon_town_free ORDER BY n ASC LIMIT 1")[0];
    if (f) { q("DELETE FROM moon_town_free WHERE n = ?", f.n); return Number(f.n); }
    const n = Number((q("SELECT next FROM moon_town_c WHERE k = 1")[0] || {}).next) || 0;
    q("UPDATE moon_town_c SET next = ? WHERE k = 1", n + 1);
    return n;
  }
  /** Her place for this trip: the one she has already, the one she had for a trip that never got there, or a new one → its row */
  function hold(pid, i, k, now) {
    const was = q(`${COLS} WHERE pid = ? AND i = ?`, pid, i)[0];
    if (was) return row(was);
    const old = q(`${COLS} WHERE pid = ? AND s = 0 LIMIT 1`, pid)[0];
    if (old) { q("UPDATE moon_town SET i = ?, k = ?, t = ? WHERE n = ?", i, k, now, old.n); return Object.assign(row(old), { i, k }); }
    if (rows < 0) rows = Number((q("SELECT COUNT(*) AS n FROM moon_town")[0] || {}).n) || 0;
    if (rows >= cfg.maxRows) { const e = Math.max(1, Math.min(cfg.evict, Math.floor(cfg.maxRows / 2))); q("DELETE FROM moon_town WHERE n IN (SELECT n FROM moon_town WHERE s = 1 ORDER BY n ASC LIMIT ?)", e); rows = -1; base = null; } else rows++;
    const n = place(now);
    q("INSERT INTO moon_town (n, pid, i, k, y, s, t) VALUES (?, ?, ?, ?, 0, 0, ?)", n, pid, i, k, now);
    return { pid, i, k, y: 0, n, s: 0 };
  }

  function list(me) {
    if (!base) base = q(`${COLS} WHERE s = 1 ORDER BY n DESC LIMIT ?`, cfg.read).map(row);
    const names = [], at = new Map(), fr = new Set(), l = [], w = [], lots = new Set(), many = new Map();
    /** which name of the answer is this account's, -1 = not to be seen (no name any more, blocked by one of the two) */
    const who = (pid) => {
      let x = at.get(pid);
      if (x == null) { const u = !(me && opts.blocked && opts.blocked(me, pid)) ? name(pid) : ""; x = u ? names.push(u) - 1 : -1; at.set(pid, x); }
      return x;
    };
    const mine = me ? q(`${COLS} WHERE pid = ? AND s = 1 ORDER BY n DESC LIMIT ?`, me, cfg.mine).map(row) : [];
    for (const r of mine) lots.add(r.n % P);
    const take = (r, max) => {
      if (r.pid === me || lots.has(r.n % P) || r.k >= KINDS.length) return;
      const c = many.get(r.pid) || 0, x = c < max ? who(r.pid) : -1;
      if (x < 0) return;
      many.set(r.pid, c + 1); lots.add(r.n % P); l.push(code(r)); w.push(x);
      return x;
    };
    if (me && opts.friendsOf) {
      const ids = (opts.friendsOf(me) || []).filter((x) => PID_RE.test(x)).slice(0, 40);
      if (ids.length) for (const r of q(`${COLS} WHERE s = 1 AND pid IN (${ids.map(() => "?").join(",")}) ORDER BY n DESC LIMIT ?`, ...ids, cfg.friends)) { const x = take(row(r), cfg.friends); if (x >= 0) fr.add(x); }
    }
    for (const r of base) { if (lots.size >= P) break; take(r, cfg.show); }
    return { v: cfg.v, c: total(), n: names, l, w, fr: [...fr], me: mine.map(code), mi: mine.map((r) => r.i) };
  }

  async function handle(path, method, body, ip) {
    const now = clock(), on = opts.on ? !!opts.on() : false, read = path === "/moon/town/list" && (method === "GET" || method === "POST"), write = method === "POST" && (path === "/moon/town/hold" || path === "/moon/town/put");
    if (method === "GET" && path === "/moon/town/config") return ok(on ? { v: cfg.v } : { v: cfg.v, off: 1 });
    if (!read && !write) return { status: 404, body: { error: "not found" } };
    if (!on) return read ? ok({ v: cfg.v, off: 1 }) : no("off");
    schema();
    const pid = method === "POST" ? await opts.auth(body) : null;
    if (read) return rate("r:" + (pid || ip), cfg.readGapMs, now) ? ok(list(pid)) : slow();
    if (!pid || !name(pid)) return { status: 403, body: { ok: false, why: "who" } };
    if (!rate("i:" + ip, cfg.ipGapMs, now)) return slow();
    const { i, k, y } = body, put = path === "/moon/town/put";
    if (typeof i !== "string" || !TRIP.test(i) || !int(k, 0, KINDS.length - 1) || (put && !int(y, 0, TURNS - 1))) return no("bad");
    if (!put) { if (!rate("h:" + pid, cfg.holdGapMs, now)) return no("wait"); return ok({ ok: true, n: hold(pid, i, k, now).n }); }
    const was = q(`${COLS} WHERE pid = ? AND i = ?`, pid, i)[0];
    if (was && Number(was.s) === 1) return ok({ ok: true, n: Number(was.n), c: total() });          // (said twice)
    if (!token(pid, now)) return no("wait");
    const r = hold(pid, i, k, now);
    q("UPDATE moon_town SET k = ?, y = ?, s = 1, t = ? WHERE n = ?", k, y, now, r.n);
    q("UPDATE moon_town_c SET c = c + 1 WHERE k = 1");
    const over = Number((q("SELECT COUNT(*) AS n FROM moon_town WHERE pid = ? AND s = 1", pid)[0] || {}).n) - cfg.mine;
    if (over > 0) for (const o of q("SELECT n FROM moon_town WHERE pid = ? AND s = 1 AND n <> ? ORDER BY t ASC, n ASC LIMIT ?", pid, r.n, over)) { q("DELETE FROM moon_town WHERE n = ?", o.n); q("INSERT INTO moon_town_free (n) VALUES (?) ON CONFLICT (n) DO NOTHING", o.n); rows = -1; }
    base = null;
    return ok({ ok: true, n: r.n, c: total() });
  }
  /** An account was deleted: her things go, their places are given out again. How many there have ever been stays. */
  function releaseAll(pid) {
    schema(); rows = -1; base = null;
    for (const r of q("SELECT n FROM moon_town WHERE pid = ?", pid)) q("INSERT INTO moon_town_free (n) VALUES (?) ON CONFLICT (n) DO NOTHING", r.n);
    q("DELETE FROM moon_town WHERE pid = ?", pid);
  }
  return { handle, releaseAll, cfg };
}
