// features/kugel/street.js — 🚲 WHAT KINGS HIGHWAY SEES: people read the board, go in, and the door closes. Their bicycles stay. Mrs. Zilberquit sits across from the door with a
// notebook that has a page for OUT. And later, when somebody finally comes out of there, she hasn't got a pen.
// Cost: one merged mesh + one painted sheet at one front, her, and at most two people at the door, only within 60 m; nothing anywhere else.
import * as THREE from "three";
import { ctx, on, hook, setState, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { addGoneSign } from "../storefronts/assign.js";
import { FILL_SIGN } from "../storefronts/data.js";
import { tone, noise } from "../interiors/fx.js";
import { roomClock } from "../interiors/engine.js";
import { Bag, Sheet, words, TAU } from "../bunker/kit.js";
import { ROOM, CELLAR, TAG, TOWN, STREET, SIGN, SIGN2, ZIL, Z, T, PEDS, HER, CREW, crewById } from "./data.js";
import { S, R, F, live, open, night, rest, today, inTown, onFoot, pick, fill, herSay, did, seen, saveSoon } from "./state.js";
import { CUR } from "./room.js";

export const V = { id: null, f: null, g: null, sheet: null, key: "", cols: [], zil: null, peds: [], next: 4, out: 0, busy: false, hail: 0, humT: 0, fail: "", town: null, dist: 1e9 };
const SF = () => ctx.storefronts, P2 = Math.PI / 2;
// (the town's sign sheet is full: the front keeps its old CLOSED cell there, and his board hangs over it from here)
/** One of her own terrible businesses is in there already (features/evil keeps the front's id): we take the next one. */
const hers = id => { try { const E = ctx.evil && ctx.evil.debug && ctx.evil.debug.S; return !!E && [...Object.values(E.runs || {}), ...Object.values(E.after || {})].some(r => r && r.front === id); } catch (e) { return false; } };
addGoneSign((f, memo) => { if (!live() || f.town !== TOWN || f.list !== STREET || memo.kugel || hers(`${f.town}:${f.i}`)) return null; memo.kugel = true; return { tag: TAG, lines: FILL_SIGN.midwood.gone }; });

/** Front-local → the world: x along the shops, z out to the street. */
export const at = (x, z) => { const f = V.f, a = Math.atan2(f.nx, f.nz); return { x: f.door.x + Math.cos(a) * x + Math.sin(a) * z, z: f.door.z - Math.sin(a) * x + Math.cos(a) * z }; };
const face = () => Math.atan2(V.f.nx, V.f.nz), herPos = () => (onFoot() ? ctx.foot.pos : null);

/** In by the door: a table by day, the dark after closing. */
export function enter(f) {
    f = f && f.door ? f : V.f; const I = ctx.interiors[ROOM]; if (!I || !f || !live()) return false;
    if (rest()) { herSay(T.shutHoly); return true; } if (!open() && !night()) { herSay("He opens at eleven. I can smell eleven from here."); return true; }
    CUR.dark = !open(); const n = ctx.world.road.nearest(f.door.x, f.door.z, ctx.car.s, {}), ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; emit("stat", { id: "footInteriors", n: 1 });
    return I.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); }, door: ROOM, from: "foot" });
}

/** Straight down to a friend's sink (friends.js: she said yes). */
export function join() { const I = ctx.interiors[CELLAR], f = V.f; if (!I || !live()) return false; const p = f ? f.door : ctx.foot.pos, n = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {}), ref = { id: "storefront:" + (f ? f.id : ""), s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; return I.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", f ? { resume: "interior", door: ref } : { resume: "interior" }); }, door: CELLAR, from: "foot" }); }

// ── what stands outside ──
function bike(b, x, z, ry, c, weeds, two) { b.sub(k => { const L = two ? 1.5 : 1.02; for (const s of [-L / 2, L / 2]) { k.torus(0.31, 0.022, "#22262A", s, 0.33, 0, {}, TAU, 22); for (let i = 0; i < 6; i++) k.box(0.008, 0.6, 0.008, "#AEB8BC", s, 0.33, 0, { rz: i * Math.PI / 6 }); } k.beam([-L / 2, 0.33, 0], [-L / 2 + 0.2, 0.8, 0], 0.03, c); k.beam([-L / 2 + 0.2, 0.75, 0], [L / 2 - 0.12, 0.78, 0], 0.035, c); k.beam([L / 2, 0.33, 0], [L / 2 - 0.16, 0.95, 0], 0.03, c); k.beam([-L / 2, 0.33, 0], [0.02, 0.3, 0], 0.03, c); k.beam([0.02, 0.3, 0], [L / 2 - 0.14, 0.74, 0], 0.035, c); k.beam([0.02, 0.3, 0], [-L / 2 + 0.2, 0.75, 0], 0.03, c); k.box(0.24, 0.05, 0.13, "#3B2418", -L / 2 + 0.17, 0.86, 0); if (two) k.box(0.24, 0.05, 0.13, "#3B2418", 0.1, 0.86, 0); k.box(0.04, 0.04, 0.46, "#22262A", L / 2 - 0.18, 0.98, 0); k.box(0.34, 0.24, 0.3, "#A9825A", L / 2 + 0.06, 0.82, 0); }, x, 0, z, { ry, rz: 0 }); for (let i = 0; i < weeds * 5; i++) { const a = i * 2.4, r = 0.12 + (i % 4) * 0.12; b.box(0.02, 0.2 + (i % 5) * 0.09, 0.03, ["#6E9A3F", "#8BA84A", "#557F33"][i % 3], x + Math.cos(a) * r * 1.6, 0.12 + (i % 5) * 0.04, z + Math.sin(a) * r * 0.5, { rz: Math.cos(a) * 0.4, rx: Math.sin(a) * 0.4 }); if (i % 4 === 0) b.ball(0.035, ["#F2E27A", "#E9A0C0"][i % 2], x + Math.cos(a) * r * 1.6, 0.28 + (i % 5) * 0.09, z + Math.sin(a) * r * 0.5, {}, 6); } }
const cartHere = () => { try { return ctx.gone && ctx.gone.at ? ctx.gone.at("mw-kugel").length > 0 : false; } catch (e) { return false; } };          // (features/gone's kugel cart stands by the left of the door: the bicycles move over)
let BX = 0;
const LEFT = {
    bike: (b, w) => bike(b, BX - 1.75, 0.62, 0.12, "#3E8E4B", w), bike2: (b, w) => bike(b, BX - 3.5, 0.72, -0.08, "#B0492F", w, true),
    cart(b, w) { const x = 2.15, z = 0.5; for (const s of [-0.2, 0.2]) { b.beam([x + s, 0.1, z], [x + s, 1.25, z - 0.28], 0.035, "#B23A2E"); b.torus(0.12, 0.04, "#22262A", x + s * 1.35, 0.13, z, { ry: P2 }, TAU, 14); } b.box(0.5, 0.03, 0.3, "#8D969A", x, 0.05, z + 0.13); for (let i = 0; i < 4; i++) b.box(0.4, 0.03, 0.03, "#B23A2E", x, 0.35 + i * 0.25, z - 0.06 - i * 0.06); b.box(0.42, 0.34, 0.28, "#B98B5A", x, 0.24, z + 0.13); void w; },
    umbrella(b) { b.sub(k => { k.cyl(0.012, 0.012, 0.92, "#3B2418", 0, 0.46, 0, {}, 6); k.cone(0.075, 0.62, "#27324A", 0, 0.38, 0, { rx: Math.PI }, 9); k.torus(0.05, 0.014, "#3B2418", 0.05, 0.93, 0, {}, Math.PI, 10); }, 1.15, 0.02, 0.1, { rx: -0.16 }); },
    trolley(b) { const x = 2.85, z = 0.42; b.box(0.4, 0.62, 0.3, "#6A5A9A", x, 0.52, z); b.box(0.42, 0.05, 0.32, "#50447A", x, 0.85, z); for (const s of [-0.18, 0.18]) { b.torus(0.1, 0.03, "#22262A", x + s * 1.2, 0.11, z, { ry: P2 }, TAU, 12); b.beam([x + s, 0.2, z - 0.17], [x + s, 1.12, z - 0.24], 0.025, "#8D969A"); } b.box(0.4, 0.03, 0.03, "#22262A", x, 1.13, z - 0.24); b.ball(0.06, "#7FA048", x + 0.08, 0.92, z, { sy: 2.4 }, 7); },
    balloon(b) { b.beam([0.98, 1.1, 0.3], [1.06, 2.15, 0.36], 0.012, "#F7F3E8"); b.ball(0.2, "#F2C94C", 1.07, 2.36, 0.37, { sy: 1.2 }, 14); b.cone(0.04, 0.06, "#F2C94C", 1.07, 2.1, 0.37, {}, 8); },
};
const MORE = [(b, w) => bike(b, BX - 1.9, 1.05, -0.1, "#4F74A8", w), b => { b.cone(0.13, 0.3, "#D6483B", 1.6, 0.62, 0.16, {}, 12); b.ball(0.12, "#E9BC97", 1.6, 0.42, 0.16, {}, 10); b.ball(0.11, "#FFFFFF", 1.6, 0.34, 0.2, { sy: 1.2 }, 10); b.cyl(0.13, 0.17, 0.3, "#5F8A9C", 1.6, 0.15, 0.16, {}, 12); }, (b, w) => bike(b, BX - 3.7, 1.18, 0.14, "#C9A03A", Math.max(1, w - 1)), b => { b.sub(k => { k.box(0.24, 0.03, 0.82, "#E4679A", 0, 0.11, 0); for (const q of [-0.28, 0.28]) for (const c of [-0.09, 0.09]) k.cyl(0.04, 0.04, 0.04, "#F2C94C", c, 0.045, q, { rz: P2 }, 10); }, 3.4, 0, 0.35, { ry: 0.5 }); }, b => { b.cyl(0.13, 0.1, 0.24, "#A8603C", 1.2, 0.12, 0.6, {}, 12); for (let i = 0; i < 9; i++) b.box(0.03, 0.4 + (i % 3) * 0.14, 0.05, "#6E9A3F", 1.2 + Math.cos(i) * 0.06, 0.42, 0.6 + Math.sin(i) * 0.06, { rz: Math.cos(i) * 0.4, rx: Math.sin(i) * 0.4 }); }];
/** Everything that changes how the front looks. */
const keyNow = () => { const p = R.pile(S); return [Math.round(V.f.door.x), S.end, p.of.join(), p.more, Math.min(6, S.days.length), night() ? "n" : "d", S.met, cartHere() ? "c" : ""].join("|"); };
function build() {
    drop(); const g = V.g = new THREE.Group(), b = new Bag(), sh = V.sheet = new Sheet(512, 512), p = R.pile(S), w = Math.min(4, S.days.length), dark = night(); BX = cartHere() ? -2.4 : 0; g.name = "Tunkels"; g.position.set(V.f.door.x, 0.03, V.f.door.z); g.rotation.y = face();
    for (const id of p.of) if (LEFT[id]) LEFT[id](b, w); for (let i = 0; i < p.more; i++) MORE[i](b, w);
    // the board on two legs, a little rail by the door, her chair
    const bx = 0.98, bz = 1.35; for (const s of [-1, 1]) b.box(0.62, 0.95, 0.03, "#3B2418", bx, 0.5, bz + s * 0.13, { rx: -s * 0.24 }); sh.add(0.54, 0.84, bx, 0.5, bz + 0.155, 0, (c, W, H) => { c.fillStyle = "#22302A"; c.fillRect(0, 0, W, H); words(c, "HOT KUGEL", W / 2, H * 0.16, H * 0.13, "#F2B84B", W * 0.9); words(c, "6", W / 2, H * 0.42, H * 0.3, "#FFF6E0"); words(c, S.end === "own" || S.end === "told" ? "GO HOME" : "STAY", W / 2, H * 0.7, H * 0.15, "#FFF6E0", W * 0.9); words(c, S.end === "own" || S.end === "told" ? "after" : "a while", W / 2, H * 0.86, H * 0.09, "#B9C9B8"); }, { px: 220, rx: -0.24 });
    b.beam([0.98, 0, 0.32], [0.98, 1.12, 0.32], 0.045, "#59605F"); b.beam([0.98, 1.1, 0.02], [0.98, 1.1, 0.34], 0.045, "#59605F");
    const cx = 3.9, cz = 2.35; b.box(0.46, 0.04, 0.44, "#4F7F9A", cx, 0.46, cz); b.box(0.46, 0.4, 0.04, "#4F7F9A", cx + 0.0, 0.82, cz + 0.22); for (const s of [-0.21, 0.21]) { b.beam([cx + s, 0, cz - 0.2], [cx + s, 1.02, cz + 0.24], 0.03, "#C3CED0"); b.beam([cx + s, 0, cz + 0.24], [cx + s, 0.46, cz - 0.2], 0.03, "#C3CED0"); } b.cyl(0.05, 0.06, 0.24, "#C65B5B", cx + 0.42, 0.12, cz, {}, 10); if (dark) { b.box(0.2, 0.02, 0.27, "#5E4B8B", cx, 0.5, cz, { ry: 0.3 }); }
    if (dark && !rest()) b.box(0.95, 0.05, 0.02, "#FFB85A", 0, 0.05, 0.03, { m: "glow" });
    g.add(b.build("TunkelsStuff", { shadow: true }));
    { const L = SIGN2[S.end] || SIGN.lines, st = (ctx.town.stores || []).filter(q => q.anchor).sort((q, r) => Math.hypot(q.x - V.f.door.x, q.z - V.f.door.z) - Math.hypot(r.x - V.f.door.x, r.z - V.f.door.z))[0], A = st && Math.hypot(st.anchor.x - V.f.door.x, st.anchor.z - V.f.door.z) < 9 ? st.anchor : null; const Wd = A ? 7.4 : 4, lx = A ? (A.x - V.f.door.x) * Math.cos(face()) - (A.z - V.f.door.z) * Math.sin(face()) : 0, lz = A ? (A.x - V.f.door.x) * Math.sin(face()) + (A.z - V.f.door.z) * Math.cos(face()) : 0; sh.add(Wd, A ? 1.1 : 0.6, lx, (A ? A.y : 3.1) - 0.03, lz + 0.1, 0, (c, W, H) => { c.fillStyle = "#2B1A17"; c.fillRect(0, 0, W, H); c.strokeStyle = "#F2B84B"; c.lineWidth = H * 0.05; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H * 0.86); words(c, L[0], W / 2, H * 0.4, H * 0.46, "#F2B84B", W * 0.92); words(c, L[1], W / 2, H * 0.76, H * 0.22, "#FFF6E0", W * 0.9); }, { px: 66 }); }
    g.add(sh.mesh(0.16)); ctx.scene.add(g); const C = (x, z, r) => { const q = at(x, z), c = ctx.town.addCollider ? ctx.town.addCollider({ x: q.x, z: q.z, r, kind: "prop" }) : null; if (c) V.cols.push(c); }; C(3.9, 2.4, 0.42); C(0.98, 1.35, 0.32); if (p.of.includes("bike") || p.more) C(BX - 1.8, 0.8, 0.5); if (p.of.includes("bike2")) C(BX - 3.5, 0.8, 0.6); if (p.of.includes("cart")) C(2.15, 0.45, 0.35);
}
function drop() { for (const c of V.cols) c.off = true; V.cols.length = 0; if (V.sheet) { V.sheet.dispose(); V.sheet = null; } if (V.g) { V.g.removeFromParent(); V.g.traverse(o => { if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose(); }); V.g = null; } }

// ── who's there ──
function zilHere() { return !rest() && !night(); }
function stand() {
    const want = zilHere() && V.dist < 55; if (!want) { if (V.zil) { V.zil.p.obj.removeFromParent(); V.zil = null; } return; } if (V.zil) return; if (!models[ZIL.key]) { ensureModels([ZIL.key, "npcMan"]).catch(() => 0); return; }
    const p = spawnPerson(ZIL.key, { colors: ZIL.look }), q = at(3.9, 2.35); p.obj.position.set(q.x, 0.03, q.z); p.obj.rotation.y = face() + Math.PI - 0.55; p.obj.name = "Zilberquit"; const b = new Bag(); b.box(0.2, 0.27, 0.025, "#5E4B8B", 0, 0, 0); b.box(0.18, 0.25, 0.02, "#FBF4DE", 0, 0, 0.012); const n = b.build("Notebook"); n.position.set(0.02, 0.86, 0.36); n.rotation.x = -0.75; p.obj.add(n); ctx.scene.add(p.obj); V.zil = { p, x: q.x, z: q.z };
}
const LOOKS = [["npcMan", { Top: "#5C7A9A", Bottom: "#33383F", Hair: "#4A3426" }], ["npcWoman", { Top: "#B06A7A", Bottom: "#3E3548", Hair: "#5A3520" }], ["npcMan", { Top: "#7A8F5A", Bottom: "#3F3A34", Hair: "#2B2320" }], ["npcWoman", { Top: "#4E9086", Bottom: "#2F3A3E", Hair: "#8A5A36" }], ["npcMan", { Top: "#A07A4A", Bottom: "#2F2F3A", Hair: "#8A8480" }]];
function ped(key, look, pts, o = {}) { if (!models[key]) { ensureModels([key]).catch(() => 0); return null; } const p = spawnPerson(key, { colors: look }), q = at(...pts[0]); p.obj.position.set(q.x, 0.03, q.z); p.obj.name = "KugelPed"; ctx.scene.add(p.obj); const r = Object.assign({ p, pts: pts.slice(1), wait: 0, v: 1.35 }, o); V.peds.push(r); return r; }
/** Somebody who smelled it: along the shops, a look at the board, and in. */
export function goer(slot = V.free = (V.free || 0) + 1, u = 0) { const h = q => R.h01("kugel" + slot + q), [k, look] = LOOKS[Math.floor(h("who") * LOOKS.length)], s = h("side") < 0.5 ? -1 : 1, r = ped(k, look, [[s * 10, 2.0], [s * 1.6 + 0.4, 1.9], [0.75, 2.0], [0.1, 0.5], [0, -0.35]], { read: 2, say: PEDS.read[Math.floor(h("say") * PEDS.read.length)], in: 1, slot }); if (r) for (; u > 0 && !r.gone; u -= 0.1) step(r, 0.1, null); return r; }
/** Everybody across the street sees the same person go in: one every SLOT s of the world's clock, at a moment, with a face and from a side the slot decides. → { slot, u: s since they came round the corner } */
export const SLOT = 24;
export function due(T = (V.clock != null ? V.clock : (roomClock() ?? Date.now())) / 1000) { const slot = Math.floor(T / SLOT); return { slot, u: T - slot * SLOT - R.h01("kugel" + slot + "t") * 8 }; }
/** Somebody who ate, paid, and left. It happens now. */
const leaver = () => { const [k, look] = LOOKS[V.next2 = ((V.next2 || 0) + 1) % LOOKS.length], s = Math.random() < 0.5 ? -1 : 1; return ped(k, look, [[0, -0.3], [0.2, 1.3], [s * 2.4, 2.0], [s * 11, 2.0]], { read: 1, say: pick(PEDS.out), fast: 1 }); };
/** One of them, in daylight, for the first time in a while. */
function freed(id) { const c = crewById(id); if (!c) return false; const look = Object.assign({}, c.look, { Top: "#7E8C6A", Shirt: "#7E8C6A" }), s = CREW.indexOf(c) % 2 ? 1 : -1, r = ped(c.key, look, [[0, -0.3], [0.1, 1.5], [s * 2.6, 1.9], [s * 13, 1.95]], { read: 1, wait0: 2.6, say: c.out, blink: 1, v: 1.5, who: c }); if (!r) return false; if (c.two) ped(c.key, Object.assign({}, look, { Hair: "#4A3A32" }), [[0.1, -0.4], [-0.6, 1.4], [s * 2.0, 2.4], [s * 12, 2.4]], { read: 1, wait0: 2.6, v: 1.5 }); V.out++; tone(180, 0.2, "triangle", 0.07, 260); const z = V.zil; if (z && !V.busy) setTimeout(() => { if (V.zil === z && onFoot()) { z.p.act("panic"); ctx.foot.say(z.p.obj, S.end === "told" ? `OUT: ${["one", "two", "three", "four", "five", "six", "seven"][Math.min(6, V.out - 1)]}!` : V.out === 1 ? Z.freed[0] : fill(Z.freed[1], { who: c.short || c.name }), 4.2); } }, 1700); return true; }
hook("prerender", dt => {
    if (!V.zil && !V.peds.length) return; dt = Math.min(0.1, dt || 0.016); const me = herPos();
    if (V.zil) { const z = V.zil, d = me ? Math.hypot(me.x - z.x, me.z - z.z) : 99; if (!z.p.acting && Math.random() < dt * 0.12) z.p.act("write"); z.p.update(dt, { sit: true, talk: V.busy && ctx.dialogOpen }); if (d < 7 && !V.hail && !V.busy && !ctx.dialogOpen && ctx.time > (V.quiet || 0)) { V.hail = 1; const t = S.end === "told" || S.end === "own" ? null : S.down ? null : Z.hail[S.met ? 1 : 0]; if (t) ctx.foot.say(z.p.obj, t, 3); } if (d > 30) V.hail = 0; }
    for (const r of V.peds) step(r, dt, me);
    if (V.peds.some(r => r.gone)) V.peds = V.peds.filter(r => { if (r.gone) r.p.obj.removeFromParent(); return !r.gone; });
});
function step(r, dt, me) {
    { const o = r.p.obj; if (r.wait > 0) { r.wait -= dt; if (r.blink) { r.p.update(dt, { facepalm: r.wait > 1.2 }); } else r.p.update(dt, {}); return; } const g = r.pts[0]; if (!g) { r.gone = 1; return; } const q = at(...g), dx = q.x - o.position.x, dz = q.z - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * r.v); if (d > 1e-3) { o.position.x += dx / d * s; o.position.z += dz / d * s; o.rotation.y = Math.atan2(dx, dz); } r.p.update(dt, { walk: r.v }); if (d - s < 0.06) { r.pts.shift(); r.i = (r.i || 0) + 1; if (r.i === r.read) { r.wait = r.wait0 || (r.fast ? 0.2 : 1.9); if (r.say && me && Math.hypot(me.x - o.position.x, me.z - o.position.z) < 16) ctx.foot.say(o, r.say, Math.max(2.4, r.say.length / 15)); if (r.in) o.rotation.y = face() + Math.PI - 0.7; } if (!r.pts.length) { r.gone = 1; if (r.in) entered(); } } }
}
function entered() { tone(150, 0.16, "triangle", 0.07, 110); noise(0.12, 0.05, 420); S.n++; saveSoon(); if (V.zil && !V.busy) V.zil.p.act("write"); did("went", { n: S.n }); if (!V.told1 && onFoot() && V.dist < 14 && !S.down && !seen("went")) setTimeout(() => { if (onFoot()) herSay("They went in. …Nobody's coming out.", 3.2); }, 2600); V.told1 = 1; }

// ── 📒 ──
const O = () => ({ emoji: ZIL.emoji, color: ZIL.color, person: V.zil && V.zil.p }), tell = t => say(ZIL.name, t, O()), ask = (q, a) => choose(ZIL.name, q, a, O());
export async function talkZil() {
    if (V.busy || !V.zil) return; V.busy = true; try { ctx.foot.clearSay(V.zil.p.obj); } catch (e) { /* */ }
    try {
        const n = S.n + S.out.length * 0; if (S.end === "told" || S.end === "own") { const L = Z.after[S.end]; return void await tell(L[seen("z_" + S.end) % L.length]); }
        if (!S.met) { S.met = 1; saveSoon(); for (const l of Z.first) await tell(l); }
        else if (S.down && S.end !== "quiet") {
            const i = await ask(Z.know, Z.knowMenu); if (i === 0) { if (R.tell(S)) { V.zil.p.act("panic"); did("told", {}); V.out = 0; V.next = 3.5; for (const l of Z.told) await tell(l); } return; } if (i === 1) { await tell(Z.secret[0]); if (!S.secret) { S.secret = 1; did("secret", {}); } } return; }
        else if (S.end === "quiet") { await tell(fill(pick(Z.after.quiet), { n })); const i = await ask(Z.know, Z.knowMenu); if (i === 0 && R.tell(S)) { V.zil.p.act("panic"); did("told", { broke: 1 }); V.out = 0; V.next = 3.5; for (const l of Z.told) await tell(l); } return; }
        else if (S.ate && !seen("z_ate")) await tell(pick(Z.ate));
        for (let k = 0; ;) { const i = await ask(fill(Z.ask, { n }), Z.menu); if (i === 0) await tell(S.days.length > 1 && k ? Z.days[(S.days.length + k) % Z.days.length] : Z.where[k % 2]); else if (i === 1) await tell(Z.back[k % 2]); else if (i === 2) { for (const l of Z.going) await tell(l); return; } else return; k++; }
    } catch (e) { console.error("[kugel] talk", e); } finally { V.busy = false; V.quiet = ctx.time + 20; }
}
const spot = { r: 2.2, first: true, short: "TALK", pos: () => { const p = herPos(); return p && V.zil && !V.busy && !ctx.dialogOpen && Math.hypot(p.x - V.zil.x, p.z - V.zil.z) < 2.2 ? V.zil : null; }, label: () => (S.met ? "💬 MRS. ZILBERQUIT" : "💬 THE WOMAN WITH THE NOTEBOOK"), act: () => { talkZil(); } };
const bikes = { r: 1.7, short: "LOOK", pos: () => { const p = herPos(); if (!p || !V.g || !R.pile(S).of.includes("bike")) return null; const q = at(-2.2, 1.2); return Math.hypot(p.x - q.x, p.z - q.z) < 1.7 ? q : null; }, label: () => "🚲 WHOSE BIKES ARE THESE?", act: () => { ctx.foot.person && ctx.foot.person.act("lurk"); const w = seen("bikes"); herSay(["There's grass growing through the spokes. How LONG do you eat a kugel?", "A green one, a red one for two people… and nobody took a lock. Who doesn't lock a bicycle?", "The bell still works. *ding* …Nobody came."][w % 3], 3.8); if (w % 3 === 2) tone(1900, 0.5, "sine", 0.06, 1880); } };

// ── the tick ──
let t = 0; hook("hud", dt => {
    try {
        dt = dt || 0.03; V.next -= dt; if ((t += dt) < 0.4) return; t = 0; if (ctx.state === "interior") return;
        const T_ = ctx.town, id = T_ && T_.active ? T_.id : null; if (id !== V.town) { V.town = id; V.id = null; V.f = null; clear(); } if (!inTown() || !live() || !SF() || !SF().reservedFor) { if (V.g) clear(); return; }
        if (!V.id) { const r = SF().reservedFor(TAG)[0]; if (!r) return; V.id = r.id; V.f = SF().fronts().find(x => x.id === r.id); if (!V.f) { V.id = null; return; } SF().claim(r.id, { get label() { return rest() ? "🥧 TUNKEL'S · CLOSED TODAY" : open() ? "🥧 TUNKEL'S HOT KUGEL" : night() ? "🌙 TRY THE DOOR" : "🥧 TUNKEL'S · OPENS AT ELEVEN"; }, get walkIn() { return open() ? { id: ROOM } : null; }, enter: fr => enter(fr && fr.door ? fr : V.f) }); pin(r); }
        const me = herPos(), d = V.dist = me ? Math.hypot(me.x - V.f.door.x, me.z - V.f.door.z) : 1e9; if (d > 95) { if (V.g) clear(); return; }
        const k = keyNow(); if (k !== V.key) { V.key = k; build(); } stand(); if (d < 26) { if (R.pass(S, today())) saveSoon(); if (ctx.interiors[ROOM]) ctx.interiors[ROOM].warm(); if (S.down && ctx.interiors[CELLAR]) ctx.interiors[CELLAR].warm(); }
        // at night: something in there is humming
        if (night() && !rest() && d < 11) { V.humT -= 0.4; if (V.humT <= 0) { V.humT = 0.8; const n = [220, 262, 247, 220, 196, 220, 294, 262, 247, 196, 165]; V.humI = ((V.humI || 0) + 1) % n.length; tone(n[V.humI], 0.8, "sine", 0.03 * (1 - d / 12), n[V.humI] * 0.98); } if (d < 5 && !V.heard) { V.heard = 1; herSay(T.shut, 3); } } else if (d > 20) V.heard = 0;
        if (d < 45 && V.next <= 0 && !V.busy) { if (S.back.length && !night() && !V.peds.some(r => r.who)) { if (freed(S.back[0])) { S.back.shift(); saveSoon(); V.next = S.end === "told" ? 4.6 : 9; } else V.next = 1; } else if ((S.end === "told" || S.end === "own") && open() && V.peds.length < 2) { leaver(); V.next = 16 + Math.random() * 14; } else V.next = 2; }
        if (d < 60 && open()) { const w = due(); if (w.u >= 0 && w.u < 9 && V.slot !== w.slot) { const r = goer(w.slot, w.u); if (r) V.slot = w.slot; } }
    } catch (e) { if (V.fail !== String(e)) { V.fail = String(e); console.error("[kugel] street", e); } }
});
function clear() { drop(); V.key = ""; if (V.zil) { V.zil.p.obj.removeFromParent(); V.zil = null; } for (const r of V.peds) r.p.obj.removeFromParent(); V.peds = []; V.dist = 1e9; }
function pin(r) { try { const pl = ctx.town.plan; if (!ctx.pins || !ctx.pins.add || !pl || !pl.local || V.pin) return; V.pin = true; const l = pl.local(r.x, r.z, {}); ctx.pins.add({ id: "midwood:tunkels", town: TOWN, local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon: "🥧", name: "Tunkel's Hot Kugel", get sub() { return S.end === "own" ? "half yours" : S.end === "quiet" ? "your table, for life" : "Kings Highway · everybody stays"; }, hidden: () => !live() }); } catch (e) { /* the registry's rules */ } }
on("town:leave", () => { V.town = null; V.id = null; V.f = null; clear(); }); on("title", clear);
/** Out of the basement for the first time: on the sidewalk, in her own voice. */
on("interior:exit", e => { if (!e || (e.id !== CELLAR && e.id !== ROOM)) return; if (e.id === CELLAR && S.down && !S.seen.outside) { const n = () => { if (onFoot()) { seen("outside"); herSay(HER.outside[0], 4); } }; setTimeout(n, 1600); } V.next = Math.min(V.next, 2); });
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(spot); ctx.foot.addSpot(bikes); } }); void F;
