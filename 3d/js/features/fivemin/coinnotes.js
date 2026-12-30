// features/fivemin/coinnotes.js — WHAT A COIN SOUNDS LIKE, as numbers: 5.5 writes with it, and 6.3 may ring the same ones again. Notes are midi numbers; the sound is "coin" (three takes, recorded at 68, 80, 92).
/** Everything rings on one grid (s): three to a coin when she runs as she likes to, two when she hurries. One doesn't hear it, one hears that it's music. */
export const GRID = 0.0421;
/** HIGH(n): the coin on the n-th height of the road (wrote.js › note(v), 0 … 9). LOW: the notes under it, one every eight coins; with the ten above them it's never wrong. (A flat, F, D flat, E flat, as the radio in chapter 1.) */
export const STEPS = [0, 2, 4, 7, 9], HIGH = n => 68 + STEPS[n % 5] + 12 * Math.floor(n / 5), LOW = [44, 41, 37, 39, 44, 48, 37, 39];
/** For the mouth (sound.js): which take is nearest to a note, and how fast it plays then. M.play("coin", { ...ringing(m), vol }) */
export const ringing = m => { const take = m < 74 ? 1 : m < 86 ? 2 : 3; return { take, rate: 2 ** ((m - 56 - take * 12) / 12) }; };
