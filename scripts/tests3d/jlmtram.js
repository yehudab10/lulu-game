// 🚋 JERUSALEM'S LIGHT RAIL, AS A PLAYER MEETS IT (ci/jlm3 — the owner, 2026-12-06: "The light rail moves the camera too much
// for Lulu and also it seems that it's not possible to get on and that it goes through things. People in Jerusalem streets
// aren't real … don't have the same types of faces as regular people").
//   CAMERA   beside the track / walking beside it / walking + standing on a platform while a tram passes or comes in,
//            upright + sideways: the camera keeps its distance (no reversals, no step > 0.5 m, never > 12 m away) and she
//            stays on screen — the old stop shot flew it 20–28 m down the street and back
//   BOARD    the tram stands ≥ 12 s with its platform doors OPEN; ✋ RIDE from anywhere on the island (the bench's end too);
//            the bench says when the next one comes; sitting on the bench when it comes, the ✋ is RIDE; on board, ✋ =
//            stay on one more stop; she gets off where she chose
//   SWEEP    the tram's swept box along its whole run: no collider, no solid thing (merged walls, posts, shelters, the
//            terminus' buffers, the hotel), no person who stands about the city inside it
//   ON TRACK standing on the track as one comes: the bell, the nudge — she is never inside it
//   PEOPLE   the people standing about the city are the crowd's own (full rigs near her), ✋ SAY HI answers in Jerusalem's lines
//   BUDGET   Zion Square with a tram in, upright + sideways: ≤ 260 draw calls, ≤ 600k triangles
const REV = 0.25;
function analyse(rows) {
  const revT = [];
  let dir = 0, hi = rows.length ? rows[0].d : 0, lo = hi;
  for (const r of rows) {
    const x = r.d;
    if (dir >= 0) { if (x > hi) hi = x; if (x < hi - REV) { if (dir > 0) revT.push(r.t); dir = -1; lo = x; } }
    if (dir <= 0) { if (x < lo) lo = x; if (x > lo + REV) { if (dir < 0) revT.push(r.t); dir = 1; hi = x; } }
  }
  let jump = 0;
  for (let i = 1; i < rows.length; i++) { const a = rows[i - 1].rel, b = rows[i].rel; jump = Math.max(jump, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const ds = rows.map(r => r.d);
  return { rev: revT.length, jump: +jump.toFixed(2), dMin: +Math.min(...ds).toFixed(2), dMax: +Math.max(...ds).toFixed(2), off: rows.filter(r => !r.on).length, n: rows.length, tramMin: +Math.min(...rows.map(r => r.tr)).toFixed(1) };
}
module.exports = {
  name: "jlmtram", fast: "real",      // (the trams run on the DEVICE's clock: rushed frames left them behind: "60 frames later" was under a second, and she rode past the test's patience)
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    await t.frames(20);
    await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/town/rail.js"), import("./js/features/town/plan.js"), import("three")]).then(([M, R, P, THREE]) => {
      const ctx = M.ctx, D = window.__jp = { on: false, rows: [], ev: [] }, v = new THREE.Vector3();
      M.on("town:tramBell", e => D.ev.push(["bell", e.at])); M.on("town:tramNudge", () => D.ev.push(["nudge"]));
      M.hook("prerender", () => { if (!D.on) return; const F = ctx.foot.debug.F, cam = ctx.camera, c = cam.position, T = ctx.town.debug.S.T, lp = P.toLocal(F.pos.x, F.pos.z, {});
        let tr = 99; for (const x of T.trains) if (x.obj.visible) tr = Math.min(tr, Math.max(0, Math.abs(x.z - lp.z) - x.half));
        cam.updateMatrixWorld(); v.set(F.pos.x, 1.2, F.pos.z).project(cam);
        // (inside any tram's body? the on-track check)
        let inside = false; for (const x of T.trains) { if (!x.obj.visible) continue; const cx = T.rail.x + x.cfg.track; if (Math.abs(lp.x - cx) < 1.3 && Math.abs(lp.z - x.z) < x.half - 0.2) inside = true; }
        D.rows.push({ t: ctx.time, d: Math.hypot(c.x - F.pos.x, c.y - 1.2, c.z - F.pos.z), rel: [c.x - F.pos.x, c.y, c.z - F.pos.z], on: Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1, tr, inside }); });
      window.__jpR = R; window.__jpP = P; return true; })`);
    const put = (along, d, h) => g(`(() => { const D = ctx.town.debug, p = D.pt("Yaffo St", ${along}, ${d}), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return { x, z }; })()`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    // bring a tram (dir: +1 / −1 / 0 either) to `ahead` m before local z along its run → seconds skipped
    const tramTo = async (z, ahead, dir = 0) => {
      const w = await g(`(() => { const R = window.__jpR, T = ctx.town.debug.S.T, now = R.railNow(); let best = 1e9; for (const tr of T.trains) { if (${dir} && tr.cfg.dir !== ${dir}) continue; for (let s = 0; s < 400; s += 0.25) { const r = R.railAt(tr, now + s, {}); if (r.on && Math.abs((${z} - r.z) * tr.cfg.dir - ${ahead}) < 1.5) { best = Math.min(best, s); break; } } } return best; })()`);
      if (w < 1e8) await t.L(`window.__jpR.railSkip(${w})`);
      return w;
    };
    const rec = async (frames, stick) => {
      await g(`(window.__jp.rows = [], window.__jp.on = true, true)`);
      if (stick) await t.stick(stick[0], stick[1]);
      await t.frames(frames);
      await t.stick(0, 0);
      await g(`(window.__jp.on = false, true)`);
      return analyse(await g(`window.__jp.rows.slice(3)`));
    };

    await step("camera", async () => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        const o = w < h ? "upright" : "sideways";
        const runs = [
          ["standing beside the track, looking along it", -100, 5.2, 0, -100, 45, null],
          ["standing beside the track, looking across it", -100, 5.2, Math.PI / 2, -100, 45, null],
          ["walking beside the track", -60, 5.2, 0, -60, 55, [0, -1]],
          ["walking along a platform as a tram comes in", -58, -0.3, 0, -45, 50, [0, -0.6]],
          ["standing on a platform as a tram comes in", -45, -0.3, Math.PI / 2, -45, 50, null],
        ];
        for (const [what, al, d, hd, z, ah, stick] of runs) {
          await put(al, d, hd); await t.frames(20); await tramTo(z, ah);
          const a = await rec(330, stick);
          console.log(`    · ${o} ${what}: ${JSON.stringify(a)}`);
          t.check(`${o}, ${what}: the camera holds its distance (reversals ${a.rev}, step ≤ 0.5 m: ${a.jump}, ≤ 12 m away: ${a.dMax}) and she stays on screen (${a.n - a.off}/${a.n})`,
            a.rev <= 1 && a.jump <= 0.5 && a.dMax <= 12 && a.off === 0, JSON.stringify(a));
        }
        if (o === "upright") await t.shot("platform-upright"); else await t.shot("platform-sideways");
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    });

    await step("board", async () => {
      const dw = await g(`(() => { const R = window.__jpR, T = ctx.town.debug.S.T; return T.trains.map(tr => { const P = tr.prof || R.railProfile(tr); let run = 0, best = 0; for (const s of P.st) { run = s ? run + 1 : 0; best = Math.max(best, run); } return +(best * 0.1).toFixed(1); }); })()`);
      t.check(`the tram stands at a stop long enough to get on (≥ 12 s: ${dw.join(" / ")} s)`, dw.every(x => x >= 12), JSON.stringify(dw));
      // a tram westbound comes into Zion Square: its doors open on the island side while it stands there
      await put(-45, -0.3, Math.PI / 2);
      await tramTo(-45, 4, -1); await t.frames(60);
      const doors = await g(`(() => { const T = ctx.town.debug.S.T, tr = T.trains.find(x => x.cfg.dir < 0); return { state: tr.state, open: tr.obj.userData.doors.open.visible, shut: tr.obj.userData.doors.shut.visible, side: tr.obj.userData.doors.side }; })()`);
      t.check(`standing at the stop its doors are open on the island's side (${JSON.stringify(doors)})`, doors.state === "dwell" && doors.open && !doors.shut && doors.side === -1, JSON.stringify(doors));
      await t.shot("doors-open");
      // ✋ RIDE from anywhere on the island, even beside the bench
      const labs = [];
      for (const [al, d] of [[-45, -0.3], [-57, 0.4], [-33, -0.6], [-47.2, -0.5], [-45, 0.9]]) { await put(al, d, 0); await t.frames(2); labs.push(await label()); }
      t.check(`✋ RIDE → the next stop from anywhere on the platform (${labs.join(" | ")})`, labs.every(l => /RIDE → (HADAVIDKA|CITY HALL)/.test(l || "")), JSON.stringify(labs));
      // board, stay on one more stop (✋ while riding), get off there
      await put(-45, -0.3, 0); await t.frames(2);
      const first = (await label() || "").split("→ ")[1];
      const plan = await g(`(() => { const S = ctx.useit.debug.station, T = ctx.town.debug.S.T, tr = T.trains.find(x => x.cfg.dir < 0), s = S.ST.list.find(q => q.name === "ZION SQUARE"); return S.stopsAfter(tr, s).map(q => q.name); })()`);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__off = null; if (!window.__offOn) { window.__offOn = true; m.on("useit:trainOff", e => { window.__off = e; }); } })`);
      await t.key("e");
      t.check(`she gets on (✋ said → ${first})`, await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding`, "riding", 4000));
      await t.frames(90);
      const pr = await t.L(`(document.querySelector(".hud-slot.bottom .prompt") || {}).textContent || ""`);
      t.check(`on board the ✋ offers to stay on ("${pr.trim()}")`, /STAY ON → /.test(pr), pr);
      await t.key("e"); await t.frames(4);
      const want = plan[1] || plan[0];
      const diag = () => g(`(() => { const S = ctx.useit.debug.station, R = window.__jpR, rd = S.ST.riding; return { riding: !!rd, to: rd && S.ST.list[rd.to] && S.ST.list[rd.to].name, tr: rd && (() => { const r = R.railAt(rd.tr, R.railNow(), {}); return { on: r.on, z: r.z && +r.z.toFixed(1), dwell: r.dwell }; })(), phase: ctx.foot.debug.F.phase }; })()`);
      console.log("    · after the stay-on press: " + JSON.stringify(await diag()));
      const offOk = await t.until(`!!window.__off`, "off at her stop", 90000);
      t.check(`…stayed on: she gets off at ${want}, the stop she picked`, offOk && (await t.L(`window.__off && window.__off.at`)) === want, JSON.stringify({ off: await t.L(`window.__off`), plan, diag: await diag() }));
      await t.frames(30);
      t.check("…on the island, not in a tram", await g(`(() => { const P = window.__jpP, T = ctx.town.debug.S.T, lp = P.toLocal(ctx.foot.pos.x, ctx.foot.pos.z, {}); return Math.abs(lp.x - T.rail.x) < 2.2; })()`));
    });

    await step("bench", async () => {
      // the bench: its ✋ says when the next tram comes; sitting there when it comes in, the ✋ is RIDE (one press)
      await tramTo(-45, 60, -1);
      await put(-45, 0.45, -Math.PI / 2);      // (bench: local x + 0.45, zc − 2.2 → stand at its front)
      await g(`(() => { const S = ctx.useit.debug.station, s = S.ST.list.find(q => q.name === "ZION SQUARE"), F = ctx.foot.debug.F; const x = s.seat.x + Math.sin(s.seat.rot) * 0.75, z = s.seat.z + Math.cos(s.seat.rot) * 0.75; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = s.seat.rot + Math.PI; return true; })()`);
      await t.frames(40);
      const bl = await label();
      t.check(`the bench's ✋ says when the next tram comes ("${bl}")`, /WAIT FOR THE TRAM · \d:\d\d/.test(bl || ""), String(bl));
      await t.key("e"); await t.frames(40);
      t.check("she sits on the stop's bench", await g(`!!ctx.useit.sitting`));
      await t.until(`!!__lulu3d.ctx.useit.debug.station.qIn(__lulu3d.ctx.useit.debug.station.ST.list.find(q => q.name === "ZION SQUARE"), true)`, "the tram comes in", 30000);
      await t.frames(10);
      const pr = await t.L(`(document.querySelector(".hud-slot.bottom .prompt") || {}).textContent || ""`);
      t.check(`sitting there as it comes in, the ✋ is the tram's ("${pr.trim()}")`, /RIDE → /.test(pr), pr);
      await t.key("e");
      t.check("one press: up off the bench and on the tram", await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding`, "riding from the bench", 4000));
      await t.until(`!__lulu3d.ctx.useit.debug.station.ST.riding`, "off again", 60000);
      await t.frames(20);
    });

    await step("sweep", async () => {
      // the tram's swept box along its whole run vs colliders, solid geometry, the people who stand about the city
      const sw = await t.L(`import("three").then(THREE => { const ctx = __lulu3d.ctx, P = window.__jpP, T = ctx.town.debug.S.T, RL = T.rail, bad = [], seen = new Set();
        const zMin = Math.min(...T.trains.map(tr => tr.z0)) + 30, zMax = Math.max(...T.trains.map(tr => tr.z1 + tr.half));
        const inBox = (lx, lz, y, pad = 0) => { if (lz < zMin || lz > zMax) return false; for (const tr of T.trains) { const cx = RL.x + tr.cfg.track; if (Math.abs(lx - cx) < 1.42 + pad && (y == null || (y > 0.3 && y < 3.4))) return true; } return false; };
        const note = (what) => { if (!seen.has(what) && bad.length < 12) { seen.add(what); bad.push(what); } };
        // colliders (the town's grid + jerusalem's own)
        for (let z = zMin; z < zMax; z += 2) for (const tr of T.trains) { const w = P.toWorld(RL.x + tr.cfg.track, z, {}); for (const c of T.near(w.x, w.z)) { if (c.off) continue; const l = P.toLocal(c.x, c.z, {}); if (inBox(l.x, l.z, null, c.r)) note("collider " + c.kind + " @" + Math.round(l.z)); } }
        // solid geometry (merged meshes + instances): any vertex inside the box at body height
        const v = new THREE.Vector3(), m = new THREE.Matrix4(), skip = o => { for (let x = o; x; x = x.parent) if (/^(Tram|HomesCrowd|Lulu|useit_stations)/.test(x.name || "") || x === ctx.foot.debug.F.lulu.obj) return true; return false; };
        let verts = 0;
        ctx.scene.traverse(o => { if (!o.isMesh || !o.visible || skip(o)) return; const pos = o.geometry && o.geometry.attributes.position; if (!pos) return; o.updateMatrixWorld();
          const n = o.isInstancedMesh ? o.count : 1;
          for (let k = 0; k < n; k++) { if (o.isInstancedMesh) { o.getMatrixAt(k, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
            for (let i = 0; i < pos.count; i += (pos.count > 60000 ? 2 : 1)) { v.fromBufferAttribute(pos, i).applyMatrix4(m); verts++; if (v.y < 0.3 || v.y > 3.4) continue; const l = P.toLocal(v.x, v.z, {}); if (inBox(l.x, l.z, v.y)) { note([o.name || o.type + ":" + o.geometry.type + ":" + (o.material.name || o.material.type) + (o.material.map ? ":picture" : "") + " #" + pos.count, o.parent && o.parent.name, o.parent && o.parent.parent && o.parent.parent.name].filter(Boolean).join("<") + " @" + Math.round(l.z) + " x" + l.x.toFixed(1) + " y" + v.y.toFixed(1)); break; } } } });
        // the people standing about (the crowd's standers) + the walkers' lanes
        const C = ctx.homes.debug && ctx.homes.debug.CR; let ppl = 0;
        if (C) for (const p of C.peds) { if (!p.stand) continue; const l = P.toLocal(p.x, p.z, {}); ppl++; if (inBox(l.x, l.z, null, 0.35)) note("person " + p.type + " @" + Math.round(l.z)); }
        return { bad, verts, ppl, zMin: Math.round(zMin), zMax: Math.round(zMax) }; })`);
      t.check(`the tram's swept box (z ${sw.zMin}…${sw.zMax}) is clear: no collider, no solid thing, no person (${sw.verts} vertices, ${sw.ppl} people checked)`, sw.bad.length === 0 && sw.ppl > 50, JSON.stringify(sw));
    });

    await step("walkers", async () => {
      // the walkers (who DO cross Yaffo, along Strauss St): over a few minutes of trams, nobody is ever inside one — they wait
      await g(`(() => { const D = ctx.town.debug, p = D.pt("Yaffo St", -100, 9.4), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })()`);
      await t.L(`Promise.all([import("./js/core/ctx.js")]).then(([M]) => { const ctx = M.ctx, P = window.__jpP, W = window.__jw = { n: 0, hit: 0, held: 0, who: [] }; if (window.__jwOn) return; window.__jwOn = true;
        M.hook("prerender", () => { if (!W.on) return; const T = ctx.town.debug.S.T, C = ctx.homes.debug.CR; W.n++;
          for (const p of C.peds) { if (p.kind === "bike" || !p.out) continue; if (p.held > 0) W.held++; const l = P.toLocal(p.x, p.z, {});
            for (const tr of T.trains) { if (!tr.obj.visible) continue; const cx = T.rail.x + tr.cfg.track; if (Math.abs(l.x - cx) < 1.4 && Math.abs(l.z - tr.z) < tr.half) { W.hit++; if (W.who.length < 6) W.who.push(p.type + "@" + Math.round(l.z)); } } } }); })`);
      await g(`(window.__jw.on = true, true)`);
      for (let k = 0; k < 4; k++) { await tramTo(-100, 45); await t.frames(240); }
      await g(`(window.__jw.on = false, true)`);
      const W = await g(`window.__jw`);
      t.check(`nobody walking is ever inside a tram (${W.hit} person-frames in ${W.n} frames; ${W.held} waiting at its edge)`, W.hit === 0 && W.n > 500, JSON.stringify(W));
    });

    await step("on track", async () => {
      await put(-120, -2.7, Math.PI);          // (on the westbound track — x +2.7: right of +z is −x — facing back at it)
      await t.frames(30);                      // (her camera settles from the walkers' spot 20 m off before we measure it)
      await g(`(window.__jp.ev = [], true)`);
      await tramTo(-120, 50, -1);
      const a = await rec(260, null);
      const ev = await g(`window.__jp.ev`);
      const ins = await g(`window.__jp.rows.filter(r => r.inside).length`);
      t.check(`on the track as it comes: the bell rings (${JSON.stringify(ev)})`, ev.some(e => e[0] === "bell"), JSON.stringify(ev));
      t.check(`…she's nudged aside, never inside it, the camera gliding with her (${ins} frames inside; nudged: ${ev.some(e => e[0] === "nudge")}; it passed within ${a.tramMin} m; camera step ${a.jump} m)`, ins === 0 && ev.some(e => e[0] === "nudge") && a.tramMin < 1 && a.jump <= 0.6, JSON.stringify(a));
    });

    await step("people", async () => {
      await g(`(() => { const D = ctx.town.debug, p = D.pt("Ben Yehuda St", 30, 0), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })()`);
      await t.frames(60);
      const ci = await g(`(() => { const C = ctx.homes.debug.CR; return { stand: C.peds.filter(p => p.stand).length, near: C.stats.near, nearCap: C.nearCap, nearR: C.nearR }; })()`);
      t.check(`Jerusalem's people standing + sitting about are the crowd's own (${ci.stand} of them; ${ci.near} drawn as full figures near her)`, ci.stand > 80 && ci.near >= 10, JSON.stringify(ci));
      // ✋ SAY HI to someone at a café table on Ben Yehuda → a Jerusalem line
      // (ci/jlm3 landing 3: the six café regulars of features/jerusalem/do.js offer ☕ SIT WITH THEM instead — try the next sitter, then someone standing)
      let lab = null;
      for (let i = 0; i < 60; i++) {
        const who = await g(`(() => { const C = ctx.homes.debug.CR; const p = C.peds.filter(p => p.stand && (p.sit ? ${i} < 30 : ${i} >= 30))[${i} % 30]; if (!p) return null; const F = ctx.foot.debug.F, a = p.h; const x = p.x + Math.sin(a) * 1.2, z = p.z + Math.cos(a) * 1.2; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return { x: p.x, z: p.z }; })()`);
        if (!who) continue;
        await t.frames(20);
        lab = await label();
        if (/SAY HI/.test(lab || "")) break;
      }
      t.check(`✋ SAY HI to someone sitting or standing about ("${lab}")`, /SAY HI/.test(lab || ""), String(lab));
      await t.L(`import("./js/features/town/towns/jerusalem-lines.js").then(m => { window.__jt = [].concat(...Object.values(m.CROWD_TALK)); const c = __lulu3d.ctx, o = c.foot.say; window.__said = []; if (!c.foot.__sayWrap) { c.foot.__sayWrap = true; c.foot.say = (obj, text, ...a) => { (window.__said || []).push(text); return o(obj, text, ...a); }; } })`);
      await t.key("e"); await t.frames(20);
      const said = await t.L(`(window.__said || []).join(" | ")`);
      t.check(`…and they answer in Jerusalem's own lines ("${said.slice(0, 90)}")`, window_has(said, await t.L(`window.__jt`)), said.slice(0, 200));
      await t.shot("people-zion");
    });

    await step("budget", async () => {
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        await put(-30, -9.4, Math.PI); await tramTo(-45, 10); await t.frames(30);
        await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; } window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
        await t.frames(90);
        const pf = await t.L(`(() => { const P = window.__pf; window.__pf = null; return { calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
        const o = w < h ? "upright" : "sideways";
        console.log(`    · budget ${o}: ${JSON.stringify(pf)}`);
        t.check(`the budget at Zion Square with a tram, ${o}: ${pf.maxCalls} draw calls (≤ 260), ${Math.round(pf.maxTris / 1000)}k triangles (≤ 600k)`, pf.maxCalls <= 260 && pf.maxTris <= 600000, JSON.stringify(pf));
      }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    });
  },
};
function window_has(said, lines) { return !!said && (lines || []).some(l => said.includes(l.slice(0, 24))); }
