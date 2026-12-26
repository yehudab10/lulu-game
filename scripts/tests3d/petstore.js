// 3D smoke: features/pets/store — 🐾 KVETCH & FETCH, THE PET STORE (ci/petstore):
//  1. THE FRONT, both towns: the papered COMING SOON front is claimed (its ✋ is the store's), the sign + the two bay
//     windows stand, animals move in the windows — and are where the CLOCK says (the same spot for the same clock), the
//     store is a place on the Map; closed hours → the door rattles, she stays outside; Shabbos → closed
//  2. INSIDE (Midwood): the pens, the tanks, the people, every ✋ spot; the animals move
//  3. MEET + ADOPT: ✋ the puppies → the card (one tile per look, a picture each); moving to a look brings THAT puppy to
//     the front; two presses adopt — the coins go down by exactly the fee, she owns it, it walks out to her heel; too few
//     coins → nothing changes, never below 0
//  4. SUPPLIES: the card lists the pet system's catalogue; a collar is on her pet on the podium BEFORE she buys; buying
//     takes exactly its price and puts it on; food goes in her bag
//  5. THE WASH + THE CHECK-UP: each takes its small fee, the pet is fluffed / looked at; no pet → no charge
//  6. EVERYONE SEES IT: her room pose carries the pet at her heel (the bits), another player's bits draw a pet at their
//     heel + bring the animal they're meeting to the front of its pen here
//  7. THE SWITCH: off → the claim, the sign and the windows go, the front is COMING SOON again
// PETSTORE_TAG=1 also writes the pictures to 3d/docs/qa/petstore-*.png (PETSTORE_VIEW=up|side: a phone upright / sideways).
const Q = "&enable=town,world,foot,storefronts,interiors,phone,pins,law,cars,shops,garage,journey,atmos,pets,together";
const VIEW = process.env.PETSTORE_VIEW || "";
module.exports = {
  name: "petstore",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : VIEW === "side" ? { width: 844, height: 390 } : { width: 1280, height: 720 },
  query: Q,
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  save2d: { totalCoins: 3000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = c => t.game(c);
    const TAG = process.env.PETSTORE_TAG || "";
    const pic = async label => { await t.shot(label); if (TAG) await t.page.screenshot({ path: `3d/docs/qa/petstore-${label}${VIEW ? "-" + VIEW : ""}.png` }); };
    const D = `ctx.petstore.debug`, R = `__interiors.room`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { const d = ${n} - m.wallet.coins; if (d > 0) m.wallet.add(d); else if (d < 0) m.wallet.spend(-d); return Math.round(m.wallet.coins); })`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const hour = async h => { await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`); await t.frames(12); };
    const card = code => t.L(`import("./js/features/shops/card.js").then(C => (${code}))`);
    const towns = (process.env.PETSTORE_TOWNS || "midwood,lakewood").split(",");
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    // (a page that navigates away mid-test takes every later check with it: say so, with where it went)
    t.page.on("framenavigated", f => { if (f === t.page.mainFrame()) console.log("  ⚠ the page navigated:", f.url().slice(0, 160)); });
    t.page.on("crash", () => console.log("  ⚠ the page crashed"));
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await setDate("2026-11-24T12:00");              // a Tuesday at noon: open
    const goTown = async town => {
      if (!await g(`ctx.town.active && ctx.town.id === "${town}"`)) {
        if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
        await g(`(ctx.town.load("${town}"), true)`);
        if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, town + " loads", 90000)) return false;
        await g(`ctx.town.enter({ town: "${town}", speed: 0 })`);
      }
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && __lulu3d.ctx.storefronts.fronts().length > 0`, "into " + town, 30000)) return false;
      if (await t.L(`__lulu3d.state`) !== "footRun" || !await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) {
        if (await t.L(`__lulu3d.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      }
      await g(`(ctx.law.hold(9999), ctx.traffic && ctx.traffic.config && (ctx.traffic.config.enabled = false), true)`);
      return await t.until(`!!__lulu3d.ctx.petstore.debug.FS.f`, "the front is claimed in " + town, 8000);
    };
    const frontOf = () => g(`(() => { const f = ${D}.frontHere(); return f ? { id: f.id, name: f.name, key: f.key, st: f.st.state, state: ctx.storefronts.stateOf(f.id), door: f.door, facade: f.facade, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz } : null; })()`);
    const standAt = (front, dist, side) => g(`(() => { const F = ctx.foot.debug.F, f = ${JSON.stringify(front)}; F.pos.set(f.facade.x + f.nx * ${dist} - f.ux * ${side}, 0.05, f.facade.z + f.nz * ${dist} - f.uz * ${side}); F.phase = "walk"; if (ctx.foot.face) ctx.foot.face(Math.atan2(-f.nx, -f.nz)); if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.atan2(-f.nx, -f.nz); ctx.cam.free.pitch = ${process.env.PETSTORE_PITCH || 0.46}; } return true; })()`);

    // ════ 1. the front, both towns ════
    let front = null;
    for (const town of towns.slice().reverse()) {
      await step("front " + town, async () => {
        if (!await goTown(town)) return;
        front = await frontOf();
        t.check(`${town}: the papered front is the pet store's (claimed)`, !!front && front.state === "claimed", JSON.stringify(front));
        if (!front) return;
        t.check(`${town}: the sign, the bay windows and the bowl stand`, await g(`!!(${D}.FS.g && ${D}.FS.g.parent && ${D}.FS.g.getObjectByName("petstoreSign") && ${D}.FS.g.getObjectByName("petstoreWood"))`));
        t.check(`${town}: the store is a place on the Map`, await g(`!!ctx.pins.get("petstore:${town}")`));
        t.check(`${town}: no FOR LEASE front was taken`, await g(`ctx.storefronts.debug.F.list.filter(f => f.st && f.st.state === "lease").length`) >= 3);
        await standAt(front, 8, 0); await t.frames(40);
        const w = await g(`(() => { const A = ${D}.FS.animals; return { n: A.length, kinds: A.map(a => a.kind).join(","), p: A.map(a => [a.a.obj.position.x, a.a.obj.position.z]) }; })()`);
        t.check(`${town}: three puppies, a kitten and fish are in the windows`, w.n >= 8 && /pup/.test(w.kinds) && /cat/.test(w.kinds) && /fish/.test(w.kinds), JSON.stringify(w.kinds));
        await t.frames(45);
        const w2 = await g(`${D}.FS.animals.map(a => [a.a.obj.position.x, a.a.obj.position.z])`);
        t.check(`${town}: the window animals move`, w.p.some((p, i) => Math.hypot(p[0] - w2[i][0], p[1] - w2[i][1]) > 0.02), JSON.stringify([w.p[0], w2[0]]));
        t.check(`${town}: …and are where the clock says (the same clock → the same spot, on any screen)`, await g(`(() => { const A = ${D}.AN, a = {}, b = {}; A.wander("${town}:pup0", 1234.5, { x0: -1, x1: 1, z0: 0, z1: 1 }, {}, a); A.wander("${town}:pup0", 1234.5, { x0: -1, x1: 1, z0: 0, z1: 1 }, {}, b); const c = A.wander("${town}:pup1", 1234.5, { x0: -1, x1: 1, z0: 0, z1: 1 }, {}, {}); return a.x === b.x && a.z === b.z && (c.x !== a.x || c.z !== a.z); })()`));
        if (!process.env.PETSTORE_NOFRONTPICS) for (const [h, lab] of [[12, "day"], [22, "night"]]) {
          await hour(h); await setDate(`2026-11-24T${h}:00`);
          for (const [dist, side, tag] of [[5.2, 0, "street"], [2.6, -2.6, "pups"], [2.6, 2.6, "tank"]]) { await standAt(front, dist, side); await t.frames(40); await pic(`${town}-${tag}-${lab}`); }
        }
        await hour(12); await setDate("2026-11-24T12:00");
      });
    }
    if (!front) return;
    const town = towns[0];

    await step("hours", async () => {
      await standAt(front, 1.3, 0); await t.frames(3);
      await setDate("2026-11-24T07:00"); await hour(7);
      t.check("hours: closed at 7 am — the door rattles, she stays outside", await g(`${D}.enter(${D}.frontHere())`) === true && await t.L(`__lulu3d.state`) === "footRun");
      await setDate("2026-11-28T12:00"); await hour(12);          // Shabbos, noon
      t.check("hours: closed on Shabbos", await g(`!${D}.shopOpen()`) && await g(`${D}.enter(${D}.frontHere())`) === true && await t.L(`__lulu3d.state`) === "footRun");
      await setDate("2026-11-24T12:00");
      t.check("hours: open on a Tuesday at noon", await g(`${D}.shopOpen()`));
    });

    // ════ 2. inside ════
    const inside = async () => {
      await standAt(front, 1.3, 0); await t.frames(3);
      const ok = await g(`!!${D}.enter(${D}.frontHere())`);
      return ok && await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "petstore"`, "inside the pet store", 60000);
    };
    const put = async (x, z, ry) => { await t.L(`(() => { const r = ${R}; r.lulu.obj.position.set(${x}, 0, ${z}); r.lulu.obj.rotation.y = ${ry}; if (__lulu3d.ctx.cam && __lulu3d.ctx.cam.free) __lulu3d.ctx.cam.free.yaw = ${ry}; return true; })()`); await t.frames(45); };
    await step("inside", async () => {
      t.check("inside: ✋ walks her in", await inside());
      await t.frames(60);
      await pic("room-door");
      const r = await t.L(`({ people: ${R}.people.map(p => p.id), hots: ${R}.hots.map(h => h.id), pens: Object.fromEntries(Object.keys(${R}.data.pens).map(k => [k, ${R}.data.pens[k].list.length])), calls: __lulu3d.ctx.renderer.info.render.calls, tris: __lulu3d.ctx.renderer.info.render.triangles })`);
      console.log("  room:", JSON.stringify(r));
      t.check("inside: Tzippy, Shaindy, Dr. Katz and the girl at the puppies", ["clerk", "groomer", "vet", "kid"].every(p => r.people.includes(p)), JSON.stringify(r.people));
      t.check("inside: every pen, the shelves, the tub, the table, Tzippy and the door are ✋ spots", ["puppies", "kittens", "fish", "birds", "rabbits", "hamsters", "turtle", "clerk", "supplies", "groom", "vet", "door"].every(h => r.hots.includes(h)), JSON.stringify(r.hots));
      t.check("inside: a puppy per look, kittens, fish in the tanks, the parrot, rabbits, the hamster, the turtle", r.pens.puppies >= 3 && r.pens.kittens >= 2 && r.pens.fish >= 6 && r.pens.birds >= 1 && r.pens.rabbits >= 1 && r.pens.hamsters >= 1 && r.pens.turtle >= 1, JSON.stringify(r.pens));
      t.check("inside: the room is cheap enough for a phone (≤ 150 draws)", r.calls <= 150, String(r.calls));
      const a = await t.L(`${R}.data.pens.puppies.list.map(m => [m.x, m.z])`); await t.frames(50);
      const b = await t.L(`${R}.data.pens.puppies.list.map(m => [m.x, m.z])`);
      t.check("inside: every animal is the pet system's size (the dog in the pen = the dog that walks out)", await t.L(`(() => { const r = ${R}, P = __lulu3d.ctx.pets; return ["puppies", "kittens", "rabbits", "birds"].every(id => r.data.pens[id].list.every(m => Math.abs(m.a.an.scale / (m.a.an.def.scale || 1) - P.sizeOf(m.sp, m.look)) < 0.01)); })()`));
      t.check("inside: the puppies move", a.some((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) > 0.03));
      t.check("inside: the pens are full — five puppies + a sleeping pile, four kittens + sleepers, all in the front half by the rail", r.pens.puppies >= 5 && r.pens.kittens >= 4 && await t.L(`${R}.data.herds.length === 2 && ${R}.data.pens.puppies.list.every(m => m.z > -4.4)`));
      await put(4.6, -2.2, Math.PI); await t.frames(70);
      t.check("inside: she walks up to the rail — two puppies come over and look up at her", await t.L(`${R}.data.pens.puppies.list.filter(m => m.r > 0.8 && m.z > -3.7).length === 2`));
      await pic("room-rail");
      if (TAG) for (const [x, z, ry, tag] of [[4, -1.5, Math.PI, "pups"], [-4, -1.5, Math.PI, "kittens"], [4.6, 0.1, Math.PI / 2, "tanks"], [-4.6, 0.2, -Math.PI / 2, "bench"], [2.2, 2.2, 0, "counter"], [-2.6, 2.6, 0, "shelves"], [5.2, 2.6, 0, "groom"], [-5.2, 2.6, 0, "vet"]]) { await put(x, z, ry); await pic(`room-${tag}`); }
    });

    // ════ 3. meet + adopt ════
    await step("adopt", async () => {
      await put(4, -2.3, Math.PI);
      const before = await coins();
      await t.L(`(${R}.use(${R}.hots.find(h => h.id === "puppies")), true)`);
      if (!await t.until(`!!document.querySelector(".shops-card .dp-opt")`, "the card opens", 8000)) return;
      await t.frames(40);
      const c = await t.L(`({ tiles: [...document.querySelectorAll(".shops-card .dp-opt")].map(b => ({ id: b.dataset.opt, pic: !!b.querySelector("img.pst-pic, svg"), tag: b.querySelector("em").textContent })), want: ${R}.data.pens.puppies.want, name: (document.querySelector('.shops-card #petsNm') || {}).value, dice: !!document.querySelector('.shops-card #petsNmDice'), adopt: (document.querySelector('[data-spbtn="adopt"]') || {}).textContent, coin: !!document.querySelector('[data-spbtn="adopt"] svg') })`);
      t.check("adopt: one tile per look, each with a picture and its fee", c.tiles.length === 3 && c.tiles.every(x => x.pic && /\d/.test(x.tag)), JSON.stringify(c));
      t.check("adopt: THE button says what it does — Adopt <name> · the fee, with a drawn coin", /Adopt\s*Kugel\s*·\s*900/.test(c.adopt || "") && c.coin, JSON.stringify([c.adopt, c.coin]));
      t.check("adopt: the name is a FIELD on the same card (the first free list name in it) with a 🎲 beside it", c.name === "Kugel" && c.dice, JSON.stringify([c.name, c.dice]));
      const typeIt = v => t.L(`(() => { const i = document.querySelector(".shops-card #petsNm"); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
      const nameUi = () => t.L(`({ v: document.querySelector(".shops-card #petsNm").value, why: document.querySelector(".shops-card #petsNmWhy").textContent, bad: document.querySelector(".shops-card #petsNm").classList.contains("bad"), adopt: document.querySelector('[data-spbtn="adopt"]').textContent })`);
      await t.L(`(document.querySelector(".shops-card #petsNmDice").click(), true)`); await t.frames(6);
      let nm = await nameUi();
      t.check("adopt: 🎲 fills the field with the next list name — and the button follows", nm.v === "Cholent" && /Adopt\s*Cholent/.test(nm.adopt), JSON.stringify(nm));
      await typeIt("Stupid"); await t.frames(6); nm = await nameUi();
      t.check("adopt: a rude name is refused at once with the username's polite line (the button keeps the list name)", nm.bad && /friendlier/.test(nm.why) && /Adopt\s*Cholent/.test(nm.adopt), JSON.stringify(nm));
      await card(`C.press("${c.tiles[0].id}")`); await t.frames(4); await card(`C.press("${c.tiles[0].id}")`); await t.frames(6);
      t.check("adopt: nothing is adopted or paid while the name is refused", await coins() === before && await g(`ctx.pets.mine().length`) === 0);
      await typeIt("  Sir   Wags "); await t.frames(6); nm = await nameUi();
      t.check("adopt: a name she TYPES goes on the button (tidied), with a quiet line that others see it once it's checked", /Adopt\s*Sir Wags\s*·/.test(nm.adopt) && !nm.bad && /checked/.test(nm.why), JSON.stringify(nm));
      await pic("card-typed");
      await t.frames(50);
      const fr = await t.L(`(() => { const P = ${R}.data.pens.puppies, m = P.list.find(x => x.first && x.look === P.want); return { k: m.k, d: Math.hypot(m.x - 4.0, m.z + 2.98) }; })()`);
      t.check("adopt: the puppy on the card trots to the front of the pen", fr.k > 0.8 && fr.d < 0.4, JSON.stringify(fr));
      await pic("card");
      // another look → another puppy comes forward
      await card(`C.press("${c.tiles[1].id}")`); await t.frames(60);
      const fr2 = await t.L(`(() => { const P = ${R}.data.pens.puppies; return { want: P.want, ks: P.list.filter(x => x.first).map(x => [x.look, +x.k.toFixed(2)]) }; })()`);
      // (a first press on a for-sale tile asks; it also moved the focus)
      t.check("adopt: moving to another look brings THAT puppy forward, the first goes back to play", fr2.want === c.tiles[1].id && fr2.ks.find(x => x[0] === c.tiles[1].id)[1] > 0.8 && fr2.ks.find(x => x[0] === c.tiles[0].id)[1] < 0.3, JSON.stringify(fr2));
      t.check("adopt: one press only asks — nothing is paid yet, and the button now says 'Yes, adopt … · 1,200'", await coins() === before && await g(`ctx.pets.mine().length`) === 0 && /Yes, adopt\s*Sir Wags\s*·\s*1,200/.test(await t.L(`document.querySelector('[data-spbtn="adopt"]').textContent`)), await t.L(`document.querySelector('[data-spbtn="adopt"]').textContent`));
      // the close-up: the animal is big in the picture (its head a good way up the screen, not a speck)
      const big = await t.L(`(() => { const r = ${R}, P = r.data.pens.puppies, m = P.list.find(x => x.first && x.look === P.want), cam = r.set.camera, v = m.a.obj.position.clone(); const d = cam.position.distanceTo(v); const fov = cam.fov * Math.PI / 180; return { d, share: 0.45 / (2 * d * Math.tan(fov / 2)) }; })()`);
      t.check("adopt: the camera is ON the animal (it fills about a third of the picture's height)", big.d < 3.2 && (VIEW === "up" || big.share > 0.16), JSON.stringify(big));      // (an upright phone is tall: the width is what the animal fills there)
      const fee = await g(`ctx.pets.species().find(s => s.id === "dog").looks.find(l => l.id === "${c.tiles[1].id}").price`);
      await card(`C.press("${c.tiles[1].id}")`);
      await t.frames(10);
      const after = await coins(), mine = await g(`ctx.pets.mine()`);
      t.check(`adopt: the second press adopts — exactly the fee (${fee}) leaves her pocket`, before - after === fee, `${before} → ${after}`);
      t.check("adopt: she owns it, with the look and the name she picked", mine.length === 1 && mine[0].species === "dog" && mine[0].look === c.tiles[1].id && mine[0].name === "Sir Wags", JSON.stringify(mine));
      t.check("adopt: a typed name is HERS at once; other players get its list name until the server says yes", mine.length === 1 && mine[0].typed && !mine[0].nameSeen && mine[0].listName === "Kugel" && !String(await g(`ctx.pets.toWire(ctx.pets.debug.S.list[0])`)).includes("~"), JSON.stringify(mine));
      await t.until(`!!(${R}.data.fols && ${R}.data.fols.length) && !${R}.mode`, "the card closes, it walks out to her", 12000);
      t.check("adopt: the card is away", !await card(`C.cardOpen()`));
      await t.frames(30);
      await pic("walkout");
      const f = await t.L(`(() => { const f = ${R}.data.fols[0], L = ${R}.lulu.obj.position; return { sp: f.sp, look: f.look, d: Math.hypot(f.x - L.x, f.z - L.z), isNew: f.isNew, mode: f.mode }; })()`);
      t.check("adopt: the puppy is at her heel", f.sp === "dog" && f.mode === "heel" && f.d < 2.2, JSON.stringify(f));
      await put(0, -1.5, 0); await t.frames(60);
      const f2 = await t.L(`(() => { const f = ${R}.data.fols[0], L = ${R}.lulu.obj.position; return Math.hypot(f.x - L.x, f.z - L.z); })()`);
      t.check("adopt: …and follows her across the room", f2 < 1.6, String(f2));
      t.check("adopt: her room pose tells the other players (a pet at her heel: the bits)", await t.L(`(${R}.def.shareBits(${R}) & 64) === 64`));
      if (TAG) for (const [pen, x, z] of [["fish", 5.5, -0.85], ["rabbits", -5.3, 1.0], ["birds", 0.75, 3.0]]) {
        await put(x, z, 0); await t.L(`(${R}.use(${R}.hots.find(h => h.id === "${pen}")), true)`);
        await t.until(`!!document.querySelector(".shops-card .dp-opt")`, pen + " card", 8000); await t.frames(70); await pic("card-" + pen);
        await card(`(C.closeCard(), true)`); await t.frames(20);
      }
      // too few coins: nothing changes
      await setCoins(100);
      await put(-4, -2.3, Math.PI);
      await t.L(`(${R}.use(${R}.hots.find(h => h.id === "kittens")), true)`);
      await t.until(`!!document.querySelector(".shops-card .dp-opt")`, "the kittens' card", 8000);
      const kid = await t.L(`document.querySelector(".shops-card .dp-opt").dataset.opt`);
      await card(`(C.press("${kid}"), C.press("${kid}"), true)`); await t.frames(6);
      t.check("adopt: too few coins — nothing changes, never below 0", await coins() === 100 && await g(`ctx.pets.mine().length`) === 1);
      await card(`(C.closeCard(), true)`); await t.frames(20);
      await setCoins(2000);
    });

    // ════ 4. supplies ════
    await step("supplies", async () => {
      await put(-2.6, 3.6, 0);
      const sd = `__lulu3d.ctx.petstore.debug.SH`;
      const open = async (kinds, title) => { t.L(`(${sd}.suppliesCard(${R}, ${JSON.stringify(kinds)}, "${title}"), true)`); await t.until(`!!document.querySelector(".shops-card .dp-opt")`, "the " + title + " card", 8000); await t.frames(8); return t.L(`[...document.querySelectorAll(".shops-card .dp-opt")].map(b => b.dataset.opt)`); };
      // ✋ the shelves: Tzippy asks what she's after (a short menu), then ONE short row
      t.L(`(${R}.use(${R}.hots.find(h => h.id === "supplies")), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "what is she after?", 6000);
      const menu = await t.L(`(document.getElementById("dialog") || {}).textContent || ""`);
      t.check("supplies: she's asked what she's after (food · to wear · toys and beds · not now)", /Food/.test(menu) && /wear/.test(menu) && /Toys/.test(menu) && /Not now/.test(menu), menu.slice(0, 200));
      await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog && m.closeDialog(), true))`); await t.frames(10);
      const all = await t.L(`__lulu3d.ctx.pets.items().map(i => i.id)`);
      t.check("supplies: food, a ball, collars, a bandana, a sweater and a bed are in the catalogue", ["kibble", "ball", "collarRed", "bandana", "sweater", "bedPlush"].every(i => all.includes(i)), JSON.stringify(all));
      const ids = await open(["wear"], "To wear");
      t.check("supplies: the card is ONE short row of things for HER pet, each drawn (no emoji as the picture)", ids.length >= 3 && ids.length <= 7 && ids.includes("collarRed") && await t.L(`[...document.querySelectorAll(".shops-card .dp-opt i")].every(i => !!i.querySelector("svg"))`), JSON.stringify(ids));
      const before = await coins();
      await card(`C.press("collarRed")`); await t.frames(70);
      const pod = await t.L(`(() => { const f = ${R}.data.fols[0]; return { stay: !!f.stay, d: Math.hypot(f.x + 0.35, f.z - 4.45), y: f.y, paid: 0 }; })()`);
      t.check("supplies: her puppy hops on the podium wearing the collar BEFORE she buys", pod.stay && pod.d < 0.3 && pod.y > 0.3 && await coins() === before && !(await g(`ctx.pets.mine()[0].wear.neck`)), JSON.stringify(pod));
      await pic("supplies");
      await card(`C.press("collarRed")`); await t.frames(6);
      t.check("supplies: the second press buys — exactly 120 coins, and it's on her pet", before - await coins() === 120 && await g(`ctx.pets.mine()[0].wear.neck`) === "collarRed", String(await coins()));
      await card(`(C.closeCard(), true)`); await t.frames(20);
      await open(["food"], "Food");
      const b2 = await coins();
      await card(`(C.press("kibble"), C.press("kibble"), true)`); await t.frames(6);
      t.check("supplies: a bag of kibble goes in her bag (30 coins)", b2 - await coins() === 30 && (await g(`ctx.pets.bag().kibble`)) === 5);
      await card(`(C.closeCard(), true)`); await t.frames(20);
      await open(["toy"], "Toys and beds");
      const b3 = await coins();
      await card(`(C.press("bedPlush"), C.press("bedPlush"), true)`); await t.frames(6);
      t.check("supplies: a bed for home (250 coins), owned once", b3 - await coins() === 250 && await g(`ctx.pets.owned().includes("bedPlush")`));
      await card(`(C.closeCard(), true)`); await t.frames(30);
    });

    // ════ 5. the wash + the check-up ════
    await step("services", async () => {
      const b = await coins();
      await put(4.45, 3.7, 0);
      t.L(`(${R}.use(${R}.hots.find(h => h.id === "groom")), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "Shaindy asks", 6000);
      await t.tap(0); await t.frames(4); await t.tap(0);            // (the line finishes, then: Yes)
      for (let k = 0; k < 8 && !await t.L(`${R}.data.doing === "groom"`); k++) { await t.tap(0); await t.frames(6); }
      t.check("wash: she pays the small fee and the wash starts", await t.L(`${R}.data.doing === "groom"`) && b - await coins() === await g(`${D}.TUNE.groom`), String(await coins()));
      await t.frames(70); await pic("wash");
      // (an upright phone: the lens stood inside the tank wall beside the tub, a brown plank for the whole wash)
      { const v0 = t.page.viewportSize(); if (v0.width > v0.height) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(3);
          const c = await t.L(`import("./js/features/pets/store/layout.js").then(async m => { const T = await import("three"), rt = ${R}, a = rt.focusAt, y0 = rt.yaw, d0 = rt.def.cam, out = []; for (const id of ["groom", "vet"]) { m.camTo(rt, m.LAY[id], T); const f = m.LAY[id].focus, k = rt.def.cam, D = k.dist * 1.6 * 0.78; out.push([id, +(f[0] + Math.sin(k.yaw) * D).toFixed(2)]); } rt.focusAt = a; rt.yaw = y0; rt.def.cam = d0; return out; })`);
          t.check("held upright, the lens at the tub and the vet's table stands clear of the tanks and the bench beside them", c.every(q => Math.abs(q[1]) < 6.1), JSON.stringify(c)); await t.page.setViewportSize(v0); await t.frames(3); } }
      await t.until(`!${R}.mode`, "the wash ends", 20000);
      t.check("wash: the puppy comes out fluffed", await t.L(`!!${R}.data.fols[0].fluffed`));
      for (let k = 0; k < 6 && await g(`!!ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(6); }
      const b2 = await coins();
      await put(-4.3, 3.6, 0);
      t.L(`(${R}.use(${R}.hots.find(h => h.id === "vet")), true)`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "Dr. Katz asks", 6000);
      for (let k = 0; k < 8 && !await t.L(`${R}.data.doing === "vet"`); k++) { await t.tap(0); await t.frames(6); }
      t.check("check-up: she pays the small fee, the pet is on the table", await t.L(`${R}.data.doing === "vet"`) && b2 - await coins() === await g(`${D}.TUNE.vet`), String(await coins()));
      await t.frames(60); await pic("vet");
      await t.until(`!${R}.mode`, "the check-up ends", 20000);
      await t.until(`__lulu3d.ctx.dialogOpen`, "the doctor's two lines", 6000);
      for (let k = 0; k < 10 && await g(`!!ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(8); }
      t.check("check-up: two lines and it's done", !await g(`!!ctx.dialogOpen`));
    });

    // ════ 6. everyone sees it ════
    await step("shared", async () => {
      const sh = await t.L(`import("./js/features/together/rooms.js").then(m => ({ v: typeof m.SHARED.petstore === "function" ? m.SHARED.petstore() : "none", act: __lulu3d.ctx.town.active, id: __lulu3d.ctx.town.id }))`);
      t.check("shared: the room is one of the shared rooms (one store per town)", sh.v === town, JSON.stringify(sh));
      // another player in the room: her bits say "a cat at my heel", then "I'm meeting the tuxedo kitten"
      const r = await t.L(`(() => { const rt = ${R}, D = __lulu3d.ctx.petstore.debug; const o = new D.THREE.Group(); o.position.set(-1, 0, 0); rt.set.add(o); const person = { obj: o }; window.__pstMate = person;
        const bits = 64 | (1 << 7) | (1 << 10);
        for (let i = 0; i < 30; i++) rt.def.mate(rt, person, bits, 0.033);
        const f = rt.data.mateFols.get(person);
        const out = { has: !!f, sp: f && f.sp, look: f && f.look, near: f ? Math.hypot(f.x + 1, f.z) : 99 };
        for (let i = 0; i < 5; i++) rt.def.mate(rt, person, (1 << 7) | (1 << 10) | (1 << 12), 0.033);
        out.meet = rt.data.pens.kittens.mates.get(person);
        return out; })()`);
      t.check("shared: another player's pet is drawn at their heel (her kind, her look)", r.has && r.sp === "cat" && r.look === "tuxedo" && r.near < 2, JSON.stringify(r));
      t.check("shared: the kitten another player is meeting comes to the front here too", r.meet === "tuxedo", JSON.stringify(r));
      await t.frames(70);
      t.check("shared: …it really walks to the front", await t.L(`${R}.data.pens.kittens.list.find(m => m.first && m.look === "tuxedo").k > 0.8`));
      await t.L(`(() => { const rt = ${R}; window.__pstMate.obj.removeFromParent(); return true; })()`); await t.frames(10);
      // the picture: another player is meeting a kitten, she watches it walk to the front
      await put(-2.6, -1.5, Math.PI + 0.5);
      await t.L(`(__lulu3d.ctx.petstore.debug.SH.fakeMate(${R}, (1 << 7) | (1 << 12), -4.0, -2.3, Math.PI), true)`);
      await t.frames(90); await pic("two-players");
      t.check("shared: with another player at the kittens, their kitten sits in the open gateway", await t.L(`(() => { const m = ${R}.data.pens.kittens.list.find(x => x.first && x.look === "tabby"); return m.k > 0.8 && Math.abs(m.z + 2.98) < 0.2; })()`));
      await t.L(`(__lulu3d.ctx.petstore.debug.SH.fakeMate(${R}, null), true)`); await t.frames(10);
      t.check("shared: a player who leaves takes their pet with them", await t.L(`${R}.data.mateFols.size === 0 && !${R}.data.pens.kittens.mates.size`));
    });

    // ════ out of the door with it ════
    await step("leave", async () => {
      await t.L(`(window.__pstHome = null, __lulu3d.on && 0, true)`);
      await g(`(L3.on("petstore:home", e => { window.__pstHome = e; }), true)`);
      await t.L(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back on the sidewalk", 20000);
      t.check("leave: walking out with a new pet tells the pet system (the hook for Ima's line)", await t.L(`!!(window.__pstHome && window.__pstHome.pet && window.__pstHome.pet.species === "dog")`));
      await g(`(() => { const f = ${JSON.stringify(front)}; if (ctx.foot.face) ctx.foot.face(Math.atan2(f.nx, f.nz)); if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.atan2(f.nx, f.nz) + 2.4; } return true; })()`);
      await t.frames(90); await pic("street-out");
    });

    // ════ back in with her dog: ONE dog at her heel (the pet system brings pets into rooms too — in here it steps aside) ════
    await step("one pet", async () => {
      await t.frames(30);
      if (!await inside()) return;
      await t.frames(80);
      const r = await t.L(`({ fols: (${R}.data.fols || []).length, strays: __lulu3d.ctx.petstore.debug.SH.strays(${R}) })`);
      t.check("one pet: she walks back in with her dog — exactly one dog at her heel", r.fols === 1 && r.strays === 0, JSON.stringify(r));
      await t.L(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back on the sidewalk again", 20000);
    });

    // ════ 6b. four pets at home: Ima's answer on the button is there to read (it ran out of it on both sides) ════
    await step("a full house", async () => {
      await g(`(["cat", "hamster", "goldfish", "turtle"].forEach(k => ctx.pets.adopt(k, { free: true })), true)`); const vp = t.page.viewportSize(); await t.page.setViewportSize({ width: 375, height: 667 });
      await g(`${D}.enter(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(front.id)}))`); if (!await t.until(`__lulu3d.state === "interior" && !!${R} && ${R}.ready`, "inside again", 40000)) return; await t.frames(20);
      await t.L(`(${R}.hots.find(h => h.id === "puppies").action(${R}), true)`); await t.until(`!!document.querySelector("#screenCard .pst-adopt")`, "the puppies' card", 20000); await t.frames(10);
      const q = await t.L(`(() => { const b = document.querySelector("#screenCard .pst-adopt"), R = document.createRange(); R.selectNodeContents(b); const a = R.getBoundingClientRect(), c = b.getBoundingClientRect(); return { text: b.textContent, in: a.left >= c.left && a.right <= c.right && a.top >= c.top && a.bottom <= c.bottom }; })()`); t.check("a full house: the whole answer is on the button", /ENOUGH/.test(q.text) && q.in, JSON.stringify(q));
      await t.click(/^Done/); await t.frames(20); await t.L(`(${R}.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 20000); await t.page.setViewportSize(vp);
    });

    // ════ 7. the switch ════
    await step("switch", async () => {
      await g(`(ctx.petstore.on_(false), true)`);
      await t.frames(70);
      t.check("switch off: the claim, the sign and the windows go", await g(`!${D}.FS.f && !${D}.FS.g && ctx.storefronts.stateOf(${JSON.stringify(front.id)}) !== "claimed"`));
      t.check("switch off: the door doesn't let her in", await g(`${D}.enter(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(front.id)}))`) === false);
      await g(`(ctx.petstore.on_(true), true)`);
      // 🍎 inside the iPhone app the store is ON (the owner, 2026-12-13); with the app brake pulled it is off whatever the switch says: COMING SOON, no door, no pin's door
      await g(`(${D}.APP.test = true, true)`);
      await t.frames(70);
      t.check("iPhone app: the store is there (claimed front, a way in)", await g(`ctx.petstore.on && !!${D}.FS.f && ctx.storefronts.stateOf(${JSON.stringify(front.id)}) === "claimed"`));
      await g(`(${D}.SWITCH.app = false, true)`);
      await t.frames(70);
      t.check("iPhone app, the brake pulled: the store is off — the front is unclaimed (COMING SOON), no sign, no windows, no way in", await g(`!ctx.petstore.on && !ctx.petstore.live && !${D}.FS.f && !${D}.FS.g && ctx.storefronts.stateOf(${JSON.stringify(front.id)}) !== "claimed" && ${D}.enter(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(front.id)})) === false`));
      await g(`(${D}.SWITCH.app = true, ${D}.APP.test = null, true)`);
      if (!await t.until(`!!__lulu3d.ctx.petstore.debug.FS.f`, "on again: claimed again", 8000)) console.log(JSON.stringify(await g(`({ live: ctx.petstore.live, town: ctx.town.active, id: ctx.town.id, st: L3.state, here: !!${D}.frontHere(), log: ${D}.FS.log.slice(-3), n: ctx.storefronts.debug.F.list.length })`)));
    });
  },
};
