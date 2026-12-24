// features/weave/everybody.js — 👥 EVERYBODY, the town's directory on KUKKER. It knows nothing the game doesn't: a family's page is homes' own household (who lives there, when the house stands
// empty today: homes/life.js, the same dice the door throws) and the facts their safe is opened with (homes/safes.js › factsOf), told by the people who can't keep them to themselves.
// It tells THEM who looked. From her own computer that is Lulu; from a public one it is somebody. And her own page says who has been looking at her, long before anybody rings the bell.
import { ctx, css } from "../../core/ctx.js";
import { site, own } from "../computer/kukker.js";
import { panes, row, pickable, twoNow } from "../computer/books.js";
import * as UI from "../apps/ui.js";
import { doors, factsOf, note as toNotes } from "../homes/safes.js";
import { identity, when, sceneFor, presentCast, TRAITS } from "../homes/life.js";
import { L } from "./data.js";
import { GONE, LATE } from "./links-data.js";
import { away, late, lateRead, louPage, pageOf, sawLine, tellOn } from "./links.js";
import { MORE_LOOK, S, R, live, safe, saveSoon, emit, note, kase, size } from "./state.js";

const E = L.everybody, esc = UI.esc, V = { id: "", from: 0, api: null }, PER = 7;
css("everybody", `
.lphone .ev-hd { display: flex; align-items: center; gap: 12px; margin: 0; } .ev-hd svg { width: 132px; height: 66px; flex: none; border-radius: 14px; background: #DCEBFA; } .ev-hd b { display: block; font-size: 21px; line-height: 1.15; } .ev-hd small { display: block; font-size: 14px; font-weight: 600; opacity: .74; margin-top: 2px; line-height: 1.3; }
.ev-day { display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; margin-top: 2px; } .ev-day i { height: 34px; border-radius: 6px 6px 3px 3px; background: #FFD54F; box-shadow: inset 0 0 0 2px rgba(43, 27, 46, .16); position: relative; } .ev-day i.s { background: #3F4A7A; } .ev-day i.o { background: repeating-linear-gradient(135deg, #ECEFF1 0 5px, #CFD8DC 5px 10px); } .ev-day i.n::after { content: ""; position: absolute; left: 50%; top: -8px; margin-left: -6px; border: 6px solid transparent; border-top-color: #C2447A; }
.ev-hrs { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 600; opacity: .66; } .ev-key { display: flex; gap: 14px; flex-wrap: wrap; font-size: 13px; font-weight: 600; } .ev-key span::before { content: ""; display: inline-block; width: 13px; height: 13px; border-radius: 4px; margin-right: 6px; vertical-align: -2px; background: var(--k); box-shadow: inset 0 0 0 2px rgba(43, 27, 46, .16); }
.ev-now { font-weight: 700; font-size: 16px; margin: 0; } .ev-say { margin: 0; padding: 9px 13px; border-radius: 15px 15px 15px 4px; background: #F1F3FC; font-weight: 600; font-size: 15px; line-height: 1.35; } .ev-tell { margin: 0; font-size: 13.5px; font-weight: 700; color: #B3261E; } .ev-tell.no { color: #1B6B34; }
.ev-sec { margin: 4px 0 -2px; font-size: 13px; font-weight: 700; opacity: .66; }
`);
const HEAD = { mom: ["#6D4C41", 1, 0], dad: ["#4E342E", 1, 1], boy: ["#8D6E63", 0.74, 1], girl: ["#A1664B", 0.74, 0], baby: ["#D7A86E", 0.55, 2], bubbe: ["#CFC8C0", 0.95, 0], zeidy: ["#E0E0E0", 0.95, 1] };
/** The family, as they'd stand for a picture. */
export function portrait(cast) {
    const L_ = cast.filter(k => HEAD[k]).slice(0, 6), pet = cast.find(k => k === "cat" || k === "dog"), C = ["#5C6BC0", "#C2447A", "#2F7D4A", "#E8833A", "#00838F", "#8E5CC2"], step = 112 / Math.max(1, L_.length);
    return `<svg viewBox="0 0 132 66" aria-hidden="true"><path d="M0 50h132v16H0z" fill="#A5C98B"/>${L_.map((k, i) => { const [h, s, w] = HEAD[k], x = 10 + step * (i + 0.5), y = 60 - 30 * s; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><path d="M-13 32c0-15 4-20 13-20s13 5 13 20z" fill="${C[i % 6]}"/><circle r="11" fill="#FFD9B8"/>${w === 2 ? `<path d="M-3-10q3-6 5 0" stroke="${h}" stroke-width="3" fill="none"/>` : w ? `<path d="M-11-1a11 11 0 0 1 22 0c-3-5-8-6-11-6s-8 1-11 6z" fill="${h}"/>` : `<path d="M-13 9c-3-26 29-26 26 0-1-9-4-13-13-13s-12 4-13 13z" fill="${h}"/>`}<circle cx="-4" cy="1.5" r="1.5" fill="#2b1b2e"/><circle cx="4" cy="1.5" r="1.5" fill="#2b1b2e"/><path d="M-3.6 5q3.6 3 7.2 0" stroke="#2b1b2e" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`; }).join("")}${pet ? `<g transform="translate(121 54)"><ellipse rx="8" ry="6" fill="${pet === "cat" ? "#F57C00" : "#8D6E63"}"/><circle cx="-6" cy="-6" r="5" fill="${pet === "cat" ? "#F57C00" : "#8D6E63"}"/><circle cx="-8" cy="-7" r="1" fill="#2b1b2e"/></g>` : ""}</svg>`;
}
const plural = n => (/(s|z|x|sh|ch)$/i.test(n) ? n + "es" : n + "s"), address = h => safe(() => ctx.realestate.home(h.key).address, ""), folks = h => h.cast.filter(k => k !== "cat" && k !== "dog");
/** The day of a house, twelve windows: "h" somebody's home · "o" out · "s" asleep. */
export function day(home) { const w = when(); return Array.from({ length: 12 }, (_, i) => { const hour = i * 2 + 1, q = Object.assign({}, w, { hour }); if (hour < 6 || hour >= 23) return "s"; return safe(() => presentCast(home, sceneFor(home, q), q).filter(k => k !== "cat" && k !== "dog").length, 1) ? "h" : "o"; }); }
const nowOf = home => { const w = when(); if (w.hour < 6 || w.hour >= 23) return "s"; return safe(() => presentCast(home, sceneFor(home, w), w).filter(k => k !== "cat" && k !== "dog").length, 1) ? "h" : "o"; };
/** The lived-in doors, the nearest first (from where her car stands), the ones she looked at on top. */
function people() {
    const ok = id => safe(() => ctx.homes.livedIn(id), true), at = safe(() => (ctx.foot.active && ctx.foot.pos) || ctx.car.pos, { x: 0, z: 0 });
    return safe(() => doors().filter(h => h.name && h.ap && ok(h.key)), []).map(h => ({ h, d: Math.hypot(h.ap.x - at.x, h.ap.z - at.z) - (S.looks[h.key] ? 1e6 : 0) })).sort((a, b) => a.d - b.d).map(x => x.h);
}
const byKey = key => safe(() => doors().find(h => h.key === key), null);
/** What the family has told the whole world about itself (never a word about the children: there's a rule). */
export function posted(home) { const F = factsOf(home), out = []; if (F.anniv) out.push(E.anniv(F.anniv.date)); out.push(E.year(F.year.year, F.year.what), E.houseno(F.houseno.num)); if (F.phone) out.push(E.phone(F.phone.num)); return out; }
/** She opens a family's page. */
function look(home) { const mine = own(), n = R.look(S, home.key, plural(home.name), mine); saveSoon(); note("look", { key: home.key, n, mine }); emit("stat", { id: "kukkerLooks", n: 1 }); emit("weave:look", { key: home.key, n, own: mine }); safe(() => toNotes(home, E.note + posted(home).join(" "))); }

const more = () => MORE_LOOK.flatMap(f => safe(f, []));
/** Who has been looking at HER. The people who will ring her bell one day are on it first, under the names they use here. */
export function lookers() {
    const out = [], P = kase(), W = L.who, F = safe(() => ctx.feds.file, null), A = safe(() => ctx.feds.debug.audit.A, null), M = safe(() => ctx.feds.debug.marshal.M, null);
    if (P && P.P.stage >= 2) out.push("beeps"); else if (P && (P.P.stage === 1 || size() >= 4)) out.push("van");
    if (F && F.sure >= 1) out.push("line"); if (A && safe(() => ctx.feds.debug.R.owed(A), 0) > 300) out.push("add"); if (M && M.stage) out.push("soup");
    if (safe(() => ctx.evil.debug.S && Object.values(ctx.evil.debug.S.runs).some(r => r.heat > 40), false)) out.push("book"); if (safe(() => ctx.scandal.herHeat(), 0) > 0) out.push("yenta"); if (S.done.sneeze == null && safe(() => P.P.items.some(i => /sneezed/.test(i.what)), false)) out.push("gang"); if (S.done.chair == null) out.push("spatz");
    return out.concat(["glick", "ava", "ima"]);
}
export const urgent = () => lookers().filter(k => ["beeps", "van", "line", "add", "soup", "book"].includes(k)).length;
/** Somebody who left (features/gone): an auto-reply. No face, no "last seen": this is never a notice about a missing person. */
function lost(r, id) {
    const g = pageOf(id), G = GONE; if (!g) { V.id = ""; return; }
    r.innerHTML = `<div class="ev-hd"><div><b>${esc(g.r.name)}</b><small>${esc(G.sub)}</small></div></div><p class="ev-say">${esc(g.last)}</p><p class="ev-say">${esc(g.hint)}</p>${g.tell ? `<button class="btn pa-btn${V.arm === id ? " b-primary" : ""}" data-tellon="1">${V.arm === id ? G.sure : G.tell}</button>` : ""}`;
    const b = r.querySelector("[data-tellon]"); if (b) b.addEventListener("click", () => { if (V.arm !== id) { V.arm = id; V.api.refresh(); V.api.focus("[data-tellon]"); return; } V.arm = ""; if (tellOn(id)) { V.id = ""; V.api.toast(G.told); V.api.refresh({ top: true }); } });
}
/** Her page while the town thinks she's gone: what they wrote; who reads it is a line too. */
function lateYou(r) { r.innerHTML = `<div class="ev-hd">${portrait(["girl"])}<div><b>${esc(LATE.name)}</b><small>${esc(LATE.sub)}</small></div></div><p class="ev-tell${own() ? "" : " no"}">${esc(own() ? LATE.seen : LATE.hall)}</p><p class="ev-sec">${esc(LATE.head)}</p>` + LATE.wrote.filter(x => !x[2] || S.done[x[2]] != null).map(x => `<p class="ev-say"><b>${esc(x[0])}</b><br>${esc(x[1])}</p>`).join(""); lateRead(own()); }
function lou(r) { const L_ = louPage(); if (!L_) return; r.innerHTML = `<div class="ev-hd"><div><b>${esc(L_.name)}</b><small>${esc(L_.sub)}</small></div></div><p class="ev-sec">${E.youHead}</p>` + (L_.looks || []).map(x => `<p class="ev-say"><b>${esc(x[0])}</b><br>${esc(x[1])}</p>`).join(""); }
function you(r) { if (late()) return lateYou(r); r.innerHTML = `<div class="ev-hd">${portrait(["girl"])}<div><b>${E.hers[0]}</b><small>${E.hers[1]}</small></div></div><p class="ev-sec">${E.youHead}</p>` + lookers().map(k => `<p class="ev-say"><b>${esc(L.who[k][0])}</b><br>${esc(L.who[k][1])}</p>`).concat(more().map(x => `<p class="ev-say"><b>${esc(x[0])}</b><br>${esc(x[1])}</p>`)).join(""); }
function family(r, h) {
    identity(h); const D = day(h), n = nowOf(h), who = safe(() => ctx.homes.who(h.key), null), ad = address(h), at = Math.min(11, Math.floor(when().hour / 2)), says = (h.traits || []).map(t => L.says[t]).filter(Boolean);
    r.innerHTML = `<div class="ev-hd">${portrait(h.cast)}<div><b>The ${esc(plural(h.name))}</b><small>${esc([ad, who && who.label].filter(Boolean).join(" · "))}</small></div></div>
        <p class="ev-now">${n === "o" ? E.out : n === "s" ? E.asleep : E.home}</p><p class="ev-sec">${E.hours}</p><div><div class="ev-day" role="img" aria-label="${E.hours}">${D.map((d, i) => `<i class="${d}${i === at ? " n" : ""}"></i>`).join("")}</div><div class="ev-hrs"><span>12 am</span><span>6 am</span><span>noon</span><span>6 pm</span><span>12 am</span></div></div><div class="ev-key"><span style="--k:#FFD54F">home</span><span style="--k:#CFD8DC">out</span><span style="--k:#3F4A7A">asleep</span></div>
        <p class="ev-sec">${E.posted}</p>${[sawLine(h.key)].filter(Boolean).concat(posted(h)).map(t => `<p class="ev-say">${esc(t)}</p>`).join("")}<p class="ev-sec">${E.said}</p>${says.map(t => `<p class="ev-say">${esc(t)}</p>`).join("")}<p class="ev-tell${own() ? "" : " no"}">${own() ? E.tells : E.hall}</p>`;
}
const ART = `<svg viewBox="0 0 230 78" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 60h230v18H0z" fill="#7CB342"/>${[14, 62, 112, 160].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 22 : 16})"><path d="M0 18L22 0l22 18v32H0z" fill="${["#F6CF7A", "#EF9A9A", "#90CAF9", "#CE93D8"][i]}" stroke="#2b1b2e" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="22" width="11" height="11" fill="#FFF59D" stroke="#2b1b2e" stroke-width="2"/><rect x="26" y="26" width="10" height="24" fill="#6D4C41" stroke="#2b1b2e" stroke-width="2"/></g>`).join("")}</svg>`;
site({ id: "everybody", order: 1, name: E.name, line: E.line, url: E.url, color: "#BFE3F7", art: ART, show: () => live(), badge: () => (own() ? urgent() : 0), stop() { V.id = ""; V.from = 0; },
    back() { if (V.id && !twoNow()) { V.id = ""; return true; } return false; },
    render(el, api) {
        V.api = api; const all = people(), n = all.length, from = n ? V.from % n : 0, L_ = all.slice(from, from + PER); const gone_ = late(), lp = louPage(); if (V.id === "lou" && !lp) V.id = ""; if (!own() && !gone_ && V.id === "you") V.id = ""; /* (her own page while she is "gone": only if she goes and looks) */ if (!V.id && twoNow()) V.id = own() && !gone_ ? "you" : (L_[0] || {}).key || ""; const h = V.id && V.id !== "you" ? byKey(V.id) : null, k = lookers().length + more().length, miss = away().slice(0, 4);
        panes(el, V.id, l => {
            l.innerHTML = (own() || gone_ ? row("ev", "you", V.id === "you", `<span class="lp-av" style="--c:#C2447A">${UI.tile("user", "#C2447A", "you", "sm")}</span>`, gone_ ? LATE.name : E.you, gone_ ? LATE.sub : E.youSub(k)) : "") + (lp ? row("ev", "lou", V.id === "lou", `<span class="lp-av" style="--c:#8D6E63">${UI.tile("user", "#8D6E63", "lou", "sm")}</span>`, lp.name, lp.sub) : "") + `<p class="ev-sec">${E.near}</p>` + (L_.length ? L_.map(x => row("ev", x.key, V.id === x.key, `<span class="lp-av" style="--c:#7A6FD6"><b style="font-size:19px;color:#4B4694">${esc(x.name[0])}</b></span>`, "The " + plural(x.name), address(x) || `${folks(x).length} at the table`)).join("") : `<p class="lp-note">${E.none}</p>`) + (n > PER ? `<button class="btn pa-btn b-quiet" data-evmore="1">${from + PER >= n ? E.less : E.more}</button>` : "") + (miss.length ? `<p class="ev-sec">${GONE.sec}</p>` + miss.map(x => row("ev", "gone:" + x.id, V.id === "gone:" + x.id, `<span class="lp-av" style="--c:#90A4AE"><b style="font-size:19px;color:#37474F">${esc(x.name.replace(/^(Mrs?|Dr)\. /, "")[0])}</b></span>`, x.name, GONE.sub)).join("") : "");
            pickable(l, "ev", id => { V.id = id; const f = byKey(id); V.arm = ""; if (f) look(f); api.refresh({ top: !twoNow() }); api.focus(`[data-ev="${id}"]`); }); const m = l.querySelector("[data-evmore]"); if (m) m.addEventListener("click", () => { V.from = from + PER >= n ? 0 : from + PER; api.refresh({ top: true }); });
        }, r => { if (h) family(r, h); else if (/^gone:/.test(V.id)) lost(r, V.id.slice(5)); else if (V.id === "you") you(r); else if (V.id === "lou") lou(r); });
    } });
export const everybodyDebug = { V, people, look, lookers, day, posted, byKey };
export { TRAITS };
