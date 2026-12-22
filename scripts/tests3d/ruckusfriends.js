// 💥 RUCKUS near a stranger (golden rule 11): two players in the EVERYONE room, on the local relay. Her hit is a code on her own update (`ha`): the
// other sees the swing and somebody going over; nothing of it is the other's (no law, no coins, no hearts), and a player is never a target.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 31000 + ((process.pid + 77) % 20000);
const Q0 = `&ruckus=1&seasonDate=2026-11-16T12:00&enable=houseitems,crime,moves,react,ruckus,multiplayer,foot,town,atmos,openworld,homes,interiors,together,clothes,careers,storefronts,shops,world&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
const S = `ctx.mp._debug`;

module.exports = {
  name: "ruckusfriends",
  fast: false,     // (two pages on the relay keep a real performance.now)
  viewport: { width: 480, height: 270 },
  query: Q0,
  save2d: { totalCoins: 3000, ownedSkins: ["pink", "gold"], selectedSkin: "pink", mpName: "Kugel Kid", cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const guests = [];
    try { await body(t, guests); }
    catch (e) { t.check("ruckusfriends threw", false, String(e && e.stack || e).slice(0, 500)); }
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
  const B = await guestPage(t, "stranger", { totalCoins: 50, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend", cruiseUnlocked: true, cruisePlayed: true }, Q0, { width: 480, height: 270 }, { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } });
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
    await P.until(`ctx.ruckus.debug.peds().length > 10 && ctx.foot.phase === "walk"`, "people on the street", 60000);
    await P.game(`(ctx.ruckus.debug.FORCE.day = false, ctx.ruckus.debug.R.force.place = "", ctx.traffic.config.enabled = false, true)`);
  }
  const D = `ctx.ruckus.debug`;
  // both by the same person of the shared street; the hitter a step away from them
  const at = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, p = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).find(p => !D.childNear(p.x, p.z)); p.rkNature = "back"; window.__p = p; p.chatT = 60; f.pos.x = p.x + 1.4; f.pos.z = p.z; f.lulu.obj.rotation.y = -Math.PI / 2; return { x: p.x, z: p.z, id: p.id }; })()`);
  await B.game(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${at.x} + 1.5; f.pos.z = ${at.z} + 7; return true; })()`);
  await Hp.frames(90); await B.frames(90);
  const b0 = await B.game(`({ seen: ${D}.S.seen | 0, hits: ${D}.S.hits | 0, coins: ctx.G.coins, hearts: ctx.G.hearts })`);
  // (the street walks on the world clock: she steps up to whoever is nearest now — and the stranger stays close by)
  const at2 = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, p = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).find(p => !D.childNear(p.x, p.z)); p.rkNature = "back"; window.__p = p; f.pos.x = p.x + Math.sin(p.h) * 1.3; f.pos.z = p.z + Math.cos(p.h) * 1.3; f.lulu.obj.rotation.y = p.h + Math.PI; D.R.nearT = 0; return { x: p.x, z: p.z }; })()`);
  await B.game(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${at2.x} + 1; f.pos.z = ${at2.z} + 5; return true; })()`);
  await Hp.frames(3); await t.page.keyboard.down("KeyG"); await Hp.frames(12); await Hp.frames(18); await t.page.keyboard.up("KeyG");
  await Hp.until(`${D}.S.hits > 0`, "her hit lands on her own screen", 30000);
  t.check("he stood still from the press: within reach when it lands", (await g(`${D}.S.hits`)) === 1);
  const saw = await B.until(`(${D}.S.seen | 0) > ${b0.seen}`, "the stranger sees the swing", 40000);
  t.check("a stranger near her sees her hit (on her own update, no message of its own)", !!saw, JSON.stringify(await B.game(`[${D}.S.seen, ${D}.ACT.length, ${D}.played]`)));
  const b1 = await B.game(`({ hits: ${D}.S.hits | 0, coins: ctx.G.coins, hearts: ctx.G.hearts, sus: ctx.foot.chasing })`);
  t.check("…and it's only a picture for the stranger: no hit counted, no coin, no heart, no cop", b1.hits === b0.hits && b1.coins === b0.coins && b1.hearts === b0.hearts && !b1.sus, JSON.stringify([b0, b1]));
  t.check("somebody of the stranger's street goes over, or the word stands where she swung", await B.game(`${D}.ACT.some(a => a.theirs) || Object.keys(${D}.played).length > 0`));
  t.check("they get up there too", await B.until(`${D}.ACT.length === 0`, "the stranger's street is whole again", 60000));
  // another player can't be hit: nobody offers one
  const me2 = await B.game(`(() => { const f = ctx.foot.debug.F; return { x: f.pos.x, z: f.pos.z }; })()`);
  t.check("she herself is on nobody's list", await g(`${D}.offers(${me2.x}, ${me2.z}, 0.6).every(o => ${D}.peds().includes(o.p))`));
  // 🥧 a pie she throws flies on the stranger's screen too, and lands on somebody there
  await Hp.until(`${D}.ACT.length === 0`, "her street is whole again", 60000);
  await g(`(ctx.houseitems.debug.clear(), ctx.houseitems.add("pie", null, false), ctx.ruckus.foodfights = false, true)`);
  const near = async (dist, side) => { const q = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, p = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).find(p => !D.childNear(p.x, p.z)); p.holdT = 3; f.pos.x = p.x + Math.sin(p.h) * ${dist}; f.pos.z = p.z + Math.cos(p.h) * ${dist}; f.lulu.obj.rotation.y = p.h + Math.PI; D.R.nearT = 0; return { x: p.x, z: p.z }; })()`);
    await B.game(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${q.x} + ${side}; f.pos.z = ${q.z} + 4; return true; })()`); };
  await near(3.4, 2); await B.frames(20); await Hp.frames(20); await near(3.4, 2); await Hp.frames(3);
  const p0 = await B.game(`({ seen: ${D}.S.seen | 0, tab: ${D}.S.tab | 0, coins: ctx.G.coins, bag: ctx.houseitems.bag.length })`);
  await t.page.keyboard.down("KeyG"); await Hp.frames(30); await t.page.keyboard.up("KeyG");
  t.check("the stranger sees the pie being thrown", !!await B.until(`(${D}.S.seen | 0) > ${p0.seen}`, "the throw", 40000));
  t.check("…and there it lands: cream on somebody, or on the pavement", !!await B.until(`(${D}.played.slap | 0) + (${D}.played.splat | 0) > 0`, "splat", 20000), JSON.stringify(await B.game(`${D}.played`)));
  await Hp.until(`${D}.ACT.length === 0 && ctx.foot.phase === "walk"`, "hers get up", 60000); await B.until(`${D}.ACT.length === 0`, "theirs get up", 60000);
  // 🪟 what she breaks is broken there as well, THE SAME ONE (a stall in front of a window once broke here and the window there); the bill is hers alone
  await g(`(ctx.houseitems.debug.clear(), ctx.houseitems.add("pan", null, false), true)`);
  const w = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = D.things.filter(o => o.kind === "window" && o.st === "up" && !D.things.some(q => q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 3)).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]; window.__o = o; f.pos.x = o.x + o.n.x * 1.4; f.pos.z = o.z + o.n.z * 1.4; f.lulu.obj.rotation.y = o.h + Math.PI; return { id: o.id, x: f.pos.x, z: f.pos.z }; })()`);
  await B.game(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${w.x} + 2; f.pos.z = ${w.z}; return true; })()`); await B.frames(40); await Hp.frames(40);
  await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = window.__o; for (const p of D.peds()) if (Math.hypot(p.x - o.x, p.z - o.z) < 6) { p.x += 60; } f.pos.x = o.x + o.n.x * 1.4; f.pos.z = o.z + o.n.z * 1.4; f.lulu.obj.rotation.y = o.h + Math.PI; D.R.nearT = 0; return true; })()`);
  await B.game(`(() => { const o = ${D}.things.find(o => o.id === ${JSON.stringify(w.id)}); window.__o = o; for (const p of ${D}.peds()) if (Math.hypot(p.x - o.x, p.z - o.z) < 6) p.x += 60; return o.st; })()`);
  await Hp.frames(2); await t.page.keyboard.down("KeyG"); await Hp.frames(28); await t.page.keyboard.up("KeyG");
  t.check("her window breaks", !!await Hp.until(`window.__o.st !== "up"`, "KSSSHHH", 20000), JSON.stringify(await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = window.__o, n = D.aim(); return { st: o.st, id: o.id, d: Math.hypot(f.pos.x - o.x, f.pos.z - o.z), hand: D.inHand(), phase: ctx.foot.phase, state: ctx.state, mode: D.R.mode, dukes: D.R.dukes, near: n && (n.thing ? n.o.id : n.type || "guest"), act: D.ACT.length, same: D.things.includes(o), up: D.things.find(q => q.id === o.id)?.st, tgt: D.R.tgt && (D.R.tgt.thing ? D.R.tgt.o.id : "person"), wall: ctx.ruckus.on }; })()`)));
  t.check("…the same window, on the stranger's street too", !!await B.until(`window.__o.st !== "up"`, "there as well", 40000), JSON.stringify(await B.game(`[window.__o.id, window.__o.st, ${D}.S.seen]`)));
  // …and a stall that stands in front of a window: both screens pick the stall
  await Hp.until(`ctx.foot.phase === "walk" && ${D}.R.cool <= 0`, "she's free", 20000);
  const s0 = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, up = D.things.filter(o => o.st === "up"), o = up.filter(o => o.kind !== "window" && up.some(q => q.kind === "window" && Math.hypot(q.x - o.x, q.z - o.z) < 2)).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]; if (!o) return null; window.__o = o; f.pos.x = o.x + o.n.x * 1.4; f.pos.z = o.z + o.n.z * 1.4; f.lulu.obj.rotation.y = o.h + Math.PI; return { id: o.id, x: f.pos.x, z: f.pos.z }; })()`);
  if (s0) {
    await B.game(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${s0.x} + 2; f.pos.z = ${s0.z}; return true; })()`); await B.frames(40); await Hp.frames(40);
    for (const P of [Hp, B]) await P.game(`(() => { const D = ${D}; window.__up = D.things.filter(o => o.st === "up").map(o => o.id); for (const p of D.peds()) if (Math.hypot(p.x - ${s0.x}, p.z - ${s0.z}) < 7) p.x += 60; return true; })()`);
    const broke = `window.__up.filter(id => { const o = ${D}.things.find(o => o.id === id); return o && o.st !== "up"; })`;
    await g(`(() => { ${D}.R.nearT = 0; return true; })()`); await Hp.frames(2); await t.page.keyboard.down("KeyG"); await Hp.frames(28); await t.page.keyboard.up("KeyG");
    await Hp.until(`${broke}.length > 0`, "crash", 20000); await B.until(`${broke}.length > 0`, "crash there", 40000);
    const [x, y] = [await g(broke), await B.game(broke)]; t.check("a stall before a window: the same thing breaks on both screens", x.join() === y.join() && x.length === 1, JSON.stringify([s0.id, x, y]));
  }
  await Hp.frames(30); const p1 = await B.game(`({ tab: ${D}.S.tab | 0, coins: ctx.G.coins })`);
  t.check("the pie and the window cost the stranger nothing", p1.tab === p0.tab && p1.coins === p0.coins, JSON.stringify([p0, p1]));
}
