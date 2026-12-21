// 💼 CAREERS OUT IN THE WORLD, part 10 (ci/careers-world): 👥 A FRIEND IN THE GURU'S AUDIENCE (golden rule 11) —
//   • the Kvell Method's front is a SHARED room (together/rooms.js › SHARED.storefront, wrapped by careers/guru.js for
//     that one front: "kvell:<town>"; any other front keeps what it had)
//   • HER side: while her seminar runs, her room pose bits carry HOST (0x400); a friend whose bits carry SEAT (0x800)
//     sitting in a chair → that chair's attendee steps out on her screen (the friend's own Lulu is in it), back when
//     the friend gets up
//   • the FRIEND's side: a friend in the room with HOST → the same six chairs come out here (seatsOf: the room's own
//     geometry) + ✋ Take a seat → she walks to a free chair and SITS (SEAT on); the host's chairs gone → hers go, she's up
// (one browser: the other player is a stand-in figure handed to the room's `mate`, as together/rooms.js does per friend)
// --shots: the friend's side, seated in the second row.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersworld10",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, GD = `ctx.careers.debug.guru`, M = `ctx.careers.debug.guru.FR`, R = `window.__interiors.room`;
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const pickOpt = async (re, label) => {
      for (let i = 0; i < 120; i++) {
        const o = await opts();
        if (o.length) { const k = o.findIndex(x => re.test(x)); if (k < 0) { t.check(`${label}: an option like ${re}`, false, JSON.stringify(o)); return ""; } await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(3); return o[k]; }
        if (await g(`ctx.dialogOpen`)) await t.tap(0);
        await t.frames(3);
      }
      t.check(`${label}: a choice came`, false); return "";
    };
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(16); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    const onFoot = async () => {
      if (await g(`ctx.state`) === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await g(`ctx.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const enterShop = async () => {
      await onFoot();
      const f = await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.id === ${M}.claimed); return f && f.door ? f : null; })()`);
      if (!f) { t.check("the seminar room's front is claimed in Lakewood", false); return false; }
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${f.door.x + (f.nx || 0) * 1.4}, 0.05, ${f.door.z + (f.nz || 0) * 1.4}); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.claimed)), true)`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside the seminar room", 60000);
    };
    // the other player: a stand-in figure at (x, z) with pose bits, handed to the room's mate ~10× a second
    const mateOn = (x, z, bits) => g(`(() => { clearInterval(window.__kvMate); const rt = ${R}, fig = { obj: { position: { x: ${x}, z: ${z} } } }; window.__kvMate = setInterval(() => { try { rt.def.mate(rt, fig, ${bits}, 0.1); } catch (e) { window.__kvErr = String(e); } }, 100); return true; })()`);
    const mateOff = () => g(`(clearInterval(window.__kvMate), true)`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(${D}.SWITCH.guru = true, true)`);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood loads", 120000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "into Lakewood", 30000)) return;
    await onFoot();
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    if (!await t.until(`!!__lulu3d.ctx.careers.debug.guru.FR.claimed`, "the seminar room claims its front", 60000)) return;

    await step("friend", async () => {
      if (!await enterShop()) return;
      const inst = await t.L(`import("./js/features/together/rooms.js").then(m => m.SHARED.storefront ? m.SHARED.storefront() : null)`);
      t.check(`the Kvell front is a shared room, its own copy per town (${inst})`, inst === "kvell:lakewood");
      t.check("a plain visit: no audience bits", await g(`(${R}.def.shareBits(${R}) & 0xc00) === 0`));
      // a friend standing at the front with HOST on → the chairs come out on THIS screen
      const front = await g(`(() => { const G = ${GD}.seatsOf(${R}); return G.stage; })()`);
      await mateOn(front.x, front.z, 0x400);
      await t.until(`!!__lulu3d.ctx.careers.debug.guru.AUD.ch`, "the friend's chairs come out", 5000);
      const ch = await g(`(() => { const A = ${GD}.AUD, h = ${R}.hots.find(x => x.id === "kvellSeat"); return { n: A.ch ? A.ch.children.length : 0, hot: !!h, on: !!(h && h.enabled()) }; })()`);
      t.check(`her seminar on a friend's screen: six chairs + ✋ Take a seat (${JSON.stringify(ch)})`, ch.n === 6 && ch.hot && ch.on);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "kvellSeat"); rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
      await t.until(`!!__lulu3d.ctx.careers.debug.guru.AUD.seat`, "she sits down", 15000);
      await t.frames(20);
      const s = await g(`(() => { const A = ${GD}.AUD, rt = ${R}, p = rt.lulu.obj.position, G = ${GD}.seatsOf(rt), c = G.seats[A.seat.k]; return { k: A.seat.k, sit: !!(rt.luluPose && rt.luluPose.sit), d: +Math.hypot(p.x - c.x, p.z - c.z).toFixed(2), bits: rt.def.shareBits(rt) & 0xc00 }; })()`);
      t.check(`✋ Take a seat: she sits in a back-row chair, SEAT in her bits (${JSON.stringify(s)})`, s.sit && s.d < 0.1 && s.k >= 3 && s.bits === 0x800);
      await shots("careers-world-audience");
      await mateOff();
      await t.until(`!__lulu3d.ctx.careers.debug.guru.AUD.ch`, "the host's chairs gone → hers go", 8000);
      t.check("the seminar over on the host's side: her chairs put away, she's up", await g(`!${GD}.AUD.seat && !(${R}.luluPose && ${R}.luluPose.sit) && (${R}.def.shareBits(${R}) & 0xc00) === 0`));
      t.check("…no error in the room's mate", !await g(`window.__kvErr || ""`));
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    });

    await step("host", async () => {
      await g(`(${D}.hire("guru"), true)`);
      if (!await enterShop()) return;
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "owner"); rt.use(h); return true; })()`);
      await pickOpt(/My seminar/, "seminar");
      await pickOpt(/Start my shift/, "start");
      if (!await t.until(`!!__lulu3d.ctx.careers.debug.guru.GU.cur`, "the seminar starts", 10000)) return;
      await t.frames(10);
      t.check("her seminar on: HOST in her room bits", await g(`(${R}.def.shareBits(${R}) & 0x400) === 0x400`));
      const seat = await g(`${GD}.GU.cur.seats[4]`);
      await mateOn(seat.x, seat.z, 0x800 | 1);
      await t.frames(20);
      const a = await g(`(() => { const P = ${GD}.GU.cur.people; return P.map(p => !!(p && p.p.obj.visible)); })()`);
      t.check(`a friend sitting in chair 5: that attendee steps out, the rest stay (${JSON.stringify(a)})`, a[4] === false && a.filter(Boolean).length === 5);
      await mateOff();
      await t.frames(40);
      await t.until(`__lulu3d.ctx.careers.debug.guru.GU.cur && __lulu3d.ctx.careers.debug.guru.GU.cur.people[4].p.obj.visible`, "the friend gets up: the attendee is back", 5000);
      t.check("the friend up: all six attendees back", await g(`${GD}.GU.cur.people.every(p => !p || p.p.obj.visible)`));
      await g(`(${GD}.GU.force.pick = "well", true)`);
      for (let i = 0; i < 40 && await g(`!!${D}.S().shift`); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(10); }
      await g(`(${GD}.GU.force.pick = null, true)`);
      t.check("the seminar ends as before (no HOST bit after)", await g(`!${D}.S().shift && (${R}.def.shareBits(${R}) & 0x400) === 0`));
    });
  },
};
