// features/fivemin/lot.js — the municipal parking lot on East 8th Street, where Mirel's house was (story.md 2.1 and 2.3). The regular town leaves the ground there empty for features/parking, which isn't on this
// page: here it's a plain piece of old asphalt, with its lines nearly gone.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";

const W = 26, D = 20;
function ground() {
    const c = document.createElement("canvas"); c.width = 832; c.height = 640; const x = c.getContext("2d"), k = 32; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    x.fillStyle = "#4b4746"; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 9000; i++) { const v = 52 + r() * 48; x.fillStyle = `rgba(${v | 0},${v | 0},${v * 0.98 | 0},.5)`; x.fillRect(r() * c.width, r() * c.height, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(${i % 2 ? "38,36,38" : "88,84,82"},.35)`; x.beginPath(); x.ellipse(r() * c.width, r() * c.height, 30 + r() * 80, 20 + r() * 40, r() * 3, 0, 7); x.fill(); }
    // (somebody has patched a long piece: where the walls stood)
    x.fillStyle = "rgba(34,32,34,.55)"; x.fillRect(5.2 * k, 3.0 * k, 9.4 * k, 0.5 * k); x.fillRect(5.2 * k, 3.0 * k, 0.5 * k, 8.6 * k); x.fillRect(14.1 * k, 3.0 * k, 0.5 * k, 8.6 * k);
    x.strokeStyle = "#1f1d1f"; x.lineWidth = 1.6; for (let i = 0; i < 9; i++) { let a = r() * c.width, b = r() * c.height; x.beginPath(); x.moveTo(a, b); for (let n = 0; n < 9; n++) { a += (r() - 0.5) * 70; b += (r() - 0.4) * 50; x.lineTo(a, b); } x.stroke(); }
    for (let i = 0; i <= 9; i++) for (let y = 0; y < 5 * k; y += 5) if (r() > 0.28) { x.fillStyle = `rgba(226,222,208,${0.3 + r() * 0.45})`; x.fillRect((1.7 + i * 2.5) * k, y + 14, 3.6, 5); x.fillRect((1.7 + i * 2.5) * k, c.height - y - 90, 3.6, 5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** The lot, laid into the world where the town left room for it: { g, dispose } (null: there's none in this town). */
export function lot() {
    const s = ctx.town && ctx.town.spot && ctx.town.spot("parkLot"); if (!s || s.lotX == null) return null; const g = new THREE.Group(), t = ground(), gone = [t], own = (geo, mat) => { gone.push(geo, mat); return new THREE.Mesh(geo, mat); }; g.name = "smLot";
    const ox = s.lotX, oz = s.lotZ; g.position.set(ox - s.nx * D / 2, 0, oz - s.nz * D / 2); g.rotation.y = Math.atan2(s.nx, s.nz);        // (+z: out to the street)
    const pad = own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); pad.position.y = 0.05; pad.receiveShadow = true; g.add(pad);
    const stone = new THREE.MeshStandardMaterial({ color: "#a9a398", roughness: 0.95 }), kerb = own(new THREE.BoxGeometry(W, 0.16, 0.24), stone); kerb.position.set(0, 0.1, -D / 2); g.add(kerb); for (const q of [-1, 1]) { const e = own(new THREE.BoxGeometry(0.24, 0.16, D), stone); e.position.set(q * W / 2, 0.1, 0); g.add(e); }
    const post = new THREE.CylinderGeometry(0.09, 0.1, 0.95, 8), yellow = new THREE.MeshStandardMaterial({ color: "#c9a13a", roughness: 0.7 }), posts = new THREE.InstancedMesh(post, yellow, 6), m = new THREE.Matrix4(); gone.push(post, yellow); for (let i = 0; i < 6; i++) posts.setMatrixAt(i, m.makeTranslation(-W / 2 + 1.6 + i * (W - 3.2) / 5, 0.48, -D / 2 + 0.5)); posts.castShadow = true; g.add(posts);
    ctx.scene.add(g); return { g, w: W, d: D, dispose() { g.removeFromParent(); posts.dispose(); for (const q of new Set(gone)) q.dispose(); } };
}
