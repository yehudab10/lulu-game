// Shared Road — multiplayer relay for Lulu's Road Trip
// Cloudflare Worker + Durable Object. Deploy with `wrangler deploy`.
//
// A dumb presence relay: one Durable Object instance per room, WebSocket
// clients connect at  GET /room/<ROOMID>  and their state heartbeats / events
// are fanned out to everyone else in the same room. No auth, no persistence.
//
// Protocol (v1) — see MULTIPLAYER.md for the source of truth.
//   client -> server:  j (join) · s (state) · e (event) · pi (ping)
//   server -> client:  h (hello) · + (peer joined) · s (peer state)
//                      e (peer event) · - (peer left) · po (pong)
//
// Rules enforced here:
//   - room id sanitized to [A-Z0-9], max 12 chars, uppercased
//   - cap 24 members / room  (reject with WS close code 4001)
//   - drop frames > 2 KB
//   - rate-limit state (t:"s") to 8 / sec per client (silently drop excess)
//   - fan out only to OTHER members; assign short ids
//   - clean up on close / error
//
// Uses the WebSocket Hibernation API (state.acceptWebSocket + webSocket*
// handlers) so idle rooms are evicted from memory and cost nothing.

import { createHomes, sqlStore } from "./homes.mjs";   // 🏘️ the world-wide property registry (ci/realestate, owner-approved 2026-11-20)
import { createAccounts, doSql } from "./accounts.mjs";
import * as W from "./world.mjs";                      // 🌍 one shared world: the clock, reliable events, the free-plan budget (ci/oneserver, owner-approved 2026-11-27) // 🪪 accounts + usernames + friends (ci/accounts, owner-approved 2026-11-26)
import { createShops } from "./shops.mjs";             // 🏪 player-owned shops (ci/playershops, owner-approved 2026-11-27 — golden rule 3, fifth exception)
import { createFarmPens } from "./farmpens.mjs";     // 🐓 her pen at Kugel Acres while she is offline (the owner 2026-12-13: "Do the server changes")
import { createMoon } from "./moon.mjs";              // 🌙 one moon: everybody's flag and footprints (ci/moon-s; switch: WORLD.moon)
import { createPetNames } from "./petnames.mjs";     // 🐾 typed pet names (the owner 2026-12-13: "Do the server changes")
import { createStocks, stockShopLinks } from "./stocks.mjs";           // 📈 players go public (roadmap 74 C stage 2, ci/stocks; WORLD.stocks ships 0)
import { createNotes, HTML_HEAD as NOTES_HTML } from "./notes.mjs";           // 🕊️ a note in the Wall (roadmap 83, ci/kotel — the owner's own word 2026-12-21; WORLD.notes)
import { createAds } from "./ads.mjs";               // 📺 players' ads in Times Square-ish (roadmap 85 B, ci/adspend; WORLD.ads)
import { createVoice, ask as askVoice, othersIn } from "./voice.mjs";   // 🎙️ voice chat in a group: short-lived credentials for the helper server (ci/voice; switch: WORLD.voiceTurn)
import { createAppsAi } from "./appsai.mjs";          // ✍️ "Describe it": a sentence → an app in Pip (roadmap 63 stage 4; WORLD.appsAi / appsAiAds / appsAiWebAds / appsAiSsv ship 0)
import { createWriter } from "./appsai-model.mjs";
import { createRelayId, card, PATHS } from "./relay-id.mjs";      // 🪪 the relay signs in at Anthropic as itself: no key (its public half is under /.well-known/)
import { createIdeas } from "./ideas.mjs";             // 📐 the Big Idea for everybody: laws + buildings, one row each (roadmap 88, ci/works; WORLD.ideas 0 until the coordinator deploys it on)
import { createPlaques } from "./plaques.mjs";         // 🏷️ names on buildings (roadmap 58, ci/power-server, owner-approved 2026-12-06)
import { createApps } from "./apps.mjs";              // 🌳 the Grove: apps players make (roadmap 63 stage 3; WORLD.apps / appsIos / appsPub ship 0)
import { createCivic } from "./civic.mjs";             // 🏛️ one mayor per town (roadmap 64 stage 4, ci/careers-mayor — plan approved 2026-12-07; WORLD.civic stays 0 until the owner says deploy)
import { createWear } from "./wear.mjs";               // 👜 limited luxury pieces: a world-wide stock counter (ci/clothes, owner-approved 2026-11-27)

const MAX_MEMBERS = 24;
const MAX_FRAME_BYTES = 2 * 1024; // 2 KB
const STATE_RATE_LIMIT = 8; // messages per second per client
const CLOSE_ROOM_FULL = 4001;

// --- Async board (phase 2) constants ---------------------------------------
// The 12 curated player names — kept byte-identical to CURATED_NAMES in
// src/10f-multiplayer.js. Posts are only accepted for one of these names.
const CURATED_NAMES = [
  "Cholent Boy", "Rugelach Queen", "Bubby's Favorite", "Kugel Kid",
  "Shabbos Racer", "Babka Baron", "Gefilte Ghost", "Mitzvah Machine",
  "Sheitel Slayer", "Dreidel Daredevil", "Latke Legend", "Schmaltz Speedster",
];
const CURATED_SET = new Set(CURATED_NAMES);

const WANTED_KEEP = 30; // retain newest N posters
const WANTED_GET = 12; // return newest N on GET
const SCORES_GET = 8; // top-N daily scores on GET
const MAX_CHARGES = 3; // charges per wanted poster
const MAX_CHARGE_LEN = 32; // chars per charge
const SCORE_MAX = 2e6; // score clamp ceiling
const WANTED_MIN_GAP_MS = 20 * 1000; // per-IP throttle for /board/wanted
const SCORE_MIN_GAP_MS = 10 * 1000; // per-IP throttle for /board/score

// CORS headers applied to every board response (incl. OPTIONS preflight).
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function corsJson(obj, status) {
  return new Response(status === 204 ? null : JSON.stringify(obj), {
    status: status || 200,
    headers: {
      ...CORS_HEADERS,
      ...(status === 204 ? {} : { "content-type": "application/json" }),
    },
  });
}

function utcDay(now) {
  return new Date(now == null ? Date.now() : now).toISOString().slice(0, 10);
}

// Validate a name is one of the curated 12 (exact match).
function validName(name) {
  return typeof name === "string" && CURATED_SET.has(name);
}

// Sanitize a charges array: keep ≤MAX_CHARGES, uppercase, strip disallowed
// chars (allow A-Z 0-9 ( ) & ' and spaces), truncate each to MAX_CHARGE_LEN,
// drop empties.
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

// Clamp a score to an integer in [0, SCORE_MAX].
function clampScore(v) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 0) return 0;
  return n > SCORE_MAX ? SCORE_MAX : n;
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
  for (let i = 0; i < 2; i++) {
    s += ID_ALPHABET[(Math.random() * ID_ALPHABET.length) | 0];
  }
  return s;
}

// --- Durable Object: one instance per room ---------------------------------

export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    // In-memory rate-limit windows, keyed by WebSocket. Rebuilt lazily after
    // hibernation — losing it just resets a client's window, which is fine.
    this.rate = new Map();
    this.recentEv = [];                 // 🌍 reliable events of the last 20 s (world.mjs)
    this.relRate = new Map();           // 🌍 per-socket reliable-event limit
    this.count = { ws: 0, conn: 0, save: 0, at: Date.now() };   // 🌍 the free-plan budget: what this room received, told to the Board now and then
    this.world = new W.RoomWorld();     // 🌍 steps 4 + 5: claims (memory only) + the room's notes (saved, world.mjs)
    this.marksLoaded = false;
    this.cslot = new Map();             // 🌍 per-socket claim / note rate windows
  }

  // 🌍 step 5: the room's notes, read once when the room wakes (one storage read)
  async ensureMarks() {
    if (this.marksLoaded || !W.WORLD.memory) return;
    this.marksLoaded = true;
    try { this.world.loadMarks(await this.state.storage.get("marks"), Date.now()); } catch (_) { /* none yet */ }
  }
  async saveMarks() {
    try { await this.state.storage.put("marks", this.world.dumpMarks()); this.tally("save"); } catch (_) { /* best-effort: still in memory */ }
  }
  slotOf(ws) { let s = this.cslot.get(ws); if (!s) this.cslot.set(ws, (s = {})); return s; }

  // 🌍 tell the Board what this room received (every 2,000 messages or 10 minutes — ~1 % more requests)
  tally(kind) {
    const c = this.count;
    c[kind]++;
    if (c.ws + c.conn < 2000 && Date.now() - c.at < 600000) return;
    const body = JSON.stringify({ ws: c.ws, conn: c.conn, save: c.save });
    this.count = { ws: 0, conn: 0, save: 0, at: Date.now() };
    try {
      const stub = this.env.BOARD.get(this.env.BOARD.idFromName("global"));
      this.state.waitUntil(stub.fetch("https://relay/world/_count", { method: "POST", body }).catch(() => {}));
    } catch (_) { /* the budget counter is best-effort */ }
  }

  // Every joined member carries its identity on the socket attachment so it
  // survives hibernation. Un-joined sockets have no attachment.
  members() {
    const out = [];
    for (const ws of this.state.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && a.id) out.push({ ws, meta: a });
    }
    return out;
  }

  usedIds() {
    const s = new Set();
    for (const m of this.members()) s.add(m.meta.id);
    return s;
  }

  freshId() {
    const used = this.usedIds();
    let id = randomId();
    let guard = 0;
    while (used.has(id) && guard++ < 500) id = randomId();
    // Extremely unlikely fallback: widen the id.
    while (used.has(id)) id += ID_ALPHABET[(Math.random() * ID_ALPHABET.length) | 0];
    return id;
  }

  send(ws, obj) {
    try {
      ws.send(JSON.stringify(obj));
    } catch (_) {
      /* socket is going away; ignore */
    }
  }

  broadcast(exceptWs, obj) {
    const payload = JSON.stringify(obj);
    for (const m of this.members()) {
      if (m.ws === exceptWs) continue;
      try {
        m.ws.send(payload);
      } catch (_) {
        /* ignore */
      }
    }
  }

  async fetch(request) {
    const upgrade = request.headers.get("Upgrade");
    if (!upgrade || upgrade.toLowerCase() !== "websocket") {
      return new Response("expected websocket", { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    // Hibernation-aware accept: the runtime will re-deliver messages to
    // webSocketMessage / webSocketClose even after the DO is evicted.
    this.state.acceptWebSocket(server);
    // 🌍 step 3: remember which room this is on the socket (it survives hibernation) — place rooms have their own cap
    try { server.serializeAttachment({ room: sanitizeRoom(new URL(request.url).pathname.split("/")[2]) }); } catch (_) {}
    this.tally("conn");

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    this.tally("ws");
    // Enforce max frame size (message may be string or ArrayBuffer).
    const size =
      typeof message === "string"
        ? // fast byte-length estimate without allocating in the common ascii case
          byteLength(message)
        : message.byteLength;
    if (size > MAX_FRAME_BYTES) return;

    let msg;
    try {
      msg = JSON.parse(typeof message === "string" ? message : new TextDecoder().decode(message));
    } catch (_) {
      return; // not JSON — drop
    }
    if (!msg || typeof msg !== "object") return;

    const attach = ws.deserializeAttachment();
    const joined = attach && attach.id;

    switch (msg.t) {
      case "j": {
        if (joined) return; // already joined, ignore duplicate join
        // Room-full check counts current members (🌍 step 3: listeners don't count; place rooms hold 40)
        const room = (attach && attach.room) || "";
        const lo = msg.lo === 1;
        const all = this.members();
        const players = all.filter((m) => !m.meta.lo).length, listeners = all.length - players;
        if (lo ? listeners >= W.PLACE.listenCap : players >= W.capFor(room, MAX_MEMBERS)) {
          try {
            ws.close(CLOSE_ROOM_FULL, "room full");
          } catch (_) {}
          return;
        }
        const id = this.freshId();
        const meta = {
          id,
          name: typeof msg.name === "string" ? msg.name.slice(0, 40) : "Player",
          sk: typeof msg.sk === "string" ? msg.sk.slice(0, 24) : "pink",
          d: null, // last known state payload
          room,
        };
        if (lo) meta.lo = 1;                  // 🌍 step 3: a listener
        ws.serializeAttachment(meta);

        // hello -> the joiner, with a snapshot of existing peers
        const peers = [];
        for (const m of this.members()) {
          if (m.ws === ws || m.meta.lo) continue;
          const p = { id: m.meta.id, name: m.meta.name, sk: m.meta.sk };
          if (m.meta.d) p.d = m.meta.d;
          peers.push(p);
        }
        // 🌍 step 1: the server's clock; step 2: the room's recent reliable events (a late joiner gets them)
        const now = Date.now();
        const hello = { t: "h", id, peers, st: now };
        const rec = W.recent(this.recentEv, now);
        if (rec.length) hello.r = rec;
        if (W.WORLD.claims) { const cl = this.world.claimsList(now); if (cl.length) hello.c = cl; }     // 🌍 step 4
        if (W.WORLD.memory) { await this.ensureMarks(); const ml = this.world.marksList(now); if (ml.length) hello.m = ml; }   // 🌍 step 5
        this.send(ws, hello);

        // "+" peer-joined -> everyone else (a listener is never announced)
        if (!lo) this.broadcast(ws, { t: "+", id, name: meta.name, sk: meta.sk });
        return;
      }

      case "s": {
        if (!joined || attach.lo) return;
        if (!this.allowState(ws)) return; // rate limited
        const d = msg.d;
        if (d == null || typeof d !== "object") return;
        // remember for future joiners' hello snapshot
        attach.d = d;
        ws.serializeAttachment(attach);
        this.broadcast(ws, { t: "s", id: attach.id, d, st: Date.now() });   // 🌍 step 2: when the relay got it
        return;
      }

      case "e": {
        if (!joined || attach.lo) return;
        const e = msg.e;
        if (e !== "honk" && e !== "wave") return;
        this.broadcast(ws, { t: "e", id: attach.id, e });
        return;
      }

      case "pi": {
        this.send(ws, W.pong(msg, Date.now()));          // 🌍 step 1: { t: "po", st, n? } (old clients ignore st)
        return;
      }

      case "r": {
        // 🌍 step 2: a reliable one-time event — passed on once, acknowledged, remembered 20 s for late joiners
        if (!joined || attach.lo) return;
        const now = Date.now();
        const slot = this.relRate.get(ws) || {};
        this.relRate.set(ws, slot);
        if (!W.relAllowed(slot, now)) return;
        const ev = W.cleanEvent(msg, attach.id, now);
        if (!ev) return;
        W.remember(this.recentEv, ev);
        this.broadcast(ws, ev);
        this.send(ws, { t: "ra", id: ev.id, st: now });
        return;
      }

      case "c": {
        // 🌍 step 4: a claim — the first one wins (world.mjs › RoomWorld.claim)
        if (!joined || attach.lo) return;
        const res = this.world.claim(msg, { id: attach.id, slot: this.slotOf(ws) }, Date.now());
        if (!res) return;
        this.send(ws, res.reply);
        if (res.change) this.broadcast(ws, res.change);
        return;
      }

      case "m": {
        // 🌍 step 5: a note the room keeps (world.mjs › RoomWorld.mark)
        if (!joined || attach.lo || !W.WORLD.memory) return;
        await this.ensureMarks();
        const res = this.world.mark(msg, { id: attach.id, slot: this.slotOf(ws) }, Date.now());
        if (!res) return;
        this.send(ws, res.reply);
        if (res.change) this.broadcast(ws, res.change);
        if (res.save) await this.saveMarks();
        return;
      }

      case "vt": {
        // 🎙️ a credential for the helper server, for somebody in a party's room with somebody else (voice.mjs)
        if (!joined || attach.lo) return;
        const a = askVoice(msg, { room: attach.room, others: othersIn(this.members().filter((m) => !m.meta.lo).map((m) => m.meta.name), attach.name), slot: this.slotOf(ws), on: !!W.WORLD.voiceTurn }, Date.now());
        if (!a) return;
        if (a.reply) { this.send(ws, a.reply); return; }
        let r = null;
        try { r = await (await this.env.BOARD.get(this.env.BOARD.idFromName("global")).fetch("https://relay/voice/_turn", { method: "POST", body: JSON.stringify(a.body) })).json(); } catch (_) { /* the Board is resting */ }
        this.send(ws, r && r.t === "vt" ? r : { t: "vt", ok: 0, why: "down" });
        return;
      }

      default:
        return; // unknown message type — drop
    }
  }

  allowState(ws) {
    const now = Date.now();
    let w = this.rate.get(ws);
    if (!w || now - w.start >= 1000) {
      w = { start: now, count: 0 };
      this.rate.set(ws, w);
    }
    if (w.count >= STATE_RATE_LIMIT) return false;
    w.count++;
    return true;
  }

  async webSocketClose(ws, code, reason, wasClean) {
    this.dropped(ws);
  }

  async webSocketError(ws, err) {
    this.dropped(ws);
  }

  dropped(ws) {
    const attach = ws.deserializeAttachment();
    this.rate.delete(ws);
    this.relRate.delete(ws);
    this.cslot.delete(ws);
    if (attach && attach.id && !attach.lo) {
      // announce departure to remaining members
      this.broadcast(ws, { t: "-", id: attach.id });
      for (const ch of this.world.left(attach.id, Date.now())) this.broadcast(ws, ch);   // 🌍 step 4: her claims end after the grace
    }
    try {
      ws.close();
    } catch (_) {}
  }
}

// UTF-8 byte length of a string without allocating a Buffer.
function byteLength(str) {
  let bytes = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 0x80) bytes += 1;
    else if (c < 0x800) bytes += 2;
    else if (c >= 0xd800 && c <= 0xdbff) {
      bytes += 4;
      i++; // surrogate pair
    } else bytes += 3;
  }
  return bytes;
}

// --- Durable Object: the single global async board -------------------------
//
// One instance (idFromName("global")) backs the wanted-poster feed and the
// per-UTC-day leaderboard. Storage is SQLite (survives restarts/hibernation);
// per-IP rate limits live in an in-memory map (best-effort; resetting on
// eviction only relaxes throttling, never corrupts data).

export class Board {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sql = state.storage.sql;
    // ip -> { wanted: lastMs, score: lastMs }
    this.ipHits = new Map();
    this.ready = false;
  }

  ensureSchema() {
    if (this.ready) return;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS wanted (ts INTEGER, name TEXT, charges TEXT)"
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS scores (day TEXT, name TEXT, score INTEGER, PRIMARY KEY (day, name))"
    );
    this.ready = true;
  }

  accounts() {
    if (!this.acct) {
      const q = doSql(this.sql);
      this.acct = createAccounts(q, {
        homeSech: (pid) => { try { const r = q("SELECT sech FROM homes WHERE owner = ? LIMIT 1", pid)[0]; return r ? r.sech : null; } catch (e) { return null; } },
        onDelete: (pid) => { (() => { try { this.voiceReg().releaseAll(pid); } catch (e) { /* never blocks a deletion */ } })(); (() => { try { this.appsAiReg().releaseAll(pid); } catch (e) { /* never blocks a deletion */ } })(); (() => { try { this.appsReg().releaseAll(pid); } catch (e) { /* the Grove never blocks a deletion */ } })(); this.wearReg().releaseAll(pid); this.shopsReg().releaseAll(pid); this.plaquesReg().releaseAll(pid); (() => { try { this.adsReg().releaseAll(pid); } catch (e) { /* the screens never block a deletion */ } })(); (() => { try { this.stocksReg().releaseAll(pid); } catch (e) { /* the market never blocks a deletion */ } })(); (() => { try { this.ideasReg().releaseAll(pid); } catch (e) { /* never blocks a deletion */ } })(); this.civicReg().releaseAll(pid); this.petNamesReg().releaseAll(pid); this.farmPensReg().releaseAll(pid); (() => { try { this.moonReg().releaseAll(pid); } catch (e) { /* the moon never blocks a deletion */ } })(); this.notesReg().releaseAll(pid); },
        extra: (pid) => { const o = W.WORLD.apps ? this.appsReg().extra(pid) : null; if (o && o.r && W.WORLD.moonjars) o.q += this.moonReg().jars.waiting(); return o; }, badgeOf: (pid) => (W.WORLD.apps ? this.appsReg().badgeOf(pid) : ""),
        onReport: (dst, src, now) => { this.petNamesReg().reported(dst, src, now); },
      });
    }
    return this.acct;
  }

  shopsReg() {
    if (!this.shops) this.shops = createShops(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      madeOf: (pid) => this.accounts().madeOf(pid), on: () => !!W.WORLD.shops,
      onSale: (...a) => (W.WORLD.stocks ? this.stocksReg().onSale(...a) : 0) });     // 🔔 ci/ipo: a real sale → the market's books (only while WORLD.stocks is on)
    return this.shops;
  }

  moonReg() {
    if (!this.moon) this.moon = createMoon(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      friendsOf: (pid) => this.accounts().friendsOf(pid), blocked: (a, b) => this.accounts().blocked(a, b), on: () => !!W.WORLD.moon, town: () => !!W.WORLD.moontown,
      madeOf: (pid) => this.accounts().madeOf(pid), roleOf: (pid) => this.appsReg().roleOf(pid), jarsOn: () => !!W.WORLD.moonjars });          // (🫙 moonjars.mjs)
    return this.moon;
  }

  farmPensReg() {
    if (!this.farmPens) this.farmPens = createFarmPens(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      friendsOf: (pid) => this.accounts().friendsOf(pid), blocked: (a, b) => this.accounts().blocked(a, b), on: () => !!W.WORLD.farmpens });
    return this.farmPens;
  }

  petNamesReg() {
    if (!this.petNames) this.petNames = createPetNames(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      pidOfTicket: (t, room, rid, now) => this.accounts().pidOfTicket(t, room, rid, now), on: () => !!W.WORLD.petnames });
    return this.petNames;
  }

  civicReg() {
    if (!this.civic) this.civic = createCivic(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      residentOf: (pid, town) => { try { if (!this.homeRows) this.homeRows = sqlStore(this.sql); return this.homeRows.byOwner(pid).some((r) => r.town === town && !r.seized); } catch (e) { return false; } },      // (you vote where you live: her house in the property registry)
      on: () => !!W.WORLD.civic, plawOn: () => !!W.WORLD.plaw });       // (⚖️ Player law: its own switch — ci/careers part 4)
    return this.civic;
  }
  stocksReg() {
    if (!this.stocks) { const q = doSql(this.sql); this.stocks = createStocks(q, { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      on: () => !!W.WORLD.stocks, businessOf: (kind, ref) => { if (kind !== "shop") return null; try { this.shopsReg(); return q("SELECT owner, thumbs, seized, since, name FROM shops WHERE id = ?", ref)[0] || null; } catch (e) { return null; } },
      ...stockShopLinks(q) }); }
    return this.stocks;
  }

  notesReg() {
    if (!this.notes) this.notes = createNotes(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), on: () => !!W.WORLD.notes, key: () => (this.env && this.env.NOTES_KEY) || "" });
    return this.notes;
  }
  adsReg() {
    if (!this.ads) this.ads = createAds(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid), on: () => !!W.WORLD.ads });
    return this.ads;
  }
  ideasReg() {
    if (!this.ideas) this.ideas = createIdeas(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      mayorOf: (town) => (W.WORLD.civic ? this.civicReg().mayorOf(town) : ""), on: () => !!W.WORLD.ideas, mates: () => !!W.WORLD.ideaMates });
    return this.ideas;
  }
  relayId() { if (!this.rid) this.rid = createRelayId(doSql(this.sql)); return this.rid; }
  appsAiReg() {
    if (!this.appsAi) this.appsAi = createAppsAi(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid), madeOf: (pid) => this.accounts().madeOf(pid),
      on: () => !!W.WORLD.appsAi, trial: () => W.WORLD.appsAi === 2, ads: () => !!W.WORLD.appsAiAds, webAds: () => !!W.WORLD.appsAiWebAds, ssv: () => !!W.WORLD.appsAiSsv,
      writer: createWriter({ env: () => this.env, note: () => this.relayId().note() }), wait: (p) => { if (this.state && this.state.waitUntil) this.state.waitUntil(p); } });      // (the ids are Worker secrets, never in here: appsai-model.mjs)
    return this.appsAi;
  }
  appsReg() {
    if (!this.apps) { const A = this.accounts(); this.apps = createApps(doSql(this.sql), { sechOf: (pid) => A.sechOf(pid), nameOf: (pid) => A.nameOf(pid), madeOf: (pid) => A.madeOf(pid), holderOf: (n) => A.holderOf(n),
      on: () => !!W.WORLD.apps, ios: () => !!W.WORLD.appsIos, pub: () => !!W.WORLD.appsPub }); }
    return this.apps;
  }
  voiceReg() {
    if (!this.voice) this.voice = createVoice(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid), on: () => !!W.WORLD.voiceTurn,
      keys: () => ({ id: this.env && this.env.TURN_KEY_ID, token: this.env && this.env.TURN_KEY_API_TOKEN, stats: this.env && this.env.CF_ANALYTICS_TOKEN, account: this.env && this.env.CF_ACCOUNT_ID }) });      // (Worker secrets, never in here)
    return this.voice;
  }
  plaquesReg() {
    if (!this.plaques) this.plaques = createPlaques(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid),
      on: () => !!W.WORLD.plaques });
    return this.plaques;
  }

  wearReg() {
    if (!this.wear) this.wear = createWear(doSql(this.sql), { sechOf: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid) });
    return this.wear;
  }

  // 🌍 today's counts (one row per UTC day; written at most every 50 requests or on a room's report)
  usageRow() {
    const day = W.dayOf(Date.now());
    if (!this.use || this.use.day !== day) {
      this.sql.exec("CREATE TABLE IF NOT EXISTS world_usage (day TEXT PRIMARY KEY, ws INTEGER, conn INTEGER, http INTEGER)");
      const r = this.sql.exec("SELECT * FROM world_usage WHERE day = ?", day).toArray()[0];
      this.use = r ? { day, ws: r.ws, conn: r.conn, http: r.http, dirty: 0 } : { day, ws: 0, conn: 0, http: 0, dirty: 0 };
      this.sql.exec("DELETE FROM world_usage WHERE day < ?", W.dayOf(Date.now() - 14 * 86400000));
    }
    return this.use;
  }
  // 🌍 step 5: the rooms' note saves today (their own table — the usage row's shape stays as it was)
  savesToday() {
    try {
      this.sql.exec("CREATE TABLE IF NOT EXISTS world_saves (day TEXT PRIMARY KEY, n INTEGER)");
      const r = this.sql.exec("SELECT n FROM world_saves WHERE day = ?", W.dayOf(Date.now())).toArray()[0];
      return r ? r.n : 0;
    } catch (_) { return 0; }
  }
  savesAdd(n) {
    try {
      this.sql.exec("CREATE TABLE IF NOT EXISTS world_saves (day TEXT PRIMARY KEY, n INTEGER)");
      this.sql.exec("INSERT INTO world_saves (day, n) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET n = n + excluded.n", W.dayOf(Date.now()), n);
    } catch (_) { /* best-effort */ }
  }
  usageAdd(ws, conn, http, flush) {
    try {
      const u = this.usageRow();
      u.ws += ws; u.conn += conn; u.http += http; u.dirty++;
      if (flush || u.dirty >= 50) {
        u.dirty = 0;
        this.sql.exec("INSERT INTO world_usage (day, ws, conn, http) VALUES (?, ?, ?, ?) ON CONFLICT (day) DO UPDATE SET ws = excluded.ws, conn = excluded.conn, http = excluded.http", u.day, u.ws, u.conn, u.http);
      }
    } catch (_) { /* best-effort */ }
  }

  clientIp(request) {
    return request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  }

  // Returns true if this IP is allowed to post `kind` now; records the hit.
  rateOk(ip, kind, gapMs, now) {
    const rec = this.ipHits.get(ip) || {};
    const last = rec[kind] || 0;
    if (now - last < gapMs) return false;
    rec[kind] = now;
    this.ipHits.set(ip, rec);
    return true;
  }

  async readBody(request, max) {
    try {
      const text = await request.text();
      if (text.length > (max || MAX_FRAME_BYTES)) return null;
      const obj = JSON.parse(text);
      return obj && typeof obj === "object" ? obj : null;
    } catch (_) {
      return null;
    }
  }

  async fetch(request) {
    this.ensureSchema();
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // 🌍 the free-plan budget (world.mjs): rooms report what they received; every HTTP request here counts too
    if (path === "/world/_count" && method === "POST") {
      const b = await this.readBody(request);
      this.usageAdd(Math.max(0, Number(b && b.ws) || 0), Math.max(0, Number(b && b.conn) || 0), 1, true);
      const sv = Math.max(0, Number(b && b.save) || 0);
      if (sv) this.savesAdd(sv);            // 🌍 step 5: the rooms' note saves (a separate free allowance: rows written)
      return corsJson({ ok: true });
    }
    this.usageAdd(0, 0, 1, false);
    if (path === "/world/usage") {
      const u = W.usageOf(Object.assign({}, this.usageRow(), { save: this.savesToday() }), Date.now());
      if (url.searchParams.get("text")) return new Response(W.usageText(u), { headers: { ...CORS_HEADERS, "content-type": "text/plain; charset=utf-8" } });
      return corsJson(u);
    }

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // 🪪 /acct/* — accounts, usernames, friends (accounts.mjs): more tables in this same global object
    if (path.startsWith("/acct/")) {
      let body = null;
      if (method === "GET") body = { n: url.searchParams.get("n"), pid: url.searchParams.get("pid") };
      else body = await this.readBody(request, 16 * 1024);
      const r = await this.accounts().handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }

    // 🎙️ /voice/* (voice.mjs): _turn comes from a Room only (the Worker below never passes it on), usage is numbers
    if (path === "/voice/_turn" && method === "POST") return corsJson(await this.voiceReg().credential(await this.readBody(request, 512)));
    if (path === "/voice/usage" && method === "GET") return corsJson(this.voiceReg().usage());

    // 👜 /wear/* — limited luxury pieces (wear.mjs): one more table in this same global object
    // 🏪 /shops/* — player-owned shops (shops.mjs): three more tables in this same global object
    if (path.startsWith("/shops/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 8 * 1024);
      const r = await this.shopsReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 🐓 /farm/* — her pen while she is offline (farmpens.mjs): one more small table in this same global object
    if (path.startsWith("/farm/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 1024);
      const r = await this.farmPensReg().handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }
    // 🌙 /moon/* — everybody's flag on the one moon (moon.mjs): one more small table in this same global object
    if (path.startsWith("/moon/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 1024);
      const r = await this.moonReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 🐾 /pets/* — typed pet names (petnames.mjs): two more small tables in this same global object
    if (path.startsWith("/pets/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 4 * 1024);
      const r = await this.petNamesReg().handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }
    // 🏛️ /civic/* — the elections + the town's mayor (civic.mjs): a few more tables in this same global object
    if (path.startsWith("/civic/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 2 * 1024);
      const r = await this.civicReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 📈 /stocks/* — players go public (stocks.mjs; WORLD.stocks): two more tables in this same global object
    if (path.startsWith("/stocks/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 2 * 1024);
      const r = await this.stocksReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 🕊️ /notes/* — a note in the Wall (notes.mjs): one more table; the owner's reading page is HTML behind NOTES_KEY
    if (path.startsWith("/notes/")) {
      let body = {}, form = null;
      if (method === "POST") {
        const raw = await request.text().catch(() => "");
        if (raw.length > 4 * 1024) return corsJson({ error: "big" }, 413);
        if (/application\/x-www-form-urlencoded/.test(request.headers.get("content-type") || "")) form = Object.fromEntries(new URLSearchParams(raw));
        else { try { body = JSON.parse(raw) || {}; } catch (e) { body = {}; } }
      }
      const r = await this.notesReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams), { "x-notes-key": request.headers.get("x-notes-key") || "" }, form);
      if (r.html) return new Response(r.html, { status: r.status, headers: NOTES_HTML });
      return path === "/notes/read" ? new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } }) : corsJson(r.body, r.status);
    }
    // 📺 /ads/* — players' ads in Times Square-ish (ads.mjs): one more table in this same global object
    if (path.startsWith("/ads/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 1024);
      const r = await this.adsReg().handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }
    // 📐 /ideas/* — what players do to everybody's town (ideas.mjs)
    if (path.startsWith("/ideas/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 6 * 1024);
      const r = await this.ideasReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 🪪 the public half of the relay's own key (relay-id.mjs), whatever the switches say
    if (path === PATHS.keys) return new Response(JSON.stringify(await this.relayId().keys()), { headers: { ...CORS_HEADERS, "content-type": "application/json", "cache-control": "public, max-age=60" } });
    // ✍️ /appsai/* — "Describe it" (appsai.mjs): a sentence and at most one app of 24 KB
    if (path.startsWith("/appsai/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 80 * 1024);
      const r = await this.appsAiReg().handle(path, method, body, this.clientIp(request), url.search);
      return corsJson(r.body, r.status);
    }
    // 🌳 /apps/* — the Grove (apps.mjs): an app is up to 24 KB of text, a letter up to 3 bytes
    if (path.startsWith("/apps/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 80 * 1024);
      const r = await this.appsReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    // 🏷️ /plaques/* — names on buildings (plaques.mjs): one more table in this same global object
    if (path.startsWith("/plaques/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 2 * 1024);
      const r = await this.plaquesReg().handle(path, method, body, this.clientIp(request), Object.fromEntries(url.searchParams));
      return corsJson(r.body, r.status);
    }
    if (path.startsWith("/wear/")) {
      const body = method === "GET" ? {} : await this.readBody(request, 4 * 1024);
      const r = await this.wearReg().handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }

    // 🏘️ /homes/* — the property registry (homes.mjs): one more table in this same global object
    if (path.startsWith("/homes/")) {
      if (!this.homes) this.homes = createHomes(sqlStore(this.sql), { acctSech: (pid) => this.accounts().sechOf(pid), nameOf: (pid) => this.accounts().nameOf(pid) });
      let body = null;
      if (method === "GET") body = { town: url.searchParams.get("town") };
      else body = await this.readBody(request);
      const r = await this.homes.handle(path, method, body, this.clientIp(request));
      return corsJson(r.body, r.status);
    }

    if (path === "/board/wanted") {
      if (method === "GET") return this.getWanted();
      if (method === "POST") return this.postWanted(request);
      return corsJson({ error: "method not allowed" }, 405);
    }
    if (path === "/board/score" && method === "POST") {
      return this.postScore(request);
    }
    if (path === "/board/scores" && method === "GET") {
      return this.getScores();
    }
    return corsJson({ error: "not found" }, 404);
  }

  getWanted() {
    const rows = this.sql
      .exec(
        "SELECT name, charges, ts FROM wanted ORDER BY ts DESC, rowid DESC LIMIT ?",
        WANTED_GET
      )
      .toArray();
    const list = rows.map((r) => ({
      name: r.name,
      charges: safeParseCharges(r.charges),
      ts: r.ts,
    }));
    return corsJson({ list });
  }

  async postWanted(request) {
    const body = await this.readBody(request);
    if (!body || !validName(body.name)) {
      return corsJson({ error: "bad request" }, 400);
    }
    const ip = this.clientIp(request);
    const now = Date.now();
    if (!this.rateOk(ip, "wanted", WANTED_MIN_GAP_MS, now)) {
      return corsJson({ error: "rate limited" }, 429);
    }
    const charges = sanitizeCharges(body.charges);
    this.sql.exec(
      "INSERT INTO wanted (ts, name, charges) VALUES (?, ?, ?)",
      now,
      body.name,
      JSON.stringify(charges)
    );
    // Retain only the newest WANTED_KEEP posters.
    this.sql.exec(
      "DELETE FROM wanted WHERE rowid NOT IN (SELECT rowid FROM wanted ORDER BY ts DESC, rowid DESC LIMIT ?)",
      WANTED_KEEP
    );
    return corsJson(null, 204);
  }

  async postScore(request) {
    const body = await this.readBody(request);
    if (!body || !validName(body.name)) {
      return corsJson({ error: "bad request" }, 400);
    }
    const ip = this.clientIp(request);
    const now = Date.now();
    if (!this.rateOk(ip, "score", SCORE_MIN_GAP_MS, now)) {
      return corsJson({ error: "rate limited" }, 429);
    }
    const score = clampScore(body.score);
    const day = utcDay(now);
    // Best score per name per UTC day.
    this.sql.exec(
      "INSERT INTO scores (day, name, score) VALUES (?, ?, ?) " +
        "ON CONFLICT (day, name) DO UPDATE SET score = MAX(score, excluded.score)",
      day,
      body.name,
      score
    );
    return corsJson(null, 204);
  }

  getScores() {
    const day = utcDay();
    const rows = this.sql
      .exec(
        "SELECT name, score FROM scores WHERE day = ? ORDER BY score DESC LIMIT ?",
        day,
        SCORES_GET
      )
      .toArray();
    const list = rows.map((r) => ({ name: r.name, score: r.score }));
    return corsJson({ day, list });
  }
}

function safeParseCharges(raw) {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch (_) {
    return [];
  }
}

// --- Worker entrypoint: route GET /room/<ID> to the room's DO --------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean); // ["room","<ID>"]

    // Async board (phase 2): everything under /board/* → the single global
    // Board Durable Object. Handles GET/POST + OPTIONS preflight itself.
    // 🌍 /world/config — the kill switches + the server's clock, answered by the Worker itself (no Durable Object, so
    // it still answers when the Durable Objects are over the free daily allowance)
    if (url.pathname === "/world/config") {
      return new Response(JSON.stringify({ world: W.WORLD, st: Date.now() }), { headers: { ...CORS_HEADERS, "content-type": "application/json", "cache-control": "no-store" } });
    }
    // 🪪 who the relay is, for Anthropic's sign-in (relay-id.mjs): the card is answered here, the public key by the Board that has the private one
    if (request.method === "GET" && url.pathname === PATHS.card) return new Response(JSON.stringify(card()), { headers: { ...CORS_HEADERS, "content-type": "application/json", "cache-control": "public, max-age=300" } });
    if (request.method === "GET" && url.pathname === PATHS.keys) return env.BOARD.get(env.BOARD.idFromName("global")).fetch(request);
    if (url.pathname === "/world/usage") {
      try {
        const r = await env.BOARD.get(env.BOARD.idFromName("global")).fetch(request);
        if (r.status >= 500) throw new Error("board " + r.status);
        return r;
      } catch (e) {
        // the Durable Objects refused: almost always the free daily allowance — online play rests until midnight UTC
        const now = Date.now();
        const reset = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1);
        return new Response(JSON.stringify({ resting: 1, resetAt: reset, why: String(e && e.message || e).slice(0, 120) }), { status: 503, headers: { ...CORS_HEADERS, "content-type": "application/json" } });
      }
    }

    if (request.method === "GET" && url.pathname === "/voice/usage") return env.BOARD.get(env.BOARD.idFromName("global")).fetch(request);      // 🎙️ (this one path of /voice/ only)
    if (parts[0] === "board" || parts[0] === "homes" || parts[0] === "acct" || parts[0] === "wear" || parts[0] === "shops" || parts[0] === "plaques" || parts[0] === "ads" || parts[0] === "ideas" || parts[0] === "apps" || parts[0] === "appsai" || parts[0] === "notes" || parts[0] === "stocks" || parts[0] === "civic" || parts[0] === "pets" || parts[0] === "farm" || parts[0] === "moon") {
      const id = env.BOARD.idFromName("global");
      const stub = env.BOARD.get(id);
      return stub.fetch(request);
    }

    if (request.method === "GET" && parts.length === 2 && parts[0] === "room") {
      const room = sanitizeRoom(parts[1]);
      if (!room) return new Response("bad room id", { status: 400 });

      const upgrade = request.headers.get("Upgrade");
      if (!upgrade || upgrade.toLowerCase() !== "websocket") {
        return new Response("expected websocket upgrade", { status: 426 });
      }

      const id = env.ROOMS.idFromName(room);
      const stub = env.ROOMS.get(id);
      return stub.fetch(request);
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return new Response("Shared Road relay OK\n", {
        headers: { "content-type": "text/plain" },
      });
    }

    return new Response("not found", { status: 404 });
  },
};
