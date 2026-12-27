// features/abroad/kit.js — code-built pieces for the trip's rooms (the TKA island, the passport booths, the cabin, Ben
// Gurion): plain boxes merged into ONE vertex-coloured mesh per room (bake), canvas signs (cityhall/rooms.js › signTexture),
// and a black travel card between rooms (transit: the old room → her seat → the next room, never a frame of the street).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, registerState, setState, css } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { signTexture } from "../cityhall/rooms.js";

/** A box kit on room rt: box(w, h, d, colour, x, y, z, ry?) · sign(lines, x, y, z, w, h, opts) · col(id, x0, x1, z0, z1) · bake() */
export function kit(rt) {
    const own = o => (rt.own ? rt.own(o) : o);
    const boxes = [], mats = new Map();
    const mat = c => { if (!mats.has(c)) mats.set(c, own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }))); return mats.get(c); };
    const box = (w, h, d, c, x, y, z, ry = 0) => {
        const o = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), typeof c === "string" ? mat(c) : c);
        o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true;
        rt.add(o); boxes.push(o); return o;
    };
    const cyl = (r, h, c, x, y, z, seg = 10) => {
        const o = new THREE.Mesh(own(new THREE.CylinderGeometry(r, r, h, seg)), mat(c));
        o.position.set(x, y, z); rt.add(o); boxes.push(o); return o;
    };
    const sign = (lines, x, y, z, w, h, { bg = "#FFFFFF", fg = "#1B1B1B", font = 64, border = null, ry = 0, sizes = null, emissive = 0 } = {}) => {
        const tex = own(signTexture(lines, w, h, { bg, fg, font, border, sizes }));
        const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: emissive ? "#ffffff" : "#000000", emissiveMap: emissive ? tex : null, emissiveIntensity: emissive })));
        m.position.set(x, y, z); m.rotation.y = ry; rt.add(m);
        return m;
    };
    const col = (id, x0, x1, z0, z1) => { rt.cols.push({ id, x0, x1, z0, z1, on: true }); };
    /** Every plain opaque box so far → one mesh (call once, after the last box). */
    const bake = () => {
        const geos = [], c = new THREE.Color();
        for (const o of boxes) {
            const m = o.material;
            if (!o.parent || !m || m.transparent || m.map || !m.color) continue;
            o.updateMatrix();
            const g = o.geometry.clone().applyMatrix4(o.matrix);
            const n = g.attributes.position.count, colr = new Float32Array(n * 3);
            c.copy(m.color);
            for (let i = 0; i < n; i++) { colr[i * 3] = c.r; colr[i * 3 + 1] = c.g; colr[i * 3 + 2] = c.b; }
            g.setAttribute("color", new THREE.BufferAttribute(colr, 3));
            geos.push(g.index ? g.toNonIndexed() : g);
            o.parent.remove(o);
        }
        boxes.length = 0;
        if (!geos.length) return null;
        const geo = own(mergeGeometries(geos, false));
        for (const g of geos) g.dispose();
        const mesh = new THREE.Mesh(geo, own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.8 })));
        mesh.receiveShadow = true; mesh.name = "AbroadBaked";
        rt.add(mesh);
        return mesh;
    };
    return { box, cyl, sign, col, bake, mat };
}

// ── the travel card: between two rooms (a black card with one line, never a frame of the American street behind) ──
css("abroadTransit", `
#abroadCard { position: fixed; inset: 0; background: radial-gradient(ellipse at 50% 40%, #1A2A4A 0%, #070B16 70%); color: #fff; display: flex;
  flex-direction: column; align-items: center; justify-content: center; gap: 14px; opacity: 0; pointer-events: none; transition: opacity .45s;
  font: 700 26px var(--font, Fredoka, Arial, sans-serif); letter-spacing: .02em; text-align: center; padding: 0 24px; }
#abroadCard.on { opacity: 1; pointer-events: auto; }
#abroadCard .ac-plane { width: 96px; height: 96px; }
#abroadCard small { font-weight: 600; font-size: 16px; opacity: .75; }
@media (max-width: 560px) { #abroadCard { font-size: 20px; } }
body.tv #abroadCard { font-size: 40px; } body.tv #abroadCard small { font-size: 24px; }
`);
const card = document.createElement("div");
card.id = "abroadCard";
const PLANE = `<svg class="ac-plane" viewBox="0 0 64 64" aria-hidden="true"><path fill="#FFD54F" d="M60 28c0-2-2-3-4-3H40L26 6h-6l7 19H14l-5-6H4l3 9-3 9h5l5-6h13l-7 19h6l14-19h16c2 0 4-1 4-3z"/></svg>`;
const SVG = d => `<svg class="ac-plane" viewBox="0 0 64 64" aria-hidden="true"><path fill="#FFD54F" fill-rule="evenodd" d="${d}"/></svg>`, STAR = (x, y, r) => `M${x} ${y - r}L${x + r * 0.24} ${y - r * 0.24}L${x + r} ${y}L${x + r * 0.24} ${y + r * 0.24}L${x} ${y + r}L${x - r * 0.24} ${y + r * 0.24}L${x - r} ${y}L${x - r * 0.24} ${y - r * 0.24}z`;
/** The picture on the card: a plane, or (roadmap 110) wheels for a road, three stars for the end of Shabbos. */
const MARKS = { road: SVG("M6 42V20q0-4 4-4h34q3 0 5 3l8 11q2 2 2 5v7q0 3-3 3h-3a7 7 0 0 0-14 0H25a7 7 0 0 0-14 0H9q-3 0-3-3zM11 21v9h10v-9zM25 21v9h10v-9zM39 21v9h12l-6-9zM18 40a5 5 0 1 0 .1 0zM46 40a5 5 0 1 0 .1 0z"), stars: SVG(STAR(32, 18, 13) + STAR(15, 42, 10) + STAR(48, 44, 11)) };
document.body.insertBefore(card, document.getElementById("screen"));
const TR = { on: false, next: null, t: 0 };
export function cardShow(line, sub = "", mark = "") { card.innerHTML = `${MARKS[mark] || PLANE}<div class="ac-line">${line || ""}</div>${sub ? `<small>${sub}</small>` : ""}`; card.style.transition = "none"; card.classList.add("on"); void card.offsetWidth; card.style.transition = ""; }
export function cardHide() { card.classList.remove("on"); }
on("title", () => { TR.next = null; cardHide(); });          // (whatever it was on the way to: never a black card over the title)
export const cardUp = () => card.classList.contains("on");

registerState("abroadTransit", {
    hud: false, touch: false, pausable: false, world: false, driving: false,
    update(dt) {
        TR.t += dt;
        if (TR.next && TR.t >= TR.hold) { const f = TR.next; TR.next = null; try { f(); } catch (e) { console.error("[abroad] transit", e); cardHide(); } }
    },
    // (somebody else took her out of it before she got there — a friend's host started the game: that trip is off. The card stayed over everything, for good)
    exit() { if (TR.next) { TR.next = null; cardHide(); } },
});
/** Leave the room she's in for `next()` (which enters the next room) behind the card. Call from a room's exit callback. */
export function transit(next, line, sub = "", hold = 1.2, mark = "") {
    cardShow(line, sub, mark);
    TR.next = next; TR.t = 0; TR.hold = ctx.TEST ? Math.min(hold, 0.4) : hold;
    if (ctx.state !== "abroadTransit") setState("abroadTransit");
}
/** Run a destination's go() / start() (sync or a promise) from behind the card; the card lifts when it's done.
 *  → a promise of true, or false when it said no / threw (the caller falls back). */
export async function arrive(fn) {
    try { const ok = await fn(); if (ok === false) { return false; } cardHide(); return true; }
    catch (e) { console.error("[abroad] destination", e); return false; }
}
/** Enter interior `id` from the card (warm first) and lift the card when it's built. */
export async function enterRoom(id, opts) {
    const I = ctx.interiors[id];
    if (!I) { cardHide(); return false; }
    const st = ctx.state; try { await I.warm(); } catch (e) { /* the loading path */ }
    if (/^(abroadTransit|ilLift)$/.test(st) && ctx.state !== st) { cardHide(); return false; }      // (she's somewhere else by now)
    const ok = I.enter(opts);
    const t0 = performance.now();
    const lift = () => { const r = current(); if ((r && r.ready) || performance.now() - t0 > 20000 || ctx.state !== "interior") { cardHide(); return; } requestAnimationFrame(lift); };
    requestAnimationFrame(lift);
    return ok;
}
