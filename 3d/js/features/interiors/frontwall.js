// features/interiors/frontwall.js — 🧱 THE FOURTH WALL (ci/glowup).
// The first rooms (the bar, the cheder, urgent care, the precinct, the bank, the courthouse) are models cut open toward a
// fixed camera at +z. Since the camera walks in with her, the cut side is on her left or right as she comes through the door:
// a flat blank slab over a third of the first picture. Now that side has its wall — the room's own wall / wainscot / rail
// colours, pilasters and a few framed things. It's made of faces that look INTO the room only: a mini-game's camera that
// still films from outside sees straight through it. One mesh, one draw; no rays (the lens is already kept inside).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// warm / glow: a dim room's wall, lifted toward a warm tone as if its lamps reached it (the bar's was near black)
// w × h × the wall's z · wain: the wainscot's height · posts: a pilaster every … m · art: what hangs on it
const FRAMED = [["#3B2A22", "#F2E6CC", "#7A8B6A"], ["#3B2A22", "#F2E6CC", "#8A5A44"], ["#3B2A22", "#F2E6CC", "#5C6F86"]];
const PAPERS = ["#F6D860", "#EF8A7A", "#8FC7EE", "#A6D785", "#F3B3D0", "#FFFFFF"];
export const WALLS = {
    bar:        { w: 16, h: 4.2, z: 5.12, wain: 1.15, posts: 4, art: "frames", warm: "#7E4A66", glow: 0.025 },
    school:     { w: 18, h: 3.8, z: 4.12, wain: 1.0, posts: 0, art: "papers" },
    hospital:   { w: 16, h: 3.8, z: 5.12, wain: 0.9, posts: 0, art: "notices" },
    police:     { w: 16, h: 4.2, z: 5.12, wain: 1.1, posts: 4, art: "notices" },
    bank:       { w: 16, h: 4.8, z: 5.12, wain: 1.0, posts: 4, art: "frames" },
    courthouse: { w: 14, h: 4.6, z: 4.62, wain: 1.2, posts: 3.5, art: "frames" },
};
const noRay = () => {};
const col = new THREE.Color();

/** Close the room's open side (before ground.js shades it). → the mesh, or null (a room that has all its walls). */
export function frontWall(rt) {
    const S = WALLS[rt.def.id];
    if (!S || !rt.root) return null;
    const own = {};
    rt.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { const k = /(Wall|Wainscot|Rail|Shelf)$/.exec(m.name || ""); if (k && !own[k[1]]) own[k[1]] = m.color; } });
    const wall0 = own.Wall || new THREE.Color("#E8DCC6"), wall = S.warm ? wall0.clone().lerp(new THREE.Color(S.warm), 0.6) : wall0, wain = (S.warm && own.Wainscot) ? own.Wainscot.clone().lerp(new THREE.Color(S.warm), 0.3) : own.Wainscot || wall.clone().multiplyScalar(0.6), rail = own.Rail || own.Shelf || wain.clone().lerp(wall, 0.4);
    const geos = [];
    /** A flat piece facing into the room: middle (x, y), d m in front of the wall. */
    const q = (w, h, x, y, d, c) => {
        const g = new THREE.PlaneGeometry(w, h); g.deleteAttribute("uv"); g.rotateY(Math.PI); g.translate(x, y, S.z - d);
        const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(c);
        for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
        g.setAttribute("color", new THREE.BufferAttribute(a, 3)); geos.push(g);
    };
    const dk = c => c.clone().multiplyScalar(0.62);
    q(S.w + 0.4, S.h, 0, S.h / 2, 0, wall);
    q(S.w, S.wain, 0, S.wain / 2, 0.03, wain);
    q(S.w, 0.07, 0, S.wain + 0.03, 0.06, rail);
    q(S.w, 0.16, 0, 0.08, 0.05, dk(wain));
    q(S.w, 0.12, 0, S.h - 0.06, 0.05, dk(wall));
    const n = S.posts ? Math.round(S.w / S.posts) : 0, xs = [];
    for (let i = 0; i <= n && n; i++) { const x = -S.w / 2 + i * S.w / n; q(0.42, S.h, x, S.h / 2, 0.08, wall.clone().lerp(rail, 0.25)); q(0.5, 0.2, x, S.h - 0.2, 0.1, rail); q(0.5, 0.24, x, 0.12, 0.1, dk(wain)); if (i < n) xs.push(x + S.w / n / 2); }
    if (!n) for (let x = -S.w / 2 + 2; x < S.w / 2 - 1; x += 3.5) xs.push(x);
    // (nothing hangs by the door she comes in at: the lens stands right there, and one frame filled the edge of the picture)
    const ds = rt.spots && rt.spots.door, by = ds ? xs.filter(x => Math.abs(x - ds.x) > 4.2) : xs;
    const y = S.wain + (S.h - S.wain) * 0.47;
    by.forEach((x, i) => {
        if (S.art === "frames") {
            const F = FRAMED[i % 3], w = i % 2 ? 1.0 : 1.3, h = i % 2 ? 1.3 : 0.95;
            q(w + 0.16, h + 0.16, x, y, 0.05, F[0]); q(w, h, x, y, 0.06, F[1]); q(w - 0.28, h - 0.28, x, y, 0.07, F[2]);
            q((w - 0.28) * 0.5, (h - 0.28) * 0.36, x, y - (h - 0.28) * 0.32, 0.08, dk(new THREE.Color(F[2])));
        } else {
            const kids = S.art === "papers", W = 1.9, H = 1.15;
            q(W + 0.14, H + 0.14, x, y, 0.05, kids ? "#FFFFFF" : "#6B4E37"); q(W, H, x, y, 0.06, kids ? "#CDE7B4" : "#C89F6B");
            for (let k = 0; k < 6; k++) { const px = x + (k % 3 - 1) * 0.6 + ((i * 7 + k * 5) % 5 - 2) * 0.02, py = y + (k < 3 ? 0.27 : -0.27), c = PAPERS[(i * 2 + k) % 6]; if (!kids && (i + k) % 4 === 0) continue;
                q(0.42, 0.4, px, py, 0.07, kids ? "#FFFFFF" : "#F7F4EC"); q(kids ? 0.24 : 0.32, kids ? 0.22 : 0.07, px, py + (kids ? 0 : 0.1), 0.08, kids ? c : ["#4B6A88", "#B5483C", "#4B6A88"][k % 3]); }
        }
    });
    geos.reverse();      // (the nearest pieces first: what they cover of the wall isn't shaded)
    const g = mergeGeometries(geos, false); for (const x of geos) x.dispose();
    const mesh = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.85 }, S.glow ? { emissive: "#FF9A5A", emissiveIntensity: S.glow } : null))));
    mesh.name = "FrontWall"; mesh.receiveShadow = true; mesh.raycast = noRay; mesh.userData.fadeOk = false; mesh.userData.wallLike = true;
    mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    rt.add(mesh);
    return mesh;
}
