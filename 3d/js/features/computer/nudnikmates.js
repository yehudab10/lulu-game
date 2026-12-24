// features/computer/nudnikmates.js — 👯 THE NUDNIK AMONG OTHER PLAYERS (roadmap 118; DARK.md › Everybody lives in one world). What they see: the thing in her hand (houseitems' own field, strangers too), and once,
// what it did to the street: coins jump out of a meter, a machine shakes, a face goes up on a billboard. The coins are hers, on their screens they are only drawn. Nothing is used up for anybody: a lock is in HER save.
//   FOR TWO (a group): she plays, a friend beside her keeps WATCH. ✋ "Keep watch": the vacuum is a little slower while they stand there; now and then somebody comes round the corner, and a whistle in time makes
//   it stop a moment. What she carries out is split between the two of them, never more than she'd have had alone. Either may walk off at any time: the other goes on.
//   wire: x.nk = ["<seq>", "play" | "out" | "", target, town, x·10, z·10, the watcher's uid, their share]  ·  x.nw = [the player's uid, her seq, whistles]  ·  strangers: one mp event "nudnik". No relay change.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input, addTouchButton } from "../../input.js";
import { tone } from "../interiors/fx.js";

const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } }, pick = a => a[Math.floor(Math.random() * a.length)];
export const MW = {
    ask: n => `Keep watch for ${n}`, on: n => `You're watching the street for ${n}. When somebody comes, whistle.`, comes: ["Somebody's coming round the corner!", "A man with a clipboard!", "That lady is looking!"], whistle: "WHISTLE", good: ["*whistles* …nice weather.", "*whistles* Nothing here. Only a girl and a machine."], bad: ["*whistles at nobody*"], got: (n, k) => `Your half from ${n}: +${k} 💰`,
    title: "The Nudnik, for two", blurb: "One of you talks to a machine, the other watches the street. You split what comes out.", need: "You need the Nudnik for that.", helper: n => `${n} is keeping watch.`,
};
export const WT = { near: 14, r: 3, slow: 0.82, hold: 1.5, every: [5, 8], open: 1.9, cap: 400 };
export const M = { mine: null, watch: null, seen: new Set(), paid: new Set(), t: 0, clearT: 0, seq: "", log: [], show: () => {}, live: () => false };
const G = () => (ctx.party && ctx.party.active && ctx.party.setX ? ctx.party : null), foot = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : null), nameOf = uid => safe(() => ctx.party.players.find(p => p.uid === uid).name, "") || "your friend", peerX = uid => safe(() => ctx.party.peer(uid).x, null), others = () => safe(() => ctx.party.members().filter(u => u !== ctx.party.uid), []);
const local = a => safe(() => { const l = ctx.town.plan.local(a.x, a.z); return [ctx.town.id, Math.round(l.x * 10), Math.round(l.z * 10)]; }, null), world = (t, x, z) => safe(() => (ctx.town.active && ctx.town.id === t ? ctx.town.plan.world(x / 10, z / 10) : null), null);

// ── her side ──
/** She is inside: a friend may keep watch. */
export function begin(a) { const l = local(a); M.seq = Math.random().toString(36).slice(2, 8); M.mine = { a, l, who: "", n: 0 }; const P = G(); if (P && l) P.setX("nk", [M.seq, "play", a.id, l[0], l[1], l[2], "", 0]); }
/** Asked every step inside: how fast the vacuum goes, and did somebody just whistle? → { slow, whistle, name (new) } */
export function help() {
    const m = M.mine, P = G(); if (!m || !P) return null; let who = ""; for (const u of others()) { const w = (peerX(u) || {}).nw; if (Array.isArray(w) && w[0] === P.uid && w[1] === M.seq) { who = u; const n = w[2] | 0, fresh = m.who !== u, blow = !fresh && n > m.n; m.n = Math.min(n, 200); m.who = u; m.ever = u; if (fresh || blow) return { slow: WT.slow, whistle: blow, name: fresh ? nameOf(u) : "" }; break; } }
    if (!who) { m.who = ""; return null; } return { slow: WT.slow, whistle: false, name: "" };
}
/** Out again. → what is hers of `pay` (the rest is the friend's who stood there to the end). */
export function end(pay, deep, a) {
    const m = M.mine, P = G(); M.mine = null; let mine = pay; const each = m && m.who && P && pay > 1 ? Math.min(WT.cap, Math.floor(pay / 2)) : 0; mine -= each;
    if (P && m && m.l) { P.setX("nk", [M.seq, "out", a.id, m.l[0], m.l[1], m.l[2], each ? m.who : "", each]); M.clearT = 12; M.seen.add(M.seq); }
    if (deep && m && m.l) safe(() => ctx.mp && ctx.mp.event && ctx.mp.event("nudnik", { t: a.id, w: m.l[0], x: m.l[1], z: m.l[2], s: M.seq })); return mine;
}

// ── everybody else's side ──
const OKT = /^[a-z]{1,12}$/, OKS = /^[a-z0-9]{1,8}$/;
/** What a machine did at somebody's word, on this screen, once. */
function shown(t, w, x, z, s) { if (!OKT.test(t) || !OKS.test(s) || M.seen.has(s) || ![x, z].every(Number.isFinite) || !M.live()) return; const q = world(String(w).slice(0, 24), x, z), p = foot() || (ctx.state === "playing" && ctx.car ? ctx.car.pos : null); if (!q || !p || Math.hypot(q.x - p.x, q.z - p.z) > 90) return; M.seen.add(s); if (M.seen.size > 80) M.seen.delete(M.seen.values().next().value); M.log.push({ t, x: q.x, z: q.z }); if (M.log.length > 20) M.log.shift(); M.show(t, q); emit("nudnik:seen", { target: t }); }
on("mp:event", e => { if (e && e.k === "nudnik" && e.d && !e.late) shown(String(e.d.t), e.d.w, +e.d.x, +e.d.z, String(e.d.s)); });
/** A friend beside her who is playing now: { uid, name, seq, x, z } */
export function near() { const p = foot(); if (!p || !G() || !M.live() || M.mine) return null; for (const u of others()) { const k = (peerX(u) || {}).nk; if (!Array.isArray(k) || k[1] !== "play" || !OKS.test(String(k[0]))) continue; const q = world(k[3], +k[4], +k[5]); if (q && Math.hypot(q.x - p.x, q.z - p.z) < WT.near) return { uid: u, name: nameOf(u), seq: k[0], x: q.x, z: q.z }; } return null; }
export function join(a = near()) { const P = G(); if (!a || !P || M.watch) return false; M.watch = { uid: a.uid, name: a.name, seq: a.seq, x: a.x, z: a.z, n: 0, next: 4, open: 0 }; P.setX("nw", [a.uid, a.seq, 0]); H.toast("👀 " + MW.on(a.name), "pink", { key: "nudnikwatch" }); return true; }
function stop() { M.watch = null; M.can = false; const P = G(); if (P) P.setX("nw", null); }
/** The one button of whoever keeps watch. In time: the vacuum stops a moment on her screen. */
export function whistle() { const w = M.watch, P = G(); if (!w || !P) return false; const ok = w.open > 0; tone(ok ? 1400 : 900, 0.14, "sine", 0.07, ok ? 1900 : 700); safe(() => ctx.foot.say(ctx.foot.obj, pick(ok ? MW.good : MW.bad), 2, { own: true })); if (ok) { w.n++; w.open = 0; w.next = WT.every[0] + Math.random() * (WT.every[1] - WT.every[0]); P.setX("nw", [w.uid, w.seq, w.n]); } return ok; }
function watchTick(dt) {
    const w = M.watch, k = (peerX(w.uid) || {}).nk, p = foot(); if (Array.isArray(k) && k[0] === w.seq && k[1] === "out") { const n = Math.floor(+k[7]) || 0; if (k[6] === ctx.party.uid && n > 0 && n <= WT.cap && !M.paid.has(w.seq)) { M.paid.add(w.seq); wallet.add(n); H.toast(MW.got(w.name, n), "gold", { key: "nudnikhalf" }); emit("nudnik:half", { n }); } return stop(); }
    if (!G() || !Array.isArray(k) || k[0] !== w.seq || !p || Math.hypot(p.x - w.x, p.z - w.z) > WT.near + 4) return stop(); if (w.open > 0) { w.open -= dt; if (w.open <= 0) w.next = WT.every[0]; } else if ((w.next -= dt) <= 0) { w.open = WT.open; tone(520, 0.08, "triangle", 0.07); safe(() => ctx.foot.say(ctx.foot.obj, "👀 " + pick(MW.comes), 2.4, { own: true })); } M.can = w.open > 0;
}
addTouchButton({ id: "nk_whistle", emoji: "👀", label: MW.whistle, action: "item", visible: () => !!M.watch });
export function wire(live, show, has) {
    M.live = live; M.show = show; if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "nudnikwatch", r: WT.r, first: true, short: "WATCH", pos: () => { const a = M.watch ? null : near(), p = a && foot(); M.at = a; return a ? { x: p.x + (a.x - p.x) * 0.1, z: p.z + (a.z - p.z) * 0.1 } : null; }, label: () => "👀 " + MW.ask(M.at ? M.at.name : "your friend"), act() { return join(M.at); } });
    if (ctx.group && ctx.group.invitable) ctx.group.invitable({ id: "nudnik.watch", icon: "👀", title: MW.title, blurb: MW.blurb, max: 2, canStart: () => (has() ? "" : MW.need), start: ({ me, by }) => H.toast(me === by ? "👀 Walk up to a machine. Your friend watches the street." : "👀 Stay beside " + nameOf(by) + ". ✋ keeps watch.", "pink") });
}
hook("hud", dt => { dt = dt || 0.033; if (M.watch) { if ((input.pressed || {}).item) whistle(); watchTick(dt); } if (M.clearT > 0 && (M.clearT -= dt) <= 0) { const P = G(); if (P && !M.mine) P.setX("nk", null); } if ((M.t -= dt) > 0) return; M.t = 0.4; if (G()) for (const u of others()) { const k = (peerX(u) || {}).nk; if (Array.isArray(k) && k[1] === "out") shown(String(k[2]), k[3], +k[4], +k[5], String(k[0])); } });
