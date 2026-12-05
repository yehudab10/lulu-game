// 🛣️ The highway's look — every number in one place (ci/highwaylook, 2026-12-05). See index.js.

/** How much roadside each graphics level gets (per 200 m chunk). LOW gets none: its draws + triangles stay as they were. */
export const DENSITY = {
    low: null,
    medium: { clumps: 6, trees: [3, 6], hedges: 2, fence: 0.55, woods: 2, farm: 0.4, board: 0.3, posts: 50, rails: true, cast: true },
    high: { clumps: 9, trees: [3, 7], hedges: 3, fence: 0.7, woods: 3, farm: 0.45, board: 0.3, posts: 50, rails: true, cast: true },
};

/** Where things stand (metres to the side of the road's centre line; the shoulder ends at 8.8). */
export const PLACE = {
    post: 9.7,            // reflector posts
    rail: 9.35,           // the guardrail on a bend's outside
    marker: 10.0,         // mile markers (right side)
    clump: [24, 85],      // tree clumps (≥ ~17 m to the nearest trunk: a clear tube for the driving camera on any bend)
    hedge: [26, 62],
    fence: 15.5,
    woods: [115, 230],    // the far tree lines (the middle distance)
    farm: [46, 82],
    board: [21, 27],
    townWin: [-260, 2200], // lap metres around a town's exit where nothing far stands on the right (the town is there)
};

/** A bend tighter than this (radians a metre) gets a guardrail on its outside. */
export const BEND = 0.0042;
export const MARKER_EVERY = 402.336;   // a quarter mile

/** Colours (sRGB; vertex colours). */
export const COL = {
    leaves: ["#4f9a3c", "#5aa845", "#3f8a3a", "#6aae4a", "#4c8f45"],
    autumn: ["#c8762e", "#d49a35", "#b85b2c"],
    pine: ["#2f7a44", "#2a6e3e", "#367f4a"],
    trunk: "#6b4a33",
    hedge: ["#3f7f36", "#477f3b", "#3a7533"],
    woods: ["#356b37", "#3b733a", "#2f6334", "#41783c"],
    fenceWood: "#a08868",
    fenceWhite: "#efece4",
    post: "#f2f2ee", reflector: "#e0402a", reflectorL: "#f2b233",
    rail: "#b9c1c8", railPost: "#8e979f",
    barn: ["#a5352b", "#9b3d2c", "#b0463a"], barnTrim: "#f1ece2", roof: "#4c4f55", barnDoor: "#6e2a22",
    silo: "#c9ccce", siloTop: "#8d959c",
    tower: "#9fc3dc", towerLeg: "#7b8a96",
    boardFrame: "#3a3f46", boardPost: "#6d6a66",
    marker: "#1f7a46",
};

/** The billboards: drawn parody ads in the game's voice (no real brands, no emoji). `art` picks the drawing. */
export const ADS = [
    { bg: "#f6d66b", fg: "#5a2d12", title: "BUBBE'S KUGEL", line: "Heavier than it looks.", art: "kugel" },
    { bg: "#2f5fa8", fg: "#ffffff", title: "SHLOMO'S MATTRESS WORLD", line: "Sleep like it's Shabbos afternoon.", art: "bed" },
    { bg: "#c8462e", fg: "#fff4e0", title: "CHOLENT EXPRESS", line: "Slow food. Fast.", art: "pot" },
    { bg: "#2d7d55", fg: "#ffffff", title: "MIDWOOD MOVERS", line: "We lift. You kvetch.", art: "box" },
    { bg: "#f3efe6", fg: "#24303e", title: "UNCLE REFAEL'S CARS", line: "Barely driven. By Bubbe.", art: "car" },
    { bg: "#7d4cb5", fg: "#ffffff", title: "TANTE RIVKY'S RUGELACH", line: "Exit now. You know you want to.", art: "rugelach" },
];
