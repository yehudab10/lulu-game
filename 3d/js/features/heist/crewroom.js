// features/heist/crewroom.js — 👁️👯 THE BANK JOB'S ROOM FOR A CREW (roadmap 120, ci/manyhands; crew.js has the parts, the getaway, the split). The solo job's idea with several pairs of hands:
// everybody in the bank has eyes, one shared eye opens while somebody is at the vault, and the others keep those eyes busy: THE DESK (pennies on the counter, one by one, on the beat; she drops them; the
// teller asks HER things) and THE LINE. Nobody waits: whoever has nothing to do has a penny.
//   Who says what (0 messages, a field in the group's own snapshot, ≤ 4 times a second): d.x.hb = [job, act, eye %, pressed, "who is busy until when"].
//   One screen counts the eye: the vault's (it's her mischief). Not heard from for 4 s → the leader's goes on from the last number. Everybody else shows it: on the HUD, and in the room itself: heads
//   turn, then the line turns round, the guard stops snoring.
//   The button doesn't end it: PRESS_S more, then out (crew.js › the alarm). Never a policeman in the room, nothing taken from anybody.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import * as R from "./playrules.js";
import { W } from "./playdata.js";
import { pick, sfx, models, need, prop } from "./common.js";
import { hud } from "./play.js";
import { go, move } from "./guests.js";
import { Film } from "../interiors/filmcam.js";
import { mateFigure } from "../together/rooms.js";
import { tone } from "../interiors/fx.js";
import * as RING from "../hands/hud.js";

const C = R.CREW, LINE = ["line0", "line1", "line2"];
export const CR = { p: null, sent: "", at: 0, out: null, force: {} };
export const L = {
    pennies: ["I'd like to deposit THIS. *a sock full of pennies*", "One. Two. …Was that two? One.", "It's my piggy bank. I had to. We were close."],
    spill: ["Oops. My life savings.", "They're rolling! Nobody step on Mr. Lincoln!"],
    count: ["…Fourteen. Fifteen.", "Is this one Canadian?", "I lost count. Did you lose count?", "This one's sticky.", "Forty-one. No."],
    asks: ["Is this a BUTTON?", "Ma'am, do you have a roll for these?", "Would you like a calendar?", "Is the lady at the vault with you?"],
    says: ["It's a very OLD penny!", "Do I LOOK like a woman with rolls?", "Two! One for my mother!", "What vault? I see a big fridge!"],
    line: ["Is this the line for the line?", "Your shoe's untied! No, the OTHER one!", "Did you hear about the rates? Sit. You're standing? Stand."],
    lineBack: { line0: "What rates?!", line1: "Wait, say that again, I'm filming.", line2: "At my age, every shoe is untied." },
    some: ["What's she DOING over there?", "Is that lady all right?", "That's not the ladies' room."],
    more: ["Somebody should SAY something.", "I don't like it. I'm not saying anything. I don't like it."],
    sorry: ["We're closed for lunch!", "The floor's wet! Everywhere! Up to HERE!", "It's a private bank today. For… birds.", "Come back Tuesday! Not this one!", "We ran out of money! It's a whole thing!"],
    off: ["Lunch?! It's four o'clock!", "Fine. I'll bank with my SISTER.", "I only wanted the pen."],
    inn: ["Hello-hello! What a nice quiet bank! …What's that lady doing?", "I'll just look around. I love to look around."],
    cop: "Good afternoon! Everything all right in here?", copOff: "Oh! My sandwich! …Thank you, miss!", copBye: "All quiet. Good. I'll be at the bakery.",
    toCop: ["Officer! Somebody's double-parked by the BAKERY!", "Officer, your shoe's untied. BOTH of them."], psst: "👮 Policeman! Hold still!",
    bags: ["It's OPEN! Everybody take a bag!", "Pass it! PASS it! Don't look inside, PASS it!"],
    pressed: "I pressed it. It's a VERY quiet button. It isn't.",
};
const clock = p => (ctx.party.clock() - p.t0) / 1000, me = () => ctx.party.uid;
const seeded = (key, l) => (ctx.mp && ctx.mp.pick ? ctx.mp.pick("crew:" + key, l, { every: 5 }) : pick(l)) || l[0];
const say = (p, id, text, s = 2.6) => { const q = p.rt.byId[id]; if (q && q.p.obj.visible) p.rt.bubble(text, q.p.obj, s, { hold: true }); };
const lulu = (p, text, s = 2.4) => p.rt.bubble(text, p.rt.lulu.obj, s, { hold: true });
export const live = rt => !!(CR.p && CR.p.rt === rt);

/** This screen's own copy of the job, while she's in the bank and the crew is inside. j: crew.js › parse · m: her part. */
function begin(rt, j, m) {
    const p = CR.p = { rt, id: j.id, t0: j.t0, t: 0, eye: 0, pressed: false, since: 0, copS: C.pressed, cop: null, bags: 0, camera: false, words: W.eye.none, busy: {}, act: 0, hots: [], n: 0, told: {}, over: false };
    p.t = clock(p); glass(p, true); const S = rt.spots, H = o => { const h = rt.hot(o); p.hots.push(h); return h; }, free = () => !p.over && !p.bagsOn && !rt.mode && !(m.role === "vault" && !done(p, "vault"));
    H({ id: "crewDesk", x: S.window.x, z: S.window.z, r: 1.6, label: "🪙 Pay in pennies", enabled: free, action: () => { p.desk = 0.8; } });
    p.three = j.crew.length > 2;          // (the door is a pair of hands more: with two nobody extra comes)
    if (p.three) { const D = rt.spots.door; H({ id: "crewDoor", x: D.x + 0.9, z: D.z, r: 1.7, pull: 1, label: "🚪 Mind the door", enabled: free, action: () => { p.mind = 0.8; } }); }
    p.gone = {}; p.come = 0; p.new = []; p.copT = R.copAt(p.id); need(["npcWoman", "npcMan", "copPerson"]);
    while (R.comesAt(p.id, p.come) < p.t - 1) p.come++; if (p.copT + R.DOORS.look < p.t) p.copIn = { at: p.copT, off: true };          // (in late: whoever came before is not coming again)
    for (const id of LINE) if (rt.byId[id]) H({ id: "crewLine" + id, who: id, track: true, r: 1.5, label: () => "🗣️ Turn them round", enabled: () => free() && !(p.busy[id] > p.t + 6), action: () => chat(p, id) });
}
let jNow = null, mNow = null;
const done = (p, role) => !!(jNow && jNow.done.includes(role));
export function end() { const p = CR.p; if (!p) return; CR.p = null; p.over = true; RING.hide(); glass(p, false); if (p.film) p.film.drop(); if (p.pile) p.pile.removeFromParent(); if (p.chain) p.chain.close(); if (p.bagsIm) p.bagsIm.removeFromParent(); if (p.bagsOn && p.rt.data) p.rt.data.open = false; for (const n of p.new || []) { const q = p.rt.byId && p.rt.byId[n.id]; if (q) q.p.obj.visible = false; } { const q = p.rt.byId && p.rt.byId.crewCop; if (q) q.p.obj.visible = false; } if (p.el) p.el.remove(); if (!p.rt.disposed) { for (const h of p.hots) { const i = p.rt.hots.indexOf(h); if (i >= 0) p.rt.hots.splice(i, 1); } if (p.rt.data.alarm) p.rt.data.alarm.intensity = 0; for (const id of LINE.concat("teller")) { const q = p.rt.byId[id]; if (q) { q.pose = Object.assign({}, q.rest || {}); q.want = null; } } } }

/** One frame, from crew.js on every screen of the crew (rt = the bank she's in, or null: the driver outside still hears how it goes). */
export function tick(rt, j, m, dt) {
    jNow = j; mNow = m; const on = j && j.ph === "inside" && ctx.party && ctx.party.active; if (!on) { end(); publish(null); CR.out = null; return; }
    if (CR.p && (CR.p.rt !== rt || CR.p.id !== j.id)) end(); if (rt && !CR.p && rt.ready && !rt.disposed) begin(rt, j, m); const p = CR.p, S = others(j);
    if (!p) { CR.out = S.auth ? { eye: S.auth.eye, pressed: S.auth.pressed } : null; publish(null); return; }
    p.t = clock(p); const mine = Object.assign({}, p.busy), all = R.mergeBusy([mine, ...S.rows.map(r => R.unpackBusy(r.busy, p.t))]); for (const id in all) if (!(p.seen && p.seen[id] >= all[id])) { (p.seen || (p.seen = {}))[id] = all[id]; if (!(mine[id] >= all[id])) turned(p, id, all[id], S.rows); }
    p.all = all; const vaultUid = j.crew[j.roles.indexOf("vault")], act = m.role === "vault" ? p.act : S.vault ? S.vault.act : 0, who = (door(p, all, dt), watchers(p)), v = R.noticing(act === 2 ? "pull" : act === 1 ? "dial" : "none", who, "", 0) * C.slow + (act && p.copLooks ? R.DOORS.copEye : 0), eyes = v > 0 ? who.filter(w => !w.busy) : [];
    p.words = !eyes.length ? W.eye.none : eyes.length > 2 ? W.eye.many : (s => s[0].toUpperCase() + s.slice(1))(eyes.map(w => W.who[w.id] || "a customer").join(" and "));
    // whose number counts: the vault's screen; she's gone or silent → the leader's, from the last one heard
    const counts = m.role === "vault" || (!S.vault && (m.leader === me())); p.counts = counts;
    if (counts) { if (!p.pressed) { p.eye = Math.max(0, Math.min(1, p.eye + v * dt)); if (p.eye >= 1) press(p); } } else if (S.auth) { p.eye += (S.auth.eye - p.eye) * Math.min(1, dt * 6); if (S.auth.pressed && !p.pressed) press(p); }
    if (p.copLooks) p.words = act ? "The policeman hears it!" : "The policeman's looking";
    if (j.opened && !p.bagsOn) bags(p, j);
    if (p.pressed) { p.since += dt; if (rt.data.alarm) rt.data.alarm.intensity = Math.sin(rt.t * 5) > 0 ? 4 : 0.5; }
    room(p, eyes, vaultUid, dt); if (p.desk > 0) { p.desk -= dt; if (!rt.busy && !rt.mode) { p.desk = 0; pennies(p); } } if (p.mind > 0) { p.mind -= dt; if (!rt.busy && !rt.mode) { p.mind = 0; minds(p); } } hud(p); publish([j.id, p.act, Math.round(p.eye * 100), p.pressed ? 1 : 0, R.packBusy(p.busy, p.t)], dt);
}
function press(p) { p.pressed = true; p.eye = 1; p.since = 0; sfx.alarm(); say(p, "teller", L.pressed, 3.4); emit("heist:crewroom", { ev: "pressed", id: p.id }); }
/** How long the crew has after the button (the leader's clock asks). */
export const pressedFor = () => (CR.p ? (CR.p.pressed ? CR.p.since : 0) : CR.out && CR.out.pressed ? 1 : 0);

function watchers(p) { const rt = p.rt, busy = id => (p.all[id] || 0) > p.t, out = [{ id: "teller", kind: "teller", busy: busy("teller") }]; for (const id of LINE) if (rt.byId[id] && rt.byId[id].p.obj.visible) out.push({ id, kind: "line", busy: busy(id) }); for (const n of p.new) if (n.in && n.until > p.t) out.push({ id: n.id, kind: "line", busy: false }); out.push({ id: "camera", kind: "camera", busy: true }); return out; }
/** What the others say (fresh ones only). auth: whoever counts the eye. */
function others(j) {
    const rows = []; let vault = null, lead = null; for (const [i, u] of j.crew.entries()) { if (u === me()) continue; const q = ctx.party.peer(u), a = q && q.x && q.x.hb; if (!Array.isArray(a) || a[0] !== j.id || !ctx.party.fresh(q, 4000)) continue; const r = { uid: u, act: a[1] | 0, eye: Math.max(0, Math.min(100, a[2] | 0)) / 100, pressed: a[3] === 1, busy: a[4] }; rows.push(r); if (j.roles[i] === "vault") vault = r; if (u === mNow.leader) lead = r; }
    return { rows, vault, auth: vault || lead };
}
function publish(a, dt = 1) { const k = a ? a.join() : ""; if (k === CR.sent) return; if (a && (CR.at -= dt) > 0) return; CR.at = 0.25; CR.sent = k; try { ctx.party.setX("hb", a); } catch (e) { /* not in a group */ } }

// ── in the room: anybody can see how it stands without the HUD ──
function figureOf(p, uid) { if (uid === me()) return p.rt.lulu; try { return mateFigure(uid); } catch (e) { return null; } }
function room(p, eyes, vaultUid, dt) {
    const rt = p.rt, V = figureOf(p, vaultUid), at = V ? V.obj.position : { x: 4.9, z: -3.2 }, level = p.pressed ? 3 : p.eye >= 0.7 ? 2 : p.eye >= 0.35 ? 1 : 0;
    for (const id of LINE) { const q = rt.byId[id]; if (!q) continue; const looks = eyes.some(e => e.id === id); if (looks && level >= 1) q.p.lookAt(at.x, at.z, 0.6); if (looks && level >= 2) q.p.face(at.x, at.z, dt, 4); else if (!(p.all[id] > p.t)) { const w = rt.spots.window; q.p.face(w.x, w.z - 2, dt, 3); } else { const m = figureOf(p, p.by && p.by[id]); if (m) q.p.face(m.obj.position.x, m.obj.position.z, dt, 5); } }
    for (const n of p.new) { const q = n.in && !rt.byId[n.id].walk && rt.byId[n.id]; if (q && level >= 1) { q.p.lookAt(at.x, at.z, 0.6); if (level >= 2) q.p.face(at.x, at.z, dt, 4); } }
    { const q = p.copLooks && rt.byId.crewCop; if (q && !q.walk) { q.p.lookAt(at.x, at.z, 0.6); q.p.face(at.x, at.z, dt, 2); } }
    if (p.by && p.by.teller && p.by.teller !== me() && p.all.teller > p.t) { p.theirs = (p.theirs || 0) + dt; pile(p).count = Math.max(p.pile.count, Math.min(60, Math.round(p.theirs / C.beat))); }
    const T = rt.byId.teller; if (T && !(p.all.teller > p.t)) { if (level >= 1 && eyes.some(e => e.id === "teller")) T.p.lookAt(at.x, at.z, 0.6); } else if (T) { const w = rt.spots.window; T.p.lookAt(w.x, w.z, 0.6); }
    // the guard's snore is everybody's (the crew's clock): the vault door moves under it. Wide open, he holds his breath
    const [per, len] = R.VAULT.snore, sn = p.t % per < len && level < 3; if (sn && !p.snoring && rt.byId.guard) rt.bubble(level === 2 ? "hhn… hm?" : seeded("zz", ["Hhhnnnnnk…", "*SNOOOORE*", "Hhhnnk… ma…"]), rt.byId.guard.p.obj, len - 0.2, { color: "#1F3A5F" }); p.snoring = sn;
    if (level > (p.lvl || 0) && level < 3) { const e = eyes.find(x => x.kind === "line") || eyes[0]; if (e) say(p, e.id, seeded("lvl" + level, level === 1 ? L.some : L.more), 2.8); } p.lvl = level;
}
/** Somebody is taken care of (by her, or by a friend on her own screen): they turn round to whoever it is. */
function turned(p, id, until, rows) { const r = rows.find(x => R.unpackBusy(x.busy, p.t)[id] === until); (p.by || (p.by = {}))[id] = r ? r.uid : me(); const q = p.rt.byId[id]; if (q && r) { q.p.act(id === "teller" ? "look" : "gab", 1.6); const f = figureOf(p, r.uid); if (f) f.act(id === "teller" ? "place" : "gab"); } }
const busy = (p, id, s) => { p.busy[id] = Math.max(p.busy[id] || 0, p.t + s); (p.by || (p.by = {}))[id] = me(); (p.seen || (p.seen = {}))[id] = p.busy[id]; };

// ── what her hands do ──
async function chat(p, id) { const rt = p.rt; rt.lulu.act("point"); lulu(p, pick(L.line), 2.4); busy(p, id, C.line); const q = rt.byId[id]; q.p.face(rt.lulu.obj.position.x, rt.lulu.obj.position.z, 1, 100); q.p.act("look"); emit("heist:crewroom", { ev: "line", who: id }); await rt.wait(1.1); if (!p.over) say(p, id, L.lineBack[id], 2.4); }
/** The pane in front of the teller is painted solid; while the crew is in it's glass, so whoever is at the desk is in the picture with her. on = true / false (as it was). */
function glass(p, on) { if (on) { p.panes = []; p.rt.root.traverse(o => { if (o.isMesh && o.material && o.material.name === "GlassBank") { p.panes.push([o, o.material, o.castShadow]); const m = p.rt.own(o.material.clone()); m.transparent = true; m.opacity = 0.16; m.depthWrite = false; o.material = m; o.castShadow = false; } }); } else for (const [o, m, c] of p.panes || []) { o.material = m; o.castShadow = c; } }
/** What's on the counter: her pennies, in crooked little towers (one draw). The others see hers too, as many as she says. */
function pile(p) { if (p.pile) return p.pile; const S = p.rt.spots.window, g = p.rt.own(new THREE.CylinderGeometry(0.055, 0.055, 0.017, 12)), m = p.rt.own(new THREE.MeshStandardMaterial({ color: "#C8743C", metalness: 0.25, roughness: 0.4 })), im = new THREE.InstancedMesh(g, m, 60), M = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) { const c = i % 6, k = Math.floor(i / 6); M.makeTranslation(S.x - 0.42 + c * 0.17 + Math.sin(i * 7.1) * 0.012, 1.262 + k * 0.018, COUNTER(p) + (c % 2) * 0.13 + Math.cos(i * 5.3) * 0.012); im.setMatrixAt(i, M); } im.count = 0; im.frustumCulled = false; p.rt.add(im); return (p.pile = im); }
const COUNTER = p => p.rt.spots.window.z - 0.72;
const DESK = p => (rt, tall) => { const S = p.rt.spots.window; return { eye: [S.x + (tall ? 0.95 : 1.25), 1.95, S.z - (tall ? 2.35 : 2.2)], look: [S.x - (tall ? 0.02 : 0.15), 1.12, S.z - 0.1], fov: tall ? 62 : 50 }; };          // (from the teller's side: her face, the pennies, the line behind her)
/** 🪙 One penny at a time, on the beat. On it: the teller's eyes stay on the counter; beside it: a penny rolls off (she looks for it: a moment more, once in a while). Every so often the teller asks something: ✋ = an answer. */
function pennies(p) {
    const rt = p.rt, S = rt.spots.window; let t = 0, last = -1, n = 0, ask = 0, back = false, q = 0, qT = 0; lulu(p, pick(L.pennies), 3); rt.lulu.obj.position.set(S.x, 0, S.z); rt.lulu.obj.rotation.y = Math.PI; busy(p, "teller", 5);
    const P0 = pile(p), film = p.film || (p.film = new Film(rt)); film.shot(DESK(p), { inS: 0.5, outS: 0.6 }); RING.show("push", "PENNY", () => { back = true; });
    return rt.runMode({ id: "crewDesk", up: "" /* her finger has the ring's own "Let go" (hands/hud.js) */, tap: true, orbit: true, prompt: "", update(r, dt, P) {
        t += dt; if (p.over || p.bagsOn || back || (P && P.back && t > 0.4)) return true; const b = Math.round(t / C.beat), off = t - b * C.beat, press = p.bot ? last !== b && Math.abs(off) < 0.1 : !!(P && (P.interact || P.confirm)); if (P) P.interact = P.confirm = false; qT -= dt;
        if (press && last !== b && t > 0.4) {
            last = b; n++; p.paid = (p.paid || 0) + 1; P0.count = Math.min(60, p.paid); const good = Math.abs(off) <= C.good; q = good ? 3 : 1; qT = 0.7; r.lulu.act("place"); tone(good ? 1900 + (n % 5) * 90 : 700, 0.05, "square", 0.05, 1200);
            if (ask > 0) { ask = 0; busy(p, "teller", C.spill); lulu(p, L.says[p.askI % L.says.length], 2.4); emit("heist:crewroom", { ev: "answer" }); }
            else if (good) busy(p, "teller", C.penny); else if (!(p.spillT > p.t)) { p.spillT = p.t + 14; busy(p, "teller", C.spill); lulu(p, pick(L.spill), 2.2); }
            if (n % C.ask === 0) { p.askI = (p.askI == null ? Math.floor(Math.random() * 4) : p.askI + 1); ask = 3.2; say(p, "teller", L.asks[p.askI % L.asks.length], 3); } else if (good && n % 4 === 2) lulu(p, pick(L.count), 1.8);
        }
        if (ask > 0 && (ask -= dt) <= 0) p.busy.teller = Math.min(p.busy.teller || 0, p.t + 1);          // (no answer: she looks up)
        const left = Math.max(0, (p.all.teller || 0) - p.t); RING.tick({ near: Math.max(0, 1 - Math.abs(off) / (C.beat / 2)), q: qT > 0 ? q : 0, word: ask > 0 ? "ANSWER" : "PENNY", lvl: 0, p: Math.min(1, left / 12), who: left > 0 ? "The teller is counting" : "The teller looks up!" }); return false;
    }, stop() { RING.hide(); film.cut(); } });
}
// ── 💰 the bags: from hand to hand to the door (ctx.hands, a chain) ──
/** The vault is open: whatever anybody was doing is over; the ✋ is anywhere along the way. */
function bags(p, j) {
    p.bagsOn = true; p.act = 0; if (p.rt.data.doorTo == null) p.rt.data.open = true;          // (the vault stands open on every screen: bank.js swings it)
    if (!ctx.hands || !ctx.hands.on) return; const rt = p.rt, C2 = R.CHAIN, im = p.bagsIm = new THREE.Group(), B = Array.from({ length: R.BAGS.n }, () => { const b = prop("MoneyBag"); im.add(b); return b; }); rt.add(im);
    if (rt.lulu) lulu(p, L.bags[mNow && mNow.role === "vault" ? 0 : 1], 2.8); const put = q => { for (let k = 0; k < R.BAGS.n; k++) { const b = R.bagAt(k, q); B[k].position.set(b.x + (k - 1) * 0.12, 0.8 + b.hop * 0.4, b.z + 0.42); } }; put(0);
    p.chain = ctx.hands.open({ id: "bankbags:" + j.id, kind: "chain", need: R.BAGS.need, max: C2.length, rt, reach: 2.6, label: "💰 Pass the bags", word: "PASS", at: { x: 0, y: 0, z: 0, h: 0 }, grips: C2.map(c => ({ x: c[0], z: c[1], h: 0 })), draw: s => { put(s.p); const on = !!(p.chain && p.chain.mine); if (on !== !!p.chainShot) { p.chainShot = on; const f = p.film || (p.film = new Film(rt)); if (on) f.shot((r, tall) => ({ eye: [-7.4, 3.3, 4.5], look: [-1.6, tall ? 0.5 : 0.8, 1.35], fov: tall ? 62 : 50 }), { inS: 0.5, outS: 0.6 }); else f.cut(); } }, done: () => { emit("heist:crewroom", { ev: "bags", id: j.id }); } });
}
// ── 🚪 the door: people want in, once a policeman ──
const AT = [-7.0, 2.8], STEP = [[-5.6, 2.8]], LOOKS = [[-4.4, 2.2], [-2.6, 2.9], [-5.0, 3.6]];
function newcomer(p, id, key, colors, name) { const rt = p.rt; let q = rt.byId[id]; if (!models[key]) return null; if (!q) { rt.person(id, key, { x: AT[0], z: AT[1], ry: Math.PI / 2 }, { colors, name, collide: false, faceLulu: false }); q = rt.byId[id]; } q.p.obj.position.set(AT[0], 0, AT[1]); q.p.obj.visible = true; return q; }
const leaves = (p, id) => go(p, id, [[-5.6, 2.8], AT], 1.9, q => { q.p.obj.visible = false; });
/** Every frame, on every screen: the same people at the same moment (playrules.js › comesAt, copAt); whether the door is minded is in the crew's word (busy "door"). */
function door(p, all, dt) {
    if (!p.three) return; move(p, dt); const D = R.DOORS, minded = t => (all.door || 0) > t;
    if (p.t >= R.comesAt(p.id, p.come) && Math.abs(p.t - p.copT - 2) < 9) p.come++;          // (never in the policeman's way)
    if (p.t >= R.comesAt(p.id, p.come) && !p.pressed) { const n = p.come++, id = "crewNew" + (n % 3), q = newcomer(p, id, n % 2 ? "npcMan" : "npcWoman", { Top: ["#AED581", "#FFB74D", "#9FA8DA"][n % 3], Shirt: ["#AED581", "#FFB74D", "#9FA8DA"][n % 3] }, "A customer"); if (q) { p.new = p.new.filter(x => x.id !== id); p.new.push({ id, n, at: p.t, in: false, until: 1e9, off: false }); go(p, id, STEP, 1.8); } }
    for (const n of p.new) {
        if (n.off) continue;
        if (!n.in && p.t > n.at + D.turn) { if (minded(p.t - 0.8)) { n.off = true; n.until = 0; say(p, n.id, L.off[n.n % L.off.length], 2.4); leaves(p, n.id); emit("heist:crewroom", { ev: "turned", n: n.n }); } else { n.in = true; n.until = p.t + D.stay; say(p, n.id, L.inn[n.n % L.inn.length], 2.8); go(p, n.id, [LOOKS[n.n % 3]], 1.4); emit("heist:crewroom", { ev: "in", n: n.n }); } }
        else if (n.in && p.t > n.until) { n.off = true; n.in = false; leaves(p, n.id); }
    }
    // 👮 he only puts his head in. Whoever minds the door sees him first: everybody hears it, and he's sent off quickly
    if (!p.copIn && p.t >= p.copT - 2.4 && minded(p.t) && !p.warned) { p.warned = 1; p.rt.bubble(L.psst, (figureOf(p, p.by && p.by.door) || p.rt.lulu).obj, 2.4, { hold: true, color: "#1A2A4A" }); tone(1900, 0.18, "sine", 0.06, 2600); }
    if (!p.copIn && p.t >= p.copT && !p.pressed) { const q = newcomer(p, "crewCop", "copPerson", null, "The policeman"); p.copIn = { at: p.t, off: false }; if (q) { go(p, "crewCop", STEP, 1.8); say(p, "crewCop", L.cop, 2.6); } emit("heist:crewroom", { ev: "cop" }); }
    const c = p.copIn; p.copLooks = !!(c && !c.off); if (c && !c.off) { const sent = minded(p.t) && p.t > c.at + D.short; if (sent || p.t > c.at + D.look) { c.off = true; say(p, "crewCop", sent ? L.copOff : L.copBye, 2.6); leaves(p, "crewCop"); emit("heist:crewroom", { ev: "copoff", sent }); } }
}
/** 🚪 She stands in the door: a word on the beat keeps it shut; when it's the policeman the word is for him. */
function minds(p) {
    const rt = p.rt, S = rt.spots.door; let t = 0, last = -1, n = 0, back = false, q = 0, qT = 0; rt.lulu.obj.position.set(-4.35, 0, 2.8); rt.lulu.obj.rotation.y = -Math.PI / 2; busy(p, "door", 4); const film = p.film || (p.film = new Film(rt));
    film.shot((r, tall) => ({ eye: [tall ? -2.7 : -3.2, 1.8, 4.3], look: [-5.0, tall ? 0.95 : 1.05, 2.7], fov: tall ? 64 : 52 }), { inS: 0.5, outS: 0.6 }); RING.show("push", "SORRY", () => { back = true; });
    return rt.runMode({ id: "crewDoor", up: "" /* her finger has the ring's own "Let go" (hands/hud.js) */, tap: true, orbit: true, prompt: "", update(r, dt, P) {
        t += dt; if (p.over || p.bagsOn || back || (P && P.back && t > 0.4)) return true; const b = Math.round(t / C.beat), off = t - b * C.beat, press = p.bot ? last !== b && Math.abs(off) < 0.1 : !!(P && (P.interact || P.confirm)); if (P) P.interact = P.confirm = false; qT -= dt; const cop = p.copLooks, some = p.new.some(x => !x.off && !x.in);
        if (press && last !== b && t > 0.4) { last = b; n++; const good = Math.abs(off) <= C.good; q = good ? 3 : 1; qT = 0.7; r.lulu.act(cop ? "point" : n % 3 ? "no" : "shrug"); tone(good ? 520 : 240, 0.07, "triangle", 0.07, good ? 700 : 200); if (good) busy(p, "door", R.DOORS.hold); if (cop && !p.toldCop && p.t > p.copIn.at + 1.9) { p.toldCop = 1; lulu(p, pick(L.toCop), 2.6); } else if (some && !(p.sorryT > p.t)) { p.sorryT = p.t + 4; lulu(p, pick(L.sorry), 2.4); } }
        const left = Math.max(0, (p.all.door || 0) - p.t); RING.tick({ near: Math.max(0, 1 - Math.abs(off) / (C.beat / 2)), q: qT > 0 ? q : 0, word: cop ? "OFFICER" : "SORRY", lvl: 0, p: Math.min(1, left / 8), who: cop ? "A policeman!" : some ? "Somebody wants in" : left > 0 ? "Nobody gets in" : "The door's open!" }); return false;
    }, stop() { RING.hide(); film.cut(); } });
}
/** At the vault (play.js › crackByHand): what she's doing there, for the eye. 0 nothing · 1 the dial · 2 the door. */
export const acting = a => { if (CR.p) CR.p.act = a; };
export const crewQuiet = () => (CR.p ? CR.p.snoring : null);
on("title", end);
export const roomDebug = { CR, L, end, see: () => { const p = CR.p; return p && { bags: p.chain ? +p.chain.p.toFixed(2) : p.bagsOn ? 1 : 0, door: +Math.max(0, (p.all && p.all.door || 0) - p.t).toFixed(1), inn: (p.new || []).filter(n => n.in).length, come: p.come, cop: p.copIn ? (p.copIn.off ? "off" : "in") : "", eye: +p.eye.toFixed(2), pressed: p.pressed, since: +p.since.toFixed(1), act: p.act, counts: !!p.counts, busy: Object.fromEntries(Object.entries(p.all || {}).map(([k, v]) => [k, +(v - p.t).toFixed(0)]).filter(x => x[1] > 0)), lvl: p.lvl || 0, words: p.words, t: +p.t.toFixed(1) }; }, bot: v => { if (CR.p) CR.p.bot = v; } };
