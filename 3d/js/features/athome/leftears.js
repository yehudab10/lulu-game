// features/athome/leftears.js — 7.5, WHAT ONE HEARS: the horns are A CHORD that builds up, row by row, each in its own notes (six loops of eight seconds, all of them always running, so any order fits). A row that's drawn climbs up to it (row-comes-N, there after 1.9 s), and then its layer opens; Platz's row makes it whole. Then everybody holds their breath.
import * as X_ from "../fivemin/sound.js";
const SIX = [1, 2, 3, 4, 5, 6]; for (const n of SIX) X_.LOOPS["horns-row-" + n] = 8;
X_.LOOPS["slide-street"] = 10;
/** the town under it all, sliding: as loud as it was when the avenue ended (7.4), and with every row that's there less of it */
const BED = 0.31;
/** and once it has come to rest: the quiet of the street 7.6 begins with (coldsoup.js), as loud as there, so that it goes on over the cut */
export const NIGHT = 0.34;
X_.NEEDS.left75 = ["slide-street", ...SIX.map(n => "horns-row-" + n), ...SIX.map(n => "row-comes-" + n), "horns-stop", "town-levels", "leg-turns-1", "leg-turns-2", "leg-turns-3", "leg-turns-4", "leg-fits", "awnings-open", "door-shut", "truck-old", "bus-goes", "roof-creak-1", "roof-creak-2", "roof-creak-3", "night-out"];
export function ears75() {
    void X_.load("left75"); const E = X_.mouth(), open = SIX.map(() => 0); let off = false, rest = false, n = 0; const log = [], play = (k, o) => { log.push(k); return E.play(k, o); };
    return { M: E, log, open, toot(i) { play("row-comes-" + (i + 1), { vol: 0.16, rate: 1.5 }); }, comes(i) { play("row-comes-" + (i + 1), { vol: 0.75 }); }, answers(i) { play("row-comes-" + (i + 1), { vol: 0.45 }); }, puzzled(i) { play("row-comes-" + (i + 1), { vol: 0.22, rate: 0.8 }); },
        there(i, side) { open[i] = side < 0 ? 0.6 : 1; }, tips() { play("roof-creak-" + (1 + n++ % 3), { vol: 0.55, rate: 0.62 }); }, stops() { off = true; play("horns-stop", { vol: 0.9 }); }, turns(i) { play("leg-turns-" + (1 + i % 4), { vol: 0.8 }); }, fits() { play("leg-fits", { vol: 0.9 }); }, rests() { rest = true; play("town-levels", { vol: 0.75 }); }, tick() { E.to("slide-street", off ? 0 : BED * (1 - open.reduce((s, x) => s + x, 0) / SIX.length), { tc: off ? 0.4 : 0.8, rate: 1.05 }); SIX.forEach((k, i) => E.to("horns-row-" + k, off ? 0 : open[i] * 0.8, { tc: off ? 0.03 : 0.35 })); if (rest) E.to("night-out", NIGHT, { tc: 0.9 }); E.tick(); }, stop() { E.stop(rest ? 0.5 : 0.1); X_.free("left75"); } };
}
