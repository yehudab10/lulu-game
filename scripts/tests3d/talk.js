// 🗣️ THE TALK OF THE TOWN (features/connect/talk.js — ci/polish-connect): what she did in one place comes up in another.
//   • the coaster (its own event) → 💬 SAY HI on the street, the pizza man, Ima at home each bring it up once, in a bubble she
//     is close enough to read, and it costs / pays nothing
//   • a new player's first hellos send her somewhere: the place goes on her Map + "You heard about", and off it once she's been
//   • news with teeth: a robbery she stopped → a small fine waived at the precinct, once
//   • a deed's words + witnesses reach react's gossip · nothing in Dina's mode, nothing with ?talk=0's twin (not enabled)
module.exports = {
  name: "talk",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=connect,talk,discover,interiors,town,foot,places,usables,shops,storefronts,cityhall,phone,perks,homes,react,day,careers,phonestore,realestate,route,bank,pets,farm",
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = `ctx.talk.debug`;
    const coins = () => g(`L3.wallet ? L3.wallet.coins : -1`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__emit = m.emit; return import("./js/features/homes/crowd.js"); }).then(m => { window.__hooks = m.HOOKS; return true; })`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → in the world", await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000));
    await t.frames(20);
    await g(`(${D}.reset(), ctx.connect.debug.reset(), ${D}.TUNE.minAge = 0, ${D}.TUNE.roomTale = 1, true)`);
    const hi = () => g(`__hooks.sayHi({ look: "npcWoman" }, "midwood")`);

    // ── word of mouth ──
    let first = "";
    for (let i = 0; i < 12 && !first; i++) first = await hi() || "";
    t.check(`a new player's hello leads somewhere: "${String(first).slice(0, 60)}"`, /on your Map/.test(first));
    const card = await g(`ctx.talk.heard()`);
    t.check("…the place is on her Map", card.length === 1 && await g(`ctx.pins.shown(ctx.pins.get(${JSON.stringify(card[0].pin)}))`), JSON.stringify(card));
    await g(`(${D}.lead("street", { force: true }), ${D}.lead("street", { force: true }), ctx.phone.openPhone(), ctx.phone._dbg.openApp("lapmap"), true)`);
    await t.frames(10);
    const m = await t.L(`(() => { const r = [...document.querySelectorAll(".tk-row")]; return { n: r.length, small: r.filter(e => e.getBoundingClientRect().height < 44).length, wide: r.filter(e => e.getBoundingClientRect().right > innerWidth).length }; })()`);
    t.check("📱 Map › You heard about: two rows a thumb can hit", m.n === 2 && !m.small && !m.wide, JSON.stringify(m));
    await t.shot("talk-map");
    await t.L(`(document.querySelector(".tk-row").click(), true)`); await t.frames(6);
    t.check("…a tap leads her there", !!(await g(`ctx.pins.current`)) && !(await g(`ctx.phone.isOpen`)));
    await g(`(ctx.pins.clear(), true)`);
    await g(`(${D}.S.told = { lanes: { at: Date.now(), n: 1 } }, true)`);
    t.check("…heard about the Lanes", (await g(`ctx.talk.heard()`)).length === 1);
    await t.L(`import("./js/core/save.js").then(m => { m.flushShared(); m.shared.update(s => { s.stats = s.stats || {}; s.stats.lanesGames = 1; }); return true; })`);
    await t.frames(40);
    t.check("…she's bowled: off the list", await t.until(`__lulu3d.ctx.talk.heard().length === 0`, "off the list", 8000));

    // ── what she did, said back ──
    const c0 = await coins();
    await g(`(__emit("coneypark:ride", { id: "krechtzer" }), true)`);
    t.check("a ride on the coaster is news", await g(`!!ctx.talk.has("krechtzer")`));
    t.check("…with words + a witness for the gossip", await g(`ctx.react.debug.S.deeds.some(d => d.k === "tale:krechtzer" && d.w.length > 0)`));
    let said = "";
    for (let i = 0; i < 14 && !/Krechtzer/.test(said); i++) said = await hi() || "";
    t.check(`the street: "${String(said).slice(0, 60)}"`, /Krechtzer/.test(said));
    t.check("…a child's mouth never says it", !(await g(`[1,2,3,4,5,6].map(() => __hooks.sayHi({ look: "kid" }, "midwood")).some(x => /Krechtzer|Map/.test(x || ""))`)));
    const visit = async (room, who) => {
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("footRun"); } }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${room}"`, `inside ${room}`, 90000)) return {};
      await t.until(`__interiors.room.t > 5`, "a while by the door", 30000);
      const far = await g(`(${D}.K.last || {}).where === "${room}"`);
      await g(`(() => { const r = __interiors.room, p = r.byId.${who}.p.obj.position, l = r.lulu.obj.position; l.x = p.x + 0.3; l.z = p.z + 2; return true; })()`);
      await t.until(`(__lulu3d.ctx.talk.debug.K.last || {}).where === "${room}" || __interiors.room.t > 20`, "they say it", 60000);
      const l = await g(`${D}.K.last`), up = await g(`(() => { const r = __interiors.room, u = r.lineUp; return !!(u && u.hold && u.at === r.byId.${who}.p.obj); })()`);
      await t.frames(30); await t.shot("talk-" + room);
      await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, __interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "back out", 30000); await t.frames(6);
      return { far, l, up };
    };
    const pz = await visit("shopsPizza", "server");
    t.check("the pizza man says nothing from across the shop", pz.far === false);
    t.check(`…and up close: "${pz.l && pz.l.text}"`, !!pz.l && pz.l.id === "krechtzer" && pz.l.kind === "food");
    t.check("…his own small talk doesn't talk over it", pz.up === true);
    const im = await visit("luluHome", "ima");
    t.check(`Ima has heard too: "${im.l && im.l.text}"`, !!im.l && im.l.kind === "ima" && im.l.id === "krechtzer");
    t.check("nobody paid, nobody charged", (await coins()) - c0 >= 0 && !(await g(`(ctx.connect.offer || {}).id`)));

    // ── with teeth ──
    await g(`(${D}.reset(), ctx.connect.debug.reset(), __emit("heist:robbery", { phase: "foiled", where: "town", how: "tackle", pay: 0 }), true)`);
    const id = await g(`(() => { const C = ctx.connect, r = C.ROWS.find(x => x.id === "deskHero"); return C.debug.open(r) && r.when(C.debug.C) ? C.debug.fire("deskHero") : ""; })()`);
    t.check(`a robbery she stopped, at the precinct: "${String(id).slice(0, 50)}"`, /radiator/.test(id));
    t.check("…a small fine is waived, once", await g(`ctx.connect.waive("police", 80) === 80 && ctx.connect.waive("police", 80) === 0`));
    t.check("…and not again for the same news", await g(`!ctx.connect.debug.open(ctx.connect.ROWS.find(x => x.id === "deskHero"))`));

    // ── 📝 Ima's list knows her life (list.js) ──
    await g(`(${D}.reset(), true)`);
    const listOn = d => g(`ctx.day.debug.date(${d})`);
    const L1 = await listOn(20270113);
    t.check("a new player's list sends her somewhere she's never been", L1.some(x => /^go:/.test(x)), L1.join());
    t.check("…with a way there", await g(`(() => { const it = ctx.day.ITEMS.silly.find(x => ${JSON.stringify(L1)}.includes(x.id)); return !!(it && it.pin && ctx.pins.get(it.pin) && it.ima && it.text); })()`));
    t.check("…and a side job, while she has no work of her own", L1.includes("job"), L1.join());
    await g(`(ctx.careers.debug.hire("cop"), true)`);
    const L2 = await listOn(20270114);
    t.check("with a job of her own the list says: go to work", L2.includes("myShift") && !L2.includes("job"), L2.join());
    await g(`(ctx.careers.debug.quit("cop"), true)`);
    const L3 = await listOn(20270114);
    t.check("…and not once she's quit", !L3.includes("myShift"), L3.join());
    await g(`(ctx.day.debug.activate(), true)`);
    const go = L3.find(x => /^go:/.test(x));
    await g(`(__emit("talk:been:${go.slice(3)}", {}), true)`);
    t.check(`she went (${go}): ticked, paid once like every item`, await g(`ctx.day.done("${go}")`));
    await g(`(ctx.day.debug.date(null), true)`);

    // ── 🫱 the people who depend on her (standing.js): each of these made TRUE through the save it reads, then said ──
    await g(`(${D}.reset(), true)`);
    t.check("nobody depends on a new player", await g(`${D}.stand("street", { force: true }) === "" && ${D}.stand("money", { force: true }) === ""`));
    await t.L(`import("./js/core/save.js").then(m => { window.__f = m.save3d.f; return true; })`);
    const says = async (label, setup, kind, re) => {
      await g(`(${D}.S.stand = {}, ${setup}, true)`);
      const l = await g(`${D}.stand("${kind}", { force: true })`);
      t.check(`${label}: "${String(l).slice(0, 56)}"`, re.test(l) && !/[{}]|undefined/.test(l), l);
    };
    await says("a tenant", `(() => { const id = "midwood:1:1"; __f.realestate.owned[id] = { id, town: "midwood", address: "1 Test St", kind: "house", paid: 1, day: 1 }; __f.realestate.rent[id] = { tenant: 0, since: 1, pile: 0 }; })()`, "street", /landlady/i);
    await g(`(delete __f.realestate.owned["midwood:1:1"], delete __f.realestate.rent["midwood:1:1"], true)`);
    await says("a snack from her machine", `__f.route.machines.push({ id: 1, spot: "hospital", items: 0, cash: 0 })`, "street", /machine/i);
    await g(`(__f.route.machines.length = 0, true)`);
    await says("the teller, about her loan", `(__f.bank.book.loans = { test: { id: "test" } })`, "money", /loan/i);
    await g(`(__f.bank.book.loans = {}, true)`);
    await says("a pet, by its name", `ctx.pets.adopt(ctx.pets.species()[0].id, { free: true })`, "street", /How's \S+\?/);
    await g(`(ctx.pets.debug.reset(), true)`);

    // ── 🫶 a favor: the pizza man wants to hear about the farm's eggs; she goes, tells him, he feeds her ──
    const pizza = async () => { await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("footRun"); } }), true)`); await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "in the pizza shop", 60000); await t.frames(10);
      const x = await g(`(() => { const r = __interiors.room; return ctx.talk.debug.favor("shopsPizza", r.byId.server.name, { ask: true, force: true }); })()`); await g(`(__interiors.force.escape = false, ctx.dialogOpen = false, __interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); return x; };
    const cf = await coins();
    await g(`(ctx.connect.debug.reset(), ctx.perks && ctx.perks.clear("fed"), true)`);
    const asked = await pizza();
    t.check(`he asks: "${asked.slice(0, 50)}…"`, /eggs/.test(asked) && await g(`ctx.pins.shown(ctx.pins.get("hw:farm"))`));
    t.check("…and only once", (await pizza()) === "");
    t.check("📱 Map › it's on top, with where to go", await g(`(() => { const h = ctx.talk.heard()[0]; return h.pin === "hw:farm" && /pizza man/.test(h.name); })()`));
    t.check("Ima's list knows: a promise is a promise", await g(`(() => { const it = ctx.day.ITEMS.silly.find(x => x.id === "favor"); return it.can() && it.pin === "hw:farm" && /Eggs/.test(it.short); })()`));
    await t.L(`(__emit("farm:eggs", { n: 3, basket: 3 }), true)`);
    t.check("eggs picked: now the Map leads back to him", await g(`(() => { const h = ctx.talk.heard()[0]; return /^Tell/.test(h.name) && /:pizza$/.test(h.pin); })()`));
    const back = await pizza();
    t.check(`he hears it: "${back.slice(0, 50)}…", and she eats first`, /YOURSELF/.test(back) && await g(`ctx.perks.has("fed")`) && (await coins()) === cf);
    t.check("…it's over, and the block knows", await g(`!!ctx.talk.has("favor") && !ctx.talk.carrying().length`));
    t.check("…the next time he wants something else (Frieda's hot dogs), and only once", /Frieda/.test(await pizza()) && (await pizza()) === "");

    // ── never in Dina's mode ──
    t.check("nothing in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = [ctx.talk.on, ctx.talk.tell("house"), ctx.talk.line("ima", { lead: true })]; ctx.G.mode = m; return !r[0] && !r[1] && !r[2]; })()`));
  },
};
