// features/space/data.js: 🚀 SCHLEP-X, the shared part: the switch, the names, where the site is. Every part has numbers and words of its own beside it
// (site-data.js, orbit-data.js, ways-data.js, after-data.js); what two parts need stands HERE. Pure (tests import it in node).

/** OFF for players until the ride from the gate to space and home is whole. `?space=1` on for a page, `?space=0` off. */
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("space") : null;
export const SWITCH = { on: Q === "1" || (Q !== "0" && false) };

export const N = {
    company: "SCHLEP-X", tag: "Up. And back. Usually in that order.", addr: "hw:space",
    rocket: "the Long Schlep", booster: "the Shlepper", capsule: "the Kneidel", station: "Far Rockaway", stationSub: "very far",
};

/** Who is who (one place, so nobody gets two names). `key` = the model, `colors` as spawnPerson takes them. Reb Zev Volt is features/dealers/data.js › ZEV: import him, never copy him. */
export const WHO = {
    zanvil: { name: "Zanvil", emoji: "🧢", job: "the gate. He has a list. It's from last year", key: "npcMan", colors: { Top: "#2F6F73", Bottom: "#2B2F36", Hair: "#8A8F98" } },
    besen: { name: "Mrs. Besen", emoji: "🧹", job: "runs the floor. Nothing goes up from a dirty floor", key: "npcWoman", colors: { Top: "#D95D39", Bottom: "#3A3F47", Hair: "#5B3A29" } },
    tzenner: { name: "Mrs. Tzenner", emoji: "🎙️", job: "the countdown. She stops at four to ask if everybody ate", key: "npcWoman", colors: { Top: "#F4EFE2", Bottom: "#2F6F73", Hair: "#2A1C18" } },
    faivish: { name: "Faivish", emoji: "🔧", job: "builds it. There's always one screw left over", key: "npcMan", colors: { Top: "#4A6076", Bottom: "#33383F", Hair: "#C96F3B" } },
    springer: { name: "Coach Springer", emoji: "⏱️", job: "trains the crew. Has never gone higher than a ladder", key: "npcWoman", colors: { Top: "#F2B93B", Bottom: "#24476B", Hair: "#B8B2A6" } },
    vayter: { name: "Mr. Vayter", emoji: "🛋️", job: "went up for two weeks. That was a while ago. Doesn't want company", key: "npcMan", colors: { Top: "#8E5AA8", Bottom: "#4B4F57", Hair: "#D9D4C8" } },
};

/** The livery: cream, tomato, teal, a checkered belt; round and tubby. Never white-and-black, never slim, never like anything real, and never like a weapon. */
export const PAINT = { cream: "#F6EEDC", tomato: "#D8432E", teal: "#2F8F8B", mustard: "#F2B93B", ink: "#23303A", steel: "#AEB6BD" };

/** The site, across the highway from Getzel's field (lap 10230, right): left of the road. Its own metres: x up the lap, z toward the road, y up; 0,0 = `d0` metres left of the road's middle. */
export const SITE = {
    lap: 10305, d0: 150, x0: -88, x1: 88, z1: 137, z0: -150,
    gate: { x: -52, z: 132 }, lot: { x0: -80, x1: -24, z0: 92, z1: 124 }, control: { x: 44, z: 92 }, shop: { x: -62, z: 72 }, hangar: { x: -66, z: 14 },
    pad: { x: 40, z: -62, y: 3 }, tower: { x: 52.5, z: -62 }, x: { x: -48, z: -104, r: 11 }, stand: { x: -8, z: 62 },
};
/** The rocket's own measures (metres over the pad's top). */
export const SHIP = { boosterH: 27, boosterR: 3.3, ringY: 27.4, capsuleY: 31.2, capsuleR: 3.4, top: 36.5, hatchY: 30.2, armY: 29.4 };
/** Where the Kneidel comes down: in Getzel's field, by its own metres (roadster/places-data.js › FIELD: u along, d off the road). */
export const HOME = { lap: 10230, u: 6, d: 37, drift: 14 };
