// What the tests of features/gone + features/vanish share: a page on foot in Tel Aviv, Jerusalem or Midwood, somewhere she's put, talking through a dialog (lib/iltrouble.js › kit).
const { kit } = require("./iltrouble.js");
exports.base = (town = "telaviv", o = {}) => Object.assign({ viewport: { width: 390, height: 844 }, hasTouch: true,
  query: town === "midwood" ? "&enable=town,foot,homes,phone,pins,gone,vanish,interiors,atmos,perks&randomCalls=0" : `&enable=abroad,jerusalem,telaviv,town,foot,homes,phone,pins,gone,vanish,interiors,atmos,perks,iltrouble&randomCalls=0&abroad=il&town=${town}`,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } } }, o);
exports.kit = (t, town = "telaviv") => {
  const K = kit(t, town), g = t.game, W = "__lulu3d.ctx."; K.town = town;
  if (town === "midwood") K.boot = async () => {
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await g(`(ctx.town.load("midwood"), true)`); await t.until(`${W}town.loaded("midwood")`, "Midwood's models", 60000); await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await t.until(`${W}town.active && !${W}town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); t.check("on foot in Midwood", await t.until(`__lulu3d.state === "footRun" && ${W}foot.phase === "walk"`, "on foot", 40000)); await g(`(ctx.atmos.debug && ctx.atmos.debug.hour && ctx.atmos.debug.hour(12), 1)`); await t.frames(10);
  };
  /** In front of a place of ctx.gone, looking at whoever is there. */
  K.before = async (id, back = 1.5) => { const p = await g(`ctx.gone.place("${id}")`); await K.put(p.x + Math.sin(p.h) * back, p.z + Math.cos(p.h) * back, p.h + Math.PI, 24); return p; };
  K.up = (id, n = 1) => t.until(`(${W}gone.debug.V.up["${id}"] || { folk: [] }).folk.filter(f => f.id).length >= ${n}`, id, 20000);
  K.label = () => g(`ctx.gone.debug.spot.label()`); K.act = async () => { await g(`(ctx.gone.debug.spot.act(), 1)`); await t.frames(6); };
  return K;
};
