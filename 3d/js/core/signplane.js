// A flat board with writing on it that can be walked round. A plane drawn from both sides (DoubleSide) shows its words in mirror
// writing from behind; this one has two faces instead, still one mesh and one draw. Its material is a plain FrontSide one.
//   signPlane(w, h)                    → the back says the same, readable (a shop's board, a bus stop, a sign over the road)
//   signPlane(w, h, { blank: true })   → the back is bare: one flat color out of the picture's bottom left corner, `at` = [u, v] (a speed limit)
import * as THREE from "three";

export function signPlane(w, h, { blank = false, at = [0.06, 0.08] } = {}) {
    const x = w / 2, y = h / 2, g = new THREE.BufferGeometry();
    const p = [-x, y, 0, x, y, 0, -x, -y, 0, x, -y, 0], n = [], uv = [0, 1, 1, 1, 0, 0, 1, 0];
    for (let i = 0; i < 8; i++) n.push(0, 0, i < 4 ? 1 : -1);
    for (let i = 0; i < 4; i++) uv.push(...(blank ? at : [1 - uv[i * 2], uv[i * 2 + 1]]));
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.concat(p), 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex([0, 2, 1, 2, 3, 1, 4, 5, 6, 6, 5, 7]);
    return g;
}
