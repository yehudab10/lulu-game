// Tests for 🎙️ voice chat's helper-server credentials (voice.mjs): the registry by itself (limits, ceilings, the clean-up of what Cloudflare says) and the
// message over real sockets on the LOCAL relay.   node server/test-voice.mjs     (never asks Cloudflare, never touches production, has no key)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { check as fineName } from "../3d/js/features/accounts/rules.js";
import { createVoice, cleanIce, cleanUsage, ask, othersIn, CONFIG, GRAPH } from "./voice.mjs";
import { nodeSql } from "./accounts.mjs";
import { WORLD } from "./world.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n, a) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join("");
const ICE = [{ urls: ["stun:stun.cloudflare.com:3478"] }, { urls: ["turn:turn.cloudflare.com:3478?transport=udp", "turn:turn.cloudflare.com:3478?transport=tcp", "turns:turn.cloudflare.com:5349?transport=tcp",
  "turn:turn.cloudflare.com:80?transport=tcp", "turns:turn.cloudflare.com:443?transport=tcp"], username: "u1", credential: "c1" }];

console.log("▶ voice chat: credentials for the helper server");
check("the switch is there and ships off", WORLD.voiceTurn === 0);
check("never within reach of the free allowance", CONFIG.monthGb <= 250 && CONFIG.ttlS <= 1800 && CONFIG.gbPerFriend >= 0.05 && CONFIG.readOkMs <= 3 * 3600e3 && CONFIG.readMs >= 1800e3);

{ // the registry by itself
  const SEC = "s".repeat(32), sech = createHash("sha256").update(SEC).digest("hex"), P = (i) => "A".repeat(15) + "BCDEFGHIJKLMNOPQRSTUVWXYZ"[i];
  let T = Date.UTC(2027, 0, 10, 12), calls = [], answer = () => new Response(JSON.stringify({ iceServers: ICE }), { status: 201 }), on = true, K = { id: "key-id-123", token: "t".repeat(40), stats: "a".repeat(40), account: "0123456789abcdef".repeat(2) }, asks = [], revoked = [], mGb = 0, dGb = 0, stats = null, revoke = () => new Response(null, { status: 204 });
  const real = (m, d) => new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [{ sum: { egressBytes: m * 1e9 } }], day: d ? [{ sum: { egressBytes: d * 1e9 } }] : [] }] } }, errors: null }));
  const make = async (config = {}) => { const q = await nodeSql(":memory:"); return Object.assign(createVoice(q, { clock: () => T, sechOf: (p) => (p === P(9) ? null : sech), nameOf: (p) => (p === P(8) ? "" : "x"), on: () => on, keys: () => K, config,
    fetch: async (u, o) => { if (u === GRAPH) { asks.push(o); return stats ? stats() : real(mGb, dGb); } if (/\/revoke$/.test(u)) { revoked.push(decodeURIComponent(u.split("/").at(-2))); return revoke(); } calls.push({ u, o }); return answer(); } }), { q }); };
  let V = await make();
  const get = (i, others = 1, sec = SEC) => V.credential({ pid: P(i), sec, others });
  let r = await get(0);
  check("a player in a group gets one", r.ok === 1 && r.t === "vt" && r.ttl === 1800 && r.ice.length === 1 && r.ice[0].username === "u1", JSON.stringify(r));
  check("three ways through at most, the quick one first", r.ice[0].urls.length === 3 && /3478\?transport=udp/.test(r.ice[0].urls[0]) && r.ice[0].urls.some((u) => /^turns:.*:443/.test(u)));
  check("it asked for half an hour, with the key in the header only", calls.length === 1 && JSON.parse(calls[0].o.body).ttl === 1800 && !calls[0].u.includes(K.token) && !JSON.stringify(r).includes(K.token) && !JSON.stringify(r).includes(K.id));
  check("counted in full: one friend = 0.05 GB", V.usage().gb === 0.05 && V.usage().n === 1, JSON.stringify(V.usage()));
  T += 1000; r = await get(0);
  check("asking again gives the same one, uncounted", r.ok === 1 && r.ttl === 1799 && calls.length === 1 && V.usage().gb === 0.05);
  T += 1000; r = await get(0, 5); check("a bigger group right after: wait", r.why === "wait");
  T += 20000; r = await get(0, 5); check("…then a new one, counted for five", r.ok === 1 && calls.length === 2 && V.usage().gb === 0.3, JSON.stringify(V.usage()));
  check("the wrong secret, no account, no username, a broken body: nothing", (await get(1, 1, "x".repeat(32))).why === "who" && (await get(9)).why === "who" && (await get(8)).why === "who" && (await V.credential(null)).why === "who" && (await V.credential({ pid: 5, sec: {}, others: 1 })).why === "who");
  check("alone: nothing", (await get(1, 0)).why === "alone" && (await get(1, NaN)).why === "alone" && calls.length === 2);
  for (let k = 0; k < 20; k++) { T += 1801e3; r = await get(2); if (!r.ok) break; }
  check("one player: twelve a day", r.why === "day" && V.usage().n === 14, JSON.stringify([r, V.usage()]));
  T += 86400e3; asks.length = 0; r = await get(2); check("…and again the next day; yesterday's marks are gone", r.ok === 1 && V.q("SELECT COUNT(*) AS n FROM voice_who")[0].n === 1);
  check("what is kept names nobody", !JSON.stringify([V.q("SELECT * FROM voice_who"), V.q("SELECT * FROM voice_days")]).includes(P(2)));
  on = false; r = await get(3); check("switched off: off", r.why === "off" && V.usage().on === 0); on = true;
  const k0 = K; let offs = 0; for (const x of ["id", "token", "stats", "account"]) { K = { ...k0, [x]: undefined }; T += 20000; if ((await get(3)).why === "off" && V.usage().on === 0) offs++; } check("any one of the four secrets missing: off", offs === 4); K = k0;
  // the ceilings
  V = await make({ dayGb: 1, monthGb: 1.5, gbPerFriend: 0.1 }); let n = 0; for (let i = 0; i < 20; i++) if ((await get(i % 8 + 10, 2)).ok) n++;
  check("the day's ceiling", V.usage().dayGb <= 1 && V.usage().dayGb > 0.7, JSON.stringify(V.usage())); T += 86400e3;
  for (let i = 0; i < 20; i++) { T += 20000; r = await get(i % 12 + 10, 2); }
  check("the month's ceiling, for everybody", r.why === "full" && V.usage().gb <= 1.5 && V.usage().gb > 1.2, JSON.stringify([r, V.usage()]));
  T = Date.UTC(2027, 1, 1, 0, 5); r = await get(10, 2); check("a new month starts again", r.ok === 1 && V.usage().gb === 0.2);
  V = await make({ dayGb: 0.05 }); const both = await Promise.all([get(11), get(12)]); check("two at the same moment can't both take the last one", both.filter((x) => x.ok).length === 1, JSON.stringify(both));
  // Cloudflare says no / nonsense / nothing
  V = await make(); answer = () => new Response("no", { status: 403 }); r = await get(13); check("Cloudflare refuses: nothing, and not counted", r.why === "down" && V.usage().gb === 0);
  answer = () => { throw new Error("timeout"); }; r = await get(14); check("no answer: nothing, and it stays counted", r.why === "down" && V.usage().gb === 0.05);
  answer = () => new Response("<html>", { status: 201 }); r = await get(15); check("nonsense: nothing", r.why === "down");
  V = await make({ ttlS: 999999 }); calls = []; answer = () => new Response(JSON.stringify({ iceServers: ICE }), { status: 201 }); await get(16); check("half an hour is the most, whatever the numbers say", JSON.parse(calls[0].o.body).ttl === 1800);

  // ── the real number ──
  const users = (() => { let i = 0; return () => new Response(JSON.stringify({ iceServers: [{ urls: ICE[1].urls, username: "user.+/" + (++i), credential: "c" }] }), { status: 201 }); })();
  const setUp = async () => { answer = users; stats = null; mGb = 1; dGb = 0.1; asks.length = calls.length = revoked.length = 0; T += 40 * 86400e3; T = Date.UTC(new Date(T).getUTCFullYear(), new Date(T).getUTCMonth(), 10, 6); V = await make(); };
  await setUp(); r = await Promise.all([get(10), get(11)]); const a = asks[0], q = JSON.parse(a.body);
  check("the real number is asked for first, once for two at the same moment", r.every((x) => x.ok) && asks.length === 1, JSON.stringify([r, asks.length]));
  check("…this month and today, this account, the token in the header only", q.variables.a === K.account && /-01$/.test(q.variables.from) && q.variables.day === new Date(T).toISOString().slice(0, 10) && /callsTurnUsageAdaptiveGroups/.test(q.query) && a.headers.Authorization === "Bearer " + K.stats && !a.body.includes(K.stats));
  let u = V.usage(); check("/voice/usage: both numbers and the age", u.real.gb === 1 && u.real.dayGb === 0.1 && u.real.ageMin === 0 && u.real.fresh === 1 && u.gb === 0.1, JSON.stringify(u)); check("…and nothing about anybody", !/user|AAAA|token/.test(JSON.stringify(u)));
  T += 29 * 60e3; await get(12); check("not asked again within half an hour", asks.length === 1); T += 2 * 60e3; await get(13); check("…after it, yes", asks.length === 2);
  T += 10 * 3600e3; check("nobody asks for a credential: Cloudflare isn't asked either", asks.length === 2 && V.usage().real.fresh === 0);
  // no reading = no credentials
  const bad = { refused: () => new Response("no", { status: 403 }), "no answer": () => { throw new Error("timeout"); }, "not JSON": () => new Response("<html>"), "an error in it": () => new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [], day: [] }] } }, errors: [{ message: "x" }] })),
    "no account": () => new Response(JSON.stringify({ data: { viewer: { accounts: [] } } })), "another shape": () => new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [{ sum: { egressBytes: "12" } }], day: [] }] } } })), "a negative number": () => real(-5, 0), "a list missing": () => new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [] }] } } })) };
  for (const [what, f] of Object.entries(bad)) { await setUp(); stats = f; r = await get(10); const n1 = calls.length; T += 60e3; const r2 = await get(11); check(`analytics: ${what} = no credentials, and not asked again at once`, r.why === "blind" && r2.why === "blind" && n1 === 0 && calls.length === 0 && asks.length === 1, JSON.stringify([r, r2, asks.length])); }
  await setUp(); await get(10); stats = bad.refused; T += 2.9 * 3600e3; r = await get(11); check("a reading is believed for three hours", r.ok === 1); T += 0.2 * 3600e3; r = await get(12); check("…not longer", r.why === "blind" && V.usage().real.fresh === 0, JSON.stringify(r));
  stats = null; T += 31 * 60e3; r = await get(12); check("…and a new one opens it again", r.ok === 1);
  // over the line
  for (const [what, m, d] of [["month", 200, 1], ["day", 30, 20]]) {
    await setUp(); for (const i of [10, 11, 12]) await get(i); mGb = m; dGb = d; T += 31 * 60e3; for (const i of [13, 14]) await get(i);
    check(`over the ${what}'s real line: nothing for anybody, and what had run out isn't revoked`, revoked.length === 0 && calls.length === 3 && (await get(15)).why === "full");
    await setUp(); T += 60e3; await get(10); T += 20 * 60e3; for (const i of [11, 12]) await get(i); mGb = m; dGb = d; T += 11 * 60e3; const f = await Promise.all([get(13), get(14)]); T += 60e3; await get(16); r = await get(11);
    check(`…the ${what}: each one still alive is revoked, once (${revoked.length})`, revoked.length === 2 && new Set(revoked).size === 2 && revoked.every((x) => /^user\.\+\/\d+$/.test(x)) && f.every((x) => x.why === "full") && V.q("SELECT COUNT(*) AS n FROM voice_live")[0].n === 0, JSON.stringify([revoked, f]));
    check("…and she who had one doesn't get it again out of memory", r.why === "full");
  }
  await setUp(); await get(10); T += 25 * 60e3; await get(11); revoke = () => new Response("no", { status: 500 }); mGb = 500; T += 6 * 60e3; await get(12); revoke = () => new Response(null, { status: 204 }); const r1 = revoked.length; await get(13); await get(14); check("a revoke that failed is tried again, then never more", r1 === 1 && revoked.length === 2, JSON.stringify(revoked));
  await setUp(); await get(10); T += 31 * 60e3; await get(11); check("a user name is kept only while its credential lives", V.q("SELECT COUNT(*) AS n FROM voice_live")[0].n === 1);
  mGb = 0; dGb = 0; stats = () => new Response(JSON.stringify({ data: { viewer: { accounts: [{ month: [], day: [] }] } } })); T += 31 * 60e3; r = await get(12); check("nothing used yet (empty lists) is a reading: 0", r.ok === 1 && V.usage().real.gb === 0);
}
check("only the shape we know is a number", cleanUsage(null) === null && cleanUsage({}) === null && cleanUsage({ data: { viewer: { accounts: [{ month: [{}], day: [] }] } } }) === null);
check("only Cloudflare's own addresses pass", cleanIce({ iceServers: [{ urls: ["turn:evil.example:3478", "turn:cloudflare.com.evil.io:80", "javascript:1"], username: "a", credential: "b" }] }) === null && cleanIce({ iceServers: "x" }) === null && cleanIce(null) === null
  && cleanIce({ iceServers: [{ urls: "turn:turn.cloudflare.com:3478?transport=udp", username: "a", credential: "b" }] })[0].urls.length === 1);
check("only a party's room", ask({ pid: "x" }, { room: "ABCD", others: 3, slot: {}, on: true }, 1e6) === null && ask({}, { room: "W12", others: 3, slot: {}, on: true }, 1e6) === null && ask({}, { room: "LP3ABCD", others: 1, slot: {}, on: false }, 1e6).reply.why === "off");
check("her own old connection isn't company", othersIn(["Lulu|aaa", "Lulu|aaa"], "Lulu|aaa") === 0 && othersIn(["Lulu|aaa", "Chaim|bbb", "Chaim|bbb"], "Lulu|aaa") === 1);
const W = readFileSync(path.join(here, "mp-worker.js"), "utf8");
check("the worker never lets the outside ask the Board directly", !/parts\[0\] === "voice"/.test(W) && /url\.pathname === "\/voice\/usage"/.test(W));

// ── over real sockets ──
async function relay(env, fn) {
  const port = 41000 + Math.floor(Math.random() * 20000), BASE = `http://127.0.0.1:${port}`;
  const p = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", ...env }, stdio: ["ignore", "ignore", "ignore"] });
  try { for (let k = 0; k < 60; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); } await fn(BASE, port); } finally { p.kill(); }
}
async function account(BASE) {
  const post = async (p, b) => { await sleep(45); return (await fetch(BASE + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })).json().catch(() => null); };
  const X = { pid: rnd(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), sec: rnd(32, "abcdefghijklmnopqrstuvwxyz0123456789") };
  let name; do { name = "Zzv" + rnd(6, "abcdefghjkmnpqrstvwxyz"); } while (fineName(name));
  await post("/acct/hello", X); const r = await post("/acct/name", { ...X, name }); X.ok = !!(r && r.ok); return X;
}
function join(port, room, name) {
  return new Promise((res) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/room/${room}`), got = [];
    ws.onmessage = (e) => { const m = JSON.parse(e.data); got.push(m); if (m.t === "h") res(c); };
    ws.onopen = () => ws.send(JSON.stringify({ t: "j", v: 1, room, name, sk: "pink" }));
    const c = { ws, got, send: (o) => ws.send(JSON.stringify(o)), vt: async (o, ms = 1500) => { const n = got.length; ws.send(JSON.stringify({ t: "vt", ...o })); for (let k = 0; k < ms / 50; k++) { await sleep(50); const m = got.slice(n).find((x) => x.t === "vt"); if (m) return m; } return null; } };
  });
}
await relay({}, async (BASE, port) => {
  const X = await account(BASE), a = await join(port, "LP3ABCD", "Lulu|aaaaaaaa"), b = await join(port, "LP3ABCD", "Chaim|bbbbbbbb");
  check("as shipped: off", (await a.vt(X)).why === "off" && (await (await fetch(BASE + "/voice/usage")).json()).on === 0 && (await (await fetch(BASE + "/world/config")).json()).world.voiceTurn === 0);
  a.ws.close(); b.ws.close();
});
await relay({ VOICE_TURN: "1" }, async (BASE, port) => {
  const X = await account(BASE), a = await join(port, "LP3ABCD", "Lulu|aaaaaaaa"); check("an account", X.ok);
  check("alone in the room: no", (await a.vt(X)).why === "alone");
  const b = await join(port, "LP3ABCD", "Chaim|bbbbbbbb"); await sleep(2050);
  let m = await a.vt(X); check("with a friend: yes", m && m.ok === 1 && m.ice[0].username === "local", JSON.stringify(m));
  check("the friend sees nothing of it", !b.got.some((x) => x.t === "vt"));
  check("asked again at once: no answer (dropped)", await a.vt(X, 600) === null);
  await sleep(1500); check("not signed in: no", (await b.vt({})).why === "who");
  const s1 = await join(port, "ABCD", "x|cccccccc"), s2 = await join(port, "ABCD", "y|dddddddd"); check("strangers on the shared road: never", await s1.vt(X, 600) === null);
  const u = await (await fetch(BASE + "/voice/usage")).json(); check("the numbers can be read", u.on === 1 && u.gb === 0.05 && u.n === 1 && u.real.fresh === 1, JSON.stringify(u));
  check("nobody asks from outside", (await fetch(BASE + "/voice/_turn", { method: "POST", body: JSON.stringify({ ...X, others: 1 }) })).status !== 200);
  for (const c of [a, b, s1, s2]) c.ws.close();
});
await relay({ VOICE_TURN: "1", VOICE_ICE: "down" }, async (BASE, port) => {
  const X = await account(BASE), a = await join(port, "LP3ABCD", "Lulu|aaaaaaaa"), b = await join(port, "LP3ABCD", "Chaim|bbbbbbbb");
  check("the helper server is down: a calm no", (await a.vt(X)).why === "down"); a.ws.close(); b.ws.close();
});
await relay({ VOICE_TURN: "1", VOICE_REAL_GB: "250" }, async (BASE, port) => {
  const X = await account(BASE), a = await join(port, "LP3ABCD", "Lulu|aaaaaaaa"), b = await join(port, "LP3ABCD", "Chaim|bbbbbbbb");
  check("over sockets: the real number is over the line, nobody gets one", (await a.vt(X)).why === "full"); a.ws.close(); b.ws.close();
});
console.log(fails ? `voice: ${fails} FAILED` : "voice: all passed"); process.exit(fails ? 1 : 0);
