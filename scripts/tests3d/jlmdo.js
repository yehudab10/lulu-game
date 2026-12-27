// 🗺️ THINGS TO DO IN JERUSALEM (ci/jlm3 landing 3 — the owner: "we need more things to do in Jerusalem as well since rn it
// seems more like a gimmick"). Every one is PLAYED here through its real ✋ + the dialog, the way a player does it:
//   BLADE      the street sign names where she is — the Kotel plaza, the Jewish Quarter, David St, Jaffa Gate, the shuk, Zion
//              Square, Ben Yehuda, Yaffo (it read "Yaffo St" in the Kotel plaza)
//   LED        Dodah Ruchie's first text; the 📱 row "Jerusalem: n of 7 done"; a 📍 pin with what you get for each thing
//   TOUR       Moti's ✋ asks (rule 13) → five stops, he walks between them, each a warm-joke fact → done
//   BUSKER     his ✋ asks → request a song → clap along on the beat (8 beats) → the street claps
//   CAFE       sit with someone at a café table → guess their story → a limonana (5 coins, a passport stamp)
//   SHESHBESH  Zvika: a whole real game played through the choices (+ 300 AI-vs-AI games: they all end, nothing is lost)
//   POSTCARD   the kiosk (3 coins) → the red postbox → back in Midwood it ARRIVES (a text about that very card)
//   SABICH + the shuk's buys → the tastes passport fills (5 stamps); the first halva → one wrapped for Bubbe
//   LIST       Ruchie's list through her own menu (ctx.ruchieBiz): haggle at the stalls (her purse — never coins), eggs
//              crack when she jumps, the Friday crush is harder, hand it in → pickles for Ima
//   HOME       Midwood: every gift + the postcard get their text · 7 of 7 · NOTHING ever paid her coins · the Kotel: no ✋
//   SHOTS      each thing to do, upright + sideways; the skyline from high up (item 4: the near blocks' windows)
module.exports = {
  name: "jlmdo",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(1800), ctx.il && ctx.il.IL && (ctx.il.IL.force = { day: 2, hour: 11 }), true)`);
    // (golden rule 5: watch every coin that comes IN while she plays — none may)
    await t.L(`import("./js/core/ctx.js").then(m => { window.__paid = []; window.__arr = []; m.on("wallet", e => { if (e && e.delta > 0) window.__paid.push(e.delta); }); m.on("jlmdo:arrived", e => window.__arr.push(e.from)); return true; })`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.jlmdo.debug`;
    const putL = (lx, lz, h = 0, p = null) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (F.vel) F.vel.set(0, 0, 0);
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${h}; ${p != null ? `ctx.cam.free.pitch = ${p};` : ""} } return true; })()`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || null`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const dlg = () => t.L(`(document.querySelector("#dialog .text") || {}).textContent || ""`);
    /** Play the dialog until `until` is true: each question → the first option matching one of `res` (else the first). */
    async function answer(until, res = [], what = "", max = 260) {
      for (let i = 0; i < max; i++) {
        if (await g(until)) return true;
        const o = await opts();
        if (o.length) {
          let k = -1; for (const re of res) { k = o.findIndex(x => re.test(x)); if (k >= 0) break; }
          if (k < 0) k = 0;
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue;
        }
        if (await g(`ctx.dialogOpen`)) { await t.frames(8); await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); } else await t.frames(5);
      }
      t.check(`${what}: reached`, false, "never: " + until + " · " + (await dlg()).slice(0, 160));
      return false;
    }
    /** ✋ the spot she's at, once its label matches re. */
    async function press(re, what) {
      const ok = await t.until(`${re}.test((__lulu3d.ctx.foot.debug.interactables() || {}).label || "")`, what, 8000);
      const l = await label();
      t.check(`✋ ${what}: "${l}"`, ok && re.test(l || ""), String(l));
      if (!ok) return false;
      await t.key("e"); await t.frames(4);
      // (the question types itself out: its choices show when it's done)
      for (let i = 0; i < 20 && !(await opts()).length && await g(`ctx.dialogOpen`); i++) await t.frames(4);
      return true;
    }
    const sideways = async (name, prep) => {
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8);
      if (prep) await prep();
      await t.frames(6); await t.shot(name + "-sideways");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
    };
    const c0 = await coins();

    // ── 🪧 the street blade names where she is, everywhere ──
    await step("blade", async () => {
      const AREAS = [[0, 372, "The Kotel plaza"], [-30, 390, "The Kotel plaza"], [0, 336, "The Jewish Quarter"], [0, 300, "David St · Old City"], [0, 252, "Jaffa Gate"],
        [-80, 300, "The Old City"], [-50, -170, "Machane Yehuda Market"], [-90, -168, "Machane Yehuda Market"], [2, 2, "Zion Square"], [40, 5, "Ben Yehuda St"], [9.4, -62, "Yaffo St"], [9.4, 160, "Yaffo St"]];
      // (the debug entry puts her on Yaffo once the day has started: let it, first)
      await t.until(`__lulu3d.ctx.jerusalem.debug.J.pending === 0`, "settled on Yaffo", 20000); await t.frames(30);
      const bad = [];
      for (const [x, z, want] of AREAS) {
        await putL(x, z); await t.frames(6);
        const b = await g(`ctx.trip && ctx.trip.blade ? ctx.trip.blade().street : null`);
        if (b !== want) bad.push(`${x},${z}: "${b}" (want "${want}"; ${JSON.stringify(await g(`(() => { const o = ctx.town.debug.PL.ORIGIN, p = ctx.foot.pos; return { st: ctx.state, x: Math.round(p.x - o.x), z: Math.round(p.z - o.z) }; })()`))})`);
      }
      t.check("🪧 the street blade names where she is: Kotel plaza · Jewish Quarter · David St · Jaffa Gate · the Old City · the shuk · Zion Square · Ben Yehuda · Yaffo", bad.length === 0, bad.join(" | "));
      await putL(0, 370); await t.frames(20);
      t.check("…and the sign at the top reads it (the Kotel plaza)", /Kotel plaza/i.test(await t.L(`(document.getElementById("tripLabel") || {}).textContent || ""`)), await t.L(`(document.getElementById("tripLabel") || {}).textContent || ""`));
      t.check("…the Kotel is still a quiet place: no ✋ in it", (await label()) == null, String(await label()));
      await t.shot("blade-kotel");
    });

    // ── 👋 a first-time visitor is LED: Ruchie's text, the 📱 row, the pins ──
    await step("led", async () => {
      t.check("Dodah Ruchie texts the first time she's in Jerusalem (Moti's tour, her list)", await t.until(`__lulu3d.ctx.jlmdo.S.led === 1`, "Ruchie's text", 30000));
      const row = await g(`({ vis: ctx.phone.pins().includes("jlmdo"), row: ${D}.row() })`);
      console.log("    · 📱 row: " + JSON.stringify(row));
      t.check(`📱 a row: "${row && row.row.title}" — ${row && row.row.sub}`, !!row && row.vis && /Jerusalem: 0 of 7 done/.test(row.row.title) && /next:/.test(row.row.sub), JSON.stringify(row));
      const pins = await g(`ctx.pins.list().filter(p => /^jlm:(tour|busker|sheshbesh|postcard|sabich)$/.test(p.id)).map(p => ({ id: p.id, good: ctx.pins.goodOf(p) || "" }))`);
      t.check("📍 a Map pin for each new thing, each with what you get there", pins.length === 5 && pins.every(p => p.good.length > 20), JSON.stringify(pins));
    });

    // ── 🚩 Moti's walking tour ──
    await step("tour", async () => {
      const gp = await g(`(() => { const r = ctx.town.person("guide"), o = ctx.town.debug.PL.ORIGIN; return r ? { x: r.p.obj.position.x - o.x, z: r.p.obj.position.z - o.z } : null; })()`);
      t.check("Moti (the guide) stands on Zion Square", !!gp, JSON.stringify(gp));
      await putL(gp.x - 1.6, gp.z, Math.PI / 2, 0.2); await t.frames(10);
      if (!await press(/MOTI/, "Moti asks what she's after (rule 13)")) return;
      const o = await opts();
      t.check(`…his menu: ${o.join(" | ")}`, o.some(x => /Join the tour/.test(x)) && o.some(x => /Just chat/.test(x)) && o.some(x => /Not now/.test(x)), o.join(" | "));
      await t.shot("tour-zion");
      await sideways("tour-zion");
      await answer(`${D}.R.tour && ${D}.R.tour.i === 1 && !ctx.dialogOpen`, [/Join the tour/], "the tour's first stop");
      const STOPS = await t.L(`import("./js/features/jerusalem/dolines.js").then(m => m.TOUR.stops.map(s => s.at))`);
      for (let i = 1; i <= 4; i++) {
        if (!await g(`${D}.R.tour && ${D}.R.tour.i === ${i}`)) { t.check(`tour stop ${i + 1}`, false, JSON.stringify(await g(`${D}.R.tour`))); return; }
        const at = STOPS[i];
        await putL(at[0] - 2.4, at[1] - 1.2, 0.9, 0.2);
        // (stop 2: he WALKS there in front of her; stop 5, Jaffa Gate: he cuts ahead out of her sight and walks in; stops 3 + 4,
        //  a few metres along Ben Yehuda: the test puts him there — the same walk, it only costs the test's minutes)
        if (i === 2 || i === 3) await g(`(() => { const r = ctx.town.person("guide"), w = ctx.town.debug.PL.ORIGIN, s = ${D}.stopAt(${i}); r.p.obj.position.set(w.x + s.x, 0, w.z + s.z); ${D}.R.tour.pk = 1; return true; })()`);
        const there = await t.until(`!!__lulu3d.ctx.jlmdo.debug.tourSpot.pos()`, `Moti arrives at stop ${i + 1}`, 60000);
        t.check(`🚩 stop ${i + 1}: Moti gets there (walks; out of sight he cuts ahead)`, there, JSON.stringify(await g(`(() => { const r = ctx.town.person("guide"), o = ctx.town.debug.PL.ORIGIN; return { tour: ${D}.R.tour, busy: ${D}.R.busy, dlg: ctx.dialogOpen, st: ctx.state, g: r && { x: r.p.obj.position.x - o.x, z: r.p.obj.position.z - o.z }, me: { x: ctx.foot.pos.x - o.x, z: ctx.foot.pos.z - o.z } }; })()`)));
        if (!there) return;
        if (i === 3) { await t.shot("tour-zvika"); }
        if (!await press(/THE TOUR/, `the tour's stop ${i + 1}`)) return;
        const line = await dlg();
        if (i === 1) { await t.frames(20); await t.shot("tour-kiosk"); await sideways("tour-kiosk"); }
        await answer(i < 4 ? `${D}.R.tour && ${D}.R.tour.i === ${i + 1} && !ctx.dialogOpen` : `!${D}.R.tour && !ctx.dialogOpen`, [], `stop ${i + 1}'s talk`);
        console.log(`    · stop ${i + 1}: "${line.slice(0, 90)}"`);
      }
      t.check("🚩 the tour: done (five stops, ends at Jaffa Gate)", await g(`ctx.jlmdo.S.done.tour === 1`));
      await t.frames(30);
    });

    // ── 🎸 the busker: request a song, clap along ──
    await step("busker", async () => {
      const bp = await g(`(() => { const r = ctx.town.person("busker"), o = ctx.town.debug.PL.ORIGIN; return r ? { x: r.p.obj.position.x - o.x, z: r.p.obj.position.z - o.z } : null; })()`);
      await putL(bp.x - 0.4, bp.z - 1.7, 0, 0.25); await t.frames(10);
      if (!await press(/BUSKER/, "the busker asks (rule 13)")) return;
      t.check(`…his menu: ${(await opts()).join(" | ")}`, (await opts()).some(x => /Request a song/.test(x)) && (await opts()).some(x => /Clap along/.test(x)));
      await g(`(${D}.R.autoClap = true, true)`);
      await answer(`!!${D}.R.clap`, [/Request a song/, /Hava Nagila/], "the busker plays");
      await t.frames(40);
      await t.shot("busker-clap");
      // (held upright the song's name lay on the ✋ she claps with, and the row was wider than the phone)
      const CLEAR = `(() => { const q = s => { const e = document.querySelector(s); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }, c = q("#jlmClap"), h = q("#tx_foot_hand"); return !c || !h ? "not both up" : c.left < 0 || c.right > innerWidth ? "off the screen" : c.right > h.left && c.left < h.right && c.bottom > h.top && c.top < h.bottom ? "on the hand" : ""; })()`;
      const finger = async () => { await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(6); return t.L(CLEAR); };
      const up = await finger(); let side = "not looked"; await sideways("busker-clap", async () => { side = await finger(); });
      t.check("👏 the row of claps is on the screen and clear of the ✋, upright and sideways", up === "" && side === "", `upright: ${up}; sideways: ${side}`);
      await t.until(`!__lulu3d.ctx.jlmdo.debug.R.clap`, "the song ends", 30000);
      const best = await g(`ctx.jlmdo.S.best`);
      t.check(`👏 clap along on the beat: ${best} of 8 → the street claps; done`, best >= 6 && (await g(`ctx.jlmdo.S.done.busker >= 1`)), String(best));
      await g(`(${D}.R.autoClap = false, true)`);
    });

    // ── ☕ sit with someone at a café ──
    await step("cafe", async () => {
      const c = await g(`${D}.cafes()[0]`);
      await putL(c.chair.x - 0.9, c.chair.z + 0.9, 2.4, 0.3); await t.frames(10);
      const m0 = await coins();
      if (!await press(/SIT WITH THEM/, "a café chair beside someone")) return;
      await answer(`!!${D}.R.seat && document.querySelectorAll("#dialog .opt").length > 0`, [], "the riddle");
      await t.frames(20);
      await t.shot("cafe");
      await sideways("cafe");
      await answer(`!${D}.R.seat && !ctx.dialogOpen`, [/limonana/], "the café chat");
      t.check(`☕ she sat with "${c.who.who}", guessed, ordered a limonana: 5 coins, a stamp`, (await g(`ctx.jlmdo.S.done.cafe >= 1 && !!ctx.jlmdo.S.stamps.limonana`)) && m0 - (await coins()) === 5, String(m0 - (await coins())));
    });

    // ── 🎲 shesh-besh with Zvika ──
    await step("sheshbesh", async () => {
      const sims = await g(`(() => { const S = ${D}.shesh; let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); const out = { me: 0, him: 0, none: 0, maxT: 0, bad: 0 };
        for (let i = 0; i < 300; i++) { const r = S.sim(R); out[r.winner || "none"]++; out.maxT = Math.max(out.maxT, r.turns); if (!r.ok) out.bad++; } return out; })()`);
      t.check(`🎲 the rules: 300 games AI vs AI all end, nothing lost (${JSON.stringify(sims)})`, sims.none === 0 && sims.bad === 0 && sims.me > 30 && sims.him > 30, JSON.stringify(sims));
      await putL(58.2, -6.4, 1.9, 0.3); await t.frames(30);
      if (!await press(/ZVIKA/, "Zvika's table")) return;
      t.check(`…he asks: ${(await opts()).join(" | ")}`, (await opts()).some(x => /Play a game/.test(x)) && (await opts()).some(x => /How do you play/.test(x)));
      // (through the real dialog: sit, three of her own moves on the board, then "Get up")
      let shot = false, mine = 0;
      for (let i = 0; i < 160; i++) {
        if (await g(`!${D}.R.seat && !ctx.dialogOpen && ${D}.R.gio`)) break;
        const o = await opts();
        if (o.length) {
          let k = o.findIndex(x => /Play a game/.test(x));
          if (k < 0 && o.some(x => /^🔴/.test(x))) { mine++; k = mine > 3 ? o.findIndex(x => /Get up/.test(x)) : 0; }
          if (k < 0) k = 0;
          if (!shot && /^🔴/.test(o[0]) && await t.L(`!!document.querySelector("#jlmSB.on")`)) { shot = true; await t.shot("sheshbesh"); await sideways("sheshbesh"); }
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); continue;
        }
        if (await g(`ctx.dialogOpen`)) { await t.frames(6); await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); } else await t.frames(5);
      }
      const r0 = await g(`({ seat: !!${D}.R.seat, games: ctx.jlmdo.S.games, log: ${D}.R.gio && ${D}.R.gio.G ? ${D}.R.gio.G.log.length : 0, board: !!document.querySelector("#jlmSB.on") })`);
      t.check(`🎲 at Zvika's table: the board up, she picks her own moves (${mine - 1}), "Get up" → she's up, no game counted`, shot && mine >= 4 && !r0.seat && r0.games === 0 && r0.log >= 3 && !r0.board, JSON.stringify(r0));
      // a whole game to the end (her choices answered by the test: the first move each time)
      const r = await t.L(`__lulu3d.ctx.jlmdo.debug.playZvika({ choose: () => Promise.resolve(0), say: () => Promise.resolve() }).then(w => { const c = __lulu3d.ctx; return { w, games: c.jlmdo.S.games, wins: c.jlmdo.S.wins, done: c.jlmdo.S.done.sheshbesh, log: c.jlmdo.debug.R.gio.G.log.length, dice: c.jlmdo.S.gifts.includes("dice"), board: !!document.querySelector("#jlmSB.on") }; })`);
      await t.until(`!__lulu3d.ctx.jlmdo.debug.R.seat`, "she gets up from Zvika's table", 10000); await t.frames(10);
      t.check(`🎲 a whole game (${r.w === "me" ? "she won — Zvika's dice for Heshy" : "Zvika won"}; ${r.log} moves) → done`, (r.w === "me" || r.w === "him") && r.games === 1 && r.done === 1 && r.log > 10 && !r.board && r.dice === (r.w === "me"), JSON.stringify(r));
    });

    // ── ✉️ a postcard home ──
    await step("postcard", async () => {
      await putL(30, -5.4, Math.PI, 0.25); await t.frames(20);
      const m0 = await coins();
      if (!await press(/POSTCARDS/, "the postcard kiosk")) return;
      await t.shot("postcard");
      await sideways("postcard");
      await answer(`!!ctx.jlmdo.S.card && !ctx.dialogOpen`, [/Write one home/, /Old City walls/, /Bubbe/, /Wish you were here/], "the postcard written");
      t.check("✉️ a postcard: the walls, to Bubbe, 'Wish you were here!' — 3 coins", m0 - (await coins()) === 3 && (await g(`ctx.jlmdo.S.card.to === "bubbe" && ctx.jlmdo.S.card.pic === "walls"`)), JSON.stringify(await g(`ctx.jlmdo.S.card`)));
      await putL(21.5, -6.4, Math.PI, 0.25); await t.frames(10);
      if (!await press(/POST IT TO BUBBE/, "the red postbox")) return;
      await t.frames(10);
      t.check("📮 posted: on its way to Midwood; done", await g(`!ctx.jlmdo.S.card && ctx.jlmdo.S.post.length === 1 && ctx.jlmdo.S.done.postcard === 1`));
      await t.shot("postbox");
    });

    // ── 🥙 the sabich stand + the shuk's buys → the tastes passport ──
    await step("tastes", async () => {
      await putL(10.9, -22, -Math.PI / 2 + 0.2, 0.25); await t.frames(20);
      const m0 = await coins();
      if (!await press(/SABICH/, "the sabich stand")) return;
      await t.shot("sabich");
      await sideways("sabich");
      await answer(`!!ctx.jlmdo.S.stamps.sabich && !ctx.dialogOpen`, [/The works/], "a sabich");
      t.check("🥙 a sabich: 6 coins, 🍽️ Fed, a stamp", m0 - (await coins()) === 6 && (await g(`ctx.perks.has("fed") && !!ctx.jlmdo.S.stamps.sabich`)));
      await t.L(`(() => { const S = __lulu3d.ctx.jerusalem.debug.shuk; for (const id of ["shuk_rug", "shuk_halva", "shuk_juice"]) S.buy(id); return true; })()`);
      await t.frames(10);
      const st = await g(`ctx.jlmdo.S.stamps`);
      t.check(`🛂 the tastes passport fills: ${Object.keys(st).join(", ")} → done; the first halva → one wrapped for Bubbe`, Object.keys(st).length === 5 && (await g(`ctx.jlmdo.S.done.tastes === 1 && ctx.jlmdo.S.gifts.includes("halva")`)), JSON.stringify(st));
    });

    // ── 🧺 Dodah Ruchie's shuk list ──
    await step("list", async () => {
      const LD = `${D}.list`;
      t.check("Ruchie's ✋ menu has the list (ctx.ruchieBiz — rule 13: one menu, her couch + the list)", await g(`(ctx.ruchieBiz || []).some(b => b.offer({ id: "jerusalem:ruchie" }) && /shopping list/.test(b.label()))`));
      await g(`(${LD}.biz.act({ say: () => Promise.resolve(), disposed: false }, "Dodah Ruchie", {}), true)`); await t.frames(4);
      const L0 = await g(`${LD}.cur()`);
      t.check(`🧺 her list: ${L0 && L0.items.join(", ")} + her purse ₪${L0 && L0.purse}`, !!L0 && L0.items.length === 3 && L0.purse === 60, JSON.stringify(L0));
      // force eggs onto it (to test carrying), keep the other two
      await g(`(() => { const L = ${LD}.cur(); if (!L.items.includes("eggs")) L.items[2] = "eggs"; return true; })()`);
      const sl = await g(`${LD}.slots()`), m0 = await coins();
      const first = L0.items[0] === "eggs" ? L0.items[1] : L0.items[0];
      const s1 = sl[first];
      const front = await g(`((L, s) => L.z + s * (L.front - 0.35))(ctx.jerusalem.debug.shuk.lane(), ${s1.s})`);          // (in the lane, at the counter, where a customer stands; it stood her behind it, beside the seller)
      await putL(s1.x + 0.2, front, s1.s > 0 ? 0 : Math.PI, 0.25); await t.frames(20);
      if (!await press(/RUCHIE'S LIST/, "a stall on Ruchie's list")) return;
      await t.frames(15);
      await t.shot("list-haggle");
      await sideways("list-haggle");
      const o = await opts();
      t.check(`…the haggle: ${o.join(" | ")}`, o.some(x => /Pay ₪/.test(x)) && o.some(x => /Offer ₪/.test(x)) && o.some(x => /Walk away/.test(x)), o.join(" | "));
      await answer(`${LD}.cur().got[${JSON.stringify(first)}] && !ctx.dialogOpen`, [/🤝 Offer/], "a fair offer");
      const L1 = await g(`${LD}.cur()`);
      t.check(`🤝 a fair offer: got it for ₪${L1.paid[first]} (asked ₪${L1.asked[first]}) — out of Ruchie's purse, not her coins`, L1.paid[first] < L1.asked[first] && L1.purse === 60 - L1.paid[first] && (await coins()) === m0, JSON.stringify(L1));
      t.check("…she carries a shopping bag", await g(`${LD}.bag()`));
      // the rest through the same haggle (io): eggs — then two jumps crack them; buy again
      const io = `{ choose: (t, o) => Promise.resolve(o.findIndex(x => /🤝 Offer/.test(x)) >= 0 ? o.findIndex(x => /🤝 Offer/.test(x)) : 0), say: () => Promise.resolve() }`;
      for (const id of await g(`${LD}.cur().items`)) if (id !== first) await t.L(`__lulu3d.ctx.jlmdo.debug.list.haggle(${JSON.stringify(id)}, ${io})`);
      t.check("…everything on the list", await g(`${LD}.left().length === 0`), JSON.stringify(await g(`${LD}.cur()`)));
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("foot:jump", {}); m.emit("foot:jump", {}); return true; })`);
      t.check("🥚 two jumps with eggs in the bag: they crack — back to the egg man", await g(`${LD}.left().join() === "eggs"`), JSON.stringify(await g(`${LD}.left()`)));
      await t.L(`__lulu3d.ctx.jlmdo.debug.list.haggle("eggs", ${io})`);
      // the Friday crush: a cheeky offer gets one counter, no more
      await g(`(ctx.il.IL.force = { day: 5, hour: 10 }, true)`);
      const crush = await t.L(`(() => { const L = __lulu3d.ctx.jlmdo.debug.list; const keep = L.cur(); const fake = { items: ["dates"], got: {}, paid: {}, purse: 60, asked: {} }; __lulu3d.ctx.jlmdo.S.list = fake; const seen = [];
        return L.haggle("dates", { choose: (t, o) => { seen.push(o.length); return Promise.resolve(seen.length === 1 ? o.findIndex(x => /😏/.test(x)) : 0); }, say: () => Promise.resolve() }).then(r => { const out = { r, asked: fake.asked.dates, paid: fake.paid.dates, seen }; __lulu3d.ctx.jlmdo.S.list = keep; return out; }); })()`);
      t.check(`🛒 the Friday crush: dearer (₪${crush.asked} for dates, not ₪18), one cheeky offer → "take it or leave it"`, crush.asked > 18 && crush.r === "got" && crush.seen.length === 2 && crush.seen[1] === 2, JSON.stringify(crush));
      await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, true)`);
      const said = await t.L(`(() => { const out = []; return __lulu3d.ctx.jlmdo.debug.list.handIn(t => { out.push(t); return Promise.resolve(); }).then(ok => ({ ok, out })); })()`);
      t.check(`💜 handed in: "${(said.out[0] || "").slice(0, 70)}…" → done, pickles for Ima`, said.ok && (await g(`ctx.jlmdo.S.done.list === 1 && ctx.jlmdo.S.gifts.includes("pickles") && !${LD}.bag()`)), JSON.stringify(said));
    });

    // ── 7 of 7 · nothing paid out · the budget beside the new props ──
    await step("count", async () => {
      const n = await g(`ctx.jlmdo.count()`), row = await g(`${D}.row()`);
      t.check(`📱 "${row.title}" — ${row.sub}`, n === 7 && /7 of 7/.test(row.title), JSON.stringify(row));
      const paid = await t.L(`window.__paid`);
      t.check(`no coins paid out — ever (golden rule 5): spent ${c0 - (await coins())}, received ${paid.length}`, paid.length === 0 && (await coins()) <= c0, JSON.stringify(paid));
      const perf = async (frames) => {
        await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
          window.__pf = { n: 0, maxCalls: 0, maxTris: 0 }; })()`);
        await t.frames(frames);
        return t.L(`(() => { const P = window.__pf; window.__pf = null; return P; })()`);
      };
      const B = {};
      for (const [k, x, z, h] of [["benyehuda", 22, -4, Math.PI / 2], ["zvika", 54, -5.2, 1.9], ["sabich", 9, -28, 0.3]]) {
        await putL(x, z, h, 0.2); await t.frames(30); B[k + "-up"] = await perf(30);
        await t.page.setViewportSize({ width: 844, height: 390 }); await putL(x, z, h, 0.2); await t.frames(20); B[k + "-side"] = await perf(30);
        await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(5);
      }
      console.log("    · budget: " + JSON.stringify(B));
      t.check("budget beside the new props, both ways: ≤ 260 draw calls, ≤ 600k triangles", Object.values(B).every(r => r.maxCalls <= 260 && r.maxTris <= 600000), JSON.stringify(B));
    });

    // ── the skyline from high up: the nearest ring of far blocks has windows; no green blobs ──
    await step("skyline", async () => {
      const L = await g(`ctx.jerusalem.debug.look.stats`);
      t.check(`the near ring of far blocks has windows + roof lines (${L && L.n.windows})`, !!L && L.n.windows > 40, JSON.stringify(L));
      await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx; window.__V3 = THREE.Vector3; if (!window.__skyOn) { window.__skyOn = true; c.foot.addFrame(() => window.__sky || null); } })`);
      await g(`(() => { const o = ctx.town.debug.PL.ORIGIN, V = window.__V3; window.__sky = { from: new V(o.x + 120, 60, o.z - 60), look: new V(o.x + 200, 5, o.z + 60), fov: 52, rate: 30 }; return true; })()`);
      await putL(40, 0, 0); await t.frames(40);
      await t.shot("skyline-east");
      await sideways("skyline-east", async () => { await t.frames(30); });
      await g(`(window.__sky = null, true)`);
    });

    // ── 🏠 home in Midwood: the gifts + the postcard arrive ──
    await step("home", async () => {
      const want = await g(`ctx.jlmdo.S.gifts.length + ctx.jlmdo.S.post.filter(p => !p.came).length`);
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 120000);
      await g(`(ctx.foot && ctx.foot.active && ctx.foot.end && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "in Midwood", 60000);
      const ok = await t.until(`window.__arr.length >= ${want}`, "the texts from home", 60000);
      const arr = await t.L(`window.__arr`);
      const msgs = await t.L(`import("./js/core/ctx.js").then(() => (__lulu3d.ctx.phone.messages ? __lulu3d.ctx.phone.messages() : []).slice(-6).map(m => m.from + ": " + m.msg))`).catch(() => []);
      console.log("    · home: " + JSON.stringify(arr) + " " + JSON.stringify(msgs).slice(0, 600));
      t.check(`🏠 back in Midwood: ${want} texts — the pickles (Ima), the halva (Bubbe), Zvika's dice (Heshy) if she won, the postcard (Bubbe)`, ok && arr.length >= want && arr.includes("BUBBE") && arr.includes("Ima"), JSON.stringify(arr));
      t.check("…delivered once: nothing left waiting", await g(`ctx.jlmdo.S.gifts.length === 0 && ctx.jlmdo.S.post.every(p => p.came)`));
    });
  },
};
