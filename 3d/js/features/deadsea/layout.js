// features/deadsea/layout.js — 🧂 EIN KVETCH, the ground plan (roadmap 111, ci/il-sea). PURE DATA: no imports, no THREE.
// Town-local metres, world = ORIGIN + local (no rotation). −z = the SEA and the far hills (the game's sun sets toward +z,
// behind her: in the evening the hills across the water go pink). A heading h looks toward (sin h, cos h): h π faces the sea.
//
//   z  70 … 200  the cliffs, tan and rose, with nothing on them
//   z   0        Sulfur Promenade: the sherut's stop, the hostel (z 12 …), the kiosk
//   z  −8 … −42  the beach: pale grit, thatched umbrellas, plastic chairs · the showers at z −15 · the mud at (−34, −34)
//   z −42 … −47  the salt crust · z < −47 the sea · the buoys at z −104 and x ±78
export const ORIGIN = { x: -22000, z: -9000 };
export const S0 = 700000;
export const SHORE = -47;
export const ROAD = 0;
/** What she can float in: past this the lifeguard's rope brings her back. */
export const BUOY = { x0: -78, x1: 78, z: -104 };
export const SHOWER = { x: 22, z: -15 };
export const MUD = { x: -34, z: -34, r: 4.2 };
export const KIOSK = { x: 6, z: 10.4 };
export const TOWER = { x: 0, z: -37 };
export const STOP = { bus: { x: -30, z: -2.6 }, spot: { x: -30, z: -4.6 } };
export const HOSTEL = { x: -14, z: 11, ry: Math.PI };
/** Where a walk can put her down / the pins point. */
export const SPOTS = {
    stop: { x: -26, z: -5.6, h: Math.PI }, beach: { x: 4, z: -26, h: Math.PI }, water: { x: 8, z: -45, h: Math.PI },
    mud: { x: -28, z: -31, h: -2 }, shower: { x: 22, z: -18, h: 0 }, kiosk: { x: 6, z: 7.2, h: 0 }, meet: { x: 0, z: -12, h: Math.PI },
};
/** The thatched umbrellas (x, z): the lane from the promenade to the water and the way to the showers stay walkable. */
export const UMBRELLAS = [[-22, -20], [-13, -25], [-6, -17], [12, -28], [31, -26], [40, -19], [-20, -33], [19, -35], [35, -36], [49, -29], [-46, -20], [-52, -30], [58, -20], [62, -35]];
export const toWorld = (x, z) => ({ x: ORIGIN.x + x, z: ORIGIN.z + z });
export const toLocal = (x, z) => ({ x: x - ORIGIN.x, z: z - ORIGIN.z });
