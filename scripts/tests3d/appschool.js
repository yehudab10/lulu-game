// 🌱 features/appschool — THE LESSONS, played by thumb on an upright phone the way somebody new would (roadmap 82):
//   • finding it: the Workshop's own page says who teaches this and puts it on her Map; nothing on a phone that hasn't met Mrs. Kern
//   • lesson 1 with wrong turns: the wrong card, the wrong step, her own words, an empty blank, "Take it out" → Put it back
//   • lesson 2: it counts, it forgets, it keeps — for real, in her app's own store
//   • lesson 3: a choice, the mistake Yanky makes and she mends, the app changes its mind
//   • stop anywhere: the phone put away, another app, a RELOAD in the middle — it goes on at the same line
//   • do one again (her own app stays as it was); a lesson whose app she deleted brings its own; a full phone never stops a lesson
//   • not one coin, ever; an old save (no such part, or a broken one) starts clean
module.exports = {
  name: "appschool",
  viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,law,atmos,phone,places,foot,pins,hustle,phonestore,apps,campus,appschool&apps=1&appstier=1&phonestore=1",
  save2d: { totalCoins: 777, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { appschool: { done: 7, at: { les: "gone" }, apps: null } } },
  async run(t) {
    const g = t.game, H = require("../lib/appschool.js")(t);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const text = sel => t.L(`(document.querySelector(${JSON.stringify(sel)}) || {}).textContent || ""`);
    const start = async () => { await t.click(/PLAY/); const ok = await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY"); await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`); return ok; };
    const open = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(3); const ok = await g(`ctx.phone.openPhone("apps")`); await t.frames(4); return ok; };
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), true)`);
    if (!await start()) return;
    const c0 = await coins();

    await step("finding it", async () => {
      const s = await H.S(); t.check("a broken old save starts clean", JSON.stringify([s.done, s.apps, s.at]) === "[{},{},null]", JSON.stringify(s));
      await open();
      t.check("before she has met Mrs. Kern the folder says nothing about lessons", !/Mrs\. Kern/.test(await text("#lpApp")));
      await H.thumb(`#lpApp [data-draft="new"]`);
      t.check("the Workshop's own page does: who teaches it, and where", /Mrs\. Kern, in the greenhouse at Kumquat Park/.test(await text("#lpApp [data-as-map]")));
      await H.thumb("#lpApp [data-as-map]");
      t.check("…a tap puts it on her Map", await g(`ctx.pins.current`) === "hw:campus", String(await g(`ctx.pins.current`)));
      await g(`(ctx.pins.clear("clear"), ctx.appschool.debug.S.met = 1, true)`); await open();
      t.check("once they have met, the lessons are one row in Apps", /Lessons with Mrs\. Kern/.test(await text("#lpApp [data-as-door]")) && await t.L(`document.querySelectorAll("#lpApp [data-as-door]").length`) === 1);
      await H.thumb("#lpApp [data-as-door]");
      t.check("…three lessons, all of them open (no locks), nothing that says how far she is behind", await t.L(`document.querySelectorAll("#lpApp [data-les]").length`) === 3 && !/%|of 3|\/3/.test(await text("#lpApp")));
      t.check("the page fits the phone", await H.fits() === "ok", await H.fits());
    });

    await step("lesson 1, wrong turns", async () => {
      await H.thumb(`#lpApp [data-les="home"]`); await H.go();
      t.check("it starts with an app that already runs, and one thing to do", await H.beat() === "home:press" && /Press it/.test(await H.bar()), await H.bar());
      t.check("the Workshop shows only what she needs (Try and Steps)", await t.L(`[...document.querySelectorAll("#lpApp .pw-tab")].map(b => b.textContent).join()`) === "Try,Steps");
      await H.press(); t.check("nothing happens, and Mrs. Kern says so", /Nothing happened/.test(await H.bar())); await H.go();
      // the wrong card
      await H.thumb(`#lpApp .pw-card.t-see:last-of-type, #lpApp [data-ln="8"]`);
      t.check("the wrong card: she says which one this is, and shows the right one", /That's the “Button” card/.test(await H.bar()), await H.bar()); await H.go();
      t.check("…on its page, an empty blank waiting for words", await t.L(`(document.querySelector('#lpApp input[data-k="a0"]') || {}).placeholder`) === "Your own words");
      t.check("Save is in sight without scrolling, whatever the page holds", await t.L(`(() => { const e = document.querySelector('#lpApp [data-do="save"]'), r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e; })()`));
      t.check("a blank has three ideas to tap, and no “look” or “Pip” in the way", await t.L(`document.querySelectorAll("#lpApp .as-idea").length`) === 3 && await t.L(`document.querySelectorAll("#lpApp [data-sty], #lpApp [data-mode], #lpApp [data-do=copy]").length`) === 0);
      t.check("the card's page fits the phone", await H.fits() === "ok", await H.fits());
      await H.type("a0", "   "); await H.save(); t.check("empty words don't count", await H.beat() === "home:words", await H.beat());
      await H.glow(); await H.type("a0", `Oy "vey" {x} <b>`); await H.save();
      t.check("her own words do, whatever they are", await H.beat() === "home:label" && (await H.src()).includes('text "Oy \\"vey\\" {x} <b>"') && /Oy "vey"/.test(await H.bar()), await H.bar());
      await H.glow(); await H.idea(1);
      t.check("now the button says what she picked", (await H.src()).includes('button "Home, please"'));
      // the wrong step
      await H.glow(); await H.glow(); await H.thumb(`#lpApp [data-add="sound"]`);
      t.check("the wrong step is no disaster: a nice noise", /A nice noise/.test(await H.bar()) && await H.beat() === "home:does", await H.bar());
      await H.go(); await H.glow(); await H.glow(); await H.glow();
      t.check("…then the right one: it will show the way home", (await H.src()).includes('map.ping("home:ima")') && await H.beat() === "home:works", await H.beat());
      await H.go(); await H.press();
      t.check("SHE pressed it, and home is on her Map: her own button did that", await g(`ctx.pins.current`) === "home:ima" && await H.beat() === "home:name", await H.beat());
      // something is taken out that the lesson needs
      await H.go(); const btn = await t.L(`[...document.querySelectorAll("#lpApp .pw-card")].find(b => /^Button/.test(b.textContent)).dataset.ln`);
      await H.thumb(`#lpApp [data-ln="${btn}"]`); await H.thumb(`#lpApp [data-do="remove"]`, { scroll: true }); await H.thumb(`#lpApp [data-do="remove"]`, { scroll: true });
      t.check("she takes the whole button out: it is kept for her", /Something's missing/.test(await H.bar()), await H.bar()); await H.go();
      t.check("…Put it back does", (await H.src()).includes('button "Home, please"') && await H.beat() === "home:name");
      // the phone put away in the middle
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(8);
    });

    await step("a reload in the middle", async () => {
      await t.L(`import("./js/core/save.js").then(m => (m.saveNow ? m.saveNow() : m.saveSoon(), true))`); await t.frames(20);
      await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "title", 60000); if (!await start()) return;
      await open(); t.check("days later her phone says where she was", /Go on: A button that takes you home/.test(await text("#lpApp [data-as-door]")), await text("#lpApp [data-as-door]"));
      await H.thumb("#lpApp [data-as-door]"); await H.thumb(`#lpApp [data-les="home"]`);
      t.check("…and it goes on at the same line, with her own app", await H.beat() === "home:name" && (await H.src()).includes("Oy "), await H.beat());
      if ((await H.nav()).tab !== "steps") await H.go(); await H.glow(); await H.idea();
      t.check("it has a name", (await H.drafts())[0].name === "Lost Again" && await H.beat() === "home:bye"); await H.go();
      t.check("the pot, and Yanky tries it: in her words", /It says “Oy "vey"/.test(await text("#lpApp")) && /Next: It remembers/.test(await text("#lpApp [data-les]")), await text("#lpApp"));
      t.check("that page fits the phone", await H.fits() === "ok", await H.fits());
    });

    await step("lesson 2", async () => {
      await H.thumb(`#lpApp [data-les="remember"]`); await H.go();
      t.check("it goes on with the app she made", (await H.drafts()).length === 1 && await H.beat() === "remember:count");
      await H.go(); await H.glow(); await H.glow(); await H.glow();
      t.check("one step, and the app has a memory: a number that starts at 0", /var count = 0/.test(await H.src()) && await H.beat() === "remember:show", await H.beat());
      t.check("…and she is back at the cards, where the two new ones came in", (await H.nav()).card == null && await t.L(`document.querySelectorAll("#lpApp .pw-card.as-new").length`) === 2, await t.L(`document.querySelectorAll("#lpApp .pw-card.as-new").length`)); await H.glow();
      await H.type("a0", "Oy times"); await H.thumb(`#lpApp [data-put="a0:count"]`); t.check("“+ count” drops the number into her words", /\{count\}/.test(await t.L(`document.querySelector('#lpApp input[data-k="a0"]').value`)));
      await H.idea(0); t.check("…and her words show it", /text "Lost " \.\. count \.\. " times\."/.test(await H.src()) && await H.beat() === "remember:three", await H.src());
      await H.go(); for (let i = 0; i < 3; i++) await H.press();
      t.check("three presses: Lost 3 times", /Lost 3 times\./.test(await text("#pwStage")) && await H.beat() === "remember:forget", await H.beat());
      await H.glow(); t.check("closed and opened again: zero. It forgot, and she sees it forget", /Lost 0 times\./.test(await text("#pwStage")) && /^Zero/.test(await H.bar()), await H.bar());
      await H.go(); await H.glow(); await H.glow(); await H.glow();
      t.check("“Keep it for next time” writes it down and reads it back", /store\.set\("count", count\)/.test(await H.src()) && /on open\n {2}count = store\.get/.test(await H.src()) && await H.beat() === "remember:still");
      await H.go(); await H.press(); await H.press(); await H.glow();
      t.check("now it still knows", /Lost 2 times\./.test(await text("#pwStage")) && await H.beat() === "remember:bye", await text("#pwStage")); await H.go();
      await t.page.waitForTimeout(600); t.check("…it is really kept, beside the save", /"count":2/.test(await t.L(`localStorage.getItem("lulu3dApps") || ""`)));
    });

    await step("lesson 3", async () => {
      await H.thumb(`#lpApp [data-les="choose"]`); await H.go(); await H.go(); await H.glow(); await H.glow(); await H.glow();
      t.check("the If arrives with its question open", await H.beat() === "choose:ask" && /This is the question/.test(await H.bar()), await H.beat()); t.check("the question's page fits the phone", await H.fits() === "ok", await H.fits());
      await H.save(); await H.glow(); await H.idea(0);
      t.check("yes → Buy a map", /if count > 3 then\n {4}text "Buy a map\."/.test(await H.src()) && await H.beat() === "choose:no", await H.beat());
      await H.glow(); await H.idea(0);
      t.check("no → It happens. And then Yanky helped", await H.beat() === "choose:oops" && /Yanky wanted to help/.test(await H.bar()) && /cuont = cuont \+ 1/.test(await H.src()), await H.beat());
      t.check("the app can't run, and says so in plain words", /It can't run yet/.test(await text("#lpApp")) && /Did you mean count\?/.test(await text("#lpApp")), await text("#lpApp"));
      await H.glow(); t.check("“Show me where”: the card itself, and the wrong word", /There is no “cuont”/.test(await H.bar()), await H.bar());
      await H.save(); t.check("saving it as it is mends nothing, and nothing is lost", await H.beat() === "choose:oops" && /The red card/.test(await H.bar()), await H.bar());
      t.check("…and the red card IS red", /255, 218, 214/.test(await t.L(`getComputedStyle(document.querySelector("#lpApp .pw-card.bad")).backgroundColor`))); await H.glow();
      await H.thumb(`#lpApp [data-ch="which:0"]`); await H.save(); t.check("the right word: mended", await H.beat() === "choose:flip" && !/cuont/.test(await H.src()), await H.beat());
      await H.go(); const before = await text("#pwStage"); for (let i = 0; i < 6 && await H.beat() === "choose:flip"; i++) await H.press();
      t.check("she presses until it changes its mind", /It happens\./.test(before) && /Buy a map\./.test(await text("#pwStage")) && await H.beat() === "choose:bye", before + " → " + await text("#pwStage"));
      await H.go(); const s = await H.S(); t.check("three pots", Object.keys(s.done).length === 3 && !s.at && /Buy a map/.test(await text("#lpApp")), JSON.stringify(s));
      t.check("all three on one app that is hers", (await H.drafts()).length === 1);
    });

    await step("again, and a full phone", async () => {
      const mine = await g(`ctx.apps.debug.WS.byId("my.1").src`);
      await g(`(() => { const W = ctx.apps.debug.WS; let n = 0; while (W.create('app "Own ' + n + '"\\nscreen main\\n  text "x"\\nend\\n', "try") && n < 9) n++; return n; })()`);
      await open(); await g(`(ctx.apps.debug.NAV.page = "home", true)`); await open(); await H.thumb("#lpApp [data-as-door]"); await H.thumb(`#lpApp [data-les="home"]`); await H.go();
      t.check("a phone full of her own apps doesn't stop a lesson", await H.beat() === "home:press" && (await H.drafts()).length === 5, await H.beat() + " " + (await H.drafts()).length);
      await H.lesson1(); t.check("lesson 1 again, straight through (thirteen touches, every one of them right there)", await H.beat() === "home:bye", await H.beat()); await H.go();
      t.check("…and the app she had is as she left it", await g(`ctx.apps.debug.WS.byId("my.1").src`) === mine);
      await g(`(() => { const S = ctx.appschool.debug.S; S.done = { home: "x" }; S.apps = { home: "my.999" }; return true; })()`); await g(`(ctx.apps.debug.NAV.page = "home", true)`); await open(); await H.thumb("#lpApp [data-as-door]"); await H.thumb(`#lpApp [data-les="remember"]`); await H.go();
      t.check("the app from last time is gone: the lesson brings its own", /map\.ping/.test(await H.src()) && await H.beat() === "remember:count", await H.src());
      await H.thumb("#lpBackBtn"); await H.thumb("#lpApp [data-as-door]"); await H.thumb("#lpApp [data-stop]", { scroll: true }); t.check("she can stop a lesson and keep the app", !(await H.S()).at && (await H.drafts()).length === 6, String((await H.drafts()).length));
    });
    t.check("every single touch landed on what she could see", !H.miss.length, H.miss.slice(0, 6).join(" | "));
    t.check("not one coin came or went", await coins() === c0);
  },
};
