// features/yacht/trouble.js — 😬 WHAT COMES OF IT (ci/yacht step 4): the harbor's launch when she sails like that, the man who lives in the lifeboat,
// the anchor thieves in a rowboat, the boardwalk's petition and the Shmooze. One thing at a time, each a person who says it to her face;
// every one of them has more than one way out, and only sinks (golden rule 5).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { Parts, person as figure } from "../coney/kit.js";
import { TR, BERTH } from "./data.js";
import { Y, halfAt } from "./decks.js";
import { B, addPiece, action, refresh } from "./berth.js";
import { S, letter, next, pick, mine, shut, note, live, changed } from "./index.js";
import { PP, talk, luluSays, gone } from "./people.js";
import { SL } from "./sail.js";
import * as SND from "./sound.js";

/** tr: what's going on. stow: "" | "in" | "crew" | "gone" · thief: "" | "now" · pet: signatures · petAt: which step of it she has met · n: days on deck */
export const tr = () => (S.tr && typeof S.tr === "object" ? S.tr : (S.tr = { stow: "", thief: "", anchor: true, pet: 0, petAt: 0, days: 0, wake: 0, warned: 0, last: "" }));
export const TX = { force: {}, launch: null, rowT: 0 };
const roll = () => (TX.force.roll != null ? TX.force.roll : Math.random());
const own = () => live() && mine() && !S.towed;
const O = (w, p) => ({ emoji: w.emoji, color: w.color, person: p });
/** A fine: what she has now, the rest on Mr. Zeitlin's statement. */
function fine(n, why) { const t = Math.min(wallet.coins, n); if (t > 0) wallet.spend(t); H.setCoins(wallet.coins); if (n > t && ctx.highlife && ctx.highlife.owe) ctx.highlife.owe(n - t, why); note("fine", { n, why }); emit("yacht:fine", { n, why }); return n; }

// ── a day goes by: somebody notices a big empty ship ──
on("yacht:day", () => {
    if (!own()) return; const q = tr(); q.days++; if (!q.stow && q.days >= 2 && roll() < 0.4) { q.stow = "in"; } else if (!q.thief && q.anchor && q.days >= 4 && q.last !== "thief" && roll() < 0.22) q.thief = "now"; else if (roll() > 0.7) q.last = ""; grow([4, 9, 19][S.own]); saveSoon();
});
on("yacht:bought", () => { S.tr = null; tr(); }); on("yacht:sold", () => { const q = tr(); if (q.pet >= TR.pet.steps[0] && !q.petEnd) letter(TR.raya.name, TR.pet.over, TR.raya.emoji, TR.raya.color); q.petEnd = true; q.stow = q.thief = ""; saveSoon(); });

// ══ 📝 the petition: every day the view's gone, every horn, every hit on the pier ══
export function grow(n) { const q = tr(); if (!own() || q.petEnd) return; const was = q.pet; q.pet += n; for (const [i, s] of TR.pet.steps.entries()) if (was < s && q.pet >= s) { note("petition", { step: i, n: q.pet }); if (i === 1 && ctx.scandal && ctx.scandal.open) { try { ctx.scandal.open({ who: "lulu", dirt: TR.pet.dirt, size: 1, src: "yacht", by: "the boardwalk", head: TR.pet.head(q.pet) }); } catch (e) { console.warn("[yacht] shmooze", e); } } emit("yacht:petition", { step: i + 1, n: q.pet }); } }
on("yacht:horn", e => { if (e && e.at === "sea" && (e.dist == null || e.dist < 420)) grow(3); });
on("yacht:hit", e => { if (e && e.what === "pier") grow(8); });
addPiece("petition", b => {
    if (b.who.kind !== "mine") return {}; const g = new THREE.Group(), K = TR.raya.at; g.position.set(K.x, 0, K.z); g.name = "Yacht_petition"; const P = new Parts(); P.box(1.5, 0.06, 0.7, 0, 0.78, 0, "#FFFFFF"); for (const x of [-0.65, 0.65]) P.box(0.05, 0.78, 0.6, x, 0.39, 0, "#90A4AE"); P.box(0.3, 0.02, 0.42, -0.3, 0.82, 0, "#FFF8E1"); P.box(0.3, 0.05, 0.42, 0.3, 0.835, 0, "#FFF8E1"); P.cyl(0.012, 0.012, 0.2, 0.05, 0.83, 0.1, "#1565C0", 5, { rz: 1.5 }); P.box(1.3, 0.85, 0.04, 0, 1.9, 0.0, "#FFF3D6"); P.box(0.05, 1.5, 0.05, 0, 1.1, -0.04, "#8D6E63"); P.box(1.1, 0.12, 0.045, 0, 2.12, 0.005, "#C62828"); P.box(0.8, 0.3, 0.045, 0, 1.8, 0.005, "#0277BD"); P.box(0.7, 0.16, 0.05, 0, 1.86, 0.006, "#FFFFFF"); for (const q of [0.6, -0.6]) P.box(1.15, 0.09, 0.055, 0, 1.8, 0.008, "#C62828", { rz: q * 0.75 }); P.build(g, b.M); b.root.add(g); let p = null, dead = false;
    ensureModels([TR.raya.key]).then(() => { if (dead) return; p = spawnPerson(TR.raya.key, { colors: TR.raya.colors, role: "clerk" }); p.obj.position.set(0, 0.05, -0.75); g.add(p.obj); });
    const on = () => { const q = tr(); return q.pet >= TR.pet.steps[0] && !q.petEnd && !shut(); }, off = action({ id: "petition", u: K.x - BERTH.x, v: K.z + 1.3 - BERTH.z, y: 0, r: 2.2, label: TR.raya.label, can: () => on() && !PP.busy, act: () => talk("raya", () => petition(p)) });
    return { tick(dt, t, h) { const v = on(); g.visible = v && B.cam < 260; if (p && v) { const d = h ? Math.hypot(h.u + BERTH.x - K.x, h.v + BERTH.z - K.z) : 99; p.obj.visible = d < 45; if (d < 45) p.update(dt, { talk: PP.busy === "raya" && ctx.dialogOpen, wave: d < 12 && d > 4 && Math.sin(t * 0.7) > 0.5 }); } }, dispose() { dead = true; off(); gone(p); g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } };
});
export async function petition(p) {
    const q = tr(), R = TR.raya, o = O(R, p), i = await choose(R.name, pick(TR.pet.hello)(q.pet), [TR.pet.rows.sign, TR.pet.rows.benches(TR.pet.bench), TR.pet.rows.trip, TR.pet.rows.no], o);
    if (i === 0) { const first = !q.signed; q.signed = true; q.pet++; saveSoon(); await say(R.name, first ? TR.pet.signed : "You can't sign it twice. …Fine. Sign it twice.", o); emit("yacht:signed", {}); }
    else if (i === 1) { if (!wallet.spend(TR.pet.bench)) { await say(R.name, "With WHAT? You spent it on the boat.", o); return; } H.setCoins(wallet.coins); q.petEnd = true; saveSoon(); await say(R.name, TR.pet.benches, o); emit("yacht:petition", { step: 0, end: "benches", n: q.pet }); }
    else if (i === 2) { q.petEnd = true; saveSoon(); if (ctx.highlife && ctx.highlife.tab) ctx.highlife.tab(TR.pet.tripTab, TR.pet.trip); await say(R.name, TR.pet.tripSay[0], o); await say("", TR.pet.tripSay[1], { emoji: "🛥️", color: R.color }); await say(R.name, TR.pet.tripSay[2], o); emit("yacht:petition", { step: 0, end: "trip", n: q.pet }); }
    else await say(R.name, pick(TR.pet.no), o);
}

// ══ 🛟 the man in the lifeboat ══
addPiece("stowaway", b => {
    if (b.who.kind !== "mine" || !["in", "crew"].includes(tr().stow)) return {}; const W = TR.stow, crew = tr().stow === "crew"; let p = null, dead = false; const at = { u: crew ? 14.8 : b.S.L - 16.2, v: crew ? -4.6 : 4.0 }; const P = new Parts(), g = new THREE.Group(); if (!crew) { P.box(0.9, 0.12, 0.5, at.u + 0.9, Y.main + 0.1, at.v + 0.3, "#8D6E63"); P.cyl(0.09, 0.08, 0.16, at.u + 0.9, Y.main + 0.24, at.v + 0.3, "#FFF3E0", 9); P.sphere(0.09, at.u + 1.15, Y.main + 0.24, at.v + 0.35, "#EF6C00", { seg: 7 }); P.box(1.2, 0.1, 0.8, at.u - 0.2, Y.main + 0.07, at.v + 0.5, "#F48FB1"); } P.build(g, b.M); b.ship.add(g);
    ensureModels([W.key]).then(() => { if (dead) return; p = spawnPerson(W.key, { colors: crew ? { Top: "#80DEEA", Bottom: "#ECEFF1", Hair: "#8D6E63" } : W.colors, role: "clerk" }); p.obj.position.set(at.u, Y.main, at.v); p.obj.rotation.y = crew ? -Math.PI / 2 : Math.PI / 2; b.ship.add(p.obj); });
    const off = action({ id: "stow", u: at.u + (crew ? -1.1 : 1.1), v: at.v - (crew ? 0 : 0.6), y: Y.main, r: 1.9, label: crew ? W.labelCrew : W.label, can: () => !PP.busy, act: () => talk("stow", () => stow(p, crew)) });
    return { tick(dt, t, h) { if (p) { const d = h ? Math.hypot(h.u - at.u, h.v - at.v) : 99; p.obj.visible = d < 50; if (d < 50) p.update(dt, crew ? { talk: PP.busy === "stow" && ctx.dialogOpen } : { sit: d > 3.5, talk: PP.busy === "stow" && ctx.dialogOpen }); } }, dispose() { dead = true; off(); gone(p); g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } };
});
async function stow(p, crew) {
    const W = TR.stow, o = O(W, p), q = tr(); if (crew) { await say(W.name, next("stowCrew", W.crew), o); return; }
    await say(W.name, W.hello[0], o); await say(W.name, W.hello[1], o); const i = await choose(W.name, W.ask, W.rows, o);
    if (i === 0) { q.stow = "crew"; changed(); await say(W.name, W.hired, o); emit("yacht:stowaway", { end: "crew" }); } else if (i === 1) { q.stow = "gone"; await say(W.name, W.out, o); changed(); emit("yacht:stowaway", { end: "out" }); } else if (i === 2) await say(W.name, W.stay, o); saveSoon(); refresh();
}

// ══ ⚓ somebody's rowing away with the anchor ══
addPiece("thief", b => {
    if (b.who.kind !== "mine" || tr().thief !== "now") return {}; const T = TR.thief, g = new THREE.Group(), P = new Parts(); g.name = "Yacht_thief"; const h = new THREE.SphereGeometry(1, 12, 6, 0, 6.3, Math.PI / 2, Math.PI / 2); h.scale(2.1, 0.7, 0.95); h.translate(0, 0.55, 0); P.add(h, "#6D4C41"); P.box(3.9, 0.07, 0.1, 0, 0.56, 0.86, "#4E342E"); P.box(3.9, 0.07, 0.1, 0, 0.56, -0.86, "#4E342E"); figure(P, 0.7, 0, -Math.PI / 2, { sit: true, y: 0.05, top: "#263238", bottom: "#212121", hat: "#263238", seed: 4 }); figure(P, -0.7, 0, Math.PI / 2, { sit: true, y: 0.05, top: "#37474F", bottom: "#212121", hat: "#37474F", seed: 8 }); P.cyl(0.13, 0.17, 2.6, 0, 1.2, 0, "#D9A92E", 8, { rz: 1.2, look: "shiny" }); P.box(0.2, 0.2, 1.5, 1.0, 1.55, 0, "#D9A92E", { look: "shiny" }); for (const s of [-1, 1]) P.box(0.08, 0.08, 2.6, 0.1, 0.8, s * 1.7, "#A1887F", { rx: s * 0.25 }); P.build(g, b.M); b.root.add(g); let t0 = null, sank = 0; const S1 = b.S, a0 = new THREE.Object3D();
    const off = [Y.main].map(y => action({ id: "thief", get u() { const p = ctx.yacht.debug.her(); return p ? p.u : 0; }, v: -5.6, y, r: 2.2, label: T.label, can: () => !PP.busy && t0 != null && sank === 0, act: () => talk("thief", caught) }));
    const end = how => { const q = tr(); q.thief = ""; q.last = "thief"; if (how === "sank") { S.repairs += T.cost; } saveSoon(); emit("yacht:thief", { end: how, cost: how === "sank" ? T.cost : 0 }); };
    async function caught() { const i = await choose("", T.ask, T.rows, { emoji: "⚓", color: "#D9A92E" }); if (i === 0) { SND.horn(1.6, 0); sank = 0.01; await say(T.name, T.horn, { emoji: "🚣", color: "#4E342E" }); end("horn"); } else if (i === 1) { sank = 0.01; await say("", T.wait, { emoji: "🚣", color: "#4E342E" }); end("sank"); } else { await say(T.name, T.help, { emoji: "🚣", color: "#4E342E" }); sank = 0.01; end("helped"); } }
    return { tick(dt, t, p) { if (t0 == null) { if (p && p.u > 3) { t0 = t; a0.position.copy(g.position); } else { g.position.set(BERTH.x + S1.L - 13, 0, BERTH.z - halfAt(S1, S1.L - 13) - 4); return; } } const k = t - t0; if (sank > 0) sank += dt; g.position.set(BERTH.x + S1.L - 13 - Math.min(24, k * 0.35), (sank > 0 ? -Math.min(3.4, Math.max(0, sank - 1.2) * 0.7) : -Math.min(0.3, k * 0.012)) + Math.sin(t * 1.4) * 0.06, BERTH.z - halfAt(S1, S1.L - 13) - 4); g.rotation.set(Math.sin(t * 2) * 0.05, 0, sank > 0 ? Math.min(0.5, sank * 0.14) : 0.06); if (k > 3 && !g.userData.said) { g.userData.said = true; g.updateMatrixWorld(true); ctx.foot.say(g, T.row, 3.6); setTimeout(() => luluSays(T.lulu, 3), 2600); } if (sank > 9 && !g.userData.gone) { g.userData.gone = true; g.visible = false; } }, dispose() { for (const f of off) f(); g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); } };
});

// ══ 🚨 the harbor's launch: too fast by the beach, too loud, the pier ══
on("yacht:cast", () => { TX.w = 0; TX.launch = null; });
on("yacht:horn", e => { if (e && e.at === "sea") TX.w = (TX.w || 0) + (e.n > 1 ? 1 : 0.4); });
on("yacht:hit", e => { if (e) TX.w = (TX.w || 0) + ({ pier: 2, neighbor: 1.4, light: 2 }[e.what] || 0.8); });
on("yacht:trip", e => { const w = TX.w || 0; TX.w = 0; if (!e || w < 2 || shut() || TX.force.quiet) return; setTimeout(() => { if (B.root && !SL.on && !PP.busy) talk("launch", launch); }, e.cost > 0 ? 10800 : 6200); });
/** She has just parked; a small boat with a blue light comes alongside, and Sergeant Wasser climbs all three decks. */
export async function launch() {
    const T = TR.launch, q = tr(), g = new THREE.Group(), P = new Parts(); if (!B.ship) return; P.box(5.2, 0.9, 2.0, 0, 0.55, 0, "#ECEFF1"); P.box(5.3, 0.2, 2.1, 0, 0.75, 0, "#1565C0"); P.box(1.6, 1.0, 1.5, -0.3, 1.5, 0, "#FFFFFF"); P.box(1.62, 0.45, 1.52, -0.3, 1.65, 0, "#2B5C78"); P.sphere(0.16, -0.3, 2.1, 0, "#40C4FF", { look: "bulb", seg: 7 }); P.build(g, B.M); g.position.set(BERTH.x + 22, 0, BERTH.z - 11.5); B.root.add(g); let p = null;
    try {
        SND.tone(700, 0.5, "sine", 0.06, 1100); SND.tone(1100, 0.5, "sine", 0.06, 700, 0.5); await ensureModels([T.key]); p = spawnPerson(T.key, { colors: T.colors, role: "clerk" }); const h = ctx.yacht.debug.her() || { u: 32, v: 0, y: 8 }; p.obj.position.set(h.u - 1.8, h.y, h.v + 0.9); p.obj.rotation.y = Math.PI / 2; B.ship.add(p.obj); const o = O(T, p), n = T.fine[S.own == null ? 0 : S.own] * (1 + q.warned), tick = setInterval(() => p.update(0.033, { talk: ctx.dialogOpen }), 33);
        try { await say(T.name, T.hello[0], o); const i = await choose(T.name, T.charge(n), [T.rows.pay(n), T.rows.talk, T.rows.tour], o);
            if (i === 1) { if (roll() < 0.5) { q.warned = 0; await say(T.name, T.talked, o); } else { fine(Math.round(n * 1.25), "the harbor"); q.warned++; await say(T.name, T.notTalked(Math.round(n * 1.25)), o); } }
            else if (i === 2) { await say(T.name, T.tour[0], o); await say(T.name, T.tour[1], o); if (q.toured) { fine(n, "the harbor"); await say(T.name, T.tourAgain, o); } else { q.toured = true; await say(T.name, T.tour[2], o); } }
            else { fine(n, "the harbor"); q.warned++; await say(T.name, T.paid, o); } saveSoon(); emit("yacht:launch", { how: ["paid", "talk", "tour"][Math.max(0, i)] });
        } finally { clearInterval(tick); }
    } finally { gone(p); g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
}
Object.assign(ctx.yacht.debug, { tr, TX, grow, petition, launch });
