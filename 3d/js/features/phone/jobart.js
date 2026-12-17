// features/phone/jobart.js — 💼 THE JOBS APP'S DRAWN PICTURES (ci/lookpass7-jobs; golden rule 12a). Every side job and
// every shift in 📱 Jobs is a picture of THAT job in the game's icon family (core/icons.js: a 24 × 24 grid, chunky rounded
// shapes, the ink outline, flat colours, one highlight) on the phone's rounded tile — not an emoji (the wheelman's 🧤 and
// the flyer shift's 📮 drew as the system's emoji; the cab was the plain car, the bakery a pizza, the clothes shift a flask).
//   jobPic(id)   → an SVG string for a job / shift id (hustle's cab · delivery · getaway · JFK taxi · the Fixer's three ·
//                  earn's shifts); an unknown id → the emoji's drawn icon (core/icons.js), else the briefcase.
import { icon, emojiIcon, hasIcon } from "../../core/icons.js";

const INK = "#2b1b2e";
// name: [a, b, c, inner markup] (colour roles as core/icons.js: a main, b second, c third, k ink, w white, h highlight)
const D = {
    taxi: ["#ffc62b", "#8fd3ff", "#3a2a3e", `<rect class="k" x="9" y="2.6" width="6" height="2.8" rx=".8"/><path class="w" d="M10.2 3.4h3.6v1.2h-3.6z" style="stroke:none"/>
      <path class="a" d="M3 13.2l1.6-4.6C5 7.4 5.8 6.8 7 6.8h10c1.2 0 2 .6 2.4 1.8l1.6 4.6v4.4H3z"/><path class="b" d="M6.4 11.6l1-3h9.2l1 3z"/>
      <path class="k" d="M3 13.6h18v1.6H3z" style="stroke:none;opacity:.85"/><path class="a" d="M4.6 13.6h1.8v1.6H4.6zm3.6 0H10v1.6H8.2zm3.6 0h1.8v1.6h-1.8zm3.6 0h1.8v1.6h-1.8zm3.6 0H21v1.6h-2z" style="stroke:none"/>
      <circle class="c" cx="7.4" cy="17.6" r="2.4"/><circle class="c" cx="16.6" cy="17.6" r="2.4"/><path class="h" d="M7.6 10.6l.6-1.6h2l-1.4 1.6z"/>`],
    hotbox: ["#e0a15a", "#c97b35", "#ff6a3d", `<path class="n" d="M8 6.2c-1-1.2 1-2-0-3.4M12 6.2c-1-1.2 1-2 0-3.4M16 6.2c-1-1.2 1-2 0-3.4" style="stroke:#ff6a3d;stroke-width:1.7"/>
      <path class="b" d="M2.6 12.6l2-4.4h14.8l2 4.4z"/><rect class="a" x="2.6" y="12.6" width="18.8" height="7.6" rx="1.6"/><path class="n" d="M2.6 15.2h18.8" style="opacity:.3"/>
      <circle class="c" cx="12" cy="16.4" r="2"/><path class="h" d="M4.4 13.8h5v1h-5z"/>`],
    moneybag: ["#9ccc65", "#6b8f3a", "#ffc62b", `<path class="b" d="M9 6.4L7.4 3.2c1.4-.8 3-.6 4.6.2 1.6-.8 3.2-1 4.6-.2L15 6.4z"/>
      <path class="a" d="M9 6.4h6c3.6 2.6 5.8 6.2 5.8 9.4 0 3.2-2.6 5-8.8 5s-8.8-1.8-8.8-5c0-3.2 2.2-6.8 5.8-9.4z"/><path class="k" d="M8.6 6.6h6.8" style="stroke-width:2.2"/>
      <path class="n" d="M12 10.4v8.2M14.4 12c-.6-.8-1.4-1-2.4-1-1.4 0-2.2.7-2.2 1.6 0 2.2 4.8 1.2 4.8 3.4 0 1-1 1.6-2.4 1.6-1.2 0-2-.4-2.6-1.2" style="stroke:#3e5a1a;stroke-width:1.6"/>
      <path class="h" d="M6.6 13.4c.4-1.8 1.4-3.4 2.8-4.6l.6.8c-1.2 1-2 2.4-2.4 4z"/>`],
    glove: ["#a1673f", "#6e4126", "#2b1b2e", `<path class="a" d="M6.4 21.2v-4.4L4 13.4c-.6-.9-.4-2 .5-2.6.8-.5 1.8-.3 2.4.4l.9 1.2V6a1.4 1.4 0 0 1 2.8 0V4.6a1.4 1.4 0 0 1 2.8 0v.8a1.4 1.4 0 0 1 2.8 0v1.4a1.4 1.4 0 0 1 2.8 0v8.4c0 2.6-1.2 4.4-3 5.4v.6z"/>
      <rect class="b" x="6.2" y="18.4" width="10.8" height="3" rx="1"/><circle class="k" cx="10.4" cy="10.6" r=".7" style="stroke:none"/><circle class="k" cx="13.2" cy="9.8" r=".7" style="stroke:none"/><circle class="k" cx="16" cy="10.6" r=".7" style="stroke:none"/>
      <path class="h" d="M9 6.4h1v4.2H9z"/>`],
    parcel: ["#d9a066", "#f4d8a8", "#c43d3d", `<path class="a" d="M3 8.2L12 4l9 4.2v9.4L12 21.8 3 17.6z"/><path class="b" d="M3 8.2L12 12.4l9-4.2L12 4z"/><path class="n" d="M12 12.4v9.4" style="opacity:.55"/>
      <path class="n" d="M7.4 6.1l9 4.3v3.4" style="stroke:#c43d3d;stroke-width:2.2"/><path class="h" d="M5 10.4l1.2.6v3.2L5 13.6z"/>`],
    wheel: ["#ff5a4e", "#c9c1cf", "#3d3442", `<circle class="a" cx="12" cy="12" r="9.2"/><circle class="w" cx="12" cy="12" r="6.4"/>
      <path class="a" d="M5.8 11.2h12.4v2.2l-3.4.6-1.4 4.8h-2.8L9.2 14l-3.4-.6z"/><circle class="c" cx="12" cy="12.6" r="1.9"/><path class="h" d="M5.4 8.6a7.4 7.4 0 0 1 3-3.4l.5 1a6.2 6.2 0 0 0-2.5 2.8z"/>`],
    binoculars: ["#455a64", "#8fd3ff", 0, `<path class="a" d="M3.4 9.6l2-4.2h4l.8 4.2zM20.6 9.6l-2-4.2h-4l-.8 4.2z"/><circle class="a" cx="7" cy="15" r="4.8"/><circle class="a" cx="17" cy="15" r="4.8"/>
      <rect class="a" x="9.6" y="10.4" width="4.8" height="3.6" rx="1"/><circle class="b" cx="7" cy="15" r="2.8"/><circle class="b" cx="17" cy="15" r="2.8"/>
      <path class="h" d="M5.4 14.2a1.8 1.8 0 0 1 1.4-1.4l.3.8a1 1 0 0 0-.8.8zM15.4 14.2a1.8 1.8 0 0 1 1.4-1.4l.3.8a1 1 0 0 0-.8.8z" style="opacity:.95"/>`],
    jfk: ["#ffc62b", "#8fd3ff", "#4aa8ff", `<path class="c" d="M2.8 7.4l7.4-1.2 4.6-3.2c.9-.6 2-.2 2.2.8l-3 3.6 4.4.6 1.6-1.4h1.6l-1.2 3-8.4 1.6-3.6 2.2H6.6l1.8-2.8L4 9.8z"/>
      <path class="a" d="M5 17.4l1.2-3.4c.3-.9.9-1.4 1.8-1.4h8c.9 0 1.5.5 1.8 1.4l1.2 3.4v3H5z"/><path class="b" d="M7.6 16.2l.7-2.2h7.4l.7 2.2z"/><circle class="k" cx="8.2" cy="20.4" r="1.6" style="stroke:none"/><circle class="k" cx="15.8" cy="20.4" r="1.6" style="stroke:none"/>`],
    baguette: ["#e8b366", "#c9843f", 0, `<path class="a" d="M4.6 20.6c-1.4-1.4-1-3.6.8-5.4L15.4 5.2c1.8-1.8 4-2.2 5.4-.8s1 3.6-.8 5.4L10 19.8c-1.8 1.8-4 2.2-5.4.8z"/>
      <path class="n" d="M8 15.4l2.4 1.2M11 12.4l2.4 1.2M14 9.4l2.4 1.2M17 6.4l2.2 1.1" style="stroke:#a0622a;stroke-width:1.6"/><path class="h" d="M6 16.8l7.4-7.4.8.6-7.4 7.4z"/>`],
    dress: ["#ff7eb6", "#ffd2e6", 0, `<path class="a" d="M8.2 2.8h1.6l1.2 3.4h2l1.2-3.4h1.6l-.4 4.6 1 3.2c2.6 3 4.2 6.2 4.6 9.6-2.4 1.1-5.4 1.6-9 1.6s-6.6-.5-9-1.6c.4-3.4 2-6.6 4.6-9.6l1-3.2z"/>
      <path class="b" d="M7.6 10.6h8.8" style="stroke-width:2.2"/><path class="n" d="M9.6 14.6l-1.4 5.6M14.4 14.6l1.4 5.6" style="opacity:.35"/><path class="h" d="M6.6 17.2c.5-1.8 1.4-3.6 2.6-5.2l.8.5c-1.1 1.5-1.9 3.1-2.4 4.9z"/>`],
    flyers: ["#fff", "#ff4f9a", "#8fd3ff", `<rect class="c" x="7" y="3" width="12.4" height="15.4" rx="1.4" transform="rotate(8 13.2 10.7)"/><rect class="a" x="4.6" y="5" width="12.4" height="15.4" rx="1.4"/>
      <rect class="b" x="6.6" y="7" width="8.4" height="4.4" rx=".8"/><path class="n" d="M6.6 13.6h8.4M6.6 16.2h6" style="opacity:.5"/>`],
};
// which picture each job / shift is
const PIC = { cab: "taxi", delivery: "hotbox", getaway: "moneybag", jfk_taxi: "jfk", airport_taxi: "jfk", taxi: "jfk",
    uw_package: "parcel", uw_wheelman: "wheel", uw_tail: "binoculars",
    pizza: "food", makolet: "cart", bakery: "baguette", clothes: "dress", realty: "home", cityhall: "flyers" };

const cache = new Map();
let css = false;
function draw(name) {
    if (cache.has(name)) return cache.get(name);
    if (!css) { icon("dot"); css = true; }                     // (the shared .ic CSS, once)
    const [a, b, c, body] = D[name];
    const s = `<svg class="ic ic-job ic-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="--d-a:${a || "#fff"};--d-b:${b || "#fff"};--d-c:${c || INK}">${body}</svg>`;
    cache.set(name, s);
    return s;
}
/** The drawn picture for a job / shift id (or its emoji as a fallback). */
export function jobPic(id, emoji = "") {
    const n = PIC[id] || (/taxi/i.test(String(id)) ? "jfk" : null);
    if (n && D[n]) return draw(n);
    if (n && hasIcon(n)) return icon(n);
    const e = emoji && emojiIcon(emoji);
    return icon(e || "jobs");
}
export const JOB_PICS = Object.keys(D);
