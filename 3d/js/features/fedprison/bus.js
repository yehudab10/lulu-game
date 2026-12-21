// features/fedprison/bus.js — "fedBus": the marshals' bus from the courthouse to Shlufy Pines (a skippable ~9 s scene on a
// code-built set: a pine road, the camp's fence + two towers + the gate sliding open, the white bus with its stripe). Then
// the camp (camp.js) — the first time through the search arch at the gate. A reload mid-sentence comes back through here
// too (data.resume: no ride, just the sign) and straight inside.
import * as THREE from "three";
import { ctx, registerState, setState, css } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import * as A from "../../audio.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { NAME, LINES } from "./data.js";
import { T, note } from "./state.js";

css("fedprisonBus", `
#fpCap { position: fixed; left: 50%; bottom: max(14%, 70px); transform: translateX(-50%); z-index: 30; pointer-events: none;
  background: rgba(38,50,56,.88); color: #fff; border-radius: 18px; padding: 10px 20px; text-align: center; max-width: min(620px, 88vw);
  font-weight: 700; font-size: 18px; opacity: 0; transition: opacity .5s; }
#fpCap.on { opacity: 1; } #fpCap small { display: block; color: #FFE082; font-size: 14px; font-weight: 600; margin-top: 2px; }
@media (max-width: 560px) { #fpCap { font-size: 15px; } #fpCap small { font-size: 12px; } }
body.tv #fpCap { font-size: 28px; } body.tv #fpCap small { font-size: 21px; }
`);
let capEl = null;
function caption(big, small = "") {
    if (!capEl) { capEl = document.createElement("div"); capEl.id = "fpCap"; document.body.appendChild(capEl); }
    if (!big) { capEl.classList.remove("on"); return; }
    capEl.innerHTML = `${big}${small ? `<small>${small}</small>` : ""}`;
    capEl.classList.add("on");
}

let B = null;
function buildSet() {
    const set = makeSet({ light: "day", sky: "#bfe3f5", fog: [40, 140], ground: "#7cb342" });
    const own = o => set.own ? set.own(o) : o;
    const M = c => own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
    const box = (c, x0, x1, y0, y1, z0, z1, parent = set.scene) => { const m = new THREE.Mesh(own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), typeof c === "string" ? M(c) : c); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    // the road: asphalt + a dashed line, running along −x → +x to the gate at x = 40
    box("#455a64", -120, 60, 0, 0.02, -3.5, 3.5);
    for (let x = -118; x < 38; x += 6) box("#fff8e1", x, x + 3, 0.02, 0.03, -0.08, 0.08);
    // the pines: one instanced cone + trunk (cheap on phones)
    const cone = own(new THREE.ConeGeometry(1.6, 5, 7)), trunk = own(new THREE.CylinderGeometry(0.2, 0.25, 1.4, 5));
    const N = 90, ic = new THREE.InstancedMesh(cone, M("#2e7d32"), N), it = new THREE.InstancedMesh(trunk, M("#6d4c41"), N), mx = new THREE.Matrix4();
    let a = 12345;
    const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < N; i++) {
        const x = -120 + rnd() * 150, side = rnd() < 0.5 ? -1 : 1, z = side < 0 ? -(7 + rnd() * 30) : 22 + rnd() * 18, s = 0.8 + rnd() * 0.7;   // (the camera rides the +z side: no pine in its lens)
        mx.makeScale(s, s, s).setPosition(x, 1.4 * s + 2.5 * s, z); ic.setMatrixAt(i, mx);
        mx.makeScale(s, s, s).setPosition(x, 0.7 * s, z); it.setMatrixAt(i, mx);
    }
    ic.castShadow = true; set.scene.add(ic, it);
    // the camp: a long fence with razor wire, two towers, the gate, the building with its sign
    const steel = M("#90a4ae");
    for (const side of [-1, 1]) {
        box(steel, 40, 40.2, 0, 3.2, side * 4, side * 30);
        for (let z = 4; z < 30; z += 3) box("#78909c", 39.9, 40.3, 0, 3.4, side * z - 0.05, side * z + 0.05);
        const tw = new THREE.Group(); tw.position.set(41.5, 0, side * 10); set.scene.add(tw);
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box("#607d8b", dx - 0.1, dx + 0.1, 0, 6, dz - 0.1, dz + 0.1, tw);
        box("#eceff1", -1.4, 1.4, 6, 8, -1.4, 1.4, tw); box("#263238", -1.45, 1.45, 6.8, 7.6, -1.45, 1.45, tw); box("#5c6f86", -1.7, 1.7, 8, 8.3, -1.7, 1.7, tw);
    }
    B = { set };
    B.gate = box(steel, 40, 40.15, 0, 3, -4, 4);
    box("#e8e1d2", 48, 70, 0, 7, -14, 14); box("#5c6f86", 47.9, 70.1, 6.6, 7.2, -14.1, 14.1);
    const sg = canvasPlane(set, 9, 2.4, (g, w, h) => { g.fillStyle = "#1b5e20"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = h * 0.05; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); drawLines(g, NAME.sign, w / 2, h / 2, h * 0.3, "#ffffff"); }, { px: 512 });
    sg.mesh.position.set(47.85, 4.6, 0); sg.mesh.rotation.y = -Math.PI / 2; set.scene.add(sg.mesh);
    // the bus: a white body, a blue stripe, dark barred windows, six wheels, "MARSHALS" on its side
    const bus = new THREE.Group(); set.scene.add(bus); B.bus = bus;
    box("#f5f5f5", -5.5, 5.5, 0.6, 3.4, -1.25, 1.25, bus); box("#1565c0", -5.5, 5.5, 1.3, 1.6, -1.27, 1.27, bus);
    box("#263238", -4.6, 4.0, 2.0, 2.9, -1.28, 1.28, bus); box("#263238", 5.45, 5.55, 1.9, 3.0, -1.0, 1.0, bus);
    for (let x = -4.4; x < 4.0; x += 0.35) box("#cfd8dc", x - 0.03, x + 0.03, 2.0, 2.9, -1.3, 1.3, bus);
    const wheel = own(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14)), wm = M("#212121");
    B.wheels = [];
    for (const x of [-3.8, -2.6, 3.6]) for (const z of [-1.2, 1.2]) { const w = new THREE.Mesh(wheel, wm); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, z); bus.add(w); B.wheels.push(w); }
    for (const z of [-1.29, 1.29]) {
        const lab = canvasPlane(set, 4.2, 0.55, (g, w, h) => { g.clearRect(0, 0, w, h); drawLines(g, "MARSHALS", w / 2, h / 2, h * 0.7, "#1565c0"); }, { px: 256 });
        lab.mesh.material.transparent = true; lab.mesh.position.set(0.2, 1.0, z * 1.001); lab.mesh.rotation.y = z > 0 ? 0 : Math.PI; bus.add(lab.mesh);
    }
    box("#fff59d", 5.5, 5.58, 0.9, 1.2, -1.0, -0.6, bus); box("#fff59d", 5.5, 5.58, 0.9, 1.2, 0.6, 1.0, bus);
    return B;
}

let st = null;
registerState("fedBus", {
    hud: false, touch: false, pausable: true, world: false,
    skip: () => !!st && !st.resume,
    enter(data = {}) {
        if (!B) buildSet();
        st = { t: 0, resume: !!data.resume, gone: false };
        B.set.show();
        if (ctx.atmos && ctx.atmos.dress) { try { ctx.atmos.dress(B.set, { lamps: [] }); } catch (e) { /* */ } }
        B.bus.position.set(-60, 0, -1.6); B.gate.position.z = 0;
        A.setMusic("../prison.mp3");
        const t = T();
        if (st.resume) caption(`🏛️ ${NAME.full}`, t ? `Day ${t.day} · back inside` : "");
        else { caption("🚌 " + LINES.judge[0], "The marshals' bus"); tone(220, 0.5, "sawtooth", 0.05, 180); }
        note("bus", { resume: st.resume });
    },
    exit() { caption(""); if (B) B.set.hide(); st = null; },
    onSkip() { if (st) st.t = 99; },
    update(dt) {
        if (!st) return;
        st.t += dt;
        const t = st.t, cam = B.set.camera, bus = B.bus;
        if (st.resume) { cam.position.set(30, 4, 14); cam.lookAt(48, 4, 0); if (t > 1.6) go(); return; }
        // the bus rolls up the road to the gate, slows, the gate slides, it rolls in
        const x = t < 6 ? -60 + 96 * (1 - Math.pow(1 - t / 6, 2)) : 36 + Math.max(0, t - 7) * 6;
        bus.position.x = x;
        for (const w of B.wheels) w.rotation.y += dt * 4;
        if (t > 5.6) B.gate.position.z = Math.min(8, (t - 5.6) * 6);
        if (t < 3.2) { cam.position.set(x + 9, 3.2, 9); cam.lookAt(x, 1.8, 0); }
        else if (t < 3.3 && !st.c2) { st.c2 = true; caption("🚌 " + LINES.bus[Math.random() < 0.5 ? 0 : 1], NAME.nick); }
        else { cam.position.set(26, 5.5, 12); cam.lookAt(Math.min(44, x + 4), 3, 0); }
        if (t > 6.2 && !st.c3) { st.c3 = true; caption(`🏛️ ${NAME.full}`, `"${NAME.nick}" · a real bed · no early checkout`); tone(1320, 0.12, "square", 0.04); }
        if (t > 9.2) go();
    },
});
function go() {
    if (!st || st.gone) return;
    st.gone = true;
    const cb = () => {};
    const it = ctx.interiors && ctx.interiors.fedprison;
    if (!it) { console.warn("[fedprison] no camp room"); return; }
    it.enter({ exit: cb, from: "fedprison" });
}
export const busDebug = { get st() { return st; }, get B() { return B; } };
