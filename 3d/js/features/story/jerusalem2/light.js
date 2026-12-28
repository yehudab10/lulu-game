// features/story/jerusalem2/light.js — lights of the second telling that the gray games need too
/** the stream bed by night, and what falls into the fire behind them: the game goes to and fro between the two (play/bed.js). The one lamp is the guard's torch */
export const BED = { sky: "#1b1622", fog: [22, 90], hemi: ["#77749a", "#3b3028", 0.8], sun: ["#ff9a55", 0.35, [-3, 4, 14]], lamps: [{ at: [0, 3.6, 0.6], color: "#ff9e4a", i: 9, range: 10, flicker: 0.12 }], exposure: 1.45 }, BEDFIRE = { ...BED, sky: "#5e301c", hemi: ["#f0a070", "#6a4026", 0.95], sun: ["#ff8f45", 2.7, [-3, 4, 14]] };
