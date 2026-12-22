// Shared Road — 🏛️ CIVIC: ONE MAYOR PER TOWN FOR THE WHOLE WORLD (roadmap 64 stage 4, ci/careers-mayor; the plan:
// 3d/docs/next/ci-careers.md §6.7 + §11 — the owner approved the plan and its server work on 2026-12-07, "Yes approve
// all 19"; golden rule 3: each DEPLOY is still announced to the owner before and after, and this file is NOT deployed
// by the branch that wrote it).
//
// ADDITIVE like /plaques/*: new HTTP endpoints under /civic/* on the existing global Board object + a few small tables;
// nothing that exists changes shape; an old client never calls it; a new client against an old server gets a 404 on
// /civic/config and keeps the election in her own town (careers/election.js — the plan's "without the server, stage
// 4's mayor stays the NPC"). KILL SWITCH: world.mjs › WORLD.civic (off: /civic/config says { off: 1 } and every call is
// refused → every game goes back to its own town's election at once; nothing a player owns is touched).
//
// The RULES are the game's, imported: 3d/js/features/careers/vote.js (the term's calendar with Shabbos / Yom Tov, filing,
// the NPC voters' seeded formula, the 50/50 tally with the shrink under 20 voters, term limits, recall, decrees) and
// roles/mayor.js (the NPC slates, the slogans, the decree table). So the NPC half of every vote is computed HERE from the
// same file the game runs, seeded by the town + the term: every player sees one result.
//
// What it keeps (no IP, nothing about a person beyond her random player id and her username as the game already shows it):
//   civic_cands   (town, term, owner, slogan, filedAt, boost)   a filing; boost = her campaign numbers, cleaned to the bands
//   civic_votes   (town, term, voter, cand)                     ONE row per voter per town per term
//   civic_terms   (town, term, result, countedAt)               the count, once (JSON: order + whole percents + the winner)
//   civic_office  (town, term, owner, inRow, removed, why)      who holds the office in a term (a player; none = the NPC)
//   civic_decrees (town, week, id, by, at)                      the decree of the week (one per town per real week)
//   civic_recall  (town, term, voter)                           recall signatures (voters of the term she won)
//   civic_reports (target, town, term, action, by, at)          🚩 on an official action (3 different accounts in 7 days = paused)
//   civic_plaw    (aid, actor, kind, role, at, target)                ⚖️ PLAYER LAW (stage 5, ci/careers part 4): a heavy action an
//                                                               official ASKED for (an arrest, a prosecution, a verdict) — the
//                                                               target's game checks it here (who asked, paused?) and reports it
//                                                               by its aid; behind its OWN switch `opts.plawOn` (WORLD.plaw)
//   civic_policy  (town, term, policy, by, at)                  THE MAYOR GOVERNS: her budget + levers (policy.js cleans them
//                                                               into their bands) — the town's shared policy for everyone there
// Limits (technical, golden rule 14 keeps them): one write per writeGapMs per account + ipGapMs per IP; a username; NO
// account-age gate — you run and vote where you LIVE (`opts.residentOf`: a home in the world-wide property registry in
// that town; else the lease / room her game reports). Her campaign numbers, her record (`marks`) and her crooked moves
// (graft.js: bought votes, a forged sheet, a smear, the clerk — each found or not at the count, seeded) are clamped to the
// formula's bands: a lying client gets the cap, never more, and never touches another player's vote. Coins never move here: the filing fee is paid on her phone AFTER the relay said yes (a filing that
// wasn't paid for is withdrawn by the client within releaseMs, like a plaque).
//
// MESSAGE COST (the Free plan): a filing, a vote, a decree = one request each (a handful per player a term); her campaign
// numbers ≤ one write per effortGapMs (after a round); the state of a town = one GET when she enters it (cacheable for
// stateMaxAge s). Titles ("Mayor") are read from here by the client (/civic/state) — nothing rides the room's messages.
import * as V from "../3d/js/features/careers/vote.js";
import * as P from "../3d/js/features/careers/policy.js";
import * as G from "../3d/js/features/careers/graft.js";
import { SLATE, SLOGANS, DECREES } from "../3d/js/features/careers/roles/mayor.js";

export const CONFIG = {
  v: 1,
  // (golden rule 14, the owner 2026-12-20: no account-age gates — you run and vote where you LIVE: a home in the world-wide
  //  property registry (homes.mjs) in that town, or a lease / a room her game says she holds there)
  max: V.FILE.max,              // candidates a town a term (first come)
  releaseMs: 60 * 1000,         // a filing the client couldn't pay for: withdrawn within this
  effortGapMs: 10 * 60 * 1000,  // her campaign numbers: one write per this
  reportsToPause: 3, reportDays: 7, pauseDays: 3,
  // ⚖️ Player law (plan §8.1 rule 4 + §19.2): ≤ plawPerDay heavy actions a rolling day per official; an aid answers a check for
  // plawCheckMs (the target's game asks right away), and can be reported for reportDays
  plawPerDay: 3, plawCheckMs: 3 * 60 * 1000,
  stateMaxAge: 120,
  writeGapMs: 600, ipGapMs: 200,
};
const PID_RE = /^[A-Z2-7]{16}$/;
const AID_RE = /^[A-Z2-7]{12}$/;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const PLAW_KINDS = ["arrest", "prosecute", "judge"];
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const TOWNS = Object.keys(SLATE);
const DAY = V.DAY;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, Number(x) || 0));
/** A candidate's numbers from her client, made safe: the formula's own bands (a lying client gets the cap, never more). */
export function cleanBoost(b) {
  const o = b && typeof b === "object" ? b : {};
  const f = o.facts && typeof o.facts === "object" ? o.facts : {};
  return { moves: G.cleanMoves(o.moves), exposed: typeof o.exposed === "string" && /^[a-z]{1,16}$/.test(o.exposed) ? o.exposed : "",
    marks: Array.isArray(o.marks) ? [...new Set(o.marks.filter((m) => ["warrant", "convicted", "judge", "removed", "fraud"].includes(m)))] : [],
    effort: V.cleanEffort(o.effort), rung: clamp(o.rung, 0, 5) | 0, endorse: clamp(o.endorse, 0, ENDORSE_MAX) | 0, against: clamp(o.against, 0, ENDORSE_MAX) | 0,
    facts: { trusted: clamp(f.trusted, 0, 3) | 0, generous: clamp(f.generous, 0, 3) | 0, crooked: clamp(f.crooked, 0, 3) | 0, wild: clamp(f.wild, 0, 3) | 0, feared: clamp(f.feared, 0, 3) | 0 } };
}
const ENDORSE_MAX = 4;

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), residentOf(pid, town) → bool, on() → bool (the kill switch), clock, config, holy(di) } */
export function createCivic(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const holy = opts.holy || V.holyDay;
  const hits = new Map();
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS civic_cands (town TEXT, term INTEGER, owner TEXT, slogan INTEGER, filedAt INTEGER, boost TEXT DEFAULT '', boostAt INTEGER DEFAULT 0, PRIMARY KEY (town, term, owner))");
    q("CREATE TABLE IF NOT EXISTS civic_votes (town TEXT, term INTEGER, voter TEXT, cand TEXT, at INTEGER, PRIMARY KEY (town, term, voter))");
    q("CREATE TABLE IF NOT EXISTS civic_terms (town TEXT, term INTEGER, result TEXT, countedAt INTEGER, PRIMARY KEY (town, term))");
    q("CREATE TABLE IF NOT EXISTS civic_office (town TEXT, term INTEGER, owner TEXT, inRow INTEGER, removed INTEGER DEFAULT 0, why TEXT DEFAULT '', PRIMARY KEY (town, term))");
    q("CREATE TABLE IF NOT EXISTS civic_decrees (town TEXT, week INTEGER, id TEXT, by TEXT, at INTEGER, PRIMARY KEY (town, week))");
    q("CREATE TABLE IF NOT EXISTS civic_recall (town TEXT, term INTEGER, voter TEXT, PRIMARY KEY (town, term, voter))");
    q("CREATE TABLE IF NOT EXISTS civic_reports (target TEXT, town TEXT, term INTEGER, action TEXT, by TEXT, at INTEGER)");
    q("CREATE TABLE IF NOT EXISTS civic_policy (town TEXT, term INTEGER, policy TEXT, by TEXT, at INTEGER, PRIMARY KEY (town, term))");
    q("CREATE INDEX IF NOT EXISTS civic_votes_tt ON civic_votes (town, term)");
    q("CREATE INDEX IF NOT EXISTS civic_reports_t ON civic_reports (target, at)");
    q("CREATE TABLE IF NOT EXISTS civic_plaw (aid TEXT PRIMARY KEY, actor TEXT, kind TEXT, role TEXT, at INTEGER, target TEXT DEFAULT '')");
    q("CREATE INDEX IF NOT EXISTS civic_plaw_a ON civic_plaw (actor, at)");
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (now >= last && now - last < gap) return false;        // (a clock that stepped back — a test's — never locks anyone out)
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
  /** Does she live in `town`? The property registry first (verified), else what her game says (a lease, a room). */
  const resident = (pid, town, body) => { try { if (opts.residentOf && opts.residentOf(pid, town)) return true; } catch (e) { /* */ } return !!(body && body.residence && ["home", "lease", "room"].includes(body.residence.kind) && body.residence.town === town); };
  const ok = (b) => ({ status: 200, body: b });
  const no = (why, extra = {}) => ok(Object.assign({ ok: false, why }, extra));
  const nameOf = (pid) => (opts.nameOf && opts.nameOf(pid)) || "a player";
  /** The world date (New York's) as { di, hour } for `now`. */
  function nyPos(now) {
    let p = null;
    try {
      const F = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });
      p = {}; for (const x of F.formatToParts(new Date(now))) p[x.type] = +x.value;
    } catch (e) { p = null; }
    if (!p || !p.year) { const d = new Date(now); return { di: Math.floor(now / DAY), hour: d.getUTCHours() }; }
    return { di: Math.floor(Date.UTC(p.year, p.month - 1, p.day) / DAY), hour: (p.hour % 24) + (p.minute || 0) / 60 };
  }
  const posAt = (now) => V.termOf(nyPos(now), holy);
  // a candidate's PUBLIC id on a ballot: its filing order ("p1", "p2"…), never her player id
  const candsOf = (town, term) => q("SELECT * FROM civic_cands WHERE town = ? AND term = ? ORDER BY filedAt ASC, rowid ASC", town, term);
  const pubId = (rows, owner) => { const k = rows.findIndex((r) => r.owner === owner); return k >= 0 ? "p" + (k + 1) : null; };
  const officeOf = (town, term) => q("SELECT * FROM civic_office WHERE town = ? AND term = ?", town, term)[0] || null;
  const holder = (town, term) => { const o = officeOf(town, term); return o && !o.removed ? o : null; };
  const policyRow = (town, term) => { const r = q("SELECT policy FROM civic_policy WHERE town = ? AND term = ?", town, term)[0]; try { return r ? JSON.parse(r.policy) : null; } catch (e) { return null; } };
  function paused(owner, now) {
    const n = q("SELECT COUNT(DISTINCT by) AS n FROM civic_reports WHERE target = ? AND at > ?", owner, now - cfg.reportDays * DAY)[0];
    if (!n || n.n < cfg.reportsToPause) return false;
    const last = q("SELECT MAX(at) AS at FROM civic_reports WHERE target = ?", owner)[0];
    return !!(last && now - last.at < cfg.pauseDays * DAY);
  }
  /** THE COUNT of `term` in `town` (once; the same rules as the game's): the NPC slate + the players who filed, the votes. */
  function count(town, term, now) {
    const done = q("SELECT result FROM civic_terms WHERE town = ? AND term = ?", town, term)[0];
    if (done) { try { return JSON.parse(done.result); } catch (e) { return null; } }
    const rows = candsOf(town, term);
    const boosts = rows.map((r) => { let b = {}; try { b = JSON.parse(r.boost || "{}"); } catch (e) { b = {}; } return cleanBoost(b); });
    // the crooked moves (graft.js — the same rules as the game): each player's found or not at the count, seeded
    const found = boosts.map((b, k) => G.foundAt(b.moves, V.seedOf(`caught:${town}:${term}:p${k + 1}`), V.rng));
    const live = boosts.map((b, k) => (found[k] ? [] : b.moves));
    const cheater = G.npcCheat(SLATE[town] || [], V.seedOf(`cheat:${town}:${term}`), V.rng) || "";
    const exposed = boosts.some((b) => b.exposed && b.exposed === cheater) ? cheater : "";
    const smears = [].concat(...live).filter((m) => m === "smear").length;
    const cands = (SLATE[town] || []).map((n) => { const x = G.applyNpc({ id: n.id, kind: n.kind, filedAt: V.termStart(term) * DAY, effort: n.effort, facts: n.facts, rung: n.rung, scandals: 0 }, [], cheater, exposed); if (n.kind === "incumbent") x.scandals = (x.scandals | 0) + Math.min(2, smears); return x; });
    const off = holder(town, term), pol = off ? policyRow(town, term) : null;
    rows.forEach((r, k) => {
      if (found[k] === "sheet") return;                    // (a forged sheet: off the ballot)
      const c = boosts[k];
      const rec = off && off.owner === r.owner && pol ? P.mood(pol).mood : 0;          // (running as the mayor: her policy is her record)
      const row = { id: "p" + (k + 1), kind: "player", filedAt: r.filedAt, effort: c.effort, facts: c.facts, rung: c.rung, endorse: c.endorse + (rec >= 1.5 ? 1 : 0),
        against: c.against + c.marks.length + (found[k] ? 1 : 0) + (rec <= -1.5 ? 2 : rec <= -0.5 ? 1 : 0), scandals: 0 };
      cands.push(G.applyMine(row, live[k]));
    });
    const votes = {};
    for (const v of q("SELECT cand, COUNT(*) AS n FROM civic_votes WHERE town = ? AND term = ? GROUP BY cand", town, term)) votes[v.cand] = v.n;
    const r = V.tally(cands, votes, V.seedOf(`${town}:${term}`));
    const names = {};
    for (const n of SLATE[town] || []) names[n.id] = n.name;
    rows.forEach((x, k) => { names["p" + (k + 1)] = nameOf(x.owner); });
    const fraud = rows.map((x, k) => (found[k] ? "p" + (k + 1) : null)).filter(Boolean);
    const res = { term, town, winner: r.winner, order: r.order, pct: r.pct, tie: r.tie, voters: r.voters, names, fraud, cheater: exposed || "" };
    q("INSERT OR IGNORE INTO civic_terms (town, term, result, countedAt) VALUES (?, ?, ?, ?)", town, term, JSON.stringify(res), now);
    const win = /^p\d+$/.test(r.winner || "") ? rows[+r.winner.slice(1) - 1] : null;
    if (win) {
      const prev = officeOf(town, term);
      const inRow = prev && prev.owner === win.owner && !prev.removed ? (prev.inRow | 0) + 1 : 1;
      q("INSERT OR IGNORE INTO civic_office (town, term, owner, inRow, removed, why) VALUES (?, ?, ?, ?, 0, '')", town, term + 1, win.owner, inRow);
    }
    return res;
  }
  /** Count every finished term this town hasn't counted yet (a quiet relay counts on the next read). */
  function settle(town, now) {
    const p = posAt(now);
    const last = p.stage === "results" ? p.term : p.term - 1;
    for (let t = Math.max(0, last - 2); t <= last; t++) if (candsOf(town, t).length || t === last) count(town, t, now);
    return p;
  }

  async function handle(path, method, body, ip, query = {}) {
    const now = clock();
    const on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/civic/config" && !on) return ok({ v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };       // (off: not even the tables are made)
    schema();
    if (method === "GET" && path === "/civic/config") return ok({ v: cfg.v, plaw: opts.plawOn && opts.plawOn() ? 1 : 0, cfg: { towns: TOWNS, sigs: V.FILE.sigs, fee: V.FILE.fee, max: cfg.max, slogans: SLOGANS.length, decrees: DECREES.map((d) => d.id), levers: P.LEVERS, budget: P.BUDGET, moves: Object.keys(G.MOVES) } });
    if (method === "GET" && path === "/civic/state") {
      const town = String(query.town || "");
      if (!TOWNS.includes(town)) return { status: 400, body: { error: "bad town" } };
      const p = settle(town, now);
      const rows = candsOf(town, p.term);
      const off = holder(town, p.term);
      const dec = q("SELECT id, at FROM civic_decrees WHERE town = ? AND week = ?", town, V.weekOf(now))[0] || null;
      const lastRes = q("SELECT result FROM civic_terms WHERE town = ? AND term = ?", town, p.stage === "results" ? p.term : p.term - 1)[0];
      let result = null; try { result = lastRes ? JSON.parse(lastRes.result) : null; } catch (e) { result = null; }
      return ok({ term: p.term, day: p.day, stage: p.stage, vote: p.vote, fileEnd: p.fileEnd,
        cands: rows.map((r, k) => ({ id: "p" + (k + 1), name: nameOf(r.owner), slogan: r.slogan })),       // (names only: what the poster and the ballot show — plan §10 decision 19)
        mayor: off ? { name: nameOf(off.owner), inRow: off.inRow, paused: paused(off.owner, now) ? 1 : 0 } : null,
        decree: dec && off ? { id: dec.id } : null, result, maxAge: cfg.stateMaxAge,
        policy: off && policyRow(town, p.term) ? P.derived(policyRow(town, p.term)) : P.NEUTRAL });       // (the levers everyone in that town plays under — golden rule 11)
    }
    // ⚖️ PLAYER LAW — its own switch (both civic AND plaw on; off = { off: 1 }: every game keeps heavy actions off)
    const plawOn = opts.plawOn ? !!opts.plawOn() : false;
    if (path.startsWith("/civic/plaw/") && !plawOn) return ok({ ok: false, off: 1 });
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    if (path === "/civic/plaw/check") {     // the TARGET's game: who asked, are they paused right now? The first account to check an aid
      const aid = String(body.aid || "");     //  is its target for good: one aid is one action on one player (a replay elsewhere = "used")
      if (!AID_RE.test(aid)) return no("aid");
      const a = q("SELECT * FROM civic_plaw WHERE aid = ?", aid)[0];
      if (!a || now - a.at > cfg.plawCheckMs || a.at > now + 60000) return no("gone");
      if (a.actor === pid) return no("self");
      if (a.target && a.target !== pid) return no("used");
      if (!a.target) q("UPDATE civic_plaw SET target = ? WHERE aid = ?", pid, aid);
      return ok({ ok: true, kind: a.kind, role: a.role, name: nameOf(a.actor), paused: paused(a.actor, now) ? 1 : 0 });
    }
    if (path === "/civic/plaw/me") {        // the OFFICIAL's own game, before she asks: am I paused, how many today (her own only)
      return ok({ ok: true, paused: paused(pid, now) ? 1 : 0, today: q("SELECT COUNT(*) AS n FROM civic_plaw WHERE actor = ? AND at > ?", pid, now - DAY)[0].n, per: cfg.plawPerDay });
    }
    if (path === "/civic/plaw/act") {       // an official ASKS for a heavy action: → an aid the target's game checks (never decides anything)
      const kind = String(body.kind || ""), role = String(body.role || "");
      if (!PLAW_KINDS.includes(kind) || !/^[a-z]{1,12}$/.test(role)) return no("kind");
      if (paused(pid, now)) return no("paused");
      if (q("SELECT COUNT(*) AS n FROM civic_plaw WHERE actor = ? AND at > ?", pid, now - DAY)[0].n >= cfg.plawPerDay) return no("limit");
      const aid = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(12)), (b) => B32[b & 31]).join("");
      q("INSERT INTO civic_plaw (aid, actor, kind, role, at) VALUES (?, ?, ?, ?, ?)", aid, pid, kind, role, now);
      q("DELETE FROM civic_plaw WHERE at < ?", now - (cfg.reportDays + 1) * DAY);       // (nothing kept past the report window)
      return ok({ ok: true, aid });
    }
    if (path === "/civic/plaw/report") {    // 🚩 the target reports what was done to her, by its aid (one per reporter per official per window)
      const aid = String(body.aid || "");
      if (!AID_RE.test(aid)) return no("aid");
      const a = q("SELECT * FROM civic_plaw WHERE aid = ?", aid)[0];
      if (!a || now - a.at > cfg.reportDays * DAY) return no("gone");
      if (a.actor === pid) return no("self");
      if (a.target !== pid) return no("notYou");          // (only the player it was done to can report it)
      if (q("SELECT 1 AS x FROM civic_reports WHERE target = ? AND by = ? AND at > ?", a.actor, pid, now - cfg.reportDays * DAY)[0]) return ok({ ok: true, again: true });
      q("INSERT INTO civic_reports (target, town, term, action, by, at) VALUES (?, ?, ?, ?, ?, ?)", a.actor, "plaw", 0, a.kind.slice(0, 16), pid, now);
      return ok({ ok: true, paused: paused(a.actor, now) ? 1 : 0 });
    }
    const town = String(body.town || "");
    if (!TOWNS.includes(town)) return no("town");
    const p = settle(town, now);

    if (path === "/civic/me") {           // her own: on a ballot, her vote, her office (never anyone else's)
      const rows = candsOf(town, p.term), v = q("SELECT cand FROM civic_votes WHERE town = ? AND term = ? AND voter = ?", town, p.term, pid)[0];
      const off = holder(town, p.term), next = holder(town, p.term + 1);
      return ok({ ok: true, cand: pubId(rows, pid), voted: v ? v.cand : null, mayor: off && off.owner === pid ? { term: p.term, inRow: off.inRow } : null, elect: next && next.owner === pid ? { term: p.term + 1, inRow: next.inRow } : null });
    }
    if (path === "/civic/file") {
      const slogan = Number(body.slogan);
      if (V.checkSlogan(slogan, SLOGANS)) return no("slogan");
      const elsewhere = q("SELECT town FROM civic_cands WHERE term = ? AND owner = ?", p.term, pid)[0];
      const rows = candsOf(town, p.term);
      const off = holder(town, p.term), past = officeOf(town, p.term);
      const f = { stage: p.stage, already: !!elsewhere, office: off && off.owner === pid ? { term: p.term, inRow: off.inRow } : null, term: p.term,      // (removed before? she may run again: golden rule 14)
        coins: V.FILE.fee, sigs: V.FILE.sigs, sigsNeed: V.FILE.sigs, count: rows.length };
      const why = V.canFile(f);
      if (why) return no(why);
      if (!resident(pid, town, body)) return no("resident");          // (you run where you live — the world's rule, said in one line)
      q("INSERT INTO civic_cands (town, term, owner, slogan, filedAt, boost, boostAt) VALUES (?, ?, ?, ?, ?, ?, ?)", town, p.term, pid, slogan, now, JSON.stringify(cleanBoost(body.boost)), now);
      return ok({ ok: true, id: pubId(candsOf(town, p.term), pid), term: p.term });
    }
    if (path === "/civic/unfile") {      // (the fee didn't go through on her phone: within releaseMs)
      const r = q("SELECT * FROM civic_cands WHERE town = ? AND term = ? AND owner = ?", town, p.term, pid)[0];
      if (!r || now - r.filedAt > cfg.releaseMs || p.stage !== "filing") return no("none");      // (unchanged)
      q("DELETE FROM civic_cands WHERE town = ? AND term = ? AND owner = ?", town, p.term, pid);
      return ok({ ok: true });
    }
    if (path === "/civic/effort") {
      const r = q("SELECT * FROM civic_cands WHERE town = ? AND term = ? AND owner = ?", town, p.term, pid)[0];
      if (!r || p.stage === "results") return no("none");
      if (now - (r.boostAt || 0) < cfg.effortGapMs) return no("wait");
      q("UPDATE civic_cands SET boost = ?, boostAt = ? WHERE town = ? AND term = ? AND owner = ?", JSON.stringify(cleanBoost(body.boost)), now, town, p.term, pid);
      return ok({ ok: true });
    }
    if (path === "/civic/vote") {
      if (!(p.stage === "vote" || (p.stage === "campaign" && p.day >= V.TERM.campaign[0]))) return no("closed");
      if (q("SELECT 1 AS x FROM civic_votes WHERE town = ? AND term = ? AND voter = ?", town, p.term, pid)[0]) return no("voted");
      if (!resident(pid, town, body)) return no("resident");          // (you vote where you live: a home, a lease or a room in that town)
      const rows = candsOf(town, p.term), cand = String(body.cand || "");
      const valid = (SLATE[town] || []).some((n) => n.id === cand) || (/^p\d+$/.test(cand) && +cand.slice(1) >= 1 && +cand.slice(1) <= rows.length);
      if (!valid) return no("cand");
      q("INSERT OR IGNORE INTO civic_votes (town, term, voter, cand, at) VALUES (?, ?, ?, ?, ?)", town, p.term, pid, cand, now);
      return ok({ ok: true });
    }
    if (path === "/civic/policy") {        // the mayor sets the town's policy (policy.js cleans it: every lever in its band)
      const off = holder(town, p.term);
      if (!off || off.owner !== pid) return no("mayor");
      if (paused(pid, now)) return no("paused");
      const pol = { budget: P.cleanBudget(body.budget), levers: P.cleanLevers(body.levers) };
      q("INSERT INTO civic_policy (town, term, policy, by, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (town, term) DO UPDATE SET policy = excluded.policy, by = excluded.by, at = excluded.at", town, p.term, JSON.stringify(pol), pid, now);
      return ok({ ok: true, policy: P.derived(pol) });
    }
    if (path === "/civic/decree") {
      const off = holder(town, p.term);
      if (!off || off.owner !== pid) return no("mayor");
      if (paused(pid, now)) return no("paused");
      const id = String(body.id || "");
      if (V.checkDecree(id, DECREES)) return no("decree");
      const wk = V.weekOf(now);
      if (q("SELECT 1 AS x FROM civic_decrees WHERE town = ? AND week = ?", town, wk)[0]) return no("week");
      q("INSERT INTO civic_decrees (town, week, id, by, at) VALUES (?, ?, ?, ?, ?)", town, wk, id, pid, now);
      return ok({ ok: true, week: wk });
    }
    if (path === "/civic/resign") {
      const off = holder(town, p.term);
      if (!off || off.owner !== pid) return no("mayor");
      q("UPDATE civic_office SET removed = 1, why = 'resigned' WHERE town = ? AND term = ?", town, p.term);
      return ok({ ok: true });
    }
    if (path === "/civic/recall") {       // a voter of the election she won signs; enough → she's out, the NPC deputy governs
      const off = holder(town, p.term);
      if (!off) return no("none");
      const voted = q("SELECT 1 AS x FROM civic_votes WHERE town = ? AND term = ? AND voter = ?", town, p.term - 1, pid)[0];
      if (!voted) return no("voter");
      q("INSERT OR IGNORE INTO civic_recall (town, term, voter) VALUES (?, ?, ?)", town, p.term, pid);
      const signers = q("SELECT COUNT(*) AS n FROM civic_recall WHERE town = ? AND term = ?", town, p.term)[0].n;
      const voters = q("SELECT COUNT(*) AS n FROM civic_votes WHERE town = ? AND term = ?", town, p.term - 1)[0].n;
      if (V.recallPasses(signers, voters)) { q("UPDATE civic_office SET removed = 1, why = 'recalled' WHERE town = ? AND term = ?", town, p.term); return ok({ ok: true, recalled: true }); }
      return ok({ ok: true, signers });
    }
    if (path === "/civic/report") {       // 🚩 on the mayor's decree (the official action players can see)
      const off = holder(town, p.term);
      if (!off || off.owner === pid) return no("none");
      if (q("SELECT 1 AS x FROM civic_reports WHERE target = ? AND by = ? AND at > ?", off.owner, pid, now - cfg.reportDays * DAY)[0]) return ok({ ok: true, again: true });
      q("INSERT INTO civic_reports (target, town, term, action, by, at) VALUES (?, ?, ?, ?, ?, ?)", off.owner, town, p.term, String(body.action || "decree").slice(0, 16), pid, now);
      return ok({ ok: true, paused: paused(off.owner, now) ? 1 : 0 });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: her filings + votes go; an office she holds goes back to the NPC. */
  function releaseAll(pid) {
    if (!ready && opts.on && !opts.on()) return;        // (never switched on: nothing of hers is here)
    schema();
    q("DELETE FROM civic_cands WHERE owner = ?", pid);
    q("DELETE FROM civic_votes WHERE voter = ?", pid);
    q("DELETE FROM civic_recall WHERE voter = ?", pid);
    q("UPDATE civic_office SET removed = 1, why = 'deleted' WHERE owner = ?", pid);
    q("DELETE FROM civic_plaw WHERE actor = ?", pid);
    q("UPDATE civic_plaw SET target = '-' WHERE target = ?", pid);
    q("DELETE FROM civic_reports WHERE by = ?", pid);
  }
  /** Who holds the office in `town` now (a player id; "" = nobody, or the town's own mayor). Read by ideas.mjs. */
  function mayorOf(town) { if (opts.on && !opts.on()) return ""; schema(); const p = posAt(clock()), o = officeOf(town, p.term); return o && !o.removed ? o.owner || "" : ""; }
  return { handle, releaseAll, count, cfg, posAt, mayorOf };
}
