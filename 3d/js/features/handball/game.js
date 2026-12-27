// features/handball/game.js — 🧱 the play at the wall. One ball, one last word: every hit, serve and point raises G.q, and the higher count wins on every
// screen (the smaller uid at a tie). A hit is six numbers (rules.js); whose turn it is, that one's own screen says whether she got it.
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { spawnPerson, GESTURES } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { saveSoon } from "../../core/save.js";
import { tone } from "../interiors/fx.js";
import { WALL } from "../chopper/data.js";
import { ORIGIN } from "../manhattan/data.js";
import { S as SAVE, holy } from "./index.js";
import * as R from "./rules.js";

const { hypot, min, max, abs, sin, random, round } = Math, C = R.C, X0 = ORIGIN.x + WALL.x, Z0 = ORIGIN.z + WALL.z, FLOOR = 0.06, REST = { x: 1.6, z: 6.2 }, STAND = { x: 5.4, z: 7.4 };
/** mode: "rest" (the ball lies there / waits for the serve) · "air". g: the game (rules.js › game) | null. h: whose screen runs Faigy. */
export const G = { on: false, mode: "rest", l: null, fl: null, q: 0, author: "", g: null, h: "", swing: 0, npc: null, wait: 0, over: 0, out: 0, told: false, force: { hour: null, side: null } };
export const ME = () => (ctx.party && ctx.party.active && ctx.party.uid) || "me";
const FAIGY = "faigy", HOURS = [9, 21];
const L = {
    name: "Faigy", hi: ["This wall? This wall raised me.", "You hit it, it comes back. Like my sister-in-law."], start: ["To seven. Serve. I'm yawning already.", "To seven. Mind the wall, it's harder than you."],
    point: ["Too slow, sweetheart!", "It bounces ONCE!", "That one had your name on it. You didn't come."], hers: ["Lucky wall.", "Okay! She has a hand!", "I was looking at a boat."], win: ["Seven! Next!", "Seven. Put some ice on it."], lose: ["Seven?! Best of three. Best of nine.", "Fine. FINE. The wall likes you."], left: ["Sure, go. The wall's not going anywhere."],
    solo: ["{n} in a row!", "{n}! My hand is a tomato."], few: ["Again. That was a warm-up.", "The wall wins this one."], best: ["{n}! That's my best ever!"], mine: ["MINE!", "Ha! Fetch!"], lost: ["I had it. I almost had it."],
};
const her = () => ctx.foot && ctx.foot.person, say = (o, t, s = 2.2) => { if (o && t && ctx.foot.say) ctx.foot.say(o, t, s); }, sayHer = (l, n) => { const p = her(); if (p) say(p.obj, pick(l).replace("{n}", n)); };
const name = () => { try { return String((ctx.accounts && ctx.accounts.name) || (ctx.mp && ctx.mp.name) || "Lulu").slice(0, 12); } catch (e) { return "Lulu"; } };
const hour = () => { if (G.force.hour != null) return G.force.hour; try { const h = ctx.daytime.hourNow(); return h == null ? 12 : h; } catch (e) { return 12; } };
const P_ = { x: 0, z: 0 }, W_ = { x: 0, z: 0 }, me = () => { P_.x = ctx.foot.pos.x - X0; P_.z = ctx.foot.pos.z - Z0; return P_; }, at = (x, z) => { W_.x = X0 + x; W_.z = Z0 + z; return W_; };
const SND = { hit: () => { tone(230, 0.05, "square", 0.07, 130); tone(900, 0.02, "triangle", 0.04); }, wall: () => tone(150, 0.07, "triangle", 0.12, 80), bounce: () => tone(120, 0.06, "sine", 0.09, 70), point: () => { tone(660, 0.09, "square", 0.04); tone(880, 0.12, "square", 0.04, 0, 0.09); } };
const cue = n => { try { SND[n](); } catch (e) { /* no audio */ } };
GESTURES.handSlap = { dur: 0.42, beat: 0.12, fn(k, t, g) { const u = k < 0.3 ? k / 0.3 : 1, w = k < 0.3 ? 0 : (k - 0.3) / 0.7; g.armR = -1.0 - 0.7 * u + 0.9 * w; g.armRz = -0.9 * (1 - w) + 0.7 * w; g.turn = -0.35 * (1 - w) + 0.3 * w; g.lean = 0.14; } };

// ── what is drawn: the ball, its shadow, the ring where it will be met ──
let D = null;
function draw() {
    const flat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), g = new THREE.Group(); g.name = "Handball"; g.position.set(X0, FLOOR, Z0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(C.r, 14, 10), new THREE.MeshStandardMaterial({ color: "#2F8FE8", roughness: 0.55, emissive: "#2F8FE8", emissiveIntensity: 0.25 })), blob = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12).rotateX(-Math.PI / 2), flat("#000000", 0.35)), ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 28).rotateX(-Math.PI / 2), flat("#FFE14F", 0.9));
    ball.castShadow = true; blob.position.y = ring.position.y = 0.045; ring.visible = false; blob.renderOrder = 2; g.add(ball, blob, ring); ctx.scene.add(g); D = { g, ball, blob, ring };
}
function put(x, y, z) { D.ball.position.set(x, y, z); D.blob.position.x = x; D.blob.position.z = z; const s = 1 + min(1.6, y * 0.4); D.blob.scale.set(s, 1, s); }

// ── the last word ──
function tell() { G.q++; G.author = ME(); dirty = true; chip(); }
const act1 = p => { if (p) p.act("handSlap"); };
function send(l, who) { G.l = l; G.fl = R.flight(l); G.mode = "air"; G.told = false; G.swing = 0; if (G.g) R.struck(G.g); mark(); cue("hit"); if (who === ME()) { act1(her()); try { ctx.foot.pose(13); } catch (e) { /* */ } } else if (who === FAIGY && G.npc) { act1(G.npc.p); G.npc.go = null; G.npc.react = R.LOCAL.react; } tell(); }
/** The ring: where the next one meets it. */
function mark() { const m = G.fl && R.meet(G.l), mine = G.g && G.g.p[G.g.i] === ME(); G.meet = m; D.ring.visible = !!(m && mine && !(G.g.w >= 0)); if (m) { D.ring.position.x = m.x; D.ring.position.z = m.z; } }
const live = () => G.on && D && ctx.state === "footRun" && ctx.foot.phase === "walk" && !holy(), going = () => !!(G.g && G.g.w < 0), mine = () => going() && G.g.p.includes(ME()), court = (l, m = 0) => abs(l.x) < C.hw + 3 + m && l.z > -0.5 - m && l.z < C.z1 + 3 + m;

export function serve() {
    if (!going()) { G.g = R.game([ME()], [name()]); G.h = ME(); emit("handball:game", { op: "alone" }); }
    const g = G.g; if (g.p[g.i] !== ME() || G.mode === "air") return false; const l = me(); g.n = 0; send(R.hitAt(l.x + 0.3, 1.0, max(3, l.z), R.clamp(side() * 1.8, -2.6, 2.6), 1.9, R.pace(0)), ME()); return true;
}
/** Where she pushes the ball: the stick, side to side (the camera looks at the wall: her right is −x). */
const side = () => (G.force.side != null ? G.force.side : R.clamp(input.moveX || 0, -1, 1));
export function join(who = ME(), n = name()) { if (G.g && G.g.w < 0 && G.g.p.length === 1 && G.g.p[0] !== who && who !== FAIGY) { const g = G.g; G.g = R.game([g.p[0], who], [g.m[0], n]); } else { G.g = R.game([ME(), who], [name(), n]); G.h = ME(); } G.mode = "rest"; G.fl = null; D.ring.visible = false; tell(); emit("handball:game", { op: "start", who }); }

const spots = [
    { r: 2.6, first: true, short: "HIT", pos() { if (!live() || !mine() || G.mode !== "air") return null; const p = ctx.foot.pos; W_.x = p.x; W_.z = p.z; return court(me(), 1) ? W_ : null; }, label: () => (G.g.p[G.g.i] === ME() ? "🧱 HIT IT!" : "🧱 GET READY"), act() { if (G.g.p[G.g.i] === ME()) G.swing = C.swing; } },
    { r: 30, first: true, short: "SERVE", pos() { if (!live() || G.mode === "air" || !mine() || G.g.p[G.g.i] !== ME() || ctx.time < G.wait || !court(me())) return null; const p = ctx.foot.pos; W_.x = p.x; W_.z = p.z; return W_; }, label: () => "🧱 SERVE", act: () => serve() },
    { r: 2.4, short: "JOIN", pos() { if (!live() || !going() || mine() || G.g.p.length !== 1) return null; const p = ctx.foot.pos; W_.x = p.x; W_.z = p.z; return court(me()) ? W_ : null; }, label: () => `🧱 PLAY ${String(G.g.m[0]).toUpperCase()}`, act: () => join() },
    { r: 2.0, short: "HIT", pos: () => (live() && !going() ? at(D.ball.position.x, D.ball.position.z) : null), label: () => `🧱 HIT THE BALL AT THE WALL${SAVE.best ? ` · best ${SAVE.best}` : ""}`, act: () => serve() },
    { r: 2.3, short: "PLAY", pos: () => (live() && G.npc && (!going() || (mine() && G.g.p.length === 1)) ? G.npc.p.obj.position : null), label: () => `🧱 PLAY ${L.name.toUpperCase()} TO ${C.to}`, act() { G.g = null; join(FAIGY, L.name); say(G.npc.p.obj, pick(L.start), 2.8); } },
];
for (const s of spots) ctx.foot.addSpot(s);

/** The rally is over; said by the screen of whoever let it go (Faigy's: by the one who runs her). */
function done() {
    const g = G.g, dead = G.fl.dead, turn = g.p[g.i], judge = turn === FAIGY ? G.h === ME() : turn === ME(); if (!judge || G.told) return; G.told = true;
    const n = g.n, r = R.point(g, dead); G.mode = "rest"; G.fl = null; D.ring.visible = false; G.wait = ctx.time + 0.9; if (G.npc) { G.npc.go = null; G.npc.serveT = 1.5; }
    if (r === "over") { const hits = max(0, n - 1), best = hits > SAVE.best; if (best) { SAVE.best = hits; saveSoon(); } if (hits >= 5 && ctx.earn && ctx.earn.first) ctx.earn.first("handball", "Your first rally at the wall"); sayHer(best && hits > 4 ? L.best : hits > 4 ? L.solo : L.few, hits); emit("handball:rally", { n: hits, best }); emit("stat", { id: "handballRallies", n: 1 }); }
    else { const w = g.sv, me_ = g.p[w] === ME(); cue("point"); if (r === "won") won(g); else if (g.p.includes(FAIGY)) say(G.npc && G.npc.p.obj, pick(me_ ? L.hers : L.point)); else sayHer(me_ ? L.mine : L.lost); emit("handball:point", { s: g.s.slice(), dead }); }
    g.n = 0; tell();
}
function won(g) { G.over = ctx.time + 5; const me_ = g.p[g.w] === ME(); if (g.p.includes(ME())) { SAVE[me_ ? "won" : "lost"]++; saveSoon(); const p = her(); if (p && me_) p.act("cheer"); H.banner(`<b>${g.s[0]} : ${g.s[1]}</b><small>${me_ ? "You win" : `${esc(g.m[g.w])} wins`}</small>`, 3000, { key: "handball", prio: 2 }); } if (g.p.includes(FAIGY) && G.npc) say(G.npc.p.obj, pick(me_ ? L.lose : L.win), 3); emit("handball:game", { op: "over", won: me_ }); }

// ── Faigy ──
function faigy(dt) {
    const h = hour(), here = h >= HOURS[0] && h < HOURS[1] && !(ctx.atmos && ctx.atmos.wet > 0.45), inG = going() && G.g.p[1] === FAIGY;
    if (!G.npc) { if (here && !(G.askT > ctx.time)) { G.askT = ctx.time + 2; ensureModels(["npcWoman"]).then(() => { if (!G.on || G.npc) return; const p = spawnPerson("npcWoman", { colors: { Shirt: "#C2185B", Pants: "#263238", Hair: "#8D5A2B" } }); p.obj.position.set(X0 + STAND.x, FLOOR, Z0 + STAND.z); p.obj.rotation.y = -2; p.obj.name = "Faigy"; ctx.scene.add(p.obj); G.npc = { p, go: null, react: 0, serveT: 1.5, hi: false }; }).catch(() => { }); } return; }
    if (!here && !inG) { G.npc.p.obj.removeFromParent(); G.npc = null; return; }
    const N = G.npc, o = N.p.obj, x = o.position.x - X0, z = o.position.z - Z0; let tx = STAND.x, tz = STAND.z, v = 1.6;
    if (inG && G.h !== ME()) { const q = peerNpc(); if (q) { tx = q[0] / 20; tz = q[1] / 20; v = 7; } }
    else if (inG) {
        const g = G.g, turn = g.p[g.i] === FAIGY; v = R.LOCAL.spd; tx = turn ? 0.6 : (me().x > 0 ? -1.4 : 1.4); tz = 6.4;
        if (G.mode === "air" && turn && G.fl) {
            if (N.react > 0) { N.react -= dt; tx = x; tz = z; } else { if (!N.go) N.go = Object.assign({ miss: random() < R.LOCAL.miss }, G.meet || { x, z, t: 99, no: true }); if (!N.go.no) { tx = N.go.x + 0.45; tz = N.go.z + 0.35; } }
            if (N.go && !N.go.no && !N.go.miss && G.fl.t >= N.go.t - 0.03 && R.near(G.fl, x, z)) { const to = me().x > 0 ? -1 : 1; send(R.aimed(G.fl, to * (0.3 + random() * 0.6), R.LOCAL.skill * (0.7 + 0.3 * random()), g.n, random(), random()), FAIGY); return; }
        } else if (G.mode === "rest" && turn && hypot(x - tx, z - tz) < 0.5 && (N.serveT -= dt) <= 0) { N.serveT = 1.5; g.n = 0; send(R.hitAt(x - 0.3, 1.0, z, (random() - 0.5) * 3.4, 1.9, R.pace(0)), FAIGY); return; }
    }
    const dx = tx - x, dz = tz - z, d = hypot(dx, dz), s = d < 0.05 ? 0 : min(v, d * 6); if (s) { o.position.x += dx / d * s * dt; o.position.z += dz / d * s * dt; }
    if (inG) N.p.face(X0, Z0, dt, 7); else { const p = ctx.foot.pos, q = hypot(p.x - o.position.x, p.z - o.position.z); if (s > 0.3) N.p.face(o.position.x + dx, o.position.z + dz, dt, 7); else if (q < 8) { N.p.face(p.x, p.z, dt, 4); if (q < 4.5 && !N.hi && !going()) { N.hi = true; say(o, pick(L.hi), 3); } } }
    N.p.update(dt, { walk: s });
}

// ── friends: d.x.hw = [touches, 0 waits · 1 in the air, six numbers, the game, whose screen runs Faigy, Faigy] ──
let dirty = false, wt = 0, sent = false; const party = () => { const P = ctx.party; return P && P.active && P.setX ? P : null; }, okInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, uid = u => typeof u === "string" && u.length > 0 && u.length < 40;
const of = u => { const P = party(), p = P && P.peer(u), a = p && p.x && p.x.hw; return Array.isArray(a) && a.length === 6 && okInt(a[0], 0, 1e7) && P.fresh(p, 6000) ? a : null; };
const peerNpc = () => { const a = of(G.h), n = a && a[5]; return Array.isArray(n) && n.length === 2 && n.every(v => okInt(v, -400, 400)) ? n : null; };
function clean(g) { const n = g && Array.isArray(g.p) ? g.p.length : 0; if (n < 1 || n > 2 || !g.p.every(uid) || !Array.isArray(g.m) || g.m.length !== n || !Array.isArray(g.s) || g.s.length !== n || !g.s.every(v => okInt(v, 0, 99)) || !okInt(g.i, 0, n - 1) || !okInt(g.sv, 0, n - 1) || !okInt(g.n, 0, 9999) || !okInt(g.w, -1, n - 1)) return null; return { p: g.p.slice(), m: g.m.map(v => String(v).slice(0, 12)), s: g.s.slice(), i: g.i, n: g.n, sv: g.sv, w: g.w }; }
function hear(u, a) {
    if (!(a[0] > G.q || (a[0] === G.q && u < G.author))) return; const g = a[3] ? clean(a[3]) : null, six = a[1] === 1; if ((a[3] && !g) || (six && !(Array.isArray(a[2]) && a[2].length === 6 && a[2].every(v => typeof v === "number" && Math.abs(v) < 60)))) return;
    const was = G.g; G.q = a[0]; G.author = u; G.g = g; G.h = uid(a[4]) ? a[4] : ""; G.told = false; G.swing = 0; if (six) { G.mode = "air"; G.l = a[2].slice(); G.fl = R.flight(G.l); cue("hit"); mark(); if (G.npc) { G.npc.go = null; G.npc.react = R.LOCAL.react; } } else { G.mode = "rest"; G.fl = null; D.ring.visible = false; G.wait = ctx.time + 0.4; }
    if (g && g.w >= 0 && !(was && was.w >= 0)) won(g); dirty = true; chip();
}
function wire(dt) {
    const P = party(); if (!P) { sent = false; return; } if ((wt -= dt) > 0 && !dirty) return; wt = 0.1; for (const u of P.members()) if (u !== P.uid) { const a = of(u); if (a) hear(u, a); }
    // (the other one's gone: the rally is hers alone again)
    if (going() && mine() && G.g.p.length === 2) { const u = G.g.p.find(q => q !== ME() && q !== FAIGY); if (u) { G.gone = of(u) ? 0 : (G.gone || 0) + 0.1; if (G.gone > 6) { G.gone = 0; end(); } } } else if (going() && !mine() && !G.g.p.some(u => u !== FAIGY && of(u))) { G.gone = (G.gone || 0) + 0.1; if (G.gone > 6) { G.gone = 0; end(); } } else G.gone = 0;
    const o = G.npc && G.h === ME() && going() && G.g.p[1] === FAIGY ? G.npc.p.obj.position : null; P.setX("hw", [G.q, G.mode === "air" ? 1 : 0, G.mode === "air" ? G.l : 0, G.g || 0, G.h, o ? [round((o.x - X0) * 20), round((o.z - Z0) * 20)] : 0]); sent = true; dirty = false;
}
function end() { G.g = null; G.mode = "rest"; G.fl = null; if (D) D.ring.visible = false; tell(); }

// ── the picture: behind her, the wall ahead (she looks round: it's hers again for a while) ──
const FR = { from: new THREE.Vector3(), look: new THREE.Vector3(), fov: 58, rate: 3.5 }; let looked = -99;
ctx.foot.addFrame(() => {
    if (!live() || !mine()) return null; const l = me(); if (!court(l, 1)) return null; if (input.lookDrag || abs(input.lookX || 0) > 0.2) looked = ctx.time; if (ctx.time - looked < 3) return null;
    const up = ctx.camera.aspect < 0.8 ? 3.4 : 0, deep = G.mode === "air" && D.ring.visible && G.meet ? G.meet.z : 0;          // (a deep ball: back far enough to see where it comes down)
    FR.from.set(X0 + l.x * 0.7, 3.6 + up * 0.4, Z0 + max(l.z, deep, 5) + 5.4 + up); FR.look.set(X0 + l.x * 0.35, 1.5, Z0 + 0.5); const c = ctx.cam && ctx.cam.free; if (c) c.yaw = Math.PI; return FR;
});
let CH = null; const esc = t => String(t).replace(/[&<>"]/g, "");
function chip() {
    const g = G.on && G.g; if (!g || (g.w >= 0 && ctx.time > G.over)) { if (CH) { CH.remove(); CH = null; } return; } if (!CH) { CH = document.createElement("div"); CH.className = "day-chip"; H.hudSlot("left").appendChild(CH); H.objective(CH, { prio: H.OBJ.timed, id: "handball", icon: "🧱" }); }
    const id = ME(), n = max(0, g.n - 1), h = g.p.length < 2 ? `<span class="ok">${n} in a row</span><small>best ${max(SAVE.best, g.p[0] === id ? n : 0)}</small>` : `<span class="ok">${g.p.map((u, i) => `${u === id ? "You" : esc(g.m[i])} ${g.s[i]}`).join(" · ")}</span><small>${g.w >= 0 ? "Game" : g.p[g.i] === id ? "Yours!" : `${esc(g.m[g.i])}'s ball`}</small>`;
    if (CH.dataset.h !== h) { CH.dataset.h = h; CH.innerHTML = h; }
}

export function look(near) {
    if (near === G.on) return; G.on = near;
    if (near) { draw(); Object.assign(G, { mode: "rest", fl: null, g: null, q: 0, author: "", h: "", out: 0 }); put(REST.x, C.r, REST.z); return; }
    if (mine()) end(); G.g = null; chip(); if (G.npc) { G.npc.p.obj.removeFromParent(); G.npc = null; } if (D) { D.g.removeFromParent(); for (const m of [D.ball, D.blob, D.ring]) { m.geometry.dispose(); m.material.dispose(); } D = null; } const P = ctx.party; if (sent && P && P.setX) P.setX("hw", null); sent = false;
}
export function tick(dt) {
    if (!G.on || !D) return; dt = min(0.1, dt); const walking = ctx.state === "footRun" && ctx.foot.active && ctx.foot.pos; if (!walking) { if (mine()) end(); return; }
    wire(dt); const l = me();
    if (mine() && G.g.w < 0) { G.out = court(l, 2) ? 0 : G.out + dt; if (G.out > 2) { G.out = 0; if (G.g.p.includes(FAIGY) && G.npc) say(G.npc.p.obj, pick(L.left)); end(); } }
    if (G.g && G.g.w >= 0 && ctx.time > G.over) { G.g = null; chip(); }
    if (G.mode === "air" && G.fl) {
        const f = G.fl; R.fly(f, dt); for (const e of f.ev) cue(e); f.ev.length = 0; put(f.x, f.y, f.z); if (D.ring.visible && G.meet) { const s = 1 + max(0, G.meet.t - f.t) * 0.9; D.ring.scale.set(s, 1, s); }
        if (G.swing > 0 && going() && G.g.p[G.g.i] === ME()) { if (R.near(f, l.x, l.z, ctx.foot.airborne ? 0.6 : 0)) { const w = R.met(f, l.x, l.z); send(R.aimed(f, side(), 0.35 + 0.65 * w, G.g.n, random(), random()), ME()); } else if ((G.swing -= dt) <= 0) { act1(her()); } }
        if (G.mode === "air" && G.fl.dead) { if (going()) done(); if (G.mode === "air" && G.fl && G.fl.t > 7) { G.mode = "rest"; G.fl = null; } }
    } else { const g = going() ? G.g : null, sv = g && g.p[g.i], b = D.ball.position; let x = REST.x, y = C.r, z = REST.z, k = 4; if (sv === ME()) { x = l.x + 0.35; z = l.z - 0.25; y = 0.95; k = 14; } else if (sv === FAIGY && G.npc) { x = G.npc.p.obj.position.x - X0 - 0.3; z = G.npc.p.obj.position.z - Z0 - 0.25; y = 0.95; k = 14; } k = min(1, dt * k); put(b.x + (x - b.x) * k, b.y + (y - b.y) * k, b.z + (z - b.z) * k); }
    faigy(dt); if (G.g) chip();
}
