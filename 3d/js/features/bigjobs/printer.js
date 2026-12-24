// features/bigjobs/printer.js — 🖨️ DRUK & SONS: a cellar on Broadway with a press from 1911 in it. The chapters go down on the long table in the order she says
// (what follows what is in the sentences), a missing one stays blank or she writes it herself, and then ten pulls on the lever, in rhythm.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { shell, sign } from "../wallst/kit.js";
import { wear } from "../broadway/onstage.js";
import { Bag, words } from "../works/parts.js";
import { PRINT as D, BOOKS } from "./data.js";
import { S, saveSoon, askOf, finish, pick, F, roll, text, note as log, oops } from "./state.js";
import { RT, Beat, ringOf, stub, Lens, up as tall } from "./room.js";
import * as R from "./rules.js";

stub(models, "bj_printer", [0, -4.3, 0], [0, -3.4, 0]);
const job = () => (S.job && S.job.id === "pages" ? S.job : null), TB = { x: -0.2, z: 1.0 }, PR = { x: 2.9, z: 1.7 };
export const PX = { rt: null, auto: null, force: {} };
const own = (rt, o) => { o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); return o; };
const slot = i => [TB.x + 0.66 - (i % 3) * 0.62, 0.86, TB.z + 0.42 - Math.floor(i / 3) * 0.42];        // (three rows of three, read the way the lens sees them)

function build(rt) {
    const j = job(), W = 9, DP = 9, K = shell(rt, { W, D: DP, H: 3.1, floor: ["#8D7B6A", "#7B6A5A"], wall: "#A8896B", side: "#9C7E62", front: "#6E5844", frontGlass: false, strips: false, tone: "#4E3727", shine: false }), b = new Bag(); K.bake(); RT.rt = PX.rt = rt;
    // the table, two tall cases of type, paper to the ceiling, a line of sheets drying, one bulb
    b.box(3.9, 0.09, 1.35, "#7A5234", TB.x, 0.8, TB.z); for (const x of [-1.8, 1.8]) for (const z of [-0.55, 0.55]) b.box(0.12, 0.78, 0.12, "#5B3B25", TB.x + x, 0.39, TB.z + z); b.box(3.6, 0.05, 0.9, "#5B3B25", TB.x, 0.22, TB.z); for (let i = 0; i < 6; i++) b.box(0.42, 0.12 + (i % 3) * 0.07, 0.34, ["#F6EFDF", "#E9DFC8", "#FFFDF5"][i % 3], TB.x - 1.5 + i * 0.6, 0.32, TB.z, { ry: i });
    for (const x of [-3.55, -2.5]) { b.box(0.92, 2.1, 0.5, "#5D4037", x, 1.05, 4.05); for (let r = 0; r < 9; r++) { b.box(0.82, 0.16, 0.03, "#7B563F", x, 0.22 + r * 0.22, 3.79); b.cyl(0.02, 0.02, 0.05, "#D4A92A", x, 0.22 + r * 0.22, 3.76, { rx: Math.PI / 2 }); } } for (let i = 0; i < 9; i++) b.box(0.62, 0.26, 0.5, i % 2 ? "#E9DFC8" : "#D9C9A6", -4.0 + (i / 3 | 0) * 0.05, 0.14 + (i % 3) * 0.28, 1.9 - (i / 3 | 0) * 0.7, { ry: i * 0.05 });
    b.beam([-3.9, 2.55, 2.9], [1.6, 2.55, 2.9], 0.02, "#CFD8DC"); for (let i = 0; i < 9; i++) { b.box(0.36, 0.5, 0.012, "#FFFDF5", -3.6 + i * 0.6, 2.28, 2.9, { rz: Math.sin(i * 3) * 0.06 }); for (let k = 0; k < 4; k++) b.box(0.26, 0.012, 0.014, "#546E7A", -3.6 + i * 0.6, 2.42 - k * 0.09, 2.892); }
    // the press: a frame, a drum, a flywheel, a brass plate with her name
    const p = b, X = PR.x, Zp = PR.z; p.box(1.7, 0.3, 1.3, "#263238", X, 0.15, Zp); for (const s of [-1, 1]) { p.box(0.16, 1.9, 0.9, "#37474F", X + s * 0.72, 1.1, Zp); p.box(0.2, 0.08, 1.0, "#D4A92A", X + s * 0.72, 1.7, Zp, { m: "shiny" }); } p.box(1.5, 0.22, 1.0, "#455A64", X, 2.05, Zp); p.cyl(0.09, 0.09, 0.36, "#B0BEC5", X, 2.3, Zp, { m: "shiny" }); p.box(1.2, 0.08, 1.5, "#546E7A", X, 0.85, Zp - 0.15); p.box(0.62, 0.02, 0.8, "#FFFDF5", X, 0.9, Zp - 0.35); p.box(0.5, 0.16, 0.02, "#D4A92A", X, 2.06, Zp - 0.52, { m: "shiny" });
    b.cyl(0.015, 0.015, 0.9, "#37474F", TB.x, 2.65, TB.z); b.cone(0.3, 0.2, "#2E7D32", TB.x, 2.18, TB.z); b.ball(0.08, "#FFF3C4", TB.x, 2.08, TB.z, { m: "glow" }); b.cyl(0.3, 0.26, 0.7, "#6D4C41", 1.35, 0.35, 3.7); for (let i = 0; i < 6; i++) b.cyl(0.05, 0.05, 1.0, "#E9DFC8", 1.35 + Math.cos(i) * 0.12, 0.85, 3.7 + Math.sin(i) * 0.12, { rz: Math.cos(i) * 0.2, rx: Math.sin(i) * 0.2 });
    const o = own(rt, b.build("DrukShop", { shadow: true })); rt.add(o); const pl = new Bag(); pl.box(1.24, 0.14, 1.0, "#90A4AE", 0, 0, 0, { m: "shiny" }); const plate = own(rt, pl.build("Platen", { shadow: true })); plate.position.set(PR.x, 1.75, PR.z - 0.1); rt.add(plate); const fl = new Bag(); fl.torus(0.62, 0.07, "#B71C1C", 0, 0, 0, {}, Math.PI * 2, 26); for (let i = 0; i < 3; i++) fl.box(1.2, 0.06, 0.05, "#B71C1C", 0, 0, 0, { rz: i * Math.PI / 3 }); const wheel = own(rt, fl.build("Flywheel", { shadow: true })); wheel.position.set(PR.x - 0.95, 1.15, PR.z); wheel.rotation.y = Math.PI / 2; rt.add(wheel);
    sign(rt, 1.9, 0.62, -1.0, 2.55, 4.42, Math.PI, (g, w, h) => { g.fillStyle = "#2B1D14"; g.fillRect(0, 0, w, h); words(g, "DRUK & SONS", w / 2, h * 0.4, h * 0.42, "#FFE0A3", w - 30); words(g, "WE PRINT WHAT WE SEE", w / 2, h * 0.78, h * 0.2, "#D7B98A", w - 40); }, false, 512); K.col("table", TB.x - 2, TB.x + 2, TB.z - 0.7, TB.z + 0.7); K.col("press", PR.x - 1.05, PR.x + 0.95, PR.z - 0.95, PR.z + 0.8); K.col("cases", -4.2, -1.9, 3.7, 4.6);
    rt.pointLight("main", "#FFDFA8", 22, 12, 1.35).position.set(TB.x, 2.3, TB.z - 0.5); rt.pointLight("press", "#FFE7C2", 12, 8, 1.4, true).position.set(PR.x - 0.6, 2.7, PR.z - 1.4); rt.pointLight("door", "#BFD8FF", 7, 7, 1.4, true).position.set(0, 2.5, -3.6);
    const d = D.druk, z = rt.person("druk", "npcMan", { x: TB.x + 0.7, z: TB.z + 1.25, ry: Math.PI }, { name: d.name, colors: d.colors }); try { rt.own({ dispose: wear(z.p, d.wear) }); } catch (e) { /* plain */ } const w = askOf("pages", j ? j.ed : 0), f = rt.person("feivel", w.key, { x: -2.9, z: -0.4, ry: 1.2 }, { name: w.name, colors: w.colors }); f.who = w; try { rt.own({ dispose: wear(f.p, w.wear) }); } catch (e) { /* plain */ }
    const B = rt.data.pr = { plate, wheel, down: 0, spin: 0, piles: [], lens: new Lens(rt), ring: ringOf(rt, 0.8), busy: false, out: [] }; B.ring.g.visible = false; rt.add(B.ring.g); rt.hot({ id: "druk", x: TB.x, z: TB.z - 1.05, r: 1.5, who: "druk", label: () => (job() ? "Put the book on the table" : "Look at the press"), enabled: () => !B.busy, action: r => (job() ? work(r, B) : r.say(d.name, pick(D.wrong), { emoji: d.emoji, person: z })) });
    if (j && !j.greet) rt.timers.push({ once: true, t: F.fast ? 0.05 : 0.8, gate: false, fn: () => { if (!rt.disposed && !B.busy) work(rt, B).catch(e => { oops("printer", e); }); } });
}
function pile(rt, B, k, i) { const b = new Bag(); for (let n = 0; n < 4; n++) b.box(0.46, 0.035, 0.42, n % 2 ? "#FFFDF5" : "#EFE6D2", Math.sin(n * 2 + k) * 0.02, n * 0.036, 0, { ry: Math.sin(n * 4 + k) * 0.08 }); b.box(0.12, 0.012, 0.12, "#E53935", 0.12, 0.128, 0.1); const o = own(rt, b.build("Pile", { shadow: true })), s = slot(i); o.position.set(s[0], s[1] + 0.5, s[2]); o.userData.to = s[1]; rt.add(o); B.piles.push(o); noise(0.1, 0.05, 1800); tone(300 + i * 25, 0.08, "triangle", 0.06); }
function tick(rt, dt) {
    const B = rt.data.pr; if (!B) return; for (const o of B.piles) o.position.y += (o.userData.to - o.position.y) * Math.min(1, dt * 11); B.down = Math.max(0, B.down - dt * 2.6); B.plate.position.y = 1.75 - 0.78 * Math.sin(Math.min(1, B.down) * Math.PI); B.spin = Math.max(0.0, B.spin - dt * 0.7); B.wheel.rotation.x += dt * B.spin * 7; for (const o of B.out) { o.v += 3 * dt; o.m.position.y = Math.max(0.9 + o.i * 0.012, o.m.position.y - o.v * dt); }
    if (B.lensOn) frame(B);
}
function frame(B) { const T = tall(); if (B.lensOn === "press") B.lens.set(T ? [PR.x - 3.6, 2.05, PR.z - 3.4] : [PR.x - 2.9, 1.95, PR.z - 2.7], [PR.x + (T ? 0.3 : -0.2), T ? 0.95 : 1.2, PR.z - (T ? 0.55 : 0.3)], T ? 56 : 44); else if (B.lensOn === "end") B.lens.set(T ? [0.1, 1.75, -4.1] : [0.1, 1.6, -3.7], [0.05, T ? 0.75 : 0.95, -0.2], T ? 50 : 40); else B.lens.set(T ? [TB.x + 0.05, 3.0, TB.z - 3.5] : [TB.x + 0.05, 2.5, TB.z - 2.4], [TB.x + 0.05, T ? 0.45 : 0.78, TB.z + (T ? -0.2 : 0)], T ? 56 : 50); }

const O = (rt, id) => { const q = rt.byId[id]; return id === "druk" ? { emoji: D.druk.emoji, color: D.druk.color, person: q } : { emoji: q.who.emoji, color: q.who.color, person: q }; };
async function work(rt, B) {
    const j = job(); if (!j || B.busy) return; B.busy = true; rt.busy = true; const dk = O(rt, "druk"), L = rt.lulu.obj;
    try {
        if (!j.greet) { j.greet = 1; await rt.say(D.druk.name, D.hi, dk); if (rt.disposed) return; } L.position.set(TB.x - 1.75, 0, TB.z - 0.95); L.rotation.y = 0.9; B.lens.hold(); B.lensOn = "table";
        const book = BOOKS[(j.ed | 0) % BOOKS.length], have = j.have.slice().sort((a, b) => a - b); let right = 0, asked = 0; pile(rt, B, have[0], 0);
        for (let i = 1; i < have.length; i++) {
            const k = have[i], prev = have[i - 1]; if (k !== prev + 1) { await rt.say(D.druk.name, D.gap(prev + 1), dk); if (rt.disposed) return; }
            const rest = have.slice(i + 1).concat(have.slice(0, i - 1)), wrongs = []; while (wrongs.length < 2 && rest.length) wrongs.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]); const list = [k, ...wrongs].sort(() => Math.random() - 0.5); asked++;
            let c = PX.auto != null ? (Math.random() < PX.auto ? list.indexOf(k) : (list.indexOf(k) + 1) % list.length) : await rt.choose(D.druk.name, D.ask(prev, book[prev - 1][1]), list.map(x => book[x - 1][0]), dk); if (rt.disposed) return; const ok = list[Math.max(0, c)] === k; if (ok) right++; pile(rt, B, k, i); rt.byId.druk.p.act(ok ? "nod" : "shrug"); rt.bubble(pick(ok ? D.right : D.wrong), rt.byId.druk.p.obj, 1.9, { hold: true }); if (!ok) tone(180, 0.15, "sawtooth", 0.04, 130); await rt.wait(F.fast ? 0.02 : 0.35);
        }
        j.order = asked ? right / asked : 1; saveSoon(); log("order", { right, asked });
        // somebody has to write what's missing
        const miss = []; for (let k = 1; k <= 9; k++) if (!have.includes(k)) miss.push(k);
        if (miss.length && !j.asked) { j.asked = 1; const i = PX.force.miss != null ? PX.force.miss : await rt.choose(D.druk.name, D.miss.ask(miss[0]), D.miss.opts, dk); if (rt.disposed) return; if (i === 1) { for (let q = 0; q < 3; q++) { if (PX.force.miss == null) await rt.choose(`Chapter ${miss[0]}`, D.miss.q[q], D.miss.a[q], { emoji: "✏️", noPerson: true }); if (rt.disposed) return; noise(0.3, 0.03, 3000); } j.wrote = miss[0]; j.u = roll(); saveSoon(); pile(rt, B, miss[0], 8); await rt.say(D.druk.name, D.miss.done, dk); } else await rt.say(D.druk.name, D.miss.blank, dk); if (rt.disposed) return; }
        await press(rt, B, j); if (rt.disposed) return; await over(rt, B, j);
    } finally { B.busy = false; if (!rt.disposed) { rt.busy = false; if (B.lensOn) { B.lensOn = ""; B.lens.free(); } } }
}
/** Ten pulls. */
async function press(rt, B, j) {
    const dk = O(rt, "druk"), P = D.press; await rt.say(D.druk.name, P.ask, dk); if (rt.disposed) return; B.lensOn = "press"; const L = rt.lulu.obj; L.position.set(PR.x + 0.25, 0, PR.z - 1.5); L.rotation.y = -0.1; const z = rt.byId.druk; z.p.obj.position.set(PR.x - 2.7, 0, PR.z + 0.2); z.home.x = PR.x - 2.7; z.home.z = PR.z + 0.2; const b = new Beat({ period: 1.25, win: 0.2, perfect: 0.09 }); let n = 0, ok = 0, over_ = 0; if (ctx.G) ctx.G.hint = P.hint; rt.luluPose = { stop: true };
    await rt.runMode({ tap: true, prompt: () => (over_ ? "" : "Pull!"), update(r, dt, I) {
        if (over_) return (over_ += dt) > 0.9; if (b.an !== b.n) { b.an = b.n; b.ax = PX.auto != null ? (Math.random() - 0.5) * 2 * (1 - PX.auto) * 0.5 : 0; b.period = Math.max(0.86, 1.25 - n * 0.035); } const e = b.tick(dt, PX.auto != null ? !b.done && b.t - b.period >= b.ax - 0.02 : !!(I.interact || I.confirm)); B.ring.g.position.set(PR.x - 0.05, 1.3, PR.z - 1.0); B.ring.g.lookAt(rt.set.camera.position); B.ring.set(b.k, dt, true); const q = Math.floor(b.k * 3); if (q !== b.q) { b.q = q; if (q > 0 && q < 3) tone(700, 0.03, "sine", 0.04); }
        if (e === "perfect" || e === "good" || e === "off") { n++; const g = e !== "off"; B.ring.hit(g); B.down = 1; if (g) { ok++; B.spin = 1.4; tone(80, 0.2, "sine", 0.3, 50); noise(0.16, 0.09, 900); rt.lulu.act("reach", 0.5); sheet(rt, B); } else { B.lens.shake = 1; tone(130, 0.35, "sawtooth", 0.07, 60); noise(0.4, 0.08, 1400); rt.burst(new THREE.Vector3(PR.x, 1.4, PR.z - 0.4), ["#212121", "#37474F", "#FFFDF5"], 16, 2.6, 0.06); } if (n % 3 === 1 || !g) rt.bubble(pick(g ? P.good : P.off), rt.byId.druk.p.obj, 1.5, { hold: true }); if (n >= P.n) { over_ = 0.001; B.ring.set(0, 0, false); } }
        return false;
    } }); if (ctx.G && ctx.G.hint === P.hint) ctx.G.hint = ""; rt.luluPose = null; B.ring.set(0, 0, false); j.press = ok / P.n; saveSoon(); log("press", { ok });
}
function sheet(rt, B) { const m = new THREE.Mesh(B.sg || (B.sg = rt.own(new THREE.BoxGeometry(0.6, 0.01, 0.78))), B.sm || (B.sm = rt.own(new THREE.MeshStandardMaterial({ color: "#FFFDF5", roughness: 0.9 })))); m.position.set(PR.x, 1.1, PR.z - 0.35); m.rotation.y = (Math.random() - 0.5) * 0.12; rt.add(m); B.out.push({ m, v: 0, i: B.out.length }); }
async function over(rt, B, j) {
    B.lensOn = "end"; const f = rt.byId.feivel, w = f.who, o = O(rt, "feivel"); f.p.obj.position.set(0.72, 0, -0.35); f.home.x = 0.72; f.home.z = -0.35; f.faceLulu = false; const L = rt.lulu.obj; L.position.set(-0.6, 0, -0.35); L.rotation.y = 2.2; f.p.obj.rotation.y = -2.4; const bk = new Bag(); bk.box(0.3, 0.1, 0.4, "#6A1B1A", 0, 0, 0); bk.box(0.27, 0.08, 0.41, "#FFFDF5", 0.025, 0, 0); bk.box(0.18, 0.105, 0.05, "#D4A92A", 0, 0, 0.05, { m: "shiny" }); const book = own(rt, bk.build("TheBook", { shadow: true })); try { rt.hold(f.p, book, { y: -0.5, z: 0.12 }); } catch (e) { /* */ } f.p.act("show");
    await rt.say(w.name, D.feivel.all, o); if (rt.disposed) return; if (j.fish) { await rt.say(w.name, D.feivel.fish, o); if (rt.disposed) return; }
    const hers = j.wrote && j.u < R.CROOKED.pages.p, q = R.pagesQ({ caught: j.have.length / 9, order: j.order, press: j.press, wrote: j.wrote ? (hers ? 0.08 : -0.02) : 0 }), g = R.gradeOf(q), L2 = j.wrote ? (hers ? D.wrote.good : D.wrote.bad) : D.later[g]; await rt.say(w.name, D.end[g], o); if (rt.disposed) return; f.p.act("give"); rt.burst(new THREE.Vector3(0.4, 1.7, -0.5));
    const k = j.wrote; finish(q, { tale: { wrote: k || 0, hers: hers ? 1 : 0, title: w.A.title } }); S.wait.push({ at: S.played + 1, from: L2[0], emoji: L2[1], msg: L2[2].replace(/\{k\}/g, k || ""), color: "#5D4037" }); saveSoon(); await rt.wait(F.fast ? 0.02 : 1.2);
}
defineInterior({ id: "bjPrinter", name: "Druk & Sons", short: "the printer's", emoji: "🖨️", title: "🖨️ Druk & Sons", tagline: "printers since 1911", model: "bj_printer", models: ["npcMan", "npcWoman"], light: "indoor", sky: "#3A2C22", bounds: { x0: -4.2, x1: 4.2, z0: -4.2, z1: 4.2 }, cam: { dist: 4.4, height: 2.2 }, ceil: 3.0, sharedLife: false, build, tick, dispose(rt) { if (ctx.G && ctx.G.hint === D.press.hint) ctx.G.hint = ""; if (RT.rt === rt) RT.rt = PX.rt = null; } });
