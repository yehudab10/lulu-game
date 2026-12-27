// features/space/moon/moon-data.js: 🌙 the moon, the shared part: the switch, the names, the measures. What two parts need stands HERE; words and numbers of one part stand in its own file
// (far-data.js, ground-data.js, there-data.js). Pure (tests import it in node). Plan and contracts: 3d/docs/next/ci-moon.md.

/** ON for players since 2026-12-27. `?moon=0` off for a page: the ordinary trip and nothing else. */
const ask = k => (typeof location !== "undefined" ? new URLSearchParams(location.search).get(k) : null);
export const SWITCH = { on: ask("moon") !== "0" };
/** 🏘️ The moon town (town.js): on since 2026-12-27, `?moontown=0` for a page without it. Off = nothing of it is fetched, asked or drawn. */
export const TOWN = { on: ask("moontown") !== "0" };

export const NM = { rocket: "the Longer Schlep", place: "the moon", sub: "very very far" };

/** The ground she can walk on, in its own metres: 0,0 = where the Kneidel stands, x right and z toward her as she climbs out, y up. Past `edge` it goes on to the horizon, and she is turned round softly. */
export const GROUND = { edge: 95, turn: 80, horizon: 420, seed: 1950 };      // (one moon: the same hills and stones on every screen; the seed never changes once players have been there)
/** Everybody's place on the relay while they stand on it, and where the others' ships stand (metres round 0,0). */
export const ZONE = "moon", RING = { r: 26, n: 12 };
/** Where things stand on it (metres). */
export const SPOT = {
    pod: { x: 0, z: 0, r: 4.2 }, out: { x: 0, z: 6.4, h: 0 },
    picnic: { x: 9, z: 20 }, flag: { x: 15.5, z: 24 }, chicken: { x: -13, z: 27 }, rim: { x: -38, z: 52 }, view: { x: 2, z: 34 },
    // the town: its square's middle; the main street runs along `az` (degrees, as SKY's: from its far end she looks down it at the ship, with Earth over it). `len` × `wide` metres are its ground (town-rules.js › inTown): nothing else goes there
    town: { x: 37, z: -43, az: 128, len: 50, wide: 56 },
};
/** Weight up there. `g` metres a second², `jump` the speed she leaves the ground with (six times as high as at home), `walk` / `lope` metres a second. */
export const LOW = { g: 1.62, jump: 3.05, walk: 1.7, lope: 3.6 };
/** Her footprints: how many are kept (the oldest goes first), how many of a friend's are shown, metres between two. */
export const PRINTS = { max: 200, friend: 80, step: 0.62 };
/** Seconds. The way there and the way back, all of it seen through the window. */
export const WAY = { there: 58, back: 38 };
/** What a trip there leaves in the save (S.moon), and what is thrown away when somebody has written nonsense into it. */
export const blank = () => ({ n: 0, at: null, prints: "", flag: 0, ate: 0, met: 0, saw: 0, now: null });
/** 🫙 Jars somebody left (jar*.js). On since 2026-12-27, `?moonjars=0` for a page without them. (Whether players may leave their own is the relay's: WORLD.moonjars.) */
const QJ = typeof location !== "undefined" ? new URLSearchParams(location.search).get("moonjars") : null;
export const JARS = { on: QJ !== "0" };
