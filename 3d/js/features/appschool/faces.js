// features/appschool/faces.js — 🌱 drawn faces + pots for the phone (the icon set's style: chunky shapes, the ink outline, flat colors).
//   kern(mood) · yanky(mood)   mood: "plain" | "pleased" | "brow" (Mrs. Kern has three expressions; the third is one eyebrow)
//   pot(n, tile)               a pot with what grew in it: 0 = soil, 1 = done (a sprout with a kumquat)
const INK = "#2b1b2e", SKIN = "#ffd2b0", BLUSH = "#ff8fb0";
const S = `stroke="${INK}" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"`;
const wrap = (cls, s) => `<svg class="as-face ${cls}" viewBox="2.6 1.4 18.8 18.8" aria-hidden="true"><g ${S}>${s}</g></svg>`;
export function kern(mood = "plain") {
    const mouth = mood === "pleased" ? `<path fill="none" d="M9.7 15.6q2.3 1.9 4.6 0"/>` : mood === "brow" ? `<path fill="none" d="M10.2 16.2h3.4"/>` : `<path fill="none" d="M10 16q2 .7 4 0"/>`;
    const brows = mood === "brow" ? `<path fill="none" d="M7.9 9.9q1.2-.5 2.4 0M13.6 8.6q1.4-1.1 2.7.1"/>` : `<path fill="none" d="M7.9 9.8q1.2-.6 2.4-.1M13.7 9.7q1.2-.5 2.4.1"/>`;
    return wrap("as-kern", `<path fill="#4f8a4c" d="M3.4 23.6c0-4 3.6-6.2 8.6-6.2s8.6 2.2 8.6 6.2z"/><path fill="#ff8a3d" d="M9 17.6h6l-1 6h-4z"/>` +
        `<circle fill="${SKIN}" cx="12" cy="12" r="6.1"/><path fill="#dcd7e2" d="M5.700 12C5.200 7.400 8 4.800 12 4.800s6.800 2.600 6.300 7.200c-1.500-2.300-3.600-3.300-6.300-3.300S7.200 9.700 5.700 12z"/><path stroke="#ff8a3d" stroke-width="1.300" d="M7.600 5.600L16.600 2.400"/><circle fill="#dcd7e2" cx="12" cy="4" r="2.200"/>` +
        `<path fill="#fff" stroke="none" opacity=".7" d="M8.4 6.2c1-1 2-1.3 3.2-1.4-.9.7-1.9 1.2-3.2 1.4z"/><g class="as-eyes"><circle fill="${INK}" stroke="none" cx="9.4" cy="12.3" r=".85"/><circle fill="${INK}" stroke="none" cx="14.6" cy="12.3" r=".85"/></g>` +
        `<g fill="#fff" fill-opacity=".25" stroke-width=".75"><circle cx="9.4" cy="12.4" r="2.1"/><circle cx="14.6" cy="12.4" r="2.1"/><path d="M11.5 12.2h1"/></g><circle fill="${BLUSH}" stroke="none" opacity=".45" cx="7.6" cy="15" r="1"/><circle fill="${BLUSH}" stroke="none" opacity=".45" cx="16.4" cy="15" r="1"/>${brows}${mouth}`);
}
export function yanky(mood = "plain") {
    const mouth = mood === "pleased" ? `<path fill="#7a2f3a" d="M9.6 14.6h4.8q-.5 2.4-2.4 2.4t-2.4-2.4z"/>` : `<ellipse fill="#7a2f3a" cx="12" cy="15.6" rx="1.2" ry="1.4"/>`;
    return wrap("as-yanky", `<path fill="#f4f1ea" d="M4 23.6c0-4.2 3.4-6.4 8-6.4s8 2.2 8 6.4z"/><path fill="none" stroke="#ff8a3d" d="M9 17.8l2.6 4.2M15 17.8L12.4 22"/><rect fill="#fff" x="10.4" y="21" width="3.4" height="2.6" rx=".5"/>` +
        `<circle fill="${SKIN}" cx="12" cy="11.8" r="6"/><path fill="#8a5a3c" d="M5.9 11.4c-.6-4.6 2.2-7.6 6.1-7.6 1.6 0 3 .5 4 1.3l1.5-.5-.4 1.6c1 1.300 1.300 3.100 1 5.200-.8-1-1.200-2-1.400-3-2.200 1-6.800 1.100-9.400-.2-.3 1.300-.7 2.300-1.400 3.200z"/><path fill="#1a237e" d="M9 4.900c.9-1.300 1.900-1.800 3.100-1.800s2.300.5 3.100 1.800c-1-.4-2-.5-3.100-.5s-2.100.1-3.100.5z"/>` +
        `<g class="as-eyes"><circle fill="${INK}" stroke="none" cx="9.700" cy="12" r="1"/><circle fill="${INK}" stroke="none" cx="14.300" cy="12" r="1"/></g><path fill="none" d="M8.500 9.600q1.100-.8 2.200-.2M13.300 9.400q1.100-.6 2.200.2"/>${mouth}`);
}
/** A pot: only soil, a sprout (a lesson she is in), or the whole thing with a kumquat on it. */
export function pot(stage = 0) {
    const plant = stage <= 0 ? "" : stage === 1 ? `<path fill="none" d="M12 14v-4.400"/><path fill="#58b368" d="M12 10.200c-.2-2.400-1.700-3.600-4-3.700.1 2.400 1.600 3.700 4 3.700z"/>`
        : `<path fill="none" d="M12 14V6.600"/><path fill="#58b368" d="M12 10.400c-.2-2.500-1.900-3.700-4.400-3.700.1 2.500 1.800 3.700 4.400 3.700zM12 8.400c.2-2.500 1.700-3.800 4.200-4 0 2.500-1.500 4-4.200 4z"/><circle fill="#ff8a3d" cx="16.200" cy="9.900" r="2.300"/><path fill="none" stroke-width="1" d="M16.200 7.600v-1"/>`;
    return `<svg class="as-pot" viewBox="2 2 21 21" aria-hidden="true"><g ${S} style="stroke-width:1.2">${plant}<path fill="#c96f3b" d="M6.400 15h11.200l-1.300 7.200H7.700z"/><path fill="#e08a52" d="M5.400 13.400h13.200v2.600H5.400z"/></g></svg>`;
}
