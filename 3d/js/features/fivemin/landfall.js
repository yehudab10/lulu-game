// features/fivemin/landfall.js — GROUND (chapter 6.3, the end of it; on sealine.js): the ramp at Lakewood comes up out of the water, the tires get loud, and Lulu pulls over. They come up past her, one after another, each with its horn. The bride last, asleep on the broomstick. The accordion, very slowly.
// Nothing to do: she has done it.
import * as THREE from "three";
import { opens, need as all, when, wait, cut, honk, place, headOf, fade, rumble, FOLK, X, LINE, cl, lerp, ease, tau, wrap, sea } from "./sealine.js";
import { WHOSE } from "./ringcars.js";
import { RING } from "./waterpath.js";
import { A as TUNE } from "./tune.js";
import * as P from "./props.js";
const PI = Math.PI, V = THREE.Vector3;
/** z: where the water ends · high: how high the ramp goes, long: over how many metres · park: where she stops (m from the water's edge), aside: how far to the right · others: how far to the left the others drive past · beat: of the accordion (s) */
export const SHORE = { z: -60, high: 5.2, long: 95, park: 92, aside: -3.7, others: 1.1, beat: 0.60 };
const y = z => SHORE.high * ease((SHORE.z - z) / SHORE.long), Y = d => y(SHORE.z - d);
const SHOT = {
    up: { rel: "at", t: [[-2.3, 1.35, -17], [0.0, 3.55, 2], 39], w: [[-3.0, 1.15, -16], [0.5, 1.05, 2], 32], drift: [0, 0.03, -0.1] },
    sign: { rel: "car", t: [[-1.4, 2.9, -7.4], [1.5, 2.2, 14], 58], w: [[-1.6, 2.3, -6.8], [1.7, 2.0, 14], 42] },
    past: { rel: "at", t: [[4.7, Y(98) + 2.45, -99.5], [1.0, Y(80) + 0.75, -80], 40], w: [[5.0, Y(98) + 2.0, -98.6], [0.3, Y(80) + 0.8, -80], 32], drift: [-0.03, 0, 0] },
    getz: { rel: "at", t: [[1.75, Y(92) + 1.75, -91.0], [-1.1, Y(104) + 1.35, -104], 42], w: [[1.9, Y(92) + 1.7, -91.0], [-0.4, Y(104) + 1.45, -104], 32] },
    last: { rel: "at", t: [[1.6, Y(100) + 1.75, -101.5], [-1.0, Y(70) + 1.4, -70], 32], w: [[1.9, Y(100) + 1.65, -101.0], [-0.6, Y(70) + 1.8, -70], 25], aim: N => { const q = N.list[RING.cars], k = ease((SHORE.z - 88 - q.z) / 5); return k >= 1 ? null : [q.x + 0.6 * k, q.y + lerp(1.75, 2.0, ease((-q.z - 126) / 14)), q.z]; } },
};
Object.assign(X.NEEDS, { landfall: ["rain-roof", "rain-ground", "tires-wet", "tires-dry", "wipers", "sea-storm", "wind-low", "coin", "water-run", "brake-soft", ...X.NEEDS.rampsound, ...[62, 63, 66, 67, 69, 70, 72, 74, 75].map(m => "reed-" + m), ...["D", "D7", "Gm", "Cm"].flatMap(h => ["reed-bass-" + h, "reed-pump-" + h])] });
export const need = () => { X.load("landfall"); return all("bride"); };

function sign() { const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#0d6b43"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#f4f7f2"; g.lineWidth = 7; g.beginPath(); g.roundRect(12, 12, 488, 136, 16); g.stroke(); g.fillStyle = "#f4f7f2"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "600 84px 'Highway Gothic', Overpass, Arial, sans-serif"; g.fillText("Lakewood", 256, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const DEF = {
    id: "landfall", SHOT, end: 300, from: 38, tower: [-26, 620], gold: [0, 0], x: () => 0, y,
    make(N) {
        N.at.set(0, 0, SHORE.z); const own = m => { N.set.own(m.geometry, m.material); m.frustumCulled = false; m.castShadow = false; N.scene.add(m); return m; };
        // the road, its lines, and what it lies on
        const pos = [], col = [], idx = [], C = new THREE.Color(), K = N.low ? 40 : 80;
        // (each stripe has its own two edges, so that a line is a line)
        const strips = [[-13, -2.6, -6.1, -0.06, "#2b352d"], [-6.1, -0.06, 6.1, -0.06, "#4c4c4f"], [-3.32, -0.048, -3.18, -0.048, "#c9cdc6"], [3.18, -0.048, 3.32, -0.048, "#c9cdc6"], [6.1, -0.06, 13, -2.6, "#2b352d"]]; for (const [x0, y0, x1, y1, c] of strips) { const b = pos.length / 3; C.set(c); for (let i = 0; i <= K; i++) { const z = SHORE.z + 2 - i / K * 190, h = y(z); pos.push(x0, h + y0, z, x1, h + y1, z); for (let j = 0; j < 2; j++) { const g = 0.92 + 0.16 * Math.abs(Math.sin(i * 12.9 + j * 4)); col.push(C.r * g, C.g * g, C.b * g); } if (i < K) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); own(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, emissive: "#10151c" })));
        const L = [], box = (w, h, l, x, yy, z, rx = 0) => new THREE.BoxGeometry(w, h, l).rotateX(rx).translate(x, yy, z); for (let d = 2; d < 180; d += 4) { const z = SHORE.z - d, h = y(z), h1 = y(z - 4), r = Math.atan2(h1 - h, 4); for (const s of [-1, 1]) { if (d < 128 || s < 0) L.push([box(0.12, 0.85, 0.14, s * 6.0, h + 0.36, z), "#5d636a"], [box(0.07, 0.30, 4.05, s * 5.92, (h + h1) / 2 + 0.62, z - 2, r), "#8f969c"]); } } for (const x of [6.9, 9.5]) L.push([box(0.12, 4.4, 0.12, x, Y(74) + 1.4, SHORE.z - 74), "#6a7077"]); own(P.fuse(L, { roughness: 0.6, metalness: 0.2 }));
        const s = N.sign = own(new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.22), new THREE.MeshBasicMaterial({ map: N.set.own(sign()), fog: false }))); s.position.set(8.2, Y(74) + 3.2, SHORE.z - 73.9); s.rotation.y = -0.10;
        // up there it's dark; here and there a flashlight, a candle in a window
        const n = 26, lp = new Float32Array(n * 3), h = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; for (let i = 0; i < n; i++) lp.set([(h(i, 1) - 0.42) * 90, SHORE.high + 1 + h(i, 2) * 5, SHORE.z - 175 - h(i, 3) * 90], i * 3); const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3)); own(new THREE.Points(lg, new THREE.PointsMaterial({ color: "#ffb765", size: 0.85, sizeAttenuation: true, transparent: true, opacity: 0.75, fog: false, map: dot(N), blending: THREE.AdditiveBlending, depthWrite: false })));
        // the bride, who has fallen asleep standing up: both hands on the broomstick, her cheek on her hands
        const b = N.bride = FOLK.bride(); N.set.own(b.own); N.scene.add(b.obj); b.def = { ...b.def, poses: { ...b.def.poses, sleeps: SLEEPS } }; b.wear({ veil: false }); b.pose("sleeps", 0).feel("asleep"); b.obj.visible = false; N.stick = own(new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 2.0, 8), new THREE.MeshStandardMaterial({ color: "#a98452", roughness: 0.8 }))); N.stick.visible = false; N.glow = new THREE.PointLight("#fff1d6", 0, 6, 1.3); N.scene.add(N.glow);
        for (let j = 0; j <= WHOSE.hook; j++) N.T.gone.add(WHOSE.tow + j); N.apart = (i, s) => SHORE.others * ease((s + SHORE.z - 30) / 40);
    },
    tick(N, dt) {
        const on = N.me.y > 0.03, d = -N.me.z + SHORE.z; N.lit = 1 - ease((d - 2) / 16); if (on && !N.dry) { N.dry = N.t; rumble(0.3, 0.3, 160); N.M.play("tires-out", { vol: 0.9 }); } const me = N.me; N.sign.material.color.setScalar(lerp(0.10, 1.15, ease(1 - Math.abs(-me.z - 100) / 42)));
        // each with its horn, when it's beside her
        if (N.greets) for (let i = 1; i < RING.cars; i++) if (!N.T.gone.has(i) && !N.said.has(i) && N.T.s[i] > -me.z - 7) { N.said.add(i); honk(i, i === WHOSE.getz ? 1 : i === N.greets.bell ? 2 : i === N.greets.stuck ? 3 : undefined); }
        const q = N.list[RING.cars], b = N.bride, v = N.S.veil, own = N.shot === "last"; b.obj.visible = N.stick.visible = own; if (v.children[1]) v.children[1].visible = !own; if (own) { b.obj.position.set(q.x, q.y + 0.60, q.z); b.obj.rotation.y = q.h; b.obj.rotation.z = 0.03 * Math.sin(N.t * 0.9); b.update(dt, { wind: 0.4 }); const s = Math.sin(q.h), c = Math.cos(q.h), z = 0.265; N.stick.position.set(q.x + s * z, q.y + 2.0, q.z + c * z); N.glow.position.set(q.x + s * 0.95 + 0.3, q.y + 2.75, q.z + c * 0.95); } N.glow.intensity = own ? 7 : 0; if (N.shot === "past") { N.glow.position.set(me.x + 1.5, me.y + 1.9, me.z - 2.3); N.glow.intensity = 5; }          // (her face, in the light of whoever is just coming up)
        if (N.plays) { const R = N.plays; R.t += dt; while (R.i < TUNE.length && R.i < R.n && R.t >= R.at) { const [m, len] = TUNE[R.i++]; if (m) N.M.play("reed-" + m, { vol: 0.62 * R.vol, secs: len * SHORE.beat * 1.02, pan: R.pan || 0 }); if (Math.abs(R.b % 2) < 0.01) N.M.play((R.b % 4 < 1 ? "reed-bass-" : "reed-pump-") + X.chordAt("A", R.b), { vol: 0.30 * R.vol, pan: R.pan || 0 }); R.b += len; R.at += len * SHORE.beat; } }
    },
    lights(N) { const s = N.set.sun, h = N.set.hemi; if (/up/.test(N.shot)) { s.color.set("#c9d6ff"); s.position.set(-0.5, 1, -1.5); s.intensity = 0.45; h.intensity = 0.8; } if (N.shot === "sign") s.intensity = 0.55; if (/past|last/.test(N.shot)) { s.color.set("#ffe2bd"); s.position.set(-1.2, 0.9, 0.4); s.intensity = N.shot === "last" ? 0.35 : 0.9; h.intensity = 0.7; } if (N.shot === "getz") { s.intensity = 0.7; h.intensity = 0.8; } },
    sounds(N) { const d = N.me.y > 0.03; N.M.to("tires-dry", d ? cl(N.v / 10) * 0.75 * ease((N.t - (N.dry || N.t) - 1.0) / 1.2) : 0, { tc: 0.12 }); },
};
const dot = N => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "#fff"); r.addColorStop(0.3, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return N.set.own(new THREE.CanvasTexture(c)); };
const SLEEPS = { spine: [0.10, 0, 0.02], chest: [0.12, 0.04, 0.03], neck: [0.16, 0, 0.10], head: [0.20, 0.10, 0.26], fL: [0.070, 0, 0.020, 0.16, 0], fR: [-0.070, 0, -0.010, -0.20, 0], L: { h: [0.030, 1.200, 0.245], e: [1, -0.6, -0.2], f: [-0.80, 0.10, 0.45], p: [-0.45, 0, -0.9], g: 0.85 }, R: { h: [-0.030, 1.105, 0.245], e: [-1, -0.7, -0.2], f: [0.80, 0.10, 0.45], p: [0.45, 0, -0.9], g: 0.85 }, live(S, t) { const a = Math.sin(t * 1.1); S.chest[0] += 0.02 * a; S.head[0] += 0.015 * a; } };
export const enter = () => { const N = opens(DEF); N.said = new Set(); N.rain = 0.55; };

/** All of them so many metres on, between two pictures. */
const jump = (N, d) => { N.s += d; for (let i = 0; i < N.T.s.length; i++) N.T.s[i] += d; };

export async function ramp() {
    const N = sea.st, alive = () => sea.st === N, T = N.T, park = -SHORE.z + SHORE.park; N.want = 7.0; cut("up"); await when(() => N.me.z < SHORE.z - 9.5, 9); if (!alive()) return;
    jump(N, 20); cut("sign"); await when(() => N.s > park - 34, 6); if (!alive()) return; N.lead = { s: N.s, v: N.v }; N.stopAt = park; N.soft = 1.9; { const from = N.s; const go = when(() => { N.aside = SHORE.aside * ease((N.s - from) / 26); return N.s > park - 5; }, 9); await when(() => N.s > park - 22, 6); if (!alive()) return; N.eyes = { getWorldPosition: o => { let b = null; for (let i = 1; i < N.list.length; i++) { const q = N.list[i]; if (!N.T.gone.has(i) && q.z < N.me.z + 16 && q.z > N.me.z - 5 && (!b || q.z < b.z)) b = q; } return b ? o.set(b.x, b.y + 1.3, b.z) : o.set(-1, N.me.y + 1.3, N.me.z + 10); }, isObject3D: true };
    cut("past"); N.greets = { bell: 4, stuck: 7 }; N.lead.v = 6.4; await go; } N.M.play("brake-soft", { vol: 0.5 }); await when(() => N.said.size >= 5, 12); if (!alive()) return;
    // (…and so on: one after the other. Getz, with his light on)
    const to = (i, z) => { const d = -z - T.s[i]; for (let j = 0; j < T.s.length; j++) T.s[j] += d; N.lead.s += d; for (let j = 1; j < T.s.length; j++) if (T.s[j] > -N.me.z - 7) N.said.add(j); }; to(WHOSE.getz, SHORE.z - 92); N.said.delete(WHOSE.getz); cut("getz"); N.phase = "out"; N.plays = { t: -1.2, at: 0, i: 0, b: 0, n: 12, vol: 0.45, pan: -0.3 }; await wait(4.6); if (!alive()) return;
    // the last one
    N.greets = null; to(RING.cars - 1, SHORE.z - 130); { const d = -SHORE.z + 66 - T.s[RING.cars]; T.s[RING.cars] += d; T.gone.delete(RING.cars); } N.solo = 4.2; N.plays = { t: 0, at: 0.3, i: 8, b: 4, n: 30, vol: 0.8, pan: 0 }; N.phase = ""; N.rain = 0.25; cut("last"); await when(() => N.list[RING.cars].z < SHORE.z - 97, 14); await wait(2.0); if (!alive()) return; void fade(1, 1.5); await wait(1.6);
}
export const COND = {}, PLACES = {}, SETS = { landfall: { need, enter } }, ACT = { bgramp: ramp };
export const BEATS = [{ id: "ramp", cut: true, from: { set: "landfall", mirel: "none" }, steps: [["do", "bgramp"]] }];
