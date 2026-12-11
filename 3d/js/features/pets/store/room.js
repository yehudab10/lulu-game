// (WIP shell — the room comes next)
import * as THREE from "three";
import { models } from "../../../models.js";
import { defineInterior } from "../../interiors/engine.js";
import { SIGN } from "./data.js";
export const ROOM_ID = "petstore";
const W = 14, D = 11;
function roomKit() {
    const g = new THREE.Group(); g.name = "PetstoreRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(0, 0, -D / 2 + 0.2); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(0, 0, -D / 2 + 1.2); g.add(l);
    return g;
}
models.petstore_roomkit = models.petstore_roomkit || roomKit();
export const DEF = defineInterior({
    id: ROOM_ID, name: "Kvetch & Fetch", short: "Kvetch & Fetch", emoji: "🐾", title: "🐾 KVETCH & FETCH", tagline: SIGN[1],
    model: "petstore_roomkit", models: ["npcMan", "npcWoman"], light: "indoor", sky: "#f3e6cf",
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 },
    cam: { dist: 6.6, height: 3.9, yaw: Math.PI, lookY: 0.35 },
    build(rt) {},
});
