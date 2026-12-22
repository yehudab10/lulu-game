// Shared Road — 📐 THE BIG IDEA, FOR EVERYBODY (roadmap 88, ci/works + ci/bigidea; the owner, 2026-12-22: "the new system should be
// affecting everyone. Players and npcs should be able to act with what a player does whether it's a law or a building").
//
// ADDITIVE like /plaques/* and /civic/*: new HTTP endpoints under /ideas/* on the existing global Board object + TWO small tables,
// made only once the switch is on. An old client never calls it; a new client against an old server gets a 404 on /ideas/config and
// keeps her ideas her own town's. KILL SWITCH: world.mjs › WORLD.ideas (0: /ideas/config says { off: 1 }, everything else 503).
//
// ONE ROW per idea, laws and buildings alike (3d/js/features/bigidea/ideas.js › ONE ROW FOR EVERYBODY): who (player id + username),
// the ids and small numbers of her sentence, when, how far, her answers, how many others said yes / no. No typed text, no coins, no IP
// (rate limits live in memory for seconds). The voters are kept beside it (one answer a player) and never sent out.
//
// What the relay decides, because a row can't: who she is (the account's secret, the username — never the body's word for it) · that a
// mayor is the mayor (civic's office) · one thing on a lot, one lot a player in a town · beats no faster than time passes, answers only
// added · one answer a player, never on her own idea · when it's over: fought down (replay), its time up, or its owner not seen.
// PARTNERS (WORLD.ideaMates, OFF first; /ideas/config says { cfg: { mates: 1 } } when on): a player asks to go in on somebody's idea, the
// owner says yes to one. The partner's answers are kept beside the owner's (`p`) and count on the next beat. Who asked is told to the
// owner alone. No coins, no text: each pays her own part on her own phone.   ask · mate (yes / no, the owner) · help · leave (POST)
//   /ideas/config · /ideas/list?town= (GET) · start · beat · site · answer · keep · end · hello · report (POST { pid, sec, … })
import * as I from "../3d/js/features/bigidea/ideas.js";
import { isLot, openLots, buildMins, LOTS } from "../3d/js/features/works/lots.js";

const DAY = 86400000;
export const CONFIG = {
  v: 1,
  holdDays: 14,                // a lot is hers this long; she may keep it again (ground rent, on her device) in the last keepDays
  keepDays: 4,                 // after that it stands until somebody else wants the lot: outbid only when her time is up
  lawDays: 7,                  // a law, a price, a parade: this long at the most, then it's over
  idleDays: 6,                 // its owner not seen this long → it's gone, whatever it was
  seenGapMs: 3600 * 1000,
  startGapMs: 8000, writeGapMs: 700, ipGapMs: 150,
  rushMs: 25000,               // the crew on overtime still needs this long
  asks: 5, ways: 5, helps: 2,  // people waiting to go in on one idea · ideas one account can be asking for or a partner in · a partner's answers a beat
  live: 8,                     // rows one account can have going at once (each is read by everybody in the town)
  reportsToEnd: 5, downMs: DAY, // different accounts → it's taken down tomorrow, and she waits a while before the next one
  againMs: 3 * DAY, goneMs: 30 * DAY,          // …this long · how long she can still be told why something of hers went
  list: 120, maxRows: 4000,
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, ID_RE = /^i[a-z0-9]{6,20}$/;
const TOWNS = new Set(Object.values(I.WHERE).map((w) => w.town));
async function sha(s) { const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s))); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
/** How long it takes to build (ms): the same number the game shows. */
export const buildMs = (i) => buildMins({ opts: i[5] }) * 60000;

/** q(sql, ...args) → rows. opts: { mates(), sechOf(pid), nameOf(pid), mayorOf(town) → pid | "", on(), clock, rand, config } */
export function createIdeas(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), rand = opts.rand || Math.random, hits = new Map();
  let ready = false, swept = 0;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS ideas (id TEXT PRIMARY KEY, town TEXT, lot TEXT DEFAULT '', owner TEXT, t INTEGER, b INTEGER DEFAULT 0, row TEXT, votes TEXT DEFAULT '[]', rush INTEGER DEFAULT 0, open INTEGER DEFAULT 0, seen INTEGER, til INTEGER, reports TEXT DEFAULT '', down INTEGER DEFAULT 0)");
    q("CREATE INDEX IF NOT EXISTS ideas_town ON ideas (town)"); q("CREATE INDEX IF NOT EXISTS ideas_owner ON ideas (owner)");
    q("CREATE UNIQUE INDEX IF NOT EXISTS ideas_lot ON ideas (lot) WHERE lot <> ''");          // (two people, one lot, the same second: the table says no)
    q("CREATE TABLE IF NOT EXISTS idea_votes (id TEXT, pid TEXT, yes INTEGER, PRIMARY KEY (id, pid))");
    q("CREATE TABLE IF NOT EXISTS idea_gone (id TEXT PRIMARY KEY, owner TEXT, why TEXT, t INTEGER)"); q("CREATE INDEX IF NOT EXISTS idea_gone_owner ON idea_gone (owner)");      // (so she's told: "fell" · "reports" · "lot" · "idle")
    q("CREATE TABLE IF NOT EXISTS idea_mates (id TEXT, pid TEXT, st INTEGER, t INTEGER, PRIMARY KEY (id, pid))"); q("CREATE INDEX IF NOT EXISTS idea_mates_pid ON idea_mates (pid)");      // (st: 0 asked · 1 partner · -1 the owner said no)
    ready = true;
  }
  const rate = (key, gap, now) => { if (now - (hits.get(key) || -1e12) < gap) return false; hits.set(key, now); if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k); return true; };
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const h = opts.sechOf ? opts.sechOf(body.pid) : null; if (!h || h !== await sha(body.sec)) return null;
    return opts.nameOf && !opts.nameOf(body.pid) ? null : body.pid;
  }
  const ok = (b) => ({ status: 200, body: b }), no = (why, x = {}) => ok(Object.assign({ ok: false, why }, x));
  const get = (id) => (ID_RE.test(String(id)) ? q("SELECT * FROM ideas WHERE id = ?", id)[0] : null) || null;
  const drop = (r, why) => { q("DELETE FROM ideas WHERE id = ?", r.id); q("DELETE FROM idea_votes WHERE id = ?", r.id); q("DELETE FROM idea_mates WHERE id = ?", r.id); if (why) q("INSERT OR REPLACE INTO idea_gone (id, owner, why, t) VALUES (?, ?, ?, ?)", r.id, r.owner, why, clock()); };
  const J = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };
  const matesOn = () => !!(opts.mates && opts.mates()), mateOf = (id) => (q("SELECT pid FROM idea_mates WHERE id = ? AND st = 1", id)[0] || {}).pid || "", name = (p) => (opts.nameOf && opts.nameOf(p)) || "";
  const mateName = (id) => { const p = mateOf(id); return p ? name(p) : ""; };
  /** …what only its owner is told (never from a GET: a player id is no secret). */
  const own = (r, pid) => { const x = pub(r, pid); if (x && matesOn()) x.asks = q("SELECT pid FROM idea_mates WHERE id = ? AND st = 0 ORDER BY t, rowid", r.id).map((m) => name(m.pid)).filter(Boolean); return x; };
  /** A table row → the Row everybody gets (null: not one any more, e.g. a word that left the game). */
  function rowOf(r) {
    const o = J(r.row, null); if (!o) return null;
    const c = J(r.votes, []).filter((x) => x[0] <= r.b), row = I.cleanRow({ v: 1, id: r.id, by: r.owner, n: (opts.nameOf && opts.nameOf(r.owner)) || "", t: r.t, b: r.b, i: o.i, w: o.w, a: o.a || [], c, p: (o.p || []).filter((x) => x[0] <= r.b), j: o.j, m: mateName(r.id) });
    if (row) { if (r.rush || r.open) row.s = [r.rush, r.open]; } return row;
  }
  const sum = (r) => { const v = J(r.votes, []); return [v.reduce((n, x) => n + x[1], 0), v.reduce((n, x) => n + x[2], 0)]; };
  const pub = (r, me) => { const row = rowOf(r); if (!row) return null; delete row.by; const [y, n] = sum(r); return Object.assign(row, { yes: y, no: n, til: r.til }, r.down && r.owner === me ? { down: r.down } : {}, r.owner === me ? { mine: 1 } : {}); };
  /** One answer: it counts on the next beat (what has been, has been). */
  function cast(r, pid, yes) {
    const v = J(r.votes, []), at = r.b + 1, L = v[v.length - 1];
    if (L && L[0] === at) L[1 + (1 - yes)]++; else if (v.length < I.ROW.c) v.push([at, yes, 1 - yes]); else L[1 + (1 - yes)]++;
    q("INSERT INTO idea_votes (id, pid, yes) VALUES (?, ?, ?)", r.id, pid, yes); q("UPDATE ideas SET votes = ? WHERE id = ?", JSON.stringify(v), r.id);
  }
  function sweep(now) {
    if (now - swept < 60000) return; swept = now;
    for (const r of q("SELECT id, owner FROM ideas WHERE down > 0 AND down < ?", now)) drop(r, "reports");
    for (const r of q("SELECT id, owner, seen FROM ideas WHERE seen < ? OR (lot = '' AND til < ?)", now - cfg.idleDays * DAY, now)) drop(r, r.seen < now - cfg.idleDays * DAY ? "idle" : "time");
    q("DELETE FROM idea_gone WHERE t < ?", now - cfg.goneMs);
  }
  /** The ones she's a partner in (her coming by keeps them alive, as the owner's does), and the ones she has asked about. */
  function hers(pid, now) {
    if (!matesOn()) return {}; const L = q("SELECT i.*, m.st AS mst FROM idea_mates m JOIN ideas i ON i.id = m.id WHERE m.pid = ? AND m.st >= 0", pid);
    for (const r of L) if (r.mst === 1 && r.seen < now - cfg.seenGapMs) q("UPDATE ideas SET seen = ? WHERE id = ?", now, r.id);
    return { with: L.filter((r) => r.mst === 1).map((r) => pub(r, pid)).filter(Boolean), asked: L.filter((r) => r.mst === 0).map((r) => r.id) };
  }
  /** Her sentence, as the relay believes it. */
  function sentence(body, pid) {
    if (!Array.isArray(body.i) || JSON.stringify(body.i).length > 700) return null;
    const row = I.cleanRow({ v: 1, id: "", by: pid, t: 1, b: 0, i: body.i, w: Array.isArray(body.w) ? body.w : [0, 0, 0, 0, 0], a: [], c: [] }); if (!row) return null;
    if (row.w[0] && !(opts.mayorOf && opts.mayorOf(row.town) === pid)) return "mayor"; return row;
  }

  async function handle(path, method, body, ip, query = {}) {
    const now = clock(), on = opts.on ? !!opts.on() : true;
    if (path === "/ideas/config" && method === "GET") return ok(on ? { v: cfg.v, now, cfg: { holdDays: cfg.holdDays, keepDays: cfg.keepDays, lawDays: cfg.lawDays, idleDays: cfg.idleDays, live: cfg.live, rushMs: cfg.rushMs, lots: Object.keys(LOTS), ...(matesOn() ? { mates: 1 } : {}) } } : { v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    schema(); sweep(now);
    if (path === "/ideas/list" && method === "GET") {
      const town = String(query.town || ""); if (!TOWNS.has(town)) return { status: 400, body: { error: "bad town" } };
      const me = PID_RE.test(String(query.pid || "")) ? String(query.pid) : "";
      return ok({ now, list: q("SELECT * FROM ideas WHERE town = ? ORDER BY (lot = ''), t DESC LIMIT ?", town, cfg.list).map((r) => pub(r, me)).filter(Boolean) });
    }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body); if (!pid) return { status: 403, body: { error: "who are you" } };
    if (!rate("i:" + ip, cfg.ipGapMs, now) || !rate((path === "/ideas/start" ? "s:" : "p:") + pid, path === "/ideas/start" ? cfg.startGapMs : cfg.writeGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };

    if (path === "/ideas/hello") { q("UPDATE ideas SET seen = ? WHERE owner = ? AND seen < ?", now, pid, now - cfg.seenGapMs); return ok({ ok: true, now, mine: q("SELECT * FROM ideas WHERE owner = ?", pid).map((r) => own(r, pid)).filter(Boolean), ...hers(pid, now), gone: q("SELECT id, why FROM idea_gone WHERE owner = ? ORDER BY t DESC LIMIT 20", pid).map((g) => ({ id: g.id, why: g.why })) }); }
    if (path === "/ideas/start") {
      const S = sentence(body, pid); if (!S) return no("sentence"); if (S === "mayor") return no("mayor");
      const lot = I.WHERE[S.i[2]].kind === "lot" ? S.i[2] : ""; if (lot && !isLot(lot)) return no("lot");
      const mine = q("SELECT id, lot, town, row FROM ideas WHERE owner = ?", pid), same = (r) => { const o = J(r.row, {}).i || []; return o[0] === S.i[0] && o[1] === S.i[1] && o[2] === S.i[2]; };
      if (mine.some(same)) return no("again"); if (mine.length >= cfg.live) return no("busy"); if (lot && mine.some((r) => r.lot && r.town === S.town)) return no("one");
      if ((q("SELECT COUNT(*) AS n FROM ideas")[0] || {}).n >= cfg.maxRows) return no("full");
      if (q("SELECT id FROM idea_gone WHERE owner = ? AND why = 'reports' AND t > ?", pid, now - cfg.againMs).length) return no("wait");
      let was = null;
      if (lot) {
        const held = q("SELECT * FROM ideas WHERE lot = ?", lot)[0]; if (held && held.til > now) return no("taken", { til: held.til });
        if (!openLots(S.town, (l) => q("SELECT id FROM ideas WHERE lot = ?", l).length > 0).includes(lot)) return no("lot"); if (held) { was = held.id; drop(held, "lot"); }
      }
      let id = ""; do id = "i" + now.toString(36) + Math.floor(rand() * 1679616).toString(36).padStart(4, "0"); while (get(id));
      try { q("INSERT INTO ideas (id, town, lot, owner, t, b, row, seen, til) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)", id, S.town, lot, pid, now, JSON.stringify({ i: S.i, w: S.w, a: [] }), now, now + (lot ? cfg.holdDays : cfg.lawDays) * DAY); } catch (e) { return no("taken"); }
      if (lot && body.up) q("UPDATE ideas SET open = ? WHERE id = ?", now, id);          // (it stood already: built before the lot was everybody's, or back from the cousin's garage. Nothing to gain by saying so but the wait)
      // (put up against somebody's idea: that is her one "no" to it, and all it ever does to it)
      const foe = S.i[5].vs ? get(S.i[5].vs) : null; if (foe && foe.owner !== pid && foe.town === S.town && !q("SELECT yes FROM idea_votes WHERE id = ? AND pid = ?", foe.id, pid).length) cast(foe, pid, 0);
      return ok({ ok: true, id, t: now, was, row: pub(get(id), pid) });
    }
    const r = get(body.id); if (!r) return no("gone"); const mine = r.owner === pid, o = J(r.row, {});
    if (path === "/ideas/answer") {
      if (mine || mateOf(r.id) === pid) return no("yours"); if (q("SELECT yes FROM idea_votes WHERE id = ? AND pid = ?", r.id, pid).length) return no("once");
      cast(r, pid, body.yes ? 1 : 0); const s = sum(get(r.id)); return ok({ ok: true, yes: s[0], no: s[1] });
    }
    if (path === "/ideas/report") {
      if (mine) return no("yours"); const by = new Set(String(r.reports || "").split(",").filter(Boolean)); by.add(pid); q("UPDATE ideas SET reports = ? WHERE id = ?", [...by].slice(0, 12).join(","), r.id);
      if (by.size >= cfg.reportsToEnd) q("UPDATE ideas SET down = ? WHERE id = ? AND down = 0", now + cfg.downMs, r.id); return ok({ ok: true });
    }
    if (["/ideas/ask", "/ideas/mate", "/ideas/help", "/ideas/leave"].includes(path) && !matesOn()) return no("mates");
    if (path === "/ideas/ask") {
      if (mine) return no("yours"); if (r.down) return no("reports"); const was = q("SELECT st FROM idea_mates WHERE id = ? AND pid = ?", r.id, pid)[0]; if (was) return no(was.st < 0 ? "once" : "asked"); if (mateOf(r.id)) return no("two");
      if ((q("SELECT COUNT(*) AS n FROM idea_mates WHERE id = ? AND st = 0", r.id)[0] || {}).n >= cfg.asks || (q("SELECT COUNT(*) AS n FROM idea_mates WHERE pid = ? AND st >= 0", pid)[0] || {}).n >= cfg.ways) return no("busy");
      q("INSERT INTO idea_mates (id, pid, st, t) VALUES (?, ?, 0, ?)", r.id, pid, now); return ok({ ok: true });
    }
    if (path === "/ideas/help") {
      if (mateOf(r.id) !== pid) return no("mine"); const at = r.b + 1, p = o.p || [], x = [at, body.who, body.act, 0]; if (p.length >= I.ROW.a || p.filter((y) => y[0] === at).length >= cfg.helps) return no("busy"); if (p.some((y) => y[0] === at && y[1] === body.who)) return no("once");
      const row = I.cleanRow({ v: 1, id: r.id, by: pid, t: r.t, b: at, i: o.i, w: o.w, p: [x] }); if (!row || !row.p || row.p.length !== 1) return no("answers"); o.p = p.concat(row.p); q("UPDATE ideas SET row = ?, seen = ? WHERE id = ?", JSON.stringify(o), now, r.id); return ok({ ok: true, at });
    }
    if (path === "/ideas/leave") { q("DELETE FROM idea_mates WHERE id = ? AND pid = ? AND st >= 0", r.id, pid); return ok({ ok: true }); }
    if (!mine) return no("mine");
    if (path === "/ideas/mate") {          // (yes to one of the people who asked · no to one of them · no to the partner she has: they part)
      const who = q("SELECT pid, st FROM idea_mates WHERE id = ? AND st >= 0", r.id).find((m) => name(m.pid) === String(body.name || "")); if (!who) return no("gone");
      if (!body.yes) q("UPDATE idea_mates SET st = -1 WHERE id = ? AND pid = ?", r.id, who.pid); else { if (mateOf(r.id)) return no("two"); q("UPDATE idea_mates SET st = 1 WHERE id = ? AND pid = ?", r.id, who.pid); q("DELETE FROM idea_mates WHERE id = ? AND st = 0", r.id); if (!o.j) { o.j = r.b + 1; q("UPDATE ideas SET row = ? WHERE id = ?", JSON.stringify(o), r.id); } }
      return ok({ ok: true, row: own(get(r.id), pid) });
    }
    if (path === "/ideas/beat") {
      const b = Math.floor(Number(body.b)), max = 1 + Math.floor((now - r.t) / (r.lot ? I.LOT_MS : I.BEAT_MS)); if (!(b >= r.b && b <= max)) return no("beat", { b: r.b, max });
      // (an answer only a newer phone knows is left out; hers so far still have to stand as they were)
      const old = o.a || [], a = (Array.isArray(body.a) ? body.a.filter((x) => !Array.isArray(x) || typeof x[2] !== "string" || I.ANSWERS.includes(x[2])) : old).slice(0, I.ROW.a); if (a.length < old.length || JSON.stringify(a.slice(0, old.length)) !== JSON.stringify(old)) return no("answers", { a: old });
      const add = a.slice(old.length), row = I.cleanRow({ v: 1, id: r.id, by: pid, t: r.t, b, i: o.i, w: o.w, a: add, c: [] }); if (!row || row.a.length !== add.length || add.some((x, k) => x[0] < r.b || (k && x[0] < add[k - 1][0]) || (old.length && x[0] < old[old.length - 1][0]))) return no("answers", { a: old });
      q("UPDATE ideas SET b = ?, row = ?, seen = ? WHERE id = ?", b, JSON.stringify(Object.assign({}, o, { a: old.concat(row.a) })), now, r.id);
      // (another version's phone: the two may work the same row out to different ends. Hers decides: she sends /ideas/end when it's over)
      if (body.rules !== I.RULES) return ok({ ok: true, st: "on", row: own(get(r.id), pid) });
      const run = I.replay(rowOf(get(r.id))); if (!run || run.st === "fell" || run.st === "done") { const last = pub(get(r.id), pid); drop(r, run ? run.st : "gone"); return ok({ ok: true, st: run ? run.st : "gone", row: last }); } return ok({ ok: true, st: run.st, row: own(get(r.id), pid) });
    }
    if (path === "/ideas/site") {          // the crew on overtime · the ribbon
      if (!r.lot) return no("lot"); const done = r.rush ? Math.min(r.rush + cfg.rushMs, r.t + buildMs(o.i)) : r.t + buildMs(o.i);
      if (body.rush && !r.rush && now < done) q("UPDATE ideas SET rush = ?, seen = ? WHERE id = ?", now, now, r.id);
      else if (body.open && !r.open) { if (now < done - 1500) return no("early", { at: done }); q("UPDATE ideas SET open = ?, seen = ? WHERE id = ?", now, now, r.id); } else return no("already"); return ok({ ok: true, row: pub(get(r.id), pid) });
    }
    if (path === "/ideas/keep") { if (!r.lot) return no("lot"); if (r.til - now > cfg.keepDays * DAY) return no("early", { til: r.til }); if (r.down) return no("reports"); const til = Math.max(now, r.til) + cfg.holdDays * DAY; q("UPDATE ideas SET til = ?, seen = ? WHERE id = ?", til, now, r.id); return ok({ ok: true, til }); }
    if (path === "/ideas/end") { drop(r); return ok({ ok: true }); }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: everything of hers goes. (Never switched on: there's nothing.) */
  function releaseAll(pid) { if (!ready && opts.on && !opts.on()) return; schema(); for (const r of q("SELECT id FROM ideas WHERE owner = ?", pid)) drop(r); q("DELETE FROM idea_gone WHERE owner = ?", pid); q("DELETE FROM idea_votes WHERE pid = ?", pid); q("DELETE FROM idea_mates WHERE pid = ?", pid); }
  return { handle, releaseAll, cfg, rowOf };
}
