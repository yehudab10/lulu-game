// features/clothes/art.js — EVERY PIECE DRAWN (lookpass4, 2026-12-16; golden rule 12): the racks' cards showed a coloured
// dot per piece. Now each is its own little drawing in its own colour, in the icon set's style (core/icons.js: chunky
// shapes, a dark ink outline, one soft highlight): the top / skirt / tights / shoes cut, a coat by its shape (coat · puffer
// · cardigan · robe), an extra by its shape (shades · headband · scarf · pearls · bag · bigbag · coffee).
//   garment(p) → an <svg> string for a PIECES row (or anything with slot / shape / color / name)
const INK = "#2b1b2e";
const st = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const hi = d => `<path d="${d}" fill="#fff" opacity=".3"/>`;
const shade = d => `<path d="${d}" fill="#000" opacity=".14"/>`;

function top(c, name) {
    const turtle = /turtle/i.test(name), knit = /cable|knit|sweater/i.test(name);
    return `<path d="M17 9 C19 12 29 12 31 9 L39 13 C42 15 43 19 44 25 L44 36 L38 37 L37 24 L36 41 L12 41 L11 24 L10 37 L4 36 L4 25 C5 19 6 15 9 13 Z" fill="${c}" ${st}/>` +
        shade("M36 41 L12 41 L12 37 L36 37 Z") + hi("M14 15 C16 14 18 14 19 15 L18 30 L14 30 Z") +
        (turtle ? `<path d="M17 9 C17 5 31 5 31 9 C29 12 19 12 17 9 Z" fill="${c}" ${st}/>` : `<path d="M18 9.5 C21 13 27 13 30 9.5" fill="none" ${st}/>`) +
        (knit ? `<path d="M20 16 C22 20 18 24 20 28 C22 32 18 36 20 39 M28 16 C26 20 30 24 28 28 C26 32 30 36 28 39" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".45"/>` : "");
}
function skirt(c, name) {
    const pleat = /pleat|tennis/i.test(name);
    return `<path d="M15 7 L33 7 L34 12 L42 40 C34 43 14 43 6 40 L14 12 Z" fill="${c}" ${st}/>` +
        `<path d="M14.6 12 L33.4 12" fill="none" ${st}/>` + shade("M42 40 C34 43 14 43 6 40 L7 37 C15 40 33 40 41 37 Z") + hi("M16 14 L20 14 L15 37 L10 37 Z") +
        (pleat ? `<path d="M19 13 L16 41 M24 13 L24 42 M29 13 L32 41" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".5"/>` : "");
}
function tights(c) {
    return `<path d="M13 5 L35 5 L34 14 L31 40 C31 43 25 43 25 40 L24 17 L23 40 C23 43 17 43 17 40 L14 14 Z" fill="${c}" ${st}/>` +
        `<path d="M13.4 9 L34.6 9" fill="none" ${st}/>` + hi("M16 12 L19 12 L20 36 L18 36 Z") + hi("M27 12 L30 12 L29 36 L27 36 Z");
}
function shoe(c, name, x, y, s) {
    const g = `transform="translate(${x} ${y}) scale(${s})"`;
    if (/sneaker|trainer|chunky/i.test(name)) return `<g ${g}><path d="M2 14 L3 5 C6 6 9 6 11 4 L15 10 C19 11 24 12 25 15 L25 18 L2 18 Z" fill="${c}" ${st}/><path d="M2 18 L25 18 L25 21 L2 21 Z" fill="#fff" ${st}/><path d="M8 8 L11 7 M9 10.5 L12.5 9.5" stroke="${INK}" stroke-width="1.4"/></g>`;
    if (/boot/i.test(name)) return `<g ${g}><path d="M4 0 L13 0 L13 11 C18 12 24 13 25 17 L25 20 L4 20 Z" fill="${c}" ${st}/><path d="M4 20 L25 20" stroke="${INK}" stroke-width="3"/></g>`;
    if (/flat|ballet|loafer/i.test(name)) return `<g ${g}><path d="M1 15 C1 10 8 9 12 11 C17 9 24 11 25 15 C25 19 1 19 1 15 Z" fill="${c}" ${st}/><path d="M12 11 C11 13 13 14 14 12" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M4 14 C9 12 14 13 17 14" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45"/></g>`;
    return `<g ${g}><path d="M2 16 C3 9 9 8 13 12 C17 13 23 12 25 15 L25 19 L5 19 L4 22 L2 22 Z" fill="${c}" ${st}/><path d="M6 13 C9 11 12 12 13 13" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45"/></g>`;
}
const shoes = (c, name) => shoe(c, name, 2, 20, 1) + shoe(c, name, 19, 13, 1.05);
function outer(c, shape) {
    if (shape === "puffer") return `<path d="M15 6 C18 9 30 9 33 6 L41 11 C44 14 45 20 45 26 L45 38 L39 38 L38 27 L37 42 L11 42 L10 27 L9 38 L3 38 L3 26 C3 20 4 14 7 11 Z" fill="${c}" ${st}/>` +
        `<path d="M10 17 C19 19 29 19 38 17 M10 25 C19 27 29 27 38 25 M10 33 C19 35 29 35 38 33" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".55"/><path d="M24 9 L24 42" stroke="${INK}" stroke-width="1.8"/>` + hi("M13 12 L19 13 L18 22 L12 21 Z");
    if (shape === "robe") return `<path d="M15 5 C18 8 30 8 33 5 L40 10 C43 13 44 19 44 24 L44 33 L38 33 L37 24 L38 44 L10 44 L11 24 L10 33 L4 33 L4 24 C4 19 5 13 8 10 Z" fill="${c}" ${st}/>` +
        `<path d="M18 7 L25 20 L22 44" fill="none" ${st}/><path d="M11 26 L37 26" stroke="${INK}" stroke-width="3"/><path d="M24 26 L21 33 M24 26 L28 32" stroke="${INK}" stroke-width="2"/>` + hi("M13 11 L17 12 L15 24 L12 23 Z");
    const card = shape === "cardigan";
    return `<path d="M15 5 C18 8 30 8 33 5 L40 10 C43 13 44 19 44 24 L44 34 L38 34 L37 24 L38 ${card ? 40 : 45} L10 ${card ? 40 : 45} L11 24 L10 34 L4 34 L4 24 C4 19 5 13 8 10 Z" fill="${c}" ${st}/>` +
        (card ? `<path d="M19 7 L24 20 L29 7" fill="none" ${st}/><path d="M24 20 L24 40" stroke="${INK}" stroke-width="1.8"/><circle cx="26.5" cy="25" r="1.3" fill="${INK}"/><circle cx="26.5" cy="31" r="1.3" fill="${INK}"/><circle cx="26.5" cy="37" r="1.3" fill="${INK}"/>`
            : `<path d="M17 6 L22 18 L19 21 L24 28 M31 6 L26 18 L29 21 L24 28" fill="none" ${st}/><path d="M24 28 L24 45" stroke="${INK}" stroke-width="1.8"/><circle cx="27" cy="32" r="1.4" fill="${INK}"/><circle cx="27" cy="38" r="1.4" fill="${INK}"/>`) +
        hi("M13 11 L17 12 L15 24 L12 23 Z");
}
function acc(c, shape) {
    switch (shape) {
        case "shades": return `<path d="M4 18 L44 18" stroke="${INK}" stroke-width="2.4"/><path d="M5 18 L21 18 C22 26 19 31 13 31 C7 31 4 26 5 18 Z M27 18 L43 18 C44 26 41 31 35 31 C29 31 26 26 27 18 Z" fill="${c}" ${st}/>` +
            `<path d="M8 21 L12 21 M30 21 L34 21" stroke="#fff" stroke-width="2" opacity=".55"/>`;
        case "headband": return `<path d="M7 34 C6 14 42 14 41 34 L36 34 C36 20 12 20 12 34 Z" fill="${c}" ${st}/>` + hi("M11 24 C15 18 22 16 26 16 L25 19 C20 19 16 21 13 26 Z");
        case "scarf": return `<path d="M10 10 C18 16 30 16 38 10 L40 17 C31 23 17 23 8 17 Z" fill="${c}" ${st}/><path d="M26 20 L32 42 L25 43 L21 21 Z" fill="${c}" ${st}/><path d="M25 39 L32 38 M25.5 41.5 L32.4 40.6" stroke="${INK}" stroke-width="1.2"/>`;
        case "pearls": return [...Array(11)].map((_, i) => { const a = Math.PI * (0.12 + 0.76 * i / 10); return `<circle cx="${(24 - Math.cos(a) * 17).toFixed(1)}" cy="${(12 + Math.sin(a) * 22).toFixed(1)}" r="3.6" fill="${c}" ${st}/>`; }).join("") +
            `<circle cx="24" cy="38" r="5" fill="${c}" ${st}/><circle cx="22.5" cy="36.5" r="1.4" fill="#fff" opacity=".7"/>`;
        case "coffee": return `<path d="M12 14 L36 14 L32 44 L16 44 Z" fill="#fff" ${st}/><path d="M13.5 22 L34.5 22 L32 42 L16 42 Z" fill="${c}"/><path d="M10 10 L38 10 L38 14 L10 14 Z" fill="#fff" ${st}/>` +
            `<path d="M27 10 L31 1" stroke="${INK}" stroke-width="3"/><path d="M27 10 L31 1" stroke="#FF4F9A" stroke-width="1.4"/><path d="M15 28 L33 28" stroke="#fff" stroke-width="1.6" opacity=".5"/>`;
        case "bigbag": case "bag": default: {
            const big = shape === "bigbag";
            return `<path d="M${big ? 15 : 17} ${big ? 20 : 22} C${big ? 15 : 17} 6 ${big ? 33 : 31} 6 ${big ? 33 : 31} ${big ? 20 : 22}" fill="none" stroke="${INK}" stroke-width="3"/>` +
                `<path d="M${big ? 5 : 8} ${big ? 18 : 21} L${big ? 43 : 40} ${big ? 18 : 21} L${big ? 45 : 41} 42 L${big ? 3 : 7} 42 Z" fill="${c}" ${st}/>` +
                shade(`M${big ? 4 : 7.5} 38 L${big ? 44.6 : 40.7} 38 L${big ? 45 : 41} 42 L${big ? 3 : 7} 42 Z`) + `<rect x="21" y="${big ? 23 : 25}" width="6" height="4" rx="1.2" fill="#F6C344" ${st}/>` + hi(`M${big ? 9 : 11} ${big ? 21 : 24} L${big ? 14 : 15} ${big ? 21 : 24} L${big ? 12 : 13} 36 L${big ? 7 : 10} 36 Z`);
        }
    }
}
export function garment(p) {
    const c = p.color || "#FF4F9A", name = p.name || "";
    const body = p.slot === "top" ? top(c, name) : p.slot === "skirt" ? skirt(c, name) : p.slot === "tights" ? tights(c) : p.slot === "shoes" ? shoes(c, name)
        : p.slot === "outer" ? outer(c, p.shape) : acc(c, p.shape);
    return `<svg class="ic ic-garment" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
}
