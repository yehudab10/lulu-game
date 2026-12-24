// 🎭 THE BANK JOB, PLAYED (part 2): when it goes wrong. Every "caught" has a way on.
//   greedy: a note at the window, the button, three bags, past the policeman → everything on her tail → arrested → nothing, and the court
//   talked out of it: Mrs. Feffer got her forty dollars → "she's with the bank" · given back: no money, no warrant, the bank's a bank again
//   the other robber takes the blame · behind the plant · the wrong shoes · the guard on his wheels, awake and lonely · the back door, at night
const lib = require("../lib/bankplay.js");
module.exports = {
  name: "bankplay2", viewport: { width: 844, height: 390 }, query: "&enable=town,law,heist,foot,interiors",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game, B = lib(t), V = `ctx.heist.debug.play`, p = `${V}.p`, until = (c, l, ms = 60000) => t.until(`(ctx => ${c})(__lulu3d.ctx)`, l, ms), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const row = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    const job = async (force = {}, night = false) => {
      await B.car(); await g(`(${V}.PL.force = Object.assign({ guest: "", comeAt: 1 }, ${JSON.stringify(force)}), ctx.heist.planHeist(ctx.town.id, "classic"), true)`);
      if (!await B.inside(night)) return false; return until(`!!${p}`, "a job", 9000);
    };
    const out = async () => { await until(`!window.__interiors.room.busy`, "free", 9000); await g(`(window.__interiors.room.leave(), true)`); return until(`ctx.state === "footRun"`, "out on the street", 20000); };
    const drop = () => g(`(ctx.heist.debug.J.job = null, ctx.foot.dropChase && ctx.foot.dropChase(), ctx.law.standDown && ctx.law.standDown(), ctx.law.clearHeat && ctx.law.clearHeat(), ctx.law.hold(999), ctx.heist.store.recent.length = 0, true)`);
    await B.run(); await B.town("lakewood"); await g(`(ctx.law.hold(999), ${V}.K.know = {}, true)`);
    // ── 1. talked out of it: Mrs. Feffer ──
    if (!await job()) return; await t.frames(60);
    await g(`(${p}.open = true, ${V}.setBags(${p}, 2), ${p}.left = 1, true)`); await B.use("j_line2"); await B.talk(/forty/); t.check("👵 Mrs. Feffer has her forty dollars", await g(`${p}.vouch === true`));
    await g(`(${V}.press(${p}, [], "teller"), ${p}.since = ${p}.copS, true)`); await until(`${p}.cop`, "👮 he comes in by the door", 9000); await until(`ctx.dialogOpen`, "he comes over and asks", 30000);
    const said = await B.talk(); t.check("she isn't grabbed: he asks", /button|bags/.test(said[0] + said[1]), said[1]);
    t.check("👵 \"She's with the BANK, officer!\"", said.some(x => /with the BANK/.test(x)), said.join(" / ").slice(0, 200)); t.check("…and the bank is calm again, with two bags in her hands", await g(`!${p}.pressed && ${p}.bags === 2 && !!${p}.escort`));
    await out(); t.check("he held the door: nobody's after her", await g(`ctx.heist.job && ctx.heist.job.phase === "quiet" && ctx.heist.job.out.exit === "escort"`)); await drop();
    // ── 2. given back ──
    if (!await job()) return; const c0 = await coins(), w0 = await g(`ctx.law.warrants.length`); await t.frames(60); await B.use("jTeller"); await B.talk(/Slide her a note/); await until(`${p}.bags === 1`, "📝 the note: one bag from the small drawer", 9000);
    await until(`${p}.pressed`, "\"I have to press the button now, sweetie\"", 9000); await g(`(${p}.since = ${p}.copS, true)`); await until(`ctx.dialogOpen`, "the policeman asks", 40000); await B.talk(/Give it back/); await t.frames(10);
    t.check("🙌 given back: no job, no coins, no warrant", await g(`!ctx.heist.job && !${p}`) && await coins() === c0 && await g(`ctx.law.warrants.length`) === w0);
    t.check("…she's still in the bank, and it's a bank again (the teller's window, the vault to look at)", await g(`ctx.state === "interior" && ["teller", "vault", "door"].every(id => window.__interiors.room.hots.some(h => h.id === id)) && !document.querySelector(".bj") && (window.__interiors.room.def.walkSpeed || 3.4) >= 3.4`)); await out(); await drop();
    // ── 3. the other robber ──
    if (!await job({ guest: "robber" })) return; await until(`${p}.came && window.__interiors.room.byId.robber && !window.__interiors.room.byId.robber.walk`, "🍌 another robber walks in", 30000);
    await B.use("jRobber"); await B.talk(/After you|after you/); await until(`${p}.pressed`, "he does his own stick-up: the button", 20000); await g(`(${V}.setBags(${p}, 1), ${p}.since = 99, true)`); await until(`ctx.dialogOpen`, "the policeman", 40000);
    const rows = await B.talk(/With the banana/); t.check("🍌 \"Him. With the banana\" is a row", rows.some(x => /> .*banana/.test(x)), rows.join("/").slice(0, 160)); t.check("…and he gets the blame: she can walk out", await g(`${p}.blamed && !${p}.pressed`));
    await g(`(window.__interiors.room.lulu.obj.position.set(6.6, 0, 3), ${V}.K.know.lakewood.back = 1, true)`); await B.use("jBackDoor"); await until(`ctx.state === "footRun"`, "🚪 out the back", 20000);
    const at = await g(`(() => { const s = ctx.town.spot("bank"), q = ctx.foot.pos; return Math.hypot(q.x - s.x, q.z - s.z); })()`); t.check(`the back door is round the side (${at.toFixed(1)} m from the front)`, at > 6 && at < 20); await t.frames(30); t.check("…and she can stand there", await g(`ctx.state === "footRun" && Math.abs(ctx.foot.pos.y) < 1`)); await drop();
    // ── 4. behind the plant · the shoes · the guard ──
    if (!await job({ shoes: false })) return; await t.frames(60); await B.use("jMop"); await until(`${p}.look === "cleaner"`, "🧹 the cleaner", 9000); await until(`!!${p}.shoe`, "👟 somebody notices the pink shoes", 40000);
    await B.use("j_" + await g(`${p}.shoe`)); await B.talk(); t.check("\"They're non-slip.\"", await g(`${p}.shoe === 0`));
    await B.use("jGuard"); await B.talk(/Wheel him/); await until(`${p}.guard.wall`, "🪑 the guard's chair has wheels", 20000); t.check("he faces the wall", await g(`Math.abs(Math.abs(window.__interiors.room.byId.guard.p.obj.rotation.y) - Math.PI) < 0.1`));
    await g(`(${p}.guard.sleep = 0, true)`); await until(`${p}.guard.up`, "he wakes up", 5000); await until(`${p}.t > (${p}.busy.guard || 0)`, "he finds the room", 40000); await B.use("jGuard"); await B.talk(/knees/); t.check("💂 a lonely man with knees: a friend now", await g(`${p}.guard.friend`));
    await g(`(${V}.press(${p}, [], "line0"), true)`); await t.frames(4); await B.use("jPlant"); t.check("🪴 behind the plant", await g(`!!${p}.hid`)); await g(`(${p}.since = 99, true)`); await until(`${p}.cop && ${p}.cop.ph === "look"`, "he looks around", 20000); await until(`!${p}.pressed`, "nobody, nothing: he gives up", 60000);
    await t.frames(20); await g(`(window.__interiors.room.lulu.obj.position.set(-5, 0, 2.8), window.__interiors.room.luluPose = null, true)`); await t.frames(5); await out(); t.check("nothing taken: no crime, no job", await g(`!ctx.heist.job && !ctx.law.chasing`)); await drop();
    // ── 5. greedy ──
    if (!await job()) return; await t.frames(60); await g(`(${p}.open = true, ${p}.left = 0, ${V}.setBags(${p}, 3), ${V}.press(${p}, []), ${p}.since = 99, true)`); await until(`ctx.dialogOpen`, "the policeman", 40000); await B.talk(/Run for it/);
    await until(`${p}.cop.ph === "chase"`, "🏃 she runs", 5000); await until(`ctx.dialogOpen`, "…with three bags he's the faster one, and asks again (still no sudden end)", 30000); await B.talk(/Run for it/); await out();
    const j = await g(`({ n: ctx.heist.job.stars0, ph: ctx.heist.job.phase, plan: ctx.heist.job.plan.id })`); t.check(`🚨 everything on her tail: ${j.n} stars, the loud take`, j.n >= 4 && j.plan === "loud", JSON.stringify(j));
    await g(`(ctx.law.hold(0), ctx.foot.end("test"), true)`); await t.frames(3); if (await B.state() !== "playing") await g(`(L3.setState("playing"), true)`); await until(`ctx.law.chasing`, "the sirens", 12000); t.check("the chase has the room's stars", await g(`ctx.law.wanted >= 4`));
    const c1 = await coins(); await g(`(ctx.law.arrest(["BANK HEIST (WITH A BANANA)"]), true)`); await until(`!ctx.heist.job`, "🚔 caught", 30000); t.check("nothing for it", await coins() <= c1);
  },
};
