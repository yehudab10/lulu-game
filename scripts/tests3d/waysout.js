// 🚪 A FINGER CAN GET OUT AGAIN (ci/polish-away): of everything she sits in, plays, rides or is kept busy by.
//   source  every room mode that is left with "back" says `up` (the button a finger gets), every street scene that is has a button of its own
//   (the city bus between two stops: test `useitbus`)
//   played  her part on stage, the short of her own show, her five minutes at the comedy club, the projector, a shift and a shoot at the Dent, a bowling lane, a ✋ that
//           runs on by itself, the street act: the button is on the screen, nothing lies over it (sideways AND upright), a press gets her out
const fs = require("fs"), path = require("path"), tsq = require("../lib/tsq.js"), F0 = path.join(__dirname, "..", "..", "3d", "js", "features");
const R = `window.__interiors.room`, ONLY = process.env.WAYSOUT, SHOT = process.env.WAYSOUT_SHOTS;
/** The `{ … }` handed to every call of `fn` in the features. */
function chunks(fn) {
  const out = [], walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.js$/.test(f)) read(f); } };
  const read = f => { const s = fs.readFileSync(f, "utf8"); for (let i = s.indexOf(fn + "({"); i >= 0; i = s.indexOf(fn + "({", i + 1)) { let d = 0, k = i + fn.length; for (; k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}" && --d === 0) break; } out.push({ f: path.relative(F0, f), at: s.slice(0, i).split("\n").length, s: s.slice(i, k) }); } };
  walk(F0); return out;
}
module.exports = {
  name: "waysout", viewport: { width: 844, height: 390 }, query: tsq({}).Q + ",broadway,cinema,comedy,lanes,useit,interiors,alive,openworld,usables,perks,party,careers,lulu,clothes",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true }, comedy: { hint: 1 }, broadway: { hint: 1 }, cinema: { hint: 1 } }, settings: { quality: "low", calm: true } },
  async run(t) {
    const g = t.game, want = n => !ONLY || ONLY.split(",").includes(n);
    // ── the source ──
    const BACK = /\b(P|Pr|Pin|I|Pd)\.back\b/, modes = chunks("runMode"), held = modes.filter(m => BACK.test(m.s) && !/\bup: /.test(m.s) && !/^(arcade|clothes)[\\/]/.test(m.f));      // (the arcade has its own STEP AWAY; a curtain and a paid bag last a second)
    t.check(`every room mode left with "back" has a button for a finger (${modes.length} modes)`, modes.length > 40 && !held.length, held.map(m => m.f + ":" + m.at).join(" "));
    // (…a tap anywhere ends it; or walking off does: the stick is always under her thumb, and the scene listens to it beside "back"; or the scene's own file
    //  puts a "back" button on the screen: earn's is crewhand.js › crewOff. Pressed by a finger, both ways up: here, and Israel's in waysoutjlm / waysouttlv)
    const mine = /^(coneypark|works|broadway|exits|earn)[\\/]/, src = {}, file = m => (src[m.f] = src[m.f] || fs.readFileSync(path.join(F0, m.f), "utf8"));
    const taps = m => (/\btap: \(\) => true/.test(m.s) || /\bget hand\(\)/.test(m.s) && /\bhandWord: "/.test(m.s)) && /\bP\.interact\b/.test(m.s), button = m => mine.test(m.f) || /addTouchButton\(\{[^}]*action: "back"/.test(file(m));
    const walks = m => { const or = /\bP\.back \|\| ([^{}]*?)\) *[&{]/.exec(m.s); return !!or && (/input\.moveX/.test(or[1]) || (/\bgo\b/.test(or[1]) && /\bgo = Math\.hypot\(input\.moveX/.test(m.s))); };
    const st = chunks("foot.script").filter(m => BACK.test(m.s) && !taps(m) && !walks(m) && !button(m)); t.check(`…and every street scene (its own button, or walking off, or a tap anywhere)`, !st.length, st.map(m => m.f + ":" + m.at).join(" "));
    // ── the button: there, in the picture, on top, both ways up ──
    const touch = () => t.L(`import("./js/input.js").then(m => (m.input.device = "touch", m.input.onDeviceChange && m.input.onDeviceChange("touch"), true))`);
    const at = id => t.L(`(() => { const e = document.getElementById("${id}"); if (!e || !e.offsetWidth) return null; const q = e.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, o = document.elementFromPoint(x, y); return { x, y, w: Math.round(q.width), in: q.x >= 0 && q.y >= 0 && q.right <= innerWidth && q.bottom <= innerHeight, top: !!o && (o === e || e.contains(o)), over: o && (o.id || o.className), says: e.textContent }; })()`);
    const press = async (what, id, says, out, twice) => {
      await touch(); if (!await t.until(`(() => { const e = document.getElementById("${id}"); return !!e && e.offsetWidth > 0; })()`, what + ": a button for a finger", 9000)) return false; await t.frames(3);
      for (const [n, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); const b = await at(id); t.check(`${what}, ${n}: the button is on the screen, nothing over it`, !!b && b.in && b.top && b.w >= 40 && says.test(b.says), JSON.stringify(b)); if (SHOT) await t.page.screenshot({ path: path.join(SHOT, `waysout-${what.replace(/\W+/g, "-")}-${n}.jpg`), type: "jpeg", quality: 80 }); }
      for (let i = 0; i < (twice ? 2 : 1); i++) { const b = await at(id); if (!b) break; await t.page.mouse.click(b.x, b.y); await t.frames(12); }
      const ok = await t.until(out, what + ": out", 20000); if (ok) t.check(what + ": a press gets her out", true); return ok;
    };
    const HOME = `{ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }`;
    const into = async (go, id) => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
      await g(`(${go}, true)`); return t.until(`__lulu3d.state === "interior" && ${R} && ${R}.def.id === "${id}" && ${R}.ready`, "in the room " + id, 60000);
    };
    const quietly = () => t.L(`(clearInterval(window.__no), window.__no = setInterval(() => { const d = document.querySelector("#dialog.open"); if (d) for (const o of [d, ...d.querySelectorAll("button")]) o.click(); }, 120), true)`), loud = () => t.L(`(clearInterval(window.__no), true)`);

    if (want("stage") && await into(`ctx.broadway.enter()`, "schmaltz")) {
      const B = "ctx.broadway.debug", play = `import("./js/features/broadway/play.js")`;
      await g(`(${play}.then(P => { P.auto.on = false; P.auto.speed = 1; window.__r = undefined; const c = ${B}.Stage.car(); c.r = 3; ${B}.Stage.goOn(${R}, { show: "kvetch", rung: 3, quiet: true }).then(r => window.__r = r); }), true)`); await t.until(`!!${R}.mode`, "on stage", 30000); await t.frames(30);
      await press("on stage", "tx_intUp", /WALK OFF/, `window.__r !== undefined && !${R}.mode`, true); t.check("…and nothing is counted for it", await g(`window.__r === null`));
      await g(`(window.__r = undefined, ${B}.Producer.opening(${R}, { id: "goat", lead: 1, set: 1, noise: 0, quiet: true }).then(() => window.__r = 1), true)`); await t.until(`!!${R}.mode || window.__r`, "her own show", 20000);
      await press("her own show", "tx_intUp", /SKIP/, `window.__r === 1 && !${R}.mode`, true);
    }
    if (want("comedy") && await into(`(ctx.comedy.debug.F.shut = false, ctx.interiors.potatoCellar.enter({ exit: () => 0, door: "potatoCellar", from: "foot" }))`, "potatoCellar")) {
      await g(`(import("./js/features/comedy/room.js").then(M => M.perform(${R}, true)).then(() => window.__up = 1), window.__up = 0, true)`); await t.until(`!!${R}.mode`, "at the microphone", 30000); await t.frames(20);
      await press("her five minutes", "tx_intUp", /WALK OFF/, `window.__up === 1 && !${R}.mode`, true);
    }
    if (want("dent") && await into(`(ctx.cinema.debug.F.shut = false, ctx.cinema.debug.slot("meir", 20), ctx.cinema.enter())`, "dent")) {
      const D = `__lulu3d.ctx.cinema.debug`, coins = () => g(`(ctx.wallet || L3.wallet || { coins: JSON.parse(localStorage.luluSaveV2).totalCoins }).coins`);
      await t.L(`(window.__r = undefined, import("/3d/js/features/cinema/room.js").then(M => M.thread(${R}, ${D}.B, () => true)).then(r => { ${R}.busy = false; window.__r = r; }), true)`); await t.until(`!!${R}.mode`, "up in the booth", 20000);
      await press("the projector", "tx_intUp", /LEAVE IT/, `window.__r === false && !${R}.mode`);
      await quietly(); const c0 = await coins();
      await t.L(`(window.__r = undefined, import("/3d/js/features/cinema/job.js").then(M => M.shift(${R}, ${D}.B)).then(r => window.__r = r), true)`); await t.until(`!!${R}.mode && ${D}.B.job && ${D}.B.job.cur`, "behind the counter", 30000);
      await press("a shift at the Dent", "tx_intUp", /WALK OFF/, `window.__r !== undefined && !${R}.mode && !${R}.busy`); t.check("…nothing paid for nothing done", await g(`window.__r === null`) && await coins() === c0);
      for (const rung of [1, 2, 3]) {
        await t.L(`(window.__r = undefined, import("/3d/js/features/cinema/star.js").then(M => M.doShoot(${R}, ${D}.B, { film: "hungry", rung: ${rung} })).then(r => window.__r = r), true)`); await t.until(`!!${R}.mode && ${D}.B.shoot`, "down in the basement", 30000);
        await press("shoot " + rung, "tx_intUp", /WALK OFF/, `window.__r !== undefined && !${R}.mode && !${R}.busy`); t.check("…and she's upstairs again, no part counted", await g(`window.__r === null && ${R}.lulu.obj.position.y > -1 && !document.body.classList.contains("dentshoot") && !(${D}.Room.S.part || {}).hungry`));
      }
      await loud();
    }
    if (want("lanes") && await into(`ctx.lanes.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`, "lanes")) {
      await g(`(ctx.lanes.debug.play.startGame(1, { frames: 10 }), ${R}.use({ id: "bowl", x: 0, z: 0, action: r => ctx.lanes.debug.play.atLane(r) }), true)`); await t.until(`!!${R}.mode`, "at the lane", 30000); await t.frames(20);
      await press("the bowling lane", "tx_intUp", /STEP AWAY/, `!${R}.mode && !${R}.busy`); const z = await g(`(() => { const o = ${R}.lulu.obj.position; return [o.x, o.z]; })()`); await t.stick(0, 1); await t.frames(30); await t.stick(0, 0);
      t.check("…and she can walk", await g(`Math.hypot(${R}.lulu.obj.position.x - ${z[0]}, ${R}.lulu.obj.position.z - ${z[1]}) > 0.4`));
      // the ✋ in a room is under the right thumb, as on the street; LEAVE has its own place beside it
      await g(`(() => { const r = ${R}, h = r.hots.find(h => h.id !== "door" && (!h.enabled || h.enabled(r))); r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; return true; })()`); await touch(); await t.until(`(() => { const e = document.getElementById("tx_intTalk"); return e && e.offsetWidth > 0; })()`, "a ✋ in the room", 8000);
      for (const [n, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); const a = await at("tx_intTalk"), b = await at("tx_intLeave"); t.check(`${n}: ✋ on the right, clear of LEAVE and of the stick`, !!a && !!b && a.top && a.in && a.x > w * 0.7 && a.y > h * 0.7 && b.top && b.x > w * 0.55, JSON.stringify([a, b])); }
      // in the middle of something (a mode) LEAVE stood there and did nothing: the way out is that thing's own button
      await t.L(`(window.__md = false, ${R}.runMode({ up: "LEAVE IT", update: () => window.__md }), true)`); await t.frames(6); t.check("in a mode: its own way out, no dead LEAVE beside it", !!await at("tx_intUp") && !await at("tx_intLeave")); await t.L(`(window.__md = true)`); await t.frames(6); t.check("…and LEAVE again after it", !!await at("tx_intLeave"));
      // a ✋ that runs on by itself (a shift at a window, a class): LEAVE comes back while nobody is talking to her
      await g(`(${R}.use({ id: "long", x: 0, z: 0, action: () => new Promise(() => 0) }), true)`); await t.frames(4); t.check("a ✋ has just begun: no LEAVE yet", await g(`${R}.busy`) && !await at("tx_intLeave")); await t.page.waitForTimeout(1100);
      await press("a ✋ that goes on", "tx_intLeave", /LEAVE/, `__lulu3d.ctx.dialogOpen`); await t.click("/Leave/"); await t.until(`__lulu3d.state === "footRun"`, "outside", 30000);
    }
    if (want("street")) {
      const T = tsq(t); if (await T.there() && await T.foot(-78, 240)) {
        await g(`(import("./js/features/broadway/play.js").then(P => { P.auto.on = false; P.auto.speed = 1; }), window.__r = undefined, ctx.broadway.debug.Street.perform("hat", true).then(r => window.__r = r), true)`); await t.until(`__lulu3d.ctx.broadway.debug.Street.D.on || window.__r !== undefined`, "dancing", 20000); await t.frames(30);
        await press("the street act", "tx_bwStop", /STOP/, `window.__r === null && !__lulu3d.ctx.broadway.debug.Street.D.on && __lulu3d.ctx.foot.phase === "walk"`, true);
      }
    }
  },
};
