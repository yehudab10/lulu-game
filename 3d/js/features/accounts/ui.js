// features/accounts — what she sees: the NAME CARD (first time on the title with the server up; also ⚙️ › Change my
// name) and ⚙️ › 🪪 Your name (change it · other players' names on / off · delete my online account).
// Interface text follows docs/words.md. Touch, keyboard and controller: the ideas are buttons (a young player never has
// to type), the box is a normal text field (the phone's / console's own keyboard), everything is in the card's focus list.
import { ctx, on, css, addMenuItem } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { glyph } from "../../input.js";
import { icon } from "../../core/icons.js";
import { ui } from "../../core/uisfx.js";
import { showTitle } from "../../core/screens.js";
import { saveSoon } from "../../core/save.js";
import * as R from "./rules.js";
import { html as badgeHtml, badgeOf } from "./badges.js";
import { A, S, hello, check, ideas, setName, nextChange, needsName, deleteAccount, setHide } from "./index.js";

const QS = new URLSearchParams(location.search);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LATER_MS = 3 * 86400000;
const U = { asked: false, open: false, seq: 0 };

css("accounts", `
.name-badge { display: inline-block; vertical-align: 0.12em; margin-left: 0.3em; padding: 0.08em 0.5em 0.1em; border-radius: 999px;
  font-size: 0.62em; font-weight: 700; letter-spacing: 0.06em; line-height: 1.5; white-space: nowrap; }
.name-badge .ic { width: 1.2em !important; height: 1.2em !important; vertical-align: -0.22em !important; margin: 0 !important; }
small > .name-badge { font-size: 0.8em; }
.acct-card h2 { margin-bottom: 4px; }
.acct-card .acct-sub { margin: 0 0 8px; }
.acct-ideas { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
.acct-ideas .btn { flex: 1 1 140px; max-width: 220px; margin: 0; padding: 8px 10px; font-size: 17px; }
.acct-in { width: 100%; box-sizing: border-box; font: 700 21px var(--font); text-align: center; border-radius: 12px;
  border: 2px solid #F8BBD0; background: #fff; color: #2b1838; padding: 7px; margin: 2px 0; }
.acct-in::placeholder { color: #9e8aa8; }
.acct-in.focus, .acct-in:focus { border-color: #E91E63; box-shadow: 0 0 0 3px rgba(233,30,99,.25); outline: none; }
.acct-why { min-height: 1.3em; margin: 4px 0 2px; font-weight: 700; }
.acct-why.ok { color: #A5D6A7; } .acct-why.no { color: #FFCC80; }
.acct-card .fine { opacity: .8; margin: 2px 0 6px; }
body.tv .acct-ideas .btn { font-size: 22px; } body.tv .acct-in { font-size: 26px; }
@media (max-width: 420px) { .acct-ideas .btn { flex-basis: 100%; max-width: none; font-size: 16px; padding: 7px; } .acct-in { font-size: 19px; } }
/* ── lookpass6 A (2026-12-16): THE NAME CARD AS A GAME SCREEN — the field first, the ideas as small chips (one picked =
   it's in the field) + a drawn die for more, ONE primary button, Later always on the card's foot; whole on a phone
   upright, sideways and the small 667 × 375 (it used to be five equal pink buttons, cut off sideways). ── */
.card.acct-card.acct-v2 { width: min(420px, calc(100vw - 32px)); padding: 16px 18px 14px; max-height: calc(100dvh - 24px); overflow: hidden;
  display: flex; flex-direction: column; text-align: left; }
.acct-v2 .acct-head { display: flex; align-items: center; gap: 12px; margin: 0 0 12px; }
.acct-v2 .acct-pic { flex: none; width: 52px; height: 52px; border-radius: 16px; background: linear-gradient(160deg, #FF6FB0, #E91E63);
  display: flex; align-items: center; justify-content: center; box-shadow: inset 0 -4px 0 rgba(0,0,0,.14), 0 3px 8px rgba(233,30,99,.3); }
.acct-v2 .acct-pic .ic, .acct-v2 .acct-pic svg { width: 32px; height: 32px; }
.acct-v2 h2 { margin: 0; font-size: 24px; line-height: 1.05; }
.acct-v2 .acct-sub { margin: 3px 0 0; font-size: 14px; opacity: .75; }
.acct-v2 .acct-in { font-size: 22px; padding: 10px 12px; border-radius: 14px; margin: 0; min-height: 48px; }
.acct-v2 .acct-row { display: flex; align-items: center; gap: 8px; margin: 10px 0 0; }
.acct-v2 .acct-ideas { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-start; margin: 0; }
/* (a narrow phone: the three ideas share the width, two rows at most — every idea whole) */
@media (max-width: 480px) { .acct-v2 .acct-ideas .chip { flex: 1 1 auto; padding: 0 10px; font-size: 14px; } }
.acct-v2 .acct-ideas .chip { flex: 0 1 auto; width: auto; min-width: 0; min-height: 0; max-width: none; margin: 0; padding: 0 12px; height: 40px; border-radius: 999px; font: 700 15px var(--font);
  background: #fff; color: #5b3a63; border: 2px solid #F3D3E3; box-shadow: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: background .15s, color .15s, border-color .15s, transform .12s; }
.acct-v2 .acct-ideas .chip.on { background: #FCE4EC; color: #C2185B; border-color: #E91E63; }
.acct-v2 .acct-ideas .chip.focus { box-shadow: 0 0 0 3px rgba(233,30,99,.35); transform: none; }
.acct-v2 .acct-row { align-items: flex-start; }
.acct-v2 .acct-dice { flex: none; align-self: flex-start; margin-top: -2px; width: 44px; height: 44px; border-radius: 50%; border: 0; padding: 0; background: #2b1b2e; display: flex;
  align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.25); transition: transform .12s; }
.acct-v2 .acct-dice svg, .acct-v2 .acct-dice .ic { width: 26px; height: 26px; }
.acct-v2 .acct-dice:active, .acct-v2 .acct-dice.roll svg { transform: rotate(180deg) scale(.92); transition: transform .3s cubic-bezier(.2,.8,.2,1); }
.acct-v2 .acct-dice.focus { box-shadow: 0 0 0 3px rgba(233,30,99,.5); }
.acct-v2 .acct-why { min-height: 18px; margin: 6px 2px 0; font-size: 14px; }
.acct-v2 .acct-why.ok { color: #2E7D32; } .acct-v2 .acct-why.no { color: #C62828; }
.acct-v2 .acct-fine { display: flex; align-items: center; gap: 6px; margin: 2px 2px 10px; font-size: 13px; font-weight: 600; opacity: .7; }
.acct-v2 .acct-fine svg, .acct-v2 .acct-fine .ic { width: 16px; height: 16px; flex: none; }
.acct-v2 .menu { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 0; }
.acct-v2 .menu .btn { margin: 0; min-height: 48px; }
.acct-v2 .menu #acctLater { padding: 0 18px; }
/* a phone on its side (and the small 667 × 375): the card is short — the head on one line, everything on the screen */
@media (max-height: 520px) {
  .card.acct-card.acct-v2 { padding: 10px 14px 10px; width: min(460px, calc(100vw - 32px)); }
  .acct-v2 .acct-head { margin-bottom: 8px; gap: 10px; } .acct-v2 .acct-pic { width: 40px; height: 40px; border-radius: 12px; }
  .acct-v2 .acct-pic svg, .acct-v2 .acct-pic .ic { width: 24px; height: 24px; }
  .acct-v2 h2 { font-size: 20px; } .acct-v2 .acct-sub { font-size: 13px; margin-top: 1px; }
  .acct-v2 .acct-in { min-height: 42px; padding: 6px 10px; font-size: 19px; }
  .acct-v2 .acct-row { margin-top: 8px; } .acct-v2 .acct-ideas .chip { height: 38px; font-size: 14px; padding: 0 10px; }
  .acct-v2 .acct-why { min-height: 16px; margin-top: 4px; font-size: 13px; } .acct-v2 .acct-fine { margin-bottom: 8px; font-size: 12px; }
  .acct-v2 .menu .btn { min-height: 44px; }
}
/* (lookpass7 E: the die is a shuffle button at the field's right end, so the three ideas get the card's whole width — on a
   phone upright ONE row; a long one gets a smaller font — ui.js fitIdeas — and only if a name still can't fit at 11 px do
   they wrap: .wrap) */
.acct-v2 .acct-inw { position: relative; }
.acct-v2 .acct-inw .acct-in { width: 100%; box-sizing: border-box; padding-left: 52px; padding-right: 52px; }
.acct-v2 .acct-inw .acct-dice { position: absolute; right: 6px; top: calc(50% - 19px); width: 38px; height: 38px; margin: 0; }
.acct-v2 .acct-inw .acct-dice svg, .acct-v2 .acct-inw .acct-dice .ic { width: 23px; height: 23px; }
@media (max-width: 480px) {
  .acct-v2 .acct-ideas:not(.wrap) { flex-wrap: nowrap; gap: 6px; }
  .acct-v2 .acct-ideas:not(.wrap) .chip { flex: 1 1 0; padding: 0 6px; text-overflow: clip; }
}
/* (a phone on its side: Back was under the edge of the card, four buttons down) */ @media (max-height: 520px) and (min-aspect-ratio: 1/1) { #screenCard.acct-card:not(.acct-v2) { width: min(620px, calc(100vw - 32px)); padding: 12px 18px; } .acct-card:not(.acct-v2) .menu { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; } .acct-card:not(.acct-v2) .menu .btn { width: 100%; padding: 8px 12px; font-size: 15px; } .acct-card:not(.acct-v2) .menu .btn:last-child:nth-child(odd) { grid-column: 1 / -1; } }
@media (max-height: 520px) { .acct-v2 .acct-inw .acct-dice { width: 34px; height: 34px; top: calc(50% - 17px); } }
body.tv .card.acct-card.acct-v2 { width: min(640px, 60vw); } body.tv .acct-v2 h2 { font-size: 34px; } body.tv .acct-v2 .acct-ideas .chip { font-size: 22px; height: 54px; }
`);

const whyText = (w, sugg) => {
    if (!w) return "";
    if (w === "taken" && sugg && sugg.length) return `Someone already has that name. Try ${sugg.slice(0, 2).join(", ")}…`;
    return R.WHY[w] || R.WHY.offline;
};
const dateOf = ms => new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });

/**
 * The name card. opts: { first (the first-time ask on the title), replaced (the server replaced her name),
 * done(name|null) — called when it closes (a name was taken, or Later / Back) }.
 */
export function nameCard(opts = {}) {
    const seq = ++U.seq;
    U.open = true; U.first = !!opts.first;
    const cur = ctx.player.name();
    const title = opts.first || !cur ? "Pick your name" : "Change your name";
    const sub = opts.replaced ? "Other players reported your name, so it was changed. Pick a new one."
        : opts.first || !cur ? "Other players and your friends will see it." : `Right now you're <b>${esc(cur)}</b>.`;
    const close = name => { if (seq !== U.seq) return; U.open = false; (opts.done || (() => showTitle(true)))(name || null); };
    const card = H.showScreen(`<div class="acct-head"><span class="acct-pic">${icon("user", { size: 32 })}</span>
            <div><h2>${title}</h2><p class="acct-sub">${sub}</p></div></div>
        <div class="acct-inw"><input class="acct-in nav" id="acctIn" maxlength="${R.MAX}" placeholder="Type a name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
            <button class="acct-dice nav" id="acctMore" type="button" aria-label="More ideas">${icon("dice", { size: 26 })}</button></div>
        <div class="acct-row"><div class="acct-ideas" id="acctIdeas"></div></div>
        <p class="acct-why" id="acctWhy"></p>
        <p class="acct-fine">${icon("shield", { size: 16 })}<span>Don't use your real name.</span></p>`,
        [{ label: "Use this name", id: "acctUse", action: () => use() },
         { label: (opts.first ? "Later " : "Back ") + glyph("back"), id: "acctLater", cls: "alt", action: () => later() }],
        { onBack: () => later(), cls: "acct-card acct-v2", focus: "acctUse" });
    const box = card.querySelector("#acctIdeas"), inp = card.querySelector("#acctIn"), why = card.querySelector("#acctWhy"), dice = card.querySelector("#acctMore");
    const say = (t, ok) => { why.textContent = t || ""; why.className = "acct-why" + (t ? ok ? " ok" : " no" : ""); };
    let busy = false;
    // (an idea picked = it's in the field, its chip lit; typing un-lights them — ONE button names her: Use this name)
    const mark = () => { const v = inp.value.trim(); box.querySelectorAll("[data-n]").forEach(b => b.classList.toggle("on", b.dataset.n === v)); };
    function choose(n) { inp.value = n; mark(); say(""); }
    function showIdeas(list, pickFirst) {
        if (seq !== U.seq) return;
        box.innerHTML = list.slice(0, 3).map((n, i) => `<button class="btn chip nav acct-idea" type="button" id="acctIdea${i}" data-n="${esc(n)}">${esc(n)}</button>`).join("");
        box.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => { ui("pick"); choose(b.dataset.n); }));
        if (pickFirst && list.length && (!inp.value.trim() || box.dataset.auto === inp.value.trim())) { choose(list[0]); box.dataset.auto = list[0]; }
        mark();
        fitIdeas();
    }
    // (lookpass7 E: every idea whole on its one row — a chip whose name doesn't fit steps its font down to 11 px; still
    //  too long → the row wraps, as before)
    function fitIdeas() {
        if (seq !== U.seq || !box.isConnected) return;
        box.classList.remove("wrap");
        const chips = [...box.querySelectorAll(".chip")];
        chips.forEach(c => { c.style.fontSize = ""; });
        if (getComputedStyle(box).flexWrap !== "nowrap") return;
        let bad = false;
        for (const c of chips) {
            let fs = parseFloat(getComputedStyle(c).fontSize) || 14;
            while (c.scrollWidth > c.clientWidth + 1 && fs > 11) { fs -= 0.5; c.style.fontSize = fs + "px"; }
            if (c.scrollWidth > c.clientWidth + 1) bad = true;
        }
        if (bad) { box.classList.add("wrap"); chips.forEach(c => { c.style.fontSize = ""; }); }
    }
    const onResize = () => { if (seq !== U.seq || !U.open) { removeEventListener("resize", onResize); return; } fitIdeas(); };
    addEventListener("resize", onResize);
    dice.addEventListener("click", () => { dice.classList.remove("roll"); void dice.offsetWidth; dice.classList.add("roll"); ui("pick"); fill(); });
    async function fill(baseName) {
        if (busy) return;
        say("");
        showIdeas(R.ideas(baseName || "", 3), true);          // something right away, swapped for checked ones
        const l = await ideas(baseName || "");
        // (always three: the server's checked ones first, topped up with local ideas — a short answer left a gap)
        const all = [...new Set([...(l || []), ...R.ideas(baseName || "", 6)])].slice(0, 3);
        if (seq === U.seq) showIdeas(all, true);
    }
    async function take(name) {
        if (busy || seq !== U.seq) return;
        busy = true; say("Checking…", true);
        const r = await setName(name);
        busy = false;
        if (seq !== U.seq) return;
        if (r.ok) { H.toast(`🪪 Hi, ${name}! That's your name now.`, "pink", { prio: 2 }); close(name); return; }
        if (r.why === "wait") { say(`${R.WHY.wait} You can change it again on ${dateOf(r.next)}.`); return; }
        say(whyText(r.why, r.sugg));
        if (r.sugg && r.sugg.length) showIdeas(r.sugg, false);
    }
    function use() {
        const v = inp.value.trim();
        if (!v) { say("Type a name, or tap one of the ideas."); H.setFocus("acctIn"); return; }
        take(v);
    }
    function later() {
        if (opts.first) { S.later = Date.now(); saveSoon(); }
        close(null);
    }
    // typing: instant rules here, then the server (taken?) a moment after she stops
    let tm = 0;
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); use(); } if (e.key === "Escape") inp.blur(); });
    inp.addEventListener("click", () => inp.focus());
    inp.addEventListener("focus", () => { if (box.dataset.auto && inp.value.trim() === box.dataset.auto) inp.select(); });
    inp.addEventListener("input", () => {
        clearTimeout(tm);
        box.dataset.auto = "";
        mark();
        const v = inp.value.trim();
        if (!v) { say(""); return; }
        const local = R.check(v);
        if (local) { say(R.WHY[local]); return; }
        say("");
        tm = setTimeout(async () => {
            const r = await check(v);
            if (seq !== U.seq || inp.value.trim() !== v) return;
            if (r.ok) say("✓ That one's free!", true);
            else { say(whyText(r.why, r.sugg)); if (r.sugg && r.sugg.length) showIdeas(r.sugg, false); }
        }, 350);
    });
    fill();
    return card;
}

// ── the first-time ask: on the title, once the server is up, never in a test unless it asks (&acctname=1) ──
async function maybeAsk() { try { await askFirst(); } finally { U.settled = true; } }
/** Is the first-time card up (open), or won't it come any more (done)? A ▶ PLAY pressed on the loading screen waits for it (onegame/playgate.js). */
ctx.nameAsk = () => ({ open: !!(U.open && U.first), done: !!U.settled || !!ctx.player.name() || Date.now() - (S.later || 0) < LATER_MS });
async function askFirst() {
    if (U.asked || U.open) return;
    if (ctx.TEST && !QS.get("acctname")) return;
    await hello();
    if (U.asked || U.open || ctx.state !== "title" || !needsName()) return;
    const replaced = !!(A.view && A.view.me.ask);
    if (!replaced && Date.now() - (S.later || 0) < LATER_MS) return;
    if (!document.querySelector("#screenCard [data-title-seq]")) return;   // (only over the title's own card, never another screen)
    U.asked = true;
    nameCard({ first: true, replaced, done: () => { if (ctx.state === "title") showTitle(true); } });
}
on("title", () => { setTimeout(maybeAsk, ctx.TEST ? 100 : 600); });
// the first-time card belongs to the title: if a run starts underneath it (a link, a test), it goes away — asked later
on("state", e => { if (U.open && U.first && e && e.to !== "title") { U.seq++; U.open = false; U.asked = false; if (H.screenOpen() && document.getElementById("acctIdeas")) H.hideScreen(); } });
on("accounts:view", () => { if (ctx.state === "title" && !U.asked) setTimeout(maybeAsk, 50); });

// ── ⚙️ › 🪪 Your name ──
// 🏅 what her badge is for, in her own ⚙️ card (badges.js)
const BADGE_WHY = { qa: "🧪 QA tester: thank you for helping test the game!", admin: "🛡️ Admin: this is your game.", dev: "🛠️ You have an app in the Grove." };
export function accountCard(back) {
    const name = ctx.player.name(), nx = nextChange(), wait = nx > Date.now();
    const again = () => accountCard(back);
    const rows = [];
    if (S.off) {
        rows.push({ label: "🪪 Pick a name", id: "acctPick", action: () => nameCard({ done: again }) });
    } else {
        rows.push({ label: name ? `✏️ Change my name${wait ? ` <small>Again on ${dateOf(nx)}</small>` : ""}` : "🪪 Pick a name", id: "acctPick", action: () => {
            if (wait) { H.toast(`${R.WHY.wait} You can change it again on ${dateOf(nx)}.`, "", { prio: 2 }); return; }
            if (!A.on) { H.toast(R.WHY.offline, "", { prio: 2 }); return; }
            nameCard({ done: again });
        } });
    }
    rows.push({ label: `👀 Other players' names <b>${S.hide ? "Off" : "On"}</b>`, id: "acctHide", action: () => { setHide(!S.hide); accountCard(back); } });
    if (ctx.meta && ctx.meta.openTransfer) rows.push({ label: "📲 Move to another device", id: "acctMove", action: () => ctx.meta.openTransfer(again) });
    if (!S.off && (name || A.on)) rows.push({ label: "🗑️ Delete my online account", id: "acctDel", action: () => deleteCard(back) });
    rows.push({ label: `Back ${glyph("back")}`, id: "acctBack", cls: "alt", action: () => back() });
    const sub = S.off ? "You deleted your online account. Pick a name to make a new one."
        : name ? `Other players see you as <b>${badgeHtml(name)}</b>.${badgeOf(name) ? ` <span class="fine">${BADGE_WHY[badgeOf(name).id] || ""}</span>` : ""}` : A.on ? "You don't have a name yet." : "You don't have a name yet. You can pick one when you're online.";
    return H.showScreen(`<h2>🪪 Your name</h2><p>${sub}</p><p class="fine">${S.hide ? "Other players show as a color and a number." : "Names are checked, and you can report one from a player's page."}</p>`,
        rows, { onBack: () => back(), cls: "acct-card" });
}
function deleteCard(back) {
    H.showScreen(`<h2>🗑️ Delete your online account?</h2><p>Your name, your friends list and your friend requests are deleted from the game's server.</p><p class="fine">Your coins, cars, homes and progress stay on this device.</p>`,
        [{ label: "🗑️ Yes, delete it", id: "acctDelYes", action: async () => {
            const ok = await deleteAccount();
            H.toast(ok ? "🗑️ Your online account is deleted." : R.WHY.offline, "", { prio: 2 });
            accountCard(back);
        } },
         { label: `Keep it ${glyph("back")}`, id: "acctDelNo", cls: "alt", action: () => accountCard(back) }],
        { onBack: () => accountCard(back), cls: "acct-card", focus: 1 });
}
addMenuItem("settings", {
    id: "account", order: 57,
    visible: () => A.on || !!ctx.player.name() || !!S.off,
    // (a 16-letter name is wider than a small phone's settings row: cut it with "…", the full name is on the 🪪 card)
    label: () => `🪪 Your name <b>${ctx.player.name() ? `<span style="display:inline-block;max-width:10em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom">${badgeHtml(ctx.player.name())}</span>` : S.off ? "Off" : "None yet"}</b>`,
    action: (b, back) => { setTimeout(() => accountCard(back || (() => H.hideScreen())), 0); return "card"; },
});
