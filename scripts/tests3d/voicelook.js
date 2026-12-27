// 🎙️ THE MICROPHONE BUTTON HAS ITS OWN PLACE (features/voice, ci/voice): with a friend in the group, at every size a player has, driving and on foot: it lies on nothing and nothing lies on it.
const { startRelay, guestPage, hostPage, setWallCap, sleep } = require("../lib/party3d.js");
const PORT = 30000 + (process.pid % 20000), Q = `&enable=party,foot,town,openworld,friends,minimap&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, LOW = { settings: { quality: "low" } };
const save = n => ({ totalCoins: 1234567, ownedSkins: ["pink"], selectedSkin: "pink", mpName: n });
const SIZES = [[320, 568, "touch"], [390, 844, "touch"], [844, 390, "touch"], [568, 320, "touch"], [768, 1024, "touch"], [390, 844, "gamepad"], [1280, 720, "keyboard"], [1920, 1080, "tv"]];
const HITS = `(() => { const v = document.getElementById("voiceBtn"), shown = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity > 0.05 && r.width > 2 && r.height > 2; };
  if (!v || !shown(v)) return ["not shown"]; const r = v.getBoundingClientRect(), out = []; if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push("off the screen");
  for (const s of ["#hud .hud-tl .pill", "#tripLabel", "#pauseBtn", "#phoneBtn", "#radioBtn", "#radioBtn .rb-nm", "#phoneBtn .lp-key", "#objLine:not(.empty) .obj-main > *", "#slot-left > *", "#slot-right > *", "#slot-center > *:not(#objLine)", "#slot-bottom .prompt", "#touch .tbtn", "#stickBase", "#touchExtra > *", "#hud .hud-br .speedo", "#padHint", "#banner:not(.hidden)", "#skipBtn.show", "#minimap.on:not(.fold) .mm-face", "#minimap.on:not(.fold) .mm-x", "#minimap.on.fold .mm-open"])
    for (const e of document.querySelectorAll(s)) { if (!shown(e) || v.contains(e)) continue; const q = e.getBoundingClientRect(); if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(s); }
  const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!at || !v.contains(at)) out.push("covered by " + (at ? at.id || at.className : "?")); return out; })()`;
module.exports = {
  name: "voicelook", fast: "real", viewport: { width: 480, height: 300 }, query: Q, save2d: save("Kugel Kid"), save3d: LOW,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(3 * 60000); const A = hostPage(t); let B = null;
    try {
      await A.until(`ctx.state === "title"`, "the title", 60000); await A.game(`(ctx.party.hostRoam(), 1)`); await A.until(`ctx.party.connected && ["playing", "footRun"].includes(ctx.state)`, "out in the world", 40000); const [code, ua] = await A.game(`[ctx.party.code, ctx.party.uid]`);
      B = await guestPage(t, "Latke", save("Latke Legend"), `${Q}&party=${code}&with=${ua}`, { width: 320, height: 240 }, LOW); await A.until(`ctx.voice && ctx.voice.available`, "a friend", 60000); await A.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`); await B.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`); await A.until(`ctx.voice.debug().peers.some(p => p.st === "on")`, "talking", 30000); await sleep(4000);
      for (const how of ["driving", "on foot"]) {
        if (how === "on foot") { if (!await A.game(`ctx.state === "footRun"`)) await A.game(`(ctx.foot.start("test", {}), 1)`); await A.until(`ctx.foot.active`, "on foot", 20000); } else if (await A.game(`ctx.state === "footRun"`)) continue;
        for (const [w, h, d] of SIZES) {
          await A.page.setViewportSize({ width: w, height: h }); await A.L(`(async () => { const { input } = await import("./js/input.js"), H = await import("./js/hud.js"); input.device = "${d === "tv" ? "gamepad" : d}"; input.guessed = false; document.body.classList.toggle("touch", ${d === "touch"}); document.body.classList.toggle("tv", ${d === "tv"}); H.showTouch(${d === "touch"}); H.refit(); return 1; })()`);
          await sleep(1300); let hit = await A.L(HITS); if (hit.length) { await sleep(1500); hit = await A.L(HITS); } t.check(`${how}, ${w} × ${h} ${d}: its own place`, !hit.length, hit.join(", ")); await t.shot(`voice-${how === "driving" ? "car" : "foot"}-${w}x${h}-${d}`);
        }
      }
      // a controller: a TAP on L3 is still the phone, HELD it's the microphone
      if (await A.game(`ctx.foot.active`)) { await A.page.setViewportSize({ width: 640, height: 360 }); await A.L(`(window.__rad = 0, 1)`); await A.L(`import("./js/input.js").then(m => { window.__inp = m.input; const f = () => { if (m.input.pressed && (m.input.pressed.phone || m.input.pressed.map)) window.__rad++; requestAnimationFrame(f); }; f(); return 1; })`);
        const m0 = await A.game(`ctx.voice.mic`); await t.hold(10); await sleep(150); await t.hold(10, 0); await sleep(700); t.check("a tap on L3: the phone, not the microphone", (await A.game(`!!ctx.phone.isOpen`) || await A.L(`window.__rad`) > 0) && await A.game(`ctx.voice.mic`) === m0); await A.game(`(ctx.phone.closePhone(), 1)`); await sleep(900);
        const r0 = await A.L(`window.__rad`); await t.hold(10); await sleep(1200); await t.hold(10, 0); await sleep(500); t.check("held: the microphone, not the phone", await A.game(`ctx.voice.mic`) === "off" && m0 === "live" && await A.L(`window.__rad`) === r0, m0); await A.game(`ctx.voice.tap().then(() => ctx.voice.mic === "live" ? 0 : ctx.voice.tap()).then(() => 1)`); await sleep(900); }
      t.check("the game's own sound is awake after all that", await A.L(`import("./js/audio.js").then(m => m.audio.ready && !m.isMuted())`));
      // in 👯: she and her friend
      await A.page.setViewportSize({ width: 390, height: 844 }); await A.game(`(ctx.phone.openPhone("owparty"), 1)`); await sleep(1800); t.check("👯 shows my microphone and my friend's", await A.L(`!!document.getElementById("vcMe") && document.querySelectorAll("#lpApp [data-vc]").length === 1`)); await t.shot("voice-party");
      await A.L(`(document.querySelector("#lpApp [data-u]").click(), 1)`); await sleep(1200); t.check("her page: silence her, how loud", await A.L(`!!document.getElementById("vcMute") && !!document.getElementById("vcVol")`)); await t.shot("voice-friend");
      // the lobby has no HUD: there the button stands by itself
      await A.game(`(ctx.phone.closePhone(), ctx.group.leave(), 1)`); await sleep(800); await A.game(`(L3.setState("title"), ctx.party.hostParty(), 1)`); await A.until(`ctx.party.connected && ctx.state === "partyLobby"`, "a lobby", 40000); const c2 = await A.game(`ctx.party.code`);
      await B.game(`(ctx.party.join("${c2}"), 1)`); await A.until(`ctx.voice.available && ctx.state === "partyLobby"`, "a friend in the lobby", 40000); await sleep(900);
      for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) { await A.page.setViewportSize({ width: w, height: h }); await sleep(900);
        const c = await A.L(`(() => { const v = document.getElementById("voiceBtn"), r = v.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const hit = [...document.querySelectorAll("#screenCard button, #screenCard h1, #screenCard h2")].filter(e => { const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1; }).map(e => e.textContent.slice(0, 20)); return { w: r.width, on: v.contains(at), hit, st: __lulu3d.state }; })()`);
        t.check(`in the lobby, ${w} × ${h}: there, on nothing`, c.st !== "partyLobby" || (c.w > 20 && c.on && !c.hit.length), JSON.stringify(c)); await t.shot(`voice-lobby-${w}x${h}`); }
    } catch (e) { t.check("voicelook threw", false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("no page errors", !B.errors.length, B.errors.slice(0, 2).join(" | ").slice(0, 400)); await B.page.close().catch(() => { }); } relay.kill(); }
  },
};
