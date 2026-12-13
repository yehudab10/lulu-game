// Shared Road — 🐓 FARM PENS: her pen at Kugel Acres is there when she isn't (the owner, 2026-12-13, to the
// coordinator: "Do the server changes." — the farm's open question: a pen visible to visitors while its owner is offline).
// Deployed with the "Deploy Shared Road worker" workflow (golden rule 3: the owner's yes).
//
// ADDITIVE like /plaques/* and /pets/*: new HTTP endpoints under /farm/* on the existing global Board object + ONE small
// table; nothing that exists changes shape; an old client never calls it; a new client against an old server gets a 404
// and shows only the pens of players who are there live (today's behaviour). KILL SWITCH: world.mjs › WORLD.farmpens
// (off: /farm/config says { off: 1 }, /farm/pen answers { ok: false, why: "off" }, /farm/pens answers { pens: [] }).
//
// NO FREE TEXT anywhere. A pen is a short code the server checks letter by letter: 1–4 animals, each
//   <k><n>.<d>   k = c (chick → hen) | k (goat kid → goat) · n = the index of a name PICKED from the game's list (0–9)
//                d = the day number she got it (days since 1970) — the viewer works out chick / hen from d itself
// joined by commas, at most one goat, no day later than tomorrow. The only words another player reads are the owner's
// USERNAME, which this file takes from the accounts table at answer time (never from the client) — so a rename, a
// reset or a lost username is right the next time anyone asks.
//
// What it keeps: one row per account WITH a username — her random player id, the pen code (≤ 47 characters), when it was
// last tended. No IP (rate limits live in memory for seconds), nothing about the person. A row not tended for `days`
// is not shown and is deleted.
//   • POST /farm/pen  { pid, sec, w } → { ok: true } | { ok: false, why: "no" | "bad" | "wait" | "off" }
//       w "" = take her pen down. The same w again = yes (touches "tended"). A DIFFERENT w at most once per changeGapMs.
//   • POST /farm/pens { pid?, sec? } → { pens: [{ u, w, at }] }   — at most `k`; never the asker's own; with her account:
//       her friends' pens first (newest first), then the most recently tended; nobody she blocked or who blocked her.
//   • her account deleted → her row goes (`releaseAll`).
export const CONFIG = {
  v: 1,
  k: 6,                    // pens one answer holds
  days: 30,                // a pen not tended this long is gone
  changeGapMs: 120000,     // a DIFFERENT pen code at most this often (buying two chicks in a row: the game retries)
  writeGapMs: 600, ipGapMs: 200,
  readGapMs: 2000,         // per account (or per IP without one): the game asks once on arriving and keeps it 5 minutes
  scan: 60,                // how many recent rows one answer looks through to find `k` she may see
};
const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const PEN_RE = /^[ck]\d\.\d{4,6}(,[ck]\d\.\d{4,6}){0,3}$/;
const DAY = 86400000;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** The pen code, checked. → true when it is a pen the game could have made. */
export function goodPen(w, now = Date.now()) {
  if (typeof w !== "string" || w.length > 47 || !PEN_RE.test(w)) return false;
  const parts = w.split(",");
  if (parts.filter((p) => p[0] === "k").length > 1) return false;                 // (one goat)
  const last = Math.floor(now / DAY) + 1;                                        // (her local day can be a day ahead of UTC)
  return parts.every((p) => Number(p.slice(3)) <= last);
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), friendsOf(pid) → [pid], blocked(a, b) → bool,
 *  on() → bool (the kill switch), clock, config } */
export function createFarmPens(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map();
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS farmpens (pid TEXT PRIMARY KEY, w TEXT, at INTEGER)");
    q("CREATE INDEX IF NOT EXISTS farmpens_at ON farmpens (at)");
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
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;          // (an account with a username, like a plaque)
    return body.pid;
  }
  const ok = (b) => ({ status: 200, body: b });
  const no = (why) => ok({ ok: false, why });

  async function handle(path, method, body, ip) {
    schema();
    const now = clock();
    const on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/farm/config") return ok(on ? { v: cfg.v, cfg: { k: cfg.k, days: cfg.days } } : { v: cfg.v, off: 1 });
    if (method !== "POST") return { status: 404, body: { error: "not found" } };

    if (path === "/farm/pens") {
      if (!on) return ok({ pens: [] });
      const me = await auth(body);
      if (!rate("r:" + (me || ip), cfg.readGapMs, now)) return { status: 429, body: { error: "slow" } };
      const since = now - cfg.days * DAY;
      const seen = new Set(me ? [me] : []);
      const pens = [];
      const take = (row) => {
        if (pens.length >= cfg.k || !row || seen.has(row.pid)) return;
        seen.add(row.pid);
        const u = opts.nameOf ? opts.nameOf(row.pid) : null;
        if (!u || !goodPen(row.w, now)) return;                                    // (she lost her username: no pen)
        if (me && opts.blocked && opts.blocked(me, row.pid)) return;
        pens.push({ u, w: row.w, at: Number(row.at) });
      };
      if (me && opts.friendsOf) {
        const ids = (opts.friendsOf(me) || []).filter((x) => PID_RE.test(x)).slice(0, 40);
        if (ids.length) q(`SELECT pid, w, at FROM farmpens WHERE at > ? AND pid IN (${ids.map(() => "?").join(",")}) ORDER BY at DESC`, since, ...ids).forEach(take);
      }
      if (pens.length < cfg.k) q("SELECT pid, w, at FROM farmpens WHERE at > ? ORDER BY at DESC LIMIT ?", since, cfg.scan).forEach(take);
      return ok({ pens });
    }

    if (path === "/farm/pen") {
      if (!on) return no("off");
      const pid = await auth(body);
      if (!pid) return no("no");
      if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
      const w = typeof body.w === "string" ? body.w : null;
      if (w === "") { q("DELETE FROM farmpens WHERE pid = ?", pid); return ok({ ok: true }); }
      if (!goodPen(w, now)) return no("bad");
      const row = q("SELECT w, at FROM farmpens WHERE pid = ?", pid)[0] || null;
      if (row && row.w === w) { q("UPDATE farmpens SET at = ? WHERE pid = ?", now, pid); return ok({ ok: true }); }
      if (row && now - Number(row.at) < cfg.changeGapMs) return no("wait");
      q("INSERT INTO farmpens (pid, w, at) VALUES (?, ?, ?) ON CONFLICT (pid) DO UPDATE SET w = excluded.w, at = excluded.at", pid, w, now);
      q("DELETE FROM farmpens WHERE at < ?", now - cfg.days * DAY);                 // (the untended ones go, lazily)
      return ok({ ok: true });
    }
    return { status: 404, body: { error: "not found" } };
  }

  /** An account was deleted: her pen goes. */
  function releaseAll(pid) { schema(); q("DELETE FROM farmpens WHERE pid = ?", pid); }
  return { handle, releaseAll, cfg };
}
