// 🥂👯 A FRIEND AT HER GALA (features/gala/friends.js; features/together shares the room): TWO PAGES in a group. The hostess's evening is on;
//   Mrs. Tischler tells the friend, who walks into the same hall: the same twelve in the same chairs, a table for friends, each sees the other;
//   the hostess's words and the two who start it reach her screen; an ankle she pulls counts; nothing on her bill. The hostess leaves: over.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27100 + (process.pid % 20000), MP = `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "galafriends", viewport: { width: 844, height: 390 }, query: "&enable=world,foot,town,interiors,together,party,gala,ruckus,broadway,lulu,openworld" + MP,
  save2d: { totalCoins: 60000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const guests = [];
    try { await this.body(t, guests); } catch (e) { t.check("galafriends threw", false, String((e && e.stack) || e).slice(0, 600)); }
    finally { for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } if (relay) relay.kill(); W.dropRelayErrors(t); }
  },
  async body(t, guests) {
    relay = await startRelay(PORT); setWallCap(6 * 60000); const g = t.game, Hp = hostPage(t), D = "ctx.gala.debug", RT = `${D}.NG.rt`, B = `${RT}.data.ga`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY", 120000); await g(`(ctx.party.hostRoam(), true)`); if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return t.check("host: a group", false);
    const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${module.exports.query}&party=${code}&with=${hostUid}`, { width: 390, height: 844 }, { settings: { quality: "low" } }); guests.push(A);
    if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins", 240000)) return t.check("guest: joined", false); const guestUid = await A.game(`ctx.party.uid`);
    for (const P of [Hp, A]) { await P.game(`(${D}.F.holy = false, ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun"`, `${P.label}: on foot`, 40000); }

    // ── the hostess: seated for a fight, the evening's on ──
    const code1 = await g(`(() => { const G = ctx.gala.book({ cause: "echo", hall: "tka", food: "fish", band: "five", ice: "life" }), R = ${D}.R; G.greeted = true; for (let s = 1; s < 9000; s++) { const r = R.dice(s), seat = [0,0,0,1,1,1,2,2,2,3,3,3].map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(a => a[0]), V = R.verdict(R.judge(G.ids, seat, G.feuds, G.likes)); if (V.kind === "brawl" && !V.scene) { G.seat = seat; break; } } ${D}.NG.force.chart = () => "in"; ${D}.NG.fast = true; const F = ${D}.Friends, c = F.encode(G), d = F.decode(c); ctx.gala.enter(null); return { c, same: d && d.ids.join() === G.ids.join() && d.seat.join() === G.seat.join() && d.hall === "tka" && d.melt === G.melt, junk: [F.decode("x"), F.decode(c.replace(/^\\d/, "9")), F.decode(null)].every(x => x === null) }; })()`);
    t.check("the evening fits in one short text, both ways; junk is nothing", code1.same && code1.junk && code1.c.length < 80, JSON.stringify(code1)); await t.L(`import("./js/features/gala/auction.js").then(x => { window.__bang = setInterval(() => x.debugPress("sold"), 250); return 1; })`);
    const pass = async (w, n, ms = 120000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await g(`(() => { try { return !!(${w}); } catch (e) { return false; } })()`)) return true; if (await g(`!!ctx.dialogOpen`)) await t.L(`(() => { const o = document.querySelectorAll("#dialog .opt"); if (o.length) o[0].click(); else document.getElementById("dialog").click(); return 1; })()`); await t.frames(5); } t.check(n, false, String(await g(`${D}.err()`))); return false; };
    if (!await pass(`${B}.phase === "dinner"`, "the hostess sits them down")) return;

    // ── the friend asks, and goes in ──
    t.check("Mrs. Tischler knows whose evening it is", await A.until(`${D}.Friends.evenings().some(e => e.uid === ${JSON.stringify(hostUid)})`, "guest: hears of it", 30000)); const c0 = await A.game(`ctx.gala.cur`); await A.game(`(${D}.Friends.come(${D}.Friends.evenings()[0]), ctx.gala.enter(null), true)`);
    if (!await A.until(`${B} && ${B}.phase === "visit"`, "guest: in the hall", 90000)) return t.check("guest: in", false, String(await A.game(`${D}.err()`))); const same = await g(`JSON.stringify([ctx.gala.cur.ids, ctx.gala.cur.seat])`) === await A.game(`JSON.stringify([${B}.p.ids, ${B}.p.seat])`); t.check("the same twelve, in the same chairs", same && await A.game(`[...${B}.guests.values()].every(q => !q.stunt && q.p.obj.visible)`) && !c0);
    t.check("each sees the other", await Hp.until(`ctx.together.debug.room().mates.some(m => m.uid === ${JSON.stringify(guestUid)} && m.visible)`, "host sees her", 30000) && await A.until(`ctx.together.debug.room().mates.some(m => m.uid === ${JSON.stringify(hostUid)} && m.visible)`, "guest sees her", 30000)); t.check("friends only: not a public room", await g(`ctx.together.publicRoom() === null`));
    await A.game(`(${RT}.hots.find(h => h.id === "gaSit").action(${RT}), true)`); await A.frames(20); t.check("she sits at the friends' table, and the hostess sees her sit", await A.game(`!!(${RT}.luluPose && ${RT}.luluPose.sit)`) && await Hp.until(`ctx.together.mates().some(m => m.uid === ${JSON.stringify(guestUid)} && m.sit)`, "sits", 20000));

    // ── what happens there happens here ──
    await g(`(${D}.NG.force.speech = ["them", "me", "me"], ${D}.Night.speech(${RT}, ${B}), true)`); t.check("her words reach the friend's table", await A.until(`${B} && ${B}.seenAct > 0`, "guest: the speech", 60000)); if (!await pass(`${B}.fight && ${B}.fight.D && ${B}.fight.D.ph === "cloud"`, "the cloud")) return; await g(`(${B}.fight.D.end += 60, true)`);
    t.check("the same two start it on her screen", await A.until(`${B}.fight && ${B}.fight.V.spark.a`, "guest: the fight", 30000) && await A.game(`${B}.fight.V.spark.a`) === await g(`${B}.fight.V.spark.a`)); if (await A.until(`${B}.fight && ${B}.fight.D && ${B}.fight.D.ph === "cloud"`, "guest: the cloud", 60000)) { const p0 = await g(`${B}.fight.D.pulled`); await A.game(`(${B}.fight.D.hot.action(), true)`); t.check("an ankle the friend pulls counts for the hostess", await Hp.until(`(${B}.fight ? ${B}.fight.D.pulled : ${B}.res.pulled) > ${p0}`, "pulled", 20000)); }
    await g(`(${B}.fight && (${B}.fight.D.end = 0), true)`); if (!await pass(`${B}.phase === "after"`, "over")) return; t.check("the bill is the hostess's; the friend paid nothing and has nothing on file", await A.game(`${D}.S.n === 0 && ${D}.S.owed === 0 && !ctx.gala.cur && !ctx.gala.last`)); t.check("and it ends for her too", await A.until(`${B}.phase === "after"`, "guest: over", 60000));
    await A.game(`(${RT}.leave(), true)`); await A.until(`ctx.state !== "interior"`, "guest: out", 30000); t.check("out again: nobody's guest", await A.game(`!${D}.Friends.FR.guest && ${D}.Friends.FR.inst === null && ${D}.S.n === 0`)); await g(`(${RT}.leave(), true)`); await Hp.until(`ctx.state !== "interior"`, "host: out", 30000); t.check("nobody hears of an evening that's over", await A.until(`${D}.Friends.evenings().length === 0`, "over", 20000)); t.check("nothing threw on either screen", !(await g(`${D}.err()`)) && !(await A.game(`${D}.err()`)), (await g(`${D}.err()`)) + " | " + (await A.game(`${D}.err()`)));
  },
};
