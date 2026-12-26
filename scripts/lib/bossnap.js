// The sleeping boss, start to finish, for the bossnap tests. o: { co, shots, bad: sit on her hands, stick: a controller instead of fingers }
exports.whole = async (t, o) => {
  const g = t.game, D = "ctx.bossnap.debug", N = `${D}.N`, shot = n => (o.shots ? t.shot(n) : null);
  await t.click(/PLAY/); await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000);
  await g(`(ctx.corp.debug.CF.force.shut = false, ctx.corp.debug.ST.force.hour = 10.5, 1)`); await g(`(ctx.corp.enter("${o.co}"), 1)`);
  t.check("in the office", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.data.co === "${o.co}"`, "inside", 60000)); await t.frames(30);
  t.check("he's asleep in the big chair, his eyes shut", await g(`${N}.mode === "chair" && ${N}.boss.busy`)); const books0 = await g(`ctx.corp.books("${o.co}")`), coins0 = await g(`ctx.wallet ? ctx.wallet.coins : JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0`);
  await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "bossnap"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await t.frames(30); t.check("she stands beside the desk, not between the lens and him", await g(`(o => o.z > 4.5 && Math.abs(o.x - 4.05) > 0.8)(__interiors.room.lulu.obj.position)`), JSON.stringify(await g(`__interiors.room.lulu.obj.position`))); await shot("asleep");
  const talk = async (until, re = /sleeves/) => { for (let i = 0; i < 120 && !(await t.L(`(() => { const N = __lulu3d.ctx.bossnap.debug.N; return !!(${until}); })()`)); i++) { if (await t.L(`import("./js/core/dialog.js").then(m => m.isChoiceOpen())`)) { const hit = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog button")].find(b => ${re}.test(b.textContent)) || document.querySelector("#dialog button"); if (b) b.click(); return !!b; })()`); await t.frames(5); void hit; } else if (await g(`ctx.dialogOpen`)) { await t.tap(0); await t.frames(3); } else await t.frames(4); } };
  if (o.bad) { await talk(`[...document.querySelectorAll("#dialog button")].some(b => /Wake him up/.test(b.textContent))`, /nothing yet/); t.check("she can try to wake him first", await t.L(`[...document.querySelectorAll("#dialog button")].some(b => /Wake him up/.test(b.textContent))`)); }
  await talk(`N.mode === "ride"`); await t.frames(30); await shot("ride");
  await t.until(`__lulu3d.ctx.bossnap.debug.N.mode === "table"`, "at the table", 30000);
  // a finger that goes where the ring is, over and over; ✋ for the nod and the cough
  await t.L(`(() => { const N = __lulu3d.ctx.bossnap.debug.N, V = __interiors.room.set.camera.position.constructor, cv = document.querySelector("canvas"), px = (u, v) => { const q = new V(-5.79, v, 4.45 - u).project(__interiors.room.set.camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
    const send = (n, id, u, v) => { const [x, y] = px(u, v); cv.dispatchEvent(new PointerEvent(n, { clientX: x, clientY: y, bubbles: true, pointerId: id, pointerType: "touch" })); }; let held = null; window.__napHand = (arm, u, v) => { if (held !== arm) { if (held) send("pointerup", 1, u, v); held = arm; send("pointerdown", 1, N[arm].u, N[arm].v); } send("pointermove", 1, u, v); }; window.__napLift = () => { if (held) { send("pointerup", 1, 0, 1); held = null; } }; return true; })()`);
  const seen = new Set(); let guard = 0;
  while (guard++ < 700 && await g(`${N}.mode === "table"`)) {
    const s = await g(`(() => { const n = ${N}, T = n.task; return { k: T && T.kind, i: T && T.i, over: T && T.over, snore: n.snore > 0, bob: n.bob, A: [n.A.u, n.A.v], B: [n.B.u, n.B.v], apart: T && T.apart, dlg: !!ctx.dialogOpen, late: T && T.late }; })()`);
    if (s.dlg) { await t.L(`__napLift()`); await talk(`!__lulu3d.ctx.dialogOpen`, o.pick || /ALL|All of it|Take out|second printer/i); continue; }
    if (o.bad && s.k && !seen.size) { seen.add(s.k); await t.frames(12); await shot("table"); }
    if (o.bad || !s.k || s.over) { if (s.snore && !o.bad) await t.tap(0); else await t.frames(3); continue; }
    if (!seen.has(s.k)) { seen.add(s.k); await t.frames(6); if (s.k !== "nod") await t.L(`__napHand("${s.k === "coffee" ? "B" : "A"}", ${s.k === "shake" ? "-0.45, 1.0" : "0.1, 1.05"})`); await t.frames(6); await shot(s.k); }
    if (s.snore) { await t.tap(0); continue; } if (s.k === "nod") { if (s.bob < 0.3) await t.tap(0); else await t.frames(2); continue; }
    const AT = { shake: [[-0.5, 1.05]], coffee: [[0.42, 0.88], [0.05, 1.27], [0.42, 0.9]], sign: [[-0.34, 0.86], [-0.22, 0.95], [-0.12, 0.85], [0, 0.96], [0.12, 0.86], [0.24, 0.92]] }[s.k], arm = s.k === "coffee" ? "B" : "A", to = AT ? AT[Math.min(s.i, AT.length - 1)] : s.apart ? s.B : [-0.5, 1.0];
    const from = s[arm], d = Math.hypot(to[0] - from[0], to[1] - from[1]), k = s.k === "coffee" ? Math.min(1, 0.16 / Math.max(0.01, d)) : 1; await t.L(`__napHand("${arm}", ${from[0] + (to[0] - from[0]) * k}, ${from[1] + (to[1] - from[1]) * k})`); await t.frames(2);
  }
  await t.L(`__napLift()`); const doubt = await g(`${N}.doubt`);
  if (!o.bad) {
    t.check(`five things done with somebody else's arms (${[...seen]}; the room wondered ${doubt} times)`, seen.size === 5 && doubt <= 2);
    await t.until(`__lulu3d.ctx.bossnap.debug.N.mode === "lift"`, "the elevator", 20000); let sh = false; await t.frames(12); await g(`(${N}.a.a = 0.75, 1)`); await t.frames(6); for (let i = 0; i < 260 && await g(`${N}.mode === "lift" && !ctx.dialogOpen`); i++) { const a = await g(`${N}.a.a + ${N}.a.w * 0.35`); await t.stick(Math.max(-1, Math.min(1, -a * 5)), 0); await t.frames(2); if (i === 30 && !sh) { sh = true; await shot("lift"); } } await t.stick(0, 0); t.check(`he went down once, she had him up again, and the doors opened (${await g(`${N}.a.fell`)} falls)`, await g(`${N}.a.fell`) === 1 && await g(`${N}.a.t`) < 16);
  }
  await talk(`!N.on`, /./); await t.frames(10); await shot("awake");
  const S = await g(`${D}.S`), b1 = await g(`ctx.corp.books("${o.co}")`); return { S, books0, b1, coins0, doubt };
};
