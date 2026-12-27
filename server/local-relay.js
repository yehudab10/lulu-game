// Shared Road — local dev relay for Lulu's Road Trip.
//
// Implements the SAME protocol as the Cloudflare Worker (mp-worker.js) so the
// client can point MP_URL at  ws://127.0.0.1:9977  during development.
//
//   Run:  cd server && npm install && node local-relay.js
//
// Connect at  ws://127.0.0.1:9977/room/<ID>
//
// Prefers the `ws` npm package. If `ws` is not installed (e.g. npm was
// unavailable), it transparently falls back to a tiny zero-dependency RFC6455
// implementation in ./ws-fallback.js so the relay still runs.

const http = require("http");

const PORT = process.env.PORT ? Number(process.env.PORT) : 9977;
const HOST = "127.0.0.1";

const MAX_MEMBERS = 24;
const MAX_FRAME_BYTES = 2 * 1024;
const STATE_RATE_LIMIT = 8; // per second per client
const CLOSE_ROOM_FULL = 4001;

// --- Async board (phase 2) — in-memory mirror of the DO logic ---------------
const CURATED_NAMES = [
  "Cholent Boy", "Rugelach Queen", "Bubby's Favorite", "Kugel Kid",
  "Shabbos Racer", "Babka Baron", "Gefilte Ghost", "Mitzvah Machine",
  "Sheitel Slayer", "Dreidel Daredevil", "Latke Legend", "Schmaltz Speedster",
];
const CURATED_SET = new Set(CURATED_NAMES);
const WANTED_KEEP = 30;
const WANTED_GET = 12;
const SCORES_GET = 8;
const MAX_CHARGES = 3;
const MAX_CHARGE_LEN = 32;
const SCORE_MAX = 2e6;
const WANTED_MIN_GAP_MS = 20 * 1000;
const SCORE_MIN_GAP_MS = 10 * 1000;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

// In-memory board storage (survives only for the life of the process — fine
// for local dev / tests).
const board = {
  wanted: [], // { ts, name, charges: [] } newest last
  scores: new Map(), // day -> Map(name -> best score)
  ipHits: new Map(), // ip -> { wanted, score } last-post ms
};

function utcDay(now) {
  return new Date(now == null ? Date.now() : now).toISOString().slice(0, 10);
}
function validName(name) {
  return typeof name === "string" && CURATED_SET.has(name);
}
function sanitizeCharges(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const c of raw) {
    if (out.length >= MAX_CHARGES) break;
    if (typeof c !== "string") continue;
    const clean = c
      .toUpperCase()
      .replace(/[^A-Z0-9()&' ]/g, "")
      .slice(0, MAX_CHARGE_LEN)
      .trim();
    if (clean) out.push(clean);
  }
  return out;
}
function clampScore(v) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 0) return 0;
  return n > SCORE_MAX ? SCORE_MAX : n;
}
function boardRateOk(ip, kind, gapMs, now) {
  const rec = board.ipHits.get(ip) || {};
  const last = rec[kind] || 0;
  if (now - last < gapMs) return false;
  rec[kind] = now;
  board.ipHits.set(ip, rec);
  return true;
}
function boardClientIp(req) {
  return (
    req.headers["cf-connecting-ip"] ||
    (req.socket && req.socket.remoteAddress) ||
    "0.0.0.0"
  );
}
function sendBoard(res, status, obj) {
  const headers = { ...CORS_HEADERS };
  if (status === 204 || obj == null) {
    res.writeHead(status, headers);
    res.end();
    return;
  }
  headers["content-type"] = "application/json";
  res.writeHead(status, headers);
  res.end(JSON.stringify(obj));
}

// Handle a /board/* HTTP request. Returns true if consumed.
function handleBoard(req, res, pathname) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return true;
  }
  if (pathname === "/board/wanted" && req.method === "GET") {
    const list = board.wanted
      .slice()
      .reverse()
      .slice(0, WANTED_GET)
      .map((w) => ({ name: w.name, charges: w.charges.slice(), ts: w.ts }));
    sendBoard(res, 200, { list });
    return true;
  }
  if (pathname === "/board/scores" && req.method === "GET") {
    const day = utcDay();
    const dayMap = board.scores.get(day) || new Map();
    const list = [...dayMap.entries()]
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, SCORES_GET);
    sendBoard(res, 200, { day, list });
    return true;
  }
  if (
    (pathname === "/board/wanted" || pathname === "/board/score") &&
    req.method === "POST"
  ) {
    readHttpBody(req, (body) => {
      const now = Date.now();
      const ip = boardClientIp(req);
      if (!body || !validName(body.name)) {
        sendBoard(res, 400, { error: "bad request" });
        return;
      }
      if (pathname === "/board/wanted") {
        if (!boardRateOk(ip, "wanted", WANTED_MIN_GAP_MS, now)) {
          sendBoard(res, 429, { error: "rate limited" });
          return;
        }
        board.wanted.push({
          ts: now,
          name: body.name,
          charges: sanitizeCharges(body.charges),
        });
        if (board.wanted.length > WANTED_KEEP) {
          board.wanted = board.wanted.slice(board.wanted.length - WANTED_KEEP);
        }
        sendBoard(res, 204, null);
      } else {
        if (!boardRateOk(ip, "score", SCORE_MIN_GAP_MS, now)) {
          sendBoard(res, 429, { error: "rate limited" });
          return;
        }
        const day = utcDay(now);
        let dayMap = board.scores.get(day);
        if (!dayMap) {
          dayMap = new Map();
          board.scores.set(day, dayMap);
        }
        const score = clampScore(body.score);
        const prev = dayMap.get(body.name);
        if (prev == null || score > prev) dayMap.set(body.name, score);
        sendBoard(res, 204, null);
      }
    });
    return true;
  }
  return false;
}

// Collect a size-capped JSON body, then invoke cb(objOrNull).
function readHttpBody(req, cb) {
  const chunks = [];
  let total = 0;
  let done = false;
  const finish = (obj) => {
    if (done) return;
    done = true;
    cb(obj);
  };
  req.on("data", (c) => {
    total += c.length;
    if (total > MAX_FRAME_BYTES) {
      finish(null);
      req.destroy();
      return;
    }
    chunks.push(c);
  });
  req.on("end", () => {
    try {
      const obj = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      finish(obj && typeof obj === "object" ? obj : null);
    } catch (_) {
      finish(null);
    }
  });
  req.on("error", () => finish(null));
}

// Load a WebSocketServer implementation: real `ws`, else the fallback.
// Set WS_IMPL=fallback to force the zero-dependency implementation.
let WebSocketServer;
let usingFallback = false;
if (process.env.WS_IMPL === "fallback") {
  ({ WebSocketServer } = require("./ws-fallback.js"));
  usingFallback = true;
} else {
  try {
    ({ WebSocketServer } = require("ws"));
  } catch (_) {
    ({ WebSocketServer } = require("./ws-fallback.js"));
    usingFallback = true;
  }
}

// --- helpers ---------------------------------------------------------------

function sanitizeRoom(raw) {
  return String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 12);
}

const ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
function randomId() {
  let s = "";
  for (let i = 0; i < 2; i++) s += ID_ALPHABET[(Math.random() * ID_ALPHABET.length) | 0];
  return s;
}

// --- room registry ---------------------------------------------------------

/** roomName -> Set<clientWs> */
const rooms = new Map();

function roomMembers(room) {
  let set = rooms.get(room);
  if (!set) {
    set = new Set();
    rooms.set(room, set);
  }
  return set;
}

function usedIds(set) {
  const ids = new Set();
  for (const ws of set) if (ws._meta && ws._meta.id) ids.add(ws._meta.id);
  return ids;
}

function freshId(set) {
  const used = usedIds(set);
  let id = randomId();
  let guard = 0;
  while (used.has(id) && guard++ < 500) id = randomId();
  while (used.has(id)) id += ID_ALPHABET[(Math.random() * ID_ALPHABET.length) | 0];
  return id;
}

function sendJson(ws, obj) {
  try {
    ws.send(JSON.stringify(obj));
  } catch (_) {}
}

function broadcast(set, exceptWs, obj) {
  const payload = JSON.stringify(obj);
  for (const ws of set) {
    if (ws === exceptWs) continue;
    if (!ws._meta || !ws._meta.id) continue; // only joined members
    try {
      ws.send(payload);
    } catch (_) {}
  }
}

function allowState(ws) {
  const now = Date.now();
  let w = ws._rate;
  if (!w || now - w.start >= 1000) {
    w = { start: now, count: 0 };
    ws._rate = w;
  }
  if (w.count >= STATE_RATE_LIMIT) return false;
  w.count++;
  return true;
}

// --- 🏘️ the world-wide property registry (homes.mjs — the SAME code the worker runs) --------------------------
// A dev / test relay only: POST /homes/_clock {offset} moves THIS process's clock (the 14-day rule in a test); the
// production worker has no such endpoint.
let homesP = null, acctP = null, homesStore = null;
const homesClock = { offset: 0 };
function homesReg() {
  if (!homesP) homesP = acctReg().then((A) => import("./homes.mjs").then((m) => {
    homesStore = m.memoryStore();
    return m.createHomes(homesStore, { clock: () => Date.now() + homesClock.offset, config: { claimGapMs: 300, sweepGapMs: 0 },
      acctSech: (pid) => (A ? A.sechOf(pid) : null), nameOf: (pid) => (A ? A.nameOf(pid) : null) });
  }));
  return homesP;
}
// --- 🪪 accounts (accounts.mjs — the SAME code the worker runs, on node:sqlite; null when this Node has none) ------
// Dev / test only: POST /acct/_clock {offset} moves the same clock as /homes/_clock; ACCT_FAST=1 (the 3D tests) makes
// the per-account write gap small so a test can click quickly. The production worker has neither.
function acctReg() {
  if (!acctP) acctP = import("./accounts.mjs").then(async (m) => {
    const q = await m.nodeSql(process.env.ACCT_DB || ":memory:");
    if (!q) return null;
    const fast = process.env.ACCT_FAST === "1";
    return m.createAccounts(q, { clock: () => Date.now() + homesClock.offset,
      config: fast ? { writeGapMs: 30, checkGapMs: 0 } : {},
      homeSech: (pid) => { const r = homesStore && homesStore.byOwner(pid)[0]; return r ? r.sech : null; },
      extra: (pid) => { const o = appsNow ? appsNow.extra(pid) : null; if (o && o.r && moonNow) o.q += moonNow.jars.waiting(); return o; }, badgeOf: (pid) => (appsNow ? appsNow.badgeOf(pid) : ""),
      onDelete: (pid) => { if (appsAiNow) appsAiNow.releaseAll(pid); if (appsNow) appsNow.releaseAll(pid); if (wearNow) wearNow.releaseAll(pid); if (shopsNow) shopsNow.releaseAll(pid); if (petNamesNow) petNamesNow.releaseAll(pid); if (civicNow) civicNow.releaseAll(pid); if (ideasNow) ideasNow.releaseAll(pid); if (farmPensNow) farmPensNow.releaseAll(pid); if (moonNow) moonNow.releaseAll(pid); if (stocksNow) stocksNow.releaseAll(pid); if (notesNow) notesNow.releaseAll(pid); },
      onReport: (dst, src, now) => { if (petNamesNow) petNamesNow.reported(dst, src, now); } });
  });
  return acctP;
}
// --- 👜 limited luxury pieces (wear.mjs — the SAME code the worker runs, on node:sqlite) ---------------------------
// Dev / test only: POST /wear/_clock {offset} moves the same clock (a hold running out in a test); WEAR_LIMITED='{"jfk_bag":2}'
// shrinks the totals (selling out in a test). The production worker has neither.
let wearP = null, wearNow = null;
function wearReg() {
  if (!wearP) wearP = acctReg().then((A) => Promise.all([import("./wear.mjs"), import("./accounts.mjs")]).then(async ([w, a]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    let lim = null;
    try { lim = process.env.WEAR_LIMITED ? Object.assign({}, w.LIMITED, JSON.parse(process.env.WEAR_LIMITED)) : null; } catch (e) { lim = null; }
    wearNow = w.createWear(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      config: process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0 } : {}, limited: lim });
    return wearNow;
  }));
  return wearP;
}
function handleWear(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const run = (body) => {
    if (pathname === "/wear/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    wearReg().then((W) => (W ? W.handle(pathname, req.method, body, boardClientIp(req)) : { status: 404, body: { error: "no wear here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 4 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🏪 player-owned shops (shops.mjs — the SAME code the worker runs, on node:sqlite; ci/playershops) -----------------
// Dev / test only: POST /shops/_clock {offset} moves the same clock (a new day; an owner going idle); POST /shops/_made
// {pid, ago} back-dates an account (a buyer needs one ≥ minDays old); SHOPS_OFF=1 starts with the kill switch off;
// SHOPS_CFG='{"ownerDayProfit":10}' shrinks the caps (reaching them in a test). The production worker has none of these.
let shopsP = null, shopsNow = null, stocksNow = null;
function shopsReg() {
  if (!shopsP) shopsP = acctReg().then((A) => Promise.all([import("./shops.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    const made = new Map();
    shopsNow = m.createShops(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      madeOf: (pid) => (made.has(pid) ? made.get(pid) : A.madeOf(pid)), on: () => process.env.SHOPS_OFF !== "1" && !!w.WORLD.shops,
      onSale: (...a) => (shopsNow && shopsNow.onSaleHook ? shopsNow.onSaleHook(...a) : 0),
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0, sweepGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.SHOPS_CFG || "{}"); } catch (e) { return {}; } })()) });
    shopsNow.backdate = (pid, ago) => made.set(pid, Date.now() + homesClock.offset - ago);
    // 📈🔔 the market (stocks.mjs, ci/stocks + ci/ipo) on the SAME tables, so a real sale feeds its books (as in the worker).
    // Dev / test only: STOCKS=1 switches it on (else world.mjs › WORLD.stocks — 0 answers { off: 1 } like production today);
    // POST /stocks/_since {ref, ago} back-dates a shop's opening (the audit needs four weeks of books).
    const sm = await import("./stocks.mjs");
    stocksNow = sm.createStocks(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      on: () => (process.env.STOCKS != null ? process.env.STOCKS === "1" : !!w.WORLD.stocks),
      businessOf: (kind, ref) => (kind === "shop" ? q("SELECT owner, thumbs, seized, since, name FROM shops WHERE id = ?", ref)[0] || null : null), ...sm.stockShopLinks(q),
      config: process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0, boardCacheMs: 0 } : {} });
    stocksNow.since = (ref, ago) => q("UPDATE shops SET since = ? WHERE id = ?", Date.now() + homesClock.offset - ago, String(ref));
    shopsNow.onSaleHook = (...a) => (stocksNow.handle && (process.env.STOCKS != null ? process.env.STOCKS === "1" : !!w.WORLD.stocks) ? stocksNow.onSale(...a) : 0);
    return shopsNow;
  }));
  return shopsP;
}
function handleShops(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    if (pathname === "/shops/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    if (pathname === "/shops/_made" && req.method === "POST") { shopsReg().then((S) => { if (S) S.backdate(String(body && body.pid), Number(body && body.ago) || 0); done(200, { ok: true }); }); return; }
    if (pathname === "/stocks/_since" && req.method === "POST") { shopsReg().then(() => { if (stocksNow) stocksNow.since(body && body.ref, Number(body && body.ago) || 0); done(200, { ok: true }); }); return; }
    shopsReg().then((S) => (!S ? { status: 404, body: { error: "no shops here" } } : pathname.startsWith("/stocks/") ? stocksNow.handle(pathname, req.method, body, boardClientIp(req), qs) : S.handle(pathname, req.method, body, boardClientIp(req), qs)))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 8 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🕊️ a note in the Wall (notes.mjs — the SAME code the worker runs, on node:sqlite; ci/kotel) ----------------------
// Dev / test only: NOTES_KEY=<a throwaway key> stands in for the Worker secret (unset = the reading page is a 404, as in
// production); NOTES=0 / NOTES=1 turn WORLD.notes off / on here (it ships 1 since 2026-12-21); NOTES_CFG='{"gapMs":0}' changes the knobs.
let notesP = null, notesNow = null;
function notesReg() {
  if (!notesP) notesP = acctReg().then((A) => Promise.all([import("./notes.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    if (process.env.NOTES === "1") w.WORLD.notes = 1; else if (process.env.NOTES === "0") w.WORLD.notes = 0;
    notesNow = m.createNotes(q, { sechOf: (pid) => A.sechOf(pid), on: () => !!w.WORLD.notes, key: () => process.env.NOTES_KEY || "",
      config: (() => { try { return JSON.parse(process.env.NOTES_CFG || "{}"); } catch (e) { return {}; } })() });
    return notesNow;
  }));
  return notesP;
}
function handleNotes(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body, form) => {
    notesReg().then((N) => (N ? N.handle(pathname, req.method, body || {}, boardClientIp(req), qs, { "x-notes-key": req.headers["x-notes-key"] || "" }, form) : { status: 404, body: { error: "no notes here" } }))
      .then((r) => {
        if (r.html) { res.writeHead(r.status, N_HTML); res.end(r.html); return; }
        if (pathname === "/notes/read") { res.writeHead(r.status, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(r.body)); return; }
        sendBoard(res, r.status, r.body);
      }).catch((e) => sendBoard(res, 500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}, null); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 4 * 1024) req.destroy(); });
  req.on("end", () => {
    if (/application\/x-www-form-urlencoded/.test(req.headers["content-type"] || "")) { run({}, Object.fromEntries(new URLSearchParams(raw))); return; }
    let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : {}, null);
  });
}
const N_HTML = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer", "x-frame-options": "DENY" };
// --- 🎙️ voice chat's helper-server credentials (voice.mjs, ci/voice) --------------------------------------------------
// Dev / test only: VOICE_TURN=1 / 0 sets the switch (without it: world.mjs › WORLD.voiceTurn). There is no key here and Cloudflare is never asked: VOICE_ICE='[…]' is what "Cloudflare" answers
// (default: a made-up turn.cloudflare.com entry), VOICE_ICE=down = it refuses. VOICE_REAL_GB=250 / down = what its analytics say. VOICE_CFG='{"perPlayerDay":2}' changes the numbers.
let voiceP = null;
function voiceReg() {
  if (!voiceP) voiceP = acctReg().then((A) => Promise.all([import("./voice.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    const fake = async (u) => { if (u === m.GRAPH) { const gb = Number(process.env.VOICE_REAL_GB || 0); return new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [{ sum: { egressBytes: gb * 1e9 } }], day: [] }] } }, errors: null }), { status: process.env.VOICE_REAL_GB === "down" ? 500 : 200 }); }
      if (/\/revoke$/.test(u)) return new Response(null, { status: 204 });
       const v = process.env.VOICE_ICE; if (v === "down") return new Response("no", { status: 500 });
      return new Response(JSON.stringify({ iceServers: v ? JSON.parse(v) : [{ urls: ["stun:stun.cloudflare.com:3478"] }, { urls: ["turn:turn.cloudflare.com:3478?transport=udp", "turns:turn.cloudflare.com:443?transport=tcp"], username: "local", credential: "local" }] }), { status: 201 }); };
    return Object.assign(m.createVoice(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), on: () => (process.env.VOICE_TURN != null ? process.env.VOICE_TURN === "1" : !!w.WORLD.voiceTurn),
      keys: () => ({ id: "local-key-id", token: "not-a-real-token-local", stats: "not-a-real-token-local", account: "0".repeat(32) }), fetch: fake, config: JSON.parse(process.env.VOICE_CFG || "{}") }), { ask: m.ask, othersIn: m.othersIn, isOn: () => (process.env.VOICE_TURN != null ? process.env.VOICE_TURN === "1" : !!w.WORLD.voiceTurn) });
  }));
  return voiceP;
}

// --- 📺 players' ads in Times Square-ish (ads.mjs, ci/adspend) ---------------------------------------------------------
// Dev / test only: ADS_ON=1 / 0 sets the switch here (production: world.mjs › WORLD.ads); its clock is /plaques/_clock's.
let adsP = null;
function adsReg() {
  if (!adsP) adsP = acctReg().then((A) => Promise.all([import("./ads.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    return m.createAds(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), on: () => (process.env.ADS_ON != null ? process.env.ADS_ON === "1" : !!w.WORLD.ads),
      config: process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0 } : {} });
  }));
  return adsP;
}
function handleAds(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const run = (body) => adsReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req)) : { status: 404, body: { error: "no ads here" } })).then((r) => sendBoard(res, r.status, r.body)).catch((e) => sendBoard(res, 500, { error: String(e && e.message) }));
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}

// --- 📐 the Big Idea for everybody (ideas.mjs — the SAME code the worker runs, on node:sqlite) --------------------------------
// Dev / test only: IDEAS=1 switches it on (else world.mjs › WORLD.ideas); IDEAS_CFG='{"startGapMs":0}' changes the knobs; POST
// /ideas/_clock {offset} moves the accounts' clock. The production worker has none of these.
let ideasP = null, ideasNow = null;
function ideasReg() {
  if (!ideasP) ideasP = acctReg().then((A) => Promise.all([import("./ideas.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:"); if (!q || !A) return null;
    return ideasNow = m.createIdeas(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), mayorOf: (town) => (civicNow ? civicNow.mayorOf(town) : ""),
      on: () => (process.env.IDEAS != null ? process.env.IDEAS === "1" : !!w.WORLD.ideas), mates: () => (process.env.IDEA_MATES != null ? process.env.IDEA_MATES === "1" : !!w.WORLD.ideaMates), config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 0, ipGapMs: 0, startGapMs: 0 } : {}, JSON.parse(process.env.IDEAS_CFG || "{}")) });
  }));
  return ideasP;
}
function handleIdeas(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj), qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    if (pathname === "/ideas/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true }); return; }
    ideasReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req), qs) : { status: 404, body: { error: "no ideas here" } })).then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 6 * 1024) req.destroy(); }); req.on("end", () => { let body = null; try { body = JSON.parse(raw || "{}"); } catch (e) { done(400, { error: "bad json" }); return; } run(body); });
}
// --- 🌳 the Grove: apps players make (apps.mjs — the SAME code the worker runs, on node:sqlite) ------------------------------------
// Dev / test only: APPS=1 switches it on, APPS_IOS=0 / APPS_PUB=0 its two smaller switches (production: world.mjs › WORLD.apps, appsIos,
// appsPub); APPS_STAFF='{"Name":"admin"}' seeds reviewers; APPS_CFG='{"ageMs":0}' the numbers; POST /apps/_clock {offset} the clock.
let appsP = null, appsNow = null;
function appsReg() {
  if (!appsP) appsP = acctReg().then((A) => Promise.all([import("./apps.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(process.env.APPS_DB || ":memory:"); if (!q || !A) return null;
    const flag = (e, k) => () => (process.env[e] != null ? process.env[e] === "1" : !!w.WORLD[k]), all = process.env.APPS === "1";
    return appsNow = m.createApps(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), madeOf: (pid) => A.madeOf(pid), holderOf: (n) => A.holderOf(n),
      on: flag("APPS", "apps"), ios: all && process.env.APPS_IOS == null ? () => true : flag("APPS_IOS", "appsIos"), pub: all && process.env.APPS_PUB == null ? () => true : flag("APPS_PUB", "appsPub"),
      seed: Object.entries(JSON.parse(process.env.APPS_STAFF || "{}")).map(([name, role]) => ({ name, role, before: 8e15 })),
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 0, ipGapMs: 0, seedMs: 0 } : {}, JSON.parse(process.env.APPS_CFG || "{}")) });
  }));
  return appsP;
}
appsReg().catch(() => {});          // (there from the start: the hello and the names ask it)
// --- ✍️ "Describe it" (appsai.mjs — the SAME code the worker runs, on node:sqlite) --------------------------------------------------
// Dev / test only: APPSAI=1 switches it on (APPSAI_ADS / _WEBADS / _SSV = 1 its smaller ones); NOTHING HERE ASKS A REAL MODEL: APPSAI_FAKE names a
// module whose write(messages, { signal, set }) answers in its place (server/appsai-fake.mjs); APPSAI_CFG the numbers; POST /appsai/_clock {offset}.
let appsAiP = null, appsAiNow = null, relayIdP = null;
function appsAiReg() {
  if (!appsAiP) appsAiP = acctReg().then((A) => Promise.all([import("./appsai.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:"); if (!q || !A) return null;
    const fake = process.env.APPSAI_FAKE ? await import(require("url").pathToFileURL(process.env.APPSAI_FAKE).href) : null, flag = (e, k) => () => (process.env[e] != null ? process.env[e] === "1" : !!w.WORLD[k]);
    return appsAiNow = m.createAppsAi(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), madeOf: (pid) => A.madeOf(pid),
      on: flag("APPSAI", "appsAi"), ads: flag("APPSAI_ADS", "appsAiAds"), webAds: flag("APPSAI_WEBADS", "appsAiWebAds"), ssv: flag("APPSAI_SSV", "appsAiSsv"),
      writer: { keyed: () => !!fake, write: (...x) => fake.write(...x) }, config: Object.assign(process.env.ACCT_FAST === "1" ? { gapMs: 0 } : {}, JSON.parse(process.env.APPSAI_CFG || "{}")) });
  }));
  return appsAiP;
}
function handleAppsAi(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const run = (body) => {
    if (pathname === "/appsai/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true }); return; }
    appsAiReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req), new URL(req.url, "http://x").search) : { status: 404, body: { error: "not here" } })).then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 80 * 1024) req.destroy(); }); req.on("end", () => { let body = null; try { body = JSON.parse(raw || "{}"); } catch (e) { done(400, { error: "bad json" }); return; } run(body); });
}
function handleApps(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj), qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    if (pathname === "/apps/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true }); return; }
    appsReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req), qs) : { status: 404, body: { error: "no Grove here" } })).then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 80 * 1024) req.destroy(); }); req.on("end", () => { let body = null; try { body = JSON.parse(raw || "{}"); } catch (e) { done(400, { error: "bad json" }); return; } run(body); });
}
// --- 🏷️ names on buildings (plaques.mjs — the SAME code the worker runs, on node:sqlite; ci/power-server) --------------
// Dev / test only: POST /plaques/_clock {offset} moves the same clock (the hold running out); PLAQUES_OFF=1 starts with the
// kill switch off; PLAQUES_CFG='{"textGapMs":0}' changes the knobs. The production worker has none of these.
let plaquesP = null;
function plaquesReg() {
  if (!plaquesP) plaquesP = acctReg().then((A) => Promise.all([import("./plaques.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    return m.createPlaques(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      on: () => process.env.PLAQUES_OFF !== "1" && !!w.WORLD.plaques,
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.PLAQUES_CFG || "{}"); } catch (e) { return {}; } })()) });
  }));
  return plaquesP;
}
function handlePlaques(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    if (pathname === "/plaques/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    plaquesReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req), qs) : { status: 404, body: { error: "no plaques here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 2 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🏛️ civic: one mayor per town (civic.mjs — the SAME code the worker runs, on node:sqlite) ----------------------------
// Dev / test only: CIVIC=1 switches it on (else world.mjs › WORLD.civic, 0 = it answers { off: 1 } like production today);
// CIVIC_HOLY=0 = no day is Shabbos / Yom Tov (a test pins the date); CIVIC_CFG='{"writeGapMs":0}' changes the knobs; POST
// /civic/_clock {offset} moves the accounts' clock. The production worker has none of these.
let civicP = null, civicNow = null;
function civicReg() {
  if (!civicP) civicP = acctReg().then((A) => Promise.all([import("./civic.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    civicNow = m.createCivic(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      residentOf: (pid, town) => !!(homesStore && homesStore.byOwner(pid).some((r) => r.town === town && !r.seized)),
      holy: process.env.CIVIC_HOLY === "0" ? () => false : undefined,
      on: () => (process.env.CIVIC != null ? process.env.CIVIC === "1" : !!w.WORLD.civic),
      plawOn: () => (process.env.PLAW != null ? process.env.PLAW === "1" : !!w.WORLD.plaw),      // (⚖️ Player law: PLAW=1 in a test)
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0, effortGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.CIVIC_CFG || "{}"); } catch (e) { return {}; } })()) });
    return civicNow;
  }));
  return civicP;
}
function handleCivic(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    if (pathname === "/civic/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    civicReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req), qs) : { status: 404, body: { error: "no civic here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 4 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🐓 farm pens (farmpens.mjs — the SAME code the worker runs, on node:sqlite) ----------------------------------------
// Dev / test only: FARMPENS_OFF=1 starts with the kill switch off; FARMPENS_CFG='{"changeGapMs":0}' changes the knobs; the
// clock is the accounts' (/acct/_clock). The production worker has none of these.
let farmPensP = null, farmPensNow = null;
function farmPensReg() {
  if (!farmPensP) farmPensP = acctReg().then((A) => Promise.all([import("./farmpens.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    farmPensNow = m.createFarmPens(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      friendsOf: (pid) => A.friendsOf(pid), blocked: (x, y) => A.blocked(x, y),
      on: () => process.env.FARMPENS_OFF !== "1" && !!w.WORLD.farmpens,
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0, readGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.FARMPENS_CFG || "{}"); } catch (e) { return {}; } })()) });
    return farmPensNow;
  }));
  return farmPensP;
}
function handleFarmPens(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const run = (body) => {
    farmPensReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req)) : { status: 404, body: { error: "no farm pens here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🌙 one moon (moon.mjs — the SAME code the worker runs, on node:sqlite) ---------------------------------------------
// Dev / test only: MOON=1 / 0 sets the switch, also in this relay's /world/config (without it, and in production: world.mjs › WORLD.moon);
// MOON_CFG='{"putGapMs":0}' changes the knobs; the clock is the accounts' (/acct/_clock). The production worker has none of these.
let moonP = null, moonNow = null;
function moonReg() {
  if (!moonP) moonP = acctReg().then((A) => Promise.all([import("./moon.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    moonNow = m.createMoon(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      friendsOf: (pid) => A.friendsOf(pid), blocked: (x, y) => A.blocked(x, y), on: () => !!w.WORLD.moon, town: () => !!w.WORLD.moontown,
      madeOf: (pid) => A.madeOf(pid), roleOf: (pid) => (appsNow ? appsNow.roleOf(pid) : ""), jarsOn: () => !!w.WORLD.moonjars,
      jarsConfig: Object.assign(process.env.ACCT_FAST === "1" ? { leaveGapMs: 0, openGapMs: 0, lookGapMs: 0, ipGapMs: 0, reportGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.MOONJARS_CFG || "{}"); } catch (e) { return {}; } })()),
      townConfig: Object.assign(process.env.ACCT_FAST === "1" ? { ipGapMs: 0, readGapMs: 0, holdGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.MOONTOWN_CFG || "{}"); } catch (e) { return {}; } })()),
      config: Object.assign(process.env.ACCT_FAST === "1" ? { putGapMs: 30, ipGapMs: 0, readGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.MOON_CFG || "{}"); } catch (e) { return {}; } })()) });
    return moonNow;
  }));
  return moonP;
}
if (process.env.MOONJARS) import("./world.mjs").then((w) => { w.WORLD.moonjars = process.env.MOONJARS === "1" ? 2 : 0; });          // 🫙 MOONJARS=1, MOONJARS_CFG: the same for the jars (moonjars.mjs)
if (process.env.MOON != null) import("./world.mjs").then((w) => { w.WORLD.moon = process.env.MOON === "1" ? 1 : 0; });
if (process.env.MOONTOWN) import("./world.mjs").then((w) => { w.WORLD.moontown = process.env.MOONTOWN === "1" ? 1 : 0; });      // (🏘️ the town up there, moontown.mjs)
function handleMoon(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const qs = Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const run = (body) => {
    moonReg().then((M) => (M ? M.handle(pathname, req.method, body, boardClientIp(req), qs) : { status: 404, body: { error: "no moon here" } }))
      .then((r) => sendBoard(res, r.status, r.body)).catch((e) => sendBoard(res, 500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
// --- 🐾 typed pet names (petnames.mjs — the SAME code the worker runs, on node:sqlite) ---------------------------------
// Dev / test only: PETNAMES_OFF=1 starts with the kill switch off; PETNAMES_CFG='{"changeGapMs":0}' changes the knobs; the
// clock is the accounts' (/acct/_clock or /plaques/_clock). The production worker has none of these.
let petNamesP = null, petNamesNow = null;
function petNamesReg() {
  if (!petNamesP) petNamesP = acctReg().then((A) => Promise.all([import("./petnames.mjs"), import("./accounts.mjs"), import("./world.mjs")]).then(async ([m, a, w]) => {
    const q = await a.nodeSql(":memory:");
    if (!q || !A) return null;
    petNamesNow = m.createPetNames(q, { clock: () => Date.now() + homesClock.offset, sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid),
      pidOfTicket: (t, room, rid, now) => A.pidOfTicket(t, room, rid, now),
      on: () => process.env.PETNAMES_OFF !== "1" && !!w.WORLD.petnames,
      config: Object.assign(process.env.ACCT_FAST === "1" ? { writeGapMs: 30, ipGapMs: 0, readGapMs: 0 } : {}, (() => { try { return JSON.parse(process.env.PETNAMES_CFG || "{}"); } catch (e) { return {}; } })()) });
    return petNamesNow;
  }));
  return petNamesP;
}
function handlePetNames(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const run = (body) => {
    petNamesReg().then((P) => (P ? P.handle(pathname, req.method, body, boardClientIp(req)) : { status: 404, body: { error: "no pet names here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({}); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 4 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
function handleAcct(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const qs = new URL(req.url, "http://x").searchParams;
  const run = (body) => {
    if (pathname === "/acct/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    homesReg().then(() => acctReg()).then((A) => (A ? A.handle(pathname, req.method, body, boardClientIp(req)) : { status: 404, body: { error: "no accounts here" } }))
      .then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({ n: qs.get("n"), pid: qs.get("pid") }); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 16 * 1024) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}
function handleHomes(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  const done = (st, obj) => sendBoard(res, st, obj);
  const q = new URL(req.url, "http://x").searchParams;
  const run = (body) => {
    if (pathname === "/homes/_clock" && req.method === "POST") { homesClock.offset = Number(body && body.offset) || 0; done(200, { ok: true, offset: homesClock.offset }); return; }
    homesReg().then((H) => H.handle(pathname, req.method, body, boardClientIp(req))).then((r) => done(r.status, r.body)).catch((e) => done(500, { error: String(e && e.message) }));
  };
  if (req.method === "GET") { run({ town: q.get("town") }); return; }
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > MAX_FRAME_BYTES) req.destroy(); });
  req.on("end", () => { let body = null; try { body = JSON.parse(raw); } catch (_) { body = null; } run(body && typeof body === "object" ? body : null); });
}

// --- server ----------------------------------------------------------------

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, `http://${req.headers.host || "127.0.0.1"}`)
    .pathname;
  if (pathname === "/" || pathname === "/health") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("Shared Road local relay OK\n");
    return;
  }
  if (pathname.startsWith("/board")) {
    if (handleBoard(req, res, pathname)) return;
    sendBoard(res, 404, { error: "not found" });
    return;
  }
  if (pathname.startsWith("/homes/")) { handleHomes(req, res, pathname); return; }
  if (pathname.startsWith("/acct/")) { handleAcct(req, res, pathname); return; }
  if (pathname.startsWith("/world/")) { handleWorld(req, res, pathname); return; }
  if (pathname.startsWith("/wear/")) { handleWear(req, res, pathname); return; }
  if (pathname.startsWith("/shops/") || pathname.startsWith("/stocks/")) { handleShops(req, res, pathname); return; }
  if (pathname === "/voice/usage" && req.method === "GET") { voiceReg().then((V) => (V ? sendBoard(res, 200, V.usage()) : sendBoard(res, 404, { error: "no voice here" }))).catch(() => sendBoard(res, 500, { error: "voice" })); return; }
  if (pathname.startsWith("/ads/")) { handleAds(req, res, pathname); return; }
  if (pathname.startsWith("/ideas/")) { handleIdeas(req, res, pathname); return; }
  if (pathname === "/.well-known/openid-configuration" || pathname === "/.well-known/jwks.json") {          // 🪪 (relay-id.mjs, with a key pair of this process's own)
    relayIdP = relayIdP || Promise.all([import("./relay-id.mjs"), import("./accounts.mjs")]).then(async ([m, a]) => ({ m, id: m.createRelayId(await a.nodeSql(":memory:")) }));
    relayIdP.then(async ({ m, id }) => sendBoard(res, 200, pathname === m.PATHS.card ? m.card() : await id.keys())).catch(() => sendBoard(res, 500, { error: "no identity" })); return;
  }
  if (pathname.startsWith("/appsai/")) { handleAppsAi(req, res, pathname); return; }
  if (pathname.startsWith("/apps/")) { handleApps(req, res, pathname); return; }
  if (pathname.startsWith("/plaques/")) { handlePlaques(req, res, pathname); return; }
  if (pathname.startsWith("/notes/")) { handleNotes(req, res, pathname); return; }
  if (pathname.startsWith("/civic/")) { handleCivic(req, res, pathname); return; }
  if (pathname.startsWith("/pets/")) { handlePetNames(req, res, pathname); return; }
  if (pathname.startsWith("/moon/")) { handleMoon(req, res, pathname); return; }
  if (pathname.startsWith("/farm/")) { handleFarmPens(req, res, pathname); return; }
  res.writeHead(426);
  res.end("expected websocket upgrade");
});

const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const parts = url.pathname.split("/").filter(Boolean); // ["room","<ID>"]
  if (parts.length !== 2 || parts[0] !== "room") {
    socket.destroy();
    return;
  }
  const room = sanitizeRoom(parts[1]);
  if (!room) {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    ws._room = room;
    ws._meta = null;
    ws._rate = null;
    handleConnection(ws);
  });
});

// --- 🌍 one shared world (world.mjs — the SAME code the worker runs): the clock, reliable events, the budget ---------
let W = null;
const worldP = import("./world.mjs").then((m) => { W = m; if (process.env.NOTES === "1") m.WORLD.notes = 1; else if (process.env.NOTES === "0") m.WORLD.notes = 0; if (process.env.WORLD_KEEP_MS) m.REL.keepMs = Number(process.env.WORLD_KEEP_MS); if (process.env.WORLD_PLACE === "0") m.WORLD.place = 0;
  if (process.env.WORLD_CLAIMS) m.WORLD.claims = Number(process.env.WORLD_CLAIMS); if (process.env.WORLD_MEMORY) m.WORLD.memory = Number(process.env.WORLD_MEMORY);   // (tests)
  if (process.env.WORLD_CLAIM_GRACE) m.CLAIM.grace = Number(process.env.WORLD_CLAIM_GRACE); if (process.env.WORLD_SAVES_PER_HOUR) m.MEM.savesPerHour = Number(process.env.WORLD_SAVES_PER_HOUR); if (process.env.WORLD_MEM_PER_MIN) m.MEM.perMin = Number(process.env.WORLD_MEM_PER_MIN);
  return m; });
const roomEvents = new Map();          // room → recent reliable events
// 🌍 steps 4 + 5: each room's claims + notes (world.mjs › RoomWorld); `roomSaved` stands in for the worker's durable storage
const roomWorlds = new Map(), roomSaved = new Map();
function worldOf(room) {
  let w = roomWorlds.get(room);
  if (!w) { w = new W.RoomWorld(); w.loadMarks(roomSaved.get(room) || [], Date.now()); roomWorlds.set(room, w); }
  return w;
}
const usage = { day: "", ws: 0, conn: 0, http: 0, save: 0 };
function count(kind) { if (!W) return; const d = W.dayOf(Date.now()); if (usage.day !== d) Object.assign(usage, { day: d, ws: 0, conn: 0, http: 0, save: 0 }); usage[kind]++; }
function handleWorld(req, res, pathname) {
  if (req.method === "OPTIONS") { res.writeHead(204, CORS_HEADERS); res.end(); return; }
  worldP.then(() => {
    if (pathname === "/world/config") { sendBoard(res, 200, { world: W.WORLD, st: Date.now() }); return; }
    // (tests only: a room "restarts" — its memory goes, its saved notes stay, as when the worker's object is evicted)
    if (pathname === "/world/_restart" && process.env.WORLD_TEST === "1") { const q = new URL(req.url, "http://x").searchParams.get("room") || ""; roomWorlds.delete(sanitizeRoom(q)); sendBoard(res, 200, { ok: true }); return; }
    count("http");
    if (pathname === "/world/usage") {
      if (process.env.WORLD_RESTING === "1") { sendBoard(res, 503, { resting: 1, resetAt: W.usageOf(null, Date.now()).resetAt }); return; }
      const u = W.usageOf(usage.day ? usage : null, Date.now());
      if (/[?&]text=/.test(req.url)) { res.writeHead(200, { ...CORS_HEADERS, "content-type": "text/plain; charset=utf-8" }); res.end(W.usageText(u)); return; }
      sendBoard(res, 200, u); return;
    }
    sendBoard(res, 404, { error: "not found" });
  });
}

function handleConnection(ws) {
  let set = roomMembers(ws._room);
  count("conn");

  ws.on("message", (data, isBinary) => {
    // `ws` gives a Buffer; normalize to string and enforce frame size.
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
    if (buf.length > MAX_FRAME_BYTES) return;

    let msg;
    try {
      msg = JSON.parse(buf.toString("utf8"));
    } catch (_) {
      return;
    }
    if (!msg || typeof msg !== "object") return;
    count("ws");

    const joined = ws._meta && ws._meta.id;

    switch (msg.t) {
      case "j": {
        if (joined) return;
        // (asked again: the last member may have left between her connecting and her joining — that threw the room's set away, and
        //  she then sat in the old one while everyone after her was in a new one: two players in one room, deaf to each other)
        set = roomMembers(ws._room);
        // 🌍 step 3: listeners don't count; place rooms ("W…") hold 40
        const lo = msg.lo === 1;
        let players = 0, listeners = 0;
        for (const x of set) if (x._meta && x._meta.id) { if (x._meta.lo) listeners++; else players++; }
        if (W ? (lo ? listeners >= W.PLACE.listenCap : players >= W.capFor(ws._room, MAX_MEMBERS)) : set.size >= MAX_MEMBERS) {
          try {
            ws.close(CLOSE_ROOM_FULL, "room full");
          } catch (_) {}
          return;
        }
        const id = freshId(set);
        ws._meta = {
          id,
          name: typeof msg.name === "string" ? msg.name.slice(0, 40) : "Player",
          sk: typeof msg.sk === "string" ? msg.sk.slice(0, 24) : "pink",
          d: null,
        };
        if (lo) ws._meta.lo = 1;
        set.add(ws);

        const peers = [];
        for (const peer of set) {
          if (peer === ws || !peer._meta || !peer._meta.id || peer._meta.lo) continue;
          const p = { id: peer._meta.id, name: peer._meta.name, sk: peer._meta.sk };
          if (peer._meta.d) p.d = peer._meta.d;
          peers.push(p);
        }
        const now = Date.now();
        const hello = { t: "h", id, peers, st: now };            // 🌍 step 1: the server's clock
        if (W) { const rec = W.recent(roomEvents.get(ws._room) || [], now); if (rec.length) hello.r = rec; }   // 🌍 step 2
        if (W && W.WORLD.claims) { const cl = worldOf(ws._room).claimsList(now); if (cl.length) hello.c = cl; }   // 🌍 step 4
        if (W && W.WORLD.memory) { const ml = worldOf(ws._room).marksList(now); if (ml.length) hello.m = ml; }    // 🌍 step 5
        sendJson(ws, hello);
        if (!lo) broadcast(set, ws, { t: "+", id, name: ws._meta.name, sk: ws._meta.sk });
        return;
      }

      case "s": {
        if (!joined || ws._meta.lo) return;
        if (!allowState(ws)) return;
        const d = msg.d;
        if (d == null || typeof d !== "object") return;
        ws._meta.d = d;
        broadcast(set, ws, { t: "s", id: ws._meta.id, d, st: Date.now() });   // 🌍 step 2: when the relay got it
        return;
      }

      case "e": {
        if (!joined || ws._meta.lo) return;
        const e = msg.e;
        if (e !== "honk" && e !== "wave") return;
        broadcast(set, ws, { t: "e", id: ws._meta.id, e });
        return;
      }

      case "pi": {
        sendJson(ws, W ? W.pong(msg, Date.now()) : { t: "po" });   // 🌍 step 1
        return;
      }

      case "r": {
        // 🌍 step 2: a reliable one-time event (world.mjs)
        if (!joined || !W || ws._meta.lo) return;
        const now = Date.now();
        ws._rel = ws._rel || {};
        if (!W.relAllowed(ws._rel, now)) return;
        const ev = W.cleanEvent(msg, ws._meta.id, now);
        if (!ev) return;
        let list = roomEvents.get(ws._room);
        if (!list) roomEvents.set(ws._room, (list = []));
        W.remember(list, ev);
        broadcast(set, ws, ev);
        sendJson(ws, { t: "ra", id: ev.id, st: now });
        return;
      }

      case "c": {
        // 🌍 step 4: a claim — the first one wins (world.mjs)
        if (!joined || !W || ws._meta.lo) return;
        ws._cs = ws._cs || {};
        const res = worldOf(ws._room).claim(msg, { id: ws._meta.id, slot: ws._cs }, Date.now());
        if (!res) return;
        sendJson(ws, res.reply);
        if (res.change) broadcast(set, ws, res.change);
        return;
      }

      case "m": {
        // 🌍 step 5: a note the room keeps (world.mjs)
        if (!joined || !W || ws._meta.lo) return;
        ws._cs = ws._cs || {};
        const w = worldOf(ws._room);
        const res = w.mark(msg, { id: ws._meta.id, slot: ws._cs }, Date.now());
        if (!res) return;
        sendJson(ws, res.reply);
        if (res.change) broadcast(set, ws, res.change);
        if (res.save) { roomSaved.set(ws._room, JSON.parse(JSON.stringify(w.dumpMarks()))); count("save"); }
        return;
      }

      case "vt": {
        // 🎙️ a credential for the helper server, for somebody in a party's room with somebody else (voice.mjs)
        if (!joined || ws._meta.lo) return;
        ws._cs = ws._cs || {};
        voiceReg().then(async (V) => {
          if (!V) return;
          const a = V.ask(msg, { room: ws._room, others: V.othersIn([...set].filter((m) => m._meta && m._meta.id && !m._meta.lo).map((m) => m._meta.name), ws._meta.name), slot: ws._cs, on: V.isOn() }, Date.now());
          if (a) sendJson(ws, a.reply || await V.credential(a.body));
        }).catch(() => sendJson(ws, { t: "vt", ok: 0, why: "down" }));
        return;
      }

      default:
        return;
    }
  });

  const cleanup = () => {
    if (!set.has(ws)) return;
    set.delete(ws);
    if (ws._meta && ws._meta.id && !ws._meta.lo) {
      broadcast(set, ws, { t: "-", id: ws._meta.id });
      const w = W && roomWorlds.get(ws._room);
      if (w) for (const ch of w.left(ws._meta.id, Date.now())) broadcast(set, ws, ch);   // 🌍 step 4: her claims end after the grace
    }
    if (set.size === 0 && rooms.get(ws._room) === set) { rooms.delete(ws._room); roomEvents.delete(ws._room); }
  };

  ws.on("close", cleanup);
  ws.on("error", cleanup);
}

server.listen(PORT, HOST, () => {
  console.log(
    `Shared Road local relay listening on ws://${HOST}:${PORT}/room/<ID>` +
      (usingFallback ? "  (zero-dep fallback WS)" : "  (ws package)")
  );
});
