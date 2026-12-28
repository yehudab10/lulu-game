// features/story/jerusalem2/light.js — lights of the second telling that the gray games need too
/** the stream bed by night, and what falls into the fire behind them: the game goes to and fro between the two (play/bed.js). The one lamp is the guard's torch */
export const BED = { sky: "#1b1622", fog: [22, 90], hemi: ["#77749a", "#3b3028", 0.8], sun: ["#ff9a55", 0.35, [-3, 4, 14]], lamps: [{ at: [0, 3.6, 0.6], color: "#ff9e4a", i: 9, range: 10, flicker: 0.12 }], exposure: 1.45 }, BEDFIRE = { ...BED, sky: "#7a3f20", hemi: ["#ff9c55", "#7a4526", 1.5], sun: ["#ff8a3c", 4.2, [-3, 4, 14]] };
