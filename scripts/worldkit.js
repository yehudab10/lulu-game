// 💡 WHICH SHADERS DOES THE WORLD MAKE THE MOMENT SHE PRESSES ▶ PLAY, OR COMES TO CONEY ISLAND? Written to 3d/js/features/interiors/worldlist.js, which
// worldkit.js there asks for ahead (ci/ipad-smooth).
//   node scripts/worldkit.js            → writes the list
//   node scripts/worldkit.js --check    with the kit on: how many each moment still has to make, and what they are
// Run it again when the street or the beach got new kinds of materials. It is only a head start: what isn't in it is made at first sight, as ever.
const fs = require("fs"), path = require("path"), OUT = path.resolve(__dirname, "../3d/js/features/interiors/worldlist.js"), CHECK = process.argv[2] === "--check";
(async () => {
  const s = await require("./smooth/textures.js").open({ enable: "all", quality: process.env.WK_TIER || "medium", viewport: { width: 480, height: 330 }, scale: 1, query: "&airport=1&pets=1&worldkit=" + (CHECK ? 1 : 0) });
  await s.until(`__lulu3d.ctx.town.standing.some(b => b.ready)`, "her street stands", 180000); await s.frames(+process.env.WK_TITLE || 200);
  await s.L(`Promise.all([import("./js/features/interiors/roomkit.js"), import("./js/features/interiors/worldkit.js")]).then(([a, b]) => { window.__rk = a; window.__wk = b; const gl = __lulu3d.renderer.getContext(), P = Object.getPrototypeOf(gl), link = P.linkProgram; window.__by = new Map();
    P.linkProgram = function (p) { window.__by.set(p, new Error().stack.split("\\n").filter(l => /\\/js\\//.test(l)).slice(0, 5).map(l => l.trim().replace(/^.*\\/js\\//, "").replace(/\\)$/, "")).join(" < ")); return link.call(this, p); }; return 1; })`);
  const news = async (what, quiet) => {
    const L = await s.L(`(() => { const r = __lulu3d.renderer, H = window.__had || (window.__had = new Set()), by = new Map(), fresh = new Set(r.info.programs.map(p => p.cacheKey).filter(k => !H.has(k)));
      __lulu3d.ctx.scene.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) { const P = r.properties.get(m).programs; if (!P) continue; for (const p of P.values()) if (fresh.has(p.cacheKey) && window.__rk.fits(p.cacheKey, o) && !(by.get(p.cacheKey) || {}).spec) {
        const n = []; for (let a = o; a && n.length < 3; a = a.parent) if (a.name) n.push(a.name); by.set(p.cacheKey, { n: n.reverse().join("/") + " " + (m.name || m.type), spec: window.__rk.specOf(o, m, true) }); } } });
      for (const k of fresh) H.add(k); return [...fresh].map(k => { const p = r.info.programs.find(x => x.cacheKey === k); return Object.assign(by.get(k) || { n: "gone " + p.type + " " + p.name, spec: null }, { by: window.__by.get(p.program) || "" }); }); })()`);
    if (!quiet) { console.log(what + ": " + L.length + " new, " + L.filter(x => x.spec).length + " for the list"); for (const x of L) if (CHECK || !x.spec) console.log("   " + x.n + " " + JSON.stringify(x.spec) + (/^gone/.test(x.n) ? " " + x.by : "")); }
    return L;
  };
  if (CHECK) console.log("asked for", JSON.stringify(await s.L(`window.__wk.WORLD`)));
  await news("title", true); await s.L(`document.querySelector("#screenCard #play").click()`); await s.frames(6);
  const play = await news("▶ PLAY"); await s.frames(240); play.push(...await news("…and in the seconds after"));
  if (CHECK) { await s.L(`(window.__wk.worldAhead("coney"), 1)`); await s.frames(80); await news("asked for Coney", true); }
  await s.g(`(window.__go = null, ctx.coney.go("hotdogs").then(v => window.__go = !!v), true)`); await s.until(`window.__go === true && __lulu3d.ctx.coney.debug.stand.who`, "in Coney Island", 180000); await s.frames(40);
  const coney = await news("Coney Island"), seen = new Set(), pick = L => L.filter(x => x.spec).map(x => JSON.stringify(x.spec)).filter(k => !seen.has(k) && seen.add(k)).map(k => "        " + k.replace(/"(\w+)":/g, "$1: ")).join(",\n");
  if (!CHECK) fs.writeFileSync(OUT, `// Written by scripts/worldkit.js (don't edit): what the shaders are made from that the world asks for at once.\nexport const WORLDLIST = {\n    play: [\n${pick(play)},\n    ],\n    coney: [\n${pick(coney)},\n    ],\n};\n`);
  if (s.errors.length) console.log("ERRORS", [...new Set(s.errors)].slice(0, 5)); await s.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
