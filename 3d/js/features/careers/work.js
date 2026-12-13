// features/careers/work.js — 💼 YOUR WORK, a card in 📱 › 💼 Jobs (plan §4.6; decision 16 put it in 📱, and Jobs is the
// app that's already there: no new icon, owner: "no phone clutter"). Her roles, rank, points to the next, shifts left
// today, today's career pay vs the cap, strikes; on a shift: the calls done + "End my shift". A role's row asks what
// she wants (📍 the way there · 🎒 quit, asked once · Not now). No pop-up: it lives inside the phone.
import { ctx } from "../../core/ctx.js";
import { choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { JOB_EXTRAS } from "../phone/apps.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, now, anyLive as live, endShift, quit, left, paidToday } from "./engine.js";
import * as FM from "./farming.js";
import { CAREER_DAY, RANKS, SWITCH } from "./data.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function html() {
    if (!live()) return "";
    const s = S(), ids = Object.keys(s.roles).filter(id => ROLES[id] && SWITCH[typeof ROLES[id].stage === "number" ? "s" + ROLES[id].stage : ROLES[id].stage]);
    if (!ids.length) return "";
    let h = `<p class="lp-sec">💼 Your work · ${paidToday()}/${CAREER_DAY} 💰 today</p>`;
    const sh = s.shift;
    if (sh && ROLES[sh.role]) {
        const r = ROLES[sh.role];
        h += `<div class="lp-card lp-on"><span class="lp-av">${r.icon}</span><span class="lp-tx"><b>On shift: ${esc(r.name)}</b><small>${sh.res.length}/${sh.calls.length} calls${sh.back ? " · back to clock out" : ""}</small></span></div>
            <button class="btn lp-row lp-mini" id="crEnd">🏁 End my shift</button>`;
    }
    for (const id of ids) {
        const r = ROLES[id], rec = s.roles[id], nx = RANKS[rec.rank], st = R.strikesNow(rec, now()), sus = R.suspendedDays(rec, now());
        // (a role with shifts: how many are left today · the farmer: her beds, what's ripe, the rent)
        let second = `<i class="lp-chip">🕐 ${left(id)} left today</i>`;
        if (!r.shift && r.plots) {
            const F = s.farm, t = now(), n = FM.leased(F, t) ? FM.bedsFor(rec.rank) : 0, d = FM.dayNo(t);
            const ripe = F.beds.slice(0, n).filter(b => b && FM.bedAt(b, d).ripe).length, dry = F.beds.slice(0, n).filter(b => b && FM.bedAt(b, d).thirsty).length;
            second = !n ? `<i class="lp-chip">🌱 rent's due</i>` : `<i class="lp-chip">🌱 ${n} beds</i>` + (ripe ? `<i class="lp-chip">🧺 ${ripe} ripe</i>` : "") + (dry ? `<i class="lp-chip">💧 ${dry} thirsty</i>` : "");
        }
        const chips = [`<i class="lp-chip">${nx ? `⭐ ${Math.max(0, nx.sp - rec.sp)} to ${esc(r.ranks[rec.rank].name)}` : "⭐ top rank"}</i>`, second]
            .concat(st ? [`<i class="lp-chip">⚠️ ${st}/3</i>`] : []).concat(sus ? [`<i class="lp-chip">⏸️ ${sus} d</i>`] : []).join("");
        h += `<button class="btn lp-row lp-career" data-role="${id}" aria-label="${esc(r.ranks[rec.rank - 1].name)}, ${esc(r.name)}"><span class="lp-av" style="--c:${r.color}">${r.icon}</span>
            <span class="lp-tx"><b>${esc(r.ranks[rec.rank - 1].name)} · ${esc(r.name)}</b><span class="lp-chips">${chips}</span></span><span class="lp-meta lp-go lp-goic" title="More">›</span></button>`;
    }
    return h;
}
export function bind(el, api) {
    const e = el.querySelector("#crEnd");
    if (e) e.addEventListener("click", () => { api.close(); const sh = S().shift; endShift(sh && sh.back ? "done" : "walked"); });
    el.querySelectorAll(".lp-career").forEach(b => b.addEventListener("click", async () => {
        const id = b.dataset.role, r = ROLES[id];
        api.close();
        const i = await choose(`${r.icon} ${r.name}`, r.home.name ? `${r.home.name}. What do you need?` : `Your ${r.home.place}. What do you need?`, ["📍 Show me the way", "🎒 Quit the job", "Not now"]);
        if (i === 0) {
            let ok = false;
            try { ok = r.home.pin ? !!(ctx.pins && ctx.pins.ping && ctx.pins.ping(r.home.pin, { from: "careers" })) : !!(ctx.pins && ctx.pins.pingKind && ctx.pins.pingKind(r.home.spot, { from: "careers" })); } catch (err) { /* */ }
            const nm = r.home.name || `The ${r.home.place}`;
            H.toast(`${r.icon} ${ok ? `${nm} is on your map.` : r.home.name ? `${nm} is off the highway, just past Midwood.` : `${nm} is in town.`}`, "", { key: "careers" });
        } else if (i === 1) {
            const j = await choose(`${r.icon} ${r.name}`, "Quit? Come back within 30 days and you start one rank lower.", ["🎒 Yes, I quit", "Not now"]);
            if (j === 0) { quit(id); H.toast(`${r.icon} You quit. The door's open.`, "", { key: "careers" }); }
        }
    }));
}
// (first of the cards: someone with a job opens Jobs for it — under the side jobs + shifts it was off the bottom of a phone)
JOB_EXTRAS.unshift({ id: "careers", html, bind });
