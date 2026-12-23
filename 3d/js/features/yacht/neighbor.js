// features/yacht/neighbor.js — 🔭 MR. LANGER, whose ship is nine feet longer, and who won't stop looking over (ci/yacht step 3). He anchors behind
// hers the first time she's back after buying; she trades up, so does he; brooms get nailed to bows. It ends when somebody asks him over:
// he was looking because there are people on hers. After that there are two tiny sailboats.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { dissolve } from "../../core/transition.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { Parts } from "../coney/kit.js";
import { NEIGHBOR_AT as SPOTS, NB, WHO } from "./data.js";
import { SHIPS, Y, TABLE } from "./decks.js";
import { buildShip, shadowOf } from "./hull.js";
import { B, addPiece, action, put, refresh, her } from "./berth.js";
import { S, letter, next, pick, mine, shut, note, live } from "./index.js";
import { PP, talk, luluSays, gone } from "./people.js";
import { BK, nameCard, take } from "./broker.js";
import { priceOf } from "./rules.js";
import { SL } from "./sail.js";
import * as SND from "./sound.js";

/** nb: at = which of hers he has answered (−1: not here) · talks · brooms · end: "" | "tea" (asked over) | "boat" (sold it) */
export const nb = () => (S.nb && typeof S.nb === "object" ? S.nb : (S.nb = { at: -1, talks: 0, brooms: 0, end: "" }));
export const here = () => live() && mine() && !S.towed && nb().at >= 0 && nb().end !== "boat";
let NEIGHBOR_AT = SPOTS[0];
export const N = { g: null, S: null, p: null, t: 0, callT: 9, lens: null };
const o = p => ({ emoji: NB.emoji, color: NB.color, person: p });
/** His ship: hers and nine feet (2.75 m), always. */
export const shapeOf = t => Object.assign({}, SHIPS[t], { L: SHIPS[t].L + 2.75, feet: SHIPS[t].feet + 9 });
/** Time for him to turn up / to go one up: she's back on the shore with a ship he hasn't answered. */
export function due() { const q = nb(); return live() && mine() && !S.towed && q.end === "" && q.at < S.own && (S.sailed > 0 || q.seen === S.own); }
export function arrive() { const q = nb(); q.at = S.own; q.brooms = 0; saveSoon(); letter(NB.name, NB.arrive[S.own], NB.emoji, NB.color); note("neighbor", { at: q.at }); emit("yacht:neighbor", { tier: q.at }); }
on("coney:built", () => { if (due()) arrive(); else if (mine() && nb().seen !== S.own) { nb().seen = S.own; saveSoon(); } if (nb().end === "tea" && nb().teaDay !== S.day) { nb().end = "boat"; saveSoon(); letter(NB.name, NB.gone, "⛵", NB.color); emit("yacht:langer", { end: "boat" }); } });
on("yacht:trip", e => { if (e && e.own && due()) setTimeout(() => { arrive(); if (B.root && !B.away) { B.key = ""; refresh(); } }, 5200); });
on("yacht:sold", () => { const q = nb(); if (q.at >= 0 && !q.end) { letter(NB.name, NB.sold, NB.emoji, NB.color); q.at = -1; q.seen = null; saveSoon(); } });

addPiece("neighbor", b => {
    SL.others = []; N.g = null; if (b.who.kind !== "mine" || !here()) return second(b);
    NEIGHBOR_AT = SPOTS[nb().at]; const S1 = N.S = shapeOf(nb().at), g = N.g = new THREE.Group(); g.position.set(NEIGHBOR_AT.x, 0, NEIGHBOR_AT.z); g.name = "Yacht_neighbor"; const ship = buildShip(S1, { paint: "neighbor", name: NB.ship[nb().at], M: b.M, lite: true }), sh = shadowOf(S1); g.add(ship, sh);
    const P = new Parts(); { const u = S1.L - 1; P.cyl(0.05, 0.1, 4.2 + nb().brooms, u + 1.2, 4.9, 0, "#C9A227", 6, { rz: -1.25, look: "shiny" }); if (nb().brooms) { P.cyl(0.03, 0.03, 1.6, u + 4.2, 5.9, 0, "#8D5A33", 5, { rz: -1.25 }); P.box(0.5, 0.35, 0.3, u + 5.0, 6.15, 0, "#E0A030", { rz: 0.3 }); } } P.build(g, b.M); b.root.add(g);
    SL.others = [{ id: "neighbor", line: [NEIGHBOR_AT.x + 8, NEIGHBOR_AT.z, NEIGHBOR_AT.x + S1.L - 16, NEIGHBOR_AT.z, S1.w * 0.92] }];
    // him, at his rail, with the binoculars, wherever she goes
    let dead = false; ensureModels([NB.who.key]).then(() => { if (dead) return; const p = N.p = spawnPerson(NB.who.key, { colors: NB.who.colors, role: "clerk" }), Q = new Parts(); p.obj.position.set(24, Y.main, -5.75); p.obj.rotation.y = Math.PI; for (const s of [-1, 1]) Q.cyl(0.05, 0.065, 0.2, s * 0.065, 1.58, 0.24, "#1B1B1B", 9, { rx: Math.PI / 2 }); Q.box(0.1, 0.05, 0.08, 0, 1.58, 0.2, "#1B1B1B"); Q.cyl(0.17, 0.18, 0.09, 0, 1.8, 0, "#22314A", 14); Q.cyl(0.215, 0.19, 0.06, 0, 1.86, 0, "#22314A", 14); N.kit = Q.build(p.obj, b.M); g.add(p.obj); });
    const acts = [Y.main, Y.upper].map((y, i) => action({ id: "langer" + i, get u() { const h = her(); return h ? h.u : 0; }, v: i ? 4.6 : 5.9, y, r: 1.5, label: NB.label, can: () => { const h = her(); return h && h.v > (i ? 3.6 : 4.4) && h.u > 7 && !PP.busy && !shut(); }, act: () => talk("langer", over) }));
    return {
        tick(dt, t, p) {
            N.t += dt; ship.position.y = Math.sin(t * 0.5 + 1) * 0.08; ship.rotation.x = Math.sin(t * 0.37) * 0.006; const k = N.p; if (!k) return; if (k.obj.parent !== g) { k.update(dt, { talk: ctx.dialogOpen }); return; } const near = p && p.u > -10 && p.u < 130 && p.y > 0.4; k.obj.visible = !!near || (SL.on && Math.hypot(SL.K.x - NEIGHBOR_AT.x, SL.K.z - NEIGHBOR_AT.z) < 160); if (!k.obj.visible) return;
            const at = SL.on ? SL.K.x - NEIGHBOR_AT.x : (p ? p.u - 48 - NEIGHBOR_AT.x : 24), to = Math.max(21.5, Math.min(S1.L - 26, at)), dx = to - k.obj.position.x, w = Math.abs(dx) > 0.7 ? Math.sign(dx) * Math.min(3.1, Math.abs(dx)) : 0; k.obj.position.x += w * dt; const want = w ? Math.sign(w) * Math.PI / 2 : Math.PI; let a = want - k.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); k.obj.rotation.y += a * Math.min(1, dt * 5); N.wave = Math.max(0, (N.wave || 0) - dt); k.update(dt, { walk: Math.abs(w), wave: N.wave > 0 && !w });
            if (near && !SL.on && (N.callT -= dt) < 0 && !ctx.dialogOpen && !nb().end) { N.callT = 24 + Math.random() * 16; N.wave = 2.5; ctx.foot.say(k.obj, next("langer", NB.calls), 3.2); }
        },
        dispose() { dead = true; for (const a of acts) a(); if (N.kit) for (const m of N.kit) { m.removeFromParent(); m.geometry.dispose(); } gone(N.p); N.p = N.kit = null; g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (ship.userData.freeName) ship.userData.freeName(); sh.userData.free(); SL.others = []; N.g = null; },
    };
});
/** The second tiny sailboat, near the pier's end, for everybody who asked him over. */
function second(b) {
    if (nb().end !== "boat") return {}; const g = new THREE.Group(), P = new Parts(); const h = new THREE.SphereGeometry(1, 12, 6, 0, 6.3, Math.PI / 2, Math.PI / 2); h.scale(1.5, 0.65, 0.75); h.translate(0, 0.55, 0); P.add(h, "#22314A"); P.cyl(0.04, 0.05, 3.4, 0.3, 2.1, 0, "#7B4B2A", 6);
    for (const s of [1, -1]) { const t = new THREE.BufferGeometry(); t.setAttribute("position", new THREE.Float32BufferAttribute(s > 0 ? [0.25, 0.8, 0, 0.25, 3.7, 0, -1.4, 0.8, 0.2] : [0.25, 0.8, 0, -1.4, 0.8, 0.2, 0.25, 3.7, 0], 3)); t.computeVertexNormals(); P.add(t, "#FFF3C9"); } P.build(g, b.M); b.root.add(g); g.name = "Yacht_second"; let p = null, dead = false; ensureModels([NB.who.key]).then(() => { if (dead) return; p = spawnPerson(NB.who.key, { colors: { Top: "#F8BBD0", Bottom: "#ECEFF1", Hair: "#5D4037" } }); p.obj.position.set(0.7, 0.05, 0); p.obj.rotation.y = -Math.PI / 2; g.add(p.obj); });
    let c = 12; return { tick(dt, t, q) { g.position.set(-30 + Math.sin(t * 0.03) * 14, Math.sin(t * 1.2) * 0.1, 206 + Math.cos(t * 0.03) * 6); g.rotation.set(Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.03) * 0.8, 0); if (p) { const v = !!q && Math.hypot(q.u - 48 - g.position.x, q.v + 172 - g.position.z) < 60; p.obj.visible = v; if (v) { p.update(dt, { sit: true, wave: c > 9 }); if ((c -= dt) < 0) { c = 26 + Math.random() * 14; ctx.foot.say(p.obj, next("langerOut", NB.out), 3.4); } } } }, dispose() { dead = true; g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); gone(p); } };
}
/** Over the rail: what she says to him. */
export async function over() {
    const q = nb(), t = tx => say(NB.name, tx, o(N.p)), hello = pick(NB.hello[q.at]); q.talks++; saveSoon();
    for (let k = 0, first = true; k < 6; k++) {
        const rows = [], acts = [], add = (l, f) => { rows.push(l); acts.push(f); };
        add(NB.rows.how, () => t(next("nbHow", NB.how))); add(NB.rows.why, () => { q.why = 1; saveSoon(); return t(next("nbWhy", NB.why)); }); if (q.why) add(NB.rows.tea, tea); else add(NB.rows.wave, () => { N.wave = 6; const p = ctx.foot.person; if (p && p.act) { try { p.act("wave"); } catch (e) { /* */ } } return say("", next("nbWave", NB.wave), { emoji: "👋", color: NB.color }); });
        if (q.at === 2 && q.brooms < 3) add(NB.rows.broom(NB.broom), broom); rows.push(NB.rows.no);
        const i = await choose(NB.name, first ? hello : pick(["WHAT? SPEAK UP! THERE'S A LOT OF BOAT BETWEEN US!", "I'M STILL HERE! WHERE WOULD I GO!"]), rows, o(N.p)); first = false; if (i < 0 || i >= acts.length) return; const stop = await acts[i](); if (stop === true) return;
    }
}
async function broom() { if (!wallet.spend(NB.broom)) { await say("", "You don't have broom money.", { emoji: "🧹", color: NB.color }); return; } H.setCoins(wallet.coins); const q = nb(), k = q.brooms++; saveSoon(); SND.noise(0.2, 0.1, 900); await say("", NB.broomSay[k], { emoji: "🧹", color: NB.color }); await say(NB.name, NB.broomBack[k], o(N.p)); emit("yacht:broom", { n: q.brooms }); }
/** He comes for kugel: at her table on the second deck. */
async function tea() {
    const q = nb(), p = N.p, home = p && { par: p.obj.parent, x: p.obj.position.x }; if (!p || !B.ship) return true;
    dissolve(() => { put(TABLE.u - 0.2, 0.9, Y.upper, 0); B.ship.add(p.obj); p.obj.position.set(TABLE.u, Y.upper, 4.2); p.obj.rotation.y = Math.PI; p.obj.visible = true; N.hold = true; });
    const tick = setInterval(() => { if (p.obj && p.obj.parent === B.ship) { p.obj.position.set(TABLE.u, Y.upper, 4.2); p.obj.rotation.y = Math.PI; } }, 30);
    try { await say("", NB.tea[0], { emoji: NB.emoji, color: NB.color }); for (const l of NB.tea.slice(1)) await say(NB.name, l, o(p)); } finally { clearInterval(tick); }
    q.end = "tea"; q.teaDay = S.day; saveSoon(); note("tea"); emit("yacht:langer", { end: "tea" }); dissolve(() => { if (home && home.par && home.par.parent) { home.par.add(p.obj); p.obj.position.set(24, Y.main, -5.75); } }); luluSays("He asked to hold a TOWEL.", 3); return true;
}
// ── Knotkin: the one behind the curtain ──
BK.longer.push((p, t) => {
    if (S.own >= 2) return { label: "Do you have a longer one?", act: async () => { await t(NB.longest); return false; } };
    const to = S.own + 1, price = priceOf(to, S.own);
    return { label: "Do you have a longer one?", act: async () => {
        const i = await choose(WHO.knotkin.name, `${NB.longer} ${SHIPS[to].feet} feet.`, [NB.longerRow(price), "Not now"], { emoji: WHO.knotkin.emoji, color: WHO.knotkin.color, person: p }); if (i !== 0) return false;
        if (wallet.coins < price) { await t(NB.broke); return false; } const nm = await nameCard(to, price, S.name); if (!nm) return false; await take(to, nm, p); return true;
    } };
});
Object.assign(ctx.yacht.debug, { N, nb, arrive, due, over });
