// features/story/jerusalem2/toys.js — WHAT ONE PLAYS IN THIS CHAPTER, and with whom ({ play: "oven" } in the script). Whoever does nothing gets through all of it.
/** (not in its place yet: a moment goes by) */
const soon = (secs, facts = {}) => async (G, b, X) => { Object.assign(X.facts, facts); await G.sleep(secs); };
export const toys = {
    oven: () => import("../play/oven.js").then(m => m.playOven), stones: () => import("../play/stones.js").then(m => m.playStones), bed: () => import("../play/bed.js").then(m => m.playBed), race: () => import("../play/roofs.js").then(m => m.playRoofs),
    ladder: () => import("../play/ladder.js").then(m => m.playLadder),
    /** the afternoon, with all of them in it */ home: () => import("../play/home.js").then(m => (G, b, X) => m.playHome(G, b, X, toys)),
};
