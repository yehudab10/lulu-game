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
// ── the new cuts (newcuts.js), each by its own shape ──
const ln = (d, w = 1.4, o = .5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" opacity="${o}"/>`, SKIN = "#ffd2b0";
const pants = (c, w, more = "") => `<path d="M14 5 L34 5 L${35 + w} 42 L${26 - w * 0.2} 42 L24 19 L${22 + w * 0.2} 42 L${13 - w} 42 Z" fill="${c}" ${st}/><path d="M13.8 10 L34.2 10" fill="none" ${st}/>` + hi(`M15.5 13 L19 13 L${17 - w * 0.5} 39 L${14 - w} 39 Z`) + more;
const SEAM = ln("M24 10 L24 19") + `<path d="M15 12 C17 16 19 16 20 12 M33 12 C31 16 29 16 28 12" fill="none" stroke="#F0B860" stroke-width="1.4"/>`;
const tee = (c, more = "", hem = 41) => `<path d="M9 21 L5 34 L8 35 L12 24 Z M39 21 L43 34 L40 35 L36 24 Z" fill="${SKIN}" ${st}/><path d="M17 8 C19 12 29 12 31 8 L39 12 L44 23 L37 27 L36 ${hem} L12 ${hem} L11 27 L4 23 L9 12 Z" fill="${c}" ${st}/>` + hi("M14 15 L18 15 L18 34 L14 34 Z") + `<path d="M18 9 C21 13 27 13 30 9" fill="none" ${st}/>` + more;
const dress = (c, more = "", hem = 43) => `<path d="M17 5 C19 8 29 8 31 5 L38 8 L43 24 L38 26 L33 15 L33 21 L41 ${hem} C34 ${hem + 2} 14 ${hem + 2} 7 ${hem} L15 21 L15 15 L10 26 L5 24 L10 8 Z" fill="${c}" ${st}/>` + hi(`M17 22 L20 22 L15 ${hem - 4} L11 ${hem - 4} Z`) + more;
const BLOOMS = [[17, 27, "#fff"], [27, 24, "#E2607F"], [22, 35, "#E2607F"], [32, 33, "#fff"], [14, 37, "#F7C95C"]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${q}" stroke="${INK}" stroke-width="1"/>`).join("");
const CUTS = {
    jeans: c => pants(c, 0, SEAM), widejeans: c => pants(c, 6, SEAM), trousers: c => pants(c, 6, ln("M17 12 L12 41 M31 12 L36 41")), joggers: c => pants(c, -1, `<path d="M15 11 L13.5 41 M33 11 L34.5 41" stroke="#fff" stroke-width="2"/>`),
    overalls: c => `<path d="M17 4 L18 14 M31 4 L30 14" stroke="${INK}" stroke-width="5"/><path d="M17 4 L18 14 M31 4 L30 14" stroke="${c}" stroke-width="2.4"/><path d="M16 13 L32 13 L33 23 L36 44 L26 44 L24 29 L22 44 L12 44 L15 23 Z" fill="${c}" ${st}/><path d="M19 16 L29 16 L29 21 L19 21 Z" fill="none" stroke="#F0B860" stroke-width="1.4"/>` + ln("M15 24 L33 24") + `<circle cx="18" cy="14" r="1.8" fill="#F6C344"/><circle cx="30" cy="14" r="1.8" fill="#F6C344"/>`,
    kilt: c => `<path d="M14 9 L34 9 L42 34 C34 37 14 37 6 34 Z" fill="${c}" ${st}/>` + ln("M19 9 L15 35 M24 9 L24 36 M29 9 L33 35 M12 17 L36 17 M9 26 L39 26", 1.6, .5) + `<path d="M13 21 L35 21" stroke="#F6C344" stroke-width="1.2"/><path d="M17 38 L17 45 M31 38 L31 45" stroke="${INK}" stroke-width="6"/>`,
    denimskirt: c => `<path d="M14 8 L34 8 L39 40 L9 40 Z" fill="${c}" ${st}/>` + ln("M14 13 L34 13 M24 13 L24 40") + `<path d="M16 15 C18 19 20 19 21 15 M32 15 C30 19 28 19 27 15 M10 37 L38 37" fill="none" stroke="#F0B860" stroke-width="1.4"/>` + hi("M16 20 L19 20 L17 35 L13 35 Z"),
    printmidi: c => skirt(c, "") + BLOOMS, sundress: c => dress(c, BLOOMS + `<path d="M15 21 L33 21" stroke="${INK}" stroke-width="2.4"/>`),
    tiered: c => `<path d="M16 6 L32 6 L35 17 L13 17 Z M12 17 L36 17 L39 29 L9 29 Z M8 29 L40 29 L44 42 C34 45 14 45 4 42 Z" fill="${c}" ${st}/><path d="M12 17 L36 17 M8 29 L40 29 M4 42 C14 45 34 45 44 42" stroke="#fff" stroke-width="1.6" fill="none"/>`,
    tee: c => tee(c, `<circle cx="24" cy="23" r="6" fill="#DC9A4C" ${st}/><circle cx="24" cy="23" r="2" fill="#fff"/><path d="M17 33 L31 33" stroke="#C8283A" stroke-width="2.4"/>`), elbow: c => tee(c, ln("M18 16 L18 40 M22 16 L22 40 M26 16 L26 40 M30 16 L30 40", 1.2, .35)),
    hoodie: c => top(c, "") + `<path d="M15 10 C15 2 33 2 33 10 C30 17 18 17 15 10 Z" fill="${c}" ${st}/><path d="M22 14 L21 23 M26 14 L27 23" stroke="#fff" stroke-width="1.6"/><path d="M16 38 L18 30 L30 30 L32 38 Z" fill="none" ${st}/>`,
    tracktop: c => top(c, "turtle") + `<path d="M24 10 L24 41" stroke="#fff" stroke-width="2"/><path d="M8 16 L6 35 M40 16 L42 35" stroke="#fff" stroke-width="2"/>`,
    blazer: c => outer(c, "coat").replace(/45/g, "42"), sequins: c => outer(c, "coat").replace(/45/g, "42") + [[13, 30], [18, 36], [31, 37], [34, 29], [15, 23], [33, 21]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff" opacity=".85"/>`).join(""), denimjacket: c => outer(c, "cardigan").replace(/40/g, "35") + `<path d="M12 21 L19 21 L18 26 L13 26 Z M36 21 L29 21 L30 26 L35 26 Z" fill="none" stroke="#F0B860" stroke-width="1.4"/>`,
    cape: c => `<path d="M12 12 L4 43 L44 43 L36 12 Z" fill="${c}" ${st}/><path d="M12 12 L4 43 L44 43 L36 12 Z" fill="#000" opacity=".12"/>` + outer(c, "coat") + `<path d="M17 7 L34 26 L22 21 Z" fill="${c}" ${st}/><circle cx="33" cy="26" r="2.4" fill="#F6C344" ${st}/>`,
    jumpsuit: c => `<path d="M17 3 L24 9 L31 3 L38 7 L42 19 L36 21 L34 24 L36 45 L26 45 L24 30 L22 45 L12 45 L14 24 L12 21 L6 19 L10 7 Z" fill="${c}" ${st}/><path d="M14 24 L34 24" stroke="${INK}" stroke-width="3"/><rect x="21.5" y="22" width="5" height="4" fill="#F6C344"/>` + ln("M24 9 L24 22"), suit: c => CUTS.jumpsuit(c) + `<path d="M19 4 L24 17 L29 4 Z" fill="#fff" ${st}/><circle cx="20" cy="19" r="1.2" fill="#F6C344"/><circle cx="28" cy="19" r="1.2" fill="#F6C344"/>`, plisse: c => CUTS.jumpsuit(c).replace(/<path d="M14 24[^>]*>|<rect[^>]*>/g, "") + ln("M16 9 L14 22 M20 9 L19 22 M28 9 L29 22 M32 9 L34 22 M15 28 L14 43 M19 28 L18 43 M29 28 L30 43 M33 28 L34 43", 1.2, .5),
    teedress: c => tee(c, `<path d="M12 40 L36 40" stroke="#fff" stroke-width="1.8"/>`, 44), shirtdress: c => dress(c, ln("M24 8 L24 43") + `<path d="M15 21 L33 21" stroke="#8a5a3a" stroke-width="3.4"/><circle cx="24" cy="21" r="2.4" fill="#F6C344" ${st}/>`), gown: c => `<circle cx="9" cy="13" r="8" fill="${c}" ${st}/><circle cx="39" cy="13" r="8" fill="${c}" ${st}/>` + dress(c, ln("M20 24 L14 43 M24 24 L24 44 M28 24 L34 43"), 44),
    vest: c => top("#ffffff", "") + `<path d="M15 12 L24 24 L33 12 L36 18 L36 41 L12 41 L12 18 Z" fill="${c}" ${st}/>` + ln("M18 24 C20 28 16 32 18 38 M30 24 C28 28 32 32 30 38"), peplum: c => top(c, "") + `<path d="M12 31 L36 31 L41 42 L7 42 Z" fill="${c}" ${st}/><path d="M14 9 C18 20 22 16 24 12 C26 16 30 20 34 9 L30 7 L18 7 Z" fill="#fff" ${st}/>`,
    platforms: c => `<path d="M12 5 L26 5 L26 26 C33 27 41 28 42 34 L42 37 L11 37 Z" fill="${c}" ${st}/><path d="M9 37 L43 37 L43 44 L9 44 Z" fill="#3a333e" ${st}/><path d="M17 11 L26 11 M17 17 L26 17 M18 23 L27 23" stroke="#fff" stroke-width="2"/>`, geltboots: c => `<path d="M12 3 L27 3 L25 28 C33 30 41 32 42 38 L42 40 L19 40 L12 36 Z" fill="${c}" ${st}/>` + [36, 40, 44].map(y => `<ellipse cx="14" cy="${y}" rx="7" ry="2.6" fill="#F6C344" ${st}/>`).join(""),
    hightops: c => `<path d="M10 9 L25 9 L26 23 C33 24 41 26 42 33 L42 36 L9 36 Z" fill="${c}" ${st}/><path d="M34 27 C40 28 42 31 42 36 L32 36 Z M8 36 L43 36 L43 41 L8 41 Z" fill="#fff" ${st}/><path d="M18 14 L26 14 M19 20 L27 20" stroke="#fff" stroke-width="2.2"/><circle cx="14" cy="18" r="3" fill="#fff"/>`,
    ballcap: c => `<path d="M8 29 C7 6 37 5 37 27 Z" fill="${c}" ${st}/><path d="M34 26 C42 26 47 30 46 34 C38 31 24 30 9 31 L8 28 Z" fill="${c}" ${st}/><path d="M25 13 L25 21 C25 25 20 25 19 22" fill="none" stroke="#fff" stroke-width="2.6"/>` + ln("M21 8 L21 11"), claw: c => `<path d="M6 16 C16 8 32 8 42 16 L42 21 C32 15 16 15 6 21 Z" fill="${c}" ${st}/>` + [9, 16, 23, 30, 37].map(x => `<path d="M${x} 19 C${x - 2} 28 ${x} 36 ${x + 3} 40 C${x + 5} 34 ${x + 5} 26 ${x + 4} 18 Z" fill="${c}" ${st}/>`).join(""),
    hairbow: c => `<path d="M22 20 L18 44 L25 38 L30 44 L27 20 Z" fill="${c}" ${st}/><path d="M24 18 C14 4 4 8 5 18 C4 28 14 30 24 20 C34 30 44 28 43 18 C44 8 34 4 24 18 Z" fill="${c}" ${st}/><circle cx="24" cy="19" r="4" fill="${c}" ${st}/>`, tote: c => `<path d="M15 20 C15 2 33 2 33 20" fill="none" stroke="#8a5a3a" stroke-width="3.4"/><circle cx="17" cy="16" r="4" fill="#C9803A" ${st}/><circle cx="22" cy="14" r="4" fill="#D8944A" ${st}/><path d="M31 18 L36 6 M29 18 L31 8" stroke="#6fae4e" stroke-width="3"/><path d="M8 19 L40 19 L42 44 L6 44 Z" fill="${c}" ${st}/><path d="M7 37 L41.5 37 L42 44 L6 44 Z" fill="#8a5a3a" ${st}/><circle cx="24" cy="28" r="4.5" fill="#E0574F"/>`,
    sculpt: c => `<path d="M3 18 L45 18" stroke="${INK}" stroke-width="2.4"/><rect x="4" y="14" width="17" height="17" rx="2" fill="#5fb3c4" stroke="${INK}" stroke-width="5"/><rect x="4" y="14" width="17" height="17" rx="2" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="35" cy="22" r="10" fill="#f08ab4" stroke="${INK}" stroke-width="5"/><circle cx="35" cy="22" r="10" fill="none" stroke="${c}" stroke-width="2.6"/>`,
};
export function garment(p) {
    if (p.cut && CUTS[p.cut]) return `<svg class="ic ic-garment" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${CUTS[p.cut](p.color)}</svg>`;
    const c = p.color || "#FF4F9A", name = p.name || "";
    const body = p.slot === "top" ? top(c, name) : p.slot === "skirt" ? skirt(c, name) : p.slot === "tights" ? tights(c) : p.slot === "shoes" ? shoes(c, name)
        : p.slot === "outer" ? outer(c, p.shape) : acc(c, p.shape);
    return `<svg class="ic ic-garment" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
}
