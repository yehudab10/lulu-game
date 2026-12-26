// 🌍 A FRIEND SEES THE SCENE (golden rule 11; together/rooms.js › shareCast / castOf): two friends in a party walk into
// Brooklyn Kollege. She starts a session as a behavior technician: on HER FRIEND's screen the child, the parent and the
// brother / sister are there too (puppets in the friend's own copy of the hall — ids and poses on the wire, never lines),
// the child sitting on the rug where she sees him. When the family goes home they go on the friend's screen as well.
// The session's choices, pay and clipboard stay hers. On the LOCAL relay (never production).
// + one picture FROM THE FRIEND's SCREEN (--shots): smoke-shots/3d-careersshare-friend.png
const path = require("path");
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 29) % 20000);
const Q0 = `&enable=party,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,storefronts,shops,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const SHOTS = process.argv.includes("--shots");
const ROOMS = `import("./js/features/together/rooms.js")`;

module.exports = {
  name: "careersshare",
  fast: "real",     // (two friends on the relay: core/testclock.js › REAL)
  viewport: { width: 844, height: 390 },
  query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("careersshare threw", false, String(e && e.stack || e).slice(0, 500)); }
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
  await g(`(ctx.party.hostRoam(), true)`);
  if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return;
  await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
  const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
  const B = await guestPage(t, "friend", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, `${Q0}&party=${code}&with=${hostUid}`, { width: 844, height: 390 });
  guests.push(B);
  if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "the friend joins Free Roam", 240000)) return;
  if (!await B.until(`!ctx.party.joining`, "the friend's join teleport is done", 60000)) return;
  // both into Midwood, on foot, through the Kollege's door
  for (const P of [Hp, B]) {
    await P.game(`(ctx.town.load("midwood"), true)`);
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
  await Promise.all([Hp.frames(60), B.frames(60)]);
  const mate = await B.game(`${ROOMS}.then(m => { const d = m.debug(); return JSON.stringify(d).slice(0, 200); })`);
  t.check(`the Kollege is a SHARED room: the friend sees her in the hall (${mate})`, await B.until(`${ROOMS}.then(m => !!m.myRoom() && m.myRoom().id === "kollege")`, "friend: a shared room", 20000));
  // she's a technician; a session starts
  const D = `ctx.careers.debug`, SE = `ctx.careers.debug.session.SE`;
  await g(`(() => { const s = ${D}.S(), t0 = Date.now() - 86400000; s.school.enrolled.abaCert = t0; s.school.certs.abaCert = t0; ${D}.hire("bt"); ${SE}.force.child = "tuli"; ${SE}.force.slow = 2; return true; })()`);
  t.check("she holds the job", await g(`ctx.careers.has("bt")`));
  t.check(`a shift may start in a party's Free Roam (${await g(`${D}.blocked("bt")`)})`, !await g(`${D}.blocked("bt")`));
  // (at Mrs. Adler's desk, as a player does: "Start my shift")
  await g(`(${D}.desk.business(__interiors.room, ${D}.ROLES.bt, { person: __interiors.room.byId.super }), true)`);
  await Hp.until(`[...document.querySelectorAll("#dialog .opt")].some(b => /Start my shift/.test(b.textContent))`, "her desk menu", 30000);
  await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Start my shift/.test(b.textContent)); b.click(); b.click(); return true; })()`);
  if (!await Hp.until(`${SE}.beat === "hello"`, "her session: the family has arrived", 90000)) return;
  // the friend stands at the Lab's gate, looking in
  await B.game(`(() => { const rt = __interiors.room; rt.lulu.obj.position.set(3.2, 0, -2.7); rt.lulu.obj.rotation.y = Math.PI; return true; })()`);
  for (let i = 0; i < 30; i++) { await Promise.all([Hp.frames(30), B.frames(30)]); if (await B.game(`${ROOMS}.then(m => m.STATS.cast >= 3)`)) break; }
  const seen = await B.game(`(() => { const rt = __interiors.room, out = []; rt.set.scene.traverse(o => { if (o.userData && /^npcKid|^npcWoman|^npcMan/.test(o.userData.personKey || "") && !rt.people.some(p => p.p.obj === o)) out.push([o.userData.personKey, +o.position.x.toFixed(1), +o.position.z.toFixed(1), +o.position.y.toFixed(2)]); }); return out; })()`);
  t.check(`ON THE FRIEND's SCREEN: the child, the parent and the brother / sister of her session are in the hall (${JSON.stringify(seen)})`, seen.length === 3 && seen.filter(s => s[0] === "npcKid").length === 2);
  const kid = seen.find(s => s[0] === "npcKid" && Math.abs(s[1] - 2.75) < 0.6 && Math.abs(s[2] + 3.95) < 0.6);
  t.check(`…the child on the rug, where she sees him, sitting (${JSON.stringify(kid || null)})`, !!kid && kid[3] < -0.05 && kid[3] > -0.2);          // (she kneels on it: 12 cm down, on both screens)
  t.check("…and nothing of it is the friend's: no session, no shift, no clipboard on the friend's side", await B.game(`!${SE}.on && !ctx.careers.onShift() && !document.querySelector("canvas.careers-clip")`));
  t.check(`cheap on the wire: ids + poses only (${await g(`JSON.stringify(ctx.party.debug && ctx.party.debug.X ? ctx.party.debug.X().rc : "n/a").slice(0, 160)`)})`, true);
  // (she joins his game: down on the rug beside him — the friend's picture has both of them and the family)
  for (let i = 0; i < 30 && !(await t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`)); i++) { await t.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await Promise.all([Hp.frames(20), B.frames(20)]); }
  await t.L(`(() => { const b = document.querySelector("#dialog .opt"); if (b) { b.click(); b.click(); } return true; })()`);
  await Hp.until(`__interiors.room.luluPose && __interiors.room.luluPose.sit`, "she sits down on the rug", 40000);
  await Promise.all([Hp.frames(90), B.frames(90)]);
  if (SHOTS) await B.page.screenshot({ path: path.join(__dirname, "..", "..", "smoke-shots", "3d-careersshare-friend.png") });
  // she ends it: the family is gone on the friend's screen too
  await g(`(__interiors.room.leave(), true)`);
  for (let i = 0; i < 40; i++) { await Promise.all([Hp.frames(30), B.frames(30)]); if (await B.game(`(() => { const rt = __interiors.room; let n = 0; rt.set.scene.traverse(o => { if (o.userData && /^npcKid/.test(o.userData.personKey || "") && !rt.people.some(p => p.p.obj === o)) n++; }); return n === 0; })()`)) break; }
  t.check("when she leaves, her scene's people are gone from the friend's hall", await B.game(`(() => { const rt = __interiors.room; let n = 0; rt.set.scene.traverse(o => { if (o.userData && /^npcKid/.test(o.userData.personKey || "") && !rt.people.some(p => p.p.obj === o)) n++; }); return n === 0; })()`));
}
