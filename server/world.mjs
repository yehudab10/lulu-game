// Shared Road — 🌍 ONE SHARED WORLD, the wire (ci/oneserver; the owner approved the plan 2026-11-27: "Go ahead with
// this" — AGENTS.md golden rule 3, fourth exception; 3d/docs/oneserver-plan.md). Used by BOTH relays (mp-worker.js's
// Room + local-relay.js) so they can't drift. Everything here is ADDITIVE: old clients ignore the new fields and never
// send the new message.
//
//  STEP 1 — ONE CLOCK: the hello (`h`) and the pong (`po`) carry `st` = the server's milliseconds; a pong echoes the
//   ping's `n`. Clients estimate the server clock from their fastest round trips (3d/js/core/worldclock.js).
//  STEP 2 — RELIABLE EVENTS + SERVER TIMESTAMPS: every passed-on state (`s`) carries `st` (when the relay got it);
//   a new message `r` = { id, k, d } (≤ 512 bytes, ≤ 4 a second per player) is passed on ONCE as
//   { t: "r", from, id, k, d, st }, acknowledged to the sender ({ t: "ra", id, st }), and the room keeps the last 32 for
//   20 s so a player who arrives late (or reconnects) gets them in her hello (`h.r`). Receivers drop duplicates by
//   from + id.
//  KILL SWITCHES: `WORLD` below, served (with the server time) at GET /world/config — a game only uses a step whose flag
//   is on. Off = today's behaviour. A flag changes with a one-line deploy.
//  THE FREE-PLAN BUDGET: rooms count what they receive and tell the Board now and then; GET /world/usage (?text=1 for a
//   sentence) says how much of today's free allowance is used; when the Durable Objects are over it, /world/usage
//   answers 503 { resting: 1 } so a game can say "online is resting until midnight UTC" instead of failing silently.

export const WORLD = { v: 1, clock: 1, reliable: 1, place: 1, claims: 1, memory: 1, shops: 1, plaques: 1, petnames: 1, farmpens: 1, civic: 1, stocks: 1, notes: 1, plaw: 1, ideas: 1, ideaMates: 1, ads: 1, apps: 1, appsIos: 1, appsPub: 1, appsAi: 1, appsAiAds: 1, appsAiWebAds: 0, appsAiSsv: 0, voiceTurn: 1, moon: 1, moonjars: 2, moontown: 1 };   // moontown: 1 — everybody's things in the one street up there (moontown.mjs, ci/moon-w): needs moon: 1; deployed OFF, then ON 2026-12-27   // moonjars: 2 = on, for the website only (0 = off; never 1: copies of the game from before 2026-12-27, the iPhone app's too, know only 1) — a message in a jar, typed notes on the moon (moonjars.mjs, ci/moon-s): the coordinator deploys it OFF first   // moon: everybody's flags on the one moon (moon.mjs, ci/moon-s): deployed OFF first, then on, 2026-12-27   // voiceTurn: ci/voice's helper-server credentials (voice.mjs): deployed OFF first, then on, 2026-12-27; 0 = friends' voices only go straight from browser to browser   // appsAi…: "Describe it" (appsai.mjs, ci/appdescribe): the whole of it · an ad for more builds in the iPhone app · on the website · only on Google's own word — all four ship 0, and without the ids of the relay's sign-in (appsai-model.mjs) it is off anyway   // apps: the Grove (apps.mjs, ci/appstore-grove) · appsIos: in the iPhone app too · appsPub: new apps may be sent in — all three ship 0   // ideaMates: two players behind one idea (ideas.mjs › PARTNERS, ci/bigidea): deployed OFF first, then on, 2026-12-22   // ideas: 0 — ci/works' /ideas/* (ideas.mjs, roadmap 88): deployed OFF first, then on, 2026-12-22   // place: 1 — the owner approved step 3 on the Free plan, 2026-11-27 · claims + memory: on 2026-11-29 (steps 4 + 5, after ci/friends' client landed) · shops: ci/playershops' /shops/* (shops.mjs)   // plaques: ci/power-server's /plaques/* (plaques.mjs — roadmap 58, owner-approved 2026-12-06)   // civic: ci/careers-mayor's /civic/* (civic.mjs — roadmap 64 stage 4: one mayor per town; ON 2026-12-20 — the coordinator, under golden rule 3 › STANDING APPROVAL, after the client landed)   // plaw: ci/careers part 4's ⚖️ Player law (/civic/plaw/* in civic.mjs — plan §8 + §19.2: reports + pauses for player officials; 0 = every game keeps heavy actions OFF) — deployed OFF first, the coordinator switches it on   // stocks: ci/stocks' /stocks/* (stocks.mjs — roadmap 74 C stage 2: players go public; ON 2026-12-21 — the coordinator, under golden rule 3 › STANDING APPROVAL, after three independent attack rounds)   // notes: ci/kotel's /notes/* (notes.mjs — roadmap 83, a note in the Wall; the owner's own word 2026-12-21; ships 0 — the coordinator deploys OFF, checks, then turns it on in the SAME push that turns the game's sending on + privacy.html) · ads: 0 — ci/adspend's /ads/* (ads.mjs, roadmap 85 B): the coordinator deploys it, then turns it on

export const REL = { maxBytes: 512, perSec: 4, keep: 32, keepMs: 20000 };
export const FREE = { doRequests: 100000, workerRequests: 100000, wsRatio: 20, rowsWritten: 100000 };
const ID_RE = /^[A-Za-z0-9]{1,16}$/;
const K_RE = /^[a-z0-9_]{1,12}$/;
const N_RE = /^[A-Za-z0-9]{1,12}$/;

/** The pong for a ping (step 1). */
export function pong(msg, now) {
  const o = { t: "po", st: now };
  if (msg && typeof msg.n === "string" && N_RE.test(msg.n)) o.n = msg.n;
  return o;
}

/** A reliable event from a client → the clean event, or null (dropped). */
export function cleanEvent(msg, fromId, now) {
  if (!WORLD.reliable || !msg || !ID_RE.test(msg.id) || !K_RE.test(msg.k)) return null;
  const d = msg.d == null ? null : msg.d;
  if (d !== null && (typeof d !== "object" || Array.isArray(d))) return null;
  const ev = { t: "r", from: fromId, id: msg.id, k: msg.k, d, st: now };
  if (JSON.stringify(ev).length > REL.maxBytes + 64) return null;
  return ev;
}

/** Per-socket limit for reliable events: ≤ REL.perSec in any 1 s window. `slot` is any object kept with the socket. */
export function relAllowed(slot, now) {
  if (!slot.rw || now - slot.rw.at >= 1000) slot.rw = { at: now, n: 0 };
  if (slot.rw.n >= REL.perSec) return false;
  slot.rw.n++;
  return true;
}

/** The room's memory of recent events (in memory: a room with players in it doesn't hibernate). */
export function remember(list, ev) {
  list.push(ev);
  while (list.length > REL.keep) list.shift();
}
export function recent(list, now) {
  while (list.length && now - list[0].st > REL.keepMs) list.shift();
  return list.slice();
}

/** The free-plan estimate from the day's counts. */
export function usageOf(row, now) {
  const r = row || { day: dayOf(now), ws: 0, conn: 0, http: 0 };
  const doReq = Math.round(r.conn + r.ws / FREE.wsRatio + r.http);
  const wkReq = r.conn + r.http;
  const saves = r.save || 0;                          // 🌍 step 5: the rooms' note saves (rows written — their own allowance)
  const pct = Math.max(doReq / FREE.doRequests, wkReq / FREE.workerRequests, saves / FREE.rowsWritten) * 100;
  const reset = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1);
  return { day: r.day, wsMessages: r.ws, connections: r.conn, httpRequests: r.http, doRequests: doReq, workerRequests: wkReq,
    freeDoRequests: FREE.doRequests, freeWorkerRequests: FREE.workerRequests, roomSaves: saves, freeRowsWritten: FREE.rowsWritten, pct: Math.round(pct * 10) / 10,
    playerHours: Math.round(r.ws / 18000 * 10) / 10, resetAt: reset, resetInMin: Math.round((reset - now) / 60000) };
}
export const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
export function usageText(u) {
  const h = Math.floor(u.resetInMin / 60), m = u.resetInMin % 60;
  return `Today (UTC ${u.day}): about ${u.pct} % of the free daily allowance is used ` +
    `(${u.doRequests.toLocaleString("en-US")} of ${u.freeDoRequests.toLocaleString("en-US")} relay requests; ` +
    `about ${u.playerHours} player-hours of online play${u.roomSaves ? `; ${u.roomSaves.toLocaleString("en-US")} room-memory saves of ${u.freeRowsWritten.toLocaleString("en-US")}` : ""}). It resets in ${h} h ${m} min (midnight UTC).\n`;
}

// ── STEP 3 — ROOMS BY PLACE (built; NOT to be used on the Free plan — the owner switches to Paid first) ──
// Place rooms are named "W…" (a lap segment, a town, JFK, a rest area, a building). They hold PLACE.cap players (40,
// then the game opens "…B"); a join with { lo: 1 } is a LISTENER: it gets everything said in the room, says nothing,
// isn't announced or listed and doesn't count toward the cap (≤ PLACE.listenCap) — a game near a segment boundary
// listens to the next one, so crossing it has no blink. Listening costs nothing (messages out are free).
export const PLACE = { cap: 40, listenCap: 40 };
export const isPlaceRoom = (room) => /^W[A-Z0-9]{1,11}$/.test(String(room || ""));
export const capFor = (room, legacyCap) => (isPlaceRoom(room) ? PLACE.cap : legacyCap);

// ── STEPS 4 + 5 — CLAIMS + ROOM MEMORY (ci/oneserver-claims; the owner wants the world shared "as much as possible",
// 2026-11-29 — inside the fourth exception). Both live in the place room a player is already in: no new connection, no
// Board call. The relay only referees "who's first" and keeps small notes — coins / pay splits stay the game's rules.
//
//  CLAIMS (flag `claims`) — "this is mine", first one wins:
//   client → { t: "c", k, op: "take" | "hold" | "drop", d?, ttl?, s? }      (s = her page's claim secret, never echoed)
//   sender ← { t: "ca", k, op, ok, by, until, st }        the room ← { t: "c", k, by, d, until, st } when it changes
//   A claim lasts ttl (≤ 60 s; "hold" renews it). When its holder leaves the room it ends 20 s later (the grace) unless
//   she takes it back — from a reload or another connection — with the same secret. by = null in a change = freed.
//   In memory only: a room that restarts just frees everything (harmless).
//  ROOM MEMORY (flag `memory`) — small notes a room keeps after everyone leaves:
//   client → { t: "m", k, d, ttl?, s? } set / replace · { t: "m", k, x: 1, s? } clear
//   sender ← { t: "ma", k, ok, st }        the room ← { t: "m", k, d, by, until, st } (d = null: cleared)
//   ≤ 30 min each; cleared by the setter (same secret), by anyone if d.open is 1, or by the clock. Saved as ONE storage
//   value per room (the whole list, ≤ 64 × 256 B), at most 120 saves an hour per room (past that: memory only).
//  Both are in the hello: h.c (live claims) and h.m (live notes). Old clients never send c / m and ignore them.
export const CLAIM = { maxTtl: 60000, defTtl: 30000, grace: 20000, perPlayer: 8, perSec: 4, maxBytes: 256 };
export const MEM = { maxTtl: 1800000, defTtl: 600000, perPlayer: 10, perMin: 6, perRoom: 64, maxBytes: 256, savesPerHour: 120 };
const CK_RE = /^[a-z0-9:_]{1,32}$/;
const SEC_RE = /^[A-Za-z0-9]{8,32}$/;
function cleanD(d, max) {
  if (d == null) return { ok: true, d: null };
  if (typeof d !== "object" || Array.isArray(d)) return { ok: false };
  try { if (JSON.stringify(d).length > max) return { ok: false }; } catch (_) { return { ok: false }; }
  return { ok: true, d };
}
const ttlOf = (v, def, max) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(max, Math.round(n)) : def; };

/** One room's claims + notes. `who` = { id (relay id), slot (an object kept with the socket) }. Pure: no I/O — the
 *  relay saves `dumpMarks()` when a result says `save`, and gives `loadMarks()` what it saved. */
export class RoomWorld {
  constructor() { this.claims = new Map(); this.marks = new Map(); this.saves = { at: 0, n: 0 }; this.pending = false; }

  // ── claims ──
  sweepClaims(now) { for (const [k, c] of this.claims) if (c.until <= now) this.claims.delete(k); }
  claimsList(now) { this.sweepClaims(now); return [...this.claims].map(([k, c]) => ({ k, by: c.by, d: c.d, until: c.until })); }
  /** → { reply, change } (change = the message for the rest of the room, or null) — or null (dropped). */
  claim(msg, who, now) {
    if (!WORLD.claims || !msg || !CK_RE.test(msg.k) || !["take", "hold", "drop"].includes(msg.op)) return null;
    const sl = who.slot.cw = who.slot.cw && now - who.slot.cw.at < 1000 ? who.slot.cw : { at: now, n: 0 };
    if (sl.n >= CLAIM.perSec) return null;
    sl.n++;
    const cd = cleanD(msg.d, CLAIM.maxBytes);
    if (!cd.ok) return null;
    const sec = typeof msg.s === "string" && SEC_RE.test(msg.s) ? msg.s : null;
    this.sweepClaims(now);
    const k = msg.k, c = this.claims.get(k);
    const mine = c && (c.by === who.id || (sec && c.sec === sec));
    const reply = (ok) => { const x = this.claims.get(k); return { t: "ca", k, op: msg.op, ok, by: x ? x.by : null, until: x ? x.until : 0, st: now }; };
    if (msg.op === "drop") {
      if (!mine) return { reply: reply(false), change: null };
      this.claims.delete(k);
      return { reply: reply(true), change: { t: "c", k, by: null, d: null, until: 0, st: now } };
    }
    if (msg.op === "hold" && !mine) return { reply: reply(false), change: null };
    if (c && !mine) return { reply: reply(false), change: null };
    if (!c) {
      let held = 0;
      for (const x of this.claims.values()) if (x.by === who.id || (sec && x.sec === sec)) held++;
      if (held >= CLAIM.perPlayer) return { reply: reply(false), change: null };
    }
    const until = now + ttlOf(msg.ttl, CLAIM.defTtl, CLAIM.maxTtl);
    this.claims.set(k, { by: who.id, sec: sec || (c && c.sec) || null, d: cd.d, until, gone: 0 });
    return { reply: reply(true), change: { t: "c", k, by: who.id, d: cd.d, until, st: now } };
  }
  /** Her socket left the room: her claims end after the grace (unless she takes them back). → changes to broadcast. */
  left(id, now) {
    const out = [];
    for (const [k, c] of this.claims) {
      if (c.by !== id || c.gone) continue;
      c.gone = now; c.until = Math.min(c.until, now + CLAIM.grace);
      out.push({ t: "c", k, by: c.by, d: c.d, until: c.until, st: now });
    }
    return out;
  }

  // ── room memory ──
  loadMarks(list, now) {
    this.marks.clear();
    for (const m of Array.isArray(list) ? list : []) if (m && CK_RE.test(m.k) && m.until > now) this.marks.set(m.k, m);
  }
  dumpMarks() { return [...this.marks.values()]; }
  sweepMarks(now) { let n = 0; for (const [k, m] of this.marks) if (m.until <= now) { this.marks.delete(k); n++; } return n; }
  marksList(now) { this.sweepMarks(now); return [...this.marks.values()].map((m) => ({ k: m.k, d: m.d, by: m.by, until: m.until })); }
  /** → { reply, change, save } — or null (dropped). `save` = write dumpMarks() now (within the per-hour cap). */
  mark(msg, who, now) {
    if (!WORLD.memory || !msg || !CK_RE.test(msg.k)) return null;
    const sl = who.slot.mw = who.slot.mw && now - who.slot.mw.at < 60000 ? who.slot.mw : { at: now, n: 0 };
    if (sl.n >= MEM.perMin) return null;
    const clear = msg.x === 1;
    const cd = clear ? { ok: true, d: null } : cleanD(msg.d, MEM.maxBytes);
    if (!cd.ok || (!clear && !cd.d)) return null;
    sl.n++;
    const sec = typeof msg.s === "string" && SEC_RE.test(msg.s) ? msg.s : null;
    this.sweepMarks(now);
    const k = msg.k, m = this.marks.get(k);
    const owner = (x) => x.by === who.id || (sec && x.sec === sec);
    const reply = (ok) => ({ t: "ma", k, ok, st: now });
    if (m && !owner(m) && !(m.d && m.d.open === 1)) return { reply: reply(false), change: null, save: false };
    if (clear) {
      if (!m) return { reply: reply(true), change: null, save: false };
      this.marks.delete(k);
      return { reply: reply(true), change: { t: "m", k, d: null, by: who.id, until: 0, st: now }, save: this.saveOk(now) };
    }
    if (!m) {
      let mineN = 0;
      for (const x of this.marks.values()) if (owner(x)) mineN++;
      if (mineN >= MEM.perPlayer) return { reply: reply(false), change: null, save: false };
      if (this.marks.size >= MEM.perRoom) {           // full: the note closest to running out makes room
        let soon = null;
        for (const x of this.marks.values()) if (!soon || x.until < soon.until) soon = x;
        this.marks.delete(soon.k);
      }
    }
    const until = now + ttlOf(msg.ttl, MEM.defTtl, MEM.maxTtl);
    this.marks.set(k, { k, d: cd.d, by: who.id, sec: sec || (m && m.sec) || null, until });
    return { reply: reply(true), change: { t: "m", k, d: cd.d, by: who.id, until, st: now }, save: this.saveOk(now) };
  }
  /** ≤ MEM.savesPerHour saves an hour; a skipped save stays pending and goes with the next allowed one. */
  saveOk(now) {
    if (now - this.saves.at >= 3600000) this.saves = { at: now, n: 0 };
    if (this.saves.n >= MEM.savesPerHour) { this.pending = true; return false; }
    this.saves.n++; this.pending = false;
    return true;
  }
}
