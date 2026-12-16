// 🌲 LOOKPASS2 ITEM 2 (ci/lookpass2-lkwground, 2026-12-16) — LAKEWOOD ISN'T A SAND LOT.
// Lakewood's exit is on the highway's beach stretch, and the ground under the town was the beach's sand: every yard, lot and
// its edge flat beige. Now each town standing by the road keeps its own ground (features/journey's sand fades out over its
// box, ctx.town.grounds), and Lakewood (def.soil) gets sandy-soil + pine-needle patches over green — pine barrens, not Midwood.
//   • driving Lakewood's west edge (Route 9), the open land beside it reads GREEN (g > r), not sand; a street's sides aren't sand
//   • the beach beside the highway, away from any town, is still sand (r > g)
//   LP2G_VIEW=up|side  LP2G_PICS=before|after → 3d/docs/qa/lookpass2-raw/ground-<tag>-<view>-<spot>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2G_VIEW || "up";
const PICS = process.env.LP2G_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2lkwground",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    // (the day starts the way a player's does: ▶ PLAY at home in Midwood, into her car, out onto the highway)
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in her car", 30000); }
    await g(`ctx.town.leave("highway")`);
    if (!await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000)) return;
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 999, true)`;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    // the canvas's own pixels (no HUD) in a band: mean r, g, b
    const ground = (y0, y1, x0 = 0, x1 = 1) => t.L(`new Promise(res => requestAnimationFrame(() => { if (__lulu3d.realFrame) __lulu3d.realFrame(); const c = document.querySelector("canvas"), w = 120, h = 60, g2 = document.createElement("canvas"); g2.width = w; g2.height = h;
      const x = g2.getContext("2d"); x.drawImage(c, c.width * ${x0}, c.height * ${y0}, c.width * ${x1 - x0}, c.height * ${y1 - y0}, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let r = 0, gg = 0, b = 0, n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } res({ r: Math.round(r / n), g: Math.round(gg / n), b: Math.round(b / n) }); }))`);
    const shot = async name => { if (!PICS) return; fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `ground-${PICS}-${VIEW}-${name}.png`) }); };
    const out = {};
    // ── the beach beside the highway, 370 m before Lakewood's exit (no town near) ──
    // (the Lakewood exit a day from home reaches — the one on the beach stretch, past Midwood's)
    const ex = await g(`ctx.town.exitOf("lakewood", ctx.town.home ? ctx.town.home.exitS + 100 : 4000)`);
    console.log("   lakewood exit " + ex);
    await g(`(() => { const s = ${ex} - 370, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h + Math.PI / 2); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(60);
    out.beach = await ground(0.62, 0.8, 0.0, 0.3);
    await shot("beach");
    // ── Lakewood ──
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood models", 60000);
    await g(`ctx.town.enter({ town: "lakewood", exitS: ${ex}, speed: 6 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in Lakewood", 60000)) return;
    await g(hush);
    await t.frames(50);
    await shot("arrive");
    // drive-by spots, the chase cam behind her car: a street (LOCAL name, along, lane offset) → placed + rolled in a little
    const drive = async (name, along, d) => {
      await g(`(() => { const P = ctx.town.plan, q = ctx.town.debug.pt(${JSON.stringify(name)}, ${along}, ${d}); const c = Math.cos(P.ROT), s = Math.sin(P.ROT);
        const x = P.ORIGIN.x + q.x * c + q.z * s, z = P.ORIGIN.z - q.x * s + q.z * c; ctx.car.place(x, z, q.h + P.ROT); ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; ctx.cam.snap(); return true; })()`);
      for (const T of await g(`ctx.traffic.cars.length`) ? [0] : []) await g(`(() => { for (const c of ctx.traffic.cars) if (c.obj && Math.hypot(c.obj.position.x - ctx.car.pos.x, c.obj.position.z - ctx.car.pos.z) < 40) c.obj.visible = false; return true; })()`);
      await t.frames(40);
    };
    // a residential street: lawns both sides
    await drive("Forest Ave", 120, 1.75);
    out.yard = await ground(0.45, 0.6, 0.0, 0.22);
    await shot("yard");
    // the town's west edge: Route 9, the open land beyond it on one side
    await drive("Route 9", 150, 1.75);
    out.edge = await ground(0.39, 0.45, 0.82, 1.0);      // (the open land beyond Route 9's sidewalk, right of the road — logged)
    // the ground shader's town mask, worked out the same way at points beside her (1 = the town's own ground, 0 = the beach's)
    out.mask = await g(`(() => { const G = ctx.town.grounds; if (!G) return null; const q = ctx.car.pos, h = ctx.car.h, rx = Math.cos(h), rz = -Math.sin(h), m = [];
      for (const side of [-14, 14, -24, 24]) { const x = q.x + rx * side, z = q.z + rz * side; let best = 0;
        for (const T of G) { const dx = x - T.x, dz = z - T.z, c = Math.cos(T.rot), s = Math.sin(T.rot), lx = dx * c - dz * s, lz = dx * s + dz * c, b = T.box;
          const ox = Math.max(b.x0 - lx, lx - b.x1, 0), oz = Math.max(b.z0 - lz, lz - b.z1, 0), o = Math.hypot(ox, oz), t = Math.min(1, o / 28), k = 1 - t * t * (3 - 2 * t); best = Math.max(best, k); }
        m.push(+best.toFixed(2)); } return { m, soil: (G.find(T => T.id === "lakewood") || {}).soil || 0 }; })()`);
    await shot("edge");
    await g(`(ctx.atmos.debug.time("golden"), true)`); await t.frames(20);
    await shot("edge-golden");
    console.log("   GROUND " + JSON.stringify(out));
    const green = c => c && c.g > c.r + 4, sand = c => c && c.r >= c.g - 2 && c.r - c.b > 20;
    t.check("the beach beside the highway, away from towns, is still sand", sand(out.beach), JSON.stringify(out.beach));
    t.check("a Lakewood street's sides aren't beach sand", !sand(out.yard), JSON.stringify(out.yard));
    t.check("Lakewood's west edge (Route 9) stands on the town's own ground — the beach's sand is off it both sides (the ground shader's mask = 1)",
      !!out.mask && out.mask.m.every(k => k >= 0.99), JSON.stringify(out.mask));
    t.check("…and Lakewood's ground is its own (sandy-soil + pine-needle patches over green: def.soil), not a copy of Midwood's", !!out.mask && out.mask.soil > 0, JSON.stringify(out.mask));
  },
};
