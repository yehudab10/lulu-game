// 🚇 CONEY ISLAND BUILT AHEAD (ci/ipad-smooth): in the Q it goes up a slice of a few ms a frame (features/coney/index.js › ride). Here: what stands in the end is
// the same place as built in one go; whoever is there before it's finished finds all of it; whoever never gets there leaves nothing behind.
module.exports = {
  name: "coneyahead", viewport: { width: 844, height: 390 }, query: "&enable=all&coney=1&qtrain=1",
  save2d: { totalCoins: 500 }, save3d: { settings: { quality: "medium" } },
  async run(t) {
    const g = t.game, diff = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b), out = []; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) out.push(`${k}: ${JSON.stringify(A[k])} → ${JSON.stringify(B[k])}`); return out.join(" · ").slice(0, 900); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), true)`);
    await t.page.evaluate(async () => {
      const ctx = __lulu3d.ctx, C = ctx.coney.debug.C;
      // name → [meshes, triangles, draws] of all that stands (+ its walls)
      window.__all = () => { const o = {}; C.root.traverse(m => { if (!m.isMesh && !m.isSprite && !m.isPoints) return; const q = o[m.name || m.type] || (o[m.name || m.type] = [0, 0, 0]), G = m.geometry, n = G.index ? G.index.count : G.attributes.position ? G.attributes.position.count : 0; q[0]++; q[1] += n / 3 * (m.isInstancedMesh ? m.instanceMatrix.count : 1); q[2] += Array.isArray(m.material) ? G.groups.length : 1; }); return JSON.stringify(Object.fromEntries(Object.entries(o).sort())); };
      window.__ready = () => !!C.root && !C.steps && C.built.size === C.defs.length && [...C.built.values()].every(e => e.ready);
      window.__walls = () => ctx.town.built.colliders.length;
      window.__there = []; (await import("/3d/js/core/ctx.js")).on("coney:built", () => window.__there.push({ steps: !!C.steps, ahead: C.ahead, parts: C.parts.map(p => p.name), pieces: C.pieces.length }));
    });
    const go = async what => { await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => { window.__go = !!v; }), true)`); return await t.until(`window.__go === true && window.__ready()`, what, 180000); };
    const home = async what => { await g(`(ctx.coney.debug.Q.to = null, window.__go = null, ctx.coney.goHome().then(v => { window.__go = !!v; }), true)`); return await t.until(`window.__go === true && __lulu3d.ctx.town.id === "midwood"`, what, 180000); };
    // (the train itself: the ground goes up first, then whatever stands on it; `left`: so many slices and no more)
    const ride = async (left, until, what) => {
      await g(`(ctx.coney.debug.C.left = ${left}, ctx.coney.debug.find(), ctx.coney.debug.board("coney", "test"), true)`);
      if (!await t.until(`__lulu3d.ctx.coney.debug.CAR.rt && __lulu3d.ctx.coney.debug.CAR.rt.data.riders && __lulu3d.state === "interior"`, "she's in the train car", 60000)) return false;
      await g(`(ctx.coney.debug.CAR.rt.data.time = 1e4, true)`); return await t.until(until, what, 180000);          // (a long ride: it stops when the test says so)
    };
    const shore = `__lulu3d.ctx.coney.debug.C.left < 0 && ((__lulu3d.ctx.coney.debug.C.steps || [])[0] || {}).name === "shore"`;
    // ── in one go, as it always was ──
    if (!await go("there, nothing built ahead")) return; const ref = await g(`window.__all()`), walls = await g(`window.__walls()`), hz = await g(`ctx.horizon ? ctx.horizon.on : null`);
    console.log(`    the whole place: ${Object.values(JSON.parse(ref)).reduce((n, q) => n + q[0], 0)} meshes, ${Math.round(Object.values(JSON.parse(ref)).reduce((n, q) => n + q[1], 0))} triangles, ${Object.values(JSON.parse(ref)).reduce((n, q) => n + q[2], 0)} draws, ${walls} walls`);
    if (!await home("home")) return; const hz0 = await g(`ctx.horizon ? ctx.horizon.on : null`);
    // ── there before it's finished: half a shore stands ──
    if (!await ride(3, shore, "the shore is going up")) return;
    t.check("half-way: nobody is told and nothing is in the world yet", await g(`ctx.coney.root() === null && !ctx.coney.debug.C.root.parent`));
    await g(`(window.__there.length = 0, true)`); if (!await go("there in the middle of it")) return; const B = await g(`window.__there[0]`), half = await g(`window.__all()`);
    t.check("there in the middle of it: the frame she arrives in finishes all of it", B && !B.steps && !B.ahead && B.parts.length === B.pieces && B.parts.includes("shore"), JSON.stringify(B));
    t.check("…and it's the same place: the same meshes, triangles and draws", half === ref, diff(ref, half)); t.check("…with the same walls", await g(`window.__walls()`) === walls, `${walls} → ${await g("window.__walls()")}`);
    if (!await home("home again")) return;
    // ── she never gets there ──
    if (!await ride(3, shore, "the shore is going up once more")) return; await g(`(ctx.coney.debug.Q.to = null, true)`); await t.frames(3);
    const gone = await g(`({ root: !!ctx.coney.debug.C.root, steps: !!ctx.coney.debug.C.steps, ahead: ctx.coney.debug.C.ahead, parts: ctx.coney.debug.C.parts.length, built: ctx.coney.debug.C.built.size, far: !!ctx.town.far(), hz: ctx.horizon ? ctx.horizon.on : null, err: ctx.coney.debug.C.err })`);
    t.check("she gets off half-way: all of it is let go of, the hills stand on the horizon again", !gone.root && !gone.steps && !gone.ahead && !gone.parts && !gone.built && !gone.far && gone.hz === hz0 && !gone.err, JSON.stringify([gone, hz, hz0]));
    // ── all of it, slice by slice ──
    if (!await home("home from there")) return; if (!await ride("Infinity", `__lulu3d.ctx.coney.debug.C.sent && window.__ready()`, "all of it stands")) return;
    const all = await g(`window.__all()`), log = await g(`ctx.coney.debug.C.log`); console.log("    pieces (ms, longest stretch, which, of): " + log.map(a => a.join(" ")).join(" · "));
    t.check("slice by slice it's the same place: the same meshes, triangles and draws", all === ref, diff(ref, all)); t.check("the shore went up in slices", log.some(a => a[0] === "shore" && a[4] > 5), JSON.stringify(log[0]));
    if (!await go("there, all of it ready")) return; const end = await g(`window.__all()`);
    t.check("…also once she's there", end === ref, diff(ref, end)); t.check("…with the same walls", await g(`window.__walls()`) === walls, `${walls} → ${await g("window.__walls()")}`);
    t.check("nothing threw", !await g(`ctx.coney.debug.C.err`), await g(`ctx.coney.debug.C.err`));
  },
};
