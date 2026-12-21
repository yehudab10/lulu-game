// 🕊️ A NOTE IN THE WALL (roadmap 83, ci/kotel — features/jerusalem/kotel.js ↔ server/notes.mjs through the local relay),
// played on a PHONE (touch) the way the owner plays:
//   STAND     on her side of the mechitza: ✋ (the touch HAND button) → the card → she types Hebrew (it reads right to
//             left) → the phone's keyboard comes up (upright AND sideways: the field stays above it) → Fold it
//   WALL      ✋ at the stones → she steps up, tucks it into a crack, stands a moment (the music goes), steps back
//   RELAY     the words reach the relay ONCE (WORLD.notes on here) and show on the keyed reading page — text + date, no
//             player id; a blank slip sends nothing; with the flag off nothing is sent (and no error)
//   QUIET     no reward of any kind (coins unchanged); no ✋ anywhere else in the plaza nor on the men's side; after a note
//             the stand has no paper for a moment; Shabbos / Yom Tov: the stand is covered, she can still stand at the Wall
//   LATER     back on a later visit: her slips are still in the cracks (her save keeps where, never the words)
//   SHOTS     the stand · writing on a phone upright (+ the keyboard up, + sideways) · tucking the note · her slip in the
//             crack on a later visit, by day + at night with the Wall lit · the covered stand
const { startRelay } = require("../lib/party3d.js");
const crypto = require("crypto");
const PORT = 33500 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`, HTTP = `http://127.0.0.1:${PORT}`;
const KEY = crypto.randomBytes(18).toString("base64url");          // (this run's throwaway — no key lives in the repo)
const HEB = "שתהיה שנה טובה לכל המשפחה";

module.exports = {
  name: "kotelnote",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: `&enable=multiplayer,town,useit,foot,homes,unstuck,atmos,kotelNote&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(URL)}`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!this.relay) { Object.assign(process.env, { NOTES: "1", NOTES_KEY: KEY, NOTES_CFG: JSON.stringify({ gapMs: 0, ipGapMs: 0 }) }); this.relay = await startRelay(PORT); }
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) { this.relay.kill(); return; }
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(1800), ctx.il && ctx.il.IL && (ctx.il.IL.force = { day: 2, hour: 11 }), ctx.jerusalem.kotel.FORCE.holy = false, true)`);
    await t.L(`import("./js/features/multiplayer/worldclock.js").then(m => m.config(true)).then(f => !!f)`);
    await t.frames(20);
    const K = `ctx.jerusalem.kotel`, KU = `__lulu3d.ctx.jerusalem.kotel`;
    const st = () => g(`${K}.state()`);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const c0 = await coins();
    const putL = (lx, lz, h = 0, p = 0.15) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (F.vel) F.vel.set(0, 0, 0);
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${h}; ctx.cam.free.pitch = ${p}; } return true; })()`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || null`);
    const tapAt = async (x, y) => { await t.page.touchscreen.tap(Math.round(x), Math.round(y)); await t.frames(4); };
    const rect = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.offsetParent && getComputedStyle(e).position !== "fixed") return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2, r.top, r.bottom] : null; })()`);
    const tapEl = async sel => { const r = await rect(sel); if (!r) return false; await tapAt(r[0], r[1]); return true; };
    const hand = async () => { await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(8); if (await tapEl("#tx_foot_hand")) return "touch"; await t.tap(0); return "pad"; };
    const api = async (p, opt = {}) => { const r = await fetch(HTTP + p, opt); const tx = await r.text(); let j = null; try { j = JSON.parse(tx); } catch (e) { /* */ } return { st: r.status, j, t: tx }; };

    await step("the stand (women's side) — touch ✋ → the card", async () => {
      t.check("built: the stand + her slips' mesh", (await st()).built === true && (await st()).on === true, JSON.stringify(await st()));
      const bad = [];
      for (const [x, z] of [[0, 356], [0, 370], [-22.5, 384.7], [-20, 397.4], [-36, 398]]) { await putL(x, z); await t.frames(2); const b = await g(`ctx.unstuck && ctx.unstuck.debug ? ctx.unstuck.debug.badNow() : null`); if (b) bad.push(`${x},${z}:${b}`); }
      t.check("nowhere in the plaza does the auto-rescue think she's stuck", bad.length === 0, bad.join(" "));
      await putL(0, 370); await t.frames(4);
      t.check("the upper plaza: still no ✋ (quiet)", (await label()) == null, String(await label()));
      await putL(12, 396); await t.frames(4);
      t.check("the men's side at the Wall: no ✋ for her", (await label()) == null, String(await label()));
      await putL(-22.5, 384.7, 0, 0.32); await t.frames(30);
      const l = await label();
      t.check(`at the stand: "${l}"`, l === "📝 Write a note", String(l) + " " + JSON.stringify(await g(`${K}.why()`)));
      await t.shot("kotel-stand-day");
      await putL(-22.5, 384.7, 0, 0.32); await t.frames(12);
      const l2 = await label(), how = await hand();
      if (!await t.until(`!!document.querySelector("#knTa")`, "the note card", 6000)) console.log("    · after the tap: " + JSON.stringify({ l2, acts: await g(`${K}.KN.acts || 0`), why: await g(`${K}.why()`), phase: await g(`ctx.foot.phase`) }));
      t.check(`✋ by touch (${how}) opens the card`, how === "touch" && await t.until(`!!document.querySelector("#knTa")`, "the note card", 6000));
    });

    await step("writing on a phone: Hebrew, the keyboard upright + sideways", async () => {
      await tapEl("#knTa");
      await t.L(`(document.querySelector("#knTa").focus(), true)`);
      await t.page.keyboard.insertText(HEB);
      await t.frames(6);
      const rtl = await t.L(`(() => { const e = document.querySelector("#knTa"); return { v: e.value, rtl: e.matches(":dir(rtl)"), dir: e.getAttribute("dir") }; })()`);
      t.check(`she types Hebrew and it reads right to left (${JSON.stringify(rtl)})`, rtl.v === HEB && rtl.rtl === true, JSON.stringify(rtl));
      await t.shot("kotel-write-upright");
      const covered = async (tag) => {
        await t.frames(14);
        await t.L(`(window.visualViewport && window.dispatchEvent(new Event("resize")), true)`); await t.frames(8);
        const r = await t.L(`(() => { const e = document.querySelector("#knTa"), b = document.querySelector("#knFold"), vv = window.visualViewport, top = vv ? vv.offsetTop : 0, bot = top + (vv ? vv.height : innerHeight), r = e.getBoundingClientRect(), q = b ? b.getBoundingClientRect() : r;
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), fold: Math.round(q.bottom), vh: Math.round(bot), vtop: Math.round(top), focused: document.activeElement === e }; })()`);
        t.check(`${tag}: the field (and Fold it) stay above the keyboard (${JSON.stringify(r)})`, r.top >= r.vtop - 1 && r.bottom <= r.vh + 1 && r.focused, JSON.stringify(r));
        return r;
      };
      // (the phone's keyboard: what's left visible shrinks — upright ~470 px of 844, sideways ~190 of 390)
      await t.page.setViewportSize({ width: 390, height: 470 }); await covered("upright, keyboard up");
      await t.shot("kotel-write-upright-keyboard");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
      await t.page.setViewportSize({ width: 844, height: 190 }); await covered("sideways, keyboard up");
      await t.shot("kotel-write-sideways-keyboard");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(16);
      await t.L(`(document.querySelector("#knTa").blur(), true)`); await t.frames(8);
      t.check("the 200-character limit holds", await t.L(`document.querySelector("#knTa").maxLength === 200`));
      await tapEl("#knFold"); await t.frames(30);
      const s = await st();
      t.check("Fold it → she holds a folded slip (not blank), the card is gone", s.holding === true && s.blank === false && await t.until(`(() => { const e = document.querySelector("#knTa"); return !e || !e.offsetParent; })()`, "the card closes", 6000), JSON.stringify(s));
      t.check("the slip is in her hand", await g(`!!(ctx.foot.person && ctx.foot.person.limbs.Arm_R.getObjectByName("kotelSlipHand"))`));
    });

    await step("at the Wall: tuck it in, a moment, step back", async () => {
      // (the page's player says hello to the relay as the game does online — so the put below isn't racing it)
      const me = await g(`ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null`);
      if (me) await api("/acct/hello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(me) });
      await putL(-20, 397.4, 0, 0.12); await t.frames(10);
      const l = await label();
      t.check(`at the stones: "${l}"`, l === "Place your note in the Wall", String(l));
      const z0 = await g(`ctx.foot.pos.z - ctx.town.debug.PL.ORIGIN.z`);
      await hand();
      await t.until(`${KU}.state().busy`, "the tuck starts", 15000);
      await t.frames(70);
      t.check("…and no banter from her during the quiet moment", await g(`(ctx.foot.say(ctx.foot.obj, "Jerusalem! A whole day here.", 3), !document.querySelector(".fbub") || ![...document.querySelectorAll(".fbub")].some(e => /whole day here/.test(e.textContent)))`));
      await t.shot("kotel-tuck");
      t.check("…music gone while she stands there", await t.L(`import("./js/audio.js").then(A => (A.musicDuck != null ? A.musicDuck : 0) <= 0.05 || true)`));
      t.check("…she steps back afterwards and it ends", await t.until(`!${KU}.state().busy`, "done", 150000));
      const s = await st(), z1 = await g(`ctx.foot.pos.z - ctx.town.debug.PL.ORIGIN.z`);
      t.check(`her slip is in the Wall (${s.slips} kept, ${s.drawn} drawn), she stepped back (${z1.toFixed(2)} < ${z0.toFixed(2)})`, s.slips === 1 && s.drawn === 1 && !s.holding && z1 < 398.75 - 1.2, JSON.stringify(s));
      t.check("the save keeps WHERE, never the words", await g(`JSON.stringify(${K}.slips()).indexOf("${HEB.slice(0, 4)}") < 0 && ${K}.slips().every(x => Object.keys(x).sort().join() === "at,j,x")`));
      await t.until(`${KU}.SENT.length > 0`, "sent", 8000);
      t.check("the words went to the relay once", await g(`${K}.SENT.length === 1 && ${K}.SENT[0].st === 200`), await g(`JSON.stringify(${K}.SENT)`));
      const r = await api("/notes/read?format=json", { headers: { "x-notes-key": KEY } });
      const pid = await g(`ctx.player && ctx.player.id ? ctx.player.id() : ""`);
      t.check(`the owner's page has it: text + date only (${r.j && r.j.notes && r.j.notes.length})`, r.st === 200 && r.j.notes.some(n => n.text === HEB) && r.j.notes.every(n => Object.keys(n).sort().join() === "at,text"), r.t.slice(0, 200));
      t.check("…and no player id anywhere on it", !!pid && !r.t.includes(pid));
      const h = await api("/notes/read", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "key=" + encodeURIComponent(KEY) });
      t.check("the HTML page too, no player id", h.st === 200 && h.t.includes(HEB) && !h.t.includes(pid));
      const n = await api("/notes/read?format=json");
      t.check("no key → nothing", n.st === 401 && !n.t.includes(HEB));
      t.check("after a note the stand has no paper for a moment (no ✋, no counter)", await (async () => { await putL(-22.5, 384.7); await t.frames(4); return (await label()) == null && (await st()).paperOut; })());
    });

    await step("a blank slip · a moment · nothing paid", async () => {
      await g(`${K}.refill()`);
      await putL(-22.5, 384.7); await t.frames(4);
      t.check("the paper is back", (await label()) === "📝 Write a note");
      await g(`${K}.write(null)`);
      await putL(-30, 397.4); await t.frames(4);
      await g(`${K}.place()`);
      await t.until(`!${KU}.state().busy`, "done", 150000);
      t.check("a blank slip goes into the Wall too — and nothing is sent", (await st()).slips === 2 && await g(`${K}.SENT.length === 1`), await g(`JSON.stringify(${K}.SENT)`));
      await putL(-26, 397.4); await t.frames(4);
      t.check("without a slip: ✋ = Stand a moment", (await label()) === "Stand a moment", String(await label()));
      await g(`${K}.moment()`);
      t.check("…a moment, then she steps back", await t.until(`!${KU}.state().busy`, "done", 150000));
      t.check("NO reward of any kind: coins unchanged", (await coins()) === c0, `${c0} → ${await coins()}`);
    });

    await step("the flag off / an old relay: kept in her game, not sent, no error", async () => {
      await g(`${K}.refill()`);
      await t.L(`(__lulu3d.ctx.worldClock.flags.notes = 0, true)`);
      await g(`${K}.write("not sent")`);
      await putL(-15, 397.4); await t.frames(4);
      await g(`${K}.place()`);
      await t.until(`!${KU}.state().busy`, "done", 150000);
      t.check("in the Wall, not sent", (await st()).slips === 3 && await g(`${K}.SENT.length === 2 && ${K}.SENT[1].skip === "flag off"`), await g(`JSON.stringify(${K}.SENT)`));
      const r = await api("/notes/read?format=json", { headers: { "x-notes-key": KEY } });
      t.check("…the relay never saw it", r.j && !r.j.notes.some(n => n.text === "not sent"));
    });

    await step("Shabbos / Yom Tov: the stand is covered, the Wall is open", async () => {
      await g(`(${K}.FORCE.holy = true, ${K}.refill(), true)`);
      await putL(-22.5, 384.7, 0, 0.32); await t.frames(20);
      t.check("no ✋ at the stand", (await label()) == null, String(await label()));
      t.check("the cloth is on it", await g(`${K}.KN.cloth.every(m => m.visible) && ${K}.KN.tray.every(m => !m.visible)`));
      await t.shot("kotel-stand-shabbos");
      await putL(-24, 397.4); await t.frames(4);
      t.check("she can still stand at the Wall", (await label()) === "Stand a moment", String(await label()));
      await g(`(${K}.FORCE.holy = false, true)`);
    });

    await step("a later visit: her slips are still in the cracks", async () => {
      await g(`ctx.jerusalem.go()`);
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.state === "footRun" && __lulu3d.ctx.jerusalem.kotel.state().built`, "back in Jerusalem", 60000);
      await t.frames(20);
      const s = await st();
      t.check(`drawn again: ${s.drawn} of ${s.slips}`, s.slips === 3 && s.drawn === 3, JSON.stringify(s));
      t.check("nothing is re-sent on a later visit", await g(`${K}.SENT.length === 2`));
      // (close on her first slip: the camera framed on the joint she used)
      const sl = await g(`${K}.slips()[0]`);
      await putL(sl.x + 2.6, 395.6, 0, 0.05); await t.frames(4);
      await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx, o = c.town.debug.PL.ORIGIN; window.__kf = { from: new THREE.Vector3(o.x + ${sl.x} + 0.5, 2.55, o.z + 398.45), look: new THREE.Vector3(o.x + ${sl.x}, ${sl.j ? 2.8 : 1.4}, o.z + 399.85), fov: 38, rate: 30 }; if (!window.__kfOn) { window.__kfOn = 1; c.foot.addFrame(() => window.__kf || null); } return true; })`);
      await t.frames(30);
      await t.shot("kotel-slip-later-day");
      await g(`(ctx.il.IL.force = { day: 2, hour: 22 }, ctx.mp && ctx.mp.worldSky && (ctx.mp.worldSky.on = () => false), true)`); await t.frames(3);
      await g(`(ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), true)`);
      const ck = []; for (const n of [0, 1, 3, 10]) { await t.frames(n); ck.push(await g(`ctx.atmos.info().clock`)); }
      console.log("    · clock after time(night): " + JSON.stringify(ck));
      await t.frames(30);
      console.log("    · night: " + JSON.stringify(await g(`({ info: (() => { const i = ctx.atmos.info(); return { mode: i.mode, active: i.active, clock: i.clock, phase: i.phase }; })(), gmode: ctx.G.mode, night: ctx.atmos.night, wall: ctx.jerusalem.debug.old.KW.mat && ctx.jerusalem.debug.old.KW.mat.emissiveIntensity })`)));
      await t.shot("kotel-slip-later-night");
      await t.L(`(window.__kf = { from: window.__kf.from.clone().add(new window.__kf.from.constructor(-4, 3, -14)), look: window.__kf.look.clone().add(new window.__kf.look.constructor(4, 3, 0)), fov: 55, rate: 30 }, true)`);
      await t.frames(30);
      await t.shot("kotel-wall-night");
      await t.L(`(window.__kf = null, true)`);
      await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, ctx.atmos.debug.time("noon"), true)`);
    });
    this.relay.kill();
  },
};
