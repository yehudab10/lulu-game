// Story Mode: DOING SOMETHING IS QUICKER THAN DOING NOTHING. (name, chapter, [scenes], facts): each scene twice, once with every hand taken as soon as it's there, once with nobody at the phone; the scene's own seconds, from its first picture to the next scene.
// And nobody at the phone isn't kept waiting for long either: at most `slack` seconds more.
const X = "__lulu3d.ctx.five";
module.exports = (name, ch, scenes, { facts = {}, slack = 26 } = {}) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const C = await import("/3d/js/core/ctx.js"), K = window.__K = { hand: false, t: 0, was: 0, on: false, n: 0 }; C.hook("tick", dt => { const p = document.querySelector("#hud .prompt"), up = p && p.checkVisibility() && +getComputedStyle(p).opacity > 0.5; K.up = up ? K.up + 1 : 0; if (K.hand && K.up > 12 && K.up % 12 === 1) { K.n++; for (const type of ["keydown", "keyup"]) window.dispatchEvent(new KeyboardEvent(type, { code: "KeyE", key: "e", bubbles: true })); } }); });
    for (const id of scenes) {
      const took = {}; for (const who of ["hand", "nobody"]) {
        await t.L(`(() => { __K.hand = ${who === "hand"}; __K.n = 0; ${X}.open = ${ch}; ${X}.begin(${ch}); Object.assign(${X}.facts(), ${JSON.stringify(facts)}); ${X}.play("${id}"); return 1; })()`); if (!await t.until(`${X}.S.beat === "${id}" && /^sm/.test(__lulu3d.state)`, `${id}, ${who}: begins`, 120000)) return;
        const t0 = await t.L(`${X}.S.t`); if (!await t.until(`${X}.S.beat !== "${id}" || __lulu3d.state === "title"`, `${id}, ${who}: ends`, 400000)) return; took[who] = await t.L(`${X}.S.t`) - t0; took[who + "s"] = await t.L("__K.n"); }
      t.check(`${id}: whoever takes the hand is through sooner`, took.hands > 0 && took.hand < took.nobody - 1, JSON.stringify(took)); t.check(`${id}: and nobody at the phone waits much longer`, took.nobody - took.hand < slack, JSON.stringify(took));
    }
  },
});
