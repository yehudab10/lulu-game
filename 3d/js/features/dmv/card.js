// features/dmv/card.js — 🪪 her licence in the 📱 (a pinned row in 💬 Messages → the card): a drawn ID card — her photo
// (drawn, the DMV's three famous takes: eyes shut / hostage / fine), the name, the class, the points as pips against the
// limit, a SUSPENDED stamp, and each record with when it fades. Words stay as hidden text for screen readers + tests.
import { css } from "../../core/ctx.js";
import { TUNE, L } from "./data.js";
import * as LC from "./licence.js";

css("dmv", `.dmv-wrap { padding: 4px 2px 8px; }
.dmv-card { position: relative; margin: 4px auto 10px; max-width: 360px; aspect-ratio: 1.586; border-radius: 14px; overflow: hidden; color: #1B2A3A;
  background: linear-gradient(135deg, #EAF3FB 0%, #D5E6F5 55%, #F7E8F1 100%); box-shadow: 0 3px 0 rgba(30,78,140,.25), 0 8px 18px rgba(30,78,140,.18); }
.dmv-card .dc-top { display: flex; align-items: center; justify-content: space-between; padding: 7px 12px; background: #1E4E8C; color: #fff; font: 800 13px var(--font); letter-spacing: .06em; }
.dmv-card .dc-top small { font-weight: 700; opacity: .85; font-size: 11px; }
.dmv-card .dc-body { display: grid; grid-template-columns: 34% 1fr; gap: 10px; padding: 9px 12px; }
.dmv-card .dc-photo { border-radius: 8px; background: #5C8DC9; aspect-ratio: .8; overflow: hidden; box-shadow: inset 0 0 0 2px rgba(255,255,255,.6); }
.dmv-card .dc-photo svg { width: 100%; height: 100%; display: block; }
.dmv-card .dc-name { font: 800 17px/1.05 var(--font); letter-spacing: .02em; }
.dmv-card .dc-row { font: 700 11px/1.3 var(--font); color: #3D5670; margin-top: 3px; }
.dmv-card .dc-pips { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 7px; }
.dmv-card .dc-pip { width: 12px; height: 12px; border-radius: 50%; background: rgba(30,78,140,.14); box-shadow: inset 0 -1.5px 0 rgba(0,0,0,.08); }
.dmv-card .dc-pip.on { background: #FFB300; } .dmv-card .dc-pip.on.hot { background: #E53935; } .dmv-card .dc-pip.spent { background: #B0BEC5; }
.dmv-card .dc-pts { font: 800 22px/1 var(--font); margin-top: 6px; font-variant-numeric: tabular-nums; } .dmv-card .dc-pts small { font-size: 11px; font-weight: 700; color: #3D5670; }
.dmv-card .dc-stamp { position: absolute; right: 8%; top: 42%; transform: rotate(-14deg); border: 4px solid #D32F2F; color: #D32F2F; border-radius: 10px; padding: 2px 10px;
  font: 900 24px var(--font); letter-spacing: .08em; background: rgba(255,255,255,.55); animation: dcStamp .35s cubic-bezier(.2,1.6,.4,1) both; }
.dmv-card .dc-stamp.test { border-color: #2E7D32; color: #2E7D32; font-size: 17px; }
@keyframes dcStamp { from { transform: rotate(-14deg) scale(1.8); opacity: 0; } to { transform: rotate(-14deg) scale(1); opacity: 1; } }
.dmv-recs { list-style: none; margin: 0; padding: 0; }
.dmv-recs li { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 10px; background: #F3EDF5; margin-bottom: 5px; font: 600 13px var(--font); }
.dmv-recs li b { margin-left: auto; font-variant-numeric: tabular-nums; white-space: nowrap; } .dmv-recs li.off { opacity: .55; text-decoration: line-through; }
.dmv-recs li small { color: #6d5a70; font-weight: 600; white-space: nowrap; }
.dmv-how { font: 600 12px var(--font); color: #6d5a70; text-align: center; margin: 6px 0 0; }
body.tv .dmv-card { max-width: 560px; } body.tv .dmv-card .dc-name { font-size: 26px; } body.tv .dmv-recs li { font-size: 19px; }
@media (prefers-reduced-motion: reduce) { .dmv-card .dc-stamp { animation: none; } }`);

/** Her face as the DMV sees it (k: 0 eyes shut · 1 the hostage stare · 2 fine). */
export function faceSvg(k = 0) {
    const eyes = k === 0 ? `<path d="M37 52 q5 3 10 0 M53 52 q5 3 10 0" stroke="#3E2723" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        : `<circle cx="42" cy="52" r="${k === 1 ? 3.6 : 2.8}" fill="#3E2723"/><circle cx="58" cy="52" r="${k === 1 ? 3.6 : 2.8}" fill="#3E2723"/>`;
    const mouth = k === 1 ? `<path d="M43 66 h14" stroke="#8D3B4A" stroke-width="2.4" stroke-linecap="round"/>` : `<path d="M42 64 q8 6 16 0" stroke="#8D3B4A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 125" aria-hidden="true"><rect width="100" height="125" fill="#5C8DC9"/>
<path d="M14 125 q0 -32 36 -34 q36 2 36 34z" fill="#EC407A"/>
<ellipse cx="50" cy="50" rx="29" ry="31" fill="#5D4037"/><ellipse cx="50" cy="55" rx="21" ry="24" fill="#FFD7B5"/>
<path d="M27 46 q6 -24 23 -24 q19 0 24 24 q-12 -10 -24 -10 q-13 0 -23 10z" fill="#5D4037"/>
<path d="M60 22 l12 -8 l2 13z M60 22 l14 3 l-6 10z" fill="#FF4081"/><circle cx="62" cy="23" r="3.5" fill="#F50057"/>
${eyes}<circle cx="38" cy="60" r="3.5" fill="#FFAB91" opacity=".6"/><circle cx="62" cy="60" r="3.5" fill="#FFAB91" opacity=".6"/>${mouth}</svg>`;
}

/** The card + the records (the pin's view). */
export function cardHtml() {
    const recs = LC.records(), pts = LC.points(), s = LC.S.susp, test = LC.testBooked();
    const spent = recs.filter(r => r.spent && !r.faded).reduce((a, r) => a + r.pts, 0);
    let pips = "";
    for (let i = 0; i < TUNE.limit; i++) pips += `<i class="dc-pip${i < pts ? " on" + (pts >= TUNE.warnAt ? " hot" : "") : i < pts + spent ? " spent" : ""}"></i>`;
    const stamp = s ? (test ? `<div class="dc-stamp test">ROAD TEST</div>` : `<div class="dc-stamp">SUSPENDED</div>`) : "";
    const words = s ? (test ? L.rowTest : L.rowSusp(LC.daysLeft())) : L.rowOk(pts, LC.nextFade());
    const list = recs.filter(r => !r.faded).slice(0, 8).map(r => `<li class="${r.spent ? "off" : ""}"><span>${r.what}</span><small>${r.spent ? "spent" : `fades in ${r.fadesIn} d`}</small><b>+${r.pts}</b></li>`).join("");
    return `<div class="dmv-wrap"><div class="dmv-card" role="img" aria-label="${L.cardName}, ${pts} ${+pts === 1 ? "point" : "points"}${s ? ", suspended" : ""}">
<div class="dc-top"><span>${L.cardState}</span><small>${L.cardKind}</small></div>
<div class="dc-body"><div class="dc-photo">${faceSvg(LC.S.photo || 0)}</div>
<div><div class="dc-name">${L.cardName}</div><div class="dc-row">${L.cardClass}</div><div class="dc-pts">${pts}<small> / ${TUNE.limit} points</small></div><div class="dc-pips">${pips}</div></div></div>${stamp}</div>
<div class="ic-vh"><p>${words}</p></div>
${list ? `<ul class="dmv-recs">${list}</ul>` : `<p class="dmv-how">${L.cardNone}</p>`}<p class="dmv-how">${L.cardHow}</p></div>`;
}
/** The pinned row in 💬 Messages. */
export function rowOf() {
    const s = LC.S.susp;
    return { icon: "🪪", color: s ? "#C62828" : "#1E4E8C", title: L.rowTitle, sub: s ? (LC.testBooked() ? L.rowTest : L.rowSusp(LC.daysLeft())) : L.rowOk(LC.points(), LC.nextFade()) };
}
