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
import { S, now, anyLive as live, endShift, quit, left, paidToday, rankName } from "./engine.js";
import * as FM from "./farming.js";
import { CAREER_DAY, RANKS, SWITCH, PAYROLL } from "./data.js";
import * as KR from "./kollege/rules.js";
import { PROGRAMMES, CLASSES, PER_DAY } from "./kollege/data.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** 🎓 Her classes at the Kollege (a row a programme: where she is in it, the next class, how many she may still sit today). */
function schoolHtml() {
    if (!SWITCH.kollege) return "";
    const sc = S().school, t = now();
    const progs = Object.keys(sc.enrolled).concat(Object.keys(sc.certs).filter(p => !sc.enrolled[p])).filter(p => PROGRAMMES[p] && (!PROGRAMMES[p].sw || SWITCH[PROGRAMMES[p].sw]));
    if (!progs.length) return "";
    const leftToday = Math.max(0, PER_DAY - KR.satToday(sc, t));
    let h = `<p class="lp-sec">🎓 Brooklyn Kollege</p>`;
    for (const p of progs) {
        const P = PROGRAMMES[p], done = P.classes.filter(c => sc.done[c]).length, nx = KR.nextClass(sc, p), C = nx ? CLASSES[nx] : null;
        const why = nx ? KR.canAttend(sc, nx, t) : null;
        const avg = KR.average(sc, p);           // (no grades: she learned it on the job — a nurse from before the programme)
        const chips = sc.certs[p] ? (avg ? `<i class="lp-chip">🎓 finished · ${esc(avg)}</i>` : `<i class="lp-chip">🎓 learned on the job</i>`) + (sc.walk === p ? `<i class="lp-chip">🎉 the quad's waiting</i>` : "")
            : `<i class="lp-chip">📚 ${done}/${P.classes.length} classes</i><i class="lp-chip">${why === "tried" ? "🔁 again tomorrow" : leftToday ? `🪑 ${leftToday} left today` : "🪑 tomorrow"}</i>`;
        h += `<div class="lp-card"><span class="lp-av" style="--c:#7A1F2B">${P.icon}</span><span class="lp-tx"><b>${esc(P.name)}</b><small>${C ? `Next: ${esc(C.code)} · ${esc(C.name)}` : sc.certs[p] && P.grant && P.nextStep && !S().roles[P.grant.role] ? esc(P.nextStep) : avg || !sc.certs[p] ? "On your wall." : "Your years on the floor count."}</small><span class="lp-chips">${chips}</span></span></div>`;
    }
    return h;
}
export function html() {
    if (!live()) return "";
    const s = S(), ids = Object.keys(s.roles).filter(id => ROLES[id] && SWITCH[typeof ROLES[id].stage === "number" ? "s" + ROLES[id].stage : ROLES[id].stage]);
    if (!ids.length) return schoolHtml();
    let h = `<p class="lp-sec">💼 Your work · ${paidToday()} 💰 today</p>`;
    const sh = s.shift;
    if (sh && ROLES[sh.role]) {
        const r = ROLES[sh.role];
        h += `<div class="lp-card lp-on"><span class="lp-av">${r.icon}</span><span class="lp-tx"><b>On shift: ${esc(r.name)}</b><small>${sh.res.length}/${sh.calls.length} ${r.L.unit || "calls"}${sh.back ? " · back to clock out" : ""}</small></span></div>
            <button class="btn lp-row lp-mini" id="crEnd">🏁 End my shift</button>`;
    }
    for (const id of ids) {
        const r = ROLES[id], rec = s.roles[id], nx = RANKS[rec.rank], st = R.strikesNow(rec, now()), sus = R.suspendedDays(rec, now());
        // (a role with shifts: how many are left today · the farmer: her beds, what's ripe, the rent)
        let second = `<i class="lp-chip">${left(id) || PAYROLL.twice.includes(id) ? `🕐 ${left(id)} left today` : "🐢 slow calls now"}</i>`;
        if (!r.shift && r.plots) {
            const F = s.farm, t = now(), n = FM.leased(F, t) ? FM.bedsFor(rec.rank) : 0, d = FM.dayNo(t);
            const ripe = F.beds.slice(0, n).filter(b => b && FM.bedAt(b, d).ripe).length, dry = F.beds.slice(0, n).filter(b => b && FM.bedAt(b, d).thirsty).length;
            second = !n ? `<i class="lp-chip">🌱 rent's due</i>` : `<i class="lp-chip">🌱 ${n} beds</i>` + (ripe ? `<i class="lp-chip">🧺 ${ripe} ripe</i>` : "") + (dry ? `<i class="lp-chip">💧 ${dry} thirsty</i>` : "");
        }
        const chips = (r.noRank ? [] : [`<i class="lp-chip">${nx ? `⭐ ${Math.max(0, nx.sp - rec.sp)} to ${esc(rankName(id, rec, rec.rank + 1))}` : "⭐ top rank"}</i>`]).concat([second])
            .concat(id === "bt" && SWITCH.bcba && !s.roles.bcba && (s.school.enrolled.abaMs || s.school.certs.abaMs) ? [`<i class="lp-chip">📋 fieldwork ${Math.min(12, (s.n && s.n.btSessions) | 0)}/12</i>`] : [])
            .concat(st ? [`<i class="lp-chip">⚠️ ${st}/3</i>`] : []).concat(sus ? [`<i class="lp-chip">⏸️ ${sus} d</i>`] : []).join("");
        h += `<button class="btn lp-row lp-career" data-role="${id}" aria-label="${esc(rankName(id, rec))}, ${esc(r.name)}"><span class="lp-av" style="--c:${r.color}">${r.icon}</span>
            <span class="lp-tx"><b>${esc(rankName(id, rec))}${rankName(id, rec) === r.name ? "" : ` · ${esc(r.name)}`}</b><span class="lp-chips">${chips}</span></span><span class="lp-meta lp-go lp-goic" title="More">›</span></button>`;
    }
    return h + schoolHtml();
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
            H.toast(`${r.icon} ${ok ? `${nm} is on your Map.` : r.home.name ? `${nm} is off the highway, just past Midwood.` : `${nm} is in town.`}`, "", { key: "careers" });
        } else if (i === 1) {
            const j = await choose(`${r.icon} ${r.name}`, r.L.quitAsk || "Quit? Come back within 30 days and you start one rank lower.", [r.L.quitYes || "🎒 Yes, I quit", "Not now"]);
            if (j === 0) { quit(id); H.toast(r.L.quitSaid || `${r.icon} You quit. The door's open.`, "", { key: "careers" }); }
        }
    }));
}
// (first of the cards: someone with a job opens Jobs for it — under the side jobs + shifts it was off the bottom of a phone)
JOB_EXTRAS.unshift({ id: "careers", html, bind });
