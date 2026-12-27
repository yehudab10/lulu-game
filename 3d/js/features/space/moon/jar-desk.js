// features/space/moon/jar-desk.js: 🫙🛡️ for the Grove's reviewers (features/apps/review.js draws it under their list): who may not put a note in a jar at the moment, what they wrote, and the two answers there are. The relay checks who asks, every time.
import { ctx } from "../../../core/ctx.js";

export const JD = { list: null, sure: "" };
const post = async (what, body = {}) => { try { const r = await ctx.accounts.call("/moon/jar/review/" + what, body); return r && r.st === 200 && r.j ? r.j : null; } catch (e) { return null; } };
export const on = () => !!(ctx.worldClock && ctx.worldClock.flags && ctx.worldClock.flags.moonjars === 1);
export async function load() { const j = on() ? await post("list") : null; JD.list = j && j.ok && Array.isArray(j.list) ? j.list : null; return JD.list; }
/** Under everything else on that page. ui = { esc, go() draw again, toast(text) } */
export function draw(box, ui) {
    if (!JD.list || !JD.list.length) return; const e = ui.esc, note = t => `<p class="pa-t">“${e(t)}”</p>`, el = document.createElement("div");
    el.innerHTML = `<p class="pa-sec">Notes from the moon</p>` + JD.list.map(q => `<div class="pg-card" style="display:block;text-align:start"><b>${e(q.u || "(gone)")}</b><small> can't leave notes: two players reported them${q.seen ? ". Somebody looked and kept it closed" : ""}</small><p class="pa-sec">Reported</p>${(q.said || []).map(note).join("") || note("…")}${(q.had || []).length ? `<p class="pa-sec">Taken out of jars nobody had opened yet</p>${q.had.map(note).join("")}` : ""}
        ${q.mine ? `<p class="lp-note">It's yours: another reviewer looks at it.</p>` : `<div class="pa-chips"><button class="btn pa-chip" data-jar="${e(String(q.b))}" data-let="1">Let them write again</button>${q.seen ? "" : `<button class="btn pa-chip" data-jar="${e(String(q.b))}" data-let="0">${JD.sure === String(q.b) ? "Really?" : "Keep it closed"}</button>`}</div>`}</div>`).join("");
    el.addEventListener("click", async ev => { const t = ev.target.closest("[data-jar]"); if (!t) return; ev.stopPropagation(); const b = t.dataset.jar, yes = t.dataset.let === "1", q = JD.list.find(x => String(x.b) === b); if (!q) return; if (!yes && JD.sure !== b) { JD.sure = b; ui.go(); return; } JD.sure = ""; const r = await post("done", { b: q.b, let: yes ? 1 : 0 }); ui.toast(r && r.ok ? "Done." : "That didn't get through. Try again."); await load(); ui.go(); });
    box.appendChild(el);
}
