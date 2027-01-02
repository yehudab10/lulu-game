// Story Mode: every sound a scene asks for is there, whichever scene is opened first (features/fivemin/takes.js, made by scripts/takes.js from the files).
// It used to depend on what had been played before: the number of recordings stood in the scene that first needed it, and whoever went on from a save asked for a file that doesn't exist and heard nothing.
//   scripts/guard.js reads the lists as they're written; this looks at what they've become while the game runs, and opens six scenes straight away, each on a page of its own.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../.."), TAKES = require("../takes.js"), J = JSON.stringify;
const PLAY = (ch, id) => ({ q: "", go: `(ctx.five.begin(${ch}), ctx.five.play("${id}"), 0)`, on: `__lulu3d.ctx.five.S.beat === "${id}" && __lulu3d.state !== "title"` }), FULL = pic => ({ q: `&athome=fullroom&pic=${pic}`, on: `__lulu3d.state === "smHere" && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.${pic === "past" ? "P10" : "P11"}` });
const OPEN = { hckept: { ...PLAY(13, "hckept"), need: "kept" }, hctold: { ...PLAY(13, "hctold"), need: "told" }, hcleft: { ...PLAY(13, "hcleft"), need: "left75" }, forty: { q: "&try=forty", on: "!!__lulu3d.ctx.forty && !!__lulu3d.ctx.forty.now", need: "forty" }, past: { ...FULL("past"), need: "flypast" }, every: { ...FULL("every"), need: "every" } };
module.exports = {
  name: "soundtakes", viewport: { width: 390, height: 844 }, hasTouch: true, save3d: { settings: { quality: "low" } },
  async run(t) {
    const bad = TAKES.check(); t.check("the table is what's on disk, and every list leads to files", !bad.length, bad.slice(0, 5).join(" | "));
    const p = t.page, origin = new URL(p.url()).origin, gone = [], asked = new Set(); p.on("response", r => { const u = r.url(); if (!/\/assets\/(fivemin|story)\/.*\.mp3/.test(u)) return; asked.add(u.split("?")[0].split("/").pop()); if (r.status() === 404) gone.push(u.split("/assets/")[1]); });
    for (const [name, S] of Object.entries(OPEN)) {
      gone.length = 0; asked.clear(); await p.goto(`${origin}/3d/storymode.html?test&storymode=1${S.q}`); if (!await t.until(`window.__lulu3d && !!__lulu3d.ctx.five${S.go ? ` && __lulu3d.state === "title"` : ""}`, name + ": the page", 180000)) continue; if (S.go) await t.game(S.go); if (!await t.until(S.on, name + ": it opens", 240000)) continue;
      const look = () => p.evaluate(async place => { const X = await import("/3d/js/features/fivemin/sound.js"), L = X.files(X.NEEDS[place] || []); return [L.length, L.filter(n => !X.has(n))]; }, S.need); let r = await look(); for (let i = 0; i < 120 && (!r[0] || r[1].length); i++) { await p.waitForTimeout(500); r = await look(); }
      console.log(`    ${name}: ${r[0]} files in its list, ${asked.size} asked for`); t.check(`${name}, opened by itself: every one of its sounds is there`, r[0] > 3 && !r[1].length, J(r)); t.check(`${name}: nothing asked for that doesn't exist`, asked.size > 3 && !gone.length, J([asked.size, gone]));
    }
    // …and every list of both seasons as it is once everything's loaded
    const mods = ["fivemin", "athome"].flatMap(d => fs.readdirSync(path.join(ROOT, "3d/js/features", d)).filter(f => f.endsWith(".js") && /NEEDS/.test(fs.readFileSync(path.join(ROOT, "3d/js/features", d, f), "utf8"))).map(f => `/3d/js/features/${d}/${f}`));
    const all = await p.evaluate(async mods => { const X = await import("/3d/js/features/fivemin/sound.js"), no = []; for (const m of mods) try { await import(m); } catch (e) { no.push(m + ": " + e.message); } return { no, L: Object.entries(X.NEEDS).map(([k, l]) => [k, X.files(l)]) }; }, mods);
    const lost = all.L.flatMap(([k, l]) => l.filter(n => !fs.existsSync(path.join(ROOT, "3d/assets/fivemin/sound", n + ".mp3"))).map(n => k + ": " + n)); t.check(`all ${all.L.length} lists, with everything loaded: each name has its file`, all.L.length > 90 && !all.no.length && !lost.length, J([all.L.length, all.no, lost].slice(0, 12)));
  },
};
