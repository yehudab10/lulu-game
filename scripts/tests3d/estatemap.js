// 📜 THE MAP OF EVERYTHING ABOUT HER (features/estate/map.js, roadmap 112): reads the source. Every namespace a feature saves in has an answer (listed when it hasn't: it then stays hers, which is
// safe, so a new feature is never red for it), every answer names something that is really saved, every field in it is a word its own feature uses, and the lines keep to DARK.md.
const path = require("path"), fs = require("fs"), { pathToFileURL } = require("url"), DIR = path.resolve(__dirname, "../../3d/js");
/** { namespace: [files] } of every store("…") in the game. */
function saved() {
    const out = {}, walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.js$/.test(e.name)) scan(p); } };
    const add = (k, p) => { (out[k] = out[k] || new Set()).add(p); };
    const scan = p => { const t = fs.readFileSync(p, "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
        for (const m of t.matchAll(/(?<![\w.])(?:store|saveStore)\(\s*(?:["'`]([\w-]+)["'`]|([A-Z_]+)\b)/g)) { if (m[1]) { add(m[1], p); continue; }
            const own = t.match(new RegExp(`\\b${m[2]}\\s*=\\s*["'\`]([\\w-]+)["'\`]`)); if (own) { add(own[1], p); continue; }
            const from = [...t.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](\.[^"']+)["']/g)].find(i => new RegExp(`\\b${m[2]}\\b`).test(i[1])); const q = from && path.join(path.dirname(p), from[2]), v = q && fs.existsSync(q) && fs.readFileSync(q, "utf8").match(new RegExp(`\\b${m[2]}\\s*=\\s*["'\`]([\\w-]+)["'\`]`));
            add(v ? v[1] : `?${path.relative(DIR, p)}:${m[2]}`, p); }
        for (const m of t.matchAll(/(?:save3d\.f|\bf)\.(careers)\b/g)) add(m[1], p); };
    walk(path.join(DIR, "features")); return out;
}
module.exports = {
  name: "estatemap", node: true, fast: true, query: "", saved,
  async run(t) {
    const { MAP, MAP2 } = await import(pathToFileURL(path.join(DIR, "features/estate/map.js")).href), S = saved(), keys = Object.keys(S).filter(k => k[0] !== "?");
    const odd = Object.keys(S).filter(k => k[0] === "?"), open = keys.filter(k => !MAP[k]);
    console.log(`      📜 ${keys.length} namespaces: ${Object.values(MAP).filter(m => m.dies).length} lose something that dies with her, ${Object.values(MAP).filter(m => m.estate).length} go to the estate, ${Object.values(MAP).filter(m => m.rest === "world").length} are the world's`);
    if (open.length || odd.length) console.log(`      ❔ saved, and nobody said what happens to it (it stays hers): ${[...open, ...odd].join(", ")}`);
    t.check("the scan reads the game: a couple of hundred namespaces", keys.length > 150, String(keys.length));
    const stale = Object.keys(MAP).filter(k => !S[k]); t.check("no answer about something nobody saves", !stale.length, stale.join(", "));
    const src = {}; const dirOf = k => [...S[k]].map(p => path.dirname(p)); const text = k => (src[k] = src[k] || [...new Set(dirOf(k))].map(d => fs.readdirSync(d).filter(f => /\.js$/.test(f)).map(f => fs.readFileSync(path.join(d, f), "utf8")).join("\n")).join("\n"));
    const words = s => String(s || "").split(/\s+/).filter(Boolean), bad = [];
    for (const [k, m] of Object.entries(MAP)) if (S[k]) for (const w of [...Object.values(m.dies || {}).flatMap(words), ...Object.keys(m.estate || {}), ...words(m.follows)]) if (w !== "*" && !new RegExp(`\\b${w}\\b`).test(text(k))) bad.push(`${k}.${w}`);
    t.check("every field in an answer is one its feature knows", !bad.length, bad.join(", "));
    const twice = Object.entries(MAP).flatMap(([k, m]) => { const L = [...Object.values(m.dies || {}).flatMap(words), ...Object.keys(m.estate || {}), ...words(m.follows)]; return L.filter((w, i) => L.indexOf(w) !== i).map(w => `${k}.${w}`); }); t.check("no field in two columns", !twice.length, twice.join(", "));
    const hers = ["clothes", "decor", "pets", "phone", "apps", "friends", "accounts", "play", "arcade"]; t.check("always hers: her room, her clothes, pets, phone, apps, friends, her account's name", hers.every(k => !MAP[k].dies && !MAP[k].estate));
    const says = [...Object.values(MAP), MAP2].map(m => m.say || "").join(" "); t.check("the lines keep to DARK.md", !/funeral|shiva|kaddish|rabbi|\bshul\b|corpse|\bbody|suicide|\bkill|\bnose|buried|\bgrave/i.test(says));
  },
};
