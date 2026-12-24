// 💼 THE BIG JOBS ON THE STREET (features/bigjobs), what playing them showed (polish-connect part 16): the pins lead to the right trains, nobody robs her while she's
// being asked or has a line of teachers behind her, the wind is a chase and not seven seconds, the line walks beside her and not in the picture, nobody
// says the same thing twice in a row, and the end of the wedding says what happened.
module.exports = {
  name: "bigjobsway", viewport: { width: 640, height: 360 }, query: "&enable=town,foot,interiors,bigjobs,lulu,pins,phone,connect,talk,coney,manhattan,qtrain,subway", minutes: 3,
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.bigjobs.debug", W = "__lulu3d.", chip = () => t.L(`((document.querySelector(".bj-chip") || {}).dataset || {}).t || ""`);
    const town = async id => { await g(`(ctx.town.load("${id}"), true)`); await t.until(`${W}ctx.town.loaded("${id}")`, id, 90000); await g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await t.until(`${W}ctx.town.active && ${W}ctx.town.id === "${id}" && !${W}ctx.town.transitioning`, "in " + id, 60000); };
    const put = (x, z) => g(`(() => { const P = ctx.town.plan.world(${x}, ${z}), F = ctx.foot.debug.F; F.pos.set(P.x, 0, P.z); F.lulu.obj.position.copy(F.pos); return 1; })()`), foot = () => g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`);
    const pinAt = () => g(`(() => { const p = ctx.pins.target && ctx.pins.target("bigjob:here"); return p && ctx.town.plan.local(p.x, p.z); })()`), near = (p, q) => !!p && Math.hypot(p.x - q[0], p.z - q[1]) < 14;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(${D}.F.holy = false, true)`); await town("midwood"); await foot(); await put(-50, 238.5); await t.frames(10);

    // somebody is calling her: one at a time
    await g(`(${D}.S.played = 5, ${D}.S.next = 0, ${D}.A.force = true, true)`); await t.until(`${W}${D}.A.a && ${W}${D}.A.said`, "somebody calls her", 40000);
    t.check("while she's being asked, nobody else starts anything (a pickpocket did)", await g(`ctx.engaged()`) === "bigjobask", await g(`ctx.engaged()`));
    await g(`(${D}.A.force = false, true)`);

    // the ways there
    await g(`(${D}.take("teachers"), true)`); await t.frames(20); const kh = await pinAt(), Q = await g(`ctx.pins.get("midwood:coneyQ").local`); t.check("the teachers: the pin is the train to Coney, not a shop", near(kh, Q), JSON.stringify([kh, Q]));
    await g(`(${D}.take("pages"), Object.assign(ctx.bigjobs.job, { step: "go", have: [1, 2, 3, 4] }), true)`); await t.frames(20); const mq = await pinAt(), M = await g(`ctx.pins.get("midwood:manhattanQ").local`); t.check("the printer, on foot in Midwood: the train to Manhattan", near(mq, M), JSON.stringify([mq, M]));

    // busy after a step she made, not for having said yes
    await g(`(${D}.take("wedding"), true)`); await put(-300, 0); await t.frames(10); const idle = await g(`ctx.engaged()`); await g(`(ctx.bigjobs.job.got.arms = "hall", true)`); await t.frames(4); const step = await g(`ctx.engaged()`); t.check("said yes: the world goes on; one errand done and on her way to the next: busy", idle === "" && step === "bigjob", `${idle} → ${step}`);
    // the wind
    await g(`(${D}.take("pages"), true)`); await put(-62, 237); await t.until(`${W}${D}.PARTS.pages.W.fly.length === 6`, "six in the wind", 20000); await t.frames(30 * 20); const still = await g(`ctx.bigjobs.job.have.length`); t.check("standing in the wind doesn't write a book: they don't fly into her arms", still <= 2, `${still} in 20 s`);
    t.check("…and there's a way to go to the nearest", await g(`!!${D}.PARTS.pages.W.point`)); await g(`(Object.assign(ctx.bigjobs.job, { have: [1, 2, 3, 4, 5, 6, 7, 8, 9] }), ${D}.PARTS.pages.clear(), true)`); await t.frames(20); t.check("all nine: back to Feivel, nobody's reading the rest", /Feivel/.test(await chip()), await chip());

    // the wedding's line, all four of them with her
    await g(`(${D}.take("wedding"), Object.assign(ctx.bigjobs.job, { got: { hot: "arms", sweet: "car", carry: "car", arms: "hall" } }), true)`); await t.frames(20); t.check("everything she needs, one short line", (await chip()).length < 36 && /kitchen/.test(await chip()), await chip());
    const w = await t.L(`import("./js/features/bigjobs/data.js").then(m => [m.SERVE.end.floor, m.SERVE.end.so])`); t.check("everybody was served, half of it from the floor: not 'some of them ate'", !!w[0] && !/Some of them ate/.test(w[0]));
    const rep = await t.L(`import("./js/features/bigjobs/state.js").then(m => { const a = ["a", "b", "c", "d", "e", "f"]; let bad = 0, p = ""; for (let i = 0; i < 300; i++) { const x = m.pick(a); if (x === p) bad++; p = x; } return bad; })`); t.check("nobody says the same thing twice running", rep === 0, String(rep));

    // Coney: the line
    await g(`(${D}.drop(), true)`); await town("coney"); await foot(); await put(20, 86); await g(`(${D}.take("teachers"), true)`); await t.until(`${W}${D}.PARTS.teachers.W.T.filter(a => a.p).length >= 3`, "teachers about", 40000);
    t.check("all over Coney with a line of teachers she is busy", await g(`ctx.engaged()`) === "bigjob", await g(`ctx.engaged()`));
    const ok = await g(`(() => { const T = ${D}.PARTS.teachers, L = T.W.T.filter(a => a.p && !a.def.place().run).slice(0, 3), m = ctx.foot.pos; for (const a of L) { a.with = true; a.wait = 0; a.itch = 0; a.p.obj.position.set(m.x - 3, 0, m.z - 3); T.W.line.push(a); } return L.length; })()`);
    await g(`(() => { const F = ctx.foot.debug.F, p0 = { x: F.pos.x, z: F.pos.z }; window.__n = 0; const s = () => { if (window.__n++ < 90) { F.pos.x += 0.1; F.lulu.obj.rotation.y = Math.PI / 2; requestAnimationFrame(s); } }; s(); return 1; })()`); await t.frames(200);
    const side = await g(`(() => { const T = ${D}.PARTS.teachers, m = ctx.foot.pos; return T.W.line.slice(0, 3).map(a => +Math.abs(a.p.obj.position.z - m.z).toFixed(2)); })()`); t.check("they walk to the sides of her, not between her and the lens", ok === 3 && side.length === 3 && side.every(x => x > 0.5), JSON.stringify(side));
    t.check("nothing threw", !await g(`${D}.err()`), await g(`${D}.err()`));
  },
};
