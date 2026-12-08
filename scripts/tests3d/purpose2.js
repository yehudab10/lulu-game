// 🧭 PURPOSE, stage 2a (features/purpose, ci/purpose; plan: 3d/docs/next/ci-purpose.md › 2a + "With the phone store") —
// THE WEEK + HER ERRANDS ON THE MAP:
//   • 📅 Ima's list names the weekday's errand: Thursday = the big shop at Glatt Mahal, Friday = a challah + flowers,
//     Sunday = Abba's dry cleaning; other days (and Shabbos) = the hash, the same list as with the switch off
//   • 💐 Friday's errand has two stops, either order; its words + its beam follow what's left; done only with both
//   • 📍 from the Kumquat 7 Pro (ctx.phonestore.can("needs")) an open errand with a door in town is a pin + a row on the
//     📱 Map; a Mini: nothing; the Max's radar glow (ctx.phonestore.glowNear) lights near one, not far
//   • the switch off → no named errand, no Friday errand, no row; nobody's list moves
module.exports = {
  name: "purpose2",
  viewport: { width: 390, height: 844 },
  query: "&enable=world,foot,town,interiors,day,law,cars,garage,phone,pins,homes,perks,market,seasons,clothes,shops,storefronts,phonestore,purpose&phonestore=1",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const P = `ctx.purpose`, SW = `ctx.purpose.debug.SWITCH`;
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    const listOn = d => g(`ctx.day.debug.date(${d})`);
    const notes = () => t.L(`import("./js/features/pins/map.js").then(m => m.MAP_NOTES.map(n => { try { return n.html() || ""; } catch (e) { return "ERR " + e; } }).join(" "))`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🧭 stage 2 on in this test (&enable=purpose)", await g(`${P}.stage(2) === true && ${P}.needsOn === true`));

    // ════ 📅 the week ════
    await step("week", async () => {
      const thu = await listOn(20261210), fri = await listOn(20261211), sat = await listOn(20261212), sun = await listOn(20261213);
      t.check(`Thursday: the big shop at Glatt Mahal (${thu[0]})`, thu[0] === "glattmahal");
      t.check(`Friday: challah + flowers (${fri[0]})`, fri[0] === "purposeFriday");
      t.check(`Sunday: Abba's dry cleaning (${sun[0]})`, sun[0] === "town");
      t.check(`Shabbos: nothing named — the hash, never the Friday errand (${sat[0]})`, sat[0] !== "purposeFriday");
      t.check("…the job + the silly one stay the hash's (3 items)", thu.length === 3 && fri.length === 3);
      const tueOn = await listOn(20261208);
      await g(`(${SW}.s2 = false, true)`);
      const tueOff = await listOn(20261215), tueOff2 = await listOn(20261208), friOff = await listOn(20261218);
      t.check(`a Tuesday is the same list with the switch on or off (${tueOn} · ${tueOff2})`, tueOn.join() === tueOff2.join());
      t.check(`switch off: a Friday is the hash's, no Friday errand (${friOff[0]})`, friOff[0] !== "purposeFriday" && !friOff.includes("purposeFriday") && tueOff.length === 3);
      t.check("switch off: ctx.purpose.needsOn is false", !(await g(`${P}.needsOn`)));
      await g(`(${SW}.s2 = true, true)`);
    });

    // ════ 💐 Friday's two stops ════
    await step("friday", async () => {
      await listOn(20261211);
      await g(`(ctx.day.debug.activate(), true)`);
      const row = () => g(`(ctx.day.list().find(r => r.id === "purposeFriday") || {})`);
      const r0 = await row();
      t.check(`the errand's words name both stops: "${r0.text}"`, /challah/i.test(r0.text || "") && /flowers/i.test(r0.text || ""));
      t.check("…its beam is over Challah-Day Inn", await g(`${P}.debug.WEEK.F && ctx.day.ITEMS.errand.find(x => x.id === "purposeFriday").place === "bakery"`));
      await emit("shops:good", { place: "pizza", id: "slice", price: 3 });
      t.check("a slice at the pizza shop is not the bakery", !(await g(`${P}.debug.WEEK.F.bakery`)));
      await emit("shops:good", { place: "bakery", id: "babka", price: 9 });
      const r1 = await row();
      t.check(`the bakery done → the words say the flowers: "${r1.text}"`, /flowers/i.test(r1.text || "") && !/challah/i.test(r1.text || "") && !r1.done);
      t.check("…and the beam leaves the bakery (the florist has no town spot)", await g(`ctx.day.ITEMS.errand.find(x => x.id === "purposeFriday").place == null`));
      await emit("shops:good", { place: "bakery", id: "rugelach", price: 4 });
      t.check("a second bakery buy: still not done", !(await row()).done);
      await emit("storefronts:act", { id: "FLOWERS BY FRIDAY", cost: 5 });
      t.check("💐 both stops → the Friday errand is done", (await row()).done === true);
      // the other order, another Friday
      await listOn(20261225);
      await g(`(ctx.day.debug.activate(), true)`);
      const r3 = await row();          // (its words are read first — the day turns over when the errand is next looked at)
      t.check("a new Friday starts fresh", !r3.done && /challah/i.test(r3.text || "") && /flowers/i.test(r3.text || "") && !(await g(`${P}.debug.WEEK.F.bakery || ${P}.debug.WEEK.F.flowers`)));
      await emit("storefronts:act", { id: "RUGELACH RUSH", cost: 5 });
      t.check("another storefront is not the florist", !(await g(`${P}.debug.WEEK.F.flowers`)));
      await emit("storefronts:act", { id: "FLOWERS BY FRIDAY", cost: 5 });
      const r2 = await row();
      t.check(`flowers first → the words say the challah: "${r2.text}"`, /challah/i.test(r2.text || "") && !r2.done);
      await emit("shops:good", { place: "bakery", id: "challah", price: 12 });
      t.check("…then the bakery → done", (await row()).done === true);
      t.check("the Friday stops are saved (a reload keeps them)", await t.L(`import("./js/core/save.js").then(m => { const s = m.store("purposeWeek", {}); return s.day === 20261225 && s.bakery && s.flowers; })`));
    });

    // ════ 📍 her errands on the Map ════
    await step("map", async () => {
      // (the phone store's radar hook, as it will be: a stand-in until it lands — purpose registers on the next town:enter)
      await g(`(ctx.phonestore.glowNear || (ctx.phonestore.glowNear = f => { window.__glow = f; }), true)`);
      await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
      if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000)) return;
      if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
        if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
        await g(`(ctx.town.load("midwood"), true)`);
        if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
        await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      }
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
      await listOn(20261210);              // a Thursday: Glatt Mahal is on the list
      await g(`(ctx.day.debug.activate(), true)`);
      t.check("(Thursday's list: Glatt Mahal)", (await g(`ctx.day.list()[0].id`)) === "glattmahal");
      t.check("a Mini (her phone today): no pins, no row", !(await g(`ctx.phonestore.can("needs")`)) && !/Ima's list/.test(await notes()));
      // a 7 Pro: can("needs") (the phone store adds it — a stand-in here when it hasn't yet)
      await g(`(() => { const o = ctx.phonestore.can; if (!o("needs") && !window.__canStub) { window.__canStub = o; ctx.phonestore.can = k => (k === "needs" ? true : o(k)); } return true; })()`);
      const ns = await g(`${P}.debug.NEEDS.openNeeds()`);
      const mk = await g(`(() => { const s = ctx.town.spot("market"); return s && { x: s.x, z: s.z }; })()`);
      t.check(`a 7 Pro: Glatt Mahal is a pin, at its door (${JSON.stringify(ns)})`, ns.length === 1 && ns[0].id === "glattmahal" && !!mk && Math.hypot(ns[0].x - mk.x, ns[0].z - mk.z) < 0.5);
      const row = await notes();
      t.check(`…and the Map's row says it: "${(row.match(/Ima's list[^<]*/) || [""])[0]}"`, /Ima's list · 1 to go/.test(row));
      // the Max's radar
      const glow = await g(`(() => { const f = window.__glow; if (typeof f !== "function") return "no hook"; const s = ctx.town.spot("market"); return { near: f(s.x + 10, s.z), far: f(s.x + 400, s.z) }; })()`);
      t.check(`📡 the radar glows by Glatt Mahal, not far away (${JSON.stringify(glow)})`, glow === "no hook" ? !!(await g(`ctx.phonestore.glowNear && !window.__glow`)) : glow.near === true && glow.far === false);
      // the picture: the 📱 Map with the pin
      await g(`(ctx.phone.openPhone("lapmap"), true)`);
      await t.frames(15);
      await t.shot("purpose-needs-map");
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(5);
      // done → the pin goes
      await emit("market:shopping", { total: 30, town: "midwood" });
      t.check("the shop done → no pin, no row", (await g(`${P}.debug.NEEDS.openNeeds().length`)) === 0 && !/Ima's list/.test(await notes()));
      // declined → nothing
      await listOn(20261217);
      await g(`(ctx.day.debug.activate(), ctx.day.decline(), true)`);
      t.check("'not today' on the list → no pins", (await g(`${P}.debug.NEEDS.openNeeds().length`)) === 0);
      await g(`(ctx.day.undecline(), true)`);
      t.check("…changed her mind → the pin is back", (await g(`${P}.debug.NEEDS.openNeeds().length`)) === 1);
      await g(`(${SW}.s2 = false, true)`);
      t.check("switch off: no row on the Map", !/Ima's list/.test(await notes()));
      await g(`(${SW}.s2 = true, window.__canStub && (ctx.phonestore.can = window.__canStub), true)`);
    });

  },
};
