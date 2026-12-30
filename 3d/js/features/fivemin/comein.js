// features/fivemin/comein.js — 6.8 THE WALK, 6.9 THE DOOR, 6.10 THE LAST MINUTE (state "smCome"; chapter 6, docs/next/five/bigwater.md). By itself: storymode.html?storymode=1&try=door (&from=door|kerb: from there on).
// A ROUGH VERSION: every word, every pause, simple pictures. All of its time is in this file.
// The street of 1.2 and 5.2 (dish.js › makePlace), at four in the morning, with Bubbe's real rooms behind the door. How somebody stands and looks is comeinpose.js.
// THE HAND: the cart would like to roll. A touch, and Lulu has it; after a while her hand gets tired, and the wheel begins to squeak. Nothing depends on it, nobody asks for it: whoever holds it has it quiet at that door.
import * as THREE from "three";
import { registerState, setState, ctx } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as voice from "./voice.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as D from "./dish.js";
import * as P from "./props.js";
import * as stage from "./stage.js";
import { ensureModels } from "../../models.js";
import { SAY } from "./lines.js";
import { facts } from "./state.js";
import { fetchHome } from "./ears.js";
import { Rail } from "./drrail.js";
import { Push } from "./push.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { promptAt } from "./night.js";
import { Gold } from "./sheet.js";
import { HIGH, ringing } from "./coinnotes.js";
import { SWEEP, sweeper, ease, wrap, tau } from "./trailkit.js";
import { EA } from "./east.js";
import { faces } from "./guard.js";
import { waits } from "./waits.js";
import { sash } from "./second.js";
import { poses, feel, SHOT } from "./comeinpose.js";

/** Seconds. untie: until she does it herself · up: Mirel's hand is up before it knocks · hush: nobody moves, after "No." · mouth: Bubbe's opens and shuts · past: Mirel looks past her · sees: the two pairs of feet · blue: on the kerb nothing happens, at least; most: at most · more: until somebody gets up by herself · dawn: how long the sky takes */
export const T = { untie: 5, up: 1.9, hush: 4.2, mouth: 1.6, past: 1.7, sees: 1.8, blue: 10, most: 24, more: 18, dawn: 40 };
/** The cart. holds: so long her hand keeps it (s) · roll: how fast it gets, how far at most (m) · every: metres from squeak to squeak */
export const HAND = { holds: 9, roll: [0.30, 1.15], every: 0.38 };
/** How long somebody takes to say a word: a guess, until the voices are made (then a line is as long as its voice). */
const PACE = { mirel: 0.40, bubbe: 0.34, bunim: 0.42, lulu: 0.32 };
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, _a = new V3(), _b = new V3(), _c = new V3(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0);
/** Where: Mirel at the door; Bubbe behind it, and where she steps to · the kerb: Lulu, Bunim, the cart between them */
const AT = { M: [-9.52, 52.72], in: [-9.50, 54.35], B: [-9.50, 53.60], K: { L: [-2.98, 54.85], U: [-2.98, 56.75], C: [-2.30, 55.80] } };
const COINS = () => { for (let i = 0; i < 8; i++) N.gold.add(-2.05, 12 + i * 5.4); };
let N = null; export const now = () => N;

Object.assign(X.NEEDS, { comein: ["cart-squeak", "coin", "knuckle", "front-door", "door-shuts", "one-bird", "sash", "earring-hand", "coin-picked", "coat-sleeve", "bulb-click", "kerb", "strap", "cart-sigh"] });
export const need = () => { fetchHome(); return Promise.all([D.need(), FOLK.ready("lulu", "mirel", "bubbe", "bunim", "zaidy", "coatHeld"), ensureModels(SWEEP), X.load("comein"), X.load("push"), cartReady()]); };

/** Somebody, and where they are: go([[x, z, y?]…], v, face) walks there. */
function person(key, f) {
    const p = { key, f, x: 0, y: 0, z: 0, h: 0, v: 0, way: [], top: 1, still: "stand" }; N.S.set.scene.add(f.obj); return Object.assign(p, {
        put(x, z, h = p.h, y = 0) { Object.assign(p, { x, z, h, y, v: 0, way: [], turn: null }); f.obj.visible = true; return p; },
        go(way, v = 1.1, face = null) { return new Promise(res => { p.way = way.map(q => [...q]); p.top = v; p.face = face; p.res = res; }); },
        tick(dt) {
            const q = p.way[0]; let v = 0; if (q) { const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), s = Math.min(d, p.top * dt); if (d > 1e-3) { p.x += dx / d * s; p.z += dz / d * s; p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 7); } if (q[2] != null) p.y += (q[2] - p.y) * tau(dt, 7); v = p.top; if (d < 0.04) p.way.shift(); if (!p.way.length) { p.turn = p.face; const r = p.res; p.res = null; if (r) r(); } }
            if (p.turn != null) p.h += wrap(p.turn - p.h) * tau(dt, 5); p.v += (v - p.v) * tau(dt, 9); p.steps(); p.stands(dt);
        },
        steps() { const w = p.v > 0.15; if (!p.own && w !== p.walks) { p.walks = w; f.pose(w ? "walk" : p.still, 0.3); } },
        stands(dt) { f.obj.position.set(p.x, p.y, p.z); f.obj.rotation.set(0, p.h, 0); f.update(dt, { walk: p.v > 0.15 ? p.v : 0, talk: talk.speaking() === key }); },
        pose(n, s = 0.4) { p.still = n; p.walks = false; f.pose(n, s); return p; } });
}
const gold1 = () => { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.011, 18), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#a86a00", emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.45 })); N.S.own(q); return q; };

export function enter({ free = false, empty = null, from = free && new URLSearchParams(location.search).get("from") || "walk" } = {}) {
    HUD.prompt(""); const S = D.makePlace({ again: true, home: true, night: true, lamp: 0, blind: 1 }), sc = S.set.scene, root = new THREE.Group(); sc.add(root); S.update(0, 0, 50); S.snd.stop(); sc.traverse(o => { if (o.name === "StillUp") o.visible = false; }); S.set.hemi.intensity = 0.95; S.set.sun.intensity = 0.42;
    N = { S, root, empty, free, from, V: X.mouth(), Z: waits(), t: 0, st: 0, phase: "", shot: "", snap: true, log: [], said: [], took: [], c: new V3(), l: new V3(), fov: 50, grip: 1, keep: 0, rv: 0, rolls: 0, squeaks: 0, touches: 0, dawn: 0, lamp: 0, door: 0, sash: sash(S), sashK: 1, cart: makeCart({ turn: EA.turn }), cz: 51.6 };
    N.M = person("mirel", FOLK.mirel()); N.B = person("bubbe", FOLK.bubbe()); N.L = person("lulu", FOLK.lulu()); N.U = person("bunim", FOLK.bunim({ suit: true })); N.Y = person("zaidy", FOLK.zaidy()); poses(N.M.f, N.B.f, N.L.f, N.U.f);
    N.M.f.wear({ coat: true, bag: true }); N.B.f.outside(true); N.B.f.wear({ earring: false }); N.U.f.hat("hands"); N.U.still = "hathands"; for (const p of [N.B, N.Y]) p.f.obj.visible = false; if (N.L.f.glasses) N.L.f.glasses(false);
    N.gold = new Gold(40, (u, v, o) => o.set(u, 0.012, v)); N.gold.U.uSize.value = 0.42; root.add(N.gold.obj); root.add(N.cart.obj); N.cart.level(1); N.cart.on = null;
    N.glow = new THREE.PointLight("#ffb54a", 4, 5.5, 1.6); N.glow.position.set(0, 1.35, 0.1); N.cart.obj.add(N.glow); N.key = new THREE.PointLight("#c8d4ff", 0, 7, 1.3); sc.add(N.key); N.spill = new THREE.SpotLight("#ffc27a", 0, 16, 0.62, 0.5, 1.0); N.spill.position.set(-4.6, 2.5, 56); N.spill.target.position.set(1.4, 0, 56); sc.add(N.spill, N.spill.target);
    N.coat = FOLK.coatHeld(); N.coat.visible = false; root.add(N.coat); N.arm = FOLK.coatArm(); N.arm.visible = false;
    shops(); beam(); A.setMusic(null); S.car.visible = false; setState("smCome"); if (free) stage.fade(0, 0.9); void plays(N, from);
}
registerState("smCome", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; HUD.prompt(""); pushOff(); const n = N; N = null; input.stick2d = n.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && n.lbl != null) l.textContent = n.lbl; title(0); n.V.stop(0.6); if (n.gold.dispose) n.gold.dispose(); if (n.sweep) n.sweep.free(); n.arm.free(); n.cart.dispose(); for (const p of [n.M, n.B, n.L, n.U, n.Y]) { p.f.hand = p.f.hand2 = null; p.f.obj.removeFromParent(); if (p.f.own) p.f.own.dispose(); } n.S.dispose(); X.free("comein"); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "smCome", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.asks) });
/** The pushing is over: from here on the cart stands, and rolls, by this file. (push.js would take the cart with it.) */
function pushOff() { const p = N.push; if (!p) return; N.push = null; const c = p.cart; p.cart = { dispose() {} }; p.dispose(); c.on = null; input.stick2d = true; document.body.classList.add("lulu-interior"); N.L.f.hand = N.L.f.hand2 = null; }

// ───────────── what's only roughed in ─────────────
/** Avenue K: a row of shops over the way, one of them a bank. */
function shops() {
    const g = N.shops = new THREE.Group(), sign = (s, bg, fg) => { const c = document.createElement("canvas"); c.width = 512; c.height = 96; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, 512, 96); x.fillStyle = fg; x.font = "700 60px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 256, 52); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); };
    [["SHOE REPAIR", "#3a2c24", "#d8c39a"], ["K BAKERY", "#5a3040", "#e8d2c0"], ["K SAVINGS BANK", "#20405a", "#f2e6b8"], ["DRY CLEANING", "#2f4a3a", "#cfe0c4"], ["FISH", "#28445a", "#cfe4ee"]].forEach(([s, a, b], i) => { const z = 5 + i * 7, x = 7.4; g.add(P.box(0.5, 5.4, 6.8, ["#6a4c40", "#5c5148", "#8c8676", "#5f4a44", "#4d5358"][i], x + 0.25, 2.7, z), P.box(0.06, 1.9, 5.6, i === 2 ? "#ffdca0" : "#141a26", x - 0.02, 1.35, z)); const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.8), sign(s, a, b)); m.rotation.y = -PI / 2; m.position.set(x - 0.06, 2.95, z); g.add(m); if (i === 2) { const l = new THREE.PointLight("#ffd9a0", 14, 9, 1.4); l.position.set(x - 1.2, 1.9, z); g.add(l); } });
    g.traverse(o => { if (o.isMesh) N.S.own(o); }); N.root.add(g); g.visible = false;
}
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
/** Somebody says it, and then nobody says anything for `after` seconds. */
const line = async (id, after = 0.25) => { const n = N, [who, s] = SAY[id], w = s.split(/\s+/).length, t0 = N.t, spoken = voice.will(id, 0, s); N.said.push(id); await (spoken ? talk.say(id, 0.05) : talk.show(id, Math.max(0.75, talk.secs(s) * 0.55, 0.25 + w * PACE[who]))); if (N !== n) return new Promise(() => {}); N.took.push([id, +t0.toFixed(2), +(N.t - t0).toFixed(2), after]); if (after) await wait(after); };
const head = p => p.f.B.head, hear = (n, o) => N.V.play(n, o), coin = (m, vol) => hear("coin", { ...ringing(m), vol }), spot = (x, y, z) => new V3(x, y, z), inHall = () => N.S.rooms.spot(-6.3, 1.2, 1.2, new V3());

async function plays(n, from) { if (from === "walk") await walk(); if (from !== "kerb") await door(from === "door"); await last(from === "kerb"); if (N === n) { n.done = true; if (n.empty) n.empty(); } }

// ───────────── 6.8 ─────────────
async function walk() {
    const { M, U, L } = N; N.phase = "walk"; N.shops.visible = true; N.gold.obj.visible = false; N.S.car.visible = true; N.S.car.position.set(-1.95, 0, 0.2); N.S.car.rotation.set(0, PI, 0);
    const push = N.push = new Push({ L: L.f, M: M.f, cart: N.cart, gold: N.gold, root: N.root, rail: new Rail([[-1.5, 2], [-1.2, 12], [EA.lane, 30], [EA.lane, 62]]), s: 2.4, room: [0.9, 0.5], turn: EA.turn, W: (x, z) => [x, z], mute: true, away: () => {}, halt: 0 });
    L.pushes = true; N.pz = 7; M.put(-0.55, 7, 0, 0.02); U.put(-1.65, 7.1, 0, 0.02); N.knot = true; L.f.pose("crouch", 0);
    // the rope off the bumper; whoever does nothing sees her do it
    cut("untie"); await wait(0.8); N.near = [-1.95, 0.75, 2.15]; await when(() => N.hit, T.untie); N.near = null; hear("strap", { vol: 0.6 }); rumble(0.1, 0.3, 60); await wait(0.45); N.knot = false; push.lean = null; cut("pair"); N.walks = true; await wait(3.0);
    // the coat, held out behind her, and she doesn't look
    M.own = true; M.f.pose("button", 0.3); await wait(1.5); cut("coat"); M.f.wear({ coat: false }); M.f.pose("cmAway", 0.25); N.coat.visible = true; hear("coat-sleeve", { vol: 0.5 }); N.slow = true; await wait(1.5); N.coat.visible = false; N.arm.visible = true; N.slow = false; L.f.feel("smile"); await wait(0.9); M.own = false; M.walks = null;
    cut("bank"); N.points = true; await wait(0.5); await line("mystore", 0.7); M.f.look(spot(7.4, 1.6, 19)); await line("greenhat", 0.5); cut("pair2"); M.f.look(null); N.points = false; U.f.look(null); feel(U.f, "hopes"); await line("stillhaveit", 1.2); feel(M.f, "wellgood"); await wait(2.0);
    // round the corner; a coin before each door
    N.shops.visible = false; N.S.car.visible = false; N.gold.obj.visible = true; COINS(); push.x = EA.lane; push.z = 37.5; push.h = push.hands = 0; push.s = push.rail.near(EA.lane, 37.5).s; N.pz = 41; cut("street"); feel(U.f, "kind"); feel(M.f, "calm");
    await when(() => N.pz > 52.6); N.walks = false; await when(() => push.v < 0.05 && push.z > 50.2, 6); await wait(0.5);
}

// ───────────── 6.9 ─────────────
async function door(cold) {
    const { M, B, U, L } = N; if (cold) { N.gold.obj.visible = true; COINS(); M.f.wear({ coat: false }); N.arm.visible = true; } pushOff(); L.pushes = false; N.phase = "door"; const z = N.cz;
    N.cart.obj.position.set(EA.lane, 0.03, z); N.cart.obj.rotation.set(0, 0, 0); N.cart.obj.updateMatrixWorld(true); L.put(EA.lane - 0.42, z - 0.98, 0.15, 0.03); L.pose("stand", 0.3); if (cold) { M.put(-0.9, 53.0, 0, 0.02); U.put(-1.75, 53.1, 0, 0.02); }
    // the ninth, out of the cart; and off she goes
    cut("ninth"); N.keep = N.t + 3.5; void U.go([[-2.05, z + 0.95]], 0.7, 2.2); await M.go([[-1.85, z + 0.35]], 1.1, 1.75); await wait(0.15); M.pose("point", 0.3); M.f.hand = { x: EA.lane, y: 0.98, z: z + 0.1, w: 1, left: false, g: 0.7 }; await wait(0.55); N.held = gold1(); N.held.rotation.set(1.4, 0, 0.2); N.held.position.set(0, -0.055, 0.03); M.f.socket("handR").add(N.held); coin(HIGH(8), 0.5); M.f.hand = null; M.pose("cmCoin", 0.4); await wait(0.9);
    U.pose("shoes", 0.8); feel(U.f, "ashamed"); const go = M.go([[-2.6, 52.0], ...EA.way.map(([x, q]) => [x, q, x < EA.porch ? EA.high : 0.12]), [...AT.M, EA.high]], 1.3, 0); await wait(0.8); cut("goes"); await go;
    B.put(...AT.in, PI, EA.high); B.pose("cmFist", 0); feel(B.f, "caught"); feel(M.f, "up"); cut("hand"); await wait(0.7); M.pose("knock", 0.8); await wait(T.up); M.pose("cmKnock", 0.12); hear("knuckle", { take: 1, vol: 0.9 }); await wait(0.28); hear("knuckle", { take: 2, vol: 0.8 }); await wait(0.22);
    // open, before her hand is down
    hear("front-door", { vol: 0.8 }); void over(0.42, k => { N.door = k; }); void B.go([[...AT.B, EA.high]], 1.6, PI); M.f.look(head(B)); B.f.look(head(M)); await wait(1.4); M.pose("cmCoin", 0.7);
    await line("youreup", 0.5); cut("B"); feel(B.f, "warm"); await line("everynightup", 0.35); cut("M"); feel(M.f, "up"); N.keep = Math.min(N.keep, N.t + 0.6); await line("doesntsqueak", 0);
    // (does it? that's up to whoever has the handle)
    { const k = N.squeaks; if (N.keep < N.t + 0.4) { N.rv = Math.max(N.rv, 0.28); N.rolls = Math.max(N.rolls, HAND.every * 0.72); } await when(() => N.squeaks > k, 1.5); if (N.squeaks > k) { M.f.look(N.cart.obj); await wait(0.75); M.f.look(head(B)); N.answered = true; } }
    cut("B"); await line("squeaksqueak", 0.6); feel(B.f, "asking"); await line("ifsheknocks", 0.7);
    cut("M"); feel(M.f, "spot"); M.f.only = 0.85; M.f.look(spot(-9.5, EA.high, 53.3)); await line("righthere", 0.3); cut("B"); feel(B.f, "idiot"); await line("likeanidiot", 0.6); cut("feet"); M.f.look(spot(-9.5, EA.high, 52.85)); B.f.look(spot(-9.5, EA.high, 53.4)); await wait(T.sees);
    cut("two"); M.f.only = 0; M.f.look(head(B)); B.f.look(head(M)); feel(M.f, "worthit"); await line("ifalight", 0.6); feel(B.f, "leftoff"); await line("leftitoff", 0.4); hear("one-bird", { vol: 0.6 }); await wait(1.5);
    cut("M"); feel(M.f, "old"); await line("yougotold", 0.35); cut("B"); feel(B.f, "knees"); await line("thekneesits", 0.8);
    cut("M"); feel(M.f, "sosay"); await line("sosayit", 1.0); cut("B"); feel(B.f, "keys"); await line("hehadkeys", 0.6); feel(B.f, "no"); await line("itoldhim", 0.9); cut("Mnear"); feel(M.f, "only"); await line("didyouthink", 1.3); cut("Bnear"); feel(B.f, "no"); await wait(0.5); await line("ettieno", 0.7);
    // nobody moves
    cut("far"); N.hush = true; await wait(T.hush); N.hush = false;
    cut("M"); feel(M.f, "old"); await line("walkedhome6", 0.5); await line("askedwhere", 0.4); cut("Bnear"); feel(B.f, "noword"); await wait(T.mouth); feel(B.f, "asking"); await line("whatbuying", 0.6); cut("Mnear"); feel(M.f, "rolls"); await line("rolls", 1.1);
    cut("two"); M.f.look(inHall()); feel(M.f, "worthit"); await wait(T.past); await line("worthit", 0.35); feel(B.f, "yes"); await line("yesworth", 0.6); cut("M"); feel(M.f, "wellgood"); await line("wellgood", 0.5);
    cut("coin"); hear("coin-picked", { vol: 0.35 }); await wait(1.5); cut("M"); M.f.look(head(B)); feel(M.f, "forgive"); await line("dontforgive", 0.6); cut("B"); feel(B.f, "iknow"); await line("bubbeknows", 0.4); cut("M"); await line("onlysaying", 0.5); cut("B"); feel(B.f, "cold"); await line("areyoucold", 0.6);
    // the earring
    B.pose("cmOpen", 0.8); N.gem = gold1(); N.gem.scale.set(0.34, 1.2, 0.34); N.gem.position.set(0, -0.062, 0.012); B.f.socket("handR").add(N.gem); cut("palm"); hear("earring-hand", { vol: 0.5 }); await wait(2.0);
    cut("ear"); N.gem.removeFromParent(); void M.go([[AT.M[0], 53.10, EA.high]], 0.5, 0); feel(M.f, "without"); feel(B.f, "held"); N.puts = true; M.f.look(inHall()); B.f.look(null); await wait(1.5); hear("earring-hand", { vol: 0.35, rate: 1.4 }); await wait(0.8); N.puts = false; M.f.hand = M.f.hand2 = null; B.f.wear({ earring: true }); cut("M"); feel(M.f, "up"); M.f.look(head(B)); B.f.look(head(M)); await line("otherone", 0.25); cut("B"); feel(B.f, "warm"); B.pose("stand", 0.6); await line("itsticks", 0.2); await line("youpushit", 0); feel(B.f, "iknow"); await line("howitopens", 0.8);
    cut("Mnear"); await wait(0.9); feel(M.f, "wellgood"); await line("leaveitin", 1.2); cut("B"); feel(B.f, "soup"); await line("theressoup", 0.4); cut("two"); feel(M.f, "up"); await line("soupatfour", 0.25); await line("itshot", 1.0); cut("Mnear"); feel(M.f, "five"); await wait(0.5); await line("fiveminutesin", 0.8);
    // in
    cut("goesin"); M.f.look(null); B.f.look(null); void B.go([[-8.9, 54.5, EA.high], [-8.7, 55.4, EA.high]], 0.8); await wait(0.4); await M.go([[-9.5, 54.3, EA.high], [-9.3, 55.6, EA.high]], 0.95); void over(0.9, k => { N.door = 1 - k; }); await wait(0.75); hear("door-shuts", { vol: 0.7 }); await wait(1.3); cut("light"); await wait(0.8); hear("bulb-click", { vol: 0.5 }); N.lampTo = 1; await wait(2.0);
}

// ───────────── 6.10 ─────────────
async function last(cold) {
    const { M, B, U, L } = N, K = AT.K; if (cold) { N.lampTo = 1; COINS(); } N.phase = "kerb"; N.arm.visible = false; M.f.obj.visible = B.f.obj.visible = false; if (N.held) N.held.removeFromParent();
    N.rolls = N.rv = 0; N.cz = K.C[1]; N.cart.obj.position.set(K.C[0], 0.03, K.C[1]); N.cart.obj.rotation.set(0, 0, 0); N.cape = true; N.S.rooms.A.blind = 0; L.put(K.L[0] + 0.75, K.L[1], -PI / 2, 0.02); L.pose("stand", 0); U.put(K.U[0] + 0.62, K.U[1], -PI / 2, 0.02); U.pose("hathands", 0); U.f.look(null); feel(U.f, "kind");
    cut("kerb"); await wait(1.0); U.pose("cmWipe", 0.5); hear("coat-sleeve", { vol: 0.3 }); await wait(1.9); U.put(K.U[0] + 0.12, K.U[1], PI / 2, 0.02); U.f.hat("knee"); U.pose("cmKerb", 0.7); hear("kerb", { vol: 0.4 }); await wait(0.9); L.f.look(head(U)); await line("sitdoesnt", 0.3);
    N.near = [K.L[0] + 0.1, 0.35, K.L[1]]; await when(() => N.hit, 12); N.near = null; L.f.look(null); L.put(K.L[0] + 0.12, K.L[1], PI / 2, 0.02); L.pose("cmKerb", 0.7); hear("kerb", { vol: 0.4, rate: 1.15 });
    // nothing happens, as long as one likes
    N.dawnTo = true; cut("sit", { over: 1.4 }); const t0 = N.t; N.nothing = true; await when(() => N.t - t0 > T.blue && N.hit || N.t - t0 > T.most); N.nothing = false; N.sat = +(N.t - t0).toFixed(1);
    // the window, the one she always hands the dish out of
    B.f.outside(false); B.put(-4.32, 56.0, PI / 2, EA.high); B.pose("stand", 0); hear("sash", { vol: 0.7 }); await over(0.8, k => { N.sashK = 1 - k; }); B.pose("wave", 0.3); feel(B.f, "warm"); await wait(0.6); L.f.look(head(B)); await line("comeinsoup", 0.4); U.f.look(head(B));
    N.near = [K.L[0] + 0.2, 0.75, K.L[1]]; await when(() => N.hit, T.more); N.near = null; L.f.look(null); L.pose("stand", 0.7); L.put(K.L[0] + 0.55, K.L[1], PI / 2, 0.02); await wait(0.7); cut("okay"); feel(L.f, "smile"); L.f.look(head(B)); await wait(0.4); await line("okaylast", 0.5);
    cut("in"); L.f.look(null); U.f.look(null); U.f.hat("hands"); U.pose("hathands", 0.6); U.put(K.U[0] + 0.5, K.U[1], PI / 2, 0.02); const way = [[-2.6, 52.2, 0.02], [-4.4, 51.5, 0.12], [-6.0, 50.9, 0.12], [-7.4, 51.3, EA.high], [-9.5, 52.0, EA.high], [-9.5, 54.2, EA.high], [-9.2, 55.4, EA.high]], a = L.go(way, 1.7), b = (async () => { await wait(1.1); await U.go(way, 1.55); })(); await wait(2.6); B.pose("stand", 0.4); void over(0.6, k => { N.door = 0.62 * k; }); await Promise.all([a, b]); N.door = 0.16;
    // we stay outside. It rolls, all by itself
    table(); cut("alone"); await wait(1.2); N.rolling = true; await wait(3.4); N.rolling = false; coin(HIGH(8), 0.8); N.gold.add(K.C[0] + 0.45, N.cz + 0.35); await wait(1.6);
    cut("window", { over: 4 }); await wait(6.5); N.sweep = sweeper(N.root, new Rail([[0.2, 20], [0.2, 118]])); N.sweep.go(70); cut("end", { over: 3 }); await wait(6.0);
    await over(1.4, k => title(Math.max(0.01, k))); await wait(1.8); for (let i = 1; i <= 3; i++) { title(1, i); await wait(1.15); } await wait(2.4); await stage.fade(1, 1.6); title(0);
}
/** Five heads round a table. */
function table() { const at = (p, x, z, h, pose) => { const v = N.S.rooms.spot(x, 0, z, new V3()); p.put(v.x, v.z, h, v.y); p.own = false; p.pose(pose, 0); }; at(N.M, -1.80, 0.30, PI / 2, "sit"); at(N.U, -1.80, 0.92, PI / 2, "sit"); at(N.L, -1.10, -0.28, 0, "sit"); at(N.Y, -1.10, 1.50, PI, "sit"); at(N.B, -0.62, -0.62, 0.3, "stand"); N.B.f.act("wag"); feel(N.L.f, "laugh"); feel(N.M.f, "five"); feel(N.Y.f, "five"); N.cape = false; }

// ───────────── the picture ─────────────
function view(dt) {
    const c = N.S.set.camera, up = c.aspect < 1, s = SHOT[N.shot]; if (!s) return; N.st += dt; let fov;
    if (s.face) { const f = N[s.face], o = N[s.face === "M" ? "B" : "M"]; if (N.snap) { const h = f.f.world().head.p; N.fp = new V3(f.x + Math.sin(f.h) * h.z, f.y + h.y + 0.045, f.z + Math.cos(f.h) * h.z); N.fh = Math.atan2(o.x - f.x, o.z - f.z); } const a = N.fh + (s.face === "M" ? -1 : 1) * s.by * PI / 180, d = s.d[+!up] - s.slow * N.st; _b.copy(N.fp); _a.set(_b.x + Math.sin(a) * d, _b.y + s.low, _b.z + Math.cos(a) * d); _b.y -= up ? 0.05 : 0.035; fov = s.fov[+!up]; }
    else { const [f, l, w] = s[up ? "t" : "w"], z = s.rel ? N.pz || 0 : 0; _a.set(f[0], f[1], f[2] + z); _b.set(l[0], l[1], l[2] + z); if (s.slow) _a.lerp(_b, Math.min(0.25, s.slow * N.st / 3)); fov = w; }
    if (N.over && N.st < N.over) { const k = ease(N.st / N.over); _a.lerpVectors(N.was_.c, _c.copy(_a), k); _b.lerpVectors(N.was_.l, _c.copy(_b), k); fov = lerp(N.was_.f, fov, k); }
    N.c.copy(_a); N.l.copy(_b); N.fov = fov; N.snap = false; c.position.set(_a.x, _a.y + Math.sin(N.t * 0.8) * 0.004, _a.z); c.quaternion.setFromRotationMatrix(_m.lookAt(c.position, _b, UP)); c.fov = fov; c.near = 0.06; c.updateProjectionMatrix(); c.updateMatrixWorld();
    // a little light from beside the lens for a face; the lamp in the street does the rest
    const near = !!s.face || /^(two|ear|palm|coin|hand|feet|goesin)$/.test(N.shot); N.key.position.set(lerp(_a.x, _b.x, 0.15) - 0.5, _a.y + 0.75, lerp(_a.z, _b.z, 0.15)); N.key.intensity += ((near ? 2.6 : /okay|coat|pair2/.test(N.shot) ? 1.6 : 0) - N.key.intensity) * (N.st < 0.05 ? 1 : tau(dt, 6)); const pair = /^(two|ear)$/.test(N.shot); faces(c, pair ? N.M.f : s.face ? N[s.face].f : null, pair ? N.B.f : null);
}

// ───────────── every picture ─────────────
const tap = () => { const p = !!(input.pressed.interact || input.pressed.confirm); if (p) input.pressed.interact = input.pressed.confirm = false; return p; };
/** It rolls; and a hand holds it. */
function rolling(dt, hit) {
    const was = N.rolls, squeak = v => { N.squeaks++; hear("cart-squeak", { vol: v }); };
    if (N.phase === "door") {
        const mv = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.35; if (hit || mv) { if (N.t > N.keep - 2 || N.rolls > 0.05) { rumble(0.08, 0.2, 40); hear("cart-sigh", { vol: 0.25 }); N.touches++; } N.keep = N.t + HAND.holds; N.rv = 0; }
        const held = N.t < N.keep; N.grip += ((held ? 1 : 0) - N.grip) * tau(dt, held ? 10 : 3); if (held) N.rolls = Math.max(0, N.rolls - 0.30 * dt); else { N.rv = Math.min(HAND.roll[0], N.rv + 0.12 * dt); N.rolls = Math.min(HAND.roll[1], N.rolls + N.rv * dt); if (N.rolls >= HAND.roll[1] && !N.shoe) { N.shoe = true; hear("kerb", { vol: 0.35 }); N.U.pose("cmShoe", 0.35); } } if (N.shoe && N.rolls < 0.5) { N.shoe = false; N.U.pose("shoes", 0.6); }
    } else if (N.rolling) { N.rv = Math.min(0.42, N.rv + 0.25 * dt); N.cz += N.rv * dt; const g = N.gone || 0; N.gone = g + N.rv * dt; if (Math.floor(N.gone / HAND.every) > Math.floor(g / HAND.every)) squeak(0.55); } else N.rv = 0;
    if (N.rolls > was && Math.floor(N.rolls / HAND.every) > Math.floor(was / HAND.every)) squeak(0.6); N.cart.obj.position.z = N.cz + N.rolls; N.cart.tick(dt, dt ? (N.rolls - was) / dt + (N.rolling ? N.rv : 0) : 0, 0);
}
/** 6.8: the two of them go ahead, side by side. Whoever hurries doesn't catch up with them, whoever dawdles is waited for; whoever does nothing walks along. */
function walking(dt) {
    const { M, U, L, push } = N, gap = N.pz - push.z; if (N.walks) N.pz += (N.slow ? 0.55 : cl(1.25 - (gap - 2.9) * 0.45, 0.25, 1.75)) * dt; push.halt = N.walks ? push.s + Math.max(0, gap - (N.slow ? 1.2 : 2.0)) : push.s + (N.pz > 50 ? Math.max(0, 51.6 - push.z) : 0); if (N.walks) push.idle = Math.max(push.idle, 4.2);
    for (const p of [M, U]) { const to = N.pz + (p === U ? 0.1 : 0), v = dt ? cl((to - p.z) / dt, 0, 2) : 0; p.v += (v - p.v) * tau(dt, 9); p.z = to; p.steps(); p.stands(dt); }
    if (!N.knot) push.tick(dt, { talk: talk.speaking(), mine: !!N.walks }); else { push.put(0, null); L.f.hand = L.f.hand2 = null; if (L.f.cur.name !== "crouch") L.f.pose("crouch", 0); L.f.obj.position.set(-1.72, 0.02, 2.95); L.f.obj.rotation.y = PI + 0.15; L.f.update(dt, {}); } N.cz = push.z;
    U.f.hand = N.points ? { x: U.x + 0.38, y: 1.18, z: U.z + 0.28, w: 1, left: true, g: 0.2 } : null; if (N.points) U.f.look(spot(7.4, 1.7, 19)); if (N.coat.visible) { const w = M.f.world().handR.p; N.coat.position.set(M.x + w.x, w.y + 0.03, M.z + w.z); N.coat.rotation.set(0, PI / 2, 0); }
}
const _blue = new THREE.Color("#5f7fae"), _day = new THREE.Color("#c4d4ec");
function tick(dt) {
    const n = N, { M, B, U, L, S } = N; N.t += dt; thumbs.pedals(false); thumbs.stick(N.phase === "walk" ? "on" : "off"); if (!stage.world.run) talk.tick(dt); N.hit = tap(); N.Z.tick(dt); if (N !== n) return;
    if (N.push) walking(dt); else {
        rolling(dt, N.hit); if (N.phase === "door") { N.cart.obj.updateMatrixWorld(true); _a.set(HANDLE.x, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); L.f.hand = N.grip > 0.02 ? { x: _a.x, y: _a.y, z: _a.z, w: N.grip, left: true, g: 0.8 } : null; L.z = N.cz + N.rolls * 0.6 - 0.98; } else L.f.hand = null;
        if (N.puts) { const q = B.f.world().head.p, s = Math.sin(B.h), c = Math.cos(B.h), ear = o => { const x = q.x + o[0], z = q.z + o[2]; return { x: B.x + c * x + s * z, y: B.y + q.y + o[1], z: B.z - s * x + c * z, w: 1 }; }; M.f.hand = { ...ear([0.125, 0, 0.045]), left: false, g: 0.75 }; M.f.hand2 = { ...ear([0.12, -0.03, -0.01]), left: true, g: 0.7 }; }
        for (const p of [M, B, U, L, N.Y]) if (p.f.obj.visible) p.tick(dt);
    }
    if (N.arm.visible) N.arm.on(L.f); if (N.cape) { const w = L.f.world().chest || L.f.world().head; N.coat.visible = true; if (N.coat.parent !== L.f.obj) L.f.obj.add(N.coat); N.coat.position.set(0, w.p.y + 0.10, w.p.z - 0.13); N.coat.rotation.set(0.10, PI, 0); } else if (N.phase === "kerb") N.coat.visible = false;
    // the light: the kitchen, the sky, and (she drove) the one over the roofs
    const R = S.rooms; if (N.lampTo) N.lamp += (N.lampTo - N.lamp) * tau(dt, 9); R.A.lamp = N.lamp; R.A.door = N.door; N.spill.intensity = 60 * N.lamp; N.sash(N.sashK); if (N.dawnTo) N.dawn = Math.min(1, N.dawn + dt / T.dawn); { const k = ease(N.dawn); S.set.hemi.intensity = lerp(0.95, 1.7, k); S.set.scene.background.set("#0d1526").lerp(_blue, k); if (S.set.scene.fog) S.set.scene.fog.color.copy(S.set.scene.background); S.set.hemi.color.set("#5a72a8").lerp(_day, k * 0.7); }
    N.ray.visible = facts().went === "lulu" && N.phase === "kerb"; if (N.ray.visible) { N.ray.rotation.set(-PI / 2, N.t / 7 * PI * 2, 0); N.ray.material.uniforms.uK.value = 0.9 * (1 - N.dawn * 0.5); }
    if (N.sweep) N.sweep.tick(dt, { s: 20, stands: true, left: 0.5, coins: [{ u: AT.K.C[0] + 0.45, v: N.cz + 0.35 }] }); N.gold.tick(dt); N.V.tick(); S.update(dt, 0, N.push ? N.pz : 52); S.snd.stop(); view(dt);
    // ✋: only where something's under it. At the door it's there while the cart rolls
    const slips = N.phase === "door" && N.t > N.keep + 0.3 && N.rolls > 0.03 && N.rolls < HAND.roll[1], seen = slips && /^(ninth|goes|far)$/.test(N.shot); N.asks = !ctx.paused && (!!N.near || slips || !!N.nothing);
    if (!ctx.paused && (N.near || seen)) { if (N.near) _a.set(...N.near); else _a.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); promptAt(glyph("interact"), _a, S.set.camera, 26); N.asked = true; } else if (N.asked) { N.asked = false; HUD.prompt(""); }
}

export const COND = {}, PLACES = {}, SETS = { comein: { need, enter } };
export const ACT = { /** The scene plays itself, to its end. */ cmover: () => new Promise(res => { const n = N; if (!n || n.done) res(); else n.empty = res; }) };
export const BEATS = [{ id: "comein", cut: true, from: { set: "comein", mirel: "none" }, steps: [["do", "cmover"]] }];
