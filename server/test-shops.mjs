// Tests for 🏪 player-owned shops (shops.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-shops.mjs                   (starts local-relay.js on a private port with small caps; never touches production)
//   node server/test-shops.mjs --url https://…   (a deployed relay: the read-only config + list, then a throw-away zz_test
//                                                account claims a shop at a lot no town has, stocks it, releases it — and
//                                                is deleted; nothing is kept)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { check as fineName } from "../3d/js/features/accounts/rules.js";

const ARG = process.argv.indexOf("--url");
const REMOTE = ARG > 0 ? process.argv[ARG + 1].replace(/\/$/, "").replace(/^ws/, "http") : "";
const PORT = 36000 + (process.pid % 20000);
const BASE = REMOTE || `http://127.0.0.1:${PORT}`;
const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const pid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const sec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
const last = new Map();
async function post(p, body) {
  const k = body && body.pid;                          // (the per-account write gaps: accounts 400 ms, shops 600 ms; + the per-IP gap)
  if (k) { const w = 700 - (Date.now() - (last.get(k) || 0)); if (w > 0) await sleep(w); }
  const w2 = 260 - (Date.now() - (last.get("ip") || 0)); if (w2 > 0) await sleep(w2); last.set("ip", Date.now());
  if (k) last.set(k, Date.now());
  const r = await fetch(BASE + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { st: r.status, j: await r.json().catch(() => null) };
}
async function get(p) { const r = await fetch(BASE + p); return { st: r.status, j: await r.json().catch(() => null) }; }
// (a random tail now and then spells something the username filter refuses — "staff", a rude word — and the test then
//  failed for no reason: draw again until the game's own filter says the name is fine)
const uniq = (b) => { for (;;) { const n = (b + Array.from({ length: 6 }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("")).slice(0, 15); if (!fineName(n)) return n; } };
async function account(tag) {
  const A = { pid: pid(), sec: sec() };
  await post("/acct/hello", A);
  const r = await post("/acct/name", { ...A, name: uniq("zz_test_" + tag) });
  A.ok = !!(r.j && r.j.ok); A.name = r.j && r.j.name;
  return A;
}
const SMALL = { ownerDayProfit: 10, buyerPerOwner: 50, buysPerShop: 3 };
const start = (env) => spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
async function up(base) { for (let k = 0; k < 60; k++) { try { if ((await fetch(base + "/health")).ok) return true; } catch (e) { /* not yet */ } await sleep(150); } return false; }

let relay = null, relay2 = null;
if (!REMOTE) relay = start({ PORT: String(PORT), SHOPS_CFG: JSON.stringify(SMALL) });
const made = [];
try {
  await up(BASE);
  console.log(`▶ shops: player-owned shops (${REMOTE ? "REMOTE " + BASE : "local relay"})`);
  const c0 = await get("/shops/config");
  check("GET /shops/config: the caps + licences (v2 — shops2: Midwood 3, Lakewood 5, 36 spots × 6)", c0.st === 200 && c0.j.cfg && c0.j.v === 2 && c0.j.cfg.cap.midwood === 3 && c0.j.cfg.cap.lakewood === 5 && c0.j.cfg.licences.lakewood.kugel === 6 && c0.j.cfg.slots === 36 && c0.j.cfg.perSlot === 6, JSON.stringify(c0.j));
  const w0 = await get("/world/config");
  check("GET /world/config: the shops kill switch is on", w0.st === 200 && JSON.stringify(w0.j).includes('"shops":1'), JSON.stringify(w0.j).slice(0, 200));
  const l0 = await get("/shops/list?town=lakewood");
  check("GET /shops/list?town=lakewood", l0.st === 200 && Array.isArray(l0.j.list), l0.st);
  check("…a town that doesn't exist → 400", (await get("/shops/list?town=narnia")).st === 400);
  const A = await account("A"); made.push(A);
  check("a throw-away account with a name", A.ok);
  const N = { pid: pid(), sec: sec() }; await post("/acct/hello", N); made.push(N);
  let r = await post("/shops/claim", { ...N, id: "lakewood:9990:9990", kind: "kugel" });
  check("no username → refused", r.st === 403, r.st);
  r = await post("/shops/claim", { pid: A.pid, sec: sec(), id: "lakewood:9990:9990", kind: "kugel" });
  check("A's id with the wrong secret → refused", r.st === 403, r.st);
  r = await post("/shops/claim", { ...A, id: "lakewood:<script>", kind: "kugel" });
  check("a shop id that isn't a lot → 400", r.st === 400, r.st);

  if (REMOTE) {
    // production: one throw-away shop at a lot no town has, stocked, then given back
    const id = "lakewood:9990:9990";
    r = await post("/shops/claim", { ...A, id, kind: "kugel" });
    check("claim a throw-away shop", r.j && r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/stock", { ...A, id, shelf: [{ s: 0, g: "kugel", n: 4, p: 18, st: 2 }] });
    check("stock it (inside the band)", r.j && r.j.ok === true, JSON.stringify(r.j));
    const v = await get(`/shops/view?id=${id}`);
    check("GET /shops/view: her shelf + her username", v.j && v.j.ok && v.j.shelf.length === 1 && v.j.shop.o === A.name, JSON.stringify(v.j));
    r = await post("/shops/release", { ...A, id });
    check("release it", r.j && r.j.ok === true, JSON.stringify(r.j));
    check("…gone", !(await get(`/shops/view?id=${id}`)).j.ok);
  } else {
    const B = await account("B"), C = await account("C"), D = await account("D"); made.push(B, C, D);
    const S1 = "lakewood:57:133", S2 = "lakewood:45:171", S3 = "lakewood:10:20", S4 = "lakewood:11:21";
    r = await post("/shops/claim", { ...A, id: S1, kind: "kugel" });
    check("A claims a kugel shop in Lakewood", r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/claim", { ...B, id: S1, kind: "kugel" });
    check("…B can't: taken (and told whose — A's username)", r.j.ok === false && r.j.why === "taken" && r.j.o === A.name, JSON.stringify(r.j));
    // Midwood: three (shops2 — the edict caps prices now, not shops; edictStruck changes nothing); never more than 8 in all
    for (const [k, kind] of [[1, "handy"], [2, "party"], [3, "carcare"]]) {
      r = await post("/shops/claim", { ...A, id: `midwood:${k}:${k}`, kind });
      check(`A: shop ${k} in Midwood`, r.j.ok === true, JSON.stringify(r.j));
    }
    r = await post("/shops/claim", { ...A, id: "midwood:4:4", kind: "cake", edictStruck: true });
    check("…a 4th in Midwood: no (3 there — and edictStruck no longer adds one)", r.j.ok === false && r.j.why === "edict", JSON.stringify(r.j));
    for (const [id, kind] of [[S2, "cake"], ["lakewood:30:30", "sushi"], ["lakewood:31:31", "party"], ["lakewood:32:32", "handy"]]) {
      r = await post("/shops/claim", { ...A, id, kind });
      check(`A: ${kind} in Lakewood (${id})`, r.j.ok === true, JSON.stringify(r.j));
    }
    r = await post("/shops/claim", { ...A, id: S3, kind: "sushi" });
    check("…a 9th: no — 8 in all", r.j.ok === false && r.j.why === "cap", JSON.stringify(r.j));
    // licences: Lakewood has 6 kugel shops
    for (const [X, id] of [[B, S3], [C, S4], [B, "lakewood:13:23"], [C, "lakewood:14:24"], [D, "lakewood:15:25"]]) {
      r = await post("/shops/claim", { ...X, id, kind: "kugel" });
      if (!r.j.ok) check(`(a kugel licence for ${id})`, false, JSON.stringify(r.j));
    }
    r = await post("/shops/claim", { ...D, id: "lakewood:12:22", kind: "kugel" });
    check("licences: Lakewood's 6 kugel shops are taken → a 7th is refused", r.j.ok === false && r.j.why === "licence", JSON.stringify(r.j));
    r = await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 35, g: "kugel", n: 6, p: 15 }] });
    check("a full spot is 6 now, and spot 35 exists", r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 36, g: "kugel", n: 4, p: 15 }] });
    check("…spot 36 doesn't", r.j.ok === false, JSON.stringify(r.j));
    // stocking: only her kind's goods, prices inside the band
    r = await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 0, g: "kugel", n: 4, p: 30 }] });
    check("a price above the band is refused", r.j.ok === false && r.j.why === "price", JSON.stringify(r.j));
    r = await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 0, g: "pan", n: 2, p: 40 }] });
    check("a good her kind doesn't sell is refused", r.j.ok === false && r.j.why === "bad slot", JSON.stringify(r.j));
    r = await post("/shops/stock", { ...B, id: S1, shelf: [{ s: 0, g: "kugel", n: 4, p: 15 }] });
    check("someone else can't stock her shop", r.j.ok === false, JSON.stringify(r.j));
    // slot 0: potato kugel at 15 (her share 12 = what it cost: no profit); slot 1: lokshen kugel at 25 (share 21, profit 7)
    r = await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 0, g: "kugel", n: 4, p: 15, st: 3 }, { s: 1, g: "kugelSweet", n: 4, p: 25 }] });
    check("A stocks two spots", r.j.ok === true && r.j.n === 2, JSON.stringify(r.j));
    const v = await get(`/shops/view?id=${S1}`);
    check("GET /shops/view: her shelf + her username", v.j.ok && v.j.shelf.length === 2 && v.j.shop.o === A.name && v.j.shop.k === "kugel", JSON.stringify(v.j));
    // buying
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 });
    check("a new account is told the stranger's price first (15 → + 8), nothing sold", r.j.ok === false && r.j.why === "new" && r.j.fee === 8, JSON.stringify(r.j));
    for (const X of [A, B, C, D]) await post("/shops/_made", { pid: X.pid, ago: 4 * 86400000 });
    r = await post("/shops/buy", { ...A, id: S1, slot: 0, p: 15 });
    check("nobody buys from her own shop", r.j.ok === false && r.j.why === "yours", JSON.stringify(r.j));
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 12 });
    check("an old price → told the real one", r.j.ok === false && r.j.why === "price" && r.j.p === 15, JSON.stringify(r.j));
    let n = 0;
    { const k = { ...B, id: S1, slot: 0, p: 15, rid: "test-buy-1" }, one = await post("/shops/buy", k), two = await post("/shops/buy", k), v2 = await get(`/shops/view?id=${S1}`); if (one.j.ok) n++;
      check("a buy asked again with the same number (the answer got lost) → the same answer, one sold", one.j.ok && JSON.stringify(one.j) === JSON.stringify(two.j) && v2.j.shelf.find((x) => x.s === 0).n === 3, JSON.stringify([one.j, two.j, v2.j.shelf])); }
    for (let k = 0; k < 2; k++) { r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 }); if (r.j.ok) n++; }
    check("B buys 3 potato kugels", n === 3 && r.j.g === "kugel" && r.j.st === 3 && r.j.left === 1, JSON.stringify(r.j));
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 });
    check("…a 4th from the same shop today: no (3 a day)", r.j.ok === false && r.j.why === "buys", JSON.stringify(r.j));
    r = await post("/shops/buy", { ...C, id: S1, slot: 1, p: 25 });
    check("C buys a lokshen kugel (A's profit today: 7)", r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/buy", { ...C, id: S1, slot: 1, p: 25 });
    check("…another would take A past her day's profit cap: sold out for today", r.j.ok === false && r.j.why === "soldout", JSON.stringify(r.j));
    check("…that spot says sold out for today (view)", (await get(`/shops/view?id=${S1}`)).j.shelf.find((x) => x.s === 1).so === 1);
    r = await post("/shops/buy", { ...C, id: S1, slot: 0, p: 15 });
    check("C buys a potato kugel (no profit in it: allowed; 40 spent at A)", r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/stock", { ...A, id: S2, shelf: [{ s: 0, g: "cake", n: 4, p: 17 }] });
    r = await post("/shops/buy", { ...C, id: S2, slot: 0, p: 17 });
    check("…at A's other shop: past what one buyer may spend at one owner a day (50)", r.j.ok === false && r.j.why === "spent", JSON.stringify(r.j));
    // the till: 85 % of each price
    r = await post("/shops/hello", A);
    check("A's till: 85 % of what was paid (3 × 12 + 21 + 12 = 69)", r.j.till === 69, JSON.stringify(r.j.till));
    { const k = { ...A, rid: "test-collect-1" }, one = await post("/shops/collect", k), two = await post("/shops/collect", k), other = await post("/shops/collect", { ...A, rid: "test-collect-2" });
      check("collect asked again with the same number (the answer got lost) → the same coins, a new number → 0", one.j.ok && one.j.coins === 69 && two.j.coins === 69 && other.j.coins === 0, JSON.stringify([one.j, two.j, other.j]));
      check("…somebody else's request with that number gets nothing of hers", (await post("/shops/collect", { ...B, rid: "test-collect-1" })).j.coins === 0);
      check("…and the config says a client may ask again", (await get("/shops/config")).j.cfg.rid === 1); r = one; }
    check("collect → 69, and the till is empty", r.j.ok && r.j.coins === 69 && (await post("/shops/hello", A)).j.till === 0, JSON.stringify(r.j));
    // 👍
    r = await post("/shops/thumb", { ...B, id: S1 });
    check("B (bought today) gives a 👍", r.j.ok === true, JSON.stringify(r.j));
    r = await post("/shops/thumb", { ...B, id: S1 });
    check("…once a day", r.j.ok === false && r.j.why === "already", JSON.stringify(r.j));
    r = await post("/shops/thumb", { ...D, id: S1 });
    check("D (bought nothing) can't", r.j.ok === false, JSON.stringify(r.j));
    check("…the list shows 1 👍", (await get("/shops/list?town=lakewood")).j.list.find((x) => x.id === S1).t === 1);
    // names: the accounts filter + 3 reports → reset
    r = await post("/shops/name", { ...A, id: S1, name: "KugelPalace" });
    check("A names her shop", r.j.ok === true && (await get(`/shops/view?id=${S1}`)).j.shop.n === "KugelPalace", JSON.stringify(r.j));
    r = await post("/shops/name", { ...A, id: S1, name: "fuck" });
    check("…a rude name is refused (the username filter)", r.j.ok === false, JSON.stringify(r.j));
    for (const X of [B, C]) await post("/shops/report", { ...X, id: S1 });
    check("2 reports: still named", (await get(`/shops/view?id=${S1}`)).j.shop.n === "KugelPalace");
    r = await post("/shops/report", { ...D, id: S1 });
    check("…a 3rd account reports → the name is reset", r.j.reset === true && (await get(`/shops/view?id=${S1}`)).j.shop.n === "", JSON.stringify(r.j));
    // a new day: the caps start again
    await post("/shops/_clock", { offset: 86400000 });
    await post("/shops/stock", { ...A, id: S1, shelf: [{ s: 0, g: "kugel", n: 4, p: 15 }, { s: 1, g: "kugel", n: 4, p: 15 }] });
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 });
    check("the next day (restocked) B may buy again", r.j.ok === true, JSON.stringify(r.j));
    // stage 3: who minds the shop — 20 minutes later with no word from A and no clerk: closed
    await post("/shops/_clock", { offset: 86400000 + 20 * 60000 });
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 });
    check("nobody minding (A away 20 min, no clerk): no sale", r.j.ok === false && r.j.why === "unminded", JSON.stringify(r.j));
    check("…the list + view say so (op: 0)", (await get(`/shops/view?id=${S1}`)).j.shop.op === 0);
    r = await post("/shops/clerk", { ...A, id: S1, on: true });
    const till0 = (await post("/shops/hello", A)).j.till;
    await post("/shops/_clock", { offset: 86400000 + 40 * 60000 });
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15 });
    check("A hires a clerk: the shop sells while she's away", r.j.ok === true && r.j.clerk === 1, JSON.stringify(r.j));
    check("…the clerk's 10 % comes out of A's share (12 − 1 = 11)", (await post("/shops/hello", A)).j.till === till0 + 11);
    r = await post("/shops/counter", { ...A, id: S1 });
    check("A at the counter (view: at)", r.j.ok && (await get(`/shops/view?id=${S1}`)).j.shop.at === 1, JSON.stringify(r.j));
    const tillAt = (await post("/shops/hello", A)).j.till;
    r = await post("/shops/buy", { ...B, id: S1, slot: 0, p: 15, tip: 5 });
    check("B buys with a 5 tip (she's at the counter): 20 paid, no clerk cut", r.j.ok === true && r.j.p === 20 && r.j.tip === 5 && r.j.clerk === 0, JSON.stringify(r.j));
    check("…A's till: 12 + 5", (await post("/shops/hello", A)).j.till === tillAt + 17);
    r = await post("/shops/buy", { ...C, id: S1, slot: 0, p: 15, tip: 7 });
    check("a tip that isn't 5 or 10 is ignored", r.j.ok === true && r.j.tip === 0 && r.j.p === 15, JSON.stringify(r.j));
    // 🧾 the stranger's price: a brand-new account may buy — at + 50 % that goes to nobody (golden rule 14)
    {
      const E = await account("e");
      const tillE = (await post("/shops/hello", A)).j.till;
      r = await post("/shops/buy", { ...E, id: S1, slot: 1, p: 15 });
      check("a new face without saying yes: told the fee, nothing sold", r.j.ok === false && r.j.why === "new" && r.j.fee === 8 && (await post("/shops/hello", A)).j.till === tillE, JSON.stringify(r.j));
      r = await post("/shops/buy", { ...E, id: S1, slot: 1, p: 15, stranger: true });
      check("…she pays the stranger's price: 15 + 8 = 23", r.j.ok === true && r.j.p === 23 && r.j.fee === 8, JSON.stringify(r.j));
      check("…the owner's till grows by her usual 12 only (the fee goes to nobody)", (await post("/shops/hello", A)).j.till === tillE + 12);
      r = await post("/shops/buy", { ...E, id: S1, slot: 1, p: 15, stranger: true });
      check("…the fee counts into what she may spend at one owner a day (23 + 23 ≤ 50)", r.j.ok === true, JSON.stringify(r.j));
      r = await post("/shops/buy", { ...E, id: S1, slot: 1, p: 15, stranger: true });
      check("…and a third is past it (69 > 50): spent", r.j.ok === false && r.j.why === "spent", JSON.stringify(r.j));
    }
    // ghost shops: B's not seen for 14 days → under renovation; 7 more → gone (a lot FOR LEASE again)
    await post("/shops/_clock", { offset: 16 * 86400000 });
    await post("/shops/hello", A);           // (any call runs the sweep; A is seen)
    let L = (await get("/shops/list?town=lakewood")).j.list;
    check("B unseen 15 days: her shop is under renovation (z)", L.find((x) => x.id === S3) && L.find((x) => x.id === S3).z === 1, JSON.stringify(L.find((x) => x.id === S3)));
    check("…A's (seen) is open", L.find((x) => x.id === S1).z === 0);
    r = await post("/shops/buy", { ...A, id: S3, slot: 0, p: 15 });
    check("…a shop under renovation sells nothing", r.j.ok === false && r.j.why === "closed", JSON.stringify(r.j));
    await post("/shops/_clock", { offset: 24 * 86400000 });
    await post("/shops/hello", A);
    L = (await get("/shops/list?town=lakewood")).j.list;
    check("…7 days later it's gone (back FOR LEASE)", !L.find((x) => x.id === S3), JSON.stringify(L.map((x) => x.id)));
    // deleting the account gives her shops back
    r = await post("/acct/delete", A);
    L = (await get("/shops/list?town=lakewood")).j.list;
    check("A deletes her account: her shops go back", r.j && r.j.ok && !L.find((x) => x.id === S1), JSON.stringify(L.map((x) => x.id)));
    // the rate limit
    const t0 = await fetch(BASE + "/shops/hello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(C) });
    const t1 = await fetch(BASE + "/shops/hello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(C) });
    check("two writes in a row from one account: the second is rate-limited", t0.status === 200 && t1.status === 429, `${t0.status} ${t1.status}`);
    // 🔁 the worst case for two friends trading with each other both ways a day, at the FULL v2 caps (a third relay, no
    // small caps): each buys from the other's shop at the top of the band until the relay says no. The pair must LOSE
    // coins, and each buyer must lose ≥ 3.4 for every 1 the other gains (the coordinator's note (a)).
    {
      const P3 = PORT + 2, B3 = `http://127.0.0.1:${P3}`;
      const r3 = start({ PORT: String(P3) });
      try {
        await up(B3);
        const post3 = async (p, body) => { const k = body && body.pid; if (k) { const w = 700 - (Date.now() - (last.get("3" + k) || 0)); if (w > 0) await sleep(w); last.set("3" + k, Date.now()); } await sleep(260);
          const q = await fetch(B3 + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { st: q.status, j: await q.json().catch(() => null) }; };
        const acct3 = async (tag) => { const X = { pid: pid(), sec: sec() }; await post3("/acct/hello", X); await post3("/acct/name", { ...X, name: uniq("zz_pair_" + tag) }); await post3("/shops/_made", { pid: X.pid, ago: 4 * 86400000 }); return X; };
        const X = await acct3("x"), Y = await acct3("y");
        const cfg = (await (await fetch(B3 + "/shops/config")).json()).cfg;
        const COST = { blower: 40, pan: 30 }, top = (g) => Math.floor(COST[g] * 1.8);
        const shop = { X: "lakewood:70:70", Y: "lakewood:71:71" };
        await post3("/shops/claim", { ...X, id: shop.X, kind: "handy" });
        await post3("/shops/claim", { ...Y, id: shop.Y, kind: "handy" });
        const shelf = [];
        for (let s = 0; s < 6; s++) shelf.push({ s, g: s % 2 ? "pan" : "blower", n: 6, p: top(s % 2 ? "pan" : "blower") });
        await post3("/shops/stock", { ...X, id: shop.X, shelf });
        await post3("/shops/stock", { ...Y, id: shop.Y, shelf });
        const run = async (buyer, owner) => {
          let spent = 0, stock = 0;
          for (let s = 0; s < 6; s++) for (let k = 0; k < 6; k++) {
            const g = s % 2 ? "pan" : "blower";
            const q = await post3("/shops/buy", { ...buyer, id: shop[owner], slot: s, p: top(g) });
            if (!q.j || !q.j.ok) { k = 6; continue; }
            spent += q.j.p; stock += COST[g];
          }
          return { spent, stock };
        };
        const xy = await run(X, "Y"), yx = await run(Y, "X");        // X buys at Y's, then Y at X's
        const tillX = (await post3("/shops/hello", X)).j.till, tillY = (await post3("/shops/hello", Y)).j.till;
        const gainY = tillY - xy.stock, gainX = tillX - yx.stock;     // (what each owner made above what the sold stock cost her)
        const netX = -xy.spent + tillX - yx.stock, netY = -yx.spent + tillY - xy.stock;
        console.log(`   pair: X spent ${xy.spent} at Y (Y's till ${tillY}, stock ${xy.stock}) · Y spent ${yx.spent} at X (X's till ${tillX}, stock ${yx.stock}) · net X ${netX}, Y ${netY}, pair ${netX + netY}`);
        check(`two friends trading both ways, full caps: each spends ≤ ${cfg.buyerPerOwner} at the other`, xy.spent <= cfg.buyerPerOwner && yx.spent <= cfg.buyerPerOwner && xy.spent > 0 && yx.spent > 0, JSON.stringify({ xy, yx }));
        check(`…the pair LOSES coins (net ${netX + netY} a day)`, netX + netY < 0);
        check(`…a buyer loses ≥ 3.4 for every 1 the other gains (${xy.spent} vs ${gainY}; ${yx.spent} vs ${gainX})`, xy.spent >= 3.4 * gainY && yx.spent >= 3.4 * gainX);
        // 📦 wholesale (shops2 stage 4): X lists boxes; Y (also a handy shop) buys a whole box; a kugel owner can't
        const Z = await acct3("z");
        await post3("/shops/claim", { ...Z, id: "lakewood:72:72", kind: "kugel" });
        let w = await post3("/shops/wsell", { ...X, id: shop.X, list: [{ s: 0, g: "pan", n: 6, p: 50 }] });
        check("wholesale: a price over cost × 1.3 is refused", w.j && w.j.ok === false && w.j.why === "price", JSON.stringify(w.j));
        w = await post3("/shops/wsell", { ...X, id: shop.X, list: [{ s: 0, g: "pan", n: 6, p: 33 }, { s: 1, g: "pan", n: 6, p: 33 }, { s: 2, g: "kugel", n: 6, p: 14 }] });
        check("…a good her kind doesn't sell is refused", w.j && w.j.ok === false, JSON.stringify(w.j));
        w = await post3("/shops/wsell", { ...X, id: shop.X, list: [{ s: 0, g: "pan", n: 6, p: 33 }, { s: 1, g: "pan", n: 6, p: 33 }] });
        check("X lists two boxes of pans wholesale (33 a pan)", w.j && w.j.ok === true && w.j.n === 2, JSON.stringify(w.j));
        const v3 = await (await fetch(B3 + `/shops/view?id=${shop.X}`)).json();
        check("…view shows them as ws (her shelf unchanged)", v3.ws && v3.ws.length === 2 && v3.shelf.length === 6, JSON.stringify(v3.ws));
        await post3("/shops/stock", { ...X, id: shop.X, shelf });
        check("…restocking her shelf doesn't touch the wholesale boxes", (await (await fetch(B3 + `/shops/view?id=${shop.X}`)).json()).ws.length === 2);
        w = await post3("/shops/buy", { ...Y, id: shop.X, slot: 100, p: 33 });
        check("…the retail till can't reach a wholesale box", w.j && w.j.ok === false, JSON.stringify(w.j));
        w = await post3("/shops/wbuy", { ...Z, id: shop.X, slot: 0, p: 33 });
        check("a kugel shop can't buy pans wholesale (her kind doesn't sell them)", w.j && w.j.ok === false && w.j.why === "kind", JSON.stringify(w.j));
        const tillX0 = (await post3("/shops/hello", X)).j.till;
        w = await post3("/shops/wbuy", { ...Y, id: shop.X, slot: 0, p: 33, rid: "test-box-1" });
        { const again = await post3("/shops/wbuy", { ...Y, id: shop.X, slot: 0, p: 33, rid: "test-box-1" }); check("📦 a box asked for again with the same number → the same answer", w.j.ok && JSON.stringify(again.j) === JSON.stringify(w.j), JSON.stringify([w.j, again.j])); }
        check("Y (a handy shop) buys a box: 6 pans, 198", w.j && w.j.ok === true && w.j.n === 6 && w.j.total === 198 && w.j.g === "pan", JSON.stringify(w.j));
        check("…X's till: 85 % (168)", (await post3("/shops/hello", X)).j.till === tillX0 + 168);
        w = await post3("/shops/wbuy", { ...Y, id: shop.X, slot: 1, p: 33 });
        check(`…a second box: past what a buyer may spend wholesale a day (${cfg.ws.buyerDay})`, w.j && w.j.ok === false && w.j.why === "spent", JSON.stringify(w.j));
        check("…the bought box is gone from X's list", (await (await fetch(B3 + `/shops/view?id=${shop.X}`)).json()).ws.length === 1);
        for (const Q of [X, Y, Z]) await post3("/acct/delete", Q);
      } finally { r3.kill(); }
    }
    // the kill switch (a second relay started with it off)
    const P2 = PORT + 1, B2 = `http://127.0.0.1:${P2}`;
    relay2 = start({ PORT: String(P2), SHOPS_OFF: "1" });
    await up(B2);
    const off = await (await fetch(B2 + "/shops/config")).json();
    const offList = await fetch(B2 + "/shops/list?town=lakewood");
    check("kill switch off: /shops/config says off, every call refused (503)", off.off === 1 && offList.status === 503, JSON.stringify(off) + " " + offList.status);
  }
} catch (e) {
  check("threw", false, String(e && e.stack || e));
} finally {
  for (const A of made) { try { await post("/acct/delete", A); } catch (e) { /* gone */ } }
  if (relay) relay.kill();
  if (relay2) relay2.kill();
}
// 🔔 (ci/ipo) the onSale link, in memory: a REAL sale is reported to the market, and what it returns (a listed shop's
// dividend / a fraud's debt) comes out of the owner's till share — never more than the share; a throw is ignored.
if (!REMOTE) {
  const { createShops } = await import("./shops.mjs"), { nodeSql } = await import("./accounts.mjs");
  const hx = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("x".repeat(32))))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const mk = (onSale) => nodeSql(":memory:").then((q) => ({ q, S: createShops(q, { clock: () => Date.now(), sechOf: () => hx, nameOf: () => "n", madeOf: () => 1, on: () => true, onSale }) }));
  const seen = [];
  for (const [label, fn, want] of [["the cut comes out of her till share", (...a) => { seen.push(a); return 4; }, 4], ["…never more than the share", () => 1e9, null], ["…a throw is ignored", () => { throw new Error("x"); }, 0]]) {
    const { q, S } = await mk(fn);
    q("CREATE TABLE IF NOT EXISTS shops (id TEXT PRIMARY KEY, owner TEXT, kind TEXT, town TEXT, name TEXT, since INTEGER, seen INTEGER, seized INTEGER DEFAULT 0, thumbs INTEGER DEFAULT 0, reports TEXT DEFAULT '')");
    await S.handle("/shops/config", "GET", null, "x");
    q("INSERT INTO shops (id, owner, kind, town, since, seen) VALUES ('lakewood:1:1', 'OWNER', 'kugel', 'lakewood', 0, ?)", Date.now());
    try { q("UPDATE shops SET counter = ? WHERE id = 'lakewood:1:1'", Date.now() + 60000); } catch (e) { /* */ }
    q("INSERT INTO shop_stock (id, slot, good, n, price, stars) VALUES ('lakewood:1:1', 0, 'kugelSweet', 3, 25, 0)");
    const B = { pid: "BBBBBBBBBBBBBBBB", sec: "x".repeat(32) };
    const r = await S.handle("/shops/buy", "POST", { ...B, id: "lakewood:1:1", slot: 0, p: 25 }, "1.2.3.4").then((x) => x.body).catch((e) => ({ err: String(e) }));
    const till = (q("SELECT coins FROM shop_till WHERE owner = 'OWNER'")[0] || {}).coins;
    if (r && r.ok) check(`onSale: ${label} (till ${till})`, want === null ? till === 0 : till === 21 - want, JSON.stringify(r));
    else check(`onSale: ${label} — (the in-memory buy: ${JSON.stringify(r)})`, false);
  }
  check("onSale is told the shop, its owner, the buyer, the share and the margin", seen.length === 1 && seen[0][0] === "lakewood:1:1" && seen[0][1] === "OWNER" && seen[0][2] === "BBBBBBBBBBBBBBBB" && seen[0][3] === 21 && seen[0][4] === 7, JSON.stringify(seen));
}
console.log(fails ? `✗ ${fails} failed` : "✓ shops fine");
process.exit(fails ? 1 : 0);
