// Title (home screen + grouped sub-menus), pause overlay, controls + settings screens.
//
// Features add buttons with addMenuItem("title" | "pause", {...}) and extra
// lines on the title card with addMenuItem("titleInfo", { id, label: () => html }).
//
// ── Menu groups ──────────────────────────────────────────────────────────
// ONE GAME, NOT A MENU OF MODES (roadmap 10): the HOME screen shows a compact top bar (coins,
// streak…), the logo, ONE big ▶ PLAY (the open world — she starts at home on foot; never locked)
// and small play tiles under it (today one: 🌙 Story Mode, the owner's exception, a page of its own: features/fivemin/door.js), then one tile per other group, each
// opening a sub-menu. The Story Trip, the Parking Challenge and the Erev Shabbos Rush are NOT
// title modes any more — they start from inside the world (features/onegame).
//     group: "play"   → the hero (the first by order: ▶ PLAY) + up to PLAY_TILES small tiles
//                       (TILE_FIRST ids first, then by order); any extra play item is listed
//                       under ⚙️ More instead (there is no "More to play" overflow)
//            "garage" → 🚗 Garage   (shop, car, toggles, photo mode…)
//            "book"   → 📒 Scrapbook (scrapbook, quests, story map…)
//            "more"   → ⚙️ More      (controls, settings, the 2D game…)
// No `group` → picked from `order` (see menuGroup() in ctx.js): < 70 play,
// 70–79 garage, ≥ 80 more. Unknown groups land in "more". `sub` adds a small
// subtitle line; `short` names the item in its group tile's summary.
// Sub-menus are tabbed (L1/R1 · Q/R · tap the tabs), ○/B / Esc goes back,
// and focus is remembered per view. The layout picks the button styles, so an
// item's `cls` is ignored on the title and pause menus.
//
// The PAUSE menu: group "main" (full width: Resume, skip, retry…), "tools"
// (a compact 2-column grid: camera, photo, scrapbook, settings…) and "exit"
// (quiet buttons at the bottom: restart, title). Default from `order` again.
//
// Tests (and anything else) can reach a tucked-away item with
// openMenuItem("title", id) / revealMenuItem(menu, re) — both on window.__lulu3d.
import { ctx, registerState, setState, addMenuItem, menuItems, emit, on, css } from "./ctx.js";
import { save3d, saveSoon, shared, wallet } from "./save.js";
import { cam } from "./camera.js";
import { canSkip, skipNow } from "./skip.js";
import { startRun, autopilot } from "./driving.js";
import { SKINS } from "../car.js";
import { input, glyph, glyphSet } from "../input.js";
import * as A from "../audio.js";
import { ui } from "./uisfx.js";
import * as H from "../hud.js";
import "./menulook.js";
import { icon } from "./icons.js";            // (the drawers as picture cards — ci/phoneui)

// no new pop-ups (toasts / banners) while a dialogue line is open (menu screens: hud.js knows)
H.setPopupGate(() => ctx.dialogOpen);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ── controller status ────────────────────────────────────────────────────
/** A small chip when a pad is connected, else the "got a controller?" footer line. */
export function controllerLine() {
    if (input.padConnected) {
        const kind = input.padKind === "ps" ? "PlayStation" : input.padKind === "nintendo" ? "Switch" : "Xbox";
        return `<span class="pad-status on" title="${esc(input.padName)} — ${kind} layout">🎮 ${kind === "Xbox" ? "Controller" : kind} ✓</span>`;
    }
    // (a phone / tablet player never needs the controller sentence on the title — lookpass6: words she doesn't need)
    let coarse = false;
    try { coarse = input.device === "touch" || (matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches); } catch (e) { coarse = input.device === "touch"; }
    if (coarse) return "";
    return `<div class="pad-status">🎮 Got a controller? Pair or plug it in, then press any button.</div>`;
}

// ── title: groups, views, focus memory ───────────────────────────────────
export const TITLE_GROUPS = {
    garage: { icon: "🚗", name: "Garage" },
    book: { icon: "📒", name: "Scrapbook" },
    more: { icon: "⚙️", name: "More" },
};
const GROUP_ORDER = ["garage", "book", "more"];
/** The small play tiles under ▶ PLAY. Friends first (ci/everyone owns that item — "friends", or the older "party"),
 *  then Dina; anything else in "play" goes to ⚙️ More. */
export const PLAY_TILES = 2;
export const TILE_FIRST = ["friends", "party", "dina"];
const T = { view: "home", focus: {}, seq: 0, overflow: [] };

/** The home screen's play items: { hero, tiles, extra } (extra = play items that don't fit → ⚙️ More). */
function playSplit(items) {
    const play = items.filter(i => i.group === "play");
    const hero = play[0] || null;
    const rest = play.slice(1).map((i, k) => ({ i, k, p: TILE_FIRST.indexOf(i.id) }))
        .sort((a, b) => (a.p < 0 ? 99 : a.p) - (b.p < 0 ? 99 : b.p) || a.k - b.k).map(x => x.i);
    return { hero, tiles: rest.slice(0, PLAY_TILES), extra: rest.slice(PLAY_TILES).map(i => i.id) };
}
const groupOf = i => i.group === "play" ? (T.overflow.includes(i.id) ? "more" : "play") : TITLE_GROUPS[i.group] ? i.group : "more";
const scratch = document.createElement("div");
/** Plain text of a label (no glyphs / chips / dots). */
function plain(html) {
    scratch.innerHTML = html;
    scratch.querySelectorAll(".glyph, .meta-chip, .meta-dot, .jnew, .coin, .tg-dot").forEach(e => e.remove());
    return scratch.textContent.replace(/\s+/g, " ").trim();
}
function shortName(i) {
    if (i.short) return i.short;
    return plain(i.label).replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s*\(.*?\)\s*/g, " ").split(":")[0].trim();
}
const ICON = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\uFE0F|\u20E3|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;
/** "🛣️ Cruise (endless)" → ["🛣️", "Cruise (endless)"] (no leading emoji → ["", label]). */
function splitIcon(label) {
    const m = ICON.exec(label);
    return m ? [m[1], label.slice(m[0].length)] : ["", label];
}
const attention = html => /meta-dot|jnew|tg-dot/.test(html);

function itemSub(i, info) {
    const extra = info.filter(x => x.for === i.id).map(x => x.label).filter(Boolean).join("");
    const s = (i.sub || "") + extra;
    return s ? `<span class="t-s">${s}</span>` : "";
}
function tileHtml(i, info, cls) {
    const [ic, text] = splitIcon(i.label);
    return `<button class="btn tile ${cls}" id="${esc(i.id)}" data-ti="${esc(i.id)}">${ic ? `<span class="t-ic">${ic}</span>` : ""}<span class="t-tx"><span class="t-l">${text}</span>${itemSub(i, info)}</span></button>`;
}
function groupTileHtml(g, items) {
    const G = TITLE_GROUPS[g], list = items.filter(i => groupOf(i) === g);
    const names = list.map(shortName).filter(Boolean);
    const sub = names.slice(0, 2).join(" · ");
    const dot = list.some(i => attention(i.label)) ? '<span class="tg-dot"></span>' : "";
    return `<button class="btn tile grp" id="tg_${g}" data-tg="${g}" data-group-tile="${g}"><span class="t-ic">${G.icon}</span><span class="t-tx"><span class="t-l">${G.name}${dot}</span><span class="t-s">${esc(sub)}</span></span></button>`;
}

function homeHtml(items, info) {
    const { hero, tiles } = playSplit(items);
    const groups = GROUP_ORDER.filter(g => items.some(i => groupOf(i) === g));
    const bar = info.filter(x => x.bar).map(x => x.label).filter(Boolean).join("");
    const notes = info.filter(x => !x.bar && !x.for && !x.group).map(x => x.label).filter(Boolean).join("");
    return `<div class="home" data-title-seq="${T.seq}">
        <div class="home-bar"><span class="hb coins" title="Coins (shared with the 2D game)"><span class="coin"></span><b>${wallet.coins.toLocaleString("en-US")}</b></span>${bar}<span class="hb-sp"></span>${input.padConnected ? controllerLine() : ""}</div>
        <div class="logo"><span class="l1">LULU'S</span><span class="l2">ROAD TRIP</span><span class="l3">2.0</span></div>
        ${hero ? `<div class="home-hero">${tileHtml(hero, info, "hero")}</div>` : ""}
        ${tiles.length ? `<div class="home-tiles" data-n="${tiles.length}">${tiles.map(i => tileHtml(i, info, "")).join("")}</div>` : ""}
        ${groups.length ? `<div class="home-groups" data-n="${groups.length}">${groups.map(g => groupTileHtml(g, items)).join("")}</div>` : ""}
        ${notes ? `<div class="home-notes">${notes}</div>` : ""}
        ${input.padConnected ? "" : `<div class="home-foot">${controllerLine()}</div>`}
    </div>`;
}

function subTabs(items) {
    return GROUP_ORDER.filter(g => items.some(i => groupOf(i) === g));
}
function groupHtml(g, items, info) {
    const G = TITLE_GROUPS[g];
    const list = items.filter(i => groupOf(i) === g);
    const tabs = subTabs(items);
    const head = info.filter(x => x.group === g).map(x => x.label).filter(Boolean).join("");
    const rows = list.map(i => {
        const [ic, text] = splitIcon(i.label);
        // (i.pic(): a picture instead of the label's emoji — the 🚗 Car card shows HER car in its paint; ci/phoneui)
        let pic = ""; try { pic = i.pic ? i.pic() || "" : ""; } catch (e) { pic = ""; }
        return `<button class="btn row" id="${esc(i.id)}" data-ti="${esc(i.id)}">${pic ? `<span class="t-ic t-pic">${pic}</span><span class="ic-vh">${ic}</span>` : ic ? `<span class="t-ic">${ic}</span>` : ""}<span class="t-tx"><span class="t-l">${text}</span>${itemSub(i, info)}</span><span class="r-ch">›</span></button>`;
    }).join("");
    return `<div class="tsub" data-title-seq="${T.seq}">
        <div class="tsub-head">${tabs.length > 1 ? `<span class="tsub-g">${glyph("tabPrev")}</span>` : ""}<div class="tsub-tabs">${tabs.map(t =>
            `<button class="tsub-tab nonav${t === g ? " on" : ""}" id="tt_${t}" data-tt="${t}" data-group-tile="${t}">${TITLE_GROUPS[t].icon} <span>${TITLE_GROUPS[t].name}</span></button>`).join("")}</div>${tabs.length > 1 ? `<span class="tsub-g">${glyph("tabNext")}</span>` : ""}</div>
        ${head ? `<div class="tsub-info">${head}</div>` : ""}
        <div class="tsub-list">${rows}</div>
        <div class="tsub-foot"><button class="btn ghost" id="tBack">${icon("back")}Back ${glyph("back")}</button></div>
    </div>`;
}

/** Upright the chips at the top (coins, the streak, a holiday, the controller) wrap into two or three rows: the logo stands under the LAST one
 *  (style3d.css reads --bar-b; it stood at a fixed height and the chips lay on LULU'S). */
const barRO = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(l => { const b = l[l.length - 1].target; if (b.isConnected) document.documentElement.style.setProperty("--bar-b", Math.ceil(b.getBoundingClientRect().bottom) + "px"); });
/** Re-render the current title view (keeps the focus on the same element when it still exists). */
function renderTitle(focusId) {
    const items = menuItems("title"), info = menuItems("titleInfo");
    T.overflow = playSplit(items).extra;
    if (T.view !== "home" && !subTabs(items).includes(T.view)) T.view = "home";
    T.seq++;
    const html = T.view === "home" ? homeHtml(items, info) : groupHtml(T.view, items, info);
    const home = T.view === "home";
    const card = H.showScreen(html, [], {
        focus: focusId || 0,
        onBack: home ? null : () => openView("home", "tg_" + T.view),
        onTab: home ? null : d => { const tabs = subTabs(items); const k = tabs.indexOf(T.view); openView(tabs[(k + d + tabs.length) % tabs.length]); },
        cls: home ? "title-card home-card" : "title-card tsub-card",
    });
    if (barRO) { barRO.disconnect(); const b = card.querySelector(".home-bar"); if (b) barRO.observe(b); }
    const seq = T.seq;
    const byId = new Map(items.map(i => [i.id, i]));
    card.querySelectorAll("[data-ti]").forEach(b => b.addEventListener("click", () => {
        const it = byId.get(b.dataset.ti);
        if (!it) return;
        A.sfxSelect();
        T.focus[T.view] = it.id;
        try { it.action(b); } catch (e) { console.error(`[title] ${it.id}`, e); }
        // the action changed something in place (a toggle, the car) → refresh the labels
        if (ctx.state === "title" && card.querySelector(`[data-title-seq="${seq}"]`)) renderTitle(it.id);
    }));
    card.querySelectorAll("[data-tg]").forEach(b => b.addEventListener("click", () => { A.sfxSelect(); openView(b.dataset.tg); }));
    card.querySelectorAll("[data-tt]").forEach(b => b.addEventListener("click", () => { if (b.dataset.tt !== T.view) { A.sfxMove(); openView(b.dataset.tt); } }));
    const back = card.querySelector("#tBack");
    if (back) back.addEventListener("click", () => { A.sfxMove(); openView("home", "tg_" + T.view); });
    return card;
}
function rememberFocus() {
    const f = H.screenCard().querySelector(".focus");
    if (f && f.id) T.focus[T.view] = f.id;
}
/** Switch the title to "home" or a group's sub-menu. */
export function openView(view, focusId) {
    if (ctx.state !== "title") return false;
    rememberFocus();
    T.view = view;
    renderTitle(focusId || T.focus[view]);
    return true;
}
export function titleView() { return T.view; }

/** (Re)draw the title. refresh = keep the current view + focus (e.g. coming back from a screen). */
export function showTitle(refresh = false) {
    if (!refresh) T.view = "home";
    const cur = refresh && H.screenOpen() ? H.screenCard().querySelector(".focus") : null;
    renderTitle(cur && cur.id && cur.closest("[data-title-seq]") ? cur.id : T.focus[T.view]);
}

/** Run a menu item's action wherever it lives (opens its sub-menu first on the title). */
export function openMenuItem(menu, id) {
    if (menu === "title" && ctx.state === "title") {
        const items = menuItems("title"), it = items.find(i => i.id === id);
        if (!it) return false;
        T.overflow = playSplit(items).extra;
        const g = groupOf(it);
        if (g !== "play") openView(g, id);
        else if (T.view !== "home") openView("home", id);
        const b = document.getElementById(id);
        if (b) { b.click(); return true; }
        return false;
    }
    if (menu === "pause" && ctx.paused) {
        const b = H.screenCard().querySelector(`#${CSS.escape(id)}`);
        if (b) { b.click(); return true; }
    }
    return false;
}
/** Bring a title item whose label matches `re` on screen (its sub-menu); returns its id or null. */
export function revealMenuItem(menu, re) {
    if (menu !== "title" || ctx.state !== "title") return null;
    const items = menuItems("title"), it = items.find(i => re.test(plain(i.label)) || re.test(i.label));
    if (!it) return null;
    T.overflow = playSplit(items).extra;
    const g = groupOf(it);
    if (g === "play") { if (T.view !== "home") openView("home", it.id); }
    else if (T.view !== g) openView(g, it.id);
    return it.id;
}
/** Every visible title item (all groups) — labels as plain text, in order. */
export function titleLabels() { const items = menuItems("title"); T.overflow = playSplit(items).extra; return items.map(i => ({ id: i.id, group: groupOf(i), label: plain(i.label) })); }

registerState("title", {
    hud: false, touch: false, world: true, driving: false,
    enter() {
        document.body.classList.add("title-mode");
        A.setMusic(null);
        A.sfxHorn(false);
        A.updateEngine(0, 0, 0, 0, false, false);
        ctx.traffic.clear();
        ctx.car.showDriver(true);
        ctx.car.obj.visible = true;
        ctx.G.boosting = ctx.car.boosting = false;
        if (input.padConnected && (input.device === "keyboard" || input.guessed)) input.device = "gamepad";
        showTitle();
        emit("title", {});
    },
    exit() { rememberFocus(); document.body.classList.remove("title-mode"); H.hideScreen(); },
    update(dt, P) {
        H.menuInput(P);
        autopilot(dt);
    },
});

// core title items (features add Shop, Scrapbook, 👯 Friends, 👧 Dina…)
// ▶ PLAY — the open world (a "cruise" run under the hood): she starts at home on foot, Ima at the door. Never locked.
// (ctx.playGate — features/onegame/playgate.js — waits on the title, with a progress line, until the home start is ready)
// Features add to its subtitle with addMenuItem("titleInfo", { for: "play", label }) (or a `playSub` hook: (parts) => void).
const playSubs = [];
/** A feature's live line under ▶ PLAY: fn() → html | "" (first non-empty wins, by priority — higher first). */
export function addPlaySub(fn, priority = 0) { playSubs.push({ fn, priority }); playSubs.sort((a, b) => b.priority - a.priority); }
function playSub() {
    for (const p of playSubs) { try { const s = p.fn(); if (s) return s; } catch (e) { console.error("[title] play sub", e); } }
    return "Start at home and go anywhere.";
}
function enterWorld() {
    const go = () => startRun({ mode: "cruise" });
    if (ctx.playGate) ctx.playGate(go); else go();
}
ctx.resumeUpdatedPlay = enterWorld;
addMenuItem("title", { id: "play", order: 5, group: "play", label: () => `▶ PLAY ${glyph("confirm")}`, sub: playSub, action: () => { ui("start"); return ctx.native?.ota?.active ? ctx.native.ota.play(enterWorld) : enterWorld(); } });
addMenuItem("title", { id: "skin", order: 32, group: "garage", short: "Car", label: () => `🚗 Car: ${SKINS[ctx.car.skinKey].name}`,
    pic: () => { const k = SKINS[ctx.car.skinKey]; return `<span class="t-car" style="--p:${k.light}">${icon("car", { size: 40, a: k.body, b: "#cfeaff" })}</span>`; },
    sub: () => { const n = ownedSkins().length, m = ownedSkins(true).length;
        return n > 1 ? (m > 1 ? `You have ${n} cars. Switch to the next one.` : `You have ${n} cars — the others aren't at home (📱 🗺️ Map)`) : "Buy more at Uncle Refael's in town"; }, action: cycleSkin });
addMenuItem("title", { id: "controls", order: 86, group: "more", label: "🎮 Controls", action: () => showControls(() => showTitle(true)) });
addMenuItem("title", { id: "settings", order: 80, group: "more", label: "⚙️ Settings", sub: "Sound, graphics and the screen", action: () => showSettings(() => showTitle(true)) });
addMenuItem("title", { id: "back2d", order: 99, group: "more", short: "Classic 2D", label: "🕹️ Classic 2D", sub: "The original game, with the same coins and cars", action: () => { location.href = "../classic.html"; } });

/** The cars she owns; here = only the ones she can switch to from the title — features/cars: the one she has + the ones AT
 *  HOME (an impounded car used to come out free this way, and one parked across the map jumped home). */
function ownedSkins(here = false) {
    let owned = (shared.get().ownedSkins || ["pink"]).filter(k => SKINS[k]);
    if (here && ctx.cars && ctx.cars.atHome && ctx.enabled("cars")) owned = owned.filter(k => k === ctx.car.skinKey || ctx.cars.atHome(k));
    return owned.length ? owned : ["pink"];
}
/** Cycle through the skins you OWN (shared with the 2D shop) — and have at hand (features/cars). */
function cycleSkin() {
    const list = ownedSkins(true);
    const next = list[(list.indexOf(ctx.car.skinKey) + 1) % list.length];
    ctx.car.setSkin(next);
    shared.update(s => { s.selectedSkin = next; });
    emit("skin", { key: next });
}

// ── controls ─────────────────────────────────────────────────────────────
const ROWS = [
    ["steer", "Steer"], ["gas", "Gas"], ["brake", "Brake · reverse"], ["handbrake", "Handbrake drift"],
    ["boost", "Nitro"], ["honk", "Horn"], ["camera", "Camera"], ["fire", "Fire missile"],
    ["item", "Pepper spray"], ["interact", "Interact (on foot)"], ["jump", "Jump (on foot · hold = higher)"], ["freeLook", "Look around (it stays put)"],
    ["recentre", "On foot: camera behind her"], ["lookBack", "Look behind"], ["map", "Map / scrapbook"], ["radio", "Car radio (next station)"], ["minimap", "Mini-map on / off"], ["pause", "Pause"],
];
/** Features add / relabel a row of the button guide: setControlRow("bail", "Bail out", "interact") (glyphs: input.js glyphSet). */
export function setControlRow(action, label, after = null) {
    const i = ROWS.findIndex(r => r[0] === action);
    if (i >= 0) { ROWS[i][1] = label; return; }
    const j = after ? ROWS.findIndex(r => r[0] === after) : -1;
    ROWS.splice(j >= 0 ? j + 1 : ROWS.length, 0, [action, label]);
}
// lookpass4 (2026-12-16): the button guide was a 3-column wall of text (labels wrapping to four lines on a phone). Now ONE
// device at a time — tabs Touch · Controller · Keyboard, opening on the one she's holding — rows grouped Driving / On foot
// / Anywhere, each a drawn button + a short name (a feature's long note stays as hidden text); a touch phone gets a
// PICTURE of its two layouts instead of rows. Same rows, same bindings: nothing about play changes.
const GROUPS = [
    ["drive", "Driving", ["steer", "gas", "brake", "handbrake", "boost", "honk", "camera", "lookBack", "fire", "item", "radio", "bail", "rideAct"]],
    ["foot", "On foot", ["interact", "footMove", "jump", "freeLook", "recentre"]],
    ["any", "Anywhere", null],
];
const vhEsc = t => esc(t);
/** A row's name on screen: short; the rest of a long label stays as hidden text (searchable, read aloud). */
function shortLabel(t, group) {
    let s = String(t).replace(/^[^\p{L}\p{N}]+/u, "");
    if (group === "foot") s = s.replace(/^On foot:\s*/i, "");
    let vis = s.replace(/\s*\(.*?\)\s*/g, " ").trim();
    if (vis.length > 22 && vis.includes(" · ")) vis = vis.slice(0, vis.indexOf(" · "));
    if (vis.length > 24 && vis.includes(" / ")) vis = vis.slice(0, vis.indexOf(" / "));
    vis = vis.charAt(0).toUpperCase() + vis.slice(1);
    return vis === s ? esc(vis) : `${esc(vis)}<span class="ic-vh"> — ${vhEsc(t)}</span>`;
}
function groupedRows() {
    const used = new Set(), out = [];
    for (const [id, name, list] of GROUPS) {
        const rows = list ? ROWS.filter(r => list.includes(r[0])) : ROWS.filter(r => !used.has(r[0]));
        rows.forEach(r => used.add(r[0]));
        if (rows.length) out.push({ id, name, rows });
    }
    return out;
}
/** The guide for one device: "pad" (the connected pad's family, else PlayStation) or "keyboard". */
export function controlsHtml(dev = "pad") {
    const kind = dev === "keyboard" ? "keyboard" : input.padConnected ? input.padKind : "ps";
    const G = glyphSet(kind);
    // (a row this device has no button for isn't a row: "— Map / scrapbook" told an Xbox pad and a keyboard nothing. "Look behind" is the wheel's: on foot the same button puts the camera behind her)
    const rows = groupedRows().map(gr => ({ ...gr, rows: gr.rows.filter(([a]) => G[a]) })).filter(gr => gr.rows.length);
    return `<div class="ctl4" data-dev="${dev}">${rows.map(gr => `<section class="ctl-g ctl-${gr.id}"><h3>${icon(gr.id === "drive" ? "steer" : gr.id === "foot" ? "foot" : "pad")}${gr.name}</h3>
        <div class="ctl-rows">${gr.rows.map(([a, t]) => `<div class="ctl-r"><span class="glyph${dev === "keyboard" ? " k" : ""}">${G[a]}</span><span class="ctl-t">${shortLabel(t, gr.id)}</span></div>`).join("")}</div></section>`).join("")}</div>`;
}
/** The touch screen's two layouts, drawn from where the real buttons sit (measured from the game, as fractions of the
 *  screen — keep in step with style3d.css's touch layout: polish6 put NITRO / HONK / CAM in a column beside the brake on a
 *  phone on its side). The phone is drawn the way she's holding it: upright or on its side. */
export const TOUCH_AT = {
    up: {
        drive: [["stick", 0.062, 0.794, 0.385, 0.178, "STEER"], ["pill", 0.062, 0.678, 0.159, 0.062, "NITRO"], ["pill", 0.8, 0.668, 0.159, 0.062, "HONK"], ["pill", 0.8, 0.742, 0.159, 0.062, "CAM"],
            ["pedal", 0.462, 0.839, 0.236, 0.142, "REVERSE", "#FB8C00"], ["pedal", 0.723, 0.815, 0.236, 0.166, "GAS", "#43A047"]],
        foot: [["stick", 0.062, 0.794, 0.385, 0.178, "WALK"], ["round", 0.708, 0.661, 0.246, 0.114, "HAND", "#43A047"], ["pill", 0.795, 0.787, 0.159, 0.062, "EMOTE"],
            ["round", 0.523, 0.893, 0.164, 0.076, "ROLL", "#00897B"], ["round", 0.718, 0.865, 0.236, 0.109, "JUMP", "#E91E63"]],
    },
    side: {
        drive: [["stick", 0.028, 0.61, 0.152, 0.328, "STEER"], ["pill", 0.717, 0.579, 0.052, 0.113, "NITRO"], ["pill", 0.717, 0.713, 0.052, 0.113, "HONK"], ["pill", 0.717, 0.846, 0.052, 0.113, "CAM"],
            ["pedal", 0.779, 0.713, 0.096, 0.246, "REVERSE", "#FB8C00"], ["pedal", 0.885, 0.677, 0.096, 0.282, "GAS", "#43A047"]],
        foot: [["stick", 0.028, 0.61, 0.152, 0.328, "WALK"], ["round", 0.588, 0.697, 0.114, 0.246, "HAND", "#43A047"], ["pill", 0.713, 0.831, 0.052, 0.113, "EMOTE", null, "up"],
            ["round", 0.78, 0.769, 0.076, 0.164, "ROLL", "#00897B"], ["round", 0.87, 0.708, 0.109, 0.236, "JUMP", "#E91E63"]],
    },
};
function touchHtml() {
    const side = innerWidth > innerHeight, at = TOUCH_AT[side ? "side" : "up"];
    const W = side ? 320 : 160, H = side ? 160 : 320, R = 16;
    const lab = (x, y, t, size, c = "#fff") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${size.toFixed(1)}" font-weight="800" fill="${c}" letter-spacing=".02em">${t}</text>`;
    const item = ([k, fx, fy, fw, fh, t, col, where]) => {
        const x = fx * W, y = fy * H, w = fw * W, h = fh * H, cx = x + w / 2, cy = y + h / 2, fs = Math.max(5.5, Math.min(9, w / (t.length * 0.68), h * 0.42));
        if (k === "stick") { const r = Math.min(w, h) / 2; return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="#FF8FBF" stroke="#2b1b2e" stroke-width="1.6"/>${lab(cx, y + h + 6, t, 6.5, "#2b1b2e")}`; }
        if (k === "round") { const r = Math.min(w, h) / 2; return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#2b1b2e" stroke-width="1.6"/>${lab(cx, cy, t, Math.min(fs, r * 0.62))}`; }
        if (k === "pedal") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.22}" fill="${col}" stroke="#2b1b2e" stroke-width="1.6"/>${lab(cx, cy, t, fs)}`;
        // (a small button — sideways NITRO / HONK / CAM / EMOTE are ~5 % of the screen: its word goes beside it, readable)
        if (w < 22) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.45}" fill="#5d4a60" stroke="#2b1b2e" stroke-width="1.4"/>`
            + `<text x="${(where === "up" ? cx : x - 3).toFixed(1)}" y="${(where === "up" ? y - 5 : cy).toFixed(1)}" text-anchor="${where === "up" ? "middle" : "end"}" dominant-baseline="central" font-size="8" font-weight="800" fill="#2b1b2e" stroke="#fff" stroke-width="2.6" paint-order="stroke" letter-spacing=".02em">${t}</text>`;
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.45}" fill="#5d4a60" stroke="#2b1b2e" stroke-width="1.4"/>${lab(cx, cy, t, fs)}`;
    };
    const top = `<g fill="#fff" stroke="#2b1b2e" stroke-width="1.2"><rect x="${W * 0.05}" y="${H * 0.03}" width="${W * 0.2}" height="${H * 0.05 * (side ? 1.4 : 1)}" rx="5"/><rect x="${W - W * 0.11}" y="${H * 0.03}" width="${W * 0.07}" height="${H * 0.06 * (side ? 1.4 : 1)}" rx="4"/></g>`;
    const phone = (title, list, subject) => `<figure class="ctl-ph ${side ? "side" : "up"}"><svg viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="${title}">
        <rect x="0" y="0" width="${W}" height="${H}" rx="${R}" fill="#7FC8F8" stroke="#2b1b2e" stroke-width="3"/>
        <path d="M0 ${H * 0.55} L${W} ${H * 0.55} L${W} ${H - R} Q${W} ${H} ${W - R} ${H} L${R} ${H} Q0 ${H} 0 ${H - R} Z" fill="#8BC34A" opacity=".55"/>
        ${top}${subject(W / 2, H * (side ? 0.5 : 0.52))}${list.map(item).join("")}</svg><figcaption>${title}</figcaption></figure>`;
    const s = side ? 1 : 0.8;
    const car = (x, y) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 8 q22 -26 44 0 l4 10 h-52 z" fill="#E91E63" stroke="#2b1b2e" stroke-width="2"/><circle cx="-14" cy="19" r="5" fill="#2b1b2e"/><circle cx="14" cy="19" r="5" fill="#2b1b2e"/></g>`;
    const girl = (x, y) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-10" r="7" fill="#8D5524" stroke="#2b1b2e" stroke-width="2"/><path d="M-8 -2 h16 l4 22 h-24 z" fill="#283593" stroke="#2b1b2e" stroke-width="2"/><path d="M-8 -2 h16 v9 h-16 z" fill="#4FC3F7" stroke="#2b1b2e" stroke-width="2"/></g>`;
    return `<div class="ctl-touch ${side ? "side" : "up"}">${phone("Driving", at.drive, car)}${phone("On foot", at.foot, girl)}</div>
        <ul class="ctl-tips"><li>${icon("hand")}<span>Drag on the picture to look around</span></li><li>${icon("phone")}<span>Your phone is top right</span></li></ul>`;
}
let ctlBack = null;
addEventListener("resize", () => { if (ctlBack && ctlTab === "touch" && H.screenOpen() && H.screenCard().classList.contains("controls-card")) showControls(ctlBack); });
let ctlTab = null;
const CTL_TABS = [["touch", "Touch", "hand"], ["pad", "Controller", "pad"], ["keyboard", "Keyboard", "text"]];
export function showControls(back) {
    ctlBack = back;
    if (!ctlTab) ctlTab = input.device === "touch" ? "touch" : input.device === "gamepad" || input.padConnected ? "pad" : "keyboard";
    const tabs = `<div class="ctl-tabs" role="tablist">${CTL_TABS.map(([id, name, ic]) => `<button class="ctl-tab nav${id === ctlTab ? " on" : ""}" id="ctlTab_${id}" data-ct="${id}" role="tab">${icon(ic)}<span>${name}</span></button>`).join("")}</div>`;
    const body = ctlTab === "touch" ? touchHtml() : controlsHtml(ctlTab);
    const menus = ctlTab === "pad" ? `<p class="ctl-menus">Menus: ${glyph("confirm", "gamepad")} pick · ${glyph("back", "gamepad")} back · ${glyph("tabPrev", "gamepad")} ${glyph("tabNext", "gamepad")} tabs</p>` : "";
    const go = d => { const k = CTL_TABS.findIndex(t => t[0] === ctlTab); ctlTab = CTL_TABS[(k + d + CTL_TABS.length) % CTL_TABS.length][0]; A.sfxMove(); showControls(back); };
    const card = H.showScreen(`<h2>${icon("pad")} Controls</h2>${tabs}<div class="ctl-body">${body}</div>${menus}`,
        [{ label: `Got it ${glyph("confirm")}`, action: () => { ctlTab = null; back(); } }], { onBack: () => { ctlTab = null; back(); }, onPause: ctx.paused ? () => { ctlTab = null; resume(); } : null, onTab: go, wide: true, cls: "controls-card", focus: "ctlTab_" + ctlTab });
    card.querySelectorAll("[data-ct]").forEach(b => b.addEventListener("click", () => { if (b.dataset.ct !== ctlTab) { ctlTab = b.dataset.ct; A.sfxMove(); showControls(back); } }));
}
css("controls-lp4", `
#screenCard.controls-card { width: min(820px, 100%); }
#screenCard.controls-card h2 { display: flex; align-items: center; justify-content: center; gap: 8px; } #screenCard.controls-card h2 .ic { width: 1.05em; height: 1.05em; }
.ctl-tabs { display: flex; gap: 6px; justify-content: center; margin: 6px 0 10px; }
.ctl-tab { flex: 1 1 0; max-width: 200px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: none; border-radius: 14px;
  font: 700 15px var(--font); background: rgba(43, 27, 46, .07); color: var(--ink); cursor: pointer; transition: transform .1s; }
.ctl-tab .ic { width: 20px; height: 20px; } .ctl-tab.on { background: var(--ink); color: #fff; } .ctl-tab:active { transform: scale(.96); }
.ctl-tab.focus { box-shadow: var(--ring); }
.ctl-body { animation: ctlIn .2s cubic-bezier(.2, .8, .2, 1) both; text-align: left; }
@keyframes ctlIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.ctl4 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.ctl-g { background: #fff; border-radius: 18px; padding: 8px 10px 10px; box-shadow: 0 3px 0 rgba(43, 27, 46, .08), inset 0 0 0 1.5px rgba(43, 27, 46, .05); min-width: 0; }
.ctl-g h3 { margin: 0 0 6px; font-size: 13px; letter-spacing: .1em; text-transform: uppercase; color: #6d5a70; display: flex; align-items: center; gap: 6px; }
.ctl-g h3 .ic { width: 18px; height: 18px; }
.ctl-rows { display: grid; gap: 5px; }
.ctl-r { display: flex; align-items: center; gap: 8px; min-height: 28px; font-size: 14px; font-weight: 600; line-height: 1.15; }
.ctl-r .glyph { flex: none; min-width: 34px; height: 26px; font-size: 12.5px; }
.ctl-t { min-width: 0; overflow-wrap: anywhere; }
.ctl-touch { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .ctl-touch.up { max-width: 340px; margin: 0 auto; }
.ctl-ph { margin: 0; text-align: center; } .ctl-ph svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 3px 0 rgba(43, 27, 46, .12)); }
.ctl-ph figcaption { font-weight: 800; font-size: 14px; margin-top: 4px; }
.ctl-tips { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: center; font-size: 13px; font-weight: 600; color: #6d5a70; }
.ctl-tips li { display: inline-flex; align-items: center; gap: 6px; } .ctl-tips .ic { width: 18px; height: 18px; }
.ctl-menus { text-align: center; font-size: 13px; color: #6d5a70; margin: 10px 0 0; }
@media (max-width: 600px) { .ctl4 { grid-template-columns: 1fr; } .ctl-tab span { font-size: 14px; } }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) { #screenCard.controls-card h2 { font-size: 22px; margin: 0; } .ctl-tabs { margin: 4px 0 6px; } .ctl-tab { min-height: 40px; }
  .ctl-r { font-size: 13px; min-height: 24px; } .ctl-r .glyph { height: 22px; min-width: 30px; } .ctl-g { padding: 6px 8px 8px; } .ctl-ph svg { max-height: 150px; } .ctl-tips { margin-top: 6px; } }
@media (prefers-reduced-motion: reduce) { .ctl-body { animation: none; } }
body.tv .ctl-r { font-size: 20px; min-height: 40px; } body.tv .ctl-r .glyph { height: 34px; min-width: 46px; font-size: 18px; } body.tv .ctl-g h3 { font-size: 17px; } body.tv .ctl-tab { font: 700 22px var(--font); min-height: 60px; }
`);

// ── settings ─────────────────────────────────────────────────────────────
const QUALITY = ["auto", "high", "medium", "low"];
const TV = ["auto", "on", "off"];
const CHATTER = ["chatty", "normal", "quiet"];
const cap = s => s[0].toUpperCase() + s.slice(1);
/** A setting another feature added ("📍 Name <b>ON</b> <small>what it is</small>") laid out like ours: the name and what it is on the left, the value on the right. */
export function settingRow(label) {
    const h = String(label), v = /<b[\s>][\s\S]*?<\/b>/.exec(h);
    if (/^\s*<span>/.test(h)) return h;
    return v ? `<span>${(h.slice(0, v.index) + h.slice(v.index + v[0].length)).trim()}</span>${v[0]}` : `<span>${h}</span>`;
}
export function showSettings(back, focusId = null) {
    const S = save3d.settings;
    // (ci/phoneui: an ON / OFF setting shows a switch — the word stays in the text for screen readers + tests)
    const row = (id, label, value) => `<button class="btn alt setting nav" id="set_${id}"><span>${label}</span><b${value === "ON" || value === "OFF" ? ` class="set-sw${value === "ON" ? " on" : ""}"` : ""}>${value}</b></button>`;
    const sect = t => `<div class="set-h">${t}</div>`;
    const html = `<h2>⚙️ Settings</h2><div class="settings">
        ${sect("🖼️ Screen")}
        ${row("quality", "🖼️ Graphics", S.quality === "auto" && ctx.gfx ? `AUTO · ${ctx.gfx.tier.toUpperCase()}` : S.quality.toUpperCase())}
        ${row("tv", "📺 TV / console mode", S.tv.toUpperCase())}
        ${row("hud", "🔠 HUD size", Math.round(S.hud * 100) + "%")}
        ${row("hudMode", "🧹 HUD style", S.hudMode === "clean" ? "CLEAN" : "FULL")}
        ${sect("🔊 Sound & comfort")}
        ${row("music", "🎵 Music", A.audio.musicOn ? "ON" : "OFF")}
        ${row("sound", "🔊 Sound", save3d.sound ? "ON" : "OFF")}
        ${row("chatter", "💬 Lulu's chatter", cap(S.chatter || "normal").toUpperCase())}
        ${row("calm", "🫶 Calm screen (no shake)", S.calm ? "ON" : "OFF")}
        ${sect("🎮 Controls")}
        ${row("vibration", "📳 Rumble &amp; haptics", S.vibration ? "ON" : "OFF")}
        ${row("steer", "🛞 Steering", Math.round(S.steerSens * 100) + "%")}
        ${row("invert", "🔃 Invert look", S.invertLook ? "ON" : "OFF")}
        ${row("lookSens", "🎥 Look speed", Math.round((S.lookSens || 1) * 100) + "%")}
        ${menuItems("settings").map(i => `<button class="btn alt setting nav" id="set_x_${i.id}">${settingRow(i.label)}</button>`).join("")}
        <button class="btn alt setting nav" id="set_controls"><span>🎮 Button guide</span><b>›</b></button>
    </div>`;
    const card = H.showScreen(html, [{ label: `Done ${glyph("back")}`, action: () => back() }], { onBack: () => back(), onPause: ctx.paused ? resume : null, focus: focusId || (H.screenOpen() && H.screenCard().querySelector(".settings") ? H.currentFocus() : 0), wide: true, cls: "settings-card" });
    const on = (id, fn) => { const b = card.querySelector("#set_" + id); if (b) b.addEventListener("click", () => { A.sfxSelect(); fn(); saveSoon(); if (ctx.applySettings) ctx.applySettings(); emit("settings", { id }); showSettings(back); }); };
    on("quality", () => { S.quality = QUALITY[(QUALITY.indexOf(S.quality) + 1) % QUALITY.length]; });
    on("tv", () => { S.tv = TV[(TV.indexOf(S.tv) + 1) % TV.length]; });
    on("vibration", () => { S.vibration = !S.vibration; });
    on("steer", () => { const v = [0.6, 0.8, 1, 1.2, 1.4]; S.steerSens = v[(v.indexOf(S.steerSens) + 1) % v.length] || 1; });
    on("invert", () => { S.invertLook = !S.invertLook; });
    on("lookSens", () => { const v = [0.6, 0.8, 1, 1.25, 1.6]; S.lookSens = v[(v.indexOf(S.lookSens || 1) + 1) % v.length] || 1; });
    on("calm", () => { S.calm = !S.calm; });
    on("music", () => { save3d.music = A.toggleMusic(); });
    on("sound", () => { save3d.sound = !save3d.sound; A.setMuted(!save3d.sound); });
    on("hud", () => { const v = [0.85, 1, 1.15, 1.3]; S.hud = v[(v.indexOf(S.hud) + 1) % v.length] || 1; });
    on("hudMode", () => { S.hudMode = S.hudMode === "clean" ? "full" : "clean"; });
    on("chatter", () => { S.chatter = CHATTER[(CHATTER.indexOf(S.chatter) + 1) % CHATTER.length] || "normal"; });
    const ctl = card.querySelector("#set_controls");
    if (ctl) ctl.addEventListener("click", () => { A.sfxSelect(); showControls(() => showSettings(back, "set_controls")); });
    for (const i of menuItems("settings")) {
        const b = card.querySelector("#set_x_" + i.id);
        // (an item may open its own card: action(b, backToSettings) returns "card" — features/accounts' 🪪 Your name)
        if (b) b.addEventListener("click", () => { const r = i.action(b, () => showSettings(back, "set_x_" + i.id)); saveSoon(); if (r !== "card") showSettings(back); });
    }
}
/** Body classes that follow the settings (called from ctx.applySettings). */
export function applyUiSettings() {
    const S = save3d.settings;
    document.body.classList.toggle("hud-clean", S.hudMode === "clean");
}

// ── pause overlay ────────────────────────────────────────────────────────
let pauseFocus = null, padLost = false;
let hers = false, acting = false;      // (paused by pause(), not by a phone / a camera with their own way back · one of its buttons is being pressed)
const pauseUp = () => H.screenOpen() && !!H.screenCard().querySelector(".pause-menu");
let under = null;      // (the state whose own card lies under the pause menu: hud.js › stashScreen)
export function pause() {
    const def = ctx.states[ctx.state];
    if (ctx.paused || !def || !(def.pausable || ctx.pauseHatch)) return;     // (pauseHatch: features/unstuck — a hung scene)
    ctx.paused = hers = true;
    pauseFocus = null;
    A.sfxHorn(false);
    A.updateEngine(0, 0, 0, 0, false, false);
    A.duckMusic(0.12);
    ui("open");
    under = null; if (H.screenOpen()) { H.stashScreen(); under = ctx.state; }
    showPauseMenu();
    emit("pause", { paused: true });
}
/** The pause is over, whatever is on the screen now (the scene changed under the pause menu / the phone). */
export function unpause() { if (!ctx.paused) return; ctx.paused = false; under = null; padLost = false; A.duckMusic(0.32); emit("pause", { paused: false }); }
on("state", ({ to }) => { if (to === "title") unpause(); });
export function resume() {
    if (!ctx.paused) return;
    if (!(under && under === ctx.state && H.unstashScreen())) H.hideScreen(true);
    under = null;
    ctx.paused = hers = false;
    padLost = false;
    ui("close");
    A.duckMusic(0.32);
    emit("pause", { paused: false });
}
// ❚❚ pressed while a scene was leaving on its own clock (the salon's, the hospital's fade: 0.4 s): the scene went on under the menu, put "its" card away — hers —
// and the game stood still for good, no menu, no way back. Her menu stays up over whatever comes; where there is no pausing, or once another card has
// taken its place and is closed, the game goes on.
H.gateHide(() => {
    if (!ctx.paused || !hers || acting) return false;
    if (pauseUp()) return true;
    queueMicrotask(() => { if (ctx.paused && hers && !H.screenOpen() && !(ctx.phone && ctx.phone.isOpen) && ctx.state !== "playPhoto") resume(); });
    return false;
});
on("state", ({ to }) => { const d = ctx.states[to]; if (ctx.paused && hers && !(d && d.pausable) && to !== "playPhoto") { if (pauseUp()) H.hideScreen(true); under = null; ctx.paused = hers = false; padLost = false; A.duckMusic(0.32); emit("pause", { paused: false }); } });
// a controller that drops mid-drive pauses the game (app.js) → say why on the card
on("pad", ({ connected }) => {
    padLost = !connected;
    if (ctx.paused && H.screenOpen() && H.screenCard().querySelector(".pause-menu")) showPauseMenu();
});
export function showPauseMenu() {
    const items = menuItems("pause");
    const by = g => items.filter(i => (["main", "tools", "exit"].includes(i.group) ? i.group : "main") === g);
    const btn = (i, cls) => `<button class="btn ${cls}" id="${esc(i.id)}" data-pi="${esc(i.id)}">${i.label}</button>`;
    const main = by("main"), tools = by("tools"), exit = by("exit");
    const html = `<div class="pause-menu"><h2>Paused</h2>
        ${padLost && !input.padConnected ? `<div class="pad-status">🎮 Controller disconnected — reconnect it and press any button.</div>` : ""}
        <div class="pm-main">${main.map((i, k) => btn(i, k === 0 ? "" : "alt")).join("")}</div>
        ${tools.length ? `<div class="pm-tools">${tools.map(i => btn(i, "alt sm")).join("")}</div>` : ""}
        ${exit.length ? `<div class="pm-exit">${exit.map(i => btn(i, "ghost sm")).join("")}</div>` : ""}</div>`;
    const card = H.showScreen(html, [], { onBack: resume, onPause: resume, focus: pauseFocus || 0, cls: "pause-card" });          // (☰ again = go on. It used to press whatever was highlighted, "Title screen" too)
    const byId = new Map(items.map(i => [i.id, i]));
    card.querySelectorAll("[data-pi]").forEach(b => b.addEventListener("click", () => {
        const it = byId.get(b.dataset.pi);
        if (!it) return;
        A.sfxSelect();
        pauseFocus = it.id;
        acting = true; try { it.action(b); } catch (e) { console.error(`[pause] ${it.id}`, e); } finally { acting = false; }
    }));
    return card;
}

addMenuItem("pause", { id: "resume", order: 0, group: "main", label: "▶ Resume", action: resume });
// (only where the chase / far / Lulu's-eyes cams apply: a driving state that doesn't run its own camera — not on foot, a set, a cutscene)
addMenuItem("pause", { id: "camera", order: 10, group: "tools", label: () => `🎥 Camera: ${cam.name}`, visible: () => { const d = ctx.states[ctx.state]; return !!(d && d.driving && !d.camera && !ctx.view && !(ctx.theirs && ctx.theirs())); }, action: b => { cam.cycle(); b.innerHTML = `🎥 Camera: ${cam.name}`; } });
addMenuItem("pause", { id: "skip", order: 5, group: "main", label: "⏭ Skip this scene", visible: () => canSkip(true), action: () => { resume(); skipNow(); } });
addMenuItem("pause", { id: "settings", order: 35, group: "tools", label: "⚙️ Settings", action: () => showSettings(showPauseMenu) });
// (not mid-cutscene: restarting during the arrest cinematic walked her out of the booking)
addMenuItem("pause", { id: "restart", order: 80, group: "exit", label: "↺ Restart", visible: () => { const d = ctx.states[ctx.state]; return !!(d && d.driving && !d.camera); },
    action: () => { resume(); startRun({ mode: ctx.G.mode, restart: true }); } });     // (restart: a fresh run starts at home on foot, like Play)
addMenuItem("pause", { id: "title", order: 90, group: "exit", label: "🏠 Title screen", action: () => { resume(); emit("quit", {}); setState("title"); } });     // (a drawn house, not a ⌂ text glyph — ci/artpass)
