// features/athome/lampears.js — what one hears in 1.1 (lamp.js) and 1.2 (paper.js). The files: assets/fivemin/sound/home-*, curb-* (made by docs/next/five/sound/home.py, table in WHERE.md), played by the player Story Mode has (fivemin/sound.js).
// Whoever talks goes first: while somebody does, everything here is turned down.
import * as X from "../fivemin/sound.js";
import * as talk from "../fivemin/talk.js";
Object.assign(X.LOOPS, { "home-spins": 6, "curb-teeth": 5, "curb-flutter": 9, "curb-drags": 3 }); Object.assign(X.TAKES, { "home-nudge": 3, "home-sits": 3, "home-bare": 5, "curb-bed": 4 });
Object.assign(X.NEEDS, { homelamp: ["room-night", "home-spins", "home-nudge", "home-sits", "home-out", "home-bare", "home-door", "home-door-to", "home-wash", "home-basket"], homepaper: ["street-day", "one-bird", "curb-teeth", "curb-flutter", "curb-drags", "curb-snap", "curb-opens", "curb-gust", "curb-face", "curb-off", "curb-pot", "curb-seat", "curb-bed"] });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const load = X.load, free = X.free;
/** One mouth for a scene. hush: how much of everything is left right now (1, and .4 under a line) */
function mouth(place) { X.load(place); const M = X.mouth(); return { M, hush: 1, tick(dt) { this.hush += ((talk.speaking() ? 0.4 : 1) - this.hush) * (1 - Math.exp(-dt * 9)); M.tick(); }, play(n, o = {}) { return M.play(n, { ...o, vol: (o.vol ?? 1) * (talk.speaking() ? 0.4 : 1) }); }, stop() { M.stop(0.35); X.free(place); } }; }
/** 1.1. v: how fast the lamp goes round (radians a second) · once: how fast it goes by itself · under: 0 … 1 the basket is over it */
export function bedroom(once) {
    const E = mouth("homelamp"); let step = 0; E.update = (dt, { v = 0, under = 0, walk = 0 }) => {
        E.tick(dt); const M = E.M, k = clamp(Math.abs(v) / once, 0, 2.4); M.to("room-night", 0.55 * E.hush, { tc: 0.4 }); M.to("home-spins", (0.45 + 0.55 * clamp(k)) * (1 - 0.35 * under) * E.hush, { tc: 0.12, rate: 0.55 + 0.45 * k, hz: 9000 * Math.exp(-2.5 * under) });      /* (held, the motor pulls under the hand: slower, never silent) */
        if (walk) { step += dt; if (step > 0.36) { step = 0; E.play("home-bare"); } } else step = 0.3;
    }; return E;
}
/** 1.2. wind: 0 … 1 how much the paper flutters under the wiper · pull: how fast it's coming out (meters a second) · brush: she brushes her teeth */
export function street() {
    const E = mouth("homepaper"); let was = 0, bird = 2.2; E.update = (dt, { wind = 0, out = 0, brush = 0 }) => {
        E.tick(dt); const M = E.M, v = clamp(Math.abs(out - was) / Math.max(dt, 1e-3) / 0.35); was = out; M.to("street-day", 0.5 * E.hush, { tc: 0.4 }); M.to("curb-flutter", wind * E.hush, { tc: 0.15 }); M.to("curb-drags", v, { tc: 0.05 }); M.to("curb-teeth", brush * E.hush, { tc: 0.08, pan: -0.25 });
        if (bird > 0 && (bird -= dt) <= 0) E.play("one-bird", { vol: 0.5, pan: 0.5 });
    }; return E;
}
