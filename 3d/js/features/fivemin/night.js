// features/fivemin/night.js — 1.3, IS IT ON? (state "smHome", played on homeset.js): the light goes over her ceiling every ten seconds, twice, and the third time it doesn't. Bubbe on the phone;
// the window, and who stands down there; the dark stairs; Ima asleep under the one lamp; the street, as long as Bubbe talks. One hand walks, the other holds the telephone.
// Nobody can fail or get stuck: whoever stands still is spoken to, and after a while Lulu's feet go by themselves.
import { given } from "./lap.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton, pressAs } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels, models } from "../../models.js";
import { shared } from "../../core/save.js";
import * as talk from "./talk.js";
import { hear, fetchHome } from "./ears.js";
import { SAY } from "./lines.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import * as F from "./neighbors.js";
import * as P from "./props.js";
import { faces, distance } from "./guard.js";
import { H, stairY, makeHome, NEED } from "./homeset.js";

/** Seconds: how far apart the light comes, when it comes first, how long one pass takes, how long after the missing one the phone rings, how long it rings before she takes it asleep. */
export const LIGHT = { every: 10, first: 2.5, pass: 2.3, ring: 1.7, sleepy: 9 };
/** Metres a second: about the house in the dark, down the stairs, in the rain; how slow the talk may make her; seconds of nothing before her feet go by themselves. */
export const WALK = { home: 1.5, stairs: 1.05, rain: 2.6, least: 0.3, alone: 26, again: 6 };
/** What's still to be said before she may be at a place (the third step from the bottom, the car): she walks as long as it takes, and doesn't notice. */
export const PACE = { step: ["shoes", "menow", "gooddriver", "whofor", "boats", "whatboats", "careful", "stayon", "imfine", "third"], car: ["ganz", "ganzyes", "ganzdress", "ganzchick"] };
/** How much light goes along behind her out in the street, so that one sees whose hair that is (homeset.js › behind). */
const BEHIND = 0.8;
/** And in her room, where the lamp is at her face and the window before her: the same, but what the sky sends in (the warm one made the walls pink), and a little lower, under the ceiling. Not while the lens looks out past her: there's nobody to see. */
const INDOORS = { k: 0.9, y: 1.95, color: new THREE.Color("#9db4e6") }, OUTDOORS = new THREE.Color("#ffc894");
/** Who stands in the street: name, x, z, how they're turned (0 = all the same way: along the street, up, toward the water). */
const STAND = [["fraidy", -5.4, 12.7, 0.05], ["bathrobe", -11.6, 11.2, -0.08], ["leibish", -18.4, 11.0, 0.04], [0, 1.2, 14.6, 0.03], [1, -2.6, 15.6, -0.05], [2, -26.4, 10.3, 0.02], [3, -13.5, 17.2, 0.06], [4, 6.4, 18.4, -0.04]];
/** What they say when she stops beside one of them. */
const CHAT = { fraidy: ["frgo", "frwhat", "frweather"], bathrobe: ["cat"], leibish: ["dog", "whatdog", ["leash"], "lookwell"] };
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** A PLACE FOR A SOUND: `home.…`. Whoever makes the story's sounds answers to these names (ctx.five.cue = (name, …) => true); until then something small stands in. */
export function cue(name, rest, ...a) { if (hear(name, ...a)) return; if (rest) rest(); }
/** The prompt goes to the thing itself: what the hand is for is what it hangs on (world point v; dy: pixels below it). */
export function promptAt(html, v, cam, dy = 30) { HUD.prompt(html); if (!html) return; const el = document.querySelector("#hud .prompt, .prompt"); if (!el) return; if (!el.dataset.fit) { el.dataset.fit = "self"; const s = el.parentElement; if (s && +s.dataset.fitDy) { s.dataset.fitDy = 0; s.style.translate = ""; } } /* (its place is ours, hud.js leaves it there: fitHud) */ el.style.transform = "none"; el.style.animation = "none"; const r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || 1) || 1; _pr.copy(v).project(cam); promptAt.at = _at.copy(v); promptAt.ndc = _pr; const w = innerWidth, h = innerHeight, x = Math.max(r.width / 2 + 10, Math.min(w - r.width / 2 - 10, (_pr.x + 1) / 2 * w)), y = Math.max(90, Math.min(h * 0.8, (1 - _pr.y) / 2 * h + dy)); el.style.transform = `translate(${((x - r.left - r.width / 2) / k).toFixed(1)}px,${((y - r.top - r.height / 2) / k).toFixed(1)}px)`; }
const _pr = new THREE.Vector3(), _at = new THREE.Vector3();
/** Which button it is, on the thing itself, for whoever plays with a controller or the keyboard; on a touch screen that scene has its round ✋ below. n: the scene's own (it remembers whether its sign is up) · v: where, or null: nothing to press. Every frame. */
export function padSign(n, v, cam, dy = 0) { if (v && input.device !== "touch" && !ctx.paused) { promptAt(glyph("interact"), v, cam, dy); n.signed = true; } else if (n.signed) { n.signed = false; HUD.prompt(""); } }
/** A FINGER RIGHT ON THE ✋ IN THE PICTURE is the same as one on the round button below. The sign lies on top of the picture and takes the finger, so nobody heard of it: in season one nowhere, in season two only who waits through hand() (promptAt.q).
 *  This is the one place for it, whoever shows the sign (promptAt or HUD.prompt), for a finger and for the mouse:
 *    a short touch is one press, when it lets go · held still, it's down after SIGN.hold and stays down until it's off the glass · whoever moves before that wants to look round or to steer, and presses nothing
 *    one finger at a time · nothing while it's paused, dark, or the sign is fading; whatever lies on top of the sign (the round button, a sheet) gets the finger, not the sign
 *    the stick's own zone may lie over the sign (a phone held upright, on the left): there only a short tap counts, and a thumb that rests or steers goes on doing that
 *  How large it is for a thumb: storymode.html, `.prompt::after`. walkin.js's scenes say themselves what it is (promptAt.here): most of them have a finger of their own, and would hear it twice. */
const SIGN = { hold: 180, far: 12, tap: 300, more: 8 }, HANDS = () => ["touch", "keyboard", "gamepad"].map(d => glyph("interact", d).replace(/<[^>]*>/g, "").trim()); let TH = null;
const shows = () => { if (ctx.paused || !document.body.classList.contains("storymode")) return null; const p = document.querySelector("#hud .prompt"), g = p && p.checkVisibility({ visibilityProperty: true }) && p.querySelector(".glyph"); if (!g || !HANDS().includes(g.textContent.trim())) return null; const v = document.getElementById("smVeil"); if (v && +getComputedStyle(v).opacity > (+v.dataset.to < 0.5 ? 0.9 : 0.5)) return null; /* (getting dark: from half on. Getting light: some scenes ask while it still is) */ let o = 1; for (let q = p; q && q.nodeType === 1; q = q.parentElement) o *= +getComputedStyle(q).opacity; return o > 0.5 ? p : null; };
promptAt.shows = () => !!shows();          // (walkin.js, for a finger that isn't on it)
const inside = (p, e) => { const r = p.getBoundingClientRect(), m = SIGN.more; return e.clientX >= r.left - m && e.clientX <= r.right + m && e.clientY >= r.top - m && e.clientY <= r.bottom + m; };
const presses = f => { if (TH !== f || f.on || !shows()) return; f.on = true; if (promptAt.q) promptAt.q.hit = true; if (ctx.state === "smHere") { if (promptAt.here) promptAt.here(); } else pressAs("interact", true); };
const lets = () => { const f = TH; if (!f) return; clearTimeout(f.timer); if (f.on) pressAs("interact", false); TH = null; };
addEventListener("pointerdown", e => {
    if (TH || e.button > 0 || !e.target.closest) return; const zone = !e.target.closest(".prompt"); if (zone && !e.target.closest("#stickZone")) return; const p = shows(); if (!p || zone && !inside(p, e)) return; const f = TH = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), zone };
    if (!zone && ctx.state !== "smWrite") f.timer = setTimeout(() => presses(f), SIGN.hold);          // (the letter: there the sign is where one writes, and a pen that waits a moment isn't a yes)
}, true);
addEventListener("pointermove", e => { const f = TH; if (f && f.id === e.pointerId && !f.on && Math.hypot(e.clientX - f.x, e.clientY - f.y) > SIGN.far) lets(); }, true);
addEventListener("pointerup", e => { const f = TH; if (!f || f.id !== e.pointerId) return; if (!f.on && (!f.zone || performance.now() - f.t < SIGN.tap)) presses(f); lets(); }, true);
addEventListener("pointercancel", e => { if (TH && TH.id === e.pointerId) lets(); }, true); addEventListener("blur", lets);
/** "Move": the key, the stick; on a phone the round stick she has under her thumb, small, pushed forward, not a word for it. */
export const moveSign = () => input.device === "touch" ? '<span class="glyph" aria-label="stick" style="padding:0;width:34px;height:34px;min-width:34px;border-radius:50%;background:rgba(255,255,255,.28);box-shadow:inset 0 0 0 2px rgba(255,255,255,.9);display:inline-block;position:relative"><i style="position:absolute;left:9px;top:3px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#F48FB1 60%,#E91E63)"></i></span>' : glyph("move");
let N = null;
export const night = { get on() { return !!N; }, get st() { return N; } };

export const need = () => { fetchHome(); return Promise.all([ensureModels(NEED), F.luluReady(), F.streetReady()]); };
/** at: "bed" · "window" · "street" · "car" */
export function enter(at = "bed") {
    HUD.prompt(""); const S = makeHome(), L = F.lulu(); N = { S, L, at, phase: "walk", lv: 1, t: 0, ht: 0, p: new THREE.Vector3(), y: 0, h: 0, v: 0, yaw: 0, cy: 0, off: 0, held: false, still: 0, idle: 0, seen: at !== "bed", out: false, side: -1, carX: -48, cam: new THREE.Vector3(), look: new THREE.Vector3(), fov: 60, snap: true, near: null, folk: [], drops: 0, phoneOn: at !== "bed", ringT: -1, shoes: at === "street" || at === "car", done: new Set(), hop: 0, log0: talk.log.length };
    L.barefoot(!N.shoes); S.shoes.children.forEach(o => { if (o.geometry.type === "SphereGeometry") o.material.color.set(L.shoeColor()); }); S.shoes.visible = !N.shoes; S.set.add(L.obj);
    N.gl = P.glasses(); N.gl.position.set(S.nt[0] - 0.09, H.up + 0.545, S.nt[1] + 0.12); N.gl.rotation.set(-0.12, -2.2, 0); N.gl.traverse(o => { if (o.isMesh) S.set.own(o.geometry, o.material); }); S.set.add(N.gl); L.glasses(false); N.gl.visible = L.shades;          // (her sunglasses stay on the night table: it's the middle of the night)
    N.ima = F.ima(S.set); S.down.add(N.ima.obj); const [tx, tz] = H.table; N.ima.obj.position.set(tx, 0.02, tz + 0.72); N.ima.obj.rotation.y = Math.PI;
    for (const [id, x, z, turn] of STAND) { const f = typeof id === "string" ? F[id](S.set) : F.neighbour(S.set, id); f.id = id; f.home = Math.PI / 2 + 0.12 + turn; f.obj.position.set(x, -H.step, z); f.obj.rotation.y = f.home; S.out.add(f.obj); N.folk.push(f); f.t0 = Math.abs(x) * 0.37; f.update(0.03, {}); }
    S.carAt(N.carX, 1); S.out.visible = false; S.next = 9;
    if (at === "bed") { N.phase = "bed"; lieDown(); } else if (at === "window") { put(H.win[0] - 0.12, -0.62, 1, 0); N.win = 1; N.lookAt = "sea"; } else if (at === "street") { put(0, 1.6, 0, 0); outside(); S.open = 0.2; } else { put(N.carX + 9, 11, 0, -Math.PI / 2); outside(); N.yaw = N.cy = -Math.PI / 2; }
    if (at !== "bed") S.drape(0, 0); faces(N.S.set.camera); setState("smHome");
}
const put = (x, z, lv, h) => { N.lv = lv; N.p.set(x, 0, z); N.y = floorY(x, z); N.h = h; N.yaw = N.cy = h; };
function outside() { N.out = true; N.lv = 0; N.S.snd.at("street"); }
registerState("smHome", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

// ── where one can go ──
const [RX0, RX1, RZ0] = H.room, [HX0, HX1, HZ0, HZ1] = H.hall, [SZ0, SZ1, SN, SW] = H.stair, [LX0, LX1, LZ0] = H.low, RUN = (SZ1 - SZ0) / SN, STEP3 = SZ0 + (SN - 3) * RUN;
const onStairs = () => N.p.x < SW && N.p.x > -SW && N.p.z > SZ0 && N.p.z < SZ1 && !N.out;
function floorY(x, z) { if (!N) return 0; if (N.out || z > 0.25) return z < 2.4 ? -0.03 : z < 3.4 ? lerp(-0.03, -H.step, (z - 2.4)) : -H.step + (z > H.kerb ? -0.06 : 0); if (x < SW + 0.01 && z > SZ0 && z < SZ1 + 0.02) return stairY(z); return N.lv ? H.up : 0; }
const IN = (x, z, a, b, c, d, r = 0.24) => x > a + r && x < b - r && z > c + r && z < d - r;
function free(x, z) {
    if (N.out) { if (z < 0.3) return false; if (z < 3.4) return Math.abs(x) < 0.72; if (z < H.walk[0] - 0.15) return Math.abs(x) < 3.6 && !N.went; if (z > H.far + 2.6) return false; const X = N.carX, dx = Math.abs(x - X), dz = Math.abs(z - (H.kerb + 1.2)); if (dx < 2.45 && dz < 1.15) return false; if ((x - X) * N.side > 0.9) return false; for (const q of N.S.parked) if (Math.abs(q - X) > 6.4 && Math.abs(x - q) < 2.45 && Math.abs(z - H.kerb - 1.15) < 1.1) return false; for (const f of N.folk) if (Math.hypot(f.obj.position.x - x, f.obj.position.z - z) < 0.55) return false; return true; }
    if (N.lv) {
        const [bx, bz, bw, bl] = H.bed; if (IN(x, z, RX0, RX1, RZ0, -0.12, 0.3)) return !(x > bx - bl / 2 - 0.28 && z < bz + bw / 2 + 0.24 && z > bz - bw / 2 - 0.24) && !(x > RX1 - 0.75 && z > bz && z < bz + 1.35) && !(x < 3.5 && z < -3.4);
        const [dx, dw] = H.door; if (Math.abs(x - dx) < dw - 0.2 && z > HZ1 - 0.5 && z < RZ0 + 0.5) return true; if (IN(x, z, HX0, HX1, HZ0, HZ1, 0.25)) return true; return Math.abs(x) < SW - 0.2 && z > HZ1 - 0.6 && z < SZ1 + 0.1;
    }
    const [tx, tz] = H.table; if (x < SW + 0.02) return Math.abs(x) < SW - 0.16 ? z > SZ0 && z < 0.6 : z > SZ1 + 0.1 && z < -0.25 && x > LX0 + 0.55; if (z > -0.3 || z < LZ0 + 0.95 || x > LX1 - 0.3) return false; if (x < SW + 0.35 && z < SZ1 + 0.3) return false; return Math.hypot(x - tx, z - tz) > 1.12;
}
/** So long with no hand on her, and her feet go by themselves; whoever has seen that once needn't wait for it again. Not while somebody by the road is talking to her. */
const alone = () => N.chat && talk.speaking() && N.out ? 99 : N.auto ? WALK.again : given() ? 1 : WALK.alone;
/** The next corner on her way, and how far it still is to a z on the stairs or to the car. */
function goal() {
    const p = N.p; if (N.out) { if (p.z < H.walk[0] + 0.2 && Math.abs(p.x) < 3.7) return _g.set(p.z < 3.5 ? 0 : p.x * 0.7, 0, H.walk[0] + 1.3); return _g.set(N.carX - N.side * 1.2, 0, clamp(p.z, H.walk[0] + 0.7, H.walk[1] - 0.7)); }
    if (N.lv && !N.seen) return _g.set(H.win[0] - 0.12, 0, -0.6); if (N.lv && p.z > -3.35 && p.x > 1) return _g.set(4.3, 0, -3.6); if (N.lv && p.z > RZ0 + 0.5 && p.x > 1) return _g.set(H.door[0], 0, RZ0 + 0.3); if (N.lv && p.z > HZ1 - 0.35 && p.x > 1) return _g.set(H.door[0], 0, HZ1 - 0.62); if (N.lv && p.x > 0.3) return _g.set(0, 0, HZ1 - 0.62); return _g.set(0, 0, p.z < SZ0 + 0.1 ? SZ0 + 0.4 : p.z + 1.2);
}
function wayTo(end) {
    const p = N.p; if (end === "car") return N.out ? Math.max(0, H.walk[0] + 1 - p.z) + Math.abs(N.carX - p.x) - 5 : 60;
    if (!N.lv) return Math.max(0, STEP3 - p.z); const [dx] = H.door, h = HZ1 - 0.62, st = STEP3 - h; if (p.z > RZ0 && p.x > 1) return (p.z > -3.35 ? Math.hypot(p.x - 4.3, p.z + 3.6) + Math.hypot(4.3 - dx, -3.6 - RZ0) : Math.hypot(p.x - dx, p.z - RZ0)) + (RZ0 - h) + dx + st; return p.x > 0.4 ? p.x + st : Math.max(0, STEP3 - p.z);
}
const said = id => talk.log.indexOf(id, N ? N.log0 : 0) >= 0;
const left = list => { let s = 0; for (const id of list) if (!said(id)) s += talk.secs(SAY[id][1]) + 0.35; else if (talk.log[talk.log.length - 1] === id && talk.speaking()) s += 1.2; return s; };
const _g = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), tall = () => N.S.set.camera.aspect < 1;

// ── in bed ──
const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
function lieDown() { const o = N.L.obj, [bx, bz, , bl] = H.bed; if (!N.L.def.poses.inbed) N.L.def.poses.inbed = { ...N.L.def.poses.sit, hips: [0, -0.66, 0], spine: [0.10, 0, 0], chest: [0.08, 0, 0], head: [0.06, 0, 0], fL: [0.070, 0, 0.660, 0.1, 0.6], fR: [-0.070, 0, 0.640, -0.1, 0.6] }; N.L.pose("sleep", 0); o.quaternion.copy(LIE); o.position.set(bx + bl / 2 - 1.76, H.up + 0.55, bz); N.p.set(bx - 0.35, 0, bz + 0.9); N.h = 0; N.S.drape(1, 0); }
function bed(dt, Pr) {
    const S = N.S, L = N.L, t = N.t, x = input.moveX || 0, y = -(input.moveY || 0), use = Pr.interact || Pr.confirm; N.turn = lerp(N.turn || 0, clamp(x, -1, 1), 1 - Math.exp(-dt * 3)); N.nod = lerp(N.nod || 0, clamp(y, -1, 1), 1 - Math.exp(-dt * 3));
    // it comes, it comes, it doesn't
    let k = 0, a = 0; for (let i = 0; i < 2; i++) { const u = (t - LIGHT.first - i * LIGHT.every) / LIGHT.pass; if (u > 0 && u < 1) { a = u * 2 - 1; k = Math.pow(Math.sin(u * Math.PI), 0.75); if (!N.done.has("pass" + i)) { N.done.add("pass" + i); cue("home.light", () => tone(82, 2.6, "sine", 0.05, 74), i); } } } S.sweep(a, k); S.sweepL.color.set("#8fa6dc").lerp(_c.set("#fff0cf"), Math.min(1, k * 3));
    const miss = LIGHT.first + 2 * LIGHT.every; S.calm = lerp(S.calm, t > miss - 0.4 && N.phase === "bed" ? 0.08 : 0.35, 1 - Math.exp(-dt * 1.4)); if (t > miss && !N.done.has("miss")) { N.done.add("miss"); S.next = 99; cue("home.nolight"); } if (t > 0.35 && !N.done.has("t0")) { N.done.add("t0"); S.strike(0.8, 0.15); S.next = 6.2; }
    if (N.phase === "bed" && t > miss + LIGHT.ring) { N.phase = "ring"; N.ringT = 0; }
    if (N.phase === "ring") { N.ringT += dt; const r = N.ringT % 2.4, on = r < 1.1; if (on && !N.rang) { cue("home.phone", () => { for (const w of [0, 0.4]) { tone(1318, 0.26, "sine", 0.045, 0, w); tone(1046, 0.26, "sine", 0.045, 0, w + 0.13); } noise(0.9, 0.05, 180); }); rumble(0.2, 0.5, 500); } N.rang = on; S.phone.rotation.z = 0.35 + (on ? Math.sin(t * 90) * 0.035 : 0); S.face.material.color.setScalar(on ? 1 : 0.55); S.glow.position.copy(S.phone.position).setY(S.phone.position.y + 0.32); S.glow.intensity = lerp(S.glow.intensity, on ? 3.4 : 1.5, 0.3); N.near = N.ringT > 0.7 ? [() => answer()] : null; if (N.ringT > LIGHT.sleepy) answer(); if (N.near && use) answer(); }
    if (N.phase === "sit") {      // she sits up under the blanket, the phone comes to her ear, her feet come out and over the edge
        N.ht += dt; const u = ease((N.ht - UP_.turn) / UP_.over), v = ease(N.ht / UP_.up), o = L.obj, [bx, bz, bw] = H.bed; N.sat = u >= 1; if (v < 1 || u <= 0) { if (L.cur.name !== "inbed") L.pose("inbed", UP_.up * 0.8); }
        o.quaternion.slerpQuaternions(LIE, _q2.setFromAxisAngle(UP, -Math.PI / 2), v).slerp(_q.setFromAxisAngle(UP, 0), u); const hip = L.world().hips.p; _a.copy(hip).applyQuaternion(o.quaternion); _b.set(lerp(N.lie.x + N.hip0, bx - 0.02, v), H.up + lerp(N.lie.y - H.up, 0.60, v), bz).sub(_a); _c1.set(bx - 0.42, H.up + 0.06, bz + bw / 2 - 0.02); o.position.lerpVectors(_b, _c1, u); o.position.y += Math.sin(u * Math.PI) * 0.05; S.drape(lerp(1, 0.5, v) * (1 - u), t, lerp(1, 0.62, v) * (1 - ease(u * 1.6))); N.idle += dt; if (u >= 1 && (said("gowindow") && Math.hypot(x, y) > 0.35 || N.idle > 13)) { N.phase = "walk"; N.p.set(bx - 0.62, 0, bz + bw / 2 + 0.42); N.y = H.up; N.h = 0; N.yaw = N.cy = 0; N.snap = true; const g = goal(); N.off = Math.atan2(g.x - N.p.x, g.z - N.p.z) + Math.atan2(x, y); N.held = Math.hypot(x, y) > 0.35; N.hx = x; N.hy = y;      // (whichever way she pushed: up, and to the window)
            N.idle = N.idle > 13 ? 99 : 0; N.lookAt = ""; }
    } else S.drape(1, t);
    L.update(dt, N.phase === "sit" && N.ht > UP_.turn ? { sit: true, talk: talk.speaking() === "lulu", idle: false } : { idle: false, mood: t < LIGHT.first + LIGHT.every ? "asleep" : "tired" }); if (N.phase !== "sit" && L.bones && L.bones.Head) L.bones.Head.rotateY(-0.25 + N.turn * 0.5); if (N.phoneOn) ear(dt);
    // the lens: her, and the ceiling over her; when nothing comes, the window it doesn't come from
    const t9 = tall(), m = ease(N.mm = N.phase === "bed" ? clamp((t - miss - 0.2) / 1.7, 0, 1) : Math.max(0, (N.mm || 0) - dt / 0.9)), s = N.phase === "sit" ? ease(N.ht / 1.15) : 0, r = N.phase === "ring" || N.phase === "sit" ? 1 : 0; N.rk = lerp(N.rk || 0, r, 1 - Math.exp(-dt * 2.6)); const U = H.up, drift = Math.min(1, t / 22);
    _a.set(t9 ? 3.15 : 3.75, U + (t9 ? 1.0 : 1.02), t9 ? -0.55 : -0.75).lerp(_b.set(t9 ? 4.75 : 4.3, U + (t9 ? 1.3 : 0.98), t9 ? -0.75 : -1.35), N.rk).lerp(_b.set(t9 ? 4.35 : 4.0, U + 1.2, -0.35), s); N.cam.copy(_a).lerp(_b.set(t9 ? 4.45 : 4.2, U + 1.25, t9 ? -2.0 : -1.8), m); N.look.set((t9 ? 6.45 : 6.1) - drift * 0.15, U + (t9 ? 1.42 : 1.28), -3.0).lerp(_b.set(t9 ? 6.45 : 6.3, U + (t9 ? 0.6 : 0.62), t9 ? -2.12 : -2.45), N.rk).lerp(_b.set(5.5, U + (t9 ? 0.86 : 1.06), -2.1), s).lerp(_b.set(4.62, U + 1.42, 1.2), m); N.look.x += N.turn * -0.35 * (1 - s); N.look.y += N.nod * 0.25 * (1 - s); lens(t9 ? 74 - N.rk * 18 + s * 3 : 58 - N.rk * 12 - s * 8, dt, 4.5); S.out.visible = m > 0.02; const mine = S.out.getObjectByName("myhouse"); if (mine) mine.visible = false;
}
function answer() { if (N.phase !== "ring") return; N.phase = "sit"; N.ht = 0; N.idle = 0; N.near = null; N.lie = N.L.obj.position.clone(); N.hip0 = N.L.world().hips.p.y; N.phoneOn = true; HUD.prompt(""); cue("home.pickup", () => { tone(880, 0.09, "sine", 0.05); noise(0.05, 0.05, 1500); }); }
const _c1 = new THREE.Vector3(), _c2 = new THREE.Vector3(), _c3 = new THREE.Vector3();
/** Getting up, in seconds: till she sits; from when and how long her legs go over the edge; when her hand has the phone, when it's at her ear. */
const UP_ = { up: 0.85, turn: 0.95, over: 0.85, got: 0.4, ear: 1.15 };
/** The telephone at her ear, and the only light there is. */
function ear(dt) {
    const S = N.S, L = N.L, o = L.obj; o.updateWorldMatrix(true, true);
    if (N.phase === "sit" && N.ht < UP_.turn) {          // her left hand gets it off the night table and takes it over to her right ear
        const h = N.ht, to = _c1.set(S.nt[0] - 0.1, H.up + 0.6, S.nt[1] + 0.02), k = ease((h - UP_.got) / 0.4); to.lerp(L.socket("head").localToWorld(_c2.set(0.02, 0.0, 0.26)), k); L.hand = { x: to.x, y: to.y, z: to.z, w: ease(h / 0.3), left: true, lean: 0 }; L.reachOut(); L.hand = null;
        if (h > UP_.got) { L.socket("fgL1").getWorldPosition(_c3); S.phone.position.lerp(_c3, Math.min(1, dt * 18)); S.glow.position.copy(S.phone.position).add(_c2.set(-0.25, 0.3, 0.45)); S.glow.intensity = lerp(S.glow.intensity, 1.1, 1 - Math.exp(-dt * 14)); } return;
    }
    L.telephone(true); L.socket("handR").getWorldPosition(_a); L.socket("head").localToWorld(_b.set(-0.15, 0.09, 0.03)); _a.lerp(_b, 0.4); o.getWorldQuaternion(_q2); if (N.phase === "sit" && N.ht < UP_.ear + 0.4) S.phone.position.lerp(_a, 1 - Math.exp(-dt * 12)); else S.phone.position.copy(_a); S.phone.quaternion.copy(_q2).multiply(_q.setFromEuler(_e.set(0.15, Math.PI / 2, 0.12))); S.face.material.color.setScalar(0.9);
    const f = _b.set(-0.42, 1.46, 0.5).applyQuaternion(_q2).add(o.position); S.glow.position.copy(f); S.glow.intensity = lerp(S.glow.intensity, N.win ? 0.12 : N.out ? 1.5 : 1.8, 0.1); S.U.uMe.value.set(f.x, f.y, f.z, N.out ? 0.16 : 0);
}
const _e = new THREE.Euler(), _c = new THREE.Color();
function lens(fov, dt, rate, hard = false) { const c = N.S.set.camera, k = N.snap || hard ? 1 : 1 - Math.exp(-dt * rate); N.c = N.c || N.cam.clone(); N.l = N.l || N.look.clone(); N.c.lerp(N.cam, k); N.l.lerp(N.look, k); N.fov += (fov - N.fov) * k; N.snap = false; c.position.copy(N.c);
    // (from her room she turns into the hall: the lens sees her through the doorway, never through the wall beside it)
    { const z0 = RZ0, u = (N.p.z - z0) / (N.p.z - N.c.z); if (N.lv && !N.win && N.p.z < z0 && N.c.z > z0 && u > 0.05) { const [dx, dw] = H.door, x = lerp(N.p.x, N.c.x, u), w = Math.max(dx - dw + 0.28, Math.min(dx + dw - 0.14, x)); c.position.x += (w - x) / u; } }
    c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix(); }

// ── on her feet ──
function tick(dt, Pr) {
    N.t += dt; const S = N.S; if (N.phase === "bed" || N.phase === "ring" || N.phase === "sit") bed(dt, Pr); else if (N.phase === "walk") walk(dt, Pr); else drive(dt); if (N && N.phase !== "walk") thumbs.stick(N.phase === "sit" && talk.log.includes("gowindow", N.log0) ? "on" : "off");
    const who = talk.speaking(), i = N.ima; if (S.inn.visible) { if (who === "ima") N.imaT = N.t; const up = N.imaT && N.t - N.imaT < 7.5, w = up ? "half" : "asleep"; if (w !== N.imaIs) { if (N.imaIs) i.pose(w, up ? 0.9 : 2.2).feel(w); N.imaIs = w; } i.look(up ? _a.set(N.p.x, 1.5, N.p.z).clone() : null); i.update(dt, { sit: true, talk: who === "ima" }); }
    const said = talk.log[talk.log.length - 1]; if (said !== N.said) { N.said = said; const q = F.GESTURE[said], f = q && N.folk.find(o => o.id === q[0]); if (f) f.act(q[1]); }
    if (S.out.visible) N.folk.forEach((f, i) => { f.t0 += dt; const me = who === f.id && who, m = N.chat === f.id; let turn = 0; if (m && f.id !== "leibish" || me) { let d = wrap(Math.atan2(N.p.x - f.obj.position.x, N.p.z - f.obj.position.z) - f.obj.rotation.y); turn = clamp(d, -1.1, 1.1); } f.k = lerp(f.k == null ? 1 : f.k, m && me ? 0 : 1, 1 - Math.exp(-dt * 4)); f.tw = lerp(f.tw || 0, m && me ? turn : 0, 1 - Math.exp(-dt * 4)); if (f.id === "leibish" && N.leash > 0) { f.k = -0.9; f.tw = -0.3; } f.update(dt, { talk: me, look: f.k, turn: f.tw }); S.U.uWho.value[i].set(f.obj.position.x, f.obj.position.z); });
    if (N.leash > 0) N.leash -= dt; S.U.uWho.value[9].set(N.out ? N.p.x : 0, N.out ? N.p.z : -99); S.near(N.p.x, N.p.z); S.update(dt);
    if (N.near && !ctx.paused) { if (N.phase === "ring") _a.copy(S.phone.position); else if (N.hail) _a.copy(N.hail.obj.position).setY(N.hail.obj.position.y + 0.95); else _a.set(N.carX, 0.8, H.kerb + 0.5); promptAt(glyph("interact"), _a, S.set.camera, N.phase === "ring" ? 44 : 0); } else HUD.prompt(ctx.paused ? "" : N.phase === "walk" && !talk.speaking() && N.idle > 5 && !N.auto && !N.win ? moveSign() : "");
}
function walk(dt, Pr) {
    const S = N.S, L = N.L, p = N.p, use = Pr.interact || Pr.confirm; let x = input.moveX || 0, y = -(input.moveY || 0), l = Math.hypot(x, y); if (l < 0.18) { x = y = l = 0; } else if (l > 1) { x /= l; y /= l; l = 1; }
    let by = false; if (l) { N.idle = 0; if (N.auto) N.auto = 0.01; } else N.idle += dt; if (!l || N.held && x * N.hx + y * N.hy < -0.2) { N.held = false; N.off = 0; } const stairs = onStairs(), st9 = tall();
    // at the window: she looks out until somebody tells her to put on shoes; then back, or to the side, and she's off
    if (N.win) { const may = N.done.has("mayleave") || said("menow"); if (may && !l) N.rel = 1; if (may && (l > 0.4 && (y < 0.5 || N.rel) || N.idle > alone())) { N.win = 0; N.seen = true; N.off = wrap(N.cy - Math.PI); N.held = l > 0; N.hx = x; N.hy = y; N.cy = Math.PI; N.snap = true; } else { l = 0; } }
    else if (N.lv && !N.seen && p.z > -0.95 && Math.abs(p.x - H.win[0]) < 0.45) { N.win = 1; N.lookAt = "sea"; N.v = 0; }
    // which way she means: as one sees it (over a cut the hand keeps its meaning until it lets go)
    let dx = 0, dz = 0; const g = goal(), gx = g.x - p.x, gz = g.z - p.z, gl = Math.hypot(gx, gz) || 1; if (N.hop > 0) l = 0;
    if (l) { const a = N.cy + N.off, s = Math.sin(a), c = Math.cos(a); dx = s * y - c * x; dz = c * y + s * x; const q = Math.hypot(dx, dz) || 1; dx /= q; dz /= q; const d = (dx * gx + dz * gz) / gl, w = d > 0.25 ? (N.out ? 0.35 : 0.72) * ease((d - 0.25) / 0.5) : 0; dx = lerp(dx, gx / gl, w); dz = lerp(dz, gz / gl, w); const q2 = Math.hypot(dx, dz) || 1; dx /= q2; dz /= q2; }
    else if (N.idle > alone() && !N.win && !N.hop) { dx = gx / gl; dz = gz / gl; N.auto = Math.min(1, (N.auto || 0.01) + dt * 0.8); l = 0.62 * N.auto; by = true; }
    // somebody in her way: she goes round, on the side with more room (never nose to nose with a neighbour, stuck)
    if (l && N.out) for (const f of N.folk) { const rx = f.obj.position.x - p.x, rz = f.obj.position.z - p.z, on = rx * dx + rz * dz, off = rz * dx - rx * dz; if (on < -0.1 || on > 1.7 || Math.abs(off) > 0.72) continue; const room = (10.3 - f.obj.position.z) * dx, k = Math.abs(off) > 0.3 ? -Math.sign(off) : Math.abs(dx) > 0.3 ? Math.sign(room) || 1 : 1, w = (0.35 + (0.72 - Math.abs(off)) * 1.1) * clamp((1.9 - on) * 1.2, 0, 1), sx = -dz * k * w, sz = dx * k * w; dx += sx; dz += sz; const q3 = Math.hypot(dx, dz) || 1; dx /= q3; dz /= q3; }
    // as long as the talk
    const list = N.out ? PACE.car : PACE.step, far = wayTo(N.out ? "car" : "step"), more = left(list); let top = N.out ? WALK.rain : stairs ? WALK.stairs : WALK.home; if (more > 0 && (N.out || p.z < STEP3 || N.lv)) top = Math.min(top, Math.max(N.out ? 1.5 : stairs ? 0.14 : 0.62, far / (more + 0.2))); N.top = lerp(N.top || top, top, 1 - Math.exp(-dt * 2.5));
    N.v = lerp(N.v, l * N.top, 1 - Math.exp(-dt * 8)); if (l) { N.dx = dx; N.dz = dz; let d = wrap(Math.atan2(dx, dz) - N.h); N.h += d * Math.min(1, dt * 9); }
    const ox = p.x, oz = p.z; if (N.v > 0.03) { const s = N.v * dt, nx = p.x + (N.dx || 0) * s, nz = p.z + (N.dz || 0) * s; if (free(nx, nz)) { p.x = nx; p.z = nz; } else if (free(nx, p.z)) p.x = nx; else if (free(p.x, nz)) p.z = nz; else if (l && (N.dx * gx + N.dz * gz) / gl > -0.35 && free(p.x + gx / gl * s, p.z + gz / gl * s)) { p.x += gx / gl * s; p.z += gz / gl * s; } else { const px = -(N.dz || 0), pz = N.dx || 0; for (const q of [1, -1]) if (free(p.x + px * q * s * 0.8 + (N.dx || 0) * s * 0.3, p.z + pz * q * s * 0.8 + (N.dz || 0) * s * 0.3)) { p.x += px * q * s * 0.8 + (N.dx || 0) * s * 0.3; p.z += pz * q * s * 0.8 + (N.dz || 0) * s * 0.3; break; } } }
    if (dt > 0 && N.v > 0.2 && Math.hypot(p.x - ox, p.z - oz) < N.v * dt * 0.15) N.v *= 0.5; if (N.out && N.v < 0.7 && Math.abs(N.carX - p.x) < 3) N.h += wrap(-N.h) * Math.min(1, dt * 5);      // (up against something: she stands; by the car she turns to it)
    thumbs.stick(N.win && !(N.done.has("mayleave") || said("menow")) ? "off" : by ? "soft" : "on"); places(dt, use, stairs); if (!N) return; const o = L.obj; o.scale.setScalar(1); N.y = lerp(N.y, floorY(p.x, p.z), 1 - Math.exp(-dt * 14)); o.position.set(p.x, N.y, p.z); o.rotation.set(0, N.h, 0); L.update(dt, { walk: N.v, talk: talk.speaking() === "lulu", idle: false }); if (N.phoneOn) ear(dt); else { L.telephone(false); S.glow.intensity *= 0.9; }
    if (N.lv) { const l = S.sweepL; l.color.set("#9db4e6"); l.position.set(H.win[0], H.up + 1.7, -0.5); l.intensity = N.win ? 0 : 1.6; } else S.sweepL.intensity = 0;
    view(dt, st9, stairs);
}
/** What happens where she is. */
function places(dt, use, stairs) {
    const S = N.S, p = N.p; if (N.lv && p.z > SZ1 - 0.25 && Math.abs(p.x) < SW) N.lv = 0; N.near = null;
    // shoes: one, the other, hop
    if (!N.shoes && N.seen && !N.win && N.lv && Math.hypot(p.x - S.shoes.position.x, p.z - S.shoes.position.z) < 1.0) { N.shoes = true; N.hop = 2.3; } if (N.hop > 0) { const was = N.hop; N.hop = Math.max(0, N.hop - dt); if (was > 2.2 && N.hop <= 2.2) N.L.act("shoe"); if (was > 1.7 && N.hop <= 1.7) { S.shoes.visible = false; N.L.barefoot(false); cue("home.shoe", () => noise(0.07, 0.08, 500)); } if (was > 0.7 && N.hop <= 0.7) cue("home.shoe", () => noise(0.07, 0.08, 420)); if (N.hop < 1.6 && N.hop > 0.1) N.y += Math.abs(Math.sin(N.hop * 7)) * 0.012; }
    if (stairs && p.z >= STEP3 && !N.creak) { N.creak = N.t; S.snd.at("stairs"); cue("home.creak", () => { tone(210, 0.42, "sawtooth", 0.05, 330); tone(155, 0.5, "sawtooth", 0.035, 236, 0.05); }); rumble(0.5, 0.3, 200); N.v *= 0.1; N.top = 0.1; }
    if (stairs) { const i = Math.floor((p.z - SZ0) / RUN); if (i !== N.stepI) { N.stepI = i; if (i !== SN - 3) cue("home.step", () => noise(0.06, 0.03, 260), i); } }
    // downstairs: the lamp, and somebody who's only resting
    S.lamp.intensity = lerp(S.lamp.intensity, !N.out && (p.z > SZ0 + 0.6 && Math.abs(p.x) < SW || !N.lv) ? 9.5 + Math.sin(N.t * 7) * 0.15 : 0, 1 - Math.exp(-dt * 3)); S.night.intensity = N.lv && p.z < HZ1 + 1.4 ? 1.1 : 0;
    if (!N.lv && !N.out && !N.done.has("ima")) { const d = Math.hypot(p.x - H.table[0], p.z - H.table[1] - 0.7); N.wait = N.v < 0.12 && N.idle < alone() ? (N.wait || 0) + dt : 0; if (d < 2.0 || N.wait > 1.5 && p.z > SZ1 - 0.45) { N.done.add("ima"); for (const id of ["imawhere", "imabulb", "imarest"]) talk.say(id); } }
    const op = !N.lv && !N.out && p.z > -1.15 || N.out && N.t - (N.outT || 0) < 1.1; if (op && !N.op) { N.op = 1; cue("home.door", () => { noise(0.5, 0.09, 320); tone(140, 0.4, "sawtooth", 0.02, 190); }); } S.open = lerp(S.open, op ? 1 : 0, 1 - Math.exp(-dt * (op ? 5 : 9))); if (N.op && !op && S.open < 0.12 && !N.shut) { N.shut = 1; cue("home.doorshut", () => { noise(0.14, 0.2, 160); tone(70, 0.2, "triangle", 0.2, 44); }); }
    if (!N.lv && !N.out && p.z > 0.35) { outside(); N.outT = N.t; S.next = 2.6; }
    S.calm = lerp(S.calm, N.out ? 0.85 : S.open > 0.3 ? 0.6 : 0.3, 1 - Math.exp(-dt * 2)); if (!N.out) return;
    // the street: where the car is, is her way; it stands further off as long as Bubbe talks, and nobody sees it move
    if (Math.abs(p.x) > (p.x < 0 ? 3 : 1.5) && p.z > H.walk[0] && !N.went) { N.went = 1; if (p.x > 0) { N.side = 1; N.carX = 48; S.carAt(48, -1); } } const d = (N.carX - p.x) * N.side; if (d > 31) { const want = Math.max(31, 7 + left(PACE.car) * 2.35), to = clamp(want, 31, 60); if (Math.abs(to - d) > 0.4 && !S.blink.visible) { N.carX = p.x + N.side * lerp(d, to, 1 - Math.exp(-dt * 0.9)); S.carAt(N.carX, -N.side); } }
    N.blinkT = (N.blinkT == null ? 1.1 : N.blinkT) - dt; if (N.blinkT < 0) { N.blinkT = d < 9 ? 99 : N.v < 0.2 || (N.dx || 0) * N.side < 0 ? 5 : 11; N.bl = 1.3; cue("home.carkey", () => { tone(1900, 0.05, "square", 0.02); tone(1900, 0.05, "square", 0.02, 0, 0.16); }, d); } N.bl = Math.max(0, (N.bl || 0) - dt); const on = N.bl > 0 && N.bl % 0.55 > 0.22; S.blink.visible = on; S.U.uCar.value.w = on ? 1 : 0;
    // somebody beside her: she stops, or puts out a hand
    let who = null, best = 1.75; for (const f of N.folk) { if (!CHAT[f.id] || N.done.has(f.id)) continue; const q = Math.hypot(f.obj.position.x - p.x, f.obj.position.z - p.z); if (q < best) { best = q; who = f; } } N.beside = who && N.v < 0.25 ? (N.beside || 0) + dt : 0; N.hail = who; if (who && !N.near) { N.near = [() => 0]; if (use || N.beside > 0.9 && N.idle < alone()) { N.done.add(who.id); N.chat = who.id; N.near = null; for (const id of CHAT[who.id]) if (typeof id === "string") talk.say(id).then(() => { if (N && id === "whatdog") N.leash = 1.5; }); } }
    // the car
    if (N.phoneOn === false && d < 5.5) { N.near = [() => 0]; N.hail = null; if (use || d < 3.1 && N.v > 0.2 || (N.byCar = (N.byCar || 0) + dt) > 7) aboard(); }
}
/** The lens goes behind her, low; it knows the corners before she does. */
function view(dt, t9, stairs) {
    // (behind her, she's whom it's about and never fades; only at the window the lens goes past her, and she's out of its way until it's behind her again)
    { const c = N.S.set.camera; if (N.win) { if (N.hers) { N.hers = false; faces(c); } } else if (!N.hers && N.c && !(N.L.gone > 0.1) && distance(N.L, c.position) > 0.85) /* (on the porch the lens stands 0.9 behind her as long as Bubbe talks: a few dots of her were missing all that time) */ { N.hers = true; faces(c, N.L); } }
    const S = N.S, p = N.p, U = N.y, cutTo = N.snap || !N.behindHer; N.behindHer = true; let want = 0, back = t9 ? 2.5 : 2.2, h = t9 ? 1.72 : 1.62, ahead = 2.6, lookY = t9 ? 1.02 : 1.12, fov = t9 ? 74 : 60;
    if (N.out) { want = N.went || p.z > H.walk[0] - 0.4 ? N.side * Math.PI / 2 : 0; back = t9 ? 3.5 : 3.2; h = 1.75; ahead = 7; lookY = t9 ? 1.25 : 1.3; fov = t9 ? 70 : 56; } else if (N.win || N.lv && !N.seen) want = 0; else if (N.lv && p.z > HZ1 - 0.1 && p.x > 1) want = Math.PI; else if (N.lv && p.x > 0.28) want = -Math.PI / 2; else { want = 0; if (stairs) { h = 2.0; lookY = 0.55; ahead = 2.9; back = t9 ? 2.3 : 2.1; } }
    N.cy += wrap(want - N.cy) * (1 - Math.exp(-dt * (N.out ? 2.2 : 3.1))); N.peek = lerp(N.peek || 0, stairs && p.z > SZ0 + 2.2 && p.z < SZ1 - 0.1 || !N.lv && !N.out && p.z < -0.9 ? 1 : 0, 1 - Math.exp(-dt * 1.9)); const s = Math.sin(N.cy + N.peek * (t9 ? 0.78 : 0.55)), c = Math.cos(N.cy + N.peek * (t9 ? 0.78 : 0.55)), low = !N.lv && !N.out || stairs && p.z > SZ0 + 1.7; N.lk = lerp(N.lk || 0, low ? 1 : 0, 1 - Math.exp(-dt * 1.8));
    if (N.win) {
        // past her shoulder to the glass: first out there where it ought to be, then along the street
        const [wx] = H.win; if (!N.w) N.w = { t: 0, sea: 1, pan: 0 }; const w = N.w; w.t += dt; w.sea = lerp(w.sea, N.lookAt === "sea" ? 1 : 0, 1 - Math.exp(-dt * 1.7)); if (N.lookAt !== "sea") w.pan = Math.min(1, w.pan + dt / 7); const q = ease(w.pan);
        N.cam.set(wx + lerp(lerp(-0.3, -0.09, q), 0.25, w.sea), H.up + 1.52, t9 ? -0.34 : -0.31);      /* (before one pane or the other, so that the bar between them isn't a pillar in the picture) */ /* (sideways one sees more anyway, and any farther round there was the side of the window, pale and big) */ N.look.set(lerp(3.4, t9 ? -6.6 : -3.2, q), 0.5, lerp(15.5, 12.6, q)).lerp(_a.set(wx + (t9 ? 15 : 9), H.up + 1.6, 26), w.sea); lens(t9 ? 42 + w.sea * 12 : 27 + w.sea * 9, dt, w.t < 1.2 ? 3 : 6); N.h += wrap(0.25 - N.h) * Math.min(1, dt * 5);
    } else {
        N.w = null; const kit = N.lk; _a.set(p.x - s * back, U + h, p.z - c * back); if (N.out && p.z > 1.2) _a.z = Math.max(_a.z, 0.5); if (N.lv && p.x > RX0 && p.z > HZ1) _a.z = Math.min(_a.z, 0.7); 
        // out of her room and along the hall: the lens comes after her through the middle of the doorway while she walks on, so the post is never between them
        if (N.lv && !N.win && N.seen && p.z < HZ1 && p.x > H.door[0] - 2) { const u = ease(clamp((H.door[0] - p.x) / 0.85, 0, 1)), z = lerp(p.z + back, p.z, u), q = Math.max(0, H.door[0] - 0.14 - p.x) * Math.max(0, z - p.z) / Math.max(0.2, RZ0 - p.z); _a.set(Math.min(Math.max(p.x + q, lerp(p.x, p.x + back, u)), lerp(H.door[0] + H.door[1] - 0.18, H.hall[1] - 0.35, clamp((RZ0 - 0.25 - z) / 0.3, 0, 1))), _a.y, z);          /* (no farther to the side than the doorway is wide, until it's through: it went through the wall beside it) */ ahead *= u * u; }
        // round the corner to the stairs: the lens stays in the hall, beside her, and is behind her again when she's some steps down (behind the wall there's nothing to see but the backs of things)
        if (N.lv && p.x < 0.95 && p.z < SZ0 + 1.2) { const u = clamp((0.95 - p.x) / 0.95, 0, 1), v = ease((p.z - HZ0 - 0.55) / 1.0), w = u * (1 - v); _a.set(lerp(lerp(p.x + 2.2, 1.35, u), 0, v), _a.y, lerp(p.z, HZ0 - 0.5 + 0.8 * ease((p.z - SZ0 + 0.2) / 1.3), Math.max(u * 0.6, v))); ahead = lerp(ahead, t9 ? 0 : 0.3, Math.min(1, w * 1.6)); lookY = lerp(lookY, 1.15, w); } N.cam.copy(_a); N.look.set(p.x + s * ahead + kit * 0.4, U + lookY, p.z + c * ahead); if (N.out && p.z > H.walk[0] - 1) { N.cam.z += 0.35; N.look.z += 0.9; const k = 1 - clamp((Math.abs(N.carX - p.x) - 3) / 9, 0, 1); N.look.lerp(_a.set(N.carX, 0.8, H.kerb + 1.2), k * (t9 ? 0.2 : 0.35)); } const y0 = N.out && N.v < 0.7 && N.folk.find(f => f.id === (N.hail ? N.hail.id : N.chat) && Math.hypot(f.obj.position.x - p.x, f.obj.position.z - p.z) < 2.3); if (y0) N.you = y0; N.toYou = lerp(N.toYou || 0, y0 ? 1 : 0, 1 - Math.exp(-dt * 2.2)); if (N.you && N.toYou > 0.01) { const f = N.you.obj.position, mz = (p.z + f.z) / 2; N.cam.z = lerp(N.cam.z, mz + (p.z > f.z ? 0.35 : -0.35), N.toYou * 0.8); N.look.lerp(_a.set((p.x + f.x) / 2 + s * 1.5, U + 1.25, mz), N.toYou * 0.85); }
        N.toIma = lerp(N.toIma || 0, !N.out && !N.lv && N.imaT && N.t - N.imaT < 5.5 ? 1 : 0, 1 - Math.exp(-dt * 1.8)); if (N.toIma > 0.01) { N.look.lerp(_a.set(H.table[0] - 0.3, 1.05, H.table[1] + 0.6), N.toIma * (t9 ? 0.55 : 0.4)); } lens(fov, dt, N.snap ? 99 : 9);
    }
    // what's drawn: the street through the window and the open door, the house from outside only when she's out
    { const q = S.behind, p = N.p, room = !N.out && N.lv && p.z > HZ1, k = N.out ? (N.phase !== "car" ? BEHIND : 0) : room && !N.win ? INDOORS.k : 0; q.intensity = lerp(q.intensity, k, cutTo ? 1 : 1 - Math.exp(-dt * 3)); q.color.copy(N.out ? OUTDOORS : INDOORS.color); q.position.set(lerp(p.x, N.c.x, 0.6), floorY(p.x, p.z) + (N.out ? 2.3 : INDOORS.y), lerp(p.z, N.c.z, 0.6)); }
    const cz = N.c.z, w = !!N.win || !N.seen && N.lv; S.out.visible = N.out || w || S.open > 0.03; const mine = S.out.getObjectByName("myhouse"); if (mine) mine.visible = N.out && cz > 0.2; S.inn.visible = !(N.out && cz > 0.3 && S.open < 0.1) ; S.inside = !N.out; S.U.uIn.value = N.out ? 2.2 : N.win ? 0.02 : 2.4; S.frame.visible = N.c.z < -0.15; S.wind = N.out ? 0.35 + 0.2 * Math.sin(N.t * 0.6) : 0.2;
}

// ── by the car ──
function aboard() {
    if (N.phase === "car") return; let i = 0; for (const f of N.folk) if (!CHAT[f.id]) { f.obj.position.set(N.carX - N.side * (10 + i * 4.6), -H.step, [15.4, 10.2, 18.8, 13.4, 16.8][i % 5]); f.obj.rotation.y = f.home + (N.side > 0 ? Math.PI : 0); i++; }      // (behind the lens until now: a street full of backs in her lights)
    N.phase = "car"; N.ht = 0; N.snap = true; N.near = null; HUD.prompt(""); }
function drive(dt) {
    const S = N.S, L = N.L, t = N.ht += dt, X = N.carX, z = H.kerb + 1.2, t9 = tall(), sd = N.side; if (t < 0.9) { const o = L.obj; N.p.lerp(_a.set(X, 0, z + 1.2 * 0 - 1.25), 1 - Math.exp(-dt * 5)); o.position.set(N.p.x, floorY(N.p.x, N.p.z), N.p.z); o.rotation.y += wrap(0 - o.rotation.y) * Math.min(1, dt * 8); L.update(dt, { walk: 1.4 * (1 - t) }); }
    if (t > 0.35 && !N.done.has("cd1")) { N.done.add("cd1"); A.sfxCarDoor("open"); } if (t > 0.95 && !N.done.has("seat")) { N.done.add("seat"); F.atWheel(L, S.car); } if (t > 0.95) L.update(dt, { sit: true, idle: false });
    if (t > 1.35 && !N.done.has("cd2")) { N.done.add("cd2"); A.sfxCarDoor("shut"); } if (t > 1.9 && !N.done.has("eng")) { N.done.add("eng"); A.sfxEngineStart(true); } const on = t > 2.5; if (on && !N.done.has("beam")) { N.done.add("beam"); cue("home.beams"); S.next = 2.2; } S.lights(on); S.blink.visible = false; S.U.uCar.value.w = 0;
    N.cam.set(X + sd * (t9 ? 7.8 : 5.8), t9 ? 2.5 : 2.0, z + (t9 ? 1.5 : 2.4)); N.look.set(X - sd * 11, t9 ? 0.9 : 1.0, z + (t9 ? 0.4 : 0.7)); lens(t9 ? 62 : 50, dt, 1.9); S.inn.visible = false; if (t > 6 && !N.done.has("over")) { N.done.add("over"); fade(1, 0.8).then(() => { if (N) N.gone = true; }); }
}

// ── what the chapter asks and wants done (stage.js › COND, ACT) ──
export const COND = {
    ringing: () => !N || N.ringT >= 0 || N.phoneOn, answered: () => !N || N.phoneOn, atwindow: () => !N || !!N.win || N.seen, onstairs: () => !N || N.out || !N.lv || onStairs(), creaked: () => !N || !!N.creak || N.out, out: () => !N || N.out, nearcar: () => !N || N.out && Math.abs(N.carX - N.p.x) < 8.5, drivesoff: () => !N || !!N.gone,
};
const wait = (sec, fn) => new Promise(res => { let t = 0; const go = () => { if (!N) return res(); t += 1 / 60; if (t >= sec) { fn && fn(); res(); } else requestAnimationFrame(go); }; go(); });
export const ACT = {
    /** Out over the roofs, where it ought to be. */
    lookout: () => { if (N) N.lookAt = "sea"; }, lookstreet: () => { if (N) { N.lookAt = "street"; } },
    ringoff: () => { if (!N) return; N.phoneOn = false; N.S.face.material.color.set("#000"); N.S.phone.visible = false; N.S.U.uMe.value.w = 0; cue("home.hangup", () => { tone(880, 0.1, "sine", 0.05); tone(660, 0.14, "sine", 0.05, 0, 0.12); }); },
};
/** Her hands are full: a line waits. */
export const busy = () => !!N && N.hop > 1.2;
