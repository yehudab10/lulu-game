// features/fivemin/them.js — 5.8 THEM (chapter 5, docs/next/five/trail.md), state "smThem", played on holdset.js. The names of its deeds begin with th….
// The morning after: the storm has left salt on all the panes. Two rags, six panes, a few strokes each, and in each something comes to light; it isn't a scene for listening, it's cleaning windows.
// A finger rubs, the stick does, ✋ is one stroke across. Whoever stops: Mirel goes on wiping, and goes on talking. What she really means is said from outside, through the place that's clean.
// Then her hand, and it's wet. Whoever doesn't take it: she takes Lulu's. The last pane looks toward Lakewood.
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
import { lines, makeHold, placeRound, ROAD, round } from "./holdset.js";
import { house, midwood, HER } from "./holdhouse.js";
import { saltpane, SALT } from "./saltpane.js";
import * as HANDS from "./holdhand.js";
import * as ALOFT from "./aloft.js";
import * as P from "./props.js";
import { Gold } from "./sheet.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** done: so much of what one sees is clean, and it's a clean pane · idle: so long nobody wipes, then Mirel does · stroke: how long one ✋ takes, and one of hers (s) · rag: half its width · hand: so long hers waits · stick: how fast the rag goes with it (m/s) */
export const TH = { done: 0.70, idle: 3.2, stroke: [0.95, 2.1], rag: 0.115, hand: 20, stick: 1.05 };
/** What's behind each pane: [from, to, how wide upright, sideways] */
const EYE = [0.05, 27.4, -0.4], VIEWS = [
    [EYE, [0.6, 0, -230], [9.5, 6.4]],                                        // the bend, the two puddles, the gold
    [[0.4, 27.4, 0.4], [451, 14, 395], [9.4, 5.6]],                          // Midwood
    [[-3.6, 27.0, 1.4], [-16.0, 0, 2.6], [57, 40]],                             // the dock, the boat, her laundry
    [[0.4, 27.4, 0.4], [round(-104), 0, 104], [40, 25]],                      // the road to town
    [[0, 27.4, 0.5], [HER.win[0] + 0.02, 1.62, HER.win[2]], [4.7, 3.1]],      // her window
    [[0.05, 27.4, -3.6], [0, 0, -66], [54, 38]],                                            // toward Lakewood
];
let N = null; export const now = () => N;
export const need = () => { fetchSounds("lamp"); X.load("them"); return Promise.all([ALOFT.need(), HANDS.need()]); };

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = makeHold({ low, where: placeRound }), T = ALOFT.aloft(S), H = house(S), W = X.storm("lamp"), U = S.U; S.set.camera.far = 2600; U.uRound.value = 1; U.uBeam.value = 0; U.uDay.value = 0.42; U.uStars.value = 0; S.lay(lines(facts().wrote, facts().own)); S.tiller.visible = false; T.post.visible = false; T.show(false); S.tiller.visible = false; H.roof.visible = true; midwood(S);
    const G = saltpane(S), rags = {}; for (const who of ["lulu", "mirel"]) rags[who] = rag(who, S);
    // (the coins Mirel laid on the road to town, one night at four)
    const zig = new Gold(120, (s, v, o) => { const x = round(-s), a = -1.0968, q = 1 / Math.hypot(a, 1); return o.set(x + v * q, 0, s + v * a * q); }); for (let i = 0; i < 110; i++) { const k = i / 11 % 2; zig.add(24 + i * 1.9, (k < 1 ? k : 2 - k) * 9.6 - 4.8, true); } zig.day(1); S.set.scene.add(zig.obj);
    N = { S, T, H, W, G, U, low, rags, zig, Z: waits(), t: 0, log: [], i: 0, inside: true, on: false, day: 0.42, want: false, hit: false, tap: false, f: { on: false }, last: 0, stroke: null, hers: null, pose: { lulu: [0.16, -0.36], mirel: [-0.16, -0.30] }, share: 0, squeak: 0, still: false, shot: "two" };
    G.see(...view(0)); A.setMusic(null); lens(0); setState("smThem"); void play(N);
}
const view = i => [VIEWS[i][0], VIEWS[i][1], VIEWS[i][2]];
registerState("smThem", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); for (const [k, f] of FINGER) addEventListener(k, f, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; for (const [k, f] of FINGER) removeEventListener(k, f, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const n = N; N = null; n.W.stop(); n.zig.dispose(); n.G.dispose(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "thHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.want || N.on)) });
const free = e => !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]")) && !ctx.paused;
const FINGER = [["pointerdown", e => { if (!N || !free(e)) return; N.tap = true; N.f = { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, new: true }; }], ["pointermove", e => { const f = N && N.f; if (f && f.on && f.id === e.pointerId) { f.x = e.clientX; f.y = e.clientY; } }], ["pointerup", e => { if (N && N.f.id === e.pointerId) N.f.on = false; }], ["pointercancel", e => { if (N && N.f.id === e.pointerId) N.f.on = false; }]];

/** A rag with a hand on it, flat on the glass. */
function rag(who, S) {
    const g = new THREE.Group(), t = new THREE.Group(), h = HANDS.hand(who, S.set, { flat: true }).on(0); h.position.set(0, -0.012, 0); t.add(h); t.rotation.order = "ZXY"; t.rotation.x = PI / 2; t.position.z = 0.045; g.add(t);
    const w = 0.27, q = new THREE.PlaneGeometry(w, w * 0.86, 22, 18), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = p.getY(i) / w * 2.3, r = Math.hypot(x, y), wob = 1 + 0.07 * Math.sin(Math.atan2(y, x) * 5 + (who === "lulu" ? 0 : 2)); p.setXYZ(i, p.getX(i) * wob, p.getY(i) * wob, 0.010 + 0.016 * Math.max(0, 1 - r) + 0.007 * Math.sin(x * 7 + y * 3) * r + 0.006 * Math.sin(y * 9 - x * 4) * r); } q.computeVertexNormals();
    const c = document.createElement("canvas"); c.width = c.height = 128; { const k = c.getContext("2d"); k.fillStyle = who === "lulu" ? "#e9e4d6" : "#dfe6e4"; k.fillRect(0, 0, 128, 128); k.fillStyle = who === "lulu" ? "rgba(196,66,56,.75)" : "rgba(58,104,158,.75)"; for (const v of [12, 20, 104, 112]) { k.fillRect(0, v, 128, 4); k.fillRect(v, 0, 4, 128); } } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const cloth = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95, side: THREE.DoubleSide })); S.set.own(q, cloth.material); if (S.set.own) S.set.own(tx); g.add(cloth);
    g.traverse(o => { o.frustumCulled = false; if (o.isMesh) o.castShadow = o.receiveShadow = false; }); S.room.add(g); return { g, t, cloth, x: 0, y: 0, a: 0, k: 0 };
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
function rub(x, vol, v) { const c = N.G.clean(); N.W.M.play("wipe", { vol: 0.34 * vol, pan: cl(x * 1.5, -0.7, 0.7), rate: 0.95 + 0.25 * cl(v * 0.5) }); if (c > 0.45) tone(1250 + 500 * c + v * 90, 0.07, "sine", 0.012 * vol, 1700 + 300 * c); }
function wiping(dt, use) {
    const n = N, L = n.pose.lulu, f = n.f; let mine = false;
    if (n.on) {
        const x = Math.abs(input.moveX) > 0.12 ? input.moveX : 0, y = Math.abs(input.moveY) > 0.12 ? -input.moveY : 0, { hh, x: w } = n.G.rest();
        if (f.on) { const p = point(f); if (f.new) { f.new = false; n.stroke = null; move("lulu", p, 1, false, 60); } else move("lulu", p, dt, true); mine = true; } else if (x || y) { n.stroke = null; move("lulu", [cl(L[0] + x * TH.stick * dt * 6, -w, w), cl(L[1] + y * TH.stick * dt * 6, -hh * 0.92, hh * 0.92)], dt, true, 1 / 0.17); mine = true; }
        else if (use && !n.stroke) n.stroke = { t: 0, f: band(dirty()) };
    }
    if (n.stroke) { const s = n.stroke; mine = true; const was = s.t; s.t += dt; if (s.t < 0.16) move("lulu", s.f(0), dt, false, 24); else move("lulu", s.f(cl((s.t - 0.16) / TH.stroke[0])), dt, was > 0.16, 40); if (s.t > TH.stroke[0] + 0.16) { n.stroke = null; n.strokes = (n.strokes || 0) + 1; } }
    if (mine) { n.last = n.t; n.did = true; n.rags.lulu.k += (1 - n.rags.lulu.k) * tau(dt, 14); } else if (n.on) { const { hh, x } = n.G.rest(), r = [Math.min(x - 0.05, 0.42) , -hh * 0.62]; if (n.t - n.last > 0.6) move("lulu", r, dt, false, 2.5); n.rags.lulu.k += (1 - n.rags.lulu.k) * tau(dt, 5); }
    // Mirel's: she does a corner of her own; when nobody else wipes, she goes on, third by third
    const { hh, x } = n.G.rest(), M = n.hers; if (n.still) { /* (she has stopped) */ } else if (n.on && n.t - n.last > TH.idle && n.G.clean() < TH.done && !M) n.hers = { t: 0, f: band(dirty()) };
    if (n.hers) { const s = n.hers; s.t += dt; if (s.t < 0.4) move("mirel", s.f(0), dt, false, 9); else move("mirel", s.f(cl((s.t - 0.4) / TH.stroke[1])), dt, true, 30); if (s.t > TH.stroke[1] + 0.4 || mine) n.hers = null; }
    else if (!n.still) { const c = n.rubs || [-Math.min(x - 0.06, 0.55), hh * 0.50], a = n.t * 3.1; move("mirel", [c[0] + Math.cos(a) * 0.05, c[1] + Math.sin(a) * 0.035], dt, n.on, 7); }
    n.rags.mirel.k += ((n.on || n.rubs ? 1 : 0) - n.rags.mirel.k) * tau(dt, 5); if (!n.on && !n.rubs) n.rags.lulu.k += (0 - n.rags.lulu.k) * tau(dt, 5);
    n.share = n.G.clean();
}
/** Both rags lie on the glass before the lens (and go down out of the picture when there's nothing to wipe). */
function lay() {
    const n = N, a = n.G.yaw; for (const who of ["lulu", "mirel"]) { const r = n.rags[who], p = n.pose[who], q = p[0] / 2.36 + a, R = 2.335; r.g.visible = n.inside && r.k > 0.03; const y = SALT.yc + p[1] - (1 - r.k) * 0.9; r.g.position.set(Math.sin(q) * R, y, -Math.cos(q) * R); r.g.rotation.set(0, -q, 0); r.t.rotation.z = r.a * 0.6 + (who === "lulu" ? -0.10 + cl(p[0] * 1.5, -0.7, 0) : 0.10 + cl(p[0] * 1.5, 0, 0.7)); r.cloth.rotation.z = -r.a * 0.8 + n.t * 0; }
}

// ── the lens ──
function lens(dt) {
    const n = N, c = n.S.set.camera; if (n.inside) { n.G.lens(c, n.t); return; }
    const [a, b, f] = n.T.shot(n.shot)[c.aspect < 1 ? "t" : "w"]; c.position.set(...a); c.position.x += Math.sin(n.t * 0.5) * 0.005; c.position.y += Math.sin(n.t * 0.83) * 0.003; c.up.set(0, 1, 0); c.lookAt(_a.set(...b)); c.fov = f; c.near = 0.08; c.updateProjectionMatrix();
}
const _a = new V3();
/** From outside, through the clean place: the two of them, or one. null: back in. */
async function out(shot, sec = 0.22) { const n = N; await fade(1, sec, "#e8e4e2"); if (N !== n) return; n.inside = !shot; n.G.outside(!!shot); n.T.show(!!shot); n.S.tiller.visible = false; if (shot) n.shot = shot; lens(0); n.T.tick(0); void fade(0, sec + 0.08, "#e8e4e2"); }

function tick(dt, Pr) {
    const n = N, { U, T } = n; n.t += dt; const use = !!(Pr && (Pr.interact || Pr.confirm)), tapped = n.tap; n.tap = false; if (n.want && (use || tapped)) n.hit = true; THUMBS.stick(n.on ? "soft" : "off");
    if (n.inside) wiping(dt, use); lay(); n.day += (n.dayTo ?? n.day) > n.day ? Math.min(dt * 0.012, n.dayTo - n.day) : 0; U.uDay.value = n.day; n.T.day(n.day); n.H.day(n.day); n.zig.tick(dt); n.zig.obj.visible = n.i >= 2;
    n.W.update({ t: n.t, wind: 0.08, windZ: 0, calm: 0.10 }); if ((n.gull = (n.gull ?? 5) - dt) < 0) { n.gull = 9 + (n.t * 3.7 % 7); n.W.M.play("gull-call", { vol: 0.22, pan: (n.t % 2) - 1 }); }
    if (n.rubbing) T.rubs(n.t, n.rags.mirel.cloth); n.G.tick(dt); lens(dt); n.H.tick(dt, n.t); n.S.update(dt, n.t); n.T.tick(dt); n.Z.tick(dt);
}

// ── what happens ──
async function play(n) {
    const gone = () => N !== n, { Z, T, G, U } = n, { wait, when, over } = Z, say = async (...l) => { for (const id of l) { await talk.say(id); if (gone()) return true; } return false; };
    /** A pane: she can wipe it from now on; it's clean when she's done with it, or Mirel is. */
    const begin = i => { n.i = i; n.on = true; n.did = false; n.last = n.t; n.still = false; n.rubs = null; n.log.push("pane" + (i + 1)); };
    const some = (k = 0.22, max = 5) => when(() => n.share > k, max), clean = async () => { await when(() => n.share >= TH.done && !n.stroke); if (gone()) return; n.log.push("clean" + (n.i + 1)); const d = { k: 0 }; void over(1.1, k => { if (k - d.k > 0.08 || k === 1) { d.k = k; G.fill(k); } }); };
    const next = async i => { n.on = false; n.stroke = n.hers = n.rubs = null; await wait(0.35); if (gone()) return; G.next(i); await over(1.15, k => G.turn(Math.min(k, 0.9999))); if (gone()) return; G.turn(1); G.see(...view(i)); begin(i); };
    n.dayTo = 1; T.M.feel("calm"); T.L.feel("spent"); n.rags.lulu.k = n.rags.mirel.k = 0; await wait(1.3); if (gone()) return;
    // one: the bend
    begin(0); n.last = n.t + 2; await some(0.25, 7); if (gone()) return; if (await say("whendry")) return; await wait(0.5); if (gone()) return; if (await say("acrossfrom")) return; await clean(); if (gone()) return; await wait(1.4); if (gone()) return;
    // two: Midwood
    await next(1); if (gone()) return; await some(); if (gone()) return; if (await say("theysawyou")) return; await wait(0.5); if (gone()) return; if (await say("wheresmirel", "whybuffalo", "parentsthere")) return; await clean(); if (gone()) return;
    { const { hh, x } = G.rest(); n.rubs = [-x * 0.25, hh * 0.05]; } n.on = false; n.log.push("rubs"); await wait(1.9); if (gone()) return; n.rubbing = true; T.M.look(_rub); T.L.look(T.headOf(T.M)); T.L.feel("spent"); T.M.feel("polite"); await out("mirel"); if (gone()) return; await wait(0.7); if (gone()) return; if (await say("hadananswer")) return; await wait(1.5); if (gone()) return; await out(null); if (gone()) return; n.rubbing = false; T.rubs(null);
    // three: the dock
    await next(2); if (gone()) return; await some(); if (gone()) return; if (await say("didntyouyell")) return; await wait(0.4); if (gone()) return; if (await say("gotdark")) return; await clean(); if (gone()) return; await wait(1.5); if (gone()) return;
    // four: the road to town
    await next(3); if (gone()) return; await some(); if (gone()) return; if (await say("whosupatfour")) return; await clean(); if (gone()) return; if (await say("bunimwas")) return; n.still = true; n.on = false; n.hers = null; n.log.push("still"); await wait(1.0); if (gone()) return; T.M.look(T.headOf(T.L)); T.M.feel("knows"); T.L.feel("knows"); await out("two"); if (gone()) return; await wait(0.5); if (gone()) return; if (await say("yesisaw")) return; await wait(1.2); if (gone()) return; await out(null); if (gone()) return;
    // five: her window
    await next(4); if (gone()) return; await some(0.4, 6); if (gone()) return; if (await say("hadabulb")) return; await clean(); if (gone()) return; await wait(1.0); if (gone()) return; if (await say(facts().crate ? "isawit" : "thewholetime")) return; await wait(0.4); if (gone()) return;
    n.on = false; T.M.look(_far); T.L.look(T.headOf(T.M)); T.L.feel("spent"); T.M.feel("sad"); await out("two"); if (gone()) return; if (await say("wouldtheycome")) return; await wait(0.4); if (gone()) return; if (await say("onehour")) return; await wait(0.5); if (gone()) return; if (await say("soicame")) return; T.M.look(T.headOf(T.L)); T.M.feel("warm"); await wait(0.6); if (gone()) return; if (await say("youcame")) return; await wait(1.2); if (gone()) return;
    // she folds the rag
    T.M.look(_low); T.M.pose("polish", 0.4); T.M.feel("calm"); await wait(1.2); if (gone()) return; T.M.pose("stand", 0.4); T.M.look(T.headOf(T.L)); if (await say("dontyoucome")) return; T.L.feel("spent"); if (await say("whynotme")) return; await wait(0.3); if (gone()) return; if (await say("anybodycansend")) return; await out("mirel", 0.12); if (gone()) return; T.M.look(_lens); await wait(0.5); if (gone()) return; T.M.feel("warm"); if (await say("wantthem")) return; await wait(1.3); if (gone()) return;
    // her hand. It's wet
    await out("hands", 0.12); if (gone()) return; T.M.look(T.headOf(T.L)); T.L.look(T.M.B.handR); T.hold(0, 0); n.log.push("hand"); await over(0.8, k => T.hold(k, 0)); if (gone()) return; n.want = true; n.hit = false; const took = await when(() => n.hit, TH.hand); n.want = false; if (gone()) return; n.log.push(took ? "does" : "shetakes"); await over(took ? 0.55 : 1.0, k => T.hold(1, k, !took)); if (gone()) return; noise(0.05, 0.05, 700); rumble(0.3, 0.2, 90); T.L.look(T.headOf(T.M)); T.L.feel("smile"); T.M.feel("smile"); await wait(1.1); if (gone()) return; n.shot = "two"; if (await say("ipromise")) return; await wait(1.4); if (gone()) return; await out(null); if (gone()) return; T.hold(-1);
    // six: toward Lakewood
    await next(5); if (gone()) return; await some(0.3, 6); if (gone()) return; if (await say("whatsitnow")) return; await clean(); if (gone()) return; n.on = false; n.still = true; await wait(1.1); if (gone()) return; n.log.push("water"); void over(9.5, (k, t) => { U.uFlood.value = 0.02 + 0.98 * cl(t / 9.5) ** 1.15; }); await wait(6.4); if (gone()) return; if (await say("itsthursday")) return; await wait(1.4); if (gone()) return;
    await fade(1, 2.4, "#fff"); if (gone()) return; n.log.push("white"); await wait(0.8); if (gone()) return; if (n.res) n.res();
}
const _rub = new V3(-0.30, 26.75, -2.6), _low = new V3(0.05, 25.9, -2.6), _far = new V3(1.5, 18, -26), _lens = new V3(0.5, 26.7, -4);
export const COND = {}, PLACES = {}, SETS = { them: { need, enter } };
export const ACT = { thgo: () => new Promise(res => { if (N) N.res = res; else res(); }) };
export const BEATS = [{ id: "them", cut: true, from: { set: "them" }, steps: [["do", "thgo"]] }];
