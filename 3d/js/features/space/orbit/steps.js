// features/space/orbit/steps.js: 🪜 big things made a little at a time. A maker is a generator that stops wherever it can; all() runs it through at once (a bare page, a test), slow() a few thousandths of a second a frame, so nobody
// feels the ride being built while she goes up in the lift.
import { Parts } from "../site/parts.js";
export const all = g => { let r; do r = g.next(); while (!r.done); return r.value; };
/** slice() → a promise of the next frame; note(ms) = how long each piece took; ms = how much of a frame it may have */
export async function slow(g, slice, note = null, ms = 4) {
    let a = performance.now(), q = 1, r; do { const b = performance.now(), was = Parts.q; Parts.q = q; r = g.next(); q = Parts.q; Parts.q = was; const c = performance.now(); if (note) note(c - b); if (!r.done && c - a > ms) { await slice(); a = performance.now(); } } while (!r.done); return r.value;
}
