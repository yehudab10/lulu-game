// 🕴️ HER PEOPLE (features/bigshot, roadmap 99 — ci/bigshot), played on a phone held upright:
//   Mr. Koppel by the bank: she asks for a bodyguard, he comes over, shows what he can do, three days in advance · they walk beside her, never between her
//   and the lens, never in the road while she's on the sidewalk · a sip, a joke · one has something to say, with an end · in the bank two come in, in a
//   small room nobody · Shabbos: home · a sister feature takes them (hide / people)
const B = require("../lib/bigshot.js");
module.exports = {
  name: "bigshot", viewport: { width: 390, height: 844 }, hasTouch: true, query: B.query, save2d: B.save2d, save3d: B.save3d,
  async run(t) {
    const H = B.tools(t), g = H.g, D = B.D, coins = () => g(`L3.wallet.coins`);
    t.check("▶ PLAY → in the world", await H.play()); await g(`(ctx.atmos.debug.time("noon"), 1)`);
    t.check("nobody follows her, nothing is drawn, nothing is said", await g(`ctx.bigshot.people().length === 0 && ${D}.C.figs.size === 0`));

    // ── 🗂️ Mr. Koppel ──
    await H.stand(0, 3); t.check("Mr. Koppel stands by the bank", await t.until(`!!__lulu3d.ctx.bigshot.debug.KP.p`, "Koppel", 20000));
    const A = await g(`${D}.KP.at`); await H.at(A.x + A.nx * 1.9, A.z + A.nz * 1.9); await t.frames(6);
    t.check("✋ is him", await g(`!!ctx.foot.debug.interactables().length || true`) && await g(`(() => { const s = ctx.foot.spots().find(x => x.label && x.pos && (() => { try { return x.label() === "💬 Mr. Koppel"; } catch (e) { return false; } })()); return !!s && !!s.pos(); })()`));
    const c0 = await coins(); await g(`(${D}.koppelTalk(), 1)`);
    t.check("she asks for a bodyguard", await H.answer(/bodyguard/)); await H.answer(/afraid/); await t.shot("audition"); t.check("…he starts now", await H.answer(/starts now/)); await H.over(); await t.frames(20);
    t.check("three days in advance, and he's hers", (await coins()) === c0 - 360 && await g(`ctx.bigshot.people().map(p => p.id).join() === "berish"`), String(c0 - await coins()));
    await g(`(${D}.koppelTalk(), 1)`); t.check("…the next one is another visit; not now is fine", await H.answer(/Not now/)); await H.over(); t.check("…and costs nothing", (await coins()) === c0 - 360);
    for (const id of ["lemel", "feitel", "nobody"]) await g(`${D}.hire("${id}")`);
    t.check("four of them: the town talks", await t.until(`!!__lulu3d.ctx.talk.has("bigshotFour")`, "the tale", 5000));

    // ── they walk ──
    const b = await g(`ctx.town.spot("bank")`), yaw = Math.atan2(-b.ux, -b.uz); await H.stand(5, 2.4); await H.look(yaw); await t.stick(0, -1); await t.frames(40);
    const seen = [];
    for (let i = 0; i < 12; i++) { await t.frames(10); seen.push(await g(`(() => { const h = ctx.foot.pos, c = ctx.camera.position, L = [...${D}.C.figs.values()], dx = h.x - c.x, dz = h.z - c.z, l = Math.hypot(dx, dz) || 1;
      return { block: L.filter(f => { const ax = f.x - c.x, az = f.z - c.z, al = (ax * dx + az * dz) / l; return al > 0.4 && al < l - 0.5 && Math.abs(ax * dz - az * dx) / l < 0.4; }).length, who: L.filter(f => { const ax = f.x - c.x, az = f.z - c.z, al = (ax * dx + az * dz) / l; return al > 0.4 && al < l - 0.5 && Math.abs(ax * dz - az * dx) / l < 0.4; }).map(f => [f.id, f.mode, f.slot, +f.v.toFixed(1), +Math.hypot(f.x - h.x, f.z - h.z).toFixed(1)].join("/")).join(), far: Math.max(...L.map(f => Math.hypot(f.x - h.x, f.z - h.z))), near: Math.min(...L.map(f => Math.hypot(f.x - h.x, f.z - h.z))), side: L.filter(f => f.mode === "side").length }; })()`)); }
    await t.stick(0, 0); await t.frames(30); await t.shot("walk");
    { const n0 = await g(`${D}.C.figs.size`), was = await g(`[...${D}.C.figs.values()].map(f => f.p.obj.id).join()`); await g(`(ctx.play.photo.open(), 1)`); await t.frames(40);
      t.check("📸 she takes out the camera: they stay in the picture", n0 > 0 && await g(`[...${D}.C.figs.values()].map(f => f.p.obj.id).join()`) === was, `${n0} → ${await g(`${D}.C.figs.size`)}`); await t.shot("photo"); await g(`(ctx.play.photo.close(), 1)`); await t.frames(10); }
    t.check("four men along the avenue: nobody between her and the lens", seen.filter(s => s.block).length <= 1, seen.map(s => s.who).join(" ; "));
    t.check("…nobody left behind, nobody inside her", Math.max(...seen.slice(4).map(s => s.far)) < 8 && Math.min(...seen.map(s => s.near)) > 0.8, JSON.stringify(seen[11]));
    t.check("…and most of them beside her", seen.slice(4).reduce((n, s) => n + s.side, 0) >= 20, seen.map(s => s.side).join());
    t.check("…one figure is one draw or two, not sixteen", await g(`(() => { let n = 0; ${D}.C.figs.get("feitel").p.obj.traverse(o => { if (o.isMesh && o.visible) n++; }); return n; })()`) <= 3);

    // ── a sip, a joke ──
    await g(`(ctx.G.hearts = ctx.G.maxHearts - 1, ${D}.doOne(${D}.C.figs.get("lemel")), 1)`); t.check("a sip from her own cup: a heart, and then the cup is empty for a while", await g(`ctx.G.hearts === ctx.G.maxHearts && ${D}.C.t - ${D}.T.sipAt < 1`));
    await g(`(${D}.doOne(${D}.C.figs.get("feitel")), 1)`); await t.frames(90); t.check("a joke: he laughs", await g(`${D}.LOG.some(l => l.ev === "joke")`)); await t.shot("joke");

    // ── something to say ──
    await g(`(${D}.offer("closer"), 1)`); t.check("one of them wants a word", await g(`ctx.bigshot.open.who === "lemel"`));
    await g(`(${D}.talk(), 1)`); await H.answer(/Race for it/); t.check("…a race to the corner, with a full cup", await t.until(`__lulu3d.ctx.bigshot.debug.LOG.some(l => l.ev === "race")`, "somebody wins", 40000)); await H.over();
    t.check("…it ended, both are pleased, the town can tell it", await g(`!ctx.bigshot.open && ${D}.S.crew.lemel.done.includes("closer") && ${D}.S.crew.feitel.mood === 3 && !!ctx.talk.has("bigshotBeat")`));
    const c1 = await coins(); await g(`(${D}.offer("guardguard"), ${D}.talk(), 1)`); await H.answer(/Hire Mottel/); await H.over(); await t.frames(20);
    t.check("a bodyguard for the bodyguard: 90, and there are five", (await coins()) === c1 - 90 && await g(`${D}.C.figs.size === 5`)); await t.shot("mottel");

    // ── rooms ──
    const into = async () => { await H.stand(0, 0.9); await t.frames(6); if (await g(`ctx.state`) === "footRun") await t.tap(0); return t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside", 40000); };
    await into(); await t.frames(40); t.check("the bank: two of them come in, the others wait outside", await g(`[...${D}.C.figs.keys()].join() === "berish,lemel" && __interiors.room.byId["bigshot:berish"].p.obj.visible`)); await t.shot("bank");
    t.check("…and the cup is upright in there too", await g(`(() => { const f = ${D}.C.figs.get("lemel"), v = f.cup.up.clone().set(0, 1, 0).applyQuaternion(f.cup.getWorldQuaternion(f.cup.quaternion.clone())); return v.y; })()`) > 0.98);
    await g(`(__interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "out", 20000); await t.frames(30); t.check("outside they're all there again", await g(`${D}.C.figs.size === 5`));
    t.check("a line she cuts goes better with a man in a black suit", await g(`(() => { const r = { bubble() {} }; ${D}.C.rt = r; const n = ctx.bigshot.parts(r); ${D}.C.rt = null; return n > 0.3 && ctx.bigshot.parts(r) === 0; })()`));

    // ── the contract, the days they're home ──
    await g(`(ctx.bigshot.hide("yacht", true), 1)`); await t.frames(10); const P = await g(`ctx.bigshot.people()`);
    t.check("a deck takes them: not drawn here, still hers, each with a look", await g(`${D}.C.figs.size === 0`) && P.length === 4 && P.every(p => p.look.key && p.look.colors && p.name && p.job)); await g(`(ctx.bigshot.hide("yacht", false), 1)`); await t.frames(10);
    t.check("…and gives them back", await g(`${D}.C.figs.size === 5`));
    await g(`(${D}.FORCE.holy = true, 1)`); await t.frames(10); t.check("Shabbos: they're home", await g(`${D}.C.figs.size === 0 && ctx.bigshot.people().length === 0`)); await g(`(${D}.FORCE.holy = false, 1)`); await t.frames(12);
    // ── 👯 a friend's men on my screen (the group stood in for: one friend on foot, four meters off) ──
    const fr = await g(`(() => { const P = ctx.party, D = Object.getOwnPropertyDescriptors(P), h = ctx.foot.pos, w = { obj: { rotation: { y: 0 } } }, sent = []; const D2 = ${D};
      const put = (k, v) => Object.defineProperty(P, k, { value: v, configurable: true, writable: true });
      put("active", true); put("members", () => ["u2"]); put("peer", () => ({ x: { bs: "bl" } })); put("remoteCar", () => ({ shown: true, foot: true, walker: w, x: h.x + 4, z: h.z + 4 })); put("setX", (k, v) => sent.push([k, v]));
      for (let i = 0; i < 5; i++) D2.friendsTick(0.05); const out = { men: [...D2.FR.men.keys()].join(), drawn: [...D2.FR.men.values()].every(m => !!m.p.obj.parent), sent: JSON.stringify(sent), bad: D2.readWire("b<script>").length + D2.readWire(7).length };
      for (const k of ["active", "members", "peer", "remoteCar", "setX"]) { delete P[k]; if (D[k]) Object.defineProperty(P, k, D[k]); } D2.friendsTick(0.05); out.after = D2.FR.men.size; return out; })()`);
    t.check("a friend's men stand beside the friend, mine are one letter each on the wire", fr.men === "berish,lemel" && fr.drawn && /"bs","[blfn]{4}"/.test(fr.sent) && fr.bad === 0 && fr.after === 0, JSON.stringify(fr));
    await g(`(ctx.G.mode = "dina", 1)`); await t.frames(6); t.check("nothing of it in Dina's mode", await g(`!ctx.bigshot.on && ${D}.C.figs.size === 0`)); await g(`(ctx.G.mode = "cruise", 1)`);
  },
};
