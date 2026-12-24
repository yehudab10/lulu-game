// features/bigjobs/pages.js — 📄 NINE HUNDRED PAGES IN THE WIND. Six chapters blow up and down Avenue J: in a gust they fly, between gusts they lie down for a
// moment, and she runs them down (or jumps). Three are in the hands of people who have started READING them. Then to the printer in Manhattan:
// printer.js. S.job: { step: "chase" | "go" | "in", have: [chapters], gone: [chapters], gust, wrote, order, press }.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { noise, tone } from "../interiors/fx.js";
import { Bag } from "../works/parts.js";
import { disposeObj } from "../decor/props.js";
import { PAGES as D } from "./data.js";
import { S, saveSoon, at, inTown, me, dist, tell, ask, line, pin, pick, askOf, drop, note as log, herSay } from "./state.js";
import { Actor, spot } from "./street.js";
import { enterRoom, RT } from "./room.js";

export const W = { author: null, readers: {}, g: null, fly: [], loose: null, bits: [], wind: 0, dir: 1, t: 2, next: 0, nephew: null, held: null, force: {} };
const job = () => (S.job && S.job.id === "pages" ? S.job : null), READ = [3, 6, 8], FLY = [1, 2, 4, 5, 7, 9];
export function start(j) { Object.assign(j, { step: "chase", have: [], gone: [], gust: 0, wrote: 0, order: 0, press: 0 }); saveSoon(); W.t = 1.2; }
const inWind = j => FLY.filter(k => !j.have.includes(k) && !j.gone.includes(k));
export function clear() {
    for (const a of [W.author, W.nephew, ...Object.values(W.readers)]) if (a) a.remove(); W.author = W.nephew = null; W.readers = {};
    if (W.g) { disposeObj(W.g); W.g.removeFromParent(); W.g = null; } if (W.loose) { W.loose.removeFromParent(); W.loose.geometry.dispose(); W.loose.material.dispose(); W.loose.dispose(); W.loose = null; } hold(null); W.fly = []; W.bits = [];
}
/** A chapter: a hundred pages with a corner turned up, and its number, big. */
function bundle(k) {
    const b = new Bag(); for (let i = 0; i < 5; i++) b.box(0.44, 0.03, 0.58, i % 2 ? "#FFFDF5" : "#F1E9D6", Math.sin(i * 2.1 + k) * 0.025, i * 0.032, Math.cos(i * 1.7 + k) * 0.02, { ry: Math.sin(i * 3 + k) * 0.09 }); for (let i = 0; i < 7; i++) b.box(0.3 - (i % 3) * 0.05, 0.004, 0.018, "#5C6BC0", -0.02, 0.146, -0.2 + i * 0.062); b.box(0.1, 0.02, 0.1, "#E53935", 0.15, 0.147, -0.22); const o = b.build("Chapter" + k, { shadow: true }); o.scale.setScalar(1.35); return o;
}
function field() {
    const g = W.g = new THREE.Group(); g.name = "FeivelsPages"; ctx.scene.add(g); const j = job(), F = D.field; W.fly = inWind(j).map((k, i) => { const o = bundle(k); g.add(o); return { k, o, x: F.home[0] + [-46, -27, -12, 14, 31, 50][i % 6], z: F.home[1] + (i % 2 ? 0.7 : -0.6), y: 1.1, vx: 0, vy: 0, ph: k * 1.7, down: 0 }; });
    // (and the loose ones nobody will miss: a cloud of paper round the lot)
    const n = ctx.gfx && ctx.gfx.tier === "low" ? 26 : 60, m = W.loose = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.26, 0.36), new THREE.MeshLambertMaterial({ color: "#FFFDF5", side: THREE.DoubleSide }), n); m.name = "LoosePages"; m.frustumCulled = false; ctx.scene.add(m); W.bits = Array.from({ length: n }, (_, i) => ({ x: F.home[0] + (Math.random() - 0.5) * 36, z: F.z0 + Math.random() * (F.z1 - F.z0), y: Math.random() * 2.5, ph: i * 1.3, v: 0.6 + Math.random() * 0.8 }));
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
/** What she has, in her arms: a pile that grows. */
function hold(n) {
    const F = ctx.foot && ctx.foot.person; if (W.held && (n == null || W.held.userData.n !== n || W.held.parent !== (F && F.obj))) { disposeObj(W.held); W.held.removeFromParent(); W.held = null; } if (!n || !F || W.held) return;
    const b = new Bag(); for (let i = 0; i < n; i++) b.box(0.3, 0.035, 0.38, i % 2 ? "#FFFDF5" : "#EFE6D2", Math.sin(i * 2) * 0.03, i * 0.04, 0, { ry: Math.sin(i * 5) * 0.14 }); const o = W.held = b.build("HeldPages", { shadow: false }); o.userData.n = n; o.position.set(0, 0.98, 0.3); F.obj.add(o);
}
export function got(k, how = "wind") { const j = job(); if (!j || j.have.includes(k)) return; j.have.push(k); j.have.sort((a, b) => a - b); saveSoon(); tone(520 + j.have.length * 55, 0.1, "triangle", 0.1); noise(0.12, 0.05, 2200); log("chapter", { k, how, n: j.have.length }); }

function people(j) {
    const mid = inTown("midwood"), chase = j.step === "chase"; if (mid && chase && !W.author) { const w = askOf("pages", j.ed); W.author = new Actor(Object.assign({}, w, { town: "midwood", local: D.field.home, face: [0, 1], far: 150 })); W.author.pose = { cheer: true }; } if (W.author && (!mid || !chase)) { W.author.remove(); W.author = null; }
    for (const k of READ) { const want = mid && chase && !j.have.includes(k) && !j.gone.includes(k), a = W.readers[k], d = D.readers[k]; if (want && !a) W.readers[k] = new Actor({ name: d.who, emoji: "📖", color: d.colors.Top, key: d.key, colors: d.colors, wear: d.wear, town: "midwood", local: d.at, face: [0, 1], built: A => { const o = bundle(k); o.scale.setScalar(0.62); o.position.set(0, 1.08, 0.36); o.rotation.x = 0.9; A.p.obj.add(o); } }); if (a && !want) { a.remove(); delete W.readers[k]; } if (a) { a.pose = { stop: true }; a.turn = false; } }
    const go = /^(go|in)$/.test(j.step) && inTown("manhattan"); if (go && !W.nephew) { W.nephew = new Actor(Object.assign({}, askOf("pages", j.ed), { town: "manhattan", local: [D.shop.local[0] - 0.4, D.shop.local[1] + 2.2], face: D.shop.face, built: sign })); } if (!go && W.nephew) { W.nephew.remove(); W.nephew = null; if (W.board) { disposeObj(W.board); W.board.removeFromParent(); W.board = null; } }
}
/** Druk & Sons has no front, only a board on the pavement and steps down. */
function sign() {
    if (W.board) return; const p = at("manhattan", D.shop.local); if (!p) return; const g = W.board = new THREE.Group(), b = new Bag(); for (const s of [-1, 1]) b.box(0.86, 1.1, 0.04, "#3E2723", 0, 0.58, s * 0.17, { rx: s * -0.2 }); for (const s of [-1, 1]) b.box(0.74, 0.94, 0.045, "#FFF8E1", 0, 0.59, s * 0.175, { rx: s * -0.2 }); g.add(b.build("DrukBoard", { shadow: true }));
    const c = document.createElement("canvas"); c.width = 256; c.height = 320; const x = c.getContext("2d"); x.fillStyle = "#FFF8E1"; x.fillRect(0, 0, 256, 320); x.fillStyle = "#212121"; x.textAlign = "center"; x.font = "900 60px Georgia, serif"; x.fillText("DRUK", 128, 84); x.font = "700 32px Georgia, serif"; x.fillText("& SONS", 128, 124); x.font = "600 24px Georgia, serif"; x.fillText("printers since 1911", 128, 170); x.fillStyle = "#C62828"; x.fillText("(there are no sons)", 128, 206); x.font = "900 60px Georgia, serif"; x.fillText("↓", 128, 286);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.9), new THREE.MeshLambertMaterial({ map: t })); m.position.set(0, 0.59, s * 0.205); m.rotation.set(-0.2, s > 0 ? 0 : Math.PI, 0, "YXZ"); g.add(m); } g.position.set(p.x, 0, p.z - 1.5); g.rotation.y = 0; ctx.scene.add(g);
}

export function tick(dt) {
    const j = job(); if (!j) return clear(); people(j); const n = j.have.length;
    if (j.step === "chase") {
        pin(inTown("midwood") ? null : { name: "Feivel Lamm, in the wind", town: "midwood", local: D.field.home }); line(D.line.chase(n, inWind(j).length), "📄", () => W.point || null);
        if (inTown("midwood") && !W.g) field(); if (!inTown("midwood") && W.g) { const a = W.author; clear(); void a; }
        const m = me(); if (m) for (const k in W.readers) { const a = W.readers[k]; if (a && a.p && !a.hey && dist(m, a.at.x, a.at.z) < 13) { a.hey = true; a.say(D.readers[k].says.replace(/\*[^*]*\*\s*/g, ""), 5); } }
    } else { if (W.g) { disposeObj(W.g); W.g.removeFromParent(); W.g = null; W.fly = []; } if (W.loose) { W.loose.removeFromParent(); W.loose = null; } pin(Object.assign({}, inTown("midwood") && ctx.state === "footRun" && dist(me(), (at("midwood", D.q.local) || {}).x, (at("midwood", D.q.local) || {}).z) < 400 ? D.q : D.shop)); line(ctx.state === "interior" && RT.rt && RT.rt.data.pr ? "" : j.step === "go" ? D.line.go : D.line.in, "📄"); }
    hold(ctx.state === "footRun" ? n : null);
}
/** Every frame: the wind. */
export function frame(dt) {
    const j = job(); if (!j || j.step !== "chase" || !W.g || ctx.paused || ctx.dialogOpen || !inTown("midwood")) return; const F = D.field, P = ctx.town.plan, m = me(), L = m ? P.local(m.x, m.z) : null, near = L && L.x > F.x0 - 40 && L.x < F.x1 + 40 && Math.abs(L.z - F.home[1]) < 40;
    if (!near) { W.point = at("midwood", F.home); return; } W.t -= dt; if (W.t <= 0) { if (W.wind) { W.wind = 0; W.t = W.force.calm || 3.4 + Math.random() * 1.2; } else { W.wind = 1; W.t = 2.1 + Math.random() * 0.9; W.dir = Math.random() < 0.72 ? -W.dir : W.dir; j.gust++; noise(1.6, 0.05, 620); if (j.gust % 4 === 1 && W.author) W.author.say(pick(D.gust), 2.8); blowAway(j); } }
    W.w = (W.w || 0) + (W.wind * W.dir - (W.w || 0)) * Math.min(1, dt * 2.5); const w = W.w, t = ctx.time, hy = (ctx.foot && ctx.foot.height) || 0; let best = null, bd = 1e9;
    for (const q of W.fly.slice()) {
        if (Math.abs(w) > 0.12) { const s = 4.6 + 1.7 * Math.sin(q.ph + t * 0.7); q.vx += (w * s - q.vx) * Math.min(1, dt * 3); q.y += ((0.6 + Math.abs(w) * (1.7 + 0.85 * Math.sin(t * 2.3 + q.ph))) - q.y) * Math.min(1, dt * 2.6); q.z += Math.sin(t * 1.4 + q.ph) * 1.5 * dt; } else { q.vx *= Math.max(0, 1 - dt * 3.5); q.y += (0.05 - q.y) * Math.min(1, dt * 3.2); }
        q.x += q.vx * dt; if (q.x < F.x0) { q.x = F.x0; q.vx = Math.abs(q.vx); } if (q.x > F.x1) { q.x = F.x1; q.vx = -Math.abs(q.vx); } q.z = Math.max(F.z0, Math.min(F.z1, q.z)); const u = P.world(q.x, q.z), lift = Math.min(1, q.y / 0.8); q.o.position.set(u.x, q.y, u.z); q.o.rotation.set(Math.sin(t * 5 + q.ph) * 0.55 * lift, t * 1.1 * lift + q.ph, Math.cos(t * 4.3 + q.ph) * 0.5 * lift);
        const d = L ? Math.hypot(q.x - L.x, q.z - L.z) : 99; if (d < bd) { bd = d; best = u; } if (d < (q.y > 0.5 ? 0.95 : 1.25) && q.y < hy + 1.95 && ctx.state === "footRun" && ctx.foot.phase === "walk") { q.o.removeFromParent(); disposeObj(q.o); W.fly.splice(W.fly.indexOf(q), 1); got(q.k); herSay(inWind(j).length ? pick(D.caught.great).replace("{k}", q.k) : D.caught.last, 2.6); if (ctx.car && ctx.car.fx) try { ctx.car.fx.burst(u.x, 1.2, u.z, 10, 2.4, [1, 0.99, 0.93], 0.12, 0.7); } catch (e) { /* */ } }
    }
    W.point = best || (Object.values(W.readers)[0] || {}).at || (W.author && W.author.at) || null;
    for (let i = 0; i < W.bits.length; i++) { const b = W.bits[i]; b.x += (w * 7 * b.v + Math.sin(t + b.ph) * 0.15) * dt; if (b.x < F.x0 - 8) b.x = F.x1 + 8; if (b.x > F.x1 + 8) b.x = F.x0 - 8; const up = Math.abs(w); b.y += ((up > 0.1 ? 0.6 + (1 + Math.sin(t * 1.9 + b.ph)) * 1.5 * up : 0.03) - b.y) * Math.min(1, dt * (up > 0.1 ? 1.6 : 2.4)); const u = P.world(b.x, b.z + Math.sin(t * 0.8 + b.ph) * 0.5), k = Math.min(1, b.y); W.loose.setMatrixAt(i, _m.compose(_p.set(u.x, b.y, u.z), _q.setFromEuler(_e.set(-Math.PI / 2 + Math.sin(t * 6 + b.ph) * 1.2 * k, t * 2 * k + b.ph, 0)), _s)); } W.loose.instanceMatrix.needsUpdate = true;
}
/** She's had long enough: one of them leaves. */
function blowAway(j) { if (j.gust < D.gusts || (j.gust - D.gusts) % 4 || !W.fly.length) return; const q = W.fly.pop(); q.o.removeFromParent(); disposeObj(q.o); j.gone.push(q.k); saveSoon(); log("away", { k: q.k }); if (W.author) W.author.say(D.away(q.k), 4); }

async function author() {
    const j = job(), a = W.author; if (!j || !a) return; const w = Object.assign(askOf("pages", j.ed), { p: a.p }), n = j.have.length, O = D.author.opts, L = n >= 9 ? [O.all, O.back] : [O.where].concat(n >= 4 ? [O.go] : [], [O.back], n < 4 ? [O.drop] : []), i = await ask(w, D.author.hi(n), L), c = i < 0 ? O.back : L[i];
    if (c === O.where) { const k = READ.filter(x => !j.have.includes(x) && !j.gone.includes(x)); if (!k.length) return tell(w, inWind(j).length ? D.author.hi(0) : D.author.none); j.ask = (j.ask | 0) + 1; return tell(w, D.readers[k[j.ask % k.length]].lead); }
    if (c === O.go || c === O.all) { for (const k of FLY.concat(READ)) if (!j.have.includes(k) && !j.gone.includes(k)) j.gone.push(k); j.step = "go"; saveSoon(); log("off", { n }); return tell(w, D.author.off); } if (c === O.drop) drop();
}
export async function reader(k) {
    const j = job(), a = W.readers[k], d = D.readers[k]; if (!j || !a) return; const i = await ask({ name: d.who, emoji: "📖", color: d.colors.Top, p: a.p }, d.says, d.opts); if (i < 0) return; await tell({ name: d.who, emoji: "📖", color: d.colors.Top, p: a.p }, i === 0 ? d.yes : d.no); if (k === 6) j.fish = 1; got(k, i === 0 ? "asked" : "told");
}
export function wire() {
    spot({ id: "feivel", r: 2.4, person: true, pos: () => (W.author && W.author.p ? W.author.p.obj.position : null), label: () => "Talk to Feivel", act: author });
    for (const k of READ) spot({ id: "reader" + k, r: 2.4, person: true, pos: () => (W.readers[k] && W.readers[k].p ? W.readers[k].p.obj.position : null), label: () => `Ask for chapter ${k}`, act: () => reader(k) });
    spot({ id: "druk", r: 2.2, short: "GO IN", pos: () => { const j = job(); return j && /^(go|in)$/.test(j.step) ? at("manhattan", D.shop.local) : null; }, label: () => "Druk & Sons, down the steps", act: () => { const j = job(); j.step = "in"; saveSoon(); enterRoom("bjPrinter", at("manhattan", D.shop.local)); } });
}
