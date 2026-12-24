// 🚪 A FINGER CAN GET OUT AGAIN, Jerusalem's street scenes (test waysout checks the source): the sign she holds a ✋ on and her own chair (walking off ends
// them), the snowman's head and Shimon's crates (a button of their own). Upright AND sideways, by a real finger.
module.exports = {
  name: "waysoutjlm", hasTouch: true, viewport: { width: 390, height: 844 }, query: "&enable=town,foot,homes,atmos,ilstreet,interiors,misrad,iltrouble,abroad,jerusalem,perks,phone,pins,law&abroad=il&town=jerusalem&randomCalls=0",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, K = await require("../lib/waysout.js")(t); await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 150000)) return;
    await g(`(ctx.il.IL.force = { day: 2, hour: 12 }, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(1800), 1)`);
    const put = (x, z) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return 1; })()`);

    await put(8, -20); await t.frames(20);
    await K.leaves("holding a sign", () => t.L(`(window.__r = "", import("./js/features/ilstreet/sneak.js").then(m => { m.hold({ label: "Hold to lift it off", x: 8, z: -20, fx: 9.5, fz: -20, secs: 60 }).then(r => window.__r = r); }), 1)`), `!!document.getElementById("ilHold")`, K.walk); t.check("…and it counts as leaving", await t.L(`window.__r === "left"`));

    await K.leaves("the snowman's head", () => g(`(window.__r = 9, (() => { const F = ctx.foot.debug.F.pos, V = F.clone(); V.x += 1.2; ctx.ilstreet.debug.snow.roll({ w: F.clone(), extra: { position: V } }).then(r => window.__r = r); })(), 1)`), `!!document.getElementById("ilHold")`, async n => { const o = await t.L(`(() => { const a = document.querySelector("#ilHold div").getBoundingClientRect(), b = document.getElementById("tx_foot_hand").getBoundingClientRect(); return [a.right, a.bottom, b.x, b.y].map(Math.round); })()`); t.check(`the snowman's head, ${n}: the bar is clear of the ✋`, o[0] <= o[2] || o[1] <= o[3], o.join()); await K.button("the snowman's head", "tx_snowOff", /LEAVE IT/)(n); }); t.check("…and nothing is built", await t.L(`window.__r === -1`));

    const C = "ctx.misrad.debug.CH"; await g(`(() => { ctx.misrad.debug.S.chair = 1; const w = ${C}.local(-6.4, 108.0), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return 1; })()`); await t.frames(40);
    await K.leaves("her chair", () => g(`(${C}.sit(), 1)`), `!!__lulu3d.${C}.seat`, K.walk);
    await K.leaves("her chair by the ✋", () => g(`(${C}.sit(), 1)`), `!!__lulu3d.${C}.seat`, async n => { const b = await K.rect("tx_foot_hand"); t.check(`her chair, ${n}: the ✋ says get up`, !!b && b.top && b.in && /GET UP/.test(b.says), JSON.stringify(b)); if (!b) return; await K.finger("touchStart", [[b.x, b.y]]); await t.frames(3); await K.finger("touchEnd", []); await t.frames(30); });

    const D = "ctx.iltrouble.debug"; await g(`(${D}.S.case = { kind: "bump", what: "a test", who: "nobody", cost: 80, phase: "scrub", left: 4, all: 4 }, 1)`); await t.L(`Promise.all([import("./js/features/iltrouble/go.js"), import("./js/features/iltrouble/scrub.js")]).then(([G]) => { const p = G.spotWorld(), F = __lulu3d.ctx.foot.debug.F; F.pos.set(p.x - p.nx * 0.8, 0, p.z - p.nz * 0.8); F.lulu.obj.position.copy(F.pos); return 1; })`); await t.frames(40);
    await K.leaves("Shimon's crates", () => g(`(${D}.scrub.start(), 1)`), `!!__lulu3d.${D}.scrub.G.sc`, async n => { const h = await K.rect("tx_foot_hand"); t.check(`Shimon's crates, ${n}: the brush can be dipped by a finger`, !!h && h.top && h.in && /DIP/.test(h.says), JSON.stringify(h)); if (h) { await g(`(${D}.scrub.G.sc.wet = 0.1, 1)`); await K.finger("touchStart", [[h.x, h.y]]); await t.frames(3); await K.finger("touchEnd", []); await t.frames(3); t.check(`Shimon's crates, ${n}: …and it is wet again`, await g(`${D}.scrub.G.sc.wet > 0.8`)); await t.frames(20); } await K.button("Shimon's crates", "tx_scrubOff", /LATER/)(n); }); t.check("…and the crates are still owed", await g(`${D}.S.case && ${D}.S.case.left === 4`));
  },
};
