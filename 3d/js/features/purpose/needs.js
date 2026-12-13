// features/purpose/needs.js — 📍 STAGE 2: HER ERRANDS ON THE 📱 MAP (with the phone store, roadmap 59 (a); agreed in
// 3d/docs/next/ci-purpose.md › "With the phone store"). A better phone helps with the week: from the Kumquat 7 Pro
// (ctx.phonestore.can("needs")) every open item of Ima's list that has a door in this town is a pin on the town Map (both
// Maps: pins/map.js › TOWN_LAYERS) and a row says how many are left (MAP_NOTES); the Max's radar glow also lights near
// one (ctx.phonestore.glowNear, when the phone store has it). Stage 2c: an errand she said yes to (errands.js) is a pin
// too. A Mini: the list is words only, as before. No new icon,
// no pop-up; nothing here pays.
import { ctx, on } from "../../core/ctx.js";
import { TOWN_LAYERS, MAP_NOTES } from "../pins/map.js";
import { NEEDS, L } from "./data.js";
import { openAsks } from "./errands.js";

/** The phone can pin them (7 Pro and up). */
const phoneCan = () => { try { return !!(ctx.phonestore && ctx.phonestore.can && ctx.phonestore.can("needs")); } catch (e) { return false; } };

/** Today's open list items with a door in the town she's in → [{ id, icon, text, x, z }] (world coords). */
export function openNeeds() {
    const D = ctx.day, T = ctx.town;
    if (!D || !D.list || !D.ITEMS || D.declined || !T || !T.active || !T.spot) return askNeeds();      // (her own yeses stay pinned)
    const all = [].concat(D.ITEMS.errand || [], D.ITEMS.job || [], D.ITEMS.silly || []);
    const out = [];
    for (const r of D.list()) {
        if (r.done) continue;
        const it = all.find(x => x.id === r.id), place = it && it.place;
        const sp = place && it.kind === "event" ? T.spot(place) : null;
        if (sp && Number.isFinite(sp.x)) out.push({ id: r.id, icon: it.icon || "📝", text: it.text || "", x: sp.x, z: sp.z });
    }
    return out.concat(askNeeds());
}
/** 2c: the errands she said yes to (errands.js) with a door in this town → the same shape. */
function askNeeds() {
    const T = ctx.town;
    if (!T || !T.active || !T.spot) return [];
    const out = [];
    for (const a of openAsks()) {
        let sp = null;
        try { sp = T.spot(a.place); } catch (e) { sp = null; }
        if (sp && Number.isFinite(sp.x)) out.push({ id: "ask:" + a.id, icon: a.icon, text: a.text, x: sp.x, z: sp.z });
    }
    return out;
}

function needGlyph(g, U, x, y, icon) {
    g.save(); g.translate(x, y); g.scale(U, U);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.arc(1, 1.5, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFF8E1"; g.strokeStyle = "#E65100"; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    g.font = "11px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(icon, 0, 0.5);
    g.restore();
}

/** Wire it. `live` = stage 2 is on for her right now. */
export function initNeeds(live) {
    const on2 = () => live() && phoneCan();
    TOWN_LAYERS.push({ id: "purposeNeeds", draw(g, px, py, U, T) {
        if (!on2()) return;
        try { for (const n of openNeeds()) if (!T || !T.id || T.id === (ctx.town && ctx.town.id)) needGlyph(g, U, px(n.x, n.z), py(n.x, n.z), n.icon); } catch (e) { console.error("[purpose] needs layer", e); }
    } });
    MAP_NOTES.push({ id: "purposeNeeds", html() {
        if (!on2()) return "";
        const n = openNeeds().length;
        if (!n) return "";
        return `<div class="lp-row pp-needs"><span class="lp-av" style="--c:#E65100">📝</span><span class="lp-tx"><b>${L.needsRow(n)}</b><small>${L.needsSub}</small></span></div>`;
    } });
    // the Max's radar: near a place on her list (the phone store owns the glow + the one rumble)
    // (registered once, when the phone store has the hook — it may land after us: asked again on each town:enter)
    const G = { done: false };
    const reg = () => {
        if (G.done || !ctx.phonestore || !ctx.phonestore.glowNear) return;
        G.done = true;
        try { ctx.phonestore.glowNear((x, z) => on2() && openNeeds().some(n => Math.hypot(n.x - x, n.z - z) < NEEDS.glow)); } catch (e) { console.warn("[purpose] glowNear", e); }
    };
    on("boot", reg); on("town:enter", reg);
}

export const NEEDS_DBG = { openNeeds, phoneCan };
