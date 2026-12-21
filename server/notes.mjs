// Shared Road — 🕊️ A NOTE IN THE WALL (roadmap 83, ci/kotel; the owner 2026-12-21: "maybe players could write notes on
// a paper and put it in the wall. And then I'd even have you save all notes somewhere in a database for us to look at to
// see what people write … You could just put it in the privacy policy." — his own word for keeping free text, beyond
// golden rule 3 › STANDING APPROVAL's "id + username + numbers"; privacy.html says it plainly).
//
// ADDITIVE like /plaques/*: new HTTP routes under /notes/* on the existing global Board object + ONE small table. An old
// client never calls it; the game only SENDS when GET /world/config says `notes: 1` (a new client against an old relay
// sends nothing). KILL SWITCH: world.mjs › WORLD.notes (0 → every /notes/* route answers { ok: false, why: "off" }).
//
// What a row keeps — nothing else:  id (random, never returned) · owner (her random player id, kept ONLY so deleting her
// account deletes her notes — never returned by any read) · text (≤ 200 characters after tidying: plain text, control
// characters stripped) · at (when). No username, no place, no device, no IP (the per-IP gap lives in memory for seconds).
//
//   POST /notes/put   { pid, sec, text }  → { ok: true } | { ok: false, why: "text" | "rate" | "off" }   (the player auth)
//   GET  /notes/read  the OWNER'S READING PAGE — only with the key: the header `X-Notes-Key`, or a form post (field
//                     `key`) from the small form a keyless GET shows. Newest first, `per` a page, TEXT + DATE only.
//                     `format=json` (query or form field) → { notes: [{ text, at }], more, page }. When the Worker has no
//                     secret NOTES_KEY the route is a plain 404 (closed by default). A wrong key → 403, nothing else.
//   There is NO public read: a note is never shown to another player.
//
// Protections (abuse / flooding only — not gameplay caps; the game shows no counter, the stand just has no paper for a
// moment): one note per `gapMs` per player (1 min) and `perDay` (30) in any 24 h; `ipGapMs` per IP. SIZE GUARD for the
// Free plan's storage: when the table passes `maxNotes` (50,000 notes ≈ 15 MB at the 200-character worst case), the
// oldest notes of the heaviest writer are trimmed first, again and again, until it is back to `trimTo` (45,000).

export const CONFIG = {
  v: 1,
  max: 200,                     // characters a note keeps (after tidying)
  gapMs: 60 * 1000,             // one note a minute per player
  perDay: 30,                   // …and at most this many in any 24 h
  ipGapMs: 2000,                // one put per IP every 2 s (memory only)
  maxNotes: 50000,              // the size guard: past this…
  trimTo: 45000,                // …the heaviest writers' oldest notes go until this many are left
  per: 50,                      // notes on a reading page
};
const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const DAY = 86400000;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
/** The text as it is kept: newlines/tabs → a space, every other control / format-override character dropped, spaces
 *  squeezed, trimmed, ≤ max characters (whole characters — Hebrew, emoji and all). "" = nothing to keep. */
export function tidy(s, max = CONFIG.max) {
  if (typeof s !== "string") return "";
  const t = s.replace(/[\r\n\t\v\f\u2028\u2029]+/g, " ")
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "")
    .replace(/ {2,}/g, " ").trim();
  return Array.from(t).slice(0, max).join("").trim();
}
/** Constant-time string compare (the key). */
function same(a, b) {
  const x = new TextEncoder().encode(String(a)), y = new TextEncoder().encode(String(b));
  let d = x.length ^ y.length;
  for (let i = 0, n = Math.max(x.length, y.length); i < n; i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0 && x.length > 0;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rid = () => { const b = new Uint8Array(12); globalThis.crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); };
const HTML_HEAD = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer", "x-frame-options": "DENY" };

/** q(sql, ...args) → rows. opts: { sechOf(pid), on() → bool (the kill switch), key() → the NOTES_KEY secret | "" , clock, config } */
export function createNotes(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map();
  let ready = false, count = -1;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, owner TEXT, text TEXT, at INTEGER)");
    q("CREATE INDEX IF NOT EXISTS notes_owner ON notes (owner, at)");
    q("CREATE INDEX IF NOT EXISTS notes_at ON notes (at)");
    ready = true;
  }
  const total = () => { if (count < 0) count = Number((q("SELECT COUNT(*) AS n FROM notes")[0] || {}).n) || 0; return count; };
  function gap(key, ms, now) {
    const last = hits.get(key) || 0;
    if (now - last < ms) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 120000) hits.delete(k);
    return true;
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    return body.pid;
  }
  /** The size guard: the heaviest writer's oldest notes first, until trimTo are left. → how many went. */
  function guard() {
    if (total() <= cfg.maxNotes) return 0;
    let gone = 0;
    for (let k = 0; k < 1000 && total() > cfg.trimTo; k++) {
      const top = q("SELECT owner, COUNT(*) AS n FROM notes GROUP BY owner ORDER BY n DESC LIMIT 2");
      if (!top.length) break;
      const next = top[1] ? Number(top[1].n) : 0, n = Number(top[0].n);
      const cut = Math.max(1, Math.min(total() - cfg.trimTo, n - next || 1, n));
      q("DELETE FROM notes WHERE id IN (SELECT id FROM notes WHERE owner = ? ORDER BY at ASC LIMIT ?)", top[0].owner, cut);
      count = -1; gone += cut;
    }
    return gone;
  }
  const off = { status: 503, body: { ok: false, why: "off" } };
  const nf = { status: 404, body: { error: "not found" } };

  function page(list, more, pg, key) {
    const rows = list.map((n) => `<li><time>${esc(new Date(n.at).toISOString().slice(0, 16).replace("T", " "))} UTC</time><p dir="auto">${esc(n.text)}</p></li>`).join("");
    const nav = (p, label) => `<form method="post" action="/notes/read"><input type="hidden" name="key" value="${esc(key)}"><input type="hidden" name="page" value="${p}"><button>${label}</button></form>`;
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Notes in the Wall</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px;background:#FAF7F0;color:#2B2620}h1{font-size:20px}ol{list-style:none;padding:0}li{background:#fff;border:1px solid #E6DFD0;border-radius:10px;padding:10px 14px;margin:0 0 10px}time{font-size:12px;opacity:.6}p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}nav{display:flex;gap:8px}button{font:inherit;padding:6px 14px}</style></head>
<body><h1>Notes in the Wall</h1><p style="opacity:.7">${total()} kept · newest first · page ${pg + 1}. The words and the date only.</p><ol>${rows || "<li><p>No notes yet.</p></li>"}</ol>
<nav>${pg > 0 ? nav(pg - 1, "← Newer") : ""}${more ? nav(pg + 1, "Older →") : ""}</nav></body></html>`;
  }
  const askKey = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Notes in the Wall</title></head>
<body style="font:16px system-ui,sans-serif;max-width:420px;margin:40px auto;padding:16px"><form method="post" action="/notes/read"><label>Key<br><input type="password" name="key" autocomplete="current-password" style="width:100%;font:inherit;padding:6px"></label><p><button>Read</button></p></form></body></html>`;

  /** form: the parsed form fields of a POST (the reading page), headers: { "x-notes-key" } */
  async function handle(path, method, body, ip, query = {}, headers = {}, form = null) {
    schema();
    const now = clock();
    const on = opts.on ? !!opts.on() : true;
    if (path === "/notes/put") {
      if (!on) return off;
      if (method !== "POST") return nf;
      const pid = await auth(body);
      if (!pid) return { status: 403, body: { error: "who are you" } };
      const text = tidy(body.text, cfg.max);
      if (!text) return { status: 200, body: { ok: false, why: "text" } };
      const day = Number((q("SELECT COUNT(*) AS n FROM notes WHERE owner = ? AND at > ?", pid, now - DAY)[0] || {}).n) || 0;
      if (day >= cfg.perDay || !gap("i:" + ip, cfg.ipGapMs, now) || !gap("p:" + pid, cfg.gapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
      q("INSERT INTO notes (id, owner, text, at) VALUES (?, ?, ?, ?)", rid(), pid, text, now);
      if (count >= 0) count++;
      guard();
      return { status: 200, body: { ok: true } };
    }
    if (path === "/notes/read") {
      const secret = String((opts.key && opts.key()) || "");
      if (!secret) return nf;                                        // (closed by default: no secret on the Worker)
      if (!on) return off;
      if (method !== "GET" && method !== "POST") return nf;
      const given = String((headers && headers["x-notes-key"]) || (form && form.key) || "");
      const json = String((form && form.format) || query.format || "") === "json";
      if (!given) return json ? { status: 401, body: { error: "key" } } : { status: 401, html: askKey };
      if (!same(given, secret)) return { status: 403, body: { error: "no" } };
      const pg = Math.max(0, Math.min(10000, Math.floor(Number((form && form.page) || query.page) || 0)));
      const rows = q("SELECT text, at FROM notes ORDER BY at DESC, rowid DESC LIMIT ? OFFSET ?", cfg.per + 1, pg * cfg.per);
      const more = rows.length > cfg.per, list = rows.slice(0, cfg.per).map((r) => ({ text: String(r.text), at: Number(r.at) }));
      if (json) return { status: 200, body: { notes: list, more: more ? 1 : 0, page: pg }, headers: { "cache-control": "no-store" } };
      return { status: 200, html: page(list, more, pg, form && form.key ? given : "") };
    }
    if (path === "/notes/config") return on ? { status: 200, body: { v: cfg.v, max: cfg.max } } : { status: 200, body: { v: cfg.v, off: 1 } };
    return nf;
  }
  /** An account was deleted: her notes go with it. → how many. */
  function releaseAll(pid) { schema(); const n = Number((q("SELECT COUNT(*) AS n FROM notes WHERE owner = ?", pid)[0] || {}).n) || 0; q("DELETE FROM notes WHERE owner = ?", pid); count = -1; return n; }
  return { handle, releaseAll, guard, cfg, HTML_HEAD };
}
export { HTML_HEAD };
