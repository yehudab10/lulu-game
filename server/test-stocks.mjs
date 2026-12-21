// Tests for 📈 players going public (stocks.mjs) — the module on node:sqlite in memory (the same code the worker runs).
//   node server/test-stocks.mjs        (never touches production)
import { createStocks } from "./stocks.mjs";
import { nodeSql } from "./accounts.mjs";
import { WORLD } from "./world.mjs";

let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
let seq = 0;
const pid = () => Array.from({ length: 16 }, (_, i) => B32[(seq * 7 + i * 13 + 3) % 32]).join("") + "", sec = () => ("s" + (++seq)).padEnd(32, "x");
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
const SECH = new Map(), NAMES = new Map();
async function account(name) { seq++; const X = { pid: pid(), sec: sec() }; SECH.set(X.pid, await sha(X.sec)); NAMES.set(X.pid, name); return X; }
const SHOPS = new Map();          // ref → { owner, thumbs, seized }
let now = Date.UTC(2027, 0, 4, 15), on = true;

console.log("▶ stocks — players go public (in memory)");
check("the kill switch ships OFF (world.mjs › WORLD.stocks = 0)", WORLD.stocks === 0, JSON.stringify(WORLD));
const q = await nodeSql(":memory:");
const S = createStocks(q, { clock: () => now, on: () => on, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), businessOf: (kind, ref) => (kind === "shop" ? SHOPS.get(ref) || null : null), config: { writeGapMs: 0, ipGapMs: 0 } });
const post = (p, b, ip = "1.1.1.1") => S.handle(p, "POST", b, ip).then((r) => r.body);
const get = (p, qs = {}) => S.handle(p, "GET", null, "1.1.1.1", qs).then((r) => r.body);

on = false;
check("off: /stocks/config says off, a write is refused", (await get("/stocks/config")).off === 1 && (await S.handle("/stocks/list", "POST", {}, "x")).status === 503);
on = true;
const H = await account("Her"), O = await account("Oth"), X = await account("Xx");
SHOPS.set("mw:shop1", { owner: H.pid, thumbs: 5, seized: false });
SHOPS.set("mw:shop2", { owner: O.pid, thumbs: 0, seized: false });
check("a stranger can't write", (await S.handle("/stocks/list", "POST", { pid: H.pid, sec: "nope".padEnd(32, "y"), t: "PICKLE", kind: "shop", ref: "mw:shop1" }, "x")).status === 403);
check("a ticker is six letters", (await post("/stocks/list", { ...H, t: "PICK", kind: "shop", ref: "mw:shop1" })).why === "ticker");
check("…and never one of the game's own", (await post("/stocks/list", { ...H, t: "KUMQAT", kind: "shop", ref: "mw:shop1" })).why === "ticker");
check("only HER OWN business can go public", (await post("/stocks/list", { ...H, t: "PICKLE", kind: "shop", ref: "mw:shop2" })).why === "mine");
const L1 = await post("/stocks/list", { ...H, t: "pickle", kind: "shop", ref: "mw:shop1" });
check(`her shop goes public as PICKLE (${JSON.stringify(L1)})`, L1.ok && L1.t === "PICKLE");
check("one listing an account", (await post("/stocks/list", { ...H, t: "BRINEY", kind: "shop", ref: "mw:shop1" })).why === "cap");
check("a ticker can't be taken twice", (await post("/stocks/list", { ...O, t: "PICKLE", kind: "shop", ref: "mw:shop2" })).why === "taken");
const b = await get("/stocks/board");
check(`the board: one listing, its owner's username, a price + a week (${JSON.stringify(b.list[0])})`, b.list.length === 1 && b.list[0].o === "Her" && b.list[0].price > 0 && b.list[0].week.length === 7);
check("the board is the same for everyone and cached (a minute)", JSON.stringify((await get("/stocks/board")).list) === JSON.stringify(b.list));
check("the owner can't trade her own listing", (await post("/stocks/order", { ...H, t: "PICKLE", side: "buy", n: 1 })).why === "own");
const o1 = await post("/stocks/order", { ...O, t: "PICKLE", side: "buy", n: 3 });
check(`another player buys 3 at the ask + a fee (${JSON.stringify(o1)})`, o1.ok && o1.paid > 3 * o1.price - 1 && o1.fee >= 1);
check("…the board knows nothing of the coins; the owner's records get nothing", JSON.stringify(Object.keys((await get("/stocks/mine", { pid: H.pid })))) === '["rows","listing"]' && (await get("/stocks/mine", { pid: H.pid })).rows.length === 0);
{ const big = await post("/stocks/order", { ...X, t: "PICKLE", side: "buy", n: 200 });
  check(`no hold limit: a big order fills, every share dearer (avg ${big.price} vs ${o1.price}; deep ${big.deep})`, big.ok && big.price > o1.price * 1.05 && big.deep);
  const back = await post("/stocks/order", { ...X, t: "PICKLE", side: "sell", n: 200 });
  check(`…and selling it back walks the bids down — a whale's round trip loses (${big.paid} → ${back.paid})`, back.ok && back.paid < big.paid * 0.9); }
check("can't sell more than held", (await post("/stocks/order", { ...O, t: "PICKLE", side: "sell", n: 4 })).why === "shares");
const o2 = await post("/stocks/order", { ...O, t: "PICKLE", side: "sell", n: 3 });
check(`sell 3 at the bid − a fee: a round trip loses (${o1.paid} → ${o2.paid})`, o2.ok && o2.paid < o1.paid && (await get("/stocks/mine", { pid: O.pid })).rows.length === 0);
const p0 = S.priceOf({ t: "PICKLE", kind: "shop", ref: "mw:shop1" }, now);
SHOPS.get("mw:shop1").seized = true;
check(`the shop seized → the price falls (${p0} → ${S.priceOf({ t: "PICKLE", kind: "shop", ref: "mw:shop1" }, now)})`, S.priceOf({ t: "PICKLE", kind: "shop", ref: "mw:shop1" }, now) < p0 * 0.75);
await post("/stocks/report", { ...O, t: "PICKLE" }); await post("/stocks/report", { ...O, t: "PICKLE" });
const W = await account("Ww"); await post("/stocks/report", { ...X, t: "PICKLE" });
const rp = await post("/stocks/report", { ...W, t: "PICKLE" });
check("three different accounts report a ticker → delisted", rp.removed === true && (await get("/stocks/board")).list.length >= 0 && !(q("SELECT * FROM stock_list WHERE t = 'PICKLE'")[0]));
SHOPS.get("mw:shop1").seized = false;
await post("/stocks/list", { ...H, t: "BRINEY", kind: "shop", ref: "mw:shop1" });
await post("/stocks/order", { ...O, t: "BRINEY", side: "buy", n: 1 });
S.releaseAll(H.pid); S.releaseAll(O.pid);
check("an account deleted: its listing + its holdings are gone", !q("SELECT * FROM stock_list WHERE owner = ?", H.pid).length && !q("SELECT * FROM stock_hold WHERE pid = ?", O.pid).length);
const S2 = createStocks(q, { clock: () => now, sechOf: (p) => SECH.get(p), nameOf: (p) => NAMES.get(p), businessOf: () => null });
await S2.handle("/stocks/order", "POST", { ...X, t: "NOPEZZ", side: "buy", n: 1 }, "9.9.9.9");
check("writes are rate-limited per account", (await S2.handle("/stocks/order", "POST", { ...X, t: "NOPEZZ", side: "buy", n: 1 }, "9.9.9.8")).status === 429);
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
