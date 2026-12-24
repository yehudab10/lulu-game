// 🏚️👯 HER GROUP SEES HER WRECK (features/wrecks/friends.js; golden rule 11): TWO PAGES out in Midwood together. Her house fits in one short text on her own update; the friend's street has it, with her
//   name on the sign; she's in: the friend joins her in the same rooms, as they stand; nothing there to press or to pay for; she's out: the door says whose it is.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27400 + (process.pid % 20000), MP = `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "wrecksfriends", viewport: { width: 844, height: 390 }, query: "&enable=world,foot,town,interiors,together,party,wrecks,realestate,homes,openworld,law" + MP,
  save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const guests = [];
    try { await this.body(t, guests); } catch (e) { t.check("wrecksfriends threw", false, String((e && e.stack) || e).slice(0, 600)); }
    finally { for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } } if (relay) relay.kill(); W.dropRelayErrors(t); }
  },
  async body(t, guests) {
    relay = await startRelay(PORT); setWallCap(4 * 60000); const g = t.game, Hp = hostPage(t), D = "ctx.wrecks.debug", RT = "__interiors.room";
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY", 120000); await g(`(ctx.party.hostRoam(), true)`); if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return t.check("host: a group", false);
    const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`), A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${module.exports.query}&party=${code}&with=${hostUid}`, { width: 390, height: 844 }, { settings: { quality: "low" } }); guests.push(A);
    if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins", 240000)) return t.check("guest: joined", false);
    for (const P of [Hp, A]) { await P.game(`(ctx.town.load("midwood"), ${D}.WR.force.holy = false, true)`); if (!await P.until(`ctx.town.loaded("midwood")`, `${P.label}: Midwood's models`, 120000)) return t.check("models", false); await P.game(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); if (!await P.until(`ctx.town.active && ctx.town.id === "midwood"`, `${P.label}: in Midwood`, 60000)) return t.check("town", false); await P.game(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await P.until(`ctx.state === "footRun"`, `${P.label}: on foot`, 40000); }
    await Hp.until(`${D}.candidates().length > 5`, "doors", 60000);
    // ── hers ──
    const id = await g(`(() => { const o = ${D}.fall(); o.kind = 0; o.ways = { carpet: "wood", wall: "walls", leak: "dry", lights: "flicker" }; for (const j in o.ways) o.marks[j] = 1; o.paint = { living: ["pond", 1] }; o.put = { sofa: "two" }; ${D}.buy(); ${D}.street.F.key = ""; return o.id; })()`);
    const txt = await g(`(() => { const F = ${D}.friends, r = ${D}.S.mine["${id}"], c = F.encode(r), q = F.decode(c); return { c, ok: q && q.id === r.id && JSON.stringify(q.ways) === JSON.stringify(r.ways) && q.paint.living[0] === "pond" && q.put.sofa === "two", junk: [F.decode("x"), F.decode(c + "9"), F.decode(null), F.decode({})].every(x => x === null) }; })()`);
    t.check(`a house in ${txt.c.length} letters, both ways; junk is nothing`, txt.ok && txt.junk && txt.c.length < 56, JSON.stringify(txt));
    t.check("it stands on the friend's street too", await A.until(`${D}.friends.theirs().some(r => r.id === "${id}")`, "guest: hears", 40000) && await A.until(`${D}.street.F.group && ${D}.street.F.group.children.length > 0`, "guest: sees", 20000)); t.check("…and nobody there can buy that door", await A.game(`!ctx.realestate.isListed && !ctx.realestate.listings().some(r => r.id === "${id}")`));
    const at = async P => { await P.game(`(() => { const r = ctx.realestate.home("${id}"), q = ${D}.street.at(r, 0, 0.9), p = ctx.foot.pos; p.set(q.x, 0.05, q.z); ctx.foot.obj.position.copy(p); return true; })()`); await P.frames(25); }; await at(A); t.check("whose it is, on the door", /KUGEL|WRECK/.test(await A.game(`(${D}.street.doorSpot.pos(), ${D}.street.doorSpot.label() || "")`)) && await A.game(`!${D}.street.doorSpot.walkIn`));
    // ── she's in, and the friend joins her ──
    await at(Hp); await g(`(${D}.street.go(ctx.realestate.home("${id}")), true)`); if (!await Hp.until(`ctx.state === "interior" && ${RT} && ${RT}.ready`, "host: in", 60000)) return t.check("host: in", false);
    if (!await A.until(`${D}.friends.theirs().some(r => r.inside)`, "guest: she's in there", 40000)) return t.check("the friend sees she's in", false); await at(A); t.check("the door says: join her", /JOIN/.test(await A.game(`(${D}.street.doorSpot.pos(), ${D}.street.doorSpot.label() || "")`))); const c0 = await A.game(`L3.wallet.coins`); await A.game(`(${D}.street.doorSpot.act(), true)`);
    if (!await A.until(`ctx.state === "interior" && ${RT} && ${RT}.ready && ${RT}.def.id === "wreckroom"`, "guest: in", 60000)) return t.check("guest: in", false); t.check("the same rooms, the way they stand", await A.game(`(() => { const r = ${RT}.data.w.r; return ${RT}.data.w.mode === "look" && r.ways.lights === "flicker" && r.paint.living[0] === "pond" && !!${RT}.data.w.parts.tsofa; })()`));
    t.check("each sees the other", await Hp.until(`ctx.together.debug.room().mates.some(m => m.visible)`, "host sees her", 40000) && await A.until(`ctx.together.debug.room().mates.some(m => m.uid === ${JSON.stringify(hostUid)} && m.visible)`, "guest sees her", 40000));
    t.check("nothing there for her to press or pay", await A.game(`${RT}.hots.filter(h => /^wr/.test(h.id)).length === 1 && Object.keys(${D}.S.mine).length === 0`) && await A.game(`L3.wallet.coins`) === c0);
    await A.game(`(${RT}.leave(), true)`); await A.until(`ctx.state !== "interior"`, "guest: out", 30000); await g(`(${RT}.leave(), true)`); await Hp.until(`ctx.state !== "interior"`, "host: out", 30000); t.check("she went home: the door only says whose it is", await A.until(`${D}.friends.theirs().length === 1 && !${D}.friends.theirs()[0].inside`, "out", 40000));
  },
};
