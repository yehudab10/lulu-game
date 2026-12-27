// features/story/dedication.js — the owner's dedication: before the first evening (once), and the last page of the story. Black, the lines, nothing else: no sound, no button. Stepped by the stage (stage.js › frame), shown over everything but the pause card.
/** The words, all of them, for both places. A line in Hebrew letters is set right to left by itself; no line is ever broken. */
export const DEDICATION = ["In loving memory of", "Sarah\u00a0Tyberg\u00a0a\"h", "שרה\u00a0הינדא\u00a0בת\u00a0אברהם\u00a0הלוי\u00a0ע\"ה"];
const box = document.getElementById("words"), IN = 1.2, HOLD = 4, TAP = 1.5, OUT = 0.9;
let up = null, tapped = false; box.addEventListener("pointerup", () => { tapped = true; });
export const dedication = {
    get up() { return !!up; }, get lines() { return up ? [...box.children].map(p => p.textContent) : []; }, get light() { return up ? +box.style.opacity : 0; },
    /** → when it's gone again. hold: until she taps (the last page). */
    show({ hold = false } = {}) {
        box.textContent = ""; for (const l of DEDICATION) { const p = document.createElement("p"); p.textContent = l; if (/[\u0590-\u05ff]/.test(l)) { p.lang = "he"; p.dir = "rtl"; } box.appendChild(p); }
        box.style.opacity = 0; box.hidden = false; document.body.classList.add("words"); tapped = false;
        return new Promise(res => { up = { t: 0, out: 0, hold, res, ready: false }; const U = up, go = () => { U.ready = true; }; document.fonts.load('24px "Story Hebrew"', DEDICATION.join("")).then(go, go); setTimeout(go, 2500); });      // (the letters first, so that they don't change under her eyes; not for ever)
    },
    step(dt, P) {
        const U = up; if (!U || !U.ready) return; U.t += dt; const go = tapped || P.confirm || P.interact; tapped = false;
        if (!U.out && (U.t > TAP && go || !U.hold && U.t > IN + HOLD)) U.out = U.t; const a = U.out ? Math.max(0, 1 - (U.t - U.out) / OUT) : 1; box.style.opacity = Math.min(1, U.t / IN) * a;
        if (U.out && a <= 0) { up = null; box.hidden = true; document.body.classList.remove("words"); U.res(); }
    },
};
