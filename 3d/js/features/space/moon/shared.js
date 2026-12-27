// features/space/moon/shared.js: 🌍 one moon for everybody. While she stands on it, whoever else is up there is there: walking, waving, sitting down at her cloth, with a ship of their own; and what everybody ever left (a flag, the prints
// round it, one small sign) lies where it lies. Nobody can push, take, undo or block anything of anybody's. Alone, offline, or with the relay's switch off it is her own moon, and nothing here asks for anything.
//
//  Comes with all.js, does nothing until r.moon.G is there, and lets go of everything when she's off again. Files: shared-rules.js (pure, the relay's too) · shared-net.js (who is there) · shared-folk.js + shared-puppet.js (bodies) ·
//  shared-light.js (those further off) · shared-ships.js · shared-flags.js · shared-shade.js (their shadows). What stays is the relay's server/moon.mjs, only while /world/config says moon: 1.
//
//  For the other parts:  free(x, z, r?) is there room for a flag here?  ·  planted({ cloth, edge, x, z, yaw }) hers stands now  ·  walkers() everybody else  ·  cloths() where somebody's tablecloth lies  ·  oneFlag() (shared-flags.js)
//  On ctx.space.moon: wire() what goes out (multiplayer/index.js › myPose asks), wave(i?) the emote wheel (party/emotes.js asks).
import * as THREE from "three";
import { ctx, emit, hook } from "../../../core/ctx.js";
import { slow } from "../orbit/steps.js";
import { RD } from "../orbit/ride.js";
import { tone } from "../../parking/sfx.js";
import { RING, SPOT } from "./moon-data.js";
import * as There from "./there.js";
import { Spread } from "./there-things.js";
import * as Net from "./shared-net.js";
import { GAP, MAX, flagIn, flagOut, ground, mySlot, printsIn, printsRound, SIGN, wireIn, wireOut } from "./shared-rules.js";
import { Folk, LIGHT, MANY } from "./shared-folk.js";
import { firstSign, flagField, oneFlag } from "./shared-flags.js";
import { HULLS, NOSES } from "../ways/ways-data.js";
import * as Livery from "../site/livery.js";
import { shipSteps } from "./shared-ships.js";
import { Shade } from "./shared-shade.js";
import { EM } from "./shared-puppet.js";
import { Bubble, NameTag } from "../../party/remote.js";

/** Flags a device draws, and how many of them with prints */
export const SHOW = { low: 16, medium: 40, high: 60 }, TRACKS = { low: 4, medium: 10, high: 18 };
const now = Net.now, wall = () => (ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now()), tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", ST = { on: null, next: null, slot: -1, list: null, spots: [], notes: new Map(), first: null, listAt: -1e9, put: "", gone: 0, L: [], cost: 0, peak: 0, sent: { list: 0, put: 0, note: 0 }, emN: 0 };
export { oneFlag, flagIn, flagOut };
export const switchOn = () => { const W = ctx.worldClock; return !!(W && W.flags && W.flags.moon === 1); };

// ── what goes out ──
const PHASE = { m_down: "down", m_out: "ladder", m_in: "ladder", m_back: "up" };
/** What she does, as one word: there.js says it (r.moon.hold.act), the way out and back in are the phases' own */
function doing(r) { const M = r.moon; if (PHASE[r.phase]) return PHASE[r.phase]; const a = M && M.hold && M.hold.act; return typeof a === "string" ? a : (M && M.hands) || "walk"; }      // (hands: town.js, she carries something)
/** Her own ship's paint and nose, when that is what she came in; its name stays at home */
function myPaint(r) { if (r.paint1 == null) { let n = 0; try { const h = r.way === "own" || r.role === "owner" ? ctx.space.ways.hull() : null, c = h ? Livery.code(h) : null; n = c == null ? 0 : 1 + c % (HULLS.length * NOSES.length); } catch (e) { n = 0; } r.paint1 = n; } return r.paint1; }
/** multiplayer/index.js › myPose, every frame: her place on the moon, or null (she isn't on it: everything as always). What only makes sense down on the road stays down there */
const NOT = { sp: 0, foot: true, driving: false, sending: true, hidden: false, vk: "car", pe: null, az: null, ec: null, cl: null, ch: 0, hi: null, hw: null, ha: null, dl: null, dm: null, mh: null, jy: 0, ot: null, dc: null, hn: null, ev: null, cc: null, in: null, ic: null };
export function wire() {
    const r = RD.on, M = r && r.to === "moon" && r.moon; if (!M || !M.G) return null; const p = r.phase; if (!M.on && !PHASE[p]) return null; if (p === "m_back" && r.t > 9) return null;
    const m = M.on && M.me ? M.me : { x: SPOT.out.x, z: SPOT.out.z, yaw: 0, air: 0 }, W = M.on && M.W, o = wireOut({ x: m.x, z: m.z, yaw: m.yaw, air: W && W.air && W.leap ? m.air : 0, act: doing(r), slot: ST.slot < 0 ? 15 : ST.slot, cloth: M.cloth || (There.T.r === r && There.T.cloth), paint: myPaint(r) });
    // (s: NaN goes out as null: the old 2D game, which draws everybody it hears by how far down the road they are, then draws nobody)
    return Object.assign({}, NOT, { s: NaN, d: 0, zone: "moon", lx: m.x, lz: m.z, h: m.yaw, w: o.w, f: o.f });
}
/** party/emotes.js: may she (no i), or: she does. → true when somebody could see it */
export function wave(i) {
    const r = RD.on, M = r && r.moon; if (!M || !M.on || M.hold && M.hold.quiet) return false; if (i == null) return true; if (!EM[i]) return false; ST.me = { g: i, at: now() }; tone(660, 0.05, "sine", 0.05, 820); const w = words(i); if (w && r.her) { try { ctx.foot.say(r.her.obj, w, 2, { own: true, y: 0.42 }); } catch (e) { /* nothing to say it over */ } }
    emit("stat", { id: "partyEmotes", n: 1 }); if (Net.inRoom() && ctx.mp.gesture) { try { ctx.mp.gesture(i); } catch (e) { /* offline */ } } return true;
}
const words = i => { const E = ctx.emotes && ctx.emotes.EMOTES && ctx.emotes.EMOTES[i]; return E && E.say !== E.e ? E.say : ""; };
/** Her own arms, over whatever ground-walk.js has them do */
function mine(r) { const e = ST.me, a = r.act; if (!a) return; if (e && now() - e.at < EM[e.g].s && !(r.moon.hold && r.moon.hold.act)) { a.add = EM[e.g].a(now() - e.at); ST.waving = true; } else if (ST.waving) { ST.waving = false; ST.me = null; a.add = {}; } }

// ── what stays ──
const online = () => !!(ctx.mp && ctx.mp.online) && Net.on();
/** Everybody's flags from the relay, once a visit. Nothing is asked while its switch is off */
async function fetchList(G) {
    if (!switchOn() || !online() || now() - ST.listAt < 600) return; ST.listAt = now(); ST.sent.list++; try { const j = await Net.ask("/moon/list", { n: SHOW[tier()] || 16 }); if (!j || j.off || !Array.isArray(j.list)) return; const ok = []; for (const e of j.list.slice(0, 90)) { const f = e && flagIn(e.f); if (!f || typeof e.n !== "string" || !e.n) continue; ok.push(Object.assign(f, { name: e.n.slice(0, 24), t: Number(e.t) || 0, p: e.p ? printsIn(e.p) : null, friend: !!e.fr })); }
        ST.list = ok; ST.spots = []; if (typeof j.o === "string" && j.o.length <= 4000) for (let i = 0; i + 4 <= j.o.length; i += 4) { const f = flagIn("000" + j.o.slice(i, i + 4)); if (f) ST.spots.push([f.x, f.z]); }
        ST.first = j.first && typeof j.first === "object" ? { name: typeof j.first.n === "string" ? j.first.n.slice(0, 24) : "", at: Number(j.first.at) || 0 } : null; ST.mineAt = j.me && flagIn(j.me.f) ? j.me : null; if (ST.on && ST.on.G === G) ST.on.stale = true; } catch (e) { ST.listAt = now() - 540; }
}
/** Hers: to the relay, once a trip (planted, or on the way out), and as a note in the room for whoever is there now. A note stays half an hour after she has gone */
export function planted(f) { ST.flag = f && flagOut(f) ? Object.assign({}, f, { t: f.t || wall() }) : null; ST.noteAt = 0; if (ST.on) ST.on.stale = true; }
function myPrints(G, max) { const l = G.prints.last ? G.prints.last(200) : []; return printsRound(l, ST.flag || SPOT.flag, max); }
async function put(G) {
    if (!switchOn() || !online() || !Net.named()) return; const f = ST.flag ? flagOut(ST.flag) : "", p = f ? myPrints(G, MAX.prints) : "", key = f + p; if (key === ST.put) return; const was = ST.put; ST.put = key; ST.sent.put++; const j = await Net.ask("/moon/put", { f, p }, true); if (!j || !j.ok) { if (!j || j.why === "wait") ST.put = was; return; } if (j.first && !ST.first) { ST.first = { name: ctx.accounts.name || "", at: wall() }; if (ST.on) ST.on.stale = true; } }
function note(G) { if (!ST.flag || !ctx.mp || !ctx.mp.memoryOn || !ctx.mp.memoryOn() || !Net.inRoom()) return; const uid = Net.myUid(); if (!uid) return; ST.sent.note++; ctx.mp.note("mf:" + uid, { f: flagOut(ST.flag), p: myPrints(G, MAX.note) }, 1800000).catch(() => {}); }
/** Flags of whoever is, or was in the last half hour, up here with her: from the room's notes */
function readNotes() { const m = ctx.mp && ctx.mp.notes ? ctx.mp.notes() : null; ST.notes.clear(); if (!m || !m.forEach || !Net.inRoom()) return; const me = "mf:" + Net.myUid(); let c = 0; m.forEach((n, k) => { if (c > 40 || typeof k !== "string" || k.slice(0, 3) !== "mf:" || k === me || !n || !n.d) return; const f = flagIn(n.d.f); if (!f) return; ST.notes.set(k.slice(3, 27), Object.assign(f, { p: n.d.p ? printsIn(n.d.p) : null, t: wall() })); c++; }); }

/** Is there room for a flag here? Not in the ship, the picnic, another ship's place, nor in somebody else's flag */
export function free(x, z, r = GAP) { if (!ground(x, z)) return false; const near = (a, b) => Math.hypot(a - x, b - z) < r; for (const [a, b] of ST.spots) if (near(a, b) && !(ST.mineAt && ST.flag && near(ST.flag.x, ST.flag.z))) return false; for (const f of ST.list || []) if (near(f.x, f.z)) return false; for (const f of ST.notes.values()) if (near(f.x, f.z)) return false; const G = ST.on && ST.on.G; if (G && G.near) for (const b of G.near(x, z, 1.5, [])) if (b.r > 0.3 && Math.hypot(b.x - x, b.z - z) < b.r + 0.3) return false; return true; }
/** Everybody else up there now, as shared-net.js › listen gives them to the city */
export const walkers = () => ST.L.filter(N => !N.inside).map(N => N.row);
/** Where somebody else's tablecloth lies (it lies where hers would: everybody's picnic is the same place), and who sits at it */
export const cloths = () => ST.L.filter(N => N.cloth && !N.inside).map(N => ({ uid: N.uid, name: N.name })); export const seated = () => ST.L.filter(N => N.act === "sit" || N.act === "eat").map(N => ({ uid: N.uid, name: N.name, x: N.x, z: N.z }));

// ── on the ground ──
/** All of it that will ever be drawn, hidden, a piece at a time while she coasts (what is added to a scene gets its shaders then, core/warm.js): nothing is new when she comes down, or when somebody arrives. After a refresh: at once */
function* make(S) {
    const { G, t } = S; S.shade = new Shade(G, LIGHT[t] + MANY[t]); yield; S.folk = new Folk(G, t, (uid, l) => { S.dirty.set(uid, l); S.walked.add(uid); }, S.shade); S.folk.words = words; yield; S.ships = yield* shipSteps(G, t, S.shade); yield; S.field = flagField(G, t, SHOW[t], S.shade); yield; S.sign = firstSign(G, "", false); S.sign.obj.visible = false; yield;
    S.tag = new NameTag(); S.tag.sp.visible = false; G.obj.add(S.tag.sp); S.bub = new Bubble(); S.bub.sp.visible = false; G.obj.add(S.bub.sp); yield; S.cloth = new Spread(G, SPOT.picnic, There.table.seats[0].yaw, 0); S.cloth.lie(); S.cloth.mesh.visible = false; seed(S); S.made = true;
}
/** The ground draws shadows with a shader of its own, another one for what has no bones: on LOW the sign would be the first of those. A pinhead no camera sees is drawn into the shadows once, and is gone again (› sown) */
function seed(S) { const g = new THREE.PlaneGeometry(0.01, 0.01), o = S.seed = new THREE.Mesh(g, S.sign.obj.children[0].material); o.name = "Moon_seed"; o.frustumCulled = false; o.layers.disable(0); o.position.set(SIGN.x, S.G.h(SIGN.x, SIGN.z) - 0.3, SIGN.z); o.onAfterRender = () => { S.sown = true; }; S.G.obj.add(o); S.G.cast(o, "still"); }
function sown(S) { if (!S.seed) return; S.G.cast(S.seed, false); S.seed.removeFromParent(); S.seed.geometry.dispose(); S.seed = null; }
const slice = () => new Promise(q => requestAnimationFrame(q));
function ready(r, G) {
    const t = tier(), S = { r, G, t, folk: null, shade: null, field: null, ships: null, sign: null, dirty: new Map(), walked: new Set(), printT: 0, stale: true, up: new Map(), tag: null, bub: null, cloth: null, over: false, made: false, born: now() }; S.gen = make(S); ST.next = S; if (r.trash) r.trash.push({ dispose: () => shut(S) });
    slow((function* () { while (!S.over && !S.made) { S.gen.next(); yield; } })(), slice, null, 3).catch(e => console.error("[moon] everybody's things", e)); fetchList(G); return S;
}
function open(r, G) { const S = ST.next && ST.next.r === r && ST.next.G === G && !ST.next.over ? ST.next : ready(r, G); while (!S.made) S.gen.next(); ST.next = null; S.born = now(); ST.on = S; Net.forget(); fetchList(G); return S; }
function shut(S) { if (S.over) return; S.over = true; sown(S); if (ST.next === S) ST.next = null; if (ST.on === S) { ST.on = null; ST.L = []; ST.slot = -1; ST.notes.clear(); Net.forget(); } for (const x of [S.folk, S.field, S.ships, S.shade, S.sign, S.tag, S.bub, S.cloth]) if (x) x.dispose(); }
/** Hers isn't in here (there.js has it in its hands): friends' first, then as the relay sorts them; a flag that comes both ways is one */
function layFlags(S) {
    S.stale = false; readNotes(); const l = [], at = []; const add = f => { if (l.length >= SHOW[S.t] || at.some(q => Math.hypot(q.x - f.x, q.z - f.z) < 0.4)) return; if (ST.flag && Math.hypot(ST.flag.x - f.x, ST.flag.z - f.z) < 0.4) return; l.push(f); at.push(f); }; for (const [uid, f] of ST.notes) { if (Net.hides(uid)) continue; const N = ST.L.find(q => q.uid === uid); f.name = N ? N.name : f.name || ""; add(f); } for (const f of ST.list || []) if (!Net.blocked(f.name)) add(f);
    S.field.set(l, wall()); const had = S.tracks || new Set(), has = new Set(); let c = 0; for (const f of l) if (f.p && f.p.length && c < TRACKS[S.t]) { const k = "f:" + f.x.toFixed(1) + ":" + f.z.toFixed(1); has.add(k); c++; if (!had.has(k)) S.G.prints.others(k, f.p); } for (const k of had) if (!has.has(k)) S.G.prints.others(k, null); S.tracks = has; S.flags = l;
    const one = ST.first && (Net.blocked(ST.first.name) ? "" : ST.first.name); if (ST.first && (!S.signed || S.one !== one)) { const was = S.sign; S.one = one; S.sign = firstSign(S.G, one); S.signed = true; was.dispose(); }
}
/** Whose flag is it? Written over the nearest one, when she stands by it */
function nameNear(S, me, cam) { let b = null, d = 4.2; for (const f of S.flags || []) if (f.name) { const q = Math.hypot(f.x - me.x, f.z - me.z); if (q < d) { d = q; b = f; } } if (!b || (S.t === "low" && S.folk.labels >= S.folk.most)) { S.tag.sp.visible = false; return; } S.tag.set(b.name, "#F2B93B", null); const s = S.tag.sp, k = 0.46 * S.tag.base; s.scale.set(k, k * S.tag.aspect, 1); s.material.opacity = Math.min(1, (4.2 - d) * 1.6); s.position.set(b.x + Math.cos(b.yaw) * 0.5, S.G.h(b.x, b.z) + 2.42, b.z - Math.sin(b.yaw) * 0.5); s.visible = true; void cam; }
export function step(dt, cam) {
    const r = RD.on, M = r && r.to === "moon" && r.moon, G = M && M.G, live = G && (M.on || PHASE[r.phase]) && !(r.phase === "m_back" && r.t > 9); let S = ST.on; if (S && (!live || S.G !== G)) { if (!live && S.r === r && G) { S.away = (S.away || 0) + dt; if (S.away < 1) return; } shut(S); S = null; } if (!live) { if (G && !S && !ST.next && r.phase === "m_coast" && r.t > 1.5) ready(r, G); return; } if (!S) S = open(r, G); S.away = 0;
    const a = performance.now(), me = M.on && M.me ? M.me : { x: SPOT.out.x, z: SPOT.out.z }, L = ST.L = online() || Net.netDebug.fake ? Net.here(dt) : [];
    // a landing place of her own, once she knows who else is there
    if (now() - S.born > 1.2 && (Net.inRoom() || Net.netDebug.fake)) { const uid = Net.myUid(), s = mySlot(uid, Net.netDebug.fake ? L.map(N => [N.slot, N.uid]) : Net.places(), ST.slot); if (uid) ST.slot = s; }
    // somebody has just been blocked (or it has just turned out who she is): her prints and her flag go with her
    { const bk = Net.blockKey(), h = Net.gone(); if (bk !== S.bk || h !== S.hk) { S.bk = bk; S.hk = h; S.stale = true; } for (const uid of S.walked) if (Net.hides(uid)) { S.walked.delete(uid); S.dirty.set(uid, null); } }
    laid(S, L, r); apart(L, me, M.on); S.folk.step(dt, L, me, cam);
    // their ships: down out of the black as they land, up again as they go
    if (S.ships) { const q = []; for (const N of L) { let k = S.up.get(N.uid); if (k == null) k = N.act === "down" ? 0 : 1; k = Math.max(0, Math.min(1, k + (N.act === "up" ? -dt / 7 : N.act === "down" ? dt / 5 : dt))); S.up.set(N.uid, k); if (N.slot < RING.n) q.push({ slot: N.slot, k: 1 - (1 - k) * (1 - k), paint: N.paint }); } for (const u of S.up.keys()) if (!L.some(N => N.uid === u)) S.up.delete(u); const key = q.map(e => e.slot + ":" + e.k.toFixed(3) + ":" + e.paint).join(); if (key !== S.shipKey) { S.shipKey = key; S.ships.set(q); } S.ships.step(me, dt); }
    // prints: not more than three times a second, the mesh is written anew each time
    if ((S.printT -= dt) <= 0 && S.dirty.size) { S.printT = 0.33; for (const [uid, l] of S.dirty) G.prints.others("w:" + uid, l); S.dirty.clear(); }
    const c = ctx.mp && ctx.mp.notes && Net.inRoom() ? ctx.mp.notes().size : 0; if (c !== S.noteN || L.length !== S.len) { S.noteN = c; S.len = L.length; S.stale = true; } if (S.stale) layFlags(S); if (S.sown) sown(S); nameNear(S, me, cam); S.sign.obj.visible = !!S.signed && Math.hypot(me.x - SIGN.x, me.z - SIGN.z) < 32; S.folk.room(S.sign.obj.visible); if (M.on) mine(r);
    // hers goes out: the note when it stands (and once more with the prints of the walk home), the relay's row twenty seconds later or when she climbs in
    if (ST.flag && M.on) { ST.noteT = (ST.noteT || 0) + dt; if (!ST.noteAt && ST.noteT > 2) { ST.noteAt = now(); ST.noteT = 0; note(G); S.putT = 20; } } if (!S.putT && M.on && now() - S.born > 25) S.putT = 0.01; if (S.putT > 0 && (S.putT -= dt) <= 0) { S.putT = -1; put(G); } if (r.phase === "m_in" && !S.last) { S.last = true; if (ST.noteAt) note(G); if (ST.flag) put(G); }
    const ms = performance.now() - a; ST.cost += (ms - ST.cost) * 0.05; ST.peak = Math.max(ST.peak, ms);
}
/** Everybody's picnic is at the same place. Somebody has spread her cloth there and she hasn't: then that one lies there, till she brings hers */
function laid(S, L, r) { const want = L.some(N => N.cloth && !N.inside) && !(There.T.r === r && There.T.cloth); S.cloth.mesh.visible = want; }
/** Two who stand in the same spot: on every screen the others give way a little, nobody is pushed */
function apart(L, me, on) { for (const N of L) { if (N.inside || N.act !== "walk" || N.y > 0.3) { N.ax = N.az = 0; continue; } let x = 0, z = 0; const off = (a, b) => { const dx = N.x - a, dz = N.z - b, d = Math.hypot(dx, dz); if (d < 0.85) { const h = d > 0.03 ? 0 : parseInt(N.uid.slice(0, 4), 36) || 1, k = 0.85 - d; x += (h ? Math.sin(h) : dx / d) * k; z += (h ? Math.cos(h) : dz / d) * k; } }; if (on) off(me.x, me.z); for (const O of L) if (O !== N && O.uid < N.uid && !O.inside) off(O.x, O.z); N.ax = (N.ax || 0) + (x - (N.ax || 0)) * 0.12; N.az = (N.az || 0) + (z - (N.az || 0)) * 0.12; N.x += N.ax; N.z += N.az; } }

for (const h of ["prerender", "prerenderView"]) hook(h, (dt, cam) => { if (!ST.hand && (ST.on || ST.next || (RD.on && RD.on.moon))) try { step(dt || 0, cam || ctx.camera); } catch (e) { if (!ST.err) { ST.err = e; console.error("[moon] everybody", e); } } });
if (ctx.space && ctx.space.moon) Object.assign(ctx.space.moon, { wire, wave });
// (there.js asks `free` and `seated` here itself. The two files import each other: nothing of There may be read while this one loads)
/** What is drawn of it: [draws, triangles], the live shadow of the nearest one counted twice (tools and tests; a sprite is a draw of two) */
function bill() { const S = ST.on, l = {}; let d = 0, t = 0; if (!S) return null; const add = (k, o) => { let a = 0, b = 0; o.traverseVisible(m => { if (!(m.isMesh || m.isSprite) || !m.layers.test(ctx.camera.layers)) return; const g = m.geometry, n = m.isSprite ? 2 : (g.index ? Math.min(g.index.count, g.drawRange.count) : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); if (n) { a++; b += n; } }); if (!a) return; l[k] = [(l[k] ? l[k][0] : 0) + a, (l[k] ? l[k][1] : 0) + b]; d += a; t += b; };
    for (const F of S.folk.F.values()) add("whole", F.obj); if (S.folk.cast) add("live shadow", S.folk.cast.obj); for (const m of S.G.obj.children) if (/^Moon_(light|dots|ships|ship_near|shade|flags|first)$/.test(m.name)) add(m.name.slice(5), m); for (const O of S.folk.O.values()) { add("names", O.tag.sp); if (O.bub) add("names", O.bub.sp); } if (S.tag) add("names", S.tag.sp); return { draws: d, tris: Math.round(t), l }; }
export const sharedDebug = { bill, ST, Net, put, note, fetchList, layFlags, wireIn, SHOW };
