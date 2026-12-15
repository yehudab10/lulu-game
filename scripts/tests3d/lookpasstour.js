// 🔎 LOOKPASS TOUR (ci/lookpass, 2026-12-15) — not a check: pictures of the two places the owner plays most, at phone
// size, for a harsh look pass. (A) MIDWOOD ON FOOT — home start, a walk, the storefronts, the stoops, a door, the crowds,
// Kings Hwy + Ocean Pkwy, by day and by night; (B) THE PHONE 📱 — the home screen + every app it shows.
//   LOOKPASS_TAG=before|after (skipped without it) · LOOKPASS_VIEW=up (390×844) | side (844×390) ·
//   LOOKPASS_Q=low|medium|high · LOOKPASS_PART=foot,phone
//   → 3d/docs/qa/lookpass-<tag>-<q>-<nn>-<what>-<view>.png (+ a text log of what was on screen)
const fs = require("fs");
const path = require("path");
const VIEW = process.env.LOOKPASS_VIEW || "up";
const TAG = process.env.LOOKPASS_TAG || "";
const Q = process.env.LOOKPASS_Q || "medium";
const PART = (process.env.LOOKPASS_PART || "foot,phone").split(",");
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 };

module.exports = {
  name: "lookpasstour",
  viewport: SIZE,
  deviceScaleFactor: 2,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: Q } },
  async run(t) {
    if (!TAG) { t.check("lookpasstour: pictures only (set LOOKPASS_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const shot = async (what) => {
      n++;
      const f = `lookpass-${TAG}-${Q}-${String(n).padStart(2, "0")}-${what}-${VIEW}.png`;
      await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
      await t.page.screenshot({ path: path.join(DIR, f) });
      const txt = await t.L(`(() => { const o = []; for (const sel of ["#hud", "#screen", "#dialog", "#toasts", "#objLine", "#prompt"]) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { const s = e.innerText.replace(/\\s+/g, " ").trim(); if (s) o.push(sel + ": " + s.slice(0, 200)); } } return o.join(" ‖ "); })()`).catch(() => "");
      const st = await t.L(`(() => { const c = window.__lulu3d && __lulu3d.ctx; if (!c) return ""; const p = c.camera.position, F = c.foot && c.foot.debug && c.foot.debug.F; const q = F && F.pos || c.car.pos; return c.state + " cam d=" + Math.hypot(p.x - q.x, p.z - q.z).toFixed(1) + " y=" + p.y.toFixed(1) + " at " + q.x.toFixed(0) + "," + q.z.toFixed(0); })()`).catch(() => "");
      log(`[${f}] {${st}}: ${txt}`);
    };
    const step = async (name, fn) => { try { await fn(); } catch (e) { log(`step ${name} threw: ${String(e && e.message || e).slice(0, 200)}`); } };
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // walk the way a phone player does: a thumb on the WALK pad (the pad's stick would flip the HUD to controller mode)
    const walk = async (dx, dy, frames) => {
      await t.L(`(() => { const e = document.getElementById("stickZone"); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", pointerId: 5, clientX: x, clientY: y }));
        e.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "touch", pointerId: 5, clientX: x + ${dx} * 50, clientY: y + ${dy} * 50 })); return 0; })()`);
      await t.frames(frames);
      await t.L(`(() => { const e = document.getElementById("stickZone"); e.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", pointerId: 5 })); window.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 5 })); return 0; })()`);
      await t.frames(10);
    };
    const tod = async (name) => { await g(`(ctx.atmos.debug.time(${JSON.stringify(name)}), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather && ctx.atmos.debug.weather("clear", 0, true), true)`); await t.frames(20); };

    await t.frames(40);
    await touch();
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) { await shot("stuck"); return; }
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await touch();
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`).catch(() => {});
    await tod("noon");
    await t.frames(90);
    log("town:", await g(`ctx.town.active && ctx.town.id`));

    // stand at a spot facing along the street (side = which way), the camera snapped behind her
    const standAt = async (sp, { out = 3.2, along = 0, face = "along", wait = 90 } = {}) => {
      const ok = await g(`(() => { const F = ctx.foot.debug.F, a = ctx.town.spot(${JSON.stringify(sp)}); if (!a || a.nx == null) return false;
        const ux = -a.nz, uz = a.nx; F.pos.set(a.x + a.nx * ${out} + ux * ${along}, 0.05, a.z + a.nz * ${out} + uz * ${along}); F.vel.set(0, 0, 0);
        const h = ${JSON.stringify(face)} === "door" ? Math.atan2(-a.nx, -a.nz) : ${JSON.stringify(face)} === "street" ? Math.atan2(a.nx, a.nz) : Math.atan2(ux, uz);
        F.h = F.camYaw = h; F.lulu.obj.rotation.y = h; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
      await t.frames(wait);
      return ok;
    };

    if (PART.includes("foot")) {
      const spots = await g(`Object.keys(ctx.town.debug.S.T.spots || {})`).catch(() => []);
      log("spots:", spots.join(","));
      for (const night of [false, true]) {
        const tag = night ? "night" : "day";
        if (night) await tod("night");
        await step("home", async () => {
          await g(`(ctx.foot.teleport ? 0 : 0, true)`);
          if (spots.includes("luluHome")) await standAt("luluHome", { out: 6, face: "street", wait: 60 });
          await shot(`${tag}-home-front`);
        });
        await step("walk", async () => {
          await walk(0, -1, 150);
          await shot(`${tag}-walk-e34`);
          await walk(0.6, -1, 150);
          await shot(`${tag}-walk-on`);
        });
        const PLACES = night ? ["makolet", "bank", "precinct"] : ["makolet", "clothes", "bank", "bakery", "mwpizza", "precinct", "hospital", "realty", "simchaHall", "dmv", "cityhall", "phonestore", "carsvc"];
        for (const sp of PLACES) {
          if (!spots.includes(sp)) continue;
          await step(sp, async () => {
            await standAt(sp, { out: 3.5, along: -3, face: "along" });
            await shot(`${tag}-${sp}-walkby`);
            if (!night) { await standAt(sp, { out: 1.4, face: "door", wait: 30 }); await shot(`${tag}-${sp}-door`); }
          });
        }
        // a few house doors (the homes feature's stoops)
        await step("stoops", async () => {
          const doors = await g(`(() => { const F = ctx.foot.debug.F, out = []; for (const s of ctx.foot.spots()) { if (!s.door) continue; let a = null; try { a = s.pos ? s.pos() : s; } catch (e) { continue; } if (!a || a.nx == null) continue; const lb = typeof s.label === "function" ? s.label() : s.label; if (!/HOTWIRE|GET IN|ENTER|GO INTO/i.test(String(lb || ""))) out.push({ x: a.x, z: a.z, nx: a.nx, nz: a.nz }); if (out.length > 40) break; } return out; })()`);
          log("house doors:", doors.length);
          for (const k of [3, 17].slice(0, night ? 1 : 2)) {
            const d = doors[k % Math.max(1, doors.length)]; if (!d) break;
            await g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(d)}; F.pos.set(a.x + a.nx * 1.5, 0.05, a.z + a.nz * 1.5); F.vel.set(0, 0, 0); const h = Math.atan2(-a.nx, -a.nz); F.h = F.camYaw = h; F.lulu.obj.rotation.y = h; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
            await t.frames(60);
            await shot(`${tag}-stoop${k}`);
          }
        });
        // the streets themselves: Kings Hwy, Ocean Pkwy, Coney Island Ave, Avenue J — on the sidewalk, walking
        for (const [st, along, d] of (night ? [["Kings Hwy", 120, 8.5], ["Coney Island Ave", 160, -8]] : [["Kings Hwy", 120, 8.5], ["Coney Island Ave", 40, 8], ["Coney Island Ave", 160, -8], ["E 15th St", 120, 6.5], ["Avenue L", 40, 6.5]])) {
          await step(st, async () => {
            const ok = await g(`(() => { const D = ctx.town.debug, o = D.PL.ORIGIN, p = D.pt(${JSON.stringify(st)}, ${along}, ${d}), q = D.pt(${JSON.stringify(st)}, ${along + 5}, ${d}); if (!p) return false; const F = ctx.foot.debug.F;
              F.pos.set(o.x + p.x, 0.05, o.z + p.z); F.vel.set(0, 0, 0); const h = Math.atan2(q.x - p.x, q.z - p.z); F.h = F.camYaw = h; F.lulu.obj.rotation.y = h; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
            if (!ok) { log("no street", st); return; }
            await t.frames(60);
            await walk(0, -1, 100);
            await shot(`${tag}-${st.replace(/\W+/g, "")}${along}`);
          });
        }
      }
      await tod("noon");
    }

    if (PART.includes("phone")) {
      if (process.env.LOOKPASS_PHONE) await g(`(() => { const S = ctx.phonestore && ctx.phonestore.debug && ctx.phonestore.debug.SV; if (!S) return false; S.model = ${JSON.stringify(process.env.LOOKPASS_PHONE)}; if (!S.owned.includes(S.model)) S.owned.push(S.model); return true; })()`).catch(() => {});
      await g(`(ctx.phone.inbox.post({ from: "Ima", emoji: "👩", msg: "Don't forget the challah! And call your grandmother.", need: true }), ctx.phone.inbox.post({ from: "Avigail", emoji: "💜", msg: "are u coming tonight??", need: true }), true)`).catch(() => {});
      await step("phone home", async () => { await g(`ctx.phone.openPhone()`); await t.frames(30); await shot("phone-home"); });
      const apps = await g(`(() => { const v = ctx.phone._dbg && ctx.phone._dbg.view ? null : null; const A = ctx.phone.apps ? ctx.phone.apps() : []; return A.map(a => a.id || a); })()`).catch(() => []);
      log("apps:", JSON.stringify(apps));
      for (const id of apps) {
        await step("app " + id, async () => {
          await g(`(ctx.phone.closePhone(), true)`); await t.frames(6);
          const ok = await g(`ctx.phone.openPhone(${JSON.stringify(id)})`);
          await t.frames(30);
          if (ok) await shot(`phone-${id}`);
          // inside a folder of apps (the Kumquat's 📲 Apps): open each one it holds
          if (ok && id === "apps") {
            const inner = await g(`(() => { const A = ctx.apps && ctx.apps.kept ? ctx.apps.kept() : []; return (A || []).map(a => a.id || a).slice(0, 8); })()`).catch(() => []);
            log("inside apps:", JSON.stringify(inner));
            for (const a of inner) { await g(`(ctx.apps.open ? ctx.apps.open(${JSON.stringify(a)}) : 0, true)`).catch(() => {}); await t.frames(30); await shot(`phone-apps-${String(a).replace(/\W+/g, "")}`); }
          }
        });
      }
      await g(`(ctx.phone.closePhone(), true)`);
    }
    log("errors:", JSON.stringify((t.errors || []).slice(0, 4)));
  },
};
