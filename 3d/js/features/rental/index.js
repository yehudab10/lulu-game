// ─────────────────────────────────────────────────────────────────────────
//  features/rental — 🚗 THE WORST RENTAL CAR IN ISRAEL and the road south (roadmap 110 part 15, ci/il-road; plan 3d/docs/next/ci-il-road.md)
//    lot.js     Shuki's lot: the deposit, the insurance, the 41 scratches (photographed by hand), the desk when she's back, the milk's buyers
//    drive.js   the drive: its own state + scene, the game's own car; who else is on the road, the hand out of the window, the dash
//    road.js    4.4 km of road as geometry     look.js  his paint + the scratches     rules.js  every number (pure)     data.js  words     state.js  what's saved
//  Here: Shuki on his chair in Tel Aviv, going from place to place, her car parked at Kilometer 101 (+ the pumps, THE MILK RUN), the bench at the end,
//  a page closed on the road.
//  ctx.rental = { on, out, go(), resume(), leave101(rt), dress101(rt), milk101(rt), choice(), S, debug } · events rental:out / drive / hit / hand / milk / can / back · ?rental=0
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { transit as card, enterRoom, cardHide } from "../abroad/kit.js";
import { region, S as AB } from "../abroad/region.js";
import { addPiece, herLocal, inTlv } from "../telaviv/index.js";
import { toWorld } from "../town/plan.js";
import { Parts, mats, person } from "../jerusalem/geo.js";
import { CAR as PARK101, PUMP } from "../km101/place.js";
import { tone } from "../interiors/fx.js";
import { SWITCH, ROOM, SHUKI, LOT, MILKRUN, BENCH } from "./data.js";
import { RENT, GAS, MILK } from "./rules.js";
import { start, stop, speak, driveDebug } from "./drive.js";
import { at, AT } from "./road.js";
import { parkedCar, desk, back, shoot } from "./lot.js";
import { S, X } from "./state.js";
const transit = (next, line, sub, hold, mark = "road") => card(next, line, sub, hold, mark);

if (typeof location !== "undefined" && new URLSearchParams(location.search).get("rental") === "0") SWITCH.on = false;
const isOn = () => SWITCH.on && ctx.enabled("rental") && region.abroad, pick = a => a[Math.floor(Math.random() * a.length)];
const here = () => { AB.at = "road"; saveSoon(); };

/** To the lot (from a street, a room, the road): behind the card. */
const rest = () => !!(ctx.sherut && ctx.sherut.rest && ctx.sherut.rest());
/** Shabbos, Yom Tov: nobody drives. The car stays where it stood; the day passes at Kilometer 101 (water, Salim, the sky), or in the city if she has no car out. */
function quiet() { const O = S.out, far = !!(O && O.gone && ctx.km101 && ctx.km101.on); if (far) { O.at = "k101"; O.s = AT.k101; } saveSoon(); AB.at = far ? "km101" : "telaviv"; saveSoon(); emit("rental:rest", {}); transit(() => { stop(); if (far) return void ctx.km101.go(); const D = ctx.abroad.destinations().find(d => d.id === "telaviv"); ctx.abroad.arrive(() => D.go()).then(ok => { if (!ok) ctx.abroad.startAbroad(); }); }, LOT.rest[0], LOT.rest[1], 3.4, "stars"); return true; }
export function lot(line = "🚗 " + LOT.title, sub = "it's two minutes. it's not two minutes") { if (rest()) return quiet(); here(); transit(() => enterRoom(ROOM, { exit: leftLot }), line, sub, 0.8); return true; }
function leftLot() {
    const w = X.leave; X.leave = ""; if (w === "drive") return road(); if (w === "rest") return quiet();
    AB.at = "telaviv"; saveSoon(); const D = ctx.abroad.destinations().find(d => d.id === "telaviv"); transit(() => ctx.abroad.arrive(() => D.go()).then(ok => { if (!ok) ctx.abroad.startAbroad(); }), "🏖️ Tel Aviv", "Shuki drives you back. he talks the whole way", 0.7);
}
/** Onto the road where her car stands. */
export function road() {
    const O = S.out; if (!O) return lot(); if (rest()) return quiet(); here(); O.gone = true; const from = O.at, s = from === "lot" ? 8 : O.s, d = from === "k101" ? 8.5 : from === "end" ? 4.6 : null;
    transit(() => { ensureModels(["lulu", "luluPerson"]).then(() => { try { start({ s, dir: from === "k101" && O.crates ? -1 : O.dir || 1, d, onStop: stopped }); } catch (e) { console.error("[rental] road", e); stop(); lot(); return; } O.at = "road"; saveSoon(); requestAnimationFrame(() => cardHide()); }); }, "🚗 The road south", from === "lot" ? "the key turns on the third try" : "it starts. nobody's more surprised than the car", 0.6); return true;
}
/** She stopped somewhere on purpose. */
function stopped(where) {
    if (where === "end") return bench(); const O = S.out;
    if (where === "k101") { O.dir = X.D ? X.D.dirNow : 1; saveSoon(); AB.at = "km101"; saveSoon(); return transit(() => { stop(); ctx.km101.go(); }, "🐪 Kilometer 101", "you can smell it with the windows closed", 0.6); }
    transit(() => { stop(); enterRoom(ROOM, { exit: leftLot }); }, "🚗 " + LOT.title, "he's already counting", 0.6); here();
}
/** The lowest bench in the world: she gets out, sits, looks; the beach if there is one, or back to the car. */
async function bench() {
    const D = X.D; if (!D) return; const p = at(AT.end, -9.5), me = spawnPerson("luluPerson", {}); me.obj.position.set(p.x, 0.05, p.z); me.obj.rotation.y = p.h + Math.PI / 2; D.set.add(me.obj); me.update(0, { sit: true }); D.car.showDriver && D.car.showDriver(false); const O = S.out;
    const sea = ((ctx.sherut && ctx.sherut.stops()) || []).find(s => [].concat(s.land).includes("sea")); D.bench = { me, p }; const c = D.cam, q = at(AT.end + 3.5, -3.2), look = at(AT.end - 1, -16); D.hold = 1;
    D.benchCam = () => { c.position.set(q.x, 2.2, q.z); c.lookAt(look.x, 0.9, look.z); if (c.fov !== 56) { c.fov = 56; c.updateProjectionMatrix(); } }; D.benchCam();
    S.bench++; saveSoon(); let go = false;
    for (;;) { const rows = [sea ? BENCH.go : null, BENCH.stay, BENCH.back].filter(Boolean), i = await choose("Lulu", BENCH.say[(S.bench - 1) % BENCH.say.length], rows, { emoji: "🧂" }); if (X.D !== D) return; if (rows[i] === BENCH.stay) { D.benchCam(); await new Promise(r => { D.sitT = 4; D.sitR = r; }); if (X.D !== D) return; if (ctx.perks && ctx.perks.give) ctx.perks.give("rested", { mins: 15, from: "The lowest bench" }); continue; } go = rows[i] === BENCH.go; break; }
    if (go) { O.at = "end"; saveSoon(); AB.at = sea.id; saveSoon(); emit("rental:drive", { phase: "stop", where: "sea" }); return transit(() => { stop(); ctx.abroad.arrive(() => sea.go()).then(ok => { if (!ok) resume(); }); }, `${sea.emoji || "🌊"} ${sea.name}`, "the car waits. it's good at waiting", 0.6); }
    me.obj.removeFromParent(); D.car.showDriver && D.car.showDriver(true); D.bench = D.benchCam = null; D.hold = 0; D.done = false; O.at = "road";
}
export function resume() { const O = S.out; if (!O) return false; const r = ctx.interiorsCurrent; void r; if (O.at === "lot" && !O.gone) return lot(); return road(); }

// ── Kilometer 101 with the car outside: it stands there, the pumps work, Mazal has a job for somebody with a trunk ──
const mine = () => !!(S.out && S.out.at === "k101");
export function dress101(rt) {
    if (!isOn() || !mine()) return; const O = S.out, g = parkedCar(rt.set, O.hits); g.position.set(PARK101.x, 0, PARK101.z); g.rotation.y = Math.PI / 2; rt.cols.push({ id: "rental", x0: PARK101.x - 2.3, x1: PARK101.x + 2.3, z0: PARK101.z - 1.1, z1: PARK101.z + 1.1, on: true }); rt.lulu.obj.position.set(PARK101.x - 0.6, 0, PARK101.z - 3.6);
    rt.hot({ id: "rental", x: PARK101.x, z: PARK101.z - 1.9, r: 2.0, label: () => (rest() ? "The car is resting too" : LOT.keysRow), action: r => (rest() ? leave101(r) : drive101(r)) });
    rt.hot({ id: "pump", x: PUMP.x - 1.7, z: PUMP.z - 1.2, r: 1.7, label: () => `⛽ Fill it up · ${GAS.liter} 💰`, enabled: () => S.out && S.out.gas < 0.97 && !rest(), action: async r => { if (!r.pay(GAS.liter)) return r.say("Mazal", LOT.noGas, { emoji: "⛽" }); for (let i = 0; i < 6; i++) { tone(180 + i * 40, 0.1, "sine", 0.05); await r.wait(0.14); } S.out.gas = 1; saveSoon(); } });
}
function drive101(rt) { rt.opts.exit = () => road(); rt.leave(); }
/** Its way out with the car there: the car, or the van after all. → true when it's dealt with here */
export function leave101(rt) {
    if (!isOn() || !mine() || rest()) return false; (async () => { const i = await rt.choose("Lulu", "Shuki's car is over there. It's pretending not to know me.", [LOT.keysRow, "🚐 Take the sherut instead", "Stay"], { emoji: "🚗" }); if (rt.disposed) return; if (i === 0) drive101(rt); else if (i === 1) { if (!S.out.text) { S.out.text = 1; saveSoon(); setTimeout(() => { try { ctx.phone.text({ from: "SHUKI", emoji: "🚗", msg: LOT.lateLetter.replace(/^SHUKI: /, ""), dur: 5 }); } catch (e) { /* no phone */ } }, 40000); } ctx.sherut.ask(); } })(); return true;
}
/** Mazal's other business, when there's a trunk outside. → true when she took it (or said something) */
export async function milk101(rt, P) {
    if (!isOn() || !mine() || rest()) return false; const O = S.out; if (O.crates) { await rt.say("Mazal", MILKRUN.has, P); return true; } const max = Math.min(MILK.max, Math.floor((wallet.coins | 0) / MILK.crate)); if (max < 1) return false;
    const rows = [1, 2, 3, 4, 6].filter(n => n <= max), i = await rt.choose("Mazal", MILKRUN.ask, MILKRUN.rows(MILK.crate, max).concat("Just The Milk for me"), P); if (rt.disposed) return true; const n = rows[i]; if (!n) return false; if (!rt.pay(n * MILK.crate)) return true; O.crates = n; O.bags = n * MILK.bag; O.cold = 0; O.dir = -1; saveSoon(); emit("rental:load", { n }); await rt.say("Mazal", MILKRUN.go, P); return true;
}

// ── Shuki on his plastic chair on Rothschild, by the sherut's stop ──
const SPOT = { x: -14.6, z: -338, ry: Math.PI / 2 };
function street(group) {
    const before = group.children.length, P = new Parts(); person(P, SPOT.x, SPOT.z, SPOT.ry, { sit: true, top: SHUKI.colors.Top, bottom: SHUKI.colors.Bottom, hair: SHUKI.colors.Hair, seed: 5 }); P.box(0.5, 0.06, 0.5, SPOT.x, 0.42, SPOT.z, "#EDEDE6"); P.box(0.06, 0.6, 0.5, SPOT.x - 0.26, 0.72, SPOT.z, "#EDEDE6"); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) P.box(0.05, 0.4, 0.05, SPOT.x + a, 0.2, SPOT.z + b, "#D6D6CE");
    P.box(0.08, 1.15, 0.9, SPOT.x + 0.1, 0.58, SPOT.z + 1.15, "#B0352A", { rz: 0.14 }); P.box(0.08, 1.15, 0.9, SPOT.x - 0.18, 0.58, SPOT.z + 1.15, "#B0352A", { rz: -0.14 }); P.build(group, mats());
    const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d"); g.fillStyle = "#FFF3D6"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#B0352A"; g.textAlign = "center"; g.font = "800 58px Fredoka, Arial, sans-serif"; g.fillText("RENT", 128, 70); g.fillText("A CAR", 128, 130); g.fillStyle = "#2b1b2e"; g.font = "700 34px Fredoka, Arial, sans-serif"; g.fillText("it drives", 128, 200); g.font = "600 24px Fredoka, Arial, sans-serif"; g.fillText("(it has driven)", 128, 246); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.position.set(SPOT.x + 0.15, 0.62, SPOT.z + 1.15); m.rotation.set(0, Math.PI / 2, 0); m.rotateX(-0.14); group.add(m);
    const sit = group.children.slice(before); return { tick() { const v = !rest(); for (const o of sit) if (o.visible !== v) o.visible = v; }, dispose() { t.dispose(); m.geometry.dispose(); m.material.dispose(); } };
}
async function ask() { if (S.out) { resume(); return; } const i = await choose(SHUKI.name, LOT.streetAsk, LOT.streetRows, { emoji: SHUKI.emoji, color: SHUKI.color }); if (i === 0) lot(); }
on("boot", () => {
    if (!SWITCH.on || !ctx.enabled("rental")) return; addPiece("shuki", street);
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "shuki", r: 2.4, short: "RENT", pos: () => { const l = inTlv() && isOn() && !rest() ? herLocal() : null; if (!l || Math.hypot(l.x - SPOT.x, l.z - SPOT.z) > 4) return null; const w = toWorld(SPOT.x + 1.1, SPOT.z, {}); return { x: w.x, z: w.z }; }, label: () => (S.out ? "🚗 BACK TO SHUKI'S CAR" : LOT.street), act: ask });
    if (ctx.pins && ctx.pins.add) { ctx.pins.add({ id: "tlv:shuki", name: "Shuki's rental cars", icon: "🚗", cat: "town", town: "telaviv", local: [SPOT.x + 1.1, SPOT.z], essential: true, hidden: () => !inTlv() || !isOn() }); if (ctx.pins.good) ctx.pins.good("tlv:shuki", "🚗 the worst car in Israel → the road south, Kilometer 101, the lowest bench · 🥛 carry The Milk back to the city: it pays"); }
    // (a page closed on the road, a new day: she starts where the car is)
    if (ctx.abroad && ctx.abroad.addBed) ctx.abroad.addBed(a => { if (a !== "road" || !isOn()) return false; if (S.out && S.out.gone && S.out.at !== "lot") road(); else lot(); return true; });
});
const reset = () => { stop(); }; on("title", reset); on("run:start", reset);
ctx.rental = { get on() { return isOn(); }, get out() { return S.out ? JSON.parse(JSON.stringify(S.out)) : null; }, go: lot, resume, leave101, dress101, milk101, quiet, S,
    /** A row for "where to?" (features/sherut): her car, wherever it stands. */
    choice: () => (isOn() && !rest() && S.out && S.out.gone && AB.at !== "road" ? { id: "rental", name: "Shuki's car", emoji: "🚗", line: S.out.at === "k101" ? "it's at Kilometer 101" : "where you left it", fare: 0 } : null),
    debug: { S, X, lot, road, start, stop, stopped, desk, back, shoot, speak, bench, drive: driveDebug, RENT, GAS, MILK } };
void pick;
