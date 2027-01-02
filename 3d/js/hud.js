// DOM HUD + menu screens. Menus work with a controller (D-pad / stick + A),
// the keyboard (arrows + Enter) and mouse / touch.
import { sfxMove, sfxSelect, coinChimeAgo } from "./audio.js";
import { ui } from "./core/uisfx.js";
import { parse as parseLine } from "./core/showit.js";
import { icon, iconUrl, watchIcons } from "./core/icons.js";
import { promptLabel } from "./core/labels.js";

const $ = id => document.getElementById(id);
const el = {};
for (const id of ["hud", "hearts", "coins", "score", "mph", "boostFill", "boostKey", "tripFill", "tripLabel",
    "toasts", "banner", "padHint", "flash", "screen", "screenCard", "loading", "loadFill", "loadText", "touch"]) el[id] = $(id);

// the pills' own icons, once (index.html keeps its plain markup); then every emoji the HUD's features write is swapped
// for its drawing as it appears (core/icons.js › watchIcons — never inside a character's line)
(function drawPills() {
    // every <span class="coin"> in the game (the title bar, quests, the ER, jail…) is the drawn coin — one rule
    const st = document.createElement("style");
    st.id = "icons-coin";
    st.textContent = `.coin:not(.ie) { background: url("${iconUrl("coin")}") center / contain no-repeat !important; box-shadow: none !important; border-radius: 0 !important; vertical-align: -0.18em; }`;
    document.head.appendChild(st);
    const c = document.querySelector("#hud .hud-tl .coin");
    if (c) { c.classList.add("ie"); c.innerHTML = icon("coin", { cls: "hud-coin" }) + `<span class="vh">🟡</span>`; }
    const sc = el.score && el.score.parentElement;
    if (sc && sc.firstChild && sc.firstChild.nodeType === 3) sc.replaceChild(document.createRange().createContextualFragment(`${icon("trophy", { cls: "hud-score" })}<span class="vh">SCORE </span>`), sc.firstChild);
    watchIcons(el.hud);
    watchIcons(el.touch);
    // menu cards: only the ones drawn with the set (the phone's chrome + lists; title / pause / settings say cls "icons")
    const OURS = ["lphone", "lcomp", "title-card", "pause-card", "settings-card", "controls-card", "wn-card", "icons"];
    watchIcons(el.screenCard, { when: () => OURS.some(c => el.screenCard.classList.contains(c)) });
})();
export function showHud(on) { el.hud.classList.toggle("hidden", !on); }
export function showTouch(on) { el.touch.classList.toggle("hidden", !on); document.body.classList.toggle("touch", on); }

// ── the always-on pills (ci/icons: drawn icons, not emoji — the emoji stays as hidden text for text checks) ─────────
const reduced = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
const HEART = (cls, kind, e) => `<span class="ie hrt${cls}" data-e="${e}">${icon(kind)}<span class="vh">${e}</span></span>`;
let lastHearts = -1, lastMax = -1, heartT = 0;
export function setHearts(n, max) {
    if (n === lastHearts && max === lastMax) return;
    const prev = lastHearts, prevMax = lastMax;
    if (prev > n) { el.hearts.classList.remove("hurt"); void el.hearts.offsetWidth; el.hearts.classList.add("hurt"); }
    if (prev >= 0 && prevMax === max) { if (n < prev) ui("hurt"); else if (n > prev) ui("heal"); }      // (ci/uisound)
    lastHearts = n; lastMax = max;
    const anim = prev >= 0 && prevMax === max && !reduced();
    let h = "";
    for (let i = 0; i < Math.max(n, max); i++) {
        if (i < n) h += HEART(anim && i >= prev ? " pop" : "", "heart", "❤️");
        else h += anim && i < prev ? HEART(" breaking", "heart-break", "🤍") : HEART(" empty", "heart-empty", "🤍");
    }
    el.hearts.innerHTML = h;
    clearTimeout(heartT);
    if (anim && prev > n) heartT = setTimeout(() => { lastHearts = -2; setHearts(n, max); }, 520);     // (then the broken one settles to an empty slot)
}
let lastScore = -1, lastMph = -1;
// coins COUNT to the new number (≈ 0.4 s) and the pill bumps (a gain) or flashes red (a spend); a big jump (a new run,
// a save restored) or a hidden HUD just shows it.
const CN = { shown: -1, target: -1, from: 0, t0: 0, raf: 0 };
function coinStep(now) {
    const k = Math.min(1, (now - CN.t0) / 420), e = 1 - (1 - k) * (1 - k) * (1 - k);
    const v = k >= 1 ? CN.target : Math.round(CN.from + (CN.target - CN.from) * e);
    if (v !== CN.shown) { CN.shown = v; el.coins.textContent = v; if (CN.ticks && k < 1) ui("tick", { k }); }
    CN.raf = k < 1 ? requestAnimationFrame(coinStep) : 0;
}
export function setCoins(n) {
    if (n === CN.target) return;
    const prev = CN.target; CN.target = n;
    const pill = el.coins.parentElement;
    CN.ticks = false;
    if (prev >= 0) coinSound(n - prev);
    if (prev < 0 || el.hud.classList.contains("hidden") || Math.abs(n - prev) > 5000 || reduced() || typeof requestAnimationFrame !== "function") {
        if (CN.raf) { cancelAnimationFrame(CN.raf); CN.raf = 0; }
        CN.shown = n; el.coins.textContent = n; return;
    }
    if (pill) { pill.classList.remove("bump", "spend"); void pill.offsetWidth; pill.classList.add(n > prev ? "bump" : "spend"); }
    CN.ticks = n - prev >= 10;
    CN.from = CN.shown; CN.t0 = performance.now();
    if (!CN.raf) CN.raf = requestAnimationFrame(coinStep);
}
/** The wallet's sound (ci/uisound): a spend → "spend"; a gain → a count-up of ticks (≥ 10, from coinStep) ending on a
 *  chime, a "cha-ching" from 100 up; a gain the game already chimed for (sfxCoin ≤ 0.3 s ago) stays quiet. */
function coinSound(d) {
    if (!d || Math.abs(d) > 1e6) return;
    if (d < 0) { ui("spend"); return; }
    if (coinChimeAgo() < 300) return;                 // (the feature just chimed its own win — the lottery, a story reward: no double)
    if (d >= 100) { ui("chaching"); return; }
    ui("coin");
}
// (one formatter, made once: Number#toLocaleString builds a new one on every call — ~0.3 ms a frame while the score ticks)
const scoreFmt = (() => { try { return new Intl.NumberFormat("en-US"); } catch (e) { return null; } })();
export function setScore(n) { n = Math.floor(n); if (n !== lastScore) { lastScore = n; el.score.textContent = scoreFmt ? scoreFmt.format(n) : n.toLocaleString("en-US"); } }
export function setSpeed(mph) { mph = Math.round(mph); if (mph !== lastMph) { lastMph = mph; el.mph.textContent = mph; } }
let lastBoostW = "", lastBoostFull = null;
export function setBoost(frac, key) {
    const w = (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + "%", full = frac >= 0.999;
    if (w !== lastBoostW) { lastBoostW = w; el.boostFill.style.width = w; }     // (only real changes touch the DOM)
    if (full !== lastBoostFull) { lastBoostFull = full; el.boostFill.classList.toggle("full", full); }
    if (key !== undefined && el.boostKey.dataset.k !== key) { el.boostKey.dataset.k = key; el.boostKey.innerHTML = key; }
}
// ── the sign at the top (ci/exitsign — replaced the pink trip bar) ──────────
// ONE element (#tripLabel, inside .hud-top) drawn like a real road sign, so it belongs to the world, not the overlay:
//  • "hw"    the open road: a green guide sign — [EXIT 9] MIDWOOD 1.8 mi; at the ramp the distance becomes ↗
//  • "rest"  a rest area ahead / the one she's in: the blue services sign
//  • "blade" in a town: the street-name blade off the poles (the street, the town small under it); it fades to almost
//            nothing after a few seconds and comes back when the street changes
//  • "place" JFK, a rest area, a town's welcome: the place's own title card (banner(…, { sign: true }) lands here)
//  • "route" a Story Trip leg / the Shabbos countdown / a party game: the label as the sign's text + a slim progress line
//  • "room"  a walk-in room: its name on a door plaque that swings down, holds ~3 s and fades away (roomSign)
// The DOM is touched only when what the sign SAYS changes (the distance is rounded to 0.1 mi), the progress line only
// when its rounded % changes. A sign is LOUD for a few seconds when it changes meaningfully, then QUIET (dimmer).
const SG = { key: "", kind: "", f: -1, loudT: 0, quiet: null, place: null, body: null, prog: null, text: "", dist: null, distEl: null };
const SIGN_LOUD = { hw: 5, rest: 5, blade: 3.5, place: 4.5, route: 1e9, room: 3 };
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const SEP = '<span class="xs-sep"> · </span>';
// The sign's pictograms, DRAWN (golden rule 12: no emoji on a sign) — white on the sign's colour, like the real ones.
const GLYPH = {
    // the guide sign's exit arrow: a thick shaft + a solid head, up and to the right
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 19.6 15 9.8" stroke="currentColor" stroke-width="3.8" fill="none"/><path d="M19.6 4.4v11.4L8.2 4.4z" fill="currentColor"/></svg>',
    // the airport symbol: a plane seen from above
    plane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6c.95 0 1.6.9 1.6 2v5.3l7.6 4.6v2.3l-7.6-2.4v4.8l2.2 1.6v1.8L12 20.6l-3.8 1v-1.8l2.2-1.6v-4.8l-7.6 2.4v-2.3l7.6-4.6V3.6c0-1.1.65-2 1.6-2z"/></svg>',
    // services: a fuel pump + a fork and knife (the blue rest-area sign's symbols)
    rest: '<svg viewBox="0 0 40 24" aria-hidden="true"><g fill="currentColor"><path fill-rule="evenodd" d="M3 3.5h9.5v17H3zM5 5.6v5h5.5v-5z"/><path d="M12.5 8.5h2.2a1.6 1.6 0 0 1 1.6 1.6v6.6a.9.9 0 0 0 1.8 0V8.2l-2.2-2.4 1.2-1.1 2.6 2.8v9.2a2.9 2.9 0 0 1-5.8 0v-6.2h-1.4zM2 20h12v2H2z"/>'
        + '<path d="M25 2.5h1.3v5.6h1V2.5h1.3v5.6h1V2.5h1.3v6.4a2.6 2.6 0 0 1-2 2.5v10.6h-2.6V11.4a2.6 2.6 0 0 1-2-2.5zM34.6 2.4c2.3.6 3.6 3.6 3.6 7.6v3h-1.6v8.5H34z"/></g></svg>',
};
// (anything that lands on the sign — a place's title card, a story leg's label — loses its emoji: the sign draws its own)
const SIGN_EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F170}-\u{1F189}]\u{FE0F}?(\u{200D}[\p{Extended_Pictographic}]\u{FE0F}?)*|\u{FE0F}|\u{20E3}/gu;
const noEmoji = t => String(t == null ? "" : t).replace(SIGN_EMOJI, "").replace(/\s{2,}/g, " ").replace(/(^|>)\s+/g, "$1").trim();
/** Destinations in mixed case, like a real guide sign ("Brooklyn", "Rest Area"); short words (JFK) stay capitals. */
export const signCase = t => String(t || "").replace(/[A-Za-z][A-Za-z']*/g, w => w.length > 3 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w);
/** " · " between words: the sign face's space is narrow, so the dot gets its own margins. */
const dots = h => h.replace(/\s*·\s*/g, '<span class="xs-dot"> · </span>');
function signHtml(o) {
    const g = o.glyph && GLYPH[o.glyph] ? `<span class="xs-g ${o.glyph}">${GLYPH[o.glyph]}</span>` : "";
    if (o.kind === "room") return (o.icon ? `<span class="xs-g ic">${o.icon}</span>` : "") + `<span class="xs-main"><span class="xs-name">${esc(o.name)}</span>${o.sub ? `<span class="xs-sub">${dots(esc(o.sub))}</span>` : ""}</span>`;
    if (o.kind === "blade") return `<span class="xs-name">${esc(o.name)}</span>${o.sub ? SEP + `<span class="xs-sub">${esc(o.sub)}</span>` : ""}`;
    if (o.html) return g + `<span class="xs-main">${dots(o.html)}</span>`;
    if (o.kind === "route") return g + `<span class="xs-main"><span class="xs-name">${dots(esc(o.name))}</span></span>`;
    let h = "";
    if (o.tab) h += `<span class="xs-tab">${esc(o.tab)}</span>${SEP}`;
    h += g + `<span class="xs-main"><span class="xs-name">${esc(o.name)}</span>${o.sub ? SEP + `<span class="xs-sub">${esc(o.sub)}</span>` : ""}</span>`;
    if (o.near) h += SEP + `<span class="xs-arrow">${GLYPH.arrow}<span class="xs-t">↗</span></span>`;
    else if (o.dist) h += SEP + `<span class="xs-dist">${esc(o.dist)}</span>`;
    return h;
}
/** Restart a one-shot CSS animation class (only on a real change — a few times a minute, never per frame). */
function replay(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
/** Draw the sign. o = { kind: "hw"|"rest"|"blade"|"place"|"route", tab, name, sub, dist, near, glyph ("plane" | "rest"),
 *  loud (a milestone key: a change of it = loud again), quietNow, frac (route: 0..1 progress line; null = none), html (place) }.
 *  dt = seconds. A change of what the sign SAYS flips the board over (like an overhead board's panel swapping); a new
 *  distance only rolls its digits. */
export function setSign(o, dt = 0) {
    const s = el.tripLabel;
    if (!s) return;
    if (!SG.body) { SG.body = s.querySelector(".xs-body"); SG.prog = s.querySelector(".xs-prog"); if (!SG.body || !SG.prog) return; }
    if (SG.place) {                     // a place's title card (banner(…, { sign: true })) holds the sign for its time
        SG.place.t -= dt;
        if (SG.place.t > 0) o = { kind: SG.place.rest ? "rest" : "place", html: SG.place.html, glyph: SG.place.glyph, loud: "card" + SG.place.id, frac: null };
        else SG.place = null;
    }
    if (SG.room) o = { kind: "room", name: SG.room.name, sub: SG.room.sub, icon: SG.room.icon, loud: "room" + SG.room.n, loudFor: SG.room.hold, frac: null };
    if (o.kind === "route") o = Object.assign({}, o, { name: noEmoji(o.name) });
    const key = o.kind + "|" + (o.html || "") + "|" + (o.tab || "") + "|" + (o.name || "") + "|" + (o.sub || "") + "|" + (o.glyph || "") + "|" + (o.near ? 1 : 0) + "|" + (o.dist ? 1 : 0);
    if (key !== SG.key) {
        const first = !SG.key;
        SG.key = key; SG.dist = o.dist || null;
        SG.body.innerHTML = signHtml(o);
        SG.distEl = SG.body.querySelector(".xs-dist");
        if (o.kind !== SG.kind) { s.className = "xsign " + o.kind; SG.kind = o.kind; SG.quiet = null; }      // (the class list starts over)
        s.classList.toggle("near", !!o.near);
        if (!first && o.kind !== "route") { replay(s, "swap"); if (o.kind !== "room" && signShows()) ui("sign"); }
    } else if ((o.dist || null) !== SG.dist && SG.distEl) {
        SG.dist = o.dist || null;
        SG.distEl.textContent = o.dist || "";
        replay(SG.distEl, "tick");
    }
    const t = SG.body.textContent;
    if (t !== SG.text) { SG.text = t; s.setAttribute("aria-label", t); }
    // loud again when the milestone changes (a new exit, 1 mi, ½ mi, the ramp; a new street; a new place)
    const loudKey = o.kind + "|" + (o.loud != null ? o.loud : o.name);
    if (loudKey !== SG.loudK) { SG.loudK = loudKey; SG.loudT = o.quietNow ? 0 : (o.loudFor || SIGN_LOUD[o.kind] || 5); }
    else SG.loudT -= dt;
    const quiet = SG.loudT <= 0 && !o.near;
    if (quiet !== SG.quiet) { SG.quiet = quiet; s.classList.toggle("quiet", quiet); }
    dockSign(s);
    const f = o.frac == null ? -1 : Math.round(Math.max(0, Math.min(1, o.frac)) * 100);
    if (f !== SG.f) {
        SG.f = f;
        SG.prog.classList.toggle("on", f >= 0);
        if (el.tripFill && f >= 0) el.tripFill.style.width = f + "%";
    }
}
/** The old trip bar's call (a label + a fraction): a "route" sign — kept for anything that still calls it. */
export function setTrip(frac, label) { setSign({ kind: "route", name: label, frac }); }
/** A place's title card on the sign for `ms` (the airport, a rest area, a town's welcome) — see banner opts.sign. */
export function placeSign(html, ms = 2600) {
    const raw = String(html || "");
    SG.place = { html: noEmoji(raw), t: ms / 1000, id: (SG.place ? SG.place.id : 0) + 1,
        glyph: /\u2708/u.test(raw) ? "plane" : /\u{1F17F}/u.test(raw) ? "rest" : null, rest: /\u{1F17F}/u.test(raw) };
}
/** A walk-in room's name on the sign (the interiors engine — one title per room): a door plaque top-centre that swings
 *  down, holds ~3 s, then fades away. o = { name, sub (the tagline), icon (an SVG string, core/icons.js) } · null = she left. */
export function roomSign(o) {
    SG.place = null;
    if (o && (!SG.room || SG.room.name !== noEmoji(o.name))) ui("plaque");
    SG.room = o ? { name: noEmoji(o.name), sub: o.sub ? noEmoji(o.sub) : null, icon: o.icon || "", n: (SG.room ? SG.room.n : 0) + 1, hold: SIGN_LOUD.room } : null;
}
/** Back for `sec` seconds (a state change in the room: back from a scene, a minigame, the pause menu). */
export function roomSignPing(sec = 2) { if (SG.room) { SG.room.n++; SG.room.hold = sec; } }
/** Step aside now (Lulu speaks: her line is the moment). */
export function roomSignHide() { if (SG.room) SG.loudT = 0; }
/** ci/artpass — the room's signs on screen (NDC rects, the interiors engine): the plaque slides sideways off the biggest one
 *  it would cover (to the side with room), else stays. Re-sent every frame while the plaque is up. */
export function roomSignClear(rects, her = null) {      // (her: Lulu's head, the same way)
    rects = (rects || []).filter(q => q.x1 - q.x0 < 2);      // (wider than the screen: a window's view, not a sign)
    SG.clear = rects.length ? rects : null; SG.clearT = NT.now; SG.her = her;
    // (the objective line indoors keeps off them too — re-placed twice a second while she's in a room)
    if (OB.line && OB.phone && NT.now - (SG.lineT || 0) > 0.5) { SG.lineT = NT.now; try { placeLine(OB.line, document.querySelector("#hud .hud-top")); } catch (e) { /* not laid out yet */ } }
}
/** The room's plaque is coming or up (not yet faded): toasts wait for it. */
const plaqueBusy = () => !!SG.room && !(SG.kind === "room" && SG.quiet === true);
/** The big 3-2-1 of a game with friends (openworld/hud.js) has the middle: "Your first game with friends" was printed across "GELT DASH". */
const counting = () => { const e = document.getElementById("owCount"); return !!e && e.style.display === "flex"; };
function dockSign(s) {
    const want = SG.kind === "room" && !SG.quiet && SG.clear && NT.now - (SG.clearT || 0) < 0.5;
    if (!want) { if (s.style.translate) s.style.translate = ""; SG.dockXY = null; return; }
    const W = innerWidth, H = innerHeight;
    // (measured from its own place: the applied offset is taken back out — no transition, so the rect is exact)
    const cur = s.style.translate, o = SG.dockXY || [0, 0], R0 = s.getBoundingClientRect();
    const r = { left: R0.left - o[0], right: R0.right - o[0], top: R0.top - o[1], bottom: R0.bottom - o[1] };
    // (a backdrop — a window's view, a wall-sized mural — is scenery, not a sign: only things smaller than ~a third of the screen)
    const px = SG.clear.filter(q => (q.x1 - q.x0) * (q.y1 - q.y0) / 4 < 0.33).map(q => ({ l: (q.x0 + 1) / 2 * W, r: (q.x1 + 1) / 2 * W, t: (1 - q.y1) / 2 * H, b: (1 - q.y0) / 2 * H }));
    const hit = (dx, dy) => px.some(q => Math.min(r.right + dx, q.r) - Math.max(r.left + dx, q.l) > 4 && Math.min(r.bottom + dy, q.b) - Math.max(r.top + dy, q.t) > 4);
    let dx = 0, dy = 0;
    if (hit(0, 0)) {
        // just under the sign it covers (the plaque stays centred, the board stays readable), if that's still the top half…
        const under = Math.max(...px.filter(q => Math.min(r.right, q.r) - Math.max(r.left, q.l) > 4).map(q => q.b)) + 8 - r.top;
        const q = SG.her, top = q && (q.x1 + 1) / 2 * W > r.left && (q.x0 + 1) / 2 * W < r.right ? (1 - q.y1) / 2 * H - 6 : H;
        if (r.bottom + under < Math.min(top, H * (H > W ? 0.42 : 0.5)) && !hit(0, under)) dy = under;      // (upright her head is there: it lay over her face in the Kumquat store, on her hair in the Loft)
        else {      // …else sideways, to whichever side has room
            // (beside the hearts / the coins and the phone button, never on them)
            const by = [...document.querySelectorAll("#hud .hud-tl .pill, #phoneBtn, #pauseBtn, #radioBtn, #voiceBtn")].filter(shownEl).map(e => e.getBoundingClientRect()).filter(q => q.bottom > r.top - 4 && q.top < r.bottom + 4);
            const lo = Math.max(12, ...by.filter(q => q.left < W / 2).map(q => q.right + 8)), hi = Math.min(W - 12, ...by.filter(q => q.left > W / 2).map(q => q.left - 8));
            const left = lo - r.left, right = hi - r.right;
            dx = !hit(right, 0) ? right : !hit(left, 0) ? left : 0;
        }
    }
    const v = dx || dy ? `${Math.round(dx)}px ${Math.round(dy)}px` : "";
    if (v !== cur) s.style.translate = v || "";
    SG.dockXY = [Math.round(dx), Math.round(dy)];
}
/** The plaque is up (loud) right now. */
export const roomSignUp = () => !!(SG.room && SG.kind === "room" && SG.quiet === false);
/** The sign is up (playing / walking outdoors, the HUD on, not folded into a phone's objective line). */
function signShows() {
    const b = document.body.classList, top = el.tripLabel && el.tripLabel.closest(".hud-top");
    return !!top && b.contains("in-play") && !b.contains("lulu-interior") && !el.hud.classList.contains("hidden") && !top.classList.contains("obj-folded");
}
/** What the sign says now (tests, other features): { kind, text, quiet }. */
export function sign() { return { kind: SG.kind, text: SG.text, quiet: !!SG.quiet }; }

// ── notifications: toasts + banners ────────────────────────────────────
// A tiny manager so pop-ups never pile up:
//  • toasts: bursts MERGE — the same toast again restarts it (×2, ×3…), and a toast
//    whose only number is signed (+5 💰, −10 coins, ❤️ +100) adds up ("+15 💰");
//    at most TOAST_MAX on screen, the rest wait a moment (dropped when stale).
//  • banners: ONE at a time from a priority queue — opts.prio (1 normal, 2 important:
//    wrecked / busted, 3 urgent) preempts lower ones; an equal one takes over once the
//    current has had MIN_SHOW seconds; the same opts.key replaces in place (3-2-1-GO);
//    queued banners that waited too long are dropped.
//  • nothing new pops up while a dialogue line or a menu screen is open: pop-ups wait
//    (the current banner is held out of sight) and come back if still fresh.
//  • THE BUDGET (ci/calm — the owner: "lesser pop ups, especially in party mode"): every toast has a
//    priority — 3 must-see (opts.prio 3, a "big" toast, money SPENT), 2 normal (red: something went wrong,
//    money earned), 1 flavour (everything else: close calls, NITRO, a quip, a greeting, gossip…). A feature
//    can say so with opts.prio. On a phone-sized screen only ONE toast shows at a time (two elsewhere). A
//    flavour toast is DROPPED, never queued, when another toast is up or waiting, when she's busy (a chase,
//    a scene, a dialogue) or when the last flavour toast was too recent — and much more so while it's
//    "quiet" (with friends, or strangers around): see setCalmGate. The same toast again still merges (×3).
// Timing runs on GAME time (notifyTick from the main loop), so it pauses / skips with the game.
const TOAST_LIFE = 1.9, TOAST_LIFE_LO = 1.4, TOAST_STALE = 2.6, MIN_SHOW = 0.8;
const GAP = { normal: 7, quiet: 15 };              // seconds between two flavour toasts
const NT = { toasts: [], waiting: [], cur: null, bq: [], gate: () => false, calm: () => null, loT: -99, now: 0, dropped: 0, shown: 0 };
/** The calm gate: () → { quiet (with friends / strangers around), busy (a chase, a scene…), acted (she pressed a button ≤ 1 s
 *  ago: a toast now is the answer to it, so it isn't flavour), call (a phone call's card is up: flavour toasts drop, and on a
 *  phone flavour banners wait — the call is the one thing on screen), line (Lulu said a line ≤ 1.2 s ago: her line is the
 *  moment's pop-up, a flavour toast drops) } — features/calm sets it. */
export function setCalmGate(fn) { NT.calm = fn; }
const compact = () => document.body.classList.contains("touch") || Math.min(innerWidth, innerHeight) < 520;
const toastMax = () => compact() ? 1 : 2;
const SPENT = /[−\-]\s?\$?\d[\d,]*\s*(💰|🪙|coins?\b)|💸|\bfine\b|\bbill\b/i;
const EARNED = /\+\s?\$?\d[\d,]*\s*(💰|🪙|coins?\b)/i;
/** Speech bubbles over other people's heads (townsfolk, hitchhikers, other drivers): flavour too. A bubble may show if
 *  she isn't in a chase, at most one at a time on a phone (two elsewhere, one when it's quiet), not too close to the last
 *  one — unless it answers something she just did. → true: show it (callers hide the bubble otherwise: nothing breaks).
 *  ON FOOT (ci/calmfoot — the owner's biggest complaint is pop-ups; a town on foot had 11–13 bubbles a minute): ONE
 *  shared budget for every ambient line around her — one talker at a time on any screen, FOOT_GAP seconds between two
 *  (more when it's quiet), and a speaker farther than FOOT_NEAR metres (opts.d) waits longer still, so the nearest voice
 *  wins and the rest of the street stays silent (✋ still makes anybody answer: that's `acted`). */
const BUB = { until: [], t: -99, shown: 0, dropped: 0, said: new Map(), who: new WeakMap() };
const FOOT_GAP = { normal: 8.5, quiet: 14, far: 5 }, FOOT_NEAR = 12;
// DRIVING (ci/calmdrive — a town from the car read 13–17 pop-ups a minute, the highway 15–23): the same one shared turn,
// longer while she's moving (she can't read at 25 mph) — townsfolk, storefronts, other drivers, hitchhikers, honks'
// replies, her own small talk, the weather / time-of-day toasts…
const DRIVE_GAP = { moving: 12, slow: 9, quiet: 16 };
// THE MINUTE: one thing that happens to her (a pickpocket: his eyes, his "sorry", what he took, that he got away) is four or
// five pop-ups nobody can ration, and the street went on talking round it: 13 in one minute. So on foot everything that
// shows is counted, and once the last minute had AMBIENT of them the street holds its tongue till it's quieter: what
// happens to her still says all it has to.
const MINUTE = 60, AMBIENT = 8, shownAt = [];
/** One pop-up more on the screen (bubbleOk counts its own; for what shows without asking: an own line, a floater). */
export function popCount() { shownAt.push(NT.now); }
const lastMinute = () => { while (shownAt.length && (NT.now - shownAt[0] >= MINUTE || shownAt[0] > NT.now)) shownAt.shift(); return shownAt.length; };
const SAME_LINE = 30, SAME_WHO = 6;     // (s) the same words never again this soon; one speaker never twice inside this
export function bubbleOk(dur = 2.4, opts = {}) {
    const c = NT.calm() || {};
    BUB.until = BUB.until.filter(u => u > NT.now);
    // never back-to-back: the same line again inside SAME_LINE s, or the same speaker inside SAME_WHO s, stays silent —
    // whoever calls (ci/calmfoot: one street line came up three times in three seconds)
    const said = opts.text && BUB.said.get(opts.text), who = opts.who && typeof opts.who === "object" ? BUB.who.get(opts.who) : null;
    if (!c.acted && (said != null && NT.now - said < SAME_LINE || who != null && NT.now - who < SAME_WHO)) { BUB.dropped++; return false; }   // (✋ asking again still gets an answer)
    if (!c.acted) {
        const amb = c.foot || c.drive;
        const max = c.quiet || amb ? 1 : compact() ? 1 : 2;
        const gap = c.foot ? (c.quiet ? FOOT_GAP.quiet : FOOT_GAP.normal) + (opts.d > FOOT_NEAR ? FOOT_GAP.far : 0)
            : c.drive ? (c.quiet ? DRIVE_GAP.quiet : c.moving ? DRIVE_GAP.moving : DRIVE_GAP.slow) : (c.quiet ? 10 : 5);
        if (c.chase || c.foot && lastMinute() >= AMBIENT || BUB.until.length >= max || NT.now - BUB.t < gap || amb && NT.now - NT.loT < 3) { BUB.dropped++; return false; }   // (on foot / in town: not on top of a flavour toast either)
    }
    BUB.t = NT.now; BUB.until.push(NT.now + Math.min(4, dur)); BUB.shown++; popCount();
    if (opts.text) { BUB.said.set(opts.text, NT.now); if (BUB.said.size > 64) BUB.said.delete(BUB.said.keys().next().value); }
    if (opts.who && typeof opts.who === "object") BUB.who.set(opts.who, NT.now);
    return true;
}
export const bubbleStats = () => ({ shown: BUB.shown, dropped: BUB.dropped });
/** Tests: forget the shared speech turn (its clock, who spoke, what was said) — "reset the throttle" means all of it. */
export function bubbleReset() { BUB.until.length = 0; BUB.t = -99; BUB.said.clear(); BUB.who = new WeakMap(); NT.loT = -99; shownAt.length = 0; }
/** Tests only (the calm test's sampler is on the page): tag a pop-up's element with WHO made it — the first two
 *  modules on the call stack past the pop-up plumbing — so a test over its budget can name whose line tipped it. */
export function popSrc(el, src) {
    if (el && window.__calm) el.dataset.src = src != null ? src : srcNow();
}
function srcNow() {
    if (!window.__calm) return "";
    try {
        const out = [];
        for (const ln of String(new Error().stack).split("\n").slice(1)) {
            const m = /\/js\/([^\s)?]+?)(?:\?[^\s):]*)?:(\d+):\d+\)?\s*$/.exec(ln);
            if (!m || /^(hud|core\/ctx|main)\.js$/.test(m[1]) || /\/bubbles\.js$|roadevents\/common\.js$/.test(m[1]) || /\bsay\b/.test(ln) && /foot\/index\.js$/.test(m[1])) continue;
            out.push(m[1].replace(/^features\//, "") + ":" + m[2]);
            if (out.length >= 2) break;
        }
        return out.join(" ← ");
    } catch (e) { return ""; }
}
/** A toast's priority (see THE BUDGET above). */
function prioOf(text, cls, opts) {
    if (opts.prio) return opts.prio;
    if (/\bbig\b/.test(cls) || SPENT.test(text)) return 3;
    if (/\bred\b/.test(cls) || EARNED.test(text)) return 2;
    return 1;
}
/** Who else blocks pop-ups besides our own menu screens (core: the dialogue box). */
export function setPopupGate(fn) { NT.gate = fn; }
export function popupsBlocked() { return !!menu || !!NT.gate(); }

const NUMS = /\d[\d,]*(?:\.\d+)?/g;
const toastKey = (text, cls) => cls + "|" + text.replace(NUMS, "#");
/** The single, signed number in a toast ("+5 💰" → {sign: "+", n: 5, …}), else null. */
function signedNum(text) {
    if ((text.match(NUMS) || []).length !== 1) return null;
    const m = /([+\-−])\s?(\d[\d,]*)(?![\d.])/.exec(text);
    return m ? { sign: m[1], n: parseInt(m[2].replace(/,/g, ""), 10), at: m.index, len: m[0].length } : null;
}
function mergeText(oldT, newT) {
    const a = signedNum(oldT), b = signedNum(newT);
    if (!a || !b || (a.sign === "+") !== (b.sign === "+")) return null;
    return newT.slice(0, b.at) + b.sign + (a.n + b.n).toLocaleString("en-US") + newT.slice(b.at + b.len);
}
// a trailing reward ("… +25 💰", "−40 🪙", "+1 ⭐") is its own piece: never wrapped, never cut — the words before it may
// take two lines (ci/icons: "First time …" hid the +25 on an upright phone)
const AMT = /^([\s\S]*?\S)(\s+)([+\-−]\s?[\d,.]+\s?(?:💰|🪙|🟡|⭐|❤️|💵|coins?|stars?)?)$/u;
function paintToast(t) {
    t.el.className = "toast " + t.cls;
    const m = AMT.exec(t.text);
    if (m) {
        t.el.textContent = "";
        const tx = document.createElement("span"); tx.className = "tx"; tx.textContent = m[1].replace(/\s*·$/u, "") + m[2];      // (the amount has its own box: the dot before it hung there alone)
        const am = document.createElement("span"); am.className = "amt"; am.textContent = m[3];
        t.el.append(tx, am);
    } else {      // (one span: a toast is a flex row, so words around a drawn icon would each become a column of their own)
        t.el.textContent = "";
        const tx = document.createElement("span"); tx.className = "tx"; tx.textContent = t.text; t.el.append(tx);
    }
    if (t.n > 1 && !t.summed) { const c = document.createElement("span"); c.className = "ct"; c.textContent = "×" + t.n; t.el.appendChild(c); }
}

/** A small toast on the right edge. opts: { key (merge id), last: true (a switch she flips: only the last word counts — it replaces the one up, no ×2), merge: false (never merge), prio: 1 flavour | 2 | 3 must-see }. */
export function toast(text, cls = "", opts = {}) {
    text = String(text);
    if (text.indexOf("*") >= 0) { const pl = parseLine(text); if (pl.only) return; text = pl.text; }      // (🎬 a *stage direction* is never written on screen — core/showit.js)
    cls = cls || "";
    const key = opts.key || toastKey(text, cls);
    let prio = prioOf(text, cls, opts);
    if (menu && NT.inMenu) NT.inMenu(text, key, prio);
    if (opts.merge !== false) {
        const live = NT.toasts.find(t => t.key === key && !t.out);
        if (live) {
            const sum = opts.last ? "" : mergeText(live.text, text);
            live.summed = live.summed || !!sum;
            live.text = sum || text;
            live.n += opts.last ? 0 : 1;
            live.t = 0;
            paintToast(live);
            live.el.style.animation = "none"; void live.el.offsetWidth; live.el.style.animation = "";
            live.el.classList.add("bump");
            return;
        }
        const w = NT.waiting.find(t => t.key === key);
        if (w) { if (opts.last) { w.text = text; w.age = 0; return; } const sum = mergeText(w.text, text); w.summed = w.summed || !!sum; w.text = sum || text; w.age = 0; w.n++; return; }
    }
    const c = prio === 1 ? NT.calm() || {} : null;
    if (prio === 1 && c.acted) prio = 2;                  // the answer to a button she just pressed (🎥 camera, "not here") — always shows
    if (prio === 1) {
        // flavour: now or never — and not too often (much less with friends / strangers around)
        const up = NT.toasts.some(t => !t.out) || NT.waiting.length > 0;
        if (c.busy || c.call || c.line || up || c.foot && lastMinute() >= AMBIENT || popupsBlocked() || NT.now - NT.loT < (c.quiet ? GAP.quiet : GAP.normal) || (c.foot || c.drive) && NT.now - BUB.t < 4) { NT.dropped++; return; }
        NT.loT = NT.now;
        if (c.foot || c.drive) BUB.t = NT.now;       // (on foot a flavour toast — the weather, golden hour… — spends the street's speech turn too)
    }
    NT.waiting.push({ text, cls, key, n: 1, age: 0, summed: false, prio, src: srcNow() });
    pumpToasts();
}
/** Somebody whose screen is up over the HUD says it there (features/phone: "Lose the cops first!" was said behind the handset). fn(text, key, prio) */
export function setMenuToast(fn) { NT.inMenu = fn; }
/** Take a toast down early (its words stopped being true — e.g. the cops' "you're not hidden" once she IS hidden). */
export function dropToast(key) {
    for (let i = NT.waiting.length - 1; i >= 0; i--) if (NT.waiting[i].key === key) NT.waiting.splice(i, 1);
    for (const t of NT.toasts) if (t.key === key && !t.out) t.t = Math.max(t.t, t.life || TOAST_LIFE);
}
function pumpToasts() {
    if (popupsBlocked()) return;
    // (ci/artpass: a room's name plaque and a toast never share the screen — the plaque first, then the toast; a toast
    //  that waited behind it doesn't go stale for it)
    if (NT.waiting.length && (plaqueBusy() || counting())) { for (const w of NT.waiting) w.age = Math.min(w.age, 0.5); return; }
    const max = toastMax();
    while (NT.waiting.length && NT.toasts.filter(t => !t.out).length < max) {
        NT.waiting.sort((a, b) => b.prio - a.prio);
        const w = NT.waiting.shift();
        if (w.age > TOAST_STALE && w.prio < 3) continue;      // stale: the moment has passed
        const lo = w.prio === 1;
        const t = { el: document.createElement("div"), key: w.key, text: w.text, cls: w.cls + (lo ? " lo" : ""), n: w.n, summed: w.summed, t: 0, out: false, life: lo ? TOAST_LIFE_LO : TOAST_LIFE, prio: w.prio };
        NT.shown++; popCount();
        if (w.prio >= 2 && !EARNED.test(w.text) && !SPENT.test(w.text)) ui("toast");      // (money has the wallet's own sound)
        popSrc(t.el, w.src);
        paintToast(t);
        el.toasts.appendChild(t.el); toastsClear();
        NT.toasts.push(t);
    }
}

/** A banner: compact under the trip bar while driving / walking, centre stage elsewhere.
 *  ms ≤ 0 → stays until hideBanner(). opts: { prio: 1 | 2 | 3, key }. */
export function banner(html, ms = 2200, opts = {}) {
    // (a place's title card — JFK, a rest area, a town's welcome — goes on the road sign at the top, never a second card
    //  under it: ci/exitsign. Only while playing / walking; centre stage elsewhere, as before.)
    if (opts.sign && signShows()) { placeSign(html, ms); return; }
    const b = { html, ms, prio: opts.prio || 1, key: opts.key || "", age: 0, t: 0, src: srcNow(), side: !!opts.sign };
    if (NT.cur && b.key && NT.cur.key === b.key && !popupsBlocked()) { showBanner(b); return; }
    const qi = b.key ? NT.bq.findIndex(x => x.key === b.key) : -1;
    if (qi >= 0) NT.bq.splice(qi, 1);
    NT.bq.push(b);
    NT.bq.sort((x, y) => y.prio - x.prio);       // stable sort: FIFO within a priority
    if (NT.bq.length > 4) NT.bq.length = 4;
    pumpBanners();
}
/** Tucked under the chips (free driving / walking — and inside a room: its title + hint chips sit centre stage, a
 *  full banner there drew under them for its first seconds on a phone) or centre stage (a countdown, a cutscene…). */
const bannerCompact = () => document.body.classList.contains("in-play") || document.body.classList.contains("lulu-interior");
// (ci/lookpass2-banner: a place's title card that couldn't go on the road sign — a town's WELCOME while the sign is folded
//  under a chip — sat mid-screen on a phone held sideways, right over the town's own 3D welcome sign at the kerb.
//  Sideways on a touch screen it docks top-left under the hearts instead: the road ahead — the sign's on its right — stays
//  clear. Upright it already carries on the left column.)
const sideDock = () => document.body.classList.contains("touch") && innerWidth > innerHeight;
function placeBanner(b) {
    // While driving / walking it tucks under the trip bar (top of the "center" slot) so it
    // never covers the road; elsewhere (countdown, wrecked, interiors…) it stays centre stage.
    const compact = bannerCompact(), side = compact && !!(b && b.side) && sideDock();
    const home = side ? el.hud : compact ? hudSlot("center") : el.hud;
    if (el.banner.parentNode !== home) { if (compact && !side) home.prepend(el.banner); else home.insertBefore(el.banner, el.padHint); }
    el.banner.classList.toggle("compact", compact);
    el.banner.classList.toggle("side", side);
    // (docked: just under the hearts + coins, however they wrap — two rows on a small phone)
    if (side) { const tl = document.querySelector("#hud .hud-tl"), hb = el.hud.getBoundingClientRect(), r = tl && tl.getBoundingClientRect(); el.banner.style.top = r && r.height ? Math.round(r.bottom - hb.top + 8) + "px" : ""; }
    else el.banner.style.top = "";
}
function showBanner(b) {
    b.t = 0;
    NT.cur = b;
    placeBanner(b);
    el.banner.innerHTML = b.html;
    popSrc(el.banner, b.src);
    el.banner.classList.remove("hidden", "held");
    el.banner.style.animation = "none"; void el.banner.offsetWidth; el.banner.style.animation = "";
    if (el.banner.classList.contains("compact")) fitHud();      // (ducks under the chips from its first frame)
    // (ci/artpass: the title stays; its joke line — "food · gas · restrooms · regret" — is dropped when it would wrap or be
    //  cut off on this screen, never two ragged lines)
    el.banner.classList.remove("no-sub");
    const sm = el.banner.querySelector("small");
    if (sm) requestAnimationFrame(() => { if (NT.cur !== b) return; const r = sm.getBoundingClientRect(), lh = parseFloat(getComputedStyle(sm).lineHeight) || parseFloat(getComputedStyle(sm).fontSize) * 1.3;
        if (sm.scrollWidth > sm.clientWidth + 1 || r.height > lh * 1.5) el.banner.classList.add("no-sub"); });
}
function pumpBanners() {
    const blocked = popupsBlocked();
    el.banner.classList.toggle("held", blocked && !!NT.cur);
    if (blocked) return;
    while (NT.bq.length) {
        const nx = NT.bq[0];
        if (nx.age > (nx.prio >= 2 ? 6 : 3)) { NT.bq.shift(); continue; }        // stale
        if (nx.prio === 1 && compact() && (NT.calm() || {}).call) break;      // a phone call is up: flavour waits (or goes stale)
        const cur = NT.cur;
        if (!cur || nx.prio > cur.prio || (nx.prio === cur.prio && cur.t >= MIN_SHOW)) { NT.bq.shift(); showBanner(nx); popCount(); }
        break;
    }
}
/** Forget the queued banners that match (+ the one on screen): a place's banners don't follow her through a door —
 *  the town's WELCOME popping up in the shop she walked into, the pizza shop's title in Borough Hall. */
export function dropBanners(match = () => true) {
    for (let i = NT.bq.length - 1; i >= 0; i--) if (match(NT.bq[i])) NT.bq.splice(i, 1);
    if (NT.cur && match(NT.cur)) hideBanner();
}
export function hideBanner() {
    NT.cur = null;
    el.banner.classList.add("hidden");
    pumpBanners();
}
/** A fresh start (new run): forget queued banners / waiting toasts and the current banner. */
export function clearNotices() {
    SG.place = null;            // ("WELCOME TO MANHATTAN" hung over her own porch: quit there, PLAY at home)
    NT.bq.length = 0;
    NT.waiting.length = 0;
    NT.cur = null;
    el.banner.classList.add("hidden");
}
/** What's on screen / waiting (tests, features). */
export function notifyState() {
    return {
        toasts: NT.toasts.filter(t => !t.out).map(t => ({ text: t.text, n: t.n, cls: t.cls, prio: t.prio })), waiting: NT.waiting.map(w => w.text),
        dropped: NT.dropped, shown: NT.shown,
        banner: NT.cur ? { text: el.banner.textContent, prio: NT.cur.prio, key: NT.cur.key, held: el.banner.classList.contains("held") } : null,
        queued: NT.bq.map(b => ({ html: b.html, prio: b.prio, key: b.key })),
    };
}

/** Every game step (app.js): ages toasts and banners and lets queued ones through. */
export function notifyTick(dt) {
    NT.now += dt;
    for (const t of NT.toasts) {
        t.t += dt;
        if (!t.out && t.t >= (t.life || TOAST_LIFE)) { t.out = true; t.el.classList.add("out"); }
    }
    for (let i = NT.toasts.length - 1; i >= 0; i--) {
        const t = NT.toasts[i];
        if (t.out && t.t >= (t.life || TOAST_LIFE) + 0.35) { t.el.remove(); NT.toasts.splice(i, 1); }
    }
    for (const w of NT.waiting) w.age += dt;
    pumpToasts();
    const cur = NT.cur;
    if (cur) {
        cur.t += dt;
        if (cur.ms > 0 && cur.t >= cur.ms / 1000) { NT.cur = null; el.banner.classList.add("hidden"); }
        // driving started / stopped under a banner (GO!) → move it to the right place
        else if (el.banner.classList.contains("compact") !== bannerCompact()) placeBanner(NT.cur);
    }
    for (const b of NT.bq) b.age += dt;
    pumpBanners();
    if ((FIT.t -= dt) <= 0) { FIT.t = 0.2; fitHud(); if (afterFit) { try { afterFit(); } catch (e) { console.error("[hud] after fit", e); } } }
}

// ── keep clear (ci/hudfit) ───────────────────────────────────────────────
// A few HUD pieces have no fixed room: what sits around them depends on the screen and on what else is up (the
// pills wrap, a chip grows a line, a phone text arrives). ~5× a second each is nudged — only as far as it
// must — off the pieces it would sit on: the feature stacks under the pills, the "center" stack (the WELCOME
// banner, task chips) under the trip bar + the left / right chips, the ✋ prompt and the controller's hint up
// off the speedo / the touch buttons / each other. The nudge is the CSS `translate` property (`data-fit-dy`), so it
// never fights a piece's own transform / animation. ⏭ SKIP does the same (core/skip.js).
const FIT = { t: 0 };
const shownEl = e => { if (!e.offsetParent && getComputedStyle(e).position !== "fixed") return false;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || e.classList.contains("hidden")) return false;
    const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
/** Nudge `e` down (dir 1) / up (dir -1) just far enough to clear every shown piece matching `avoid`. */
export function keepClear(e, avoid, dir = 1, gap = 6) {
    if (!e) return 0;
    const cur = +e.dataset.fitDy || 0;
    let r = e.getBoundingClientRect();
    if (e.classList.contains("hud-slot")) {          // a stack: what's IN it (it may be wider than its pieces)
        let u = null;
        for (const c of e.children) { if (!shownEl(c)) continue; const q = c.getBoundingClientRect();
            u = u ? { left: Math.min(u.left, q.left), right: Math.max(u.right, q.right), top: Math.min(u.top, q.top), bottom: Math.max(u.bottom, q.bottom) } : q; }
        r = u ? { left: u.left, right: u.right, top: u.top, bottom: u.bottom, width: u.right - u.left, height: u.bottom - u.top } : { width: 0, height: 0 };
    }
    let dy = 0;
    if (r.width > 2 && r.height > 2 && !el.hud.classList.contains("hidden")) {
        const top = r.top - cur, bot = r.bottom - cur, obs = [];
        for (const sel of avoid) for (const o of document.querySelectorAll(sel)) if (!e.contains(o) && !o.contains(e) && shownEl(o)) obs.push(o.getBoundingClientRect());
        for (let k = 0; k < 8; k++) {
            let moved = false;
            for (const o of obs) {
                if (Math.min(r.right, o.right) - Math.max(r.left, o.left) <= 2) continue;
                if (Math.min(bot + dy, o.bottom + gap) - Math.max(top + dy, o.top - gap) <= 0) continue;
                const n = dir > 0 ? o.bottom + gap - top : o.top - gap - bot;
                if (dir > 0 ? n > dy : n < dy) { dy = n; moved = true; }
            }
            if (!moved) break;
        }
        dy = Math.max(-top, Math.min(innerHeight - bot, dy));      // never off the screen
    }
    dy = Math.round(dy);
    if (dy !== cur) { e.dataset.fitDy = dy; e.style.translate = dy ? `0 ${dy}px` : ""; }
    return dy;
}
const TOPS = ["#hud .hud-tl .pill", "#hud .hud-top", "#pauseBtn", "#phoneBtn", "#radioBtn", "#voiceBtn", "#objLine.phone:not(.empty)"];
// (a piece marked data-fit="self" keeps clear of the centre stack on its own on a wide screen — hustle's 📻 ticker
// steps down the right column — so there the centre doesn't also duck under it: two pieces each dodging the other
// would chase each other down the screen. On a screen held upright the centre stack carries on under BOTH columns
// and such pieces stay put — PORTRAIT, the same test they make.)
const SIDES = ["#slot-left > *", "#slot-right > *"];
const SIDES_WIDE = ["#slot-left > *:not([data-fit=self])", "#slot-right > *:not([data-fit=self])"];
export const PORTRAIT = matchMedia("(max-aspect-ratio: 1/1)");
const BOTTOM = ["#hud .hud-br .speedo", "#touch .tbtn", "#stickBase", "#touchExtra > *"];
// ── THE PLAY HUD'S LAYOUT CONTRACT (ci/hud, 2026-11-26) ─────────────────────────────────────────────────────────
// The owner's friend's Android, upright, on the highway: a 2× coins pill + a chase + a robbery to foil + a
// timed delivery + their meters, each a full-size chip of its own — the road and Lulu's car under them. So:
//   • a TOP BAND (hearts, coins, the 📱 phone) and a BOTTOM BAND (the touch controls), as before;
//   • ONE OBJECTIVE LINE right under the top band: what matters most right now, by a fixed priority (OBJ: a chase >
//     a timed job > a mission / a robbery to foil > an errand > a town's street name (trip) > a bonus > info). Everything else that's on
//     folds into a small icon BADGE on that same line (a tap shows it for a few seconds; the 📱 has the detail).
//     Its meters live inside its line. On a phone that is the only full chip (a tablet 2, a big screen / TV 3, one
//     compact line each, at the top of the centre stack);
//   • on a phone the trip bar IS the line's quiet default: it shows only while nothing else is the objective;
//   • a CLEAR WINDOW around the car and the road ahead (clearWindow(), screen fractions) where no persistent HUD sits;
//   • no piece on another or on a touch button, no text cut off with "…" (a long line shrinks a little, then wraps).
// A feature keeps building its own chip and registers it ONCE, after putting it in its slot:
//   H.objective(el, { prio: H.OBJ.timed, icon: "🥔", badge: ".tm" })      (badge: a selector / fn → a short text;
//                                                                          false = no badge when folded)
// Test: scripts/tests3d/hudworst.js (every chip at once, 12 screen sizes) + hudfit.js; calm counts the full chips.
export const OBJ = { chase: 50, timed: 40, mission: 30, errand: 20, trip: 9, bonus: 5, info: 2 };
const OB = { list: [], seq: 0, line: null, main: null, badges: null, pin: null, pinT: 0, phone: false, full: 0, dirty: false, tripP: 0, tripWins: false };
/** How much the trip bar matters now (app.js, from ctx.trip.prio): 0 on the open road (just where the next exit is), 9 a town's
 *  street name, a story leg / the Shabbos countdown more. On a phone it's shown when nothing outranks it. */
export function tripPrio(p) { OB.tripP = p || 0; }
/** Phones (either way up): one objective; a tablet two; a big screen / TV three. */
export const phoneHud = () => innerWidth <= 600 || innerHeight <= 520;
const maxFull = () => phoneHud() ? 1 : innerWidth * innerHeight >= 1280 * 700 ? 3 : 2;
/** The clear window around the car and the road ahead, as screen fractions — no persistent HUD in it, ever. */
export function clearWindow() {
    return innerWidth > innerHeight ? { x0: 0.3, x1: 0.7, y0: 0.4, y1: 1 } : { x0: 0.26, x1: 0.74, y0: 0.36, y1: 0.68 };
}
// ── THE SAFE AREA FOR A WORLD SPEECH BUBBLE (ci/polish1) — one rule for every bubble pinned to someone in the world (on
// foot, in a room, in court, at the wheel): whole on the screen with a side gutter, BELOW the hearts / coins / 📱 / the
// objective line, ABOVE the ✋ prompt, the thumbs' buttons and the line box.
/** The mini-map (features/minimap) or its small button: it gives way to every HUD piece by itself; words over somebody's head and the news keep off it. */
const MINIMAP = "#minimap.on:not(.fold) .mm-face, #minimap.on.fold .mm-open";
const BUB_SEL = ["#hud .hud-tl .pill", ".mhands .who", "#banner:not(.hidden):not(.held)", "#pauseBtn", "#phoneBtn", "#radioBtn", "#voiceBtn", "#unstuckPause.on", "#skipBtn.show", ".int-chip", MINIMAP, "#objLine:not(.empty) .obj-main > *", "#objLine .obj-badge", "#slot-center > *:not(#banner):not(#objLine)", "#slot-bottom .prompt", "#touch .tbtn", "#touch #stickBase", "#touchExtra button", "#dialog .box", "#pianoTop", "#footWed.on .ttl", "#footWed.on .pz", "#footWed.on .prm" /* (the wedding has a title, a pause button and a prompt of its own) */];
let bubAt = -1e9, bubRects = [], bubNews = [];
/** The HUD pieces a bubble keeps off, in px ({ left, right, top, bottom }) — read at most every 0.4 s. */
export function hudRects() {
    const now = performance.now();
    if (now - bubAt < 400 && now >= bubAt) return bubRects;
    bubAt = now; bubRects = []; readEdges();
    const room = document.body.classList.contains("lulu-interior");
    for (const sel of ["#slot-left .jtext", "#tripLabel", ...BUB_SEL]) for (const e of document.querySelectorAll(sel)) {
        if (room && e.id === "tripLabel") continue;          // (the road sign: a driver's words lay on "Brooklyn 1.9 mi". A room's plaque steps aside by itself)
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const cs = getComputedStyle(e);
        if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) continue;
        bubRects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, card: e.classList.contains("jtext") });
    }
    // (the news lines, for bubbleSpot alone: the rooms have a rule of their own for them, interiors/fx.js)
    bubNews = []; for (const e of document.querySelectorAll("#toasts .toast")) { const r = e.getBoundingClientRect(); if (r.width && r.height && r.bottom > 0) bubNews.push(r); }
    return bubRects;
}
/** A real iPhone's edges in px (its camera, held sideways at the left or the right; the home bar): words over somebody's head slid under the camera. */
const edges = { l: 0, r: 0, t: 0, b: 0 }; let edgeEl = null;
/** Those edges right now, for a layout that is worked out in px (false: as last read, for every frame). */
export function phoneEdges(now = true) { if (now || !edgeEl) readEdges(); return edges; }
addEventListener("resize", () => { bubAt = -1e9; });          // (the phone turned: read everything again)
function readEdges() {
    if (!edgeEl) { edgeEl = document.createElement("div"); edgeEl.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)"; document.body.appendChild(edgeEl); }
    const c = getComputedStyle(edgeEl); edges.t = parseFloat(c.paddingTop) || 0; edges.r = parseFloat(c.paddingRight) || 0; edges.b = parseFloat(c.paddingBottom) || 0; edges.l = parseFloat(c.paddingLeft) || 0;
}
/** Keep a bubble (w × h px; x = its centre, y = its BOTTOM edge, where the tail starts) inside the safe area → { x, y }.
 *  A piece of the top band it would sit under pushes it down below that piece; the prompt / the buttons / the line box
 *  push it up; the top wins when there is no room for both. tail: the px its tail hangs under y. */
export function bubbleSpot(x, y, w, h, tail = 10) {
    const W = innerWidth, Hh = innerHeight, g = 8, hw = Math.min(w / 2, W / 2 - g);
    const R = hudRects(), E = edges, lo = hw + Math.max(g, E.l), hi = W - hw - Math.max(g, E.r);
    x = lo < hi ? Math.max(lo, Math.min(hi, x)) : W / 2;
    let top = Math.max(g, E.t), bot = Hh - Math.max(g, E.b) - tail;
    // (a text that came in stands at the left: beside it where there's room, its tail still at the speaker. "Where…" ended under somebody's "Spoons!")
    for (const r of R) if (r.card && r.right > x - hw - 4 && r.left < x + hw && y > r.top && y - h < r.bottom + 4) { const q = r.right + hw + 6; if (q <= hi && q - x < hw * 1.2) x = q; }
    for (const r of R) {
        if (r.right < x - hw - 4 || r.left > x + hw + 4) continue;
        if ((r.top + r.bottom) / 2 < Hh * 0.5) { if (r.bottom + 6 > top && y - h < r.bottom + 6) top = r.bottom + 6; }
        else if (r.top - tail - 4 < bot && y + tail > r.top - 4) bot = r.top - tail - 4;
    }
    // (news: the hospital's bill, "your car is sold", a cop's warning lay under somebody's words. Over it where there's room, else under it)
    for (const r of bubNews) {
        const at = Math.max(top + h, Math.min(bot, y));
        if (r.right < x - hw - 4 || r.left > x + hw + 4 || at - h > r.bottom + 4 || at + tail < r.top - 4) continue;
        const over = r.top - tail - 4; if (over - h >= top && at - over < r.bottom + 6 + h - at + 40) bot = Math.min(bot, over); else top = Math.max(top, r.bottom + 6);
    }
    return { x, y: Math.max(top + h, Math.min(bot, y)) };
}
/** (ci/polish5) How far (px) a world bubble's tail slides off its middle toward its speaker, dx px from the bubble's
 *  centre: kept 24 px inside its rounded corners (radius 16 + the tail's half-width 8); whole pixels (no restyle for
 *  sub-pixel drift). A bubble kept on screen at a corner or slid off the HUD sits beside its speaker — its tail still
 *  points at them. */
export function tailShift(dx, hw) { const lim = Math.max(0, hw - 24); return Math.round(Math.max(-lim, Math.min(lim, dx))); }
/** Is the screen point (px) inside the clear window? */
export function inClearWindow(x, y) { const c = clearWindow(); return x > c.x0 * innerWidth && x < c.x1 * innerWidth && y > c.y0 * innerHeight && y < c.y1 * innerHeight; }
/** A phone's spot for Lulu's speech bubble (w × h px), OUTSIDE the clear window: the left column, under the top band,
 *  the objective line and the left stack. → { x, y } (top-left), null = no room right now (don't show it), undefined =
 *  not a phone (place it as you like). banter's bubbles ask it. */
export function dockSpot(w, h) {
    if (!phoneHud() || el.hud.classList.contains("hidden")) return undefined;
    const tl = document.querySelector("#hud .hud-tl"), lx = tl ? Math.max(12, Math.min(80, tl.getBoundingClientRect().left)) : 12;          // (where the hearts start: past an iPhone's camera, held sideways)
    const W = innerWidth, Hh = innerHeight, x = Math.max(12, Math.min(W - w - 12, lx)), c = clearWindow();
    let top = 12;
    for (const sel of ["#hud .hud-tl .pill", "#pauseBtn", "#phoneBtn", "#radioBtn", "#voiceBtn", MINIMAP, "#objLine.phone:not(.empty)", "#hud .hud-top", "#slot-left > *", "#slot-right > *", "#slot-center > *:not(#banner)", "#banner:not(.hidden):not(.held)"])      // (ci/artpass: + a place's title banner — her line sat on the rest area's)
        for (const o of document.querySelectorAll(sel)) { if (!shownEl(o)) continue; const r = o.getBoundingClientRect(); if (r.left < x + w + 6 && r.right > x - 6) top = Math.max(top, r.bottom + 8); }
    let bottom = W > Hh ? Hh : c.y0 * Hh;                       // upright: above the window; on its side: the left column
    for (const sel of ["#stickBase", "#touchExtra > *", "#touch .tbtn", "#metaTutBox > *"]) for (const o of document.querySelectorAll(sel)) {
        if (!shownEl(o)) continue; const r = o.getBoundingClientRect(); if (r.left < x + w + 6 && r.right > x - 6 && r.bottom > top) bottom = Math.min(bottom, r.top - 6); }      // (r.top > top: with a tall left stack the stick was no longer in the way, and her line lay on it)
    if (W > Hh && x + w > c.x0 * W) return null;                 // (too wide for the left column)
    return top + h <= bottom ? { x, y: Math.round(top) } : null;
}
/** Register a chip as an objective (call once, after it's in its slot; a re-created chip registers again). */
export function objective(e, opts = {}) {
    if (!e) return e;
    let o = OB.list.find(x => x.el === e);
    if (!o) { o = { el: e, seq: OB.seq++, badge: null }; OB.list.push(o); }
    o.prio = opts.prio != null ? opts.prio : OBJ.mission;
    o.icon = opts.icon || "";
    o.at = typeof opts.at === "function" ? opts.at : null;      // (→ { x, z }: which way it is, as a small arrow beside the distance — aimTick)
    o.short = opts.badge !== undefined ? opts.badge : null;
    o.home = opts.home ? hudSlot(opts.home) : e.parentElement && e.parentElement !== OB.main ? e.parentElement : o.home || hudSlot("center");
    e.dataset.obj = opts.id || String(e.className || "chip").split(" ")[0];
    // 🫳 PUT IT AWAY (ci/hudaway): anything below a timed job can be put away — a chase / a timer she started is never hidden
    o.away = opts.away === false ? false : opts.away && typeof opts.away === "object" ? opts.away : opts.away === true || o.prio < OBJ.timed;
    o.label = opts.label || o.label || "";
    e.classList.toggle("obj-canaway", !!o.away);
    if (o.away && !e.dataset.awayBound) {
        e.dataset.awayBound = 1;
        e.addEventListener("pointerdown", ev => {
            // (a chip whose own tap DOES something says so with the class "tap": "tap to join" put the invitation away instead, before the tap got there)
            if (e.parentElement !== OB.main || e.classList.contains("tap") || (ev.target.closest && ev.target.closest("button, a, input, .nav"))) return;
            ev.preventDefault(); ev.stopPropagation(); putAwayObj(o, true);
        });
    }
    OB.dirty = true;
    // (a chip that turns on / changes between two layout passes is placed at once — never a moment full-size in its slot)
    if (!OB.mo && typeof MutationObserver === "function") OB.mo = new MutationObserver(() => { if (!OB.q) { OB.q = true; queueMicrotask(() => { OB.q = false; if (!el.hud.classList.contains("hidden")) layoutObjectives(); }); } });
    if (OB.mo) OB.mo.observe(e, { childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
    return e;
}
// ── 🫳 PUT IT AWAY (ci/hudaway — the owner 2026-12-06: "the player may not want to do imas list or xyz yet it's there on the
// screen and seems impossible to remove"). THE ONE GESTURE for every persistent line on the objective line:
//   • a tap / click on the chip (it wears a small drawn tuck mark) folds it into the 📱 — gone from the screen;
//   • a controller / keyboard: 📱 › Messages › "On my screen" lists every line that can go, each a Put away / Show button;
//   • it comes back from that same 📱 row. Nothing re-shows it on its own; it is away for as long as it stays on: when its cause ends
//     (the chip goes quiet) the next one is news.
//   • never: a chase / a timed job (prio ≥ OBJ.timed) or a chip registered { away: false } — the urgent stays.
/** Is this chip put away right now? */
const isAwayObj = o => !!(o.away && o.tucked);
function putAwayObj(o, fly) {
    if (!o || !o.away) return false;
    if (fly && o.el.isConnected) foldToPhone(o.el);
    o.tucked = true;
    try { ui("close"); } catch (e) { /* no sound */ }
    OB.dirty = true; layoutObjectives();
    return true;
}
/** The chip folds up into the 📱 button (show where it went: no words, no pop-up). */
function foldToPhone(e) {
    const ph = document.getElementById("phoneBtn"), r = e.getBoundingClientRect();
    if (!r.width || typeof e.cloneNode !== "function") return;
    const g = e.cloneNode(true);
    g.removeAttribute("data-obj"); g.classList.add("obj-ghost"); g.classList.remove("obj-canaway");
    Object.assign(g.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", margin: "0", zIndex: 40, pointerEvents: "none", transformOrigin: "50% 50%" });
    el.hud.appendChild(g);
    const p = ph && shownEl(ph) ? ph.getBoundingClientRect() : { left: innerWidth - 40, top: 12, width: 24, height: 24 };
    const dx = p.left + p.width / 2 - (r.left + r.width / 2), dy = p.top + p.height / 2 - (r.top + r.height / 2);
    requestAnimationFrame(() => { g.style.transition = "transform .42s cubic-bezier(.5,0,.75,.4), opacity .42s ease-in"; g.style.transform = `translate(${dx}px, ${dy}px) scale(.12)`; g.style.opacity = "0.2"; });
    setTimeout(() => { g.remove(); if (ph) { ph.classList.remove("obj-got"); void ph.offsetWidth; ph.classList.add("obj-got"); setTimeout(() => ph.classList.remove("obj-got"), 700); } }, 440);
}
const findObj = id => OB.list.find(o => o.el.isConnected && o.el.dataset.obj === id);
/** Put a line away by its id (📱, tests). */
export function putAway(id) { const o = findObj(id); return o ? putAwayObj(o, false) : false; }
/** Bring a put-away line back (📱 "Show"). */
export function showAgain(id) {
    let any = false;
    for (const o of OB.list) if (o.el.dataset.obj === id && o.tucked) { o.tucked = false; any = true; }
    OB.dirty = true; if (!el.hud.classList.contains("hidden")) layoutObjectives();
    return any;
}
/** Is the line with this id put away? */
export function isAway(id) { const o = findObj(id); return !!o && isAwayObj(o); }
/** Every line that can be put away and is on now or put away now: [{ id, label, away }] — the 📱's "On my screen" row. */
export function awayList() {
    const out = [];
    for (const o of OB.list) {
        if (!o.away || !o.el.isConnected || out.some(x => x.id === o.el.dataset.obj)) continue;
        const away = isAwayObj(o);
        if (!away && !objActive(o.el)) continue;
        // (its pieces are apart on the screen, by their own margins: glued together they read "THE NOSH PIT0.3 mi")
        const bits = [], W = document.createTreeWalker(o.el, NodeFilter.SHOW_TEXT); for (let n; (n = W.nextNode());) bits.push(n.data);
        const txt = bits.join(" ").replace(/\s+/g, " ").replace(/ ([,.:!?)\/])/g, "$1").trim(), icon = o.icon || ((txt.match(EMOJI) || [""])[0]);
        out.push({ id: o.el.dataset.obj, label: o.label || (icon && txt.startsWith(icon) ? txt.slice(icon.length).trim() : txt).slice(0, 40), icon, away });
    }
    return out;
}
/** What the line shows now: { main: [ids], badges: [ids], away: [ids], phone } (tests, calm). */
export function objectives() {
    const ids = l => l.map(o => o.el.dataset.obj);
    const act = OB.list.filter(o => o.el.isConnected && !o.el.classList.contains("obj-folded") && !o.el.classList.contains("obj-away") && objActive(o.el));
    return { main: ids(act), badges: ids(OB.list.filter(o => o.el.isConnected && o.el.classList.contains("obj-folded"))), away: ids(OB.list.filter(o => o.el.isConnected && o.el.classList.contains("obj-away"))), phone: OB.phone, full: OB.full };
}
function objLine() {
    if (OB.line) return OB.line;
    const l = OB.line = document.createElement("div");
    l.id = "objLine";
    l.className = "empty";
    l.innerHTML = `<div class="obj-main"></div><div class="obj-badges"></div>`;
    OB.main = l.firstChild; OB.badges = l.lastChild;
    el.hud.appendChild(l);
    return l;
}
function objActive(e) {
    if (!e.isConnected || e.classList.contains("hidden")) return false;
    for (let n = e; n && n !== el.hud; n = n.parentElement) if (!(n === e && e.classList.contains("obj-away")) && getComputedStyle(n).display === "none") return false;
    return !!e.textContent.trim();
}
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u;
function badgeHtml(o, words) {
    const ic = o.icon || ((o.el.textContent.match(EMOJI) || [""])[0]) || "•";
    let t = "";
    if (words) try { t = typeof o.short === "function" ? o.short(o.el) : o.short ? (o.el.querySelector(o.short) || {}).textContent || "" : ""; } catch (err) { t = ""; }
    t = String(t || "").replace(/[^\p{L}\p{N}:/×.]/gu, "").slice(0, 6);
    return `${ic}${t ? `<small>${t.replace(/[&<]/g, c => c === "&" ? "&amp;" : "&lt;")}</small>` : ""}`;
}
/** ci/artpass — the objective line is ONE line, its distance a small chip: whatever feature wrote the chip ("… · 53 m",
 *  "· 1.2 mi back", "· here!"), the trailing distance is lifted into `.obj-dist` (the " · " kept as hidden text, so
 *  textContent is unchanged). Re-run on every layout; a chip a feature rewrites is simply wrapped again. */
const DIST = /(\s·\s)((?:\d[\d.,]*\s?(?:mi|m|km|ft)(?:\s(?:back|ahead|away))?)|here!)\s*$/u;
function distChips(root) {
    if (!root) return;
    for (const chip of root.children) {
        if (chip.querySelector(".obj-dist")) continue;
        const w = document.createTreeWalker(chip, NodeFilter.SHOW_TEXT);
        let last = null;
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim() && !(n.parentElement && n.parentElement.closest(".ic-vh, .vh"))) last = n;
        if (!last) continue;
        const m = DIST.exec(last.data);
        if (!m) continue;
        const rest = last.splitText(m.index);
        const sep = document.createElement("span"); sep.className = "ic-vh"; sep.textContent = m[1];
        const d = document.createElement("span"); d.className = "obj-dist"; d.textContent = m[2];
        rest.parentNode.insertBefore(sep, rest); rest.parentNode.insertBefore(d, rest); rest.remove();
    }
}
/** ➤ WHICH WAY (ci/polish-connect): "the Grosses' door · 87 m" said how far and never where, on a clock. A line registered with `at`
 *  turns a small arrow beside its distance: up = the way the lens looks. Every game step (app.js); written only when it turns. */
export function aimTick(cam, me) {
    if (!OB.main || !cam || !me) return;
    const e = cam.matrixWorld.elements, yaw = Math.atan2(-e[8], -e[10]);
    for (const o of OB.list) {
        if (!o.at || o.el.parentElement !== OB.main) continue;
        let q = null; try { q = o.at(); } catch (err) { q = null; }
        const dx = q ? q.x - me.x : 0, dz = q ? q.z - me.z : 0, on = !!q && Math.hypot(dx, dz) > 6;
        if (on !== !!o.aim) { o.aim = on; o.deg = null; o.el.classList.toggle("obj-aim", on); }
        if (!on) continue;
        const a = yaw - Math.atan2(dx, dz), deg = Math.round(Math.atan2(Math.sin(a), Math.cos(a)) * 180 / Math.PI / 5) * 5;
        if (deg !== o.deg) { o.deg = deg; o.el.style.setProperty("--aim", deg + "deg"); }
    }
}
/** Where the line at the top sends her, if it says where: { x, z, prio, id } (reused) | null (the mini-map's way there). */
const _obAt = { x: 0, z: 0, prio: 0, id: "" };
export function objectiveAt() {
    let best = null, q = null;
    for (const o of OB.list) { if (!o.at || (best && best.prio >= o.prio) || o.el.parentElement !== OB.main || !o.el.textContent) continue; let p = null; try { p = o.at(); } catch (e) { p = null; } if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) { best = o; q = p; } }
    if (!best) return null; _obAt.x = q.x; _obAt.z = q.z; _obAt.prio = best.prio; _obAt.id = best.el.dataset.obj; return _obAt;
}
/** Place the objectives: the top one(s) full, the rest folded to badges; on a phone, the line under the top band. */
function layoutObjectives() {
    const line = objLine();
    OB.list = OB.list.filter(o => o.el.isConnected || o.el.parentElement === OB.main);
    for (const o of OB.list) if (!o.el.isConnected) o.dead = true;
    OB.list = OB.list.filter(o => !o.dead);
    const phone = OB.phone = phoneHud();
    for (const o of OB.list) o.el.classList.remove("obj-folded");
    // (a chip that went quiet goes home first, so its own "hidden" rules are the ones that count)
    for (const o of OB.list) if (o.el.parentElement === OB.main && !objActive(o.el) && o.home && o.home.isConnected) o.home.appendChild(o.el);
    // 🫳 put away: off the line, out of sight in its own slot; forgotten once it goes quiet
    for (const o of OB.list) {
        const on = objActive(o.el);
        if (o.tucked && !on) o.tucked = false;
        const away = on && isAwayObj(o);
        o.el.classList.toggle("obj-away", away);
        if (away && o.el.parentElement === OB.main && o.home && o.home.isConnected) o.home.appendChild(o.el);
    }
    const act = OB.list.filter(o => objActive(o.el) && !o.el.classList.contains("obj-away")).sort((a, b) => b.prio - a.prio || a.seq - b.seq);
    if (OB.pin && (!act.includes(OB.pin) || NT.now > OB.pinT)) OB.pin = null;
    if (OB.pin) { act.splice(act.indexOf(OB.pin), 1); act.unshift(OB.pin); }
    const tripWins = OB.tripWins = phone && !OB.pin && act.length > 0 && act[0].prio <= OB.tripP;
    const n = tripWins ? 0 : maxFull(), full = act.slice(0, n), folded = act.slice(n);
    OB.full = full.length;
    for (const o of act) {
        const want = full.includes(o) ? OB.main : o.home;
        if (want && want.isConnected && o.el.parentElement !== want) want.appendChild(o.el);
        if (folded.includes(o)) o.el.classList.add("obj-folded");
    }
    // the badges: one small button each, in priority order (a tap shows that chip for a few seconds)
    const keep = new Set();
    for (const o of folded) {
        if (o.short === false) continue;      // (info that's only worth a full line: no badge)
        if (!o.badge) { const b = o.badge = document.createElement("button"); b.className = "obj-badge"; b.type = "button";
            b.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); OB.pin = o; OB.pinT = NT.now + 5; OB.dirty = true; layoutObjectives(); }); }
        const h = badgeHtml(o, folded.indexOf(o) < (OB.phone && innerWidth < 500 ? 2 : 4));      // (a number on the first few: the rest just their icon)
        if (o.badge.dataset.h !== h) { o.badge.dataset.h = h; o.badge.innerHTML = h; }
        OB.badges.appendChild(o.badge);
        keep.add(o.badge);
    }
    for (const b of [...OB.badges.children]) if (!keep.has(b)) b.remove();
    for (const o of OB.list) if (o.badge && !keep.has(o.badge)) o.badge = null;
    // where the line lives: on a phone its own spot under the top band; elsewhere the top of the centre stack
    const home = phone ? el.hud : hudSlot("center");
    if (line.parentElement !== home) { if (phone) home.appendChild(line); else home.prepend(line); }
    line.classList.toggle("phone", phone);
    line.classList.toggle("empty", !full.length && !keep.size);
    line.classList.toggle("only-badges", !full.length);
    // (the line's chips in priority order)
    full.forEach((o, i) => { if (OB.main.children[i] !== o.el) OB.main.insertBefore(o.el, OB.main.children[i] || null); });
    // on a phone the trip bar is the line's quiet default
    const trip = document.querySelector("#hud .hud-top");
    if (trip) trip.classList.toggle("obj-folded", phone && full.length > 0);
    line.classList.toggle("under-trip", tripWins);
    if (phone) placeLine(line, trip);
    distChips(OB.main);
    if (OB.mo) OB.mo.takeRecords();       // (its own class changes are not news)
    else { line.style.top = line.style.left = line.style.right = ""; if (trip) trip.style.top = ""; }
    fitMain();
    if (OB.mo) OB.mo.takeRecords();
    OB.dirty = false;
}
/** The phone's line: under the top band upright; between the pills and the 📱 on its side. The trip bar shares the spot. */
function placeLine(line, trip) {
    const W = innerWidth, H = innerHeight, rs = [];
    for (const sel of ["#hud .hud-tl .pill", "#pauseBtn", "#phoneBtn", "#radioBtn", "#voiceBtn"]) for (const o of document.querySelectorAll(sel)) if (shownEl(o)) rs.push(o.getBoundingClientRect());
    const pills = rs.filter((r, i) => i < rs.length), corner = rs.filter(r => r.left > W * 0.6);
    let top, left, right;
    if (W > H) {
        const pr = Math.max(12, ...pills.filter(r => r.left < W * 0.5).map(r => r.right)), cl = Math.min(W - 12, ...corner.map(r => r.left));
        top = Math.max(12, ...rs.map(r => r.top)); top = Math.min(...rs.map(r => r.top).concat(top));
        left = pr + 10; right = W - cl + 10;
    } else {
        top = Math.max(0, ...rs.map(r => r.bottom)) + 8;
        left = 12; right = 12;
    }
    // (ci/artpass: inside a room on an upright phone the line is a small pill in the left column under the coins, never
    //  centre-top over the room — and it keeps off the room's own signs, as the plaque does: below one it would cover)
    const room = W <= H && document.body.classList.contains("lulu-interior"), free = top;
    line.classList.toggle("in-room", room);
    if (room && SG.clear && NT.now - (SG.clearT || 0) < 1) {
        const lw = Math.min(W * 0.6, line.getBoundingClientRect().width || 120);
        for (const q of SG.clear.slice().sort((a, b) => b.y1 - a.y1)) {      // (top-most first: below one, then below the next)
            if ((q.x1 - q.x0) * (q.y1 - q.y0) / 4 >= 0.33) continue;
            const l = (q.x0 + 1) / 2 * W, r = (q.x1 + 1) / 2 * W, t = (1 - q.y1) / 2 * H, b = (1 - q.y0) / 2 * H;
            if (l < 12 + lw && r > 12 && t < top + 36 && b > top && b + 6 < H * 0.45) top = b + 6;
        }
    }
    line.style.top = Math.round(top) + "px"; line.style.left = Math.round(left) + "px"; line.style.right = room ? "auto" : Math.round(right) + "px";
    if (trip) trip.style.top = W > H ? "" : Math.round(free) + "px";      // (the room's plaque steps off the signs by itself — dockSign: following the line it lay on Lulu's head in the Loft)
    // (the trip bar outranks everything that's on — the Shabbos countdown, a story leg: the badges go right under it)
    if (OB.tripWins && trip && shownEl(trip)) { const r = trip.getBoundingClientRect(), down = SG.dockXY && SG.dockXY[1] > 10;
        const pl = room && el.tripLabel && !SG.quiet ? el.tripLabel.getBoundingClientRect() : null;
        line.style.top = Math.round(pl && pl.height ? Math.max(top, pl.bottom + 6) : down ? r.top : r.bottom + 6) + "px"; }      // (down: a room's plaque that stepped under the room's own sign left the top free; the 🚨 lay in the middle of its name)
}
/** A long objective shrinks a little (to 78 %), then wraps — never cut off with "…". */
function fitMain() {
    const m = OB.main;
    for (const c of m.children) {
        const over = () => { if (c.scrollWidth > m.clientWidth + 1) return true;
            for (const d of c.querySelectorAll("*")) if (d.clientWidth && d.scrollWidth > d.clientWidth + 1 && getComputedStyle(d).overflow !== "visible") return true; return false; };
        c.classList.remove("obj-wrap");
        let ok = false;
        for (const z of [1, 0.92, 0.85, 0.78]) { c.style.zoom = z === 1 ? "" : z; if (!over()) { ok = true; break; } }
        if (!ok) c.classList.add("obj-wrap");
    }
    for (const o of OB.list) if (o.el.parentElement !== m && o.el.style.zoom) { o.el.style.zoom = ""; o.el.classList.remove("obj-wrap"); }
}

/** Re-fit on the next frame, not up to 0.2 s later: the screen size or the HUD's zoom just changed (a resize, a TV
 *  turning on, ⚙️ HUD size) — the big-screen zoom grew the pills over the left slot until the next tick (streets tv-1080). */
export function refit() { FIT.t = 0; }
addEventListener("resize", refit);
/** The mini-map looks for its place right after the HUD has laid itself out: everything has just been measured, so reading it again costs next to nothing. */
let afterFit = null;
export function onFit(fn) { afterFit = fn; }
/** One keep-clear pass over the HUD (every 0.2 s of game time, and when a banner / prompt shows). */
export function fitHud() {
    if (el.hud.classList.contains("hidden")) return;
    layoutObjectives();
    const s = id => document.getElementById("slot-" + id);
    if (OB.phone && innerWidth > innerHeight) keepClear(document.querySelector("#hud .hud-br"), ["#objLine:not(.empty)"]);
    else { const br = document.querySelector("#hud .hud-br"); if (br && br.dataset.fitDy) { br.dataset.fitDy = 0; br.style.translate = ""; } }
    keepClear(s("left"), TOPS.concat("#banner.side:not(.hidden)"));          // (a town's WELCOME docked there: it lay on the top of a text, "Your license is SUSPENDED" with no sender)
    keepClear(s("right"), TOPS.concat("#slot-left > *", "#radioBtn .rb-nm", "#phoneBtn .lp-key"));          // (the station's name and the pad's L3 hang below their buttons: "DISTRACTED 2×" lay on them)
    tuckWords(s("right"));          // (…and where there is no room below them, the small words step aside)
    keepClear(s("center"), TOPS.concat(PORTRAIT.matches ? SIDES : SIDES_WIDE, "#hud .hud-br .speedo"));
    toastsClear();
    keepClear(el.padHint, BOTTOM, -1);
    dockPrompt(s("bottom"));
    const own = s("bottom") && s("bottom").querySelector(':scope > [data-fit="self"]');          // (Story Mode's ✋ hangs on the thing it's for, its scene puts it there in every picture. Lifted over a button from here it stood somewhere else for one picture out of twelve, and a tap in that one hit nothing)
    if (!own) keepClear(s("bottom"), BOTTOM.concat("#padHint"), -1);
}
/** The small words under the round buttons (the station's name, the 📱 key) step aside while the chips at the right are over them: half of "LULU FM" looked out from behind the gadgets. */
function tuckWords(slot) {
    const W = document.querySelectorAll("#radioBtn .rb-nm, #phoneBtn .lp-key"); if (!slot || !W.length) return;
    const C = [...slot.children].filter(shownEl).map(e => e.getBoundingClientRect());
    for (const e of W) { const r = e.getBoundingClientRect(), on = r.width > 0 && C.some(c => c.left < r.right && c.right > r.left && c.top < r.bottom && c.bottom > r.top); if (on !== (e.style.visibility === "hidden")) e.style.visibility = on ? "hidden" : ""; }
}
/** The news lines step down under a banner (a phone held sideways: both have the middle, and "COMBO ×1.5" was read through "NEW MOVE: DODGE ROLL!");
 *  on a small phone held upright they step up, off the speedometer. */
function toastsClear() {
    if (!el.toasts.childElementCount && !+el.toasts.dataset.fitDy) return;
    const touch = document.body.classList.contains("touch"), wide = !PORTRAIT.matches, low = wide && !touch && innerHeight <= 480; let mw = "", side = 0;
    // (…and beside the chips on the right — missiles, pepper spray —, not under them)
    if (low) { const sr = document.getElementById("slot-right"); if (sr) for (const c of sr.children) if (shownEl(c)) side = Math.max(side, innerWidth - c.getBoundingClientRect().left); }
    const rt = side ? Math.round(side + 8) + "px" : ""; if (el.toasts.style.right !== rt) el.toasts.style.right = rt;
    if (low && !el.banner.classList.contains("hidden") && el.banner.offsetWidth) { const room = Math.floor(innerWidth - el.banner.getBoundingClientRect().right - (side ? side + 20 : 26)); if (room >= (side ? 110 : 140)) mw = room + "px"; }
    if (el.toasts.style.maxWidth !== mw) el.toasts.style.maxWidth = mw;          // (a controller on a phone held sideways: beside the banner, narrower, above the speedometer)
    const sp = document.querySelector("#hud .hud-br .speedo");          // (in a room there is none: the chips on the right are what they'd lie on — "REPORTED — get out!")
    const up = low && sp && shownEl(sp), mr0 = parseFloat(el.toasts.style.marginRight) || 0; let mr = 0;
    if (up || !wide && touch) keepClear(el.toasts, ["#hud .hud-br .speedo"], -1); else keepClear(el.toasts, ["#banner.compact:not(.hidden):not(.held)", "#slot-right > *", MINIMAP].concat(wide && touch ? ["#slot-center > * > *"] : []));      // (…and under the middle column's chips: "2 riders" lay across "Your first game with friends")
    // (there, between the gadgets' chips and the speedometer there's no room for a line: to the left of the chips it stands beside. "Chase cam" was read through a shield)
    if (up) { const r = el.toasts.getBoundingClientRect(), R = r.right + mr0; for (const c of document.querySelectorAll("#slot-right > *, #slot-right .gx-hud > *")) { if (!shownEl(c) || c.classList.contains("gx-hud")) continue; const q = c.getBoundingClientRect(); if (q.left < R && q.top < r.bottom + 2 && q.bottom > r.top - 2) mr = Math.max(mr, Math.round(R - q.left + 6)); } }
    if (mr !== mr0) el.toasts.style.marginRight = mr ? mr + "px" : "";
}
/** The least room (px) between the WALK stick and ✋ for the ✋ pill to dock there. */
const DOCK_MIN = 150;
/** A phone held SIDEWAYS, on foot: the ✋ pill docks on the bottom row, right beside the ✋ button it's about, between it and
 *  the WALK stick — the middle of the screen is where she stands (it sat on her body: ci/lookpass item 2). Anything else
 *  (upright, a pad, driving): the stylesheet's place. */
function dockPrompt(slot) {
    if (!slot) return;
    const b = document.body, pill = slot.firstElementChild;
    const hand = b.classList.contains("touch") && b.classList.contains("onfoot") && innerWidth > innerHeight && document.getElementById("tx_foot_hand");
    const st = document.getElementById("stickBase"), from = st && shownEl(st) ? st.getBoundingClientRect().right + 12 : 12;
    // (only where it fits between the WALK stick and ✋: a short landscape phone has ✋ mid-screen — the pill spilled over the
    //  stick, the layout then lifted it into the town's WELCOME banner — and there it keeps its own place)
    // (lookpass4, driving on a phone on its side: the prompt's place is low, between the STEER stick and the column of
    //  NITRO / HONK / CAM — a long one (the parking level's name, two lines) was wider than that gap, the layout lifted it
    //  over the column and into the rest area's banner. It fits the gap instead: narrower, wrapping, a touch smaller.)
    const drive = !hand && pill && b.classList.contains("touch") && !b.classList.contains("onfoot") && innerWidth > innerHeight && st && shownEl(st);
    const col = drive && [...document.querySelectorAll("#tBoost, #tHonk, #tCam, #tBrake")].filter(shownEl).map(e => e.getBoundingClientRect().left);
    if (drive && col.length) {
        const to = Math.min(...col) - 12;
        // (GET OUT / BAIL and the gadgets' buttons stand between the stick and there: right of them. A long hint lay behind them, was lifted over them and across her car)
        const xb = [...document.querySelectorAll("#touchExtra > *")].filter(shownEl).map(e => e.getBoundingClientRect()).filter(r => r.left >= from - 14 && r.right < innerWidth * 0.5).map(r => r.right + 10), after = Math.max(from, ...xb);
        const lo = to - after >= DOCK_MIN ? after : from, room = to - lo;
        if (room >= DOCK_MIN) {
            pill.style.whiteSpace = "normal"; pill.style.fontSize = ""; pill.style.maxWidth = room + "px";
            if (pill.offsetHeight > 64) pill.style.fontSize = "14px";
            slot.style.left = Math.round(lo + (room - Math.min(room, pill.offsetWidth)) / 2) + "px"; slot.style.right = "auto"; slot.style.transform = "none";
            slot.style.bottom = Math.round(Math.max(8, innerHeight - st.getBoundingClientRect().bottom + 4)) + "px";
            slot.dataset.dock = "drive";
            return;
        }
    }
    // (no ✋ just now, but other buttons down there — the helicopter's VIEW: beside those, in the same row. Lifted over them, "Stick: hold it over the H" lay on the H)
    if (pill && b.classList.contains("touch") && b.classList.contains("onfoot") && innerWidth > innerHeight && st && shownEl(st) && !(hand && shownEl(hand))) {
        const B = [...document.querySelectorAll("#touchExtra > *, #touch .tbtn")].filter(shownEl).map(e => e.getBoundingClientRect()).filter(r => r.left > from && r.bottom > innerHeight * 0.75), to = Math.min(...B.map(r => r.left)) - 10;
        if (B.length && to - from >= DOCK_MIN) {
            pill.style.maxWidth = to - from + "px"; pill.style.whiteSpace = "normal"; pill.style.fontSize = pill.offsetHeight > 64 ? "14px" : "";
            slot.style.left = "auto"; slot.style.transform = "none"; slot.style.right = Math.round(innerWidth - to) + "px"; slot.style.bottom = Math.round(Math.max(8, innerHeight - Math.max(...B.map(r => r.bottom)) + 2)) + "px";
            slot.dataset.dock = "1"; return;
        }
    }
    if (!pill || !hand || !shownEl(hand) || hand.getBoundingClientRect().left - 10 - from < DOCK_MIN) {
        if (slot.dataset.dock) { slot.style.left = slot.style.right = slot.style.bottom = slot.style.transform = ""; if (pill) pill.style.maxWidth = pill.style.whiteSpace = pill.style.fontSize = ""; delete slot.dataset.dock; }
        return;
    }
    const hr = hand.getBoundingClientRect();
    // (one line if it can: a long name shrinks a little first — "GO INTO CHALLAH-DAY / INN" broke mid-name — then wraps)
    const room = hr.left - 10 - from;
    pill.style.maxWidth = room + "px"; pill.style.whiteSpace = "nowrap"; pill.style.fontSize = "";
    if (pill.scrollWidth > room + 1) { pill.style.fontSize = "15px"; if (pill.scrollWidth > room + 1) pill.style.whiteSpace = "normal"; }
    slot.style.left = "auto"; slot.style.transform = "none";
    slot.style.right = Math.round(innerWidth - hr.left + 10) + "px";
    slot.style.bottom = Math.round(Math.max(8, innerHeight - hr.bottom + (hr.height - pill.offsetHeight) / 2)) + "px";
    slot.dataset.dock = "1";
}

let lastHint = null;
export function padHint(html) {
    if (html === lastHint) return;
    lastHint = html;
    if (!html) { el.padHint.classList.add("hidden"); return; }
    el.padHint.innerHTML = html;
    el.padHint.classList.remove("hidden");
}

export function flash() {
    el.flash.style.transition = "none";
    el.flash.style.opacity = "0.35";
    void el.flash.offsetWidth;
    el.flash.style.transition = "opacity 0.5s";
    el.flash.style.opacity = "0";
}

const LOAD_PACK = 0.6;          // (the scripts' share of the road, driven by index.html as they arrive: 5 of the 8 MB before the title)
export function setLoading(frac, text) {          // (frac null: the words only)
    if (frac == null) { if (text) el.loadText.textContent = text; return; }
    if (window.__lulu3dPack) { window.__lulu3dBar = true; frac = LOAD_PACK + (1 - LOAD_PACK) * frac; }
    el.loadFill.style.width = (frac * 100).toFixed(0) + "%";
    el.loading.style.setProperty("--ld-p", `calc(29px + (100% - 58px) * ${Math.max(0, Math.min(1, frac)).toFixed(3)})`);   // (her car drives the road)
    if (text) el.loadText.textContent = text;
}
/** The loading screen fades into the title (it was a hard cut). */
export function hideLoading() {
    const L = el.loading;
    if (L.classList.contains("hidden") || L.classList.contains("out")) return;
    L.classList.add("out");
    const b = document.getElementById("earlyPlay"); if (b) b.remove();       // (the title has its own ▶ PLAY now)
    setTimeout(() => L.classList.add("hidden"), 560);
}

// ── menus ──────────────────────────────────────────────────────────────
// One screen at a time (title, pause, shop, scrapbook…). Navigation is SPATIAL:
// every visible <button> / .nav element inside the card is focusable, and the
// D-pad / stick / arrow keys move to the nearest one in that direction — so a
// grid of shop cards is just as controller-friendly as a vertical list.
let menu = null;

// 👆👆 A DOUBLE TAP isn't two choices. The second tap of "Back Back" landed on what had just come up under the finger: "Title screen" in the pause
// menu, and she was out of her game. Right after a card comes up, a click in the same spot on ANOTHER button than the one just clicked is dropped (+ + + goes on).
let cameUp = -1e9; const last = { t: -1e9, k: "", x: 0, y: 0 }, keyOf = b => b.id || b.textContent;
document.addEventListener("click", e => {
    if (!e.isTrusted || !e.detail || !e.target.closest) return;
    const b = e.target.closest("button, .nav"), n = performance.now(), k = b ? keyOf(b) : "";
    if (b && el.screenCard.contains(b) && cameUp >= last.t && n - cameUp < 350 && n - last.t < 400 && k !== last.k && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    last.t = n; last.k = k; last.x = e.clientX; last.y = e.clientY;
}, true);

/**
 * showScreen(html, buttons, opts)
 *   buttons: [{label, cls, action, id}] — appended as a vertical menu under html
 *   opts.onBack: B / Esc handler · opts.focus: initial focus index (or element id)
 *   opts.onTab(dir): LB/RB (Q/R) pressed — for tabbed screens · opts.wide: wider card
 *   opts.cls: extra class on the card · opts.onPause: a pad's Start / OPTIONS pressed (else it acts as ✕; keyboard Esc / P stay ○ back)
 * Any other <button>/.nav inside `html` is focusable too; give it a click handler
 * (or use onClick in the returned card: card.querySelector(...)).
 * Returns the card element.
 */
export function showScreen(html, buttons = [], { onBack = null, focus = 0, onTab = null, wide = false, cls = "", onPause = null } = {}) {
    el.screenCard.className = "card" + (wide ? " wide" : "") + (cls ? " " + cls : "");
    el.screenCard.innerHTML = html + (buttons.length ? '<div class="menu"></div>' : "");
    const box = el.screenCard.querySelector(".menu");
    buttons.forEach(b => {
        const e = document.createElement("button");
        e.className = "btn " + (b.cls || "");
        e.innerHTML = b.label;
        if (b.id) e.id = b.id;
        e.addEventListener("click", () => { sfxSelect(); b.action(e); });
        box.appendChild(e);
    });
    menu = { onBack, onTab, onPause, focusEl: null, steered: !!(menu && menu.steered) }; cameUp = performance.now();
    el.screen.classList.remove("hidden");
    el.screenCard.style.animation = "none"; void el.screenCard.offsetWidth; el.screenCard.style.animation = "";
    const list = focusables();
    const f = typeof focus === "string" ? findIn(focus, list) : list[Math.min(focus, list.length - 1)];
    setFocusEl(f || list[0], false);
    // (with fingers a new screen starts at its top: a page whose only button is Back opened scrolled to its end)
    // (…with keys and a controller too: its top could not be read at all. Up / down scroll such a page: readOn)
    if (focus === 0 && (list.length < 2 || document.body.classList.contains("dev-touch"))) for (const e of [el.screenCard, el.screenCard.parentElement]) if (e) e.scrollTop = 0;
    pumpBanners();                                     // hold the banner out of sight while the card is up
    return el.screenCard;
}
/** The focusable element with this id INSIDE the card (ids may repeat elsewhere in the page). */
function findIn(id, list) {
    let e = null;
    try { e = el.screenCard.querySelector("#" + CSS.escape(id)); } catch (err) { e = null; }
    return e && list.includes(e) ? e : null;
}

let hideGate = null;
/** core/screens.js: asked before a card is put away (true = it stays: she has the game paused, and that card is her way back). */
export function gateHide(fn) { hideGate = fn; }
export function hideScreen(own) {
    if (own !== true && hideGate && hideGate()) { stash = null; return; }
    el.screen.classList.add("hidden");
    menu = null; stash = null;
    pumpToasts();
    pumpBanners();
}

/** The pause menu opens OVER a card (a blackjack hand, a shop's shelf): the card is put by as it is, and is back when she plays on. It was wiped, and with
 *  it the game she sat at: she put the app away in the middle of a hand and it was played out without her. (Whoever closes his card meanwhile: gone.) */
let stash = null, fed = 0;
export function stashScreen() {
    if (!menu) return;
    const c = el.screenCard, f = document.createDocumentFragment(), top = c.scrollTop, scr = [...c.querySelectorAll("*")].filter(e => e.scrollTop).map(e => [e, e.scrollTop]);
    f.append(...c.childNodes); stash = { f, cls: c.className, menu, top, scr };
}
export function unstashScreen() {
    const s = stash; stash = null; if (!s) return false;
    const c = el.screenCard; c.className = s.cls; c.replaceChildren(s.f); menu = s.menu;
    el.screen.classList.remove("hidden"); c.scrollTop = s.top; for (const [e, y] of s.scr) e.scrollTop = y;
    pumpBanners(); return true;
}
/** Once a game step: does the open card answer "back" right now? (somebody fed it the buttons the step before, and it has a way out) */
export const menuLive = () => fed > 0 && --fed >= 0 && !!menu && !!menu.onBack;

/** Move the menu cursor to an element (or the id of one) on the open card. */
export function setFocus(target) {
    if (!menu) return false;
    const list = focusables();
    const b = typeof target === "string" ? findIn(target, list) : target;
    if (!b || !list.includes(b)) return false;
    refreshFocus(true);
    setFocusEl(b, false);
    return true;
}

export function screenOpen() { return !!menu; }
export function currentFocus() {
    if (!menu || !menu.focusEl) return 0;
    return Math.max(0, focusables().indexOf(menu.focusEl));
}
export function screenCard() { return el.screenCard; }

function focusables() {
    return [...el.screenCard.querySelectorAll("button, .nav")].filter(b => !b.disabled && b.offsetParent !== null && !b.classList.contains("nonav") && !b.closest("[inert]"));
}

function setFocusEl(b, sound = true) {
    if (!menu) return;
    if (menu.focusEl) menu.focusEl.classList.remove("focus");
    menu.focusEl = b || null;
    if (b) {
        b.classList.add("focus");
        b.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    if (sound) sfxMove();
}

/** Re-attach hover → focus for elements added after showScreen (e.g. a tab re-render). */
export function refreshFocus(keep = true) {
    if (!menu) return;
    const list = focusables();
    for (const b of list) {
        if (!b.dataset.hov) { b.dataset.hov = 1; b.addEventListener("pointerenter", () => setFocusEl(b, false)); }
    }
    if (!keep || !menu.focusEl || !list.includes(menu.focusEl)) setFocusEl(list[0], false);
}

/** A page to read (one button, or none): up / down scroll it. → false when it has nowhere to go that way (a short card). */
function readOn(dy) {
    const c = el.screenCard, scrolls = e => e && e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY);
    const e = [c, c.parentElement].find(scrolls) || [...c.querySelectorAll("*")].find(scrolls); if (!e) return false;
    const to = Math.max(0, Math.min(e.scrollHeight - e.clientHeight, e.scrollTop + dy * e.clientHeight * 0.6)); if (Math.abs(to - e.scrollTop) < 2) return false;
    e.scrollTop = to; return true;
}
function move(dx, dy) {
    const list = focusables();
    if (list.length < 2 && dy && readOn(dy)) return;
    if (!list.length) return;
    const cur = menu.focusEl && list.includes(menu.focusEl) ? menu.focusEl : null;
    if (!cur) { setFocusEl(list[0]); return; }
    const r0 = cur.getBoundingClientRect();
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    let best = null, bestScore = Infinity;
    for (const b of list) {
        if (b === cur) continue;
        const r = b.getBoundingClientRect();
        // (data-wide: a row as wide as the page counts from the point nearest to her, not from its middle: above a grid of
        //  small tiles it was "too far to the side" and a pad jumped right over it — the phone's Apps, features/apps)
        const x = b.dataset.wide ? Math.max(r.left, Math.min(r.right, cx)) - cx : r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
        const along = x * dx + y * dy;               // distance in the pressed direction
        if (along <= 4) continue;
        const across = Math.abs(x * dy - y * dx);    // sideways offset
        const score = along + across * 2.2;
        if (score < bestScore) { bestScore = score; best = b; }
    }
    if (!best) {
        // wrap vertically through the list so long menus loop
        const i = list.indexOf(cur);
        if (dy) best = list[(i + (dy > 0 ? 1 : -1) + list.length) % list.length];
    }
    if (best) setFocusEl(best);
}

/** Feed edge-triggered input to the open menu. Returns true if a menu is open. */
export function menuInput(P) {
    if (modal) { modalInput(P); return true; }
    if (!menu) return false;
    fed = 2;
    refreshFocus(true);
    if (P.pause && !P.back && menu.onPause) { ui("back"); menu.onPause(); }
    // (a button is never lost to the stick: held, it steps again and again, and it ate the ✕ / ○ / Esc of the same frame —
    //  on a slow phone nearly every one. A step she just made still comes before her ✕: that row is the one
    //  she means. And a stick still pushed from the walk or the drive doesn't run through a menu that has just come up)
    else if (P.back && menu.onBack) { ui("back"); menu.onBack(); }
    else {
        const ok = P.confirm || P.start;
        if (!P.navHeld || (!ok && menu.steered)) { if (P.up || P.down || P.navLeft || P.navRight) menu.steered = true; if (P.up) move(0, -1); else if (P.down) move(0, 1); else if (P.navLeft) move(-1, 0); else if (P.navRight) move(1, 0); }
        if (ok) { if (menu.focusEl) menu.focusEl.click(); }
        else if ((P.tabPrev || P.tabNext) && menu.onTab) { sfxMove(); menu.onTab(P.tabNext ? 1 : -1); }
    }
    return true;
}

// A feature's own pop-up OVER a menu (the app's update box, features/native/ota.js): while one is set, the menu's
// input goes to ITS buttons and never to the card behind it — so a controller / the keyboard can answer it.
//   list() → the buttons showing right now, in order · back() = ○ / Esc · pick(list) → the button to start on, or
//   null for none (then ✕ does nothing until she moves onto one). setModal(null) = off.
let modal = null;
export function setModal(m) {
    if (modal && modal.focusEl) modal.focusEl.classList.remove("focus");
    modal = m || null;
}
function modalInput(P) {
    const list = modal.list().filter(b => !b.disabled);
    const put = (b, sound) => {
        if (modal.focusEl) modal.focusEl.classList.remove("focus");
        modal.focusEl = b || null;
        if (b) { b.classList.add("focus"); b.scrollIntoView({ block: "nearest", inline: "nearest" }); if (sound) sfxMove(); }
    };
    const names = list.map(b => b.textContent).join("|");
    if (modal.seen !== names) {                                  // (its buttons changed: start again)
        modal.seen = names;
        put(modal.pick ? modal.pick(list) : list[0], false);
    }
    const i = list.indexOf(modal.focusEl), n = list.length;
    if (!n) { if ((P.back || P.pause) && modal.back) modal.back(); return; }
    if (P.up || P.navLeft) put(list[i < 0 ? 0 : (i - 1 + n) % n], true);
    else if (P.down || P.navRight) put(list[i < 0 ? 0 : (i + 1) % n], true);
    else if (P.confirm || P.start) { if (i >= 0) list[i].click(); }
    else if ((P.back || P.pause) && modal.back) { ui("back"); modal.back(); }
}

/** Update a button label in place (e.g. "Music: ON"). */
export function relabel(id, html) {
    const b = document.getElementById(id);
    if (b) b.innerHTML = html;
}

// ── feature HUD slots ──────────────────────────────────────────────────
// Features put their own HUD bits (wanted stars, missile count, chapter task,
// phone call…) into one of these stacks instead of positioning things ad hoc:
//   "left"   – under the hearts / coins / score pills
//   "center" – under the trip bar
//   "right"  – under the pause button
//   "bottom" – above the bottom edge, centred (prompts like "✋ Talk")
export function hudSlot(name) {
    let s = document.getElementById("slot-" + name);
    if (!s) {
        s = document.createElement("div");
        s.id = "slot-" + name;
        s.className = "hud-slot " + name;
        el.hud.appendChild(s);
    }
    return s;
}

/** A prompt is ONE or two words (3d/docs/ui-style.md › prompt): a plain-words tail after " — " ("GET IN — let's go!",
 *  "DUCK IN — change your look", "CLOSED — back soon") is kept only as hidden text (screen readers + text checks still
 *  see it); a tail with a number, a picture or markup (a price, a lock, a name) stays on screen. ci/artpass */
export function promptWords(html) {
    const m = /^([\s\S]*?\S) — ([^<>\d]*)$/.exec(String(html));
    if (m && (m[1].match(/[“”"]/g) || []).length % 2) return html;      // (somebody's own words stay whole: the watch man's ✋ read just "Psst)
    if (!m || /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}💰🔒]/u.test(m[2]) || m[2].length > 60) return html;
    return `${m[1]}<span class="ic-vh"> — ${m[2]}</span>`;
}
/** A small prompt above the bottom edge: "✋ ✕ Talk to Heshy". Pass "" to clear. */
let lastPrompt = null, promptWas = false;
export function prompt(html) {
    if (html === lastPrompt) return;
    lastPrompt = html;
    const s = hudSlot("bottom");
    s.innerHTML = html ? `<div class="prompt${promptWas ? "" : " in"}">${promptWords(promptLabel(html))}</div>` : "";
    if (html && !promptWas) ui("prompt");
    promptWas = !!html;
    if (html) fitHud();
}
