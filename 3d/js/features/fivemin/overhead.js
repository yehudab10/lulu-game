// features/fivemin/overhead.js — what hangs over Avenue J today: wires, traffic lights, a street sign, a pair of sneakers, FOR LEASE from one side to the other. Nobody ever sees it directly: it's in the
// puddles of 1962 (story.md 2.3), where the road shows today upside down, and would be nothing but sky in the middle of the street. x along the street, z across, y up (m).
import * as THREE from "three";

const SAYS = [["FOR LEASE", "#f4f1e8", "#b3202c", 6.4, 1.3], ["AVENUE J", "#1f6b45", "#f4f7f2", 3.4, 0.8], ["NO PARKING", "#f4f1e8", "#b3202c", 2.6, 0.9], ["GRAND OPENING", "#e8c23c", "#22304e", 6.8, 1.2], ["SALE", "#c9303c", "#ffffff", 3.4, 1.2]];
function sheet() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128 * SAYS.length; const x = c.getContext("2d"); x.textAlign = "center"; x.textBaseline = "middle";
    SAYS.forEach(([w, b, f], i) => { x.fillStyle = b; x.fillRect(0, i * 128, 512, 128); x.strokeStyle = f; x.lineWidth = 6; x.strokeRect(9, i * 128 + 9, 494, 110); x.fillStyle = f; let s = 92; do { x.font = `900 ${s}px Arial, sans-serif`; s -= 4; } while (x.measureText(w).width > 450); x.fillText(w, 256, i * 128 + 68); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** from … to: how far along. → { g, dispose } */
export function overhead(from, to, step = 8.5) {
    const g = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1), B = [], bm = new THREE.MeshBasicMaterial(), t = sheet(), pm = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), pos = [], uv = [], ix = []; g.name = "smOverhead"; const put = (col, x, y, z, a, b, c, r = 0) => B.push([col, x, y, z, a, b, c, r]);
    let n = 0; for (let x = from; x < to; x += step, n++) {
        const y = 6.4 + (n * 7 % 3) * 0.5, k = n % 5; put("#22252b", x, y, 0, 0.07, 0.07, 30); if (n % 2) put("#22252b", x + 0.5, y + 0.7, 0, 0.05, 0.05, 30);
        if (k === 0 || k === 3) { const i = k === 0 ? (n % 10 ? 0 : 3) : n % 2 ? 4 : 0, [, , , w, h] = SAYS[i], q = pos.length / 3; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y - h + b * h, -a * w / 2 + (k ? 0.8 : -0.4)); uv.push(a > 0 ? 1 : 0, 1 - (i + 1 - b) / SAYS.length); } ix.push(q, q + 1, q + 2, q, q + 2, q + 3); }
        if (k === 1) for (const z of n % 2 ? [-1.7, 1.9] : [0.4]) { put("#d9a520", x, y - 0.75, z, 0.4, 1.35, 0.46); for (const [i, c] of ["#ff3b30", "#5a4310", "#1c4a2c"].entries()) put(c, x - 0.21, y - 0.33 - i * 0.42, z, 0.06, 0.32, 0.32); }
        if (k === 4) { const i = 1, [, , , w, h] = SAYS[i], q = pos.length / 3; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y - h + b * h, -a * w / 2 + 4.2); uv.push(a > 0 ? 1 : 0, 1 - (i + 1 - b) / SAYS.length); } ix.push(q, q + 1, q + 2, q, q + 2, q + 3); }
        if (k === 2) { for (const s of [0, 1]) { put("#e9e6de", x, y - 0.5 - s * 0.24, 0.6 + s * 0.16, 0.02, 0.9 + s * 0.4, 0.02); put(s ? "#e7e9ec" : "#dfe2e6", x + 0.08, y - 1.05 - s * 0.42, 0.6 + s * 0.16, 0.52, 0.2, 0.2, 0.7); put("#c9303c", x + 0.08, y - 1.0 - s * 0.42, 0.6 + s * 0.16, 0.2, 0.22, 0.215, 0.7); } for (let i = 0; i < 6; i++) put(i % 3 ? "#7c828c" : "#a7a39c", x, y + 0.16, -3.4 + i * 0.5 + (i * i % 3) * 0.12, 0.3, 0.24, 0.18); }
    }
    const m = new THREE.InstancedMesh(box, bm, B.length), o = new THREE.Object3D(), c = new THREE.Color(); B.forEach(([col, x, y, z, a, b, d, r], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, r); o.scale.set(a, b, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(col)); }); m.frustumCulled = false;
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(ix); const s = new THREE.Mesh(pg, pm); s.frustumCulled = false; g.add(m, s); g.matrixAutoUpdate = false; g.visible = false;
    return { g, dispose() { g.removeFromParent(); m.dispose(); for (const q of [box, bm, pg, pm, t]) q.dispose(); } };
}
