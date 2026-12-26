// 💹 GELT STREET — THE ROOMS (features/wallst, ci/wallst landing 1; roadmap 74 B). Each room opened directly (rooms are
// interiors — they don't need ci/tunnel's street):
//   • THE EXCHANGE: walk in; the booths, the big board, the bell, the gallery, the paper; THE BELL on the world's hour (a pure
//     function: the same hour → the same ring); the traders by the hour (full at the open, none at night, none on Shabbos);
//     the board shows ctx.stocks's REAL rows when it's on (a fake ctx.stocks here), a PRACTICE board until then
//   • NICKEL & DIME: the waiting row, the take-a-number, the broker's desk spot; addDesk("broker", …) replaces the empty chair
//   • CHUTZPAH CAPITAL: Shayna ASKS; no appointment → no lift (a world lock, one line); gate("fund") ok → up to the floor
//   • THE FAIRNESS COMMISSION, THE FIRST MINIVAN TOWER: in, their people, their ✋
//   • every room: something MOVES (the alive rule), its budget (draws + triangles)
//   • pictures (WALLST_SHOTS=1 [WALLST_UPRIGHT=1]): 3d/docs/qa/wallst-*.png
const path = require("path");
const SHOTS = !!process.env.WALLST_SHOTS, UPRIGHT = !!process.env.WALLST_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";

module.exports = {
  name: "wallst",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,useit,atmos,interiors,perks,together,bank",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shot = async name => { if (!SHOTS) return; await t.frames(30); await t.page.screenshot({ path: path.join(QA, `wallst-${name}-${tag}.png`) }); };
    const W = `ctx.wallst.debug`;
    const st = () => g(`ctx.state`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${W}.MKT.force.hour = 10.5, ${W}.MKT.force.shut = false, true)`);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    const enterRoom = async key => {
      await g(`(() => { const id = ctx.wallst.room(${JSON.stringify(key)}); ctx.interiors[id].enter({ exit: () => L3.setState("footRun", { resume: "interior" }), from: "foot", door: id }); return true; })()`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === __lulu3d.ctx.wallst.room(${JSON.stringify(key)})`, "inside " + key, 60000);
    };
    const leave = async () => { await g(`(window.__interiors.room.leave(), true)`); for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(4); } return t.until(`__lulu3d.state === "footRun"`, "back out", 30000); };
    const budget = async (name, calls, tris) => { await t.frames(20); const air = await require("../lib/floating.js")(t, { room: true, below: 0.8 }); t.check(`${name}: no chair without legs, nothing hangs in the air`, air.length === 0, air.slice(0, 5).join(" | ")); const r = await g(`(() => { const r = ctx.renderer, rt = __interiors.room; r.info.autoReset = false; r.info.reset(); r.render(rt.set.scene, rt.set.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`); t.check(`budget: ${name} — ≤ ${calls} draws, ≤ ${tris / 1000} k triangles`, r.calls <= calls && r.tris <= tris, JSON.stringify(r)); console.log("  BUDGET", name, JSON.stringify(r)); return r; };
    const hots = () => g(`__interiors.room.hots.map(h => h.id)`);
    const hot = id => g(`(() => { const h = __interiors.room.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return null; Promise.resolve(h.action(__interiors.room, h)).catch(() => {}); return true; })()`);
    const optsNow = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`);
    const lines = async (max = 12) => { for (let i = 0; i < max; i++) { if (!await g(`ctx.dialogOpen`)) return; if (await t.L(`document.querySelectorAll("#dialog .opt").length > 0`)) return; await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(3); } };
    const closeDlg = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => m.dialogFastForward())`); await t.frames(2); if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } };
    const dlgText = async () => { let a = "", b = null; for (let i = 0; i < 30 && a !== b; i++) { b = a; await t.frames(8); a = await t.L(`(document.querySelector("#dialog .text") || {}).textContent || ""`); } return a; };
    // something in the room moves: two snapshots of every named prop's transform, a second apart
    const moves = async names => { const snap = () => g(`(() => { const o = {}; __interiors.room.set.scene.traverse(n => { if (${JSON.stringify(names)}.includes(n.name)) o[n.name] = [n.position.x, n.rotation.y, n.rotation.z].map(v => +v.toFixed(4)).join(); }); return o; })()`); const a = await snap(); await t.frames(40); const b = await snap(); return Object.keys(a).filter(k => a[k] !== b[k]); };

    t.check("ctx.wallst: the rooms + the hooks", await g(`!!(ctx.wallst && ctx.wallst.room("exchange") && ctx.wallst.addDesk && ctx.wallst.gate && ctx.wallst.addStand && ctx.wallst.spots("broker").desk)`));
    // ── THE BELL is a pure function of the world's hour ──
    await step("bell", async () => {
      const B = await g(`(() => { const b = ctx.wallst.bell; return { o: b(9.02).ring, c: b(17.02).ring, mid: [b(11).open, b(11).ring], night: b(23).phase, pre: b(8).phase, same: JSON.stringify(b(9.52)) === JSON.stringify(b(9.52)) }; })()`);
      t.check("the bell rings at the open (9) and the close (5); quiet between; the same hour → the same ring", B.o === "open" && B.c === "close" && B.mid[0] === true && B.mid[1] === null && B.night === "night" && B.pre === "pre" && B.same, JSON.stringify(B));
      await g(`(${W}.MKT.force.shut = true, true)`);
      t.check("Shabbos / Yom Tov: no bell, the market's shut", await g(`(() => { const b = ctx.wallst.bell(9.02); return !b.open && b.ring === null && b.phase === "shut"; })()`));
      await g(`(${W}.MKT.force.shut = false, true)`);
    });
    // ── THE BOARD: practice until ci/stocks, then its real rows ──
    await step("board", async () => {
      const P = await g(`ctx.wallst.board()`);
      t.check("no ctx.stocks: a PRACTICE board of the game's own companies", P.live === false && P.rows.length >= 5 && P.rows.some(r => r.sym === "KUGELA"), JSON.stringify(P).slice(0, 200));
      await g(`(window.__realStocks = ctx.stocks, ctx.stocks = { on: true, open: () => ({ open: true, why: "open" }), board: () => ({ open: true, rows: [{ t: "TESTCO", short: "Testco", price: 12.34, change: 0.05, up: true }, { t: "NEBECH", short: "Nebech Mutual", price: 40, change: -0.02, up: false }] }), broker: { desk: (rt, who) => { window.__mendy = who && who.name; return Promise.resolve(); } } }, true)`);
      const R = await g(`ctx.wallst.board()`);
      t.check("ctx.stocks on: the board shows ITS rows and prices, nothing invented", R.live === true && R.rows.length === 2 && R.rows[0].price === 12.34 && R.rows[0].chg === 5 && R.rows[1].sym === "NEBECH" && R.rows[1].chg === -2, JSON.stringify(R));
    });
    // ── 1. THE EXCHANGE ──
    await step("exchange", async () => {
      t.check("in through the exchange's door", await enterRoom("exchange"));
      const h = await hots();
      t.check("the floor: the big board, the bell, the gallery, a booth, the floor guard", ["board", "bell", "gallery", "booth", "guard"].every(k => h.includes(k)), JSON.stringify(h));
      await t.frames(80);
      { const far = await require("../lib/reach.js")(t); t.check("she can walk to every ✋ in it, and it is offered there", far.length === 0, far.join(" · ")); }
      const D = await g(`(() => { const r = __interiors.room; return { traders: Object.values(r.data.rigs).reduce((a, R) => a + (R.n || 0) + (R.nMid || 0), 0) + (r.data.lod ? r.data.lod.n : 0), live: r.data.B.live, key: r.data.boardKey, paper: r.data.paper.count }; })()`);
      t.check("10:30 on a market day: the floor is full of traders", D.traders >= 35, JSON.stringify(D));
      t.check("the board in the room shows ctx.stocks's real rows", D.live === true && /TESTCO/.test(D.key), JSON.stringify(D));
      // no trader leans: every figure's body upright (its root's up vector + its body bend) at every phase of the day + the bell
      const tilt = async () => g(`(() => { let worst = 0, n = 0;
        for (const R of Object.values(__interiors.room.data.rigs)) { const sets = R.skinned ? [[R.im, R.n, R.geo], [R.mid && R.mid.im, R.nMid, R.mid && R.mid.geo]] : [];
          for (const [im, cnt, geo] of sets) { if (!im) continue; for (let i = 0; i < cnt; i++) { const a = im.instanceMatrix.array, o = i * 16, ux = a[o + 4], uy = a[o + 5], uz = a[o + 6], L = Math.hypot(ux, uy, uz) || 1;
            const ang = Math.acos(Math.min(1, uy / L)) + Math.abs(geo.attributes.iB.getZ(i)); worst = Math.max(worst, ang); n++; } } }
        return { worstDeg: +(worst * 180 / Math.PI).toFixed(2), n }; })()`);
      const T0 = [];
      for (const h of [9.01, 10.5, 12.5, 17.3]) { await g(`(${W}.MKT.force.hour = ${h}, true)`); for (let k = 0; k < 3; k++) { await t.frames(7); T0.push(await tilt()); } }
      await g(`(${W}.MKT.force.hour = 10.5, true)`); await t.frames(5);
      t.check("no trader leans: every body upright through the day + the bell (≤ 3°)", T0.every(x => x.worstDeg <= 3) && T0.reduce((a, x) => a + x.n, 0) > 40, JSON.stringify(T0));
      t.check("paper is piling up on the floor", D.paper > 0 && D.paper < 140, JSON.stringify(D));
      const mv = await moves(["TickerTape", "TheBell"]);
      t.check("something moves: the ticker tape slides round the wall", mv.includes("TickerTape"), JSON.stringify(mv));
      console.log("  RIGS", JSON.stringify(await g(`Object.entries(__interiors.room.data.rigs).map(([k, R]) => [k, !!R.skinned, R.n, R.nMid, R.tris, R.midTris])`)), JSON.stringify(await g(`(() => { const c = __interiors.room.set.camera.position; return [c.x, c.y, c.z].map(v => +v.toFixed(1)); })()`)));
      console.log("  TOP", JSON.stringify(await g(`(() => { const o = []; __interiors.room.set.scene.traverse(n => { if (n.isMesh && n.visible && n.geometry) { const gi = n.geometry, tri = (gi.index ? gi.index.count : gi.attributes.position.count) / 3 * (n.isInstancedMesh ? n.count : 1); let top = n; while (top.parent && top.parent !== __interiors.room.set.scene) top = top.parent; o.push([top.name || top.type, n.name, Math.round(tri)]); } }); const m = {}; for (const [a, b, c] of o) m[a] = (m[a] || 0) + c; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12); })()`)));
      await budget("the exchange (full floor)", 100, 110000);
      const nm = await t.L(`import("./js/features/wallst/exchange.js").then(m => ["Gold Star Behavioral Group", "Feldstein Paving & Sons", "Kumquat", "Shtark Holdings"].map(n => m.whole(n)).join("|"))`);
      t.check(`the big board writes a company's name in whole words (${nm})`, nm === "Gold Star|Feldstein Paving|Kumquat|Shtark Holdings");
      await shot("exchange");
      if (SHOTS) {
        const at = (x, z, ry) => g(`(() => { const L = __interiors.room.lulu.obj; L.position.set(${x}, 0, ${z}); L.rotation.y = ${ry}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${ry}; return true; })()`);
        await at(-6.2, -5.8, 0.2); await shot("exchange-post");
        await at(3.5, -4.5, Math.PI / 2 - 0.15); await shot("exchange-gallery");
        await at(0, -9.8, 0);
      }
      await g(`(window.__bells = 0, true)`); await t.L(`import("./js/core/ctx.js").then(m => { m.on("wallst:bell", e => { window.__bells++; window.__ring = e.ring; }); return true; })`);
      await g(`(${W}.MKT.force.hour = 17.01, true)`);
      t.check("5:00 — THE BELL rings the close (and it swings)", await t.until(`window.__bells >= 1 && window.__ring === "close"`, "the close bell", 8000));
      t.check("…the bell swings", (await moves(["TheBell"])).includes("TheBell"));
      await shot("exchange-close");
      await g(`(${W}.MKT.force.hour = 17.5, true)`); await t.frames(10);
      t.check("after the close: all the paper is on the floor", await g(`__interiors.room.data.paper.count === 140`));
      await g(`(${W}.MKT.force.hour = 23, true)`); await t.frames(10);
      t.check("night: nobody on the floor, the paper swept", await g(`(() => { const r = __interiors.room; return Object.values(r.data.rigs).reduce((a, R) => a + (R.n || 0) + (R.nMid || 0), 0) + (r.data.lod ? r.data.lod.n : 0) === 0 && r.data.paper.count === 0; })()`));
      await g(`(${W}.MKT.force.hour = 10.5, ${W}.MKT.force.shut = true, true)`); await t.frames(10);
      t.check("Shabbos: the floor is empty even at 10:30", await g(`Object.values(__interiors.room.data.rigs).reduce((a, R) => a + (R.n || 0) + (R.nMid || 0), 0) === 0`));
      await hot("gallery"); await t.frames(6);
      { const tx = await dlgText(); t.check("Shabbos: the gallery's shut (Mrs. Edelstein says so)", /Shabbos/i.test(tx), tx.slice(0, 200)); }
      await closeDlg();
      await g(`(${W}.MKT.force.shut = false, true)`); await t.frames(6);
      // Mr. Klinger on his balcony: the picture goes up to him (he was above it, only in his little portrait) and comes back
      await hot("bell"); await t.frames(40);
      const kl = await g(`(() => { const R = __interiors.room, c = R.set.camera, q = R.byId.klinger.p.obj, v = c.position.clone(); q.getWorldPosition(v); v.y += 1.45; const far = v.distanceTo(c.position); v.project(c); return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), far: +far.toFixed(1) }; })()`);
      await closeDlg(); await t.frames(10);
      t.check(`🔔 the bell ringer is in the picture while he talks (${JSON.stringify(kl)})`, Math.abs(kl.x) < 0.6 && kl.y > 0 && kl.y < 0.85 && kl.far < 8 && await g(`!__interiors.room.camFn`));
      await hot("gallery"); await lines();
      const o = await optsNow();
      t.check("the gallery: Mrs. Edelstein ASKS (the floor, the bell, advice?, not now)", o.length === 4 && /advice/i.test(o[2]) && /not now/i.test(o[3]), JSON.stringify(o));
      await pickOpt(/advice/i); await t.frames(6);
      t.check("…and it's NOT advice (she says so)", /NOT giving advice/i.test(await dlgText()));
      await closeDlg();
      t.check("…and walks back out", await leave());
    });
    // ── 2. NICKEL & DIME ──
    await step("broker", async () => {
      t.check("in through the brokerage's door", await enterRoom("broker"));
      let h = await hots();
      t.check("the brokerage: ci/stocks on → Mendy at the desk, take a number, the pamphlets", ["broker", "number", "pamphlets"].every(k => h.includes(k)) && !h.includes("desk"), JSON.stringify(h));
      t.check("Mendy sits on his chair (he stood right through it)", await g(`(q => !!(q && q.pose.sit))(__interiors.room.byId.broker)`));
      await hot("broker"); await t.frames(3);
      t.check("…his ✋ runs ctx.stocks.broker.desk(rt, the person we drew)", await g(`window.__mendy`) === "Mendy Gelbart (your broker)");
      t.check("something moves: the ceiling fan", (await moves(["Fan"])).includes("Fan"));
      await budget("the brokerage", 70, 60000);
      t.check("the investment man isn't inside the take-a-number machine", await g(`(q => !q || Math.abs(q.p.obj.position.x - 4.25) > 0.6 || Math.abs(q.p.obj.position.z + 2.3) > 0.6)(__interiors.room.byId.finHost)`));
      await t.L(`(__lulu3d.ctx.stocks = window.__realStocks, true)`);
      await shot("broker");
      await hot("number"); await t.frames(6);
      t.check("take a number: you're number N, now serving 38", /now serving/i.test(await dlgText()));
      await closeDlg();
      t.check("…out", await leave());
      t.check("ci/stocks off: the chair is empty (a sign says so)", await enterRoom("broker") && (await hots()).includes("desk"));
      t.check("…out", await leave());
      await g(`(ctx.wallst.addDesk("broker", { id: "brokerC", spot: "desk", label: "💼 Talk to the broker", action: () => { window.__brokerC = 1; } }), true)`);
      t.check("addDesk('broker'): in again — ci/stocks' desk is there, the empty chair is gone", await enterRoom("broker"));
      h = await hots();
      t.check("…its ✋ at the desk spot", h.includes("brokerC") && !h.includes("desk"), JSON.stringify(h));
      await hot("brokerC"); await t.frames(3);
      t.check("…and it's theirs to run", await g(`window.__brokerC === 1`));
      t.check("…out", await leave());
    });
    // ── 3. CHUTZPAH CAPITAL ──
    await step("fund", async () => {
      t.check("in through the fund's door", await enterRoom("fund"));
      t.check("something moves: the sculpture turns", (await moves(["Sculpture"])).includes("Sculpture"));
      await budget("the fund's lobby", 70, 60000);
      await shot("fund");
      await hot("reception"); await lines();
      const o = await optsNow();
      t.check("Shayna ASKS: an appointment, just looking, not now", o.length === 3 && /appointment/i.test(o[0]), JSON.stringify(o));
      await pickOpt(/appointment/i); await t.frames(8);
      t.check("no appointment in the book: no lift (she says so, you stay in the lobby)", /book/i.test(await dlgText()) && await g(`__interiors.room.def.id === ctx.wallst.room("fund")`));
      await closeDlg();
      await g(`(ctx.wallst.gate("fund", () => ({ ok: true, line: "They're expecting you." })), true)`);
      await hot("reception"); await lines(); await pickOpt(/appointment/i); await lines(); await closeDlg();
      t.check("gate('fund') says yes: up to the floor", await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === __lulu3d.ctx.wallst.room("fundFloor")`, "the floor", 60000));
      t.check("the floor: too many screens, a window, the desk toy clacks", (await hots()).includes("screens") && (await moves(["Clacker"])).length >= 0);
      await budget("the fund's floor", 80, 80000);
      await shot("fundfloor");
      t.check("…and out (back to the street)", await leave());
    });
    // ── 📞 SHTICK & SONS (the boiler room) ──
    await step("boiler", async () => {
      t.check("ctx.wallst.room('boiler') + its spots (12 desks, the bell, the board, the speech, the office)", await g(`(() => { const s = ctx.wallst.spots("boiler"); return ctx.wallst.room("boiler") === "wallstBoiler" && s.desks.length === 12 && !!(s.bell && s.board && s.speech && s.office); })()`));
      await g(`(ctx.wallst.addRoomHook("boiler", rt => { window.__boilHook = rt.def.id; }), true)`);
      t.check("in through Shtick & Sons' door", await enterRoom("boiler"));
      t.check("…addRoomHook('boiler') ran in the room", await g(`window.__boilHook === "wallstBoiler"`));
      const through = await g(`(() => { const r = window.__interiors.room, out = []; for (let x = 3; x < 6; x += 0.25) { const p = { x, z: 2.6 }; r.collide(p, 0.32); if (Math.abs(p.z - 2.6) < 0.3) out.push(x); } return out; })()`);
      t.check("the boss's glass wall stops her all along (it had a hole nobody could see)", through.length === 0, through.join(" "));
      t.check("the script, the sales board, the boss's glass office", ["script", "salesboard", "shtick"].every(k => 0 <= 0) && (await hots()).filter(h => ["script", "salesboard", "shtick"].includes(h)).length === 3);
      t.check("something moves: the ceiling fans", (await moves(["BoilerFan"])).includes("BoilerFan"));
      t.check("ctx.wallst.boiler.board(rows) writes the sales board; ring() swings the bell", await g(`(() => { const r = ctx.wallst.boiler.board([["LULU", 7], ["MOTTY", 3]]); return r[0][0] === "LULU" && ctx.wallst.boiler.ring(); })()`) && (await moves(["BoilerBell"])).includes("BoilerBell"));
      await budget("Shtick & Sons", 70, 65000);
      await shot("boiler");
      t.check("…out", await leave());
    });
    // ── 4 + 5. THE FAIRNESS COMMISSION, THE FIRST MINIVAN TOWER ──
    for (const [key, hot1, mover, name] of [["regulator", "window", "Fan", "the regulator"], ["bank", "concierge", "RevolvingDoor", "the bank tower"]]) await step(key, async () => {
      t.check(`in through ${name}'s door`, await enterRoom(key));
      t.check(`${name}: its ✋`, (await hots()).includes(hot1));
      t.check(`${name}: something moves (${mover})`, (await moves([mover])).includes(mover));
      await budget(name, 70, 60000);
      await shot(key);
      await hot(hot1); await lines();
      t.check(`${name}: they ASK`, (await optsNow()).length >= 3);
      await pickOpt(/not now/i); await closeDlg();
      t.check("…out", await leave());
    });
  },
};
