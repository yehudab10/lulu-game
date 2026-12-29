#!/usr/bin/env node
// Run a BIG set of 3D test files on THIS machine — a few lanes side by side, in small batches, with every file's
// result kept on disk, so a run that is stopped (a 2-hour background limit, a restart) picks up where it left off.
//
//   node scripts/runlocal.js --affected          # the files `node scripts/affected.js` picks for your change
//   node scripts/runlocal.js --close             # only the CLOSE ones (the test changed / named after / enables / imports the
//                                                #   changed feature) — for a big set: the nightly run on main covers the rest
//   node scripts/runlocal.js law,town,friends    # these files
//   node scripts/runlocal.js                     # carry on with the set of the last call (same --dir)
//
//   --dir <folder>   where results + logs go (default /tmp/lulu-runlocal)
//   --lanes <n>      runs side by side (default cores − 1, at least 1, at most 3: one core per browser)
//   --fresh          forget earlier results in --dir
//   --keep           count what was played on older code too
//   --status         print where it stands and exit
//
// A file that passed is not run again, as long as the game's code and the test are the same. A file that FAILED is run again by the next call (one re-run before blaming
// your change: AGENTS.md §4) — so "run it, then run it once more" leaves only the real failures.
// Why: GitHub's machines are shared by every agent and come 5–6 at a time (hours of queue on a busy day). Lanes here
// slow each other (software WebGL uses every core): a set takes about its recorded machine-minutes × 0.85 on this
// machine (measured 2026-12-17: 364 files ≈ 20 h) — fine for a change's own set, too long for a hub's: use --close.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const has = k => args.includes(k);
const DIR = path.resolve(opt("--dir") || "/tmp/lulu-runlocal");
const LANES = Math.max(1, Math.min(+opt("--lanes") || 3, +opt("--lanes") || Math.max(1, os.cpus().length - 1)));
const BATCH_S = 420;          // (a batch ≈ 7 min of recorded test time: results are saved that often)
const RES = path.join(DIR, "results.json");

fs.mkdirSync(DIR, { recursive: true });
if (has("--fresh")) for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { recursive: true, force: true });
let state = { files: [], results: {} };
try { state = JSON.parse(fs.readFileSync(RES, "utf8")); } catch (e) { /* first call */ }
const save = () => fs.writeFileSync(RES, JSON.stringify(state, null, 1));

// ── which files ──
const all = fs.readdirSync(path.join(ROOT, "scripts", "tests3d")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3));
const listArg = args.find((a, i) => !a.startsWith("--") && !["--dir", "--lanes"].includes(args[i - 1]));
if (has("--affected") || has("--close")) {
  const out = execFileSync("node", [path.join(ROOT, "scripts", "affected.js")], { cwd: ROOT, encoding: "utf8" });
  const m = out.match(has("--close") ? /^close=(.*)$/m : /^groups=(.*)$/m);
  state.files = m ? m[1].split(/[;,]/).map(s => s.trim()).filter(Boolean) : [];
  if (!state.files.length) { console.log(out.trim().split("\n")[0]); process.exit(0); }
} else if (listArg) {
  state.files = listArg.split(",").map(s => s.trim()).filter(Boolean);
}
const unknown = state.files.filter(f => !all.includes(f));
if (unknown.length) { console.error("runlocal: no such test file(s): " + unknown.join(", ")); process.exit(2); }
if (!state.files.length) { console.error("runlocal: nothing to run — pass --affected or a comma list of test files."); process.exit(2); }
save();

// A pass counts for the code it was made on: the game's files, the harness and the test itself. Change any of them and it's played again (--keep = count it
// all the same). It used to carry passes over silently: "38 of 38 green" had 11 from before the change (ci/polish-engine, 2026-12-23).
const crypto = require("crypto");
const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap(f => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
const GAME = (() => { const h = crypto.createHash("sha256"); for (const f of [...walk(path.join(ROOT, "3d/js")), ...walk(path.join(ROOT, "scripts/lib")), path.join(ROOT, "3d/index.html"), path.join(ROOT, "3d/style3d.css"), path.join(ROOT, "scripts/smoke3d.js")]) { let b = fs.readFileSync(f); if (f.endsWith("3d/index.html")) b = String(b).replace(/<script type="importmap">[\s\S]*?<\/script>/, ""); h.update(path.relative(ROOT, f) + "\0").update(b); } return h.digest("hex").slice(0, 12); })();      // (the import map only names the pack's chunks: made from 3d/js)
const codeOf = f => { const at = path.join(ROOT, "scripts/tests3d"), src = fs.readFileSync(path.join(at, f + ".js")), h = crypto.createHash("sha256").update(src); for (const m of String(src).matchAll(/require\("(\.\/[^"]+\/[^"]+\.js)"\)/g)) h.update(fs.readFileSync(path.join(at, m[1]))); return GAME + "." + h.digest("hex").slice(0, 8); };      // (a test played in shares: with the file it shares)
if (!has("--keep")) { const old = state.files.filter(f => state.results[f] && state.results[f].code !== codeOf(f));
  if (old.length) console.log(`runlocal: ${old.length} played on other code, so not counted: ${old.join(", ")}`);
  if (!has("--status")) { for (const f of old) delete state.results[f]; save(); } else for (const f of old) delete state.results[f]; }

const summary = () => {
  const R = state.results, ok = state.files.filter(f => R[f] && R[f].pass), bad = state.files.filter(f => R[f] && !R[f].pass);
  return { ok, bad, left: state.files.filter(f => !R[f]) };
};
const report = () => {
  const { ok, bad, left } = summary();
  console.log(`runlocal: ${ok.length} passed, ${bad.length} failed, ${left.length} not run yet (of ${state.files.length}) — results in ${DIR}`);
  for (const f of bad) console.log(`  ✗ ${f}  (${(state.results[f].fails || []).join(", ").slice(0, 300)})`);
  return { ok, bad, left };
};
if (has("--status")) { report(); process.exit(0); }

// ── the queue: everything without a pass (never-run first, then one re-run of the failed ones), longest first ──
let dur = {};
try { dur = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "tests3d-durations.json"), "utf8")).files || {}; } catch (e) { /* none */ }
const sec = f => (state.results[f] && state.results[f].s) || (dur[f] && (dur[f].fast || dur[f].slow)) || 300;
const first = summary();
const queue = [...first.left.sort((a, b) => sec(b) - sec(a)), ...first.bad];
if (!queue.length) { report(); process.exit(0); }
console.log(`runlocal: ${queue.length} file(s) to run (${first.bad.length} of them a re-run of a failure) in ${Math.min(LANES, queue.length)} lane(s); roughly ${Math.max(1, Math.round(queue.reduce((a, f) => a + sec(f), 0) * 0.85 / 60))} min`);

const CODE = Object.fromEntries(state.files.map(f => [f, codeOf(f)]));          // (as it is now: edited meanwhile, it won't count for the edit)
const nextBatch = () => { const b = []; let t = 0; while (queue.length && (b.length === 0 || t + sec(queue[0]) <= BATCH_S)) { const f = queue.shift(); b.push(f); t += sec(f); } return b; };
let batchNo = 0, running = 0, stopped = false;
const kids = new Set();
function lane(i) {
  if (stopped) return;
  const batch = nextBatch();
  if (!batch.length) return;
  running++;
  const times = path.join(DIR, `times-${process.pid}-${++batchNo}.json`);
  const log = fs.openSync(path.join(DIR, `lane${i}.log`), "a");
  const child = spawn("node", [path.join(ROOT, "scripts", "smoke3d.js")], {
    cwd: ROOT, stdio: ["ignore", log, log],
    env: { ...process.env, NODE_PATH: process.env.NODE_PATH || "/opt/node-tools/node_modules", SMOKE3D_ONLY: batch.join(","), SMOKE3D_TIMES: times },
  });
  kids.add(child);
  child.on("exit", () => {
    kids.delete(child);
    fs.closeSync(log);
    let got = [];
    try { got = JSON.parse(fs.readFileSync(times, "utf8")); fs.rmSync(times, { force: true }); } catch (e) { /* the run died before it wrote its times */ }
    for (const f of batch) {
      const r = got.find(x => x.name === f);
      state.results[f] = r ? { pass: !!r.pass, fails: r.fails || [], s: r.s, code: CODE[f], runs: ((state.results[f] || {}).runs || 0) + 1 }
        : { pass: false, fails: ["the test run stopped before this file finished (see lane" + i + ".log)"], runs: ((state.results[f] || {}).runs || 0) + 1 };
    }
    save();
    const { ok, bad, left } = summary();
    console.log(`  lane ${i}: ${batch.map(f => (state.results[f].pass ? "✓" : "✗") + " " + f).join("  ")}   [${ok.length} ✓ ${bad.length} ✗ ${left.length} left]`);
    running--;
    lane(i);
    if (!running) { const r = report(); process.exit(r.bad.length || r.left.length ? 1 : 0); }
  });
}
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => { stopped = true; for (const k of kids) k.kill("SIGTERM"); });   // (the files in flight count as not finished: the next call runs them)
for (let i = 1; i <= LANES; i++) lane(i);
