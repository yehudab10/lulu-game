// 💻 features/computer — THE WIDE SCREEN UNDER A THUMB (roadmap 93 a): an upright phone first (the app live and small above the code, a touch makes it big), the smallest
// phone, held sideways (side by side), a tablet; turned round in the middle of a word. Every touch is a real touch on the thing itself: covered = not touched = red.
module.exports = {
  name: "computertouch", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,phone,decor,usables,pins,apps,appschool,phonestore,interiors,town,computer&phonestore=1&appstier=0",
  save2d: { totalCoins: 777, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const H = require("../lib/computer.js")(t), A = require("../lib/appschool.js")(t, "#lcApp"), { g, D, step } = H, fit = async nm => { const f = await H.fits(); t.check(`${nm} fits`, f === "ok", f); await t.shot(nm); };
    const rect = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), x: r.left, y: r.top, b: r.bottom }; })()`);
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`); if (!await H.play() || !await H.enter("luluHome") || !await H.sit()) return; await t.frames(20);

    await step("upright", async () => {
      const c = await rect("#screenCard"); t.check("the laptop fills the phone from edge to edge", c.w >= 376 && c.h >= 826, JSON.stringify(c)); await fit("up-desktop");
      t.check("Back and Close are under the screen, big enough for a thumb", (await rect(`.lc-deck [data-lc="back"]`)).h >= 44 && (await rect(`.lc-deck [data-lc="close"]`)).y > 700 && (await rect(`.lc-bar [data-lc="back"]`)).h === 0);
      await A.thumb(`#lcApp [data-draft="new"]`); await fit("up-new"); await A.thumb(`#lcApp [data-new="4"]`, { scroll: true });
      t.check("her app opens BIG, as on a phone, and answers", await H.n(".lc-make.big #paItems") === 1 && (await rect(".lc-ph")).w > 330); await fit("up-app"); await A.thumb("#paItems .pa-btn"); await t.frames(20); t.check("the stopwatch runs", !/^0:00\.0/.test(await H.items()), await H.items());
      await A.thumb(`#lcApp [data-tab="steps"]`); const p = await rect(".lc-crop"), k = await rect(".lc-code"); t.check("on Steps she sees both: the app small on top, the code the full width under it", await H.n(".lc-make.mini #paItems") === 1 && p.h > 90 && p.b <= k.y + 1 && k.w >= 330 && k.h > 380, JSON.stringify([p, k]));
      const a = await H.items(); await t.frames(20); t.check("…and it is alive in there", a !== await H.items()); t.check("the cards are as big as on the phone", (await rect("#lcApp .pw-card")).h >= 40); await fit("up-steps");
      t.check("the small one is a picture, not twenty tiny buttons", await t.L(`!!document.querySelector(".lc-ph[inert]")`)); await A.thumb(".lc-grow"); t.check("a touch on it makes it big", await H.n(".lc-make.big") === 1);
      await A.thumb(`#lcApp [data-tab="steps"]`); await A.thumb("#lcApp .pw-card.t-keep"); await A.thumb(`#lcApp [data-do="save"]`, { scroll: true }); t.check("a card, Save, back to the list", (await H.nav()).card == null && await H.n("#lcApp .pw-card") > 5);
      await A.thumb(`#lcApp [data-tab="pip"]`); await fit("up-pip"); await A.thumb(`#lcApp [data-tab="book"]`); await fit("up-book");
    });
    await step("the smallest phone", async () => { await H.size(320, 568); await fit("se-book"); await A.thumb(`#lcApp [data-tab="steps"]`); const k = await rect(".lc-code"); t.check("the code still has more than half of it", k.h > 260, JSON.stringify(k)); await fit("se-steps"); await A.thumb(`#lcApp [data-tab="try"]`); await fit("se-app"); });
    await step("turned round", async () => {
      await H.size(390, 844); await A.thumb(`#lcApp [data-tab="pip"]`); await t.L(`(() => { const e = document.querySelector("#pwCode"); e.focus(); e.value = e.value.replace('"My Stopwatch"', '"Half a word'); return true; })()`); await H.size(844, 390); await t.until(`!!document.querySelector(".lc-make.both")`, "laid out again", 5000);
      t.check("sideways: side by side, and the half word she was typing is kept", /Half a word/.test(await t.L(`document.querySelector("#pwCode").value`)) && await H.n(".lc-make.both") === 1, await H.src());
      await t.L(`(() => { const e = document.querySelector("#pwCode"); e.value = e.value.replace('"Half a word', '"Whole word"'); return true; })()`); await A.thumb(`#lcApp [data-do="pipsave"]`, { scroll: true }); t.check("finished sideways: it runs again", /Whole word/.test(await H.text("#lcApp .pa-top"))); await fit("side-pip");
      const c = await rect(".lc-code"), p = await rect(".lc-ph"); t.check("the code has the bigger half, the phone is wide enough to use", c.w > p.w && p.w >= 250 && c.h > 250, JSON.stringify([c, p])); await A.thumb(".lc-view .pa-btn"); await A.thumb(`.lc-side [data-do="restart"]`); await A.thumb(`#lcApp [data-tab="steps"]`); await fit("side-steps");
      await H.size(667, 375); await fit("side-small"); await H.size(820, 1180); await fit("tablet"); t.check("a tablet held upright has room for both", await H.n(".lc-make.both") === 1); await H.size(390, 844);
    });
    await step("Back, Close", async () => { await A.thumb(`.lc-deck [data-lc="back"]`); t.check("Back: the desktop", (await H.nav()).page === "home"); await H.size(844, 390); await fit("side-desktop"); await A.thumb(`.lc-bar [data-lc="close"]`); await t.frames(12); t.check("Close: she is up", !await H.isOpen() && !await g(`ctx.paused`)); });
    t.check("every touch landed on what she could see", !A.miss.length, A.miss.slice(0, 6).join(" | "));
  },
};
