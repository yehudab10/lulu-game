// Tests for 📺 players' ads in Times Square-ish (ads.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-ads.mjs        (starts local-relay.js on a private port, twice: switched on, switched off; never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { check as fineName } from "../3d/js/features/accounts/rules.js";
import { createAds } from "./ads.mjs";
import { nodeSql } from "./accounts.mjs";
import { WORLD } from "./world.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), DAY = 86400000;
let fails = 0, BASE = "";
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n, a) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join("");
const post = async (p, body) => { await sleep(45); const r = await fetch(BASE + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) }); return { st: r.status, j: await r.json().catch(() => null) }; };
const get = async (p) => { const r = await fetch(BASE + p); return { st: r.status, j: await r.json().catch(() => null) }; };
async function account(tag) {
  const X = { pid: rnd(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), sec: rnd(32, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_") };
  let name; do { name = ("Zz" + tag + rnd(6, "abcdefghjkmnpqrstvwxyz")).slice(0, 15); } while (fineName(name));
  await post("/acct/hello", X); const r = await post("/acct/name", { ...X, name }); X.ok = !!(r.j && r.j.ok); return X;
}
async function relay(env, fn) {
  const port = 41000 + Math.floor(Math.random() * 20000); BASE = `http://127.0.0.1:${port}`;
  const p = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", ...env }, stdio: ["ignore", "ignore", "ignore"] });
  try { for (let k = 0; k < 60; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); } await fn(); } finally { p.kill(); }
}

console.log("▶ ads in Times Square-ish (local relay)");
check("the switch is there", "ads" in WORLD);
if (!WORLD.ads) await relay({}, async () => {
  const c = await get("/ads/config"), n = await get("/ads/now"), p = await post("/ads/put", {});
  check("OFF: config says so, everything else is refused", c.st === 200 && c.j.off === 1 && n.st === 503 && p.st === 503, JSON.stringify([c, n, p]));
});
await relay({ ADS_ON: "1" }, async () => {
  const c = await get("/ads/config"); check("ON: config", c.st === 200 && c.j.v === 1 && !c.j.off, JSON.stringify(c));
  const H = await account("her"), O = await account("oth"); check("two accounts", H.ok && O.ok);
  const good = { tier: "small", code: "kugel-1-3-0-7-2", k: "a1_x" };
  let r = await post("/ads/put", { ...H, ...good }); const id = r.j && r.j.id; check("a shop's ad goes up", r.j.ok && /^[0-9a-f]{16}$/.test(id), JSON.stringify(r));
  let L = (await get("/ads/now")).j.list; check("everybody gets it, with nothing about who she is", L.length === 1 && L[0].id === id && L[0].code === good.code && Object.keys(L[0]).sort().join() === "at,code,id,tier,until" && !JSON.stringify(L).includes(H.pid), JSON.stringify(L));
  check("it stays a week at most", L[0].until - L[0].at <= 7 * DAY && L[0].until - L[0].at > 6.9 * DAY);
  r = await post("/ads/put", { ...H, ...good }); L = (await get("/ads/now")).j.list; check("the same booking sent twice is one ad", r.j.ok && r.j.id === id && L.length === 1);
  const bad = ["", "BUY MY STUFF", "kugel-1-3-0-7-2 ", "kugel-9-0-0-0-0", "kugel-1-3-0-7-99", "<img src=x>-0-0-0-0-0", "__proto__-0-0-0-0-0", "constructor-0-0-0-0-0", "co-casino", "kugel-1-3-0-7-2-9", "x".repeat(200), null, 7, { a: 1 }, ["kugel-1-3-0-7-2"]], out = [];
  for (const code of bad) { const x = await post("/ads/put", { ...H, tier: "small", code, k: "b1" }); out.push(x.st === 200 && x.j && x.j.ok === false && x.j.why === "ad"); }
  check("anything that isn't a few picks is refused: text, markup, unknown numbers, other types", out.every(Boolean), JSON.stringify(out));
  const t2 = []; for (const tier of ["huge", "constructor", "__proto__", 3, null]) t2.push((await post("/ads/put", { ...H, tier, code: good.code, k: "b2" })).j.why); check("…and a screen that doesn't exist", t2.every((x) => x === "ad"), JSON.stringify(t2));
  const k2 = []; for (const k of ["", "a b", "A'; DROP TABLE ads;--", "x".repeat(40), null]) k2.push((await post("/ads/put", { ...H, ...good, k })).j.why); check("…and a booking id of another shape", k2.every((x) => x === "ad"), JSON.stringify(k2));
  r = await post("/ads/put", { pid: H.pid, sec: O.sec, ...good, k: "c1" }); check("not in somebody else's name", r.st === 403, JSON.stringify(r));
  r = await post("/ads/put", "not json"); check("a broken body is nobody", r.st === 403, JSON.stringify(r));
  r = await post("/ads/down", { ...O, id }); check("nobody takes down another's ad", r.j.ok === false && (await get("/ads/now")).j.list.length === 1);
  r = await post("/ads/put", { ...H, tier: "big", code: "co-nebech", k: "c2", until: Date.now() + 1e15 }); L = (await get("/ads/now")).j.list; check("a company she runs: its own picture; a week, whatever the phone says", r.j.ok && L.length === 2 && L.every((x) => x.until - x.at <= 7 * DAY));
  await post("/ads/put", { ...H, ...good, k: "c3" }); await post("/ads/put", { ...H, ...good, k: "c4" }); r = await post("/ads/put", { ...H, ...good, k: "c5" }); check("four at once from one account", r.j.why === "cap", JSON.stringify(r));
  r = await post("/ads/put", { ...O, ...good, k: "a1_x" }); check("…somebody else's place is free (and the same `k` is another booking)", r.j.ok && r.j.id !== id);
  r = await post("/ads/down", { ...H, id }); L = (await get("/ads/now")).j.list; check("hers comes down when she says so", r.j.ok && !L.some((x) => x.id === id));
  await post("/plaques/_clock", { offset: 8 * DAY }); L = (await get("/ads/now")).j.list; check("after the week nothing is left up", L.length === 0, JSON.stringify(L)); r = await post("/ads/put", { ...H, ...good, k: "d1" }); check("…and the next week is open", r.j.ok);
});
{ // the registry by itself: rates, the world's limit, a deleted account
  const { createHash } = await import("node:crypto"), sech = createHash("sha256").update("s".repeat(32)).digest("hex"); let T = 1e12;
  const A = createAds(await nodeSql(":memory:"), { clock: () => T, sechOf: () => sech, nameOf: () => "x", config: { max: 3 } }), P = (i) => ({ pid: "A".repeat(15) + "BCDEFG"[i], sec: "s".repeat(32) }), put = (i, k, ip = "i" + i) => A.handle("/ads/put", "POST", { ...P(i), tier: "small", code: "cake-0-0-0-0-0", k }, ip);
  const a = await put(0, "a"), b = await put(0, "b"); check("a second write in the same second waits", a.body.ok && b.status === 429); T += 5000; await put(1, "a"); T += 5000; await put(2, "a"); T += 5000; const d = await put(3, "a"); check("the wall is full: said, not broken", d.body.why === "full", JSON.stringify(d));
  A.releaseAll(P(0).pid); const n = await A.handle("/ads/now", "GET", {}, "z"); check("a deleted account's ads come down with it", n.body.list.length === 2);
}
console.log(fails ? `ads: ${fails} FAILED` : "ads: all passed"); process.exit(fails ? 1 : 0);
