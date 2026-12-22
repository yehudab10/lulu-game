// 💡 WHO IS ON THE SCREENS, played (ci/adspend; the rules: adspendrules): the companies' week on the real wall, one in trouble goes dark, the news band and the
// crowd say so; Mordy at his table; her ad put together with a few taps, paid, up there; the figures two days later, her orders' margin; a claim
// that isn't true and its price; the boss's budget; Shabbos; off = the square as it was.
const tsq = require("../lib/tsq.js"), q0 = tsq({});
module.exports = Object.assign({ name: "adspend", query: q0.Q + ",adspend,playershops,corporate,phone,stocks,law", async run(t) {
  const g = t.game, q = tsq(t); if (!await q.there()) return;
  await t.until(`__lulu3d.ctx.timessq.debug.T.X && __lulu3d.ctx.timessq.debug.T.X.ready()`, "the screens are painted", 20000);
  t.check("the feature is on, nothing threw while it was built", await g(`!!(ctx.adspend && ctx.adspend.on) && !ctx.timessq.debug.err() && !ctx.adspend.debug.V.err`), JSON.stringify(await q.err()));
  // ── the companies ──
  const A = await g(`(() => { const D = ctx.adspend.debug, T = D.now(), up = new Set(D.R.turnsAt(T).flat().filter(Boolean)), on = ctx.timessq.screens(); return { up: [...up], on: on.map(s => s.ad), giants: on.filter(s => s.size === "giant").map(s => s.ad), top: D.R.boardAt(T).filter(b => b.turns).slice(0, 7).map(b => b.id) }; })()`);
  t.check("every screen shows a company that paid for it this week (or asks for one)", A.on.every(a => a === "yours" || A.up.includes(a)) && new Set(A.on).size >= 9, JSON.stringify(A.on));
  t.check("the giants belong to big spenders", A.giants.filter(a => A.top.includes(a)).length >= 4, JSON.stringify([A.giants, A.top]));
  // a company in trouble: the first week from now in which one that is up goes dark
  const cut = await g(`(() => { const D = ctx.adspend.debug, R = D.R, t0 = Math.floor(D.now() / 3600000) * 3600000; for (let h = 1; h < 24 * 500; h++) { const T = t0 + h * 3600000; for (const c of ["kumquat", "glatt", "minivan", "kugelair", "shtark"].map(R.byId)) if (R.healthAt(c, T).k === 0 && R.healthAt(c, T - 3600000).k > 0 && R.auction(R.weekOf(T)).spent[c.id] > 0) return { id: c.id, name: c.name, h }; } return null; })()`);
  t.check("some day one of the big ones is in trouble", !!cut, JSON.stringify(cut));
  if (cut) {
    const seen = async h => { await g(`(ctx.adspend.debug.V.off = ${h} * 3600000, ctx.adspend.debug.street(), ctx.timessq.redress(), true)`); let n = 0; for (let i = 0; i < 9; i++) n += await g(`(ctx.adspend.debug.R.rotaNow(ctx.adspend.debug.R.turnsAt(ctx.adspend.debug.now()), ${i}).filter(x => x === "${cut.id}").length)`); return n; };
    const before = await seen(cut.h - 2), after = await seen(cut.h + 1), wall = (await g(`ctx.timessq.screens()`)).map(s => s.ad);
    t.check(`${cut.name} in trouble: off every screen within the hour (${before} → ${after})`, before > 0 && after === 0 && !wall.includes(cut.id));
    t.check("…the news band says it, somebody in the crowd says it", (await g(`ctx.timessq.debug.news()`)).includes(cut.name.toUpperCase()) && (await g(`ctx.timessq.debug.L.crowd.some(l => l.includes(${JSON.stringify(cut.name)}))`)));
    await seen(0);
  }
  // ── Mordy ──
  await q.foot(-90.5, 226.4, -0.5); await t.until(`__lulu3d.ctx.adspend.debug && __lulu3d.ctx.foot.active`, "on foot"); await t.frames(60);
  const M = await t.L(`import("./js/features/adspend/mordy.js").then(m => ({ there: !!m.M.p && m.M.p.obj.visible, at: m.AT }))`);
  const L = await t.L(`import("./js/features/timessq/layout.js").then(L => ({ plaza: L.onPlaza(${M.at.x}, ${M.at.z}, 1), steps: Math.abs(${M.at.x} - L.STEPS.x) < L.STEPS.w / 2 + 1 && ${M.at.z} < L.STEPS.z0 + L.STEPS.n * L.STEPS.run + 1 }))`);
  t.check("Mordy stands at his table, on the plaza, not on the steps", M.there && L.plaza && !L.steps, JSON.stringify([M, L]));
  t.check("his ✋ is there", /Mordy/.test(await g(`(ctx.foot.promptLabel ? ctx.foot.promptLabel() : (document.querySelector("#prompt, .prompt, .ft-prompt") || document.body).textContent)`) || ""));
  // no shop: he says so, and there is still something to do
  await t.L(`import("./js/features/adspend/mordy.js").then(m => { m.talk(); return 1; })`); await t.until(`!!__lulu3d.ctx.dialogOpen`, "he asks what she needs", 8000);
  const opts = await t.L(`[...document.querySelectorAll("#dialog .opt, .opt")].map(o => o.textContent.trim())`); t.check("one ✋, one question: her ad, who's paying, what people like, not now", opts.length === 4 && /shop up there/.test(opts[0]) && /Not now/.test(opts[3]), JSON.stringify(opts));
  for (let i = 0; i < 4 && await g(`!!ctx.dialogOpen`); i++) { await t.frames(50); await t.L(`(() => { const o = [...document.querySelectorAll(".opt")].filter(x => /Not now/.test(x.textContent)).pop(); if (o) o.click(); return 1; })()`); }
  t.check("Not now ends it", !(await g(`!!ctx.dialogOpen`)));
  t.check("without a shop there's nothing to sell her", (await g(`ctx.adspend.buy({ tier: "small", code: "kugel-0-0-0-0-0" }).why`)) === "shop");
  // ── her ad ──
  await g(`(() => { const S = ctx.playershops.debug.S || ctx.playershops.debug.save; S.shops["shop:midwood:t1"] = { town: "midwood", kind: "kugel", name: "Test", stock: [], shelf: [], up: {} }; ctx.wallet ? 0 : 0; return true; })()`);
  await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(5000); return m.wallet.coins; })`);
  await t.L(`import("./js/features/adspend/studio.js").then(m => m.openStudio())`); await t.until(`!!document.querySelector(".ad-card canvas[data-live]")`, "her ad's screen", 6000);
  const pic = () => t.L(`(() => { const c = document.querySelector(".ad-card canvas[data-live]"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let h = 0, k = new Set(); for (let i = 0; i < d.length; i += 4 * 997) { h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; k.add((d[i] >> 5) + "." + (d[i + 1] >> 5) + "." + (d[i + 2] >> 5)); } return { h, k: k.size }; })()`);
  const p1 = await pic(); await t.L(`(document.querySelector("#adN_pic").click(), document.querySelector("#adN_l").click(), document.querySelector("#adC_2").click(), 1)`); const p2 = await pic();
  t.check("the picture is drawn, and changes with every pick", p1.k > 8 && p2.k > 8 && p1.h !== p2.h, JSON.stringify([p1, p2]));
  t.check("a pad finds its way: every button can be focused, one is", await t.L(`!!document.querySelector(".ad-card .focus") && document.querySelectorAll(".ad-card button").length >= 16`));
  await t.L(`(document.querySelector("#adGo").click(), 1)`); const c0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), price = await g(`ctx.adspend.quote("small")`);
  await t.L(`(document.querySelector("#adPay").click(), 1)`); await t.frames(20); const c1 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), mine = await g(`ctx.adspend.ads()[0]`);
  t.check(`a week on a small screen: ${price} coins, paid once`, c0 - c1 === price && mine && mine.tier === "small", JSON.stringify([c0, c1, mine]));
  const wall1 = await g(`ctx.timessq.screens().filter(s => String(s.ad).startsWith("ad:"))`); t.check("it is up there at once, on a small screen", wall1.length >= 1 && wall1.every(s => s.size === "small"), JSON.stringify(wall1));
  const m1 = await g(`ctx.adspend.margin()`); t.check(`her orders pay a little more while it's up (× ${m1.toFixed(3)})`, m1 > 1.03 && m1 < 1.35);
  t.check("one row among her own things in the phone", /kugel|potato/i.test(await t.L(`import("./js/features/phone/inbox.js").then(m => { const p = m.pinsOf("owned").find(([p]) => p.id === "adspend"); return p ? p[1].sub : ""; })`)));
  // the figures, two days on; over after the week
  const heard = await t.L(`import("./js/core/ctx.js").then(m => { window.__ad = []; for (const k of ["result", "caught", "over"]) m.on("adspend:" + k, e => window.__ad.push([k, e.kind || "", e.fine || 0])); return true; })`);
  await g(`(ctx.adspend.debug.V.off = 2.1 * 86400000, ctx.adspend.debug.settle(), true)`); let ev = await t.L(`window.__ad`); t.check("two days later the figures come in, once", heard && ev.length === 1 && ev[0][0] === "result" && ["hit", "meh", "flop"].includes(ev[0][1]), JSON.stringify(ev));
  await g(`(ctx.adspend.debug.V.off = 7.1 * 86400000, ctx.adspend.debug.settle(), true)`); ev = await t.L(`window.__ad`); t.check("after its week it comes down, and so does the margin", ev.length === 2 && ev[1][0] === "over" && (await g(`ctx.adspend.margin()`)) === 1 && (await g(`ctx.adspend.ads().length`)) === 0, JSON.stringify(ev));
  // ── a claim that isn't true: found ──
  await g(`(ctx.adspend.debug.V.off = 0, true)`); const lie = await g(`ctx.adspend.buy({ tier: "small", code: "kugel-1-4-0-12-0" }).ok`), before2 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  await g(`(ctx.adspend.debug.V.force = 0, ctx.adspend.debug.V.off = 2.1 * 86400000, ctx.adspend.debug.settle(), ctx.adspend.debug.V.force = null, true)`); ev = await t.L(`window.__ad.slice(2)`); const after2 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  t.check(`a claim that isn't true, found: ${before2 - after2} coins, off the wall, a charge on file`, lie && ev[0] && ev[0][0] === "caught" && before2 - after2 >= 120 && (await g(`ctx.adspend.ads().length`)) === 0 && /FALSE ADVERTISING/.test(await t.L(`import("./js/core/save.js").then(m => JSON.stringify(m.save3d))`)), JSON.stringify([ev, before2, after2]));
  // ── the boss's budget ──
  await g(`(ctx.adspend.debug.V.off = 0, true)`); const boss = await t.L(`import("./js/core/ctx.js").then(m => { m.emit("corp:work", { co: "nebech", id: "ad_budget_nebech", q: "well" }); const S = m.ctx.adspend.debug.S; return { due: (S.boss || []).length, up: m.ctx.adspend.ads().filter(a => a.co === "nebech").map(a => a.tier) }; })`);
  await g(`(ctx.adspend.debug.V.off = 2.1 * 86400000, true)`); const n = await g(`ctx.adspend.debug.bossTick()`); t.check("the CEO's ad budget: the company's own screen, its figures two days later", boss.due === 1 && boss.up[0] === "big" && n === 1, JSON.stringify([boss, n]));
  t.check("the meeting room has the question for all four offices", await g(`["aba", "nebech", "shtark", "paving"].every(c => ctx.corp.company(c) && (ctx.corp.books(c).flags || {}).ads >= 0)`));
  // ── Shabbos ──
  await g(`(ctx.adspend.debug.V.off = 0, ctx.timessq.debug.T.force.shut = true, true)`); await t.frames(70); t.check("Shabbos: Mordy is home, every screen says only that", (await t.L(`import("./js/features/adspend/mordy.js").then(m => m.M.grp.visible)`)) === false && (await g(`ctx.timessq.screens().every(s => /^good/.test(s.ad))`)));
  await g(`(ctx.timessq.debug.T.force.shut = false, true)`); await t.frames(70);
  // ── off = as before ──
  await g(`(ctx.adspend.debug.SWITCH.on = false, ctx.timessq.redress(), true)`); await t.frames(30); t.check("off: the square's own rota, nobody at the table's ✋", (await g(`ctx.timessq.screens().every(s => s.ad && s.ad !== "yours")`)) && (await g(`ctx.adspend.margin()`)) === 1);
  t.check("nothing threw", !(await q.err()) && !(await g(`ctx.adspend.debug.V.err || ""`)), JSON.stringify([await q.err(), await g(`ctx.adspend.debug.V.err || ""`)]));
} }, q0.save("medium"));
