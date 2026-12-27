// Shared Road — 🫙 A MESSAGE IN A JAR (SCHLEP-X's moon, ci/moon-s; the owner 2026-12-27: "Leave a small thing on the moon for the next
// person who comes, and take the one you find" · "the leaving notes should be real things people type" · "Make it 2 reports needed").
// She puts one small thing and a few typed words into a pickle jar and leaves it on the moon; ONE other player finds it.
//
// ADDITIVE like /plaques/*: new endpoints under /moon/jar/* (moon.mjs hands them over) on the existing global Board object + three small
// tables. Nothing that exists changes shape; an old client never calls it; a new client asks only while GET /world/config says
// moonjars: 2 (the website only; 1 is what older copies ask for, never used). KILL SWITCH: world.mjs › WORLD.moonjars (0: /moon/jar/config says { off: 1 }, everything else { ok: false, why: "off" };
// the games go back to the jars of the people from the site).
//
// WORDS A PLAYER TYPED, READ BY SOMEBODY SHE DOESN'T KNOW, OFTEN A CHILD. So:
//   · an account WITH a username, on both ends. The name under a note is taken from the accounts when it is read, never from the client.
//   · the game's own filter decides HERE (3d/js/features/space/moon/jar-rules.js over apps/groverules.js › prose), on the whole text, and
//     once more on the way out: a list that has grown since takes an old note away.
//   · a note is only ever given to the one account that opened that jar. No list of notes, no search, nobody reads one twice as somebody else.
//   · nobody gets a jar of somebody they blocked, or who blocked them, or whom they reported; never their own.
//   · TWO REPORTS COUNT AGAINST THE WRITER (one note has one reader). The 1st changes nothing for the writer. The 2nd, from another account
//     within 14 days, about any of their notes: every note of theirs that still waits is taken out (jar and thing stay) and they can put no
//     note into a jar until somebody of the staff has looked (…/review/*, the Grove's staff: apps.mjs › roleOf). Only who opened that jar can
//     report it; an account counts once per writer, and only when it is a day old. The answer to a report is always the same, and nobody is
//     told who it was.
// What is stored: a jar (writer's random player id, thing number, note, place, when, who opened it and when); found jars go after 30 days ·
// reports (writer, reporter, the words) · who is shut (with the words somebody has to look at). All of it goes with the account.
// No IP (rate limits live in memory for seconds), nothing else about a person.
//
//   GET  /moon/jar/config  → { v, cfg } | { v, off: 1 }
//   POST /moon/jar/look   { pid, sec } → { ok, jar: { i, x, z } | null, mine: how many of hers wait, shut?: 1, news: [{ i, by, th }] }     one jar is kept for her for `holdMs`
//   POST /moon/jar/open   { pid, sec, i } → { ok, th, note, n: the writer's username | "", at, wet?: 1 } | { ok: false, why: "gone" | "wait" }     (asked again by the same finder: the same answer)
//   POST /moon/jar/leave  { pid, sec, k, th, note, x, z } → { ok, i } | { ok: false, why: "text" (+ w: the reason) | "shut" | "full" | "wait" | "place" | "bad" }     k = her page's own word for this jar: sent twice, it's left once
//   POST /moon/jar/news   { pid, sec } → { ok, news, mine }      POST /moon/jar/told { pid, sec, i: [ids] } → { ok }     (each piece of news once)
//   POST /moon/jar/report { pid, sec, i } → { ok }
//   POST /moon/jar/review/list { pid, sec } → { ok, list: [{ b, u, at, seen, said: [reported notes], had: [the notes that were taken out] }] }      POST /moon/jar/review/done { pid, sec, b, let: 1 | 0 } → { ok }     (staff only)
import { NOTE, grid, jarSpot, thingOf } from "../3d/js/features/space/moon/jar-data.js";
import { noteWhy, tidyNote } from "../3d/js/features/space/moon/jar-rules.js";

const DAY = 86400000;
export const CONFIG = {
  v: 1,
  need: 2, reportMs: 14 * DAY,  // reports from different accounts within that time → shut (the owner: "Make it 2 reports needed")
  ageMs: DAY,                   // … from accounts at least this old
  waiting: NOTE.waiting,        // jars of one account that may wait at once
  holdMs: 40 * 60000,           // a jar somebody is walking toward isn't given to anybody else for that long
  keepMs: 30 * DAY,             // an opened jar is kept that long (so its note can be reported, and its writer told)
  maxRows: 20000, evict: 100,
  leaveGapMs: 20000, openGapMs: 60000, lookGapMs: 1500, ipGapMs: 200, reportGapMs: 2000,
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, KEY_RE = /^[a-z0-9]{8,20}$/;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), madeOf(pid), blocked(a, b), roleOf(pid) → "admin" | "qa" | "", on() → bool (the kill
 *  switch), clock, config } */
export function createJars(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), hits = new Map(), on = () => (opts.on ? !!opts.on() : false);
  let ready = false, rows = -1, cleaned = 0;
  function schema() {
    if (ready) return;
    // fp: "" it waits · an account · "-" somebody whose account is gone.   hp / ht: for whom it is kept, since when.   k: the writer's page's own word for it
    q("CREATE TABLE IF NOT EXISTS moonjars (id INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT, k TEXT, th INTEGER, note TEXT, x REAL, z REAL, at INTEGER, fp TEXT DEFAULT '', fat INTEGER DEFAULT 0, told INTEGER DEFAULT 0, hp TEXT DEFAULT '', ht INTEGER DEFAULT 0)");
    q("CREATE INDEX IF NOT EXISTS moonjars_wait ON moonjars (fp, at)"); q("CREATE INDEX IF NOT EXISTS moonjars_pid ON moonjars (pid, fp)"); q("CREATE INDEX IF NOT EXISTS moonjars_hold ON moonjars (hp)");
    q("CREATE TABLE IF NOT EXISTS moonjar_reports (w TEXT, by TEXT, note TEXT, at INTEGER, c INTEGER, PRIMARY KEY (w, by))"); q("CREATE INDEX IF NOT EXISTS moonjar_reports_by ON moonjar_reports (by)");
    q("CREATE TABLE IF NOT EXISTS moonjar_shut (b INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT UNIQUE, at INTEGER, had TEXT DEFAULT '[]', seen INTEGER DEFAULT 0)");
    ready = true;
  }
  const rate = (key, gap, now) => { const last = hits.get(key); if (gap > 0 && last != null && now - last < gap && now >= last) return false; hits.set(key, now); if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 120000) hits.delete(k); return true; };
  async function auth(body) {
    if (!body || typeof body !== "object" || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    return ah && ah === await sha(body.sec) && name(body.pid) ? body.pid : null;
  }
  const name = (pid) => (pid && PID_RE.test(pid) && opts.nameOf && opts.nameOf(pid)) || "", role = (pid) => (opts.roleOf && opts.roleOf(pid)) || "";
  const ok = (b = {}) => ({ status: 200, body: Object.assign({ ok: true }, b) }), no = (why, x = {}) => ({ status: 200, body: Object.assign({ ok: false, why }, x) }), slow = () => ({ status: 429, body: { ok: false, why: "rate" } });
  const apart = (a, b) => !!(opts.blocked && opts.blocked(a, b)), isShut = (pid) => q("SELECT 1 AS k FROM moonjar_shut WHERE pid = ?", pid).length > 0;
  const mine = (pid) => Number(q("SELECT COUNT(*) AS n FROM moonjars WHERE pid = ? AND fp = ''", pid)[0].n);
  const news = (pid) => q("SELECT id, fp, th FROM moonjars WHERE pid = ? AND fp > '' AND told = 0 ORDER BY fat LIMIT 6", pid).map((r) => ({ i: Number(r.id), by: apart(pid, r.fp) ? "" : name(r.fp), th: Number(r.th) }));
  const jarId = (v) => (Number.isInteger(v) && v > 0 && v < 1e12 ? v : 0);

  /** The jar that is kept for her, or the one that has waited longest and may be hers */
  function findFor(me, now) {
    const fits = (r) => r.pid !== me && !apart(me, r.pid) && !q("SELECT 1 AS k FROM moonjar_reports WHERE w = ? AND by = ?", r.pid, me).length;
    const held = q("SELECT * FROM moonjars WHERE hp = ? AND fp = '' AND ht > ?", me, now - cfg.holdMs)[0]; if (held && fits(held)) return held;
    // (nobody has more than a few waiting, so a page of them always gets past the ones she can't have)
    for (const r of q("SELECT * FROM moonjars WHERE fp = '' AND pid <> ? AND (hp = '' OR ht <= ?) ORDER BY at LIMIT 60", me, now - cfg.holdMs)) if (fits(r)) { q("UPDATE moonjars SET hp = '' WHERE hp = ? AND fp = ''", me); q("UPDATE moonjars SET hp = ?, ht = ? WHERE id = ?", me, now, r.id); return r; }
    return null;
  }
  /** What nobody needs any more */
  function clean(now) { if (now - cleaned < 3600000 && now >= cleaned) return; cleaned = now; rows = -1; q("DELETE FROM moonjars WHERE fp > '' AND fat < ?", now - cfg.keepMs); q("DELETE FROM moonjar_reports WHERE at < ? AND w NOT IN (SELECT pid FROM moonjar_shut)", now - Math.max(cfg.reportMs, cfg.keepMs) * 6); }
  /** The second report: her notes that wait are taken out, and she can't write one till somebody has looked */
  function shut(w, now) {
    const had = q("SELECT note FROM moonjars WHERE pid = ? AND fp = '' AND note <> ''", w).map((r) => r.note);
    q("UPDATE moonjars SET note = '' WHERE pid = ? AND fp = ''", w);
    if (!isShut(w)) q("INSERT INTO moonjar_shut (pid, at, had) VALUES (?, ?, ?)", w, now, JSON.stringify(had));
  }

  async function handle(path, method, body, ip) {
    const now = clock(), what = path.slice("/moon/jar/".length);
    if (method === "GET" && what === "config") return { status: 200, body: on() ? { v: cfg.v, cfg: { max: NOTE.max, waiting: cfg.waiting, need: cfg.need } } : { v: cfg.v, off: 1 } };
    if (method !== "POST" || !["look", "open", "leave", "news", "told", "report", "review/list", "review/done"].includes(what)) return { status: 404, body: { error: "not found" } };
    if (!on()) return no("off");
    schema(); const pid = await auth(body); if (!pid) return { status: 403, body: { ok: false, why: "who" } };
    if (!rate("i:" + ip, cfg.ipGapMs, now) || !rate(what + ":" + pid, { look: cfg.lookGapMs, news: cfg.lookGapMs, report: cfg.reportGapMs }[what] || 0, now)) return slow();
    if (what.startsWith("review/")) return review(what.slice(7), body, pid);

    if (what === "look") { clean(now); const r = findFor(pid, now); return ok(Object.assign({ jar: r ? { i: Number(r.id), x: Number(r.x), z: Number(r.z) } : null, mine: mine(pid), news: news(pid) }, isShut(pid) ? { shut: 1 } : {})); }
    if (what === "news") return ok({ news: news(pid), mine: mine(pid) });
    if (what === "told") { for (const i of (Array.isArray(body.i) ? body.i : []).slice(0, 10)) if (jarId(i)) q("UPDATE moonjars SET told = 1 WHERE id = ? AND pid = ? AND fp > ''", i, pid); return ok(); }

    if (what === "open") {
      const i = jarId(body.i), r = i ? q("SELECT * FROM moonjars WHERE id = ?", i)[0] : null; if (!r || r.pid === pid || (r.fp && r.fp !== pid)) return no("gone");
      if (!r.fp) {
        // (only the one that was kept for her: nobody can go through them by number)
        if (r.hp !== pid || apart(pid, r.pid)) return no("gone"); if (!rate("o:" + pid, cfg.openGapMs, now)) return no("wait");
        q("UPDATE moonjars SET fp = ?, fat = ?, hp = '' WHERE id = ? AND fp = ''", pid, now, i);
      }
      const reported = q("SELECT 1 AS k FROM moonjar_reports WHERE w = ? AND by = ?", r.pid, pid).length > 0, wet = !!r.note && !!noteWhy(r.note), note = wet || reported || apart(pid, r.pid) ? "" : r.note;
      return ok(Object.assign({ th: Number(r.th), note, n: name(r.pid), at: Number(r.at) }, wet ? { wet: 1 } : {}));
    }
    if (what === "report") {
      const i = jarId(body.i), r = i ? q("SELECT * FROM moonjars WHERE id = ? AND fp = ?", i, pid)[0] : null;
      if (r && r.note && r.pid !== pid) {
        q("UPDATE moonjars SET told = 1 WHERE id = ?", i);          // (the writer doesn't hear any more that it was she who opened it)
        const c = now - ((opts.madeOf && opts.madeOf(pid)) || now) >= cfg.ageMs ? 1 : 0;          // (an account of today: the note goes from her book all the same, it just doesn't count)
        const was = q("SELECT c FROM moonjar_reports WHERE w = ? AND by = ?", r.pid, pid)[0];
        if (!was) q("INSERT INTO moonjar_reports (w, by, note, at, c) VALUES (?, ?, ?, ?, ?)", r.pid, pid, r.note, now, c); else if (c && !Number(was.c)) q("UPDATE moonjar_reports SET note = ?, at = ?, c = 1 WHERE w = ? AND by = ?", r.note, now, r.pid, pid);
        if (q("SELECT COUNT(*) AS n FROM moonjar_reports WHERE w = ? AND c = 1 AND at > ?", r.pid, now - cfg.reportMs)[0].n >= cfg.need) shut(r.pid, now);
      }
      return ok();
    }
    // leave
    const th = body.th, note = typeof body.note === "string" ? tidyNote(body.note.slice(0, 900)) : null, x = grid(Number(body.x)), z = grid(Number(body.z)); if (!thingOf(th) || note === null || typeof body.k !== "string" || !KEY_RE.test(body.k)) return no("bad");
    const same = q("SELECT id FROM moonjars WHERE pid = ? AND k = ?", pid, body.k)[0]; if (same) return ok({ i: Number(same.id) });
    if (!jarSpot(x, z)) return no("place"); const barred = isShut(pid); if (note && barred) return no("shut"); if (note || !barred) { const w = noteWhy(note); if (w) return no("text", { w }); }          // (only who can't write one leaves a jar without a note)
    if (mine(pid) >= cfg.waiting) return no("full"); if (!rate("l:" + pid, cfg.leaveGapMs, now)) return no("wait");
    if (rows < 0) rows = Number(q("SELECT COUNT(*) AS n FROM moonjars")[0].n);
    if (rows >= cfg.maxRows) { const n = Math.max(1, Math.min(cfg.evict, Math.floor(cfg.maxRows / 2))); q("DELETE FROM moonjars WHERE id IN (SELECT id FROM moonjars ORDER BY (fp = ''), at LIMIT ?)", n); rows -= n; }          // (the found ones first)
    q("INSERT INTO moonjars (pid, k, th, note, x, z, at) VALUES (?, ?, ?, ?, ?, ?, ?)", pid, body.k, th, note, x, z, now); rows++;
    return ok({ i: Number(q("SELECT id FROM moonjars WHERE pid = ? AND k = ?", pid, body.k)[0].id) });
  }

  /** 🛡️ Somebody looks: the words that were reported, the ones that were taken out, and yes or no. */
  function review(what, body, pid) {
    if (!role(pid)) return { status: 403, body: { ok: false, why: "staff" } }; const J = (s) => { try { return JSON.parse(s); } catch (e) { return []; } };
    if (what === "list") return ok({ list: q("SELECT * FROM moonjar_shut ORDER BY seen, at LIMIT 50").map((r) => ({ b: Number(r.b), u: name(r.pid), at: Number(r.at), seen: Number(r.seen), mine: r.pid === pid ? 1 : 0, said: q("SELECT note FROM moonjar_reports WHERE w = ? ORDER BY at DESC LIMIT 10", r.pid).map((x) => x.note), had: J(r.had) })) });
    const r = q("SELECT * FROM moonjar_shut WHERE b = ?", Number(body.b) || 0)[0]; if (!r) return no("gone"); if (r.pid === pid) return no("yours");          // (nobody decides about their own)
    if (body.let) { q("DELETE FROM moonjar_shut WHERE pid = ?", r.pid); q("DELETE FROM moonjar_reports WHERE w = ? AND c = 1", r.pid); } else q("UPDATE moonjar_shut SET seen = 1 WHERE b = ?", r.b);
    return ok();
  }
  /** How many somebody has to look at */
  const waiting = () => { if (!on()) return 0; schema(); return Number(q("SELECT COUNT(*) AS n FROM moonjar_shut WHERE seen = 0")[0].n); };
  /** An account was deleted: its jars with their notes go, and its reports, and what others reported about it. A jar it opened stays opened, by nobody. */
  function releaseAll(pid) { schema(); rows = -1; q("DELETE FROM moonjars WHERE pid = ?", pid); q("UPDATE moonjars SET fp = '-' WHERE fp = ?", pid); q("UPDATE moonjars SET hp = '' WHERE hp = ?", pid); q("DELETE FROM moonjar_reports WHERE w = ? OR by = ?", pid, pid); q("DELETE FROM moonjar_shut WHERE pid = ?", pid); }
  return { handle, releaseAll, waiting, cfg };
}
