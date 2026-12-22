// 🎞️ WHAT THE POSE STEP COSTS (ci/glowup3) — it runs every frame for every person on screen. Old against new IN ONE PAGE, switched every
// round (separate runs are noisier than the difference), + what it allocates (a sampling heap profile of the pose functions alone).
//   POSEPERF_OLD=<folder of another copy of the game, e.g. a worktree of main>   → the comparison; without it only the garbage check runs
// (its core/people.js + features/lulu/person.js are put beside ours under other names while this runs, and removed again)
const fs = require("fs"), path = require("path");
const JS = path.resolve(__dirname, "..", "..", "3d", "js"), OLD = process.env.POSEPERF_OLD || "";
const PAIR = [["core/people.js", "core/people.old.tmp.js"], ["features/lulu/person.js", "features/lulu/person.old.tmp.js"]];
module.exports = {
  name: "poseperf",
  viewport: { width: 844, height: 390 },
  query: "&enable=foot,lulu,law,useit",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    try {
      if (OLD) for (const [a, b] of PAIR) fs.writeFileSync(path.join(JS, b), fs.readFileSync(path.join(OLD, "3d", "js", a), "utf8").replace(/core\/people\.js/g, "core/people.old.tmp.js"));
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
      await t.L(`Promise.all([import("three"), import("./js/core/people.js"), import("./js/models.js"), import("./js/features/lulu/person.js"), import("./js/features/useit/index.js")${OLD ? `, import("./js/core/people.old.tmp.js"), import("./js/features/lulu/person.old.tmp.js")` : ""}]).then(async ([T, P, M, L, U, P0, L0]) => { await M.ensureModels(["copPerson", "npcMan", "npcWoman", "luluPerson"]).catch(() => {}); window.__pf = { T, P, M, L, P0, L0 }; return true; })`);
      await g(`(() => { const W = window.__pf, { T, P } = W, cam = ctx.camera, f = cam.getWorldDirection(new T.Vector3()); f.y = 0; f.normalize(); W.box = []; W.lulu = [];
        const OPT = [{}, { walk: 1.2 }, { sit: true }, { talk: true }, { sit: true, talk: true }, { point: true }, { walk: 3 }, { cheer: true }];
        for (let i = 0; i < 48; i++) { const p = P.spawnPerson(["copPerson", "npcMan", "npcWoman"][i % 3]); p.obj.position.set(cam.position.x + f.x * 7 + (i % 8), 0, cam.position.z + f.z * 7 + (i >> 3)); ctx.scene.add(p.obj); W.box.push(p); }
        for (let i = 0; i < 4; i++) { const p = P.spawnPerson("luluPerson"); p.obj.position.set(cam.position.x + f.x * 6 + i, 0, cam.position.z + f.z * 6); ctx.scene.add(p.obj); p.every = () => 1; W.lulu.push(p); }
        ctx.scene.updateMatrixWorld(true);
        // (n frames for everyone; every 40th frame a third of them change what they do, as a busy room does)
        W.run = (list, n) => { for (let k = 0; k < n; k++) { const ph = (k / 40) | 0; for (let i = 0; i < list.length; i++) list[i].update(1 / 30, OPT[(i + (i % 3 === 0 ? ph : 0)) % OPT.length]); } };
        const proto = (A, B) => { const keep = {}, other = {}; for (const k of Object.getOwnPropertyNames(B.prototype)) if (k !== "constructor" && k !== "acting") { keep[k] = Object.getOwnPropertyDescriptor(A.prototype, k); other[k] = Object.getOwnPropertyDescriptor(B.prototype, k); }
          return on => { const S = on ? other : keep; for (const k in S) { if (S[k]) Object.defineProperty(A.prototype, k, S[k]); } }; };
        if (W.P0) { const a = proto(P.Person, W.P0.Person), b = proto(W.L.LookPerson, W.L0.LookPerson); W.old = on => { a(on); b(on); }; }
        W.run(W.box, 200); W.run(W.lulu, 200); return true; })()`);
      if (OLD) {
        const R = await g(`(() => { const W = window.__pf, out = {};
          for (const [name, list, n] of [["box", W.box, 60], ["lulu", W.lulu, 60]]) {
            const T = [[], []]; for (const o of [true, false, true, false]) { W.old(o); W.run(list, 300); }
            for (let r = 0; r < 160; r++) { const o = (r + (r >> 1)) % 2 === 0; W.old(o); W.run(list, 4); const t0 = performance.now(); W.run(list, n); T[o ? 0 : 1].push((performance.now() - t0) * 1000 / (n * list.length)); }
            W.old(false); const q = (a, p) => { a.sort((x, y) => x - y); return +a[Math.floor(a.length * p)].toFixed(2); };
            out[name] = { oldUs: [q(T[0], 0.25), q(T[0], 0.5), q(T[0], 0.75)], newUs: [q(T[1], 0.25), q(T[1], 0.5), q(T[1], 0.75)] }; }
          return out; })()`);
        console.log("   µs a person a frame [quarter, middle, three quarters]: " + JSON.stringify(R));
        for (const [k, r] of Object.entries(R)) t.check(`${k}: the pose step costs no more than before (${r.oldUs[1]} → ${r.newUs[1]} µs a person)`, r.newUs[1] <= r.oldUs[1] * 1.05 + 0.1, JSON.stringify(r));
      }
      // what it leaves behind: bytes sampled inside the pose functions over 600 frames × 52 people
      const cdp = await t.page.context().newCDPSession(t.page);
      const garbage = async () => { await cdp.send("HeapProfiler.startSampling", { samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); await g(`(window.__pf.run(window.__pf.box, 600), window.__pf.run(window.__pf.lulu, 600), true)`);
        const { profile } = await cdp.send("HeapProfiler.stopSampling"), by = {}; const walk = (n, on) => { const f = n.callFrame, me = on || /people(\.old\.tmp)?\.js|lulu\/person(\.old\.tmp)?\.js/.test(f.url); if (me && n.selfSize) by[f.functionName + " " + f.url.split("/").pop()] = (by[f.functionName + " " + f.url.split("/").pop()] || 0) + n.selfSize; for (const c of n.children) walk(c, me); }; walk(profile.head, false);
        const l = Object.entries(by).sort((a, b) => b[1] - a[1]); return { all: l.reduce((a, b) => a + b[1], 0), top: l.slice(0, 8).map(([k, v]) => `${k} ${Math.round(v / 1024)}k`) }; };
      if (OLD) { await g(`(window.__pf.old(true), true)`); const o = await garbage(); await g(`(window.__pf.old(false), true)`); console.log(`   garbage, the old step: ${(o.all / 600 / 52).toFixed(1)} bytes a person a frame · ${o.top.join(" · ")}`); }
      const n = await garbage(); console.log(`   garbage, this step: ${(n.all / 600 / 52).toFixed(1)} bytes a person a frame · ${n.top.join(" · ")}`);
      t.check(`the pose step leaves next to nothing behind (${(n.all / 600 / 52).toFixed(1)} bytes a person a frame)`, n.all / 600 / 52 < 40, n.top.join(" · "));
    } finally { for (const [, b] of PAIR) { try { fs.unlinkSync(path.join(JS, b)); } catch (e) { /* not there */ } } }
  },
};
