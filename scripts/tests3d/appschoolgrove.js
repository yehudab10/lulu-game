// 🌱 The lessons beside the two other ways an app can go (roadmap 82 with 63's stages 3 + 4): an app IN THE MIDDLE OF A LESSON is changed by her own hand
// only — it can't be sent to the Grove, and "Describe it" can't touch it, not even with something it was already writing. When the lesson is over (or
// put away) it is an app like any other. The classroom's phone on loan has neither. No relay here: the two switches are held on by hand.
module.exports = {
  name: "appschoolgrove",
  viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,law,atmos,phone,places,foot,pins,hustle,phonestore,apps,campus,appschool&apps=1&appstier=1&phonestore=1&mpurl=ws://127.0.0.1:9",
  save2d: { totalCoins: 777, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { appschool: { met: 1 } } },
  async run(t) {
    const g = t.game, H = require("../lib/appschool.js")(t), D = `ctx.apps.debug`;
    const text = () => t.L(`document.getElementById("lpApp").textContent`), has = sel => t.L(`!!document.querySelector(${JSON.stringify("#lpApp " + sel)})`);
    const open = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(3); await g(`ctx.phone.openPhone("apps")`); await t.frames(4); };
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dApps"), localStorage.removeItem("lulu3dAppSay"), true)`);
    await t.click(/PLAY/); if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    const on = () => t.L(`import("./js/features/apps/grovenet.js").then(N => { N.NET.cfg = { v: 1, pub: 1, ios: 1 }; const A = __lulu3d.ctx.apps.debug.AI.AI; A.cfg = { v: 1, free: 5, perAd: 2, wish: 400, ads: {} }; A.at = Date.now() + 1e9; A.me = { ok: 1, left: 5 }; const P = __lulu3d.ctx.player || (__lulu3d.ctx.player = {}); P.id = P.id || (() => "test"); P.secret = P.secret || (() => "s"); return [N.ready(), N.open(), __lulu3d.ctx.apps.debug.AI.live()].join(); })`);
    t.check("both switches are on for this page", await on() === "true,true,true", await on());

    // — in the middle of a lesson —
    await open(); await H.thumb("#lpApp [data-as-door]"); await H.thumb(`#lpApp [data-les="home"]`); await H.go(); await H.press(); await H.go(); await H.glow(); await H.idea();
    await H.thumb(`#lpApp [data-tab="try"]`); const id = (await H.nav()).id, src = await H.src();
    t.check("in a lesson Try shows the app and the lesson: no Grove, no “Change it”", await has("#pwStage") && !await has(`[data-do="grove"]`) && !await has(`[data-do="say"]`), await text());
    t.check("the game can't be asked to publish it either", await g(`ctx.apps.publish(${JSON.stringify(id)})`) === false);
    await g(`(${D}.GR.openSend(${JSON.stringify(id)}), ${D}.api().refresh({ top: true }), true)`); await t.frames(3);
    t.check("a letter that leads to its “Send it” page leads to the lesson", (await H.nav()).page === "make" && await H.beat() === "home:label", JSON.stringify(await H.nav()));
    await g(`(${D}.AI.open(${D}.WS.byId(${JSON.stringify(id)})), ${D}.api().refresh({ top: true }), true)`); await t.frames(3);
    t.check("“Describe it” sends her back to the lesson too, and doesn't start", (await H.nav()).page === "make" && await t.L(`__lulu3d.ctx.apps.debug.AI.make("make it pink", __lulu3d.ctx.apps.debug.WS.byId(${JSON.stringify(id)}))`) === false && await H.src() === src);
    // something it was already writing for this very app comes in now
    const n = await t.L(`(async () => { const D = __lulu3d.ctx.apps.debug, A = D.AI.AI, real = window.fetch; window.fetch = async (u, o) => (String(u).includes("/appsai/job") ? new Response(JSON.stringify({ ok: 1, st: "done", src: 'app "Pink one"\\nscreen main\\n  text "Pink"\\nend\\n', left: 4 }), { status: 200 }) : String(u).includes("/appsai/") ? new Response(JSON.stringify({ ok: 1, job: "j1", left: 4 }), { status: 200 }) : real(u, o)); const n0 = D.WS.D.list.length; const other = D.WS.add('app "Other"\\nscreen main\\n  text "x"\\nend\\n'); const p = D.AI.make("a pink one", other); D.WS.D.list.splice(D.WS.D.list.indexOf(other), 1); A.job.draft = ${JSON.stringify(id)}; A.job.src = ""; await p; window.fetch = real; return [n0, D.WS.D.list.length, D.WS.D.list.map(d => d.name).join()].join("|"); })()`);
    t.check("…it becomes an app beside hers; the lesson's stays word for word", await g(`${D}.WS.byId(${JSON.stringify(id)}).src`) === src && /^1\|2\|.*Pink one/.test(n), n);

    // — put away: an app like any other —
    await on(); await open(); await g(`(${D}.goHome ? 0 : 0, ${D}.NAV.page = "home", true)`); await open(); t.check("the folder has all of it side by side: hers, the lessons, the Grove", await has("[data-as-door]") && await has("[data-grove]") && await has(`[data-draft="${id}"]`), await text());
    await H.thumb("#lpApp [data-as-door]"); await H.thumb("#lpApp [data-stop]", { scroll: true }); await g(`(${D}.WS.open(${JSON.stringify(id)}, "try"), ${D}.api().refresh({ top: true }), true)`); await t.frames(4);
    t.check("the lesson put away: it can be sent, and changed by a sentence", await has(`[data-do="grove"]`) && await has(`[data-do="say"]`), await text());
    t.check("…and a lesson's app still takes none of her places", await g(`${D}.WS.room()`) === true && await t.L(`JSON.parse(localStorage.getItem("lulu3dAppDrafts")).list.find(d => d.id === ${JSON.stringify(id)}).les`) === "home");

    // — the phone on loan —
    await g(`(${D}.tier_(0), ctx.appschool.debug.S.loan = 1, ${D}.NAV.page = "home", true)`); await on(); await open();
    t.check("the classroom's phone: her apps and the lessons, no Grove, no “Describe it”", await g(`ctx.apps.loan`) && await has("[data-as-door]") && !await has("[data-grove]") && !await g(`ctx.apps.canPublish`) && !await t.L(`__lulu3d.ctx.apps.debug.AI.live()`), await text());
    await g(`(${D}.WS.open(${JSON.stringify(id)}, "try"), ${D}.api().refresh({ top: true }), true)`); await t.frames(4);
    t.check("…nor under one of her apps", await has("#pwStage") && !await has(`[data-do="grove"]`) && !await has(`[data-do="say"]`), await text());
    t.check("every touch landed", !H.miss.length, H.miss.join(" | "));
  },
};
