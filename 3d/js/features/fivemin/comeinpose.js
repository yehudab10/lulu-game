// features/fivemin/comeinpose.js — 6.8 to 6.10 (comein.js, avenuek.js): THE PICTURES, who says what for how long, and a street that has been rained on. The faces and hands at the door are the artist's (atdoor.js), the kerb is bunim.js.
import * as THREE from "three";
import * as talk from "./talk.js";
import * as voice from "./voice.js";
import { SAY } from "./lines.js";
import { KERB, FAR } from "./block.js";
/** A face by its name. */
export const feel = (f, name) => f.feel(name);

/** How long somebody takes to say it, until these voices are made (then a line is as long as its voice): measured on everything they've said so far. [seconds, a word, a stop] */
const PACE = { mirel: [0.02, 0.200, 0.357], bubbe: [-0.23, 0.216, 0.377], bunim: [0.56, 0.163, 0.329], lulu: [0, 0.205, 0.344] };
export const long = id => { const [who, s] = SAY[id], [a, w, p] = PACE[who]; return Math.max(0.5, a + w * s.split(/\s+/).length + p * (s.match(/[.?!,…—]/g) || []).length); };
/** say(id, after): somebody says it, and then nobody says anything for `after` seconds. n.said: the lines so far · n.took: [line, when, how long, and after it] */
export const speaker = (n, now) => async (id, after = 0.25) => {
    const s = SAY[id][1], t0 = n.t, spoken = voice.will(id, 0, s); n.said.push(id); await (spoken ? talk.say(id, 0.05) : talk.show(id, long(id) + (s.endsWith("—") ? 0 : 0.05))); if (now() !== n) return new Promise(() => {}); n.took.push([id, +t0.toFixed(2), +(n.t - t0).toFixed(2), after]); if (after) await n.Z.wait(after);
};

/** The rain has stopped: a dark road, puddles, and in it whatever is lit, long and thin, toward the lens. → a frame: (how bright the kitchen is, how much day it is, the camera) */
export function wetten(S) {
    const sc = S.set.scene, map = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), r = i => { const q = Math.sin(i * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); }; x.fillStyle = "#a0a0a0"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) for (const [ox, oy] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { const a = r(i) * 256 - ox / 2, b = r(i + 60) * 256 - oy / 2, w = 14 + r(i + 9) * 34, g = x.createRadialGradient(a, b, 2, a, b, w); g.addColorStop(0, "rgba(104,104,104,.9)"); g.addColorStop(0.6, "rgba(108,108,108,.6)"); g.addColorStop(1, "rgba(130,130,130,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 50); return S.set.own(t); })();
    sc.traverse(o => { const p = o.isMesh && o.geometry.type === "PlaneGeometry" && o.geometry.parameters; if (!p || p.height !== 200) return; const m = o.material; if (Math.abs(p.width - (FAR - KERB)) < 0.01) { m.color.set("#7d8494"); m.roughness = 1; m.roughnessMap = map; m.emissive.set("#0e1a38"); m.emissiveIntensity = 1; m.needsUpdate = true; } else if (p.width < 2) { m.color.set("#a7abb8"); m.roughness = 0.5; m.emissive.set("#0a1226"); m.emissiveIntensity = 1; } });
    const img = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d"), d = x.createImageData(64, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = Math.abs(i / 63 * 2 - 1), v = j / 255, rip = 0.88 + 0.12 * Math.sin(v * 46), k = (1 - u * u) ** 2 * Math.min(1, v * 9) * (1 - v) ** 1.3 * rip, o = (j * 64 + i) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = 255 * k; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; return S.set.own(t); })();
    const streak = (x, z, w, color, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: img, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); S.set.own(m.geometry, m.material); m.position.set(x, 0.014, z); m.scale.x = w; m.renderOrder = 2; m.name = "smStreak"; sc.add(m); return { m, k }; };
    const pane = streak(KERB, 56, 1.7, "#ffb765", 0.3), lamps = [47, 72].map(z => streak(FAR - 0.6, z, 0.9, "#ffc98a", 0.5));
    return (lamp, day, cam) => { for (const q of [pane, ...lamps]) { const p = q.m.position, dx = cam.position.x - p.x, dz = cam.position.z - p.z; q.m.rotation.y = Math.atan2(dx, dz); q.m.scale.z = Math.max(0.5, Math.hypot(dx, dz) * 0.8); q.m.material.opacity = q.k * (q === pane ? lamp * (1 - day * 0.55) : 1 - day * 0.8); } };
}

/** t upright, w sideways: [from, to, how wide] · slow: comes nearer (m in 3 s) · stay: it doesn't move over for anybody's face · face: somebody's face, `by` degrees beside whoever they're talking to, d metres away [upright, sideways], aside: that much air on the left of it (m) · see: whose faces have to be seen · key: how much light from beside the lens */
export const SHOT = {
    street: { key: 2.0, t: [[1.6, 2.3, 39.4], [-1.9, 0.9, 49.0], 48], w: [[1.7, 1.9, 40.4], [-1.9, 0.95, 48.6], 40] },
    ninth: { key: 2.0, t: [[1.7, 1.55, 51.7], [-1.8, 0.92, 51.75], 56], w: [[1.3, 1.45, 51.6], [-1.8, 1.0, 51.8], 40] },
    goes: { t: [[1.6, 1.7, 48.2], [-4.8, 1.0, 51.8], 52], w: [[1.4, 1.65, 48.1], [-4.8, 1.10, 51.7], 38] },
    hand: { key: 2.6, t: [[-10.9, 1.48, 52.55], [-9.72, 1.48, 52.86], 50], w: [[-11.0, 1.48, 52.55], [-9.66, 1.48, 52.90], 36], slow: 0.04 },
    opens: { key: 2.6, t: [[-10.95, 1.75, 51.95], [-9.5, 1.36, 53.2], 42], w: [[-11.1, 1.62, 51.85], [-9.5, 1.42, 53.2], 32], slow: 0.03 },
    two: { key: 2.6, see: "MB", t: [[-11.2, 1.5, 51.5], [-9.38, 1.34, 53.22], 41], w: [[-11.2, 1.5, 51.4], [-9.42, 1.38, 53.2], 32], slow: 0.03 },
    M: { face: "M", by: 21, d: [1.34, 1.28], fov: [42, 38], low: 0.05, slow: 0.02 }, Mnear: { face: "M", by: 18, d: [1.12, 1.12], fov: [36, 32], low: 0, slow: 0.02 },
    B: { face: "B", by: 19, d: [1.40, 1.32], fov: [42, 38], low: 0.05, slow: 0.02, aside: 0.07 }, Bnear: { face: "B", by: 18, d: [1.18, 1.14], fov: [36, 32], low: 0, slow: 0.02, aside: 0.05 },
    feet: { key: 2.6, t: [[-11.6, 1.0, 51.3], [-9.55, 0.92, 53.05], 42], w: [[-10.75, 0.62, 51.75], [-9.5, 0.62, 53.1], 46] },
    past: { key: 2.2, see: "M", t: [[-10.15, 1.76, 54.6], [-9.55, 1.36, 53.0], 38], w: [[-10.15, 1.74, 54.6], [-9.58, 1.40, 53.0], 29], slow: 0.03 },
    far: { t: [[1.9, 2.55, 49.5], [-4.6, 0.95, 51.95], 50], w: [[1.9, 2.35, 49.5], [-4.9, 1.05, 51.95], 34], slow: 0.03 },
    coin: { key: 2.6, stay: 1, t: [[-9.78, 1.78, 53.95], [-9.57, 1.16, 52.97], 23], w: [[-9.78, 1.78, 53.95], [-9.55, 1.18, 52.95], 17] },
    palm: { key: 2.6, stay: 1, t: [[-9.74, 1.98, 52.48], [-9.42, 1.13, 53.27], 17], w: [[-9.74, 1.98, 52.48], [-9.42, 1.15, 53.28], 9.5] },
    ear: { key: 2.6, stay: 1, t: [[-10.60, 1.80, 52.30], [-9.52, 1.42, 53.06], 44], w: [[-10.60, 1.78, 52.30], [-9.55, 1.50, 53.04], 30], slow: 0.01 },
    goesin: { key: 2.6, t: [[-10.9, 1.62, 50.2], [-9.5, 1.20, 53.6], 44], w: [[-11.1, 1.55, 50.1], [-9.3, 1.25, 53.6], 34] },
    light: { t: [[0.6, 1.6, 49.4], [-3.3, 1.25, 54.6], 60], w: [[0.9, 1.6, 49.6], [-3.4, 1.30, 54.8], 42] },
    kerb: { key: 1.6, t: [[2.9, 1.35, 55.8], [-3.3, 0.98, 55.80], 62], w: [[1.7, 1.12, 55.6], [-3.4, 0.98, 55.85], 42] },
    sit: { key: 1.6, t: [[2.6, 1.15, 55.8], [-3.3, 1.02, 55.80], 60], w: [[1.3, 0.98, 55.8], [-3.4, 0.98, 55.85], 40], slow: 0.02 },
    arm: { key: 1.6, t: [[1.7, 1.30, 55.9], [-3.6, 1.22, 55.85], 54], w: [[1.0, 1.12, 55.8], [-3.6, 1.16, 55.85], 38] },
    okay: { key: 0.9, t: [[-0.9, 1.42, 56.2], [-2.55, 1.36, 54.95], 38], w: [[-0.9, 1.44, 56.3], [-2.55, 1.46, 54.95], 32] },
    in: { t: [[2.4, 1.75, 57.2], [-4.6, 1.15, 53.0], 60], w: [[1.6, 1.60, 57.4], [-5.0, 1.15, 53.2], 46] },
    alone: { t: [[2.5, 1.35, 55.4], [-3.2, 1.05, 56.4], 54], w: [[1.6, 1.15, 55.3], [-3.3, 1.02, 56.3], 44] },
    window: { t: [[-1.6, 1.70, 54.8], [-5.1, 1.36, 56.14], 57], w: [[-1.6, 1.70, 54.8], [-5.1, 1.36, 56.14], 32] },
    end: { t: [[1.9, 2.1, 49.8], [-3.45, 1.55, 57.0], 60], w: [[1.9, 1.9, 49.6], [-2.7, 1.55, 57.0], 44] },
};
