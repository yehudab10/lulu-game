// The new people's clothes, on every clip (features/artblock/moves.js › cloth): no leg through a skirt, nobody can be looked under, every outfit fits its place in the buffer. (scripts/artblock/sheet.js: the same bodies on a bare stage, a few seconds)
const { execFileSync } = require("child_process"), path = require("path");
module.exports = { name: "artblockcloth", async run(t) {
    const run = a => execFileSync("node", [path.join(__dirname, "../artblock/sheet.js"), "/tmp/artblockcloth", a], { encoding: "utf8", timeout: 120000, env: process.env });
    const c = run("covered:woman+bubbe+kid+lulu"), mean = +(c.match(/mean ([\d.]+)/) || [])[1], bad = [...c.matchAll(/^(\S+ \S+)\s+([\d.]+) %/gm)].map(m => [m[1], +m[2]]), of = k => Math.max(0, ...bad.filter(b => b[0].endsWith(" " + k)).map(b => b[1])); console.log("   · worst: " + bad.sort((a, b) => b[1] - a[1]).slice(0, 6).map(b => b.join(" ")).join(" · "));
    t.check("the legs stay behind the skirt: under 5 % of their points bare, all clips, all four figures (weights alone: 15 %)", mean < 5, mean);
    t.check("…and in what she does all day (walks, stands about, talks) under 4 %", ["walkW", "walkText", "idleA", "idleB", "talk", "phone", "wave"].every(k => of(k) < 4), Object.fromEntries(["walkW", "walkText", "idleA", "idleB", "talk", "phone", "wave"].map(k => [k, of(k)])));
    const r = run("rich"); t.check("the richest outfits fit their place in the buffer", (r.match(/fits/g) || []).length === 10 && !/TOO RICH/.test(r), r);
} };
