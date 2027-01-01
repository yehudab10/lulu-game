// features/athome/toldcall.js — "LOBBY." (chapter 7, 7.8 A; docs/next/home/cold.md): it rings down there for quite a long time; four lines; he puts the receiver down without hanging up, and goes to the iron cupboard.
//     const C = await call(S, { wide, low })      S: told.js · await C.plays() · C.dispose()
// The lobby's the one from chapter 1 (apartments/parts.js), at night. Upstairs is the round room, only as much of it as one sees behind her.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import * as NB from "../fivemin/neighbors.js";
import { makeSet } from "../../core/sets.js";
import { Bag } from "../fivemin/guests.js";
import { hand } from "../fivemin/upstairs.js";
import { buildLobby } from "../apartments/parts.js";
import { fullroom, needEmpty, BACK, HOW, stood } from "./fullroom.js";
import { places } from "./clearatable.js";
import { bigBoard } from "./board.js";
import { V3 } from "./walkin.js";
const { sin, cos, PI } = Math, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, BLUE = "#8fc4bc";
export const needCall = () => Promise.all([needEmpty(), NB.luluReady(), PP.ready("kaminer")]);
/** where the telephone stands on his desk · the cupboard, on the wall behind it */
const TEL = [4.98, 1.128, -1.78], IRON = [3.12, 1.25, -3.93];
export const receiver = () => new Bag().rod([0, -0.085, 0.018], [0, 0.085, 0.018], 0.014, BLUE, 7).ball(0.030, 0.026, 0.026, BLUE, 0, 0.092, 0, 8).ball(0.030, 0.026, 0.026, BLUE, 0, -0.092, 0, 8);
export async function call(S, { wide, low }) {
    const mine = []; const own = x => { mine.push(x); return x; }, done = (b, n, to) => { const m = b.done(n); own(m.geometry); m.castShadow = !low; to.add(m); return m; };
    // ── the lobby
    const s = makeSet({ light: "indoor", shadows: !low, sky: "#141a30" }), hall = buildLobby(own); s.add(hall.g); s.keyLevel = 0.2; s.hemi.color.set("#ffe9cc"); s.hemi.groundColor.set("#6a5648"); s.hemi.intensity = 0.85; s.sun.intensity = 0; const lamp = new THREE.PointLight("#ffd9a0", 3.6, 9, 1.4), over = new THREE.PointLight("#ffe2b8", 3.6, 14, 1.4); lamp.position.set(5.3, 1.72, -1.5); over.position.set(2.2, 2.7, -1.4); s.scene.add(lamp, over);
    const K = S.person("kaminer", PP.kaminer(), s); K.put(4.6, -2.33, 0); K.pose("desk", 0); K.f.feel("flat");
    const tel = new THREE.Group(); tel.position.set(...TEL); tel.rotation.y = PI + 0.25; s.scene.add(tel); done(new Bag().box(0.19, 0.055, 0.17, BLUE, 0, 0.03, 0).box(0.15, 0.05, 0.10, "#79b0a8", 0, 0.075, -0.02).cyl(0.055, 0.055, 0.014, "#f3efe4", 0, 0.068, 0.045, 0.5, 0, 0, 16).box(0.02, 0.035, 0.05, BLUE, -0.055, 0.115, -0.02).box(0.02, 0.035, 0.05, BLUE, 0.055, 0.115, -0.02), "DeskTelephone", tel);
    const horn = done(receiver(), "DeskReceiver", s.scene), up = new V3(TEL[0], TEL[1] + 0.150, TEL[2] - 0.0), lies = new V3(TEL[0] - 0.34, TEL[1] + 0.034, TEL[2] - 0.10);
    const box = new THREE.Group(); box.position.set(...IRON); s.scene.add(box); done(new Bag().box(0.92, 1.80, 0.04, "#2c3138", 0, 0, -0.02).box(0.04, 1.80, 0.26, "#3c434c", -0.44, 0, 0.13).box(0.04, 1.80, 0.26, "#3c434c", 0.44, 0, 0.13).box(0.92, 0.04, 0.26, "#3c434c", 0, 0.88, 0.13).box(0.92, 0.04, 0.26, "#3c434c", 0, -0.88, 0.13).box(0.30, 0.62, 0.05, "#596069", 0, 0.05, 0.03).box(0.05, 0.50, 0.03, "#15181c", 0, 0.05, 0.05).box(0.34, 0.10, 0.012, "#c9a24a", 0, 0.55, 0.03).rod([-0.25, -0.85, 0.05], [-0.25, 0.85, 0.05], 0.018, "#8a5a30", 7).rod([0.25, -0.85, 0.05], [0.25, 0.85, 0.05], 0.018, "#8a5a30", 7), "IronCupboard", box);
    { const c = document.createElement("canvas"); c.width = 256; c.height = 72; const x = c.getContext("2d"); x.fillStyle = "#c9a24a"; x.fillRect(0, 0, 256, 72); x.fillStyle = "#33240f"; x.font = "800 50px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FRONT", 128, 38); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(own(new THREE.PlaneGeometry(0.33, 0.093)), own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }))); m.position.set(0, 0.55, 0.038); m.name = "FrontPlate"; box.add(m); }
    const leaf = new THREE.Group(); leaf.position.set(-0.46, 0, 0.26); box.add(leaf); done(new Bag().box(0.92, 1.80, 0.03, "#454d57", 0.46, 0, 0.015).box(0.80, 1.66, 0.012, "#4f5862", 0.46, 0, 0.034).box(0.05, 0.14, 0.04, "#c9a24a", 0.86, 0, 0.05), "IronDoor", leaf);
    const lever = new THREE.Group(); lever.position.set(0, 0.05, 0.05); box.add(lever); done(new Bag().rod([0, 0, 0], [0, 0, 0.36], 0.020, "#aab0b8", 8).rod([0, 0, 0.30], [0, 0, 0.46], 0.030, "#c0392b", 10).ball(0.034, 0.034, 0.034, "#c0392b", 0, 0, 0.46, 9), "BigLever", lever); const pull = k => { lever.rotation.x = mix(-0.95, 0.75, k); return lever; }; pull(0); lever.visible = false; /* (it's longer than the cupboard's deep) */
    /* dust: it hasn't been needed since 1931 */ const N = low ? 40 : 90, grains = new Float32Array(N * 3), seeds = Array.from({ length: N }, (_, i) => [(i * 0.618) % 1, (i * 0.377) % 1, (i * 0.733) % 1]), dg = own(new THREE.BufferGeometry()); dg.setAttribute("position", new THREE.BufferAttribute(grains, 3)); const dm = own(new THREE.PointsMaterial({ color: "#d8c8a8", size: 0.006, transparent: true, opacity: 0, depthWrite: false })), dust = new THREE.Points(dg, dm); dust.frustumCulled = false; dust.name = "Dust"; s.scene.add(dust); let puff = 0;
    // ── upstairs
    const r = makeSet({ light: "indoor", shadows: false, sky: "#1d1512" }), u = fullroom({ wide, apart: true, people: false, open: true }), P = places(u.L, wide), B = bigBoard({ wide, low, light: true }); u.dummies(false); u.board.add(B.obj); r.add(u.obj); u.lights(r); u.adds("told", { cam: [0, 0, 0], lay: "none", lulu: null, people: {}, chairs: [] }); u.scene("told"); u.door(1); B.update(0);
    { const b = new Bag().box(0.29, 0.44, 0.03, "#5a3a30", 0, 0.01, -0.030).box(0.20, 0.30, 0.07, BLUE, 0, 0, 0).box(0.22, 0.03, 0.09, "#79b0a8", 0, 0.155, 0.01).cyl(0.075, 0.075, 0.02, "#f3efe4", 0, -0.02, 0.040, PI / 2, 0, 0, 18).cyl(0.030, 0.030, 0.024, BLUE, 0, -0.02, 0.042, PI / 2, 0, 0, 12); for (let i = 0; i < 10; i++) b.ball(0.010, 0.010, 0.006, "#5a5a62", 0.054 * sin(i * 0.56 + 0.4), -0.02 + 0.054 * cos(i * 0.56 + 0.4), 0.052, 6); done(b, "Telephone", u.obj).position.set(...P.phone); }
    const hers = done(receiver(), "Receiver", u.obj), L = S.L = S.person("lulu", NB.lulu(), r), k = L.f.obj.scale.y, base = { ...stood, spine: [0.03, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.02, 0, 0] }; L.f.def = { ...L.f.def, poses: { ...L.f.def.poses, lifts7: { ...base, ...HOW.phone(k) } } }; L.put(P.tells[0], P.tells[1], -0.55); L.pose("lifts7", 0); L.f.feel("calm"); void hand;
    const ear = (f, h, by, turn) => { const b = f.B.head; f.obj.updateMatrixWorld(true); b.getWorldPosition(h.position); b.getWorldQuaternion(h.quaternion); const q = f.obj.scale.y; h.position.add(new V3(...by).multiplyScalar(q).applyQuaternion(h.quaternion)); h.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn))); };
    let has = 0, rings = 0, t = 0; const px = P.tells[0], pz = P.tells[1];
    Object.assign(S.SHOTS, {
        lobby: { up: [5.30, 1.86, 1.05, 4.72, 1.30, -2.1, 50], wide: [6.05, 1.70, 0.55, 4.05, 1.36, -2.1, 44], to: { up: [5.12, 1.80, 0.20, 4.68, 1.34, -2.2, 47], wide: [5.75, 1.66, 0.05, 4.2, 1.36, -2.2, 41] }, sec: 7 }, kaminer: { up: [5.16, 1.70, -0.72, 4.64, 1.42, -2.33, 40], wide: [5.30, 1.68, -0.62, 4.40, 1.44, -2.33, 34] },
        her: { up: [px - 0.62, 1.56, pz + 1.22, px + 0.02, 1.38, pz, 42], wide: [px - 0.75, 1.54, pz + 1.15, px + 0.18, 1.40, pz, 36] }, iron: { up: [2.12, 1.74, -2.02, 3.24, 1.24, -3.55, 56], wide: [1.90, 1.66, -1.95, 3.30, 1.28, -3.5, 46] }, big: { up: [2.52, 1.66, -2.66, 3.20, 1.42, -3.80, 52], wide: [2.30, 1.62, -2.62, 3.28, 1.44, -3.78, 42] },
    });
    return {
        set: s, up: r,
        async plays() {
            const Z = S.Z, E = S.E, f = K.f; S.use(s); S.cut("lobby"); f.look(new V3(...TEL)); f.feel("doubts"); rings = 1.15; E.rings(0); void S.wait(1.25).then(() => { if (!has && !K.hand) { rings = 1.15; E.rings(1); } });
            await S.wait(0.5); await S.hand(() => new V3(up.x, up.y + 0.05, up.z), 1.1); K.hand = { x: up.x, y: up.y + 0.02, z: up.z, w: 0, left: true }; await Z.over(0.18, q => { K.hand.w = soft(q); }); rings = 0; E.lifts(); has = 1; const a = up.clone(); await Z.over(0.32, q => { const b = new V3(); f.B.head.getWorldPosition(b); b.add(new V3(0.17, 0.03, 0.10)); horn.position.lerpVectors(a, b, soft(q)); horn.rotation.set(0, 0, PI / 2 * (1 - soft(q))); K.hand = { x: horn.position.x + 0.02, y: horn.position.y - 0.02, z: horn.position.z, w: 1, left: true }; }); has = 2; f.look(null); f.feel("flat");
            S.cut("kaminer"); await S.say("lobby6"); S.use(r); S.cut("her"); L.f.look(new V3(px - 0.4, 1.3, pz + 1.0)); await S.say("thebigone"); S.use(s); S.cut("kaminer"); f.feel("exact"); await S.say("forthepainters"); S.use(r); S.cut("her"); L.f.look(new V3(px - 0.4, 1.4, pz + 1.0)); L.f.feel("smile"); void S.say("thepaintersarehere"); /* (her word's still in the air when the iron door goes) */ await S.wait(0.95);
            /* the receiver lies on the desk now, and nobody has hung up */ S.use(s); has = 3; horn.position.copy(lies); horn.rotation.set(0, 0.5, PI / 2); K.hand = null; K.put(3.48, -3.14, PI + 0.42); K.pose("stand", 0); f.feel("looks"); S.cut("iron"); E.creaks(); puff = 1e-3; K.hand = { x: 0, y: IRON[1], z: 0, w: 1, left: true }; await Z.over(0.55, q => { const a = -1.9 * soft(q), w = -a; leaf.rotation.y = a; if (q > 0.3) lever.visible = true; K.hand.x = IRON[0] - 0.46 + 0.86 * cos(w); K.hand.z = IRON[2] + 0.30 + 0.86 * sin(w); K.hand.w = 1 - cl((q - 0.28) / 0.25); });
            S.cut("big"); const v = new V3(), tip = q => { const g = pull(q); g.updateMatrixWorld(true); g.localToWorld(v.set(0, 0, 0.40)); K.hand.x = v.x + 0.01; K.hand.y = v.y - 0.02; K.hand.z = v.z + 0.02; }; tip(0); void Z.over(0.3, q => { K.hand.w = soft(q); }); await S.hand(() => v, 1.2); K.hand.w = 1; await Z.over(0.22, q => tip(0.12 * soft(q))); await Z.over(0.18, q => tip(0.12 + 0.88 * q * q)); E.clack(); S.shake = 0.030; puff = 0.4; over.intensity = 3.6; await S.wait(0.4); K.hand = null;
        },
        update(dt) {
            t += dt; if (rings > 0) { rings -= dt; } if (has === 0) { horn.position.copy(up); const j = rings > 0 ? 0.004 * sin(t * 95) : 0; horn.position.y += Math.abs(j); horn.rotation.set(0, 0.25, PI / 2 + j * 6); } else if (has === 2) ear(K.f, horn, [0.150, 0.045, 0.045], [-0.35, -PI / 2, 0]);
            ear(L.f, hers, [0.235, 0.075, 0.055], [-0.45, -PI / 2, 0]); B.update(dt); u.update(dt);
            if (puff) { puff += dt; const e = puff; seeds.forEach(([a, b, c], i) => { grains[i * 3] = IRON[0] - 0.45 + 0.9 * a; grains[i * 3 + 1] = IRON[1] + 0.95 - e * (0.10 + 0.35 * b) - 0.5 * c; grains[i * 3 + 2] = IRON[2] + 0.30 + 0.35 * b * Math.min(1, e); }); dg.attributes.position.needsUpdate = true; dm.opacity = 0.7 * cl(1 - (e - 0.5) / 2.2); if (e > 3) { puff = 0; dm.opacity = 0; } }
        },
        dispose() { B.dispose(); u.dispose(); r.dispose(); s.dispose(); mine.forEach(q => q.dispose && q.dispose()); },
    };
}
