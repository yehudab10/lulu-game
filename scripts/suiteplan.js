#!/usr/bin/env node
// The FULL suite's plan: which test files each GitHub machine plays (.github/workflows/smoke3d-full.yml › plan).
//
//   node scripts/suiteplan.js             # prints the plan: minutes + files per machine
//   ONLY=law,town  GROUPS="a,b;c"  CLOCK=slow   node scripts/suiteplan.js      # the workflow's inputs
//
// A file with `byname: true` is only played when it's asked for by name (ONLY / GROUPS): a play too many for every night.
//
// Packed by each file's MEASURED seconds (scripts/tests3d-durations.json, freshened from the last nights by
// `scripts/durations.js --nightly`), the longest first onto the least-loaded machine. It says so when a machine is planned past
// TARGET minutes: a job is killed at 150 and its last files never run (2026-12-22: four machines, ~45 files), so the slowest file
// has to be made quicker (`fast: "real"`: scripts/smoke3d.js) or split in two long before that.
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const MAX = 16, TARGET = 100, UNKNOWN = 150, START = 3;       // (START s between two files: the measured seconds hold a file's own boot already)
const split = (s, sep) => (s || "").split(sep).map(x => x.trim()).filter(Boolean);

/** The files' clock, as the harness sees it on CI: a file that gave its slow clock up has no use for its old slow time. */
function clockOf(f) {
  try { return require(path.join(ROOT, "scripts", "tests3d", f + ".js")).fast === false ? "slow" : "fast"; } catch (e) { return "fast"; }
}
/** Only when it's asked for? */
function byname(f) { try { return require(path.join(ROOT, "scripts", "tests3d", f + ".js")).byname === true; } catch (e) { return false; } }
function plan({ only = "", groups = "", clock = "" } = {}) {
  const given = split(groups, ";");
  if (given.length) return given.map(g => ({ f: split(g, ","), t: 0 }));
  const all = fs.readdirSync(path.join(ROOT, "scripts", "tests3d")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3)).sort();
  const files = split(only, ",").length ? split(only, ",") : all.filter(f => !byname(f));
  let dur = {};
  try { dur = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "tests3d-durations.json"), "utf8")).files || {}; } catch (e) { /* none yet */ }
  const sec = {};
  for (const f of files) {
    const d = dur[f] || {}, slow = clock === "slow" || clockOf(f) === "slow";
    sec[f] = START + ((slow ? d.slow || (d.fast || 0) * 6 : d.fast || (d.slow || 0) / 3) || UNKNOWN);
  }
  const bins = Array.from({ length: Math.min(MAX, files.length) }, () => ({ t: 0, f: [] }));
  for (const f of [...files].sort((a, b) => sec[b] - sec[a])) { const b = bins.reduce((m, x) => x.t < m.t ? x : m); b.t += sec[f]; b.f.push(f); }
  return bins.filter(b => b.f.length);
}
module.exports = { plan };
if (require.main === module) {
  const bins = plan({ only: process.env.ONLY, groups: process.env.GROUPS, clock: process.env.CLOCK });
  for (const b of bins) console.log(`${String(Math.round(b.t / 60)).padStart(4)} min  ${b.f.length} files: ${b.f.slice(0, 6).join(", ")}${b.f.length > 6 ? ", …" : ""}`);
  const worst = Math.max(...bins.map(b => b.t)) / 60;
  if (worst > TARGET) console.log(`::warning::a machine is planned for ${Math.round(worst)} minutes (over ${TARGET}; a job is killed at 150): make its slowest file quicker or split it`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "groups=" + JSON.stringify(bins.map(b => b.f.join(","))) + "\n");
  process.exit(0);        // (a test file may keep something open once it's loaded)
}
