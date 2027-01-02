#!/usr/bin/env node
// 🛡️ THE PUSH GUARD — run before every push to main (AGENTS.md › before every push) and as the Smoke workflow's first
// step. Fast (a few seconds), no browser:
//   1. no git CONFLICT MARKERS (a line starting "<<<<<<< ", exactly "=======", or ">>>>>>> ") in any tracked
//      .js / .mjs / .html / .json / .md / .css file — a merge pushed with them once served broken code for a minute
//   2. every module PARSES (parsed, never run): 3d/js/** + server/*.mjs as ES modules, the other tracked scripts as
//      classic scripts / CommonJS (src/ fragments aren't valid JS alone — build.js --check covers game.js; vendor/ is
//      third-party)
//   3. every tracked .json parses
//   6. American spelling in what a player reads (scripts/american.js; `--fix` rewrites it)
//   5. the pack players load (3d/play/, scripts/pack.js) is made from this very 3d/js (scripts/land.sh builds it first)
//   4. the iOS build's finishing step dry-runs to the end (scripts/ios-configure-test.sh)
//   9. Story Mode's sounds: every one a scene asks for is there (scripts/takes.js writes the table of takes)
// Exit 1 with every problem listed (file:line).
//   node scripts/guard.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync, spawnSync } = require("child_process");

// (ES modules parse through vm.SourceTextModule, which Node keeps behind a flag: re-run with it)
if (!vm.SourceTextModule) {
  const r = spawnSync(process.execPath, ["--experimental-vm-modules", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status == null ? 1 : r.status);
}

const ROOT = path.resolve(__dirname, "..");
const t0 = Date.now();
let files;
try { files = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, maxBuffer: 64 << 20 }).toString().split("\0").filter(Boolean); }
catch (e) { console.error("guard: needs git (git ls-files)"); process.exit(1); }

const bad = [];
const TEXT = /\.(js|mjs|cjs|html|json|md|css)$/;
const MARK = /^(<<<<<<< |=======$|>>>>>>> )/;
const SKIP = /^(node_modules|www|ios|android)\//;
let nText = 0, nMod = 0, nScript = 0, nJson = 0;
for (const f of files) {
  if (!TEXT.test(f) || SKIP.test(f)) continue;
  const full = path.join(ROOT, f);
  let src;
  try { src = fs.readFileSync(full, "utf8"); } catch (e) { continue; }       // (deleted in the working tree)
  nText++;
  // 1. conflict markers
  if (src.includes("=======") || src.includes("<<<<<<<") || src.includes(">>>>>>>")) {
    const lines = src.split(/\r?\n/);
    lines.forEach((l, i) => { if (MARK.test(l)) bad.push(`${f}:${i + 1}: a git conflict marker: ${l.slice(0, 40)}`); });
  }
  // 2. parse
  const isMod = (/^3d\/(js|play)\//.test(f) && f.endsWith(".js")) || f.endsWith(".mjs");
  const isScript = !isMod && /\.(js|cjs)$/.test(f) && !/^(src\/|3d\/vendor\/|vendor\/)/.test(f) && !/\.min\.js$/.test(f);
  if (isMod) {
    nMod++;
    try { new vm.SourceTextModule(src, { identifier: f }); }
    catch (e) { bad.push(`${f}: doesn't parse as a module: ${e.message}${modLine(src)}`); }
  } else if (isScript) {
    nScript++;
    const body = src.replace(/^#![^\n]*/, "");
    try { new vm.Script(body, { filename: f }); }
    catch (e) {
      // (CommonJS: a top-level return is legal inside the module wrapper)
      try { new vm.Script("(function (exports, require, module, __filename, __dirname) {" + body + "\n})", { filename: f }); }
      catch (e2) {
        // (an ES module with a .js name outside 3d/js — server/mp-worker.js runs as a module worker)
        let ok = false;
        if (/import statement|export|import\.meta/i.test(e.message)) try { new vm.SourceTextModule(body, { identifier: f }); ok = true; } catch (e3) { e2 = e3; }
        if (!ok) bad.push(`${f}: doesn't parse: ${where(e2)}${e2 && !/^\S+:\d+/.test(e2.stack || "") ? modLine(body) : ""}`);
      }
    }
  }
  // 3. JSON
  if (f.endsWith(".json")) {
    nJson++;
    try { JSON.parse(src); } catch (e) { bad.push(`${f}: isn't valid JSON: ${e.message}`); }
  }
}
function where(e) { const m = /^[^\n]*:(\d+)\n/.exec(e.stack || ""); return (e.message || String(e)) + (m ? ` (line ${m[1]})` : ""); }
/** Only when a module failed: where (vm.SourceTextModule doesn't say) — `node --check` on a temporary .mjs copy does. */
function modLine(src) {
  try {
    const tmp = path.join(require("os").tmpdir(), `guard-${process.pid}.mjs`);
    fs.writeFileSync(tmp, src);
    const r = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
    fs.unlinkSync(tmp);
    const m = /\.mjs:(\d+)/.exec(r.stderr || "");
    return m ? ` (line ${m[1]})` : "";
  } catch (e) { return ""; }
}

// 4. the iOS build's finishing step, as a dry run (scripts/ios-configure-test.sh: stand-ins for the Mac tools). A
//    build died there on 2026-12-03 — an apostrophe inside its single-quoted ruby block — and nothing above sees that.
let ios = "";
{
  const r = spawnSync("bash", [path.join(ROOT, "scripts", "ios-configure-test.sh")], { cwd: ROOT, encoding: "utf8" });
  if (r.error) ios = " · iOS step: skipped (no bash)";
  else if (r.status !== 0) bad.push("scripts/ios-configure.sh (dry run): " + ((r.stderr || "") + (r.stdout || "")).trim().split("\n").slice(-3).join(" | "));
  else ios = /skipped/.test(r.stdout || "") ? " · iOS step: skipped" : " · iOS finishing step dry-runs";
}

// 5. an old pack = players get yesterday's game (scripts/land.sh's first look at your own changes comes before it's built)
if (!process.env.LULU_PACK_LATER) { const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "pack.js"), "--check"], { encoding: "utf8" }); if (r.status !== 0) bad.push((r.stderr || "pack.js --check failed").trim()); }

// 6. neighbor, not neighbour (3d/docs/words.md rule 12)
{ const B = require("./american.js").all(false); if (B.length) bad.push(`British spelling in player text (node scripts/american.js --fix):\n    ${B.slice(0, 8).join("\n    ")}${B.length > 8 ? `\n    … ${B.length - 8} more` : ""}`); }

// 7. the nightly's plan reads every test file on a machine with no browser package: one that quits there costs the whole night (2026-12-23)
{ const env = Object.assign({}, process.env); for (const k of ["NODE_PATH", "GITHUB_OUTPUT", "ONLY", "GROUPS"]) delete env[k];
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "suiteplan.js")], { cwd: ROOT, encoding: "utf8", env });
  if (r.status !== 0) bad.push("scripts/suiteplan.js without playwright (the nightly's plan): " + ((r.stderr || "") + (r.stdout || "")).trim().split("\n").slice(-2).join(" | ")); }

// 8. two things with one name in one object: the first is never seen again (2026-12-24: twelve of them, one a vet called [object Object])
{ const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "dupkeys.js")], { encoding: "utf8" }); if (r.status !== 0) bad.push("two things with one name (node scripts/dupkeys.js):\n    " + (r.stdout || r.stderr || "").trim().split("\n").slice(0, 8).join("\n    ")); }

// 9. Story Mode's sounds: the table of takes is what's on disk, every sound a scene asks for has a file, no scene's list is written twice (2027-01-02: five sounds nobody heard who went on from a save)
for (const b of require("./takes.js").check()) bad.push(b);

const secs = ((Date.now() - t0) / 1000).toFixed(1);
if (bad.length) {
  console.error(`guard: ✗ ${bad.length} problem(s) — fix before pushing:\n  ` + bad.join("\n  "));
  process.exit(1);
}
console.log(`guard: ✓ no conflict markers in ${nText} files · ${nMod} modules + ${nScript} scripts parse · ${nJson} JSON files valid${ios} (${secs} s)`);
