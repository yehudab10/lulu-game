// Shared Road — 🌳 THE GROVE: apps that players make, for the other players' phones (roadmap 63 stage 3, ci/appstore-grove; the owner,
// 2026-12-23: "send an agent to build the in game App Store publishing apps thing without me doing anything on my end").
//
// ADDITIVE like /ideas/* and /plaques/*: new HTTP endpoints under /apps/* on the existing global Board object + eight small tables,
// made only once the switch is on. An old client never calls it; a new client against an old server gets a 404 on /apps/config and
// keeps her apps on her own phone. KILL SWITCHES, world.mjs › WORLD: `apps` (0: /apps/config says { off: 1 }, everything else 503) ·
// `appsIos` (0: the iPhone app shows none of it; the website does) · `appsPub` (0: nobody can send a new app in; the rest works).
//
// AN APP IS TEXT (Pip), never code: 3d/js/features/apps/lang.js reads it. The relay reads it with that same file, writes it out again
// from the tree (nothing a reader skips can hide in it), and holds it against the same rules the Workshop shows (groverules.js).
// Nothing is shown to another player before a reviewer said yes to THAT version.
//
// WHO REVIEWS: by ACCOUNT, in the table grove_staff; the badge a game draws from a name means nothing here. STAFF_SEED below ships EMPTY:
// nobody is a reviewer until the coordinator fills it in. No default admin, no password, no key: this repository is public.
//
// What is stored: the apps and at most `keepVers` versions of each (their text) · who keeps which (one row, for the count) · reports
// (who, what for: never sent out) · makers (a number, that she said yes to the rules) · the staff · THE LOG: an ordered outbox of what
// happened (app id, version, username, a preset reason) that a scheduled job in the repository PULLS (scripts/app-log.mjs); the relay
// calls nobody and never reads the log back. No IP (rate limits live in memory), no coins, nothing else about a person.
//
//   GET   /apps/config?have=a1.2,a7.1   switches, limits, which of these came down / have a newer version        /apps/list?by=new|top&q=&p=
//         /apps/get?id=   one app with its text                                                                 /apps/log?after=N
//   POST  { pid, sec, … }   mine · text · submit · withdraw · out · keep · report
//         review/queue · review/get · review/decide · review/pull · review/back          (qa + admin)
//         review/gone · review/stop · review/staff · review/pause                        (admin)
import { LIMITS } from "../3d/js/features/apps/lang.js";
import { inspect, nameKey, noteOf, prose, standing, REASONS, REPORTS } from "../3d/js/features/apps/groverules.js";

const DAY = 86400000;
/** Every ceiling in one table. */
export const CONFIG = {
  v: 1,
  srcMax: LIMITS.src,          // letters of Pip in one app (24 KB)
  keepVers: 3,                 // versions kept of one app: the one that is out, the one that waits, the last one that went back
  perMaker: 5, perMakerPlus: 10, plusAt: 3,      // apps a maker has in the Grove or waiting · once `plusAt` of hers are out
  maxApps: 2000,               // apps in all (2000 × 3 × 24 KB = 144 MB at the very worst, twice that all in Hebrew; the free plan's database holds 1 GB)
  queueMax: 50, queueNew: 15,  // apps waiting · how many of those may come from accounts younger than ageMs
  waitNew: 2,                  // …waiting at once from a maker who has nothing out yet
  subsPerDay: 6, subsPerDayIp: 12, triesPerDay: 40,          // sent in and read · an address's tries, passed or not · an account's
  ageMs: DAY,                  // an account this old counts: its keeps, its reports (no throw-away accounts)
  keepsPerAccount: 60,
  reportNeed: 3, reportMs: 14 * DAY, reportsPerDay: 5, reportsPerDayIp: 5,          // different accounts with a username → out of the Grove, back to a reviewer (two more each time a reviewer put it back)
  page: 20, qMax: 24, have: 40,
  logKeep: 5000, logPage: 200,
  writeGapMs: 500, ipGapMs: 100, seedMs: 60000,
};
/** Who may review, before anybody appoints anybody: { name, role: "admin" | "qa", before: Date.UTC(…) }. The account that holds exactly this
 *  username AND was made and named before that moment is written into grove_staff once; the name is never looked at again (a rename, or
 *  somebody else taking the name later, changes nothing). `any`: the spelling (capitals, underscores) doesn't matter: names that
 *  read the same are ONE name on this server, so it is still one account. Filled in by the coordinator on 2026-12-23: the owner and his tester. */
export const STAFF_SEED = [
  { name: "Yehuda", role: "admin", before: Date.UTC(2026, 11, 23, 18, 57), any: 1 },          // (his word, 2026-12-23: whoever holds it NOW, in any spelling, is him)
  { name: "Shloims", role: "qa", before: Date.UTC(2026, 11, 4) },
];

const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, ID_RE = /^a[a-z0-9]{5,16}$/;
async function sha(s) { const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s))); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), madeOf(pid), holderOf(name) → { pid, made, named } | null, on(), pub(), ios(), clock, rand, config, seed } */
export function createApps(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), rand = opts.rand || Math.random, hits = new Map();
  const on = () => (opts.on ? !!opts.on() : true), pub = () => (opts.pub ? !!opts.pub() : true), ios = () => (opts.ios ? !!opts.ios() : true);
  const seeds = opts.seed || STAFF_SEED, nameOf = (p) => (p && opts.nameOf && opts.nameOf(p)) || "", madeOf = (p) => (opts.madeOf && opts.madeOf(p)) || 0;
  let ready = false, staff = null, makers = null, waiting = null, paused = null, seeded = 0;
  function schema() {
    if (ready) return;
    // st: "new" never out yet · "live" · "hidden" reports took it out, a reviewer looks · "pulled" a reviewer took it down · "out" its maker did · "gone" for good (a stub, so phones hear it)
    q("CREATE TABLE IF NOT EXISTS grove_apps (id TEXT PRIMARY KEY, owner TEXT, st TEXT, v INTEGER DEFAULT 0, top INTEGER DEFAULT 0, nkey TEXT DEFAULT '', meta TEXT DEFAULT '', keeps INTEGER DEFAULT 0, backs INTEGER DEFAULT 0, why TEXT DEFAULT '', made INTEGER, at INTEGER DEFAULT 0, news INTEGER DEFAULT 0)");
    q("CREATE INDEX IF NOT EXISTS grove_apps_at ON grove_apps (st, at)"); q("CREATE INDEX IF NOT EXISTS grove_apps_top ON grove_apps (st, keeps)"); q("CREATE INDEX IF NOT EXISTS grove_apps_owner ON grove_apps (owner)");
    // st: "wait" · "ok" · "no" sent back · "off" she took it back
    q("CREATE TABLE IF NOT EXISTS grove_vers (id TEXT, v INTEGER, st TEXT, nkey TEXT, meta TEXT, src TEXT, notes TEXT DEFAULT '[]', at INTEGER, done INTEGER DEFAULT 0, why TEXT DEFAULT '', note TEXT DEFAULT '', ln INTEGER DEFAULT 0, PRIMARY KEY (id, v))");
    q("CREATE INDEX IF NOT EXISTS grove_vers_st ON grove_vers (st, at)");
    q("CREATE TABLE IF NOT EXISTS grove_keeps (id TEXT, pid TEXT, at INTEGER, c INTEGER, PRIMARY KEY (id, pid))"); q("CREATE INDEX IF NOT EXISTS grove_keeps_pid ON grove_keeps (pid)");
    q("CREATE TABLE IF NOT EXISTS grove_reports (id TEXT, pid TEXT, why TEXT, at INTEGER, PRIMARY KEY (id, pid))"); q("CREATE INDEX IF NOT EXISTS grove_reports_pid ON grove_reports (pid, at)");
    q("CREATE TABLE IF NOT EXISTS grove_makers (pid TEXT PRIMARY KEY, n INTEGER, at INTEGER, stop INTEGER DEFAULT 0, seen INTEGER DEFAULT 0, day INTEGER DEFAULT 0, subs INTEGER DEFAULT 0)");
    q("CREATE TABLE IF NOT EXISTS grove_staff (pid TEXT PRIMARY KEY, role TEXT, at INTEGER)");
    q("CREATE TABLE IF NOT EXISTS grove_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, k TEXT, id TEXT, v INTEGER, u TEXT, w TEXT, why TEXT, n TEXT, c INTEGER)");
    q("CREATE TABLE IF NOT EXISTS grove_meta (k TEXT PRIMARY KEY, v TEXT)");
    if (!meta("era")) set("era", Math.floor(rand() * 2 ** 40).toString(36) + clock().toString(36));          // (a relay that starts over is a new book for the log)
    ready = true;
  }
  const meta = (k) => (q("SELECT v FROM grove_meta WHERE k = ?", k)[0] || {}).v || "", set = (k, v) => q("INSERT OR REPLACE INTO grove_meta (k, v) VALUES (?, ?)", k, String(v));
  const J = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };
  const rate = (key, gap, now) => { if (now - (hits.get(key) || -1e12) < gap && now >= hits.get(key)) return false; hits.set(key, now); if (hits.size > 5000) for (const [k, t] of hits) if (typeof t === "number" && now - t > 60000) hits.delete(k); return true; };
  /** One more today for this key? (memory only; a home's IPv6 addresses count as one) */
  const daily = new Map(), today = (key, max, now) => { const day = Math.floor(now / DAY); let D = daily.get(key); if (!D || D[0] !== day) { if (daily.size > 20000) daily.clear(); daily.set(key, D = [day, 0]); } if (D[1] >= max) return false; D[1]++; return true; };
  const home = (ip) => (String(ip).includes(":") ? String(ip).split(":").slice(0, 4).join(":") : String(ip)), word = (x) => (typeof x === "string" ? x : "");
  const ok = (b) => ({ status: 200, body: b }), no = (why, x = {}) => ok(Object.assign({ ok: false, why }, x));

  // ── who is who ──
  /** pid → "admin" | "qa" | "" — from the table alone. */
  function roleOf(pid) {
    if (!staff) staff = new Map(q("SELECT pid, role FROM grove_staff").map((r) => [r.pid, r.role]));
    if (seeds.length && clock() - seeded >= cfg.seedMs) {          // (one that isn't there yet is looked for again, a minute later)
      seeded = clock();
      for (const s of seeds) {
        const k = "seed:" + s.role + ":" + String(s.name).toLowerCase(); if (!["admin", "qa"].includes(s.role) || !(s.before > 0) || meta(k)) continue;
        const h = opts.holderOf ? opts.holderOf(s.name) : null; if (!h || (h.name !== s.name && !s.any) || !(h.made < s.before) || !(h.named < s.before)) continue;
        q("INSERT OR REPLACE INTO grove_staff (pid, role, at) VALUES (?, ?, ?)", h.pid, s.role, clock()); set(k, 1); staff.set(h.pid, s.role); log("seeded", { u: h.name, why: s.role });          // (that's how the coordinator sees whom it found: /apps/log, a name and a role)
      }
    }
    return staff.get(pid) || "";
  }
  /** Makers with something in the Grove (pid → rank), kept in memory: the DEV badge asks for it with every name. */
  function ranks() {
    if (!makers) { makers = new Map(); for (const r of q("SELECT owner, COUNT(*) AS n, SUM(keeps) AS k FROM grove_apps WHERE st IN ('live', 'hidden') AND v > 0 GROUP BY owner")) makers.set(r.owner, standing(r.n, r.k || 0).rank); }
    return makers;
  }
  const queueN = () => (waiting == null ? (waiting = q("SELECT COUNT(*) AS n FROM grove_vers WHERE st = 'wait'")[0].n + q("SELECT COUNT(*) AS n FROM grove_apps WHERE st = 'hidden'")[0].n) : waiting);
  const isPaused = () => (paused == null ? (paused = meta("pause") === "1") : paused);
  const touched = () => { waiting = null; makers = null; };
  const makerRow = (pid) => q("SELECT * FROM grove_makers WHERE pid = ?", pid)[0] || null;
  const makerNo = (pid) => (makerRow(pid) || {}).n || 0;

  // ── the log: what happened, in order. Usernames, app ids and preset reasons; an app's NAME only once a version of it was approved ──
  function log(k, o = {}) {
    q("INSERT INTO grove_log (t, k, id, v, u, w, why, n, c) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", clock(), k, o.id || "", o.v || 0, o.u || "", o.by || "", o.why || "", o.n || "", o.c || 0);
    const top = q("SELECT MAX(seq) AS n FROM grove_log")[0].n; if (top % 100 === 0) q("DELETE FROM grove_log WHERE seq <= ?", top - cfg.logKeep);
  }

  // ── rows → what a phone gets ──
  const get = (id) => (typeof id === "string" && ID_RE.test(id) ? q("SELECT * FROM grove_apps WHERE id = ?", id)[0] : null) || null;
  const ver = (id, v) => q("SELECT * FROM grove_vers WHERE id = ? AND v = ?", id, v)[0] || null;
  const face = (m) => ({ n: m.name, g: m.glyph, c: m.colour, a: m.about, s: m.perms, t: m.tier || 0, ...(m.ai ? { ai: 1 } : {}) });
  /** An app in the Grove, for everybody: its maker's username and her maker's number (so a phone can hide her); never an account id. */
  const card = (r) => Object.assign({ id: r.id, v: r.v, o: nameOf(r.owner), m: makerNo(r.owner), r: ranks().get(r.owner) || 0, k: r.keeps, at: r.at }, face(J(r.meta, {})));
  const news = (r, now) => q("UPDATE grove_apps SET news = ? WHERE id = ?", now, r.id);
  function trim(r) { const keep = new Set([r.v, r.top]); for (const x of q("SELECT v, st FROM grove_vers WHERE id = ? ORDER BY v DESC", r.id)) if (x.st === "wait" || keep.size < cfg.keepVers) keep.add(x.v); for (const x of q("SELECT v FROM grove_vers WHERE id = ?", r.id)) if (!keep.has(x.v)) q("DELETE FROM grove_vers WHERE id = ? AND v = ?", r.id, x.v); }
  const taken = (key, id) => q("SELECT 1 AS k FROM grove_apps WHERE nkey = ? AND id <> ? AND st <> 'gone'", key, id).length > 0 || q("SELECT 1 AS k FROM grove_vers WHERE nkey = ? AND id <> ? AND st = 'wait'", key, id).length > 0;
  /** Everything of one maker's, as only she sees it. */
  function mine(pid) {
    const M = makerRow(pid), L = q("SELECT * FROM grove_apps WHERE owner = ? AND st <> 'gone' ORDER BY made", pid), S = standing(L.filter((r) => r.v && ["live", "hidden"].includes(r.st)).length, L.reduce((n, r) => n + (["live", "hidden"].includes(r.st) ? r.keeps : 0), 0));
    return { rules: M ? 1 : 0, stop: M && M.stop ? 1 : 0, seen: M ? M.seen : 0, max: maxOf(pid), rank: S.rank, apps: L.map((r) => {
      const t = r.top ? ver(r.id, r.top) : null, f = t || (r.v ? ver(r.id, r.v) : null);
      return Object.assign({ id: r.id, st: r.st, v: r.v, k: r.keeps, why: r.why, news: r.news }, face(J(r.v ? r.meta : (f && f.meta) || "{}", {})), t && t.st !== "off" ? { last: { v: t.v, st: t.st, at: t.at, why: t.why, note: t.note, ln: t.ln, n: J(t.meta, {}).name } } : {});
    }) };
  }
  const outN = (pid) => q("SELECT COUNT(*) AS n FROM grove_apps WHERE owner = ? AND st = 'live'", pid)[0].n, maxOf = (pid) => (outN(pid) >= cfg.plusAt ? cfg.perMakerPlus : cfg.perMaker);
  const reports = (id, now) => { const o = {}; for (const r of q("SELECT why, COUNT(*) AS n FROM grove_reports WHERE id = ? AND at > ? GROUP BY why", id, now - cfg.reportMs)) o[r.why] = r.n; return o; };

  async function auth(body) {
    if (!body || typeof body.pid !== "string" || typeof body.sec !== "string" || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const h = opts.sechOf ? opts.sechOf(body.pid) : null; return h && h === await sha(body.sec) ? body.pid : null;
  }

  async function handle(path, method, body, ip, query = {}) {
    const now = clock();
    if (path === "/apps/config" && method === "GET") {
      if (!on()) return ok({ v: cfg.v, off: 1 });
      schema(); roleOf(""); const down = [], up = {};
      for (const x of String(query.have || "").split(",").slice(0, cfg.have)) {
        const [id, v] = x.split("."), r = get(id); if (!r) continue;
        if (r.st === "pulled" || r.st === "gone") down.push(r.id); else if (r.st === "live" && r.v > (Number(v) || 0)) up[r.id] = r.v;
      }
      return ok({ v: cfg.v, now, pub: pub() && !isPaused() ? 1 : 0, ios: ios() ? 1 : 0, down, up });
    }
    if (path === "/apps/log" && method === "GET") {
      if (!on()) return ok({ v: cfg.v, off: 1, list: [] });
      schema(); roleOf(""); const after = Math.max(0, Math.floor(Number(query.after)) || 0), L = q("SELECT * FROM grove_log WHERE seq > ? ORDER BY seq LIMIT ?", after, cfg.logPage);
      return ok({ v: cfg.v, era: meta("era"), last: (q("SELECT MAX(seq) AS n FROM grove_log")[0] || {}).n || 0, list: L.map((r) => ({ s: r.seq, t: r.t, k: r.k, id: r.id, v: r.v, u: r.u, by: r.w, why: r.why, n: r.n, c: r.c })) });
    }
    if (!on()) return { status: 503, body: { ok: false, why: "off" } };
    schema();
    if (path === "/apps/list" && method === "GET") {
      const p = Math.max(0, Math.min(200, Math.floor(Number(query.p)) || 0)), by = query.by === "top" ? "keeps DESC, at DESC" : "at DESC", s = nameKey(String(query.q || "").slice(0, cfg.qMax));
      const L = q(`SELECT * FROM grove_apps WHERE st = 'live' ${s ? "AND instr(nkey, ?) > 0" : ""} ORDER BY ${by} LIMIT ? OFFSET ?`, ...(s ? [s] : []), cfg.page + 1, p * cfg.page);
      return ok({ now, more: L.length > cfg.page ? 1 : 0, list: L.slice(0, cfg.page).map(card) });
    }
    if (path === "/apps/get" && method === "GET") {
      const r = get(query.id), t = r && r.st === "live" ? ver(r.id, r.v) : null; if (!t) return no("gone");
      return ok({ ok: true, app: Object.assign(card(r), { src: t.src }) });
    }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body); if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("i:" + ip, cfg.ipGapMs, now) || !rate("p:" + pid, cfg.writeGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    if (path.startsWith("/apps/review/")) return review(path.slice(13), body, pid, now);

    if (path === "/apps/mine") { const m = mine(pid); if (body.seen && m.rules) q("UPDATE grove_makers SET seen = ? WHERE pid = ?", now, pid); return ok(Object.assign({ ok: true, now }, m)); }
    if (path === "/apps/text") { const r = get(body.id), t = r && r.owner === pid ? ver(r.id, r.top) : null, u = t && t.st === "off" ? ver(r.id, r.v) : t; return u ? ok({ ok: true, v: u.v, src: u.src }) : no("gone"); }          // (her own latest text: another phone, a lost draft)
    if (path === "/apps/submit") return submit(body, pid, ip, now);
    const r = get(body.id); if (!r || r.st === "gone") return no("gone");
    const hers = r.owner === pid;
    if (path === "/apps/withdraw") {
      if (!hers) return no("mine"); const t = ver(r.id, r.top); if (!t || t.st !== "wait") return no("gone");
      if (r.v) off(r, t); else drop(r);
      log("back", { id: r.id, v: t.v, u: nameOf(pid) }); touched(); return ok({ ok: true });
    }
    if (path === "/apps/out") {          // (she takes it out herself: nobody new gets it; the phones that have it keep it)
      if (!hers) return no("mine"); if (r.st === "pulled" || r.st === "hidden") return no("review");
      if (!r.v) { drop(r); log("back", { id: r.id, v: r.top, u: nameOf(pid) }); } else { const t = ver(r.id, r.top); if (t && t.st === "wait") off(r, t); q("UPDATE grove_apps SET st = 'out' WHERE id = ?", r.id); log("out", { id: r.id, v: r.v, u: nameOf(pid), n: J(r.meta, {}).name }); }
      touched(); return ok({ ok: true });
    }
    if (path === "/apps/keep") {
      const has = q("SELECT c FROM grove_keeps WHERE id = ? AND pid = ?", r.id, pid)[0];
      if (!body.on) { if (has) { q("DELETE FROM grove_keeps WHERE id = ? AND pid = ?", r.id, pid); if (has.c) q("UPDATE grove_apps SET keeps = MAX(0, keeps - 1) WHERE id = ?", r.id); makers = null; } return ok({ ok: true }); }
      if (r.st !== "live") return no("gone"); if (has) return ok({ ok: true });
      if (q("SELECT COUNT(*) AS n FROM grove_keeps WHERE pid = ?", pid)[0].n >= cfg.keepsPerAccount) return ok({ ok: true, counted: 0 });
      const c = !hers && nameOf(pid) && now - madeOf(pid) >= cfg.ageMs ? 1 : 0;
      q("INSERT INTO grove_keeps (id, pid, at, c) VALUES (?, ?, ?, ?)", r.id, pid, now, c); if (c) { q("UPDATE grove_apps SET keeps = keeps + 1 WHERE id = ?", r.id); makers = null; }
      return ok({ ok: true, counted: c });
    }
    if (path === "/apps/report") {
      if (hers) return no("yours"); if (r.st !== "live") return ok({ ok: true });
      const why = Object.prototype.hasOwnProperty.call(REPORTS, word(body.why)) ? body.why : "other";
      // (whatever happens here she is thanked and it's off her phone: whether her report counted is nobody's business)
      if (!nameOf(pid) || now - madeOf(pid) < cfg.ageMs || q("SELECT COUNT(*) AS n FROM grove_reports WHERE pid = ? AND at > ?", pid, now - DAY)[0].n >= cfg.reportsPerDay || q("SELECT 1 AS k FROM grove_reports WHERE id = ? AND pid = ? AND at > ?", r.id, pid, now - cfg.reportMs).length || !today("r:" + home(ip), cfg.reportsPerDayIp, now)) return ok({ ok: true });
      q("INSERT OR REPLACE INTO grove_reports (id, pid, why, at) VALUES (?, ?, ?, ?)", r.id, pid, why, now);
      const n = q("SELECT COUNT(*) AS n FROM grove_reports WHERE id = ? AND at > ?", r.id, now - cfg.reportMs)[0].n, a = J(r.meta, {});
      if (n >= cfg.reportNeed + 2 * r.backs) { q("UPDATE grove_apps SET st = 'hidden' WHERE id = ?", r.id); news(r, now); log("hidden", { id: r.id, v: r.v, u: nameOf(r.owner), n: a.name, c: n }); touched(); }
      return ok({ ok: true });
    }
    return { status: 404, body: { error: "not found" } };
  }

  /** She took a waiting version back. Its number is never used again: a reviewer who has it open can't say yes to something else. */
  function off(r, t) { q("UPDATE grove_vers SET st = 'off', src = '', nkey = '' WHERE id = ? AND v = ?", r.id, t.v); }
  function drop(r) { for (const t of ["grove_apps", "grove_vers", "grove_keeps", "grove_reports"]) q(`DELETE FROM ${t} WHERE id = ?`, r.id); }
  /** For good: the text goes, a stub stays so every phone that has it hears that it came down. */
  function gone(r) { for (const t of ["grove_vers", "grove_keeps", "grove_reports"]) q(`DELETE FROM ${t} WHERE id = ?`, r.id); q("UPDATE grove_apps SET st = 'gone', owner = '', meta = '', nkey = '', keeps = 0, why = '', top = 0 WHERE id = ?", r.id); }

  function submit(body, pid, ip, now) {
    const role = roleOf(pid), M = makerRow(pid);
    if (!pub()) return no("closed"); if (isPaused()) return no("busy");
    if (!nameOf(pid)) return no("account"); if (M && M.stop) return no("stopped"); if (!M && !body.rules) return no("rules");
    if (typeof body.src !== "string" || body.src.length > cfg.srcMax) return no("pip", { ln: 0, w: "This app is too long." });
    let r = null; if (body.id) { r = get(body.id); if (!r || r.owner !== pid || r.st === "gone") return no("gone"); if (r.st === "hidden") return no("review"); }
    const day = Math.floor(now / DAY), subs = M && M.day === day ? M.subs : 0; if (subs >= cfg.subsPerDay) return no("today");
    if (!r || r.st === "out") { if (q("SELECT COUNT(*) AS n FROM grove_apps WHERE owner = ? AND st NOT IN ('gone', 'out', 'pulled')", pid)[0].n >= maxOf(pid)) return no("mine"); if (!r && q("SELECT COUNT(*) AS n FROM grove_apps WHERE st <> 'gone'")[0].n >= cfg.maxApps) return no("busy"); }
    const old = r && r.top ? ver(r.id, r.top) : null, waits = old && old.st === "wait";
    if (!waits) {
      const W = q("SELECT a.owner AS owner FROM grove_vers v JOIN grove_apps a ON a.id = v.id WHERE v.st = 'wait'"); if (W.length >= cfg.queueMax) return no("busy");
      if (!outN(pid) && W.filter((x) => x.owner === pid).length >= cfg.waitNew) return no("first");
      if (!role && now - madeOf(pid) < cfg.ageMs && W.filter((x) => now - madeOf(x.owner) < cfg.ageMs).length >= cfg.queueNew) return no("busy");
    }
    // (counted before it's read: reading is the work)
    if (!today("i:" + home(ip), cfg.subsPerDayIp, now) || !today("p:" + pid, cfg.triesPerDay, now)) return no("today");
    const I = inspect(body.src); if (!I.ok) return no(I.why, { ln: I.ln, w: I.w });
    const key = nameKey(I.app.name); if (taken(key, r ? r.id : "")) return no("same");
    if (r && r.v && r.st === "live") { const cur = ver(r.id, r.v); if (cur && cur.src === I.app.src) return no("unchanged"); }
    if (!M) q("INSERT INTO grove_makers (pid, n, at, seen, day, subs) VALUES (?, ?, ?, ?, ?, 1)", pid, (q("SELECT MAX(n) AS n FROM grove_makers")[0].n || 0) + 1, now, now, day);
    else q("UPDATE grove_makers SET day = ?, subs = ? WHERE pid = ?", day, subs + 1, pid);
    if (!r) {
      let id = ""; do id = "a" + (now % 2176782336).toString(36) + Math.floor(rand() * 46656).toString(36).padStart(3, "0"); while (q("SELECT 1 AS k FROM grove_apps WHERE id = ?", id).length);
      q("INSERT INTO grove_apps (id, owner, st, made) VALUES (?, ?, 'new', ?)", id, pid, now); r = get(id);
    }
    const { src, ...m } = I.app, v = r.top + 1; if (body.ai) m.ai = 1;          // (ai: this draft was written from a sentence, "Describe it": a reviewer is told)
    if (waits) q("DELETE FROM grove_vers WHERE id = ? AND v = ?", r.id, r.top);          // (a newer one takes the waiting one's place; what a reviewer has open is then "gone")
    q("INSERT INTO grove_vers (id, v, st, nkey, meta, src, notes, at) VALUES (?, ?, 'wait', ?, ?, ?, ?, ?)", r.id, v, key, JSON.stringify(m), src, JSON.stringify(I.notes), waits ? old.at : now);
    q("UPDATE grove_apps SET top = ? WHERE id = ?", v, r.id); trim(get(r.id)); touched();
    log("sent", { id: r.id, v, u: nameOf(pid) });
    return ok({ ok: true, id: r.id, v, ahead: q("SELECT COUNT(*) AS n FROM grove_vers WHERE st = 'wait'")[0].n - 1 });
  }

  // ── 🛡️ the reviewers ──
  function review(what, body, pid, now) {
    const role = roleOf(pid); if (!role) return { status: 403, body: { ok: false, why: "staff" } };
    const boss = role === "admin", me = nameOf(pid), why = Object.prototype.hasOwnProperty.call(REASONS, word(body.why)) ? body.why : "other";
    if (what === "queue") {
      const L = q("SELECT v.id AS id, v.v AS v, v.at AS at, v.meta AS meta, a.owner AS owner, a.v AS live FROM grove_vers v JOIN grove_apps a ON a.id = v.id WHERE v.st = 'wait' ORDER BY v.at LIMIT 60").map((x) => Object.assign({ id: x.id, v: x.v, at: x.at, kind: x.live ? "update" : "new", o: nameOf(x.owner), mine: x.owner === pid ? 1 : 0 }, face(J(x.meta, {}))));
      const H = q("SELECT * FROM grove_apps WHERE st = 'hidden' LIMIT 30").map((r) => Object.assign(card(r), { kind: "reports", mine: r.owner === pid ? 1 : 0 }));
      return ok({ ok: true, now, role, pause: isPaused() ? 1 : 0, n: L.length + H.length, list: H.concat(L), count: { live: q("SELECT COUNT(*) AS n FROM grove_apps WHERE st = 'live'")[0].n, bytes: q("SELECT COALESCE(SUM(LENGTH(src)), 0) AS n FROM grove_vers")[0].n }, down: q("SELECT * FROM grove_apps WHERE st = 'pulled' ORDER BY news DESC LIMIT 20").map((r) => Object.assign(card(r), { kind: "pulled", why: r.why, mine: r.owner === pid ? 1 : 0 })),
        staff: q("SELECT pid, role, at FROM grove_staff ORDER BY at").map((x) => ({ n: nameOf(x.pid), role: x.role, at: x.at })).filter((x) => x.n),
        ...(boss ? { stopped: q("SELECT pid FROM grove_makers WHERE stop > 0 ORDER BY stop DESC LIMIT 20").map((x) => nameOf(x.pid)).filter(Boolean) } : {}) });
    }
    if (what === "pause") { if (!boss) return no("boss"); set("pause", body.on ? "1" : "0"); paused = null; log(body.on ? "paused" : "open", { by: me }); return ok({ ok: true, pause: body.on ? 1 : 0 }); }
    if (what === "staff" || what === "stop") {
      if (!boss) return no("boss"); const h = opts.holderOf ? opts.holderOf(word(body.name).slice(0, 40)) : null; if (!h) return no("nobody"); if (h.pid === pid) return no("yours"); const u = nameOf(h.pid);
      if (what === "staff") { if (roleOf(h.pid) === "admin") return no("boss"); if (body.on) q("INSERT OR REPLACE INTO grove_staff (pid, role, at) VALUES (?, 'qa', ?)", h.pid, now); else q("DELETE FROM grove_staff WHERE pid = ?", h.pid); staff = null; log(body.on ? "staff+" : "staff-", { u, by: me }); return ok({ ok: true }); }
      if (!makerRow(h.pid)) return no("nobody"); q("UPDATE grove_makers SET stop = ? WHERE pid = ?", body.on ? now : 0, h.pid); log(body.on ? "stopped" : "unstopped", { u, by: me, why: body.on ? why : "" });
      if (body.on) for (const r of q("SELECT * FROM grove_apps WHERE owner = ? AND st <> 'gone'", h.pid)) { const t = ver(r.id, r.top); if (t && t.st === "wait") q("UPDATE grove_vers SET st = 'no', why = ?, done = ? WHERE id = ? AND v = ?", why, now, r.id, t.v); if (["live", "hidden"].includes(r.st)) { q("UPDATE grove_apps SET st = 'pulled', why = ? WHERE id = ?", why, r.id); log("pulled", { id: r.id, v: r.v, u, by: me, why, n: J(r.meta, {}).name }); } news(r, now); }
      touched(); return ok({ ok: true });
    }
    const r = get(body.id); if (!r || r.st === "gone") return no("gone"); const hers = r.owner === pid, u = nameOf(r.owner), name = J(r.meta, {}).name || "";
    if (what === "get") {
      let t = ver(r.id, r.st === "hidden" || body.live || r.st === "pulled" ? r.v : r.top); if (r.st === "pulled" && r.top > r.v) { const w = ver(r.id, r.top); if (w && w.st === "wait") t = w; } if (t && t.st === "off") t = ver(r.id, r.v); if (!t) return no("gone"); const was = r.v && t.v !== r.v ? ver(r.id, r.v) : null;
      return ok({ ok: true, app: Object.assign({ id: r.id, v: t.v, st: r.st, vst: t.st, at: t.at, o: u, k: r.keeps, kind: r.st === "hidden" ? "reports" : was ? "update" : "new", mine: hers ? 1 : 0, src: t.src, was: was ? was.src : "", notes: J(t.notes, []), rep: reports(r.id, now), past: q("SELECT v, why FROM grove_vers WHERE id = ? AND st = 'no' ORDER BY v DESC LIMIT 2", r.id) }, face(J(t.meta, {}))) });
    }
    if (hers && !boss) return no("yours");          // (a reviewer never decides about her own app; the admin may, and the log says so)
    const note = body.note ? noteOf(word(body.note)) : ""; if (note === null) return no("note");
    if (what === "decide") {
      const t = ver(r.id, Math.floor(Number(body.v)) || 0); if (!t || t.st !== "wait" || t.v !== r.top) return no("gone");
      if (body.yes) {
        if (r.st === "hidden") return no("review");          // (first the reports, then the new version)
        q("UPDATE grove_vers SET st = 'ok', done = ? WHERE id = ? AND v = ?", now, r.id, t.v);
        q("UPDATE grove_apps SET st = 'live', v = ?, nkey = ?, meta = ?, at = ?, why = '' WHERE id = ?", t.v, t.nkey, t.meta, now, r.id);
        log(hers ? "yesown" : "yes", { id: r.id, v: t.v, u, by: me, n: J(t.meta, {}).name });
      } else { q("UPDATE grove_vers SET st = 'no', why = ?, note = ?, ln = ?, done = ? WHERE id = ? AND v = ?", why, note, Math.max(0, Math.min(4000, Math.floor(Number(body.ln)) || 0)), now, r.id, t.v); log("no", { id: r.id, v: t.v, u, by: me, why, n: name }); }
      news(r, now); trim(get(r.id)); touched(); return ok({ ok: true });
    }
    if (what === "pull") { if (!["live", "hidden"].includes(r.st)) return no("gone"); q("UPDATE grove_apps SET st = 'pulled', why = ? WHERE id = ?", why, r.id); news(r, now); log("pulled", { id: r.id, v: r.v, u, by: me, why, n: name }); touched(); return ok({ ok: true }); }
    if (what === "back") {
      if (!r.v || !["hidden", "pulled"].includes(r.st)) return no("gone"); if (r.st === "pulled" && (makerRow(r.owner) || {}).stop) return no("stopped");
      q("DELETE FROM grove_reports WHERE id = ?", r.id); q("UPDATE grove_apps SET st = 'live', why = '', backs = backs + ? WHERE id = ?", r.st === "hidden" ? 1 : 0, r.id); news(r, now); log("restored", { id: r.id, v: r.v, u, by: me, n: name }); touched(); return ok({ ok: true });
    }
    if (what === "gone") { if (!boss) return no("boss"); log("gone", { id: r.id, v: r.v, u, by: me, why, n: name }); gone(r); touched(); return ok({ ok: true }); }
    return { status: 404, body: { error: "not found" } };
  }

  return {
    handle, cfg, roleOf: (pid) => { if (!on()) return ""; schema(); return roleOf(pid); },
    /** What rides along on her /acct/hello (no request of its own): her role, how many wait for a reviewer, news of her own apps, her standing. */
    extra(pid) {
      if (!on()) return null; schema(); const role = roleOf(pid), o = {}, M = makerRow(pid);
      if (role) { o.r = role; o.q = queueN(); } if (M) { o.d = ranks().get(pid) || 0; if (q("SELECT 1 AS k FROM grove_apps WHERE owner = ? AND news > ? LIMIT 1", pid, M.seen).length) o.n = 1; }
      return role || M ? o : null;
    },
    /** The badge the server gives with a name: "dev" | "". (From memory: it's asked for every name on every screen.) */
    badgeOf(pid) { if (!on()) return ""; schema(); return (ranks().get(pid) || 0) > 0 ? "dev" : ""; },
    /** An account was deleted: her apps come down for good, her text and her rows go. (Never switched on: there's nothing.) */
    releaseAll(pid) {
      if (!ready && !on()) return; schema();
      for (const r of q("SELECT * FROM grove_apps WHERE owner = ? AND st <> 'gone'", pid)) { log("gone", { id: r.id, v: r.v }); gone(r); }
      for (const k of q("SELECT id, c FROM grove_keeps WHERE pid = ?", pid)) if (k.c) q("UPDATE grove_apps SET keeps = MAX(0, keeps - 1) WHERE id = ?", k.id);
      for (const t of ["grove_keeps", "grove_reports", "grove_makers", "grove_staff"]) q(`DELETE FROM ${t} WHERE pid = ?`, pid); staff = null; touched();
    },
    _: { get, ver, prose },
  };
}
