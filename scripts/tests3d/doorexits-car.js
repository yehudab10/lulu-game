// 🚪 ci/doors, round 2 — A ROOM SHE DIDN'T WALK INTO: Mr. Zeitlin's town car (features/highlife › evening.js, from 📱) takes
// her to the grill while she's DRIVING in Midwood / in Manhattan, or on foot in Midwood; out of the grill she's back
// exactly where she was — the same town, at her wheel or on her feet. (Before: the grill wasn't on heist/bank.js' list of
// rooms that open inside a town, so the town packed itself away under her car → the highway.)
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorexits-car",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,unstuck,wallst,highlife,finance,stocks,heist,law,phone,community,power",
  save2d: { totalCoins: 5000, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, EVE = "ctx.highlife.evening";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "cruise starts", 60000)) return;
    await g(S.CALM); await S.countRescues(t);
    const ride = async (label, town) => {
      await g(`(ctx.highlife.debug.FORCE.holy = false, ctx.highlife.debug.coins(5000), ${EVE}.st().inv = { from: "founder", day: ctx.highlife.debug.S.played, paid: true, used: false }, true)`);
      const pos = `(() => { const F = ctx.foot.active ? ctx.foot.pos : ctx.car.pos; return { st: L3.state, town: ctx.town.active ? ctx.town.id : "THE HIGHWAY", x: F.x, z: F.z }; })()`;
      const a = await g(pos), u0 = await g(`window.__unstuckN || 0`);
      const said = await g(`${EVE}.car()`);
      const inn = await S.waitFor(t, `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ctx.wallst.room("grill")`, 1500);
      if (!inn) return t.check(`${label}: the car takes her to the grill`, false, String(said));
      await t.frames(20);
      await g(`(__interiors.room.leave(), true)`);
      await S.waitFor(t, `L3.state === "${a.st}"`, 900); await t.frames(30);
      const b = await g(pos), d = Math.hypot(a.x - b.x, a.z - b.z);
      t.check(`${label}: the grill by Mr. Zeitlin's car → out → back where she was, in ${town} (${d.toFixed(1)} m)`, b.st === a.st && b.town === town && d < 12 && await g(`window.__unstuckN || 0`) === u0, JSON.stringify({ a, b }));
    };
    if (!await S.intoTown(t, "midwood")) return;
    await ride("on foot in Midwood", "midwood");
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" && L3.setState("playing"), true)`); await t.frames(20);
    if (!await g(`ctx.town.active`)) { await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.frames(30); }
    await ride("driving in Midwood", "midwood");
    await g(`(L3.state !== "playing" && L3.setState("playing"), window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    await ride("driving in Manhattan", "manhattan");
  },
};
