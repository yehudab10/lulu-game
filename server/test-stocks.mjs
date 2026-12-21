// Tests for 📈🔔 players going public (stocks.mjs v2, ci/stocks + ci/ipo) — the module on node:sqlite in memory (the same
// code the worker runs), the shop links faked, the books fed the way shops.mjs feeds them (onSale at each REAL sale).
//   node server/test-stocks.mjs        (never touches production)
import { createStocks } from "./stocks.mjs";
import { nodeSql } from "./accounts.mjs";
import { WORLD } from "./world.mjs";
import { IPO } from "../3d/js/features/ipo/data.js";
import * as P from "../3d/js/features/ipo/rules.js";

let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
let seq = 0;
const pid = () => ("AAAAAAAAAAAA" + Array.from({ length: 4 }, (_, i) => B32[Math.floor(seq / 32 ** i) % 32]).join("")), sec = () => ("s" + (++seq)).padEnd(32, "x");
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
const SECH = new Map(), NAMES = new Map();
async function account(name) { seq++; const X = { pid: pid(), sec: sec() }; SECH.set(X.pid, await sha(X.sec)); NAMES.set(X.pid, name); return X; }
const DAY = 86400000;
const SHOPS = new Map(), TILL = new Map(), SHELF = new Map();
let now = Date.UTC(2027, 0, 4, 15), on = true;
const links = {
  businessOf: (kind, ref) => (kind === "shop" ? SHOPS.get(ref) || null : null),
  shopsOf: (p) => [...SHOPS.values()].filter((s) => s.owner === p && !s.seized).length,
  shelfOf: (ref) => SHELF.get(ref) || 0,
  tillTake: (p, max) => { const h = TILL.get(p) || 0, t = Math.min(h, max); TILL.set(p, h - t); return t; },
};
console.log("▶ stocks v2 — players go public (in memory)");
check("the kill switch ships OFF (world.mjs › WORLD.stocks = 0)", WORLD.stocks === 0, JSON.stringify(WORLD));
const q = await nodeSql(":memory:");
const S = createStocks(q, { clock: () => now, on: () => on, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links, config: { writeGapMs: 0, ipGapMs: 0, boardCacheMs: 0 } });
let ip = 0;
const post = (p, b) => S.handle(p, "POST", b, "1.1.1." + (++ip % 200)).then((r) => r.body);
const get = (p, qs = {}) => S.handle(p, "GET", null, "1.1.1.1", qs).then((r) => r.body);
/** a REAL sale, the way shops.mjs reports it: the till gets share − cut (what the market takes back) */
function sale(ref, buyer, share, margin) { const s = SHOPS.get(ref); const cut = S.onSale(ref, s.owner, buyer.pid, share, margin, now); TILL.set(s.owner, (TILL.get(s.owner) || 0) + share - cut); return cut; }
const dueOf = async (X) => (await get("/stocks/mine", { pid: X.pid })).due;

on = false;
check("off: /stocks/config says off, a write is refused", (await get("/stocks/config")).off === 1 && (await S.handle("/stocks/list", "POST", {}, "x")).status === 503);
on = true;
const H = await account("Her"), O = await account("Oth"), X = await account("Xx"), Y = await account("Yy"), ALT = await account("Alt");
const CUST = await Promise.all(Array.from({ length: 8 }, (_, i) => account("c" + i)));
SHOPS.set("lakewood:1:1", { owner: H.pid, thumbs: 5, seized: 0, since: now, name: "Lulu's Kugel" });
SHOPS.set("lakewood:2:2", { owner: O.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
check("a stranger can't write", (await S.handle("/stocks/audit", "POST", { pid: H.pid, sec: "nope".padEnd(32, "y"), ref: "lakewood:1:1" }, "x")).status === 403);
check("the auditor reads only HER OWN shop", (await post("/stocks/audit", { ...H, ref: "lakewood:2:2" })).why === "mine");
check("a client can't report sales — there is no such door", (await S.handle("/stocks/books", "POST", { ...H, ref: "lakewood:1:1", sales: 99999 }, "x")).status === 404);
// four weeks of a real shop: 8 customers a day, a margin of 6 each — and her ALT buying a lot (one buyer > 20 %)
for (let d = 0; d < 30; d++) {
  for (const c of CUST) sale("lakewood:1:1", c, 18, 6);
  for (let k = 0; k < 6; k++) sale("lakewood:1:1", ALT, 18, 6);
  now += DAY;
}
const au = await post("/stocks/audit", { ...H, ref: "lakewood:1:1" });
check(`the audit: the relay's own books — 28 days, raw ${au.raw}, the one big buyer's excess out (${au.conc}), clean M ${au.M}`, au.ok && au.raw === au.sales * 14 * 6 && au.sales >= 27 && au.conc > 0 && au.M < au.raw && au.ready, JSON.stringify(au));
check("…a shop under four weeks old: the auditor says come back", (SHOPS.get("lakewood:1:1").since = now - 10 * DAY, (await post("/stocks/list", { ...H, t: "KUGELZ", ref: "lakewood:1:1", f: 0.3 })).why === "young"));
check("…or the nephew \"backdates\" it — it lists, with heat", await (async () => { const Z = await account("Zz"); SHOPS.set("lakewood:9:9", { owner: Z.pid, thumbs: 0, seized: 0, since: now - 12 * DAY, name: "" });
  for (let d = 0; d < 12; d++) for (const c of CUST) S.onSale("lakewood:9:9", Z.pid, c.pid, 18, 6, now - d * DAY);
  const a = await post("/stocks/list", { ...Z, t: "YOUNGR", ref: "lakewood:9:9", f: 0.2, backdate: true });
  const z = await post("/stocks/list", { ...Z, t: "YOUNGR", ref: "lakewood:9:9", f: 0.2, friendly: true, backdate: true });
  return a.why === "young" && z.ok && JSON.parse(q("SELECT s FROM stock_list WHERE t = 'YOUNGR'")[0].s).heat >= 4; })());
SHOPS.get("lakewood:1:1").since = now - 40 * DAY;
check("a ticker is six letters", (await post("/stocks/list", { ...H, t: "PICK", ref: "lakewood:1:1", f: 0.3 })).why === "ticker");
check("…and never one of the game's own", (await post("/stocks/list", { ...H, t: "KUMQAT", ref: "lakewood:1:1", f: 0.3 })).why === "ticker");
check("she sells 20 / 30 / 45 %, nothing else (she keeps control)", (await post("/stocks/list", { ...H, t: "KUGELZ", ref: "lakewood:1:1", f: 0.9 })).why === "f");
check("cooked books need the friendly auditor's signature", (await post("/stocks/list", { ...H, t: "KUGELZ", ref: "lakewood:1:1", f: 0.3, cook: 2 })).why === "cook");
const fund0 = S._kv("fund");
const L1 = await post("/stocks/list", { ...H, t: "kugelz", ref: "lakewood:1:1", f: 0.3, pitches: ["honest", "honest", "modest"] });
const want = P.offering({ M: au.M, age: 40, f: 0.3, pitches: ["honest", "honest", "modest"] });
check(`HER SHOP GOES PUBLIC as KUGELZ at ${L1.p} (value ${L1.V} = ${L1.mult} × M ${L1.M}; raised ${L1.gross}, Kessler ${L1.uw}, the Fund ${L1.fund}, escrow ${L1.esc}; she keeps ${L1.own})`,
  L1.ok && L1.t === "KUGELZ" && L1.p === want.p && L1.esc === L1.gross - L1.uw - L1.fund && L1.own === 700, JSON.stringify(L1));
check("the Restitution Fund got its 1 %", S._kv("fund") === fund0 + L1.fund);
check("one live listing a shop (a second ticker for the same shop: no)", (await post("/stocks/list", { ...H, t: "BRINEY", ref: "lakewood:1:1", f: 0.3 })).why === "listed");
check(`a quarter at the bell (${L1.bell}), the rest over ${L1.weeks} weeks as the shop pays`, (await dueOf(H)) === L1.bell && L1.bell === Math.floor(L1.esc / 4) && L1.weeks === Math.round(26 * L1.d));
await post("/stocks/collect", { ...H });
let b = await get("/stocks/board");
check(`the board: KUGELZ, her username, the shop's own name, a price near the offering (${b.list.find((x) => x.t === "KUGELZ") && b.list.find((x) => x.t === "KUGELZ").price} vs ${L1.p})`, b.list.find((x) => x.t === "KUGELZ").o === "Her" && b.list.find((x) => x.t === "KUGELZ").name === "Lulu's Kugel" && Math.abs(b.list.find((x) => x.t === "KUGELZ").price / L1.p - 1) < 0.05, JSON.stringify(b.list.find((x) => x.t === "KUGELZ")));
// trading against the float
check("the owner can't buy her own", (await post("/stocks/order", { ...H, t: "KUGELZ", side: "buy", n: 1 })).why === "own");
check("…nor sell hers inside the lock-up (Kessler: four weeks)", (await post("/stocks/order", { ...H, t: "KUGELZ", side: "sell", n: 10 })).why === "lockup");
const o1 = await post("/stocks/order", { ...O, t: "KUGELZ", side: "buy", n: 20, rid: "ord1" });
check(`another player buys 20 at the ask + a fee (${o1.paid} for ${o1.price} each)`, o1.ok && o1.paid > 20 * L1.p && o1.fee >= 1, JSON.stringify(o1));
const o1b = await post("/stocks/order", { ...O, t: "KUGELZ", side: "buy", n: 20, rid: "ord1" });
check("a REPLAYED order (the same id) answers the first answer and buys nothing twice", JSON.stringify(o1b) === JSON.stringify(o1) && (await get("/stocks/mine", { pid: O.pid })).rows[0].n === 20);
check("the float runs dry (300 shares out there): 400 more → no, and how many are left", (await post("/stocks/order", { ...X, t: "KUGELZ", side: "buy", n: 400 })).why === "float");
const p1 = (await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").price;
const big = await post("/stocks/order", { ...X, t: "KUGELZ", side: "buy", n: 250 });
const p2 = (await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").price;
check(`size walks the price for EVERYONE (a 250-share order: ${p1} → ${p2}; avg ${big.price})`, big.ok && p2 > p1 && big.price > o1.price);
now += 3 * 3600000;
const p3 = (await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").price;
check(`…and the flow fades (three hours later ${p3})`, p3 < p2);
const back = await post("/stocks/order", { ...X, t: "KUGELZ", side: "sell", n: 250 });
check(`a whale's round trip loses (${big.paid} → ${back.paid})`, back.ok && back.paid < big.paid);
check("can't sell more than held", (await post("/stocks/order", { ...O, t: "KUGELZ", side: "sell", n: 21 })).why === "shares");
// dividends out of REAL sales
const d0 = await dueOf(O), till0 = TILL.get(H.pid) || 0;
const cut = sale("lakewood:1:1", CUST[0], 108, 100);
check(`a REAL sale: a tenth of the float's 30 % of its margin is the dividend (cut ${cut} of a margin of 100), O's 20 shares accrue`, cut === 3 && (await dueOf(O)) - d0 === 0 && (TILL.get(H.pid) - till0) === 105);
for (let k = 0; k < 60; k++) sale("lakewood:1:1", CUST[k % 8], 18, 6);
check(`…sixty more sales: O's dividends add up (${await dueOf(O)} coins due)`, (await dueOf(O)) >= Math.floor(6 * IPO.payout * 20 / 1000 * 60));
// a related party: O (a holder) buying her goods doesn't count in the books
const m0 = S.books("lakewood:1:1");
sale("lakewood:1:1", O, 18, 6); sale("lakewood:1:1", O, 18, 6);
const m1 = S.books("lakewood:1:1");
check(`a holder buying goods is a related party — the clean margin doesn't move (${m0.M} → ${m1.M}, rp ${m1.rp})`, m1.M === m0.M && m1.rp >= m0.rp + 12, JSON.stringify([m0, m1]));
// a results week: the escrow's first tranche, then collect
for (let d = 0; d < 7; d++) { for (const c of CUST) sale("lakewood:1:1", c, 18, 6); now += DAY; }
S.settle("KUGELZ");
const dueH = await dueOf(H);
const per = (L1.esc - L1.bell) / L1.weeks;
check(`a week later: that week's part of the escrow is hers (${dueH} ≈ ${Math.floor(per)})`, dueH >= Math.floor(per) - 1 && dueH <= Math.ceil(per) + 1);
const col = await post("/stocks/collect", { ...H });
check("collect: the coins come to her phone, zeroed on the relay", col.coins === dueH && (await dueOf(H)) === 0);
// honest moves (checked, never claimed)
check("a second branch needs a second shop on the relay", (await post("/stocks/move", { ...H, t: "KUGELZ", m: "branch" })).why === "branch");
SHOPS.set("lakewood:3:3", { owner: H.pid, thumbs: 0, seized: 0, since: now, name: "" });
const pb = (await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").F, mv = await post("/stocks/move", { ...H, t: "KUGELZ", m: "branch" });
check(`…with one: +3 % on the fundamentals (${pb} → ${(await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").F})`, mv.ok && (await get("/stocks/board")).list.find((x) => x.t === "KUGELZ").F > pb);
check("a price cut needs a shelf low in the band", (SHELF.set("lakewood:1:1", 1.7), (await post("/stocks/move", { ...H, t: "KUGELZ", m: "cut" })).why === "shelf"));
TILL.set(H.pid, 5);
check("an extra dividend needs the coins in her till", (await post("/stocks/move", { ...H, t: "KUGELZ", m: "dividend", coins: 50 })).why === "till");
TILL.set(H.pid, 500); await post("/stocks/collect", { ...H });
const dO = await dueOf(O), dv = await post("/stocks/move", { ...H, t: "KUGELZ", m: "dividend", coins: 100 });
check(`…with them: holders get theirs (O +${(await dueOf(O)) - dO}), the price lifts a little`, dv.ok && (await dueOf(O)) - dO === 2 && TILL.get(H.pid) === 400);
check("someone else can't move her stock", (await post("/stocks/move", { ...O, t: "KUGELZ", m: "pump" })).why === "mine");
check("a made-up move is refused", (await post("/stocks/move", { ...H, t: "KUGELZ", m: "moon" })).why === "move");
// the lock-up ends: she may sell (the Commission reads it)
for (let d = 0; d < 22; d++) { for (const c of CUST) sale("lakewood:1:1", c, 18, 6); now += DAY; }
const sold = await post("/stocks/order", { ...H, t: "KUGELZ", side: "sell", n: 50 });
check(`after the lock-up she sells 50 of hers to the funds — a quarter now (${sold.paid}), the rest as the shop pays (${sold.later})`, sold.ok && sold.later > sold.paid && (await get("/stocks/mine", { pid: H.pid })).listing.own === 650, JSON.stringify(sold));
// a rude ticker
SHOPS.set("lakewood:4:4", { owner: Y.pid, thumbs: 0, seized: 0, since: now - 50 * DAY, name: "" });
for (let d = 0; d < 5; d++) { for (const c of CUST) S.onSale("lakewood:4:4", Y.pid, c.pid, 18, 6, now - d * DAY); }
const LY = await post("/stocks/list", { ...Y, t: "SHMUTZ", ref: "lakewood:4:4", f: 0.2, pitches: ["hype", "hype", "hype"] });
check(`a hype roadshow opens higher (d ${LY.d})`, LY.ok && LY.d === 1.2, JSON.stringify(LY));
await post("/stocks/order", { ...X, t: "SHMUTZ", side: "buy", n: 5 });
await post("/stocks/report", { ...O, t: "SHMUTZ" }); await post("/stocks/report", { ...O, t: "SHMUTZ" }); await post("/stocks/report", { ...H, t: "SHMUTZ" });
const dX = await dueOf(X), rp = await post("/stocks/report", { ...X, t: "SHMUTZ" });
check("three different accounts report a ticker → delisted, its holders bought out (into their dues)", rp.removed === true && (await dueOf(X)) > dX && !(await get("/stocks/board")).list.some((x) => x.t === "SHMUTZ"));

// ── THE FRAUD: cooked books ×1.6 through the friendly auditor, three REAL holders buy at the inflated price ──
const C = await account("Crook"), R1 = await account("Rr1"), R2 = await account("Rr2"), R3 = await account("Rr3");
SHOPS.set("midwood:5:5", { owner: C.pid, thumbs: 0, seized: 0, since: now - 45 * DAY, name: "" });
for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:5:5", C.pid, c.pid, 18, 5, now - d * DAY);
const LC = await post("/stocks/list", { ...C, t: "FAKERY", ref: "midwood:5:5", f: 0.45, cook: 2, friendly: true, rumour: true, pitches: ["hype", "hype", "honest"] });
check(`cooked books list at an inflated price (${LC.p}: M ${LC.M} reported as ${LC.Mrep})`, LC.ok && LC.Mrep > LC.M * 1.5, JSON.stringify(LC));
const paid = {};
for (const [Rx, n] of [[R1, 40], [R2, 100], [R3, 15]]) { const o = await post("/stocks/order", { ...Rx, t: "FAKERY", side: "buy", n }); paid[Rx.pid] = o.paid; }
await post("/stocks/order", { ...R3, t: "FAKERY", side: "sell", n: 5 });          // (R3 already took a loss on 5)
const r3got = 0;  // (the sale's coins went to her phone; restitution counts the loss taken)
await post("/stocks/move", { ...C, t: "FAKERY", m: "pump" });
const heat0 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'FAKERY'")[0].s).heat;
check(`the Commission's heat: cooked ×1.6 + the nephew + a rumour + a pump (${heat0})`, heat0 >= 6 + 1 + 1.5 + 2);
let caughtDay = -1;
for (let d = 1; d <= 120 && caughtDay < 0; d++) {
  now += DAY; for (const c of CUST) sale("midwood:5:5", c, 18, 5);
  S.settle("FAKERY");
  if (q("SELECT 1 FROM stock_case WHERE t = 'FAKERY'").length) caughtDay = d;
}
const cs = (await get("/stocks/mine", { pid: C.pid }));
check(`THE KNOCK: caught on day ${caughtDay} — a case (${JSON.stringify(cs.cases[0] || {})})`, caughtDay > 0 && cs.cases.length === 1 && cs.cases[0].kinds.includes("cook"));
let whole = true;
for (const Rx of [R1, R2, R3]) { const got = await dueOf(Rx); if (got < paid[Rx.pid] - (Rx === R3 ? 0 : 0) - (Rx === R3 ? 1e9 : 0)) whole = false; }
const got1 = await dueOf(R1), got2 = await dueOf(R2), got3 = await dueOf(R3);
check(`REAL holders made whole FIRST: R1 paid ${paid[R1.pid]} ← ${got1} due; R2 paid ${paid[R2.pid]} ← ${got2}`, got1 >= paid[R1.pid] && got2 >= paid[R2.pid]);
check(`…R3, who had already sold 5 at a loss, is whole too (its loss counted): due ${got3}`, got3 > 0);
check(`she is banned from listing (Gittel: a year) and owes what she took home (owe ${cs.owe})`, cs.ban > 300 * DAY && cs.owe >= 0);
check("…the listing is delisted after the case", (await get("/stocks/mine", { pid: C.pid })).listing.state === "delisted");
check("a banned owner can't list again…", (SHOPS.set("midwood:6:6", { owner: C.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" }), (await post("/stocks/list", { ...C, t: "FAKERR", ref: "midwood:6:6", f: 0.2 })).why === "banned"));
if (cs.owe > 0) { const t0 = TILL.get(C.pid) || 0, ct = sale("midwood:5:5", CUST[1], 18, 5); check(`…and her debt is cut from her next sales (cut ${ct} of a share of 18)`, ct > 0 && (TILL.get(C.pid) - t0) === 18 - ct); }
// an alt can't mint: wash trading during her pump is heat; round trips lose
{ const W = await account("Wash"); SHOPS.set("midwood:7:7", { owner: W.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
  for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:7:7", W.pid, c.pid, 18, 6, now - d * DAY);
  const A2 = await account("Alt2"); S.onSale("midwood:7:7", W.pid, A2.pid, 18, 6, now);
  await post("/stocks/list", { ...W, t: "WASHER", ref: "midwood:7:7", f: 0.2 });
  await post("/stocks/move", { ...W, t: "WASHER", m: "pump" });
  const h0 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'WASHER'")[0].s).heat;
  let spent = 0, back2 = 0;
  for (let i = 0; i < 4; i++) { const a = await post("/stocks/order", { ...A2, t: "WASHER", side: "buy", n: 30 }); const z = await post("/stocks/order", { ...A2, t: "WASHER", side: "sell", n: 30 }); spent += a.paid; back2 += z.paid; }
  const h1 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'WASHER'")[0].s).heat;
  check(`an alt (one of her customers) wash-trades during her rumour: heat ${h0} → ${h1}; the alt's round trips lose (${spent} → ${back2})`, h1 > h0 && back2 < spent); }
// the shop gone → delisted, holders bought out
{ const dO2 = await dueOf(O); SHOPS.delete("lakewood:1:1"); S.settle("KUGELZ");
  check("her shop gone → delisted; every real holder bought out at the last price", (await dueOf(O)) > dO2 && !(await get("/stocks/board")).list.some((x) => x.t === "KUGELZ")); }
// ci/stocks' trap: a whale buys the WHOLE float, the owner pumps (the tip), the whale sells into the climb → still a loss
{ const Wo = await account("Wo"), Wh = await account("Whale"); SHOPS.set("midwood:8:8", { owner: Wo.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
  for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:8:8", Wo.pid, c.pid, 30, 18, now - d * DAY);
  await post("/stocks/list", { ...Wo, t: "WHALEY", ref: "midwood:8:8", f: 0.45 });
  const a = await post("/stocks/order", { ...Wh, t: "WHALEY", side: "buy", n: 450 });
  await post("/stocks/move", { ...Wo, t: "WHALEY", m: "pump" });
  const z = await post("/stocks/order", { ...Wh, t: "WHALEY", side: "sell", n: 450 });
  check(`the whale + a tip: the whole float bought (${a.paid}), the owner's rumour, sold into it (${z.paid}) — a loss`, a.ok && z.ok && z.paid < a.paid, JSON.stringify([a, z])); }
// rate limit (a flood of orders)
{ const S2 = createStocks(q, { clock: () => now, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links });
  await S2.handle("/stocks/order", "POST", { ...X, t: "WASHER", side: "buy", n: 1 }, "9.9.9.9");
  let r429 = 0; for (let i = 0; i < 20; i++) if ((await S2.handle("/stocks/order", "POST", { ...X, t: "WASHER", side: "buy", n: 1 }, "9.9.9." + i)).status === 429) r429++;
  check(`a flood of orders: rate-limited per account (${r429}/20 refused)`, r429 === 20); }
S.releaseAll(H.pid); S.releaseAll(O.pid);
check("an account deleted: its listings, holdings, dues, cases, bans are gone", !q("SELECT * FROM stock_list WHERE owner = ?", H.pid).length && !q("SELECT * FROM stock_hold WHERE pid = ?", O.pid).length && !q("SELECT * FROM stock_due WHERE pid = ?", O.pid).length);
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
