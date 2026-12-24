// features/computer/nudnik.js — 🤖 THE NUDNIK (roadmap 118): the laptop no shop has. Baila made it, out of three others; it's dear, ugly, held together with tape, and it talks to machines. It opens things in the
// TOWN, on the spot, a few steps away: nudnikrules.js is the inside of a machine and the money, nudnikscreen.js what she sees, nudnikwords.js every line, this file the world round it:
//   Baila's folding table on Kings Hwy after dark · carrying it (the 🎒 chip, My stuff, under her bed) · what it can talk to, and what happens there · the bill, the policeman on his way, and the day
//   somebody looks in her bag: then it's gone for good, with a federal charge of its own
// Never another player, their coins or their things; never a hospital, a school, a shul, somebody poor, a betting place. Cartoon machines of cartoon companies and the city's meters. Not on Shabbos, abroad, in Dina's mode. With friends and strangers about: nudnikmates.js.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input, addTouchButton } from "../../input.js";
import { say, choose } from "../../core/dialog.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { hourOf } from "../../core/daytime.js";
import { Actor } from "../bigjobs/street.js";
import { buyExtra } from "../garage/buy.js";
import * as G from "./nudnikrules.js";
import * as SC from "./nudnikscreen.js";
import * as MATE from "./nudnikmates.js";
import * as DOORS from "./nudnikdoors.js";
import { NW, BAILA } from "./nudnikwords.js";

const Q = typeof location !== "undefined" ? (location.search.match(/[?&]nudnik=([^&]*)/) || [])[1] : "";
/** ITS OWN SWITCH: `?nudnik=0` turns it off for a page. Off = nobody sells it, and one she has stays in the bag. */
export const SWITCH = { on: Q !== "0" && Q !== "off" };
export const P = store("nudnik", G.blank(1 + Math.floor(Math.random() * 2e9))); { const o = G.sane(P, P.seed || 1); for (const k of Object.keys(P)) if (!(k in o)) delete P[k]; Object.assign(P, o); }
export const F = { force: {}, z: null, table: null, near: null, t: 0, psst: 0, can: false, face: null, busy: false, live: () => false, log: [] };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } }, pick = a => a[Math.floor(Math.random() * a.length)], roll = k => (F.force[k] != null ? F.force[k] : Math.random()), log = (ev, d = {}) => { F.log.push(Object.assign({ ev }, d)); if (F.log.length > 40) F.log.shift(); };
export const live = () => SWITCH.on && F.live();
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos), her = () => (onFoot() ? ctx.foot.pos : null), herSay = (t, s = 3) => safe(() => ctx.foot.say(ctx.foot.obj, t, s));
/** Nothing of it moves now. */
export const quiet = () => !live() || (F.force.holy != null ? F.force.holy : holyNow()) || !!safe(() => ctx.region.abroad, false) || !!(ctx.G && ctx.G.tutorial);
export const has = () => live() && P.own, carried = () => has() && P.at === "bag";
const law = o => safe(() => ctx.computer.evidence.add(Object.assign({ by: "nudnik" }, o)));

// ── what it can talk to: { id, key, x, z } she stands by ──
/** Another one (slice 3, and any feature): { id (a row in nudnikrules.js › TARGETS), near(p) → { key, x, z } | null, name, done(n, deep, at) } */
export const PLACES = [];
export const add = def => { PLACES.push(def); return def; };
const town = () => safe(() => (ctx.town.active ? ctx.town.id : ""), "");
add({ id: "meter", near(p) { let b = null, d = 1.9; for (const m of safe(() => ctx.useit.meters(), [])) { const q = Math.hypot(m.x - p.x, m.z - p.z); if (q < d) { d = q; b = { key: "meter:" + m.key.replace(/[^\w.-]/g, "."), x: m.x, z: m.z, y: 1.2, raw: m.key }; } } return b; },
    done(n, deep, a) { if (!deep) return; for (const m of safe(() => ctx.useit.meters(), [])) if (Math.hypot(m.x - a.x, m.z - a.z) < 45) safe(() => ctx.useit.payMeter(m.key, 240)); } });          // (…and the whole block parks for nothing for a while: Malka can't understand it)
/** Shloimy has machines in places nobody talks to at night. Never there. */
const NEVER = /hospital|clinic|school|campus|shul|yeshiva/i;
add({ id: "vend", near(p) { const a = safe(() => ctx.route.rivalNear(), null); return a && !NEVER.test(a.id) && Math.hypot(a.q.x - p.x, a.q.z - p.z) < 2.6 ? { key: "vend:" + a.key.replace(/[^\w.-]/g, "."), x: a.q.x, z: a.q.z, y: 1.1 } : null; } });
/** Which way a billboard looks (world, one metre long). */
const front = (b, w) => { const q = ctx.town.plan.world(b.x + Math.sin(b.rot), b.z + Math.cos(b.rot)); return { x: q.x - w.x, z: q.z - w.z }; };
add({ id: "board", near(p) { const L = safe(() => ctx.town.def.billboards, []); for (let i = 0; i < L.length; i++) { const w = ctx.town.plan.world(L[i].x, L[i].z); const f = front(L[i], w); if (Math.hypot(w.x - p.x, w.z - p.z) < 10 && (p.x - w.x) * f.x + (p.z - w.z) * f.z > 1.5) return { key: `board:${town()}.${i}`, x: w.x, z: w.z, y: 5.5, b: L[i], i }; } return null; },
    done(n, deep, a) { if (deep) { P.face = { town: town(), i: a.i, t: P.t }; F.hold = true; saveSoon(); payoff(a); } } });
const byDoor = (d, p, r = 3) => (d && Math.hypot(d.x - p.x, d.z - p.z) < r ? d : null);
/** Kumquat's own front on Kings Hwy: their thermostat has one button. */
const kumquat = () => safe(() => { const f = ctx.storefronts.debug.F.list.find(x => x.st && x.st.reserved === "phonestore" && x.door); return { x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz }; }, null);
add({ id: "therm", near(p) { const d = byDoor(kumquat(), p); return d ? Object.assign({ key: `therm:${town()}`, y: 1.6 }, d) : null; }, done(n, deep, a) { if (deep) warm(a); } });
/** A Maven comes out for air. */
function warm(a) { if (F.maven) F.maven.remove(); const m = F.maven = new Actor({ name: NW.cooked, emoji: "🍊", color: "#FF8A3D", key: "npcMan", colors: { Top: "#FF8A3D", Bottom: "#37474F" }, wear: [], far: 60, place: () => ({ x: a.x + a.nx * 1.1 - a.nz * 1.2, z: a.z + a.nz * 1.1 + a.nx * 1.2, h: Math.atan2(a.nx, a.nz) }) }); setTimeout(() => { if (F.maven === m && m.p) safe(() => ctx.foot.say(m.p.obj, pick(NW.warm), 4)); }, 1800); setTimeout(() => { if (F.maven === m) { m.remove(); F.maven = null; } }, 16000); }
add({ id: "payroll", near(p) { const d = byDoor(safe(() => ctx.corp.officeDoor("paving"), null), p); return d && d.town === town() ? { key: `payroll:${town()}`, x: d.x, z: d.z, y: 1.6 } : null; }, done(n, deep) { if (deep) safe(() => ctx.corp.effect("paving", { rep: -1 }, "a payroll that counts wrong")); } });
/** The city's speed cameras: it looks at a pigeon for a while (tampering's own flag: nobody gets a ticket from it, she or anybody). */
add({ id: "cam", near(p) { let b = null, m = 5; for (const s of safe(() => ctx.tamper.sites(), [])) { if (s.kind !== "lens") continue; const q = Math.hypot(s.x - p.x, s.z - p.z); if (q < m && !safe(() => ctx.tamper.flag("blind", s.x, s.z), null)) { m = q; b = { key: "cam:" + s.id.replace(/[^\w.-]/g, "."), x: s.x, z: s.z, y: 3, site: s.id }; } } return b; }, done(n, deep, a) { if (deep) F.camRes = safe(() => ctx.tamper.raise(a.site, { force: true, via: "phone" }), "?"); } });
// (a garage door, the gallery's alarm: nudnikdoors.js)
add({ id: "garage", near(p) { const g = DOORS.nearGarage(p); return g ? Object.assign({ key: "garage:" + g.home.replace(/[^\w.-]/g, "."), y: 1.5 }, g) : null; }, done(n, deep, a) { if (deep) DOORS.open(a, true); } });
add({ id: "alarm", near: p => DOORS.nearAlarm(p), done(n, deep) { if (deep) DOORS.lull(); } });
/** The one she's standing by. */
export function target() { const p = her(); if (!p || !town()) return null; for (const d of PLACES) { const a = safe(() => d.near(p), null); if (a) return Object.assign(a, { id: d.id, def: d }); } return null; }

// ── going in ──
/** → "" (it's open) | why not */
export function go(a = target()) {
    if (!a || F.busy || quiet() || !carried()) return "no"; const n = G.T.food; if (!wallet.spend(n)) { herSay(NW.hungry); return "food"; }
    const run = G.begin(P, a.id, a.key), t = G.TARGETS[a.id], o = ctx.foot.obj; saveSoon(); if (o) { o.rotation.y = Math.atan2(a.x - o.position.x, a.z - o.position.z); safe(() => ctx.foot.person.act("tap")); } P.ins++;
    const ok = SC.open({ id: a.id, name: t.name, P, run, help: MATE.help, helper: MATE.MW.helper,
        heart: deep => { log("heart", { id: a.id, deep }); emit("nudnik:in", { target: a.id, deep }); },
        caught() { MATE.end(0, 0, a); const c = G.caught(P, run, roll("cop")), bill = Math.min(c.bill, Math.max(0, wallet.coins | 0)); if (bill) wallet.spend(bill); law({ what: NW.evCaught, weight: c.weight, fed: true }); saveSoon(); F.cop = c.cop ? { x: a.x, z: a.z } : null; log("caught", { id: a.id, bill, cop: c.cop }); emit("nudnik:out", { target: a.id, how: "caught", pay: -bill }); emit("stat", { id: "nudnikCaught", n: 1 }); return { lines: [NW.caught.lost, bill ? NW.caught.bill(bill) : NW.caught.free].concat(c.cop ? [NW.caught.cop] : []) }; },
        done(pay, deep) { const n = MATE.end(G.done(P, run, deep), deep, a); if (n) wallet.add(n); if (deep) { law({ what: t.note, weight: t.weight * deep, fed: deep > 1 || !!t.fed }); if (a.def.done) safe(() => a.def.done(n, deep, a)); emit("stat", { id: "nudnikIns", n: 1 }); } saveSoon(); log("out", { id: a.id, n, deep }); emit("nudnik:out", { target: a.id, how: deep ? "out" : "left", pay: n }); if (n) { spill(a, n); H.toast(`+${n} 💰`, "gold", { key: "nudnik" }); } setTimeout(() => herSay(pick(deep ? NW.left : NW.nothing)), 700); },
        closed(c) { lend(null); if (c && F.cop) { const q = F.cop; F.cop = null; setTimeout(() => safe(() => ctx.foot.startChase({ x: q.x + 11, z: q.z + 7 }, { charges: [NW.charge.name] })), 500); } } });
    if (!ok) { wallet.add(n); P.ins--; return "busy"; } MATE.begin(a); lend("nudnik"); return "";
}
/** While she plays it stays in her hand, for everybody who looks. */
const lend = id => safe(() => ctx.houseitems.lend(id));
/** Somebody else talked to a machine here: the same picture, no coins in it for this player. */
function show(t, q) { if (DOORS.show(t, q)) return; if (t === "cam") return; /* (no coins in it; its flag is everybody's already: tamper) */ if (t === "board") { const L = safe(() => ctx.town.def.billboards, []), i = L.findIndex(b => { const w = ctx.town.plan.world(b.x, b.z); return Math.hypot(w.x - q.x, w.z - q.z) < 3; }); if (i >= 0) { F.guest = { town: town(), i, until: (ctx.time || 0) + 120 }; face(); } return; } spill({ x: q.x, z: q.z, y: 1.1 }, 40); tone(880, 0.09, "triangle", 0.05, 1200); }
/** Coins jump out of it (drawn, not counted: what she carries out is paid once, above). */
function spill(a, n) { const fx = ctx.car && ctx.car.fx; if (!fx || !fx.burst) return; for (let i = 0; i < Math.min(4, 1 + n / 20); i++) setTimeout(() => safe(() => fx.burst(a.x, a.y || 1.1, a.z, 12, 3, [1, 0.8, 0.25], 0.4, 0.7)), i * 160); }

// ── her face on the billboard, for a played day ──
/** The picture she did it for: she steps back and looks up, the lens has her AND the billboard, and it changes. A push of the stick ends it. */
function payoff(a) {
    const w = { x: a.x, z: a.z }, f = front(a.b, w), P0 = ctx.foot.person, from = new THREE.Vector3(), look = new THREE.Vector3(); let t = 0, on = false; const change = () => { if (on) return; on = true; F.hold = false; face(); [523, 659, 880].forEach((n, i) => tone(n, 0.14, "triangle", 0.08, 0, i * 0.08)); if (F.face) burst(F.face.m.position); };
    const ok = !!P0 && safe(() => ctx.foot.script({
        update(dt) { t += dt; const o = P0.obj; P0.face(w.x, w.z, dt, 8); P0.update(dt, { cheer: t > 1.5 }); if (t > 1.1) change(); ctx.foot.debug.F.pos.set(o.position.x, 0, o.position.z); return t < 4.6 && !(t > 1.8 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.35); }, abort() { change(); },
        camera(dt) { if (!ctx.cam || !ctx.cam.cinematic) return false; const o = P0.obj.position, up = ctx.camera.aspect < 1, back = up ? 9 : 7, s = up ? 1.2 : 3.2; from.set(o.x + f.x * back + f.z * s, 1.9, o.z + f.z * back - f.x * s); look.set((o.x + w.x) / 2, up ? 3.9 : 3.5, (o.z + w.z) / 2); ctx.cam.cinematic(from, look, dt, t < 0.1 ? 30 : 3, up ? 72 : 62); return true; } }), false); if (!ok) change();
}
const burst = p => { const fx = ctx.car && ctx.car.fx; if (fx && fx.burst) safe(() => fx.burst(p.x, p.y, p.z, 22, 5, [1, 0.6, 0.8], 0.5, 0.9)); };
/** 🚪 For another feature with bigger plans for a sign (features/hands: several laptops on one): the billboards of the town she's in, and what one of them says on THIS screen for a while. */
export const signs = { list: () => safe(() => ctx.town.def.billboards.map((b, i) => { const w = ctx.town.plan.world(b.x, b.z), f = front(b, w); return { id: `${town()}.${i}`, i, x: w.x, z: w.z, h: Math.atan2(f.x, f.z), y: F.faceY || 6.35, w: 9.6, tall: 4.3 }; }), []),
    say(i, o = {}) { if (!live() || !safe(() => ctx.town.def.billboards[i], null)) return false; F.guest = { town: town(), i, until: (ctx.time || 0) + Math.min(600, +o.secs || 120), title: String(o.title || "LULU!").slice(0, 12), line: String(o.line || "no reason").slice(0, 26), force: true, n: (F.said = (F.said | 0) + 1) }; face(); return true; } };
function face() {
    const own = !F.hold && !(F.guest && F.guest.force && F.guest.until > (ctx.time || 0)) && P.face && P.t - P.face.t < G.T.day && P.face.town === town(), f = own ? P.face : F.guest && F.guest.until > (ctx.time || 0) ? F.guest : null, want = f && live() && f.town === town(), k = want ? f.town + f.i + (f.n || "") : ""; if (F.face && F.face.k === k) return; if (F.face) { F.face.m.removeFromParent(); F.face.m.geometry.dispose(); F.face.m.material.map.dispose(); F.face.m.material.dispose(); F.face = null; } if (!want) return; const b = safe(() => ctx.town.def.billboards[f.i], null); if (!b) return;
    const c = document.createElement("canvas"); c.width = 768; c.height = 344; const g = c.getContext("2d"); g.fillStyle = "#FFD6E8"; g.fillRect(0, 0, 768, 344); g.fillStyle = "#FF8FBF"; for (let i = 0; i < 16; i++) { g.save(); g.translate(230, 180); g.rotate(i * Math.PI / 8); g.fillRect(0, -16, 620, 32); g.restore(); } g.lineWidth = 7; g.strokeStyle = "#2b1b2e"; g.lineJoin = "round"; const F2 = (col, fn) => { g.fillStyle = col; g.beginPath(); fn(); g.closePath(); g.fill(); g.stroke(); };
    F2("#6B3A22", () => g.ellipse(230, 190, 128, 138, 0, 0, 7)); F2("#FFD9B8", () => g.ellipse(230, 205, 92, 100, 0, 0, 7)); F2("#6B3A22", () => { g.moveTo(134, 190); g.quadraticCurveTo(150, 84, 236, 92); g.quadraticCurveTo(320, 90, 326, 190); g.quadraticCurveTo(286, 130, 226, 138); g.quadraticCurveTo(168, 140, 134, 190); }); for (const x of [196, 266]) { F2("#fff", () => g.ellipse(x, 202, 15, 20, 0, 0, 7)); g.fillStyle = "#2b1b2e"; g.beginPath(); g.arc(x + 3, 206, 9, 0, 7); g.fill(); } g.fillStyle = "rgba(233,30,99,.35)"; for (const x of [168, 292]) { g.beginPath(); g.arc(x, 236, 17, 0, 7); g.fill(); } g.beginPath(); g.arc(230, 238, 34, 0.25, Math.PI - 0.25); g.stroke();
    for (const [x, y] of [[152, 92], [308, 92]]) F2("#E91E63", () => { g.moveTo(x, y); g.lineTo(x - 34, y - 22); g.lineTo(x - 34, y + 22); g.lineTo(x, y); g.lineTo(x + 34, y - 22); g.lineTo(x + 34, y + 22); }); g.fillStyle = "#2b1b2e"; g.textAlign = "center"; g.font = "800 82px Fredoka, Arial"; g.fillText(f.title || "LULU!", 560, 160, 350); g.font = "700 34px Fredoka, Arial"; g.fillText(f.line || "no reason", 560, 216, 360); g.font = "600 22px Fredoka, Arial"; g.fillText("(paid for by nobody)", 560, 262);
    const w = ctx.town.plan.world(b.x, b.z), q = ctx.town.plan.world(b.x + Math.sin(b.rot), b.z + Math.cos(b.rot)), ry = Math.atan2(q.x - w.x, q.z - w.z), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.3), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.8 })); m.position.set(w.x + Math.sin(ry) * (F.faceOff || 0.45), F.faceY || 6.35, w.z + Math.cos(ry) * (F.faceOff || 0.45)); m.rotation.y = ry; m.name = "NudnikFace"; ctx.scene.add(m); F.face = { k, m };
}

// ── having it, and not having it any more ──
export function buy() { if (P.own) return { ok: false, why: "owned" }; const n = price(), r = buyExtra("computer", "nudnik", n); if (!r.ok) return r; P.own = true; P.at = "bag"; P.bought++; saveSoon(); emit("computer:buy", { id: "nudnik", price: n }); return { ok: true, paid: n }; }
export const price = () => Math.round(G.T.price * Math.pow(G.T.dearer, Math.min(6, P.bought)) / 50) * 50;
/** Somebody found it on her. It never comes back: Baila makes another. how: "stop" | "raid" | "caught" | "jfk" */
export function taken(how) { if (!P.own) return false; P.own = false; P.at = ""; saveSoon(); safe(() => ctx.houseitems.carrying === "nudnik" && ctx.houseitems.hold("")); law({ what: NW.evCaught, weight: 2.5, fed: true }); log("taken", { how }); emit("nudnik:taken", { by: how }); safe(() => ctx.phone.text({ from: "🤖 " + NW.name, emoji: "🤖", color: "#6D7F63", msg: NW.taken[how], thread: "nudnik", title: NW.name, need: true, dur: 6 })); setTimeout(() => herSay(NW.lulu[P.bought % 2]), 5000); return true; }
export function move(to) { if (!has() || !["bag", "home"].includes(to)) return false; P.at = to; saveSoon(); safe(() => ctx.houseitems.carrying === "nudnik" && ctx.houseitems.hold("")); return true; }
// (a stop that isn't let go ends at the booking desk, and there they look in her bag: always for the Nudnik's own charge, now and then for another)
on("law:booked", e => { if (!carried()) return; const mine = ((e && e.charges) || []).some(c => /MACHINE TO TALK/.test(String(c))); if (mine || roll("stop") < G.T.bag.stop) taken(mine ? "caught" : "stop"); });
on("computer:raid", e => { if (!e || e.stage !== "taken" || !has()) return; if (P.at === "bag" || roll("raid") < G.T.bag.raid) taken("raid"); else safe(() => ctx.phone.text({ from: "🤖 " + NW.name, emoji: "🤖", color: "#6D7F63", msg: NW.taken.quiet, thread: "nudnik", title: NW.name, need: true, dur: 5 })); });

// ── what it looks like ──
let PROTO = null;
export function model() {
    if (PROTO) return PROTO.clone(true); const K = new Kit(); K.box(0.2, 0.022, 0.27, "#6D7F63", -0.1, 0.011, 0, { rz: 0.02 }).box(0.19, 0.03, 0.25, "#4553A8", 0.09, 0.015, 0.006, { ry: 0.05 }).box(0.1, 0.045, 0.09, "#CFD8DC", 0.13, 0.03, -0.12, { ry: 0.05 }).box(0.075, 0.012, 0.014, "#263238", 0.13, 0.053, -0.12, { ry: 0.05 }).box(0.17, 0.02, 0.24, "#B5654A", -0.05, 0.036, 0.004, { ry: -0.07 }).box(0.06, 0.05, 0.29, "#E2CD96", 0.0, 0.025, 0, { ry: 0.03, rz: 0.02 }).box(0.33, 0.052, 0.035, "#E2CD96", 0.01, 0.026, 0.07, { ry: -0.12 }).cyl(0.004, 0.004, 0.13, "#90A4AE", -0.14, 0.09, -0.11, { rz: 0.3 }).ball(0.012, "#E91E63", -0.16, 0.152, -0.11).cyl(0.016, 0.016, 0.004, "#FFF59D", -0.02, 0.048, -0.06, {}, 12).cyl(0.022, 0.022, 0.004, "#FFF59D", -0.075, 0.048, -0.055, {}, 14).cyl(0.007, 0.007, 0.006, "#212121", -0.016, 0.049, -0.056, {}, 8).cyl(0.009, 0.009, 0.006, "#212121", -0.07, 0.049, -0.05, {}, 8);
    PROTO = new THREE.Group(); PROTO.add(K.build("Nudnik")); return PROTO.clone(true);
}
const hand = () => { const g = new THREE.Group(), m = model(); m.rotation.set(0, 0, Math.PI / 2 - 0.1); m.position.set(0.05, 0.02, 0.05); g.add(m); return g; };

// ── 🔧 Baila, Kings Hwy, after dark ──
export const BAT = { town: "midwood", local: [-16.6, -164.6], face: [-0.217, 0.976], hours: [19.5, 3] };
const evening = () => { const h = F.force.hour != null ? F.force.hour : safe(() => (typeof ctx.atmos.clock === "number" ? hourOf(ctx.atmos.clock) : null), null) ?? safe(() => { const d = worldNow(); return d.getHours() + d.getMinutes() / 60; }, 12); return h >= BAT.hours[0] || h < BAT.hours[1]; };
function baila() {
    const want = !quiet() && town() === BAT.town && evening(); if (!want) { if (F.z && !F.busy) { F.z.remove(); F.z = null; } if (F.table && !F.busy) { F.table.removeFromParent(); F.table = null; } return; }
    if (!F.z) F.z = new Actor(Object.assign({ name: BAILA.name, emoji: BAILA.emoji, color: BAILA.color, key: "npcWoman", colors: { Top: "#7B3F61", Bottom: "#2E2A33", Hair: "#4E342E" }, wear: ["specs"], far: 80 }, BAT));
    const w = ctx.town.plan.world(BAT.local[0], BAT.local[1]), p = her() || (ctx.car && ctx.car.pos), near = p && Math.hypot(w.x - p.x, w.z - p.z) < 80; if (F.table && !near) { F.table.removeFromParent(); F.table = null; } if (!near || F.table) return;
    const g = new THREE.Group(), K = new Kit(); K.box(1.5, 0.035, 0.6, "#CFC4B2", 0, 0.74, 0); for (const s of [-1, 1]) K.box(0.03, 0.8, 0.03, "#78909C", s * 0.62, 0.37, 0.18, { rx: 0.35 }).box(0.03, 0.8, 0.03, "#78909C", s * 0.62, 0.37, -0.18, { rx: -0.35 }); K.box(0.16, 0.1, 0.12, "#37474F", -0.56, 0.8, 0.05).cyl(0.012, 0.012, 0.3, "#90A4AE", 0.6, 0.9, -0.15).cone(0.09, 0.11, "#FBC02D", 0.55, 1.07, -0.1, { rz: 0.5 }).ball(0.035, "#FFF9C4", 0.53, 1.02, -0.09, { m: "glow" }).cyl(0.055, 0.055, 0.03, "#E2CD96", -0.36, 0.773, 0.17, {}, 14).cyl(0.055, 0.055, 0.03, "#B0BEC5", -0.25, 0.773, 0.2, {}, 14).box(0.2, 0.012, 0.03, "#C62828", 0.36, 0.765, 0.2, { ry: 0.4 }); g.add(K.build("BailaTable", { shadow: true })); if (!P.own) { const m = model(); m.position.set(0.05, 0.76, 0.02); m.rotation.y = 0.2; g.add(m); }
    const f = ctx.town.plan.world(BAT.local[0] + BAT.face[0] * 0.75, BAT.local[1] + BAT.face[1] * 0.75), q = ctx.town.plan.world(BAT.local[0] + BAT.face[0] * 3, BAT.local[1] + BAT.face[1] * 3); g.position.set(f.x, 0.02, f.z); g.rotation.y = Math.atan2(q.x - f.x, q.z - f.z); g.name = "Baila"; ctx.scene.add(g); F.table = g; F.tableOwn = P.own;
}
/** Somebody told her about Baila: from now on there's a pin. (Getzel, an odd job, features/weave's Back Pages: ctx.computer.nudnik.heard()) */
export function heard(by = "") { if (!live() || P.heard) return false; P.heard = 1; saveSoon(); pin(); log("heard", { by }); return true; }
function pin() { if (P.heard && live()) safe(() => { ctx.pins.add({ id: "baila", name: BAILA.name, icon: BAILA.emoji, cat: "town", town: BAT.town, local: BAT.local, sub: BAILA.pin, hidden: () => !live() }); ctx.pins.discover("baila"); }); }
export async function talk() {
    const a = F.z, o = { emoji: BAILA.emoji, color: BAILA.color, person: a && a.p }, n = price(); if (F.busy) return; F.busy = true; if (a) a.talking = true; heard("herself");
    try {
        if (P.own) { const k = P.said.tip = (P.said.tip | 0) + 1; saveSoon(); await say(BAILA.name, BAILA.tips[(k - 1) % BAILA.tips.length], o); return; }
        const i = await choose(BAILA.name, P.bought ? BAILA.again : pick(BAILA.hi), [BAILA.ask[0], BAILA.buy(n), BAILA.ask[2]], o); if (i === 0) { for (const t of BAILA.what) await say(BAILA.name, t, o); const j = await choose(BAILA.name, "So?", [BAILA.buy(n), BAILA.ask[2]], o); if (j !== 0) return; } else if (i !== 1) return;
        const r = buy(); if (!r.ok) return void await say(BAILA.name, BAILA.poor, o); if (F.table) { F.table.removeFromParent(); F.table = null; } tone(523, 0.1, "triangle", 0.08, 784); await say(BAILA.name, pick(BAILA.sold), o); await say(NW.name, "Hello. HELLO. Is this the bag? I've been in better bags.", { emoji: "🤖", color: "#6D7F63", noPerson: true });
    } finally { F.busy = false; if (a) a.talking = false; }
}

// ── the button, the whisper, the clock ──
addTouchButton({ id: "nk_go", emoji: "🤖", label: "PSST", action: "item", visible: () => F.can });
export function wire(alive) {
    F.live = alive; DOORS.wire(live); MATE.wire(live, show, carried); const HI = ctx.houseitems; safe(() => ctx.fedprison.tag("GETTING A MACHINE TO TALK")); safe(() => ctx.law.addCharge(Object.assign({ key: "GETTING A MACHINE TO TALK", weight: 3, nudge: "hurt" }, NW.charge)));
    if (HI && HI.addCarry) HI.addCarry({ id: "nudnik", on: () => carried() && onFoot(), emoji: "🤖", name: NW.name, make: hand, plan() { const a = quiet() ? null : target(); return a ? { label: "🤖 " + NW.talk(NW.of[a.id] || a.def.name), short: NW.short } : { label: "🤖 " + NW.away, short: "AWAY" }; }, use() { const a = quiet() ? null : target(); if (!a) return "away"; go(a); return ""; } });
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "baila", r: 2.5, first: true, short: "LOOK", pos: () => (F.z && F.z.p && !F.busy && onFoot() && !ctx.dialogOpen ? F.z.p.obj.position : null), label: () => "🔧 " + BAILA.label, act() { talk().catch(e => { F.busy = false; console.error("[nudnik]", e); }); return true; } });
    safe(() => ctx.phone.add({ kind: "owned", id: "nudnik", order: 61, head: NW.name, headIcon: "🤖", visible: has, row: () => ({ icon: "🤖", color: "#6D7F63", title: NW.name, sub: NW.sub[P.at] }), render: page })); pin();
}
function page(el, api) {
    const home = ["home", "mine"].includes(safe(() => ctx.computer.here(), "")) || !!safe(() => ctx.computer.debug.raid.atDesk(), null), T = t => (api && api.toast ? api.toast(t) : H.toast(t)); el.innerHTML = `<div class="ml-list"><div class="ml-one"><span class="ml-pic">${SC.FACE}</span><span><b>${NW.name}</b><small>${NW.sub[P.at]}</small><small>Been inside ${P.out} machines. ${P.caught ? `The vacuum got it ${P.caught === 1 ? "once" : P.caught + " times"}.` : "The vacuum has never got it."}</small></span><div>${home ? `<button class="btn" data-nkm="${P.at === "bag" ? "home" : "bag"}">${P.at === "bag" ? NW.sub.hide : NW.sub.along}</button>` : ""}</div></div></div>`;
    const b = el.querySelector("[data-nkm]"); if (b) b.addEventListener("click", () => { const to = b.dataset.nkm; if (move(to)) { T(to === "home" ? NW.sub.hid : NW.sub.took); page(el, api); } });
}
on("stat", e => { if (e && e.id === "oddJobs") heard("odd jobs"); });
hook("hud", dt => {
    dt = dt || 0.033; if (live()) P.t += dt; if (F.can && (input.pressed || {}).item && !safe(() => ctx.houseitems.inHand, false)) { F.can = false; go(); return; } F.t -= dt; if (F.t > 0) return; F.t = 0.4; if (!/^(footRun|playing)$/.test(ctx.state || "") || !ctx.scene) { F.can = false; return; } if (F.table && F.tableOwn !== P.own) { F.table.removeFromParent(); F.table = null; } baila(); face();
    const a = onFoot() && carried() && !quiet() && ctx.foot.phase === "walk" && !ctx.dialogOpen && !ctx.paused ? target() : null; F.can = !!a && !safe(() => ctx.houseitems.inHand, false) && !safe(() => ctx.foot.debug.F.chase, null); if ((F.psst -= 0.4) < 0 && a && F.near !== a.key) { F.near = a.key; F.psst = 40; herSay("🤖 " + pick(NW.psst[a.id] || NW.psst.meter), 3.4); } if (!a) F.near = null;
});
on("town:leave", () => { if (F.face) { F.face.m.removeFromParent(); F.face = null; } if (F.table) { F.table.removeFromParent(); F.table = null; } });
export const nudnikDebug = { G, P, F, SC, SWITCH, target, go, buy, taken, move, talk, baila, face, heard, price, BAT, PLACES, quiet, model, evening, MATE, DOORS, signs, payoff };
/** ctx.computer.nudnik */
export const api = { get owned() { return has(); }, get inBag() { return carried(); }, take: how => taken(["stop", "raid", "caught", "jfk"].includes(how) ? how : "stop"), heard, add, signs, debug: nudnikDebug };
