// 🍯 HALVA FOR GLATT MAHAL (ci/polish-connect part 7): the favor with four stops. Wherever she is with it, the Map's line and light say
// what comes next (they kept saying "the end of the shuk" on Ima's porch), she says it herself, the cashier sees it come in, and the
// thanks come in the same room, two steps from Mr. Pinter. Shira never calls full bags "nothing"; the list has no "0.6 mi" in a plane.
module.exports = {
  name: "halva", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,useit,foot,homes,interiors,phone,perks,shops,jerusalem,telaviv,purpose,airport,abroad,market,law,trade,connect,talk,discover,pins,day,react,earn&abroad=il&town=jerusalem&randomCalls=0",
  save2d: { totalCoins: 5000 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = `window.__interiors.room`, TD = `ctx.trade.debug`;
    const row = () => g(`(ctx.talk.heard().find(x => x.id === "fv:carton") || null)`), st = () => g(`(ctx.talk.debug.S.favors.carton || {}).st`);
    // (a room's bubble is painted on a canvas: what its say() was given is what was on the screen)
    await t.L(`import("./js/features/interiors/fx.js").then(m => { const P = m.Bubbles.prototype, say = P.say; window.__said = []; P.say = function (text, ...a) { window.__said.push(String(text)); return say.call(this, text, ...a); }; })`);
    const heard = async (re, ms = 14000) => t.until(`[...document.querySelectorAll(".fbub")].map(e => e.textContent).concat(window.__said).some(x => ${re}.test(x))`, "said: " + re, ms);
    const talk = async (done, re, max = 90) => { for (let i = 0; i < max; i++) { if (await g(done)) return true; const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`), k = re ? o.findIndex(x => re.test(x)) : -1;
      if (k >= 0) { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}])`); await t.frames(4); } else { if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(6); } } return false; };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, ${TD}.reset(), ${TD}.FORCE.day = 100, ctx.talk.debug.reset(), ctx.talk.debug.S.been.israel = 1, ctx.talk.debug.S.favors.carton = { st: "asked", at: Date.now() }, ctx.emit ? ctx.emit("town:enter", { town: "jerusalem" }) : L3.emit("town:enter", { town: "jerusalem" }), true)`);
    t.check("in Jerusalem she says what she came for", await heard("/The end of the shuk/", 16000));
    let r = await row(); t.check("the Map: Kilo & Sons, the shuk", !!r && /Kilo & Sons/.test(r.hint) && r.pin === "jlm:shuk", JSON.stringify(r));
    await g(`ctx.pins.ping("jlm:shuk", { from: "talk" })`);
    // (the pin's own chip, "the shuk · 70 m", is true and stays: it's the LIST's line that must not say "0.6 mi back" over here)
    t.check("the list's line has no distance overseas", !/\d(\.\d)? mi|\d m\b/.test(await t.L(`(document.querySelector(".day-chip:not(.pin-chip)") || {}).textContent || ""`)), await t.L(`(document.querySelector(".day-chip:not(.pin-chip)") || {}).textContent || ""`));
    await g(`(ctx.trade.buy("bag"), ctx.trade.buy("halva"), true)`);
    t.check("bought: she says it has to fly", await heard("/Now it has to fly/")); r = await row();
    t.check("…and the Map's light moved on to the ride to the airport", /fly it home/.test(r.hint) && r.pin === "sherut:jerusalem" && await g(`ctx.pins.current`) === "sherut:jerusalem", JSON.stringify([r, await g(`ctx.pins.current`)]));
    // Ben Gurion: the bag is weighed, and Shira sees it
    const line = await g(`(() => { let said = ""; window.__sh = ctx.trade.carrying; return window.__sh; })()`);
    t.check("Shira knows her bags aren't empty", line === true);
    await g(`ctx.trade.checkin({ disposed: false, choose: async () => 0, say: async () => {} }, { dir: "back", sp: { who: "Shira" } })`); await t.frames(4); r = await row();
    t.check("in the hold: the customs desk at JFK is next", /customs/.test(r.hint) && r.pin === "hw:jfk", JSON.stringify(r));
    await g(`(ctx.abroad.debug.setRegion("us"), L3.emit("abroad:landed", { dir: "back" }), ctx.abroad.debug.JFK.landAtJfk(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "terminal"`, "landed at JFK", 90000)) return;
    t.check("no light on anything over the sea once she's back", !/^(jlm|sherut)/.test(String(await g(`ctx.pins.current`))), String(await g(`ctx.pins.current`)));
    await t.frames(30); t.check("…nor a distance on the list's line in a room", !/\d(\.\d)? mi|\d m\b/.test(await t.L(`(document.querySelector(".day-chip:not(.pin-chip)") || {}).textContent || ""`)));
// (put up and measured in one go: the room writes its own ✋ again on its next step)
    t.check("a long ✋ stays on an upright screen", await t.L(`import("./js/hud.js").then(H => { H.prompt("🛂 Passport control · stamped · TKA 36 boards in 1:10 · Gate 18 · go to Gate 18"); const r = document.querySelector(".hud-slot.bottom .prompt").getBoundingClientRect(); H.prompt(""); return r.width > 100 && r.left >= 4 && r.right <= innerWidth - 4; })`));
    await g(`(${R}.hots.find(h => h.id === "tradeCustoms").action(${R}), true)`); await talk(`${TD}.S.where === "" && !ctx.dialogOpen`, /Declare/);
    t.check("declared: she knows whose it is", await heard("/Mr. Pinter won't believe it/")); r = await row();
    t.check("…and the Map says where it's bought", /Mr\. Pinter/.test(r.hint) && /:market$/.test(r.pin), JSON.stringify(r));
    // Glatt Mahal
    await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the terminal", 30000); await t.frames(10);
    await g(`(ctx.interiors.marketStore.enter({ exit: () => {}, door: "market", from: "foot" }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "marketStore"`, "in Glatt Mahal", 60000)) return;
    await g(`(() => { const r = ${R}, c = r.byId.cashier || r.byId.manager; r.lulu.obj.position.set(c.p.obj.position.x + 0.6, 0, c.p.obj.position.z + 1.6); return true; })()`);
    t.check("the cashier sees it come in", await heard("/Is that the HALVA/", 24000));
    await g(`(${R}.use(${R}.hots.find(h => h.id === "manager")), true)`); await talk(`${TD}.S.home.length === 0`, /halva/); await talk(`!ctx.dialogOpen`, /Not now|‹/);
    t.check("sold to Mr. Pinter: it counted", ["did", "over"].includes(await st()), await st());
    t.check("…and the thanks come right there, nobody walks out and in again", await heard("/By the CARTON/", 24000) && await st() === "over", await st());
    t.check("…with the plate from the back", await t.until(`__lulu3d.ctx.perks.has("fed")`, "fed", 6000));
  },
};
