// 🏛️ CITY HALL'S WINDOWS ASK WHAT SHE CAME FOR (features/cityhall/lobby.js › offers). The owner: "When I wanted to get a
// passport from the permits table, I had to first pay my other stuff before it let me get my passport."
// The window's hooks used to run "first one that handles it wins" — an impounded car's release stood in front of the passport,
// and "not today" ended the conversation. Now each hook says what it has for her (its OFFER); two or more → she picks.
//   BOTH   a held car + no passport → the menu lists both (+ just chatting) → "a passport" goes straight to the photo
//          (the passport's own "what do you need?" is not asked twice), charges the passport only, the car stays held
//   NEXT   the passport being made + the car still held → the menu again → "vehicle release" charges the release only
//   ONE    one thing left (the passport ready, the car paid: only the parking permit) → no menu, straight to it — as before
//   CHAT   two things + "just chatting" → the clerk's line, nothing charged, nothing released
//   RULE   every hook on every window passes an offer (a hook without one could stand in front again)
const W = require("../lib/qawatch.js");

module.exports = {
  name: "windowmenu",
  viewport: { width: 390, height: 844 },
  query: "&abroad=1&enable=airport,interiors,foot,cityhall,town,law,phone,impound,places,community",
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    try { await body(t); } catch (e) { t.check("windowmenu threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { W.dropRelayErrors && W.dropRelayErrors(t); }
  },
};

const R = `window.__interiors.room`;
const D = `window.__abroad.debug`;
const IM = `ctx.impound.debug.IM`;

async function body(t) {
  const g = t.game;
  const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
  const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
  const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
  const idle = `(!ctx.dialogOpen && !${R}.busy && !${R}.auto)`;
  const click = async k => { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(3); };
  /** Wait for a menu whose options include `re`; → the options (or [] when it never came). */
  async function menu(re, ms = 6000) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const o = await opts(); if (o.some(x => re.test(x))) { await t.frames(8); return opts(); } await t.frames(4); }
    return opts();
  }
  /** Click through dialogue, picking the option matching re (else the first), until `done`; → every line it saw. */
  async function talk(done, re, max = 200) {
    const seen = []; let waited = 0;
    for (let i = 0; i < max; i++) {
      if (await g(done)) return seen;
      const txt = await dialog();
      if (txt && seen[seen.length - 1] !== txt) seen.push(txt);
      const o = await opts();
      if (o.length && re) {
        const k = o.findIndex(x => re.test(x));
        if (k >= 0) { await click(k); waited = 0; continue; }
        if (waited++ < 8) { await t.frames(6); continue; }
      }
      if (await g(`ctx.dialogOpen`)) await t.tap(0); else await t.frames(6);
    }
    seen.push("NEVER: " + done);
    return seen;
  }
  async function use(id) {
    await g(`(() => { const r = ${R}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false; const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z; r.collide && r.collide(o.position, 0.32); r.vel.set(0, 0, 0); return true; })()`);
    await t.frames(4);
    if (await g(`${R}.near ? ${R}.near.id : null`) === id) await t.tap(0);
    else await g(`(() => { const r = ${R}; r.use(r.hots.find(h => h.id === ${JSON.stringify(id)})); return true; })()`);
    await t.frames(3);
  }
  const hold = () => g(`(${IM}.held = { town: "lakewood", at: ctx.time }, ${IM}.released = false, true)`);

  await t.frames(10);
  await W.install(t);
  await g(`${D}.reset()`);
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
  if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000)) return;
  await g(`(ctx.cityhall.debug.force.closed = -1, true)`);
  await g(`(() => { try { ctx.interiors.cityhall.enter({ town: "lakewood" }); return true; } catch (e) { return String(e); } })()`);
  if (!await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.def.id === "cityhall" && ${R}.ready`, "inside city hall", 90000)) return;
  await t.frames(30);

  // ════ RULE ════
  const bare = await g(`Object.entries(ctx.cityhall.windows).map(([id, l]) => id + ":" + l.filter(h => typeof h.offer !== "function").length).filter(s => !/:0$/.test(s))`);
  t.check("rule: every hook on every window says what it offers", bare.length === 0, JSON.stringify(bare));

  // ════ BOTH: a held car + no passport ════
  await hold();
  let c0 = await coins();
  await use("win_permits");
  let o = await menu(/passport/i);
  t.check("both: the window asks what she needs — the passport AND the release are on it", o.some(x => /passport/i.test(x)) && o.some(x => /release/i.test(x)) && o.some(x => /chatting/i.test(x)), JSON.stringify(o));
  if (t.shot) await t.shot("both");
  await click(o.findIndex(x => /passport/i.test(x)));
  let seen = await talk(`(${D}.S.passport && ${idle})`, /Regular/i);
  t.check("both: she picked the passport → it's applied for", await g(`ctx.abroad.passport().state === "applied"`), seen.slice(-3).join(" | ").slice(0, 300));
  t.check("both: …and wasn't asked what she needs a second time", !seen.some(s => /don't ask why/i.test(s)), seen.find(s => /don't ask why/i.test(s)));
  t.check(`both: only the passport was charged (${c0 - await coins()})`, c0 - await coins() === 165);
  t.check("both: the car is still held, unpaid — her choice", await g(`!!${IM}.held && !${IM}.released`));

  // ════ NEXT: the passport being made + the car still held ════
  c0 = await coins();
  await use("win_permits");
  o = await menu(/release/i);
  t.check("next: the menu again (is my passport ready? · the release)", o.some(x => /passport/i.test(x)) && o.some(x => /release/i.test(x)), JSON.stringify(o));
  // ("not now" on the release comes BACK to the menu — it doesn't end the talk)
  await click(o.findIndex(x => /release/i.test(x)));
  await menu(/Not now/i);
  await click((await opts()).findIndex(x => /Not now/i.test(x)));
  o = await menu(/That's all/i);
  t.check("next: 'not now' on the release → the menu again (anything else?)", o.some(x => /passport/i.test(x)) && o.some(x => /release/i.test(x)) && o.some(x => /That's all/i.test(x)) && c0 === await coins(), JSON.stringify(o));
  await click(o.findIndex(x => /release/i.test(x)));
  seen = await talk(`(${IM}.released && ${idle})`, /stamp|pay|sign|yes/i);
  const fee = c0 - await coins();
  t.check(`next: the release is paid (${fee}), nothing else`, await g(`${IM}.released`) && (fee === 60 || fee === 120), seen.slice(-2).join(" | ").slice(0, 240));

  // ════ ONE: one thing left → no menu ════
  // (the passport is ready and the car is paid for: all that's left on this window is the residents' parking permit)
  await g(`(${D}.passport(), true)`);
  const left = await g(`(ctx.cityhall.windows.permits || []).map(h => { try { return h.offer(window.__interiors.room); } catch (e) { return null; } }).filter(Boolean)`);
  await use("win_permits");
  await t.until(`__lulu3d.ctx.dialogOpen`, "one: the window answers", 6000);
  await t.frames(10);
  const txt = await dialog(); o = await opts();
  t.check(`one: ${left.length} thing to offer → straight to it, no menu`, left.length <= 1 && !o.some(x => /chatting/i.test(x)) && !/What do you need\?/.test(txt), JSON.stringify(left) + " · " + txt.slice(0, 160) + " · " + JSON.stringify(o));
  await talk(idle, /not|no|later|‹|✖/i, 40);

  // ════ CHAT: two things + just chatting ════
  await hold();
  c0 = await coins();
  await use("win_permits");
  o = await menu(/chatting/i);
  t.check("chat: the menu has a way out", o.some(x => /chatting/i.test(x)), JSON.stringify(o));
  await click(o.findIndex(x => /chatting/i.test(x)));
  seen = await talk(idle, null, 40);
  t.check("chat: nothing charged, nothing released", c0 === await coins() && await g(`!${IM}.released`), seen.slice(-2).join(" | ").slice(0, 200));

  await g(`(${IM}.held = null, ${IM}.released = false, ${R}.leave(), true)`);
  await t.until(`__lulu3d.state !== "interior"`, "out of city hall", 30000);
  const r = await W.report(t); W.log(r);
  W.check(t, "windowmenu", r, ["nan"]);
}
