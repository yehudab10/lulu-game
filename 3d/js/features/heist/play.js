// features/heist/play.js — 🎭 THE BANK JOB, PLAYED: she's in the room, in the picture, the whole time (ci/bankjob; the owner: "Lulu isn't seen
// inside the bank by the camera … more interactive with more choices about what to do").
//
// One idea: everybody in the bank has eyes, and mischief fills one shared eye (playrules.js › noticing). Dealing with a person = giving them
// something else to look at. Full = somebody presses the button; a policeman gets there when he gets there. Nothing ends from nowhere.
//   play.js    the job: eyes, the button, what she carries, disguises, the ways out (→ job.js › outside)
//   guests.js  the people: the teller, the line, the guard, who turns up, the policeman
//   vault.js   the dial, the door, the room behind it
//   playdata.js every word · playrules.js every number
import * as THREE from "three";
import { ctx, emit, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { tween } from "../../core/tween.js";
import { Film } from "../interiors/filmcam.js";
import { tone, noise } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { pick, sfx, need, stat, prop } from "./common.js";
import { W } from "./playdata.js";
import * as R from "./playrules.js";
import { showVault, fitVault, dial, pull, withHer } from "./vault.js";
import * as G from "./guests.js";

/** What she knows of each bank (three numbers of the dial, the camera, the back door) and what the last job was like. */
export const K = store("bankjob", { know: {}, guest: "", mid: null, seen: 0 });
export const PL = { p: null, ask: null, out: null, force: {} };           // (ask / out: job.js hands them in; force: tests)
const rnd = n => Math.floor(Math.random() * n);
/** The bank's numbers + what she has found out (they change them after a job). */
export function knowOf(town) {
    let k = K.know[town];
    if (!k || !Array.isArray(k.combo) || k.combo.length !== 3) { const c = [3 + rnd(34)]; while (c.length < 3) { const n = rnd(R.VAULT.numbers); if (c.every(x => R.apart(x, n) > 6)) c.push(n); } k = K.know[town] = { combo: c, got: [0, 0, 0], camera: 0, back: 0 }; saveSoon(); }
    return k;
}
const WHAT = { founder: 0, vault: 1, guard: 2 };
/** 👀 She looks at something and it tells her one thing. */
export async function lookAt(rt, what, town) {
    const k = knowOf(town), i = WHAT[what], had = i != null ? k.got[i] : k[what], L = W.look[what];
    if (what === "vault") { fitVault(rt); rt.data.eyeTo = { x: 5.1, z: -4.4 }; }
    const lines = typeof L === "function" ? L(k.combo[i]) : L;
    if (i != null) k.got[i] = 1; else k[what] = 1; saveSoon();
    const who = what === "guard" ? ["The Guard", { emoji: "😴", color: "#1F3A5F", person: rt.byId.guard }] : ["Lulu", { emoji: "👀", color: "#E91E63" }];
    if (had && what !== "guard") { await rt.say("Lulu", pick(W.look.again) + (i != null ? ` ${k.combo[i]}.` : ""), who[1]); return k; }
    for (const l of (what === "guard" ? [lines[0]] : lines)) { await rt.say(who[0], l, who[1]); if (rt.disposed) return k; }
    if (what === "guard") await rt.say("Lulu", lines[1], { emoji: "👂", color: "#E91E63" });
    if (!had) { emit("heist:look", { town, what }); stat("heistLooks", 1); }
    return k;
}
export const known = town => knowOf(town).got.reduce((a, b) => a + (b ? 1 : 0), 0);

// ── the HUD: one drawn eye that opens, who is looking, the bags ──
const EYE = `<svg viewBox="0 0 64 40" width="46" height="29" aria-hidden="true"><path class="w" d=""/><circle class="i" cx="32" cy="20" r="9"/><circle class="k" cx="32" cy="20" r="4.4"/><path class="l" d=""/></svg>`;
const BAG = `<svg viewBox="0 0 24 26" width="17" height="19"><path d="M8 3h8l-2 4h-4z" fill="#C9A646"/><path d="M9 7h6c5 4 7 8 7 12 0 4-4 6-10 6S2 23 2 19c0-4 2-8 7-12z" fill="#A98352" stroke="#5D4127" stroke-width="1.6"/><path d="M12 11v9M14.6 13c-3-2-6 1-2.6 2.600 3.400 1.400.6 4.600-2.600 2.600" fill="none" stroke="#3E2A18" stroke-width="1.700" stroke-linecap="round"/></svg>`;
css("bankjob", `
.bj { display: flex; align-items: center; gap: 8px; background: rgba(33,18,46,.86); color: #fff; border-radius: 18px; padding: 5px 12px 5px 8px; font: 700 13px var(--font, Fredoka, Arial); transition: background .3s; max-width: min(260px, 60vw); }
.bj.hot { background: rgba(150,20,40,.92); } .bj .w { fill: #FFF8EE; } .bj .i { fill: #40C4FF; transition: fill .3s; } .bj .k { fill: #1b1020; } .bj .l { fill: none; stroke: #FFD740; stroke-width: 3; stroke-linecap: round; }
.bj.mid .i { fill: #FFB300; } .bj.hot .i { fill: #FF5252; } .bj span { line-height: 1.15; } .bj em { display: flex; gap: 1px; font-style: normal; } .bj em:empty { display: none; }
.bj .cop { display: block; height: 5px; border-radius: 9px; background: rgba(255,255,255,.25); overflow: hidden; margin-top: 4px; } .bj .cop i { display: block; height: 100%; background: linear-gradient(90deg, #ff5252 50%, #448aff 50%); background-size: 24px 100%; }
body.tv .bj { font-size: 22px; }
`);
export function hud(p) {
    const ex = p.rt.extraEl; if (!ex) return;
    if (!p.el || p.el.parentElement !== ex) { p.el = document.createElement("div"); p.el.className = "bj"; p.el.innerHTML = `${EYE}<span></span><em></em>`; ex.appendChild(p.el); p.hs = ""; }
    const o = Math.round((p.pressed ? 1 : Math.max(p.eye, p.words && p.words !== W.eye.none ? 0.16 : 0)) * 20) / 20, txt = p.pressed ? (p.cop ? "" : W.eye.pressed) : p.words || W.eye.none, frac = p.pressed && !p.cop ? Math.max(0, Math.round((1 - p.since / p.copS) * 40) / 40) : null, key = [o, txt, p.bags, frac].join("|");
    if (key === p.hs) return; p.hs = key;
    const h = 2 + o * 15; p.el.querySelector(".w").setAttribute("d", `M4 20Q32 ${20 - h * 1.25} 60 20Q32 ${20 + h * 1.25} 4 20Z`); p.el.querySelector(".l").setAttribute("d", `M4 20Q32 ${20 - h * 1.25} 60 20`);
    const q = Math.max(0.05, Math.min(1, h / 11)); for (const c of [".i", ".k"]) p.el.querySelector(c).setAttribute("transform", `translate(0 ${20 - 20 * q}) scale(1 ${q})`);
    p.el.classList.toggle("mid", o >= 0.45 && !p.pressed); p.el.classList.toggle("hot", p.pressed || o >= 0.85);
    p.el.querySelector("span").innerHTML = (p.cop ? "The policeman" : txt) + (frac != null ? `<b class="cop"><i style="width:${frac * 100}%"></i></b>` : ""); p.el.querySelector("em").innerHTML = BAG.repeat(p.bags);
}

// ── the shots ──
export const SHOT = {
    // the whole room, and her in it: from the corner across from where she stands (upright: closer to straight at her)
    whole: (rt, tall) => { const L = rt.lulu.obj.position, w = L.x < 1; if (tall) return { eye: w ? [Math.min(6, L.x + 6.2), 2.9, Math.max(-1.5, L.z - 2.4)] : [L.x - 5.6, 3.0, 4.4], look: [L.x + (w ? 0.6 : -0.4), 1.15, L.z], fov: 60 }; return w ? { eye: [6.4, 3.3, 4.5], look: [-2.6, 0.7, -0.6], fov: 56 } : { eye: [-5.8, 3.2, 4.5], look: [2.4, 0.8, -2.0], fov: 56 }; },
    door: (rt, tall) => ({ eye: [-2.2, 1.55, tall ? 1.3 : 0.9], look: [-6.9, 1.2, 2.9], fov: tall ? 56 : 44 }),
    counter: (rt, tall) => ({ eye: tall ? [-1.55, 1.2, -0.25] : [-1.25, 1.12, -0.7], look: [-3.75, 1.45, -2.4], fov: tall ? 58 : 46 }),
    camera: (rt, tall) => ({ eye: tall ? [5.75, 1.25, -0.7] : [5.6, 1.3, -1.15], look: [6.9, tall ? 2.4 : 2.65, -4.4], fov: tall ? 72 : 64 }),
    tube: (rt, tall) => ({ eye: tall ? [0.75, 1.55, 0.7] : [0.95, 1.5, -0.25], look: [-0.75, tall ? 1.95 : 1.9, -2.7], fov: tall ? 66 : 60 }),
    guard: rt => { const g = rt.byId.guard.p.obj.position; return { eye: [g.x - 2.7, 1.25, g.z + 1.35], look: [g.x + 0.1, 0.95, g.z + 0.1], fov: 54 }; },
    teller: (rt, tall) => ({ eye: tall ? [-1.3, 1.75, -0.5] : [-1.6, 1.7, -0.9], look: [-5.0, 1.45, -3.9], fov: tall ? 60 : 46 }),
    // her, from the front: what she looks like now
    her: (rt, tall) => { const o = rt.lulu.obj, a = o.rotation.y + 0.42, r = tall ? 3.0 : 2.7; return { eye: [o.position.x + Math.sin(a) * r, 1.3, o.position.z + Math.cos(a) * r], look: [o.position.x, 0.95, o.position.z], fov: 48 }; },
    bags: (rt, tall) => (tall ? withHer(rt) : { eye: [6.6, 1.75, -0.9], look: [4.1, 1.3, -4.0], fov: 52 }),
};

// ── the job ──
export const on = rt => !!(PL.p && (!rt || PL.p.rt === rt));
export const lulu = (p, text, s = 2.6) => p.rt.bubble(text, p.rt.lulu.obj, s, { hold: true });
export const bub = (p, id, text, s = 2.8) => { const q = p.rt.byId[id]; if (q && q.p.obj.visible) p.rt.bubble(text, q.p.obj, s, { hold: true }); };
export const busyFor = (p, id, s) => { p.busy[id] = Math.max(p.busy[id] || 0, p.t + s); };
export const isBusy = (p, id) => (p.busy[id] || 0) > p.t;

/** She starts it, here and now. o: { town, night, heat, shmulik } */
export async function start(rt, o) {
    if (PL.p || rt.disposed) return false;
    const k = knowOf(o.town), nap = o.hour != null && o.hour >= 14.25 && o.hour < 14.75;
    const p = PL.p = { rt, o, t: 0, eye: 0, pressed: false, since: 0, copS: o.heat >= 0.3 ? R.COP.hot : R.COP.s, cop: null, bags: 0, left: 3, dial: { combo: k.combo, found: 0, at: 0 }, door: { pull: 0 }, open: false,
        look: "", busy: {}, gone: {}, camera: false, guard: { sleep: nap ? 1.7 : o.heat >= 0.3 ? 0.55 : 1, up: false, wall: false, friend: false }, guest: "", vouch: false, named: false, did: {}, ran: -9, film: new Film(rt), hands: [], hots: rt.hots };
    K.mid = { town: o.town, at: Date.now() }; saveSoon();
    rt.shareKey = null;                       // (from here on what these people do is her own story: the room's shared small talk stops)
    p.walk0 = rt.def.walkSpeed;
    need(["heistRobber", "copPerson", "imaPerson", "heistProps"]);
    G.cast(p); showVault(rt, { left: p.left, found: 0, marks: marks(p) }); rt.hots = hots(p);
    p.film.shot(SHOT.whole, { secs: 2.4, inS: 0.8, outS: 1.0 });
    setTimeout(() => { if (on(rt)) lulu(p, pick(o.night ? W.beginNight : W.begin), 3.2); }, 500);
    emit("heist:job", { phase: "inside", town: o.town, night: !!o.night, known: known(o.town) });
    return true;
}
const marks = p => { const k = knowOf(p.o.town); return k.combo.filter((n, i) => k.got[i]); };

// what there is to press in the room while it's on
function hots(p) {
    const rt = p.rt, keep = p.hots.filter(h => h.id === "door"), H = (o) => Object.assign({ r: 1.4 }, o), free = () => !p.over;
    for (const h of keep) { p.doorHot = p.doorHot || h.label; h.label = () => (p.bags || p.pressed ? W.out.front : p.doorHot); }
    const S = rt.spots, hand = () => p.bags < 2;
    return keep.concat([
        H({ id: "jTeller", x: S.window.x, z: S.window.z, who: "teller", r: 1.55, label: W.teller.label, enabled: () => free() && !p.o.night && !isBusy(p, "teller") && !p.window, action: () => G.teller(p) }),
        H({ id: "jDial", x: 4.85, z: -2.95, r: 1.35, pull: 0.4, label: W.vault.dial, enabled: () => free() && !p.open && p.dial.found < 3, action: () => doDial(p) }),
        H({ id: "jPull", x: 5.0, z: -2.95, r: 1.35, pull: 0.4, label: W.vault.pull, enabled: () => free() && !p.open && p.dial.found >= 3, action: () => doPull(p) }),
        H({ id: "jTake", x: 4.5, z: -3.0, r: 1.5, pull: 0.3, label: () => W.vault.take[Math.min(2, p.bags)], enabled: () => free() && p.open && p.left > 0 && p.bags < 3, action: () => takeBag(p) }),
        H({ id: "jBack", x: 6.2, z: -3.2, r: 0.95, label: W.vault.back, enabled: () => free() && p.open && p.bags > 0, action: () => putBack(p) }),
        H({ id: "jGuard", x: S.guardTalk.x, z: S.guardTalk.z, who: "guard", track: true, r: 1.75, label: W.guard.label, enabled: () => free() && !p.guard.friend && !isBusy(p, "guard"), action: () => G.guard(p) }),
        H({ id: "jMop", x: 6.95, z: 1.55, r: 1.35, label: W.guise.mop, enabled: () => free(), action: () => guise(p, "cleaner") }),
        H({ id: "jClip", x: 7.1, z: -2.1, r: 1.0, label: W.guise.clip, enabled: () => free() && !p.o.night, action: () => guise(p, "inspector") }),
        H({ id: "jBalloon", x: 6.0, z: 0.75, r: 1.25, label: W.cam.balloon, enabled: () => free() && !p.camera && !p.balloon && hand(), action: () => balloon(p) }),
        H({ id: "jCam", x: 6.95, z: -3.35, r: 1.15, label: () => (p.balloon ? W.cam.up : p.look === "cleaner" ? W.cam.dust : W.cam.lab), enabled: () => free() && !p.camera, action: () => camera(p) }),
        H({ id: "jBackDoor", x: 7.15, z: 3.25, r: 1.3, label: W.out.back, enabled: free, action: () => leaveBy(p, "back") }),
        H({ id: "jPlant", x: -6.6, z: 4.0, r: 1.3, label: W.cop.hide, enabled: () => free() && p.pressed && !p.hid, action: () => G.hide(p) }),
        // 🚗 Lakewood's drive-thru tube · 🥯 Midwood's bagels: each bank's own way (ci/bankjob, slice 2)
        H({ id: "jTube", x: -0.75, z: -1.35, r: 1.25, pull: 0.5, label: () => (p.bags ? W.tube.send : W.tube.look), enabled: () => free() && !!rt.data.tube && !p.pressed, action: () => sendTube(p) }),
        H({ id: "jBagel", x: -0.75, z: -1.35, r: 1.25, pull: 0.5, label: W.bagel.take, enabled: () => free() && !!rt.data.bagels && !p.bagel && !p.o.night && hand(), action: () => takeBagel(p) }),
        ...G.hots(p, H, free),
    ]);
}
async function doDial(p) {
    const rt = p.rt; rt.kick = false;
    if (p.bags) { await rt.say("Lulu", W.vault.hands, { emoji: "💰" }); return; }
    if (p.inHand) { lulu(p, W.vault.noHands, 1.8); }
    dropHands(p, true); p.act = "dial"; showVault(rt, { left: p.left, found: p.dial.found, marks: marks(p) });
    if (!p.did.dial) { p.did.dial = 1; lulu(p, known(p.o.town) < 3 && K.seen < 3 ? W.first.numbers : W.vault.turn, 3); }
    const ok = await dial(rt, p.dial, p.film, { clunk: n => { if (n < 3) lulu(p, W.vault.clunk[n - 1], 1.4); } });
    p.act = ""; if (!on(rt)) return; if (ok) { lulu(p, W.vault.clunk[2], 1.8); emit("heist:step", { step: "dial", town: p.o.town }); }
    if (ok && !p.over && !ctx.dialogOpen) await doPull(p);
}
async function doPull(p) {
    const rt = p.rt; rt.kick = false; dropHands(p, true); p.act = "pull"; if (!p.did.pull) { p.did.pull = 1; lulu(p, W.vault.heavy, 2.2); }
    const free = () => p.guard.up || p.guard.friend || p.guard.wall;
    const ok = await pull(rt, p.door, p.film, { free, quiet: () => free() || p.snoring, noisy: dt => { p.guard.sleep -= dt * R.VAULT.wake; p.noise = (p.noise || 0) + dt; if (p.noise > 0.9) { p.noise = -3; if (rt.byId.banker && !p.o.night && Math.random() < 0.6) bub(p, "banker", pick(W.line.banker), 2.2); else bub(p, "guard", pick(W.guard.stir), 1.4); } } });
    p.act = ""; if (!on(rt)) return;
    if (ok) { p.open = true; p.film.shot(SHOT.bags, { secs: 2.2, outS: 0.9 }); lulu(p, pick(W.vault.in), 2.4); if (p.o.heat >= 0.3) setTimeout(() => { if (on(rt)) lulu(p, W.empty, 2.6); }, 2600); emit("heist:step", { step: "open", town: p.o.town }); }
}
// ── the bags: seen, heavy, slow ──
const AT = [{ arm: "Arm_R", y: -0.62, z: 0.04 }, { arm: "Arm_L", y: -0.62, z: 0.04 }, null];
function wearBags(p) {
    const rt = p.rt; for (const b of p.hands) b.removeFromParent(); p.hands.length = 0;
    for (let i = 0; i < p.bags; i++) { const b = prop("MoneyBag"), a = AT[i]; if (a) { b.position.set(0, a.y, a.z); (rt.lulu.limbs[a.arm] || rt.lulu.obj).add(b); } else { b.position.set(0, 0.92, 0.34); b.scale.setScalar(1.1); rt.lulu.obj.add(b); } p.hands.push(b); }
    rt.def.walkSpeed = 3.4 * R.SPEED[p.bags];
}
export function setBags(p, n) { p.bags = Math.max(0, Math.min(3, n)); wearBags(p); }
async function takeBag(p) {
    const rt = p.rt; dropHands(p, true); rt.lulu.act("take"); sfx.rip(); await rt.wait(0.45); if (!on(rt) || p.left <= 0) return;
    p.left--; setBags(p, p.bags + 1); showVault(rt, { left: p.left, found: 3, marks: marks(p) }); sfx.pop(); lulu(p, W.vault.greed[p.bags - 1], 2.6); if (K.seen < 3 && !p.did.fbag) { p.did.fbag = 1; setTimeout(() => { if (on(rt) && p.bags) lulu(p, W.first.bag, 3.4); }, 3000); } emit("heist:step", { step: "bag", n: p.bags, town: p.o.town });
}
async function putBack(p) { const rt = p.rt; rt.lulu.act("place"); await rt.wait(0.35); if (!on(rt) || !p.bags) return; p.left++; setBags(p, p.bags - 1); showVault(rt, { left: p.left, found: 3, marks: marks(p) }); lulu(p, W.vault.putBack, 2); }

// ── each bank's own way ──
/** 🚗 THUNK: a bag goes out to lane nine by itself. Nobody sees her carry it; she has to go and get it (job.js › lane nine). */
async function sendTube(p) {
    const rt = p.rt; if (!p.bags) { await rt.say("Lulu", W.tube.what, { emoji: "🚗", color: "#E91E63" }); return; }
    rt.lulu.act("place"); await rt.wait(0.35); if (!on(rt) || !p.bags) return; setBags(p, p.bags - 1); p.tube = (p.tube || 0) + 1;
    const T = rt.data.tube, b = prop("MoneyBag"); b.scale.setScalar(0.62); b.position.set(T.x, 1.45, T.z); rt.add(b); tone(90, 0.18, "square", 0.12); noise(0.9, 0.09, 700); p.film.shot(SHOT.tube, { secs: 1.9, inS: 0.35 });
    tween(b.position, { y: 4.7 }, { dur: 0.75, onDone: () => b.removeFromParent() }); lulu(p, pick(W.tube.sent), 2.6); if (!isBusy(p, "teller") && !p.o.night) { p.eye = Math.min(0.97, p.eye + 0.16); bub(p, "teller", W.tube.teller, 2.6); } emit("heist:step", { step: "tube", n: p.tube, town: p.o.town });
}
/** 🥯 Everybody in this bank wants one. In her hand: whoever she gives it to has something to do (guests.js). */
function takeBagel(p) { const rt = p.rt; dropHands(p); if (p.look === "inspector") strip(p); const m = rt.data.bagels.clone(true); p.bagel = rt.luluHold(m, { y: -0.5, z: 0.1, rx: 0 }); m.scale.setScalar(1.1); rt.lulu.act("take"); sfx.pop(); lulu(p, W.bagel.got, 2.4); emit("heist:step", { step: "bagel", town: p.o.town }); }
/** She gives it away. → had she one? */
export function giveBagel(p) { if (!p.bagel) return false; p.rt.lulu.act("give"); p.rt.luluHold(null); p.bagel = null; return true; }

// ── who she seems to be ──
const shoes = () => { try { const C = ctx.clothes, c = C && C.current ? C.current() : null, x = c && c.shoes && C.pieces ? C.pieces.find(q => q.id === c.shoes) : null; return x ? x.color : "#E91E63"; } catch (e) { return "#E91E63"; } };
const jacket = () => { if (PL.force.jacket != null) return PL.force.jacket; try { const c = ctx.clothes && ctx.clothes.current ? ctx.clothes.current() : null; return !!(c && c.outer); } catch (e) { return false; } };
export const okShoes = () => (PL.force.shoes != null ? PL.force.shoes : R.quietShoes(shoes()));
export { jacket };
function apron(rt) {
    const k = new Kit(); const geo = new THREE.CylinderGeometry(0.185, 0.305, 0.62, 20, 1, true, -1.35, 2.7); k.add(geo, "#F6F1E4", 0, 0.76, 0.0); k.box(0.17, 0.11, 0.02, "#DCD3BE", 0, 0.76, 0.258);
    const m = k.build("Apron"); m.traverse(o => { if (o.isMesh) { rt.own(o.geometry); } }); return m;
}
async function guise(p, who) {
    const rt = p.rt; if (p.bags) { await rt.say("Lulu", W.guise.hands, { emoji: "💰" }); return; }
    rt.lulu.act("take"); await rt.wait(0.35); if (!on(rt)) return;
    const same = p.look === who; strip(p); if (same) { lulu(p, who === "cleaner" ? W.guise.mopSwap : W.guise.clipSwap, 2.4); return; }
    p.look = who; p.lookT = p.t; p.shoe = 0;
    if (who === "cleaner") { p.apron = apron(rt); rt.lulu.obj.add(p.apron); p.inHand = rt.luluHold("Mop", { y: -0.5, z: 0.06, rx: -0.15 }); if (rt.data.mop) rt.data.mop.visible = false; lulu(p, W.guise.mopOn, 2.8); }
    else { p.inHand = rt.luluHold("Clipboard", { y: -0.46, z: 0.12, rx: -1.0 }); if (rt.data.clip) rt.data.clip.visible = false; lulu(p, W.guise.clipOn, 2.8); }
    rt.lulu.obj.rotation.y = who === "cleaner" ? -Math.PI / 2 : 0.3; p.film.shot(SHOT.her, { secs: 1.9, inS: 0.4 }); rt.lulu.act("wear"); sfx.pop(); emit("heist:step", { step: who, town: p.o.town });
}
/** Out of the disguise. */
export function strip(p) { const rt = p.rt; if (p.apron) { p.apron.removeFromParent(); p.apron = null; } if (p.look) rt.luluHold(null); p.inHand = null; p.look = ""; if (rt.data.mop) rt.data.mop.visible = true; if (rt.data.clip) rt.data.clip.visible = true; }
const tieBalloon = rt => { const b = rt.data.balloon; if (b && b.userData.home) { rt.set.scene.add(b); b.position.fromArray(b.userData.home); } };
/** Both hands: the mop / the clipboard is put aside (she's still in the apron). */
function dropHands(p) { if (p.bagel) { p.rt.luluHold(null); p.bagel = null; } if (p.balloon) { tieBalloon(p.rt); p.balloon = null; } if (p.inHand) { p.rt.luluHold(null); p.inHand = null; if (p.look === "cleaner" && p.rt.data.mop) p.rt.data.mop.visible = true; } }
// ── the camera ──
async function balloon(p) {
    const rt = p.rt; dropHands(p); rt.lulu.act("take"); await rt.wait(0.4); if (!on(rt)) return;
    const b = p.balloon = rt.data.balloon; b.userData.home = b.userData.home || b.position.toArray(); rt.lulu.obj.add(b); b.position.set(-0.28, 1.05, 0.2); b.rotation.set(0, 0, 0); sfx.pop(); lulu(p, W.cam.balloonL, 2.6);
}
async function camera(p) {
    const rt = p.rt;
    if (p.balloon) {
        const b = p.balloon; p.balloon = null; rt.set.scene.attach(b); b.rotation.set(0, 0, 0); lulu(p, W.cam.upL, 2.4); p.film.shot(SHOT.camera, { secs: 2.5 });
        rt.lulu.act("wave"); tween(b.position, { x: 7.1, y: 2.72, z: -4.4 }, { dur: 1.7 }); await rt.wait(1.7); if (!on(rt)) return; p.camera = true; p.up = b; sfx.pop(); emit("heist:step", { step: "camera", how: "balloon" }); return;
    }
    if (p.look === "cleaner" && p.inHand) { p.film.shot(SHOT.camera, { secs: 2.6 }); lulu(p, W.cam.dustL, 2.8); rt.lulu.act("wipe"); await rt.wait(1.4); if (!on(rt)) return; p.camera = true; const m = rt.prop("Mop"); m.position.set(7.22, 2.35, -4.3); m.rotation.set(-0.1, 0.4, -0.12); rt.add(m); rt.luluHold(null); p.inHand = null; emit("heist:step", { step: "camera", how: "mop" }); return; }
    await rt.say("Lulu", W.cam.need, { emoji: "👀", color: "#E91E63" });
}

// ── every frame ──
const KIND = id => (/^line/.test(id) ? "line" : id);
function watchers(p) {
    const rt = p.rt, out = [], N = p.o.night, add = (id, kind, busy) => out.push({ id, kind, busy });
    if (!N) { add("teller", "teller", isBusy(p, "teller")); for (const id of G.LINE) { const q = rt.byId[id]; if (q && q.id === id && !p.gone[id]) add(id, "line", isBusy(p, id)); } }
    add("camera", "camera", p.camera); if (p.guard.up && !p.guard.friend) add("guard", "guard", isBusy(p, "guard")); if (p.guest === "ima" && p.came) add("ima", "guest", isBusy(p, "ima"));
    return out;
}
export function tick(rt, dt) {
    const p = PL.p; if (!p || p.rt !== rt || rt.disposed) return;
    const d = rt.data, L = rt.lulu.obj.position, sp = Math.hypot(rt.vel.x, rt.vel.z);
    G.move(p, dt);
    // (the room's own walk-out wants a brisk step: with bags in her hands she hasn't got one, and stood in the doorway for good)
    { const D = rt.spots.door, v = rt.out ? rt.vel.x * rt.out.x + rt.vel.z * rt.out.z : 0; if (D && rt.outArmed && !p.over && !rt.busy && !rt.mode && !rt.leaving && !ctx.dialogOpen && v > 0.3 && Math.hypot(L.x - D.x, L.z - D.z) < 0.9) { rt.walkOut = true; rt.leave(); return; } }
    // he snores: a breath in (cover for a heavy door), a breath out
    { const [per, len] = R.VAULT.snore, k = rt.t % per; const was = p.snoring; p.snoring = !p.guard.up && k < len; if (p.snoring && !was) { rt.bubble(pick(["Hhhnnnnnk…", "*SNOOOORE*", "Hhhnnk… ma…"]), rt.byId.guard.p.obj, len - 0.2, { color: "#1F3A5F" }); if (p.act === "pull") rt.byId.guard.p.idleClip("nod"); } }
    if (p.balloon) p.balloon.rotation.z = Math.sin(rt.t * 2.1) * 0.12; if (p.up) p.up.rotation.z = Math.sin(rt.t * 1.3) * 0.08;
    if (sp > R.RUN_V) p.ran = p.t;
    if (ctx.dialogOpen || p.over) { hud(p); return; }          // (while somebody is talking to her the bank holds its breath)
    p.t += dt;
    const act = p.act || (p.open && !p.pressed && L.x > 2.6 && L.z < -1.6 ? "snoop" : "none"), who = watchers(p), v = R.noticing(act, who, p.look, p.bags) + (sp > R.RUN_V && p.bags ? 0.02 : 0);
    const eyes = v > 0 ? who.filter(w => !w.busy) : []; p.words = !eyes.length ? W.eye.none : eyes.length > 2 ? W.eye.many : (s => s[0].toUpperCase() + s.slice(1))(eyes.map(w => W.who[w.id]).join(" and "));
    // (her first few jobs: who is it that's looking, and what would help? she says it to herself, once each)
    if (K.seen < 3 && !p.pressed && v > 0 && p.eye > 0.14 && p.t - (p.hintT || -9) > 5) { const w = eyes.slice().sort((a, b) => R.EYES[b.kind] - R.EYES[a.kind]).find(e => W.first[e.kind] && !p.did["f" + e.kind]); if (w) { p.did["f" + w.kind] = 1; p.hintT = p.t; lulu(p, W.first[w.kind], 3.6); } }
    if (!p.pressed) {
        const was = p.eye; p.eye = Math.max(0, Math.min(1, p.eye + v * dt));
        for (const [at, l] of [[0.4, W.feel.some], [0.75, W.feel.more]]) if (was < at && p.eye >= at) { const w = eyes.find(e => e.kind === "line") || eyes.find(e => e.id !== "camera"); if (w) { const q = rt.byId[w.id]; q.p.lookAt(L.x, L.z, 4); bub(p, w.id, pick(w.kind === "line" ? (Math.random() < 0.4 ? W.line.moving : l) : l), 2.6); } }
        if (p.eye >= 1) press(p, eyes);
    } else {
        p.since += dt; d.alarmT = 0; if (d.alarm) d.alarm.intensity = Math.sin(rt.t * 5) > 0 ? 4 : 0.5;
        if (!p.cop && p.since > p.copS * 0.5 && !p.did.near) { p.did.near = 1; sfx.siren(1.6); lulu(p, W.copLate, 3); }
        if (!p.cop && p.since >= p.copS && !p.act) G.copIn(p);
    }
    if (p.guard.sleep <= 0 && !p.guard.up) G.wake(p);
    G.tick(p, dt, who.filter(w => !w.busy));
    hud(p);
}
/** Somebody has pressed the button. The whole room is in the picture for a moment; nobody is grabbed. */
export function press(p, eyes = [], by = "") {
    if (p.pressed || p.over) return; const rt = p.rt;
    p.pressed = true; p.eye = 1; p.since = 0; const w = by || ((eyes.find(e => e.id === "teller") || eyes.find(e => e.kind === "guard") || eyes.find(e => e.kind === "line") || { id: p.camera || p.o.night ? (p.o.night ? "guard" : "teller") : "camera" }).id);
    p.film.cut(); p.film.shot(SHOT.whole, { secs: 2.8, inS: 0.35, outS: p.act ? 0.5 : 0.9 });
    const t = W.press[KIND(w)] || W.press.line; if (w === "camera") rt.bubble(t, new THREE.Vector3(7.0, 3.4, -4.3), 3.4, { hold: true }); else bub(p, w, t, 3.4);
    sfx.alarm(); setTimeout(() => { if (on(rt)) bub(p, p.o.night ? "guard" : "teller", W.whistle, 2.6); }, 3500);
    G.pressed(p); emit("heist:step", { step: "alarm", by: w, town: p.o.town });
}
/** The policeman has gone / believed it: the bank is a bank again. */
export function settle(p) { p.pressed = false; p.eye = 0.15; p.since = 0; p.did.near = 0; if (p.rt.data.alarm) p.rt.data.alarm.intensity = 0; }

// ── out ──
export function leaveBy(p, exit) { p.exit = exit; if (exit === "back" && !knowOf(p.o.town).back && !p.did.beep && !p.pressed) { p.did.beep = 1; lulu(p, W.out.beep, 2.4); sfx.alarm(); press(p, [], "camera"); } p.rt.leave(); }
/** Everything the street needs to know (job.js › outside asks once, as she steps out). */
export function finish() {
    const p = PL.p; if (!p) return null; const rt = p.rt, L = rt.lulu.obj.position;
    const calm = p.t - p.ran > R.CALM_S, crowd = !p.exit && p.pressed && p.bags < 2 && calm && G.LINE.some(id => p.gone[id] && p.t - p.gone[id] < 14);
    const exit = p.escort && !p.pressed && p.bags <= p.escort.bags ? "escort" : p.exit || (crowd ? "crowd" : "front"), out = { tube: p.tube || 0, bags: p.bags, exit, calm, stars: R.starsOf({ pressed: p.pressed, since: p.since, cop: !!p.cop && !p.copDone, bags: p.bags, eye: p.eye, calm, exit, hot: p.o.heat >= 0.3, blamed: !!p.blamed }), touched: p.bags > 0 || !!p.tube || p.pressed || p.open, look: p.look, guest: p.guest, named: p.named, filmed: !!p.did.filmed, night: !!p.o.night, shmulik: !!p.o.shmulik, gave: !!p.gave, town: p.o.town, x: L.x, z: L.z };
    if (p.open) { delete K.know[p.o.town]; }                      // (they change the numbers after)
    if (p.guest) K.guest = p.guest; K.seen++; K.mid = null; saveSoon(); clear(p); return out;
}
/** The job's off and she's still in the bank (gave it back): the room is an ordinary bank again. */
export function callOff(p) { K.mid = null; if (p.open) delete K.know[p.o.town]; if (p.guest) K.guest = p.guest; saveSoon(); setBags(p, 0); clear(p); }
/** The title in the middle of it: she only dreamed it (job.js › runStart says so), but the dream is over: it stayed, and no job in any bank ever started again. */
export function dreamed() { if (PL.p) clear(PL.p); }
function clear(p) {
    const rt = p.rt; PL.p = null; p.film.drop(); rt.def.walkSpeed = p.walk0; if (rt.data.alarm) rt.data.alarm.intensity = 0; if (p.el) p.el.remove();
    for (const h of p.hots) if (h.id === "door" && p.doorHot) h.label = p.doorHot; if (!rt.disposed) { strip(p); tieBalloon(rt); for (const b of p.hands) b.removeFromParent(); rt.hots = p.hots; }
}
/** 🔓 With friends (crew.js): her part is the vault, by hand; the eye is the crew's (crewroom.js), no policeman, the crew's own clock runs. → open? */
const CREW = { rt: null };
export async function crackByHand(rt, town) {
    const k = knowOf(town), c = CREW.rt === rt ? CREW : Object.assign(CREW, { rt, d: { combo: k.combo, found: 0, at: 0 }, pull: { pull: 0 } }), film = new Film(rt), say = l => rt.bubble(l, rt.lulu.obj, 1.8, { hold: true }); rt.kick = false;
    showVault(rt, { left: 3, found: c.d.found, marks: k.combo.filter((n, i) => k.got[i]) }); say(W.vault.turn); const room = await import("./crewroom.js");
    room.acting(1); if (c.d.found < 3 && !await dial(rt, c.d, film, { clunk: n => say(W.vault.clunk[n - 1]) })) { room.acting(0); return false; } room.acting(2); if (rt.disposed) return false;
    const ok = await pull(rt, c.pull, film, { free: () => false, quiet: () => { const q = room.crewQuiet(); return q != null ? q : rt.t % R.VAULT.snore[0] < R.VAULT.snore[1]; }, noisy: () => { if (Math.random() < 0.02) rt.bubble(pick(W.guard.stir), rt.byId.guard.p.obj, 1.2); } }); film.cut(); room.acting(0); if (ok) delete K.know[town]; return ok && !rt.disposed;
}
export const playDebug = { PL, K, R, SHOT, start, press, settle, setBags, guise, watchers, get p() { return PL.p; }, see: () => { const p = PL.p; return p && { t: +p.t.toFixed(1), eye: +p.eye.toFixed(2), pressed: p.pressed, since: +p.since.toFixed(1), bags: p.bags, left: p.left, found: p.dial.found, pull: +(p.door.pull || 0).toFixed(2), open: p.open, look: p.look, act: p.act || "", guard: Object.assign({}, p.guard), guest: p.guest, came: !!p.came, cop: p.cop ? p.cop.ph : "", camera: p.camera, words: p.words }; } };
