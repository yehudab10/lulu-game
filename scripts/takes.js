#!/usr/bin/env node
// HOW MANY RECORDINGS THERE ARE OF A SOUND (Story Mode: 3d/assets/fivemin/sound): counted from the files, in one table, 3d/js/features/fivemin/takes.js.
// They used to stand in the scenes that first needed them, seventeen modules, and whoever opened another scene first (from a save) asked for "plate-soft.mp3", which doesn't exist: no sound.
//   node scripts/takes.js            write the table (after recordings came in)
//   node scripts/takes.js --check    is it still what's on disk? And does every sound a place asks for (NEEDS) have a file? (scripts/guard.js calls this)
// name-1.mp3, name-2.mp3 … without a gap are takes of "name". A place's list names either "name" (all of them, and one is picked) or one file.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, ".."), SOUND = path.join(ROOT, "3d/assets/fivemin/sound"), OUT = path.join(ROOT, "3d/js/features/fivemin/takes.js");
// (recordings of the other stories that Story Mode borrows, athome/callsounds.js)
const BORROWED = ["../../story/jerusalem/sound/snore", "../../story/egypt/sound/metal-tap"];
const there = n => fs.existsSync(path.join(SOUND, n + ".mp3"));
function table() {
  const T = {}, names = new Set(fs.readdirSync(SOUND).map(f => /^(.+)-1\.mp3$/.exec(f)).filter(Boolean).map(m => m[1])); for (const n of [...[...names].sort(), ...BORROWED]) { let k = 0; while (there(`${n}-${k + 1}`)) k++; if (k) T[n] = k; }
  return T;
}
function text(T) {
  const L = []; let l = "   "; for (const [n, k] of Object.entries(T)) { const q = ` ${/^[a-z]+$/.test(n) ? n : JSON.stringify(n)}: ${k},`; if (l.length + q.length > 230) { L.push(l); l = "   "; } l += q; } L.push(l);
  return `// features/fivemin/takes.js — MADE BY scripts/takes.js from the files in assets/fivemin/sound, don't edit: what there are several recordings of, and how many. (sound.js picks one, never the same one twice in a row)\nexport const TAKES = Object.freeze({\n${L.join("\n")}\n});\n`;
}
/** The lists as they're written in the source: place → names. (A name put together while it runs is only seen by the test soundtakes) */
function lists() {
  const out = [], DIRS = ["fivemin", "athome"]; for (const d of DIRS) { const at = path.join(ROOT, "3d/js/features", d); for (const f of fs.readdirSync(at)) { if (!f.endsWith(".js")) continue; const s = fs.readFileSync(path.join(at, f), "utf8"); if (!s.includes("NEEDS")) continue; const file = `${d}/${f}`;
    const add = (place, body, made) => out.push({ file, place, made, names: [...body.replace(/\/\*.*?\*\//gs, "").matchAll(/"([^"]+)"(\s*\+)?/g)].filter(m => !m[2]).map(m => m[1]) });
    for (const m of s.matchAll(/NEEDS\.(\w+) *= *\[([^\]]*)\]/g)) add(m[1], m[2], true); for (const m of s.matchAll(/NEEDS\.(\w+)\.push\(([^)]*)\)/g)) add(m[1], m[2], false);
    for (const m of s.matchAll(/(?:Object\.assign\((?:\w+\.)?NEEDS, *|const NEEDS = )\{(.*?)\n?\}\)?;/gs)) for (const q of m[1].replace(/\/\/[^\n]*/g, "").matchAll(/(\w+): *\[([^\]]*)\]/g)) add(q[1], q[2], true); } }
  return out;
}
function check() {
  const bad = [], T = table(); let now = ""; try { now = fs.readFileSync(OUT, "utf8"); } catch (e) { /* not there */ }
  if (now !== text(T)) bad.push("3d/js/features/fivemin/takes.js isn't what's in 3d/assets/fivemin/sound. Run node scripts/takes.js and commit it");
  for (const n of Object.keys(T)) if (there(n)) bad.push(`3d/assets/fivemin/sound: there's ${n}.mp3 and ${n}-1.mp3 as well: nobody would hear the first one`);
  const by = {}; for (const L of lists()) { if (L.made) (by[L.place] ||= []).push(L.file); for (const n of L.names) if (!T[n] && !there(n)) bad.push(`3d/js/features/${L.file}: NEEDS.${L.place} asks for "${n}", and there's no such recording`); }
  for (const d of ["fivemin", "athome"]) for (const f of fs.readdirSync(path.join(ROOT, "3d/js/features", d))) if (f.endsWith(".js") && /assign\((\w+\.)?TAKES\b|\bTAKES(\.\w+|\[[^\]]+\]) *(\|\|)?=[^=]/.test(fs.readFileSync(path.join(ROOT, "3d/js/features", d, f), "utf8"))) bad.push(`3d/js/features/${d}/${f}: writes a count into TAKES by hand; take the line out and run node scripts/takes.js`);
  for (const [p, f] of Object.entries(by)) if (f.length > 1) bad.push(`NEEDS.${p} is written twice (${f.join(", ")}): whichever is loaded last takes the other one's sounds away`);
  return bad;
}
module.exports = { table, lists, check };
if (require.main === module) {
  if (process.argv.includes("--check")) { const bad = check(); for (const b of bad) console.error("takes: " + b); if (bad.length) process.exit(1); console.log(`takes: ${Object.keys(table()).length} sounds with several recordings, ${lists().length} lists, every name has its file`); }
  else { const T = table(); fs.writeFileSync(OUT, text(T)); console.log(`takes: ${Object.keys(T).length} sounds with several recordings → 3d/js/features/fivemin/takes.js`); }
}
