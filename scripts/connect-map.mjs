#!/usr/bin/env node
// scripts/connect-map.mjs — 🕸️ WHO NOTICES WHOM (ci/polish-connect, roadmap 92). Reads the source (no browser, ~2 s) and prints,
// for every feature folder: who hears its events, who asks its ctx service, who reads what it counts — and which events and
// deeds nobody answers. An "island" is a place whose doings nobody else notices.
//   node scripts/connect-map.mjs            the table, islands first
//   node scripts/connect-map.mjs <feature>  one feature, every link by name
//   node scripts/connect-map.mjs --dead     events that are emitted and heard by nobody outside their own folder
//   node scripts/connect-map.mjs --md       the table as markdown (for 3d/docs/next/polish-connect.md)
// It is a reading aid, not a judge: a name built at run time (`emit("x:" + k)`) counts as its prefix.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const JS = join(dirname(fileURLToPath(import.meta.url)), "..", "3d", "js");
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.js$/.test(n)) files.push(p); } })(JS);
const featOf = p => { const m = relative(JS, p).split(/[\\/]/); return m[0] === "features" && m.length > 2 ? m[1] : "core"; };
/** The plumbing: everybody talks to these, and being asked by them says nothing about the world. */
const PLUMBING = new Set(["core", "whatsnew", "multiplayer", "together", "native", "bugreport", "calm", "netping", "party", "dualsense", "looktest", "nozoom", "fresh", "install"]);

const F = {};
const feat = id => F[id] || (F[id] = { id, emits: new Set(), hears: new Set(), service: new Set(), asks: new Set(), counts: new Set(), reads: new Set(), deeds: new Set(), words: new Set(), rows: 0, lines: 0 });
const src = files.map(p => ({ id: featOf(p), t: readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "") }));
const all = (t, re, fn) => { for (const m of t.matchAll(re)) fn(m); };
for (const { id, t } of src) {
    const f = feat(id);
    f.lines += t.split("\n").length;
    all(t, /\bemit\(\s*["'`]([\w:.-]+)["'`]?(\s*\+)?/g, m => f.emits.add(m[1] + (m[2] ? "*" : "")));
    all(t, /\bemit\(\s*`([\w:.-]+)\$\{/g, m => f.emits.add(m[1] + "*"));
    all(t, /\bon(?:ce)?\(\s*["'`]([\w:.-]+)["'`]/g, m => f.hears.add(m[1]));
    // (a list of names walked with `on(name, …)`: { "boot", "a:b" } — any "a:b" string in a file that calls on(variable) )
    if (/\bon\(\s*(?!["'`])[\w.[\]]+\s*,/.test(t)) all(t, /["'`]([a-z]\w*:[\w:-]+)["'`]/g, m => f.hears.add(m[1]));
    all(t, /\bctx\.(\w+)\s*=[^=]/g, m => f.service.add(m[1]));
    all(t, /\bctx\.(\w+)/g, m => f.asks.add(m[1]));
    all(t, /\b(?:stat|bumpStat|addStat|bump)\(\s*["'`](\w+)["'`]\s*(?:,|\))/g, m => f.counts.add(m[1]));
    all(t, /\bstats\.(\w+)\s*(?:=[^=]|\+\+|\+=)/g, m => f.counts.add(m[1]));
    all(t, /(?:\bstats(?:\s*\|\|\s*\{\})?\)?\.(\w+)|\bc\.stat\(\s*["'`](\w+))/g, m => f.reads.add(m[1] || m[2]));
    all(t, /ctx\.react\.did\(\s*["'`]([\w:.-]+)/g, m => f.deeds.add(m[1]));
    all(t, /ctx\.connect\.did\(\s*["'`]([\w:.-]+)/g, m => f.words.add(m[1]));
    all(t, /(?:connect|C)\.add\(\s*\{|addWorld\(/g, () => f.rows++);
}
// rows of data that read a counter by name in a list (react's SOURCES, badges…)
for (const { id, t } of src) for (const c of new Set(Object.values(F).flatMap(f => [...f.counts]))) if (F[id] && !F[id].counts.has(c) && new RegExp(`["'\`]${c}["'\`]`).test(t)) F[id].reads.add(c);

const owner = {};
for (const f of Object.values(F)) for (const s of f.service) if (!owner[s] || f.id === s || (f.id !== "core" && owner[s] === "core" && owner[s] !== s)) owner[s] = f.id;
const hearing = (ev, not) => Object.values(F).filter(g => g.id !== not && [...g.hears].some(h => h === ev || (ev.endsWith("*") && h.startsWith(ev.slice(0, -1))))).map(g => g.id);
const map = Object.values(F).filter(f => f.id !== "core").map(f => {
    const heard = {}, asked = new Set(), read = {}, asksOf = new Set(), hearsOf = new Set();
    for (const e of f.emits) { const L = hearing(e, f.id); if (L.length) heard[e] = L; }
    for (const s of f.service) if (owner[s] === f.id) for (const g of Object.values(F)) if (g.id !== f.id && g.asks.has(s)) asked.add(g.id);
    for (const c of f.counts) { const L = Object.values(F).filter(g => g.id !== f.id && g.reads.has(c)).map(g => g.id); if (L.length) read[c] = L; }
    for (const s of f.asks) if (owner[s] && owner[s] !== f.id && owner[s] !== "core") asksOf.add(owner[s]);
    for (const h of f.hears) for (const g of Object.values(F)) if (g.id !== f.id && g.emits.has(h)) hearsOf.add(g.id);
    const noticed = new Set([...Object.values(heard).flat(), ...asked, ...Object.values(read).flat()].filter(g => !PLUMBING.has(g)));
    const notices = new Set([...asksOf, ...hearsOf].filter(g => !PLUMBING.has(g)));
    return { ...f, heard, asked, read, noticed, notices, dead: [...f.emits].filter(e => !heard[e]), people: f.deeds.size + f.words.size + f.rows };
}).sort((a, b) => a.noticed.size - b.noticed.size || a.notices.size - b.notices.size);

const arg = process.argv[2] || "";
if (arg === "--dead") {
    for (const m of map) if (m.dead.length) console.log(m.id.padEnd(14), m.dead.join(" "));
} else if (arg && !arg.startsWith("--")) {
    const m = map.find(x => x.id === arg);
    if (!m) { console.error("no such feature:", arg); process.exit(1); }
    console.log(`${m.id}: ${m.lines} lines\n  noticed by (${m.noticed.size}): ${[...m.noticed].join(" ")}\n  notices (${m.notices.size}): ${[...m.notices].join(" ")}`);
    console.log("  events heard:"); for (const [e, L] of Object.entries(m.heard)) console.log("    " + e, "→", L.join(" "));
    console.log("  events nobody hears:", m.dead.join(" ") || "-");
    console.log("  counts read elsewhere:"); for (const [c, L] of Object.entries(m.read)) console.log("    " + c, "→", L.join(" "));
    console.log("  deeds told:", [...m.deeds, ...m.words].join(" ") || "-");
} else {
    const md = arg === "--md";
    if (md) console.log("| feature | noticed by | notices | people told | unheard events |\n|---|---|---|---|---|");
    for (const m of map) {
        const row = [m.id, m.noticed.size, m.notices.size, m.people, m.dead.length];
        console.log(md ? `| ${row.join(" | ")} |` : row.map((x, i) => String(x).padEnd(i ? 8 : 15)).join(""));
    }
    if (!md) console.log("feature        noticed notices people  unheard");
}
