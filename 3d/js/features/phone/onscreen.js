// features/phone — 🫳 "On my screen" (ci/hudaway; the owner 2026-12-06: "the player may not want to do imas list or xyz yet
// it's there on the screen and seems impossible to remove").
//
// THE ONE PUT-AWAY GESTURE (hud.js › PUT IT AWAY) has two halves: a tap on a line folds it into the 📱; and this row in
// 💬 Messages lists every line on the objective line that CAN go — each with Put away / Show — so a controller or a keyboard
// does the same (the 📱 opens on the touchpad / L3 / Tab), and anything put away comes back from here. A chase or a timed
// job is never listed: those stay on screen until they end.
import { css } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { addPin } from "./inbox.js";

css("phone-onscreen", `
.lp-acts { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.lp-acts .lp-mini { flex: 1 1 0; min-width: 120px; justify-content: center; }
.lp-onscreen .lp-bub { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; max-width: none; box-sizing: border-box; font-size: 15px; }
.lp-onscreen .lp-bub span b { display: inline; font-size: inherit; color: inherit; opacity: 1; }          /* (one line: the icon stood alone over the words) */
.lp-onscreen .lp-bub .lp-mini { flex: none; width: auto; margin: 0; }
`);

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const items = () => { try { return H.awayList ? H.awayList() : []; } catch (e) { return []; } };

addPin({
    id: "onscreen", order: 15,
    head: "On my screen", headIcon: "🫳",
    visible: () => items().length > 0,
    row() {
        const l = items(), away = l.filter(x => x.away).length;
        return { icon: "🫳", color: "#5E35B1", title: "On my screen", sub: away ? `${away} put away · tap to bring back` : "put a line away" };
    },
    render(el, api) {
        const l = items();
        el.innerHTML = `<div class="lp-chat lp-onscreen">${l.length ? l.map(x => `<div class="lp-bub" style="--c:${x.away ? "#9E9E9E" : "#5E35B1"}">
            <span>${esc(x.icon)} <b>${esc(x.label)}</b></span>
            <button class="btn lp-row lp-mini" data-id="${esc(x.id)}" data-act="${x.away ? "show" : "away"}">${x.away ? "Show on screen" : "Put away"}</button></div>`).join("")
            : `<p class="lp-empty">Nothing on your screen to put away.</p>`}</div>`;
        el.querySelectorAll("[data-id]").forEach(b => b.addEventListener("click", () => {
            if (b.dataset.act === "show") H.showAgain(b.dataset.id); else H.putAway(b.dataset.id);
            api.refresh();
        }));
    },
});
export const onscreenDebug = { items };
