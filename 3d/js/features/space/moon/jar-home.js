// features/space/moon/jar-home.js: 🫙🏠 a small shelf in her room at Ima's with what came out of the jars (the last few), and the little book the notes are in. Fetched when she comes in and there is something to show. Worth nothing, to nobody else.
import * as THREE from "three";
import { current } from "../../interiors/engine.js";
import { Parts } from "../site/parts.js";
import * as Hum from "../after/sound.js";
import { DRAW } from "./jar-things.js";
import { D, hidden, report, signed } from "./jar-keep.js";
import * as Paper from "./jar-paper.js";
import { JL } from "./jar-site.js";

/** Over the head of her bed: x 0 = its middle */
export const SHELF = { x: 4.2, y: 1.4, z: -2.62, w: 1.1, n: 6 }, HOT = { x: 4.75, z: -1.55, r: 0.85 };
export const things = () => D().book.filter(b => !hidden(b)).slice(-SHELF.n);
const pages = () => D().book.filter(b => !hidden(b)).reverse();
/** The board, two brackets, the book leaning at its end, the things in a row: one mesh */
function build() {
    const P = new Parts(), l = things(); P.slab(0, 0, 0, SHELF.w, 0.03, 0.2, "#B98A5B"); for (const s of [-1, 1]) { P.slab(s * 0.4, -0.05, -0.03, 0.03, 0.08, 0.13, "#9C7145"); }
    P.slab(-0.47, 0.115, 0.0, 0.035, 0.2, 0.15, "#3E7D47", { rz: -0.12 }); P.slab(-0.47, 0.115, 0.008, 0.024, 0.19, 0.145, "#FBF6E6", { rz: -0.12 }); P.slab(-0.451, 0.12, 0.0, 0.003, 0.07, 0.08, "#F8F2E4", { rz: -0.12 });
    l.forEach((b, i) => { const n0 = P.l.length; DRAW[b.th](P); const m = new THREE.Matrix4().compose(new THREE.Vector3(-0.33 + i * 0.155, 0.016, 0.02), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ((i * 37) % 10 - 5) * 0.06, 0)), new THREE.Vector3(1, 1, 1).multiplyScalar(0.95)); for (let k = n0; k < P.l.length; k++) P.l[k].applyMatrix4(m); });
    const g = P.build(); g.deleteAttribute("aFx"); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); o.name = "Moon_jarshelf"; o.position.set(SHELF.x, SHELF.y, SHELF.z); return o;
}
/** 📖 one note a page, the newest first; the little flag is here, too */
export async function open(rt) {
    let i = 0, over = false; const go = async () => { Hum.pop(0.02); for (;;) { const l = pages(); if (!l.length) break; i = Math.max(0, Math.min(l.length - 1, i)); const b = l[i], v = { th: b.th, t: b.t, by: signed(b), none: b.r ? JL.outOf : JL.bare, flag: !!b.i, report: () => { report(b.i).catch(() => {}); } }; const w = await Paper.read(v, { title: `Jars from the moon ${i + 1}/${l.length}`, ok: "Close the book", prev: i > 0, next: i < l.length - 1 }); if (w === "next") i++; else if (w === "prev") i--; else break; } over = true; };
    return rt.runMode({ start() { go().catch(e => { over = true; console.warn("[moon jars] book", e); }); }, update(r, dt, P) { if (!over) Paper.step(P); return over; }, stop() { over = true; } });
}
export function put(id) {
    const rt = current(); if (!rt || rt.disposed || !rt.def || rt.def.id !== id || rt.jars || !things().length) return false; rt.jars = 1; const o = build(); rt.own(o.geometry, o.material); rt.add(o);
    rt.hot({ id: "moonjars", x: HOT.x, z: HOT.z, r: HOT.r, label: () => "📖 The notes from the moon", action: r => open(r) }); return true;
}
