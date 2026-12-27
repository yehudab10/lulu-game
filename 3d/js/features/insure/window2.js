// features/insure/window2.js — 🪟 WINDOW 2, in Nebech's own room (corporate/room.js › HOOKS: only when she walked in on floor 2): the counter with the sign over it, Mrs. Feinprint, the paper she
// signs with her own hand, page 40 under a glass on a chain (a claim is argued by finding the line that says yes), and Berel, who has been waiting since April.
import * as THREE from "three";
import { ctx, css, on } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { canvasPlane, sfx, tone, noise } from "../interiors/fx.js";
import { bakeGroup } from "../interiors/dress.js";
import { film } from "../interiors/film.js";
import { HOOKS, CUR, AT } from "../corporate/room.js";
import { inNow } from "../corporate/staff.js";
import { FEIN, BEREL, KIND, L, ARGUE, FILL } from "./data.js";
import * as R from "./rules.js";
import { drawSign, drawPage, drawGlass, lineY, penAt } from "./art.js";
import { S, FORCE, live, holy, offers, price, sell, stopPolicy, settle, card, pick, note } from "./index.js";

/** the counter: x0 … x1, its middle z; she stands on the door's side (−z) */
export const AT2 = { x0: -4.55, x1: -2.95, z: -2.35, top: 1.05 };
const CX = (AT2.x0 + AT2.x1) / 2, PW = 0.40, PH = 0.56, PZ = AT2.z - 0.02, Y = AT2.top + 0.004, fmt = n => `${Math.round(n).toLocaleString("en-US")} 💰`;
/** More business at the window (features/latelulu): fn(rt, F, two) → [[label, run]] — joins her one menu. */
export const EXTRA = [];
export const PP = { mode: null, force: {} };          // (tests: force.sign / force.lines = decided at once)
const inside = () => FORCE.hour != null || !!inNow("nebech", "recep");

HOOKS.build.push(rt => {
    if (!live() || CUR.co !== "nebech") return;
    const g = new THREE.Group(), mats = new Map(), M = c => mats.get(c) || (mats.set(c, rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }))), mats.get(c)), box = (c, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), M(c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); }, { x0, x1, z, top } = AT2;
    box("#263238", x0, x1, 0, top - 0.05, z - 0.14, z + 0.14); box("#ECE7DD", x0 - 0.06, x1 + 0.06, top - 0.05, top, z - 0.36, z + 0.3); box("#26A69A", x0 + 0.08, x1 - 0.08, 0.62, 0.68, z - 0.155, z - 0.14);
    for (const x of [x0 - 0.02, x1 - 0.05]) box("#455A64", x, x + 0.07, top, 2.25, z + 0.2, z + 0.27); box("#455A64", x0 - 0.02, x1 + 0.02, 2.2, 2.27, z + 0.19, z + 0.28);          // the window's frame
    box("#37474F", x0 + 0.1, x0 + 0.42, top, top + 0.16, z + 0.0, z + 0.2); box("#90A4AE", x0 + 0.13, x0 + 0.39, top + 0.16, top + 0.18, z + 0.02, z + 0.18);          // the tray that says IN and has never said OUT
    for (let i = 0; i < 5; i++) box(["#FFF8E1", "#E0F2F1", "#FFF8E1", "#FCE4EC", "#FFFDE7"][i], x1 - 0.42 + i * 0.006, x1 - 0.14 + i * 0.006, top + i * 0.03, top + 0.026 + i * 0.03, z - 0.02, z + 0.2); box("#C62828", x1 - 0.52, x1 - 0.46, top, top + 0.09, z + 0.02, z + 0.08);          // files, the stamp
    bakeGroup(rt, g); rt.add(g); rt.cols.push({ id: "window2", x0: x0 - 0.08, x1: x1 + 0.08, z0: z - 0.38, z1: z + 0.32, on: true });
    const sign = canvasPlane(rt.set, x1 - x0 + 0.1, 0.42, (c, w, h) => drawSign(c, w, h, L.sign), { px: 768 }); sign.mesh.position.set(CX, 2.5, z + 0.18); sign.mesh.rotation.y = Math.PI; rt.add(sign.mesh);
    const here = inside(), f = rt.person(FEIN.id, FEIN.model, { x: CX, z: z + 0.78, ry: Math.PI }, { name: FEIN.short, colors: FEIN.colors, collide: false, role: "clerk" }); f.p.obj.visible = here;
    const w = AT.wait[1], b = rt.person(BEREL.id, BEREL.model, { x: w.x, z: w.z, ry: w.ry, y: 0.02 }, { name: BEREL.short, colors: BEREL.colors, collide: false, faceLulu: false, pose: { sit: true } }); void b;
    rt.hot({ id: "window2", x: CX, z: z - 0.95, r: 1.15, who: FEIN.id, label: () => (!inside() ? L.shut : S.claims.length ? L.hotClaim(S.claims.length) : L.hot()), action: r => window2(r) });
    rt.hot({ id: "berel", x: w.x + 1.0, z: w.z - 1.1, r: 1.0, who: BEREL.id, label: () => L.berelHot, action: r => berel(r) });
    rt.every(9, 16, r => { if (!r.busy && !ctx.dialogOpen && f.p.obj.visible) f.p.act(pick(["write", "look", "sigh", "shrug"])); }, { gate: false });
});

const O = (rt, w) => ({ emoji: w.emoji, color: w.color, person: rt.byId[w.id] }), fein = (rt, t) => rt.say(FEIN.name, t, O(rt, FEIN));
/** She asks what it is she came for (golden rule 13), and asks again until it's nothing. */
export async function window2(rt) {
    if (!inside()) return rt.say("Window 2", L.shutSay, { emoji: "☂️", color: FEIN.color });
    const F = film(rt), two = { pos: [CX - 1.25, 1.75, AT2.z - 1.75], look: [CX + 0.05, 1.36, AT2.z + 0.35], fov: 44, up: { pos: [CX - 1.0, 1.75, AT2.z - 2.75], look: [CX + 0.05, 1.05, AT2.z + 0.3], fov: 52 } }; F.to(two, { k: 4 });
    const me = rt.lulu.obj; me.position.set(CX + 0.12, 0, AT2.z - 0.78); me.rotation.y = 0;
    try {
        for (let first = true; !rt.disposed; first = false) {
            const rows = S.claims.slice(0, 3).map(c => [L.rowClaim(c.what), () => argue(rt, F, two, c)]); rows.push([L.rowNew, () => policy(rt, F, two)]); for (const f of EXTRA) try { rows.push(...f(rt, F, two)); } catch (e) { console.error("[insure] extra", e); } if (Object.keys(S.pol).length || !first) rows.push([L.rowMine, () => mine(rt)]);
            const i = await rt.choose(FEIN.name, first ? pick(S.claims.length ? L.helloClaim : L.hello) : "Anything else? I have until five, and a sandwich.", rows.map(r => r[0]).concat(L.rowNo), O(rt, FEIN)); if (!rows[i] || rt.disposed) return; await rows[i][1]();
        }
    } finally { F.off(); }
}
async function policy(rt, F, two) {
    const l = offers(); if (!l.length) return fein(rt, L.none);
    const i = await rt.choose(FEIN.name, pick(L.which), l.map(k => `${KIND[k].name}: ${k === "jewels" || k === "art" ? L.once(price(k)) : L.week(price(k))}`).concat(L.back), O(rt, FEIN)), k = l[i]; if (!k) return;
    const n = price(k); if (await rt.choose(FEIN.name, L.ask(k, n, KIND[k].has), L.askRows, O(rt, FEIN)) !== 0) return; if (wallet.coins < n) { sfx.deny(); return fein(rt, pick(L.poor)); }
    const yes = await paper(rt, F, { head: L.paper.head, title: `${L.paper.policy}: ${KIND[k].page}`, big: KIND[k].small, price: `${n.toLocaleString("en-US")} coins ${k === "jewels" || k === "art" ? "for the week" : "a week"}` }); F.to(two, { k: 5 }); if (rt.disposed) return;
    if (!yes) return fein(rt, pick(L.unsigned)); const r = sell(k); if (!r.ok) return fein(rt, pick(L.poor)); H.setCoins(wallet.coins); sfx.coin(); await fein(rt, pick(L.signed)); if (k === "car" && !rt.disposed) await fein(rt, L.signedCar);
}
async function mine(rt) {
    const ks = Object.keys(S.pol); if (!ks.length) return fein(rt, L.mineNone); const i = await rt.choose(FEIN.name, L.mine(ks.map(k => `${KIND[k].name.replace("My ", "Your ")}: ${fmt(S.pol[k].price)}`).join(". "), ks.reduce((n, k) => n + S.pol[k].price, 0)), ks.map(k => L.endRow(k)).concat(L.keep), O(rt, FEIN)); if (!ks[i]) return; stopPolicy(ks[i]); return fein(rt, L.endSay[ks[i]]);
}
/** Page 40 for this claim: her reason to say no, the ten lines, the one that beats it. */
export function pageFor(c) {
    const l = ARGUE[c.kind] || ARGUE.home, a = l[c.q % l.length], others = l.filter(x => x !== a).map(x => x.yes), h = k => { let v = (c.id * 131 + c.q * 17 + k * 7919) >>> 0; v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0; return v; };
    const bag = others.concat(FILL.map((t, i) => [h(i + 5), t]).sort((x, y) => x[0] - y[0]).slice(0, 7).map(x => x[1])).map((t, i) => [h(i + 40), t]).sort((x, y) => x[0] - y[0]).map(x => x[1]); bag.splice(1 + h(99) % (bag.length - 1), 0, a.yes); return { no: a.no, yes: a.yes, lines: bag.map((t, i) => [i * 3 + 2 + h(i + 70) % 3, t]) };
}
async function argue(rt, F, two, c) {
    const P = pageFor(c); let w = ""; try { w = (ctx.weave && ctx.weave.claimed && ctx.weave.claimed(c)) || ""; } catch (e) { console.warn("[insure] weave", e); } if (typeof w === "string" && w) { await fein(rt, w); if (rt.disposed) return; }          // (features/weave: she sent the form from her computer; a line, never a coin)
    await fein(rt, `${c.what[0].toUpperCase()}${c.what.slice(1)}. ${fmt(c.cost)}. ${P.no}`); if (rt.disposed) return; let tries = 0, how = "";
    while (!how && !rt.disposed) {
        const got = await paper(rt, F, { head: L.paper.head, title: L.paper.page, lines: P.lines, foot: L.paper.foot, no: P.no, offer: R.offer(c.n), start: tries ? PP.at : 0 }); if (rt.disposed) return;
        if (got === -1) how = "offer"; else if (P.lines[got][1] === P.yes) how = "argued"; else { sfx.deny(); if (rt.byId[FEIN.id]) rt.byId[FEIN.id].p.act("no"); await fein(rt, pick(L.wrong)); if (++tries > 2) how = "lost"; }
    }
    if (rt.disposed) return; F.to(two, { k: 5 }); const n = how === "argued" ? settle(c, "argued", tries) : settle(c, how === "lost" ? "lost" : "offer"); H.setCoins(wallet.coins); note("claim", { how, tries, n }); if (how === "argued") { stampSound(); await fein(rt, pick(L.right)); } if (rt.disposed) return; sfx.coin(); H.toast(`+${n.toLocaleString("en-US")} 💰`, "gold"); return fein(rt, how === "argued" ? L.given(n) : how === "lost" ? L.lost(n) : L.offered(n));
}
async function berel(rt) {
    const o = O(rt, BEREL); if (card() === "hers" || holy()) return rt.say(BEREL.name, L.berel[0], o); if (S.fake) return rt.say(BEREL.name, L.berelHas, o); const n = R.N.fake.price;
    for (;;) { const i = await rt.choose(BEREL.name, L.berel[1], L.berelRows(n), o); if (rt.disposed) return; if (i === 1) { await rt.say(BEREL.name, `${L.berel[0]} ${L.berelLong}`, o); continue; } if (i !== 0) return; if (!wallet.spend(n)) return rt.say(BEREL.name, L.berelPoor, o); H.setCoins(wallet.coins); S.fake = { used: 0 }; saveSoon(); note("berel", {}); sfx.coin(); return rt.say(BEREL.name, L.berelSold, o); }
}

// ══ THE PAPER on the counter, seen from over her shoulder: with `big` she signs it (hold), with `lines` she slides the glass over it and says which line ══
css("insure-paper", `.ins-bar { position: fixed; left: 50%; bottom: max(14px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 40; width: min(470px, 94vw); display: flex; flex-wrap: wrap; gap: 8px; font-family: var(--font); animation: insUp .22s ease-out both; }
@keyframes insUp { from { opacity: 0; transform: translate(-50%, 24px); } } .ins-bar p { flex: 1 0 100%; margin: 0; padding: 9px 14px; border-radius: 14px; background: rgba(16, 38, 36, .92); color: #fff; font-size: 15.5px; line-height: 1.28; text-align: center; } .ins-bar p small { display: block; opacity: .8; font-size: 12.5px; }
.ins-bar button { flex: 1 1 45%; min-height: 48px; border: 0; border-radius: 14px; background: #26a69a; color: #fff; font: 800 16px var(--font); cursor: pointer; touch-action: none; } .ins-bar button.q { background: #eceff1; color: #263238; font-weight: 700; } .ins-bar button:active { transform: scale(.97); }
@media (max-height: 480px) { .ins-bar { left: auto; right: max(14px, env(safe-area-inset-right)); transform: none; width: 260px; animation: none; } .ins-bar button { flex-basis: 100%; min-height: 44px; } } body:has(> .ins-bar) #stickZone { visibility: hidden; } body.tv .ins-bar { width: 720px; } body.tv .ins-bar p, body.tv .ins-bar button { font-size: 25px; }`);
const stampSound = () => { noise(0.09, 0.5, 260); tone(95, 0.16, "sine", 0.35, 50); };
/** → signing: true | false · reading: the line she points at, −1 = "take the offer" */
export function paper(rt, F, d) {
    const reading = !!d.lines, n = reading ? d.lines.length : 0; if (!reading && PP.force.sign != null) return Promise.resolve(!!PP.force.sign); if (reading && PP.force.lines) { const f = PP.force.lines(d); if (f != null) return Promise.resolve(f); }
    const st = PP.mode = { at: d.start || 0, to: d.start || 0, ink: 0, hold: false, got: null, drawn: -1, t: 0, d, down: null, stick: 0 };
    const g = new THREE.Group(), own = x => rt.own(x), mat = (c, o = {}) => own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o))), page = canvasPlane(rt.set, PW, PH, (c, w, h) => drawPage(c, w, h, d), { px: 1024 });
    page.mesh.rotation.set(-Math.PI / 2, 0, Math.PI); page.mesh.position.set(CX, Y, PZ); g.add(page.mesh); const under = new THREE.Mesh(own(new THREE.BoxGeometry(PW + 0.05, 0.004, PH + 0.05)), mat("#8D6E4B")); under.position.set(CX, Y - 0.004, PZ); g.add(under);
    // the glass: a brass ruler with a window in it, on a chain · or the pen, on its own chain. Her hand holds it
    const tool = new THREE.Group(), brass = mat("#C9A24A", { metalness: 0.5, roughness: 0.35 }), skin = mat("#F2C6A0"), sleeve = mat("#E91E63"), GW = PW + 0.03, GH = 0.105; let glass = null; const part = (geo, m, x, y, z, rx = 0, rz = 0) => { const q = new THREE.Mesh(own(geo), m); q.position.set(x, y, z); q.rotation.set(rx, 0, rz); tool.add(q); return q; };
    if (reading) { glass = canvasPlane(rt.set, GW, GH, (c, w, h) => drawGlass(c, w, h, d.lines, st.at), { px: 1024 }); glass.mesh.rotation.set(-Math.PI / 2, 0, Math.PI); glass.mesh.position.y = 0.017; tool.add(glass.mesh); for (const s of [-1, 1]) { part(new THREE.BoxGeometry(GW + 0.024, 0.016, 0.009), brass, 0, 0.012, s * (GH / 2 + 0.004)); part(new THREE.BoxGeometry(0.009, 0.016, GH + 0.016), brass, s * (GW / 2 + 0.006), 0.012, 0); } part(new THREE.BoxGeometry(0.03, 0.016, 0.03), brass, -GW / 2 - 0.022, 0.012, 0); }
    else { part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.13, 8), mat("#1A237E"), -0.022, 0.058, -0.03, -0.5, 0.38); part(new THREE.ConeGeometry(0.0045, 0.014, 8), brass, 0, 0.004, 0, Math.PI - 0.5, 0.38); }
    const hx = reading ? -GW / 2 - 0.045 : -0.045, hz = reading ? -0.01 : -0.055, hy = reading ? 0.022 : 0.045; const palm = part(new THREE.SphereGeometry(0.031, 14, 10), skin, hx, hy, hz); palm.scale.set(1.05, 0.7, 1.25); for (let i = 0; i < 4; i++) part(new THREE.CapsuleGeometry(0.0085, 0.028, 4, 8), skin, hx + 0.028 - (i === 3 ? 0.012 : 0), hy + (i === 3 ? 0.012 : 0.002), hz + 0.024 - i * 0.017, Math.PI / 2, 1.2); { const arm = part(new THREE.CapsuleGeometry(0.034, 0.5, 4, 12), sleeve, hx - 0.018, hy + 0.004, hz - 0.285, Math.PI / 2 - 0.02); arm.rotation.z = 0.06; }
    const beads = []; for (let i = 0; i < 16; i++) { const q = new THREE.Mesh(own(new THREE.SphereGeometry(0.0042, 6, 5)), brass); beads.push(q); g.add(q); }
    g.add(tool); rt.add(g);
    F.to({ pos: [CX - 0.17, Y + 0.66, PZ - 0.2], look: [CX - 0.17, Y, PZ - 0.012], fov: 50, up: { pos: [CX - 0.004, Y + 1.0, PZ - 0.26], look: [CX - 0.004, Y, PZ - 0.1], fov: 54 } }, { k: 6 });
    const e = document.createElement("div"); e.className = "ins-bar";
    e.innerHTML = reading ? `<p>${L.says} "${d.no}"<small>${L.paper.slide}</small></p><button data-i="pick">${L.paper.pick}</button><button data-i="no" class="q">${L.paper.take(d.offer)}</button>` : `<button data-i="sign">${L.paper.sign}</button><button data-i="no" class="q">${L.paper.no}</button>`; document.body.append(e);
    const cam = rt.set.camera, ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y), v = new THREE.Vector3(), nd = new THREE.Vector2(), at = p => { nd.set(p.clientX / innerWidth * 2 - 1, 1 - p.clientY / innerHeight * 2); ray.setFromCamera(nd, cam); return ray.ray.intersectPlane(pl, v) ? v.z : null; }, choose = q => { if (st.got == null) st.got = q; };
    const down = p => { const b = p.target && p.target.closest && p.target.closest(".ins-bar button"); if (b) { if (b.dataset.i === "sign") { st.hold = true; p.preventDefault(); } return; } if (!reading) { st.hold = true; return; } const z = at(p); if (z != null) st.down = { id: p.pointerId, z, to: st.to }; }, move = p => { if (!st.down || p.pointerId !== st.down.id) return; const z = at(p); if (z != null) st.to = Math.max(0, Math.min(n - 1, st.down.to - (z - st.down.z) / (PH * (lineY(1, n) - lineY(0, n))))); }, up = () => { st.hold = false; if (st.down) { st.down = null; st.to = Math.round(st.to); } };
    const click = p => { const b = p.target.closest("[data-i]"); if (!b) return; if (b.dataset.i === "pick") choose(Math.round(st.to)); if (b.dataset.i === "no") choose(reading ? -1 : false); };
    e.addEventListener("click", click); document.addEventListener("pointerdown", down); document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    return rt.runMode({ up: "" /* her finger has the page's own buttons: .ins-bar */, prompt: "", start() { rt.lulu.obj.visible = false; if (rt.byId[FEIN.id]) rt.byId[FEIN.id].p.glance && rt.byId[FEIN.id].p.act("look"); }, update(r, dt, P) {
        st.t += dt; if (P.back) choose(reading ? -1 : false);
        if (reading) {
            const my = input.moveY || 0; st.stick -= dt; if (Math.abs(my) > 0.5 && st.stick <= 0 && !st.down) { st.to = Math.max(0, Math.min(n - 1, Math.round(st.to) + Math.sign(my))); st.stick = 0.2; tone(900, 0.02, "square", 0.02, 700); } else if (Math.abs(my) < 0.3) st.stick = 0; if ((P.interact || P.confirm) && st.t > 0.5) choose(Math.round(st.to));
            st.at += (st.to - st.at) * (1 - Math.exp(-dt * 13)); if (Math.abs(st.at - st.drawn) > 0.004) { st.drawn = st.at; glass.redraw(); }
            tool.position.set(CX, Y, PZ + PH / 2 - PH * (lineY(0, n) + (lineY(1, n) - lineY(0, n)) * st.at));
        } else {
            if ((st.hold || input.interactHeld) && st.t > 0.35 && st.got == null) { const was = Math.floor(st.ink * 9); st.ink = Math.min(1, st.ink + dt / 1.15); d.ink = st.ink; page.redraw(); if (Math.floor(st.ink * 9) !== was) noise(0.05, 0.05, 2600); if (st.ink >= 1) { d.stamp = ["COVERED*", "#C62828"]; page.redraw(); stampSound(); st.end = 0.75; st.got = true; } }
            const [px, py] = penAt(st.ink); tool.position.set(CX + PW / 2 - PW * px, Y + (st.hold || input.interactHeld ? 0 : 0.012), PZ + PH / 2 - PH * py);
        }
        const a = tool.position, bx = CX - PW / 2 - 0.16, bz = PZ + PH / 2 - 0.02, ax = reading ? a.x - GW / 2 - 0.03 : a.x - 0.05, az = reading ? a.z : a.z - 0.05; beads.forEach((q, i) => { const u = i / 15; q.position.set(ax + (bx - ax) * u, Y + 0.004 + (reading ? 0.012 : 0.1) * (1 - u) ** 2, az + (bz - az) * u + Math.sin(u * Math.PI) * 0.03); });
        if (st.end > 0) { st.end -= dt; return st.end <= 0; } return st.got != null;
    }, stop: shut }).then(() => { PP.at = Math.round(st.to); return reading ? (st.got == null ? -1 : st.got) : !!st.got; });
    function shut() { PP.mode = null; e.remove(); document.removeEventListener("pointerdown", down); document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); g.removeFromParent(); rt.lulu.obj.visible = true; }
}
on("interior:leave", () => { document.querySelectorAll(".ins-bar").forEach(q => q.remove()); });
