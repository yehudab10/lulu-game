// Tests for 🌍 one shared world, steps 4 + 5 — CLAIMS + ROOM MEMORY (world.mjs › RoomWorld) — against the LOCAL relay
// (the same code the worker runs), or a deployed relay with --url: there only what's safe while the flags are OFF
// (claims / notes ignored, the hello unchanged), in throw-away rooms named ZZCLAIM…; nothing stored.
//   node server/test-claims.mjs            node server/test-claims.mjs --url https://…
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ARG = process.argv.indexOf("--url");
const REMOTE = ARG > 0 ? process.argv[ARG + 1].replace(/\/$/, "").replace(/^ws/, "http") : "";
const ONARG = process.argv.indexOf("--on");    // a running worker with claims + memory ON (e.g. `wrangler dev` on a scratch copy): the flags-on part only
const ONURL = ONARG > 0 ? process.argv[ONARG + 1].replace(/\/$/, "").replace(/^ws/, "http") : "";
const PORT = 36000 + (process.pid % 20000);
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (l, ok, d = "") => { console.log(`  ${ok ? "✓" : "✗"} ${l}${d && !ok ? "  (" + d + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GRACE = ONURL ? 20000 : 1500;

function client(base, room, name = "Kugel Kid") {
  const ws = new WebSocket(`${base.replace(/^http/, "ws")}/room/${room}`);
  const c = { ws, msgs: [], id: null, open: new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }) };
  ws.onmessage = (e) => { try { c.msgs.push(JSON.parse(e.data)); } catch (_) {} };
  c.send = (o) => ws.send(JSON.stringify(o));
  c.join = async (extra = {}) => { await c.open; c.send({ t: "j", v: 1, name, sk: "pink", ...extra }); const h = await c.wait((m) => m.t === "h"); c.id = h && h.id; c.hello = h; return h; };
  c.wait = async (fn, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = c.msgs.find(fn); if (m) return m; await sleep(20); } return null; };
  c.next = async (fn, ms = 4000) => { const from = c.msgs.length; const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = c.msgs.slice(from).find(fn); if (m) return m; await sleep(20); } return null; };
  /** send + wait for the answer to THIS message (the reply arrives after everything already received) */
  c.ask = async (o, t, ms = 1500) => { const from = c.msgs.length; c.send(o); const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = c.msgs.slice(from).find((x) => x.t === t && x.k === o.k); if (m) return m; await sleep(20); } return null; };
  c.close = async () => { try { ws.close(); } catch (_) {} await sleep(150); };
  return c;
}
function relay(port, env) {
  return spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ...env }, stdio: ["ignore", "pipe", "pipe"] });
}
async function up(base) { for (let k = 0; k < 60; k++) { try { if ((await fetch(base + "/health")).ok) return; } catch (e) { /* not yet */ } await sleep(150); } }

/** A deployment with the flags ON: two throw-away players in a throw-away place room — a claim won + refused, a note
 *  set, seen by a late joiner, cleared; everything released / cleared at the end. */
async function prodOn(base) {
  const room = "WZZP" + Math.floor(Math.random() * 1e6);
  const SA = "prodcheckA" + Math.floor(Math.random() * 1e6), SB = "prodcheckB" + Math.floor(Math.random() * 1e6);
  const A = client(base, room), B = client(base, room, "Latke Legend");
  await A.join(); await B.join();
  let r = await A.ask({ t: "c", k: "zz:check", op: "take", s: SA, ttl: 20000 }, "ca", 4000);
  check("live: A's claim is won", r && r.ok && r.by === A.id, JSON.stringify(r));
  const heard = await B.wait((m) => m.t === "c" && m.k === "zz:check" && m.by === A.id, 4000);
  check("live: …B hears who holds it", !!heard);
  r = await B.ask({ t: "c", k: "zz:check", op: "take", s: SB }, "ca", 4000);
  check("live: B's claim on the same key is refused (with who holds it)", r && !r.ok && r.by === A.id, JSON.stringify(r));
  r = await A.ask({ t: "m", k: "zz:note", d: { check: 1 }, ttl: 60000, s: SA }, "ma", 4000);
  check("live: A sets a note", r && r.ok, JSON.stringify(r));
  const C = client(base, room, "Babka Baron"); const hc = await C.join();
  check("live: a late joiner's hello has the note + the claim", hc && (hc.m || []).some((x) => x.k === "zz:note" && x.d.check === 1) && (hc.c || []).some((x) => x.k === "zz:check" && x.by === A.id), JSON.stringify(hc && { c: hc.c, m: hc.m }));
  check("live: no secret ever reaches anyone", ![...B.msgs, ...C.msgs].some((m) => JSON.stringify(m).includes(SA)));
  const cleared = C.next((m) => m.t === "m" && m.k === "zz:note" && m.d === null, 4000);
  r = await A.ask({ t: "m", k: "zz:note", x: 1, s: SA }, "ma", 4000);
  check("live: A clears the note → the room hears it", r && r.ok && !!(await cleared));
  r = await A.ask({ t: "c", k: "zz:check", op: "drop", s: SA }, "ca", 4000);
  check("live: A releases the claim", r && r.ok);
  for (const x of [A, B, C]) await x.close();
  const D = client(base, room); const hd = await D.join();
  check("live: afterwards the room holds nothing of the check", hd && !(hd.m || []).length && !(hd.c || []).length, JSON.stringify(hd));
  await D.close();
}

const procs = [];
try {
  // ── the flags OFF (production today; a second local relay with the defaults) ──
  const OFF = REMOTE || `http://127.0.0.1:${PORT + 1}`;
  if (!REMOTE && !ONURL) procs.push(relay(PORT + 1, { WORLD_CLAIMS: "0", WORLD_MEMORY: "0" }));
  if (!ONURL) await up(OFF);
  const live = REMOTE ? (await fetch(OFF + "/world/config").then((r) => r.json())).world || {} : {};
  console.log(`▶ claims + room memory (${REMOTE ? "REMOTE " + OFF + (live.claims && live.memory ? " — flags ON" : " — flags must be off") : "local relays"})`);
  if (REMOTE && live.claims && live.memory) { await prodOn(OFF); throw "done"; }
  if (!ONURL) {
  const cfg = await fetch(OFF + "/world/config").then((r) => r.json());
  check("flags off: /world/config says claims 0 + memory 0", cfg.world && !cfg.world.claims && !cfg.world.memory, JSON.stringify(cfg.world));
  {
    const room = "ZZCLAIM" + Math.floor(Math.random() * 1e5);
    const a = client(OFF, room), b = client(OFF, room, "Latke Legend");
    await a.join(); await b.join();
    check("flags off: a claim gets no answer", !(await a.ask({ t: "c", k: "rob:x", op: "take" }, "ca", 800)));
    check("flags off: a note gets no answer", !(await a.ask({ t: "m", k: "prop:x", d: { gone: 1 } }, "ma", 800)));
    check("flags off: …and nothing reaches the others", !b.msgs.some((m) => m.t === "c" || m.t === "m"));
    const c = client(OFF, room, "Babka Baron"); const hc = await c.join();
    check("flags off: the hello is unchanged (no c / m)", hc && !("c" in hc) && !("m" in hc), JSON.stringify(hc));
    for (const x of [a, b, c]) await x.close();
  }
  }
  if (REMOTE) throw "done";

  // ── the flags ON (a local relay with claims + memory on; a 1.5 s grace; 3 saves an hour) ──
  const ON = ONURL || `http://127.0.0.1:${PORT}`;
  if (!ONURL) procs.push(relay(PORT, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1", WORLD_TEST: "1", WORLD_CLAIM_GRACE: String(GRACE) }));
  await up(ON);
  const room = "WZZC" + Math.floor(Math.random() * 1e4);
  const A = client(ON, room), B = client(ON, room, "Latke Legend");
  await A.join(); await B.join();
  const SEC = "secretAAAA1234";

  // ── claims: the first one wins ──
  let r = await A.ask({ t: "c", k: "rob:bank1", op: "take", d: { role: "robber" }, s: SEC }, "ca");
  check("A takes rob:bank1 → yes, hers", r && r.ok && r.by === A.id && r.until > Date.now(), JSON.stringify(r));
  let ch = await B.wait((m) => m.t === "c" && m.k === "rob:bank1");
  check("…B hears it (who, d, until, st)", ch && ch.by === A.id && ch.d.role === "robber" && typeof ch.st === "number", JSON.stringify(ch));
  r = await B.ask({ t: "c", k: "rob:bank1", op: "take" }, "ca");
  check("B takes it too → no (A has it)", r && !r.ok && r.by === A.id, JSON.stringify(r));
  r = await B.ask({ t: "c", k: "rob:bank1", op: "hold" }, "ca");
  check("…B can't renew it either", r && !r.ok);
  const C = client(ON, room, "Babka Baron"); const hc = await C.join();
  check("a late arriver's hello lists the live claims (h.c)", hc && Array.isArray(hc.c) && hc.c.some((x) => x.k === "rob:bank1" && x.by === A.id), JSON.stringify(hc && hc.c));
  check("…and never anybody's secret", !JSON.stringify(hc).includes(SEC) && !B.msgs.some((m) => JSON.stringify(m).includes(SEC)));
  const u0 = ch.until;
  await sleep(1100);
  r = await A.ask({ t: "c", k: "rob:bank1", op: "hold", s: SEC }, "ca");
  check("A renews it (hold) → later until", r && r.ok && r.until > u0, JSON.stringify(r));
  r = await B.ask({ t: "c", k: "rob:bank1", op: "drop" }, "ca");
  check("B can't release A's claim", r && !r.ok);
  const bFree = B.next((m) => m.t === "c" && m.k === "rob:bank1" && m.by === null);
  r = await A.ask({ t: "c", k: "rob:bank1", op: "drop", s: SEC }, "ca");
  check("A releases it → the room hears it's free (by: null)", r && r.ok && !!(await bFree));
  r = await B.ask({ t: "c", k: "rob:bank1", op: "take" }, "ca");
  check("…now B can take it", r && r.ok && r.by === B.id);
  // ttl
  await sleep(1100);
  r = await A.ask({ t: "c", k: "catch:bank1", op: "take", ttl: 300 }, "ca");
  check("a claim with ttl 300 ms", r && r.ok && r.until - Date.now() < 400, JSON.stringify(r));
  await sleep(450);
  r = await C.ask({ t: "c", k: "catch:bank1", op: "take" }, "ca");
  check("…runs out by itself: C can take it after", r && r.ok && r.by === C.id, JSON.stringify(r));
  r = await C.ask({ t: "c", k: "veh:long", op: "take", ttl: 999999999 }, "ca");
  check("ttl is capped at 60 s", r && r.ok && r.until - Date.now() <= 60000 + 50, r && r.until - Date.now());
  // rate: ≤ 4 a second
  await sleep(1100);
  const from = B.msgs.length;
  for (let k = 0; k < 7; k++) B.send({ t: "c", k: "spam:" + k, op: "take" });
  await sleep(500);
  check("≤ 4 claim messages a second per player", B.msgs.slice(from).filter((m) => m.t === "ca").length === 4, B.msgs.slice(from).filter((m) => m.t === "ca").length);
  // ≤ 8 held per player
  let okN = 0;
  for (let k = 0; k < 10; k++) { if (k % 4 === 0) await sleep(1050); const x = await A.ask({ t: "c", k: "hold:" + k, op: "take" }, "ca"); if (x && x.ok) okN++; }
  check("≤ 8 claims held per player (the 9th + 10th: no)", okN === 8, okN);
  // malformed
  await sleep(1100);
  check("bad key / op / d → dropped", !(await A.ask({ t: "c", k: "Bad Key!", op: "take" }, "ca", 400)) && !(await A.ask({ t: "c", k: "x:1", op: "steal" }, "ca", 400)) &&
    !(await A.ask({ t: "c", k: "x:2", op: "take", d: [1, 2] }, "ca", 400)), "");
  await sleep(1100);
  check("…and d over 256 bytes", !(await A.ask({ t: "c", k: "x:3", op: "take", d: { y: "z".repeat(300) } }, "ca", 400)));
  // a listener can't claim
  const L = client(ON, room); await L.join({ lo: 1 });
  check("a listener (lo) can't claim", !(await L.ask({ t: "c", k: "rob:lst", op: "take" }, "ca", 600)));
  check("…but hears the claims in its hello", L.hello && Array.isArray(L.hello.c) && L.hello.c.length > 0);

  // ── a claim outlives a reload by the grace (same secret), then frees ──
  const S2 = "secretDDDD5678";
  const D = client(ON, room, "Kugel Kid"); await D.join();
  r = await D.ask({ t: "c", k: "veh:steam1", op: "take", s: S2 }, "ca");
  check("D takes the steamroller (veh:steam1)", r && r.ok);
  const graceMsg = B.next((m) => m.t === "c" && m.k === "veh:steam1" && m.by === D.id && m.until - Date.now() <= GRACE + 50);
  await D.close();
  check("D's page goes away → the room hears it ends after the grace", !!(await graceMsg));
  await sleep(1100);
  r = await B.ask({ t: "c", k: "veh:steam1", op: "take" }, "ca");
  check("…during the grace nobody else can take it", r && !r.ok);
  const D2 = client(ON, room, "Kugel Kid"); await D2.join();
  r = await D2.ask({ t: "c", k: "veh:steam1", op: "take", s: S2 }, "ca");
  check("…D comes back (a reload: new id, same secret) → still hers", r && r.ok && r.by === D2.id, JSON.stringify(r));
  await D2.close();
  await sleep(GRACE + 300);
  r = await B.ask({ t: "c", k: "veh:steam1", op: "take" }, "ca");
  check("…she doesn't come back → after the grace B can take it", r && r.ok && r.by === B.id, JSON.stringify(r));

  // ── room memory ──
  const MS = "secretMMMM0001";
  let m = await A.ask({ t: "m", k: "prop:cone12", d: { gone: 1 }, ttl: 600000, s: MS }, "ma");
  check("A leaves a note: cone 12 is gone", m && m.ok, JSON.stringify(m));
  ch = await B.wait((x) => x.t === "m" && x.k === "prop:cone12");
  check("…the room hears it (d, by, until)", ch && ch.d.gone === 1 && ch.by === A.id && ch.until > Date.now() + 500000, JSON.stringify(ch));
  m = await B.ask({ t: "m", k: "prop:cone12", x: 1 }, "ma");
  check("B can't clear A's note", m && !m.ok);
  m = await B.ask({ t: "m", k: "prop:cone12", d: { gone: 0 } }, "ma");
  check("…or overwrite it", m && !m.ok);
  m = await A.ask({ t: "m", k: "table:kiddush", d: { folded: 1, open: 1 }, s: MS }, "ma");
  const aHearsClear = A.next((x) => x.t === "m" && x.k === "table:kiddush" && x.d === null);
  m = await B.ask({ t: "m", k: "table:kiddush", x: 1 }, "ma");
  check("an open note (d.open: 1): anyone can clear it", m && m.ok && !!(await aHearsClear));
  m = await A.ask({ t: "m", k: "prop:flash", d: { x: 1 }, ttl: 300, s: MS }, "ma");
  await sleep(400);
  // everyone leaves, the room restarts (its memory goes; its saved notes stay)
  for (const x of [A, B, C, L]) await x.close();
  if (!ONURL) await fetch(`${ON}/world/_restart?room=${room}`);
  const E = client(ON, room, "Latke Legend"); const he = await E.join();
  check("the room restarted: a newcomer's hello still has the note (h.m)", he && Array.isArray(he.m) && he.m.some((x) => x.k === "prop:cone12" && x.d.gone === 1), JSON.stringify(he && he.m));
  check("…a note past its ttl is gone", he && !(he.m || []).some((x) => x.k === "prop:flash"));
  check("…a cleared note is gone", he && !(he.m || []).some((x) => x.k === "table:kiddush"));
  if (!ONURL) check("…claims don't survive a restart (memory only — everything's free again)", he && !(he.c || []).length, JSON.stringify(he && he.c));
  check("…no secrets in the notes", !JSON.stringify(he).includes(MS));
  const A2 = client(ON, room, "Kugel Kid"); await A2.join();
  m = await A2.ask({ t: "m", k: "prop:cone12", x: 1, s: MS }, "ma");
  check("A, back on a new connection with her secret, can clear her own note", m && m.ok);
  // rate: ≤ 6 note writes a minute
  let mOk = 0;
  for (let k = 0; k < 8; k++) { const x = await E.ask({ t: "m", k: "rate:" + k, d: { n: k } }, "ma", 600); if (x) mOk++; }
  check("≤ 6 note writes a minute per player", mOk === 6, mOk);
  check("a listener can't write a note", !(await (async () => { const l = client(ON, room); await l.join({ lo: 1 }); const x = await l.ask({ t: "m", k: "lst:1", d: { a: 1 } }, "ma", 600); await l.close(); return x; })()));
  for (const x of [E, A2]) await x.close();
  for (const p of procs.splice(0)) p.kill();
  if (ONURL) throw "done";

  // ── caps: ≤ 10 notes per player, ≤ 64 per room, ≤ N saves an hour (a fresh relay: no per-minute limit, 3 saves) ──
  procs.push(relay(PORT + 2, { WORLD_CLAIMS: "1", WORLD_MEMORY: "1", WORLD_TEST: "1", WORLD_MEM_PER_MIN: "1000", WORLD_SAVES_PER_HOUR: "3" }));
  const CAP = `http://127.0.0.1:${PORT + 2}`;
  await up(CAP);
  const room2 = "WZZM" + Math.floor(Math.random() * 1e4);
  const P = client(CAP, room2); await P.join();
  let n = 0;
  for (let k = 0; k < 12; k++) { const x = await P.ask({ t: "m", k: "p:" + k, d: { k } }, "ma"); if (x && x.ok) n++; }
  check("≤ 10 live notes per player (the 11th + 12th: no)", n === 10, n);
  const others = [];
  for (let j = 0; j < 6; j++) { const c = client(CAP, room2, "Babka Baron"); await c.join(); others.push(c); for (let k = 0; k < 10; k++) await c.ask({ t: "m", k: `q${j}:${k}`, d: { k }, ttl: 600000 + j * 1000 + k }, "ma"); }
  const Q = client(CAP, room2); const hq = await Q.join();
  check("≤ 64 notes in a room (the ones closest to running out make room)", hq && hq.m && hq.m.length === 64 && !hq.m.some((x) => x.k === "p:0"), hq && hq.m && hq.m.length);
  for (const x of [P, Q, ...others]) await x.close();
  await fetch(`${CAP}/world/_restart?room=${room2}`);
  const R = client(CAP, room2); const hr = await R.join();
  check("past 3 saves an hour the notes are memory only (a restart keeps the 3rd save's list)", hr && Array.isArray(hr.m) && hr.m.length === 3, hr && hr.m && hr.m.length);
  await R.close();
  const u = await fetch(CAP + "/world/usage").then((x) => x.json());
  check("/world/usage counts the saves against their own free allowance", u.roomSaves === 3 && u.freeRowsWritten === 100000, JSON.stringify(u));
} catch (e) {
  if (e !== "done") { console.log("  ✗ crashed:", e && e.stack || e); fails++; }
} finally {
  for (const p of procs) p.kill();
}
console.log(fails ? `✗ ${fails} failed` : "✓ claims fine");
process.exit(fails ? 1 : 0);
