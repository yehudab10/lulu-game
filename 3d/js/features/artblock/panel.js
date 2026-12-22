// features/artblock — the owner's little panel (only with ?artblock=1): TODAY | NEW, the hour, frames a second.
import { ctx } from "../../core/ctx.js";
export function makePanel({ AB, flip, lulu }) {
    if (document.getElementById("artPanel")) return;
    const css = document.createElement("style");
    css.textContent = `#artPanel{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(100px + env(safe-area-inset-top));z-index:9999;display:flex;flex-direction:column;gap:4px;align-items:stretch;text-align:center;font:700 13px/1 Fredoka,system-ui,sans-serif;user-select:none;-webkit-user-select:none}
#artPanel button{min-height:36px;padding:0 12px;border:0;border-radius:12px;background:rgba(22,20,32,.74);color:#fff;font:inherit;touch-action:manipulation;cursor:pointer}#artPanel button.on{background:#e91e63}#artPanel .fps{padding:0 8px;color:#fff;text-shadow:0 1px 3px #000;font-variant-numeric:tabular-nums}`;
    document.head.appendChild(css);
    const box = document.createElement("div"); box.id = "artPanel"; document.body.appendChild(box);
    const btn = (t, fn) => { const b = document.createElement("button"); b.textContent = t; b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); fn(); paint(); }); for (const n of ["pointerdown", "touchstart"]) b.addEventListener(n, e => e.stopPropagation(), { passive: true }); box.appendChild(b); return b; };
    const a = btn("TODAY", () => flip(false)), b = btn("NEW", () => flip(true)), T = ["noon", "dusk", "night"]; let ti = -1;
    const c = btn("Hour", () => { ti = (ti + 1) % 4; const A = ctx.atmos && ctx.atmos.debug; if (!A) return; if (T[ti]) { A.time(T[ti]); A.freeze(true); } else A.freeze(false); c.textContent = T[ti] ? T[ti][0].toUpperCase() + T[ti].slice(1) : "Hour"; });
    const l = btn("Lulu: hers", () => { l.textContent = lulu(!AB.newLulu) ? "Lulu: new" : "Lulu: hers"; }); if (AB.newLulu) l.textContent = "Lulu: new";
    const fps = document.createElement("span"); fps.className = "fps"; box.appendChild(fps);
    function paint() { a.classList.toggle("on", !AB.on); b.classList.toggle("on", AB.on); } paint();
    let n = 0, t0 = performance.now(); const tick = t => { n++; if (t - t0 > 2000) { fps.textContent = Math.round(n * 1000 / (t - t0)) + " fps"; n = 0; t0 = t; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
