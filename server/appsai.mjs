// Shared Road — ✍️ "DESCRIBE IT": she types what app she wants, a model writes it in Pip, it lands as a draft in her Workshop (roadmap 63
// stage 4, ci/appdescribe; the owner, 2026-12-23: "implement ai for users to build apps … Let's do haiku 5.5 and give a nice amount of
// credits with the option for more uses in exchange for ad watching". His word for a model at runtime, for this one use, and no other).
//
// ADDITIVE like /ideas/*: new HTTP endpoints under /appsai/* on the global Board object + TWO small tables, made only once it is on. An
// old client never calls it; a new client against an old server gets a 404 on /appsai/config and shows no such row.
// KILL SWITCHES, world.mjs › WORLD, all shipped 0:  appsAi (the whole thing; 2 = a TRIAL: every game is told it is off, the endpoints work,
// so the coordinator can describe one app on the real relay before anybody sees the row) · appsAiAds (an ad for more, iPhone app) · appsAiWebAds (the
// website's) · appsAiSsv (Google's own word for an iPhone ad, instead of the phone's). And without the ids of the relay's
// sign-in (Worker secrets: appsai-model.mjs, relay-id.mjs) it is off whatever the switch says.
//
// WHAT IS KEPT: two rows of numbers. appsai_use: her account id, the day, how many builds, misses and ads that day, builds from ads she
// hasn't used. appsai_money: a day or a month, what it cost, how many. NOT what she typed, not the app, no IP: those are in memory while the
// app is being written and `keepMs` after (so a phone that was put away can fetch it), then gone. Never in a log line.
//
// WHAT THE MODEL GETS: the fixed instructions (appsai-sheet.mjs) and one message: her sentence, and the draft she wants changed. No name, no
// account id, no save. It has no tools and holds no secret, and what it sends back is never trusted: it must pass the Grove's own check
// (groverules.js › inspect: the parser, the limits, the word filter) and a try-out that presses every button (tryout.js). One repair
// with the reason, then an honest "I couldn't". A tricked model can at worst write a small harmless app.
//
// THE BRAKE IS MONEY, not a count: before every question to the model its worst possible price is written down in appsai_money, and
// corrected to the real one after (tokens × price). So builds at the same moment can't slip past the line, and one that dies half way has
// been counted. Two of the same account can't run at once.
//
//   GET  /appsai/config                              { v, off? } | { v, free, perAd, wish, ads: { app, web } }
//   POST /appsai/hello  { pid, sec }                 { ok, left, free, ads, max, at, open, job? }     ads: how many more she may watch now
//   POST /appsai/build  { pid, sec, wish, draft? }   { ok, job } | { ok: false, why }
//   POST /appsai/job    { pid, sec, job }            waits up to `holdMs`: { ok, st: "on", step } | { ok, st: "done", src, left } | { ok, st: "no", why, say?, left }
//   POST /appsai/stop   { pid, sec, job }            POST /appsai/ad/ticket { pid, sec, where } · /appsai/ad/done { pid, sec, t }
//   GET  /appsai/ad/ssv?…                            Google's own call (only with appsAiSsv on)
//   why: "off" "rate" "none" (no builds left) "tired" (too many that came to nothing today) "closed" (the day's money is gone) "full" (too many
//        at once) "wish" (w: the filter's reason) "long" "draft" · for a job: "cant" "hard" "busy" "stopped" "gone"
import { LIMITS, compile, print } from "../3d/js/features/apps/lang.js";
import { inspect, prose, say, TABLE } from "../3d/js/features/apps/groverules.js";
import { tryOut } from "../3d/js/features/apps/tryout.js";
import { ask, again, shorter } from "./appsai-sheet.mjs";

const DAY = 86400000, HOUR = 3600000;
/** Every number in one table: the coordinator changes them here, a deploy makes them true. */
export const CONFIG = {
  v: 1,
  // — hers —
  free: 20, first: 20,          // builds a day · on an account's first day (the same: a new player's first day is when it should shine. Throw-away accounts meet ipHour and the money)
  perAd: 5, ads: 4, max: 40,    // builds an ad gives · ads a day · builds a day at the very most
  misses: 20,                   // builds that came to nothing cost her nothing, but the asking costs us: after this many a day, tomorrow
  // — everybody's —
  dayUsd: 5, monthUsd: 60,      // THE BRAKE
  adRoomUsd: 0.25,              // an ad is offered only while the day still has this much: never sell a build we can't give
  ipHour: 20, atOnce: 6,        // an address an hour (in memory) · builds going at the same time in the whole game
  // — the model —
  model: "claude-haiku-5-5",
  usd: { in: 0.10, out: 0.50, read: 0.01, write5m: 0.125, write1h: 0.20 },         // dollars a million tokens (prompts up to 100,000 tokens: ours are under 20,000)
  effort: "medium", maxOut: 16000, cache: "5m", waitMs: 90000, retries: 1,
  // — the pipes —
  wish: 400,                    // letters in her sentence
  keepMs: 15 * 60000, holdMs: 15000, gapMs: 400,
  ticketMs: 10 * 60000, watchMs: 5000,          // an ad's ticket lives this long · nobody watches one faster than this
  ssvKeys: "https://www.gstatic.com/admob/reward/verifier-keys.json", ssvKeyMs: DAY,
};
const PID_RE = /^[A-Z2-7]{16}$/, SEC_RE = /^[A-Za-z0-9_-]{32}$/, HEX = /^[0-9a-f]{24}$/;
async function sha(s) { const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s))); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
const rid = () => [...globalThis.crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
const bytes = (s) => new TextEncoder().encode(s).length;
/** Her sentence, tidied: one line, no control characters, nothing that hides or turns the text. */
export const tidy = (s) => String(typeof s === "string" ? s : "").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "").replace(/\s+/g, " ").trim();
/** The filter on it. → "" | the reason. (Any alphabet may ASK for an app: the letters the lists can't read are left out, the rest is read) */
export const wishWhy = (s) => prose(s.replace(/\p{L}/gu, (c) => (/[A-Za-z\u00c0-\u024f\u1e00-\u1eff\u0590-\u05ff]/.test(c) ? c : " ")));

/** The model's answer → { src, app } | { cant, say } | { bad: the reason, in words the model can use }. NOTHING in it is believed. */
export function judge(text, draft = "") {
  let j = null; try { j = JSON.parse(text); } catch (e) { return { bad: "The answer wasn't in the three fields." }; }
  if (!j || typeof j !== "object" || typeof j.source !== "string") return { bad: "The answer wasn't in the three fields." };
  if (j.can === false || !j.source.trim()) { const w = tidy(j.why).slice(0, 160); return { cant: true, say: w && !prose(w) ? w : "" }; }
  const src = j.source.replace(/\r\n?/g, "\n").replace(/^\s*```[a-z]*\n|\n```\s*$/g, "");
  const at = (ln) => (ln ? `Line ${ln} (\`${(src.split("\n")[ln - 1] || "").trim().slice(0, 120)}\`): ` : "");
  let r = inspect(src);
  // (she is changing an app that already has a name like that — her copy of Notes: it may stay in her own phone. The Grove asks again before anybody else sees it)
  if (!r.ok && r.why === "name" && r.w === "taken" && draft) { const a = compile(src, TABLE), b = compile(draft, TABLE); if (a.ast && b.ast && a.ast.name === b.ast.name) { const name = a.ast.name; a.ast.name = "My own app"; r = inspect(print(a.ast)); if (r.ok) { a.ast.name = name; r.app.name = name; r.app.src = print(a.ast); } } }
  if (!r.ok) {
    if (r.why !== "pip") return { bad: r.why === "opens" ? "It stops as soon as it opens. " + at(r.ln) + r.w : (r.why === "name" && r.w === "chars" ? "The app's name may only have plain a to z letters and numbers, with no accents." : r.why === "letters" ? "The phone only has English and Hebrew letters (and Latin accents). Write the whole app in English." : say(r)) + (["words", "link", "asks", "coins", "letters"].includes(r.why) && r.w ? ` (${JSON.stringify(r.w)})` : ""), why: r.why };
    const E = compile(src, TABLE).errors; return { bad: "Pip can't run it. " + (E.length ? E.slice(0, 6).map((e) => at(e.ln) + e.message).join("\n") : say(r)), why: "pip" };          // (every mistake it can name, not only the first)
  }
  const t = tryOut(src);
  if (!t.ok) return { bad: ({ opens: "It trips as it opens. ", press: "It trips when a button is pressed. ", time: "It trips while its clock runs. " }[t.how] || "") + at(t.ln) + t.w + (/did too much/.test(t.w) ? ` One press or one drawing may take ${LIMITS.steps} small steps and every sign, name and call is one. Do much less: look only at the squares next to the last move, no loops inside loops inside loops, a simpler opponent.` : ""), why: t.how };
  return { src: r.app.src, app: r.app };
}

/** q(sql, ...args) → rows. opts: { sechOf(pid), nameOf(pid), madeOf(pid), on(), ads(), webAds(), ssv(), writer: { keyed(), write() }, wait(promise), clock, fetch, config } */
export function createAppsAi(q, opts = {}) {
  const cfg = Object.assign({}, CONFIG, opts.config || {}), clock = opts.clock || (() => Date.now()), W = opts.writer || { keyed: () => false };
  const flag = (k) => !!(opts[k] && opts[k]()), on = () => flag("on") && W.keyed();
  const jobs = new Map(), going = new Map(), tickets = new Map(), ips = new Map(), hits = new Map(), used = new Map();          // (memory only: a relay that starts over forgets them, and nobody was charged)
  let ready = false;
  function schema() {
    if (ready) return;
    q("CREATE TABLE IF NOT EXISTS appsai_use (pid TEXT PRIMARY KEY, day INTEGER, n INTEGER DEFAULT 0, miss INTEGER DEFAULT 0, ads INTEGER DEFAULT 0, extra INTEGER DEFAULT 0)");
    q("CREATE TABLE IF NOT EXISTS appsai_money (k TEXT PRIMARY KEY, nano INTEGER DEFAULT 0, calls INTEGER DEFAULT 0, good INTEGER DEFAULT 0, fixed INTEGER DEFAULT 0, bad INTEGER DEFAULT 0, ads INTEGER DEFAULT 0, tin INTEGER DEFAULT 0, tout INTEGER DEFAULT 0)");
    q("CREATE TABLE IF NOT EXISTS appsai_seen (tx TEXT PRIMARY KEY, at INTEGER)");
    ready = true;
  }
  const ok = (b) => ({ status: 200, body: b }), no = (why, x = {}) => ok(Object.assign({ ok: false, why }, x));
  const dayOf = (t) => Math.floor(t / DAY), keysOf = (t) => { const s = new Date(t).toISOString(); return ["d" + s.slice(0, 10), "m" + s.slice(0, 7)]; };

  // ── the money, in billionths of a dollar (whole numbers: a token of the cheapest kind is 10) ──
  const nano = (u) => Math.ceil(((u.input_tokens || 0) * cfg.usd.in + (u.output_tokens || 0) * cfg.usd.out + (u.cache_read_input_tokens || 0) * cfg.usd.read + (u.cache_creation_input_tokens || 0) * cfg.usd[cfg.cache === "1h" ? "write1h" : "write5m"]) * 1000);
  const spent = (k) => Number((q("SELECT nano FROM appsai_money WHERE k = ?", k)[0] || {}).nano) || 0;
  const add = (ks, o) => { for (const k of ks) { q("INSERT OR IGNORE INTO appsai_money (k) VALUES (?)", k); for (const [c, v] of Object.entries(o)) if (v) q(`UPDATE appsai_money SET ${c} = MAX(0, ${c} + ?) WHERE k = ?`, v, k); } };
  /** What is left of the day and of the month, in dollars. */
  const room = (now) => { const [d, m] = keysOf(now); return Math.min(cfg.dayUsd - spent(d) / 1e9, cfg.monthUsd - spent(m) / 1e9); };
  /** The worst one question can cost: every byte a token, all of it written to the cache, the longest answer, and once more for the library's retry. */
  const worst = (chars) => Math.ceil((chars * cfg.usd.write1h + cfg.maxOut * cfg.usd.out) * 1000) * (1 + cfg.retries);

  // ── her numbers ──
  function row(pid, now) {
    const d = dayOf(now), r = q("SELECT * FROM appsai_use WHERE pid = ?", pid)[0];
    if (!r) return { pid, day: d, n: 0, miss: 0, ads: 0, extra: 0 };
    return r.day === d ? r : { pid, day: d, n: 0, miss: 0, ads: 0, extra: r.extra };          // (builds an ad gave her don't run out at midnight)
  }
  const put = (r) => q("INSERT OR REPLACE INTO appsai_use (pid, day, n, miss, ads, extra) VALUES (?, ?, ?, ?, ?, ?)", r.pid, r.day, r.n, r.miss, r.ads, r.extra);
  const freeOf = (pid, now) => { const m = opts.madeOf ? opts.madeOf(pid) : 0; return m && now - m < DAY ? Math.min(cfg.first, cfg.free) : cfg.free; };
  /** Free ones first, then an ad's. `n` counts both; what an ad gave and she used is n above the free ones. */
  const freeLeft = (r, now) => Math.max(0, freeOf(r.pid, now) - r.n), left = (r, now) => Math.max(0, Math.min(freeLeft(r, now) + r.extra, cfg.max - r.n));
  function charge(pid, now) { const r = row(pid, now); if (freeLeft(r, now) <= 0) r.extra = Math.max(0, r.extra - 1); r.n++; put(r); return left(r, now); }
  function missed(pid, now) { const r = row(pid, now); r.miss++; put(r); return left(r, now); }
  const adsLeft = (r, now) => (left(r, now) > 0 || room(now) < cfg.adRoomUsd ? 0 : Math.max(0, Math.min(cfg.ads - r.ads, Math.ceil((cfg.max - r.n) / cfg.perAd))));
  const me = (pid, now) => { const r = row(pid, now); return { left: left(r, now), free: freeOf(pid, now), max: cfg.max, ads: adsLeft(r, now), at: (dayOf(now) + 1) * DAY, open: room(now) > worst(60000) / 1e9 ? 1 : 0, tired: r.miss >= cfg.misses ? 1 : 0 }; };

  // ── little brakes, in memory ──
  function rate(key, gap, now) { const l = hits.get(key); if (l != null && now >= l && now - l < gap) return false; hits.set(key, now); if (hits.size > 5000) for (const [k, t] of hits) if (now - t > 60000) hits.delete(k); return true; }
  function ipFull(ip, now) { const L = (ips.get(ip) || []).filter((t) => t <= now && now - t < HOUR); if (ips.size > 5000) for (const [k, v] of ips) if (now - v[v.length - 1] > HOUR) ips.delete(k); if (L.length >= cfg.ipHour) { ips.set(ip, L); return true; } L.push(now); ips.set(ip, L); return false; }
  function sweep(now) {
    for (const [k, j] of jobs) if (j.st !== "on" && now - j.end > cfg.keepMs) jobs.delete(k);
    for (const [k, t] of tickets) if (now - t.at > cfg.ticketMs) tickets.delete(k);
    for (const [k, t] of used) if (now - t > DAY) used.delete(k);
  }
  async function auth(body) {
    if (!body || !PID_RE.test(body.pid) || !SEC_RE.test(body.sec)) return null;
    const h = opts.sechOf ? opts.sechOf(body.pid) : null; if (!h || h !== await sha(body.sec)) return null;
    return opts.nameOf && !opts.nameOf(body.pid) ? null : body.pid;
  }

  // ── one build ──
  /** One question, its price written down before and put right after. → { stop, content, text } (throws what the writer throws) */
  async function question(messages, J) {
    const now = clock(), ks = keysOf(now), w = worst(26000 + bytes(JSON.stringify(messages)));
    if (room(now) < w / 1e9) throw Object.assign(new Error("closed"), { kind: "closed" });
    add(ks, { nano: w, calls: 1 });
    try {
      const a = await W.write(messages, { signal: J.ctl.signal, set: cfg }), u = a.usage || {};
      const tin = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      add(ks, { nano: nano(u) - w, tin, tout: u.output_tokens || 0 });
      return Object.assign(a, { text: (Array.isArray(a.content) ? a.content : []).filter((b) => b && b.type === "text").map((b) => b.text).join("") });
    } catch (e) {
      // (refused at their door: it cost nothing. She stopped it, or no answer came in time: it may have, so half of the worst stays written down — one try's)
      add(ks, { nano: e.kind === "busy" || e.kind === "set" ? -w : e.kind === "gone" || e.kind === "slow" ? -Math.floor(w / 2) : 0 }); throw e;
    }
  }
  async function build(J, wish, draft) {
    const first = { role: "user", content: ask(wish, draft) }; let msgs = [first], why = "hard";
    for (let k = 0; k < 2; k++) {
      J.step = k; const a = await question(msgs, J); if (J.ctl.signal.aborted) return { why: "stopped" };
      if (a.stop === "refusal") return { why: "cant" };
      if (a.stop !== "end_turn") { why = "hard"; msgs = [{ role: "user", content: first.content + shorter }]; continue; }          // (cut off, or never in the shape: that answer is thrown away and asked for once more)
      const r = judge(a.text, draft);
      if (r.src) return { src: r.src, fixed: k > 0 };
      if (r.cant) return { why: "cant", say: r.say };
      J.bad = r.why || "shape"; msgs = [first, { role: "assistant", content: a.content }, { role: "user", content: again(r.bad) }];
    }
    return { why };
  }
  function start(pid, wish, draft, now) {
    const J = { id: rid(), pid, st: "on", step: 0, t0: now, end: 0, ctl: new AbortController() };
    jobs.set(J.id, J); going.set(pid, J);
    J.p = (async () => {
      let r; try { r = await build(J, wish, draft); } catch (e) { r = { why: J.ctl.signal.aborted ? "stopped" : e.kind === "closed" ? "closed" : "busy" }; if (e.kind === "set" || !e.kind) console.warn("[appsai] the question was refused (" + (e.kind || e.name) + (e.status ? " " + e.status : "") + ")"); }
      if (J.ctl.signal.aborted) r = { why: "stopped" };
      const t = clock(); if (going.get(pid) === J) going.delete(pid); J.end = t; J.ms = t - now; J.r = r; if (J.dead) return;          // (her account was deleted meanwhile: nothing is written down)
      try {
        // (what didn't come to an app costs her nothing. Our own side's trouble isn't counted against her either)
        J.left = r.src ? charge(pid, t) : r.why === "busy" || r.why === "closed" ? left(row(pid, t), t) : missed(pid, t);
        add(keysOf(t), r.src ? { good: 1, fixed: r.fixed ? 1 : 0 } : { bad: 1 });
      } catch (e) { J.left = null; }
      J.st = r.src ? "done" : "no";
    })();
    if (opts.wait) opts.wait(J.p); return J;
  }
  const told = (J) => (J.st === "on" ? { ok: true, st: "on", step: J.step } : J.st === "done" ? { ok: true, st: "done", src: J.r.src, left: J.left } : { ok: true, st: "no", why: J.r.why, ...(J.r.say ? { say: J.r.say } : {}), left: J.left });

  // ── an ad for more ──
  const adOn = (where) => (where === "app" ? flag("ads") : where === "web" ? flag("webAds") : false);
  function grant(t, now) { const r = row(t.pid, now); if (r.ads >= cfg.ads) return null; r.ads++; r.extra += cfg.perAd; put(r); add(keysOf(now), { ads: 1 }); return left(r, now); }
  let keys = null, keysAt = 0;
  const b64 = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "")), (c) => c.charCodeAt(0));
  /** A signature as Google writes it (DER: two numbers) → as WebCrypto reads it (64 bytes). */
  function rawSig(d) {
    if (d[0] !== 0x30 || d[1] !== d.length - 2) return null; const o = new Uint8Array(64); let p = 2;
    for (let i = 0; i < 2; i++) { if (d[p] !== 2) return null; let n = d[p + 1], a = p + 2; p = a + n; if (p > d.length) return null; while (n > 32 && d[a] === 0) { a++; n--; } if (n > 32) return null; o.set(d.subarray(a, a + n), 32 * i + 32 - n); }
    return p === d.length ? o : null;
  }
  async function ssv(search, now) {
    const at = search.indexOf("&signature="); if (at < 1) return false;          // (what is signed is everything before it, as it was written)
    const P = new URLSearchParams(search), id = P.get("key_id"), get = opts.fetch || ((...a) => fetch(...a));
    if (!keys || now - keysAt > cfg.ssvKeyMs || (!keys.has(id) && now - keysAt > 60000)) { const j = await (await get(cfg.ssvKeys)).json(); keys = new Map(j.keys.map((k) => [String(k.keyId), k.base64])); keysAt = now; }
    if (!keys.has(id)) return false;
    const key = await crypto.subtle.importKey("spki", b64(keys.get(id)), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]), sig = rawSig(b64(P.get("signature")));
    const said = search.slice(0, at), fits = (x) => crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, sig, new TextEncoder().encode(x));          // (as it was sent, or with its %20s read: Google's own checker does the second)
    if (!sig || !(await fits(said) || await fits(decodeURIComponent(said)))) return false;
    const tx = String(P.get("transaction_id") || "").slice(0, 80), t = tickets.get(String(P.get("custom_data") || "")), ts = Number(P.get("timestamp"));
    if (!tx || !(Math.abs(now - ts) < HOUR) || q("SELECT 1 AS k FROM appsai_seen WHERE tx = ?", tx).length) return true;          // (truly Google's, nothing to give: an ad of the other kind, or told twice)
    if (!t || t.where !== "app" || now - t.at > cfg.ticketMs) return true;
    q("DELETE FROM appsai_seen WHERE at < ?", now - 2 * DAY); q("INSERT INTO appsai_seen (tx, at) VALUES (?, ?)", tx, now);
    tickets.delete(t.id); used.set(t.id, now); grant(t, now); return true;
  }

  async function handle(path, method, body, ip, search = "") {
    const now = clock();
    if (path === "/appsai/config" && method === "GET") return ok(on() && !flag("trial") ? { v: cfg.v, free: cfg.free, perAd: cfg.perAd, wish: cfg.wish, ads: { app: flag("ads") ? 1 : 0, web: flag("webAds") ? 1 : 0, ssv: flag("ssv") ? 1 : 0 } } : { v: cfg.v, off: 1 });
    if (!on()) return { status: 503, body: { ok: false, why: "off" } };
    schema(); sweep(now);
    if (path === "/appsai/ad/ssv" && method === "GET") { if (!flag("ads") || !flag("ssv")) return { status: 404, body: { error: "not found" } }; let good = false; try { good = await ssv(String(search).replace(/^\?/, ""), now); } catch (e) { good = false; } return good ? ok({ ok: true }) : { status: 403, body: { ok: false } }; }
    if (method !== "POST") return { status: 404, body: { error: "not found" } };
    const pid = await auth(body); if (!pid) return { status: 403, body: { error: "who are you" } };

    if (path === "/appsai/hello") { const g = going.get(pid); return ok(Object.assign({ ok: true, now }, me(pid, now), g ? { job: g.id } : {})); }
    if (path === "/appsai/job" || path === "/appsai/stop") {
      const J = HEX.test(String(body.job)) ? jobs.get(body.job) : null; if (!J || J.pid !== pid) return ok({ ok: true, st: "no", why: "gone" });
      if (path === "/appsai/stop") { if (J.st === "on") { J.ctl.abort(); going.delete(pid); } return ok({ ok: true }); }
      if (J.st === "on" && body.wait !== 0) { let h; await Promise.race([J.p, new Promise((r) => { h = setTimeout(r, cfg.holdMs); })]); clearTimeout(h); }
      return ok(told(J));
    }
    if (!rate("p:" + pid, cfg.gapMs, now)) return { status: 429, body: { ok: false, why: "rate" } };
    if (path === "/appsai/build") {
      const g = going.get(pid); if (g) return ok({ ok: true, job: g.id, same: 1 });          // (two taps, two phones: one build)
      const wish = tidy(body.wish); if (wish.length < 2) return no("short"); if (Array.from(wish).length > cfg.wish) return no("long");
      const w = wishWhy(wish); if (w) return no("wish", { w });
      let draft = ""; if (body.draft != null) { if (typeof body.draft !== "string" || body.draft.length > LIMITS.src || !body.draft.trim()) return no("draft"); draft = body.draft.replace(/[\u0000-\u0008\u000b-\u001f]/g, ""); }
      const M = me(pid, now); if (M.tired) return no("tired", M); if (!M.left) return no("none", M); if (!M.open) return no("closed", M);
      if (going.size >= cfg.atOnce) return no("full"); if (ipFull(ip, now)) return no("rate");
      return ok({ ok: true, job: start(pid, wish, draft, now).id });
    }
    if (path === "/appsai/ad/ticket") {
      const where = body.where === "app" ? "app" : "web"; if (!adOn(where)) return no("off");
      const M = me(pid, now); if (!M.ads) return no(M.left ? "left" : M.open ? "none" : "closed", M);
      for (const [k, t] of tickets) if (t.pid === pid) tickets.delete(k);          // (one at a time)
      const t = { id: rid(), pid, where, at: now }; tickets.set(t.id, t); return ok({ ok: true, t: t.id });
    }
    if (path === "/appsai/ad/done") {
      const id = String(body.t || ""), t = HEX.test(id) ? tickets.get(id) : null;
      if (used.has(id)) return ok(Object.assign({ ok: true }, me(pid, now)));          // (Google told us already)
      if (!t || t.pid !== pid || !adOn(t.where) || now - t.at > cfg.ticketMs) return no("ticket");
      if (t.where === "app" && flag("ssv")) return ok(Object.assign({ ok: true, soon: 1 }, me(pid, now)));          // (the phone's word isn't enough any more: Google's call brings them)
      if (now - t.at < cfg.watchMs) return no("fast");
      tickets.delete(id); used.set(id, now); if (grant(t, now) == null) return no("none"); return ok(Object.assign({ ok: true, got: cfg.perAd }, me(pid, now)));
    }
    return { status: 404, body: { error: "not found" } };
  }
  /** An account was deleted: what is going stops, her row goes. */
  function releaseAll(pid) { const g = going.get(pid); if (g) { g.dead = true; g.ctl.abort(); going.delete(pid); } for (const [k, j] of jobs) if (j.pid === pid) jobs.delete(k); for (const [k, t] of tickets) if (t.pid === pid) tickets.delete(k); if (!ready && !flag("on")) return; schema(); q("DELETE FROM appsai_use WHERE pid = ?", pid); }
  return { handle, releaseAll, cfg, _: { spent, room, keysOf, worst, jobs, tickets, going, nano } };
}
