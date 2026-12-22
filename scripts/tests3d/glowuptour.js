// ✨ GLOW-UP TOUR (ci/glowup, 2026-12-21) — not a check: the game's rooms and streets as a player sees them, one picture each
// (+ draws / triangles of that picture), for before / after pairs.
//   GLOW_TAG=before|after   GLOW_VIEW=side (844×390) | up (390×844)   GLOW_Q=low|medium|high   GLOW_TIME=noon|night…
//   GLOW_ROOMS=<id,id…|all>    rooms, entered through their own door shot (what she sees as she walks in)
//   GLOW_AT="<name>:<js>;;…"    or: any spot — the js puts her there (g-eval; await ok), then a picture
//   GLOW_STRIP=<n>x<every>      a strip of n frames, every <every> game frames, instead of one picture
//   GLOW_DIR=<folder> (default 3d/docs/qa/glowup-raw)
// Skipped unless GLOW_TAG is set.
const fs = require("fs"), path = require("path");
const E = process.env, TAG = E.GLOW_TAG || "", VIEW = E.GLOW_VIEW || "side", Q = E.GLOW_Q || "medium";
const DIR = E.GLOW_DIR || path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "glowup-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 };
const [SN, SE] = (E.GLOW_STRIP || "1x0").split("x").map(Number);
// (round 2) helpers for GLOW_AT's js: __put(x, z, heading, pitch) = town-local metres on foot · __farm / __campus(x, z, heading, pitch) =
//   the place's own metres · __lap(s, d) = her car on the highway. GLOW_TIME takes a list: "noon,night".
const HELP = `(() => { const c = ctx, aim = (x, z, h, p) => { const F = c.foot.debug.F; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = h; F.h = F.camYaw = h; if (F.vel) F.vel.set(0, 0, 0);
    if (c.cam && c.cam.free) { c.cam.free.yaw = h; c.cam.free.pitch = p == null ? 0.2 : p; } return true; };
  window.__put = (x, z, h, p) => { const o = c.town.debug.PL.ORIGIN; return aim(o.x + x, o.z + z, h, p); };
  window.__lap = (s, d = 5.25) => { const p = c.world.road.point(s, d, {}); c.car.place(p.x, p.z, p.h); c.car.s = s; c.car.d = d; c.car.vx = c.car.vz = 0; c.world.prebuild && c.world.prebuild(s); c.cam.snap && c.cam.snap(); return true; };
  window.__walk = () => { if (L3.state !== "footRun") c.foot.begin ? c.foot.begin() : 0; return L3.state; };
  const at = (feat, get) => (x, z, tx, tz, p) => { const sp = get(), a = c[feat].debug.local(sp, x, z, {}), b = c[feat].debug.local(sp, tx, tz, {}); return aim(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z), p); };
  window.__farm = at("farm", () => c.farm.debug.live.L.spot); window.__campus = at("campus", () => c.campus.debug.C.spots.find(s => s.obj)); })()`;
module.exports = {
  name: "glowuptour",
  viewport: SIZE,
  deviceScaleFactor: +E.GLOW_DPR || 1,
  query: E.GLOW_QUERY || "&enable=all",
  hasTouch: true,
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: Q }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("glowuptour: pictures only (set GLOW_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    const step = async n => { await t.L(`__lulu3d.setGate({ frames: ${Math.max(1, n | 0)} })`); for (let k = 0; k < 6000; k++) { if (await t.L(`__lulu3d.gateHit()`)) return; await new Promise(r => setTimeout(r, 6)); } };
    const cost = () => t.L(`(() => { const r = __lulu3d.renderer, ctx = __lulu3d.ctx, v = ctx.view; let c = 0, n = 0; try { const s = v && v.scene || ctx.scene, k = v && v.camera || ctx.camera; r.render(s, k); c = r.info.render.calls; n = r.info.render.triangles; } catch (e) {} return c + " draws " + Math.round(n / 100) / 10 + "k tris"; })()`).catch(() => "");
    const shoot = async name => {
      for (let i = 0; i < SN; i++) {
        await step(i ? SE : 1);
        await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
        await t.page.screenshot({ path: path.join(DIR, `${TAG}-${VIEW}-${name}${SN > 1 ? "-" + String(i).padStart(2, "0") : ""}.png`) });
      }
      console.log(`   · ${name}: ${await cost()}`);
      await t.L(`(__lulu3d.clearGate(), true)`);
    };
    const time = h => g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time(${JSON.stringify(h)}), ctx.atmos.debug.freeze(true)), true)`).catch(() => {});
    if (E.GLOW_ROOMS) {
      const all = await g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && ctx.interiors[k].enter)`);
      const list = E.GLOW_ROOMS === "all" ? all : E.GLOW_ROOMS.split(",");
      if (E.GLOW_ROOMS === "all") console.log("   rooms: " + all.join(" "));
      for (const room of list) {
        try {
          // (the way a door does it: its models fetched as she walks up, then the soft cut into the settled first picture)
          await t.L(`(window.__w = 0, __lulu3d.ctx.interiors[${JSON.stringify(room)}].warm().then(() => { window.__w = 1; }), true)`);
          await t.until(`window.__w === 1`, `${room} warm`, 40000);
          await g(`(ctx.cam && ctx.cam.free && (ctx.cam.free.pitch = 0.32), ctx.interiors[${JSON.stringify(room)}].enter({ exit: () => { L3.setState("title"); }, from: "foot" }), true)`);
          if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, `inside ${room}`, 40000)) { await g(`(L3.setState("title"), true)`).catch(() => {}); await t.frames(5); continue; }
          await t.frames(+E.GLOW_WAIT || 75);
          if (E.GLOW_POSE !== "only") await shoot(room);
          if (E.GLOW_POSE) {      // …and from the middle of the room, looking on at the walls ahead + to the side (a lens she turned)
            for (const [tag, dx, yaw] of [["in", 0.45, 0], ["turn", 0.45, 1.9]]) {
              await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj, F = ctx.cam && ctx.cam.free; if (!r.__p0) r.__p0 = { x: o.position.x, z: o.position.z, y: F ? F.yaw : o.rotation.y };
                const P = r.__p0; o.position.x = P.x * (1 - ${dx}); o.position.z = P.z * (1 - ${dx}); if (F) { F.yaw = P.y + ${yaw}; F.pitch = 0.32; } o.rotation.y = P.y + ${yaw}; r.updateCamera(0, true); return true; })()`);
              await t.frames(25); await shoot(room + "." + tag);
            }
          }
          await g(`(window.__interiors.room && window.__interiors.room.dispose ? 0 : 0, L3.setState("title"), true)`);
          await t.frames(6);
        } catch (e) { console.log(`   ! ${room}: ${String(e).slice(0, 160)}`); await g(`(L3.setState("title"), true)`).catch(() => {}); await t.frames(5); }
      }
    }
    if (E.GLOW_AT) {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "starts", 120000);
      await g(`(ctx.law && ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 0, ctx.G.tutorial = false, true)`);
      await g(`(${HELP}, true)`);
      const src = E.GLOW_AT.startsWith("@") ? fs.readFileSync(E.GLOW_AT.slice(1), "utf8") : E.GLOW_AT;
      for (const when of (E.GLOW_TIME || "noon").split(",")) { await time(when); await t.frames(10);
      for (const part of src.split(";;")) {
        const i = part.indexOf(":"); if (i < 0) continue;
        const name = part.slice(0, i).trim() + (when === "noon" ? "" : "." + when), js = part.slice(i + 1).trim();
        // ("name!: js" = a motion: the js runs ONCE, then the strip starts at once — GLOW_STRIP)
        if (name.replace(/\..*$/, "").endsWith("!")) { try { await g(js); await shoot(name.replace("!", "")); await t.frames(20); } catch (e) { console.log(`   ! ${name}: ${String(e).split("\n")[0].slice(0, 160)}`); } continue; }
        try { const r = await g(js); if (r && r !== true) console.log(`   ${name} → ${JSON.stringify(r).slice(0, +E.GLOW_LONG || 300)}`); await t.frames(+E.GLOW_WAIT || 45); await g(js); await t.frames(2); await shoot(name); } catch (e) { console.log(`   ! ${name}: ${String(e).split("\n")[0].slice(0, 160)}`); }
      } }
    }
    t.check("glowuptour: pictures taken", true);
  },
};
