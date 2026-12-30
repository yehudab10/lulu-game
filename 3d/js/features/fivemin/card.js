// features/fivemin/card.js — WORDS THAT NOBODY SAYS: the number and the name of a chapter, small, and, once, the story's own, big (late.js has it: nobody reads it before the bench). They lie on the picture; it goes on underneath. Nothing sounds.
let el = null, C = null;
function box() {
    if (el) return el; const st = document.createElement("style");
    st.textContent = `#smCard{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;z-index:28;opacity:0;color:#fdf6e6;font-family:Fredoka,system-ui,sans-serif;text-align:center;text-shadow:0 1px 18px rgba(0,0,0,.55),0 0 3px rgba(0,0,0,.5)}
#smCard.small{justify-content:flex-start;padding-top:calc(env(safe-area-inset-top,0px) + 15vh);font-weight:600;font-size:23px;letter-spacing:.17em}
#smCard.big{font-weight:600;font-size:min(11.2vw,92px);line-height:1.12;letter-spacing:.045em}#smCard.big i{position:absolute;inset:0;background:linear-gradient(rgba(4,7,14,.5),rgba(4,7,14,.62));z-index:-1}
@media (min-aspect-ratio:1/1){#smCard.small{padding-top:12vh}#smCard.big{font-size:min(8vw,92px)}}`;
    document.head.appendChild(st); el = document.createElement("div"); el.id = "smCard"; document.body.appendChild(el); return el;
}
/** lines: the words, one line each; big: the title. In, there, out: seconds of the story's time (tick). → resolves when it's gone */
export function show(lines, { big = false, fade = 0.9, stay = 2.2 } = {}) { const b = box(); b.className = big ? "big" : "small"; b.innerHTML = big ? "<i></i>" : ""; for (const l of lines) { const s = document.createElement("span"); s.textContent = l; b.appendChild(s); } return new Promise(res => { C = { t: 0, fade, stay, res }; }); }
export function tick(dt) { if (!C) return; C.t += dt; const { t, fade, stay } = C; el.style.opacity = t < fade ? t / fade : t < fade + stay ? 1 : Math.max(0, 1 - (t - fade - stay) / fade); if (t > 2 * fade + stay) { const r = C.res; clear(); r(); } }
/** "1 · THE BULB": the same for every chapter, over its first picture */
export const chapter = name => { show([name], { fade: 0.7, stay: 1.7 }); };
export function clear() { C = null; if (el) { el.style.opacity = 0; el.innerHTML = ""; } }
