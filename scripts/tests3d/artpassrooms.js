// 🎨 ARTPASS ROOMS (ci/artpass, 2026-12-05) — pictures only: rooms with people talking (speech-bubble placement) and a
// front-desk talk shot, upright + sideways at phone size. ARTPASS_TAG=before|after → 3d/docs/qa/artpass-<tag>-r<nn>-…png.
// Skipped unless ARTPASS_TAG is set.
const path = require("path");
const TAG = process.env.ARTPASS_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
const ROOMS = (process.env.ARTPASS_ROOMS || "bar,shopsPizza,hotelLobby").split(",");

module.exports = {
  name: "artpassrooms",
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("artpassrooms: pictures only (set ARTPASS_TAG)", true); return; }
    const g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const size = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); };
    const shot = async (what, side) => {
      n++;
      await t.page.screenshot({ path: path.join(DIR, `artpass-${TAG}-r${String(n).padStart(2, "0")}-${what}-${side}-2026-12-05.png`) });
      const b = await g(`(() => { const r = window.__interiors && __interiors.room; return r && r.bubbles ? r.bubbles.list.map(b => b.shown).join(" | ") : ""; })()`).catch(() => "");
      log(`[r${n}] ${what}-${side}: ${b}`);
    };
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "in the game", 30000);
    await g(`(ctx.town.active ? true : ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active`, "in town", 60000);
    if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000); }
    for (const id of ROOMS) {
      try {
        if (id === "hotelLobby") { log("hotel: through its own flow"); }
        await g(`(ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) L3.setState("footRun", { resume: "interior" }); } }), true)`);
        const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(id)}`, `inside ${id}`, 60000);
        if (!ok) continue;
        await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
        for (const [w, h, side] of [[844, 390, "side"], [390, 844, "up"]]) {
          await size(w, h);
          for (let i = 0; i < 4; i++) {
            await t.until(`window.__interiors.room.bubbles.list.length > 0`, "someone talks", 20000);
            await t.frames(8);
            await shot(id + "-talk" + i, side);
            await t.frames(70);
          }
        }
        if (id === "hotelLobby") {
          // the desk: Doris
          await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "desk"); r.lulu.obj.position.set(h.x, 0, h.z + 0.4); return true; })()`);
          await t.frames(10);
          await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "desk"); h.action(r); return true; })()`);
          await t.until(`!!document.querySelector("#dialog.open")`, "Doris talks", 20000);
          for (const [w, h, side] of [[844, 390, "side"], [390, 844, "up"]]) { await size(w, h); await t.frames(30); await shot("hotel-desk-doris", side); }
          await t.tap(1); await t.frames(10); await t.tap(1); await t.frames(10);
        }
        await size(844, 390);
        await g(`(window.__interiors.force.escape = false, window.__interiors.room && window.__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state !== "interior"`, `out of ${id}`, 30000);
        if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot again", 20000); }
        await t.frames(10);
      } catch (e) { log("room fail", id, String(e).slice(0, 160)); }
    }
  },
};
