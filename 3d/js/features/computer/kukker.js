// features/computer/kukker.js — 👀 KUKKER, the browser (roadmap 117): ONE tile on every computer, and behind it a handful of the town's own sites. Not a row per feature: a site is a PLACE
// people go to (the directory, the back pages, the paper), and what a feature has to say stands on one of those. Made up from end to end; nothing goes to any server; nothing here is by another player.
//   site({ id, order, name, line, url, color, icon, show?() → bool, badge?(), render(el, api), back?() → bool, stop?(), full?() → bool (this page wants the whole window) })
// She may look from anywhere: her own computer knows it was she, a public one only knows it was somebody (weave/everybody.js).
import { ctx, css, emit } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import * as UI from "../apps/ui.js";
import { add } from "./programs.js";
import { CS } from "./screen.js";
import { L } from "../weave/data.js";

const esc = UI.esc, safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { console.error("[kukker]", e); return d; } };
export const SITES = new Map(), V = { site: "", api: null };
export const site = def => { SITES.set(def.id, def); return def; };
const list = () => [...SITES.values()].filter(s => !s.show || safe(() => s.show(), false)).sort((a, b) => (a.order || 50) - (b.order || 50));
/** Is this a computer of her own (her desk, her bag)? */
export const own = () => !!CS.m;
css("kukker", `
.lc-body > .pa.kk { max-width: 1160px !important; width: 100%; margin: 0 auto; gap: 12px; } .lc-body > .pa.kk.in { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.kk-bar { flex: none; display: flex; align-items: center; gap: 9px; height: 38px; padding: 0 14px 0 9px; border-radius: 999px; background: #fff; box-shadow: inset 0 0 0 2px rgba(47, 54, 112, .16); font-weight: 600; font-size: 14.5px; color: #4b3a4f; } .kk-bar svg { width: 27px; height: 27px; flex: none; } .kk-bar b { color: #2F3670; }
.kk-top { text-align: center; padding: 8px 0 2px; } .kk-logo { display: inline-flex; align-items: center; gap: 3px; font-weight: 800; font-size: 50px; line-height: 1; letter-spacing: .01em; color: #2F3670; } .kk-logo svg { width: 46px; height: 46px; } .kk-top p { margin: 6px 0 0; font-weight: 600; font-size: 16px; color: #6a586e; }
.kk-eye { animation: kkLook 5.5s ease-in-out infinite; } @keyframes kkLook { 0%, 38%, 100% { transform: translateX(0); } 44%, 60% { transform: translateX(3.2px); } 66%, 84% { transform: translateX(-3.2px); } }
.kk-sites { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; }
.lphone .btn.kk-site { display: block; width: 100%; max-width: none; text-align: left; padding: 0; border-radius: 20px; overflow: hidden; background: #fff; box-shadow: 0 4px 0 rgba(43, 20, 60, .18); min-height: 128px; } .lphone .btn.kk-site.focus { transform: none; box-shadow: 0 0 0 4px #FFC62B, 0 4px 0 rgba(43, 20, 60, .18); }
.kk-art { display: block; height: 78px; background: var(--c); } .kk-art svg { display: block; width: 100%; height: 100%; } .kk-tx { color: var(--ink); white-space: normal; display: block; padding: 9px 14px 12px; } .kk-tx b { display: block; font-size: 17px; letter-spacing: .01em; } .kk-tx small { display: block; margin-top: 2px; font-size: 13.5px; font-weight: 600; opacity: .72; line-height: 1.25; }
.kk-foot { margin: 2px 6px 0; text-align: center; font-size: 13px; font-weight: 600; color: #7b6a80; }
.kk-page { min-height: 0; flex: 1; display: flex; flex-direction: column; } .kk-page { gap: 10px; } .kk-page > * { flex: none; } .kk-page > .pa.bk { max-width: none !important; } .kk-page > .pa.bk.two { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(230px, 320px) minmax(0, 1fr); gap: 14px; }
@media (max-aspect-ratio: 1/1) { .kk-sites { grid-template-columns: 1fr; } .lphone .btn.kk-site { display: grid; grid-template-columns: 118px 1fr; align-items: center; min-height: 92px; } .kk-art { height: 100%; min-height: 92px; } .kk-logo { font-size: 44px; } }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) { .kk-bar { height: 30px; font-size: 13.5px; } .kk-top { padding: 0; } .kk-logo { font-size: 32px; } .kk-logo svg { width: 30px; height: 30px; } .kk-top p { display: none; } .kk-art { height: 54px; } .lphone .btn.kk-site { min-height: 100px; } .lc-body > .pa.kk { gap: 8px; } }
@media (prefers-reduced-motion: reduce) { .kk-eye { animation: none; } }
`);
const EYE = `<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="13" ry="14" fill="#fff" stroke="#2b1b2e" stroke-width="2.6"/><g class="kk-eye"><circle cx="16" cy="17" r="6.2" fill="#2F7D4A"/><circle cx="16" cy="17" r="3" fill="#2b1b2e"/><circle cx="18" cy="14.6" r="1.7" fill="#fff"/></g></svg>`;
const bar = url => `<div class="kk-bar">${EYE}<span><b>${L.kukker.bar}</b>${url ? ` › ${esc(url)}` : ""}</span></div>`;
export function open(id) { const s = SITES.get(id); if (!s || (s.show && !safe(() => s.show(), false))) return false; V.site = id; emit("computer:site", { id, own: own() }); return true; }
const leave = () => { const s = SITES.get(V.site); V.site = ""; if (s && s.stop) safe(() => s.stop()); };
add({ id: "kukker", show: () => list().length > 0, title: () => { const s = SITES.get(V.site); return s ? s.name : L.kukker.name; }, tile: () => ({ icon: "eye", color: "#2F7D4A", title: L.kukker.name, small: L.kukker.small, badge: list().reduce((n, s) => n + (s.badge ? safe(() => s.badge(), 0) : 0), 0) || null }),
    stop: leave,
    back() { const s = SITES.get(V.site); if (!s) return false; if (s.back && safe(() => s.back(), false)) { V.api.refresh({ top: true }); return true; } leave(); V.api.refresh({ top: true }); return true; },
    render(el, api) {
        V.api = api; const s = SITES.get(V.site);
        if (s && s.full && safe(() => s.full(), false)) { safe(() => s.render(el, api)); return; }
        if (s) { el.innerHTML = `<div class="pa kk in">${bar(s.url)}<div class="kk-page"></div></div>`; const p = el.querySelector(".kk-page"); safe(() => s.render(p, api)); return; }
        el.innerHTML = `<div class="pa kk">${bar("")}<div class="kk-top"><span class="kk-logo">KU${EYE}${EYE}ER</span><p>${L.kukker.go}</p></div><div class="kk-sites">${list().map(x => { const n = x.badge ? safe(() => x.badge(), 0) : 0; return `<button class="btn kk-site" data-site="${esc(x.id)}" style="--c:${x.color}"><span class="kk-art">${x.art || ""}</span><span class="kk-tx"><b>${esc(x.name)}</b><small>${esc(x.line)}</small></span>${n ? `<i class="lp-badge" style="position:absolute;right:10px;top:10px">${n}</i>` : ""}</button>`; }).join("")}</div><p class="kk-foot">${own() ? L.kukker.foot : L.kukker.pub}</p></div>`;
        el.querySelector(".kk-sites").addEventListener("click", e => { const b = e.target.closest("[data-site]"); if (b && open(b.dataset.site)) { ui("pick"); api.refresh({ top: true }); } });
    } });
export const kukkerDebug = { V, SITES, open, list, own, ctx };
