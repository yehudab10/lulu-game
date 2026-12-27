#!/usr/bin/env node
// 💰 PAID, WRITTEN DOWN, THEN SAID — looks through every feature for coins that move BEFORE what they were for is written down, with an `await`
// (a line somebody says, a wait, a mini-game) in between. The app shut on that line, an arrest, the title: a price is gone for nothing (the dean's
// 12,000), a reward is paid again (the house called Seconds, 1,800 as often as she liked). ci/bugs-town 45 – 48.
//
//   node scripts/paidfirst.js        → what's new (file:line), exit 1
//   node scripts/paidfirst.js --all  → everything it sees, the read ones too
//   node scripts/paidfirst.js --ok   → write today's list down as read (scripts/lib/paidfirst.json): only after reading each one
//
// It reads text, not the program: a hit is a place to READ. Nothing kept there (a slice of pizza, a tip, a fee for a talk) or already written down by
// the function it calls = fine, --ok. Else: write it down first (S.x = …; saveSoon()), then let them talk.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "3d", "js", "features"), LIST = path.join(__dirname, "lib", "paidfirst.json");
const OUT = /(\brt\.pay\(|(?<![\w.])pay\(|wallet\.spend\()/g, IN = /(wallet\.add\(|\baddCoins\(|\brt?\.coins\()/g;
const STORE = /(\bS\.[\w.[\]]+ ?(=[^=]|\+|\|)|\b[A-Z]{1,3}\.\w+ ?=[^=]|\b[a-z]\.\w+ ?= [^=]|\] ?= [^=]|save(Soon|Now)?\(|\.push\(|\bgive\(|\.add\(|\bstamp\(|emit\(|Object\.assign\(|\bdelete )/;
// (a reward has to be in the SAVE before anybody talks: her pose, the light, a flag of the scene don't count)
const KEPT = /(\bS\w{0,2}\.[\w.[\]]+ ?(=[^=]|\+|\||\.push)|\b[A-Z]\w?\.\w+(\.\w+|\[[^\]]+\]) ?(=[^=]|\+)|save(Soon|Now)?\(|\bdelete |\b(settle\w*|done|finish|end|step|lose|taken?)\()/;
const NEXT = /\n(export |async |function |const |let |\}|\/\/ |on\(|\/\*\*)/;

function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.js$/.test(e.name) ? [path.join(dir, e.name)] : [])); }
/** The rest of the function after a call's closing bracket; `if (!pay(n)) { … }` → what follows that block (she couldn't pay). */
function rest(s, at, end) {
    let seg = s.slice(end, end + 1600); const e = NEXT.exec(seg); if (e) seg = seg.slice(0, e.index);
    let d = 1, i = 0; while (i < seg.length && d) { d += (seg[i] === "(") - (seg[i] === ")"); i++; } seg = seg.slice(i);
    if (!/!\s*$/.test(s.slice(Math.max(0, at - 3), at))) return seg;
    const t = seg.replace(/^[ )]+/, ""); if (t[0] !== "{") return t.slice(t.indexOf(";") + 1);
    d = 0; for (i = 0; i < t.length; i++) { d += (t[i] === "{") - (t[i] === "}"); if (!d) break; } return t.slice(i + 1);
}
/** → [{ file, line, key, text }] */
function look() {
    const hits = [];
    for (const p of files(ROOT).sort()) {
        const s = fs.readFileSync(p, "utf8"), file = path.relative(ROOT, p).split(path.sep).join("/");
        for (const [re, way] of [[OUT, "paid"], [IN, "got"]]) for (const m of s.matchAll(re)) {
            const l0 = s.lastIndexOf("\n", m.index) + 1, before = s.slice(l0, m.index);
            if (/^\s*(\/\/|\*|\/\*)/.test(before) || /(function|const) $/.test(before)) continue;
            const seg = rest(s, m.index, m.index + m[0].length), a = /await (?!import)/.exec(seg); if (!a) continue;
            const pre = seg.slice(0, a.index), post = seg.slice(a.index), fn = s.slice(Math.max(s.lastIndexOf("\n}", m.index), s.lastIndexOf("\nfunction ", m.index), s.lastIndexOf("\nexport ", m.index), 0), m.index);
            if (way === "paid" ? STORE.test(pre) || !STORE.test(post) : KEPT.test(pre) || KEPT.test(fn.slice(-260)) || !/(settle|save|done|finish|S\w{0,2}\.)/.test(post)) continue;
            const text = (s.slice(m.index, m.index + m[0].length) + s.slice(m.index + m[0].length).split("\n")[0]).slice(0, 90);
            hits.push({ file, line: s.slice(0, m.index).split("\n").length, way, text, key: `${file} ${way} ${text.slice(0, 48).replace(/\s+/g, " ")}` });
        }
    }
    return hits;
}
const read = () => { try { return new Set(JSON.parse(fs.readFileSync(LIST, "utf8"))); } catch (e) { return new Set(); } };
const fresh = () => { const ok = read(); return look().filter(h => !ok.has(h.key)); };
module.exports = { look, fresh, read };
if (require.main === module) {
    const all = process.argv.includes("--all"), hits = all || process.argv.includes("--ok") ? look() : fresh();
    if (process.argv.includes("--ok")) { fs.writeFileSync(LIST, JSON.stringify([...new Set(hits.map(h => h.key))].sort(), null, 1) + "\n"); console.log(`paidfirst: ${hits.length} places written down as read`); process.exit(0); }
    for (const h of hits) console.log(`3d/js/features/${h.file}:${h.line}  ${h.way === "paid" ? "she pays" : "she is paid"}, somebody talks, then it's written down:  ${h.text}`);
    console.log(`paidfirst: ${hits.length} ${all ? "in all" : "new"}`); process.exit(!all && hits.length ? 1 : 0);
}
