// features/phone — DRAWN FACES for the people who text and call her (ci/phoneui, 2026-12-05). A phone's Messages / Contacts
// show a little picture of the person, never an emoji: the family + regulars each have a face in the icon set's style
// (core/icons.js: chunky shapes, the ink outline, flat colours, one highlight) — Ima's tichel, Bubbe's bun + glasses,
// Abba's hat + beard, Avigail's long hair, Dina's pigtails … Anyone else: their initial on a tile of their colour.
//   face(name, opts?) → an SVG string, or "" when the name isn't one of ours (opts.initial: draw the initial instead)
//   faceOf(name)      → true when `name` is someone with a drawn face
const INK = "#2b1b2e", SKIN = "#ffd2b0", BLUSH = "#ff8fb0";
const S = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const body = c => `<path fill="${c}" d="M4.2 23.4c0-4.2 3.4-6.6 7.8-6.6s7.8 2.4 7.8 6.6z"/>`;
const head = `<circle fill="${SKIN}" cx="12" cy="11.6" r="5.8"/>`;
const eyes = `<circle fill="${INK}" stroke="none" cx="9.9" cy="12" r=".85"/><circle fill="${INK}" stroke="none" cx="14.1" cy="12" r=".85"/>`
    + `<circle fill="${BLUSH}" stroke="none" opacity=".55" cx="8.6" cy="14" r="1.1"/><circle fill="${BLUSH}" stroke="none" opacity=".55" cx="15.4" cy="14" r="1.1"/>`;
const smile = `<path fill="none" d="M10.3 14.6q1.7 1.4 3.4 0"/>`;
const shine = c => `<path fill="#fff" stroke="none" opacity=".75" d="${c}"/>`;
// name → [layers behind the head, layers over the face]
const F = {
    ima: ["#ff4f9a", "", `<path fill="#7e57c2" d="M5.8 12.2C5.4 7.2 8.2 4.4 12 4.4s6.6 2.8 6.2 7.8c-1.6-2-3.8-3.2-6.2-3.2s-4.6 1.2-6.2 3.2z"/><circle fill="#7e57c2" cx="18.9" cy="8.6" r="1.7"/>` + shine("M8.4 7.4c.9-1 2-1.5 3.2-1.6l-.2 1.1c-.9.1-1.6.5-2.2 1.2z")],
    bubbe: ["#9b6bff", `<circle fill="#e4dfe9" cx="12" cy="4.4" r="2.3"/>`, `<path fill="#e4dfe9" d="M5.9 11.4c0-4 2.6-6.2 6.1-6.2s6.1 2.2 6.1 6.2c-1.4-1.6-3.6-2.4-6.1-2.4s-4.7.8-6.1 2.4z"/><g fill="none"><circle cx="9.8" cy="12" r="1.8"/><circle cx="14.2" cy="12" r="1.8"/><path d="M11.6 12h.8"/></g>`],
    heshy: ["#4aa8ff", "", `<path fill="#6b4226" d="M6 11.2c0-4.2 2.6-6.4 6-6.4s6 2.2 6 6.4c-1.2-1.2-1.8-2.6-2-3.6-1.4.8-5 1-7.6-.2-.4 1.6-1.2 2.8-2.4 3.8z"/><path fill="#4aa8ff" d="M9.4 5.6c.6-1 1.6-1.5 2.6-1.5s2 .5 2.6 1.5c-1.6.6-3.6.6-5.2 0z"/>`],
    avigail: ["#f06292", `<path fill="#ffc62b" d="M5.2 19.6v-8.4c0-4.4 3-7.2 6.8-7.2s6.8 2.8 6.8 7.2v8.4l-2.6-1.4v-6H7.8v6z"/>`, `<path fill="#ffc62b" d="M6.2 10.4c.8-3 3-4.8 5.8-4.8s5 1.8 5.8 4.8c-2.2-.6-4.6-1.8-5.8-3.4-1.2 1.6-3.6 2.8-5.8 3.4z"/><path fill="#e91e63" stroke="none" d="M10.8 15.2q1.2.7 2.4 0-1.2 1.2-2.4 0z"/>` + shine("M8 8.2c.8-1 1.8-1.6 3-1.8l-.3 1c-.8.2-1.4.6-1.9 1.2z")],
    dina: ["#ff9a2e", `<circle fill="#8a5a3c" cx="4.6" cy="12.4" r="2.3"/><circle fill="#8a5a3c" cx="19.4" cy="12.4" r="2.3"/>`, `<path fill="#8a5a3c" d="M6 11.4c0-4.2 2.6-6.6 6-6.6s6 2.4 6 6.6c-1.8-1.2-3.6-3-4.2-4.4-.8 1.6-4 3.6-7.8 4.4z"/><circle fill="#ff4f9a" cx="6.2" cy="10.6" r="1"/><circle fill="#ff4f9a" cx="17.8" cy="10.6" r="1"/>`],
    abba: ["#3a2a3e", "", `<path fill="#4a3426" d="M6.4 13.4c.2 4 2.6 6.4 5.6 6.4s5.4-2.4 5.6-6.4c-1 1.2-2.4 1.4-3.2.8-.8.8-3.6.8-4.8 0-.8.6-2.2.4-3.2-.8z"/><path fill="${INK}" d="M3.6 8.8c0-1 3.8-1.6 8.4-1.6s8.4.6 8.4 1.6-3.8 1.4-8.4 1.4-8.4-.4-8.4-1.4z"/><path fill="${INK}" d="M7.4 8.2l.6-4.4c.2-1 1.8-1.6 4-1.6s3.8.6 4 1.6l.6 4.4c-1.4.6-3 .8-4.6.8s-3.2-.2-4.6-.8z"/><path fill="none" stroke="#fff" stroke-width=".9" opacity=".5" d="M8.4 6.8c2.4.6 4.8.6 7.2 0"/>`],
    fayge: ["#43c463", "", `<path fill="#a0522d" d="M5.6 15.4c-.6-1.4-.6-3-.6-4 0-4.2 3-6.8 7-6.8s7 2.6 7 6.8c0 1 0 2.6-.6 4l-1.6-.4c.4-1.4.2-3.4-.4-4.6-1.6-.4-3.4-1.6-4.4-3-1 1.4-2.8 2.6-4.4 3-.6 1.2-.8 3.2-.4 4.6z"/>` + shine("M8.2 7.6c.9-.9 2-1.4 3.1-1.5l-.2 1c-.8.2-1.5.5-2 1z")],
    lulu: ["#ff4f9a", `<path fill="#4a2c2a" d="M5.4 19.4v-8.2c0-4.4 2.9-7.2 6.6-7.2s6.6 2.8 6.6 7.2v8.2l-2.4-1.2v-6.4H7.8v6.4z"/>`, `<path fill="#4a2c2a" d="M6.2 10.8c.6-3.2 2.8-5.2 5.8-5.2s5.2 2 5.8 5.2c-3.4-.4-6.2-1.8-7.4-3.4-.8 1.4-2.4 2.8-4.2 3.4z"/><path fill="#ff4f9a" d="M14.6 5.2l2.6-1.4.2 2.8zM14.6 5.2l1.6 2.4-2.8.4z"/>`],
};
const ALIAS = { mom: "ima", mommy: "ima", "bubby": "bubbe", "bubbie": "bubbe", dad: "abba", tatty: "abba" };
const keyOf = name => { const w = String(name || "").trim().toLowerCase().split(/[^a-z]/)[0]; return F[w] ? w : ALIAS[w] || null; };
export const faceOf = name => !!keyOf(name);
const escA = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** A drawn face for `name` (an SVG string), or "" when there isn't one (opts.initial → the name's first letter instead). */
export function face(name, opts = {}) {
    const k = keyOf(name);
    if (!k) {
        if (!opts.initial) return "";
        const ch = (String(name || "?").trim().match(/[A-Za-z0-9]/) || ["?"])[0].toUpperCase();
        return `<span class="lp-initial" aria-hidden="true">${escA(ch)}</span>`;
    }
    const [shirt, back, front] = F[k];
    return `<svg class="lp-face" viewBox="0 0 24 24" aria-hidden="true"><g ${S}>${back}${body(shirt)}${head}${eyes}${smile}${front}</g></svg>`;
}
/** Two faces overlapping (the family group chat). */
export function faces(a, b) {
    const one = n => { const k = keyOf(n); if (!k) return ""; const [shirt, back, front] = F[k]; return `<g ${S}>${back}${body(shirt)}${head}${eyes}${smile}${front}</g>`; };
    return `<svg class="lp-face" viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-3.2 2.4) scale(.78)">${one(b)}</g><g transform="translate(8.2 4.2) scale(.78)">${one(a)}</g></svg>`;
}

// ── anyone else: a neutral drawn face (ci/artpass — a named speaker in the dialogue box showed a generic person ICON) ────
// Seeded by the name, so the same person always looks the same: hair colour + one of four hair shapes; grey hair in a bun
// for a Bubbe / a Mrs. / a grandma; a kippah for a Reb / a Rabbi / a Mr.; the shirt in the speaker's colour.
const HAIR = ["#4a2c2a", "#2b1b1b", "#8a5a3c", "#c8873e", "#6b4226", "#3e2723"];
const H_SHAPES = [
    c => `<path fill="${c}" d="M6 11.2c0-4.2 2.6-6.4 6-6.4s6 2.2 6 6.4c-1.6-1.8-3.6-2.6-6-2.6s-4.4.8-6 2.6z"/>`,                                     // short
    c => `<path fill="${c}" d="M5.4 18.8v-7.6c0-4.4 2.9-7.2 6.6-7.2s6.6 2.8 6.6 7.2v7.6l-2.2-1.2V11.8H7.6v5.8z"/>`,                                   // long
    c => `<circle fill="${c}" cx="12" cy="4.2" r="2.2"/><path fill="${c}" d="M5.9 11.4c0-4 2.6-6.2 6.1-6.2s6.1 2.2 6.1 6.2c-1.4-1.6-3.6-2.4-6.1-2.4s-4.7.8-6.1 2.4z"/>`, // bun
    c => `<path fill="${c}" d="M6.2 10.6c.4-3.6 2.8-5.6 5.8-5.6s5.4 2 5.8 5.6c-1.2-.6-2-1.6-2.4-2.6-1.8 1-5 1-6.8 0-.4 1-1.2 2-2.4 2.6z"/>`,              // curls
];
const KIPPAH = `<path fill="#1a237e" d="M8.8 6.4c.8-1.4 1.9-2 3.2-2s2.4.6 3.2 2c-1-.4-2-.6-3.2-.6s-2.2.2-3.2.6z"/>`;
export function anyFace(name, opts = {}) {
    const own = face(name);
    if (own) return own;
    const n = String(name || "?"), low = n.toLowerCase();
    let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
    const old = /\b(bubbe|bubby|grandma|mrs\.?|old|zeidy|zaidy|grandpa)\b/.test(low);
    const man = /\b(reb|rabbi|mr\.?|zeidy|zaidy|grandpa|officer|judge|uncle|shloimy|shloime|yanky|moishe|sal|velvel|tuvia|sheldon)\b/.test(low);
    const hair = old ? "#e4dfe9" : HAIR[h % HAIR.length];
    const shape = old ? H_SHAPES[2] : man ? H_SHAPES[0] : H_SHAPES[h % H_SHAPES.length];
    const shirt = opts.color || ["#ff4f9a", "#4aa8ff", "#43c463", "#9b6bff", "#ff9a2e"][(h >> 3) % 5];
    const glasses = old ? `<g fill="none"><circle cx="9.9" cy="12" r="1.6"/><circle cx="14.1" cy="12" r="1.6"/><path d="M11.5 12h1"/></g>` : "";
    return `<svg class="lp-face" viewBox="0 0 24 24" aria-hidden="true"><g ${S}>${body(shirt)}${head}${eyes}${smile}${shape(hair)}${man && !old ? KIPPAH : ""}${glasses}</g></svg>`;
}
