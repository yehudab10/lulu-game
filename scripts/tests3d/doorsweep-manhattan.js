// 🚪 ci/doors — THE DOOR SWEEP: lower Manhattan (features/manhattan + wallst + highlife). The owner, 2026-12-21: "Exiting
// the walls street building teleported to the highway". Every Gelt Street door from the engine's ✋ registry: in, out by
// the room's own exit → on foot at that door, still in Manhattan (runner: scripts/lib/doorsweep.js). The residences'
// doors go through the doorman (highlife) — swept once as a plain door (the high life's switch off for that pass) and
// once as a resident who owns the loft. Also: the room-to-room hand-over (the fund's lift) and the arrivals.
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-manhattan",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,unstuck,wallst,highlife,finance,stocks,heist,law",
  save2d: { totalCoins: 5000, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(S.CALM);
    if (!await g(`!!(ctx.manhattan && ctx.manhattan.debug && ctx.manhattan.debug.go)`)) { t.check("no Manhattan on this branch — skipped", true); return; }
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 66, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) return;
    await t.frames(30);
    if (!await S.onFoot(t)) return;
    // pass 1: every door, the residences as plain doors
    await g(`(ctx.highlife && ctx.highlife.debug && (ctx.highlife.debug.SWITCH.on = false), true)`);
    const R1 = await S.sweep(t, { world: "Manhattan" });
    t.check(`Manhattan: the doors were found (${R1.done.length + R1.wrong.length + R1.unreached.length})`, R1.done.length >= 8);
    await g(`(ctx.highlife && ctx.highlife.debug && (ctx.highlife.debug.SWITCH.on = true), true)`);
    // the fund's lift: the room-to-room hand-over (rooms.js, 60 ms) — lobby → floor → out → at the fund's door
    const fund = await g(`(() => { const d = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "fund"); const p = ctx.manhattan.toWorld(d.x, d.z); return { x: p.x, z: p.z }; })()`);
    await g(`((ctx.wallst.debug.GATES.fund = ctx.wallst.debug.GATES.fund || []).unshift(() => ({ ok: true })), true)`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${fund.x}, 0.05, ${fund.z}); F.lulu.obj.position.copy(F.pos); return ctx.foot.spots().find(s => { try { const p = s.door && s.pos && s.pos(); return p && Math.hypot(p.x - ${fund.x}, p.z - ${fund.z}) < 0.5; } catch (e) { return false; } }).act(); })()`);
    if (await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ctx.wallst.room("fund")`, 1200)) {
      // the lift's ✋ (whatever the room calls it) — else the debug hand-over
      const lift = await g(`(() => { const h = __interiors.room.hots.find(h => h.id === "reception"); if (!h) return null; Promise.resolve(h.action(__interiors.room, h)).catch(() => {}); return h.id; })()`);
      await S.clearDialog(t, /appointment/i);
      const up = await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ctx.wallst.room("fundFloor")`, 900);
      if (up) {
        await g(`(__interiors.room.leave(), true)`);
        await S.waitFor(t, `L3.state === "footRun"`, 900); await t.frames(30);
        const A = await g(`(() => { const F = ctx.foot.debug.F; return { st: L3.state, town: ctx.town.active && ctx.town.id, d: Math.hypot(F.pos.x - ${fund.x}, F.pos.z - ${fund.z}) }; })()`);
        t.check(`the fund's floor (Shayna's appointment → the lift) → out → at the fund's door, in Manhattan (${A.d.toFixed(1)} m)`, A.st === "footRun" && A.town === "manhattan" && A.d < S.NEAR, JSON.stringify(A));
      } else { console.log("  · NOT REACHED: the fund's lift (hot " + lift + ")"); await g(`(__interiors.room && __interiors.room.leave(), true)`); await S.waitFor(t, `L3.state === "footRun"`, 900); }
    }
    // arrested INSIDE a Gelt Street room (the second way out): law takes her — wherever the law's story ends, it must not
    // be the highway by accident (she ends in a town: Manhattan, or a precinct's town)
    await S.onFoot(t);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(0), true)`);
    const ex = await g(`(() => { const d = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "exchange"); const p = ctx.manhattan.toWorld(d.x, d.z); return { x: p.x, z: p.z }; })()`);
    await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${ex.x}, 0.05, ${ex.z}); F.lulu.obj.position.copy(F.pos); return ctx.wallst.enter("exchange", null); })()`);
    if (await S.waitFor(t, `L3.state === "interior" && __interiors.room && __interiors.room.ready`, 1200)) {
      await g(`(ctx.law.arrest(["INSIDER TRADING"], {}), true)`);
      const seen = new Set();
      for (let i = 0; i < 160; i++) {
        const st = await g(`L3.state`); seen.add(st);
        if ((st === "footRun" || st === "playing") && i > 4) break;
        if (await g(`ctx.dialogOpen`)) await S.clearDialog(t, /lawyer|plead|guilty|pay|ok|leave|go/i, 3); else await t.tap(0);
        await t.frames(10);
      }
      await t.frames(30);
      const A = await g(`({ st: L3.state, town: ctx.town.active ? ctx.town.id : null, s: Math.round(ctx.car.s) })`);
      t.check(`arrested inside the Exchange → the law's story → she ends in a town, not dropped on the highway (${[...seen].join(" › ")} → ${A.town})`, (A.st === "footRun" || A.st === "playing") && !!A.town, JSON.stringify(A));
    } else t.check("arrested inside: got into the Exchange", false);
  },
};
