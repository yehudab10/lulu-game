// features/vanish/street.js — 🕶️ what happens on Midwood's pavements: the letter, whoever says "psst" at a corner, the one who has to go (she tries to be frightening), and the
// picture shown to the client, the real one, held up between them.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { tone, noise } from "../interiors/fx.js";
import { dress, undress } from "../gone/carts.js";
import * as R from "./rules.js";
import { CASES, CORNERS, ORDER, SWITCH, TUNE, LULU, TEXT, ASK, SCARE, PLAN, SHOW, LINE, AFTER, PAIR } from "./data.js";
import { PR, can, ask as askFriend, split, guestAt, guestLine, guestLabel } from "./pair.js";
import { S, F, V, live, here, free, her, holy, W, yaw, pick, fill, face, ME, say, choose, herSay, text, coins, line, pin, roll, log, oops, saveSoon, emit } from "./state.js";

export const A = { who: "", p: null, at: null, hum: 4, sc: null, enter: null };           // who: "client" | "target"
const job = () => S.job, C = () => CASES[(S.job || S.offer || S.trouble || {}).c], corner = () => CORNERS[((S.job || S.offer || S.trouble || {}).corner | 0) % CORNERS.length];
const drop = () => { if (A.p) { undress(A.p); A.p.obj.removeFromParent(); } A.p = null; A.who = ""; A.at = null; };
/** Who should be standing where, now. */
function wanted() { if (!here()) return null; if (S.offer || (S.trouble && !S.job)) return { k: "client", d: C().a, at: corner() }; const j = job(); if (!j) return null; return j.step === "show" ? { k: "client", d: C().a, at: corner() } : { k: "target", d: C().t, at: C().t }; }
function stand() {
    const w = wanted(), l = her(); if (!w || !l) { if (A.p && !V.busy) drop(); return; } const d = Math.hypot(l.x - w.at.x, l.z - w.at.z); if (A.p && (A.who !== w.k || A.name !== w.d.name || d > 85) && !V.busy) drop();
    if (A.p || d > 65) return; if (!models[w.d.key]) { ensureModels([w.d.key]).catch(() => {}); return; }
    const p = A.p = spawnPerson(w.d.key, { colors: w.d.colors }), q = W(w.at.x, w.at.z); A.who = w.k; A.name = w.d.name; A.at = w.at; if (w.k === "client") dress(p, ["shades"]); p.obj.position.set(q.x, 0.05, q.z); p.obj.rotation.y = yaw(w.at.h); ctx.scene.add(p.obj); A.hum = 1;
}
export function frame(dt) {
    const p = A.p; if (!p) return; const l = her(); if (!l || !ctx.foot.pos) return; const d = Math.hypot(l.x - A.at.x, l.z - A.at.z); if (d > 45) return;
    if (d < 7 && !A.sc) p.face(ctx.foot.pos.x, ctx.foot.pos.z, dt, 5); p.update(dt, A.sc && A.sc.pose ? A.sc.pose : {});
    if (V.busy || d > 13 || ctx.dialogOpen) return; if ((A.hum -= dt) > 0) return; A.hum = 9 + Math.random() * 5;
    if (A.who === "client") { if (S.offer) { ctx.foot.say(p.obj, ASK.hint, 3); p.act("whisper"); } } else if (job() && job().step === "find") { ctx.foot.say(p.obj, C().t.hum, 3.6); p.act("gab"); }
}
// ── 👀 a friend beside her sees whoever she's talking to (one small event when it starts, one when it ends): never an empty spot ──
const SEEN = new Map(), PLACED = () => [...CORNERS, ...ORDER.map(id => CASES[id].t)];
function share(on) { const w = wanted(), i = w ? PLACED().indexOf(w.at) : -1, c = ORDER.indexOf((S.job || S.offer || S.trouble || {}).c); if (on ? i < 0 || c < 0 : false) return; try { if (ctx.mp && ctx.mp.event) ctx.mp.event("vanwith", on ? { k: w.k === "client" ? 0 : 1, c, i } : { x: 1 }); } catch (e) { /* alone */ } }
const unsee = k => { const v = SEEN.get(k); if (v) { if (v.p) { undress(v.p); v.p.obj.removeFromParent(); } SEEN.delete(k); } };
/** From a friend's side: k 0 = the client, 1 = the one who goes · c: whose case · i: where. Numbers only, looked up here. */
export function heard(id, d) { unsee(id); if (!d || d.x || !SWITCH.on || !(ctx.town && ctx.town.active && ctx.town.id === "midwood")) return; const c = CASES[ORDER[d.c | 0]], at = PLACED()[d.i | 0]; if (!c || !at) return; const who = d.k ? c.t : c.a; if (A.p && A.name === who.name && A.at === at) return; const v = { p: null, t: 150 }; SEEN.set(id, v); ensureModels([who.key]).then(() => { if (SEEN.get(id) !== v) return; const p = v.p = spawnPerson(who.key, { colors: who.colors }), q = W(at.x, at.z); if (!d.k) dress(p, ["shades"]); p.obj.position.set(q.x, 0.05, q.z); p.obj.rotation.y = yaw(at.h); ctx.scene.add(p.obj); }).catch(e => oops("seen", e)); }
export const seenTick = dt => { for (const [k, v] of SEEN) { if ((v.t -= dt) <= 0) unsee(k); else if (v.p) v.p.update(dt, {}); } };
on("mp:event", e => { if (e && e.k === "vanwith") heard(String((e.peer && (e.peer.id || e.peer.name)) || "?"), e.d); });
let t = 0;
export function tick(dt) {
    if ((t -= dt) > 0) return; t = 0.3; if (!live()) { if (A.p) drop(); line(""); pin(null); return; } stand(); if (PR.guest) { const w = guestAt(); pin(w, w ? w.at : ""); return line(ctx.state === "interior" ? "" : guestLine(), () => { const q = guestAt(); return q ? W(q.x, q.z) : null; }); }
    const c = C(), j = job(), tr = S.trouble; if (S.offer) pin(corner(), "Somebody with a collar"); else if (!j && tr) pin(corner(), c.a.name); else if (j) pin(j.step === "show" ? corner() : c.t, j.step === "show" ? c.a.name : c.t.name); else pin(null);
    if (A.sc) line(""); else if (!j && tr && !S.offer && !holy()) line(fill(AFTER.line, { a: c.a.name, p: corner().name }), () => (here() && S.trouble ? W(corner().x, corner().z) : null)); else line(!j || holy() || ctx.state === "interior" ? "" : j.step === "find" ? fill(LINE.find, { t: c.t.name, a: c.t.at }) : j.step === "scene" ? fill(LINE.scene, { t: c.t.name }) : fill(LINE.show, { c: c.a.name }), () => { if (!here() || !job()) return null; const q = job().step === "show" ? corner() : c.t; return W(q.x, q.z); });
}

// ── a scene on the pavement: she's held, the lens stands where it's told ──
const from = new THREE.Vector3(), look = new THREE.Vector3();
/** Holds her facing the one she's with while fn() runs. shot(tall) → { side, back, y, ly, fov }: the lens to the side of the two. */
async function scene(fn, o = {}) {
    if (!A.p || V.busy) return false; V.busy = true; const q = A.p.obj.position, F0 = ctx.foot.pos, h = A.p.obj.rotation.y = yaw(A.at.h), nx = Math.sin(h), nz = Math.cos(h), sc = A.sc = { on: true, pose: null, hx: q.x + nx * 1.25, hz: q.z + nz * 1.25, yaw: h + Math.PI, held: false, press: false, k: 0, shot: null, nx, nz, q }; void F0;
    const ok = ctx.foot.script({
        get hand() { return !!sc.end && !!sc.step; }, get finger() { return !!sc.end && !!sc.step; }, handWord: "HOLD",
        update(dt, P, FF) { FF.pos.x += (sc.hx - FF.pos.x) * Math.min(1, dt * 7); FF.pos.z += (sc.hz - FF.pos.z) * Math.min(1, dt * 7); if (FF.vel) FF.vel.set(0, 0, 0); if (FF.lulu) { const L = FF.lulu; L.obj.position.set(FF.pos.x, 0.05, FF.pos.z); L.obj.rotation.y = sc.yaw; L.update(dt, sc.hers || {}); } if (sc.step) sc.step(dt, P); return sc.on; },
        camera(dt) { const tall = ctx.camera.aspect < 1, s = sc.shot ? sc.shot(tall) : tall ? { side: 4.4, mid: 0.62, y: 1.55, ly: 0.95, fov: 57 } : { side: 2.9, mid: 0.75, y: 1.45, ly: 1.25, fov: 44 }, sx = nz * SIDE.s, sz = -nx * SIDE.s, mx = q.x + nx * s.mid, mz = q.z + nz * s.mid; from.set(mx + sx * s.side + nx * (s.fwd || 0), s.y, mz + sz * s.side + nz * (s.fwd || 0)); look.set(mx, s.ly, mz); ctx.cam.cinematic(from, look, dt, 3.2, s.fov); return true; },
        abort() { sc.on = false; sc.cut = true; if (sc.end) sc.end(-1); },      // (cut off while she holds the look: whoever waits for it must hear, or the bar and her "busy" stay for good)
    });
    if (!ok) { V.busy = false; A.sc = null; return false; } SIDE.s = clearSide(q, nx, nz);
    share(true); try { await fn(sc); } catch (e) { oops("scene", e); } finally { sc.on = false; A.sc = null; V.busy = false; share(false); H.prompt(""); if (o.end) o.end(); } return !sc.cut;
}
const SIDE = { s: 1 };
/** The side of the two with nothing in the lens's way. */
function clearSide(q, nx, nz) { const solid = (x, z) => { try { return !!ctx.foot.debug.camSolid(x, z); } catch (e) { return false; } }; for (const s of [1, -1]) { let ok = true; for (let d = 0.8; d < 4.6; d += 0.5) if (solid(q.x + nx * 0.75 + nz * s * d, q.z + nz * 0.75 - nx * s * d)) ok = false; if (ok) return s; } return 1; }
const tell = (d, x, more) => say(d.name, x, face(d, A.p, more)), me = (x, more) => say("Lulu", x, Object.assign({}, ME, { other: A.p }, more));

// ── "psst" ──
async function offer() {
    const o = S.offer, c = C(); if (!o) return; V.busy = true; o.met = 1; saveSoon(); share(true);
    try {
        for (const x of c.a.pitch) if (await tell(c.a, x) < 0) return; const left = [0, 1, 2, 3];
        for (let n = 0; n < 5; n++) {
            const i = await choose(c.a.name, n ? "So?" : "You do that. Don't you.", left.map(k => ASK.opts[k]), face(c.a, A.p)), k = i < 0 ? -1 : left[i]; if (k < 0) return;
            if (k === 0) { left.splice(i, 1); await tell(c.a, c.a.why); continue; } if (k === 1) { left.splice(i, 1); await tell(c.a, fill(ASK.pay, { h: TUNE.half, r: TUNE.rest })); if (!S.n) await me(LULU.couch); continue; }
            if (k === 3) { await me(LULU.no); await tell(c.a, pick(ASK.no)); S.offer = null; S.next = S.played + R.gap(roll()); log("no", { c: o.c }); saveSoon(); return; }
            await tell(c.a, fill(ASK.go[0], { t: c.t.name, a: c.t.at[0].toUpperCase() + c.t.at.slice(1) })); S.job = { c: o.c, corner: o.corner, step: "find", paid: TUNE.half, nerve: 0, fix: {}, tries: 0 }; S.offer = null; coins(TUNE.half); if (A.p) A.p.act("give"); saveSoon(); log("yes", { c: o.c }); emit("vanish:job", { c: o.c }); herSay(pick(LULU.yes), 4); return;
        }
    } finally { V.busy = false; share(false); }
}

// ── 😠 she tries to be frightening ──
let bar = null;
function meter(k, on) { if (!on) { if (bar) bar.remove(); bar = null; return; } if (!bar) { bar = document.createElement("div"); bar.className = "vanish-bar"; bar.innerHTML = `<i></i><b></b><span>😇</span><em>😠</em>`; bar.querySelector("b").style.cssText = `left:${R.SCARY.from / R.SCARY.max * 100}%;width:${(R.SCARY.to - R.SCARY.from) / R.SCARY.max * 100}%`; document.getElementById("hud").appendChild(bar); } bar.querySelector("i").style.width = Math.min(100, k / R.SCARY.max * 100) + "%"; }
/** One try: hold ✋ (or a finger anywhere), let go. → how long she held it */
function hold(sc) {
    return new Promise(res => {
        let k = 0, down = false, armed = false, finger = false, idle = 0; const pd = e => { if (!(e.target.closest && e.target.closest("button, .btn, #stickZone"))) finger = true; }, pu = () => { finger = false; }; for (const [n, f] of [["pointerdown", pd], ["pointerup", pu], ["pointercancel", pu]]) addEventListener(n, f, true);
        const end = v => { sc.step = null; sc.hers = {}; meter(0, false); H.prompt(""); for (const [n, f] of [["pointerdown", pd], ["pointerup", pu], ["pointercancel", pu]]) removeEventListener(n, f, true); res(v); }; sc.end = end;
        sc.step = (dt, P) => {
            if (F.hold != null) { k = F.hold; return end(k); } const h = input.interactHeld || finger; if (!h) armed = true; idle += dt; meter(k, true); H.prompt(down ? SCARE.prompt[1] : `${input.device === "touch" ? "✋" : glyph("interact")} ${SCARE.prompt[0]}`);
            if (armed && h) { if (!down) tone(110, 0.3, "sawtooth", 0.05, 160); down = true; k += dt / R.SCARY.secs; sc.hers = { cheer: true }; if (k > 0.5 && Math.random() < dt * 14) tone(90 + k * 70, 0.05, "square", 0.03); if (k >= R.SCARY.max) return end(k); } else if (down) return end(k); if (P && P.back && !down && idle > 1) return end(-1);
        };
    });
}
async function scare() {
    const j = job(), c = C(); if (!j) return;
    await scene(async sc => {
        for (let n = 0; n < 3; n++) {
            if (sc.cut) return; await me(SCARE.start[Math.min(1, n)], { framed: true }); const k = await hold(sc); if (sc.cut || k < 0) return; const r = R.scary(k); log("scare", { k, r }); if (r === "long") noise(0.2, 0.2, 1800); else if (r === "early") tone(700, 0.12, "sine", 0.1, 900); else tone(70, 0.5, "sawtooth", 0.12, 50); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act(r === "good" ? "point" : r === "long" ? "facepalm" : "shrug");
            await me(SCARE.say[r][n % SCARE.say[r].length], { framed: true }); if (A.p) A.p.act(r === "good" ? "flinch" : "pat"); await tell(c.t, SCARE.back[r][n % SCARE.back[r].length], { framed: true }); j.tries++; if (r === "good") { j.nerve = 1; break; }
        }
        if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("sigh"); await me(SCARE.tell, { framed: true }); if (A.p) A.p.act("hop"); for (const x of c.glad) await tell(c.t, x, { framed: true }); await tell(c.t, c.dream, { framed: true }); if (sc.cut) return;
        await tell(c.t, PLAN.ask, { framed: true }); await me(PLAN.lulu, { framed: true }); await tell(c.t, PLAN.go, { framed: true }); j.step = "scene"; saveSoon(); log("glad", { tries: j.tries, nerve: j.nerve }); emit("vanish:glad", { c: j.c });
    }, { end: () => meter(0, false) });
}

// ── 📷 the picture, held up ──
let print = null;
function hang(sc) {
    const j = job(); if (!j || !j.photo) return; const img = new Image(); img.onload = () => { if (!A.sc || sc !== A.sc) return; const c = document.createElement("canvas"); c.width = 420; c.height = 340; const g = c.getContext("2d"); g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 420, 340); g.drawImage(img, 16, 16, 388, 291); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
        print = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.405), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); const s = SIDE.s, x = sc.q.x + sc.nx * 0.62, z = sc.q.z + sc.nz * 0.62; print.position.set(x + sc.nz * s * 0.34, 1.24, z - sc.nx * s * 0.34); print.lookAt(x + sc.nz * s * 3, 1.34, z - sc.nx * s * 3); print.name = "VanishPhoto"; ctx.scene.add(print); }; img.src = j.photo;
}
const unhang = () => { if (print) { print.removeFromParent(); print.geometry.dispose(); print.material.map.dispose(); print.material.dispose(); print = null; } };
async function show() {
    const j = job(), c = C(); if (!j) return; const nm = { n: c.t.name.split(" ")[0], t: c.t.name };
    await scene(async sc => {
        await tell(c.a, SHOW.wait, { framed: true }); sc.shot = tall => (tall ? { side: 2.1, mid: 0.62, y: 1.4, ly: 1.12, fov: 46 } : { side: 1.75, mid: 0.62, y: 1.4, ly: 1.24, fov: 40 }); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("give"); hang(sc); if (A.p) A.p.act("look"); await tell(c.a, pick(SHOW.look), { framed: true }); if (sc.cut) return;
        sc.shot = null; const g = R.grade(j.q), fl = R.flaw(j.shot); let won = false;
        if (g === "great" || g === "good") { const seen = ["umbrella", "plate", "plant", "window", "chair", "frame"].filter(k => j.shot.good.includes(k)); await tell(c.a, fill(g === "great" && seen.length ? SHOW.sees[seen[j.tries % Math.min(2, seen.length)]] : pick(SHOW.good), nm), { framed: true }); }
        else { await tell(c.a, fl ? SHOW.seen[fl] : SHOW.so, { framed: true }); if (g === "so") { const i = await choose("Lulu", "Say something.", SHOW.argue, Object.assign({}, ME, { framed: true })); if (sc.cut || i < 0) return; if (i < 2) { won = roll() < R.ARGUE; await tell(c.a, won ? SHOW.won[i] : SHOW.lost[0], { framed: true }); } } else await tell(c.a, SHOW.bad, { framed: true }); }
        if (sc.cut) return; const n = R.paid(g, won); if (n) { if (A.p) A.p.act("give"); await tell(c.a, pick(SHOW.pay), { framed: true }); } done(n, g);
    }, { end: unhang });
}
/** It's over: paid, the file goes in the drawer. */
export function done(n, g) {
    const j = job(); if (!j) return; n = split(n); coins(n); if (!S.done.includes(j.c)) S.done.push(j.c); { const fl = R.flaw(j.shot || { good: [1, 2], bad: [] }); if (fl && R.grade(j.q) !== "great" && A.clue) A.clue(AFTER.sloppy[fl], j.c, fl === "him" ? 2 : 1); } S.files.push({ c: j.c, corner: j.corner, place: j.place, q: j.q, day: S.played, paid: j.paid + n }); while (S.files.length > 24) S.files.shift(); S.n++; S.job = null; S.next = S.played + R.gap(roll()); saveSoon(); log("done", { c: j.c, g, n });
    emit("vanish:done", { c: j.c, g, n, client: CASES[j.c].a.name, name: CASES[j.c].t.name, place: j.place }); emit("stat", { id: "vanished", n: 1 }); herSay(pick(LULU.after), 4.5);
}

// ── ✋ ──
function what() {
    if (!here() || !free()) return null; const l = her(), ga = guestAt(); if (ga) return l && Math.hypot(l.x - ga.x, l.z - ga.z) < 3.4 ? { at: ga, label: guestLabel(), act: () => { if (A.enter) A.enter(); } } : null; if (!A.p) return null; if (!l || Math.hypot(l.x - A.at.x, l.z - A.at.z) > 2.9) return null; const j = job(), c = C();
    if (A.who === "client") return S.offer ? { label: ASK.label, act: offer } : !j && S.trouble ? { label: AFTER.label[S.trouble.kind], act: () => A.settle(scene, A) } : { label: SHOW.label, act: show };
    return j.step === "find" ? { label: SCARE.label(c.t.name.toUpperCase()), act: scare } : { label: PLAN.label, act: up };
}
/** Up the stairs; with friends about, the one who goes asks whether she brought somebody for the camera. */
async function up() {
    if (can()) { V.busy = true; let i = 0; try { i = await choose(C().t.name, PAIR.ask, PAIR.opts, face(C().t, A.p)); } finally { V.busy = false; } if (i < 0) return; if (i === 1) { const no = askFriend(); H.toast(no || PAIR.asked, "", { prio: 2 }); return; } } if (A.enter) A.enter();
}
export const spot = { r: 3, first: true, short: "TALK", pos: () => { try { const w = what(), q = w && (w.at || A.at); return q ? W(q.x, q.z) : null; } catch (e) { oops("spot", e); return null; } }, label: () => { const w = what(); return w ? w.label : ""; }, act: () => { const w = what(); if (w) Promise.resolve(w.act()).catch(e => { V.busy = false; oops("act", e); }); return true; } };
/** Somebody writes: they've heard about her. */
export function send(c, k = null) { S.offer = { c, corner: k == null ? S.n % CORNERS.length : k, day: S.played, met: 0 }; saveSoon(); const p = corner().name; text(TEXT.from, TEXT.emoji, TEXT.color, (ctx.late && ctx.late.gone ? "To the man in the raincoat. The lady who did this kind of work is… gone. " : "") + fill(S.n ? TEXT.more[(S.n - 1) % TEXT.more.length] : TEXT.first, { p })); log("offer", { c }); }
on("town:leave", () => { if (A.sc) { A.sc.on = false; A.sc.cut = true; if (A.sc.end) A.sc.end(-1); } drop(); unhang(); for (const k of [...SEEN.keys()]) unsee(k); }); on("title", () => { drop(); unhang(); V.busy = false; line(""); });
export const debug = { SEEN, heard, offer, scare, show, what, drop, scene, print: () => print };
