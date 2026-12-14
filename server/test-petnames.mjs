// Tests for 🐾 typed pet names (petnames.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-petnames.mjs        (starts local-relay.js on a private port; never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { check as fineName } from "../3d/js/features/accounts/rules.js";
import { NAME_WHY, NAME_MAX } from "../3d/js/features/pets/rules.js";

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
// (a random tail now and then spells something the username filter refuses — "staff", a rude word — and the test then
//  failed for no reason: draw again until the game's own filter says the name is fine)
const uniq = (b) => { for (;;) { const n = (b + Array.from({ length: 6 }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("")).slice(0, 15); if (!fineName(n)) return n; } };
async function account(tag, named = true) {
  const X = { pid: pid(), sec: sec() };
  await post("/acct/hello", X);
  if (named) { const r = await post("/acct/name", { ...X, name: uniq("Zz" + tag) }); X.ok = !!(r.j && r.j.ok); }
  return X;
}
const ticket = async (X, room, rid) => (await post("/acct/ticket", { ...X, room, rid })).j.t;
const seen = async (room, rid, t, no) => (await post("/pets/names", { q: [[room, rid, t, no]] })).j.n[0];

const relay = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(PORT), ACCT_FAST: "1" }, stdio: ["ignore", "pipe", "pipe"] });
try {
  for (let k = 0; k < 40; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  console.log("▶ typed pet names (local relay)");
  const cfg = await get("/pets/config");
  check("GET /pets/config: the knobs", cfg.st === 200 && cfg.j.cfg.max === NAME_MAX && cfg.j.cfg.reportsToDrop === 3, JSON.stringify(cfg.j));
  const H = await account("her"), O = await account("oth"), N = await account("non", false);
  check("two accounts with usernames", H.ok && O.ok);
  const tH = await ticket(H, "LOBBY", "h1");

  let r = await post("/pets/name", { ...N, no: 1, name: "Kugel" });
  check("no username → no typed pet name", r.st === 403);
  r = await post("/pets/name", { pid: H.pid, sec: sec(), no: 1, name: "Kugel" });
  check("a wrong secret is nobody", r.st === 403);
  r = await post("/pets/name", { ...H, no: 1, name: "Shithead" });
  check(`a rude name is refused in the filter's words ("${r.j.w}")`, r.j.ok === false && r.j.why === "text" && r.j.w === NAME_WHY.rude, JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 1, name: "x".repeat(NAME_MAX + 1) });
  check("too long: refused", r.j.ok === false && r.j.why === "text" && r.j.w === NAME_WHY.long, JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 1, name: "<b>Rex</b>" });
  check("markup characters: refused", r.j.ok === false && r.j.why === "text" && r.j.w === NAME_WHY.chars, JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 1, name: " Rex " });
  check("untidy spaces: refused (the game tidies first)", r.j.ok === false && r.j.why === "text");
  r = await post("/pets/name", { ...H, no: 1, name: "call 5551234567" });
  check("contact details: refused", r.j.ok === false && r.j.why === "text", JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 0, name: "Rex" });
  check("a bad pet number", r.j.ok === false && r.j.why === "no");
  check("nothing accepted yet: other players get no name", (await seen("LOBBY", "h1", tH, 1)) === null);

  r = await post("/pets/name", { ...H, no: 1, name: "Sir Barks-Lot" });
  check("a fine name: yes, echoed", r.j.ok === true && r.j.name === "Sir Barks-Lot", JSON.stringify(r.j));
  check("another player reads it with her name ticket", (await seen("LOBBY", "h1", tH, 1)) === "Sir Barks-Lot");
  check("… only for that pet", (await seen("LOBBY", "h1", tH, 2)) === null);
  check("… only with HER ticket for THAT connection", (await seen("LOBBY", "zz", tH, 1)) === null && (await seen("OTHER", "h1", tH, 1)) === null && (await seen("LOBBY", "h1", "nonsense", 1)) === null);
  r = await post("/pets/name", { ...H, no: 1, name: "Sir Barks-Lot" });
  check("the same name again: yes again (her game re-offers)", r.j.ok === true);
  r = await post("/pets/name", { ...H, no: 1, name: "Moishe" });
  check("a different name the same day: wait (a name is not a chat line)", r.j.ok === false && r.j.why === "wait", JSON.stringify(r.j));
  check("… the old one still shows", (await seen("LOBBY", "h1", tH, 1)) === "Sir Barks-Lot");
  r = await post("/pets/name", { ...H, no: 2, name: "Moishe" });
  check("a second pet has its own name", r.j.ok === true && (await seen("LOBBY", "h1", tH, 2)) === "Moishe");
  r = await post("/pets/names", { q: [["LOBBY", "h1", tH, 1], ["LOBBY", "h1", tH, 2], ["LOBBY", "h1", tH, 3], "junk", ["LOBBY", "h1", tH, "x"]] });
  check("a batch answers in order, junk = null", JSON.stringify(r.j.n) === JSON.stringify(["Sir Barks-Lot", "Moishe", null, null, null]), JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 2, name: "" });
  check("clearing a name", r.j.ok === true && r.j.name === "" && (await seen("LOBBY", "h1", tH, 2)) === null);

  await clock(1);
  const tH1 = await ticket(H, "LOBBY", "h1");
  r = await post("/pets/name", { ...H, no: 1, name: "Moishe" });
  check("the next day the name can change", r.j.ok === true && (await seen("LOBBY", "h1", tH1, 1)) === "Moishe", JSON.stringify(r.j));

  // 🚩 reports on the PLAYER count against her pets' names
  const reps = [await account("r1"), await account("r2"), await account("r3")];
  await clock(3);                                             // (a reporting account must be a day old)
  for (const X of [H, ...reps]) await post("/acct/hello", X);
  const tH3 = await ticket(H, "LOBBY", "h1");
  await post("/acct/report", { ...reps[0], f: H.pid });
  await post("/acct/report", { ...reps[0], f: H.pid });       // the same reporter twice = once
  await post("/acct/report", { ...reps[1], f: H.pid });
  check("two reports: the pet's name is still there", (await seen("LOBBY", "h1", tH3, 1)) === "Moishe");
  await post("/acct/report", { ...reps[2], t: tH3, room: "LOBBY", rid: "h1" });
  check("the third report: her typed pet names are gone for everyone", (await seen("LOBBY", "h1", await ticket(H, "LOBBY", "h1"), 1)) === null);
  r = await post("/pets/name", { ...H, no: 1, name: "Moishe" });
  check("… and a typed name is refused for now (why: reported)", r.j.ok === false && r.j.why === "reported", JSON.stringify(r.j));
  r = await post("/pets/name", { ...H, no: 1, name: "" });
  check("… clearing still works", r.j.ok === true);
  await clock(11);
  await post("/acct/hello", H);
  r = await post("/pets/name", { ...H, no: 1, name: "Latke" });
  check("a week later she may name a pet again", r.j.ok === true, JSON.stringify(r.j));
  r = await post("/pets/name", { ...O, no: 1, name: "Bagel" });
  check("another player was never affected", r.j.ok === true);

  // her account deleted → her rows go
  const tO = await ticket(O, "LOBBY", "o1");
  check("(before the delete: it shows)", (await seen("LOBBY", "o1", tO, 1)) === "Bagel");
  r = await post("/acct/delete", { ...O });
  check("account deleted → the pet names with it", r.st === 200 && (await seen("LOBBY", "o1", tO, 1)) === null, JSON.stringify(r.j));
  await clock(0);
} catch (e) {
  console.error(e); fails++;
} finally {
  relay.kill();
}
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
