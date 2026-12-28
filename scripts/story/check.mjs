// node scripts/story/check.mjs [chapter …]   is the script of a chapter whole? (every verb, name, spot; every scene reachable and with a way on)
import { pathToFileURL } from "url"; import path from "path"; import fs from "fs";
const DIR = path.resolve(import.meta.dirname, "../../3d/js/features/story"), { check, lines } = await import(pathToFileURL(DIR + "/check.js").href), LINES = process.argv.includes("--lines"), args = process.argv.slice(2).filter(a => a !== "--lines"), ids = args.length ? args : fs.readdirSync(DIR).filter(d => fs.existsSync(`${DIR}/${d}/script.js`)); let n = 0;
for (const id of ids) { const s = (await import(pathToFileURL(`${DIR}/${id}/script.js`).href)).default; if (LINES) { console.log(JSON.stringify(lines(s), null, 1)); continue; } const bad = check(s, null); n += bad.length; console.log(`${id}: ${Object.keys(s.scenes).length} scenes, ${bad.length ? "NOT whole\n  " + bad.join("\n  ") : "whole"}`); }
process.exit(n ? 1 : 0);
