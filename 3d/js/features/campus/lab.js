// features/campus/lab.js — 🔬 THE LAB WING + THE LEAK (ci/kumquat landing 3; golden rule 14: the world says no, not the game;
// rule 5 › Corruption may pay). Every number + the rules: labrules.js (pure).
//   OUTSIDE  the badge gate in the hedge (✋: a badge → beep, green, through; none → beep, red — the hedge is only waist high:
//            she can hop it, kind "rail") · the lab's door (✋ — a door with a choice: badge in / wait for someone to come out
//            and slip in behind them (`slipRisk`: "Badge?") / never mind)
//   THE PITH an engineer's badge left on a table (✋ pocket it: `borrowRisk` Shiri sees → it goes back; else hers for today)
//   INSIDE   `campusLab`: white benches, a drop-test rig, two engineers, a camera, NEXT YEAR'S PHONE under a cloth (✋ lift the
//            cloth / pocket it: `caughtRisk` an engineer sees → "HEY!", it goes back, a warrant; else it's in her pocket)
//   THE LOT  after dark (18–22 world hour) Moti from Kvetchgadget waits by the monument (✋ sell it: labrules.offer — less each
//            time, a growing chance it's traced; a trace lands a minute later: clawback + fine (never below 0), a warrant)
// Hooks: ctx.corp.effect("kumquat", { income: −pay / 2, rep: −4 }) when ci/corporate is there (corp.js; roadmap 68) · ctx.campus.lab.spot() for
// ci/secrets (a trail may end at the lab door) · events campus:badge · campus:lab · campus:pocket · campus:leak · campus:traced.
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { bakeBoxes } from "../interiors/dress.js";
import { now as calNow } from "../seasons/calendar.js";
import { levyCoins } from "../law/rules.js";
import { sayAt } from "../world/places.js";
import { choose } from "../../core/dialog.js";
import { drawKumquat } from "../phonestore/art.js";
import * as R from "./labrules.js";
import { LAB, MONUMENT } from "./data.js";
import { LIFE, worldHour, isShut } from "./life.js";
import { CAFE_HOOKS } from "./rooms.js";
import { corpEffect } from "./corp.js";

export const LAB_ROOM = "campusLab";
export const SV = store("campus", { lab: null });
// (sane ONCE — a copy per call would let a sale made while a line is up land on a stale object)
const S = () => { if (!SV.lab || SV.lab.v !== 1) SV.lab = Object.assign(R.sane(SV.lab), { v: 1 }); return SV.lab; };
const week = () => R.weekKey(calNow());
const day = () => { const d = calNow(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const LABF = { force: {}, api: null, moti: null, motiSaid: 0 };
const roll = k => (LABF.force[k] != null ? LABF.force[k] : Math.random());
const hasBadge = () => S().badge === day();
const herObj = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F && F.lulu ? F.lulu.obj : null; };
const herSay = (t, sec = 2.6) => { const o = herObj(); if (o && ctx.foot.say) ctx.foot.say(o, t, sec); };
const STEAL = "THEFT OF A TRADE SECRET", TRESPASS = "TRESPASSING (A LAB)";
function warrant(charge) { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([charge]); } catch (e) { /* no law */ } }
function react(fact, kind = "block") { try { if (ctx.react && ctx.react.did) ctx.react.did("campus:" + fact, { sneaky: 1 }, [], kind); } catch (e) { /* no react */ } }

// ── the Pith: a badge left on a table ──
CAFE_HOOKS.push(rt => {
    const B = rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }));
    const card = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.09, 0.005, 0.13)), B); card.position.set(4.25, 0.765, -1.4); card.rotation.y = 0.4; rt.add(card);
    const strap = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.02, 0.004, 0.36)), rt.own(new THREE.MeshStandardMaterial({ color: "#ff8a3d" }))); strap.position.set(4.12, 0.764, -1.2); strap.rotation.y = 0.9; rt.add(strap);
    rt.data.badge = card; card.visible = strap.visible = !hasBadge();
    rt.hot({ id: "badge", x: 4.0, z: -2.3, r: 1.1, label: "🪪 Take the badge left on the table", enabled: () => !hasBadge(), action: async r2 => {
        const i = await r2.choose("", "A Kumquat badge, face down. GIL · ENGINEERING. Gil is at the counter, arguing about orange.", ["🤏 Pocket it", "Leave it"], { emoji: "🪪", color: "#455a64" });
        if (i !== 0) return null;
        if (roll("borrow") < R.LEAK.borrowRisk) {
            react("badge");
            emit("campus:badge", { ok: false });
            return r2.say("Shiri (the Pith)", "Hey — that's Gil's! GIL. Your badge. Again. …And you, sweetie, the juice is four coins. Just saying.", { emoji: "🥗", color: "#ff8a3d", person: r2.byId.shiri });
        }
        const s = S(); s.badge = day(); saveSoon();
        card.visible = strap.visible = false; tone(520, 0.05, "sine", 0.06);
        emit("campus:badge", { ok: true });
        return r2.say("", "Gil's badge is in your pocket. Gil has not noticed. Gil is still arguing about orange.", { emoji: "🪪", color: "#455a64" });
    } });
});

// ── the lab room ──
const W = 12, D = 10, H = 4;
if (!models.campus_labkit) { const g = new THREE.Group(); g.name = "campus_labkit"; const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(0, 0, -D / 2 + 0.2); g.add(d); const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(0, 0, -D / 2 + 1.2); g.add(l); models.campus_labkit = g; }
function buildLab(rt) {
    const mats = new Map(), M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55 }, o || {})))); return mats.get(k); };
    const shell = [], furn = [];
    let into = shell;
    const box = (c, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), typeof c === "string" ? M(c) : c); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m); (typeof c === "string" ? into : []).push(m); return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    box("#eef1f3", -W / 2, W / 2, -0.06, 0, -D / 2, D / 2);
    box("#f7f9fa", -W / 2, W / 2, 0, H, D / 2, D / 2 + 0.14); box("#f2f4f5", -W / 2 - 0.14, -W / 2, 0, H, -D / 2, D / 2); box("#f2f4f5", W / 2, W / 2 + 0.14, 0, H, -D / 2, D / 2);
    box("#dfe4e7", -W / 2, -1.1, 0, H, -D / 2 - 0.06, -D / 2 + 0.06); box("#dfe4e7", 1.1, W / 2, 0, H, -D / 2 - 0.06, -D / 2 + 0.06); box("#dfe4e7", -1.1, 1.1, 2.6, H, -D / 2 - 0.06, -D / 2 + 0.06);
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, -1.1, -D / 2 - 1, -D / 2 + 0.12); col("f2", 1.1, W, -D / 2 - 1, -D / 2 + 0.12);
    const strip = M("#ffffff", { emissive: "#e3f2fd", emissiveIntensity: 1 });
    for (const x of [-3.5, 0, 3.5]) box(strip, x - 0.08, x + 0.08, H - 0.06, H - 0.02, -D / 2 + 0.5, D / 2 - 0.5);
    into = furn;
    // benches along both walls, phones in pieces on them
    for (const sx of [-1, 1]) {
        const x0 = sx < 0 ? -W / 2 + 0.2 : W / 2 - 1.2, x1 = x0 + 1.0;
        box("#ffffff", x0, x1, 0.88, 0.94, -3.2, 3.8); box("#cfd8dc", x0 + 0.1, x1 - 0.1, 0, 0.88, -3.1, 3.7);
        col("bench" + sx, x0, x1, -3.2, 3.8);
        for (let z = -2.6; z < 3.6; z += 0.9) { box(["#ff8a3d", "#37474f", "#c9a86a"][Math.abs(Math.round(z * 3)) % 3], x0 + 0.3, x0 + 0.42, 0.94, 0.95, z, z + 0.2); box("#9fd3ea", x0 + 0.52, x0 + 0.6, 0.94, 0.96, z + 0.05, z + 0.15); }
    }
    // the drop-test rig (back left): a frame + an arm that drops a phone onto a pad, again and again
    box("#90a4ae", -4.2, -4.1, 0, 2.2, 3.2, 3.3); box("#90a4ae", -2.9, -2.8, 0, 2.2, 3.2, 3.3); box("#90a4ae", -4.2, -2.8, 2.2, 2.3, 3.2, 3.3); box("#263238", -3.8, -3.2, 0, 0.1, 2.9, 3.6);
    col("rig", -4.3, -2.7, 2.8, 3.7);
    rt.data.drop = box(M("#ff8a3d", { metalness: 0.3 }), -3.55, -3.45, 1.4, 1.58, 3.22, 3.28);
    // the plinth in the middle, the phone, the cloth over it
    box("#263238", -0.6, 0.6, 0, 1.0, 0.4, 1.6); box("#37474f", -0.65, 0.65, 1.0, 1.05, 0.35, 1.65); col("plinth", -0.7, 0.7, 0.3, 1.7);
    const phone = new THREE.Group(); phone.position.set(0, 1.18, 1.0); phone.rotation.x = -0.5;
    phone.add(new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.11, 0.21, 0.012)), M("#ff8a3d", { metalness: 0.6, roughness: 0.2 })));
    const scr = canvasPlane(rt.set, 0.1, 0.19, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2b2f33"); gr.addColorStop(1, "#5d3a1a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); drawKumquat(g, w / 2, h * 0.45, w * 0.7); drawLines(g, "8", w / 2, h * 0.82, h * 0.12, "#ffb27a"); }, { px: 64, lit: true });
    scr.mesh.position.z = 0.0065; phone.add(scr.mesh);
    rt.add(phone); rt.data.phone = phone;
    const cloth = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), M("#eceff1", { roughness: 0.95 }));
    cloth.scale.set(1, 0.7, 1); cloth.position.set(0, 1.05, 1.0); rt.add(cloth); rt.data.cloth = cloth; rt.data.lift = 0;
    // the whiteboard + the camera on the wall
    const wb = canvasPlane(rt.set, 3, 1.4, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); drawLines(g, "KUMQUAT 8", w / 2, h * 0.22, h * 0.14, "#e8590c"); drawLines(g, "• thinner?  • orange-er?\n• DO NOT LEAK", w / 2, h * 0.62, h * 0.1, "#37474f"); }, { px: 512, lit: true });
    wb.mesh.position.set(1.8, 2.2, D / 2 - 0.07); wb.mesh.rotation.y = Math.PI; rt.add(wb.mesh);
    box(M("#263238"), W / 2 - 0.5, W / 2 - 0.1, 3.3, 3.55, D / 2 - 0.6, D / 2 - 0.2); box(M("#ff1744", { emissive: "#ff1744", emissiveIntensity: 1 }), W / 2 - 0.36, W / 2 - 0.3, 3.36, 3.42, D / 2 - 0.62, D / 2 - 0.6);
    rt.pointLight("lab", "#f4fbff", 7, 13).position.set(0, H - 0.6, 0);
    bakeBoxes(rt, shell, true); bakeBoxes(rt, furn, false);
    rt.person("eng1", "npcMan", { x: -4.6, z: -1.2, ry: -Math.PI / 2 }, { name: "Gil (engineering)", colors: { Top: "#f4f1ea", Bottom: "#37474f" } });
    rt.person("eng2", "npcWoman", { x: 4.4, z: 1.8, ry: Math.PI / 2 }, { name: "Dr. Hadas (the lab)", colors: { Top: "#f4f1ea", Bottom: "#263238" } });
    rt.every(9, 14, r2 => { const s = r2.byId[Math.random() < 0.5 ? "eng1" : "eng2"]; if (s && !r2.busy) r2.bubble(["Drop 4,112. Still fine. Drop 4,113…", "If it leaks, we ALL go to the Pith. Forever.", "Did anyone see my badge? I had it at lunch.", "Thinner. No. THINNER."][Math.floor(Math.random() * 4)], s.p.obj, 2.6); });
    rt.hot({ id: "cloth", x: 0, z: -0.3, r: 1.3, label: () => (R.onPlinth(S(), week()) ? "🔬 Look at the thing under the cloth" : "🔬 Look at the empty plinth"), action: r2 => clothMenu(r2) });
    rt.hot({ id: "gil", x: -3.4, z: -1.2, r: 1.2, who: "eng1", label: "💬 Talk to Gil", action: r2 => r2.say("Gil (engineering)", hasBadge() ? "Wait, you have a badge? …Huh. So do I. Somewhere. Have you seen it?" : "Visitors aren't allowed in here. Are you a visitor? You look like a visitor. I'm not good with faces.", { emoji: "🔬", color: "#455a64", person: r2.byId.eng1 }) });
}
async function clothMenu(rt) {
    const s = S(), wk = week();
    if (!R.onPlinth(s, wk)) return rt.say("", s.has ? "The plinth is empty. Your pocket is not." : "The plinth is empty. A sticky note: NEW ONE NEXT WEEK. GUARD IT BETTER.", { emoji: "🔬", color: "#455a64" });
    const i = await rt.choose("", "Something phone-shaped under a white cloth. A sign: DO NOT TOUCH. DO NOT EVEN LOOK. (You're looking.)", ["👀 Lift the cloth", "🤏 Pocket it", "Leave it"], { emoji: "🔬", color: "#455a64" });
    if (i === 0) { rt.data.liftT = 3.2; tone(880, 0.08, "sine", 0.06); emit("campus:lab", { peek: true }); return rt.say("", "THE KUMQUAT 8. It's… orange. Very orange. Slightly thinner. The screen says '8'.", { emoji: "👀", color: "#ff8a3d" }); }
    if (i !== 1) return null;
    const r = R.pocket(s, wk, roll("pocket"));
    if (!r.ok) return null;
    if (r.seen) {
        warrant(STEAL); react("pocket", "law");
        emit("campus:pocket", { ok: false });
        await rt.say("Dr. Hadas (the lab)", "HEY! That is NOT a souvenir! Put it — thank you. RAFI! RAFI, WE HAVE A VISITOR.", { emoji: "🚨", color: "#d32f2f", person: rt.byId.eng2 });
        return rt.leave ? rt.leave() : null;
    }
    saveSoon();
    rt.data.cloth.visible = false; rt.data.phone.visible = false;
    emit("campus:pocket", { ok: true });
    return rt.say("", "It's in your pocket. Nobody looked up. The camera's red light blinks. Probably nothing.", { emoji: "🤏", color: "#455a64" });
}
defineInterior({
    id: LAB_ROOM, name: "the Kumquat lab", short: "the lab", emoji: "🔬", title: "🔬 THE LAB WING", tagline: "badge only · no phones out",
    model: "campus_labkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#eef3f6", ceil: H - 0.4,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 },
    cam: { dist: 6, height: 3.6, lookY: 0.5 },
    build(rt) { buildLab(rt); if (!R.onPlinth(S(), week())) { rt.data.cloth.visible = false; rt.data.phone.visible = false; } },
    tick(rt, dt) {
        if (rt.data.drop) { const t = (rt.t || 0) % 1.6; rt.data.drop.position.y = t < 0.25 ? 1.49 - (t / 0.25) * (t / 0.25) * 1.35 : t < 0.4 ? 0.14 : 0.14 + Math.min(1, (t - 0.4) / 1.2) * 1.35; }
        if (rt.data.cloth && rt.data.cloth.visible) { rt.data.liftT = Math.max(0, (rt.data.liftT || 0) - dt); const k = rt.data.liftT > 0 ? 1 : 0; rt.data.lift += (k - rt.data.lift) * Math.min(1, dt * 5); rt.data.cloth.position.y = 1.05 + rt.data.lift * 0.6; rt.data.cloth.rotation.z = rt.data.lift * 0.4; }
    },
});

// ── outside: the badge gate + the lab door (✋ spots on the park's copy near her) ──
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
function at(x, z, nx, nz) {
    const A = LABF.api; if (!A) return null;
    const sp = A.nearSpot(260); if (!sp) return null;
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot), wnx = nx * c + nz * s, wnz = -nx * s + nz * c, w = A.local(sp, x, z, {});
    return { x: w.x + wnx * 1.0, z: w.z + wnz * 1.0, nx: wnx, nz: wnz, ux: wnz, uz: -wnx, sp };
}
const doorAt = () => at(LAB.x + LAB.w / 2 + 0.06, LAB.door.z, 1, 0);
const gateAt = () => at(LAB.gate.x + 0.6, LAB.gate.z, 1, 0);
async function gate() {
    if (isShut()) return herSay(restWord("The gate's locked. Shabbos. Even the hedge is resting."));
    if (hasBadge()) {
        tone(1320, 0.08, "sine", 0.06);
        const g = gateAt(), F = ctx.foot.debug && ctx.foot.debug.F;
        if (g && F) { F.pos.set(g.x - g.nx * 2.4, 0, g.z - g.nz * 2.4); F.lulu.obj.position.copy(F.pos); }
        emit("campus:gate", { ok: true });
        return herSay("Beep. Green. I belong here now. Apparently.");
    }
    tone(240, 0.12, "square", 0.05);
    emit("campus:gate", { ok: false });
    return herSay("Beep. RED. …The hedge is only waist high, though.");
}
async function labDoor() {
    if (isShut()) return herSay("Locked. Nobody in today.");
    const opts = [], acts = [];
    if (hasBadge()) { opts.push("🪪 Badge in"); acts.push("badge"); }
    opts.push("⏳ Wait for someone to come out"); acts.push("slip");
    opts.push("Never mind"); acts.push(null);
    const i = await choose("", hasBadge() ? "LAB WING. A badge reader. You have a badge. It's Gil's, but it's a badge." : "LAB WING · BADGE ONLY. The reader glows red at you. Someone's bound to come out eventually.", opts, { emoji: "🔬", color: "#455a64" });
    const a = acts[i];
    if (!a) return;
    if (a === "slip" && roll("slip") < R.LEAK.slipRisk) {
        react("slip");
        warrant(TRESPASS);
        emit("campus:lab", { in: false });
        const g = doorAt(); if (g) { const o = new THREE.Object3D(); o.position.set(g.x, 0, g.z); ctx.scene.add(o); sayAt("Badge? …No badge? Out. OUT. I'm calling Rafi.", o, { who: "Dr. Hadas", y: 2.0 }); setTimeout(() => o.removeFromParent(), 4000); }
        return;
    }
    emit("campus:lab", { in: true, how: a });
    const road = ctx.world && (ctx.world.highway || ctx.world.road), g = doorAt();
    let door = null;
    if (road && road.nearest && g) { const n = road.nearest(g.x, g.z, g.sp.s, {}); door = { s: n.s, d: n.d + 1.4, side: 1 }; }
    ctx.foot.handoff(LAB_ROOM, door);
}

// ── Moti in the lot after dark ──
const MOTI = "Moti (Kvetchgadget)";
function motiHere() { const h = worldHour(); return !isShut() && (LABF.force.moti != null ? !!LABF.force.moti : h >= 18 && h < 22); }
async function moti() {
    const s = S(), M = LABF.moti;
    if (!M) return;
    if (!s.has) { if (ctx.time > LABF.motiSaid) { LABF.motiSaid = ctx.time + 6; sayAt("Got something for me? No? Then I'm just a guy in a parking lot. At night. Totally normal.", M.p.obj, { who: MOTI, y: 2.2, dur: 3 }); } return; }
    const hot = R.hotOf(s), o = R.offer(hot);
    const i = await choose(MOTI, hot >= 0.5 ? `Another one? The blog's getting suspicious. ${o.pay} coins. Final.` : `Is that… the 8? Oh, the readers are going to LOSE it. ${o.pay} coins, cash, right now.`, [`💰 Sell it · ${o.pay}`, "Not now"], { emoji: "🕶️", color: "#37474f" });
    if (i !== 0) return;
    const r = R.sell(s, roll("trace"));
    saveSoon();
    if (r.pay > 0) addCoins(r.pay, "campus:leak");
    emit("campus:leak", { n: s.sold, pay: r.pay, traced: r.traced });
    emit("stat", { id: "campusLeaks", n: 1 });
    corpEffect({ income: -Math.round(r.pay / 2), rep: -4 }, "a prototype leaked to Kvetchgadget");        // (roadmap 68: the leak moves Kumquat's books — the same size as before ci/crimepay's ×10 sale)
    if (r.traced) { s.pend = { at: Date.now() + (LABF.force.traceMs != null ? LABF.force.traceMs : 60000), cost: r.cost }; saveSoon(); }
    sayAt(pick(["Pleasure doing business. You were never here. I was never here. This lot was never here.", "Headline's going up tonight. 'SOURCES SAY.' You're the sources."]), M.p.obj, { who: MOTI, y: 2.2, dur: 3 });
}
const pick = a => a[Math.floor(Math.random() * a.length)];
/** A trace lands: the clawback + the fine (never below 0), a warrant, the block hears. */
function traceTick() {
    const s = S();
    if (!s.pend || Date.now() < s.pend.at) return;
    const cost = s.pend.cost; s.pend = null; saveSoon();
    let paid = 0;
    try { paid = levyCoins(cost); } catch (e) { paid = 0; }
    warrant(STEAL); react("leak", "law");
    emit("campus:traced", { cost, paid });
    herSay("📱 A text: 'Kumquat Legal has entered the chat.' …Oh no.", 3.2);
}
let tT = 0;
hook("hud", dt => {
    if (LABF.moti) LABF.moti.p.update(dt || 0.033, {});          // (every frame: in the look below, twice a second, he moved in jerks)
    tT -= dt || 0.033;
    if (tT > 0) return;
    tT = 0.5;
    try {
        traceTick();
        const A = LABF.api;
        if (!A || !A.campusOn()) return;
        const sp = A.nearSpot(200), want = !!sp && motiHere();
        if (want && !LABF.moti && models.npcMan) {
            const p = spawnPerson("npcMan", { colors: { Top: "#212121", Bottom: "#37474f", Hair: "#212121" } }), w = A.local(sp, MONUMENT.x + 8, MONUMENT.z - 6, {});
            p.obj.position.set(w.x, 0, w.z); p.obj.rotation.y = sp.rot + Math.PI * 0.7; ctx.scene.add(p.obj);
            LABF.moti = { p, sp };
        } else if (!want && LABF.moti) { LABF.moti.p.obj.removeFromParent(); LABF.moti = null; }
    } catch (e) { console.error("[campus] lab", e); }
});
on("run:start", () => { if (LABF.moti) { LABF.moti.p.obj.removeFromParent(); LABF.moti = null; } });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.2, door: { w: 1.6 }, short: "GATE", pos: () => (LABF.api && LABF.api.campusOn() && herPos() ? gateAt() : null), label: () => (hasBadge() ? "🪪 Go through the badge gate" : "🔒 Try the badge gate"), act: () => gate() });
    ctx.foot.addSpot({ r: 2.6, door: true, short: "LAB", pos: () => (LABF.api && LABF.api.campusOn() && herPos() ? doorAt() : null), label: "🔬 Go in the lab wing", act: () => labDoor() });
    ctx.foot.addSpot({ r: 2.4, short: "MOTI", pos: () => (LABF.moti && herPos() ? { x: LABF.moti.p.obj.position.x, z: LABF.moti.p.obj.position.z } : null), label: () => (S().has ? "🕶️ Talk to Moti (Kvetchgadget)" : "🕶️ Talk to a guy in a parking lot"), act: () => moti() });
});
export function wireLab(api) { LABF.api = api; }
export const labApi = {
    /** Is next year's phone under the cloth this week? · is it in her pocket? */
    onPlinth: () => R.onPlinth(S(), week()), has: () => S().has, badge: () => hasBadge(),
    /** ci/secrets: a trail may end at the lab door — its world point on the copy near her (or null). */
    spot: () => { const d = doorAt(); return d ? { x: d.x, z: d.z } : null; },
    sold: () => S().sold,
};
export const labDebug = { LABF, S, R, gate, labDoor, moti, traceTick, doorAt, gateAt, week, day };
