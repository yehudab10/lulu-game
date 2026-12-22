// Shared Road — 📺 PLAYERS' ADS IN TIMES SQUARE-ISH (roadmap 85 B, ci/adspend; owner 2026-12-22). A player who runs a shop rents a screen for a week and
// everybody sees it (golden rule 11). ADDITIVE: new HTTP endpoints under /ads/* on the existing global Board object + ONE small table; an old client
// never calls it, a new client against an old server gets a 404 on /ads/config and shows her ad on her own phone only.
// KILL SWITCH: world.mjs › WORLD.ads (off: /ads/config says { off: 1 }, everything else 503 → the games go local by themselves).
//
//   GET  /ads/config        → { v, off? }
//   GET  /ads/now           → { v, now, list: [{ id, tier, code, at, until }] }   (what is up; no names, no ids of people)
//   POST /ads/put  { pid, sec, tier, code, until, k } → { ok, id, until } | { ok: false, why: "ad" | "cap" | "full" }
//   POST /ads/down { pid, sec, id } → { ok }
//
// NOTHING TYPED EVER GETS HERE: an ad is a code of a few picks (features/adspend/rules.js › decode, the GAME'S own function: a kind of shop, one of its drawn
// pictures, two words and a line from fixed lists, a colour set) — anything else is refused, and what is kept is the code written again from its parts.
// Coins stay on the phone, as everywhere: she has paid there before this is called; `k` (her phone's own id for the booking) makes a repeat harmless.
// Kept a row: the id, the player id, the tier, the code, from / until. No IP (rate limits live in memory for seconds), nothing about the person.
import { decode } from "../3d/js/features/adspend/rules.js";
import { TIERS, WEEK } from "../3d/js/features/adspend/data.js";

export const CONFIG = {
  v: 1,
  perAccount: 4,                // up at once from one account (protects the others' turns: technical, like every registry's)
  max: 300,                     // rows up at once in the whole world
  writeGapMs: 1500, ipGapMs: 300,
  cacheMs: 5000,                // the list is read from memory this long
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, K_RE = /^[a-z0-9_]{1,24}$/;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on() → bool (the kill switch), clock, config } */
export function createAds(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), hits = new Map();
  let ready = false, cache = null;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS ads (id TEXT PRIMARY KEY, owner TEXT, tier TEXT, code TEXT, at INTEGER, until INTEGER)");
    q("CREATE INDEX IF NOT EXISTS ads_until ON ads (until)");
    q("CREATE INDEX IF NOT EXISTS ads_owner ON ads (owner)");
    ready = true;
  }
  function rate(key, gap, now) {
    if (now - (hits.get(key) || 0) < gap) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;          // (an account with a username)
    return body.pid;
  }
  const ok = (b) => ({ status: 200, body: b }), no = (why) => ok({ ok: false, why });

  async function handle(path, method, body, ip) {
    const now = clock(), on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/ads/config") return ok(on ? { v: cfg.v } : { v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    schema();
    if (method === "GET" && path === "/ads/now") {
      if (!cache || now - cache.t > cfg.cacheMs || now < cache.t) cache = { t: now, list: q("SELECT id, tier, code, at, until FROM ads WHERE until > ? ORDER BY at, id LIMIT ?", now, cfg.max).map((r) => ({ id: r.id, tier: r.tier, code: r.code, at: Number(r.at), until: Number(r.until) })) };
      return ok({ v: cfg.v, now, list: cache.list });
    }
    if (method !== "POST" || (path !== "/ads/put" && path !== "/ads/down")) return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };

    if (path === "/ads/down") {
      if (typeof body.id !== "string" || body.id.length > 48) return no("none");
      const n = q("SELECT id FROM ads WHERE id = ? AND owner = ?", body.id, pid).length;
      if (!n) return no("none");
      q("DELETE FROM ads WHERE id = ? AND owner = ?", body.id, pid); cache = null;
      return ok({ ok: true });
    }
    // up it goes
    const code = typeof body.code === "string" && body.code.length <= 40 ? body.code : "", tier = typeof body.tier === "string" && Object.hasOwn(TIERS, body.tier) ? body.tier : "";
    if (!tier || !decode(code) || !K_RE.test(String(body.k || ""))) return no("ad");
    const id = (await sha(pid + ":" + body.k)).slice(0, 16), had = q("SELECT until FROM ads WHERE id = ? AND until > ?", id, now)[0];
    if (had) return ok({ ok: true, id, until: Number(had.until) });            // (sent twice: the same booking)
    q("DELETE FROM ads WHERE until <= ?", now);
    if (q("SELECT COUNT(*) AS n FROM ads WHERE owner = ?", pid)[0].n >= cfg.perAccount) return no("cap");
    if (q("SELECT COUNT(*) AS n FROM ads")[0].n >= cfg.max) return no("full");
    const until = Math.min(now + WEEK, Math.max(now + 60000, Number.isFinite(body.until) ? Math.floor(body.until) : now + WEEK));
    q("INSERT INTO ads (id, owner, tier, code, at, until) VALUES (?, ?, ?, ?, ?, ?)", id, pid, tier, code, now, until); cache = null;
    return ok({ ok: true, id, until });
  }
  /** An account was deleted: its ads come down with it. */
  function releaseAll(pid) { schema(); q("DELETE FROM ads WHERE owner = ?", pid); cache = null; }
  return { handle, releaseAll, cfg };
}
