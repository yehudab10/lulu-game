// Tests for 🕊️ a note in the Wall (notes.mjs) — against the LOCAL relay over HTTP (the same code the worker runs).
//   node server/test-notes.mjs        (starts local-relay.js on private ports; never touches production)
// The reading page's key is a throwaway made up HERE for each run (the local relay's env stands in for the Worker
// secret) — no key of any kind lives in this repository.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { tidy, createNotes } from "./notes.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const pid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const sec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");
const KEY = randomBytes(18).toString("base64url");             // (this run's throwaway)

async function relay(port, env) {
  const p = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", ...env }, stdio: ["ignore", "pipe", "pipe"] });
  for (let k = 0; k < 40; k++) { try { if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  const B = `http://127.0.0.1:${port}`;
  const post = async (u, body, headers = {}) => { const r = await fetch(B + u, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* html */ } return { st: r.status, j, t }; };
  const get = async (u, headers = {}) => { const r = await fetch(B + u, { headers }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* html */ } return { st: r.status, j, t, ct: r.headers.get("content-type") || "" }; };
  const form = async (u, fields) => { const r = await fetch(B + u, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields).toString() }); return { st: r.status, t: await r.text() }; };
  return { p, post, get, form, stop: () => p.kill() };
}
async function account(R, name) {
  const X = { pid: pid(), sec: sec() };
  await R.post("/acct/hello", X);
  if (name) { await sleep(40); const r = await R.post("/acct/name", { ...X, name }); X.name = r.j && r.j.ok ? name : ""; }
  return X;
}

const base = 42000 + (process.pid % 15000);
const ON = await relay(base, { NOTES: "1", NOTES_KEY: KEY, NOTES_CFG: JSON.stringify({ gapMs: 400, ipGapMs: 0, perDay: 4 }) });
const OFF = await relay(base + 1, { NOTES: "0", NOTES_KEY: KEY });    // the kill switch thrown (WORLD.notes ships 1 since 2026-12-21)
const NOKEY = await relay(base + 2, { NOTES: "1" });                  // no secret on the "Worker"
try {
  console.log("▶ tidy (the text as it is kept)");
  check("trims + squeezes spaces", tidy("   hello    there  ") === "hello there");
  check("newlines / tabs become a space", tidy("a\nb\tc\r\nd") === "a b c d");
  check("control + bidi-override characters dropped", tidy("x\u0000y\u0007z\u202Ew\u2066v\u0085") === "xyzwv", JSON.stringify(tidy("x\u0000y\u0007z\u202Ew\u2066v\u0085")));
  check("≤ 200 characters", Array.from(tidy("א".repeat(260))).length === 200);
  check("never cuts an emoji in half", tidy("🙏".repeat(250)) === "🙏".repeat(200));
  check("only spaces → nothing", tidy("   \n\t ") === "");
  check("not a string → nothing", tidy(42) === "" && tidy(null) === "");

  console.log("▶ /notes/put (local relay, WORLD.notes on)");
  const cfg = await ON.get("/world/config");
  check("/world/config carries notes: 1 here", cfg.j && cfg.j.world && cfg.j.world.notes === 1);
  const H = await account(ON, "Zzwallher" + Math.floor(Math.random() * 900 + 100)), O = await account(ON, "");
  let r = await ON.post("/notes/put", { pid: H.pid, sec: "x".repeat(32), text: "hi" });
  check("a wrong secret: refused (403)", r.st === 403);
  r = await ON.post("/notes/put", { text: "hi" });
  check("no player: refused (403)", r.st === 403);
  r = await ON.post("/notes/put", { ...H, text: "   " });
  check("an empty slip is not kept", r.j && r.j.ok === false && r.j.why === "text");
  const HEB = "שתהיה לכולנו שנה טובה ובריאה 🙏";
  r = await ON.post("/notes/put", { ...H, text: HEB });
  check("her note is kept", r.st === 200 && r.j && r.j.ok === true && Object.keys(r.j).length === 1, JSON.stringify(r.j));
  r = await ON.post("/notes/put", { ...H, text: "again right away" });
  check("one a minute per player (429 rate)", r.st === 429 && r.j.why === "rate");
  await sleep(450);
  r = await ON.post("/notes/put", { ...H, text: "line one\nline two\u0000\u202E " + "x".repeat(300) });
  check("after the gap: the next one", r.j && r.j.ok === true);
  await sleep(450); await ON.post("/notes/put", { ...H, text: "three" });
  await sleep(450); await ON.post("/notes/put", { ...H, text: "four" });
  await sleep(450);
  r = await ON.post("/notes/put", { ...H, text: "five" });
  check("a day's flood guard (perDay here 4)", r.st === 429 && r.j.why === "rate");
  r = await ON.post("/notes/put", { ...O, text: "Thank you for everything" });
  check("another player (no username needed) — kept", r.j && r.j.ok === true);

  console.log("▶ /notes/read — the owner's page");
  r = await ON.get("/notes/read");
  check("no key: 401 + only a key form (no notes)", r.st === 401 && /type="password"/.test(r.t) && !r.t.includes("Thank you"));
  r = await ON.get("/notes/read?format=json");
  check("no key, json: 401", r.st === 401 && !r.t.includes("Thank"));
  r = await ON.get("/notes/read?format=json", { "x-notes-key": KEY + "x" });
  check("a wrong key: 403, nothing", r.st === 403 && !r.t.includes("Thank"));
  r = await ON.get("/notes/read?key=" + encodeURIComponent(KEY) + "&format=json");
  check("the key in the query string does NOT open it", r.st === 401);
  r = await ON.get("/notes/read?format=json", { "x-notes-key": KEY });
  const list = (r.j && r.j.notes) || [];
  check("the key as a header: newest first, text + date only", r.st === 200 && list.length === 5 && list[0].text === "Thank you for everything" && list.every((n) => Object.keys(n).sort().join() === "at,text"), JSON.stringify(r.j));
  check("Hebrew round-trips exactly", list.some((n) => n.text === HEB));
  const two = list.find((n) => n.text.startsWith("line one"));
  check("kept tidied: one line, no control chars, ≤ 200", two && !/[\u0000-\u001F\u202E]/.test(two.text) && Array.from(two.text).length <= 200 && two.text.startsWith("line one line two"), two && two.text);
  check("no player id / username / note id anywhere in the json", ![H.pid, O.pid, H.name || "§"].some((s) => r.t.includes(s)) && !/"id"|"owner"|"pid"/.test(r.t));
  const html = await ON.form("/notes/read", { key: KEY });
  check("the form post: an HTML page with the notes", html.st === 200 && html.t.includes("Thank you for everything") && html.t.includes(HEB) && /dir="auto"/.test(html.t));
  check("the page never carries a player id or username", ![H.pid, O.pid, H.name || "§"].some((s) => html.t.includes(s)));
  const scr = await account(ON, "");
  await ON.post("/notes/put", { ...scr, text: "<script>alert(1)</script>" });
  const h2 = await ON.form("/notes/read", { key: KEY });
  check("text is escaped on the page", !h2.t.includes("<script>alert") && h2.t.includes("&lt;script&gt;"));

  console.log("▶ deleting her account deletes her notes");
  r = await ON.post("/acct/delete", H);
  check("/acct/delete", r.st === 200 && r.j.ok === true, JSON.stringify(r.j));
  r = await ON.get("/notes/read?format=json", { "x-notes-key": KEY });
  check("her notes are gone, the others stay", r.j && !r.j.notes.some((n) => n.text === HEB || n.text === "three") && r.j.notes.some((n) => n.text === "Thank you for everything"), JSON.stringify(r.j));

  console.log("▶ closed by default + the kill switch");
  r = await NOKEY.get("/notes/read?format=json", { "x-notes-key": KEY });
  check("no NOTES_KEY on the relay: /notes/read is a 404 (even with a key)", r.st === 404);
  r = await NOKEY.form("/notes/read", { key: KEY });
  check("…and for a form post", r.st === 404);
  const cfg0 = await OFF.get("/world/config");
  check("kill switch thrown: /world/config says notes 0", cfg0.j && cfg0.j.world && cfg0.j.world.notes === 0);
  const Z = await account(OFF, "");
  r = await OFF.post("/notes/put", { ...Z, text: "hello" });
  check("off: put answers off", r.st === 503 && r.j.why === "off");
  r = await OFF.get("/notes/read?format=json", { "x-notes-key": KEY });
  check("off: read answers off", r.st === 503 && r.j.why === "off");
  r = await OFF.get("/notes/config");
  check("off: config says off", r.j && r.j.off === 1);

  console.log("▶ the size guard (in memory: the heaviest writer's oldest first)");
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(":memory:");
  const q = (sql, ...a) => { const st = db.prepare(sql); return /^\s*(SELECT|PRAGMA)/i.test(sql) ? st.all(...a) : (st.run(...a), []); };
  let t = 1;
  const N = createNotes(q, { sechOf: () => null, clock: () => t, config: { maxNotes: 20, trimTo: 15 } });
  await N.handle("/notes/config", "GET", {}, "1");
  for (let k = 0; k < 14; k++) q("INSERT INTO notes (id, owner, text, at) VALUES (?, ?, ?, ?)", "h" + k, "HEAVY", "h" + k, t++);
  for (let k = 0; k < 7; k++) q("INSERT INTO notes (id, owner, text, at) VALUES (?, ?, ?, ?)", "l" + k, "L" + k, "l" + k, t++);
  const gone = N.guard();
  const left = q("SELECT owner, text FROM notes ORDER BY at");
  check(`past maxNotes: trimmed to trimTo (${gone} went)`, left.length === 15 && gone === 6);
  check("…all from the heaviest writer, her oldest first", left.filter((x) => x.owner === "HEAVY").length === 8 && left[0].text === "h6" && left.filter((x) => x.owner !== "HEAVY").length === 7);
} catch (e) {
  console.error(e); fails++;
} finally { ON.stop(); OFF.stop(); NOKEY.stop(); }
console.log(fails ? `\n✗ ${fails} failed` : "\n✓ notes: all green");
process.exit(fails ? 1 : 0);
