// ─────────────────────────────────────────────────────────────────────────
//  features/km101 — 🐪 KILOMETER 101 (roadmap 110 part 14, ci/il-road; plan 3d/docs/next/ci-il-road.md): a tin roof in the desert whose food shames
//  every restaurant. A stop on the sherut's line (ctx.sherut.stop), a room on the interiors engine under the open sky.
//    place.js   what stands there (one merged mesh + the camel's neck, cars on the road)     meal.js   the twenty salads (played)
//    data.js    prices, the salads, everybody's words                                        state.js  what is remembered
//  Here: who is there today, The Milk (a bag: bite, squeeze, don't burst it; one for home), Salim's three glasses, Madam, the way out.
//  Shut on Shabbos + Yom Tov by Israel's clock: the kitchen sleeps; Salim, water, the camel and the van don't. Coins only go out.
//  ctx.km101 { on, go(), shut, S, debug } · events km101:meal · km101:milk · km101:tea · ?km101=0
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { enterRoom } from "../abroad/kit.js";
import { S as AB } from "../abroad/region.js";
import { tone } from "../interiors/fx.js";
import { input } from "../../input.js";
import { sign } from "../wallst/kit.js";
import { Food } from "../dinner/food.js";
import { PEOPLE } from "../sherut/data.js";
import { S as RIDES } from "../sherut/cabin.js";
import { handOver } from "../../core/handover.js";
import { SWITCH, ROOM, ID, NAME, PRICE, WHO, VISITORS, REGULARS, L } from "./data.js";
import { build as place, tick as placeTick, GUESTS, MILK, RUG, VAN, CAMEL, CHAIR } from "./place.js";
import { meal, handTick, beforeLeave } from "./meal.js";
import { S, X } from "./state.js";
import { keepClear } from "../sherut/clear.js";

if (typeof location !== "undefined" && new URLSearchParams(location.search).get("km101") === "0") SWITCH.on = false;
const pick = a => a[Math.floor(Math.random() * a.length)];
export function shut() { if (X.shut == null && ctx.sherut && ctx.sherut.rest) return ctx.sherut.rest(); return X.shut != null ? X.shut : !!(ctx.il && ctx.il.shabbosIL()); }
SHARED[ROOM] = () => "101";
const as = (rt, id) => { const w = WHO[id] || VISITORS[id] || PEOPLE[id]; return { emoji: w.emoji || "💬", color: w.color || w.colors.Top, person: rt.byId[id] }; };

/** Who is passing through this hour: two or three from the cities, two of the sherut's people — the ones who have something to say to her first. */
export function guests(n = 5) {
    const h = Math.floor((ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now()) / 1500e3), mix = (a, s) => a.map((x, i) => [((i + 1) * 7919 + (h + s) * 104729) % 9973, x]).sort((p, q) => p[0] - q[0]).map(q => q[1]);
    const city = mix(Object.keys(VISITORS), 1), line = mix(Object.keys(REGULARS), 2); return [city[0], line[0], city[1], line[1], city[2], line[2]].slice(0, n);
}
function build(rt) {
    const d = rt.data, set = rt.set; d.low = !!(ctx.gfx && ctx.gfx.tier === "low"); d.shot = ""; d.owe = 0; d.chew = 0; X.rt = rt; d.closed = shut();
    rt.root.visible = false; { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    set.sun.position.set(-14, 22, 16); Object.assign(set.sun.shadow.camera, { left: -20, right: 22, top: 20, bottom: -18, far: 70 }); set.sun.shadow.camera.updateProjectionMatrix();
    place(rt); d.food = new Food(rt); rt.bounds = { x0: -16, x1: 18, z0: -11, z1: 17.6 };
    // the people
    const who = (id, at, o = {}) => { const w = WHO[id] || VISITORS[id] || PEOPLE[id]; return rt.person(id, w.key, at, Object.assign({ name: w.name, colors: w.colors, collide: false }, o)); };
    who("moshiko", { x: 0.9, z: -4.0, ry: Math.PI }, { faceLulu: true }); who("mazal", { x: MILK.x - 0.1, z: MILK.z, ry: Math.PI / 2 }); who("salim", { x: RUG.x + 1.1, z: RUG.z + 0.3, ry: -Math.PI / 2 }, { pose: { sit: true }, y: -0.3, faceLulu: false });
    { const s = rt.byId.salim.p.obj, A = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.27, 14, 8, 0, 6.3, 0, 1.75)), rt.own(new THREE.MeshStandardMaterial({ color: "#F3EEE2", roughness: 0.9 }))); A.position.set(0, 1.35, -0.03); s.add(A); const b = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.265, 0.022, 5, 18)), rt.own(new THREE.MeshStandardMaterial({ color: "#23201C" }))); b.rotation.x = Math.PI / 2 - 0.12; b.position.set(0, 1.42, -0.02); s.add(b); d.hat = [A, b]; }
    if (!d.closed) guests(d.low ? 4 : 6).forEach((id, i) => {
        const t = GUESTS[Math.floor(i / 2)], s = i % 2 ? 1 : -1; who(id, { x: t.x + s * 1.03, z: t.z, ry: -s * Math.PI / 2 }, { pose: { sit: true }, faceLulu: false, role: "seat" });
        const old = PEOPLE[id] && RIDES.mem[id]; const h = rt.hot({ id: "g:" + id, x: t.x + s * 1.2, z: t.z + 0.75, r: 1.0, who: id, label: () => "Talk to " + rt.byId[id].name, action: async r => { const w = VISITORS[id], text = h.old || (w ? w.say[(h.n = (h.n | 0) + 1) % w.say.length] : REGULARS[id]); if (h.old) { delete RIDES.mem[id]; saveSoon(); h.old = null; } await r.say(r.byId[id].name, text, as(r, id)); } }); h.old = old || null;
        ["k_cuc", "k_hum", "k_oli", "k_beet"].slice(0, 3).forEach((k, q) => d.food.put("g:" + i + k, { x: t.x + s * 0.42 + (q - 1) * 0.02, y: 0.78, z: t.z + (q - 1) * 0.28, r: 0.1, kind: ["k_cuc", "k_hum", "k_beet", "k_corn", "k_pic", "k_tah"][(i + q) % 6], k: 0.4 + ((i * 3 + q) % 4) * 0.2, rim: "#EADFC2" }));
    });
    if (d.closed) { rt.byId.moshiko.p.obj.position.set(6.2, 0, 1.4); rt.byId.moshiko.p.obj.rotation.y = 2.2; }
    keepClear(rt, ["#kmBelt.on", "#kmGive.on"]);
    // what moves on her table: the ring round the plate she means, a fork, the jug; Moshiko's tray
    const M = o => rt.own(new THREE.MeshStandardMaterial(o)), mesh = (g, m, to = null) => { const o = new THREE.Mesh(rt.own(g), m); (to || rt).add(o); return o; };
    d.ring = mesh(new THREE.TorusGeometry(0.142, 0.012, 6, 26), rt.own(new THREE.MeshBasicMaterial({ color: "#FF4F9A" }))); d.ring.rotation.x = Math.PI / 2; d.ring.visible = false;
    d.fork = new THREE.Group(); const steel = M({ color: "#CFD8DC", metalness: 0.7, roughness: 0.25 }); mesh(new THREE.BoxGeometry(0.012, 0.008, 0.14), steel, d.fork).position.z = 0.05; for (const x of [-0.012, 0, 0.012]) mesh(new THREE.BoxGeometry(0.005, 0.006, 0.05), steel, d.fork).position.set(x, 0, 0.145); d.bit = mesh(new THREE.SphereGeometry(0.028, 8, 6), M({ color: "#fff", roughness: 0.6 }), d.fork); d.bit.position.set(0, 0.012, 0.16); d.fork.visible = false; rt.add(d.fork);
    d.jug = new THREE.Group(); const glass = M({ color: "#F1E37E", transparent: true, opacity: 0.82, roughness: 0.15 }); mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.24, 12), glass, d.jug).position.y = 0.12; const leaf = M({ color: "#3F8E46" }); for (const a of [0, 2, 4]) mesh(new THREE.SphereGeometry(0.03, 6, 4), leaf, d.jug).position.set(Math.cos(a) * 0.035, 0.25, Math.sin(a) * 0.035); d.jug.visible = false; rt.add(d.jug);
    d.tray = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.025, 18), M({ color: "#B5713A", metalness: 0.5, roughness: 0.35 }), d.tray); for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.075, 8, 5), M({ color: ["#C9452F", "#E3C991", "#6FA84A", "#8E2450"][i] }), d.tray).position.set(Math.cos(i * 1.57) * 0.15, 0.03, Math.sin(i * 1.57) * 0.15); d.tray.visible = false; rt.add(d.tray);
    d.bag = new THREE.Group(); d.bag.add(Object.assign(new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.12, 12, 9)), M({ color: "#7A4C30", roughness: 0.3 })), { name: "MilkBag" })); d.bag.visible = false; rt.add(d.bag);
    d.wall = sign(rt, 2.6, 0.95, -5.4, 2.15, -7.27, 0, (g, w, h) => { g.fillStyle = "#7A4A2C"; g.fillRect(0, 0, w, h); g.fillStyle = "#F6EAD0"; g.fillRect(12, 12, w - 24, h - 24); g.fillStyle = "#A8503C"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${h * 0.2}px Fredoka, Arial, sans-serif`; g.fillText(L.wall[0], w / 2, h * 0.24); g.fillStyle = "#2b1b2e"; g.font = `800 ${h * 0.3}px Fredoka, Arial, sans-serif`; g.fillText("LULU", w / 2, h * 0.54); g.font = `600 ${h * 0.13}px Fredoka, Arial, sans-serif`; g.fillText(L.wall[1], w / 2, h * 0.82); }); d.wall.mesh.visible = !!S.all;
    sign(rt, 1.5, 0.95, 6.3, 2.2, -7.27, 0, (g, w, h) => { g.fillStyle = "#2F3B35"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8A5D38"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#FFF6DF"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${h * 0.3}px Fredoka, Arial, sans-serif`; g.fillText(L.board[0], w / 2, h * 0.36); g.fillStyle = "#FFD54F"; g.font = `700 ${h * 0.19}px Fredoka, Arial, sans-serif`; g.fillText(L.board[1], w / 2, h * 0.7); });
    // what she can do
    rt.hot({ id: "sit", x: CHAIR.x - 0.1, z: CHAIR.z + 1.5, r: 1.5, label: "🪑 Sit down", enabled: () => !d.closed && !d.C, action: r => meal(r) });
    rt.hot({ id: "moshiko", x: 0.9, z: -3.1, r: 1.5, who: "moshiko", label: () => (d.closed ? "Talk to Moshiko" : "🍽️ Ask for lunch"), enabled: () => !d.C && Math.hypot(rt.byId.moshiko.p.obj.position.x - 0.9, rt.byId.moshiko.p.obj.position.z + 4) < 1, action: r => meal(r) });
    if (d.closed) rt.hot({ id: "shut", x: 6.2, z: 2.2, r: 1.5, who: "moshiko", label: "Talk to Moshiko", action: r => r.say(WHO.moshiko.name, ctx.il ? ctx.il.restSay(L.shut) : L.shut, as(r, "moshiko")) });
    rt.hot({ id: "milk", x: MILK.x + 1.4, z: MILK.z, r: 1.4, who: "mazal", label: "🥛 Ask for The Milk", enabled: () => !d.closed, action: milk });
    rt.hot({ id: "tea", x: RUG.x - 1.0, z: RUG.z + 0.7, r: 1.6, who: "salim", label: "🫖 Sit with Salim", enabled: () => !d.C, action: tea });
    rt.hot({ id: "camel", x: CAMEL.x - 0.1, z: CAMEL.z + 1.5, r: 1.6, label: "🐪 Say hello to Madam", enabled: () => !d.C, action: hello });
    rt.hot({ id: "door", x: VAN.x + 1.9, z: VAN.z - 1.9, r: 2.2, label: () => (ctx.sherut && ctx.sherut.rest && ctx.sherut.rest() ? "🕯️ THE VAN IS RESTING" : L.van), action: go2 });
    rt.askLeave = async () => { if (d.C || rt.busy) return; rt.busy = true; try { await go2(rt); } finally { rt.busy = false; } };
    rt.lulu.obj.position.set(VAN.x + 3.2, 0, VAN.z - 3.2); rt.lulu.obj.rotation.y = Math.PI * 0.8;
    if (ctx.rental && ctx.rental.dress101) { try { ctx.rental.dress101(rt); } catch (e) { console.error("[km101] rental", e); } }      // (her rental, parked outside)
    // Salim said it already; the guests eat, somebody says something
    rt.every(9, 15, r => { const ids = r.people.filter(q => q.pose.sit && q.id !== "salim").map(q => q.id); if (!ids.length || r.busy) return; const id = pick(ids), w = VISITORS[id]; r.bubble(w ? pick(w.say) : REGULARS[id], r.byId[id].p.obj, 3.2); });
    rt.wait(1.8).then(() => { if (!rt.disposed && !rt.busy) rt.bubble(pick(L.arrive), rt.lulu.obj, 3); });
    // walking people (Moshiko)
    rt.walkNpc = (id, pts, end = null) => new Promise(res => { const q = rt.byId[id]; if (q.walk) q.walk.res(); q.want = null; q.walk = { pts: pts.map(p => ({ x: p[0], z: p[1] })), res, t: 0, end }; });
}
/** Where to? The driver by the van (a car of hers when the rental brought her: features/rental). */
/** LEAVE, or ○: there is no street outside, only the road: the same question as at the van. (The room's own way out starts her where she "is", which is here: she was out of the door and
 *  back at the counter, every time.) A way out somebody gave her (the rental's car) is let be. */
async function goOut(rt) { await beforeLeave(rt); if (rt.disposed || rt.opts.exit !== HOME || !ctx.sherut || !ctx.sherut.on || ctx.sherut.riding || !ctx.abroad.at) return true; await go2(rt); return false; }
async function go2(rt) { if (ctx.rental && ctx.rental.leave101 && ctx.rental.leave101(rt)) return; if (rt.data.owe > 0) await beforeLeave(rt); if (!rt.disposed && ctx.sherut) await ctx.sherut.ask(); }

// ── 🥛 Ask for The Milk: bite the corner, hold ✋ to squeeze, let go before it bursts ──
async function milk(rt) {
    const d = rt.data, P = as(rt, "mazal"), name = WHO.mazal.name; if (ctx.rental && ctx.rental.milk101 && await ctx.rental.milk101(rt, P)) return; if (rt.disposed) return; const i = await rt.choose(name, L.milk[S.drank ? 1 : 0], L.milkRows(PRICE.milk, S.milk).concat("Not now"), P); if (rt.disposed || i < 0 || i > 1) return;
    if (!rt.pay(PRICE.milk)) return rt.say(name, L.milkPoor, P);
    handOver({ from: rt.byId.mazal.p, to: rt.lulu, thing: () => { const m = d.bag.children[0].clone(); m.scale.setScalar(0.8); return m; }, then: "pocket" }); await rt.wait(0.9); if (rt.disposed) return;
    if (i === 1) { S.milk++; saveSoon(); emit("km101:milk", { home: true, n: S.milk }); return rt.say(name, L.toGo, P); }
    const r = await squeeze(rt); if (rt.disposed) return; S.drank++; saveSoon(); emit("km101:milk", { home: false, burst: r.burst, sips: r.sips });
    if (r.sips && ctx.perks && ctx.perks.give) ctx.perks.give("coffee", { mins: PRICE.milkMins, from: "The Milk" }); await rt.say("Lulu", r.burst ? pick(L.burst) : pick(L.sip), { emoji: "🥛" });
}
function squeeze(rt) {
    const d = rt.data, o = rt.lulu.obj, out = { sips: 0, burst: false }; let k = 0, left = 1, hold = 0, held = false, wait = 0.3; const H = { x: 0, y: 0, z: 0, w: 1, lean: 0 };
    const dn = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) held = true; }, upf = () => { held = false; }; document.addEventListener("pointerdown", dn, true); document.addEventListener("pointerup", upf, true); document.addEventListener("pointercancel", upf, true);
    rt.camFn = (r, dt, snap) => { const c = r.set.camera, a = o.rotation.y + 0.5, tall = c.aspect < 1; c.position.set(o.position.x + Math.sin(a) * (tall ? 1.8 : 1.75), 1.42, o.position.z + Math.cos(a) * (tall ? 1.8 : 1.75)); c.lookAt(o.position.x, 1.02, o.position.z); if (c.fov !== 46) { c.fov = 46; c.updateProjectionMatrix(); } return true; };
    d.bag.visible = true;
    return rt.runMode({ up: "ENOUGH", prompt: () => (left > 0 ? "Hold: squeeze · let go before it bursts" : ""),
        update(r, dt, P) {
            if (P.back) return true; wait -= dt; const now = wait <= 0 && (held || input.interactHeld || rt.squeezeTest); hold = now ? hold + dt : 0;
            if (now) { k += dt * (0.75 + out.sips * 0.22); if (Math.floor(k * 12) !== Math.floor((k - dt) * 12)) tone(180 + k * 260, 0.03, "sine", 0.05); if (k >= 1) { out.burst = true; tone(90, 0.3, "sawtooth", 0.08); rt.burst(new THREE.Vector3(d.bag.position.x, d.bag.position.y, d.bag.position.z), ["#7A4C30", "#A06A46", "#EFE0CC"], 34, 3.4, 0.05); return true; } }
            else if (k > 0.12) { left -= k * 0.42; out.sips++; tone(520, 0.12, "sine", 0.07); k = 0; if (left <= 0) return true; } else k = 0;
            const a = o.rotation.y, s = 0.75 + left * 0.35; d.bag.children[0].scale.set(s * (1 - k * 0.28 + Math.sin(k * 60) * k * 0.05), s * (1.15 + k * 0.42), s * (1 - k * 0.2)); d.bag.position.set(o.position.x + Math.sin(a) * 0.36, 1.05, o.position.z + Math.cos(a) * 0.36); d.bag.children[0].material.color.set("#7A4C30").lerp(new THREE.Color("#E0573E"), Math.max(0, k - 0.55) * 1.6);
            H.x = d.bag.position.x; H.y = 1.0; H.z = d.bag.position.z; rt.lulu.hand = H; return false;
        },
        stop() { document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointerup", upf, true); document.removeEventListener("pointercancel", upf, true); d.bag.visible = false; rt.lulu.hand = null; rt.camFn = null; } }).then(() => out);
}
// ── 🫖 three glasses ──
async function tea(rt) {
    const d = rt.data, P = as(rt, "salim"), n = WHO.salim.name, o = rt.lulu.obj; rt.luluPose = { sit: true }; d.sit = { x: RUG.x - 1.0, z: RUG.z + 0.35, ry: 1.25 };
    const tall = () => rt.set.camera.aspect < 1; rt.camFn = r => { const c = r.set.camera; c.position.set(RUG.x - 0.3, 1.5, RUG.z + (tall() ? 5.4 : 4.1)); c.lookAt(RUG.x + 0.1, tall() ? 0.55 : 0.3, RUG.z); if (c.fov !== 52) { c.fov = 52; c.updateProjectionMatrix(); } return true; };
    try {
        const i = await rt.choose(n, L.tea, L.teaRows, P); if (rt.disposed) return; if (i > 0) { await rt.say(n, i === 1 ? L.from : L.quiet, P); if (rt.disposed) return; }
        for (const t of [L.tea2, L.tea3]) { tone(660, 0.08, "sine", 0.05); rt.lulu.act && rt.lulu.act("eat"); await rt.wait(1.1); if (rt.disposed) return; await rt.say(n, t, P); if (rt.disposed) return; }
        await rt.wait(1.2); if (rt.disposed) return; await rt.say(n, L.teaEnd[S.tea % L.teaEnd.length], P); S.tea++; saveSoon(); if (ctx.perks && ctx.perks.give) ctx.perks.give("rested", { mins: 20, from: "Salim's tea" }); emit("km101:tea", { n: S.tea });
    } finally { if (!rt.disposed) { rt.camFn = null; rt.luluPose = null; d.sit = null; o.position.set(RUG.x - 1.6, 0, RUG.z + 2.2); } }
}
// ── 🐪 ──
let nc = 0;
async function hello(rt) {
    const d = rt.data, H = { x: CAMEL.x - 1.25, y: 1.75, z: CAMEL.z + 0.35, w: 1, lean: 0.1 }; rt.lulu.obj.rotation.y = Math.PI * 1.1; rt.lulu.hand = H; d.nod = 2.2; tone(120, 0.5, "sine", 0.06); await rt.wait(1.3); rt.lulu.hand = null; if (rt.disposed) return;
    const t = nc++; if (t % 2) await rt.say(WHO.salim.name, L.camelSalim[(t >> 1) % L.camelSalim.length], as(rt, "salim")); else await rt.say("Madam", L.camel[(t >> 1) % L.camel.length], { emoji: "🐪", color: "#B4854B" });
}
function walkers(rt, dt) {
    const d = rt.data, f = X.fast || 1;
    for (const q of rt.people) {
        const o = q.p.obj, W = q.walk; if (!W) { if (q.want != null) { const a = q.want - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); } else if (q.id === "moshiko" && d.C) q.p.face(d.C.x, d.C.z, dt, 5); continue; }
        W.t += dt; const p = W.pts[0], dx = p ? p.x - o.position.x : 0, dz = p ? p.z - o.position.z : 0, l = Math.hypot(dx, dz), v = 2.5 * f; const done = () => { q.pose = {}; q.walk = null; q.want = W.end; W.res(); };
        if (!p || W.t > 12) { done(); continue; } if (l < v * dt + 0.05) { W.pts.shift(); if (!W.pts.length) done(); continue; } q.pose = { walk: 2.2 }; o.position.x += dx / l * v * dt; o.position.z += dz / l * v * dt; const a = Math.atan2(dx, dz) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9);
    }
    const q = rt.byId.moshiko, o = q.p.obj; if (d.tray.visible) { const h = o.rotation.y; d.tray.position.set(o.position.x + Math.sin(h) * 0.42, 1.12, o.position.z + Math.cos(h) * 0.42); q.p.hand = { x: d.tray.position.x, y: 1.1, z: d.tray.position.z, w: 1, lean: 0 }; } else if (q.p.hand) q.p.hand = null;
}
function post(rt) { const d = rt.data, c = d.C || d.sit; if (!c) return; const o = rt.lulu.obj; o.position.set(c.x, d.sit ? -0.3 : 0.05, c.z); o.rotation.y = c.ry; rt.vel.set(0, 0, 0); }
function tick(rt, dt) {
    const d = rt.data; if (!d.food || !d.neck) return; walkers(rt, dt); post(rt); handTick(rt); d.food.draw(); if (!(d.meal && d.meal.give)) d.chew = Math.max(0, d.chew - dt * 1.4); d.nod = Math.max(0, (d.nod || 0) - dt);
    const L0 = rt.lulu.obj.position, m = d.meal && d.meal.watch ? rt.byId.moshiko.p.obj.position : L0; placeTick(rt, dt, m, Math.max(d.chew, d.nod > 0 ? 0.6 : 0));
}
/** 👯 a friend at the table: which plate she's on (0 = not eating). */
const shareBits = rt => { const m = rt.data.meal; return m && !m.over ? 64 * (1 + (m.tasted & 31)) : 0; };

defineInterior({
    id: ROOM, name: NAME, short: NAME, emoji: "🐪", title: "🐪 KILOMETER 101", tagline: L.tag, model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3",
    light: "day", sky: "#8FC6E8", fog: [70, 230], outdoor: true, noWalkOut: true, ceil: 3.1, cam: { dist: 5.6, height: 2.8 }, walkSpeed: 3.6,
    build(rt) { try { build(rt); } catch (e) { console.error("[km101] build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { console.error("[km101] tick", e); } }, luluPost: post,
    beforeLeave: goOut, shareBits, dispose(rt) { if (X.rt === rt) X.rt = null; for (const id of ["kmBelt", "kmGive"]) { const e = document.getElementById(id); if (e) e.classList.remove("on"); } if (rt.lulu) rt.lulu.hand = null; },
});
const HOME = () => { if (ctx.state === "interior" || !ctx.sherut || !ctx.sherut.riding) ctx.abroad.startAbroad(); };
/** Stand her there. → a promise of true */
export function go() { AB.at = ID; saveSoon(); return enterRoom(ROOM, { exit: HOME }); }
on("boot", () => { if (SWITCH.on && ctx.sherut && ctx.enabled("km101")) ctx.sherut.stop({ id: ID, name: NAME, emoji: "🐪", line: "there is food", land: "desert", secs: 70, go }); });
// ── what she carried home: Ima finds it in the refrigerator ──
on("abroad:home", () => { try { const T = ctx.phone && ctx.phone.text; if (!T) return; if (S.milk) { const n = S.milk; S.milk = 0; saveSoon(); setTimeout(() => T({ from: "IMA", emoji: "👩", msg: L.home.milk(n), dur: 5 }), 14000); } if (S.box) { S.box = false; saveSoon(); setTimeout(() => T({ from: "IMA", emoji: "👩", msg: L.home.box, dur: 5 }), 32000); } } catch (e) { console.error("[km101] home", e); } });
ctx.km101 = { get on() { return SWITCH.on; }, get shut() { return shut(); }, S, go, guests, debug: { X, S, meal, PRICE } };
