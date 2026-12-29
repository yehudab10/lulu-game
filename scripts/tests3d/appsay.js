// ✍️ features/apps/describe.js — "DESCRIBE IT" (roadmap 63 stage 4, ci/appdescribe): she says what app she wants, a local relay with a PRETEND
// writer (server/appsai-fake.mjs: no model is asked) sends one back, and it runs in her Workshop. By thumb, upright and sideways: the
// notice before the first one, the wait, stop, a phone put away, a reload, "Change it" and back again, a miss, no builds left, an ad for more
// (never a coin), the relay switched off, Dina's mode.
const { spawn } = require("child_process"), path = require("path");
const PORT = 20000 + Math.floor(Math.random() * 20000), URL_ = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`;
let relay = null;
const start = (env = {}) => new Promise((ok, no) => {
  relay = spawn(process.execPath, ["--no-warnings", path.join(__dirname, "..", "..", "server", "local-relay.js")], { env: { ...process.env, PORT: String(PORT), ACCT_FAST: "1", APPSAI: "1", APPSAI_ADS: "1", APPSAI_FAKE: path.join(__dirname, "..", "..", "server", "appsai-fake.mjs"), APPSAI_CFG: '{"free":4,"first":4,"watchMs":0}', ...env }, stdio: ["ignore", "pipe", "pipe"] });
  relay.stdout.on("data", d => { if (/listen/i.test(String(d))) ok(); }); relay.on("error", no); setTimeout(ok, 1500);
  relay.unref(); relay.stdout.unref(); relay.stderr.unref();          // (the test run must be able to end with the relay still up: the exit below stops it)
});
process.on("exit", () => { try { relay && relay.kill(); } catch (e) { } });
module.exports = {
  name: "appsay",
  fast: "real",          // (it waits for a relay)
  prepare: () => start(),
  viewport: { width: 390, height: 844 }, hasTouch: true,
  query: `&enable=town,phone,places,foot,pins,phonestore,apps&apps=1&appstier=1&phonestore=1&mpurl=${encodeURIComponent(URL_)}`,
  save2d: { totalCoins: 777, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    if (!relay) await start();
    const g = t.game, D = `ctx.apps.debug`, AI = `${D}.AI.AI`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const q = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.textContent : null; })()`), body = () => q("#lpApp");
    // where a thumb finds it: [x, y, w, h, still?]. still = nothing it sits in is sliding, and it is really it under the thumb. (Two equal readings
    // 70 ms apart were not enough: on a machine that drew no picture between them the phone was still coming in, and the tap opened the row beside it)
    const rect = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2; let still = true; for (let q = e; q; q = q.parentElement) if (q.getAnimations().some(a => a.playState === "running" && a.effect && a.effect.getComputedTiming().endTime !== Infinity)) still = false; const u = document.elementFromPoint(x, y); return [x, y, b.width, b.height, still && !!u && (u === e || e.contains(u))]; })()`);
    const tap = async sel => { let r = await rect(sel); for (let i = 0; i < 60; i++) { await new Promise(z => setTimeout(z, 70)); const n = await rect(sel), ok = r && n && n[4] && Math.abs(n[0] - r[0]) + Math.abs(n[1] - r[1]) < 0.5; r = n; if (ok || (!n && i > 4)) break; } if (!r) return false;
      await t.page.touchscreen.tap(r[0], r[1]); await t.frames(2); return r[3] >= 34; };
    const nav = () => g(`(() => { const n = ${D}.NAV; return { page: n.page, tab: n.tab, id: n.id }; })()`), wait = async (js, what, ms = 15000) => t.until(js, what, ms);
    const PG = `window.__lulu3d.ctx.apps.debug`, done = `(${PG}.AI.AI.job === null)`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const say = async text => { await t.L(`(() => { const e = document.querySelector("#paSay"); e.value = ${JSON.stringify(text)}; e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`); return tap(`[data-say="go"]`); };
    const fits = () => t.L(`(() => { const el = document.getElementById("lpApp"), r = el.getBoundingClientRect(), bad = [...el.querySelectorAll("button, .pa-t, .pw-say, b, small")].filter(x => { const b = x.getBoundingClientRect(); return b.width && (b.left < r.left - 1 || b.right > r.right + 1 || (x.tagName === "BUTTON" && x.scrollWidth > x.clientWidth + 2)); }); return bad.map(x => x.textContent.slice(0, 30)).join("|"); })()`);
    const upright = async on => { await t.page.setViewportSize(on ? { width: 390, height: 844 } : { width: 844, height: 390 }); await t.frames(3); };
    const openFolder = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(2); const ok = await g(`ctx.phone.openPhone("apps")`); await t.frames(3); return ok; };
    const newPage = async () => { await g(`(${D}.goHome && 0, ${D}.NAV.page = "new", ctx.phone.openPhone("apps"))`); await openFolder(); return (await nav()).page === "new"; };

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), localStorage.removeItem("lulu3dAppSay"), true)`);
    const c0 = await coins();

    await step("the way in", async () => {
      await openFolder(); await wait(`!!${PG}.AI.AI.cfg`, "the relay says it's on");
      await newPage(); t.check("\"Describe it\" stands first on the page, beside a start from nothing", /Describe it/.test(await q(`#lpApp [data-new]`) || "") && !!await q(`[data-new="blank"]`)); await t.shot("new"); t.check("…and fits", !await fits(), await fits());
      await tap(`[data-new="say"]`); await wait(`/username first|personal/.test(document.getElementById("lpApp").textContent)`, "the page"); t.check("no username yet: it says so, plainly", /Pick a username first/.test(await body()));
      const me = await g(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`), P = (p, b) => fetch(HTTP + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json());
      await P("/acct/hello", me); const nm = await P("/acct/name", { ...me, name: "KugelFan" }); t.check("(a username)", nm.ok, JSON.stringify(nm));
      await newPage(); await tap(`[data-new="say"]`); await wait(`!!document.querySelector("#paSay")`, "the box");
      t.check("no disclaimer in the game, one line under the box: nothing personal", /^Don't type anything personal\.$/.test(await q("#paOwn") || "") && !/Anthropic|Claude|computer far/.test(await body()));
      t.check("the iPhone app alone asks once and says who writes it (Apple's 5.1.2)", /Anthropic's Claude/.test(await g(`${PG}.AI.askFirst(true)`)) && await g(`${PG}.AI.askFirst(false)`) === "");
      t.check("the box, three examples to tap, and how many are left", !!await t.L(`!!document.querySelector("#paSay")`) && await t.L(`document.querySelectorAll("[data-eg]").length`) === 3 && /4 tries left today/.test(await q("#paLeft") || ""), await q("#paLeft")); await t.shot("box"); t.check("…and fits", !await fits(), await fits());
    });
    await step("a build", async () => {
      await tap(`[data-eg]`); t.check("an example fills the box", (await t.L(`document.querySelector("#paSay").value`)).length > 10);
      await say("a slow tap counter"); await t.frames(3); t.check("she sees it being written, with a way to stop", /less than a minute/.test(await body()) && !!await q(`[data-say="stop"]`) && !await fits()); await t.shot("wait"); await upright(false); await t.shot("wait-side"); t.check("…sideways too", !await fits(), await fits()); await upright(true);
      await wait(done, "the app"); const n = await nav(); t.check("then it RUNS, right there", n.page === "make" && n.tab === "try" && /Tap me/.test(await q("#paItems") || ""), JSON.stringify(n)); await t.shot("runs");
      await tap("#paItems .pa-btn"); t.check("…and answers her thumb", /^1/.test(await q("#paItems .pa-t") || "")); t.check("marked for the reviewers, and kept", await g(`${D}.WS.list()[0].ai`) === 1 && /"ai":1/.test(await t.L(`localStorage.getItem("lulu3dAppDrafts")`)));
      t.check("what she typed is kept nowhere", !/slow tap/.test(await t.L(`JSON.stringify(localStorage)`)));
      t.check("Steps and Pip as always", await tap(`[data-tab="steps"]`) !== false && /Tap Counter/.test(await body())); await tap(`[data-tab="try"]`);
    });
    await step("change it", async () => {
      const was = await g(`${D}.WS.byId(${D}.NAV.id).src`); await tap(`#lpApp [data-do="say"]`); t.check("\"Change it\" asks what should be different, and says it stays the same app", /Change Tap Counter/.test(await body()) && /stays the same app/.test(await body()) && /different/.test(await t.L(`document.querySelector("#paSay").placeholder`))); await t.shot("change");
      await say("make it pink"); await wait(done, "the change"); t.check("the same app, changed, running", /Tap Counter 2/.test(await q("#lpApp .pa-top") || "") && (await g(`ctx.apps.drafts()`)).length === 1, await q("#lpApp .pa-top")); await t.shot("changed"); t.check("…and fits", !await fits(), await fits());
      await tap(`[data-do="undo"]`); t.check("…and one tap puts it back", await g(`${D}.WS.byId(${D}.NAV.id).src`) === was);
    });
    await step("a miss, a stop, the phone put away", async () => {
      await newPage(); await tap(`[data-new="say"]`); await t.frames(3); await say("bad always"); await wait(done, "the miss"); t.check("one that doesn't work out: an honest line, her sentence still in the box, nothing used", /Say it another way/.test(await body()) && await t.L(`document.querySelector("#paSay").value`) === "bad always" && /2 tries left/.test(await q("#paLeft") || ""), await q("#paLeft")); await t.shot("miss");
      await say("say shit"); await wait(done, "the filter"); t.check("a rude one: a calm line", /keep it clean/.test(await body()));
      await say("a never ending one"); await t.frames(4); await wait(`!!${PG}.AI.AI.job && !!${PG}.AI.AI.job.id`, "it's going"); await tap(`[data-say="stop"]`); t.check("Stop stops it", /Stopped/.test(await body()) && await g(`${AI}.job`) === null);
      await t.frames(20); await say("a slow one"); await wait(`!!${PG}.AI.AI.job && !!${PG}.AI.AI.job.id`, "it's going"); await tap("#lpBackBtn"); t.check("back in the folder: a tile that says Writing", /Writing/.test(await body())); await t.shot("folder-writing"); await g(`(ctx.phone.closePhone(), true)`);
      await wait(done, "with the phone away"); await openFolder(); t.check("the phone was away: the app waits in the folder, marked New", /New/.test(await q(".pw-new") || "") && (await g(`ctx.apps.drafts()`)).length === 2); await t.shot("folder-new"); await tap(`[data-draft="my.2"]`); t.check("…and opens running", /Tap me/.test(await q("#paItems") || "")); await tap("#lpBackBtn"); t.check("…then it isn't new any more", !await q(".pw-new"));
    });
    await step("none left, an ad for more", async () => {
      await newPage(); await tap(`[data-new="say"]`); await t.frames(6); await say("the last one"); await wait(done, "the last one"); await g(`(${D}.NAV.page = "say", ${D}.NAV.id = null, ${D}.AI.open(null), true)`); await openFolder(); await t.frames(6);
      const web = await body(); t.check("the website: when the next ones come, and no ad row at all", /all your tries for today/.test(web) && /4 new ones come at/.test(web) && !/\bad\b/i.test(web) && !await t.L(`!!document.querySelector('script[src*="googlesyndication"]')`), web); await t.shot("none"); t.check("…and fits", !await fits(), await fits());
      await g(`(window.__nat = ctx.native, ctx.native = { active: true }, window.__ads = ctx.ads, ctx.ads = { buildAdState: () => window.__st || "ready", watchForBuild: async tk => { window.__tk = tk; return window.__how; } }, window.__st = "busy", true)`); await openFolder(); t.check("the iPhone app asks before the first one, and OK is remembered", /Anthropic's Claude/.test(await body()) && !await q("#paSay")); await tap(`[data-say="ok"]`); t.check("…asked once", !/Anthropic/.test(await body())); await openFolder();
      t.check("the iPhone app, in the middle of something: finish that first", /Finish what you're doing first/.test(await body()) && !await q(`[data-say="ad"]`)); await g(`(window.__st = "ready", window.__how = "early", true)`); await openFolder(); t.check("a calm moment: one row", /Watch an ad for 5 more tries/.test(await q(`[data-say="ad"]`) || "")); await t.shot("ad");
      await tap(`[data-say="ad"]`); await wait(`!${PG}.AI.AI.ads`, "closed early"); t.check("closed early: nothing, and it says so", /closed it early/.test(await body()) && !await q("#paSay")); await g(`(window.__how = "watched", true)`); await tap(`[data-say="ad"]`); await wait(`!${PG}.AI.AI.ads`, "watched");
      t.check("watched: five more, never a coin", /5 more tries are yours/.test(await body()) && /5 tries left/.test(await q("#paLeft") || "") && /^[0-9a-f]{24}$/.test(await t.L(`window.__tk`)) && await coins() === c0, await body()); await g(`(ctx.native = window.__nat, ctx.ads = window.__ads, true)`);
    });
    await step("any box", async () => {
      const r = await t.L(`(() => { const D = window.__lulu3d.ctx.apps.debug, N = D.NAV, was = [N.page, N.id], out = []; for (const w of [300, 1100]) { const el = document.createElement("div"); el.className = "lphone"; el.style.cssText = "position:fixed;left:0;top:0;height:700px;transform:none;width:" + w + "px"; document.body.appendChild(el); N.page = "say"; N.id = null; D.AI.draw(el); const right = el.getBoundingClientRect().right, bad = [...el.querySelectorAll("button, textarea, p")].filter(x => x.getBoundingClientRect().right > right + 1); out.push([el.querySelectorAll(":scope > .pa").length, !!el.querySelector("#paSay"), bad.length]); el.remove(); } N.page = was[0]; N.id = was[1]; return out; })()`);
      t.check("the page draws into any box, narrow or wide, with no phone round it", r.every(x => x[0] === 1 && x[1] && !x[2]), JSON.stringify(r)); await openFolder();
    });
    await step("full, offline, off, Dina", async () => {
      await newPage(); await upright(false); await t.shot("new-side"); t.check("sideways: the new page fits", !await fits(), await fits()); await upright(true);
      t.check("her phone is full of her own: no more rows, as before", /keeps 3 apps/.test(await body()) || (await g(`ctx.apps.drafts()`)).length < 3);
      relay.kill(); await new Promise(z => setTimeout(z, 300)); await g(`(${D}.WS.open("my.1", "try"), true)`); await openFolder(); await tap(`#lpApp [data-do="say"]`); t.check("(on the change page)", !!await t.L(`!!document.querySelector('#paSay')`), JSON.stringify(await nav()) + await body()); await say("make it blue"); await wait(done, "offline"); t.check("no connection: a calm line, the app untouched", /No connection right now/.test(await body())); await t.shot("offline");
      await start({ APPSAI: "0" }); await say("make it blue"); await wait(done, "off"); t.check("switched off while she was there: a calm way out, and the row is gone", !await q("#paSay") && !await q(`[data-new="say"]`) && await g(`${D}.AI.live()`) === false, await body());
      await g(`(${D}.AI.AI.cfg = { v: 1, free: 4, perAd: 5, wish: 400, ads: {} }, ctx.G && (window.__m = ctx.G.mode, ctx.G.mode = "dina"), true)`); t.check("Dina's mode: nothing", await g(`${D}.AI.live()`) === false && await g(`ctx.apps.live()`) === false); await g(`(ctx.G && (ctx.G.mode = window.__m), true)`);
      t.check("all of it: not one coin moved", await coins() === c0);
    });
  },
};
