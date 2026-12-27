// Shared Road — 🎙️ VOICE CHAT IN A GROUP: the helper server's short-lived credentials (ci/voice; owner 2026-12-27: "go with voice chat").
// The relay never carries, hears or keeps a word: friends' browsers talk straight to each other. Some home networks block that; then the two go through
// Cloudflare Realtime's TURN server (it passes on scrambled audio), and for that a browser needs a credential made with OUR key. That is all this file does.
// ADDITIVE: one new websocket message in a party's room + one internal call Room → Board + two small tables of numbers. Old clients never send it.
// KILL SWITCH: world.mjs › WORLD.voiceTurn (on since 2026-12-27). Off as well without ALL of the Worker secrets TURN_KEY_ID, TURN_KEY_API_TOKEN, CF_ANALYTICS_TOKEN
// (Account Analytics: Read) and CF_ACCOUNT_ID (no secret, but the usage question needs it).
//
//   client → { t: "vt", pid, sec }      (on the PARTY room's own socket: that is how the relay knows she is in a group with somebody)
//   client ← { t: "vt", ok: 1, ice: [{ urls, username, credential }], ttl } | { t: "vt", ok: 0, why: "off" | "alone" | "who" | "wait" | "day" | "full" | "down" | "blind" }
//   GET /voice/usage → { v, on, month, gb, dayGb, n, monthGb, capDayGb, real: null | { gb, dayGb, ageMin, fresh } }      (numbers only)
//
// IT MUST NEVER COST MONEY. The free allowance is 1,000 GB a month of what TURN sends to clients. Two brakes, and a credential needs BOTH:
//   1. OUR COUNT: every credential in full when it is made, as if she heard every friend in the room talk without a pause for its whole life, four times over
//      (a voice is ≈ 0.025 GB an hour with all its wrapping).
//   2. THE REAL NUMBER (a changed game could push other data through a credential, 50–100 Mbit/s, and Cloudflare can't cap one by size): Cloudflare's own
//      analytics for this month and today, asked at most every 30 minutes and only while somebody asks for a credential. No reading younger than 3 hours = no
//      credentials. Past a limit: every credential still alive is revoked, and nobody gets one.
// Kept: per day the counted GB + how many; per player per day a hash with a count, deleted the next day; the last reading; the user names of the credentials
// still alive (random, made by Cloudflare, not linked to a player), deleted when they run out. No names, no addresses, no groups.
export const CONFIG = {
  v: 1,
  ttlS: 1800,                    // how long a credential lives (half an hour at most, whatever is asked; the game renews it while the call is up)
  gbPerFriend: 0.05,             // counted per friend in the room per credential
  monthGb: 200, dayGb: 20,       // the ceilings, of what is counted and of what is real (free: 1,000 a month)
  readMs: 1800000, readOkMs: 10800000,      // the real number: asked at most this often · believed this long
  perPlayerDay: 12,              // credentials for one player a day (asking again while one still has life in it gives the same one, uncounted)
  gapMs: 10000,                  // one player asks at most this often
  timeoutMs: 5000,
};
export const API = "https://rtc.live.cloudflare.com/v1/turn/keys/", GRAPH = "https://api.cloudflare.com/client/v4/graphql";
const ASK = `query($a: String!, $from: Date!, $day: Date!) { viewer { accounts(filter: { accountTag: $a }) {
  month: callsTurnUsageAdaptiveGroups(limit: 1, filter: { date_geq: $from, date_leq: $day }) { sum { egressBytes } }
  day: callsTurnUsageAdaptiveGroups(limit: 1, filter: { date_geq: $day, date_leq: $day }) { sum { egressBytes } } } } }`;
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, KEY_RE = /^[A-Za-z0-9_-]{8,128}$/, ACC_RE = /^[a-f0-9]{32}$/;
export const PARTY_RE = /^LP3[A-Z]{4}(IL)?$/;
const URL_RE = /^turns?:[a-z0-9.-]{1,60}\.cloudflare\.com:\d{2,5}(\?transport=(udp|tcp))?$/;
const WANT = [/:3478\?transport=udp$/, /^turns:.*:443\?transport=tcp$/, /:80\?transport=tcp$/];      // (a browser that gets more than three or four takes seconds longer to start)

async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** The room's half, the same in both relays: is this somebody in a group with somebody? → { body } for the Board · { reply } straight away · null (dropped). */
export function ask(msg, { room, others, slot, on }, now) {
  if (!msg || !PARTY_RE.test(String(room || ""))) return null;
  if (slot.vt && now - slot.vt < 2000) return null;
  slot.vt = now;
  if (!on) return { reply: { t: "vt", ok: 0, why: "off" } };
  if (!(others >= 1)) return { reply: { t: "vt", ok: 0, why: "alone" } };
  if (!PID_RE.test(msg.pid) || !SEC_RE.test(msg.sec)) return { reply: { t: "vt", ok: 0, why: "who" } };
  return { body: { pid: msg.pid, sec: msg.sec, others: Math.min(7, Math.floor(others)) } };
}

/** How many OTHER people are in the room: a party joins as "Name|uid", so her own old connection (a reload, a network change) isn't company. */
export function othersIn(names, mine) {
  const uid = (n) => { const s = String(n || ""), i = s.lastIndexOf("|"); return i >= 0 ? s.slice(i + 1) : s; }, me = uid(mine), all = new Set();
  for (const n of names) if (uid(n) && uid(n) !== me) all.add(uid(n));
  return all.size;
}

/** What Cloudflare answered → what a browser gets: its TURN addresses only (STUN the game knows), or null. */
export function cleanIce(j) {
  const out = [];
  for (const s of j && Array.isArray(j.iceServers) ? j.iceServers.slice(0, 6) : []) {
    if (!s || typeof s.username !== "string" || typeof s.credential !== "string" || !s.username || !s.credential || s.username.length > 300 || s.credential.length > 300) continue;
    const all = (Array.isArray(s.urls) ? s.urls : [s.urls]).filter((u) => typeof u === "string" && URL_RE.test(u));
    let urls = WANT.map((re) => all.find((u) => re.test(u))).filter(Boolean);
    if (!urls.length) urls = all.slice(0, 3);
    if (urls.length) out.push({ urls, username: s.username, credential: s.credential });
  }
  return out.length ? out.slice(0, 1) : null;
}

/** Cloudflare's analytics answer → { mb, dmb } (rounded up), or null: anything but the shape we know is no reading. (Nothing used at all = empty lists = 0.) */
export function cleanUsage(j) {
  const acc = j && !(Array.isArray(j.errors) ? j.errors.length : j.errors) && j.data && j.data.viewer && j.data.viewer.accounts;
  if (!Array.isArray(acc) || acc.length !== 1 || !acc[0]) return null;
  const sum = (g) => { if (!Array.isArray(g)) return NaN; let n = 0; for (const x of g) { const b = x && x.sum && x.sum.egressBytes; if (typeof b !== "number" || !(b >= 0)) return NaN; n += b; } return Math.ceil(n / 1e6); };
  const mb = sum(acc[0].month), dmb = sum(acc[0].day);
  return Number.isSafeInteger(mb) && Number.isSafeInteger(dmb) ? { mb: Math.max(mb, dmb), dmb } : null;
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on(), keys() → { id, token, stats, account }, fetch, clock, config } */
export function createVoice(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), hits = new Map(), live = new Map();
  const ttlS = Math.max(60, Math.min(1800, cfg.ttlS));
  const http = opts.fetch || ((...a) => globalThis.fetch(...a));
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS voice_days (day TEXT PRIMARY KEY, mb INTEGER, n INTEGER)");
    q("CREATE TABLE IF NOT EXISTS voice_who (h TEXT PRIMARY KEY, day TEXT, n INTEGER)");
    q("CREATE TABLE IF NOT EXISTS voice_real (k INTEGER PRIMARY KEY, tried INTEGER, at INTEGER, mb INTEGER, dmb INTEGER)");
    q("CREATE TABLE IF NOT EXISTS voice_live (user TEXT PRIMARY KEY, until INTEGER)");
    ready = true;
  }
  const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
  const keys = () => { const k = (opts.keys && opts.keys()) || {}; return KEY_RE.test(String(k.id || "")) && typeof k.token === "string" && k.token.length >= 16 && typeof k.stats === "string" && k.stats.length >= 16 && ACC_RE.test(String(k.account || "")) ? k : null; };
  const isOn = () => !!(opts.on ? opts.on() : true) && !!keys();
  const sum = (like) => { const r = q("SELECT COALESCE(SUM(mb), 0) AS mb, COALESCE(SUM(n), 0) AS n FROM voice_days WHERE day LIKE ?", like)[0]; return { mb: Number(r.mb), n: Number(r.n) }; };

  // ── the real number ──
  const reading = () => { const r = q("SELECT tried, at, mb, dmb FROM voice_real WHERE k = 1")[0]; return r ? { tried: Number(r.tried), at: Number(r.at), mb: Number(r.mb), dmb: Number(r.dmb) } : null; };
  const fresh = (r, now) => !!r && r.at > 0 && now - r.at < cfg.readOkMs && now >= r.at;
  const over = (r) => r.mb >= cfg.monthGb * 1000 || r.dmb >= cfg.dayGb * 1000;
  let asking = null;
  /** The last reading, a new one first when it is time for that (whoever comes meanwhile waits for the same answer). */
  async function look(now) {
    const r = reading();
    if (asking) await asking;
    else if (!r || now - r.tried >= cfg.readMs || now < r.tried) {
      q("INSERT INTO voice_real (k, tried, at, mb, dmb) VALUES (1, ?, 0, 0, 0) ON CONFLICT (k) DO UPDATE SET tried = excluded.tried", now);
      asking = (async () => {
        const k = keys(), day = dayOf(now);
        try {
          const a = await http(GRAPH, { method: "POST", headers: { Authorization: "Bearer " + k.stats, "Content-Type": "application/json" }, body: JSON.stringify({ query: ASK, variables: { a: k.account, from: day.slice(0, 8) + "01", day } }), signal: AbortSignal.timeout(cfg.timeoutMs) });
          const u = a.ok ? cleanUsage(await a.json()) : null;
          if (u) q("UPDATE voice_real SET at = ?, mb = ?, dmb = ? WHERE k = 1", now, u.mb, u.dmb);
        } catch (e) { /* no reading: the old one counts until it is too old. Never logged: the request has the token in it */ }
      })();
      try { await asking; } finally { asking = null; }
    }
    return reading();
  }
  /** Every credential still alive stops working now. One that couldn't be revoked stays on the list for the next time somebody asks. */
  let revoking = null;
  function revokeAll(now) {
    live.clear();
    return revoking || (revoking = (async () => {
      q("DELETE FROM voice_live WHERE until <= ?", now);
      const k = keys();
      for (const { user } of q("SELECT user FROM voice_live LIMIT 40")) {
        try { const r = await http(API + encodeURIComponent(k.id) + "/credentials/" + encodeURIComponent(user) + "/revoke", { method: "POST", headers: { Authorization: "Bearer " + k.token }, signal: AbortSignal.timeout(cfg.timeoutMs) });
          if (r.ok || r.status === 404) q("DELETE FROM voice_live WHERE user = ?", user); } catch (e) { /* the next time */ }
      }
    })().finally(() => { revoking = null; }));
  }

  function usage() {
    schema();
    const r = reading(), t = clock(), real = r && r.at ? { gb: r.mb / 1000, dayGb: r.dmb / 1000, ageMin: Math.max(0, Math.round((t - r.at) / 60000)), fresh: fresh(r, t) ? 1 : 0 } : null;
    const day = dayOf(clock()), m = sum(day.slice(0, 7) + "%"), d = sum(day);
    return { v: cfg.v, on: isOn() ? 1 : 0, month: day.slice(0, 7), gb: m.mb / 1000, monthGb: cfg.monthGb, dayGb: d.mb / 1000, capDayGb: cfg.dayGb, n: m.n, real };
  }

  /** The Board's half: { pid, sec, others } → the message for her socket. */
  async function credential(body) {
    const no = (why) => ({ t: "vt", ok: 0, why }), now = clock();
    if (!isOn()) return no("off");
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return no("who");
    const others = Math.min(7, Math.floor(Number(body.others)));
    if (!(others >= 1)) return no("alone");
    const h = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!h || h !== await sha(body.sec) || (opts.nameOf && !opts.nameOf(body.pid))) return no("who");
    schema();
    const real = await look(now);
    if (!isOn()) return no("off");
    if (!fresh(real, now)) return no("blind");                 // (nobody knows what it costs right now: nobody gets one)
    if (over(real)) { await revokeAll(now); return no("full"); }
    for (const [p, c] of live) if (c.until <= now) live.delete(p);
    const had = live.get(body.pid);
    if (had && had.until - now > ttlS * 250 && had.others >= others) return { t: "vt", ok: 1, ice: had.ice, ttl: Math.floor((had.until - now) / 1000) };      // (a reload, a second friend she can't reach: the same one)
    if (now - (hits.get(body.pid) || -1e15) < cfg.gapMs) return no("wait");
    hits.set(body.pid, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    // counted BEFORE it is made, in one go (nothing waits between the look and the write: two at once can't both take the last one)
    const day = dayOf(now), who = (await sha("voice:" + day + ":" + body.pid)).slice(0, 24), mb = Math.ceil(cfg.gbPerFriend * 1000 * others);
    q("DELETE FROM voice_who WHERE day <> ?", day);
    const mine = q("SELECT n FROM voice_who WHERE h = ?", who)[0];
    if (mine && Number(mine.n) >= cfg.perPlayerDay) return no("day");
    if (sum(day.slice(0, 7) + "%").mb + mb > cfg.monthGb * 1000 || sum(day).mb + mb > cfg.dayGb * 1000) return no("full");
    q("INSERT INTO voice_days (day, mb, n) VALUES (?, ?, 1) ON CONFLICT (day) DO UPDATE SET mb = mb + excluded.mb, n = n + 1", day, mb);
    q("INSERT INTO voice_who (h, day, n) VALUES (?, ?, 1) ON CONFLICT (h) DO UPDATE SET n = n + 1", who, day);
    const back = () => q("UPDATE voice_days SET mb = mb - ?, n = n - 1 WHERE day = ?", mb, day);
    const k = keys();
    let r = null;
    try {
      r = await http(API + encodeURIComponent(k.id) + "/credentials/generate-ice-servers", { method: "POST", headers: { Authorization: "Bearer " + k.token, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: ttlS }), signal: AbortSignal.timeout(cfg.timeoutMs) });
    } catch (e) { return no("down"); }                         // (no answer: one may have been made, so it stays counted. Never logged: the request has the key in it)
    if (!r.ok) { back(); return no("down"); }
    const ice = cleanIce(await r.json().catch(() => null));
    if (!ice) return no("down");
    q("DELETE FROM voice_live WHERE until <= ?", now);
    q("INSERT OR REPLACE INTO voice_live (user, until) VALUES (?, ?)", ice[0].username, now + ttlS * 1000);
    live.set(body.pid, { ice, until: now + ttlS * 1000, others });
    return { t: "vt", ok: 1, ice, ttl: ttlS };
  }
  /** An account was deleted: nothing here names her; what is in memory goes. */
  function releaseAll(pid) { live.delete(pid); hits.delete(pid); }
  return { credential, usage, releaseAll, cfg };
}
