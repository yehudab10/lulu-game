// 👕 NOBODY LOOKS UNDRESSED (polish-connect part 16), in Node, a second: no top, sleeve or dress somebody wears is a color that reads as skin. #A1887F, a beige, was one
// shirt in eleven on the street and looked like a bare chest in the sun. A new color that fails here: take one with more color in it, or a dark one.
module.exports = {
  name: "skintops", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", "..", "3d", "js"), bad = {}; let n = 0;
    const skin = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), L = (M + m) / 2, d = M - m, S = d && d / (1 - Math.abs(2 * L - 1)), H = !d ? 0 : 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); return H >= 8 && H <= 38 && S >= 0.12 && L >= 0.55 && L <= 0.88 && !(S > 0.85 && L < 0.76); };
    t.check("the ruler: skin and the beige are skin, orange-brown wool and lemon aren't", ["#FFD2B0", "#F3C9A8", "#A1887F", "#FFE0B2"].every(skin) && !["#5D4037", "#FFF59D", "#FFFFFF", "#FBC02D"].some(skin));
    const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.js$/.test(e.name)) { const s = fs.readFileSync(p, "utf8"), L = []; for (const m of s.matchAll(/\b(?:Top|Sleeves?|Dress)["']?\s*:\s*["'](#[0-9a-f]{6})/gi)) L.push(m[1]); for (const m of s.matchAll(/\b(?:Top|TOPS|tops|SHIRTS)\b["']?\s*[:=]\s*\[([^\]]+)\]/g)) L.push(...(m[1].match(/#[0-9a-f]{6}/gi) || [])); for (const h of L) { n++; if (skin(h)) (bad[path.relative(root, p)] = bad[path.relative(root, p)] || new Set()).add(h); } } } };
    walk(root); t.check(`${n} tops, none of them the color of skin`, n > 500 && !Object.keys(bad).length, Object.entries(bad).map(([f, s]) => f + " " + [...s].join(" ")).join(" · "));
  },
};
