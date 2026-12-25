// features/bigshot/fry.js — 🍟 A WHOLE RESTAURANT FOR ONE FRENCH FRY (landing 2). It starts at the end of the pizza shop's line: "Do you know who I am?"
// ("No."). She rents the place; everybody goes outside and watches through the window; the man on his break may not; Chef Anshel, who trained in
// Paris (New Jersey), is told what she wants. One async run in the shop's own room (shops/rooms.js builds it): nothing of the shop is edited, what is
// hers for the evening (a white table, the window, the street) is added and taken away again. (She closes a question → it ends politely, wherever it is.)
//   sc.shot  = which lens (LENS): "" = the room's own camera      men  = who walks where (walkers())      eating = the lid and two bites, ✋ each
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { current } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone, sfx } from "../interiors/fx.js";
import { FRY, L } from "./fry-data.js";
import { S, live, holy, note, pick, fmt, react, saveSoon, wallet, crew } from "./state.js";
import { C as CREW } from "./crew.js";

export const FR = { rt: null, sc: null, fast: 1 };
const T = { x: -0.75, z: 0.3 }, SEAT = { x: -0.75, z: 1.02, ry: Math.PI };        // her table, her chair (her back to the window, everybody behind her)
const WIN = 3.62, DOOR = { x: 3.2, z: 3.0 };
const party = () => !!(ctx.party && ctx.party.active);
const price = () => Math.round(FRY.price * Math.pow(FRY.again, S.fries | 0) / 10) * 10, deal = () => Math.round(FRY.deal * Math.pow(FRY.again, S.fries | 0) / 10) * 10;

// ── who walks where ──
function go(sc, id, pts, v = 1.7) { return new Promise(res => { const m = sc.men.get(id); if (m) m.res(); sc.men.set(id, { pts: pts.slice(), v: v * FR.fast, res, t: 0 }); }); }
function walkers(sc, dt) {
    for (const [id, m] of sc.men) {
        const q = sc.rt.byId[id]; if (!q) { sc.men.delete(id); m.res(); continue; }
        const o = q.p.obj, p = m.pts[0]; m.t += dt;
        if (!p || m.t > 16) { q.pose = q.after || {}; sc.men.delete(id); m.res(); continue; }
        const dx = p.x - o.position.x, dz = p.z - o.position.z, d = Math.hypot(dx, dz);
        if (d < m.v * dt + 0.05) { o.position.x = p.x; o.position.z = p.z; if (p.ry != null) o.rotation.y = p.ry; m.pts.shift(); continue; }
        q.pose = { walk: Math.min(2.4, m.v) }; o.position.x += dx / d * m.v * dt; o.position.z += dz / d * m.v * dt; const a = Math.atan2(dx, dz) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9);
    }
}
const EXTRA = [["npcWoman", { Top: "#00838F", Bottom: "#263238", Hair: "#3E2723" }], ["npcMan", { Top: "#8D6E63", Bottom: "#37474F", Hair: "#9E9E9E" }], ["npcWoman", { Top: "#C62828", Bottom: "#212121", Hair: "#6D4C41" }], ["npcMan", { Top: "#2E7D32", Bottom: "#212121", Hair: "#212121" }]];
/** Where the window's people stand: a row at the glass, heads between heads. */
const PLACE = [[-2.6, 0.55], [-1.7, 0.5], [-0.15, 0.5], [0.75, 0.55], [1.6, 0.6], [-3.3, 1.0], [-1.0, 1.25], [0.2, 1.3]];

// ── hers for the evening ──
function build(sc) {
    const rt = sc.rt, G = sc.G = new THREE.Group(), own = sc.own, M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o)); own.push(m); return m; }, geo = g => { own.push(g); return g; };
    const add = (g, m, x, y, z, to = G) => { const o = new THREE.Mesh(geo(g), m); o.position.set(x, y, z); to.add(o); return o; };
    // the table: a white cloth to the floor, two candles, a chair with ideas about itself
    const cloth = M("#F1E3DC"); add(new THREE.CylinderGeometry(0.52, 0.6, 0.72, 20), cloth, T.x, 0.37, T.z); add(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 24), M("#F6EAE4", { roughness: 0.5 }), T.x, 0.745, T.z);
    const wax = M("#FFF3D6"), gold = M("#D9A520", { metalness: 0.6, roughness: 0.3 }), fl = sc.flames = [];
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.05, 0.07, 0.04, 12), gold, T.x + s * 0.36, 0.78, T.z - 0.12); add(new THREE.CylinderGeometry(0.018, 0.02, 0.2, 8), wax, T.x + s * 0.36, 0.89, T.z - 0.12); fl.push(add(new THREE.SphereGeometry(0.022, 8, 6), M("#FFB300", { emissive: "#FF9800", emissiveIntensity: 1.8 }), T.x + s * 0.36, 1.02, T.z - 0.12)); }
    const red = M("#8E1E2E"); add(new THREE.BoxGeometry(0.62, 0.09, 0.56), red, SEAT.x, 0.45, SEAT.z + 0.04); add(new THREE.BoxGeometry(0.66, 0.95, 0.09), red, SEAT.x, 0.95, SEAT.z + 0.34); add(new THREE.BoxGeometry(0.74, 0.08, 0.12), gold, SEAT.x, 1.44, SEAT.z + 0.34); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.06, 10, 8), gold, SEAT.x + s * 0.34, 1.5, SEAT.z + 0.34); for (const s of [-1, 1]) for (const f of [-1, 1]) add(new THREE.BoxGeometry(0.06, 0.42, 0.06), gold, SEAT.x + s * 0.26, 0.21, SEAT.z + 0.04 + f * 0.22);
    // the plate, the fry on it, the silver lid
    sc.plate = new THREE.Group(); add(new THREE.CylinderGeometry(0.2, 0.13, 0.025, 24), M("#FFFFFF", { roughness: 0.25 }), 0, 0.012, 0, sc.plate); add(new THREE.TorusGeometry(0.185, 0.008, 6, 26), gold, 0, 0.026, 0, sc.plate).rotation.x = Math.PI / 2;
    sc.fry = add(new THREE.BoxGeometry(0.028, 0.026, 0.2), M("#F4B93A", { roughness: 0.6, emissive: "#8A5A00", emissiveIntensity: 0.25 }), 0, 0.042, 0, sc.plate); sc.fry.rotation.y = 0.5;
    const steel = M("#DDE3E8", { metalness: 0.75, roughness: 0.18 }); sc.lid = new THREE.Group(); add(new THREE.SphereGeometry(0.2, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel, 0, 0.02, 0, sc.lid); add(new THREE.SphereGeometry(0.025, 10, 8), gold, 0, 0.235, 0, sc.lid); sc.plate.add(sc.lid); sc.plate.visible = false; G.add(sc.plate);
    // the window: glass, a frame, the shop's name from behind; the sidewalk, the street, the evening
    const W = sc.W = new THREE.Group(), frame = M("#5D4037"); add(new THREE.BoxGeometry(10, 0.14, 0.16), frame, 0, 2.86, WIN, W); for (const x of [-4.9, -1.75, 1.35, 2.45]) add(new THREE.BoxGeometry(0.12, 2.35, 0.12), frame, x, 1.7, WIN, W);
    add(new THREE.PlaneGeometry(7.3, 2.25), M("#BFE3F2", { transparent: true, opacity: 0.13, roughness: 0.05, side: 2, depthWrite: false }), -1.25, 1.7, WIN, W);
    const night = ((ctx.atmos && ctx.atmos.night) || 0) > 0.45, name = String(sc.name || "PIZZA").toUpperCase();
    const letters = canvasPlane({ own: x => { own.push(x); return x; } }, 5.2, 0.5, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.translate(w, 0); g.scale(-1, 1); drawLines(g, name, w / 2, h / 2, h * 0.7, "rgba(255,236,179,.95)", { maxW: w * 0.96 }); g.restore(); }, { px: 512, lit: true });
    letters.mesh.material.transparent = true; letters.mesh.position.set(-1.2, 2.5, WIN - 0.03); letters.mesh.rotation.y = Math.PI; W.add(letters.mesh);
    const street = canvasPlane({ own: x => { own.push(x); return x; } }, 20, 7, (g, w, h) => {
        const a = g.createLinearGradient(0, 0, 0, h * 0.7); a.addColorStop(0, night ? "#141B3E" : "#7FB6E4"); a.addColorStop(1, night ? "#5B4A6E" : "#F6E3C6"); g.fillStyle = a; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 7; i++) { const x = i * w / 7, bh = h * (0.42 + (i * 37 % 11) / 60), y = h * 0.78 - bh; g.fillStyle = (night ? ["#4A2A24", "#3E3A46", "#54403A"] : ["#A9523F", "#C9B79A", "#8B4A3B"])[i % 3]; g.fillRect(x, y, w / 7 - 3, bh); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { g.fillStyle = night && (i + r * 2 + q) % 3 ? "#FFD98A" : night ? "#232838" : "#CFE3EE"; g.fillRect(x + w / 7 * (0.16 + q * 0.27), y + bh * (0.12 + r * 0.24), w / 7 * 0.15, bh * 0.13); } }
        g.fillStyle = night ? "#23252C" : "#5A5C62"; g.fillRect(0, h * 0.78, w, h); for (const [x, c] of [[0.08, "#B71C1C"], [0.36, "#ECEFF1"], [0.7, "#1565C0"]]) { g.fillStyle = c; g.beginPath(); g.roundRect(w * x, h * 0.755, w * 0.17, h * 0.07, 12); g.fill(); g.beginPath(); g.roundRect(w * (x + 0.035), h * 0.71, w * 0.09, h * 0.06, 10); g.fill(); g.fillStyle = "#101114"; for (const q of [0.03, 0.135]) { g.beginPath(); g.arc(w * (x + q), h * 0.828, h * 0.018, 0, 7); g.fill(); } } }, { px: 1024, lit: true });
    street.mesh.position.set(0, 2.6, 8.6); street.mesh.rotation.y = Math.PI; W.add(street.mesh);
    add(new THREE.PlaneGeometry(20, 5.2), M(night ? "#6E6A66" : "#B9B2A6"), 0, 0.005, 6.2, W).rotation.x = -Math.PI / 2; W.visible = false; G.add(W);
    letters.redraw && letters.redraw(); street.redraw && street.redraw();
    G.visible = false; rt.set.add(G);
}

// ── the lens: [x, y, z → x, y, z, fov], upright and wide ──
const LENS = {
    seat: { up: [T.x + 0.5, 1.72, -1.62, T.x, 0.98, 1.0, 60], wide: [T.x + 0.95, 1.62, -1.5, T.x + 0.1, 1.02, 1.0, 50] },
    chef: { up: [T.x + 1.75, 1.62, 1.55, T.x + 0.2, 1.0, -0.35, 60], wide: [T.x + 2.0, 1.55, 1.75, T.x + 0.1, 1.0, -0.3, 46] },
    fry: { up: [T.x + 0.04, 1.62, -0.66, T.x, 1.03, 0.52, 56], wide: [T.x + 0.14, 1.42, -0.72, T.x, 0.88, 0.5, 40] },
    window: { up: [-0.55, 1.5, 1.72, -0.55, 1.32, 4.2, 62], wide: [-0.85, 1.55, 1.62, -0.85, 1.3, 4.2, 50] },
};
const E = new THREE.Vector3(), A = new THREE.Vector3(), AT = new THREE.Vector3();
function lens(rt, dt, snap) {
    const sc = FR.sc, K = sc && LENS[sc.shot]; if (!K) return false;
    const cam = rt.set.camera, c = K[cam.aspect < 1 ? "up" : "wide"], cut = snap || sc.was !== sc.shot && (sc.was === "" || sc.shot === "fry" || sc.was === "fry" || sc.shot === "window" || sc.was === "window" || sc.shot === "chef" || sc.was === "chef"); sc.was = sc.shot;
    E.set(c[0], c[1], c[2]); A.set(c[3], c[4], c[5]); const k = cut ? 1 : 1 - Math.exp(-dt * 3); cam.position.lerp(E, k); AT.lerp(A, k); if (cut) AT.copy(A); cam.lookAt(AT); if (Math.abs(cam.fov - c[6]) > 0.05) { cam.fov = c[6]; cam.updateProjectionMatrix(); }
    sc.W.visible = sc.G.visible && (sc.shot === "seat" || sc.shot === "window" || sc.shot === "fry"); const srv = rt.byId.server; if (srv) srv.p.obj.visible = !(sc.shot === "seat" || sc.shot === "fry") || !!sc.men.get("server") || sc.near === "server";
    rt.lulu.obj.visible = sc.shot !== "window";
    return true;
}

// ── small talk: the window comments, one voice at a time ──
const outside = sc => sc.out.filter(id => sc.rt.byId[id] && !sc.men.has(id));
const OVER = new THREE.Vector3(T.x, -1.5, 0.0);
function voice(sc, line, sec = 2.4) { const L_ = outside(sc); if (!L_.length || sc.rt.disposed) return; const q = sc.rt.byId[L_[sc.v++ % L_.length]]; q.pose = { talk: true, cheer: false }; setTimeout(() => { q.pose = q.after || {}; }, sec * 700); const near = sc.shot === "fry" && innerHeight > innerWidth; sc.rt.bubble(line, near ? OVER : q.p.obj, sec, { own: true }); }      // (upright, close on the fry: from their mouths it lay on her eyes; on the cloth it reads)
const op = (sc, id) => ({ person: sc.rt.byId[id], emoji: id === "chef" ? "👨‍🍳" : id === "eater" ? "🚕" : "🍕", color: id === "chef" ? "#455A64" : id === "eater" ? "#212121" : "#1565C0" });
const gone = sc => sc.rt.disposed || FR.sc !== sc || sc.stop;

/** In the line. */
async function line(rt) {
    const srv = rt.byId.server, W0 = rt.byId.line1 || rt.byId.line0; if (!srv || !W0 || FR.sc) return;
    CREW.quiet = true; const sc = FR.sc = { rt, name: rt.def.name, own: [], men: new Map(), out: [], shot: "", was: "", v: 0, stop: false, S: srv.name };
    try { await play(sc, W0); } catch (e) { console.error("[bigshot] fry", e); } finally { end(sc); }
}
async function play(sc, W0) {
    const rt = sc.rt, who = { person: W0, emoji: "🧍", color: "#8E24AA" };
    const i = await rt.choose(W0.name === "a bubby" ? "A bubby" : "The line", L.line, L.lineRows, who); if (gone(sc) || i < 0 || i === 2) return;
    if (i === 0) return waitInLine(sc);
    // "Do you know who I am?"
    rt.lulu.act && rt.lulu.act("point", 1); for (const [k, id] of ["line0", "line1", "line2", "eater"].entries()) { const q = rt.byId[id]; if (q) { rt.bubble(L.who[k], q.p.obj, 1.9, { own: true }); q.p.act("no", 0.9); } await rt.wait(1.1 / FR.fast); if (gone(sc)) return; }
    const n1 = price(), n2 = deal(), k1 = await rt.choose(sc.S, L.knows, L.whole, op(sc, "server")); if (gone(sc)) return; if (k1 === 1) { note("mother"); await rt.say(sc.S, L.mother, op(sc, "server")); return; } if (k1 !== 0) return waitInLine(sc, k1 < 0);
    let paid = 0, k = await rt.choose(sc.S, L.price(fmt(n1)), L.priceRows(fmt(n1), fmt(n2) + "?"), op(sc, "server")); if (gone(sc) || k < 0) return;
    if (k === 2) return waitInLine(sc);
    if (k === 0) paid = n1; else { const j = await rt.choose(sc.S, L.haggle(fmt(n2)), L.haggleRows(fmt(n2)), op(sc, "server")); if (gone(sc) || j < 0) return; if (j === 1) return waitInLine(sc); paid = n2; }
    if (wallet.coins < paid || !rt.pay(paid)) { await rt.say(sc.S, L.broke, op(sc, "server")); return; }
    S.fries = (S.fries | 0) + 1; saveSoon(); note("fry", { paid }); emit("bigshot:rent", { place: rt.def.id, paid }); sc.paid = paid;

    // ── everybody out ──
    const ber = !!S.crew.berish && !holy(), rows = L.tellRows(FRY.slices).concat(ber ? [L.berish] : []), t = await rt.choose(sc.S, L.tell, rows, op(sc, "server")); if (gone(sc)) return;
    let how = "rude"; if (t === 1 && rt.pay(FRY.slices)) how = "nice"; else if (t === 2) { how = "quiet"; const b = CREW.rt === rt && CREW.figs.get("berish"); await rt.say("Big Berish", L.berishSays, { emoji: "🕶️", color: "#37474F", person: b ? b.rec : undefined }); if (gone(sc)) return; }
    sc.how = how; const out = ["line0", "line1", "line2"].filter(id => rt.byId[id]);
    for (const [q, id] of out.entries()) { const m = rt.byId[id]; m.faceLulu = false; rt.bubble(L.out[how][q], m.p.obj, 1.8, { own: true }); go(sc, id, [{ x: 2.6, z: 1.4 + q * 0.2 }, { x: DOOR.x, z: DOOR.z + 0.3 }, { x: DOOR.x, z: 4.6 }, { x: PLACE[q][0], z: WIN + PLACE[q][1], ry: Math.PI }], 1.9); sc.out.push(id); m.after = {}; await rt.wait(1.7 / FR.fast); if (gone(sc)) return; }
    // ── the man on his break ──
    const m = rt.byId.eater; if (m) {
        const j = await rt.choose(m.name, L.man, L.manRows(FRY.five), op(sc, "eater")); if (gone(sc)) return; sc.man = j === 1 && rt.pay(FRY.five) ? "go" : j === 2 ? "sit" : "stay";
        await rt.say(m.name, L.manSays[sc.man], op(sc, "eater")); if (gone(sc)) return;
        if (sc.man === "go") { m.pose = {}; m.p.obj.position.y = 0; m.after = {}; sc.out.push("eater"); await go(sc, "eater", [{ x: -1.9, z: 0.4 }, { x: 2.4, z: 2.2 }, { x: DOOR.x, z: DOOR.z + 0.4 }, { x: 2.0, z: 4.7 }, { x: PLACE[4][0], z: WIN + PLACE[4][1], ry: Math.PI }], 2.6); if (gone(sc)) return; }
    }
    // ── the table, the window, the chef ──
    await new Promise(res => dissolve(() => { if (!gone(sc)) stage(sc); res(); })); if (gone(sc)) return;
    sfx && tone(660, 0.2, "triangle", 0.07); await rt.wait(1.6 / FR.fast); voice(sc, pick(["What's she doing?", "She's SITTING.", "Is that a TABLECLOTH?"])); await rt.wait(1.4 / FR.fast); if (gone(sc)) return;
    sc.shot = "chef"; await go(sc, "chef", [{ x: -2.75, z: -1.25 }, { x: T.x + 0.2, z: -0.72, ry: 0 }], 1.5); if (gone(sc)) return;
    const c = op(sc, "chef"); let o = await rt.choose(L.chef, L.chefHi, L.chefRows, c); if (gone(sc)) return;
    if (o === 1) { o = await rt.choose(L.chef, L.chefMore, L.chefMoreRows, c); if (gone(sc)) return; }
    rt.byId.chef.p.act("facepalm", 1.2); await rt.say(L.chef, L.insulted[0], c); if (gone(sc)) return; await rt.say(L.chef, L.insulted[1], c); if (gone(sc)) return;
    go(sc, "chef", [{ x: -2.75, z: -1.25 }, { x: -3.0, z: -2.9 }], 2.1);
    // (the news travels down the window)
    sc.shot = "window"; for (const w of L.pass.slice(0, 5)) { voice(sc, w, 1.7); await rt.wait(1.05 / FR.fast); if (gone(sc)) return; }
    sc.shot = "seat"; await rt.wait(0.8 / FR.fast); if (gone(sc)) return;
    // ── dinner ──
    sc.near = "server"; await go(sc, "server", [{ x: 2.05, z: -2.6 }, { x: 2.05, z: -1.1 }, { x: T.x + 0.95, z: 0.1, ry: -Math.PI / 2 }], 2.2); if (gone(sc)) return;
    sc.plate.position.set(T.x, 0.765, T.z + 0.12); sc.plate.visible = true; tone(880, 0.25, "sine", 0.08); await rt.say(sc.S, L.serve, op(sc, "server")); if (gone(sc)) return;
    go(sc, "server", [{ x: 1.7, z: -1.0, ry: -1.2 }], 1.6); sc.near = "";
    await eat(sc); if (gone(sc)) return;
    // ── nu? ──
    sc.shot = "chef"; await go(sc, "chef", [{ x: -2.75, z: -1.25 }, { x: T.x + 0.2, z: -0.72, ry: 0 }], 2.2); if (gone(sc)) return;
    const v = ["perfect", "cold", "wrap"][Math.max(0, await rt.choose(L.chef, L.nu, L.nuRows, c))]; if (gone(sc)) return; sc.verdict = v;
    rt.byId.chef.p.act(v === "perfect" ? "cry" : v === "cold" ? "panic" : "give", 1.6); await rt.say(L.chef, L.nuSays[v].replace("{s}", sc.S), c); if (gone(sc)) return;
    if (L.nuShop[v]) { await rt.say(sc.S, L.nuShop[v], op(sc, "server")); if (gone(sc)) return; }
    // ── the way out ──
    sc.shot = "window"; const l = await rt.choose(sc.S, L.leave, L.leaveRows(FRY.line), op(sc, "server")); if (gone(sc)) return;
    const e = l === 0 && rt.pay(FRY.line) ? "pizza" : l === 2 ? "back" : "wave"; sc.end = e;
    if (e !== "back") for (const id of outside(sc)) { const q = rt.byId[id]; q.pose = q.after = e === "pizza" ? { cheer: true } : {}; if (e === "wave") q.p.act(pick(["wave", "no", "shrug"]), 1.4); }
    await rt.say(sc.S, L.leaveSays[e], op(sc, "server")); if (gone(sc)) return;
    for (let q = 0; q < 2; q++) { voice(sc, (e === "pizza" ? L.cheer : L.boo)[q], 2.1); await rt.wait(1.5 / FR.fast); if (gone(sc)) return; }
    sc.done = true;
    react("fry:" + e, e === "pizza" ? { kind: 2, wild: 1 } : { wild: 2 }, ["moti", "gold"]);
    emit("stat", { id: "bigshotFries", n: 1 }); emit("bigshot:fry", { how, man: sc.man, verdict: v, end: e, place: rt.def.name });
}
async function waitInLine(sc, quit) {
    const rt = sc.rt; if (quit) return; rt.busyLine = true;
    for (const [i, id] of ["line0", "line1", "line2"].entries()) { await rt.wait(FRY.wait / 3 / FR.fast); if (gone(sc)) return; const q = rt.byId[id]; if (q) rt.bubble(L.waited[i], q.p.obj, 2.4, { own: true }); }
    note("waited"); emit("bigshot:annoyed", { by: "line", place: rt.def.id, name: rt.def.name });
}
/** The lights go down: a white table, everybody at the glass. */
function stage(sc) {
    const rt = sc.rt; build(sc); sc.G.visible = true;
    EXTRA.forEach(([key, colors], i) => { const id = "win" + i, p = PLACE[[3, 5, 6, 7][i]]; if (!rt.byId[id]) rt.person(id, key, { x: p[0], z: WIN + p[1], ry: Math.PI }, { name: "at the window", colors, collide: false, faceLulu: false }); sc.out.push(id); });
    for (const [i, id] of ["line0", "line1", "line2"].entries()) if (rt.byId[id]) { const m = sc.men.get(id); if (m) { sc.men.delete(id); m.res(); } const q = rt.byId[id]; q.pose = {}; q.p.obj.position.set(PLACE[i][0], 0, WIN + PLACE[i][1]); q.p.obj.rotation.y = Math.PI; }
    if (!rt.byId.chef) rt.person("chef", "npcMan", { x: -3.0, z: -2.9, ry: 0 }, { name: L.chef, colors: { Top: "#FAFAFA", Bottom: "#90A4AE", Hair: "#BDBDBD" }, scale: 1.04, collide: false, faceLulu: false });
    const ch = rt.byId.chef.p, body = ch.limbs.Body; if (body && !sc.toque) { const m = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.8 }), g1 = new THREE.CylinderGeometry(0.2, 0.18, 0.22, 16), g2 = new THREE.SphereGeometry(0.25, 14, 9); sc.own.push(m, g1, g2); const h = sc.toque = new THREE.Group(), a = new THREE.Mesh(g1, m), b = new THREE.Mesh(g2, m); a.position.y = 1.86; b.position.y = 2.02; b.scale.y = 0.62; h.add(a, b); body.add(h); }
    if (sc.man === "sit" && rt.byId.eater) { const q = rt.byId.eater; q.pose = q.after = { sit: true }; q.p.obj.position.set(T.x - 0.98, 0.05, T.z + 0.1); q.p.obj.rotation.y = Math.PI / 2; const g = new THREE.CylinderGeometry(0.2, 0.2, 0.44, 12), m = new THREE.MeshStandardMaterial({ color: "#6D4C41" }); sc.own.push(g, m); const st = new THREE.Mesh(g, m); st.position.set(T.x - 0.98, 0.22, T.z + 0.1); sc.G.add(st); }
    for (const f of CREW.rt === rt ? CREW.figs.values() : []) { f.x = f.id === "berish" ? 1.25 : -2.6; f.z = f.id === "berish" ? 2.7 : 0.6; f.p.obj.position.set(f.x, 0, f.z); }      // (Berish at the door, Lemel within reach)
    CREW.hold = rt; sc.sat = true; rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true }; seat(sc); sc.shot = "seat"; rt.camFn = lens;
}
function seat(sc) { const o = sc.rt.lulu.obj; o.position.set(SEAT.x, 0.12, SEAT.z); o.rotation.y = SEAT.ry; sc.rt.vel.set(0, 0, 0); }

/** ✋ the lid · ✋ a bite · ✋ the rest of it. Everybody outside breathes in. */
function eat(sc) {
    const rt = sc.rt; let step = 0, t = 0, busy = 0; sc.shot = "fry";
    return rt.runMode({
        up: "ENOUGH", tap: true, prompt: () => (busy > 0 ? "" : step === 0 ? L.lift : L.bite[step - 1]),
        update(r, dt, P) {
            if (P.back) return true; t += dt * FR.fast;
            if (sc.lift > 0) { sc.lid.position.y += dt * 1.3 * FR.fast; sc.lid.position.x += dt * 0.9 * FR.fast; if ((sc.lift -= dt * FR.fast) <= 0) sc.lid.visible = false; }
            if (busy > 0) { busy -= dt * FR.fast; const u = Math.max(0, 1 - busy / 1.5); if (step > 1) { sc.fry.position.y = 0.042 + Math.sin(Math.min(1, u * 1.3) * Math.PI) * 0.16; sc.fry.position.z = Math.sin(Math.min(1, u * 1.3) * Math.PI) * 0.3; } if (busy <= 0) { if (step === 1) return false; sc.fry.scale.z = step === 2 ? 0.55 : 0.001; tone(1500, 0.05, "square", 0.05); sc.shot = "seat"; voice(sc, L.ooh[step === 2 ? 1 : 3], 2.2); rt.bubble(L.herBite[step - 2], rt.lulu.obj, 2.6, { hold: true }); if (step === 2 && sc.man === "sit") rt.wait(1.6).then(() => { if (!gone(sc) && rt.byId.eater) rt.bubble(L.moish, rt.byId.eater.p.obj, 2.2, { own: true }); }); t = 0; } return false; }
            if (step === 3) return t > 2.6;
            if (step === 2 && t > 2.4 && sc.shot === "seat") sc.shot = "fry";
            if ((P.interact || P.confirm) && (step < 2 || t > 1.2)) { step++; busy = step === 1 ? 0.9 : 1.5; t = 0; sc.shot = "fry"; if (step === 1) { sc.lift = 0.8; tone(1200, 0.5, "sine", 0.06, 1800); voice(sc, L.ooh[0], 1.8); } else rt.lulu.act && rt.lulu.act("eat", 1.4); }
            return false;
        }, stop() { },
    });
}
/** Back to a pizza shop: the line in its line, or gone home happy. */
function end(sc) {
    const rt = sc.rt; CREW.quiet = false; if (FR.sc !== sc) return;
    if (rt.disposed) { clean(sc); FR.sc = null; return; }
    const back = () => {
        if (rt.disposed) { clean(sc); return; }
        rt.camFn = null; rt.luluPose = null; rt.lulu.obj.visible = true; if (sc.sat) { rt.lulu.obj.position.set(1.2, 0, 1.9); rt.lulu.obj.rotation.y = Math.PI; rt.vel.set(0, 0, 0); } if (CREW.hold === rt) CREW.hold = null;
        for (const m of sc.men.values()) m.res(); sc.men.clear();
        for (const id of ["line0", "line1", "line2", "eater", "server"]) { const q = rt.byId[id]; if (!q) continue; q.after = null; q.pose = id === "eater" ? { sit: true } : {}; q.p.obj.position.set(q.home.x, id === "eater" ? 0.05 : 0, q.home.z); q.p.obj.rotation.y = q.home.ry; q.p.obj.visible = true; }
        for (const id of ["win0", "win1", "win2", "win3", "chef"]) { const q = rt.byId[id]; if (!q) continue; q.p.obj.removeFromParent(); rt.people.splice(rt.people.indexOf(q), 1); delete rt.byId[id]; }
        clean(sc);
        if (sc.done) { rt.wait(0.9).then(() => { if (!rt.disposed) rt.bubble(L.back, rt.byId.server.p.obj, 3.2, { hold: true }); }); rt.wait(5).then(() => { const q = rt.byId.line0; if (!rt.disposed && q) rt.bubble(pick(L.after), q.p.obj, 3); }); }
    };
    FR.sc = null; if (sc.sat) dissolve(back); else { for (const m of sc.men.values()) m.res(); clean(sc); }
}
function clean(sc) { if (sc.G) sc.G.removeFromParent(); if (sc.toque) sc.toque.removeFromParent(); for (const o of sc.own) if (o && o.dispose) o.dispose(); sc.own.length = 0; sc.G = null; }

hook("tick", dt => {
    const sc = FR.sc; if (!sc || ctx.paused) return; const rt = sc.rt; if (rt.disposed || current() !== rt) { end(sc); return; }
    walkers(sc, dt); if (sc.sat && rt.luluPose) seat(sc); if (sc.flames) for (const [i, f] of sc.flames.entries()) f.scale.y = 1.4 + Math.sin(rt.t * 9 + i * 2) * 0.25;
});
on("interior:enter", e => {
    const rt = current(); if (!e || e.id !== "shopsPizza" || !rt || !live() || party() || !rt.byId.server || !rt.byId.line2) return;
    const q = rt.byId.line2.home; FR.rt = rt;
    rt.hot({ id: "bigshotLine", x: Math.min(2.6, q.x + 0.85), z: q.z + 0.5, r: 1.0, label: L.end, enabled: () => live() && !FR.sc && !holy(), action: () => line(rt) });
});
export { line, price, deal };
