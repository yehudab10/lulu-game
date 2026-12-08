// features/shops/card.js — THE BUY CARD every shop place uses (features/decor's picker, generalised): a compact strip
// of tiles at the bottom of the screen — the shelf / the car / the counter stays visible above it (the caller's camera
// frames it). Moving over a tile focuses it (onFocus: preview it in the world); a press on something free (yours, an
// action) does it; on something for sale the FIRST press asks "Buy · 120 💰?" and the SECOND buys — no accidental buys
// on a phone. Can't go below zero (the buy fails, the tile shakes, the line says how much more). One must-see toast per
// buy. ○ / B / Esc / Done closes it. Controller, keyboard, touch (portrait + landscape) and TV: decor's card styles
// (`decor-card` / `dp-*`) + a few of our own.
//
// openCard(spec): spec = {
//   title (html), head?() → html above the tiles (repainted on every focus / buy — the stats of a car),
//   tiles: [{ id, icon, name, desc?() | desc, price?, state?() → "placed" | "owned" | "buy" | "none",
//             tag?() → string (instead of the price / state chip), act?() (free press), buy?() → { ok, why } }],
//   focus: tile id, onFocus?(id), buttons?: [{ id, label() | label, visible?() , action() }], onClose?() }
import { parse as parseLine } from "../../core/showit.js";
import { ctx, css } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { canPay } from "../garage/buy.js";
import { glyph, rumble } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as S from "../garage/sound.js";
import { icon } from "../../core/icons.js";

css("shops-card", `
.card.decor-card.shops-card { width: min(820px, 100%); max-height: 66vh; overflow-y: auto; padding: 10px 14px 8px; }
.shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 6px; }
.shops-card .dp-opt { min-height: 74px; padding: 6px 4px 5px; }
.shops-card .dp-opt i { font-size: 24px; }
.shops-card .dp-desc { margin: 6px 2px 2px; }
.card.decor-card.shops-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.sp-head { margin: 0 2px 8px; color: #3b2140; font-size: 14px; }
.sp-head:empty { display: none; }
.sp-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px 10px; margin-top: 4px; }
.sp-carry { margin-top: 5px; font-size: 12px; opacity: .85; }
.sp-stat { font-size: 11px; font-weight: 700; letter-spacing: .04em; color: #6d5a70; }
.sp-bar { display: block; height: 7px; border-radius: 999px; background: #EDE4EF; overflow: hidden; margin-top: 2px; }
.sp-bar i { display: block; height: 100%; border-radius: 999px; }
.sp-chip { display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 8px; border-radius: 999px; background: #3b2140; color: #fff; margin-left: 6px; vertical-align: 2px; }
.shops-card .dp-opt i.sp-dot { width: 30px; height: 30px; border-radius: 50%; display: block; box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); }
.shops-card .dp-opt.na { opacity: .62; }
.shops-card .dp-opt { position: relative; }
.shops-card .dp-opt em s { opacity: .6; font-weight: 400; margin-right: 2px; }
.shops-card .dp-opt u.sp-ch { position: absolute; top: -5px; right: -3px; text-decoration: none; font-size: 9.5px; font-weight: 800; letter-spacing: .02em;
  padding: 1px 6px; border-radius: 999px; background: #E91E63; color: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); white-space: nowrap; pointer-events: none; }
.shops-card .dp-opt u.sp-ch.sold { background: #546E7A; }
.shops-card .sp-has { color: #00796B; font-weight: 700; }
.shops-card .dp-desc small { color: #6d5a70; }
.sp-punch { font-size: 12px; letter-spacing: .08em; color: #3b2140; } .sp-punch b { color: #E91E63; letter-spacing: 0; } .sp-punch small { letter-spacing: 0; color: #6d5a70; }
body.tv .shops-card .dp-opt u.sp-ch { font-size: 14px; } body.tv .sp-punch { font-size: 18px; }
.sp-punch, .shops-card .dp-desc { position: relative; }
.shops-card .sp-eff { display: inline-block; padding: 1px 9px; border-radius: 999px; background: rgba(233,30,99,.1); color: #AD1457; font-weight: 700; margin: 0 4px; }
.shops-card .sp-has { display: inline-block; padding: 1px 9px; border-radius: 999px; background: rgba(43,27,46,.07); font-weight: 700; font-size: .9em; }      /* (its hidden words stay inside the card) */
.sp-stamps { display: inline-flex; gap: 3px; vertical-align: -2px; margin: 0 2px; }
.sp-stamps i { width: 11px; height: 11px; border-radius: 50%; border: 2px solid #E91E63; box-sizing: border-box; background: #fff; }
.sp-stamps i.on { background: #FF4F9A; box-shadow: inset 0 0 0 2px #fff; }
.sp-today { display: none; }    /* (the special is the TODAY badge on its tile — the head doesn't say it again; ci/artpass) */
@media (max-width: 560px) { .shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 5px; }
  .shops-card .dp-opt { padding: 4px 2px; } .shops-card .dp-opt b { font-size: 10.5px; } .shops-card .dp-opt em { font-size: 10px; padding: 0 5px; } }
@media (max-width: 560px) { .card.decor-card.shops-card { max-height: 64vh; } }
@media (max-width: 560px), (max-height: 460px) { .shops-card .dp-opt { min-height: 58px; } .shops-card .dp-opt i { font-size: 20px; } .sp-head { font-size: 12px; margin-bottom: 5px; } .sp-stats { gap: 2px 6px; } .shops-card .dp-opt i.sp-dot { width: 22px; height: 22px; } }
@media (max-height: 460px) { .card.decor-card.shops-card { max-height: 72vh; padding: 6px 10px 6px; } .shops-card .dp-head { margin-bottom: 4px; }
  .shops-card .dp-opt { min-height: 50px; padding: 3px 2px; } .shops-card .dp-opt i { font-size: 18px; line-height: 1; } .shops-card .dp-desc { margin: 3px 2px 0; font-size: 11.5px; }
  .card.decor-card.shops-card .menu .btn { padding: 5px 14px; font-size: 14px; } .shops-card .sp-head { margin-bottom: 3px; } }
body.tv .shops-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); } body.tv .shops-card .dp-opt { min-height: 110px; }
body.tv .sp-head { font-size: 20px; } body.tv .sp-stat { font-size: 15px; } body.tv .sp-bar { height: 11px; }
body.tv .shops-card .dp-opt i.sp-dot { width: 44px; height: 44px; }
`);

// ── ci/phoneui: the card in the game's card language — each thing a picture on a tinted disc, the price a gold coin chip,
//    the coins she has a pill with the drawn coin, a press squash, the shop's joke line only where there's room ──
css("shops-card-look", `
.shops-card .dp-opt { border-radius: 18px; box-shadow: 0 3px 0 rgba(43, 27, 46, .1); transition: transform .1s cubic-bezier(.2, .8, .2, 1); gap: 4px; }
.shops-card .dp-opt:active { transform: scale(.95); }
.shops-card .dp-opt > i:not(.sp-dot) { width: 48px; height: 48px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 35% 30%, #fff, #FFE7F0 70%); box-shadow: inset 0 -3px 0 rgba(43, 27, 46, .08); }
.shops-card .dp-opt > i .ic { width: 32px; height: 32px; }
.shops-card .dp-opt i.sp-dot { width: 40px; height: 40px; box-shadow: inset 0 -5px 0 rgba(0, 0, 0, .2), inset 0 4px 0 rgba(255, 255, 255, .35), 0 2px 0 rgba(43, 27, 46, .2); }
/* (dotIcon: the thing drawn in its colour — a car in its paint — instead of a plain dot) */
.shops-card .dp-opt i.sp-dot.sp-pic { width: 56px; height: 44px; border-radius: 14px; box-shadow: none; display: inline-flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--dot) 18%, #fff); }
.shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 42px; height: 42px; }
.shops-card .dp-opt em { display: inline-flex; align-items: center; gap: 3px; font-variant-numeric: tabular-nums; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .15); }
.shops-card .dp-opt em .ic, .shops-card .dp-coins .ic { width: 16px; height: 16px; }
.shops-card .dp-opt.confirm em { animation: spAsk .9s ease-in-out infinite; }
@keyframes spAsk { 50% { transform: scale(1.08); } }
.shops-card .dp-coins { display: inline-flex; align-items: center; gap: 5px; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .15); }
.shops-card .dp-coins .ic { width: 20px; height: 20px; }
.shops-card .dp-title .ic { width: 1.1em; height: 1.1em; }
.shops-card .sp-head .ic, .shops-card .dp-desc .ic { width: 1.1em; height: 1.1em; vertical-align: -.18em; }
.shops-card .dp-desc { font-size: 14px; line-height: 1.35; }
@media (max-width: 560px), (max-height: 460px) {
  .shops-card .dp-desc small { display: none; }            /* (the shop's joke: on bigger screens — a phone keeps what it does + what she has) */
  .shops-card .dp-opt > i:not(.sp-dot) { width: 38px; height: 38px; } .shops-card .dp-opt > i .ic { width: 26px; height: 26px; }
  .shops-card .dp-opt i.sp-dot { width: 30px; height: 30px; }
  .sp-stat { font-size: 9.5px; letter-spacing: 0; overflow-wrap: anywhere; }
  .shops-card .dp-opt i.sp-dot.sp-pic { width: 46px; height: 34px; border-radius: 11px; } .shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 34px; height: 34px; }
}
@media (max-height: 460px) {          /* (a phone on its side: the card must fit without scrolling — small discs) */
  .shops-card .dp-opt > i:not(.sp-dot) { width: 24px; height: 24px; background: none; box-shadow: none; } .shops-card .dp-opt > i .ic { width: 20px; height: 20px; }
  .shops-card .dp-opt { gap: 1px; } .shops-card .dp-opt em .ic, .shops-card .dp-coins .ic { width: 12px; height: 12px; } .shops-card .dp-opt em { line-height: 1.2; }
  .shops-card .dp-title .ic { width: 1em; height: 1em; }
  .shops-card .dp-opt i.sp-dot.sp-pic { width: 36px; height: 26px; border-radius: 8px; } .shops-card .dp-opt i.sp-dot.sp-pic .ic { width: 26px; height: 26px; }
}
body.tv .shops-card .dp-opt > i:not(.sp-dot) { width: 72px; height: 72px; } body.tv .shops-card .dp-opt > i .ic { width: 48px; height: 48px; }
body.tv .shops-card .dp-opt em .ic, body.tv .shops-card .dp-coins .ic { width: 24px; height: 24px; }
@media (prefers-reduced-motion: reduce) { .shops-card .dp-opt { transition: none; } .shops-card .dp-opt:active { transform: none; } .shops-card .dp-opt.confirm em { animation: none; } }
`);

const C = { open: false, spec: null, focusId: null, confirm: null, card: null, msg: "" };
const fmt = n => Math.round(n).toLocaleString("en-US");
const call = (f, d = "") => (typeof f === "function" ? f() : f != null ? f : d);
/** A tile's price now (a number, or a function: today's price — features/shops/kit.js) | null */
const pr = t => { const p = typeof t.price === "function" ? t.price() : t.price; return p == null ? null : p; };

export const cardOpen = () => C.open;
export const cardFocus = () => (C.open ? C.focusId : null);
export const cardSpec = () => (C.open ? C.spec : null);

function tileOf(id) { return C.spec && C.spec.tiles.find(t => t.id === id); }
function stateOf(t) { return t.state ? t.state() : pr(t) != null ? "buy" : "none"; }
function tagOf(t) {
    if (t.tag) { const s = t.tag(); if (s) return s; }
    const st = stateOf(t);
    if (st === "placed") return "✓ Yours";
    if (st === "owned") return "Yours";
    const p = pr(t);
    if (p == null) return "";
    if (C.confirm === t.id) return `Buy · ${fmt(p)} 💰?`;
    const was = t.was ? call(t.was, null) : null;
    return (was != null && was > p ? `<s>${fmt(was)}</s> ` : "") + (p ? `${fmt(p)} 💰` : "Free");
}
// (ci/artpass: a reward that lands while the card is open — Ima's errand paid as she walked in — moved the HUD's coins but not
//  the card's: 68 on the HUD, 43 on the card. The card's wallet chip follows the wallet live)
setInterval(() => {
    if (!C.open || !C.card) return;
    const n = Math.floor(wallet.coins);
    if (n === C.coinsShown) return;
    C.coinsShown = n;
    const coins = C.card.querySelector(".dp-coins");
    if (coins) coins.innerHTML = `💰 <b>${fmt(wallet.coins)}</b>`;
}, 300);
function paint() {
    const card = C.card;
    if (!card || !C.open) return;
    const coins = card.querySelector(".dp-coins");
    if (coins) coins.innerHTML = `💰 <b>${fmt(wallet.coins)}</b>`;
    const head = card.querySelector(".sp-head");
    if (head && C.spec.head) head.innerHTML = C.spec.head(C.focusId) || "";
    for (const b of card.querySelectorAll(".dp-opt")) {
        const t = tileOf(b.dataset.opt);
        if (!t) continue;
        const st = stateOf(t);
        b.classList.toggle("placed", st === "placed");
        b.classList.toggle("owned", st === "owned");
        b.classList.toggle("na", st === "na");
        const p = pr(t);
        b.classList.toggle("poor", st === "buy" && p != null && !canPay(p, t.kind || "buy") && C.confirm !== t.id);
        b.classList.toggle("confirm", C.confirm === t.id);
        const em = b.querySelector("em");
        const tg = tagOf(t);
        if (em.dataset.tg !== tg) { em.dataset.tg = tg; em.innerHTML = tg; }
        em.style.display = tg ? "" : "none";
        // (ci/shops3: today's chip on the tile — TODAY −25% · ★ RARE · SOLD OUT · 🎟️ FREE)
        const u = b.querySelector("u.sp-ch"), ch = t.chip ? call(t.chip, "") : "";
        if (u) { u.textContent = ch; u.style.display = ch ? "" : "none"; u.classList.toggle("sold", /SOLD/.test(ch)); }
    }
    const f = tileOf(C.focusId), d = card.querySelector(".dp-desc");
    if (d) d.innerHTML = C.msg ? parseLine(C.msg).text : (f ? descOf(f) : "");      // (🎬 never a *direction* — core/showit.js)
    for (const bt of C.spec.buttons || []) {
        const el = card.querySelector(`[data-spbtn="${bt.id}"]`);
        if (!el) continue;
        const vis = bt.visible ? !!bt.visible(C.focusId) : true;
        el.style.display = vis ? "" : "none";
        const lab = typeof bt.label === "function" ? bt.label(C.focusId) : bt.label;
        if (el.dataset.lab !== lab) { el.dataset.lab = lab; el.innerHTML = lab; }
    }
}

/** The description row: a tile's own desc(), or (ci/shops3) what it DOES · what she HAS · the shop's joke. */
function descOf(t) {
    if (!t.does) return call(t.desc, "");
    const has = t.has ? call(t.has, "") : "", joke = t.joke ? call(t.joke, "") : "";
    // (ci/artpass: ONE short line — the name, what it gives as a chip, what she has; the rest of the sentence stays as hidden
    //  text: "Pepper Spray — 🌶️ +1 pepper spray — zaps an animal (or a person) off the road · you have 0" read as a paragraph)
    const does = String(call(t.does, "")), cut = does.indexOf(" — "), eff = cut > 0 ? does.slice(0, cut) : does, rest = cut > 0 ? does.slice(cut) : "";
    return `<b>${t.name}</b> <span class="sp-eff">${eff}</span>${rest ? `<span class="ic-vh"> ${rest}</span>` : ""}${has ? ` <span class="sp-has">${has}</span>` : ""}${joke ? `<br><small>${joke}</small>` : ""}`;
}

/** Open the card (closes any other first). → the card element */
export function openCard(spec) {
    if (C.open) closeCard(true);
    Object.assign(C, { open: true, spec, focusId: null, confirm: null, msg: "", bought: 0 });
    // (a tile she can TRY first — a horn, a snack's boost…: one 🎧 Try button, shown while such a tile is focused)
    if (spec.tiles.some(t => t.try) && !(spec.buttons || []).some(b => b.id === "try")) {
        spec.buttons = [{ id: "try", label: id => (tileOf(id) && tileOf(id).tryLabel) || "🎧 Try it", visible: id => !!(tileOf(id) && tileOf(id).try), action: id => { const t = tileOf(id); if (t && t.try) t.try(); } }, ...(spec.buttons || [])];
    }
    const tiles = spec.tiles.map(t => `<button class="dp-opt" data-opt="${t.id}">${t.dot ? (t.dotIcon ? `<i class="sp-dot sp-pic" style="--dot:${t.dot}">${icon(t.dotIcon, { a: t.dot })}</i>` : `<i class="sp-dot" style="background:${t.dot}"></i>`) : `<i>${t.icon || ""}</i>`}<b>${t.name}</b><em></em>${t.chip ? `<u class="sp-ch"></u>` : ""}</button>`).join("");
    const html = `<div class="dp sp"><div class="dp-head"><span class="dp-title">${spec.title}</span><span class="dp-coins"></span></div>
      <div class="sp-head"></div><div class="dp-row">${tiles}</div><div class="dp-desc"></div></div>`;
    const cur = Math.max(0, spec.tiles.findIndex(t => t.id === spec.focus));
    const buttons = (spec.buttons || []).map(b => ({ label: typeof b.label === "function" ? b.label(spec.tiles[cur].id) : b.label, cls: b.cls || "", action: () => { if (C.open) { b.action(C.focusId); paint(); } } }));
    buttons.push({ label: `Done ${glyph("back")}`, cls: "alt", action: () => closeCard() });      // (one primary per card: Done is the white one — ci/phoneui)
    document.body.classList.add("decor-picking");
    C.card = H.showScreen(html, buttons, { onBack: () => closeCard(), focus: cur, cls: "decor-card shops-card icons" });      // ("icons": the drawn set swaps the card's emoji — ci/phoneui)
    const btnEls = C.card.querySelectorAll(".menu .btn");
    (spec.buttons || []).forEach((b, i) => { if (btnEls[i]) btnEls[i].dataset.spbtn = b.id; });
    for (const b of C.card.querySelectorAll(".dp-opt")) b.addEventListener("click", () => press(b.dataset.opt, b));
    C.focusId = spec.tiles[cur].id;
    if (spec.onFocus) { try { spec.onFocus(C.focusId); } catch (e) { console.error("[shops] focus", e); } }
    paint();
    return C.card;
}

/** A tile was pressed (✕ / A / Enter / a tap). */
export function press(id, btn = null) {
    if (!C.open) return;
    const t = tileOf(id);
    if (!t) return;
    C.msg = "";
    if (C.focusId !== id) { C.focusId = id; if (C.spec.onFocus) C.spec.onFocus(id); }
    btn = btn || (C.card && C.card.querySelector(`.dp-opt[data-opt="${id}"]`));
    // (a tap / click on a tile that isn't the menu's focus yet: move the focus there, so the next frame's focus check
    //  doesn't snap back to the old tile)
    if (btn && !btn.classList.contains("focus")) H.setFocus(btn);
    const st = stateOf(t);
    if (st !== "buy" || !t.buy) {
        C.confirm = null;
        if (t.act) t.act(); else shake(btn);
        paint();
        return;
    }
    const price = pr(t);
    if (!canPay(price, t.kind || "buy")) {
        C.confirm = null;
        S.sfxDeny(); shake(btn);
        C.msg = `Need <b>${fmt(price - wallet.coins)}</b> more coins.`;
        if (C.spec.onPoor) { try { C.spec.onPoor(id); } catch (e) { console.error("[shops] poor", e); } }
        paint();
        return;
    }
    if (C.confirm !== id) { C.confirm = id; A.sfxMove(); paint(); return; }
    C.confirm = null;
    const r = t.buy() || { ok: false };
    if (r.ok) { S.sfxBuy(); rumble(0.3, 0.6, 200, true); C.bought++; }
    else { S.sfxDeny(); shake(btn); }
    paint();
}
function shake(b) { if (!b) return; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }

/** A line in the card's description row (cleared by the next press / focus). */
export function cardSay(html) { C.msg = html; paint(); }
export function repaint() { paint(); }

/** Put it away. */
export function closeCard(silent = false) {
    if (!C.open) return;
    const spec = C.spec;
    C.open = false; C.card = null; C.confirm = null; C.msg = "";
    document.body.classList.remove("decor-picking");
    if (H.screenOpen() && H.screenCard().querySelector(".sp")) H.hideScreen();
    // (the caller's camera framed the shelf / the car: glide back to her, never a swoop — the watchdog's > 5 m a frame)
    if (ctx.state === "footRun" && ctx.cam && ctx.cam.blend) ctx.cam.blend(0.8);
    if (!silent && spec && spec.onClose) { try { spec.onClose(C.bought | 0); } catch (e) { console.error("[shops] close", e); } }
}

/** Every frame while it's open (the host's update): menu input + focus changes. → still open? */
export function cardTick(P) {
    if (!C.open) return false;
    if (!H.screenOpen() || !H.screenCard().querySelector(".sp")) { closeCard(); return false; }
    H.menuInput(P);
    if (!C.open) return false;
    const f = H.screenCard().querySelector(".dp-opt.focus");
    const id = f ? f.dataset.opt : null;
    if (id && id !== C.focusId) {
        C.focusId = id; C.msg = "";
        if (C.confirm && C.confirm !== id) C.confirm = null;
        if (C.spec.onFocus) { try { C.spec.onFocus(id); } catch (e) { console.error("[shops] focus", e); } }
        paint();
    }
    return true;
}
