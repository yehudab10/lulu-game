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
const goodHtml = p => { const g = PN.goodOf(p); return g ? `<small class="pin-good">✨ ${esc(g)}</small>` : ""; };
/** The list card (HTML). */
export function html() {
    const cur = PN.get(PN.ctxCurrent());
    const groups = PN.groups();
    let out = "";
    for (const N of MAP_NOTES) { try { out += N.html() || ""; } catch (e) { console.error("[pins] note", N.id, e); } }
    if (cur) {
        const t = PN.target(cur.id);
        out += `<div class="lp-card pin-now"><span class="lp-av">📍</span><span class="lp-tx"><b>${esc(cur.name)}</b><small>${t ? esc(t.label || "follow the light") + " · " + fmtDist(t.d) : "pinned"}</small></span>
            <button class="btn lp-mini" id="pinClear">✕ Clear</button></div>`;
    }
    out += `<div class="pin-filter">${CATS.map(([k, l]) => `<button class="btn lp-mini${F.cat === k ? " on" : ""}" data-pcat="${k}">${l}</button>`).join("")}</div>`;
    const here = inTown(), me = myPos();
    for (const g of groups) {
        const ps = g.places.filter(p => PN.shown(p) && (!F.cat || p.cat === F.cat));
        if (!ps.length) continue;
        const far = g.ahead < 0 ? "you're here" : g.ahead < 200 ? "right here" : g.ahead < 1e8 ? `${fmtDist(g.ahead)} up the road` : "";
        out += `<div class="pin-grp">${g.icon} ${esc(g.name)} <span>${far}</span></div>`;
        for (const p of ps) {
            let meta = "";
            if (here && p.town === here) { const t = PN.target(p.id); if (t && t.kind === "at") meta = fmtDist(Math.hypot(t.x - me.x, t.z - me.z)); }
            // (QA 2026-11-27: ONE tap pings — the row used to open a drawer holding only "📍 Ping"; the pinned row says ✕)
            const on = cur && cur.id === p.id, sel = F.sel === p.id;
            out += `<button class="btn lp-row pin-row${on ? " on" : ""}${sel ? " sel" : ""}" data-pin="${esc(p.id)}"><span class="lp-av">${p.icon}</span><span class="lp-tx"><b>${esc(p.name)}${PN.isFresh(p.id) ? ' <i class="pin-new" title="new">●</i>' : ""}</b><small>${esc(p.sub || "")}${on ? " · 📍 pinned — tap to clear" : F.here === p.id ? " · 📍 you're here!" : ""}</small>${goodHtml(p)}</span><span class="lp-meta">${on ? "✕" : meta || "📍"}</span></button>`;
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
    const r = (on ? 11.5 : 9.5) * U;
    if (on) { g.beginPath(); g.arc(x, y, r + 3.5 * U, 0, Math.PI * 2); g.fillStyle = "rgba(124,77,255,.3)"; g.fill(); }
    disc(g, U, x, y, ic, r, on ? "#7C4DFF" : null);
}
/** In a town: its streets from above (north up, like the friends' map), every place of this town where it is, me. → true if drawn. */
export function drawTown(cv) {
    const T = ctx.town, plan = T && T.active && T.plan;
    if (!plan) return false;
    const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, U = cv.__u || 1;
    g.clearRect(0, 0, W, Hh); g.fillStyle = "#E8F0E2"; g.fillRect(0, 0, W, Hh);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const segs = plan.STREETS.filter(st => st !== plan.APPROACH).map(st => {
        let a, b;
        if (st.axis === "ns") { a = { x: st.c, z: st.a0 }; b = { x: st.c, z: st.a1 }; }
        else if (st.axis === "ew") { a = { x: st.a0, z: st.c }; b = { x: st.a1, z: st.c }; }
        else { a = { x: st.px + st.ux * st.a0, z: st.pz + st.uz * st.a0 }; b = { x: st.px + st.ux * st.a1, z: st.pz + st.uz * st.a1 }; }
        for (const p of [a, b]) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
        return [a, b];
    });
    const pad = 20 * U, sc = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (Hh - pad * 2) / Math.max(1, z1 - z0));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const lpx = x => W / 2 - (x - cx) * sc, lpy = z => Hh / 2 - (z - cz) * sc;
    const px = (x, z) => lpx(toL(plan, x, z).x), py = (x, z) => lpy(toL(plan, x, z).z);
    g.lineCap = "round"; g.strokeStyle = "#fff"; g.lineWidth = Math.max(4 * U, 9 * sc);
    for (const [a, b] of segs) { g.beginPath(); g.moveTo(lpx(a.x), lpy(a.z)); g.lineTo(lpx(b.x), lpy(b.z)); g.stroke(); }
    g.strokeStyle = "rgba(120,110,100,.35)"; g.lineWidth = 1 * U;
    for (const [a, b] of segs) { g.beginPath(); g.moveTo(lpx(a.x), lpy(a.z)); g.lineTo(lpx(b.x), lpy(b.z)); g.stroke(); }
    const cur = PN.ctxCurrent(), cl = v => Math.max(11 * U, Math.min(W - 11 * U, v)), clY = v => Math.max(11 * U, Math.min(Hh - 11 * U, v));
    F.pts = [];
    let pin = null;
    for (const p of PN.list()) {
        if (p.town !== T.id || !PN.shown(p) || (F.cat && p.cat !== F.cat && p.id !== cur)) continue;
        const t = PN.target(p.id);
        if (!t || t.kind !== "at") continue;
        const x = cl(px(t.x, t.z)), y = clY(py(t.x, t.z));
        if (p.id === cur) { pin = { x, y, p }; continue; }
        icon(g, U, x, y, p.icon, false);
        F.pts.push({ id: p.id, x, y });
    }
    if (pin) { icon(g, U, pin.x, pin.y, pin.p.icon, true, 15); F.pts.push({ id: pin.p.id, x: pin.x, y: pin.y }); }
    for (const L of TOWN_LAYERS) { try { L.draw(g, px, py, U, T); } catch (e) { console.error("[pins] layer", L.id, e); } }
    // me: a pink arrow (the map never spins: a local heading h points it at −h)
    const me = myPos(), h = ctx.foot && ctx.foot.active && ctx.foot.facing != null ? ctx.foot.facing : ctx.car.h;
    g.save(); g.translate(px(me.x, me.z), py(me.x, me.z)); g.rotate(-(h + (plan.ROT || 0))); g.scale(U, U);
    g.beginPath(); g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath();
    g.fillStyle = "#E91E63"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); g.restore();
    return true;
}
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
