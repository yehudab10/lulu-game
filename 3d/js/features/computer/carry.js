// features/computer/carry.js — 🎒 A LAPTOP IS A THING (roadmap 118). She carries it, puts it down, forgets it, has it stolen, and gets it back on her own feet.
//
//   in her bag    on the 🎒 hand chip (features/houseitems › addCarry) and in 🔑 My stuff; in her hand the button says what it does HERE: open it · stand it on the hood · put it away
//   lying there   on the bench she got up from, on the hood of her car (drive off with it there and it slides off). It lies where it lies; a few steps on she notices. Walked away from for long,
//                 somebody picks it up: an honest one brings it to the precinct, another one sells it to Zundel
//   stolen        underworld's pickpocket (thief, below: he asks as he asks about her jewelry): the same tail, the same window, the same ways to stop him; got away = Zundel has it
//   back          walk back · the lost property box at the precinct (what's stuck on the lid?) · Zundel's blanket on Avenue J: prove it, pay for it, or take it and run
//   a Kumquat     tells a Kumquat phone where it is, whoever has it
// NOTHING COMES BACK BY ITSELF, and there's no clock on anything (the owner, 2026-12-23). Her apps are at every computer all the while: a laptop is the thing, not what she made on it.
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input, addTouchButton } from "../../input.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { textPlane } from "../../core/sets.js";
import { Kit } from "../decor/props.js";
import { say, choose } from "../../core/dialog.js";
import { holyNow } from "../storefronts/hours.js";
import { Actor } from "../bigjobs/street.js";
import { SV, R, GONE, bag, put, carries, putOnDesk } from "./state.js";
import { bagWhy, openBag, make, STREET } from "./lap.js";
import { stickerUrl, svgOf } from "./kumquatmodel.js";

export const W = { live: () => false, lie: null, ride: null, beside: null, off: 0, told: "", z: null, blanket: null, busy: false, force: {}, t: 0, log: [] };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } }, pick = a => a[Math.floor(Math.random() * a.length)], roll = k => (W.force[k] != null ? W.force[k] : Math.random());
const log = (ev, d = {}) => { W.log.push(Object.assign({ ev }, d)); if (W.log.length > 40) W.log.shift(); }, name = id => R.BY_ID[id].name, short = id => (R.BY_ID[id].sys === "kumquat" ? "Kumquat" : "laptop");
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos), herSay = (t, sec = 3) => safe(() => ctx.foot.say(ctx.foot.obj, t, sec)), her = () => (onFoot() ? ctx.foot.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null);
const town = () => safe(() => (ctx.town.active ? ctx.town.id : ""), "") || "", lost = () => SV.own.filter(id => R.gone(SV, id) && !GONE.is(id)), inside = id => SV.at[id] || {};
/** A Kumquat phone (a 7 or better) knows where her Kumquats are. */
export const knows = id => R.BY_ID[id].sys === "kumquat" && safe(() => ctx.phonestore.model().tier, 0) >= 1;

export const CW = {
    open: "Open it", hood: "Open it on the hood", away: "Put it away", sit: "Sit down with it", take: "Take your laptop",
    light: ["My bag is light. Why is my bag light?", "…I had a laptop a minute ago."], slid: ["What was that noise?", "…Something just got off the car."], onHood: ["My laptop is on the hood. It's fine. It likes the wind."],
    where: { home: "In your room.", bag: "In your bag.", out: n => `You left it ${n}.`, handed: "Somebody picked it up. People bring what they find to the precinct.", sold: "Somebody picked it up. It may have been the wrong somebody.", knowsHanded: "It's at the precinct. It says it's fine there.", knowsSold: "It's on a blanket on Avenue J. It says the sun is nice.", box: "In a box, at the precinct, in Evidence.", desk: "On the desk in your room." },
    way: "Show me the way", along: "Put it in my bag", desk: "Put it on my desk", packed: "In your bag.", desked: "On your desk.", on: "It's on your Map.", openIt: "Open it here", putDown: "Leave it here", left: "It stays here. You'll remember. Probably.", cantLeave: "Not here. On a sidewalk or a bench.", none: "Nothing in your bag.",
    prop: { hot: "Lost property", who: "Officer Pomerantz", hi: "Lost property. We have eleven gloves, a trombone, and a laptop or two. What's stuck on the lid of yours?", no: ["That one belongs to Mr. Adler. He comes in and visits it. Look again.", "No. Think. You see that lid every day."], yes: ["That's the one. Sign here. And here. The second one is for my daughter, she collects them.", "It's yours. Somebody walked eleven blocks to bring it. Be like that person."], sold: "No laptop came in today. You know who sells what people find? Zundel, on Avenue J. He has a blanket. I didn't tell you that.", drop: "I'll come back" },
    z: { name: "Zundel", hi: ["I don't steal. I find. I find very early in the morning.", "Everything on the blanket has a story. The stories are extra."], mine: "That's my laptop", ask: "Yours? Everybody says that. What's on the lid?", right: ["…It's on the lid. All right. Take it. I polished it for you, and you don't even ask.", "Fine. FINE. I was only holding it. On a blanket. With a price."], wrong: ["Ha! See? That's somebody else's lid. Look at it from far away and try again.", "No. But it was a good try. I respect a good try."], buy: n => `Buy it for ${n} coins`, poor: "With THAT you can have a glove.", bought: "Sold! …You know, I had a feeling it was yours. Fits you.", run: "Take it and run", ran: ["HEY! HEY! …Tell your friends about me!", "THIEF! …of your own things! It's complicated!"], cop: "RUNNING OFF WITH A LAPTOP (HER OWN)", no: "Just looking", label: "See what Zundel found", other: ["One glove. Left. It's looking for a right.", "This lamp was in a very happy home. They told me so. Through the window.", "A trophy for second place. First place, they keep."] },
    thief: { warn: ["Lulu, your laptop! That boy is looking at it!", "Mamele, hold on to that computer."], reach: "He wants the laptop!", ran: "He has your laptop!", stole: "He took your laptop!", hers: ["MY LAPTOP! …My lid has a sticker on it!", "Not the laptop! Take the coins! COME BACK AND TAKE THE COINS!"], got: ["I have it. …It's a little cracked. So am I.", "Got it. It's warm. Was he USING it?"], gone: n => `My ${n} is gone. A thing like that turns up somewhere.` },
    phone: (n, k) => (k === "handed" ? `Your ${n} is with a policeman. It isn't in trouble.` : `Your ${n} has moved. You haven't.`),
};
const lieName = { bench: "on a bench", hood: "on the hood of your car", ground: "on the sidewalk", road: "on the road", bus: "at the bus stop", swing: "on a swing" };

// ── lying somewhere ──
/** Put it down: at world (x, y, z), turned r. */
export function leave(id, x, y, z, r, what = "ground") {
    const T = town(), l = T ? ctx.town.plan.local(x, z) : { x, z }; if (!put(id, "out", { town: T, x: l.x, z: l.z, y, r, name: lieName[what] || lieName.ground })) return false;
    clearLie(); W.off = 0; W.told = ""; log("left", { id, what }); emit("computer:left", { id, how: what }); lieDown(); return true;
}
function clearLie() { if (W.lie) { W.lie.C.off(); W.lie = null; } }
/** The nearest one that lies in this world, drawn while she's near. */
function lieDown() {
    const p = her(), T = town(); let best = null, bd = 90; if (p) for (const id of lost()) { const a = inside(id); if (a.k !== "out" || a.town !== T || (W.ride && W.ride.id === id)) continue; const w = T ? ctx.town.plan.world(a.x, a.z) : a, d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; best = { id, x: w.x, z: w.z, a }; } }
    if (W.lie && (!best || W.lie.id !== best.id || Math.hypot(W.lie.x - best.x, W.lie.z - best.z) > 0.1)) clearLie(); if (!best || W.lie) return;
    const C = make(best.id, R.sticker(SV, best.id).id); C.g.position.set(best.x, best.a.y || 0.03, best.z); C.g.rotation.y = best.a.r || 0; ctx.scene.add(C.g); W.lie = { id: best.id, x: best.x, z: best.z, C };
}
/** Back in her bag. how: "picked" | "lost" (the precinct) | "proved" | "bought" | "ran" | "thief" */
export function found(id, how) { if (!R.gone(SV, id) || !put(id, "bag")) return false; clearLie(); SV.cur = id; W.off = 0; saveSoon(); tone(523, 0.08, "triangle", 0.07); tone(784, 0.12, "triangle", 0.07, 0, 0.08); log("found", { id, how }); emit("computer:found", { id, how }); blanket(); return true; }
/** Nobody watched it: somebody picked it up. */
function picked(id) { const k = R.finder(roll("finder")); put(id, k); clearLie(); if (roll("crack") < R.CARRY.crack * 0.5) SV.hurt[id] = 1; saveSoon(); log("picked", { id, k }); if (knows(id)) buzz(id, k); else W.told = ""; }
function buzz(id, k) { safe(() => ctx.phone.text({ from: "🍊 Your " + name(id), emoji: "🍊", color: "#FF8A3D", msg: CW.phone(name(id), k), thread: "laptop", title: name(id), need: true, dur: 5 })); }

// ── the hood of her car ──
const stub = () => { const c = safe(() => ctx.foot.debug.F.car, null); return c && c.drivable && c.stub && c.stub.obj && (safe(() => ctx.traffic.cars.includes(c.stub), false)) ? c.stub : null; }, ray = new THREE.Raycaster(), V = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
/** Where on the hood it stands: { x, y, z, r } (the lid toward the windshield, she stands in front). */
function hoodAt(c) { const o = c.obj; o.updateWorldMatrix(true, true); V.set(0, 4, 1.35).applyMatrix4(o.matrixWorld); const x = V.x, z = V.z; ray.set(V.clone(), DOWN); ray.far = 6; const L = []; o.traverseVisible(m => { if (m.isMesh && !m.isSkinnedMesh) L.push(m); }); const h = ray.intersectObjects(L, false)[0]; return { x, z, y: h ? h.point.y + 0.005 : 0.95, r: c.h }; }
STREET.top = () => {
    const p = onFoot() && ctx.foot.phase === "walk" && !W.busy ? ctx.foot.pos : null, c = p && stub(); if (!c) return null; const x = c.x + Math.sin(c.h) * 1.75, z = c.z + Math.cos(c.h) * 1.75; if (Math.hypot(p.x - x, p.z - z) > 1.9 || (W.lie && inside(W.lie.id).name === lieName.hood)) return null;
    return { put(id, st) { const a = hoodAt(c), C = make(id, st); C.light(true); C.lid.rotation.x = C.open; C.g.position.set(a.x, a.y, a.z); C.g.rotation.y = a.r; ctx.scene.add(C.g); const F = ctx.foot.person; if (F) { F.obj.rotation.y = Math.atan2(a.x - p.x, a.z - p.z); if (F.act) F.act("tap"); } return C; }, done(id) { const a = hoodAt(c); leave(id, a.x, a.y, a.z, a.r, "hood"); W.told = id; hoodLook(a); } };
};
/** How far one sees from `a` toward `b` (m) and back again (a wall has one side), against what is really drawn: her own home isn't one of the town's walls. */
function sight(a, b) { const d = b.clone().sub(a), D = d.length(), L = []; ray.set(a, d.divideScalar(D)); ray.far = D + 0.4; ctx.scene.traverseVisible(m => { if (m.isMesh && !m.isSkinnedMesh && !(W.lie && W.lie.C.g.getObjectById(m.id))) L.push(m); }); const hit = () => safe(() => ray.intersectObjects(L, false).find(x => x.distance > 0.35), null), h = hit(); if (h && h.distance < D) return h.distance; ray.set(b, d.negate()); const k = hit(); return k && k.distance < D - 0.5 ? D - k.distance : D; }
/** She shuts it on the hood: a look at it standing there, from whichever side of the car has room (a car nosed up to a wall hides its own hood). A push of the stick ends it. */
function hoodLook(a) {
    const P0 = safe(() => ctx.foot.person, null), look = new THREE.Vector3(a.x, a.y + 0.15, a.z), from = new THREE.Vector3(); let best = -1; if (!P0) return;
    for (const d of [0.75, -0.75, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5]) { V.set(a.x + Math.sin(a.r + d) * 3.1, a.y + 1.5, a.z + Math.cos(a.r + d) * 3.1); const c = sight(look, V); if (c > best + 0.3) { best = c; from.copy(V).sub(look).setLength(Math.max(1.6, Math.min(3.38, c - 0.5))).add(look); } if (best > 3.2) break; } let t = 0; W.look = { from, clear: best };
    safe(() => ctx.foot.script({ update(dt) { t += dt; P0.face(a.x, a.z, dt, 8); P0.update(dt, {}); return t < 2.4 && !(t > 0.5 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.35); }, abort() { }, camera(dt) { if (!ctx.cam || !ctx.cam.cinematic) return false; ctx.cam.cinematic(from, look, dt, t < 0.1 ? 30 : 4, ctx.camera.aspect < 1 ? 60 : 48, { see: look }); return true; } }), null);
}
/** She drives off with it on the hood: it rides along, for a while. */
on("foot:end", () => { if (W.lie && inside(W.lie.id).name === lieName.hood) { const id = W.lie.id; clearLie(); setTimeout(() => { if (ctx.state !== "playing" || !ctx.car || inside(id).k !== "out") return; const C = make(id, R.sticker(SV, id).id), o = ctx.car; const h = hoodAt({ obj: o.obj, h: o.h }); o.tilt.add(C.g); C.g.position.set(0, h.y - o.obj.position.y, 1.35); C.g.rotation.y = 0; W.ride = { id, C, t: 0, fast: 0 }; }, 400); } });
function rideTick(dt) {
    const q = W.ride, c = ctx.car; q.t += dt; if (ctx.state !== "playing" || !c) { if (ctx.state === "footRun") { q.C.off(); W.ride = null; const s = stub(); if (s) { const a = hoodAt(s); leave(q.id, a.x, a.y, a.z, a.r, "hood"); W.told = q.id; } } return; }
    const v = Math.hypot(c.vx || 0, c.vz || 0); if (q.t > 1.2 && !q.said && v > 3) { q.said = true; safe(() => ctx.banter.say(pick(CW.onHood))); } q.C.g.position.x = Math.sin(q.t * 9) * 0.02 * Math.min(1, v / 12); q.fast = v > 11 ? q.fast + dt : Math.max(0, q.fast - dt); if (q.fast < 2.6) return;
    const x = c.pos.x - Math.sin(c.h) * 5, z = c.pos.z - Math.cos(c.h) * 5, id = q.id; q.C.off(); W.ride = null; SV.hurt[id] = 1; tone(300, 0.08, "square", 0.07, 120); tone(180, 0.14, "sawtooth", 0.05, 90, 0.12); leave(id, x, 0.03, z, Math.random() * 6, "road"); W.told = id; safe(() => ctx.banter.say(pick(CW.slid)));
}

// ── getting up from the bench ──
STREET.closed = (id, st) => { if (st !== "footRun") return; const s = safe(() => ctx.useit.sitting, null), o = ctx.foot && ctx.foot.obj; if (!s || !o) return; SV.sat = (SV.sat | 0) + 1; saveSoon(); if (!(W.force.forget != null ? W.force.forget : R.forgets(SV.sat))) return; const r = o.rotation.y, k = 0.52, C = make(id, R.sticker(SV, id).id); C.g.position.set(o.position.x + Math.cos(r) * k, 0.5, o.position.z - Math.sin(r) * k); C.g.rotation.y = r + 0.2; ctx.scene.add(C.g); W.beside = { id, C, kind: s.kind || "bench" }; };
on("useit:stand", () => { const b = W.beside; if (!b) return; W.beside = null; const g = b.C.g, x = g.position.x, y = g.position.y, z = g.position.z, r = g.rotation.y; b.C.off(); if (bag().includes(b.id)) leave(b.id, x, y, z, r, lieName[b.kind] ? b.kind : "bench"); });

// ── 🫳 the pickpocket (features/underworld/pickpocket.js asks the same six things it asks about her jewelry) ──
const inHand = () => safe(() => ctx.houseitems.carrying, "") === "laptop";
const mark = E => { if (E.lapEye == null) { const id = bag()[0]; E.lapEye = id && roll("thief") < (inHand() ? R.CARRY.thief.hand : R.CARRY.thief.bag) ? id : ""; } return E.lapEye && bag().includes(E.lapEye) ? E.lapEye : ""; };
export const thief = {
    tempt: () => (W.live() && inHand() ? 1.35 : 1), warn: E => (mark(E) ? pick(CW.thief.warn) : ""), title: (E, k) => (E.jewel || mark(E) ? CW.thief[k] || "" : ""),
    lift(E) { const id = mark(E); if (!id) return null; safe(() => ctx.houseitems.hold("")); put(id, "sold"); log("stolen", { id }); emit("computer:stolen", { id }); emit("stat", { id: "laptopsStolen", n: 1 }); setTimeout(() => { if (inside(id).k === "sold" && knows(id)) buzz(id, "sold"); }, 45000); return { id, name: name(id), heavy: false, lap: true }; },
    hers: () => pick(CW.thief.hers),
    back(id, by) { if (inside(id).k !== "sold") return false; if (by === "lulu" && roll("crack") < R.CARRY.crack) SV.hurt[id] = 1; found(id, "thief"); setTimeout(() => herSay(pick(CW.thief.got)), 1300); return true; },
};

// ── 🎒 in her hand ──
const protoOf = new Map();
/** A closed one under her arm (built once each, then copied: cheap). */
function prop(id = bag()[0] || "togo") { const k = id + R.sticker(SV, id).id; if (!protoOf.has(k)) { const C = make(id, R.sticker(SV, id).id), g = new THREE.Group(); C.g.rotation.set(0, 0, Math.PI / 2 - 0.1); C.g.position.set(0.05, 0.06, 0.05); g.add(C.g); protoOf.set(k, g); } return protoOf.get(k).clone(true); }
const seat = () => safe(() => ctx.useit.debug.pickSeat(), null);
export function wire(live) {
    W.live = live; const HI = ctx.houseitems; if (!HI || !HI.addCarry) return;
    for (const m of R.MODELS) if (m.goes) HI.addHeld("laptop_" + m.id, () => prop(m.id));
    HI.addCarry({ id: "laptop", key: () => "laptop_" + (bag()[0] || "togo"), on: () => live() && carries() && onFoot(), emoji: "💻", get name() { return name(bag()[0] || "togo"); }, make: () => prop(),
        plan: () => (sits() ? { label: "💻 " + CW.open, short: "OPEN" } : STREET.top() ? { label: "💻 " + CW.hood, short: "OPEN" } : seat() ? { label: "💻 " + CW.sit, short: "SIT" } : { label: "💻 " + CW.away, short: "AWAY" }),
        use() { if (sits() || STREET.top()) { HI.hold(""); openBag(null); return ""; } const s = seat(); if (s) { ctx.useit.debug.sit(Object.assign({}, s)); W.openSat = 2.6; HI.hold(""); return ""; } return "away"; } });
}
// (on a seat, with one in her bag: the same button opens it — a bench, a chair in a room)
const sits = () => (ctx.state === "footRun" ? !!safe(() => ctx.useit.sitting, null) : ctx.state === "interior" ? !!safe(() => current().data.sitting, null) && !safe(() => current().data.computer && current().data.sitting === current().data.computer.u, false) : false);
const ready = () => W.live() && carries() && sits() && !bagWhy() && !safe(() => ctx.houseitems.inHand && ctx.houseitems.carrying !== "laptop", false);
addTouchButton({ id: "lap_open", emoji: "💻", label: "OPEN", action: "item", visible: () => W.can });

// ── ✋ what lies there ──
let booted = false;
on("boot", () => {
    if (booted || !ctx.foot || !ctx.foot.addSpot) return; booted = true; safe(() => ctx.law.addCharge({ key: CW.z.cop, name: CW.z.cop, weight: 1 }));
    // (it wins over the bench it lies on and the car it stands on: the way she turned to it is the way she meant)
    ctx.foot.addSpot({ id: "laptop", r: 2.1, first: true, short: "TAKE", pos: () => { const L = W.live() && onFoot() && !W.busy ? W.lie : null, p = L && ctx.foot.pos, d = L ? Math.hypot(L.x - p.x, L.z - p.z) : 9; return d < 2.1 ? { x: p.x + (L.x - p.x) * 0.08, z: p.z + (L.z - p.z) * 0.08 } : null; }, label: () => "💻 " + CW.take, act() { const id = W.lie && W.lie.id; if (!id) return; const P = ctx.foot.person; if (P && P.act) P.act("reach"); found(id, "picked"); return true; } });
    ctx.foot.addSpot({ id: "zundel", r: 2.4, first: true, short: "LOOK", pos: () => (W.z && W.z.p && !W.busy && onFoot() && !ctx.dialogOpen ? W.z.p.obj.position : null), label: () => "🧤 " + CW.z.label, act() { zundel().catch(e => console.error("[laptop] zundel", e)); return true; } });
});

// ── 🧤 Zundel's blanket, Avenue J ──
export const ZAT = { town: "midwood", local: [54.5, 236.3], face: [0, 1] };
/** He is there for everybody, at the same spot, whatever she lost; not on Shabbos. Hers lies on it only on her own screen: the story is hers, the blanket is the world's. */
function blanket() {
    const id = lost().find(x => inside(x).k === "sold") || "", want = W.live() && town() === ZAT.town && !(W.force.holy != null ? W.force.holy : holyNow());
    if (!want) { if (W.z) { W.z.remove(); W.z = null; } if (W.blanket) { W.blanket.off(); W.blanket = null; } return; }
    if (!W.z) W.z = new Actor(Object.assign({ name: CW.z.name, emoji: "🧤", color: "#8D6E63", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#9E9E9E" }, wear: ["cap"], far: 80 }, ZAT));
    const w = ctx.town.plan.world(ZAT.local[0], ZAT.local[1]), p = her(), near = p && Math.hypot(w.x - p.x, w.z - p.z) < 80; if (W.blanket && (!near || W.blanket.id !== id)) { W.blanket.off(); W.blanket = null; } if (!near || W.blanket) return;
    const g = new THREE.Group(), K = new Kit(); K.box(1.9, 0.02, 1.1, "#B5473C", 0, 0.012, 0).box(1.9, 0.021, 0.12, "#F2C14E", 0, 0.013, 0.42).box(1.9, 0.021, 0.12, "#F2C14E", 0, 0.013, -0.42).cyl(0.05, 0.09, 0.2, "#5C6BC0", -0.72, 0.12, -0.1).cyl(0.07, 0.15, 0.13, "#FFF3E0", -0.72, 0.28, -0.1).box(0.1, 0.05, 0.1, "#3E2723", -0.38, 0.045, -0.18).cyl(0.025, 0.04, 0.12, "#D4AF37", -0.38, 0.13, -0.18).cyl(0.06, 0.03, 0.09, "#D4AF37", -0.38, 0.235, -0.18).box(0.13, 0.03, 0.18, "#26A69A", 0.62, 0.037, 0.2, { ry: 0.5 }).box(0.04, 0.03, 0.1, "#26A69A", 0.7, 0.037, 0.09, { ry: 0.2 }).cyl(0.09, 0.09, 0.05, "#90A4AE", 0.68, 0.047, -0.24);
    const C = id ? make(id, R.sticker(SV, id).id) : { g: new THREE.Group(), off() {} }, tag = textPlane([id ? `${R.blanketPrice(id)}` : "ONE GLOVE", "FOUND. LEGALLY."], { w: 0.3, h: 0.18, bg: "#FFF9E8", fg: "#4E342E", font: 60 }); C.g.position.set(0.08, 0.03, 0.06); C.g.rotation.y = 0.15; tag.rotation.x = -0.5; tag.position.set(0.1, 0.12, 0.34); g.add(K.build("ZundelBlanket"), C.g, tag);
    const f = ctx.town.plan.world(ZAT.local[0], ZAT.local[1] + 1.15), q = ctx.town.plan.world(ZAT.local[0], ZAT.local[1] + 2); g.position.set(f.x, 0.02, f.z); g.rotation.y = Math.atan2(q.x - f.x, q.z - f.z); ctx.scene.add(g);
    W.blanket = { id, g, off() { C.off(); g.removeFromParent(); g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); if (tag.material.map) tag.material.map.dispose(); tag.material.dispose(); } };
}
async function zundel() { try { await deal(); } finally { W.busy = false; if (W.z) W.z.talking = false; } }
async function deal() {
    const id = W.blanket && W.blanket.id, a = W.z, o = { emoji: "🧤", color: "#8D6E63", person: a && a.p }, Z = CW.z; if (W.busy) return; W.busy = true; a.talking = true; if (!id) return void await say(Z.name, Z.other[SV.said.z = ((SV.said.z | 0) + 1) % Z.other.length], o); const n = R.blanketPrice(id);
    const i = await choose(Z.name, pick(Z.hi), [Z.mine, Z.buy(n), Z.run, Z.no], o);
    if (i === 0) { const q = R.lidAsk(SV, id, roll("lid")), j = await choose(Z.name, Z.ask, q.list.map(x => x.name), o); if (j < 0) return; if (j !== q.right) return void await say(Z.name, pick(Z.wrong), o); found(id, "proved"); return void await say(Z.name, pick(Z.right), o); }
    if (i === 1) { if (!wallet.spend(n)) return void await say(Z.name, Z.poor, o); found(id, "bought"); return void await say(Z.name, Z.bought, o); }
    if (i === 2) { const s = a.p ? { x: a.p.obj.position.x, z: a.p.obj.position.z } : null; safe(() => ctx.foot.say(a.p.obj, pick(Z.ran), 3.4)); found(id, "ran"); if (s && roll("seen") < R.CARRY.runSeen) setTimeout(() => safe(() => ctx.foot.startChase({ x: s.x + 7, z: s.z + 4 }, { charges: [Z.cop] })), 900); return; }
    if (i === 3) await say(Z.name, pick(Z.other), o);
}

// ── 👮 lost property, at both precincts ──
export const BOX = { x: -3.4, z: 3.95 };
on("interior:enter", () => { try {
    const rt = current(); if (!rt || rt.def.id !== "police" || !W.live()) return; const L = lost().filter(id => ["handed", "sold"].includes(inside(id).k)); if (!L.length) return;
    const g = new THREE.Group(), K = new Kit(); K.box(0.95, 0.72, 0.42, "#8D6040", 0, 0.36, 0).box(1.0, 0.04, 0.48, "#A9784F", 0, 0.74, 0).box(0.62, 0.2, 0.02, "#C79A6A", 0, 0.86, 0.15).box(0.62, 0.2, 0.02, "#C79A6A", 0, 0.86, -0.15).box(0.02, 0.2, 0.3, "#B58457", -0.31, 0.86, 0).box(0.02, 0.2, 0.3, "#B58457", 0.31, 0.86, 0).box(0.3, 0.07, 0.07, "#D4AF37", 0.05, 0.98, 0.02, { rz: 0.5 }).cyl(0.07, 0.03, 0.1, "#D4AF37", 0.2, 1.07, 0.02, { rz: -1 }).box(0.1, 0.1, 0.04, "#26A69A", -0.2, 0.98, 0.04, { rz: 0.3 }).box(0.09, 0.09, 0.04, "#E57373", -0.1, 0.97, -0.05, { rz: -0.4 });
    const s = textPlane(["LOST PROPERTY"], { w: 0.86, h: 0.16, bg: "#FFFDF4", fg: "#37474F", font: 60 }); rt.own(s.material, s.material.map); s.position.set(0, 0.56, 0.215); g.add(K.build("LostProperty"), s); g.position.set(BOX.x, 0, BOX.z); g.rotation.y = Math.PI; rt.add(g); rt.cols.push({ id: "lostbox", x0: BOX.x - 0.5, x1: BOX.x + 0.5, z0: BOX.z - 0.25, z1: BOX.z + 0.4, on: true });
    rt.hot({ id: "lost", x: BOX.x, z: BOX.z - 0.85, r: 1.15, who: "deskcop", label: "🧤 " + CW.prop.hot, enabled: () => lost().some(id => ["handed", "sold"].includes(inside(id).k)), action: r => ask(r) });
} catch (e) { console.error("[laptop] precinct", e); } });
async function ask(rt) {
    const P = CW.prop, cop = rt.byId.deskcop, o = { emoji: "👮", color: "#3F51B5", person: cop }, id = lost().find(x => inside(x).k === "handed"); if (!id) { SV.said.blanket = 1; saveSoon(); await rt.say(P.who, P.sold, o); return; }
    let hi = P.hi; for (let n = 0; n < 6 && !rt.disposed; n++) { const q = R.lidAsk(SV, id, roll("lid")), j = await rt.choose(P.who, hi, q.list.map(x => x.name).concat([P.drop]), o); if (j < 0 || j > 2 || rt.disposed) return; if (j === q.right) { found(id, "lost"); await rt.say(P.who, pick(P.yes), o); return; } hi = P.no[n % 2]; }
}

// ── 🛫 JFK's BEEP-O-MATIC: laptops out of the bag (features/airport/terminal.js › scanner asks) ──
export const SCAN = { beep: ["BEEP!", "Laptops out of the bag, please. In the gray tray. Everybody's is a gray tray."], ask: "Three trays, three laptops. Which one is yours?", wrong: "Ma'am, that one's Mr. Adler's. He's been here since Tuesday. Try the other one.", right: ["That's the one. Next! Oh. There's nobody next.", "Yours. Rex says it smells of kugel. Rex says that about everything."], nudnik: ["BEEP? …BEEP. Beep beep! BEEP?", "Ma'am. Your bag is having a conversation with my machine."], nudAsk: "What IS that?", nudSay: ["\"It's a toaster.\"", "\"I found it.\""], nudYes: "…It does have a lever. My sister has one like that. Hers doesn't say good morning.", nudNo: "Toasters don't say \"finally, a real computer\". It stays here. They both want it to.", heavy: "It's heavy, for a laptop. What do you keep in there? …Don't tell me. I'm off at six." };
export async function scan(rt, step, tray) {
    const id = bag()[0]; if (W.live() && !rt.disposed && ctx.computer.nudnik.inBag) { await step(SCAN.nudnik); if (rt.disposed) return false; const o = { emoji: "👮", color: "#3F51B5", person: rt.data.A && rt.data.A.guard }, i = await rt.choose("Officer Segal", SCAN.nudAsk, SCAN.nudSay, o); if (i !== 0 || roll("toaster") > 0.5) { ctx.computer.nudnik.take("jfk"); await rt.say("Officer Segal", SCAN.nudNo, o); } else await rt.say("Officer Segal", SCAN.nudYes, o); } if (!W.live() || !id || rt.disposed) return false; await step(SCAN.beep); tray(rt, "Keys"); const g = rt.data.A && rt.data.A.guard, o = { emoji: "👮", color: "#3F51B5", person: g }; if (rt.disposed) return false; if (safe(() => ctx.computer.evidence.size(), 0) >= 6) await rt.say("Officer Segal", SCAN.heavy, o);
    for (let n = 0; n < 3 && !rt.disposed; n++) { const q = R.lidAsk(SV, id, roll("lid")), j = await rt.choose("Officer Segal", n ? SCAN.wrong : SCAN.ask, q.list.map(x => x.name), o); if (j === q.right || j < 0) break; } if (!rt.disposed) await rt.say("Officer Segal", pick(SCAN.right), o); emit("computer:scan", { id }); return true;
}
/** 🚓 A policeman who stops her, when there's a lot in her computer: he looks at the thing on the seat for a long time, and it goes along to the precinct. */
on("law:bust", e => { const id = bag()[0]; if (!W.live() || !id || !e || e.outcome !== "ticket" || !(safe(() => ctx.computer.evidence.size(), 0) >= 6) || roll("stop") > 0.3) return; put(id, "handed", { name: "with the officer who stopped you" }); log("stop", { id }); emit("computer:stolen", { id, by: "law" }); safe(() => ctx.phone.text({ from: "👮 Officer Pomerantz", emoji: "👮", color: "#3F51B5", msg: "The officer who stopped you brought in a laptop. He says it looked at him. It's in lost property. Come tell me what's on the lid.", thread: "laptop", title: "Lost property", need: true, dur: 5 })); });

// ── time ──
hook("hud", dt => {
    dt = dt || 0.033; if (W.can && (input.pressed || {}).item && ready()) { W.can = false; safe(() => ctx.houseitems.hold("")); openBag(null); return; } if (W.ride) rideTick(dt); if (W.openSat > 0) { W.openSat -= dt; if (safe(() => ctx.useit.sitting, null) && W.openSat < 1.2 && !bagWhy()) { W.openSat = 0; openBag(null); } }
    if (W.beside && !safe(() => ctx.useit.sitting, null) && ctx.state !== "footRun") { W.beside.C.off(); W.beside = null; }
    W.t -= dt; if (W.t > 0) return; W.t = 0.5; W.can = ready(); if (!W.live() || !/^(footRun|playing)$/.test(ctx.state || "") || !ctx.scene) { if (ctx.state !== "interior" && W.lie) clearLie(); return; }
    lieDown(); blanket(); const id = lost().find(x => inside(x).k === "out" && !(W.ride && W.ride.id === x)); if (!id) return;
    const p = her(), L = W.lie, d = L && L.id === id && p ? Math.hypot(L.x - p.x, L.z - p.z) : 1e3; if (d > R.CARRY.near && W.told !== id && onFoot() && d < 1e3) { W.told = id; herSay(pick(CW.light), 3.4); }
    if (d > R.CARRY.far) { W.off += 0.5; if (W.off > 240 || town() !== inside(id).town) { W.off = 0; picked(id); } } else W.off = 0;
});

// ── 📍 the Map · 🔑 My stuff ──
const precinct = () => safe(() => ctx.computer.debug.raid.precinct(), "");
/** Where to go for it: a pin's id, made if there's none. */
export function pinFor(id) {
    const a = inside(id), P = ctx.pins; if (!P) return ""; const k = a.k === "sold" && !knows(id) && !SV.said.blanket ? "handed" : a.k; if (k === "handed") return precinct();
    const at = k === "sold" ? { town: ZAT.town, local: ZAT.local, icon: "🧤", name: "Zundel's blanket", sub: "what people find, very early" } : a.town ? { town: a.town, local: [a.x, a.z], icon: "💻", name: "Your " + name(id), sub: a.name } : null; if (!at) return ""; P.add(Object.assign({ id: "laptop:" + k, cat: "mine", hidden: () => !lost().some(x => inside(x).k === k) }, at)); return "laptop:" + k;
}
export const says = id => { const w = GONE.is(id) ? "box" : R.where(SV, id), a = inside(id), X = CW.where; return w === "out" ? X.out(a.name) : w === "handed" && knows(id) ? X.knowsHanded : w === "sold" && (knows(id) || SV.said.blanket) ? X.knowsSold : w === "home" && SV.desk === id ? X.desk : X[w]; };
css("mylaptops", `.ml-list { display: grid; gap: 10px; } .ml-one { background: #fff; border-radius: 20px; padding: 12px; display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; } .ml-one > span:nth-child(2) { flex: 1; min-width: 0; } .ml-one svg { width: 64px; } .ml-one b { font-size: 16px; } .ml-one small { display: block; font-size: 13.5px; line-height: 1.3; opacity: .8; } .ml-one > div:last-child { flex: 1 0 100%; display: flex; gap: 8px; } .ml-one .btn { flex: 1; min-height: 46px; font-size: 14.5px; margin: 0; } .ml-one.gone { box-shadow: inset 0 0 0 3px #E8833A; } .ml-pic { position: relative; flex: none; width: 64px; } .ml-pic img { position: absolute; right: -4px; bottom: -4px; width: 30px; height: 30px; }`);
export function page(el, api) {
    const home = ["home", "mine"].includes(safe(() => ctx.computer.here(), "")), L = SV.own.filter(id => R.BY_ID[id].goes).sort((a, b) => R.gone(SV, b) - R.gone(SV, a)), T = t => t && (api && api.toast ? api.toast(t) : H.toast(t));
    el.innerHTML = `<div class="ml-list">${L.map(id => { const g = R.gone(SV, id) && !GONE.is(id), b = bag().includes(id), s = R.sticker(SV, id); return `<div class="ml-one${g ? " gone" : ""}"><span class="ml-pic">${pic(id)}<img alt="" src="${stickerUrl(s.id)}"></span><span><b>${name(id)}</b><small>${says(id)}</small><small>On the lid: ${s.name.toLowerCase().replace("nu?", "NU?")}.${SV.hurt[id] === 1 ? " The screen is cracked." : ""}</small></span><div>${b ? `<button class="btn" data-ml="open" data-id="${id}">${CW.openIt}</button><button class="btn b-quiet" data-ml="leave" data-id="${id}">${CW.putDown}</button>` + (ctx.state === "interior" && home ? `<button class="btn b-quiet" data-ml="desk" data-id="${id}">${CW.desk}</button>` : "") : !g && home && R.where(SV, id) === "home" && !GONE.is(id) ? `<button class="btn" data-ml="along" data-id="${id}">${CW.along}</button>` : g ? `<button class="btn" data-ml="way" data-id="${id}">${CW.way}</button>` : ""}</div></div>`; }).join("")}</div>`;
    el.querySelectorAll("[data-ml]").forEach(b => b.addEventListener("click", () => { const id = b.dataset.id; if (b.dataset.ml === "along" || b.dataset.ml === "desk") { move(id, b.dataset.ml === "desk"); T(b.dataset.ml === "desk" ? CW.desked : CW.packed); return page(el, api); } if (b.dataset.ml === "open") { SV.cur = id; T(ctx.computer.go()); } else if (b.dataset.ml === "way") { const p = pinFor(id); T(p && ctx.pins.ping(p, { from: "laptop" }) ? CW.on : says(id)); } else if (putDown(id)) { T(CW.left); page(el, api); } else T(CW.cantLeave); }));
}
/** From her desk into her bag, or the other way round (the desk in the room she is in is set up again). */
export function move(id, desk) { const ok = desk ? putOnDesk(id) : put(id, "bag"); if (ok) { if (!desk) SV.cur = id; saveSoon(); safe(() => ctx.computer.debug.replace()); } return ok; }
/** She leaves it here on purpose: beside her on the seat, or at her feet. */
export function putDown(id) { const o = onFoot() && ctx.foot.obj; if (!o || !bag().includes(id) || (ctx.foot.height || 0) > 0.4) return false; const s = safe(() => ctx.useit.sitting, null), r = o.rotation.y, ok = s ? leave(id, o.position.x + Math.cos(r) * 0.52, 0.5, o.position.z - Math.sin(r) * 0.52, r, "bench") : leave(id, o.position.x + Math.sin(r) * 0.6, 0.03, o.position.z + Math.cos(r) * 0.6, r, "ground"); if (ok) { W.told = id; safe(() => ctx.houseitems.hold("")); } return ok; }
/** The picture of a machine (Getzel's card and Kumquat's draw their own). */
export const pic = id => { const m = R.BY_ID[id]; return m.sys === "kumquat" ? svgOf(m) : `<svg viewBox="0 0 48 40" aria-hidden="true"><rect x="8" y="5" width="32" height="22" rx="3" fill="${m.color}" stroke="#2b1b2e" stroke-width="1.6"/><rect x="11" y="8" width="26" height="16" rx="1.5" fill="#39408F"/><path d="M11 20q8-5 14-1t12-2v7H11z" fill="#C65B9B"/><path d="M3 29h42l-3 5H6z" fill="${m.dark}" stroke="#2b1b2e" stroke-width="1.6" stroke-linejoin="round"/></svg>`; };
export const carryDebug = { W, CW, leave, found, picked, lost, zundel, blanket, ask, scan, thief, pinFor, says, page, putDown, move, hoodAt, stub, lieDown, ZAT, BOX, knows, prop };
