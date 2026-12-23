// 🧳 The away tour (ci/polish-away): every place away from home the way a player sees it, the game's own camera, every feature on.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/away.js <places|all> [hours: noon,night,…] [outDir]
//   env: UP=1 (phone upright) · TIER=low|medium|high · Q="&farm=0" (more query) · RAIN=1 · AT="x,z,h;x,z,h" (that place's own metres) · FULL=1 (2x pictures)
// Prints draws + triangles of every picture, and how long the arrival took.
const path = require("path");
const fs = require("fs");
const L = require("./lib.js");
// (enable=all is NOT everything: some thirty features ask for their own name in a test page — ?enable=…timessq… — so name them all)
const ALL = fs.readdirSync(path.join(L.ROOT, "3d", "js", "features")).filter(f => !/\.js$|^bugreport$/.test(f)).join(",") + ",all";

const FOOT = async s => {
  await s.g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
  await s.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
};
const PUT = (o, x, z, h) => `(() => { const o = ${o}, F = ctx.foot.debug.F, wx = o.x, wz = o.z; F.pos.set(wx, 0, wz); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = F.yaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`;
const town = id => (x, z, h) => PUT(`(() => { const p = ctx.town.debug.PL.ORIGIN; return { x: p.x + (${x}), z: p.z + (${z}) }; })()`, x, z, h);
const RUN = async s => { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.until(`["playing", "footRun"].includes(__lulu3d.state)`, "a run"); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.tutorial = false, true)`); };
const Q = (id, line = "qtrain") => async s => { await RUN(s); await s.g(`(window.__far = null, ctx.${line}.go(undefined, "${id}").then(v => { window.__far = v; }), true)`); await s.until(`window.__far === true && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at " + id); };
const IL = id => async s => { await RUN(s); await s.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}" && __lulu3d.state === "footRun"`, "in " + id); };
const ROAD = (at, d = 5.25) => async s => { await RUN(s); await s.g(`(() => { const s = ${at}, p = ctx.world.road.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`); await s.frames(30); };
const JFK = async s => {
  await RUN(s);
  await s.g(`(() => { const s = ctx.airport.at ? (ctx.airport.debug.G() ? 0 : 0) : 0; return true; })()`);
  const E = await s.g(`(ctx.airport.debug.placeAt(ctx.car.s + 1500), (() => { const G = ctx.airport.debug.G && ctx.airport.debug.G(); return G ? 1 : 0; })())`);
  await s.g(`(ctx.airport.debug.buildNow && ctx.airport.debug.buildNow(), true)`); await s.until(`__lulu3d.ctx.airport.at && __lulu3d.ctx.airport.at(0, 0)`, "JFK stands"); return E;
};
const jfkAt = (f, r, h) => PUT(`ctx.airport.debug.world(${f}, ${r})`, 0, 0, `ctx.airport.debug.G().F.yaw(${Math.cos(h).toFixed(3)}, ${Math.sin(h).toFixed(3)})`);
const ROOM = (go, id) => async s => { await RUN(s); await FOOT(s); await s.g(`(${go}, true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready${id ? ` && window.__interiors.room.def.id === "${id}"` : ""}`, "in the room " + id); };
const inRoom = (x, z, h) => `(() => { const r = window.__interiors.room; r.lulu.obj.position.set(${x}, 0, ${z}); r.lulu.obj.rotation.y = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap && ctx.cam.snap(); return true; })()`;
// any room by its name: ROOMID=<id> (what `ctx.interiors` calls it) → node away.js room …
const ANY = process.env.ROOMID || "";
const LOCAL = f => (x, z, h) => PUT(`(() => { const D = ctx.${f}.debug, sp = D.F ? D.F.spots[0] : D.C.spots[0]; return D.local(sp, ${x}, ${z}, {}); })()`, x, z, h);
const TOWNID = id => async s => { await RUN(s); await s.g(`(ctx.town.load("${id}"), true)`); await s.until(`__lulu3d.ctx.town.loaded("${id}")`, id); await s.g(`ctx.town.enter({ town: "${id}", speed: 0 })`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "into " + id); await FOOT(s); };

// place: { go, put(x, z, h) → code, at: [[name, x, z, heading]…] (null = where she arrives), q }
const P = {
  ...(ANY ? { [ANY]: { go: ROOM(`ctx.interiors.${ANY}.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) })`), put: inRoom, at: [["arrive"]] } } : {}),
  manhattan: { go: Q("manhattan"), put: town(), at: [["arrive"], ["broadway", -78, 60, 0], ["gelt", -20, 0, 1.57]] },
  timessq: { go: Q("timessq"), put: town(), at: [["arrive"], ["bowtie", -78.25, 262, 0], ["back", -78.25, 300, 3.14]] },
  coney: { go: Q("coney", "coney"), put: town(), at: [["arrive"], ["boards", -14, 86, 1.4], ["boardsW", -14, 86, -1.4], ["surf", 0, 10, 1.57]] },
  jerusalem: { go: IL("jerusalem"), q: "&abroad=il&town=jerusalem", put: town(), at: [["arrive"], ["shuk", -40, -170, 1.57], ["benyehuda", 40, 0, 1.57], ["jaffa", 0, 90, 0]] },
  telaviv: { go: IL("telaviv"), q: "&abroad=il&town=telaviv", put: town(), at: [["arrive"], ["mid", 0, 0, 1.57], ["west", -80, 0, -1.57]] },
  airport: { go: async s => { await JFK(s); await FOOT(s); await s.g(jfkAt(-130, 140, 0)); await s.frames(40); }, put: jfkAt, at: [["kerb", -130, 150, 1.57], ["lot", -60, 110, 3.14], ["front", -100, 150, 3.14]] },
  terminal: { go: ROOM(`ctx.airport.debug.enterTerminal()`), put: inRoom, at: [["arrive"]] },
  hotel: { go: ROOM(`ctx.interiors.hotelLobby.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) })`, "hotelLobby"), put: inRoom, at: [["arrive"]] },
  casino: { go: ROOM(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`, "casino"), put: inRoom, at: [["arrive"]] },
  arcade: { go: ROOM(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`, "arcade"), put: inRoom, at: [["arrive"]] },
  cinema: { go: ROOM(`(ctx.cinema.debug.F.shut = false, ctx.cinema.enter())`), put: inRoom, at: [["arrive"], ["counter", 2.8, -11.6, 1.5]] },
  broadway: { go: ROOM(`ctx.broadway.enter()`), put: inRoom, at: [["arrive"], ["office", 5.2, -15.6, 1.5]] },
  comedy: { go: ROOM(`ctx.comedy.enter()`), put: inRoom, at: [["arrive"]] },
  yeshiva: { go: ROOM(`ctx.interiors.yeshiva.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) })`, "yeshiva"), put: inRoom, at: [["arrive"]] },
  lakewood: { go: TOWNID("lakewood"), put: (x, z, h) => PUT(`(() => { const p = ctx.yeshiva.spot(); return { x: p.x + p.nx * ${x} + p.ux * ${z}, z: p.z + p.nz * ${x} + p.uz * ${z} }; })()`, 0, 0, `Math.atan2(-ctx.yeshiva.spot().nx, -ctx.yeshiva.spot().nz) + ${h}`), at: [["yeshiva", 16, 5, 0]] },
  farm: { go: async s => { await ROAD(4620)(s); await s.until(`__lulu3d.ctx.farm.debug.F.spots.length`, "the farm"); await FOOT(s); }, put: LOCAL("farm"), at: [["gate", 0, -26, 3.14], ["yard", 10, -44, 3.14], ["far", 30, -60, 1.57]] },
  campus: { go: async s => { await ROAD(2720)(s); await s.until(`__lulu3d.ctx.campus.debug.C.spots.length`, "the park"); await FOOT(s); }, put: LOCAL("campus"), at: [["lot", 0, -26, 3.14], ["plaza", 0, -56, 3.14]] },
  highway: { go: ROAD(900), at: [["arrive"]] },
};

(async () => {
  const [which = "all", hours = "noon", out = path.join(L.ROOT, "smoke-shots", "away")] = process.argv.slice(2);
  const up = !!process.env.UP, tier = process.env.TIER || "medium";
  for (const id of which === "all" ? Object.keys(P) : which.split(",")) {
    const p = P[id]; let s = null;
    try {
      s = await L.open({ query: (p.q || "") + (process.env.Q || ""), enable: ALL, quality: tier, viewport: up ? { width: 390, height: 844 } : { width: 844, height: 390 }, scale: process.env.FULL ? 2 : 1 });
      const t0 = Date.now(); await p.go(s); const took = Date.now() - t0;
      const at = process.env.AT ? process.env.AT.split(";").map((a, i) => ["at" + i, ...a.split(",").map(Number)]) : p.at;
      for (const hour of hours.split(",")) {
        await s.g(`(ctx.atmos.debug.weather("${process.env.RAIN ? "rain" : "clear"}", ${process.env.RAIN ? 1 : 0}, true), ctx.atmos.debug.time("${hour}"), ctx.atmos.debug.freeze(true), true)`);
        for (const [name, x, z, h] of at) {
          if (x != null) await s.g(p.put(x, z, h));
          await s.frames(45);
          await L.shot(s, path.join(out, `${id}-${name}-${hour}${up ? "-up" : ""}.jpg`));
          console.log("   ", JSON.stringify(await s.g(`(() => { const i = L3.renderer.info; return { draws: i.render.calls, tris: i.render.triangles, tex: i.memory.textures, geo: i.memory.geometries, state: L3.state }; })()`)));
        }
      }
      console.log(id, "arrived in", took, "ms", s.errors.length ? "ERRORS " + s.errors.slice(0, 3).join(" | ").slice(0, 600) : "");
    } catch (e) { console.log(id, "FAILED", String(e.message || e).slice(0, 300), s ? s.errors.slice(0, 2) : ""); if (s) await L.shot(s, path.join(out, id + "-failed.jpg")).catch(() => {}); }
    if (s) await s.close();
  }
})();
