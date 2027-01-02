// features/fivemin/thumbs.js — WHAT'S UNDER THE THUMBS. A stick on the screen is a promise: it's there when it does something. A scene says so every frame it wants less than everything;
// whoever says nothing has stick and pedals. "soft": she walks by herself; nothing is drawn, and a thumb put down there has the stick at once.
import { input } from "../../input.js";
const S = { stick: "on", pedals: true, one: false }, on = { stick: "on", pedals: true, one: false, horn: false }; let css = null;
/** stick: "on" · "soft" · "off"; pedals: true · false · "horn" (the scene drives, and the horn is hers: gas and brake would do nothing) */
export const stick = how => { S.stick = how; }, pedals = there => { S.pedals = there; };
/** One ✋ is enough: the sign on the thing itself is seen, and the round button below is only felt (it's there, it works, it isn't drawn). Every frame, like the others. */
export const one = () => { S.one = true; };
export const thumbs = on;
/** Something in a film wants a ✋ (or can be driven, or walked): a film hides everything under the thumbs, and for as long as that it's there after all; what there is of it, the two above say. */
export const under = there => { const tc = document.getElementById("touch"); if (tc) tc.style.opacity = there ? "1" : "0"; };
/** Once a frame (stage.js); `there`: the story has the screen. */
export function tick(there) {
    if (!css) { css = document.createElement("style"); css.textContent = "#stickZone,.pedals{transition:opacity .35s}body.sm-stick-soft #stickZone,body.sm-stick-off #stickZone,body.sm-nopedals .pedals{opacity:0}body.sm-onehand .tbtn[id$=Hand]{opacity:0!important}body.sm-stick-off #stickZone,body.sm-nopedals .pedals,body.sm-nopedals .pedals *{pointer-events:none!important}body.sm-hornonly .pedals .tbtn:not(#tHonk){opacity:0!important;pointer-events:none!important}"; document.head.appendChild(css); }
    const how = !there ? "on" : S.stick === "soft" && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.05 ? "on" : S.stick, P = !there || S.pedals, p = !!P; S.stick = "on"; S.pedals = true; { const h = P === "horn"; if (h !== on.horn) { on.horn = h; document.body.classList.toggle("sm-hornonly", h); } } { const o = there && S.one; S.one = false; if (o !== on.one) { on.one = o; document.body.classList.toggle("sm-onehand", o); } }
    if (how !== on.stick) { on.stick = how; document.body.classList.toggle("sm-stick-soft", how === "soft"); document.body.classList.toggle("sm-stick-off", how === "off"); } if (p !== on.pedals) { on.pedals = p; document.body.classList.toggle("sm-nopedals", !p); }
}
