// features/clothes/closet.js — 🚪 HER CLOSET: the one place at home where she changes (the owner: "a closet in lulus
// homes that she needs to be in to change her clothes"). A wardrobe in her room at Ima's (changing only — Ima's house
// stays undecorated, features/decor/moveout.js) and in every home she owns (features/realestate). ✋ → the mirror view
// + one small card: what she owns, slot by slot (a tile = put it in the look; her plain piece = take it out), a preview
// on her as she picks, 👗 Put it on (the same spin as the fitting room) and up to 3 saved looks.
// placeCloset(rt, { x, z, ry, col, where }) — the rooms call it (one line each); `ry` = which way the doors face.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { pick } from "../interiors/engine.js";
import { openCard, cardTick, closeCard, cardOpen, cardSay, repaint } from "../shops/card.js";
import { SLOTS, LULU, pieceById, BASE, OWN } from "./data.js";
import { S, current, owns, wear, dress, clean } from "./wear.js";
import { changeAnim, besideCard, walkPath } from "./stage.js";
import { tagOf as limitedTag } from "./limited.js";
import { garment } from "./art.js";
import { kindOf, KINDS, lookPic } from "./kinds.js";
import { LOOKS } from "./newcuts.js";

// The card never stands in front of her: on a phone held upright (or any tall screen) it is the lower part, she the upper one; on its side, on a computer and a TV it is the right part, she the
// left one (stage.js › besideCard frames her in what's left). Only the clothes scroll; the buttons are always in reach.
css("closet-card", `
.card.decor-card.shops-card.closet-card { display: flex; flex-direction: column; overflow: hidden; }
body:has(.screen > .closet-card) .day-chip { visibility: hidden; }          /* (the day's list lay across her forehead) */
.closet-card .dp.sp { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; } .closet-card .dp-head, .closet-card .menu { flex: none; }
.card.decor-card.closet-card .sp-main { display: flex; flex-direction: column; align-items: stretch; gap: 4px; min-height: 0; flex: 1 1 auto; } .closet-card .sp-hero { display: none; }
.closet-card .sp-feat { flex: none; align-items: flex-start; } .closet-card .sp-feat .dp-desc { text-align: left; min-height: 2.6em; }
.card.decor-card.shops-card.closet-card .sp-main > .dp-row { overflow-y: auto; min-height: 0; flex: 1 1 auto; padding: 4px 3px 6px; grid-auto-rows: max-content; align-content: start; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
@media (min-width: 561px) and (min-height: 461px) { .card.decor-card.shops-card.closet-card .menu { flex-wrap: nowrap; } .card.decor-card.shops-card.closet-card .menu .btn { width: auto; flex: 0 1 auto; } }
@media (max-aspect-ratio: 1/1) { .card.decor-card.shops-card.closet-card { max-height: 47vh; } }
@media (min-aspect-ratio: 1/1) {
  body.decor-picking .screen:has(> .closet-card) { align-items: center; justify-content: flex-end; background: linear-gradient(90deg, rgba(43,27,46,0) 50%, rgba(43,27,46,.22)); }
  .card.decor-card.shops-card.closet-card { width: min(54vw, 640px); max-height: 100%; } body.tv .card.decor-card.shops-card.closet-card { width: min(54vw, 1000px); } }
@media (max-height: 460px) { .card.decor-card.shops-card.closet-card .menu { flex-wrap: nowrap; gap: 5px; } .card.decor-card.shops-card.closet-card .menu .btn { padding: 5px 9px; font-size: 12.5px; } }
@media (max-width: 560px) { .card.decor-card.shops-card.closet-card .menu { flex-wrap: nowrap; gap: 5px; } .card.decor-card.shops-card.closet-card .menu .btn { padding: 7px 8px; font-size: 13px; } }
`);

export const MAX_LOOKS = 6;
/** What a saved look can be called: ✏️ goes through them (a pad has no keyboard); its first name is what the shop calls it, or the next one here. */
const NAMES = ["Everyday", "Sunday", "Work", "Shabbos", "A simcha", "Errands", "Comfy", "Fancy", "The lucky one", "Don't ask"];
const nameOf = (o, i) => (o && typeof o.nm === "string" && o.nm ? o.nm.slice(0, 24) : `Look ${i + 1}`);
const W = 1.05, D = 0.55, H = 2.05;

/** Build the wardrobe at (x, z) facing ry (0 = doors toward +z) + its collider + the ✋ spot in front of it. */
export function placeCloset(rt, { x, z, ry = 0, col = null, where = "home" } = {}) {
    const g = new THREE.Group();
    const M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    const add = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, d)), m); o.position.set(px, py, pz); o.castShadow = false; o.receiveShadow = true; g.add(o); return o; };
    const wood = M(where === "ima" ? "#F3E9DC" : "#EFE7F1"), trim = M("#C9A0B4"), knob = M("#C9A227");
    add(W, H, D, wood, 0, H / 2, 0);
    add(W + 0.06, 0.06, D + 0.04, trim, 0, H + 0.03, 0);
    const doors = [];
    for (const s of [-1, 1]) {
        const pivot = new THREE.Group(); pivot.position.set(s * W / 2, 0, D / 2 + 0.01); g.add(pivot);
        const d = new THREE.Mesh(rt.own(new THREE.BoxGeometry(W / 2 - 0.02, H - 0.12, 0.03)), wood);
        d.position.set(-s * (W / 4), H / 2, 0.015); pivot.add(d);
        const k = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.025, 8, 6)), knob); k.position.set(-s * (W / 2 - 0.08), H / 2, 0.04); pivot.add(k);
        doors.push({ pivot, s });
    }
    // a few things hanging inside (her colours, seen when the doors open)
    const owned = S.owned.map(pieceById).filter(p => p && (p.slot === "top" || p.slot === "outer" || p.slot === "skirt")).slice(0, 5);
    const hang = owned.length ? owned.map(p => p.color) : [BASE.top, BASE.skirt, "#F8BBD0"];
    hang.forEach((c, i) => add(0.07, 0.75, 0.38, M(c), -0.36 + i * (0.72 / Math.max(1, hang.length - 1)), H - 0.62, 0));
    g.position.set(x, 0, z); g.rotation.y = ry;
    rt.add(g);
    const fx = Math.sin(ry), fz = Math.cos(ry);
    if (col) {
        const hw = Math.abs(fz) > 0.5 ? W / 2 : D / 2, hd = Math.abs(fz) > 0.5 ? D / 2 : W / 2;
        col("closet", x - hw - 0.02, x + hw + 0.02, z - hd - 0.02, z + hd + 0.02);
    }
    const spot = { x: x + fx * 0.95, z: z + fz * 0.95 };
    rt.data.closet = { g, doors, spot, x, z, ry, open: 0, want: 0, last: performance.now() };
    rt.every(0, 0, r => { const C = r.data.closet, t = performance.now(); if (C) { closetTick(r, Math.min(0.1, (t - C.last) / 1000)); C.last = t; } }, { gate: false, first: 0 });   // (the doors: every frame)
    rt.hot({ id: "closet", x: spot.x, z: spot.z, r: 1.05, label: "👗 Closet — change clothes", action: r => openCloset(r) });
    return rt.data.closet;
}
/** The doors swing toward `want` (run every frame by the room's timer above). */
export function closetTick(rt, dt) {
    const C = rt && rt.data && rt.data.closet;
    if (!C) return;
    C.open += (C.want - C.open) * Math.min(1, dt * 8);
    for (const d of C.doors) d.pivot.rotation.y = d.s * C.open * (d.wide ? 3.05 : 1.7);
}

/** The card: tiles = the saved looks, then her pieces slot by slot (+ her own plain piece to take one off). */
async function openCloset(rt) {
    const C = rt.data.closet;
    if (!C || rt.disposed) return;
    await walkPath(rt, C.spot.x, C.spot.z, 6);
    if (rt.disposed) return;
    C.want = 1;
    // (a door that would swing in between her and the lens folds right back along the closet's front: the lens stands on her +z side)
    for (const d of C.doors) { const at = d.pivot.getWorldPosition(new THREE.Vector3()), f = C.ry + d.s * 1.7, ex = at.x - d.s * Math.cos(f) * W / 2, ez = at.z + d.s * Math.sin(f) * W / 2; d.wide = Math.max(at.z, ez) > C.spot.z && Math.min(at.x, ex) < C.spot.x + 0.7 && Math.max(at.x, ex) > C.spot.x - 0.7; }
    // she turns to the camera (the room's front: the mirror), the open closet beside her, in the part of the screen the card leaves free
    const lensBack = besideCard(rt, () => (cardOpen() ? document.querySelector("#screenCard") : null));
    const before = current();
    let look = Object.assign({}, before), apply = false, box = false, again = false; rt.data.sawLook = false;
    const preview = () => dress(rt.lulu.obj, look);
    const tiles = [];
    // (a saved look: moving onto it shows it on her, one press wears it)
    const at = id => (/^look\d$/.test(id || "") ? +id.slice(4) : -1), saved = i => S.saved[i];
    S.saved.slice(0, MAX_LOOKS).forEach((o, i) => tiles.push({ id: "look" + i, icon: lookPic(Object.values(clean(o)).map(pieceById)), name: nameOf(o, i), kinds: ["saved"], desc: () => `<b>${nameOf(o, i)}</b> · ${describe(clean(o))}`,
        tag: () => (sameLook(before, clean(o)) ? "On" : "Wear it"), state: () => "owned", act: () => { look = keepOwned(clean(o)); apply = true; closeCard(true); } }));
    for (const sl of SLOTS) {
        const mine = S.owned.map(pieceById).filter(p => p && p.slot === sl.id && p.shop !== "own");
        const own = OWN.map(pieceById).find(p => p.slot === sl.id);
        if (own) {
            // her own piece is always there (the original look) — wearing it = no shop piece in that slot
            tiles.push({ id: own.id, dot: own.color, icon: garment(own), name: own.name, desc: () => `<b>${own.brand}</b> · ${own.line}`, state: () => "owned",
                tag: () => (!look[sl.id] || look[sl.id] === own.id ? "On" : "Mine"), kinds: [kindOf(own)], act: () => { delete look[sl.id]; preview(); } });
        } else if (mine.length) {
            tiles.push({ id: "plain:" + sl.id, icon: sl.icon, name: sl.id === "outer" ? "No coat" : "No extra",
                desc: () => (sl.id === "outer" ? "Nothing over it." : "Nothing extra."), state: () => "owned", tag: () => (!look[sl.id] ? "On" : ""), kinds: sl.id === "outer" ? ["coats"] : ["bags", "head", "more"],
                act: () => { delete look[sl.id]; preview(); } });
        }
        for (const p of mine) {
            const lt = () => limitedTag(p.id);          // (👜 a numbered piece: "No. 17 of 50")
            tiles.push({ id: p.id, dot: p.color, icon: garment(p), name: p.name, desc: () => `<b>${p.brand}</b> · ${lt() ? `<b>${lt().line}</b> ` : ""}${p.line}`, state: () => "owned",
                tag: () => (look[sl.id] === p.id ? "On" : lt() ? lt().tag : ""), kinds: [kindOf(p)], act: () => { look[sl.id] = p.id; if (sl.id === "skirt" && (pieceById(look.top) || {}).whole) delete look.top; preview(); } });
        }
    }
    await rt.runMode({
        start() {
            openCard({
                title: "👗 My closet", tiles, focus: tiles[0].id, cls: "closet-card",
                filters: [{ id: "all", label: "All" }, ...(S.saved.length ? [{ id: "saved", label: "⭐ My looks" }] : []), ...Object.keys(KINDS).filter(k => tiles.some(t => (t.kinds || []).includes(k))).map(k => ({ id: k, label: KINDS[k] }))],
                onFocus: id => { const i = at(id); if (i >= 0) dress(rt.lulu.obj, keepOwned(clean(saved(i)))); else if (rt.data.sawLook) preview(); rt.data.sawLook = i >= 0; },
                buttons: [
                    { id: "on", label: "👗 Put it on", action: id => { if (at(id) >= 0) look = keepOwned(clean(saved(at(id)))); apply = true; closeCard(true); } },
                    { id: "box", label: "💎 Jewelry box", visible: () => !!(ctx.jewels && ctx.jewels.on && ctx.jewels.count() > 0), action: () => { box = true; closeCard(true); } },          // (features/jewels/box.js)
                    { id: "name", label: "✏️ Name", visible: id => at(id) >= 0, action: id => { const o = saved(at(id)), k = NAMES.indexOf(o.nm); o.nm = NAMES[(k + 1) % NAMES.length]; saveSoon(); const b = document.querySelector(`#screenCard [data-opt="${id}"] b`), t = tiles.find(q => q.id === id); t.name = o.nm; if (b) b.textContent = o.nm; repaint(); } },
                    { id: "save", label: id => (at(id) >= 0 ? "🗑️ Forget it" : "💾 Save look"), visible: id => at(id) >= 0 || Object.keys(look).length > 0,
                        action: id => { if (at(id) >= 0) { S.saved.splice(at(id), 1); saveSoon(); again = true; closeCard(true); return; }
                            if (S.saved.length >= MAX_LOOKS && !S.saved.some(q => sameLook(clean(q), look))) { cardSay(`That's ${MAX_LOOKS} looks. Forget one of them first.`); return; } saveLook(look); cardSay(`Saved as "${nameOf(S.saved[S.saved.length - 1], S.saved.length - 1)}". ⭐`); } },
                ],
            });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); },
    });
    if (rt.disposed) { lensBack(); return; }
    if (apply && !sameLook(look, before)) {
        dress(rt.lulu.obj, before);
        await changeAnim(rt, () => wear(look, "closet"));
        if (rt.disposed) { lensBack(); return; }
        rt.bubble(pick(LULU.changed), rt.lulu.obj, 2);
        await rt.wait(0.9);
        if (rt.disposed) { lensBack(); return; }
    } else dress(rt.lulu.obj, before);          // (a preview she didn't keep: back to what she has on)
    if (again) { lensBack(); rt.faceTo = null; return openCloset(rt); }
    if (box) { lensBack(); await ctx.jewels.openBox(rt); if (rt.disposed) return; }
    C.want = 0;
    lensBack();
    rt.faceTo = null;
}

const keepOwned = o => { for (const k of Object.keys(o)) if (!owns(o[k])) delete o[k]; return o; };
const plain = id => (!id || OWN.includes(id) ? "" : id);       // (her own piece = the original look = nothing in that slot)
const sameLook = (a, b) => SLOTS.every(s => plain(a[s.id]) === plain(b[s.id]));
function describe(o) {
    const names = Object.values(o).map(id => (pieceById(id) || {}).name).filter(Boolean);
    return names.length ? names.join(" · ") : "Her usual look.";
}
/** Keep a look (≤ MAX_LOOKS; the closet asks her to forget one first). It gets a name: the shop's own for a whole look, else the next of NAMES nobody has yet. */
export function saveLook(o) {
    const c = clean(o);
    if (!Object.keys(c).length) return false;
    if (S.saved.some(s => sameLook(clean(s), c))) return true;
    const l = Object.values(LOOKS).flat().find(q => q.pieces.every(id => Object.values(c).includes(id))), used = S.saved.map(s => s.nm); c.nm = l ? l.name : NAMES.find(n => !used.includes(n)) || NAMES[0];
    S.saved.push(c);
    while (S.saved.length > MAX_LOOKS) S.saved.shift();
    saveSoon();
    emit("clothes:saved", { n: S.saved.length });
    return true;
}

export const closetDebug = { openCloset, saveLook, MAX_LOOKS };
