// 📸 THE YACHT's pictures (ci/yacht): sideways (YL_UPRIGHT=1: a phone upright), from the boardwalk, the beach, the pier, the wheel's top; on deck,
// by night. The pictures are the point (--shots); the checks are the look budget: what the ship adds to the heaviest view.
const UP = !!process.env.YL_UPRIGHT;
module.exports = {
  name: "yachtlook", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors,yacht,highlife",
  save2d: { totalCoins: 900000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, shots = process.argv.includes("--shots"), only = process.env.YL_ONLY ? process.env.YL_ONLY.split(",") : null, tag = UP ? "up-" : "";
    const Y = "ctx.yacht.debug";
    const cam = async (n, from, look, fov = 55) => { if (!shots || (only && !only.includes(n))) return; await g(`(window.__cin = [${JSON.stringify(from)}, ${JSON.stringify(look)}, ${fov}], true)`); await t.frames(14); await t.shot(tag + n); await g(`(window.__cin = null, true)`); };
    const deck = async (n, u, v, y, h, pitch = 0.12) => { await g(`(${Y}.put(${u}, ${v}, ${y}, ${h}), ctx.cam.free.pitch = ${pitch}, true)`); await t.frames(22); if (shots && (!only || only.includes(n))) await t.shot(tag + n); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), ${Y}.FORCE.holy = false, true)`);
    if (process.env.YL_OWN) await g(`(Object.assign(${Y}.S, { own: ${+process.env.YL_OWN - 1}, name: "Gefilte Ship", duck: 1 }), true)`);
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null && __lulu3d.${Y}.B.ship`, "in Coney Island, a ship at the berth", 40000)) return t.check("there", false, await g(`JSON.stringify({ go: window.__go, st: ctx.state, town: ctx.town.id, sw: ${Y}.SWITCH.on, root: !!${Y}.B.root, key: ${Y}.B.key, e: ${Y}.err(), c: ctx.coney.debug.C.err, q: ctx.coney.debug.Q.err })`));
    await g(`(ctx.foot.addFrame(() => window.__cin ? { from: window.__v(window.__cin[0]), look: window.__v(window.__cin[1]), fov: window.__cin[2], rate: 60 } : null), window.__v = a => { const v = ctx.camera.position.clone(); v.set(ctx.coney.origin.x + a[0], a[1], ctx.coney.origin.z + a[2]); return v; }, true)`);
    await t.frames(30);
    // what it costs: the same view with the ship and without it
    { await g(`(ctx.atmos.debug.time("noon"), window.__cin = [[-14, 3.2, 86], [-14, 4, 172], 62], true)`); await t.frames(24); const n = async () => { let m = { calls: 0, tris: 0 }; for (let i = 0; i < 12; i++) { const q = await g(`(r => ({ calls: r.calls, tris: r.triangles }))(__lulu3d.renderer.info.render)`); if (q.calls > m.calls) m = q; await t.frames(1); } return m; }, a = await n(); await g(`(${Y}.B.root.visible = false, true)`); await t.frames(13); const b = await n(); await g(`(${Y}.B.root.visible = true, window.__cin = null, true)`); t.check("the ship in the boardwalk's view: ≤ 22 draws, ≤ 40k triangles", a.calls - b.calls <= 22 && a.tris - b.tris <= 40000 && a.tris > b.tris, JSON.stringify({ calls: a.calls - b.calls, tris: a.tris - b.tris, of: a })); }
    await cam("boardwalk", [-14, 3.2, 86], [-14, 4, 172], 62); await cam("beach", [-20, 1.8, 132], [-20, 4, 172], 66); await cam("pier", [-60, 2.6, 150], [-40, 3, 172], 60); await cam("table", [-60.4, 1.9, 119.5], [-56, 1.1, 122.3], 52); await cam("air", [-80, 34, 120], [-10, 0, 185], 55);
    await deck("plank", -11.5, 0, 0.1, Math.PI / 2); await deck("stern", 1.2, 3.5, 0.6, Math.PI / 2 + 0.5); await deck("pool", 16.6, 1.6, 2.4, -Math.PI / 2 - 0.3); await deck("main", 7.2, 0, 2.4, Math.PI / 2); await deck("upper", 20.8, -1.6, 5.2, -Math.PI / 2 + 0.3); await deck("helm", 31.4, 0.2, 8, Math.PI / 2, 0.2); await deck("fore", 62.5, -2.5, 2.4, Math.PI / 2 - 0.6);
    await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(30); await cam("night", [-14, 3.2, 86], [-14, 4, 172], 62); await deck("nightdeck", 7.2, 0, 2.4, Math.PI / 2);
    await g(`(ctx.atmos.debug.time("sunset"), true)`); await t.frames(20); await cam("sunset", [-30, 2.2, 100], [-22, 5, 172], 60);
    // inside
    await g(`(ctx.atmos.debug.time("noon"), true)`); await deck("door", 19.2, 0, 2.4, Math.PI / 2);
    await g(`(${Y}.enter(), true)`);
    if (await t.until(`__lulu3d.${Y}.HERE.rt && __lulu3d.${Y}.HERE.rt.ready && __lulu3d.ctx.state === "interior"`, "inside", 20000)) {
        const at = async (n, x, z, yaw) => { await g(`(() => { const r = ${Y}.HERE.rt; r.lulu.obj.position.set(${x}, 0, ${z}); r.lulu.obj.rotation.y = ${yaw}; r.yaw = ${yaw}; if (r.updateCamera) r.updateCamera(0.016, true); return true; })()`); await t.frames(20); if (shots && (!only || only.includes(n))) await t.shot(tag + n); };
        await at("in-door", 0, -7.4, 0); await at("in-table", -2.4, -3.4, 0.5); await at("in-sofa", -1.6, -3.2, 2.2); await at("in-bed", -0.4, 3.6, 0); await at("in-back", 0.3, 1.8, Math.PI);
        t.check("the walls that hold a picture are told", (await g(`ctx.yacht.artSpots().length`)) === 3);
        await g(`(${Y}.HERE.rt.leave(), true)`); await t.until(`__lulu3d.ctx.state === "footRun"`, "out on the deck", 20000); await t.frames(20); const p = await g(`${Y}.her()`); t.check("she comes out on the main deck", p && Math.abs(p.y - 2.4) < 0.1 && p.u > 18 && p.u < 21, JSON.stringify(p)); if (shots) await t.shot(tag + "out");
    }
    t.check("nothing threw", !(await g(`${Y}.err() || ctx.coney.debug.C.err`)), await g(`${Y}.err() || ctx.coney.debug.C.err`));
  },
};
