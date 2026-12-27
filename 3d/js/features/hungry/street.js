// features/hungry/street.js — 🍽️ MR. SWAIN: in tails, by the pizza place in Midwood, with a silver dome in his hand. He sees who is hungry. Nobody
// opens the house from a menu: he asks, she says yes, and he walks her to a car with curtains.
import * as THREE from "three";
import { wallet } from "../../core/save.js";
import { HOST } from "./rules.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { wear } from "../broadway/onstage.js";
import { SWAIN, STREET as L, FT, G, N, ROOM } from "./data.js";
import { S, live, holy, begin, beginTwo, beginUp, heat, isHungry, isRich, newDay } from "./state.js";
import * as F from "./friends.js";
import { TROOM } from "./table.js";
import { enter } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const W = { p: null, at: null, busy: false, said: 0, off: null, dome: null, warm: false };
const her = () => (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.pos) || null, clear = (x, z) => { try { return !ctx.unstuck || ctx.unstuck.normal(x, z, "foot") === null; } catch (e) { return true; } };
function place() {
    const T = ctx.town; if (!T || !T.active || T.id !== "midwood" || !T.spot) return null; const s = T.spot("pizza"); if (!s) return null; const nx = s.nx || 0, nz = s.nz != null ? s.nz : 1, ux = s.ux != null ? s.ux : -nz, uz = s.uz != null ? s.uz : nx;
    for (const u of [4.6, -4.6, 6, -6, 7.6, -7.6, 9.4, -9.4]) for (const n of [0.7, 1.3]) { const x = s.x + ux * u + nx * n, z = s.z + uz * u + nz * n; if (clear(x, z) && clear(x + nx * 1.4, z + nz * 1.4)) return { x, z, nx, nz }; } return { x: s.x + ux * 4.6 + nx, z: s.z + uz * 4.6 + nz, nx, nz };
}
function drop() { if (!W.p) return; if (W.off) W.off(); W.off = null; W.p.obj.removeFromParent(); if (W.dome) { W.dome.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); W.dome = null; } W.p = null; }
function stand() {
    const on_ = live() && !holy() && !(ctx.region && ctx.region.abroad), me = her(), T = ctx.town, key = T && T.active ? T.id : ""; if (!on_ || !me || key !== "midwood") { drop(); W.at = null; return; } if (!W.at) W.at = place(); if (!W.at) return; const d = Math.hypot(W.at.x - me.x, W.at.z - me.z); if (W.p && d > 75) drop(); if (W.p || d > 55) return; if (!models[SWAIN.key]) { ensureModels([SWAIN.key]).catch(() => null); return; }
    const p = W.p = spawnPerson(SWAIN.key, { colors: SWAIN.colors }); p.obj.name = "MrSwain"; W.off = wear(p, SWAIN.wear); p.obj.position.set(W.at.x, 0.02, W.at.z); p.obj.rotation.y = Math.atan2(W.at.nx, W.at.nz); const g = W.dome = new THREE.Group(), m = c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.25, emissive: "#3A4048", emissiveIntensity: 0.4 }), a = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.02, 20), m("#DDE3E8")), b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m("#EEF2F5")), c = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), m("#C9A24A")); b.position.y = 0.01; c.position.y = 0.19; g.add(a, b, c); g.position.set(-0.26, 1.06, 0.36); p.obj.add(g); p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; }); ctx.scene.add(p.obj); W.said = 0;
}
const O = () => ({ emoji: SWAIN.emoji, color: SWAIN.color, person: W.p || undefined }), tell = t => say(SWAIN.name, t, O()), ask = (t, o) => choose(SWAIN.name, t, o, O());
export async function talk() {
    if (W.busy) return; W.busy = true;
    try {
        if (holy()) return void await tell(L.holy); if (F.FR.t) { const i = await ask(FT.go, FT.offOpts); if (i === 0 && F.FR.t) enter(W.at, TROOM); else if (i === 2) { F.close("no"); await tell(FT.off); } return; }
        if (F.can()) { const i = await ask(FT.ask, FT.askOpts); if (i === 0) { const w = F.ask(); await tell(w || FT.asked); return; } if (i !== 1) return; }
        { const w = ctx.weave && ctx.weave.aside ? ctx.weave.aside("swain") : ""; if (w) await tell(w); }
        if (S.cur) { if (await ask(L.back, L.backOpts) === 0) enter(W.at); return; }
        if (S.shut > S.played) return void await tell(L.shut); if ((isRich() || S.host) && await upstairs()) return; if (S.keep) { if (await ask(L.two, L.twoOpts) === 0) { await tell(L.car); beginTwo(); enter(W.at); } return; } if (S.ch >= 1) return void await tell(L.later); if (S.back > S.played) return void await tell(L.out);
        if (!isHungry()) { if (await ask(L.fed, L.fedOpts) !== 0) return; await tell(L.fedSay); }
        let i = await ask(L.pitch, L.opts); if (i === 1) { await tell(L.ask); await say("Lulu", L.askLulu, { emoji: "🤨", color: "#E91E63" }); i = await ask(L.askNo, [L.opts[0], L.opts[2]]); if (i === 1) i = 2; } if (i !== 0) { await tell(L.bye); return; }
        await tell(L.car); begin(); enter(W.at);
    } finally { W.busy = false; }
}
/** 🥂 The white card. → true: that was it for tonight */
async function upstairs() {
    if (S.host && heat() > 0.2) await tell(G.hot); const mine = !!S.host, i = await ask(mine ? G.mine : G.card, mine ? G.mineOpts : G.cardOpts), run = mine && i === 0, sit = mine ? i === 1 : i === 0; if (!run && !sit) return !(S.keep || S.ch < 1);
    if (!wallet.spend(run ? HOST.potatoes : N.seat)) { await tell(G.short); return true; } await tell(L.car); beginUp(run ? "host" : "guest"); enter(W.at); return true;
}
const spot = { r: 2.0, first: true, short: "DINNER", pos: () => (live() && W.p && W.at && !W.busy && her() ? W.at : null), label: () => (F.FR.t ? FT.label : L.label), act() { talk().catch(e => { console.error("[hungry] swain", e); W.busy = false; }); return true; } };
export function street() {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); let t = 0;
    hook("prerender", dt => {
        if ((t -= dt || 0.016) < 0) { t = 0.5; try { F.stale(); stand(); if (live() && her()) newDay(); } catch (e) { console.error("[hungry] street", e); } } if (!W.p) return; const me = her(), d = me ? Math.hypot(me.x - W.at.x, me.z - W.at.z) : 1e9; if (d < 11) W.p.face(me.x, me.z, dt || 0.016, 4);
        const o = W.p.obj, a = o.rotation.y; W.p.hand = { x: o.position.x - Math.cos(a) * 0.26 + Math.sin(a) * 0.32, y: o.position.y + 1.02, z: o.position.z + Math.sin(a) * 0.26 + Math.cos(a) * 0.32, w: 1, lean: 0 }; W.p.update(dt || 0.016, { talk: W.busy && ctx.dialogOpen }); if (W.dome) W.dome.children[1].position.y = 0.01 + Math.max(0, Math.sin(performance.now() / 900) - 0.86) * 0.25;
        if (!W.said && d < 8 && !W.busy && !ctx.dialogOpen && me && !(S.ch >= 2)) { W.said = 1; ctx.foot.say(W.p.obj, S.cur ? L.back : pick(L.call), 3.4); } if (d < 22 && !W.warm && ctx.interiors[ROOM]) { W.warm = true; try { ctx.interiors[ROOM].warm(); } catch (e) { /* later */ } }
    });
    on("town:leave", () => { drop(); W.at = null; });
}
