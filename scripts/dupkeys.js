#!/usr/bin/env node
// TWO THINGS WITH ONE NAME in one object: { band: "And music?", …, band: ["…"] }. JavaScript keeps the last and says nothing, so the first line is never said again —
// or is said as "[object Object]" (Dr. Katz at the pet store), or a price of 3 turns into a sentence (Big Shloimy's machine: hers beside it sold NaN snacks).
//   node scripts/dupkeys.js            lists them (exit 1 when there are any); scripts/guard.js runs it
// The parser is the one inside Node itself (--expose-internals), so there is nothing to install; a Node without it → "no parser", exit 0.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..");
if (!process.execArgv.includes("--expose-internals")) { const r = require("child_process").spawnSync(process.execPath, ["--expose-internals", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" }); process.exit(r.status == null ? 0 : r.status); }
let parse; try { parse = require("internal/deps/acorn/acorn/dist/acorn").parse; } catch (e) { console.log("dupkeys: no parser in this Node, skipped"); process.exit(0); }
const bad = [];
function look(x, file, src) {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) { for (const y of x) look(y, file, src); return; }
    if (x.type === "ObjectExpression") {
        const seen = new Map();
        for (const q of x.properties) {
            if (q.type !== "Property" || q.computed) continue;
            const k = String(q.key.name !== undefined ? q.key.name : q.key.value), was = seen.get(k);
            if (was && !(was.kind !== q.kind && was.kind !== "init" && q.kind !== "init")) bad.push(`${file}:${q.loc.start.line} "${k}" is already there (line ${was.line}): ${src.slice(q.start, q.start + 60).replace(/\s+/g, " ")}`);
            seen.set(k, { kind: q.kind, line: q.loc.start.line });
        }
    }
    for (const k in x) if (k !== "loc") look(x[k], file, src);
}
(function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, f.name);
        if (f.isDirectory()) walk(p);
        else if (f.name.endsWith(".js")) { const src = fs.readFileSync(p, "utf8"); try { look(parse(src, { ecmaVersion: "latest", sourceType: "module", locations: true }), path.relative(ROOT, p), src); } catch (e) { /* guard.js says what doesn't parse */ } }
    }
})(path.resolve(process.argv[2] || path.join(ROOT, "3d", "js")));
if (bad.length) console.log(bad.join("\n"));
process.exit(bad.length ? 1 : 0);
