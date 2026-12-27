// 👗 Clothes (features/clothes, roadmap 24): a clothing shop in each town + outfits on Lulu herself.
//   • a save without clothes = today's Lulu exactly (no extra shapes, her own colours)
//   • Lakewood's Simcha's Classic Clothing + Midwood's Avenue J'adore are walk-in rooms (town data `uses.clothes`, ✋ at the door)
//   • try on (free): the fitting room changes her, the mirror view, "take it off" puts her own clothes back, nothing saved
//   • buy at the counter: through garage/buy.js, the coins go down by the price, never below 0, the piece is hers
//   • keep it on: the outfit is saved, she walks out in it (on foot) and the car's Lulu wears the colour; ≤ 2 extra draws
//   • listed in 🛍️ Where to shop; the watchdog stays quiet
const W = require("../lib/qawatch.js");
module.exports = {
  name: "clothes",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,world",
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const st = () => g(`L3.state`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    const room = id => `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`;
    const topOf = expr => g(`ctx.clothes.seen(${expr}).top`);          // (either Lulu: clothes/wear.js › seen)
    const shapes = expr => g(`ctx.clothes.seen(${expr}).extras`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const town = async id => {
      if (await g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)}`)) return true;
      await W.pause(t, false);
      await playing();
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); await playing(); }
      await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id}'s models load`, 90000);
      await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
      const ok = await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)}`, `into ${id}`, 8000);
      await t.frames(30); await W.pause(t, true); await W.moved(t);
      return ok;
    };
    const onFootAt = async (name, out = 0.3) => {
      if (await st() !== "footRun") {
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
      }
      await W.pause(t, false);
      await g(`(() => { const sp = ctx.town.spot(${JSON.stringify(name)}); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * ${out}, 0.05, sp.z + sp.nz * ${out}); F.phase = "walk"; return true; })()`);
      await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`);
      await t.frames(6); await W.pause(t, true); await W.moved(t);
    };
    const walkIn = async re => {
      await onFootAt("clothes");
      const l = await label();
      t.check(`✋ at the clothing shop's door (${l})`, re.test(l));
      await W.pause(t, false);
      await t.tap(0);
      const ok = await t.until(`__lulu3d.state === "interior" && ${room("clothesShop")}`, "inside the clothing shop", 60000);
      await t.frames(10); await W.pause(t, true); await W.moved(t);
      return ok;
    };
    const walkOut = async () => {
      await W.pause(t, false);
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out of the shop", 30000);
      await t.frames(10); await W.pause(t, true); await W.moved(t);
    };
    // (a flow started the way a ✋ spot starts it: the room is busy until it's over)
    const run = code => g(`(() => { const rt = __interiors.room, D = ctx.clothes.debug.shop, P = id => ctx.clothes.pieces.find(p => p.id === id), o = rt.lulu.obj.position; rt.use({ id: "test", x: o.x, z: o.z + 1, action: () => { ${code}; } }); return true; })()`);
    const idle = what => t.until(`!__lulu3d.ctx.dialogOpen && !__interiors.room.busy && !__interiors.room.mode`, what, 15000);

    await W.install(t);

    // ════ 1. a save without clothes = today's Lulu ════
    t.check("ctx.clothes is there", await g(`!!ctx.clothes && Array.isArray(ctx.clothes.pieces) && ctx.clothes.pieces.length >= 20`));
    t.check("…nothing on: an empty outfit, nothing owned", await g(`JSON.stringify(ctx.clothes.current()) === "{}" && ctx.clothes.owned.length === 0`));
    await W.pause(t, false);      // (the test puts her out on foot: a declared cut)
    await playing();
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.obj`, "out on foot", 15000);
    t.check("…on foot she's her old self (sky-blue top, no extra shapes)", await topOf(`ctx.foot.obj`) === "#4fc3f7" && await shapes(`ctx.foot.obj`) === 0, String(await topOf(`ctx.foot.obj`)));
    t.check("every piece has a price, a slot, a shop and one line; the shop prices sit in 40–900",
      await g(`ctx.clothes.pieces.every(p => (p.price > 0 || p.shop === "own" || p.prize) && p.slot && p.shop && p.line && p.brand) && ctx.clothes.pieces.filter(p => p.shop === "midwood" || p.shop === "lakewood").every(p => p.price >= 40 && p.price <= 900)`));
    t.check("her own clothes are real pieces she owns from the start (top · skirt · tights · shoes, free)", await g(`["lulu_top", "lulu_skirt", "lulu_tights", "lulu_shoes"].every(id => ctx.clothes.owns(id) && ctx.clothes.pieces.find(p => p.id === id).price === 0)`));
    t.check("🛍️ Where to shop lists the clothing shops", await g(`ctx.shops.places().some(r => r.id === "clothes" && /Simcha/.test(r.where) && /Avenue J/.test(r.where))`));

    // ════ 2. Lakewood: Simcha's Classic Clothing ════
    if (!await town("lakewood")) return;
    t.check("Lakewood has the shop on its street (town data uses.clothes → a spot)", await g(`!!ctx.town.spot("clothes")`));
    t.check("…walk in (✋ at the door → a room)", await walkIn(/SIMCHA/));
    t.check("…the room: racks, the counter + Mrs. Rosenbaum, the fitting room, a mannequin",
      await g(`["rackA", "rackB", "table", "counter", "fitting", "mannequin"].every(id => __interiors.room.hots.some(h => h.id === id)) && !!__interiors.room.byId.clerk`));
    await t.shot("simchas");
    const lulu = `__interiors.room.lulu.obj`;
    t.check("…Lulu walks in in her own clothes (sky-blue top, no extra shapes)", await topOf(lulu) === "#4fc3f7" && await shapes(lulu) === 0, `${await topOf(lulu)} · ${await shapes(lulu)}`);

    // try on (free): the blouse
    const W0 = await coins();
    await W.pause(t, false);
    await run(`return D.tryOn(rt, P("lk_blouse"))`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the mirror's question", 12000);
    await t.frames(20);
    await t.frames(20);
    await t.shot("tryon-mirror");
    const glass = await t.L(`import("three").then(T => { const r = __interiors.room, c = r.set.camera, o = r.lulu.obj, f = new T.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), d = c.position.clone().sub(o.position).setY(0).normalize(); c.updateMatrixWorld(); const y = h => (1 - new T.Vector3(o.position.x, o.position.y + h, o.position.z).project(c).y) / 2 * innerHeight, card = document.querySelector("#dialog").getBoundingClientRect(); return { front: +f.dot(d).toFixed(2), head: Math.round(y(1.75)), feet: Math.round(y(0.05)), card: Math.round(card.top) }; })`);
    t.check("🪞 she sees what she has on: from the front, head to feet, above the question", glass.front > 0.9 && glass.head > 0 && glass.feet <= glass.card + 4 && glass.feet - glass.head > 120, JSON.stringify(glass));
    t.check("trying on: she's wearing the white blouse in the fitting room", await topOf(lulu) === "#ffffff", await topOf(lulu));
    t.check("…it's free and nothing is saved yet", await coins() === W0 && await g(`!ctx.clothes.current().top`));
    await t.click(/Take it off/);
    await idle("back out of the fitting room");
    t.check("…take it off: her own top again, still nothing saved", await topOf(lulu) === "#4fc3f7" && await g(`!ctx.clothes.current().top`));

    // buy at the counter: the coat (450) — then the robe (300) is more than she has left
    await run(`return D.buyAtCounter(rt, P("lk_coat"), false)`);
    await idle("the coat bought + handed over");
    t.check("buying the navy coat: −450 coins, it's hers", await coins() === W0 - 450 && await g(`ctx.clothes.owns("lk_coat")`), `${W0} → ${await coins()}`);
    t.check("…the bag is in her hand", await g(`!!__interiors.room.inHand`));
    const W1 = await coins();
    await run(`return D.buyAtCounter(rt, P("lk_robe"), false)`);
    await idle("no sale");
    t.check("the robe (300) with 150 left: no sale, the wallet unchanged (never below 0)", await coins() === W1 && await g(`!ctx.clothes.owns("lk_robe")`));

    // keep it on: the coat she owns
    await run(`return D.tryOn(rt, P("lk_coat"))`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the mirror's question", 12000);
    await t.frames(30);      // (the line types out first: a tap then would only finish it)
    const opts = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent).join(" | ")`);
    t.check("…the mirror asks: keep it on (she owns it)", await t.click(/Keep it on/), opts);

    await idle("out of the fitting room");
    t.check("keep it on: the coat is her outfit now (saved)", await g(`ctx.clothes.current().outer === "lk_coat"`));
    t.check("…the coat is on her: navy sleeves + one coat shape", await topOf(lulu) === "#1d2a5c" && await shapes(lulu) === 1, `${await topOf(lulu)} · ${await shapes(lulu)}`);
    await t.shot("coat-on");
    // (her own bubble over her head was in her portrait: a white sheet across her face. Held right before it; a face is kept 25 s, so: later)
    await t.frames(800); await t.L(`(window.__interiors.room.bubble("Ima would say it's nice. Ima says that about everything.", window.__interiors.room.lulu.obj, 9), true)`); await t.frames(30);
    const white = await t.L(`import("./js/core/portrait.js").then(P => { const rt = window.__interiors.room, L = rt.lulu.obj, h = L.rotation.y; let n = 0; rt.set.scene.traverseVisible(m => { if (m.isSprite && m.scale.x > 0.5) { n++; m.position.set(L.position.x + Math.sin(h) * 0.4, 1.5, L.position.z + Math.cos(h) * 0.4); m.updateMatrixWorld(true); } });
      const c = P.portrait("Lulu", { person: rt.lulu }); if (!c) return [P.PS.last, n, -1]; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 225) k++; return [P.PS.last, n, +(k / (d.length / 4)).toFixed(3)]; })`);
    t.check("her portrait shows her face, not her bubble", white[0] === "drawn" && white[1] > 0 && white[2] < 0.12, JSON.stringify(white));
    await W.pause(t, true); await W.moved(t);
    await walkOut();
    { const d = await g(`(() => { const sp = ctx.town.spot("clothes"), p = ctx.foot.pos; return +Math.hypot(sp.x - p.x, sp.z - p.z).toFixed(1); })()`);
      t.check(`…out of the shop's own door (${d} m), still in town`, d < 7 && await g(`ctx.town.active`)); }
    t.check("she walks out of the shop in it (on foot: the coat)", await topOf(`ctx.foot.obj`) === "#1d2a5c" && await shapes(`ctx.foot.obj`) === 1, `${await topOf(`ctx.foot.obj`)}`);
    t.check("…at the wheel too (the car's Lulu: the coat's colour)", await g(`(() => { let c = null; ctx.car.driver && ctx.car.driver.traverse(o => { if (o.isMesh && (o.userData.clBase || o.material).name === "Shirt") c = "#" + o.material.color.getHexString(); }); return c; })()`) === "#1d2a5c");
    t.check("…the save holds it (owned + wearing) for the 💾 save code", await t.L(`(() => { const s = JSON.parse(localStorage.getItem("lulu3dSave") || "{}"); const c = (s.f || {}).clothes || {}; return c.owned && c.owned.includes("lk_coat") && c.wear && c.wear.outer === "lk_coat"; })()`).catch(() => false) || await g(`ctx.clothes.debug.S.wear.outer === "lk_coat"`));
    t.check("…the compact form for other players round-trips", await g(`ctx.clothes.decode(ctx.clothes.encode(ctx.clothes.current())).outer === "lk_coat" && JSON.stringify(ctx.clothes.decode("junk,,,,nope")) === "{}"`));
    await t.shot("street-coat");
    { const r = await W.report(t); W.log(r); W.check(t, "Lakewood's clothing shop", r); await W.reset(t); }

    // ════ 3. Midwood: Avenue J'adore ════
    if (!await town("midwood")) return;
    t.check("Midwood: Avenue J'adore is walk-in", await walkIn(/AVENUE J'ADORE/));
    // the walk to the fitting room (the owner: "sometimes she doesn't make it into the changing room … and changes right
    // then"): from every rack spot — and once with something dropped right in the way — the change starts INSIDE the cubicle
    {
      const spots = await g(`__interiors.room.hots.filter(h => ["rackA", "rackB", "table", "mannequin", "counter", "shopper", "wall"].includes(h.id)).map(h => ({ id: h.id, x: h.x, z: h.z }))`);
      const bad = [];
      for (const [k, sp] of spots.entries()) {
        const block = k === spots.length - 1;
        await g(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(${sp.x}, 0, ${sp.z}); ${block ? `rt.cols.push({ id: "testBlock", x0: 1.0, x1: 3.4, z0: -1.3, z1: -0.7, on: true });` : ""} return true; })()`);
        await t.frames(2);
        await run(`return D.fittingRoom(rt)`);
        await idle("the twirl in the fitting room");
        const at = await g(`(() => { const L = ctx.clothes.debug.shop.lastChange; return { x: +L.x.toFixed(2), z: +L.z.toFixed(2), inside: ctx.clothes.debug.shop.inCubicle(L) }; })()`);
        if (!at.inside) bad.push(`${sp.id}${block ? "+block" : ""}@${at.x},${at.z}`);
        if (block) await g(`(__interiors.room.cols = __interiors.room.cols.filter(c => c.id !== "testBlock"), true)`);
      }
      t.check(`from every spot in the shop (${spots.length}, the last with a box dropped in the way) the change starts inside the fitting room`, spots.length >= 5 && !bad.length, bad.join(" "));
    }
    t.check("…its own stock (the puffer, the It Bag, the iced coffee)", await g(`["mw_puffer", "mw_itbag", "mw_coffee"].every(id => ctx.clothes.pieces.find(p => p.id === id).shop === "midwood")`));
    await run(`return D.tryOn(rt, P("mw_coffee"))`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the mirror's question", 12000);
    await t.frames(30);
    t.check("trying on the iced coffee: one shape in her hand (+ the coat: 2 extra at most)", await shapes(lulu) === 2, String(await shapes(lulu)));
    await t.shot("javenue-tryon");
    await t.click(/Take it off/);
    await idle("out of the fitting room");
    // a line-up of every shape (a still for people to look at; removed again)
    const lined = await t.L(`import("./js/core/people.js").then(m => { const rt = __interiors.room, out = []; const looks = [{ outer: "mw_puffer", acc: "mw_shades" }, { outer: "mw_camel", acc: "mw_itbag" }, { outer: "lk_robe" }, { outer: "lk_cardigan", top: "lk_blouse", acc: "lk_pearls" }, { top: "mw_sweater", skirt: "mw_tennis", shoes: "mw_sneakers", acc: "mw_headband" }, { top: "lk_blue", skirt: "lk_navy", acc: "lk_pocketbook", shoes: "lk_shoes" }]; looks.forEach((o, i) => { const p = m.spawnPerson("luluPerson", { outfit: o }); p.obj.position.set(-3.2 + i * 1.25, 0, 2.2); rt.add(p.obj); out.push(p.obj); }); window.__lineup = out; rt.def.cam = Object.assign({}, rt.def.cam, { dist: 5.2, height: 1.6, lookY: 0.9, clampX: 0 }); rt.lulu.obj.position.set(0, 0, 0.6); return out.length; })`);
    await t.frames(40);
    await t.shot("lineup");
    t.check("the line-up: every coat + extra shape builds (6 Lulus, one or two shapes each)", lined === 6 && await t.L(`window.__lineup.every(o => { const n = __lulu3d.ctx.clothes.seen(o).extras; return n >= 1 && n <= 2; })`));
    await t.L(`(window.__lineup.forEach(o => o.removeFromParent()), true)`);
    await walkOut();
    { const r = await W.report(t); W.log(r); W.check(t, "Midwood's clothing shop", r); }

    // ════ 4. her closet at Ima's: the only place at home she changes ════
    await W.pause(t, false);          // (the test takes her home through the title: not gameplay)
    await playing();
    if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(L3.setState("title"), true)`);
    await t.frames(20);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
    t.check("at home she's still in the coat (the save)", await topOf(`ctx.foot.obj`) === "#1d2a5c");
    const door = await g(`ctx.decor.debug.spotAt("door")`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); return true; })()`);
    await t.frames(3);
    await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
    await g(`ctx.decor.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && ${room("luluHome")}`, "inside Ima's house", 30000)) return;
    await t.frames(10);
    t.check("a closet in her room at Ima's (✋ outside every wall)", await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "closet"); if (!h) return false; return !r.cols.some(c => c.on !== false && h.x > c.x0 && h.x < c.x1 && h.z > c.z0 && h.z < c.z1); })()`));
    t.check("…and still no decorating at Ima's", !(await g(`__interiors.room.hots.some(h => /^slot:/.test(h.id))`)));
    await run(`return ctx.clothes.debug.closet.openCloset(rt)`);
    await t.until(`!!document.querySelector("#screenCard .sp")`, "the closet card", 15000);
    await t.frames(20);
    t.check("the closet card: her coat + 'No coat'", await t.L(`["lk_coat", "plain:outer"].every(id => !!document.querySelector('#screenCard .dp-opt[data-opt="' + id + '"]'))`));
    await t.L(`document.querySelector('#screenCard .dp-opt[data-opt="plain:outer"]').click()`);
    await t.frames(4);
    t.check("…picking 'No coat' previews it on her (no coat shape), nothing saved yet", await shapes(lulu) === 0 && await g(`ctx.clothes.current().outer === "lk_coat"`));
    await t.shot("closet");
    // …and the card never stands in front of her: her head, waist and shoes are on the screen, outside it, on a phone upright, sideways and on a computer; the buttons are in reach without scrolling
    const vp = t.page.viewportSize(), seen = {};
    for (const [n, w, h] of [["upright", 390, 844], ["sideways", 844, 390], ["computer", 1280, 720]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(60);
        seen[n] = await g(`(() => { const r = __interiors.room, c = r.set.camera, o = r.lulu.obj, k = document.querySelector("#screenCard").getBoundingClientRect(), v = o.position.clone(), b = [...document.querySelectorAll("#screenCard .menu .btn")].filter(e => e.style.display !== "none").every(e => { const q = e.getBoundingClientRect(); return q.top >= k.top && q.bottom <= k.bottom + 1 && q.bottom <= innerHeight; });
            c.updateMatrixWorld(true); const pts = [1.85, 1.0, 0.02].map(y => { v.copy(o.position); v.y += y; v.project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
            return { ok: b && pts.every(([x, y]) => x > 0 && x < innerWidth && y > 0 && y < innerHeight && !(x > k.left && x < k.right && y > k.top && y < k.bottom)) && (pts[2][1] - pts[0][1]) / innerHeight > 0.3, b, pts, card: [k.left, k.top, k.right, k.bottom] }; })()`);
    }
    t.check("…with nothing see-through left over her, and the day's list off her face", await g(`[...(__interiors.room.faded || new Map()).values()].every(f => f.a < 0.05) && [...document.querySelectorAll(".day-chip")].every(e => getComputedStyle(e).visibility === "hidden")`));
    // (Ima's exercise bike stands right before her old closet once she's moved out: it hid her legs and shoes)
    { const vp1 = t.page.viewportSize(); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(20);
      await t.L(`import("three").then(T => { const r = __interiors.room, o = r.lulu.obj.position, m = window.__bike = new T.Mesh(new T.BoxGeometry(0.6, 1.0, 0.2), new T.MeshStandardMaterial({ color: "#c62828" })); m.position.set(o.x + 0.1, o.y + 0.5, o.z + 1.3); r.add(m); return true; })`); await t.frames(50);
      const b = await g(`(() => { const r = __interiors.room, f = r.faded && r.faded.get(__bike); return { far: +(r.set.camera.position.z - r.lulu.obj.position.z).toFixed(2), a: f ? +f.a.toFixed(2) : 1, shown: __bike.visible }; })()`);
      t.check("a thing that stands between the mirror and her is out of the picture", b.far > 1.5 && (b.a < 0.2 || !b.shown), JSON.stringify(b)); await g(`(__bike.removeFromParent(), true)`); await t.page.setViewportSize(vp1); await t.frames(30); }
    // (her dog lay down before the lens, over the shoes she was choosing)
    { let seen = null; await t.L(`Promise.all([import("./js/features/pets/world.js"), import("./js/core/ctx.js")]).then(([{ W }, { emit }]) => { const was = [W.comp, W.where], c = { group: { visible: true } }, q = window.__pet = {}; W.comp = c; W.where = "room"; emit("mirror", { on: true }); q.on = c.group.visible; emit("mirror", { on: false }); q.off = c.group.visible; W.comp = was[0]; W.where = was[1]; return true; })`); seen = await t.L("[__pet.on, __pet.off]"); t.check("a dog waits outside the mirror's picture, and comes back", seen[0] === false && seen[1] === true, JSON.stringify(seen)); }
    await t.page.setViewportSize({ width: 375, height: 667 }); await t.frames(40); t.check("…and on a phone the hearts and the pills aren't on her face (or on a hat)", await g(`(() => { const r = __interiors.room, c = r.set.camera, o = r.lulu.obj, v = o.position.clone(); v.y += 1.7; c.updateMatrixWorld(true); v.project(c); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
        return ![...document.querySelectorAll("#hud .hud-tl .pill, #objLine .obj-main > *")].some(e => { const q = e.getBoundingClientRect(); return q.width && getComputedStyle(e).visibility !== "hidden" && q.left < x + 45 && q.right > x - 45 && q.top < y + 30 && q.bottom > y - 40; }); })()`));
    await t.page.setViewportSize(vp); await t.frames(6);
    t.check("…and she stands beside the card, whole and big, on every screen", Object.values(seen).every(q => q.ok), JSON.stringify(seen));
    await t.click(/Put it on/);
    await idle("changed at the closet");
    t.check("…👗 Put it on: changed (the coat off, saved)", await g(`!ctx.clothes.current().outer`) && await topOf(lulu) === "#4fc3f7");
    await run(`return ctx.clothes.debug.closet.openCloset(rt)`);
    await t.until(`!!document.querySelector("#screenCard .sp")`, "the closet card again", 15000);
    await t.frames(10);
    await t.L(`document.querySelector('#screenCard .dp-opt[data-opt="lk_coat"]').click()`);
    await t.frames(3);
    await t.click(/Save look/);
    t.check("…💾 save this look: kept as Look 1", await g(`ctx.clothes.debug.S.saved.length === 1 && ctx.clothes.debug.S.saved[0].outer === "lk_coat"`));
    await t.click(/^Done/); await t.frames(6); t.check("…the hearts are back after the closet", await t.L(`!document.body.classList.contains("mirror-up")`));
    await idle("closet closed");
    t.check("…Done without putting it on: back in what she wore", await g(`!ctx.clothes.current().outer`) && await shapes(lulu) === 0);
    await W.pause(t, false);
    await g(`(window.__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "back out on the porch", 30000);

    // ════ 5. friends see it: her look rides in the party state; a friend's Lulu wears what she sends ════
    t.check("a friend's outfit (d.x.ot) dresses the Lulu drawn for her; an old client's (none) = the default look", await t.L(`import("./js/core/people.js").then(m => {
      const C = __lulu3d.ctx.clothes, n = o => __lulu3d.ctx.clothes.seen(o).extras;
      const a = m.spawnPerson("luluPerson", { outfit: C.outfitOf({ x: { ot: C.encode({ outer: "mw_puffer", acc: "mw_shades" }) } }) });
      const b = m.spawnPerson("luluPerson", { outfit: C.outfitOf({ x: {} }) });
      const c = m.spawnPerson("luluPerson", { colors: { Top: "#FF6D2E", Bottom: "#FF6D2E" } });
      return n(a.obj) === (a.doll ? 2 : 1) && n(b.obj) === 0 && n(c.obj) === 0;
    })`));

    // ════ 6. JFK's luxury house (built + waiting for its door from the airport: direct entry) ════
    t.check("Maison de Gelt's stock: 15 pieces at 2,000–25,000; the bag costs more than the cheapest house",
      await g(`(() => { const L = ctx.clothes.pieces.filter(p => p.shop === "jfk"); const bag = L.find(p => p.id === "jfk_bag"); return L.length === 15 && L.every(p => p.price >= 2000 && p.price <= 25000) && bag.price > 7000; })()`));
    await W.pause(t, false);
    await g(`ctx.clothes.enterAs("jfk", { exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (await t.until(`__lulu3d.state === "interior" && ${room("clothesShop")}`, "inside Maison de Gelt", 60000)) {
      await t.frames(20);
      t.check("…walk in: MAISON DE GELT, Giselle (born Gittel) at the counter", /MAISON DE GELT/.test(await g(`__interiors.room.def.title`)) && /Gittel/.test(await g(`__interiors.room.byId.clerk.name`)));
      await t.shot("maison-de-gelt");
      const W2 = await coins();
      await run(`return D.buyAtCounter(rt, P("jfk_bag"), false)`);
      await idle("no sale at Maison de Gelt");
      t.check("…Le Sac Kugel (25,000) with " + W2 + " coins: no sale, nothing spent", await coins() === W2 && await g(`!ctx.clothes.owns("jfk_bag")`));
      // ── 👜 numbered pieces, world-wide (a fake relay behind a stubbed fetch: reserve → pay → confirm) ──
      await t.L(`(() => {
        const W = window.__fakeWear = { stock: { jfk_bag: { total: 25, left: 0 }, jfk_trench: { total: 50, left: 0 }, jfk_wrap: { total: 75, left: 12 }, jfk_shades: { total: 100, left: 40 } }, held: {}, mine: {}, expireNext: false, calls: [] };
        const real = window.__realFetch = window.__realFetch || window.fetch;
        window.fetch = async (url, o) => {
          const u = String(url); if (!u.startsWith("http://fake-relay")) return real(url, o);
          const p = u.slice("http://fake-relay".length), b = o && o.body ? JSON.parse(o.body) : {}; W.calls.push(p);
          const J = (j, st = 200) => ({ status: st, json: async () => j });
          if (p === "/wear/stock") return J({ v: 1, stock: W.stock });
          if (p === "/wear/mine") return J({ mine: Object.entries(W.mine).map(([k, n]) => ({ p: k, n, st: 2 })), stock: W.stock });
          const s = W.stock[b.p];
          if (p === "/wear/reserve") { if (W.mine[b.p]) return J({ ok: false, why: "owned", n: W.mine[b.p] }); if (!s.left) return J({ ok: false, why: "soldout" }); W.held[b.p] = s.total - s.left + 1; s.left--; return J({ ok: true, n: W.held[b.p], total: s.total }); }
          if (p === "/wear/confirm") { if (W.expireNext) { W.expireNext = false; delete W.held[b.p]; s.left++; return J({ ok: false, why: "expired" }); } const n = W.held[b.p]; delete W.held[b.p]; W.mine[b.p] = n; return J({ ok: true, n, total: s.total }); }
          if (p === "/wear/cancel") { if (W.held[b.p]) { delete W.held[b.p]; s.left++; } return J({ ok: true }); }
          return J({ error: "nf" }, 404);
        };
        const L = __lulu3d.ctx.clothes.debug.limited.L; L.testBase = "http://fake-relay"; L.testAccount = true;
        return true;
      })()`);
      await g(`ctx.clothes.refreshStock(true)`);
      await t.frames(5);
      t.check("the shelf: the bag SOLD OUT, the wrap '12 of 75 left', a plain luxury piece has no tag", await g(`(() => { const T = ctx.clothes.debug.shop; const s = ctx.clothes.stockOf; return s("jfk_bag").left === 0 && s("jfk_wrap").left === 12 && s("jfk_wrap").total === 75 && !s("jfk_silk").limited; })()`));
      await g(`(ctx.clothes.debug.S.owned.length, true)`);
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.totalCoins = 10000; }); })`);
      const C0 = await coins();
      await run(`return D.buyAtCounter(rt, P("jfk_wrap"), false)`);
      await idle("the wrap bought");
      t.check("buying the wrap: the server's number (No. 64 of 75), −6,500 coins, hers", await g(`ctx.clothes.owns("jfk_wrap") && ctx.clothes.debug.S.nums.jfk_wrap === 64`) && await coins() === C0 - 6500, `${C0} → ${await coins()} · ${await g(`JSON.stringify(ctx.clothes.debug.S.nums)`)}`);
      t.check("…reserve → confirm on the relay, nothing pending", await t.L(`window.__fakeWear.calls.includes("/wear/reserve") && window.__fakeWear.calls.includes("/wear/confirm") && Object.keys(__lulu3d.ctx.clothes.debug.S.pending).length === 0`));
      const C1 = await coins();
      await run(`return D.buyAtCounter(rt, P("jfk_bag"), false)`);
      await idle("the bag: sold out");
      t.check("the bag (sold out): no sale, no coins", await coins() === C1 && await g(`!ctx.clothes.owns("jfk_bag")`));
      await t.L(`(window.__fakeWear.expireNext = true, true)`);
      await run(`return D.buyAtCounter(rt, P("jfk_shades"), false)`);
      await idle("the shades: the hold ran out");
      t.check("a hold that ran out before confirm: the coins come back, the piece isn't hers", await coins() === C1 && await g(`!ctx.clothes.owns("jfk_shades")`), `${C1} → ${await coins()}`);
      await g(`(ctx.clothes.debug.limited.L.testAccount = false, true)`);
      const accountOn = await g(`!!(ctx.accounts && ctx.accounts.name)`);
      if (!accountOn) {
        await run(`return D.buyAtCounter(rt, P("jfk_shades"), false)`);
        await idle("no account");
        t.check("no username: a numbered piece can't be bought (one line at the counter), no coins", await coins() === C1 && await g(`!ctx.clothes.owns("jfk_shades")`));
      }
      await g(`(ctx.clothes.debug.limited.L.testAccount = true, true)`);
      // a new phone: the server says the trench is hers → it comes back, never charged
      await t.L(`(window.__fakeWear.mine.jfk_trench = 7, true)`);
      await g(`ctx.clothes.restore()`);
      await t.frames(3);
      t.check("restore: a numbered piece the server says is hers comes back (No. 7 of 50), no charge", await g(`ctx.clothes.owns("jfk_trench") && ctx.clothes.debug.S.nums.jfk_trench === 7`) && await coins() === C1);
      await t.L(`(() => { window.fetch = window.__realFetch; const L = __lulu3d.ctx.clothes.debug.limited.L; L.testBase = null; L.testAccount = false; return true; })()`);
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    }

    // ════ 7. what she wears is PERMANENT until she changes: a reload, jail, a save code on another device ════
    await g(`(ctx.clothes.debug.S.owned.includes("lk_blouse") || ctx.clothes.debug.S.owned.push("lk_blouse"), ctx.clothes.wear({ outer: "lk_coat", top: "lk_blouse" }, "test"), true)`);
    t.check("wearing the coat + the white blouse", await g(`ctx.clothes.current().outer === "lk_coat" && ctx.clothes.current().top === "lk_blouse"`));
    await t.L(`import("./js/core/save.js").then(m => (m.flushShared(), m.saveNow(), true))`);
    await W.pause(t, false);
    await t.boot();                                            // (a reload: the same browser, the same saves)
    t.check("after a reload: still the coat + blouse (the save)", await g(`ctx.clothes.current().outer === "lk_coat" && ctx.clothes.current().top === "lk_blouse"`));
    await t.frames(60);
    t.check("…the car's Lulu on the title: the coat's colour", await g(`(() => { let c = null; ctx.car.driver && ctx.car.driver.traverse(o => { if (o.isMesh && (o.userData.clBase || o.material).name === "Shirt") c = "#" + o.material.color.getHexString(); }); return c; })()`) === "#1d2a5c");
    await t.click(/PLAY/);
    if (await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.obj`, "on foot at home after the reload", 60000)) {
      t.check("…on foot at home: in the coat", await topOf(`ctx.foot.obj`) === "#1d2a5c" && await shapes(`ctx.foot.obj`) === 1, String(await topOf(`ctx.foot.obj`)));
    }
    const jail = await t.L(`import("./js/features/law/scene.js").then(m => { const top = o => __lulu3d.ctx.clothes.seen(o).top, n = o => __lulu3d.ctx.clothes.seen(o).extras;
      const a = m.lulu(true), b = m.lulu(false); return { jumpsuit: top(a.obj), jShapes: n(a.obj), after: top(b.obj), aShapes: n(b.obj) }; })`);
    t.check("jail: the jumpsuit replaces it (orange, no coat) … and out again she's back in the coat", jail.jumpsuit === "#ff6d2e" && jail.jShapes === 0 && jail.after === "#1d2a5c" && jail.aShapes === 1, JSON.stringify(jail));
    const pic = await t.L(`import("./js/features/meta/portraits.js").then(m => m.portrait("luluPerson", { size: 64 })).then(u => typeof u === "string" && u.length > 100)`);
    t.check("…her scrapbook portrait renders (dressed)", pic);
    // a save code onto a fresh device
    const code = await t.L(`import("./js/features/meta/screens.js").then(m => m.saveToCode())`);
    await t.L(`(() => { const code = ${JSON.stringify(code)}; const s = JSON.parse(decodeURIComponent(escape(atob(code.slice(6))))); const three = s.lulu3d; delete s.lulu3d; localStorage.clear(); localStorage.setItem("luluSaveV2", JSON.stringify(s)); localStorage.setItem("lulu3dSave", JSON.stringify(three)); sessionStorage.setItem("__seeded", "1"); return true; })()`);
    await t.boot();
    t.check("a save code on another device: still the coat + blouse, the coat still hers", await g(`ctx.clothes.current().outer === "lk_coat" && ctx.clothes.owns("lk_coat")`));
    // back to her own look, piece by piece (her own pieces are in the closet)
    await g(`(ctx.clothes.wear({ outer: "lk_coat", top: "lulu_top" }, "test"), true)`);
    t.check("her own top is wearable (the original sky-blue, the coat stays)", await g(`ctx.clothes.debug.wear.colorsOf(ctx.clothes.current()).shirt === "#4FC3F7" && ctx.clothes.current().outer === "lk_coat"`));
  },
};
