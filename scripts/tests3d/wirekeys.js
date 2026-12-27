// 🔑 EVERY KEY OF A FRIEND'S SNAPSHOT HAS ONE OWNER (ctx.party.setX, d.x[k]) — read from the source, no friend needed. Two features under one key wipe
// each other every frame and nothing says so: the police helicopter (2026-12-24) took "hc" from the side jobs for two, and the friend who rode
// along was never paid; the roadblock took "rb" from the robberies friends see; a parked car "pc" from the meal at a friend's table; the gala "ga" from her walls.
const fs = require("fs"), path = require("path");
// one thing sent from two places, on purpose: key → the features that share it
const SHARED = { e: ["law", "party"], hv: ["homes", "together"] };      // (e: her emote, in a cell too · hv: the visit in a home, and leaving it)
module.exports = {
  name: "wirekeys",
  async run(t) {
    const feat = path.join(__dirname, "..", "..", "3d", "js", "features"), who = new Map();
    (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, f.name); if (f.isDirectory()) { walk(q); continue; } if (!f.name.endsWith(".js")) continue;
      const src = fs.readFileSync(q, "utf8");
      for (const m of src.matchAll(/\bsetX\(\s*["'`]([a-zA-Z0-9]+)["'`]/g)) { if (!who.has(m[1])) who.set(m[1], new Set()); who.get(m[1]).add(path.relative(feat, q).split(path.sep)[0]); }
      // (the shared world's own extras go in beside them, `ROAM.extra.z = …`, and setX wins: with a home in town her decorations, "rd", wiped out who she was riding with)
      for (const m of src.matchAll(/\bROAM\.extra\.([a-zA-Z0-9]+)\s*=[^=]/g)) { if (!who.has(m[1])) who.set(m[1], new Set()); who.get(m[1]).add(path.relative(feat, q).split(path.sep)[0] + " (extra)"); } } })(feat);
    t.check(`the keys are found (${who.size})`, who.size > 40 && who.has("hc") && who.has("pc") && who.has("rd") && who.has("z"));
    const twice = [...who].filter(([k, s]) => s.size > 1 && !(SHARED[k] && [...s].every(x => SHARED[k].includes(x)))).map(([k, s]) => `${k}: ${[...s].join(" + ")}`);
    t.check("no two features send under the same key", twice.length === 0, twice.join(" · "));
  },
};
