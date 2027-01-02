// features/fivemin/them.js — 5.8 THEM (chapter 5, docs/next/five/trail.md), state "smThem", played on holdset.js. The names of its deeds begin with th….
// The morning: the sun is just up, and it has salt on all the panes to shine into. Two rags, three panes, three or four strokes each, and behind each there's something: the town, tiny and pink · her own window · the sea, and it's coming.
// A finger rubs, the stick does, ✋ or a tap on the glass is one stroke across. Whoever stops: Mirel goes on wiping, and goes on talking. What she really means is said from outside, through the place that's clean.
// Then her hand, and it's wet. Whoever doesn't take it: she takes Lulu's. The last pane looks out over the road to where the sun is.
import { steady } from "./steady.js";
import { works } from "./lap.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import * as X from "./sound.js";
import { facts } from "./state.js";
import { fade, fetchSounds } from "./stage.js";
import * as THUMBS from "./thumbs.js";
import { waits } from "./waits.js";
import { lines, makeHold, placeRound } from "./holdset.js";
import { house, midwood, HER } from "./holdhouse.js";
import { saltpane, SALT } from "./saltpane.js";
import * as HANDS from "./holdhand.js";
import * as ALOFT from "./aloft.js";
import * as P from "./props.js";
import { padSign } from "./night.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** done: so much of what one sees is clean, and it's a clean pane · idle: so long nobody wipes, then Mirel does · stroke: how long one ✋ takes, and one of hers (s) · rag: half its width · hand: so long hers waits · now: Mirel's own hand is up for so long, once in so long (s) · stick: how fast the rag goes with it (m/s) */
export const TH = { done: 0.66, idle: 2.6, stroke: [0.85, 1.9], rag: 0.150, hand: 8, now: [2.0, 11], stick: 1.05 };
/** What's behind each pane: [from, to, how wide upright, sideways] */
const VIEWS = [
    [[0.4, 27.4, 0.4], [451, 14, 395], [9.4, 5.6]],                          // Midwood
    [[0, 27.4, 0.5], [HER.win[0] + 0.02, 1.62, HER.win[2]], [4.7, 3.1]],      // her window
    [[-0.3, 27.4, -3.0], [-9.5, 0, -74], [58, 40]],                            // the sea, the road along it, and the sun
];
/** The morning's light: how light, how high the sun, when it begins and at the end · COLOR: what the pictures go out and come in through */
const SUN = [[0.80, 0.055], [1, 0.115]], COLOR = "#ffd9b4";
let N = null; export const now = () => N;
export const need = () => { fetchSounds("lamp"); X.load("them"); return Promise.all([ALOFT.need(), HANDS.need()]); };

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = makeHold({ dawn: true, sun: 0.30, low, where: placeRound }), T = ALOFT.aloft(S), H = house(S), W = X.storm("lamp"), U = S.U; S.set.camera.far = 2600; U.uRound.value = 1; U.uBeam.value = 0; U.uDawn.value = 1; U.uDay.value = SUN[0][0]; U.uSun.value.y = SUN[0][1]; U.uStars.value = 0; S.lay(lines(facts().wrote, facts().own)); S.tiller.visible = false; T.post.visible = false; T.show(false); S.tiller.visible = false; H.roof.visible = true; midwood(S); T.dawn(1); H.bulb(true);
    const G = saltpane(S), rags = {}; for (const who of ["lulu", "mirel"]) rags[who] = rag(who, S);
    N = { S, T, H, W, G, U, low, rags, Z: waits(), t: 0, log: [], i: 0, inside: true, on: false, rise: 0, want: false, hit: false, tap: false, f: { on: false }, last: 0, stroke: null, hers: null, pose: { lulu: [0.16, -0.36], mirel: [-0.16, -0.30] }, share: 0, squeak: 0, still: false, shot: "two" };
    G.see(...view(0)); A.setMusic(null); lens(0); steady(S.set.scene, 6); setState("smThem"); void play(N);
}
const view = i => [VIEWS[i][0], VIEWS[i][1], VIEWS[i][2]];
registerState("smThem", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); for (const [k, f] of FINGER) addEventListener(k, f, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); for (const [k, f] of FINGER) removeEventListener(k, f, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const n = N; N = null; n.W.stop(); n.G.dispose(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "thHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.want || N.on)) });
const free = e => !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]")) && !ctx.paused;
const FINGER = [["pointerdown", e => { if (!N || !free(e)) return; N.tap = true; N.f = { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: N.t, new: true }; }], ["pointermove", e => { const f = N && N.f; if (f && f.on && f.id === e.pointerId) { f.far += Math.hypot(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; } }], ["pointerup", e => { const f = N && N.f; if (!f || f.id !== e.pointerId) return; if (f.on && f.new) N.dab = true; f.on = false; }], ["pointercancel", e => { if (N && N.f.id === e.pointerId) N.f.on = false; }]];

/** A dish towel, checked all over, with a narrow hem: hers red, Mirel's yellow. */
function towel(who, S) {
    const c = document.createElement("canvas"), k = c.getContext("2d"), n = 10, q = 256 / n, ink = who === "lulu" ? "200,52,44" : "226,166,20"; c.width = c.height = 256; k.fillStyle = who === "lulu" ? "#f3e6d8" : "#f7ecc4"; k.fillRect(0, 0, 256, 256); k.fillStyle = `rgba(${ink},.52)`; for (let i = 0; i < n; i += 2) { k.fillRect(i * q, 0, q, 256); k.fillRect(0, i * q, 256, q); }
    k.strokeStyle = "rgba(90,60,30,.35)"; k.lineWidth = 1.5; k.strokeRect(7, 7, 242, 242); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }); S.set.own(t, m); return m;
}
/** It under a hand, flat on the glass. arm: which way the sleeve goes from there (rad) */
function rag(who, S) {
    const g = new THREE.Group(), t = new THREE.Group(), h = HANDS.hand(who, S.set, { flat: true }).on(0); h.position.set(0, -0.012, 0); t.add(h); t.rotation.order = "ZXY"; t.rotation.x = PI / 2; t.position.z = 0.045; g.add(t);
    const w = 0.215, q = new THREE.PlaneGeometry(w, w * 0.92, 24, 22), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = p.getY(i) / w * 2.17, r = Math.hypot(x, y), a = Math.atan2(y, x), wob = 1 + 0.10 * Math.sin(a * 5 + (who === "lulu" ? 0 : 2)) - 0.10 * Math.cos(a * 4); p.setXYZ(i, p.getX(i) * wob, p.getY(i) * wob, 0.010 + 0.018 * Math.max(0, 1 - r) + (0.011 * Math.sin(x * 7 + y * 3) + 0.010 * Math.sin(y * 9 - x * 4)) * (0.35 + r)); } q.computeVertexNormals();
    const cloth = new THREE.Mesh(q, towel(who, S)); S.set.own(q); g.add(cloth); g.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.castShadow = o.receiveShadow = false; });
    g.updateMatrixWorld(true); let arm = 0; h.traverse(o => { if (o.name !== "sleeve") return; const [K, R] = o.userData.rings, A = o.geometry.attributes.position, at = i => new V3().fromBufferAttribute(A, i * K).add(new V3().fromBufferAttribute(A, i * K + K / 2)).multiplyScalar(0.5).applyMatrix4(o.matrixWorld), d = at(R >> 1).sub(at(1)); if (o.parent.parent.parent.visible) arm = Math.atan2(d.y, d.x); });
    S.room.add(g); return { g, t, cloth, arm, a: 0, k: 0 };
}

// ── wiping ──
const point = f => { const { hh, hw } = N.G.rest(); return [(f.x / innerWidth * 2 - 1) * hw, (1 - f.y / innerHeight * 2) * hh]; };
/** One stroke over the pane: there and back, a third of its height. */
function band(i) { const { hh, x } = N.G.rest(), y = [0.55, 0.0, -0.55][i] * hh, w = Math.max(0.06, x - 0.06), h = hh * 0.20, n = 2; return k => { const u = k * n, s = u % 2; return [lerp(w, -w, s < 1 ? ease(s) : 1 - ease(s - 1)), y + h * (1 - 2 * k)]; }; }
/** The third that needs it most */
function dirty() { const n = N, was = [0, 0, 0], { hh, x } = n.G.rest(); return was.map((_, i) => [n.G.part(-x * 0.84, x * 0.84, [0.27, -0.27, -0.80][i] * hh, [0.80, 0.27, -0.27][i] * hh), i]).sort((a, b) => a[0] - b[0])[0][1]; }
function move(who, to, dt, wipes, fast = 30) {
    const n = N, p = n.pose[who], a = [p[0], p[1]], k = tau(dt, fast); p[0] += (to[0] - p[0]) * k; p[1] += (to[1] - p[1]) * k; const d = Math.hypot(p[0] - a[0], p[1] - a[1]); if (wipes) n.G.wipe(a, p, TH.rag); if (d > 0.0005) { n.rags[who].a += (cl((p[0] - a[0]) / Math.max(dt, 1e-3) * 0.22, -0.30, 0.30) - n.rags[who].a) * tau(dt, 8); }
    if (wipes && d / Math.max(dt, 1e-3) > 0.25 && (n.squeak -= dt) <= 0) { n.squeak = 0.34 + (n.t * 7 % 1) * 0.2; rub(p[0], who === "lulu" ? 1 : 0.6, d / Math.max(dt, 1e-3)); if (who === "lulu") rumble(0.05, 0.16, 40); } return d;
}
function rub(x, vol, v) { const c = N.G.clean(); works(c, 0.004); N.W.M.play("wipe", { vol: 0.34 * vol, pan: cl(x * 1.5, -0.7, 0.7), rate: 0.95 + 0.25 * cl(v * 0.5) }); if (c > 0.45) tone(1250 + 500 * c + v * 90, 0.07, "sine", 0.012 * vol, 1700 + 300 * c); }
function wiping(dt, use) {
    const n = N, L = n.pose.lulu, f = n.f, was_ = n.G.clean(); let mine = false;
    if (n.on) {
        const x = Math.abs(input.moveX) > 0.12 ? input.moveX : 0, y = Math.abs(input.moveY) > 0.12 ? -input.moveY : 0, { hh, x: w } = n.G.rest();
        if (f.on && f.new && f.far < 7 && n.t - f.t < 0.22) { mine = !!n.stroke; /* (a tap, or the beginning of a stroke? one sees in a moment) */ } else if (f.on) { const p = point(f); if (f.new) { f.new = false; n.stroke = null; move("lulu", p, 1, false, 60); } else move("lulu", p, dt, true); mine = true; } else if (x || y) { n.stroke = null; move("lulu", [cl(L[0] + x * TH.stick * dt * 6, -w, w), cl(L[1] + y * TH.stick * dt * 6, -hh * 0.92, hh * 0.92)], dt, true, 1 / 0.17); mine = true; }
        else if ((use || n.dab) && !n.stroke) n.stroke = { t: 0, f: band(dirty()) };
    }
    n.dab = false;
    if (n.stroke) { const s = n.stroke; mine = true; const was = s.t; s.t += dt; if (s.t < 0.16) move("lulu", s.f(0), dt, false, 24); else move("lulu", s.f(cl((s.t - 0.16) / TH.stroke[0])), dt, was > 0.16, 40); if (s.t > TH.stroke[0] + 0.16) { n.stroke = null; n.strokes = (n.strokes || 0) + 1; } }
    if (mine && (n.got = (n.got || 0) + n.G.clean() - was_) > 0.002) { n.last = n.t; n.got = 0; }          // (a rag that only lies there, or goes over what's clean, isn't wiping: then Mirel goes on)
    if (mine) { n.did = true; n.rags.lulu.k += (1 - n.rags.lulu.k) * tau(dt, 14); } else if (n.on) { const { hh, x } = n.G.rest(), r = [Math.min(x - 0.05, 0.42) , -hh * 0.62]; if (n.t - n.last > 0.6) move("lulu", r, dt, false, 2.5); n.rags.lulu.k += (1 - n.rags.lulu.k) * tau(dt, 5); }
    // Mirel's: she does a corner of her own; when nobody else wipes, she goes on, third by third
    const { hh, x } = n.G.rest(), M = n.hers; if (n.still) { /* (she has stopped) */ } else if (n.on && n.t - n.last > TH.idle && n.G.clean() < TH.done && !M) n.hers = { t: 0, f: band(dirty()) };
    if (n.hers) { const s = n.hers; s.t += dt; if (s.t < 0.4) move("mirel", s.f(0), dt, false, 9); else move("mirel", s.f(cl((s.t - 0.4) / TH.stroke[1])), dt, true, 30); if (s.t > TH.stroke[1] + 0.4 || mine && n.last === n.t) n.hers = null; }
    // (hers comes up now and then, two rounds, and goes down again: one is to look out)
    const mine_ = n.on && (n.t - n.since) % TH.now[1] < TH.now[0]; if (!n.hers && !n.still && mine_) { const c = [-Math.min(x - 0.06, 0.55), hh * 0.42], a = n.t * 5.2; move("mirel", [c[0] + Math.cos(a) * 0.07, c[1] + Math.sin(a) * 0.05], dt, n.on && n.rags.mirel.k > 0.9, 9); }
    n.rags.mirel.k += ((!n.still && (n.hers || mine_) ? 1 : 0) - n.rags.mirel.k) * tau(dt, 5); if (!n.on) n.rags.lulu.k += (0 - n.rags.lulu.k) * tau(dt, 5);
    n.share = n.G.clean();
}
/** Both rags lie on the glass before the lens (and go down out of the picture when there's nothing to wipe). */
function lay() {
    const n = N, a = n.G.yaw, H = n.G.rest(); for (const who of ["lulu", "mirel"]) { const r = n.rags[who], p = n.pose[who], q = p[0] / 2.36 + a, R = 2.335; r.g.visible = n.inside && r.k > 0.03; const y = SALT.yc + p[1] - (1 - r.k) * 0.9; r.g.position.set(Math.sin(q) * R, y, -Math.cos(q) * R); r.g.rotation.set(0, -q, 0); const m = who === "lulu" ? 1 : -1, z = Math.atan2(-H.hh - 0.10 - p[1], m * (H.x + 0.12) - p[0]) - r.arm; r.t.rotation.z = Math.atan2(Math.sin(z), Math.cos(z)) + r.a * 0.3; r.cloth.rotation.z = -r.a * 0.8 + (r.t.rotation.z) * 0.35; }
}

// ── the lens ──
function lens(dt) {
    const n = N, c = n.S.set.camera; if (n.inside) { n.G.lens(c, n.t); return; }
    const [a, b, f] = n.T.shot(n.shot)[c.aspect < 1 ? "t" : "w"]; c.position.set(...a); c.position.x += Math.sin(n.t * 0.5) * 0.005; c.position.y += Math.sin(n.t * 0.83) * 0.003; c.up.set(0, 1, 0); c.lookAt(_a.set(...b)); c.fov = f; c.near = 0.08; c.updateProjectionMatrix();
}
const _a = new V3();
/** From outside one looks the other way, and there too the sky is a morning's: its light comes from behind them, beside the picture. */
const turned = on => { const s = N.U.uSun.value; if (!N.sunAt) N.sunAt = [s.x, s.z]; const [x, z] = on ? [0.85, 0.85] : N.sunAt; s.x = x; s.z = z; };
/** From outside, through the clean place: the two of them, or one. null: back in. */
async function out(shot, sec = 0.22) { const n = N; await fade(1, sec, COLOR); if (N !== n) return; n.inside = !shot; n.G.outside(!!shot); n.T.show(!!shot); turned(!!shot); n.S.tiller.visible = false; if (shot) n.shot = shot; lens(0); n.T.tick(0); void fade(0, sec + 0.08, COLOR); }

function tick(dt, Pr) {
    const n = N, { U, T } = n; n.t += dt; const use = !!(Pr && (Pr.interact || Pr.confirm)), tapped = n.tap; n.tap = false; if (n.want && (use || tapped)) n.hit = true; THUMBS.stick(n.on ? "soft" : "off");
    if (n.inside) wiping(dt, use); lay(); n.rise = Math.min(1, n.rise + dt / 45); U.uDay.value = lerp(SUN[0][0], SUN[1][0], n.rise); U.uSun.value.y = lerp(SUN[0][1], SUN[1][1], n.rise); n.T.day(U.uDay.value); n.H.day(U.uDay.value);
    n.W.update({ t: n.t, wind: 0.08, windZ: 0, calm: 0.10 }); if ((n.gull = (n.gull ?? 5) - dt) < 0) { n.gull = 9 + (n.t * 3.7 % 7); n.W.M.play("gull-call", { vol: 0.22, pan: (n.t % 2) - 1 }); }
    n.G.tick(dt); lens(dt); n.H.tick(dt, n.t); n.S.update(dt, n.t); n.T.tick(dt);
    // (her hand; or the cloth, until one has wiped with it: on every pane again)
    padSign(n, n.want ? T.M.B.handR.getWorldPosition(_a) : n.on && n.inside && !n.did && n.t - n.since > 0.8 ? n.rags.lulu.g.getWorldPosition(_a) : null, n.S.set.camera); n.Z.tick(dt);
}

// ── what happens ──
async function play(n) {
    const gone = () => N !== n, { Z, T, G, U } = n, { wait, when, over } = Z, say = async (...l) => { for (const id of l) { await talk.say(id); if (gone()) return true; } return false; };
    /** A pane: she can wipe it from now on; it's clean when she's done with it, or Mirel is. */
    const begin = i => { n.i = i; n.on = true; n.did = false; n.last = n.since = n.t; n.still = false; n.log.push("pane" + (i + 1)); };
    const some = (k = 0.22, max = 5) => when(() => n.share > k, max), clean = async () => { await when(() => n.share >= TH.done && !n.stroke); if (gone()) return; n.log.push("clean" + (n.i + 1)); const d = { k: 0 }; void over(0.8, k => { if (k - d.k > 0.08 || k === 1) { d.k = k; G.fill(k); } }); };
    const next = async i => { n.on = false; n.stroke = n.hers = null; await wait(0.2); if (gone()) return; G.next(i); await over(0.95, k => G.turn(Math.min(k, 0.9999))); if (gone()) return; G.turn(1); G.see(...view(i)); begin(i); };
    T.M.feel("calm"); T.L.feel("spent"); n.rags.lulu.k = n.rags.mirel.k = 0; await wait(0.7); if (gone()) return;
    // one: the town, tiny and pink
    begin(0); await some(0.18, 3); if (gone()) return; if (await say("whendry")) return; await clean(); if (gone()) return; await wait(0.3); if (gone()) return; if (await say("acrossfrom")) return; await wait(0.4); if (gone()) return;
    // two: her window, and what's in it
    await next(1); if (gone()) return; await some(0.4, 6); if (gone()) return; if (await say("hadabulb")) return; await clean(); if (gone()) return; await wait(0.4); if (gone()) return; if (await say(facts().crate ? "isawit" : "thewholetime")) return; await wait(0.3); if (gone()) return;
    // what she really means, through the place that's clean
    n.on = false; T.M.look(_far); T.L.look(T.headOf(T.M)); T.L.feel("calm"); T.M.feel("warm"); await out("two"); if (gone()) return; if (await say("wouldtheycome")) return; await wait(0.3); if (gone()) return; T.M.look(T.headOf(T.L)); if (await say("soicame")) return; T.L.feel("warm"); await wait(0.6); if (gone()) return;
    if (await say("dontyoucome")) return; await wait(0.3); if (gone()) return; T.L.look(T.headOf(T.M)); if (await say("anybodycansend")) return; await out("mirel", 0.12); if (gone()) return; T.M.look(_lens); await wait(0.3); if (gone()) return; T.M.feel("warm"); if (await say("wantthem")) return; await wait(0.7); if (gone()) return;
    // her hand. It's wet
    await out("hands", 0.12); if (gone()) return; T.M.look(T.headOf(T.L)); T.L.look(T.M.B.handR); T.hold(0, 0); n.log.push("hand"); await over(0.6, k => T.hold(k, 0)); if (gone()) return; n.want = true; n.hit = false; const took = await when(() => n.hit, TH.hand); n.want = false; if (gone()) return; n.log.push(took ? "does" : "shetakes"); await over(took ? 0.45 : 1.0, k => T.hold(1, k, !took)); if (gone()) return; noise(0.05, 0.05, 700); rumble(0.3, 0.2, 90); T.L.look(T.headOf(T.M)); T.L.feel("smile"); T.M.feel("smile"); await wait(0.6); if (gone()) return; n.shot = "two"; if (await say("ipromise")) return; await wait(0.8); if (gone()) return; await out(null); if (gone()) return; T.hold(-1);
    // three: the sea, and it's coming
    await next(2); if (gone()) return; await some(0.3, 4); if (gone()) return; void talk.say("whatsitnow"); await clean(); if (gone()) return; n.on = false; n.still = true; await wait(0.5); if (gone()) return; n.log.push("water"); void over(7.5, (k, t) => { U.uFlood.value = 0.02 + 0.98 * cl(t / 7.5) ** 1.15; }); await wait(3.8); if (gone()) return; if (await say("itsthursday")) return; await wait(1.0); if (gone()) return;
    await fade(1, 1.6, COLOR); if (gone()) return; n.log.push("white"); await wait(0.5); if (gone()) return; if (n.res) n.res();
}
const _far = new V3(1.5, 18, -26), _lens = new V3(0.5, 26.7, -4);
export const COND = {}, PLACES = {}, SETS = { them: { need, enter } };
export const ACT = { thlast: () => new Promise(res => { if (N) N.res = res; else res(); }) };
export const BEATS = [{ id: "them", cut: true, from: { set: "them" }, steps: [["do", "thlast"]] }];
