// features/subway/sound.js — 🚇 WHAT THE TRAIN SOUNDS LIKE FROM WHERE SHE IS (ci/soundsync): the doors are heard as they move (the leaves start to
// slide, and arrive), the wheels as she really goes over the joints of the rail. Asked every frame with what the picture shows; nothing has a timer.
//   trainSound(st, { k: how open the doors are 0…1, v: m/s, z: metres along the line, near: 0…1, inside }) · trainQuiet(st)
import * as SFX from "../town/sfx.js";
/** A joint every 39 feet; the two axles of a truck go over it one after the other. */
export const RAIL = { joint: 11.9, axles: 2.1, doors: 0, clacks: 0, log: [] };
const say = (what, k) => { RAIL.log.push([what, +k.toFixed(3)]); if (RAIL.log.length > 24) RAIL.log.shift(); };
export function trainSound(st, { k = 0, v = 0, z = 0, near = 1, inside = false } = {}) {
    const was = st.k == null ? k : st.k, g = 0.7 * near; st.k = k;
    if (was !== k && g > 0.02) {
        if (was <= 0 || was >= 1) { RAIL.doors++; say(was <= 0 ? "opening" : "closing", k); SFX.doorsSlide(g, k > was); }
        if (k <= 0 || k >= 1) { say(k >= 1 ? "open" : "shut", k); SFX.doorsStop(g, k <= 0); }
    }
    const n = Math.floor(z / RAIL.joint), hop = st.n != null && Math.abs(n - st.n) === 1; st.n = n;
    if (hop && v > 1.5 && near > 0.05) { RAIL.clacks++; SFX.clack((inside ? 0.55 : 0.8) * near * Math.min(1, 0.35 + v / 18), Math.min(0.5, RAIL.axles / v)); }
    SFX.rumble(v > 0.2 ? near * (inside ? 0.12 + Math.min(1, v / 14) * 0.26 : 0.2 + Math.min(1, v / 14) * 0.45) : 0);
}
export function trainQuiet(st) { st.k = st.n = null; SFX.rumble(0); SFX.rumbleStop(); }
