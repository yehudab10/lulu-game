// features/space/moon/jar-look.js: 🫙 a small pickle jar somebody left: glass, label, a red lid, a rolled note and one thing in it; the light its lid throws to whoever walks by. Lit like the ground, out of the same stuff as the chicken's jar
// (no shader of its own: there-things.js › jarGlass, jarLabel, thing). No game in here.
import * as THREE from "three";
import { DRAW } from "./jar-things.js";
import { drop, jarGlass, jarLabel, thing } from "./there-things.js";

const _v = new THREE.Vector3(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
/** Next to the chicken's (0.6 m high, a jar for a catering hall) this is one for a table */
export const SIZE = 0.62, HIGH = 0.625 * SIZE;
const lidParts = (P, y = 0.565) => { P.cyl(0, y, y + 0.06, 0, 0.178, 0.178, "#D8432E", { n: 22, gloss: 1 }); for (let i = 0; i < 12; i += 2) { const a = i / 12 * TAU; P.slab(Math.sin(a) * 0.172, y + 0.03, Math.cos(a) * 0.172, 0.09, 0.05, 0.02, "#F6EEDC", { ry: a }); } };
const roll = P => { P.cyl(0.075, 0.03, 0.30, -0.03, 0.034, 0.034, "#F6EFDC", { n: 10, gloss: 0 }); P.cyl(0.075, 0.302, 0.306, -0.03, 0.026, 0.016, "#CDBF9F", { n: 10, gloss: 0 }); P.cyl(0.075, 0.15, 0.185, -0.03, 0.0365, 0.0365, "#C2453A", { n: 10, gloss: 0 }); };
/** Dust that has settled round its foot since it was put there: a low ring, higher on one side */
const dust = P => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 0.05 + 0.03 * ((i * 5) % 3) + (i < 4 ? 0.03 : 0); P.ball(Math.sin(a) * 0.235, 0.235 + 0.05 * Math.cos(a), Math.cos(a) * 0.235, r * 1.15, i % 2 ? "#A19D97" : "#8F8B86", { n: 9, sy: 0.5, sx: 1.6, ry: a, gloss: 0 }); } };
const box = P => { P.cyl(0, 0, 0.012, 0, 0.21, 0.21, "#BFD9DE", { n: 20, gloss: 1 }); };

/** A jar. g: 0 = its foot, `SIZE` of the chicken's. set({ th, note, lid }) what is in it: one mesh, made again when that changes. top: the lid by itself (while she has it off) */
export class Jar {
    constructor(G) {
        this.G = G; const g = this.g = new THREE.Group(), n = G.tier === "low" ? 10 : 20; g.name = "Moon_msgjar"; g.scale.setScalar(SIZE); this.glass = jarGlass(G, n); this.lab = G.tier === "low" ? null : jarLabel(G); this.glass.name = "Moon_msgglass"; if (this.lab) { this.lab.name = "Moon_msglabel"; this.lab.rotation.y = Math.PI; this.lab.position.y = 0.27; this.lab.scale.set(1.006, 1.35, 1.006); }
        this.key = ""; this.th = null; this.body = thing(G, "Moon_msgin", P => { box(P); lidParts(P); }, { q: 1 }); this.top = thing(G, "Moon_msglid", P => lidParts(P, 0), { q: 1 }); this.top.visible = false; g.add(this.body, this.glass, this.top); if (this.lab) g.add(this.lab);
    }
    set({ th = -1, note = 0, lid = 1, dust: old = 0 } = {}) {
        const k = [th, note, lid, old].join(); if (k === this.key) return; this.key = k; const m = thing(this.G, "Moon_msgin", P => { box(P); if (lid) lidParts(P); if (old) dust(P); if (!this.lab) for (let i = -2; i < 3; i++) P.slab(Math.sin(i * 0.34) * 0.231, 0.22, Math.cos(i * 0.34) * 0.231, 0.08, 0.17, 0.004, "#F8F2E4", { ry: i * 0.34, gloss: 0 }); if (note) roll(P); if (th >= 0) { const n0 = P.l.length; DRAW[th](P); for (let i = n0; i < P.l.length; i++) { P.l[i].scale(1.25, 1.25, 1.25); P.l[i].translate(-0.055, 0.016, 0.02); } } }, { q: 1 });
        this.body.geometry.dispose(); this.body.geometry = m.geometry; m.material.dispose();
    }
    /** Seen from a way off there is no glass and no label */
    near(on) { this.glass.visible = !!on; if (this.lab) this.lab.visible = !!on; }
    /** What was in it, by itself, in the jar's own metres: it comes out of the top */
    thing(th) { if (this.th) drop(this.th); const m = this.th = thing(this.G, "Moon_jarthing", P => DRAW[th](P), { q: 1 }); m.scale.setScalar(1.3); this.g.add(m); return m; }
    dispose() { drop(this.g); }
}

/** The light on its lid: a star of four points that comes and goes, so that she sees it from far away. One draw */
let star = null;
const starTex = () => { if (star) return star; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.translate(32, 32); const g = x.createRadialGradient(0, 0, 0, 0, 0, 14); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,250,235,.55)"); g.addColorStop(1, "rgba(255,240,220,0)"); x.fillStyle = g; x.fillRect(-32, -32, 64, 64); x.fillStyle = "#FFFDF4"; for (let i = 0; i < 2; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(-31, 0); x.quadraticCurveTo(0, -1.6, 31, 0); x.quadraticCurveTo(0, 1.6, -31, 0); x.fill(); } star = new THREE.CanvasTexture(c); star.colorSpace = THREE.SRGBColorSpace; return star; };
export class Glint {
    constructor() { this.g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, depthWrite: false, fog: false })); this.g.material.color.setScalar(5); this.g.name = "Moon_jarglint"; this.g.renderOrder = 6; this.t = Math.random() * 9; }
    /** at: the lid's middle; d: how far off she is. Near by, the lid is a lid */
    step(dt, at, d, cam, calm) { const g = this.g; this.t += dt; const u = this.t % 3.1, w = calm ? 0.55 : Math.max(0, Math.sin(Math.min(1, u / 0.9) * Math.PI)) + 0.45 * Math.max(0, Math.sin(clamp((u - 1.25) / 0.6) * Math.PI)), k = w * clamp((d - 1.6) / 2.5); g.visible = k > 0.02; if (!g.visible) return; g.position.copy(at).addScaledVector(_v.copy(cam.position).sub(at).normalize(), 0.16); g.quaternion.copy(cam.quaternion); g.rotateZ(calm ? 0 : 0.25 * Math.sin(this.t * 0.7)); const s = (0.20 + 0.034 * d) * (0.6 + 0.4 * k); g.scale.set(s, s, 1); g.material.opacity = Math.min(1, k); }
    dispose() { this.g.removeFromParent(); this.g.geometry.dispose(); this.g.material.dispose(); }
}
