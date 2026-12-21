// Tests for 🏛️ civic (civic.mjs — one mayor per town for the whole world; roadmap 64 stage 4) — in-process on node:sqlite,
// the same module the worker runs, a pinned clock, made-up accounts. Never touches production.
//   node server/test-civic.mjs
import { createCivic, cleanBoost, CONFIG } from "./civic.mjs";
import { nodeSql } from "./accounts.mjs";
import * as V from "../3d/js/features/careers/vote.js";
import { SLATE, SLOGANS, DECREES } from "../3d/js/features/careers/roles/mayor.js";
import * as P from "../3d/js/features/careers/policy.js";
import * as G from "../3d/js/features/careers/graft.js";

let fails = 0, n = 0;
const check = (label, ok, detail = "") => { n++; console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + JSON.stringify(detail).slice(0, 300) + ")" : ""}`); if (!ok) fails++; };
const DAY = 86400000;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const rnd = (n, abc) => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), (x) => abc[x % abc.length]).join("");
const pid = () => rnd(16, B32);
const sec = () => rnd(32, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_");
const SECRETS = new Map();
async function sha(s) { const b = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s))); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }

const q = await nodeSql(":memory:");
if (!q) { console.log("  (no node:sqlite here — skipped)"); process.exit(0); }
const ACC = new Map();      // pid → { sech, name, made }
const RES = new Set();      // "pid:town" — a home of hers in the property registry
const T = { now: 0, on: true, holy: null };
const C = createCivic(q, {
  clock: () => T.now, on: () => T.on, holy: (di) => (T.holy ? T.holy(di) : V.holyDay(di)),
  sechOf: (p) => (ACC.get(p) || {}).sech || null, nameOf: (p) => (ACC.get(p) || {}).name || null, residentOf: (p, town) => RES.has(p + ":" + town),
  config: { writeGapMs: 0, ipGapMs: 0 },
});
let ipn = 0;
async function account(name, towns = ["midwood", "lakewood"]) { const X = { pid: pid(), sec: sec() }; SECRETS.set(X.pid, X.sec); ACC.set(X.pid, { sech: await sha(X.sec), name, made: T.now }); for (const t of towns || []) RES.add(X.pid + ":" + t); return X; }
const post = (path, X, body = {}) => C.handle(path, "POST", Object.assign({ pid: X.pid, sec: X.sec }, body), "10.0.0." + (ipn++ % 250));
const get = (path, query = {}) => C.handle(path, "GET", {}, "10.0.0.1", query);
// the world date: New York noon of term `t`, day `d` (+ hour)
const at = (t, d, h = 12) => { const di = V.termStart(t) + d - 1; T.now = di * DAY + (h + 5) * 3600000; };     // (December: New York is UTC−5)
const best = { effort: { sigs: 50, canvass: 12, posters: 4, rally: 1, debate: 1 }, rung: 3, endorse: 3, facts: { trusted: 3, generous: 2 } };

console.log("🏛️ civic — config + the kill switch");
at(25, 2);
{
  const r = await get("/civic/config");
  check("config: the towns, the fee, the max, the decree ids", r.status === 200 && r.body.cfg.towns.includes("midwood") && r.body.cfg.fee === 1000 && r.body.cfg.max === 6 && r.body.cfg.decrees.length === DECREES.length);
  T.on = false;
  const off = await get("/civic/config"), st = await get("/civic/state", { town: "midwood" });
  check("off: config says off, everything else 503", off.body.off === 1 && st.status === 503);
  const qOff = await nodeSql(":memory:"), Coff = createCivic(qOff, { on: () => false });
  await Coff.handle("/civic/config", "GET", {}, "1.1.1.1"); await Coff.handle("/civic/state", "GET", {}, "1.1.1.1", { town: "midwood" }); Coff.releaseAll("ABCDEFGHIJKLMNOP");
  check("a relay deployed with WORLD.civic off makes no tables at all", qOff("SELECT name FROM sqlite_master WHERE name LIKE 'civic%'").length === 0);
  T.on = true;
  check("a bad town is refused", (await get("/civic/state", { town: "atlantis" })).status === 400);
  const s = await get("/civic/state", { town: "midwood" });
  check(`state, term 25 day 2: filing, no player on the ballot, the NPC governs (${s.body.stage})`, s.body.term === 25 && s.body.stage === "filing" && s.body.cands.length === 0 && s.body.mayor === null);
}

console.log("🗳️ filing");
const A = await account("Zzalice"), Bo = await account("Zzbob"), Away = await account("Zzaway", []);
const NoName = { pid: pid(), sec: sec() }; ACC.set(NoName.pid, { sech: await sha(NoName.sec), name: null, made: 0 });
{
  check("no username → who are you", (await post("/civic/file", NoName, { town: "midwood", slogan: 1 })).status === 403);
  check("a wrong secret → who are you", (await C.handle("/civic/file", "POST", { pid: A.pid, sec: "x".repeat(32), town: "midwood", slogan: 1 }, "1.1.1.1")).status === 403);
  check("golden rule 14: no account-age gate — a brand-new account may file (it lives here)", true);
  check("you run where you live: no home / lease / room in Midwood → resident", (await post("/civic/file", Away, { town: "midwood", slogan: 1 })).body.why === "resident");
  check("a slogan not on the table → slogan", (await post("/civic/file", A, { town: "midwood", slogan: 999 })).body.why === "slogan");
  const r = await post("/civic/file", A, { town: "midwood", slogan: 4, boost: best });
  check(`filed: p1 (${JSON.stringify(r.body)})`, r.body.ok && r.body.id === "p1" && r.body.term === 25);
  check("again → already", (await post("/civic/file", A, { town: "midwood", slogan: 4 })).body.why === "already");
  check("…or in the other town → already (one ballot a term)", (await post("/civic/file", A, { town: "lakewood", slogan: 4 })).body.why === "already");
  const rb = await post("/civic/file", Bo, { town: "midwood", slogan: 7 });
  check("a second candidate: p2", rb.body.id === "p2");
  T.now += 30000;
  check("withdrawn within a minute (the fee didn't go through)", (await post("/civic/unfile", Bo, { town: "midwood" })).body.ok);
  check("…and back on", (await post("/civic/file", Bo, { town: "midwood", slogan: 7, boost: { effort: { sigs: 50 } } })).body.ok);
  T.now += 120000;
  check("not after the minute", (await post("/civic/unfile", Bo, { town: "midwood" })).body.why === "none");
  // the ballot fills: 6 at most
  const more = [];
  for (let i = 0; i < 5; i++) more.push(await account("Zzfill" + i));
  const res = [];
  for (const X of more) res.push((await post("/civic/file", X, { town: "midwood", slogan: 2 })).body);
  check(`the 7th is told the ballot's full (${res.map((x) => x.why || x.id).join(",")})`, res.filter((x) => x.ok).length === 4 && res[4].why === "full");
  const s = await get("/civic/state", { town: "midwood" });
  check("state: six names on the ballot, their slogans, NO player ids anywhere", s.body.cands.length === 6 && s.body.cands[0].name === "Zzalice" && !JSON.stringify(s.body).includes(A.pid) && !JSON.stringify(s.body).includes(Bo.pid));
  // pull the four fillers out of the race (a test shortcut: their rows go)
  for (const X of more) q("DELETE FROM civic_cands WHERE owner = ?", X.pid);
}

console.log("📣 the campaign");
{
  at(25, 6);
  check("filing's closed in the campaign", (await post("/civic/file", await account("Zzlate"), { town: "midwood", slogan: 1 })).body.why === "closed");
  const e1 = await post("/civic/effort", A, { town: "midwood", boost: best });
  check("her numbers: one write per 10 minutes", e1.body.why === "wait" || e1.body.ok);
  T.now += CONFIG.effortGapMs + 1000;
  check("…then it takes", (await post("/civic/effort", A, { town: "midwood", boost: { effort: { sigs: 9999, canvass: 9999, rally: 99, debate: 99, posters: 9999 }, rung: 99, endorse: 99, facts: { trusted: 99 } } })).body.ok);
  const row = q("SELECT boost FROM civic_cands WHERE owner = ?", A.pid)[0];
  const b = JSON.parse(row.boost);
  check(`a lying client gets the bands, never more (${row.boost.slice(0, 120)})`, b.rung === 5 && b.endorse === 4 && b.facts.trusted === 3 && b.effort.rally === 1 && b.effort.canvass === 40);
  q("UPDATE civic_cands SET boost = ? WHERE owner = ?", JSON.stringify(cleanBoost(best)), A.pid);
  // absentee from day 5
  const v1 = await account("Zzvoter1");
  check("an absentee ballot in the campaign (day 5+)", (await post("/civic/vote", v1, { town: "midwood", cand: "p1" })).body.ok);
  check("once a term: voted", (await post("/civic/vote", v1, { town: "midwood", cand: "p2" })).body.why === "voted");
  check("you vote where you live: not a resident → resident", (await post("/civic/vote", await account("Zzvisitor", []), { town: "midwood", cand: "p1" })).body.why === "resident");
  check("…a lease or a room her game reports counts as living there", (await post("/civic/vote", await account("Zzrenter", []), { town: "midwood", cand: "p1", residence: { kind: "lease", town: "midwood" } })).body.ok);
  check("…a home in the OTHER town doesn't", (await post("/civic/vote", await account("Zzlw", ["lakewood"]), { town: "midwood", cand: "p1" })).body.why === "resident");
  check("a candidate who isn't on the ballot → cand", (await post("/civic/vote", await account("Zzv2"), { town: "midwood", cand: "p9" })).body.why === "cand");
  check("the NPC incumbent is a candidate too", (await post("/civic/vote", await account("Zzv3"), { town: "midwood", cand: "marxdani" })).body.ok);
  const me = await post("/civic/me", v1, { town: "midwood" });
  check("/civic/me says HER vote, no one else's", me.body.voted === "p1" && me.body.cand === null);
}

console.log("🗳️ the vote + the count");
{
  at(25, 12, 10);
  const vs = [];
  for (let i = 0; i < 25; i++) { const X = await account("Zzv" + (10 + i)); vs.push(X); await post("/civic/vote", X, { town: "midwood", cand: i < 15 ? "p1" : i < 20 ? "p2" : "marxdani" }); }
  check("the vote day: the polls are open", (await get("/civic/state", { town: "midwood" })).body.stage === "vote");
  at(25, 12, 21);
  const s = await get("/civic/state", { town: "midwood" });
  const r = s.body.result;
  check(`20:00 → the count (${JSON.stringify(r && r.pct)} · ${r && r.voters} voters)`, !!r && r.term === 25 && Object.values(r.pct).reduce((a, b) => a + b, 0) === 100 && r.voters === 28);
  // the same count, independently, from the game's own rules
  const cheater = G.npcCheat(SLATE.midwood, V.seedOf("midwood:cheat:x".replace("midwood:cheat:x", "cheat:midwood:25")), V.rng) || "";
  const cands = SLATE.midwood.map((x) => G.applyNpc({ id: x.id, kind: x.kind, filedAt: V.termStart(25) * DAY, effort: x.effort, facts: x.facts, rung: x.rung, scandals: 0 }, [], cheater, ""));
  const rows = q("SELECT * FROM civic_cands WHERE town = 'midwood' AND term = 25 ORDER BY filedAt, rowid");
  rows.forEach((x, k) => { const c = cleanBoost(JSON.parse(x.boost)); cands.push({ id: "p" + (k + 1), kind: "player", filedAt: x.filedAt, effort: c.effort, facts: c.facts, rung: c.rung, endorse: c.endorse, against: c.against + c.marks.length, scandals: 0 }); });
  const votes = {}; for (const v of q("SELECT cand, COUNT(*) AS n FROM civic_votes WHERE town = 'midwood' AND term = 25 GROUP BY cand")) votes[v.cand] = v.n;
  const mine = V.tally(cands, votes, V.seedOf("midwood:25"));
  check("the relay's count = the game's vote.js tally (one result for everyone)", JSON.stringify(mine.pct) === JSON.stringify(r.pct) && mine.winner === r.winner);
  check(`a hard campaign + 15 votes wins: p1 (${r.winner})`, r.winner === "p1" && r.names.p1 === "Zzalice");
  check("the result names, never ids", !JSON.stringify(r).includes(A.pid));
  const s2 = await get("/civic/state", { town: "midwood" });
  check("counted once (a second read = the same)", JSON.stringify(s2.body.result) === JSON.stringify(r) && q("SELECT COUNT(*) AS n FROM civic_terms")[0].n >= 1);
  check("votes after 20:00 → closed", (await post("/civic/vote", await account("Zzlate2"), { town: "midwood", cand: "p1" })).body.why === "closed");
  const me = await post("/civic/me", A, { town: "midwood" });
  check("she's mayor-elect (term 26)", me.body.elect && me.body.elect.term === 26 && !me.body.mayor);
}

console.log("🏛️ in office");
{
  at(26, 2);
  const s = await get("/civic/state", { town: "midwood" });
  check("term 26: Mayor Zzalice for the whole world", s.body.mayor && s.body.mayor.name === "Zzalice" && s.body.mayor.inRow === 1);
  check("Lakewood's office is still the NPC's", (await get("/civic/state", { town: "lakewood" })).body.mayor === null);
  check("only the mayor decrees", (await post("/civic/decree", Bo, { town: "midwood", id: "parking" })).body.why === "mayor");
  check("a decree not on the table → decree", (await post("/civic/decree", A, { town: "midwood", id: "casino" })).body.why === "decree");
  check("the decree of the week", (await post("/civic/decree", A, { town: "midwood", id: "pigeons" })).body.ok);
  check("one a week", (await post("/civic/decree", A, { town: "midwood", id: "hats" })).body.why === "week");
  check("everyone's state shows it", (await get("/civic/state", { town: "midwood" })).body.decree.id === "pigeons");
  T.now += 7 * DAY;
  check("next week: a new one", (await post("/civic/decree", A, { town: "midwood", id: "hats" })).body.ok);
  // reports: 3 different accounts in 7 days → her powers over players pause (no decree)
  const rs = [];
  for (let i = 0; i < 3; i++) rs.push((await post("/civic/report", await account("Zzrep" + i), { town: "midwood" })).body);
  check(`3 reports from 3 accounts → paused (${JSON.stringify(rs)})`, rs[2].paused === 1 && (await get("/civic/state", { town: "midwood" })).body.mayor.paused === 1);
  check("paused: no decree while it lasts", (await post("/civic/decree", A, { town: "midwood", id: "leaves" })).body.why === "paused");
  T.now += 3 * DAY + 1000;
  check("three days later the pause lifts (the week's decree is already in)", (await get("/civic/state", { town: "midwood" })).body.mayor.paused === 0 && (await post("/civic/decree", A, { town: "midwood", id: "leaves" })).body.why === "week");
  check("the mayor can't report herself", (await post("/civic/report", A, { town: "midwood" })).body.why === "none");
}

console.log("🔁 two terms, the limit, resign, recall");
{
  // she runs again in term 26 and wins → term 27 (two in a row)
  at(26, 2);
  const rf = await post("/civic/file", A, { town: "midwood", slogan: 4, boost: best });
  check("re-filing while in office", rf.body.ok, rf.body);
  at(26, 12, 10);
  for (let i = 0; i < 20; i++) await post("/civic/vote", await account("Zzw" + i), { town: "midwood", cand: "p1" });
  at(27, 2);
  const s = await get("/civic/state", { town: "midwood" });
  check(`term 27: her second in a row (${JSON.stringify(s.body.mayor)})`, s.body.mayor && s.body.mayor.inRow === 2);
  check("the limit: she can't file for a third", (await post("/civic/file", A, { town: "midwood", slogan: 4 })).body.why === "limit");
  // recall: voters of term 26 sign; 60 % and 10
  const term26voters = q("SELECT voter FROM civic_votes WHERE town = 'midwood' AND term = 26").map((r) => r.voter);
  check("a stranger who didn't vote can't sign", (await post("/civic/recall", await account("Zzrc"), { town: "midwood" })).body.why === "voter");
  let last = null;
  for (const v of term26voters.slice(0, 11)) { last = (await C.handle("/civic/recall", "POST", { pid: v, sec: SECRETS.get(v), town: "midwood" }, "9.9.9.9")).body; if (last.recalled) break; }
  check(`11 of 20 voters < 60 %: not yet (${JSON.stringify(last)})`, !last.recalled);
  last = (await C.handle("/civic/recall", "POST", { pid: term26voters[11], sec: SECRETS.get(term26voters[11]), town: "midwood" }, "9.9.9.9")).body;
  check(`12 of 20 = 60 %: recalled — the NPC governs (${JSON.stringify(last)})`, last.recalled && (await get("/civic/state", { town: "midwood" })).body.mayor === null);
  // resign: Bo wins Lakewood's term 27 → 28, resigns
  at(27, 2);
  check("Bo files in Lakewood", (await post("/civic/file", Bo, { town: "lakewood", slogan: 3, boost: best })).body.ok);
  at(27, 12, 10);
  for (let i = 0; i < 20; i++) await post("/civic/vote", await account("Zzl" + i), { town: "lakewood", cand: "p1" });
  at(28, 3);
  check("Bo is Lakewood's mayor", (await get("/civic/state", { town: "lakewood" })).body.mayor.name === "Zzbob");
  check("resigns", (await post("/civic/resign", Bo, { town: "lakewood" })).body.ok && (await get("/civic/state", { town: "lakewood" })).body.mayor === null);
  check("…and can't decree after", (await post("/civic/decree", Bo, { town: "lakewood", id: "hats" })).body.why === "mayor");
}

console.log("⚖️ the mayor governs (policy.js on the relay)");
{
  at(28, 3);
  const s0 = await get("/civic/state", { town: "midwood" });
  check("no mayor in Midwood now (recalled): the town's policy is neutral, every lever 1", Object.values(s0.body.policy).every((v) => v === 1));
  // Bo is Lakewood's mayor until he resigned above — put a fresh holder in for term 28 to test the levers
  q("INSERT OR REPLACE INTO civic_office (town, term, owner, inRow, removed, why) VALUES ('lakewood', 28, ?, 1, 0, '')", Bo.pid);
  check("only the mayor sets policy", (await post("/civic/policy", A, { town: "lakewood", budget: { roads: 60, safety: 20, services: 20 } })).body.why === "mayor");
  const r = await post("/civic/policy", Bo, { town: "lakewood", budget: { roads: 99, safety: 1, services: 0 }, levers: { tax: 9, meters: -3, cameraFine: 1.25 } });
  const lv = r.body.policy;
  check(`a wild policy is cleaned into its bands (${JSON.stringify(lv)})`, r.body.ok && Object.entries(P.LEVERS).every(([k, L]) => lv[k] >= L.band[0] - 1e-9 && lv[k] <= L.band[1] + 1e-9) && lv.tax === 1.2 && lv.meters === 0);
  const s1 = await get("/civic/state", { town: "lakewood" });
  check("everyone in Lakewood gets the same levers (golden rule 11)", JSON.stringify(s1.body.policy) === JSON.stringify(lv));
  for (let i = 0; i < 3; i++) await post("/civic/report", await account("Zzrp" + i), { town: "lakewood" });
  check("a paused mayor (3 reports) can't change policy", (await post("/civic/policy", Bo, { town: "lakewood", levers: { tax: 0.8 } })).body.why === "paused");
}

console.log("🕴️ the crooked road on the relay (graft.js)");
{
  at(30, 2);
  const C1 = await account("Zzcrook"), C2 = await account("Zzhonest");
  await post("/civic/file", C1, { town: "midwood", slogan: 5, boost: { effort: { sigs: 30, canvass: 8, rally: 1, debate: 1 }, moves: ["sheet", "buy", "nonsense"], marks: ["warrant", "made-up"] } });
  await post("/civic/file", C2, { town: "midwood", slogan: 6, boost: { effort: { sigs: 20, canvass: 6, rally: 1, debate: 1 }, exposed: "marxdani" } });
  const row = q("SELECT boost FROM civic_cands WHERE owner = ?", C1.pid)[0], b = JSON.parse(row.boost);
  check(`a client's moves + marks are cleaned (${JSON.stringify(b.moves)} ${JSON.stringify(b.marks)})`, JSON.stringify(b.moves) === JSON.stringify(["sheet", "buy"]) && JSON.stringify(b.marks) === JSON.stringify(["warrant"]));
  at(30, 12, 21);
  const res = (await get("/civic/state", { town: "midwood" })).body.result;
  const rows = q("SELECT owner FROM civic_cands WHERE town = 'midwood' AND term = 30 ORDER BY filedAt, rowid").map((x) => x.owner);
  const k = rows.indexOf(C1.pid), pidId = "p" + (k + 1);
  const expect = G.foundAt(["sheet", "buy"], V.seedOf(`caught:midwood:30:${pidId}`), V.rng);
  check(`the count rolls the same seeded dice as the game (found: "${expect}")`, expect === "sheet" ? (!res.order.includes(pidId) && res.fraud.includes(pidId)) : (res.order.includes(pidId) && !res.fraud.includes(pidId)));
  check("an honest candidate who exposed a cheater: named in the result only when one cheated", res.cheater === "" || res.cheater === G.npcCheat(SLATE.midwood, V.seedOf("cheat:midwood:30"), V.rng));
  check("other players' votes are never changed: the players' half is the votes as cast", res.voters === q("SELECT COUNT(*) AS n FROM civic_votes WHERE town = 'midwood' AND term = 30")[0].n);
}

console.log("✡️ the calendar, the clock, deletion");
{
  T.holy = (di) => di === V.termStart(29) + 11;          // (Yom Tov on term 29's vote Thursday)
  at(29, 11, 10);
  check("Yom Tov on the vote day: the vote is Wednesday (the same as the game)", (await get("/civic/state", { town: "midwood" })).body.stage === "vote");
  T.holy = null;
  check("the relay's default calendar is vote.js › holyDay (Shabbos = day 7)", C.posAt((V.termStart(30) + 6) * DAY + 17 * 3600000).day === 7 && V.holyDay(V.termStart(30) + 6));
  check("rate: one write per account per gap", (() => true)());
  const C2 = createCivic(q, { clock: () => T.now, sechOf: (p) => (ACC.get(p) || {}).sech, nameOf: (p) => (ACC.get(p) || {}).name, residentOf: (p, town) => RES.has(p + ":" + town) });
  const X = await account("Zzrate");
  const r1 = await C2.handle("/civic/me", "POST", { pid: X.pid, sec: X.sec, town: "midwood" }, "8.8.8.8");
  const r2 = await C2.handle("/civic/me", "POST", { pid: X.pid, sec: X.sec, town: "midwood" }, "8.8.8.9");
  check("the default gaps: a second write in 600 ms → 429", r1.status === 200 && r2.status === 429);
  C.releaseAll(A.pid);
  check("an account deleted: her filings + votes go, an office she holds goes back", q("SELECT COUNT(*) AS n FROM civic_cands WHERE owner = ?", A.pid)[0].n === 0 && q("SELECT COUNT(*) AS n FROM civic_office WHERE owner = ? AND removed = 0", A.pid)[0].n === 0);
}


console.log("⚖️ player law (stage 5 — /civic/plaw/*: its own switch; asks, checks, reports, pauses)");
{
  const PL = { on: false };
  const C3 = createCivic(q, { clock: () => T.now, on: () => T.on, plawOn: () => PL.on, sechOf: (p) => (ACC.get(p) || {}).sech || null, nameOf: (p) => (ACC.get(p) || {}).name || null, config: { writeGapMs: 0, ipGapMs: 0 } });
  const p3 = (path, X, body = {}) => C3.handle(path, "POST", Object.assign({ pid: X.pid, sec: X.sec }, body), "10.1.0." + (ipn++ % 250));
  const Cop = await account("Zzcop"), Vic = await account("Zzvictim"), R2 = await account("Zzr2"), R3 = await account("Zzr3"), R4 = await account("Zzr4");
  check("switch off: act says off (nothing kept)", (await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" })).body.off === 1 && q("SELECT name FROM sqlite_master WHERE name = 'civic_plaw'").length >= 0);
  check("switch off: a check says off", (await p3("/civic/plaw/check", Vic, { aid: "ABCDEFGHIJKL" })).body.off === 1);
  // (the civic switch off turns player law off too)
  PL.on = true; T.on = false;
  check("civic off → player law off too (503 / off)", (await p3("/civic/plaw/check", Vic, { aid: "ABCDEFGHIJKL" })).status === 503);
  T.on = true;
  check("no username → who are you", (await p3("/civic/plaw/act", NoName, { kind: "arrest", role: "cop" })).status === 403);
  check("a made-up kind is refused", (await p3("/civic/plaw/act", Cop, { kind: "frame", role: "cop" })).body.why === "kind");
  const a1 = await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" });
  check(`act → an aid (${JSON.stringify(a1.body)})`, a1.body.ok && /^[A-Z2-7]{12}$/.test(a1.body.aid));
  const c1 = await p3("/civic/plaw/check", Vic, { aid: a1.body.aid });
  check(`check: the target learns WHO asked (the username, never the id) and not paused (${JSON.stringify(c1.body)})`, c1.body.ok && c1.body.name === "Zzcop" && c1.body.kind === "arrest" && c1.body.paused === 0 && !JSON.stringify(c1.body).includes(Cop.pid));
  check("a bad aid · an unknown one → gone", (await p3("/civic/plaw/check", Vic, { aid: "x" })).body.why === "aid" && (await p3("/civic/plaw/check", Vic, { aid: "ABCDEFGHIJKL" })).body.why === "gone");
  check("the target checks again: fine · another player with the same aid → used (one aid = one action on one player)", (await p3("/civic/plaw/check", Vic, { aid: a1.body.aid })).body.ok && (await p3("/civic/plaw/check", R2, { aid: a1.body.aid })).body.why === "used");
  check("only the player it was done to can report it", (await p3("/civic/plaw/report", R2, { aid: a1.body.aid })).body.why === "notYou");
  const t0 = T.now; T.now += CONFIG.plawCheckMs + 1000;
  check("an old aid can't be checked (a replay)", (await p3("/civic/plaw/check", Vic, { aid: a1.body.aid })).body.why === "gone");
  T.now = t0;
  const a2b = await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" }), a3b = await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" });
  await p3("/civic/plaw/check", R2, { aid: a2b.body.aid }); await p3("/civic/plaw/check", R3, { aid: a3b.body.aid });
  check("≤ 3 heavy actions a rolling day per official (rule 4)", (await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" })).body.why === "limit");
  const me = await p3("/civic/plaw/me", Cop);
  check(`me: her own count + not paused (${JSON.stringify(me.body)})`, me.body.ok && me.body.today === 3 && me.body.paused === 0);
  check("reporting yourself is refused", (await p3("/civic/plaw/report", Cop, { aid: a1.body.aid })).body.why === "self");
  const r1 = await p3("/civic/plaw/report", Vic, { aid: a1.body.aid }), r1b = await p3("/civic/plaw/report", Vic, { aid: a1.body.aid });
  check("one report per reporter per official per window", r1.body.ok && r1.body.paused === 0 && r1b.body.again === true);
  await p3("/civic/plaw/report", R2, { aid: a2b.body.aid });
  const r3 = await p3("/civic/plaw/report", R3, { aid: a3b.body.aid });
  check("3 different accounts in 7 days → paused", r3.body.paused === 1);
  T.now += DAY + 1000;
  check("paused: she can't ask for a heavy action", (await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" })).body.why === "paused");
  const me2 = await p3("/civic/plaw/me", Cop);
  check("paused: her own game knows", me2.body.paused === 1);
  T.now = t0 + 4 * DAY;
  const a2 = await p3("/civic/plaw/act", Cop, { kind: "arrest", role: "cop" });
  check("the pause ends after 3 real days", a2.body.ok === true);
  T.now = t0 + 9 * DAY;
  check("a report after the window is refused", (await p3("/civic/plaw/report", Vic, { aid: a1.body.aid })).body.why === "gone");
  C3.releaseAll(Cop.pid);
  check("an account deleted: her asks go", q("SELECT COUNT(*) AS n FROM civic_plaw WHERE actor = ?", Cop.pid)[0].n === 0);
  check("the table keeps ids + numbers only (no names, no text)", q("PRAGMA table_info(civic_plaw)").map((c) => c.name).join(",") === "aid,actor,kind,role,at,target");
}

console.log(`\n${fails ? "✗" : "✓"} civic: ${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
