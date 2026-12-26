// features/rental/lot.js — 🚗 SHUKI'S LOT (roadmap 110 part 15): a container, a rope of flags and THE car. Renting it (a deposit, the insurance that covers everything
// except the car), walking round it to photograph the forty-one scratches (played: the pictures are what saves her later), and the desk when she's back: the milk's
// buyers, scratch forty-two, and six ways to deal with him.
import * as THREE from "three";
import { ctx, emit, css } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { models, cloneWithColors } from "../../models.js";
import { input } from "../../input.js";
import { tone } from "../interiors/fx.js";
import * as H from "../../hud.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { KINDS, carGeo } from "../sherut/outside.js";
import { S as K101 } from "../km101/state.js";
import { ROOM, SHUKI, LOT, MILKRUN, CAR } from "./data.js";
import { RENT, GAS, sell, thirst, bagPrice } from "./rules.js";
import { paint, scratchMesh, spots } from "./look.js";
import { S, X } from "./state.js";

SHARED[ROOM] = () => (S.out ? null : "shuki");       // (one lot for everybody; with her own car on it, it's her business)
const as = rt => ({ emoji: SHUKI.emoji, color: SHUKI.color, person: rt.byId.shuki });
export const CARAT = { x: 0, z: 0.4, ry: 0.5 };
/** Shuki's car as a thing that stands somewhere (his lot, Kilometer 101): the model in his paint, nobody at the wheel, its scratches. → a Group */
export function parkedCar(set, hits = 0) {
    const g = new THREE.Group(), m = cloneWithColors(models.lulu, CAR.paint); paint(m, CAR.paint, o => set.own(o)); m.traverse(o => { if (o.name === "Driver" || /^Hair_/.test(o.name)) o.visible = false; }); g.add(m, scratchMesh(set, m, 41 + Math.min(20, hits))); g.userData.model = m; set.add(g); return g;
}
css("rentalCam", `#rdCam { position: fixed; inset: 0; z-index: 30; pointer-events: none; opacity: 0; transition: opacity .25s; } #rdCam.on { opacity: 1; } #rdCam i { position: absolute; width: 34px; height: 34px; border: 4px solid #fff; filter: drop-shadow(0 2px 0 rgba(43,27,46,.5)); } #rdCam .f { position: absolute; left: 50%; top: 46%; width: min(46vw, 46vh); height: min(46vw, 46vh); transform: translate(-50%, -50%); } #rdCam i:nth-child(1) { left: 0; top: 0; border-right: 0; border-bottom: 0; border-radius: 9px 0 0 0; } #rdCam i:nth-child(2) { right: 0; top: 0; border-left: 0; border-bottom: 0; border-radius: 0 9px 0 0; } #rdCam i:nth-child(3) { left: 0; bottom: 0; border-right: 0; border-top: 0; border-radius: 0 0 0 9px; } #rdCam i:nth-child(4) { right: 0; bottom: 0; border-left: 0; border-top: 0; border-radius: 0 0 9px 0; }
#rdCam .n { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); background: rgba(29,21,48,.82); color: #fff; border-radius: 999px; padding: 6px 16px; font: 800 19px var(--font, Fredoka, Arial, sans-serif); } #rdCam .w { position: absolute; inset: 0; background: #fff; opacity: 0; } @media (orientation: portrait) { #rdCam .n { top: calc(env(safe-area-inset-top, 0px) + 74px); } }`);
const cam = document.createElement("div"); cam.id = "rdCam"; cam.innerHTML = `<div class="w"></div><div class="f"><i></i><i></i><i></i><i></i></div><div class="n"></div>`; document.body.appendChild(cam);

function build(rt) {
    const d = rt.data, set = rt.set, low = !!(ctx.gfx && ctx.gfx.tier === "low"), O = S.out; X.rt = rt; rt.root.visible = false; { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    set.sun.position.set(-10, 20, 14); const A = new Parts(), G = new Parts(), flat = (w, h, x, y, z, c) => { const o = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 1 }))); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; rt.add(o); };
    flat(300, 300, 0, -0.03, 0, "#B9B39A"); flat(26, 20, 0, -0.01, 0, "#A79C84"); flat(300, 8, 0, -0.005, 17, "#5C5E62"); A.box(300, 0.012, 0.14, 0, 0.006, 13.6, "#EFEFEA"); for (let i = -12; i < 12; i++) A.box(3, 0.012, 0.14, i * 9, 0.006, 17, "#EFEFEA");
    // the office: a container with a window, a desk in front under an umbrella, the wall of debts
    A.box(8, 2.7, 2.8, 0, 1.35, -7.6, "#D98A3A"); for (let i = 0; i < 20; i++) A.box(0.12, 2.6, 0.06, -3.9 + i * 0.41, 1.35, -6.18, "#C47A2E"); A.box(1.7, 1.2, 0.12, -2.2, 1.6, -6.15, "#33434D"); A.box(1.05, 2.05, 0.12, 2.6, 1.03, -6.15, "#F4EAD0"); A.box(6.4, 0.95, 0.12, 0, 3.25, -6.2, "#B0352A");
    A.box(1.9, 0.07, 0.8, -4.2, 0.78, -3.6, "#8A5D38"); for (const x of [-5, -3.4]) A.box(0.07, 0.76, 0.7, x, 0.38, -3.6, "#6B6F72"); A.box(0.3, 0.2, 0.22, -4.7, 0.92, -3.6, "#4A4D50"); A.box(0.34, 0.02, 0.44, -3.9, 0.83, -3.5, "#F4F0E2"); A.cyl(0.04, 0.05, 2.5, -4.2, 1.25, -4.1, "#EDE2C4", 6); A.cone(1.6, 0.5, -4.2, 2.6, -4.1, "#4E8C96", 9); rt.cols.push({ id: "desk", x0: -5.3, x1: -3.1, z0: -4.2, z1: -3.1, on: true }, { id: "office", x0: -4.2, x1: 4.2, z0: -9.2, z1: -6, on: true });
    { // (the rope of flags swings in the wind, between its two poles: the lot's one thing that moves)
        const F = new Parts(), rope = d.rope = new THREE.Group(); rope.name = "FlagRope"; rope.position.set(0, 4.1, 7.6); rt.add(rope);
        for (let i = 0; i < 17; i++) { const u = i / 16; F.box(0.44, 0.32, 0.03, -11 + u * 22, -Math.sin(u * Math.PI) * 0.8, 0, ["#E8B93A", "#4E8C96", "#B0503C", "#EDE2C4"][i % 4]); }
        for (let i = 0; i < 16; i++) { const X0 = -11 + i / 16 * 22, sag = k => 0.17 - Math.sin(k / 16 * Math.PI) * 0.8, dy = sag(i + 1) - sag(i); F.box(Math.hypot(1.375, dy) + 0.02, 0.03, 0.03, X0 + 0.6875, sag(i) + dy / 2, 0, "#4A4440", { rz: Math.atan2(dy, 1.375) }); }    // (the rope itself, pole to pole: without it the flags hung in the air)
        for (const m of F.build(rope, mats())) rt.own(m.geometry); }
    for (const x of [-11, 11]) { A.cyl(0.07, 0.09, 4.3, x, 2.15, 7.6, "#8E9396", 6); A.cyl(0.07, 0.09, 1.1, x, 0.55, -8, "#8E9396", 6); } for (const x of [-11, 11]) A.box(0.06, 1.1, 15.4, x, 0.75, -0.2, "#9FA6A6");
    // the cars that are worse: no wheels, no doors, a tree growing in one
    for (const [x, z, r, c, t] of [[-8.4, 1.2, 0.3, "#8FA0A8", 0], [8, -3.6, -0.4, "#A8503C", 1], [8.6, 3.4, 2.6, "#7A8C4A", 0]]) { A.box(1.8, 0.62, 4.2, x, 0.5, z, c, { ry: r }); A.box(1.5, 0.5, 2.0, x, 1.02, z, "#2B363C", { ry: r }); for (const [q, w] of [[-0.7, -1.3], [0.7, -1.3], [-0.7, 1.3], [0.7, 1.3]]) A.box(0.35, 0.24, 0.35, x + q * Math.cos(r) + w * Math.sin(r), 0.12, z - q * Math.sin(r) + w * Math.cos(r), "#B9AF93"); if (t) { A.cyl(0.09, 0.12, 2.2, x, 1.9, z, "#7A5A3A", 6); A.sphere(1.1, x, 3.3, z, "#5D8F47", { sy: 0.8 }); } rt.cols.push({ id: "wreck" + x, x0: x - 1.4, x1: x + 1.4, z0: z - 2, z1: z + 2, on: true }); }
    const put = (id, x, z, s, ry) => { const B = new Parts(); KINDS[id].make(B); for (const g of Object.values(B.lists).flat()) { g.scale(s, s, s); g.rotateY(ry); g.translate(x, -0.03, z); (A.lists.solid = A.lists.solid || []).push(g); } }; for (const [id, x, z, s, r] of [["block", -26, -24, 1.1, 0], ["block", -8, -28, 1.2, 0], ["block", 12, -26, 1, 0], ["block", 30, -22, 1.2, -0.3], ["palm", -13, 9.5, 1, 0], ["palm", 13, 9.5, 1.1, 1], ["ficus", -14, -4, 1, 0], ["ficus", 14.5, -5, 1.1, 0], ["block", -30, 32, 1, Math.PI], ["block", -8, 34, 1.2, Math.PI], ["block", 14, 32, 1.1, Math.PI], ["orchard", 34, 27, 1.2, 0]].slice(0, low ? 9 : 12)) put(id, x, z, s, r);
    G.box(1.2, 0.08, 0.05, 2.6, 2.25, -6.1, "#FFD58A"); for (const m of A.build(rt.set.scene, mats()).concat(G.build(rt.set.scene, mats()))) rt.own(m.geometry);
    const sign = (t, w, h, x, y, z, ry, bg, fg) => { const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 512, c.height); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; t.forEach((q, i) => { const s = Math.min(c.height / t.length * 0.78, 70); g.font = `800 ${s}px Fredoka, Arial, sans-serif`; g.fillText(q, 256, c.height * (i + 0.5) / t.length, 480); }); const tx = rt.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }))); m.position.set(x, y, z); m.rotation.y = ry; rt.add(m); };
    sign(["השכרת רכב שוקי", LOT.title], 6.2, 0.9, 0, 3.25, -6.12, 0, "#B0352A", "#FFF3D6"); sign(["PLEASE DON'T SLAM", "PLEASE DON'T CLOSE"], 1.5, 0.6, 0.5, 1.75, -6.11, 0, "#F6D34B", "#2A2A2A");
    if (!O || O.at === "lot") { d.car = parkedCar(rt.set, O ? O.hits : 0); d.car.position.set(CARAT.x, 0, CARAT.z); d.car.rotation.y = CARAT.ry; rt.cols.push({ id: "car", x0: -1.6, x1: 1.8, z0: -1.9, z1: 2.7, on: true }); }
    rt.bounds = { x0: -10.4, x1: 10.4, z0: -9, z1: 9.6 };
    rt.person("shuki", SHUKI.key, { x: -4.2, z: -4.7, ry: 0 }, { name: SHUKI.name, colors: SHUKI.colors, collide: false });
    if (O && O.bags) [["npcWoman", { Top: "#6A3B7A", Bottom: "#3F5A4A", Hair: "#8A5A3A" }], ["npcMan", { Top: "#F7F7F2", Bottom: "#1F2A2E", Hair: "#BDBDBD" }], ["npcMan", { Top: "#4E7CA1", Bottom: "#3A3A44", Hair: "#5D4037" }]].forEach(([k, c], i) => rt.person("buyer" + i, k, { x: 3 + i * 0.95, z: 3.4 - i * 0.6, ry: -1.9 }, { name: MILKRUN.buyers, colors: c, collide: false }));
    rt.hot({ id: "shuki", x: -4.2, z: -2.7, r: 1.8, who: "shuki", label: () => (S.out ? (S.out.gone ? LOT.outRow : LOT.keysRow) : "🚗 Rent a car"), action: r => (S.out ? (S.out.gone ? desk(r) : go(r)) : rent(r)) });
    rt.hot({ id: "key", x: 1.6, z: 2.6, r: 1.7, label: LOT.keysRow, enabled: () => !!S.out && !S.out.gone, action: go });
    rt.hot({ id: "door", x: 0, z: 8.6, r: 1.8, label: "🚐 " + LOT.door, action: out }); rt.askLeave = async () => { if (!rt.busy) { rt.busy = true; try { await out(rt); } finally { rt.busy = false; } } };
    rt.lulu.obj.position.set(O ? 2.6 : 0.5, 0, O ? 1.2 : 7); rt.lulu.obj.rotation.y = Math.PI + (O ? 0.6 : 0.1); if (O && O.gone) rt.wait(0.9).then(() => { if (!rt.disposed && !rt.busy) { rt.busy = true; back(rt).finally(() => { rt.busy = false; }); } }); else rt.wait(1.4).then(() => { if (!rt.disposed && !rt.busy) rt.bubble(LOT.hello[S.n ? 1 : 0], rt.byId.shuki.p.obj, 3.4); });
    void carGeo;
}
async function out(rt) { if (S.out && S.out.gone) { if (!(await resting(rt))) return desk(rt); if (!rt.disposed) { X.leave = "rest"; rt.leave(); } return; } if (S.out) { const i = await rt.choose(SHUKI.name, "You've got my key in your hand.", [LOT.keysRow, "Give the key back"], as(rt)); if (rt.disposed || i < 0) return; if (i === 0) return go(rt); refund(rt, S.out.dep); S.out = null; saveSoon(); } X.leave = "city"; rt.leave(); }
const resting = async rt => { if (!(ctx.sherut && ctx.sherut.rest && ctx.sherut.rest())) return false; await rt.say(SHUKI.name, "Not today. Today nobody drives and nobody pays. Come, sit. After the stars.", as(rt)); return true; };
async function go(rt) { if (await resting(rt)) return; S.out.gone = true; saveSoon(); X.leave = "drive"; rt.leave(); }
function refund(rt, n) { if (n > 0) { wallet.add(n); H.toast(`+${n} 💰`, "gold"); tone(880, 0.12, "triangle", 0.08); } }

async function rent(rt) {
    if (await resting(rt)) return;
    const P = as(rt), n = SHUKI.name; for (;;) { const i = await rt.choose(n, LOT.hello[S.n ? 1 : 0], LOT.rows(RENT.price, RENT.deposit), P); if (rt.disposed || i < 0 || i === 2) return; if (i === 0) break; await rt.say(n, LOT.wrong[(rt.data.w = (rt.data.w | 0) + 1) % 3], P); if (rt.disposed) return; }
    if (wallet.coins < RENT.price + RENT.deposit) return rt.say(n, LOT.broke, P); rt.pay(RENT.price + RENT.deposit);
    const O = { s: 8, dir: 1, gas: GAS.start, hits: 0, cam: 0, ins: false, dep: RENT.deposit, photos: [], crates: 0, bags: 0, cold: 0, mirror: 0, at: "lot", gone: false, t: Date.now() }; S.out = O; S.n++; saveSoon();
    const j = await rt.choose(n, LOT.insure, LOT.insureRows(RENT.insurance), P); if (rt.disposed) return; if (j === 0 && rt.pay(RENT.insurance)) { O.ins = true; saveSoon(); } await rt.say(n, O.ins ? LOT.insured : LOT.notInsured, P); if (rt.disposed) return;
    const k = await rt.choose(n, LOT.scratches, LOT.photoRows, P); if (rt.disposed) return; if (k === 0) { await shoot(rt); if (rt.disposed) return; await rt.say(n, LOT.photoDone(O.photos.length), P); } else await rt.say(n, LOT.trust, P); if (rt.disposed) return; await rt.say(n, LOT.keys, P); emit("rental:out", { ins: O.ins, photos: O.photos.length }); if (!rt.disposed) go(rt);
}
/** Round the car with her phone: the stick walks her round it (and up and down), ✋ takes what's inside the frame. */
export function shoot(rt, secs = 34) {
    const d = rt.data, O = S.out, L = spots(d.car.userData.model).slice(0, 41), c = rt.set.camera, V = new THREE.Vector3(), N = new THREE.Vector3(), got = new Set(O.photos), nEl = cam.querySelector(".n"), w = cam.querySelector(".w"); let a = 0.6, y = 1.25, r = 3.1, t = secs, shots = 0; cam.classList.add("on"); rt.lulu.obj.visible = false; H.roomSignHide && H.roomSignHide(); d.car.updateMatrixWorld(true);
    const at = () => { c.position.set(CARAT.x + Math.sin(a) * r * 1.0, y, CARAT.z + Math.cos(a) * r * 1.25); c.lookAt(CARAT.x + Math.sin(a) * 0.5, 0.72, CARAT.z + Math.cos(a) * 0.9); const f = c.aspect < 1 ? 58 : 46; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } return true; }; rt.camFn = at;
    return rt.runMode({ up: "ENOUGH", tap: true, prompt: () => LOT.photoHow,
        update(q, dt, P) {
            t -= dt; a += (input.moveX || 0) * dt * 1.25 + (input.lookDX || 0) * 2.2; y = Math.max(0.5, Math.min(2.3, y + (input.moveY || 0) * dt * 1.1)); nEl.textContent = `${got.size} of 41 · ${Math.max(0, Math.ceil(t))}`; if (P.back || t <= 0) return true;
            if (P.interact || P.confirm) { shots++; let n = 0; const half = Math.min(innerWidth, innerHeight) * 0.23, m = d.car.children[0].matrixWorld; L.forEach((s, i) => { if (got.has(i)) return; V.copy(s.p).applyMatrix4(m); N.copy(s.n).transformDirection(m); if (N.dot(E.copy(c.position).sub(V).normalize()) < 0.3) return; V.project(c); if (Math.abs(V.x * innerWidth / 2) < half && Math.abs((-V.y * 0.5 + 0.5) * innerHeight - innerHeight * 0.46) < half) { got.add(i); n++; } }); w.style.transition = "none"; w.style.opacity = 0.85; void w.offsetWidth; w.style.transition = "opacity .35s"; w.style.opacity = 0; tone(1900, 0.04, "square", 0.04); if (n) tone(880, 0.1, "triangle", 0.06); if (got.size >= 41) return true; }
            return false;
        }, stop() { O.photos = [...got]; saveSoon(); cam.classList.remove("on"); rt.camFn = null; rt.lulu.obj.visible = true; } });
}
const E = new THREE.Vector3();

// ── she's back ──
/** The milk first (it's getting warm), then the desk. */
export async function back(rt) {
    const O = S.out, P = as(rt), n = SHUKI.name; if (O.crates) {
        const now = playT(); S.q = thirst(S.q, now - S.qT); S.qT = now; const all = O.crates * 12, r = sell(O.bags, O.cold, S.q), low = bagPrice(S.q) < 4.6, bags = O.bags, cold = O.cold; O.crates = O.bags = 0; O.cold = 0; if (r.coins > 0) { S.q = r.q; wallet.add(r.coins); H.toast(`+${r.coins} 💰`, "gold"); S.runs++; S.best = Math.max(S.best, r.coins); saveSoon(); for (const f of [523, 659, 784]) { tone(f, 0.12, "triangle", 0.07); await rt.wait(0.1); } }
        emit("rental:milk", { bags, of: all, coins: r.coins, cold }); const who = rt.byId.buyer1; const line = !bags ? MILKRUN.none : bags < all * 0.6 ? MILKRUN.soldFew(bags) : MILKRUN.sold(bags, r.coins); saveSoon(); await rt.say("Lulu", line, { emoji: "🥛" }); if (rt.disposed) return; if (low && who) { await rt.say(MILKRUN.buyers, MILKRUN.tired, { emoji: "🥛", person: who }); if (rt.disposed) return; }
        const i = await rt.choose(n, LOT.out, ["Give the car back", "I'm going again"], P); if (rt.disposed) return; if (i === 1) { O.at = "lot"; O.s = 8; O.dir = 1; return go(rt); }
    } else { await rt.say(n, LOT.out, P); if (rt.disposed) return; }
    return desk(rt);
}
export const playT = () => (ctx.guys && ctx.guys.debug && ctx.guys.debug.S && ctx.guys.debug.S.t) || Date.now() / 1000;
/** Shuki finds scratch forty-two. What she did at the start, whom she knows and what she brought decide what it costs. */
export async function desk(rt) {
    const O = S.out, P = as(rt), n = SHUKI.name; if (!O || rt.data.desk || await resting(rt)) return; rt.data.desk = true; let dep = O.dep, k = O.scr; if (k == null) { k = O.scr = Math.floor(Math.random() * 41); saveSoon(); }
    const seen = O.photos.includes(k), rows = [], add = (id, t) => rows.push({ id, t }); if (O.photos.length) add("photo", LOT.deskRows.photo); add("argue", LOT.deskRows.noPhoto); if (K101.milk) add("milk", LOT.deskRows.milk); if (ctx.guys && ctx.guys.on && ctx.guys.drop) add("favor", LOT.deskRows.favor); if (O.camel) add("camel", LOT.deskRows.camel); add("pay", LOT.deskRows.pay(RENT.scratch42));
    let ok = false; for (let guard = 0; guard < 6 && !ok; guard++) {
        const i = await rt.choose(n, LOT.desk(42 + S.wall % 7), rows.map(r => r.t), P); if (rt.disposed) return; const r = rows[Math.max(0, i)] || rows[rows.length - 1];
        if (r.id === "photo") { if (seen) { await rt.say(n, LOT.photo, P); ok = "photo"; } else { rows.splice(rows.indexOf(r), 1); await rt.say(n, `That's scratch ${(O.photos[0] || 0) + 1}. A classic. I'm talking about scratch ${k + 1}. Where's scratch ${k + 1}? You don't HAVE scratch ${k + 1}.`, P); } }
        else if (r.id === "argue") { const q = LOT.argue[(k + (rt.data.argued | 0)) % 4]; rt.data.argued = (rt.data.argued | 0) + 1; await rt.say(n, q[0], P); if (q[1]) ok = "argue"; else rows.splice(rows.indexOf(r), 1); }
        else if (r.id === "milk") { K101.milk--; await rt.say(n, LOT.milk, P); ok = "milk"; } else if (r.id === "camel") { await rt.say(n, O.ins ? LOT.camel : LOT.camelNo, P); if (O.ins) ok = "camel"; else rows.splice(rows.indexOf(r), 1); }
        else if (r.id === "favor") { const q = await ctx.guys.drop("rental", { name: n, emoji: SHUKI.emoji, person: rt.byId.shuki }); if (q && q.ok) ok = "favor"; else rows.splice(rows.indexOf(r), 1); } else { dep -= RENT.scratch42; S.wall++; ok = "pay"; } if (rt.disposed) return;
    }
    const own = O.ins ? Math.max(0, O.hits - (O.camel | 0)) : O.hits; if (own) { dep -= own * RENT.hit; await rt.say(n, LOT.hits(own, own * RENT.hit), P); } else await rt.say(n, LOT.noHits, P); if (rt.disposed) return; if (O.cam) { dep -= RENT.photo * O.cam; await rt.say(n, LOT.camera(RENT.photo * O.cam), P); if (rt.disposed) return; } if (O.mirror) { await rt.say(n, LOT.mirror, P); if (rt.disposed) return; }
    S.out = null; saveSoon();          // (it's settled HERE: the deposit was paid out, and a page closed on his last sentence gave it to her again, every time)
    emit("rental:back", { how: ok, dep: Math.max(0, dep), hits: O.hits, photos: O.photos.length });
    const due = Math.min(Math.max(0, -dep), wallet.coins | 0); if (dep > 0) { refund(rt, dep); await rt.say(n, LOT.back(dep), P); } else { if (due) wallet.spend(due); await rt.say(n, dep === 0 || due >= -dep ? LOT.backNone : LOT.owe, P); }
    if (rt.disposed) return; rt.data.desk = false; for (const q of rt.people) if (/^buyer/.test(q.id)) q.p.obj.visible = false;
}
defineInterior({
    id: ROOM, name: "Shuki's lot", short: "the lot", emoji: "🚗", title: "🚗 " + LOT.title, tagline: LOT.tag, model: "homesKit", models: ["npcMan", "npcWoman", "lulu"], music: "../walking.mp3", light: "day", sky: "#8FC6E8", fog: [70, 220], outdoor: true, noWalkOut: true, ceil: 6, cam: { dist: 5.6, height: 2.8 }, walkSpeed: 3.6,
    build(rt) { try { build(rt); } catch (e) { console.error("[rental] lot", e); } }, tick(rt) { const f = rt.data.rope, t = ctx.time; if (f) f.rotation.x = 0.16 + Math.sin(t * 1.7) * 0.13 + Math.sin(t * 4.3) * 0.05; }, dispose(rt) { if (X.rt === rt) X.rt = null; cam.classList.remove("on"); },
});
