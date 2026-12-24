// 🙌 Pages for features/hands: in Midwood on foot, one moment forced at a kerb, and a player who pulls on the beat like a person would.
const ID = "enable=multiplayer,foot,town,world,homes,storefronts,atmos,hands", H = "ctx.hands.debug";
exports.Q = (extra = "") => `&${ID}${extra}`;
exports.SAVE = (n, o = {}) => Object.assign({ totalCoins: 500, ownedSkins: ["pink", "blue"], selectedSkin: "pink", mpName: n, cruiseUnlocked: true, cruisePlayed: true }, o);
exports.SAVE3D = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
/** A page (party3d.js hostPage / guestPage) → in Midwood, on foot. */
exports.town = async (P, online = true) => {
  await P.until(`!!__lulu3d && ["title", "playing", "footRun"].includes(__lulu3d.state)`, "boots", 60000); await P.game(`(L3.startRun({ mode: "cruise", quick: true }), 1)`);
  await P.until(`["playing", "footRun"].includes(ctx.state)${online ? " && ctx.mp.connected" : ""}`, "in the world", 120000); await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.town.load("midwood"), 1)`); await P.until(`ctx.town.loaded("midwood")`, "Midwood loads", 120000);
  await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), 1)`); await P.until(`ctx.town.active && ctx.town.id === "midwood" && !ctx.town.transitioning`, "in Midwood", 60000);
  await P.game(`(ctx.state !== "footRun" && ctx.foot.start("parked", { noIntro: true }), ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather("clear")), 1)`); await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 60000);
  await P.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), 1)`);
};
/** The same moment on every page: kind at the i-th free kerb. She stands `dx, dz` from it (its own frame). */
exports.force = (P, kind, i = 40, n = 1, need = 0) => P.game(`(() => { ${H}.MO.force = { kind: "${kind}", at: true, i: ${i}, n: ${n}, need: ${need}, rest: false }; const o = ${H}.now()[0]; return o && [o.at.x, o.at.z, o.at.h, o.key]; })()`);
exports.stand = (P, dx, dz) => P.game(`(async () => { const PL = await import("./js/features/town/plan.js"), o = ${H}.now()[0], w = PL.toWorld(o.at.x, o.at.z, {}), h = PL.wH(o.at.h), c = Math.cos(h), s = Math.sin(h), F = ctx.foot.debug.F; F.pos.set(w.x + ${dx} * c + ${dz} * s, 0, w.z - ${dx} * s + ${dz} * c); F.vel.set(0, 0, 0); return true; })()`);
exports.up = P => P.until(`[...${H}.MO.up.values()].some(M => M.h$ && M.h$.pose)`, "the moment is there", 60000);
/** She pulls by herself from now on: 3 on the beat · 1 whenever · 0 only stands there. */
exports.play = (P, q = 3) => P.game(`${H}.pilot(${q})`);
exports.H = H;
