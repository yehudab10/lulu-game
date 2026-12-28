// features/story/hold.js — THE ONE BUTTON, held or let go (3d/docs/story/script/how-it-plays.md): ✕ / A, Space, Enter or E, a finger anywhere that isn't the stick or another button.
// `tap` (❚❚ menu: "Tap instead of holding") turns a press into "on" and the next one into "off".
import { input } from "../../input.js";
const K = new Set(), F = new Set(); let latch = false, was = false, hit = false;      // (hit: it went down since the last step, even if it is up again already: a slow phone draws ten times a second, a tap is shorter)
addEventListener("keydown", e => { if (/^(Space|Enter|NumpadEnter|KeyE)$/.test(e.code)) { K.add(e.code); if (!e.repeat) hit = true; } }); addEventListener("keyup", e => K.delete(e.code)); addEventListener("blur", () => { K.clear(); F.clear(); });
addEventListener("pointerdown", e => { if (e.target.closest && !e.target.closest("#stickZone, #pauseBtn, #enough, #menu, #opts, a")) { F.add(e.pointerId); hit = true; } }, { capture: true, passive: true }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => F.delete(e.pointerId), { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) { K.clear(); F.clear(); latch = hit = false; } });
export const hold = {
    down: false, edge: false, /** s this press has lasted · is it a hold and no tap: only that says "I am here", a wait that ends by itself never starts over for taps (test storythumb) */ for: 0, long: false,
    /** Once a step: `on` = the button is held, `edge` = this very moment it went down. */
    update(tapMode, dt = 1 / 60) { const raw = K.size > 0 || F.size > 0 || input.interactHeld || hit && !was, e = raw && !was; was = raw; hit = false; if (tapMode) { if (e) latch = !latch; } else latch = false; this.edge = e; this.down = tapMode ? latch : raw; this.for = this.down ? (e ? 0 : this.for + dt) : 0; this.long = this.for > 0.35; },
    /** What was held before a new thing began doesn't count for it. */
    release() { latch = false; this.for = 0; this.long = false; },
};
