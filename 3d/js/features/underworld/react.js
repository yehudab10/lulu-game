// features/underworld — 🫳 THE REACTION ROW (ci/thieves, roadmap 80; the owner plays on a PHONE).
//
// A thief at arm's length (or one running off with her coins) puts ONE row of big buttons under her thumbs: each is
// something she can do right now (🤸 roll away · 👜 hold the bag · 🍳 the thing in her hand · 📞 Shomrim · 📣 stop thief).
// It is a control, not a pop-up: no card, nothing to close, it goes when the moment does. Where it sits: just above
// every bottom control it would cover (the stick, the on-foot buttons, the ✋ prompt — measured, so upright and on its
// side both work), centred, never under the top band. Each button fires on pointerdown (a thumb, not a click), shows its
// key / pad glyph off touch, and 1–4 on a keyboard press them in order. A thin bar on top runs down the window.
//
//   showRow({ title, frac: () => 0..1 | null, buttons: [{ id, icon, word, glyph?, act() }] })  · hideRow() · rowTick(dt)
//   rowShown() → [ids] (tests)
import { ctx, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";

css("uwReact", `
#uwReact { position: fixed; left: 50%; bottom: 120px; transform: translateX(-50%); z-index: 40; display: flex; flex-direction: column;
  align-items: stretch; gap: 6px; pointer-events: none; max-width: calc(100vw - 16px); }
#uwReact.hidden { display: none; }
#uwReact .uwr-t { align-self: center; font: 800 15px/1.2 system-ui, sans-serif; color: #fff; background: rgba(62, 20, 20, .86); padding: 5px 14px;
  border-radius: 14px; white-space: nowrap; text-shadow: 0 1px 0 rgba(0,0,0,.4); }
#uwReact .uwr-bar { height: 6px; border-radius: 4px; background: rgba(0,0,0,.35); overflow: hidden; }
#uwReact .uwr-bar.off { visibility: hidden; }
#uwReact .uwr-bar i { display: block; height: 100%; width: 100%; background: linear-gradient(90deg, #FFCA28, #FF7043); transform-origin: left; }
#uwReact .uwr-row { display: flex; gap: 8px; justify-content: center; pointer-events: auto; }
#uwReact button { min-width: 80px; min-height: 72px; padding: 6px 8px; border-radius: 18px; border: 3px solid #fff; background: #FFF8E1; color: #3E2723;
  font: 800 14px/1.1 system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  box-shadow: 0 4px 0 rgba(0,0,0,.35), 0 0 0 2px rgba(0,0,0,.15); touch-action: none; -webkit-tap-highlight-color: transparent; user-select: none; }
#uwReact button .e { font-size: 30px; line-height: 1; }
#uwReact button .glyph { font-size: 11px; opacity: .8; }
#uwReact button:active, #uwReact button.down { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.35); background: #FFE082; }
#uwReact button.call { background: #E8F5E9; }
@media (max-width: 420px), (max-height: 420px) { #uwReact button { min-width: 72px; padding: 6px 4px; font-size: 13px; } #uwReact .uwr-t { font-size: 13px; } }
body.uw-react #slot-bottom .prompt, body.uw-react #padHint { visibility: hidden; }
`);

const R = { el: null, ids: [], frac: null, acts: [], posT: 0, key: "" };
const BOTTOM = ["#stickBase", "#touch .tbtn", "#touchExtra > *", "#hud .hud-br .speedo"];

function el() {
    if (R.el) return R.el;
    const d = document.createElement("div");
    d.id = "uwReact"; d.className = "hidden";
    d.innerHTML = `<div class="uwr-t"></div><div class="uwr-bar"><i></i></div><div class="uwr-row"></div>`;
    document.body.appendChild(d);
    R.el = d;
    window.addEventListener("keydown", e => {
        if (!R.ids.length || !/^Digit[1-9]$/.test(e.code)) return;
        const i = +e.code.slice(5) - 1;
        if (i < R.acts.length) { e.preventDefault(); e.stopPropagation(); press(i); }
    }, { capture: true });
    return d;
}
function press(i) {
    const fn = R.acts[i];
    if (!fn) return;
    try { fn(); } catch (e) { console.error("[underworld] react", e); }
}

/** Show (or update) the row. Rebuilt only when what it offers changes. */
export function showRow(o) {
    const d = el();
    const key = o.title + "|" + o.buttons.map(b => b.id + b.word + b.icon).join(",") + "|" + input.device;
    R.frac = o.frac || null;
    R.acts = o.buttons.map(b => b.act);
    if (key !== R.key) {
        R.key = key;
        d.querySelector(".uwr-t").textContent = o.title;
        const row = d.querySelector(".uwr-row");
        const touch = input.device === "touch";
        row.innerHTML = o.buttons.map((b, i) => `<button type="button" data-uw="${b.id}" class="${b.cls || ""}"><span class="e">${b.icon}</span><span>${b.word}</span>${!touch ? (b.glyph ? glyph(b.glyph) : `<span class="glyph k">${i + 1}</span>`) : ""}</button>`).join("");
        [...row.children].forEach((btn, i) => btn.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); btn.classList.add("down"); setTimeout(() => btn.classList.remove("down"), 140); press(i); }));
        R.posT = 0;
    }
    R.ids = o.buttons.map(b => b.id);
    if (d.classList.contains("hidden")) { d.classList.remove("hidden"); document.body.classList.add("uw-react"); R.posT = 0; }
    d.querySelector(".uwr-bar").classList.toggle("off", !R.frac);
    if (R.posT <= 0) { R.posT = 0.25; place(); }
}
export function hideRow() {
    R.ids = []; R.acts = []; R.frac = null; R.key = "";
    if (R.el) R.el.classList.add("hidden");
    document.body.classList.remove("uw-react");
}
export const rowShown = () => R.ids.slice();

/** Where it sits (measured each 0.25 s): in the gap between the bottom-left controls (the stick) and the bottom-right
 *  ones (✋ / roll / jump) when it fits there (a phone on its side — the picture's middle stays clear: her and him);
 *  else centred just above whatever bottom control it would cover (upright). */
function place() {
    const d = R.el;
    if (!d || d.classList.contains("hidden")) return;
    const H = innerHeight, W = innerWidth;
    const w = d.offsetWidth || 340, hgt = d.offsetHeight || 110;
    const boxes = [];
    for (const sel of BOTTOM) for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height || r.top > H || r.bottom < H * 0.45) continue;
        const cs = getComputedStyle(e);
        if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
        boxes.push(r);
    }
    // the gap along the bottom edge (only what reaches down into the row's height counts)
    let gl = 8, gr = W - 8;
    for (const r of boxes) {
        if (r.bottom < H - hgt - 10) continue;
        if ((r.left + r.right) / 2 < W / 2) gl = Math.max(gl, r.right + 8); else gr = Math.min(gr, r.left - 8);
    }
    let cx = W / 2, low = 10;
    if (gr - gl >= w) cx = (gl + gr) / 2;
    else {
        const x0 = cx - w / 2 - 6, x1 = cx + w / 2 + 6;
        for (const r of boxes) if (!(r.right < x0 || r.left > x1)) low = Math.max(low, H - r.top + 8);
        if (low + hgt > H * 0.78) low = 8;
    }
    d.style.left = Math.round(cx) + "px";
    d.style.bottom = `calc(${Math.round(low)}px + env(safe-area-inset-bottom, 0px))`;
}

export function rowTick(dt) {
    if (!R.el || !R.ids.length) return;
    // (a dialog / the 📱 open: out of the way; back when it closes)
    const off = !!(ctx.dialogOpen || ctx.paused);
    R.el.style.visibility = off ? "hidden" : "";
    if (R.frac) { const f = Math.max(0, Math.min(1, R.frac() ?? 0)); R.el.querySelector(".uwr-bar i").style.transform = `scaleX(${f.toFixed(3)})`; }
    if ((R.posT -= dt) <= 0) { R.posT = 0.25; place(); }
}
