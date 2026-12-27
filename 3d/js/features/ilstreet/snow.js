// features/ilstreet/snow.js — ❄️ ONE FLAKE. On a rare winter day it snows in Jerusalem (sky.js says when, off the shared clock: friends
// there see the same flake), and the city stops. The hush, everybody looking up · ONE flake, she can catch it · the shout · the tram
// halting where it stands, plastic bags over shoes, the CANCELLED board (tomorrow, too), two grown men and a very small snowman ·
// white stone, quiet · then it drips and it's Tuesday. Cheap on a weak phone: the falling snow is the atmosphere's own one draw, the
// white is a few sums in the town's materials (frost(), only on a snow day), the little snowmen one instanced draw, four people at most.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { input, rumble, addTouchButton } from "../../input.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { tone, noise } from "../interiors/fx.js";
import { toWorld, toLocal, PL } from "../town/plan.js";
import { drawLines } from "../town/kit.js";
import { RAIL, railNow, railAt } from "../town/rail.js";
import { SLOW } from "../foot/bounds.js";
import { LK } from "../jerusalem/look.js";
import { crowdNotice, crowdMark } from "../homes/crowd.js";
import { SWITCH } from "./data.js";
import { FLAKE, skyAt, flakeAt, snowDay, ilDay } from "./sky.js";
import { FL } from "./flakelines.js";
import { SS } from "./shopsave.js";

export const SN = { force: null, phase: null, k: 0, U: { value: 0 }, mats: [], todo: [], man: null, boards: [], flake: null, ppl: [], bags: null, slipT: 9, talkT: 4, busy: false, heldAt: 0, helped: 0, textT: 0, said: {}, n: null, wasTram: false, rode: null, rolling: false };
if (!SS.flake) SS.flake = { seen: 0, caught: 0, head: 0, nose: 0, text: "", home: 0 };
const pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => { const w = ctx.mp && ctx.mp.worldSky; return w && w.on() && ctx.worldClock ? ctx.worldClock.now() : Date.now(); };
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem"), dina = () => !!(ctx.G && ctx.G.mode === "dina"), holy = () => { try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } };
const city = () => { const a = ctx.town && ctx.town.active ? ctx.town.id : ctx.abroad && ctx.abroad.at; return a === "jerusalem" ? "jerusalem" : "telaviv"; };
/** ctx.region.weather(): Israel's sky where she is, right now — the ONE place that knows (atmos asks it every frame). */
let memo = { t: -1, c: "", v: null };
function weather() { if (!SWITCH.weather || dina()) return null; const t = now(), c = city(), s = Math.floor(t / 250); if (memo.t !== s || memo.c !== c) memo = { t: s, c, v: skyAt(t, c, SN.force) }; return memo.v; }
const flake = () => (SWITCH.weather && !dina() ? flakeAt(now(), SN.force) : null);
if (ctx.region) { ctx.region.weather = weather; ctx.region.snow = () => { const f = flake(); return f ? { phase: f.phase, k: f.k } : null; }; }

// ── 🤍 frost(): snow lies on whatever faces up — the town's own materials, a few at a time, only on a snow day ──
function frost(m) {
    if (!m || m.userData.ilFrost || !m.isMeshStandardMaterial) return; m.userData.ilFrost = 1; const old = m.onBeforeCompile, key = m.customProgramCacheKey, k0 = (() => { try { return key.call(m); } catch (e) { return ""; } })();
    m.onBeforeCompile = function (sh, r) { if (old) old.call(m, sh, r); sh.uniforms.uIlSnow = SN.U; sh.fragmentShader = "uniform float uIlSnow;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        if (uIlSnow > 0.001) { vec3 ilN = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float ilQ = smoothstep(0.62, 0.92, ilN.y) * clamp(uIlSnow * 1.25, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.985, 1.06), ilQ * 0.94); }`); };
    m.customProgramCacheKey = () => k0 + "|ilsnow"; m.needsUpdate = true;
}
function gather() {
    const T = ctx.town.debug.S.T, roots = [T && T.root, ctx.jerusalem && ctx.jerusalem.debug.J.group, ctx.scene.getObjectByName("IlShops")].filter(Boolean), seen = new Set();
    for (const r of roots) r.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && !m.transparent && !m.userData.ilFrost && !seen.has(m)) { seen.add(m); } }); SN.todo = [...seen];
}

// ── the little things: snowmen on the planters (one draw), the CANCELLED boards ──
function manGeo(r = 1) {
    const c = new THREE.Color(), parts = [], add = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv"); const n = g.attributes.position.count, a = new Float32Array(n * 3); c.set(hex); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); parts.push(g); }, ball = (R, y, hex = "#F7FAFF") => { const g = new THREE.SphereGeometry(R, 9, 7); g.translate(0, y, 0); add(g, hex); };
    ball(0.1 * r, 0.08 * r); ball(0.072 * r, 0.21 * r); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(0.01 * r, 5, 4); g.translate(s * 0.022 * r, 0.225 * r, 0.066 * r); add(g, "#212121"); const q = new THREE.BoxGeometry(0.11 * r, 0.008 * r, 0.008 * r); q.rotateZ(s * 0.5); q.translate(s * 0.12 * r, 0.13 * r, 0); add(q, "#5D4037"); } const n = new THREE.ConeGeometry(0.012 * r, 0.05 * r, 5); n.rotateX(Math.PI / 2); n.translate(0, 0.21 * r, 0.09 * r); add(n, "#EF6C00"); const out = mergeGeometries(parts, false); for (const g of parts) g.dispose(); return out;
}
function dress() {
    if (SN.man) return; const at = [], Y = PL.byName && PL.byName["Yaffo St"]; if (!Y) return; LK.planters.forEach(([x, z], k) => at.push([x + (k % 2 ? 0.58 : -0.58), 0.71, z + (k % 2 ? -0.52 : 0.52), x > 0 ? -1.57 : 1.57])); for (const x of [24, 44, 64, 84, 100]) at.push([x + 0.8, 0.64, 0.8, 0.4]);
    const g = SN.group = new THREE.Group(); g.name = "IlSnow"; g.position.set(PL.ORIGIN.x, 0, PL.ORIGIN.z); g.rotation.y = PL.ROT; ctx.scene.add(g); SN.man = new THREE.InstancedMesh(manGeo(1), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), at.length); SN.man.frustumCulled = false; SN.man.userData.at = at; SN.man.userData.s = -1; g.add(SN.man);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 384; const x = cv.getContext("2d"); x.fillStyle = "#FFF59D"; x.fillRect(0, 0, 512, 384); x.strokeStyle = "#C62828"; x.lineWidth = 16; x.strokeRect(8, 8, 496, 368); drawLines(x, FL.board, 512, 384, ["#C62828", "#C62828", "#2b1b2e", "#C62828"], [88, 78, 30, 52]); const tex = SN.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const RL = PL.def && PL.def.rail, zs = RL ? RL.stations.map(q => q.z) : [];
    const bg = new THREE.PlaneGeometry(1.3, 0.98), parts = []; for (const z of zs) for (const s of [-1, 1]) { const q = bg.clone(); q.rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2); q.translate(s * 0.86, 1.75, z + 3.2); parts.push(q); } bg.dispose(); if (parts.length) { SN.board = new THREE.Mesh(mergeGeometries(parts, false), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); SN.board.visible = false; g.add(SN.board); } for (const q of parts) q.dispose(); g.updateMatrixWorld(true);
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function men(size) { const M = SN.man; if (!M || Math.abs(size - M.userData.s) < 0.02) return; M.userData.s = size; M.visible = size > 0.02; M.userData.at.forEach((a, i) => { const s = Math.max(0.001, size * (0.8 + (i % 3) * 0.25)); _e.set(0, a[3] + (i % 5) * 0.2, (1 - size) * 0.12 * (i % 2 ? 1 : -1)); M.setMatrixAt(i, _m.compose(_v.set(a[0], a[1], a[2]), _q.setFromEuler(_e), _s.set(s, s * (0.55 + 0.45 * size), s))); }); M.instanceMatrix.needsUpdate = true; }

// ── ❄️ the flake ──
function dropFlake() {
    const p = ctx.foot && ctx.foot.pos; if (!p || SN.flake) return; const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d"); g.translate(64, 64); g.strokeStyle = "#FFFFFF"; g.lineCap = "round"; for (let k = 0; k < 6; k++) { g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -54); g.stroke(); g.lineWidth = 5; for (const [y, l] of [[-24, 15], [-39, 11]]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s * l, y - l * 0.75); g.stroke(); } g.rotate(Math.PI / 3); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.scale.setScalar(0.34); m.renderOrder = 9; const y = ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : 0; m.position.set(p.x + Math.sin(y) * 2.6, 6.2, p.z + Math.cos(y) * 2.6); ctx.scene.add(m); SN.flake = { m, t: 0, x: m.position.x, z: m.position.z, st: "fall" }; emit("ilstreet:flake", { phase: "falls" });
}
function endFlake(got) {
    const F = SN.flake; if (!F || F.st !== "fall") return; F.st = got ? "got" : "down"; F.t2 = 0; const L = ctx.foot && ctx.foot.obj; if (got) { SS.flake.caught++; saveSoon(); tone(1568, 0.3, "sine", 0.07); tone(2093, 0.5, "sine", 0.06, 0, 0.12); rumble(0.1, 0.3, 120); if (ctx.foot.person && ctx.foot.person.act) ctx.foot.person.act("show"); } if (L) ctx.foot.say(L, got ? FL.first.got[Math.min(1, SS.flake.caught - 1)] : FL.first.missed, 3.6); emit("ilstreet:flake", { phase: got ? "caught" : "landed" }); setTimeout(shout, got ? 1500 : 700);
}
/** The whole street, all at once. */
function shout() {
    if (!inJlm() || SN.said.shout) return; SN.said.shout = 1; const p = ctx.foot && ctx.foot.pos; if (!p) return; const used = new Set(); for (let i = 0; i < 6; i++) setTimeout(() => { if (!inJlm()) return; const h = crowdMark(p.x, p.z, 22, q => !used.has(q) && !q.quiet); if (h) { h.say(FL.shout[(i + SN.n) % FL.shout.length], 2.6, "nice", true); h.stop(3); used.add(h.id); } for (const k of [0, 1, 2]) tone(420 + Math.random() * 380, 0.22, "triangle", 0.035, 700 + Math.random() * 300, k * 0.07); }, i * 330); try { noise(1.4, 0.05, 1200); } catch (e) { /* no sound */ } crowdNotice(p.x, p.z, 34, "shout" + SN.n, () => (Math.random() < 0.5 ? "photo" : "point"), 6); emit("ilstreet:flake", { phase: "shout" });
}

// ── who's out in it: two men and their snowman, the bag lady, the reporter, the man from Buffalo (by where she is on Yaffo; two at most) ──
const CAST = [
    { id: "men", at: [[8.3, -34], [-8.3, 26], [8.3, -118], [8.3, 122]], who: [["npcMan", { Top: "#37474F", Bottom: "#212121", Hair: "#9E9E9E" }, -0.55, 0], ["town_local", { Top: "#5D4037", Bottom: "#263238", Hair: "#BDBDBD" }, 0.6, 0.15]], T: FL.men },
    { id: "bags", at: [[-9.2, -22], [9.2, 34], [-9.2, -128], [-9.2, 112]], who: [["town_mw_bubby", { Top: "#6A1B9A", Bottom: "#37474F", Hair: "#CFD8DC" }, 0, 0]], T: FL.bags },
    { id: "news", at: [[-9.0, 6], [9.0, 70], [9.0, -150], [-9.0, 180]], who: [["npcWoman", { Top: "#C62828", Bottom: "#212121", Hair: "#5D4037" }, 0, 0]], T: FL.news },
    { id: "norway", at: [[9.4, -62], [-9.4, 84], [-9.4, -86], [9.4, 160]], who: [["npcMan", { Top: "#1F5E8C", Bottom: "#5D4037", Hair: "#FFE0B2" }, 0, 0]], T: FL.norway },
];
function bagFeet(obj, own) { const g = SN.bagG || (SN.bagG = new THREE.CylinderGeometry(0.1, 0.12, 0.24, 8)), m = SN.bagM || (SN.bagM = new THREE.MeshStandardMaterial({ color: "#F5FBFF", roughness: 0.35, transparent: true, opacity: 0.86 })), out = []; for (const s of [-1, 1]) { const b = new THREE.Mesh(g, m); b.position.set(s * 0.1, 0.12, 0.03); obj.add(b); out.push(b); } void own; return out; }
function dropScene(S) { for (const q of S.p) q.obj.removeFromParent(); if (S.extra) { S.extra.removeFromParent(); S.extra.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } SN.ppl.splice(SN.ppl.indexOf(S), 1); }
function scenes(dt, p, on1) {
    for (const S of SN.ppl.slice()) { S.t += dt; const d = Math.hypot(p.x - S.w.x, p.z - S.w.z); if (!on1 || d > 40) { dropScene(S); continue; } if ((S.say -= dt) <= 0 && d < 14 && !ctx.dialogOpen && !SN.busy) { S.say = 6 + Math.random() * 5; const q = pick(S.p); if (S.C.id !== "norway") ctx.foot.say(q.obj, pick(S.C.T.idle), 3); if (q.act) q.act(S.C.id === "norway" ? "sweep" : S.C.id === "men" ? pick(["place", "point", "wipe"]) : pick(["wave", "point", "show"])); } if (S.C.id === "norway" && (S.sw = (S.sw || 0) - dt) < 0) { S.sw = 1.3; S.p[0].act && S.p[0].act("sweep"); } for (const q of S.p) q.update(dt, { talk: S.talk > 0 }); if (S.talk > 0) S.talk -= dt; }
    if (!on1 || SN.ppl.length >= (ctx.gfx && ctx.gfx.tier === "low" ? 1 : 2)) return; const l = toLocal(p.x, p.z, {});
    for (const C of CAST) { if (SN.ppl.some(S => S.C === C)) continue; const a = C.at.find(q => Math.hypot(q[0] - l.x, q[1] - l.z) < 30); if (!a) continue; if (!C.who.every(w => models[w[0]])) { ensureModels(C.who.map(w => w[0])).catch(() => { }); continue; } const w = toWorld(a[0], a[1], {}), S = { C, w, a, p: [], t: 0, say: 1.5 + Math.random() * 2, talk: 0 };
        for (const [k, colors, du, dn] of C.who) { const q = spawnPerson(k, { colors }), v = toWorld(a[0] - Math.sign(a[0]) * dn, a[1] + du, {}); q.obj.position.set(v.x, 0, v.z); const f = toWorld(C.id === "men" ? Math.sign(a[0]) * 7.2 : 0, a[1], {}); q.obj.rotation.y = Math.atan2(f.x - v.x, f.z - v.z); q.obj.name = "IlSnow_" + C.id; bagFeet(q.obj); ctx.scene.add(q.obj); S.p.push(q); }
        if (C.id === "men") { const g = S.extra = new THREE.Group(), b = toWorld(Math.sign(a[0]) * 7.25, a[1], {}); const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.62, 0.7), new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.6 })); box.position.y = 0.31; g.add(box); const m = S.man = new THREE.Mesh(manGeo(1.7), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.position.y = 0.62; m.scale.setScalar(SN.helped ? 1.25 : 0.7); m.rotation.y = Math.atan2(w.x - b.x, w.z - b.z); g.add(m); g.position.set(b.x, 0, b.z); ctx.scene.add(g); } SN.ppl.push(S); break; }
}
addTouchButton({ id: "snowOff", emoji: "↩️", label: "LEAVE IT", action: "back", visible: () => !!SN.rolling && ctx.state === "footRun" && !ctx.dialogOpen });
/** ☃️ The head: hold to roll it — too little and it's a potato, too much and it's half the city's snow. */
function roll(S) {
    return new Promise(done => {
        const F = ctx.foot.debug.F, L = F.lulu, ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: "#F7FAFF", roughness: 0.9 })), el = document.createElement("div"); el.id = "ilHold"; el.innerHTML = `<span>${FL.men.hold}</span><div><i></i></div>`; el.querySelector("div").style.background = "linear-gradient(90deg, rgba(29,21,48,.75) 0 58%, #43c463 58% 82%, #ff4b4b 82%)"; document.body.appendChild(el); ctx.scene.add(ball); const bar = el.querySelector("i"); let k = 0, was = false, t = 0; bar.style.cssText = "width:4px;background:#fff;position:relative;border-radius:0";
        SN.rolling = true; const end = v => { SN.rolling = false; el.remove(); ball.removeFromParent(); ball.geometry.dispose(); ball.material.dispose(); L.hand = null; done(v); };
        if (!ctx.foot.script({ hand: true, handWord: "roll", noPickups: true, update(dt, P) { t += dt; const held = input.interactHeld || (SN.auto && k < 0.7); if (held) { was = true; k = Math.min(1, k + dt / 2.6); if (Math.random() < dt * 9) tone(240 + k * 200, 0.05, "sine", 0.03); } bar.style.left = k * 100 + "%"; const o = L.obj, a = o.rotation.y; ball.position.set(o.position.x + Math.sin(a) * 0.42, 1.02, o.position.z + Math.cos(a) * 0.42); ball.scale.setScalar(0.35 + k * 0.95); ball.rotation.x += held ? dt * 6 : 0; L.face(S.w.x + (S.extra.position.x - S.w.x), S.extra.position.z, dt, 6); L.hand = { x: ball.position.x, y: 1.05, z: ball.position.z, w: 1, lean: 0.08 }; L.update(dt, { walk: 0 }); if ((was && !held && k > 0.12) || k >= 1 || t > 20) { end(k); return false; } if (P && P.back) { P.back = false; end(-1); return false; } return true; }, abort() { end(-1); } })) end(-1);
    });
}
async function talk(S) {
    if (SN.busy) return; SN.busy = true; const T = S.C.T, id = S.C.id, o = { emoji: "❄️", color: "#4A7FA5", person: S.p[0] }, nm = T.name || T.names[0], tell = async a => { for (const l of [].concat(a)) { S.talk = 3; if (await say(nm, l, o) === -1) return; } };
    try {
        if (id === "bags") { if (SN.bags) await tell(T.again); else { await tell(T.say); const L = ctx.foot && ctx.foot.obj; if (L) { SN.bags = bagFeet(L); if (ctx.foot.person.act) ctx.foot.person.act("place"); ctx.foot.say(L, pick(FL.lulu.bags), 3.4); emit("ilstreet:flake", { phase: "bags" }); } } }
        else if (id === "men") {
            if (SN.helped) { await tell(T.done); return; } if (await choose(nm, T.ask, [T.yes, T.no], o) !== 0) return; let v = -1; for (let i = 0; i < 4; i++) { v = await roll(S); if (v < 0) return; if (v > 0.82) { await tell(T.big); continue; } if (v < 0.58) { await tell("A potato. AGAIN. It's not you, it's the snow. It's a little bit you."); continue; } break; } if (v > 0.82 || v < 0.58) return;
            await tell(T.ok); if (S.man) S.man.scale.setScalar(1.25); const n = await choose(nm, T.nose, T.noses, o), k = Math.max(0, n); if (S.man) { const c = new THREE.Mesh(k === 1 ? new THREE.SphereGeometry(0.034, 8, 6) : new THREE.ConeGeometry(0.022, 0.12, 6), new THREE.MeshStandardMaterial({ color: ["#EF6C00", "#A8651F", "#7E9B3A"][k], roughness: 0.8 })); if (k !== 1) c.rotation.x = Math.PI / 2; c.position.set(0, 0.357, k === 1 ? 0.135 : 0.17); S.man.add(c); } await tell(T.after[k]); await tell(T.bye); SN.helped = 1; SS.flake.head++; SS.flake.nose = k; SS.flake.home = SS.flake.home ? SS.flake.home : 1; saveSoon(); emit("ilstreet:flake", { phase: "snowman", nose: k }); emit("stat", { id: "ilSnowmen", n: 1 });
        } else await tell(T.say);
    } finally { SN.busy = false; }
}

// ── the story, second by second ──
function enterPhase(ph) {
    const was = SN.phase; SN.phase = ph; const F = ctx.foot && ctx.foot.active && ctx.foot.pos, L = ctx.foot && ctx.foot.obj; emit("ilstreet:flake", { phase: ph || "over" });
    if (!ph) { if (was) { SN.U.value = 0; men(0); RAIL.hold = null; } SN.said = {}; SN.helped = 0; takeBags(); return; }
    if (ph === "still") { gather(); dress(); if (F) crowdNotice(F.x, F.z, 40, "hush" + SN.n, () => "point", 7); }
    if (!SN.man) { gather(); dress(); }
    if (ph === "flake" && F && ctx.state === "footRun") { dropFlake(); crowdNotice(F.x, F.z, 34, "flake" + SN.n, () => "point", 9); if (L) ctx.foot.say(L, FL.first.lulu[0], 3); }
    if (ph === "snow") { if (!SS.flake.seen || !SN.said.seen) { SN.said.seen = 1; SS.flake.seen++; saveSoon(); emit("stat", { id: "ilFlakes", n: 1 }); } }
    if (ph === "white" && L && was) setTimeout(() => { if (ctx.foot && ctx.foot.obj && inJlm()) ctx.foot.say(ctx.foot.obj, FL.lulu.white, 4); }, 2500);
}
function takeBags() { if (SN.bags) { for (const b of SN.bags) b.removeFromParent(); SN.bags = null; } }
/** The moment they all stop: the story's, not this screen's (a friend who walks into town later finds them at the same spots) — the first one,
 *  a little into the snow, with no tram at a station. */
const HALT = 0.06;
function haltAt(f, T) {
    let h = SN.force != null ? SN.force : f.n * FLAKE.slot + FLAKE.start; for (const [ph, len] of FLAKE.phases) { if (ph === "snow") { h += len * HALT; break; } h += len; }
    for (let i = 0; i < 160 && T.trains.some(tr => { const r = railAt(tr, h); return r.on && r.dwell; }); i++) h += 0.5; return h;
}
function tram(hold, f) {
    if (hold && RAIL.hold == null) {
        const T = ctx.town.debug.S.T; if (!T || !T.trains) return;
        if (ctx.useit && ctx.useit.debug && ctx.useit.debug.station && ctx.useit.debug.station.ST.riding) { SN.rode = SN.n; return; }
        if (ctx.foot && ctx.foot.phase === "script") return;         // (walking in, getting on: wait)
        // (she was on it: it stops where it has let her off, never jumps back under her eyes)
        if (SN.rode === SN.n) { if (T.trains.some(tr => tr.obj.visible && tr.state === "dwell")) return; RAIL.hold = railNow(); } else { const h = haltAt(f, T); if (railNow() < h) return; RAIL.hold = h; }
        SN.wasTram = true; const p = ctx.foot && ctx.foot.pos, tr = T.trains.find(q => q.obj.visible); if (p && tr) { const v = tr.obj.getWorldPosition(new THREE.Vector3()); if (Math.hypot(v.x - p.x, v.z - p.z) < 60) { ctx.foot.say(tr.obj, FL.tram[0], 5); } } emit("ilstreet:flake", { phase: "tram" });
    }
    if (!hold && RAIL.hold != null) { RAIL.hold = null; if (SN.wasTram && ctx.foot && ctx.foot.obj) { SN.wasTram = false; ctx.foot.say(ctx.foot.obj, FL.tramOn, 3.4); } }
}
function tick(dt) {
    const f = inJlm() ? flake() : null, ph = f ? f.phase : null; if (f) SN.n = f.n; if (ph !== SN.phase) enterPhase(ph); if (!inJlm()) return;
    if (SN.todo.length) for (let i = 0; i < 2 && SN.todo.length; i++) frost(SN.todo.pop());
    if (!ph) { if (SN.ppl.length) scenes(dt, ctx.camera.position, false); return; }
    const cover = (ctx.atmos && ctx.atmos.snowCover) || 0; SN.U.value += (cover - SN.U.value) * Math.min(1, dt * 3); men(ph === "snow" ? cl((f.k - 0.25) * 3, 0, 1) : ph === "white" ? 1 : ph === "melt" ? cl(1 - f.k * 1.15, 0, 1) : 0);
    tram(!holy() && ((ph === "snow" && f.k > HALT) || ph === "white"), f); if (SN.board) SN.board.visible = !holy() && (ph === "white" || (ph === "snow" && f.k > 0.12)); const p = ctx.foot && ctx.foot.active ? ctx.foot.pos : null; if (!p) { if (SN.ppl.length) scenes(dt, ctx.camera.position, false); return; }
    const FK = SN.flake; if (FK) { FK.t += dt; const m = FK.m; if (FK.st === "fall") { m.position.y -= dt * (m.position.y > 2.6 ? 0.55 : 0.2); m.position.x = FK.x + Math.sin(FK.t * 1.1) * 0.5; m.position.z = FK.z + Math.cos(FK.t * 0.8) * 0.35; m.material.rotation = Math.sin(FK.t * 0.7) * 0.6; if (m.position.y < 0.12) endFlake(false); } else if ((FK.t2 += dt) > 1.2) { m.removeFromParent(); m.material.map.dispose(); m.material.dispose(); SN.flake = null; } else m.material.opacity = 1 - FK.t2 / 1.2; }
    if (ph === "snow" && !SN.said.shout && !SN.flake) shout();
    const l = toLocal(p.x, p.z, {}), old = l.z > 236; if ((SN.talkT -= dt) <= 0 && ctx.state === "footRun" && !old && !ctx.dialogOpen) { SN.talkT = ph === "snow" ? 5 + Math.random() * 4 : 9 + Math.random() * 6; const h = crowdMark(p.x, p.z, 15, q => !q.quiet), list = ph === "still" || ph === "flake" ? FL.still : ph === "snow" ? (Math.random() < 0.35 ? FL.shout : FL.walk) : ph === "white" ? FL.white : FL.melt; if (h) h.say(pick(list), 3, "nice", true); if (ph === "snow" || ph === "white") crowdNotice(p.x, p.z, 16, "sn" + Math.floor(f.t / 40), () => (Math.random() < 0.4 ? "photo" : ""), 3); }
    scenes(dt, p, !holy() && !old && ctx.state === "footRun" && ((ph === "snow" && f.k > 0.08) || ph === "white"));
    if (cover > 0.5 && !SN.bags && ctx.state === "footRun" && ctx.foot.phase === "walk") { const v = ctx.foot.debug.F.vel; if (v && Math.hypot(v.x, v.z) > 3.4 && (SN.slipT -= dt) <= 0) { SN.slipT = 9 + Math.random() * 9; if (ctx.foot.person && ctx.foot.person.act) ctx.foot.person.act("dizzy"); tone(700, 0.3, "sine", 0.06, 260); ctx.foot.say(ctx.foot.obj, pick(FL.lulu.slip), 2.2); } }
    if (SN.bags && ctx.foot.obj && SN.bags[0].parent !== ctx.foot.obj) { takeBags(); SN.bags = bagFeet(ctx.foot.obj); }
}
hook("hud", dt => { if (!SWITCH.weather) return; try { tick(dt || 1 / 60); } catch (e) { console.error("[ilstreet] snow", e); } });
SLOW.push(() => (SN.phase && inJlm() && !SN.bags && ((ctx.atmos && ctx.atmos.snowCover) || 0) > 0.4 ? 0.9 : 1));
export function clearSnow() { for (const S of SN.ppl.slice()) dropScene(S); if (SN.flake) { SN.flake.m.removeFromParent(); SN.flake.m.material.map.dispose(); SN.flake.m.material.dispose(); SN.flake = null; } if (SN.group) { SN.group.removeFromParent(); SN.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); if (SN.tex) SN.tex.dispose(); SN.group = SN.man = SN.board = SN.tex = null; } RAIL.hold = null; SN.wasTram = false; takeBags(); SN.U.value = 0; SN.phase = null; SN.todo = []; SN.said = {}; SN.helped = 0; SN.busy = false; }
on("town:leave", clearSnow);
/** A word about it: Ruchie in the morning of a snow day (there: "they said snow"; from home, once she's been: "TODAY. Come."), Ima about the snowman. */
on("town:enter", e => { if (!e || !SWITCH.weather || dina()) return; if (e.town === "midwood" || e.town === "jerusalem" || e.town === "telaviv") SN.textT = e.town === "telaviv" ? 12 : 22; });
hook("hud", dt => {
    if (!(SN.textT > 0) || ctx.dialogOpen || (SN.textT -= dt || 1 / 60) > 0) return; const id = ctx.town && ctx.town.active ? ctx.town.id : "", snow = SN.force != null || snowDay(now()), day = String(ilDay(now()).n), T = FL.text, send = m => { try { ctx.phone.text(Object.assign({ from: T.from, emoji: T.emoji, color: T.color, thread: T.thread, need: true, dur: 6 }, m)); } catch (x) { /* no phone */ } };
    if (id === "midwood" && SS.flake.home === 1) { SS.flake.home = 2; saveSoon(); send(FL.home); return; } if (!snow) return; if (id === "telaviv") { const f = flake(); if (f && ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, FL.lulu.telaviv, 4); return; } if (SS.flake.text === day) return;
    const been = Object.keys(SS.shops).length || SS.flake.seen || (ctx.abroad && ctx.abroad.debug && ctx.abroad.debug.S && ctx.abroad.debug.S.trips > 0); if (id === "midwood" && !been) return; SS.flake.text = day; saveSoon(); send({ msg: id === "midwood" ? T.come : T.soon });
});
const flakeSpot = { r: 1.5, short: "CATCH", first: true, pos() { const F = SN.flake; return F && F.st === "fall" && F.m.position.y < 2.3 && ctx.state === "footRun" && !ctx.dialogOpen ? { x: F.m.position.x, z: F.m.position.z } : null; }, label: () => FL.first.catch, act: () => { const F = SN.flake; if (!F) return; const m = F.m, L = ctx.foot.person; if (L) { L.hand = { x: m.position.x, y: Math.max(1, m.position.y), z: m.position.z, w: 1, lean: 0.05 }; setTimeout(() => { L.hand = null; }, 900); } endFlake(true); } };
let near = null; const castSpot = { r: 2.2, short: "TALK", pos() { near = null; if (SN.busy || ctx.state !== "footRun" || ctx.dialogOpen || !ctx.foot.pos) return null; const p = ctx.foot.pos; let bd = 5; for (const S of SN.ppl) { const d = Math.hypot(S.w.x - p.x, S.w.z - p.z); if (d < bd) { bd = d; near = S; } } if (!near) return null; const a = near.a, w = toWorld(a[0] + Math.sign(a[0]) * 0.2, a[1], {}); return w; }, label: () => (near ? near.C.T.label : ""), act: () => { if (near) talk(near); } };
on("boot", () => { if (SWITCH.weather && ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(flakeSpot); ctx.foot.addSpot(castSpot); } });
export const snowDebug = { SN, SS, FL, weather, flake, talk, roll, dropFlake, clearSnow, /** Start it now, `sec` into the story (null = the calendar's again). */ now(sec = 0) { SN.force = sec == null ? null : now() / 1000 - sec; memo.t = -1; return flake(); } };
