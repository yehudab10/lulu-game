// features/pets/store/standin.js — ⚠️ A TEMPORARY STAND-IN, DELETE ME (ci/petstore). The animals + the pet system are
// ci/pets' (features/pets/rig.js + ctx.pets). Until they are on main the store is built against THIS: a handful of species
// rows shaped like the contract's, a ctx.pets that keeps nothing, and blobs for animals (two spheres and a tail) — never
// shown to a player (the pets switch is off). store/animals.js is the one place that reads it.
import * as THREE from "three";

export const SPECIES = [
    { id: "puppy", kind: "dog", name: "Puppy", price: 180, size: 0.34, traits: ["Loyal", "Loud", "Loves shoes"], looks: [{ id: "gold", hex: "#D9A441" }, { id: "choc", hex: "#6B4226" }, { id: "spot", hex: "#F2EDE4" }] },
    { id: "kitten", kind: "cat", name: "Kitten", price: 150, size: 0.28, traits: ["Aloof", "Soft", "Judges you"], looks: [{ id: "grey", hex: "#8E9AA6" }, { id: "ginger", hex: "#E08A3C" }, { id: "tux", hex: "#2E2E33" }] },
    { id: "goldfish", kind: "fish", name: "Goldfish", price: 20, size: 0.09, traits: ["Quiet", "Shiny"], looks: [{ id: "gold", hex: "#FF9A3C" }, { id: "blue", hex: "#4FC3F7" }, { id: "pink", hex: "#F48FB1" }] },
    { id: "parrot", kind: "bird", name: "Parrot", price: 260, size: 0.24, traits: ["Talks", "Repeats", "Never forgets"], looks: [{ id: "green", hex: "#43A047" }, { id: "red", hex: "#E53935" }, { id: "blue", hex: "#1E88E5" }] },
    { id: "hamster", kind: "hamster", name: "Hamster", price: 40, size: 0.11, traits: ["Tiny", "Night owl"], looks: [{ id: "sand", hex: "#E3B778" }, { id: "white", hex: "#F5F1E8" }] },
    { id: "turtle", kind: "turtle", name: "Turtle", price: 90, size: 0.2, traits: ["Calm", "Slow", "Wise"], looks: [{ id: "green", hex: "#5C8D3A" }, { id: "olive", hex: "#7A7A3A" }] },
];
export const NAMES = ["Kugel", "Latke", "Pickles", "Babka", "Mendy", "Shmutz", "Bissli", "Cholent", "Noodle", "Zeesy"];

const mine = [];
export const pets = {
    standin: true,
    species: () => SPECIES,
    names: () => NAMES,
    mine: () => mine.slice(),
    active: () => mine[mine.length - 1] || null,
    adopt(speciesId, { name, look } = {}) { const p = { id: "p" + (mine.length + 1), species: speciesId, name, look, wears: null, fluff: 0 }; mine.push(p); return { ok: true, pet: p }; },
    setActive() { return true; },
    give(itemId) { const a = mine[mine.length - 1]; if (a) a.wears = itemId; return { ok: !!a }; },
};

/** A blob animal: { obj, update(dt, { speed, t }) }. */
export function blob(sp, look) {
    const g = new THREE.Group(), s = sp.size || 0.3, hex = (look && look.hex) || "#999999";
    const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 });
    const geo = new THREE.SphereGeometry(1, 10, 8);
    const body = new THREE.Mesh(geo, mat), head = new THREE.Mesh(geo, mat), tail = new THREE.Mesh(geo, mat);
    const fish = sp.kind === "fish", lift = fish ? 0 : s * 0.42;
    body.scale.set(s * 0.32, s * (sp.kind === "turtle" ? 0.2 : 0.3), s * 0.5); body.position.y = lift;
    head.scale.setScalar(s * (fish ? 0.01 : 0.24)); head.position.set(0, lift + s * 0.2, s * 0.42);
    tail.scale.set(s * 0.06, s * (fish ? 0.22 : 0.06), s * 0.25); tail.position.set(0, lift + s * 0.1, -s * 0.55);
    g.add(body, head, tail);
    return {
        obj: g,
        update(dt, st = {}) {
            const t = st.t || 0, v = st.speed || 0;
            tail.rotation.y = Math.sin(t * (fish ? 9 : 12)) * 0.6;
            body.position.y = lift + (fish ? 0 : Math.abs(Math.sin(t * (6 + v * 4))) * s * 0.08 * Math.min(1, v + 0.2));
        },
        dispose() { geo.dispose(); mat.dispose(); },
    };
}
