// features/fivemin/screw.js — THE TINY SCREW (4.8): Bubbe's left earring as something one can take off. A gold flower, a red drop that hangs, a bow round the lobe and, behind it, a screw with a flat head.
//   const e = screw(b, l)      b: bubbe(), l: lulu(), both in the scene. From now on this is the earring she wears; the one that belongs to her body is out of her mesh.
//   e.out 0 … 7                how far the screw is out (it turns as it goes); from 7 on nothing holds it
//   e.push, e.tug 0 … 1, -1 … 1   the last one: in, and to the side
//   e.nudge()                  a glint, and the drop swings · e.hold 0 … 1: Lulu's hands are there (she sits behind her, pose "screw")
//   e.at = "ear" | "palm" | "held" | "fist"      where it is; e.close 0 … 1: Lulu's hand shuts over it
//   e.update(dt)               every frame after b.update and l.update · e.spot: the screw's head, in the world
// Bubbe's ear never moves: what moves is gold.
import * as THREE from "three";
import * as P from "./props.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TIP = 0.082;
/** Her body at rest (3d/blender/fivemin/bubbe.py): where the lobe is, the middle of the old earring, and how far no piece of it is from there. */
const LOBE = [0.2045, 1.108, 0.044], OLD = { at: [0.204, 1.087, 0.046], r: 0.068 };
/** Lulu, in her own metres, sitting. screw: two fingers at the screw, the other hand on Bubbe's shoulder · palm: open in her lap, something very small in it · hold: held out */
export function poses(L) {
    const Q = L.def.poses, S0 = Q.sit; if (Q.screw) return; const aim = (S, s, T, f) => { const a = S[s]; for (let i = 0; i < 3; i++) a.h[i] = T.getComponent(i) - f[i] * TIP; a.f = f; };
    Q.screw = { ...S0, stiff: true, turn: [0.10, 0, 0], spine: [0.16, 0, 0], chest: [0.14, 0.06, 0], neck: [0, 0, 0], head: [-0.06, 0, 0.05], R: { h: [-0.05, 1.0, 0.45], e: [-1, -0.8, -0.2], f: [0.05, 0.22, 0.97], p: [0.55, -0.75, 0.1], g: 0.50, ix: 0.36, th: 1.0 }, L: { h: [0.05, 0.90, 0.42], e: [1, -0.6, -0.2], f: [-0.35, 0.05, 0.93], p: [0, -1, 0.05], g: 0.10 },
        live(S, t, p) { const z = p.fine; if (!z) return; const f = new V(0.10, 0.26, 0.96).normalize().toArray(); aim(S, "R", z.R, f); const c = Math.cos(z.roll), s = Math.sin(z.roll); S.R.p = [0.80 * c + 0.45 * s, -0.45 * c + 0.80 * s, 0.03]; S.L.h = z.L.toArray(); S.head[0] += 0.05 * z.busy; S.head[2] += 0.03 * z.busy; } };
    Q.palm = { ...S0, spine: [0.08, 0, 0], chest: [0.08, 0, 0], head: [0.10, 0, 0.03], R: { h: [0.010, 0.690, 0.290], e: [-1, -0.6, -0.4], f: [0.60, 0.10, 0.78], p: [0.05, 0.98, -0.10], g: 0.10, th: 0.15 }, live(S, t, p) { S.R.g = 0.10 + 0.50 * (p.close || 0); S.R.th = 0.15 + 0.6 * (p.close || 0); } };
    Q.holdout2 = { ...S0, spine: [0.12, 0.06, 0], chest: [0.12, 0.10, 0], head: [-0.02, 0, 0.05], R: { h: [-0.040, 0.830, 0.400], e: [-1, -0.8, -0.2], f: [0.16, 0.12, 0.98], p: [0.05, 0.98, -0.12], g: 0.14, th: 0.2 } };
    const W = Q.stand; Q.palmUp = { ...W, chest: [0.06, 0.06, 0], head: [0.02, 0, 0.05], R: { h: [-0.090, 1.080, 0.330], e: [-1, -0.8, -0.2], f: [0.15, 0.05, 0.98], p: [0.05, 0.98, -0.05], g: 0.12, th: 0.2 }, live: undefined };
}
function make() {
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: "#f0b93a", emissive: "#6a4206", emissiveIntensity: 0.30, metalness: 0.65, roughness: 0.24 }), red = new THREE.MeshStandardMaterial({ color: "#c81e2c", emissive: "#5a0208", emissiveIntensity: 0.55, roughness: 0.10 }), add = (geo, m, x, y, z, to = g) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); to.add(q); return q; }, ball = r => new THREE.SphereGeometry(r, 14, 10);
    // the flower looks out (+x); the bow goes under the lobe; the screw comes from behind (-z), a little outward, so that fingers get at it
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(ball(0.0062), gold, 0.0075, Math.sin(a) * 0.0082, Math.cos(a) * 0.0082).scale.set(0.55, 1, 1); } add(ball(0.0048), red, 0.0105, 0, 0).scale.set(0.8, 1, 1);
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.006, -0.004, 0], [0.004, -0.017, -0.002], [-0.002, -0.019, -0.012], [-0.002, -0.006, -0.0165], [-0.002, 0, -0.0165]].map(p => new V(...p))), 16, 0.0017, 6), gold, 0, 0, 0);
    const drop = new THREE.Group(); drop.position.set(0.0085, -0.010, 0.001); g.add(drop); add(new THREE.TorusGeometry(0.0030, 0.0009, 6, 12), gold, 0, -0.002, 0, drop); add(new THREE.LatheGeometry([[0, -0.031], [0.0062, -0.0285], [0.0088, -0.0225], [0.0070, -0.0155], [0.0026, -0.0080], [0, -0.0055]].map(p => new THREE.Vector2(...p)), 16), red, 0, 0, 0, drop); add(new THREE.LatheGeometry([[0, -0.0090], [0.0034, -0.0100], [0.0026, -0.0070], [0, -0.0050]].map(p => new THREE.Vector2(...p)), 12), gold, 0, 0, 0, drop);
    const sc = new THREE.Group(), turn = new THREE.Group(); sc.position.set(-0.002, 0, -0.0165); sc.quaternion.setFromUnitVectors(new V(0, 0, 1), new V(0.42, -0.05, -0.90).normalize()); sc.add(turn); g.add(sc); add(new THREE.CylinderGeometry(0.0014, 0.0014, 0.020, 8).rotateX(Math.PI / 2), gold, 0, 0, 0.001, turn); const h = add(new THREE.CylinderGeometry(0.0062, 0.0062, 0.0034, 10).rotateX(Math.PI / 2), gold, 0, 0, 0.0115, turn); h.material = gold.clone(); h.material.flatShading = true; add(new THREE.BoxGeometry(0.0095, 0.0014, 0.0012), new THREE.MeshStandardMaterial({ color: "#7a4e10", roughness: 0.6 }), 0, 0, 0.0133, turn);
    // a star of light, in the picture's plane
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,248,220,1)"); gr.addColorStop(0.18, "rgba(255,226,150,.55)"); gr.addColorStop(1, "rgba(255,210,120,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); x.fillStyle = "rgba(255,250,230,.9)"; for (const r of [0, Math.PI / 2]) { x.save(); x.translate(32, 32); x.rotate(r); x.beginPath(); x.moveTo(-31, 0); x.lineTo(0, -1.8); x.lineTo(31, 0); x.lineTo(0, 1.8); x.fill(); x.restore(); }
    const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); star.scale.setScalar(0.0001); g.add(star); Object.assign(g, { drop, turn, star }); return g;
}
export function screw(b, l) {
    poses(l); const e = { out: 0, push: 0, tug: 0, hold: 0, at: "ear", close: 0, spot: new V(), obj: new THREE.Group(), R: new V(), L: new V(), roll: 0, busy: 0 }, g = make(); e.obj.add(g); e.obj.name = "HerEarring";
    // the old one goes: whatever hangs together with what hangs there
    const wear = b.wear.bind(b), p = b.own.attributes.position, at = new V(...OLD.at), v = new V(), lost = new Set(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 2e4)).join(), gone = () => { const ix = b.own.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (!lost.has(key(ix[i]))) keep.push(ix[i], ix[i + 1], ix[i + 2]); e.lost = (ix.length - keep.length) / 3; b.own.setIndex(keep); };
    { const [s0, c] = b.info.parts.all, ix = b.full.array.subarray(s0, s0 + c), up = new Map(), root = k => { while (up.get(k) !== k) { up.set(k, up.get(up.get(k))); k = up.get(k); } return k; }, near = new Map(); for (let i = 0; i < c; i += 3) { const k = [0, 1, 2].map(j => key(ix[i + j])); for (const q of k) if (!up.has(q)) up.set(q, q); up.set(root(k[1]), root(k[0])); up.set(root(k[2]), root(k[0])); } for (let i = 0; i < c; i++) { const k = root(key(ix[i])), d = v.fromBufferAttribute(p, ix[i]).distanceTo(at); near.set(k, Math.max(near.get(k) || 0, d)); } for (const k of up.keys()) if (near.get(root(k)) < OLD.r) lost.add(k); }
    b.wear = o => { wear(o); gone(); return b; }; gone();
    const ear = new V(...LOBE).sub(b.at0.head); let sw = 0, vs = 0, gl = 0, t = 0; const w = new V(), q = new THREE.Quaternion(); l.fine = e; b.obj.parent.add(e.obj);
    e.nudge = (k = 1) => { vs += 5.5 * k; if (k > 0.5) gl = 1; };
    /** f: which way a hand's fingers point, p: which way its palm looks (its own metres, from the pose) */
    const inHand = (F, s, along, up) => { F.obj.updateWorldMatrix(true, true); const B = F.B, a = B["hand" + s].getWorldPosition(new V()), i = B["fg" + s + "1"] ? B["fg" + s + "1"].getWorldPosition(new V()) : a, d = i.clone().sub(a); return a.addScaledVector(d, along).add(new V(0, up, 0)); };
    e.update = dt => {
        t += dt; vs += (-sw * 95 - vs * 3.2) * dt; sw = clamp(sw + vs * dt, -0.9, 0.9); g.drop.rotation.set(sw, 0, sw * 0.4); gl = Math.max(0, gl - dt / 0.55); const s = Math.sin(Math.min(1, (1 - gl) * 1.6) * Math.PI) * (gl > 0 ? 1 : 0); g.star.scale.setScalar(0.0001 + 0.060 * s); g.star.material.rotation = t * 0.8; g.star.position.set(0.013, 0.004, -0.006);
        const o = clamp(e.out, 0, 7); g.turn.rotation.z = o * 1.9 + e.tug * 0.8; g.turn.position.z = o * 0.0011 - e.push * 0.0030; const H = b.B.head; H.updateWorldMatrix(true, false); H.getWorldQuaternion(q);
        if (e.at === "ear") { e.obj.position.copy(H.localToWorld(w.copy(ear))); e.obj.quaternion.copy(q); e.obj.scale.setScalar(1); }
        else if (e.at === "palm" || e.at === "held") { e.obj.position.copy(inHand(l, "R", 0.75, 0.022 - 0.006 * e.close)); e.obj.quaternion.copy(l.obj.quaternion).multiply(LIE); e.obj.scale.setScalar(1.15); }
        e.obj.visible = e.at !== "fist"; e.obj.updateMatrixWorld(true); g.turn.localToWorld(e.spot.set(0, 0, 0.012));
        // Lulu's fingers: at the screw, wherever her chair is
        l.obj.updateWorldMatrix(true, false); e.busy += ((e.at === "ear" ? 1 : 0) - e.busy) * Math.min(1, dt * 5); e.roll = Math.sin(o * Math.PI) * 0.55 + e.tug * 0.7; e.R.copy(e.spot); e.R.y += 0.002 * Math.sin(t * 1.9); if (e.hold < 1) e.R.lerp(w.set(-0.10, 0.80, 0.30).applyMatrix4(l.obj.matrixWorld), 1 - e.hold); l.obj.worldToLocal(e.R);
        b.obj.updateWorldMatrix(true, false); e.L.set(0.155, 0.905, -0.045); b.obj.localToWorld(e.L); l.obj.worldToLocal(e.L);
    };
    e.dispose = () => { l.fine = null; e.obj.removeFromParent(); e.obj.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }; e.update(0); return e;
}
const LIE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, Math.PI / 2));
