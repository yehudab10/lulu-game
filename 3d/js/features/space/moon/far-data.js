// features/space/moon/far-data.js: 🌗 the way there and back in numbers and in words. Nothing else in here. Pure (tests import it in node).
/** The strip of moon she flies over (km: s ahead, x to the right) and how its pictures lie on it: a fan, fine near by and coarse far off. The same numbers as in scripts/space/moon-far.py, which bakes them. */
export const FAN = { s0: 16, s1: 470, z0: 64, w0: 30, w1: 300, k: 150, low: -6.08, high: 6.725 };
/** The moon's size, km. */
export const R = 1737;
/** The sun over that strip: `up` degrees over the ground at s = `at`, `az` degrees to the right of straight ahead. Its light is baked, so it stands still up there. */
export const SUN = { at: 80, up: 15, az: -112 };
