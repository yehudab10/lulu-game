// features/dmv/office.js — 🪪 INSIDE THE DMV (the interiors engine; built from homes' kit + boxes like City Hall's lobby,
// only when she walks in). Three dollhouse rooms, left → right:
//   the WAITING ROOM  the take-a-number machine, the NOW SERVING screen (it really moves: one number every TUNE.line.tick s,
//                     twice as fast while she sits), two rows of chairs + the regulars who've been here since before the
//                     screen was invented, YOUR WAIT TIME IS: YES
//   the COUNTER       the front door, WINDOW 1 (Mrs. Fruma Glick — she ASKS what you came for: golden rule 13), WINDOW 2
//                     (closed since 2009, a plant grew through the slot), the photo stool + its blue sheet
//   the TEST ROOM     three desks with ancient screens (the written test), the eye chart, the poster
// Her business: get the licence back (the fee → the written test → book the road test), how many points, the points
// class, a new photo. Nothing she owes stands in front of what she came for; "not now" goes back to the menu.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { rooms, signTexture, D } from "../cityhall/rooms.js";
import { TUNE, L } from "./data.js";
import * as LC from "./licence.js";

const { S } = LC;
/** Tests: force.tick (s per number), force.quiz (true = every answer right · false = wrong) */
export const OF = { force: {}, cut: (rt, o) => cutLine(rt, o), klass: (rt, o) => klass(rt, o) };      // (cut / klass: tests reach them directly)
const pad = n => String(n).padStart(3, "0");

export const OFFICE_DEF = defineInterior({
    id: "dmv", name: "the DMV", short: "the DMV", emoji: "🪪",
    title: L.title, tagline: L.tagline,
    model: "homesKit", models: ["npcWoman", "npcMan"], music: "../story-relax.mp3",
    light: "indoor", cam: { dist: 7.4, height: 5.4, lookY: 0.8, clampX: 6.6 }, walkSpeed: 3.6,
    build, tick,
});

function build(rt) {
    const now0 = 30 + Math.floor(Math.random() * 20);
    const V = rt.data.V = { now: now0, mine: 0, t: 0, called: false, screen: null, tex: {}, sitting: false };
    rt.root.visible = false;
    const B = rooms(rt, 3, { floors: ["#B9B4A8", "#C4BFB2", "#B9B4A8"], walls: ["#DCE3E6", "#E4E9EB", "#DCE3E6"], door: 1, doorDx: -1.4 });
    const [WR, CT, TR] = B.cx, bz = -D / 2;
    const blue = "#1E4E8C";

    // ── the waiting room ──
    // the NOW SERVING screen high on the back wall (a canvas we redraw when the number moves)
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    V.screen = { cv, tex, g: cv.getContext("2d") };
    const scr = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.5, 0.75)), rt.own(new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.6 })));
    scr.position.set(WR + 0.4, 2.25, bz + 0.03); rt.add(scr);
    B.box(1.62, 0.86, 0.04, "#263238", WR + 0.4, 2.25, bz + 0.005);
    drawScreen(V);
    // the take-a-number machine (by the doorway into the counter room)
    const mx = WR + 2.55, mz = 1.6;
    B.box(0.08, 1.0, 0.08, "#9E9E9E", mx, 0.5, mz); B.box(0.36, 0.42, 0.28, "#C62828", mx, 1.2, mz); B.box(0.2, 0.05, 0.05, "#FFFFFF", mx, 1.15, mz + 0.15);
    B.col("ticket", mx - 0.25, mx + 0.25, mz - 0.2, mz + 0.2);
    // two rows of chairs facing the screen (homes' kit chairs on a shared rail, in DMV colours: the rail + a bin)
    const chairs = [];
    for (const rz of [-0.6, 0.9]) {
        B.box(3.7, 0.05, 0.08, "#78909C", WR - 0.4, 0.2, rz + 0.12);
        for (let k = 0; k < 4; k++) { const x = WR - 1.75 + k * 0.9; B.put("Chair", x, rz, Math.PI); chairs.push({ x, z: rz }); }
        B.col("row" + rz, WR - 2.25, WR + 1.45, rz - 0.28, rz + 0.3);
    }
    B.box(0.34, 0.5, 0.34, "#546E7A", WR + 1.75, 0.25, 0.9);
    B.sign(["YOUR WAIT TIME IS:", "YES"], WR - 1.7, 1.9, bz + 0.03, 1.2, 0.6, { bg: "#FFFFFF", fg: [blue, "#C62828"], font: 64, border: blue });
    B.put("Plant", WR - 2.7, bz + 0.45, 0, 0.4, 0.4);
    // the regulars: three of four, sat in the chairs (one asleep)
    const regs = L.waiting.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    V.regs = regs;
    const seats = [0, 2, 5];
    regs.forEach((w, i) => {
        const c = chairs[seats[i]];
        try { rt.person("wait" + i, w.key, { x: c.x, z: c.z + 0.05, ry: Math.PI }, { name: w.name, colors: w.colors, pose: { sit: true, sleep: i === 2 }, y: 0.05, faceLulu: false, collide: false }); } catch (e) { /* model */ }
        rt.hot({ id: "wait" + i, x: c.x, z: c.z - 0.75, who: "wait" + i, r: 0.6, label: `💬 ${w.name.replace(/ \(.*/, "")}`,
            action: r => r.say(w.name, w.line, { emoji: "⏳", person: r.byId["wait" + i], color: "#455A64" }) });
    });
    // ✋ a free chair: sit and wait (the line moves twice as fast — scientifically)
    if (ctx.usables && ctx.usables.attach) {
        const c = chairs[6];
        ctx.usables.attach(rt, { id: "chair", kind: "sit", what: "chair", x: c.x, z: c.z - 0.75, r: 0.55, seat: { x: c.x, z: c.z + 0.05, ry: Math.PI }, col: "row0.9" });
    }

    // ── the counter ──
    const cz = -1.55, w1 = CT - 1.2, w2 = CT + 1.3;
    B.box(5.4, 1.05, 0.55, "#78909C", CT, 0.52, cz); B.box(5.44, 0.06, 0.62, "#ECEFF1", CT, 1.07, cz);
    B.col("counter", CT - 3.1, CT + 3.1, cz - 0.3, cz + 0.3);
    for (let k = 0; k < 3; k++) B.box(0.08, 1.6, 0.55, "#455A64", CT - 2.6 + k * 2.55, 1.85, cz);
    for (const x of [w1, w2]) { const gl = B.box(2.3, 1.1, 0.03, "#B3E5FC", x, 1.65, cz + 0.05); gl.material = rt.own(new THREE.MeshStandardMaterial({ color: "#B3E5FC", transparent: true, opacity: 0.32, roughness: 0.1 })); }
    B.sign(["WINDOW 1", "licenses · tests · photos"], w1, 2.45, cz + 0.08, 1.9, 0.4, { bg: blue, fg: ["#FFFFFF", "#FFE082"], font: 64 });
    B.sign(["WINDOW 2"], w2, 2.45, cz + 0.08, 1.9, 0.4, { bg: blue, fg: "#FFFFFF", font: 64 });
    B.sign(["CLOSED"], w2, 1.45, cz + 0.08, 0.9, 0.42, { bg: "#FFF59D", fg: "#C62828", font: 64, border: "#C62828" });
    B.put("Plant", w2 + 0.4, bz + 0.45, 0, 0.4, 0.4);
    B.box(0.12, 0.6, 0.12, "#558B2F", w2, 1.25, cz + 0.12);          // (the plant that grew through window 2's slot)
    try { rt.person("clerk", "npcWoman", { x: w1, z: bz + 0.55, ry: 0 }, { name: L.clerk.name, colors: { Top: "#5C6BC0", Bottom: "#37474F", Hair: "#BDBDBD" }, pose: {}, faceLulu: false, collide: false }); } catch (e) { /* model */ }
    // the photo spot: a stool, a blue sheet on the wall, the camera on a tripod
    const px = CT + 2.4, pz = 1.4;
    B.box(1.3, 1.9, 0.03, "#5C8DC9", px + 0.15, 1.4, D / 2 - 0.25);
    B.box(0.36, 0.05, 0.36, "#424242", px, 0.62, pz + 0.6); B.box(0.06, 0.6, 0.06, "#757575", px, 0.3, pz + 0.6);
    B.box(0.05, 1.3, 0.05, "#212121", px, 0.65, pz - 0.7); B.box(0.3, 0.2, 0.22, "#212121", px, 1.35, pz - 0.7);
    B.col("photo", px - 0.12, px + 0.12, pz - 0.8, pz - 0.6);          // (thin: it stands before the only way to the desks and the eye chart)

    // ── the test room ──
    for (let k = 0; k < 3; k++) {
        const x = TR - 1.8 + k * 1.8;
        B.box(1.2, 0.06, 0.6, "#A1887F", x, 0.75, -1.0); B.box(0.06, 0.75, 0.55, "#6D4C41", x - 0.55, 0.37, -1.0); B.box(0.06, 0.75, 0.55, "#6D4C41", x + 0.55, 0.37, -1.0);
        B.box(0.5, 0.38, 0.32, "#CFD8DC", x, 0.98, -1.12); B.box(0.42, 0.28, 0.02, k === 1 ? "#2E7D32" : "#263238", x, 1.0, -0.95);
        B.box(0.42, 0.05, 0.42, "#455A64", x, 0.48, -0.35); B.box(0.07, 0.46, 0.07, "#90A4AE", x, 0.23, -0.35); B.box(0.36, 0.03, 0.36, "#90A4AE", x, 0.015, -0.35);      // (the stool on its foot)
        B.col("desk" + k, x - 0.62, x + 0.62, -1.32, -0.68);
    }
    B.sign(["E", "F  P", "T  O  Z", "L P E D", "IF YOU CAN READ THIS", "YOU ARE STILL IN LINE"], TR + 2.2, 1.6, bz + 0.03, 0.75, 1.15,
        { bg: "#FFFFFF", fg: "#111111", font: 90, sizes: [1, 0.8, 0.6, 0.5, 0.18, 0.18] });
    B.sign(["DON'T DRINK AND DRIVE", "LET THE CAR DO IT"], TR - 0.9, 1.75, bz + 0.03, 1.4, 0.8, { bg: "#FFF8E1", fg: ["#C62828", blue], font: 60, border: "#FFB300" });

    // ── hotspots ──
    rt.hot({ id: "ticket", x: mx, z: mz + 0.6, r: 0.9, label: L.machine, action: takeNumber });
    rt.hot({ id: "screen", x: WR + 0.4, z: -1.4, r: 0.8, label: L.board, action: r => r.say("Lulu", L.boardSay(V.now, V.mine), { emoji: "🖥️" }) });
    rt.hot({ id: "win1", x: w1, z: cz + 0.95, r: 0.95, who: "clerk", label: () => `🪪 Go to window 1${V.called ? ": your number!" : ""}`, action: windowOne });
    rt.hot({ id: "win2", x: w2, z: cz + 0.95, r: 0.8, label: L.window2, action: r => r.say("Window 2", pick(L.window2Say), { emoji: "🚪", color: "#795548" }) });
    rt.hot({ id: "desks", x: TR, z: 0.1, r: 1.1, label: () => (S.susp && S.susp.paid && !S.susp.quiz ? L.opt.quiz : L.desk), action: r => (S.susp && S.susp.paid && !S.susp.quiz ? rests(r) || quiz(r) : r.say("Lulu", L.deskSay, { emoji: "📝" })) });
    rt.hot({ id: "eye", x: TR + 2.2, z: bz + 1.0, r: 0.7, label: L.eye, action: r => r.say("Lulu", pick(L.eyeSay), { emoji: "👁️" }) });
    rt.hot({ id: "poster", x: TR - 0.9, z: bz + 1.0, r: 0.7, label: L.poster, action: r => r.say("Lulu", pick(L.posterSay), { emoji: "🖼️" }) });

    B.bake();
    rt.lulu.obj.position.set(B.doorX, 0, D / 2 - 0.9);
    rt.lulu.obj.rotation.y = Math.PI;
    rt.wait(0.9).then(() => { if (!rt.disposed && rt.byId.clerk) rt.bubble("Take a number!", rt.byId.clerk.p.obj, 2.6); });
}

function drawScreen(V) {
    const { g, cv, tex } = V.screen;
    g.fillStyle = "#101418"; g.fillRect(0, 0, cv.width, cv.height);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#FF8A65"; g.font = "700 26px Fredoka, Arial, sans-serif"; g.fillText("NOW SERVING", 128, 30);
    g.fillStyle = V.called ? "#FFEB3B" : "#FF5252"; g.font = "700 64px Fredoka, Arial, sans-serif"; g.fillText(`A-${pad(V.now)}`, 128, 84);
    tex.needsUpdate = true;
}

async function takeNumber(rt) {
    const V = rt.data.V;
    if (V.mine && V.mine >= V.now) return rt.say("Lulu", L.ticketHave(V.mine), { emoji: "🎫" });
    const [a, b] = TUNE.line.ahead;
    V.mine = V.now + a + Math.floor(Math.random() * (b - a + 1));
    V.called = false;
    S.num = (S.num || 0) + 1; saveSoon();
    tone(880, 0.06, "square", 0.08, 660);
    LC.note("number", { mine: V.mine, now: V.now });
    await rt.say("🎫 Take-a-number", L.ticket(V.mine, V.now), { emoji: "🎫", color: "#C62828" });
}

function tick(rt, dt) {
    const V = rt.data.V;
    if (!V || !V.screen) return;
    const sit = !!rt.data.sitting;          // (✋ a chair — features/usables keeps rt.data.sitting)
    const step = OF.force.tick != null ? OF.force.tick : sit ? TUNE.line.sitTick : TUNE.line.tick;
    if (V.mine && !V.called && (V.t += dt) >= step) {
        V.t = 0;
        V.now += 1;
        if (V.now >= V.mine) {
            V.now = V.mine; V.called = true;
            tone(1046, 0.12, "triangle", 0.12, 1318);
            if (rt.byId.clerk) rt.bubble(L.called(V.mine), rt.byId.clerk.p.obj, 3.0);
            rt.wait(0.8).then(() => { if (!rt.disposed) rt.bubble(L.calledMe, rt.lulu.obj, 2.2); });
            LC.note("called", { n: V.mine });
        }
        drawScreen(V);
    }
}

// ── window 1: she says what she came for ──
function offers(rt) {
    const s = S.susp, out = [];
    if (s && !s.paid) out.push({ label: L.opt.back, fn: payFee });
    if (s && s.paid && !s.quiz) out.push({ label: L.opt.quiz, fn: quiz });
    if (s && s.quiz) out.push({ label: L.opt.road, fn: bookRoad });
    out.push({ label: L.opt.points, fn: pointsTalk });
    if (LC.points() > 0) out.push({ label: L.opt.klass, fn: klass });
    out.push({ label: L.opt.photo, fn: photo });
    return out;
}
/** 🕯️ Shabbos + Yom Tov: nothing starts here and nothing is paid (whatever she began waits for her). true = said so. */
function rests(rt) {
    const day = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null;
    if (!day || !(day.shabbos || day.yomtov)) return false;
    rt.say("A sign", L.rests.replace("{day}", day.shabbos ? "Shabbos" : "Yom Tov"), { emoji: "🕯️", color: "#795548" }); return true;
}
async function windowOne(rt) {
    if (rests(rt)) return;
    const V = rt.data.V, who = rt.byId.clerk, o = { emoji: L.clerk.emoji, person: who, color: L.clerk.color };
    // (no number called yet: she says so in one plain line — and ci/freedom (golden rule 14): she may try to CUT the line)
    if (!V.called) {
        const k = await rt.choose(L.clerk.name, V.mine ? L.notYet(V.mine, V.now) : L.noNumber, [L.cut.wait, L.cut.try], o);
        if (rt.disposed || k !== 1) return;
        if (!(await cutLine(rt, o))) return;
    }
    for (let round = 0; round < 6; round++) {
        const list = offers(rt);
        const i = await rt.choose(L.clerk.name, round ? L.clerkAgain : L.clerkAsk, list.map(x => x.label).concat([round ? L.opt.bye : L.opt.chat]), o);
        if (rt.disposed) return;
        if (!(i >= 0 && i < list.length)) { if (!round) await rt.say(L.clerk.name, pick(L.clerkChat), o); break; }
        try { await list[i].fn(rt, o); } catch (e) { console.error("[dmv] window", e); }
        if (rt.disposed) return;
    }
    // (served: the next one in the line gets the window — take a new number for more)
    V.called = false; V.mine = 0; drawScreen(V);
}
/** ci/freedom: she cuts to the window. The regulars shout either way (a mark: wild); Mrs. Glick decides — the same answer for
 *  the same number (a hash, no re-rolling): "ONE question. ONE." (served now) or "Back of the line." (a later number). → served? */
async function cutLine(rt, o) {
    const V = rt.data.V;
    const reg = rt.byId.wait0 || rt.byId.wait1;
    if (reg) { rt.bubble(pick(L.cut.shout), reg.p.obj, 2.6, { own: true }); if (reg.p.act) reg.p.act("point"); }
    try { if (ctx.react && ctx.react.did) ctx.react.did("cutline", { wild: 1 }, [], "street"); } catch (e) { /* no react */ }
    LC.stat("cuts");
    await rt.wait(0.9);
    if (rt.disposed) return false;
    const key = (V.mine || V.now) + ":" + (V.cuts = (V.cuts | 0) + 1);
    const yes = OF.force.cut != null ? !!OF.force.cut : (((key.length * 7919 + (V.mine | 0) * 31 + (V.cuts | 0) * 17) % 100) / 100) < TUNE.cutOk + (ctx.bigshot && ctx.bigshot.parts ? ctx.bigshot.parts(rt) : 0);      // (🕴️ a man in a black suit beside her)
    LC.note("cut", { ok: yes });
    if (yes) { await rt.say(L.clerk.name, pick(L.cut.ok), o); V.called = true; V.mine = V.now; drawScreen(V); return true; }
    V.mine = Math.max(V.mine | 0, V.now) + TUNE.cutBack; V.called = false; drawScreen(V);
    await rt.say(L.clerk.name, L.cut.no(V.mine), o);
    return false;
}
async function payFee(rt, o) {
    const s = S.susp; if (!s) return rt.say(L.clerk.name, L.notSuspended, o);
    const fee = TUNE.fee, have = Math.max(0, Math.floor(wallet.coins));
    const short = have < fee;
    const i = await rt.choose(L.clerk.name, short ? L.feeShort(fee, have) : L.feeAsk(fee), [L.feeYes, L.feeNo], o);
    if (rt.disposed || i !== 0) return;
    const n = Math.min(fee, have);
    if (n > 0 && !rt.pay(n)) return;
    s.paid = true; saveSoon(); LC.stat("fees"); LC.note("paid", { n });
    emit("dmv:fee", { n });
    await rt.say(L.clerk.name, L.feePaid, o);
}
async function quiz(rt, o = { emoji: L.clerk.emoji, person: rt.byId.clerk, color: L.clerk.color }) {
    const s = S.susp;
    if (!s) return rt.say(L.clerk.name, L.notSuspended, o);
    if (!s.paid) return rt.say(L.clerk.name, L.quizFirst, o);
    await rt.say(L.clerk.name, L.quizIntro, o);
    const qs = L.quiz.slice().sort(() => Math.random() - 0.5).slice(0, TUNE.quiz.ask);
    let right = 0;
    for (const q of qs) {
        const i = await rt.choose("📝 The written test", q.q, q.a, { emoji: "📝", color: "#455A64" });
        if (rt.disposed) return;
        const ok = OF.force.quiz != null ? !!OF.force.quiz : i === q.ok;
        if (ok) right++;
        tone(ok ? 784 : 220, 0.09, ok ? "triangle" : "sawtooth", 0.08, ok ? 988 : 180);
    }
    LC.note("quiz", { right });
    if (right >= TUNE.quiz.pass) { s.quiz = true; saveSoon(); LC.stat("quizPassed"); await rt.say(L.clerk.name, L.quizPass, o); return bookRoad(rt, o, true); }
    LC.stat("quizFailed");
    await rt.say(L.clerk.name, L.quizFail, o);
}
async function bookRoad(rt, o, quiet = false) {
    const s = S.susp;
    if (!s) return rt.say(L.clerk.name, L.notSuspended, o);
    if (!s.quiz) return rt.say(L.clerk.name, L.roadFirst, o);
    if (LC.testBooked() && !quiet) return rt.say(L.clerk.name, L.roadAlready, o);
    s.road = LC.today() + TUNE.roadDays - 1; saveSoon();
    LC.note("booked", {}); LC.stat("roadBooked");
    if (!quiet) await rt.say(L.clerk.name, L.roadBooked, o);
}
async function pointsTalk(rt, o) { await rt.say(L.clerk.name, L.points(LC.points(), LC.nextFade()), o); }
async function klass(rt, o) {
    if (LC.points() <= 0) return rt.say(L.clerk.name, L.klassNone, o);
    const d = LC.classIn();
    if (d > 0) return certificate(rt, o, d);
    for (const [who, line] of L.klass) { await rt.say(who, line, { emoji: who === "Lulu" ? "🎀" : "🎬", color: "#37474F" }); if (rt.disposed) return; }
    const n = LC.takeClass();
    await rt.say(L.clerk.name, L.klassDone(n), o);
}
/** ci/freedom (golden rule 14): "come back in N days" is Mrs. Glick's line — and Mendy in the waiting row has a laminated way
 *  round it (a price; a hearing may spot it: index.js › the court hook). The first option waits (nothing spent). */
async function certificate(rt, o, d) {
    const C = L.cert, holy = (() => { const x = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(x && (x.shabbos || x.yomtov)); })();
    if (holy) return rt.say(L.clerk.name, L.klassSoon(d), o);
    const k = await rt.choose(L.clerk.name, L.klassSoon(d), [C.ok, C.buy(TUNE.cert.fee)], o);
    if (rt.disposed || k !== 1) return;
    const man = rt.byId.wait0 || rt.byId.wait1, mo = { emoji: C.manEmoji, color: "#5D4037", person: man };
    if (!(wallet.coins >= TUNE.cert.fee) || !rt.pay(TUNE.cert.fee)) return rt.say(C.man, C.broke, mo);
    const n = LC.forge();                              // (paid = done, before he talks: leaving mid-whisper must not eat her coins)
    await rt.say(C.man, C.sell, mo);
    if (rt.disposed) return;
    try { if (ctx.react && ctx.react.did) ctx.react.did("dmvCert", { crooked: 1 }, [], ""); } catch (e) { /* no react */ }
    await rt.say(L.clerk.name, n ? C.done(n) : C.none, o);
}
async function photo(rt, o) {
    if (LC.photoToday()) return rt.say(L.clerk.name, L.photoSoon, o);
    await rt.say(L.clerk.name, L.photoAsk, o);
    if (rt.disposed) return;
    const k = LC.takePhoto();
    tone(1200, 0.05, "square", 0.1, 400);
    const flash = document.getElementById("camFlash");
    if (flash) { flash.style.transition = "none"; flash.style.opacity = "0.45"; void flash.offsetWidth; flash.style.transition = ""; flash.style.opacity = "0"; }
    await rt.say(L.clerk.name, L.photoDone[k], o);
}
