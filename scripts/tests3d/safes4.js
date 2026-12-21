// 🔐 SAFES THAT DIFFER (roadmap 71 d — features/homes/safes-kinds.js). For every kind of safe a house can have — the heavy old
// DIAL safe, the FLOOR safe under the rug, the cookie TIN with a wheel padlock, the filing CABINET's cash box, the hollow BOOK —
// in a safe house of Lakewood:
//   · the kind is pure (the door + who lives there) and fits the house (its place exists)
//   · its own step works (the rug rolls back · the right drawer · tapping the spines, a wrong pull is LOUD) → the safe shows
//   · its own lock (a dial to turn / wheels to roll) takes the family's CODE; a wrong try clicks + clunks (noise) like the keypad
//   · the right code opens it; the cash is hers only once she's out of the door; the day's count goes up by one (the caps are
//     safes.js's, unchanged)
//   · the lock card fits a phone on its side (nothing off screen) — --shots: a picture of each lock
module.exports = {
  name: "safes4",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: `&enable=safes,usables,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, X = `ctx.homes.debug.safes`, C = `ctx.homes.debug.VISIT.cur`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.homes.debug.force.noCatch = true, true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), ctx.homes.debug.scene("ordinary"), ctx.homes.debug.hour(12), ${X}.SF.force.noCap = true, true)`);
    const enter = async key => {
      const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
      await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`); await t.frames(4);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`);
      return t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000);
    };
    const leave = async () => { await g(`(() => { const c = ${C}; c.V.exit = "door"; c.rt.leave(); return true; })()`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back outside", 60000); };
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; } c.V.spotted = false; return true; })()`);
    const act = async id => { await calm(); await g(`(() => { const c = ${C}; const h = c.rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; c.rt.use(h); return true; })()`); };
    const lockUp = `(() => { const e = document.querySelector(".safe-card .sd"); return !!e && e.offsetParent !== null; })()`;
    // the houses with a safe, and what kind each would be (pure: asked twice)
    const safeKeys = await g(`(() => { const B = ctx.homes.debug.byId; return ctx.homes.homes().filter(h => h.status === null && ${X}.safeOf(B(h.key))).map(h => h.key); })()`);
    t.check(`Lakewood has houses with a safe (${safeKeys.length})`, safeKeys.length >= 6);
    let day0 = await g(`${X}.dayCount()`);
    const kinds = (process.env.SAFES4_KINDS || "dial,floor,tin,cabinet,book").split(",");
    for (const [i, kind] of kinds.entries()) {
      const key = safeKeys[(i * 3) % safeKeys.length];
      await g(`(${X}.SF.force.kind = ${JSON.stringify(kind)}, true)`);
      if (!await enter(key)) { t.check(`${kind}: went in`, false); continue; }
      await calm(); await t.frames(10);
      const st = await g(`(() => { const s = ${C}.V.safe; return s && { kind: s.kind, where: s.where, sf: !!s.sf, obj: !!s.obj }; })()`);
      if (!st || st.kind !== kind) { t.check(`${kind}: the house has it (${key})`, false, JSON.stringify(st)); await leave(); continue; }
      // ── its own step → the safe shows ──
      if (kind === "book") {
        await act("safe_peek");
        if (!await t.until(`!!document.querySelector(".safe-card .sd-books")`, "the shelf card", 5000)) { await leave(); continue; }
        await t.shot(`${kind}-shelf`);
        const right = await g(`${X}.SF.rightBook(${C}.home)`), wrong = (right + 1) % 5;
        const n0 = await g(`${X}.SF.log.filter(e => e.ev === "book").length`);
        await t.L(`(() => { const b = document.querySelector('.safe-card .sd-book[data-i="${wrong}"]'); b.click(); document.querySelector(".safe-card .sd-pull").click(); return true; })()`);
        await t.frames(4);
        const crash = await g(`${X}.SF.log.filter(e => e.ev === "book" && e.right === false).length`);
        t.check("📚 a wrong book pulled → the shelf comes down (LOUD) and that book is out", crash > 0 && await t.L(`document.querySelector('.safe-card .sd-book[data-i="${wrong}"]').disabled`), JSON.stringify({ n0, crash }));
        await calm();
        await t.L(`(() => { const b = document.querySelector('.safe-card .sd-book[data-i="${right}"]'); b.click(); document.querySelector(".safe-card .sd-pull").click(); return true; })()`);
        await t.until(`(() => { const e = document.querySelector(".safe-card .sd-books"); return !e || e.offsetParent === null; })()`, "the shelf card closes", 5000);
      } else if (kind === "cabinet") {
        for (let k = 0; k < 3 && !(await g(`!!${C}.V.safe.obj`)); k++) { await act("safe_peek"); await t.frames(30); }
        t.check("🗄️ the drawers slide out one by one — the cash box is in one of them", await g(`${X}.SF.log.filter(e => e.ev === "drawer").length >= 1 && !!${C}.V.safe.obj`));
      } else {
        await act("safe_peek");
        await t.until(`!!__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.obj`, "found", 8000);
        if (kind === "floor") t.check("🧶 the rug rolls back off a hatch in the floor", await g(`!!${C}.V.safe.rugObj`));
      }
      t.check(`${kind}: the safe shows (its own look)`, await g(`(() => { const o = ${C}.V.safe.obj; return !!o && /^Safe/.test(o.name) && o.name !== "Safe"; })()`), await g(`(${C}.V.safe.obj || {}).name || "none"`));
      // ── its own lock: a wrong try, then the code ──
      await act("safe_peek");
      if (!await t.until(lockUp, `${kind}: the lock card`, 5000)) { await leave(); continue; }
      const ui = await g(`${C}.V.safe.dial && ${C}.V.safe.dial.ui`);
      const wantUi = kind === "dial" || kind === "book" ? "rotary" : kind === "floor" ? "keypad" : "wheels";
      t.check(`${kind}: its lock is ${{ rotary: "a dial to turn", wheels: "a set of wheels", keypad: "the hatch's keypad" }[wantUi]}`, ui === wantUi && await t.L(`!!document.querySelector(${JSON.stringify({ rotary: ".safe-card .sd-wheel", wheels: ".safe-card .sd-wheels", keypad: ".safe-card .sd-pad .sd-k" }[wantUi])})`), ui);
      const fits = await t.L(`(() => { const c = document.querySelector("#screenCard") || document.querySelector(".safe-card"); if (!c) return false; const r = c.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; })()`);
      t.check(`${kind}: the lock card fits a phone on its side`, fits);
      await t.shot(`${kind}-lock`);
      const code = await g(`${X}.codeOf(${C}.home).code`);
      const type = async s => { if (ui === "keypad") { await g(`(${X}.tryCode(${C}.V.safe, ${JSON.stringify(s)}), true)`); return; } for (const d of s) await g(`(${X}.lockPress(${C}.V.safe, "#" + ${JSON.stringify(d)}), ${ui === "rotary" ? `${X}.lockPress(${C}.V.safe, "SET")` : "true"})`); if (ui !== "rotary") await g(`(${X}.lockPress(${C}.V.safe, "TRY"), true)`); };
      const wrong = code.split("").map(d => String((+d + 1) % 10)).join("");
      await calm();
      await type(wrong);
      t.check(`${kind}: a wrong try → a CLUNK (a try counted, not open)`, (await g(`${C}.V.safe.tries.length`)) === 1 && !(await g(`${C}.V.safe.open`)));
      await t.until(`!(__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.dial && __lulu3d.ctx.homes.debug.VISIT.cur.V.safe.dial.busy > 0)`, "the lock settles", 5000);
      await calm();
      const c0 = await g(`ctx.G.coins`);
      await type(code);
      t.check(`${kind}: the right code → it opens`, await t.until(`__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.open`, "open", 6000));
      await t.frames(40); await t.shot(`${kind}-open`);
      const cash = await g(`${C}.V.safe.cash`);
      t.check(`${kind}: 120–320 in it, not paid yet`, cash >= 120 && cash <= 320 && (await g(`ctx.G.coins`)) === c0, JSON.stringify({ cash }));
      await leave(); await t.frames(10);
      t.check(`${kind}: out of the door → the cash is hers, once; one more safe today`, (await g(`ctx.G.coins`)) === c0 + cash && (await g(`${X}.dayCount()`)) === day0 + 1, JSON.stringify({ c0, cash, now: await g(`ctx.G.coins`) }));
      day0 = await g(`${X}.dayCount()`);
    }
    // pure: what kind a door's safe is doesn't change (asked twice, no force)
    await g(`(${X}.SF.force.kind = null, true)`);
    t.check("a door's kind of safe is pure (the same asked twice)", await t.L(`import("./js/features/homes/safes-kinds.js").then(m => { const B = __lulu3d.ctx.homes.debug.byId; const a = ${JSON.stringify(safeKeys)}.map(k => m.kindOf(B(k), __lulu3d.ctx.homes.who(k))), b = ${JSON.stringify(safeKeys)}.map(k => m.kindOf(B(k), __lulu3d.ctx.homes.who(k))); return a.join() === b.join() && new Set(a).size >= 2; })`));
  },
};
