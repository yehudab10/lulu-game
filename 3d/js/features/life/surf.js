// features/life/surf.js — 🌊 THE SEA IS HEARD (ci/soundsync): Coney Island and Tel Aviv had waves without a sound. The shore's own frame says where the foam is
// (ctx.life.sea), so it swells as a wave runs up the sand and hisses back with it: no timer of its own. From the water's edge nearest to her.
import { L, soundsOn } from "./common.js";
import { loop } from "./sounds.js";
export const SEA = { x: 0, y: 0, z: 0, k: 0, at: -9, h: null, gain: 0 };
/** Every frame, from the shore: the water's edge nearest to her (world) and `in01`, how fast the first strip of foam is coming in (1) or going out (0). */
export function sea(x, z, in01) { SEA.x = x; SEA.z = z; SEA.k = in01; SEA.at = L.time; }
export function tickSurf() {
    const on = L.on && soundsOn() && L.time - SEA.at < 0.4 && L.time >= SEA.at;
    if (!on) { surfStop(); return; }
    SEA.gain = (0.4 + 0.6 * SEA.k * SEA.k) * (L.quiet ? 0.6 : 1);
    if (!SEA.h || !SEA.h.alive) SEA.h = loop("lifeSurf", SEA, { gain: SEA.gain, prio: 0.6 }); else SEA.h.set({ gain: SEA.gain, rate: 0.94 + 0.12 * SEA.k });
}
export function surfStop() { if (SEA.h) SEA.h.stop(0.5); SEA.h = null; SEA.gain = 0; }
