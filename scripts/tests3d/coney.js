// 🎡 CONEY ISLAND, the place (ci/coney, roadmap 50): the Q from Kings Hwy to the last stop and home again, the ground (walkable
// from the terminal to the sand and out along the pier), the sea that says no, Shabbos, and nothing left behind after leaving.
module.exports = {
  name: "coney",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,coney,interiors",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const err = () => g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    t.check("on in this test, off by default for players", await g(`ctx.coney.on`));
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null`, "she can be put on the boardwalk", 180000)) return;
    await t.frames(20);
    t.check("on foot in Coney Island", await g(`ctx.town.id === "coney" && ctx.state === "footRun" && ctx.coney.in()`), await g(`ctx.town.id + " " + ctx.state`));
    const who = await g(`ctx.town.people().map(p => p.id + ":" + [p.x - ctx.coney.origin.x, p.z - ctx.coney.origin.z].map(Math.round)).join(" ")`);
    t.check("the five people to know are at their places", ["fima", "murray", "raya", "twins", "oblonsky"].every(k => who.includes(k + ":")), who);
    // the way she walks: terminal → Stillwell → the boards → the pier's end, the ramps to the sand: nothing solid on it
    const bad = await g(`(() => { const T = ctx.town.debug.S.T, o = ctx.coney.origin, out = []; const line = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0)); for (let i = 0; i <= n; i++) { const x = o.x + x0 + (x1 - x0) * i / n, z = o.z + z0 + (z1 - z0) * i / n; for (const c of T.near(x, z)) if (!c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.3) out.push([Math.round(x - o.x), Math.round(z - o.z), c.kind]); } }; line(2.5, -9, 2.5, 86); line(-225, 86.4, -2, 86.4); line(2, 86.4, 245, 86.4); line(-62, 88, -62, 200); line(3, 92, 3, 148); line(155, 92, 155, 148); return out.slice(0, 8); })()`);
    t.check("nothing solid on her way", bad.length === 0, JSON.stringify(bad));
    // the plug for the rides: build → its ✋ → gone on removal
    const plug = await g(`(() => { window.__n = { b: 0, d: 0, a: 0 }; window.__rm = ctx.coney.addAttraction({ id: "t", plot: "skee", build(gr, p, k) { __n.b++; __n.dist = k.dist; }, actions: [{ id: "x", x: 0, z: 8, label: "TEST RIDE", act() { __n.a++; } }], dispose() { __n.d++; } }); return true; })()`);
    await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x - 20, 0, o.z + 75.5); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(8);
    const lb = await g(`(ctx.foot.debug.interactables() || {}).label || ""`); await g(`(window.__rm(), true)`);
    t.check("an attraction plugs in: built, its ✋ offered, freed on removal", lb === "TEST RIDE" && await g(`__n.b === 1 && __n.d === 1 && !ctx.coney.attraction("t")`), lb);
    t.check("nothing threw", !(await err()), await err());
    if (process.argv.includes("--shots")) {
      const put = (x, z, h) => g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`);
      for (const [n, x, z, h, tm] of [["station", 0, 9, Math.PI, "noon"], ["stillwell", 2, 40, 0, "noon"], ["walk", -10, 87, 1.4, "noon"], ["sea", 4, 100, 0.3, "golden"], ["pier", -60, 170, 0, "sunset"], ["night", -22, 87, 1.3, "night"], ["back", 4, 118, Math.PI, "dusk"], ["twins", -24, 129, 0, "noon"], ["painter", -80, 88, 0.3, "golden"], ["fima", -15, 87.5, 0, "noon"]]) {
        await g(`(ctx.atmos.debug.time("${tm}"), true)`); await put(x, z, h); await t.frames(40); await t.shot(n);
      }
    }
  },
};
