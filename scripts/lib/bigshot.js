// scripts/lib/bigshot.js: what the bigshot tests share (features/bigshot).
const D = "ctx.bigshot.debug";
exports.D = D;
exports.query = "&enable=bigshot,highlife,scandal,power,interiors,town,foot,world,places,realestate,homes,react,phone,pins,houseitems,storefronts,connect,talk,community,seasons,atmos,underworld,bank,heist,dmv,moves,roll";
exports.save2d = { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" };
exports.save3d = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
exports.tools = t => {
  const g = t.game, J = JSON.stringify, H = {
    g,
    play: async () => { await t.click(/PLAY/); const ok = await t.until(`/^(footRun|playing)$/.test(__lulu3d.state)`, "in the world", 60000); await t.frames(30); await g(`(${D}.FORCE.holy = false, ${D}.reset(), 1)`); return ok; },
    /** Stand her at the bank's door + (u along, n out). */
    stand: async (u, n, face) => { await g(`(() => { const b = ctx.town.spot("bank"), f = ctx.foot.pos; f.set(b.x + b.ux * ${u} + b.nx * ${n}, 0.02, b.z + b.uz * ${u} + b.nz * ${n}); ctx.foot.obj.position.copy(f); ${face != null ? `ctx.foot.obj.rotation.y = ${face}; ctx.foot.debug.F.h = ${face};` : ""} return 1; })()`); await t.frames(6); },
    at: async (x, z) => { await g(`(() => { const f = ctx.foot.pos; f.set(${x}, 0.02, ${z}); ctx.foot.obj.position.copy(f); return 1; })()`); await t.frames(4); },
    /** The free camera looks this way (yaw = the way she'd walk on "up"). */
    look: async (yaw, pitch = 0.2) => { await g(`(() => { const f = ctx.cam.free; f.yaw = ${yaw}; f.pitch = ${pitch}; if (ctx.cam.snap) ctx.cam.snap(); f.yaw = ${yaw}; return 1; })()`); await t.frames(10); },
    has: re => t.L(`!!__lulu3d.ctx.dialogOpen && [...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`),
    /** Say yes / no the way a thumb does: lines are tapped through until the button is there. */
    answer: async (re, busy = `${D}.C.busy`) => {
      const q = () => t.L(`(document.querySelector("#dialog button") || {}).textContent || ""`);
      for (let i = 0; i < 40; i++) {
        if (await H.has(re)) { const was = await q(); for (let k = 0; k < 12 && await H.has(re) && (await q()) === was; k++) { await t.click(re); await t.frames(8); } return !(await H.has(re)) || (await q()) !== was; }
        if (!(await g(`!!(${busy})`)) && i > 4) return false;
        if (!(await t.L(`!!document.querySelector("#dialog button")`))) await t.tap(0);
        await t.frames(8);
      }
      return false;
    },
    /** Somebody else at the wheel: along the lane at `v` m/s until the next call (null = her own hands again). */
    cruise: async (v, d = 1.75) => { await t.L(`import("./js/core/ctx.js").then(m => { if (!window.__cr) { window.__cr = {}; m.hook("controls", ctl => { const Z = window.__cr, x = m.ctx, c = x.car; if (Z.v == null || x.state !== "playing") return; const n = x.world.road.nearest(c.pos.x, c.pos.z, c.s, {}), w = Math.atan2(Math.sin(n.h - c.h), Math.cos(n.h - c.h)), e = w + Math.max(-0.35, Math.min(0.35, (n.d - Z.d) * 0.06)) * Z.k; ctl.steer = Math.max(-1, Math.min(1, e * 2.6 * Z.q)); ctl.throttle = c.vF < Z.v ? 0.8 : 0; ctl.brake = c.vF > Z.v + 2 ? 0.6 : 0; }, 90); } Object.assign(window.__cr, { v: ${v}, d: ${d}, k: window.__cr.k || 1, q: window.__cr.q || -1 }); return true; })`); },
    over: async (busy = `${D}.C.busy`) => { for (let i = 0; i < 30 && await g(`!!(${busy})`); i++) { await t.tap(0); await t.frames(10); } return !(await g(`!!(${busy})`)); },
    J,
  };
  return H;
};
