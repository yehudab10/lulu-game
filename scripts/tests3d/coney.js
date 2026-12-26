// 🎡 CONEY ISLAND, the place (ci/coney, roadmap 50): the Q from Kings Hwy to the last stop and home again, the ground (walkable
// from the terminal to the sand and out along the pier), the sea that says no, Shabbos, and nothing left behind after leaving.
module.exports = {
  name: "coney",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,coney,coneypark,interiors,openworld",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const err = () => g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    t.check("the switch is on", await g(`ctx.coney.on`));
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go != null`, "she can be put on the boardwalk", 180000)) return;
    await t.frames(20);
    t.check("on foot in Coney Island", await g(`ctx.town.id === "coney" && ctx.state === "footRun" && ctx.coney.in()`), await g(`ctx.town.id + " " + ctx.state`));
    const who = await g(`ctx.town.people().map(p => p.id + ":" + [p.x - ctx.coney.origin.x, p.z - ctx.coney.origin.z].map(Math.round)).join(" ")`);
    t.check("the five people to know are at their places", ["fima", "murray", "raya", "twins", "oblonsky"].every(k => who.includes(k + ":")), who);
    t.check("its shops are scenery: none to rent", await g(`ctx.town.fronts.length === 0 && ctx.town.stores.length === 0`));
    // the way she walks: terminal → Stillwell → the boards → the pier's end, the ramps to the sand: nothing solid on it
    const bad = await g(`(() => { const T = ctx.town.debug.S.T, o = ctx.coney.origin, out = []; const line = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0)); for (let i = 0; i <= n; i++) { const x = o.x + x0 + (x1 - x0) * i / n, z = o.z + z0 + (z1 - z0) * i / n; for (const c of T.near(x, z)) if (!c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.3) out.push([Math.round(x - o.x), Math.round(z - o.z), c.kind]); } }; line(2.5, -9, 2.5, 86); line(-225, 86.4, -2, 86.4); line(2, 86.4, 245, 86.4); line(-62, 88, -62, 200); line(3, 92, 3, 148); line(155, 92, 155, 148); return out.slice(0, 8); })()`);
    t.check("nothing solid on her way", bad.length === 0, JSON.stringify(bad));
    // …and what she sees there is solid: the hot-dog stand from its two sides (she stood in the grill), the coaster's track where it runs at
    // the height of her chest (the train went through her)
    const walks = await g(`(() => { const o = ctx.coney.origin, C = ctx.town.built.colliders, hit = (x, z) => C.some(c => !c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.42), out = [];
      const st = Object.values(ctx.coney.debug.PLOTS).find(p => p.id === "hotdogs"), co = Math.cos(st.h), si = Math.sin(st.h), W = (x, z) => [o.x + st.x + x * co + z * si, o.z + st.z - x * si + z * co];
      for (const s of [-1, 1]) for (let z = 1; z <= 3; z += 0.25) { let open = true; for (let x = 9; x > 4; x -= 0.2) if (hit(...W(s * x, z))) { open = false; break; } if (open) out.push("stand " + s + "/" + z); }
      const D = ctx.coneypark.debug.coaster, T = D.track(), v = ctx.camera.position.clone(); let n = 0;
      for (let i = 0; i < T.N; i++) { const p = T.P[i]; if (p[1] >= 2 || Math.abs(p[0]) < 13) continue; n++; D.S.group.localToWorld(v.set(p[0], 0, p[2])); if (!hit(v.x, v.z)) out.push("track " + p.map(Math.round)); }
      return { n, out }; })()`);
    t.check("the stand's sides and the coaster's low track are solid", walks.n > 40 && walks.out.length === 0, JSON.stringify(walks).slice(0, 300));
    // a place back home, asked for here: first the Q (there is no road out, and every place in the world had no direction at all)
    const way = await g(`(() => { const q = ctx.pins.target("midwood:makolet"), s = ctx.pins.target("coney:q"); return q && s && { kind: q.kind, label: q.label, off: Math.round(Math.hypot(q.x - s.x, q.z - s.z)) }; })()`);
    t.check("a place in Midwood from here: the light stands over the Q home", way && way.kind === "via" && /the Q home first/.test(way.label) && way.off === 0, JSON.stringify(way));
    const up = await g(`ctx.pins.groups().filter(q => q.id !== "coney" && !q.off).map(q => q.id)`); t.check("the Map says of none of the others that it's up the road", up.length === 0, JSON.stringify(up));
    // 📍 Nearby › Time trial, where her car can't be: on her feet, with its clock + its finish (it put her pink car on the boardwalk)
    const why = await g(`ctx.openworld.start("pin")`), run = await t.until(`(() => { const q = __lulu3d.ctx.openworld.game; return !!q && q.ph === "go" && /Race to/.test(document.body.innerText); })()`, "the race is on, on foot", 20000);
    t.check("a time trial at Coney is run on foot: no car of hers there", why === "" && run && await g(`ctx.state === "footRun" && !ctx.foot.parkedCar`), JSON.stringify([why, await g(`ctx.state`)]));
    await g(`(() => { const q = ctx.openworld.game.pin, F = ctx.foot.debug.F; F.pos.set(q.x, 0, q.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
    t.check("…and it ends when she gets there", await t.until(`__lulu3d.ctx.openworld.game.ph === "done"`, "she's there", 15000)); await g(`(ctx.phone && ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(10);
    // the plug for the rides: build → its ✋ → gone on removal
    // (every plot has something on it now: the fenced lot makes room for a moment)
    await g(`(() => { const D = ctx.coney.debug.C, i = D.defs.findIndex(d => d.plot === "extra"); if (i >= 0) window.__lot = D.defs.splice(i, 1)[0]; return true; })()`);
    const plug = await g(`(() => { window.__n = { b: 0, d: 0, a: 0 }; window.__rm = ctx.coney.addAttraction({ id: "t", plot: "extra", build(gr, p, k) { __n.b++; __n.dist = k.dist; }, actions: [{ id: "x", x: 0, z: 19, label: "TEST RIDE", act() { __n.a++; } }], dispose() { __n.d++; } }); return true; })()`);
    await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x - 96, 0, o.z + 74.5); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(8);
    const lb = await g(`(ctx.foot.debug.interactables() || {}).label || ""`); await g(`(window.__rm(), true)`); await g(`(window.__lot && ctx.coney.debug.C.defs.push(window.__lot), true)`);
    t.check("an attraction plugs in: built, its ✋ offered, freed on removal", lb === "TEST RIDE" && await g(`__n.b === 1 && __n.d === 1 && !ctx.coney.attraction("t")`), lb);
    t.check("nothing threw", !(await err()), await err());
    if (process.argv.includes("--shots")) {
      const put = (x, z, h) => g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`);
      for (const [n, x, z, h, tm] of [["station", 0, 11, Math.PI, "noon"], ["park", -40, 91, 2.2, "dusk"], ["wheel", 30, 92, 2.4, "night"], ["pier", -62, 150, 0, "sunset"], ["back", 4, 118, Math.PI, "dusk"]]) {
        await g(`(ctx.atmos.debug.time("${tm}"), true)`); await put(x, z, h); await t.frames(40); await t.shot(n);
      }
    }
  },
};
