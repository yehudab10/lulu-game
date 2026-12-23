// features/gallery/slip.js — 🗒️ THE FOLDED CARD: nobody here says a number aloud. It slides across, unfolds, and there it is, in ink.
import { css } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
css("gallery-slip", `
#artSlip { position: fixed; left: 50%; top: 15%; z-index: 41; width: min(330px, 76vw); transform: translate(-50%, -30px) rotate(-7deg) scaleY(.1); transform-origin: 50% 0; opacity: 0; pointer-events: none; background: #FFFDF6; border-radius: 4px; padding: 20px 18px 24px; text-align: center; box-shadow: 0 14px 34px rgba(30,20,40,.35), inset 0 -40px 50px -40px rgba(120,100,80,.25); transition: transform .45s cubic-bezier(.2,.9,.25,1.15), opacity .15s; }
#artSlip.on { opacity: 1; transform: translate(-50%, 0) rotate(-2.5deg) scaleY(1); } #artSlip::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(90,70,60,.22); }
#artSlip b { display: block; font: italic 700 46px/1.05 Georgia, "Times New Roman", serif; color: #23305E; letter-spacing: .01em; } #artSlip small { display: block; font: italic 15px Georgia, serif; color: #8b8390; margin-bottom: 6px; } #artSlip.more b { color: #A3202E; }
@media (max-height: 460px) { #artSlip { top: 5%; padding: 9px 14px 12px; width: 240px; } #artSlip b { font-size: 32px; } #artSlip small { margin-bottom: 1px; font-size: 13px; } } body.tv #artSlip b { font-size: 70px; } body.tv #artSlip { width: 500px; }
`);
const el = document.createElement("div"); el.id = "artSlip"; document.body.appendChild(el);
export const slip = { el, show(n, word, red) { el.innerHTML = `<small>${word}</small><b>${Math.round(n).toLocaleString("en-US")}</b>`; el.classList.toggle("more", !!red); el.classList.add("on"); tone(1700, 0.03, "triangle", 0.05, 900); }, hide() { el.classList.remove("on"); } };
