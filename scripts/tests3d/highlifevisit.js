// 🏙️👯 THE HIGH LIFE — visiting a friend's residence (features/highlife › visit.js; features/together shares the room):
//   TWO PAGES in a group, both on Gelt Street. The host holds a loft (Ticker Lofts) and goes up; the guest stands at the
//   same building's door: Benny says who is home ("Ms. … is in — Loft …. Shall I ring?"), she rings → upstairs the house
//   phone rings for the host → "Send … up" (the touch path: the phone's row) → the guest's man: "… says go up" → the guest
//   rides into the HOST'S loft (her unit, her look): each sees the other there; the guest's house phone knows she's a guest
//   (no sale, no lease row), the piano + the sofa are hers to use; she leaves → she's no one's guest any more.
//   Plus: the invitation (👯 "Come up to my place") leaves her name at the door; a refusal says so; nothing pays.
//   Pictures: smoke-shots/3d-highlifevisit-*: the host's view (sideways) + the guest's (upright).
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const W = require("../lib/qawatch.js");
let relay = null;
const PORT = 27100 + (process.pid % 20000);
const MP = `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;

module.exports = {
  name: "highlifevisit",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,homes,atmos,manhattan,interiors,perks,together,banter,wallst,highlife,stocks,phone,community,law,power,party,openworld,day" + MP,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const guests = [];
    try { await this.body(t, guests); }
    catch (e) { t.check("highlifevisit threw", false, String(e && e.stack || e).slice(0, 600)); }
    finally {
      for (const p of guests) { t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | ")); try { await p.page.close(); } catch (e) { } }
      if (relay) relay.kill();
      W.dropRelayErrors(t);
    }
  },
  async body(t, guests) {
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const g = t.game, Hp = hostPage(t), HD = "ctx.highlife.debug", PH = "ctx.highlife.penthouse", VS = "ctx.highlife.visit";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "▶ PLAY", 120000);
    await g(`(ctx.party.hostRoam(), true)`);
    if (!await Hp.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "host: Free Roam", 120000)) return t.check("host: a group", false);
    const code = await g(`ctx.party.code`), hostUid = await g(`ctx.party.uid`);
    const A = await guestPage(t, "guest", { totalCoins: 300, ownedSkins: ["pink", "blue"], selectedSkin: "blue", mpName: "Latke Legend" }, `${module.exports.query}&party=${code}&with=${hostUid}`, { width: 390, height: 844 }, { settings: { quality: "low" } });
    guests.push(A);
    if (!await A.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "guest joins", 240000)) return t.check("guest: joined", false);
    const guestUid = await A.game(`ctx.party.uid`);
    for (const P of [Hp, A]) await P.game(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ${HD}.reset(), ${HD}.FORCE.holy = false, ${PH}.PX.force.quiet = true, true)`);
    // the host holds the loft
    await g(`(${HD}.coins(1000000), ${PH}.PX.force.board = 0, ${PH}.apply("buy", "resLoft"), true)`);
    t.check("the host owns a loft", await g(`${PH}.kept("resLoft")`));
    const hostUnit = await g(`${PH}.unit("resLoft")`);
    // both to Gelt Street
    for (const P of [Hp, A]) {
      await P.game(`(window.__mhIn = null, ctx.manhattan.debug.go({ x: 30, z: -100, h: Math.PI / 2 }, 0).then(r => (window.__mhIn = r)), true)`);
      if (!await P.until(`window.__mhIn === true`, `${P.label}: in Manhattan`, 150000)) return;
      await P.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await P.until(`ctx.state === "footRun" && !!(ctx.wallst.debug.out.OUT.S)`, `${P.label}: on foot on Gelt Street`, 40000);
    }
    const toDoor = (P, dx) => P.game(`(() => { const D = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "resLoft"), x = D.x + D.fx * 2.0 + D.fz * ${dx}, z = D.z + D.fz * 2.0 - D.fx * ${dx}, h = Math.atan2(-D.fx, -D.fz); const p = ctx.manhattan.toWorld(x, z), F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = h; F.h = h; return true; })()`);
    // the host goes up (her own): the loft, her unit; she publishes that she's home
    await toDoor(Hp, 0);
    await g(`(() => { const D = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "resLoft"); ctx.wallst.debug.out.enterDoor(D); return true; })()`);
    if (!await Hp.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "wallstResLoft"`, "host: up in her loft", 60000)) return;
    t.check(`the host is home: the room's instance is her (${hostUid.slice(0, 6)}…), she publishes it`, await Hp.until(`ctx.highlife.visit.V.inst === ${JSON.stringify(hostUid)} && (ctx.highlife.visit.mine()[0] || "").endsWith(":1")`, "host: home", 10000));
    // the guest at the same door: Benny says who is home
    await toDoor(A, 1.2);
    const seen = await A.until(`ctx.highlife.visit.owners("resLoft").some(o => o.uid === ${JSON.stringify(hostUid)} && o.home)`, "guest: sees the host is home", 20000);
    const who = await A.game(`ctx.highlife.visit.whoIsHome("resLoft")`);
    t.check(`at the door, Benny says who is home: "${who}"`, seen && /is in/.test(who) && who.includes(await A.game(`ctx.highlife.visit.owners("resLoft")[0].unit`)));
    t.check(`…her unit there is the host's (${hostUnit})`, await A.game(`ctx.highlife.visit.owners("resLoft")[0].unit === ${JSON.stringify(hostUnit.slice(0, 18))}`));
    // a refusal first: she rings, the host says not tonight
    await A.game(`(${PH}.PX.force.rows = [1], window.__vwent = 0, ${PH}.door(() => (window.__vwent++), "resLoft"), true)`);    // (a stand-in go: counts if she was let up)
    t.check("the house phone rings upstairs (the host's phone has the rows)", await Hp.until(`(() => { const f = ${PH}.ROOMX.find(f => f.phone); const R = f && f.phone(window.__interiors.room, "resLoft"); return !!(R && R.length === 2 && /Send/.test(R[0].label)); })()`, "host: the ring", 20000));
    t.check(`…the door's hello said it ("${(await A.game(`${PH}.PX.hello`)).slice(0, 60)}")`, /is in/.test(await A.game(`${PH}.PX.hello`)));
    await g(`(${PH}.ROOMX.find(f => f.phone).phone(window.__interiors.room, "resLoft")[1].act(), true)`);
    t.check(`a refusal: Benny says so ("${(await A.game(`${PH}.PX.said`)).slice(0, 50)}…"), nobody goes up`, await A.until(`/not tonight/.test(${PH}.PX.said)`, "guest: refused", 15000) && await A.game(`window.__vwent === 0`));
    // she rings again; the host sends her up (the phone's row — the touch path)
    await A.game(`(() => { ${PH}.PX.force.rows = [1]; const D = ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "resLoft"); ctx.wallst.debug.out.enterDoor(D); return true; })()`);    // (the real door: its man, then the elevator)
    await Hp.until(`(() => { const f = ${PH}.ROOMX.find(f => f.phone); const R = f && f.phone(window.__interiors.room, "resLoft"); return !!(R && R.length); })()`, "host: rung again", 20000);
    await g(`(${PH}.ROOMX.find(f => f.phone).phone(window.__interiors.room, "resLoft")[0].act(), true)`);
    const inG = await A.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "wallstResLoft"`, "guest: up in the host's loft", 60000);
    t.check(`"…says go up": the guest rides into the host's loft as her guest`, inG && await A.game(`!!(${PH}.PX.guest && ${PH}.PX.guest.owner === ${JSON.stringify(hostUid)} && ${VS}.V.inst === ${JSON.stringify(hostUid)})`));
    if (!inG) return;
    // both see each other
    const hs = await Hp.until(`ctx.together.debug.room().mates.some(m => m.uid === ${JSON.stringify(guestUid)} && m.visible)`, "host sees the guest in her loft", 30000);
    const gs = await A.until(`ctx.together.debug.room().mates.some(m => m.uid === ${JSON.stringify(hostUid)} && m.visible)`, "guest sees the host", 30000);
    t.check("in one room: the host sees her guest, the guest sees her host", hs && gs);
    t.check("a private home: neither is in the public room (friends only)", await Hp.game(`ctx.together.publicRoom() === null`) && await A.game(`ctx.together.publicRoom() === null`));
    // the guest's house phone knows she's a guest; she can play the piano and sit
    const gRows = await A.game(`(() => { const rt = window.__interiors.room; return { guest: !!rt.data.guest, phone: !!rt.hots.find(h => h.id === "hlHousePhone") }; })()`);
    t.check("the guest's room knows she's a guest (no sale / lease row on her phone)", gRows.guest && gRows.phone && await A.game(`!${PH}.kept("resLoft")`));
    await A.game(`(() => { const rt = window.__interiors.room; rt.hots.find(h => h.id === "phPiano").action(rt); rt.hots.find(h => h.id === "phSofa").action(rt); return true; })()`);
    t.check("…she plays the piano and sits on the host's sofa", await A.game(`window.__interiors.room.data.played === 1 && !!window.__interiors.room.luluPose`));
    const c0 = await A.game(`${HD}.purse()`);
    // pictures: the host's view + the guest's
    for (const P of [Hp, A]) await P.L(`import("./js/core/dialog.js").then(m => { for (let k = 0; k < 6 && m.isOpen(); k++) { m.dialogFastForward(); m.closeDialog(); } return true; })`);
    await g(`(() => { const r = window.__interiors.room; r.lulu.obj.position.set(0.4, 0, -1.8); r.lulu.obj.rotation.y = -1.0; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = -1.0; return true; })()`);
    await Hp.frames(90); await t.shot("host-sideways");
    await A.frames(60); try { await A.page.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-highlifevisit-guest-upright.png") }); } catch (e) { }
    // she leaves: no one's guest any more; nothing paid either way
    await A.game(`(window.__interiors.room.leave(), true)`);
    await A.until(`ctx.state !== "interior"`, "guest: out", 20000);
    await A.frames(30);      // (🚪 ci/doors: a visitor comes out at that building's door too — still on Gelt Street)
    const vo = await A.game(`(() => { const D = ctx.wallst.debug.out.OUT.S && ctx.wallst.debug.out.OUT.S.doors.find(d => d.id === "resLoft"), p = D && ctx.manhattan.toWorld(D.x, D.z), F = ctx.foot.pos; return { st: ctx.state, town: ctx.town.active && ctx.town.id, d: p && F ? +Math.hypot(p.x - F.x, p.z - F.z).toFixed(1) : -1 }; })()`);
    t.check(`the visitor is back on Gelt Street at the lofts' door (${vo.d} m)`, vo.st === "footRun" && vo.town === "manhattan" && vo.d >= 0 && vo.d < 3.5, JSON.stringify(vo));
    t.check("out again: she's no one's guest; not a coin moved", await A.until(`!${PH}.PX.guest && ctx.highlife.visit.V.inst == null`, "guest: cleared", 8000) && await A.game(`${HD}.purse() === ${c0}`));
    // the invitation: her name left at the door → "Go up" without ringing
    await A.game(`(${VS}.V.ok.set(${JSON.stringify(hostUid)}, { res: "resLoft", until: performance.now() + 60000 }), ${PH}.PX.force.rows = [], true)`);
    const rows = await A.game(`(() => { const out = []; for (const f of ${PH}.EXTRA) out.push(...f("resLoft", () => 0)); return out.filter(r => r.label).map(r => r.label); })()`);
    t.check(`an invitation leaves her name: the door offers "${rows[0] || "?"}"`, rows.some(l => /^Go up to/.test(l)));
  },
};
