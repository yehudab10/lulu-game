// 🎺👯 HER GROUP SEES THE PARADE (features/outwork/friends.js; golden rule 11): TWO PAGES out in Midwood together. She drives behind the band; on the friend's screen the same parade
//   passes City Hall, about where it is, and is gone when it's over; not a coin for watching.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27400 + (process.pid % 20000), MP = `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "outworkfriends", viewport: { width: 844, height: 390 }, query: "&enable=world,foot,town,interiors,together,party,outwork,realestate,homes,openworld,law" + MP,
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const guests = [];
    try { await this.body(t, guests); } catch (e) { t.check("outworkfriends threw", false, String((e && e.stack) || e).slice(0, 600)); }
    finally { for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } if (relay) relay.kill(); W.dropRelayErrors(t); }
  },
  async body(t, guests) {
    relay = await startRelay(PORT); setWallCap(4 * 60000); const g = t.game, Hp = hostPage(t), D = "ctx.outwork.debug";
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY", 120000); await g(`(ctx.party.hostRoam(), true)`); if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return t.check("host: a group", false);
    const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${module.exports.query}&party=${code}&with=${hostUid}`, { width: 390, height: 844 }, { settings: { quality: "low" } }); guests.push(A);
    if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins", 240000)) return t.check("guest: joined", false);
    for (const P of [Hp, A]) { await P.game(`(ctx.town.load("midwood"), ${D}.OW.force.holy = false, true)`); if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label}: Midwood's models`, 120000)) return t.check("models", false); await P.game(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label}: in Midwood`, 60000)) return t.check("town", false); await P.game(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun"`, `${P.label}: on foot`, 40000); }
    await g(`import("./js/car.js").then(m => { ${D}.parade.PR.force.cars = Object.keys(m.SKINS).slice(0, 4); return 1; })`);
    // the text, both ways; junk is nothing
    const txt = await g(`(() => { const F = ${D}.friends; ${D}.S.last.parade = "HAPPY TUESDAY"; const c = F.encode({ keys: ${D}.parade.PR.force.cars, b: 41.26, c: 25.04 }), q = F.decode(c); return { c, ok: q && q.keys.length === 4 && q.reason === "HAPPY TUESDAY" && q.b === 41.3 && q.c === 25, junk: [F.decode("x"), F.decode(c + "9999"), F.decode(null), F.decode({}), F.decode("0|0|10.0|90.0"), F.decode("999|0|10.0|1.0")].every(x => x === null) }; })()`); t.check(`a parade in ${txt.c.length} letters, both ways; junk is nothing`, txt.ok && txt.junk && txt.c.length < 34, JSON.stringify(txt));
    for (const P of [Hp, A]) { await P.game(`(() => { const s = ctx.town.spot("cityhall"), p = ctx.foot.pos; p.set(s.x + s.nx * 2, 0.05, s.z + s.nz * 2); ctx.foot.obj.position.copy(p); if (ctx.cam.free) ctx.cam.free.yaw = Math.atan2(s.nx, s.nz) - 0.9; return true; })()`); await P.frames(20); }
    await g(`(${D}.parade.begin(ctx.foot.pos.clone()), 1)`); if (!await Hp.until(`!!${D}.parade.PR.on`, "host: it starts", 30000)) return t.check("host: a parade", false); const c0 = await A.game(`L3.wallet.coins`);
    t.check("the friend sees it: the band, her cars, the banner", await A.until(`!!${D}.friends.FR.V && ${D}.friends.FR.V.cars.length === 3 && !!ctx.scene.getObjectByName("Outwork_parade")`, "guest: a parade", 40000)); await Hp.frames(120); await A.frames(40);
    const k = await A.game(`({ b: ${D}.friends.FR.b, c: ${D}.friends.FR.c })`), h = await g(`({ b: ${D}.parade.PR.on.b, c: ${D}.parade.PR.on.c })`); t.check(`about where it is (${h.b.toFixed(0)} / ${k.b.toFixed(0)} m)`, Math.abs(k.b - h.b) < 14 && k.c < k.b, JSON.stringify([h, k])); if (process.argv.includes("--shots")) await A.page.screenshot({ path: "smoke-shots/3d-outworkfriends-guest.png" });
    await Hp.frames(10); await g(`(${D}.parade.PR.on.phase = "end", ${D}.parade.PR.on.et = 2.9, 1)`); await Hp.until(`!${D}.parade.PR.on`, "host: over", 30000); t.check("over for her: over for the friend, and the street is a street", await A.until(`!${D}.friends.FR.V && !ctx.scene.getObjectByName("Outwork_parade")`, "guest: gone", 40000)); t.check("not a coin for watching", await A.game(`L3.wallet.coins`) === c0); for (const P of [Hp, A]) t.check(`${P.label || "host"}: nothing threw`, !(await P.game(`${D}.OW.err`)), String(await P.game(`${D}.OW.err`)));
  },
};
