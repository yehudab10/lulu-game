// features/yacht/people.js — 🧍 who's there: Mr. Knotkin at his folding table on the pier, Captain Fishbein by the wheel, Motty and his
// towels, Shifra behind the bar, a duck in the pool; and what the boardwalk has to say about the thing in front of its ocean.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { say, choose } from "../../core/dialog.js";
import { Parts, Boards } from "../coney/kit.js";
import { freeTree } from "../../core/kept.js";
import { ORIGIN } from "../coney/layout.js";
import { BERTH, KNOTKIN_AT, WHO, SIGN, L, DUCK, TRIAL, KEEP } from "./data.js";
import { Y, POOL, HELM, DOOR } from "./decks.js";
import { B, addPiece, action, her, WX, WZ } from "./berth.js";
import { S, live, mine, shut, next, pick, note } from "./index.js";
import * as BR from "./broker.js";
import * as SND from "./sound.js";
import { enter } from "./room.js";

const talkO = (id, p) => ({ emoji: WHO[id].emoji, color: WHO[id].color, person: p });
export const PP = { list: {}, talk: 6, busy: false };
const lulu = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F && F.lulu; };
export const luluSays = (t, s = 2.8) => { const p = lulu(); if (p && ctx.foot.say) ctx.foot.say(p.obj, t, s, { own: true }); };

/** Somebody who isn't here any more: his own colours and shapes go with him (what's shared stays: core/kept.js). */
export function gone(p) { if (!p) return; const o = p.obj; o.removeFromParent(); if (p.dispose) p.dispose(); freeTree(o); }
/** A person who stands at a place and does something with his hands. at: { x, y, z, h } in `parent`'s metres. dress(P): what he has on / holds. */
function stand(parent, id, at, M, dress = null) {
    const W = WHO[id], O = { id, at, home: Object.assign({}, at), t: Math.random() * 9, p: null, gone: false };
    ensureModels([W.key]).then(() => {
        if (O.gone) return; const p = O.p = spawnPerson(W.key, { colors: W.colors, role: "clerk" }); p.obj.position.set(at.x, at.y, at.z); p.obj.rotation.y = at.h; p.obj.name = "yacht_" + id; parent.add(p.obj);
        if (dress) { const P = new Parts(); dress(P); O.extra = P.build(p.obj, M); for (const m of O.extra) m.castShadow = false; }
    }).catch(e => console.warn("[yacht]", id, e));
    O.free = () => { O.gone = true; if (O.extra) for (const m of O.extra) { m.removeFromParent(); m.geometry.dispose(); } gone(O.p); O.p = null; };
    return O;
}
const _w = new THREE.Vector3();
/** Looks at her when she's near, else at what he's doing. d: how far she is. */
function live1(O, dt, d, idle = {}) {
    const p = O.p; if (!p) return; const far = ctx.gfx && ctx.gfx.tier === "low" ? 34 : 60; p.obj.visible = d < far; if (d > far) return; O.t += dt;
    let want = O.at.h, near = d < 5.5; if (near) { const F = ctx.foot.pos; p.obj.parent.updateWorldMatrix(true, false); _w.set(F.x, 0, F.z); p.obj.parent.worldToLocal(_w); want = Math.atan2(_w.x - p.obj.position.x, _w.z - p.obj.position.z); if (idle.turn != null) { let q = want - O.at.h; q = Math.atan2(Math.sin(q), Math.cos(q)); want = O.at.h + Math.max(-idle.turn, Math.min(idle.turn, q)); } }
    let a = want - p.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); p.obj.rotation.y += a * Math.min(1, dt * 4);
    p.update(dt, Object.assign({ talk: PP.busy === O.id && ctx.dialogOpen }, near ? {} : idle.pose ? idle.pose(O.t) : {}));
}
const hat = (P, c, band) => { P.cyl(0.17, 0.18, 0.1, 0, 1.79, 0, c, 14); P.cyl(0.215, 0.19, 0.07, 0, 1.86, 0, c, 14); P.box(0.24, 0.025, 0.14, 0, 1.76, 0.19, "#111111", { rx: 0.25 }); P.sphere(0.03, 0, 1.82, 0.19, band, { look: "shiny", seg: 6 }); };

// ══ Mr. Knotkin's folding table, on the pier ══
let KN = null;
function table(root) {
    const g = new THREE.Group(), M = B.M, P = new Parts(), K = KNOTKIN_AT; g.name = "Yacht_knotkin"; g.position.set(K.x, 0, K.z); g.rotation.y = -Math.PI / 2; root.add(g);          // (its front looks across the pier: +z of the group)
    P.box(2.3, 0.06, 0.85, 0, 0.8, 0, "#8D6E63"); P.box(2.36, 0.5, 0.02, 0, 0.6, 0.43, "#1E5A8A"); for (const s of [-1, 1]) for (const q of [-1, 1]) P.box(0.05, 0.8, 0.05, s * 1.0, 0.4, q * 0.34, "#5D4037", { rz: s * q * 0.08 });
    // three ships to point at, one in a pickle jar
    const boat = (x, z, k, c) => { P.box(0.5 * k, 0.09, 0.13, x, 0.9, z, c); P.box(0.28 * k, 0.07, 0.1, x - 0.04 * k, 0.98, z, "#FFFFFF"); P.box(0.16 * k, 0.05, 0.08, x - 0.05 * k, 1.04, z, "#FFFFFF"); P.cone(0.065, 0.12 * k, x + 0.3 * k, 0.9, z, c, 4); };
    boat(-0.72, 0.18, 0.8, "#F7F7F2"); boat(-0.05, 0.2, 1.1, "#FF4FA3"); P.box(0.9, 0.03, 0.3, 0.72, 0.85, 0.16, "#5B100C"); boat(0.72, 0.16, 1.5, "#22314A");
    P.cyl(0.13, 0.13, 0.3, -0.95, 0.98, -0.18, "#B9E3C6", 12, { look: "shiny" }); P.cyl(0.14, 0.14, 0.04, -0.95, 1.15, -0.18, "#C9A227", 12, { look: "shiny" }); P.box(0.34, 0.02, 0.24, 0.1, 0.84, -0.18, "#FFFFFF"); P.box(0.34, 0.02, 0.24, 0.3, 0.845, -0.24, "#F5F0E0", { ry: 0.3 }); P.cyl(0.05, 0.04, 0.11, -0.4, 0.89, -0.2, "#ECEFF1", 9);
    // the umbrella, the board, a chair
    P.cyl(0.035, 0.035, 2.5, 1.45, 1.25, -1.3, "#ECEFF1", 6); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = new THREE.ConeGeometry(1.5, 0.5, 8, 1, true, a, Math.PI / 4); q.translate(0.5, 2.6, -0.2); P.add(q, k % 2 ? "#FFFFFF" : "#1E5A8A"); } P.box(1.45, 0.04, 0.04, 0.98, 2.42, -0.75, "#ECEFF1", { ry: 0.86 });
    P.box(2.6, 0.72, 0.06, 0, 0.42, 0.62, "#0E3B5E"); for (const s of [-1.1, 1.1]) P.box(0.08, 0.3, 0.3, s, 0.1, 0.55, "#5D4037"); P.build(g, M);
    const Bd = KN.B = new Boards({ shop: { bg: "#0E3B5E", lines: SIGN.shop, fg: ["#FFD54F", "#BFE3F7"], border: "#FFD54F" }, price: { bg: "#FFFFFF", lines: SIGN.price, fg: ["#C62828", "#37474F"], border: "#1E5A8A" } });
    Bd.add("shop", 2.5, 0.63, 0, 0.42, 0.66, 0); Bd.add("price", 1.5, 0.375, 0, 2.05, -1.62, 0); Bd.build(g); { const q = new Parts(); q.box(1.56, 0.42, 0.03, 0, 2.05, -1.65, "#1E5A8A"); q.cyl(0.03, 0.03, 1.9, -0.7, 0.95, -1.66, "#ECEFF1", 5); q.cyl(0.03, 0.03, 1.9, 0.7, 0.95, -1.66, "#ECEFF1", 5); q.build(g, M); }
    // the duck, until somebody buys her
    KN.duck = duck(M); KN.duck.position.set(0.62, 0.85, -0.2); g.add(KN.duck); KN.duck.visible = !S.duck;
    const c = ctx.coney, q = (x, z, r) => { const w = c.toWorld(K.x + x, K.z + z); return ctx.town && ctx.town.addCollider ? ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall" }) : null; };
    KN.walls = [q(0, -0.9, 0.45), q(0, -0.3, 0.45), q(0, 0.3, 0.45), q(0, 0.9, 0.45)].filter(Boolean);
    KN.g = g; KN.who = stand(g, "knotkin", { x: 0.15, y: 0.08, z: -0.95, h: 0 }, M, P2 => { hat(P2, "#FFFFFF", "#C9A227"); P2.box(0.05, 0.28, 0.02, 0, 1.24, 0.17, "#C62828"); });
}
export function duck(M) { const g = new THREE.Group(), P = new Parts(); P.sphere(0.13, 0, 0.09, 0, "#FFD93B", { sy: 0.78, seg: 10 }); P.sphere(0.085, 0, 0.22, 0.07, "#FFD93B", { seg: 9 }); P.box(0.06, 0.02, 0.07, 0, 0.21, 0.16, "#FF8F00"); for (const s of [-1, 1]) P.sphere(0.013, s * 0.04, 0.245, 0.135, "#212121", { seg: 5 }); P.cone(0.05, 0.08, 0, 0.14, -0.13, "#FFD93B", 5); P.build(g, M); g.name = "Yacht_duck"; return g; }
on("coney:built", ({ root }) => {
    if (!live()) return; free(); KN = { acts: [] };
    try { table(root); } catch (e) { console.error("[yacht] table", e); }
    const K = KNOTKIN_AT, at = { u: K.x - 1.9 - BERTH.x, v: K.z - BERTH.z, y: 0, r: 3.0 };
    KN.acts.push(action(Object.assign({ id: "knotkin", label: "🛥️ TALK TO MR. KNOTKIN", can: () => !shut() && !PP.busy, act: () => talk("knotkin", () => BR.table(KN.who && KN.who.p)) }, at)));
    KN.acts.push(action(Object.assign({ id: "knotkinShut", always: true, label: "READ THE NOTE", can: () => shut(), act: () => luluSays(L.shabbos, 5) }, at)));
});
function free() { if (!KN) return; for (const a of KN.acts) a(); if (KN.who) KN.who.free(); if (KN.B) { KN.B.tex.dispose(); KN.B.mat.dispose(); } for (const c of KN.walls || []) c.r = 0; KN = null; }
on("coney:gone", free);
export async function talk(id, fn) { if (PP.busy) return; PP.busy = id; try { await fn(); } catch (e) { console.error("[yacht] talk", id, e); } finally { PP.busy = false; } }
export const showDuck = () => { if (KN && KN.duck) KN.duck.visible = !S.duck; if (PP.duck) PP.duck.visible = !!S.duck; };

// ══ on board ══
addPiece("people", b => {
    const out = [], acts = [], own = b.who.kind === "mine", crew = own && !S.crewGone; PP.list = {};
    if (!b.ship) return { dispose() { } };
    const Q = (id, u, v, y, h, dress, o = {}) => { const s = stand(b.ship, id, { x: u, y, z: v, h }, b.M, dress); s.o = o; s.u = u; s.v = v; s.y = y; out.push(s); PP.list[id] = s; return s; };
    if (!(own && S.crewGone)) {
        Q("captain", 32.6, -2.3, HELM.y, Math.PI / 2, P => { hat(P, "#FFFFFF", "#C9A227"); P.sphere(0.13, 0, 1.5, 0.09, "#ECEFF1", { sy: 0.8, seg: 8 }); for (const s of [-1, 1]) P.box(0.12, 0.03, 0.16, s * 0.21, 1.39, 0, "#C9A227", { look: "shiny" }); }, { pose: t => (t % 23 > 20 ? { point: true } : {}) });
        acts.push(action({ id: "captain", u: 31.8, v: -2.0, y: HELM.y, r: 1.7, label: "🧭 TALK TO CAPTAIN FISHBEIN", can: () => !PP.busy, act: () => talk("captain", () => say(WHO.captain.name, own || Math.random() < 0.5 ? next("captain", L.captain) : next("captainSale", L.captainSale), talkO("captain", PP.list.captain && PP.list.captain.p))) }));
    }
    if (crew) {
        Q("motty", 10.9, 3.3, Y.main, -Math.PI / 2, P => { for (let k = 0; k < 4; k++) P.box(0.4, 0.07, 0.28, 0, 1.0 + k * 0.075, 0.3, k % 2 ? "#FFFFFF" : "#F8BBD0"); });
        acts.push(action({ id: "motty", u: 11.3, v: 3.3, y: Y.main, r: 1.4, label: "🧺 TALK TO MOTTY", can: () => !PP.busy, act: () => talk("motty", () => say(WHO.motty.name, next("motty", L.motty), talkO("motty", PP.list.motty && PP.list.motty.p))) }));
        Q("shifra", 20.05, -3.7, Y.main, -Math.PI / 2);
        acts.push(action({ id: "shifra", u: 17.2, v: -3.7, y: Y.main, r: 1.5, label: "🥂 THE BAR", can: () => !PP.busy, act: () => talk("shifra", bar) }));
    }
    acts.push(action({ id: "anchor", u: b.S.L - 13.5, v: -2.2, y: Y.main, r: 2.6, always: true, label: "LOOK AT THE ANCHOR", act: () => luluSays(next("anchor", L.anchor), 3.2) }));
    acts.push(action({ id: "door", u: DOOR.u - 0.9, v: 0, y: Y.main, r: 1.7, always: true, label: L.door, act: () => { if (own && S.crewGone) { SND.tone(120, 0.1, "square", 0.1, 80); luluSays(L.doorShut, 3); return; } enter(); } }));
    PP.duck = duck(b.M); PP.duck.position.set(POOL.u, Y.main + 0.06, 0); PP.duck.visible = !!S.duck; b.ship.add(PP.duck);
    return {
        tick(dt, t, p) {
            for (const s of out) live1(s, dt, p && p.u > -30 && p.u < 60 ? Math.hypot(p.u - s.u, p.v - s.v) + Math.abs(p.y - s.y) * 0.6 : 1e9, s.o);
            if (PP.duck.visible && p) { PP.duck.rotation.y = t * 0.3; PP.duck.position.set(POOL.u + Math.sin(t * 0.21) * 1.1, Y.main + 0.05 + Math.sin(t * 1.7) * 0.012, Math.cos(t * 0.29) * 0.6); }
        },
        dispose() { for (const s of out) s.free(); for (const a of acts) a(); PP.list = {}; PP.duck = null; },
    };
});
async function bar() {
    const o = talkO("shifra", PP.list.shifra && PP.list.shifra.p), i = await choose(WHO.shifra.name, next("shifra", L.shifra), L.shifraRows, o); if (i !== 0) return;
    if (ctx.highlife && ctx.highlife.tab) ctx.highlife.tab(L.plateTab, 15);
    if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: 30, from: "the yacht's kitchen" }); const p = lulu(); if (p && p.act) { try { p.act("eat"); } catch (e) { /* */ } }
    await say(WHO.shifra.name, pick(L.plate), o);
}
let poolN = 0;
on("yacht:pool", () => { SND.splash(0.5); if (S.duck) setTimeout(() => SND.quack(), 1500); luluSays(L.pool.say[poolN++ % L.pool.say.length], 3); });
on("yacht:aboard", ({ on }) => { if (on && !S.met.aboard) { S.met.aboard = 1; saveSoon(); setTimeout(() => luluSays(pick(L.first), 3), 900); } });

// ══ the boardwalk's opinion ══ (the people on the benches; the ship is in front of all of them)
const _a = new THREE.Object3D();
addPiece("opinions", () => ({ tick(dt, t, p) {
    if (!p || (PP.talk -= dt) > 0) return; PP.talk = 13 + Math.random() * 12;
    const x = p.u + BERTH.x, z = p.v + BERTH.z; if (z > 135 || z < 76 || ctx.dialogOpen || !ctx.coney) return;
    const near = (ctx.coney.debug.sitters || []).filter(q => Math.hypot(q.x - x, q.z - z) < 11); if (!near.length) return;
    const q = pick(near), own = B.who && B.who.kind === "mine", list = own && Math.random() < 0.6 ? L.viewHers : !own && Math.random() < 0.35 ? L.viewSale : L.view;
    if (B.who && B.who.kind === "none") return; _a.position.set(ORIGIN.x + q.x, 0.1, ORIGIN.z + q.z); _a.updateMatrixWorld(true); ctx.foot.say(_a, next(list === L.viewHers ? "vh" : list === L.view ? "v" : "vs", list), 3.4); note("view", { own }); emit("yacht:view", { hers: !!own });
    if (own && Math.random() < 0.5) setTimeout(() => luluSays(next("hs", L.hersSay), 2.6), 3600);
} }));
Object.assign(ctx.yacht.debug, { PP, showDuck, get KN() { return KN; }, bar });

// ══ the empty berth: a buoy with the harbor's notice on it, and what she makes of that ══
addPiece("towed", b => {
    if (b.who.kind !== "none" || !b.root) return {}; const g = new THREE.Group(), P = new Parts(); g.position.set(BERTH.x + 5, 0, BERTH.z); P.cyl(0.8, 1.1, 0.8, 0, 0.3, 0, "#F4511E", 12); P.cyl(0.06, 0.06, 2.4, 0, 1.6, 0, "#ECEFF1", 6); P.build(g, b.M);
    const Bd = new Boards({ t: { bg: "#F4511E", lines: SIGN.towed, fg: ["#FFFFFF", "#FFE0B2"], border: "#FFFFFF" } }); Bd.add("t", 2.6, 0.65, -0.08, 2.6, 0, -Math.PI / 2); Bd.add("t", 2.6, 0.65, 0.08, 2.6, 0, Math.PI / 2); Bd.build(g); b.root.add(g);
    const off = action({ id: "towed", u: -7.6, v: 0, y: 0, r: 2.6, always: true, label: "READ THE HARBOR'S SIGN", act: () => luluSays(next("towed", L.towedSay), 3.4) });
    return { tick(dt, t) { g.position.y = Math.sin(t * 1.2) * 0.12; g.rotation.set(Math.sin(t) * 0.06, 0, Math.cos(t * 0.8) * 0.06); }, dispose() { off(); g.removeFromParent(); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); Bd.tex.dispose(); Bd.mat.dispose(); } };
});
on("boot", () => {
    const P = ctx.pins; if (!P || !P.add) return; const hidden = () => !live() || !(ctx.coney && ctx.coney.in()) || !!S.towed;
    P.add({ id: "coney:yacht", name: "The yacht", icon: "🛥️", cat: "town", town: "coney", local: [BERTH.x - 8, BERTH.z], sub: "over the plank from the pier", essential: true, hidden });
    P.add({ id: "coney:knotkin", name: "Knotkin Yachts", icon: "🛥️", cat: "town", town: "coney", local: [KNOTKIN_AT.x - 2, KNOTKIN_AT.z], sub: "a man with a folding table", essential: true, hidden: () => !live() || !(ctx.coney && ctx.coney.in()) });
});
