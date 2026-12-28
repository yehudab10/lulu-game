// features/story/jerusalem2/toys.js — WHAT ONE PLAYS IN THIS CHAPTER, and with whom ({ play: "oven" } in the script). Whoever does nothing gets through all of it.
/** (not in its place yet: a moment goes by) */
const soon = (secs, facts = {}) => async (G, b, X) => { Object.assign(X.facts, facts); await G.sleep(secs); };
export const toys = {
    oven: () => import("../play/oven.js").then(m => m.playOven), stones: () => import("../play/stones.js").then(m => m.playStones), bed: () => import("../play/bed.js").then(m => m.playBed), race: async () => soon(3),
    /** the afternoon: she walks about; the door ends it */
    home: async () => async (G, b, X) => { let t = 0; G.walk(true); await G.until(dt => { t += dt; const d = Math.hypot(G.her.x - 1.5, G.her.z + 0.4); return d < 1.1 || t > 90; }); G.walk(false); },
};
