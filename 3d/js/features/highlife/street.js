// features/highlife/street.js — 🕶️ LANDING 5 (E): the culture on Gelt Street's kerb, cheap in draws. Through ci/wallst's
// `addStand` (a free kerb spot each): TICK & TOCK's WATCH WINDOW (a lit box: one canvas, 3 draws) and A TOWN CAR idling at
// the kerb (one merged body + a canvas plate, 3 draws). People who TALK like it (more of the street's lines through wallst's
// GREET), and THE SHINE MAN'S RUMOUR — buying a shine (wallst:buy "shine") gets a tip on a ticker that may be TRUE: half
// the time ci/stocks really moves it (`ctx.stocks.move` — capped, logged, the same for friends), the rest is just talk;
// the next shine he says which it was. Parody only; no real brand, person or firm.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { canvasPlane } from "../interiors/fx.js";
import { GREET } from "../wallst/who.js";
import { S, live, holy, roll, note } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const SX = { force: {}, said: "", stands: 0 };
// ── people who talk like it (added once to the street's own lines) ──
const MORE = ["My bonus has a bonus.", "Lunch is for people who don't have a SECOND lunch.", "I'm not loud. I'm LIQUID.", "Buy the rumour, sell the rumour, buy it back, it's a hobby.",
    "Don't look at my watch. Look at it. LOOK at it.", "I had a car take me two blocks. It's about the principle. The principle is a car."];
if (Array.isArray(GREET.any) && !GREET.any.includes(MORE[0])) GREET.any.push(...MORE);

const OWN = { own: x => x };                       // (the street disposes its own group: no room set to own these)
function plate(w, h, draw) { const p = canvasPlane(OWN, w, h, draw, { px: 256, lit: true }); p.redraw(); return p.mesh; }
/** TICK & TOCK — a watch window on the kerb (a lit glass box on a plinth). */
export function watchWindow(K) {
    const g = new THREE.Group(); g.name = "HLWatchWindow";
    const m = new THREE.MeshStandardMaterial({ color: "#3e2723", roughness: 0.6 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.7), m); base.position.y = 0.45; g.add(base);
    const face = plate(1.5, 1.0, (c, w, h) => {
        c.fillStyle = "#101010"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a227"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
        for (let i = 0; i < 3; i++) { const x = w * (0.2 + i * 0.3), y = h * 0.5; c.fillStyle = "#c9a227"; c.beginPath(); c.arc(x, y, h * 0.16, 0, 7); c.fill(); c.fillStyle = "#fffde7"; c.beginPath(); c.arc(x, y, h * 0.12, 0, 7); c.fill(); c.strokeStyle = "#212121"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * 0.09); c.moveTo(x, y); c.lineTo(x + h * 0.06, y); c.stroke(); }
        c.fillStyle = "#c9a227"; c.font = `700 ${h * 0.13}px Georgia, serif`; c.textAlign = "center"; c.fillText("TICK & TOCK", w / 2, h * 0.17);
        c.font = `500 ${h * 0.08}px Georgia, serif`; c.fillStyle = "#e0e0e0"; c.fillText("if you have to ask, you can't afford the box", w / 2, h * 0.9);
    });
    face.position.set(0, 1.45, 0); g.add(face);
    const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.01; g.add(back);
    g.position.set(K.x, 0, K.z); if (K.fx != null) g.rotation.y = Math.atan2(K.fx, K.fz);
    SX.stands++;
    return g;
}
/** A town car idling at the kerb (long, black, a little too shiny). */
export function townCar(K) {
    const g = new THREE.Group(); g.name = "HLTownCar";
    const m = new THREE.MeshStandardMaterial({ color: "#111111", roughness: 0.25, metalness: 0.6 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 5.2), m); body.position.y = 0.55; g.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.6), new THREE.MeshStandardMaterial({ color: "#78909c", roughness: 0.1, metalness: 0.5 })); top.position.set(0, 1.15, -0.2); g.add(top);
    // four wheels in ONE mesh (a draw, not four)
    const wl = []; for (const [x, z] of [[-0.85, 1.6], [0.85, 1.6], [-0.85, -1.7], [0.85, -1.7]]) { const w = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12); w.rotateZ(Math.PI / 2); w.translate(x, 0.36, z); wl.push(w); }
    const wheels = new THREE.Mesh(mergeGeometries(wl), new THREE.MeshStandardMaterial({ color: "#212121", roughness: 0.9 })); g.add(wheels);
    body.position.y = 0.72;
    const tag = plate(0.6, 0.18, (c, w, h) => { c.fillStyle = "#fffde7"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a237e"; c.font = `700 ${h * 0.7}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GELT 1", w / 2, h / 2); });
    tag.position.set(0, 0.45, -2.61); tag.rotation.y = Math.PI; g.add(tag);
    g.position.set(K.x, 0, K.z); if (K.fx != null) g.rotation.y = Math.atan2(-K.fz, K.fx);
    SX.stands++;
    return g;
}
/** The kerb stand's colliders (town-local circles): the window + three along the town car's length (it stood see-through). */
export function kerbCols(x, z, ry) {
    const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz, r) => [x + lx * c + lz * s, z - lx * s + lz * c, r];
    return [at(0, 0, 0.9), at(-2.3, 1.5, 1.0), at(-2.3, 3.2, 1.0), at(-2.3, 4.9, 1.0)];
}
on("boot", () => {
    // (ONE kerb spot: the window on it, the town car idling a few metres along the kerb — the kerbs are few, the carts come first)
    try { if (ctx.wallst && ctx.wallst.addStand) ctx.wallst.addStand(K => { if (!live()) return null; const g = new THREE.Group(); g.name = "HLKerb"; const w = watchWindow({ x: 0, z: 0 }), c = townCar({ x: -2.3, z: 3.2 }); c.rotation.y = 0; g.add(w, c); g.position.set(K.x, 0, K.z); if (K.fx != null) g.rotation.y = Math.atan2(K.fx, K.fz); return { obj: g, cols: kerbCols(K.x, K.z, g.rotation.y) }; }); }
    catch (e) { console.warn("[highlife] stands", e); }
});

// ── 👞 the shine man's rumour ──
const R0 = () => (S.rumour && typeof S.rumour === "object" ? S.rumour : null);
export function rumour() {
    if (!live() || holy()) return "";
    const old = R0();
    let line = "";
    if (old && !old.told) { old.told = true; line = old.true ? `"${old.name}? Told you. I hear everything down here. Shoes talk." ` : `"${old.name}? Eh. I heard wrong. The shoes lied." `; }
    let rows = [];
    try { rows = ctx.stocks && ctx.stocks.on && ctx.stocks.tickers ? ctx.stocks.tickers() : []; } catch (e) { rows = []; }
    if (!rows.length) { SX.said = line + "\"Between you and me? Everybody's nervous. Nervous is good for shoes.\""; return SX.said; }
    const r = rows[Math.floor(roll() * rows.length) % rows.length], tru = SX.force.true != null ? !!SX.force.true : roll() < 0.5;
    S.rumour = { t: r.t, name: r.short || r.name || r.t, true: tru, told: false, day: S.played }; saveSoon();
    if (tru) { try { ctx.stocks.move(r.t, 0.03, "a shoeshine rumour", { src: "highlife" }); if (ctx.stocks.know) ctx.stocks.know(r.t, "rumour", Date.now(), "shine"); } catch (e) { /* */ } }
    note("rumour", { t: r.t, true: tru });
    SX.said = `${line}"Psst. ${S.rumour.name}. Going up. I heard it from a loafer. Very reliable loafer."`;
    return SX.said;
}
on("wallst:buy", e => {
    if (!e || e.id !== "shine" || !live()) return;
    const line = rumour();
    try { const o = ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu && ctx.foot.debug.F.lulu.obj; if (line && o && ctx.foot.say) setTimeout(() => ctx.foot.say(o, `The shine man: ${line}`, 4), 2600); } catch (x) { /* */ }
});
export const api = { SX, rumour, watchWindow, townCar, kerbCols, talks: () => GREET.any.includes(MORE[0]) };
