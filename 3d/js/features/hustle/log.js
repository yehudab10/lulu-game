// features/hustle — the 💼 Side Jobs log: lifetime counts and records (3D save,
// store("hustle")), the last few jobs, and its screen in the 📒 Scrapbook group.
// Lifetime stats ALSO go out as emit("stat", …) so meta feeds the shared scrapbook.
import { ctx, emit, addMenuItem } from "../../core/ctx.js";
import { saveSoon, store } from "../../core/save.js";
import { showTitle } from "../../core/screens.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { JOBS } from "./data.js";
import { esc } from "./ui.js";
import { icon, iconize } from "../../core/icons.js";
/** A job's drawn badge: its emoji as the set's icon, or the briefcase when the set has none (never a bare emoji). */
const badge = e => { const h = iconize(e); return /<svg/.test(h) ? h : icon("jobs"); };

export const LOG = store("hustle", {
    jobs: 0, passed: 0, failed: 0, earned: 0,
    by: { cab: { n: 0, pass: 0 }, getaway: { n: 0, pass: 0 }, delivery: { n: 0, pass: 0 } },
    best: { fares: 0, streak: 0, take: 0, stars: 0 },
    recent: [],
});

/** Book a finished job (called by jobs.finishJob). */
export function record(sum) {
    if (!sum || !sum.id) return;
    const by = LOG.by[sum.id] || (LOG.by[sum.id] = { n: 0, pass: 0 });
    if (sum.result !== "quit") { LOG.jobs++; by.n++; }
    if (sum.result === "pass") { LOG.passed++; by.pass++; }
    if (sum.result === "fail") LOG.failed++;
    LOG.earned += Math.max(0, sum.pay || 0);
    if (sum.best) for (const [k, v] of Object.entries(sum.best)) {
        if (v > (LOG.best[k] || 0)) LOG.best[k] = v;
        emit("stat", { id: "hustle_" + k, best: v });
    }
    if (sum.pay > 0) emit("stat", { id: "hustleCash", n: sum.pay });
    const d = JOBS[sum.id];
    LOG.recent.unshift({ id: sum.id, r: sum.result, pay: sum.pay || 0, line: sum.logLine || (d ? d.name : sum.id), at: Date.now() });
    if (LOG.recent.length > 8) LOG.recent.length = 8;
    saveSoon();
}

// ── the screen ───────────────────────────────────────────────────────────
// (ci/artpass2) tiles, not sentences: each job's drawn badge in its colour, its name, ONE big number (done), its record as a
// small chip with a drawn icon; never-tried jobs are faded; the last jobs as rows with a drawn ✓ / ✕ and a coin chip.
function html() {
    const cell = (v, l, ic) => `<div class="cell">${icon(ic, { size: 22 })}<b>${v}</b><span>${l}</span></div>`;
    const chip = (ic, v) => `<span class="hl-chip">${icon(ic, { size: 15 })}${v}</span>`;
    const jobs = Object.values(JOBS).map(d => {
        const b = LOG.by[d.id] || { n: 0, pass: 0 };
        const best = d.id === "cab" ? chip("car", `${LOG.best.fares || 0} · ×${LOG.best.streak || 0}`)
            : d.id === "getaway" ? chip("coin", LOG.best.take || 0) : chip("star", LOG.best.stars || 0);
        return `<div class="job${b.n ? "" : " none"}" style="--acc:${d.color}"><span class="hl-b">${badge(d.emoji)}</span><div class="t">${esc(d.name)}</div>` +
            `<div class="hl-n">${icon("check", { size: 14 })}<b>${b.pass}</b><span class="sr">/${b.n} done</span></div>${b.n ? best : ""}</div>`;
    }).join("");
    const recent = LOG.recent.length ? LOG.recent.map(r => {
        const d = JOBS[r.id] || { emoji: "💼" };
        return `<div class="hl-r ${r.r}">${icon(r.r === "pass" ? "check" : r.r === "fail" ? "close" : "back", { size: 16 })}<span class="hl-l">${esc(r.line)}</span>${r.pay ? chip("coin", "+" + r.pay) : ""}</div>`;
    }).join("") : `<div class="hl-empty">${icon("phone", { size: 18 })} No jobs yet</div>`;
    return `<div class="hs-log"><h2>${icon("jobs", { size: 26 })} Side jobs</h2>
        <div class="grid">${cell(LOG.passed, "DONE", "check")}${cell(LOG.earned.toLocaleString("en-US"), "EARNED", "coin")}${cell(LOG.failed, "BOTCHED", "close")}</div>
        <div class="jobs">${jobs}</div>
        <div class="recent">${recent}</div></div>`;
}
export function openLog(from = "title") {
    const back = () => { if (from === "title" && ctx.state === "title") showTitle(true); else H.hideScreen(); };
    H.showScreen(html(), [{ label: `${icon("back")}Back ${glyph("back")}`, cls: "alt", action: back }], { onBack: back, wide: true, cls: "hs-logcard" });
}

addMenuItem("title", {
    id: "hustleJobs", order: 57, group: "book", short: "Jobs", label: "💼 Side Jobs",
    sub: () => LOG.jobs ? `${LOG.passed || 0} done, ${(LOG.earned || 0).toLocaleString("en-US")} coins earned` : "Cab rides, getaways and deliveries",
    action: () => openLog("title"),
});
