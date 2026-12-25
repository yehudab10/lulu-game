// 🚐 THE SHERUT (features/sherut): the driver asks where to, he's one short → she finds the tenth, rides (fares + change, a side in an argument that is
// remembered), a nap is one press, a page closed on the way, a place another part adds with ctx.sherut.stop, coins only ever go down.
module.exports = {
  name: "sherut", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,abroad,jerusalem,telaviv,interiors,perks,pins,atmos,sherut,together&abroad=il&town=telaviv",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.sherut.debug", R = "window.__interiors.room"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    const inTown = (id, s = 60000) => t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in " + id, s);
    if (!await inTown("telaviv")) return; await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), window.__ev = [], ctx.on && 0, true)`);
    const coins = () => g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`), opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const click = async k => { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")][${k}])`); await t.frames(3); };
    const pick = async (o, k) => { for (let i = 0; i < 6 && (await opts()).join() === o.join(); i++) await click(k); };
    const answer = async re => { for (let i = 0; i < 40; i++) { const o = await opts(), k = o.findIndex(x => re.test(x)); if (k >= 0) { await pick(o, k); return o; } await t.frames(3); } return null; };
    const van = () => t.until(`${R} && ${R}.ready && ${R}.def.id === "sherutCabin"`, "in the van", 60000);
    const stand = (x, z) => g(`import("/3d/js/features/town/plan.js").then(m => { const w = m.toWorld(${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })`);
    const c0 = await coins();

    // every scene can be played by the people it names, and every ride has something to argue about
    const cast = await g(`(() => { let bad = 0, few = 0; for (let i = 0; i < 400; i++) { const c = ${D}.castOf("s" + i, i % 3 ? null : "orna", ["plain"]); if (new Set(c.ids).size !== c.ids.length || c.ids.length !== 6) bad++; if (c.scenes.length < 2) few++; } return { bad, few }; })()`);
    t.check("400 rides: six different people, two arguments at least", !cast.bad && !cast.few, JSON.stringify(cast));
    const money = await g(`(() => { let bad = 0; for (let i = 0; i < 500; i++) { const d = ${D}.deal(["a", "b", "c"]); for (const r of d) if (r.back !== r.gave - 30 * r.n || r.back <= 0) bad++; if (new Set(d.map(r => r.back)).size < 3) bad++; } return bad; })()`);
    t.check("the change always adds up, and no two people get the same", money === 0, String(money));

    // he's one short
    await stand(-10.6, -323.5); await t.frames(8); await g(`(${D}.street.force = true, ctx.telaviv.debug.sherutRide(), true)`);
    const o1 = await answer(/^Jerusalem/); t.check("where to: Jerusalem, the airport, not now", !!o1 && /airport/.test(o1.join()) && /Not now/.test(o1.join()), JSON.stringify(o1));
    const o2 = await answer(/find them/); t.check("nine: find the tenth, pay for the empty seat, or not now", !!o2 && o2.length === 3 && /empty seat/.test(o2[1]), JSON.stringify(o2));
    t.check("three people stand about; nothing is paid yet", await g(`${D}.HUNT.list.length === 3`) && await coins() === c0);
    const at = await g(`${D}.HUNT.list.map(q => ({ id: q.id, x: q.p.obj.position.x, z: q.p.obj.position.z }))`), ten = await g(`${D}.HUNT.ten`), wrong = at.find(q => q.id !== ten), right = at.find(q => q.id === ten);
    const go = async q => { await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${q.x} + 1.2, 0, ${q.z}); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(8); };
    await go(wrong); t.check("✋ asks", /ARE YOU GOING/.test(await g(`(ctx.foot.debug.interactables() || {}).label || ""`))); await g(`(${D}.street.askOne(), true)`); t.check("not that one: still looking", await g(`!${D}.HUNT.got && ${D}.HUNT.on`));
    await go(right); await t.tap(0); await t.frames(5); t.check("the right one comes along", await g(`${D}.HUNT.got`) === ten, await g(`${D}.HUNT.got`));
    if (process.env.SHOT) await t.shot("sherut-ten");
    await t.until(`!__lulu3d.ctx.sherut.debug.HUNT.list.find(q => q.id === "${ten}").p.obj.visible`, "the tenth got in", 30000); await stand(-10.6, -323.5); await t.frames(8);
    t.check("✋ GET IN, we're ten", /WE'RE TEN/.test(await g(`(ctx.foot.debug.interactables() || {}).label || ""`)), await g(`(ctx.foot.debug.interactables() || {}).label || ""`)); await t.tap(0);
    if (!await van()) return; t.check("the fare is paid as the door shuts, and she starts there if the page closes now", c0 - await coins() === 25 && await g(`ctx.abroad.at`) === "jerusalem");
    t.check("the tenth is on board", await g(`!!${R}.byId["${ten}"]`)); await g(`(${D}.R.force.fast = 3, ${D}.R.force.clock = 2, true)`);
    // the ride: the bank, every change right, a side
    let right1 = 0, sides = 0, row = null; const st = () => g(`(() => { const r = ${R}; if (!r || r.def.id !== "sherutCabin") return { out: true }; const d = r.data; return { dl: !!ctx.dialogOpen, deal: d.deal || null, shot: d.shot, who: d.whoId, good: d.good, mem: Object.keys(${D}.S.mem).length }; })()`);
    for (let i = 0; i < 900; i++) {
      const s = await st(); if (s.out) break; if (!s.dl) { await t.frames(6); continue; } const o = await opts(); if (!o.length) { await t.tap(0); await t.frames(2); continue; }
            if (/bank/.test(o[0])) { await pick(o, 0); t.check("a nap is a row under every question", /Nap/.test(o[o.length - 1])); } else if (/₪/.test(o[0]) && s.deal) { const r = s.deal.find(q => q.id === s.who), k = o.findIndex(x => +x.replace(/.*₪/, "") === r.back); right1 += k >= 0; await pick(o, k); } else { sides++; row = o[1]; await pick(o, 1); }
    }
    const S1 = await g(`({ n: ${D}.S.n, mem: ${D}.S.mem, seen: Object.keys(${D}.S.seen).length })`);
    t.check("she gave three people their change", right1 === 3, String(right1)); t.check("she took a side, and somebody will remember", sides >= 1 && Object.keys(S1.mem).length >= 1, JSON.stringify([sides, row, S1]));
    if (!await inTown("jerusalem", 90000)) return; await t.frames(10); t.check("in Jerusalem; right change = five off: she paid 20", c0 - await coins() === 20, String(c0 - await coins()));

    // a place another part adds, and the nap
    await g(`(ctx.sherut.stop({ id: "testStop", name: "Nowhere", land: "desert", secs: 40, go: async () => { window.__stopped = true; return ctx.jerusalem.go(); } }), true)`);
    t.check("a new place is on the line and at Ben Gurion's curb", await g(`ctx.sherut.debug.street.choices("jerusalem").some(c => c.id === "testStop") && ctx.abroad.destinations().some(d => d.id === "testStop")`));
    await g(`(${D}.street.force = false, ctx.sherut.go("testStop"))`); if (!await van()) return; t.check("the desert comes at the end", (await g(`${D}.R.cur.lands`)).slice(-1)[0] === "desert");
    await t.frames(40); await t.tap(0); await t.frames(4); t.check("one press: she naps", await g(`${R}.data.nap === true`)); await t.until(`window.__stopped === true`, "napped till she was there", 40000); await inTown("jerusalem", 60000);
    t.check("she starts there from now on", await g(`ctx.abroad.at`) === "testStop");
    // the nap: her eyes are shut, her head is down on somebody, and he's in the picture
    await g(`ctx.sherut.go("telaviv")`); if (!await van()) return; await t.frames(50); await g(`(${D}.R.force.clock = 0.05, ${D}.nap(), true)`); await t.frames(60);
    const zz = await g(`(() => { const r = ${R}, d = r.data, L = r.lulu, c = r.set.camera, V = L.obj.position.clone(), q = r.byId[d.beside]; const seen = o => { const v = V.clone().set(o.position.x, 1.15, o.position.z).project(c); return Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9; }; return { shut: L.doll ? L.doll.eye < 0 : !!L.lids && L.lids.children.length === 4, lean: L.obj.rotation.z, her: seen(L.obj), him: !!q && q.p.obj.visible && seen(q.p.obj) }; })()`);
    t.check("asleep: eyes shut, her head down on the neighbor, both in the upright picture", zz.shut && zz.lean > 0.1 && zz.her && zz.him, JSON.stringify(zz)); if (process.env.SHOT) await t.shot("sherut-nap"); await g(`${D}.R.force.clock = 1`); if (!await inTown("telaviv", 90000)) return;
    // Shabbos: nobody drives, nothing is paid, she's never stranded
    await g(`(${D}.R.force.rest = true, 1)`); const c7 = await coins(), n7 = await g(`${D}.S.n`); t.check("Shabbos: the van rests, no \"get in\"", /RESTING/.test(await g(`ctx.sherut.label()`))); await g(`(ctx.sherut.ask(), true)`); const o7 = await answer(/^Jerusalem/); t.check("every place, no prices, no tenth passenger", !!o7 && /airport/.test(o7.join()) && !/💰|\d/.test(o7.join().replace("101", "")) && await g(`!${D}.HUNT.on`), JSON.stringify(o7));
    t.check("a quiet card", await t.until(`/Three stars/.test(document.getElementById("abroadCard").textContent)`, "the card", 8000)); let rode = false; for (let i = 0; i < 40 && !await g(`ctx.town.active && ctx.town.id === "jerusalem" && ctx.state === "footRun"`); i++) { rode = rode || await g(`!!ctx.sherut.riding`); await t.frames(10); } t.check("…and she's there: no ride, nothing paid", !rode && await coins() === c7 && await g(`${D}.S.n`) === n7 && await g(`ctx.town.id`) === "jerusalem"); await g(`(${D}.R.force.rest = null, 1)`);
    // broke rides free; to the airport from inside; nothing left behind
    await g(`import("/3d/js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins); return true; })`); await g(`ctx.sherut.go("telaviv")`); if (!await van()) return; t.check("no money: he lets it go", await coins() === 0); await g(`${D}.nap()`); if (!await inTown("telaviv", 90000)) return;
    t.check("nothing left over: no ride, no hunt", await g(`!ctx.sherut.riding && !${D}.HUNT.on && !${D}.R.rt`));
    // taken out of the van some other way (the police, a friend, her phone): that ride is over (it said "riding" till the title, and no stop let her on again)
    await g(`ctx.sherut.go("jerusalem")`); if (!await van()) return; t.check("in the van: no second one to call", await g(`ctx.abroad.sherut() === false && ctx.abroad.intercity("telaviv") === false && !!ctx.sherut.riding`));
    await g(`(ctx.telaviv.go(), true)`); if (!await inTown("telaviv", 90000)) return; await g(`(ctx.abroad.standsIn("telaviv"), true)`); t.check("out of it another way: not riding any more", await g(`!ctx.sherut.riding`));
    await g(`ctx.sherut.go("benGurion")`); if (!await van()) return; await g(`${D}.nap()`); t.check("…and to Ben Gurion", await t.until(`${R} && ${R}.ready && ${R}.def.id === "benGurion"`, "at the airport", 60000) && await g(`ctx.abroad.at`) === "benGurion");
  },
};
