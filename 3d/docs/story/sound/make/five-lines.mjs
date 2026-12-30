// What five-voice.py asks the game for: every line of Story Mode that is said aloud, as JSON. node five-lines.mjs [1|2]   (1: chapter 1, 2: all the rest)
import { SAY } from "../../../../js/features/fivemin/lines.js";
import { spoken, mark, linesOf } from "../../../../js/features/fivemin/spoken.js";
import { CH1 } from "../../../../js/features/fivemin/ch1.js";
const at = {}; for (const b of CH1.beats) for (const id of linesOf(b)) at[id] ??= b.id; const n = process.argv[2];
console.log(JSON.stringify(spoken().filter(l => !n || (n === "1") === (l.id in at)).map(l => ({ ...l, mark: mark(l.text), beat: at[l.id] || "", order: Object.keys(SAY).indexOf(l.id) }))));
