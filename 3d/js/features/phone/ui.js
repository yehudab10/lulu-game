// features/phone — the 📱 phone itself: the app registry, opening / closing (it PAUSES the
// game, like the pause menu), the home grid, an app's screen, the corner button.
//
// The phone is a `showScreen` card (class "lphone") restyled as a portrait handset that
// slides up from the bottom-right (TV / desktop / phone landscape) or the bottom (phone
// portrait), so spatial controller navigation, ○ back and the pop-up gate come for free.
// Nothing runs per frame while it's closed except one cheap input check (index.js).
import { ctx, emit } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { ui } from "../../core/uisfx.js";
import { resume, showPauseMenu } from "../../core/screens.js";
import { current as roomNow } from "../interiors/engine.js";
import { hourOf } from "../../core/daytime.js";
import { HOME_OFF } from "./door.js";
import { icon } from "../../core/icons.js";

/** The registered apps, by order. */
export const APPS = [];
/** Phone state (tests read it through ctx.phone._dbg). */
export const PH = { open: false, app: null, arg: null, fromPause: false, focus: null, openMs: 0, toastT: null, widget: null, unfold: new Set() };
/** 📏 NO LONG LISTS (ci/phone, roadmap 81 — the owner 2026-12-21: "a cluttered ui of scrolling. I want simplicity"): ANY list
 *  in ANY app with more than `over` rows shows its first `keep` and ONE "Show all · N" row — the phone does it after the app
 *  draws, so no feature can bring the long scroll back. An app opts out with `fold: false` (a page that IS a list to read). */
export const FOLD = { over: 7, keep: 5, row: ".lp-row:not(.lp-mini):not(.lp-more), .pin-row, .lp-thr", head: ".pin-grp" };
/** The home screen's notification cards (inbox.js): () => html with [data-open="<app>"][data-thread] buttons. */
export function setHomeWidget(fn) { PH.widget = fn; }

/** States the phone opens in (free driving / walking — and inside a room: ci/doors made the doors walk-through, so a 📱
 *  that turned into ❚❚ at every doorway was a seam; the coordinator for the owner, 2026-11-27). Elsewhere the corner is ❚❚. */
export const PHONE_STATES = new Set(["playing", "footRun", "interior"]);
/** In a room: the room, when it's one she's just standing / walking in (not loading, leaving, mid-chat or a mini-game). */
export function roomFree() {
    const r = roomNow();
    return !!(r && r.ready && !r.disposed && !r.leaving && !r.busy && !r.lock && !r.active && !r.mode);
}
/** The room she's in → { name } | null (the apps say where she is). */
export function roomHere() {
    if (ctx.state !== "interior") return null;
    const r = roomNow();
    if (!r || !r.def) return null;
    const nm = r.def.name || r.def.short || (r.def.title || "").replace(/^\S+\s/, "");
    return { name: nm || "a room" };
}
export const partyOn = () => !!(ctx.party && ctx.party.active);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export { esc };

/** Register an app (see ARCHITECTURE.md › ctx.phone.addApp). Re-registering an id replaces it. */
export function addApp(def) {
    if (!def || !def.id) return null;
    const app = Object.assign({ order: 50, icon: "📱", name: def.id }, def);
    const i = APPS.findIndex(a => a.id === app.id);
    if (i >= 0) APPS[i] = app; else APPS.push(app);
    APPS.sort((a, b) => (a.order || 0) - (b.order || 0));
    if (PH.open && !PH.app) renderHome();
    return app;
}
/** Apps that are not on the phone in her hand right now (features/computer/raid.js: hers is in a box). Never the Map, Messages, Contacts or anything that helps her. */
export const HELD = { is: () => false };
const shown = a => { try { if (HELD.is(a.id)) return false; return !a.visible || !!a.visible(); } catch (e) { return false; } };
// (an app with home: false is not on the home screen — another app opens it: 📍 Nearby from 👯 Friends, 🎨 from 💼 Jobs)
export const visibleApps = () => APPS.filter(a => a.home !== false && !HOME_OFF.has(a.id) && shown(a));
function badgeOf(a) {
    if (!a.badge) return null;
    try { const b = a.badge(); return b === 0 || b == null || b === "" || b === false ? null : b; } catch (e) { return null; }
}

/** Could the phone open right now (from driving / walking, not from the pause menu)? */
export function canOpen() {
    if (PH.open || ctx.paused || !PHONE_STATES.has(ctx.state)) return false;
    const def = ctx.states[ctx.state];
    // (ctx.view: another scene on screen — a room IS one (its own set): fine there, roomFree() below decides)
    if (!def || !def.pausable || ctx.dialogOpen || ctx.skipping || (ctx.view && ctx.state !== "interior") || H.screenOpen()) return false;
    if (ctx.cutscene && ctx.cutscene.active()) return false;
    if (ctx.streets && ctx.streets.jacking) return false;
    if (ctx.state === "interior" && !roomFree()) return false;        // (a chat, a mini-game, the doorway: not now)
    return true;
}
const pauseMenuUp = () => ctx.paused && H.screenOpen() && !!H.screenCard().querySelector(".pause-menu");

// ── open / close ──────────────────────────────────────────────────────────
/** Open the phone (optionally straight into an app: openPhone("messages", { thread })). → bool */
export function openPhone(appId = null, arg = null) {
    if (PH.open) { if (appId) openApp(appId, arg); return true; }
    const fromPause = pauseMenuUp() && PHONE_STATES.has(ctx.state);
    if (!fromPause && !canOpen()) return false;
    const app = appId ? APPS.find(a => a.id === appId && shown(a)) : null;
    if (app && app.open && !app.render) {                 // a hand-off app: no need to show the phone at all
        // (from the pause menu's 📱 Phone: an app that can start over the paused run — 📸 Camera — comes back to the pause menu)
        if (fromPause && app.fromPause) { try { app.fromPause(arg); } catch (e) { console.error(`[phone] ${app.id}.fromPause`, e); } return true; }
        if (fromPause) resume();
        handOff(app, arg);
        return true;
    }
    const t0 = performance.now();
    if (!ctx.paused) {                                    // the same pause as the pause menu, minus its card
        ctx.paused = true;
        A.sfxHorn(false);
        A.updateEngine(0, 0, 0, 0, false, false);
        A.duckMusic(0.12);
        emit("pause", { paused: true });
    }
    PH.open = true;
    PH.fromPause = fromPause;
    PH.app = null;
    document.body.classList.add("phone-open");
    shell();
    if (!(app && openApp(app.id, arg)) && PH.open && !PH.app) renderHome();      // (a page that isn't there any more: the home screen, not a blank one)
    if (ctx.phone && ctx.phone.prop && ctx.state === "playing" && !(ctx.foot && ctx.foot.active)) ctx.phone.prop(true, "hold");
    ui("open");
    PH.openMs = performance.now() - t0;
    emit("phone:open", { app: app ? app.id : null });
    return true;
}

/** Close the phone: back to the game (or to the pause menu it was opened from). */
export function closePhone(how = "close") {
    if (!PH.open) return false;
    PH.open = false;
    PH.app = null;
    PH.unfold.clear();
    if (how !== "handoff") ui("close");
    document.body.classList.remove("phone-open");
    if (ctx.phone && ctx.phone.prop) ctx.phone.prop(false);
    if (how === "keep") { /* a hand-off that starts over the paused run (📸 from the pause menu's 📱): it resumes itself */ }
    else if (how === "pause") showPauseMenu();                          // OPTIONS / Esc: the full pause menu
    else if (PH.fromPause && how !== "handoff" && how !== "go") showPauseMenu();  // ○ from the pause menu's 📱 → back there
    else resume();
    emit("phone:close", { how });
    refreshCorner();
    return true;
}
function handOff(app, arg) {
    const was = PH.open, pausing = PH.fromPause, over = was && pausing && app.fromPause; let ok;
    if (was) closePhone(over ? "keep" : "handoff");
    try { ok = over ? app.fromPause(arg) : app.open(arg); } catch (e) { console.error(`[phone] ${app.id}.open`, e); ok = false; }
    // (it said no — the camera, while somebody is talking to her —: the phone is still in her hand. It was left on the screen as a picture of a
    //  phone, closed for itself: Back, Menu and Esc did nothing, over a paused game)
    if (was && ok === false && ctx.paused) { PH.open = true; PH.fromPause = pausing; PH.app = null; document.body.classList.add("phone-open"); shell(); renderHome(app.id); }
}

/** ○ / ‹: an app's own back (a thread → the inbox), then the home grid, then close. */
export function back() {
    if (!PH.open) return;
    const app = PH.app;
    if (app) {
        if (app.back) { let done = false; try { done = app.back(api) === true; } catch (e) { console.error(e); } if (done) return; }
        PH.app = null;
        renderHome(app.id);
        return;
    }
    closePhone();
}

// ── the handset ───────────────────────────────────────────────────────────
function clock() {
    let h, m;
    // (the sky's hour: a Cruise day — and a 🎉 party's shared sky too, which shop doors already follow: storefronts/hours.js
    //  worldNow — ci/sweep-logic2; the 📱 showed the device's time there)
    if (ctx.atmos && ctx.G && (ctx.G.mode === "cruise" || (ctx.atmos.mode === "cruise" && ctx.state !== "title")) && typeof ctx.atmos.clock === "number") {
        const hrs = hourOf(ctx.atmos.clock);                   // (core/daytime.js: the game's one hour formula)
        h = Math.floor(hrs); m = Math.floor((hrs - h) * 60);
    } else { const d = new Date(); h = d.getHours(); m = d.getMinutes(); }
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`;
}
function bars() {
    const w = ctx.law ? ctx.law.wanted || 0 : 0;
    if (w > 0) return `<span class="lp-want">${"★".repeat(Math.min(5, w))}</span>`;
    return `<span class="lp-sig"><i></i><i></i><i></i><i></i></span>`;
}
function battery() {
    const G = ctx.G, n = Math.max(0, G.hearts || 0), max = Math.max(1, G.maxHearts || 3);
    return `<span class="lp-bat" title="hearts"><i style="width:${Math.round(n / max * 100)}%"></i></span>`;
}
function shell() {
    const html = `<div class="lp-frame"><div class="lp-scr">
        <div class="lp-status"><b class="lp-time">${clock()}</b><span class="lp-notch"></span><span class="lp-st">${bars()}${battery()}</span></div>
        <div class="lp-body" id="lpBody"></div>
        <div class="lp-toast" id="lpToast"></div>
        <div class="lp-foot">
            <button class="lp-fb nonav" id="lpBackBtn" aria-label="Back">‹ <span>Back</span>${glyph("back")}</button>
            <span class="lp-hb"></span>
            <button class="lp-fb nonav" id="lpMenuBtn" aria-label="Pause menu">☰ <span>Menu</span>${input.device === "gamepad" ? glyph("pause") : ""}</button>
        </div>
    </div></div>`;
    const card = H.showScreen(html, [], { onBack: back, onPause: () => closePhone("pause"), cls: "lphone" });
    card.querySelector("#lpBackBtn").addEventListener("click", () => { ui("back"); back(); });
    card.querySelector("#lpMenuBtn").addEventListener("click", () => { A.sfxSelect(); closePhone("pause"); });
    return card;
}
const body = () => document.getElementById("lpBody");
/** The status bar takes the open app's colour (the home screen: the wallpaper's) — ci/phoneui. */
function scrTint(app) {
    const scr = document.querySelector("#screenCard .lp-scr");
    if (!scr) return;
    scr.classList.toggle("in-app", !!app);
    if (app) scr.style.setProperty("--sa", app.color || "#EC407A"); else scr.style.removeProperty("--sa");
}

/** Re-draw what's on screen (the grid or the current app). */
export function refresh() {
    if (!PH.open) return;
    if (PH.app) renderApp(true); else renderHome();
}

function safe(fn) { try { return fn() || ""; } catch (e) { console.error("[phone] widget", e); return ""; } }
function homeHello() {
    const G = ctx.G;
    const rm = roomHere();
    if (rm) return `🚪 inside ${esc(rm.name)}`;
    if (ctx.foot && ctx.foot.active) return "🚶‍♀️ on foot";
    if (ctx.hustle && ctx.hustle.job) { const d = ctx.hustle.job.def || {}; return `💼 on the clock · ${d.emoji || ""} ${esc(d.name || "")}`; }
    if (G.mode === "story" && ctx.trip && ctx.trip.label && ctx.trip.label()) return `📖 ${esc(ctx.trip.label())}`;
    if (G.mode === "cruise") return `🛣️ cruising · ${Math.max(0, (ctx.car.s - (G.startS || 0)) / 1609).toFixed(1)} mi`;
    return "";
}
export function renderHome(focusId = null) {
    const el = body();
    if (!el) return;
    scrTint(null);
    const apps = visibleApps();
    el.innerHTML = `<div class="lp-home">
        <div class="lp-big">${clock()}</div><div class="lp-hello">${homeHello()}</div>
        <div class="lp-notes">${PH.widget ? safe(PH.widget) : ""}</div>
        <div class="lp-grid" data-n="${apps.length}">${apps.map((a, i) => {
            const b = badgeOf(a);
            return `<button class="lp-app" id="lpa_${esc(a.id)}" data-app="${esc(a.id)}" style="--i:${i}"><span class="lp-ic" style="--a:${a.color || "#EC407A"};--b:${a.color2 || a.color || "#AD1457"}">${a.icon}${b != null ? `<i class="lp-badge">${esc(b)}</i>` : ""}</span><span class="lp-nm">${esc(a.name)}</span></button>`;
        }).join("")}</div></div>`;
    el.querySelectorAll(".lp-app").forEach(b => b.addEventListener("click", () => { A.sfxSelect(); PH.focus = b.dataset.app; openApp(b.dataset.app); }));
    el.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { A.sfxSelect(); PH.focus = b.dataset.open; openApp(b.dataset.open, b.dataset.thread ? { thread: b.dataset.thread } : null); }));
    fitHome(el);
    H.refreshFocus(false);
    const want = document.getElementById("lpa_" + (focusId || PH.focus)) || el.querySelector(".lp-app");
    if (want) H.setFocus(want);
}
/** Every app icon on ONE screen, above the Back / Menu bar: on a short screen (an iPhone SE, a 720p TV) the notification
 *  cards give way first (the newest stays; the rest are in 💬 Messages), then the clock shrinks ("tight"). */
function fitHome(el) {
    const home = el.querySelector(".lp-home"), grid = el.querySelector(".lp-grid");
    if (!home || !grid || !grid.offsetParent) return;
    const over = () => grid.scrollHeight > grid.clientHeight + 2 || home.scrollHeight > home.clientHeight + 2;
    const cards = [...el.querySelectorAll(".lp-notes .lp-notif")];
    for (let i = cards.length - 1; i >= 0 && over(); i--) cards[i].style.display = "none";
    if (over()) home.classList.add("tight");
    // (ci/phone: the smallest phones — a 320 px iPhone SE either way up — the clock gives way too: the icons are what she came for)
    if (over()) home.classList.add("tiny");
}

/** Open an app on the phone (a hand-off app closes the phone first). */
export function openApp(id, arg = null) {
    // (ci/phone: a row that moved out of 💬 Messages — openPhone("messages", { pin }) — opens where it lives now)
    if (arg && arg.pin && PH.route) { const to = PH.route(id, arg.pin); if (to && to.app && to.app !== id) { id = to.app; arg = to.arg || arg; } }
    const app = APPS.find(a => a.id === id && shown(a));
    if (!app || !PH.open) return false;
    if (app.open && !app.render) { handOff(app, arg); return true; }
    if (!app.render) return false;
    if (!PH.app || PH.app.id !== id) PH.unfold.clear();
    PH.app = app;
    PH.arg = arg;
    PH.focus = id;
    const el = body();
    scrTint(app);
    el.innerHTML = `<div class="lp-appv" data-app="${esc(id)}" style="--a:${app.color || "#EC407A"};--b:${app.color2 || app.color || "#AD1457"}">
        <div class="lp-head"><span class="lp-hic">${app.icon}</span><b>${esc(app.name)}</b></div>
        <div class="lp-appbody" id="lpApp"></div></div>`;
    renderApp(false);
    emit("phone:app", { app: id });
    return true;
}
/** Fold every long list in the app's page (see FOLD). */
function fold(el, app) {
    if (app.fold === false) return;
    const boxes = new Set();
    el.querySelectorAll(FOLD.row).forEach(r => { if (r.parentElement) boxes.add(r.parentElement); });
    let n = 0;
    for (const box of boxes) {
        const rows = [...box.children].filter(c => c.matches(FOLD.row) && c.style.display !== "none");
        if (rows.length <= FOLD.over) continue;
        const key = app.id + ":" + (n++);
        if (PH.unfold.has(key)) continue;
        const hide = rows.slice(FOLD.keep).filter(r => !r.matches(".on, .next, .focus"));
        // (a heading whose every row is folded away folds with them: four names of towns with nothing under them said nothing)
        const left = new Set(hide); let head = null, some = false;
        const shut = () => { if (head && !some) hide.push(head); };
        let last = null;      // (.lp-with: a row's own buttons under it go where it goes)
        for (const c of box.children) { if (rows.includes(c)) last = c; else if (c.matches(".lp-with") && last && left.has(last)) hide.push(c); if (c.matches(FOLD.head)) { shut(); head = c; some = false; } else if (rows.includes(c) && !left.has(c)) some = true; }
        shut();
        for (const r of hide) r.classList.add("lp-folded");
        const more = document.createElement("button");
        more.className = "btn lp-row lp-more";
        more.dataset.fold = key;
        more.innerHTML = `<span class="lp-av">${icon("list", { size: 26 })}</span><span class="lp-tx"><b>Show all · ${rows.length}</b></span>`;
        rows[rows.length - 1].after(more);
        more.addEventListener("click", () => {
            PH.unfold.add(key);
            for (const r of hide) r.classList.remove("lp-folded");
            const first = hide[0];
            more.remove();
            H.refreshFocus(false);
            if (first) H.setFocus(first);
        });
    }
}
function renderApp(keep) {
    const app = PH.app, el = document.getElementById("lpApp");
    if (!app || !el) return;
    let idx = 0;
    if (keep) { const f = el.querySelector(".focus"); idx = f ? [...el.querySelectorAll("button, .nav")].indexOf(f) : 0; }
    el.innerHTML = "";
    try { app.render(el, api, PH.arg); } catch (e) { console.error(`[phone] ${app.id}.render`, e); el.innerHTML = `<p class="lp-empty">😵 This app crashed.</p>`; }
    try { fold(el, app); } catch (e) { console.error("[phone] fold", e); }
    el.querySelectorAll(".btn:not(button):not(.nonav)").forEach(b => b.classList.add("nav"));      // (.nonav: a look-only line — a City Hall bill)
    H.refreshFocus(false);
    const list = [...el.querySelectorAll("button, .nav")].filter(b => !b.disabled && !b.classList.contains("nonav") && b.offsetParent !== null);
    const f = list[Math.min(Math.max(0, idx), list.length - 1)];
    if (f) H.setFocus(f);
    // (QA 2026-11-27: with fingers a new page starts at its TOP — the focus ring scrolled it to the first usable button,
    //  so 💼 Jobs on foot opened at the bottom on a phone on its side, the reason why off the screen)
    // (lookpass7 D: with a controller / keys too — the focus ring scrolled 💼 Jobs at 667×375 so its "Get back in a car first"
    //  bar opened half under the header. A new page starts at its top; only a focused button entirely out of sight brings
    //  the list down to it)
    if (!keep) {
        const sc = el.closest(".lp-appbody") || el; sc.scrollTop = 0;
        if (f && input.device !== "touch") { const r = f.getBoundingClientRect(), b = sc.getBoundingClientRect(); if (r.top >= b.bottom - 4) f.scrollIntoView({ block: "nearest" }); }
    }
}

/** A little notice inside the phone (H.toast waits while a menu is open). */
export function phoneToast(text) {
    const t = document.getElementById("lpToast");
    if (!t) return;
    t.textContent = String(text);
    t.classList.remove("on"); void t.offsetWidth; t.classList.add("on");
    clearTimeout(PH.toastT);
    PH.toastT = setTimeout(() => t.classList.remove("on"), 1800 + Math.min(2400, Math.max(0, String(text).length - 30) * 45));
}

// (an answer to what she just tapped, said by a feature as an ordinary toast: here, on the handset — it isn't said again when she puts the phone away)
let tapAt = -1e9;
for (const ev of ["click", "keydown"]) window.addEventListener(ev, () => { tapAt = performance.now(); }, true);
H.setMenuToast((text, key, prio) => {
    if (!PH.open || performance.now() - tapAt > (prio < 2 ? 400 : 1500) || !document.getElementById("lpApp")) return;      // (news from the world, "First time here +25", waits till the phone is away, as before)
    phoneToast(text);
    setTimeout(() => { if (PH.open) H.dropToast(key); }, 1200);
});

/** What render(el, api) gets. */
export const api = {
    // (a row that did something — a ride started, "Catch up", a place shown —: she plays on, also when she had opened the phone from the pause menu; it
    //  put the pause menu back over what she had just started. Only ‹ Back leads there.)
    close: () => closePhone("go"),
    back: () => back(),
    /** Re-draw the app. Focus stays on the same slot — a new page inside the app ({ top: true }) starts at its first
     *  control instead (QA 2026-11-27: a contact opened from far down the list put a controller on its ‹ Back). */
    refresh: (o) => renderApp(!(o && o.top)),
    /** Put the focus on `sel` inside the app (back to the row she came from). → bool */
    focus: sel => {
        const b = sel && document.querySelector("#lpApp " + sel);
        // (ci/phone: back to a row that was folded away — open the fold, then land on it)
        if (b && b.classList.contains("lp-folded")) { const m = document.querySelector("#lpApp .lp-more"); if (m) m.click(); }
        if (b && b.offsetParent !== null && !b.disabled) { H.setFocus(b); return true; }
        return false;
    },
    toast: text => phoneToast(text),
    /** (extra) open another app: api.open("messages", { thread }) */
    open: (id, arg) => openApp(id, arg),
};

// ── the corner button: 📱 where the phone opens, ❚❚ everywhere else ──────────
let corner = null, cornerKey = null;
export function buildCorner(onClick) {
    const pb = document.getElementById("pauseBtn");
    if (!pb || corner) return;
    corner = document.createElement("button");
    corner.id = "phoneBtn";
    corner.className = "round-btn";
    corner.setAttribute("aria-label", "Lulu's phone");
    corner.innerHTML = `📱<i class="lp-dot"></i><small class="lp-key"></small>`;
    corner.addEventListener("click", e => { e.stopPropagation(); A.unlockAudio(); onClick(); });
    pb.parentNode.insertBefore(corner, pb);
    cornerKey = corner.querySelector(".lp-key");
}
let lastDot = null, lastKey = null;
/** Unread dot + the "Tab / TOUCHPAD" hint under the button (only touched when they change). */
export function refreshCorner(unread = null, showKey = null) {
    if (!corner) return;
    if (unread != null) {
        const v = unread > 0 ? String(Math.min(99, unread)) : "";
        if (v !== lastDot) { lastDot = v; const d = corner.querySelector(".lp-dot"); d.textContent = v; d.classList.toggle("on", !!v); }
    }
    if (showKey != null) {
        const k = showKey ? glyph("phone") : "";
        if (k !== lastKey) { lastKey = k; cornerKey.innerHTML = k; cornerKey.classList.toggle("on", !!k); }
    }
}
