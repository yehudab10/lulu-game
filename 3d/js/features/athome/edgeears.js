// features/athome/edgeears.js — 7.3, WHAT ONE HEARS: like a bowling ball overhead; the sea going home; the bow lying down; the town, sliding; a finger that stops it, and what bumps together behind it. ALL OF IT is over when the elevator's doors open (E.cut): the next thing is a second of silence (roofs.js).
import * as X_ from "../fivemin/sound.js";
X_.NEEDS.edge73 = ["rumble-above", "sea-leaves", "bow-lies-down", "houses-bump-1", "houses-bump-2", "houses-bump-3", "finger-stops-1", "finger-stops-2", "slide-street", "cup", "bulb-click", "motor", "shutter-pull"];
X_.LOOPS["slide-street"] = 10;          // (as in slidesound.js: whoever opens 7.3 first has never loaded that one, and a loop without a length threw in every frame)
export function ears73() {
    void X_.load("edge73"); const E = X_.mouth(), on = new Set(), play = (n, o) => { const h = E.play(n, o); if (h) { on.add(h); } return h; }; let n = 0, bed = 0;
    return { M: E, log: [], rumble() { play("rumble-above", { vol: 0.9 }); }, sea() { play("sea-leaves", { vol: 0.8 }); }, bow() { play("bow-lies-down", { vol: 0.9 }); }, stops() { play(`finger-stops-${1 + n++ % 2}`, { vol: 0.8 }); }, bump(k) { play(`houses-bump-${Math.min(3, Math.max(1, k))}`, { vol: 0.8 }); }, cup() { play("cup", { vol: 0.25, rate: 1.1 }); }, click() { play("bulb-click", { vol: 0.25, rate: 1.3 }); },
        slides(k) { bed = k; }, tick() { E.to("slide-street", 0.30 * bed, { tc: 0.25 }); E.tick(); }, /** hard */ cut() { bed = 0; for (const h of on) if (h.end) h.end(0.02); on.clear(); E.stop(0.02); }, stop() { this.cut(); X_.free("edge73"); } };
}
