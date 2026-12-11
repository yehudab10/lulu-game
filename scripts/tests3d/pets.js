// 🐾 PETS (roadmap 65, ci/pets; features/pets — the owner 2026-12-11: "a pet store and system in place. Must be viewable for
// all players. Must be integrated nicely."). Played in the real game:
//   • the service: adopting PAYS (never below 0), the cap, a picked name, who comes along, food from the bag, clothes
//   • money only goes IN: nothing here ever raises the wallet
//   PETS_PART=<names> runs only those parts.
const PART = (process.env.PETS_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "pets",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,interiors,pins,unstuck,moves,pets",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`ctx.pets.debug.coins()`);

    await step("service", async () => {
      t.check("ctx.pets is there and on (the test page enabled it)", await g(`!!ctx.pets && ctx.pets.on() === true`));
      t.check("7 species, a dog with 3 looks, each look priced", await g(`(() => { const s = ctx.pets.species(); return s.length === 7 && s[0].id === "dog" && s[0].looks.length === 3 && s.every(x => x.looks.every(l => l.price > 0) && x.names.length >= 6); })()`));
      await g(`(ctx.pets.debug.reset(), ctx.pets.debug.setDay("2026-12-14"), true)`);
      const c0 = await coins();
      const price = await g(`ctx.pets.species()[0].looks[0].price`);
      const a = await g(`ctx.pets.adopt("dog", { look: "fluffy", name: 2 })`);
      await t.frames(3);
      t.check("adopting a dog works and PAYS its fee", a.ok && a.pet.species === "dog" && (await coins()) === c0 - price, JSON.stringify(a));
      t.check("its name is the picked one", a.pet.name === (await g(`ctx.pets.names("dog")[2]`)));
      t.check("the first pet comes along", await g(`ctx.pets.active() && ctx.pets.active().id === ${JSON.stringify(a.pet.id)}`));
      const poor = await g(`(() => { const r = []; for (let i = 0; i < 6; i++) r.push(ctx.pets.adopt("parrot")); return r; })()`);
      await t.frames(3);
      t.check("when she can't pay, nothing is adopted and the wallet never goes below 0", poor.some(r => !r.ok && r.why === "poor") && (await coins()) >= 0 && (await g(`ctx.pets.mine().length`)) <= 4, JSON.stringify(poor.map(r => r.ok || r.why)));
      const f = await g(`ctx.pets.adopt("goldfish", { free: true })`);
      t.check("a free goldfish (a gift) costs nothing and stays home", f.ok && f.price === 0 && f.pet.comes === "home" && !(await g(`ctx.pets.setActive(${JSON.stringify(f.pet.id)})`)));
      while ((await g(`ctx.pets.cap().left`)) > 0) await g(`ctx.pets.adopt("hamster", { free: true })`);
      t.check("the cap: a fifth pet is refused (full)", (await g(`ctx.pets.adopt("turtle", { free: true }).why`)) === "full" && (await g(`ctx.pets.canAdopt("turtle").why`)) === "full");

      // food + clothes
      await g(`(ctx.pets.debug.S.list[0].mood = 40, true)`);
      t.check("no food yet → feed says none", (await g(`ctx.pets.feed().why`)) === "none");
      const c1 = await coins();
      const b = await g(`ctx.pets.buy("kibble")`);
      await t.frames(3);
      t.check("a bag of kibble is paid for and lands in the bag", b.ok && (await coins()) === c1 - b.price && (await g(`ctx.pets.bag().kibble`)) === 5, JSON.stringify(b));
      t.check("feeding raises the mood and uses the bag", (await g(`ctx.pets.feed().ok`)) && (await g(`ctx.pets.active().mood`)) > 40 && (await g(`ctx.pets.bag().kibble`)) === 4);
      t.check("a free bandana goes straight on (everyone will see it)", (await g(`ctx.pets.give("bandana", { pet: ctx.pets.active().id }).ok`)) && (await g(`ctx.pets.active().wear.neck`)) === "bandana");
      t.check("the wire form of the active pet is ≤ 9 characters and reads back", await g(`(() => { const w = ctx.pets.toWire(ctx.pets.debug.S.list[0]); const b = ctx.pets.fromWire(w); return w.length <= 9 && b.sp === "dog" && b.wear.neck === "bandana"; })()`));
      t.check("pets wait at the shul's + the courtroom's door, come into her home", await g(`ctx.pets.waitsAt("shul") && ctx.pets.waitsAt("courtroom") && ctx.pets.waitsAt("casino") && !ctx.pets.waitsAt("home")`));
      const cEnd = await coins();
      await g(`(() => { for (let i = 0; i < 20; i++) { ctx.pets.petted(); ctx.pets.played(); ctx.pets.trick(null, "sit"); } return true; })()`);
      await t.frames(5);
      t.check("petting, playing and tricks never pay a coin (earn is off in this page)", (await coins()) === cEnd);
    });
  },
};
