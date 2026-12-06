// Shared Road — 🏷️ NAMES ON BUILDINGS (roadmap 58, ci/power-server; the owner 2026-12-06: "it would need to be server
// wide and show for everyone custom names on buildings just use the current names filter for that").
// The owner approved the server change on 2026-12-06 (AGENTS.md golden rule 3); deployed with the "Deploy Shared Road worker" workflow.
//
// ADDITIVE like /homes/* and /shops/*: new HTTP endpoints under /plaques/* on the existing global Board object + ONE small
// table; nothing that exists changes shape; an old client never calls it; a new client against an old server gets a 404
// on /plaques/config and keeps its plaques local (her own from her save, friends' from room notes). KILL SWITCH:
// world.mjs › WORLD.plaques (off: /plaques/config says { off: 1 } and every call is refused → the games go local again).
//
// What it keeps (one row per sponsored place — 7 places today): the place id (from the game's own table,
// 3d/js/features/power/data.js › PLACES — never typed), the dedication TEXT (checked here by the SAME filter the
// usernames use: features/accounts/rules.js › checkText — the username blocklists, spaces allowed, ≤ 32), the owner's
// random player id, when, the price she paid, the reporters (≤ 10 ids), the record it replaced (for a release in the
// first minute), when the text last changed. No IP (rate limits live in memory for seconds), nothing about the person.
//
// The rules are the GAME'S rules, imported (features/power/rules.js › quote): one sponsor a place; held `hold` real days;
// then 1.5× the last price takes it; the hospital wings are forever. Coins stay on the device (as everything does): the
// client claims HERE first, then pays on her phone; a claim it couldn't pay for is released within releaseMs.
//   • a text is refused with the filter's reason ({ ok: false, why: "text", w: "<the WHY line>" })
//   • 🚩 report: reportsToReplace (3) different accounts → the text becomes a generated safe name ("A Friend, Knish4821"),
//     exactly like a reported username; the owner may type a new one (the filter again)
//   • an account holds at most perAccount (3) places; writes: one per writeGapMs per account AND per ipGapMs per IP
import * as A from "../3d/js/features/accounts/rules.js";
import * as R from "../3d/js/features/power/rules.js";
import { PLACES } from "../3d/js/features/power/data.js";

export const CONFIG = {
  v: 1,
  perAccount: 3,                // places one account can hold at once
  reportsToReplace: 3,          // different accounts → the generated name
  releaseMs: 60 * 1000,         // a claim the client couldn't pay for: released (the old record back) within this
  textGapMs: 20 * 3600 * 1000,  // the owner changes her text at most this often ("the engraver comes once a day")
  writeGapMs: 600, ipGapMs: 200,
};
const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const TOWNS = { midwood: "mw:", lakewood: "lw:" };
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), on() → bool (the kill switch), clock, config } */
export function createPlaques(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map();
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS plaques (id TEXT PRIMARY KEY, town TEXT, text TEXT, owner TEXT, at INTEGER, price INTEGER, reports TEXT DEFAULT '', prev TEXT DEFAULT '', textAt INTEGER DEFAULT 0)");
    q("CREATE INDEX IF NOT EXISTS plaques_owner ON plaques (owner)");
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
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;          // (an account with a username)
    return body.pid;
  }
  const ok = (b) => ({ status: 200, body: b });
  const no = (why, extra = {}) => ok(Object.assign({ ok: false, why }, extra));
  const rowOf = (id) => q("SELECT * FROM plaques WHERE id = ?", id)[0] || null;
  const recOf = (r) => (r ? { id: r.id, text: r.text, by: r.owner, at: r.at, price: r.price } : null);
  const pub = (r, me) => ({ id: r.id, text: r.text, at: r.at, price: r.price, o: (opts.nameOf && opts.nameOf(r.owner)) || "", mine: me && r.owner === me ? 1 : 0 });

  async function handle(path, method, body, ip, query = {}) {
    schema();
    const now = clock();
    const on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/plaques/config" && !on) return ok({ v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    if (method === "GET" && path === "/plaques/config") return ok({ v: cfg.v, cfg: { places: PLACES.map((p) => p.id), perAccount: cfg.perAccount, reportsToReplace: cfg.reportsToReplace, max: A.TEXT_MAX } });
    if (method === "GET" && path === "/plaques/list") {
      const pre = TOWNS[String(query.town || "")];
      if (!pre) return { status: 400, body: { error: "bad town" } };
      const me = PID_RE.test(String(query.pid || "")) ? String(query.pid) : "";
      return ok({ list: q("SELECT * FROM plaques WHERE town = ? LIMIT 40", String(query.town)).map((r) => pub(r, me)) });
    }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    const P = R.placeById(String(body.id || ""));
    if (!P) return no("place");
    const row = rowOf(P.id);

    if (path === "/plaques/claim") {
      const d = R.dedication(body.text);
      if (d.why) return no("text", { w: d.why });
      const q1 = R.quote(P, recOf(row), pid, now);
      if (!q1.ok) return no(q1.why, q1.days ? { days: q1.days } : {});
      if (!(Number(body.price) >= q1.price)) return no("price", { price: q1.price });
      const held = q("SELECT COUNT(*) AS n FROM plaques WHERE owner = ?", pid)[0];
      if (held && held.n >= cfg.perAccount) return no("cap", { cap: cfg.perAccount });
      const prev = row ? JSON.stringify({ text: row.text, owner: row.owner, at: row.at, price: row.price, textAt: Number(row.textAt) || 0 }) : "";
      q("INSERT INTO plaques (id, town, text, owner, at, price, reports, prev, textAt) VALUES (?, ?, ?, ?, ?, ?, '', ?, ?) ON CONFLICT (id) DO UPDATE SET text = excluded.text, owner = excluded.owner, at = excluded.at, price = excluded.price, reports = '', prev = excluded.prev, textAt = excluded.textAt",
        P.id, P.town, d.text, pid, now, Math.floor(q1.price), prev, now);
      return ok({ ok: true, price: q1.price });
    }
    if (path === "/plaques/release") {                 // (the coins didn't move: put back what was there)
      if (!row || row.owner !== pid || now - row.at > cfg.releaseMs) return no("none");
      let p = null; try { p = row.prev ? JSON.parse(row.prev) : null; } catch (e) { p = null; }
      if (p) q("UPDATE plaques SET text = ?, owner = ?, at = ?, price = ?, reports = '', prev = '', textAt = ? WHERE id = ?", p.text, p.owner, p.at, p.price, Number(p.textAt) || 0, P.id);
      else q("DELETE FROM plaques WHERE id = ?", P.id);
      return ok({ ok: true });
    }
    if (path === "/plaques/text") {
      if (!row || row.owner !== pid) return no("mine");
      if (now - (Number(row.textAt) || 0) < cfg.textGapMs) return no("wait");
      const d = R.dedication(body.text);
      if (d.why) return no("text", { w: d.why });
      q("UPDATE plaques SET text = ?, reports = '', textAt = ? WHERE id = ?", d.text, now, P.id);
      return ok({ ok: true });
    }
    if (path === "/plaques/report") {
      if (!row || row.owner === pid) return no("none");
      const by = new Set((row.reports || "").split(",").filter(Boolean)); by.add(pid);
      if (by.size >= cfg.reportsToReplace) { q("UPDATE plaques SET text = ?, reports = '' WHERE id = ?", R.replaced(), P.id); return ok({ ok: true, replaced: true }); }
      q("UPDATE plaques SET reports = ? WHERE id = ?", [...by].slice(0, 10).join(","), P.id);
      return ok({ ok: true });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: her plaques stay (they were paid for), the name on them becomes the generated one. */
  function releaseAll(pid) { schema(); for (const r of q("SELECT id FROM plaques WHERE owner = ?", pid)) q("UPDATE plaques SET text = ?, owner = '', reports = '' WHERE id = ?", R.replaced(), r.id); }
  return { handle, releaseAll, cfg };
}
