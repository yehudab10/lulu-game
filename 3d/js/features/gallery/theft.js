// features/gallery/theft.js — 🖼️➡️🕳️ SOMEBODY TOOK IT: now and then a real piece is gone from her wall. What's left is a clean square and a nail. She can call the precinct, call
// Nebech Mutual (Mr. Fingerhut comes and really looks), press Leopold Plotz III, or have Zlata paint it again; and whatever she does it turns up in the end (nothing she
// bought is ever lost for good, unless the insurance paid and it's theirs). The other way round: insured, "stolen", and leaning by the door.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { PIECE, PLOTZ, ADJ, C } from "./data.js";
import { S, at, byU, lose, real, worthOf, holy, places } from "./own.js";
import { draw, HG, MORE, DRAWN } from "./hang.js";
import { outer } from "./make.js";
import { toNu } from "./sell.js";
import { wanted, pay, CK, now } from "./crook.js";
import * as R from "./rules.js";

const T = R.CROOK.theft, I = R.CROOK.ins, fmt = n => Math.round(n).toLocaleString("en-US"), pick = a => a[Math.floor(Math.random() * a.length)], roll = k => (CK.force[k] != null ? CK.force[k] : Math.random()), LU = { emoji: "💁‍♀️" };
const text = msg => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "📦 Motty", need: true, emoji: "🎨", msg, dur: 4.6 }); } catch (e) { /* they'll just turn up */ } };
export const missing = () => S.own.filter(o => o.gone);
/** Take a real piece off `key`'s wall (a burglar; another feature's story: ctx.art.steal). → the piece | null */
export function steal(key = null, by = null) { const L = S.own.filter(o => o.k && !o.gone && real(o) && !PIECE[o.id].post && (!key || o.k === key) && (key || worthOf(o) >= T.least)); if (!L.length) return null; const o = L[Math.floor(Math.random() * L.length)]; o.gone = { at: S.steps | 0, by: by || (Math.random() < 0.45 ? "plotz" : "van"), back: (S.steps | 0) + T.back[0] + Math.floor(Math.random() * (T.back[1] - T.back[0])) }; S.lastTheft = S.steps | 0; saveSoon(); emit("gallery:stolen", { uid: o.u, id: o.id, key: o.k }); if (HG.place) draw(); return o; }
/** It's found: the movers have it, at the next place of hers she walks into. */
export function found(o, msg = C.back) { delete o.gone; o.k = null; o.van = 1; o.f = PIECE[o.id].kind === "wall" ? 1 : 0; saveSoon(); if (msg) text(msg); emit("gallery:back", { uid: o.u, id: o.id }); if (HG.place) draw(); }
on("gallery:step", () => { for (const o of missing()) if (S.steps >= o.gone.back) found(o, o.gone.police ? C.backPolice : C.back); if (S.steps - (S.lastTheft == null ? -99 : S.lastTheft) < T.gap || HG.place) return; if (roll("theft") < T.p) steal(); });

// ── the clean square ──
/** An insured piece of hers that used to hang here, isn't here now, and nothing took its spot. */
const nailed = (o, key) => !!o.was && o.was[0] === key && o.k !== key && !o.gone && real(o) && o.ins > S.steps && !at(key).some(q => Math.hypot(q.x - o.was[1], (q.y || 0) - o.was[2], q.z - o.was[3]) < 0.7);
/** What Nebech Mutual still remembers of the ones that weren't stolen. */
const claims = () => R.cooled(S.claims, now() - (S.claimAt || 0), I.tau);
/** Before she says it out loud: what she thinks of the idea herself. → go on? */
async function dare(rt, line) { const i = await rt.choose("Lulu", claims() > 0.45 ? `${line} ${C.known}` : line, [C.sayStolen, C.never], LU); return i === 0 && !rt.disposed; }
async function atNail(rt, o, was) { if (holy()) return rt.say("Lulu", C.shabbos, LU); const t = PIECE[o.id].title, q = o.k && places().find(p => p.key === o.k); if (await dare(rt, o.k ? C.nailAway(t, (q && q.name) || "another place of mine") : C.nailHere(t))) return adjuster(rt, o, true, was); }
const Q = { ms: [], said: null };
DRAWN.push((rt, P) => {
    for (const m of Q.ms) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } Q.ms.length = 0; if (!P || P.guest) return; const L = S.own.filter(o => o.gone && o.k === P.key), nails = S.own.filter(o => nailed(o, P.key)); for (const g of L.concat(nails)) {
        const nail = !g.gone, o = nail ? Object.assign({}, g, { x: g.was[1], y: g.was[2], z: g.was[3], ry: g.was[4] }) : g, p = PIECE[o.id], wall = p.kind === "wall", s = wall ? outer(o.id) : { w: p.w, h: p.d || p.w }, nx = Math.sin(o.ry), nz = Math.cos(o.ry), add = (g, m, d, y) => { const q = new THREE.Mesh(g, m); q.position.set(o.x + nx * d, y, o.z + nz * d); q.rotation.set(wall ? 0 : -Math.PI / 2, wall ? o.ry : 0, wall ? 0 : o.ry); q.renderOrder = 1; rt.set.add(q); Q.ms.push(q); return q; }; add(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ color: "#FFFDF5", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), wall ? 0.004 : 0, wall ? o.y : 0.008); if (wall) { const n = add(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), new THREE.MeshStandardMaterial({ color: "#8E979C", roughness: 0.35, metalness: 0.4 }), 0.025, o.y + s.h * 0.36); n.rotation.set(Math.PI / 2, 0, 0); n.rotation.order = "YXZ"; n.rotation.y = o.ry; } rt.hot({ id: (nail ? "art:nail" : "art:gone") + o.u, x: o.x + nx * 0.8, z: o.z + nz * 0.8, r: 1.1, label: nail ? C.nail : C.square, enabled: () => !HG.carry, action: r => (nail ? atNail(r, g, o) : square(r, o)) });
    } if (L.length && Q.said !== rt) { Q.said = rt; rt.wait(1.6).then(() => { if (!rt.disposed) rt.bubble(pick(C.gone), rt.lulu.obj, 3.4, { hold: true }); }); }
});
async function square(rt, o) { if (holy()) return rt.say("Lulu", `${C.what} ${C.shabbos}`, LU); const n = R.claimPays(o.paid, worthOf(o)), ins = o.ins > S.steps, rows = [[C.police, async () => { if (o.gone.police) return rt.say("Lulu", C.policeAgain, LU); o.gone.police = 1; o.gone.back = Math.min(o.gone.back, (S.steps | 0) + 4); saveSoon(); return rt.say("Lulu", C.policeSay, LU); }], ins ? [C.claim, async () => { const i = await rt.choose("Lulu", C.sure(fmt(n)), [C.claim, C.never], LU); if (i === 0) return adjuster(rt, o, false); }] : null, [C.leave, null]].filter(Boolean), i = await rt.choose(C.square, C.what, rows.map(r => r[0]), LU); if (rows[i] && rows[i][1] && !rt.disposed) return rows[i][1](); }

// ── Nebech Mutual ──
/** He comes, he measures, he asks. fraud: the piece is hers and somewhere. */
export async function adjuster(rt, o, fraud, was = null) {
    const D = rt.spots.door || rt.spots.lulu, me = rt.lulu.obj.position, rec = rt.person("artAdj", "npcMan", { x: D.x, z: D.z, ry: 0 }, { name: ADJ.name, collide: false, colors: { Top: "#26A69A", Bottom: "#263238", Hair: "#5D4037" } }), a = rec.p.obj, w = { emoji: ADJ.emoji, color: ADJ.color, person: rec }, go = async (x, z) => { for (let k = 0; k < 400 && !rt.disposed; k++) { const dx = x - a.position.x, dz = z - a.position.z, d = Math.hypot(dx, dz); if (d < 0.09) break; const s = Math.min(d, 1.7 / 30); a.position.x += dx / d * s; a.position.z += dz / d * s; a.rotation.y = Math.atan2(dx, dz); rec.pose.walk = 1.7; await rt.wait(0.001); } rec.pose.walk = 0; }; rec.faceLulu = false; tone(660, 0.18, "sine", 0.08, 0); tone(520, 0.24, "sine", 0.08, 0, 0.2); const c = HG.crate && HG.crate.at, spot = was ? { x: was.x + Math.sin(was.ry) * 0.9, z: was.z + Math.cos(was.ry) * 0.9 } : fraud ? (c ? { x: c.x + Math.sin(c.ry) * 0.8, z: c.z + Math.cos(c.ry) * 0.8 } : { x: me.x + 0.8, z: me.z }) : { x: o.x + Math.sin(o.ry) * 0.9, z: o.z + Math.cos(o.ry) * 0.9 }; await go(spot.x, spot.z); if (rt.disposed) return; rec.faceLulu = true; await rt.say(ADJ.name, C.adj[0], w); await rt.say(ADJ.name, C.adj[1], w); const i = await rt.choose(ADJ.name, C.adj[2], C.adjWhere, w); await rt.say(ADJ.name, C.adjAns[Math.max(0, i)], w); if (rt.disposed) return;
    const away = !!o.k && (!HG.place || o.k !== HG.place.key), caught = fraud && roll("fraud") < R.fraudP(away, claims()); if (fraud) { S.claims = claims() + 1; S.claimAt = now(); } if (caught) { delete o.ins; saveSoon(); delete o.was; pay(R.fraudFine(o.paid)); wanted(2); await rt.say(ADJ.name, away ? C.fraudAway : C.fraudOut, w); } else { const n = R.claimPays(o.paid, worthOf(o)); wallet.add(n); H.toast(`+${fmt(n)} 💰`, "gold"); tone(988, 0.08, "square", 0.07); tone(1319, 0.16, "square", 0.07, 0, 0.07); if (fraud) { delete o.ins; delete o.was; o.hot = 1; o.paid = 0; } else lose(o); saveSoon(); emit("gallery:claim", { id: o.id, n, fraud }); await rt.say(ADJ.name, C.paid(fmt(n)), w); } if (HG.place) draw(); await go(D.x, D.z); a.removeFromParent(); const k = rt.people.indexOf(rec); if (k >= 0) rt.people.splice(k, 1); delete rt.byId.artAdj;
}
export const premium = o => Math.max(20, R.round(o.paid * I.share));
MORE.push((rt, o) => (PIECE[o.id].post ? null : [{ label: C.call, act: () => call(rt, o) }]));
async function call(rt, o) {
    if (holy()) return rt.say("Lulu", C.shabbos, LU);
    const ins = o.ins > S.steps, n = premium(o), rows = [[C.callNu, () => toNu(rt, o)]]; if (real(o) && o.paid >= 500) rows.push(ins ? [C.callStolen, async () => { if (await dare(rt, C.hereAsk)) return adjuster(rt, o, true); }] : [C.callIns(fmt(n)), () => { if (!wallet.spend(n)) return rt.say("Lulu", "I can't afford to be careful.", LU); H.toast(`−${fmt(n)} 💰`, "red"); o.ins = (S.steps | 0) + I.steps; saveSoon(); return rt.say(ADJ.name, C.insured, { emoji: ADJ.emoji, color: ADJ.color }); }]); rows.push([C.never, null]); const i = await rt.choose("Lulu", C.callWho, rows.map(r => r[0]), LU); if (rows[i] && rows[i][1] && !rt.disposed) return rows[i][1]();
}
/** Mr. Plotz, and a wall of his that looks familiar. → true when it was about that. */
export async function press(rt, person) {
    const o = missing().find(q => q.gone.by === "plotz"); if (!o) return false; const w = { emoji: PLOTZ.emoji, color: PLOTZ.color, person }, n = Math.max(50, R.round(o.paid * T.ransom)), i = await rt.choose(PLOTZ.name, C.plotzSay(PIECE[o.id].title), [C.plotzPay(fmt(n)), C.plotzPress, C.never], w); if (i === 0) { if (!wallet.spend(n)) { await rt.say(PLOTZ.name, "That's not enough. For your OWN painting. I'm embarrassed for us both.", w); return true; } H.toast(`−${fmt(n)} 💰`, "red"); found(o, null); await rt.say(PLOTZ.name, C.plotzFold, w); } else if (i === 1) { if (o.gone.pressed || roll("press") < 0.5) await rt.say(PLOTZ.name, C.plotzNerve, w); else { found(o, null); await rt.say(PLOTZ.name, C.plotzFold, w); } if (o.gone) { o.gone.pressed = 1; saveSoon(); } } return true;
}
void at; void byU;
