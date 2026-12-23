// features/coney/life.js — the people to know and the small secrets of Coney Island (ci/coney). Nothing here pays coins.
//   🐚 shells on the wet sand → the Zilber twins' sand castle grows with each one (hers, saved; her name's pink flag at the end)
//   🎩 the brown hat: Captain Murray saw it, a gull has it, on the rocks at the end of the beach → Bubbe's text
//   🎨 Mr. Oblonsky's easel shows the sea of this very hour; at sunset he paints her in, and she stays in
//   🌅 sitting at the end of the pier while the sun goes down (rested, once a day)
//   💬 the people on the benches talk to each other as she goes by · 📍 the pins · 👯 the clock is where friends meet
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { tone } from "../interiors/fx.js";
import { Parts, mats, seeded } from "./kit.js";
import { SEA, WALK, SPOTS, toWorld } from "./layout.js";
import { SWITCH, TOWN, SHELLS, HAT, SUNSET, OVERHEARD, PEOPLE, SAY } from "./data.js";
import { C, addPiece, coneyOn, here, herLocal, night, winter, solid, farOff } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const S = store("coney", { shells: 0, day: "", got: [], hat: 0, painted: 0, sunset: 0, met: {} });
const L = { M: null, shells: null, castle: null, step: -1, hat: null, canvas: null, tex: null, artK: "", sunT: 0, talkT: 8, root: null };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const lulu = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F && F.lulu; };
const say = (text, sec = 2.6) => { const p = lulu(); if (p) ctx.foot.say(p.obj, text, sec); };
const sunsetNow = () => (C.force.sunset != null ? C.force.sunset : (() => { const i = ctx.atmos && ctx.atmos.debug && ctx.atmos.info ? ctx.atmos.info() : null; return !!i && /sunset|golden|dusk/.test(String(i.phase)); })());
const CASTLE = { x: -21.5, z: 136 }, EASEL = { x: -83.4, z: 93.3 }, ROCK = { x: WALK.x1 + 3.2, z: 128 };

// ── 🐚 today's shells: ten places on the wet sand, the same for everyone that day; the ones she took are gone ──
function shellAt(i) { const d = today().split("-").reduce((a, b) => a * 37 + +b, 7), R = seeded(d * 31 + i * 977 + 1); R(); R(); return { x: -205 + i * 43 + R() * 26, z: SEA.z0 - 7 + R() * 5.5, r: R() * 6 }; }
const NS = 10;
const HUE = ["#F8BBD0", "#FFF3E0", "#FFCC80", "#E1BEE7", "#FFFFFF"];
function buildShells(root) {
    if (S.day !== today()) { S.day = today(); S.got = []; saveSoon(); }
    const g = new THREE.SphereGeometry(0.16, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = 1 + Math.cos(a * 9) * 0.07; p.setXYZ(i, p.getX(i) * r, p.getY(i) * 0.55, p.getZ(i) * r * 0.85); } g.computeVertexNormals();
    L.shells = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.35 }), NS); L.shells.name = "Coney_shells"; L.shells.frustumCulled = false; root.add(L.shells); placeShells();
}
const _o = new THREE.Object3D(), _c = new THREE.Color();
function placeShells() { for (let i = 0; i < NS; i++) { const q = shellAt(i); _o.position.set(q.x, 0.06, q.z); _o.rotation.set(0.15, q.r, 0); _o.scale.setScalar(S.got.includes(i) ? 0.0001 : 1.15); _o.updateMatrix(); L.shells.setMatrixAt(i, _o.matrix); L.shells.setColorAt(i, _c.set(HUE[i % 5])); } L.shells.instanceMatrix.needsUpdate = true; if (L.shells.instanceColor) L.shells.instanceColor.needsUpdate = true; }

// ── 🏰 the castle: a bigger one with every couple of shells ──
function buildCastle() {
    const n = Math.min(6, Math.floor(S.shells / SHELLS.need * 6)); if (n === L.step) return; L.step = n;
    if (L.castle) { L.castle.traverse(o => { if (o.geometry) o.geometry.dispose(); }); L.castle.removeFromParent(); }
    const g = L.castle = new THREE.Group(), P = new Parts(), A = "#DDC48F", B = "#CDB27A"; g.position.set(CASTLE.x, 0, CASTLE.z);
    P.cyl(1.0 + n * 0.12, 1.3 + n * 0.14, 0.25, 0, 0.12, 0, B, 14);
    const tower = (x, z, h, r) => { P.cyl(r, r * 1.15, h, x, 0.2 + h / 2, z, A, 9); for (let k = 0; k < 5; k++) { const a = k * 1.257; P.box(0.09, 0.1, 0.09, x + Math.cos(a) * r * 0.85, 0.25 + h, z + Math.sin(a) * r * 0.85, B); } };
    tower(0, 0, 0.35 + n * 0.17, 0.32); [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.6], [0.75, 0.6]].slice(0, n).forEach(([x, z], i) => { tower(x, z, 0.35 + n * 0.08, 0.2); P.sphere(0.07, x, 0.45, z + 0.22, HUE[i], { seg: 6 }); });
    if (n >= 4) for (const [x, z, w, d] of [[0, -0.55, 1.4, 0.13], [0, 0.6, 1.4, 0.13], [-0.75, 0, 0.13, 1.1], [0.75, 0, 0.13, 1.1]]) P.box(w, 0.34, d, x, 0.34, z, A);
    if (n >= 6) { P.cyl(0.015, 0.015, 0.9, 0, 1.95, 0, "#8D6E63", 5); P.box(0.5, 0.28, 0.02, 0.26, 2.22, 0, "#FF4FA3"); P.sphere(0.05, 0, 2.42, 0, "#FFD54F", { seg: 6 }); }
    P.build(g, L.M); L.root.add(g); g.updateMatrixWorld(true); farOff(g, CASTLE.x, CASTLE.z, 60);
}
// ── 🎨 the easel: a painting of the sea at this hour ──
function paintSea() {
    const k = `${sunsetNow() ? "s" : night() ? "n" : winter() ? "w" : "d"}${S.painted ? 1 : 0}`; if (k === L.artK) return; L.artK = k;
    const g = L.canvas.getContext("2d"), m = k[0], sky = { s: ["#5C3B78", "#E8655A", "#FFC46B"], n: ["#0C1433", "#1E2E5C", "#3B4C7A"], w: ["#8FA6B8", "#BCCBD3", "#E4DFD2"], d: ["#4BA3DE", "#93CFEF", "#F2EBD5"] }[m];
    const sg = g.createLinearGradient(0, 0, 0, 100); sky.forEach((c, i) => sg.addColorStop(i / 2, c)); g.fillStyle = sg; g.fillRect(0, 0, 256, 192);
    const R = seeded(5); const dab = (n, y0, y1, cols, w) => { for (let i = 0; i < n; i++) { g.globalAlpha = 0.5; g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(R() * 256 - 10, y0 + R() * (y1 - y0), w * (0.5 + R()), 3 + R() * 3); } g.globalAlpha = 1; };
    dab(120, 0, 95, sky, 30); if (m === "s") { g.fillStyle = "#FFF0B8"; g.beginPath(); g.arc(150, 86, 17, 0, 7); g.fill(); }
    g.fillStyle = { s: "#4A4B78", n: "#16244A", w: "#5E7F90", d: "#2B85B4" }[m]; g.fillRect(0, 95, 256, 56); dab(130, 96, 148, m === "s" ? ["#FFB066", "#6B5A92", "#E8655A"] : m === "n" ? ["#2C4274", "#8FA3CC", "#101C3C"] : ["#7FA9B8", "#CFE3E6", "#3F7088"], 24);
    g.fillStyle = m === "n" ? "#3C3A45" : "#DCC596"; g.fillRect(0, 150, 256, 42); dab(70, 151, 190, m === "n" ? ["#4A4752", "#302F3A"] : ["#EAD6AC", "#C9AE7B"], 22);
    if (S.painted) { g.fillStyle = "#4DD0E1"; g.fillRect(80, 142, 7, 10); g.fillStyle = "#1A237E"; g.beginPath(); g.moveTo(79, 152); g.lineTo(88, 152); g.lineTo(92, 164); g.lineTo(75, 164); g.fill(); g.fillStyle = "#FF6FB5"; g.beginPath(); g.arc(83.5, 138, 5.5, 0, 7); g.fill(); }
    L.tex.needsUpdate = true;
}
function build(root) {
    L.root = root; L.M = mats(); L.step = -1; L.artK = ""; L.sunT = 0;
    buildShells(root); buildCastle(); solid(CASTLE.x, CASTLE.z, 1.3, "castle");
    const P = new Parts();
    for (const s of [-0.4, 0.4]) P.box(0.05, 1.9, 0.05, EASEL.x + s, 0.93, EASEL.z, "#8D6E63", { rz: -s * 0.25 }); P.box(0.05, 1.7, 0.05, EASEL.x, 0.85, EASEL.z + 0.35, "#8D6E63", { rx: -0.32 }); P.box(1.2, 0.06, 0.12, EASEL.x, 0.88, EASEL.z - 0.06, "#6D4C41"); P.box(1.3, 1.0, 0.04, EASEL.x, 1.4, EASEL.z - 0.02, "#F5F0E6");
    P.box(0.4, 0.5, 0.3, EASEL.x + 1.0, 0.25, EASEL.z, "#5D4037"); for (let k = 0; k < 5; k++) P.cyl(0.03, 0.03, 0.1, EASEL.x + 0.86 + k * 0.07, 0.55, EASEL.z, ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#FFFFFF"][k], 6); solid(EASEL.x, EASEL.z, 0.6, "easel");
    for (const [dx, dz, r] of [[0, 0, 0.55], [0.7, 0.5, 0.7], [0.5, -0.7, 0.6]]) { const g = new THREE.IcosahedronGeometry(r, 0); g.translate(ROCK.x + dx, 0.15, ROCK.z + dz); P.add(g, "#75726C"); }
    P.build(root, L.M);
    L.canvas = document.createElement("canvas"); L.canvas.width = 256; L.canvas.height = 192; L.tex = new THREE.CanvasTexture(L.canvas); L.tex.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ map: L.tex, roughness: 0.6 })); pm.rotation.y = Math.PI; pm.position.set(EASEL.x, 1.4, EASEL.z - 0.045); pm.name = "Coney_painting"; root.add(pm); farOff(pm, EASEL.x, EASEL.z, 45); paintSea();
    // Zaidy's hat, on the rocks at the far end (until she finds it)
    if (!S.hat) { const H = new Parts(); H.cyl(0.26, 0.26, 0.03, 0, 0.02, 0, "#6D4327", 14); H.cyl(0.14, 0.165, 0.17, 0, 0.11, 0, "#7A4D2E", 12); H.cyl(0.168, 0.168, 0.035, 0, 0.055, 0, "#3E2723", 12); L.hat = new THREE.Group(); H.build(L.hat, L.M); L.hat.position.set(ROCK.x, 0.62, ROCK.z); L.hat.rotation.z = 0.2; root.add(L.hat); farOff(L.hat, ROCK.x, ROCK.z, 60); }
}
/** Lines between the people who sit about (their places come from the benches with someone on them). */
const _a = new THREE.Object3D();
function tick(dt, t, p) {
    if ((L.slow = (L.slow || 0) - dt) < 0) { L.slow = 2; paintSea(); }
    if (!p) return;
    if (L.shells) L.shells.visible = p.z > WALK.z1 - 2;          // (nobody sees a shell from the boards)
    if ((L.talkT -= dt) < 0) {
        L.talkT = 14 + Math.random() * 12;
        const b = ctx.coney.debug.sitters.filter(q => Math.abs(q.x - p.x) < 9 && Math.abs(q.z - p.z) < 9);
        if (b.length && !ctx.dialogOpen) { const q = pick(b), w = toWorld(q.x, q.z); _a.position.set(w.x, 0.1, w.z); _a.updateMatrixWorld(true); ctx.foot.say(_a, pick(OVERHEARD.any.concat(night() ? OVERHEARD.night : [], winter() ? OVERHEARD.winter : OVERHEARD.summer)), 2.8); }
    }
    // (the street's own first goal + small talk are about finding a car: nobody has one here — hers are about here)
    const F = ctx.foot.debug.F;
    if (F) { if (/car/i.test(F.goal || "")) F.goal = ""; if (F.chatT < 0.5) { F.chatT = 26 + Math.random() * 20; if (!ctx.dialogOpen && ctx.state === "footRun") say(pick(SAY.stroll.concat(winter() ? SAY.strollCold : [], night() ? SAY.strollNight : [])), 2.6); } }
    // the sunset from the end of the pier: sat there half a minute while it goes down
    const sit = ctx.useit && ctx.useit.sitting;
    if (sit && p.z > 200 && sunsetNow()) {
        const was = L.sunT; L.sunT += dt;
        if (was < 2 && L.sunT >= 2) say(SUNSET.at, 3);
        if (was < 24 && L.sunT >= 24) { say(SUNSET.after, 3); S.sunset++; saveSoon(); emit("coney:sunset", {}); emit("stat", { id: "coneySunsets", n: 1 }); if (ctx.perks && ctx.perks.once && ctx.perks.once("coneySunset")) ctx.perks.give("rested", { mins: 60, from: "a sunset on the pier" }); }
    } else if (!sit) L.sunT = 0;
}
addPiece("life", root => { build(root); return { tick, dispose() { Object.assign(L, { M: null, shells: null, castle: null, hat: null, canvas: null, tex: null, root: null, step: -1 }); } }; });

// ── ✋ a shell · the hat ──
let spot = null;
function find() {
    spot = null; const p = L.root && herLocal(); if (!p) return null;
    if (L.hat && Math.hypot(p.x - ROCK.x, p.z - ROCK.z) < 3.4) { spot = { hat: true }; return toWorld(p.x, p.z); }
    if (p.z < SEA.z0 - 10) return null;
    for (let i = 0; i < NS; i++) { if (S.got.includes(i)) continue; const q = shellAt(i); if (Math.hypot(q.x - p.x, q.z - p.z) < 1.8) { spot = { i }; return toWorld(q.x, q.z); } }
    return null;
}
function take() {
    const s = spot, P = lulu(); if (!s) return; if (P && P.act) { try { P.act("reach"); } catch (e) { /* */ } }
    tone(880, 0.1, "sine", 0.06, 1320);
    if (s.hat) { S.hat = 1; saveSoon(); if (L.hat) { L.hat.removeFromParent(); L.hat = null; } say(HAT.find, 3); emit("coney:hat", {}); emit("stat", { id: "coneyHat", n: 1 }); setTimeout(() => { try { ctx.phone.text({ from: "BUBBE", emoji: "👵", msg: HAT.bubbe, dur: 6 }); } catch (e) { /* no phone */ } }, 5000); return; }
    S.got.push(s.i); S.shells++; saveSoon(); placeShells(); buildCastle(); say(S.shells === SHELLS.need ? "That's the last one they needed! The twins are going to FLIP." : pick(SHELLS.found), 2.2); emit("coney:shell", { n: S.shells }); emit("stat", { id: "coneyShells", n: 1 });
}
on("boot", () => {
    if (!SWITCH.on) return;
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "coneyFind", r: 3.6, pos: find, label: () => (spot && spot.hat ? "PICK UP THE HAT" : "🐚 PICK UP THE SHELL"), act: take });
    const T = ctx.town; if (!T || !T.talkHook) return;
    const speak = (r, text) => { ctx.foot.say(r.p.obj, text, 3.6); return true; };
    const first = (id) => { const f = !S.met[id]; S.met[id] = 1; saveSoon(); return f; };
    T.talkHook(TOWN, "twins", { act(r) { if (first("twins")) return false; const n = S.shells; if (n >= SHELLS.need) return Math.random() < 0.6 ? speak(r, PEOPLE.twins.done) : false; if (n > 0 && Math.random() < 0.7) return speak(r, PEOPLE.twins.more.replace("{n}", n).replace("{left}", SHELLS.need - n)); return false; } });
    T.talkHook(TOWN, "murray", { act(r) { const f = first("murray"); return !S.hat && !f && Math.random() < 0.65 ? speak(r, PEOPLE.murray.hat) : false; } });
    T.talkHook(TOWN, "oblonsky", { act(r) { first("oblonsky"); if (!sunsetNow() || S.painted) return false; S.painted = 1; saveSoon(); L.artK = ""; paintSea(); emit("coney:painted", {}); return speak(r, PEOPLE.oblonsky.sunset); } });
});
// ── 📍 the Map: the way there (Kings Hwy, in Midwood) + the places once she's here ──
on("boot", () => {
    const P = ctx.pins; if (!SWITCH.on || !P || !P.add) return;
    P.add({ id: "midwood:coneyQ", name: "The Q to Coney Island", icon: "🎡", cat: "town", town: "midwood", local: [49.2, -127], group: "midwood", sub: "from Kings Hwy station, all the way to the last stop", essential: true, hidden: () => !coneyOn() || here() });
    for (const [id, name, icon, s, sub] of [["clock", "The clock", "🕰️", "meet", "where everybody meets"], ["stand", "Bun Intended", "🌭", { x: 21, z: 74 }, "kosher franks, knishes"], ["pier", "The pier", "🎣", "pier", "the best seat for the sunset"], ["q", "The Q home", "🚇", { x: 0, z: -9 }, "back to Kings Hwy"]])
        P.add({ id: "coney:" + id, name, icon, cat: "town", town: TOWN, local: [(SPOTS[s] || s).x, (SPOTS[s] || s).z], sub, essential: true, hidden: () => !here() });
});
Object.assign(ctx.coney.debug, { life: L, save: S, shellAt, find: ctx.coney.debug.find, take, sunsetNow, findSpot: find, sitters: [], CASTLE, EASEL, ROCK });
