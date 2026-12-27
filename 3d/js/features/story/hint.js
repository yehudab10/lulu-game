// features/story/hint.js — "hold, then let go", without a word: whoever only taps for WAIT seconds sees a thumb print that presses, stays and lets go in the right rhythm, on the spindle or beside the sentence; after WORDS more
// seconds the words, once. Gone for good (kept in the story's save) when she has really held. Not in "tap" mode, not when her hands spin by themselves.
const WAIT = 5, WORDS = 10, REAL = 0.3, NEED = { spin: 2, tell: 1 }, $ = id => document.getElementById(id), box = $("thumb"), say = $("hold");
let kind = "", t = 0, held = 0, good = 0, beat = 0, last = null;
const off = () => { if (last) last.guide = false; box.hidden = say.hidden = true; box.classList.remove("down"); };
export const hint = {
    get up() { return !box.hidden; }, get words() { return !say.hidden; },
    /** now: "spin" | "tell" | "" · down: held · spin: its state · set: her settings (set.knows remembers) · learned(): save it */
    step(dt, now, down, spin, set, learned) {
        last = spin; const knows = set.knows || (set.knows = {}); if (now !== kind) { kind = now; t = held = good = beat = 0; off(); } if (!now || knows[now] || set.tap || (now === "spin" && (set.spins || spin.no))) return off();
        if (down) { const was = held; held += dt; if (was < REAL && held >= REAL) { t = beat = 0; if (++good >= NEED[now]) { knows[now] = 1; learned(); } return off(); } } else held = 0;
        t += dt; if (now === "spin") spin.guide = t >= WAIT; if (t < WAIT) return off(); const at = $(now === "spin" ? "spin" : "talk").getBoundingClientRect(); box.hidden = false; beat += dt;
        const press = now === "spin" ? spin.twist > 0 || spin.w < 0.48 : beat % 3.4 < 2.3; box.classList.toggle("down", press); box.style.left = `${(now === "spin" ? at.x + at.width * 0.5 : at.right - 58).toFixed(0)}px`; box.style.top = `${(now === "spin" ? at.bottom - 40 : at.y + 6).toFixed(0)}px`;
        if (t > WAIT + WORDS) { say.hidden = false; say.style.top = `${(now === "spin" ? at.bottom + 6 : at.y - 44).toFixed(0)}px`; }
    },
    clear() { kind = ""; off(); },
};
