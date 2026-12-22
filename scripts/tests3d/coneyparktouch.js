// 🎢📱 Every ride and booth of Coney Island BY FINGER on an upright phone, from the ✋ to walking away — nothing of the test
// touches the game's inside but to stand her at the door and to look. `coneyparktouchwide`: a sideways phone.
// `coneyparkpad`: the same with a controller. Checked everywhere: the hint speaks of what's in her hands, every button she's
// told about is on the screen and big enough, nothing covers anything, she can always leave.
function make(kind) {
  const PAD = kind === "pad", UP = kind === "upright", name = PAD ? "coneyparkpad" : UP ? "coneyparktouch" : "coneyparktouchwide", base = require("./coneypark.js");
  return {
    name, hasTouch: !PAD, viewport: UP ? { width: 390, height: 844 } : PAD ? { width: 1280, height: 720 } : { width: 844, height: 390 }, query: base.query,
    save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, D = `__lulu3d.ctx.coneypark.debug`, cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const rect = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.05) return null; } const r = e.getBoundingClientRect(); const q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, top: !!q && (q === e || e.contains(q)), text: e.textContent }; })()`);
      // press + hold the control for `what` (its button on the screen / on the pad) → release()
      const BTN = { interact: 0, back: 1, honk: 4, camera: 3 }, EL = { hands: "#tx_cphands", scream: "#tx_cpscream", view: "#tx_cpview", away: "#tx_cpaway", down: "#tx_cpdown", hand: "#tx_foot_hand", print: "#tx_cpprint" }, ACT = { print: "interact", hands: "interact", scream: "honk", view: "camera", away: "back", down: "back", hand: "interact" };
      const press = async what => {
        if (PAD) { await t.hold(BTN[ACT[what]]); await t.frames(2); return async () => { await t.hold(BTN[ACT[what]], 0); await t.frames(2); }; }
        const r = await rect(EL[what]); if (!r || !r.top || r.w < 40 || r.h < 40) { t.check(`${what}: its button is on the screen, on top, big enough for a finger`, false, JSON.stringify(r)); return async () => { }; }
        await finger("touchStart", [[r.x, r.y]]); await t.frames(2); return async () => { await finger("touchEnd", []); await t.frames(2); };
      };
      const tap = async what => (await press(what))();
      const hint = async (what, re) => { const s = await g(`(e => e && e.classList.contains("on") ? e.textContent : "")(document.querySelector("#cpHow"))`), no = PAD ? /tap|finger|arrow|space|backspace/i : /space|arrow|backspace|stick|✕:|○|△|\bL\d/i; t.check(`${what}: the hint is for ${PAD ? "a controller" : "a finger"} ("${s}")`, re.test(s) && !no.test(s)); };
      const clear = async (what, sels) => { const R = []; for (const s of sels) { const r = await rect(s); if (r && r.w > 2) R.push([s, r]); } const hit = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, A] = R[i], [b, B] = R[j]; if (Math.min(A.l + A.w, B.l + B.w) - Math.max(A.l, B.l) > 2 && Math.min(A.t + A.h, B.t + B.h) - Math.max(A.t, B.t) > 2) hit.push(a + " × " + b); } const W = await t.L(`[innerWidth, innerHeight]`), off = R.filter(([, r]) => r.l < -1 || r.t < -1 || r.l + r.w > W[0] + 1 || r.t + r.h > W[1] + 1).map(r => r[0]); t.check(`${what}: nothing lies on anything else or hangs off the screen (${R.length} pieces)`, !hit.length && !off.length, JSON.stringify({ hit, off })); };
      const HUD = ["#cpHow", "#arcBoard .row", "#arcPow.on", "#tx_cphands", "#tx_cpscream", "#tx_cpview", "#tx_cpaway", "#tx_cpdown", "#tx_cpprint", ".hearts, #hearts", "#phoneBtn"];
      const opt = async re => { if (!await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => ${re}.test(b.textContent) && getComputedStyle(b).visibility === "visible" && b.offsetParent)`, "asked " + re, 15000)) return; await t.frames(20); for (let k = 0; k < 4 && await g(`ctx.dialogOpen`); k++) { const r = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })()`); if (!r) break; if (PAD) await t.tap(0); else { await finger("touchStart", [r]); await finger("touchEnd", []); } await t.frames(12); } };
      await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
      await g(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time("noon"), ctx.coney.debug.C.force.shut = false, true)`);
      await t.L(`__lulu3d.ctx.coney.go("coaster")`); if (!await t.until(`__lulu3d.ctx.foot.phase === "walk" && ["coaster", "wheel", "skee", "rings", "fink"].every(i => (__lulu3d.ctx.coney.attraction(i) || {}).ready)`, "in Coney Island", 45000)) return;
      const near = async (id, x, z) => { await g(`(() => { const E = ctx.coney.attraction("${id}"), F = ctx.foot.debug.F, w = E.kit.toWorld(${x}, ${z}), y = E.kit.heading(Math.PI); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = y; F.lulu.obj.rotation.y = y; ctx.cam.free.reset(y); ctx.cam.snap(); return true; })()`); await t.frames(20); };
      if (PAD) await t.tap(9 + 2); else { await finger("touchStart", [[30, 300]]); await finger("touchEnd", []); } await t.frames(6);
      const only = process.env.CP_ONLY || "", part = p => !only || only.split(",").includes(p);

      if (part("coaster")) {
        const S = `${D}.coaster.S`; await near("coaster", 9.4, 29); await tap("hand"); await opt(/Front seat/);
        if (!await t.until(`!!${S}.ride`, "she goes up the steps", 15000)) return; await t.until(`${S}.ride.phase === "wait"`, "in the line", 20000); await t.frames(4); await hint("waiting", /change your mind/);
        await t.frames(14); await tap("away"); t.check("she can walk away before the train comes", await t.until(`!${S}.ride && __lulu3d.ctx.foot.phase === "walk"`, "down again", 10000));
        await near("coaster", 9.4, 29); await tap("hand"); await opt(/Back seat/); if (!await t.until(`${S}.ride && ${S}.ride.phase === "ride" && ${S}.ride.rt > 1`, "off it goes", 90000)) return; await t.frames(3);
        await hint("the hill", PAD ? /hands up.*scream.*view/i : /HANDS UP.*SCREAM.*VIEW/); await clear("the train", HUD); await t.shot(name + "-train");
        const up = await press("hands"); t.check("hands up while it's held", await t.until(`${S}.ride.hands > 0.6`, "hands up", 6000)); await up(); t.check("…and down again", await t.until(`${S}.ride.hands < 0.3`, "hands down", 6000));
        await tap("scream"); t.check("a scream", await g(`${S}.ride.screamT > 0`));
        const v = await g(`${S}.ride.view`); await tap("view"); t.check("another view", await g(`${S}.ride.view`) !== v);
        if (PAD) { await g(`(__pad.axes[2] = 0.9, 1)`); await t.frames(8); await g(`(__pad.axes[2] = 0, 1)`); } else { const W = await t.L(`[innerWidth, innerHeight]`); await finger("touchStart", [[W[0] * 0.6, W[1] * 0.5]]); for (let i = 1; i < 8; i++) { await finger("touchMove", [[W[0] * 0.6 - i * 14, W[1] * 0.5]]); await t.frames(1); } }
        t.check("she looks round", Math.abs(await g(`${S}.ride.yaw`)) > 0.1); if (!PAD) await finger("touchEnd", []);
        await g(`(${D}.K.clockInfo.off.coaster += Math.max(0, ${D}.coaster.track().tBrake - ${S}.ride.rt), 1)`); await t.until(`!${S}.ride && __lulu3d.ctx.foot.phase === "walk"`, "back in the station", 60000);
        await near("coaster", -13.2, 25.8); await tap("hand"); await t.frames(60); await hint("her picture", PAD ? /print.*step away/i : /PRINT IT/); await clear("the picture", HUD); await t.shot(name + "-photo"); await tap("print"); await t.frames(4); t.check("a print for her wall", await g(`ctx.decor.owns("art", "coney_photo")`)); await tap("away"); t.check("she steps away from the picture", await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "away", 8000));
      }
      if (part("wheel")) {
        const S = `${D}.wheel.S`; await near("wheel", 2.2, 15.2); await tap("hand"); await opt(/Sit down/); if (!await t.until(`${S}.ride && ${S}.ride.phase === "ride" && ${S}.ride.t > 1.5`, "she sits", 60000)) return; await t.frames(4);
        await hint("the wheel", PAD ? /view.*get down/i : /VIEW.*GET DOWN/); await clear("the wheel", HUD); await tap("view"); await t.frames(10); await t.shot(name + "-wheel"); t.check("the wheel: another view", await g(`${S}.ride.view`) === 1);
        await t.until(`${S}.ride.t > 3`, "a while", 9000); await tap("down"); t.check("she gets down", await t.until(`!${S}.ride && __lulu3d.ctx.foot.phase === "walk"`, "down", 90000));
      }
      // hold, slide, let go on the frame the bar is where a player wants it
      await t.L(`(window.addEventListener("pointerdown", e => { window.__pid = e.pointerId; }, { capture: true }), 0)`);
      const toss = async (who, p, aim = 0) => {
        const W = await t.L(`[innerWidth, innerHeight]`);
        if (PAD) { await t.hold(0); for (let k = 0; k < 60; k++) { await t.frames(1); if (await g(`(q => !q || q.T.power >= ${p - 0.02})(${who})`)) break; } await t.hold(0, 0); await t.frames(3); return; }
        await finger("touchStart", [[W[0] / 2, W[1] * 0.7]]); await finger("touchMove", [[W[0] / 2 + aim * W[0] * 0.3, W[1] * 0.7]]);
        await t.until(`(() => { const q = ${who}; if (q && !(q.T.holding && q.T.power >= ${p - 0.02})) return false; window.dispatchEvent(new PointerEvent("pointerup", { pointerId: window.__pid, pointerType: "touch", bubbles: true })); return true; })()`, "let go", 8000); await finger("touchEnd", []); await t.frames(3);
      };
      if (part("skee")) {
        const H = `${D}.skee.debug.game`; await near("skee", 0, 6.4); await tap("hand"); if (!await t.until(`${H} && ${H}.lane != null`, "at the lane", 15000)) return;
        await t.until(`document.querySelector("#arcBoard").textContent.includes("starts")`, "about to start", 60000); await t.frames(3); await hint("the herrings", PAD ? /aim.*hold/i : /Hold.*slide.*let go/); await t.until(`document.querySelector("#arcBoard").textContent.includes("time")`, "the bell", 60000);
        for (let i = 0; i < 3; i++) { await toss(H, 0.65); await t.frames(26); } await clear("the herrings", HUD); await t.shot(name + "-skee"); t.check(`her balls count (${await g(`${H} && ${H}.score`)})`, await g(`${H} && ${H}.score > 0`)); await tap("away"); t.check("she can leave the race", await t.until(`!${H} && __lulu3d.ctx.foot.phase === "walk"`, "away", 8000));
      }
      if (part("rings")) {
        const B = `${D}.rings.debug.game`; await near("rings", 0, 6.4); await tap("hand"); if (!await t.until(`${B} && ${B}.n === 0`, "at the counter", 15000)) return; await t.frames(3); await hint("the bagels", PAD ? /aim.*hold/i : /Hold.*slide.*let go/);
        for (let i = 0; i < 3; i++) { await toss(B, 0.3 + i * 0.17, i * 0.3 - 0.2); if (i === 1) await t.frames(12); await t.frames(20); } await clear("the bagels", HUD); await t.shot(name + "-rings"); t.check("three bagels thrown", await g(`${B} && ${B}.n === 3`)); await tap("away"); t.check("she can leave the bagels", await t.until(`!${B} && __lulu3d.ctx.foot.phase === "walk"`, "away", 8000));
      }
      if (part("fink")) {
        await g(`(ctx.arcade.addTickets(200, true), true)`); const F = `${D}.fink.debug`; await near("fink", 0, 6.6); await tap("hand"); if (!await t.until(`${F}.game && ${F}.game.t > 0.8`, "at Fink's", 15000)) return; await t.frames(40); await hint("the prizes", PAD ? /point.*take it.*leave/i : /Tap a prize/);
        const at = i => g(`(() => { const v = ctx.camera.position.clone().set((${i} % 4 - 1.5) * 1.75, (${i} < 4 ? 2.35 : 1.25) + 0.3, -1.2); ${F}.group.localToWorld(v); v.project(ctx.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })()`), W = await t.L(`[innerWidth, innerHeight]`), all = []; for (let i = 0; i < 8; i++) all.push(await at(i));
        const bd = await rect("#arcBoard .row"); t.check("all eight prizes are in the picture, none under the numbers", all.every(([x, y]) => x > 14 && x < W[0] - 14 && y > 0 && y < W[1]) && bd && all.every(([, y]) => y > bd.t + bd.h), JSON.stringify([all.map(a => a.map(Math.round)), bd && [bd.t, bd.h]]));
        await clear("the prizes", HUD); await t.shot(name + "-fink"); const k0 = await g(`ctx.arcade.tickets`);
        if (PAD) { for (let i = 0; i < 2; i++) { await t.stick(1); await t.frames(3); await t.stick(0); await t.frames(3); } await t.tap(0); } else for (let i = 0; i < 2; i++) { await finger("touchStart", [all[2]]); await finger("touchEnd", []); await t.frames(6); }
        await t.frames(6); t.check("the poster is hers for 160 tickets", await g(`ctx.decor.owns("art", "coney_poster")`) && await g(`ctx.arcade.tickets`) === k0 - 160); await tap("away"); t.check("she leaves the stand", await t.until(`!${F}.game && __lulu3d.ctx.foot.phase === "walk"`, "away", 8000));
      }
      t.check("nothing of the rides stays on her screen", !await t.L(`document.body.classList.contains("cp-busy") || !!document.querySelector("#cpHow.on")`));
    },
  };
}
module.exports = make("upright");
module.exports.make = make;
