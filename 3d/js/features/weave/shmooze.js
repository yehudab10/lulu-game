// features/weave/shmooze.js — 📰 THE MIDWOOD SHMOOZE on KUKKER: the front page the whole town reads (features/scandal), page six (what somebody saw HER do: connect's tales), and a letter to the paper:
// what she knows about somebody, with the page clipped on by hand (clip.js). The right page = the tip features/scandal has always had; a wrong one goes out as well.
import { ctx, css } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { ui } from "../../core/uisfx.js";
import { site } from "../computer/kukker.js";
import * as UI from "../apps/ui.js";
import { byId, fill } from "../connect/tales.js";
import { clip } from "./clip.js";
import { crooked } from "./otherbook.js";
import { page } from "../careers/newsboard.js";
import { L } from "./data.js";
import { S, R, live, safe, saveSoon, emit, note, evidence, did, holy, abroad } from "./state.js";

const P = L.shmooze, esc = UI.esc, V = { key: "", say: "", c: null };
css("shmoozesite", `
.sh { background: #FBF6EA; border-radius: 6px; padding: 14px 18px 16px; color: #2d2226; font-family: Georgia, "Times New Roman", serif; box-shadow: 0 3px 0 rgba(43, 27, 46, .16), inset 0 0 0 1px #cbbfa6; } .sh h3 { margin: 0; text-align: center; font-size: clamp(21px, 4.6vw, 34px); letter-spacing: .02em; border-bottom: 3px double #2d2226; padding-bottom: 6px; }
.sh h4 { margin: 12px 0 0; text-align: center; font-size: clamp(20px, 4vw, 32px); line-height: 1.12; text-wrap: balance; } .sh .by { margin: 6px 0 0; text-align: center; font-style: italic; font-size: 14px; } .sh-pic { display: block; width: min(100%, 300px); margin: 8px auto; border: 3px solid #2b1b2e; border-radius: 4px; filter: sepia(.35); } .sh-six { margin-top: 13px; padding-top: 9px; border-top: 1px solid #2d2226; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 7px 18px; } .sh-six b { grid-column: 1 / -1; font-size: 15px; } .sh-six p { margin: 0; font-size: 15px; line-height: 1.35; }
.sh-say { margin: 0; font-weight: 700; font-size: 16px; text-align: center; color: #1B6B34; } .sh-say.bad { color: #B3261E; }
`);
const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
/** What somebody saw her do lately, the biggest first (connect › the talk of the town). */
export function six(n = 4) {
    const T = safe(() => save3d.f.connect.talk.tales, []); return T.map(r => ({ r, t: byId(r.id) })).filter(x => x.t && x.t.what && !/^guest/.test(x.r.id)).sort((a, b) => b.t.big - a.t.big || b.r.at - a.r.at).slice(0, n).map(x => { const s = `${herName()} ${fill(x.t.what, Object.assign({ n: "a lot", name: "somebody small" }, x.r.v), false)}.`; return s.replace(/\.\.$/, "."); });
}
/** Page one as the whole town reads it (careers/newsboard: her own byline, a story that is running, a picture of many hands on a couch, else the paper's headline of the day). */
const front = () => safe(() => page(), null) || safe(() => ctx.scandal.front(), null);
/** The page she clipped on goes out. right: what it should have been → what is said */
export function send(key, id) {
    V.key = ""; note("sent", { key, id }); emit("weave:sent", { id, right: id === "right" });
    if (id === "right") { const r = safe(() => ctx.scandal.use(key, "tip"), null); saveSoon(); return { ok: true, line: `${P.sent} ${(r && r.line) || ""}`.trim() }; }
    R.later(S, "print", 0.25, id); if (id === "book") evidence("The other book, sent to a newspaper", 3, true); saveSoon(); return { ok: false, line: P.wrong[id] || P.sent };
}
/** What is printed the next morning (index.js › what is due). */
export function printed(id) {
    if (id === "book") safe(() => (ctx.power && ctx.power.on && ctx.power.scandal ? ctx.power.scandal({ who: "lulu", size: 2, src: "attached", head: `${herName().toUpperCase()} SENDS PAPER HER OWN SECRET BOOK. "SEE ATTACHED."` }) : ctx.scandal.open({ who: "lulu", size: 2, src: "attached", head: `${herName().toUpperCase()} SENDS PAPER HER OWN SECRET BOOK. "SEE ATTACHED."` })));
    else did("printed", id === "kugel" ? { generous: 1 } : { wild: 1 }, ["kvetchman"]); emit("weave:printed", { id });
}
const ART = `<svg viewBox="0 0 230 78" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(48 6) rotate(-3 66 40)" stroke="#2b1b2e" stroke-width="2.4" stroke-linejoin="round"><path d="M0 0h134v80H0z" fill="#FBF6EA"/><path d="M12 13h110" stroke-width="7"/><path d="M12 26h52v26H12z" fill="#90A4AE"/><path d="M74 28h48M74 37h48M74 46h36M12 60h110" stroke-width="3"/></g></svg>`;
site({ id: "shmooze", order: 3, name: P.name, line: P.line, url: P.url, color: "#CFD8DC", art: ART, show: () => live() && !abroad() && !holy() && !!safe(() => ctx.scandal.on, false), badge: () => safe(() => ctx.scandal.held().length, 0),
    stop() { if (V.c) V.c.stop(); V.c = null; V.key = ""; V.say = ""; }, back() { if (!V.key) return false; if (V.c) V.c.stop(); V.c = null; V.key = ""; return true; },
    render(el, api) {
        if (V.c) { V.c.stop(); V.c = null; }
        if (V.key) { const ids = ["kugel", "right", "me"].concat(crooked() ? ["book"] : []); el.innerHTML = `<p class="lp-note" style="text-align:center">${P.clip}</p>`; V.c = clip(el, { ids, done: id => { const r = send(V.key, id); V.say = r.line; V.bad = !r.ok; V.c = null; ui(r.ok ? "open" : "back"); api.refresh({ top: true }); } }); api.focus("#wcAct"); return; }
        const f = front(), H = safe(() => ctx.scandal.held(), []), O = safe(() => ctx.scandal.OFFICIALS, {}), X = six(), m = safe(() => ctx.missing.paper(), null);
        el.innerHTML = (V.say ? `<p class="sh-say${V.bad ? " bad" : ""}">${esc(V.say)}</p>` : "") + `<div class="sh"><h3>${P.name}</h3><h4>${esc((f && f.head) || P.quiet)}</h4><p class="by">${esc((f && f.by) || "by Yenta Kvetchman")}</p>${f && f.pic && /^data:image\/jpeg/.test(f.pic.src || "") ? `<img class="sh-pic" src="${esc(f.pic.src)}" alt="">` : ""}${m && m.head && !(f && String(f.head).toUpperCase() === String(m.head).toUpperCase()) ? `<h4 style="font-size:20px">${esc(m.head)}</h4>${m.body ? `<p class="by" style="font-style:normal">${esc(m.body)}</p>` : ""}` : ""}<div class="sh-six"><b>${P.six}</b>${X.length ? X.map(t => `<p>${esc(t)}</p>`).join("") : `<p>${P.none}</p>`}</div></div>` +
            H.map(h => `<button class="btn lp-row pa-row" data-wide="1" data-tip="${esc(h.key)}">${UI.tile("mail", "#C2447A", "tip")}<span class="lp-tx"><b>${P.send}: ${esc(P.about((O[h.who] || {}).short || "somebody").replace(/^W/, "w"))}</b><small>${esc(h.what)}</small></span></button>`).join("") + (H.length ? `<p class="lp-note">${P.sub}</p>` : "");
        el.querySelectorAll("[data-tip]").forEach(b => b.addEventListener("click", () => { V.key = b.dataset.tip; V.say = ""; ui("pick"); api.refresh({ top: true }); }));
    } });
export const shmoozeDebug = { V, six, send, printed, front };
