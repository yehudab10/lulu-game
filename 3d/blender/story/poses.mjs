// WHERE THE LEGS GO, read out of the game's own code (look/moves.js, rig.js): node poses.mjs <a .person file> → JSON { pose: { path: [ { joint: [x, y, z] } … ], bind: { bone: 16 numbers } } }, centimetres, for lap.py
import { registerHooks } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../.."), T = pathToFileURL(path.join(ROOT, "vendor/three/build/three.module.min.js")).href; registerHooks({ resolve: (s, c, n) => s === "three" ? { url: T, shortCircuit: true } : n(s, c) });
const THREE = await import("three"), { Actor } = await import(pathToFileURL(path.join(ROOT, "js/features/story/look/moves.js")).href);
function meta0() { const b = fs.readFileSync(process.argv[2]); return JSON.parse(b.toString("utf8", 8, 8 + b.readUInt32LE(4))); }
/** the ways of being down there. One set of numbers for everybody: a robe is made once for each */
export const DOWN = { kneel: a => { a.kneel = 1; }, heels: a => a.onHeels(), wide: a => a.onHeels(true, true), floor: a => a.sitOn(.055), bench: a => a.sitOn(.40), lie: a => { a.lying = true; }, ...(meta0().J.air ? { sits: a => a.little("sits"), held: a => a.little("held") } : {}) };
const b = fs.readFileSync(process.argv[2]), n0 = b.readUInt32LE(4), meta = JSON.parse(b.toString("utf8", 8, 8 + n0)), pos = new Int16Array(new Uint8Array(b.subarray(8 + n0 + meta.buf.pos[0], 8 + n0 + meta.buf.pos[0] + meta.buf.pos[1] * 2)).buffer), J = ["hips", "legL", "legR", "shinL", "shinR", "footL", "footR", "spine", "chest"], out = {}, r = x => +x.toFixed(4);
/** the bare bones of this figure with the game's own will in them, standing quite still */
function body(names) {
    const bones = {}, list = meta.bones.map(([n, , at]) => { const o = new THREE.Bone(); o.name = n; o.userData.at = new THREE.Vector3(...at).multiplyScalar(.01); return bones[n] = o; }), obj = new THREE.Group(); meta.bones.forEach(([, par], i) => { const o = list[i]; o.position.copy(o.userData.at); if (par >= 0) { o.position.sub(list[par].userData.at); list[par].add(o); } o.userData.rest = o.position.clone(); }); obj.add(list[0]); obj.updateMatrixWorld(true);
    const p = { meta, bones, obj, mv: {}, mesh: { geometry: null }, g: { attributes: { pos4: { array: pos }, dn4: { array: new Int8Array(meta.n * 4) }, uv: { array: new Uint16Array(meta.n * 2) } } } }, a = new Actor(p, { seed: 1 }); a.face = { update() {}, look() {}, feel() {}, moodW: {}, energy: 0 }; a.breath = 0; const up = a.update.bind(a); a.update = dt => { a.wt = a.wtT = 0; a.wtNext = 99; up(dt); };
    return { a, snap: () => { obj.updateMatrixWorld(true); const q = {}; for (const j of names) q[j] = bones[j].matrixWorld.toArray().map(r); return q; } };
}
/** steps of equal length, not of equal time: a knee that hurries goes through the cloth */
function even(way, names, N) { const far = [0]; for (let i = 1; i < way.length; i++) far.push(far[i - 1] + Math.max(...names.map(j => Math.hypot(...[12, 13, 14].map(c => way[i][j][c] - way[i - 1][j][c]))))); const path = []; for (let q = 0; q < N; q++) { const d = far.at(-1) * q / (N - 1), i = far.findIndex(x => x >= d - 1e-9); path.push(way[Math.max(0, i)]); } return path; }
for (const [name, go] of Object.entries(DOWN)) { const { a, snap } = body(J); for (let i = 0; i < 60; i++) a.update(1 / 30); const way = [snap()]; go(a); for (let i = 0; i < 120; i++) { a.update(1 / 30); way.push(snap()); } out[name] = { path: even(way, J, 22), down: way.at(-1) }; }
// arms: from where they were when the blouse was cut (the body's own rest) to each of the ways of holding them
export const HOLD = { hang: null, stick: [.31, .90, .20], front: [.13, .98, .31], high: [.13, 1.42, .34], far: [.16, 1.40, .52], up: [.15, 1.78, .20], head: [.24, 1.70, .04] };
if (meta.bones.some(q => q[0] === "slaL")) {
    const AJ = ["chest", ...["L", "R"].flatMap(s => ["clav", "arm", "fore", "hand", "sla", "slf"].map(n => n + s))]; out.arms = {};
    for (const [name, h] of Object.entries(HOLD)) {
        const { a, snap } = body(AJ), k = meta.k, w = meta.J.wrist, e = [["L", 1], ["R", -1]]; for (const [s, g] of e) a.arm(s, "own", { at: new THREE.Vector3(g * w[0] * .01, w[1] * .01, w[2] * .01), slow: .1, elbow: [g * 1, .2, -.6] }); for (let i = 0; i < 90; i++) a.update(1 / 30); const way = [snap()]; for (const [s, g] of e) if (!h) a.arm(s, "hang"); else a.arm(s, "own", { at: new THREE.Vector3(g * h[0] * k, h[1] * k, h[2] * k), slow: 1.6, ...(name === "stick" ? { elbow: [g, -.5, -.5] } : name === "head" ? { elbow: [g, -.1, .1] } : {}) }); for (let i = 0; i < 110; i++) { a.update(1 / 30); way.push(snap()); } out.arms[name] = { path: even(way, AJ, 20), down: way.at(-1) };
    }
}
process.stdout.write(JSON.stringify(out));
