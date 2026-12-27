// features/story/home/chapter.js — 🏠 THE WAY IN (3d/docs/story/script/1-the-way-in.md): Ima's kitchen the evening before the painters, as the game always is; then empty, at night, the stone on the table.
// The kitchen is a copy of the real one (kitchen.glb, made by scripts/story/kitchen-glb.js), the family are the game's own models (toy.js). Nothing here changes the real house, nothing there knows of this.
import * as THREE from "three";
import { toy } from "./toy.js";
import script from "./script.js";
const V = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; }, box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), V(c), x, y, z), cyl = (a, b, h, c, x, y, z, n = 14) => mesh(new THREE.CylinderGeometry(a, b, h, n), V(c), x, y, z), set = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
const MADE = {
    radio: () => { const k = cyl(0.045, 0.045, 0.02, "#e9e2d0", 0.09, 0.02, 0.066); k.rotation.x = Math.PI / 2; const s = cyl(0.06, 0.06, 0.012, "#5b4636", -0.06, 0.01, 0.064); s.rotation.x = Math.PI / 2; const a = cyl(0.004, 0.004, 0.3, "#c9ced2", 0.12, 0.22, -0.03, 5); a.rotation.z = -0.5; return set(box(0.32, 0.2, 0.12, "#c8463c", 0, 0, 0), s, k, a); },
    bird: () => { const b = mesh(new THREE.SphereGeometry(0.07, 12, 9), V("#6db4c9", { roughness: 0.25 })); b.scale.set(1.35, 1, 0.9); const h = mesh(new THREE.SphereGeometry(0.045, 10, 8), V("#6db4c9", { roughness: 0.25 }), 0.08, 0.065, 0), k = mesh(new THREE.ConeGeometry(0.014, 0.05, 7), V("#f0b23c"), 0.135, 0.06, 0); k.rotation.z = -Math.PI / 2; const t = box(0.1, 0.02, 0.05, "#4c93a8", -0.11, 0.03, 0); t.rotation.z = -0.4; return set(b, h, k, t, cyl(0.045, 0.05, 0.02, "#fff6e4", 0, -0.075, 0)); },
    bag: () => { const b = mesh(new THREE.SphereGeometry(0.11, 10, 8), V("#e9dcc0", { roughness: 1 })); b.scale.set(0.85, 1.25, 0.6); return set(b, cyl(0.02, 0.045, 0.08, "#d8c7a2", 0, 0.16, 0, 8)); },
    shade: () => { const s = box(1.24, 0.5, 0.02, "#d9c8a0", 0, 0, 0); s.name = "cloth"; const c = cyl(0.004, 0.004, 0.34, "#f3ead6", 0.42, -0.4, 0.02, 5); c.name = "cord"; return set(s, cyl(0.022, 0.022, 1.3, "#8a6a48", 0, 0.26, 0).rotateZ(Math.PI / 2), c); },
    stone: () => { const o = mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.016, 16), V("#7d766d", { roughness: 0.95 })), h = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.0175, 8), V("#2a2622"), 0.006, 0, 0.003), b = mesh(new THREE.BoxGeometry(0.02, 0.0172, 0.012), V("#3a332e"), -0.024, 0, 0.012); return set(o, h, b); },
    carton: () => { const o = box(0.62, 0.42, 0.46, "#b98f5c", 0, 0, 0); return set(o, box(0.62, 0.01, 0.14, "#a67d4c", 0, 0.215, 0.2)); },
    peel: () => set(...Array.from({ length: 5 }, (_, i) => mesh(new THREE.SphereGeometry(0.045, 9, 7), V("#d8b56c"), Math.cos(i * 1.3) * 0.09, 0, Math.sin(i * 1.3) * 0.09))),
};
const curl = n => { const pts = Array.from({ length: n }, (_, i) => new THREE.Vector3(Math.cos(i * 0.9) * 0.035, -i * 0.016, Math.sin(i * 0.9) * 0.035)); return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 4, 0.007, 4), V("#b98a4c", { side: THREE.DoubleSide })); };
MADE.strip = () => curl(20); MADE.bit = () => curl(9);
const lamp = (i, c = "#ffd9a0") => [{ at: [-1.3, 2.45, 0.6], color: c, i, range: 9 }];
export default {
    id: "home", folder: "home", title: "Midwood", opening: "Ima's kitchen, a Sunday night.", script,
    pieces: {
        people: { files: ["../../lulu_person.glb", "../../ima_person.glb", "../../law_abba.glb", "../../dina_person.glb", "../../homes_bubbe.glb"], build() { } },
        kitchen: { files: ["kitchen.glb"], build({ piece, models }) {
            const K = models.kitchen, R = piece.root; for (const o of [...K.children]) { o.traverse(m => { if (m.isMesh) { m.receiveShadow = true; if (m.material.transparent) m.castShadow = false; } }); R.add(o); } const clock = R.children.find(o => o.name === "clock"), draw = R.children.find(o => o.name === "drawings"), top = R.children.find(o => o.name === "tabletop"), papers = R.children.find(o => o.name === "papers");
            const hand = mesh(new THREE.BoxGeometry(0.008, 0.2, 0.006), V("#c62828"), 0.02, 0.07, 0), arm = new THREE.Group(); arm.position.set(clock.position.x + 0.035, clock.position.y, clock.position.z); arm.rotation.y = Math.PI / 2; hand.position.set(0, 0.07, 0.012); arm.add(hand); R.add(arm);
            const glasses = new THREE.Group(); for (let i = 0; i < 4; i++) glasses.add(mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.11, 10, 1, true), V("#cfe4ea", { transparent: true, opacity: 0.5, side: THREE.DoubleSide }), 2.26 + i * 0.13, 2.4, -2.3)); R.add(glasses); const ceil = mesh(new THREE.PlaneGeometry(6.2, 5.6).rotateX(Math.PI / 2), V("#efe7d8"), 0, 2.7, 0); ceil.castShadow = false; R.add(ceil);
            const beam = mesh(new THREE.PlaneGeometry(0.7, 3.4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0, depthWrite: false }), -4, 2.68, 0); beam.castShadow = false; R.add(beam); const drop = mesh(new THREE.SphereGeometry(0.012, 6, 5), V("#bfe0ea"), -0.35, 1.1, -2.42); drop.visible = false; R.add(drop);
            const wood = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.012, 28), V("#6b4a30", { transparent: true, opacity: 0, roughness: 1 }), -1.3, 0.785, 0.9); wood.castShadow = false; R.add(wood); let t = 0, car = 0;
            return { solids: [{ x: -0.35, z: -2.45, w: 5.6, d: 0.72, h: 0.94 }, { x: 2.52, z: -2.42, w: 0.86, d: 0.78, h: 2.34 }, { x: -1.3, z: 0.9, w: 1.25, d: 1.25, h: 0.78 }, { x: 0, z: -2.88, w: 6.4, d: 0.2, h: 2.7 }, { x: 0, z: 2.88, w: 6.4, d: 0.2, h: 2.7 }, { x: -3.2, z: 0, w: 0.2, d: 6, h: 2.7 }, { x: 3.12, z: -1.5, w: 0.16, d: 2.8, h: 2.7 }, { x: 3.12, z: 2.1, w: 0.16, d: 1.6, h: 2.7 }, { x: 3.9, z: 0.6, w: 0.1, d: 2, h: 2.7 }],
                update(dt, G) {
                    t += dt; const F = G.facts, on = k => G.noises && G.noises.has(k); clock.visible = arm.visible = !F.did_clock; draw.visible = !F.did_drawings; if (papers) papers.visible = !F.bare; if (top) top.visible = !F.night; if (on("tick")) arm.children[0].parent.rotation.z = -Math.floor(t) * Math.PI / 30; glasses.position.x = on("hum") ? Math.sin(t * 70) * 0.0025 : 0;
                    const d = G.folk.get("dina"); if (d && on("song")) d.p.obj.position.y += Math.max(0, Math.sin(t * 11)) * 0.022; const n = F.turns || 0; wood.material.opacity += ((n >= 5 ? 1 : n >= 4 ? 0.65 : n >= 3 ? 0.25 : 0) - wood.material.opacity) * Math.min(1, dt * 0.7);
                    const night = F.night && n < 3; car = night ? (car + dt / 7) % 1 : 0; beam.material.opacity = night && car < 0.35 ? 0.3 * Math.sin(car / 0.35 * Math.PI) : 0; beam.position.x = -3 + car * 17; drop.visible = !!(F.night && n < 2); const q = (t * 0.8) % 1; drop.position.y = 1.14 - (q > 0.7 ? (q - 0.7) ** 2 * 3 : 0);
                } }; },
            spots: { door: [2.75, 0.6, -90], in: [1.0, 1.1, -70], phone: [1.3, -1.3, 100], fridgeSide: [1.75, -1.7, 150], under: [-0.45, 1.75, -120], bubbe: [-2.15, 1.35, 120], plate: [-1.55, 1.1, 0, 0.83], radio: [-2.2, -1.75, 180], radioOn: [-2.2, -2.5, 0, 1.03], fridge: [2.45, -1.6, 180], clock: [-2.6, 0.7, -90], bird: [0.6, -1.75, 180], birdOn: [0.55, -2.55, 0, 1.03], bag: [-2.75, -1.1, -90], bagOn: [-2.98, -1.1, 90, 1.45], plug: [1.85, -1.75, 90], box: [2.35, 1.95, 0], boxOn: [2.6, 2.35, 10, 0.21], sink: [-0.35, -1.75, 180], shadeOn: [-0.35, -2.68, 0, 1.75], s0: [-0.2, -1.9], s1: [0.35, -0.9], s2: [0.3, 0.6], s3: [-0.35, 1.9], s4: [-1.2, 2.2], s5: [-1.85, 1.75], stripAt: [-1.86, 1.2, 0, 0.98], stripFell: [-1.75, 1.45, 60, 0.16], sit: [-1.3, 1.95, 180], mid: [-1.3, 0.9, 0, 0.8], abbaOut: [2.9, 0.6, 90], stool: [-0.3, 0.3, -140] } },
    },
    lights: {
        bright: { sky: "#1a2238", fog: [20, 60], hemi: ["#fff3df", "#b79b7c", 1.5], sun: ["#fff0d8", 0.9, [4, 12, 6]], lamps: lamp(9), exposure: 1.05 },
        bare: { sky: "#141a2c", fog: [20, 60], hemi: ["#e6dccb", "#8d7a64", 1.05], sun: ["#ffe9c8", 0.5, [4, 12, 6]], lamps: lamp(8), exposure: 1 },
        night: { sky: "#070a14", fog: [12, 40], hemi: ["#7d86a8", "#40352c", 0.28], sun: ["#9fb0ff", 0.12, [-4, 9, 8]], lamps: [{ at: [-1.3, 1.95, 0.9], color: "#ffdca8", i: 3.2, range: 4.5, flicker: 0.05 }], exposure: 1 },
        fire: { sky: "#040302", fog: [6, 20], hemi: ["#6b4a30", "#20140c", 0.35], sun: ["#ffb070", 0.1, [-4, 9, 8]], lamps: [{ at: [-1.75, 1.35, 1.3], color: "#ff9a45", i: 6, range: 5, flicker: 0.35 }], exposure: 0.95 },
    },
    beds: { house: { kind: "room", vol: 0.35 }, night: { kind: "room", vol: 0.18 } },
    noises: { song: { wave: "triangle", vol: 0.035, tune: [392, 440, 523, 440, 392, 330, 392, 0.01], beat: 0.26 }, tick: { tick: 1, hz: 2100, vol: 0.06 }, hum: { wave: "sawtooth", hz: 60, vol: 0.012 }, drip: { tick: 1.25, hz: 1250, vol: 0.05 }, bulb: { wave: "square", hz: 120, vol: 0.004 } },
    person(spec, { models, G }) { const M = { her: "lulu_person", ima: "ima_person", abba: "law_abba", dina: "dina_person", bubbe: "homes_bubbe" }[spec.id]; return toy(models[M], { hair: spec.id === "her" ? G.herLook.hair : null }); },
    thing: id => MADE[id](),
};
