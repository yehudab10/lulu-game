// features/pets/store/layout.js — WHERE THINGS STAND INSIDE KVETCH & FETCH (ci/petstore): the room's measures, each pen's
// area / front spot / ✋ spot / camera focus, the six tanks. (Its own file: room.js, adopt.js and shop.js all read it.)
export const ROOM_ID = "petstore";
export const W = 14, D = 11, WALL = 4.4;
export const DOOR = { x: 0, z: -D / 2 + 0.2 };

/** Where things stand (x → the camera's LEFT as it looks in from the door, z → the back wall). */
export const LAY = {
    // front: where the animal on the card sits (the open gateway of its pen — nothing between it and the lens);
    // focus: what the close-up looks at; cam: { dist, height (m from it), yaw (the side the lens stands on), lookY }
    puppies: { area: { x0: 2.15, x1: 5.85, z0: -4.25, z1: -3.38 }, y: 0.03, rail: -3.36, front: { x: 4.0, z: -2.98, h: 0 }, hot: { x: 4.0, z: -2.3 }, gate: { x: 4.0, z: -3.1 },
        focus: [4.0, 0.32, -2.98], cam: { dist: 2.0, height: 0.8, yaw: 1.12, lookY: -0.3 } },
    kittens: { area: { x0: -5.85, x1: -2.15, z0: -4.25, z1: -3.38 }, y: 0.03, rail: -3.36, front: { x: -4.0, z: -2.98, h: 0 }, hot: { x: -4.0, z: -2.3 }, gate: { x: -4.0, z: -3.1 },
        focus: [-4.0, 0.3, -2.98], cam: { dist: 1.85, height: 0.75, yaw: -1.12, lookY: -0.28 } },
    fish: { hot: { x: 5.5, z: -0.85 }, front: { x: 6.44, y: 1.1, z: 0.1, h: -Math.PI / 2 }, focus: [6.44, 1.1, 0.1], cam: { dist: 1.05, height: 0.1, yaw: -Math.PI / 2 + 0.3, lookY: -0.2 } },
    birds: { hot: { x: 0.75, z: 3.0 }, perch: { x: 0.75, y: 1.62, z: 4.0 }, focus: [0.75, 1.78, 4.0], cam: { dist: 1.4, height: 0.14, yaw: Math.PI - 0.75, lookY: -0.26 } },
    hamsters: { area: { x0: -6.8, x1: -6.3, z0: -1.75, z1: -1.0 }, y: 0.94, front: { x: -6.22, z: -1.38, h: Math.PI / 2 }, hot: { x: -5.3, z: -0.72 }, wheel: { x: -6.62, y: 1.14, z: -1.78 },
        focus: [-6.22, 1.0, -1.38], cam: { dist: 0.75, height: 0.2, yaw: Math.PI / 2 + 0.4, lookY: -0.14 } },
    rabbits: { area: { x0: -6.8, x1: -6.25, z0: -0.45, z1: 0.95 }, y: 0.94, front: { x: -6.22, z: 0.25, h: Math.PI / 2 }, hot: { x: -5.3, z: 1.0 },
        focus: [-6.22, 1.06, 0.25], cam: { dist: 1.35, height: 0.3, yaw: Math.PI / 2 + 0.4, lookY: -0.22 } },
    turtle: { area: { x0: -6.7, x1: -6.44, z0: 1.64, z1: 1.9 }, y: 1.02, front: { x: -6.3, y: 0.97, z: 1.9, h: Math.PI / 2 }, hot: { x: -5.3, z: 2.45 },
        focus: [-6.35, 1.06, 1.88], cam: { dist: 0.8, height: 0.22, yaw: Math.PI / 2 + 0.4, lookY: -0.15 } },
    counter: { x0: 0.3, x1: 3.9, z0: 3.75, z1: 4.35, clerk: { x: 2.2, z: 4.95 }, hot: { x: 2.2, z: 3.05 } },
    shelves: { x0: -4.3, x1: -0.9, hot: { x: -2.6, z: 4.0 }, podium: { x: -0.35, y: 0.5, z: 4.45 }, focus: [-0.35, 0.82, 4.45], cam: { dist: 1.9, height: 0.55, yaw: Math.PI - 0.3, lookY: -0.2 } },
    groom: { tub: { x: 5.75, z: 4.55 }, who: { x: 4.75, z: 4.95 }, hot: { x: 4.45, z: 3.7 }, focus: [5.75, 1.05, 4.55], cam: { dist: 2.1, height: 0.75, yaw: Math.PI - 0.5, tallYaw: Math.PI, lookY: -0.2 } },
    vet: { table: { x: -5.6, z: 4.35 }, who: { x: -6.2, z: 4.95 }, hot: { x: -4.3, z: 3.6 }, focus: [-5.6, 1.12, 4.35], cam: { dist: 2.1, height: 0.7, yaw: Math.PI + 0.5, tallYaw: Math.PI, lookY: -0.2 } },
};
/** The six tanks on the left wall: { x0, x1 (depth, from the wall in), y0, y1, z0, z1 (along the wall) }. */
export const TANKS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) TANKS.push({ x0: 6.42, x1: 6.86, y0: 0.82 + r * 0.92, y1: 1.5 + r * 0.92, z0: -2.15 + c * 1.52, z1: -2.15 + c * 1.52 + 1.4 });


/** THE CLOSE-UP (a pen's animal, the podium, the tub, the table): the lens goes to `lay.focus` — `cam.dist` away on the
 *  `cam.yaw` side, `cam.height` above it, so the animal is about a third of the picture, at its own eye level, with the
 *  card small underneath (the look point sits a little BELOW it — more on a phone held sideways, where the card takes more
 *  of the screen). It rides the engine's fixed camera: `rt.focusAt` is pushed out so the engine's own blend (45 % of the
 *  way from her) lands exactly on the spot, and `def.cam` is swapped for the shot. camBack() undoes all of it. */
export function camTo(rt, lay, THREE) {
    const w = typeof window !== "undefined" ? window : { innerWidth: 16, innerHeight: 9 };
    const aspect = w.innerWidth / Math.max(1, w.innerHeight), k = aspect < 0.7 ? 1.6 : aspect < 1.05 ? 1.3 : 1, short = w.innerHeight <= 500;
    const f = lay.focus, C = lay.cam || { dist: 3, height: 1.6, yaw: Math.PI, lookY: 0 }, L = rt.lulu.obj.position;
    rt.focusAt = new THREE.Vector3(L.x + (f[0] - L.x) / 0.45, L.y + (f[1] - L.y) / 0.45, L.z + (f[2] - L.z) / 0.45);
    if (!rt.data.cam0) rt.data.cam0 = rt.def.cam;
    // (an upright phone is narrow: a step back so the whole animal fits; sideways: the look point drops under the card)
    // (…and that step back, at the tub and the vet's table, was INTO the tanks and the bench beside them: straight on there)
    const far = aspect < 0.7 ? 1.25 : 1, yaw = far > 1 && C.tallYaw != null ? C.tallYaw : C.yaw;
    rt.def.cam = Object.assign({}, rt.data.cam0, { dist: C.dist * far / (k * 0.78), height: C.height * far / (k * 0.82), yaw, lookY: (C.lookY || 0) - (short ? 0.16 : 0), clampX: -3, centerZ: null });
    rt.yaw = yaw;
}
export function camBack(rt) { rt.focusAt = null; if (rt.data.cam0) { rt.def.cam = rt.data.cam0; rt.data.cam0 = null; rt.yaw = rt.def.cam.yaw || 0; } }
