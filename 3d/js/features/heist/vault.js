// features/heist/vault.js — 🔓 THE VAULT, BY HAND: a dial she turns and listens to, a door that takes both hands (and only goes quietly while
// the guard snores), a room behind it with shelves. play.js runs the job and says what it costs; here is only what her hands do.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble, glyph } from "../../input.js";
import { Kit } from "../decor/props.js";
import { prop } from "./common.js";
import { tone, noise } from "../interiors/fx.js";
import { VAULT, apart } from "./playrules.js";
import { W } from "./playdata.js";

const N = VAULT.numbers, TAU = Math.PI * 2, DIAL = { x: 5.32, y: 1.55, z: -4.335, r: 0.33 }, HOLE = { x: 4.6, y: 1.85, r: 1.33, z: -4.6 };
const canvas = (rt, w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/** The dial on the door + what's behind it, made the first time somebody looks closely. → { dial, face, bulbs, halo, room, bags } */
export function fitVault(rt) {
    const d = rt.data; if (d.fit) return d.fit;
    const F = d.fit = {}, own = x => rt.own(x);
    // the dial
    const g = F.dial = new THREE.Group(); g.position.set(DIAL.x, DIAL.y, DIAL.z);
    const plate = new THREE.Mesh(own(new THREE.CylinderGeometry(DIAL.r * 1.2, DIAL.r * 1.28, 0.05, 40)), own(new THREE.MeshStandardMaterial({ color: "#C9A646", roughness: 0.35, metalness: 0.6 }))); plate.rotation.x = Math.PI / 2;
    F.marks = []; F.paint = (c, w) => {
        c.clearRect(0, 0, w, w); c.translate(w / 2, w / 2); c.beginPath(); c.arc(0, 0, w * 0.495, 0, TAU); c.fillStyle = "#14181C"; c.fill();
        for (let i = 0; i < N; i++) { const a = i / N * TAU, big = i % 5 === 0, mine = F.marks.includes(i); c.save(); c.rotate(a); if (mine) { c.fillStyle = "#FF4F9A"; c.beginPath(); c.arc(0, -w * 0.385, w * 0.075, 0, TAU); c.fill(); }
            c.fillStyle = big || mine ? "#FFF3D6" : "#A9B2B8"; c.fillRect(-w * (big ? 0.007 : 0.004), -w * 0.485, w * (big ? 0.014 : 0.008), w * (big ? 0.05 : 0.032));
            if (big || mine) { c.font = `800 ${w * (mine ? 0.095 : 0.078)}px Fredoka, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i), 0, -w * 0.382); } c.restore(); }
        c.beginPath(); c.arc(0, 0, w * 0.22, 0, TAU); c.fillStyle = "#D9B65A"; c.fill(); c.beginPath(); c.arc(0, 0, w * 0.17, 0, TAU); c.fillStyle = "#B8923B"; c.fill(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.fillStyle = "#8C6B22"; c.fillRect(-w * 0.008, -w * 0.215, w * 0.016, w * 0.045); c.restore(); }
        c.setTransform(1, 0, 0, 1, 0, 0);
    };
    F.tex = canvas(rt, 512, 512, F.paint); F.repaint = () => { F.paint(F.tex.image.getContext("2d"), 512); F.tex.needsUpdate = true; };
    F.face = new THREE.Mesh(own(new THREE.CircleGeometry(DIAL.r, 48)), own(new THREE.MeshStandardMaterial({ map: F.tex, roughness: 0.5 }))); F.face.position.z = 0.034;
    F.halo = new THREE.Mesh(own(new THREE.RingGeometry(DIAL.r * 1.04, DIAL.r * 1.19, 48)), own(new THREE.MeshBasicMaterial({ color: "#FFE082", transparent: true, opacity: 0, depthWrite: false }))); F.halo.position.z = 0.036;
    const tip = new THREE.Mesh(own(new THREE.CircleGeometry(0.05, 3)), own(new THREE.MeshBasicMaterial({ color: "#FF5252" }))); tip.rotation.z = -Math.PI / 2; tip.position.set(0, DIAL.r * 1.1, 0.045);
    F.bulbs = [-1, 0, 1].map(i => { const b = new THREE.Mesh(own(new THREE.SphereGeometry(0.035, 12, 8)), own(new THREE.MeshBasicMaterial({ color: "#5A2020" }))); b.position.set(i * 0.12, DIAL.r * 1.2 + 0.11, 0.02); return b; });
    g.add(plate, F.face, F.halo, tip, ...F.bulbs); rt.add(g);
    if (d.vault) d.vault.attach(g);
    // the room behind: painted first and capped, so it is only ever seen through the round hole (no hole has to be cut in the wall)
    const K = new Kit(), room = F.room = new THREE.Group(), box = (w, h, dd, c, x, y, z) => K.box(w, h, dd, c, x, y, z);
    box(3.0, 0.08, 1.7, "#8B7A5E", 4.6, 0.56, -5.45); box(2.4, 0.42, 0.7, "#5D4037", 4.6, 0.75, -4.98); box(3.0, 3.0, 0.06, "#C9B78F", 4.6, 1.9, -6.3); box(0.06, 3.0, 1.7, "#B09C73", 3.15, 1.9, -5.45); box(0.06, 3.0, 1.7, "#B09C73", 6.05, 1.9, -5.45); box(3.0, 0.06, 1.7, "#EADBB4", 4.6, 3.2, -5.45);
    for (const y of [1.32, 2.0, 2.66]) box(2.8, 0.06, 0.5, "#6D4C41", 4.6, y, -6.0);
    for (let i = 0; i < 9; i++) box(0.24, 0.15 + (i % 3) * 0.06, 0.3, ["#69A96B", "#7DB87A", "#5C9A62"][i % 3], 3.5 + i * 0.27, 1.45 + (i % 3) * 0.03, -5.98);
    for (let i = 0; i < 6; i++) box(0.3, 0.2, 0.32, ["#E8C15A", "#D9AE3F"][i % 2], 3.65 + i * 0.38, 2.14, -5.98);
    for (let i = 0; i < 4; i++) box(0.05, 0.62, 0.05, ["#C62828", "#1565C0", "#2E7D32", "#6A1B9A"][i], 3.9 + i * 0.4, 3.0, -5.9);
    const shelf = K.build("VaultRoom"); shelf.traverse(o => { if (o.isMesh) own(o.geometry); }); room.add(shelf);
    const sign = (t, y) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(0.95, 0.15)), own(new THREE.MeshBasicMaterial({ map: canvas(rt, 384, 60, (c, w, h) => { c.fillStyle = "#2B1B10"; c.fillRect(0, 0, w, h); c.fillStyle = "#FFD54F"; c.font = "800 40px Fredoka, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, w / 2, h / 2 + 2); }) }))); m.position.set(4.6, y, -5.73); room.add(m); };
    sign("MONEY", 1.3); sign("OTHER MONEY", 1.98); sign("UMBRELLAS", 2.64);
    F.bags = [4.02, 4.6, 5.18].map((x, i) => { const b = prop("MoneyBag"); b.scale.setScalar(1.25); b.position.set(0, 0, 0); b.rotation.y = i - 1; b.updateMatrixWorld(true); const y0 = new THREE.Box3().setFromObject(b).min.y; b.position.set(x, 0.96 - y0, -4.9 - (i === 1 ? 0.14 : 0)); room.add(b); return b; });
    room.traverse(o => { if (o.isMesh) { o.renderOrder = -20; o.castShadow = false; o.frustumCulled = false; } });
    const cap = new THREE.Mesh(own(new THREE.CircleGeometry(HOLE.r, 48)), own(new THREE.MeshBasicMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth }))); cap.position.set(HOLE.x, HOLE.y, HOLE.z); cap.renderOrder = -19; room.add(cap);
    room.visible = false; rt.add(room);
    return F;
}
/** The bags on the sill (how many are left), the bulbs, the marks. */
export function showVault(rt, { left = 3, found = 0, marks = [] } = {}) {
    const F = fitVault(rt); F.bags.forEach((b, i) => { b.visible = i < left; });
    F.bulbs.forEach((b, i) => b.material.color.set(i < found ? "#7CFF9B" : "#5A2020"));
    if (marks.join() !== F.marks.join()) { F.marks = marks.slice(); F.repaint(); }
}
export const stand = { dial: { x: 4.72, z: -3.62, ry: Math.PI - 0.55 }, pull: { x: 5.35, z: -3.5, ry: Math.PI + 0.25 } };
const place = (rt, p) => { rt.vel.set(0, 0, 0); const o = rt.lulu.obj; o.position.x = p.x; o.position.z = p.z; o.rotation.y = p.ry; };

/** 🔓 Turn it and listen. st = { combo, found, at } is the job's (she can step away and come back). → true when all three are in. */
export function dial(rt, st, film, hooks = {}) {
    const F = fitVault(rt), H = { x: DIAL.x, y: DIAL.y, z: DIAL.z + 0.06, w: 0.95, lean: 0.1 }; let hint = "", v = 0, still = 0, drag = null, dv = 0, ring = 0, wait = 0.25; st.at = st.at || 0;
    const target = () => st.combo[st.found];
    // (a finger or the mouse on the picture: round the dial or straight across, both turn it)
    const dn = e => { if (e.target && e.target.closest && e.target.closest("button, #stickZone")) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    const mv = e => { if (!drag || e.pointerId !== drag.id) return; const p = V.copy(rt.set.camera.position), c = F.dial.getWorldPosition(p).project(rt.set.camera), cx = (c.x + 1) / 2 * innerWidth, cy = (1 - c.y) / 2 * innerHeight, R = Math.max(60, Math.min(innerWidth, innerHeight) * 0.16), rx = drag.x - cx, ry = drag.y - cy, l = Math.hypot(rx, ry), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        dv += l > 14 && l < R * 1.5 ? -(rx * dy - ry * dx) / (l * l) / TAU * N : -dx / 13; drag.x = e.clientX; drag.y = e.clientY; };
    const upf = e => { if (drag && e.pointerId === drag.id) drag = null; };
    return rt.runMode({
        orbit: true, finger: true, up: "STEP AWAY", prompt: () => "", id: "bankDial",
        start() { place(rt, stand.dial); hint = input.device === "touch" ? W.vault.drag : `${glyph("move")} ${W.vault.stick}`; if (ctx.G) ctx.G.hint = hint; document.addEventListener("pointerdown", dn, true); document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", upf, true); document.addEventListener("pointercancel", upf, true);
            film.shot((r, tall) => tall ? { eye: [5.85, 1.95, -1.6], look: [4.98, 1.72, -4.3], fov: 50 } : { eye: [6.25, 1.85, -2.35], look: [4.95, 1.5, -4.3], fov: 46 }, { inS: 0.5 }); },
        update(r, dt, In) {
            place(rt, stand.dial); rt.lulu.hand = H; if (In.back || rt.kick) return true;
            if (rt.dialTest != null) { v = 0; dv += Math.sign(((rt.dialTest - st.at + N * 1.5) % N) - N / 2) * Math.min(dt * 14, apart(rt.dialTest, st.at)); }
            const x = Math.abs(input.moveX) > 0.03 ? input.moveX : 0, was = st.at;
            v += (x * VAULT.spin * (0.5 + 0.5 * Math.abs(x)) - v) * Math.min(1, dt * (x ? 3.2 : 14)); let step = v * dt + dv; if (Math.abs(dv) > 0) dv = 0;
            st.at += step; if (!x && !drag && rt.dialTest == null) st.at += (Math.round(st.at) - st.at) * Math.min(1, dt * 12);
            const n0 = Math.floor(was + 0.5), n1 = Math.floor(st.at + 0.5), off = apart(st.at, target()), near = Math.max(0, 1 - off / VAULT.near);
            if (n0 !== n1) { tone(620 + near * 620, 0.028 + near * 0.02, "square", 0.018 + near * 0.05); if (off < 0.75) { tone(240, 0.09, "triangle", 0.13); buzz(0.5, 60); } }
            H.x = DIAL.x + Math.sin(st.at / N * TAU) * 0.13; H.y = DIAL.y + Math.cos(st.at / N * TAU) * 0.13;
            F.face.rotation.z = st.at / N * TAU; ring += (near - ring) * Math.min(1, dt * 10); F.halo.material.opacity = ring * (0.55 + 0.35 * Math.sin(rt.t * (6 + ring * 12))); F.halo.material.color.set(off < 0.5 ? "#7CFF9B" : "#FFE082");
            wait -= dt; still = off < 0.45 && Math.abs(step) < dt * 1.6 && wait <= 0 ? still + dt : 0;
            if (still > VAULT.hold) { still = 0; wait = 0.35; st.found++; tone(150, 0.16, "square", 0.1); tone(75, 0.22, "triangle", 0.2, 0, 0.05); buzz(0.9, 160); F.bulbs.forEach((b, i) => b.material.color.set(i < st.found ? "#7CFF9B" : "#5A2020")); if (hooks.clunk) hooks.clunk(st.found); }
            return st.found >= 3;
        },
        stop() { document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", upf, true); document.removeEventListener("pointercancel", upf, true); F.halo.material.opacity = 0; rt.lulu.hand = null; film.cut(); if (ctx.G && ctx.G.hint === hint) ctx.G.hint = ""; },
    }).then(() => st.found >= 3);
}
const V = new THREE.Vector3();
const buzz = (s, ms) => { try { rumble(s, s * 0.6, ms); } catch (e) { /* no pad */ } };

/** A phone held upright is a narrow picture: looking halfway between her and the vault, so both are always in it. */
export function withHer(rt) {
    const L = rt.lulu.obj.position, ex = 5.95, ez = 0.35, a = Math.atan2(L.x - ex, L.z - ez), b = Math.atan2(HOLE.x - ex, HOLE.z - ez), m = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * 0.45;
    return { eye: [ex, 2.05, ez], look: [ex + Math.sin(m) * 3, 1.3, ez + Math.cos(m) * 3], fov: 76 };
}
/** 💪 Both hands on the wheel. st.pull 0 … 1. quiet() → would a pull be covered right now (he snores / he isn't near / he's helping)? noisy(dt): it wasn't. */
export function pull(rt, st, film, { quiet, noisy, free }) {
    const d = rt.data, H = { x: 5.0, y: 1.5, z: -4.2, w: 1, lean: -0.22 }; let held = false, gr = 0; st.pull = st.pull || 0; fitVault(rt).room.visible = true;
    const dn = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) held = true; }, upf = () => { held = false; };
    return rt.runMode({
        orbit: true, up: "LET GO", prompt: () => (free() ? W.vault.holdFree : quiet() ? W.vault.now : W.vault.wait), id: "bankPull", tap: false,
        start() { place(rt, stand.pull); document.addEventListener("pointerdown", dn, true); document.addEventListener("pointerup", upf, true); document.addEventListener("pointercancel", upf, true);
            film.shot((r, tall) => tall ? withHer(r) : { eye: [6.9, 1.8, -0.7], look: [3.3, 1.3, -3.7], fov: 52 }, { inS: 0.5 }); },
        update(r, dt, In) {
            if (In.back || rt.kick) return true;
            const on = held || input.interactHeld || !!rt.pullTest && (rt.pullTest === "any" || quiet()), a = st.pull; if (on) { st.pull = Math.min(1, st.pull + dt / VAULT.pull); if (!quiet()) noisy(dt); gr -= dt; if (gr <= 0) { gr = 0.16; tone(70 + Math.random() * 40 + a * 40, 0.2, "sawtooth", quiet() ? 0.025 : 0.06); } }
            const k = st.pull, e = k * k * (3 - 2 * k); d.doorTo = -1.62 * e; if (d.wheel) d.wheel.rotation.z = -Math.min(1, k * 4) * 2.4;
            // (she walks backwards with it: her feet follow the edge of the door)
            const t = d.doorTo, ex = 3.25 + Math.cos(t) * 2.0, ez = -4.55 - Math.sin(t) * 2.0; place(rt, { x: Math.min(6.3, ex + 0.35 + e * 0.45), z: Math.min(-1.6, ez + 0.85), ry: Math.PI + 0.25 + e * 0.75 });
            H.x = ex - 0.1; H.z = ez + 0.16; H.lean = on ? -0.3 : -0.05; rt.lulu.hand = H; if (on && !free()) d.strain = 1; else d.strain = 0;
            return st.pull >= 1;
        },
        stop() { document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointerup", upf, true); document.removeEventListener("pointercancel", upf, true); rt.lulu.hand = null; d.strain = 0; if (st.pull < 1) film.cut(); else noise(0.5, 0.06, 300); },
    }).then(() => st.pull >= 1);
}
export const vaultDebug = { DIAL, HOLE, N };
