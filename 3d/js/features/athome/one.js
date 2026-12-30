// features/athome/one.js — TEST 1, THE STILL PICTURE PLAYED WITH: her rooms, a handful of the regular game's furniture, Lulu living in it. No story.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { Particles } from "../interiors/fx.js";
import * as F from "../fivemin/neighbors.js";
import { Still } from "./still.js";
import { Living } from "./living.js";
import { makePlace, light, couch, piece, fromKit, CX, PLACES, FRONT, BACK } from "./place.js";
const V = THREE.Vector3;

/** What stands in it: the regular game's own pieces, a few of each to push through. */
export function furniture(R) {
    const c = id => couch(R, id), d = (s, i) => piece(R, s, i), seat = (f, y) => () => { const o = f(); o.userData.seat = y; return o; };
    return [
        { id: "couch", kind: "couch", place: 0, heavy: 1.3, looks: [seat(c("purple"), 0.47), seat(c("velvet"), 0.47), seat(fromKit("BeanBag"), 0.42), seat(c("avocado"), 0.47), seat(fromKit("Armchair"), 0.46)] },
        { id: "lamp", kind: "lamp", at: [-0.02, 0, -2.3], looks: [fromKit("FloorLamp"), fromKit("Plant"), fromKit("CoatRack")] },
        { id: "shelf", kind: "shelf", place: 1, heavy: 1.15, looks: [fromKit("Bookcase"), fromKit("TV"), fromKit("ToyBox")] },
        { id: "rug", kind: "rug", at: [-0.9, 0.004, -0.15], flat: true, looks: ["round", "zebra", "shag"].map(i => d("rug", i)) },
        { id: "art", kind: "art", at: [-1.55, 1.72, BACK + 0.005], wall: true, tilt: 0.07, looks: ["map", "bubbe", "ticket"].map(i => d("art", i)) },
        { id: "bed", kind: "bed", at: [CX[2] - 1.35, 0, -1.6], heavy: 1.4, looks: ["basic", "fluffy", "racecar", "canopy"].map(i => d("bed", i)) },
        { id: "table", kind: "table", at: [CX[0] + 0.4, 0, -0.5], looks: [fromKit("KitchenTable"), fromKit("Desk")] },
    ];
}
/** The room as every test starts it. → { set, R, place, things } */
export function start({ sky = "#E9DCC6" } = {}) {
    const set = makeSet({ light: "indoor", sky, shadows: gfx.T.shadows }); set.camera.near = 0.1; set.camera.far = 60; set.camera.updateProjectionMatrix(); light(set); const R = { own: x => set.own(x), add: o => set.add(o) }; const place = makePlace(R);
    { const B = place.B, g = new THREE.Group(); const k = (n, x, z, ry = 0) => { const o = fromKit(n)(); o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); }; void B; k("Counter", CX[0] - 1.7, BACK + 0.35); k("Fridge", CX[0] - 0.35, BACK + 0.4); k("Stove", CX[0] + 0.55, BACK + 0.38); set.add(g); }
    return { set, R, place };
}
/** The lamp's own light. One point light, no shadow of its own; it goes where the lamp goes. */
export function lampLight(set) { const l = new THREE.PointLight("#FFC98A", 5, 5.5, 1.6); set.add(l); return l; }
/** LOW has no shadows: a soft dark spot under each thing (and under her), one draw. → what to call every frame; nothing on the other two. up: how high a thing is, for one that isn't a plain thing */
export function spots(set, R, things, up = T => T.y) {
    if (gfx.T.shadows) return () => {}; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, "rgba(40,20,10,.55)"); q.addColorStop(0.6, "rgba(40,20,10,.32)"); q.addColorStop(1, "rgba(40,20,10,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    const p = R.own(new THREE.PlaneGeometry(1, 1)); p.rotateX(-Math.PI / 2); const n = things.filter(T => !T.wall && !T.flat), m = new THREE.InstancedMesh(p, R.own(new THREE.MeshBasicMaterial({ map: R.own(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false })), n.length), M = new THREE.Matrix4(), t = new THREE.Quaternion(), Y = new V(0, 1, 0), P = new V(), S = new V(); m.frustumCulled = false; m.renderOrder = 1; set.add(m);
    return () => { n.forEach((T, i) => { const b = T.box, h = up(T), k = T.p.y + h > 0.9 ? 0 : 1.25 + h * 0.8; m.setMatrixAt(i, M.compose(P.set(T.p.x, 0.014 + i * 0.0004, T.p.z), t.setFromAxisAngle(Y, T.ry), S.set((b.max.x - b.min.x) * k, 1, (b.max.z - b.min.z) * k))); }); m.instanceMatrix.needsUpdate = true; };
}

export class One {
    constructor({ push = "swap" } = {}) {
        const { set, R, place } = start(); Object.assign(this, { set, R, place }); this.fx = new Particles(set); this.lamp = lampLight(set); this.t = 0; this.idle = 0;
        this.still = new Still({ camera: set.camera, scene: set.scene, stops: CX, places: PLACES, push, on: {
            pick: T => { this.idle = 0; if (T.person) this.life.fly = true; }, land: (T, o) => { if (o.hard && !T.wall && !T.person) this.dust(T); if (!T.person && (o.swapped || o.hard && T.moved !== undefined)) this.life.want(T); }, floor: (x, z) => { this.idle = 0; this.life.send(x, z); }, room: (i, x) => { this.idle = 0; if (Math.abs(this.life.p.x - x) > 3.4) this.life.wait = Math.min(this.life.wait, 0.4), this.life.t = Math.min(this.life.t, 0.6); } } });
        this.things = furniture(R).map(o => this.still.add(Object.assign({ at: [0, 0, 0] }, o))); const L = this.L = F.lulu(); set.add(L.obj); L.obj.position.set(-0.6, 0, 0.7); L.obj.rotation.y = 0.3;
        this.life = new Living({ L, still: this.still, bounds: { x0: CX[0] - 2.6, x1: CX[2] + 2.6, z0: -2.3, z1: 1.9 } }); this.life.me = this.still.add({ id: "lulu", person: true, at: [0, 0, 0], obj: L.obj, box: new THREE.Box3(new V(-0.24, 0, -0.2), new V(0.24, 1.66, 0.24)) });
        this.spots = spots(set, R, this.still.things, T => T.person ? this.life.y + this.life.seat() : T.y); this.still.stop(-1.55); this.update(0.001, null);
    }
    get(id) { return this.things.find(T => T.id === id); }
    dust(T) { const b = T.box, w = (b.max.x - b.min.x) / 2, d = (b.max.z - b.min.z) / 2, c = Math.cos(T.ry), s = Math.sin(T.ry); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3, x = Math.cos(a) * w, z = Math.sin(a) * d; this.fx.emit(T.p.x + x * c + z * s, 0.05, T.p.z - x * s + z * c, Math.cos(a - T.ry) * 0.9, 0.35 + Math.random() * 0.3, Math.sin(a - T.ry) * 0.9, 0.035 + Math.random() * 0.03, 0.4 + Math.random() * 0.2, "#EFE3CF", 1.2); } }
    update(dt, P) {
        this.t += dt; this.idle += dt; this.still.update(dt, P); this.life.update(dt); this.fx.update(dt); const l = this.get("lamp"), on = l.i === 0; this.lamp.position.set(l.p.x, 1.55 + l.y, l.p.z + 0.12); this.lamp.intensity += ((on ? 3.6 : 0) - this.lamp.intensity) * (1 - Math.exp(-dt * 12));
        this.spots();
        this.set.sun.target.updateMatrixWorld();
    }
    free() { this.still.free(); this.L.free(); this.set.dispose(); }
}
