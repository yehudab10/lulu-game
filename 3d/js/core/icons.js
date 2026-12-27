// core/icons.js — THE GAME'S ICON SET (ci/icons; the style page is 3d/docs/ui-style.md).
// Drawn, not emoji: an emoji looks different on every phone / PC / PS5 and reads as a prototype. Every icon here is a
// tiny inline SVG in ONE family — chunky rounded shapes, a dark outline, 2–3 flat colours, one white highlight — on a
// 24 × 24 grid, crisp from 16 to 64 px, identical everywhere (no network, no font, no image files).
//
//   icon(name, { size, cls, label, a, b }) → an SVG string for an HTML string ("" names fall back to "dot").
//       size: px (default: 1em — it follows the text) · cls: extra classes · label: aria-label (else aria-hidden)
//       a / b: override the main / second colour for this one (or set --ic-a / --ic-b on any parent in CSS)
//   iconEl(name, opts)  → the same as a DOM node.        iconUrl(name) → a data: URL for CSS backgrounds.
//   iconize(html)        → swaps the emoji in a string of HTML for the drawn icon where the set has one (EMOJI below);
//       the emoji stays in the text, visually hidden, so screen readers + text checks still see it. Text inside tags
//       (attributes) is left alone. Unknown emoji stay as they are.
//   ICONS / EMOJI         → the names, and the emoji → icon table (for features that map their own).
// Colour classes inside an icon: a = main, b = second, c = third, k = ink, w = white, g = gold, h = highlight (white,
// no outline), n = outline only. The outline colour is --ic-line (ink); `.ic.flat` drops it (a one-colour glyph).

const INK = "#2b1b2e";
// default colours by role (themable per icon: --ic-a / --ic-b / --ic-c)
const PINK = "#ff4f9a", RED = "#ff4b4b", GOLD = "#ffc62b", BLUE = "#4aa8ff", GREEN = "#43c463", PURPLE = "#9b6bff",
    ORANGE = "#ff9a2e", GREY = "#c9c1cf", TEAL = "#2fc7b4", BROWN = "#c9844a", SKY = "#8fd3ff", CREAM = "#fff3dc";
// (the round face the mood icons share: the face + its highlight)
const FACE = `<circle class="a" cx="12" cy="12" r="9.2"/><path class="h" d="M6 9a6.6 6.6 0 0 1 3-3.4l.5 1.1A5.4 5.4 0 0 0 7.2 9.4z"/>`;

// name: [default a, default b, default c, inner markup]. Shapes stay inside 2..22 so the 2-px outline never clips.
const D = {
    // ── always on screen ─────────────────────────────────────────────
    heart: [RED, 0, 0, `<path class="a" d="M12 20.5C6 16.6 2.8 13.2 2.8 9.1 2.8 6 5.1 3.8 7.9 3.8c1.8 0 3.2.9 4.1 2.3.9-1.4 2.3-2.3 4.1-2.3 2.8 0 5.1 2.2 5.1 5.3 0 4.1-3.2 7.5-9.2 11.4z"/><path class="h" d="M6.3 7.2c.6-.9 1.6-1.3 2.5-1.1-.4.8-1.1 1.6-2.2 2z"/>`],
    "heart-empty": ["#fff", 0, 0, `<path class="a" style="fill-opacity:.35" d="M12 20.5C6 16.6 2.8 13.2 2.8 9.1 2.8 6 5.1 3.8 7.9 3.8c1.8 0 3.2.9 4.1 2.3.9-1.4 2.3-2.3 4.1-2.3 2.8 0 5.1 2.2 5.1 5.3 0 4.1-3.2 7.5-9.2 11.4z"/>`],
    "heart-break": [RED, 0, 0, `<path class="a" d="M11 19.8C5.6 16.1 2.8 12.9 2.8 9.1 2.8 6 5.1 3.8 7.9 3.8c1.5 0 2.7.6 3.6 1.6L10 9.2l2.6 2.4-1.6 3.6z"/><path class="a" d="M13.4 20.2c5-3.6 7.8-7.1 7.8-11.1 0-3.1-2.3-5.3-5.1-5.3-1.4 0-2.6.5-3.5 1.4l-1.2 3.4 2.7 2.4-1.6 3.6z"/>`],
    coin: [GOLD, "#e8a10c", 0, `<circle class="b" cx="12.6" cy="12.6" r="8.6"/><circle class="a" cx="11.6" cy="11.6" r="8.4"/><circle class="n" cx="11.6" cy="11.6" r="5.2" style="stroke-width:1.5;opacity:.55"/><path class="h" d="M6.6 9.4a5.6 5.6 0 0 1 3.6-3.6l.4 1.3a4.3 4.3 0 0 0-2.7 2.7z"/>`],
    coins: [GOLD, "#e8a10c", 0, `<ellipse class="b" cx="12" cy="18.2" rx="8.6" ry="3.2"/><ellipse class="a" cx="12" cy="15.6" rx="8.6" ry="3.2"/><path class="b" d="M3.4 11.4v4.2c0 1.8 3.9 3.2 8.6 3.2s8.6-1.4 8.6-3.2v-4.2"/><ellipse class="a" cx="12" cy="11.4" rx="8.6" ry="3.2"/><path class="b" d="M3.4 7.2v4.2c0 1.8 3.9 3.2 8.6 3.2s8.6-1.4 8.6-3.2V7.2"/><ellipse class="a" cx="12" cy="7.2" rx="8.6" ry="3.2"/><path class="h" d="M7 6.2c1.2-.7 2.8-1 4.4-1l-.2 1.1c-1.4 0-2.6.3-3.5.7z"/>`],
    star: [GOLD, 0, 0, `<path class="a" d="M12 2.8l2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 16.7l-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.8z"/><path class="h" d="M10.6 8.6l1.3-2.7.4 1.7-.5 1.3z"/>`],
    "star-empty": ["#fff", 0, 0, `<path class="a" style="fill-opacity:.3" d="M12 2.8l2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 16.7l-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.8z"/>`],
    trophy: [GOLD, "#e8a10c", 0, `<path class="n" d="M7 6H4.2c0 3.4 1.4 5.2 3.6 5.6M17 6h2.8c0 3.4-1.4 5.2-3.6 5.6"/><path class="b" d="M8 19h8v2.4H8z"/><path class="a" d="M10.5 14.6h3l.5 4.4h-4z"/><path class="a" d="M6.6 3h10.8v4.6c0 4-2.4 7-5.4 7s-5.4-3-5.4-7z"/><path class="h" d="M8.6 5h1.4v3.4c0 1 .3 2 .8 2.8-1.4-.4-2.2-1.6-2.2-3.4z"/>`],
    phone: [PINK, SKY, 0, `<rect class="a" x="5.4" y="2.4" width="13.2" height="19.2" rx="3"/><rect class="b" x="7.4" y="5.2" width="9.2" height="12" rx="1"/><path class="k" d="M10.6 19.2h2.8" style="stroke-width:1.6"/><path class="h" d="M8.4 6.2h2.4L8.4 9.4z"/>`],
    // 🎙️ voice chat (features/voice): on · muted · there is no microphone here
    mic: [PINK, GREY, 0, `<path class="n" d="M5.6 11.2c0 3.6 2.8 6 6.4 6s6.4-2.4 6.4-6M12 17.4v3.2M8.6 21h6.8"/><rect class="a" x="8.4" y="2.6" width="7.2" height="11.8" rx="3.6"/><path class="h" d="M9.8 5.8c.2-1.2.9-1.8 1.8-1.9v3.2c-.8 0-1.4.4-1.8 1z"/>`],
    "mic-off": [GREY, RED, 0, `<path class="n" d="M5.6 11.2c0 3.6 2.8 6 6.4 6s6.4-2.4 6.4-6M12 17.4v3.2M8.6 21h6.8"/><rect class="a" x="8.4" y="2.6" width="7.2" height="11.8" rx="3.6"/><path class="n" d="M3.6 3.8l16.8 16.4" style="stroke-width:4.6"/><path class="n" d="M3.6 3.8l16.8 16.4" style="stroke:var(--ic-b,#ff4b4b);stroke-width:2.2"/>`],
    "mic-none": ["#fff", GOLD, 0, `<path class="n" d="M5.6 11.2c0 3.6 2.8 6 6.4 6M12 17.4v3.2M8.6 21h4" style="opacity:.7"/><rect class="a" x="8.4" y="2.6" width="7.2" height="11.8" rx="3.6" style="fill-opacity:.35"/><circle class="b" cx="17.6" cy="17" r="4.4"/><path class="k" d="M17.6 14.8v2.4M17.6 19v.1" style="stroke-width:1.7"/>`],
    pause: ["#fff", 0, 0, `<rect class="a" x="5.4" y="4" width="4.6" height="16" rx="1.6"/><rect class="a" x="14" y="4" width="4.6" height="16" rx="1.6"/>`],
    foot: [PINK, PURPLE, "#ffd2b0", `<path class="n" d="M10.6 9.8l-3 3.6M14.8 9.6l2.8 3.2" style="stroke-width:4.2"/><path class="n" d="M10.6 9.8l-3 3.6M14.8 9.6l2.8 3.2" style="stroke:var(--ic-c,#ffd2b0);stroke-width:2"/><path class="n" d="M11.2 15l-1.6 5.8M14.2 15l1.8 5.6" style="stroke-width:4.6"/><path class="n" d="M11.2 15l-1.6 5.8M14.2 15l1.8 5.6" style="stroke:var(--ic-b,${PURPLE});stroke-width:2.4"/><path class="a" d="M10.6 8h4.2l2.4 8H8.2z"/><circle class="c" cx="12.8" cy="4.8" r="2.8"/><path style="fill:#6b3b22" d="M10 4.8a2.8 2.8 0 0 1 5.6-.2c-1.2.2-2.4-.4-3-1.2-.6.8-1.4 1.4-2.6 1.4z"/>`],
    run: [PINK, PURPLE, "#ffd2b0", `<circle class="c" cx="15.4" cy="4.4" r="2.4"/><path class="a" d="M10.6 8.6l4.4-.6 .4 5.8-5.6.8z"/><path class="n" d="M14.8 9.4l3.4 2.4M10.8 10.2l-3.4.2" style="stroke-width:2.4"/><path class="n" d="M11.2 14.6l-4 2.6-1.8-.6M14.6 13.8l1.6 3.6 3.2 2" style="stroke-width:2.8"/><path class="n" d="M2.6 8.4h3M2 12h2.4" style="stroke-width:1.6;opacity:.6"/>`],
    car: [PINK, SKY, "#3a2a3e", `<path class="a" d="M3 13.2l1.6-4.6C5 7.4 5.8 6.8 7 6.8h10c1.2 0 2 .6 2.4 1.8l1.6 4.6v4.4H3z"/><path class="b" d="M6.4 11.6l1-3h9.2l1 3z"/><circle class="c" cx="7.4" cy="17.6" r="2.4"/><circle class="c" cx="16.6" cy="17.6" r="2.4"/><circle class="w" cx="4.8" cy="14.4" r=".8" style="stroke:none"/><circle class="w" cx="19.2" cy="14.4" r=".8" style="stroke:none"/><path class="h" d="M7.6 10.6l.6-1.6h2l-1.4 1.6z"/>`],
    hand: [CREAM, PINK, 0, `<path class="a" d="M7 12.8V6.4a1.4 1.4 0 0 1 2.8 0v4.4V4.6a1.4 1.4 0 0 1 2.8 0v6.2V5.4a1.4 1.4 0 0 1 2.8 0v5.8-3.6a1.4 1.4 0 0 1 2.8 0v6.6c0 4-2.6 7-6.4 7-2.6 0-4-1.2-5.4-3.4l-2.6-4c-.7-1 .8-2.4 1.8-1.4z"/>`],
    map: [GREEN, SKY, RED, `<path class="b" d="M3 6.2l5.4-2.2 7.2 2.2L21 4v13.8L15.6 20l-7.2-2.2L3 20z"/><path class="a" d="M8.4 4v13.8M15.6 6.2V20" style="fill:none"/><path class="a" d="M3 6.2l5.4-2.2v13.8L3 20z"/><path class="a" d="M15.6 6.2L21 4v13.8L15.6 20z"/><path class="c" d="M12 13.6c-1.6-1.8-2.4-3-2.4-4.2a2.4 2.4 0 0 1 4.8 0c0 1.2-.8 2.4-2.4 4.2z"/>`],
    pin: [RED, "#fff", 0, `<path class="a" d="M12 21.6c-4.4-4.8-6.8-8.2-6.8-11.6a6.8 6.8 0 0 1 13.6 0c0 3.4-2.4 6.8-6.8 11.6z"/><circle class="b" cx="12" cy="10" r="2.6"/><path class="h" d="M7.6 8.6c.4-1.6 1.6-2.8 3.2-3.2l.2 1.2c-1.1.4-1.9 1.2-2.2 2.3z"/>`],
    messages: [GREEN, "#fff", 0, `<path class="a" d="M4.6 4h14.8a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H11l-4.6 3.8v-3.8H4.6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><circle class="b" cx="8" cy="10.4" r="1.1" style="stroke:none"/><circle class="b" cx="12" cy="10.4" r="1.1" style="stroke:none"/><circle class="b" cx="16" cy="10.4" r="1.1" style="stroke:none"/>`],
    contacts: [GREEN, 0, 0, `<path class="a" d="M5.6 3.2l2.8-.6 2 4.6-1.8 1.6c.9 2.2 2.4 3.8 4.6 4.8l1.6-1.8 4.6 2-.6 2.8c-.3 1.4-1.6 2.4-3 2.2C9.6 18 6 14.4 3.4 6.2c-.4-1.4.6-2.8 2.2-3z"/><path class="h" d="M5.2 5l1.6-.4.4.9-1.6.6z"/>`],
    friends: [PINK, PURPLE, "#ffd2b0", `<circle class="c" cx="15.6" cy="7.4" r="3.2"/><path class="b" d="M10 20.4c0-3.6 2.4-6.2 5.6-6.2s5.6 2.6 5.6 6.2z"/><circle class="c" cx="8.4" cy="8.4" r="3.4"/><path class="a" d="M2.6 21.4c0-3.8 2.6-6.6 5.8-6.6s5.8 2.8 5.8 6.6z"/>`],
    jobs: [BROWN, GOLD, 0, `<path class="n" d="M9 7V5.2c0-.8.6-1.4 1.4-1.4h3.2c.8 0 1.4.6 1.4 1.4V7"/><rect class="a" x="2.8" y="7" width="18.4" height="12.8" rx="2.4"/><path class="n" d="M2.8 12.4h18.4" style="opacity:.5"/><rect class="b" x="10.2" y="10.8" width="3.6" height="3.2" rx=".8"/>`],
    garage: [BLUE, GREY, PINK, `<path class="a" d="M2.6 9.6L12 3.4l9.4 6.2V21H2.6z"/><rect class="b" x="5.6" y="11" width="12.8" height="10"/><path class="n" d="M5.6 14.2h12.8M5.6 17.4h12.8" style="stroke-width:1.4;opacity:.6"/>`],
    key: [GOLD, 0, 0, `<circle class="a" cx="7.4" cy="12" r="4.6"/><circle class="w" cx="6.4" cy="12" r="1.4"/><path class="a" d="M11.6 10.4h9.6v3.2h-1.6v2.6h-2.6v-2.6h-1.6v1.8h-2.4v-1.8h-1.4z"/>`],
    home: [PINK, CREAM, BROWN, `<path class="a" d="M2.4 11.4L12 3.2l9.6 8.2-1.8 1.8-1-.8V21H5.2v-8.6l-1 .8z"/><rect class="c" x="10" y="14.4" width="4" height="6.6"/><rect class="b" x="6.4" y="11.6" width="3" height="2.8"/><rect class="b" x="14.6" y="11.6" width="3" height="2.8"/>`],
    door: [BROWN, GOLD, 0, `<path class="a" d="M5.4 21.2V4.4a1.6 1.6 0 0 1 1.6-1.6h10a1.6 1.6 0 0 1 1.6 1.6v16.8z"/><rect class="n" x="7.8" y="5.4" width="8.4" height="5.2" rx=".8" style="opacity:.45"/><circle class="b" cx="15.4" cy="13.4" r="1.2"/><path class="k" d="M3 21.2h18"/>`],
    bag: [PINK, GOLD, 0, `<path class="n" d="M8.4 8.4V7a3.6 3.6 0 0 1 7.2 0v1.4"/><path class="a" d="M4.4 8.4h15.2l-1 12.4H5.4z"/><circle class="b" cx="12" cy="14.4" r="2.6"/><path class="h" d="M6.4 10.2h1.6l-.4 5.4h-1.6z"/>`],
    fuel: [RED, GREY, 0, `<rect class="a" x="3.6" y="3.4" width="10.8" height="17.6" rx="2"/><rect class="b" x="5.8" y="5.6" width="6.4" height="4.8" rx="1"/><path class="n" d="M14.4 8.6h2.2l1.8 1.8v7.4a1.4 1.4 0 0 0 2.8 0V8.4l-2.6-3"/><path class="k" d="M2.4 21h13.2"/>`],
    battery: [GREEN, 0, 0, `<rect class="w" x="2.6" y="6.6" width="16.4" height="10.8" rx="2.2"/><rect class="k" x="19" y="9.6" width="2.4" height="4.8" rx="1"/><rect class="a" x="4.6" y="8.6" width="9.6" height="6.8" rx="1" style="stroke:none"/>`],
    wrench: [GREY, 0, 0, `<path class="a" d="M20.6 6.2a5 5 0 0 1-6.4 6l-7.6 7.6a2.2 2.2 0 0 1-3.2-3.2l7.6-7.6a5 5 0 0 1 6-6.4l-3 3 .6 3 3 .6z"/>`],
    badge: [BLUE, GOLD, 0, `<path class="a" d="M12 2.4l7.6 2.8v6.2c0 4.6-3.2 8.2-7.6 10.2-4.4-2-7.6-5.6-7.6-10.2V5.2z"/><path class="b" d="M12 7.2l1.4 2.8 3 .4-2.2 2.1.6 3L12 14l-2.8 1.5.6-3-2.2-2.1 3-.4z"/>`],
    siren: [RED, BLUE, 0, `<path class="a" d="M6.4 18.6v-6.4a5.6 5.6 0 0 1 11.2 0v6.4z"/><rect class="k" x="4.4" y="18.6" width="15.2" height="2.8" rx="1"/><path class="h" d="M8.6 12.2a3.4 3.4 0 0 1 2.6-3.2v1.6a1.9 1.9 0 0 0-1.2 1.6z"/><path class="n" d="M12 2.2v2.2M4.4 5l1.6 1.6M19.6 5L18 6.6M1.8 11.6h2.2M20 11.6h2.2"/>`],
    cuffs: [GREY, 0, 0, `<path class="n" d="M10.4 12.6l1.6-1 1.6.4 1.6-1" style="stroke-width:2.4"/><circle class="a" cx="7" cy="15.8" r="4.8"/><circle class="w" cx="7" cy="15.8" r="2.4"/><circle class="a" cx="17" cy="8.2" r="4.8"/><circle class="w" cx="17" cy="8.2" r="2.4"/><rect class="a" x="9.4" y="10.2" width="2.6" height="3" rx=".6" transform="rotate(-35 10.7 11.7)"/><rect class="a" x="12.2" y="8.8" width="2.6" height="3" rx=".6" transform="rotate(-35 13.5 10.3)"/>`],
    clock: [CREAM, PINK, 0, `<circle class="a" cx="12" cy="12" r="9.2"/><path class="n" d="M12 6.6V12l3.6 2.2" style="stroke-width:2.2"/><circle class="k" cx="12" cy="12" r=".8"/>`],
    calendar: ["#fff", RED, 0, `<rect class="a" x="3" y="4.6" width="18" height="16.4" rx="2.4"/><path class="b" d="M3 7a2.4 2.4 0 0 1 2.4-2.4h13.2A2.4 2.4 0 0 1 21 7v2.6H3z"/><path class="n" d="M7.6 2.6v3.6M16.4 2.6v3.6"/><rect class="k" x="7" y="12.6" width="2.6" height="2.4" rx=".4" style="stroke:none"/><rect class="k" x="10.8" y="12.6" width="2.6" height="2.4" rx=".4" style="stroke:none;opacity:.35"/><rect class="k" x="14.6" y="12.6" width="2.6" height="2.4" rx=".4" style="stroke:none;opacity:.35"/>`],
    sun: [GOLD, ORANGE, 0, `<path class="b" d="M12 1.6l1.8 3.2 3.4-1.4.4 3.6 3.6.4-1.4 3.4 3.2 1.8-3.2 1.8 1.4 3.4-3.6.4-.4 3.6-3.4-1.4L12 22.4l-1.8-3.2-3.4 1.4-.4-3.6-3.6-.4 1.4-3.4L1 12l3.2-1.8-1.4-3.4 3.6-.4.4-3.6 3.4 1.4z"/><circle class="a" cx="12" cy="12" r="5.2"/><path class="h" d="M9.2 10.6a3.2 3.2 0 0 1 2-2l.4 1.2a2 2 0 0 0-1.2 1.2z"/>`],
    moon: ["#ffe27a", 0, 0, `<path class="a" d="M14.6 2.8a9.4 9.4 0 1 0 6.6 13.4A7.6 7.6 0 0 1 14.6 2.8z"/><circle class="n" cx="9" cy="14" r="1.4" style="opacity:.4"/><circle class="n" cx="12.6" cy="17.6" r=".9" style="opacity:.4"/>`],
    rain: ["#fff", BLUE, 0, `<path class="a" d="M6.4 14.6a4.2 4.2 0 0 1-.4-8.4 5.6 5.6 0 0 1 10.6-.8 4.6 4.6 0 0 1 1 9.2z"/><path class="b" d="M8 17l-1.2 3M12.4 17l-1.2 3M16.8 17l-1.2 3" style="stroke:var(--ic-b,${BLUE});stroke-width:2.2"/>`],
    music: [PURPLE, 0, 0, `<path class="n" d="M9.2 17.4V5.4l10.4-2.2v12" style="stroke-width:2.2"/><ellipse class="a" cx="6.6" cy="17.6" rx="3.2" ry="2.6"/><ellipse class="a" cx="17" cy="15.4" rx="3.2" ry="2.6"/><path class="k" d="M9.2 8.4l10.4-2.2" style="stroke-width:2.4"/>`],
    gear: [GREY, 0, 0, `<path class="a" d="M10.4 2.6h3.2l.5 2.6 1.8.8 2.2-1.5 2.3 2.3-1.5 2.2.8 1.8 2.6.5v3.2l-2.6.5-.8 1.8 1.5 2.2-2.3 2.3-2.2-1.5-1.8.8-.5 2.6h-3.2l-.5-2.6-1.8-.8-2.2 1.5-2.3-2.3 1.5-2.2-.8-1.8-2.6-.5v-3.2l2.6-.5.8-1.8-1.5-2.2 2.3-2.3 2.2 1.5 1.8-.8z"/><circle class="w" cx="12" cy="12" r="3.2"/>`],
    back: ["#fff", 0, 0, `<path class="n" d="M14.6 5L7.6 12l7 7" style="stroke-width:3.2"/>`],
    close: ["#fff", 0, 0, `<path class="n" d="M6 6l12 12M18 6L6 18" style="stroke-width:3.2"/>`],
    check: [GREEN, 0, 0, `<path class="n" d="M4.6 12.6l4.6 4.6L19.4 7" style="stroke-width:3.4"/>`],
    plus: ["#fff", 0, 0, `<path class="n" d="M12 5v14M5 12h14" style="stroke-width:3.2"/>`],
    lock: [GOLD, GREY, 0, `<path class="n" d="M7.6 10.4V7.6a4.4 4.4 0 0 1 8.8 0v2.8" style="stroke-width:2.4"/><rect class="a" x="4.6" y="10.4" width="14.8" height="10.8" rx="2.4"/><path class="k" d="M12 14.4v2.8" style="stroke-width:2.4"/>`],
    globe: [BLUE, GREEN, 0, `<circle class="a" cx="12" cy="12" r="9.2"/><path class="b" d="M5.8 6c1.6.4 2.6 1.4 2.4 2.8-.2 1.2-1.6 1.2-1.8 2.6-.2 1.4 1.4 2 1.2 3.6-.1 1.2-1 2-2.2 2.2M14.4 3.2c-.8 1.4-.2 2.8 1.2 3.2 1.6.4 2.4 1.6 1.8 3-.6 1.6.2 2.8 1.8 2.8 1 0 1.8-.4 2.4-1"/><path class="h" d="M6.2 8.6a7 7 0 0 1 2.6-3.6l.6 1a5.8 5.8 0 0 0-2.2 3z"/>`],
    party: [PURPLE, GOLD, PINK, `<path class="a" d="M3.2 20.8l4.6-12.4 7.8 7.8z"/><path class="n" d="M5.2 15.4l3.4 3.4M6.6 11.6l5.8 5.8" style="opacity:.45"/><path class="n" d="M13.6 7.6c1.6-1.4 1.4-3.2 2.8-4.2M16.4 10.4c1.4-1.6 3.2-1.4 4.2-2.8" style="stroke-width:1.8"/><circle class="b" cx="19.4" cy="4.4" r="1.4"/><circle class="c" cx="11.2" cy="3.8" r="1.2"/><circle class="c" cx="20.2" cy="13" r="1.2"/>`],
    gift: [PINK, GOLD, 0, `<rect class="a" x="3.4" y="8.4" width="17.2" height="4.4" rx="1"/><rect class="a" x="4.8" y="12.8" width="14.4" height="8.2" rx="1"/><path class="b" d="M10.4 8.4h3.2V21h-3.2z"/><path class="n" d="M12 8.4C10.4 4.4 6.6 4 6.8 6.4 7 8 9.6 8.4 12 8.4zM12 8.4c1.6-4 5.4-4.4 5.2-2-.2 1.6-2.8 2-5.2 2z"/>`],
    camera: [GREY, SKY, 0, `<path class="a" d="M3 8.6a2 2 0 0 1 2-2h2.6L9.2 4h5.6l1.6 2.6H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle class="b" cx="12" cy="13" r="4"/><path class="h" d="M10 12.4a2.2 2.2 0 0 1 1.4-1.6l.3.9a1.2 1.2 0 0 0-.7.8z"/>`],
    plane: ["#fff", BLUE, 0, `<path class="a" d="M10.2 3.6c0-1.2 3.6-1.2 3.6 0v5.8l7.6 4.6v2.4l-7.6-2.2v4l2.4 1.8v1.8L12 20.6l-4.2 1.2V20l2.4-1.8v-4l-7.6 2.2V14l7.6-4.6z"/><path class="b" d="M11 5.2h2v2h-2z" style="stroke:none"/>`],
    bell: [GOLD, GREY, 0, `<path class="a" d="M4.4 17.4a7.6 7.6 0 0 1 15.2 0z"/><rect class="b" x="2.6" y="17.4" width="18.8" height="2.8" rx="1.2"/><circle class="a" cx="12" cy="8.2" r="1.6"/><path class="h" d="M7.2 15.4a5.4 5.4 0 0 1 2.6-3.6l.4 1a4.2 4.2 0 0 0-1.8 2.6z"/>`],
    dice: ["#fff", RED, 0, `<rect class="a" x="3.4" y="3.4" width="17.2" height="17.2" rx="4"/><circle class="b" cx="8.2" cy="8.2" r="1.5" style="stroke:none"/><circle class="b" cx="12" cy="12" r="1.5" style="stroke:none"/><circle class="b" cx="15.8" cy="15.8" r="1.5" style="stroke:none"/>`],
    cards: ["#fff", RED, 0, `<rect class="a" x="3" y="5" width="10.4" height="14.4" rx="1.8" transform="rotate(-12 8 12)"/><rect class="a" x="10.4" y="4.2" width="10.4" height="14.8" rx="1.8" transform="rotate(8 15.6 11.6)"/><path class="b" d="M15.4 14.2c-2-1.4-3-2.4-3-3.6a1.5 1.5 0 0 1 3-.4 1.5 1.5 0 0 1 3 .4c0 1.2-1 2.2-3 3.6z" style="stroke:none"/>`],
    chip: [RED, "#fff", 0, `<circle class="a" cx="12" cy="12" r="9.2"/><path class="b" d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.5 5.5l2.4 2.4M16.1 16.1l2.4 2.4M5.5 18.5l2.4-2.4M16.1 7.9l2.4-2.4" style="stroke:var(--ic-b,#fff);stroke-width:2.4"/><circle class="a" cx="12" cy="12" r="4.8"/><circle class="n" cx="12" cy="12" r="9.2"/>`],
    ticket: [GOLD, ORANGE, 0, `<path class="a" d="M2.8 7.4a1 1 0 0 1 1-1h16.4a1 1 0 0 1 1 1v2.8a1.8 1.8 0 0 0 0 3.6v2.8a1 1 0 0 1-1 1H3.8a1 1 0 0 1-1-1v-2.8a1.8 1.8 0 0 0 0-3.6z"/><path class="n" d="M15.6 7v10" style="stroke-dasharray:1.6 1.6;stroke-width:1.4"/><path class="b" d="M8.6 9.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" style="stroke-width:1.2"/>`],
    bolt: [GOLD, ORANGE, 0, `<path class="a" d="M13.6 2.2L4.6 13.4h6l-1.4 8.4 9.2-11.4h-6z"/><path class="h" d="M12 5.4l-1.6 4.4h-1z"/>`],
    flame: [ORANGE, GOLD, 0, `<path class="a" d="M12 21.6c-4 0-6.8-2.8-6.8-6.6 0-3.4 2.4-5.6 3.6-8.4.6 1.6 1.4 2.4 2.4 2.8C11 6.4 12.4 4 14.6 2.4c-.2 3.2 1.6 5 2.8 6.8 1 1.6 1.6 3.4 1.6 5.6 0 4-3 6.8-7 6.8z"/><path class="b" d="M12 21.4c-2 0-3.4-1.4-3.4-3.4 0-2 1.6-3 2.4-4.8.8 1.2 1.6 1.4 2.2.8.8 1 2.2 2.2 2.2 4 0 2-1.4 3.4-3.4 3.4z"/>`],
    horn: [PINK, GOLD, 0, `<path class="a" d="M3.4 9.4h3.4l9.4-5.2v15.6l-9.4-5.2H3.4z"/><path class="b" d="M6.8 14.6l1.4 5.4h2.6l-.8-4.4z"/><path class="n" d="M18.6 8.6c1 .9 1.4 2 1.4 3.4s-.4 2.5-1.4 3.4" style="stroke-width:2.2"/>`],
    video: [GREY, RED, 0, `<rect class="a" x="2.6" y="6.6" width="13" height="10.8" rx="2"/><path class="a" d="M15.6 10.6l5.8-3.2v9.2l-5.8-3.2z"/><circle class="b" cx="6.4" cy="10" r="1.4" style="stroke:none"/>`],
    flag: [GREEN, 0, 0, `<path class="n" d="M5 21.6V3" style="stroke-width:2.4"/><path class="a" d="M5 3.8h13.6l-3 4.4 3 4.4H5z"/>`],
    play: [GREEN, 0, 0, `<path class="a" d="M7 4.6c0-1 1.1-1.6 1.9-1l10.4 7.4c.7.5.7 1.5 0 2L8.9 20.4c-.8.6-1.9 0-1.9-1z"/>`],
    info: [BLUE, "#fff", 0, `<circle class="a" cx="12" cy="12" r="9.2"/><path class="b" d="M12 11v6" style="stroke:var(--ic-b,#fff);stroke-width:2.8"/><circle class="b" cx="12" cy="7.4" r="1.5" style="stroke:none"/>`],
    warn: [GOLD, 0, 0, `<path class="a" d="M10.4 3.6c.7-1.2 2.5-1.2 3.2 0l8 14c.7 1.2-.2 2.8-1.6 2.8H4c-1.4 0-2.3-1.6-1.6-2.8z"/><path class="k" d="M12 9v4.6" style="stroke-width:2.6"/><circle class="k" cx="12" cy="16.8" r="1.2" style="stroke:none"/>`],
    eye: ["#fff", BLUE, 0, `<path class="a" d="M1.8 12C4.2 7.6 7.8 5.4 12 5.4s7.8 2.2 10.2 6.6c-2.4 4.4-6 6.6-10.2 6.6S4.2 16.4 1.8 12z"/><circle class="b" cx="12" cy="12" r="3.8"/><circle class="k" cx="12" cy="12" r="1.6" style="stroke:none"/>`],
    mail: ["#fff", PINK, 0, `<rect class="a" x="2.6" y="5.2" width="18.8" height="13.6" rx="2"/><path class="n" d="M3.4 6.2l8.6 7 8.6-7"/>`],
    chart: ["#fff", BLUE, PINK, `<rect class="a" x="3" y="3.4" width="18" height="17.2" rx="2.4"/><rect class="b" x="6.4" y="11.4" width="3" height="6" rx=".6"/><rect class="c" x="10.6" y="7.2" width="3" height="10.2" rx=".6"/><rect class="b" x="14.8" y="9.6" width="3" height="7.8" rx=".6" style="fill:var(--ic-d,${GREEN})"/>`],      // (ci/phoneui: 📊 the scrapbook's Stats tab)
    list: ["#fff", PINK, 0, `<rect class="a" x="4.4" y="3" width="15.2" height="18.4" rx="2"/><rect class="b" x="8.6" y="1.8" width="6.8" height="3" rx="1"/><path class="n" d="M8 9.6h8M8 13.2h8M8 16.8h5" style="stroke-width:1.8"/>`],
    book: [PINK, CREAM, 0, `<path class="a" d="M4 4.4A1.8 1.8 0 0 1 5.8 2.6H19v16H6a2 2 0 0 0-2 2z"/><path class="b" d="M4 20.6a2 2 0 0 1 2-2h13v2.8H6a2 2 0 0 1-2-.8z"/><path class="h" d="M7.4 5.4h1.6v9.4H7.4z"/>`],
    shield: [BLUE, SKY, 0, `<path class="a" d="M12 2.4l8 3v6c0 5-3.4 8.6-8 10.4-4.6-1.8-8-5.4-8-10.4v-6z"/><path class="b" d="M12 5.4l5 1.8v4.2c0 3.4-2.2 6-5 7.4z" style="stroke:none;opacity:.8"/>`],
    store: [PINK, CREAM, BROWN, `<path class="b" d="M4 10.4h16V21H4z"/><path class="a" d="M3 4h18l1 5.2a2.4 2.4 0 0 1-4.6.6 2.4 2.4 0 0 1-4.6 0 2.4 2.4 0 0 1-4.6 0 2.4 2.4 0 0 1-4.6-.6z"/><rect class="c" x="9.6" y="14" width="4.8" height="7"/>`],
    food: [GOLD, RED, ORANGE, `<path class="c" d="M3.4 6.2a19 19 0 0 1 17.2 0l-1.4 2.4a16 16 0 0 0-14.4 0z"/><path class="a" d="M4.8 8.6a16 16 0 0 1 14.4 0L12 21.4z"/><circle class="b" cx="9.6" cy="11" r="1.4"/><circle class="b" cx="14" cy="12.2" r="1.3"/><circle class="b" cx="11.6" cy="15.6" r="1.2"/>`],
    bread: [GOLD, CREAM, 0, `<path class="a" d="M2.6 14.8c0-4.8 4.2-8.2 9.4-8.2s9.4 3.4 9.4 8.2c0 2.6-1.8 4-4 4H6.6c-2.2 0-4-1.4-4-4z"/><path class="n" d="M7.2 8.4c1.9 1.8 2.4 4.2 1.7 6.8M11.8 7c1.9 2.2 2.4 5 1.7 8.2M16.4 8.4c1.2 1.6 1.5 3.6 1 6" style="stroke-width:1.8"/>`],      // (🥖 a bakery was a slice of pizza on the Map)
    coffee: ["#fff", BROWN, 0, `<path class="n" d="M17.4 10h1.4a2.4 2.4 0 0 1 0 4.8h-1.8" style="stroke-width:2.2"/><path class="a" d="M4 8h13.6v6.4a5.6 5.6 0 0 1-5.6 5.6H9.6A5.6 5.6 0 0 1 4 14.4z"/><path class="b" d="M5.6 9.6h10.4v1.8H5.6z" style="stroke:none"/><path class="n" d="M8.4 2.8c-.8 1 .8 1.6 0 2.8M12.4 2.8c-.8 1 .8 1.6 0 2.8" style="stroke-width:1.6;opacity:.6"/>`],
    bed: [BLUE, "#fff", PINK, `<path class="n" d="M2.6 5v15.4M21.4 13v7.4"/><rect class="a" x="2.6" y="13" width="18.8" height="4.4" rx="1"/><rect class="b" x="4.4" y="9.4" width="5" height="3.6" rx="1.4"/><path class="c" d="M10.6 13V10.6a1 1 0 0 1 1-1h7.8a2 2 0 0 1 2 2V13z"/>`],
    sound: ["#fff", 0, 0, `<path class="a" d="M3.4 9h3.4l5-4.2v14.4l-5-4.2H3.4z"/><path class="n" d="M15.2 9a4.2 4.2 0 0 1 0 6M18 6.2a8.2 8.2 0 0 1 0 11.6" style="stroke-width:2.2"/>`],
    mute: ["#fff", RED, 0, `<path class="a" d="M3.4 9h3.4l5-4.2v14.4l-5-4.2H3.4z"/><path class="n" d="M15.4 9.2l5.6 5.6M21 9.2l-5.6 5.6" style="stroke:var(--ic-b,${RED});stroke-width:2.6"/>`],
    user: [PINK, "#ffd2b0", 0, `<circle class="b" cx="12" cy="8" r="4.4"/><path class="a" d="M3.6 21.2c0-4.8 3.8-8 8.4-8s8.4 3.2 8.4 8z"/>`],
    crown: [GOLD, RED, 0, `<path class="a" d="M3 7.6l4.4 4 4.6-6.4 4.6 6.4 4.4-4-1.6 11.2H4.6z"/><circle class="b" cx="12" cy="14.4" r="1.4"/><path class="h" d="M6 12.4l.9.8-.4 3.4H5.4z"/>`],
    box: [BROWN, "#e8b57d", 0, `<path class="a" d="M3 7.4L12 3l9 4.4v10.2L12 22l-9-4.4z"/><path class="b" d="M3 7.4L12 12l9-4.6L12 3z"/><path class="n" d="M12 12v10" /><path class="n" d="M7.4 5.2l9 4.6" style="opacity:.5;stroke-width:1.8"/>`],
    copter: [ORANGE, SKY, 0, `<path class="n" d="M3 4.6h16.4M11.2 4.6v2.8" style="stroke-width:2"/><path class="a" d="M14.6 11.2l6.2-1.6V6.8h1v5.8l-6.4 2.8z"/><path class="a" d="M11.2 7.2c3.6 0 6 2.2 6 5s-2.4 5-6 5H7.6c-3 0-5-1.6-5-3.8 0-3.4 3.6-6.2 8.6-6.2z"/><path class="b" d="M9.4 8.8v4H4.2c.4-2 2.4-3.6 5.2-4z"/><path class="n" d="M8 17.2v2.4M13 17.2v2.4M4.4 20.2h12.4" style="stroke-width:1.8"/>`],
    bus: [GOLD, SKY, INK, `<rect class="a" x="3.4" y="3" width="17.2" height="15.4" rx="3"/><rect class="b" x="5.4" y="5.6" width="13.2" height="5.4" rx="1"/><circle class="c" cx="7.6" cy="18.8" r="2"/><circle class="c" cx="16.4" cy="18.8" r="2"/><circle class="w" cx="6.8" cy="14.4" r="1" style="stroke:none"/><circle class="w" cx="17.2" cy="14.4" r="1" style="stroke:none"/>`],
    bank: [GREY, CREAM, 0, `<path class="a" d="M2.6 8.6L12 3l9.4 5.6z"/><path class="b" d="M5 10.4h2.6v7.4H5zM10.7 10.4h2.6v7.4h-2.6zM16.4 10.4H19v7.4h-2.6z"/><rect class="a" x="2.6" y="17.8" width="18.8" height="3.2" rx=".6"/>`],
    hospital: ["#fff", RED, 0, `<rect class="a" x="3" y="3" width="18" height="18" rx="4"/><path class="b" d="M10 6.6h4v3.4h3.4v4H14v3.4h-4V14H6.6v-4H10z"/>`],
    gavel: [BROWN, GOLD, 0, `<rect class="a" x="8.6" y="2.6" width="10" height="5.6" rx="1.4" transform="rotate(45 13.6 5.4)"/><path class="a" d="M10.6 11.4l-7 7a1.6 1.6 0 0 0 2.2 2.2l7-7z"/><rect class="b" x="12.6" y="18.8" width="9" height="2.6" rx="1"/>`],
    cart: [GREY, PINK, 0, `<path class="n" d="M2 3.6h2.6l2.6 11.6h11"/><path class="a" d="M5.8 6.2h15l-1.8 7H7.4z"/><circle class="b" cx="8.6" cy="19" r="1.8"/><circle class="b" cx="17" cy="19" r="1.8"/>`],
    tag: [GOLD, 0, 0, `<path class="a" d="M3 4.4V11l9.6 9.6c.6.6 1.6.6 2.2 0l5.8-5.8c.6-.6.6-1.6 0-2.2L11 3H4.4C3.6 3 3 3.6 3 4.4z"/><circle class="w" cx="7.6" cy="7.6" r="1.6"/>`],
    search: ["#fff", BLUE, 0, `<circle class="a" cx="10.4" cy="10.4" r="6.6"/><path class="n" d="M15.2 15.2l5.6 5.6" style="stroke-width:3.4"/><path class="h" d="M7 9.4a3.6 3.6 0 0 1 2.4-2.4l.4 1.2A2.4 2.4 0 0 0 8.2 9.8z"/>`],
    sparkle: [GOLD, 0, 0, `<path class="a" d="M12 2.4c.8 5 2 6.8 7.6 7.8-5.6 1-6.8 2.8-7.6 7.8-.8-5-2-6.8-7.6-7.8 5.6-1 6.8-2.8 7.6-7.8z"/><path class="a" d="M18.4 15.2c.4 2.2 1 3 3.2 3.4-2.2.4-2.8 1.2-3.2 3.4-.4-2.2-1-3-3.2-3.4 2.2-.4 2.8-1.2 3.2-3.4z"/>`],
    radio: [ORANGE, CREAM, 0, `<path class="n" d="M6 7.4l11-4.4" style="stroke-width:2"/><rect class="a" x="2.6" y="7.4" width="18.8" height="12.6" rx="2.4"/><circle class="b" cx="8.4" cy="13.6" r="3.4"/><path class="n" d="M14.4 11.4h4.4M14.4 14.4h4.4M14.4 17.2h2.6" style="stroke-width:1.6"/>`],
    steer: [GREY, INK, 0, `<circle class="a" cx="12" cy="12" r="9.2"/><circle class="w" cx="12" cy="12" r="6.2"/><path class="a" d="M5.8 10.6c2.2.6 4 .9 6.2.9s4-.3 6.2-.9l.4 2.4-4.6.8-1 4.6-2 0-1-4.6-4.6-.8z"/><circle class="c" cx="12" cy="12.4" r="1.6" style="stroke:none"/>`],
    talk: ["#fff", PINK, 0, `<path class="a" d="M12 3.4c5.2 0 9.2 3.2 9.2 7.4s-4 7.4-9.2 7.4c-.9 0-1.8-.1-2.6-.3L4.4 20.6l1.2-4.4C3.8 14.8 2.8 13 2.8 10.8c0-4.2 4-7.4 9.2-7.4z"/><circle class="b" cx="8.2" cy="10.8" r="1.2" style="stroke:none"/><circle class="b" cx="12" cy="10.8" r="1.2" style="stroke:none"/><circle class="b" cx="15.8" cy="10.8" r="1.2" style="stroke:none"/>`],
    sit: [BROWN, PINK, 0, `<path class="n" d="M6.4 3.4v17.4M17.6 13.4v7.4M6.4 20.8"/><rect class="b" x="5" y="11" width="14" height="3.6" rx="1"/><rect class="a" x="5" y="3" width="3" height="10" rx="1"/>`],
    paw: [BROWN, 0, 0, `<path class="a" d="M12 12.4c3.2 0 5.6 3 5.6 5.4 0 2.4-2.2 2.6-3.2 2.2-1-.4-1.6-.6-2.4-.6s-1.4.2-2.4.6c-1 .4-3.2.2-3.2-2.2 0-2.4 2.4-5.4 5.6-5.4z"/><ellipse class="a" cx="5" cy="10.2" rx="1.9" ry="2.4"/><ellipse class="a" cx="9.2" cy="5.8" rx="2" ry="2.6"/><ellipse class="a" cx="14.8" cy="5.8" rx="2" ry="2.6"/><ellipse class="a" cx="19" cy="10.2" rx="1.9" ry="2.4"/>`],
    dance: [PURPLE, PINK, 0, `<path class="n" d="M8.4 16.6V4.4L17 2.6v11.6" style="stroke-width:2"/><ellipse class="b" cx="6.2" cy="16.8" rx="2.8" ry="2.2"/><ellipse class="a" cx="14.8" cy="14.4" rx="2.8" ry="2.2"/><path class="n" d="M18.6 18.4l2 1.2M2.6 7.6l2.2.6M19.6 6.4l1.8-1" style="stroke-width:1.8"/>`],
    knock: [CREAM, BROWN, 0, `<path class="b" d="M13.8 2.6h6.6v18.8h-6.6z"/><path class="a" d="M4.4 10.4a2 2 0 0 1 2-2h5.8a2 2 0 0 1 2 2v4.8a3.6 3.6 0 0 1-3.6 3.6H8a3.6 3.6 0 0 1-3.6-3.6z"/><path class="n" d="M7.2 8.4v4M10 8.4v4M2.6 6.2l1.4 1.4M5.2 4.2l.6 2" style="stroke-width:1.6"/>`],
    take: [CREAM, GOLD, 0, `<circle class="b" cx="15.6" cy="6.4" r="3.8"/><path class="a" d="M3 13.6l3.2-2.6c1-.8 2.4-.8 3.4 0l2 1.6h5.2a1.6 1.6 0 0 1 0 3.2h-4.6l5.2.2 3.2-2.4a1.6 1.6 0 0 1 2 2.4l-4 3.6a3 3 0 0 1-2 .8H8.2L5.4 21.6z"/>`],
    give: [PINK, GOLD, CREAM, `<rect class="a" x="10.2" y="3" width="8.4" height="7.4" rx="1"/><path class="b" d="M13.6 3h1.6v7.4h-1.6z" style="stroke:none"/><path class="c" d="M3 13.6l3.2-2.6c1-.8 2.4-.8 3.4 0l2 1.6h5.2a1.6 1.6 0 0 1 0 3.2h-4.6l5.2.2 3.2-2.4a1.6 1.6 0 0 1 2 2.4l-4 3.6a3 3 0 0 1-2 .8H8.2L5.4 21.6z"/>`],
    open: [BROWN, GOLD, "#fff3b0", `<path class="c" d="M5 21V3.4h14V21z" style="stroke:none;opacity:.9"/><path class="a" d="M5 21V3.4l8.4 1.8v17.4z"/><circle class="b" cx="11" cy="13.4" r="1.1"/><path class="n" d="M5 3.4h14V21M2.6 21h18.8"/>`],
    walk: [PINK, PURPLE, "#ffd2b0", `<path class="n" d="M10.6 9.8l-3 3.6M14.8 9.6l2.8 3.2" style="stroke-width:4.2"/><path class="n" d="M10.6 9.8l-3 3.6M14.8 9.6l2.8 3.2" style="stroke:var(--ic-c,#ffd2b0);stroke-width:2"/><path class="n" d="M11.2 15l-1.6 5.8M14.2 15l1.8 5.6" style="stroke-width:4.6"/><path class="n" d="M11.2 15l-1.6 5.8M14.2 15l1.8 5.6" style="stroke:var(--ic-b,${PURPLE});stroke-width:2.4"/><path class="a" d="M10.6 8h4.2l2.4 8H8.2z"/><circle class="c" cx="12.8" cy="4.8" r="2.8"/><path style="fill:#6b3b22" d="M10 4.8a2.8 2.8 0 0 1 5.6-.2c-1.2.2-2.4-.4-3-1.2-.6.8-1.4 1.4-2.6 1.4z"/>`],
    roll: [PINK, PURPLE, 0, `<circle class="a" cx="12" cy="13" r="6.4"/><path class="n" d="M12 13a3.2 3.2 0 1 1 3.2-3.2" style="opacity:.55"/><path class="n" d="M3.6 6.4a10 10 0 0 1 14-2.6" style="stroke-width:2.2"/><path class="n" d="M15.4 1.8l2.4 2-2.4 2.4" style="stroke-width:2.2"/>`],
    jump: [PINK, 0, 0, `<path class="a" d="M12 2.6l7.4 8h-4.2v6.6H8.8v-6.6H4.6z"/><path class="n" d="M6 21h12" style="stroke-width:2.4;opacity:.6"/>`],
    up: ["#fff", 0, 0, `<path class="n" d="M5 15l7-7 7 7" style="stroke-width:3.2"/>`],
    down: ["#fff", 0, 0, `<path class="n" d="M5 9l7 7 7-7" style="stroke-width:3.2"/>`],
    next: ["#fff", 0, 0, `<path class="n" d="M9.4 5l7 7-7 7" style="stroke-width:3.2"/>`],
    dot: ["#fff", 0, 0, `<circle class="a" cx="12" cy="12" r="4.4"/>`],
    tree: [GREEN, BROWN, 0, `<rect class="b" x="10.4" y="14.4" width="3.2" height="6.8" rx=".6"/><path class="a" d="M12 2.4c3.6 0 6.4 2.6 6.4 6 2 .8 2.8 2.4 2.4 4.2-.6 2.2-2.6 2.8-4.6 2.4H7.8c-2 .4-4-.2-4.6-2.4-.4-1.8.4-3.4 2.4-4.2 0-3.4 2.8-6 6.4-6z"/><path class="h" d="M8 7.6a4.4 4.4 0 0 1 3-3.2l.4 1.2a3.2 3.2 0 0 0-2.2 2.4z"/>`],
    umbrella: [PINK, 0, 0, `<path class="a" d="M2.4 12.4a9.6 9.6 0 0 1 19.2 0c-1.6-1.2-3.2-1.2-4.8 0-1.6-1.2-3.2-1.2-4.8 0-1.6-1.2-3.2-1.2-4.8 0-1.6-1.2-3.2-1.2-4.8 0z"/><path class="n" d="M12 12.4v6.4a2 2 0 0 1-4 0" style="stroke-width:2.2"/>`],
    online: [GREEN, 0, 0, `<path class="n" d="M2.6 9.2a13.4 13.4 0 0 1 18.8 0M5.8 12.6a8.8 8.8 0 0 1 12.4 0M9 16a4.2 4.2 0 0 1 6 0" style="stroke:var(--ic-a,${GREEN});stroke-width:2.6"/><circle class="a" cx="12" cy="19.2" r="1.8"/>`],
    cup: [CREAM, RED, 0, `<path class="a" d="M5 6.4h14l-1.6 14.4H6.6z"/><path class="b" d="M5.6 11.2h12.8l-.6 5H6.2z" style="stroke:none"/><path class="n" d="M4.2 6.4h15.6M12.6 6.4l2-4" style="stroke-width:2"/>`],
    bowling: [PURPLE, "#fff", RED, `<path class="b" d="M18.4 2.6c1.2 0 1.8 1 1.6 2.4-.2 1-.8 1.6-.8 2.4 0 1.2 1.8 2.6 1.8 6s-1 6.6-2.6 6.6-2.6-3.2-2.6-6.6 1.8-4.8 1.8-6c0-.8-.6-1.4-.8-2.4-.2-1.4.4-2.4 1.6-2.4z"/><path class="c" d="M17.2 7.2h2.4" style="stroke:var(--ic-c,${RED});stroke-width:1.6"/><circle class="a" cx="9" cy="14" r="7"/><circle class="k" cx="7" cy="11.4" r="1" style="stroke:none"/><circle class="k" cx="10" cy="10.6" r="1" style="stroke:none"/><circle class="k" cx="9.4" cy="13.6" r="1" style="stroke:none"/>`],
    hat: [INK, "#5a4660", 0, `<ellipse class="a" cx="12" cy="17" rx="10" ry="3.2"/><path class="a" d="M6.4 16.4V8.6C6.4 6 8.8 4.4 12 4.4s5.6 1.6 5.6 4.2v7.8"/><path class="b" d="M6.4 13.4h11.2v2.2H6.4z" style="stroke:none"/>`],
    cop: [BLUE, GOLD, "#ffd2b0", `<circle class="c" cx="12" cy="12" r="6"/><path class="a" d="M4.6 9.6c0-3.6 3.2-6.4 7.4-6.4s7.4 2.8 7.4 6.4z"/><rect class="k" x="4" y="9" width="16" height="2.2" rx="1"/><path class="b" d="M12 4.4l1 1.6 1.8.2-1.3 1.3.3 1.8-1.8-.8-1.8.8.3-1.8-1.3-1.3 1.8-.2z" style="stroke-width:1"/><path class="a" d="M5 21.4c0-3 3.2-4.6 7-4.6s7 1.6 7 4.6z"/>`],
    skip: ["#fff", 0, 0, `<path class="a" d="M3.6 5.4c0-.8.9-1.2 1.5-.8l7.2 5.6c.5.4.5 1.2 0 1.6l-7.2 5.6c-.6.4-1.5 0-1.5-.8zM11.4 5.4c0-.8.9-1.2 1.5-.8l7.2 5.6c.5.4.5 1.2 0 1.6l-7.2 5.6c-.6.4-1.5 0-1.5-.8z"/>`],
    stuck: [ORANGE, 0, 0, `<circle class="a" cx="12" cy="12" r="9.2"/><circle class="w" cx="12" cy="12" r="4.2"/><path class="w" d="M9.6 3.2h4.8l-1 5h-2.8zM9.6 20.8h4.8l-1-5h-2.8zM3.2 9.6v4.8l5-1v-2.8zM20.8 9.6v4.8l-5-1v-2.8z"/>`],
    nitro: [BLUE, SKY, ORANGE, `<path class="c" d="M2.6 12l4-3v6z"/><rect class="a" x="6.4" y="7.4" width="13" height="9.2" rx="4.6"/><rect class="b" x="9" y="9.6" width="5" height="4.8" rx="1.2" style="stroke:none"/><path class="h" d="M9 8.8h7v1H9z"/>`],
    rocket: ["#fff", RED, ORANGE, `<path class="c" d="M7.4 16.6l-3 4.4 4.4-3z"/><path class="b" d="M8.4 11.4l-4 .8-1.4 3.4 4-1zM12.6 15.6l-.8 4-3.4 1.4 1-4z"/><path class="a" d="M8 16l-.8-.8C9 9.4 13.4 4 20.6 3.4 20 10.6 14.6 15 8.8 16.8z"/><circle class="b" cx="15" cy="9" r="2"/>`],
    pepper: [RED, GREEN, 0, `<path class="b" d="M15.6 6.6c.2-1.8 1.4-3.2 3.4-3.8l.6 1.4c-1.4.4-2.2 1.4-2.4 2.8z"/><path class="a" d="M14 6.4c2.6-.6 5 1.4 4.6 4.4C18 16 12 20.6 4.2 21.2c-.8 0-1-.8-.4-1.2 5-2.4 7.2-6.2 7.8-10.6.2-1.6 1-2.6 2.4-3z"/><path class="h" d="M13 9c.6-.8 1.4-1.2 2.2-1.2l-.4 1.2c-.6.2-1 .6-1.2 1z"/>`],
    unlock: [GOLD, GREY, 0, `<path class="n" d="M7.6 10.4V7.6a4.4 4.4 0 0 1 8.6-1.4" style="stroke-width:2.4"/><rect class="a" x="4.6" y="10.4" width="14.8" height="10.8" rx="2.4"/><path class="k" d="M12 14.4v2.8" style="stroke-width:2.4"/>`],
    smile: [GOLD, 0, 0, `<circle class="a" cx="12" cy="12" r="9.2"/><circle class="k" cx="9" cy="10" r="1.3" style="stroke:none"/><circle class="k" cx="15" cy="10" r="1.3" style="stroke:none"/><path class="n" d="M7.8 13.6c1 2 2.4 3 4.2 3s3.2-1 4.2-3" style="stroke-width:2"/><path class="h" d="M6 9a6.6 6.6 0 0 1 3-3.4l.5 1.1A5.4 5.4 0 0 0 7.2 9.4z"/>`],
    banana: [GOLD, BROWN, 0, `<path class="a" d="M4 13.6c3.4 3.2 9.6 3 13.4-1.4 1.6-2 2.4-4.4 2.4-7l1.4-.8-1-1.6-2 .6C18 8.6 15 12 10.6 12.4c-2.4.2-4.6-.2-6.2-1-.8-.4-1.2 1.6-.4 2.2z"/><path class="b" d="M19.8 4.6l1.4-.8-1-1.6-1.4.4z"/><path class="n" d="M6 14.6c4 1.6 8.6.4 11.2-2.8" style="opacity:.45"/>`],
    swap: ["#fff", 0, 0, `<path class="n" d="M5 9a7.4 7.4 0 0 1 12.8-2.6M19 15a7.4 7.4 0 0 1-12.8 2.6" style="stroke-width:2.6"/><path class="n" d="M18.4 3v3.8h-3.8M5.6 21v-3.8h3.8" style="stroke-width:2.6"/>`],
    road: ["#6b6070", "#fff", 0, `<path class="a" d="M8.4 2.8h7.2L21 21.2H3z"/><path class="n" d="M12 4.6v2.6M12 10v3M12 16v4" style="stroke:#fff;stroke-width:2"/>`],
    shoe: [PINK, "#fff", 0, `<path class="a" d="M2.6 16.4V9.6c0-1 .8-1.6 1.8-1.2l3.4 1.4c1 .4 2 0 2.6-.8l1-1.4 2.8 3.6c.8 1 2 1.6 3.2 1.8l2.4.4c1.4.2 2.4 1.4 2.4 2.8v.2z"/><path class="b" d="M2.6 16.4h19v2.2c0 .8-.6 1.4-1.4 1.4H4a1.4 1.4 0 0 1-1.4-1.4z"/><path class="n" d="M10.6 10.6l1.8 1M12.4 9.4l1.8 1" style="stroke-width:1.4"/>`],
    city: [BLUE, SKY, GOLD, `<rect class="a" x="3" y="9" width="6.6" height="12.2" rx=".6"/><rect class="b" x="9.6" y="3" width="6.4" height="18.2" rx=".6"/><rect class="a" x="16" y="11.4" width="5" height="9.8" rx=".6"/><path class="c" d="M11.6 6h2.4M11.6 9.4h2.4M11.6 12.8h2.4M5 12h2.4M5 15.4h2.4" style="stroke-width:1.6"/>`],
    palette: [CREAM, RED, BLUE, `<path class="a" d="M12 2.8c5.4 0 9.6 3.8 9.6 8.4 0 3-2.2 4.6-4.6 4.6h-1.6c-1.2 0-1.8 1.2-1.2 2.2.8 1.4-.2 3.2-2.2 3.2C6.6 21.2 2.4 17 2.4 11.8 2.4 6.8 6.6 2.8 12 2.8z"/><circle class="b" cx="7.4" cy="11" r="1.6"/><circle class="c" cx="10.4" cy="6.8" r="1.6"/><circle class="g" cx="15.4" cy="7.2" r="1.6"/><circle class="k" cx="17.6" cy="11.2" r="1.4" style="fill:#43c463"/>`],
    news: ["#fff", GREY, 0, `<path class="b" d="M18 6.4h2.6v12.2a2.2 2.2 0 0 1-4.4 0V6.4z"/><path class="a" d="M3.4 4h14.6v14.6c0 1.2.6 2.2 1.6 2.6H5.6a2.2 2.2 0 0 1-2.2-2.2z"/><rect class="b" x="6" y="7" width="5" height="4.4" rx=".4"/><path class="n" d="M13 7.6h2.4M13 10.4h2.4M6 14.2h9.4M6 17h9.4" style="stroke-width:1.6"/>`],
    tv: [INK, SKY, 0, `<path class="n" d="M8.4 2.6l3.6 3.4 3.6-3.4" style="stroke-width:1.8"/><rect class="a" x="2.4" y="6" width="19.2" height="13.4" rx="2.6"/><rect class="b" x="4.6" y="8.2" width="14.8" height="9" rx="1.2" style="stroke:none"/><path class="n" d="M8 21.4h8"/><path class="h" d="M6 9.4h3.2L6 12.2z"/>`],
    pad: [PURPLE, "#fff", 0, `<path class="a" d="M7.2 6.4h9.6c2.6 0 4.2 1.8 4.8 4.4l1 5c.4 2.2-1 3.8-2.8 3.8-1.4 0-2.2-.8-2.8-2l-.8-1.6H7.8L7 17.6c-.6 1.2-1.4 2-2.8 2-1.8 0-3.2-1.6-2.8-3.8l1-5c.6-2.6 2.2-4.4 4.8-4.4z"/><path class="n" d="M7.4 9.6v4M5.4 11.6h4" style="stroke:#fff;stroke-width:1.8"/><circle class="b" cx="16" cy="10.4" r="1.1" style="stroke:none"/><circle class="b" cx="18" cy="12.6" r="1.1" style="stroke:none"/>`],
    scroll: [CREAM, BROWN, 0, `<path class="a" d="M6.4 3.4h12a2.2 2.2 0 0 1 2.2 2.2v.6h-3v12.4a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2v-1.2h3z"/><path class="b" d="M3.4 17.4h9v1.2a2.2 2.2 0 0 0 2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2z"/><path class="n" d="M9 8h5.6M9 11.2h5.6M9 14.4h3.6" style="stroke-width:1.6"/>`],
    broom: [GOLD, BROWN, 0, `<path class="n" d="M19.8 3l-7 8.4" style="stroke:${INK};stroke-width:4.4"/><path class="n" d="M19.8 3l-7 8.4" style="stroke:var(--ic-b,${BROWN});stroke-width:2.2"/><path class="a" d="M11.4 10.2l3.6 3c-.6 3.6-3 6.6-6.4 8.2-1.8.8-4.6.4-6-.8 1.6-.6 2.6-1.6 3-2.8-1 .2-2 0-2.8-.6 3.4-1 6.2-3.6 8.6-7z"/><path class="n" d="M7.4 16.2l2.4 1.8M9.2 13.8l2.6 2" style="stroke-width:1.4;opacity:.5"/>`],
    text: ["#fff", PINK, 0, `<rect class="a" x="2.6" y="3.6" width="18.8" height="16.8" rx="3.4"/><path class="n" d="M6 16.6l3.2-9.2h.4l3.2 9.2M7.2 13.6h4.6M15.4 11.4a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zm2.2 0v5.2" style="stroke:var(--ic-b,${PINK});stroke-width:2"/>`],
    parking: [BLUE, "#fff", 0, `<rect class="a" x="3" y="3" width="18" height="18" rx="4.4"/><path class="n" d="M9.2 17V7.4h3.6a3.1 3.1 0 0 1 0 6.2H9.2" style="stroke:var(--ic-b,#fff);stroke-width:2.8"/>`],
    dress: [PINK, GOLD, 0, `<path class="a" d="M9.2 2.8h5.6l-.6 4 1.4 1.6-.6 2.2 5 9.8c-2.4 1-5 1.4-8 1.4s-5.6-.4-8-1.4l5-9.8-.6-2.2 1.4-1.6z"/><path class="b" d="M9.4 10.6h5.2" style="stroke-width:2"/><path class="h" d="M8 15.6l1.6-3.4h1l-1.2 3.6z"/>`],
    candle: [CREAM, GOLD, ORANGE, `<path class="c" d="M12 2.4c1.4 1.8 2.2 3 2.2 4.2a2.2 2.2 0 0 1-4.4 0c0-1.2.8-2.4 2.2-4.2z"/><path class="b" d="M12 4.8c.6.8 1 1.4 1 2a1 1 0 0 1-2 0c0-.6.4-1.2 1-2z" style="stroke:none"/><rect class="a" x="9" y="9.6" width="6" height="11.6" rx="1"/><path class="h" d="M10.2 11h1.2v8.4h-1.2z"/>`],
    drop: [BLUE, 0, 0, `<path class="a" d="M12 2.6c3.6 4.6 6.4 8 6.4 11.6a6.4 6.4 0 0 1-12.8 0c0-3.6 2.8-7 6.4-11.6z"/><path class="h" d="M8.6 13.8c0-1.4.6-2.8 1.6-4.2l.8.6c-.8 1.2-1.2 2.4-1.2 3.6z"/>`],
    snow: ["#bfe6ff", BLUE, 0, `<circle class="a" cx="12" cy="12" r="9.4"/><path class="n" d="M12 5.4v13.2M6.3 8.7l11.4 6.6M17.7 8.7L6.3 15.3" style="stroke:var(--ic-b,${BLUE});stroke-width:2"/><path class="h" d="M6.6 7.4c1-1.4 2.2-2.2 3.6-2.6l.3 1.2c-1.2.4-2.1 1-2.9 2z"/>`],
    crane: [GOLD, GREY, RED, `<path class="a" d="M6 21.4V5.2l3.6-2.6 11.6 3.6v2.4H10v12.8z"/><path class="n" d="M6 9.4l4-3.6M6 13.6l4-3.4M6 17.8l4-3.4M18 8.6v4.6" style="stroke-width:1.4"/><rect class="c" x="15.4" y="13.2" width="5.4" height="4" rx=".8"/><path class="b" d="M3.4 21.6v-2.2h9.2v2.2z"/>`],
    stamp: [RED, BROWN, 0, `<path class="b" d="M9.4 13.4c.6-2-1.4-4-1.4-6.4a4 4 0 0 1 8 0c0 2.4-2 4.4-1.4 6.4z"/><rect class="a" x="4.4" y="13.2" width="15.2" height="4.4" rx="1.4"/><path class="n" d="M5 21h14" style="stroke-width:2"/><path class="h" d="M9.8 6.4c.2-1 .8-1.6 1.6-1.8l.3 1c-.5.2-.8.6-1 1.2z"/>`],
    stop: [RED, "#fff", 0, `<path class="a" d="M8.2 2.6h7.6l5.6 5.6v7.6l-5.6 5.6H8.2l-5.6-5.6V8.2z"/><path class="n" d="M7.6 12h8.8" style="stroke:var(--ic-b,#fff);stroke-width:3"/>`],
    boom: [GOLD, ORANGE, 0, `<path class="b" d="M12 1.8l2 5.2 5.4-2.4-2.2 5.4 5 2-5 2 2.2 5.4-5.4-2.4-2 5.2-2-5.2-5.4 2.4 2.2-5.4-5-2 5-2-2.2-5.4L10 7z"/><path class="a" d="M12 6.6l1.2 3 3.2-1.4-1.4 3.2 3 1.2-3 1.2 1.4 3.2-3.2-1.4-1.2 3-1.2-3-3.2 1.4 1.4-3.2-3-1.2 3-1.2-1.4-3.2 3.2 1.4z" style="stroke:none"/>`],
    bulb: [GOLD, GREY, 0, `<path class="a" d="M12 2.6a6.4 6.4 0 0 1 3.8 11.6c-.8.6-1.2 1.4-1.2 2.4H9.4c0-1-.4-1.8-1.2-2.4A6.4 6.4 0 0 1 12 2.6z"/><rect class="b" x="9.2" y="16.6" width="5.6" height="4.4" rx="1.2"/><path class="h" d="M8.4 8a3.8 3.8 0 0 1 2.4-2.6l.4 1.2a2.6 2.6 0 0 0-1.6 1.8z"/>`],
    icecream: [PINK, "#e8b57d", CREAM, `<path class="b" d="M7.4 11.4h9.2L12 21.6z"/><path class="n" d="M9 13.6l4.6 3.6M15 13.6l-4.6 3.6" style="stroke-width:1.2;opacity:.5"/><circle class="c" cx="9.4" cy="9" r="3.4"/><circle class="a" cx="14.6" cy="9" r="3.4"/><circle class="a" cx="12" cy="5.6" r="3.2"/><path class="h" d="M10.6 4.6a1.8 1.8 0 0 1 1.4-1l.2.9a1 1 0 0 0-.8.6z"/>`],
    trash: [GREY, "#9c93a6", 0, `<path class="a" d="M5.6 7.4h12.8l-1.2 13.4a1.6 1.6 0 0 1-1.6 1.4H8.4a1.6 1.6 0 0 1-1.6-1.4z"/><path class="n" d="M9.6 10.6v8.4M14.4 10.6v8.4" style="stroke-width:1.6;opacity:.6"/><rect class="b" x="3.6" y="4.6" width="16.8" height="3" rx="1.4"/><path class="n" d="M9.6 4.6V3.4h4.8v1.2" style="stroke-width:1.8"/><path class="h" d="M7.6 9.2h1.2l.6 9h-1z"/>`],
    save: [BLUE, "#fff", GREY, `<path class="a" d="M3.4 5a1.6 1.6 0 0 1 1.6-1.6h11.4l4.2 4.2V19a1.6 1.6 0 0 1-1.6 1.6H5A1.6 1.6 0 0 1 3.4 19z"/><rect class="b" x="7" y="3.4" width="8.4" height="5.6" rx=".8"/><rect class="c" x="12.2" y="4.4" width="2" height="3.4" style="stroke:none"/><rect class="b" x="6.4" y="12.6" width="11.2" height="8" rx="1"/><path class="n" d="M8.6 15.4h6.8M8.6 18h4.6" style="stroke-width:1.3;opacity:.45"/>`],
    minus: ["#fff", 0, 0, `<path class="n" d="M5 12h14" style="stroke-width:3.2"/>`],
    ball: [ORANGE, 0, 0, `<circle class="a" cx="12" cy="12" r="9"/><path class="n" d="M3 12h18M12 3v18M5.6 5.6c2.6 2.4 2.6 10.4 0 12.8M18.4 5.6c-2.6 2.4-2.6 10.4 0 12.8" style="stroke-width:1.5"/><path class="h" d="M6.4 8.2a7 7 0 0 1 2.2-2.6l.6 1a5.8 5.8 0 0 0-1.8 2.2z"/>`],
    shades: [INK, PINK, 0, `<path class="n" d="M2.4 9.4h19.2" style="stroke-width:2"/><path class="a" d="M3.4 9.4h7.2v2.6a3.6 3.6 0 0 1-7.2 0z"/><path class="a" d="M13.4 9.4h7.2v2.6a3.6 3.6 0 0 1-7.2 0z"/><path class="h" d="M4.8 10.8h1.6l-.8 2.4H4.6z" style="opacity:.8"/><path class="h" d="M14.8 10.8h1.6l-.8 2.4h-1z" style="opacity:.8"/>`],
    sock: [PINK, "#fff", 0, `<path class="a" d="M8.4 2.6h7.4v9.6l-5.8 6.6a3.4 3.4 0 0 1-5.2-4.4l3.6-4.2z"/><path class="b" d="M8.4 2.6h7.4v3.2H8.4z"/><path class="n" d="M8.4 8.4h7.4" style="stroke-width:1.4;opacity:.5"/><path class="h" d="M9.6 9.6h1.2v2.4l-1.4 1.6-.6-.6 .8-1z"/>`],
    fish: ["#4aa8ff", "#2b78c9", 0, `<path class="a" d="M2.8 12c2.4-3.8 5.8-5.6 9.4-5.6 3.4 0 6 1.8 7.6 4.2l2.6-2.4v7.6l-2.6-2.4c-1.6 2.4-4.2 4.2-7.6 4.2-3.6 0-7-1.8-9.4-5.6z"/><path class="b" d="M10 6.8c1-1.6 2.6-2.4 4.4-2.2l-.8 2.4z"/><circle class="k" cx="7.4" cy="11" r="1.1" style="stroke:none"/><path class="n" d="M12.4 9.2c.8 1.8.8 3.8 0 5.6" style="stroke-width:1.4;opacity:.55"/><path class="h" d="M5.6 9.8a7 7 0 0 1 2.6-1.8l.4 1a6 6 0 0 0-2.2 1.6z"/>`],
    duck: [GOLD, ORANGE, 0, `<path class="a" d="M4 13.6c0 4 3.4 6.8 8.4 6.8s8.6-2.6 8.6-7c0-1.8-1.4-2.4-2.8-1.6l-2.8 1.4a5.2 5.2 0 1 0-8.2-2.6c-1.6.2-3.2 1.2-3.2 3z"/><path class="b" d="M14.8 6.6l4-1-.4 2.6z"/><circle class="k" cx="12.6" cy="6.4" r="1" style="stroke:none"/><path class="n" d="M8 14.6c1.6 1.8 4 2.2 6.4 1.2" style="stroke-width:1.4;opacity:.6"/><path class="h" d="M9.8 5.2a3 3 0 0 1 1.6-1.4l.4 1a1.8 1.8 0 0 0-1 .8z"/>`],
    window: [SKY, CREAM, 0, `<rect class="b" x="3.4" y="2.6" width="17.2" height="18.8" rx="1.6"/><rect class="a" x="5.6" y="4.8" width="12.8" height="14.4" rx=".6"/><path class="n" d="M12 4.8v14.4M5.6 12h12.8" style="stroke-width:2"/><path class="w" d="M6.8 6.2l3-.2-3 4z" style="stroke:none;opacity:.8"/><path class="n" d="M2.4 21.4h19.2" style="stroke-width:2"/>`],
    scissors: [GREY, PINK, 0, `<path class="a" d="M8 9.6L19.4 3.4l.6 1L10 11.6zM8 14.4l11.4 6.2.6-1L10 12.4z"/><circle class="b" cx="6" cy="7.4" r="3.2"/><circle class="b" cx="6" cy="16.6" r="3.2"/><circle class="w" cx="6" cy="7.4" r="1.3"/><circle class="w" cx="6" cy="16.6" r="1.3"/><circle class="k" cx="10.8" cy="12" r="1" style="stroke:none"/>`],
    sign: [CREAM, BROWN, PINK, `<path class="b" d="M11 12.6h2v9h-2z"/><rect class="a" x="2.6" y="2.8" width="18.8" height="10.8" rx="1.6"/><path class="n" d="M6 6.8h12M6 9.8h8" style="stroke:var(--ic-c,${PINK});stroke-width:2"/>`],
    tractor: [GREEN, GREY, GOLD, `<path class="a" d="M3.4 15.4V10h6.4l1.2-5h5.2l.8 6.6 3.6.8v3z"/><rect class="w" x="12" y="6.4" width="3.2" height="3.6" rx=".4"/><circle class="b" cx="7.4" cy="16.6" r="4.2"/><circle class="c" cx="7.4" cy="16.6" r="1.6"/><circle class="b" cx="18" cy="18" r="2.8"/><circle class="c" cx="18" cy="18" r="1"/><path class="n" d="M5.2 10V6.6" style="stroke-width:1.8"/>`],
    knish: ["#e8a64a", "#c9782e", 0, `<path class="a" d="M3.4 13.2c0-4.4 3.8-7.6 8.6-7.6s8.6 3.2 8.6 7.6c0 3.4-3.8 5.8-8.6 5.8s-8.6-2.4-8.6-5.8z"/><path class="n" d="M7.2 12.4c1.4-1.6 3-2.4 4.8-2.4s3.4.8 4.8 2.4" style="stroke-width:1.5;opacity:.55"/><path class="b" d="M10.4 11.6c.6-.4 1-.6 1.6-.6s1 .2 1.6.6c-.4.8-.9 1.2-1.6 1.2s-1.2-.4-1.6-1.2z" style="stroke:none"/><path class="h" d="M6 10.6a6.6 6.6 0 0 1 3.4-2.6l.4 1.1a5.4 5.4 0 0 0-2.8 2.2z"/>`],
    // 🥯 a bagel (the neighbourhood group chat — features/react): a golden ring, a hole, sesame seeds
    bagel: ["#e0a24a", "#fff3d6", 0, `<ellipse class="a" cx="12" cy="13" rx="9" ry="7"/><ellipse class="b" cx="12" cy="13" rx="2.8" ry="1.9"/><path class="n" d="M5.6 11.4c1.6-2.4 3.8-3.4 6.4-3.4s4.8 1 6.4 3.4" style="stroke-width:1.4;opacity:.5"/><path class="h" d="M8 9.6l.8-.3M11.4 8.4l.9.1M15.2 9.2l.8.4M7 13.6l.6.5M16.6 13.2l.7-.4M10 17.4l.8.2M14 17.6l.8-.3" style="stroke:#fff3d6;stroke-width:1.2;stroke-linecap:round"/>`],
    lollipop: [PINK, CREAM, 0, `<path class="n" d="M12 13.6v8.4" style="stroke:var(--ic-b,${CREAM});stroke-width:2.6"/><path class="n" d="M12 13.6v8.4" style="stroke-width:1"/><circle class="a" cx="12" cy="8.4" r="6.4"/><circle class="n" cx="12" cy="8.4" r="3.9" style="stroke:#fff;stroke-width:1.5;fill:none"/><circle class="n" cx="12" cy="8.4" r="1.5" style="stroke:#fff;stroke-width:1.5;fill:none"/>`],
    swim: [BLUE, PINK, 0, `<path class="a" d="M2.6 16.4c1.6-1.4 3.2-1.4 4.8 0s3.2 1.4 4.8 0 3.2-1.4 4.8 0 3.2 1.4 4.4 0v4.4H2.6z"/><path class="n" d="M2.6 20.2c1.6-1.4 3.2-1.4 4.8 0s3.2 1.4 4.8 0 3.2-1.4 4.8 0 3.2 1.4 4.4 0" style="stroke:#fff;stroke-width:1.4;opacity:.8"/><circle class="b" cx="15.6" cy="7.4" r="3"/><path class="b" d="M4.4 13.2l5.4-4.6 4 2.6 3.8.6-1.4 2.4-3.6-.6-3-1.8-3.2 2.8z"/>`],
    swirl: [PURPLE, 0, 0, `<path class="n" d="M13.2 12A1.5 1.5 0 0 0 10.2 12A3 3 0 0 0 16.2 12A4.5 4.5 0 0 0 7.2 12A6 6 0 0 0 19.2 12" style="stroke:var(--ic-a,${PURPLE});stroke-width:2.8"/>`],
    polish: [PINK, GREY, 0, `<rect class="b" x="9.6" y="2.6" width="4.8" height="7" rx="1"/><path class="a" d="M6.6 13a3.4 3.4 0 0 1 3.4-3.4h4a3.4 3.4 0 0 1 3.4 3.4v6.4a2 2 0 0 1-2 2H8.6a2 2 0 0 1-2-2z"/><path class="h" d="M8.6 12.6h1.4v6.4H8.6z"/>`],
    // ── features/market's counters (Glatt Mahal: the deli, the sushi bar, the front) ──
    sandwich: ["#e8b86a", "#d84a3a", "#6cc04a", `<path class="a" d="M3 11.4c0-3.8 4-6.6 9-6.6s9 2.8 9 6.6V18a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 18z"/><path class="c" d="M3.8 11.6c1.4.9 2.8.9 4.1 0s2.8-.9 4.1 0 2.8.9 4.1 0 2.8-.9 4.1 0v1.8H3.8z" style="stroke:none"/><path class="b" d="M3.8 13.4h16.4v2.6H3.8z" style="stroke:none"/><path class="n" d="M3.4 16h17.2" style="stroke-width:1.1;opacity:.55"/><path class="n" d="M7.4 8.2l1-.6M11.4 7h1.2M15.6 7.8l1 .6" style="stroke:#fff3dc;stroke-width:1.3"/>`],
    sushi: ["#ff8a5c", "#34463d", "#fff", `<circle class="b" cx="8" cy="12.4" r="5.6"/><circle class="c" cx="8" cy="12.4" r="3.6" style="stroke:none"/><circle class="a" cx="8" cy="12.4" r="1.6" style="stroke:none"/><ellipse class="c" cx="16.6" cy="15.4" rx="4.8" ry="2.8"/><path class="a" d="M11.8 13.4c1.6-2.4 4-3.4 6.4-3.2 1.4.1 2.6.9 3 2-.9 1.4-3.4 2.4-6.4 2.4-1.2 0-2.2-.4-3-1.2z"/><path class="n" d="M15.2 11.2l.6 2.2M18.2 10.6l.4 2.4" style="stroke:#fff;stroke-width:1;opacity:.75"/>`],
    pot: ["#c0503a", GREY, 0, `<path class="n" d="M4 12.4H2.6M20 12.4h1.4" style="stroke-width:2.2"/><path class="a" d="M4 10.2h16v6.2a3.6 3.6 0 0 1-3.6 3.6H7.6A3.6 3.6 0 0 1 4 16.4z"/><path class="b" d="M3 8.2h18v2.2H3z"/><rect class="b" x="10.4" y="5.8" width="3.2" height="2.4" rx="1"/><path class="h" d="M6 12h1.4v4H6z"/><path class="n" d="M7.6 2.6c-.8 1 .8 1.6 0 2.6M16.4 2.6c-.8 1 .8 1.6 0 2.6" style="stroke-width:1.4;opacity:.6"/>`],
    pickle: ["#7cb342", "#4e7d23", 0, `<path class="a" d="M6.8 19.8c-2.6-2.4-1.8-6.8 1.8-10.6s7.8-5.6 10-3.4c2.1 2.1 1 6.2-2.6 10s-6.8 6.4-9.2 4z"/><circle class="b" cx="10" cy="13" r=".9" style="stroke:none"/><circle class="b" cx="13.6" cy="10" r=".9" style="stroke:none"/><circle class="b" cx="12.6" cy="14.4" r=".9" style="stroke:none"/><circle class="b" cx="16.4" cy="11.6" r=".9" style="stroke:none"/><path class="h" d="M8 15.6c.4-1.6 1.4-3 2.8-4.4l.6.6c-1.3 1.3-2.1 2.6-2.4 4z"/>`],
    platter: ["#ff8a5c", "#4a4a52", "#fff", `<circle class="b" cx="12" cy="12.4" r="9.2"/><circle class="c" cx="12" cy="12.4" r="2.1" style="stroke:none"/><circle class="a" cx="12" cy="12.4" r=".95" style="stroke:none"/><circle class="c" cx="16.8" cy="12.4" r="2.1" style="stroke:none"/><circle class="a" cx="16.8" cy="12.4" r=".95" style="stroke:none"/><circle class="c" cx="14.4" cy="16.6" r="2.1" style="stroke:none"/><circle class="a" cx="14.4" cy="16.6" r=".95" style="stroke:none"/><circle class="c" cx="9.6" cy="16.6" r="2.1" style="stroke:none"/><circle class="a" cx="9.6" cy="16.6" r=".95" style="stroke:none"/><circle class="c" cx="7.2" cy="12.4" r="2.1" style="stroke:none"/><circle class="a" cx="7.2" cy="12.4" r=".95" style="stroke:none"/><circle class="c" cx="9.6" cy="8.2" r="2.1" style="stroke:none"/><circle class="a" cx="9.6" cy="8.2" r=".95" style="stroke:none"/><circle class="c" cx="14.4" cy="8.2" r="2.1" style="stroke:none"/><circle class="a" cx="14.4" cy="8.2" r=".95" style="stroke:none"/>`],
    jug: ["#f5f5f5", BROWN, BLUE, `<path class="n" d="M15.6 8.2h2.6v5.4h-2.6" style="stroke-width:1.8"/><path class="a" d="M5.6 9l2.4-3.6h5.6l2.4 3.6v10.4a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2z"/><path class="b" d="M6.8 12.8h9v6.4a1 1 0 0 1-1 1H7.8a1 1 0 0 1-1-1z" style="stroke:none"/><rect class="c" x="8.4" y="2.4" width="4.8" height="3" rx=".8"/><path class="h" d="M7.4 10h1.2v8.6H7.4z"/>`],
    chips: [RED, GOLD, "#e8b86a", `<path class="a" d="M5.4 3.6h13.2l-1 2.2 1 13.2-1 2.4H6.4l-1-2.4 1-13.2z"/><rect class="b" x="6.6" y="9.2" width="10.8" height="5" rx="1.2"/><circle class="c" cx="10" cy="11.7" r="1.3"/><circle class="c" cx="14" cy="11.7" r="1.3"/><path class="n" d="M6.2 5.6h11.6M6.2 19.2h11.6" style="stroke-width:1;opacity:.5"/><path class="h" d="M7.6 6.6h1.2v2H7.6z"/>`],
    // ── features/buzz's boosts (the ✨ Boosts row hides an emoji the set can't draw — ci/artpass) ──
    // faces (one round face, the mood in the eyes + mouth)
    woozy: [GOLD, PINK, 0, `${FACE}<path class="n" d="M7.4 9.6l2.4 1M14.2 10.6l2.4-1.4" style="stroke-width:2"/><path class="n" d="M7.6 15.2c1.2-1 2.2 1 3.4 0s2.2 1 3.4 0 1.6.4 2 .6" style="stroke-width:2"/><circle class="b" cx="6.6" cy="13" r="1.3" style="stroke:none;opacity:.7"/><circle class="b" cx="17.4" cy="13" r="1.3" style="stroke:none;opacity:.7"/>`],
    hangover: [GOLD, "#fff", 0, `${FACE}<path class="b" d="M4.2 7.6c2.2-2.4 5-3.6 7.8-3.6s5.6 1.2 7.8 3.6l-1 1.8c-2-1.8-4.4-2.8-6.8-2.8s-4.8 1-6.8 2.8z"/><path class="n" d="M7.6 11.4h2.8M13.6 11.4h2.8M9.4 16.4c1.6-1 3.6-1 5.2 0" style="stroke-width:2"/>`],
    drool: [GOLD, SKY, 0, `${FACE}<path class="n" d="M7.8 10.6l1.6-1 1.4 1M13.2 10.6l1.4-1 1.6 1" style="stroke-width:1.8"/><path class="k" d="M7.8 13.6h8.4c0 2-1.8 3.6-4.2 3.6s-4.2-1.6-4.2-3.6z" style="stroke:none"/><path class="b" d="M14.6 15.8c.8 1 1.2 2 1.2 2.8a1.2 1.2 0 0 1-2.4 0c0-.8.4-1.8 1.2-2.8z"/>`],
    sleepy: [GOLD, SKY, 0, `${FACE}<path class="n" d="M7.4 10.8c.8.8 2.2.8 3 0M13.6 10.8c.8.8 2.2.8 3 0M10 16h4" style="stroke-width:2"/><path class="b" d="M8 12.4c.6.8 1 1.6 1 2.2a1 1 0 0 1-2 0c0-.6.4-1.4 1-2.2z"/>`],
    shaky: [GOLD, 0, 0, `${FACE}<circle class="w" cx="9" cy="10.4" r="2"/><circle class="w" cx="15" cy="10.4" r="2"/><circle class="k" cx="9" cy="10.4" r=".8" style="stroke:none"/><circle class="k" cx="15" cy="10.4" r=".8" style="stroke:none"/><path class="n" d="M8 15.4l1.3-1 1.4 1 1.3-1 1.4 1 1.3-1 1.3 1" style="stroke-width:1.6"/><path class="n" d="M1.4 9.4l1 1.4-1 1.4M22.6 9.4l-1 1.4 1 1.4" style="stroke-width:1.4"/>`],
    yawn: [GOLD, 0, 0, `${FACE}<path class="n" d="M7.4 10c.8-.6 2.2-.6 3 0M13.6 10c.8-.6 2.2-.6 3 0" style="stroke-width:2"/><ellipse class="k" cx="12" cy="15.4" rx="2.2" ry="2.6" style="stroke:none"/>`],
    // things
    muscle: ["#ffd2b0", PINK, 0, `<path class="a" d="M4 19.6c-.6-3.4.4-6.6 2.6-9.6l1.6-4.4c.6-1.4 2.4-2 3.6-1l1.2 1.2-1.4 2-1.4-.4-.6 2.4c1.6-1 3.6-1.2 5.4-.4 2.6 1 4.2 3.6 3.6 6.6-.4 2.4-2.6 4.2-5.2 4.2H5.2z"/><path class="n" d="M12.6 11.6c1.8.2 3 1.4 3.4 3" style="stroke-width:1.5;opacity:.55"/><path class="h" d="M8.6 7.2l.6-1.6 1 .6-.6 1.4z"/>`],
    mugs: [GOLD, "#fff", 0, `<path class="a" d="M2.6 8.2l6.6-1.6 2.4 10-5.2 1.2a1.4 1.4 0 0 1-1.6-1z"/><path class="b" d="M2.4 7.6c-.4-1.6.6-2.6 2-2.8 1-.8 2.6-.8 3.2.2 1.4-.2 2.4.8 2 2.2z"/><path class="a" d="M21.4 8.2l-6.6-1.6-2.4 10 5.2 1.2a1.4 1.4 0 0 0 1.6-1z"/><path class="b" d="M21.6 7.6c.4-1.6-.6-2.6-2-2.8-1-.8-2.6-.8-3.2.2-1.4-.2-2.4.8-2 2.2z"/><path class="n" d="M12 2v2M9.6 2.6l.8 1.6M14.4 2.6l-.8 1.6" style="stroke-width:1.4"/>`],
    brownie: ["#8a5230", "#5a321c", 0, `<path class="b" d="M3.4 10.4L12 6.4l8.6 4v6.8L12 21.2l-8.6-4z"/><path class="a" d="M3.4 10.4L12 6.4l8.6 4L12 14.4z"/><path class="n" d="M12 14.4v6.8" style="opacity:.5"/><circle class="w" cx="9.6" cy="10.4" r=".7" style="stroke:none;opacity:.6"/><circle class="w" cx="13.8" cy="9.4" r=".7" style="stroke:none;opacity:.6"/><circle class="w" cx="14" cy="11.8" r=".7" style="stroke:none;opacity:.6"/>`],
    pill: [PINK, "#fff", 0, `<path class="b" d="M10.4 18.8a4.2 4.2 0 0 1-5.9-5.9l3.6-3.6 5.9 5.9z"/><path class="a" d="M8.1 9.3l3.6-3.6a4.2 4.2 0 0 1 5.9 5.9L14 15.2z"/><path class="h" d="M12.6 6.4a2.6 2.6 0 0 1 2.6-.6l-.4 1.1a1.4 1.4 0 0 0-1.4.4z"/>`],
    snail: ["#c9e86a", BROWN, 0, `<path class="a" d="M2.4 19.4h16.4c1.4 0 2.6-1 2.6-2.4v-3.4l-1.6-3 .6-2.6M19.8 10.6l-.4-2.8" style="fill:none"/><path class="a" d="M2.4 19.4c0-1.2 1-2 2.2-2h12.6l2-2.4V12l1.6-1.2 1 2v4c0 1.4-1.2 2.6-2.6 2.6z"/><circle class="b" cx="10.6" cy="11.8" r="5.4"/><path class="n" d="M10.6 11.8a1.4 1.4 0 0 1 2.8 0 2.8 2.8 0 0 1-5.6 0 4.2 4.2 0 0 1 8.4 0" style="stroke-width:1.4;opacity:.6"/>`],
};
// aliases: one drawing, several names (what a feature calls it)
const ALIAS = { hearts: "heart", life: "heart", money: "coin", "coin-stack": "coins", wallet: "coins", wanted: "star", score: "star",
    settings: "gear", options: "gear", x: "close", ok: "check", done: "check", left: "back", right: "next", world: "globe",
    friend: "friends", work: "jobs", house: "home", shop: "bag", police: "badge", arrest: "cuffs", time: "clock", day: "sun",
    night: "moon", weather: "rain", song: "music", pizza: "food", snack: "food", contact: "contacts", call: "contacts",
    chat: "messages", note: "list", notes: "list", todo: "list", scrapbook: "book", buy: "bag", drive: "steer", wheel: "steer",
    knockdoor: "knock", gas: "fuel", charge: "battery", repair: "wrench", fix: "wrench", trophyCup: "trophy", casino: "chip",
    lottery: "ticket", hotel: "bell", airport: "plane", speaker: "sound", unlock: "key", pet: "paw", rest: "bed", sleep: "bed" };
export const ICONS = Object.keys(D);
// one-colour glyphs (arrows, ✕, ❚❚…): drawn in the text colour (currentColor), so they sit on any button
const FLAT = new Set(["back", "close", "check", "plus", "minus", "up", "down", "next", "pause", "skip", "swap"]);

// ── emoji → icon: what iconize() swaps (the HUD's own words; characters' lines are never run through it) ────────────
export const EMOJI = {
    "❤️": "heart", "❤": "heart", "♥️": "heart", "💖": "heart", "💗": "heart", "🤍": "heart-empty", "🖤": "heart-empty", "💔": "heart-break",
    "🟡": "coin", "🪙": "coin", "💰": "coins", "💵": "coins", "💸": "coins",
    "⭐": "star", "⭐️": "star", "🌟": "star", "★": "star", "☆": "star-empty", "🏆": "trophy", "🥇": "trophy",
    "📱": "phone", "📲": "phone", "❚❚": "pause", "🎙️": "mic", "🎙": "mic", "⏸️": "pause", "⏸": "pause",
    "🚶‍♀️": "walk", "🚶": "walk", "🚶‍♂️": "walk", "🏃‍♀️": "run", "🏃": "run", "👣": "walk",
    "🚗": "car", "🚙": "car", "🚘": "car", "🏎️": "car", "🚕": "car", "🚖": "car",
    "✋": "hand", "🖐️": "hand", "👋": "hand", "🙋": "hand", "🙋‍♀️": "hand", "👉": "hand",
    "🗺️": "map", "🗺": "map", "📍": "pin", "📌": "pin", "💬": "messages", "📞": "contacts", "☎️": "contacts",
    "👯": "friends", "👯‍♀️": "friends", "👥": "friends", "💼": "jobs", "🔧": "wrench", "🛠️": "wrench", "🪛": "wrench",
    "🔑": "key", "🗝️": "key", "🏠": "home", "🏡": "home", "🏘️": "home", "🚪": "door", "🛍️": "bag", "🛒": "cart",
    "⛽": "fuel", "🔋": "battery", "🪫": "battery", "⚡": "bolt", "👮": "cop", "👮‍♂️": "cop", "👮‍♀️": "cop", "🚓": "siren", "🚨": "siren",
    "⛓️": "cuffs", "🔗": "cuffs", "🕐": "clock", "⏰": "clock", "⏱️": "clock", "⌚": "clock", "🕰️": "clock", "📅": "calendar", "🗓️": "calendar",
    "☀️": "sun", "🌅": "sun", "🌙": "moon", "🌜": "moon", "🌧️": "rain", "☔": "umbrella", "🌂": "umbrella",
    "🎵": "music", "🎶": "music", "📻": "radio", "⚙️": "gear", "🔒": "lock", "🔐": "lock", "🌐": "globe", "🌍": "globe", "🌎": "globe",
    "🎉": "party", "🥳": "party", "🎊": "party", "🎁": "gift", "📸": "camera", "📷": "camera", "🎥": "video", "📹": "video",
    "✈️": "plane", "✈": "plane", "🛩️": "plane", "🛩": "plane", "🚁": "copter", "🛎️": "bell", "🔔": "bell", "🎲": "dice", "🃏": "cards", "🎰": "chip", "🎟️": "ticket", "🎫": "ticket",
    "🔥": "flame", "📣": "horn", "📯": "horn", "🏁": "flag", "🚩": "flag", "▶": "play", "▶️": "play", "ℹ️": "info", "⚠️": "warn",
    "👀": "eye", "👁️": "eye", "📬": "mail", "✉️": "mail", "📨": "mail", "📊": "chart", "📈": "chart", "📝": "list", "📋": "list", "📒": "book", "📖": "book",
    "🛡️": "shield", "🏪": "store", "🍕": "food", "☕": "coffee", "🛏️": "bed", "🔊": "sound", "🔈": "sound", "🔇": "mute",
    "👤": "user", "🙂": "user", "👑": "crown", "📦": "box", "🚌": "bus", "🏦": "bank", "🏥": "hospital", "⚖️": "gavel",
    "🏷️": "tag", "🔍": "search", "🔎": "search", "✨": "sparkle", "💫": "sparkle", "💃": "dance", "🕺": "dance", "🪑": "sit",
    "🐾": "paw", "🐕": "paw", "🐶": "paw", "🐈": "paw", "🤸": "roll", "🤸‍♀️": "roll", "⤴": "jump", "⤴️": "jump", "🌳": "tree",
    "📶": "online", "🎳": "bowling", "🎩": "hat", "⏭": "skip", "⏭️": "skip", "🆘": "stuck", "🔙": "back", "✅": "check", "✔️": "check",
    "🚀": "rocket", "🌶️": "pepper", "🌶": "pepper", "🔓": "unlock", "😀": "smile", "😃": "smile", "😊": "smile", "🍌": "banana",
    "🎒": "bag", "🔄": "swap", "🔁": "swap", "🛣️": "road", "🛣": "road", "👟": "shoe", "🏙️": "city", "🏙": "city", "🥛": "cup", "🥖": "bread",
    "🎨": "palette", "🗞️": "news", "🗞": "news", "📰": "news",
    "📺": "tv", "🎮": "pad", "🕹️": "pad", "📜": "scroll", "🧹": "broom", "🔠": "text", "🔤": "text", "🫶": "heart", "📳": "phone",
    "🛞": "steer", "🔃": "swap", "🖼️": "camera", "🧭": "map", "🪪": "user", "🔕": "mute", "🌈": "sparkle", "🏃‍♂️": "run",
    "🅿️": "parking", "🅿": "parking", "🚑": "hospital", "🩹": "hospital", "💜": "heart", "💕": "heart", "👗": "dress", "👚": "dress",
    "🧥": "dress", "🕯️": "candle", "🚐": "bus", "🚂": "bus", "💧": "drop", "🍲": "pot", "🥪": "sandwich", "🥐": "bread", "🍔": "food", "🥘": "food",
    "😎": "smile", "🚧": "warn", "🤝": "give", "🍦": "icecream", "🛑": "stop", "😴": "bed", "💤": "bed", "🧾": "list", "🎀": "gift",
    "💥": "boom", "🦸‍♀️": "user", "🍺": "cup", "🥂": "party", "👜": "bag", "🧺": "cart", "⬅": "back", "⬅️": "back", "💡": "bulb",
    "🎤": "music", "📢": "horn", "💨": "nitro", "📚": "book", "🛬": "plane", "🛫": "plane",
    "❌": "close", "✖️": "close", "➕": "plus", "🥤": "cup", "🗣️": "talk", "💭": "talk", "🧳": "jobs", "🍽️": "food", "🧁": "food",
    "🗑️": "trash", "🗑": "trash", "💾": "save", "➖": "minus", "🏀": "ball", "🕶️": "shades", "🕶": "shades",
    "🚔": "siren", "🕵️": "search", "📥": "down", "📤": "up", "◀": "back", "◀️": "back", "🎓": "hat", "🏛️": "bank",
    "🏖️": "umbrella", "💦": "drop", "🚰": "drop", "🎈": "party", "🪩": "dance", "🕎": "candle", "🗂️": "list", "🧑‍💼": "user",
    "👧": "user", "👵": "user", "👨": "user", "🧍": "user", "🧍‍♀️": "user", "💁‍♀️": "user", "👩‍👧": "friends",
    "🧦": "sock", "🦆": "duck", "🐥": "duck", "🪟": "window", "✂️": "scissors", "✂": "scissors", "💇": "scissors",
    "💇‍♀️": "scissors", "🪧": "sign", "🚜": "tractor",
    "🥔": "knish", "🍭": "lollipop", "🍬": "lollipop", "🍞": "bread", "🥯": "bagel", "🍩": "food", "🥨": "food", "🍪": "food", "🧇": "food",
    "🥞": "food", "🍰": "food", "🎂": "gift", "🧃": "cup", "🍷": "cup", "🫖": "coffee",
    "🏊": "swim", "🏊‍♀️": "swim", "🌊": "swim", "🌀": "swirl", "💅": "polish", "🏈": "ball", "🤼": "ball", "⚽": "ball", "🧸": "gift",
    "🐦": "paw", "🐟": "food", "🥒": "pickle", "🍣": "sushi", "🍱": "platter", "🧋": "jug", "🥜": "chips", "🍋": "food", "🧊": "drop", "🛋️": "sit",
    "🥴": "woozy", "💪": "muscle", "🍻": "mugs", "🍫": "brownie", "💊": "pill", "🤕": "hangover", "🐌": "snail",
    "🤤": "drool", "😪": "sleepy", "🫨": "shaky", "🥱": "yawn",
};
// (longest first, so "🚶‍♀️" wins over "🚶")
const EMOJI_KEYS = Object.keys(EMOJI).sort((a, b) => b.length - a.length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// (+ a man / woman joined on to one of them — "💇‍♂️": the whole of it is swapped, or its ♂ stayed behind as a sign of its own)
const EMOJI_RE = new RegExp("(" + EMOJI_KEYS.map(esc).join("|") + ")\\uFE0F?(?:\\u200D[\\u2640\\u2642]\\uFE0F?)?", "gu");

// ── the CSS every icon needs (once, on first use) ────────────────────────────────────────────────────────────
const CSS = `
.ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -0.2em; flex: none; overflow: visible;
  stroke: var(--ic-line, ${INK}); stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; fill: none; }
.ic .a { fill: var(--ic-a, var(--d-a)); } .ic .b { fill: var(--ic-b, var(--d-b)); } .ic .c { fill: var(--ic-c, var(--d-c)); }
.ic .k { fill: var(--ic-ink, ${INK}); } .ic .w { fill: #fff; } .ic .g { fill: ${GOLD}; } .ic .n { fill: none; }
.ic .h { fill: #fff; stroke: none; opacity: .7; }
/* ON DARK (a dark pill, the prompt, the night): a white rim instead of the ink outline; the flat glyphs take the text colour */
.ic-dark { --ic-line: rgba(255, 255, 255, .96); }
.ic.flat { stroke: currentColor; } .ic.flat .a { fill: currentColor; stroke: none; }
.ie { position: relative; display: inline-flex; align-items: center; justify-content: center; line-height: 1; vertical-align: middle; }
.ie-x { position: relative; display: inline-block; width: 0; height: 1em; overflow: hidden; vertical-align: middle; }      /* (an undrawable emoji, hidden: its text stays INSIDE its line's box — ci/artpass) */
.ie > .vh, .ie-x > .vh, .ic-vh { position: absolute !important; left: 0; top: 0; width: 1px; height: 1px; margin: 0; padding: 0;
  font-size: 1px; line-height: 1px; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; pointer-events: none; }
`;
let cssDone = false;
function ensureCss() {
    if (cssDone || typeof document === "undefined") return;
    cssDone = true;
    const s = document.createElement("style");
    s.id = "icons-css";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
}

const cache = new Map();
// (own names only: "constructor" is a word every object answers to, and a player types these — features/apps)
const own = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
const resolve = name => own(D, name) ? name : own(ALIAS, name) && own(D, ALIAS[name]) ? ALIAS[name] : "dot";
/** An icon as an SVG string (cached per name + options). */
export function icon(name, opts) {
    ensureCss();
    const o = opts || {};
    const key = name + "|" + (o.size || "") + "|" + (o.cls || "") + "|" + (o.label || "") + "|" + (o.a || "") + "|" + (o.b || "");
    let s = cache.get(key);
    if (s) return s;
    const n = resolve(name), [a, b, c, body] = D[n];
    let style = `--d-a:${a || "#fff"};--d-b:${b || "#fff"};--d-c:${c || INK}`;
    if (o.a) style += `;--ic-a:${o.a}`;
    if (o.b) style += `;--ic-b:${o.b}`;
    if (o.size) style += `;width:${o.size}px;height:${o.size}px`;
    const aria = o.label ? `role="img" aria-label="${String(o.label).replace(/"/g, "&quot;")}"` : `aria-hidden="true"`;
    s = `<svg class="ic ic-${n}${FLAT.has(n) ? " flat" : ""}${o.cls ? " " + o.cls : ""}" viewBox="0 0 24 24" ${aria} focusable="false" style="${style}">${body}</svg>`;
    if (cache.size < 2000) cache.set(key, s);
    return s;
}
/** The same, as a DOM node. */
export function iconEl(name, opts) {
    const t = document.createElement("template");
    t.innerHTML = icon(name, opts);
    return t.content.firstChild;
}
/** A data: URL (for a CSS background / mask; CSS variables don't reach inside — the default colours are baked in). */
export function iconUrl(name) {
    const n = resolve(name), [a, b, c, body] = D[n];
    const col = { a: a || "#fff", b: b || "#fff", c: c || INK, k: INK, w: "#fff", g: GOLD };
    const inner = body
        .replace(/var\(--ic-[abc],\s*([^)]+)\)/g, "$1")
        .replace(/class="([abckwgnh])"/g, (m, k) => k === "n" ? `fill="none"` : k === "h" ? `fill="#fff" stroke="none" opacity=".7"` : `fill="${col[k]}"`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none">${inner}</svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
}
/** Does the set have a drawing for this name (or alias)? */
export const hasIcon = name => own(D, name) || (own(ALIAS, name) && own(D, ALIAS[name]));
/** The icon name for an emoji (or null). */
export const emojiIcon = e => EMOJI[e] || EMOJI[String(e).replace(/️/g, "")] || null;

/** Swap the emoji in an HTML string for drawn icons (text only — never inside a tag). The emoji stays as hidden text. */
export function iconize(html, opts) {
    if (!html || typeof html !== "string") return html;
    const o = opts || {};
    let out = "", i = 0;
    // walk text runs between tags
    while (i < html.length) {
        const lt = html.indexOf("<", i);
        const text = lt < 0 ? html.slice(i) : html.slice(i, lt);
        if (text) out += text.replace(EMOJI_RE, (m, e) => `<span class="ie" data-e="${m}">${icon(EMOJI[e], o)}<span class="vh">${m}</span></span>`);
        if (lt < 0) break;
        const gt = html.indexOf(">", lt);
        if (gt < 0) { out += html.slice(lt); break; }
        out += html.slice(lt, gt + 1);
        i = gt + 1;
    }
    return out;
}

// ── live swapping inside a part of the page (the HUD, the touch buttons, the phone's chrome, menus) ─────────────
// Features build their HUD text with emoji; one watcher per root swaps the ones the set knows as the text changes.
// The emoji stays in the text (hidden), so textContent — what features + tests compare — is unchanged: nothing churns.
// Never inside a character's line (SKIP: text cards, speech bubbles, anything marked data-voice).
const SKIP = ".ie, .ie-x, .jtext, .jphone .ln, .law-bubble, .bubble, .lp-bub, [data-voice], [data-noicon], script, style, textarea, input, select, option";
const ANY_EMOJI = /\p{Extended_Pictographic}/u;
/** Emoji seen in watched text that the set has no drawing for (for the notes; capped). */
export const MISSES = new Map();
/** How many text runs were swapped (a test watches that a steady HUD doesn't keep re-swapping: no churn). */
export const STATS = { swaps: 0 };
function swapText(node, o) {
    const s = node.data;
    if (!s || s.length > 600) return;
    EMOJI_RE.lastIndex = 0;
    const known = EMOJI_RE.test(s);
    // (ci/artpass: an emoji the set has no drawing for, sitting among WORDS — "🛍 ♥ Round pink rug −45" — is hidden the
    //  way core/dialog.js hides it (kept as hidden text); a lone emoji that IS a button's whole picture stays)
    const unknown = ANY_EMOJI.test(s) && /\p{L}{2}/u.test(s);
    if (!known) {
        if (ANY_EMOJI.test(s) && MISSES.size < 300) { const m = s.match(/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu); if (m) for (const e of m) MISSES.set(e, (MISSES.get(e) || 0) + 1); }
        if (!unknown) return;
    }
    const p = node.parentNode;
    if (!p || (p.closest && p.closest(o && o.force ? ".ie, .ie-x" : SKIP))) return;
    EMOJI_RE.lastIndex = 0;
    const t = document.createElement("template");
    const esc1 = s.replace(/[&<>]/g, c => c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;");
    let h = esc1.replace(EMOJI_RE, (m, e) => `\u0001${m}\u0002`);         // (the known ones, marked)
    if (unknown) h = h.replace(/(\u0001[^\u0002]*\u0002)|(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*\uFE0F?)/gu, (m, k, e) => k || `<span class="ie-x"><span class="vh">${e}</span></span>`);
    h = h.replace(/\u0001([^\u0002]*)\u0002/g, (m, x) => { EMOJI_RE.lastIndex = 0; const mm = EMOJI_RE.exec(x); return mm ? `<span class="ie" data-e="${x}">${icon(EMOJI[mm[1]], o)}<span class="vh">${x}</span></span>` : x; });
    if (h === esc1) return;
    t.innerHTML = h;
    p.replaceChild(t.content, node);
    STATS.swaps++;
}
/** Swap the known emoji in every text node under `root` (once). */
export function iconizeNode(root, o) {
    if (!root) return;
    if (root.nodeType === 3) { swapText(root, o); return; }
    if (root.nodeType !== 1 || (!(o && o.force) && root.closest && root.closest(SKIP))) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) list.push(n);
    for (const n of list) swapText(n, o);
}
/** Keep `root` iconized as its text changes (a MutationObserver; cheap: only the changed nodes are looked at). → stop() */
export function watchIcons(root, o) {
    if (!root || typeof MutationObserver === "undefined") return () => {};
    ensureCss();
    const when = o && o.when;          // (a gate: only while it says so — e.g. the menu card while it's one of ours)
    if (!when || when()) iconizeNode(root, o);
    const mo = new MutationObserver(recs => {
        if (when && !when()) return;
        for (const r of recs) {
            if (r.type === "characterData") { swapText(r.target, o); continue; }
            for (const n of r.addedNodes) {
                if (n.nodeType === 1 && n.classList.contains("ie")) continue;
                if (n.isConnected) iconizeNode(n, o);
            }
        }
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
}
