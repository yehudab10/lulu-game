// features/fivemin/tune.js — THE WEDDING'S TUNE, as notes (chapter 3): the row of coins, the accordion in the car, and the band all have it from here. Ours. (Made from docs/next/five/sound/band/tune.py: change it there, or the band plays something else.)
// [midi (62 = the D above middle C), beats]; null: nobody plays. Four beats to a bar, one bar a line, eight bars a part. In the hall a beat is BEAT seconds.
export const BEAT = 0.45, BAR = 4, PART = 32;
/** What everybody knows by the second time. It opens with eight notes going up: that's the first row of coins. */
export const A = [
    [62, 0.5], [63, 0.5], [66, 0.5], [67, 0.5], [69, 0.5], [70, 0.5], [72, 0.5], [74, 0.5],
    [74, 1], [70, 1], [69, 2],
    [67, 0.5], [69, 0.5], [70, 0.5], [72, 0.5], [75, 1], [72, 1],
    [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [67, 0.5], [66, 0.5], [66, 1],
    [62, 0.5], [63, 0.5], [66, 0.5], [67, 0.5], [69, 0.5], [70, 0.5], [72, 0.5], [74, 0.5],
    [74, 1], [70, 1], [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5],
    [67, 0.5], [70, 0.5], [69, 0.5], [67, 0.5], [66, 0.5], [69, 0.5], [67, 0.5], [63, 0.5],
    [62, 1], [62, 1], [62, 1], [null, 1],
];
/** Higher up. */
export const B = [
    [74, 1], [74, 1], [75, 0.5], [74, 0.5], [72, 0.5], [70, 0.5],
    [74, 1], [70, 1], [67, 2],
    [72, 1], [72, 1], [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5],
    [72, 1], [69, 1], [66, 2],
    [67, 0.5], [69, 0.5], [70, 0.5], [72, 0.5], [74, 1], [74, 1],
    [75, 1], [74, 0.5], [72, 0.5], [75, 2],
    [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [67, 0.5],
    [66, 0.5], [69, 0.5], [67, 0.5], [63, 0.5], [62, 1], [null, 1],
];
/** A part as [when it begins, in beats · midi · how long, in beats], without the rests. */
export const notes = L => { let t = 0; return L.map(([m, b]) => { const n = [t, m, b]; t += b; return n; }).filter(n => n[1] != null); };
export const hz = m => 440 * 2 ** ((m - 69) / 12);
