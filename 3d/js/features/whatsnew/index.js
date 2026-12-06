// ✨ WHAT'S NEW (owner, 2026-11-29: "after a player plays more than the first time, on their next rerun, it should show
// a patch notes button option on the title screen … written nicely with what's changed since they were gone … it doesn't
// need to list every change … could let some things be a secret for the user to come across").
//   • a quiet "✨ What's new" chip under the title's tiles (a dot = unread) — ONLY for a returning player (she played on
//     an earlier visit: this feature's own `played`, or what the save already knows — a best score, an arrival, the
//     tutorial done) and only while there are notes newer than the last ones she saw. Never a pop-up, never on a first
//     visit. Not a play mode: the title stays ▶ PLAY + its small tiles.
//   • the card: "Since you were gone" — at most 6 highlights (big ones first, shown newest first); away a long time →
//     "This week" / "Earlier", at most 10; then ONE teasing line for the secrets (their text is never shown). ✋ Got it
//     marks them seen. Instant + offline (the notes are code: notes.js).
//   • always reachable: ⚙️ More › ✨ What's new (the latest notes, seen or not).
//   • a brand-new player starts with everything marked seen (she never reads about things from before her time).
//   • save: lulu3dSave › f.whatsnew { played, ids (every note id she's seen — secrets and same-day notes are never skipped),
//     seen / seenDate (the newest, kept for old copies) } — it rides in the 💾 save code.
//   • a day whose only news is a new SECRET still shows the chip: the card shows the latest real notes + that secret's hint.
//   • ?test: off unless &enable=whatsnew (other tests' titles stay as they are).
//   ctx.whatsnew = { unseen(), chipShown(), open(from), markSeen(), returning(), debug }
import { ctx, on, addMenuItem, css } from "../../core/ctx.js";
import { save3d, saveSoon, store } from "../../core/save.js";
import { showTitle } from "../../core/screens.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { NOTES } from "./notes.js";

const S = store("whatsnew", { played: false, seen: "", seenDate: "", ids: null });
const CAP = 6, CAP_LONG = 10, WEEK = 7;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const day = d => Math.floor(Date.parse(d + "T12:00:00Z") / 864e5);
const today = () => { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12) / 864e5); };
const on_ = () => !ctx.TEST || ctx.enabled("whatsnew");
const visibleNotes = () => NOTES.filter(n => (!n.date || day(n.date) <= today()) && (!n.adult || ctx.adult));      // (a note dated ahead waits for its day; an `adult: true` note — the 🎰 casino — only where the 18+ switch is on, never in the 13+ iPhone app)

/** She played on an EARLIER visit (decided once, as the page loads — playing today counts from the next visit). */
const RETURNING = (() => {
    if (S.played) return true;
    const m = save3d.f && save3d.f.meta;
    return (save3d.best || 0) > 0 || (save3d.arrivals || 0) > 0 || !!(m && m.tutorialDone);
})();
// SEEN = the ids of the notes she's seen (never "the newest date": a secret, or a note added later the same day, would be
// skipped). Saves from before (seen = the newest id she saw / seenDate) are turned into ids once.
if (!Array.isArray(S.ids)) {
    if (S.seen || S.seenDate) {
        const i = NOTES.findIndex(n => n.id === S.seen);
        S.ids = (i >= 0 ? NOTES.slice(i) : NOTES.filter(n => S.seenDate && n.date <= S.seenDate)).map(n => n.id);
    } else S.ids = RETURNING ? [] : visibleNotes().map(n => n.id);      // a brand-new player starts from here; an existing one gets the latest batch
    saveSoon();
}
on("run:start", () => { if (!S.played) { S.played = true; saveSoon(); } });

/** Notes she hasn't seen (newest first). The first time for an existing player: all of them (the card caps it). */
export function unseen() { const seen = new Set(S.ids); return visibleNotes().filter(n => !seen.has(n.id)); }
const unseenShown = () => unseen().filter(n => n.kind !== "secret");
/** The chip: a returning player with anything unseen — a new secret alone counts (its hint is the news). */
export function chipShown() { return on_() && RETURNING && unseen().length > 0 && ctx.state === "title"; }
export function markSeen() {
    const known = new Set(NOTES.map(n => n.id)), ids = new Set(S.ids.filter(id => known.has(id)));      // (retired notes drop out)
    for (const n of visibleNotes()) ids.add(n.id);
    S.ids = [...ids];
    const top = visibleNotes()[0];
    if (top) { S.seen = top.id; S.seenDate = top.date; }
    saveSoon();
}

/** What the card shows: { groups: [{ head, items }], tease, long }. */
function pick(list) {
    const shown = list.filter(n => n.kind !== "secret");
    const t = today(), spanDays = shown.length ? t - day(shown[shown.length - 1].date) : 0;
    const long = shown.length > CAP && spanDays > WEEK;
    const cap = long ? CAP_LONG : CAP;
    // the big ones first, then the small ones, up to the cap — then shown newest first
    const chosen = new Set([...shown.filter(n => n.kind === "big"), ...shown.filter(n => n.kind !== "big")].slice(0, cap));
    const items = shown.filter(n => chosen.has(n));
    let groups = [{ head: "", items }];
    if (long) {
        const week = items.filter(n => t - day(n.date) < WEEK), older = items.filter(n => t - day(n.date) >= WEEK);
        groups = [{ head: "This week", items: week }, { head: "Earlier", items: older }].filter(g => g.items.length);
    }
    // the one teasing line: a NEW secret's hint first (the newest she hasn't seen); else one of this batch's, by the date
    const secrets = list.filter(n => n.kind === "secret" && n.hint);
    const fresh = new Set(unseen().map(n => n.id)), news = secrets.filter(n => fresh.has(n.id));
    const tease = news.length ? news[0].hint : secrets.length ? secrets[t % secrets.length].hint : "";
    return { groups, tease, long };
}

const canShow = n => !!(n.where && ctx.pins && typeof ctx.pins.get === "function" && ctx.pins.get(n.where));
function itemHtml(n) {
    return `<div class="wn-item${n.kind === "big" ? " big" : ""}"><span class="wn-ic">${esc(n.emoji || "✨")}</span><div class="wn-tx"><b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>${
        canShow(n) ? `<button class="btn alt wn-show nav" data-wn-where="${esc(n.where)}" aria-label="Show me on the map">📍<span class="ic-vh"> Show me</span></button>` : ""}</div>`;
}
/** Open the card. from: "chip" (the unread notes) | "more" (⚙️ More: the latest notes, seen or not). */
export function open(from = "chip", back = () => showTitle(true)) {
    let list = unseen();
    let head = "✨ Since you were gone";
    if (from !== "chip" || !list.some(n => n.kind !== "secret")) {
        const all = visibleNotes(), top = all[0];
        // (nothing unread but a new secret, or from ⚙️ More: the latest real notes — this week's — + the new secret's hint)
        const recent = top ? all.filter(n => day(top.date) - day(n.date) < WEEK) : [];
        list = [...recent, ...list.filter(n => !recent.includes(n))];
        head = "✨ What's new";
    }
    const P = pick(list);
    const body = P.groups.map(g => (g.head ? `<div class="wn-head">${esc(g.head)}</div>` : "") + g.items.map(itemHtml).join("")).join("");
    const tease = P.tease ? `<p class="wn-tease">…and a few things we're not telling you about. ${esc(P.tease)}</p>` : "";
    const done = () => { markSeen(); back(); };
    const card = H.showScreen(`<h2>${head}</h2><div class="wn-list">${body || `<p class="wn-empty">Nothing new right now. Go play!</p>`}</div>${tease}`,
        [{ id: "wnGot", label: `Got it ${glyph("confirm")}`, action: done }],
        { onBack: () => back(), cls: "wn-card", focus: 0 });
    card.querySelectorAll("[data-wn-where]").forEach(b => b.addEventListener("click", () => {
        try { ctx.pins.ping(b.dataset.wnWhere, { from: "whatsnew" }); } catch (e) { /* not on the map */ }
        H.toast("📍 It's marked on your Map.");
    }));
    // nothing may look clipped: on a short screen, show as many highlights as fit (≥ 3) — never a row cut mid-sentence
    const box = card.querySelector(".wn-list");
    if (box) for (let k = 0; k < 12 && box.scrollHeight > box.clientHeight + 1; k++) {
        const rows = box.querySelectorAll(".wn-item");
        if (rows.length <= 3) break;
        const last = rows[rows.length - 1], prev = last.previousElementSibling;
        last.remove();
        if (prev && prev.classList.contains("wn-head")) prev.remove();          // (a group heading left on its own)
    }
    // (✋ Got it first: a button press reads them, a "Show me" is a step down)
    const got = card.querySelector("#wnGot");
    if (got) try { H.setFocus(got); } catch (e) { /* the default focus is fine */ }
    return true;
}

// ── the title: one quiet chip under the tiles (home-notes) ──
addMenuItem("titleInfo", {
    id: "whatsnewChip",
    visible: () => chipShown(),
    label: () => `<button class="btn wn-chip" id="wnChip"><span>✨ What's new</span><span class="wn-dot"></span></button>`,
});
document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest("#wnChip");
    if (b && ctx.state === "title") { e.stopPropagation(); open("chip"); }
}, true);
// ── ⚙️ More › ✨ What's new (always there) ──
addMenuItem("title", {
    id: "whatsnew", order: 84, group: "more", label: "✨ What's new",
    sub: () => unseenShown().length && RETURNING ? "New since you were gone" : "The latest changes",
    visible: () => on_(),
    action: () => open("more"),
});

css("whatsnew", `
.home-notes .wn-chip { align-self: center; min-height: 0; padding: 5px 14px; font-size: var(--fs-sm); border-radius: 999px; background: #fff;
  color: var(--ink); box-shadow: 0 2px 0 rgba(0,0,0,.18); display: inline-flex; align-items: center; gap: 6px; width: auto; }
.wn-chip .wn-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--pink, #E91E63); display: inline-block; }
.wn-card { max-width: 560px; }
.wn-card h2 { margin: 0 0 8px; }
.wn-list { display: flex; flex-direction: column; gap: 8px; max-height: min(58vh, 520px); overflow-y: auto; text-align: left; padding: 2px 4px 6px; }
.wn-head { font-weight: 800; font-size: var(--fs-sm); text-transform: uppercase; letter-spacing: .06em; opacity: .7; margin-top: 4px; }
/* ci/cardui2: each note a tile — its picture on a tinted disc (pink = a big one), the title, two lines at most, a pin button */
.wn-item { display: flex; gap: 10px; align-items: center; background: #fff; border-radius: 18px; padding: 9px 12px 9px 9px;
  box-shadow: 0 3px 0 rgba(43, 27, 46, .1); animation: wnIn .18s cubic-bezier(.2, .8, .2, 1) both; }
.wn-item:nth-child(2) { animation-delay: .03s; } .wn-item:nth-child(3) { animation-delay: .06s; } .wn-item:nth-child(4) { animation-delay: .09s; }
.wn-item:nth-child(5) { animation-delay: .12s; } .wn-item:nth-child(n+6) { animation-delay: .15s; }
@keyframes wnIn { from { opacity: 0; transform: translateY(8px) scale(.97); } }
.wn-ic { flex: 0 0 auto; width: 46px; height: 46px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; line-height: 1;
  background: radial-gradient(circle at 35% 30%, #fff, #EFE7FA 70%); box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .08); }
.wn-item.big .wn-ic { background: radial-gradient(circle at 35% 30%, #fff, #FFE1EE 70%); }
.wn-ic .ic { width: 30px; height: 30px; }
.wn-tx { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.wn-tx b { font-size: var(--fs-md, 17px); line-height: 1.15; }
.wn-tx span { font-size: var(--fs-sm); line-height: 1.3; color: #5d4a60; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.wn-show { flex: none; width: 46px; height: 46px; min-height: 46px; padding: 0; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; }
.wn-show .ic { width: 24px; height: 24px; }
.wn-tease { font-style: italic; font-size: var(--fs-sm); margin: 8px 0 2px; opacity: .85; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.wn-empty { text-align: center; }
body.tv .wn-card { max-width: 900px; } body.tv .wn-list { max-height: min(66vh, 760px); } body.tv .wn-tx b { font-size: 26px; } body.tv .wn-tx span, body.tv .wn-tease { font-size: 20px; }
body.tv .wn-ic { width: 72px; height: 72px; font-size: 36px; } body.tv .wn-ic .ic { width: 46px; height: 46px; }
@media (max-height: 430px) { .wn-list { max-height: 52vh; } }
@media (max-aspect-ratio: 3/4) { .wn-list { max-height: 64vh; } }
#screenCard.wn-card { max-height: calc(100vh - 16px); max-height: calc(100dvh - 16px); }
/* a phone held sideways (how most play): wide, two columns of tiles, one line each, everything above Got it without scrolling */
@media (max-height: 520px) and (min-aspect-ratio: 4/3) {
  #screenCard.wn-card { width: min(820px, 96vw); max-width: min(820px, 96vw); padding-top: 10px; padding-bottom: 8px; }
  .wn-card h2 { font-size: 20px; margin: 0 0 6px; }
  .wn-list { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; max-height: calc(100vh - 136px); max-height: calc(100dvh - 136px); align-content: start; }
  .wn-head { grid-column: 1 / -1; }
  .wn-item { padding: 6px 10px 6px 6px; gap: 8px; }
  .wn-ic { width: 38px; height: 38px; font-size: 20px; } .wn-ic .ic { width: 25px; height: 25px; }
  .wn-tx b { font-size: 15px; } .wn-tx span { font-size: 12.5px; line-height: 1.25; -webkit-line-clamp: 1; }
  .wn-show { width: 44px; height: 44px; min-height: 44px; }
  .wn-tease { margin: 6px 0 0; font-size: 12.5px; -webkit-line-clamp: 1; }
  .wn-card .menu { margin-top: 6px; }
}
@media (prefers-reduced-motion: reduce) { .wn-item { animation: wnFade .15s both; } @keyframes wnFade { from { opacity: 0; } } }
`);

ctx.whatsnew = {
    unseen: () => unseen().map(n => n.id), chipShown, open, markSeen, returning: () => RETURNING,
    debug: { S, NOTES, pick, visibleNotes },
};
