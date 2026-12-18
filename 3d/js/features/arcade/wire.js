// features/arcade/wire.js — a throw / a shot / a spot in a few characters (base 36), for the group's update (net.js). The
// thrower plays the PACKED throw too (snap), so every screen that replays it through the same rules gets the same ball.
export const B36 = "0123456789abcdefghijklmnopqrstuvwxyz";
export const q36 = (v, a, b) => Math.max(0, Math.min(35, Math.round((v - a) / (b - a) * 35)));
export const u36 = (i, a, b) => a + (i / 35) * (b - a);
export function packThrow(t) { return B36[q36(t.aim, -1, 1)] + B36[q36(t.p, 0, 1)]; }
export function unpackThrow(s) { return { aim: u36(B36.indexOf(s[0]), -1, 1), p: u36(B36.indexOf(s[1]), 0, 1) }; }
/** A throw as it will be played everywhere (quantized). */
export const snap = t => unpackThrow(packThrow(t));
/** A hoops shot: its moment in the game (tenths of a second) + the throw — 4 characters. */
export function packShot(t, at) { const k = Math.max(0, Math.min(1295, Math.round(at * 10))); return B36[Math.floor(k / 36)] + B36[k % 36] + packThrow(t); }
export function unpackShot(s) { const k = B36.indexOf(s[0]) * 36 + B36.indexOf(s[1]); return Object.assign({ at: k / 10 }, unpackThrow(s.slice(2))); }
/** The claw's spot (−0.36..0.36 each way) in 2 characters. */
export const packSpot = (x, z) => B36[q36(x, -0.36, 0.36)] + B36[q36(z, -0.36, 0.36)];
