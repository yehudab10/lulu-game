// 🖼️ Graphics setting (core/quality.js, gfx.js, post.js): ⚙️ Settings → 🖼️ Graphics cycles
// AUTO → HIGH → MEDIUM → LOW with the controller, the keyboard and touch; the choice lands in the 3D
// save and survives a reload; each tier really changes the renderer (shadows, pixel ratio, draw
// distance, contact shadows, bloom); bloom steps aside cleanly where half-float targets don't work;
// AUTO slides the resolution and steps a tier down on a slow device, but leaves a 30 fps-capped
// display alone; and every tier drives a stormy night with no errors.
const SETTINGS = { quality: "auto", vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" };

module.exports = {
  name: "gfx",
  fast: false,     // (it measures draws / pictures per frame: the old clock — scripts/smoke3d.js › THE FAST TEST CLOCK)
  viewport: { width: 1280, height: 720 },
  query: "&enable=atmos,bloom",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, settings: SETTINGS, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const label = () => t.L(`(document.querySelector("#set_quality b") || {}).textContent || ""`);
    const saved = () => t.L(`(JSON.parse(localStorage.getItem("lulu3dSave") || "{}").settings || {}).quality`);
    const focusId = () => t.L(`(document.querySelector("#screenCard .focus") || {}).id || ""`);
    const state = () => g(`(() => { const r = L3.renderer, G = L3.gfx; return { setting: G.setting, tier: G.tier, shadows: r.shadowMap.enabled, size: ctx.lights.sun.shadow.mapSize.x,
      pr: r.getPixelRatio(), draw: ctx.world.drawScale, blob: G.T.blob, post: G.T.post }; })()`);
    const openSettings = async () => {
      await t.click(/Settings/);
      return t.until(`!!document.getElementById("set_quality")`, "⚙️ Settings opens", 20000);
    };

    // ── the default: AUTO (a ?test run keeps the desktop guess → HIGH) ──
    let s = await state();
    t.check("AUTO by default, resolved to a tier", s.setting === "auto" && s.tier === "high", JSON.stringify(s));
    if (!await openSettings()) return;
    t.check("the row says AUTO and the tier it picked", /AUTO · HIGH/.test(await label()), await label());
    await t.shot("settings-auto");

    // ── controller: D-pad onto the row, ✕ → HIGH ──
    for (let i = 0; i < 12 && await focusId() !== "set_quality"; i++) await t.tap(12);   // (it's the first row: up until it has the focus)
    t.check("the D-pad reaches 🖼️ Graphics", await focusId() === "set_quality", await focusId());
    await t.tap(0);
    t.check("✕ cycles to HIGH", /^HIGH$/.test(await label()), await label());
    t.check("…and the focus stays on the row", await focusId() === "set_quality", await focusId());
    s = await state();
    t.check("HIGH: 2048 sun shadows, full draw distance", s.tier === "high" && s.shadows && s.size === 2048 && s.draw === 1, JSON.stringify(s));

    // ── keyboard: Enter → MEDIUM ──
    await t.key("Enter");
    t.check("Enter cycles to MEDIUM", /^MEDIUM$/.test(await label()), await label());
    s = await state();
    t.check("MEDIUM: 1024 shadows, 85 % draw distance, no bloom", s.tier === "medium" && s.shadows && s.size === 1024 && s.draw === 0.85 && !s.post, JSON.stringify(s));

    // ── touch / mouse: click → LOW ──
    await t.page.click("#set_quality");
    await t.frames(2);
    t.check("a tap cycles to LOW", /^LOW$/.test(await label()), await label());
    s = await state();
    t.check("LOW: no shadow map, pixel ratio 1, 65 % draw distance, blob shadows", s.tier === "low" && !s.shadows && s.pr === 1 && s.draw === 0.65 && s.blob > 0, JSON.stringify(s));
    await t.frames(40);   // (the save is written within a second)
    t.check("LOW is in the 3D save", await saved() === "low", String(await saved()));
    await t.shot("settings-low");

    // ── it survives a reload ──
    if (!await t.boot()) return;
    s = await state();
    t.check("after a reload: still LOW, and applied", s.setting === "low" && s.tier === "low" && !s.shadows, JSON.stringify(s));

    // ── each tier drives a stormy night (contact shadows, wet-road reflections, bloom) with no errors ──
    const drive = async tier => {
      await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "${tier}"; window.__lulu3d.ctx.applySettings(); })`);
      if (await g(`L3.state !== "playing"`)) {
        await g(`L3.startRun({ mode: "cruise", quick: true })`);
        if (!await t.until(`__lulu3d.state === "playing"`, `${tier}: the drive starts`)) return null;
      }
      await g(`(ctx.atmos.debug.time("night"), ctx.atmos.debug.weather("rain", 1, true), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
      await t.hold(7, 0.6);
      await t.frames(60);
      await t.hold(7, 0);
      const info = await t.L(`import("./js/core/gfx.js").then(m => { const L3 = __lulu3d, r = L3.renderer; return { tier: L3.gfx.tier, calls: r.info.render.calls, gfx: m.gfxInfo() }; })`);
      await t.shot(`night-${tier}`);
      return info;
    };
    const low = await drive("low");
    t.check("LOW drives: contact shadows under the cars", low && low.tier === "low" && low.gfx && low.gfx.blobsOn && low.gfx.blobs >= 1, JSON.stringify(low));
    t.check("LOW: no reflections, no sway", low && low.gfx && !low.gfx.env && low.gfx.sway === 0, JSON.stringify(low && low.gfx));
    const med = await drive("medium");
    t.check("MEDIUM drives: reflections on, the wet road shines", med && med.tier === "medium" && med.gfx && med.gfx.env && med.gfx.wetRoad && med.gfx.sway > 0, JSON.stringify(med));
    // a sudden change of sky (night → noon at once) refreshes the reflection straight away, even on MEDIUM's slow cadence
    await g(`(ctx.atmos.debug.weather("clear", 1, true), ctx.atmos.debug.time("noon"), true)`);
    await t.frames(6);
    const fresh = await t.L(`import("./js/core/gfx.js").then(m => m.gfxInfo())`);
    t.check("MEDIUM: a sudden noon after night refreshes the sky reflection at once", fresh.env && fresh.envFresh, JSON.stringify(fresh));
    await t.shot("noon-medium");

    // ── MEDIUM: shadow proxies (lod.js) — a car casts its shadow in one draw; a changed part casts on its own at once ──
    const sp = await t.L(`import("./js/lod.js").then(async m => { const L3 = __lulu3d, r = L3.renderer, sm = r.shadowMap, gl = r.getContext();
        // the real draws inside the shadow pass (renderer.info misses them), one frame
        let n = 0, inSh = false; const so = sm.render, de = gl.drawElements, da = gl.drawArrays;
        gl.drawElements = function () { if (inSh) n++; return de.apply(this, arguments); }; gl.drawArrays = function () { if (inSh) n++; return da.apply(this, arguments); };
        sm.render = function () { inSh = true; try { return so.apply(this, arguments); } finally { inSh = false; } };
        const frame = () => { n = 0; r.render(L3.ctx.scene, L3.ctx.camera); return n; };
        const car = L3.ctx.car, body = []; car.model.traverse(o => { if (o.isMesh && /^LuluCar_body/.test(o.name)) body.push(o); });
        const front = []; car.model.traverse(o => { if (o.isMesh && /^Wheel_F/.test(o.name)) front.push(o); });
        // off first: the parts that cast on their own are the proxy's parts
        m.shadowProxiesOn(false); const off = frame(), casters = body.filter(o => o.castShadow);
        m.shadowProxiesOn(true); const on = frame(), info = m.shadowProxyInfo();
        const bodyOff = casters.length >= 4 && casters.every(o => !o.castShadow);
        frame();
        // a part hidden by a feature: the rest cast on their own straight away (no missing shadow), then it re-bakes without it
        const hid = casters[1]; hid.visible = false; frame(); const handBack = casters.filter(o => o !== hid).every(o => o.castShadow);
        for (let i = 0; i < 40; i++) frame(); const rebaked = casters.filter(o => o !== hid).every(o => !o.castShadow);
        hid.visible = true;
        const backOn = casters.length >= 4;
        // the people's shadow batch: Lulu at the wheel casts through it; off = every part one draw again
        frame(); const bOn = frame(), bInfo = m.shadowBatchInfo(r); m.shadowBatchOn(false); const bOff = frame(); m.shadowBatchOn(true); frame();
        sm.render = so; gl.drawElements = de; gl.drawArrays = da;
        return { on, off, info, bodyOff, frontCast: front.length > 0 && front.every(o => o.castShadow), backOn, handBack, rebaked, clouds: L3.ctx.world.clouds.children.length, bOn, bOff, bInfo }; })`);
    t.check("MEDIUM: Lulu's car body casts through ONE shadow proxy (its parts don't cast alone)", sp.info.active >= 1 && sp.bodyOff, JSON.stringify(sp));
    t.check("…the steered front wheels still cast on their own", sp.frontCast, JSON.stringify(sp));
    t.check("…the shadow pass draws fewer calls with the proxies than without", sp.on < sp.off, `${sp.on} vs ${sp.off}`);
    t.check("…turned off, every part casts again", sp.backOn, JSON.stringify(sp));
    t.check("…a part hidden mid-drive: the others cast on their own at once, then re-bake", sp.handBack && sp.rebaked, JSON.stringify(sp));
    t.check("the sky's clouds are 16 meshes, one per cloud (was 80, one per puff)", sp.clouds === 16, String(sp.clouds));
    t.check("MEDIUM: Lulu at the wheel casts through the people's shadow batch (fewer shadow draws than her parts alone)", sp.bInfo.parts > 0 && sp.bOn < sp.bOff, JSON.stringify({ on: sp.bOn, off: sp.bOff, info: sp.bInfo }));
    // faces (eyes, cheeks, mouths: under a shadow texel, inside the head's shadow) don't cast — Lulu's own face included
    const faces = await t.L(`(() => { let n = 0, cast = 0; __lulu3d.ctx.scene.traverse(o => { if (o.isMesh && o.material && /^(Eye|EyeShine|Cheek|Mouth)$/.test(o.material.name || "")) { n++; if (o.castShadow) cast++; } }); return { n, cast }; })()`);
    t.check("face parts (eyes / cheeks / mouths) don't cast shadows", faces.n > 0 && faces.cast === 0, JSON.stringify(faces));

    const high = await drive("high");
    const bloom = await g(`!!L3.gfx.bloom`);
    const canBloom = await t.L(`(() => { const e = __lulu3d.renderer.extensions; return !!(e.has("EXT_color_buffer_float") || e.has("EXT_color_buffer_half_float")); })()`);
    t.check("HIGH drives: bloom exactly where half-float targets work", high && high.tier === "high" && bloom === canBloom, JSON.stringify({ high, bloom, canBloom }));
    t.check("HIGH: renderer.info still reports the GAME's draw calls (not the bloom's 1-call passes)", high && high.calls > 20, JSON.stringify(high));

    // ── no half-float targets (older phones): HIGH without bloom, nothing breaks ──
    await t.L(`(() => { const e = __lulu3d.renderer.extensions, has = e.has.bind(e); e.__has = has; e.has = n => /color_buffer_(half_)?float/.test(n) ? false : has(n); })()`);
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "medium"; __lulu3d.ctx.applySettings(); m.save3d.settings.quality = "high"; __lulu3d.ctx.applySettings(); })`);
    await t.frames(20);
    t.check("no half-float: HIGH renders without bloom", await g(`L3.gfx.tier === "high" && !L3.gfx.bloom`));
    await t.L(`(() => { const e = __lulu3d.renderer.extensions; if (e.__has) e.has = e.__has; })()`);

    // ── AUTO: holds 60 fps — resolution first, then a tier down; a 30 fps cap is left alone ──
    const auto = await t.L(`import("./js/core/quality.js").then(Q => { const G = Q.gfx;
      const S = __lulu3d.ctx; G.setting = "auto"; G.tier = "high"; G.T = Q.TIERS.high; G.prCap = 2; G.pixelRatio = 2; G.demoted = null; Q.adaptReset();
      const feed = (ms, work, secs) => { const out = []; for (let i = 0; i < secs * 1000 / ms; i++) { const r = Q.adaptFrame(ms, work); if (r) out.push(r); } return out; };
      const r0 = G.pixelRatio;
      const capped = feed(33.3, 3, 8);            // a 30 fps display, little work a frame
      const cap30 = { changes: capped.length, capped30: G.capped30, pr: G.pixelRatio, later: feed(33.3, 3, 120).length };
      const slow = feed(30, 22, 90);              // a GPU that can't keep up
      return { r0, cap30, slowChanges: slow, pr: G.pixelRatio, demoted: G.demoted }; })`);
    t.check("AUTO: a 30 fps-capped display isn't mistaken for a slow GPU (one try with a smaller picture, back within seconds, never again)", auto.cap30.changes === 2 && auto.cap30.later === 0 && auto.cap30.pr === auto.r0 && auto.cap30.capped30, JSON.stringify(auto));
    t.check("AUTO: a slow GPU drops the resolution first, then steps down a tier", auto.slowChanges[0] === "res" && auto.slowChanges.includes("tier") && auto.demoted === "medium", JSON.stringify(auto));
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "auto"; __lulu3d.ctx.applySettings(); })`);
    await t.frames(10);
    t.check("after stepping down, AUTO runs MEDIUM for the session", await g(`L3.gfx.tier === "medium" && L3.gfx.setting === "auto"`), JSON.stringify(await g(`L3.gfx.info()`)));
    // a new resolution empties the canvas: it must land right BEFORE a frame is drawn, never after (an iPhone showed
    // the emptied canvas as a white flash every time AUTO slid the resolution)
    const rs = await t.L(`new Promise(res => { const L3 = window.__lulu3d, r = L3.renderer, G = L3.gfx, ss = r.setSize; let at = null;
      r.setSize = function () { at = r.info.render.frame; return ss.apply(r, arguments); };
      const w0 = r.domElement.width;
      G.pixelRatio = Math.max(G.T.prMin, G.pixelRatio - 0.2);
      L3.ctx.gfxDebug.queue("res");
      const same = r.domElement.width === w0;
      const tick = () => { if (at == null) return requestAnimationFrame(tick); r.setSize = ss; res({ deferred: same, drawnAfter: r.info.render.frame > at, w0, w1: r.domElement.width, pending: L3.ctx.gfxDebug.pending }); };
      requestAnimationFrame(tick); })`);
    t.check("AUTO: a new resolution waits for the next frame…", rs.deferred && rs.w1 < rs.w0 && rs.pending === null, JSON.stringify(rs));
    t.check("…and that frame is drawn right after it (the emptied canvas is never shown)", rs.drawnAfter === true, JSON.stringify(rs));
    await g(`(L3.gfx.pixelRatio = L3.gfx.prCap, ctx.gfxDebug.queue("res"), true)`);
    await t.frames(3);
    // …and while the last picture is held (a race's countdown, until its shaders are built) it waits for the first real draw: nothing would fill the emptied canvas again (ci/bugs-road)
    const hs = await t.L(`new Promise(res => { const L3 = window.__lulu3d, c = L3.ctx, r = L3.renderer, G = L3.gfx, ss = r.setSize, rd = r.render; let k = 0, during = 0, at = 0, drawn = 0, waited = false;
      r.setSize = function () { if (c.picture.held()) during++; else at = ++k; return ss.apply(r, arguments); }; r.render = function () { if (at && !drawn) drawn = ++k; return rd.apply(r, arguments); };
      G.pixelRatio = Math.max(G.T.prMin, G.pixelRatio - 0.2); c.picture.hold(20000); c.gfxDebug.queue("res"); const f0 = L3.frames, t0 = performance.now();
      const tick = () => { if (L3.frames - f0 < 12) c.picture.hold(20000); else if (!waited) waited = c.gfxDebug.pending === "res"; if (!drawn && performance.now() - t0 < 30000) return requestAnimationFrame(tick); r.setSize = ss; r.render = rd; res({ during, waited, at, drawn, frames: L3.frames - f0 }); };
      requestAnimationFrame(tick); })`);
    t.check("a new resolution never empties a picture that is held; it lands right before the next one is drawn", hs.during === 0 && hs.waited && hs.at > 0 && hs.drawn > hs.at, JSON.stringify(hs));
    // …nor does a level she picks by hand meanwhile (⚙️ Graphics went straight to the canvas: sky blue till the hold was over)
    const hm = await t.L(`new Promise(res => { const L3 = window.__lulu3d, c = L3.ctx, r = L3.renderer, ss = r.setSize, sp = r.setPixelRatio; let during = 0, after = 0; const see = f => function () { if (c.picture.held()) during++; else after++; return f.apply(r, arguments); }; r.setSize = see(ss); r.setPixelRatio = see(sp);
      import("./js/core/save.js").then(m => { const S = m.save3d.settings, was = S.quality; c.picture.hold(20000); S.quality = c.gfx.tier === "low" ? "medium" : "low"; const want = S.quality; c.applySettings(); const tier = c.gfx.tier, f0 = L3.frames; let n = 0;
        const tick = () => { if (L3.frames - f0 < 6 && ++n < 600) { c.picture.hold(20000); return requestAnimationFrame(tick); } if (c.picture.held() || (!after && ++n < 1800)) return requestAnimationFrame(tick); r.setSize = ss; r.setPixelRatio = sp; S.quality = was; c.applySettings(); res({ during, after, tier, want }); }; requestAnimationFrame(tick); }); })`);
    t.check("a level picked by hand while a picture is held: chosen at once, the canvas left alone till the next picture is drawn", hm.during === 0 && hm.after > 0 && hm.tier === hm.want, JSON.stringify(hm));
    await g(`(L3.gfx.pixelRatio = L3.gfx.prCap, ctx.gfxDebug.queue("res"), true)`);
    await t.frames(3);
    // the phone took the graphics back in the background: the sky in the cars' paint is made anew (it stayed empty: dull cars)
    const paint = `(() => { let m = null; ctx.scene.traverse(o => { if (!m && o.isMesh && o.material && o.material.name === "Body" && o.material.envMap) m = o.material; }); return m; })()`;
    await t.frames(60);
    if (await g(`!!${paint}`)) {
      await g(`(globalThis.__env0 = ${paint}.envMap, globalThis.__lx = ctx.renderer.getContext().getExtension("WEBGL_lose_context"), globalThis.__lx.loseContext(), true)`);
      await t.frames(6); await g(`(globalThis.__lx.restoreContext(), true)`);
      t.check("after the graphics were taken away and given back, the shine in the paint is made anew", await t.until(`(() => { const ctx = __lulu3d.ctx; const m = ${paint}; return !!m && m.envMap !== globalThis.__env0; })()`, "a new sky in the paint", 15000));
    } else console.log("    (this level has no shine: nothing to look at)");
  },
};
