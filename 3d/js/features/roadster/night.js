// features/roadster/night.js — 🌙 THE NIGHT SHIFT: the thing under the tarp, off Tushla's own floor. At night the doors are shut and the door asks what she is: a customer (it opens),
// or an update (three questions). Inside: the four cars out front have their eyes open and look round the room; the man who sweeps is asleep on a chair; the tank can be filled or
// not; and it hums, and wants to be hummed back to. Then it drives out, the door calls it in, and it's hers: until she's booked with it. It gives no coins.
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { saveSoon, shared } from "../../core/save.js";
import { hourNow } from "../../core/daytime.js";
import { choose, say as dlg } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { SKINS } from "../../car.js";
import { local } from "../world/places.js";
import { inLot, inside } from "../dealers/lot.js";
import { EVSHOW } from "../dealers/models.js";
import { carsLive, forecourt } from "../dealers/deliver.js";
import { holyNow } from "../storefronts/hours.js";
import { equipSkin } from "../garage/buy.js";
import { syncInv } from "../garage/data.js";
import { tone } from "../interiors/fx.js";
import { ID, SWITCH } from "./data.js";
import { NIGHT, NL, within } from "./places-data.js";
import { F } from "./fly.js";
import { B, TARP, mine } from "./get.js";
import { today } from "./papers.js";
import { tonight } from "./evening.js";

let S = null; export const N = { sp: null, open: false, on: false, strikes: 0, seen: 0, filled: false, fill: 0, phase: "", beams: null, eyes: [], chip: null, cool: 0, busy: false, gate: null, chair: null, force: { hour: null, rnd: null } };
const hour = () => (N.force.hour != null ? N.force.hour : hourNow()), ev = () => { try { return ctx.dealers.debug.ev.E; } catch (e) { return null; } };
export const late = () => SWITCH.on && !!S && !holyNow() && within(hour(), NIGHT.from, NIGHT.to) && !tonight() && ["cruise", "party"].includes((ctx.G && ctx.G.mode) || "");
/** The doors are shut (dealers/ev.js asks): at night, until the door has decided what she is. Never on somebody who is inside. */
export const locked = () => !!N.gate && !N.gate.off;
const wary = () => !!(S.nightFail && today() - S.nightFail < NIGHT.wary), most = () => (wary() ? 1 : NIGHT.strikes);
const VALVE = { x: -2.7, z: -12.0 }, CHAIR = { x: TARP.x + 3.1, z: TARP.z + 0.5 }, C = EVSHOW.chassis, G = EVSHOW.bags;
/** What hides her: the car with no body, the arm, the tablet, the bags, the tarp itself. */
export const COVER = [[C.x - 1.6, C.z, 1.15], [C.x, C.z, 1.15], [C.x + 1.6, C.z, 1.15], [EVSHOW.robot.x, EVSHOW.robot.z, 0.85], [G.x - 1.1, G.z, 0.7], [G.x + 0.6, G.z - 0.8, 0.7], [G.x + 1.1, G.z + 0.9, 0.7], [TARP.x - 1.6, TARP.z, 1], [TARP.x, TARP.z, 1], [TARP.x + 1.4, TARP.z, 0.9]];
/** Eye i at time t: { x, z, a (0 = straight at the back wall), on }. Two or three of the four are awake at a time. */
export function eye(i, t) { const p = EVSHOW.pads[i], B0 = NIGHT.beam, on_ = Math.sin(t * 0.42 + i * 1.9) > -0.25; return { x: p.x, z: p.z - 2.3, a: Math.sin(t * (0.5 + i * 0.07) + i * 2.1) * B0.sweep - p.x * 0.03, on: on_ }; }
/** Does a light fall on (x, z)? Pure: tests. */
export function lit(x, z, t) {
    for (let i = 0; i < 4; i++) { const e = eye(i, t); if (!e.on) continue; const dx = x - e.x, dz = e.z - z, D = Math.hypot(dx, dz); if (dz <= 0 || D > NIGHT.beam.len || Math.abs(Math.atan2(dx, dz) - e.a) > NIGHT.beam.half + 0.25 / D) continue;
        if (COVER.some(([cx, cz, r]) => { const k = ((cx - e.x) * dx + (e.z - cz) * dz) / (D * D); return k > 0.05 && k < 1 && Math.hypot(e.x + dx * k - cx, e.z - dz * k - cz) < r && Math.hypot(x - cx, z - cz) > r * 0.6; })) continue; return true; } return false;
}

// ── the door ──
hook("hud", dt => {
    const E = ev(), sp = E && E.at; if (!sp) { if (N.sp) leave(); return; } if (N.sp !== sp) { leave(); N.sp = sp; }
    if (!N.gate && sp.chunk) N.gate = sp.chunk.colliders.find(c => c.luftGate) || null; const q = inLot(sp), in_ = inside(EVSHOW, q); if (N.gate) { const shut = late() && !N.open && !in_ && !B.busy; for (const c of sp.chunk.colliders) if (c.luftGate) c.off = !shut; } if (N.open && !N.on && (!q || Math.hypot(q.x, q.z) > 45)) N.open = false; if (N.on && !ctx.paused) shift(dt, q, in_);
});
function leave() { stop(); Object.assign(N, { sp: null, open: false, gate: null }); }
const shuffle = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
export async function door() {
    if (N.busy || !locked()) return; N.busy = true; const o = { emoji: NL.emoji }, who = NL.whoDoor;
    try {
        const i = await choose(who, NL.hi, [NL.buy, mine() ? null : NL.update, NL.bye].filter(Boolean), o), k = i < 0 ? "no" : mine() ? ["buy", "no"][i] : ["buy", "up", "no"][i]; if (k === "no") return; if (k === "buy") { N.open = true; chime(true); await dlg(who, NL.buyOk, o); return; }
        if (wary()) await dlg(who, NL.wary, o); let wrong = 0; for (const q of shuffle(NL.quiz).slice(0, 3)) { const A = shuffle([q.ok, ...q.bad]), j = await choose(who, q.q, A, o); if (j < 0) return; if (A[j] === q.ok) { tone(784, 0.12, "sine", 0.06); continue; } wrong++; tone(140, 0.3, "square", 0.05); if (wrong > (wary() ? 0 : 1)) { await dlg(who, NL.kick, o); fail("door"); return; } await dlg(who, NL.wrong, o); }
        await dlg(who, NL.in_, o); N.open = true; chime(true); begin();
    } finally { N.busy = false; }
}
const chime = ok => (ok ? [784, 988, 1319] : [330, 262]).forEach((f, i) => tone(f, 0.2, "sine", 0.06, 0, i * 0.12));

// ── inside ──
function begin() {
    Object.assign(N, { on: true, strikes: 0, seen: 0, filled: false, fill: 0, phase: "tarp", cool: 0, t: Math.random() * 40, eyes: [], said: false }); const g = new THREE.CircleGeometry(NIGHT.beam.len, 6, -NIGHT.beam.half, NIGHT.beam.half * 2).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), n = g.attributes.position.count, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = Math.hypot(g.attributes.position.getX(i), g.attributes.position.getZ(i)) / NIGHT.beam.len; k.fill(0.15 + 0.85 * (1 - d), i * 3, i * 3 + 3); } g.setAttribute("color", new THREE.BufferAttribute(k, 3));
    const I = N.beams = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }), 4); I.frustumCulled = false; I.renderOrder = 2; I.name = "Luft_eyes"; for (let i = 0; i < 4; i++) I.setColorAt(i, new THREE.Color("#BFE6FF")); ctx.scene.add(I);
    B.sleep = true; const m = N.chair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.5), new THREE.MeshStandardMaterial({ color: "#8A5A3B", roughness: 0.9 })), w = local(N.sp, CHAIR.x, CHAIR.z, {}); m.position.set(w.x, 0.35, w.z); m.rotation.y = N.sp.rot; ctx.scene.add(m); emit("roadster:night", { phase: "in" });
}
function stop() { if (N.beams) { N.beams.removeFromParent(); N.beams.geometry.dispose(); N.beams.material.dispose(); N.beams.dispose(); N.beams = null; } if (N.chair) { N.chair.removeFromParent(); N.chair.geometry.dispose(); N.chair.material.dispose(); N.chair = null; } if (N.chip) { N.chip.remove(); N.chip = null; } N.on = false; N.phase = ""; B.sleep = false; }
function chip() { if (!N.chip) { N.chip = document.createElement("div"); N.chip.className = "day-chip"; H.hudSlot("left").appendChild(N.chip); H.objective(N.chip, { prio: H.OBJ.mission, id: "luftnight", icon: "🌙" }); } const h = N.phase === "fill" ? `<span class="ok">${NL.airOn}</span><small>${Math.round(N.fill / NIGHT.fill * 100)} %</small>` : `<span class="${N.strikes ? "bad" : "ok"}">${NL.chip.tarp}</span><small>${NL.chip.sub(N.strikes, most())}</small>`; if (N.chip.dataset.t !== h) { N.chip.dataset.t = h; N.chip.innerHTML = h; } }
const _m = new THREE.Matrix4(), _e = new THREE.Euler();
const over = (t, obj = null) => { try { ctx.foot.say(obj || ctx.foot.obj, t, 2.4, { own: true }); } catch (e) { /* gone */ } };
function strike(t, obj) { N.strikes++; N.seen = 0; N.cool = 1.6; rumble(0.5, 0.4, 200, true); [520, 390].forEach((f, i) => tone(f, 0.16, "square", 0.05, 0, i * 0.13)); over(t, obj); emit("roadster:night", { phase: "seen", n: N.strikes }); if (N.strikes >= most()) fail("seen"); }
function shift(dt, q, in_) {
    if (ctx.state !== "footRun" || !q) { if (ctx.state !== "paused") stop(); return; } N.t += dt; N.cool -= dt; const sp = N.sp; for (let i = 0; i < 4; i++) { const e = eye(i, N.t), w = local(sp, e.x, e.z, {}); _m.makeRotationFromEuler(_e.set(0, sp.rot - e.a, 0)).setPosition(w.x, e.on ? 0.135 : -3, w.z); N.beams.setMatrixAt(i, _m); } N.beams.instanceMatrix.needsUpdate = true; chip(); if (!in_) { if (N.said && Math.hypot(q.x, q.z) > 22) { over(NL.fled); N.open = false; stop(); } return; }
    if (!N.said) { N.said = true; over(NL.cars); if (B.man) setTimeout(() => { if (N.on && B.man) over(pick(NL.man.sleep), B.man.obj); }, 3200); }
    if (N.phase !== "hum" && N.cool <= 0) { if (lit(q.x, q.z, N.t)) { N.seen += dt; if (N.seen > NIGHT.seen) { strike(pick(NL.seen)); return; } } else N.seen = Math.max(0, N.seen - dt * 0.6); const v = ctx.foot.vel, run = v && Math.hypot(v.x, v.z) > 4.6; if (run && Math.hypot(q.x - CHAIR.x, q.z - CHAIR.z) < 3.2) { strike(NL.man.half, B.man && B.man.obj); return; } }
    if (N.phase === "fill") { const v = ctx.foot.vel; if (Math.hypot(q.x - VALVE.x, q.z - VALVE.z) > 1.9 || (v && Math.hypot(v.x, v.z) > 2.2 && N.fill > 0.3)) N.phase = "tarp"; else { N.fill += dt; if (Math.floor(N.fill * 7) !== N.tk) { N.tk = Math.floor(N.fill * 7); tone(900 + N.fill * 300, 0.06, "sawtooth", 0.018); } if (N.fill >= NIGHT.fill) { N.filled = true; N.phase = "tarp"; over(NL.airDone); tone(1046, 0.3, "sine", 0.07); emit("roadster:night", { phase: "full" }); } } }
}
/** It went wrong: everything has an opinion, and somebody comes. */
export function fail(why) {
    const sp = N.sp; if (HM.on) shut(false); stop(); S.nightFail = today(); S.nightFails = (S.nightFails || 0) + 1; saveSoon(); N.open = true; chime(false); [0, 0.3, 0.6].forEach(d => tone(880, 0.22, "square", 0.07, 660, d)); rumble(0.7, 0.7, 500, true); H.toast(`🚪 “${pick(NL.alarm)}”`, "red", { key: "roadster", prio: 1 }); if (B.man) over(pick(NL.pinchas), B.man.obj); emit("roadster:night", { phase: "alarm", why });
    const p = local(sp, 9, 15, {}); setTimeout(() => { if (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.startChase) ctx.foot.startChase({ x: p.x, z: p.z }, { charges: [NL.charge.key] }); }, ctx.skipping ? 0 : 2500);
}

// ── it hums ──
export const HM = { on: false, round: 0, tune: [], at: 0, play: -1, t: 0, el: null, done: null, bad: 0 }; const HZ = [262, 392, 587];
const face = () => `<div class="lw"><div style="display:flex;gap:18px;justify-content:center;align-items:flex-end;height:110px">${[44, 68, 92].map((h, i) => `<i data-n="${i}" style="display:block;width:46px;height:${h}px;border-radius:14px;background:${HM.play === i ? "#FFC62B" : "#2C4252"};border:3px solid #2B1B2E"></i>`).join("")}</div><div class="lw-say">${HM.line || "&nbsp;"}</div></div>`;
const paint = () => { const e = HM.el && HM.el.querySelector(".lw"); if (e) e.outerHTML = face(); };
export async function under() { if (N.phase === "hum" || N.busy || !N.on) return; N.phase = "hum"; if (await dlg("*mmmMMmm*", NL.hum, { emoji: "🛸" }) === -1 || !N.on) { if (N.on) N.phase = "tarp"; return; } const ok = await hum(); if (!N.on) return; if (ok) go(); else N.phase = "tarp"; }
function hum() {
    return new Promise(res => { Object.assign(HM, { on: true, round: 0, bad: 0, done: res, line: "" }); deal(); HM.el = H.showScreen(face(), NL.notes.map((n, i) => ({ label: n, action: () => press(i) })), { onBack: () => shut(false), cls: "icons" }); const g = { update(dt) { step(dt); return HM.on; }, abort() { shut(false); } }; if (!ctx.foot.script(g)) HM.auto = setInterval(() => step(1 / 30), 33); });
}
function deal() { const n = NIGHT.hum[HM.round]; HM.tune = Array.from({ length: n }, () => Math.floor((N.force.rnd || Math.random)() * 3)); HM.at = 0; HM.i = -1; HM.t = 0.7; HM.mode = "sing"; HM.line = NL.humAsk(HM.round + 1); }
function step(dt) {
    if (!HM.on) return; HM.t -= dt; if (HM.t > 0) return; if (HM.mode === "sing") { if (HM.play >= 0) { HM.play = -1; HM.t = 0.14; if (HM.i >= HM.tune.length - 1) HM.mode = "hers"; } else if (HM.i < HM.tune.length - 1) { HM.i++; HM.play = HM.tune[HM.i]; tone(HZ[HM.play], 0.4, "triangle", 0.12); HM.t = 0.42 - HM.round * 0.04; } paint(); } else if (HM.mode === "next") { if (++HM.round >= NIGHT.hum.length) return shut(true); deal(); paint(); } else if (HM.mode === "again") { deal(); paint(); } else if (HM.play >= 0) { HM.play = -1; paint(); }
}
function press(i) {
    if (!HM.on || HM.mode !== "hers") return; HM.play = i; HM.t = 0.22; tone(HZ[i], 0.3, "sine", 0.12); if (i !== HM.tune[HM.at]) { HM.play = -1; HM.mode = "again"; HM.t = 1.3; HM.line = NL.humNo; paint(); tone(1500, 0.5, "sawtooth", 0.08, 700); strike(pick(NL.seen)); return; }
    if (++HM.at >= HM.tune.length) { HM.mode = "next"; HM.t = 0.9; HM.line = NL.humOk[HM.round]; rumble(0.2, 0.3, 200); } paint();
}
function shut(ok) { if (!HM.on) return; HM.on = false; HM.play = -1; if (HM.auto) clearInterval(HM.auto); HM.auto = null; HM.el = null; H.hideScreen(); const d = HM.done; HM.done = null; if (d) d(ok); }

// ── out ──
/** She's in it, on the forecourt, nose up the road; the car she came in stays where it stands. */
export function go() {
    const sp = N.sp, filled = N.filled; stop(); N.open = true; shared.update(s => { s.ownedSkins = Array.isArray(s.ownedSkins) ? s.ownedSkins : ["pink"]; if (!s.ownedSkins.includes(ID)) s.ownedSkins.push(ID); }); syncInv(); Object.assign(S, { how: "night", hot: today() || 1, nuts: null, tank: "" }); saveSoon(); emit("roadster:bought", { how: "night" });
    const w = forecourt(sp, 2), F0 = ctx.foot.debug.F; const swap = () => { F0.pos.x = w.x + Math.cos(w.h) * 1.4; F0.pos.z = w.z - Math.sin(w.h) * 1.4; if (carsLive()) ctx.cars.delivered(ID, Object.assign({ name: "Tushla Motors" }, w)); let n = 0; const t = setInterval(() => { if (++n > 80 || ctx.state !== "footRun") { clearInterval(t); if (ctx.state === "footRun") hard(); return; } if (carsLive() ? ctx.cars.getIn(ID) : (hard(), true)) clearInterval(t); }, 60), hard = () => { equipSkin(ID); ctx.foot.drive({ own: true, x: w.x, z: w.z, h: w.h, how: "own" }); }; };
    if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap(); N.away = { t: 0, filled };
}
hook("hud", dt => {
    const a = N.away; if (!a || ctx.state !== "playing" || ctx.car.skinKey !== ID) return; if (!a.t) F.T.air = a.filled ? 1 : NIGHT.empty; a.t += dt; if (a.x == null) { a.x = ctx.car.pos.x; a.z = ctx.car.pos.z; } if (a.t < 20 && !(Math.hypot(ctx.car.pos.x - a.x, ctx.car.pos.z - a.z) > 26 && ctx.car.speed > 5)) return; N.away = null;      // (once she is on her way: standing on the lot isn't a place to hide)
    if (ctx.law && ctx.law.startChase) ctx.law.startChase(NL.charge.key, { msg: NL.msg, heat: NIGHT.chaseHeat }); emit("roadster:night", { phase: "away", filled: a.filled });
});

// ── hot, and taken back ──
export const away = () => !!N.away;
export const hot = () => !!(S && S.hot && mine());
export function cool() { S.hot = 0; saveSoon(); }
let ct = 0; hook("tick", dt => { if (!S || (ct -= dt) > 0) return; ct = 5; if (S.taken && ctx.state !== "jail" && !(ctx.law && ctx.law.chasing) && ["playing", "footRun"].includes(ctx.state)) back(); if (hot() && today() - S.hot >= NIGHT.hot) { cool(); H.toast(`🛸 ${NL.mine}`, "gold", { key: "roadster" }); } });
on("law:booked", () => { if (hot() && ctx.car.skinKey === ID) { S.taken = 1; saveSoon(); } });
/** Booked with it: it goes home on a truck. She's in whatever else she owns. */
export function back() {
    S.taken = 0; S.hot = 0; S.how = ""; S.nuts = null; shared.update(s => { s.ownedSkins = (s.ownedSkins || ["pink"]).filter(k => k !== ID); if (!s.ownedSkins.length) s.ownedSkins = ["pink"]; if (s.selectedSkin === ID) s.selectedSkin = s.ownedSkins.find(k => SKINS[k]) || "pink"; }); syncInv(); saveSoon(); const k = shared.get().selectedSkin || "pink"; if (ctx.car.skinKey === ID) ctx.car.setSkin(k);
    try { if (ctx.civic && ctx.civic.impound && ctx.cars && ctx.cars.held && !ctx.cars.held(null)) ctx.civic.impound.show(false); } catch (e) { /* no lot here */ } try { ctx.phone.text(Object.assign({ need: true, dur: 6 }, NL.took)); } catch (e) { /* no phone */ } emit("roadster:night", { phase: "back" });
}
const reset = () => { if (HM.on) shut(false); leave(); N.away = null; }; on("run:start", reset); on("title", reset); on("town:enter", reset);
export function initNight(save) {
    S = save; try { ctx.law.addCharge(Object.assign({ name: NL.charge.key, weight: 3, nudge: "hurt" }, NL.charge)); } catch (e) { /* no law */ } if (!ctx.foot || !ctx.foot.addSpot) return; const at = (x, z, ok) => () => { if (!N.sp || ctx.state !== "footRun" || H.screenOpen() || N.busy || !ok()) return null; const p = local(N.sp, x, z, {}); return { x: p.x, z: p.z }; };
    ctx.foot.addSpot({ r: 2.2, short: "DOOR", pos: at(EVSHOW.door.x, EVSHOW.z0 + 1.3, locked), label: () => NL.spot, act: () => { door().catch(e => console.error("[roadster] door", e)); } });
    ctx.foot.addSpot({ r: 1.6, short: "AIR", pos: at(VALVE.x, VALVE.z + 0.6, () => N.on && !N.filled && N.phase === "tarp"), label: () => NL.air, act: () => { N.phase = "fill"; } });
    ctx.foot.addSpot({ r: 1.8, short: "UNDER", pos: at(TARP.x - 0.6, TARP.z - 1.7, () => N.on && N.phase === "tarp"), label: () => NL.start, act: () => { under().catch(e => console.error("[roadster] hum", e)); } });
}
export const nightDebug = { N, HM, S: () => S, door, begin, fail, go, back, press, lit, eye, late, VALVE, COVER, under, hum };
