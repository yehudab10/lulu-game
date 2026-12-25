// features/gallery/hang.js — 🔨 SHE HANGS IT WHERE SHE LIKES. In any room that is hers (own.js › placeOf): what hangs there is drawn, a parcel by the door holds what doesn't
// hang anywhere yet. ✋ the parcel → pick a piece → she walks round with it and it is already THERE, on the wall she looks at, where it fits (walls.js) → ✋ "here" → the lens
// squares up, the piece follows a thumb, a mouse or the stick → hang it. ✋ a piece that hangs: look, move, swap, turn, take down.
import * as THREE from "three";
import { ctx, css, on, hook, emit } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import { tone, noise } from "../interiors/fx.js";
import { current } from "../interiors/engine.js";
import { PIECE, ARTISTS, MOVERS } from "./data.js";
import { S, at, byU, loose, holy, hang, down, placeOf, worthOf, artOn } from "./own.js";
import { ArtSet, outer, thumb } from "./make.js";
import { Geo } from "./solids.js";
import { WHY, wallsFrom, fitWall, nearWall, fitFloor, nearFloor, foot, byDoor, cast } from "./walls.js";
import { Shot, stepAside } from "./lens.js";

export const HG = { rt: null, place: null, set: null, crate: null, carry: null, movers: null, err: null, open: null };
const fail = (w, e) => { if (!HG.err) HG.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[gallery]", w, e); };
const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const VOICE = { emoji: "🎨", color: "#E91E63" };
export const SAY = {
    hung: ["There. It looked smaller in the shop.", "I have ART. On a WALL. That I own. The wall AND the art.", "Is it straight? Don't tell me.", "Now I need a robe.", "It's looking at me. Good."],
    floor: ["There. I'll walk into it every night. For culture.", "Perfect. Nobody can use that corner ever again."],
    flip: ["Is that the top? It has more top this way.", "They delivered it like this. Maybe they know something."],
    movers: [["a", "Where d'you want it?"], ["b", "This side up."], ["a", "Which side?"], ["b", "…This side."], ["a", "It's art. There's no wrong side."], ["b", "Sign here. And here. That one's for a couch."], ["a", "Mazel tov. Don't lean on it."]],
};

css("gallery-hang", `
#artBar { position: fixed; z-index: 9; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); transform: translate(-50%, 24px); display: flex; gap: 10px; align-items: center; opacity: 0; pointer-events: none; transition: opacity .2s, transform .25s cubic-bezier(.2,.8,.2,1.2); }
#artBar.on { opacity: 1; transform: translate(-50%, 0); } #artBar.on button { pointer-events: auto; }
#artBar button { font: 800 17px var(--font); min-height: 54px; padding: 8px 18px; border-radius: 18px; border: 3px solid #2B1B2E; background: #FFF8EE; color: #2B1B2E; box-shadow: 0 4px 0 #2B1B2E; display: flex; align-items: center; gap: 8px; white-space: nowrap; cursor: pointer; transition: transform .1s, background .2s, opacity .2s; }
#artBar button svg { width: 26px; height: 26px; flex: none; } #artBar button:active { transform: translateY(4px); box-shadow: 0 0 0 #2B1B2E; } #artBar .yes { background: #FF4F9A; color: #fff; } #artBar.bad .yes { background: #CFC6CC; color: #6E6470; }
#artBar .glyph { font-size: 13px; } body.touch #artBar .glyph { display: none; }
#artWhy { position: fixed; z-index: 9; left: 50%; bottom: calc(max(16px, env(safe-area-inset-bottom)) + 74px); transform: translateX(-50%); background: rgba(43,27,46,.9); color: #FFF8EE; font: 700 15px var(--font); border-radius: 999px; padding: 7px 16px; opacity: 0; transition: opacity .2s; pointer-events: none; white-space: nowrap; max-width: 94vw; } #artWhy.on { opacity: 1; }
body.art-placing #touch .stickbase, body.art-placing #tx_intTalk { visibility: hidden; }
body.art-carry #tx_intLeave { display: none !important; }
.art-pick { text-align: left; } .art-pick h3 { margin: 2px 4px 10px; font: 800 21px var(--font); } .art-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 10px; max-height: 52vh; overflow-y: auto; padding: 3px; }
.art-card { display: flex; flex-direction: column; gap: 6px; align-items: center; background: #fff; border: 3px solid transparent; border-radius: 16px; padding: 8px 8px 10px; font: 700 14px/1.2 var(--font); color: var(--ink); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.12); text-align: center; } .art-card .pic { width: 100%; height: 96px; display: grid; place-items: center; background: #EFEBE4; border-radius: 10px; overflow: hidden; } .art-card img { max-width: 100%; max-height: 96px; display: block; } .art-card.focus { border-color: var(--pink); transform: translateY(-2px); }
@media (max-height: 460px) { .art-grid { max-height: 46vh; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); } .art-card .pic { height: 66px; } .art-card img { max-height: 66px; } #artBar button { min-height: 46px; padding: 5px 14px; font-size: 15px; } #artWhy { bottom: calc(max(16px, env(safe-area-inset-bottom)) + 62px); } }
@media (max-width: 480px) { #artBar { gap: 8px; } #artBar button { flex-direction: column; gap: 3px; width: 29vw; padding: 9px 4px 8px; font-size: 14px; justify-content: center; position: relative; } #artBar .glyph { position: absolute; right: -4px; top: -9px; } #artWhy { bottom: calc(max(16px, env(safe-area-inset-bottom)) + 92px); } }
body.tv #artBar button { font-size: 25px; min-height: 72px; } body.tv #artWhy { font-size: 23px; bottom: 120px; }
`);
const ico = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PIC = { yes: ico(`<path d="M6 25l11-11M14 6l12 12-4 4L10 10z" fill="currentColor"/><path d="M22 5h5v5"/>`), turn: ico(`<path d="M26 16a10 10 0 1 1-3-7.200M26 4v6h-6"/>`), no: ico(`<path d="M8 8l16 16M24 8L8 24"/>`) };
const el = (id, html = "") => { const d = document.createElement("div"); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
const bar = el("artBar"), why = el("artWhy"); let press = null;
for (const [id, cls] of [["no", ""], ["turn", ""], ["yes", "yes"]]) { const b = document.createElement("button"); b.className = cls; b.dataset.act = id; b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); press = id; b.blur(); }); bar.appendChild(b); }
const words = (floor, busy) => { for (const b of bar.children) { const a = b.dataset.act, t = a === "yes" ? (floor ? "Put it here" : "Hang it") : a === "turn" ? "Turn it" : "Not here", w = `${PIC[a]}<span>${t}</span>${glyph(a === "yes" ? "confirm" : a === "turn" ? "tabNext" : "back")}`; if (b.dataset.w !== w) { b.dataset.w = w; b.innerHTML = w; } } bar.classList.toggle("on", busy); };
const sayWhy = k => { const w = k ? WHY[k] || k : ""; if (w) why.textContent = w; why.classList.toggle("on", !!w); bar.classList.toggle("bad", !!w); };

// ── what hangs in the room she's in ──
const others = (but = null) => HG.place ? at(HG.place.key).filter(o => o !== but) : [];
const avoid = () => { const p = HG.place && HG.place.p; try { return (p && p.avoid && p.avoid(HG.rt)) || []; } catch (e) { return []; } };
function shown() { const P = HG.place; if (!P) return []; if (P.guest) return (P.guest.pieces || []).filter(o => o && PIECE[o.id]); const c = HG.carry && HG.carry.o; return at(P.key).filter(o => o !== c); }
const P2 = () => !!(HG.place && HG.place.guest);
/** Draw the room's art again (after anything changed), its ✋ spots, what it stands on. */
export function draw() {
    const rt = HG.rt; if (HG.set) { HG.set.dispose(); HG.set = null; } if (!rt || rt.disposed || !HG.place) return; const list = shown();
    rt.hots = rt.hots.filter(h => !String(h.id).startsWith("art:")); rt.cols = rt.cols.filter(c => !String(c.id).startsWith("art:"));
    if (list.length) { HG.set = new ArtSet(list.map(o => ({ id: o.id, x: o.x, y: o.y, z: o.z, ry: o.ry, flip: !!o.f, eaten: !!o.e, copy: !!o.fake, lamp: true, uid: o.u }))); rt.set.add(HG.set.group); }
    for (const o of list) {
        const p = PIECE[o.id], nx = Math.sin(o.ry), nz = Math.cos(o.ry), out = p.kind === "wall" ? 0.8 : foot(o.id, 0).hz + 0.6; if (p.kind === "floor") { const f = foot(o.id, o.ry); rt.cols.push({ id: "art:" + o.u, x0: o.x - f.hx, x1: o.x + f.hx, z0: o.z - f.hz, z1: o.z + f.hz, on: true }); }
        rt.hot({ id: "art:" + (o.u != null ? o.u : o.id), x: o.x + nx * out, z: o.z + nz * out, r: p.kind === "wall" ? 1.05 : 1.2, label: () => (P2(o) ? `Look at ${p.title}` : `Look at my ${p.post ? "postcard" : p.title}`), enabled: () => !HG.carry, action: r => touch(r, o) });
    }
    crate(); for (const f of DRAWN) try { f(rt, HG.place); } catch (e) { fail("drawn", e); }
}
/** The parcel by the door: what is hers and hangs nowhere. */
function crate() {
    const rt = HG.rt, P = HG.place; if (HG.crate) { HG.crate.o.removeFromParent(); for (const x of HG.crate.own) x.dispose(); if (HG.crate.hot) rt.hots = rt.hots.filter(h => h !== HG.crate.hot); const at0 = HG.crate.at; HG.crate = null; if (P) P.crateAt = at0; }
    if (!rt || !P || !P.edit || P.guest) return; const list = loose().filter(o => !(HG.carry && HG.carry.o === o)); if (!list.length) return;
    let q = P.crateAt; if (!q) try { q = P.p.crate && P.p.crate(rt); } catch (e) { fail("crate", e); } if (!q) q = byDoor(rt); P.crateAt = q;
    const G = new Geo(), n = Math.min(3, list.length); for (let i = 0; i < n; i++) { const w = 0.72 - i * 0.12, h = 0.86 - i * 0.16; G.push(i * 0.05 - 0.04, h / 2 * 0.97, 0.02 + i * 0.075, -0.13, 0, 0); G.box(i % 2 ? "#B98A54" : "#C99A62", 0, 0, 0, w, h, 0.05); G.box("#E8D7A8", 0, 0, 0.0255, 0.06, h, 0.002); G.box("#E8D7A8", 0, h * 0.18, 0.026, w, 0.06, 0.002); if (i === n - 1) { G.box("#C62828", -w * 0.24, -h * 0.2, 0.028, 0.03, 0.17, 0.002); for (const s of [-1, 1]) G.box("#C62828", -w * 0.24 + s * 0.028, -h * 0.2 - 0.068, 0.028, 0.03, 0.09, 0.002, { rz: s * -0.8 }); G.box("#FFF8EE", w * 0.18, -h * 0.2, 0.028, w * 0.3, 0.12, 0.002); for (let k = 0; k < 3; k++) G.box("#6D5A66", w * 0.18, -h * 0.17 - k * 0.03, 0.03, w * 0.22, 0.007, 0.002); } G.pop(); }
    const g = G.geometry(), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), o = new THREE.Mesh(g, m); o.name = "ArtCrate"; o.position.set(q.x, 0, q.z); o.rotation.y = q.ry; o.castShadow = o.receiveShadow = true; rt.set.add(o);
    const h = rt.hot({ id: "art:crate", x: q.x + Math.sin(q.ry) * 0.55, z: q.z + Math.cos(q.ry) * 0.55, r: 1.15, label: () => { const k = loose(); return k.length === 1 ? `Hang ${PIECE[k[0].id].title}` : `Hang my art (${k.length})`; }, enabled: () => !HG.carry, action: fromCrate }); HG.crate = { o, own: [g, m], at: q, hot: h };
}
async function fromCrate(rt) { const list = loose(); const o = list.length === 1 ? list[0] : byU(await choosePiece(rt, list, "Which one?")); if (o && !rt.disposed) carry(rt, o); }

/** The card of pictures → a piece's number, or null. */
export function choosePiece(rt, list, title) {
    return new Promise(res => {
        let got = null, open = true; const done = u => { if (!open) return; got = u; open = false; H.hideScreen(); };
        rt.runMode({
            start() { H.showScreen(`<div class="art-pick"><h3>${title}</h3><div class="art-grid">${list.map(o => `<button class="art-card" data-u="${o.u}"><span class="pic"></span><span>${PIECE[o.id].title}</span></button>`).join("")}</div></div>`, [{ label: `Never mind ${glyph("back")}`, cls: "alt", action: () => done(null) }], { onBack: () => done(null), cls: "icons" }); const cards = [...H.screenCard().querySelectorAll(".art-card")]; for (const b of cards) b.addEventListener("click", () => done(+b.dataset.u)); let i = 0; const more = () => { const b = cards[i++]; if (!b || !open) return; const t = thumb((list.find(o => o.u === +b.dataset.u) || {}).id); if (t) b.querySelector(".pic").innerHTML = `<img alt="" src="${t}">`; setTimeout(more, 0); }; more(); HG.open = done; },
            update(r, dt, P) { if (open && (!H.screenOpen() || !H.screenCard().querySelector(".art-pick"))) open = false; if (open) H.menuInput(P); return !open; },
            stop() { if (open) { open = false; H.hideScreen(); } HG.open = null; res(got); },
        });
    });
}

// ── she walks round with it ──
const _dir = new THREE.Vector3(), _o = new THREE.Vector3();
export function carry(rt, o, back = null) {
    if (HG.carry) drop(false); const p = PIECE[o.id], set = new ArtSet([{ id: o.id, x: 0, y: 0, z: 0, ry: 0, lamp: false }], { light: false }), tip = new THREE.Group(); tip.add(set.group); const g = new THREE.Group(); g.add(tip); g.name = "ArtCarried"; rt.set.add(g);
    const ow = p.kind === "wall" ? outer(o.id).w : p.w, oh = p.kind === "wall" ? outer(o.id).h : (p.d || p.w), t = 0.035, em = new THREE.MeshBasicMaterial({ color: "#35C46A", toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }), eg = [], edge = new THREE.Group(); for (const s of [-1, 1]) for (const v of [0, 1]) { const q = new THREE.PlaneGeometry(v ? t : ow + 0.14, v ? oh + 0.14 : t); eg.push(q); const m = new THREE.Mesh(q, em); m.position.set(v ? s * (ow / 2 + 0.07) : 0, v ? 0 : s * (oh / 2 + 0.07), 0.012); edge.add(m); } if (p.kind === "floor") { edge.rotation.x = -Math.PI / 2; edge.position.y = 0.01; } g.add(edge); edge.visible = false;
    const c = HG.carry = { rt, o, p, set, g, tip, edge, em, eg, spot: null, why: "none", from: back, near0: rt.findNear, ask0: rt.askLeave, asking0: rt.asking, held: 0, key: "", tick: 0, f: o.f ? 1 : 0, placing: false };
    // (the room's ✋ is the piece's while she carries it, and "back" puts it down: the room's own come back with drop())
    c.hot = { id: "art:here", get x() { return rt.lulu.obj.position.x + Math.sin(rt.lulu.obj.rotation.y) * 0.3; }, get z() { return rt.lulu.obj.position.z + Math.cos(rt.lulu.obj.rotation.y) * 0.3; }, r: 99, label: () => (c.spot ? (p.kind === "wall" ? "Hang it here" : "Put it here") : c.why === "none" ? (p.kind === "wall" ? "Walk up to a wall" : "Walk to a free corner") : WHY[c.why]), action: r => (c.spot ? place(r) : r.bubble(WHY[c.why] || WHY.none, r.lulu.obj, 2.2)) };
    rt.findNear = () => c.hot; rt.askLeave = () => drop(true); rt.asking = true; document.body.classList.add("art-carry"); tone(420, 0.09, "triangle", 0.08, 560); draw(); aim(1); return c;
}
/** Put it down again: back to the parcel, or back where it hung. */
export function drop(said = false) {
    const c = HG.carry; if (!c) return; HG.carry = null; const rt = c.rt; delete rt.findNear; delete rt.askLeave; rt.asking = false; c.g.removeFromParent(); c.set.dispose(); c.em.dispose(); for (const q of c.eg) q.dispose(); document.body.classList.remove("art-carry", "art-placing"); words(false, false); sayWhy(""); if (!rt.disposed) { if (said) tone(300, 0.1, "triangle", 0.07, 220); draw(); }
}
/** Where would it go right now? The wall (the floor) in the middle of the picture. */
export function aim(dt) {
    const c = HG.carry, rt = c && c.rt; if (!c || c.placing || rt.disposed) return; const L = rt.lulu.obj.position, cam = rt.set.camera; if ((c.tick -= dt) <= 0) {
        c.tick = 0.09; let spot = null, w = "none"; cam.getWorldDirection(_dir);
        if (c.p.kind === "wall") {
            const flat = Math.hypot(_dir.x, _dir.z) || 1; _dir.set(_dir.x / flat, 0, _dir.z / flat); _o.set(L.x, L.y + 1.5, L.z); const h = outer(c.o.id).h, y = c.p.low ? h / 2 + 0.02 : Math.max(h / 2 + 0.35, 1.55), qs = wallsFrom(rt, _o, _dir, 6.5).map(q => Object.assign(q, { y })), ot = others(c.o), av = avoid(); for (const q of qs) { const k = fitWall(rt, c.o.id, q, ot, av); if (w === "none" || w === "wall") w = k; if (!k) { spot = q; break; } } if (!spot) for (const q of qs) if (!q.glass && (spot = nearWall(rt, c.o.id, q, ot, av))) break;
        } else { const flat = Math.hypot(_dir.x, _dir.z) || 1, r = foot(c.o.id, 0), d = Math.max(r.hx, r.hz) + 0.75, q = { x: L.x + _dir.x / flat * d, y: 0, z: L.z + _dir.z / flat * d, ry: Math.round((Math.atan2(-_dir.x, -_dir.z)) / (Math.PI / 4)) * Math.PI / 4 }; w = fitFloor(rt, c.o.id, q, others(c.o), avoid()); spot = w ? nearFloor(rt, c.o.id, q, others(c.o), avoid()) : q; c.ghost = q; }
        c.spot = spot; c.why = spot ? "" : w || "none"; }
    const s = c.spot, g = c.g, k = Math.min(1, dt * 14); c.tip.rotation.z = c.p.kind === "wall" && c.f ? Math.PI : 0; if (s) { const nx = Math.sin(s.ry), nz = Math.cos(s.ry), tx = s.x + nx * 0.004, tz = s.z + nz * 0.004; if (!c.on || Math.hypot(g.position.x - tx, g.position.z - tz) > 1.6) g.position.set(tx, s.y, tz); else g.position.lerp(_o.set(tx, s.y, tz), k); g.rotation.y = s.ry; g.scale.setScalar(1); c.on = true; c.edge.visible = true; c.em.color.set("#35C46A"); }
    else { // (no wall yet: she carries it in front of her)
        c.on = false; const ry = rt.lulu.obj.rotation.y, z = Math.min(1, 0.85 / Math.max(outer(c.o.id).w, c.p.h)); g.position.set(L.x + Math.sin(ry) * 0.42, L.y + (c.p.kind === "wall" ? 0.95 : 0.55), L.z + Math.cos(ry) * 0.42); g.rotation.y = ry; g.scale.setScalar(z); c.edge.visible = false; }
}

// ── the lens squares up: it follows her thumb ──
function place(rt) {
    const c = HG.carry; if (!c || !c.spot) return; const wall = c.p.kind === "wall", s = c.spot = Object.assign({}, c.spot), id = c.o.id; let bad = "", ok = Object.assign({}, s), res = null, drag = null, t = 0; c.placing = true; c.g.position.set(s.x, s.y, s.z); c.g.scale.setScalar(1);
    const L = rt.lulu.obj, back = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, aside = stepAside(rt, s, wall ? outer(id).w : c.p.w); if (!aside && wall) L.visible = false;
    const shot = new Shot(rt, () => ({ x: s.x, y: s.y, z: s.z, ry: s.ry, id }), { low: 0.2, pad: 1.55, side: 0.7 }), ux = Math.cos(s.ry), uz = -Math.sin(s.ry), free = e => !(e.target && e.target.closest && e.target.closest("button, .card, #dialog"));
    const dn = e => { if (free(e)) drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, mv = e => { if (!drag || e.pointerId !== drag.id) return; shift((e.clientX - drag.x) * shot.perPx, -(e.clientY - drag.y) * shot.perPx); drag.x = e.clientX; drag.y = e.clientY; }, up = e => { if (drag && e.pointerId === drag.id) drag = null; };
    const base = { ux: Math.cos(s.ry), uz: -Math.sin(s.ry), nx: Math.sin(s.ry), nz: Math.cos(s.ry) };
    function shift(a, b) { if (!a && !b) return; const B = rt.bounds; if (wall) { s.x += ux * a; s.z += uz * a; if (!c.p.low) s.y = clamp(s.y + b, outer(id).h / 2 + 0.02, 3.6); } else { s.x += base.ux * a - base.nx * b; s.z += base.uz * a - base.nz * b; } s.x = clamp(s.x, B.x0 - 0.7, B.x1 + 0.7); s.z = clamp(s.z, B.z0 - 0.7, B.z1 + 0.7); check(); }
    function check() { bad = wall ? fitWall(rt, id, s, others(c.o), avoid()) : fitFloor(rt, id, s, others(c.o), avoid()); if (!bad) ok = Object.assign({}, s); c.em.color.set(bad ? "#E5383B" : "#35C46A"); sayWhy(bad); }
    return rt.runMode({
        orbit: false, up: false,          // (no GET UP: the way back is on its own bar, "Not here")
        start() { document.body.classList.add("art-placing"); if (rt.bubbles) rt.bubbles.clear(); press = null; document.addEventListener("pointerdown", dn, true); document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", up, true); document.addEventListener("pointercancel", up, true); check(); },
        update(r, dt, P) {
            t += dt; words(!wall, true); if (Math.hypot(input.moveX, input.moveY) > 0.15 && !drag) { const v = 0.85 * dt * (input.boost ? 2 : 1); shift(input.moveX * v, -input.moveY * v); } c.g.position.set(s.x + base.nx * (wall ? 0.004 : 0), wall ? s.y : 0, s.z + base.nz * (wall ? 0.004 : 0)); c.g.rotation.y = s.ry; c.tip.rotation.z += ((wall && c.f ? Math.PI : 0) - c.tip.rotation.z) * Math.min(1, dt * 14); c.edge.visible = true; const a = press; press = null;
            if (a === "turn" || P.tabNext) { if (wall) { if (c.p.id !== "ext" && c.p.id !== "kugel") c.f = c.f ? 0 : 1; } else { s.ry += Math.PI / 4; check(); } tone(520, 0.06, "triangle", 0.08, 700); }
            if (t > 0.35 && (a === "yes" || P.confirm || P.interact)) { if (!bad) { res = Object.assign({}, s); return true; } tone(200, 0.12, "square", 0.06); s.x = ok.x; s.y = ok.y; s.z = ok.z; s.ry = ok.ry; check(); }
            return a === "no" || (t > 0.2 && P.back);
        },
        stop() { document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", up, true); document.removeEventListener("pointercancel", up, true); document.body.classList.remove("art-placing"); words(!wall, false); sayWhy(""); L.visible = true; shot.end(); c.placing = false; if (rt.disposed) return; L.position.x = back.x; L.position.z = back.z; L.rotation.y = back.ry; if (res) nail(rt, res); else c.tick = 0; },
    });
}
function nail(rt, s) {
    const c = HG.carry, o = c.o, first = !S.hung, f = c.f; hang(o, HG.place.key, s); o.f = f; drop(false); if (c.p.kind === "wall") { for (const k of [0, 0.17, 0.34]) { tone(190 + k * 90, 0.05, "square", 0.12, 90, k); } setTimeout(() => noise(0.05, 0.1, 1800), 340); } else tone(95, 0.2, "sine", 0.25, 55);
    rt.burst(new THREE.Vector3(s.x + Math.sin(s.ry) * 0.2, c.p.kind === "wall" ? s.y : 0.3, s.z + Math.cos(s.ry) * 0.2), ["#FFF8EE", "#E8D7A8", "#FFD740"], first ? 26 : 12, 1.6, 0.04); if (rt.lulu.act) rt.lulu.act("give"); rt.bubble(c.p.kind === "wall" && f ? pick(SAY.flip) : pick(c.p.kind === "wall" ? SAY.hung : SAY.floor), rt.lulu.obj, 3); emit("gallery:placed", { uid: o.u, id: o.id });
}

// ── a piece that hangs ──
export const MORE = [], DRAWN = [];      // DRAWN: fns(rt, place) after the room's art was drawn (theft.js: the clean square)      // (later steps: fns(rt, o) → [{ label, act }] | null — sell it, its papers…)
async function touch(rt, o) {
    const P = HG.place, p = PIECE[o.id], a = ARTISTS[p.by], floor = p.kind === "floor"; const L = rt.lulu.obj, was = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, side = stepAside(rt, o, floor ? p.w : outer(o.id).w); if (!side && !floor) L.visible = false; if (rt.bubbles) rt.bubbles.clear(); const shot = new Shot(rt, () => o, { low: 0.45, side: 0.5 });
    const free = !P.guest && P.edit, rest = free ? loose() : [], rows = [["Leave it", null]]; if (free) { rows.unshift(["Take it down", "down"]); if (rest.length) rows.unshift(["Swap it", "swap"]); if (!floor) rows.unshift([o.f ? "Turn it right side up" : "Turn it upside down", "turn"]); rows.unshift([floor ? "Move it" : "Hang it somewhere else", "move"]); for (const f of MORE) try { for (const r of f(rt, o) || []) rows.splice(rows.length - 1, 0, [r.label, r.act]); } catch (e) { fail("more", e); } }
    let i = -1; try { i = await rt.choose(p.title, `${a.name}, ${a.years}. ${(o.e ? "There's a nail. There was more." : p.text) || a.life}`, rows.map(r => r[0]), VOICE); } finally { shot.end(); if (!rt.disposed) { L.visible = true; L.position.x = was.x; L.position.z = was.z; L.rotation.y = was.ry; } } const act = i >= 0 && rows[i] ? rows[i][1] : null; if (!act || rt.disposed) return;
    if (typeof act === "function") return act(rt, o); if (act === "down") { down(o); tone(330, 0.12, "triangle", 0.09, 180); draw(); rt.bubble("Off the wall. The wall looks shy now.", L, 2.4); } if (act === "turn") { o.f = o.f ? 0 : 1; hang(o, o.k, o); draw(); tone(520, 0.06, "triangle", 0.08, 700); rt.bubble(o.f ? pick(SAY.flip) : "Right side up. I think. There's a signature.", L, 2.6); } if (act === "move") carry(rt, o); if (act === "swap") { const n = rest.length === 1 ? rest[0] : byU(await choosePiece(rt, rest, "Which one goes here?")); if (n && !rt.disposed) swap(rt, o, n); }
}
/** Another piece in the same place, if it fits there; else she carries it to look for one. */
export function swap(rt, o, n) {
    const p = PIECE[n.id], q = PIECE[o.id]; if (p.kind !== q.kind) { down(o); draw(); return carry(rt, n); } const s = { x: o.x, y: p.kind === "wall" ? (p.low ? p.h / 2 + 0.02 : Math.max(outer(n.id).h / 2 + 0.02, o.y)) : 0, z: o.z, ry: o.ry }, rest = others(o); rt.cols = rt.cols.filter(c => c.id !== "art:" + o.u); const g = p.kind === "wall" ? nearWall(rt, n.id, s, rest, avoid()) : nearFloor(rt, n.id, s, rest, avoid()); if (!g) { rt.bubble(WHY.wall, rt.lulu.obj, 2); draw(); return carry(rt, n); } down(o); hang(n, HG.place.key, g); draw(); tone(190, 0.05, "square", 0.12, 90); rt.bubble(pick(SAY.hung), rt.lulu.obj, 2.6);
}

// ── Motty and Shmotty ──
function movers(rt) {
    const list = S.own.filter(o => o.van); if (!list.length || !HG.place || !HG.place.edit || HG.place.guest || holy()) return; for (const o of list) o.van = 0; const q = (HG.crate && HG.crate.at) || byDoor(rt), nx = Math.sin(q.ry), nz = Math.cos(q.ry), D = rt.spots.door || q; const M = HG.movers = { t: 0, i: 0, next: 1.1, out: 0, ps: [] };
    for (const [id, s] of [["a", -1], ["b", 1]]) { const pt = new THREE.Vector3(q.x + nx * 0.5 + nz * s * 0.75, 0, q.z + nz * 0.5 - nx * s * 0.75); rt.collide(pt, 0.35); const rec = rt.person("artMover" + id, "npcMan", { x: pt.x, z: pt.z, ry: Math.atan2(q.x - pt.x, q.z - pt.z) }, { name: MOVERS[id], collide: false, colors: { Top: "#5D7B3A", Bottom: "#3E4A2C", Hair: id === "a" ? "#4A2F22" : "#B98A54" }, scale: id === "a" ? 1.05 : 0.96, faceLulu: true }); M.ps.push(rec); }
    M.D = { x: D.x, z: D.z }; emit("gallery:delivered", { n: list.length });
}
function moversTick(rt, dt) {
    const M = HG.movers; if (!M) return; M.t += dt; if (M.i < SAY.movers.length) { if ((M.next -= dt) <= 0 && !ctx.dialogOpen && !HG.carry) { const [w, l] = SAY.movers[M.i++], r = M.ps[w === "a" ? 0 : 1]; rt.bubble(l, r.p.obj, 2.1); r.p.act && Math.random() < 0.5 && r.p.act("give"); M.next = 2.25; } if (HG.carry) M.i = Math.max(M.i, SAY.movers.length - 1); return; }
    if ((M.next -= dt) > 0) return; let left = 0; M.ps.forEach((r, i) => { if (!r) return; const o = r.p.obj.position, dx = M.D.x - o.x, dz = M.D.z - o.z, d = Math.hypot(dx, dz); r.faceLulu = false; if (d < 0.35 || M.t > 40) { r.p.obj.removeFromParent(); const k = rt.people.indexOf(r); if (k >= 0) rt.people.splice(k, 1); delete rt.byId[r.id]; M.ps[i] = null; return; } left++; if (i && M.ps[0] && (M.lag = (M.lag || 0) + dt) < 0.8) return; o.x += dx / d * 1.6 * dt; o.z += dz / d * 1.6 * dt; r.pose.walk = 1.6; r.p.face(M.D.x, M.D.z, dt, 8); }); if (!left) HG.movers = null;
}

function enter() {
    const rt = current(); if (!rt || rt.disposed || !artOn()) return; const P = placeOf(rt); HG.rt = rt; HG.place = P; HG.set = HG.crate = HG.carry = HG.movers = null; if (!P) return; draw(); movers(rt);
}
export function leave() { if (HG.carry) drop(false); if (HG.set) HG.set.dispose(); if (HG.crate) for (const x of HG.crate.own) x.dispose(); HG.rt = HG.place = HG.set = HG.crate = HG.carry = HG.movers = null; }
on("interior:enter", () => { try { enter(); } catch (e) { fail("enter", e); } }); on("interior:leave", () => { try { leave(); } catch (e) { fail("exit", e); } });
/** A place's owner says: look again who this room belongs to (she just bought it, a friend's list came). */
export function again() { try { const rt = HG.rt || current(); if (!rt || rt.disposed || !rt.ready) return; if (HG.carry) drop(false); const p = placeOf(rt), old = HG.place; HG.rt = rt; HG.place = p; if (p && old && old.crateAt) p.crateAt = old.crateAt; draw(); if (!p) { rt.hots = rt.hots.filter(h => !String(h.id).startsWith("art:")); } } catch (e) { fail("again", e); } }
hook("hud", dt => { const rt = HG.rt; if (!rt || rt.disposed || !HG.place) return; dt = dt || 1 / 60; try { const p = rt.lulu.obj.position; if (HG.set) HG.set.tick(dt, p); if (HG.carry) aim(dt); moversTick(rt, dt); if (HG.crate) HG.crate.o.scale.y = 1; } catch (e) { fail("tick", e); } });
addTouchButton({ id: "artDown", emoji: "✖️", label: "PUT DOWN", action: "back", visible: () => !!(HG.carry && !HG.carry.placing && !ctx.dialogOpen) });
export { cast, worthOf };
