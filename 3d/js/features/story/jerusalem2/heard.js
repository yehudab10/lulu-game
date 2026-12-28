// features/story/jerusalem2/heard.js — WHAT CHAPTER 2 SOUNDS LIKE as it's told the second time (docs/story/sound/EFFECTS.md, MUSIC.md; engine: music.js, steps.js, life.js). Tables only; every file lies in assets/story/jerusalem/sound/.
const takes = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`), T = L => Object.fromEntries(L.map(([n, k]) => [n, takes(n, k)]));
/** the music, all at one loudness; the same piece goes on from scene to scene */
export const music = {
    family: { file: "music-family", vol: 0.34, seam: 1.5 }, mountain: { file: "music-mountain", vol: 0.42, seam: 1.5, loop: [48.19, 82.33] }, farlamps: { file: "music-lamps-far", vol: 0.32, seam: 1.5 }, slow: { file: "music-family-slow", vol: 0.32, seam: 1.5 },
    siege: { file: "music-siege", vol: 0.34, seam: 1.5 }, after: { file: "music-after", vol: 0.32, seam: 1.5 }, fire: { file: "music-fire", vol: 0.36, seam: 1.5 }, dawn: { file: "music-dawn", vol: 0.36, seam: 1.5 },
};
const kinds = T([["cloth-move", 6], ["cloth-sit", 3], ["cloth-stand", 3], ["cloth-cloak", 3], ["basket-up", 3], ["basket-down", 3], ["clay-up", 2], ["clay-down", 3], ["bowl-down", 3], ["bread-take", 3], ["bread-down", 3], ["stone-take", 3], ["stone-put", 4], ["wood-down", 3], ["sack", 3], ["leaves", 4],
    ["voice-near", 7], ["voice-far", 4], ["sparrow", 4], ["swifts", 2], ["dove", 2], ["wings", 1], ["goat-far", 2], ["hoof", 1], ["cart", 1], ["mason", 1], ["blow", 5], ["settle", 3], ["gust", 3], ["draught", 2], ["shutter-loose", 2], ["fire-far", 3], ["fall-far", 2]]);
/** the names the script calls, and their takes */
export const sounds = { ...kinds, "loaf-on": takes("dough-slap", 5), "loaf-off": takes("loaf-peel", 4), "loaf-falls": takes("embers", 3), "dough-1": takes("dough-knead", 4), "dough-2": takes("dough-knead", 4), wheat: takes("sieve", 4), "door-slow": takes("door-open", 3), "shutter-creak": takes("shutter", 2), "thud-far": takes("blow", 5), tk: takes("stone-put", 4), cloth: takes("cloth-move", 6) };
/** a thing: [taken or handed on, put down] */
const basket = ["basket-up", "basket-down"], bread = ["bread-take", "bread-down"], stone = ["stone-take", "stone-put"], clay = ["clay-up", "clay-down"], wood = ["wood-down", "wood-down"], cloak = ["cloth-cloak", "cloth-cloak"], sack = ["sack", "sack"], green = ["leaves", "leaves"];
export const made = { basket, onhead: basket, empty: basket, sieve: basket, honey: bread, half1: bread, half2: bread, loaf9: bread, stone, burnt: stone, mill: stone, spindle: [null, "wood-down"], ladder: wood, jar: clay, lamp: clay, mush: [null, "bowl-down"], folded: cloak, cloak, tied: sack, babe: ["cloth-move", null], twigs: green, leaf: green };
export const rustle = { sit: "cloth-sit", stand: "cloth-stand", move: "cloth-move" };
/** feet. weak = the hungry, who don't lift them any more; boot = the guard on the wall */
export const steps = { ...Object.fromEntries(["stone", "stone-bare", "earth", "earth-bare", "plaster", "plaster-bare", "wet", "field", "weak", "boot"].map(k => [k, takes("step-" + k, 5)])) };
export const beds = { night: { file: "bed-night-town", vol: 0.6 }, drywind: { file: "bed-dry-wind", vol: 0.7 }, firefar: { file: "bed-fire-far", vol: 0.7 }, grass: { file: "bed-grass", vol: 0.6 } };
const HOUSE = [["sparrow", 3, 6, 0.4], ["voice-far", 6, 12, 0.35]], STREET = [["voice-near", 2.5, 5, 0.5], ["voice-far", 3, 6, 0.4], ["sparrow", 4, 8, 0.45], ["swifts", 8, 14, 0.4], ["leaves", 5, 9, 0.3], ["goat-far", 14, 26, 0.4], ["hoof", 14, 26, 0.4], ["cart", 18, 30, 0.35], ["mason", 18, 32, 0.35]], NIGHT = [["voice-far", 5, 10, 0.35], ["leaves", 7, 13, 0.3]];
const SIEGE = [["blow", 14, 30, 0.5], ["settle", { after: "blow", in: 0.6 }, 0, 0.35], ["draught", 10, 20, 0.35], ["shutter-loose", 20, 45, 0.3]], FIRE = [["fire-far", 5, 10, 0.4], ["fall-far", 20, 40, 0.4], ["gust", 12, 25, 0.35]];
/** per scene: which music it begins with (null = none), what happens by itself, whose feet are not like others', another bed */
export const scenes = {
    flour: { music: "family", life: HOUSE }, bread: { music: "family", life: HOUSE }, roof: { music: "mountain", life: [["sparrow", 2, 5, 0.4], ["swifts", 6, 10, 0.4], ["dove", 8, 15, 0.4], ["wings", 20, 40, 0.4]] },
    errand: { music: "family", life: STREET }, street: { music: "family", life: STREET }, wrong: { music: "family", life: STREET }, goat: { music: "family", life: STREET }, yard: { music: "farlamps", life: NIGHT },
    door: { music: "siege", life: SIEGE }, thin: { music: "siege", bed: "drywind", feet: { her: "weak" }, life: [["gust", 6, 12, 0.4], ["blow", 9, 18, 0.6], ["settle", { after: "blow", in: 0.6 }, 0, 0.4], ["shutter-loose", 12, 25, 0.35]] },
    elazar: { music: null, life: SIEGE }, knocking: { music: null, life: SIEGE }, three: { music: "after", life: SIEGE }, again: { music: null, life: FIRE }, loaf: { music: "fire", life: FIRE }, ground: { music: "fire", life: FIRE }, burning: { music: null, bed: "firefar" },
    lid: { music: "slow", life: SIEGE }, below: { music: null, life: [["draught", 8, 16, 0.35]] }, hollow: { music: null, feet: { guard: "boot" }, life: [["draught", 8, 16, 0.3]] }, field: { music: "dawn", bed: "grass", life: [["gust", 8, 15, 0.3]] }, morning: { music: null, bed: "grass", life: [["gust", 8, 15, 0.3]] },
};
/** the scenes with what's heard in them; a scene that has its own word about it keeps it */
export const heard = S => Object.fromEntries(Object.entries(S).map(([k, s]) => { const h = scenes[k] || { music: null }, o = { ...s, ...h, ...("music" in s ? { music: s.music } : {}) }; if (h.bed) o.sounds = [...(s.sounds || []).filter(n => !/^bed-/.test(n)), beds[h.bed].file]; return [k, o]; }));
