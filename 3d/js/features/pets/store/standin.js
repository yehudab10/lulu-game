// features/pets/store/standin.js — ⚠️ A TEMPORARY STAND-IN, DELETE ME (ci/petstore). How an animal is built and how it moves
// is the pet system's ANIMAL KIT (features/pets/rig.js — ci/pets' step 2). Until that file is on main the store's pens and
// windows are filled with THESE: blobs (a body, a head, a tail) the right size and colour — never shown to a player (the
// pets switch is off). store/animals.js › make() is the one place that calls it; the day rig.js lands, that call becomes
// makeAnimal() and this file goes.
import * as THREE from "three";

const SIZE = { dog: 0.36, cat: 0.3, parrot: 0.24, rabbit: 0.24, hamster: 0.11, goldfish: 0.09, turtle: 0.2 };
const HEX = { fluffy: "#EFE6D8", goofy: "#C98F4E", sausage: "#6B4226", tabby: "#E08A3C", tuxedo: "#2E2E33", green: "#43A047", lop: "#C9B8A4", golden: "#E3B778", gold: "#FF9A3C", box: "#5C8D3A" };
const geo = new THREE.SphereGeometry(1, 10, 8);

/** A blob animal facing +z: { obj, update(dt, { speed, t, gait, k }), wear(item | null), fluff(k), dispose() }. */
export function blob(speciesId, lookId) {
    const g = new THREE.Group(), s = SIZE[speciesId] || 0.25;
    const mat = new THREE.MeshStandardMaterial({ color: HEX[lookId] || "#999999", roughness: 0.85 });
    const body = new THREE.Mesh(geo, mat), head = new THREE.Mesh(geo, mat), tail = new THREE.Mesh(geo, mat);
    const fish = speciesId === "goldfish", lift = fish ? 0 : s * 0.42, inner = new THREE.Group();
    body.scale.set(s * 0.32, s * (speciesId === "turtle" ? 0.2 : 0.3), s * 0.5); body.position.y = lift;
    head.scale.setScalar(s * (fish ? 0.01 : 0.24)); head.position.set(0, lift + s * 0.2, s * 0.42);
    tail.scale.set(s * 0.06, s * (fish ? 0.22 : 0.06), s * 0.25); tail.position.set(0, lift + s * 0.1, -s * 0.55);
    inner.add(body, head, tail); g.add(inner);
    let ring = null, puff = 0;
    return {
        obj: g, height: s * 0.8,
        update(dt, st = {}) {
            const t = st.t || 0, v = st.speed || 0;
            tail.rotation.y = Math.sin(t * (fish ? 9 : 12)) * 0.6;
            inner.position.y = fish ? 0 : Math.abs(Math.sin(t * (6 + v * 4))) * s * 0.1 * Math.min(1, v + 0.15);
            inner.rotation.z = st.gait === "roll" ? Math.sin(Math.min(1, st.k || 0) * Math.PI * 2) * 1.4 : 0;
            inner.rotation.x = st.gait === "play" ? 0.35 : st.gait === "sit" ? -0.3 : 0;
            inner.scale.setScalar(1 + puff * 0.18);
        },
        wear(item) {
            if (ring) { ring.removeFromParent(); ring.geometry.dispose(); ring.material.dispose(); ring = null; }
            if (!item) return;
            ring = new THREE.Mesh(new THREE.TorusGeometry(s * 0.2, s * 0.05, 6, 14), new THREE.MeshStandardMaterial({ color: item.col || "#D7263D" }));
            ring.position.set(0, lift + s * 0.1, s * 0.3); inner.add(ring);
        },
        fluff(k) { puff = k; },
        dispose() { mat.dispose(); if (ring) { ring.geometry.dispose(); ring.material.dispose(); } },
    };
}
