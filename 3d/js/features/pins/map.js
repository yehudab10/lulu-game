// features/pins — the 📱 🗺️ Map's places: the picture (in a town: its streets from above with every place an icon where
// it really is; on the highway: the lap ring with each town's places fanned beside its exit, the 📍 ping marked) and the
// list under it, grouped by where it is along the lap in the order she'd reach them, with a filter row
// (🛍️ Shops · 🏛️ Town · 🚑 Help · 🏠 Mine). Tap a place → 📍 Ping (or ✕ Clear ping). Used by phone/apps.js (solo) and
// together/map.js (with friends) — one card, both maps.
import { ctx, css } from "../../core/ctx.js";
import { LAP } from "../../world.js";
import { toL, myPos, fmtDist } from "../together/where.js";
import * as PN from "./index.js";
import { disc, warm } from "../world/mapicons.js";
import { LAYOUT } from "../world/lapmap.js";
import { on } from "../../core/ctx.js";
import { icon as drawn, emojiIcon } from "../../core/icons.js";

css("pins-map", `
.lphone .pin-new { color: #E91E63; font-style: normal; font-size: 10px; vertical-align: middle; }
.lphone .pin-filter { display: flex; flex-wrap: wrap; gap: 4px; margin: 2px 0 4px; }
.lphone .pin-filter .btn.lp-mini { flex: 1 1 auto; min-width: 44px; min-height: 40px; padding: 0 6px; font-size: 12px; width: auto; color: #2b1838; white-space: nowrap; }
.lphone .pin-filter .btn.lp-mini.on { background: #fff; box-shadow: inset 0 0 0 2px var(--pink, #E91E63); }
/* (ci/phoneui: the filter is a segmented bar — every tab fits: an icon over a short word, no tab off the edge) */
.lphone .pin-filter { flex-wrap: nowrap; gap: 3px; padding: 3px; border-radius: 16px; background: rgba(43, 27, 46, .07); }
.lphone .pin-filter .btn.lp-mini { flex: 1 1 0; min-width: 0; min-height: 44px; padding: 2px 0; flex-direction: column; gap: 1px; font-size: 11px; line-height: 1.1; border-radius: 13px; background: transparent; }
.lphone .pin-filter .btn.lp-mini .ic { width: 20px; height: 20px; }
.lphone .pin-filter .btn.lp-mini.on { background: #fff; box-shadow: 0 2px 0 rgba(43, 27, 46, .12), inset 0 0 0 2px var(--pink, #E91E63); }
.lphone .btn.lp-mini.pin-go { background: #7C4DFF; color: #fff; }
.pin-grp { display: flex; justify-content: space-between; align-items: baseline; margin: 8px 2px 3px; font: 700 12px var(--font);
  letter-spacing: .06em; text-transform: uppercase; color: rgba(43,27,46,.62); }
.pin-grp span { letter-spacing: 0; text-transform: none; font-weight: 600; }
.pin-grp { justify-content: flex-start; align-items: center; gap: 6px; } .pin-grp .ie .ic { width: 18px; height: 18px; } .pin-grp span { margin-left: auto; }
.lphone .lp-tx small.pin-good { opacity: 1; color: #6A1B9A; font-weight: 600; }
.pin-row.on { box-shadow: inset 0 0 0 2px #7C4DFF; }
.lphone .lp-card.pin-now { display: flex; flex-direction: row; gap: 8px; align-items: center; padding: 8px 10px; }
.lphone .pin-now .lp-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.lphone .pin-now .lp-tx small { display: block; opacity: .75; }
.lphone .pin-now .btn.lp-mini { flex: none; width: auto; min-height: 34px; padding: 0 12px; color: #2b1838; }
/* (lookpass7 C: sideways the places' column scrolls on its own — the chip row stays pinned whole at its top, the places
   slide under it, instead of scrolling half under the app's header) */
@media (max-height: 520px) and (orientation: landscape) {
  .lp-appv[data-app="lapmap"] .lp-mapr .pin-filter { position: sticky; top: 0; z-index: 2; flex: none; margin-top: 0; background: #F0E8E1;
    box-shadow: 0 -8px 0 #FFF8EE, 0 4px 6px -2px rgba(43, 27, 46, .14); }
}
body.tv .lphone .pin-filter .btn.lp-mini { font-size: 18px; min-height: 52px; } body.tv .pin-grp { font-size: 17px; }
`);

const F = { cat: "", sel: null, pts: [], here: null };
/** Other features' drawings over the TOWN map, under her arrow: { id, draw(g, px, py, U, T) } — px / py take WORLD x, z
 *  (features/phonestore: the speed cameras + cop cars her phone can see). */
export const TOWN_LAYERS = [];
/** Other features' rows at the top of the places card — on BOTH Maps (solo + the party Map, which share this card):
 *  { id, html() → string, bind?(el, api) } (features/phonestore: "N cop cars near you" on the highway; the 📡 Remote's
 *  city boxes in reach + its little game). */
export const MAP_NOTES = [];
const CATS = [["", "🌍 All"], ["shops", "🛍️ Shops"], ["town", "🏛️ Town"], ["help", "🚑 Help"], ["mine", "🏠 Mine"]];
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inTown = () => (ctx.town && ctx.town.active ? ctx.town.id : "");

/** The place's "what you get here" line (ci/places2) under its row. */
// (ci/lookpass: a line's last two words stay together — no "here" alone on a line — and a distance keeps its unit)
const keepLast = s => String(s).replace(/ (\S+)$/, "\u00a0$1");
const dist = m => fmtDist(m).replace(" ", "\u00a0");
const goodHtml = p => { const g = PN.goodOf(p); return g ? `<small class="pin-good">${drawn("sparkle", { size: 14 })}<span class="ic-vh">✨ </span>${esc(keepLast(g))}</small>` : ""; };
// (lookpass6 F: a row's picture is DRAWN (its emoji kept as hidden text), a leading emoji is taken off its line; and the list
//  starts with what matters — her own house, then where Ima's list sends her next, then shops + town, help + chargers last;
//  the first row was an EV charger)
const rowAv = e => { const n = e && emojiIcon(e); return n ? drawn(n, { size: 26 }) + `<span class="ic-vh">${e}</span>` : esc(e || ""); };
const plainSub = s => String(s || "").replace(/^\s*\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*\s*/u, "");
const CAT_RANK = { mine: 0, shops: 2, town: 2, help: 4 };
function nextPlace() {
    try {
        const D = ctx.day, n = D && (D.next ? D.next() : (D.list() || []).find(x => !x.done));
        const it = n && D.list().find(x => x.id === n.id);
        return n ? { id: n.id, place: it && it.place } : null;
    } catch (e) { return null; }
}
const rankOf = (p, nx) => (nx && (p.spot && nx.place && p.spot === nx.place || nx.place && p.id.endsWith(":" + nx.place)) ? 1 : CAT_RANK[p.cat] != null ? CAT_RANK[p.cat] : 3);
/** The list card (HTML). */
export function html() {
    const cur = PN.get(PN.ctxCurrent());
    const groups = PN.groups();
    let out = "";
    for (const N of MAP_NOTES) { try { out += N.html() || ""; } catch (e) { console.error("[pins] note", N.id, e); } }
    if (cur) {
        const t = PN.target(cur.id);
        out += `<div class="lp-card pin-now"><span class="lp-av">📍</span><span class="lp-tx"><b>${esc(cur.name)}</b><small>${t ? esc(t.label || "follow the light") + " · " + dist(t.d) : "pinned"}</small></span>
            <button class="btn lp-mini" id="pinClear">✕ Clear</button></div>`;
    }
    out += `<div class="pin-filter">${CATS.map(([k, l]) => `<button class="btn lp-mini${F.cat === k ? " on" : ""}" data-pcat="${k}">${l}</button>`).join("")}</div>`;
    const here = inTown(), me = myPos(), nx = nextPlace();
    for (const g of groups) {
        const ps = g.places.filter(p => PN.shown(p) && (!F.cat || p.cat === F.cat)).map((p, i) => ({ p, i, r: rankOf(p, nx) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.p);
        if (!ps.length) continue;
        const far = g.ahead < 0 ? "you're here" : g.ahead < 200 ? "right here" : g.ahead < 1e8 ? `${dist(g.ahead)} up the road` : "";
        out += `<div class="pin-grp">${g.icon} ${esc(g.name)} <span>${far}</span></div>`;
        for (const p of ps) {
            let meta = "";
            if (here && p.town === here) { const t = PN.target(p.id); if (t && t.kind === "at") meta = dist(Math.hypot(t.x - me.x, t.z - me.z)); }
            // (QA 2026-11-27: ONE tap pings — the row used to open a drawer holding only "📍 Ping"; the pinned row says ✕)
            const on = cur && cur.id === p.id, sel = F.sel === p.id;
            out += `<button class="btn lp-row pin-row${on ? " on" : ""}${sel ? " sel" : ""}" data-pin="${esc(p.id)}"><span class="lp-av">${rowAv(p.icon)}</span><span class="lp-tx"><b>${esc(p.name)}${PN.isFresh(p.id) ? ' <i class="pin-new" title="new">●</i>' : ""}</b><small>${esc(keepLast(plainSub(p.sub) + (on ? " · 📍 pinned — tap to clear" : F.here === p.id ? " · 📍 you're here!" : "")))}</small>${goodHtml(p)}</span><span class="lp-meta">${on ? "✕" : meta || "📍"}</span></button>`;
        }
    }
    out += `<p class="lp-fine">📍 Tap a place: a light over it shows the way. New places appear once you've walked past them.</p>`;
    setTimeout(() => PN.seenFresh(), 2500);          // (the "new" dots: seen once the list has been on screen a moment)
    return out;
}
/** Wire the card (after its HTML is in el). */
export function bind(el, api) {
    const q = (s, f) => el.querySelectorAll(s).forEach(b => b.addEventListener("click", () => f(b)));
    for (const N of MAP_NOTES) { try { if (N.bind) N.bind(el, api); } catch (e) { console.error("[pins] note bind", N.id, e); } }
    q("[data-pcat]", b => { F.cat = b.dataset.pcat; api.refresh(); });
    q("[data-pin]", b => {
        const cur = PN.ctxCurrent(); F.sel = null;
        if (cur === b.dataset.pin) { PN.clear(); api.refresh(); return; }
        // (she's standing at it: a ping would be "arrived" the same moment and the phone just closed on nothing — the row
        //  says so instead and the phone stays open; sweep-health, qa26)
        if (PN.arrivedAt(b.dataset.pin)) { F.here = b.dataset.pin; api.refresh(); return; }
        F.here = null;
        PN.ping(b.dataset.pin, { from: "map" }); api.close();
    });
    q("#pinClear", () => { PN.clear(); F.sel = null; api.refresh(); });
    const cv = el.querySelector("canvas.pin-map");
    if (cv) cv.addEventListener("click", ev => {
        const r = cv.getBoundingClientRect(), k = cv.width / Math.max(1, r.width);
        const x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k;
        let best = null, bd = 30 * (cv.__u || 1);
        for (const p of F.pts) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
        if (!best) return;
        F.sel = best.id; F.cat = "";
        api.refresh();
        const row = el.querySelector(`[data-pin="${CSS.escape(best.id)}"]`);
        if (row && row.scrollIntoView) row.scrollIntoView({ block: "center" });
    });
}

// ── the picture ──────────────────────────────────────────────────────────
// (ci/phoneui: a place is its DRAWN icon on a white disc with the ink rim — world/mapicons.js; warmed when the phone opens)
on("phone:open", () => { try { warm(PN.list().map(p => p.icon)); } catch (e) { /* no places yet */ } });
function icon(g, U, x, y, ic, on, sz = 13) {
    const r = (on ? 13 : 11) * U;        // (lookpass6: a touch bigger — the pins read on a phone)
    if (on) { g.beginPath(); g.arc(x, y, r + 3.5 * U, 0, Math.PI * 2); g.fillStyle = "rgba(124,77,255,.3)"; g.fill(); }
    disc(g, U, x, y, ic, r, on ? "#7C4DFF" : null);
}
/** In a town: its streets from above (north up, like the friends' map), every place of this town where it is, me. → true if drawn.
 *  (ci/lookpass item 11: zoomed to the town itself — its blocks, its places and her — not to the ends of its longest
 *  streets, which run off the edge; the blocks drawn as soft buildings-ground; the main streets named along their line;
 *  pins that would pile on each other spread apart on a short leader back to where they are.) */
export function drawTown(cv) {
    const T = ctx.town, plan = T && T.active && T.plan;
    if (!plan) return false;
    const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, U = cv.__u || 1;
    g.clearRect(0, 0, W, Hh); g.fillStyle = "#DCEBD3"; g.fillRect(0, 0, W, Hh);
    const segs = plan.STREETS.filter(st => st !== plan.APPROACH).map(st => {
        let a, b;
        if (st.axis === "ns") { a = { x: st.c, z: st.a0 }; b = { x: st.c, z: st.a1 }; }
        else if (st.axis === "ew") { a = { x: st.a0, z: st.c }; b = { x: st.a1, z: st.c }; }
        else { a = { x: st.px + st.ux * st.a0, z: st.pz + st.uz * st.a0 }; b = { x: st.px + st.ux * st.a1, z: st.pz + st.uz * st.a1 }; }
        return { a, b, name: st.name || "" };
    });
    // what's on the map: the places shown + her (local metres)
    const cur = PN.ctxCurrent(), me = myPos(), meL = toL(plan, me.x, me.z), marks = [];
    for (const p of PN.list()) {
        if (p.town !== T.id || !PN.shown(p) || (F.cat && p.cat !== F.cat && p.id !== cur)) continue;
        const t = PN.target(p.id);
        if (!t || t.kind !== "at") continue;
        const l = toL(plan, t.x, t.z);
        marks.push({ p, lx: l.x, lz: l.z, on: p.id === cur });
    }
    // fit: the blocks (the town itself), the places and her — a margin round it
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const grow = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
    for (const b of plan.BLOCKS || []) { grow(b.x0, b.z0); grow(b.x1, b.z1); }
    if (x0 > x1) for (const s2 of segs) { grow(s2.a.x, s2.a.z); grow(s2.b.x, s2.b.z); }
    // (a place well out past the blocks — the bus depot down the approach — doesn't shrink the town: it waits at the edge)
    const bx0 = x0 - 40, bx1 = x1 + 40, bz0 = z0 - 40, bz1 = z1 + 40;
    for (const m of marks) if (m.lx > bx0 && m.lx < bx1 && m.lz > bz0 && m.lz < bz1) grow(m.lx, m.lz);
    grow(meL.x, meL.z);
    // (the phone held sideways — apps.js marks the canvas — has the "You're in …" label laid over the map's bottom edge: keep that band clear)
    const pad = 26 * U, padB = cv.__side || W > Hh * 1.25 ? 44 * U : pad;
    const sc = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (Hh - pad - padB) / Math.max(1, z1 - z0));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, my0 = (pad + Hh - padB) / 2;
    const lpx = x => W / 2 - (x - cx) * sc, lpy = z => my0 - (z - cz) * sc;
    const px = (x, z) => lpx(toL(plan, x, z).x), py = (x, z) => lpy(toL(plan, x, z).z);
    // the blocks: a warm ground with a soft edge (the houses stand there)
    g.fillStyle = "#F3EBDD"; g.strokeStyle = "rgba(150,130,105,.28)"; g.lineWidth = 1 * U; g.lineJoin = "round";
    for (const b of plan.BLOCKS || []) {
        const poly = b.poly || [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
        g.beginPath(); poly.forEach(([x, z], k) => (k ? g.lineTo : g.moveTo).call(g, lpx(x), lpy(z))); g.closePath(); g.fill(); g.stroke();
    }
    // the streets: a grey edge under white asphalt, as wide as a street is
    const sw = Math.max(5 * U, 13 * sc);
    g.lineCap = "round";
    g.strokeStyle = "rgba(120,110,100,.35)"; g.lineWidth = sw + 2 * U;
    for (const { a, b } of segs) { g.beginPath(); g.moveTo(lpx(a.x), lpy(a.z)); g.lineTo(lpx(b.x), lpy(b.z)); g.stroke(); }
    g.strokeStyle = "#fff"; g.lineWidth = sw;
    for (const { a, b } of segs) { g.beginPath(); g.moveTo(lpx(a.x), lpy(a.z)); g.lineTo(lpx(b.x), lpy(b.z)); g.stroke(); }
    // the pins: where they are, then pushed apart so no two pile up (a short leader back to the spot)
    const cl = v => Math.max(13 * U, Math.min(W - 13 * U, v)), clY = v => Math.max(13 * U, Math.min(Hh - Math.max(13 * U, padB - 10 * U), v));
    const R0 = 10.5 * U, gap = 2 * R0 + 3 * U, ME_R = 15 * U;
    for (const m of marks) { m.ax = lpx(m.lx); m.ay = lpy(m.lz); m.x = cl(m.ax); m.y = clY(m.ay); m.r = m.on ? 14 * U : R0; m.fix = m.on; }
    // her: always where she is (kept inside the frame), never pushed — the pinged pin likewise; every other pin gives way
    const meN = { x: Math.max(ME_R + 2 * U, Math.min(W - ME_R - 2 * U, lpx(meL.x))), y: Math.max(ME_R + 2 * U, Math.min(Hh - Math.max(ME_R + 2 * U, padB - 6 * U), lpy(meL.z))), r: ME_R, fix: true };
    const nodes = marks.concat([meN]);
    for (let it = 0; it < 60; it++) {
        let moved = false;
        for (let i = 0; i < nodes.length; i++) for (let k = i + 1; k < nodes.length; k++) {
            const A = nodes[i], B = nodes[k]; if (A.fix && B.fix) continue;
            let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy); const need = A.r + B.r + 3 * U;
            if (d >= need) continue;
            if (d < 0.01) { dx = Math.cos(i * 2.4 + k); dy = Math.sin(i * 2.4 + k); d = 1; }
            const push = need - d + 0.2, ka = A.fix ? 0 : B.fix ? 1 : 0.5, kb = 1 - ka;
            A.x = cl(A.x - dx / d * push * ka); A.y = clY(A.y - dy / d * push * ka); B.x = cl(B.x + dx / d * push * kb); B.y = clY(B.y + dy / d * push * kb); moved = true;
        }
        if (!moved) break;
    }
    // street names: along each street, on the stretch that's on screen, clear of each other
    // (the labels keep off the pins and her arrow)
    const mx = meN.x, my = meN.y, boxes = marks.map(m => ({ x0: m.x - R0, x1: m.x + R0, y0: m.y - R0, y1: m.y + R0 })).concat([{ x0: mx - ME_R, x1: mx + ME_R, y0: my - ME_R, y1: my + ME_R }]), fs = Math.max(8.5 * U, Math.min(11 * U, sw * 0.62));
    g.font = `700 ${fs}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const hits = (r) => boxes.some(q => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0);
    for (const { a, b, name } of segs) {
        if (!name) continue;
        const ax = lpx(a.x), ay = lpy(a.z), bx = lpx(b.x), by = lpy(b.z);
        let ang = Math.atan2(by - ay, bx - ax);
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI;
        const tw = g.measureText(name).width + 8 * U;
        for (const f of [0.5, 0.3, 0.7, 0.18, 0.82]) {
            const x = ax + (bx - ax) * f, y = ay + (by - ay) * f;
            const hw = Math.abs(Math.cos(ang)) * tw / 2 + Math.abs(Math.sin(ang)) * fs / 2, hh = Math.abs(Math.sin(ang)) * tw / 2 + Math.abs(Math.cos(ang)) * fs / 2;
            const r = { x0: x - hw, x1: x + hw, y0: y - hh, y1: y + hh };
            if (r.x0 < 2 * U || r.y0 < 2 * U || r.x1 > W - 2 * U || r.y1 > Hh - 2 * U || hits(r)) continue;
            boxes.push(r);
            g.save(); g.translate(x, y); g.rotate(ang);
            g.lineWidth = 3 * U; g.strokeStyle = "rgba(255,255,255,.95)"; g.strokeText(name, 0, 0.5 * U);
            g.fillStyle = "#6B5E57"; g.fillText(name, 0, 0.5 * U);
            g.restore();
            break;
        }
    }
    g.strokeStyle = "rgba(43,27,46,.45)"; g.lineWidth = 1.5 * U;
    for (const m of marks) if (Math.hypot(m.x - m.ax, m.y - m.ay) > 6 * U) {
        g.beginPath(); g.moveTo(m.ax, m.ay); g.lineTo(m.x, m.y); g.stroke();
        g.beginPath(); g.arc(m.ax, m.ay, 2.4 * U, 0, Math.PI * 2); g.fillStyle = "#2b1b2e"; g.fill();
    }
    F.pts = [];
    for (const m of marks) if (!m.on) { icon(g, U, m.x, m.y, m.p.icon, false); F.pts.push({ id: m.p.id, x: m.x, y: m.y }); }
    for (const m of marks) if (m.on) { icon(g, U, m.x, m.y, m.p.icon, true, 15); F.pts.push({ id: m.p.id, x: m.x, y: m.y }); }
    for (const L of TOWN_LAYERS) { try { L.draw(g, px, py, U, T); } catch (e) { console.error("[pins] layer", L.id, e); } }
    // HER, last and on top: a white disc ringed in her pink, a bold pink arrow pointing her way (the map never spins: a
    // local heading h points it at −h); apps.js lays the soft CSS pulse ring over it (TOWN_ME)
    const h = ctx.foot && ctx.foot.active && ctx.foot.facing != null ? ctx.foot.facing : ctx.car.h;
    g.save(); g.translate(meN.x, meN.y);
    g.beginPath(); g.arc(0, 0, ME_R, 0, Math.PI * 2); g.fillStyle = "rgba(233,30,99,.18)"; g.fill();
    g.beginPath(); g.arc(0, 0, ME_R - 3 * U, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.5 * U; g.strokeStyle = "#E91E63"; g.stroke();
    g.rotate(-(h + (plan.ROT || 0))); g.scale(U, U);
    g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath();
    g.fillStyle = "#E91E63"; g.fill(); g.restore();
    TOWN_ME.x = meN.x; TOWN_ME.y = meN.y;
    return true;
}
/** Where drawTown put her, canvas pixels (phone/apps.js lays the pulse ring there). */
export const TOWN_ME = { x: 0, y: 0 };
/** On the highway, over world/lapmap.js's ring: each town's / JFK's places hang off its name chip — with "All" one count
 *  bubble on the chip (a tap there finds its first place in the list); with a filter picked, its pins fanned out beside the
 *  chip on a short leader. The pinged one is ringed. (ci/phoneui) */
export function overlayLap(cv) {
    const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, U = cv.__u || 1;
    const { cx, cy, R } = LAYOUT.R ? LAYOUT : { cx: W * 0.5, cy: Hh * 0.5, R: Math.min(W * 0.34, Hh * 0.36) };
    const cur = PN.ctxCurrent();
    F.pts = [];
    for (const gr of PN.groups()) {
        if (gr.id === "highway" || !Number.isFinite(gr.m)) continue;
        const ps = gr.places.filter(p => PN.shown(p) && (!F.cat || p.cat === F.cat || p.id === cur));
        if (!ps.length) continue;
        const ch = LAYOUT.chips.filter(c => c.kind !== "rest").map(c => ({ c, d: Math.abs(((c.m - gr.m) % LAP + LAP * 1.5) % LAP - LAP / 2) })).sort((a, b) => a.d - b.d)[0];
        const box = ch && ch.d < 400 ? ch.c.box : null;
        const a = gr.m / LAP * Math.PI * 2 - Math.PI / 2;
        const ax = box ? box.x + box.w / 2 : cx + Math.cos(a) * R, ay = box ? box.y + box.h / 2 : cy + Math.sin(a) * R;
        const pinged = ps.find(p => p.id === cur);
        if (!F.cat) {
            // one count bubble on the chip; every place answers a tap there
            const bx = box ? box.x + box.w - 2 * U : ax + 12 * U, by = box ? box.y - 1 * U : ay - 12 * U, txt = String(ps.length);
            g.font = `700 ${9 * U}px Fredoka, Arial, sans-serif`;
            const bw = Math.max(16 * U, g.measureText(txt).width + 9 * U);
            g.beginPath(); g.arc(bx - bw / 2 + 8 * U, by, 8 * U, Math.PI / 2, Math.PI * 1.5); g.arc(bx + bw / 2 - 8 * U, by, 8 * U, -Math.PI / 2, Math.PI / 2); g.closePath();
            g.fillStyle = "#7C4DFF"; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = "#fff"; g.stroke();
            g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, bx, by + 0.5 * U);
            for (const p of ps) F.pts.push({ id: p.id, x: ax, y: ay });
            if (pinged) { const o = { x: cx + Math.cos(a) * (R + 30 * U), y: cy + Math.sin(a) * (R + 30 * U) }; icon(g, U, Math.max(12 * U, Math.min(W - 12 * U, o.x)), Math.max(12 * U, Math.min(Hh - 12 * U, o.y)), pinged.icon, true); }
            continue;
        }
        // a filter: the pins fanned in an arc outside the chip, a short leader from the chip to them
        const n = Math.min(ps.length, 10), rr = R + 46 * U, step = (21 * U) / rr;
        const fan = ps.slice(0, n).map((p, i) => {
            const b = a + (i - (n - 1) / 2) * step;
            return { p, x: Math.max(11 * U, Math.min(W - 11 * U, cx + Math.cos(b) * rr)), y: Math.max(11 * U, Math.min(Hh - 11 * U, cy + Math.sin(b) * rr)) };
        });
        g.strokeStyle = "rgba(124,77,255,.55)"; g.lineWidth = 2 * U; g.lineCap = "round";
        for (const f of fan) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(f.x, f.y); g.stroke(); }
        for (const f of fan) { icon(g, U, f.x, f.y, f.p.icon, f.p.id === cur); F.pts.push({ id: f.p.id, x: f.x, y: f.y }); }
    }
    // a pinned rest area: ringed beside the ring
    const p = cur && PN.get(cur);
    if (p && p.group === "highway") { const m = PN.lapM(p); if (m != null) { const a = m / LAP * Math.PI * 2 - Math.PI / 2; icon(g, U, cx + Math.cos(a) * (R + 26 * U), cy + Math.sin(a) * (R + 26 * U), p.icon, true, 14); } }
}
export const mapDebug = { F, pts: () => F.pts.map(p => ({ ...p })) };
