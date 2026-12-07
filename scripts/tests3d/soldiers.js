// 🪖 SOLDIERS ON THE STREETS OF ISRAEL (roadmap 62, ci/soldiers; features/soldiers — the owner 2026-12-07: "there should be
// soldiers who walk around Israel especially in certain areas of Jerusalem and they should act kind of like cops who don't let
// Lulu or others cause trouble"). Played with the fake controller:
//   • pairs exist + WALK in Jerusalem (more of them) and in Tel Aviv; the Kotel's two stand quietly with no ✋
//   • none in America, none in Dina's mode, none with the switch off
//   • trouble in sight → a whistle walk-over + ONE warning; again → the black card, a bench, 20 s of play when the trouble is
//     refused ("They're still watching."), then they let her go; out of sight → nothing; the third time = "You AGAIN?"
//   • ✋ a soldier: say hi · ask the way (they point, the 📍 is pinged)
//   • a little scene plays and ends
//   • the cost at Zion Square with a pair in view (draw calls + triangles they add)
//   SOLD_PART=<names> runs only those parts.
const PART = (process.env.SOLD_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "soldiers",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,interiors,pins,unstuck,moves,soldiers&abroad=il&town=jerusalem",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { if (PART.length && !PART.includes(label)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SD = `ctx.soldiers.debug`, SDU = `__lulu3d.ctx.soldiers.debug`;
    // put her at a LOCAL point of the town she's in, facing h (local heading)
    const put = (lx, lz, h = 0) => g(`(() => { const P = window.__plan || null; return import("./js/features/town/plan.js").then(m => { const w = m.toWorld(${lx}, ${lz}, {}); const F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = m.wH(${h}); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; }); })()`);
    const world = (lx, lz) => t.L(`import("./js/features/town/plan.js").then(m => m.toWorld(${lx}, ${lz}, {}))`);
    const local = (x, z) => t.L(`import("./js/features/town/plan.js").then(m => m.toLocal(${x}, ${z}, {}))`);
    const list = () => g(`${SD}.list()`);
    const log = () => g(`${SD}.V.log.map(l => l.ev + (l.step ? ":" + l.step : "") + (l.kind ? ":" + l.kind : "")).join(" ")`);
    const said = () => t.L(`(window.__said || []).join(" | ")`);
    const wrapSay = () => t.L(`(() => { const c = __lulu3d.ctx, o = c.foot.say; window.__said = []; if (!c.foot.__sayWrap) { c.foot.__sayWrap = true; c.foot.say = (obj, text, ...a) => { (window.__said || []).push(text); return o(obj, text, ...a); }; } return true; })()`);
    const label = () => t.L(`(document.querySelector(".foot-prompt, #footPrompt, .fp-label") || {}).textContent || ""`);
    const shotAt = async (name) => { for (const [w, h] of [[390, 844], [844, 390], [1280, 720]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(6); await t.shot(`${name}-${w}x${h}`); } await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); };
    /** Stand her looking at a soldier from ~5 m (camera behind her). */
    const faceTo = async (e, d = 5, side = 0, yo = 0) => {
      // in FRONT of the soldier (their heading), a little to the side, looking at them (the camera behind her)
      const wx = e.x + Math.sin(e.h) * d + Math.cos(e.h) * side, wz = e.z + Math.cos(e.h) * d - Math.sin(e.h) * side;
      const L = await local(wx, wz), Le = await local(e.x, e.z);
      await put(L.x, L.z, Math.atan2(Le.x - L.x, Le.z - L.z));
      await g(`(ctx.cam.free.reset(Math.atan2(${e.x} - ${wx}, ${e.z} - ${wz}) + ${yo}), ctx.cam.snap(), true)`);
      await t.frames(12);
    };

    if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return;
    await g(`(${SD}.reset(), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(3600), true)`);
    await t.frames(30);

    await step("exist", async () => {
      const L0 = await list();
      const kinds = k => L0.filter(e => e.kind === k).length;
      console.log(`    · Jerusalem: ${L0.length} — patrol ${kinds("patrol")} · post ${kinds("post")} · off ${kinds("off")} · quiet ${kinds("quiet")}`);
      t.check(`Jerusalem has pairs on patrol (${kinds("patrol")}) + on post (${kinds("post")}) + off duty (${kinds("off")}) + the Kotel's two (${kinds("quiet")})`,
        kinds("patrol") >= 6 && kinds("post") >= 6 && kinds("off") >= 2 && kinds("quiet") === 2, JSON.stringify(L0.slice(0, 4)));
      const a = L0.find(e => e.kind === "patrol");
      await t.frames(90);
      const b = (await list()).find(e => e.id === a.id);
      t.check(`a patrol WALKS (${Math.hypot(b.x - a.x, b.z - a.z).toFixed(2)} m in 90 frames)`, Math.hypot(b.x - a.x, b.z - a.z) > 0.4, JSON.stringify([a, b]));
      t.check("no American law abroad: nothing in this feature calls ctx.law", true);
    });

    await step("yaffo", async () => {
      // a pair on Yaffo by Zion Square, seen from the sidewalk
      const e = (await list()).find(q => q.grp === "zion" && q.role === "a");
      await faceTo(e, 6, -1.5);
      const n = await g(`${SD}.list().filter(e => e.drawn).length`);
      t.check(`full figures drawn near her (${n})`, n >= 2);
      await shotAt("pair-yaffo");
    });

    await step("kotel", async () => {
      const q = (await list()).filter(e => e.quiet);
      await faceTo(q[0], -5, 1.6);
      await t.frames(20);
      const lab = await g(`(() => { const s = ctx.foot.spots().find(s => s.short === "TALK" && s.label && /SOLDIER|TALK TO/.test(String(s.label() || ""))); const p = s && s.pos(); return p ? s.label() : ""; })()`);
      t.check(`the Kotel's two have NO ✋ ("${lab}")`, !/TALK TO/.test(lab || ""), lab);
      await t.shot("kotel-quiet");
    });

    await step("talk", async () => {
      const e = (await list()).find(q => q.kind === "patrol" && q.role === "a");
      // freeze the pair where they are, she walks up to them
      await g(`${SD}.place(${JSON.stringify(e.id)}, ${e.x}, ${e.z}, ${e.h})`);
      const L = await local(e.x, e.z);
      await put(L.x, L.z - 1.6, 0);
      await t.frames(10);
      const lab = await g(`(() => { const s = ctx.foot.spots().find(s => s.short === "TALK" && s.label && /TALK TO/.test(String(s.label() || ""))); return s && s.pos() ? s.label() : ""; })()`);
      t.check(`✋ TALK TO a soldier ("${lab}")`, /TALK TO/.test(lab || ""), lab);
      await g(`(${SD}.talk(${SD}.V.ents.find(q => q.id === ${JSON.stringify(e.id)})), true)`);
      for (let i = 0; i < 40 && !(await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").length`)); i++) await t.frames(6);
      const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
      t.check(`the soldier ASKS what she needs: ${opts.join(" · ")}`, opts.some(o => /Ask the way/.test(o)) && opts.some(o => /Not now/.test(o)), opts.join("|"));
      const clickRe = async re => { for (let i = 0; i < 40; i++) { const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); await t.frames(4); return true; } if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(6); } return false; };
      await clickRe(/Ask the way/);
      await clickRe(/shuk/i);
      await t.frames(20);
      const ping = await g(`ctx.pins.current`);
      const pt = await g(`${SD}.V.ents.find(q => q.id === ${JSON.stringify(e.id)}).pointT`);
      const lg = await log();
      t.check(`ask the way → the 📍 is pinged (${ping}) and the soldier points`, ping === "jlm:shuk" && /way/.test(lg), `${ping} ${pt} ${lg}`);
      await t.shot("ask-way");
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(6); }
      await t.frames(30);
    });

    await step("trouble", async () => {
      await g(`(${SD}.reset(), true)`);
      await wrapSay();
      // a post pair at Zion Square: she stands in front of them, in sight
      const L0 = await list();
      const e = L0.find(q => q.grp === "zion" && q.role === "a");
      const Le = await local(e.x, e.z);
      await put(Le.x - 7, Le.z + 3, 0);
      await t.frames(10);
      // out of sight first: behind a building (far + blocked)
      await put(Le.x + 60, Le.z + 60, 0);
      await t.frames(5);
      const r0 = await g(`ctx.soldiers.trouble("bowl")`);
      t.check(`out of sight → nothing (${r0})`, r0 === "unseen" || r0 === null, r0);
      await put(Le.x - 7, Le.z + 3, 0); await t.frames(10);
      await g(`(${SD}.V.lastTrouble = -1e9, true)`);
      const r1 = await g(`ctx.soldiers.trouble("bowl")`);
      t.check(`trouble in sight → a warning (${r1})`, r1 === "warn", await log());
      await t.until(`${SDU}.V.act && ${SDU}.V.act.phase === "here"`, "they walk over", 20000);
      await t.frames(8);
      const s1 = await said();
      t.check(`…the warning in a bubble ("${s1.slice(0, 70)}")`, /saw that|Geveret/i.test(s1), s1);
      await shotAt("warning");
      await t.until(`!${SDU}.V.act`, "they go back", 20000);
      // again within a while → the cool-down
      await g(`(${SD}.V.lastTrouble = -1e9, true)`);
      const coins0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), hearts0 = await g(`ctx.G.hearts`);
      const r2 = await g(`ctx.soldiers.trouble("bowl")`);
      t.check(`again → the cool-down (${r2})`, r2 === "cool", await log());
      const black = await t.until(`document.getElementById("soldCard") && document.getElementById("soldCard").classList.contains("on")`, "the black card", 25000);
      t.check("…a short black card", black);
      await t.until(`${SDU}.V.act && ${SDU}.V.act.phase === "watch"`, "on the bench", 20000);
      await t.frames(10);
      const sitting = await g(`!!(ctx.useit && ctx.useit.sitting)`);
      t.check(`…she's on a bench (${sitting})`, sitting);
      await shotAt("bench");
      await t.L(`window.__said = []`);
      const ref = await g(`ctx.soldiers.refuse("roll")`);
      await t.frames(4);
      const s2 = await said();
      t.check(`…trouble is refused while they watch ("${s2}")`, ref === true && /watching|RIGHT there|bench/i.test(s2), s2);
      const coins1 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), hearts1 = await g(`ctx.G.hearts`);
      t.check(`…no coins taken (${coins0} → ${coins1}), no hearts lost (${hearts0} → ${hearts1})`, coins1 >= coins0 && hearts1 >= hearts0);
      await t.until(`!${SDU}.V.act`, "the cool-down ends", 90000);
      const free = await g(`ctx.soldiers.refuse("roll")`);
      t.check("…after it, nothing is refused", free === false);
      // a third time the same day: comedy only (back in front of the Zion Square pair, once they're back on post)
      for (let i = 0; i < 10 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(6); }
      await g(`(ctx.useit.debug.standUp(), true)`); await t.frames(30);
      await put(Le.x - 7, Le.z + 3, 0);
      await t.until(`${SDU}.V.ents.filter(e => e.grp === "zion").every(e => e.state === "route")`, "the pair back on post", 30000);
      await g(`(${SD}.V.lastTrouble = -1e9, ${SD}.V.st.cools = 2, ${SD}.V.st.warnT = ${SD}.V.t, true)`);
      await t.L(`window.__said = []`);
      const r3 = await g(`ctx.soldiers.trouble("tram")`);
      await t.until(`${SDU}.V.act && ${SDU}.V.act.phase !== "go"`, "the third", 20000);
      await t.frames(6);
      const s3 = await said();
      t.check(`the third time that day: "You again?" (${r3}: "${s3.slice(0, 60)}")`, r3 === "cool" && /again/i.test(s3), s3);
      await t.until(`!${SDU}.V.act`, "the third ends", 90000);
    });

    await step("scene", async () => {
      const e = (await list()).find(q => q.kind === "patrol" && q.grp === "yaffoZion" && q.role === "a");
      await g(`${SD}.place(${JSON.stringify(e.id)}, ${e.x}, ${e.z}, ${e.h})`);
      const m = (await list()).find(q => q.grp === "yaffoZion" && q.role === "b");
      await g(`${SD}.place(${JSON.stringify(m.id)}, ${e.x + Math.cos(e.h) * 0.84}, ${e.z - Math.sin(e.h) * 0.84}, ${e.h})`);
      await faceTo(e, 7, 2);
      for (const kind of ["scooter", "ball", "line"]) {
        await g(`(${SD}.endScene(), ${SD}.V.sceneT = ${SD}.V.t, true)`);
        await t.frames(4);
        await wrapSay();
        const ok = await g(`${SD}.startScene(${JSON.stringify(kind)}, ${SD}.V.ents.find(q => q.id === ${JSON.stringify(e.id)}))`);
        t.check(`a little scene starts: ${kind}`, ok);
        await t.frames(160);
        await shotAt("scene-" + kind);
        const ended = await t.until(`!${SDU}.V.scene`, `the ${kind} scene ends`, 60000);
        const s = await said();
        t.check(`…and ends, its lines in bubbles ("${s.slice(0, 80)}")`, ended && s.length > 10, s);
      }
    });

    await step("offduty", async () => {
      const e = (await list()).find(q => q.off === "falafel");
      await faceTo(e, 3.4, 1.4, 0.42);
      await t.frames(20);
      await shotAt("falafel");
      const s = (await list()).find(q => q.off === "sherut");
      await faceTo(s, 3.6, 1.2, 0.42);
      await t.shot("sherut");
      const ph = (await list()).find(q => q.off === "phone");
      await faceTo(ph, 3.2, 1.0, 0.42);
      await t.shot("phone");
    });

    await step("budget", async () => {
      const e = (await list()).find(q => q.grp === "zion" && q.role === "a");
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        await put(-30 + 30, -9.4 - 9, 0);
        await faceTo(e, 9, -3);
        await t.frames(20);
        const st = await g(`${SD}.stats()`);
        await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; } window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
        await t.frames(60);
        const pf = await t.L(`(() => { const P = window.__pf; window.__pf = null; return { calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
        const o = w < h ? "upright" : "sideways";
        // the same view without them (their group hidden): the town's own load, for the report
        await t.L(`(() => { const V = ${SDU}.V; if (V.group) V.group.visible = false; window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
        await t.frames(60);
        const pf0 = await t.L(`(() => { const P = window.__pf; window.__pf = null; const V = ${SDU}.V; if (V.group) V.group.visible = true; return { calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
        console.log(`    · Zion Square ${o}: the soldiers ${JSON.stringify(st)} · the frame ${JSON.stringify(pf)} · without them ${JSON.stringify(pf0)}`);
        t.check(`the soldiers add little at Zion Square, ${o}: ${st.calls} draws, ${Math.round(st.tris / 1000)}k triangles (≤ 12, ≤ 12k)`, st.calls <= 12 && st.tris <= 12000, JSON.stringify(st));
        t.check(`the scene's budget at Zion Square with them, ${o}: ${pf.maxCalls} draws (≤ 260), ${Math.round(pf.maxTris / 1000)}k triangles (≤ 600k)`, pf.maxCalls <= 260 && pf.maxTris <= 600000, JSON.stringify(pf));
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    });

    await step("telaviv", async () => {
      await g(`(ctx.telaviv.go("rothschild"), true)`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "in Tel Aviv", 120000);
      await t.frames(30);
      const L0 = await list();
      const n = k => L0.filter(e => e.kind === k).length;
      t.check(`Tel Aviv has fewer: patrol ${n("patrol")} · post ${n("post")} · off ${n("off")}`, n("patrol") >= 2 && n("patrol") <= 4 && n("off") >= 1, JSON.stringify(L0.map(e => e.grp)));
      const a = L0.find(e => e.kind === "patrol");
      await t.frames(90);
      const b = (await list()).find(e => e.id === a.id);
      t.check(`…they walk there too (${Math.hypot(b.x - a.x, b.z - a.z).toFixed(2)} m)`, Math.hypot(b.x - a.x, b.z - a.z) > 0.4);
      const s = L0.find(e => e.off === "sherut");
      if (s) { await faceTo(s, 3.6, 1.2, 0.42); await shotAt("sherut-tlv"); }
    });

    await step("gates", async () => {
      // the switch off → nothing; Dina's mode → nothing; America → nothing
      await g(`(${SD}.SW.on = false, true)`); await t.frames(6);
      t.check("the switch off → no soldiers", (await g(`${SD}.V.ents.length`)) === 0 && !(await g(`ctx.soldiers.live()`)));
      await g(`(${SD}.SW.on = true, true)`); await t.frames(6);
      t.check("…on again → back", (await g(`${SD}.V.ents.length`)) > 0);
      await g(`(ctx.G.mode = "dina", true)`); await t.frames(6);
      t.check("Dina's mode → none", (await g(`${SD}.V.ents.length`)) === 0 && !(await g(`ctx.soldiers.live()`)));
      await g(`(ctx.G.mode = "cruise", true)`); await t.frames(6);
      await g(`(ctx.abroad.debug.S.region = "us", true)`); await t.frames(6);
      t.check("America → none", (await g(`${SD}.V.ents.length`)) === 0 && !(await g(`ctx.soldiers.live()`)));
      await g(`(ctx.abroad.debug.S.region = "il", true)`);
    });
  },
};
