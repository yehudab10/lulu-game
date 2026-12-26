// ─────────────────────────────────────────────────────────────────────────
//  features/phone — 📱 LULU'S PHONE: one GTA-style entry point for the extras,
//  REPLACING buttons instead of adding them.
//
//   ui.js     the handset (a restyled showScreen card: it pauses the game like the
//             pause menu), the app registry, the home grid, the corner button
//   inbox.js  💬 Messages: every ctx.phone.text() is stored + threaded (last 50, 3D
//             save), unread badges, the "Mishpacha 💕🙄" family group chat
//   apps.js   🗺️ Map · 📻 Radio · 💼 Jobs · 🎨 Paint & Pray · 📸 Camera
//
//  Open it: PlayStation touchpad (Xbox / Switch: L3) · Tab · the 📱 corner button
//  (it takes the ❚❚ spot while she's driving or walking; the phone's ☰ Menu — or
//  Start / OPTIONS — is the full pause menu; Esc / P / ○ go back). PS L3 = the story map.
//
//  ctx.phone (journey owns call() / text() and the call card) gains:
//    addApp({ id, icon, name, order, visible?, badge?, open?, render?(el, api) })
//    addPin({ id, order?, visible?, row() → { icon, color, title, sub, badge }, render(el, api) }) — a row in
//      💬 Messages instead of a 10th app (the home grid stays ONE 3 × 3 screen: 9 apps solo and in a party)
//    openPhone(appId?, arg?) · closePhone() · isOpen · apps() · inbox {…} · _dbg
//  and text() also stores the message in the inbox (tap the bubble → that thread).
//  Events: phone:open {app} · phone:close {how} · phone:app {app} · phone:text {from, thread, msg}
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, addMenuItem, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { store, saveSoon } from "../../core/save.js";
import { pause, unpause, setControlRow } from "../../core/screens.js";
import * as H from "../../hud.js";
import { coachOn, coachOff } from "../../core/coach.js";
import "./style.js";
import "./look.js";                // (after style.js: the game-UI layer on top of it — ci/phoneui)
import { APPS, PH, PHONE_STATES, addApp, openPhone, closePhone, canOpen, openApp, refresh, buildCorner, refreshCorner, visibleApps, partyOn } from "./ui.js";
import { INBOX, post, forget, unread, threads, markRead, clearInbox, onInbox, view, familyLines, addPin, pins, needs, shown, pinsOf } from "./inbox.js";
import { mineIds } from "./mine.js";
import "./apps.js";
import "./mine.js";
import "./radio.js";             // 📻 the car's station switch (ci/phone: the Radio app is off the home screen)              // 🔑 My stuff (ci/phone): what she owns / runs
import "./onscreen.js";          // 🫳 "On my screen": put a HUD line away / bring it back (ci/hudaway)
import { ONEGAME } from "../onegame/switches.js";

const S = store("phone", { hinted: false });

// ── ctx.phone: extend journey's (or stand alone without it) ────────────────
const phone = ctx.phone || (ctx.phone = { busy: () => false });
const bubble = phone.text ? phone.text.bind(phone) : null;
/** A text: the driving bubble (journey) AND the inbox. opts { from, emoji, color, msg, dur, thread?, need?, prio? }
 *  ci/hud landing 3: a text that doesn't need her (inbox.js › needs) doesn't happen at all — no inbox line AND no card
 *  on the HUD (it would only move the clutter onto the road); the "phone:text" event (quiet: true) still fires.
 *  📵 ci/calmphone (the owner: pop-ups are "my biggest complaint"): a text's CARD is a pop-up like any line — it takes the
 *  road's one shared speech turn (hud.js bubbleOk: foot / drive gaps; the player's own act passes); no turn → no card, the
 *  message is in 💬 Messages and the 📱 badge says so. A card already up takes the next text as "2 new" instead of a second
 *  card; a card waits (≤ 3 s) while Lulu's own bubble or a call card is up — on a phone her bubble docks in the same left
 *  column — and is shorter (≤ TXT.dur s, the line clipped; the whole one in Messages). `prio: 3` = must-see: no turn
 *  needed (still never over her bubble). → the card, or null. */
const TXT = { dur: 3.6, clip: 90, wait: 3 };
const TEXT_WHO = { texts: true };
const CARD = { el: null, n: 0 };
const TXT_STATS = { shown: 0, batched: 0, held: 0, inboxOnly: 0 };
const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const herLine = () => { try { return !!(ctx.banter && ctx.banter.line); } catch (e) { return false; } };
const cardUp = () => !!(CARD.el && CARD.el.isConnected && !CARD.el.classList.contains("out") && !/jphOut/.test(CARD.el.style.animation || ""));
/** Her card shows the emoji by itself ("👴 Mr. Adler"): a sender written with one ("👴 Mr. Adler") would get it twice. */
const EMOJI0 = /^(?:\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*)+\s+/u;
phone.text = function text(opts = {}) {
    if (opts.emoji && EMOJI0.test(String(opts.from || ""))) opts = Object.assign({}, opts, { from: String(opts.from).replace(EMOJI0, "") });
    const m = post(opts);
    // (opts.react: a line that answers something she JUST did — Ima when she walks off the road — shows its card, isn't
    //  kept, and never while she's in an activity)
    if (!m && !(opts.react && !(ctx.engaged && ctx.engaged()))) return null;
    return textCard(opts, m, 0);
};
function textCard(opts, m, waited) {
    if (!bubble) { H.toast(`💬 ${m ? m.from : opts.from}: ${m ? m.msg : opts.msg}`, "pink"); return null; }
    const big = (opts.prio || 0) >= 3 || !!opts.react;
    // a card up: this one joins it ("2 new") — kept messages only; an answer that isn't kept just goes
    if (cardUp()) {
        if (!m) return null;
        CARD.n++; TXT_STATS.batched++;
        CARD.el.innerHTML = `<b>💬 ${CARD.n} new messages</b>${esc(m.from)} and ${CARD.n > 2 ? "others" : "one more"} · in 📱 Messages`;
        CARD.el.style.setProperty("--acc", "#E91E63");
        return CARD.el;
    }
    // never over Lulu's own line, nor on top of a call card: it waits a moment, then it's Messages only
    if (herLine() || (phone.busy && phone.busy())) {
        if (waited < TXT.wait) { setTimeout(() => { try { textCard(opts, m, waited + 0.5); } catch (e) { /* */ } }, 500); TXT_STATS.held++; return null; }
        TXT_STATS.inboxOnly++;
        return null;
    }
    // the shared turn (a must-see / an answer to what she just did doesn't wait for one)
    if (!big && !H.bubbleOk(TXT.dur, { text: "💬" + (opts.msg || ""), who: TEXT_WHO })) { TXT_STATS.inboxOnly++; return null; }
    const msg = String(opts.msg || ""), short = msg.length > TXT.clip ? msg.slice(0, TXT.clip - 1).replace(/\s+\S*$/, "") + "…" : msg;
    let el = null;
    try { el = bubble(Object.assign({}, opts, { msg: short, dur: big && opts.dur ? opts.dur : Math.min(opts.dur || TXT.dur, TXT.dur) })); } catch (e) { console.error("[phone] bubble", e); }
    if (!el) return null;
    CARD.el = el; CARD.n = 1; TXT_STATS.shown++;
    if (el.addEventListener && m) {
        el.style.cursor = "pointer";
        el.title = "Open in Messages";
        el.addEventListener("click", e => { e.stopPropagation(); if (!PH.open) openPhone("messages", CARD.n > 1 ? undefined : { thread: m.k }); });
    }
    return el;
}
Object.assign(phone, {
    addApp, openPhone, closePhone,
    /** 🚪 THE ONE DOOR (ci/phone, door.js): add({ kind: "notice" | "owned" | "tool" | "person", id, row(), render?, … }) —
     *  the phone decides where it goes (notice → 💬 Messages · owned / tool → 🔑 My stuff · person → 📞 Contacts). A row with
     *  no render() gets a plain page of its sub line. */
    add(def) {
        if (!def || !def.id || !def.kind) throw new Error("[phone] add needs { kind, id, row() }");
        const d = Object.assign({}, def);
        if (typeof d.row !== "function") { const r = { icon: d.icon, color: d.color, title: d.title, sub: d.sub }; d.row = () => r; }
        if (typeof d.render !== "function") d.render = el => { const r = d.row() || {}; el.innerHTML = `<p class="lp-note">${esc(r.sub || r.title || "")}</p>`; };
        return addPin(d);
    },
    /** The old door — an alias: the pin's kind comes from door.js › KIND (unknown ids are "owned"). */
    addPin,
    /** Where things show now (tests): { notices, mine } ids. */
    where: () => ({ notices: pinsOf("notice").map(([p]) => p.id), mine: mineIds() }),
    /** Visible apps, in order (ids). */
    apps: () => visibleApps().map(a => a.id),
    /** Pinned rows showing in 💬 Messages now (ids). */
    pins,
    inbox: { post, forget, unread, threads, markRead, clear: clearInbox, get msgs() { return INBOX.msgs; }, familyLines, needs, shown },
    _dbg: { PH, APPS, view, canOpen, openApp, refresh, TXT, TXT_STATS, CARD },
});
Object.defineProperty(phone, "isOpen", { get: () => PH.open, configurable: true });

// ── input: touchpad / Tab / L3 (Xbox) open + close; PS L3 = the map shortcut ──
// Priority 50 so we run BEFORE other "hud" hooks and can consume the edge (meta's
// scrapbook-on-touchpad only applies on the title / pause menu then).
let keyHint = false, coachT = 0;
hook("hud", (dt) => {
    const P = input.pressed;
    if (PH.open) {
        if (P.phone) { closePhone(); P.phone = P.map = false; }
        return;
    }
    if (P.phone || P.map) {
        if (P.phone && canOpen()) { if (openPhone()) P.phone = P.map = false; }
        else if (!P.phone && P.map && ONEGAME.story && canOpen() && ctx.journey && ctx.journey.openMap && !partyOn()) {
            if (ctx.journey.openMap({ from: "phone" })) P.map = false;
        }
    }
    // the "Tab / TOUCHPAD" hint under the 📱 for the first seconds of a drive
    const G = ctx.G, want = input.device !== "touch" && ctx.state === "playing" && (G.runTime || 0) < 12;
    if (want !== keyHint) { keyHint = want; refreshCorner(null, want); }
    // one gentle intro, once per save
    // (not over the first-drive tutorial's cards: both came up together at a new player's first pull-out; ci/sweep-phone)
    if (!S.hinted && ctx.state === "playing" && (G.runTime || 0) > 8 && ctx.enabled("phone") && !H.popupsBlocked() && !G.tutorial) {
        S.hinted = true; saveSoon();
        // (ci/artpass: on touch, SHOW it — a thumb taps the 📱 button itself for a few seconds, no card mid-screen; with a
        //  pad / keys, a short card: the phone + the button to press)
        if (input.device === "touch") coachT = 4.5;
        else H.banner(`<b>📱 Lulu's phone</b><small>${glyph("phone")}</small>`, 3200, { key: "phone" });
    }
    if (coachT > 0) {
        coachT -= dt || 0.033;
        if (coachT <= 0 || PH.open || input.device !== "touch" || ctx.state !== "playing") { coachT = 0; coachOff("tap"); }
        else coachOn("phoneBtn", "tap");
    }
}, 50);

// ── the corner button + the pause menu + the button guide ─────────────────
on("boot", () => {
    buildCorner(() => { if (PH.open) closePhone(); else if (!openPhone()) pause(); });
    refreshCorner(waiting(), false);
    // a tap outside the handset closes it
    const scr = document.getElementById("screen");
    if (scr) scr.addEventListener("click", e => { if (PH.open && e.target === scr) closePhone(); });
});
onInbox(() => refreshCorner(waiting()));
// (the 📱 badge: only what waits for HER — kept messages she hasn't read + friends' requests / asks to join; never news)
function waiting() {
    let n = unread();
    try { const F = ctx.friends; if (F) n += (F.joinAsks() || []).length + ["mp", "party", "code"].reduce((k, c) => k + ((F.incoming(c) || []).length || 0), 0); } catch (e) { /* no friends */ }
    return n;
}
for (const ev of ["friends:asks", "friends:joinAsk", "friends:made"]) on(ev, () => refreshCorner(waiting()));
on("device", () => refreshCorner(null, keyHint));
on("state", ({ to }) => {
    document.body.classList.toggle("phone-ok", PHONE_STATES.has(to));
    if (PH.open && !PHONE_STATES.has(to)) { PH.open = false; PH.app = null; document.body.classList.remove("phone-open"); unpause(); }          // (the scene changed under the open phone: its pause goes with it — the game stood still for good, with nothing on the screen)
});
on("photo", ({ open }) => { if (open && PH.open) { PH.open = false; document.body.classList.remove("phone-open"); } });
addMenuItem("pause", {
    id: "phone", order: 11, group: "tools", short: "Phone",
    label: () => { const n = waiting(); return `📱 Phone${n ? ` <span class="lp-pill">${n}</span>` : ""}`; },
    visible: () => PHONE_STATES.has(ctx.state),
    action: () => openPhone(),
});
setControlRow("phone", "📱 Lulu's phone", "interact");
if (ONEGAME.story) setControlRow("map", "🗺️ Story map (shortcut)");      // (the Story Trip is hidden for now: L3 stays the scrapbook)

css("phone-pill", `.lp-pill { background: #FF3B30; color: #fff; border-radius: 999px; padding: 0 7px; font-size: .8em; margin-left: 4px; }`);
