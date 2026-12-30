// features/fivemin/ringbench.js — FOUR HUNDRED AT THE BENCH (chapter 3, docs section 5, G). The whole wedding has come up the mall behind her and stands round one bench. Then it goes, a few at a time, very nicely, all to the same side.
// ringstreet.js hands over: gather({ W, root, women, folk, lulu, line, band, tier }) → { tick(dt), look(dt, cam), leave(part), dispose() }; from then on the picture, Lulu, the people and the band are ours. PLACES.rgbench does the same out of nothing (a reload).
//   women: ringfolk.js' Crowd · folk: { bride, aunt, knee, cousin … } from people.js · line: [{ k, x, y, z, h, folk? }] from the front: where everybody is just then. Places in the town's own metres. Names begin with gb.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as A from "../../audio.js";
import { input, rumble, addTouchButton } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as CARD from "./card.js";
import { Crowd } from "./ringfolk.js";
import { band as realBand } from "./band.js";
import { BEAT } from "./tune.js";
import { lamps } from "./lamps.js";
import { TITLE } from "./late.js";
import { cue } from "./night.js";
import { hear, fetchHome } from "./ears.js";
import { facts } from "./state.js";
import { world, mirelTo } from "./stage.js";
import { toLocal, wx, wz, wH } from "../town/plan.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = i => { const q = Math.sin(i * 41.3 + 7.7) * 43758.5453; return q - Math.floor(q); };
const PK = K.PK, G = PK.ground, C = [PK.bench[0], PK.bench[1]], face = B.face, SEAT = B.AT.seat;
/** Metres: how near the first row stands, from row to row, from one to the next. Metres a second: how they come and how they go. secs: by then everybody has arrived. mid: where she dances; gap: the first rows leave it open to the street, this far to both sides of her */
export const GB = { inner: 3.55, row: 0.88, side: 0.74, come: 4.4, go: 1.9, secs: 11, mid: [-238.45, 102.75], gap: 0.95 };
/** The dance, in beats: so many with the bride, so many with Lulu (twelve and a half seconds, and there the player has her hands), so many by herself. */
const WITH = 8, DUO = 28, OWN = 16;
/** How they look at an empty path: nobody's cross, and it was a long time ago. */
const WONDER = { browL: 0.55, browR: 0.6, sad: 0.42, wide: 0.22, head: [-0.02, 0, 0.03] }, SORRY = { browL: 0.6, browR: 0.6, sad: 0.6, wide: 0.3, head: [0, 0, 0.03] }, THERE = [-236.2, 1.15, 103.55];
/** Those one knows by name: the first row, to both sides. The middle is for her, and for whoever looks in from the street. */
const PLACE = { bride: [-237.35, 105.35], aunt: [-238.25, 100.35], cousin: [-238.95, 99.75], knee: [-238.9, 106.0], guest: [-237.45, 100.75], accordion: [-236.95, 104.3] };
let N = null; export const now = () => N;

// ── where everybody stands ──
const street = x => x > -236.8 && x < -230 || x < -242.95;
/** Rings round the bench, open behind it (nobody looks at her from there). Not where something stands. */
function slots(n) {
    const out = [], cols = []; for (const c of K.now().town.colliders) { if (c.off) continue; const p = toLocal(c.x, c.z, {}); if (Math.abs(p.x - C[0]) < 13 && Math.abs(p.z - C[1]) < 20 && c.r < 3) cols.push([p.x, p.z, c.r + 0.30]); }
    for (let r = GB.inner, j = 0; out.length < n && r < 19; r += GB.row, j++) {
        const m = Math.floor(2 * PI * r / GB.side); for (let i = 0; i < m; i++) { const a = (i + (j % 2) * 0.5) / m * 2 * PI - PI, q = rnd(j * 91 + i), R = r + (q - 0.5) * 0.30, x = C[0] + Math.cos(a) * R, z = C[1] + Math.sin(a) * R; if (x > -232.5 || x < -246.6 || x < C[0] - 0.6 && Math.abs(z - C[1]) < 3.4 + (C[0] - x) * 0.25) continue; if (cols.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2])) continue; if (x > C[0] + 2 && r < 5.6 && Math.abs(z - GB.mid[1]) < GB.gap || Math.hypot(x + 238.1, z - 104.9) < 0.55 || Math.hypot(x - C[0], z - C[1]) < GB.inner - 0.2) continue; out.push({ x, z, a, r: R }); }
    }
    return out.slice(0, n);
}
/** From the south, where they come from, round to her place, never across the middle. [[x, z], …] */
function way(s) {
    const o = [], arc = to => { for (let a = -1.35; to > 0 ? a < to - 0.15 : a > to + 0.15; a += to > a ? 0.35 : -0.35) o.push([C[0] + Math.cos(a) * 4.0, C[1] + Math.sin(a) * 4.0]); }, lane = s.x > -234.9 && Math.abs(s.z - 102) > 4.4;
    if (s.x < -242.2) { o.push([-241.8, 96.4], [-243.9, 98.5]); if (s.z > 101) o.push([-244.1, 104.5]); } else if (lane) { o.push([-239.4, 97.6], [-236.6, 98.8]); o.push([-233.8, s.z > 102 ? 104.5 : 99.6]); } else if (s.a > -1.1) { o.push([-239.6, 98.4]); arc(s.a); }
    o.push([s.x, s.z]); return o;
}
/** And off again, down to Avenue M. */
function off(d) { const s = d.slot, o = []; if (s.x < -242.2) o.push([-244.3, 96], [-243.8, 74], [-244.1, 34]); else if (s.x > -236.9) o.push([-233.8 + rnd(d.k) * 0.8, 97], [-233.8 - rnd(d.k + 5) * 0.8, 74], [-233.6, 34]); else if (s.z > 104.6) o.push([-243.8, s.z - 1], [-243.8, 104], [-243.9, 96], [-243.6, 60], [-243.8, 34]); else o.push([-239.8 + (rnd(d.k) - 0.5) * 2.4, 93], [-239.8 + (rnd(d.k + 3) - 0.5) * 2.4, 72], [-239.8, 34]); return o; }

// ── from the ring to the bench ──
export const need = () => Promise.all([B.need(), fetchHome("late"), fetchHome("ring"), FOLK.ready("mirel", "lulu", "benchBubby", "bride", "aunt", "knee", "cousin", "accordion")]);
/** Whoever took few by the hand on the way: the others come after them by themselves. Everybody is here. And whoever is still somewhere behind the corner comes up the mall four abreast: the picture has changed, and nobody was looking there. */
function whole(H) { const near = q => q.folk || q.z > 58 && Math.abs(q.x + 239.8) < 4, line = H.line.filter(near), has = new Set(line.filter(q => !q.folk).map(q => q.k)), rest = H.line.filter(q => !near(q)).map(q => q.k), all = H.tier === "low" ? 200 : 395, seen = new Set([...has, ...rest]); for (let k = 0; seen.size < all && k < H.women.n; k++) if (!seen.has(k)) { seen.add(k); rest.push(k); } rest.forEach((k, j) => line.push({ k, x: -239.8 + (j % 4 - 1.5) * 0.85 + (rnd(k) - 0.5) * 0.3, y: G, z: 57 - (j >> 2) * 0.7 - rnd(k + 8) * 0.4, h: 0 })); return line; }
/** H: see above. there: they've come already. */
export function gather(H, there = false) {
    const T = K.now(), W = world, root = H.root; H.line = whole(H); const n = H.line.filter(q => !q.folk).length, S = slots(n + 2).sort((a, b) => b.a - a.a), M = W.mirel || (mirelTo("wait"), W.mirel); mirelTo("none"); W.mode = "none"; F.knit(M); if (M.obj.parent !== T.spot.g) T.spot.g.add(M.obj); M.obj.visible = true;
    N = { ...H, T, M, L: H.lulu, t: 0, shots: SHOT, pic: null, d: [], left: 0, goers: 0, came: !["with", "back"].includes(facts().came) || facts().alone, stand: ["with", "back"].includes(facts().came) && !facts().alone, later: [], names: [], confetti: null, k: 0, away: 0, rain: 0 }; if (N.came) facts().alone = 1;
    let j = 0; const lines = H.line; lines.forEach((q, i) => { if (q.folk) return; const s = S[j++]; if (!s) return; const d = { k: q.k, x: q.x, y: q.y, z: q.z, h: q.h, slot: s, on: there, out: false, way: null, v: GB.come }; if (there) { d.x = s.x; d.z = s.z; d.h = Math.atan2(C[0] - s.x, C[1] - s.z); } else { const pre = []; if (q.z < 86) for (let m = i - 7; m > 0; m -= 7) { pre.push([lines[m].x, lines[m].z]); if (lines[m].z > 88) break; } d.way = [...pre, ...way(s)]; let l = 0, at = [d.x, d.z]; for (const w of d.way) { l += Math.hypot(w[0] - at[0], w[1] - at[1]); at = w; } d.v = cl(l / (GB.secs * (0.75 + 0.25 * rnd(i))), GB.come, 9); } N.d.push(d); }); N.most = N.women.nearN; N.women.close = 11; T.plain = true;
    // (whoever has a line here and wasn't in the front of the line comes along behind it: up the avenue there's neither the aunt nor the cousin, and nobody said their words. And Mirel is Mirel, not one of the guests)
    N.folk = { ...N.folk }; delete N.folk.mirel; N.mine = []; ["accordion", "aunt", "cousin"].forEach((k, i) => { if (N.folk[k]) return; const a = N.folk[k] = FOLK[k](); B.stand(a, [-239.0 - i * 0.7, 95.5 - i * 0.8], C); N.mine.push(a); });
    for (const k in N.folk) { const f = N.folk[k], to = PLACE[k] || [-238.9, 99.4]; f.name_ = k; if (f.obj.parent !== root) root.add(f.obj); f.hand = f.hand2 = null; f.look(null); if (there) B.stand(f, to, C); else B.go(f, to[1] > 103 ? [[-239.4, 95.5], [-237.5, 98.5], [-236.75, 102.5], to] : [[-239.4, 96.5], to], 4.8, C); N.names.push(f); } T.spot.red.visible = false;
    // the bubby comes last
    const b = N.bub = FOLK.benchBubby(); b.room(true, true); b.wear({ bag: true, umbrella: false }); b.pose("stand", 0); B.stand(b, there ? [-239.0, 98.9] : [-239.5, 84], C); if (!there) B.go(b, [[-239.0, 98.9]], 2.2, C); b.feel("away");
    const L = N.L; L.hand = L.hand2 = null; L.look(null); L.pose("stand", 0.3); L.feel("laugh"); if (L.obj.parent !== root && L.obj.parent !== T.town.root) root.add(L.obj); film(true); sits();
    if (there) B.stand(L, [-238.95, 102.3], SEAT); else B.go(L, [[-238.95, 102.3]], 3.4, SEAT); return { tick, look, leave, dispose };
}
/** Mirel: on her half, or, if she came with them, on her feet beside it. (Whoever sets the scene still says where she is after this.) */
function sits() { const M = N.M; mirelTo("none"); N.T.spot.g.add(M.obj); M.obj.visible = true; M.wear({ coat: false, bag: true, bakery: false }); if (N.stand) return void B.stand(M, [-239.35, 103.55], C); M.obj.position.set(SEAT[0], G, SEAT[1]); M.obj.rotation.set(0, PI / 2, 0); M.pose("bench", 0); }
const film = on => { document.body.classList.toggle("sm-film", on); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = on ? "0" : ""; };

// ── every frame ──
const HIGH = { gbsees: 1, gbhigh: 1 }, after = (t, fn) => N.later.push({ t, fn }), wait = t => new Promise(r => after(t, r)), shot = (n, sec = 0) => { B.aim(N, n, sec); N.women.nearN = HIGH[n] ? Math.min(10, N.most) : N.most; N.women.simple = HIGH[n] ? 9 : 14; };          // (from above one sees hats)
let tick = function (dt) {
    const n = N, says = talk.speaking(); n.t += dt; if (n.t < 0.5) for (const f of [n.L, ...n.names]) f.hand = f.hand2 = null; for (const q of [...n.later]) if ((q.t -= dt) <= 0) { n.later.splice(n.later.indexOf(q), 1); q.fn(); if (N !== n) return; }
    if (n.goes) n.away = cl(n.away + dt / 26); n.band.away && n.band.away(ease(n.away)); if (n.away >= 1 && !n.quiet_) { n.quiet_ = true; n.band.stop(1.5); } if (!n.quiet_) n.band.update(dt);
    for (const d of n.d) { if (d.out || !d.way) continue; if (d.wait > 0) { d.wait -= dt; continue; } const w = d.way[0], dx = w[0] - d.x, dz = w[1] - d.z, l = Math.hypot(dx, dz), last = d.way.length === 1 && !d.gone, v = last ? Math.min(d.v, 0.5 + l * 2.6) : d.v, s = Math.min(l, v * dt); if (l > 1e-3) { d.x += dx / l * s; d.z += dz / l * s; d.h += wrap(Math.atan2(dx, dz) - d.h) * tau(dt, 7); } d.now = v; if (l < (last ? 0.06 : 0.7)) { d.way.shift(); if (!d.way.length) { d.way = null; d.now = 0; if (d.gone) d.out = true; else d.on = true; } } }
    if (n.dance) dancing(dt); const M = n.M; if (n.phase === "car") M.update(dt, { sit: true, talk: says === "mirel" }); else M.update(dt, { walk: n.dance ? 0 : B.walk(M, dt), talk: says === "mirel" });
    for (const f of n.names) if (f.obj.visible) { f.squeeze = 0.5 + 0.5 * Math.sin(n.band.beat() * PI / 2); f.update(dt, { walk: B.walk(f, dt), talk: says === f.name_ }); } const b = n.bub; if (b.obj.visible) b.update(dt, { walk: B.walk(b, dt) }); const w = B.walk(n.L, dt); n.L.update(dt, n.phase === "car" ? { sit: true, talk: says === "lulu" } : { walk: w, talk: says === "lulu" });
    if (n.paper) n.paper.tick(dt); n.T.ears.update({ t: n.T.t, v: 0, row: 0, still: 1, rain: n.rain > 0 ? 1 : 0 }); { const c = ctx.car; c.vx = c.vz = c.vF = 0; if (n.phase !== "car") { c.obj.visible = false; c.pos.x = wx(C[0] + 2, C[1]); c.pos.z = wz(C[0] + 2, C[1]); } } A.updateEngine(0, 0, 0, 0, false, false); hush();
}
function hush() { if (N.t < (N.swept || 0)) return; N.swept = N.t + 0.5; if (ctx.traffic) ctx.traffic.clear(); for (const p of ctx.town.debug.LIFE.people) { const q = toLocal(p.p.obj.position.x, p.p.obj.position.z, {}); if (Math.abs(q.x - C[0]) < 30 && Math.abs(q.z - C[1]) < 80) p.p.obj.visible = false; } }
const _L = new V3(), _R = new V3(), _o = {};
/** Whoever has arrived claps, steps from foot to foot, looks at the two of them; whoever comes or goes swings her arms, or waves. */
function crowd(cam) {
    const W_ = N.women, at = toLocal(cam.position.x, cam.position.z, {}); W_.begin(cam); const b = N.band.beat(); for (const d of N.d) {
        if (d.out || d.gone && d.z < 50 || Math.hypot(d.x - at.x, d.z - at.z) < 1.15 && cam.position.y < 2.6) continue; const y = street(d.x) ? 0.02 : G; _o.glow = 0; _o.tilt = 0; _o.ground = y; _o.twist = 0; _o.hop = 0; _o.L = _o.R = null; _o.v = 0; _o.ph = b * 0.5 + (d.k % 2) * 0.5;
        if (d.way && !(d.wait > 0)) { _o.v = d.now || 0; _o.ph = d.gone ? N.t * 1.1 + rnd(d.k) : b; if (d.gone && rnd(d.k + 17) > 0.86) { const c = Math.cos(d.h), s = Math.sin(d.h), a = Math.sin(N.t * 6 + d.k) * 0.08; _R.set(d.x - c * (0.26 + a) + s * 0.1, y + 1.52, d.z + s * (0.26 + a) + c * 0.1); _o.R = _R; } }
        else { const quiet = N.calm || 0, wv = waved(Math.hypot(d.x - GB.mid[0], d.z - GB.mid[1])), up = Math.max(N.cheer || 0, wv), m = N.M.obj.position, aim_ = Math.atan2(m.x - d.x, m.z - d.z), hp = 0.07 * Math.max(0, Math.sin(b * PI + d.k * 0.7)) * (1 - quiet) + (N.cheer || 0) * 0.22 * Math.abs(Math.sin(N.t * 7 + d.k)) + wv * 0.24; d.h += wrap(aim_ - d.h) * 0.08; _o.hop = hp; const c = Math.cos(d.h), s = Math.sin(d.h), cp = Math.abs(Math.sin(b * PI)) * 0.15, T0 = (x, h, z, o) => o.set(d.x + c * x + s * z, y + h + hp, d.z - s * x + c * z), hi = lerp(1.06 + 0.1 * rnd(d.k), 1.62, up); if (quiet < 0.95) { T0(0.03 + cp + up * 0.2, hi, 0.25, _L); T0(-0.03 - cp - up * 0.2, hi, 0.25, _R); if (quiet > 0.01) { T0(0.14, 0.86, 0.14, _v); _L.lerp(_v, quiet); T0(-0.14, 0.86, 0.14, _v); _R.lerp(_v, quiet); } _o.L = _L; _o.R = _R; } }
        W_.put(d.k, d.x, y, d.z, d.h, _o);
    }
    if (W_.glows) W_.glows.material.uniforms.h.value = ctx.renderer.domElement.height; W_.end();
}
const _v = new V3();
function look(dt, cam) { if (!N) return; B.picture(N, dt, cam); if (N.paper) N.paper.past(cam); crowd(cam); inView(cam); }
const _f = new THREE.Frustum(), _pm = new THREE.Matrix4(), _s = new THREE.Sphere();
/** Those with a name are the dearest to draw: only whoever is in the picture (and a good way round it, for the shadows). */
function inView(cam) { cam.updateMatrixWorld(); _f.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix, _v3.copy(cam.matrixWorld).invert())); for (const f of [...N.names, N.bub]) { f.obj.getWorldPosition(_s.center); _s.center.y += 0.8; _s.radius = 1.7; const on = _f.intersectsSphere(_s); f.bodyMesh.visible = f.faceMesh.visible = on; f.faceMesh.castShadow = false; f.bodyMesh.castShadow = Math.hypot(f.obj.position.x - C[0], f.obj.position.z - C[1]) < 2.9; } }
const _v3 = new THREE.Matrix4();
/** So many of them (0 … 1) have set off by now: those farthest out first, and those in front of the houses, so that one sees it. */
export function leave(part) { if (!N) return; const far = d => d.slot.r + rnd(d.k) * 5 + (d.slot.x > -237.2 ? 4 : 0), q = N.q || (N.q = [...N.d].sort((a, b) => far(b) - far(a))), to = Math.round(q.length * cl(part)); N.goes = true; const first = N.goers; for (; N.goers < to; N.goers++) { const d = q[N.goers]; d.gone = true; d.way = off(d); d.v = GB.go * (0.85 + 0.4 * rnd(d.k)); d.wait = (N.goers - first) / Math.max(1, to - first) * 3.2 + rnd(d.k + 2); } }

/** Nobody at all any more. */
function gone() { for (const d of N.d) d.out = true; for (const f of [...N.names, N.bub]) { f.go = null; f.obj.visible = false; } }

// ── what they do ──
/** Once round with the bride, then Lulu (duo), and then she lets go of her: round by herself, for seven beats just as she is, her face to the bench she got up from, and once more round. */
function dancing(dt) {
    const D = N.dance, M = N.M, r = N.folk.bride, b = N.band.beat() - D.b0, [mx, mz] = GB.mid; D.t += dt; if (b < 0) return; const put = (f, a, q, h) => { f.obj.position.set(mx + Math.cos(a) * q, G, mz + Math.sin(a) * q); f.obj.rotation.y = h; };
    const hop = Math.abs(Math.sin(b * PI)) * 0.035; if (b < WITH) { const a = D.a0 + b / 8 * PI * 2, q = lerp(0.52, 0.42, ease(b)); put(M, a, q, Math.atan2(-Math.cos(a), -Math.sin(a))); if (r) put(r, a + PI, q, Math.atan2(Math.cos(a), Math.sin(a))); M.obj.position.y += hop; if (r) { r.obj.position.y += hop; const h = M.obj.rotation.y, w = ease(b * 2) * ease((8 - b) * 3), p = (e, left) => { const x = mx - Math.cos(h) * 0.11 * e, z = mz + Math.sin(h) * 0.11 * e; return { x: wx(x, z), y: G + 0.97 + hop, z: wz(x, z), w, left }; }; M.hand = p(1, false); M.hand2 = p(-1, true); r.hand = p(-1, false); r.hand2 = p(1, true); } return; }
    if (!D.two) { D.two = true; M.hand = M.hand2 = null; if (r) { r.hand = r.hand2 = null; r.pose("clap", 0.4); B.go(r, [PLACE.bride], 1.6, C); } N.cheer_ = 0.35; begins(D); if (D.res8) D.res8(); }
    if (b < WITH + DUO) return duo(dt, b - WITH);
    if (!D.alone) { D.alone = true; ends(); M.pose("dance", 0.35); N.cheer_ = 1; if (D.res9) D.res9(); }
    const u = b - WITH - DUO, a = D.a0 + u / 16 * PI * 2; const spin = PI * 0.5, to = -PI / 2 + PI * 8, h = u < 7 ? to - (7 - u) * spin * ease((7 - u) / 3 + 0.4) : u < 14 ? to + Math.sin((u - 7) * PI / 2) * 0.30 : to + ease((u - 14) / 2) * PI * 2; put(M, a, 0.24 * ease(u / 2) * (1 - ease((u - 5) / 2)), h); M.obj.position.y += hop * 1.6; if (u >= OWN) { N.dance = null; D.res(); }
}
/** AND NOW LULU. Mirel holds a hand out, and the two of them go round, Lulu's fingers in hers and the bag between them. ✋: on the next beat both of them hop, then Lulu turns round once, then the bag goes up and Mirel claps, and the whole bench answers, from the inside out; right on the beat it answers louder.
 *  The stick: which way round, and how fast. Whoever does nothing is led: after four beats Mirel does it. Nothing is asked for, nothing can go wrong. */
const MOVES = ["hop", "turn", "clap"];
function begins(D) { const L = N.L, M = N.M; D.x0 = [L.obj.position.x, L.obj.position.z]; D.h0 = L.obj.rotation.y; D.a = D.a0; D.w = 1; D.n = 0; D.last = 0; D.move = null; M.now_ = L.now_ = ""; M.pose("holdout", 0.25); M.look(face(L)); L.look(face(M)); L.go = null; film(false); input.stick2d = true; document.body.classList.add("lulu-interior"); N.duo = true; input.pressed.interact = input.pressed.confirm = false; }
function ends() { const L = N.L, M = N.M; M.hand = M.hand2 = L.hand = L.hand2 = null; M.look(null); L.pose("holdbag", 0.2); B.stand(L, [-239.42, 101.72], [GB.mid[0], GB.mid[1]]); L.look(face(M)); letgo(); film(true); }
const letgo = () => { N.duo = false; input.stick2d = false; document.body.classList.remove("lulu-interior"); };
function duo(dt, b) {
    const D = N.dance, M = N.M, L = N.L, [mx, mz] = GB.mid, x = input.moveX || 0, k = ease(b / 2.4), beat = N.band.beat(), use = input.pressed.interact || input.pressed.confirm;
    // (the stick turns the two of them; let go, and it goes on the way it went)
    if (Math.abs(x) > 0.3) D.to = Math.sign(x) * (1 + 0.8 * Math.abs(x)); else D.to = Math.sign(D.to || 1); D.w = lerp(D.w, D.to, tau(dt, 3)); D.a += D.w * PI * 2 / 8 * dt / BEAT * ease(b / 3) * ease((DUO - b) * 0.8 + 0.2);
    if (use && b > 1.2 && b < DUO - 2.2) { input.pressed.interact = false; const off = Math.abs(beat - Math.round(beat)) * BEAT; D.ask = { good: off < 0.13 }; rumble(0.3, 0.3, 40); }
    const n = Math.floor(b); if (n !== D.beat) { D.beat = n; const free = !D.move || b - D.move.b >= 1.98; if (free && b > 1.9 && b < DUO - 2.1 && (D.ask || n - D.last >= 4)) { const own = !!D.ask; D.move = { id: MOVES[D.n++ % 3], b: n, good: own && D.ask.good, own }; D.ask = null; D.last = n; answers(D.move); } }
    const m = D.move && b - D.move.b < 2 ? D.move : null, id = m ? m.id : "", u = m ? cl((b - m.b) / 2) : 0, up = m ? Math.sin(PI * u) : 0, hold = b < 1.6 ? 0 : m && id !== "hop" ? 1 - ease(u * 8) * ease((1 - u) * 8) : 1, step = Math.abs(Math.sin(b * PI)) * 0.03;
    const pose = (f, p) => { if (f.now_ !== p) { f.now_ = p; f.pose(p, 0.18); } }; if (b > 1.6) { pose(M, id === "clap" || id === "turn" ? "clap" : "hands"); pose(L, id === "turn" ? "holdbag" : id === "clap" ? "cheer" : "dance"); }
    const q = 0.375 + (id && id !== "hop" ? 0.17 * up : 0), at = (f, a, h, w) => { const px = mx + Math.cos(a) * q, pz = mz + Math.sin(a) * q; f.obj.position.set(w ? lerp(w[0], px, k) : px, G + step + (m ? (id === "hop" ? 0.17 : 0.07) * Math.abs(Math.sin(PI * 2 * u)) : 0), w ? lerp(w[1], pz, k) : pz); f.obj.rotation.y = w ? D.h0 + wrap(h - D.h0) * k : h; };
    at(M, D.a, Math.atan2(-Math.cos(D.a), -Math.sin(D.a))); at(L, D.a + PI, Math.atan2(Math.cos(D.a), Math.sin(D.a)) + (id === "turn" ? PI * 2 * ease(u) : 0), D.x0);
    // (four hands on two handles: the bag hangs between them and swings)
    const h = M.obj.rotation.y, w = hold * ease((b - 1.6) * 1.5), y = G + 1.0 + step + (id === "hop" ? 0.42 * up : 0), p = (e, left) => { const gx = mx - Math.cos(h) * 0.12 * e, gz = mz + Math.sin(h) * 0.12 * e; return { x: wx(gx, gz), y, z: wz(gx, gz), w, left }; };
    if (w > 0.01) { M.hand = p(1, false); M.hand2 = p(-1, true); L.hand = p(-1, false); L.hand2 = p(1, true); } else M.hand = M.hand2 = L.hand = L.hand2 = null;
}
/** What the two of them do goes out through everybody, row after row. */
function answers(m) { N.wave = { t: N.t, k: m.good ? 1 : m.own ? 0.72 : 0.5 }; const good = m.good; if (!hear("ring.hop", good)) { if (good) { tone(98, 0.16, "sine", 0.28, 46); noise(0.07, 0.16, 1700); } else noise(0.05, 0.07, 1100); } if (m.own) { rumble(good ? 0.7 : 0.35, 0.4, good ? 120 : 60); after(0.28, () => { hear("ring.cheer", good ? 0.8 : 0.45, 0); }); } (N.moves = N.moves || []).push([m.id, m.own, good]); }
/** How far up the wave has them, r metres from the middle: 0 … 1 … 0 */
const waved = r => { const w = N.wave; if (!w) return 0; const u = (N.t - w.t - Math.max(0, r - 2) * 0.075) / 0.75; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) * w.k; };
addTouchButton({ id: "gbHop", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!N && !!N.duo });
/** Bits of paper over the two of them; they come down slowly and stay on the path. */
function paper(n = 260) {
    const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.045), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), col = ["#f2c14e", "#e58c9c", "#fff6e2", "#74aed0", "#b23a4c", "#8fd0a8"].map(c => new THREE.Color(c).multiplyScalar(0.75)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), one = new V3(1, 1, 1), B_ = []; g.frustumCulled = false; g.name = "gbPaper";
    for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i + 0.5)) * 4.2; let x = GB.mid[0] - 0.4 + Math.cos(a) * r, z = GB.mid[1] + Math.sin(a) * r * 1.3; B_.push({ x, z, y: 3.4 + rnd(i + 9) * 3.2, v: 0.75 + rnd(i + 3) * 0.5, s: rnd(i + 6) * 6, to: (street(x) ? 0.03 : G + 0.012) + rnd(i + 4) * 0.004 }); g.setColorAt(i, col[i % 6]); } N.root.add(g); let t = 0, done = false;
    return { g, tick(dt) { if (done) return; t += dt; done = true; B_.forEach((b, i) => { const y = Math.max(b.to, b.y - b.v * t), air = y > b.to; if (air) done = false; e.set(air ? t * 3 + b.s : -PI / 2, air ? b.s + t * 2 : 0, air ? 0 : b.s, "YXZ"); if (!air) e.set(-PI / 2, b.s, 0, "YXZ"); m.compose(p.set(b.x + (air ? Math.sin(t * 1.7 + b.s) * 0.12 : Math.sin(b.s) * 0.12), y, b.z), q.setFromEuler(e), one); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; }, done() { t = 99; this.tick(0); }, /** None of it right before the lens. */ past(cam) { const c = K.now().town.root.worldToLocal(p.copy(cam.position)); let n_ = 0; for (let i = 0; i < n; i++) { g.getMatrixAt(i, m); const e = m.elements; if (Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z) < 0.85) { e[13] = -9; g.setMatrixAt(i, m); n_++; } } if (n_) g.instanceMatrix.needsUpdate = true; }, free() { g.removeFromParent(); g.geometry.dispose(); g.material.dispose(); g.dispose(); } };
}
/** Mirel's handbag, in Lulu's two hands. */
function bagOver() { N.L.pose("holdbag", 0); N.bag = N.M.giveBag(); N.L.carry(N.bag); }
const LEAVES = { cousin: 0.30, aunt: 0.62, accordion: 0.86, bride: 1 };
export const ACT = {
    /** Whatever was there before, here they are. */
    gbset: () => { sits(); shot("gbsees"); },
    gbshot: (n, sec) => shot(n, sec || 0),
    gblooks: on => { N.M.look(on ? face(N.L) : null); N.L.look(face(N.M)); },
    /** She was in the chain with them, and now she sits down. */
    gbsitdown: async () => { const M = N.M; shot("gbsit"); M.look(null); await B.go(M, [B.AT.front], 1.0, [SEAT[0] + 2, SEAT[1]]); cue("bench.sit", () => { }); await M.settle(1.3); M.obj.position.set(SEAT[0], G, SEAT[1]); N.stand = false; },
    gbbride: async () => { const r = N.folk.bride; B.go(N.L, [[-239.2, 101.35]], 1.3, SEAT); shot("gbbride"); r.look(face(N.M)); await B.go(r, [[-238.85, 103.15]], 1.5, SEAT); r.pose("holdout", 0.3); N.M.look(face(r)); await wait(0.3); },
    /** Up, and the bag goes to Lulu. */
    gbbag: async () => { const M = N.M, L = N.L; M.look(face(L)); B.go(N.folk.bride, [[-238.0, 104.0]], 1.2, C); B.go(L, [[-239.15, 102.0]], 1.2, [-239.3, 103]); shot("gbbag"); await M.rise(1.0); await B.go(M, [[-239.35, 102.95]], 1.0, [-239.15, 102.0]); M.pose("givebag", 0.4); await wait(0.6); bagOver(); cue("late.pat", () => { }); M.pose("stand", 0.4); await wait(0.7); },
    /** With the bride, with Lulu, by herself. */
    gbdance: async () => {
        const M = N.M, r = N.folk.bride, L = N.L, b = N.band.beat(); M.look(null); r.look(null); B.stand(L, [-239.42, 101.72], [GB.mid[0], GB.mid[1]]); L.look(face(M)); L.feel("laugh"); M.feel("nineteen"); M.go = r.go = null; M.pose("hands", 0.3); const q = { ...r.def.poses.dance, live: null }; r.def.poses.gbhands = r.def.poses.gbhands || { ...q, L: { h: [0.10, 0.98, 0.36], e: [1, -0.8, -0.2], f: [-0.1, 0, 1], p: [0, 1, 0], g: 0.4 }, R: { h: [-0.10, 0.98, 0.36], e: [-1, -0.8, -0.2], f: [0.1, 0, 1], p: [0, 1, 0], g: 0.4 } }; r.pose("gbhands", 0.3); shot("gbover");
        const b0 = Math.ceil(b / 4) * 4, D = N.dance = { t: 0, b0, a0: PI, res: null }; const end = new Promise(res => { D.res = res; }), own = new Promise(res => { D.res9 = res; }); await new Promise(res => { D.res8 = res; }); shot("gbduo", 0.9); await own; shot("gbhigh"); N.paper = paper(); after(7 * BEAT, () => { if (N && N.dance) shot("gbface"); }); await end; N.cheer_ = 0;
    },
    gbsits: async () => { const M = N.M; M.pose("stand", 0.3); shot("gbpuff"); await B.go(M, [B.AT.front], 1.2, [SEAT[0] + 2, SEAT[1]]); await M.settle(1.0); M.obj.position.set(SEAT[0], G, SEAT[1]); M.pose("benchPuff", 0.4); M.feel("laugh"); M.look(face(N.L)); B.stand(N.L, [-239.35, 101.35], SEAT); await wait(1.6); },
    /** One of them comes up to say it. */
    gbsays: async who => { const f = N.folk[who]; if (N.name !== "gbgoing") shot("gbgoing"); if (!f) return; f.pose("stand", 0.3); f.look(face(N.M)); f.feel("smile"); N.M.look(face(f)); await B.go(f, [[-238.75, 102.95]], 2.1, SEAT); },
    gbgoes: who => { const f = N.folk[who]; leave(LEAVES[who]); if (f) f.look(null), B.go(f, [[-238.7, 100.6], [-239.4, 92], [-239.8, 60], [-239.8, 30]], 1.9).then(() => { f.obj.visible = false; }); const k = N.folk[{ aunt: "knee", accordion: "guest" }[who]]; if (k) { B.go(k, [[-238.2, 101], [-239.0, 92], [-239.6, 30]], 1.6).then(() => { k.obj.visible = false; }); } after(0.8, () => { if (N) N.M.look(null); }); },
    /** The last of them. She stands there; she can't look at her; she goes after the others. */
    gbbubby: async () => { const b = N.bub; N.calm_ = 1; shot("gbbubby"); N.L.feel(SORRY); N.M.feel(WONDER); b.pose("stand", 0); await B.go(b, [[-238.6, 101.2]], 0.9, SEAT); b.look(null); N.M.look(face(b)); await wait(1.9); N.M.look(null); await Promise.race([B.go(b, [[-239.5, 96], [-239.8, 60]], 0.95), wait(2.6)]); },
    /** The two of them, and the mall. The singing goes away, and then the first drops. */
    gbempty: async () => { shot("gbempty"); const L = N.L; L.look(null); N.M.look(null); N.M.pose("benchRain", 0.8); await wait(4.6); const D = ctx.atmos.debug; D.weather("rain", 0.16); N.rain = 0.01; await wait(3.4); },
    gbback: async () => { gone(); shot("gbnear"); const L = N.L, M = N.M; L.feel(SORRY); M.feel(WONDER); L.look(face(M)); B.stand(L, [-239.65, 102.1], SEAT); await wait(0.5); },
    /** There it is again. */
    gbgive: async () => { const M = N.M, L = N.L; M.look(face(L)); await wait(0.3); L.carry(null); N.bag.removeFromParent(); L.pose("stand", 0.4); M.wear({ bag: true }); M.pose("benchClasp", 0.6); await wait(0.5); M.look(null); cue("late.clasp", () => { }); after(2.0, () => { if (N) { cue("late.clasp", null, false); N.M.pose("benchRain", 0.8); N.M.look(K.V(...THERE, new V3())); N.L.look(K.V(...THERE, new V3())); } }); },
    gbtitle: () => { cue("late.clasp", null, false); shot("gbtitle"); return CARD.show(TITLE, { big: true, fade: 1.1, stay: 7.2 }); },
    gbcar: () => { const M = N.M, L = N.L, c = ctx.car; facts().came = facts().came || "back"; N.phase = "car"; c.obj.visible = true; c.place(wx(128.2, -59.55), wz(128.2, -59.55), wH(-PI / 2)); c.syncObject && c.syncObject(); for (const f of N.names) f.obj.visible = false; N.bub.obj.visible = false; M.look(null); M.soaked(true); L.soaked && L.soaked(true); c.showDriver(true); L.pose("stand", 0); L.drive(c); mirelTo("car"); shot("gbcar"); cue("bench.door", () => A.sfxCarDoor("shut")); ctx.atmos.debug.weather("rain", 0.5); },
};
export const COND = { gbthere: () => !!N && N.d.filter(d => d.on).length > N.d.length * 0.7, gbalone: () => !!N && N.came, gbback: () => { if (facts().came !== "with") facts().came = "back"; return true; } };
const S = SEAT[1], SHOT = {
    // from across the street, over everybody's heads: one bench
    gbsees: { t: [[-230.6, 6.6, 103.4], [-239.4, 0.4, 102.3], 66], w: [[-231.2, 5.2, 103.4], [-239.4, 0.7, 102.3], 52], to: { t: [[-231.4, 5.8, 103.2], [-239.6, 0.6, 102.5], 58], w: [[-232.0, 4.5, 103.2], [-239.6, 0.8, 102.5], 45] }, sec: 8 },
    gbmirel: { t: [[-238.75, 1.24, 104.35], [-240.36, 1.02, 103.0], 40], w: [[-238.7, 1.22, 104.35], [-240.36, 1.02, 102.9], 30] },
    gbsit: { t: [[-238.45, 1.34, 106.1], [-239.85, 0.98, 102.9], 50], w: [[-238.4, 1.32, 105.8], [-239.7, 1.0, 102.8], 38] },
    gblulu: { t: [[-240.55, 1.42, 103.95], [-238.7, 1.40, 102.05], 50], w: [[-240.6, 1.42, 104.0], [-238.6, 1.38, 102.1], 38] },
    gbbride: { t: [[-239.35, 1.5, 106.6], [-239.85, 1.05, 102.9], 56], w: [[-239.4, 1.45, 105.9], [-239.6, 1.05, 102.9], 40] },
    gbbag: { t: [[-236.65, 1.42, 102.75], [-239.3, 1.06, 102.55], 56], w: [[-236.9, 1.4, 102.7], [-239.3, 1.1, 102.5], 36] },
    // past Lulu, who holds the bag
    gbover: { t: [[-240.95, 1.66, 101.6], [-238.45, 0.98, 102.55], 60], w: [[-241.0, 1.6, 101.6], [-238.45, 1.02, 102.65], 46], to: { t: [[-240.95, 1.6, 101.7], [-238.45, 1.0, 102.55], 57], w: [[-240.95, 1.54, 101.7], [-238.45, 1.02, 102.65], 42] }, sec: 4 },
    // from behind the bench: the two of them, and in front of them everybody
    gbduo: { t: [[-241.75, 2.05, 103.2], [-238.45, 1.14, 102.75], 58], w: [[-241.3, 1.8, 103.4], [-238.45, 1.05, 102.75], 42], to: { t: [[-241.7, 1.85, 102.2], [-238.45, 1.18, 102.75], 52], w: [[-241.2, 1.65, 102.0], [-238.45, 1.1, 102.75], 39] }, sec: 11 },
    // from above: a small green one, and everybody round her
    gbhigh: { t: [[-232.0, 5.4, 102.5], [-238.6, 0.6, 102.75], 56], w: [[-232.4, 5.6, 102.4], [-238.7, 0.4, 102.75], 44], to: { t: [[-232.6, 4.9, 103.1], [-238.5, 0.75, 102.75], 40], w: [[-233.0, 5.0, 103.1], [-238.6, 0.6, 102.75], 32] }, sec: 4 },
    // from her own place on the bench: she's nineteen
    gbface: { t: [[-240.2, 1.16, 102.95], [-238.45, 1.0, 102.75], 56], w: [[-240.25, 1.12, 102.95], [-238.45, 1.03, 102.75], 38], to: { t: [[-240.05, 1.16, 102.9], [-238.45, 1.03, 102.75], 52], w: [[-240.05, 1.12, 102.9], [-238.45, 1.05, 102.75], 35] }, sec: 4 },
    gbpuff: { t: [[-238.3, 1.28, 104.55], [-240.2, 0.98, 102.98], 50], w: [[-238.2, 1.26, 104.6], [-240.1, 1.0, 102.6], 36] },
    gbgoing: { t: [[-241.5, 1.72, 103.7], [-238.9, 1.2, 102.75], 55], w: [[-241.6, 1.78, 103.65], [-238.7, 1.1, 102.55], 42], to: { t: [[-241.65, 1.76, 103.75], [-238.9, 1.2, 102.72], 57], w: [[-241.75, 1.8, 103.72], [-238.7, 1.1, 102.5], 44] }, sec: 20 },
    gbbubby: { t: [[-238.6, 1.3, 106.9], [-239.7, 1.1, 102.0], 50], w: [[-239.0, 1.38, 106.0], [-239.4, 1.05, 101.0], 38] },
    gbempty: { t: [[-238.45, 1.2, 107.4], [-239.8, 1.1, 102.3], 43], w: [[-237.6, 1.4, 106.4], [-239.8, 1.0, 102.4], 32], to: { t: [[-238.5, 1.3, 108.7], [-239.75, 1.15, 102.2], 44], w: [[-237.75, 1.45, 107.1], [-239.75, 1.05, 102.3], 36] }, sec: 9 },
    gbnear: { t: [[-238.35, 1.34, 105.55], [-239.99, 1.0, 102.82], 64], w: [[-238.5, 1.32, 105.2], [-239.95, 1.04, 102.7], 36], to: { t: [[-238.45, 1.3, 105.4], [-240.01, 1.0, 102.82], 62], w: [[-238.65, 1.28, 105.0], [-239.98, 1.04, 102.7], 33] }, sec: 16 },
    gbtitle: { t: [[-239.6, 1.05, 111.6], [-239.0, 1.45, 102.2], 62], w: [[-239.6, 0.95, 110.4], [-238.6, 1.35, 102.2], 44], to: { t: [[-239.6, 1.1, 112.6], [-239.0, 1.45, 102.2], 62], w: [[-239.6, 1.0, 111.4], [-238.6, 1.35, 102.2], 44] }, sec: 9 },
    gbcar: { t: [[124.6, 1.62, -60.6], [128.0, 1.26, -59.66], 47], w: [[124.4, 1.6, -60.7], [128.1, 1.10, -59.5], 34] },
};
/** One of them after the other, and nobody has done anything wrong. */
const goes = (who, line, more = 0.5) => [["do", "gbsays", who], line, ["go", "gbgoes", who], more];
export const BEATS = [
    { id: "chain", from: { place: "rgbench", mirel: "none" }, enter: "gbset", steps: [2.8, ["until", "gbthere"],
        ["if", "gbalone", [["do", "gblooks", true], ["do", "gbshot", "gbmirel"], 0.9, "broughtpeople", ["do", "gbshot", "gblulu"], 0.5, "ibrought", 0.9], [["go", "gbsitdown"], 0.4, "havetosit", 2.0]],
        ["do", "gbbride"], "comecome", ["do", "gbshot", "gbmirel"], 0.8, "holdmybag", ["do", "gbbag"], ["do", "gbdance"], ["do", "gbsits"],
        ...goes("cousin", "wheremother"), ...goes("aunt", "cuttingcake", 0.7), ...goes("accordion", "payinside", 0.8), ...goes("bride", "comebackfor", 1.6), ["do", "gbbubby"], ["do", "gbempty"],
        ["do", "gbback"], "yourbag", ["do", "gbgive"], 2.2, "usedtothink", 1.2, ["do", "gblooks", true], "nicepeople", 2.0, "theysaidfive", 1.8, ["do", "gbtitle"], ["do", "gbcar"], 1.0, "cityhallplease", 1.6, ["beat", "end"]] },
];
// (up and down by themselves: how they cheer, how they stop clapping)
const tick0 = tick; tick = function (dt) { if (N) { N.cheer = lerp(N.cheer || 0, N.cheer_ || 0, tau(dt, 2.5)); N.calm = lerp(N.calm || 0, N.calm_ || 0, tau(dt, 1.5)); } return tick0(dt); };
function dispose() { const n = N; N = null; if (!n) return; if (n.duo) { input.stick2d = false; document.body.classList.remove("lulu-interior"); } film(false); CARD.clear(); n.L.carry && n.L.carry(null); if (n.bag) n.bag.removeFromParent(); n.L.soaked && n.L.soaked(false); if (n.paper) n.paper.free(); for (const f of [n.bub, ...(n.mine || [])]) { if (f.own) f.own.dispose(); f.obj.removeFromParent(); } const M = n.M; M.wear({ coat: true, bag: true }); M.soaked(false); M.pose5(false); M.obj.removeFromParent(); ctx.car.obj.visible = true; ctx.car.showDriver(true); world.mode = "none"; }

/** Out of nothing: they're all there already. */
export function make(W) {
    const p = K.make(W, { sky: "night", weather: ["clear", 1], night: true, parked: true, clear: pc => Math.abs(pc.z + 59.6) < 1 && pc.x > 106 && pc.x < 141 }), T = K.now(), low = ctx.gfx && ctx.gfx.tier === "low", root = new THREE.Group(); T.town.root.add(root); K.solids(true); T.radio = null; T.toot = T.ans = null;
    const L = T.lulu; L.leave(); L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; root.add(L.obj); L.confetti(true); const n = low ? 200 : 395, women = new Crowd({ n: n + 4, near: low ? 10 : 22, shadow: !low }); root.add(women.group); T.spot.her.obj.visible = false; const lamp = lamps(T.town.root, T.spot);
    const folk = { bride: FOLK.bride(), aunt: FOLK.aunt(), knee: FOLK.knee(), cousin: FOLK.cousin() }, bd = realBand(); bd.start(); bd.hands(400); bd.at("street"); { const q = lamp.light; q.position.set(-240.3, 2.95, C[1] - 1.1); q.intensity = 6; q.color.set("#fff1d6"); q.distance = 16; } ctx.atmos.headlights(0);
    const line = Array.from({ length: n }, (_, k) => ({ k, x: C[0], y: G, z: 60, h: 0 })); W.mode = "none"; const g = gather({ W, root, women, folk, lulu: L, line, band: bd, tier: ctx.gfx && ctx.gfx.tier }, true);
    T.guest = { tick: dt => g.tick(dt), look: g.look, controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); return true; }, dispose() { g.dispose(); bd.stop(); women.dispose(); lamp.free(); for (const k in folk) { if (folk[k].own) folk[k].own.dispose(); folk[k].obj.removeFromParent(); } root.removeFromParent(); } }; return p;
}
export const PLACES = { rgbench: { need, make } };
