// Shared Road — 🌙 ONE MOON (SCHLEP-X's moon, ci/moon; the owner 2026-12-27: "One moon for everybody, I feel like, should have been the
// default, no? … everyone should share the same moon"). Who is up there NOW needs nothing from here (a place room, as everywhere). This
// file is what STAYS: everybody's flag and the footprints round it, and who was first.
//
// ADDITIVE like /plaques/* and /farm/*: new HTTP endpoints under /moon/* on the existing global Board object + ONE table with one row an
// account + ONE row that says who was first. Nothing that exists changes shape; an old client never calls it; a new client asks only while
// GET /world/config says moon: 1. KILL SWITCH: world.mjs › WORLD.moon (0: /moon/config and /moon/list say { off: 1 }, /moon/put
// { ok: false, why: "off" }; the games go back to her own flag and whoever is there).
//
// NO FREE TEXT anywhere. A flag is seven signs (which tablecloth, which hem, which way, where), prints are at most 300 signs; both are read
// here with the GAME'S own rules (3d/js/features/space/moon/shared-rules.js) and refused when they aren't one. The only words another player
// reads are the owner's USERNAME, taken from the accounts at answer time, never from the client: a rename, a reset or a lost name is right
// the next time anybody asks.
//
// What it keeps: a row an account WITH a username: her random player id, the flag, the prints, when it was planted, when she was last there.
// `moon_first`: the id of the first account ever to land. No IP (rate limits live in memory for seconds), nothing about the person.
//   • POST /moon/list { pid?, sec?, n? } (or GET /moon/list?n=) → { v, me: { f, p, t } | null, first: { n, at } | null,
//       list: [{ n, f, p?, t, fr? }], o }   n ≤ 90: friends first, then the first ever, then the newest and the nearest in turn; nobody she
//       blocked or who blocked her; p for the first `prints` of them; o = where ALL flags near the middle stand (4 signs each, no names), so
//       that nobody plants hers into somebody else's
//   • POST /moon/put { pid, sec, f, p } → { ok, first } | { ok: false, why: "off" | "bad" | "place" | "wait" }
//       f "" = she landed and has no flag (one that is there stays)
//   • her account deleted → her row goes; if she was the first, the sign stays and nobody's name is on it
import { flagIn, printsIn, ground, MAX } from "../3d/js/features/space/moon/shared-rules.js";
import { createJars } from "./moonjars.mjs";          // 🫙 /moon/jar/*: typed notes, a switch of their own (WORLD.moonjars)
import { createTown } from "./moontown.mjs";          // 🏘️ the town up there: /moon/town/* (its own switch, WORLD.moontown)

export const CONFIG = {
  v: 1,
  n: 90,                      // flags one answer holds at most
  prints: 40,                 // … with footprints
  spots: 500,                 // places in `o`
  maxRows: 20000,             // past that the ones nobody has been back to for the longest go,
  evict: 100,                 // … so many at a time: finding the oldest reads the whole table (no index on `at`: it would cost a row written every put), so 20,000 rows read every hundredth new account, 200 each
  putGapMs: 30000,            // a trip is minutes long: one put a trip, a second one if she plants again
  ipGapMs: 200, readGapMs: 1500,
};
const DAY = 86400000;
const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), friendsOf(pid) → [pid], blocked(a, b) → bool, on() → bool (the kill
 *  switch), clock, config } */
export function createMoon(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map(), jars = createJars(q, Object.assign({}, opts, { on: opts.jarsOn || (() => false), config: opts.jarsConfig }));
  let ready = false, rows = -1;          // rows: counted once while this object lives, then kept in step (a COUNT reads every row)
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS moon (pid TEXT PRIMARY KEY, f TEXT, p TEXT, r INTEGER, t INTEGER, at INTEGER)");
    q("CREATE INDEX IF NOT EXISTS moon_t ON moon (t)");
    q("CREATE INDEX IF NOT EXISTS moon_r ON moon (r)");
    q("CREATE TABLE IF NOT EXISTS moon_first (k INTEGER PRIMARY KEY, pid TEXT, at INTEGER)");
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (gap > 0 && now - last < gap) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  async function auth(body) {
    if (!body || typeof body !== "object" || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    return body.pid;
  }
  const town = createTown(q, { auth, nameOf: opts.nameOf, friendsOf: opts.friendsOf, blocked: opts.blocked, on: opts.town, clock, config: opts.townConfig });
  const name = (pid) => (pid && opts.nameOf && opts.nameOf(pid)) || "";
  const ok = (b) => ({ status: 200, body: b });
  const no = (why) => ok({ ok: false, why });
  const slow = () => ({ status: 429, body: { ok: false, why: "rate" } });
  const COLS = "SELECT pid, f, p, t FROM moon";

  function list(me, n) {
    const out = [], seen = new Set(me ? [me] : []);
    const first = q("SELECT pid, at FROM moon_first WHERE k = 1")[0] || null;
    const hidden = (pid) => !!(me && opts.blocked && pid && opts.blocked(me, pid));
    const take = (row, fr) => {
      if (out.length >= n || !row || seen.has(row.pid)) return;
      seen.add(row.pid);
      const u = name(row.pid);
      if (!u || !flagIn(row.f) || hidden(row.pid)) return;
      const e = { n: u, f: row.f, t: Number(row.t) };
      if (fr) e.fr = 1;
      if (row.p && out.length < cfg.prints) e.p = row.p;
      out.push(e);
    };
    if (me && opts.friendsOf) {
      const ids = (opts.friendsOf(me) || []).filter((x) => PID_RE.test(x)).slice(0, 40);
      if (ids.length) q(`${COLS} WHERE f <> '' AND pid IN (${ids.map(() => "?").join(",")}) ORDER BY t DESC`, ...ids).forEach((r) => take(r, true));
    }
    if (first && first.pid) take(q(`${COLS} WHERE pid = ? AND f <> ''`, first.pid)[0]);
    if (out.length < n) {
      // (one of the newest, one of the nearest, in turn: whoever came today is there, and the ones round the ship stay the same for
      //  everybody. A few more than fit are read, because of blocks and lost names)
      const a = q(`${COLS} WHERE f <> '' ORDER BY t DESC LIMIT ?`, n + 10), b = q(`${COLS} WHERE f <> '' ORDER BY r ASC LIMIT ?`, n + 10);
      for (let i = 0; i < Math.max(a.length, b.length) && out.length < n; i++) { take(a[i]); take(b[i]); }
    }
    const mine = me ? q(`${COLS} WHERE pid = ?`, me)[0] || null : null;
    const o = q("SELECT f FROM moon WHERE f <> '' ORDER BY r ASC LIMIT ?", cfg.spots).map((r) => String(r.f).slice(3)).join("");
    return { v: cfg.v, me: mine ? { f: mine.f, p: mine.p, t: Number(mine.t) } : null,
      first: first ? { n: hidden(first.pid) ? "" : name(first.pid), at: Number(first.at) } : null, list: out, o };
  }

  async function handle(path, method, body, ip, query = {}) {
    if (path.startsWith("/moon/jar/")) return jars.handle(path, method, body, ip);
    if (path.startsWith("/moon/town/")) return town.handle(path, method, body, ip);
    const now = clock(), on = opts.on ? !!opts.on() : true;
    const read = path === "/moon/list" && (method === "GET" || method === "POST");
    if (method === "GET" && path === "/moon/config") return ok(on ? { v: cfg.v, cfg: { n: cfg.n, prints: cfg.prints, maxPrints: MAX.prints } } : { v: cfg.v, off: 1 });
    if (!on) return read ? ok({ v: cfg.v, off: 1 }) : method === "POST" && path === "/moon/put" ? no("off") : { status: 404, body: { error: "not found" } };
    schema();
    if (read) {
      const me = method === "POST" ? await auth(body) : null;
      if (!rate("r:" + (me || ip), cfg.readGapMs, now)) return slow();
      const n = Math.max(1, Math.min(cfg.n, Math.floor(Number((method === "POST" ? body && body.n : query.n) || 16)) || 16));
      return ok(list(me, n));
    }
    if (method !== "POST" || path !== "/moon/put") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid || !name(pid)) return { status: 403, body: { ok: false, why: "who" } };
    if (!rate("i:" + ip, cfg.ipGapMs, now)) return slow();
    const f = body.f === "" ? null : flagIn(body.f), p = body.p == null ? "" : body.p;
    if ((body.f !== "" && !f) || !printsIn(p)) return no("bad");
    if (f && !ground(f.x, f.z)) return no("place");
    if (!rate("p:" + pid, cfg.putGapMs, now)) return no("wait");
    // the first one ever: decided here, once, by whose word comes first
    q("INSERT INTO moon_first (k, pid, at) VALUES (1, ?, ?) ON CONFLICT (k) DO NOTHING", pid, now);
    const first = (q("SELECT pid FROM moon_first WHERE k = 1")[0] || {}).pid === pid;
    const was = q("SELECT f, p, at FROM moon WHERE pid = ?", pid)[0] || null;
    if (was && (!f || (was.f === body.f && was.p === p))) {          // (nothing new: at most a "she was here" a day)
      if (now - Number(was.at) > DAY) q("UPDATE moon SET at = ? WHERE pid = ?", now, pid);
      return ok({ ok: true, first });
    }
    if (!was) {
      if (rows < 0) rows = Number((q("SELECT COUNT(*) AS n FROM moon")[0] || {}).n) || 0;
      if (rows >= cfg.maxRows) { const k = Math.max(1, Math.min(cfg.evict, Math.floor(cfg.maxRows / 2))); q("DELETE FROM moon WHERE pid IN (SELECT pid FROM moon ORDER BY at ASC LIMIT ?)", k); rows -= k; }
      rows++;
    }
    if (!f) q("INSERT INTO moon (pid, f, p, r, t, at) VALUES (?, '', '', 999999, ?, ?)", pid, now, now);
    // (the same flag, walked round again: it was planted when it was planted, and goes on fading)
    else if (was && was.f === body.f) q("UPDATE moon SET p = ?, at = ? WHERE pid = ?", p, now, pid);
    else q("INSERT INTO moon (pid, f, p, r, t, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (pid) DO UPDATE SET f = excluded.f, p = excluded.p, r = excluded.r, t = excluded.t, at = excluded.at",
      pid, body.f, p, Math.round(Math.hypot(f.x, f.z) * 100), now, now);
    return ok({ ok: true, first });
  }
  /** An account was deleted: her flag and her prints go. The sign of the first one stays, without a name; it never becomes somebody else's. */
  function releaseAll(pid) { jars.releaseAll(pid); town.releaseAll(pid); schema(); rows = -1; q("DELETE FROM moon WHERE pid = ?", pid); q("UPDATE moon_first SET pid = '' WHERE pid = ?", pid); }
  return { handle, releaseAll, cfg, jars };
}
