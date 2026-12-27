// Shared Road — 🎙️ VOICE CHAT IN A GROUP: the helper server's short-lived credentials (ci/voice; owner 2026-12-27: "go with voice chat").
// The relay never carries, hears or keeps a word: friends' browsers talk straight to each other. Some home networks block that; then the two go through
// Cloudflare Realtime's TURN server (it passes on scrambled audio), and for that a browser needs a credential made with OUR key. That is all this file does.
// ADDITIVE: one new websocket message in a party's room + one internal call Room → Board + two small tables of numbers. Old clients never send it.
// KILL SWITCH: world.mjs › WORLD.voiceTurn (0 as shipped). Without the two Worker secrets TURN_KEY_ID + TURN_KEY_API_TOKEN it is off anyway.
//
//   client → { t: "vt", pid, sec }      (on the PARTY room's own socket: that is how the relay knows she is in a group with somebody)
//   client ← { t: "vt", ok: 1, ice: [{ urls, username, credential }], ttl } | { t: "vt", ok: 0, why: "off" | "alone" | "who" | "wait" | "day" | "full" | "down" }
//   GET /voice/usage → { v, on, month, gb, monthGb, dayGb, capDayGb, n }      (numbers only)
//
// IT MUST NEVER COST MONEY. The free allowance is 1,000 GB a month of what TURN sends to clients. Every credential is COUNTED IN FULL when it is made, as if
// she heard every friend in the room talk without a pause for its whole hour, four times over (CONFIG.gbPerFriend: a voice is ≈ 0.025 GB an hour with all
// its wrapping), and past CONFIG.monthGb / dayGb nobody gets one. What counting can NOT do: a changed game could push other data through a credential it was
// given (Cloudflare lets one allocation carry 50–100 Mbit/s and has no way to limit a credential to a size). The limits per player, per day and the lifetime
// keep that small; server/README.md › Voice says how to see the real number and what to do about it.
// Kept: per day the counted GB + how many; per player per day a hash with a count, deleted the next day. No names, no addresses, no groups.
export const CONFIG = {
  v: 1,
  ttlS: 3600,                    // how long a credential lives (an hour at most, whatever is asked)
  gbPerFriend: 0.1,              // counted per friend in the room per credential
  monthGb: 200, dayGb: 20,       // the ceilings of what is counted (free: 1,000 a month)
  perPlayerDay: 6,               // credentials for one player a day (asking again while one still has life in it gives the same one, uncounted)
  gapMs: 10000,                  // one player asks at most this often
  timeoutMs: 6000,
};
export const API = "https://rtc.live.cloudflare.com/v1/turn/keys/";
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, KEY_RE = /^[A-Za-z0-9_-]{8,128}$/;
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

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on(), keys() → { id, token }, fetch, clock, config } */
export function createVoice(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), hits = new Map(), live = new Map();
  const ttlS = Math.max(60, Math.min(3600, cfg.ttlS));
  const http = opts.fetch || ((...a) => globalThis.fetch(...a));
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS voice_days (day TEXT PRIMARY KEY, mb INTEGER, n INTEGER)");
    q("CREATE TABLE IF NOT EXISTS voice_who (h TEXT PRIMARY KEY, day TEXT, n INTEGER)");
    ready = true;
  }
  const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
  const keys = () => { const k = (opts.keys && opts.keys()) || {}; return KEY_RE.test(String(k.id || "")) && typeof k.token === "string" && k.token.length >= 16 ? k : null; };
  const isOn = () => !!(opts.on ? opts.on() : true) && !!keys();
  const sum = (like) => { const r = q("SELECT COALESCE(SUM(mb), 0) AS mb, COALESCE(SUM(n), 0) AS n FROM voice_days WHERE day LIKE ?", like)[0]; return { mb: Number(r.mb), n: Number(r.n) }; };

  function usage() {
    schema();
    const day = dayOf(clock()), m = sum(day.slice(0, 7) + "%"), d = sum(day);
    return { v: cfg.v, on: isOn() ? 1 : 0, month: day.slice(0, 7), gb: m.mb / 1000, monthGb: cfg.monthGb, dayGb: d.mb / 1000, capDayGb: cfg.dayGb, n: m.n };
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
    for (const [p, c] of live) if (c.until <= now) live.delete(p);
    const had = live.get(body.pid);
    if (had && had.until - now > ttlS * 250 && had.others >= others) return { t: "vt", ok: 1, ice: had.ice, ttl: Math.floor((had.until - now) / 1000) };      // (a reload, a second friend she can't reach: the same one)
    if (now - (hits.get(body.pid) || -1e15) < cfg.gapMs) return no("wait");
    hits.set(body.pid, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    schema();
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
    live.set(body.pid, { ice, until: now + ttlS * 1000, others });
    return { t: "vt", ok: 1, ice, ttl: ttlS };
  }
  /** An account was deleted: nothing here names her; what is in memory goes. */
  function releaseAll(pid) { live.delete(pid); hits.delete(pid); }
  return { credential, usage, releaseAll, cfg };
}
