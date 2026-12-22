// 💥 RUCKUS: THE NEVER LIST WALKED, town by town (every town with a crowd, in Israel too): each person on the street is asked, then the engine is told to hit
// every one it must refuse. And children who aren't the sidewalk's — on Coney's rides, in the queues, at the booths — stop anything from starting near them.
module.exports = {
  name: "ruckustowns", viewport: { width: 640, height: 360 },
  query: "&ruckus=1&manhattan=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,moves,coney,coneypark,manhattan,qtrain,abroad,jerusalem,animals,farm,pets,ruckus",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.ruckus.debug";
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    for (const id of (process.env.RK_TOWNS || "lakewood,midwood,coney,manhattan").split(",")) {
      await g(`(ctx.town.active && ctx.town.leave && ctx.town.leave(), true)`).catch(() => { }); await t.frames(10);
      await g(`(ctx.town.load("${id}"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, id + "'s models", 240000)) continue;
      await g(`ctx.town.enter({ town: "${id}", speed: 0 })`); if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}" && !__lulu3d.ctx.town.transitioning`, "in " + id, 60000)) continue;
      if (!await t.until(`__lulu3d.ctx.ruckus.debug.peds().length > 5`, id + ": people", 60000)) continue;
      const r = await g(`(() => { const D = ${D}, out = {}, bad = []; let n = 0, got = 0; for (const p of D.peds()) { const k = p.kind + "/" + p.type + "/" + p.look + (p.buddy ? "+" : ""), v = D.never(p); out[k] = v || "CAN"; if (!v && (/kid|stroller|scooter|dog|bike|porch/.test(k) || p.buddy || p.quiet || p.pray || p.stand)) bad.push(k); if (v) { n++; if (D.hitPed(p, D.WEAPONS.pan, 1, { x: p.x + 1, z: p.z })) got++; } } return { n, got, bad, out, q: D.quietPlaces().map(s => s.k) }; })()`);
      console.log("      " + id + " " + JSON.stringify(r.out) + " quiet: " + r.q.join(" "));
      t.check(`${id}: nobody on the never list can be hit, asked or forced (${r.n} people refused)`, r.n > 0 && r.got === 0 && r.bad.length === 0, JSON.stringify(r.bad));
      const an = await g(`(() => { const D = ${D}, L = D.animals(); return { n: L.length, bad: L.filter(a => D.guests(a.x, a.z, 1).length || D.offers(a.x, a.z, 0.3).some(o => D.never(o.p))).length, know: !ctx.animals || ctx.animals.debug.HZ.list.every(h => L.some(a => a.x === h.x && a.z === h.z)) }; })()`);
      t.check(`${id}: the animals about (${an.n}) are known to a flying person, and nobody offers one`, an.bad === 0 && an.know, JSON.stringify(an));
      if (id === "midwood") {          // (a walked dog is only there near her: walk up to one)
        await g(`(ctx.foot.start("droveOff"), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot in Midwood", 60000);
        const by = `(() => { const D = ${D}, W = D.peds().find(p => p.type === "dog" && p.out !== false); if (!W) return false; const f = ctx.foot.debug.F; f.pos.x = W.x + 2.5; f.pos.z = W.z + 2.5; return !!W.dogPos; })()`;
        for (let i = 0; i < 12 && !await g(by); i++) await t.frames(15);
        const dog = await g(`(() => { const D = ${D}, W = D.peds().filter(p => p.dogPos), L = D.animals(); return { dogs: W.length, missed: W.filter(p => !L.some(a => Math.hypot(a.x - p.dogPos.x, a.z - p.dogPos.z) < 1.2)).length, onto: W.filter(p => !D.onAnimal(p.dogPos.x + 3, p.dogPos.z, p.dogPos.x + 0.5, p.dogPos.z)).length }; })()`);
        t.check(`${id}: a walked dog (${dog.dogs} by her) is never landed on`, dog.dogs > 0 && dog.missed === 0 && dog.onto === 0, JSON.stringify(dog));
      }
      if (id === "coney") {
        await g(`(ctx.foot.start("droveOff"), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot in Coney", 60000);
        const plots = await g(`["coaster", "slow", "skee", "prizes", "rings", "extra"].map(k => { try { const p = ctx.coney.plot(k); return p ? [k, ctx.coney.toWorld(p.x, p.z)] : null; } catch (e) { return null; } }).filter(Boolean)`);
        let kids = 0;
        for (const [k, w] of plots) {
          await g(`(() => { const f = ctx.foot.debug.F; f.pos.x = ${w.x}; f.pos.z = ${w.z}; return true; })()`); await t.frames(60);
          const c = await g(`import("/3d/js/core/people.js").then(m => { const out = []; for (const p of m.livePeople()) { const o = p.obj; if (!/kid/i.test(o.userData.personKey || "")) continue; let q = o, seen = true; while (q.parent) { if (!q.visible) seen = false; q = q.parent; } if (!seen || q !== ctx.scene) continue; o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; out.push(${D}.childNear(e[12] + 2, e[14]) && ${D}.placeSays(e[12] + 2, e[14]) !== ""); } return out; })`);
          kids += c.length; if (c.length) t.check(`Coney, ${k}: beside each of the ${c.length} children there nothing starts`, c.every(Boolean), JSON.stringify(c));
        }
        t.check("…and there were children on the rides / in the queues to ask about", kids > 0, `${kids} at ${plots.map(p => p[0]).join(" ")}`);
      }
    }
    // rest areas, the highway: no town, no fight at all
    t.check("away from a town it isn't there", await g(`(() => { const T = ctx.town, d = Object.getOwnPropertyDescriptor(T, "active"); Object.defineProperty(T, "active", { value: false, configurable: true }); const r = ctx.ruckus.on; Object.defineProperty(T, "active", d); return r === false; })()`));
  },
};
