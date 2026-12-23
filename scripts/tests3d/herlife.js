// 🪪 THE REST OF THE GAME KNOWS (ci/polish-connect part 11): a player of three weeks with a home in Lakewood, a warrant, a car on a loan and a cat.
// A day that starts in Lakewood starts in LAKEWOOD on a fresh start too (it was Ima's porch, every time); the lens isn't in a tree; the ✋ at a door
// is the door's, not the cat's; Ima, the desk and the street know she's wanted; Knish comes with the paper, Mendy when a payment didn't.
module.exports = {
  name: "herlife", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,town,interiors,memory,realestate,decor,houseitems,cars,garage,phone,homes,perks,law,connect,talk,react,bank,pets,market,cityhall&randomCalls=0",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 25, drives: 19, wayHint: 1 } } },
  async run(t) {
    const g = t.game, D = "ctx.guests.debug", R = "window.__interiors.room", dlg = () => t.L(`document.querySelector("#dialog").innerText.replace(/\\s+/g, " ")`);
    const step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const start = async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot", 90000); };
    if (!await start()) return;
    await g(`(ctx.law.addWarrant(["SHOPLIFTING A HERRING"]), 1)`);

    await step("Ima", async () => {
      t.check("Ima, up from the table: about the picture at the precinct, not about bowling", await g(`(() => { for (const f of ctx.houseHours.words) { const w = f(); if (w) return /precinct|police/.test(w.line || w); } return false; })()`));
      const st = q => t.L(`import("./js/features/connect/standing.js").then(m => { const C = __lulu3d.ctx.talk.debug.LC, p = m.pickStanding({ kind: "${q}", urgent: true, c: C, told: {}, now: 1, gap: 0 }); return p && p.text; })`);
      const l = [await st("law"), await st("street"), await st("food")];
      t.check("the desk officer, the street and the pizza man know it too, each their own way", l.every(Boolean) && /window/.test(l[0]) && new Set(l).size === 3, l.join(" | "));
    });

    let id = "";
    await step("a house in Lakewood", async () => {
      await g(`(ctx.foot.end("test"), L3.setState("playing"), ctx.town.load("lakewood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood" && __lulu3d.ctx.realestate.listings().length > 0`, "in Lakewood", 30000)) return;
      id = await g(`(() => { for (const h of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(h.id)) return h.id; return ""; })()`);
      await t.L(`import("./js/features/realestate/market.js").then(m => { const C = __lulu3d.ctx; C.home.setStartAt(C.realestate.debug.startAtFor(m.lookup(${JSON.stringify(id)}))); C.pets.adopt("cat", { name: "Knish" }); return 1; })`);
      await t.L(`import("./js/core/save.js").then(s => { s.saveNow(); s.flushShared && s.flushShared(); return 1; })`);
      if (!await t.boot(module.exports.query)) return;
      t.check("(a fresh start: Lakewood isn't in yet when ▶ PLAY is pressed)", !(await g(`ctx.town.loaded("lakewood")`)) && (await g(`ctx.playGateInfo().ready`)) === false);
      if (!await start()) return;
      t.check("her day starts at her own door in Lakewood, not on Ima's porch", (await g(`ctx.town.id`)) === "lakewood" && await g(`Math.hypot(ctx.foot.pos.x - ctx.home.startAt.door.x, ctx.foot.pos.z - ctx.home.startAt.door.z) < 3`), await g(`ctx.town.id`));
      await t.frames(60);
      const bad = await t.L(`import("./js/features/foot/jump.js").then(J => { const C = __lulu3d.ctx, c = C.camera.position, p = C.foot.pos; return J.lineBlock(C.foot.debug.F, { x: c.x, y: c.y, z: c.z }, { x: p.x, y: 1.3, z: p.z }); })`);
      t.check("…and the first picture isn't taken from inside a tree", bad < 1, String(bad));
      t.check("the street in Lakewood knows she's new; Midwood knows she moved", await t.L(`import("./js/features/connect/standing.js").then(m => { const by = id => m.STANDING.find(s => s.id === id); return !!by("newInLakewood").has({ town: "lakewood" }) && !by("newInLakewood").has({ town: "midwood" }) && !!by("movedAway").has({ town: "midwood" }); })`));
    });

    await step("the cat", async () => {
      await t.until(`/PET KNISH|GO INTO YOUR HOUSE/.test((document.querySelector("#slot-bottom .prompt") || {}).textContent || "")`, "a ✋ at her door", 10000);
      const l = await t.L(`import("./js/features/pets/world.js").then(() => { const C = __lulu3d.ctx, F = C.foot.debug.F, a = C.home.startAt.door; F.pos.set(a.x, 0.05, a.z); const sp = C.foot.spots().find(s => { try { return s.short === "PET"; } catch (e) { return false; } }), was = sp.pos; sp.pos = () => ({ x: F.pos.x + 0.3, z: F.pos.z }); try { const o = C.foot.debug.interactables(); return o && o.label; } finally { sp.pos = was; } })`);
      t.check("with the cat at her feet, the ✋ at her door is the door", /GO INTO YOUR HOUSE/.test(l || ""), String(l));
    });

    const home = async () => { await g(`ctx.realestate.goIn(${JSON.stringify(id)}, "owner")`); return t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready`, "in her house", 60000); };
    const out = async () => { await g(`(__interiors.force.escape = false, ${R}.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(6); };
    const answer = async re => { for (let i = 0; i < 40; i++) { if (re.test(await dlg())) return t.click(re); await t.tap(0); await t.frames(8); } return false; };
    const visit = async (who, re) => {
      await g(`(${D}.TUNE.first = [1, 1], ${D}.TUNE.from = 0, ${D}.TUNE.to = 24, ${D}.S.came = "", 1)`);
      if (!await home() || !await t.until(`${"__lulu3d.ctx.guests.debug"}.G.st === "knock"`, "a knock", 40000)) return "";
      await g(`(() => { const r = ${R}, h = r.hots.find(x => x.id === "guestDoor"); r.lulu.obj.position.set(h.x, 0, h.z - 0.5); r.use(h); return 1; })()`);
      await t.until(`${who}.test(document.querySelector("#dialog").innerText)`, "it's " + who, 15000); await answer(re);
      for (let i = 0; i < 60 && await g(`!!${D}.G.st`); i++) { if (await t.L(`__lulu3d.ctx.dialogOpen`)) await t.tap(0); await t.frames(10); }
      return g(`${D}.S.last && ${D}.S.last.id`);
    };
    await step("Knish", async () => {
      const c0 = await g(`L3.wallet.coins`), who = await visit("/Knish/i", /Take it down/);
      t.check("wanted: Knish comes to her door with the paper; paid there, her file is clean", who === "knish" && (await g(`ctx.law.warrants.length`)) === 0 && c0 - (await g(`L3.wallet.coins`)) === 90, `${who} ${c0} → ${await g(`L3.wallet.coins`)}`);
      await out();
    });
    await step("a card", async () => {
      // (the bank's letter open in front of her mailbox: the pad is the letter's)
      await g(`(() => { const F = ctx.foot.debug.F; window.__hits = 0; window.__off = ctx.foot.addSpot({ __card: 1, r: 3, first: true, label: "📬 A MAILBOX", pos: () => ({ x: F.pos.x + 0.2, z: F.pos.z }), act() { window.__hits++; } }); return 1; })()`);
      await t.frames(6); await t.tap(0); await t.frames(4); const open = await g(`window.__hits`);
      await t.L(`import("./js/features/bank/ui.js").then(m => m.showStatement({ letters: [{ k: "loanLate", what: "x" }] }))`); await t.frames(8);
      const p0 = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`); await t.stick(0, -1); await t.frames(30); await t.stick(0, 0); await t.frames(3);
      const d = await g(`Math.hypot(ctx.foot.pos.x - ${p0.x}, ctx.foot.pos.z - ${p0.z})`), up = await t.L(`import("./js/hud.js").then(H => H.screenOpen())`);
      await t.tap(0); await t.frames(10); const shut = !(await t.L(`import("./js/hud.js").then(H => H.screenOpen())`)), hits = await g(`window.__hits`);
      t.check("a letter is open: she stands still behind it, and the press that closes it isn't also her ✋", open === 1 && up && d < 0.3 && shut && hits === 1, JSON.stringify({ open, up, d: +d.toFixed(2), shut, hits }));
      await t.frames(6); await t.tap(0); await t.frames(4); t.check("…after it the ✋ is hers again", (await g(`window.__hits`)) === 2); await g(`(window.__off(), 1)`);
    });
    await step("Mendy", async () => {
      await g(`(() => { const B = ctx.bank; B.openAccount(); B.deposit(1000); const q = B.quotes({ kind: "car", price: 2600, lender: "refael", first: false }).find(x => x.ok), L = B.sign(q, { label: "The purple one", what: "purple", skin: "purple" }); const l = B.debug.S.book.loans[L.id]; l.due = l.per; l.missed = 1; return 1; })()`);
      const due = await g(`ctx.bank.due`), had = await g(`L3.wallet.coins + ctx.bank.balance`), bal = await g(`ctx.bank.balance`), who = await visit("/Mendy/i", /Here's all of it/);
      t.check("a payment didn't come: Mendy does, and takes it at the door", who === "mendy" && due > 0 && (await g(`ctx.bank.due`)) === 0 && had - (await g(`L3.wallet.coins + ctx.bank.balance`)) === due, `${who} ${due} → ${await g(`ctx.bank.due`)}`);
      t.check("…out of her pocket, not off her account", (await g(`ctx.bank.balance`)) === bal, `${bal} → ${await g(`ctx.bank.balance`)}`);
    });
  },
};
