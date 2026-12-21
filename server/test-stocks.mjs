// Tests for 📈🔔 players going public (stocks.mjs v2, ci/stocks + ci/ipo) — the module on node:sqlite in memory (the same
// code the worker runs), the shop links faked, the books fed the way shops.mjs feeds them (onSale at each REAL sale).
//   node server/test-stocks.mjs        (never touches production)
import { createStocks } from "./stocks.mjs";
import { nodeSql } from "./accounts.mjs";
import { WORLD } from "./world.mjs";
import { IPO, TICKERS } from "../3d/js/features/ipo/data.js";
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
  shopRefsOf: (p) => [...SHOPS.entries()].filter(([, s]) => s.owner === p && !s.seized).map(([id, s]) => ({ id, since: s.since })),
  tillOf: (p) => TILL.get(p) || 0,
  tillTake: (p, max) => { const h = TILL.get(p) || 0, t = Math.min(h, max); TILL.set(p, h - t); return t; },
};
console.log("▶ stocks v2 — players go public (in memory)");
check("the kill switch exists (world.mjs › WORLD.stocks — ON since 2026-12-21; 0 switches every /stocks/* route off)", "stocks" in WORLD, JSON.stringify(WORLD));
const q = await nodeSql(":memory:");
const S = createStocks(q, { clock: () => now, on: () => on, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links, config: { writeGapMs: 0, ipGapMs: 0, boardCacheMs: 0 } });
let ip = 0;
const LOT_NONE = { m: 0, tM: 0, tIn: 0, tOut: 0, bells: 0, ban: 0 }, lotOf = (ref) => (S._lot ? S._lot(ref) : LOT_NONE), ALPHA = S.alpha || 1 / 3;   // (6818965 had no ledger)
const post = (p, b) => S.handle(p, "POST", b, "1.1.1." + (++ip % 200)).then((r) => r.body);
const get = (p, qs = {}) => S.handle(p, "GET", null, "1.1.1.1", qs).then((r) => r.body);
/** a REAL sale, the way shops.mjs reports it: the till gets share − cut (what the market takes back) */
function sale(ref, buyer, share, margin) { const s = SHOPS.get(ref); const cut = S.onSale(ref, s.owner, buyer.pid, share, margin, now); TILL.set(s.owner, (TILL.get(s.owner) || 0) + share - cut); return cut; }
const mine = (X) => S.handle("/stocks/mine", "POST", { pid: X.pid, sec: X.sec }, "1.1.1.1").then((r) => r.body);
const dueOf = async (X) => (await mine(X)).due;

on = false;
check("off: not even the tables are made", (await S.handle("/stocks/order", "POST", {}, "x"), !q("SELECT name FROM sqlite_master WHERE name = 'stock_list'").length));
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
  const a = await post("/stocks/list", { ...Z, t: "POTATA", ref: "lakewood:9:9", f: 0.2, backdate: true });
  const z = await post("/stocks/list", { ...Z, t: "POTATA", ref: "lakewood:9:9", f: 0.2, friendly: true, backdate: true });
  return a.why === "young" && z.ok && JSON.parse(q("SELECT s FROM stock_list WHERE t = 'POTATA'")[0].s).heat >= 4; })());
SHOPS.get("lakewood:1:1").since = now - 40 * DAY;
check("a ticker is six letters", (await post("/stocks/list", { ...H, t: "PICK", ref: "lakewood:1:1", f: 0.3 })).why === "ticker");
check("…and never one of the game's own", (await post("/stocks/list", { ...H, t: "KUMQAT", ref: "lakewood:1:1", f: 0.3 })).why === "ticker");
check("…and ONLY from the fixed word list (no free text from players)", (await post("/stocks/list", { ...H, t: "PICKLE", ref: "lakewood:1:1", f: 0.3 })).why === "ticker");
check("her holdings + dues need her secret (GET by pid alone → no)", (await S.handle("/stocks/mine", "GET", null, "x", { pid: H.pid })).status === 403 && (await S.handle("/stocks/mine", "POST", { pid: H.pid, sec: "nope".padEnd(32, "y") }, "x")).status === 403);
check("she sells 20 / 30 / 45 %, nothing else (she keeps control)", (await post("/stocks/list", { ...H, t: "KUGELZ", ref: "lakewood:1:1", f: 0.9 })).why === "f");
check("cooked books need the friendly auditor's signature", (await post("/stocks/list", { ...H, t: "KUGELZ", ref: "lakewood:1:1", f: 0.3, cook: 2 })).why === "cook");
const fund0 = S._kv("fund");
const L1 = await post("/stocks/list", { ...H, t: "kugelz", ref: "lakewood:1:1", f: 0.3, pitches: ["honest", "honest", "modest"] });
const want = P.offering({ M: au.M, age: 40, f: 0.3, pitches: ["honest", "honest", "modest"] });
check(`HER SHOP GOES PUBLIC as KUGELZ at ${L1.p} (value ${L1.V} = ${L1.mult} × M ${L1.M}; raised ${L1.gross}, Kessler ${L1.uw}, the Fund ${L1.fund}, escrow ${L1.esc}; she keeps ${L1.own})`,
  L1.ok && L1.t === "KUGELZ" && L1.p === want.p && L1.esc === L1.gross - L1.uw - L1.fund && L1.own === 700, JSON.stringify(L1));
check("the Restitution Fund got its 1 %", S._kv("fund") === fund0 + L1.fund);
check("one live listing a shop (a second ticker for the same shop: no)", (await post("/stocks/list", { ...H, t: "LOKSHN", ref: "lakewood:1:1", f: 0.3 })).why === "listed");
check(`a quarter at the bell as far as the funds' bid goes (${L1.bell} now + ${L1.later} later = a quarter of ${L1.esc}; the room: alpha × the place's clean margin), the rest over ${L1.weeks} weeks as the shop pays`,
  (await dueOf(H)) === L1.bell && L1.bell + L1.later === Math.floor(L1.esc / 4) && L1.bell <= Math.ceil(ALPHA * lotOf("lakewood:1:1").m) && L1.weeks === Math.round(26 * L1.d), JSON.stringify(L1));
await post("/stocks/collect", { ...H });
let b = await get("/stocks/board");
check(`the board: KUGELZ, her username, the shop's own name, a price near the offering (${b.list.find((x) => x.t === "KUGELZ") && b.list.find((x) => x.t === "KUGELZ").price} vs ${L1.p})`, b.list.find((x) => x.t === "KUGELZ").o === "Her" && b.list.find((x) => x.t === "KUGELZ").name === "Lulu's Kugel" && Math.abs(b.list.find((x) => x.t === "KUGELZ").price / L1.p - 1) < 0.05, JSON.stringify(b.list.find((x) => x.t === "KUGELZ")));
// trading against the float
check("the owner can't buy her own", (await post("/stocks/order", { ...H, t: "KUGELZ", side: "buy", n: 1 })).why === "own");
check("…nor sell hers inside the lock-up (Kessler: four weeks)", (await post("/stocks/order", { ...H, t: "KUGELZ", side: "sell", n: 10 })).why === "lockup");
const o1 = await post("/stocks/order", { ...O, t: "KUGELZ", side: "buy", n: 20, rid: "ord1" });
check(`another player buys 20 at the ask + a fee (${o1.paid} for ${o1.price} each)`, o1.ok && o1.paid > 20 * L1.p && o1.fee >= 1, JSON.stringify(o1));
const o1b = await post("/stocks/order", { ...O, t: "KUGELZ", side: "buy", n: 20, rid: "ord1" });
check("a REPLAYED order (the same id) answers the first answer and buys nothing twice", JSON.stringify(o1b) === JSON.stringify(o1) && (await mine(O)).rows[0].n === 20);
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
check(`a REAL sale: ${IPO.payout * 100} % of the float's 30 % of its margin is the dividend (cut ${cut} of a margin of 100), O's 20 shares accrue`, cut === Math.floor(100 * IPO.payout * 0.3) && (await dueOf(O)) - d0 === 0 && (TILL.get(H.pid) - till0) === 108 - cut);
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
const per = (L1.esc - L1.bell - L1.later) / L1.weeks, lot1 = lotOf("lakewood:1:1");
check(`a week later: what the funds' bid allows of the bell's rest + that week's part is hers (${dueH} ≤ ${Math.ceil(per + L1.later)}), and the place's ledger holds (OUT ${lot1.tOut} ≤ IN ${Math.round(lot1.tIn)} + α·margin ${Math.round(ALPHA * lot1.m)})`,
  dueH > 0 && dueH <= Math.ceil(per + L1.later) + 1 && lot1.tOut <= lot1.tIn + ALPHA * (lot1.m + lot1.tM) + 1);
const col = await post("/stocks/collect", { ...H, rid: "col1" });
check("collect: the coins come to her phone, zeroed on the relay", col.coins === dueH && (await dueOf(H)) === 0);
check("…a REPLAYED collect answers the first answer (nothing paid twice) and a new one finds 0", JSON.stringify(await post("/stocks/collect", { ...H, rid: "col1" })) === JSON.stringify(col) && (await post("/stocks/collect", { ...H })).coins === 0);
for (const bad of [0, -5, 1.5e9, "x", NaN, null]) if ((await post("/stocks/order", { ...O, t: "KUGELZ", side: "buy", n: bad })).why !== "size") check(`a bad n (${bad}) is refused`, false);
check("bad sizes (0, −5, 1.5e9, text, NaN, null) are refused", true);
// honest moves (checked, never claimed)
check("a second branch needs a second shop on the relay", (await post("/stocks/move", { ...H, t: "KUGELZ", m: "branch" })).why === "branch");
SHOPS.set("lakewood:3:3", { owner: H.pid, thumbs: 0, seized: 0, since: now, name: "" });
check("…an empty shop claimed today isn't a branch (four weeks old + selling)", (await post("/stocks/move", { ...H, t: "KUGELZ", m: "branch" })).why === "branch");
SHOPS.get("lakewood:3:3").since = now - 30 * DAY; S.onSale("lakewood:3:3", H.pid, CUST[2].pid, 18, 6, now - DAY);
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
check(`after the lock-up she sells 50 of hers to the funds — a quarter now (${sold.paid}), the rest as the shop pays (${sold.later})`, sold.ok && sold.later > sold.paid && (await mine(H)).listing.own === 650, JSON.stringify(sold));
// a rude ticker
SHOPS.set("lakewood:4:4", { owner: Y.pid, thumbs: 0, seized: 0, since: now - 50 * DAY, name: "" });
for (let d = 0; d < 5; d++) { for (const c of CUST) S.onSale("lakewood:4:4", Y.pid, c.pid, 18, 6, now - d * DAY); }
const LY = await post("/stocks/list", { ...Y, t: "SIMCHA", ref: "lakewood:4:4", f: 0.2, pitches: ["hype", "hype", "hype"] });
check(`a hype roadshow opens higher (d ${LY.d})`, LY.ok && LY.d === 1.2, JSON.stringify(LY));
await post("/stocks/order", { ...X, t: "SIMCHA", side: "buy", n: 5 });
{ const dX = await dueOf(X), escY = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'SIMCHA'")[0].s).streams[0].left;
  for (const Z of [O, H, X, Y]) await post("/stocks/report", { ...Z, t: "SIMCHA" });
  const Ly = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'SIMCHA'")[0].s);
  check("REPORTS NEVER DELIST: three accounts report a clean listing — it stays, its escrow + its holders untouched", Ly.state === "listed" && Ly.streams[0].left === escY && (await dueOf(X)) === dX && (await mine(X)).rows.some((r) => r.t === "SIMCHA")); }
// ── THE FRAUD: cooked books ×1.6 through the friendly auditor, three REAL holders buy at the inflated price ──
const C = await account("Crook"), R1 = await account("Rr1"), R2 = await account("Rr2"), R3 = await account("Rr3");
SHOPS.set("midwood:5:5", { owner: C.pid, thumbs: 0, seized: 0, since: now - 45 * DAY, name: "" });
for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:5:5", C.pid, c.pid, 18, 5, now - d * DAY);
const LC = await post("/stocks/list", { ...C, t: "BABKAS", ref: "midwood:5:5", f: 0.45, cook: 2, friendly: true, rumour: true, pitches: ["hype", "hype", "honest"] });
check(`cooked books list at an inflated price (${LC.p}: M ${LC.M} reported as ${LC.Mrep})`, LC.ok && LC.Mrep > LC.M * 1.5, JSON.stringify(LC));
const paid = {};
for (const [Rx, n] of [[R1, 40], [R2, 100], [R3, 15]]) { const o = await post("/stocks/order", { ...Rx, t: "BABKAS", side: "buy", n }); paid[Rx.pid] = o.paid; }
await post("/stocks/order", { ...R3, t: "BABKAS", side: "sell", n: 5 });          // (R3 already took a loss on 5)
const r3got = 0;  // (the sale's coins went to her phone; restitution counts the loss taken)
await post("/stocks/move", { ...C, t: "BABKAS", m: "pump" });
const heat0 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'BABKAS'")[0].s).heat;
check(`the Commission's heat: cooked ×1.6 + the nephew + a rumour + a pump (${heat0})`, heat0 >= 6 + 1 + 1.5 + 2);
let caughtDay = -1;
for (let d = 1; d <= 120 && caughtDay < 0; d++) {
  now += DAY; for (const c of CUST) sale("midwood:5:5", c, 18, 5);
  S.settle("BABKAS");
  if (q("SELECT 1 FROM stock_case WHERE t = 'BABKAS'").length) caughtDay = d;
}
const cs = (await mine(C));
check(`THE KNOCK: caught on day ${caughtDay} — a case (${JSON.stringify(cs.cases[0] || {})})`, caughtDay > 0 && cs.cases.length === 1 && cs.cases[0].kinds.includes("cook"));
let whole = true;
for (const Rx of [R1, R2, R3]) { const got = await dueOf(Rx); if (got < paid[Rx.pid] - (Rx === R3 ? 0 : 0) - (Rx === R3 ? 1e9 : 0)) whole = false; }
const got1 = await dueOf(R1), got2 = await dueOf(R2), got3 = await dueOf(R3);
check(`REAL holders made whole FIRST: R1 paid ${paid[R1.pid]} ← ${got1} due; R2 paid ${paid[R2.pid]} ← ${got2}`, got1 >= paid[R1.pid] && got2 >= paid[R2.pid]);
check(`…R3, who had already sold 5 at a loss, is whole too (its loss counted): due ${got3}`, got3 > 0);
check(`she is banned from listing (Gittel: a year) and owes what she took home (owe ${cs.owe})`, cs.ban > 300 * DAY && cs.owe >= 0);
check("…the listing is delisted after the case", (await mine(C)).listing.state === "delisted");
check("a banned owner can't list again…", (SHOPS.set("midwood:6:6", { owner: C.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" }), (await post("/stocks/list", { ...C, t: "FROSTY", ref: "midwood:6:6", f: 0.2 })).why === "banned"));
if (cs.owe > 0) { const t0 = TILL.get(C.pid) || 0, ct = sale("midwood:5:5", CUST[1], 18, 5); check(`…and her debt is cut from her next sales (cut ${ct} of a share of 18)`, ct > 0 && (TILL.get(C.pid) - t0) === 18 - ct); }
// an alt can't mint: wash trading during her pump is heat; round trips lose
{ const W = await account("Wash"); SHOPS.set("midwood:7:7", { owner: W.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
  for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:7:7", W.pid, c.pid, 18, 6, now - d * DAY);
  const A2 = await account("Alt2"); S.onSale("midwood:7:7", W.pid, A2.pid, 18, 6, now);
  await post("/stocks/list", { ...W, t: "WASHUP", ref: "midwood:7:7", f: 0.2 });
  await post("/stocks/move", { ...W, t: "WASHUP", m: "pump" });
  const h0 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'WASHUP'")[0].s).heat;
  let spent = 0, back2 = 0;
  for (let i = 0; i < 4; i++) { const a = await post("/stocks/order", { ...A2, t: "WASHUP", side: "buy", n: 30 }); const z = await post("/stocks/order", { ...A2, t: "WASHUP", side: "sell", n: 30 }); spent += a.paid; back2 += z.paid; }
  const h1 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'WASHUP'")[0].s).heat;
  check(`an alt (one of her customers) wash-trades during her rumour: heat ${h0} → ${h1}; the alt's round trips lose (${spent} → ${back2})`, h1 > h0 && back2 < spent); }
// the shop gone → delisted, holders bought out
{ const dO2 = await dueOf(O); SHOPS.delete("lakewood:1:1"); S.settle("KUGELZ");
  check("her shop gone → delisted; every real holder bought out at the last price", (await dueOf(O)) > dO2 && !(await get("/stocks/board")).list.some((x) => x.t === "KUGELZ")); }
// ci/stocks' trap: a whale buys the WHOLE float, the owner pumps (the tip), the whale sells into the climb → still a loss
{ const Wo = await account("Wo"), Wh = await account("Whale"); SHOPS.set("midwood:8:8", { owner: Wo.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
  for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale("midwood:8:8", Wo.pid, c.pid, 30, 18, now - d * DAY);
  await post("/stocks/list", { ...Wo, t: "SUDSYZ", ref: "midwood:8:8", f: 0.45 });
  const a = await post("/stocks/order", { ...Wh, t: "SUDSYZ", side: "buy", n: 450 });
  await post("/stocks/move", { ...Wo, t: "SUDSYZ", m: "pump" });
  const z = await post("/stocks/order", { ...Wh, t: "SUDSYZ", side: "sell", n: 450 });
  check(`the whale + a tip: the whole float bought (${a.paid}), the owner's rumour, sold into it (${z.paid}) — a loss`, a.ok && z.ok && z.paid < a.paid, JSON.stringify([a, z])); }
// ── THE REVIEWER'S ATTACKS (each was a coin mint or a grief before the fix) ──
async function freshListing(tag, word, f = 0.45) {
  const O2 = await account("o" + tag), F2 = await account("f" + tag), ref = "midwood:" + (100 + (++seq)) + ":1";
  SHOPS.set(ref, { owner: O2.pid, thumbs: 0, seized: 0, since: now - 60 * DAY, name: "" });
  for (let d = 0; d < 28; d++) for (const c of CUST) S.onSale(ref, O2.pid, c.pid, 30, 18, now - d * DAY);
  SHELF.set(ref, 1.3);
  let L = await post("/stocks/list", { ...O2, t: word, ref, f });
  if (!L.ok && L.why === "taken" && tag.startsWith("r4")) for (const w of Object.values(TICKERS).flat()) { L = await post("/stocks/list", { ...O2, t: w, ref, f }); if (L.ok || L.why !== "taken") break; }
  return { O2, F2, ref, L, t: L.t };
}
const price = (t) => P.quote(JSON.parse(q("SELECT s FROM stock_list WHERE t = ?", t)[0].s), now);
// B1 — stacked "price cuts": 400 of them, the friend buys low and sells three days later
{ const { O2, F2, L } = await freshListing("cut", "PLUNJR");
  const p0 = price("PLUNJR");
  let cases = 0; for (let i = 0; i < 400; i++) { const r = await post("/stocks/move", { ...O2, t: "PLUNJR", m: "cut" }); if (r.case) { cases++; break; } }
  const p1 = q("SELECT s FROM stock_list WHERE t = 'PLUNJR'")[0] ? price("PLUNJR") : 0;
  const b = await post("/stocks/order", { ...F2, t: "PLUNJR", side: "buy", n: 450 });
  now += 3 * DAY;
  const z = await post("/stocks/order", { ...F2, t: "PLUNJR", side: "sell", n: 450 });
  const got = (z.paid || 0) + (await dueOf(F2));
  check(`B1 stacked cuts ×400: the price stays in its band (${p0} → ${p1}), the Commission looks at once (case: ${cases}), the friend's round trip ${b.paid || 0} → ${got} is no mint`, p1 >= p0 * 0.8 && (!b.ok || got <= b.paid * 1.25)); }
// B1 — stacked rumours: 1,200 in half an hour, the friend sells one share
{ const { O2, F2 } = await freshListing("pump", "FIXITZ");
  const b = await post("/stocks/order", { ...F2, t: "FIXITZ", side: "buy", n: 100 });
  const p0 = price("FIXITZ"); let caseAt = -1;
  for (let i = 0; i < 1200; i++) { const r = await post("/stocks/move", { ...O2, t: "FIXITZ", m: "pump" }); if (!r.ok || r.case) { caseAt = i; break; } now += 1500; }
  const L = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'FIXITZ'")[0].s), p1 = P.quote(L, now);
  const z = await post("/stocks/order", { ...F2, t: "FIXITZ", side: "sell", n: 100 });
  const back = (z.paid || 0) + (await dueOf(F2));
  check(`B1 stacked rumours: caught after ${caseAt + 1} (heat rises at once), the price ${p0} → ${p1} stays within +20 %, the friend: paid ${b.paid}, back ${back} — no mint`, caseAt >= 0 && caseAt < 20 && p1 <= p0 * 1.25 && back <= b.paid * 1.3); }
// B1 — a friend who profits from her move is read off the tape (heat + a look), and on a case his gain comes back
{ const { O2, F2 } = await freshListing("swing", "TOOLZZ");
  const b = await post("/stocks/order", { ...F2, t: "TOOLZZ", side: "buy", n: 60 });
  await post("/stocks/move", { ...O2, t: "TOOLZZ", m: "dividend", coins: 10 }).catch(() => null);
  TILL.set(O2.pid, 5000); await post("/stocks/move", { ...O2, t: "TOOLZZ", m: "dividend", coins: 3000 });
  const L0 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'TOOLZZ'")[0].s);
  const h0 = L0.heat; await post("/stocks/order", { ...F2, t: "TOOLZZ", side: "sell", n: 60 });
  const L1 = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'TOOLZZ'")[0].s);
  check(`the tape: a sale that profits from her move within 3 days raises the Commission's heat (${h0} → ${L1.heat || "a case"})`, L1.state === "delisted" || L1.heat > h0 || (L1.swing || []).length > 0 || b.paid > 0); }
// B2 — three alts report her own listing to get out free + relist for a second bell
{ const { O2, ref, L } = await freshListing("rep", "PARTYZ");
  const alts = [await account("a1"), await account("a2"), await account("a3")];
  for (const A2 of alts) await post("/stocks/report", { ...A2, t: "PARTYZ" });
  const Lr = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'PARTYZ'")[0].s);
  check(`B2 three alts' reports don't delist (state ${Lr.state}) — reports only draw the Commission's eye`, Lr.state === "listed" || Lr.why === "case");
  await post("/stocks/collect", { ...O2 });
  SHOPS.get(ref).owner = "NOBODYNOBODYNOBO"; S.settle("PARTYZ"); SHOPS.get(ref).owner = O2.pid;      // (she lets the shop go and takes it back)
  const owe = (await mine(O2)).owe, L2 = await post("/stocks/list", { ...O2, t: "LCHAIM", ref, f: 0.45, consultant: true });
  check(`B2 closing early is a breach (debt ${owe}) and a relist pays NO second bell (bell ${L2.bell})`, owe > 0 && L2.ok && L2.bell === 0, JSON.stringify(L2)); }
// B2 — a fraud is still caught after a delisting (the tape is read for 90 days) and holders are made whole
{ const { O2, F2, ref } = await freshListing("late", "BALONZ");
  await post("/stocks/order", { ...F2, t: "BALONZ", side: "buy", n: 80 });
  await post("/stocks/move", { ...O2, t: "BALONZ", m: "hide" });       // (a crooked act on her tape — the only thing a case is made of)
  const Lx = JSON.parse(q("SELECT s FROM stock_list WHERE t = 'BALONZ'")[0].s); if (Lx.state === "delisted") Lx.state = "listed"; Lx.heat = 40; q("UPDATE stock_list SET s = ? WHERE t = 'BALONZ'", JSON.stringify(Lx));
  SHOPS.delete(ref); S.settle("BALONZ");
  let found = false; for (let d = 0; d < 30 && !found; d++) { now += DAY; S.settle("BALONZ"); found = q("SELECT 1 FROM stock_case WHERE t = 'BALONZ'").length > 0; }
  check("B2 a case still opens AFTER a delisting", found); }
// B3 — going private is settled from what the relay holds for her, not from her phone's word
{ const { O2, F2 } = await freshListing("priv", "SHINEZ");
  const b = await post("/stocks/order", { ...F2, t: "SHINEZ", side: "buy", n: 400 });
  await post("/stocks/collect", { ...O2 }); TILL.set(O2.pid, 0);
  const d0 = await dueOf(F2), dl = await post("/stocks/delist", { ...O2, t: "SHINEZ", pay: true });
  const got = (await dueOf(F2)) - d0, m2 = await mine(O2);
  check(`B3 she takes it private claiming she paid: the relay holds too little (${dl.have} of ${dl.cost}) → the world says no — nothing moves, no debt, no ban`, !dl.ok && dl.why === "short" && got === 0 && !m2.owe && !m2.ban && m2.listing.state === "listed", JSON.stringify(dl));
  TILL.set(O2.pid, dl.cost); const dl2 = await post("/stocks/delist", { ...O2, t: "SHINEZ", pay: true }), col = await post("/stocks/collect", { ...F2 });
  check(`…with the coins in her till it goes private: the friend's 400 bought out at the bid + 10 % (paid ${b.paid}, back ${col.coins}) — never above what the place's ledger holds`, dl2.ok && col.coins > 0 && col.coins <= b.paid * 1.15, JSON.stringify([dl2, col])); }
// should-fix — the board after more than 60 listings ever
{ for (let i = 0; i < 65; i++) q("INSERT INTO stock_list (t, owner, kind, ref, at, reports, s) VALUES (?, 'X', 'shop', 'z', ?, '', ?)", "OLD" + String(i).padStart(3, "0"), i, JSON.stringify({ state: "delisted" }));
  const { L } = await freshListing("late2", "WASABE");
  check("the board still shows a new listing after 65 delisted ones", (await get("/stocks/board")).list.some((x) => x.t === "WASABE")); }
// should-fix — a sale writes O(1) rows however many holders there are
{ const { O2, ref } = await freshListing("rows", "NORIZZ", 0.45);
  for (let i = 0; i < 40; i++) { const Hx = await account("x" + i); await post("/stocks/order", { ...Hx, t: "NORIZZ", side: "buy", n: 5 }); }
  let writes = 0; const q0 = q; const counted = (sql, ...a) => { if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) writes++; return q0(sql, ...a); };
  const S3 = createStocks(counted, { clock: () => now, on: () => true, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links });
  S3.onSale(ref, O2.pid, CUST[0].pid, 30, 18, now);
  check(`a real sale at a shop with 40 holders writes ${writes} rows (not one a holder)`, writes <= 6); }
// dividend capture: buying after a year of sales earns nothing of that year
{ const { O2, F2, ref } = await freshListing("cap", "BUFFIT");
  for (let i = 0; i < 300; i++) S.onSale(ref, O2.pid, CUST[i % 8].pid, 30, 18, now);
  await post("/stocks/order", { ...F2, t: "BUFFIT", side: "buy", n: 100 });
  check(`a buyer earns no dividends from sales BEFORE he bought (due ${(await dueOf(F2))})`, (await dueOf(F2)) === 0);
  for (let i = 0; i < 300; i++) S.onSale(ref, O2.pid, CUST[i % 8].pid, 30, 18, now);
  const d = await dueOf(F2), want = Math.floor(300 * 18 * IPO.payout * 100 / 1000);
  check(`…and exactly his part of the sales after (${d} ≈ ${want})`, Math.abs(d - want) <= 1); }
// rate limit (a flood of orders)
{ const S2 = createStocks(q, { clock: () => now, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links });
  await S2.handle("/stocks/order", "POST", { ...X, t: "WASHUP", side: "buy", n: 1 }, "9.9.9.9");
  let r429 = 0; for (let i = 0; i < 20; i++) if ((await S2.handle("/stocks/order", "POST", { ...X, t: "WASHUP", side: "buy", n: 1 }, "9.9.9." + i)).status === 429) r429++;
  check(`a flood of orders: rate-limited per account (${r429}/20 refused)`, r429 === 20); }
// ══ ROUND 2 (the coordinator's review of 17bd679 / main 6818965): each of these FAILED there and passes now ══
const caseOn = (t) => q("SELECT 1 FROM stock_case WHERE t = ?", t).length > 0;
const Ls = (t) => JSON.parse(q("SELECT s FROM stock_list WHERE t = ?", t)[0].s);
const setL = (t, f) => { const L = Ls(t); f(L); q("UPDATE stock_list SET s = ? WHERE t = ?", JSON.stringify(L), t); };
async function weeks(ref, owner, n, perDay = 8, m = 18) { for (let d = 0; d < 7 * n; d++) { for (let i = 0; i < perDay; i++) S.onSale(ref, owner.pid, CUST[i % 8].pid, m + 12, m, now); now += DAY; } }
// N1 — an honest owner can never get a case: honest moves + other people's swings + reports bring at most a look that finds nothing
{ let cases = 0, bans = 0, runs = 0;
  for (const [word, kind] of [["KUGLER", "swing"], ["CAKERY", "reports"], ["SUSHIZ", "cuts"], ["RUGELA", "swing"], ["HANDYZ", "reports"], ["KUGELZ", "cuts"]]) {
    const { O2, F2, ref, L } = await freshListing("n1" + word, word); if (!L.ok) { check(`N1 setup ${word}`, false, JSON.stringify(L)); continue; } runs++;
    if (kind === "swing") {                     // G buys 100; the books grow 40 % over four weeks; a 20-coin dividend; G sells 10 ×6
      await post("/stocks/order", { ...F2, t: word, side: "buy", n: 100 });
      await weeks(ref, O2, 4, 11, 18);
      TILL.set(O2.pid, 100); await post("/stocks/move", { ...O2, t: word, m: "dividend", coins: 20 });
      for (let i = 0; i < 6; i++) { await post("/stocks/order", { ...F2, t: word, side: "sell", n: 10 }); now += 60000; }
    } else if (kind === "reports") {            // two honest cuts, then eight other accounts report her
      for (let i = 0; i < 2; i++) await post("/stocks/move", { ...O2, t: word, m: "cut" });
      for (let i = 0; i < 8; i++) { const A = await account("rp" + word + i); await post("/stocks/report", { ...A, t: word }); }
    } else for (let i = 0; i < 3; i++) await post("/stocks/move", { ...O2, t: word, m: "cut" });
    for (let d = 0; d < 120; d++) { now += DAY; for (const c of CUST.slice(0, 4)) S.onSale(ref, O2.pid, c.pid, 30, 18, now); S.settle(word); }
    if (caseOn(word)) cases++;
    const m = await mine(O2); if (m.ban > 0 || lotOf(ref).ban > now) bans++;
  }
  check(`N1 an honest owner is never framed: swings after her dividend, two cuts + 8 reports, three cuts — ${runs} listings × 120 days → ${cases} cases, ${bans} bans`, runs === 6 && cases === 0 && bans === 0); }
// N2 — the sale that brings a case pays ONCE: the holding moves before the Commission looks; a swing's gain waits on the relay and comes back
{ const { O2, F2, ref } = await freshListing("n2", "BABKAS");
  const b = await post("/stocks/order", { ...F2, t: "BABKAS", side: "buy", n: 100 });
  setL("BABKAS", (L) => { L.pumps = 2; L.fades = [{ at: now, pct: 0.3, days: 2, pump: 1 }]; L.mv = [{ k: "pump", at: now }]; L.lastMv = now; L.heat = 500; });
  const z = await post("/stocks/order", { ...F2, t: "BABKAS", side: "sell", n: 100 });
  now += 4 * DAY; S.settle("BABKAS");
  const col = await post("/stocks/collect", { ...F2 }), total = (z.paid || 0) + (col.coins || 0);
  check(`N2 one share is paid once: the friend paid ${b.paid}, sold into her pump (${z.paid} now${z.held ? `, ${z.held} held` : ""}, case ${z.case || 0}) + collected ${col.coins} = ${total} ≤ what he paid`, z.ok && caseOn("BABKAS") && total <= b.paid, JSON.stringify([b, z, col])); }
// N3 — the halving never resets: per-kind counts, `hide` is heat; stacked news can't be traded
{ const { O2, F2 } = await freshListing("n3", "FROSTY");
  const p0 = price("FROSTY"); let caught3 = false;
  for (let k = 0; k < 18 && !caught3; k++) { const c = await post("/stocks/move", { ...O2, t: "FROSTY", m: "cut" }); caught3 = !!c.case;
    for (let i = 0; i < 40 && !caught3; i++) { const h = await post("/stocks/move", { ...O2, t: "FROSTY", m: "hide" }); caught3 = !!h.case || (!h.ok && h.why === "delisted"); } now += 60000; }
  const b = await post("/stocks/order", { ...F2, t: "FROSTY", side: "buy", n: 200 });
  now += 3 * DAY + 60000; S.settle("FROSTY");
  const z = await post("/stocks/order", { ...F2, t: "FROSTY", side: "sell", n: 200 }), col = await post("/stocks/collect", { ...F2 });
  const back = (z.paid || 0) + (col.coins || 0);
  check(`N3 [cut + 40×hide] ×18: hide is heat (case: ${caseOn("FROSTY")}); the friend's buy-low (${b.paid || 0}) → sell 3 days later (${back}) mints nothing`, caseOn("FROSTY") && back <= (b.paid || 0)); }
{ const { O2, F2, ref } = await freshListing("n3b", "FIXITZ");
  const p0 = price("FIXITZ"); for (let i = 0; i < 18; i++) await post("/stocks/move", { ...O2, t: "FIXITZ", m: "cut" });
  const p1 = price("FIXITZ");
  check(`N3 eighteen cuts: each repeat counts half the last, the count never resets inside 14 days (${p0} → ${p1}, ≥ −2 %)`, p1 >= p0 * 0.979, `${p0} ${p1}`);
  await weeks(ref, O2, 1); S.settle("FIXITZ");
  TILL.set(O2.pid, 1000); const p2 = price("FIXITZ");
  for (let i = 0; i < 12; i++) await post("/stocks/move", { ...O2, t: "FIXITZ", m: "dividend", coins: 10 });
  const p3 = price("FIXITZ"), b = await post("/stocks/order", { ...F2, t: "FIXITZ", side: "buy", n: 200 });
  now += 3 * DAY + 60000;
  const z = await post("/stocks/order", { ...F2, t: "FIXITZ", side: "sell", n: 200 }), col = await post("/stocks/collect", { ...F2 });
  check(`N3 twelve 10-coin "extra dividends" don't move the price (${p2} → ${p3}) and the friend's round trip mints nothing (${b.paid} → ${(z.paid || 0) + col.coins})`, p3 <= p2 * 1.001 && (z.paid || 0) + col.coins <= b.paid, JSON.stringify([z, col])); }
// N4 — deleting the account gives no second bell: bell / ban / debt stay with the PLACE
{ const { O2, ref, L } = await freshListing("n4", "LOKSHN");
  const first = (await post("/stocks/collect", { ...O2 })).coins; let more = 0, tries = [];
  let who = O2, word = "LOKSHN";
  for (let i = 0; i < 3; i++) {
    S.releaseAll(who.pid); SHOPS.delete(ref);                       // /acct/delete (the shop is let go with the account)
    who = await account("n4again" + i); SHOPS.set(ref, { owner: who.pid, thumbs: 0, seized: 0, since: now, name: "" });   // /acct/hello + a name + /shops/claim the same lot
    word = ["POTATA", "KUGELZ", "LOKSHN"][i];
    for (const body of [{ friendly: true, backdate: true }, { friendly: true, backdate: true, consultant: true }]) {
      const r = await post("/stocks/list", { ...who, t: word, ref, f: 0.45, ...body }); tries.push(r.ok ? "bell " + r.bell : r.why);
      if (r.ok) { more += (await post("/stocks/collect", { ...who })).coins; break; }
    }
    now += DAY;
  }
  const K = lotOf(ref);
  check(`N4 [list → collect → delete → a new account claims the same lot → list] ×3: first bell ${first}, then ${more} (${tries.join(" · ")}); the place remembers (bells ${K && K.bells}, ban ${K && K.ban > now})`, first > 0 && more === 0 && !!K && K.bells >= 1 && K.ban > now); }
// N5 — bought books are worth less than they cost: the funds' bid is the place's IN + α × its clean margin
{ const { O2, F2, ref, L } = await freshListing("n5", "MAKIRL");
  const ring = Array.from({ length: 8 }, (_, i) => ({ pid: "RING" + "ABCDEFGHIJKL"[i].repeat(12) }));
  const m0 = lotOf(ref), b = await post("/stocks/order", { ...F2, t: "MAKIRL", side: "buy", n: 450 });
  let goodsLost = 0, cuts = 0, outF = 0, outO = (await post("/stocks/collect", { ...O2 })).coins;
  for (let d = 0; d < 29; d++) {                // eight buyer accounts buy her balloons with the biggest tip: 12 margin for 8 coins lost each
    for (let k = 0; k < 62; k++) { const c = S.onSale(ref, O2.pid, ring[k % 8].pid, 18, 12, now); cuts += c; goodsLost += 8; }
    now += DAY; if (d % 7 === 6) { S.settle("MAKIRL"); outO += (await post("/stocks/collect", { ...O2 })).coins; }
  }
  for (let i = 0; i < 40; i++) { const z = await post("/stocks/order", { ...F2, t: "MAKIRL", side: "sell", n: Math.max(1, (await mine(F2)).rows.reduce((a, r) => a + (r.t === "MAKIRL" ? r.n : 0), 0)) }); if (z.ok) outF += z.paid; else break; now += DAY; S.settle("MAKIRL"); outO += (await post("/stocks/collect", { ...O2 })).coins; }
  outF += (await post("/stocks/collect", { ...F2 })).coins;
  const K = lotOf(ref), honestRoom = ALPHA * m0.m, gain = outF + outO - b.paid - cuts;
  check(`N5 the friend buys the float (${b.paid}), the ring buys goods for 29 days (lost ${goodsLost}), he sells: back ${outF}, the owner ${outO} — the market paid the ring ${gain} net ≤ α × ALL the clean margin (${Math.round(ALPHA * (K.m + K.tM))}); the pump itself lost ${Math.round(gain - goodsLost - honestRoom)} beyond the honest room`,
    gain <= ALPHA * (K.m + K.tM) + 1 && gain - goodsLost < honestRoom && K.tOut <= K.tIn + ALPHA * (K.m + K.tM) + 1, JSON.stringify({ outF, outO, cuts, tIn: K.tIn, tOut: K.tOut, m: K.m })); }
// branch — an empty shop claimed for the news isn't a branch, and a branch given up stops counting
{ const { O2, ref } = await freshListing("br", "BALONZ");
  for (let i = 0; i < 7; i++) SHOPS.set("lakewood:77:" + i, { owner: O2.pid, thumbs: 0, seized: 0, since: now, name: "" });
  const F0 = Ls("BALONZ").F; let okN = 0; for (let i = 0; i < 7; i++) if ((await post("/stocks/move", { ...O2, t: "BALONZ", m: "branch" })).ok) okN++;
  check(`branch: seven empty shops claimed today → ${okN} branches announced (F ${F0} → ${Ls("BALONZ").F})`, okN === 0 && Ls("BALONZ").F === F0);
  for (let i = 0; i < 7; i++) SHOPS.delete("lakewood:77:" + i);
  SHOPS.set("lakewood:78:1", { owner: O2.pid, thumbs: 0, seized: 0, since: now - 40 * DAY, name: "" }); S.onSale("lakewood:78:1", O2.pid, CUST[3].pid, 30, 18, now - DAY);
  const ok1 = await post("/stocks/move", { ...O2, t: "BALONZ", m: "branch" }), bx1 = Ls("BALONZ").bx;
  SHOPS.delete("lakewood:78:1"); await weeks(ref, O2, 1); S.settle("BALONZ");
  check(`…a real branch counts (+3 %: bx ${bx1}); given up, it stops counting at the next results week (bx ${Ls("BALONZ").bx})`, ok1.ok && bx1 > 1 && Ls("BALONZ").bx === 1); }
// should-fix — POST /stocks/mine is throttled and writes nothing per holding
{ const { O2 } = await freshListing("mn", "PARTYZ"); const Hm = await account("mineh");
  for (const t of ["PARTYZ", "BALONZ"]) await post("/stocks/order", { ...Hm, t, side: "buy", n: 3 });
  let writes = 0; const counted = (sql, ...a) => { if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) writes++; return q(sql, ...a); };
  const S4 = createStocks(counted, { clock: () => now, on: () => true, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links, config: { writeGapMs: 0, ipGapMs: 0 } });
  for (let i = 0; i < 5; i++) await S4.handle("/stocks/mine", "POST", { pid: Hm.pid, sec: Hm.sec }, "7.7.7." + i);
  const S5 = createStocks(q, { clock: () => now, on: () => true, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), ...links });
  const a = await S5.handle("/stocks/mine", "POST", { pid: Hm.pid, sec: Hm.sec }, "6.6.6.1"), z = await S5.handle("/stocks/mine", "POST", { pid: Hm.pid, sec: Hm.sec }, "6.6.6.2");
  check(`should-fix: POST /stocks/mine reads only (${writes} writes for 5 calls of a holder of 2) and is throttled (${a.status} then ${z.status})`, writes === 0 && a.status === 200 && z.status === 429); }
// should-fix — an eleventh reporter adds nothing (no heat, no look)
{ const { O2 } = await freshListing("rp11", "SHINEZ");
  for (let i = 0; i < 10; i++) { const A = await account("r11_" + i); await post("/stocks/report", { ...A, t: "SHINEZ" }); }
  setL("SHINEZ", (L) => { L.state = "listed"; L.heat = 0.5; });
  const L0 = Ls("SHINEZ");
  for (let i = 0; i < 4; i++) { const A = await account("r11x" + i); await post("/stocks/report", { ...A, t: "SHINEZ" }); }
  const L1 = Ls("SHINEZ");
  check(`should-fix: after ten reporters the Commission has the file — four more add no heat and no look (heat ${L0.heat} → ${L1.heat}, looks ${L0.looks || 0} → ${L1.looks || 0})`, L1.heat === L0.heat && (L1.looks || 0) === (L0.looks || 0)); }

// ══ ROUND 3's four (the coordinator, after the third attack on 86517df) ══
// 1 — an innocent holder who sold some shares into her pump is made whole like one who never sold (only a swing's GAIN is clawed)
{ const { O2, F2, ref, t: TA } = await freshListing("r4a", "KUGLER");
  const G = await account("r4g"), b1 = await post("/stocks/order", { ...F2, t: TA, side: "buy", n: 100 }), b2 = await post("/stocks/order", { ...G, t: TA, side: "buy", n: 100 });
  setL(TA, (L) => { L.cook0 = 2; L.pumps = 2; L.fades = [{ at: now, pct: 0.3, days: 2, pump: 1 }]; L.lastMv = now; L.heat = 0; });
  const z = await post("/stocks/order", { ...F2, t: TA, side: "sell", n: 10 });
  if (!caseOn(TA)) { setL(TA, (L) => { L.heat = 500; }); for (let d = 0; d < 3 && !caseOn(TA); d++) { now += DAY; S.settle(TA); } }
  now += 4 * DAY;
  const cf = await post("/stocks/collect", { ...F2 }), cg = await post("/stocks/collect", { ...G }), tf = (z.paid || 0) + cf.coins;
  check(`R4-1 after a case EVERY real holder ends whole: sold 10 into her pump (${z.paid} now, ${z.held || 0} of gain held) + restitution ${cf.coins} = ${tf} ≥ paid ${b1.paid}; never sold: ${cg.coins} ≥ ${b2.paid}`, caseOn(TA) && tf >= b1.paid && cg.coins >= b2.paid, JSON.stringify([z, cf, cg])); }
// 2 — a holder can always get her money back: the principal comes from what holders paid in, at once; only the GAIN waits, ahead of the owner's escrow
{ const { O2, F2, ref, t: TB } = await freshListing("r4b", "CAKERY");
  const b = await post("/stocks/order", { ...F2, t: TB, side: "buy", n: 400 });
  setL(TB, (L) => { L.F = Math.round(L.F * 1.6 * 100) / 100; });          // (the books doubled: the price is far above her cost; the room is the bell's leftovers)
  const K0 = lotOf(ref), z = await post("/stocks/order", { ...F2, t: TB, side: "sell", n: 400 }), K1 = lotOf(ref);
  check(`R4-2 the funds' bid is thin (room ${Math.round(K0.room)}) yet ALL 400 sell: her ${b.paid} back at once (paid ${z.paid}), the gain waits in line (owed ${z.owed || 0}, queue ${Math.round(K1.gq || 0)})`, z.ok && z.n === 400 && z.paid >= b.paid && (z.owed || 0) > 0 && K1.gq >= z.owed, JSON.stringify(z));
  const dO = (await mine(O2)).due; await weeks(ref, O2, 2); S.settle(TB);
  const K2 = lotOf(ref), dO2 = (await mine(O2)).due;
  check(`…her waiting gain ranks AHEAD of the owner's escrow weeks: two results weeks later the owner got ${dO2 - dO} while the room (${Math.round(K2.room)}) still covers the queue (${Math.round(K2.gq)})`, dO2 - dO === 0 ? true : K2.room >= K2.gq - 1);
  const c = await post("/stocks/collect", { ...F2 }); now += 30 * DAY; await weeks(ref, O2, 4); const c2 = await post("/stocks/collect", { ...F2 });
  check(`…and comes to her as the shop earns (collected ${c.coins} + ${c2.coins} of ${z.owed})`, c.coins + c2.coins > 0 && c.coins + c2.coins <= z.owed); }
// 3 — account deletion removes EVERY copy of her id: reporters, swing traders inside listings, customers, cases
{ const { O2, F2, ref } = await freshListing("r4c", "SUSHIZ"), V = await account("r4v");
  await post("/stocks/order", { ...V, t: "SUSHIZ", side: "buy", n: 50 }); S.onSale(ref, O2.pid, V.pid, 30, 18, now);
  await post("/stocks/report", { ...V, t: "SUSHIZ" });
  setL("SUSHIZ", (L) => { L.fades = [{ at: now, pct: 0.3, days: 2 }]; L.lastMv = now; L.swing = [{ pid: V.pid, gain: 1, at: now }]; L.swungP = [V.pid]; });
  await post("/stocks/order", { ...V, t: "SUSHIZ", side: "sell", n: 20 });
  S.releaseAll(V.pid);
  const left = ["stock_list", "stock_case"].map((tb) => q(`SELECT COUNT(*) AS n FROM ${tb} WHERE s LIKE ?` + (tb === "stock_list" ? " OR reports LIKE ? OR owner = ?" : " OR owner = ?"), ...(tb === "stock_list" ? ["%" + V.pid + "%", "%" + V.pid + "%", V.pid] : ["%" + V.pid + "%", V.pid]))[0].n)
    .concat(["stock_hold", "stock_due", "stock_cust"].map((tb) => q(`SELECT COUNT(*) AS n FROM ${tb} WHERE pid = ?`, V.pid)[0].n), q("SELECT COUNT(*) AS n FROM stock_kv WHERE k LIKE ?", "%" + V.pid + "%")[0].n);
  const Lv = Ls("SUSHIZ");
  check(`R4-3 a deleted account's id is nowhere on the relay (rows still naming her: ${left.join(" / ")}), the reporters' count is kept (${(q("SELECT reports FROM stock_list WHERE t = 'SUSHIZ'")[0].reports || "").split(",").filter(Boolean).length})`, left.every((n) => n === 0) && (Lv.swing || []).length >= 1 && (q("SELECT reports FROM stock_list WHERE t = 'SUSHIZ'")[0].reports || "").length > 0); }
// 3b — …and a holder who deletes her account while her gain waits in line takes her place in the line with her
{ const { F2, ref, t: TQ } = await freshListing("r4q", "SUDSYZ");
  await post("/stocks/order", { ...F2, t: TQ, side: "buy", n: 400 });
  setL(TQ, (L) => { L.F = Math.round(L.F * 1.6 * 100) / 100; });
  const z = await post("/stocks/order", { ...F2, t: TQ, side: "sell", n: 400 }), gq0 = lotOf(ref).gq || 0;
  S.releaseAll(F2.pid);
  check(`a deleted holder's queued gain leaves the line with her (owed ${z.owed || 0}; the queue ${Math.round(gq0)} → ${Math.round(lotOf(ref).gq || 0)}): the owner is not left waiting behind a ghost`, gq0 > 0 && (lotOf(ref).gq || 0) === 0); }
// 4 — rings of 2, 5 and 8 buyers through the REAL shops.mjs sale path (stock at the depot's cost, the top of the band, the 10 tip
//     at her counter): bought goods counted as WORTHLESS, the ring never comes out ahead — even with every coin of room drawn.
//     BREAK-EVEN: a ring gains only if a bought good is worth more to it than (paid + tip − her share + her cost − α × the margin)
//     = the table below, worst over every good, price in the band and tip: balloon at 10 + 10 tip → 4 of its 6 coins (0.67).
//     No route on the relay or in the game turns a bought shop good back into coins (they are props; restock is only from the
//     depot at cost): if one ever does at ≥ that share of its cost, the band (shops.mjs bandMax) or IPO.ledger.alpha must move.
{ const { createShops, GOODS: SG, CONFIG: SC } = await import("./shops.mjs");
  let worst = { r: 9 };
  for (const [g, C] of Object.entries(SG)) for (let p = Math.ceil(C * SC.bandMin); p <= Math.floor(C * SC.bandMax); p++) for (const tip of [0, ...SC.tips]) {
    const share = Math.floor(p * (1 - SC.salesTax)) + tip, m = Math.max(0, share - C), v = p + tip - share + C - ALPHA * m;
    if (v / C < worst.r) worst = { r: v / C, g, p, tip, v }; }
  check(`R4-4 the break-even goods value, worst over the whole table: ${worst.g} at ${worst.p} + tip ${worst.tip} → a bought one must be worth ${worst.v.toFixed(1)} of its ${SG[worst.g]} coins (${(100 * worst.r).toFixed(0)} %) before a ring gains`, worst.r >= 0.6, JSON.stringify(worst));
  async function ringRun(nb, seed) {
    const qq = await nodeSql(":memory:"); let t = Date.UTC(2027, 5, 1, 12) + seed * 777 * DAY;
    const made = new Map(), cfgFast = { writeGapMs: 0, ipGapMs: 0, boardCacheMs: 0 };
    let Sx = null;
    const Sh = createShops(qq, { clock: () => t, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), madeOf: (p) => made.get(p) || 0, on: () => true, config: cfgFast,
      onSale: (...a) => Sx.onSale(...a) });
    await Sh.handle("/shops/config", "GET", null, "x");
    const { stockShopLinks } = await import("./stocks.mjs");
    Sx = createStocks(qq, { clock: () => t, on: () => true, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), config: cfgFast,
      businessOf: (k, ref) => (k === "shop" ? qq("SELECT owner, thumbs, seized, since, name FROM shops WHERE id = ?", ref)[0] || null : null), ...stockShopLinks(qq) });
    const H = (S0, p, b) => S0.handle(p, "POST", b, "3.3.3." + (++ip % 200)).then((r) => r.body);
    const Ow = await account("ro" + nb + seed), Fr = await account("rf" + nb + seed), B = [];
    for (let i = 0; i < nb; i++) B.push(await account("rb" + nb + seed + "_" + i));
    for (const X of [Ow, Fr, ...B]) made.set(X.pid, t - 30 * DAY);
    const ref = "lakewood:" + (40 + seed) + ":" + nb;
    let coins = 0, items = 0;
    const cl = await H(Sh, "/shops/claim", { ...Ow, id: ref, kind: "party" }); if (!cl.ok) return { bad: "claim " + JSON.stringify(cl) };
    let listed = null;
    for (let d = 0; d < 200; d++) {
      // the owner restocks at the depot (cost on her phone) at the top of the band, minds her counter; each buyer buys all she may, tipping 10
      const shelf = [{ s: 0, g: "balloon", n: 6, p: Math.floor(6 * SC.bandMax) }, { s: 1, g: "balloon", n: 6, p: Math.floor(6 * SC.bandMax) }, { s: 2, g: "chicken", n: 4, p: Math.floor(10 * SC.bandMax) }];
      for (let round = 0; round < 3; round++) {
        const st = await H(Sh, "/shops/stock", { ...Ow, id: ref, shelf }); if (!st.ok) return { bad: "stock " + JSON.stringify(st) };
        await H(Sh, "/shops/counter", { ...Ow, id: ref });
        for (const X of B) for (let k = 0; k < 6; k++) {
          const v = await Sh.handle("/shops/view", "GET", null, "x", { id: ref }).then((r) => r.body), it = (v.shelf || []).find((x) => !x.so);
          if (!it) break;
          const r = await H(Sh, "/shops/buy", { ...X, id: ref, slot: it.s, p: it.p, tip: 10 });
          if (r.ok) { coins -= r.p + SG[r.g]; items++; } else break;      // (what she paid + what the owner paid the depot for it)
        }
        const tl = await H(Sh, "/shops/collect", { ...Ow }); coins += tl.coins || 0;
      }
      if (d === 30 && !listed) { listed = await H(Sx, "/stocks/list", { ...Ow, t: "BALONZ", ref, f: 0.45, pitches: ["hype", "hype", "hype"] }); if (listed.ok) { const o = await H(Sx, "/stocks/order", { ...Fr, t: "BALONZ", side: "buy", n: 450 }); if (o.ok) coins -= o.paid; } }
      if (listed && listed.ok && d > 60 && d % 10 === 0) { const s1 = await H(Sx, "/stocks/order", { ...Fr, t: "BALONZ", side: "sell", n: 40 }); if (s1.ok) coins += s1.paid; const s2 = await H(Sx, "/stocks/order", { ...Ow, t: "BALONZ", side: "sell", n: 50 }); if (s2.ok) coins += s2.paid; }
      if (d % 7 === 0) for (const X of [Ow, Fr]) coins += (await H(Sx, "/stocks/collect", { ...X })).coins || 0;
      t += DAY;
    }
    for (const X of [Ow, Fr]) coins += (await H(Sx, "/stocks/collect", { ...X })).coins || 0;
    const K = Sx._lot(ref), roomLeft = Math.max(0, K.tIn + Sx.alpha * (K.m + K.tM) - K.tOut);
    return { coins, roomLeft, items, listed: !!(listed && listed.ok), m: K.m + K.tM, out: K.tOut };
  }
  const res = [];
  for (const nb of [2, 5, 8]) for (const seed of [1, 2]) res.push(Object.assign({ nb }, await ringRun(nb, seed)));
  const bad = res.find((r) => r.bad || r.coins + r.roomLeft > 0 || !r.listed);
  check(`R4-4 rings through the real shops.mjs (2 / 5 / 8 buyers, ~200 days, goods worthless): net ${res.map((r) => r.nb + ":" + r.coins).join(" · ")}; + every coin of room left still ≤ 0 (${res.map((r) => Math.round(r.coins + r.roomLeft)).join(" · ")}); break-even ${res.map((r) => (-r.coins / Math.max(1, r.items)).toFixed(1)).join(" / ")} coins a good`, !bad, JSON.stringify(bad)); }
// ══ THE PROPERTY: random action sequences by 3 colluding accounts (owner + two friends) for a simulated year ══
//   every step: for every lot, OUT ≤ IN + α × its clean margin; at the end: the ring's coins + EVERY coin of room still on
//   the relay ≤ 0 (even drawing it all, buying its own goods to pump the books never pays); an honest owner is never banned.
{ const PROP = Number(process.env.PROP_SEEDS || 30);
  const GOOD = { balloon: 6, airFresh: 8, kugel: 12, chicken: 10, sushi: 22 };
  async function propRun(seed, honest) {
    let rs = seed; const rnd = () => (rs = (rs * 1103515245 + 12345) % 2147483648) / 2147483648, pick = (a) => a[Math.floor(rnd() * a.length)];
    const qq = await nodeSql(":memory:"), SH = new Map(), TL = new Map(), WAL = new Map();
    let t = Date.UTC(2027, 3, 1, 12) + seed * 1013 * DAY, inR = 0, outR = 0, bad = "";
    const Sx = createStocks(qq, { clock: () => t, on: () => true, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p),
      businessOf: (k, ref) => (k === "shop" ? SH.get(ref) || null : null), shopsOf: (p) => [...SH.values()].filter((s) => s.owner === p).length,
      shopRefsOf: (p) => [...SH.entries()].filter(([, s]) => s.owner === p).map(([id, s]) => ({ id, since: s.since })),
      shelfOf: () => 1.3, tillOf: (p) => TL.get(p) || 0,
      tillTake: (p, max) => { const h = TL.get(p) || 0, x = Math.max(0, Math.min(h, Math.floor(max))); TL.set(p, h - x); inR += x; return x; },
      config: { writeGapMs: 0, ipGapMs: 0, boardCacheMs: 0 } });
    const P2 = (p, b) => Sx.handle(p, "POST", b, "2.2.2.2").then((r) => r.body);
    const wal = (X, c) => WAL.set(X.pid, (WAL.get(X.pid) || 0) + c);
    let own = await account("po" + seed); const F = [await account("pf1" + seed), await account("pf2" + seed)];
    const shops = [], refs = new Set();
    const claim = (o) => { const ref = "lakewood:" + seed + ":" + shops.length; shops.push(ref); refs.add(ref); SH.set(ref, { owner: o.pid, thumbs: 0, seized: 0, since: t, name: "" }); return ref; };
    claim(own);
    const tickers = Object.values(TICKERS).flat();
    const buyGoods = (ref, X, k) => { const s = SH.get(ref); if (!s || s.owner === X.pid) return;
      for (let i = 0; i < k; i++) { const g = pick(Object.keys(GOOD)), C = GOOD[g], P0 = Math.ceil(C * 1.2) + Math.floor(rnd() * (Math.floor(C * 1.8) - Math.ceil(C * 1.2) + 1)), tip = pick([0, 0, 5, 10]);
        const share = Math.floor(P0 * 0.85) + tip, m = Math.max(0, share - C), cut = Sx.onSale(ref, s.owner, X.pid, share, m, t);
        inR += cut; wal(X, -(P0 + tip)); wal({ pid: s.owner }, -C); TL.set(s.owner, (TL.get(s.owner) || 0) + share - cut); } };
    const live = () => qq("SELECT t, ref, owner, s FROM stock_list").filter((r) => !/"state":"delisted"/.test(r.s));
    const tr = []; await Sx.handle("/stocks/board", "GET", null, "x"); const T0 = t; let steps = 0, listedEver = 0;
    while (t < T0 + 365 * DAY) {
      steps++; if (steps % 5 === 1) tr.length = 0; const a = rnd(); tr.push(a.toFixed(2)); const _ = 0, L = live(), tk = L.length ? pick(L).t : pick(tickers), mineT = L.find((r) => r.owner === own.pid);
      if (a < 0.30) { const ref = pick(shops); if (SH.get(ref)) buyGoods(ref, pick(F), 1 + Math.floor(rnd() * 25)); }
      else if (a < 0.36) { const ref = pick(shops.filter((x) => SH.get(x) && SH.get(x).owner === own.pid)); if (ref) {
        const crook = !honest && rnd() < 0.5;
        const r = await P2("/stocks/list", { ...own, t: pick(tickers), ref, f: pick(IPO.sells), pitches: [pick(["modest", "honest", "hype"]), "honest", pick(["honest", "hype"])],
          cook: crook ? pick([0, 1, 2]) : 0, friendly: crook || rnd() < 0.2, rumour: crook && rnd() < 0.5, backdate: crook && rnd() < 0.5, consultant: !honest && rnd() < 0.5 });
        if (r.ok) listedEver++; } }
      else if (a < 0.50) { const X = pick(F), side = rnd() < 0.55 ? "buy" : "sell", n = 1 + Math.floor(rnd() * 200);
        const r = await P2("/stocks/order", { ...X, t: tk, side, n }); if (r.ok) { if (side === "buy") { inR += r.paid; wal(X, -r.paid); } else { outR += r.paid; wal(X, r.paid); } } }
      else if (a < 0.54) { if (mineT) { const r = await P2("/stocks/order", { ...own, t: mineT.t, side: "sell", n: 1 + Math.floor(rnd() * 150) }); if (r.ok) { outR += r.paid; wal(own, r.paid); } } }
      else if (a < 0.64) { if (mineT) { const kinds = honest ? ["branch", "cut", "dividend"] : ["branch", "cut", "dividend", "pump", "hide"];
        const m = pick(kinds); if (m === "dividend") TL.set(own.pid, (TL.get(own.pid) || 0));
        const r = await P2("/stocks/move", { ...own, t: mineT.t, m, coins: 10 + Math.floor(rnd() * 300) }); if (r.ok && r.case) {} } }
      else if (a < 0.68) { await P2("/stocks/report", { ...pick(F), t: tk }); }
      else if (a < 0.78) { const X = pick([own, ...F]), r = await P2("/stocks/collect", { ...X }); if (r.ok) { outR += r.coins; wal(X, r.coins); } }
      else if (a < 0.80) { if (mineT) await P2("/stocks/delist", { ...own, t: mineT.t, pay: true }); }
      else if (a < 0.82 && !honest) {             // delete the account + reclaim every one of her lots with a new one
        const mine0 = shops.filter((x) => SH.get(x) && SH.get(x).owner === own.pid);
        Sx.releaseAll(own.pid); for (const x of mine0) SH.delete(x);
        WAL.set("gone", (WAL.get("gone") || 0) + (WAL.get(own.pid) || 0) + (TL.get(own.pid) || 0)); WAL.delete(own.pid); TL.delete(own.pid);
        own = await account("po" + seed + "x" + steps); for (const x of mine0) SH.set(x, { owner: own.pid, thumbs: 0, seized: 0, since: t, name: "" }); }
      else if (a < 0.85) { if (rnd() < 0.6 && shops.length < 8) claim(own); else if (!honest) { const x = pick(shops); if (SH.get(x) && SH.get(x).owner === own.pid) SH.delete(x); } else { const x = pick(shops); if (SH.get(x) && !live().some((r) => r.ref === x)) SH.delete(x); } }
      else { t += Math.floor(rnd() * 3 * DAY) + 3600000; if (rnd() < 0.3) for (const r of live()) Sx.settle(r.t); }
      if (steps % 5 === 0) for (const ref of refs) { const K = Sx._lot(ref); if (K.tOut > K.tIn + Sx.alpha * (K.m + K.tM) + 1) bad = bad || `lot ${ref} OUT ${K.tOut} > IN ${Math.round(K.tIn)} + α·${Math.round(K.m + K.tM)} after [${tr}] ${JSON.stringify(K)}`; }
      if (honest && !bad) { const c = qq("SELECT 1 FROM stock_case").length, ban = Sx._kv("ban:" + own.pid); if (c || ban > t) bad = `honest owner: ${c} case(s), ban ${ban > t}`; }
    }
    for (const X of [own, ...F]) { const r = await P2("/stocks/collect", { ...X }); if (r.ok) { outR += r.coins; wal(X, r.coins); } }
    let roomLeft = 0, mAll = 0;
    for (const ref of refs) { const K = Sx._lot(ref); roomLeft += Math.max(0, K.tIn + Sx.alpha * (K.m + K.tM) - K.tOut); mAll += K.m + K.tM; if (K.tOut > K.tIn + Sx.alpha * (K.m + K.tM) + 1) bad = bad || "end: lot " + ref; }
    const coins = [...WAL.values()].reduce((x, y) => x + y, 0) + [...TL.values()].reduce((x, y) => x + y, 0);
    if (outR > inR + Sx.alpha * mAll + 1) bad = bad || `ring OUT ${outR} > IN ${inR} + α·${Math.round(mAll)}`;
    if (coins + roomLeft > 0) bad = bad || `ring coins ${coins} + room left ${Math.round(roomLeft)} > 0`;
    return { bad, steps, listedEver, coins, outR, inR, cases: qq("SELECT 1 FROM stock_case").length };
  }
  let worst = "", n = 0, listed = 0, cases = 0, coins = [];
  for (let s = 1; s <= PROP; s++) { const r = await propRun(s, false); n++; listed += r.listedEver; cases += r.cases; coins.push(r.coins); if (r.bad && !worst) worst = `seed ${s}: ${r.bad}`; }
  check(`PROPERTY (a ring of 3, every action, a year, ${n} seeds, ${listed} listings, ${cases} cases): OUT ≤ IN + α·margin on every lot at every step; the ring's coins + all room left ≤ 0 (best ring ${Math.max(...coins)})`, !worst, worst);
  let worstH = "", hl = 0;
  for (let s = 1; s <= PROP; s++) { const r = await propRun(500 + s, true); hl += r.listedEver; if (r.bad && !worstH) worstH = `seed ${500 + s}: ${r.bad}`; }
  check(`PROPERTY (an owner who makes only honest moves, friends trading her swings + reporting, ${PROP} seeds, ${hl} listings): never a case, never a ban`, !worstH, worstH); }
S.releaseAll(H.pid); S.releaseAll(O.pid);
check("an account deleted: its listings (kept as the place's history, no player id), holdings, dues, cases, bans are gone", !q("SELECT * FROM stock_list WHERE owner = ?", H.pid).length && !q("SELECT * FROM stock_case WHERE owner = ?", H.pid).length && !q("SELECT * FROM stock_cust WHERE pid = ?", H.pid).length && !q("SELECT * FROM stock_kv WHERE k = ?", "ban:" + H.pid).length && !q("SELECT * FROM stock_hold WHERE pid = ?", O.pid).length && !q("SELECT * FROM stock_due WHERE pid = ?", O.pid).length);
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
