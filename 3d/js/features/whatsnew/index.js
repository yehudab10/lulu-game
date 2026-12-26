// ✨ WHAT'S NEW (owner, 2026-11-29: "after a player plays more than the first time, on their next rerun, it should show
// a patch notes button option on the title screen … written nicely with what's changed since they were gone … it doesn't
// need to list every change … could let some things be a secret for the user to come across").
//   • a quiet "✨ What's new" chip under the title's tiles (a dot = unread) — ONLY for a returning player (she played on
//     an earlier visit: this feature's own `played`, or what the save already knows — a best score, an arrival, the
//     tutorial done) and only while there are notes newer than the last ones she saw. Never a pop-up, never on a first
//     visit. Not a play mode: the title stays ▶ PLAY + its small tiles.
//   • the card (owner, 2026-12-06: "make the feature list more basic, where it shows every single change over the last
//     few versions, so people could always just scroll through it"): EVERY note of the last 30 days (≥ 20, ≤ 60 notes),
//     newest first, a heading a day (Today · Yesterday · Fri, Dec 4), the ones she hasn't read tagged NEW. It scrolls
//     (a controller walks the rows); ✋ Got it stays on screen. Then ONE teasing line for the secrets (their text is
//     never shown). ✋ Got it marks them seen. Instant + offline (the notes are code: notes.js).
//   • always reachable: ⚙️ More › ✨ What's new (the same list), and IN the game: a ✨ row in 📱 Messages while
//     anything is unread (an update switched in on ▶ PLAY goes straight into the game — she never saw the title).
//   • THE APP'S OLD COPY KNOWS WHAT'S COMING (the same report: "it wouldn't load new features even though they were
//     already added, and instead shows up the next app open"): the iPhone app's title runs the copy it has, and the
//     newer one is switched in on ▶ PLAY — so its list was one app-open behind. features/native/ota.js now hands the
//     stable manifest's notes to incoming(): the ones this copy doesn't know join the list (and the chip) at once.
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
import { isNative } from "../native/cap.js";

const S = store("whatsnew", { played: false, seen: "", seenDate: "", ids: null });
export const HIST = { days: 30, min: 20, max: 60 };      // the card: every note this many days back (at least `min`, at most `max`)
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const day = d => Math.floor(Date.parse(d + "T12:00:00Z") / 864e5);
const today = () => { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), 12) / 864e5); };
const on_ = () => !ctx.TEST || ctx.enabled("whatsnew");
// Notes of the update the app is about to switch to (incoming() below) — the ones this copy's notes.js doesn't have.
let INCOMING = [];
const allNotes = () => (INCOMING.length ? [...INCOMING, ...NOTES] : NOTES);
const visibleNotes = () => allNotes().filter(n => (!n.date || day(n.date) <= today()) && (!n.adult || ctx.adult) && (!n.web || !isNative()) && (!n.her || (ctx.lulu && ctx.lulu.her && ctx.lulu.her.look === "new")));      // (`web: true`: not in the iPhone app)  // (a note dated ahead waits for its day; an `adult: true` note — the 🎰 casino — only where the 18+ switch is on, never in the 13+ iPhone app)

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
const PHONE_ALL = { on: false };      // (the 📱 page: the whole history opened)
const unseenShown = () => unseen().filter(n => n.kind !== "secret");
/** The chip: a returning player with anything unseen — a new secret alone counts (its hint is the news). */
export function chipShown() { return on_() && RETURNING && unseen().length > 0 && ctx.state === "title"; }
export function markSeen() {
    const known = new Set(allNotes().map(n => n.id)), ids = new Set(S.ids.filter(id => known.has(id)));      // (retired notes drop out)
    for (const n of visibleNotes()) ids.add(n.id);
    S.ids = [...ids];
    const top = visibleNotes()[0];
    if (top) { S.seen = top.id; S.seenDate = top.date; }
    saveSoon();
}

/** The notes the card lists: every one of the last HIST.days (≥ min), + anything unread from before; ≤ max. Newest first. */
function history() {
    const all = visibleNotes().filter(n => n.kind !== "secret");
    if (!all.length) return [];
    const t0 = day(all[0].date), fresh = new Set(unseen().map(n => n.id));
    const recent = new Set(all.filter(n => t0 - day(n.date) < HIST.days));
    all.slice(0, HIST.min).forEach(n => recent.add(n));
    return all.filter(n => recent.has(n) || fresh.has(n.id)).slice(0, HIST.max);
}
const dayName = d => {
    const k = today() - day(d);
    if (k === 0) return "Today";
    if (k === 1) return "Yesterday";
    try { return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }); } catch (e) { return d; }
};
/** What the card shows: { groups: [{ head, items }], tease, fresh (the ids tagged NEW) }. */
function pick() {
    const items = history(), groups = [];
    for (const n of items) {
        const g = groups[groups.length - 1];
        if (g && g.date === n.date) g.items.push(n); else groups.push({ date: n.date, head: dayName(n.date), items: [n] });
    }
    const un = unseen(), ids = new Set(un.map(n => n.id));
    const fresh = new Set(items.filter(n => ids.has(n.id)).map(n => n.id));
    if (fresh.size === items.length) fresh.clear();              // (all of it is new to her: no tags — a tag on every row says nothing)
    // the one teasing line: a NEW secret's hint first (the newest she hasn't seen); else one of the secrets', by the date
    const secrets = visibleNotes().filter(n => n.kind === "secret" && n.hint), news = secrets.filter(n => ids.has(n.id));
    const tease = news.length ? news[0].hint : secrets.length ? secrets[today() % secrets.length].hint : "";
    return { groups, tease, fresh, n: items.length };
}

const canShow = n => !!(n.where && ctx.pins && typeof ctx.pins.get === "function" && ctx.pins.get(n.where));
function itemHtml(n, fresh) {
    const show = canShow(n);
    return `<div class="wn-item nav${n.kind === "big" ? " big" : ""}"${show ? ` data-wn-where="${esc(n.where)}"` : ""}><span class="wn-ic">${esc(n.emoji || "✨")}</span><div class="wn-tx"><b>${esc(n.title)}${
        fresh && fresh.has(n.id) ? ` <i class="wn-new">NEW</i>` : ""}</b><span>${esc(n.text)}</span></div>${
        show ? `<button class="btn alt wn-show nonav" aria-label="Show me on the map">📍<span class="ic-vh"> Show me</span></button>` : ""}</div>`;
}
const listHtml = P => P.groups.map(g => `<div class="wn-head">${esc(g.head)}</div>` + g.items.map(n => itemHtml(n, P.fresh)).join("")).join("");
/** A row with a place: 📍 (a tap on its button, or ✕ on the row with a controller) marks it on the Map. */
function wireShow(root, say) {
    root.querySelectorAll(".wn-item[data-wn-where]").forEach(row => row.addEventListener("click", e => {
        if (e.isTrusted && !(e.target && e.target.closest && e.target.closest(".wn-show"))) return;      // (a finger on the text is a scroll, not a press)
        try { ctx.pins.ping(row.dataset.wnWhere, { from: "whatsnew" }); } catch (err) { /* not on the map */ }
        say("📍 It's marked on your Map.");
    }));
}
/** Open the card. from: "chip" (she has unread notes) | "more" (⚙️ More). The same list either way: every recent note. */
export function open(from = "chip", back = () => showTitle(true)) {
    const P = pick();
    const head = from === "chip" && unseenShown().length ? "✨ Since you were gone" : "✨ What's new";
    const tease = P.tease ? `<p class="wn-tease">…and a few things we're not telling you about. ${esc(P.tease)}</p>` : "";
    const done = () => { markSeen(); back(); };
    const card = H.showScreen(`<h2>${head}</h2><div class="wn-list">${listHtml(P) || `<p class="wn-empty">Nothing new right now. Go play!</p>`}</div>${tease}`,
        [{ id: "wnGot", label: `Got it ${glyph("confirm")}`, action: done }],
        { onBack: () => back(), cls: "wn-card", focus: 0 });
    wireShow(card, t => H.toast(t));
    // (✋ Got it first: one press reads them; up from it walks the rows, and the list scrolls with the focus)
    const got = card.querySelector("#wnGot");
    if (got) try { H.setFocus(got); } catch (e) { /* the default focus is fine */ }
    const box = card.querySelector(".wn-list");
    if (box) box.scrollTop = 0;
    return true;
}

/** The app's update (features/native/ota.js › the stable manifest's `notes`): the notes of the copy that ▶ PLAY will
 *  switch to. The ones this copy doesn't have join the list now — same ids, so reading them here counts after the switch. */
export function incoming(list) {
    if (!Array.isArray(list)) return 0;
    const have = new Set(NOTES.map(n => n.id)), out = [];
    for (const n of list.slice(0, 60)) {
        if (!n || typeof n.id !== "string" || !/^[\w.-]{1,64}$/.test(n.id) || have.has(n.id)) continue;
        if (!/^\d{4}-\d\d-\d\d$/.test(n.date || "") || !isFinite(day(n.date)) || !["big", "small"].includes(n.kind)) continue;
        if (typeof n.text !== "string" || !n.text || typeof (n.t || n.title) !== "string") continue;
        have.add(n.id);
        out.push({ id: n.id, date: n.date, kind: n.kind, emoji: String(n.emoji || "✨").slice(0, 8), title: String(n.t || n.title).slice(0, 60), text: n.text.slice(0, 180),
            adult: !!n.adult, where: typeof n.where === "string" ? n.where.slice(0, 80) : undefined, incoming: true });
    }
    out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const was = INCOMING.map(n => n.id).join();
    INCOMING = out;
    // (the title is up without the chip, and now there is news: draw the chip — only the home view, never over a card)
    if (out.map(n => n.id).join() !== was && chipShown()) {
        try { if (document.querySelector("#screenCard #play") && !document.getElementById("wnChip")) showTitle(true); } catch (e) { /* the next title shows it */ }
    }
    return out.length;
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
.wn-head:first-child { margin-top: 0; }
.wn-new { font-style: normal; font-size: 11px; font-weight: 800; letter-spacing: .05em; background: var(--pink, #E91E63); color: #fff; border-radius: 999px; padding: 1px 7px; vertical-align: 2px; white-space: nowrap; }
.wn-item.focus { outline: 3px solid var(--pink, #E91E63); outline-offset: -1px; }
.wn-list { scroll-behavior: smooth; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.wn-phone { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.wn-phone .wn-list { display: flex !important; flex-direction: column; max-height: none !important; padding: 2px; overflow: visible; }
.wn-phone .wn-item { min-width: 0; } .wn-phone .wn-tx b { font-size: 15px; } .wn-phone .wn-tx span { font-size: 13px; }
.wn-phone .wn-item { box-shadow: 0 2px 0 rgba(43, 27, 46, .1); }
.wn-phone .wn-pgot { align-self: stretch; }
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
.wn-tx span { font-size: var(--fs-sm); line-height: 1.3; color: #5d4a60; }
.wn-show { flex: none; width: 46px; height: 46px; min-height: 46px; padding: 0; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; }
.wn-show .ic { width: 24px; height: 24px; }
.wn-tease { font-style: italic; font-size: var(--fs-sm); margin: 8px 0 2px; opacity: .85; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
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
  .wn-list { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; max-height: calc(100vh - 162px); max-height: calc(100dvh - 162px); align-content: start; }
  .wn-head { grid-column: 1 / -1; }
  .wn-item { padding: 6px 10px 6px 6px; gap: 8px; }
  .wn-ic { width: 38px; height: 38px; font-size: 20px; } .wn-ic .ic { width: 25px; height: 25px; }
  .wn-tx b { font-size: 15px; } .wn-tx span { font-size: 12.5px; line-height: 1.25; }
  .wn-show { width: 44px; height: 44px; min-height: 44px; }
  #screenCard .wn-tease { margin: 4px 0 0; font-size: 12.5px; line-height: 1.25; -webkit-line-clamp: 2; }
  .wn-card .menu { margin-top: 6px; }
}
@media (prefers-reduced-motion: reduce) { .wn-item { animation: wnFade .15s both; } @keyframes wnFade { from { opacity: 0; } } }
`);

// ── IN the game: a ✨ row in 📱 Messages while anything is unread (never a pop-up; gone once she's read it) ──
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        on("phone:close", () => { PHONE_ALL.on = false; });
        ctx.phone.addPin({ id: "whatsnew", order: 88, visible: () => on_() && RETURNING && unseenShown().length > 0,
            row: () => { const u = unseenShown(); return { icon: "✨", color: "#E91E63", title: "What's new", sub: u[0] ? u[0].title + (u.length > 9 ? " and more" : u.length > 1 ? ` + ${u.length - 1} more` : "") : "", badge: u.length > 9 ? "9+" : u.length || 0 }; },
            render(el, api) {
                // (ci/phone: the 📱 shows what's NEW to her first; the whole history is ONE row under it — the owner asked for the
                //  history, 2026-12-06 — and in ⚙️ More › What's new)
                const P = pick(), un = new Set(unseenShown().map(n => n.id)), all = PHONE_ALL.on || !un.size;      // (nothing unread: the whole list)
                const n = P.groups.reduce((k, g) => k + g.items.length, 0);
                if (!all) P.groups = P.groups.map(g => Object.assign({}, g, { items: g.items.filter(x => un.has(x.id)) })).filter(g => g.items.length);
                el.innerHTML = `<div class="wn-phone"><div class="wn-list">${listHtml(P)}</div>${all ? "" : `<button class="btn lp-row lp-mini" id="wnPhoneAll">📜 Everything new this month · ${n}</button>`}<button class="btn wn-pgot" id="wnPhoneGot">Got it</button></div>`;
                const ab = el.querySelector("#wnPhoneAll");
                if (ab) ab.addEventListener("click", () => { PHONE_ALL.on = true; api.refresh(); });
                wireShow(el, t => api.toast(t));
                el.querySelector("#wnPhoneGot").addEventListener("click", () => { markSeen(); api.refresh({ top: true }); });
            } });
    } catch (e) { console.warn("[whatsnew] phone", e); }
});

ctx.whatsnew = {
    unseen: () => unseen().map(n => n.id), chipShown, open, markSeen, incoming, returning: () => RETURNING,
    debug: { S, NOTES, pick, history, visibleNotes, HIST, get incoming() { return INCOMING; } },
};
