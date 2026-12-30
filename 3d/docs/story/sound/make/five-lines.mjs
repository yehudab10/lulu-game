// What five-voice.py asks the game for: every line of Story Mode that is said aloud, as JSON. node five-lines.mjs [1|2|3]   (a chapter). `beat`: chapter 1's scenes by their names; after it, the script's own numbers ("2.4"),
// as they stand over the lines in lines.js (ch2.js and ch3.js can't be read out here: they bring their pictures along). scripts/tests3d/fivevoice.js looks at those two in the game.
import { readFileSync } from "node:fs";
import { SAY } from "../../../../js/features/fivemin/lines.js";
import { spoken, mark, linesOf } from "../../../../js/features/fivemin/spoken.js";
import { CH1 } from "../../../../js/features/fivemin/ch1.js";
const at = {}; for (const b of CH1.beats) for (const id of linesOf(b)) at[id] ??= b.id; const n = process.argv[2], ch = {};
let sec = ""; for (const l of readFileSync(new URL("../../../../js/features/fivemin/lines.js", import.meta.url), "utf8").split("\n")) { const h = l.match(/^    \/\/ (\d\.\d+)/), i = l.match(/^    ([a-z0-9]+): \[/); if (h) sec = h[1]; if (i) { ch[i[1]] = i[1] in at ? "1" : sec[0]; at[i[1]] ??= sec; } }
console.log(JSON.stringify(spoken().filter(l => !n || ch[l.id] === n).map(l => ({ ...l, mark: mark(l.text), beat: at[l.id] || "", order: Object.keys(SAY).indexOf(l.id) }))));
