// 💡 WHICH SHADERS DO MANY ROOMS SHARE? Walks into every room of the running game, writes down what each shader there is made from and
// writes the ones in ≥ 3 rooms (or in one of the first rooms anybody sees) to 3d/js/features/interiors/kitlist.js (ci/polish-home).
//   node scripts/roomkit.js            → RK_PART=1/3 … writes smoke-shots/roomkit-1.json; then: node scripts/roomkit.js --write
//   node scripts/roomkit.js --check [room …]   with the kit asked for first: how many shaders each room still has to make itself
// Run it again when rooms got new kinds of materials. The kit is only a head start: a room that isn't in it still opens.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, ".."), DIR = path.join(ROOT, "smoke-shots"), OUT = path.join(ROOT, "3d/js/features/interiors/kitlist.js");
const FIRST = /^(luluHome|home|storefront|shopsPizza|shopsBakery|clothesShop|bank|police|cityhall|realty|bar|playershop)$/;
const args = process.argv.slice(2), CHECK = args[0] === "--check";
if (args[0] === "--write") {
  const E = new Map(); let n = 0;
  for (const f of fs.readdirSync(DIR).filter(f => /^roomkit-\d+\.json$/.test(f))) for (const [id, L] of Object.entries(JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")))) { n++; const seen = new Set(); for (const [k, spec] of L) { if (!spec || seen.has(k)) continue; seen.add(k); const e = E.get(k) || E.set(k, { n: 0, spec, first: false }).get(k); e.n++; if (FIRST.test(id)) e.first = true; } }
  const L = [...E.values()].filter(e => e.n >= 3 || e.first).sort((a, b) => b.n - a.n);
  fs.writeFileSync(OUT, `// Written by scripts/roomkit.js (don't edit): what the shaders that many rooms share are made from, the most shared first. ${n} rooms.\nexport const KITLIST = [\n${L.map(e => "    " + JSON.stringify(e.spec).replace(/"(\w+)":/g, "$1: ").replace(/,(?=\w+: )/g, ", ") + ",").join("\n")}\n];\n`);
  console.log(`${n} rooms, ${E.size} kinds, ${L.length} in the kit`); process.exit(0);
}
(async () => {
  const [part, parts] = (process.env.RK_PART || "1/1").split("/").map(Number);
  const s = await require("./smooth/textures.js").open({ enable: "all", quality: process.env.RK_TIER || "medium", viewport: { width: 480, height: 222 }, scale: 1, query: "&airport=1&mpurl=ws%3A%2F%2F127.0.0.1%3A9" + (CHECK ? "&roomkit=1" : ""), save2: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true } });
  await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(10);
  await s.L(`import("./js/features/interiors/roomkit.js").then(m => { window.__rk = m; return 1; })`);
  if (CHECK) { await s.until(`window.__rk.KIT.done`, "the kit", 120000); console.log("asked for", await s.L(`window.__rk.KIT.made`)); }
  const ids = CHECK && args.length > 1 ? args.slice(1) : (await s.g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && ctx.interiors[k].enter)`)).filter((_, i) => i % parts === part - 1), R = {};
  await s.L(`(window.__had = new Set((__lulu3d.renderer.info.programs || []).map(p => p.cacheKey)), 1)`);
  for (const id of ids) try {
    await s.g(`(ctx.interiors["${id}"].warm && ctx.interiors["${id}"].warm(), true)`); await s.until(`!__lulu3d.ctx.interiors["${id}"].ready || __lulu3d.ctx.interiors["${id}"].ready()`, "warm", 60000).catch(() => { });
    await s.g(`(ctx.interiors["${id}"].enter({ exit: () => L3.setState("playing") }), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in", 40000); await s.frames(5);
    R[id] = await s.L(`(() => { const r = __lulu3d.renderer, K = new Map(); window.__interiors.room.set.scene.traverseVisible(o => { if (!o.material || !o.geometry) return; for (const m of [].concat(o.material)) { const p = r.properties.get(m).currentProgram; if (p && !K.has(p.cacheKey)) K.set(p.cacheKey, [window.__rk.specOf(o, m), (m.name || m.type) + "|" + (o.name || o.type).slice(0, 40)]); } });
      const L = [...K].map(([k, x]) => [k, x[0], x[1], window.__had.has(k) ? 0 : 1]); for (const p of r.info.programs) window.__had.add(p.cacheKey); return L; })()`);
    const mine = R[id].filter(x => x[3]); console.log(id, R[id].length, "new", mine.length, CHECK ? mine.map(x => x[2] + " " + JSON.stringify(x[1])).join(" · ") : "");
    await s.g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); await s.until(`__lulu3d.state !== "interior"`, "out", 40000); await s.frames(3);
  } catch (e) { console.log(id, "didn't open", String(e.message || e).slice(0, 120)); await s.g(`(window.__interiors.room && window.__interiors.room.leave(), L3.setState("title"), L3.startRun({ mode: "cruise", quick: true }), true)`).catch(() => { }); await s.frames(20); }
  if (!CHECK) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, `roomkit-${part}.json`), JSON.stringify(R)); }
  if (s.errors.length) console.log("ERRORS", [...new Set(s.errors)].slice(0, 5)); await s.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
