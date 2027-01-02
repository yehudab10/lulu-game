// features/fivemin/comein.js — 6.9 THE DOOR, 6.10 THE LAST MINUTE (state "smCome"; chapter 6, docs/next/five/bigwater.md). By itself: storymode.html?storymode=1&try=door (&from=door|kerb: from there on).
// Every word and every pause is in this file. The street of 1.2 and 5.2 (dish.js › makePlace), wet, at four in the morning, with Bubbe's real rooms behind the door. The pictures are comeinpose.js, the faces and hands at the door atdoor.js, the kerb bunim.js.
// THE HAND: the cart would like to roll. A touch, and Lulu has it; after a while her hand gets tired, and the wheel begins to squeak. Nothing depends on it, nobody asks for it: whoever holds it has it quiet at that door.
import { steady } from "./steady.js";
import * as THREE from "three";
import { registerState, setState, ctx } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as D from "./dish.js";
import * as stage from "./stage.js";
import { ensureModels } from "../../models.js";
import { facts } from "./state.js";
import { fetchHome } from "./ears.js";
import { Rail } from "./drrail.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { promptAt } from "./night.js";
import { Gold } from "./sheet.js";
import { HIGH, ringing } from "./coinnotes.js";
import { SWEEP, sweeper, ease, wrap, tau } from "./trailkit.js";
import { EA } from "./east.js";
import { faces, stay } from "./guard.js";
import { waits } from "./waits.js";
import { sash } from "./second.js";
import { puts } from "./atdoor.js";
import { coatReady } from "./lulu.js";
import { feel, speaker, wetten, SHOT } from "./comeinpose.js";
import { makeTown } from "./townlights.js";

/** Seconds. up: Mirel's hand is up before it knocks · hush: nobody moves, and Bubbe only shakes her head · sit: until Lulu sits down by herself · more: until she gets up by herself · dawn: how long the sky takes · town: [up, all of it, down again] */
export const T = { up: 1.2, hush: 2.4, sit: 5, more: 5, dawn: 40, town: [6.6, 1.9, 2.4] };
/** The cart. holds: so long her hand keeps it (s) · roll: how fast it gets, how far at most (m) · every: metres from squeak to squeak */
export const HAND = { holds: 9, roll: [0.30, 1.15], every: 0.38 };
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, _a = new V3(), _b = new V3(), _c = new V3(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0);
/** Where: Mirel at the door; Bubbe behind it, and where she steps to · the kerb: Lulu, Bunim, the cart between them */
const AT = { M: [-9.52, 52.72], in: [-9.50, 54.35], B: [-9.50, 53.60], ear: 53.22, K: { L: [-2.98, 54.95], U: [-2.98, 56.65], C: [-2.30, 55.80] } };
const COINS = () => { for (let i = 0; i < 8; i++) N.gold.add(-2.05, 12 + i * 5.4); };
const FAR_ = D.ST.far + 11; let N = null; export const now = () => N;

Object.assign(X.NEEDS, { comein: ["cart-squeak", "coin", "knuckle", "front-door", "door-shuts", "one-bird", "sash", "earring-hand", "coin-picked", "coat-sleeve", "bulb-click", "kerb", "cart-sigh"] });
export const need = () => { fetchHome(); return Promise.all([D.need(), FOLK.ready("lulu", "mirel", "bubbe", "bunim", "zaidy", "coatHeld", "gem"), ensureModels(SWEEP), X.load("comein"), cartReady(), coatReady()]); };

/** Somebody, and where they are: go([[x, z, y?]…], v, face) walks there. */
function person(key, f) {
    const p = { key, f, x: 0, y: 0, z: 0, h: 0, v: 0, way: [], top: 1, still: "stand" }; N.S.set.scene.add(f.obj); return Object.assign(p, {
        put(x, z, h = p.h, y = 0) { Object.assign(p, { x, z, h, y, v: 0, way: [], turn: null }); f.obj.visible = true; return p; },
        go(way, v = 1.1, face = null) { return new Promise(res => { p.way = way.map(q => [...q]); p.top = v; p.face = face; p.res = res; }); },
        tick(dt) {
            const q = p.way[0]; let v = 0; if (q) { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), s = Math.min(d, p.top * dt); if (d > 1e-3) { p.x += dx / d * s; p.z += dz / d * s; p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 7); } if (q[2] != null) p.y += (q[2] - p.y) * tau(dt, 7); v = p.top; if (d < 0.04) p.way.shift(); if (!p.way.length) { p.turn = p.face; const r = p.res; p.res = null; if (r) r(); } }
            if (p.turn != null) p.h += wrap(p.turn - p.h) * tau(dt, 5); p.v += (v - p.v) * tau(dt, 9); p.steps(); p.stands(dt);
        },
        steps() { const w = p.v > 0.15; if (!p.own && !p.loose && w !== p.walks) { p.walks = w; f.pose(w ? "walk" : p.still, 0.3); } },
        stands(dt) { if (p.loose) { p.x = f.obj.position.x; p.z = f.obj.position.z; } else { f.obj.position.set(p.x, p.y, p.z); f.obj.rotation.set(0, p.h, 0); } f.update(dt, { walk: p.v > 0.15 ? p.v : 0, talk: talk.speaking() === key }); },
        pose(n, s = 0.4) { p.still = n; p.walks = false; f.pose(n, s); return p; } });
}

export function enter({ free = false, empty = null, from = free && new URLSearchParams(location.search).get("from") || "coat" } = {}) {
    HUD.prompt(""); const S = D.makePlace({ again: true, home: true, night: true, lamp: 0, blind: 0 }), sc = S.set.scene, root = new THREE.Group(); sc.add(root); S.update(0, 0, 50); S.snd.stop(); sc.traverse(o => { if (o.name === "StillUp") o.visible = false; }); S.set.sun.intensity = 0.42;
    N = { S, root, empty, free, from, V: X.mouth(), Z: waits(), t: 0, st: 0, phase: "", shot: "", snap: true, log: [], said: [], took: [], c: new V3(), l: new V3(), fov: 50, grip: 1, keep: 0, rv: 0, rolls: 0, squeaks: 0, touches: 0, dawn: 0, gilt: 0, lamp: 0, door: 0, sash: sash(S), sashK: 1, cart: makeCart({ turn: EA.turn }), cz: 51.6 };
    N.M = person("mirel", FOLK.mirel()); N.B = person("bubbe", FOLK.bubbe()); N.L = person("lulu", FOLK.lulu()); N.U = person("bunim", FOLK.bunim({ suit: true })); N.Y = person("zaidy", FOLK.zaidy()); N.say = speaker(N, () => N);
    N.M.f.wear({ coat: true, bag: true }); N.B.f.outside(true); N.B.f.wear({ earring: false }); N.U.f.hat("hands"); N.U.still = "hathands"; for (const p of [N.B, N.Y]) p.f.obj.visible = false; if (N.L.f.glasses) N.L.f.glasses(false);
    N.gold = new Gold(40, (u, v, o) => o.set(u, 0.012, v)); N.gold.U.uSize.value = 0.42; root.add(N.gold.obj); root.add(N.cart.obj); N.cart.level(1); N.cart.on = null;
    N.glow = new THREE.PointLight("#ffb54a", 4, 5.5, 1.6); N.glow.position.set(0, 1.35, 0.1); N.cart.obj.add(N.glow); N.key = new THREE.PointLight("#c8d4ff", 0, 7, 1.3); sc.add(N.key); N.spill = new THREE.SpotLight("#ffc27a", 0, 16, 0.62, 0.5, 1.0); N.spill.position.set(-4.6, 2.5, 56); N.spill.target.position.set(1.4, 0, 56); sc.add(N.spill, N.spill.target);
    N.arm = FOLK.coatArm(); N.arm.visible = false;
    N.wet = wetten(S); beam(); N.town = makeTown({ went: facts().went === "lulu" ? "lulu" : "them" }); A.setMusic(null); S.car.visible = false; steady(sc, 12); setState("smCome"); if (free) stage.fade(0, 0.9); void plays(N, from);
}
registerState("smCome", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); const n = N; N = null; input.stick2d = n.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && n.lbl != null) l.textContent = n.lbl; title(0); n.V.stop(0.6); if (n.gold.dispose) n.gold.dispose(); if (n.sweep) n.sweep.free(); n.town.free(); n.arm.free(); n.cart.dispose(); for (const p of [n.M, n.B, n.L, n.U, n.Y]) { p.f.hand = p.f.hand2 = null; p.f.obj.removeFromParent(); p.f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (p.f.own) p.f.own.dispose(); } n.S.dispose(); X.free("comein"); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "smCome", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.asks) });

// ───────────── what's over it ─────────────
/** The light over the roofs (she drove: it still goes round). */
function beam() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform float uK;void main(){float x=abs(v.x-.5)*2.;gl_FragColor=vec4(vec3(1.,.93,.74)*uK*(1.-x*x)*(1.-v.y)*.5,1.);}" })); m.position.set(-40, 13, 120); m.scale.set(9, 160, 1); m.rotation.order = "YXZ"; m.visible = false; N.S.own(m); N.S.set.scene.add(m); N.ray = m; }
/** The last words: one after another they go out. */
let card = null;
function title(k, gone = 0) {
    if (!k) { if (card) card.remove(); card = null; return; } if (!card) { card = document.createElement("div"); card.id = "smLast"; card.style.cssText = "position:fixed;left:0;right:0;top:46%;transform:translateY(-50%);text-align:center;pointer-events:none;z-index:26;color:#fff3d6;font:700 clamp(34px,8.6vmin,84px)/1.12 Fredoka,system-ui,sans-serif;letter-spacing:.04em;text-shadow:0 2px 24px rgba(0,0,0,.65)"; for (const w of ["BACK", "IN", "FIVE", "MINUTES"]) { const s = document.createElement("span"); s.textContent = w; s.style.cssText = "display:inline-block;margin:0 .16em;transition:opacity 1.1s"; card.append(s, " "); } document.body.appendChild(card); }
    card.style.opacity = k; [...card.querySelectorAll("span")].forEach((s, i) => { s.style.opacity = i > 0 && i > 3 - gone ? 0 : 1; });
}

// ───────────── time ─────────────
const wait = s => N.Z.wait(s), when = (f, max) => N.Z.when(f, max), over = (s, f) => N.Z.over(s, f);
const cut = (name, o = {}) => { N.shot = name; N.snap = true; N.over = o.over || 0; N.st = 0; N.was_ = { c: N.c.clone(), l: N.l.clone(), f: N.fov }; N.log.push([+N.t.toFixed(2), name]); };
const line = (id, after = 0.25) => N.say(id, after);
const head = p => p.f.B.head, hear = (n, o) => N.V.play(n, o), coin = (m, vol) => hear("coin", { ...ringing(m), vol }), spot = (x, y, z) => new V3(x, y, z), inHall = () => N.S.rooms.spot(-6.3, 1.2, 1.2, new V3());

async function plays(n, from) { if (from !== "kerb") await door(from === "door"); await last(from === "kerb"); if (N === n) { n.done = true; if (!n.free) facts().home = true; if (n.empty) n.empty(); } }

// ───────────── 6.9 ─────────────
async function door(cold) {
    const { M, B, U, L } = N; COINS(); N.phase = "coat"; const z = N.cz;
    N.cart.obj.position.set(EA.lane, 0.03, z); N.cart.obj.rotation.set(0, 0, 0); N.cart.obj.updateMatrixWorld(true); L.put(EA.lane - 0.42, z - 0.98, 0.15, 0.03); L.pose("stand", 0);
    // the coat, held out behind her, and she doesn't look
    if (!cold) {
        M.put(-2.45, 51.45, -PI / 2, 0.02); U.put(-2.35, 52.85, -2.2, 0.02); M.pose("stand", 0); L.put(-1.42, 50.95, -PI / 2 + 0.25, 0.03); L.f.look(head(M)); feel(U.f, "kind"); feel(M.f, "calm"); cut("coat"); await wait(0.5); M.f.wear({ coat: false }); M.pose("holdsout", 0.2); N.out = FOLK.coatOut(M.f); hear("coat-sleeve", { vol: 0.5 }); await wait(0.7); L.f.hand2 = { x: -2.02, y: 0.86, z: 51.22, w: 1, left: false, g: 0.8 }; await wait(0.6); N.out.free(); N.out = null; L.f.hand2 = null; N.arm.visible = true; M.pose("stand", 0.4); feel(L.f, "smile"); await wait(0.7);
    }
    M.f.wear({ coat: false }); N.arm.visible = true; N.phase = "door"; L.f.look(null); L.put(EA.lane - 0.42, z - 0.98, 0.15, 0.03); M.put(-1.9, 52.2, 0, 0.02); U.put(-1.9, 53.1, 0, 0.02);
    // the ninth, out of the cart; and off she goes
    cut("ninth"); N.keep = N.t + 3.5; void U.go([[-2.05, z + 0.95]], 0.7, 2.2); await M.go([[-1.85, z + 0.35]], 1.2, 1.75); M.pose("point", 0.3); M.f.hand = { x: EA.lane, y: 0.98, z: z + 0.1, w: 1, left: false, g: 0.7 }; await wait(0.6); M.f.pinch(FOLK.chocCoin()); coin(HIGH(8), 0.5); M.f.hand = null; M.pose("turncoin", 0.4); await wait(0.8);
    U.pose("shoes", 0.8); feel(U.f, "ashamed"); void M.go([[-2.6, 52.0], ...EA.way.map(([x, q]) => [x, q, x < EA.porch ? EA.high : 0.12]), [...AT.M, EA.high]], 1.35, 0); await wait(0.5); cut("goes"); await wait(2.7);
    // no light in the house. Her hand goes up; the last time, it came down again
    M.f.closeup(); B.f.closeup(); B.put(...AT.in, PI, EA.high); B.pose("fistup", 0); N.fist = FOLK.openHand(B.f); B.f.open = 0; feel(B.f, "caught"); feel(M.f, "up"); M.put(-9.35, 52.30, 0, EA.high); void M.go([[...AT.M, EA.high]], 1.0, 0); M.f.look(spot(AT.M[0], 1.75, 53.4)); cut("hand"); await wait(0.6); M.pose("knock", 0.8); await wait(T.up); M.pose("knocks", 0.2); M.f.knocked = 0; for (const [n, vol] of [[1, 0.9], [2, 0.8]]) { await when(() => M.f.knocked >= n, 1.2); hear("knuckle", { take: n, vol }); } await wait(0.18);
    // open, before her hand is down
    cut("opens"); hear("front-door", { vol: 0.8 }); void over(0.42, k => { N.door = k; }); void B.go([[...AT.B, EA.high]], 1.7, PI); M.f.look(head(B)); B.f.look(head(M)); await wait(1.15); void wait(0.5).then(() => M.pose("turncoin", 0.9));
    cut("B"); feel(B.f, "warm"); N.keep = Math.min(N.keep, N.t + 0.4); await line("everynightup", 0.1);
    // (does it? that's up to whoever has the handle)
    if (N.t >= N.keep) { squeak(0.75); N.answered = true; cut("M"); feel(M.f, "up"); M.f.look(N.cart.obj); await wait(0.8); M.f.look(head(B)); await wait(0.3); } else { cut("M"); feel(M.f, "up"); await wait(0.8); }
    cut("two"); feel(B.f, "leftoff"); await line("leftitoff", 0.5);
    cut("M"); feel(M.f, "old"); await line("yougotold", 0.15); cut("B"); feel(B.f, "knees"); await line("thekneesits", 0.4);
    cut("M"); feel(M.f, "sosay"); await line("sosayit", 0.4); cut("B"); feel(B.f, "keys"); await line("hehadkeys", 0.2); feel(B.f, "no"); await line("itoldhim", 0.3); cut("Mnear"); feel(M.f, "only"); await line("didyouthink", 0.6);
    // she opens her mouth, and shakes her head. Nobody moves
    cut("Bnear"); feel(B.f, "noword"); await wait(0.7); feel(B.f, "no"); { const to = spot(AT.M[0], 1.45, AT.M[1]); B.f.look(to); void over(1.7, (k, t) => { to.x = AT.M[0] + Math.sin(t * 5.4) * 0.42 * Math.sin(k * PI); }); } await wait(1.8); B.f.look(head(M));
    cut("far"); N.hush = true; if (N.t >= N.keep) { N.shoe = false; N.U.pose("shoes", 0.2); N.rolls = HAND.every * 2 - 0.10; N.rv = HAND.roll[0]; } await wait(T.hush); N.hush = false;
    // the earring: her hand opens; and nobody says anything
    cut("palm"); hear("earring-hand", { vol: 0.5 }); await over(0.9, k => { B.f.open = k; }); await wait(1.2);
    cut("ear"); void over(0.7, k => { B.z = lerp(AT.B[1], AT.ear, ease(k)); M.z = lerp(AT.M[1], AT.ear - 0.40, ease(k)); }); feel(M.f, "without"); feel(B.f, "held"); B.pose("holdstill", 0.5); M.f.look(inHall()); B.f.look(null); await wait(0.35); void puts(M.f, B.f); await wait(1.2); hear("earring-hand", { vol: 0.35, rate: 1.4 }); await wait(0.75); hear("earring-hand", { vol: 0.3, rate: 1.7 }); await wait(0.95); feel(M.f, "up"); M.f.look(head(B)); B.f.look(head(M)); void over(0.6, k => { B.z = lerp(AT.ear, AT.B[1], ease(k)); M.z = lerp(AT.ear - 0.40, AT.M[1], ease(k)); });
    await wait(0.45); M.pose("turncoin", 0.7); B.pose("stand", 0.6); cut("M"); feel(M.f, "forgive"); await wait(0.3); await line("dontforgive", 0.7); cut("B"); feel(B.f, "soup"); await wait(0.3); await line("theressoup", 0.5); cut("Mnear"); feel(M.f, "five"); await wait(0.4); await line("fiveminutesin", 0.4);
    // in
    cut("goesin"); M.f.closeup(false); B.f.closeup(false); M.f.look(null); B.f.look(null); void B.go([[-8.9, 54.5, EA.high], [-8.7, 55.4, EA.high]], 0.95); await wait(0.25); void M.go([[-9.5, 54.3, EA.high], [-9.3, 55.6, EA.high]], 1.05); await when(() => M.z > 54.35, 3); void over(0.8, k => { N.door = 1 - k; }); await wait(0.7); hear("door-shuts", { vol: 0.7 }); await wait(0.4); cut("light"); L.f.look(null); await wait(0.6); hear("bulb-click", { vol: 0.5 }); N.lampTo = 1; await wait(0.3); L.f.look(spot(-4.2, 1.6, 56)); U.f.look(spot(-4.2, 1.6, 56)); feel(U.f, "kind"); await wait(1.1);
}

// ───────────── 6.10 ─────────────
async function last(cold) {
    const { M, B, U, L } = N, K = AT.K; if (cold) { N.lampTo = 1; COINS(); } N.phase = "kerb"; N.arm.visible = false; M.f.obj.visible = B.f.obj.visible = false; M.f.pinch(null); if (N.fist) N.fist.free();
    N.rolls = N.rv = 0; N.cz = K.C[1]; N.cart.obj.position.set(K.C[0], 0.03, K.C[1]); N.cart.obj.rotation.set(0, 0, 0); L.f.wear({ coat: true }); if (!N.free) facts().coat = true; L.put(K.L[0] + 0.85, K.L[1] - 0.1, -PI / 2 + 0.5, 0.02); L.pose("stand", 0);
    // the kerb, his handkerchief over it, and down (the stone's edge is 0.42 before him; then 0.35 behind him)
    U.f.look(null); feel(U.f, "kind"); U.put(D.ST.kerb + 0.42, K.U[1], -PI / 2, 0.02); U.f.hat("knee"); U.f.hanky(true); U.pose("wipes", 0); L.f.look(head(U)); cut("kerb"); hear("coat-sleeve", { vol: 0.3 }); N.near = [K.L[0] + 0.1, 0.35, K.L[1]]; const sits = when(() => N.hit, T.sit); await wait(1.3); U.f.hanky(false); U.pose("stand", 0.5); await wait(0.3); U.turn = PI / 2; U.x = D.ST.kerb + 0.35; await wait(0.6); hear("kerb", { vol: 0.4 }); const down = self(U, U.f.low(1.5));
    await sits; N.near = null; L.f.look(null); L.put(K.L[0] + 0.04, K.L[1], PI / 2, 0.02); L.pose("kerb", 0.7); hear("kerb", { vol: 0.4, rate: 1.15 }); await down;
    // nothing; and then one across the street, and the house next to it: one sees it on their faces
    N.dawnTo = true; cut("sit"); await wait(1.3); hear("bulb-click", { vol: 0.4, rate: 0.92 }); N.gild = 0.45; await wait(0.35); L.f.look(spot(FAR_, 3.2, 53)); U.f.look(spot(FAR_, 3.2, 53)); await wait(0.9); hear("bulb-click", { vol: 0.34, rate: 1.05 }); N.gild = 0.8; await wait(0.3); L.f.look(spot(FAR_, 3.6, 62)); feel(L.f, "smile"); await wait(0.8);
    await lights(); N.gild = 1; L.f.look(null); U.f.look(null); cut("sit"); await wait(1.4);
    // the window, the one she always hands the dish out of
    B.f.outside(false); B.put(-4.32, 56.0, PI / 2, EA.high); B.pose("stand", 0); hear("sash", { vol: 0.7 }); await over(0.8, k => { N.sashK = 1 - k; }); B.pose("wave", 0.3); feel(B.f, "warm"); cut("arm"); await wait(0.6); L.f.look(head(B)); await line("comeinsoup", 0.2); U.f.look(head(B));
    N.near = [K.L[0] + 0.2, 0.75, K.L[1]]; await when(() => N.hit, T.more); N.near = null; L.f.look(null); L.pose("stand", 0.7); L.put(K.L[0] + 0.55, K.L[1], PI / 2, 0.02); await wait(0.7); cut("okay"); feel(L.f, "smile"); L.f.look(head(B)); await wait(0.4); await line("okaylast", 0.6);
    cut("in"); L.f.look(null); U.f.look(null); const way = [[-2.6, 52.2, 0.02], [-4.4, 51.5, 0.12], [-6.0, 50.9, 0.12], [-7.4, 51.3, EA.high], [-9.5, 52.0, EA.high], [-9.5, 54.2, EA.high], [-9.2, 55.4, EA.high]], a = L.go(way, 1.8), b = (async () => { await self(U, U.f.rise2(1.5)); U.f.hat("hands"); U.still = "hathands"; await U.go(way, 1.75); })(); await wait(2.6); B.pose("stand", 0.4); void over(0.6, k => { N.door = 0.62 * k; }); await when(() => L.x < -8.9 && U.x < -7.2, 14);
    // we stay outside. It rolls, all by itself
    cut("alone"); await Promise.all([a, b]); N.door = 0.16; table(); N.lampTo = 0.32; await wait(0.6); N.rolling = true; await wait(3.4); N.rolling = false; coin(HIGH(8), 0.8); N.gold.add(K.C[0] + 0.45, N.cz + 0.35); await wait(1.4);
    cut("window", { over: 3.5 }); await wait(6.0); N.sweep = sweeper(N.root, new Rail([[-0.5, 20], [-0.5, 118]])); N.sweep.go(59); cut("end", { over: 3 }); await wait(6.0);
    await over(1.4, k => title(Math.max(0.01, k))); await wait(1.8); for (let i = 1; i <= 3; i++) { title(1, i); await wait(1.15); } await wait(2.4); await stage.fade(1, 1.6); title(0);
}
/** The town puts its lights on: straight up, all of it, down again (townlights.js). The near ones click; then every ring further out is a coin's note, higher and softer. */
async function lights() {
    const W = N.town, n = N; N.phase = "town"; N.shot = "town"; N.log.push([+N.t.toFixed(2), "town"]); const long = W.go(...T.town), near = [16, 24, 33, 42, 52].map(W.lit), far = [70, 100, 145, 205, 290, 400, 530, 640].map(W.lit); near.forEach((t, i) => void wait(t).then(() => hear("bulb-click", { vol: 0.34 - i * 0.045, rate: 0.94 + (i % 3) * 0.07 }))); far.forEach((t, i) => void wait(t).then(() => coin(HIGH(i), 0.34 - i * 0.025))); void wait(W.first + W.up).then(() => hear("one-bird", { vol: 0.5 }));
    await wait(long); if (N !== n) return; W.on = false; N.S.set.show(); N.phase = "kerb"; N.lights = true; }
/** He goes a little way by himself (bunim.js moves him): so long he isn't put anywhere. */
async function self(p, way) { p.loose = true; await way; p.loose = false; }
/** Five heads round a table. */
function table() { const at = (p, x, z, h, pose) => { const v = N.S.rooms.spot(x, 0, z, new V3()); p.put(v.x, v.z, h, v.y); p.own = false; p.pose(pose, 0); }; at(N.M, -1.80, 0.30, PI / 2, "sit"); at(N.U, -1.82, 0.84, PI / 2, "sit"); at(N.L, -1.10, -0.24, 0, "sit"); at(N.Y, -1.52, 1.26, 2.5, "sit"); at(N.B, -0.62, -0.62, 0.3, "stand"); N.B.f.act("wag"); feel(N.L.f, "laugh"); feel(N.M.f, "smile"); feel(N.Y.f, "five"); }

// ───────────── the picture ─────────────
function view(dt) {
    const c = N.S.set.camera, up = c.aspect < 1, s = (N.shots || SHOT)[N.shot]; if (!s) return; N.st += dt; let fov;
    if (s.face) { const f = N[s.face], o = N[s.face === "M" ? "B" : "M"]; if (N.snap) { f.f.obj.updateWorldMatrix(true, true); N.fp = head(f).localToWorld(new V3(0, 0.10, 0.06)); N.fh = Math.atan2(o.x - f.x, o.z - f.z); } const a = N.fh + (s.face === "M" ? -1 : 1) * s.by * PI / 180, d = s.d[+!up] - s.slow * N.st; _b.copy(N.fp); _a.set(_b.x + Math.sin(a) * d, _b.y + s.low, _b.z + Math.cos(a) * d); _b.y += up ? -0.02 : -0.03; if (s.aside) { _b.x -= Math.cos(a) * s.aside; _b.z += Math.sin(a) * s.aside; } fov = s.fov[+!up]; }
    else { const [f, l, w] = s[up ? "t" : "w"]; _a.set(...f); _b.set(...l); if (s.slow) _a.lerp(_b, Math.min(0.25, s.slow * N.st / 3)); fov = w; }
    if (N.over && N.st < N.over) { const k = ease(N.st / N.over); _a.lerpVectors(N.was_.c, _c.copy(_a), k); _b.lerpVectors(N.was_.l, _c.copy(_b), k); fov = lerp(N.was_.f, fov, k); }
    N.c.copy(_a); N.l.copy(_b); N.fov = fov; N.snap = false; c.position.set(_a.x, _a.y + Math.sin(N.t * 0.8) * 0.004, _a.z); c.quaternion.setFromRotationMatrix(_m.lookAt(c.position, _b, UP)); c.fov = fov; c.near = 0.06; c.updateProjectionMatrix(); c.updateMatrixWorld();
    // a little light from beside the lens for a face; the lamp in the street does the rest
    const lit = (s.key ?? (s.face ? 2.6 : 0)) * (1 + 0.9 * (N.shot === "sit" ? N.gilt : 0)); N.key.position.set(lerp(_a.x, _b.x, 0.15) - 0.5, _a.y + 0.75, lerp(_a.z, _b.z, 0.15)); N.key.intensity += (lit - N.key.intensity) * (N.st < 0.05 ? 1 : tau(dt, 6)); const at = s.see || s.face || ""; faces(c, ...[...at].map(k => N[k].f)); if (s.stay) stay(c);
}

// ───────────── every picture ─────────────
const tap = () => { const p = !!(input.pressed.interact || input.pressed.confirm); if (p) input.pressed.interact = input.pressed.confirm = false; return p; };
const squeak = v => { N.squeaks++; hear("cart-squeak", { vol: v }); };
/** It rolls; and a hand holds it. Nobody's hand: Bunim's shoe stops it, and after a while pushes it back a little. */
function rolling(dt, hit) {
    const was = N.rolls;
    if (N.phase === "door") {
        const mv = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.35; if (hit || mv) { if (N.t > N.keep - 2 || N.rolls > 0.05) { rumble(0.08, 0.2, 40); hear("cart-sigh", { vol: 0.25 }); N.touches++; } N.keep = N.t + HAND.holds; N.rv = 0; }
        const held = N.t < N.keep; N.grip += ((held ? 1 : 0) - N.grip) * tau(dt, held ? 10 : 3); if (held) N.rolls = Math.max(0, N.rolls - 0.30 * dt); else if (N.shoe) { N.rv = 0; if ((N.shoeT += dt) > 5) N.rolls = Math.max(0, N.rolls - 0.28 * dt); } else { N.rv = Math.min(HAND.roll[0], N.rv + 0.12 * dt); N.rolls = Math.min(HAND.roll[1], N.rolls + N.rv * dt); if (N.rolls >= HAND.roll[1] && !N.shoe) { N.shoe = true; N.shoeT = 0; hear("kerb", { vol: 0.35 }); N.U.pose("shoe", 0.35); } } if (N.shoe && N.rolls < 0.3) { N.shoe = false; N.U.pose("shoes", 0.6); }
    } else if (N.rolling) { N.rv = Math.min(0.42, N.rv + 0.25 * dt); N.cz += N.rv * dt; const g = N.gone || 0; N.gone = g + N.rv * dt; if (Math.floor(N.gone / HAND.every) > Math.floor(g / HAND.every)) squeak(0.55); } else N.rv = 0;
    if (N.rolls > was && Math.floor(N.rolls / HAND.every) > Math.floor(was / HAND.every)) squeak(0.6); N.cart.obj.position.z = N.cz + N.rolls; N.cart.tick(dt, dt ? (N.rolls - was) / dt + (N.rolling ? N.rv : 0) : 0, 0);
}
/** The light from across the street, on their faces; and once the town is lit, on everything a little. */
const _cool = new THREE.Color("#c8d4ff"), _gold = new THREE.Color("#ffb45e");
function gild(dt) { N.gilt += ((N.gild || 0) - N.gilt) * tau(dt, 9); const g = N.gilt; if (N.phase === "kerb") N.key.color.copy(_cool).lerp(_gold, Math.min(1, g * 1.4)); if (N.lights) { N.S.set.hemi.color.lerp(_gold, 0.34 * (1 - ease(N.dawn) * 0.5)); if (!N.still) { N.still = true; N.S.set.scene.traverse(o => { if (o.name === "StillUp") o.visible = true; else if (o.isInstancedMesh && o.material.name === "Window" && o.material.emissive) { o.material.color.set("#2a1c10"); o.material.emissive.set("#ffae55"); o.material.emissiveIntensity = 0.8; } }); } } }
const _blue = new THREE.Color("#5f7fae"), _day = new THREE.Color("#c4d4ec");
function tick(dt) {
    const n = N, { M, B, U, L, S } = N; N.t += dt; thumbs.pedals(false); thumbs.stick("off"); if (!stage.world.run) talk.tick(dt); N.hit = tap(); N.Z.tick(dt); if (N !== n) return;
    {
        rolling(dt, N.hit); if (N.phase === "door") { N.cart.obj.updateMatrixWorld(true); _a.set(HANDLE.x, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); L.f.hand = N.grip > 0.02 ? { x: _a.x, y: _a.y, z: _a.z, w: N.grip, left: true, g: 0.8 } : null; L.z = N.cz + N.rolls * 0.6 - 0.98; } else L.f.hand = null; if (N.out) N.out.update(dt);
        for (const p of [M, B, U, L, N.Y]) if (p.f.obj.visible) p.tick(dt);
    }
    if (N.arm.visible) N.arm.on(L.f);
    // the light: the kitchen, the sky, and (she drove) the one over the roofs
    const R = S.rooms; if (N.lampTo) N.lamp += (N.lampTo - N.lamp) * tau(dt, 9); R.A.lamp = N.lamp; R.A.door = N.door; N.spill.intensity = 14 * N.lamp; N.glow.intensity = N.shot === "okay" ? 1 : 4; N.wet(N.lamp, N.dawn, S.set.camera); N.sash(N.sashK); if (N.dawnTo) N.dawn = Math.min(1, N.dawn + dt / T.dawn); { const k = ease(N.dawn); S.set.hemi.intensity = lerp(1.35, 1.9, k); S.set.scene.background.set("#14244c").lerp(_blue, k); if (S.set.scene.fog) S.set.scene.fog.color.copy(S.set.scene.background); S.set.hemi.color.set("#5a72a8").lerp(_day, k * 0.7); gild(dt); }
    N.ray.visible = facts().went === "lulu" && N.phase === "kerb"; if (N.ray.visible) { N.ray.rotation.set(-PI / 2, N.t / 7 * PI * 2, 0); N.ray.material.uniforms.uK.value = 0.9 * (1 - N.dawn * 0.5); }
    if (N.sweep) N.sweep.tick(dt, { s: 90, stands: true, left: 0, coins: [{ u: AT.K.C[0] + 0.45, v: N.cz + 0.35 }] }); N.gold.tick(dt); N.V.tick(); S.update(dt, 0, 52); S.snd.stop(); if (N.phase === "town") N.town.tick(dt); else view(dt);
    // ✋: only where something's under it. At the door it's there all the time, like the handle: it doesn't come and go, it doesn't ask
    const slips = N.phase === "door" && N.t > N.keep + 0.3 && N.rolls > 0.03 && N.rolls < HAND.roll[1], seen = slips && /^(ninth|goes|far)$/.test(N.shot); N.asks = !ctx.paused && (!!N.near || N.phase === "door");
    if (!ctx.paused && (N.near || seen)) { if (N.near) _a.set(...N.near); else _a.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); promptAt(glyph("interact"), _a, S.set.camera, 26); N.asked = true; } else if (N.asked) { N.asked = false; HUD.prompt(""); }
}

export const COND = {}, PLACES = {}, SETS = { comein: { need, enter } };
export const ACT = { /** The scene plays itself, to its end. */ cmover: () => new Promise(res => { const n = N; if (!n || n.done) res(); else n.empty = res; }) };
export const BEATS = [{ id: "comein", cut: true, from: { set: "comein", mirel: "none" }, steps: [["do", "cmover"]] }];
