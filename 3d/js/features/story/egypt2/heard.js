// features/story/egypt2/heard.js — WHAT CHAPTER 1 SOUNDS LIKE (docs/story/sound/EGYPT.md; engine: music.js, steps.js, life.js). Tables only; the files lie in assets/story/egypt/sound/.
// It gets quieter from scene to scene. In the night of the tenth, in `knock` and `lentils`, there's no music, and nothing happens by itself: nothing may be added there.
const takes = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`), T = L => Object.fromEntries(L.map(([n, k]) => [n, takes(n, k)]));
export const music = {
    morning: { file: "music-morning", vol: 0.32, seam: 1.5 }, straw: { file: "music-straw", vol: 0.32, seam: 1.5 }, street: { file: "music-street", vol: 0.32, seam: 1.5 }, low: { file: "music-low", vol: 0.34, seam: 1.5 }, night: { file: "music-night", vol: 0.34, seam: 1.5 },
    heart: { file: "music-heart", vol: 0.36, seam: 1.5 }, out: { file: "music-out", vol: 0.4, seam: 1.5, start: 0, loop: [21.84, 60.78] }, /* (the road: at once with everybody) */ wide: { file: "music-out", vol: 0.42, seam: 1.5, start: 21.84, loop: [21.84, 60.78] }, last: { file: "music-last", vol: 0.36, seam: 1.5 },
};
const kinds = T([["cloth-move", 6], ["cloth-sit", 3], ["cloth-stand", 3], ["cloth-cloak", 3], ["basket-up", 3], ["basket-down", 3], ["clay-up", 2], ["clay-down", 3], ["bowl-down", 3], ["bread-take", 3], ["bread-down", 3], ["stone-take", 3], ["stone-put", 4], ["wood-down", 3], ["sack", 3], ["twigs", 4], ["bundle", 3], ["strap", 3],
    ["baby-wakes", 3], ["cheese-knock", 2], ["straw-bit", 5], ["metal-tap", 4], ["neighbor", 6], ["neighbor-far", 4], ["chest-lid", 2], ["chest-shut", 2], ["spoon-pot", 3], ["rope-run", 3], ["sandal-shift", 4], ["sheep", 3], ["cart", 2], ["sparrow", 4]]);
export const sounds = { ...kinds, "dough-1": takes("dough-knead", 4), "dough-2": takes("dough-knead", 4), tk: takes("stone-put", 4), cloth: takes("cloth-move", 6) };
const stone = ["stone-take", "stone-put"], bowl = ["clay-up", "bowl-down"], sack = ["bundle", "bundle"], wood = [null, "wood-down"], straw = ["straw-bit", "straw-bit"], shoe = ["strap", "strap"];
export const made = { stone, holed: stone, broken: stone, top: stone, bowl, dish: bowl, covered: bowl, uncovered: bowl, washing: bowl, lentils: bowl, bundle: sack, packed: sack, open: sack, scarf: ["cloth-cloak", "cloth-cloak"], given: ["cloth-cloak", "cloth-cloak"], cheese: ["stone-take", "stone-put"], sandals: shoe, basket: ["basket-up", "basket-down"], mold: wood, hyssop: ["twigs", "twigs"], stick1: wood, stick2: wood, armful: straw, heap: straw, fist: ["rope-run", null], ropefoot: [null, "rope-run"], morsel: ["bread-take", null] };
export const rustle = { sit: "cloth-sit", stand: "cloth-stand", move: "cloth-move" };
export const steps = Object.fromEntries(["earth", "earth-bare", "straw", "straw-bare", "sand"].map(k => [k, takes("step-" + k, 5)]));
/** the row of houses and its alley are beaten earth; the stubble behind it; the road */
export const floors = { row: ["earth", { in: [-30, -40, 40, -11.5], is: "straw" }, { in: [13.5, -11, 60, 60], is: "sand" }] };
/** per scene: which music it begins with (null = none), what happens by itself. The music that comes or goes in the middle of a scene stands in the script */
export const scenes = {
    tomorrow: { music: "morning" }, straw: { music: "straw", life: [["straw-bit", 3, 7, 0.3], ["sparrow", 4, 9, 0.35]] }, asking: { music: null }, street: { music: "street", life: [["neighbor", 2.5, 5, 0.45], ["metal-tap", 4, 9, 0.3], ["neighbor-far", 4, 8, 0.35], ["sparrow", 8, 15, 0.35]] }, asked: { music: null, life: [["neighbor-far", 7, 14, 0.25]] },
    wall: { music: "low", life: [["spoon-pot", 6, 12, 0.25]] }, rope: { music: null }, strokes: { music: "straw" }, cloth: { music: "straw", life: [["neighbor-far", 9, 18, 0.25]] }, shoes: { music: "straw" }, meal: { music: null, life: [["sandal-shift", 3, 7, 0.3]] }, awake: { music: "night" }, knock: { music: null }, lentils: { music: null },
    bread: { music: "heart", life: [["neighbor-far", 4, 9, 0.35]] }, noon: { music: "heart", life: [["bundle", 5, 10, 0.3], ["neighbor", 6, 12, 0.35]] }, step: { music: null, life: [["neighbor-far", 6, 12, 0.3]] }, meryt: { music: null }, road: { music: "wide", life: [["sheep", 5, 11, 0.35], ["cart", 9, 18, 0.35], ["baby-wakes", 16, 30, 0.3], ["neighbor", 4, 9, 0.35]] }, last: { music: "wide" },
};
export const heard = S => Object.fromEntries(Object.entries(S).map(([k, s]) => [k, { ...s, ...(scenes[k] || { music: null }) }]));
