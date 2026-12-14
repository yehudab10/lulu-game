// Tests for 🏷️ names on buildings (plaques.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-plaques.mjs        (starts local-relay.js on a private port; never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { check as fineName } from "../3d/js/features/accounts/rules.js";
import * as A from "../3d/js/features/accounts/rules.js";
import { PLACES } from "../3d/js/features/power/data.js";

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
const clock = (days) => post("/plaques/_clock", { offset: days * DAY });
// (a random tail now and then spells something the username filter refuses — "staff", a rude word — and the test then
//  failed for no reason: draw again until the game's own filter says the name is fine)
const uniq = (b) => { for (;;) { const n = (b + Array.from({ length: 6 }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("")).slice(0, 15); if (!fineName(n)) return n; } };
async function account(tag) {
  const X = { pid: pid(), sec: sec() };
  await post("/acct/hello", X);
  const r = await post("/acct/name", { ...X, name: uniq("Zz" + tag) });
  X.ok = !!(r.j && r.j.ok);
  return X;
}

const relay = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(PORT), ACCT_FAST: "1" }, stdio: ["ignore", "pipe", "pipe"] });
try {
  for (let k = 0; k < 40; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  console.log("▶ plaques registry (local relay)");
  const cfg = await get("/plaques/config");
  check("GET /plaques/config: the places + the knobs", cfg.st === 200 && cfg.j.cfg.places.length === PLACES.length && cfg.j.cfg.reportsToReplace === 3, JSON.stringify(cfg.j));
  const H = await account("her"), O = await account("oth"), X = await account("x"), Y = await account("y");
  check("four test accounts with usernames", H.ok && O.ok && X.ok && Y.ok);
  const simcha = PLACES.find((p) => p.id === "mw:simcha"), wing = PLACES.find((p) => p.id === "mw:wing");

  let r = await post("/plaques/claim", { ...H, id: "mw:simcha", text: "Shit Happens", price: simcha.price });
  check(`a rude text is refused in the filter's words ("${r.j.w}")`, r.j.ok === false && r.j.why === "text" && r.j.w === A.WHY.rude, JSON.stringify(r.j));
  r = await post("/plaques/claim", { ...H, id: "mw:simcha", text: "The Kugelman Family", price: 10 });
  check("too little: refused with the real price", r.j.ok === false && r.j.why === "price" && r.j.price === simcha.price, JSON.stringify(r.j));
  r = await post("/plaques/claim", { ...H, id: "mw:simcha", text: "The Kugelman Family", price: simcha.price });
  check("her name goes up", r.j.ok === true, JSON.stringify(r.j));
  r = await get(`/plaques/list?town=midwood&pid=${H.pid}`);
  const mine = r.j.list.find((x) => x.id === "mw:simcha");
  check("everyone sees it in the list (with her username), hers is marked mine", mine && mine.text === "The Kugelman Family" && mine.mine === 1 && mine.o, JSON.stringify(r.j));
  r = await get(`/plaques/list?town=midwood&pid=${O.pid}`);
  check("…not marked mine for someone else", r.j.list.find((x) => x.id === "mw:simcha").mine === 0);
  r = await post("/plaques/claim", { ...O, id: "mw:simcha", text: "The Pickleman Family", price: simcha.price * 2 });
  check(`one sponsor a place: held (${r.j.days} days)`, r.j.ok === false && r.j.why === "held" && r.j.days === simcha.hold, JSON.stringify(r.j));
  await clock(simcha.hold + 1);
  r = await post("/plaques/claim", { ...O, id: "mw:simcha", text: "The Pickleman Family", price: simcha.price });
  check("after the hold: the list price isn't enough", r.j.ok === false && r.j.why === "price" && r.j.price === Math.round(simcha.price * 1.5 / 50) * 50, JSON.stringify(r.j));
  r = await post("/plaques/claim", { ...O, id: "mw:simcha", text: "The Pickleman Family", price: r.j.price });
  check("…1.5× takes it", r.j.ok === true, JSON.stringify(r.j));
  r = await post("/plaques/release", { ...O, id: "mw:simcha" });
  r = await get(`/plaques/list?town=midwood`);
  check("a claim the client couldn't pay for is released: hers is back", r.j.list.find((x) => x.id === "mw:simcha").text === "The Kugelman Family", JSON.stringify(r.j));
  r = await post("/plaques/claim", { ...H, id: "mw:wing", text: "In honour of Bubby Faiga", price: wing.price });
  check("the wing", r.j.ok === true, JSON.stringify(r.j));
  await clock(simcha.hold + 1 + 9999);
  r = await post("/plaques/claim", { ...O, id: "mw:wing", text: "The Pickleman Family", price: wing.price * 99 });
  check("the hospital wing is hers forever", r.j.ok === false && r.j.why === "forever", JSON.stringify(r.j));
  r = await post("/plaques/text", { ...H, id: "mw:simcha", text: "Admin Hall" });
  check("changing it: the filter again", r.j.ok === false && r.j.why === "text" && r.j.w === A.WHY.staff, JSON.stringify(r.j));
  r = await post("/plaques/text", { ...H, id: "mw:simcha", text: "The Kugelman Kids" });
  check("changing it to a good text", r.j.ok === true, JSON.stringify(r.j));
  r = await post("/plaques/text", { ...H, id: "mw:simcha", text: "The Kugelman Kids 2" });
  check("…once a day", r.j.ok === false && r.j.why === "wait", JSON.stringify(r.j));
  r = await post("/plaques/text", { ...O, id: "mw:simcha", text: "Mine Now" });
  check("only the owner changes it", r.j.ok === false && r.j.why === "mine");
  r = await post("/plaques/report", { ...H, id: "mw:simcha" });
  check("she can't report her own", r.j.ok === false);
  for (const who of [O, O, X]) await post("/plaques/report", { ...who, id: "mw:simcha" });
  r = await get(`/plaques/list?town=midwood`);
  check("two different reporters (one twice): still her text", r.j.list.find((x) => x.id === "mw:simcha").text === "The Kugelman Kids");
  r = await post("/plaques/report", { ...Y, id: "mw:simcha" });
  const t2 = (await get(`/plaques/list?town=midwood`)).j.list.find((x) => x.id === "mw:simcha").text;
  check(`the third account: replaced with a safe generated name ("${t2}")`, r.j.replaced === true && /^A Friend, [A-Z][a-z]+\d{4}$/.test(t2) && !A.checkText(t2));
  r = await post("/plaques/claim", { ...H, id: "lw:dorm", text: "The Kugelman Family", price: 99999 });
  check("a third place for her", r.j.ok === true);
  r = await post("/plaques/claim", { ...H, id: "lw:kiddush", text: "The Kugelman Family", price: 99999 });
  check("…a fourth: the per-account cap", r.j.ok === false && r.j.why === "cap", JSON.stringify(r.j));
  r = await post("/plaques/claim", { pid: H.pid, sec: sec(), id: "lw:kiddush", text: "Hello There", price: 99999 });
  check("a wrong secret: who are you", r.st === 403);
  r = await post("/plaques/claim", { ...H, id: "nowhere", text: "Hello There", price: 99999 });
  check("an unknown place", r.j.ok === false && r.j.why === "place");
  r = await get(`/plaques/list?town=paris`);
  check("a bad town", r.st === 400);
  await clock(0);
} catch (e) {
  console.error(e); fails++;
} finally {
  relay.kill();
}
console.log(fails ? `✗ ${fails} failed` : "✓ all passed");
process.exit(fails ? 1 : 0);
