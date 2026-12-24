// features/weave/otherbook.js — 📒 THE OTHER BOOK: whoever runs something crooked has two. It lies in Books on her own computer, and it is the first thing two agents would like to read. She takes it out
// of there and hides it with her own hands: in Ima's flour, or under Getzel's good boxes. While it is hidden a raid finds that much less. It can turn up: Ima bakes.
import { ctx, css, on } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { MORE } from "../computer/books.js";
import * as UI from "../apps/ui.js";
import { ui } from "../../core/uisfx.js";
import { tone } from "../interiors/fx.js";
import { L } from "./data.js";
import { S, live, safe, saveSoon, emit, note, kase, holy } from "./state.js";

const B = L.book, V = { say: "" };
css("otherbook", `.ob { background: #2F2A3C; color: #F3E9D2; border-radius: 16px; padding: 14px 18px; font-family: Georgia, "Times New Roman", serif; box-shadow: inset 0 0 0 4px #5b4a3a; } .ob b { display: block; font-size: 20px; margin-bottom: 6px; } .ob p { margin: 0; padding: 6px 0; border-bottom: 1px dashed rgba(243, 233, 210, .35); font-size: 16px; } .ob p:last-child { border: none; }`);
/** Does she have anything that wants a second book? */
export const crooked = () => !!S.book || safe(() => Object.keys(ctx.evil.debug.S.runs).length > 0, false) || safe(() => kase().P.items.some(i => ["evil", "finance", "corporate", "richcrime", "trade", "jewels", "gallery"].includes(i.by) && kase().E.weigh(kase().P, i) > 0.3), false) || safe(() => ctx.feds.debug.R.owed(ctx.feds.debug.audit.A) > 300, false);
/** How much less a raid finds. */
export const hidden = () => S.book === "flour" || S.book === "getzel";
function put(where) { S.book = where; saveSoon(); note("book", { where }); emit("weave:book", { where }); }
MORE.push({ id: "otherbook", show: () => live() && crooked(), row: () => ({ icon: "📒", color: "#4E342E", title: B.title, sub: B.sub[S.book] }),
    render(el, api) {
        const here = !S.book; el.innerHTML = `<p class="lp-note">${here ? B.head : B.sub[S.book] + "."}</p>${here ? `<div class="ob"><b>${B.title}</b>${B.rows.map(r => `<p>${UI.esc(r)}</p>`).join("")}</div>` : ""}<button class="btn lp-row pa-row" data-wide="1" data-ob="1"${hidden() ? " disabled" : ""}>${UI.tile("book", "#4E342E", "ob")}<span class="lp-tx"><b>${here ? B.take : S.book === "bag" ? B.back : B.sub[S.book]}</b><small>${here ? B.takeSub : B.why}</small></span></button>`;
        el.querySelector("[data-ob]").addEventListener("click", () => { if (hidden()) return; put(here ? "bag" : ""); ui(here ? "open" : "pick"); api.toast(here ? B.took : B.sub[""]); api.refresh(); });
    } });
/** The places: a ✋ of its own where it can be hidden (only while there is something to hide or to get out). */
function place(rt) {
    if (!live() || holy() || rt.data.weaveBook) return; const id = rt.def.id, home = id === "luluHome", shop = id === "dreidelStore"; if (!home && !shop) return;
    const mine = home ? "flour" : "getzel"; if (S.book !== "bag" && S.book !== mine) return; rt.data.weaveBook = 1; const at = home ? FLOUR : GETZ;
    rt.hot({ id: "weaveBook", x: at[0], z: at[1], r: 1.15, label: () => (S.book === "bag" ? (home ? B.flour : B.getz) : S.book === mine ? (home ? B.unflour : B.getzBack) : ""), enabled: () => S.book === "bag" || S.book === mine, action: async r => {
        const into = S.book === "bag"; put(into ? mine : "bag"); if (home) { r.burst && r.burst({ x: at[0], y: 1, z: at[1] - 0.5 }, ["#FFFFFF", "#F3E9D2"], 16, 1.6, 0.05); tone(120, 0.12, "sine", 0.09, 80); if (r.lulu.act) r.lulu.act("reach"); r.bubble(into ? B.in : B.out, r.lulu.obj, 3.4, { hold: true }); }
        else await r.say("Getzel", into ? B.getzOk : B.getzOut, { emoji: "💻", color: "#4553A8", person: r.byId.getzel });
    } });
}
export const FLOUR = [-8.0, -1.35], GETZ = [1.7, 1.45];
on("interior:enter", () => { const rt = current(); if (rt) safe(() => place(rt)); });
export const bookDebug = { V, crooked, hidden, put, place, FLOUR, GETZ };
