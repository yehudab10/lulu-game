// features/hands/hud.js — 🙌 what's on her screen while her hands are on it, and only then: a ring that closes on the beat, how far it is, how many are at it, "Let go".
import { ctx, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
css("hands", `
.mhands { position: fixed; left: 50%; bottom: max(9%, 82px); transform: translateX(-50%); z-index: 7; display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; font-family: var(--font); color: #fff; }
.mhands .ring { position: relative; width: 92px; height: 92px; display: grid; place-items: center; }
.mhands .ring b { font-size: 17px; font-weight: 800; letter-spacing: .02em; text-shadow: 0 2px 4px rgba(43,27,46,.8); z-index: 1; }
.mhands .ring::before { content: ""; position: absolute; inset: 9px; border-radius: 50%; background: rgba(43,27,46,.66); border: 3px solid #fff; box-sizing: border-box; }
.mhands .ring i { position: absolute; inset: 9px; border-radius: 50%; border: 4px solid #FFD54F; box-sizing: border-box; will-change: transform; }
.mhands .ring.q3::before { background: #2E7D32; } .mhands .ring.q2::before { background: #9A6A00; } .mhands .ring.q1::before { background: #9B3B2E; }
.mhands .lvl { display: none; position: relative; width: 26px; height: 92px; border-radius: 13px; background: rgba(43,27,46,.66); border: 3px solid #fff; box-sizing: border-box; overflow: hidden; }
.mhands .lvl::before { content: ""; position: absolute; left: 0; right: 0; bottom: 56%; height: 32%; background: rgba(102,187,106,.75); }
.mhands .lvl i { position: absolute; left: 1px; right: 1px; height: 8px; border-radius: 4px; background: #FFD54F; }
.mhands.carry .ring { display: none; } .mhands.carry .lvl { display: block; }
.mhands .bar { width: 176px; height: 10px; border-radius: 5px; background: rgba(43,27,46,.66); overflow: hidden; border: 2px solid #fff; }
.mhands .bar i { display: block; height: 100%; width: 0; background: #FFD54F; }
.mhands .row { display: flex; align-items: center; gap: 12px; } .mhands .who { font-size: 14px; font-weight: 700; text-shadow: 0 1px 3px rgba(43,27,46,.9); min-height: 18px; text-align: center; max-width: 78vw; }
.mhands button { pointer-events: auto; min-height: 44px; padding: 0 18px; border-radius: 22px; border: 2px solid rgba(255,255,255,.8); background: rgba(43,27,46,.72); color: #fff; font: 700 15px var(--font); }
/* a screen on its side: one low row, so nothing stands in front of her */
@media (min-aspect-ratio: 1/1) { .mhands { bottom: max(6%, 40px); display: grid; grid-template-columns: auto auto auto; grid-template-areas: "ring who go" "ring bar go"; column-gap: 14px; row-gap: 4px; align-items: center; } .mhands .ring, .mhands .lvl { grid-area: ring; width: 78px; height: 78px; } .mhands .lvl { width: 26px; } .mhands .ring i, .mhands .ring::before { inset: 6px; } .mhands .ring b { font-size: 15px; } .mhands .who { grid-area: who; align-self: end; max-width: 34vw; } .mhands .bar { grid-area: bar; align-self: start; } .mhands button { grid-area: go; } }
@media (min-aspect-ratio: 1/1) and (max-height: 460px) { .mhands { bottom: 10px; } .mhands .ring, .mhands .lvl { height: 66px; } .mhands .ring { width: 66px; } }
/* …and on a phone, with its thumbs' buttons: the ring + "Let go" stand beside the stick, what to do + the bar go up top ("Let go" lay on HEAVE: she pulled, and let go) */
@media (min-aspect-ratio: 1/1) and (max-height: 460px) {
    body.touch .mhands { left: calc(max(24px, env(safe-area-inset-left)) + 138px); transform: none; bottom: 12px; grid-template-columns: auto; grid-template-areas: "go" "ring"; justify-items: center; row-gap: 6px; }
    body.touch .mhands .who, body.touch .mhands .bar { position: fixed; left: 50%; transform: translateX(-50%); } body.touch .mhands .who { top: 62px; } body.touch .mhands .bar { top: 86px; }
}
@media (max-aspect-ratio: 1/1) and (max-width: 600px) {
    body.touch .mhands { left: 20px; transform: none; bottom: calc(max(24px, env(safe-area-inset-bottom)) + 152px); display: grid; grid-template-columns: auto auto; grid-template-areas: "who who" "ring go" "bar bar"; gap: 6px 10px; align-items: center; justify-items: center; }
    body.touch .mhands .ring, body.touch .mhands .lvl { grid-area: ring; height: 78px; } body.touch .mhands .ring { width: 78px; } body.touch .mhands .who { grid-area: who; } body.touch .mhands .bar { grid-area: bar; } body.touch .mhands button { grid-area: go; }
}
`);
let el = null, K = {};
export function show(kind, word, leave) {
    hide(); el = document.createElement("div"); el.className = "mhands" + (kind === "carry" ? " carry" : "");
    el.innerHTML = `<div class="who"></div><div class="ring"><i></i><b></b></div><div class="lvl"><i></i></div><div class="bar"><i></i></div><button type="button">${input.device === "touch" ? "" : glyph(ctx.state === "footRun" ? "jump" : "back") + " "}Let go</button>`;
    document.body.appendChild(el); K = { ring: el.querySelector(".ring"), hoop: el.querySelector(".ring i"), word: el.querySelector(".ring b"), lvl: el.querySelector(".lvl i"), bar: el.querySelector(".bar i"), who: el.querySelector(".who"), txt: {} };
    set("word", word); const b = el.querySelector("button"); b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); leave(); }); for (const n of ["pointerdown", "touchstart"]) b.addEventListener(n, e => e.stopPropagation(), { passive: true });
}
const set = (k, v) => { if (K.txt[k] !== v) { K.txt[k] = v; K[k].textContent = v; if (k === "word") K.word.style.fontSize = String(v).length > 6 ? Math.max(9, Math.floor(100 / String(v).length)) + "px" : ""; } };          // (a long word gets smaller, it stays inside the ring)
/** near: 0 far from the beat … 1 on it · q: how her last pull was (0 = none lately) · word: what the middle says. */
export function tick({ near, q, word, lvl, p, who }) {
    if (!el) return; K.hoop.style.transform = `scale(${(1 + (1 - near) * 0.75).toFixed(3)})`; K.hoop.style.opacity = (0.25 + 0.75 * near).toFixed(2); const c = "ring" + (q ? " q" + q : ""); if (K.txt.c !== c) K.ring.className = K.txt.c = c;
    set("word", word); K.lvl.style.bottom = `${(Math.min(1, lvl) * 84).toFixed(1)}%`; const w = Math.round(p * 200) / 2; if (K.txt.p !== w) { K.txt.p = w; K.bar.style.width = w + "%"; } set("who", who);
}
export function hide() { if (el) el.remove(); el = null; }
export const debug = { get el() { return el; }, tick: o => tick(o) };
