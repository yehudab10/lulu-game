// features/works/power.js — 🪑 WHO RUNS CONEY ISLAND (roadmap 88; the owner: "figure out how to make power more aligned in Coney
// Island … with money or with status's or violence"). Every kind of power has a face on the boardwalk, and each one lends her a little
// of what the Big Idea already counts (lift(): on top of who she is everywhere, for what she starts HERE):
//   STANDING  the Boardwalk Association, seven old-timers on folding chairs, one vote each, all of them no. Each wants something small
//             and real. Four of seven = they're behind her (fame + 1). A vote is good for ten days, then they've forgotten.
//   MONEY     Mr. Fink's good book: whoever has put enough into his lots is in it (rung + 1)
//   FEAR      the Don's cousins, who "look after" things: paid a tenth of every box they stand behind her (fear + 1), or told to take a
//             walk by somebody who can; told no, a box is a little lighter now and then
//   LOVE      the golden chair by the clock: whoever built what the most people said yes to (the relay's own count, so everybody
//             sees the same name), with her ride's colours hanging down Stillwell. Nobody can buy it
//   PAPER     Inspector Pinchas (papers.js), and NERVE: not asking anybody
// The painted board by the chairs says where she stands with each. No coins are paid out anywhere in here.
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { store, saveSoon, saveNow } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { addPiece, solid, herLocal, tier, night, shut, here } from "../coney/index.js";
import { toWorld } from "../coney/layout.js";
import { SEATS } from "../coney/shore.js";
import { Parts, person, mats, glow } from "../coney/kit.js";
import { FOOD, lose } from "../coney/stand.js";
import * as K from "../coneypark/kit.js";
import { palette } from "./ride.js";
import { board, words } from "./parts.js";
import { TUNE } from "./tune.js";
import { OLD, COUSIN, BOARD, POWER, FINK } from "./lines.js";

const DAY = 864e5, now = () => Date.now() + PW.off;
/** off: tests move her calendar. */
export const PW = { off: 0, L: null, near: null };
let X = null; export const init = x => { X = x; };
const D = () => { const d = store("works", { v: 1, lots: {} }), p = d.pow = d.pow && typeof d.pow === "object" ? d.pow : {}; if (!p.votes || typeof p.votes !== "object") p.votes = {}; if (!p.asked || typeof p.asked !== "object") p.asked = {}; if (!["", "pays", "no", "off"].includes(p.cousins)) p.cousins = ""; for (const k of ["spent", "at", "rides"]) if (!(p[k] >= 0)) p[k] = 0; return p; };

// ── where she stands ──
export const voted = id => { const t = D().votes[id]; return t > 0 && now() - t < TUNE.vote.days * DAY; };
export const votes = () => OLD.filter(o => voted(o.id)).length;
export const seated = () => votes() * 2 > OLD.length;
export const inBook = () => D().spent >= TUNE.book;
/** "" (never talked) · pays · no · off (told to take a walk: ten days) */
export const cousins = () => { const p = D(); if (p.cousins === "off" && now() - p.at > TUNE.cousins.days * DAY) { p.cousins = "no"; saveSoon(); } return p.cousins; };
export const lift = () => ({ fame: seated() ? 1 : 0, rung: inBook() ? 1 : 0, fear: ["pays", "off"].includes(cousins()) ? 1 : 0 });
export function spent(n, rent) { const p = D(), was = inBook(); p.spent += Math.max(0, n) * (rent ? 3 : 1); if (!was && inBook()) setTimeout(() => { try { ctx.phone.inbox.post({ from: FINK.name, emoji: "🎢", color: "#6A1B9A", msg: POWER.book, thread: FINK.name }); } catch (e) { /* no phone */ } }, 4000); saveSoon(); }
export function rode() { D().rides++; saveSoon(); }
/** The ways Mr. Fink knows to get a ride up (the Big Idea's own), and who'd be with her on each. */
export const ways = () => ["own", "crowd", "favour", "backers", "family", "order", "nerve"].map(id => ({ id, with: id === "crowd" && seated() ? POWER.with.old : id === "family" && lift().fear ? POWER.with.cousins : (id === "own" || id === "backers") && inBook() ? POWER.with.fink : "" }));
/** She empties a box: the cousins' tenth, or somebody's light fingers. n: what was in it (hers already) → what stays. */
export function afterBox(n, wallet) {
    const st = cousins(), T = TUNE.cousins; let less = 0, light = false; if (st === "pays") less = Math.ceil(n * T.cut); else if (st === "no" && n >= 10 && Math.random() < T.light) { less = Math.floor(n * (T.share[0] + Math.random() * (T.share[1] - T.share[0]))); light = true; }
    if (less > 0 && wallet.spend(less)) { if (light) setTimeout(() => { if (ctx.foot && ctx.foot.person) K.say(ctx.foot.person.obj, pick(POWER.light), 4.5); }, 2600); emit("works:cousins", { less, light }); return n - less; } return n;
}
/** Whose the golden chair is: what the most people said yes to and the fewest no; the older one when it's even. → { name, by, mine, r, yes } | null */
export function chair() {
    let best = null, bs = 0; if (!X) return null;
    for (const [lot, o] of X.at()) { if (!o.openAt || !o.r || !o.r.move) continue; const row = X.rowOn(lot), s = row ? (row.yes | 0) - (row.no | 0) : 0; if (row ? s >= 1 && (s > bs || (s === bs && best && row.t < best.t)) : o.mine && seated() && !best) { bs = s; best = { name: o.name, by: o.by || "", mine: !!o.mine, r: o.r, yes: row ? row.yes | 0 : 0, t: row ? row.t : 0 }; } }
    return best;
}

// ── the place: seven chairs and a board on the city edge of the boards, the golden chair by the clock, a cousin by a lamp post ──
const CH = OLD.map((o, i) => ({ x: -79.2 + i * 1.5, z: 80.4 + Math.abs(i - 3) * 0.12 })), BD = { x: -66.8, z: 79.2 }, GOLD = { x: -4.6, z: 90.2 }, COZ = { x: -42.2, z: 79.1 };
const _a = new THREE.Object3D(), bubble = (x, z, t, s = 4.5) => { const w = toWorld(x, z); _a.position.set(w.x, 0.15, w.z); _a.updateMatrixWorld(true); ctx.foot.say(_a, t, s); };
const plank = (k, w, h, x, y, z, ry, draw) => { const m = board(w, h, k, draw); m.position.set(x, y, z); m.rotation.y = ry; return m; };
function* build(root) {          // (a yield every few ms of work: coney/index.js › pieces)
    if (!X || !X.live()) return {}; const L = PW.L = { root, M: mats(), own: [], key: "", t: 0 }, P = new Parts();
    const folding = (x, z, c, gold) => { for (const s of [-0.22, 0.22]) { P.box(0.035, 0.9, 0.035, x + s, 0.42, z, c, { rx: 0.32 }); P.box(0.035, 0.55, 0.035, x + s, 0.27, z - 0.02, c, { rx: -0.55 }); P.box(0.035, 0.5, 0.035, x + s, 0.72, z - 0.24, c, { rx: -0.14 }); } P.box(0.48, 0.045, 0.42, x, 0.5, z, gold ? "#F2C230" : "#8D5A33"); for (const y of [0.72, 0.88]) P.box(0.48, 0.1, 0.03, x, y, z - 0.24 - (y - 0.72) * 0.14, gold ? "#F2C230" : "#8D5A33"); };
    const Q = new Parts(); OLD.forEach((o, i) => { const c = CH[i]; folding(c.x, c.z, "#90A4AE"); person(Q, c.x, c.z + 0.04, 0, { sit: true, top: o.top, bottom: o.bottom || "#263238", hat: o.hat || null, skirt: !!o.skirt, seed: i * 5 + 2 }); solid(c.x, c.z, 0.42, "person"); });
    P.box(0.1, 2.5, 0.1, BD.x - 1.25, 1.25, BD.z, "#5D4037"); P.box(0.1, 2.5, 0.1, BD.x + 1.25, 1.25, BD.z, "#5D4037"); P.box(2.7, 1.9, 0.07, BD.x, 1.6, BD.z - 0.04, "#5D4037"); solid(BD.x, BD.z, 0.9, "board");
    yield;
    // the golden chair, on its box
    P.cyl(0.75, 0.85, 0.3, GOLD.x, 0.15, GOLD.z, "#7B1F24", 14); P.cyl(0.8, 0.8, 0.04, GOLD.x, 0.31, GOLD.z, "#F2C230", 14); const G = new Parts();
    L.gold = new THREE.Group(); for (const s of [-0.24, 0.24]) { G.box(0.05, 0.95, 0.05, s, 0.44, 0, "#F2C230", { rx: 0.32, look: "shiny" }); G.box(0.05, 0.6, 0.05, s, 0.28, -0.02, "#F2C230", { rx: -0.55, look: "shiny" }); G.box(0.05, 0.75, 0.05, s, 0.84, -0.25, "#F2C230", { rx: -0.14, look: "shiny" }); G.sphere(0.06, s, 1.24, -0.3, "#FFE082", { look: "shiny", seg: 7 }); } G.box(0.52, 0.07, 0.46, 0, 0.52, 0, "#B71C1C"); G.box(0.46, 0.4, 0.05, 0, 0.92, -0.26, "#B71C1C", { rx: -0.14 }); G.build(L.gold, L.M); L.gold.position.set(GOLD.x, 0.32, GOLD.z); root.add(L.gold); solid(GOLD.x, GOLD.z, 0.85, "chair");
    yield; L.far = new THREE.Group(); Q.build(L.far, L.M); root.add(L.far); L.real = null;
    P.build(root, L.M); const gw = toWorld(GOLD.x, GOLD.z + 0.05); K.hookSeats(); L.unseat = K.seats(3448, 1, () => ({ x: gw.x, y: 0.34, z: gw.z, h: 0 }));          // (whoever sits in it is seen in it, by everybody)
    if (!shut()) { const c = L.cous = spawnPerson(COUSIN.key, { colors: COUSIN.colors, scale: 1.12 }); c.obj.position.set(COZ.x, 0, COZ.z); c.obj.rotation.y = 0.2; root.add(c.obj); solid(COZ.x, COZ.z, 0.45, "person"); }
    yield; draw(true); return { tick, shut: on => { if (L.cous) L.cous.obj.visible = !on; }, dispose: () => off(L) };
}
const off = L => { for (const m of L.own) wipe(m); if (L.flags) wipe(L.flags); if (L.unseat) L.unseat(); PW.L = null; };
const wipe = m => { m.removeFromParent(); m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); };
/** Close by they're people: seven of them sat down when she first comes near, and put away when she's off again. */
function faces(p, dt, t) {
    const L = PW.L, d = Math.hypot(Math.max(0, Math.abs(p.x - CH[3].x) - 5), p.z - CH[3].z), on = d < (L.real && L.real.on ? 24 : 19);
    if (on && !L.real) { const keys = ["npcMan", "npcWoman", "town_mw_bubby"]; L.real = { on: false, list: [] }; const R = L.real; ensureModels(keys).then(() => { if (!PW.L || PW.L.real !== R) return; OLD.forEach((o, i) => { const c = CH[i], k = o.skirt ? (i % 4 ? "npcWoman" : "town_mw_bubby") : "npcMan", q = spawnPerson(models[k] ? k : "npcWoman", { colors: o.skirt ? { Top: o.top, Skirt: "#37474F", Hair: "#CFD8DC" } : { Shirt: o.top, Pants: "#37474F", Hair: "#B0BEC5" }, scale: 0.96 }); q.obj.position.set(c.x, 0.06, c.z + 0.06); L.root.add(q.obj); R.list.push(q); }); R.ready = true; }).catch(() => { /* the far ones will do */ }); }
    const R = L.real; if (!R || !R.ready) return; if (R.on !== on) { R.on = on; L.far.visible = !on; for (const q of R.list) q.obj.visible = on; } if (!on) return;
    R.list.forEach((q, i) => { const near = Math.hypot(p.x - CH[i].x, p.z - CH[i].z) < 3.4; if (near && q.lookAt) q.lookAt(p.x, p.z, 0.4); q.update(dt, { sit: true, talk: L.who === i || Math.sin(t * 0.35 + i * 2.1) > 0.82, sleep: OLD[i].id === "pupik" }); });
}
/** The board and the banners: painted again when something on them changed. */
function draw(first) {
    const L = PW.L, c = chair(), st = cousins(), key = [votes(), inBook(), st, c && [c.name, c.by, c.mine, c.yes].join()].join("|"); if (!L || (!first && L.key === key)) return; L.key = key; { const i = SEATS.findIndex(s => s.id === 3448), w = toWorld(GOLD.x, GOLD.z + 0.05); if (i >= 0) SEATS.splice(i, 1); if (c && c.mine) SEATS.push({ x: w.x, z: w.z, rot: 0, kind: "bench", id: 3448, seat: 0.05, y: 0.34, label: "Sit in the golden chair" }); } for (const m of L.own) wipe(m); L.own = []; if (L.flags) { wipe(L.flags); L.flags = null; }
    const row = (g, y, a, b, col, w) => { words(g, a, w * 0.3, y, 25, "#5D4037", w * 0.52); words(g, b, w * 0.78, y, 24, col, w * 0.4); };
    L.own.push(plank(640, 2.55, 1.75, BD.x, 1.62, BD.z + 0.005, 0, (g, w, h) => { g.fillStyle = "#FFF6E3"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1565C0"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); words(g, BOARD.title, w / 2, 52, 46, "#1565C0", w * 0.9); words(g, BOARD.small, w / 2, 90, 21, "#8D6E63", w * 0.86); const L4 = [[BOARD.old, `${votes()} OF ${OLD.length} FOR HER`, seated()], [BOARD.fink, inBook() ? BOARD.fink1 : BOARD.fink0, inBook()], [BOARD.cousins, BOARD.st[st || "none"], st === "pays" || st === "off"], [BOARD.paper, BOARD.paper1, null], [BOARD.love, c ? (c.mine ? "YOU" : (c.by || c.name).toUpperCase()) : BOARD.love0, !!(c && c.mine)]]; L4.forEach(([a, b, ok], i) => { row(g, 146 + i * 56, a, b, ok == null ? "#5D4037" : ok ? "#2E7D32" : "#C62828", w); g.fillStyle = "rgba(93,64,55,.25)"; g.fillRect(30, 172 + i * 56, w - 60, 2); }); }));
    const sign = plank(512, 2.3, 0.62, GOLD.x, 2.35, GOLD.z - 0.45, 0, (g, w, h) => { g.fillStyle = "#7B1F24"; g.fillRect(0, 0, w, h); g.strokeStyle = "#F2C230"; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10); words(g, c ? (c.mine ? BOARD.chairYou : (c.by || "").toUpperCase() || BOARD.chairHer) : BOARD.chair0, w / 2, h * 0.36, h * 0.36, "#FFE082", w * 0.88); words(g, c ? BOARD.chairFor(c.name) : BOARD.chair1, w / 2, h * 0.72, h * 0.19, "#FFF6E3", w * 0.9); }); L.own.push(sign); const back = plank(512, 2.3, 0.62, GOLD.x, 2.35, GOLD.z - 0.47, Math.PI, (g, w, h) => { g.fillStyle = "#7B1F24"; g.fillRect(0, 0, w, h); g.strokeStyle = "#F2C230"; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10); words(g, BOARD.back, w / 2, h / 2, h * 0.4, "#FFE082", w * 0.88); }); L.own.push(back); for (const m of L.own) L.root.add(m);
    if (!c) return; const pal = palette(c.r), low = tier() === "low", cv = document.createElement("canvas"); cv.width = 128; cv.height = 320; { const g = cv.getContext("2d"); g.fillStyle = pal[0]; g.fillRect(0, 0, 128, 320); g.fillStyle = pal[1]; g.fillRect(12, 12, 104, 296); g.fillStyle = pal[2]; g.fillRect(12, 262, 104, 46); g.save(); g.translate(64, 137); g.rotate(-Math.PI / 2); words(g, c.name, 0, 0, 60, "#2B1B2E", 234); g.restore(); words(g, c.mine ? BOARD.you : c.by, 64, 285, 30, "#FFFFFF", 98, "#2B1B2E", 5); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const at = []; for (let z = 28; z <= 76; z += low ? 24 : 12) for (const s of [-1, 1]) at.push([s * 6.2, z]); const m = L.flags = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 2.3), readBoth(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.12 })), at.length), o = new THREE.Object3D(); at.forEach(([x, z], i) => { o.position.set(x - Math.sign(x) * 0.62, 3.65, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = "Coney_flags"; m.frustumCulled = false; L.root.add(m);
}
function tick(dt, t, p) {
    const L = PW.L; if (!L) return; glow(L.M); if ((L.t -= dt) < 0) { L.t = 2; draw(); } if (L.flags) L.flags.material.emissiveIntensity = 0.12 + K.isNight() * 0.4;
    if (!p) return; faces(p, dt, t); const c = L.cous; if (c && c.obj.visible) { const d = Math.hypot(p.x - COZ.x, p.z - COZ.z); if (d < 60) { if (d < 7 && c.lookAt) { c.lookAt(p.x, p.z, 0.4); } c.update(dt, { talk: L.talking === "cous", point: Math.sin(t * 0.4) > 0.93 }); } }
    if ((L.chat = (L.chat ?? 5) - dt) < 0) { L.chat = 13 + Math.random() * 9; const i = Math.floor(Math.random() * OLD.length); if (Math.hypot(p.x - CH[3].x, p.z - CH[3].z) < 13 && !ctx.dialogOpen && !shut()) bubble(CH[i].x, CH[i].z, pick(voted(OLD[i].id) ? POWER.chatYes : POWER.chatNo), 3.6); }
}
if (addPiece) addPiece("power", function* (root) { let q = null; try { return q = yield* build(root); } finally { if (!q && PW.L) off(PW.L); } });          // (she got off before it stood)

// ── ✋ ──
function find() {
    PW.near = null; const p = PW.L && !shut() && herLocal(); if (!p || PW.L.talking) return null; let bd = 1.9, n = null;
    CH.forEach((c, i) => { const d = Math.hypot(p.x - c.x, p.z - c.z - 0.9); if (d < bd) { bd = d; n = { k: "old", i, x: c.x, z: c.z + 0.9 }; } });
    for (const [k, at, r] of [["board", BD, 2], ["cous", COZ, 2.4], ["gold", GOLD, 2.2]]) { const d = Math.hypot(p.x - at.x, p.z - at.z - 0.8); if (d < Math.min(r, bd + 0.3)) { bd = d; n = { k, x: at.x, z: at.z + 0.8 }; } }
    if (n && n.k === "gold") { const c = chair(); if (c && c.mine) return null; } PW.near = n; return n ? toWorld(n.x, n.z) : null;
}
const label = () => { const n = PW.near; return !n ? "" : n.k === "old" ? (voted(OLD[n.i].id) ? `${OLD[n.i].name.toUpperCase()} IS WITH YOU` : `ASK ${OLD[n.i].name.toUpperCase()} FOR A VOTE`) : n.k === "board" ? "WHO RUNS CONEY ISLAND?" : n.k === "cous" ? `TALK TO ${COUSIN.name.toUpperCase()}` : "THE GOLDEN CHAIR"; };
const coneySave = () => { try { return ctx.coney.debug.save || {}; } catch (e) { return {}; } };
/** Has she done what he asks? (Real things: the hot dog stand, the shells, a ride, the night.) */
export const DONE = {
    earplugs: () => false, asleep: () => !!night(), drink: () => ["hot", "cold"].includes(FOOD.kind), pawn: () => false,
    ride: o => D().rides > (D().asked[o.id + ":r"] ?? 1e9), shells: () => (coneySave().shells | 0) >= 6, crowd: () => votes() >= 3,
};
export function win(o, was = seated()) { const p = D(); p.votes[o.id] = now(); saveNow(); K.sfxWin(false); emit("works:vote", { id: o.id, n: votes() }); if (!was && seated()) { K.sfxWin(true); setTimeout(() => { if (PW.L && !ctx.dialogOpen) bubble(CH[3].x, CH[3].z, POWER.seated, 6); }, 4800); } draw(); return true; }
/** A vote she paid for is hers from that moment (not after his line: the app may be shut on it). */
async function bought(o, line, A) { const was = seated(); D().votes[o.id] = now(); saveNow(); await dlgSay(o.name, line, A); win(o, was); }
async function ask(i) {
    const o = OLD[i], p = D(), c = CH[i], said = t => bubble(c.x, c.z, t, 5), A = { emoji: "🪑", person: PW.L && PW.L.real && PW.L.real.on ? PW.L.real.list[i] : undefined }; if (voted(o.id)) return said(pick(o.with)); const first = !p.asked[o.id]; p.asked[o.id] = 1; if (o.want === "ride" && p.asked[o.id + ":r"] == null) p.asked[o.id + ":r"] = p.rides; saveSoon();
    if (DONE[o.want](o)) { if (o.want === "drink") { lose(); FOOD.robbed = 0; } await dlgSay(o.name, o.yes, A); return void win(o); }
    const L = []; if (o.want === "earplugs") L.push([`${o.act} · ${o.cost} coins`, "buy"]); if (o.want === "pawn") L.push(["The left hand", "left"], ["The right hand", "right"]); L.push([`${POWER.slip} · ${TUNE.vote.slip} coins`, "slip"], [first ? "I'll see what I can do" : "Not now", ""]);
    const k = await choose(o.name, first ? o.no : o.again, L.map(q => q[0]), A), a = k < 0 ? "" : L[k][1]; if (!a) return;
    if (a === "buy") { if (!K.pay(o.cost)) return said(POWER.short); return bought(o, o.yes, A); }
    if (a === "left" || a === "right") { const hit = Math.random() < 0.5; if (now() - (p.pawn || 0) < 3e5) return said(o.wait); p.pawn = now(); saveSoon(); if (hit) { await dlgSay(o.name, o.yes, A); return void win(o); } return said(pick(o.miss)); }
    if (a === "slip") { if (!K.pay(TUNE.vote.slip)) return said(POWER.short); if (Math.random() < TUNE.vote.p) return bought(o, POWER.slipYes, A); const other = OLD.filter(q => q !== o && voted(q.id))[0]; if (other) { delete p.votes[other.id]; saveSoon(); draw(); } return said(other ? POWER.slipLost(other.name) : pick(POWER.slipNo)); }
}
/** How likely he is to take that walk, by who's behind her. */
export const nerve = () => { let w = {}; try { const B = ctx.bigidea; if (B && B.on) w = B.debug.E.world("coney"); } catch (e) { /* */ } return Math.min(0.92, 0.15 + (w.rung || 0) * 0.06 + (w.fear || 0) * 0.12 + (seated() ? 0.3 : 0)); };
async function cousin() {
    const p = D(), st = cousins(), A = { emoji: "🕶️", person: PW.L.cous }, say = (t, s = 5) => K.say(PW.L && PW.L.cous && PW.L.cous.obj, t, s), L = []; if (st === "off") return say(pick(COUSIN.off));
    if (st !== "pays") L.push([COUSIN.act.pay, "pays"]); else L.push([COUSIN.act.stop, "no"]); if (st === "") L.push([COUSIN.act.no, "no"]); if (now() - (p.dare || 0) > DAY / 2) L.push([COUSIN.act.walk, "walk"]); L.push(["Not now", ""]);
    const k = await choose(COUSIN.name, pick(st === "pays" ? COUSIN.paid : st === "no" ? COUSIN.refused : COUSIN.hello), L.map(q => q[0]), A), a = k < 0 ? "" : L[k][1]; if (!a) return;
    if (a === "walk") { p.dare = now(); const ok = Math.random() < nerve(); if (ok) { p.cousins = "off"; p.at = now(); K.sfxWin(true); if (seated()) CH.forEach((c, i) => setTimeout(() => { if (PW.L && i % 2 === 0) bubble(c.x, c.z, pick(POWER.unfold), 3); }, 300 + i * 260)); } saveNow(); draw(); emit("works:dare", { ok }); return say(ok ? pick(seated() ? COUSIN.wentOld : COUSIN.went) : pick(COUSIN.laughs), 6); }
    p.cousins = a; saveNow(); draw(); say(pick(a === "pays" ? COUSIN.deal : COUSIN.shrug));
}
async function act() {
    const n = PW.near, L = PW.L; if (!n || !L || L.talking) return; L.talking = n.k; try { if (n.k === "old") { L.who = n.i; await ask(n.i); } else if (n.k === "cous") await cousin(); else if (n.k === "gold") { const c = chair(); bubble(GOLD.x, GOLD.z, c ? POWER.goldHers(c.by || c.name, c.yes) : POWER.goldNone, 5); } else await dlgSay(BOARD.reader, POWER.read({ n: votes(), of: OLD.length, seated: seated(), book: inBook(), cousins: cousins() }), { emoji: "🪧" }); } finally { if (PW.L) { PW.L.talking = null; PW.L.who = -1; } }
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "worksPower", r: 3, pos: find, label, act }); });
Object.assign(PW, { votes, voted, seated, inBook, cousins, lift, spent, rode, ways, afterBox, chair, nerve, D, act, ask, cousin, find, CH, BD, GOLD, COZ, draw, tick, here });
