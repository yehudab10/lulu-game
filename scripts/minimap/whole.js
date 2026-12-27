// 🗺️ Is the mini-map TRUE? A whole town as the mini-map draws it, beside what the game itself says about every few metres of it (can she stand
// there? what is in the way?). Look for a brown patch at the right with no house at the left.   WHOLE=midwood,coney  STEP=4  → smoke-shots/minimap/whole-<town>.png
process.env.LOOK_SIZES = "640x360"; process.env.LOOK_NIGHT = "0";
const towns = (process.env.WHOLE || "midwood").split(","), step = +process.env.STEP || 4;
const { SCENES, session } = require("./look.js"), fs = require("fs"), path = require("path");
(async () => {
  await session("640x360", async h => { for (const id of towns) {
    await SCENES[id](h);
    const url = await h.pg.evaluate(async ({ step }) => {
      const G = await import("./js/features/minimap/ground.js"), K = await import("./js/features/world/mapkit.js"), ctx = window.__lulu3d.ctx, T = ctx.town, P = T.plan;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const st of P.STREETS) { const e = K.streetEnds(st); for (const p of [e.a, e.b]) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } }
      const pad = 70, w = Math.min(1500, Math.max(x1 - x0, z1 - z0) + pad * 2), px = 1200, k = px / w, c = P.world((x0 + x1) / 2, (z0 + z1) / 2, {});
      const mk = () => { const q = document.createElement("canvas"); q.width = q.height = px; return q; }, a = mk(), b = mk();
      const V = { g: a.getContext("2d"), px, k, cx: c.x, cz: c.z, pal: K.PAL.day, s: T.attached ? T.highwayS : NaN }; for (const _ of G.drawGround(V)); 
      const g = b.getContext("2d"); g.fillStyle = "#222"; g.fillRect(0, 0, px, px); const seen = {};
      for (let i = 0; i < px / k; i += step) for (let j = 0; j < px / k; j += step) { const x = c.x + (px / 2 - (i + step / 2) * k) / k, z = c.z + (px / 2 - (j + step / 2) * k) / k; let why = null; try { why = ctx.unstuck.normal(x, z, "foot"); } catch (e) { why = "err"; }
        seen[why] = (seen[why] || 0) + 1; g.fillStyle = why == null ? "#fff" : /water|lake/.test(why) ? "#4aa8ff" : /tree|bush/.test(why) ? "#6c6" : /block/.test(why) ? "#b98" : /collider/.test(why) ? "#a42" : "#777"; g.fillRect(i * k, j * k, step * k + 0.5, step * k + 0.5); }
      const o = document.createElement("canvas"); o.width = px * 2 + 10; o.height = px; const q = o.getContext("2d"); q.drawImage(a, 0, 0); q.drawImage(b, px + 10, 0); console.log(T.id, JSON.stringify(seen)); return { url: o.toDataURL("image/jpeg", 0.85), seen };
    }, { step });
    const f = path.resolve(process.env.LOOK_OUT || "smoke-shots/minimap", `whole-${id}.jpg`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(url.url.split(",")[1], "base64")); console.log(id, JSON.stringify(url.seen).slice(0, 700)); } });
})();
