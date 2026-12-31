// 🎼 The score (js/score.js + features/hustle/score.js) and the 📻 radio's own songs (features/hustle/data.js):
//   • every new track is really there (3d/assets/music), and every station song has a name for the ticker
//   • a station plays a song, then the NEXT one from its start (not where it was left); on Chanukah SIMCHA starts on
//     its Chanukah song
//   • a police chase: 'Left Lane Getaway' takes over on LULU FM and on foot — a station she picked keeps playing — and
//     the trip's own music comes back when the chase is over
//   • rooms: the room table (ROOM_MUSIC) names real rooms; walking into one plays its music; a stranger's house plays
//     the tiptoe theme (sneaking) or the home theme (a guest)
module.exports = {
  name: "score",
  query: "&enable=hustle,interiors,cityhall,seasons",
  viewport: { width: 1280, height: 720 },
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { best: 1000, settings: { quality: "low", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const src = () => t.L(`import("./js/audio.js").then(m => m.musicSrc())`);
    const SCORE = `import("./js/score.js")`, DATA = `import("./js/features/hustle/data.js")`;

    // ── the files ────────────────────────────────────────────────────────────
    const files = await t.L(`Promise.all([${SCORE}, ${DATA}]).then(([s, d]) => ({
      tracks: Object.values(s.TRACK), rooms: s.ROOM_MUSIC, moments: s.MOMENTS,
      songs: Object.keys(d.SONGS), stations: d.STATIONS.map(x => ({ id: x.id, tracks: (x.tracks || []).concat(...Object.values(x.seasonal || {})).filter(Boolean) })) }))`);
    const own = [...new Set(files.tracks.concat(files.songs.filter(u => u.startsWith("assets/music/"))))];
    t.check(`the game's own music: ${own.length} tracks (7 for moments + rooms, 11 radio songs, 3 talk shows)`, own.length === 21, own.join(", "));
    const sizes = await t.L(`Promise.all(${JSON.stringify(own)}.map(u => fetch(u).then(r => r.ok ? r.blob() : null).then(b => [u, b ? b.size : 0])))`);
    t.check("…every one of them is really there (an mp3 of 0.5–2.5 MB)", sizes.every(([, n]) => n > 5e5 && n < 2.5e6), sizes.filter(([, n]) => !(n > 5e5 && n < 2.5e6)).map(x => x.join(" ")).join(" | "));
    const unnamed = files.stations.flatMap(s => s.tracks.filter(u => !files.songs.includes(u)).map(u => s.id + ": " + u));
    t.check("every station song has a name for the ticker (SONGS)", unnamed.length === 0, unnamed.join(" | "));
    const country = files.stations.find(s => s.id === "country");
    t.check("🤠 ROUTE 9 COUNTRY has four songs of its own", !!country && country.tracks.length === 4 && country.tracks.every(u => u.startsWith("assets/music/")), JSON.stringify(country));
    const noRoom = await g(`(${JSON.stringify(Object.keys(files.rooms))}).filter(id => !ctx.interiors[id])`);
    t.check("the room table names real rooms", noRoom.length === 0, noRoom.join(", "));

    // ── the radio: a song, then the next one from its start ─────────────────
    await g(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");                                           // (a real key press the game doesn't use: the browser lets audio play)
    await t.L(`import("./js/audio.js").then(m => (m.unlockAudio(), m.audio.musicOn || m.toggleMusic(), true))`);
    await g(`(ctx.hustle.hold(1e6), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 0, true)`);
    await t.frames(10);
    t.check("LULU FM: the trip's own track", await src() === "../luludriving.mp3", await src());
    await g(`ctx.hustle.radio.tune("country")`);
    await t.frames(4);
    const first = await src();
    t.check("ROUTE 9 COUNTRY: one of its songs is on", country.tracks.includes(first), first);
    await g(`(ctx.hustle.radio.debugNextSong(), true)`);
    await t.until(`(() => { const s = __lulu3d.ctx.hustle.radio.state(); return s.src !== ${JSON.stringify(first)}; })()`, "the next song comes on", 20000);
    const second = await src();
    t.check("…the NEXT song of the station", country.tracks.includes(second) && country.tracks.indexOf(second) === (country.tracks.indexOf(first) + 1) % country.tracks.length, `${first} → ${second}`);
    t.check("…the DJ says what's on", await t.L(`/up next/.test(document.querySelector(".hs-radio .tx").textContent)`), await t.L(`document.querySelector(".hs-radio .tx").textContent`));
    const left = await t.L(`import("./js/audio.js").then(m => m.musicLeft())`);
    t.check("…and how much of it is left can be read (a song plays to its end)", left == null || left > 60, String(left));

    // ── 🎙️ KVETCH 1450: recorded shows (heard like a song, to their end), the phones open between them — NO music ──
    const vol = () => g(`ctx.hustle.radio.volume()`);
    const tick = () => t.L(`document.querySelector(".hs-radio .tx").textContent`);
    const shows = await t.L(`${DATA}.then(d => d.SHOWS)`);
    const rsrc = `window.__lulu3d.ctx.hustle.radio.state().src`;
    await g(`ctx.hustle.radio.tune("talk")`);
    await t.frames(4);
    t.check("KVETCH opens on one of its recorded shows (no hold music)", !!shows[await src()], String(await src()));
    await g(`ctx.hustle.radio.debugTrack("talk", 0)`);
    await t.frames(4);
    t.check("'Lulu Breaking News' is on", /breaking-news/.test(await src() || ""), await src());
    t.check("…at a song's volume", await vol() >= 0.3, String(await vol()));
    t.check("…Dr. Feh's text call-ins wait while it talks", await g(`(ctx.hustle.radio.debugMsgT(0), true)`) && (await t.frames(30), !/CALLER|^\s*AD\b/.test(await tick())), await tick());
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`${rsrc} == null`, "the phones open", 8000);
    t.check("after the show the phones are open: no music at all", (await src()) == null, String(await src()));
    await t.until(`/DR\\. FEH|CALLER/.test(document.querySelector(".hs-radio .tx").textContent)`, "Dr. Feh takes a call", 20000);
    t.check("…and Dr. Feh takes a call right away", /DR\. FEH|CALLER/.test(await tick()), await tick());
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`/daily-kvetch/.test(${rsrc} || "")`, "the other show", 8000);
    t.check("…then the next show ('The Daily Kvetch')", /daily-kvetch/.test(await src() || ""), await src());
    const talk = await g(`ctx.hustle.radio.playlist("talk")`);
    t.check("…three shows, the phones between them, and not one song", talk.length === 6 && talk.every((u, i) => (i % 2 ? u === "" : !!shows[u])) && /lakewood-address/.test(talk[4]), talk.join(", "));

    // ── 📣 voices: one sprite of short spoken lines (features/hustle/voice.js) ──────────────────────────────────────
    const VO = `import("./js/features/hustle/voice.js")`, CU = `import("./js/features/hustle/voicecues.js")`;
    const cues = await t.L(`${CU}.then(m => m.CUES)`);
    const ids = Object.keys(cues), spans = ids.map(k => cues[k]);
    const vsize = await t.L(`fetch("assets/voice/lines.mp3").then(r => r.ok ? r.blob() : null).then(b => b ? b.size : 0)`);
    t.check(`the voice sprite is there (${ids.length} lines, ${Math.round(vsize / 1024)} KB) and its cues don't overlap`,
      vsize > 3e5 && vsize < 1.6e6 && ids.length >= 55 && spans.every(([a, d], i) => d > 0.3 && d < 6 && (i === 0 || a >= spans[i - 1][0] + spans[i - 1][1] + 0.2)) && spans[spans.length - 1][0] + spans[spans.length - 1][1] < 170, JSON.stringify(spans.slice(-1)));
    const said = () => g(`ctx.hustle.voice.VOICE.log.map(x => x.id)`);
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.tune("country"), true)`);
    t.check("tuning in: the announcer says the station's name", (await said()).includes("id.country"), JSON.stringify(await said()));
    await g(`(ctx.hustle.radio.tune("simcha"), ctx.hustle.radio.tune("lounge"), true)`);
    t.check("…each station its own ident (cycling cuts the last one)", JSON.stringify(await said()) === JSON.stringify(["id.country", "id.simcha", "id.lounge"]), JSON.stringify(await said()));
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.tune("talk"), true)`);
    t.check("…but not over a recorded show that's talking", (await said()).length === 0 && !!shows[await src()], `${await src()} ${JSON.stringify(await said())}`);
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`${rsrc} == null`, "KVETCH back on the phones", 8000);
    await t.frames(4);
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.debugSay("talk"), true)`);
    t.check("Dr. Feh's 'Caller, you're on the air.' is heard, not only read", (await said()).includes("feh.onair"), JSON.stringify(await said()));
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.debugSay("ad"), true)`);
    t.check("an ad gets 'a word from our sponsors'", (await said()).includes("radio.sponsors"), JSON.stringify(await said()));
    await g(`(ctx.hustle.voice.debugReset(), L3.emit("cityhall:enter", { town: "lakewood" }), true)`);
    t.check("the world's hooks: City Hall's clerk ('Please take a number')", (await said()).includes("clerk.number"), JSON.stringify(await said()));
    t.check("…one line at a time (a second one doesn't talk over it)", await g(`ctx.hustle.voice.say("soldier.easy")`) === false);
    await g(`(ctx.hustle.voice.debugReset(), L3.emit("phone:answer", { from: "IMA" }), true)`);
    t.check("the woman's take: Ima picks up in her own voice", (await said()).some(id => /^ima\./.test(id)), JSON.stringify(await said()));
    await g(`(ctx.hustle.voice.debugReset(), L3.emit("dealers:selfdrive", { on: true, mode: "auto" }), L3.emit("dealers:selfdrive", { on: true, lane: 1 }), L3.emit("dealers:selfdrive", { on: false, why: "test" }), true)`);
    t.check("…the car says 'Autopilot on' / 'Autopilot off' (not on every lane change)", JSON.stringify(await said()) === JSON.stringify(["gps.on", "gps.off"]), JSON.stringify(await said()));
    await g(`(ctx.hustle.voice.debugReset(), L3.emit("ilhotel:lift", { up: true, shabbos: true }), L3.emit("ilhotel:lift", { up: true, shabbos: false }), true)`);
    t.check("…the lift says 'Going up' — but the Shabbos lift is quiet", JSON.stringify(await said()) === JSON.stringify(["lift.up"]), JSON.stringify(await said()));
    await g(`ctx.hustle.voice.debugReset()`);
    await t.L(`import("./js/core/save.js").then(m => (window.__snd = m.save3d.sound, m.save3d.sound = false, true))`);
    t.check("Sound off: no voice", await g(`ctx.hustle.voice.say("cop.pullover")`) === false);
    await t.L(`import("./js/core/save.js").then(m => (m.save3d.sound = window.__snd, true))`);
    await g(`(window.__mode = ctx.G.mode, ctx.G.mode = "dina", true)`);
    t.check("Dina's mode: no voice", await g(`ctx.hustle.voice.say("cop.pullover")`) === false);
    await g(`(ctx.G.mode = window.__mode, ctx.hustle.voice.debugReset(), ctx.hustle.radio.tune("talk"), true)`);
    // only the line that's said is unpacked (the whole file was 29 MB for the rest of the game): is each piece, sample for sample, what the whole file has there?
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.tune("simcha"), true)`);
    await t.L(`(async () => { const { voice } = await ${VO}; for (let i = 0; i < 200 && !voice.debugKept(); i++) await fetch("assets/voice/lines.mp3", { method: "HEAD" }); return true; })()`);
    const cut = await t.L(`(async () => { const { voice } = await ${VO}, { CUES } = await ${CU}, { sharedAudio } = await import("./js/audio.js"), sr = sharedAudio().sampleRate;
      const W = await new OfflineAudioContext(1, 1, sr).decodeAudioData(await (await fetch("assets/voice/lines.mp3")).arrayBuffer()), w = W.getChannelData(0); let worst = 0, id = "", mb = 0, short = 0;
      for (const k in CUES) { const from = Math.max(0, CUES[k][0] - 0.02), len = CUES[k][1] + 0.06, p = await voice.debugPiece(from, from + len), d = p.buf.getChannelData(0), n = Math.floor(len * sr), o = Math.round(p.off * sr), q = Math.round(from * sr);
        if (o + n > d.length) short++; mb = Math.max(mb, d.length * 4 / 1048576); let best = 9; for (let sh = -3; sh <= 3; sh++) { let e = 0, a = 0; for (let i = 8; i < n; i++) { const x = w[q + i] || 0, y = d[o + sh + i] || 0; e += (x - y) * (x - y); a += x * x; } best = Math.min(best, e / a); } if (best > worst) { worst = best; id = k; } }
      return { lines: Object.keys(CUES).length, worst: +worst.toFixed(5), id, short, mostMB: +mb.toFixed(2), wholeMB: +(w.length * 4 / 1048576).toFixed(1), keptMB: +(voice.debugKept() / 1048576).toFixed(2) }; })()`);
    t.check("a spoken line is unpacked by itself: every one is what the whole file has there, and little is kept", cut.short === 0 && cut.worst < 0.02 && cut.mostMB < 1.5 && cut.keptMB < 1.6, JSON.stringify(cut));
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.voice.say("gps.home", { cut: true }) || ctx.hustle.voice.say("cop.stop", { cut: true }), true)`);
    let on = 0; for (let i = 0; i < 40 && !on; i++) { on = await g(`ctx.hustle.voice.debugOn()`); if (!on) await new Promise(r => setTimeout(r, 25)); }
    t.check("…and it sounds", on > 0.5 && on < 7, String(on));
    await g(`(ctx.hustle.voice.debugReset(), ctx.hustle.radio.tune("talk"), true)`);

    // ── 🕎 on Chanukah SIMCHA starts on its Chanukah song ────────────────────
    const plain = await g(`ctx.hustle.radio.playlist("simcha")`);
    t.check("SIMCHA on an ordinary day: five songs, no Chanukah song", plain.length === 5 && !plain.some(u => /dreidel/.test(u)), plain.join(", "));
    if (await g(`!!(ctx.seasons && ctx.seasons.debug && ctx.seasons.debug.season)`)) {
      await g(`(ctx.seasons.debug.season("chanukah", 5), ctx.hustle.radio.debugSeason(), true)`);
      const ch = await g(`ctx.hustle.radio.playlist("simcha")`);
      t.check("…on Chanukah: 'The Dreidel Drop' first", ch.length === 6 && /dreidel-drop/.test(ch[0]), ch.join(", "));
      await g(`ctx.hustle.radio.tune("simcha")`);
      await t.frames(4);
      t.check("…and tuning in lands on it", /dreidel-drop/.test(await src() || ""), await src());
      t.check("…the ticker names it", await t.L(`/The Dreidel Drop.*DJ Kugel/.test(document.querySelector(".hs-radio .tx").textContent)`), await t.L(`document.querySelector(".hs-radio .tx").textContent`));
      await t.shot("radio-chanukah");
      await g(`(ctx.seasons.debug.season(null), ctx.hustle.radio.debugSeason(), true)`);
    }

    // ── 🚨 a police chase ────────────────────────────────────────────────────
    const CHASE = files.moments.chase;
    await g(`ctx.hustle.radio.tune("auto")`);
    await t.frames(4);
    t.check("back on LULU FM", await src() === "../luludriving.mp3", await src());
    await g(`(L3.emit("cop:chase", { active: true, reason: "test" }), true)`);
    await t.frames(4);
    t.check("a chase on LULU FM: the chase music takes over", await src() === CHASE, await src());
    await g(`ctx.hustle.radio.tune("simcha")`);
    await t.frames(4);
    t.check("…a station she picks keeps playing through the chase", /wedding|story-electric|luludriving|merge-left|table-nine/.test(await src() || "") && await src() !== CHASE, await src());
    await g(`ctx.hustle.radio.tune("auto")`);
    await t.frames(4);
    t.check("…back to LULU FM mid-chase: the chase music again", await src() === CHASE, await src());
    await g(`(L3.emit("cop:chase", { active: false, result: "escaped" }), true)`);
    await t.frames(4);
    t.check("the chase is over: the trip's own music is back", await src() === "../luludriving.mp3", await src());
    // a scene's own music wins: a chase never replaces it
    await g(`(L3.emit("cop:chase", { active: true, reason: "test" }), true)`);
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../court.mp3"), true))`);
    await t.frames(4);
    t.check("a scene's own music is left alone during a chase", await src() === "../court.mp3", await src());
    await g(`(L3.emit("cop:chase", { active: false, result: "busted" }), true)`);
    await t.frames(4);
    t.check("…and after it", await src() === "../court.mp3", await src());
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../luludriving.mp3"), true))`);

    // ── 🤫 a stranger's house ────────────────────────────────────────────────
    await g(`(L3.emit("homes:enter", { key: "test:0", name: "Goldberg", mode: "sneak", via: "window" }), true)`);
    t.check("sneaking into a house: the tiptoe theme", await src() === files.moments.sneak, await src());
    await g(`(L3.emit("homes:enter", { key: "test:0", name: "Goldberg", mode: "guest", via: "door" }), true)`);
    t.check("waved in as a guest: the home theme", await src() === files.moments.guest, await src());
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../luludriving.mp3"), true))`);

    // ── a room plays its own music ───────────────────────────────────────────
    await g(`ctx.interiors.cityhall.enter({ exit: () => L3.setState("playing") })`);
    if (await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) {
      t.check("city hall plays its hold music ('Now Serving 37')", await src() === files.rooms.cityhall, await src());
      await t.shot("cityhall");
    }
  },
};
