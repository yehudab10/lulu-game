// 💻 features/computer — MAKING APPS ON THE WIDE SCREEN (roadmap 93 a): the app runs in a phone beside its code and changes the moment she saves; what she is
// typing survives an app that ticks beside it; Steps, Pip, the Book, a mistake, Variables, delete; an app begun on the phone is simply there, also in the middle of a
// sentence that is being written; "Describe it" with a pretend writer: start, put the computer away, find it on the phone with "New"; "Change it", put it back; a reload; no coin.
const { spawn } = require("child_process"), path = require("path"), fs = require("fs");
const PORT = 20000 + Math.floor(Math.random() * 20000), URL_ = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`, SRV = path.join(__dirname, "..", "..", "server");
const GATE = path.join(require("os").tmpdir(), `lulu-gate-${process.pid}-${PORT}`);      // (lib/appsai-gate.mjs: the slow app is written once she is up)
let relay = null;
const start = () => new Promise((ok, no) => {
  relay = spawn(process.execPath, ["--no-warnings", path.join(SRV, "local-relay.js")], { env: { ...process.env, PORT: String(PORT), ACCT_FAST: "1", APPSAI: "1", APPSAI_FAKE: path.join(__dirname, "..", "lib", "appsai-gate.mjs"), APPSAI_GATE: GATE } });
  relay.stdout.on("data", d => { if (/listen/i.test(String(d))) ok(); }); relay.on("error", no); setTimeout(ok, 1500); relay.unref(); relay.stdout.unref(); relay.stderr.unref();
});
process.on("exit", () => { try { relay && relay.kill(); } catch (e) { } try { fs.rmSync(GATE, { force: true }); } catch (e) { } });
module.exports = {
  name: "computermake", fast: "real", prepare: () => start(), viewport: { width: 1280, height: 720 },
  query: `&enable=world,foot,phone,decor,usables,pins,apps,appschool,phonestore,interiors,town,computer&phonestore=1&appstier=1&mpurl=${encodeURIComponent(URL_)}`,
  save2d: { totalCoins: 777, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    if (!relay) await start();
    const H = require("../lib/computer.js")(t), { g, D, step } = H, AI = `window.__lulu3d.ctx.apps.debug.AI.AI`, fit = async nm => { const f = await H.fits(); t.check(`${nm} fits`, f === "ok", f); await t.shot(nm); };
    const val = sel => t.L(`(document.querySelector(${JSON.stringify(sel)}) || {}).value || ""`), tab = id => H.click(`#lcApp [data-tab="${id}"]`), card = async re => { const ok = await t.L(`(() => { const e = [...document.querySelectorAll("#lcApp .pw-card")].find(b => ${re}.test(b.textContent)); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    await t.L(`(localStorage.setItem("lulu3dAppDrafts", JSON.stringify({ n: 2, list: [{ id: "my.1", src: 'app "Begun on the phone"\\nscreen main\\n  text "Half ", "big"\\n  buton "Oops" do\\n  end\\nend\\n', at: 1 }] })), localStorage.removeItem("lulu3dApps"), localStorage.removeItem("lulu3dAppSay"), true)`);
    const me = await g(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`), P = (p, b) => fetch(HTTP + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(r => r.json()); await P("/acct/hello", me); await P("/acct/name", { ...me, name: "KugelFan" });
    if (!await H.play()) return; const c0 = await H.coins();

    await step("an app begun on the phone, with a mistake in it", async () => {
      await g(`ctx.phone.openPhone("apps")`); await t.frames(4); await H.click(`#lpApp [data-draft="my.1"]`); t.check("on the phone: it says something needs fixing, and where", /computer shows you where/.test(await H.text("#lpToast")) && (await H.nav()).page === "home"); await g(`(ctx.phone.closePhone(), true)`); await H.settle();
      if (!await H.enter("luluHome") || !await H.sit()) return; t.check("it is on the computer, nobody moved it", /Begun on the phone/.test(await H.text()));
      await H.click(`#lcApp [data-draft="my.1"]`); t.check("half-built is fine: the phone beside it says what is wrong", /It can't run yet/.test(await H.text(".lc-side")) && /One thing to fix/.test(await H.text("#lcApp")), await H.text(".lc-side")); await fit("mistake");
      await H.click(`#lcApp [data-do="fix"]`); if (await H.n(`#lcApp [data-do="topip"]`)) await H.click(`#lcApp [data-do="topip"]`); t.check("Show me where goes to the text", await H.n("#pwCode") === 1);
      await H.type("#pwCode", (await val("#pwCode")).replace("buton", "button")); await H.click(`#lcApp [data-do="pipsave"]`); t.check("fixed in Pip → it runs beside it at once", /Half/.test(await H.items()) && /Oops/.test(await H.items()), await H.items()); await fit("pip");
      await tab("book"); await H.click(`#lcApp [data-book="3"]`); t.check("the Book beside a running app", await H.n("#lcApp [data-book]") > 20 && /Oops/.test(await H.items())); await fit("book");
    });

    await step("steps, and the app answers at once", async () => {
      await tab("steps"); await card("/^Text/"); await H.type(`#lcApp input[data-k="a0"]`, "Shalom!"); await H.click(`#lcApp [data-do="save"]`); t.check("she saves a word: the phone beside it says it", /Shalom!/.test(await H.items()) && (await H.src()).includes(`"Shalom!"`), await H.items());
      await card("/^Text/"); await H.click(`#lcApp [data-do="after"]`); t.check("the steps she can add", await H.n("#lcApp [data-add]") > 8); await fit("add"); await H.click("#lcApp [data-add]"); await H.click(`#lcApp [data-do="save"]`); t.check("a step more", await H.n("#lcApp .pw-card") >= 5);
      await card("/^App/"); await fit("card"); await H.click("#lcApp [data-pick]"); await H.click(`#lcApp [data-icon="knish"]`); await H.click(`#lcApp [data-do="save"]`); t.check("her picture", /knish/.test(await H.src()));
      await H.click(`#lcApp [data-do="peek"]`); t.check("Variables stand in the phone's place; the code stays", /remembers right now/.test(await H.text(".lc-view")) && await H.n("#lcApp .pw-card") > 3); await H.click(`#lcApp [data-do="unpeek"]`); t.check("…and back", /Shalom!/.test(await H.items()));
    });

    await step("an app that ticks while she types", async () => {
      await H.click(`[data-lc="back"]`); await H.click(`#lcApp [data-draft="new"]`); await fit("new"); await H.click(`#lcApp [data-new="blank"]`); await tab("pip");
      await H.type("#pwCode", `app "Ticker"\nvar n = 0\nevery 0.2 do\n  n = n + 1\nend\nscreen main\n  text "n" .. n\n  if math.floor(n / 2) * 2 == n then\n    text "even"\n  end\nend\n`); await H.click(`#lcApp [data-do="pipsave"]`);
      await t.L(`(() => { const e = document.querySelector("#pwCode"); window.__pw = e; e.focus(); e.value += "-- still typing"; return true; })()`); const a = await H.items(); await t.frames(60); const b = await H.items();
      t.check("it went on ticking (its screen changing shape all the time)", a !== b && /^n\d/.test(b), a + " → " + b); t.check("…and what she was typing is untouched, the cursor still in it", await t.L(`document.querySelector("#pwCode") === window.__pw && /still typing$/.test(window.__pw.value) && document.activeElement === window.__pw`));
      await tab("steps"); t.check("leaving the text keeps it", /still typing/.test(await g(`${D}.WS.byId(${D}.NAV.id).src`)));
      await tab("pip"); await H.click(`#lcApp [data-do="del"]`); await H.click(`#lcApp [data-do="del"]`); t.check("deleted: two presses, back on the desktop", (await H.nav()).page === "home" && (await g(`ctx.apps.drafts()`)).length === 1);
    });

    await step("Describe it", async () => {
      await t.until(`!!${AI}.cfg`, "the relay says it's on", 20000); await t.frames(4); await H.close(); await H.sit(); t.check("it stands first on the desktop", /^Describe it/.test(await H.text("#lcApp .lc-go")), await H.text("#lcApp .lc-go")); await t.shot("desktop");
      await H.click(`#lcApp [data-draft="say"]`); await t.until(`!!document.querySelector("#paSay")`, "the box", 10000); t.check("no disclaimer, one line under the box", /^Don't type anything personal\.$/.test(await H.text("#paOwn")) && !/Anthropic|Claude/.test(await H.text())); await fit("say");
      t.check("no line of text wider than is comfortable", await t.L(`document.querySelector("#paSay").getBoundingClientRect().width`) <= 640);
      await H.type("#paSay", "a very slow tap counter"); await H.click(`[data-say="go"]`); await t.frames(4); t.check("being written", /less than a minute/.test(await H.text())); await fit("wait");
      await H.close(); await g(`ctx.phone.openPhone("apps")`); await t.frames(3); t.check("she got up: her phone shows it is still being written", /Writing…/.test(await H.text("#lpApp"))); fs.writeFileSync(GATE, "");
      await t.until(`${AI}.job === null`, "it is written", 20000); await t.frames(6); t.check("…and there it is, New", /Tap Counter/.test(await H.text("#lpApp")) && await H.n("#lpApp .pw-new") === 1, await H.text("#lpApp"));
      await H.click(`#lpApp [data-draft="my.3"]`); await H.click("#paItems .pa-btn"); t.check("it runs on her phone", (await H.nav()).page === "app" && /^1/.test(await H.items()), await H.items()); await g(`(ctx.phone.closePhone(), true)`); await H.settle();
      await H.sit(); await H.click(`#lcApp [data-draft="my.3"]`); await H.click(`#lcApp .lc-side [data-do="say"]`); await H.type("#paSay", "make it pink"); await H.click(`[data-say="go"]`); await t.until(`${AI}.job === null`, "changed", 20000); await t.frames(4);
      t.check("Change it: the same app, changed, running beside its code", /Tap Counter 2/.test(await H.text("#lcTitle")) && await H.n(".lc-make.both #paItems") === 1); await H.click(`#lcApp [data-do="undo"]`); t.check("…and put back with one touch", !/Tap Counter 2/.test(await H.text("#lcTitle")), await H.text("#lcTitle"));
    });

    await step("a reload", async () => {
      await H.close(); const before = await g(`JSON.stringify(ctx.apps.debug.WS.D.list.map(d => d.src))`); await t.page.reload(); await t.until(`window.__lulu3d && window.__lulu3d.state === "title"`, "the title again", 60000); await H.play(); await H.enter("luluHome"); await H.sit();
      t.check("everything is still there", await g(`JSON.stringify(ctx.apps.debug.WS.D.list.map(d => d.src))`) === before && await H.n(`#lcApp [data-draft^="my."]`) === 2); await H.close();
    });
    t.check("not one coin from making (a first go at sitting down there is like any chair's)", (await H.coins()) - c0 <= 12, String((await H.coins()) - c0));
  },
};
