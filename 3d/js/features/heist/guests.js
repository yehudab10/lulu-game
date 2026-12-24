// features/heist/guests.js — 🧍 THE PEOPLE of the played bank job: the teller, the line, the guard and his chair, whoever turns up (Ima, a school
// friend, another robber), the policeman. They are annoyed, amused and helpful, never frightened. The rules: playrules.js, the words: playdata.js.
import { ctx, emit } from "../../core/ctx.js";
import { pick, sfx, models, need } from "./common.js";
import { W, DOTS } from "./playdata.js";
import * as R from "./playrules.js";
import { PL, K, knowOf, lulu, bub, busyFor, isBusy, giveBagel, press, settle, setBags, leaveBy, callOff, SHOT, jacket, okShoes, on } from "./play.js";
import { tone } from "../interiors/fx.js";

export const LINE = ["line0", "line1", "line2"];
const T = p => ({ emoji: "🏦", color: "#00897B", person: p.rt.byId.teller }), tn = p => (p.guest === "friend" ? W.friend.name : "The Teller"), COP = p => ({ emoji: "👮", color: "#1A2A4A", person: p.rt.byId.cop });
const here = (p, id) => { const q = p.rt.byId[id]; return !!(q && q.id === id && q.p.obj.visible && !p.gone[id]); };
const dist = (p, q) => { const L = p.rt.lulu.obj.position, o = q.p.obj.position; return Math.hypot(L.x - o.x, L.z - o.z); };
const done = p => !on(p.rt) || p.rt.disposed || p.over;

/** Who's in today. */
export function cast(p) {
    const rt = p.rt, f = PL.force.guest, pool = p.o.night ? ["robber", ""] : ["ima", "friend", "robber"]; const l = pool.filter(g => g !== K.guest);
    p.guest = f != null ? f : l[Math.floor(Math.random() * l.length)]; p.comeAt = PL.force.comeAt || 24 + Math.random() * 16;
    if (p.o.night) {
        for (const id of ["teller", "line1", "line2", "banker"]) { const q = rt.byId[id]; if (q) { q.p.obj.visible = false; q.collide = false; p.gone[id] = -99; } }
        const q = rt.byId.line0; if (q) { q.p.obj.position.set(-0.4, 0, 1.9); q.p.obj.rotation.y = 0.8; q.name = "Mrs. Pachter"; q.job = "pachter"; rt.hold(q.p, "Mop", { y: -0.5, z: 0.06, rx: -0.15 }); }
        rt.set.hemi.intensity = 0.55; rt.set.hemi.color.set("#9fb4e6"); rt.set.sun.intensity = 0.35;
    }
}
// ── walking about ──
/** Send somebody along points; then() when there. */
export function go(p, id, pts, v = 1.5, then = null) { const q = p.rt.byId[id]; if (!q) return; q.walk = { pts: pts.slice(), v, then }; q.collide = false; }
export function move(p, dt) {
    for (const q of p.rt.people) {
        const w = q.walk; if (!w) continue; const o = q.p.obj.position, a = typeof w.pts[0] === "function" ? w.pts[0]() : w.pts[0], dx = a[0] - o.x, dz = a[1] - o.z, l = Math.hypot(dx, dz), near = a[2] || 0.12;
        if (l <= near) { w.pts.shift(); if (!w.pts.length) { q.walk = null; q.pose = Object.assign({}, q.rest || {}); if (w.then) w.then(q); } continue; }
        const s = Math.min(l, w.v * dt); o.x += dx / l * s; o.z += dz / l * s; q.pose = { walk: w.v }; q.p.face(a[0], a[1], dt, 8);
    }
}
const DOOR = [-7.0, 2.8], IN = [[-5.4, 2.8], [-0.4, 2.55]], OUT = [[-0.5, 2.5], [-5.4, 2.8], DOOR];
const hideAt = q => { q.p.obj.visible = false; q.collide = false; };
async function enter(p, id, key, opts, pts, v, then) {
    const rt = p.rt; if (!models[key]) await need([key]); if (done(p) || !models[key]) return false;
    rt.person(id, key, { x: DOOR[0], z: DOOR[1], ry: Math.PI / 2 }, opts); go(p, id, pts, v, then); return true;
}

// ── ✋ on people ──
export function hots(p, H, free) {
    const at = (id, r, label, en, act) => H({ id: "j_" + id + "_" + label.length, who: id, track: true, r, label, enabled: () => free() && here(p, id) && en(), action: act });
    return [
        at("line0", 1.7, W.pachter.label, () => p.o.night, () => pachter(p)),
        at("line0", 1.7, W.line.ahead, () => !p.o.night && !p.did.ahead && !p.shoe && !p.window, () => ahead(p)),
        at("line1", 1.7, W.line.film, () => !p.o.night && !isBusy(p, "line1") && !p.shoe && p.rt.byId.line1.id === "line1", () => film(p)),
        at("line2", 1.7, W.line.forty, () => !p.o.night && !p.vouch && !p.shoe && p.rt.byId.line2.id === "line2", () => forty(p)),
        ...LINE.map(id => at(id, 1.9, W.shoes.label, () => p.shoe === id, () => aboutShoes(p, id))),
        H({ id: "jIma", who: "ima", track: true, r: 2.0, label: W.ima.label, enabled: () => free() && p.guest === "ima" && p.came && here(p, "ima") && !isBusy(p, "ima"), action: () => ima(p) }),
        H({ id: "jRobber", who: "robber", track: true, r: 2.0, label: W.robber.label, enabled: () => free() && p.guest === "robber" && p.came && here(p, "robber") && !p.robbed && !p.queued, action: () => robber(p) }),
    ];
}

// ── the teller ──
export async function teller(p) {
    const rt = p.rt, F = p.guest === "friend", o = T(p), say = l => rt.say(tn(p), l, o), D = p.did;
    if (F && !D.hi) { D.hi = 1; p.named = true; rt.byId.teller.p.act("hop"); await say(W.friend.hi); if (done(p)) return; }
    if (p.pressed && !D.nice && !F) { bub(p, "teller", "I pressed it. I can't un-press it. There's no form.", 2.6); return; }
    const L = W.teller, ops = [];
    if (F) { ops.push([W.friend.note, "note"], [W.friend.chat, "chat"], [L.q, "q"]); }
    else { if (p.look === "inspector") ops.push([L.gate, "gate"]); ops.push([L.q, "q"], [L.note, "note"]); if (!D.nice) ops.push([L.nice, "nice"]); }
    ops.push([L.no, ""]);
    const i = await rt.choose(tn(p), pick(F ? W.friend.ask : D.t ? L.again : L.ask), ops.map(x => x[0]), o); D.t = 1; if (done(p) || i < 0) return; const a = ops[i][1];
    if (a === "q") {
        await rt.say("Lulu", L.qs[(D.q || 0) % L.qs.length], { emoji: "🙋‍♀️", color: "#E91E63" }); if (done(p)) return;
        await say(D.q ? L.looksAgain : L.looksUp); if (done(p)) return; const s = D.q ? R.BUSY.again : R.BUSY.question; D.q = (D.q || 0) + 1; away(p, s); emit("heist:step", { step: "question" });
    } else if (a === "chat") { await say(W.friend.chatShe); if (done(p)) return; busyFor(p, "teller", R.BUSY.question); p.telling = true; }
    else if (a === "nice") { await say(L.niceSay); if (done(p)) return; D.nice = 1; rt.byId.teller.p.act("thanks"); p.eye = Math.max(0, p.eye - 0.2); }
    else if (a === "gate") {
        if (!jacket()) { await say(L.gateJacket); if (!done(p)) p.eye = Math.min(0.95, p.eye + 0.15); return; }
        const k = knowOf(p.o.town), n = k.got.findIndex(x => !x); if (n < 0) { await say(L.gateAll); return; }
        k.got[n] = 1; await say(L.gateYes(k.combo[n])); if (!done(p)) busyFor(p, "teller", R.BUSY.form);
    } else if (a === "note") await note(p, F);
}
/** She goes and looks it up: her back to the room, in the big book. */
function away(p, s) { const q = p.rt.byId.teller; busyFor(p, "teller", s); q.want = Math.PI; go(p, "teller", [[-5.7, -4.05, 0.1]], 1.4); p.book = p.t + s; p.film.shot(SHOT.teller, { secs: 2.3 }); }
/** 📝 The note, written with the pen on the chain. One bag from the small drawer; and the button, unless she's fond of her. */
async function note(p, F) {
    const rt = p.rt, L = W.teller, D = p.did; if (D.note) { await rt.say(tn(p), L.noMore, T(p)); return; }
    D.note = 1; p.film.shot(SHOT.counter, { inS: 0.5, outS: 0.7 }); rt.lulu.act("write", 2.4); for (let i = 0; i < 6; i++) tone(1500 + (i % 3) * 200, 0.05, "square", 0.012, 900, i * 0.28);
    await rt.say("Lulu", `📝 "${F ? W.teller.write[0] : W.teller.write.join(" ")}"`, { emoji: "🖊️", color: "#E91E63" }); if (done(p)) return;
    rt.lulu.act("give"); await rt.say(tn(p), F ? W.friend.noteShe : pick(L.reads), T(p)); if (done(p)) return;
    const kind = F || D.nice; if (!F) { await rt.say(tn(p), kind ? L.givesNice : L.gives, T(p)); if (done(p)) return; }
    rt.byId.teller.p.act("give"); rt.lulu.act("take"); if (p.bags < 3) setBags(p, p.bags + 1); sfx.pop(); p.film.cut(); lulu(p, L.pen, 3); emit("heist:step", { step: "note", town: p.o.town });
    if (!kind) setTimeout(() => { if (!done(p)) press(p, [], "teller"); }, 2600); else busyFor(p, "teller", R.BUSY.note);
}

// ── the line ──
async function ahead(p) {
    const rt = p.rt, q = rt.byId.line0, o = { emoji: "🧍‍♀️", color: "#6D4C41", person: q }; p.did.ahead = 1; await rt.say("Lulu", W.line.aheadL, { emoji: "🙂", color: "#E91E63" }); if (done(p)) return; await rt.say(q.name, W.line.aheadShe, o); if (done(p)) return;
    p.window = true; busyFor(p, "line0", 400); go(p, "line0", [[-0.5, -0.25], [-0.6, -1.5], [-3.0, -1.55]], 1.8, x => { x.want = Math.PI; x.p.act("place"); busyFor(p, "teller", R.BUSY.ahead); p.coins = p.t + R.BUSY.ahead; sfx.coin(); });
}
async function film(p) {
    const rt = p.rt, q = rt.byId.line1, o = { emoji: "🤳", color: "#6D4C41", person: q }, L = W.line; if (!p.phone) { p.phone = 1; }
    if (p.bagel && giveBagel(p)) { q.p.act("show", 2.4); await rt.say(q.name, W.bagel.film, o); if (!done(p)) busyFor(p, "line1", R.BUSY.bagel); return; }
    const i = await rt.choose(q.name, pick(L.filmHe), [L.filmMe, L.filmYes, L.filmNo], o); if (done(p) || i < 0 || i === 2) return;
    if (i === 0) { q.want = -Math.PI / 2; q.p.act("show", 2.4); busyFor(p, "line1", R.BUSY.film); await rt.say(q.name, L.filmFounder, o); }
    else { rt.lulu.act("show"); p.did.filmed = 1; p.named = true; await rt.say(q.name, L.filmGood, o); if (done(p)) return; await rt.say("Lulu", L.filmGoodL, { emoji: "💁‍♀️", color: "#E91E63" }); if (!done(p)) { busyFor(p, "line1", 999); p.eye = Math.max(0, p.eye - 0.1); } }
}
async function forty(p) {
    const rt = p.rt, q = rt.byId.line2, o = { emoji: "👵", color: "#8E24AA", person: q }, L = W.line; const i = await rt.choose("Mrs. Feffer", L.fortyAsk, [L.fortyYes, L.fortyNo], o); if (done(p) || i !== 0) return;
    if (!p.open) { await rt.say("Mrs. Feffer", L.fortyLater, o); if (!done(p)) busyFor(p, "line2", R.BUSY.form); return; }
    rt.lulu.act("give"); sfx.coin(); await rt.say("Mrs. Feffer", L.fortyDone, o); if (!done(p)) { p.vouch = true; busyFor(p, "line2", 999); bub(p, "line2", L.fortyThanks, 3); emit("heist:step", { step: "forty" }); }
}
async function aboutShoes(p, id) { const rt = p.rt, q = rt.byId[id]; p.shoe = 0; await rt.say("Lulu", W.shoes.ans, { emoji: "👟", color: "#E91E63" }); if (done(p)) return; await rt.say(q.name, W.shoes.ok, { emoji: "🧐", color: "#6D4C41", person: q }); p.eye = Math.max(0, p.eye - 0.25); }
async function pachter(p) {
    const rt = p.rt, q = rt.byId.line0, o = { emoji: "🧹", color: "#00897B", person: q }, a = W.pachter; if (!p.did.pach) { p.did.pach = 1; await rt.say("Mrs. Pachter", a.hi, o); if (done(p)) return; }
    await rt.say("Mrs. Pachter", p.look === "cleaner" ? a.mop : a.none, o);
}

// ── the guard, and the chair with wheels ──
export async function guard(p) {
    const rt = p.rt, g = p.guard, q = rt.byId.guard, o = { emoji: g.up ? "💂" : "😴", color: "#1F3A5F", person: q }, L = W.guard;
    if (!g.up) {
        const ops = [[L.hum, "hum"]]; if (!g.wall) ops.push([L.wheel, "wheel"]); if (p.bagel) ops.unshift([W.bagel.guardRow, "bagel"]); ops.push([L.no, ""]); const i = await rt.choose("The Guard", L.ask, ops.map(x => x[0]), o); if (done(p) || i < 0) return; const a = ops[i][1];
        if (a === "hum") { lulu(p, L.humL, 3.4); [523, 494, 440, 392, 440, 392, 349].forEach((f, k) => tone(f, 0.42, "sine", 0.05, 0, k * 0.4)); p.film.shot(SHOT.guard, { secs: 2.8 }); rt.lulu.act("rock", 2.8); await rt.wait(2.8); if (done(p) || g.up) return; g.sleep = Math.min(2.2, g.sleep + 0.8); bub(p, "guard", L.humHe, 2.6); }
        else if (a === "wheel") await wheel(p);
        else if (a === "bagel" && giveBagel(p)) { bub(p, "guard", W.bagel.guard, 3); g.sleep = Math.min(2.6, g.sleep + 1.2); }
        return;
    }
    if (p.bagel && giveBagel(p)) { q.p.act("eat", 3); await rt.say("The Guard", W.bagel.guardUp, o); if (!done(p)) busyFor(p, "guard", R.BUSY.bagel); return; }
    const i = await rt.choose("The Guard", L.lonely, [L.listen, L.sandwich, L.bye], o); if (done(p) || i < 0) return;
    if (i === 0) { for (const l of L.knees) { await rt.say("The Guard", l, o); if (done(p)) return; } await rt.say("The Guard", L.friend, o); if (done(p)) return; g.friend = true; helps(p); }
    else if (i === 1) { q.p.act("eat", 3); await rt.say("The Guard", L.eats, o); if (!done(p)) busyFor(p, "guard", R.BUSY.sandwich); }
    else await rt.say("The Guard", L.byeHe, o);
}
/** He likes her: he gets the heavy door himself. */
function helps(p) { if (p.dial.found >= 3 && !p.open) go(p, "guard", [[4.2, -2.6], [5.0, -3.2]], 1.7, q => { q.p.act("open", 1.4); p.rt.data.doorTo = -1.62; p.open = true; p.door.pull = 1; import("./vault.js").then(m => { if (!done(p)) { m.fitVault(p.rt).room.visible = true; m.showVault(p.rt, { left: p.left, found: 3 }); } }); lulu(p, "He's holding the VAULT for me. What a gentleman.", 2.8); }); }
async function wheel(p) {
    const rt = p.rt, q = rt.byId.guard, C = rt.data.chair, g = p.guard, a = { x: q.p.obj.position.x, z: q.p.obj.position.z }, b = { x: 1.55, z: -4.02 }; let t = 0, sq = 0; lulu(p, W.guard.wheelL, 3);
    await rt.runMode({ orbit: true, prompt: () => "", start() { p.film.shot(SHOT.guard, { inS: 0.4 }); for (const c of rt.cols) if (c.id === "guard") c.on = false; }, update(r, dt) {
        t += dt / 3.2; const k = Math.min(1, t), turn = Math.min(1, k * 1.7), e = turn * turn * (3 - 2 * turn), m = Math.max(0, (k - 0.35) / 0.65), f = m * m * (3 - 2 * m), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, ry = Math.PI * e;
        q.p.obj.position.x = x; q.p.obj.position.z = z; q.p.obj.rotation.y = ry; if (C) { C.position.set(x, 0, z); C.rotation.y = ry; } const o = r.lulu.obj; o.position.set(x - Math.sin(ry) * 0.62 , 0, z - Math.cos(ry) * 0.62); o.rotation.y = ry; r.lulu.hand = { x: x - Math.sin(ry) * 0.28, y: 1.12, z: z - Math.cos(ry) * 0.28, w: 1, lean: 0.12 };
        if ((sq -= dt) < 0) { sq = 0.42; tone(1700 + Math.random() * 500, 0.12, "sine", 0.03, 2300); } return k >= 1;
    }, stop() { rt.lulu.hand = null; p.film.cut(); } });
    if (done(p)) return; g.wall = true; g.sleep = Math.min(2.2, g.sleep + 0.3); lulu(p, W.guard.wheeled, 2.4); emit("heist:step", { step: "wheel" });
}
export function wake(p) {
    const g = p.guard, q = p.rt.byId.guard, wall = g.wall; if (g.up) return; g.up = true; q.p.act("hop"); bub(p, "guard", wall ? W.guard.wall : W.guard.wakes, 3.2);
    if (wall) busyFor(p, "guard", R.BUSY.wheel); emit("heist:step", { step: "guardup" });
    const o = q.p.obj.position; o.y = 0; q.post = null; q.pose = {}; q.p.idleRole = "guard"; if (!wall) o.z += 0.55;
}

// ── who turns up ──
async function comes(p) {
    if (p.guest === "ima") await enter(p, "ima", "imaPerson", { name: "Ima", collide: false }, [...IN, near(p, 1.6)], 1.9, () => { bub(p, "ima", W.ima.calls[0], 3.6); p.imaT = p.t; });
    else if (p.guest === "robber") {
        const ok = await enter(p, "robber", "heistRobber", { name: "The other robber", collide: false }, IN, 2.6, () => { bub(p, "robber", W.robber.in, 3.8); p.robT = p.t; if (here(p, "line2") && !p.o.night) setTimeout(() => { if (!done(p)) bub(p, "line2", W.robber.lady, 3); }, 2400); });
        if (ok) import("./common.js").then(m => m.hold(p.rt.byId.robber.p, "Banana", { arm: "Arm_R", y: -0.47, z: 0.06, rx: -1.4 }));
    }
}
const near = (p, r) => () => { const L = p.rt.lulu.obj.position; return [L.x, L.z, r]; };
async function ima(p) {
    const rt = p.rt, q = rt.byId.ima, o = { emoji: "👩", color: "#7B1FA2", person: q }, L = W.ima, say = l => rt.say("Ima", l, o); p.did.ima = 1;
    const home = l => { bub(p, "ima", l, 3); go(p, "ima", OUT, 1.7, x => { hideAt(x); p.gone.ima = p.t; }); };
    if (p.bags && !p.did.folded) {
        const i = await rt.choose("Ima", L.bag, [L.laundry, L.bank], o); if (done(p) || i < 0) return; p.did.folded = 1;
        if (i === 0) { await say(L.laundryShe); if (done(p)) return; setBags(p, p.bags - 1); import("./common.js").then(m => m.hold(q.p, "MoneyBag", { arm: "Arm_L", y: -0.6, z: 0.05, rx: 0 })); p.eye = 0; lulu(p, L.laundryAfter, 3.2); home(L.bye); }
        else { await say(L.bankShe); if (done(p)) return; p.eye = Math.max(0, p.eye - 0.3); home(L.bye); }
        return;
    }
    const i = await rt.choose("Ima", L.ask, [L.acct, L.tell, L.eat], o); if (done(p) || i < 0) return;
    if (i === 0) { await say(L.acctShe); if (done(p)) return; for (const id of LINE) if (here(p, id)) busyFor(p, id, R.BUSY.ima); go(p, "ima", [[-2.0, 1.2]], 1.6); busyFor(p, "ima", R.BUSY.ima); }
    else if (i === 1) { await say(L.tellShe); if (done(p)) return; go(p, "ima", [[-0.5, 0.4], [-0.7, -1.5], [-2.7, -1.55]], 2.0, x => { x.want = Math.PI; }); busyFor(p, "ima", R.BUSY.ima); busyFor(p, "teller", R.BUSY.ima); p.window = p.window || "ima"; }
    else { await say(L.eatShe); if (!done(p)) busyFor(p, "ima", 12); }
}
async function robber(p) {
    const rt = p.rt, q = rt.byId.robber, o = { emoji: "🍌", color: "#455A64", person: q }, L = W.robber; const i = await rt.choose("The other robber", L.ask, [L.number, L.first, L.tip], o); if (done(p) || i < 0) return;
    if (i === 0) { await rt.say("The other robber", L.numberHe, o); if (done(p)) return; p.queued = true; go(p, "robber", [[-0.5, 1.05]], 1.6, x => { x.want = -Math.PI / 2; }); }
    else if (i === 1) { await rt.say("The other robber", L.firstHe, o); if (!done(p)) sticksUp(p); }
    else { await rt.say("The other robber", L.tipHe, o); if (!done(p)) p.robT = p.t; }
}
function sticksUp(p) { p.robbed = true; go(p, "robber", [[-0.6, 0.4], [-0.7, -1.4], [-2.2, -1.5]], 2.4, x => { x.p.act("show", 2.2); bub(p, "robber", "ONE MONEY, PLEASE!", 2.4); press(p, [], p.o.night ? "guard" : "teller"); p.copS = R.COP.robber; }); }

// ── the button's been pressed ──
export function pressed(p) {
    p.escort = false; if (p.o.night) return; let k = 0;
    for (const id of LINE) { if (!here(p, id) || (id === "line2" && p.vouch) || (id === "line1" && p.did.filmed)) continue; const n = k++; setTimeout(() => { if (done(p) || !p.pressed) return; bub(p, id, W.lineOut[n % W.lineOut.length], 3); if (id === "line0") p.window = false; const o = p.rt.byId[id].p.obj.position; p.gone[id] = p.t; p.rt.byId[id].want = null; go(p, id, [[-0.55, o.z], ...OUT], 1.7, hideAt); }, (4 + n * 2.6) * 1000); }
}
/** 🪴 Behind the plant. */
export function hide(p) { const rt = p.rt; rt.vel.set(0, 0, 0); rt.lulu.obj.position.set(-7.25, 0, 4.35); rt.lulu.obj.rotation.y = 2.2; rt.luluPose = { sit: true }; p.hid = { x: -7.25, z: 4.35 }; lulu(p, W.cop.hidden, 1.6); emit("heist:step", { step: "hide" }); }
export async function copIn(p) {
    if (p.cop) return; p.cop = { ph: "in", t: 0 }; sfx.siren(0.8);
    const old = p.rt.byId.cop; if (old && !old.p.obj.visible) { old.p.obj.visible = true; old.p.obj.position.set(DOOR[0], 0, DOOR[1]); go(p, "cop", [[-5.2, 2.7]], 1.7, () => { if (p.cop) p.cop.ph = "look"; }); }
    else if (!await enter(p, "cop", "copPerson", { name: "The policeman", collide: false }, [[-5.2, 2.7]], 1.7, () => { if (p.cop) p.cop.ph = "look"; })) { p.cop = null; p.since = 0; return; }
    if (done(p)) return; bub(p, "cop", W.cop.in, 3); if (!p.hid && !p.act) p.film.shot(SHOT.door, { secs: 1.9, inS: 0.4 });
    if (here(p, "line2") || here(p, "line1")) setTimeout(() => { if (!done(p)) bub(p, here(p, "line2") ? "line2" : "line1", pick(W.cop.all), 3); }, 2600);
}
const believed = p => { p.escort = { bags: p.bags }; p.copDone = true; settle(p); p.cop = { ph: "door", t: 0 }; go(p, "cop", [[-5.6, 1.9]], 1.6, q => { q.want = 1.2; }); p.eye = 0; };
async function copAsks(p) {
    const rt = p.rt, q = rt.byId.cop, C = W.cop, say = l => rt.say("The policeman", l, COP(p)); p.cop.ph = "talk"; rt.busy = true; const no = p.cop.no || (p.cop.no = {});
    try {
        if (!p.cop.met) { p.cop.met = 1; await say(p.bags ? C.bags : C.sees); if (done(p)) return; }
        if (p.vouch && here(p, "line2")) { await rt.say("Mrs. Feffer", C.vouch.replace(/^\*Mrs\. Feffer\* /, ""), { emoji: "👵", color: "#8E24AA", person: rt.byId.line2 }); if (done(p)) return; await say(C.vouchYes); if (done(p)) return; return believed(p); }
        if (p.guest === "ima" && p.came && here(p, "ima") && !no.ima) { no.ima = 1; await rt.say("Ima", C.imaYes.replace(/^\*Ima\* /, ""), { emoji: "👩", color: "#7B1FA2", person: rt.byId.ima }); if (done(p)) return; await say(C.imaCop); if (done(p)) return; return believed(p); }
        for (;;) {
            const ops = []; if (p.guest === "robber" && here(p, "robber") && !no.him) ops.push([C.him, "him"]); if (!no.machine) ops.push([C.machine, "machine"]); if (p.bags && !no.law) ops.push([C.law, "law"]); if (p.bags) ops.push([C.give, "give"]); ops.push([C.run, "run"]);
            const i = await rt.choose("The policeman", p.bags ? (p.cop.again ? "Miss. The bags." : C.bags) : C.sees, ops.map(x => x[0]), COP(p)); if (done(p)) return; const a = i < 0 ? "run" : ops[i][1]; p.cop.again = 1;
            if (a === "machine") { if (!p.bags || (p.look && p.bags === 1)) { await say(C.machineYes); if (done(p)) return; return believed(p); } no.machine = 1; await say(C.machineNo); if (done(p)) return; continue; }
            if (a === "law") { if (p.bags === 1) { await say(C.lawYes); if (done(p)) return; return believed(p); } no.law = 1; await say(C.lawNo(p.bags)); if (done(p)) return; continue; }
            if (a === "him") {
                await say(C.himYes); if (done(p)) return; await rt.say("The other robber", C.himHe, { emoji: "🍌", color: "#455A64", person: rt.byId.robber }); if (done(p)) return;
                p.blamed = true; p.copDone = true; settle(p); p.eye = 0; p.cop = { ph: "gone", t: 0 }; go(p, "cop", [near2(p, "robber"), ...OUT], 2.1, hideAt); const r = p.rt.byId.robber; setTimeout(() => { if (!done(p)) { r.rest = { cuffed: true }; go(p, "robber", OUT, 2.0, x => { hideAt(x); p.gone.robber = p.t; }); } }, 1800); emit("heist:step", { step: "blamed" }); return;
            }
            if (a === "give") {
                p.over = true; rt.lulu.act("give"); await rt.say("Lulu", C.gaveL, { emoji: "🙌", color: "#E91E63" }); if (rt.disposed) return; p.gave = true; setBags(p, 0); await say(C.gave); if (rt.disposed) return; go(p, "cop", [[-5.4, 2.8], DOOR], 1.7, hideAt); const keep = p; callOff(p); follow(keep); if (PL.out) PL.out({ gave: true, town: p.o.town }); return;
            }
            // run: he needs a moment to believe it; with three bags she isn't faster than he is
            lulu(p, pick(C.runL), 2.4); rt.lulu.act("panic"); p.cop.ph = "chase"; p.cop.t = 0; bub(p, "cop", C.runHe, 2.6); emit("heist:step", { step: "run" }); return;
        }
    } finally { rt.busy = false; }
}
const near2 = (p, id) => () => { const o = p.rt.byId[id].p.obj.position; return [o.x, o.z, 0.8]; };
/** (the job's over but she's still in the room: whoever is walking finishes the walk) */
function follow(p) { const rt = p.rt, was = rt.def.tick; rt.data.after = dt => { if (rt.disposed) return; move(p, dt); }; void was; }

export function tick(p, dt, eyes) {
    const rt = p.rt, q0 = rt.byId, L = rt.lulu.obj.position;
    for (const q of rt.people) if (q.want != null && !q.walk) { let a = q.want - q.p.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); q.p.obj.rotation.y += a * Math.min(1, dt * 6); }
    if (p.book) { if (Math.random() < dt * 0.12) bub(p, "teller", pick(DOTS), 2); if (p.t > p.book) { p.book = 0; bub(p, "teller", pick(W.teller.done), 2.6); q0.teller.want = 0; go(p, "teller", [[-3.6, -3.45, 0.1]], 1.6); } }
    if (p.coins) { if (Math.random() < dt * 0.1) { bub(p, "line0", pick(W.line.aheadDone), 2.4); sfx.coin(); } if (p.t > p.coins) { p.coins = 0; p.window = false; q0.line0.want = null; p.gone.line0 = p.t; go(p, "line0", [[-0.6, -1.5], [-0.55, 2.3], ...OUT.slice(1)], 1.6, hideAt); } }
    if (p.window === "ima" && !isBusy(p, "ima")) { p.window = false; q0.ima.want = null; }
    if (p.look && !p.did.shoe && !p.o.night && p.t - p.lookT > 9 && !okShoes()) { const w = eyes.find(e => e.kind === "line") || null; if (w && dist(p, q0[w.id]) < 12) { p.did.shoe = 1; p.shoe = w.id; p.eye = Math.min(0.9, p.eye + 0.3); q0[w.id].p.act("point"); bub(p, w.id, p.look === "inspector" ? W.shoes.insp : pick(W.shoes.say), 3.4); } }
    // who turns up
    if (!p.came && p.guest && p.guest !== "friend" && p.t > p.comeAt && !p.pressed) { p.came = true; comes(p); }
    if (p.guest === "ima" && p.imaT && !p.did.ima && p.t - p.imaT > 14) { p.imaT = p.t; bub(p, "ima", W.ima.calls[1], 3.6); if (!p.pressed) p.eye = Math.min(0.95, p.eye + 0.18); if (!q0.ima.walk && dist(p, q0.ima) > 2) go(p, "ima", [near(p, 1.6)], 1.9); }
    if (p.guest === "robber" && p.robT && !p.queued && !p.robbed && !p.pressed && p.t - p.robT > 24) { bub(p, "robber", W.robber.alone, 3); sticksUp(p); }
    // the guard is up: he comes over for company
    if (p.guard.up && !p.guard.friend && !isBusy(p, "guard") && !q0.guard.walk && !p.act && dist(p, q0.guard) > 2.6) go(p, "guard", [near(p, 1.7)], 1.3, () => { if (!p.did.lonely) { p.did.lonely = 1; bub(p, "guard", "Oh! Hello! A PERSON!", 2.6); } });
    // behind the plant, till she moves
    if (p.hid && Math.hypot(L.x - p.hid.x, L.z - p.hid.z) > 0.35) { p.hid = null; rt.luluPose = null; p.seenAt = p.t + 2.6; }
    const c = p.cop; if (!c || !q0.cop) return; c.t += dt; const co = q0.cop;
    if (c.ph === "look") {
        if (p.hid || p.t < (p.seenAt || 0)) { c.w = (c.w || 0) + dt; if (!co.walk && c.w > 1.5 && !c.mid) { c.mid = 1; go(p, "cop", [[-0.6, 2.2]], 1.4, () => bub(p, "cop", "Hello? Button?", 2.4)); } if (c.w > R.COP.look) { bub(p, "cop", W.cop.empty, 3.6); p.copDone = true; settle(p); p.cop = { ph: "gone", t: 0 }; go(p, "cop", [[-0.4, -1.4]], 1.4, q => { q.want = Math.PI; setTimeout(() => { if (!done(p)) go(p, "cop", [[-0.5, 2.4], [-5.4, 2.8], DOOR], 1.6, hideAt); }, 6000); }); } }
        else if (dist(p, co) > 1.75) { if (!co.walk) go(p, "cop", [near(p, 1.6)], 2.0); }
        else { rt.kick = true; if (!rt.mode && !rt.busy && !ctx.dialogOpen) { rt.kick = false; co.walk = null; co.pose = {}; copAsks(p); } }
    } else if (c.ph === "chase") {
        if (c.t < 1.4) co.walk = null; else if (dist(p, co) > 1.0) { if (!co.walk) go(p, "cop", [near(p, 0.95)], 2.65); }
        else if (!rt.busy && !ctx.dialogOpen) { co.walk = null; co.pose = {}; c.ph = "look"; }
    }
}
