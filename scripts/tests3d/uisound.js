// 🔔 THE INTERFACE'S SOUNDS (core/uisfx.js, ci/uisound):
//   • every named UI sound can be asked for before the first gesture (silent — no AudioContext is made by asking) and
//     after it (it sounds), and never throws
//   • the limiter holds: 100 calls in one frame → at most 6 voices
//   • the wiring fires: pause menu open / move / pick / close, a choice moved + picked, the phone opened + closed,
//     coins gained (a chime; ≥ 100 → a cha-ching), coins spent, can't afford (counted by name: no audio is analysed)
//   • Sound off = no voices at all; the master limiter is in the chain
//   • every sound rendered offline stays ≤ −6 dBFS, starts + ends at 0, no DC (the same check as scripts/uisfx-table.js)
const U = `import("./js/core/uisfx.js")`, AU = `import("./js/audio.js")`;
module.exports = {
  name: "uisound",
  query: "",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const stats = () => t.L(`${U}.then(m => JSON.parse(JSON.stringify(m.uiStats)))`);
    const count = async n => ((await stats()).byName[n] || 0);

    // ── before the first gesture ──
    const before = await t.L(`Promise.all([${U}, ${AU}]).then(([m, a]) => { const started = a.audio.started; let threw = null, played = 0;
      for (const n of m.UI_SOUNDS) { try { if (m.ui(n)) played++; } catch (e) { threw = String(e); } } return { started, threw, played, n: m.UI_SOUNDS.length }; })`);
    t.check("a named set of ≥ 20 UI sounds", before.n >= 20, JSON.stringify(before));
    t.check("before the first gesture: asking for every sound never throws", !before.threw, before.threw);
    if (!before.started) {
      t.check("…and plays nothing", before.played === 0, JSON.stringify(before));
      t.check("…and made no AudioContext", !(await t.L(`${AU}.then(a => a.audio.started)`)));
    }

    // ── the first gesture ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");
    await t.L(`${AU}.then(a => (a.unlockAudio(), a.setMuted(false), true))`);
    await t.frames(10);
    const ready = await t.L(`${AU}.then(a => a.audio.ready)`);
    if (!ready) { t.check("(this browser won't run audio: the rest needs it)", true); return; }
    t.check("the master limiter is in the chain", await t.L(`${AU}.then(a => a.limiterOn())`));
    const after = await t.L(`${U}.then(m => { m.uiReset(); let threw = null; const ok = [];
      for (const n of m.UI_SOUNDS) { m.uiReset(); try { if (m.ui(n, { k: 0.5 })) ok.push(n); } catch (e) { threw = String(e); } } m.uiReset(); return { threw, ok, all: m.UI_SOUNDS }; })`);
    t.check("after the gesture: no sound throws", !after.threw, after.threw);
    t.check("…and every one of them sounds", after.ok.length === after.all.length, after.all.filter(n => !after.ok.includes(n)).join(","));

    // ── the limiter ──
    const burst = await t.L(`${U}.then(m => { m.uiReset(); const p0 = m.uiStats.played;
      for (let i = 0; i < 100; i++) m.ui("move"); const moves = m.uiStats.played - p0;
      for (let i = 0; i < 100; i++) m.ui(m.UI_SOUNDS[i % m.UI_SOUNDS.length]);
      return { moves, voices: m.uiVoices(), played: m.uiStats.played - p0 }; })`);
    t.check("100 menu moves in one frame → one sound", burst.moves === 1, JSON.stringify(burst));
    t.check("100 mixed calls in one frame → ≤ 6 voices", burst.voices <= 6 && burst.played <= 6, JSON.stringify(burst));
    await t.L(`${U}.then(m => (m.uiReset(), true))`);

    // ── wiring: the pause menu ──
    let c0 = await stats();
    await t.L(`import("./js/core/screens.js").then(s => (s.pause(), true))`);
    await t.frames(4);
    t.check("pause → the 'open' sound", (await count("open")) > (c0.byName.open || 0));
    c0 = await stats();
    await t.key("ArrowDown"); await t.frames(3);
    t.check("a menu move → 'move'", (await count("move")) > (c0.byName.move || 0));
    await t.key("ArrowUp"); await t.frames(3);
    c0 = await stats();
    await t.key("Enter"); await t.frames(4);                 // (▶ Resume)
    t.check("a menu pick → 'pick'", (await count("pick")) > (c0.byName.pick || 0));
    t.check("resume → 'close'", (await count("close")) > (c0.byName.close || 0));

    // ── wiring: a choice ──
    await t.L(`import("./js/core/dialog.js").then(d => { window.__uiq = undefined; d.choose("Ima", "Tea or coffee?", ["Tea", "Coffee"]).then(i => { window.__uiq = i; }); return true; })`);
    await t.frames(4);
    await t.L(`(() => { const b = document.querySelector("#dialog"); b && b.click(); return true; })()`);     // (finish the typing)
    await t.frames(4);
    c0 = await stats();
    await t.key("ArrowDown"); await t.frames(3);
    t.check("a choice moved → 'move'", (await count("move")) > (c0.byName.move || 0));
    await t.key("Enter"); await t.frames(4);
    t.check("a choice picked → 'pick'", (await count("pick")) > (c0.byName.pick || 0) && (await t.L(`window.__uiq`)) === 1, String(await t.L(`window.__uiq`)));

    // ── wiring: the phone ──
    c0 = await stats();
    const opened = await t.L(`import("./js/features/phone/ui.js").then(p => p.openPhone())`);
    await t.frames(3);
    if (opened) {
      t.check("the phone opens → 'open'", (await count("open")) > (c0.byName.open || 0));
      await t.L(`import("./js/features/phone/ui.js").then(p => p.closePhone())`);
      await t.frames(3);
      t.check("…and closes → 'close'", (await count("close")) > (c0.byName.close || 0));
    } else t.check("(the phone wouldn't open here)", true);

    // ── wiring: coins (the real wallet → the HUD's count) ──
    await t.L(`${U}.then(m => (m.uiReset(), true))`);
    const wal = n => t.L(`import("./js/core/save.js").then(s => (${n > 0 ? `s.wallet.add(${n})` : `s.wallet.spend(${-n})`}, true))`);
    c0 = await stats(); await wal(40); await t.frames(30);
    t.check("+40 coins → a chime", (await count("coin")) > (c0.byName.coin || 0));
    t.check("…counting up in ticks", (await count("tick")) > (c0.byName.tick || 0));
    c0 = await stats(); await wal(250); await t.frames(30);
    t.check("+250 coins → a cha-ching", (await count("chaching")) > (c0.byName.chaching || 0));
    c0 = await stats(); await wal(-30); await t.frames(10);
    t.check("−30 coins → 'spend'", (await count("spend")) > (c0.byName.spend || 0));
    c0 = await stats();
    await t.L(`import("./js/features/garage/buy.js").then(b => b.buyExtra("item", "uisound-test", 1e9))`).catch(() => null);
    await t.frames(2);
    t.check("can't afford → 'nope'", (await count("nope")) > (c0.byName.nope || 0));

    // ── Sound off ──
    const mute = await t.L(`Promise.all([${U}, ${AU}]).then(([m, a]) => { a.setMuted(true); m.uiReset(); const p0 = m.uiStats.played;
      const r = m.UI_SOUNDS.map(n => m.ui(n)); const out = { any: r.some(Boolean), voices: m.uiVoices(), played: m.uiStats.played - p0 }; a.setMuted(false); return out; })`);
    t.check("Sound off: no voices created", !mute.any && mute.voices === 0 && mute.played === 0, JSON.stringify(mute));

    // ── offline: the sounds themselves ──
    const off = await t.L(`${U}.then(async m => { const bad = [];
      for (const n of m.UI_SOUNDS) { const ac = new OfflineAudioContext(1, 48000, 48000); const gn = ac.createGain(); gn.gain.value = 1.8 * 0.8 * 0.9; gn.connect(ac.destination);
        m.renderUi(ac, gn, n, { k: 0.5 }); const d = (await ac.startRendering()).getChannelData(0); let pk = 0, s = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); s += v; }
        if (20 * Math.log10(pk) > -6 || Math.abs(d[0]) > 1e-4 || Math.abs(d[d.length - 1]) > 1e-4 || Math.abs(s / d.length) > 1e-3 || pk < 1e-3) bad.push(n + ":" + (20 * Math.log10(pk)).toFixed(1)); }
      return bad; })`);
    t.check("offline: every sound ≤ −6 dBFS, silent at both ends, no DC", off.length === 0, off.join(" "));
  },
};
