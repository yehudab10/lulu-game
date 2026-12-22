// 🏛️ A house of hers made way for an empty lot (features/realestate/gone.js): the list of doors is exactly what the towns' clearings
// took (both towns built with and without them); a player who owned one, paid in full / with a tenant / with a mortgage / with the
// bank's loan / long paid off, gets back every coin she put in before her day starts, owes nothing, and her realtor writes.
const OWN = (town, address, o) => Object.assign({ town, address, label: "house", kind: "house", rooms: 3, model: "x", lx: 0, lz: 0, day: 1, via: "cash", since: 1 }, o);
const CASH = "midwood:-27:58", MORT = "midwood:-178:191", LOAN = "lakewood:166:88", DONE = "lakewood:212:88", STAYS = "midwood:-14:58", ODD = "midwood:9999:9999";
const L = JSON.stringify;
module.exports = {
  name: "realestategone", viewport: { width: 640, height: 360 }, query: "&enable=town,realestate,bank,works,bigidea,homes,foot,world,day,phone",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { f: {
    home: { startAt: { town: "midwood", key: CASH, label: "175 Avenue L", door: { x: 1, z: 1 }, face: 0 } },
    realestate: {
      owned: { [CASH]: OWN("midwood", "175 Avenue L", { paid: 14500, price: 14700 }), [MORT]: OWN("midwood", "227 E 8th St", { paid: 3200, price: 16000, via: "mortgage" }), [LOAN]: OWN("lakewood", "161 Carpool Ln", { paid: 1800, price: 9000, via: "mortgage" }), [DONE]: OWN("lakewood", "177 Carpool Ln", { paid: 1800, price: 9000, via: "mortgage" }) },
      mortgage: { [MORT]: { address: "227 E 8th St", town: "midwood", price: 16000, down: 3200, loan: 12800, fee: 1280, total: 14080, days: 20, perDay: 704, paid: 1800, n: 3, missed: 0, start: 1, last: 99999, due: false, paidIn: 5000 } },
      rent: { [CASH]: { tenant: 1, since: 1, pile: 300 } }, decor: { [CASH]: { rug: "x" } },
    },
    bank: { v: 1, played: 9, book: { loans: { [LOAN]: { id: LOAN, kind: "home", what: LOAN, label: "161 Carpool Ln", lender: "bank", principal: 7200, fee: 720, total: 7920, paid: 2000, per: 660, terms: 12, n: 3, due: 660, missed: 0, extra: 0, opened: 1 } } } },
  } },
  async run(t) {
    const g = t.game, coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), S = `ctx.realestate.debug.S`;
    if (!await t.until(`__lulu3d.ctx.realestate && __lulu3d.ctx.realestate.count() === 0`, "none of the four houses is hers any more, before the day starts", 20000)) return void console.log(await g(`JSON.stringify(${S}.owned)`));
    const want = 1000 + 14500 + 300 + 5000 + 3800 + 9000, got = await coins(); t.check(`every coin she put in came back: 14,500 + 300 rent, 3,200 + 1,800, 1,800 + 2,000, 9,000 → ${got}`, got === want, [got, want]);
    t.check("no mortgage, no loan, no tenant, no decor map left behind", await g(`!Object.keys(${S}.mortgage).length && !Object.keys(${S}.rent).length && !Object.keys(${S}.decor).length && !ctx.bank.loanOn(${L(LOAN)})`));
    t.check("her mornings are at Ima's again", await g(`ctx.home.startAt === null`));
    await g(`(L3.setState("playing"), true)`); await t.until(`(ctx => ctx.realestate.debug.S.tell.length === 0)(__lulu3d.ctx)`, "her realtor writes", 20000);
    const msgs = await g(`JSON.stringify(ctx.phone.inbox.list ? ctx.phone.inbox.list() : (window.__lulu3d.ctx.phone.inbox.all || null))`).catch(() => ""); const raw = await t.L(`localStorage.getItem("lulu3dSave")`);
    t.check("four messages, each with its address and its coins", ["175 Avenue L", "227 E 8th St", "161 Carpool Ln", "177 Carpool Ln"].every(a => (msgs + raw).includes(a)) && /5,000/.test(msgs + raw) && /3,800/.test(msgs + raw), msgs.slice(0, 300));
    // a new phone: only the relay remembers. Once, never twice
    const back = async () => { const c = await coins(); await g(`(ctx.realestate.registry.claim("lakewood:187:89", { town: "lakewood", address: "a house in Lakewood", paid: 0, price: 0, restored: true, via: "restored" }), ctx.realestate.debug.GONE.sweep(), true)`); return (await coins()) - c; };
    t.check("a house only the relay remembers is paid once at its price", await back() === 11000 && await back() === 0 && await g(`ctx.realestate.count() === 0`));
    // the list is exactly what the clearings took; anything else that's missing is settled in its town
    const list = await t.L(`import("./js/features/realestate/gone.js").then(m => Object.keys(m.GONE))`), took = [];
    for (const town of ["midwood", "lakewood"]) {
      await g(`(ctx.town.load("${town}"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, town + " loads", 90000)) return;
      const ids = async () => { await g(`ctx.town.enter({ town: "${town}", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.homes().length > 40`, "in " + town, 60000); return g(`ctx.realestate.homes().map(r => r.id)`); };
      const now = await ids(); t.check(`${town}: none of the doors on the list stands`, !now.some(i => list.includes(i)));
      if (town === "midwood") { const c = await coins(); await g(`(ctx.realestate.registry.claim(${L(ODD)}, { town: "midwood", address: "1 Nowhere Ct", paid: 700, price: 700, model: "x", lx: 9999, lz: 9999 }), ctx.realestate.registry.claim(${L(now[0])}, { town: "midwood", address: "here", paid: 5, price: 5 }), ctx.realestate.debug.W.town = null, true)`); await t.until(`!__lulu3d.ctx.realestate.owns(${L(ODD)})`, "a door nobody listed, gone too: settled here", 20000); t.check("…every coin of it, and the house that stands is still hers", await coins() === c + 700 && await g(`ctx.realestate.owns(${L(now[0])})`)); }
      await g(`(() => { const d = ctx.town.def; window.__cl = d.clearings; d.clearings = []; return true; })()`); await g(`(ctx.town.leave(), true)`); await t.frames(10); const before = await ids(); await g(`(ctx.town.def.clearings = window.__cl, ctx.town.leave(), true)`); await t.frames(10); took.push(...before.filter(i => !now.includes(i)));
    }
    t.check(`the list is exactly what the lots took (${took.length} doors)`, took.length === list.length && took.every(i => list.includes(i)), { missing: took.filter(i => !list.includes(i)), extra: list.filter(i => !took.includes(i)) });
  },
};
