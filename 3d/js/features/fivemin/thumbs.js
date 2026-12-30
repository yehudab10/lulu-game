// features/fivemin/thumbs.js — WHAT'S UNDER THE THUMBS. A stick on the screen is a promise: it's there when it does something. A scene says so every frame it wants less than everything;
// whoever says nothing has stick and pedals. "soft": she walks by herself; nothing is drawn, and a thumb put down there has the stick at once.
import { input } from "../../input.js";
const S = { stick: "on", pedals: true }, on = { stick: "on", pedals: true }; let css = null;
/** stick: "on" · "soft" · "off" */
export const stick = how => { S.stick = how; }, pedals = there => { S.pedals = there; };
export const thumbs = on;
/** Once a frame (stage.js); `there`: the story has the screen. */
export function tick(there) {
    if (!css) { css = document.createElement("style"); css.textContent = "#stickZone,.pedals{transition:opacity .35s}body.sm-stick-soft #stickZone,body.sm-stick-off #stickZone,body.sm-nopedals .pedals{opacity:0}body.sm-stick-off #stickZone,body.sm-nopedals .pedals,body.sm-nopedals .pedals *{pointer-events:none!important}"; document.head.appendChild(css); }
    const how = !there ? "on" : S.stick === "soft" && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.05 ? "on" : S.stick, p = !there || S.pedals; S.stick = "on"; S.pedals = true;
    if (how !== on.stick) { on.stick = how; document.body.classList.toggle("sm-stick-soft", how === "soft"); document.body.classList.toggle("sm-stick-off", how === "off"); } if (p !== on.pedals) { on.pedals = p; document.body.classList.toggle("sm-nopedals", !p); }
}
