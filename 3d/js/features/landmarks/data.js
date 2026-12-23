// 🌉 The places ON the highway: every number in one place (ci/polish-road, roadmap 92). See index.js.

export const SWITCH = true;      // `?landmarks=0` = off for a page

/** Metres of the lap (world.js LAP = 16 000). Each stands once, between the towns, the rest areas and the other fixed
 *  places. `res`: the roadside it keeps free [from, to, dMin, dMax] (both sides unless `side`). */
export const MARKS = [
    { id: "wood", at: 1760, to: 2060, res: [-6, 6, 10.4, 64] },
    { id: "viaduct", at: 2660, to: 2660, res: [-14, 14, 10.4, 420] },
    { id: "pickle", at: 5260, to: 5260, side: 1, d: 22, res: [-85, 16, 10.4, 40] },
    { id: "tunnel", at: 6365, to: 6600, res: [-26, 26, 8.9, 128] },
    { id: "river", at: 7795, to: 7925, res: [-10, 10, 8.9, 999] },
    { id: "wind", at: 8500, to: 8920, res: null },
    { id: "pot", at: 10480, to: 10480, side: -1, d: -23, res: [-85, 16, 10.4, 40] },
    { id: "bagel", at: 13680, to: 13680, side: -1, d: -23, res: [-85, 16, 10.4, 40] },
];
export const markOf = id => MARKS.find(m => m.id === id);

/** How far ahead / behind a place is built and let go (m), and how far its colliders reach off the road. */
export const NEAR = { build: 700, drop: 260, walls: 74 };

export const TUNNEL = { wall: 9.75, h: 4.2, top: 7.6, hill: 26, wide: 112, lamp: 12, dim: 0.72, echo: 0.42 };
export const RIVER = { half: 65, far: 640, depth: 5.4, bank: 13, arch: 17, rib: 10.7 };
export const VIADUCT = { y: 10.5, span: 24, half: 430, w: 3.1 };
/** The train over the viaduct: one every `every` s on the world's clock (friends see the same one), `v` m/s. */
export const TRAIN = { every: 95, v: 21, cars: 9, carLen: 12.5 };
/** Inside a band the road is between walls: her car slides along them at ±half (m) and can't come in from the fields. */
export const HALF = 8.55;
export const SCRAPE = { bump: 3.5, hurt: 11, keep: 0.985 };

/** Boards ahead of them: [mark, metres before, side d, lines, bg]. */
export const SIGNS = [
    ["pickle", 420, 10.6, ["WORLD'S LARGEST", "PICKLE", "¼ MILE"], "#7a4a1f"],
    ["tunnel", 330, 10.6, ["KVETCH HILL TUNNEL", "headlights on, honking allowed"], "#1f7a46"],
    ["river", 260, 10.6, ["CHOLENT CREEK", "no diving, no dunking"], "#1f7a46"],
    ["pot", 420, 10.6, ["THE BIG CHOLENT", "¼ MILE", "still not ready"], "#7a4a1f"],
    ["bagel", 420, 10.6, ["BIG BAGEL", "¼ MILE", "the hole is free"], "#7a4a1f"],
];
/** Lulu, now and then, going by (banter; her own switch for chatter counts). */
export const LINES = {
    tunnel: ["Everybody HONK!", "Hold your breath till the end!", "ECHO! …echo… echo…", "Ima always says the news gets lost in here."],
    river: ["Don't look down. Don't look down. I looked down.", "Cholent Creek. You can smell why.", "Nice bridge. Who's paying for it? I'm paying for it."],
    pickle: ["That is one serious pickle.", "Half sour. Fully enormous."],
    pot: ["It's been cooking since 1974.", "Somebody stir that!"],
    bagel: ["I'd need a lot of shmear.", "The hole is bigger than my car."],
    wood: ["Look at those colors!", "Bubbe would make me stop for a picture."],
    viaduct: ["Train! Wave!", "Duck!"],
};
