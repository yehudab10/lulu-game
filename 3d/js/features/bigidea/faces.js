// features/bigidea/faces.js — 🙂 the people who answer, drawn (the phone's face style: features/phone/faces.js — chunky shapes,
// the ink outline, flat colours). One recipe an interest; `woman` names in another town swap the hat / the hair.
const INK = "#2b1b2e", SKIN = ["#ffd2b0", "#f3bd94", "#e0a57c"];
const S = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const P = (d, f) => `<path fill="${f}" d="${d}"/>`;
const HAIR = { short: "M6 11.2c0-4.2 2.6-6.4 6-6.4s6 2.2 6 6.4c-1.6-1.8-3.6-2.6-6-2.6s-4.4.8-6 2.6z", bun: "M5.9 11.4c0-4 2.6-6.2 6.1-6.2s6.1 2.2 6.1 6.2c-1.4-1.6-3.6-2.4-6.1-2.4s-4.7.8-6.1 2.4z", bald: "" };
const TOP = {
    fedora: c => P("M3.4 9c0-1 3.8-1.6 8.6-1.6s8.6.6 8.6 1.6-3.8 1.5-8.6 1.5S3.4 10 3.4 9z", c) + P("M7 8c0-3.4 1.4-5.2 2.8-5.2.8 0 1.4.6 2.2.6s1.4-.6 2.2-.6C15.600 2.800 17 4.600 17 8c-3 .8-7 .8-10 0z", c) + `<path fill="none" stroke="#fff" stroke-width="1.1" d="M7.4 7.300c3 .8 6.200.8 9.200 0"/>`,
    top: c => P("M4.200 8.800c0-1 3.400-1.500 7.800-1.500s7.800.5 7.800 1.500-3.400 1.400-7.800 1.400-7.800-.4-7.800-1.400z", c) + P("M7.600 8V1.800h8.800V8c-2.600.6-6.200.6-8.800 0z", c) + `<path fill="none" stroke="#e53950" stroke-width="1.400" d="M8.200 6.600h7.600"/>`,
    cap: c => P("M6 8.800c0-3.200 2.400-5 6-5s6 1.800 6 5c-3.800-.9-8.200-.9-12 0z", c) + P("M5.400 9.600c2-1.300 11.200-1.300 13.200 0-1.800 1.300-11.400 1.300-13.200 0z", INK) + `<circle fill="#ffc62b" cx="12" cy="6.400" r="1.200"/>`,
    hard: c => P("M5.800 9c0-3.600 2.600-5.800 6.200-5.800S18.200 5.400 18.200 9z", c) + P("M4.400 9.900c0-1 15.200-1 15.200 0s-15.200 1-15.200 0z", c) + `<path fill="none" d="M12 3.200v4.200"/>`,
    scarf: c => P("M5.800 12.200C5.400 7.200 8.200 4.400 12 4.400s6.600 2.800 6.200 7.800c-1.600-2-3.800-3.200-6.200-3.200s-4.600 1.200-6.200 3.200z", c) + `<circle fill="${c}" cx="18.900" cy="8.600" r="1.700"/>`,
    kippah: c => P("M8.600 6.500c.8-1.500 2-2.200 3.400-2.200s2.600.7 3.400 2.200c-1.100-.4-2.200-.6-3.400-.6s-2.300.2-3.400.6z", c),
    chef: c => P("M7.200 8.800V6.400C5.200 5.600 6 2.600 8.400 3c1-1.800 6.200-1.800 7.200 0 2.400-.4 3.200 2.600 1.200 3.400v2.400c-2.800-.7-6.800-.7-9.600 0z", c),
    bird: () => P("M8.600 5.400c.2-2 1.800-3.200 3.600-2.800l1.400-1 .3 1.500 1.500.5-1.300.8c0 1.600-1.200 2.600-2.800 2.600-1.400 0-2.400-.6-2.700-1.600z", "#9fb4c9"),
    pickle: () => P("M10.400 5.800C9.600 3.400 10.400 1 12 1s2.400 2.400 1.600 4.800c-1 .4-2.200.4-3.200 0z", "#6BA539") + `<path fill="none" stroke-width="1" d="M11.600 2.800h.1M12.500 4.100h.1"/>`,
    visor: c => P("M5.600 9.400c1.800-1.700 11-1.700 12.800 0-2 1-10.800 1-12.800 0z", c),
};
const FACE = {
    beard: c => P("M6.400 13.400c.2 4 2.600 6.400 5.600 6.400s5.400-2.400 5.600-6.400c-1 1.200-2.400 1.400-3.200.8-.8.8-3.600.8-4.800 0-.8.6-2.200.4-3.200-.8z", c),
    stache: c => P("M8.600 14.700c1-1.400 2.600-1.500 3.400-.6.8-.9 2.400-.8 3.400.6-1.100.7-2.500.7-3.400 0-.9.7-2.300.7-3.400 0z", c),
    glasses: () => `<g fill="none"><circle cx="9.800" cy="12" r="1.800"/><circle cx="14.200" cy="12" r="1.800"/><path d="M11.600 12h.8"/></g>`,
};
// who → [shirt, hair, hair colour, hat, hat colour, on the face, its colour, skin]
const R = {
    tenants: ["#7B1FA2", "bun", "#e4dfe9", "scarf", "#b06bd0", "glasses"], landlords: ["#1565C0", "short", "#4a2c2a", "", "", "stache", "#4a2c2a"], shops: ["#d84315", "short", "#2b1b1b", "chef", "#fff", "beard", "#4a2c2a"],
    paper: ["#455A64", "bun", "#c0392b", "visor", "#43c463", "glasses"], inspector: ["#6d4c41", "short", "#8a5a3c", "fedora", "#a1887f", "stache", "#8a5a3c"], captain: ["#0D47A1", "short", "#bdb6c2", "cap", "#1f4e9c", "stache", "#bdb6c2"],
    family: ["#263238", "short", "#2b1b1b", "fedora", "#37303d", "", "", 1], union: ["#ff8f00", "bun", "#6b4226", "hard", "#ffc62b", ""], parents: ["#AD1457", "bun", "#4a2c2a", "scarf", "#4aa8ff", ""], kids: ["#1E88E5", "short", "#c8873e", "kippah", "#e53950", ""],
    pickle: ["#43A047", "short", "#6b4226", "pickle", "", "beard", "#6b4226"], birds: ["#8d6e63", "short", "#e4dfe9", "bird", "", "beard", "#e4dfe9"], oldtimers: ["#1565C0", "short", "#e4dfe9", "cap", "#fff", "beard", "#e4dfe9", 1],
    drivers: ["#3E2723", "short", "#2b1b1b", "visor", "#e53950", "beard", "#2b1b1b", 1], mayor: ["#4E342E", "short", "#8a5a3c", "top", "#3a2a3e", "stache", "#8a5a3c"], grump: ["#33691E", "bald", "", "fedora", "#7d8a5c", "beard", "#e4dfe9"], ima: ["#ff4f9a", "bun", "#4a2c2a", "scarf", "#7e57c2", ""],
};
const LADY = /^(mrs\.?|raya|frieda|a lady|the twins' mother|shprintza|yenta|ima)\b/i, MAN = /^(zev|mr\.?|uncle|fima|the man|a man)\b/i, KIDS = /children|twins$/i;
const cache = {};
/** The drawn face of interest `who` when it's called `name` in this town → an SVG string. */
export function faceSvg(who, name) {
    const key = who + "|" + name;
    if (cache[key]) return cache[key];
    let [shirt, hair, hc, hat, hatc, on, onc, sk] = R[who] || ["#4aa8ff", "short", "#4a2c2a", "", "", ""];
    if (LADY.test(name) && hair !== "bun") { hair = "bun"; hc = hc || "#4a2c2a"; hat = hat === "chef" ? hat : "scarf"; hatc = hat === "chef" ? "#fff" : "#e57399"; on = ""; }
    else if (MAN.test(name) && hair === "bun") { hair = "short"; hat = "kippah"; hatc = "#1a237e"; on = "beard"; onc = hc; }
    if (KIDS.test(name)) hat = "";
    const wrinkle = who === "grump" ? `<path fill="none" d="M8.200 10.200l2.600.8M15.800 10.200l-2.600.8"/>` : "", frown = who === "grump";
    const s = `<svg class="lp-face" viewBox="0 0 24 24" aria-hidden="true"><g ${S}>${hair === "bun" && !hat ? `<circle fill="${hc}" cx="12" cy="4.200" r="2.200"/>` : ""}${P("M4.200 23.400c0-4.200 3.400-6.600 7.800-6.600s7.800 2.400 7.800 6.600z", shirt)}<circle fill="${SKIN[sk || 0]}" cx="12" cy="11.600" r="5.800"/>${on === "beard" ? FACE.beard(onc) : ""}
<circle fill="${INK}" stroke="none" cx="9.900" cy="12" r=".85"/><circle fill="${INK}" stroke="none" cx="14.100" cy="12" r=".85"/>${wrinkle}<path fill="none" d="${frown ? "M10.300 15.700q1.700-1.300 3.400 0" : "M10.300 14.800q1.700 1.400 3.400 0"}"/>${on && on !== "beard" ? FACE[on](onc) : ""}
${HAIR[hair] ? P(HAIR[hair], hc) : ""}${hat ? TOP[hat](hatc) : ""}</g></svg>`;
    return (cache[key] = s);
}
