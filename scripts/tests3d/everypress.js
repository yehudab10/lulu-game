// ✋ EVERY ✋ IN EVERY ROOM ANSWERS (ci/polish-away). Walks into each room ctx.interiors knows, and presses every ✋ in it the way a player does
// (rt.use: the room is busy, then the action runs). A press that changes nothing a player could see or hear is a dead button.
// By itself: the rooms away from home (~4 min). All ~80 rooms take ~10 min in three shards; run them when you touch the rooms' engine.
//   EVERYPRESS=casino,bar  only these rooms (all = every room) · EVERYPRESS_SHARD=1/3  a third of them (three side by side) · EVERYPRESS_LIST=1  print what each press did
const AWAY = "casino,hotelLobby,hotelPlane,terminal,tkaCabin,benGurion,ilLobby,dent,schmaltz,potatoCellar,arcade,wallstGrill,wallstExchange,bar";
const ONLY = (process.env.EVERYPRESS || AWAY).split(",").filter(k => k && k !== "all"), LIST = !!process.env.EVERYPRESS_LIST, [SH, OF] = (process.env.EVERYPRESS_SHARD || "1/1").split("/").map(Number);
// Not a room to walk into like this (a train that has to come, a scene of its own), or somebody who only stands there with business she
// doesn't have in a test: a sentence to serve, a house on offer, a shop that's hers, a bunk in a named town.
const SKIP = /^(salon|subwayCar|subwayPlatform|subwayTrack|fedprison)$/, NEEDS = /^(realestateHouse\.realtor|worksRoom\.owner|playershop\.counter|ilHostel\.ilHostDesk|hotelLobby\.(use_lounger\d|poolLift))$/;
const fs = require("fs"), path = require("path");
const ALL = fs.readdirSync(path.join(__dirname, "..", "..", "3d", "js", "features")).filter(f => !/\.js$|^bugreport$/.test(f)).join(",") + ",all";
module.exports = {
  name: "everypress", viewport: { width: 844, height: 390 },
  query: "&randomCalls=0&enable=" + ALL,
  save2d: { totalCoins: 50000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low", calm: true } },
  async run(t) {
    const g = t.game, R = `window.__interiors.room`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    const ids = (await g(`Object.keys(ctx.interiors).filter(k => ctx.interiors[k] && typeof ctx.interiors[k].enter === "function")`)).filter(k => !SKIP.test(k) && (!ONLY.length || ONLY.includes(k))).filter((k, i) => i % OF === SH - 1);
    if (LIST) console.log("rooms: " + ids.join(" "));
    await t.L(`Promise.all([import("./js/core/save.js"), import("./js/core/dialog.js"), import("./js/hud.js")]).then(([s, d, h]) => { window.__ep = { s, d, h, n: 0, dom: 0 };
      new MutationObserver(l => { for (const m of l) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (e && !e.closest("canvas") && !e.closest(".prompt") && !e.closest("#touch") && !e.closest(".int-hint")) window.__ep.dom++; } }).observe(document.body, { childList: true, subtree: true, characterData: true }); return true; })`);
    const enter = async id => {
      await t.L(`(() => { try { window.__ep.d.closeDialog(); } catch (e) {} return true; })()`);
      if (await g(`L3.state`) !== "footRun") {
        await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(6);
        await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
        await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
      }
      const err = await g(`(() => { try { ctx.interiors[${JSON.stringify(id)}].enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }); return ""; } catch (e) { return String(e); } })()`);
      if (err) return err;
      for (let i = 0; i < 60; i++) { if (await g(`!!(L3.state === "interior" && ${R} && ${R}.ready)`)) break; await t.frames(6); }
      if (!await g(`!!(L3.state === "interior" && ${R} && ${R}.ready)`)) return "never ready: " + await g(`L3.state`);
      await calm(); return "";
    };
    /** Whatever is being said or played: through it, politely (the last answer is always "no thanks"). */
    const calm = async (n = 25) => { for (let i = 0; i < n; i++) {
      const s = await t.L(`(() => { const L = window.__lulu3d, r = window.__interiors.room; if (L.state !== "interior" || !r) return "out";
        if (L.ctx.dialogOpen) { const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden"); if (o.length) o[o.length - 1].click(); else document.querySelector("#dialog").click(); return "dialog"; }
        return r.busy || r.mode || r.lock || r.auto || r.leaving || window.__ep.h.screenOpen() ? "busy" : ""; })()`);
      if (!s) return true; if (s === "out") return false; await t.frames(5);
    } return false; };
    const dead = [], noRoom = [];
    for (const id of ids) {
      const e = await enter(id);
      if (e) { noRoom.push(id + " (" + e.slice(0, 80) + ")"); if (LIST) console.log(`✗ ${id}: ${e.slice(0, 160)}`); continue; }
      const real = await g(`${R}.def.id`);
      const hots = await g(`${R}.hots.map(h => h.id)`), seen = new Set();
      for (const h of hots) {
        if (seen.has(h)) continue; seen.add(h);
        if (!await g(`!!(L3.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === ${JSON.stringify(real)} && !${R}.busy && !${R}.mode && !${R}.lock && !ctx.dialogOpen && !${R}.leaving)`)) { await g(`(L3.setState("footRun", { resume: "interior" }), true)`).catch(() => 0); await t.frames(4); if (await enter(id)) break; }
        const r = await t.L(`(() => { const L = window.__lulu3d, ctx = L.ctx, r = window.__interiors.room, h = r.hots.find(h => h.id === ${JSON.stringify(h)}); if (!h) return "gone"; if (h.enabled && !h.enabled(r)) return "off";
          const E = window.__ep, p = r.lulu.obj.position; E.hits = []; if (!r.__ep) { r.__ep = 1; for (const k of ["bubble", "burst", "walkTo", "hold", "leave"]) if (typeof r[k] === "function") { const f = r[k].bind(r); r[k] = (...a) => { E.hits.push(k); return f(...a); }; } const act = r.lulu.act; if (act) r.lulu.act = (...a) => { E.hits.push("act"); return act.apply(r.lulu, a); }; }
          const who = h.who && r.byId[h.who], x = who ? who.p.obj.position.x : h.x, z = who ? who.p.obj.position.z : h.z; p.x = x; p.z = z + (who ? 0.8 : 0); if (r.collide) try { r.collide(p, 0.3); } catch (e) {}
          E.b = { coins: E.s.wallet.coins, dom: E.dom, x: p.x, z: p.z, pose: JSON.stringify(r.luluPose || null), hots: r.hots.length, label: typeof h.label === "function" ? h.label(r) : h.label };
          r.use(h); return "used:" + E.b.label; })()`);
        if (!/^used/.test(r)) { if (LIST) console.log(`  ${id}.${h}: ${r}`); continue; }
        await t.frames(14);
        const d = await t.L(`(() => { const L = window.__lulu3d, r = window.__interiors.room, E = window.__ep, b = E.b, o = [...new Set(E.hits)]; if (L.state !== "interior" || !r) return ["left"]; const p = r.lulu.obj.position;
          if (L.ctx.dialogOpen) o.push("dialog"); if (r.busy) o.push("busy"); if (r.mode) o.push("mode"); if (r.lock) o.push("lock"); if (r.auto) o.push("auto"); if (r.leaving) o.push("leaving"); if (E.h.screenOpen()) o.push("screen");
          if (E.s.wallet.coins !== b.coins) o.push("coins"); if (JSON.stringify(r.luluPose || null) !== b.pose) o.push("pose"); if (r.hots.length !== b.hots) o.push("hots"); if (Math.hypot(p.x - b.x, p.z - b.z) > 0.2) o.push("moved"); if (E.dom - b.dom > 0) o.push("dom" + (E.dom - b.dom)); return o; })()`);
        const real_ = d.filter(x => !/^dom/.test(x));
        if (LIST) console.log(`  ${real_.length ? " " : "☠"} ${id}.${h} "${r.slice(5)}": ${d.join(" ")}`);
        if (!real_.length && !NEEDS.test(`${id}.${h}`)) dead.push(`${id}.${h} "${r.slice(5)}" [${d.join(" ")}]`);
        await calm();
      }
      if (LIST) console.log(`✓ ${id} (${seen.size})`);
      if (await g(`L3.state`) === "interior") { await g(`(L3.setState("footRun", { resume: "interior" }), true)`).catch(() => 0); await t.frames(4); }
    }
    t.check(`every ✋ in ${ids.length} rooms answers`, !dead.length, dead.join(" | "));
    t.check("every room opens", !noRoom.length, noRoom.join(" | "));
  },
};
