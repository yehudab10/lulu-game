// features/pets/props.js — 🐾 the THINGS a pet has: a bed, a bowl, a ball, a goldfish bowl, a hamster cage with a wheel
// that really spins, a turtle tank, a parrot's perch. Code-built, vertex-coloured, each ONE merged mesh (+ one glass mesh
// where there is glass) — a room with all of them is ≤ 8 draws. A prop is { group, update(dt), dispose(), pet? }.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeAnimal } from "./rig.js";

let SOLID = null, GLASS = null, WATER = null;
const solid = () => SOLID || (SOLID = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.02, name: "petsProp" }));
const glass = () => GLASS || (GLASS = new THREE.MeshStandardMaterial({ color: "#DFF3FA", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, name: "petsGlass" }));
const water = () => WATER || (WATER = new THREE.MeshStandardMaterial({ color: "#7CCBEA", roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false, name: "petsWater" }));
const _c = new THREE.Color();
/** A geometry painted one colour (optionally moved / turned), ready to merge. */
function part(geo, col, pos, rot, scale) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (scale) g.scale(scale[0], scale[1], scale[2]);
    if (rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    if (pos) g.translate(pos[0], pos[1], pos[2]);
    _c.set(col);
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    g.deleteAttribute("uv");
    return g;
}
function mesh(parts, mat = solid()) { const m = new THREE.Mesh(mergeGeometries(parts, false), mat); m.castShadow = true; m.receiveShadow = true; for (const p of parts) p.dispose(); return m; }
const prop = (group, update, extra) => Object.assign({ group, update: update || (() => { }), dispose() { group.removeFromParent(); group.traverse(o => { if (o.isMesh && o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); }); if (this.pet) this.pet.dispose(); } }, extra || {});

/** A round, squashy pet bed (r = its radius in metres; col = the cushion). */
export function makeBed(r = 0.3, col = "#C2456B") {
    const g = new THREE.Group(); g.name = "petBed";
    g.add(mesh([
        part(new THREE.TorusGeometry(r * 0.82, r * 0.26, 8, 18), col, [0, r * 0.24, 0], [Math.PI / 2, 0, 0], [1, 1, 0.9]),
        part(new THREE.CylinderGeometry(r * 0.8, r * 0.86, r * 0.16, 16), "#F4E9D8", [0, r * 0.1, 0]),
        part(new THREE.SphereGeometry(r * 0.62, 12, 6), "#FFF8EC", [0, r * 0.12, 0], null, [1, 0.22, 1]),
    ]));
    return prop(g);
}
/** A food bowl: full (kibble heaped) or empty. `set(full)` swaps. */
export function makeBowl(r = 0.085, col = "#3E7CC9") {
    const g = new THREE.Group(); g.name = "petBowl";
    g.add(mesh([
        part(new THREE.CylinderGeometry(r * 0.82, r, r * 0.55, 16, 1, true), col, [0, r * 0.275, 0]),
        part(new THREE.CylinderGeometry(r, r, r * 0.06, 16), col, [0, r * 0.03, 0]),
        part(new THREE.TorusGeometry(r * 0.82, r * 0.07, 6, 16), "#FFFFFF", [0, r * 0.55, 0], [Math.PI / 2, 0, 0]),
        part(new THREE.CylinderGeometry(r * 0.76, r * 0.76, r * 0.04, 14), "#2A2F3A", [0, r * 0.12, 0]),
    ]));
    const food = mesh([part(new THREE.SphereGeometry(r * 0.72, 10, 5), "#9A5B2C", [0, r * 0.3, 0], null, [1, 0.42, 1]),
        ...[[0.3, 0.1], [-0.25, 0.2], [0.05, -0.3], [-0.1, 0.02], [0.25, -0.2]].map(([x, z]) => part(new THREE.SphereGeometry(r * 0.13, 6, 4), "#B8763F", [x * r, r * 0.58, z * r]))]);
    g.add(food);
    return prop(g, null, { set(full) { food.visible = !!full; }, food });
}
/** A tennis ball. */
export function makeBall(r = 0.035) {
    const g = new THREE.Group(); g.name = "petBall";
    g.add(mesh([part(new THREE.SphereGeometry(r, 12, 8), "#CFE22E"), part(new THREE.TorusGeometry(r * 0.99, r * 0.07, 5, 16), "#FFFFFF", null, [0.6, 0, 0.4]), part(new THREE.TorusGeometry(r * 0.99, r * 0.07, 5, 16), "#FFFFFF", null, [0.6, Math.PI / 2, -0.4])]));
    return prop(g);
}
/** A goldfish bowl with water, gravel, a plant — and the fish, really swimming its little circle. */
export function makeFishBowl(pet = { look: "gold" }, r = 0.17) {
    const g = new THREE.Group(); g.name = "fishBowl";
    g.add(mesh([
        part(new THREE.SphereGeometry(r * 0.86, 12, 5, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), "#E9D9A8", [0, r, 0]),
        ...[[0.3, 0.2, "#D98C5F"], [-0.35, -0.1, "#B9C2CC"], [0.05, -0.4, "#8FB7D9"]].map(([x, z, c]) => part(new THREE.SphereGeometry(r * 0.1, 6, 4), c, [x * r, r * 0.3, z * r])),
        part(new THREE.ConeGeometry(r * 0.07, r * 0.75, 5), "#4FA35A", [-r * 0.42, r * 0.6, r * 0.15], [0, 0, 0.12]),
        part(new THREE.ConeGeometry(r * 0.06, r * 0.55, 5), "#63B86B", [-r * 0.3, r * 0.5, r * 0.25], [0, 0, -0.2]),
        part(new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 0.06, 14), "#B7C4CF", [0, r * 0.03, 0]),
    ]));
    const w = new THREE.Mesh(new THREE.SphereGeometry(r * 0.93, 16, 10, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), water()); w.position.y = r; w.renderOrder = 2; g.add(w);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, Math.PI * 0.16, Math.PI * 0.84), glass()); gl.position.y = r; gl.renderOrder = 3; g.add(gl);
    const rim = mesh([part(new THREE.TorusGeometry(r * 0.5, r * 0.045, 6, 18), "#DFF3FA", [0, r * 1.86, 0], [Math.PI / 2, 0, 0])]); g.add(rim);
    const fish = makeAnimal("goldfish", { look: pet.look || "gold", shadow: false, clip: "swim" });
    fish.group.scale.multiplyScalar(r / 0.13 * 1.15);      // (cartoon scale: a goldfish you can see from across the room) g.add(fish.group);
    let t = Math.random() * 6, look = 0;
    const update = dt => {
        t += dt * 0.55;
        const a = t + Math.sin(t * 0.7) * 0.6, rad = r * 0.36;
        fish.group.position.set(Math.cos(a) * rad, r * (0.95 + Math.sin(t * 1.3) * 0.18), Math.sin(a) * rad);
        fish.group.rotation.y = -a + (look > 0 ? 0 : 0);
        fish.update(dt);
    };
    update(0);
    return prop(g, update, { pet: fish, kind: "bowl", hello() { fish.set("happy", { restart: true, once: true, then: "swim" }); } });
}
/** A hamster cage: a tray of shavings, thin bars, a little house, a water bottle — and a WHEEL that spins when it runs. */
export function makeCage(pet = { look: "golden" }, w = 0.52) {
    const g = new THREE.Group(); g.name = "hamsterCage";
    const d = w * 0.62, h = w * 0.62, bars = [];
    for (let i = 0; i <= 10; i++) { const x = -w / 2 + (w * i) / 10; bars.push(part(new THREE.CylinderGeometry(0.0022, 0.0022, h, 4), "#C9CED6", [x, h / 2 + 0.03, d / 2]), part(new THREE.CylinderGeometry(0.0022, 0.0022, h, 4), "#C9CED6", [x, h / 2 + 0.03, -d / 2])); }
    for (let i = 1; i < 6; i++) { const z = -d / 2 + (d * i) / 6; bars.push(part(new THREE.CylinderGeometry(0.0022, 0.0022, h, 4), "#C9CED6", [w / 2, h / 2 + 0.03, z]), part(new THREE.CylinderGeometry(0.0022, 0.0022, h, 4), "#C9CED6", [-w / 2, h / 2 + 0.03, z])); }
    g.add(mesh([
        part(new THREE.BoxGeometry(w * 1.04, 0.05, d * 1.06), "#E0574F", [0, 0.025, 0]),
        part(new THREE.BoxGeometry(w * 0.98, 0.012, d * 0.98), "#F1DFB6", [0, 0.052, 0]),
        part(new THREE.BoxGeometry(w * 1.04, 0.014, d * 1.06), "#E0574F", [0, h + 0.035, 0]),
        part(new THREE.BoxGeometry(w * 0.24, w * 0.15, d * 0.4), "#F2B45A", [-w * 0.3, 0.058 + w * 0.075, -d * 0.2]),
        part(new THREE.ConeGeometry(w * 0.2, w * 0.1, 4), "#D9534F", [-w * 0.3, 0.058 + w * 0.2, -d * 0.2], [0, Math.PI / 4, 0]),
        part(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), "#9FD3F0", [w * 0.5 - 0.02, h * 0.62, d * 0.2], [0, 0, 0.25]),
        part(new THREE.CylinderGeometry(0.004, 0.004, w * 0.5, 5), "#8A93A1", [w * 0.18, 0.058 + w * 0.2, -d * 0.36], [Math.PI / 2, 0, 0]),
        ...bars,
    ]));
    // the wheel: a rim + spokes on its own axle
    const R = w * 0.19, wheel = new THREE.Group(), wp = [part(new THREE.TorusGeometry(R, 0.005, 5, 20), "#4AA3DF", [0, 0, -0.03]), part(new THREE.TorusGeometry(R, 0.005, 5, 20), "#4AA3DF", [0, 0, 0.03])];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; wp.push(part(new THREE.BoxGeometry(0.008, 0.004, 0.066), "#7DBDEB", [Math.cos(a) * R, Math.sin(a) * R, 0], [0, 0, a + Math.PI / 2])); }
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; wp.push(part(new THREE.BoxGeometry(R * 2, 0.004, 0.004), "#2F7FBF", [0, 0, -0.031], [0, 0, a])); }
    wheel.add(mesh(wp)); wheel.position.set(w * 0.18, 0.058 + R + 0.004, -d * 0.12); wheel.rotation.y = Math.PI / 2; g.add(wheel);
    const ham = makeAnimal("hamster", { look: pet.look || "golden", shadow: false, clip: "idle" });
    ham.group.scale.multiplyScalar(1.45); g.add(ham.group);
    const S = { mode: "idle", t: 2 + Math.random() * 3, spin: 0, speed: 0 };
    const place = () => {
        if (S.mode === "wheel") { ham.group.position.set(wheel.position.x, wheel.position.y - R + 0.008, wheel.position.z); ham.group.rotation.y = 0; }
        else { ham.group.position.set(-w * 0.05, 0.058, d * 0.2); ham.group.rotation.y = 0.9; }
    };
    const update = dt => {
        S.t -= dt;
        if (S.t <= 0) { S.mode = S.mode === "wheel" ? (Math.random() < 0.5 ? "idle" : "eat") : "wheel"; S.t = S.mode === "wheel" ? 5 + Math.random() * 6 : 3 + Math.random() * 4; ham.set(S.mode === "wheel" ? "wheel" : S.mode, { rate: S.mode === "wheel" ? 3.2 : 1 }); place(); }
        S.speed += ((S.mode === "wheel" ? 9 : 0) - S.speed) * Math.min(1, dt * 1.6);
        S.spin += S.speed * dt; wheel.rotation.x = S.spin;
        ham.update(dt);
    };
    place(); update(0);
    return prop(g, update, { pet: ham, wheel, state: S, kind: "cage", run() { S.mode = "idle"; S.t = 0; update(0); }, hello() { if (S.mode !== "wheel") { S.t = 0; update(0); } } });
}
/** A turtle tank: glass sides, sand, a rock to bask on, a puddle — and the turtle, plodding about. */
export function makeTank(pet = { look: "box" }, w = 0.6) {
    const g = new THREE.Group(); g.name = "turtleTank";
    const d = w * 0.6, h = w * 0.34;
    g.add(mesh([
        part(new THREE.BoxGeometry(w, 0.03, d), "#3A3F4B", [0, 0.015, 0]),
        part(new THREE.BoxGeometry(w * 0.97, 0.02, d * 0.95), "#E6CF95", [0, 0.04, 0]),
        part(new THREE.SphereGeometry(w * 0.13, 8, 5), "#9AA0A8", [w * 0.24, 0.05, -d * 0.12], null, [1.2, 0.5, 1]),
        part(new THREE.CylinderGeometry(w * 0.16, w * 0.16, 0.006, 14), "#7CCBEA", [-w * 0.24, 0.053, d * 0.1]),
        part(new THREE.ConeGeometry(w * 0.03, w * 0.2, 5), "#4FA35A", [-w * 0.38, 0.05 + w * 0.1, -d * 0.3]),
        part(new THREE.ConeGeometry(w * 0.025, w * 0.15, 5), "#63B86B", [-w * 0.33, 0.05 + w * 0.075, -d * 0.34], [0, 0, -0.25]),
        ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => part(new THREE.BoxGeometry(0.012, h, 0.012), "#3A3F4B", [x * (w / 2 - 0.006), 0.03 + h / 2, z * (d / 2 - 0.006)])),
    ]));
    const gl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.985, h, d * 0.97), glass()); gl.position.y = 0.03 + h / 2; gl.renderOrder = 3; g.add(gl);
    const tu = makeAnimal("turtle", { look: pet.look || "box", shadow: false, clip: "idle" });
    tu.group.scale.multiplyScalar(1.35); g.add(tu.group);
    const S = { x: 0, z: 0, h: 1, tx: 0.1, tz: 0.05, wait: 1 };
    const update = dt => {
        const dx = S.tx - S.x, dz = S.tz - S.z, L = Math.hypot(dx, dz);
        if (L < 0.01) { S.wait -= dt; tu.move(0); if (S.wait <= 0) { S.tx = (Math.random() - 0.5) * w * 0.55; S.tz = (Math.random() - 0.5) * d * 0.5; S.wait = 2 + Math.random() * 5; } }
        else { const v = 0.018, k = Math.min(1, v * dt / L); S.x += dx * k; S.z += dz * k; const want = Math.atan2(dx, dz); let dh = ((want - S.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI; S.h += dh * Math.min(1, dt * 2); tu.move(v); }
        tu.group.position.set(S.x, 0.05, S.z); tu.group.rotation.y = S.h; tu.update(dt);
    };
    update(0);
    return prop(g, update, { pet: tu, kind: "tank", hello() { tu.set("happy", { restart: true, once: true, then: "idle" }); } });
}
/** A parrot's stand: a T-perch on a foot, a little dish. The bird itself is the caller's (it sits at `seat`). */
export function makePerch(h = 1.05) {
    const g = new THREE.Group(); g.name = "parrotPerch";
    g.add(mesh([
        part(new THREE.CylinderGeometry(0.16, 0.19, 0.03, 14), "#8A5A33", [0, 0.015, 0]),
        part(new THREE.CylinderGeometry(0.016, 0.02, h, 8), "#A9753F", [0, h / 2, 0]),
        part(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), "#C08A4E", [0, h, 0], [0, 0, Math.PI / 2]),
        part(new THREE.CylinderGeometry(0.04, 0.03, 0.03, 10), "#E8C24A", [0.17, h + 0.02, 0]),
        part(new THREE.SphereGeometry(0.02, 6, 4), "#D7263D", [-0.2, h - 0.07, 0]),
        part(new THREE.CylinderGeometry(0.002, 0.002, 0.06, 4), "#8A93A1", [-0.2, h - 0.035, 0]),
    ]));
    return prop(g, null, { seat: new THREE.Vector3(-0.04, h + 0.014, 0), kind: "perch" });
}
/** A rabbit hutch corner: a low wooden box with straw (the rabbit sits in / beside it). */
export function makeHutch(w = 0.5) {
    const g = new THREE.Group(); g.name = "rabbitHutch";
    g.add(mesh([
        part(new THREE.BoxGeometry(w, 0.04, w * 0.7), "#B98B5E", [0, 0.02, 0]),
        part(new THREE.BoxGeometry(w, 0.16, 0.03), "#C99B6B", [0, 0.1, -w * 0.35]),
        part(new THREE.BoxGeometry(0.03, 0.16, w * 0.7), "#C99B6B", [-w / 2, 0.1, 0]), part(new THREE.BoxGeometry(0.03, 0.16, w * 0.7), "#C99B6B", [w / 2, 0.1, 0]),
        part(new THREE.BoxGeometry(w * 0.92, 0.03, w * 0.62), "#EBD58A", [0, 0.05, 0]),
        part(new THREE.ConeGeometry(0.025, 0.11, 6), "#F08A2B", [w * 0.3, 0.085, w * 0.15], [1.4, 0.4, 0]),
    ]));
    return prop(g, null, { kind: "hutch" });
}
/** A low wooden console for the tank / the cage / the bowl to stand on (w wide, 0.55 high). `top` = its surface height. */
export function makeConsole(w = 1.5, h = 0.55, d = 0.42) {
    const g = new THREE.Group(); g.name = "petConsole";
    g.add(mesh([
        part(new THREE.BoxGeometry(w, 0.05, d), "#B98050", [0, h - 0.025, 0]),
        part(new THREE.BoxGeometry(w * 0.96, h - 0.12, d * 0.92), "#E9DCC6", [0, (h - 0.12) / 2 + 0.07, 0]),
        part(new THREE.BoxGeometry(w * 0.96, 0.07, d * 0.92), "#8A5A33", [0, 0.035, 0]),
        ...[-1, 0, 1].map(i => part(new THREE.BoxGeometry(w * 0.29, h - 0.2, 0.012), "#F6EEDF", [i * w * 0.31, (h - 0.12) / 2 + 0.07, d * 0.46])),
        ...[-1, 0, 1].map(i => part(new THREE.SphereGeometry(0.018, 6, 4), "#C9973F", [i * w * 0.31, h * 0.55, d * 0.48])),
    ]));
    return prop(g, null, { top: h, kind: "console" });
}
