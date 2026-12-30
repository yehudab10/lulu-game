// features/fivemin/kitchen.js — 2.2, IMA (state "smKitchen", played in homeset.js's kitchen): half past two, the lamp over the table, Ima asleep on her arm, and somebody wet inside the door. A hand on a
// shoulder, a chair, three spoons. Nobody can fail: whoever does nothing gets soup all the same. Loaded with chapter 2 (ch2.js), never with chapter 1.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels } from "../../models.js";
import * as talk from "./talk.js";
import { fetchHome } from "./ears.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { cue, promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as P from "./props.js";
import { H, makeHome, NEED } from "./homeset.js";
import { faces } from "./guard.js";

const [TX, TZ] = H.table, SIDE = 58 * Math.PI / 180;
/** Where everybody is: Ima's chair (then Mirel's), Lulu's round the corner, the two bowls, the stove; [x, z]. */
export const AT = { ima: [TX, TZ + 0.72], mirel: [TX, TZ + 0.9], lulu: [TX + Math.sin(SIDE) * 0.86, TZ + Math.cos(SIDE) * 0.86], stand: [3.84, -0.72], bowlM: [TX + 0.01, TZ + 0.38], bowlL: [TX + Math.sin(SIDE) * 0.38, TZ + Math.cos(SIDE) * 0.38], stove: [4.78, -4.84], serve: [2.06, -1.02], side: [1.93, -1.0] };
/** Seconds of nothing before it goes on by itself: to the table, a spoon. A spoon, from the bowl to her mouth and back. */
export const WAIT = { walk: 7, spoon: 5.5, eat: 1.55 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), tall = () => N.S.set.camera.aspect < 1;
let N = null;
export const kitchen = { get on() { return !!N; }, get st() { return N; } };
export const need = () => { fetchHome(); return Promise.all([ensureModels(NEED), F.luluReady(), F.mirelReady()]); };

function bowl(set) {
    const g = new THREE.Group(), R = [[0.001, 0.004], [0.042, 0], [0.046, 0.006], [0.066, 0.022], [0.082, 0.048], [0.088, 0.066], [0.082, 0.066], [0.074, 0.05]].map(p => new THREE.Vector2(...p)), m = new THREE.Mesh(new THREE.LatheGeometry(R, 22), P.M("#f4efe4", { roughness: 0.35, side: THREE.DoubleSide })), rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.0045, 6, 26), P.M("#4a83b8", { roughness: 0.4 })), s = new THREE.Mesh(new THREE.CircleGeometry(0.079, 22), P.M("#c98a3a", { roughness: 0.25 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.066; s.rotation.x = -Math.PI / 2; s.position.y = 0.056; g.add(m, rim, s); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), P.M(["#f0dcae", "#e8772e", "#f0dcae"][i % 3])); b.position.set(Math.sin(i * 2.4) * 0.045 * (0.5 + (i % 3) * 0.25), 0.057, Math.cos(i * 2.4) * 0.045 * (0.5 + (i % 3) * 0.25)); g.add(b); }
    g.soup = s; g.traverse(o => { if (o.isMesh) { o.castShadow = false; set.own(o.geometry, o.material); } }); return g;
}
/** A spoon: its handle at 0, its bowl 0.14 along +z. */
function spoon(set) { const g = new THREE.Group(), m = P.M("#c9ced6", { metalness: 0.6, roughness: 0.3 }), h = P.cyl(0.0045, 0.0045, 0.17, m, 0, 0, 0.045, 6), b = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 8), m); h.rotation.x = Math.PI / 2; b.scale.set(0.82, 0.32, 1.25); b.position.z = 0.145; g.add(h, b); g.traverse(o => { if (o.isMesh) { o.castShadow = false; set.own(o.geometry, o.material); } }); return g; }
/** Steam: one soft, slow ribbon. */
function steam(set, k = 1) {
    const u = { uT: { value: Math.random() * 9 }, uK: { value: 1 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(0.2 * k, 0.42 * k).translate(0, 0.21 * k, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}", fragmentShader: "varying vec2 v;uniform float uT,uK;void main(){float x=v.x-.5+sin(v.y*7.-uT*1.6)*.12*v.y+sin(v.y*15.-uT*2.3)*.05*v.y,w=.05+v.y*.16;float a=exp(-x*x/(w*w))*smoothstep(0.,.12,v.y)*(1.-smoothstep(.35,1.,v.y));a*=.6+.4*sin(v.y*11.-uT*2.1+x*9.);gl_FragColor=vec4(vec3(1.,.9,.74),a*.26*uK);}" }));
    set.own(m.geometry, m.material); m.u = u; return m;
}

export function enter() {
    HUD.prompt(""); const S = makeHome({ chair: [AT.lulu[0], AT.lulu[1], Math.PI + SIDE], bare: true }), set = S.set, L = F.lulu().glasses(false), I = F.ima(set), M = F.knit(F.mirel(set)); I.pose("asleepR", 0); set.scene.add(L.obj, I.obj, M.obj);
    S.up.visible = S.frame.visible = S.shoes.visible = false; S.out.visible = false; S.inside = true; S.U.uIn.value = 2.4; S.next = 1e9; S.car.visible = false;
    const bm = bowl(set), bl = bowl(set), sl = spoon(set), sm = spoon(set), pud = new THREE.Mesh(new THREE.CircleGeometry(0.34, 26), new THREE.MeshStandardMaterial({ color: "#4b3a2a", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false })); pud.rotation.x = -Math.PI / 2; pud.position.set(0.12, 0.008, -0.56); pud.scale.setScalar(0.01); set.own(pud.geometry, pud.material);
    const st = [steam(set, 1.5), steam(set, 0.8), steam(set, 0.8)]; set.scene.add(bm, bl, sl, sm, pud, ...st); bm.position.set(AT.bowlM[0], 0.768, AT.bowlM[1]); bl.position.set(AT.bowlL[0], 0.768, AT.bowlL[1]); for (const o of [bm, bl, sl, sm]) o.visible = false;
    S.glow.color.set("#ffb066"); S.glow.position.set(4.7, 1.5, -5.25); S.night.position.set(TX + 0.1, 0.92, TZ - 0.15);      // (what the table top gives back)
   
    N = { S, L, I, M, bm, bl, sl, sm, pud, st, phase: "in", shot: "asleep", t: 0, ht: 0, idle: 0, near: null, lp: new THREE.Vector3(0.05, 0, 0.75), lh: Math.PI, mp: new THREE.Vector3(-0.1, 0, 1.75), mh: Math.PI, ip: new THREE.Vector3(AT.ima[0], 0.02, AT.ima[1]), ih: Math.PI, way: [], v: 0, n: 0, eat: 0, meat: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50, snap: true, done: new Set(), log0: talk.log.length };
    about(); setState("smKitchen");
}
/** Whom each picture is about (guard.js: nobody stands before these faces). */
const about = () => { const { L, I, M } = N, c = N.S.set.camera; faces(c, ...(N.shot === "asleep" ? [L, I, M] : N.shot === "mirel" ? [M] : N.shot === "stove" ? [I, M] : N.shot === "watch" ? [I] : [L, M])); };
registerState("smKitchen", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smSoup", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

function lens(fov, dt, rate) { const c = N.S.set.camera, k = N.snap ? 1 : 1 - Math.exp(-dt * rate); N.c = N.c || N.cam.clone(); N.l = N.l || N.look.clone(); N.c.lerp(N.cam, k); N.l.lerp(N.look, k); N.fov += (fov - N.fov) * k; N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix(); }
function cut(shot) { N.shot = shot; N.snap = true; N.st0 = N.t; about(); }
/** Someone goes to (x, z): true while on the way; the heading follows. */
function goes(p, k, x, z, v, dt) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.03) return 0; const s = Math.min(d, v * dt); p.x += dx / d * s; p.z += dz / d * s; N[k] += wrap(Math.atan2(dx, dz) - N[k]) * Math.min(1, dt * 8); return v * Math.min(1, d * 4 + 0.2); }
const turn = (k, to, dt, r = 5) => { N[k] += wrap(to - N[k]) * Math.min(1, dt * r); }, once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f(); } };

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const S = N.S, { L, I, M } = N, use = !!(Pr.interact || Pr.confirm), l = Math.hypot(input.moveX || 0, input.moveY || 0), go = l > 0.3 ? Math.min(1, l) : 0, who = talk.speaking(); N.near = null; let lw = 0, mw = 0, iw = 0, lo = {}, mo = {}, io = {};
    if (use || go) N.idle = 0; else N.idle += dt;
    once("car", () => A.sfxCarDoor("shut")); S.open = lerp(S.open, N.t > 0.7 && N.t < 5.6 ? 1 : 0, 1 - Math.exp(-dt * (N.t < 5.6 ? 4.5 : 6))); if (N.t > 0.7) once("door", () => cue("home.door", () => { noise(0.4, 0.07, 320); tone(140, 0.35, "sawtooth", 0.015, 190); })); if (N.t > 6.0) once("shut", () => cue("home.doorshut", () => { noise(0.1, 0.1, 160); tone(70, 0.18, "triangle", 0.12, 44); }));
    if (N.phase === "in") {      // the door, the two of them, and nobody wakes up
        
        const hot = N.t > 2.6; if (!hot) { if (N.t > 1.0) lw = goes(N.lp, "lh", 0.62, -0.78, 1.15, dt); } else { const far = Math.hypot(1.98 - N.lp.x, -0.66 - N.lp.z); if (use) N.auto = true; const v = N.auto ? 1.7 : go ? go * 1.35 : N.idle > WAIT.walk ? 0.8 : 0; if (v) lw = goes(N.lp, "lh", 1.98, -0.66, v, dt); if (N.auto) reach(L, 2.52, 1.12, -0.80, 0.35 + 0.65 * ease(1 - far / 1.4), false); if (far > 0.05) N.near = N.auto ? null : [0]; else { N.phase = "wake"; N.ht = 0; } } thumbs.stick(!hot ? "off" : N.auto || lw && !go ? "soft" : "on");
    } else if (N.phase === "wake") {
        turn("lh", Math.PI / 2 + 0.15, dt); const k = ease(N.auto ? 1 : N.ht / 0.35) * (1 - ease((N.ht - 2.6) / 0.6)); if (k > 0.02) reach(L, 2.52, 1.12, -0.80, k, false); if (N.ht > 0.45) once("touch", () => { cue("kitchen.shoulder", () => noise(0.09, 0.03, 260)); rumble(0.15, 0.1, 90); }); if (N.ht > 0.55 && I.cur.name === "asleepR") { I.pose("half", 1.1).feel("half"); }
        if (N.shot === "mirel") { turn("lh", -Math.PI / 2 - 0.1, dt); I.feel("worried"); }
    } else if (N.phase === "stove") {
        N.lp.set(...at3(2.5, -2.95)); N.lh = 0.9; turn("ih", N.stir ? Math.PI : Math.atan2(N.mp.x - N.ip.x, N.mp.z - N.ip.z), dt, 4); turn("mh", Math.atan2(N.ip.x - N.mp.x, N.ip.z - N.mp.z), dt);
    } else if (N.phase === "chair") {
        mo.sit = true; if (N.sat == null) { N.near = N.ht > 0.3 ? [0] : null; turn("lh", -1.9, dt); if (use) N.wants = true; if (N.ht > 0.3 && (N.wants || go) || N.called && N.ht - N.called > 2.4) { N.sat = 0; N.near = null; N.from = N.lp.clone(); cue("kitchen.chair", () => { noise(0.22, 0.09, 300); tone(150, 0.2, "sawtooth", 0.015, 120); }); rumble(0.25, 0.1, 120); } }
        else { N.sat = Math.min(1, N.sat + dt / 0.75); sitting(); if (N.sat >= 1) { N.phase = "table"; N.ht = 0; } }
        if (N.bowls) serving(dt);
    } else if (N.phase === "table") { mo.sit = true; sitting(); if (N.bowls) serving(dt); if (N.soup) spoons(dt, use || go && !N.wasgo); }
    N.wasgo = go; if (N.phase !== "in") thumbs.stick("off");
    if ((N.phase === "in" || N.phase === "wake") && N.t > 1.9) { mw = goes(N.mp, "mh", 0.1, -0.56, 0.85, dt); if (!mw) turn("mh", 1.5, dt, 3); }
    // Ima, wherever she's wanted
    if (N.imaGo) { const [x, z] = N.way[0] || []; if (x == null) N.imaGo = false; else { iw = goes(N.ip, "ih", x, z, 0.85, dt); if (!iw) N.way.shift(); } }
    L.obj.position.copy(N.lp); L.obj.rotation.set(0, N.lh, 0); L.update(dt, { walk: lw, sit: N.sat > 0.15, talk: who === "lulu", mood: N.soup ? "fed" : "late" }); L.look(N.phase === "in" ? I.obj.position.clone().setY(1.0) : N.phase === "wake" && N.shot === "mirel" ? eyes(M) : N.shot === "watch" ? eyes(I) : N.phase === "wake" ? eyes(I) : N.eat > 0 ? null : N.soup && N.n === 1 ? eyes(I) : eyes(M));
    if (N.phase !== "table" && N.phase !== "chair") { M.obj.position.copy(N.mp); M.obj.rotation.y = N.mh; } else { M.obj.position.set(AT.mirel[0], 0.13, AT.mirel[1]); M.obj.rotation.y = Math.PI; }
    M.look(N.phase === "in" || N.phase === "wake" ? eyes(I) : N.shot === "watch" || N.phase === "stove" ? eyes(I) : N.meat > 0 ? null : N.soup && N.n < 2 ? eyes(I) : N.soup ? N.bm.position : eyes(I)); M.update(dt, { walk: mw, talk: who === "mirel", ...mo });
    I.obj.position.copy(N.ip); I.obj.rotation.y = N.ih; if (N.phase !== "in" && N.phase !== "wake") I.look(N.stir ? null : N.shot === "table" && N.sat == null ? eyes(L) : eyes(M)); else I.look(N.shot === "mirel" ? eyes(M) : null); I.update(dt, { walk: iw, talk: who === "ima", ...io });
    hands(dt); if (!N) return; view(dt); room(dt);
    if (N.near && !ctx.paused) { if (N.phase === "in") _a.set(2.55, 1.02, -0.8); else if (N.phase === "chair") _a.set(AT.lulu[0], 0.92, AT.lulu[1]); else _a.copy(N.bl.position); promptAt(glyph("interact"), _a, S.set.camera, N.phase === "table" ? 26 : 0); } else HUD.prompt("");
}
const at3 = (x, z) => [x, 0, z], eyes = p => { p.obj.updateWorldMatrix(true, true); return p.socket("head").getWorldPosition(new THREE.Vector3()).add(_c.set(0, 0.1, 0)); };
function reach(p, x, y, z, w, left) { p.hand = { x, y, z, w, left, lean: 0 }; p.reachOut(); p.hand = null; }
function sitting() { const k = ease(N.sat), [x, z] = AT.lulu; N.from = N.from || new THREE.Vector3(x, 0, z); N.lp.set(lerp(N.from.x, x - Math.sin(SIDE) * 0.1, k), 0.06 * k, lerp(N.from.z, z - Math.cos(SIDE) * 0.1, k)); N.lh = lerp(N.lh, Math.PI + SIDE - 2 * Math.PI, k); }
/** Ima brings them: hers is there already, now the guest's. */
function serving(dt) {
    N.bt = (N.bt || 0) + dt; const I = N.I; N.bl.visible = true;
    if (!N.served && !N.imaGo && N.bt > 0.1) { turn("ih", Math.atan2(AT.bowlM[0] - N.ip.x, AT.bowlM[1] - N.ip.z), dt, 7); N.sv = (N.sv || 0) + dt; if (N.sv > 0.25 && I.cur.name !== "serve") I.pose("serve", 0.5).feel("warm"); if (N.sv > 0.85) { N.served = true; N.sv = 0; I.wear({ bowl: false }); N.bm.visible = true; cue("kitchen.bowl", () => { noise(0.05, 0.08, 900); tone(520, 0.07, "sine", 0.03); }); } }
    else if (N.served && !N.back) { N.sv += dt; if (N.sv > 0.35 && I.cur.name === "serve") I.pose("dry", 0.7); }
}
/** Three of them. The third is Mirel's, too. */
function spoons(dt, use) {
    if (use) N.more = true; if (!N.served) return; if (N.eat > 0) { const was = N.eat; N.eat += dt / WAIT.eat; if (was < 0.18 && N.eat >= 0.18) cue("kitchen.spoon", () => { tone(1900, 0.05, "sine", 0.02); tone(2500, 0.05, "sine", 0.012, 0, 0.03); }, N.n); if (N.eat >= 1) { N.eat = 0; N.n++; N.ht = 0; N.idle = 0; N.bl.soup.position.y -= 0.004; } }
    else if (N.n < 3) { N.near = N.ht > 0.35 ? [0] : null; if (N.ht > 0.35 && N.more || N.idle > WAIT.spoon) { N.eat = 0.001; N.more = false; if (N.n === 2) N.meat = -0.25; rumble(0.08, 0.05, 60); } }
    if (N.n === 1 && !N.eat) once("takes", () => { N.M.pose("spoon", 0.7); }); if (N.meat !== 0) { N.meat = Math.min(1, N.meat + dt / (WAIT.eat * 1.25)); if (N.meat === 1) N.meat = 0; }
    if (N.n >= 3 && N.ht > 0.5) once("over", () => fade(1, 1.5).then(() => { if (N) N.gone = true; }));
}
/** Hand and spoon: beside the bowl, in it, at her mouth. */
function hands(dt) {
    const one = (p, k, bowlAt, sp, on) => {
        sp.visible = on; if (!on) return; p.obj.updateWorldMatrix(true, true); const mouth = p.socket("head").localToWorld(_b.set(0, 0.02, 0.15)), dip = ease(k / 0.2) * (1 - ease((k - 0.2) / 0.12)), up = ease((k - 0.24) / 0.26) * (1 - ease((k - 0.66) / 0.3)), tip = _a.copy(bowlAt).add(_v.set(0, 0.1 - dip * 0.045, 0)).lerp(mouth, up), from = _d.set(lerp(-0.055, p === N.M ? -0.125 : -0.1, up), lerp(0.095, p === N.M ? -0.1 : -0.045, up), lerp(-0.075, p === N.M ? 0.02 : 0.085, up)).applyQuaternion(p.obj.quaternion).add(tip); if (p === N.L) reach(p, from.x, from.y, from.z, 1, false); else { p.hand = { x: from.x, y: from.y, z: from.z, w: 1, left: false }; }
        p.socket("fgR1").getWorldPosition(sp.position); sp.quaternion.setFromUnitVectors(_v.set(0, 0, 1), _e.copy(tip).sub(sp.position).normalize()); };
    one(N.L, N.eat, N.bl.position, N.sl, !!N.soup && !!N.served && N.phase === "table"); one(N.M, Math.max(0, N.meat), N.bm.position, N.sm, N.M.cur.name === "spoon" && N.M.u > 0.8); if (N.M.cur.name !== "spoon") N.M.hand = null;
}
const _d = new THREE.Vector3(), _e = new THREE.Vector3(), _v = new THREE.Vector3();
function room(dt) {
    const S = N.S; S.lamp.intensity = 3.6 + Math.sin(N.t * 7) * 0.05; S.glow.position.set(...(N.shot === "mirel" ? [1.5, 1.75, -0.8] : N.shot === "stove" ? [4.1, 1.7, -3.1] : N.shot === "watch" ? [5.1, 1.3, -5.5] : [4.7, 1.5, -5.25])); S.glow.intensity = (N.shot === "stove" ? 2.6 : N.shot === "watch" ? 0.7 : 0.55) + Math.sin(N.t * 13) * 0.05; S.night.intensity = 0.32; S.sweepL.intensity = 0; S.out.visible = S.open > 0.03; const h = S.out.getObjectByName("myhouse"); if (h) h.visible = false; S.near(0, 3); S.wind = 0.1; S.calm = 0.2; S.update(dt); S.set.hemi.intensity = 0.3;
    const w = N.phase === "in" || N.phase === "wake" ? ease((N.t - 3.2) / 9) : 1; N.pud.scale.setScalar(0.05 + w * 0.95); const [p, a, b] = N.st; p.position.set(4.68, 1.2, -5.62); a.position.copy(N.bm.position); b.position.copy(N.bl.position); a.visible = N.bm.visible; b.visible = N.bl.visible; for (const q of N.st) q.u.uT.value += dt;
}
/** Five settings, all quiet: across the table to the door · over her to the two of them · the guest · at the stove · past her to the table · the table. */
function view(dt) {
    const t9 = tall(), u = N.t - (N.st0 || 0), d = Math.min(1, u / 14); let fov = 50, r = 2.2;
    if (N.shot === "asleep") { const k = N.phase === "wake" ? 1 : ease((N.lp.x - 0.7) / 1.2); N.cam.set(t9 ? 4.1 : 4.25, 1.2 + k * 0.08, t9 ? -2.5 : -2.35); N.look.set(lerp(t9 ? 1.78 : 1.3, t9 ? 2.32 : 2.0, k), lerp(0.98, 1.1, k), -0.72); fov = t9 ? 60 : 44;
        // (when Ima lifts her head the lens has gone round the table a little: her, Lulu beside her, and the one by the door)
        const w = N.phase === "wake" ? ease(N.ht / 1.3) : 0; N.cam.lerp(_a.set(t9 ? 3.72 : 3.3, 1.34, t9 ? -3.5 : -3.05), w); N.look.lerp(_a.set(t9 ? 2.25 : 1.62, t9 ? 1.02 : 1.12, -0.7), w); if (w) r = 3.2; }
    else if (N.shot === "mirel") { N.cam.set(1.36, 1.22, t9 ? -0.72 : -0.8); N.look.set(t9 ? 0.1 : 0.05, t9 ? 1.16 : 1.13, -0.56); fov = t9 ? 56 : 48; N.cam.x -= d * 0.15; }          // (from beside Lulu, not through her)
    else if (N.shot === "stove") { N.cam.set(t9 ? 4.2 : 4.0, 1.45, t9 ? -1.55 : -2.1); N.look.set(4.13, t9 ? 1.1 : 1.26, -4.6); fov = t9 ? 64 : 44; N.cam.z -= d * 0.2; }
    else if (N.shot === "watch") { N.cam.set(5.05, 1.66, -7.2); N.look.set(t9 ? 3.98 : 3.85, 1.14, -3.4); fov = t9 ? 46 : 35; N.cam.z += d * 0.4; }
    else { const c = N.phase === "chair" && !N.bowls, b = N.phase === "chair" && !!N.bowls, w = c ? 0 : N.soup && N.n + (N.eat > 0 ? 1 : 0) > 0 ? 1 : 0.4; N.cam.set(2.35, 1.42, -3.95); N.look.set(t9 ? c ? 3.22 : b ? 2.86 : 2.85 + w * 0.2 : 2.9, c ? 1.05 : 0.98, -0.95); fov = t9 ? c ? 54 : b ? 64 : 50 : 38; N.cam.z += d * 0.3; r = 1.6; }
    lens(fov, dt, r);
}
export const COND = { kwoken: () => !N || N.phase !== "in" && N.ht > 0.7, kseated: () => !N || N.phase === "table", keaten: () => !N || !!N.gone };
export const ACT = {
    /** The guest, inside the door. */
    kmirel: () => { if (N) cut("mirel"); },
    /** She's at the stove already. */
    kstove: () => { if (!N) return; N.phase = "stove"; N.ht = 0; N.ip.set(...at3(...AT.stove)); N.mp.set(...at3(3.7, -4.28)); N.mh = 2.0; N.ih = -1.1; N.I.pose("stand", 0).feel("worried"); N.I.act("coat"); cut("stove"); cue("kitchen.stove", () => { noise(0.3, 0.05, 700); }); },
    kbutton: () => { if (N) N.M.act("button"); },
    kstir: () => { if (!N) return; N.stir = true; N.I.wear({ ladle: true }); N.I.pose("stir", 0.6).feel("calm"); },
    ktable: () => { if (!N) return; N.phase = "chair"; N.ht = 0; N.idle = 0; N.lp.set(...at3(...AT.stand)); N.lh = -1.9; N.M.pose("sit", 0); cut("table"); },
    kwatch: () => { if (!N) return; if (N.bowls) { N.served = true; N.bm.visible = true; N.imaGo = false; N.back = true; N.I.wear({ bowl: false, ladle: true }); N.I.pose("stir", 0).feel("calm"); N.stir = true; N.ip.set(...at3(...AT.stove)); N.ih = Math.PI; } cut("watch"); },
    /** The bowls. */
    kserve: () => { if (!N || N.bowls) return; N.bowls = true; N.stir = false; N.I.wear({ ladle: false, bowl: true }); N.I.pose("bowl", 0); N.ip.set(...at3(1.72, -2.5)); N.ih = 0.1; N.way = [[1.8, -1.5], AT.serve]; N.imaGo = true; cut("table"); },
    kcalled: () => { if (N) N.called = N.ht; },
    ksoup: () => { if (!N) return; N.soup = true; N.ht = 0; N.idle = 0; if (N.shot !== "table") cut("table"); },
};
/** The beat, for ch2.js. */
export const BEAT = { id: "ima", cut: true, from: { set: "kitchen", mirel: "none" }, steps: [
    ["until", "kwoken"], "couldve", "wasresting", ["go", "kmirel"], "thisis", ["go", "kstove"], 0.35, "givecoat", ["go", "kbutton"], "keepon", ["go", "kstir"], "barley", ["go", "ktable"],
    ["until", "kseated", [[9, ["go", "kserve"], ["go", "kcalled"], "getcold"]]], ["go", "kwatch"], 1.1, "waitsup", "saysresting", 0.5, ["go", "kserve"], ["go", "ksoup"], ["until", "keaten"] ] };
