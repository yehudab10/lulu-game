// features/bigjobs/wedding.js — 🥘 A WEDDING FOR 400, and the caterer has "forgotten something in the truck." First the errands: four people in Midwood have what
// a wedding needs, and each has a condition. What she takes is in her arms (one thing) or in the car (all of it; it doesn't like being
// bumped). Then in by the kitchen door: serve.js. S.job: { step: "get" | "serve", got: {id: "arms" | "car" | "hall"}, how: {id: 0 | 1}, dent, truck }.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { models, ensureModels, cloneWithColors } from "../../models.js";
import { tone, noise } from "../interiors/fx.js";
import { Bag } from "../works/parts.js";
import { disposeObj } from "../decor/props.js";
import { WED as D } from "./data.js";
import { S, wallet, saveSoon, at, inTown, me, dist, tell, ask, line, pin, pick, askOf, drop, roll, note as log, herSay, did } from "./state.js";
import { Actor, spot } from "./street.js";
import { enterRoom, RT } from "./room.js";
import * as R from "./rules.js";
import { choose } from "../../core/dialog.js";

const IDS = ["hot", "sweet", "carry", "arms"];
export const W = { boss: null, who: {}, held: null, truck: null, force: {} };
const job = () => (S.job && S.job.id === "wedding" ? S.job : null), inArms = j => IDS.find(k => j.got[k] === "arms"), hall = () => at("midwood", D.hall.local);
export const gotN = j => IDS.filter(k => j.got[k] === "hall").length;
export function start(j) { Object.assign(j, { step: "get", got: {}, how: {}, dent: 0, truck: 0, ask: 0 }); saveSoon(); }
export function clear() { if (W.boss) W.boss.remove(); for (const k in W.who) W.who[k].remove(); W.boss = null; W.who = {}; hold(null); dropTruck(); }
function dropTruck() { if (W.truck) { W.truck.g.removeFromParent(); for (const c of W.truck.cols) if (c) c.x = c.z = 1e7; W.truck = null; } }

/** What she carries through the street, in front of her. */
const LOOK = { hot: b => { for (let i = 0; i < 3; i++) { b.box(0.62, 0.1, 0.42, "#CFD8DC", 0, i * 0.13, 0, { m: "shiny" }); b.box(0.56, 0.04, 0.36, "#D79A3E", 0, 0.06 + i * 0.13, 0); } }, sweet: b => { for (let i = 0; i < 4; i++) { b.box(0.44, 0.17, 0.44, i % 2 ? "#FFFFFF" : "#F8BBD0", Math.sin(i * 2) * 0.03, 0.05 + i * 0.18, 0, { ry: i * 0.12 }); b.box(0.45, 0.03, 0.06, "#D81B60", Math.sin(i * 2) * 0.03, 0.05 + i * 0.18, 0, { ry: i * 0.12 }); } }, carry: b => { for (let i = 0; i < 9; i++) b.cyl(0.27, 0.21, 0.035, i % 3 ? "#FFFFFF" : "#90CAF9", Math.sin(i * 1.7) * 0.02, i * 0.042, 0, {}, 18); }, arms: () => { } };
function hold(id) {
    const F = ctx.foot && ctx.foot.person; if (W.held && (W.held.userData.id !== id || !F || W.held.parent !== F.obj)) { disposeObj(W.held); W.held.removeFromParent(); W.held = null; } if (!id || !F || W.held || !LOOK[id] || id === "arms") return; const b = new Bag(); LOOK[id](b); const o = W.held = b.build("WeddingLoad", { shadow: true }); o.userData.id = id; o.position.set(0, 0.86, 0.42); F.obj.add(o);
}
function people(j) {
    const mid = inTown("midwood"); if (mid && !W.boss) W.boss = new Actor(Object.assign({}, askOf("wedding", j.ed), D.boss, { far: 120 })); if (!mid && W.boss) clear();
    for (const k of IDS) { const T = D.things[k], want = mid && j.step === "get" && !j.got[k], a = W.who[k]; if (want && !a) W.who[k] = new Actor(Object.assign({ emoji: T.icon, color: T.who.colors.Top, town: "midwood", local: T.at, face: T.face }, T.who)); if (a && !want && !a.talking) { a.remove(); delete W.who[k]; } }
    if (mid && j.step === "get" && !j.truck && !W.truck) truck(); if (W.truck && (!mid || j.step !== "get")) dropTruck();
}
/** The caterer's truck, at the kerb by the hall. It hums. */
function truck() {
    const s = ctx.town.spot("simchaHall"), m = me(); if (!s || !m || dist(m, s.x, s.z) > 90) return; if (!models.van) { ensureModels(["van"]).catch(() => 0); return; } const k = ctx.town.curbSpot({ len: 9, near: s, minD: 5, maxD: 70, still: true, closest: true }); if (!k) { W.truck = null; return; }
    const v = cloneWithColors(models.van, { Paint: "#F8BBD0" }), bb = new THREE.Box3().setFromObject(v), c = document.createElement("canvas"); c.width = 512; c.height = 200; const g = c.getContext("2d"); g.fillStyle = "#AD1457"; g.fillRect(0, 0, 512, 200); g.fillStyle = "#FFF"; g.textAlign = "center"; g.font = "900 58px Fredoka, Arial, sans-serif"; g.fillText(D.truck.sign[0], 256, 90, 480); g.font = "700 44px Fredoka, Arial, sans-serif"; g.fillText(D.truck.sign[1], 256, 152, 480); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshBasicMaterial({ map: t }), half = (bb.max.x - bb.min.x) / 2, len = bb.max.z - bb.min.z;
    for (const q of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.5, len * 0.5 * 200 / 512), mat); p.position.set(q * (half + 0.03), bb.min.y + (bb.max.y - bb.min.y) * 0.56, (bb.max.z + bb.min.z) / 2 - len * 0.12); p.rotation.y = q * Math.PI / 2; v.add(p); } v.position.set(k.x, 0, k.z); v.rotation.y = k.h; v.name = "CaterersTruck"; ctx.scene.add(v);
    const fx = Math.sin(k.h), fz = Math.cos(k.h); W.truck = { g: v, back: { x: k.x - fx * (len / 2 + 0.6), z: k.z - fz * (len / 2 + 0.6) }, cols: [1.3, -1.3].map(o => (ctx.town.addCollider ? ctx.town.addCollider({ x: k.x + fx * o, z: k.z + fz * o, r: 1.05, kind: "car" }) : null)) };
}
/** Is her car right here (what she carries goes into it by itself when she gets in)? */
export function tick(dt) {
    const j = job(); if (!j) return clear(); people(j); const a = inArms(j); if (a && ctx.state === "playing") { j.got[a] = "car"; saveSoon(); hold(null); }
    hold(ctx.state === "footRun" ? inArms(j) : null); const left = IDS.filter(k => !j.got[k]);
    if (j.step === "serve") { pin(D.hall); const B = ctx.state === "interior" && RT.rt && RT.rt.data.wd; line(B ? D.line.course(B.course) : D.line.serve, "🥘"); return; } const loaded = IDS.some(k => /^(car|arms)$/.test(j.got[k])); const near = left[j.ask % Math.max(1, left.length)];
    if (loaded && (!left.length || a)) pin(D.hall); else if (left.length) { const T = D.things[near]; pin({ name: T.name[0].toUpperCase() + T.name.slice(1) + ": " + T.what, town: "midwood", local: T.at }); } else pin(D.hall); line(left.length ? D.line.get(4 - left.length, !!a) : loaded ? D.line.bring : D.line.serve, "🥘");
    const m = me(); if (m) for (const k in W.who) { const w = W.who[k]; if (w && w.p && !w.hey && dist(m, w.at.x, w.at.z) < 9) { w.hey = true; w.say(k === "arms" ? "You looking for ARMS?" : k === "hot" ? "Kneel! …I'm kidding. Kugel?" : k === "sweet" ? "Do you need a cake? PLEASE need a cake." : "Don't touch. Don't breathe. How many?", 3); } }
}
async function thing(k) {
    const j = job(), a = W.who[k], T = D.things[k]; if (!j || !a) return; const w = { name: T.who.name, emoji: T.icon, color: T.who.colors.Top, p: a.p }; a.talking = true;
    try { if (k !== "arms" && inArms(j)) return void herSay("My arms are full. The car, or the kitchen. Then this."); const i = await ask(w, T.says, T.opts); if (i < 0) return; await tell(w, i === 0 ? T.yes : T.no); if (job() !== j) return; j.how[k] = i; j.got[k] = k === "arms" ? "hall" : "arms"; saveSoon(); log("thing", { k, i }); tone(620, 0.1, "triangle", 0.09); herSay(T.load); if (k === "arms") { a.walk = { to: () => ({ x: a.at.x + 60, z: a.at.z }), speed: 5, stop: 1 }; setTimeout(() => { if (W.who.arms === a) { a.remove(); delete W.who.arms; } }, 5000); } } finally { a.talking = false; }
}
/** Everything she has with her goes in by the stove. */
function deliver() { const j = job(); if (!j) return 0; let n = 0; const m = me(), h = hall(), c = ctx.foot && ctx.foot.parkedCar; for (const k of IDS) if (j.got[k] === "arms" || (j.got[k] === "car" && c && h && dist(c, h.x, h.z) < 60)) { j.got[k] = "hall"; n++; } if (n) { saveSoon(); tone(520, 0.12, "triangle", 0.1); tone(780, 0.16, "triangle", 0.08, 0, 0.1); log("deliver", { n }); hold(null); } void m; return n; }
async function boss() {
    const j = job(); if (!j || !W.boss) return; const w = Object.assign(askOf("wedding", j.ed), { p: W.boss.p }), O = D.back.opts; if (deliver()) W.boss.say(D.back.full, 3); const n = gotN(j), left = IDS.filter(k => !j.got[k]), L = (left.length ? [O.need] : []).concat(n ? [O.serve] : [], left.length ? [O.back] : [], n ? [] : [O.drop]), i = await ask(w, D.back.some(n), L), c = i < 0 ? O.back : L[i];
    if (c === O.need) { j.ask++; saveSoon(); return tell(w, D.things[left[j.ask % left.length]].need); } if (c === O.serve) { await tell(w, D.back.in); j.step = "serve"; saveSoon(); return void enterRoom("bjWedding", hall()); } if (c === O.drop) drop();
}
/** The crooked road: everything she needs is in there, and it's locked, and so is he, mostly. */
async function pop() {
    const j = job(), T = W.truck, X = D.truck; if (!j || !T) return; const i = W.force.truck != null ? W.force.truck : await choose("Lulu", X.look, X.opts, { emoji: "🚚", color: "#AD1457" }); if (i !== 0) return; j.truck = 1; noise(0.3, 0.09, 1200); tone(160, 0.2, "square", 0.06, 90); const u = roll();
    if (u < R.CROOKED.wedding.p) { const n = Math.min(wallet.coins, R.CROOKED.wedding.fine); const g = new Actor({ name: "The caterer", emoji: "🧑‍🍳", color: "#FAFAFA", key: "npcMan", colors: { Top: "#FAFAFA", Bottom: "#37474F", Hair: "#3E2723" }, wear: ["chef"], place: () => ({ x: T.back.x + 1.2, z: T.back.z + 0.6, h: 0 }) }); g.stand(); g.say(X.caught, 3.4); try { ctx.law.addWanted([X.charge]); } catch (e) { /* no law */ } if (n > 0) wallet.spend(n); did("wedding:truck", { crooked: 1, wild: 1 }); saveSoon(); setTimeout(() => { herSay(X.fine.replace("{n}", n), 4.6); setTimeout(() => g.remove(), 9000); }, 3000); log("truck", { caught: 1, n }); return; }
    for (const k of ["hot", "sweet", "carry"]) if (j.got[k] !== "hall") { j.got[k] = "hall"; j.how[k] = 0; } j.crook = 1; saveSoon(); herSay(X.got, 4); log("truck", { caught: 0 });
}
export function wire() {
    for (const k of IDS) spot({ id: "wed:" + k, r: 2.3, person: true, pos: () => (W.who[k] && W.who[k].p && !W.who[k].walk ? W.who[k].p.obj.position : null), label: () => "Talk to " + D.things[k].who.name, act: () => thing(k) });
    spot({ id: "wedBoss", r: 2.4, person: true, pos: () => (job() && W.boss && W.boss.p ? W.boss.p.obj.position : null), label: () => { const j = job(); return j && IDS.some(k => /^(arms|car)$/.test(j.got[k])) ? "Bring it in" : j && j.step === "serve" ? "Back to the kitchen" : "Talk to " + askOf("wedding", j ? j.ed : 0).name; }, act: () => (job().step === "serve" ? enterRoom("bjWedding", hall()) : boss()) });
    spot({ id: "wedTruck", r: 1.6, first: false, short: "TRUCK", pos: () => (job() && job().step === "get" && !job().truck && W.truck ? W.truck.back : null), label: () => "The caterer's truck", act: pop });
    on("crash", e => { const j = job(); if (!j || j.step !== "get" || ctx.state !== "playing" || !(e && e.impact > 5) || !IDS.some(k => j.got[k] === "car")) return; j.dent++; saveSoon(); try { ctx.banter.say(pick(D.dent)); } catch (x) { /* quiet */ } });
    // (…and forty cakes that come down out of the sky have come down)
    on("roadster:land", e => { const j = job(); if (!j || j.step !== "get" || !e || !/^(hard|bad)$/.test(e.g) || !IDS.some(k => j.got[k] === "car")) return; j.dent++; saveSoon(); try { ctx.banter.say(pick(D.dent)); } catch (x) { /* quiet */ } });
}
