// features/chopper/wash.js — 🍃 THE WIND OFF THE BLADES: leaves, papers and somebody's hats go round and away while it is low over the ground. One draw,
// a pure function of the time and the place (nothing kept between frames but where it blows from).
import * as THREE from "three";
import { WASH } from "./data.js";
const N = 56, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const COLS = ["#C9862B", "#A65A2A", "#D9A441", "#7FA650", "#FFFDF5", "#FFFDF5", "#F4EBD2"];
export function makeWash(scene) {
    const g = new THREE.PlaneGeometry(0.34, 0.24), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, name: "ChopperWash" }), N);
    m.frustumCulled = false; m.name = "ChopperWash"; m.visible = false; for (let i = 0; i < N; i++) m.setColorAt(i, _c.set(COLS[i % COLS.length])); scene.add(m);
    let k = 0;
    return {
        mesh: m,
        /** want: 0…1 how hard it blows; ground: the height of what is under it. */
        tick(dt, t, x, z, ground, want) {
            k += (want - k) * Math.min(1, dt * 1.4); m.visible = k > 0.03; if (!m.visible) return;
            for (let i = 0; i < N; i++) {
                const h = (i * 0.61803) % 1, u = (t * (0.34 + h * 0.3) + h * 7) % 1, a = i * 2.39996 + t * 0.9 + u * 2.6, r = 1.6 + u * WASH.r * (0.55 + h * 0.45), y = Math.sin(u * Math.PI) * (0.7 + h * 2.6) + 0.12;
                _p.set(x + Math.cos(a) * r, ground + y, z + Math.sin(a) * r); _e.set(t * 7 + i, t * 5 + i * 2, t * 6 * (h - 0.5)); const s = k * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u * u) * (0.8 + h * 0.9);
                m.setMatrixAt(i, _m.compose(_p, _q.setFromEuler(_e), _s.setScalar(Math.max(0.001, s))));
            }
            m.instanceMatrix.needsUpdate = true;
        },
        dispose() { m.removeFromParent(); g.dispose(); m.material.dispose(); m.dispose(); },
    };
}
