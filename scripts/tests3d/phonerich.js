// 📱💼 THE PHONE OF SOMEBODY WHO OWNS THINGS (ci/bugs-money): five cars, three homes, an account — what a new player's phone never shows.
//   • Map: a chip (Shops, Town…) shows places, never only the names of towns; a car's picture stands beside its words
//   • Contacts › the realtor: the address can be read beside "Go there"; why she can't go is said on the handset, not behind it
//   • Stocks: the companies stand in one column
module.exports = {
  name: "phonerich", viewport: { width: 390, height: 844 }, hasTouch: true, minutes: 1,
  query: "&enable=all,stocks,trade", save2d: { totalCoins: 200000, ownedSkins: ["pink", "gold", "ninja", "red", "lime", "ocean"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true },
  async run(t) {
    const g = t.game, L = t.L, open = async (app, arg) => { await g(`(ctx.phone.closePhone(), 1)`); await t.frames(3); await g(`ctx.phone.openPhone(${JSON.stringify(app)}, ${JSON.stringify(arg || null)})`); await t.frames(6); };
    // ⚙️ Settings: the rows other features add stand like the game's own (the name left, the value right)
    await L(`import("./js/core/screens.js").then(m => (m.showSettings(() => m.showTitle(true)), 1))`); await t.frames(4);
    const sr = await L(`[...document.querySelectorAll("#screenCard .btn.setting")].map(b => { const n = b.firstElementChild.getBoundingClientRect(), r = b.getBoundingClientRect(), v = b.querySelector(":scope > b"); return { t: b.innerText.replace(/\\s+/g, " ").slice(0, 24), l: Math.round(n.left - r.left), r: v ? Math.round(r.right - v.getBoundingClientRect().right) : 14 }; })`);
    t.check("Settings: every name on the left, every value on the right", sr.length > 15 && sr.every(x => Math.abs(x.l - sr[0].l) <= 2 && Math.abs(x.r - sr[0].r) <= 2), JSON.stringify(sr.filter(x => Math.abs(x.l - sr[0].l) > 2 || Math.abs(x.r - sr[0].r) > 2)));
    await L(`import("./js/core/screens.js").then(m => (m.showTitle(true), 1))`); await t.frames(4);
    await t.click(/PLAY/); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "home, on foot", 60000); await t.frames(20);
    await g(`ctx.realestate.listings().slice(0, 3).map(h => ctx.realestate.debug.buyNow(h.id))`);

    await open("lapmap");
    for (const c of ["", "shops", "town", "help"]) {
      await L(`(() => { const b = document.querySelector('#lpApp [data-pcat="${c}"]'); if (b) b.click(); return 1; })()`); await t.frames(4);
      const r = await L(`(() => { const on = e => e.offsetParent !== null, A = [...document.querySelectorAll("#lpApp .pin-grp, #lpApp .pin-row")].filter(on), bare = A.filter((e, i) => e.matches(".pin-grp") && !(A[i + 1] && A[i + 1].matches(".pin-row"))).map(e => e.innerText); return { rows: A.filter(e => e.matches(".pin-row")).length, bare }; })()`);
      t.check(`Map › ${c || "all"}: places, and no town's name with nothing under it`, r.rows > 0 && !r.bare.length, JSON.stringify(r));
    }
    const car = await L(`(() => { const e = [...document.querySelectorAll("#lpApp .cars-row")].filter(e => e.offsetParent); return e.map(e => { const a = e.querySelector(".lp-av").getBoundingClientRect(), b = e.querySelector(".lp-tx").getBoundingClientRect(); return b.left >= a.right && b.top < a.bottom; }); })()`);
    t.check("Map: a car's picture beside its words", car.length >= 4 && car.every(Boolean), JSON.stringify(car));

    await open("community", { org: "ct:realtor" });
    if (!await L(`!!document.querySelector("#lpApp .re-mine")`)) await L(`(() => { const m = document.querySelector("#lpApp .lp-more"); if (m) m.click(); const b = [...document.querySelectorAll("#lpApp button")].find(b => /The realtor/.test(b.textContent)); if (b) b.click(); return 1; })()`);
    await t.frames(4);
    const w = await L(`[...document.querySelectorAll("#lpApp .re-mine .lp-tx b")].map(b => Math.round(b.getBoundingClientRect().width))`);
    t.check("the realtor: every address of hers can be read", w.length === 3 && w.every(x => x > 60), JSON.stringify(w));
    await L(`import("./js/features/realestate/goto.js").then(m => { m.GO.last = performance.now() / 1000; return 1; })`);
    const at = await L(`(() => { const r = document.querySelector("#lpApp .re-go").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); await t.page.touchscreen.tap(...at); await t.frames(2);
    const say = await L(`(e => ({ on: e.classList.contains("on"), t: e.textContent }))(document.getElementById("lpToast"))`);
    t.check("Go there, too soon: the handset says why", say.on && /Wait \d+ more/.test(say.t), JSON.stringify(say));

    // a car in the impound: Tuvia doesn't say in one breath that all her cars are home and that this one isn't
    await g(`(ctx.cars.leaveAt("gold", { kind: "impound", town: "midwood" }), 1)`); await open("community");
    await L(`(() => { const m = document.querySelector("#lpApp .lp-more"); if (m) m.click(); const b = [...document.querySelectorAll("#lpApp button")].find(b => /Tuvia/.test(b.textContent)); if (b) b.click(); return 1; })()`); await t.frames(4);
    const tv = await L(`document.querySelector("#lpApp").innerText`);
    t.check("Tuvia: a car in the impound, and not \"all your cars are home\"", /impound/i.test(tv) && !/All your cars are home/.test(tv), tv.replace(/\s+/g, " ").slice(0, 200));
    const nm = await L(`import("./js/features/yacht/data.js").then(m => m.NAMES.map(n => "The " + m.bare(n)))`);
    t.check("no ship is \"The The\" anything", nm.length > 3 && nm.includes("The Wet Mistake") && !nm.some(n => /the the /i.test(n)), nm.join(" · "));

    // a long clue is kept whole, and once
    const nt = await L(`import("./js/features/homes/safes.js").then(async m => { const { save3d } = await import("./js/core/save.js"), h = { key: "midwood:9:9", town: "midwood", name: "Test", cast: [], names: {} }, long = "From EVERYBODY: " + "the year they bought the house, ".repeat(9) + "and the last number is 463."; m.note(h, long); m.note(h, long); const r = save3d.f.safes.h[h.key]; const out = r.notes.map(n => n.s); delete save3d.f.safes.h[h.key]; return { n: out.length, end: out[0].slice(-12) }; })`);
    t.check("a house's notes: the whole clue, once", nt.n === 1 && /463\.$/.test(nt.end), JSON.stringify(nt));
    // what she brought to sell: sentences across the page, not columns a word wide
    await g(`(ctx.trade.debug.on(), ctx.trade.debug.give("halva", 2), 1)`); await open("mine", { pin: "trade" });
    await open("mine"); const two = await L(`[...document.querySelectorAll("#lpApp .lp-own b")].map(b => b.textContent.trim()).filter(x => /^\\p{Extended_Pictographic}/u.test(x))`);
    t.check("My stuff: no row shows its picture twice", !two.length, two.join(" | ")); await open("mine", { pin: "trade" });
    const tw = await L(`[...document.querySelectorAll("#lpApp .lp-card p")].map(e => Math.round(e.getBoundingClientRect().width))`);
    t.check("Trade: each line as wide as the page", tw.length > 0 && tw.every(w => w > 240), JSON.stringify(tw));

    await g(`(ctx.stocks.account(true), 1)`); await open("mine", { pin: "stocks" });
    const x = await L(`[...new Set([...document.querySelectorAll("#lpApp .sk-t .nm")].map(e => Math.round(e.getBoundingClientRect().left)))]`);
    t.check("Stocks: the names in one column", x.length === 1, JSON.stringify(x));
  },
};
