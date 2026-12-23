// features/computer/screen.js — 💻 the wide screen itself: open, close, draw, focus, ○ back. It is a `showScreen` card like the phone, so a pad, the keys and a
// thumb work in it as in every menu, and it pauses the game the same way. What is IN it is the Apps folder (ctx.apps.desk): this file only gives it a box.
// Closed, nothing here runs: no timer, no hook, no picture.
import { ctx, emit } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { ui } from "../../core/uisfx.js";
import { resume, showPauseMenu } from "../../core/screens.js";
import { hourOf } from "../../core/daytime.js";
import { BRAND, BOX } from "./data.js";
import "./style.js";

export const CS = { open: false, arg: null, onClose: null, toastT: 0, w: 0, ro: null, openMs: 0 };
const TOP = `<svg class="lc-top" viewBox="0 0 24 24" aria-hidden="true"><g fill="${BRAND.gold}" stroke="#2b1b2e" stroke-width="1.6" stroke-linejoin="round"><rect x="10.6" y="1.6" width="2.8" height="5.4"/><path d="M5.6 6.6h12.8v9L12 22.4 5.6 15.6z"/></g></svg>`;
const HILLS = `<svg class="lc-hills" viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><path fill="#5B3A78" d="M0 18C18 6 34 8 52 17s32 9 48-2v27H0z"/><path fill="#3D2C5E" d="M0 27c20-9 38-6 58 2s30 6 42 0v13H0z"/><path fill="#2B2450" d="M43 42c4-6 9-9 12-14l1.6.6C55 33 56 38 60 42z"/></svg>`;
const win = () => document.getElementById("lcApp"), D = () => ctx.apps && ctx.apps.desk;
function clock() {
    let d; if (ctx.atmos && ctx.G && ctx.G.mode === "cruise" && typeof ctx.atmos.clock === "number") d = hourOf(ctx.atmos.clock); else { const n = new Date(); d = n.getHours() + n.getMinutes() / 60; }
    const h = Math.floor(d), m = Math.floor((d - h) * 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`;
}
/** Could a screen open now? (she stands or sits in a room, nobody is speaking, nothing else is open) */
export const canOpen = () => !CS.open && !ctx.paused && !ctx.dialogOpen && !ctx.skipping && !H.screenOpen() && ctx.state === "interior";

export function open(arg = null, onClose = null) {
    if (!D() || !canOpen()) return false; const t0 = performance.now();
    ctx.paused = true; A.sfxHorn(false); A.updateEngine(0, 0, 0, 0, false, false); A.duckMusic(0.12); emit("pause", { paused: true });
    CS.open = true; CS.arg = arg ? Object.assign({}, arg) : null; CS.onClose = onClose; document.body.classList.add("computer-open");
    const b = (id, label, g) => `<button class="lc-b nonav" data-lc="${id}">${label}${g ? glyph(g) : ""}</button>`;
    const card = H.showScreen(`<div class="lc-lid"><div class="lc-scr lphone"><div class="lc-bar">${TOP}<b id="lcTitle"></b><span class="lc-time">${clock()}</span>${b("back", "‹ Back", "back")}${b("close", "Close")}</div><div class="lc-body" id="lcApp"></div><div class="lc-toast" id="lcToast" role="status"></div>` +
        `<div class="lc-spin">${TOP}<span>${BRAND.maker.toUpperCase()}</span></div></div></div><div class="lc-deck">${b("back", "‹ Back")}<span>${BRAND.maker.toUpperCase()}</span>${b("close", "Close")}</div>`, [], { onBack: back, onPause: () => close("pause"), onTab: tab, cls: "lcomp" });
    card.addEventListener("click", CS.click = e => { const x = e.target.closest && e.target.closest("[data-lc]"); if (!x) return; if (x.dataset.lc === "back") { ui("back"); back(); } else close(); });
    D().sit({ body: win, on: () => CS.open && !!win(), both: () => { const e = win(); return !!e && (e.clientWidth >= BOX.wide || (e.clientWidth >= BOX.both && e.clientWidth > e.clientHeight)); }, restage });
    draw(false); ui("open");
    // (turned from upright to sideways: the page is laid out again, keeping what she typed)
    CS.w = win().clientWidth; if (typeof ResizeObserver !== "undefined") { CS.ro = new ResizeObserver(() => { const e = win(); if (!CS.open || !e || Math.abs(e.clientWidth - CS.w) < 40) return; CS.w = e.clientWidth; const was = typed(e); draw(true); for (const [k, v] of was) { const x = e.querySelector(k); if (x) x.value = v; } }); CS.ro.observe(win()); }
    CS.openMs = performance.now() - t0; emit("computer:open", {}); return true;
}
/** how: "close" (she gets up) | "pause" (Start: the pause menu) */
export function close(how = "close") {
    if (!CS.open) return false; flush(); CS.open = false; if (CS.ro) { CS.ro.disconnect(); CS.ro = null; }
    if (D()) D().up(); document.body.classList.remove("computer-open"); const card = H.screenCard(); if (card && CS.click) card.removeEventListener("click", CS.click);
    if (how === "gone") { CS.onClose = null; if (ctx.paused && card && card.classList.contains("lcomp")) resume(); emit("computer:close", { how }); return true; }          // (she was taken out of the room: nothing stays paused)
    ui("close"); if (how === "pause") showPauseMenu(); else resume();
    const f = CS.onClose; CS.onClose = null; if (f) try { f(how); } catch (e) { console.error("[computer] close", e); }
    emit("computer:close", { how }); return true;
}
/** What stands in every text box of the page (a half-typed word survives the phone being turned round). */
const typed = e => [...e.querySelectorAll("textarea[id], input[id], input[data-k]")].filter(x => !x.closest(".lc-view")).map(x => [x.id ? "#" + x.id : `input[data-k="${x.dataset.k}"]`, x.value]);
/** What she is typing goes into the app before the page goes away (the text boxes write on "change"). */
function flush() { const f = document.activeElement, e = win(); if (f && e && e.contains(f) && f.blur) f.blur(); }
export function back() { if (!CS.open) return; flush(); let done = false; try { done = D().back(api) === true; } catch (e) { console.error("[computer] back", e); } if (!done) close(); }
/** L1 / R1: the tabs of the app she is on. */
function tab(dir) { const T = [...(win() ? win().querySelectorAll(".pw-tab") : [])].filter(x => x.offsetParent), i = T.findIndex(x => x.classList.contains("on")); if (T.length > 1) T[(Math.max(0, i) + dir + T.length) % T.length].click(); }

const things = el => [...el.querySelectorAll("button, .nav")].filter(b => !b.disabled && !b.classList.contains("nonav") && b.offsetParent !== null && !b.closest("[inert]"));
/** Where a part of the page was scrolled to, so that a redraw of the same page doesn't jump. */
const SCROLL = [".lc-code", ".lc-view"];
function draw(keep) {
    const el = win(); if (!el) return; const was = keep ? things(el).indexOf(el.querySelector(".focus")) : 0, top = keep ? el.scrollTop : 0, tops = keep ? SCROLL.map(s => (el.querySelector(s) || {}).scrollTop || 0) : [];
    el.innerHTML = "";
    try { D().render(el, api, CS.arg); } catch (e) { console.error("[computer] render", e); el.innerHTML = `<p class="lp-empty">This page closed itself. Go back and try again.</p>`; }
    const desk = !!el.querySelector(".lc-home"); el.classList.toggle("lc-wall", desk); if (desk) el.insertAdjacentHTML("beforeend", HILLS); size(el);
    const t = document.getElementById("lcTitle"); if (t) t.textContent = D().title() || `${BRAND.maker} ${BRAND.model}`;
    H.refreshFocus(false); const list = things(el), f = list[Math.min(Math.max(0, was), list.length - 1)]; if (f) H.setFocus(f);
    if (keep) { el.scrollTop = top; SCROLL.forEach((s, i) => { const x = el.querySelector(s); if (x) x.scrollTop = tops[i]; }); } else { el.scrollTop = 0; SCROLL.forEach(s => { const x = el.querySelector(s); if (x) x.scrollTop = 0; }); }
    if (f && keep && input.device !== "touch") f.scrollIntoView({ block: "nearest" });
}
function size(el) { const h = el.clientHeight; el.classList.toggle("lc-short", h < BOX.short); el.classList.toggle("lc-tall", h >= BOX.tall); }
/** Only the app in the drawn phone is drawn again (it changed by itself): the ring stays where it was. */
function restage(fn) {
    const el = win(); if (!el) return fn(); const v = el.querySelector(".lc-view"), top = v ? v.scrollTop : 0, f = el.querySelector(".focus"), mine = f && v && v.contains(f), i = mine ? things(v).indexOf(f) : -1;
    fn(); if (v) v.scrollTop = top; H.refreshFocus(true); if (mine) { const l = things(v), n = l[Math.min(i, l.length - 1)]; if (n) H.setFocus(n); }
}
/** What a page gets (the phone's own contract). */
export const api = {
    close: () => close(), back: () => back(), refresh: o => draw(!(o && o.top)),
    focus: sel => { const e = win(), b = e && sel && e.querySelector(sel); if (b && b.offsetParent !== null && !b.disabled) { H.setFocus(b); return true; } return false; },
    toast: text => { const t = document.getElementById("lcToast"); if (!t || !text) return; t.textContent = String(text); t.classList.remove("on"); void t.offsetWidth; t.classList.add("on"); clearTimeout(CS.toastT); CS.toastT = setTimeout(() => t.classList.remove("on"), 2200); },
    open: () => false,
};
export { TOP };
