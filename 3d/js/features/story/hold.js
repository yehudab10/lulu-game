// features/story/hold.js — THE ONE BUTTON, held or let go (3d/docs/story/script/how-it-plays.md): ✕ / A, Space, Enter or E, a finger anywhere that isn't the stick or another button.
// `tap` (❚❚ menu: "Tap instead of holding") turns a press into "on" and the next one into "off".
import { input } from "../../input.js";
const K = new Set(), F = new Set(); let latch = false, was = false;
addEventListener("keydown", e => { if (/^(Space|Enter|NumpadEnter|KeyE)$/.test(e.code)) K.add(e.code); }); addEventListener("keyup", e => K.delete(e.code)); addEventListener("blur", () => { K.clear(); F.clear(); });
addEventListener("pointerdown", e => { if (e.target.closest && !e.target.closest("#stickZone, #pauseBtn, #menu, #opts, a")) F.add(e.pointerId); }, { capture: true, passive: true }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => F.delete(e.pointerId), { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) { K.clear(); F.clear(); latch = false; } });
export const hold = {
    down: false, edge: false,
    /** Once a step: `on` = the button is held, `edge` = this very moment it went down. */
    update(tapMode) { const raw = K.size > 0 || F.size > 0 || input.interactHeld, e = raw && !was; was = raw; if (tapMode) { if (e) latch = !latch; } else latch = false; this.edge = e; this.down = tapMode ? latch : raw; },
    /** What was held before a new thing began doesn't count for it. */
    release() { latch = false; },
};
