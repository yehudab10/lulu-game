// Shared Road — 🐾 TYPED PET NAMES (the owner, 2026-12-13, to the coordinator: "Yes pet names should be typed by the
// player. Do the server changes."). Deployed with the "Deploy Shared Road worker" workflow (golden rule 3: the owner's yes).
//
// ADDITIVE like /plaques/*: new HTTP endpoints under /pets/* on the existing global Board object + TWO small tables;
// nothing that exists changes shape; an old client never calls it; a new client against an old server gets a 404 and
// keeps every pet on its LIST name for other players (features/pets/names.js). KILL SWITCH: world.mjs › WORLD.petnames
// (off: /pets/config says { off: 1 } and every call is refused → other players see list names again).
//
// Why the server: other players read a pet's name, so it is treated exactly like a username or a plaque. The text never
// rides the multiplayer wire: her game offers it HERE, the SAME filter the game uses decides
// (features/pets/rules.js › checkName = the username blocklists, 1–14 characters, letters / digits / space / ' / -), and
// every viewer asks HERE for it with her name ticket (the way a username is read). A patched client can't show a name
// this file never passed.
//
// What it keeps: one row per named pet — the owner's random player id, the pet's number in her save (1…), the name, when.
// And one row per account that has been reported: who reported (≤ 10 ids) and until when her typed names are refused.
// No IP (rate limits live in memory for seconds), nothing about the person.
//   • POST /pets/name  { pid, sec, no, name } → { ok: true, name } | { ok: false, why: "text", w } | { ok: false, why: "reported" | "wait" | "cap" | "no" }
//       name "" = clear. The same name again = yes again (her game re-offers after a restart). A DIFFERENT name for the
//       same pet at most once per changeGapMs (a name is not a chat line).
//   • POST /pets/names { q: [[room, rid, ticket, no], …] } → { n: [name | null, …] }   (no account needed: a label)
//   • 🚩 a report on a PLAYER's name (/acct/report) counts against her pets' names too (accounts.mjs › opts.onReport →
//     `reported`): reportsToDrop (3) different accounts → every typed name of hers is dropped (her pets are their list
//     names again for everyone) and typed names are refused for refuseDays.
//   • her account deleted → her rows go (`releaseAll`).
import { checkName, tidyName, NAME_MAX, NAME_WHY } from "../3d/js/features/pets/rules.js";

export const CONFIG = {
  v: 1,
  perAccount: 12,                 // named pets one account can hold (she owns ≤ 4 at once; numbers of old pets linger)
  maxNo: 9999,                    // a pet's number in her save
  reportsToDrop: 3,               // different accounts → her typed names are dropped
  reportDays: 14,                 // … within this many days
  refuseDays: 7,                  // … and refused for this long
  changeGapMs: 12 * 3600 * 1000,  // a DIFFERENT name for the same pet at most this often
  writeGapMs: 600, ipGapMs: 200, readGapMs: 250,
};
const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const DAY = 86400000;
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), pidOfTicket(t, room, rid, now) → pid | null (async),
 *  on() → bool (the kill switch), clock, config } */
export function createPetNames(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map();
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS petnames (pid TEXT, no INTEGER, name TEXT, at INTEGER, PRIMARY KEY (pid, no))");
    q("CREATE TABLE IF NOT EXISTS petflags (pid TEXT PRIMARY KEY, reports TEXT DEFAULT '', rat INTEGER DEFAULT 0, until INTEGER DEFAULT 0)");
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (now - last < gap) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;          // (an account with a username, like a plaque)
    return body.pid;
  }
  const ok = (b) => ({ status: 200, body: b });
  const no = (why, extra = {}) => ok(Object.assign({ ok: false, why }, extra));
  const flagOf = (pid) => q("SELECT * FROM petflags WHERE pid = ?", pid)[0] || null;
  const goodNo = (n) => Number.isInteger(n) && n >= 1 && n <= cfg.maxNo;

  async function handle(path, method, body, ip) {
    schema();
    const now = clock();
    const on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/pets/config") return ok(on ? { v: cfg.v, cfg: { max: NAME_MAX, reportsToDrop: cfg.reportsToDrop } } : { v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    if (method !== "POST") return { status: 404, body: { error: "not found" } };

    // names for the pets other players have with them (no account needed: it's what the label over a pet shows)
    if (path === "/pets/names") {
      const list = Array.isArray(body && body.q) ? body.q.slice(0, 30) : [];
      if (!rate("r:" + ip, cfg.readGapMs, now)) return { status: 429, body: { error: "slow" } };
      const out = [];
      for (const e of list) {
        const [room, rid, t, n] = Array.isArray(e) ? e : [];
        const num = Number(n);
        const pid = goodNo(num) && opts.pidOfTicket ? await opts.pidOfTicket(String(t), String(room), String(rid), now) : null;
        const row = pid && (!opts.nameOf || opts.nameOf(pid)) ? q("SELECT name FROM petnames WHERE pid = ? AND no = ?", pid, num)[0] : null;
        out.push(row && !checkName(row.name) ? row.name : null);      // (the filter again on the way out: a list that grew)
      }
      return ok({ n: out });
    }

    if (path === "/pets/name") {
      const pid = await auth(body);
      if (!pid) return { status: 403, body: { error: "who are you" } };
      if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
      const num = Number(body.no);
      if (!goodNo(num)) return no("no");
      const raw = typeof body.name === "string" ? body.name.slice(0, 60) : "";
      if (raw === "") { q("DELETE FROM petnames WHERE pid = ? AND no = ?", pid, num); return ok({ ok: true, name: "" }); }
      const why = raw !== tidyName(raw) ? "chars" : checkName(raw);
      if (why) return no("text", { w: NAME_WHY[why] || NAME_WHY.refused });
      const f = flagOf(pid);
      if (f && Number(f.until) > now) return no("reported");
      const row = q("SELECT * FROM petnames WHERE pid = ? AND no = ?", pid, num)[0] || null;
      if (row && row.name === raw) return ok({ ok: true, name: raw });
      if (row && now - Number(row.at) < cfg.changeGapMs) return no("wait");
      if (!row && q("SELECT COUNT(*) AS n FROM petnames WHERE pid = ?", pid)[0].n >= cfg.perAccount) {
        const oldest = q("SELECT no FROM petnames WHERE pid = ? ORDER BY at ASC LIMIT 1", pid)[0];      // (a pet long gone makes room)
        if (!oldest) return no("cap");
        q("DELETE FROM petnames WHERE pid = ? AND no = ?", pid, oldest.no);
      }
      q("INSERT INTO petnames (pid, no, name, at) VALUES (?, ?, ?, ?) ON CONFLICT (pid, no) DO UPDATE SET name = excluded.name, at = excluded.at", pid, num, raw, now);
      return ok({ ok: true, name: raw });
    }
    return { status: 404, body: { error: "not found" } };
  }

  /** 🚩 accounts.mjs counted a report of `src` on `dst`'s name: it counts against her pets' names too. → true when dropped */
  function reported(dst, src, now = clock()) {
    schema();
    if (!PID_RE.test(String(dst)) || !PID_RE.test(String(src)) || dst === src) return false;
    if (!q("SELECT COUNT(*) AS n FROM petnames WHERE pid = ?", dst)[0].n) return false;      // (nothing typed: nothing to report)
    const f = flagOf(dst);
    const fresh = !f || now - Number(f.rat) > cfg.reportDays * DAY;
    const by = new Set(fresh ? [] : String(f.reports || "").split(",").filter(Boolean)); by.add(src);
    const rat = fresh ? now : Number(f.rat);
    if (by.size >= cfg.reportsToDrop) {
      q("DELETE FROM petnames WHERE pid = ?", dst);
      q("INSERT INTO petflags (pid, reports, rat, until) VALUES (?, '', 0, ?) ON CONFLICT (pid) DO UPDATE SET reports = '', rat = 0, until = excluded.until", dst, now + cfg.refuseDays * DAY);
      return true;
    }
    q("INSERT INTO petflags (pid, reports, rat, until) VALUES (?, ?, ?, 0) ON CONFLICT (pid) DO UPDATE SET reports = excluded.reports, rat = excluded.rat", dst, [...by].slice(0, 10).join(","), rat);
    return false;
  }
  /** An account was deleted: her pets' names and her flag go. */
  function releaseAll(pid) { schema(); q("DELETE FROM petnames WHERE pid = ?", pid); q("DELETE FROM petflags WHERE pid = ?", pid); }
  return { handle, reported, releaseAll, cfg };
}
