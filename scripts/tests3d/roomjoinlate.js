// 🚪 SHE IS ALREADY INSIDE WHEN THE GROUP STARTS (ci/bugs-together, 2026-12-25). She sits in the bar, opens a group from there, and her friend comes in by the same
// door: they see each other. (Which copy of a room she is in goes by the door she went in by, and that was only written down while a group was on: they stood in
// one bar and each was alone.) Then into the next group without leaving the room: the same.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 21000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,clothes,together,interiors,homes&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, VP = { width: 480, height: 300 }, LOW = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const save = n => ({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n }), OUT = `["playing","footRun"].includes(ctx.state)`;
module.exports = {
  name: "roomjoinlate", fast: "real", viewport: VP, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(2 * 60000); let B = null; const A = hostPage(t);
    try {
      B = await guestPage(t, "B", save("Babka Baron"), Q, VP, LOW); await B.until(`ctx.state === "title"`, "the title", 90000); const all = [A, B];
      await Promise.all(all.map(async P => { await P.game(`(ctx.state === "title" && L3.startRun({ mode: "cruise", quick: true }), 1)`); await P.until(OUT, "her run", 60000); await P.L(`__lulu3d.ctx.town.load("midwood").then(() => 1)`); await P.game(`(() => { if (ctx.law && ctx.law.hold) ctx.law.hold(9999); if (ctx.foot.active) ctx.foot.end("test"); if (ctx.town.active) ctx.town.leave("reset"); ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 1000), speed: 0 }); L3.setState("playing"); ctx.foot.start("droveOff", { noIntro: true }); return 1; })()`); await P.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "walking in Midwood", 30000); }));
      const door = P => P.game(`(() => { const sp = ctx.town.spot("luluHome"), F = ctx.foot.debug.F; F.pos.set(sp.x, 0, sp.z); F.lulu.obj.position.copy(F.pos); return 1; })()`), go = async P => { await P.game(`(ctx.interiors.bar.enter({ exit: () => { L3.setState("playing"); ctx.foot.start("droveOff", { noIntro: true }); } }), 1)`); await P.until(`ctx.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the bar", 40000); };
      const mate = (P, u) => P.until(`(ctx.together.mates() || []).some(m => m.uid === "${u}")`, "sees the other", 12000);
      await door(A); await door(B); await sleep(500); await go(A); await A.game(`(ctx.party.hostRoam(), 1)`); const on = await A.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "a group, from inside", 40000); t.check("a group opened from inside a room, and she's still in it", on && await A.game(`ctx.state === "interior"`));
      const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`), ub = await B.game(`ctx.party.uid`); await B.game(`(ctx.party.join("${code}", { with: "${ua}" }), 1)`); await B.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "in the group", 40000); await sleep(2500); await B.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on her feet", 30000);
      t.check("the friend is brought to that door", await B.game(`(() => { const sp = ctx.town.spot("luluHome"); return Math.hypot(ctx.foot.pos.x - sp.x, ctx.foot.pos.z - sp.z) < 12; })()`), JSON.stringify(await B.game(`(() => { const sp = ctx.town.spot("luluHome"); return Math.round(Math.hypot(ctx.foot.pos.x - sp.x, ctx.foot.pos.z - sp.z)); })()`)));
      await go(B); t.check("in one bar: each sees the other", (await Promise.all([mate(A, ub), mate(B, ua)])).every(Boolean), JSON.stringify(await Promise.all(all.map(P => P.game(`ctx.party.peer(ctx.party.members().find(u => u !== ctx.party.uid)).x.dr || null`)))));
      await A.game(`(ctx.group.leave(), 1)`); await B.game(`(ctx.group.leave(), 1)`); await sleep(1200); await B.game(`(ctx.party.hostRoam(), 1)`); await B.until(`ctx.party.connected && ctx.party.activity.k === "roam"`, "B's group", 40000); const c2 = await B.game(`ctx.party.code`), u2 = ub; await A.game(`(ctx.party.join("${c2}", { with: "${u2}" }), 1)`); await A.until(`ctx.party.connected && ctx.party.code === "${c2}" && ctx.party.activity.k === "roam"`, "in the next group", 40000);
      t.check("straight into the next group: B, who stayed in the bar, is there with her door", await A.until(`Array.isArray((ctx.party.peer("${ub}") || { x: {} }).x.dr)`, "her door", 15000));
    } catch (e) { t.check("roomjoinlate threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => 0); } relay.kill(); }
  },
};
