// Tests for 🐓 farm pens (farmpens.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-farmpens.mjs        (starts local-relay.js on a private port; never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { goodPen, CONFIG } from "./farmpens.mjs";

const PORT = 41000 + (process.pid % 20000);
const BASE = `http://127.0.0.1:${PORT}`;
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const pid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const sec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
async function post(p, body) { await sleep(60); const r = await fetch(BASE + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { st: r.status, j: await r.json().catch(() => null) }; }
async function get(p) { const r = await fetch(BASE + p); return { st: r.status, j: await r.json().catch(() => null) }; }
const DAY = 86400000;
const clock = (days) => post("/acct/_clock", { offset: days * DAY });
// (a counter + 3 digits: a random LETTER tail now and then spells something the username filter refuses, and 7 digits
//  in a row read as a phone number to it)
let made = 0;
const uniq = (b) => `${b}_${++made}${Math.floor(100 + Math.random() * 900)}`.slice(0, 15);
async function account(tag, named = true) {
  const X = { pid: pid(), sec: sec() };
  await post("/acct/hello", X);
  if (named) { X.name = uniq("Qf" + tag); const r = await post("/acct/name", { ...X, name: X.name }); X.ok = !!(r.j && r.j.ok); }
  return X;
}
const me = (X) => ({ pid: X.pid, sec: X.sec });
const pens = async (X) => (await post("/farm/pens", X ? me(X) : {})).j.pens;
const today = Math.floor(Date.now() / DAY);

// the pure check first
console.log("▶ the pen code");
check("one chick", goodPen(`c3.${today}`));
check("four animals, one goat", goodPen(`c0.${today},c1.${today - 3},k2.${today - 40},c9.${today}`));
check("tomorrow's day (her clock is ahead of UTC)", goodPen(`c0.${today + 1}`));
check("the day after tomorrow: no", !goodPen(`c0.${today + 2}`));
check("two goats: no", !goodPen(`k0.${today},k1.${today}`));
check("five animals: no", !goodPen(Array(5).fill(`c0.${today}`).join(",")));
check("words, markup, spaces, an unknown kind, a name index past 9: no", !goodPen("hello") && !goodPen(`c0.${today}<b>`) && !goodPen(`c0.${today}, c1.${today}`) && !goodPen(`x0.${today}`) && !goodPen(`c10.${today}`));
check("not a string / empty: no", !goodPen(null) && !goodPen(12) && !goodPen("") && !goodPen({}));

const relay = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(PORT), ACCT_FAST: "1", FARMPENS_CFG: JSON.stringify({ k: 3 }) }, stdio: ["ignore", "pipe", "pipe"] });
try {
  for (let k = 0; k < 40; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  console.log("▶ farm pens (local relay)");
  const cfg = await get("/farm/config");
  check("GET /farm/config: the knobs", cfg.st === 200 && cfg.j.cfg.k === 3 && cfg.j.cfg.days === CONFIG.days, JSON.stringify(cfg.j));
  const H = await account("her"), V = await account("vis"), N = await account("non", false);
  check("two accounts with usernames", H.ok && V.ok);
  check("an empty farm: no pens", JSON.stringify(await pens(V)) === "[]" && JSON.stringify(await pens(null)) === "[]");

  const W1 = `c3.${today}`, W2 = `c3.${today},k1.${today}`;
  let r = await post("/farm/pen", { ...me(N), w: W1 });
  check("no username → no pen (why: no)", r.st === 200 && r.j.ok === false && r.j.why === "no", JSON.stringify(r.j));
  r = await post("/farm/pen", { pid: H.pid, sec: sec(), w: W1 });
  check("a wrong secret is nobody", r.j.ok === false && r.j.why === "no");
  r = await post("/farm/pen", { ...me(H), w: "Shithead" });
  check("words are not a pen (why: bad)", r.j.ok === false && r.j.why === "bad", JSON.stringify(r.j));
  r = await post("/farm/pen", { ...me(H), w: `c3.${today + 9}` });
  check("a chick from next week: bad", r.j.ok === false && r.j.why === "bad");
  r = await post("/farm/pen", { ...me(H) });
  check("no pen code at all: bad", r.j.ok === false && r.j.why === "bad");
  check("nothing accepted yet: nobody sees a pen", (await pens(V)).length === 0);

  r = await post("/farm/pen", { ...me(H), w: W1 });
  check("her pen: yes", r.j.ok === true, JSON.stringify(r.j));
  let p = await pens(V);
  check("a visitor sees it under HER username from the accounts", p.length === 1 && p[0].u === H.name && p[0].w === W1 && p[0].at > 0, JSON.stringify(p));
  check("… so does someone with no account", (await pens(null)).length === 1 && (await pens(N)).length === 1);
  check("… she never gets her own back", (await pens(H)).length === 0);
  r = await post("/farm/pen", { ...me(H), w: W1 });
  check("the same pen again: yes again (the daily 'tended' touch)", r.j.ok === true);
  r = await post("/farm/pen", { ...me(H), w: W2 });
  check("a different pen within two minutes: wait", r.j.ok === false && r.j.why === "wait", JSON.stringify(r.j));
  check("… the old one still shows", (await pens(V))[0].w === W1);
  await clock(0.01);                                          // (~14 minutes)
  r = await post("/farm/pen", { ...me(H), w: W2 });
  check("later the pen can change (she bought a goat kid)", r.j.ok === true && (await pens(V))[0].w === W2, JSON.stringify(r.j));

  // friends first, then the most recently tended; the cap; blocks
  const F = await account("fri"), A = await account("aaa"), B = await account("bbb"), C = await account("ccc");
  await post("/farm/pen", { ...me(F), w: `c1.${today}` });    // the friend tends FIRST (the oldest row of these)
  await clock(0.02); await post("/farm/pen", { ...me(A), w: `c2.${today}` });
  await clock(0.03); await post("/farm/pen", { ...me(B), w: `c4.${today}` });
  await clock(0.04); await post("/farm/pen", { ...me(C), w: `k5.${today}` });
  p = await pens(V);
  check("the cap (3 here): the most recently tended", p.length === 3 && p.map((x) => x.u).join() === [C.name, B.name, A.name].join(), JSON.stringify(p));
  await post("/acct/ask", { ...me(V), f: F.pid });
  r = await post("/acct/answer", { ...me(F), f: V.pid, yes: true });
  p = await pens(V);
  check("her friend's pen comes first, though it was tended longest ago", r.j.ok === true && p.length === 3 && p[0].u === F.name && p[1].u === C.name && p[2].u === B.name, JSON.stringify(p));
  check("… a stranger still gets the plain order", (await pens(N)).map((x) => x.u).join() === [C.name, B.name, A.name].join());
  await post("/acct/block", { ...me(V), f: C.pid });
  p = await pens(V);
  check("someone she blocked: that pen is not shown to her", !p.some((x) => x.u === C.name) && p.length === 3, JSON.stringify(p));
  p = await pens(C);
  check("… nor hers to them", Array.isArray(p) && !p.some((x) => x.u === V.name));
  await post("/acct/unblock", { ...me(V), f: C.pid });

  // taking a pen down, the account deleted
  r = await post("/farm/pen", { ...me(A), w: "" });
  check("she takes her pen down", r.j.ok === true && !(await pens(N)).some((x) => x.u === A.name));
  r = await post("/acct/delete", { ...me(B) });
  check("account deleted → the pen with it", r.st === 200 && !(await pens(N)).some((x) => x.u === B.name), JSON.stringify(r.j));

  // a month untended
  await clock(CONFIG.days + 1);
  check("a pen nobody tended for a month is gone", (await pens(N)).length === 0);
  await post("/acct/hello", me(H));
  r = await post("/farm/pen", { ...me(H), w: W2 });
  check("… she comes back and it is there again", r.j.ok === true && (await pens(N)).length === 1);
  await clock(0);
} catch (e) {
  console.error(e); fails++;
} finally {
  relay.kill();
}

// the kill switch
const relay2 = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(PORT + 1), ACCT_FAST: "1", FARMPENS_OFF: "1" }, stdio: ["ignore", "pipe", "pipe"] });
try {
  const B2 = `http://127.0.0.1:${PORT + 1}`;
  for (let k = 0; k < 40; k++) { try { if ((await fetch(B2 + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  const j = async (p, body) => (await (await fetch(B2 + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {})).json());
  console.log("▶ the kill switch");
  const c = await j("/farm/config"), w = await j("/farm/pen", { pid: pid(), sec: sec(), w: `c0.${today}` }), l = await j("/farm/pens", {});
  check("off: config says off, a pen is refused (why: off), the list is empty", c.off === 1 && w.ok === false && w.why === "off" && JSON.stringify(l.pens) === "[]", JSON.stringify([c, w, l]));
} catch (e) {
  console.error(e); fails++;
} finally {
  relay2.kill();
}
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
