// features/weave/street.js — 🧍 WHAT STARTED ON THE SCREEN IS DONE ON A CORNER. Whoever placed the ad she wrote back to stands there until she comes (no clock): Mr. Presser and his warm cart (she feeds the
// card in herself and keeps it straight), three people with an odd request, and an agent in a mustache. And the walk with the flower: beside somebody, leaning it in while he talks.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { input, glyph, addTouchButton, rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { say, choose } from "../../core/dialog.js";
import { Kit, disposeObj } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { Actor } from "../bigjobs/street.js";
import { overCar } from "../bigjobs/overcar.js";
import { WHO, L } from "./data.js";
import { S, F, R, live, holy, inTown, onFoot, hunted, safe, oops, roll, pick, note, saveSoon, emit, wallet, evidence, worst, kase, letter, herSay, did, pin, PIN } from "./state.js";
import { adOf } from "./pages.js";
import { PRESSER, LATE } from "./links-data.js";
import { late } from "./links.js";

export const A = {}, X = { busy: false, sc: null, gone: {}, cart: null, props: {}, stop: false, force: {} };
const me = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), solid = (x, z) => safe(() => !!ctx.foot.debug.camSolid(x, z), false);
/** Who should be standing out there now. */
function wanted() {
    const w = new Set(); if (!live() || holy()) return w; const a = S.meet && adOf(S.meet.id); if (a && a.who && WHO[a.who]) w.add(a.who); if (S.told.pressed && !R.cold(S)) w.add("presser"); if (S.flower) w.add(S.flower.on); for (const k in X.gone) w.add(k); return w;
}
function mustache(a) {
    const l = a.p.limbs && a.p.limbs.Body; if (!l) return; const k = new Kit(); for (const s of [-1, 1]) { k.ball(0.035, "#3E2723", s * 0.035, 1.505, 0.2, { sx: 1.5, sy: 0.75, sz: 0.6 }, 8); k.cone(0.022, 0.07, "#3E2723", s * 0.095, 1.522, 0.185, { rz: s * -1.15 }, 6); } k.cyl(0.14, 0.15, 0.13, "#7B5E2A", 0, 1.79, 0, {}, 14); k.cyl(0.25, 0.25, 0.025, "#7B5E2A", 0, 1.725, 0, {}, 18); const m = k.build("Mustache"); a.hat = m; l.add(m);
}
/** The cart: a board on wheels, the warm roller, a stack of people who don't exist. Its long side is x, the customer stands at +z. */
function cart(a) {
    if (X.cart) return; const k = new Kit(), g = new THREE.Group(), h = a.at.h, rx = Math.cos(h), rz = -Math.sin(h); g.name = "WeaveCart"; g.position.set(a.at.x + rx * 1.15 + Math.sin(h) * 0.35, 0.02, a.at.z + rz * 1.15 + Math.cos(h) * 0.35); g.rotation.y = h;
    k.box(1.5, 0.07, 0.72, "#8D6E63", 0, 0.82, 0); k.box(1.42, 0.5, 0.64, "#5C7C8A", 0, 0.53, 0); for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) k.torus(0.15, 0.035, "#37474F", s * 0.52, 0.18, z, {}, Math.PI * 2, 14);
    k.box(0.4, 0.3, 0.62, "#B0413E", 0.3, 1.0, 0); k.box(0.42, 0.05, 0.64, "#7E2B29", 0.3, 1.17, 0); for (const y of [0.9, 0.965]) k.cyl(0.032, 0.032, 0.56, "#CFD8DC", 0.085, y, 0, { rx: Math.PI / 2, m: "shiny" }, 14); k.ball(0.028, "#FF7043", 0.12, 1.1, 0.2, { m: "glow" }, 8);
    for (let i = 0; i < 6; i++) k.box(0.22, 0.012, 0.15, ["#FFFDF5", "#F8BBD0", "#C8E6C9", "#FFF59D", "#B3E5FC", "#FFFDF5"][i], 0.6, 0.865 + i * 0.013, 0.12, { ry: i * 0.2 }); g.add(k.build("Cart", { shadow: true }));
    const c = document.createElement("canvas"); c.width = 512; c.height = 128; const q = c.getContext("2d"); q.fillStyle = "#FFF3D6"; q.fillRect(0, 0, 512, 128); q.fillStyle = "#6D4C41"; q.textAlign = "center"; q.font = "800 60px Fredoka, Arial"; q.fillText("NAMES", 256, 62); q.font = "600 30px Fredoka, Arial"; q.fillText("like new · also addresses", 256, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); s.position.set(0, 0.55, 0.325); g.add(s); ctx.scene.add(g); g.updateMatrixWorld(true); X.cart = { g, s, t, h };
}
function uncart() { const c = X.cart; if (!c) return; X.cart = null; c.s.geometry.dispose(); c.s.material.dispose(); c.t.dispose(); c.g.removeFromParent(); c.g.traverse(o => { if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose(); }); }
/** What stands beside them: the chair that has held the spot since March, a couch with a man on it, a little table with what she wants to be rid of. */
const PROPS = {
    spatz(k) { for (const s of [-1, 1]) { k.box(0.035, 0.95, 0.035, "#8D6E63", s * 0.21, 0.47, -0.2, { rx: -0.12 }); k.box(0.035, 0.46, 0.035, "#8D6E63", s * 0.21, 0.23, 0.18); } k.box(0.46, 0.04, 0.44, "#43A047", 0, 0.46, 0); k.box(0.46, 0.22, 0.03, "#43A047", 0, 0.82, -0.24, { rx: -0.12 }); k.box(0.3, 0.2, 0.012, "#FFF59D", 0, 0.55, 0.23); k.box(0.2, 0.025, 0.006, "#C62828", 0, 0.58, 0.24); k.box(0.14, 0.025, 0.006, "#C62828", 0, 0.53, 0.24); },
    tova(k) { const c = "#6A7B3F"; k.box(1.95, 0.26, 0.8, c, 0, 0.3, 0); k.box(1.95, 0.6, 0.2, "#5C6C36", 0, 0.62, -0.36); for (const s of [-1, 1]) { k.box(0.2, 0.46, 0.82, "#63733A", s * 0.96, 0.42, 0); k.box(0.84, 0.13, 0.58, "#788A4A", s * 0.43, 0.48, 0.08); for (const z of [-0.28, 0.3]) k.box(0.07, 0.17, 0.07, "#3E2723", s * 0.86, 0.09, z); } },
    buyer(k) { k.box(0.8, 0.05, 0.5, "#CFC4AE", 0, 0.72, 0); for (const s of [-1, 1]) for (const z of [-0.2, 0.2]) k.cyl(0.02, 0.02, 0.72, "#90A4AE", s * 0.35, 0.36, z); k.box(0.36, 0.28, 0.28, "#B98B5A", -0.12, 0.89, 0); k.box(0.37, 0.05, 0.08, "#E8D3A8", -0.12, 1.01, 0); k.box(0.2, 0.13, 0.012, "#FFF59D", 0.24, 0.81, 0.16, { rx: -0.2 }); },
};
function prop(k, at) {
    const K = new Kit(), h = at.h, side = k === "tova" ? 1.7 : 0.95; PROPS[k](K); const g = new THREE.Group(); g.add(K.build("WeaveProp", { shadow: true })); g.position.set(at.x + Math.cos(h) * side, 0.02, at.z - Math.sin(h) * side); g.rotation.y = h; ctx.scene.add(g); X.props[k] = { g, h };
}
const unprop = k => { const p = X.props[k]; if (!p) return; delete X.props[k]; p.g.removeFromParent(); disposeObj(p.g); };
/** The man on the couch is of her story: he is there while Tova is. */
function sitter(a) { const p = X.props.tova; if (!p || a.man || !a.p) return; const m = spawnPerson("npcMan", { colors: { Top: "#FFB74D", Bottom: "#546E7A", Hair: "#4E342E" } }); m.obj.position.set(p.g.position.x + Math.sin(p.h) * 0.05, 0.14, p.g.position.z + Math.cos(p.h) * 0.05); m.obj.rotation.y = p.h; ctx.scene.add(m.obj); a.man = { p: m, up: 0, h: p.h }; }
const unsit = a => { if (a && a.man) { a.man.p.obj.removeFromParent(); a.man = null; } };
/** The PLACE is the world's (DARK.md): the cart, the chair and the couch stand there for everybody, whoever's story it is, so a friend sees what she is standing at. Only the little table is Mrs. Fishman's own. */
const HERE = ["presser", "spatz", "tova"], FAR = 75;
function places() {
    const m = inTown() ? me() || (ctx.state === "playing" && ctx.car ? ctx.car.pos : null) : null, on_ = live() && !holy();
    for (const k of HERE.concat("buyer")) {
        const L_ = WHO[k].at.local, w = m ? safe(() => ctx.town.plan.world(L_[0], L_[1]), null) : null, d = w && m ? Math.hypot(w.x - m.x, w.z - m.z) : 1e9, up = on_ && d < FAR + (k === "presser" ? (X.cart ? 15 : 0) : X.props[k] ? 15 : 0) && (HERE.includes(k) || !!(A[k] && A[k].p)), has = k === "presser" ? !!X.cart : !!X.props[k];
        if (up && !has) { const a = ctx.town.plan.world(0, 0), b = ctx.town.plan.world(WHO[k].at.face[0], WHO[k].at.face[1]), at = { x: w.x, z: w.z, h: Math.atan2(b.x - a.x, b.z - a.z) }; if (k === "presser") cart({ at }); else prop(k, at); }
        if (!up && has && !X.sc) { if (k === "presser") uncart(); else unprop(k); }
    }
}
hook("prerender", dt => { const a = A.tova, p = a && a.man; if (!p) return; dt = Math.min(0.1, dt || 0.016); const o = p.p.obj.position; if (p.up) { p.up += dt; if (p.up > 1) { o.y = 0.02; const f = Math.min(1, p.up - 1) * 1.5; o.x += Math.cos(p.h) * f * dt; o.z -= Math.sin(p.h) * f * dt; p.p.obj.rotation.y = p.h + Math.PI / 2; p.p.update(dt, { walk: f }); return; } } p.p.update(dt, { sit: p.up < 0.6 }); });
function people() {
    // (she wrote to him again before he had walked off: he is back, mustache and all)
    const again_ = S.meet && adOf(S.meet.id); if (again_ && X.gone[again_.who] && !X.busy) { delete X.gone[again_.who]; const a = A[again_.who]; if (a) { unsit(a); a.remove(); delete A[again_.who]; } }
    const w = wanted(), m = me(); for (const k in X.gone) { const a = A[k]; if (!a || !a.p || !m || dist(m, a.at) > 34) delete X.gone[k]; }
    for (const k of w) if (!A[k]) { const d = WHO[k]; A[k] = new Actor(Object.assign({}, d, d.at, k === "fishel" ? { built: mustache } : {})); }
    for (const k in A) if (!w.has(k) && !X.sc && !X.busy) { unsit(A[k]); A[k].remove(); delete A[k]; }
    places(); const tv = A.tova; if (tv && tv.p) sitter(tv); else unsit(tv);
    // (a pin only while somebody waits for her)
    const want = live() && S.meet && adOf(S.meet.id) ? adOf(S.meet.id).who : S.flower ? S.flower.on : ""; if (want !== X.pin) { if (!want && X.pin) safe(() => ctx.pins.remove(PIN)); else if (want && X.pin === undefined) pin(want); X.pin = want || ""; }
}
/** She has what she came for: they stay till she has walked off. */
function over(id, who) { S.done[id] = S.t; if (S.meet && S.meet.id === id) S.meet = null; X.gone[who] = 1; saveSoon(); }
const O = who => { const a = A[who]; return { emoji: WHO[who].emoji, color: WHO[who].color, person: a && a.p }; }, tell = (who, t, act) => { const a = A[who]; if (act && a && a.p) safe(() => a.p.act(act)); return say(WHO[who].name, t, O(who)); }, ask = (who, t, list) => choose(WHO[who].name, t, list, O(who));

// ── hands ── (one script at a time; ↩ / the stick away / STOP leaves it)
addTouchButton({ id: "weaveStop", emoji: "↩️", label: L.flower.stop, action: "back", visible: () => !!X.sc && ctx.state === "footRun" && !ctx.dialogOpen });
const wait = sec => new Promise(r => setTimeout(r, sec * 1000));
function drag() { const d = { x0: null, v: 0, held: false }, dn = e => { if (e.target && e.target.closest && e.target.closest("button")) return; d.x0 = e.clientX; d.held = true; }, mv = e => { if (d.x0 != null) d.v = Math.max(-1, Math.min(1, (e.clientX - d.x0) / 70)); }, up = () => { d.x0 = null; d.v = 0; d.held = false; }; addEventListener("pointerdown", dn, true); addEventListener("pointermove", mv, true); addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true); d.off = () => { removeEventListener("pointerdown", dn, true); removeEventListener("pointermove", mv, true); removeEventListener("pointerup", up, true); removeEventListener("pointercancel", up, true); }; return d; }

/** 🪪 The card goes in warm and wants to turn; she keeps it straight with ← → or a finger. → how straight, 0…1 | null (she left it) */
const PRESS = R.PRESS;
export function pressCard(name) {
    return new Promise(done => {
        const C = X.cart; if (!C || X.sc) return done(null); const a = A.presser, h = C.h, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), g0 = C.g.position, at = (x, y, z, o) => o.set(g0.x + rx * x + fx * z, y, g0.z + rz * x + fz * z);
        const c = document.createElement("canvas"); c.width = 512; c.height = 330; const q = c.getContext("2d"); q.fillStyle = "#E3F2FD"; q.fillRect(0, 0, 512, 330); q.fillStyle = "#1565C0"; q.fillRect(0, 0, 512, 62); q.fillStyle = "#fff"; q.font = "800 38px Fredoka, Arial"; q.textAlign = "center"; q.fillText("THIS IS A PERSON", 256, 45); q.fillStyle = "#F8BBD0"; q.fillRect(26, 88, 150, 186); q.fillStyle = "#6D3B1F"; q.beginPath(); q.arc(101, 168, 56, Math.PI, 0); q.lineTo(157, 240); q.lineTo(45, 240); q.fill(); q.fillStyle = "#FFCCA8"; q.beginPath(); q.arc(101, 172, 42, 0, 7); q.fill(); q.fillStyle = "#EC407A"; q.fillRect(56, 236, 90, 38); q.fillStyle = "#2b1b2e"; q.fillRect(80, 168, 10, 10); q.fillRect(112, 168, 10, 10); q.fillRect(84, 192, 34, 5);
        q.textAlign = "left"; q.fillStyle = "#263238"; let px = 40; do q.font = `700 ${px}px Fredoka, Arial`; while (q.measureText(name).width > 300 && --px > 18); q.fillText(name, 196, 130); q.fillStyle = "#90A4AE"; for (let i = 0; i < 4; i++) q.fillRect(196, 160 + i * 28, i === 3 ? 150 : 280, 12);
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.27), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial(i === 2 ? { map: tx, roughness: 0.35 } : { color: "#FFFFFF", roughness: 0.5 }))); mesh.name = "WeaveCard"; ctx.scene.add(mesh); const card = new THREE.Group(); ctx.scene.remove(mesh); card.add(mesh); ctx.scene.add(card);
        const st = X.sc = { t: 0, a: 0.05, v: 0, wob: 0, seed: Math.random() * 9, end: 0, off: 0, q: null }, D = drag(), up = new THREE.Vector3(), aim = new THREE.Vector3(), her = at(-0.3, 0, 0.8, new THREE.Vector3()).clone(); if (ctx.cam.blend) ctx.cam.blend(0.6); if (a) a.turn = false;
        const quit = v => { D.off(); H.prompt(""); card.removeFromParent(); mesh.geometry.dispose(); mesh.material.forEach(m => m.dispose()); tx.dispose(); X.sc = null; if (a) a.turn = true; done(v); };
        const ok = ctx.foot.script({ finger: true,
            update(dt, P, Fo) {
                Fo.pos.x = her.x; Fo.pos.z = her.z; Fo.vel.set(0, 0, 0); if (Fo.lulu) { Fo.lulu.obj.position.set(her.x, 0.04, her.z); Fo.lulu.obj.rotation.y = Math.atan2(g0.x - her.x, g0.z - her.z); Fo.lulu.update(dt, { walk: 0 }); if (!st.act) { st.act = 1; Fo.lulu.act && Fo.lulu.act("reach", 30); } }
                if (P.back) { quit(null); return false; }
                if (st.end) { st.end += dt; const u = Math.min(1, st.end / 0.5); at(0.5 + u * 0.12, 0.93, 0, card.position); if (st.end > 1.2) { quit(st.q); return false; } return true; }
                st.t += dt; const go = st.t < 0.7 ? 0 : (st.t - 0.7) / PRESS.len, push = Math.max(-1, Math.min(1, (input.moveX || 0) + D.v)); if (go > 0) R.pressStep(st, dt, push);
                at(-0.42 + Math.min(1, go) * 0.72, 0.935, 0.02, card.position); card.rotation.set(0, h + Math.PI + st.a, 0); st.tk = (st.tk || 0) - dt; if (go > 0 && st.tk <= 0) { st.tk = 0.16; tone(95 + Math.abs(st.a) * 120, 0.06, "sawtooth", 0.03, 80); if (Math.abs(st.a) > 0.4) rumble(0.15, 0.1, 80); }
                H.prompt(go > 0 ? `${input.device === "touch" ? "👆" : "← →"} ${L.presser.steer}` : ""); if (go >= 1) { st.q = X.force.q != null ? X.force.q : R.straight(st.wob); st.end = 0.001; H.prompt(""); tone(988, 0.09, "triangle", 0.1); tone(1318, 0.16, "triangle", 0.1, 0, 0.09); }
                return true;
            },
            camera(dt) { const tall = ctx.camera.aspect < 1; at(tall ? -0.2 : 0.05, tall ? 2.0 : 1.95, tall ? -1.5 : -1.35, up); at(tall ? -0.2 : -0.12, tall ? 1.02 : 0.98, 0.32, aim); ctx.cam.cinematic(up, aim, dt, 5, tall ? 60 : 46, { see: aim }); return true; },
            abort() { if (X.sc === st) quit(null); },
        }); if (!ok) quit(null);
    });
}
async function presser() {
    const T = L.presser; if (S.meet && S.meet.id === "presser") { S.meet = null; S.done.presser = S.t; } S.told.pressed = 1; saveSoon(); if (await tell("presser", S.owes ? T.free : pick(T.hi), "wave") < 0) return;
    if (safe(() => ctx.insure.on && ctx.insure.card() === "none", false) && !S.told.berel) { S.told.berel = 1; if (await tell("presser", PRESSER.berel, "shrug") < 0) return; }
    if (late() && !S.told.lou) { S.told.lou = 1; if (await tell("presser", LATE.presser, "point") < 0) return; }
    const nm = S.owes ? 0 : R.T.price.name, ad = S.owes ? 0 : R.T.price.addr, i = await ask("presser", T.what, [T.name(nm), T.addr(ad), T.bye]); if (i < 0 || i === 2) return;
    if (i === 1) { if (S.addr) return void await tell("presser", T.have, "no"); if (!wallet.spend(ad)) return void await tell("presser", T.poor, "shrug"); S.addr = { t: S.t }; S.owes = 0; saveSoon(); note("addr", {}); emit("weave:paper", { kind: "addr", phase: "buy" }); await tell("presser", T.addrOk, "give"); return; }
    if (S.name) return void await tell("presser", T.have.replace("addresses", "names").replace("address", "name"), "no"); const list = R.NAMES, j = await ask("presser", `${T.which} ${T.plain}`, list.map(n => `${n.name}${n.plain && nm ? ` · ${R.T.price.plain} 💰` : ""}`)); if (j < 0) return; const n = list[j], cost = nm ? (n.plain ? R.T.price.plain : nm) : 0;
    if (cost && wallet.coins < cost) return void await tell("presser", T.poor, "shrug"); if (await tell("presser", T.photo, "point") < 0) return; const f = document.createElement("div"); f.style.cssText = "position:fixed;inset:0;background:#fff;z-index:40;pointer-events:none;transition:opacity .5s"; document.body.appendChild(f); tone(1800, 0.05, "square", 0.05, 600); requestAnimationFrame(() => { f.style.opacity = "0"; }); setTimeout(() => f.remove(), 600);
    const q = await pressCard(n.name); if (q == null) return; if (cost && !wallet.spend(cost)) return; S.name = { id: n.id, q, used: 0 }; S.owes = 0; saveSoon(); evidence(`A card that says ${n.name}`, 1); note("card", { id: n.id, q }); emit("weave:paper", { kind: "name", phase: "buy", q }); emit("stat", { id: "falseNames", n: 1 }); await tell("presser", pick(q > 0.72 ? T.good : q > 0.38 ? T.mid : T.bad), "give");
}

// ── the odd ones ──
async function chair() { const T = L.chair; if (await tell("spatz", T.hi, "point") < 0) return; const i = await ask("spatz", T.ask, T.opts); if (i < 0) return; await tell("spatz", [T.sorry, T.nice, T.what][i], ["thanks", "nod", "facepalm"][i]); over("chair", "spatz"); if (i === 0) R.later(S, "chair", 0.6); did("chair", i === 0 ? { trusted: 1 } : i === 2 ? { feared: 1 } : { generous: 1 }); saveSoon(); emit("weave:chair", { how: ["sorry", "nice", "what"][i] }); }
/** The couch is the picture: from the street, a little to its own side, so it, the man on it and Tova are all in it and Lulu stands at the edge (upright: further off). */
let couchOn = false; const C1 = { from: new THREE.Vector3(), look: new THREE.Vector3(), rate: 3.5, fov: 42 };
function couchShot() {
    const c = couchOn && X.props.tova, a = A.tova; if (!c || !a || !a.p) return null; const o = a.p.obj.position, q = c.g.position, fx = Math.sin(c.h), fz = Math.cos(c.h), n = Math.hypot(q.x - o.x, q.z - o.z) || 1, sx = (q.x - o.x) / n, sz = (q.z - o.z) / n, tall = ctx.camera.aspect < 1, b = tall ? 4.5 : 4, k = tall ? 0.95 : 0.6, x = q.x - sx * k, z = q.z - sz * k;
    C1.from.set(x + fx * b + sx * (tall ? 0.5 : 1.3), tall ? 2.2 : 1.6, z + fz * b + sz * (tall ? 0.5 : 1.3)); C1.look.set(x, tall ? 0.35 : 0.62, z); C1.fov = tall ? 60 : 42; return C1;
}
on("boot", () => safe(() => ctx.foot.addFrame(couchShot)));
async function couch() { couchOn = true; try { await couchTalk(); } finally { couchOn = false; } }
async function couchTalk() { const T = L.couch, K = ["kugel", "job", "sit"]; if (await tell("tova", T.hi, "point") < 0) return; const i = await ask("tova", T.ask, T.opts); if (i < 0) return; await tell("tova", T[K[i]], i === 2 ? "sigh" : "clap"); if (i < 2 && A.tova && A.tova.man) A.tova.man.up = 0.01; over("couch", "tova"); R.later(S, "couch", 0.6, K[i]); did("couch", { generous: 1 }); saveSoon(); emit("weave:couch", { how: K[i] }); }
async function again() {
    const T = L.again, k = (S.meet && S.meet.v) || ""; if (await tell("buyer", T.hi, "look") < 0) return; const i = await ask("buyer", T.ask(40), T.opts(40)); if (i < 0) return; if (i === 0 && !wallet.spend(40)) return void await tell("buyer", L.presser.poor, "no"); await tell("buyer", [T.paid, T.lie, T.rude][i], ["clap", "shrug", "point"][i]); over("again", "buyer");
    // (who gets her coins back tells the block: the town forgets a little of what she sold)
    safe(() => { const E = ctx.evil.debug.S, m = i === 0 ? 0.7 : i === 1 ? 1 : 1.15; E.name *= m; if (E.kinds[k] != null) E.kinds[k] *= m; }); if (i === 0) safe(() => ctx.computer.evidence.answered("evil")); did("again", i === 0 ? { generous: 1 } : { crooked: 1 }); saveSoon(); emit("weave:again", { how: ["paid", "lie", "rude"][i], id: k });
}
// ── the man in the mustache ──
async function bait() {
    const id = S.meet.id, T = L.bait; if (await tell("fishel", T.hi[id] || T.hi.truck, "look") < 0) return; const list = [T.opts.bite[id] || T.opts.bite.truck, T.opts.straight, T.opts.lost], i = await ask("fishel", T.ask, list); if (i < 0) return; note("bait", { id, i }); emit("weave:bait", { id, bite: i === 0 });
    if (i === 2) { await tell("fishel", T.lost, "look"); return over(id, "fishel"); }
    if (i === 1) { await tell("fishel", T.straight, "wear"); const w = worst(); await tell("fishel", w ? T.tip(w) : T.tipNone, "nod"); const K = kase(); if (K && w) safe(() => { K.P.items.find(x => x.what === w).w *= 0.7; }); return over(id, "fishel"); }
    const a = A.fishel; if (a && a.hat) { a.hat.removeFromParent(); disposeObj(a.hat); a.hat = null; } tone(300, 0.25, "sawtooth", 0.08, 700); const j = await ask("fishel", T.aha, [T.run, T.quiet].concat(S.flower ? [] : [T.help])); if (j < 0) return;
    if (j === 0) { evidence("Somebody who ran from an ad", 2, true); over(id, "fishel"); const at = A.fishel && A.fishel.at, p = me(), from = p && at ? [10, -10].map(d => ({ x: at.x + Math.cos(at.h) * d, z: at.z - Math.sin(at.h) * d })).sort((m, n) => solid(m.x, m.z) - solid(n.x, n.z) || dist(n, p) - dist(m, p))[0] : null; if (p) safe(() => ctx.foot.startChase(from || { x: p.x + 8, z: p.z + 5 }, { charges: [T.charge] })); return; }          // (the nice policeman, up the block: she has a head start)
    if (j === 1) { evidence("An ad, answered out loud", 3, true); await tell("fishel", T.wrote, "write"); return over(id, "fishel"); }
    const on_ = S.told.pressed && !R.cold(S) ? "presser" : "feivel"; await tell("fishel", T.offer, "give"); const q = await ask("fishel", T.offer2[on_], [T.take, T.noThanks]); if (q !== 0) { evidence("Thought about it", 1, true); await tell("fishel", T.no, "write"); return over(id, "fishel"); }
    S.flower = { on: on_, t: S.t }; over(id, "fishel"); X.pin = ""; pin(on_); emit("weave:flower", { on: on_, phase: "take" }); herSay(L.flower.goal(WHO[on_].name));
}

// ── 🌼 the walk ──
/** Another player on foot beside him: he has an audience, and he talks longer (nobody can spoil it, nothing is sent; her own game sees who stands there). */
export function company(x, z) { if (X.force.pal) return true; const P = safe(() => ctx.mp._debug.peers, null); for (const k in P || {}) { const q = P[k]; if (q && q.onScreen && q.m === 1 && Number.isFinite(q.drawnX) && Math.hypot(q.drawnX - x, q.drawnZ - z) < 6) return true; } return false; }
export const WALK = { pal: 1.4, need: 9, strikes: 3, speed: 0.85, tell: 0.6, look: [1.0, 1.5] };
function daisy() { const k = new Kit(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; k.ball(0.034, "#FFFFFF", Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0, { sz: 0.35, m: "glow" }, 8); } k.ball(0.034, "#FFC107", 0, 0, 0.012, { sz: 0.6 }, 10); k.cyl(0.007, 0.007, 0.09, "#558B2F", 0, -0.09, -0.01, {}, 6); return k.build("ListeningDaisy"); }
const RAY = new THREE.Raycaster(), solidMesh = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible && !o.userData.costume;
/** Which way along the sidewalk there is room to stroll, signposts and all (looked for once, before they start): { ux, uz, len }. The lens walks ahead of them: it needs its share too. */
export function stretch(p, fx, fz) {
    const list = []; ctx.scene.traverseVisible(o => { if (!solidMesh(o) || !o.geometry) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere; if (!b) return; const c = b.center.clone().applyMatrix4(o.matrixWorld), r = b.radius * o.matrixWorld.getMaxScaleOnAxis(); if (Math.hypot(c.x - p.x, c.z - p.z) - r < 27) list.push(o); });
    let b = { ux: fz, uz: -fx, len: 0 }; const mine = new Set(); for (const k in A) if (A[k].p) A[k].p.obj.traverse(o => mine.add(o)); if (ctx.foot.person) ctx.foot.person.obj.traverse(o => mine.add(o)); const L_ = list.filter(o => !mine.has(o));
    for (const s of [1, -1]) { const ux = fz * s, uz = -fx * s; let l = 0; while (l < 26 && !solid(p.x + ux * (l + 1), p.z + uz * (l + 1)) && !solid(p.x + ux * (l + 1) + fx * 0.8, p.z + uz * (l + 1) + fz * 0.8)) l++;
        for (const side of [-0.3, 0.05, 0.45, 0.86, 1.15]) for (const y of [0.5, 1.25]) { RAY.set(new THREE.Vector3(p.x + fx * side + ux * 0.3, y, p.z + fz * side + uz * 0.3), new THREE.Vector3(ux, 0, uz)); RAY.far = l; const h = RAY.intersectObjects(L_, false)[0]; if (h) l = Math.min(l, h.distance); } l = Math.max(0, l - 3.6); if (l > b.len) b = { ux, uz, len: l }; } return b;
}
/** Beside him: hold = the flower leans in, let go when he looks. → "heard" | "caught" | "left" */
export function stroll(who) {
    return new Promise(done => {
        const a = A[who]; if (!a || !a.p || X.sc) return done("left"); const p = a.p, h0 = a.at.h, fx = Math.sin(h0), fz = Math.cos(h0), from = { x: a.at.x, z: a.at.z }, way = stretch(from, fx, fz), fl = daisy(), D = drag(), up = new THREE.Vector3(), aim = new THREE.Vector3(), T = L.flower; ctx.scene.add(fl); a.with = true;
        const st = X.sc = { t: 0, d: 0, dir: 1, ph: "talk", left: 1.6, heard: 0, strikes: 0, say: 0, n: 0, lean: 0, end: 0, how: "" }; X.st = st; if (ctx.cam.blend) ctx.cam.blend(0.7);
        const quit = v => { D.off(); H.prompt(""); disposeObj(fl); X.sc = null; a.with = false; a.at.x = p.obj.position.x; a.at.z = p.obj.position.z; if (v === "left" && way.len > 1) a.walk = { to: from, speed: 1.5 }; note("walk", { who, how: v, heard: +st.heard.toFixed(1), strikes: st.strikes }); done(v); };
        const step = (dt, P, Fo) => {
            st.t += dt; const max = way.len, v = max > 2 && !st.end ? WALK.speed : 0; st.d += v * st.dir * dt; if (st.d > max) { st.d = max; st.dir = -1; } if (st.d < 0) { st.d = 0; st.dir = 1; }
            const hx = from.x + way.ux * st.d, hz = from.z + way.uz * st.d, yaw = Math.atan2(way.ux * st.dir, way.uz * st.dir), her = { x: hx + fx * 0.86, z: hz + fz * 0.86 }; a.at.x = hx; a.at.z = hz; p.obj.position.set(hx, 0.02, hz); const lookH = st.ph === "look" ? Math.atan2(her.x - hx, her.z - hz) : yaw, dy = Math.atan2(Math.sin(lookH - p.obj.rotation.y), Math.cos(lookH - p.obj.rotation.y)); p.obj.rotation.y += dy * Math.min(1, dt * 9);
            Fo.pos.x = her.x; Fo.pos.z = her.z; Fo.vel.set(0, 0, 0); if (Fo.lulu) { Fo.lulu.obj.position.set(her.x, 0.04, her.z); Fo.lulu.obj.rotation.y = yaw + (v ? 0 : Math.atan2(Math.sin(Math.atan2(hx - her.x, hz - her.z) - yaw), Math.cos(Math.atan2(hx - her.x, hz - her.z) - yaw)) * 0.8); Fo.lulu.update(dt, { walk: v ? 1.3 : 0 }); }
            const hold = !st.end && st.t > 0.6 && (D.held || !!input.interactHeld || !!X.force.hold); st.lean += ((hold ? 1 : 0) - st.lean) * Math.min(1, dt * 8);
            if (P && P.back) { quit("left"); return false; } if (st.end) { st.end += dt; if (st.end > 1.8) { quit(st.how); return false; } }
            else {
                st.left -= dt; if (st.ph === "talk") { if ((st.say -= dt) <= 0) { const LL = T.lines[who]; safe(() => ctx.foot.say(p.obj, LL[st.n++ % LL.length], 3.6, { own: true })); st.say = 4; } if (hold) { st.heard += dt; st.tk = (st.tk || 0) - dt; if (st.tk <= 0) { st.tk = 0.4; tone(700 + st.heard * 45, 0.05, "sine", 0.05, 900 + st.heard * 45); } } if (st.left <= 0) { st.ph = "tell"; st.left = WALK.tell; tone(240, 0.14, "triangle", 0.07, 180); safe(() => ctx.foot.say(p.obj, "…", 0.9, { own: true })); } }
                else if (st.ph === "tell") { if (st.left <= 0) { st.ph = "look"; st.left = WALK.look[0] + Math.random() * (WALK.look[1] - WALK.look[0]); } }
                else { if (hold && !st.hit) { st.hit = 1; st.strikes++; tone(170, 0.3, "sawtooth", 0.07, 90); rumble(0.4, 0.3, 160); safe(() => ctx.foot.say(p.obj, pick(T.peek), 1.8, { own: true })); if (st.strikes >= WALK.strikes) { st.how = "caught"; st.end = 0.001; safe(() => ctx.foot.say(p.obj, T.caught, 3, { own: true })); } } if (st.left <= 0) { st.ph = "talk"; st.hit = 0; const pal = company(hx, hz); st.left = R.beat(S, Math.random()) * (pal ? WALK.pal : 1); if (pal && !st.pal) { st.pal = 1; safe(() => ctx.foot.say(p.obj, pick(T.pal), 3.4, { own: true })); st.say = 3.6; note("company", { who }); } st.say = Math.min(st.say, 0.2); } }
                if (st.heard >= WALK.need && !st.end) { st.how = "heard"; st.end = 0.001; tone(1200, 0.05, "square", 0.06); tone(900, 0.05, "square", 0.06, 0, 0.09); safe(() => ctx.foot.say(p.obj, T.done, 3, { own: true })); }
            }
            p.update(dt, { walk: v, talk: st.ph === "talk" && !st.end }); const u = Math.min(1, st.heard / WALK.need), side = 0.24, bx = her.x - fx * (0.1 + st.lean * 0.3) + way.ux * st.dir * side, bz = her.z - fz * (0.1 + st.lean * 0.3) + way.uz * st.dir * side; fl.position.set(bx, 1.24 + st.lean * 0.12, bz); fl.rotation.set(0, yaw, 0); fl.rotateZ((fx * way.uz - fz * way.ux) * st.dir * st.lean * 0.9); fl.scale.setScalar((0.95 + u * 1.15) * (1 + (hold && st.ph === "talk" ? Math.sin(st.t * 14) * 0.05 : 0)));
            H.prompt(st.end ? "" : st.ph === "talk" ? `${glyph("interact")} ${T.hold}` : T.let); return true;
        };
        const ok = ctx.foot.script({ hand: true, handWord: "LEAN", update(dt, P, Fo) { if (P && P.interact) P.interact = false; return step(dt, P, Fo); },
            camera(dt) { const tall = ctx.camera.aspect < 1, q = p.obj.position, k = st.dir, b = tall ? 3.5 : 2.9; up.set(q.x + way.ux * k * b + fx * 1.15, 1.72, q.z + way.uz * k * b + fz * 1.15); aim.set(q.x + fx * 0.45, tall ? 1.08 : 1.2, q.z + fz * 0.45); ctx.cam.cinematic(up, aim, dt, 4, tall ? 54 : 44, { see: aim }); return true; },
            abort() { if (X.sc === st) quit("left"); } });
        if (!ok) quit("left");
    });
}
async function flower(who) {
    const T = L.flower, i = await ask(who, T.menu(WHO[who].name), [T.walk, T.tell, T.not]); if (i < 0 || i === 2) return;
    if (i === 1) { const bad = R.warned(S, roll()); R.later(S, "tape", 0.25, bad ? "heard" : "kugel"); saveSoon(); emit("weave:flower", { on: who, phase: "told" }); did("told", { trusted: 1 }); for (const t of T.said[who]) if (await tell(who, t, "nod") < 0) return; X.gone[who] = 1; return; }
    const how = await stroll(who); if (how === "left") return; if (how === "caught") { S.flower = null; S.cold = S.t + R.T.cold; evidence("A flower that was no help", 2, true); saveSoon(); R.later(S, "street", 0.3); X.gone[who] = 1; emit("weave:flower", { on: who, phase: "caught" }); did("flower", { crooked: -1 }); return; }
    /* the folder goes in the shredder: nothing is left to ask about */ const K = kase(); if (K) safe(() => { K.P.items = []; K.E.shut(K.P); }); R.heard(S); R.later(S, "clip", 0.12); R.later(S, "street", 0.5); X.gone[who] = 1; saveSoon(); emit("weave:flower", { on: who, phase: "heard" }); emit("stat", { id: "flowersWorn", n: 1 }); did("flower", { trusted: -1 });
    leftTown(who);
}
/** He had to leave town in a hurry (features/gone): a cart in Israel, a mustache, a sillier name, until the street has forgotten the flower. */
function leftTown(who) { const G = L.gone[who], w = WHO[who]; safe(() => ctx.gone.add({ id: "weave:" + who, name: w.name, key: w.key, colors: w.colors, by: "weave", why: G.why, place: G.place, newName: G.newName, job: G.job, first: G.first, again: G.again, keep: true })); }
const SCENE = { presser, chair, couch, again };
export async function talk(who) {
    if (X.busy || X.sc || !A[who]) return; X.busy = true; A[who].talking = true;
    try { if (S.flower && S.flower.on === who) await flower(who); else if (who === "fishel") { if (S.meet) await bait(); } else if (who === "presser") await presser(); else if (S.meet && SCENE[S.meet.id]) await SCENE[S.meet.id](); } catch (e) { oops("talk " + who, e); } finally { X.busy = false; if (A[who]) A[who].talking = false; }
}
/** The street has forgotten: whoever left over it is home again. */
function home() { if (!R.cold(S)) for (const r of safe(() => ctx.gone.all("weave"), [])) safe(() => ctx.gone.back(r.id, "home")); }
let t = 0; hook("hud", dt => { if ((t -= dt || 0.016) > 0) return; t = 0.5; try { people(); home(); } catch (e) { oops("people", e); } });
on("town:leave", () => { uncart(); for (const k in X.props) unprop(k); for (const k in A) unsit(A[k]); }); on("title", () => { uncart(); for (const k in X.props) unprop(k); });
// (golden rule 11: whoever stands near her sees somebody there too, not Lulu talking to the air)
on("boot", () => { for (const m of ["npcMan", "npcWoman"]) safe(() => ctx.mp.showMine(m === "npcMan" ? "weave_man" : "weave_woman", { model: m, colors: WHO[m === "npcMan" ? "presser" : "tova"].colors, source: () => Object.keys(A).filter(k => WHO[k].key === m && A[k].p).slice(0, 1).map(k => { const o = A[k].p.obj; return { x: o.position.x, z: o.position.z, h: o.rotation.y }; }) })); });
on("boot", () => { for (const k of Object.keys(WHO)) safe(() => ctx.foot.addSpot({ id: "weave:" + k, get r() { return overCar(2.2); }, first: true, short: "TALK", pos: () => (A[k] && A[k].p && !X.busy && !X.sc && !X.gone[k] && !ctx.dialogOpen && onFoot() && !hunted() && inTown() ? A[k].p.obj.position : null), label: () => L.label(WHO[k].name), act: () => { talk(k); return true; } })); });
export const streetDebug = { A, X, F, company, leftTown, home, talk, people, wanted, pressCard, stroll, stretch, WALK, PRESS, wait, letter };
