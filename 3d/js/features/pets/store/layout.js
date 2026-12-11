// features/pets/store/layout.js — WHERE THINGS STAND INSIDE KVETCH & FETCH (ci/petstore): the room's measures, each pen's
// area / front spot / ✋ spot / camera focus, the six tanks. (Its own file: room.js, adopt.js and shop.js all read it.)
export const ROOM_ID = "petstore";
export const W = 14, D = 11, WALL = 4.4;
export const DOOR = { x: 0, z: -D / 2 + 0.2 };

/** Where things stand (x → the camera's LEFT as it looks in from the door, z → the back wall). */
export const LAY = {
    puppies: { area: { x0: 2.0, x1: 6.0, z0: -4.6, z1: -3.45 }, y: 0.03, front: { x: 4.0, z: -3.32, h: 0 }, hot: { x: 4.0, z: -2.35 }, gate: { x: 4.0, z: -3.1 }, focus: [4.0, 0.15, -3.75], cam: { dist: 3.3, height: 2.3, yaw: Math.PI } },
    kittens: { area: { x0: -6.0, x1: -2.0, z0: -4.6, z1: -3.45 }, y: 0.03, front: { x: -4.0, z: -3.32, h: 0 }, hot: { x: -4.0, z: -2.35 }, gate: { x: -4.0, z: -3.1 }, focus: [-4.0, 0.15, -3.75], cam: { dist: 3.3, height: 2.3, yaw: Math.PI } },
    fish: { hot: { x: 5.5, z: -0.85 }, front: { x: 6.42, y: 1.08, z: 0.1, h: -Math.PI / 2 }, focus: [6.6, 1.0, 0.1], cam: { dist: 3.4, height: 1.5, yaw: -Math.PI / 2 } },
    birds: { hot: { x: 0.75, z: 3.0 }, perch: { x: 0.75, y: 1.62, z: 4.0 }, focus: [0.75, 1.3, 4.0], cam: { dist: 3.0, height: 1.7, yaw: Math.PI } },
    hamsters: { area: { x0: -6.8, x1: -6.3, z0: -1.75, z1: -1.0 }, y: 0.94, front: { x: -6.2, z: -1.38, h: Math.PI / 2 }, hot: { x: -5.3, z: -0.72 }, wheel: { x: -6.62, y: 1.14, z: -1.78 }, focus: [-6.5, 0.6, -1.4], cam: { dist: 2.6, height: 1.5, yaw: Math.PI / 2 } },
    rabbits: { area: { x0: -6.8, x1: -6.25, z0: -0.45, z1: 0.95 }, y: 0.94, front: { x: -6.2, z: 0.25, h: Math.PI / 2 }, hot: { x: -5.3, z: 1.0 }, focus: [-6.5, 0.6, 0.25], cam: { dist: 2.8, height: 1.5, yaw: Math.PI / 2 } },
    turtle: { area: { x0: -6.75, x1: -6.35, z0: 1.55, z1: 2.3 }, y: 0.97, front: { x: -6.25, z: 1.9, h: Math.PI / 2 }, hot: { x: -5.3, z: 2.45 }, focus: [-6.5, 0.6, 1.9], cam: { dist: 2.6, height: 1.5, yaw: Math.PI / 2 } },
    counter: { x0: 0.3, x1: 3.9, z0: 3.75, z1: 4.35, clerk: { x: 2.2, z: 4.95 }, hot: { x: 2.2, z: 3.05 } },
    shelves: { x0: -4.3, x1: -0.9, hot: { x: -2.6, z: 4.0 }, podium: { x: -0.35, y: 0.5, z: 4.45 }, focus: [-0.35, 0.85, 4.45] },
    groom: { tub: { x: 5.75, z: 4.55 }, who: { x: 4.75, z: 4.95 }, hot: { x: 4.45, z: 3.7 }, focus: [5.75, 0.95, 4.55], cam: { dist: 3.4, height: 2.0, yaw: Math.PI } },
    vet: { table: { x: -5.6, z: 4.35 }, who: { x: -6.2, z: 4.95 }, hot: { x: -4.3, z: 3.6 }, focus: [-5.6, 1.0, 4.35], cam: { dist: 3.4, height: 2.0, yaw: Math.PI } },
};
/** The six tanks on the left wall: { x0, x1 (depth, from the wall in), y0, y1, z0, z1 (along the wall) }. */
export const TANKS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) TANKS.push({ x0: 6.42, x1: 6.86, y0: 0.82 + r * 0.92, y1: 1.5 + r * 0.92, z0: -2.15 + c * 1.52, z1: -2.15 + c * 1.52 + 1.4 });


/** The close-up for a spot (a pen, the tub, the table): swap the room's camera for `lay.cam`, look at `lay.focus` — on a
 *  short screen (a phone held sideways: the card takes the bottom half) the look point drops toward the lens, so the
 *  animal sits in the top half, above the card. camBack() undoes it. */
export function camTo(rt, lay, THREE) {
    const short = typeof window !== "undefined" && window.innerHeight <= 500, f = lay.focus, yaw = lay.cam ? lay.cam.yaw : Math.PI;
    const k = short ? 1.15 : 0;
    rt.focusAt = new THREE.Vector3(f[0] + Math.sin(yaw) * k, f[1] - (short ? 0.55 : 0), f[2] + Math.cos(yaw) * k);
    if (lay.cam && !rt.data.cam0) { rt.data.cam0 = rt.def.cam; rt.def.cam = Object.assign({}, rt.def.cam, lay.cam); rt.yaw = lay.cam.yaw; }
}
export function camBack(rt) { rt.focusAt = null; if (rt.data.cam0) { rt.def.cam = rt.data.cam0; rt.data.cam0 = null; rt.yaw = rt.def.cam.yaw || 0; } }
