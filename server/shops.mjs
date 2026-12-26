// Shared Road — 🏪 PLAYER-OWNED SHOPS (ci/playershops stage 2, roadmap 44; the plan the owner read:
// 3d/docs/playershops-plan.md). ADDITIVE like /homes/* and /wear/*: new HTTP endpoints under /shops/* on the existing global
// Board object + THREE small tables; nothing that exists changes shape; an old client never calls it. The owner approved it
// 2026-11-27 ("Yes everything you suggested is approved" — AGENTS.md golden rule 3, fifth exception). KILL SWITCH:
// world.mjs › WORLD.shops (served at GET /world/config) — off: /shops/config says { off: 1 } and every call is refused,
// so games show their shops as OPENING SOON again (stage 1's behaviour).
//
// The idea: a player leases / buys a storefront in her game; only REAL players buy from it. Coins stay on the device
// (like everything else) — the server only keeps what has to be SHARED and honest: who runs which shop, what's on its
// shelves at what price, the till, the 👍 count, and the daily caps that keep the coin flow small and a net sink:
//   • a buyer pays the shelf price on her phone; the owner's till gets (1 − salesTax) of it (the town keeps the rest);
//   • the owner's profit (till share − what the stock cost) is capped per real day (ownerDayProfit) — past it the shop
//     reads "sold out for today"; a buyer spends at most buyerPerOwner a day at one owner's shops and buys at most
//     buysPerShop times a day in one shop; nobody buys from her own shop; only accounts with a username, made at least
//     minDays ago;
//   • prices must sit inside the band (cost × [bandMin, bandMax]) — the server knows each good's cost (GOODS, below).
// A hacked client can already give itself coins on its own phone, so the server can't stop coin cheating; what it does
// stop is a shop becoming a coin PUMP for other accounts: the worst a ring of fake buyers gets one owner is
// ownerDayProfit a day (the same as a busy honest shop), and it costs those buyers more than the owner gains.
//
// Ghost shops (the homes rule): an owner not seen for idleDays → her shops are "under renovation" for holdDays, then
// gone (the front goes back FOR LEASE on everyone's screen); one appeal is the client's business (court), not here.
//
// Stored (per shop): the storefront id (`<town>:<lx>:<lz>` — from the map, never typed text), the owner's random player
// id, the kind, the town, an optional shop name (the same rules as a username; 3 reports from different accounts → reset),
// since / seen / seized, the 👍 count; per shelf slot: the good id, units, price, stars, its cost; per real day: counters
// (dropped after 2 days); per owner: the till. No IP (rate limits live in memory for seconds), nothing about the person.
//
// Storage: q(sql, ...args) → rows (the worker's doSql / node:sqlite in the local relay + tests).
import * as R from "../3d/js/features/accounts/rules.js";

/** Keep in step with 3d/js/features/playershops/data.js (CAP, TOTAL, LICENCES, GOODS[*].cost, BAND, SALES_TAX, SALES, SHELF).
 *  v2 = ci/shops2 (the owner 2026-11-29: "less limits"): about 2–2.5× everywhere; still a net sink — the owner's profit
 *  per sale is at most 0.85·p − cost ≤ 0.29·p (p ≤ 1.8 × cost), so buyers lose ≥ 3.4 coins for each one an owner gains. */
export const CONFIG = {
  v: 2,
  cap: { midwood: 3, lakewood: 5 }, total: 8,
  licences: { midwood: { kugel: 5, sushi: 4, carcare: 4, party: 4, handy: 4, cake: 4 }, lakewood: { kugel: 6, sushi: 5, carcare: 5, party: 5, handy: 5, cake: 5 } },
  bandMin: 1.2, bandMax: 1.8, salesTax: 0.15, slots: 36, perSlot: 6,
  ownerDayProfit: 750, buyerPerOwner: 400, buysPerShop: 8, minDays: 3, strangerFee: 0.5,
  idleDays: 14, holdDays: 7, reportsToReset: 3,
  // stage 3: who minds the shop — the owner (seen in the game within mindMs) or a hired clerk (clerkShare of each sale she
  // sells while the owner isn't at the counter); the owner AT the counter (counterMs after her last ping) can be tipped
  mindMs: 10 * 60000, clerkShare: 0.10, counterMs: 90000, tips: [5, 10],
  writeGapMs: 600, ipGapMs: 200, sweepGapMs: 60 * 1000, maxShops: 2000,
  // 📦 shops2 stage 4 — WHOLESALE between players' shops (additive): an owner lists up to wsSlots boxes from her back room
  // at cost × [wsMin, wsMax] a unit; another owner whose kind sells that good buys a whole box (into her own stock). The
  // town keeps salesTax; a buyer spends ≤ wsBuyerDay a day on it, a seller takes ≤ wsSellerDay a day from it. A seller's
  // profit is ≤ 0.85 × 1.3 − 1 ≈ 0.1 × cost a unit, so it's a net sink and never a pump. Stored as shop_stock rows at slot
  // WS + s (no new table).
  ws: { min: 1.1, max: 1.3, slots: 4, perBox: 6, buyerDay: 200, sellerDay: 200 },
};
const WS = 100;      // (a wholesale box's row in shop_stock: slot WS + its index)
export const GOODS = { kugel: 12, kugelSweet: 14, cake: 14, rugelach: 10, sushi: 22, pan: 30, seltzer: 12, pillow: 18, blower: 40, balloon: 6, chicken: 10, giftbox: 20, washToken: 15, airFresh: 8 };
export const KIND_GOODS = { kugel: ["kugel", "kugelSweet"], cake: ["cake", "rugelach"], sushi: ["sushi"], handy: ["pan", "seltzer", "pillow", "blower"], party: ["balloon", "chicken", "giftbox"], carcare: ["washToken", "airFresh"] };

const PID_RE = /^[A-Z2-7]{16}$/;
const SEC_RE = /^[A-Za-z0-9_-]{32}$/;
const SHOP_RE = /^(midwood|lakewood):-?\d{1,4}:-?\d{1,4}$/;
const DAY = 86400000;
const RID_RE = /^[A-Za-z0-9_-]{4,40}$/, RIDS = 2000, RID_KEEP = 10 * 60 * 1000;      // (request numbers, below: how many, how long)
async function sha(s) {
  const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** opts: { sechOf(pid), nameOf(pid), madeOf(pid) → ms, on() → bool (the kill switch), clock, config } */
export function createShops(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {});
  const clock = opts.clock || (() => Date.now());
  const hits = new Map(), rids = new Map();
  let ready = false, sweptAt = -1e15;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, owner TEXT, kind TEXT, town TEXT, name TEXT, since INTEGER, seen INTEGER, seized INTEGER DEFAULT 0, thumbs INTEGER DEFAULT 0, reports TEXT DEFAULT '')");
    q("CREATE INDEX IF NOT EXISTS shops_owner ON shops (owner)");
    q("CREATE TABLE IF NOT EXISTS shop_stock (id TEXT, slot INTEGER, good TEXT, n INTEGER, price INTEGER, stars INTEGER, PRIMARY KEY (id, slot))");
    q("CREATE TABLE IF NOT EXISTS shop_day (day INTEGER, k TEXT, v INTEGER, PRIMARY KEY (day, k))");
    q("CREATE TABLE IF NOT EXISTS shop_till (owner TEXT PRIMARY KEY, coins INTEGER)");
    for (const col of ["clerk INTEGER DEFAULT 0", "counter INTEGER DEFAULT 0"]) { try { q(`ALTER TABLE shops ADD COLUMN ${col}`); } catch (e) { /* already there */ } }   // (stage 3)
    ready = true;
  }
  function rate(key, gap, now) {
    const last = hits.get(key) || 0;
    if (now - last < gap) return false;
    hits.set(key, now);
    if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k);
    return true;
  }
  const dayOf = (now) => Math.floor(now / DAY);
  const getC = (day, k) => { const r = q("SELECT v FROM shop_day WHERE day = ? AND k = ?", day, k)[0]; return r ? r.v : 0; };
  const addC = (day, k, n) => q("INSERT INTO shop_day (day, k, v) VALUES (?, ?, ?) ON CONFLICT (day, k) DO UPDATE SET v = v + excluded.v", day, k, n);
  const band = (g) => [Math.ceil(GOODS[g] * cfg.bandMin), Math.floor(GOODS[g] * cfg.bandMax)];
  function sweep(now) {
    if (now - sweptAt < cfg.sweepGapMs) return;
    sweptAt = now;
    q("UPDATE shops SET seized = ? WHERE seized = 0 AND seen < ?", now, now - cfg.idleDays * DAY);
    for (const r of q("SELECT id FROM shops WHERE seized > 0 AND seized < ?", now - cfg.holdDays * DAY)) { q("DELETE FROM shop_stock WHERE id = ?", r.id); q("DELETE FROM shops WHERE id = ?", r.id); }
    q("DELETE FROM shop_day WHERE day < ?", dayOf(now) - 1);
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const ah = opts.sechOf ? opts.sechOf(body.pid) : null;
    if (!ah || ah !== await sha(body.sec)) return null;
    if (opts.nameOf && !opts.nameOf(body.pid)) return null;          // (an account with a username)
    return body.pid;
  }
  const minded = (r, now) => !!(r.clerk || r.seen > now - cfg.mindMs);
  const pub = (r, now = clock()) => ({ id: r.id, k: r.kind, n: r.name || "", o: (opts.nameOf && opts.nameOf(r.owner)) || "", z: r.seized ? 1 : 0, t: r.thumbs | 0,
    c: r.clerk ? 1 : 0, op: minded(r, now) ? 1 : 0, at: r.counter > now ? 1 : 0 });
  const shelf = (id) => q("SELECT slot, good, n, price, stars FROM shop_stock WHERE id = ? AND n > 0 AND slot < ? ORDER BY slot", id, WS).map((r) => ({ s: r.slot, g: r.good, n: r.n, p: r.price, st: r.stars }));
  const wsList = (id) => q("SELECT slot, good, n, price, stars FROM shop_stock WHERE id = ? AND n > 0 AND slot >= ? ORDER BY slot", id, WS).map((r) => ({ s: r.slot - WS, g: r.good, n: r.n, p: r.price, st: r.stars }));
  const wsBand = (g) => [Math.ceil(GOODS[g] * cfg.ws.min), Math.floor(GOODS[g] * cfg.ws.max)];
  const ok = (b) => ({ status: 200, body: b });
  const no = (why, extra = {}) => ok(Object.assign({ ok: false, why }, extra));

  async function handle(path, method, body, ip, query = {}) {
    schema();
    const now = clock(), day = dayOf(now);
    sweep(now);
    const on = opts.on ? !!opts.on() : true;
    if (method === "GET" && path === "/shops/config" && !on) return ok({ v: cfg.v, off: 1 });
    if (!on) return { status: 503, body: { ok: false, why: "off" } };
    if (method === "GET" && path === "/shops/config") return ok({ v: cfg.v, cfg: { cap: cfg.cap, total: cfg.total, licences: cfg.licences, ownerDayProfit: cfg.ownerDayProfit, buyerPerOwner: cfg.buyerPerOwner, buysPerShop: cfg.buysPerShop, salesTax: cfg.salesTax, clerkShare: cfg.clerkShare, tips: cfg.tips, mindMin: Math.round(cfg.mindMs / 60000), slots: cfg.slots, perSlot: cfg.perSlot, ws: cfg.ws, rid: 1 } });
    if (method === "GET" && path === "/shops/list") {
      const town = String(query.town || "");
      if (!cfg.cap[town]) return { status: 400, body: { error: "bad town" } };
      return ok({ list: q("SELECT * FROM shops WHERE town = ? LIMIT 400", town).map((r) => pub(r, now)) });
    }
    if (method === "GET" && path === "/shops/view") {
      const id = String(query.id || ""), r = SHOP_RE.test(id) ? q("SELECT * FROM shops WHERE id = ?", id)[0] : null;
      if (!r) return no("none");
      // (a spot is sold out for today when one more would take the owner past her day's profit cap)
      const op = getC(day, "op:" + r.owner), out = (x) => op + Math.max(0, Math.floor(x.p * (1 - cfg.salesTax)) - GOODS[x.g]) > cfg.ownerDayProfit;
      const sh = r.seized ? [] : shelf(id).map((x) => Object.assign(x, out(x) ? { so: 1 } : {}));
      return ok({ ok: true, shop: pub(r, now), shelf: sh, soldOut: sh.length > 0 && sh.every((x) => x.so), ws: r.seized ? [] : wsList(id) });
    }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body);
    if (!pid) return { status: 403, body: { error: "who are you" } };
    // (optional, as on /stocks/*: a buy / wbuy / collect that carries a request number and is asked again, because the answer got lost on
    //  the way, gets the first answer and moves nothing a second time. Only what went through is kept, in memory: a few numbers for
    //  ten minutes. Without a number everything is as before; "rid: 1" in /shops/config tells a client that it may ask again)
    const rid = (path === "/shops/buy" || path === "/shops/wbuy" || path === "/shops/collect") && RID_RE.test(String(body.rid || "")) ? `${pid}:${path}:${body.rid}` : "";
    if (rid && rids.has(rid)) { const m = rids.get(rid); if (now - m.at < RID_KEEP) return m.res; rids.delete(rid); }
    const once = (res) => { if (rid) { rids.set(rid, { at: now, res }); for (const [k, v] of rids) { if (rids.size <= RIDS && now - v.at < RID_KEEP) break; rids.delete(k); } } return res; };
    if (!rate("p:" + pid, cfg.writeGapMs, now) || !rate("i:" + ip, cfg.ipGapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    q("UPDATE shops SET seen = ?, seized = 0 WHERE owner = ? AND (seized = 0 OR seized > ?)", now, pid, now - cfg.holdDays * DAY);
    const id = String(body.id || "");
    const row = SHOP_RE.test(id) ? q("SELECT * FROM shops WHERE id = ?", id)[0] || null : null;
    const mineRow = row && row.owner === pid ? row : null;

    if (path === "/shops/hello") {
      const till = (q("SELECT coins FROM shop_till WHERE owner = ?", pid)[0] || {}).coins || 0;
      return ok({ mine: q("SELECT * FROM shops WHERE owner = ?", pid).map((r) => pub(r, now)), till });
    }
    if (path === "/shops/claim") {
      const kind = String(body.kind || ""), town = id.split(":")[0];
      if (!SHOP_RE.test(id) || !KIND_GOODS[kind]) return { status: 400, body: { error: "bad shop" } };
      if (row) return no(row.owner === pid ? "mine" : "taken", { o: pub(row, now).o });
      const have = q("SELECT town FROM shops WHERE owner = ?", pid);
      const capTown = (cfg.cap[town] || 1) + (cfg.v < 2 && town === "midwood" && body.edictStruck === true ? 1 : 0);   // (v2: Midwood's edict caps prices — the game's business, not a shop count)
      if (have.length >= cfg.total) return no("cap");
      if (have.filter((h) => h.town === town).length >= capTown) return no("edict");
      const used = q("SELECT COUNT(*) AS c FROM shops WHERE town = ? AND kind = ?", town, kind)[0].c;
      if (used >= ((cfg.licences[town] || {})[kind] || 0)) return no("licence");
      if (q("SELECT COUNT(*) AS c FROM shops")[0].c >= cfg.maxShops) return no("full");
      q("INSERT INTO shops (id, owner, kind, town, name, since, seen) VALUES (?, ?, ?, ?, '', ?, ?)", id, pid, kind, town, now, now);
      return ok({ ok: true });
    }
    if (path === "/shops/release") {
      if (!mineRow) return no("not yours");
      q("DELETE FROM shop_stock WHERE id = ?", id); q("DELETE FROM shops WHERE id = ?", id);
      return ok({ ok: true });
    }
    if (path === "/shops/stock") {
      if (!mineRow || mineRow.seized) return no("not yours");
      const list = Array.isArray(body.shelf) ? body.shelf.slice(0, cfg.slots) : null;
      if (!list) return { status: 400, body: { error: "bad shelf" } };
      const goods = new Set(KIND_GOODS[mineRow.kind]);
      const clean = [];
      for (const x of list) {
        const s = x && Number.isInteger(x.s) ? x.s : -1, g = x && x.g, n = x && Number.isInteger(x.n) ? x.n : 0, p = x && Number.isInteger(x.p) ? x.p : 0;
        if (s < 0 || s >= cfg.slots || !goods.has(g) || n < 1 || n > cfg.perSlot) return no("bad slot", { s });
        const [lo, hi] = band(g);
        if (p < lo || p > hi) return no("price", { s, lo, hi });
        clean.push({ s, g, n, p, st: Math.max(0, Math.min(3, x.st | 0)) });
      }
      q("DELETE FROM shop_stock WHERE id = ? AND slot < ?", id, WS);
      for (const x of clean) q("INSERT INTO shop_stock (id, slot, good, n, price, stars) VALUES (?, ?, ?, ?, ?, ?)", id, x.s, x.g, x.n, x.p, x.st);
      return ok({ ok: true, n: clean.length });
    }
    // 📦 wholesale: her boxes on offer to other shops (replaces the list)
    if (path === "/shops/wsell") {
      if (!mineRow || mineRow.seized) return no("not yours");
      const list = Array.isArray(body.list) ? body.list.slice(0, cfg.ws.slots) : null;
      if (!list) return { status: 400, body: { error: "bad list" } };
      const goods = new Set(KIND_GOODS[mineRow.kind]), clean = [];
      for (const x of list) {
        const s = x && Number.isInteger(x.s) ? x.s : -1, g = x && x.g, n = x && Number.isInteger(x.n) ? x.n : 0, p = x && Number.isInteger(x.p) ? x.p : 0;
        if (s < 0 || s >= cfg.ws.slots || !goods.has(g) || n < 1 || n > cfg.ws.perBox) return no("bad box", { s });
        const [lo, hi] = wsBand(g);
        if (p < lo || p > hi) return no("price", { s, lo, hi });
        clean.push({ s, g, n, p, st: Math.max(0, Math.min(3, x.st | 0)) });
      }
      q("DELETE FROM shop_stock WHERE id = ? AND slot >= ?", id, WS);
      for (const x of clean) q("INSERT INTO shop_stock (id, slot, good, n, price, stars) VALUES (?, ?, ?, ?, ?, ?)", id, WS + x.s, x.g, x.n, x.p, x.st);
      return ok({ ok: true, n: clean.length });
    }
    // 📦 wholesale: a shop owner buys a whole box from another's (her coins move on her phone after this says yes)
    if (path === "/shops/wbuy") {
      if (!row || row.seized) return no("closed");
      if (row.owner === pid) return no("yours");
      const made = opts.madeOf ? opts.madeOf(pid) : 0;
      if (!made || now - made < cfg.minDays * DAY) return no("new");
      const slot = Number.isInteger(body.slot) && body.slot >= 0 && body.slot < cfg.ws.slots ? body.slot : -1;
      const it = slot >= 0 ? q("SELECT good, n, price, stars FROM shop_stock WHERE id = ? AND slot = ?", id, WS + slot)[0] : null;
      if (!it || it.n < 1) return no("gone");
      if (body.p !== it.price) return no("price", { p: it.price });
      const mineKinds = new Set(q("SELECT kind FROM shops WHERE owner = ? AND seized = 0", pid).map((r) => r.kind));
      if (![...mineKinds].some((k) => (KIND_GOODS[k] || []).includes(it.good))) return no("kind");     // (only a shop that sells it)
      const total = it.n * it.price, share = Math.floor(total * (1 - cfg.salesTax));
      const kB = `wb:${pid}`, kS = `ws:${row.owner}`;
      if (getC(day, kB) + total > cfg.ws.buyerDay) return no("spent");
      if (getC(day, kS) + share > cfg.ws.sellerDay) return no("soldout");
      q("DELETE FROM shop_stock WHERE id = ? AND slot = ?", id, WS + slot);
      addC(day, kB, total); addC(day, kS, share);
      q("INSERT INTO shop_till (owner, coins) VALUES (?, ?) ON CONFLICT (owner) DO UPDATE SET coins = coins + excluded.coins", row.owner, share);
      return once(ok({ ok: true, g: it.good, n: it.n, st: it.stars, p: it.price, total }));
    }
    if (path === "/shops/buy") {
      // (everything below is synchronous — no other request runs in between: the Durable Object / one Node thread)
      if (!row || row.seized) return no("closed");
      if (row.owner === pid) return no("yours");
      if (!minded(row, now)) return no("unminded");                         // (nobody minding the shop: no owner around, no clerk)
      const made = opts.madeOf ? opts.madeOf(pid) : 0;
      if (!made) return no("new");                                          // (no account / no username: nobody to sell to)
      const fresh = now - made < cfg.minDays * DAY;                          // (a new face — see the stranger's price below)
      const slot = Number.isInteger(body.slot) && body.slot < WS ? body.slot : -1;
      const it = q("SELECT good, n, price, stars FROM shop_stock WHERE id = ? AND slot = ?", id, slot)[0];
      if (!it || it.n < 1) return no("gone");
      if (body.p !== it.price) return no("price", { p: it.price });         // (she saw an old price: show the new one)
      const atCounter = row.counter > now;
      const tip = atCounter && cfg.tips.includes(body.tip) ? body.tip : 0;    // (a tip only to the owner herself, at the counter)
      // 🧾 THE STRANGER'S PRICE (golden rule 14, owner 2026-12-20: the world says no, not an account's age): an account
      // younger than minDays may buy, at a surcharge that goes to NOBODY (not the till: a bigger sink, so a fresh second
      // account is the worst way to move coins). She is told the fee first (`why: "new", fee` — an old client shows its old
      // line) and pays it only when she says so (`stranger: true`). It counts into what she may spend at this owner a day.
      const fee = fresh ? Math.max(1, Math.ceil(it.price * cfg.strangerFee)) : 0;
      if (fresh && body.stranger !== true) return no("new", { fee });
      const paid = it.price + tip;
      const kBO = `bo:${pid}:${row.owner}`, kBS = `bs:${pid}:${id}`, kOP = `op:${row.owner}`;
      if (getC(day, kBS) >= cfg.buysPerShop) return no("buys");
      if (getC(day, kBO) + paid + fee > cfg.buyerPerOwner) return no("spent");
      const clerk = row.clerk && !atCounter ? Math.floor(it.price * cfg.clerkShare) : 0;   // (the clerk's pay comes out of the sale)
      const share = Math.floor(it.price * (1 - cfg.salesTax)) - clerk + tip, margin = Math.max(0, share - GOODS[it.good]);
      if (getC(day, kOP) + margin > cfg.ownerDayProfit) return no("soldout");
      q("UPDATE shop_stock SET n = n - 1 WHERE id = ? AND slot = ?", id, slot);
      addC(day, kBO, paid + fee); addC(day, kBS, 1); addC(day, kOP, margin);
      // 🔔 (ci/ipo, additive) the relay's own books for going public: stocks.mjs › onSale records this REAL sale and, for a
      // listed shop, returns the float's dividend (+ a caught fraud's debt) — taken out of her till share, never more.
      let cut = 0;
      if (opts.onSale) { try { cut = Math.max(0, Math.min(share, Math.floor(Number(opts.onSale(id, row.owner, pid, share, margin, now)) || 0))); } catch (e) { cut = 0; } }
      q("INSERT INTO shop_till (owner, coins) VALUES (?, ?) ON CONFLICT (owner) DO UPDATE SET coins = coins + excluded.coins", row.owner, share - cut);
      return once(ok({ ok: true, g: it.good, st: it.stars, p: paid + fee, tip, clerk, left: it.n - 1, ...(fee ? { fee } : {}) }));
    }
    if (path === "/shops/clerk") {
      if (!mineRow) return no("not yours");
      q("UPDATE shops SET clerk = ? WHERE id = ?", body.on ? 1 : 0, id);
      return ok({ ok: true, c: body.on ? 1 : 0 });
    }
    if (path === "/shops/counter") {
      if (!mineRow) return no("not yours");
      q("UPDATE shops SET counter = ? WHERE id = ?", body.off ? 0 : now + cfg.counterMs, id);
      return ok({ ok: true });
    }
    if (path === "/shops/collect") {
      const coins = (q("SELECT coins FROM shop_till WHERE owner = ?", pid)[0] || {}).coins || 0;
      if (coins > 0) q("UPDATE shop_till SET coins = 0 WHERE owner = ?", pid);
      return once(ok({ ok: true, coins }));
    }
    if (path === "/shops/thumb") {
      if (!row || row.owner === pid) return no("no");
      if (!q("SELECT 1 FROM shop_day WHERE day = ? AND k = ?", day, `bs:${pid}:${id}`).length) return no("buy first");
      if (getC(day, `tu:${pid}:${id}`)) return no("already");
      addC(day, `tu:${pid}:${id}`, 1);
      q("UPDATE shops SET thumbs = thumbs + 1 WHERE id = ?", id);
      return ok({ ok: true });
    }
    if (path === "/shops/name") {
      if (!mineRow) return no("not yours");
      const name = String(body.name || "").trim();
      const bad = name && R.check(name);
      if (bad) return no(bad);
      q("UPDATE shops SET name = ?, reports = '' WHERE id = ?", name.slice(0, 24), id);
      return ok({ ok: true });
    }
    if (path === "/shops/report") {
      if (!row || row.owner === pid || !row.name) return no("no");
      const by = new Set((row.reports || "").split(",").filter(Boolean)); by.add(pid);
      if (by.size >= cfg.reportsToReset) { q("UPDATE shops SET name = '', reports = '' WHERE id = ?", id); return ok({ ok: true, reset: true }); }
      q("UPDATE shops SET reports = ? WHERE id = ?", [...by].slice(0, 10).join(","), id);
      return ok({ ok: true });
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: its shops go back to the market, its till is dropped. */
  function releaseAll(pid) {
    schema();
    if (!PID_RE.test(pid)) return;
    for (const r of q("SELECT id FROM shops WHERE owner = ?", pid)) q("DELETE FROM shop_stock WHERE id = ?", r.id);
    q("DELETE FROM shops WHERE owner = ?", pid); q("DELETE FROM shop_till WHERE owner = ?", pid);
  }
  return { handle, releaseAll, schema, config: () => cfg };
}
