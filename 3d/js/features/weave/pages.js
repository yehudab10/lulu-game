// features/weave/pages.js — 📌 THE BACK PAGES on KUKKER: a handful of ads. Some are only odd, one prints names, one is the Fixer's, and one, if there is something in her computer, is the Bureau's
// and can be told from the others by reading it (nobody crooked keeps office hours). She writes back to ONE, a pin goes on her Map, and the rest happens on a corner, on her own feet (street.js).
import { ctx, css } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import { site, own } from "../computer/kukker.js";
import * as UI from "../apps/ui.js";
import { PROGS } from "../computer/programs.js";
import { ADS, L, USED, WHO } from "./data.js";
import { S, R, live, safe, saveSoon, emit, note, kase, size, holy, abroad, pin } from "./state.js";

const P = L.pages, esc = UI.esc, V = { id: "", say: "", jobs: false }, EXTRA = [];
css("backpages", `
.bp { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; align-items: start; } .bp-h { margin: 0; text-align: center; font: 800 25px Georgia, "Times New Roman", serif; letter-spacing: .06em; color: #3b2a2f; border-top: 3px double #8d7b6a; border-bottom: 3px double #8d7b6a; padding: 5px 0; }
.lphone .btn.bp-ad { display: block; width: 100%; text-align: left; padding: 13px 15px 12px; border-radius: 4px; background: #FBF3DF; color: #3b2a2f; box-shadow: inset 0 0 0 2px #8d7b6a, 0 3px 0 rgba(43, 27, 46, .14); font-family: Georgia, "Times New Roman", serif; white-space: normal; line-height: 1.35; } .lphone .btn.bp-ad.focus { transform: none; box-shadow: inset 0 0 0 2px #8d7b6a, 0 0 0 4px #FFC62B; } .lphone .btn.bp-ad.on { background: #FFF9D6; box-shadow: inset 0 0 0 3px #C2447A; }
.bp-ad b { display: block; font-size: 17px; letter-spacing: .04em; } .bp-ad span { display: block; font-size: 15px; font-weight: 400; margin: 4px 0 5px; } .bp-ad i { font-size: 13.5px; font-weight: 400; opacity: .8; }
.bp-th { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 6px 18px; font-family: Georgia, "Times New Roman", serif; color: #3b2a2f; } .bp-th p { margin: 0; font-size: 15px; line-height: 1.35; } .bp-th i { display: block; font-size: 13.5px; opacity: .8; } .bp-do { display: grid; gap: 8px; } .bp-say { margin: 0; font-weight: 700; font-size: 15px; color: #1B6B34; text-align: center; } .bp-cell { display: grid; gap: 8px; }
`);
/** What she sold somebody once (features/evil): its kind, or "". */
export const victim = () => safe(() => { const E = ctx.evil.debug.S, D = E.done[E.done.length - 1]; return D && USED[D.id] ? D.id : ""; }, "");
const NEED = {
    warm: () => true, fixer: () => !!safe(() => ctx.underworld.live && ctx.hustle.offer, false) && !R.cold(S), victim: () => !!victim(),
    sneeze: () => !!safe(() => kase().P.items.some(i => /sneezed/.test(i.what)), false),
};
/** Another feature's ad: { id, head, body, sign, who (WHO's shape) | go() → a line, when(), first } */
export function ad(def) { if (!def || !def.id || !def.head) return false; const i = EXTRA.findIndex(x => x.id === def.id); if (i >= 0) EXTRA.splice(i, 1); EXTRA.push(def); return true; }
export const adOf = id => ADS.find(a => a.id === id) || EXTRA.find(a => a.id === id) || null;
export const today = () => R.page(S, ADS.filter(a => !a.need || NEED[a.need]()).concat(EXTRA.filter(a => !a.when || safe(() => a.when(), false))), size());
/** She writes back. → what it says */
export function write(id, k = -1) {
    const a = adOf(id); if (!a || !live()) return ""; note("write", { id }); emit("weave:write", { id, bait: !!a.bait }); emit("stat", { id: "adsAnswered", n: 1 });
    if (id === "driver") { S.done.driver = S.t; saveSoon(); const h = ctx.hustle; S.drive = 1; return h ? P.drove : ""; }
    if (a.go) { S.done[id] = S.t; saveSoon(); return safe(() => a.go(k), "") || ""; }
    if (id === "presser" && R.cold(S)) return P.gone; S.meet = { id, t: S.t, v: id === "again" ? victim() : "" }; saveSoon(); if (own() && !a.bait && a.id === "presser") S.told.pressed = 1; pin(a.who); return P.wrote;
}
const ART = `<svg viewBox="0 0 230 78" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#2b1b2e" stroke-width="2" stroke-linejoin="round">${[[12, 8, -4, "#FFF59D"], [66, 14, 3, "#FBF3DF"], [122, 6, -2, "#F8BBD0"], [174, 15, 5, "#C8E6C9"]].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="46" height="56" fill="${c}"/><path d="M7 14h32M7 23h32M7 32h22" stroke-width="2.6"/><circle cx="23" cy="2" r="4" fill="#E53935"/></g>`).join("")}</g></svg>`;
site({ id: "pages", order: 2, name: P.name, line: P.line, url: P.url, color: "#B98B5A", art: ART, show: () => live() && !abroad() && !holy(), stop() { if (V.jobs) { V.jobs = false; const g = PROGS.get("gigs"); if (g && g.stop) g.stop(); } V.id = ""; V.say = ""; },
    // (the odd jobs are an ad like any other: behind it the same page as ever, in the whole window)
    full: () => V.jobs, back() { if (!V.jobs) return false; const g = PROGS.get("gigs"); if (g && g.back && g.back()) return true; if (g && g.stop) g.stop(); V.jobs = false; return true; },
    render(el, api) {
        if (V.jobs) { const g = PROGS.get("gigs"); if (g && safe(() => g.show(), false)) { el.innerHTML = ""; return g.render(el, api); } V.jobs = false; }
        const TH = safe(() => ctx.missing.theories(), []).filter(x => x && x.text).slice(0, 3), T = today(), m = S.meet && adOf(S.meet.id), G = PROGS.get("gigs"), jobs = own() && G && safe(() => G.show(), false);
        el.innerHTML = `<h3 class="bp-h">${P.name}</h3>${V.say ? `<p class="bp-say">${esc(V.say)}</p>` : ""}<div class="bp">` + T.map(a => { const on = V.id === a.id, wait = m && m.id === a.id; return `<div class="bp-cell"><button class="btn bp-ad${on ? " on" : ""}" data-ad="${a.id}"><b>${esc(a.head)}</b><span>${esc(a.id === "again" ? USED[victim()] || "" : a.body)}</span><i>${esc(a.sign || "")}</i></button>${on ? `<div class="bp-do">${wait ? `<p class="bp-say">${P.waits}</p>` : a.opts ? a.opts.map((o, i) => `<button class="btn pa-btn${i ? "" : " b-primary"}" data-write="${a.id}" data-opt="${i}">${esc(o)}</button>`).join("") : `<button class="btn pa-btn b-primary" data-write="${a.id}">${a.id === "driver" ? P.driver : m ? P.other : P.write}</button>`}</div>` : ""}</div>`; }).join("") +
            (jobs ? `<div class="bp-cell"><button class="btn bp-ad" data-jobs="1"><b>${P.jobs}</b><span>${P.jobsSub}</span><i></i></button></div>` : "") + `</div>` + (TH.length ? `<p class="bp-h" style="font-size:17px">${P.think}</p><div class="bp-th">${TH.map(x => `<p>${esc(x.text)}<i>${esc(x.by)}</i></p>`).join("")}</div>` : "") + (T.length ? "" : `<p class="lp-note">${P.none}</p>`);
        el.addEventListener("click", e => { const a = e.target.closest("[data-ad]"), w = e.target.closest("[data-write]"); if (e.target.closest("[data-jobs]")) { V.jobs = true; ui("pick"); api.refresh({ top: true }); return; } if (w) { V.say = write(w.dataset.write, w.dataset.opt == null ? -1 : +w.dataset.opt); ui("open"); api.refresh({ top: true }); return; } if (a) { V.id = V.id === a.dataset.ad ? "" : a.dataset.ad; V.say = ""; ui("pick"); api.refresh(); api.focus(V.id ? `[data-write="${V.id}"]` : `[data-ad="${a.dataset.ad}"]`); } });
    } });
export const pagesDebug = { V, today, write, adOf, victim, NEED, EXTRA, WHO };
