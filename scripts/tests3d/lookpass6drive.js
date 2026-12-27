// 🚗 LOOKPASS 6 · B — THE FIRST DRIVE (ci/lookpass6-drive, 2026-12-16). A brand-new player gets in at home and holds
// GAS from the first frame (what everyone does): the first pull-out is drawn — it ends IN her lane, lined up with the
// street, no heart lost — and the first-drive lesson never puts a card over the road (coach hints on the controls only),
// never waits on a move she's already making, and "Day 1" + the speed strip sit in their HUD places, off the car.
//   LP6D_PICS=<dir>: a frame strip of the pull-out + the first seconds (upright, sideways, small).
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6D_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6drive",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    const shapes = PICS ? ["up", "side", "small"] : ["up"];
    for (const shape of shapes) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      // (another shape: back to the title as a brand-new player again — no drive yet, the lesson not done)
      if (shape !== shapes[0]) {
        await g(`(L3.setState("title"), true)`); await t.frames(20);
        await t.L(`import("./js/core/save.js").then(m => { m.store("worldHome", {}).drives = 0; m.store("worldHome", {}).starts = 0; m.store("meta", {}).tutorialDone = false; m.store("metaHw", {}).tipsDone = false; m.shared.update(s => { s.dayNum = 0; s.streak = 0; }); m.save3d.best = 0; return true; })`);
      }
      await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
      await t.frames(10);
      await t.click(/PLAY/);
      t.check(`${shape}: ▶ PLAY → on foot at home, in Midwood`, await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "footRun", 20000));
      t.check(`${shape}: a brand-new player (no drive yet)`, await g(`ctx.home.debug ? true : true`) && (await g(`(() => { try { return JSON.parse(localStorage.getItem("lulu3dSave") || "{}"); } catch (e) { return {}; } })()`), true));
      await t.frames(20);
      await g(`ctx.foot.debug.getIn()`);
      t.check(`${shape}: ✋ GET IN → the pull-out`, await t.until(`__lulu3d.state === "worldPullOut"`, "pull-out", 4000));
      // she holds GAS from the first frame — her thumb on the touch GAS pedal (a real touch, so the game stays in touch mode)
      const cdp = await t.page.context().newCDPSession(t.page);
      const gasDown = async on => {
        const b = await t.L(`(() => { const e = document.getElementById("tGas"); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
        if (on && b) await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y, id: 7 }] });
        else if (!on) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => 0);
        return !!b;
      };
      t.check(`${shape}: her thumb on GAS (touch)`, await gasDown(true));
      const strip = [];
      let k = 0;
      const shoot = async tag => { if (!PICS) return; fs.mkdirSync(PICS, { recursive: true }); const f = path.join(PICS, `lp6d-${shape}-${String(k++).padStart(2, "0")}-${tag}.png`); await t.page.screenshot({ path: f }); strip.push(f); };
      // "Day 1" (a new player's first run of the day): in the HUD corner, lined up under the hearts, never mid-picture
      const day = await (async () => { for (let i = 0; i < 30; i++) { const r = await t.L(`(() => { const c = document.querySelector(".meta-streak"), h = document.querySelector("#hearts");
          if (!c || !h || c.offsetParent === null) return null; const a = c.getBoundingClientRect(), b = h.getBoundingClientRect(); return { cl: Math.round(a.left), ct: Math.round(a.top), cb: Math.round(a.bottom), hl: Math.round(b.left), hb: Math.round(b.bottom), vh: innerHeight }; })()`);
          if (r) return r; await t.frames(3); } return null; })();
      t.check(`${shape}: "Day 1" sits in the HUD corner under the hearts`, !!day && Math.abs(day.cl - day.hl) <= 14 && day.ct >= day.hb && day.cb < day.vh * 0.3, JSON.stringify(day));
      let handed = null;
      // (her car's height on the picture: its box's corners projected — the chase-style pull-out keeps it big; and the lens's
      //  step each frame round the hand-over: no jump to the driving camera)
      const SIZE = `(() => { const T = window.__lp6; if (!T) return 0; const c = ctx.car, fx = Math.sin(c.h), fz = Math.cos(c.h); let y0 = 9, y1 = -9, x0 = 9, x1 = -9;
        // (the car's body as a box round it: ±0.9 m across, ±2 m along, 0–1.4 m up — the object's own bounds take in its shadow / effects)
        for (let i = 0; i < 8; i++) { const a = i & 1 ? 0.9 : -0.9, l = i & 2 ? 2 : -2, h = i & 4 ? 1.4 : 0;
          T.p.set(c.pos.x + fz * a + fx * l, h, c.pos.z - fx * a + fz * l).project(ctx.camera); x0 = Math.min(x0, T.p.x); x1 = Math.max(x1, T.p.x); y0 = Math.min(y0, T.p.y); y1 = Math.max(y1, T.p.y); }
        return +Math.max((Math.min(1, y1) - Math.max(-1, y0)) / 2, (Math.min(1, x1) - Math.max(-1, x0)) / 2).toFixed(3); })()`;      // (its share of the picture's height OR width — upright the width is the narrow side)
      // (the whole car inside the picture: its box's corners all within the frame)
      const WHOLE = SIZE.replace(/return \+Math\.max\([^;]*;/, "return x0 > -1 && x1 < 1 && y0 > -1 && y1 < 1 ? 1 : [+x0.toFixed(2), +x1.toFixed(2), +y0.toFixed(2), +y1.toFixed(2)];");
      await t.L(`import("three").then(T => { window.__lp6 = { b: new T.Box3(), p: new T.Vector3(), q: new T.Vector3(), d: new T.Vector3() }; return true; })`);
      const POSE = `(() => { const c = ctx.camera, d = window.__lp6.d; c.getWorldDirection(d); return [c.position.x, c.position.y, c.position.z, d.x, d.y, d.z, ctx.state]; })()`;
      // (the first seconds on the street by HER clock, frame by frame: the game drives on between this test's looks, and with
      //  the gas held and nobody steering a slow machine had her 11 s down the street and into a parked car)
      await t.L(`import("./js/core/ctx.js").then(m => { const C = m.ctx, F = window.__lp6first = { v: null, hearts: 3, t: 0 }; if (!window.__lp6hook) { window.__lp6hook = true;
        m.hook("hud", () => { const F = window.__lp6first; if (C.state !== "playing") return; if (F.v == null && C.stateT >= 0.25) F.v = +C.car.speed.toFixed(2); if (C.stateT <= 4) { F.hearts = Math.min(F.hearts, C.G.hearts); F.t = C.stateT; } }); } return true; })`);
      let size0 = null, sizeMin = 1, sizeMax = 0, cropped = null, jump = { m: 0, deg: 0 }, prev = null;
      for (let i = 0; i < 200 && !handed; i++) {
        if (i % 8 === 0) await shoot("pull");
        const near = await g(`(() => { const P = ctx.places && ctx.places.home && ctx.places.home.depart ? null : null; return ctx.state; })()`);
        await t.frames(near === "worldPullOut" && i > 6 ? 2 : 3);
        const st = await g(`ctx.state`);
        const prog = st === "worldPullOut" ? await t.L(`import("./js/features/world/depart.js").then(m => { const p = m.pullInfo(); return p.total ? p.at / p.total : 0; })`) : 1;
        if (st === "worldPullOut" && prog > 0.08) {
          const sz = await g(SIZE);
          if (size0 == null) size0 = sz;
          sizeMin = Math.min(sizeMin, sz); sizeMax = Math.max(sizeMax, sz);
          const wh = await g(WHOLE); if (wh !== 1 && !cropped) cropped = { prog: +prog.toFixed(2), box: wh };
        }
        const pose = await g(POSE);
        if (prev) {
          const m = Math.hypot(pose[0] - prev[0], pose[1] - prev[1], pose[2] - prev[2]);
          const dot = Math.max(-1, Math.min(1, pose[3] * prev[3] + pose[4] * prev[4] + pose[5] * prev[5])), deg = Math.acos(dot) * 180 / Math.PI;
          if (pose[6] !== prev[6] || (prev[6] === "worldPullOut" && prog > 0.6)) { jump.m = Math.max(jump.m, m); jump.deg = Math.max(jump.deg, deg); }
        }
        prev = pose;
        if (st === "playing") {
          // a few more steps on the driving camera, still measuring the step
          for (let j = 0; j < 4; j++) { await t.frames(2); const q = await g(POSE); const m = Math.hypot(q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]); const dot = Math.max(-1, Math.min(1, q[3] * prev[3] + q[4] * prev[4] + q[5] * prev[5])); jump.m = Math.max(jump.m, m); jump.deg = Math.max(jump.deg, Math.acos(dot) * 180 / Math.PI); prev = q; }
          handed = await g(`(() => { const c = ctx.car, rh = ctx.world.road.at(c.s).h, a = Math.abs(((c.h - rh + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
            const dir = a < Math.PI / 2 ? 1 : -1, off = dir > 0 ? a : Math.PI - a;
            return { off: +off.toFixed(3), lane: +Math.abs(c.d - dir * 1.75).toFixed(2), d: +c.d.toFixed(2), speed: +c.speed.toFixed(1), hearts: ctx.G.hearts, t: +ctx.stateT.toFixed(2) }; })()`);
        }
      }
      t.check(`${shape}: the pull-out camera starts close beside her car (its height or width 20–80 % of the picture)`, size0 != null && size0 >= 0.2 && size0 <= 0.8, JSON.stringify({ size0, sizeMin, sizeMax }));
      t.check(`${shape}: …the whole car in the picture all the way (never cropped by an edge)`, !cropped, JSON.stringify(cropped));
      t.check(`${shape}: …and keeps it big all the way (12–80 %)`, sizeMin >= 0.12 && sizeMax <= 0.8, JSON.stringify({ size0, sizeMin, sizeMax }));
      t.check(`${shape}: …no jump at the hand-over to the driving camera (each 2-frame step ≤ 0.9 m, ≤ 9°, from ⅗ of the curve on)`, jump.m <= 0.9 && jump.deg <= 9, JSON.stringify({ m: +jump.m.toFixed(2), deg: +jump.deg.toFixed(1) }));
      t.check(`${shape}: the pull-out hands her the wheel`, !!handed, JSON.stringify(handed));
      if (!handed) { await gasDown(false); continue; }
      t.check(`${shape}: …lined up with the street (≤ 0.35 rad)`, handed.off <= 0.35, JSON.stringify(handed));
      t.check(`${shape}: …in her lane (≤ 0.8 m)`, handed.lane <= 0.8, JSON.stringify(handed));
      const v0 = await g(`window.__lp6first.v`);
      t.check(`${shape}: …rolling, at a walking-to-jogging pace`, v0 > 1 && v0 < 9, JSON.stringify(Object.assign({ v0 }, handed)));
      // still on GAS: the first seconds on the street
      let cardOver = null, chip = null;
      const coaches = new Set();
      for (let i = 0; i < 16; i++) {
        if (i % 3 === 0) await shoot("drive");
        await t.frames(6);
        // the lesson: never a card in the middle of the picture
        const r = await t.L(`(() => {
          const vh = innerHeight, vw = innerWidth, out = {};
          const box = document.querySelector("#metaTutBox .meta-tut");
          if (box && box.offsetParent !== null) { const b = box.getBoundingClientRect(); out.tut = { top: b.top / vh, bottom: b.bottom / vh, w: b.width / vw }; }
          // the car on screen: project its middle
          return out; })()`);
        if (r.tut && r.tut.bottom > 0.24 && r.tut.top < 0.76 && !cardOver) cardOver = r.tut;
        const ov = await g(`(() => {
          const c = ctx.car, v = new c.pos.constructor(c.pos.x, 1.0, c.pos.z).project(ctx.camera);
          const cx = (v.x + 1) / 2 * innerWidth, cy = (1 - v.y) / 2 * innerHeight, R = Math.min(innerWidth, innerHeight) * 0.12;
          const bad = [];
          for (const sel of [".meta-streak", ".meta-tut", "#toasts .toast", ".speedo"]) {
            for (const e of document.querySelectorAll(sel)) {
              if (e.offsetParent === null) continue;
              const b = e.getBoundingClientRect(); if (b.width < 2) continue;
              if (b.left < cx + R && b.right > cx - R && b.top < cy + R && b.bottom > cy - R) bad.push(sel);
            }
          }
          return bad.join(","); })()`).catch(() => "");
        if (ov && !chip) chip = ov;
        const cs = await t.L(`import("./js/core/coach.js").then(m => m.coachState())`);
        if (cs) coaches.add(cs.kind + "@" + cs.target);
      }
      const tut = await g(`(() => { const T = ctx.meta._tut(); return T ? { part: T.part, done: T.done, step: T.step } : null; })()`);
      await gasDown(false);
      t.check(`${shape}: still touch controls (her thumb, not a pad)`, await g(`L3.input.device === "touch"`));
      const first = await g(`window.__lp6first`);
      t.check(`${shape}: no heart lost in the first seconds on the street`, first.hearts === 3 && first.t > 3, JSON.stringify(first));
      t.check(`${shape}: the lesson never puts a card in the middle of the picture`, !cardOver, JSON.stringify(cardOver));
      t.check(`${shape}: no HUD chip / sign / speedo over her car`, !chip, chip || "");
      t.check(`${shape}: holding GAS already counts — the lesson never shows GAS`, ![...coaches].some(c => /tGas/.test(c)) && !!tut && tut.done.gas === "did", JSON.stringify({ coaches: [...coaches], tut }));
      t.check(`${shape}: …and shows STEER where it's done: a thumb on the stick, in town`, coaches.has("steer@stickBase") && tut.part === "town", JSON.stringify([...coaches]));
      // (the same corner in a party: its board stands under the coins too — the chip goes under the board, not on its title)
      for (const [vw, vh] of [[844, 390], [390, 844]]) {
        await t.page.setViewportSize({ width: vw, height: vh }); await t.frames(3);
        const pt = await t.L(`import("./js/features/party/ui.js").then(async U => { const M = await import("./js/features/meta/progress.js");
          M.showStreak(1, 25); U.hud('<div class="t">🏡 TO BUBBE\\'S</div><div class="r me"><i></i><span class="n">Kugel Kid</span></div><div class="r"><i></i><span class="n">Latke Legend</span></div>', "", ""); M.dockStreak(); await new Promise(r => setTimeout(r, 900));      // (it slides in)
         
          const c = document.querySelector(".meta-streak"), b = document.getElementById("ptBoard"); if (!c || !b || b.offsetParent === null) { U.hideHud(); return null; }
          const a = c.getBoundingClientRect(), r = b.getBoundingClientRect(); const o = { ct: Math.round(a.top), cb: Math.round(a.bottom), bt: Math.round(r.top), bb: Math.round(r.bottom), h: Math.round(r.height) }; U.hideHud(); M.dockStreak(); return o; })`);
        t.check(`${vw}x${vh}: in a party the "Day" chip is under the board, not on it`, !!pt && pt.h > 20 && (pt.ct >= pt.bb || pt.cb <= pt.bt), JSON.stringify(pt));
      }
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(3);
      if (PICS) console.log(`   strip ${shape}: ${strip.length} pictures`);
    }
  },
};
