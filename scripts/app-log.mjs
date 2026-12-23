#!/usr/bin/env node
// 📓 THE GROVE'S LOG (roadmap 63 stage 3): what happened to the apps players make — who sent which, who said yes, what was reported or
// taken down — written into readable pages on the branch `app-log`, one a month. For the owner to look back on. That branch only:
// nothing here touches main, and nothing is ever read back into the game or the relay.
//
// PULLED, not pushed: the relay keeps an ordered list (server/apps.mjs › /apps/log) and .github/workflows/app-log.yml runs this on a
// clock with the token GitHub gives every workflow. No other key exists. The relay down, the clock late, a run that fails: nothing is
// lost, the next run carries on from cursor.json, and no player waits for any of it.
//
// EVERYTHING THE RELAY SENDS IS UNTRUSTED TEXT. A line is made of OUR words for a known kind of event + an id of the right shape + names
// with only plain letters left in them, cut short. An unknown kind, a wrong shape: skipped. Nothing it sends reaches a shell or a path.
//
//   node scripts/app-log.mjs --dir <the checked-out app-log branch> [--relay http://…]
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { REASONS } from "../3d/js/features/apps/groverules.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ""; };
const dir = arg("--dir"); if (!dir || !fs.existsSync(dir)) { console.error("app-log: --dir <folder> is where the pages are"); process.exit(2); }
const relay = (arg("--relay") || (/MP_URL_LIVE = "(wss:\/\/[a-z0-9.-]+)"/.exec(fs.readFileSync(path.join(ROOT, "3d/js/features/multiplayer/net.js"), "utf8")) || [])[1] || "").replace(/^ws/, "http").replace(/\/$/, "");
const PAGES = 60, ROLES = { admin: "the admin", qa: "QA" }, SENTENCE = {
    sent: "sent in", back: "taken back by its maker", yes: "approved", yesown: "approved by its maker (admin)", seeded: "reviewer from the start", no: "sent back", hidden: "hidden after reports", pulled: "taken down", restored: "put back",
    out: "taken out by its maker", gone: "removed for good", stopped: "maker stopped", unstopped: "maker allowed again", "staff+": "reviewer appointed", "staff-": "reviewer removed", paused: "new apps paused", open: "new apps open again",
};
const own = (o, k) => (typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
const words = (s, max) => String(s == null ? "" : s).slice(0, 200).replace(/[^A-Za-z0-9 '.,&!?+-]+/g, " ").replace(/\.(?=\w)/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const user = s => (/^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(String(s)) ? "`" + s + "`" : "");
const whole = (n, max) => (Number.isSafeInteger(n) && n > 0 && n <= max ? n : 0);

/** One event → its line, or null. */
function line(e) {
    const S = own(SENTENCE, e.k), t = whole(e.t, 4e12); if (!S || t < 1.7e12) return null;
    const at = new Date(t).toISOString(), id = /^a[a-z0-9]{5,16}$/.test(String(e.id)) ? e.id : "", n = words(e.n, 24), u = user(e.u), by = user(e.by), why = own(REASONS, e.why) || (e.k === "seeded" ? own(ROLES, e.why) : null), c = whole(e.c, 1e6), v = whole(e.v, 1e6);
    let s = `- ${at.slice(0, 10)} ${at.slice(11, 16)} · **${S}**`;
    if (c) s += ` (${c})`; if (id) s += ` · ${n ? `"${n}" ` : ""}app \`${id}\`${v ? " version " + v : ""}`; if (u) s += ` · ${id ? "made by " : ""}${u}`; if (why) s += ` · ${why}`; if (by) s += ` · reviewer ${by}`;
    return { month: at.slice(0, 7), text: s };
}

const curFile = path.join(dir, "cursor.json"); let cur = { era: "", after: 0 };
try { const c = JSON.parse(fs.readFileSync(curFile, "utf8")); cur = { era: String(c.era || ""), after: whole(c.after, Number.MAX_SAFE_INTEGER) }; } catch (e) { /* the first run */ }
const out = new Map(), put = (month, text) => out.set(month, (out.get(month) || "") + text + "\n"); let n = 0, skipped = 0;
for (let p = 0; p < PAGES; p++) {
    let j = null; try { const r = await fetch(`${relay}/apps/log?after=${cur.after}`, { signal: AbortSignal.timeout(20000), redirect: "error" }); const raw = r.ok ? await r.text() : ""; j = raw && raw.length < 2e6 ? JSON.parse(raw) : null; } catch (e) { j = null; }
    if (!j || typeof j !== "object") { console.log(p ? "app-log: the relay stopped answering; the rest next time." : "app-log: the relay doesn't answer. Nothing is lost: next time."); break; }
    if (j.off) { console.log("app-log: the Grove is switched off."); break; }
    const era = String(j.era || "").replace(/[^a-z0-9]/g, "").slice(0, 24); if (!era || !Array.isArray(j.list)) { console.log("app-log: that isn't the log."); break; }
    if (cur.era && cur.era !== era) { console.log("app-log: the relay started a new book: from its first page."); cur = { era, after: 0 }; put(new Date().toISOString().slice(0, 7), "\n_The relay started a new book here._\n"); continue; }
    cur.era = era; let top = cur.after;
    for (const e of j.list.slice(0, 500)) { const s = e && typeof e === "object" ? whole(e.s, Number.MAX_SAFE_INTEGER) : 0; if (!s || s <= top) { skipped++; continue; } top = s; let L = null; try { L = line(e); } catch (x) { L = null; } if (L) { put(L.month, L.text); n++; } else skipped++; }
    if (top === cur.after) break; cur.after = top;
}
for (const [month, text] of out) { const f = path.join(dir, month + ".md"); fs.appendFileSync(f, (fs.existsSync(f) ? "" : `# The Grove, ${month}\n\nTimes are UTC.\n\n`) + text); }
if (cur.era) fs.writeFileSync(curFile, JSON.stringify(cur) + "\n");
const readme = path.join(dir, "README.md"); if (!fs.existsSync(readme)) fs.writeFileSync(readme, "# The Grove's log\n\nWhat happened to the apps players make for each other's phones in the game: one page a month.\nWritten by `.github/workflows/app-log.yml` on `main`. Don't merge this branch, and don't edit it by hand: nothing reads it back.\n");
console.log(`app-log: ${n} new line${n === 1 ? "" : "s"}${skipped ? `, ${skipped} skipped` : ""}.`);
