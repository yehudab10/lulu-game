// features/wrecks/street.js — 🏚️ WHAT THE STREET SEES: a house that lost an argument with the weather, its people on the lawn by a crooked sign, a dumpster once it's hers,
// and less of all of it with every job done. After a sale it looks like whoever lives there now. Somebody with an umbrella when the ceiling came back.
// Cost: one merged mesh a house (≤ 6 stand at a time), people within 55 m only; nothing at all without a wreck.
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { Kit } from "../decor/props.js";
import { PL } from "../town/plan.js";
import { DOORS } from "../realestate/market.js";
import { tone } from "../interiors/fx.js";
import { COST } from "./data.js";
import * as R from "./rules.js";
import { BUYERS, GETZEL, SELLER, HER, BACK } from "./people.js";
import { S, live, town, onFoot, herPos, holy, herSay, recOf, pick, fill, fmt, log } from "./state.js";
import "./engine.js";
import { wearHouse } from "./shell.js";

export const F = { group: null, key: "", people: [], cols: [], busy: false, t: 0, fail: "", at: null, visit: null };
const D = () => ctx.wrecks.debug;
/** A point by a door: u along the street, d out toward it, from the front walk. */
export const at = (r, u, d) => ({ x: r.ap.x + r.ux * u + r.nx * d, z: r.ap.z + r.uz * u + r.nz * d });
const axes = r => Math.atan2(r.nx, r.nz);
/** Everything of hers that stands in this town: { r (real estate's record), w (the wreck), st: "offer" | "mine" | "sold" | "friend" } */
export function houses() {
    const L = [], T = town(); if (!T || !live()) return L; const add = (id, w, st) => { const r = recOf(id); if (r) L.push({ r, w, st }); };
    if (S.offer && S.offer.town === T) add(S.offer.id, S.offer, "offer");
    for (const id in S.mine) if (S.mine[id].town === T) add(id, S.mine[id], "mine");
    for (const s of S.sold) if (s.town === T) add(s.id, s, "sold");
    for (const f of ctx.wrecks.debug.friends ? ctx.wrecks.debug.friends.theirs() : []) if (f.town === T && !L.some(q => q.r.id === f.id)) add(f.id, f, "friend");
    return L;
}
/** How far along it is, 0…1, from outside. */
export const done01 = w => { const n = R.jobsOf(w).length + 2; return 1 - R.jobsOf(w).concat(["paint", "things"]).filter(j => R.jobQ(w, j) < 0.6 || (w.ways[j] && w.marks[j] == null && j !== "wall")).length / n; };

function build() {
    drop(); const L = houses(); if (!L.length) return;
    F.group = new THREE.Group(); F.group.name = "Wrecks"; ctx.scene.add(F.group);
    for (const h of L) {
        const { r, w, st } = h, G = new THREE.Group(), k = new Kit(), top = model(r), dz = (r.ap.x - r.door.x) * r.nx + (r.ap.z - r.door.z) * r.nz;
        // (local: 0 = the front walk, +z out to the street, x along it the way +u isn't; the door is at −dz)
        const p = st === "sold" ? 1 : st === "friend" ? w.p : done01(w);
        wearHouse(k, G, { st, p, dz, top, b: w.b, sx: Math.sign((r.sign.x - r.ap.x) * Math.cos(axes(r)) - (r.sign.z - r.ap.z) * Math.sin(axes(r))) || 1, open: !!w.open, who: st === "friend" ? w.who : "" });
        G.add(k.build("Wreck_" + st, { shadow: true })); G.position.set(r.ap.x, 0.02, r.ap.z); G.rotation.y = axes(r); F.group.add(G);
        if (st === "mine" && ctx.town.addCollider) { const c = Math.cos(axes(r)), s = Math.sin(axes(r)), x = -2.6, z = -1.1; F.cols.push(ctx.town.addCollider({ x: r.ap.x + c * x + s * z, z: r.ap.z - s * x + c * z, r: 1.0, kind: "prop" })); }
    }
}
/** Where the house's own wall and roof are, seen from its door (rays at its model, once a door): { wall(side) → z, roof: { y, z, tilt } } in the walk's own axes. */
const FIT = new Map(), ray = new THREE.Raycaster();
function model(r) {
    const m = models[r.model], k = `${r.model}|${r.j}`; if (!m) return { top: 6, wall: () => 0, roof: null }; if (FIT.has(k)) return FIT.get(k);
    const [lx, lz] = DOORS[r.model][r.j], box = new THREE.Box3().setFromObject(m); m.updateMatrixWorld(true); const hit = (x, y, z, dx, dy, dz) => { ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, dy, dz)); ray.far = 60; return ray.intersectObject(m, true).find(h => !/glass/i.test((h.object.material || {}).name || "")) || null; };
    const wall = s => { const L = [1.3, 1.75, 2.1].map(y => hit(lx + s * 1.95, y, box.max.z + 2, 0, 0, -1)).filter(Boolean).map(h => h.point.z - lz); return L.length ? Math.max(Math.min(...L), -3.2) : 0; };
    const a = hit(lx + 0.4, box.max.y * 0.76, box.max.z + 2, 0, 0, -1), c = hit(lx + 0.4, box.max.y * 0.88, box.max.z + 2, 0, 0, -1), out = { top: box.max.y, wl: { "-1": wall(-1), 1: wall(1) }, roof: a && c ? { y: (a.point.y + c.point.y) / 2, z: (a.point.z + c.point.z) / 2 - lz, tilt: Math.atan2(c.point.y - a.point.y, a.point.z - c.point.z) } : null }; out.wall = s => out.wl[s]; FIT.set(k, out); return out;
}
function drop() {
    for (const c of F.cols) if (c) c.off = true; F.cols.length = 0;
    if (F.group) { F.group.removeFromParent(); F.group.traverse(o => { if (o.isMesh) { if (o.userData.ownGeometry || o.userData.board) o.geometry.dispose(); if (o.userData.board) { o.material.map.dispose(); o.material.dispose(); } } }); }
    F.group = null;
}

// ── who stands there ──
const NAME = w => `Mr. ${w.name}`;
/** Where its people went: the front walk of the nearest door somebody lives behind. */
export function refuge(id) {
    const r = recOf(id); if (!r) return null; let b = null, bd = 90;
    for (const q of ctx.homes.doors()) { const d = Math.hypot(q.ap.x - r.ap.x, q.ap.z - r.ap.z); if (d > 6 && d < bd) { bd = d; b = q.id; } }
    return b ? recOf(b) : null;
}
const mil = { key: "npcMan", colors: { Top: "#5C6BC0", Bottom: "#37474F", Hair: "#4E342E" }, emoji: "🧳", color: "#5C6BC0" }, wife = { key: "npcWoman", colors: { Top: "#AB47BC", Bottom: "#37474F", Hair: "#6D4C41" }, emoji: "🧳", color: "#AB47BC" };
function cast() {
    const L = []; if (holy()) return L;
    for (const { r, w, st } of houses()) {
        if (st === "offer") {
            L.push({ key: "sell:" + r.id, W: Object.assign({ name: NAME(w) }, mil), r, u: -0.95, d: -0.2, hi: pick(SELLER.hail), act: seller, w });
            L.push({ key: "wife:" + r.id, W: Object.assign({ name: `Mrs. ${w.name}` }, wife), r, u: -1.9, d: -0.35, mute: 1, sit: 1, w });
        } else if (st === "mine") {
            const q = refuge(r.id); if (q) for (const [i, W] of [[0, mil], [1, wife]]) L.push({ key: `mil${i}:${r.id}`, W: Object.assign({ name: (i ? "Mrs. " : "Mr. ") + w.name }, W), r: q, u: i ? 0.55 : -0.45, d: -0.5, mute: i, hi: "Hello! We're the ones from the house!", act: c => tell(c, SELLER.later[(S.played + (c.n = (c.n || 0) + 1)) % SELLER.later.length]), w });
        }
        const b = S.back.find(x => x.id === r.id && x.told); if (st === "sold" && b) L.push({ key: "back:" + r.id, W: who(b.b), r, u: 0.9, d: 0.2, hi: BUYERS[b.b].back, act: c => cameBack(b, c), umbrella: 1, w });
    }
    return L;
}
/** A buyer, as somebody who speaks. */
export const who = b => { const B = b === "getzel" ? GETZEL : BUYERS[b]; return Object.assign({}, B, { name: B.one || B.name }); };
function dropPeople(keep = new Set()) { F.people = F.people.filter(p => { if (keep.has(p.key)) return true; p.p.obj.removeFromParent(); return false; }); }
function stand() {
    if (F.busy) return;
    const me = herPos(), L = me ? cast().filter(c => { const q = at(c.r, c.u, c.d); return Math.hypot(q.x - me.x, q.z - me.z) < 55; }) : [], keys = new Set(L.map(c => c.key)); dropPeople(keys);
    for (const c of L) {
        if (F.people.some(p => p.key === c.key)) continue;
        if (!models[c.W.key]) { ensureModels([c.W.key]).catch(() => null); continue; }
        const p = spawnPerson(c.W.key, { colors: c.W.colors }), q = at(c.r, c.u, c.d); p.obj.position.set(q.x, 0.02, q.z); p.obj.rotation.y = axes(c.r); p.obj.name = "Wreck_" + c.key.split(":")[0]; ctx.scene.add(p.obj);
        if (c.sit) { const k = new Kit(); k.box(0.62, 0.3, 0.42, "#6D4C41", 0, 0.15, -0.02); k.box(0.64, 0.05, 0.44, "#4E342E", 0, 0.2, -0.02); k.box(0.12, 0.05, 0.05, "#D4AF37", 0, 0.24, 0.2); p.obj.add(k.build("Suitcase", { shadow: true })); }
        if (c.umbrella) { const a = p.limbs && p.limbs.Arm_R, k = new Kit(); k.cyl(0.012, 0.012, 0.95, "#37474F", 0, 0, 0); k.cone(0.55, 0.26, "#3949AB", 0, 0.5, 0, {}, 12); const o = k.build("Umbrella"); o.position.set(-0.2, 1.55, 0.22); p.obj.add(o); void a; }
        F.people.push(Object.assign(c, { p, x: q.x, z: q.z, said: 0 }));
    }
}
hook("prerender", dt => {
    if (!F.people.length) return; dt = dt || 0.016; const me = herPos();
    for (const c of F.people) {
        const d = me ? Math.hypot(me.x - c.x, me.z - c.z) : 1e9; if (d < 12 && !c.sit) c.p.face(me.x, me.z, dt, 4);
        c.p.update(dt, c.sit ? { sit: true } : { walk: 0, wave: !F.busy && !c.mute && d < 14 && d > 3.4 && !c.said, talk: F.busy === c.key && ctx.dialogOpen });
        if (!c.said && !c.mute && d < 8 && !F.busy && !ctx.dialogOpen && c.hi) { c.said = 1; ctx.foot.say(c.p.obj, c.hi, Math.max(3, c.hi.length / 16)); }
    }
});
const near = () => { const me = herPos(); if (!me || F.busy || ctx.dialogOpen) return null; let b = null, bd = 2.1; for (const c of F.people) { if (!c.act) continue; const d = Math.hypot(me.x - c.x, me.z - c.z); if (d < bd) { bd = d; b = c; } } return b; };
export async function talk(c) {
    if (F.busy || !c || !c.act) return; F.busy = c.key; c.said = 1; try { ctx.foot.clearSay(c.p.obj); } catch (e) { /* */ }
    try { await c.act(c); } catch (e) { console.error("[wrecks] talk", e); } finally { F.busy = false; F.t = 0; }
}
const spot = { r: 2.1, first: true, short: "TALK", pos: () => near(), label: () => { const c = near(); return c ? `💬 ${c.W.name.toUpperCase()}` : null; }, act() { talk(near()); } };
const tell = (c, l) => say(c.W.name, l, { emoji: c.W.emoji, color: c.W.color, person: c.p }), ask = (c, q, a) => choose(c.W.name, q, a, { emoji: c.W.emoji, color: c.W.color, person: c.p });

/** The man on the lawn: what is wrong with it (he says it himself), what he wants, the key. */
async function seller(c) {
    const o = S.offer; if (!o || o.id !== c.r.id) return; if (!S.knows) ctx.wrecks.hear(false);
    await tell(c, c.met ? SELLER.hello[0] : pick(SELLER.hello)); c.met = 1; const J = R.jobsOf(o); let k = 0;
    for (; ;) {
        const i = await ask(c, fill(SELLER.ask, { n: fmt(o.ask) }), [`Buy it · ${fmt(o.ask)} 💰`, "What's wrong with it?", "‹ I like houses with a floor"]);
        if (i === 1) { for (const j of J.slice(k, k + 2)) await tell(c, SELLER.what[j]); k = k + 2 >= J.length ? 0 : k + 2; if (!c.free) { c.free = 1; await tell(c, SELLER.free); } continue; }
        if (i !== 0) return;
        const why = D().buy(); if (why === "coins") { await tell(c, fill(SELLER.poor, { have: fmt(wallet.coins) })); return; } if (why) return;
        H.toast(`−${fmt(o.ask)} 💰`, "red"); [520, 660, 390].forEach((f, n) => tone(f, 0.12, "triangle", 0.1, 0, n * 0.12));
        await tell(c, SELLER.deal); F.key = ""; herSay("I bought a house! …I bought MOST of a house!", 3); return;
    }
}
/** 🌂 Whoever bought it, and the ceiling. */
async function cameBack(b, c) {
    const broom = b.job === "wall", n = R.backPay(b.price); await tell(c, c.W.back);
    const i = await ask(c, broom ? BACK.askBroom : BACK.ask, [BACK.fix, fill(BACK.pay, { n: fmt(n) }), BACK.deny, "‹ One second"]);
    if (i === 0) { const s = S.sold.find(x => x.id === b.id); if (s && !holy()) { go(c.r, { fix: b }); return; } }
    else if (i === 1) { if (D().answer(b.id, "paid") === "coins") { await tell(c, `With what? You've got ${fmt(wallet.coins)}. I've got a bucket.`); return; } await tell(c, BACK.paid); }
    else if (i === 2) { D().answer(b.id, "denied"); await tell(c, BACK.denied); }
    F.key = "";
}

// ── the door ──
const frame = r => (r && r.ap && r.nx != null ? { x: r.ap.x, z: r.ap.z, ux: r.ux, uz: r.uz, nx: r.nx, nz: r.nz } : null);
function door() {
    const me = herPos(); F.at = null; if (!me || F.busy || ctx.state !== "footRun" || (ctx.law && (ctx.law.chasing || ctx.law.fugitive))) return null; let b = null, bd = 3;
    for (const h of houses()) { let q = h.r.ap; if (Math.hypot(q.x - me.x, q.z - me.z) > 9) continue; if (ctx.foot.doorReach) q = ctx.foot.doorReach(frame(h.r), { w: 0.8, inn: 1.2, out: 1.6 }, me); const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < bd) { bd = d; b = h; F.at = q; } }
    if (b && (b.st === "mine" || b.st === "friend") && ctx.interiors.wreckroom) ctx.interiors.wreckroom.warm();
    return b;
}
let H1 = null; const IN = { id: "wreckroom", n: 0.5, at: () => frame(H1 && H1.r) };
const doorSpot = {
    get walkIn() { return H1 && (H1.st === "mine" || (H1.st === "friend" && H1.w.inside)) ? IN : null; }, r: 3.2, get short() { return H1 && H1.st === "sold" ? "KNOCK" : "THE WRECK"; }, door: true,
    pos() { H1 = door(); return H1 ? F.at : null; },
    label() { return !H1 ? null : H1.st === "mine" ? "🏚️ GO INTO YOUR WRECK" : H1.st === "offer" ? "🏚️ LOOK IN THE WINDOW" : H1.st === "friend" ? (H1.w.inside ? `👯 JOIN ${String(H1.w.who).toUpperCase()} INSIDE` : `🏚️ ${String(H1.w.who).toUpperCase()}'S WRECK`) : `✊ KNOCK · ${(H1.w.b === "getzel" ? GETZEL : BUYERS[H1.w.b]).name.toUpperCase()}`; },
    act() {
        const h = H1; if (!h) return;
        if (h.st === "mine") go(h.r);
        else if (h.st === "friend") { if (h.w.inside) go(h.r, { friend: h.w }); else herSay(`${h.w.who} bought THAT? …I want one.`, 3); }
        else if (h.st === "offer") herSay(pick(["I can see the kitchen. I can see THROUGH the kitchen.", "There's something in there and it's looking out.", "It's dark, it's wet, and something is ticking. I love it."]), 3.2);
        else { const B = h.w.b === "getzel" ? null : BUYERS[h.w.b]; tone(180, 0.07, "square", 0.08); tone(180, 0.07, "square", 0.08, 0, 0.18); setTimeout(() => { if (onFoot()) ctx.foot.say(ctx.foot.obj, B ? (h.w.ok === 0 ? "(from inside) \"Is it her? Tell her we're NOT HOME. Tell her it's raining. IN HERE.\"" : `(from inside) "${B.door}"`) : "Fishel sold it already. He still hasn't looked at it.", 4.4, { own: true }); }, 500); }
    },
};
/** In. o: { friend } hers to look at · { fix } she's back about the ceiling */
export function go(r, o = {}) {
    const I = ctx.interiors.wreckroom; if (!I || !ctx.foot.handoff) return false; D().room.enter(r.id, o); F.visit = r;
    const n = ctx.world.road.nearest(r.ap.x, r.ap.z, ctx.car.s, {});
    if (!ctx.foot.handoff("wreckroom", { id: "wreckroom", s: n.s, d: n.d, side: Math.sign(n.d) || 1 })) { F.visit = null; return false; }
    return true;
}
function out() {
    const r = F.visit; F.visit = null; F.key = ""; const f = ctx.foot && ctx.foot.pos; if (!r || !f) return;
    f.set(r.ap.x + r.nx * 1.9, 0.05, r.ap.z + r.nz * 1.9);          // (down the walk: right at the door the wall pushed the lens into her neck)
    if (ctx.foot.obj) { ctx.foot.obj.position.copy(f); ctx.foot.obj.rotation.set(0, axes(r), 0); } if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
}

// ── the tick ──
const keyNow = () => { const T = town(); return T && live() ? `${T}${Math.round(PL.ORIGIN.x)}|` + houses().map(h => `${h.r.id}${h.st}${h.st === "sold" ? h.w.b : h.st === "friend" ? h.w.p + h.w.who : Math.round(done01(h.w) * 7) + (h.w.open ? "o" : "")}`).join("|") : ""; };
export function pins() {
    if (!ctx.pins || !ctx.pins.add) return; const T = town(); if (!T) return;
    const put = (id, wid, icon, name, sub, ok) => { const r = ok && recOf(wid); if (!r) { try { ctx.pins.remove(id); } catch (e) { /* */ } return; } const q = at(r, 0, 0.6), l = ctx.town.plan.local(q.x, q.z, {}); ctx.pins.add({ id, town: T, local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon, name, sub, essential: true, hidden: () => id.endsWith(":wreck") && !S.knows }); };
    const o = S.offer; put(`${T}:wreck`, o && o.id, "🏚️", "A house. Mostly", o ? `${o.address}. The people are on the lawn` : "", !!(o && o.town === T));
    const M = Object.values(S.mine).filter(w => w.town === T); for (let i = 0; i < 3; i++) put(`${T}:mywreck${i || ""}`, M[i] && M[i].id, "🔨", "Your wreck", M[i] ? M[i].address : "", !!M[i]);
}
hook("hud", dt => {
    try {
        if ((F.t -= dt) > 0) return; F.t = 0.5; if (ctx.state === "interior") return;
        const key = keyNow() + S.knows; if (key !== F.key) { F.key = key; build(); pins(); }
        if (onFoot() && live()) { stand(); const o = S.offer, r = o && !S.knows && recOf(o.id), me = herPos(); if (r && Math.hypot(r.ap.x - me.x, r.ap.z - me.z) < 14) ctx.wrecks.hear(false); } else dropPeople();
    } catch (e) { if (F.fail !== String(e)) { F.fail = String(e); console.error("[wrecks] street", e); } }
});
const clear = () => { dropPeople(); drop(); F.key = ""; }; on("town:leave", clear); on("title", clear);
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(spot); ctx.foot.addSpot(doorSpot); } if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    const reg = ctx.interiors && ctx.interiors.wreckroom; if (reg && !reg.wrapped) { const e0 = reg.enter.bind(reg); reg.wrapped = true; reg.enter = (o = {}) => { const x0 = o.exit; return e0(Object.assign({}, o, { exit: () => { if (typeof x0 === "function") x0(); try { out(); } catch (e) { console.error("[wrecks] out", e); } } })); }; }
});
ctx.wrecks.debug.street = { F, at, houses, build, cast, stand, talk, spot, doorSpot, door, go, pins, refuge, done01, who, cameBack };
void setState; void COST; void HER;
