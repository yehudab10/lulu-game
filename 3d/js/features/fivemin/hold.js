// features/fivemin/hold.js — 5.7 HOLD IT STILL (chapter 5, docs/next/five/trail.md), state "smHold", played on holdset.js. The names of its deeds begin with hd….
// The light lies on the road by itself; nothing is held down. The wind comes over the water, one sees it: a dark stripe, two seconds before. It pushes the light off, one nudge (✋, a tap, a thumb that draws, the stick) and it's back.
// Off the road: brake lights, one after another, and they wait. On it: they go on, and whoever is through says so with the horn. Everybody who drives off is heard to arrive.
// It begins in the first light, with the sun just up; from one breath to the next it's 1962: dark, water on both sides, a dozen cars. (All of it is a minute.)
// Then nobody. The water closes. Two small yellow lights at the bend, just as big as all the others were. Nothing says one may stop; whoever holds it to the end sees it get light. LETTING GO IS DOING NOTHING: the light slides off, it's dark, and any touch brings it back.
// While cars are on the road the young hand sees to it herself, whoever does nothing: they all get through.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as X from "./sound.js";
import { facts } from "./state.js";
import { fade, fetchSounds } from "./stage.js";
import * as THUMBS from "./thumbs.js";
import { lines, makeHold, ROAD, wide } from "./holdset.js";
import * as HANDS from "./holdhand.js";
import { horn } from "./holdhorn.js";
import { looks } from "./holdcars.js";
import * as ALOFT from "./aloft.js";
import { padSign } from "./night.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** lead: one sees the wind come for so long · every: from one gust to the next · push: how far it moves the light (radians; empty: once nobody's there any more) · help: so long the cars wait, then she does it herself
 *  astray: a hand that keeps the light off the road for so long: while there's somebody to bring through she takes it back and holds it (keeps: how long, every time more: longer), after that it's a hand that has let go
 *  let: so long after a gust nobody answered the light begins to slide · slide: how long it takes · dark: how long it stays dark, and may still be fetched back (letting go takes longer than holding on) · hair: how exactly the light must lie for the two lights to be there
 *  first: the one gust while there are cars comes so long after they've begun · lights: the two are there so long after the water has closed · then: and the one gust after that · five: so long after the water has closed the five minutes are over (s)
 *  cars: how many before the last one · gap, v: from one to the next, how fast · door: the last one gets in so long after they've begun, while the others are still on the road · his: how fast he drives · intro: so long the hand waits */
export const HOLD = { lead: 2.0, every: 11, push: 0.088, empty: 0.040, help: 3.0, astray: 6, keeps: 9, longer: 6, let: 2.6, slide: 5, far: 0.46, dark: 4, hair: 0.0125, first: 4.2, his: 16, door: 2.2, lights: 1.4, then: 5, five: 16, cars: 12, gap: 14.8, v: 12.5, intro: 5 };
/** How light it is, and how high the sun, when it begins, and in the morning after */
const FIRST = [0.40, 0.012], AFTER = [0.95, 0.10];
const HIS = "#2e6a52";
let N = null; export const now = () => N;
export const need = () => { fetchSounds("lamp"); X.load("hold"); return Promise.all([HANDS.need(), ALOFT.need()]); };

// ── the pictures ── [from, to, how wide] upright · the same sideways
const SHOT = {
    out: { t: [[0.05, 27.52, -0.34], [0.02, 23.35, -10.0], 62], w: [[0.05, 27.42, -0.40], [0.02, 24.30, -10.0], 50] },
    // (the longer she looks at them, the nearer they are)
    stare: { t: [[0.05, 27.46, -0.42], [0.03, 23.95, -10.0], 45], w: [[0.05, 27.38, -0.46], [0.03, 23.95, -10.0], 36] },
    hands: { t: [[0.08, 27.46, -0.62], [0.02, 25.60, -2.55], 52], w: [[0.05, 27.40, -0.66], [0.02, 25.85, -2.40], 33] },
    bend: { t: [[0.05, 27.52, -0.34], [0.2, 0, -232], 6.6], w: [[0.05, 27.30, -0.62], [0.2, 0, -232], 4.6] },
};

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = makeHold({ dawn: true, sun: 0.21, low }), H = {}; for (const k of ["lulu", "young", "mirel"]) { H[k] = HANDS.hand(k, S.set); H[k].visible = false; }
    const arm = new THREE.Group(); arm.position.copy(S.tiller.position); S.room.add(arm); arm.add(H.lulu, H.young, H.mirel); const W = X.storm("hold"), L = X.lamp(W);
    N = { S, H, arm, W, L, E: X.hold(W, L), low, t: 0, w: [], log: [], shot: "", c: new V3(), l: new V3(), fov: 60, from: null, phase: "before", th: 0, goal: 0, rate: 7, armA: 0, holds: true, touch: 0, lastTouch: -9, brace: 0, off: 0, gust: null, next: 1e9, side: 1, cars: [], out: 0, through: 0, total: 0, fetched: false, two: 0, still: 0, calm: 0.5, beam: 1, want: false, tap: false, f: { on: false }, res: null, wind: 0 };
    S.U.uWind.value.set(-2, -27, 1); S.U.uDawn.value = 1; sunAt(FIRST); S.lay(written()); A.setMusic(null); cut("out"); arms(0); lens(0); setState("smHold"); void play(N);
}
const sunAt = ([d, y]) => { const U = N.S.U; U.uDay.value = d; U.uSun.value.y = y; U.uStars.value = cl(1 - d * 2.6); if (N.S.gold) N.S.gold.day(d); };
const written = () => lines(facts().wrote, facts().own);
registerState("smHold", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); for (const [k, f] of FINGER) addEventListener(k, f, true); A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); for (const [k, f] of FINGER) removeEventListener(k, f, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const n = N; N = null; n.W.stop(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "hdHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });
const free = e => !(e.target && e.target.closest && e.target.closest("button,.btn,#touch [id^=tx_]")) && !ctx.paused;
const FINGER = [["pointerdown", e => { if (!N || !free(e)) return; N.tap = true; N.f = { on: true, id: e.pointerId, x: e.clientX, dx: 0, far: 0 }; }], ["pointermove", e => { const f = N && N.f; if (!f || !f.on || f.id !== e.pointerId) return; f.dx += e.clientX - f.x; f.far += Math.abs(e.clientX - f.x); f.x = e.clientX; }], ["pointerup", e => { if (N && N.f.id === e.pointerId) N.f.on = false; }], ["pointercancel", e => { if (N && N.f.id === e.pointerId) N.f.on = false; }]];

// ── time, and what one waits for (all of it the story's own time: a pause stops it) ──
const when = (fn, max = 1e9) => new Promise(res => N && N.w.push({ fn, max, t: 0, res })), wait = s => when(() => false, s);
const cut = name => { N.shot = name; N.from = null; N.snap = true; }, glide = (name, sec) => { N.from = { c: N.c.clone(), l: N.l.clone(), f: N.fov, t: 0, sec }; N.shot = name; };
async function press(max) { const n = N; n.want = true; n.hit = false; const r = await when(() => n.hit, max); n.want = false; n.log.push(r ? "does" : "byitself"); return r; }

// ── the hand and the light ──
const holding = p => p === "cars" || p === "last" || p === "empty";
/** Somebody touched it: back on the road, and firm for as long as the wind that's just coming. */
function nudge() {
    const n = N; n.lastTouch = n.t; n.touch++; n.brace = HOLD.lead + 0.5; if (n.phase === "letting") { n.phase = "empty"; n.fetched = true; n.still = 0; n.log.push("fetched"); n.next = 1e3; n.gust = null; }
    if (Math.abs(n.goal) > 0.004) { n.goal = 0; n.rate = n.holds ? 7 : 4.2; n.coming = true; rumble(0.25, 0.35, 70); } else rumble(0.08, 0.2, 35);
    n.off = 0;
}
/** What thumb and stick ask for, in radians; the road holds on to the light a little as it goes by. */
function steer(dt) {
    const n = N; if (n.keep > 0) { n.f.dx = 0; return false; } const x = input.moveX || 0, c = n.S.set.camera, per = 2 * Math.atan(Math.tan(c.fov * PI / 360) * c.aspect) / innerWidth; let d = 0; if (n.f.on && n.f.far > 7) { d = n.f.dx * per * 1.15; } else if (Math.abs(x) > 0.25) d = x * 0.30 * dt; n.f.dx = 0; if (!d) { if (n.steers) { n.steers = false; n.catch = 0; if (Math.abs(n.goal) < 0.040) { n.goal = 0; n.coming = true; } } return false; }
    if (!n.steers) { n.steers = true; n.lastTouch = n.t; n.touch++; n.catch = 0; if (n.phase === "letting") nudge(); if (n.gust && n.gust.t < HOLD.lead) n.brace = HOLD.lead + 0.5; } n.lastTouch = n.t; n.off = 0;
    if (n.goal === 0) { n.catch += d; if (Math.abs(n.catch) < 0.028) return true; n.goal = Math.sign(n.catch) * 0.006; n.catch = 0; return true; } const g = n.goal + d; if (g * n.goal <= 0) { n.goal = 0; n.catch = 0; n.brace = Math.max(n.brace, 1); click(); return true; } n.goal = cl(g, -0.42, 0.42); n.rate = 13; return true;
}
const click = () => { N.E.back(); rumble(0.2, 0.3, 40); };
function wind(dt) {
    const n = N, P = n.phase, U = n.S.U, G = n.gust; if (!G) { n.wind = Math.max(0, n.wind - dt * 0.5); U.uGust.value.set(-900, 1, 0, 0); if (holding(P) && Math.abs(n.goal) < 0.01 && (n.next -= dt) <= 0) { n.gust = { t: 0, dir: n.side }; n.side = n.gusts % 3 === 1 ? -n.side : n.side; n.gusts = (n.gusts || 0) + 1; n.E.gust(n.gust.dir); n.log.push("gust"); } return; }
    G.t += dt; const k = G.t / HOLD.lead; U.uGust.value.set(-G.dir * (6 + 118 * (1 - k)), G.dir, ease(G.t / 0.35) * (1 - ease((G.t - HOLD.lead - 0.9) / 0.9)), 0); n.wind = G.t < HOLD.lead ? 0.25 + 0.4 * ease(k) : Math.max(0.2, 1 - (G.t - HOLD.lead) * 0.5); U.uWind.value.x = lerp(U.uWind.value.x, G.dir * (4 + 15 * n.wind), tau(dt, 3));
    if (!G.hit && G.t >= HOLD.lead) { G.hit = true; if (n.brace > 0) { n.shiver = 1; n.log.push("held"); rumble(0.35, 0.25, 160); } else { n.goal = G.dir * (P === "empty" ? HOLD.empty : HOLD.push); n.rate = 3.4; n.log.push("pushed"); rumble(0.5, 0.35, 220); } }
    if (G.t > HOLD.lead + 1.8) { n.gust = null; n.next = 1e3; }
}
function light(dt) {
    const n = N, P = n.phase; n.brace = Math.max(0, n.brace - dt); n.shiver = Math.max(0, (n.shiver || 0) - dt * 1.1); const was = n.th; n.th += (n.goal - n.th) * tau(dt, n.rate); if (n.coming && Math.abs(n.th - n.goal) < 0.004) { n.coming = false; if (n.goal === 0) { click(); n.log.push("back"); } }
    const off = Math.abs(n.th) > (P === "empty" ? HOLD.hair : 0.02), mine = n.t - n.lastTouch; if (off && holding(P)) n.off += dt; else n.off = 0;
    // (cars on the road: she sees to it herself, whoever does nothing)
    if ((P === "cars" || P === "last" || P === "empty" && !n.seen) && n.off > HOLD.help && mine > HOLD.help * 0.8 && !n.steers) { n.goal = 0; n.rate = 5; n.coming = true; n.off = 0; n.log.push("herself"); }
    // (a hand that never lets go and pushes the light off the road: nobody got through, and the five minutes hadn't even begun. It stayed like that for good)
    n.keep = Math.max(0, (n.keep || 0) - dt); n.astray = off && holding(P) && !n.keep ? (n.astray || 0) + dt : Math.max(0, (n.astray || 0) - dt * 2);
    if (n.astray > HOLD.astray && P === "empty" && n.seen) { n.astray = 0; n.phase = "letting"; n.lt = 0; n.sl = [n.th, Math.sign(n.th || 1)]; n.log.push("letgo"); }
    else if (n.astray > HOLD.astray && (P !== "empty" || n.shut >= 1)) { n.astray = 0; n.kept = (n.kept || 0) + 1; n.keep = HOLD.keeps + HOLD.longer * (n.kept - 1); n.brace = n.keep + 0.5; n.goal = 0; n.rate = 5; n.coming = true; n.off = 0; n.log.push("keeps"); }
    // (nobody on the road any more: the light slides away)
    if (P === "empty" && n.seen && n.off > HOLD.let && mine > HOLD.let) { n.phase = "letting"; n.lt = 0; n.sl = [n.th, Math.sign(n.th || 1)]; n.log.push("letgo"); }
    if (n.phase === "letting") { n.lt += dt; const k = cl(n.lt / HOLD.slide); n.goal = n.th = lerp(n.sl[0], n.sl[1] * HOLD.far, k * k * (1.6 - 0.6 * k)); n.beam = 1 - ease((k - 0.55) / 0.45); if (n.lt > HOLD.slide + HOLD.dark) { n.phase = "done"; n.kind = n.fetched ? "again" : "once"; n.log.push(n.kind); } } else if (n.phase !== "done" && n.phase !== "turn") n.beam += (1 - n.beam) * tau(dt, 2.6);
    n.S.U.uTh.value = n.th + n.shiver * n.shiver * 0.006 * Math.sin(n.t * 31); n.S.U.uBeam.value = n.beam; n.L.round(dt, Math.abs(n.th - was) / Math.max(dt, 1e-3) * 0.6); n.E.update(dt, { cars: n.cars || [], beam: n.beam });
    // the two at the bend: there while the light lies on them, gone at a hair's breadth
    if (P === "empty") n.still += dt; const there = n.phase === "empty" && n.shut >= 1 && n.still > (n.seen ? 0.9 : HOLD.lights) && Math.abs(n.th) < HOLD.hair && n.beam > 0.8; if (there && !n.seen) { n.seen = true; n.keep = 0; /* (nobody left to bring through: from here on it's this hand's) */ n.log.push("two"); n.next = HOLD.then - HOLD.lights; glide("stare", 16); } if (!there && Math.abs(n.th) >= HOLD.hair) n.still = Math.min(n.still, 0.3); n.two += ((there ? 1 : 0) - n.two) * tau(dt, there ? 1.7 : 22); n.S.U.uTwo.value = n.two * (0.93 + 0.07 * Math.sin(n.t * 2.3));
}

// ── who is on the road ──
const carNo = i => ({ i, s: 0, v: HOLD.v, brake: 0, br: 0, seen: 0, lamp: 1, off: Math.sin(i * 2.7) * 0.32, ...looks(i) });
function string() { const n = N; n.cars = []; n.total = HOLD.cars; for (let i = 0; i < HOLD.cars; i++) { const c = carNo(i); c.s = 20 + (HOLD.cars - 1 - i) * HOLD.gap; n.cars.push(c); n.out++; } }
const lies = s => Math.abs(N.th) * s < wide(s) * 0.86 && N.beam > 0.5;
function drive(dt) {
    const n = N, L = n.cars; if (!L.length && n.out >= n.total) { n.S.cars(L); return; } const last = L[L.length - 1]; if (n.out < n.total && (!last || last.s > 18 + HOLD.gap)) { const c = carNo(n.out); c.s = 18; if (last) c.s = Math.min(18, last.s - HOLD.gap); L.push(c); n.out++; }
    for (let i = 0; i < L.length; i++) {
        const c = L[i], a = L[i - 1], past = c.s > ROAD.bend - 3; let v = c.vmax || HOLD.v; if (!past && !lies(c.s + 5)) v = 0; if (a) { const g = a.s - c.s - 6.4; v = Math.min(v, Math.max(0, g * 1.5)); if (!past && a.br > 0.5 && a.seen > 0.20) v = 0; } if (c.v < 0.1 && a && a.v < 0.5 && !past) v = 0;
        c.v += cl(v - c.v, -7.5 * dt, 2.6 * dt); c.s += Math.max(0, c.v) * dt; const br = v < c.v - 0.5 || c.v < 0.35 ? 1 : 0; c.seen = br === c.br ? c.seen + dt : 0; c.br = br; c.brake += (br - c.brake) * tau(dt, 16); c.lamp = 1 - ease((c.s - ROAD.bend - 26) / 26);
        if (!c.said && c.s > ROAD.bend + 20) { c.said = true; n.through++; n.log.push("through"); if (!n.E.horn(c.last ? "his" : c.i, 0.30)) horn(c.last ? "his" : c.i, 0.30); }
    }
    while (L.length && L[0].s > ROAD.bend + 62) L.shift(); n.S.cars(L);
}

// ── every frame ──
function arms(dt) { const n = N, a = n.holds ? n.S.U.uTh.value : n.armA; if (n.holds) n.armA = a; n.arm.rotation.y = -a; }
function hold(on) { const n = N; if (n.holds === on) return; n.holds = on; n.H.young.on(on ? 1 : 0); }
function lens(dt) {
    const n = N, c = n.S.set.camera, P = (SHOT[n.shot] || n.U2.shot(n.shot))[c.aspect < 1 ? "t" : "w"]; let [a, b, f] = P; _a.set(...a); _b.set(...b); if (n.from) { const F = n.from; F.t += dt; const k = ease(F.t / F.sec); _a.lerpVectors(F.c, _a, k); _b.lerpVectors(F.l, _b, k); f = Math.exp(lerp(Math.log(F.f), Math.log(f), k)); if (k >= 1) n.from = null; } n.c.copy(_a); n.l.copy(_b); n.fov = f; const sway = n.shot === "bend" ? 0.1 : SHOT[n.shot] ? 1 : 0.5;
    c.position.copy(_a); c.position.x += Math.sin(n.t * 0.5) * 0.010 * sway; c.position.y += Math.sin(n.t * 0.83) * 0.006 * sway; _b.x += (n.shot === "out" || n.shot === "stare" ? cl(n.th, -0.16, 0.16) * 0.9 : 0) + n.wind * 0.03 * Math.sin(n.t * 9) * sway; c.up.set(0, 1, 0); c.lookAt(_b); if (Math.abs(c.fov - f) > 1e-3) { c.fov = f; } c.updateProjectionMatrix();
}
const _a = new V3(), _b = new V3();
/** When one sees which button it is: as long as her hand isn't on it yet; the first seconds, until somebody has used it; and whenever there's something to do, the wind coming or the light beside the road. Otherwise nothing says anything, and nothing says one may stop. */
const asks = n => n.want && (!holding(n.phase) && n.phase !== "letting" || !n.touch && n.phase === "cars" || !!n.gust && n.gust.t < HOLD.lead && !(n.brace > 0) || Math.abs(n.th) > (n.phase === "empty" ? HOLD.hair : 0.02) && !n.coming);
function tick(dt, Pr) {
    const n = N; n.t += dt; const use = !!(Pr && (Pr.interact || Pr.confirm)), tapped = n.tap; n.tap = false; if (n.want && (use || tapped)) n.hit = true; const on = holding(n.phase) || n.phase === "letting"; THUMBS.stick(on ? "soft" : "off");
    if (on) { if (use || tapped) nudge(); steer(dt); } wind(dt); if (N !== n) return; light(dt); if (n.phase === "letting" && n.lt > 0.5) hold(false); else if (!n.holds && n.phase !== "done") { n.armA = lerp(n.armA, n.th, tau(dt, 9)); if (Math.abs(n.armA - n.th) < 0.03) hold(true); } drive(dt); arms(dt);
    if (n.shut >= 1 && n.phase !== "done") { n.since = (n.since || 0) + dt; if (n.phase === "empty" && n.since > HOLD.five && n.two > 0.9 && n.still > 2.2) { n.phase = "done"; n.kind = n.fetched ? "again" : "five"; n.held = true; n.log.push(n.kind); } }
    const U = n.S.U; n.W.update({ t: n.t, wind: 0.12 + n.wind * 0.8, windZ: 0, calm: n.calm }); U.uWind.value.x += (-2 - U.uWind.value.x) * (n.gust ? 0 : tau(dt, 0.8)); lens(dt); n.S.update(dt, n.t); if (n.U2) { n.U2.day(U.uDay.value); n.U2.tick(dt); } padSign(n, asks(n) ? n.S.tiller.localToWorld(_a.set(0.16, 0, -1.50)) /* (beside the grip: right over it is the last car, just leaving) */ : null, n.S.set.camera);
    for (const q of [...n.w]) { q.t += dt; const r = q.fn(dt); if (r || q.t >= q.max) { n.w.splice(n.w.indexOf(q), 1); q.res(!!r); } }
}
/** Something runs from 0 to 1 in so many seconds. */
const over = (sec, f) => { let t = 0; return when(dt => { t += dt || 0; f(ease(t / sec), t); return t >= sec; }); };

// ── what happens ──
async function play(n) {
    const gone = () => N !== n, { S, H } = n, U = S.U; await wait(0.6); if (gone()) return; void talk.say("keepitthere"); await wait(1.5); if (gone()) return;
    // her hand on the brass, and Mirel's steps go down the stairs
    await press(HOLD.intro); if (gone()) return; H.lulu.visible = true; H.lulu.on(0); H.lulu.position.x = 0.45; await over(0.45, k => { H.lulu.position.x = lerp(0.42, 0, k); H.lulu.position.y = lerp(0.10, 0.03, k); }); if (gone()) return; H.lulu.on(1); n.E.hand(); rumble(0.2, 0.3, 40);
    n.E.steps(); await wait(0.9); if (gone()) return;
    // a clap, the lamp dips, the morning is gone; and it's another lamp, and another hand
    n.phase = "turn"; n.calm = 0.95; n.W.thunder(1, 0); rumble(0.7, 0.6, 320); void over(0.28, k => { sunAt([FIRST[0] * (1 - k), FIRST[1]]); }); await over(0.40, k => { n.beam = 1 - k; n.wind = 0.8 * k; }); if (gone()) return;
    S.rain.visible = true; U.uDawn.value = 0; sunAt([0, FIRST[1]]); U.uStars.value = 0; H.lulu.visible = false; H.young.visible = true; S.lay(null); U.uWet.value = 1; U.uRoad.value = ROAD.half; string(); await wait(0.45); if (gone()) return; n.L.lit(); await over(0.5, k => { n.beam = k; }); if (gone()) return;
    n.phase = "cars"; n.want = true; n.next = HOLD.first; n.log.push("cars");
    await wait(HOLD.door); if (gone()) return;
    // the last car, from right below, the door on the other side only just shut
    n.phase = "last"; n.E.door(); await wait(0.8); if (gone()) return; n.E.leaves(); { const c = carNo(99); Object.assign(c, { s: 24, v: 3, vmax: HOLD.his, last: true, col: HIS, load: -1, off: 0 }); n.cars.push(c); n.total++; n.out++; } await wait(0.9); if (gone()) return; n.log.push("voice"); void talk.say("backinfivethen");
    await when(() => n.through >= n.total); if (gone()) return; n.log.push("allthrough"); n.want = true;
    // and nobody. The water closes, from the sides, without a sound
    n.phase = "empty"; n.still = -1e3; n.shut = 0; n.gust = null; n.next = 1e3; await wait(0.4); if (gone()) return; n.calm = 0.35; n.E.closes(); await over(4.4, k => { U.uRoad.value = lerp(ROAD.half, -6, k); U.uEnd.value = 0.4 - 0.62 * k; }); if (gone()) return; n.shut = 1; n.still = 0; n.next = 12; n.log.push("closed");
    await when(() => n.phase === "done"); if (gone()) return; n.want = false; facts().waited = n.kind; await morning(n); if (gone()) return; if (n.res) n.res();
}
/** Whoever held it sees it get light, in a few seconds, as if they were five minutes; whoever let go: it's as dark as it can be, and out of it the morning comes. And there are two hands on the brass. */
async function morning(n) {
    const gone = () => N !== n, { S, H } = n, U = S.U; U.uDawn.value = 1; U.uSun.value.y = -0.03; if (n.held) { await over(3.2, k => { U.uDay.value = k * 0.55; U.uSun.value.y = -0.03 + 0.06 * k; n.beam = 1 - 0.8 * k; }); if (gone()) return; await fade(1, 0.6, "#ffd2a8"); if (gone()) return; } else { n.calm = 0.12; await wait(0.8); if (gone()) return; }
    U.uWet.value = 0; U.uTwo.value = n.two = 0; S.rain.visible = false; n.cars = []; n.goal = n.th = 0; n.armA = 0; n.holds = true; n.beam = 0.25; H.young.visible = false; H.lulu.visible = H.mirel.visible = true; H.lulu.on(1).position.set(0, 0, -1.435); S.tea.visible = true; U.uEnd.value = 0.4; H.mirel.on(1).position.set(0, 0, -1.565); S.lay(written()); cut("hands"); n.calm = 0.1;
    const from = n.held ? [0.75, 0.05] : [0, -0.03], to = AFTER; sunAt(from); if (n.held) void fade(0, 0.9, "#ffd2a8"); void over(n.held ? 3 : 2.6, k => sunAt([lerp(from[0], to[0], k), lerp(from[1], to[1], k)])); n.E.morning(); n.log.push("morning"); await wait(n.held ? 0.8 : 1.5); if (gone()) return;
    const say = async (...l) => { for (const id of l) { await talk.say(id); if (gone()) return true; } return false; };
    if (await say({ once: "thoughtsotoo", again: "iletgo", five: "thatsfivenow" }[n.kind])) return; await wait(0.1); if (gone()) return;
    // look
    glide("bend", 1.9); n.log.push("look"); if (await say("twolights")) return; await wait(0.35); if (gone()) return; if (await say("twopuddles")) return; await wait(0.4); if (gone()) return; glide("hands", 1.5); await wait(0.3); if (gone()) return;
    if (await say("lastcar", "goodseat")) return; await wait(0.1); if (gone()) return;
    // the one picture of the two of them: she gives her the tea, and looks at her, from the slippers up
    await fade(1, 0.3); if (gone()) return; const T = n.U2 = ALOFT.aloft(S); H.lulu.visible = H.mirel.visible = false; S.tea.visible = false; U.uSun.value.x = U.uSun.value.z = 0.85; T.show(true).give(0); T.dawn(1); T.M.feel("proud"); T.L.feel("spent"); T.L.look(T.tea); T.M.look(T.tea); T.day(U.uDay.value); T.post.visible = false; T.tick(0); cut("gives"); lens(0); n.log.push("tea"); await fade(0, 0.4); if (gone()) return;
    await over(1.3, k => T.give(k)); if (gone()) return; n.E.cup(); T.L.look(T.headOf(T.M)); T.L.feel("smile"); T.upward(0); await wait(0.3); if (gone()) return; await over(1.4, k => T.upward(k)); if (gone()) return; T.M.feel("warm"); n.log.push("up");
    await say("lookwhatcame"); await wait(0.8); if (gone()) return; await fade(1, 0.8, "#ffd2a8");
}
export const COND = {}, PLACES = {}, SETS = { hold: { need, enter } };
export const ACT = { hdgo: () => new Promise(res => { if (N) N.res = res; else res(); }) };
export const BEATS = [{ id: "hold", cut: true, from: { set: "hold" }, steps: [["do", "hdgo"]] }];
