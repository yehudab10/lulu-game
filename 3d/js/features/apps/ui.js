// features/apps/ui.js — 📲 the SCREEN KIT: draws what an app's screen gave back (lang.js › Runtime.render() — plain data)
// with the phone's own pieces, so every app looks like it belongs on the handset and works with a finger, the keys and
// a pad. An app never touches the page: it can only choose from these fourteen things (lang.js › UI).
//
//   draw(el, view, h)   build the screen in `el` (the phone's app body)          h = { fire(id), bind(id, value),
//   patch(el, view)     same screen, same shape → change it IN PLACE (true)           set(id, value)  (no redraw),
//                       (a stopwatch redraws ten times a second: the button           later() (redraw soon), more() }
//                        under her finger must stay the same button)
//   tile(glyph, colour, id) · esc · sig(items)
import { css } from "../../core/ctx.js";
import { icon, hasIcon } from "../../core/icons.js";
import { TEXT_STYLES, BUTTON_STYLES, TILE_COLOURS } from "./data.js";

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** A safe colour: the app's own if it is a plain #hex, else one picked by `id` (always the same one). */
export const colourOf = (c, id) => (typeof c === "string" && HEX.test(c) ? c : TILE_COLOURS[hash(id || "") % TILE_COLOURS.length]);
export const glyphOf = g => (typeof g === "string" && hasIcon(g) ? g : "sparkle");
/** The folder's own icon: four little tiles (drawn in the house style of core/icons.js, in its svg shell). */
export const APPS_ICON = icon("dot").replace(/ic-dot/, "ic-apps").replace(/(<svg[^>]*>)[\s\S]*(<\/svg>)$/, `$1<rect x="3.2" y="3.2" width="7.6" height="7.6" rx="2.2" style="fill:#fff"/><rect x="13.2" y="3.2" width="7.6" height="7.6" rx="2.2" style="fill:#ffc62b"/><rect x="3.2" y="13.2" width="7.6" height="7.6" rx="2.2" style="fill:#2fd0c0"/><rect x="13.2" y="13.2" width="7.6" height="7.6" rx="2.2" style="fill:#fff"/>$2`);
/** An app's icon: a drawn glyph on a coloured tile. */
export const tile = (glyph, colour, id, cls = "") => `<span class="pa-tile ${cls}" style="--c:${colourOf(colour, id)}">${icon(glyphOf(glyph))}</span>`;
const words = (s, ok, pre) => String(s || "").split(/\s+/).filter(w => ok.includes(w)).map(w => pre + w).join(" ");
const fmt = n => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000));
const pctOf = it => (it.max > it.min ? Math.round(((it.value - it.min) / (it.max - it.min)) * 100) : 0);

css("apps", `
.pa { display: flex; flex-direction: column; gap: 8px; min-height: 100%; }
.pa-items { min-height: 0; flex: none; }
.pa-top { display: flex; align-items: center; gap: 10px; flex: none; padding: 0 2px; order: -2; }
.pa-msg { order: -1; flex: none; } .pa-msg:empty { display: none; }
.pa-top b { flex: 1; min-width: 0; font-size: 18px; line-height: 1.15; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pa-top small { display: block; font-size: 11.5px; font-weight: 600; opacity: .6; }
.pa-tile { flex: none; width: 40px; height: 40px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;
  background: linear-gradient(160deg, color-mix(in srgb, var(--c) 78%, #fff), var(--c)); box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .14), 0 1px 3px rgba(0, 0, 0, .18); }
.pa-tile .ic { width: 26px; height: 26px; }
.pa-tile.sm { width: 30px; height: 30px; border-radius: 9px; } .pa-tile.sm .ic { width: 20px; height: 20px; }
.pa-tile.lg { width: 58px; height: 58px; border-radius: 17px; } .pa-tile.lg .ic { width: 38px; height: 38px; }
.lphone .btn.pa-more { flex: none; width: 40px; min-width: 40px; height: 40px; min-height: 40px; padding: 0; border-radius: 50%; background: rgba(43, 27, 46, .08); box-shadow: none; }
.lphone .btn.pa-more .ic { width: 22px; height: 22px; }
.pa-t { margin: 0 4px; font-size: 14.5px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; white-space: pre-wrap; flex: none; }
.pa-t.s-dim { opacity: .62; font-size: 13px; } .pa-t.s-big { font-size: 22px; font-weight: 800; } .pa-t.s-huge { font-size: 40px; font-weight: 800; line-height: 1.05; font-variant-numeric: tabular-nums; }
.pa-t.s-good { color: #1E8E4E; } .pa-t.s-bad { color: #C62828; } .pa-t.s-warn { color: #B26A00; } .pa-t.s-center { text-align: center; } .pa-t.s-right { text-align: right; } .pa-t.s-bold { font-weight: 800; }
.lphone .btn.pa-btn { width: 100%; min-height: 48px; flex: none; border-radius: 15px; font-size: 15.5px; padding: 6px 12px; background: #fff; color: var(--ink); overflow-wrap: anywhere; box-shadow: 0 3px 0 rgba(43, 27, 46, .14); }
.lphone .btn.pa-btn.b-primary { background: var(--pc, #2FA6A0); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc, #2FA6A0) 62%, #000); }
.lphone .btn.pa-btn.b-danger { background: #E5484D; color: #fff; box-shadow: 0 3px 0 #A52A2E; }
.lphone .btn.pa-btn.b-quiet { background: rgba(43, 27, 46, .07); box-shadow: none; }
.lphone .btn.pa-btn.b-small { min-height: 38px; font-size: 13.5px; }
.lphone .btn.pa-btn.focus, .lphone .btn.pa-chip.focus, .lphone .btn.pa-sb.focus, .lphone .btn.pa-more.focus { transform: none; box-shadow: 0 0 0 3px var(--pc, #2FA6A0), 0 2px 8px rgba(0, 0, 0, .12); }
.lphone .btn.lp-row.pa-row { --a: var(--pc, #2FA6A0); }
.pa-rowd small, .pa .btn.lp-row[data-perm] small { -webkit-line-clamp: 4; }
.pa-rowd { display: flex; align-items: center; gap: 12px; min-height: 46px; padding: 6px 12px; border-radius: 15px; background: rgba(255, 255, 255, .7); flex: none; }
.pa-in { width: 100%; min-height: 46px; box-sizing: border-box; flex: none; border: 2px solid rgba(43, 27, 46, .16); border-radius: 14px; padding: 8px 12px; font: inherit; font-size: 16px; font-weight: 600;
  background: #fff; color: var(--ink); outline: none; text-transform: none; letter-spacing: 0; }
.pa-in:focus, .pa-in.focus { border-color: var(--pc, #2FA6A0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pc, #2FA6A0) 30%, transparent); }
.pa-step { display: flex; align-items: center; gap: 8px; flex: none; }
.pa-step > b { flex: 1; text-align: center; font-size: 20px; font-variant-numeric: tabular-nums; }
.lphone .btn.pa-sb { flex: none; width: 48px; min-width: 48px; min-height: 44px; padding: 0; border-radius: 14px; font-size: 24px; line-height: 1; background: #fff; color: var(--ink); box-shadow: 0 3px 0 rgba(43, 27, 46, .14); }
.pa-bar { flex: 1; height: 14px; border-radius: 8px; background: rgba(43, 27, 46, .12); overflow: hidden; cursor: pointer; }
.pa-bar > i, .pa-prog > i { display: block; height: 100%; border-radius: 8px; background: var(--pc, #2FA6A0); }
.pa-prog { height: 12px; border-radius: 8px; background: rgba(43, 27, 46, .12); overflow: hidden; flex: none; margin: 0 4px; }
.pa-sw { flex: none; width: 46px; height: 26px; border-radius: 14px; background: rgba(43, 27, 46, .2); position: relative; transition: background .12s; }
.pa-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: left .12s; }
.pa-sw.on { background: var(--pc, #2FA6A0); } .pa-sw.on::after { left: 23px; }
.pa-chips { display: flex; flex-wrap: wrap; gap: 6px; flex: none; }
.lphone .btn.pa-chip { min-height: 40px; padding: 4px 13px; border-radius: 20px; font-size: 14px; background: #fff; color: var(--ink); width: auto; flex: none; box-shadow: 0 3px 0 rgba(43, 27, 46, .14); }
.lphone .btn.pa-chip.on { background: var(--pc, #2FA6A0); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc, #2FA6A0) 62%, #000); }
.pa-icon { align-self: center; flex: none; }
.pa-space { height: 8px; flex: none; } .pa-line { height: 2px; border-radius: 1px; background: rgba(43, 27, 46, .12); margin: 2px 6px; flex: none; }
.pa-cols { display: grid; grid-template-columns: repeat(var(--n, 2), minmax(0, 1fr)); gap: 6px; flex: none; align-items: stretch; }
.pa-cols > .pa-t { align-self: center; margin: 0; } .pa-cols .btn.pa-btn { padding: 4px 4px; }
.pa-err { border-left-color: #E5484D; flex-direction: column; align-items: stretch; gap: 4px; }
.pa-err b { font-size: 14px; } .pa-err small { font-size: 12.5px; font-weight: 600; opacity: .8; }
.pa-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px 4px; flex: none; }
.lphone .btn.pa-app { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 5px; padding: 8px 2px 6px; min-height: 0; border-radius: 16px; background: none; box-shadow: none; color: var(--ink); width: 100%; }
.lphone .btn.pa-app.focus { transform: none; background: rgba(255, 255, 255, .9); box-shadow: 0 0 0 3px var(--pc, #2FA6A0); }
.pa-app .pa-tile { width: 50px; height: 50px; border-radius: 15px; } .pa-app .pa-tile .ic { width: 32px; height: 32px; }
.pa-app small { font-size: 11.5px; font-weight: 700; line-height: 1.15; text-align: center; max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.pa-app.off { opacity: .45; }
.pa-sec { margin: 6px 4px 0; font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; opacity: .55; flex: none; }
.pa-hero { display: flex; align-items: center; gap: 12px; flex: none; padding: 4px 2px; }
.pa-hero b { display: block; font-size: 19px; line-height: 1.15; } .pa-hero small { font-size: 12.5px; font-weight: 600; opacity: .65; }
@media (max-height: 520px) {
  .pa { gap: 6px; } .lphone .btn.pa-btn { min-height: 40px; } .pa-top small { display: none; } .pa-top .pa-tile { width: 30px; height: 30px; border-radius: 9px; } .pa-top .pa-tile .ic { width: 20px; height: 20px; }
  .lphone .btn.pa-more { width: 34px; min-width: 34px; height: 34px; min-height: 34px; } .pa-t.s-huge { font-size: 32px; } .pa-app .pa-tile { width: 44px; height: 44px; }
  .pa-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
}
body.tv .pa-t { font-size: 20px; } body.tv .pa-t.s-dim { font-size: 17px; } body.tv .pa-t.s-big { font-size: 30px; } body.tv .pa-t.s-huge { font-size: 56px; }
body.tv .lphone .btn.pa-btn { min-height: 66px; font-size: 21px; } body.tv .lphone .btn.pa-chip { min-height: 54px; font-size: 19px; } body.tv .pa-top b { font-size: 24px; }
body.tv .pa-app small { font-size: 15px; } body.tv .pa-app .pa-tile { width: 66px; height: 66px; } body.tv .pa-app .pa-tile .ic { width: 42px; height: 42px; }
body.tv .pa-sec { font-size: 15px; } body.tv .pa-step > b { font-size: 28px; } body.tv .lphone .btn.pa-sb { width: 64px; min-height: 58px; font-size: 32px; } body.tv .pa-in { font-size: 21px; min-height: 60px; }
`);

// ── one thing → html ──────────────────────────────────────────────────────────────────────────────────────────────────
/** The SHAPE of a screen: two draws with the same shape can be patched in place. */
export function sig(items) {
    return items.map(it => it.k + (it.k === "row" ? (it.id >= 0 ? "+" : "-") : it.k === "pick" ? "(" + it.options.join("\u0001") + ")" : it.k === "columns" ? it.n + "[" + sig(it.items) + "]" : "")).join(",");
}
function inner(it) {
    switch (it.k) {
        case "text": return esc(it.text);
        case "button": return esc(it.text);
        case "row": return `<span class="lp-tx"><b>${esc(it.text)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span>${it.right ? `<span class="lp-meta">${esc(it.right)}</span>` : ""}`;
        case "toggle": return `<span class="lp-tx"><b>${esc(it.text)}</b></span><span class="pa-sw${it.value ? " on" : ""}"></span>`;
        case "number": return `<button class="btn pa-sb" data-s="-1" aria-label="less">−</button><b>${esc(fmt(it.value))}</b><button class="btn pa-sb" data-s="1" aria-label="more">+</button>`;
        case "slider": return `<button class="btn pa-sb" data-s="-1" aria-label="less">−</button><span class="pa-bar"><i style="width:${pctOf(it)}%"></i></span><button class="btn pa-sb" data-s="1" aria-label="more">+</button>`;
        case "pick": return it.options.map((o, i) => `<button class="btn pa-chip${o === it.value ? " on" : ""}" data-o="${i}">${esc(o)}</button>`).join("");
        case "progress": return `<i style="width:${Math.round(it.value * 100)}%"></i>`;
        case "icon": return icon(glyphOf(it.glyph));
        case "columns": return it.items.map(one).join("");
    }
    return "";
}
const range = it => `data-b="${it.id}" data-v="${it.value}" data-min="${it.min}" data-max="${it.max}" data-step="${it.step}"`;
function one(it) {
    switch (it.k) {
        case "text": return `<p class="pa-t ${words(it.style, TEXT_STYLES, "s-")}">${inner(it)}</p>`;
        case "button": return `<button class="btn pa-btn ${words(it.style, BUTTON_STYLES, "b-")}" data-f="${it.id}">${inner(it)}</button>`;
        case "row": return it.id >= 0 ? `<button class="btn lp-row pa-row" data-f="${it.id}">${inner(it)}</button>` : `<div class="pa-rowd">${inner(it)}</div>`;
        case "input": return `<input class="pa-in nav" data-b="${it.id}" data-v="${esc(it.value)}" value="${esc(it.value)}" placeholder="${esc(it.hint)}" maxlength="200" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done">`;
        case "number": return `<div class="pa-step" ${range(it)}>${inner(it)}</div>`;
        case "slider": return `<div class="pa-step pa-slide" ${range(it)}>${inner(it)}</div>`;
        case "toggle": return `<button class="btn lp-row pa-row" data-g="${it.id}" data-v="${it.value ? 1 : 0}" role="switch" aria-checked="${!!it.value}">${inner(it)}</button>`;
        case "pick": return `<div class="pa-chips" data-b="${it.id}">${inner(it)}</div>`;
        case "progress": return `<div class="pa-prog">${inner(it)}</div>`;
        case "icon": return `<span class="pa-tile lg pa-icon" style="--c:${colourOf(it.colour, it.glyph)}">${inner(it)}</span>`;
        case "space": return `<div class="pa-space"></div>`;
        case "line": return `<div class="pa-line"></div>`;
        case "columns": return `<div class="pa-cols" style="--n:${it.n}">${inner(it)}</div>`;
    }
    return "";
}
/** Change one drawn thing into what it is now, keeping the element (and so her focus and her finger). */
function mend(el, it) {
    switch (it.k) {
        case "text": el.className = "pa-t " + words(it.style, TEXT_STYLES, "s-"); if (el.textContent !== it.text) el.textContent = it.text; break;
        case "button": { const f = el.classList.contains("focus"); el.className = "btn pa-btn " + words(it.style, BUTTON_STYLES, "b-") + (f ? " focus" : ""); el.dataset.f = it.id; if (el.textContent !== it.text) el.textContent = it.text; break; }
        case "row": if (it.id >= 0) el.dataset.f = it.id; { const h = inner(it); if (el._h !== h) { el.innerHTML = h; el._h = h; } } break;
        case "toggle": el.dataset.g = it.id; el.dataset.v = it.value ? 1 : 0; el.setAttribute("aria-checked", !!it.value); { const h = inner(it); if (el._h !== h) { el.innerHTML = h; el._h = h; } } break;
        case "input": el.dataset.b = it.id; if (document.activeElement !== el && el.dataset.v !== it.value) { el.value = it.value; } if (document.activeElement !== el) el.dataset.v = it.value; el.placeholder = it.hint; break;
        case "number": case "slider":
            el.dataset.b = it.id; el.dataset.v = it.value; el.dataset.min = it.min; el.dataset.max = it.max; el.dataset.step = it.step;
            if (it.k === "number") el.querySelector(":scope > b").textContent = fmt(it.value); else el.querySelector(".pa-bar > i").style.width = pctOf(it) + "%";
            break;
        case "pick": el.dataset.b = it.id; [...el.children].forEach((c, i) => c.classList.toggle("on", it.options[i] === it.value)); break;
        case "progress": el.firstChild.style.width = Math.round(it.value * 100) + "%"; break;
        case "icon": { const h = inner(it); if (el._h !== h) { el.innerHTML = h; el._h = h; } el.style.setProperty("--c", colourOf(it.colour, it.glyph)); break; }
        case "columns": it.items.forEach((c, i) => mend(el.children[i], c)); break;
    }
}

function errCard(view) {
    if (view.dead) return `<div class="lp-card pa-err" id="paDead"><b>This app was closed</b><small>${esc(view.dead)}</small></div>`;
    if (view.error) return `<div class="lp-card pa-err" id="paErr"><b>Something went wrong in this app</b><small>${esc(view.error.message)}</small></div>`;
    return "";
}

/** Read what she typed in every text box that changed, WITHOUT redrawing (her tap on a button comes next). */
function flush(box, h) {
    box.querySelectorAll("input.pa-in").forEach(inp => { if (inp.value !== inp.dataset.v) { inp.dataset.v = inp.value; h.set(+inp.dataset.b, inp.value); } });
}
function stepOf(root, dir) {
    const d = root.dataset, min = +d.min, max = +d.max, step = +d.step || 1;
    return Math.round(Math.min(max, Math.max(min, +d.v + dir * step)) * 1e6) / 1e6;
}

/** Build an app's screen in `el`. head = { name, by, glyph, colour, id } (the bar on top). */
export function draw(el, view, h, head) {
    const box = document.createElement("div");
    box.className = "pa"; box.style.setProperty("--pc", colourOf(head.colour, head.id));
    // (the bar is LAST in the page and first on screen: a controller's ring starts on the app's own first button, not on i)
    box.innerHTML = `<div class="pa pa-items" id="paItems">${view.items.map(one).join("")}</div>` +
        (view.dead ? `<button class="btn pa-btn b-primary" id="paClose">Close</button>` : "") +
        `<div class="pa-top">${tile(head.glyph, head.colour, head.id)}<b>${esc(view.title || head.name)}<small>${esc(head.by ? "by " + head.by : "")}</small></b>` +
        `<button class="btn pa-more" id="paMore" aria-label="About this app">${icon("info")}</button></div>` +
        `<div class="pa-msg">${errCard(view)}</div>`;
    box._sig = sig(view.items); box._screen = view.screen + "/" + view.depth;
    box.addEventListener("click", e => {
        const t = e.target.closest ? e.target : e.target.parentNode; if (!t || !t.closest) return;
        if (t.closest("#paMore")) { flush(box, h); h.more(); return; }
        if (t.closest("#paClose")) { h.close(); return; }
        const inp = t.closest("input.pa-in"); if (inp) { inp.focus(); return; }
        const f = t.closest("[data-f]"); if (f) { flush(box, h); h.fire(+f.dataset.f); return; }
        const g = t.closest("[data-g]"); if (g) { flush(box, h); h.bind(+g.dataset.g, g.dataset.v !== "1"); return; }
        const s = t.closest("[data-s]"); if (s) { const root = s.closest(".pa-step"); flush(box, h); h.bind(+root.dataset.b, stepOf(root, +s.dataset.s)); return; }
        const o = t.closest("[data-o]"); if (o) { flush(box, h); h.bind(+o.parentNode.dataset.b, o.textContent); return; }
        const bar = t.closest(".pa-bar"); if (bar) {
            const root = bar.closest(".pa-step"), r = bar.getBoundingClientRect(), d = root.dataset, min = +d.min, max = +d.max, step = +d.step || 1;
            const raw = min + Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width))) * (max - min);
            flush(box, h); h.bind(+d.b, Math.round(Math.min(max, Math.max(min, min + Math.round((raw - min) / step) * step)) * 1e6) / 1e6);
        }
    });
    // a text box: the game's keys must not hear her typing; Enter / leaving the box hands the text to the app
    for (const ev of ["keydown", "keyup", "keypress"]) box.addEventListener(ev, e => {
        const inp = e.target && e.target.closest && e.target.closest("input.pa-in"); if (!inp) return;
        e.stopPropagation();
        if (ev === "keydown" && (e.key === "Enter" || e.key === "Escape")) { e.preventDefault(); inp.blur(); }
    });
    box.addEventListener("change", e => {
        const inp = e.target && e.target.closest && e.target.closest("input.pa-in"); if (!inp || inp.value === inp.dataset.v) return;
        inp.dataset.v = inp.value; h.set(+inp.dataset.b, inp.value); h.later();
    });
    el.appendChild(box);
    return box;
}

/** The same screen with the same shape → change it in place. → true when it did (false: call draw again). */
export function patch(el, view) {
    const box = el && el.querySelector(":scope > .pa"), list = box && box.querySelector("#paItems");
    if (!list || view.dead || box._screen !== view.screen + "/" + view.depth || box._sig !== sig(view.items) || list.children.length !== view.items.length) return false;
    try { view.items.forEach((it, i) => mend(list.children[i], it)); } catch (e) { return false; }
    const top = box.querySelector(".pa-top b"); if (top && top.firstChild && top.firstChild.nodeType === 3 && top.firstChild.nodeValue !== view.title) top.firstChild.nodeValue = view.title;
    const msg = box.querySelector(".pa-msg"), m = errCard(view); if (msg && msg._h !== m) { msg.innerHTML = m; msg._h = m; }
    return true;
}
