// 🌍 A STRANGER SEES THE SCENE TOO (golden rule 11; together/rooms.js › castNow → multiplayer's d.ic): two players who
// never exchanged a code (the EVERYONE room, no party) walk into the same Brooklyn Kollege. She starts a session as a
// behavior technician: on the STRANGER's screen the child, the parent and the brother / sister are in the hall too —
// puppets in the stranger's own copy of the room, ids + poses on the wire, never lines. When she leaves, they go.
// A hacked client's d.ic (too many rows, junk ids, huge numbers) draws nothing. On the LOCAL relay (never production).
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 33000 + ((process.pid + 41) % 20000);
const Q0 = `&enable=multiplayer,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,storefronts,shops,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const ROOMS = `import("./js/features/together/rooms.js")`;
const S = `ctx.mp._debug`;
const PUPPETS = re => `(() => { const rt = __interiors.room, out = []; rt.set.scene.traverse(o => { if (o.userData && ${re}.test(o.userData.personKey || "") && !rt.people.some(p => p.p.obj === o)) out.push([o.userData.personKey, +o.position.x.toFixed(1), +o.position.z.toFixed(1), +o.position.y.toFixed(2)]); }); return out; })()`;

module.exports = {
  name: "careersstranger",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("careersstranger threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally {
      for (const g of guests) { t.check(`${g.label}: no page errors`, g.errors.length === 0, g.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await g.page.close(); } catch (e) { } }
      relay.kill();
    }
  },
};

async function body(t, guests) {
  const g = t.game, Hp = hostPage(t);
  await g(`L3.startRun({ mode: "cruise", quick: true })`);
  await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  if (!await Hp.until(`${S}.connected`, "she's online (EVERYONE)", 120000)) return;
  const B = await guestPage(t, "stranger", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, Q0, { width: 844, height: 390 }, { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } });
  guests.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "the stranger boots", 120000);
  await B.game(`L3.startRun({ mode: "cruise", quick: true })`);
  if (!await B.until(`["playing", "footRun"].includes(ctx.state) && ${S}.connected`, "the stranger: playing + online", 120000)) return;
  t.check("not friends: no party on either screen", !await g(`!!(ctx.party && ctx.party.active)`) && !await B.game(`!!(ctx.party && ctx.party.active)`));
  // both into Midwood, on foot, through the Kollege's door
  for (const P of [Hp, B]) {
    await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("midwood"), true)`);
    if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label || "host"}: Midwood loads`, 180000)) return;
    await P.game(`ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 })`);
    if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label || "host"}: in Midwood`, 60000)) return;
    await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await P.until(`ctx.state === "footRun"`, `${P.label || "host"}: on foot`, 30000);
    await P.game(`(ctx.careers.kollege.debug.claim(), (() => { const sp = ctx.town.spot("college"), F = ctx.foot.debug.F; F.pos.set(sp.x, 0.05, sp.z); F.phase = "walk"; })(), true)`);
    await P.frames(8);
    await P.game(`(ctx.careers.kollege.debug.enterNow(), true)`);
    if (!await P.until(`ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "kollege"`, `${P.label || "host"}: inside the Kollege`, 90000)) return;
  }
  t.check("the stranger sees her in the hall (stage 3: a public room)", await B.until(`ctx.together.debug.room().mates.some(m => /^mp:/.test(m.uid))`, "stranger: her in the hall", 60000));
  // she's a technician; a session starts
  const D = `ctx.careers.debug`, SE = `ctx.careers.debug.session.SE`;
  await g(`(() => { const s = ${D}.S(), t0 = Date.now() - 86400000; s.school.enrolled.abaCert = t0; s.school.certs.abaCert = t0; ${D}.hire("bt"); ${SE}.force.child = "tuli"; ${SE}.force.slow = 2; return true; })()`);
  await g(`(${D}.desk.business(__interiors.room, ${D}.ROLES.bt, { person: __interiors.room.byId.super }), true)`);
  await Hp.until(`[...document.querySelectorAll("#dialog .opt")].some(b => /Start my shift/.test(b.textContent))`, "her desk menu", 30000);
  await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Start my shift/.test(b.textContent)); b.click(); b.click(); return true; })()`);
  if (!await Hp.until(`${SE}.beat === "hello"`, "her session: the family has arrived", 90000)) return;
  const sent = await g(`JSON.stringify(${S}.me.ic || null)`);
  t.check(`she sends her scene's people as d.ic: ids + poses only (${sent.slice(0, 160)})`, /"bt:/.test(sent) && sent.length < 400);
  // the stranger stands at the Lab's gate, looking in
  await B.game(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(3.2, 0, -2.7); rt.lulu.obj.rotation.y = Math.PI; return true; })()`);
  for (let i = 0; i < 30; i++) { await Promise.all([Hp.frames(30), B.frames(30)]); if (await B.game(`${ROOMS}.then(m => m.STATS.cast >= 3)`)) break; }
  const seen = await B.game(PUPPETS(`/^npcKid|^npcWoman|^npcMan/`));
  t.check(`ON THE STRANGER's SCREEN: the child, the parent and the brother / sister of her session are in the hall (${JSON.stringify(seen)})`, seen.length === 3 && seen.filter(s => s[0] === "npcKid").length === 2);
  const kid = seen.find(s => s[0] === "npcKid" && Math.abs(s[1] - 2.75) < 0.6 && Math.abs(s[2] + 3.95) < 0.6);
  t.check(`…the child on the rug, where she sees him (${JSON.stringify(kid || null)})`, !!kid);
  t.check("…and nothing of it is the stranger's: no session, no shift, no clipboard", await B.game(`!${SE}.on && !ctx.careers.onShift() && !document.querySelector("canvas.careers-clip")`));
  // a hacked client: junk in d.ic is dropped (validIc) — nothing drawn from it
  const junk = await B.game(`import("./js/features/multiplayer/net.js").then(N => { const bad = [
      Array.from({ length: 9 }, (_, i) => ["bt:tuli:kid", i, 0, 0, 0, 0]),
      [["<img src=x>", 0, 0, 0, 0, 0]],
      [["bt:tuli:kid", 1e9, 0, 0, 0, 0]],
      [["bt:tuli:kid", 0.5, 0, 0, 0, 0]],
      "bt:tuli:kid" ];
    return bad.map(ic => N.validIc(ic)); })`);
  t.check(`a hacked d.ic (9 rows · a tag for an id · a huge number · a fraction · not a list) is dropped (${JSON.stringify(junk)})`, Array.isArray(junk) && junk.every(x => x === null));
  // she leaves: her scene's people are gone from the stranger's hall
  await g(`(__interiors.room.leave(), true)`);
  for (let i = 0; i < 40; i++) { await Promise.all([Hp.frames(30), B.frames(30)]); if (!(await B.game(PUPPETS(`/^npcKid/`))).length) break; }
  t.check("when she leaves, her scene's people are gone from the stranger's hall", !(await B.game(PUPPETS(`/^npcKid/`))).length);
}
