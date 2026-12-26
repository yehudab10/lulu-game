// 🧳 GONE, AND VERY HAPPY (features/vanish), played on a phone held upright: the letter, "psst" at the corner, half the money; she tries to be frightening;
// (the room is `vanishroom`'s); the client looks at the very picture; paid; one so-so picture argued about; a no.
const { base, kit } = require("../lib/vanish.js");
module.exports = Object.assign(base("midwood"), {
  name: "vanish",
  async run(t) {
    const K = kit(t, "midwood"), g = t.game, D = "ctx.vanish.debug", coins = () => g(`L3.wallet.coins`), lab = () => g(`${D}.Street.spot.label()`), act = async () => { await g(`(${D}.Street.spot.act(), 1)`); await t.frames(6); }, W = "__lulu3d.ctx.vanish.debug.";
    await K.boot(); await g(`(${D}.reset(), ${D}.F.holy = false, ${D}.F.fast = true, ${D}.F.u = 0.5, ctx.gone.debug.reset(), 1)`); const near = async (p, back = 1.6) => { await K.put(p.x + Math.sin(p.h) * back, p.z + Math.cos(p.h) * back, p.h + Math.PI, 30); await t.until(`!!${W}Street.A.p`, "somebody there", 20000); await t.frames(20); }, err = async w => t.check(`no errors (${w})`, !(await g(`${D}.err()`)), await g(`${D}.err()`));
    // ── the corner ──
    await g(`(${D}.send("hum"), 1)`); t.check("somebody writes", await g(`${D}.LOG.some(l => l.ev === "text" && /couch/.test(l.msg))`)); const c = await g(`${D}.CORNERS[0]`), T0 = await g(`(({ x, z, h }) => ({ x, z, h }))(${D}.CASES.hum.t)`); await near(c); t.check(`"psst" (${await lab()})`, /COLLAR/.test(await lab())); await t.shot("psst"); const c0 = await coins();
    await act(); t.check("what did he do", await K.answer(/What did they DO/)); t.check("she says yes", await K.answer(/take care of it/)); await K.idle(); t.check("half now", (await coins()) - c0 === 90 && await g(`ctx.vanish.job.step === "find"`)); await err("corner");
    // ── frightening ──
    await near(T0, 2.4); t.check(`he's humming on E 8th (${await lab()})`, /FRIGHTEN HERSCHEL/.test(await lab())); await g(`(${D}.F.hold = 0.3, 1)`); await act(); await t.until(`__lulu3d.ctx.dialogOpen`, "excuse me", 8000); await t.frames(30); await t.shot("scare"); for (let i = 0; i < 4; i++) { await K.line(); await t.frames(5); } await g(`(${D}.F.hold = 0.85, 1)`);
    t.check("he's delighted", await K.through(`ctx.vanish.job.step === "scene" && !ctx.dialogOpen && !${D}.V.busy`, 200)); t.check(`it took ${await g(`${D}.S.job.tries`)} tries, the last one almost frightening`, await g(`${D}.S.job.nerve === 1 && ${D}.S.job.tries >= 2`)); await t.frames(20); t.check(`(${await lab()})`, /GO UP/.test(await lab())); await err("scare");
    // ── (the room itself: vanishroom) ──
    const pic = await t.L(`(() => { const c = document.createElement("canvas"); c.width = 400; c.height = 300; const g = c.getContext("2d"); g.fillStyle = "#DCC9A3"; g.fillRect(0, 0, 400, 300); g.fillStyle = "#8E3B46"; g.fillRect(60, 210, 260, 60); return c.toDataURL("image/jpeg", 0.8); })()`);
    await g(`(Object.assign(${D}.S.job, { q: 90, shot: { good: ["chair", "window", "umbrella", "plate"], bad: [], him: false, mid: 0.8 }, photo: ${JSON.stringify(pic)}, item: "A tuba", name: "Ziggy Tropicana", place: "tlv-corn", how: "dream" }), ${D}.Room.away(${D}.S.job, ${D}.CASES.hum), 1)`);
    // ── the client ──
    await near(c); t.check(`(${await lab()})`, /SHOW THE PICTURE/.test(await lab())); const c2 = await coins(); await act(); await K.line(); await t.until(`!!${W}Street.debug.print()`, "the print", 20000); await t.frames(40); await t.shot("show"); await K.line(); await t.frames(60); await t.shot("reaction"); await K.through(`!ctx.vanish.job && !ctx.dialogOpen && !${D}.V.busy`, 200); t.check("the other half", (await coins()) - c2 === 150); t.check("he's asked for once: the next one is somebody else's", await g(`ctx.vanish.done.join() === "hum" && ${D}.R.nextCase(${D}.S.done) === "minutes" && ${D}.S.next > ${D}.S.played`)); await err("client");
    // a picture of a carpet, and a no
    await g(`(${D}.at("ladder", "show", { q: 40, shot: { good: ["chair", "umbrella", "plant"], bad: ["suitcase"], him: false, mid: 0.5 }, photo: ${JSON.stringify(pic)}, place: "jlm-tea" }), 1)`); await near(c); const c3 = await coins(); await act(); t.check("he sees the suitcase; she calls it art", await K.answer(/artistic/)); await K.through(`!ctx.vanish.job && !ctx.dialogOpen && !${D}.V.busy`, 200); t.check("…half", (await coins()) - c3 === 75);
    await g(`(${D}.send("carrot", 0), 1)`); await near(c); await act(); t.check("she can say no", await K.answer(/I don't do that/)); await K.idle(); t.check("…and nobody holds it against her", await g(`!ctx.vanish.offer && !ctx.vanish.job && ${D}.S.next > ${D}.S.played`)); await err("no");
    await t.frames(30); t.check("nothing's left behind", await g(`!${D}.V.busy && !${D}.Street.debug.print() && !document.querySelector("#vanishVf, .vanish-bar")`));
    // arrested while she holds the frightening look: nobody waits for it for ever (the bar stayed on the screen, and nobody in this story spoke to her again)
    await g(`(${D}.F.hold = null, ${D}.at("hum", "find"), 1)`); await near(T0, 2.4); await act(); for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { await K.line(); await t.frames(5); } t.check("(she's holding it)", await t.until(`!!document.querySelector(".vanish-bar") && ${W}V.busy`, "the bar", 8000));
    await g(`(ctx.foot.end("arrest"), 1)`); await t.frames(20); t.check("cut off: no bar, nobody busy", await g(`!${D}.V.busy && !document.querySelector(".vanish-bar")`)); await err("cut off");
  },
});
