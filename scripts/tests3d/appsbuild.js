// 📲 features/apps — THE WORKSHOP (roadmap 63, stage 2): she makes an app of her own. Start from nothing or from an
// example, see it run (Try), change it as cards (Steps) or as text (Pip), read the Book; a copy of any app on her phone
// ("Make my own copy"); half-built is fine and says what is wrong; her apps use none of her places, stay on her phone,
// survive a reload, and — like every app — never move a coin. With a finger, the keys and a pad; both ways up.
module.exports = {
  name: "appsbuild",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,phone,places,foot,pins,fuel,cars,carcare,hustle,coach,cameras,cityhall,phonestore,apps&apps=1&appstier=1&phonestore=1",
  save2d: { totalCoins: 777, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, A = `ctx.apps`, D = `ctx.apps.debug`, WS = `ctx.apps.debug.WS`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const q = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.textContent : null; })()`);
    const count = sel => t.L(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
    const clickSel = async sel => { const ok = await t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    const clickText = async (re, scope = "#lpApp") => { const ok = await t.L(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(scope)} + " button")].find(b => ${re}.test(b.textContent.trim())); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    const type = (sel, text) => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.value = ${JSON.stringify(text)}; return true; })()`);
    const cards = () => t.L(`[...document.querySelectorAll("#lpApp .pw-card")].map(b => b.querySelector("i").textContent + ": " + b.querySelector("span").textContent)`);
    const texts = () => t.L(`[...document.querySelectorAll("#paItems .pa-t")].map(e => e.textContent)`);
    const nav = () => g(`(() => { const n = ${D}.NAV; return { page: n.page, tab: n.tab, card: n.card, add: !!n.add, pick: n.pick || null, id: n.id }; })()`);
    const tab = async id => { await clickSel(`#lpApp [data-tab="${id}"]`); return (await nav()).tab === id; };
    const src = () => g(`(${WS}.byId(${D}.NAV.id) || {}).src`);
    const openFolder = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(2); const ok = await g(`ctx.phone.openPhone("apps")`); await t.frames(3); return ok; };
    const home = async () => { for (let i = 0; i < 9 && (await nav()).page !== "home"; i++) { await clickSel("#lpBackBtn"); } return (await nav()).page === "home"; };
    const card = async re => { const ok = await t.L(`(() => { const e = [...document.querySelectorAll("#lpApp .pw-card")].find(b => ${re}.test(b.querySelector("i").textContent + ": " + b.querySelector("span").textContent)); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    const fits = () => t.L(`(() => { const el = document.getElementById("lpApp"); if (!el) return "no app"; const r = el.getBoundingClientRect(); const bad = [...el.querySelectorAll("button, .pa-t, .pa-in, .pw-code, .pw-eg, .pw-lab")].filter(b => { const x = b.getBoundingClientRect(); return x.width > 0 && (x.left < r.left - 1 || x.right > r.right + 1); }); return el.scrollWidth > el.clientWidth + 1 ? "scrolls sideways " + el.scrollWidth + ">" + el.clientWidth : bad.length ? bad.length + " things stick out: " + bad[0].className : "ok"; })()`);

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await t.L(`(localStorage.removeItem("lulu3dAppDrafts"), true)`);
    const c0 = await coins();

    // ── the way in ──
    await step("the way in", async () => {
      await openFolder();
      t.check("the folder has ONE new row under her apps: Make your own app (nothing else new: no clutter)", await count(`#lpApp [data-draft="new"]`) === 1 && await count("#lpApp .pa-app") === 3 && /Make your own app/.test(await q(`#lpApp [data-draft="new"]`) || ""));
      await clickSel(`#lpApp [data-draft="new"]`);
      const rows = await t.L(`[...document.querySelectorAll("#lpApp [data-new]")].map(b => b.querySelector("b").textContent)`);
      t.check("it offers a start from nothing, or from any of Kumquat's nine that already work", (await nav()).page === "new" && rows[0] === "Start from nothing" && rows.length === 10 && rows.includes("Calculator") && rows.includes("Tic-tac-toe"), rows.join(", "));
      t.check("…and says nobody else sees what she makes", /Nobody else sees/.test(await q("#lpApp .pa-t") || ""));
      await clickSel(`#lpApp [data-new="blank"]`);
      const n = await nav(), dr = await g(`${A}.drafts()`);
      t.check("Start from nothing → her first app, already RUNNING (Try): it says Hello and has a button", n.page === "make" && n.tab === "try" && dr.length === 1 && dr[0].ok && (await texts()).join() === "Hello!" && await count("#paItems .pa-btn") === 1, JSON.stringify({ n, dr, texts: await texts() }));
      t.check("it is hers (\"by you\") and uses NONE of her four places", /by you/.test(await q("#lpApp .pa-top") || "") && (await g(`${A}.kept()`)).length === 3 && await g(`${D}.usable(${D}.NAV.id)`));
      t.check("four tabs over the one app: Try · Steps · Pip · Book", (await t.L(`[...document.querySelectorAll("#lpApp .pw-tab")].map(b => b.textContent)`)).join() === "Try,Steps,Pip,Book");
      t.check("it is kept on her phone, beside the save (not in it)", /"my\.1"/.test(await t.L(`localStorage.getItem("lulu3dAppDrafts")`) || "") && !/my\.1|Press me/.test(await t.L(`localStorage.getItem("lulu3dSave") || ""`)));
      await t.shot("try");
    });

    // ── Steps: the app as cards ──
    await step("steps", async () => {
      t.check("Steps opens", await tab("steps"));
      const c = await cards();
      t.check("the app is a stack of cards in plain words: App · Screen · Text · Button · Do", c.join(" | ") === 'App: My App | Screen: main | Text: Hello!, "big" | Button: Press me | Do: sound.play("pick")', c.join(" | "));
      await t.shot("steps");
      await card(/^Text/);
      t.check("a card opens on its blanks: what it says (in plain Words, no quotes to type) and its look as chips", (await nav()).card > 0 && await t.L(`document.querySelector('#lpApp input[data-k="a0"]').value`) === "Hello!" && await t.L(`[...document.querySelectorAll('#lpApp [data-sty].on')].map(b => b.textContent).join()`) === "big" && await q(`#lpApp [data-mode="a0:words"].on`) === "Words");
      await type(`#lpApp input[data-k="a0"]`, `Shalom "Lulu" <b>`);
      await clickSel(`#lpApp [data-sty="a1:good"]`);
      t.check("a chip flips without losing what she typed", await t.L(`document.querySelector('#lpApp input[data-k="a0"]').value`) === `Shalom "Lulu" <b>` && await t.L(`[...document.querySelectorAll('#lpApp [data-sty].on')].map(b => b.textContent).join()`) === "big,good");
      await t.shot("card");
      await clickText(/^Save$/);
      t.check("Save → the card says the new words (quotes and all, written safely into the app's text)", (await nav()).card == null && (await cards())[2] === 'Text: Shalom "Lulu" <b>, "big good"' && (await src()).includes('text "Shalom \\"Lulu\\" <b>", "big good"'), (await cards())[2]);
      await tab("try");
      t.check("…and Try runs the changed app at once (the words shown as words, never as page code)", (await texts()).join() === 'Shalom "Lulu" <b>' && await count("#paItems b") === 0 && await count("#paItems .pa-t.s-good") === 1, (await texts()).join());
      await tab("steps");
      // add a part that fills a variable: the variable comes with it
      await card(/^Text/); await clickText(/^Add a step after it$/);
      const groups = await t.L(`[...document.querySelectorAll("#lpApp .pa-sec")].map(e => e.textContent)`);
      t.check("Add a step → a list to pick from, in three plain groups", (await nav()).add && groups.join("|") === "On the screen|Make it do things|Make it think" && await count("#lpApp [data-add]") >= 24, groups.join("|"));
      await t.shot("add");
      await clickSel(`#lpApp [data-add="input"]`);
      t.check("a Text box arrives WITH its variable, and opens on its blanks", (await nav()).card > 0 && /var words = ""/.test(await src()) && /input words, "Type here"/.test(await src()) && await t.L(`document.querySelector('#lpApp input[data-k="bind"]').value`) === "words");
      await clickText(/^Move up$/);
      t.check("Move up: the card changes places with the one above (and she stays on it)", /input words, "Type here"\n  text "Shalom/.test(await src()) && (await nav()).card > 0 && await t.L(`document.querySelector('#lpApp input[data-k="bind"]').value`) === "words", (await src()).split("\n").slice(6, 10).join(" / "));
      await clickText(/^Move down$/);
      t.check("Move down: back where it was", /text "Shalom[^\n]*\n  input words, "Type here"/.test(await src()));
      await clickText(/^Make a copy$/);
      t.check("Make a copy: a second one right under it", ((await src()).match(/input words, "Type here"/g) || []).length === 2 && (await nav()).card == null);
      await card(/^Text box/);
      await clickText(/^Take it out$/);
      t.check("Take it out asks once more first…", /Really take it out\?/.test(await q(`#lpApp [data-do="remove"]`) || "") && ((await src()).match(/input words/g) || []).length === 2);
      await clickText(/^Really take it out\?$/);
      t.check("…then it is gone (one press never deletes)", ((await src()).match(/input words/g) || []).length === 1 && (await nav()).card == null);
      // inside a button: make it count
      await card(/^Button/); await clickText(/^Add a step inside it$/); await clickSel(`#lpApp [data-add="set"]`);
      t.check("Add a step INSIDE the button: Change a variable (a counter arrives with it)", /var count = 0/.test(await src()) && /button "Press me" do\n    count = count \+ 1\n    sound\.play/.test(await src()), (await src()).split("\n").slice(8, 14).join(" / "));
      await clickSel("#lpBackBtn");
      // Words ⇄ Pip on one blank
      await card(/^Text: Shalom/);
      await clickSel(`#lpApp [data-mode="a0:pip"]`);
      await type(`#lpApp input[data-k="a0"]`, `"Pressed " .. count .. " times"`);
      await clickText(/^Save$/);
      await tab("try"); await clickSel("#paItems .pa-btn"); await clickSel("#paItems .pa-btn");
      t.check("a blank can be Words or Pip: now the text counts her presses, live", (await texts()).join() === "Pressed 2 times", (await texts()).join());
      await clickText(/^Variables$/);
      t.check("Variables shows what the app remembers right now (count = 2)", /count/.test(await q("#lpApp") || "") && (await t.L(`[...document.querySelectorAll("#lpApp .pa-rowd")].map(e => e.textContent)`)).includes("count2"), (await t.L(`[...document.querySelectorAll("#lpApp .pa-rowd")].map(e => e.textContent)`)).join("|"));
      await clickSel("#lpBackBtn");
      await clickText(/^Start again$/);
      t.check("Start again runs it from the top", (await texts()).join() === "Pressed 0 times");
    });

    // ── mistakes are fine, and said in plain words ──
    await step("mistakes", async () => {
      await tab("steps"); await card(/^Text: /);
      const before = await src();
      await type(`#lpApp input[data-k="a0"]`, `"oops" .. (`);
      await clickText(/^Save$/);
      t.check("a blank that makes no sense is NOT saved: the card says so in a sentence and the app is untouched", /That doesn't work yet/.test(await q("#lpApp .pa-err") || "") && await src() === before && (await nav()).card > 0, await q("#lpApp .pa-err"));
      await type(`#lpApp input[data-k="a0"]`, `"Pressed " .. cuont`);
      await clickText(/^Save$/);
      const cs = await cards();
      t.check("a blank that PARSES but isn't right yet IS kept (half-built is normal): the card is flagged, with the reason and a guess", await count("#lpApp .pw-card.bad") === 1 && /Pip doesn't know `cuont`.*Did you mean count\?/.test(await q("#lpApp .pa-err") || ""), `${cs.join(" | ")} :: ${await q("#lpApp .pa-err")}`);
      await tab("try");
      t.check("Try says it can't run yet and why, with the line", /It can't run yet/.test(await q("#lpApp .pa-err") || "") && /Line \d+: Pip doesn't know `cuont`/.test(await q("#lpApp .pa-err") || "") && await count("#paItems") === 0);
      t.check("…and her app's tile on the front page would carry a !", (await g(`${A}.drafts()`))[0].ok === false);
      await clickText(/^Show me where$/);
      t.check("Show me where → straight to that card", (await nav()).tab === "steps" && (await nav()).card > 0 && /This step has a mistake/.test(await q("#lpApp .pa-err") || ""));
      await type(`#lpApp input[data-k="a0"]`, `"Pressed " .. count`);
      await clickText(/^Save$/);
      t.check("fixed → no flag, and it runs again", await count("#lpApp .pw-card.bad") === 0 && (await g(`${A}.drafts()`))[0].ok === true);
    });

    // ── Pip: the same app as text ──
    await step("pip", async () => {
      await tab("pip");
      const text = await t.L(`document.getElementById("pwCode").value`);
      t.check("Pip shows the WHOLE app as text — the same one the cards show", text === await src() && /^app "My App"\nicon "sparkle" "#7A6FD6"/.test(text) && /button "Press me" do/.test(text));
      await t.shot("pip");
      await type("#pwCode", text.replace('button "Press me" do', 'button "Press me", "primary" do').replace("screen main", "-- my first app\nscreen main") + "\n\n\n");
      await clickText(/^Save$/);
      t.check("an edit in the text is saved (tidied: her note kept, the blank lines not)", /-- my first app\nscreen main/.test(await src()) && /button "Press me", "primary" do/.test(await src()) && !/\n\n\n/.test(await src()));
      await tab("steps");
      t.check("…and Steps shows it: a Note card, and the button is primary", (await cards()).some(c => c === "Note: my first app") && (await cards()).some(c => /^Button: Press me, "primary"/.test(c)), (await cards()).join(" | "));
      await tab("pip");
      const good = await src();
      await type("#pwCode", good.replace("screen main", "screen main\n  if count > 3"));
      await clickText(/^Save$/);
      t.check("a mistake in the text: saved as it is (it is HER text), and the line is named in a sentence", /One thing to fix/.test(await q("#lpApp .pa-err") || "") && /Line \d+: /.test(await q("#lpApp .pa-err") || "") && (await g(`${A}.drafts()`))[0].ok === false, await q("#lpApp .pa-err"));
      await tab("steps");
      t.check("Steps can't read a text that doesn't parse: it says so and sends her to Pip (it never guesses)", /Steps can't read this app yet/.test(await q("#lpApp .pa-err") || "") && await count("#lpApp .pw-card") === 0);
      await clickText(/^Fix it in Pip$/);
      await type("#pwCode", good); await clickText(/^Save$/);
      t.check("fixed in Pip → it runs", (await g(`${A}.drafts()`))[0].ok === true && await count("#lpApp .pa-err") === 0);
      // text typed and then a tab pressed is not lost
      await type("#pwCode", good.replace('"Press me"', '"Tap me"')); await tab("try");
      t.check("text she typed is kept when she just switches tab", /button "Tap me"/.test(await src()) && /Tap me/.test(await q("#paItems .pa-btn") || ""));
      const big = await g(`(() => { const d = ctx.apps.debug.WS.byId(ctx.apps.debug.NAV.id); ctx.apps.debug.WS.setSrc(d, 'app "Big"\\nscreen main\\n' + '  text "' + "x".repeat(200) + '"\\n'.repeat(1) + "end\\n" + "-- pad ".repeat(9000), true); return d.src.length; })()`);
      t.check("an app's text stops at twice the size an app may be (a paste can't fill her phone)", big <= 48 * 1024 + 8, String(big));
      await g(`(${WS}.setSrc(${WS}.byId(${D}.NAV.id), ${JSON.stringify(good)}, true), true)`);
    });

    // ── the Book ──
    await step("the book", async () => {
      await tab("book");
      const secs = await t.L(`[...document.querySelectorAll("#lpApp .pa-sec")].map(e => e.textContent)`);
      t.check("the Book: Pip itself, what can stand on a screen, every game fact, and the sums / words / lists library", secs.join("|") === "Pip, the language|On the screen|The game|Sums, words and lists" && await count("#lpApp [data-book]") > 60, `${secs.join("|")} · ${await count("#lpApp [data-book]")} rows`);
      const rows = await g(`${A}.sdk.rows()`), shown = await t.L(`[...document.querySelectorAll("#lpApp [data-book] b")].map(e => e.textContent)`);
      t.check("…it lists EVERY row of the SDK table (it is drawn from the table: it cannot fall behind)", rows.every(r => shown.includes(r + "()")), rows.filter(r => !shown.includes(r + "()")).join());
      await t.L(`(() => { const b = [...document.querySelectorAll("#lpApp [data-book]")].find(x => /world\\.fuel/.test(x.textContent)); b.click(); return true; })()`); await t.frames(2);
      t.check("a row opens: what it gives, that she is asked first, and an example to copy", /Gives: list of/.test(await q("#lpApp") || "") && /for each s in/.test(await q("#lpApp .pw-eg") || "") && await count(`#lpApp [data-do="egcopy"]`) === 1);
      t.check("the tabs stay in view however far a long page is scrolled", await t.L(`(() => { const sc = document.getElementById("lpApp"), tb = document.querySelector("#lpApp .pw-tabs"); sc.scrollTop = 99999; const a = sc.getBoundingClientRect(), b = tb.getBoundingClientRect(); return sc.scrollTop > 500 && b.top >= a.top - 12 && b.bottom <= a.top + 70; })()`));
      t.check("…and no scrolled text peeks out above them", await t.L(`(() => { const sc = document.getElementById("lpApp").getBoundingClientRect(), tb = document.querySelector("#lpApp .pw-tabs"), up = tb.getBoundingClientRect().top - sc.top, sh = getComputedStyle(tb).boxShadow.match(/-?\\d+px/g) || []; return up <= 0 || -parseFloat(sh[1] || 0) >= up; })()`));
      await t.shot("book");
    });

    // ── a copy of an app on her phone ──
    await step("remix", async () => {
      await home();
      await g(`(${D}.NAV.page = "info", ${D}.NAV.id = "k.notes", ${D}.NAV.from = "home", ${D}.NAV.ask = false, ctx.phone._dbg.refresh(), true)`); await t.frames(2);
      t.check("every app's own page offers: Make my own copy to change", await count(`#lpApp [data-do="remix"]`) === 1);
      await clickSel(`#lpApp [data-do="remix"]`);
      const dr = await g(`${A}.drafts()`);
      t.check("→ \"My Notes\", hers, running; Kumquat's Notes is untouched and still on her phone", dr.length === 2 && dr[1].name === "My Notes" && (await nav()).page === "make" && /by you/.test(await q("#lpApp .pa-top") || "") && (await g(`${A}.kept()`)).includes("k.notes") && (await g(`${A}.list()`)).find(a => a.id === "k.notes").by === "Kumquat", JSON.stringify(dr));
      await tab("steps");
      t.check("…and it opens as cards like any other (a real app: two screens, a list, saved notes)", (await cards()).filter(c => /^Screen/.test(c)).length >= 2 && await count("#lpApp .pw-card") > 15, `${await count("#lpApp .pw-card")} cards`);
      await home();
      t.check("the front page: her two apps under \"Made by you\", and a + for the next", /Made by you · 2 of 3/.test(await q("#lpApp") || "") && await count("#lpApp .pa-app[data-draft]") === 3 && await count("#lpApp .pa-app[data-open]") === 3);
      await t.shot("home");
      // an app that asks to see things: her own app is not asked (she wrote it), the switches are still there
      await clickSel(`#lpApp [data-draft="new"]`);
      await t.L(`(() => { const b = [...document.querySelectorAll("#lpApp [data-new]")].find(x => /Pump Finder/.test(x.textContent)); b.click(); return true; })()`); await t.frames(3);
      t.check("a copy of an app that reads her Map runs without the question (her own app), and the i page still has the switch", (await nav()).tab === "try" && await count("#paItems") === 1 && await g(`${D}.granted(${D}.NAV.id, "map")`) === true);
      await clickSel("#paMore");
      t.check("…its page says by you, Change it, and what it can see", /by you/.test(await q("#lpApp .pa-hero") || "") && await count(`#lpApp [data-do="edit"]`) === 1 && await count(`#lpApp [data-perm="map"]`) === 1 && await count(`#lpApp [data-do="drop"]`) === 0);
      await clickSel("#lpBackBtn");
      t.check("Back from there returns to her app", (await nav()).page === "make");
      await home();
      t.check("a Kumquat 7 keeps THREE apps of her own: at three there is no + and a sentence says why (a bigger Kumquat keeps more)", await g(`${WS}.cap()`) === 3 && await count(`#lpApp [data-draft="new"]`) === 0 && /keeps 3 apps of your own.*bigger Kumquat keeps more/.test(await q("#pwFull") || "") && await g(`${WS}.create("app \\"X\\"\\nscreen main\\nend\\n")`) === null, await q("#pwFull"));
      await g(`(${D}.tier_(3), true)`); t.check("…the Ultra keeps 12", await g(`${WS}.cap()`) === 12); await g(`(${D}.tier_(1), true)`);
      await home();
    });

    // ── a reload, and deleting ──
    await step("kept and deleted", async () => {
      const before = await g(`${A}.drafts()`);
      await g(`(${WS}.D.loaded = false, ${WS}.D.list.length = 0, ${WS}.load(), true)`);
      t.check("after a reload her apps are all there, the same", JSON.stringify(await g(`${A}.drafts()`)) === JSON.stringify(before) && before.length === 3);
      await t.L(`(localStorage.setItem("lulu3dAppDrafts", JSON.stringify({ n: "x", list: [{ id: "../evil", src: "app" }, null, 7, { id: "my.9", src: 5 }, { id: "my.7", src: "not an app at all" }, { id: "my.7", src: "twice" }] })), true)`);
      await g(`(${WS}.D.loaded = false, ${WS}.D.list.length = 0, ${WS}.load(), true)`);
      const odd = await g(`${A}.drafts()`);
      t.check("a damaged list never breaks the folder: odd entries are dropped, a text that isn't an app is kept as a draft to fix", odd.length === 1 && odd[0].id === "my.7" && odd[0].ok === false, JSON.stringify(odd));
      await openFolder();
      t.check("…and the front page still draws (its tile carries a !)", await count("#lpApp .pw-bang") === 1 && await count("#lpApp .pa-app[data-open]") === 3);
      await clickSel(`#lpApp [data-draft="my.7"]`);
      t.check("a broken app opens on what to fix, not on a crash", (await nav()).page === "make" && /Steps can't read this app yet|One thing to fix/.test(await q("#lpApp .pa-err") || ""));
      await tab("pip"); await clickText(/^Delete this app$/);
      t.check("Delete asks once more first…", (await g(`${A}.drafts()`)).length === 1 && /Really delete this app\?/.test(await q(`#lpApp [data-do="del"]`) || ""));
      await clickText(/^Really delete this app\?$/);
      t.check("…then it is gone: back on the front page, nothing left of it", (await g(`${A}.drafts()`)).length === 0 && (await nav()).page === "home" && !/my\.7/.test(await t.L(`localStorage.getItem("lulu3dAppDrafts")`) || "") && await count(`#lpApp [data-draft="new"]`) === 1);
    });

    // ── a pad, a ticking app, both ways up ──
    await step("pad and sizes", async () => {
      await clickSel(`#lpApp [data-draft="new"]`);
      await t.L(`(() => { const b = [...document.querySelectorAll("#lpApp [data-new]")].find(x => /Stopwatch/.test(x.textContent)); b.click(); return true; })()`); await t.frames(3);
      await t.L(`(window.__pwBtn = document.querySelector("#paItems .pa-btn"), true)`);
      await clickSel("#paItems .pa-btn");
      const a = (await texts())[0]; let b = a;          // (the stopwatch reads the real clock: give it real time, however fast the machine draws)
      for (let i = 0; i < 20 && b === a; i++) { await t.page.waitForTimeout(150); await g(`(${D}.beat(0.4), true)`); await t.frames(2); b = (await texts())[0]; }
      t.check("an app with a timer TICKS inside Try, in place (the button under her finger stays the same button, the tabs stay put)", a !== b && await t.L(`window.__pwBtn === document.querySelector("#paItems .pa-btn")`) && await count("#lpApp .pw-tab") === 4, `${a} → ${b}`);
      await tab("steps");
      t.check("…and stops ticking the moment she leaves Try", await g(`${D}.beat(0.4)`) === false);
      // the pad: the ring starts on the first card; ✕ opens it; ○ steps back out, one level at a time
      const foc = () => t.L(`(() => { const f = document.querySelector("#lpApp .focus"); return f ? (f.dataset.ln ? "card" : f.dataset.tab ? "tab:" + f.dataset.tab : f.dataset.do || f.className) : null; })()`);
      await t.tap(13); await t.tap(12);
      t.check("a pad's ring starts on the cards (not on the tabs)", await foc() === "card", String(await foc()));
      await t.tap(0); await t.frames(2);
      t.check("✕ opens the card", (await nav()).card > 0);
      await t.tap(1); await t.frames(2);
      t.check("○ goes back to the stack, on the same card", (await nav()).card == null && (await nav()).page === "make" && await foc() === "card");
      await t.tap(1); await t.frames(2);
      t.check("○ again leaves her app for the front page (on its tile)", (await nav()).page === "home" && await t.L(`!!document.querySelector("#lpApp .focus[data-draft]")`));
      for (const [w, h, name] of [[390, 844, "tall"], [844, 390, "wide"]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        await openFolder(); await clickSel(`#lpApp .pa-app[data-draft]:not([data-draft="new"])`);
        const out = [];
        out.push("try " + await fits()); await tab("steps"); out.push("steps " + await fits());
        await card(/^Button/); out.push("card " + await fits()); await t.shot("card-" + name);
        await clickText(/^Add a step inside it$/); out.push("add " + await fits()); await clickSel("#lpBackBtn"); await clickSel("#lpBackBtn");
        await card(/^App/); await clickSel(`#lpApp [data-pick="glyph"]`); out.push("pictures " + await fits()); await t.shot("pictures-" + name); await clickSel("#lpBackBtn"); await clickSel("#lpBackBtn");
        await tab("pip"); out.push("pip " + await fits()); await tab("book"); out.push("book " + await fits());
        t.check(`${w} × ${h}: every Workshop page fits the phone (nothing sticks out, nothing scrolls sideways)`, out.every(x => / ok$/.test(x)), out.join(" · "));
        await home();
      }
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(3);
    });

    // ── the app's own picture, and the box still holds for her own apps ──
    await step("picture and box", async () => {
      await openFolder(); await clickSel(`#lpApp .pa-app[data-draft]:not([data-draft="new"])`); await tab("steps");
      await card(/^App/);
      await type(`#lpApp input[data-k="name"]`, "Lap Timer"); await clickSel(`#lpApp [data-pick="glyph"]`);
      t.check("the app's picture is chosen from the phone's own drawn set (a grid, nothing to type)", (await nav()).pick === "glyph" && await count("#lpApp .pw-ic") > 50);
      await clickSel(`#lpApp [data-icon="car"]`); await clickSel(`#lpApp [data-col="colour:#F26B5B"]`);
      t.check("…and what she typed before choosing is still there", await t.L(`document.querySelector('#lpApp input[data-k="name"]').value`) === "Lap Timer");
      await clickText(/^Save$/);
      t.check("name, picture and colour are saved into the app's first lines", /^app "Lap Timer"\nicon "car" "#F26B5B"/.test(await src()), (await src()).split("\n").slice(0, 2).join(" / "));
      // her own app is boxed like any other: an endless loop is cut off, the game goes on
      const f0 = await g(`ctx.G.frame || 0`);
      await g(`(${WS}.setSrc(${WS}.byId(${D}.NAV.id), 'app "Spin"\\nscreen main\\n  button "Go" do\\n    while true do\\n    end\\n  end\\nend\\n', true), true)`);
      await tab("try"); await clickSel("#paItems .pa-btn");
      t.check("her own app in an endless loop is cut off with a sentence, and the game never stops", /did too much at once/.test(await q("#lpApp .pa-err") || "") && await t.L(`__lulu3d.state`) !== undefined, await q("#lpApp .pa-err"));
      void f0;
      await home();
    });

    // ── off means off; and never a coin ──
    await step("off, and coins", async () => {
      await g(`(${D}.on_(false), true)`);
      t.check("THE SWITCH off → no Apps, no Workshop, no drafts listed", !(await g(`${A}.live()`)) && (await g(`${A}.drafts()`)).length === 0);
      await g(`(${D}.on_(true), true)`);
      const m0 = await g(`ctx.G.mode`); await g(`(ctx.G.mode = "dina", true)`);
      t.check("Dina's mode gets nothing", !(await g(`${A}.live()`)) && (await g(`${A}.drafts()`)).length === 0);
      await g(`(ctx.G.mode = ${JSON.stringify(m0)}, true)`);
      t.check("THE COIN PROOF: making, changing, running and deleting apps moved no coin, and no app text is in either save", await coins() === c0 && !/Press me|Lap Timer|my.d/.test((await t.L(`localStorage.getItem("luluSaveV2") || ""`)) + (await t.L(`localStorage.getItem("lulu3dSave") || ""`))), `${c0} → ${await coins()}`);
      await g(`(ctx.phone.closePhone(), true)`);
    });

    // ── 📲 "Everything moves with a save code": her own apps too (they live beside the save, and were left behind) ──
    await step("a new phone", async () => {
      const app = (n, w) => `app "${n}"\nscreen main\n  text "${w}"\nend\n`, put = (list, n) => t.L(`(localStorage.setItem("lulu3dAppDrafts", ${JSON.stringify(JSON.stringify({ n, list }))}), true)`);
      const mem = o => t.L(`(localStorage.setItem("lulu3dApps", ${JSON.stringify(JSON.stringify(o))}), true)`), has = () => t.L(`localStorage.getItem("lulu3dApps")`);
      const back = async () => { await t.boot(); await t.frames(10); return g(`${WS}.pack().list.map(d => d.id + "=" + (/app "([^"]+)"/.exec(d.src) || [])[1] + "/" + (/text "([^"]+)"/.exec(d.src) || [])[1])`); };
      await put([{ id: "my.1", src: app("Kugel Timer", "old phone"), at: 5000 }, { id: "my.2", src: app("Shared", "newer"), at: 9000 }, { id: "my.3", src: app("Only There", "hello"), at: 5000 }], 4); await mem({ "k.notes": { list: "buy kugel" }, "my.1": { n: 1 } }); await t.boot(); await t.frames(10);
      const code = await t.L(`import("./js/features/meta/screens.js").then(m => m.saveToShortCode())`);
      t.check("the code left no app text in this phone's own save", !/Kugel Timer/.test(await t.L(`localStorage.getItem("lulu3dSave") || ""`)));
      t.check("…and here nothing changes at the next start", (await back()).join() === "my.1=Kugel Timer/old phone,my.2=Shared/newer,my.3=Only There/hello");
      await put([{ id: "my.1", src: app("Mine Here", "new phone"), at: 7000 }, { id: "my.2", src: app("Shared", "older"), at: 1000 }], 3); await mem({ "my.1": { n: 7 }, "k.gas": { a: 2 } }); await t.boot(); await t.frames(10);
      const nav = t.page.waitForNavigation({ timeout: 60000 }).catch(() => null); await t.L(`(import("./js/features/meta/screens.js").then(async m => m.applySave((await m.readCode(${JSON.stringify(code)})).obj)), true)`); await nav;
      const got = await back();
      t.check(`a save code loaded on another phone brings her apps, and loses none that were there (${got.join(", ")})`, got.slice().sort().join() === "my.1=Kugel Timer/old phone,my.2=Shared/newer,my.3=Only There/hello,my.4=Mine Here/new phone");
      const m = JSON.parse(await has()); t.check(`…and what they remember, each to its own (${JSON.stringify(m)})`, m["k.notes"].list === "buy kugel" && m["my.1"].n === 1 && m["my.4"].n === 7 && m["k.gas"].a === 2);
      t.check("…once: the start after that is the same", (await back()).join() === got.join());
    });
  },
};
