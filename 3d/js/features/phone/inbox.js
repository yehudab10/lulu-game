// features/phone — 💬 MESSAGES: every ctx.phone.text(...) also lands here (the driving
// bubble stays the transient notice), grouped into threads by `thread` or `from`, with
// unread counts, the last MAX kept in the 3D save. Plus the family group chat,
// "Mishpacha 💕🙄": Ima, Bubbe and Heshy react to Lulu's run when it ends.
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addApp, esc, PH, refresh, setHomeWidget } from "./ui.js";
import { face, faces } from "./faces.js";
import { icon, emojiIcon } from "../../core/icons.js";
import * as H from "../../hud.js";

const MAX = 50;
export const INBOX = store("phone", { msgs: [], seq: 0 });
if (!Array.isArray(INBOX.msgs)) INBOX.msgs = [];

/** Known thread titles (a `thread` key that isn't here is shown as given). */
const TITLES = { mishpacha: "Mishpacha 💕🙄", jlmhome: "From home 💌", jfk: "JFK Dispatch", fixer: "The Fixer", realtor: "Realtor", council: "Town Council", bank: "The Bank", sol: "Sol (the bar)" };      // (a lower-case thread key read "jfk" as its title — ci/artpass)
const PEOPLE = {   // a face + colour for the regulars, whatever case they're sent in
    ima: { emoji: "👩", color: "#E91E63", name: "Ima" }, bubbe: { emoji: "👵", color: "#8E24AA", name: "Bubbe" },
    heshy: { emoji: "🏊", color: "#1E88E5", name: "Heshy" }, avigail: { emoji: "💅", color: "#F06292", name: "Avigail" },
    dina: { emoji: "👧", color: "#FF7043", name: "Dina" },
};
const keyOf = s => String(s || "").trim().toLowerCase();
// A thread's KEY is an id for code ("react:chaim", "connect:mayor", "ruchie") — never words for the screen. A thread shows
// its known title (TITLES), the title its sender gave (opts.title), a thread given AS words ("City Hall"), else the
// sender's name. Worked out when it's SHOWN, so messages already in a save are right too. (QA #3: a text from Lipa sat
// under "react:chaim".)
const idLike = s => /^[a-z0-9_-]+(:[\w-]+)*$/.test(String(s || ""));
/** A sender without the picture in front ("🧔 Lipa" → "Lipa"). */
export const bare = s => String(s || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
export function titleOf(m) { return TITLES[m.k] || (m.title && !idLike(m.title) ? m.title : bare(m.from) || m.title || ""); }

let listeners = [];
/** Called after every change (index.js: the corner dot). */
export function onInbox(fn) { listeners.push(fn); }
function changed() { saveSoon(); for (const f of listeners) { try { f(); } catch (e) { console.error(e); } } if (PH.open) refresh(); }

// ── only what needs her (ci/hud landing 3 — the owner: "cut back some of the filler stuff in the phone. Only show
// necessary stuff useful to the player") ──────────────────────────────────────────────────────────────────────────
// A message is KEPT (and counts on the 📱 badge) only if it needs her or changes something: a bill, a letter or a lien,
// the realtor's / the bank's answer, a job offer (the Fixer, JFK dispatch), the result of something she did. A sender
// says so with opts.need; without it, these threads are the ones that do. Anything else — family small talk, the group
// chats, gossip, a passenger's thank-you — is a passing bubble only: never stored, never unread. Old filler already in a
// save stays in the save but isn't listed or counted.
const NEED = new Set(["realtor", "council", "bank", "city hall", "fixer", "jfk"]);
const isNeed = m => !!(m && (m.n || NEED.has(m.k)));
/** Would this text be kept in 💬 Messages? (opts as for post) */
export const needs = (opts = {}) => opts.need != null ? !!opts.need : NEED.has(keyOf(opts.thread || ""));
/** The messages Messages shows (the kept ones). */
export const shown = () => INBOX.msgs.filter(isNeed);

/** Store a message (no bubble). opts: { from, emoji, color, msg, thread? (its key), title? (its words), read?, need? } → the stored message, or null
 *  when it isn't one to keep (see above: it's only a bubble then). */
export function post(opts = {}) {
    if (!needs(opts)) { emit("phone:text", { from: String(opts.from || "IMA"), thread: keyOf(opts.thread || opts.from), msg: String(opts.msg || ""), quiet: true }); return null; }
    const from = String(opts.from || "IMA");
    const thread = opts.thread ? String(opts.thread) : from;
    const k = keyOf(thread), who = PEOPLE[keyOf(from)];
    const m = {
        id: ++INBOX.seq, k, title: TITLES[k] || (opts.title ? String(opts.title) : opts.thread ? thread : (who ? who.name : from)),
        from: who && !opts.thread ? who.name : from, emoji: opts.emoji || (who && who.emoji) || "💬",
        color: opts.color || (who && who.color) || "#E91E63", msg: String(opts.msg || ""), t: Date.now(), r: !!opts.read,
        g: !!opts.thread, n: true,
    };
    INBOX.msgs.push(m);
    while (INBOX.msgs.length > MAX) INBOX.msgs.shift();
    emit("phone:text", { from: m.from, thread: k, msg: m.msg });
    changed();
    return m;
}
export const unread = (k = null) => INBOX.msgs.reduce((n, m) => n + (!m.r && isNeed(m) && (k == null || m.k === k) ? 1 : 0), 0);
/** Who isn't a person gets a drawn picture of what they are (the thread's key or the sender's name, lower case). */
export const SENDER_ICON = { "city hall": "bank", "borough hall": "bank", council: "gavel", realtor: "key", bank: "bank", jfk: "plane",
    "jfk dispatch": "plane", tuvia: "car", "tuvia's towing": "car", chaverim: "wrench", "speed camera": "camera", cameras: "camera",
    impound: "car", court: "gavel", "courtroom 2b": "gavel", precinct: "badge", police: "badge", hospital: "hospital" };
function senderIcon(k, from) {
    const a = keyOf(k), b = keyOf(from);
    for (const key of [a, b]) { if (SENDER_ICON[key]) return SENDER_ICON[key]; for (const w of Object.keys(SENDER_ICON)) if (key.includes(w)) return SENDER_ICON[w]; }
    return null;
}
/** Threads, newest first: [{ k, title, emoji, color, last, unread, n, group }] */
export function threads() {
    const by = new Map();
    for (const m of shown()) {
        let t = by.get(m.k);
        if (!t) { t = { k: m.k, title: titleOf(m), emoji: m.emoji, color: m.color, n: 0, unread: 0, group: m.g }; by.set(m.k, t); }
        t.last = m; t.n++; if (!m.r) t.unread++;
        if (!m.g) { t.emoji = m.emoji; t.color = m.color; }
        // (ci/artpass: a thread from a PLACE / an office — City Hall, the realtor, the bank, JFK dispatch… — wears its own
        //  picture, never the 👯 Friends glyph: SENDER_ICON, else the sender's own emoji, else an envelope)
        if (m.g) { t.emoji = m.k === "mishpacha" ? "👨‍👩‍👧" : (m.emoji && m.emoji !== "💬" ? m.emoji : "✉️"); t.icon = m.k === "mishpacha" ? null : senderIcon(m.k, m.from); t.group = true; }
    }
    return [...by.values()].sort((a, b) => b.last.id - a.last.id);
}
export function markRead(k) {
    let n = 0;
    for (const m of INBOX.msgs) if (m.k === k && !m.r) { m.r = true; n++; }
    if (n) changed();
    return n;
}
export function clearInbox() { INBOX.msgs.length = 0; changed(); }

/** A thread's picture: the person's drawn face (faces.js), the family's two faces, or its icon. → [html, isFace] */
function avOf(t) {
    const f = t.k === "mishpacha" ? faces("ima", "heshy") : (face(t.title) || (t.group ? "" : face(t.last && t.last.from)));
    if (f) return `<span class="lp-av lp-fav" style="--c:${t.color}">${f}</span>`;
    const ic = t.icon || (emojiIcon(t.emoji) ? null : "mail");
    return `<span class="lp-av" style="--c:${t.color}">${ic ? icon(ic) + `<span class="ic-vh">${t.emoji}</span>` : t.emoji}</span>`;
}
function ago(t) {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "now";
    if (s < 3600) return Math.floor(s / 60) + "m";
    if (s < 86400) return Math.floor(s / 3600) + "h";
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(t).getDay()];
}

// ── pinned rows: things that are not a chat but live in 💬 Messages instead of an app of their own ──
// (the phone stays ONE 3 × 3 screen — features/town's 🗞️ Kvetch is one of these.)
// def: { id, order?, visible?() → bool, row() → { icon, color?, title, sub?, badge? }, render(el, api), open?() }
// A pin shows under 📝 Ima's list + 🏠 My house; tapping it calls open() (if any), then render(el, api) draws its
// view above a "‹ All messages" button. A badge shows on the row only (the 💬 icon's count stays unread texts).
const PINS = [];
export function addPin(def) {
    if (!def || !def.id || typeof def.row !== "function" || typeof def.render !== "function") throw new Error("[phone] addPin needs { id, row(), render() }");
    const i = PINS.findIndex(p => p.id === def.id);
    if (i >= 0) PINS.splice(i, 1);
    PINS.push(def);
    PINS.sort((a, b) => (a.order || 50) - (b.order || 50));
    if (PH.open) refresh();
}
const pinOn = p => { try { return !p.visible || !!p.visible(); } catch (e) { return false; } };
const pinRow = p => { try { return p.row() || null; } catch (e) { console.error(`[phone] pin ${p.id}.row`, e); return null; } };
/** The pinned rows showing now (ids) — tests. */
export const pins = () => PINS.filter(pinOn).map(p => p.id);
/** Every registered pin (shown or not) — the audit test. */
export const _allPins = () => PINS;

// ── the app ───────────────────────────────────────────────────────────────
const V = { thread: null, list: false, house: false, pin: null };
on("phone:close", () => { V.pin = null; });          // (a pinned view is a quick look: next time Messages opens on the list)
/** 🏠 My house (features/decor): what she has bought + how close each set is — null with no decor. */
function houseNote() {
    const D = ctx.decor;
    if (!D || !D.summary) return null;
    const s = D.summary();
    // (QA 2026-11-27: nothing bought → no row — "My house · 0 things" sent her to decorate Ima's house, which she can't
    //  (roadmap 23); her things live in boxes until her first own home)
    if (!s.bought.length) return null;
    const own = !!(ctx.realestate && ctx.realestate.count && ctx.realestate.count() > 0);
    return { s, own, near: s.sets.filter(x => !x.done && x.have > 0 && x.need - x.have <= 1) };
}
/** 📝 Ima's list for today (features/day) as a pinned note at the top of Messages — null when there's no list (a party, Dina). */
function imaNote() {
    const D = ctx.day;
    if (!D || !D.imaLine || D.imaLine() == null) return null;
    const list = D.list();
    if (!list.length) return null;
    // (the HUD's goal line and this row point at the SAME next thing — lookpass6: the line said "Side job", the 📱 "Milk")
    const hn = D.next ? D.next() : null, done = list.filter(x => x.done).length, next = (hn && list.find(x => x.id === hn.id && !x.done)) || list.find(x => !x.done);
    // (ci/hudaway: 🙅 "not today" / 🫳 put away — the row says so, and the list view has the buttons to change her mind)
    const no = !!D.declined, away = !no && !!(H.isAway && H.isAway("day", D.today));
    return { list, done, next, home: !!D.home, no, away };
}
/** 🫳 / 🙅 the list's own buttons (ci/hudaway): show it on the screen / put it away · not today / I'll do it after all. */
function listButtons(note) {
    if (note.home) return "";
    if (note.no) return `<div class="lp-acts"><button class="btn lp-row lp-mini" id="lpImaYes">📝 I'll do it after all</button></div>`;
    if (note.done >= note.list.length) return "";
    return `<div class="lp-acts"><button class="btn lp-row lp-mini" id="lpImaAway">${note.away ? "📝 Show it on my screen" : "🫳 Put it away"}</button>
        <button class="btn lp-row lp-mini" id="lpImaNo">🙅 Not today</button></div>`;
}
function bindListButtons(el, api) {
    const D = ctx.day, on = (id, f) => { const b = el.querySelector(id); if (b) b.addEventListener("click", () => { f(); api.refresh(); }); };
    on("#lpImaAway", () => { if (H.isAway("day", D.today)) H.showAgain("day"); else H.putAway("day", D.today); });
    on("#lpImaNo", () => D.decline && D.decline());
    on("#lpImaYes", () => D.undecline && D.undecline());
}
addApp({
    id: "messages", icon: "💬", name: "Messages", order: 20, color: "#43A047", color2: "#1B5E20",
    badge: () => unread() || null,
    render(el, api, arg) {
        if (arg && arg.thread) { V.thread = keyOf(arg.thread); V.pin = null; PH.arg = null; }
        if (arg && arg.pin) { V.pin = arg.pin; V.thread = null; V.list = V.house = false; PH.arg = null; }
        const pv = !V.thread && V.pin && PINS.find(p => p.id === V.pin && pinOn(p));
        if (V.pin && !pv) V.pin = null;
        // (a pin that names its own page — { head, headIcon } — gets the phone's title bar: "Wallet", not "Messages")
        const hd = el.closest && el.closest(".lp-appv") && el.closest(".lp-appv").querySelector(".lp-head");
        if (hd) hd.innerHTML = pv && pv.head ? `<span class="lp-hic">${pv.headIcon || "💬"}</span><b>${esc(pv.head)}</b>` : `<span class="lp-hic">💬</span><b>Messages</b>`;
        if (pv) {
            try { pv.render(el, api); } catch (e) { console.error(`[phone] pin ${pv.id}.render`, e); el.innerHTML = `<p class="lp-empty">😵 This crashed.</p>`; }
            el.insertAdjacentHTML("beforeend", `<button class="btn lp-row lp-mini" id="lpPinBack">‹ All messages</button>`);
            el.querySelector("#lpPinBack").addEventListener("click", () => { V.pin = null; api.refresh(); });
            return;
        }
        if (V.thread && !shown().some(m => m.k === V.thread)) V.thread = null;
        const note = !V.thread && imaNote(), hn = !V.thread && houseNote();
        if (V.house && V.list) V.list = false;
        if (V.house && !hn) V.house = false;
        if (V.house) {
            // 🏠 what's hers + the sets (never coins: this is only a look)
            const { s, near } = hn;
            const done = s.sets.filter(x => x.done).length;
            el.innerHTML = `<div class="lp-chat-h"><span class="lp-av" style="--c:#8E24AA">🏠</span><b>My house · ${s.bought.length} things</b></div>
                <div class="lp-chat">${s.sets.map(x => `<div class="lp-bub" style="--c:${x.done ? "#43A047" : "#8E24AA"}">${x.icon} <b>${esc(x.name)}</b> ${x.done ? "✅ complete" : x.have + "/" + x.need}${!x.done && x.missing.length && x.need - x.have <= 1 ? `<small>nearly! just ${esc(x.missing.join(", "))}</small>` : ""}</div>`).join("")}
                <div class="lp-bub" style="--c:#8E24AA">${s.bought.map(b => `${b.icon} ${esc(b.name)}`).join(" · ")}</div>
                ${hn.own ? "" : `<div class="lp-bub" style="--c:#8E24AA">📦 Packed in boxes in your room at Ima's — they go up in your first home of your own.</div>`}</div>
                <button class="btn lp-row lp-mini" id="lpHouseBack">‹ All messages</button>`;
            el.querySelector("#lpHouseBack").addEventListener("click", () => { V.house = false; api.refresh(); });
            return;
        }
        if (V.list && !note) V.list = false;
        if (V.list) {
            // 📝 the list: what's done, what's next, how far — a checklist with drawn boxes + ticks (ci/phoneui; the old marks stay
            //  as hidden text for screen readers + the tests)
            const ic = e => { const n = e && emojiIcon(e); return n ? icon(n, { size: 26 }) : esc(e || ""); };
            const pct = Math.round(note.done / Math.max(1, note.list.length) * 100);
            el.innerHTML = `<div class="lp-chat-h">${avOf({ k: "ima", title: "Ima", color: "#E91E63", last: { from: "Ima" } })}<b>Ima's list · ${note.done}/${note.list.length}</b></div>
                <div class="lp-prog"><i style="width:${pct}%"></i></div>
                <div class="lp-chat lp-check">${note.list.map(x => `<div class="lp-bub lp-ci${x.done ? " done" : ""}${x === note.next ? " next" : ""}"><span class="ic-vh">${x.done ? "✅" : x === note.next ? "👉" : "⬜"}</span><i class="lp-box">${x.done ? icon("check", { size: 18, cls: "flat" }) : ""}</i><span class="lp-ci-ic">${ic(x.icon)}</span><span class="lp-ci-tx">${esc(x.text || x.id)}</span>${x.n > 1 ? `<i class="lp-chip">${Math.min(x.prog, x.n)}/${x.n}</i>` : ""}</div>`).join("")}
                <div class="lp-bub lp-sign" style="--c:#E91E63">${note.no ? "Not today — that's OK, mamele. 💕" : note.done >= note.list.length ? "Everything's done? Come HOME for dinner! 🍲" : note.home ? "Dinner's in the fridge 💕" : "Home for dinner! 💕"}</div></div>
                ${listButtons(note)}
                <button class="btn lp-row lp-mini" id="lpListBack">‹ All messages</button>`;
            el.querySelector("#lpListBack").addEventListener("click", () => { V.list = false; api.refresh(); });
            bindListButtons(el, api);
            return;
        }
        if (!V.thread) {
            const list = threads();
            const pin = note ? `<button class="btn lp-row lp-ima" id="lpImaList"><span class="lp-av" style="--c:#E91E63">📝</span>
                <span class="lp-tx"><b>Ima's list · ${note.no ? "not today" : note.done + "/" + note.list.length}</b><small>${note.no ? "Changed your mind? Tap to see it" : note.done >= note.list.length ? "All done — home for dinner! 🍲" : (note.away ? "Put away · " : "Next: ") + esc((note.next.icon || "") + " " + (note.next.text || note.next.id))}</small></span></button>` : "";
            // (lookpass6 F: the texts come first — "Messages" opened on seven status rows and the family's texts were below
            //  the fold. My house + the pinned rows are a SHELF of small tiles under the chats: a picture + a short name,
            //  the line under it kept as hidden text, a badge in the corner)
            const tileAv = (ic, c) => { const n = ic && emojiIcon(ic); return `<span class="lp-av" style="--c:${c}">${n ? icon(n, { size: 30 }) + `<span class="ic-vh">${ic}</span>` : ic || icon("pin", { size: 30 })}</span>`; };
            const hpin = hn ? `<button class="btn lp-row lp-tile lp-stile lp-hse" id="lpHouse">${tileAv("🏠", "#8E24AA")}
                <span class="lp-tx"><b>My house</b><small>${hn.s.bought.length} things · ${hn.near.length ? "So close: " + esc(hn.near[0].icon + " " + hn.near[0].name) + " (" + hn.near[0].have + "/" + hn.near[0].need + ")" : hn.s.sets.filter(x => x.done).length + "/" + hn.s.sets.length + " sets complete"}</small></span></button>` : "";
            const ppins = PINS.filter(pinOn).map(p => [p, pinRow(p)]).filter(([, r]) => r).map(([p, r]) => `<button class="btn lp-row lp-tile lp-stile lp-pin" data-pin="${esc(p.id)}">
                ${tileAv(r.icon, r.color || "#78909C")}
                <span class="lp-tx"><b>${esc(String(r.title || p.id).replace(/ · .*$/, ""))}</b><small>${esc(r.title || "")}${r.sub ? " — " + esc(r.sub) : ""}</small></span>${r.badge ? `<span class="lp-meta"><i class="lp-badge">${esc(r.badge)}</i></span>` : ""}</button>`).join("");
            const shelf = hpin + ppins ? `<div class="lp-sec">Your stuff</div><div class="lp-tiles lp-shelf">${hpin}${ppins}</div>` : "";
            const bind = () => {
                const b = el.querySelector("#lpImaList"); if (b) b.addEventListener("click", () => { V.list = true; api.refresh(); });
                const h = el.querySelector("#lpHouse"); if (h) h.addEventListener("click", () => { V.house = true; api.refresh(); });
                el.querySelectorAll("[data-pin]").forEach(b => b.addEventListener("click", () => {
                    const p = PINS.find(x => x.id === b.dataset.pin);
                    if (p && p.open) { try { p.open(); } catch (e) { console.error(`[phone] pin ${p.id}.open`, e); } }
                    V.pin = b.dataset.pin; api.refresh();
                }));
            };
            if (!list.length) { el.innerHTML = pin + `<p class="lp-empty">No messages yet.<br><small>The family will text. Oh, they'll text.</small></p>` + shelf; bind(); return; }
            el.innerHTML = pin + list.map(t => `<button class="btn lp-row lp-thr${t.unread ? " new" : ""}" data-k="${esc(t.k)}">
                ${avOf(t)}
                <span class="lp-tx"><b>${esc(t.title)}</b><small class="lp-one">${t.group && keyOf(bare(t.last.from)) !== keyOf(t.title) ? esc(t.last.from) + ": " : ""}${esc(t.last.msg)}</small></span>
                <span class="lp-meta">${ago(t.last.t)}${t.unread ? `<i class="lp-badge">${t.unread}</i>` : ""}</span></button>`).join("") + shelf;
            el.querySelectorAll(".lp-thr").forEach(b => b.addEventListener("click", () => { V.thread = b.dataset.k; api.refresh(); }));
            bind();
            return;
        }
        const msgs = shown().filter(m => m.k === V.thread);
        const t = threads().find(x => x.k === V.thread);
        el.innerHTML = `<div class="lp-chat-h">${avOf(t)}<b>${esc(t.title)}</b></div>
            <div class="lp-chat">${msgs.map(m => { const f = face(m.from, { initial: true }); return `<div class="lp-msg"><span class="lp-mface" style="--c:${m.color}">${f}</span><div class="lp-bub" style="--c:${m.color}">${m.g ? `<b>${esc(m.from)}</b>` : ""}${esc(m.msg).replace(/\n/g, "<br>")}<small>${ago(m.t)}</small></div></div>`; }).join("")}</div>
            <button class="btn lp-row lp-mini" id="lpThrBack">‹ All messages</button>`;
        el.querySelector("#lpThrBack").addEventListener("click", () => { V.thread = null; api.refresh(); });
        // read on sight (no refresh loop: changed() re-renders only once nothing's new)
        if (msgs.some(m => !m.r)) { for (const m of msgs) m.r = true; saveSoon(); for (const f of listeners) { try { f(); } catch (e) { /* ignore */ } } }
        const chat = el.querySelector(".lp-chat");
        chat.scrollTop = chat.scrollHeight;
    },
    back() { if (V.pin) { V.pin = null; return refresh(), true; } if (V.house) { V.house = false; return refresh(), true; } if (V.list) { V.list = false; return refresh(), true; } if (V.thread) { V.thread = null; return refresh(), true; } return false; },
});
// the home screen's notification cards: the latest unread threads (hidden on short screens)
setHomeWidget(() => threads().filter(t => t.unread).slice(0, 2).map(t => `<button class="lp-notif" data-open="messages" data-thread="${esc(t.k)}">
    ${avOf(t)}<span class="lp-tx"><b>${esc(t.title)}${t.unread > 1 ? ` <i class="lp-cnt">${t.unread}</i>` : ""}</b><small class="lp-one">${t.group && keyOf(bare(t.last.from)) !== keyOf(t.title) ? esc(t.last.from) + ": " : ""}${esc(t.last.msg)}</small></span></button>`).join(""));
/** Tests / other features: which thread the Messages app shows (null = the list). */
export const view = V;

// ── 👨‍👩‍👧 Mishpacha: the family group chat reacts to the run ───────────────────
const fmt = n => Math.round(n).toLocaleString();
export function familyLines(r) {
    const G = r.G || {}, mi = Math.max(0, (r.distance || 0) / 1609), out = [];
    const tickets = G.tickets || 0, crashes = G.crashes || 0, close = G.closeCalls || 0, coins = r.coins || 0;
    if (tickets > 0) out.push(["Ima", `${tickets} ticket${tickets > 1 ? "s" : ""}?! Who raised you?? …don't answer that 🙄`]);
    if (crashes >= 3) out.push(["Bubbe", `${crashes} crashes. I lit a candle for the car 🕯️`]);
    if (close >= 8) out.push(["Ima", `${close} close calls. My heart. MY HEART 💔`]);
    if (G.newBest && r.score > 0) out.push(["Heshy", `NEW RECORD ${fmt(r.score)}!! legend 🏆`]);
    if (coins >= 150) out.push(["Heshy", `${fmt(coins)} coins?? venmo me 😎`]);
    if (mi >= 2) out.push(["Bubbe", `${mi.toFixed(1)} miles!! Did you EAT something? 🍲`]);
    if (r.reason === "wreck" || r.reason === "gameover" || (r.G && r.G.knockouts)) out.push(["Ima", "Are you hurt?? Call me. CALL ME. 📞"]);
    if (!out.length) out.push(pick([["Ima", "Text me when you get there 💕"], ["Bubbe", "Drive safe, mamele 😘"], ["Heshy", "👍"]]));
    // (the family knows who the mystery singer Dovid Dov is — he's Lulu's brother — and tells NOBODY. Mostly.)
    if (out.length < 3) out.push(pick([["Heshy", "lol"], ["Bubbe", "Who taught her to drive like this? 🙄"], ["Ima", "Love you! Wear a sweater 🧥"],
        ["Heshy", "ur brother's song is stuck in my head AGAIN 🎤🤫"], ["Ima", "They played your brother on the radio. I told NOBODY. (I told Bubbe.) 🤫"],
        ["Bubbe", "The whole shul asks me who is this Dovid Dov. I say nothing. I'm a VAULT 🤐"]]));
    const seen = new Set();
    return out.filter(([who]) => (seen.has(who) && out.length > 2 ? false : (seen.add(who), true))).slice(0, 3);
}
on("run:end", r => {
    if (!ctx.enabled("phone") || !r || (r.G && r.G.mode === "party") || (r.distance || 0) < 250 || r.reason === "map") return;
    for (const [who, msg] of familyLines(r)) post({ thread: "mishpacha", from: who, msg });
});
