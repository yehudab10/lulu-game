// features/carcare/art.js — 🎨 the car-care row's DRAWN pictures (ci/lookpass7-carcare; golden rule 12a): the sponge, the
// body shop's hammer / toolbox / plunger, three tire sets, three exhausts — in the game's icon family (core/icons.js:
// a 24 × 24 grid, chunky rounded shapes, the ink outline, 2–3 flat colours, one white highlight), so the buy cards, the
// ✋ prompts and the 📱 Map rows show a picture, not an emoji. Plus the card's CONDITION METER (meter()): the car in
// its paint, its name and one drawn gauge (dirt / dents / tread / how loud) — a state shown, not a sentence.
import { icon } from "../../core/icons.js";
import { css } from "../../core/ctx.js";

const INK = "#2b1b2e";
const TIRE = "#3d3442", HUB = "#d9d2de", TREAD = "#8d8493";
const tire = (rim, extra = "") => `<circle class="a" cx="12" cy="12" r="9.4"/>
  <path class="n" d="M12 3.4v2M12 18.6v2M3.4 12h2M18.6 12h2M5.9 5.9l1.4 1.4M16.7 16.7l1.4 1.4M5.9 18.1l1.4-1.4M16.7 7.3l1.4-1.4" style="stroke:${TREAD};stroke-width:1.5"/>
  <circle class="c" cx="12" cy="12" r="5.6" style="fill:${rim}"/><circle class="b" cx="12" cy="12" r="3.4"/><circle class="k" cx="12" cy="12" r="1" style="stroke:none"/>
  <path class="h" d="M6.4 8.2a6.8 6.8 0 0 1 3.2-3.4l.5 1.1a5.6 5.6 0 0 0-2.6 2.8z"/>${extra}`;
const pipe = extra => `<rect class="a" x="2.2" y="8.6" width="12.4" height="6.8" rx="3.4"/><path class="n" d="M6 8.6v6.8" style="opacity:.35"/>
  <ellipse class="b" cx="14.6" cy="12" rx="2.2" ry="3.9"/><ellipse class="k" cx="14.9" cy="12" rx="1.1" ry="2.2" style="stroke:none"/>
  <path class="h" d="M3.6 10h7.6v1H3.6z"/>${extra}`;

// name: [a, b, c, inner markup] — the same colour roles as core/icons.js (a main, b second, c third, k ink, w white, h highlight)
const D = {
    sponge: ["#ffd84a", "#43c463", "#e0ad1f", `<path class="a" d="M3.2 10.6c0-1.6 1.2-2.8 2.8-2.8h11.6c1.6 0 2.8 1.2 2.8 2.8v4H3.2z"/><path class="b" d="M3.2 14.6h17.2v2.2c0 1.5-1.2 2.6-2.7 2.6H5.9c-1.5 0-2.7-1.1-2.7-2.6z"/>
      <g class="c" style="stroke:none"><ellipse cx="7" cy="11.2" rx="1.1" ry=".8"/><ellipse cx="11.4" cy="12.6" rx="1.3" ry=".9"/><ellipse cx="15.8" cy="10.8" rx=".9" ry=".7"/><ellipse cx="17.4" cy="13" rx=".7" ry=".5"/><ellipse cx="9.2" cy="9.4" rx=".6" ry=".45"/></g>
      <circle cx="16.8" cy="4.6" r="2.6" style="fill:#e3f6ff"/><path class="h" style="opacity:.95" d="M15.4 4a1.6 1.6 0 0 1 1.2-1.1l.2.8a.8.8 0 0 0-.6.5z"/><circle cx="20.6" cy="6.2" r="1.4" style="fill:#e3f6ff"/><path class="h" d="M5 9.2h4.4l-.5 1H5z"/>`],
    gossip: ["#fff3dc", "#8a5230", "#ff4f9a", `<path class="n" d="M17.4 11.4h1.4a2.4 2.4 0 0 1 0 4.8h-1.6" style="stroke-width:1.8"/><path class="a" d="M4 10.2h13.6v5.6c0 3-2.4 5.4-5.4 5.4H9.4c-3 0-5.4-2.4-5.4-5.4z"/>
      <path class="b" d="M5.2 11.4h11.2v1.4H5.2z" style="stroke:none"/><path class="h" d="M6 14h1.2v3.6H6z"/>
      <path class="c" d="M12.6 2.4h8.2a1.6 1.6 0 0 1 1.6 1.6v3.6a1.6 1.6 0 0 1-1.6 1.6h-4.4l-2.4 1.8V9.2h-1.4A1.6 1.6 0 0 1 11 7.6V4a1.6 1.6 0 0 1 1.6-1.6z"/>
      <circle cx="14.4" cy="5.8" r=".8" style="fill:#fff;stroke:none"/><circle cx="16.8" cy="5.8" r=".8" style="fill:#fff;stroke:none"/><circle cx="19.2" cy="5.8" r=".8" style="fill:#fff;stroke:none"/>`],
    hammer: ["#c9c1cf", "#c9844a", 0, `<g transform="rotate(-38 12 12)"><rect class="b" x="10.7" y="8.6" width="2.8" height="13" rx="1.3"/><path class="a" d="M4.6 3.4h11.2a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6H4.6L2.8 7.4V5.6z"/><path class="h" d="M5.6 4.6h8.6v1H5.6z"/></g>
      <path class="n" d="M17.6 16.6l2.6.6M15.8 19l1.2 2.2M19.4 13.6l2.2-.6" style="stroke-width:1.6"/>`],
    toolbox: ["#ff4b4b", "#c9c1cf", "#ffc62b", `<path class="n" d="M8.4 8.2V6a1.4 1.4 0 0 1 1.4-1.4h4.4A1.4 1.4 0 0 1 15.6 6v2.2" style="stroke-width:2"/><rect class="a" x="2.6" y="8.2" width="18.8" height="12" rx="2.2"/>
      <path class="n" d="M2.6 12.6h18.8" style="opacity:.45"/><rect class="c" x="10" y="11.2" width="4" height="3" rx=".8"/><path class="h" d="M4.4 9.6h5v1h-5z"/>`],
    plunger: ["#ff4f9a", "#c9844a", 0, `<rect class="b" x="10.7" y="2.4" width="2.6" height="11.6" rx="1.2"/><path class="a" d="M4.6 19.8c0-4 3.3-6.6 7.4-6.6s7.4 2.6 7.4 6.6z"/><rect class="a" x="3.4" y="19.4" width="17.2" height="2.2" rx="1.1"/>
      <path class="h" d="M7 18c.6-1.6 1.8-2.6 3.4-3l.2 1c-1.1.4-2 1.1-2.4 2.2z"/>`],
    "tire-all": [TIRE, HUB, "#9aa3ad", tire("#9aa3ad")],
    "tire-sport": [TIRE, HUB, "#ff4b4b", tire("#ff4b4b", `<path class="n" d="M.8 8.4h2.4M.6 12h1.8M.8 15.6h2.4" style="stroke:#ff4b4b;stroke-width:1.7"/>`)],
    "tire-rain": [TIRE, HUB, "#4aa8ff", tire("#4aa8ff", `<path class="c" d="M19.6 1.6c1.4 1.9 2.2 3.2 2.2 4.2a2.2 2.2 0 0 1-4.4 0c0-1 .8-2.3 2.2-4.2z" style="fill:#4aa8ff"/>`)],
    "pipe-stock": ["#c9c1cf", "#8d8493", "#e9e4ee", pipe(`<g style="stroke:none;fill:#d7d0dd"><circle cx="19.4" cy="11.4" r="2"/><circle cx="21.2" cy="9.2" r="1.4"/><circle cx="21.4" cy="13.4" r="1.1"/></g>`)],
    "pipe-loud": ["#c9c1cf", "#8d8493", "#ff9a2e", pipe(`<path class="c" d="M17.6 12l2.4-4.2.4 2.8 2.8-1.4-1.6 3 2 .8-2.6 1.2 1.4 2.8-3-1.6-.4 2.6z" style="fill:#ffc62b"/><path class="n" d="M18.4 5.2a8 8 0 0 1 3 2.2M18.4 18.8a8 8 0 0 0 3-2.2" style="stroke:#ff9a2e;stroke-width:1.6"/>`)],
    "pipe-quiet": ["#c9c1cf", "#8d8493", "#8fd3ff", pipe(`<path class="n" d="M17.8 4.8h3.4l-3.4 3.6h3.4" style="stroke:#4aa8ff;stroke-width:1.6"/>`)],
};

let cssDone = false;
const cache = new Map();
/** A drawn car-care picture as an SVG string (class "ic", so it sizes + outlines like the shared set). Unknown → core/icons. */
export function art(name, o = {}) {
    if (!D[name]) return icon(name, o);
    if (!cssDone) { icon("dot"); cssDone = true; }                  // (the shared .ic CSS, once)
    const key = name + "|" + (o.cls || "") + "|" + (o.size || "");
    let s = cache.get(key);
    if (s) return s;
    const [a, b, c, body] = D[name];
    let style = `--d-a:${a || "#fff"};--d-b:${b || "#fff"};--d-c:${c || INK}`;
    if (o.size) style += `;width:${o.size}px;height:${o.size}px`;
    s = `<svg class="ic ic-cc ic-${name}${o.cls ? " " + o.cls : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="${style}">${body}</svg>`;
    cache.set(key, s);
    return s;
}
export const ART = Object.keys(D);

// ── the condition meter (the card's head line) ──
css("carcare-meter", `
.cc-meter { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; min-width: 0; }
.cc-meter .cc-car { flex: none; width: 34px; height: 26px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--paint) 16%, #fff); }
.cc-meter .cc-car .ic { width: 26px; height: 26px; }
.cc-meter .cc-name { font-weight: 700; color: #3b2140; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; flex: 0 1 auto; }
.cc-meter .cc-gauge { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; flex: none; }
.cc-meter .cc-lab { font-size: 11px; font-weight: 800; letter-spacing: .05em; color: #6d5a70; text-transform: uppercase; white-space: nowrap; }
.cc-meter .cc-segs { display: inline-flex; gap: 3px; }
.cc-meter .cc-segs i { width: 13px; height: 10px; border-radius: 4px; background: #EDE4EF; box-shadow: inset 0 -2px 0 rgba(43, 27, 46, .08); }
.cc-meter .cc-segs i.on { background: var(--seg, #b8874f); box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .18); }
.cc-meter .cc-bar { width: 74px; height: 10px; border-radius: 999px; background: #EDE4EF; overflow: hidden; box-shadow: inset 0 -2px 0 rgba(43, 27, 46, .08); }
.cc-meter .cc-bar i { display: block; height: 100%; border-radius: 999px; background: var(--seg, #43c463); transition: width .4s cubic-bezier(.2, .8, .2, 1); }
.cc-meter .cc-st { font-size: 12px; font-weight: 800; padding: 2px 9px; border-radius: 999px; background: var(--chip, rgba(43, 27, 46, .07)); color: var(--chipc, #3b2140); white-space: nowrap; display: inline-flex; align-items: center; gap: 3px; }
.cc-meter .cc-st .ic { width: 16px; height: 16px; }
.cc-meter .cc-dent { width: 16px; height: 16px; }
.cc-meter .cc-pic .ic { width: 22px; height: 22px; }
@media (max-width: 560px), (max-height: 460px) { .cc-meter { gap: 6px; } .cc-meter .cc-car { width: 28px; height: 22px; } .cc-meter .cc-car .ic { width: 22px; height: 22px; }
  .cc-meter .cc-segs i { width: 10px; height: 9px; } .cc-meter .cc-bar { width: 54px; } .cc-meter .cc-lab { font-size: 10px; } .cc-meter .cc-st { font-size: 11px; padding: 1px 7px; } }
@media (max-width: 360px) { .cc-meter .cc-lab { display: none; } }
body.tv .cc-meter .cc-car { width: 48px; height: 36px; } body.tv .cc-meter .cc-car .ic { width: 36px; height: 36px; } body.tv .cc-meter .cc-lab, body.tv .cc-meter .cc-st { font-size: 16px; }
/* (sideways — a short screen: the shared buy card is a full-width box; a car-care card has 1–3 tiles, so it HUGS them: the
   picture column + one column per tile, centred; its tiles a touch bigger) */
@media (max-height: 520px) and (min-width: 561px) {
  .card.decor-card.shops-card.cc-card { width: auto; max-width: min(820px, calc(100vw - 24px)); }
  .cc-card .sp-main { grid-template-columns: 124px auto; justify-content: center; }
  .cc-card .sp-hero { width: 118px; height: 84px; }
  .shops-card.cc-card .sp-main > .dp-row { grid-template-columns: repeat(var(--cc-n, 3), 112px); gap: 8px; }
  .shops-card.cc-card .dp-opt { min-height: 82px; }
  .cc-card .cc-meter { min-width: 0; }
  .card.decor-card.shops-card.cc-card .menu .btn { min-width: 200px; }
}
@media (max-height: 400px) and (min-width: 561px) {
  .cc-card .sp-main { grid-template-columns: 100px auto; } .cc-card .sp-hero { width: 96px; height: 64px; }
  .shops-card.cc-card .sp-main > .dp-row { grid-template-columns: repeat(var(--cc-n, 3), 100px); gap: 6px; } .shops-card.cc-card .dp-opt { min-height: 66px; }
}
body.tv .cc-meter .cc-segs i { width: 20px; height: 14px; } body.tv .cc-meter .cc-bar { width: 120px; height: 14px; }
`);
const DENT = `<svg class="cc-dent" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="#cfc6d4" stroke="${INK}" stroke-width="1.4"/><path d="M4.6 9.4c1.2-1.8 5.6-1.8 6.8 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/></svg>`;
const NODENT = `<svg class="cc-dent" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="#EDE4EF" stroke="#cdbfd2" stroke-width="1.4"/></svg>`;
/** The head line: { paint, name, lab, gauge: { segs: [n, of, colour] | bar: [0..1, colour] | dents: [n, of] }, chip?: html, chipBg?, chipFg? } */
export function meter(o) {
    const g = o.gauge || {};
    let gauge = "";
    if (g.segs) { const [n, of, col] = g.segs; gauge = `<span class="cc-segs" style="--seg:${col}">${Array.from({ length: of }, (_, i) => `<i${i < n ? ` class="on"` : ""}></i>`).join("")}</span>`; }
    else if (g.bar) { const [k, col] = g.bar; gauge = `<span class="cc-bar" style="--seg:${col}"><i style="width:${Math.round(Math.max(0, Math.min(1, k)) * 100)}%"></i></span>`; }
    else if (g.dents) { const [n, of] = g.dents; gauge = `<span class="cc-segs">${Array.from({ length: of }, (_, i) => (i < n ? DENT : NODENT)).join("")}</span>`; }
    const chip = o.chip ? `<span class="cc-st" style="${o.chipBg ? `--chip:${o.chipBg};` : ""}${o.chipFg ? `--chipc:${o.chipFg}` : ""}">${o.chip}</span>` : "";
    return `<div class="cc-meter"><span class="cc-car" style="--paint:${o.paint}">${icon("car", { a: o.paint })}</span><span class="cc-name">${o.name}</span>`
        + `<span class="cc-gauge">${o.lab ? `<span class="cc-lab">${o.lab}</span>` : ""}${gauge}${chip}</span></div>`;
}
