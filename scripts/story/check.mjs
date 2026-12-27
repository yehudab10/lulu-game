// node scripts/story/check.mjs [chapter …]   is the script of a chapter whole? (every verb, name, spot; every scene reachable and with a way on)
import { pathToFileURL } from "url"; import path from "path"; import fs from "fs";
const DIR = path.resolve(import.meta.dirname, "../../3d/js/features/story"), { check } = await import(pathToFileURL(DIR + "/check.js").href), ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(d => fs.existsSync(`${DIR}/${d}/script.js`)); let n = 0;
for (const id of ids) { const s = (await import(pathToFileURL(`${DIR}/${id}/script.js`).href)).default, bad = check(s, null); n += bad.length; console.log(`${id}: ${Object.keys(s.scenes).length} scenes, ${bad.length ? "NOT whole\n  " + bad.join("\n  ") : "whole"}`); }
process.exit(n ? 1 : 0);
