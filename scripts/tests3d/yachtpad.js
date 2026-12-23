// 🚁 THE H ON THE YACHT'S ROOF (ci/yacht, for features/chopper): where it is, when it isn't there, she walks to it from the wheel with the stick, she's put
// down beside it, and the real helicopter fits on it (--shots; YP_OWN=1–3 = which ship).
module.exports = {
  name: "yachtpad", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors,yacht,highlife,chopper",
  save2d: { totalCoins: 900000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, Y = "ctx.yacht.debug", P = "ctx.yacht.pad";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), ${Y}.FORCE.holy = false, true)`);
    t.check("no ship of hers, no pad", await g(`${P}.at() === null && ${P}.off() === null && !${P}.open()`));
    await g(`(Object.assign(${Y}.S, { own: ${+(process.env.YP_OWN || 1) - 1}, name: "Gefilte Ship", duck: 1 }), true)`);
    const a = await g(`${P}.at()`); t.check("hers: the pad is known from Midwood already", a && Math.abs(a.x + 2602) < 0.01 && Math.abs(a.z + 11628) < 0.01 && a.y > 8 && a.r > 4, JSON.stringify(a)); t.check("she can't be put there from Midwood", (await g(`${P}.arrive()`)) === false);
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && __lulu3d.${Y}.B.ship`, "her ship at the berth", 40000)) return;
    // from the wheel to the H, with the stick
    await g(`(${Y}.put(32.6, 2.35, 8, Math.PI / 2), true)`); await t.frames(20); await t.stick(0, -1); const there = await t.until(`(() => { const p = __lulu3d.${Y}.her(); return p && p.u > 45; })()`, "she walks to the H", 20000); await t.stick(0, 0); await t.frames(10);
    const p = await g(`${Y}.her()`); t.check("on the H, at its height, still aboard", there && Math.abs(p.y - 8.1) < 0.06 && await g(`ctx.yacht.aboard`), JSON.stringify(p));
    for (const [n, x, y] of [["the starboard edge", 1, 0], ["the port edge", -1, 0], ["the front edge", 0, -1]]) { await t.stick(x, y); await t.frames(150); await t.stick(0, 0); const q = await g(`${Y}.her()`); t.check(n + ": she stops at it", q && q.y > 7.9 && Math.abs(q.v) < 4.1 && q.u < 51.6, JSON.stringify(q)); }
    // she climbs out of something that flies
    t.check("put down beside it, facing the wheel", await g(`${P}.arrive()`)); await t.frames(20); const q = await g(`${Y}.her()`), o = await g(`${P}.off()`); t.check("…clear of the blades, on the roof", Math.abs(q.y - 8) < 0.05 && 46 - q.u > 6.5 && Math.abs(o.z - (-11800 + 172 + q.v)) < 0.5, JSON.stringify([q, o])); await t.shot("arrived");
    if (process.argv.includes("--shots")) {
      await g(`(async () => { const m = await import("/3d/js/features/chopper/model.js").catch(() => null); if (!m) return 0; const H = m.buildHeli({}), a = ${P}.at(); H.obj.position.set(a.x, a.y, a.z); H.obj.rotation.y = a.h; ctx.scene.add(H.obj); return 1; })()`);
      await g(`(ctx.foot.addFrame(() => window.__cin ? { from: window.__v(window.__cin[0]), look: window.__v(window.__cin[1]), fov: window.__cin[2], rate: 60 } : null), window.__v = a => { const v = ctx.camera.position.clone(); v.set(ctx.coney.origin.x + a[0], a[1], ctx.coney.origin.z + a[2]); return v; }, true)`);
      for (const [n, f, l] of [["air", [14, 20, 200], [-4, 8, 172]], ["shore", [-14, 3.2, 100], [-6, 8, 172]], ["roof", [8, 11.5, 178], [-4, 8.8, 171.5]]]) { await g(`(window.__cin = [${JSON.stringify(f)}, ${JSON.stringify(l)}, 55], true)`); await t.frames(16); await t.shot(n); } await g(`(window.__cin = null, true)`); await t.frames(10); await t.shot("eyes");
    }
    // when there is none
    const none = async (set, back) => { await g(`(${set}, true)`); const r = await g(`${P}.at() === null && !${P}.arrive()`); await g(`(${back}, true)`); return r; };
    t.check("Shabbos: no pad", await none(`${Y}.FORCE.holy = true`, `${Y}.FORCE.holy = false`)); t.check("towed: no pad", await none(`${Y}.S.towed = true`, `${Y}.S.towed = false`)); t.check("at sea: no pad", await none(`${Y}.SL.on = true`, `${Y}.SL.on = false`)); t.check("…and there it is again", await g(`!!${P}.at()`));
    t.check("nothing threw", !(await g(`${Y}.err()`)), await g(`${Y}.err()`));
  },
};
