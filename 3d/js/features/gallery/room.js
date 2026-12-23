// features/gallery/room.js — ⬜ INSIDE NU.: white, silent, too big. Every piece is on the wall all day (nothing she came for is ever "not in this week"), the kugel has a
// wall of its own, the bench may not be sat on. Mr. Nu behind a desk nobody can see over, Gershon who nods at the fire extinguisher, two people whispering.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { defineInterior } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { kit, shell, sign } from "../wallst/kit.js";
import { ROOM, NAME, PIECE, PIECES, ARTISTS, POSTCARD, NU, GERSHON, TULLY, C, L } from "./data.js";
import { ArtSet, outer } from "./make.js";
import { S, has, take, places, loose, artOn } from "./own.js";
import { Shot, stepAside } from "./lens.js";
import { choosePiece } from "./hang.js";
import { slip } from "./slip.js";
import { ask, mood, latest, sayNews, headline } from "./market.js";
import { fromDesk, sellable } from "./sell.js";
import * as Opening from "./opening.js";
import { zlata, copyOf, swap } from "./crook.js";

export const RM = { W: 20, D: 15, H: 4.4 };
export const R = { rt: null, err: null, up: 1, force: {} };
const fmt = n => Math.round(n).toLocaleString("en-US"), pick = a => a[Math.floor(Math.random() * a.length)], N_ = { emoji: NU.emoji, color: NU.color };
kit("gallery_kit", RM.D); SHARED[ROOM] = () => "nu";

css("gallery-room", `body.nu-room #roomVignette { opacity: .22 !important; }`);
const showSlip = (n, word, more) => slip.show(n, word, more), hideSlip = () => slip.hide();

// ── where everything is ──
const PART = { x0: -3.6, x1: 3.6, z0: 0.9, z1: 1.25, h: 3.3 };
const WALLS = [
    { ids: ["rects", "soup", "dot", "sea", "grid", "tub"], a: [RM.W / 2, RM.D / 2], b: [-RM.W / 2, RM.D / 2], ry: Math.PI },
    { ids: ["fish", "carrots", "woman", "ship", "uncle", "ext"], a: [RM.W / 2, -RM.D / 2 + 3.2], b: [RM.W / 2, RM.D / 2], ry: -Math.PI / 2 },
    { ids: ["cat", "carrot1", "carrot2", "coffee", "night", "soupred", "van"], a: [-RM.W / 2, RM.D / 2], b: [-RM.W / 2, -RM.D / 2 + 1.2], ry: Math.PI / 2 },
    { ids: ["kugel"], a: [PART.x1, PART.z0], b: [PART.x0, PART.z0], ry: Math.PI }, { ids: ["bagel", "frame", "label", "sock"], a: [PART.x0, PART.z1], b: [PART.x1, PART.z1], ry: 0 },
];
const FLOOR = [["bench", 0, -2.1, Math.PI], ["ficus", -9.1, -6.6, 0.8]];
/** The rest stand where nobody looks past them: in line with the gaps between two pictures (wall, gap after picture n, metres out from it, turned a little). */
const ISLE = [["spoons", 0, 0, 3.0, 0.35], ["chair", 0, 1, 2.7, 0.2], ["shoe", 0, 2, 2.6, 0], ["paper", 0, 3, 2.7, -0.2], ["hum", 0, 4, 3.0, -0.35], ["chairs", 1, 0, 3.9, 0.3], ["cube", 1, 2, 3.4, 0.2], ["goose", 2, 2, 3.2, -0.1], ["potato", 2, 5, 3.9, -0.4]];
/** Every piece's place: [{ id, x, y, z, ry }] (the door leans by the desk's wall: it is 1.95 high). */
let LAY = null;
export function layout() {
    if (LAY) return LAY; const out = [], mids = []; for (const w of WALLS) { const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), ux = (w.b[0] - w.a[0]) / len, uz = (w.b[1] - w.a[1]) / len, need = w.ids.map(id => outer(id).w + (id === "ext" ? 0 : 0.52)), gap = (len - need.reduce((a, b) => a + b, 0)) / (w.ids.length + 1), cs = []; let u = gap; w.ids.forEach((id, i) => { const c = u + outer(id).w / 2; cs.push(c); out.push({ id, x: w.a[0] + ux * c, y: id === "ext" ? 1.15 : id === "kugel" ? 1.6 : Math.max(1.58, outer(id).h / 2 + 0.55), z: w.a[1] + uz * c, ry: w.ry }); u += need[i] + gap; }); mids.push(cs.slice(1).map((c, i) => { const q = (c + cs[i]) / 2; return [w.a[0] + ux * q, w.a[1] + uz * q, w.ry]; })); }
    out.push({ id: "door", x: RM.W / 2, y: PIECE.door.h / 2 + 0.01, z: -RM.D / 2 + 1.5, ry: -Math.PI / 2 }); for (const [id, x, z, ry] of FLOOR) out.push({ id, x, y: 0, z, ry }); for (const [id, w, n, d, turn] of ISLE) { const [x, z, ry] = mids[w][n]; out.push({ id, x: x + Math.sin(ry) * d, y: 0, z: z + Math.cos(ry) * d, ry: ry + turn }); } return (LAY = out);
}
/** What it costs right now (the bench goes up when somebody sits on it). */
export const priceOf = id => Math.round(ask(id) * (id === "bench" && R.sat ? 1.1 : 1) * (R.nudge && R.nudge[id] ? R.nudge[id] : 1) * (Opening.OP.rt && Opening.OP.by === PIECE[id].by ? 1.15 : 1));

function* steps(rt) {
    const { W, D, H: h } = RM, K = shell(rt, { W, D, H: h, floor: ["#DAD7D1", "#D2CEC7"], wall: "#FFFFFF", side: "#FDFCFA", front: "#F4F2EE", strips: false, shine: false, tileM: 5, skirt: false }); R.rt = rt; document.body.classList.add("nu-room"); R.sat = 0; R.nudge = {}; const P = PART;
    // (white light, and more of it: a gallery is the one room in the game that is really white)
    const T = rt.set; T.hemi.color.set("#FFFFFF"); T.hemi.groundColor.set("#CFCAC4"); T.hemi.intensity = 2.35; T.sun.color.set("#FFFDF8"); T.sun.intensity = 1.5; T.key.color.set("#FFFFFF"); T.fill.color.set("#FFFFFF"); T.fill.intensity = 0.62; const nc = new THREE.Object3D(); nc.name = "ClockOfTheSet"; T.add(nc);      // (…and no clock on the wall: features/alive hangs one in every room)
    yield "shell"; K.group("wall"); K.box("#FFFFFF", P.x0, P.x1, 0, P.h, P.z0, P.z1); K.col("part", P.x0, P.x1, P.z0, P.z1);
    // the track lights: black rails with little cans; a shadow gap where a skirting would be
    K.group("tracks"); for (const z of [-3.6, 0.2 - 2.2, 4.4]) K.box("#2B2A30", -W / 2 + 1, W / 2 - 1, h - 0.16, h - 0.12, z - 0.03, z + 0.03); for (const z of [-3.6, 4.4]) for (let x = -8; x <= 8; x += 2) { K.cyl("#2B2A30", x, z + 0.1, 0.055, 0.075, h - 0.42, h - 0.18, 10); K.cyl("#FFF6DC", x, z + 0.1, 0.05, 0.05, h - 0.425, h - 0.419, 10); } K.box("#C9C5BD", -W / 2, W / 2, 0, 0.05, D / 2 - 0.012, D / 2); for (const s of [-1, 1]) K.box("#C9C5BD", s > 0 ? W / 2 - 0.012 : -W / 2, s > 0 ? W / 2 : -W / 2 + 0.012, 0, 0.05, -D / 2, D / 2);
    // the desk: a slab with a man behind it, one book, one bell that is not for ringing, the postcards round the side
    K.group("desk"); const dx = 6.4, dz = -5.4; K.box("#FBFAF7", dx - 1.5, dx + 1.5, 0, 1.28, dz - 0.28, dz + 0.28); K.box("#ECE9E3", dx - 1.55, dx + 1.55, 1.28, 1.33, dz - 0.34, dz + 0.34); K.col("desk", dx - 1.55, dx + 1.55, dz - 0.34, dz + 0.34); K.box("#22222A", dx - 0.95, dx - 0.6, 1.33, 1.36, dz - 0.12, dz + 0.14); K.cyl("#C79A3A", dx + 0.35, dz - 0.05, 0.055, 0.075, 1.33, 1.38, 14); K.cyl("#22222A", dx + 1.1, dz - 0.05, 0.05, 0.05, 1.33, 1.5, 12); K.cyl("#7C9A55", dx + 1.1, dz - 0.05, 0.012, 0.012, 1.5, 1.86, 6);
    K.group("rack"); K.box("#2B2A30", dx - 2.12, dx - 2.08, 0, 1.5, dz - 0.02, dz + 0.02); K.box("#2B2A30", dx - 2.3, dx - 1.9, 0, 0.03, dz - 0.2, dz + 0.2); K.col("rack", dx - 2.35, dx - 1.85, dz - 0.22, dz + 0.22); K.bake(); yield "shell2";
    const A = R.art = yield* ArtSet.make(layout().filter(i => i.id !== "kugel").map(i => Object.assign({ lamp: true, mood: mood(PIECE[i.id].by), label: i.id !== "ext" && i.id !== "ficus" && i.id !== "label", sold: has(i.id), gone: has(i.id) }, i))); rt.set.add(A.group); kugel(rt); A.items = A.items.concat(R.kug.items); rt.data.items = A.items; R.sold0 = new Set(PIECES.filter(p => has(p.id)).map(p => p.id));
    const cards = PIECES.filter(p => PIECE["pc_" + p.id]).slice(0, 12), C = R.cards = yield* ArtSet.make(cards.map((p, i) => ({ id: "pc_" + p.id, x: dx - 2.1 + ((i % 3) - 1) * 0.27, y: 1.42 - Math.floor(i / 3) * 0.25, z: dz - 0.035, ry: Math.PI })), { light: false }); rt.set.add(C.group);
    sign(rt, 2.4, 0.95, 0, 2.9, P.z0 - 0.012, Math.PI, (g, w, hh) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, hh); g.fillStyle = "#1E1B22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `300 ${hh * 0.72}px Georgia, serif`; g.fillText("nu.", w / 2, hh * 0.5); }, true, 256); yield "art";
    rt.cols.push(...layout().filter(i => PIECE[i.id].kind === "floor" && !has(i.id)).map(({ id, x, z, ry }) => { const p = PIECE[id], c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = (p.w * c + (p.d || p.w) * s) / 2, hz = (p.w * s + (p.d || p.w) * c) / 2; return { id: "art" + id, x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, on: true }; }));
    // the people
    const nu = rt.person("nu", "npcMan", { x: dx, z: dz + 0.75, ry: Math.PI }, { name: NU.name, colors: { Top: "#1B1B21", Bottom: "#1B1B21", Hair: "#D8D4CC" }, scale: 1.04, faceLulu: true }); rt.data.nuAt = { x: dx, z: dz + 0.75, ry: Math.PI }; void nu; const ex = A.items.find(i => i.id === "ext"); rt.person("gershon", "npcMan", { x: ex.x - 1.35, z: ex.z + 0.55, ry: Math.PI / 2 + 0.38 }, { name: GERSHON.name, colors: { Top: "#8D6E63", Bottom: "#4E4A46", Hair: "#5B4636" }, faceLulu: false }); R.look = [["gA", "npcWoman", { Top: "#37474F", Bottom: "#263238" }, [[-3.4, 6.1], [0.8, 6.1], [4.4, 6.1]], 0], ["gB", "npcWoman", { Top: "#7A1F2B", Bottom: "#22222A" }, [[-8.3, 3.4], [-8.3, 0.2], [-8.3, -3.2]], -Math.PI / 2]].map(([id, k, colors, path, ry], n) => ({ rec: rt.person(id, k, { x: path[0][0], z: path[0][1], ry }, { colors, faceLulu: false, name: "somebody" }), path, ry, i: 0, t: 6 + n * 5 })); yield "people";
    // ✋
    const near = i => { const p = PIECE[i.id], nx = Math.sin(i.ry), nz = Math.cos(i.ry), d = p.kind === "wall" ? 1.05 : (p.d || p.w) / 2 + 0.75; return { x: i.x + nx * d, z: i.z + nz * d }; };
    for (const i of A.items) { if (i.id === "bench") continue; const q = near(i), p = PIECE[i.id]; rt.hot({ id: "p:" + i.id, x: q.x, z: q.z, r: p.kind === "wall" ? 1.0 : 1.15, label: () => (has(i.id) && R.sold0.has(i.id) ? "🔴 Somebody bought this one. Me." : i.id === "ext" ? "Look at the fire extinguisher" : i.id === "ficus" ? "Look at the plant" : `Look at ${p.title}`), action: r => view(r, i) }); }
    const b = A.items.find(i => i.id === "bench"); rt.hot({ id: "p:bench", x: b.x, z: b.z - 0.85, r: 1.2, label: () => (has("bench") ? "🔴 My bench" : "Sit down on the bench"), action: r => bench(r, b) }); rt.hot({ id: "nu", who: "nu", x: dx, z: dz - 0.95, r: 1.25, label: "💬 Mr. Nu", action: desk }); rt.hot({ id: "cards", x: dx - 2.1, z: dz - 0.8, r: 0.85, label: `💌 Postcards · ${POSTCARD.price} 💰`, action: postcards }); zlata(rt); Opening.setup(rt, layout()); if (!S.kugel && !has("kugel") && Opening.OP.n == null && S.visits >= 1 && (R.force.tully || Math.random() < 0.6)) rt.wait(9).then(() => tully(rt)).catch(e => console.error("[gallery] tully", e)); rt.hot({ id: "gershon", who: "gershon", track: true, r: 1.1, label: "💬 The man in the scarf", action: r => r.say(GERSHON.name, pick(has("ext") ? L.gershonSold : L.gershon), { emoji: GERSHON.emoji, color: GERSHON.color, person: r.byId.gershon }) });
    rt.every(9, 16, r => { const g = r.byId.gershon; if (g && g.p.idleClip) g.p.idleClip("nod"); }); rt.every(22, 36, r => { if (!ctx.dialogOpen && !r.busy && r.t > 14) r.bubble(pick(["*shh*", "It's about grief.", "Is this the art or the wall?", "I don't get it. I LOVE it.", "She's looking at the plant.", "My nephew does this. With his lunch."]), pick(R.look).rec.p.obj, 2.4); }, { first: 18 });
    rt.wait(1.1).then(() => { if (rt.disposed) return; S.visits = (S.visits | 0) + 1; saveSoon(); const n = rt.byId.nu; if (n) rt.bubble(S.own.some(o => !PIECE[o.id].post) && Math.random() < 0.5 ? pick(L.again) : S.visits === 1 ? "Nu." : pick(L.hello), n.p.obj, 2.4); if (S.visits < 3) rt.wait(4).then(() => { if (!rt.disposed && !ctx.dialogOpen) rt.bubble(pick(L.lulu), rt.lulu.obj, 2.8); }); });
}
const build = rt => { try { for (const _ of steps(rt)) void _; } catch (e) { R.err = String(e && e.stack || e).slice(0, 600); throw e; } }; build.steps = steps;

/** The kugel is a mesh of its own: it is the one that changes. */
function kugel(rt) { if (R.kug) R.kug.dispose(); const it = layout().find(i => i.id === "kugel"), mine = has("kugel"); R.kug = new ArtSet([Object.assign({ lamp: true, label: true, sold: mine, gone: mine, eaten: !!S.kugel, mood: mood("nosh") }, it)], { pic: 0.82 }); rt.set.add(R.kug.group); }
/** A man from Yonkers. */
async function tully(rt) {
    const ok = () => !rt.disposed && !has("kugel") && !S.kugel, idle = async () => { while (!rt.disposed && (rt.busy || ctx.dialogOpen)) await rt.wait(0.5); }; await idle(); if (!ok()) return; const it = layout().find(i => i.id === "kugel"), D = rt.spots.door, rec = rt.person("tully", "npcMan", { x: D.x, z: D.z + 0.3, ry: 0 }, { name: TULLY.name, collide: false, faceLulu: false, colors: { Top: "#C98A3A", Bottom: "#4E4A46", Hair: "#5B4636" } }), o = rec.p.obj, say = (l, s = 2.4) => rt.bubble(l, o, s, { hold: true });
    const go = async (x, z) => { while (!rt.disposed) { const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz), st = 1.5 / 30; if (d <= st * 1.5) break; o.position.x += dx / d * st; o.position.z += dz / d * st; o.rotation.y = Math.atan2(dx, dz); rec.pose.walk = 1.5; await rt.wait(0.001); } rec.pose.walk = 0; };
    await go(-1.7, -3.6); await go(-1.5, -0.9); await go(it.x - 0.35, it.z - 0.55); if (rt.disposed) return; o.rotation.y = 0; await idle(); say(L.tully[0]); await rt.wait(2.5); await idle(); if (!ok()) return; rec.p.act("give"); await rt.wait(0.5); S.kugel = 1; saveSoon(); kugel(rt); const i = R.art.items.findIndex(q => q.id === "kugel"); if (i >= 0) R.art.items[i] = R.kug.items[0]; for (let k = 0; k < 4; k++) tone(240 - k * 14, 0.07, "square", 0.06, 120, k * 0.3); rec.p.act("eat"); await rt.wait(1.5); rec.p.act("eat"); await rt.wait(1.5); say(L.tully[2]); await rt.wait(2.2); const nu = rt.byId.nu; if (nu && !rt.disposed) { nu.p.obj.position.set(it.x + 1.9, 0, it.z - 1.1); nu.p.obj.rotation.y = Math.atan2(o.position.x - nu.p.obj.position.x, o.position.z - nu.p.obj.position.z); rt.data.nuBack = 12; rt.bubble(L.tullyNu[0], nu.p.obj, 2.4, { hold: true }); await rt.wait(2.8); if (rt.disposed) return; rt.bubble(L.tullyNu[1], nu.p.obj, 3, { hold: true }); } emit("gallery:tully", {}); await rt.wait(3); await go(-1.5, -2.6); await go(D.x, D.z); if (rt.disposed) return; o.removeFromParent(); const k = rt.people.indexOf(rec); if (k >= 0) rt.people.splice(k, 1); delete rt.byId.tully;
}

// ── looking at one ──
async function view(rt, it) {
    const p = PIECE[it.id], a = ARTISTS[p.by], wall = p.kind === "wall", mine = has(it.id); if (mine && R.sold0.has(it.id)) return rt.say(NU.name, pick(L.already), Object.assign({ person: rt.byId.nu }, N_));
    const o = rt.lulu.obj, keep = { x: o.position.x, z: o.position.z, ry: o.rotation.y }; const side = stepAside(rt, it, wall ? outer(it.id).w + 0.5 : p.w); if (!side && wall) o.visible = false; const shot = new Shot(rt, () => ({ x: it.x, y: it.y, z: it.z, ry: it.ry, id: it.id }), { low: 0.46, side: wall ? 0.75 : 0.35 });
    try {
        if (mine) { await rt.say(NU.name, pick(L.already), N_); return; }
        if (it.id === "ext") { await rt.say("Lulu", "Red. Heavy. It really holds the room.", { emoji: "💁‍♀️" }); await rt.say(NU.name, L.ext[0], N_); } if (it.id === "ficus") await rt.say(NU.name, L.ficus[0], N_);
        const odd = it.id === "ext" || it.id === "ficus", i = await rt.choose(odd ? p.title : `${p.title} · ${a.name}`, odd ? "You keep looking at it. It keeps being looked at." : it.id === "kugel" && S.kugel ? L.kugelNow : p.text, (copyOf(it.id) && !S.swapped[it.id] ? [L.ask, L.nod, C.swap, L.walk] : [L.ask, L.nod, L.walk]), { emoji: "🎨", color: "#22222A" }); if (i === 2 && copyOf(it.id) && !S.swapped[it.id]) return await swap(rt, it.id); if (i === 0 && S.swapped[it.id] != null) return await rt.say("Lulu", C.own, { emoji: "💁‍♀️" });
        if (i === 1) { S.nods = (S.nods | 0) + 1; saveSoon(); if (rt.lulu.idleClip) rt.lulu.idleClip("nod"); await rt.say("", pick(L.nods), { emoji: "🧣" }); return; } if (i !== 0) return; if (odd) { await rt.say(NU.name, L[it.id][1], N_); } await price(rt, it);
    } finally { hideSlip(); shot.end(); if (!rt.disposed) { o.visible = true; o.position.x = keep.x; o.position.z = keep.z; o.rotation.y = keep.ry; } }
}
/** He was at the desk. Now he is here. The number is on a card. */
async function price(rt, it) {
    const id = it.id, p = PIECE[id], nu = rt.byId.nu, o = nu.p.obj, nx = Math.sin(it.ry), nz = Math.cos(it.ry), out = p.kind === "wall" ? 1.5 : 1.7, sd = p.w / 2 + 1.7, V = new THREE.Vector3(it.x + nx * out - nz * sd, 0, it.z + nz * out + nx * sd); rt.collide(V, 0.35); o.position.set(V.x, 0, V.z); o.rotation.y = Math.atan2(it.x - V.x, it.z - V.z); rt.data.nuBack = 5; tone(740, 0.5, "sine", 0.03);
    await rt.say(NU.name, pick(L.price), N_); let up = 1; for (; ;) {
        const n = Math.round(priceOf(id)); showSlip(n, up > 1 ? "now" : "for you", up > 1); const i = await rt.choose(NU.name, L.slip, [L.take(fmt(n)), L.isPhone, L.notToday], N_);
        if (i === 1) { hideSlip(); if (up > 1) { await rt.say(NU.name, L.phone[1], N_); continue; } R.nudge[id] = 1.05; up++; await rt.say(NU.name, L.phone[0] + " " + pick(L.haggleUp), N_); continue; } if (i !== 0) { hideSlip(); return; }
        hideSlip(); if (wallet.coins < n) { await rt.say(NU.name, pick(L.poor), N_); return; } if (!wallet.spend(n)) return; buy(rt, it, n); await rt.say(NU.name, pick(L.sold), N_); if (id === "ext") await rt.say(NU.name, L.extSold, N_); await rt.say(NU.name, places().length ? L.boxed : L.noHome, N_); return;
    }
}
function buy(rt, it, n) {
    const o = take(it.id, n, it.id === "kugel" && S.kugel ? { e: 1 } : {}); H.toast(`−${fmt(n)} 💰`, "red"); for (const [i, f] of [523, 659, 784].entries()) tone(f, 0.16, "triangle", 0.09, 0, i * 0.09); const g = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.03, 12, 8)), rt.own(new THREE.MeshStandardMaterial({ color: "#D8232F", roughness: 0.4 }))), p = PIECE[it.id], f = outer(it.id).w / 2, u = p.kind === "wall" ? f + 0.36 : p.w / 2 + 0.36; g.scale.z = 0.4; g.position.set(it.x + Math.cos(it.ry) * u + Math.sin(it.ry) * 0.012, p.kind === "wall" ? it.y - 0.24 : 0.72, it.z - Math.sin(it.ry) * u + Math.cos(it.ry) * 0.012); g.rotation.y = it.ry; rt.set.add(g); rt.burst(new THREE.Vector3(it.x + Math.sin(it.ry) * 0.5, 1.6, it.z + Math.cos(it.ry) * 0.5), ["#D8232F", "#FFFFFF", "#F2D34A"], 18, 2); return o;
}
// ── the bench ──
async function bench(rt, b) {
    if (has("bench")) return rt.say(NU.name, pick(L.already), N_); const i = await rt.choose("Bench (Please Don't) · Shprintza Void", PIECE.bench.text, [L.benchSit, L.ask, L.walk], { emoji: "🎨", color: "#22222A" }); if (i === 1) { try { await price(rt, b); } finally { hideSlip(); } return; } if (i !== 0) return;
    const o = rt.lulu.obj; o.position.set(b.x, 0, b.z - 0.02); o.rotation.y = Math.PI; rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true }; S.sat = (S.sat | 0) + 1; saveSoon(); tone(120, 0.25, "sine", 0.12, 80); await rt.wait(0.9); if (rt.disposed) return; await rt.say(NU.name, L.benchNo, Object.assign({ person: rt.byId.nu }, N_)); if (!R.sat) { R.sat = 1; await rt.say(NU.name, S.sat > 2 ? L.benchReal : L.benchSat[0], N_); } else await rt.say(NU.name, L.benchSat[1], N_); emit("gallery:sat", {}); if (rt.disposed) return; rt.luluPose = null; o.position.z = b.z - 0.75;
}
// ── the desk ──
async function desk(rt) {
    const o = Object.assign({ person: rt.byId.nu }, N_), D = L.deskRows, n = latest(null, 20), rows = [sellable().length ? [D.sell, () => fromDesk(rt)] : null, [D.cards(POSTCARD.price), () => postcards(rt)], [D.blech, () => rt.say(NU.name, n ? `"${headline(n)}" ${sayNews(n).split(": ").slice(1).join(": ")}` : L.deskNone, o)], S.own.length ? [D.crate, () => rt.say(NU.name, S.own.some(q => q.van) ? (places().length ? L.crateGone : L.noHome) : loose().length ? L.crateHome : "On your walls. You hung it. I'm told crooked.", o)] : [D.about, async () => { await rt.say(NU.name, pick(L.about), o); await rt.say(NU.name, L.pronounce[0], o); return rt.say(NU.name, L.pronounce[1], o); }], [D.out, () => rt.say(NU.name, pick(L.looking), o)]].filter(Boolean);
    const i = await rt.choose(NU.name, L.desk, rows.map(r => r[0]), o); if (i >= 0 && rows[i] && !rt.disposed) return rows[i][1]();
}
async function postcards(rt) {
    const list = PIECES.filter(p => PIECE["pc_" + p.id]).map((p, i) => ({ u: -1 - i, id: "pc_" + p.id })), u = await choosePiece(rt, list, `Postcards · ${POSTCARD.price} coins each`), c = list.find(q => q.u === u); if (!c || rt.disposed) return; if (!wallet.spend(POSTCARD.price)) return rt.say(NU.name, "You are short. For a postcard. I've never seen that. Someone should paint it.", N_); take(c.id, POSTCARD.price); H.toast(`−${POSTCARD.price} 💰`, "red"); tone(988, 0.08, "square", 0.07); tone(1319, 0.16, "square", 0.07, 0, 0.07); return rt.say(NU.name, "One postcard. I'll have it wrapped. By two men.", N_);
}

function tick(rt, dt) {
    if (R.rt !== rt) return; const me = rt.lulu.obj.position; try { if (R.art) R.art.tick(dt, me); Opening.tick(rt, dt, !!rt.camFn); } catch (e) { if (!R.err) R.err = String(e); } const nu = rt.byId.nu, A = rt.data.nuAt; if (nu && A && !ctx.dialogOpen && !rt.busy) { const o = nu.p.obj, dx = A.x - o.position.x, dz = A.z - o.position.z, d = Math.hypot(dx, dz); if (d > 0.1) { if ((rt.data.nuBack -= dt) < 0 && Math.hypot(me.x - o.position.x, me.z - o.position.z) > 3.2) { o.position.set(A.x, 0, A.z); o.rotation.y = A.ry; } } }
    for (const v of R.look || []) { const o = v.rec.p.obj, [x, z] = v.path[v.i], dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d > 0.08) { const near = Math.hypot(me.x - o.position.x - dx / d * 0.7, me.z - o.position.z - dz / d * 0.7) < 0.6; v.rec.pose.walk = near ? 0 : 0.8; if (!near) { o.position.x += dx / d * 0.8 * dt; o.position.z += dz / d * 0.8 * dt; } v.rec.p.face(x, z, dt, 6); } else { v.rec.pose.walk = 0; v.rec.p.face(o.position.x + Math.sin(v.ry), o.position.z + Math.cos(v.ry), dt, 4); if ((v.t -= dt) < 0) { v.t = 11 + Math.random() * 9; v.i = (v.i + 1) % v.path.length; } } }
}
export const DEF = defineInterior({
    id: ROOM, name: NAME, short: "NU.", emoji: "🎨", title: "NU.", tagline: "please don't", model: "gallery_kit", models: ["npcMan", "npcWoman"], light: "indoor", ceil: RM.H, cam: { dist: 7, height: 4.6 }, sky: "#E9E6E0", walkSpeed: 3.2, build, tick,
    dispose() { hideSlip(); document.body.classList.remove("nu-room"); Opening.drop(); if (R.art) R.art.dispose(); if (R.kug) R.kug.dispose(); R.kug = null; if (R.cards) R.cards.dispose(); R.art = R.cards = R.rt = R.look = null; }, needs: () => artOn(),
});
