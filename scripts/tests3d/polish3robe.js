// ✨ POLISH 3 — NO SHIRTLESS DAD (ci/polish3, the coordinator): homes_dad is modelled bare-chested in a towel. At the
// front door he's now dressed (homes/index.js › answerAt); inside, the bath-time look (scenes' `dad: "towel"`, the morning
// rush) is a long bathrobe over pyjamas with the same flip-flops (house.js › DAD_LOOK.towel). Checks: sneaking into a
// house in the morning rush, the dad's torso + towel are robe-coloured (not skin), his legs pyjama-blue. Pictures
// (--shots): the dad close up, upright + sideways → smoke-shots/3d-polish3robe-<tag>-*.png (POLISH3_TAG=before on old code).
const TAG = process.env.POLISH3_TAG || "after";
module.exports = {
  name: "polish3robe",
  fast: false,
  viewport: { width: 844, height: 390 },
  query: `&enable=homes,town,law,foot,atmos,interiors,seasons,memory`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0 },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = `ctx.homes.debug`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
    const keys = await g(`ctx.homes.homes().filter(h => h.status === null && h.ap).map(h => h.key).slice(0, 40)`);
    let found = null;
    for (const key of keys) {
      await g(`${D}.scene("morning")`);
      await g(`(() => { const h = ctx.homes.household(${JSON.stringify(key)}), f = ctx.foot.pos; f.set(h.ap.x, 0.05, h.ap.z); ctx.foot.obj.position.copy(f); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(3);
      if (!await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "door")`)) continue;
      if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000)) return;
      await t.frames(20);
      const has = await g(`!!${D}.room().res.find(r => r.kind === "dad")`);
      if (has) { found = key; break; }
      await g(`(() => { const c = ${D}.VISIT.cur; if (c) { c.V.exit = "door"; c.rt.leave(); } return true; })()`);
      await t.until(`__lulu3d.state === "footRun"`, "back outside", 30000); await t.frames(3);
    }
    t.check("a house in the morning rush with a dad at home", !!found, String(found));
    if (!found) return;
    // his bath-time colours (house.js › DAD_LOOK.towel — the skinned townspeople keep no named materials to read back)
    const look = await t.L(`import("./js/features/homes/house.js").then(m => ({ towel: m.DAD_LOOK && m.DAD_LOOK.towel, dressed: __lulu3d.ctx.homes.debug.VISIT.cur.rt.data.V.res.find(r => r.kind === "dad").dressed }))`);
    console.log("   · the dad at bath time:", JSON.stringify(look));
    if (TAG !== "before") {
      const L = look.towel || {};
      t.check("bath time is a bathrobe, not the model's bare chest + towel (robe-coloured torso + robe, pyjama legs)", !!(L.Top && L.Bottom === L.Top && L.Tights), JSON.stringify(look));
    }
    // the picture: the room's camera close on him, at his height
    await t.L(`import("three").then(THREE => { const r = __lulu3d.ctx.homes.debug.VISIT.cur.rt, q = __lulu3d.ctx.homes.debug.VISIT.cur.rt.data.V.res.find(x => x.kind === "dad"), o = q.p.obj, cam = r.set.camera;
      r.lock = true;
      r.updateCamera = function () { const a = innerWidth / Math.max(1, innerHeight), y = o.rotation.y + 0.5, d = a < 1 ? 3.1 : 2.4; o.updateMatrixWorld(true); const p = new THREE.Vector3(); o.getWorldPosition(p);
        cam.position.set(p.x + Math.sin(y) * d, p.y + 1.3, p.z + Math.cos(y) * d); cam.lookAt(p.x, p.y + 0.95, p.z); };
      return true; })`);
    // (ci/polish3: he's half-noticed her ("?") and says his line — the "?" must sit clear of the bubble, not on its words)
    const said = async () => g(`(() => { const rt = ${D}.VISIT.cur.rt, q = rt.data.V.res.find(r => r.kind === "dad"); q.meter = Math.max(q.meter, 0.45); q.state = "routine"; rt.bubble("Has anyone seen my car keys? ...found them. In the FREEZER.", q.p.obj, 30); return true; })()`);
    for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await said(); await t.frames(30); await t.shot(`${TAG}-dad-${w}x${h}`); }
    const gap = await g(`(() => { const rt = ${D}.VISIT.cur.rt, q = rt.data.V.res.find(r => r.kind === "dad"), b = rt.bubbles.list.find(x => x.at === q.p.obj), i = q.ind.sp; if (!b || !i.visible) return null;
      const side = Math.hypot(i.position.x - b.sp.position.x, i.position.z - b.sp.position.z) >= (b.sp.scale.x + i.scale.x) / 2 - 0.01;
      return { bubbleTop: +(b.sp.position.y + b.sp.scale.y / 2).toFixed(2), iconBottom: +(i.position.y - i.scale.y / 2).toFixed(2), side }; })()`);
    console.log("   · bubble vs ?:", JSON.stringify(gap));
    if (TAG !== "before") t.check("the ? sits clear of his speech bubble (above it, or beside it when there's no room above)", !gap || gap.iconBottom >= gap.bubbleTop || gap.side, JSON.stringify(gap));
  },
};
