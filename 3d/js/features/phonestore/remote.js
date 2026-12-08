// features/phonestore/remote.js — 📡 THE REMOTE (roadmap 59 stage 2; 3d/docs/next/ci-phonestore.md §14; approved 2026-12-07).
//
// Tampering from her phone, INSIDE the 📱 Map (no new icon — the owner wants no phone clutter):
//   • the Map draws the city things her phone can reach (features/tamper's sites: a speed camera's lens, a signal cabinet,
//     a junction box) inside a faint reach ring around her (pins/map.js › TOWN_LAYERS — the party Map too)
//   • the places card starts with up to 3 rows, nearest first: what it is, its street, its LOCK, why not now — or 📡 Try it
//     (pins/map.js › MAP_NOTES, html + bind: both Maps share that card)
//   • 📡 Try it → the little game right there in the card: a ring, a green slice, a kumquat spinning round it; TAP (✕ / A /
//     a finger) when it's in the green, while Gary from City Hall IT fills the trace bar. A better phone than the lock
//     needs fills it slower (data.js › HTUNE.traceTier: SECURITY). A miss costs time (taps don't count for a moment).
//   • in → `ctx.tamper.raise(site, { via: "phone" })`: tampering's own flag (dark / jam / blind), nobody SAW her, nothing
//     goes wrong on her · traced → `ctx.tamper.traced(site)`: tampering's own repair bill + one of its 3 a day
// The game runs while the phone is open (the game world is paused); it ticks on requestAnimationFrame and touches only its
// own few nodes. Closing the phone mid-game = nothing happened (no count, no bill).
// CARTOON ONLY: a tap game and a funny IT guy, never a real technique; only the city's own boxes. Nothing pays.
import { ctx, on, emit, css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { rumble } from "../../input.js";
import { icon } from "../../core/icons.js";
import * as A from "../../audio.js";
import { TOWN_LAYERS, MAP_NOTES } from "../pins/map.js";
import { REMOTE, HACK, HTUNE, L, BY_ID } from "./data.js";
import * as R from "./rules.js";
import { SV, live } from "./state.js";
import { drawKumquatSvg } from "./art.js";

// ── the switch (its own: the store stays on either way) ──
const Q = typeof location !== "undefined" ? location.search : "";
const QR = new URLSearchParams(Q).get("remote");
if (QR === "1" || QR === "on") REMOTE.on = true;
if (QR === "0" || QR === "off") REMOTE.on = false;

export const RM = { g: null, site: null, kind: "", res: "", resKind: "", raf: 0, last: 0, log: [], force: {} };
const log = (ev, d = {}) => { RM.log.push(Object.assign({ ev }, d)); if (RM.log.length > 60) RM.log.shift(); };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const T = () => ctx.tamper;
const hunted = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));
function herPos() {
    if (ctx.foot && ctx.foot.active && ctx.foot.pos) return ctx.foot.pos;
    return ctx.car && ctx.car.pos ? ctx.car.pos : null;
}
/** Is the Remote on her phone right now? (its switch, the store's live — not Dina —, a 7 or better, tampering live here:
 *  in a US town, not Shabbos / Yom Tov / a quiet day, not the tutorial) */
export const has = () => !!(REMOTE.on && live() && R.tierOf(SV) >= 1 && T() && T().live);

/** The city things in reach, nearest first: [{ id, kind, street, d, why }] (why: "" = ready · tier · hunted · live · cool ·
 *  edge · off · ?) */
export function targets() {
    if (!has() || !T().sites) return [];
    const p = herPos();
    if (!p) return [];
    const out = [], chase = hunted();
    for (const s of T().sites()) {
        const H = HACK[s.kind];
        if (!H) continue;
        const d = Math.hypot(s.x - p.x, s.z - p.z);
        if (!(d <= H.r)) continue;
        let why = R.hackWhy(SV, s.kind);
        if (!why && chase) why = "hunted";
        if (!why) { try { why = T().check ? T().check(s.id, { via: "phone" }) || "" : "?"; } catch (e) { why = "?"; } }
        out.push({ id: s.id, kind: s.kind, street: s.street || "", d, why, x: s.x, z: s.z });
    }
    return out.sort((a, b) => a.d - b.d);
}

// ── the Map: the reach ring + the boxes in it (drawn, not emoji — golden rule 12) ──
function boxGlyph(g, U, x, y, kind, ready) {
    g.save(); g.translate(x, y); g.scale(U, U);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(-6, -7, 14, 16, 3); g.fill();
    if (kind === "lens") {
        g.fillStyle = "#37474F"; g.beginPath(); g.roundRect(-8, -7, 16, 12, 3); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -1, 3.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#E53935"; g.beginPath(); g.arc(0, -1, 2.1, 0, Math.PI * 2); g.fill();
    } else if (kind === "cabinet") {
        g.fillStyle = "#2E7D32"; g.beginPath(); g.roundRect(-6, -9, 12, 16, 2.5); g.fill();
        for (const [cy, c] of [[-5, "#E53935"], [-1, "#FFCA28"], [3, "#66BB6A"]]) { g.fillStyle = c; g.beginPath(); g.arc(0, cy, 1.7, 0, Math.PI * 2); g.fill(); }
    } else {
        g.fillStyle = "#78909C"; g.beginPath(); g.roundRect(-6, -9, 12, 16, 2.5); g.fill();
        g.fillStyle = "#FFCA28"; g.beginPath(); g.moveTo(1, -6); g.lineTo(-3, 0); g.lineTo(0, 0); g.lineTo(-1, 5); g.lineTo(3, -1); g.lineTo(0, -1); g.closePath(); g.fill();
    }
    if (ready) { g.strokeStyle = "#7C4DFF"; g.lineWidth = 2; g.beginPath(); g.arc(0, -1, 12, 0, Math.PI * 2); g.stroke(); }
    g.restore();
}
TOWN_LAYERS.push({
    id: "phonestore-remote",
    draw(g, px, py, U, Tn) {
        RM.drawn = 0;
        if (!has()) return;
        const p = herPos();
        if (!p) return;
        const r = Math.max(...Object.values(HACK).map(h => h.r));
        const cx = px(p.x, p.z), cy = py(p.x, p.z), rr = Math.hypot(px(p.x + r, p.z) - cx, py(p.x + r, p.z) - cy);
        g.save(); g.fillStyle = "rgba(124,77,255,.08)"; g.strokeStyle = "rgba(124,77,255,.45)"; g.lineWidth = 1.5 * U;
        g.setLineDash([5 * U, 5 * U]); g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
        for (const t of targets()) { boxGlyph(g, U, px(t.x, t.z), py(t.x, t.z), t.kind, !t.why); RM.drawn++; }
    },
});

// ── the card: the rows, the game, the result ──
const why = (t) => {
    if (!t.why) return "";
    if (t.why === "tier") { const p = R.phoneFor(t.kind); return L.remote.why.tier.replace("{phone}", p ? p.name.replace("Kumquat ", "") : "better phone"); }
    return L.remote.why[t.why] || L.remote.why["?"];
};
const ICON = { lens: "camera", cabinet: "stop", box: "bolt" };
const security = () => Math.max(0, R.tierOf(SV));
function rowsHtml() {
    const list = targets().slice(0, HTUNE.rows);
    let out = `<div class="pst-rm-head"><b>${esc(L.remote.head)}</b><span class="pst-rm-sec" title="your phone's security">${icon("shield")} ${security()}</span></div>`;
    if (!list.length) return out + `<p class="lp-fine pst-rm-none">${esc(L.remote.none)}</p>`;
    for (const t of list) {
        const H = HACK[t.kind], w = why(t);
        out += `<div class="lp-card pst-rm-row${w ? " no" : ""}" data-rm-row="${esc(t.id)}"><span class="lp-av">${icon(ICON[t.kind])}</span>
            <span class="lp-tx"><b>${esc(H.name)}</b><small>${esc(t.street)}${t.street ? " · " : ""}${Math.round(t.d)} m · ${icon("lock")} ${H.lock}</small>${w ? `<small class="pst-rm-why">${esc(w)}</small>` : ""}</span>
            <button class="btn lp-mini" data-rm-try="${esc(t.id)}"${w ? " disabled" : ""}>${esc(L.remote.try)}</button></div>`;
    }
    return out;
}
function ringSvg(g) {
    const S = 120, c = S / 2, r = 44;
    const arc = (a0, a1) => {
        const p = a => [c + r * Math.sin(a * Math.PI * 2), c - r * Math.cos(a * Math.PI * 2)];
        const [x0, y0] = p(a0), [x1, y1] = p(a1);
        return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    };
    return `<svg class="pst-rm-ring" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" aria-hidden="true">
        <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#3b2a45" stroke-width="12"/>
        <path data-rm-green d="${arc(g.gap, g.gap + g.slice)}" fill="none" stroke="#66BB6A" stroke-width="12" stroke-linecap="round"/>
        <g data-rm-kq transform="rotate(${(g.a * 360).toFixed(1)} ${c} ${c})">${drawKumquatSvg(c, c - r, 22)}</g>
        <text x="${c}" y="${c + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" data-rm-got>${g.got}/${g.need}</text></svg>`;
}
function gameHtml() {
    const g = RM.g, H = HACK[RM.kind];
    return `<div class="lp-card pst-rm-game" data-rm-game>
        <div class="pst-rm-head"><b>${icon(ICON[RM.kind])} ${esc(H.name)} · ${icon("lock")} ${H.lock}</b><span class="pst-rm-sec">${icon("shield")} ${security()}</span></div>
        <div class="pst-rm-trace"><i data-rm-trace style="width:${(g.trace * 100).toFixed(1)}%"></i></div>
        <small class="pst-rm-gary">${esc(L.remote.trace)}</small>
        <div class="pst-rm-mid">${ringSvg(g)}</div>
        <small class="pst-rm-how">${esc(L.remote.how)}</small>
        <button class="btn pst-rm-tap" data-rm-tap>${esc(L.remote.tap)}</button>
        <button class="btn lp-mini pst-rm-stop" data-rm-stop>${esc(L.remote.stop)}</button></div>`;
}
function resultHtml() {
    return `<div class="lp-card pst-rm-res ${RM.resKind}"><span class="lp-tx"><b>${esc(RM.res)}</b></span>
        <button class="btn lp-mini" data-rm-back>${esc(L.remote.again)}</button></div>`;
}
MAP_NOTES.push({
    id: "phonestore-remote",
    html() {
        if (!has()) { if (RM.g) quit("off"); return ""; }
        if (!(ctx.town && ctx.town.active)) return "";
        if (RM.g) return gameHtml();
        return (RM.res ? resultHtml() : "") + rowsHtml();
    },
    bind(el, api) {
        RM.api = api;
        el.querySelectorAll("[data-rm-try]").forEach(b => b.addEventListener("click", () => { A.sfxSelect && A.sfxSelect(); begin(b.dataset.rmTry); }));
        el.querySelectorAll("[data-rm-tap]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); press(); }));
        el.querySelectorAll("[data-rm-stop]").forEach(b => b.addEventListener("click", () => { quit("stop"); RM.res = L.remote.stopped; RM.resKind = "stop"; refresh(); }));
        el.querySelectorAll("[data-rm-back]").forEach(b => b.addEventListener("click", () => { RM.res = ""; RM.resKind = ""; RM.focusTry = true; refresh(); }));
        if (RM.g) loop();
        // (the 📱 focuses a page's first button AFTER render: so the focus goes where it should once that's done — the game's
        //  TAP, the result's back, a Try it after "back"; never a Try it on a plain open: the Map's first focus stays what it
        //  was (a pad's ✕ right after opening the Map never starts a hack), the D-pad goes up to the rows)
        const ft = RM.focusTry; RM.focusTry = false;
        Promise.resolve().then(() => {
            if (!el.isConnected) return;
            if (RM.g) { api.focus("[data-rm-tap]"); return; }
            if (RM.res) { api.focus("[data-rm-back]"); return; }
            const f = el.querySelector(".focus");
            if (!f || !f.closest("[data-rm-row]")) return;
            if (ft && !f.disabled) return;
            const nx = [...el.querySelectorAll("button, .nav")].find(b => !b.closest("[data-rm-row]") && !b.disabled && !b.classList.contains("nonav") && b.offsetParent !== null);
            if (!nx) return;
            nx.dataset.rmNext = "1"; api.focus("[data-rm-next]"); delete nx.dataset.rmNext;
        });
    },
});
function refresh() { try { if (RM.api) RM.api.refresh(); } catch (e) { console.error("[phonestore] remote refresh", e); } }

/** 📡 Try it on a site (the row's button; tests call it too). → "" (the game's on) | a reason */
export function begin(siteId) {
    if (RM.g) return "busy";
    const t = targets().find(x => x.id === siteId);
    if (!t) return "?";
    if (t.why) return t.why;
    RM.g = R.game(t.kind, R.tierOf(SV), RM.force.rnd || Math.random);
    RM.site = t.id; RM.kind = t.kind; RM.res = ""; RM.resKind = ""; RM.last = 0;
    log("begin", { site: t.id, kind: t.kind, need: RM.g.need, traceSec: +RM.g.traceSec.toFixed(2) });
    refresh();
    return "";
}
/** TAP. → "hit" | "miss" | "wait" | "" */
export function press() {
    const g = RM.g;
    if (!g) return "";
    const r = R.tap(g);
    if (r === "hit") { rumble(0.25, 0.1, 60); try { A.sfxSelect && A.sfxSelect(); } catch (e) { /* */ } }
    else if (r === "miss") rumble(0.05, 0.4, 90);
    draw();
    if (g.done) settle();
    return r;
}
/** Time passes in the game (the rAF loop; tests tick it by hand with dt). */
export function step(dt) {
    const g = RM.g;
    if (!g) return;
    if (!has()) { quit("off"); RM.res = L.remote.why.off; RM.resKind = "no"; refresh(); return; }     // (sundown / abroad / off mid-game: nothing done)
    R.tick(g, dt);
    draw();
    if (g.done) settle();
}
function loop() {
    if (RM.raf || RM.force.manual) return;
    const fr = t => {
        RM.raf = 0;
        if (!RM.g) return;
        if (!document.querySelector("[data-rm-game]")) { quit("closed"); return; }      // (the phone closed / the Map went away)
        const dt = RM.last ? Math.min(0.1, (t - RM.last) / 1000) : 0;
        RM.last = t;
        step(dt);
        if (RM.g) RM.raf = requestAnimationFrame(fr);
    };
    RM.raf = requestAnimationFrame(fr);
}
function draw() {
    const g = RM.g;
    if (!g) return;
    const kq = document.querySelector("[data-rm-kq]");
    if (kq) kq.setAttribute("transform", `rotate(${(g.a * 360).toFixed(1)} 60 60)`);
    const tr = document.querySelector("[data-rm-trace]");
    if (tr) tr.style.width = (g.trace * 100).toFixed(1) + "%";
    const got = document.querySelector("[data-rm-got]");
    if (got) got.textContent = `${g.got}/${g.need}`;
    const gr = document.querySelector("[data-rm-green]");
    if (gr && gr.dataset.gap !== String(g.gap)) {
        gr.dataset.gap = String(g.gap);
        const c = 60, r = 44, p = a => [c + r * Math.sin(a * Math.PI * 2), c - r * Math.cos(a * Math.PI * 2)];
        const [x0, y0] = p(g.gap), [x1, y1] = p(g.gap + g.slice);
        gr.setAttribute("d", `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    }
    const tap = document.querySelector("[data-rm-tap]");
    if (tap) tap.classList.toggle("wait", g.lock > 0);
}
/** The game's over: in → tampering's flag; traced → tampering's bill. */
function settle() {
    const g = RM.g, site = RM.site, kind = RM.kind;
    if (!g) return;
    if (RM.raf) { cancelAnimationFrame(RM.raf); RM.raf = 0; }
    RM.g = null;
    let r = null;
    if (g.done === "win") {
        try { r = T().raise(site, { via: "phone" }); } catch (e) { console.error("[phonestore] remote raise", e); }
        if (r && typeof r === "object") {
            SV.hacks = (SV.hacks | 0) + 1; saveSoon();
            RM.res = HACK[kind].done; RM.resKind = "win";
            rumble(0.5, 0.3, 160);
            emit("phonestore:remote", { kind, site });
            emit("stat", { id: "phoneHacks", n: 1 });
        } else { RM.res = L.remote.why[r] || L.remote.why["?"]; RM.resKind = "no"; }
    } else {
        try { r = T().traced(site); } catch (e) { console.error("[phonestore] remote traced", e); }
        if (r === true) {
            SV.traced = (SV.traced | 0) + 1; saveSoon();
            RM.res = L.remote.traced; RM.resKind = "traced";
            rumble(0.2, 0.8, 220);
            emit("phonestore:traced", { kind, site });
        } else { RM.res = L.remote.why[r] || L.remote.why["?"]; RM.resKind = "no"; }
    }
    log("settle", { site, kind, done: g.done, r: typeof r === "object" && r ? "flag" : r, misses: g.misses });
    refresh();
}
/** Stop the game with nothing done (the phone closed, she said never mind, it went off). */
export function quit(why = "stop") {
    if (!RM.g) return false;
    if (RM.raf) { cancelAnimationFrame(RM.raf); RM.raf = 0; }
    log("quit", { site: RM.site, why });
    RM.g = null;
    return true;
}
on("phone:close", () => { quit("closed"); RM.res = ""; RM.resKind = ""; });

css("phonestore-remote", `
.lphone .pst-rm-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 2px 4px 6px; font-size: 14px; }
.lphone .pst-rm-sec { font-weight: 700; font-size: 13px; opacity: .85; white-space: nowrap; }
.lphone .pst-rm-row { display: flex; flex-direction: row; align-items: center; gap: 8px; padding: 8px 10px; }
.lphone .pst-rm-row .lp-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.lphone .pst-rm-row .lp-tx small { opacity: .8; }
.lphone .pst-rm-row .pst-rm-why { color: #8E24AA; opacity: 1; }
.lphone .pst-rm-row .btn.lp-mini { flex: none; width: auto; min-height: 44px; padding: 0 12px; background: #7C4DFF; color: #fff; font-weight: 700; }
.lphone .pst-rm-row .btn.lp-mini:disabled { background: rgba(43,27,46,.08); color: rgba(43,27,46,.45); }
.lphone .pst-rm-game { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; }
.lphone .pst-rm-game .pst-rm-head { align-self: stretch; }
.lphone .pst-rm-trace { align-self: stretch; height: 10px; border-radius: 6px; background: #ECEFF1; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
.lphone .pst-rm-trace i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #FFCA28, #E53935); }
.lphone .pst-rm-gary, .lphone .pst-rm-how { opacity: .8; font-size: 12px; text-align: center; }
.lphone .pst-rm-ring { display: block; width: 120px; height: 120px; }
.lphone .pst-rm-tap { min-height: 56px; width: 100%; max-width: 260px; font-size: 20px; font-weight: 800; letter-spacing: .08em; background: #7C4DFF; color: #fff; }
.lphone .pst-rm-tap.wait { opacity: .55; }
.lphone .pst-rm-res { display: flex; flex-direction: row; align-items: center; gap: 8px; padding: 8px 10px; }
.lphone .pst-rm-res .lp-tx { flex: 1; min-width: 0; }
.lphone .pst-rm-res.win { box-shadow: inset 0 0 0 2px #66BB6A; } .lphone .pst-rm-res.traced { box-shadow: inset 0 0 0 2px #E53935; }
.lphone .pst-rm-res .btn.lp-mini, .lphone .pst-rm-stop { flex: none; width: auto; min-height: 44px; padding: 0 12px; background: rgba(43,27,46,.1); color: #2B1B2E; font-weight: 700; }
@media (max-height: 460px) { .lphone .pst-rm-ring { width: 84px; height: 84px; } .lphone .pst-rm-tap { min-height: 48px; } }
body.tv .lphone .pst-rm-ring { width: 160px; height: 160px; } body.tv .lphone .pst-rm-tap { min-height: 72px; font-size: 26px; }
`);
